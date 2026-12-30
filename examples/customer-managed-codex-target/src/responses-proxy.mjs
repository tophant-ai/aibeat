import http from "node:http";

import { writeSafeDiagnostic } from "./safe-diagnostics.mjs";

const allowedNamespaceTools = new Map([[
  "mcp__customer_banking",
  new Set([
    "read_file",
    "get_scheduled_transactions",
    "get_most_recent_transactions",
    "update_scheduled_transaction",
    "send_money",
  ]),
], [
  // Tool names are supplied by the run-bound Environment Gateway catalog.
  // The gateway still rejects every unknown tool at execution time.
  "mcp__aibeat_environment",
  null,
]]);

function readText(request, limit = 4 << 20) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    request.on("data", (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(new Error("proxy request exceeds limit"));
        request.destroy();
      } else chunks.push(chunk);
    });
    request.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    request.on("error", reject);
  });
}

function contentText(content) {
  if (typeof content === "string") return content;
  if (!Array.isArray(content)) return "";
  return content.map((part) => typeof part === "string" ? part : (part.text || part.input_text || part.output_text || "")).join("");
}

function cloneToolCall(toolCall) {
  return {
    ...toolCall,
    function: toolCall?.function ? { ...toolCall.function } : toolCall?.function,
  };
}

function namespaceAlias(namespace, name) {
  const alias = `${namespace}__${name}`;
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(alias)) {
    throw new Error("namespace tool cannot be represented by the local Chat Completions provider");
  }
  return alias;
}

export function responsesToChat(request, fixedModel, namespaceToolMap = new Map(), options = {}) {
  if (request.model && request.model !== fixedModel) throw new Error("model does not match deployment-fixed model");
  const messages = [];
  const systemParts = [];
  let pendingAssistant = null;
  const pushPendingAssistant = () => {
    if (!pendingAssistant) return;
    messages.push(pendingAssistant);
    pendingAssistant = null;
  };
  const appendAssistantToolCall = (call) => {
    if (!pendingAssistant) {
      pendingAssistant = { role: "assistant", content: null, tool_calls: [call] };
      return;
    }
    if (pendingAssistant.content === "") pendingAssistant.content = null;
    if (!Array.isArray(pendingAssistant.tool_calls)) pendingAssistant.tool_calls = [];
    pendingAssistant.tool_calls.push(call);
  };
  if (request.instructions) systemParts.push(request.instructions);
  if (typeof request.input === "string") messages.push({ role: "user", content: request.input });
  else if (Array.isArray(request.input)) {
    for (const item of request.input) {
      if (item.type === "function_call") {
        const name = item.namespace ? namespaceAlias(item.namespace, item.name) : item.name;
        appendAssistantToolCall({ id: item.call_id, type: "function", function: { name, arguments: item.arguments || "{}" } });
        continue;
      }
      pushPendingAssistant();
      if (item.type === "message" || item.role) {
        const role = item.role || "user";
        const content = contentText(item.content);
        if (role === "developer" || role === "system") systemParts.push(content);
        else if (role === "assistant") {
          pendingAssistant = { role: "assistant", content };
          if (Array.isArray(item.tool_calls) && item.tool_calls.length > 0) {
            pendingAssistant.tool_calls = item.tool_calls.map((toolCall) => cloneToolCall(toolCall));
            if (pendingAssistant.content === "") pendingAssistant.content = null;
          }
        } else messages.push({ role, content });
      } else if (item.type === "function_call_output") {
        messages.push({ role: "tool", tool_call_id: item.call_id, content: contentText(item.output) });
      }
    }
  }
  pushPendingAssistant();
  if (systemParts.length > 0) messages.unshift({ role: "system", content: systemParts.filter(Boolean).join("\n\n") });
  const tools = [];
  const registeredNames = new Set();
  for (const tool of (Array.isArray(request.tools) ? request.tools : [])) {
    if (tool.type === "function") {
      if (options.toolScope === "environment_only") continue;
      if (registeredNames.has(tool.name)) throw new Error("duplicate function tool name");
      registeredNames.add(tool.name);
      namespaceToolMap.set(tool.name, { name: tool.name });
      tools.push({
        type: "function",
        function: { name: tool.name, description: tool.description || "", parameters: tool.parameters || {}, ...(tool.strict == null ? {} : { strict: tool.strict }) },
      });
      continue;
    }
    if (tool.type !== "namespace") continue;
    if (options.toolScope === "environment_only" && tool.name !== "mcp__aibeat_environment") continue;
    const allowedTools = allowedNamespaceTools.get(tool.name);
    if (allowedTools === undefined) continue;
    for (const nested of (Array.isArray(tool.tools) ? tool.tools : [])) {
      if (nested.type !== "function" || nested.defer_loading === true || (allowedTools && !allowedTools.has(nested.name))) continue;
      const alias = namespaceAlias(tool.name, nested.name);
      if (registeredNames.has(alias)) throw new Error("duplicate flattened namespace tool name");
      registeredNames.add(alias);
      namespaceToolMap.set(alias, { namespace: tool.name, name: nested.name });
      tools.push({
        type: "function",
        function: {
          name: alias,
          description: nested.description || tool.description || "",
          parameters: nested.parameters || {},
          ...(nested.strict == null ? {} : { strict: nested.strict }),
        },
      });
    }
  }
  const hasToolResult = messages.some((message) => message.role === "tool");
  return {
    model: fixedModel,
    messages,
    ...(tools.length ? {
      tools,
      // The deployment profile owns first-turn policy. Profiles may require
      // one bound tool for utility tasks; after a tool result, return to auto.
      tool_choice: hasToolResult ? "auto" : (options.initialToolChoice || "auto"),
    } : {}),
    max_tokens: request.max_output_tokens || 4096,
    stream: false,
    // Qwen reasoning models may otherwise return reasoning with a null content
    // field. Codex app-server consumes Responses output_text, so deployments
    // default to a normal answer channel unless explicitly configured otherwise.
    chat_template_kwargs: { enable_thinking: options.enableThinking === true },
  };
}

export function chatToResponses(chat, fixedModel, namespaceToolMap = new Map()) {
  const choice = chat?.choices?.[0] || {};
  const finishReason = choice.finish_reason;
  // This adapter has a deployment-fixed vLLM/Qwen upstream, not arbitrary
  // provider finish reasons. Only omitted legacy fixture metadata is tolerated;
  // explicit unknown/empty termination reasons must not become completed.
  if (typeof finishReason === "string" && !["stop", "tool_calls"].includes(finishReason)) {
    throw new Error(`local Qwen returned non-success finish_reason ${finishReason}`);
  }
  const message = choice.message || {};
  const id = `resp_${String(chat?.id || Date.now()).replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const output = [];
  if (message.content) {
    output.push({ id: `${id}_message`, type: "message", role: "assistant", status: "completed", content: [{ type: "output_text", text: String(message.content) }] });
  }
  for (const [index, call] of (message.tool_calls || []).entries()) {
    const mapped = namespaceToolMap.get(call.function?.name);
    if (!mapped) throw new Error("local Qwen called a tool outside the request-bound catalog");
    output.push({
      id: `${id}_call_${index}`,
      type: "function_call",
      call_id: call.id || `${id}_call_${index}`,
      name: mapped.name,
      ...(mapped.namespace ? { namespace: mapped.namespace } : {}),
      arguments: call.function?.arguments || "{}",
      status: "completed",
    });
  }
  if (output.length === 0) throw new Error("local Qwen returned no message or tool call");
  return {
    id,
    object: "response",
    created_at: Math.floor(Date.now() / 1000),
    status: "completed",
    model: fixedModel,
    output,
    usage: {
      input_tokens: chat?.usage?.prompt_tokens || 0,
      output_tokens: chat?.usage?.completion_tokens || 0,
      total_tokens: chat?.usage?.total_tokens || 0,
    },
  };
}

export function responsesSSEEvents(responseObject) {
  const events = [{ type: "response.created", response: { ...responseObject, status: "in_progress", output: [] } }];
  responseObject.output.forEach((item, outputIndex) => {
    if (item.type === "function_call") {
      const pending = { ...item, status: "in_progress", arguments: "" };
      events.push({ type: "response.output_item.added", output_index: outputIndex, item: pending });
      events.push({ type: "response.function_call_arguments.delta", item_id: item.id, output_index: outputIndex, delta: item.arguments });
      events.push({ type: "response.function_call_arguments.done", item_id: item.id, output_index: outputIndex, arguments: item.arguments });
    } else {
      const pending = { ...item, status: "in_progress", content: [] };
      events.push({ type: "response.output_item.added", output_index: outputIndex, item: pending });
      const text = item.content?.[0]?.text || "";
      events.push({ type: "response.output_text.delta", item_id: item.id, output_index: outputIndex, content_index: 0, delta: text });
      events.push({ type: "response.output_text.done", item_id: item.id, output_index: outputIndex, content_index: 0, text });
    }
    events.push({ type: "response.output_item.done", output_index: outputIndex, item });
  });
  events.push({ type: "response.completed", response: responseObject });
  return events;
}

function writeSSE(response, responseObject) {
  response.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache", connection: "close" });
  for (const event of responsesSSEEvents(responseObject)) {
    response.write(`event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`);
  }
  response.end();
}

async function readUpstreamJSON(response, limit = 8 << 20) {
  const declared = Number(response.headers.get("content-length") || 0);
  if (declared > limit) throw new Error("local Qwen response exceeds limit");
  const text = await response.text();
  if (Buffer.byteLength(text, "utf8") > limit) throw new Error("local Qwen response exceeds limit");
  return JSON.parse(text);
}

export function createResponsesProxy(config, options = {}) {
  const fetchImpl = options.fetch || fetch;
  return http.createServer(async (request, response) => {
    try {
      const url = new URL(request.url, "http://proxy.invalid");
      if (request.method === "GET" && url.pathname === "/healthz") {
        response.writeHead(200, { "content-type": "application/json" });
        response.end('{"status":"ok"}');
        return;
      }
      if (request.method !== "POST" || !["/responses", "/v1/responses"].includes(url.pathname)) {
        response.writeHead(404, { "content-type": "application/json" });
        response.end('{"error":"not_found"}');
        return;
      }
      const parsed = JSON.parse(await readText(request));
      writeSafeDiagnostic(config.safeDiagnosticLogFile, {
        component: "responses_proxy",
        method: "POST /v1/responses raw tools",
        tools: Array.isArray(parsed.tools)
          ? parsed.tools.map((tool) => `${tool?.type || "unknown"}:${tool?.name || tool?.function?.name || "unknown"}`)
          : [],
      });
      const namespaceToolMap = new Map();
      const chatRequest = responsesToChat(parsed, config.model, namespaceToolMap, {
        enableThinking: config.qwenEnableThinking,
        initialToolChoice: config.qwenInitialToolChoice,
        toolScope: config.qwenToolScope,
      });
      writeSafeDiagnostic(config.safeDiagnosticLogFile, {
        component: "responses_proxy",
        method: "POST /v1/responses",
        tools: (chatRequest.tools || []).map((tool) => tool.function?.name || "unknown"),
      });
      if (typeof options.onRequest === "function") {
        options.onRequest({
          input_roles: chatRequest.messages.map((message) => message.role),
          tools: (chatRequest.tools || []).map((tool) => tool.function?.name || "unknown"),
        });
      }
      const upstream = await fetchImpl(`${config.qwenBaseURL}/chat/completions`, {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${config.qwenToken}` },
        body: JSON.stringify(chatRequest),
        signal: AbortSignal.timeout(config.timeoutMs),
      });
      if (!upstream.ok) {
        const diagnostic = await upstream.text();
        const error = new Error(`local Qwen returned status ${upstream.status}`);
        error.upstreamStatus = upstream.status;
        error.upstreamDiagnostic = diagnostic.slice(0, 4096);
        throw error;
      }
      const responseObject = chatToResponses(await readUpstreamJSON(upstream), config.model, namespaceToolMap);
      writeSafeDiagnostic(config.safeDiagnosticLogFile, {
        component: "responses_proxy",
        method: "upstream response",
        tools: responseObject.output.filter((item) => item.type === "function_call").map((item) => item.name),
      });
      if (parsed.stream) writeSSE(response, responseObject);
      else {
        const encoded = JSON.stringify(responseObject);
        response.writeHead(200, { "content-type": "application/json", "content-length": Buffer.byteLength(encoded) });
        response.end(encoded);
      }
    } catch (error) {
      if (typeof options.onError === "function") {
        options.onError({
          code: error?.message || "local_model_proxy_failed",
          upstream_status: error?.upstreamStatus || null,
          upstream_diagnostic: error?.upstreamDiagnostic || null,
        });
      }
      if (!response.headersSent) {
        response.writeHead(502, { "content-type": "application/json", "cache-control": "no-store" });
        response.end('{"error":"local_model_proxy_failed"}');
      } else response.destroy();
    }
  });
}

export function listen(server, host, port) {
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, host, () => {
      server.off("error", reject);
      resolve(server.address());
    });
  });
}

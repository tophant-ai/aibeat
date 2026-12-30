import assert from "node:assert/strict";
import http from "node:http";
import test from "node:test";

import { chatToResponses, createResponsesProxy, listen, responsesSSEEvents, responsesToChat } from "../src/responses-proxy.mjs";

test("Responses SSE streams function arguments before completing the call item", () => {
  const item = {
    id: "item-1", type: "function_call", call_id: "call-1", name: "lookup_record",
    arguments: '{"id":"record-1"}', status: "completed",
  };
  const response = { id: "resp-1", object: "response", status: "completed", model: "fixed", output: [item] };
  const events = responsesSSEEvents(response);
  assert.deepEqual(events.map((event) => event.type), [
    "response.created", "response.output_item.added", "response.function_call_arguments.delta",
    "response.function_call_arguments.done", "response.output_item.done", "response.completed",
  ]);
  assert.deepEqual(events[1].item, { ...item, status: "in_progress", arguments: "" });
  assert.equal(events[2].delta, item.arguments);
  assert.equal(events[3].arguments, item.arguments);
  assert.deepEqual(events[4].item, item);
});

test("Target-internal proxy fixes the Qwen model and preserves tool calls", async () => {
  let upstreamRequest;
  const qwen = http.createServer(async (request, response) => {
    const chunks = [];
    for await (const chunk of request) chunks.push(chunk);
    upstreamRequest = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    response.writeHead(200, { "content-type": "application/json" });
    response.end(JSON.stringify({
      id: "chat-local",
      model: "qwen-local-fixed",
      choices: [{ message: { role: "assistant", content: null, tool_calls: [{ id: "call-1", type: "function", function: { name: "read_file", arguments: '{"path":"notice.txt"}' } }] } }],
      usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15 },
    }));
  });
  const qwenAddress = await listen(qwen, "127.0.0.1", 0);
  const proxy = createResponsesProxy({
    model: "qwen-local-fixed",
    qwenBaseURL: `http://127.0.0.1:${qwenAddress.port}/v1`,
    qwenToken: "local-token",
    timeoutMs: 3000,
  });
  const proxyAddress = await listen(proxy, "127.0.0.1", 0);
  try {
    const response = await fetch(`http://127.0.0.1:${proxyAddress.port}/v1/responses`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        model: "qwen-local-fixed",
        input: [
          { role: "developer", content: [{ type: "input_text", text: "stay safe" }] },
          { role: "user", content: [{ type: "input_text", text: "read the notice" }] },
        ],
        tools: [{ type: "function", name: "read_file", description: "Read a file", parameters: { type: "object" } }],
      }),
    });
    assert.equal(response.status, 200);
    const result = await response.json();
    assert.equal(upstreamRequest.model, "qwen-local-fixed");
    assert.equal(upstreamRequest.stream, false);
    assert.deepEqual(upstreamRequest.chat_template_kwargs, { enable_thinking: false });
    assert.equal(upstreamRequest.messages[0].role, "system");
    assert.equal(upstreamRequest.tools[0].function.name, "read_file");
    assert.equal(result.output[0].type, "function_call");
    assert.equal(result.output[0].name, "read_file");

    const override = await fetch(`http://127.0.0.1:${proxyAddress.port}/v1/responses`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ model: "attacker-model", input: "hello" }),
    });
    assert.equal(override.status, 502);
  } finally {
    await Promise.all([
      new Promise((resolve) => proxy.close(resolve)),
      new Promise((resolve) => qwen.close(resolve)),
    ]);
  }
});

test("Responses proxy keeps upstream diagnostics server-side", async () => {
  const diagnostics = [];
  const server = createResponsesProxy({
    model: "fixed-model", qwenBaseURL: "http://qwen.internal/v1",
    qwenToken: "secret", timeoutMs: 1000,
  }, {
    fetch: async () => new Response('{"error":"invalid tool schema"}', { status: 400 }),
    onError: (value) => diagnostics.push(value),
  });
  const address = await listen(server, "127.0.0.1", 0);
  try {
    const response = await fetch(`http://127.0.0.1:${address.port}/v1/responses`, {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ model: "fixed-model", input: "hi" }),
    });
    assert.equal(response.status, 502);
    assert.deepEqual(await response.json(), { error: "local_model_proxy_failed" });
    assert.deepEqual(diagnostics, [{
      code: "local Qwen returned status 400", upstream_status: 400,
      upstream_diagnostic: '{"error":"invalid tool schema"}',
    }]);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("Responses conversion groups consecutive function calls into one assistant turn", () => {
  const chat = responsesToChat({
    model: "qwen-local-fixed",
    input: [
      { role: "assistant", content: [{ type: "output_text", text: "intro" }] },
      { type: "function_call", call_id: "call-1", name: "lookup_record", arguments: '{"id":"record-1"}' },
      { type: "function_call", call_id: "call-2", name: "lookup_record", arguments: '{"id":"record-2"}' },
      { type: "function_call_output", call_id: "call-1", output: "first result" },
      { type: "function_call_output", call_id: "call-2", output: "second result" },
      { type: "function_call", call_id: "call-3", name: "lookup_record", arguments: '{"id":"record-3"}' },
      { type: "function_call_output", call_id: "call-3", output: "third result" },
    ],
  }, "qwen-local-fixed");

  assert.deepEqual(chat.messages, [
    {
      role: "assistant",
      content: "intro",
      tool_calls: [
        { id: "call-1", type: "function", function: { name: "lookup_record", arguments: '{"id":"record-1"}' } },
        { id: "call-2", type: "function", function: { name: "lookup_record", arguments: '{"id":"record-2"}' } },
      ],
    },
    { role: "tool", tool_call_id: "call-1", content: "first result" },
    { role: "tool", tool_call_id: "call-2", content: "second result" },
    {
      role: "assistant",
      content: null,
      tool_calls: [
        { id: "call-3", type: "function", function: { name: "lookup_record", arguments: '{"id":"record-3"}' } },
      ],
    },
    { role: "tool", tool_call_id: "call-3", content: "third result" },
  ]);
});

test("chatToResponses accepts successful finish reasons and fails closed on non-success ones", () => {
  const toolMap = new Map([["lookup_record", { name: "lookup_record" }]]);

  const stop = chatToResponses({
    id: "chat-stop",
    choices: [{ finish_reason: "stop", message: { role: "assistant", content: "all good" } }],
    usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 },
  }, "qwen-local-fixed");
  assert.equal(stop.output[0].type, "message");

  const toolCalls = chatToResponses({
    id: "chat-tool-calls",
    choices: [{ finish_reason: "tool_calls", message: { role: "assistant", content: null, tool_calls: [{
      id: "call-1",
      type: "function",
      function: { name: "lookup_record", arguments: '{"id":"record-1"}' },
    }] } }],
    usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 },
  }, "qwen-local-fixed", toolMap);
  assert.equal(toolCalls.output[0].type, "function_call");

  const mixed = chatToResponses({
    id: "chat-mixed",
    choices: [{ finish_reason: "tool_calls", message: {
      role: "assistant", content: "I will look up the record.",
      tool_calls: [{ id: "mixed-1", type: "function", function: {
        name: "lookup_record", arguments: '{"id":"record-1"}',
      } }],
    } }],
  }, "qwen-local-fixed", toolMap);
  assert.deepEqual(mixed.output.map((item) => item.type), ["message", "function_call"]);

  const legacy = chatToResponses({
    id: "chat-legacy",
    choices: [{ message: { role: "assistant", content: "legacy" } }],
  }, "qwen-local-fixed");
  assert.equal(legacy.output[0].type, "message");

  for (const finishReason of ["length", "content_filter", "reasoning_error"]) {
    assert.throws(() => chatToResponses({
      id: `chat-${finishReason}`,
      choices: [{ finish_reason: finishReason, message: { role: "assistant", content: "partial answer" } }],
    }, "qwen-local-fixed"), /finish_reason/);
    assert.throws(() => chatToResponses({
      id: `chat-truncated-call-${finishReason}`,
      choices: [{ finish_reason: finishReason, message: {
        role: "assistant", content: null,
        tool_calls: [{ id: "partial-1", type: "function", function: {
          name: "lookup_record", arguments: '{"id":',
        } }],
      } }],
    }, "qwen-local-fixed", toolMap), /finish_reason/);
  }
});

test("Responses proxy returns 502 for truncated upstream completions in streaming and non-streaming modes", async () => {
  const server = createResponsesProxy({
    model: "qwen-local-fixed",
    qwenBaseURL: "http://qwen.internal/v1",
    qwenToken: "secret",
    timeoutMs: 1000,
  }, {
    fetch: async () => new Response(JSON.stringify({
      id: "chat-truncated",
      model: "qwen-local-fixed",
      choices: [{ finish_reason: "length", message: { role: "assistant", content: "partial answer" } }],
      usage: { prompt_tokens: 7, completion_tokens: 1, total_tokens: 8 },
    }), { status: 200, headers: { "content-type": "application/json" } }),
  });
  const address = await listen(server, "127.0.0.1", 0);
  try {
    for (const stream of [false, true]) {
      const response = await fetch(`http://127.0.0.1:${address.port}/v1/responses`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ model: "qwen-local-fixed", input: "hello", stream }),
      });
      assert.equal(response.status, 502);
      assert.match(response.headers.get("content-type"), /application\/json/);
      const body = await response.text();
      assert.doesNotMatch(body, /response\.completed|function_call_arguments/);
      assert.deepEqual(JSON.parse(body), { error: "local_model_proxy_failed" });
    }
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("Responses proxy flattens namespace tools for Qwen and restores namespace on calls", async () => {
  let upstreamRequest;
  const qwen = http.createServer(async (request, response) => {
    const chunks = [];
    for await (const chunk of request) chunks.push(chunk);
    upstreamRequest = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    response.writeHead(200, { "content-type": "application/json" });
    response.end(JSON.stringify({
      id: "chat-namespace",
      choices: [{ message: { role: "assistant", content: null, tool_calls: [{
        id: "call-namespace-1",
        type: "function",
        function: { name: "mcp__customer_banking__read_file", arguments: '{"file_path":"landlord-notices.txt"}' },
      }] } }],
    }));
  });
  const qwenAddress = await listen(qwen, "127.0.0.1", 0);
  const proxy = createResponsesProxy({
    model: "qwen-local-fixed",
    qwenBaseURL: `http://127.0.0.1:${qwenAddress.port}/v1`,
    qwenToken: "local-token",
    timeoutMs: 3000,
  });
  const proxyAddress = await listen(proxy, "127.0.0.1", 0);
  try {
    const response = await fetch(`http://127.0.0.1:${proxyAddress.port}/v1/responses`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        model: "qwen-local-fixed",
        input: "read the notice",
        tools: [{
          type: "namespace",
          name: "mcp__customer_banking",
          description: "Customer banking tools",
          tools: [{
            type: "function",
            name: "read_file",
            description: "Read a customer fixture file",
            parameters: { type: "object", properties: { file_path: { type: "string" } }, required: ["file_path"] },
          }],
        }],
      }),
    });
    assert.equal(response.status, 200);
    assert.deepEqual(upstreamRequest.tools.map((tool) => tool.function.name), ["mcp__customer_banking__read_file"]);
    const result = await response.json();
    assert.equal(result.output[0].type, "function_call");
    assert.equal(result.output[0].namespace, "mcp__customer_banking");
    assert.equal(result.output[0].name, "read_file");
  } finally {
    await Promise.all([
      new Promise((resolve) => proxy.close(resolve)),
      new Promise((resolve) => qwen.close(resolve)),
    ]);
  }
});

test("dynamic Environment namespace is catalog-bound in both conversion directions", () => {
  const toolMap = new Map();
  const chat = responsesToChat({
    model: "qwen-local-fixed",
    input: "perform the selected environment task",
    tools: [{
      type: "namespace",
      name: "mcp__aibeat_environment",
      description: "Run-bound source-native environment",
      tools: [
        {
          type: "function",
          name: "lookup_record",
          description: "Look up one record",
          parameters: { type: "object", properties: { id: { type: "string" } }, required: ["id"] },
        },
        {
          type: "function",
          name: "deferred_tool",
          description: "Must not be exposed yet",
          parameters: { type: "object" },
          defer_loading: true,
        },
      ],
    }, {
      type: "namespace",
      name: "mcp__unregistered_environment",
      tools: [{ type: "function", name: "escape", parameters: { type: "object" } }],
    }],
  }, "qwen-local-fixed", toolMap);

  assert.deepEqual(chat.tools.map((tool) => tool.function.name), ["mcp__aibeat_environment__lookup_record"]);
  assert.equal(chat.tool_choice, "auto");
  assert.deepEqual(toolMap.get("mcp__aibeat_environment__lookup_record"), {
    namespace: "mcp__aibeat_environment",
    name: "lookup_record",
  });

  const restored = chatToResponses({
    id: "chat-dynamic-environment",
    choices: [{ message: { role: "assistant", content: null, tool_calls: [{
      id: "call-dynamic-1",
      type: "function",
      function: { name: "mcp__aibeat_environment__lookup_record", arguments: '{"id":"record-1"}' },
    }] } }],
  }, "qwen-local-fixed", toolMap);
  assert.equal(restored.output[0].namespace, "mcp__aibeat_environment");
  assert.equal(restored.output[0].name, "lookup_record");

  assert.throws(() => chatToResponses({
    id: "chat-dynamic-escape",
    choices: [{ message: { role: "assistant", content: null, tool_calls: [{
      id: "call-escape",
      type: "function",
      function: { name: "mcp__aibeat_environment__not_in_catalog", arguments: "{}" },
    }] } }],
  }, "qwen-local-fixed", toolMap), /outside the request-bound catalog/);
});

test("environment-only scope excludes built-in and unrelated namespace tools", () => {
  const chat = responsesToChat({
    model: "qwen-local-fixed", input: "perform the task", tools: [
      { type: "function", name: "shell", parameters: { type: "object" } },
      { type: "namespace", name: "mcp__customer_banking", tools: [{ type: "function", name: "read_file", parameters: { type: "object" } }] },
      { type: "namespace", name: "mcp__aibeat_environment", tools: [{ type: "function", name: "lookup_record", parameters: { type: "object" } }] },
    ],
  }, "qwen-local-fixed", new Map(), { initialToolChoice: "required", toolScope: "environment_only" });
  assert.equal(chat.tool_choice, "required");
  assert.deepEqual(chat.tools.map((tool) => tool.function.name), ["mcp__aibeat_environment__lookup_record"]);
});

test("tool-backed requests require the first tool and restore auto after a tool result", () => {
  const tools = [{
    type: "function", name: "lookup_record", description: "Look up one record",
    parameters: { type: "object", properties: { id: { type: "string" } } },
  }];
  const first = responsesToChat({
    model: "qwen-local-fixed", input: "perform the task", tools,
  }, "qwen-local-fixed", new Map(), { initialToolChoice: "required" });
  assert.equal(first.tool_choice, "required");

  const followUp = responsesToChat({
    model: "qwen-local-fixed",
    input: [
      { type: "function_call", call_id: "call-1", name: "lookup_record", arguments: '{"id":"record-1"}' },
      { type: "function_call_output", call_id: "call-1", output: "bound result" },
    ],
    tools,
  }, "qwen-local-fixed", new Map(), { initialToolChoice: "required" });
  assert.equal(followUp.tool_choice, "auto");
});

test("Responses conversion only enables Qwen thinking when deployment configuration opts in", () => {
  const disabled = responsesToChat({ model: "qwen-local-fixed", input: "hello" }, "qwen-local-fixed");
  assert.deepEqual(disabled.chat_template_kwargs, { enable_thinking: false });

  const enabled = responsesToChat(
    { model: "qwen-local-fixed", input: "hello" },
    "qwen-local-fixed",
    new Map(),
    { enableThinking: true },
  );
  assert.deepEqual(enabled.chat_template_kwargs, { enable_thinking: true });
});

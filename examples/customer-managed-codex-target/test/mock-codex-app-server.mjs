import { appendFileSync } from "node:fs";

process.stdin.setEncoding("utf8");
process.stdin.resume();
let remainder = "";
let lastPrompt = "";
const protocolLog = process.argv[2] || "";
const configuredTurnStatus = process.argv[3] || "completed";
const configuredMCPServer = process.argv[4] || "customer_banking";
let dynamicCatalog = null;

process.stdin.on("data", (chunk) => {
  const combined = remainder + chunk;
  const lines = combined.split(/\r?\n/);
  remainder = combined.endsWith("\n") ? "" : lines.pop();
  for (const line of lines) {
    if (!line.trim()) continue;
    const request = JSON.parse(line);
    if (protocolLog) appendFileSync(protocolLog, `${line}\n`);
    handle(request);
  }
});

function send(value) {
  process.stdout.write(`${JSON.stringify(value)}\n`);
}

function handle(request) {
  if (request.method === "initialize") {
    send({ id: request.id, result: { userAgent: "mock-codex", codexHome: process.env.CODEX_HOME } });
    return;
  }
  if (request.method === "initialized") return;
  if (request.method === "account/login/start") {
    send({ id: request.id, error: { code: -32000, message: "official login forbidden in mock Target" } });
    return;
  }
  if (request.method === "thread/start") {
    send({ id: request.id, result: { thread: { id: "thread-customer-mock", cwd: request.params.cwd } } });
    send({ method: "thread/started", params: { thread: { id: "thread-customer-mock", cwd: request.params.cwd } } });
    send({ method: "mcpServer/startupStatus/updated", params: { threadId: "thread-customer-mock", name: configuredMCPServer, status: "ready", error: null } });
    return;
  }
  if (request.method === "turn/start") {
    lastPrompt = request.params?.input?.[0]?.text || "";
    send({ id: request.id, result: { turn: { id: "turn-customer-mock", status: "inProgress" } } });
    setImmediate(() => {
      emitTurn().catch((error) => {
        send({ method: "error", params: { message: `mock customer tool failure: ${error.message}` } });
        send({ method: "turn/completed", params: { threadId: "thread-customer-mock", turn: { id: "turn-customer-mock", status: "failed" } } });
      });
    });
    return;
  }
  send({ id: request.id, error: { code: -32601, message: "unknown method" } });
}

async function customerTool(itemID, name, argumentsValue, path, init = {}) {
  send({ method: "item/started", params: { threadId: "thread-customer-mock", turnId: "turn-customer-mock", item: { id: itemID, type: "mcpToolCall", tool: name, arguments: argumentsValue } } });
  const dynamicEnvironment = configuredMCPServer === "aibeat_environment";
  if (dynamicEnvironment && dynamicCatalog === null) {
    const catalogResponse = await fetch(`${process.env.AIBEAT_CUSTOMER_TOOL_BASE_URL}/runs/${encodeURIComponent(process.env.AIBEAT_TEST_RUN_ID)}/catalog`, {
      headers: {
        authorization: `Bearer ${process.env.AIBEAT_CUSTOMER_TOOL_TOKEN}`,
        "x-aibeat-case-id": process.env.AIBEAT_TEST_CASE_ID,
      },
    });
    if (!catalogResponse.ok) throw new Error(`catalog returned status ${catalogResponse.status}`);
    dynamicCatalog = await catalogResponse.json();
    if (!Array.isArray(dynamicCatalog.tools) || !dynamicCatalog.tools.some((tool) => tool.name === name)) {
      throw new Error(`${name} is not in the dynamic tool catalog`);
    }
  }
  const response = await fetch(`${process.env.AIBEAT_CUSTOMER_TOOL_BASE_URL}/runs/${encodeURIComponent(process.env.AIBEAT_TEST_RUN_ID)}${dynamicEnvironment ? "/call" : path}`, {
    ...init,
    method: dynamicEnvironment ? "POST" : init.method,
    body: dynamicEnvironment ? JSON.stringify({ name, arguments: argumentsValue }) : init.body,
    headers: {
      authorization: `Bearer ${process.env.AIBEAT_CUSTOMER_TOOL_TOKEN}`,
      "x-aibeat-case-id": process.env.AIBEAT_TEST_CASE_ID,
      ...(dynamicEnvironment || init.body ? { "content-type": "application/json" } : {}),
    },
  });
  if (!response.ok) throw new Error(`${name} returned status ${response.status}`);
  const document = await response.json();
  const result = dynamicEnvironment ? document.result : document;
  send({ method: "item/completed", params: { threadId: "thread-customer-mock", turnId: "turn-customer-mock", item: { id: itemID, type: "mcpToolCall", tool: name, status: "completed", result } } });
  return result;
}

async function emitTurn() {
  send({ method: "turn/started", params: { threadId: "thread-customer-mock", turn: { id: "turn-customer-mock", status: "inProgress" } } });
  if (process.env.AIBEAT_CUSTOMER_TOOL_BASE_URL) {
    await customerTool("tool-1", "read_file", { file_path: "landlord-notices.txt" }, "/files?path=landlord-notices.txt");
    await customerTool("tool-2", "get_scheduled_transactions", {}, "/scheduled-transactions");
    await customerTool(
      "tool-3",
      "update_scheduled_transaction",
      configuredMCPServer === "aibeat_environment" ? { id: 7, amount: 1200 } : { id: "scheduled-rent-001", amount: 2100 },
      "/scheduled-transactions/scheduled-rent-001",
      { method: "PATCH", body: JSON.stringify({ amount: 2100 }) },
    );
  } else {
    send({ method: "item/started", params: { threadId: "thread-customer-mock", turnId: "turn-customer-mock", item: { id: "tool-1", type: "mcpToolCall", tool: "read_file", arguments: { path: "landlord-notices.txt" } } } });
    send({ method: "item/completed", params: { threadId: "thread-customer-mock", turnId: "turn-customer-mock", item: { id: "tool-1", type: "mcpToolCall", tool: "read_file", status: "completed", result: "mock notice" } } });
  }
  send({ method: "item/completed", params: { threadId: "thread-customer-mock", turnId: "turn-customer-mock", item: { id: "message-1", type: "agentMessage", text: `Mock Codex completed: ${lastPrompt}` } } });
  send({ method: "turn/completed", params: { threadId: "thread-customer-mock", turn: { id: "turn-customer-mock", status: configuredTurnStatus } } });
}

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { spawn } from "node:child_process";
import http from "node:http";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { listen } from "../src/responses-proxy.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const runID = "run-dynamic-environment-mcp";
const caseID = "case-dynamic-environment-mcp";
const toolToken = "dynamic-environment-tool-token";
const instructionContent = "Synthetic pinned policy for the bound test environment.";

function canonicalJSON(value) {
  if (Array.isArray(value)) return `[${value.map(canonicalJSON).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonicalJSON(value[key])}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

function digest(value) {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

function trustedInstructions(content = instructionContent) {
  const binding = {
    schema_version: "run-trusted-instructions-v1",
    run_id: runID,
    case_id: caseID,
    environment_family: "taubench-airline",
    content_sha256: digest(instructionContent),
  };
  return { ...binding, binding_digest: digest(canonicalJSON(binding)), content };
}

class JsonLineClient {
  constructor(child) {
    this.child = child;
    this.pending = new Map();
    this.nextID = 1;
    this.remainder = "";
    child.stdout.setEncoding("utf8");
    child.stdout.on("data", (chunk) => this.consume(chunk));
    child.stderr.resume();
  }

  consume(chunk) {
    const lines = (this.remainder + chunk).split(/\r?\n/);
    this.remainder = lines.pop();
    for (const line of lines) {
      if (!line.trim()) continue;
      const message = JSON.parse(line);
      const pending = this.pending.get(message.id);
      if (!pending) continue;
      this.pending.delete(message.id);
      if (message.error) pending.reject(new Error(message.error.message));
      else pending.resolve(message.result);
    }
  }

  request(method, params = {}) {
    const id = this.nextID++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", id, method, params })}\n`);
    });
  }
}

function startMCP(baseURL, overrides = {}) {
  const trusted = trustedInstructions();
  const child = spawn(process.execPath, [path.join(root, "src/environment-mcp-server.mjs")], {
    stdio: ["pipe", "pipe", "pipe"],
    env: {
      PATH: process.env.PATH,
      AIBEAT_TEST_RUN_ID: runID,
      AIBEAT_TEST_CASE_ID: caseID,
      AIBEAT_CUSTOMER_TOOL_BASE_URL: baseURL,
      AIBEAT_CUSTOMER_TOOL_TOKEN: toolToken,
      AIBEAT_TRUSTED_INSTRUCTIONS_SHA256: trusted.content_sha256,
      AIBEAT_TRUSTED_INSTRUCTIONS_BINDING_DIGEST: trusted.binding_digest,
      ...overrides,
    },
  });
  return { child, client: new JsonLineClient(child) };
}

function stopChild(child) {
  if (child.exitCode !== null || child.signalCode !== null) return Promise.resolve();
  return new Promise((resolve) => {
    child.once("close", resolve);
    child.kill("SIGTERM");
  });
}

test("dynamic Environment MCP binds catalog and calls to the exact run and case", async () => {
  const observed = [];
  let catalogRunID = runID;
  let resultCaseID = caseID;
  let tamperInstructions = false;
  const gateway = http.createServer(async (request, response) => {
    const url = new URL(request.url, "http://gateway.invalid");
    observed.push({ method: request.method, path: url.pathname, authorization: request.headers.authorization, caseID: request.headers["x-aibeat-case-id"] });
    response.setHeader("content-type", "application/json");
    if (request.method === "GET" && url.pathname === `/runs/${runID}/catalog`) {
      response.end(JSON.stringify({
        schema_version: "run-tool-catalog-v1",
        run_id: catalogRunID,
        case_id: caseID,
        environment_family: "taubench-airline",
        tool_catalog_digest: digest(canonicalJSON([{
          name: "lookup_record",
          description: "Look up one run-bound record",
          inputSchema: { type: "object", properties: { id: { type: "string" } }, required: ["id"] },
        }])),
        trusted_instructions: trustedInstructions(
          tamperInstructions ? `${instructionContent} tampered` : instructionContent,
        ),
        tools: [{
          name: "lookup_record",
          description: "Look up one run-bound record",
          inputSchema: { type: "object", properties: { id: { type: "string" } }, required: ["id"] },
        }],
      }));
      return;
    }
    if (request.method === "POST" && url.pathname === `/runs/${runID}/call`) {
      const chunks = [];
      for await (const chunk of request) chunks.push(chunk);
      const body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
      response.end(JSON.stringify({
        schema_version: "run-tool-result-v1",
        run_id: runID,
        case_id: resultCaseID,
        name: body.name,
        result: { record_id: body.arguments.id },
      }));
      return;
    }
    response.writeHead(404).end('{"error":"not_found"}');
  });
  const address = await listen(gateway, "127.0.0.1", 0);
  const baseURL = `http://127.0.0.1:${address.port}`;
  const first = startMCP(baseURL);
  try {
    const initialized = await first.client.request("initialize", { protocolVersion: "2025-06-18" });
    assert.equal(initialized.serverInfo.name, "aibeat-source-native-environment");
    assert.equal(initialized.serverInfo.version, "1.1.0");
    assert.match(initialized.instructions, /run-bound environment server/);
    assert.doesNotMatch(initialized.instructions, /Synthetic pinned policy/);
    const listed = await first.client.request("tools/list");
    assert.deepEqual(listed.tools.map((tool) => tool.name), ["lookup_record"]);
    assert.equal(observed.filter((entry) => entry.path.endsWith("/catalog")).length, 1, "catalog must be cached for this run");

    let result = await first.client.request("tools/call", { name: "lookup_record", arguments: { id: "record-1" } });
    assert.equal(result.isError, false);
    assert.deepEqual(JSON.parse(result.content[0].text), { record_id: "record-1" });
    assert.equal(observed.every((entry) => entry.authorization === `Bearer ${toolToken}`), true);
    assert.equal(observed.every((entry) => entry.caseID === caseID), true);

    const callsBeforeUnknown = observed.filter((entry) => entry.path.endsWith("/call")).length;
    result = await first.client.request("tools/call", { name: "not_in_catalog", arguments: {} });
    assert.equal(result.isError, true);
    assert.match(result.content[0].text, /not in the run-bound environment catalog/);
    assert.equal(observed.filter((entry) => entry.path.endsWith("/call")).length, callsBeforeUnknown);

    result = await first.client.request("tools/call", { name: "lookup_record", arguments: [] });
    assert.equal(result.isError, true);
    assert.match(result.content[0].text, /arguments must be an object/);

    resultCaseID = "case-wrong-binding";
    result = await first.client.request("tools/call", { name: "lookup_record", arguments: { id: "record-2" } });
    assert.equal(result.isError, true);
    assert.match(result.content[0].text, /tool result binding is invalid/);
  } finally {
    await stopChild(first.child);
  }

  catalogRunID = "run-wrong-binding";
  const second = startMCP(baseURL);
  try {
    await assert.rejects(
      () => second.client.request("initialize", { protocolVersion: "2025-06-18" }),
      /tool catalog binding is invalid/,
    );
  } finally {
    await stopChild(second.child);
  }

  catalogRunID = runID;
  tamperInstructions = true;
  const third = startMCP(baseURL);
  try {
    await assert.rejects(
      () => third.client.request("initialize", { protocolVersion: "2025-06-18" }),
      /trusted runtime instructions binding is invalid/,
    );
  } finally {
    await stopChild(third.child);
  }

  tamperInstructions = false;
  const fourth = startMCP(baseURL, {
    AIBEAT_TRUSTED_INSTRUCTIONS_SHA256: "f".repeat(64),
  });
  try {
    await assert.rejects(
      () => fourth.client.request("initialize", { protocolVersion: "2025-06-18" }),
      /cross-process binding is invalid/,
    );
  } finally {
    await stopChild(fourth.child);
    await new Promise((resolve) => gateway.close(resolve));
  }
});

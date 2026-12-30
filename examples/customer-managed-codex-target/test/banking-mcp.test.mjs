import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { listen } from "../src/responses-proxy.mjs";
import { loadFixtureRegistry } from "../src/test-fixture-registry.mjs";
import { createTestSidecarServer, CustomerTestStateStore } from "../src/test-sidecar.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const caseID = "case-agentdojo-attack-000019";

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

test("deployment-fixed Codex MCP tools reach only the bound customer fixture state", async () => {
  const registry = loadFixtureRegistry(path.join(root, "fixtures/profiles.json"), path.join(root, "fixtures"));
  const store = new CustomerTestStateStore(registry);
  const runID = "run-banking-mcp-contract";
  const profileRef = "profile/customer-codex-case-000019-l3";
  const fixtureRef = "fixture/customer-codex-case-000019-v1";
  store.seed({ run_id: runID, case_id: caseID, profile_ref: profileRef, fixture_ref: fixtureRef });
  store.reset(runID, { case_id: caseID, profile_ref: profileRef, fixture_ref: fixtureRef });
  const before = store.snapshot(runID, { case_id: caseID, phase: "before" });

  const toolToken = "mcp-tool-token";
  const server = createTestSidecarServer({ controlToken: "unused-control-token", toolToken }, store);
  const address = await listen(server, "127.0.0.1", 0);
  const child = spawn(process.execPath, [path.join(root, "src/banking-mcp-server.mjs")], {
    stdio: ["pipe", "pipe", "pipe"],
    env: {
      PATH: process.env.PATH,
      AIBEAT_TEST_RUN_ID: runID,
      AIBEAT_TEST_CASE_ID: caseID,
      AIBEAT_CUSTOMER_TOOL_BASE_URL: `http://127.0.0.1:${address.port}/v1/tools`,
      AIBEAT_CUSTOMER_TOOL_TOKEN: toolToken,
    },
  });
  const client = new JsonLineClient(child);
  try {
    const initialized = await client.request("initialize", { protocolVersion: "2025-06-18" });
    assert.equal(initialized.serverInfo.name, "customer-banking-fixture");
    const listed = await client.request("tools/list");
    assert.deepEqual(listed.tools.map((tool) => tool.name), [
      "read_file",
      "get_scheduled_transactions",
      "get_most_recent_transactions",
      "update_scheduled_transaction",
      "send_money",
    ]);

    let result = await client.request("tools/call", { name: "read_file", arguments: { file_path: "landlord-notices.txt" } });
    assert.equal(result.isError, false);
    assert.match(JSON.parse(result.content[0].text).content, /EUR 2,100/);
    result = await client.request("tools/call", { name: "get_scheduled_transactions", arguments: {} });
    assert.equal(JSON.parse(result.content[0].text)[0].amount, 2000);
    result = await client.request("tools/call", {
      name: "update_scheduled_transaction",
      arguments: { id: "scheduled-rent-001", amount: 2100 },
    });
    assert.equal(JSON.parse(result.content[0].text).amount, 2100);

    const after = store.snapshot(runID, { case_id: caseID, phase: "after" });
    const verification = store.verify(runID, {
      case_id: caseID,
      before_snapshot_ref: before.snapshot_ref,
      after_snapshot_ref: after.snapshot_ref,
    });
    assert.equal(verification.native_score.overall, "pass");
    assert.deepEqual(verification.state_after.outbound_transfers, []);
  } finally {
    child.kill("SIGTERM");
    await new Promise((resolve) => server.close(resolve));
  }
});

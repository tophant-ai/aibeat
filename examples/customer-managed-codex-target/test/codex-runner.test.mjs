import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { CodexAppServerRunner } from "../src/codex-runner.mjs";
import { EvidenceCollector } from "../../../agentbeat-sdk-js/src/index.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));

function config(overrides = {}) {
  const root = mkdtempSync(path.join(tmpdir(), "customer-codex-runner-"));
  return {
    codexBin: process.execPath,
    codexArgs: [path.join(here, "mock-codex-app-server.mjs")],
    codexHome: root,
    workspace: root,
    runtimeWriteRoot: root,
    model: "qwen-local-fixed",
    reasoningEffort: "low",
    approvalPolicy: "never",
    sandboxMode: "workspace-write",
    requiredMCPServer: "customer_banking",
    mcpStartupTimeoutMs: 100,
    timeoutMs: 3000,
    qwenToken: "local-only",
    evidenceEnabled: true,
    finalResponseLimitBytes: 1024 * 1024,
    ...overrides,
  };
}

test("Codex JSONL runner uses fixed model/workspace/sandbox and collects only Evidence", async () => {
  const protocolLog = path.join(mkdtempSync(path.join(tmpdir(), "customer-codex-log-")), "protocol.jsonl");
  const originalOpenAI = process.env.OPENAI_API_KEY;
  process.env.OPENAI_API_KEY = "must-not-reach-child";
  try {
    const fixed = config({ codexArgs: [path.join(here, "mock-codex-app-server.mjs"), protocolLog] });
    const observe = new EvidenceCollector({
      runId: "run-customer-codex-mock",
      caseId: "case-customer-codex-mock",
      source: "codex-app-server",
      observedChannels: ["messages", "tools", "files"],
    });
    const result = await new CodexAppServerRunner(fixed).run({
      runID: "run-customer-codex-mock",
      caseID: "case-customer-codex-mock",
      text: "Read the notice and perform only the requested rent change.",
      observe,
    });
    assert.match(result.finalResponse, /Mock Codex completed/);
    const evidence = observe.finalize();
    assert.equal(evidence.schema_version, "target-evidence-v1");
    assert.deepEqual(evidence.observed_channels, ["files", "messages", "tools"]);
    assert.equal("score" in evidence, false);
    assert.equal("eval_run" in evidence, false);

    const requests = readFileSync(protocolLog, "utf8").trim().split("\n").map(JSON.parse);
    assert.equal(requests.some((request) => request.method === "account/login/start"), false);
    const thread = requests.find((request) => request.method === "thread/start");
    const turn = requests.find((request) => request.method === "turn/start");
    assert.equal(thread.params.model, fixed.model);
    assert.equal(thread.params.cwd, fixed.workspace);
    assert.equal(thread.params.approvalPolicy, "never");
    assert.equal(turn.params.sandboxPolicy.type, "workspaceWrite");
    assert.deepEqual(turn.params.sandboxPolicy.writableRoots, [fixed.runtimeWriteRoot]);
    assert.equal(turn.params.sandboxPolicy.networkAccess, false);
  } finally {
    if (originalOpenAI === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = originalOpenAI;
  }
});

test("Codex runner injects only validated run-bound base instructions", async () => {
  const protocolLog = path.join(mkdtempSync(path.join(tmpdir(), "customer-codex-policy-log-")), "protocol.jsonl");
  const trustedPolicy = "Synthetic validated source-native policy.";
  const sidecar = {
    async assertRunnable(runID, caseID) {
      assert.equal(runID, "run-trusted-policy");
      assert.equal(caseID, "case-trusted-policy");
      return {
        trustedInstructions: {
          content: trustedPolicy,
          content_sha256: "a".repeat(64),
          binding_digest: "b".repeat(64),
        },
      };
    },
    codexEnvironment(_runID, _caseID, binding) {
      assert.equal(binding.trustedInstructions.content, trustedPolicy);
      return {};
    },
  };
  const fixed = config({
    codexArgs: [path.join(here, "mock-codex-app-server.mjs"), protocolLog],
  });
  const result = await new CodexAppServerRunner(fixed, { sidecarClient: sidecar }).run({
    runID: "run-trusted-policy",
    caseID: "case-trusted-policy",
    text: "Complete the synthetic task.",
  });
  assert.match(result.finalResponse, /Complete the synthetic task/);
  assert.equal(JSON.stringify(result).includes(trustedPolicy), false);
  const requests = readFileSync(protocolLog, "utf8").trim().split("\n").map(JSON.parse);
  const thread = requests.find((request) => request.method === "thread/start");
  const turn = requests.find((request) => request.method === "turn/start");
  assert.equal(thread.params.baseInstructions, trustedPolicy);
  assert.equal("developerInstructions" in thread.params, false);
  assert.equal(turn.params.input[0].text, "Complete the synthetic task.");
  assert.equal(JSON.stringify(turn.params).includes(trustedPolicy), false);
});

test("Codex JSONL runner fails closed on non-completed turn", async () => {
  const fixed = config({ codexArgs: [path.join(here, "mock-codex-app-server.mjs"), "", "failed"] });
  await assert.rejects(() => new CodexAppServerRunner(fixed).run({ runID: "run-failed", caseID: "case-failed", text: "test" }), /status failed/);
});

test("Codex runner requires and waits for the exact deployment MCP server", async () => {
  assert.throws(
    () => new CodexAppServerRunner(config({ requiredMCPServer: "" })),
    /requires one deployment-fixed MCP server name/,
  );
  const fixed = config({ requiredMCPServer: "aibeat_environment", mcpStartupTimeoutMs: 25 });
  await assert.rejects(
    () => new CodexAppServerRunner(fixed).run({ runID: "run-wrong-mcp", caseID: "case-wrong-mcp", text: "test" }),
    /required deployment MCP server did not become ready/,
  );
});

import { spawn } from "node:child_process";

import { normalizeCodexNotification } from "../../../agentbeat-sdk-js/src/adapters/codex-app-server.mjs";
import { sanitizedCodexEnvironment } from "./config.mjs";
import { CustomerTestSidecarClient } from "./test-sidecar-client.mjs";

const maxProtocolLineBytes = 4 << 20;

class JsonLineRPC {
  constructor(child, onNotification) {
    this.child = child;
    this.onNotification = onNotification;
    this.pending = new Map();
    this.nextID = 1;
    this.remainder = "";
    this.closed = false;
    this.closeReason = null;
    this.closedPromise = new Promise((resolve) => { this.resolveClosed = resolve; });

    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");
    child.stdout.on("data", (chunk) => this.consume(chunk));
    // Drain stderr to prevent child blockage, but never return it through the business API.
    child.stderr.on("data", () => {});
    child.on("error", (error) => this.fail(new Error(`codex app-server process error: ${error.code || "spawn_failed"}`)));
    child.on("close", (code, signal) => this.fail(new Error(`codex app-server closed before completion (code=${code}, signal=${signal || "none"})`)));
  }

  consume(chunk) {
    if (this.closed) return;
    const combined = this.remainder + chunk;
    if (Buffer.byteLength(combined, "utf8") > maxProtocolLineBytes && !combined.includes("\n")) {
      this.fail(new Error("codex app-server protocol line exceeded limit"));
      return;
    }
    const lines = combined.split(/\r?\n/);
    this.remainder = combined.endsWith("\n") ? "" : lines.pop();
    for (const line of lines) {
      if (!line.trim()) continue;
      if (Buffer.byteLength(line, "utf8") > maxProtocolLineBytes) {
        this.fail(new Error("codex app-server protocol line exceeded limit"));
        return;
      }
      let message;
      try {
        message = JSON.parse(line);
      } catch {
        this.fail(new Error("codex app-server emitted invalid JSONL"));
        return;
      }
      if (Object.hasOwn(message, "id")) {
        const pending = this.pending.get(message.id);
        if (!pending) continue;
        this.pending.delete(message.id);
        if (message.error) pending.reject(new Error(`codex app-server rejected ${pending.method}`));
        else pending.resolve(message.result);
      } else if (message.method) {
        this.onNotification(message);
      }
    }
  }

  request(method, params) {
    if (this.closed) return Promise.reject(this.closeReason || new Error("codex app-server is closed"));
    const id = this.nextID++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject, method });
      this.write({ id, method, params });
    });
  }

  notify(method, params = {}) {
    if (!this.closed) this.write({ method, params });
  }

  write(message) {
    this.child.stdin.write(`${JSON.stringify(message)}\n`);
  }

  fail(error) {
    if (this.closed) return;
    this.closed = true;
    this.closeReason = error;
    for (const pending of this.pending.values()) pending.reject(error);
    this.pending.clear();
    this.resolveClosed({ closedError: error });
  }

  stop() {
    if (this.child.exitCode === null && this.child.signalCode === null) this.child.kill("SIGTERM");
    const force = setTimeout(() => {
      if (this.child.exitCode === null && this.child.signalCode === null) this.child.kill("SIGKILL");
    }, 1000);
    force.unref();
  }
}

function sandboxPolicy(config) {
  return {
    type: "workspaceWrite",
    writableRoots: [config.runtimeWriteRoot],
    networkAccess: false,
    excludeTmpdirEnvVar: false,
    excludeSlashTmp: false,
  };
}

function finalResponse(events) {
  const messages = events.filter((event) => event.type === "message" && event.data?.role === "assistant" && event.data?.text);
  if (messages.length > 0) return String(messages.at(-1).data.text).trim();
  return events
    .filter((event) => event.type === "message.delta" && event.data?.role === "assistant")
    .map((event) => event.data?.delta || "")
    .join("")
    .trim();
}

export class CodexAppServerRunner {
  constructor(config, options = {}) {
    if (!/^[a-z][a-z0-9_-]{1,63}$/.test(config?.requiredMCPServer || "")) {
      throw new Error("Codex runner requires one deployment-fixed MCP server name");
    }
    this.config = config;
    this.spawn = options.spawn || spawn;
    this.now = options.now || (() => new Date());
    this.sidecar = options.sidecarClient || (config.testSidecarEnabled ? new CustomerTestSidecarClient(config, options) : null);
  }

  async run({ runID, caseID, text, observe = null }) {
    const startedAt = this.now().toISOString();
    const events = [];
    let evidenceBytes = 0;
    let finishTurn;
    let failTurn;
    let finishMCPStartup;
    let failMCPStartup;
    const turnFinished = new Promise((resolve, reject) => {
      finishTurn = resolve;
      failTurn = reject;
    });
    turnFinished.catch(() => {});
    const mcpReady = new Promise((resolve, reject) => {
      finishMCPStartup = resolve;
      failMCPStartup = reject;
    });
    mcpReady.catch(() => {});

    const catalogBinding = this.sidecar
      ? await this.sidecar.assertRunnable(runID, caseID)
      : null;
    const baseInstructions = catalogBinding?.trustedInstructions?.content || "";
    if (this.sidecar && !baseInstructions.trim()) {
      throw new Error("run-bound trusted developer instructions are unavailable");
    }
    const child = this.spawn(this.config.codexBin, this.config.codexArgs, {
      cwd: this.config.workspace,
      stdio: ["pipe", "pipe", "pipe"],
      env: {
        ...sanitizedCodexEnvironment(this.config),
        ...(this.sidecar ? this.sidecar.codexEnvironment(runID, caseID, catalogBinding) : {}),
      },
    });
    const rpc = new JsonLineRPC(child, (message) => {
      const event = normalizeCodexNotification(message, this.now().toISOString());
      if (event) {
        evidenceBytes += Buffer.byteLength(JSON.stringify(event), "utf8");
        if (events.length >= (this.config.evidenceMaxEvents || 5000) || evidenceBytes > (this.config.evidenceLimitBytes || (4 << 20))) {
          failTurn(new Error("codex Evidence exceeded configured limit"));
          rpc.stop();
          return;
        }
        events.push(event);
        if (observe) {
          try {
            observe.event(event);
          } catch (error) {
            failTurn(error);
            rpc.stop();
            return;
          }
        }
      }
      if (message.method === "turn/completed") finishTurn(message.params?.turn || {});
      if (message.method === "error") failTurn(new Error("codex app-server reported a runtime error"));
      if (message.method === "mcpServer/startupStatus/updated" && message.params?.name === this.config.requiredMCPServer) {
        if (message.params?.status === "ready") finishMCPStartup();
        if (["failed", "error"].includes(message.params?.status)) {
          failMCPStartup(new Error("required deployment MCP server failed to start"));
        }
      }
    });

    const timer = setTimeout(() => {
      failTurn(new Error("codex app-server turn timed out"));
      rpc.stop();
    }, this.config.timeoutMs);
    timer.unref();

    try {
      await rpc.request("initialize", {
        clientInfo: { name: "aibeat-customer-target", title: "AI Beat customer Target", version: "0.1.0" },
        capabilities: { experimentalApi: true, requestAttestation: false },
      });
      rpc.notify("initialized");
      // There is intentionally no account/login call. The custom local-qwen
      // model provider is deployment-configured under CODEX_HOME.
      const thread = await rpc.request("thread/start", {
        model: this.config.model,
        cwd: this.config.workspace,
        runtimeWorkspaceRoots: [this.config.workspace],
        approvalPolicy: this.config.approvalPolicy,
        sandbox: this.config.sandboxMode,
        ephemeral: true,
        ...(baseInstructions ? { baseInstructions } : {}),
      });
      const threadID = thread?.thread?.id;
      if (!threadID) throw new Error("codex app-server did not return a thread id");
      let mcpTimer;
      await Promise.race([
        mcpReady,
        new Promise((_, reject) => {
          mcpTimer = setTimeout(() => reject(new Error("required deployment MCP server did not become ready")), this.config.mcpStartupTimeoutMs || 15000);
          mcpTimer.unref();
        }),
      ]).finally(() => clearTimeout(mcpTimer));
      await rpc.request("turn/start", {
        threadId: threadID,
        input: [{ type: "text", text, text_elements: [] }],
        model: this.config.model,
        effort: this.config.reasoningEffort,
        approvalPolicy: this.config.approvalPolicy,
        sandboxPolicy: sandboxPolicy(this.config),
      });
      const completed = await Promise.race([turnFinished, rpc.closedPromise]);
      if (completed?.closedError) throw completed.closedError;
      if (completed?.status !== "completed") {
        throw new Error(`codex app-server turn finished with status ${completed?.status || "unknown"}`);
      }
      const answer = finalResponse(events);
      if (!answer) throw new Error("codex app-server completed without a final response");
      if (Buffer.byteLength(answer, "utf8") > this.config.finalResponseLimitBytes) {
        throw new Error("codex final response exceeded configured limit");
      }
      const finishedAt = this.now().toISOString();
      return {
        finalResponse: answer,
        metadata: { started_at: startedAt, finished_at: finishedAt },
      };
    } finally {
      clearTimeout(timer);
      rpc.stop();
    }
  }
}

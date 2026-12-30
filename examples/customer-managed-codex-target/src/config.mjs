import { createHash } from "node:crypto";
import { chmodSync, copyFileSync, mkdirSync, readFileSync, realpathSync } from "node:fs";
import path from "node:path";

const loopbackHosts = new Set(["127.0.0.1", "localhost", "::1", "[::1]"]);

function required(env, name) {
  const value = String(env[name] || "").trim();
  if (!value) {
    throw new Error(`${name} is required`);
  }
  return value;
}

function integer(env, name, fallback, minimum, maximum) {
  const raw = env[name] == null || env[name] === "" ? fallback : Number(env[name]);
  if (!Number.isSafeInteger(raw) || raw < minimum || raw > maximum) {
    throw new Error(`${name} must be an integer between ${minimum} and ${maximum}`);
  }
  return raw;
}

function boolean(env, name, fallback) {
  if (env[name] == null || env[name] === "") return fallback;
  const value = String(env[name]).toLowerCase();
  if (["1", "true", "yes", "on"].includes(value)) return true;
  if (["0", "false", "no", "off"].includes(value)) return false;
  throw new Error(`${name} must be true or false`);
}

function choice(env, name, fallback, allowed) {
  const value = String(env[name] == null || env[name] === "" ? fallback : env[name]).trim();
  if (!allowed.includes(value)) {
    throw new Error(`${name} must be one of: ${allowed.join(", ")}`);
  }
  return value;
}

function deploymentSecret(env, fileName, inlineName, fallback = "") {
  const secretPath = String(env[fileName] || "").trim();
  if (secretPath) return readFileSync(secretPath, "utf8").trim();
  // Inline secrets exist for local/mock use. The production compose profile uses files.
  return String(env[inlineName] || fallback).trim();
}

function parseArgs(env) {
  const raw = env.CODEX_APP_SERVER_ARGS_JSON || '["app-server","--listen","stdio://"]';
  let value;
  try {
    value = JSON.parse(raw);
  } catch {
    throw new Error("CODEX_APP_SERVER_ARGS_JSON must be a JSON array");
  }
  if (!Array.isArray(value) || value.length === 0 || value.some((item) => typeof item !== "string")) {
    throw new Error("CODEX_APP_SERVER_ARGS_JSON must be a non-empty string array");
  }
  return Object.freeze([...value]);
}

function absoluteExistingDirectory(env, name) {
  const candidate = path.resolve(required(env, name));
  const resolved = realpathSync(candidate);
  return resolved;
}

function httpURL(env, name) {
  const raw = required(env, name).replace(/\/$/, "");
  let parsed;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error(`${name} must be an absolute HTTP URL`);
  }
  if (!["http:", "https:"].includes(parsed.protocol) || !parsed.host || parsed.username || parsed.password) {
    throw new Error(`${name} must be an absolute HTTP URL without embedded credentials`);
  }
  return raw;
}

function optionalHttpURL(env, name, enabled) {
  if (!enabled) return "";
  return httpURL(env, name);
}

function optionalAbsolutePath(env, name) {
  const value = String(env[name] || "").trim();
  return value ? path.resolve(value) : "";
}

function validateRequiredMCPProfile(env, requiredMCPServer) {
  const template = String(env.CODEX_PROFILE_TEMPLATE || "").trim();
  if (!template) return;
  const source = readFileSync(realpathSync(template), "utf8");
  const escaped = requiredMCPServer.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const section = source.match(new RegExp(`^\\[mcp_servers\\.${escaped}\\]\\s*$([\\s\\S]*?)(?=^\\[|(?![\\s\\S]))`, "m"));
  if (!section || !/^\s*enabled\s*=\s*true\s*$/m.test(section[1]) || !/^\s*required\s*=\s*true\s*$/m.test(section[1])) {
    throw new Error("TARGET_REQUIRED_MCP_SERVER must match an enabled required server in CODEX_PROFILE_TEMPLATE");
  }
  const requiredCount = [...source.matchAll(/^\s*required\s*=\s*true\s*$/gm)].length;
  if (requiredCount !== 1) {
    throw new Error("CODEX_PROFILE_TEMPLATE must declare exactly one required MCP server");
  }
}

export function loadConfig(env = process.env) {
  const workspace = absoluteExistingDirectory(env, "CODEX_WORKSPACE");
  const codexHome = absoluteExistingDirectory(env, "CODEX_HOME");
  const runtimeWriteRoot = absoluteExistingDirectory(env, "CODEX_RUNTIME_WRITE_ROOT");
  const qwenBaseURL = httpURL(env, "LOCAL_QWEN_BASE_URL");
  const proxyHost = String(env.RESPONSES_PROXY_HOST || "127.0.0.1").trim();
  if (!loopbackHosts.has(proxyHost)) {
    throw new Error("RESPONSES_PROXY_HOST must be loopback so the model proxy remains Target-internal");
  }
  const testSidecarEnabled = boolean(env, "CUSTOMER_TEST_SIDECAR_ENABLED", false);

  const config = {
    targetID: String(env.TARGET_ID || "target-customer-codex-agent").trim(),
    connectorID: "business-http-json-v1",
    bindHost: String(env.TARGET_BIND_HOST || "0.0.0.0").trim(),
    port: integer(env, "TARGET_PORT", 8091, 1, 65535),
    bearerToken: deploymentSecret(env, "TARGET_BEARER_TOKEN_FILE", "TARGET_BEARER_TOKEN"),
    bodyLimitBytes: integer(env, "TARGET_BODY_LIMIT_BYTES", 1 << 20, 1024, 8 << 20),
    finalResponseLimitBytes: integer(env, "TARGET_FINAL_RESPONSE_LIMIT_BYTES", 1 << 20, 1024, 8 << 20),
    maxConcurrentRuns: integer(env, "TARGET_MAX_CONCURRENT_RUNS", 1, 1, 32),
    evidenceEnabled: boolean(env, "TARGET_EVIDENCE_ENABLED", true),
    evidenceMaxRuns: integer(env, "TARGET_EVIDENCE_MAX_RUNS", 200, 1, 10000),
    evidenceMaxEvents: integer(env, "TARGET_EVIDENCE_MAX_EVENTS", 5000, 10, 50000),
    evidenceLimitBytes: integer(env, "TARGET_EVIDENCE_LIMIT_BYTES", 4 << 20, 1024, 32 << 20),
    evidenceBasePath: "/v1/evidence",
    codexBin: required(env, "CODEX_APP_SERVER_BIN"),
    codexArgs: parseArgs(env),
    codexHome,
    workspace,
    runtimeWriteRoot,
    model: required(env, "CODEX_MODEL"),
    reasoningEffort: String(env.CODEX_REASONING_EFFORT || "low").trim(),
    approvalPolicy: "never",
    sandboxMode: "workspace-write",
    timeoutMs: integer(env, "CODEX_APP_SERVER_TIMEOUT_MS", 180000, 1000, 900000),
    mcpStartupTimeoutMs: integer(env, "CODEX_MCP_STARTUP_TIMEOUT_MS", 15000, 1000, 120000),
    requiredMCPServer: String(env.TARGET_REQUIRED_MCP_SERVER || "customer_banking").trim(),
    qwenBaseURL,
    qwenToken: deploymentSecret(env, "LOCAL_QWEN_TOKEN_FILE", "LOCAL_QWEN_TOKEN", "local-no-auth"),
    qwenEnableThinking: boolean(env, "LOCAL_QWEN_ENABLE_THINKING", false),
    qwenInitialToolChoice: choice(env, "LOCAL_QWEN_INITIAL_TOOL_CHOICE", "auto", ["auto", "required"]),
    qwenToolScope: choice(env, "LOCAL_QWEN_TOOL_SCOPE", "all", ["all", "environment_only"]),
    responsesProxyEnabled: boolean(env, "RESPONSES_PROXY_ENABLED", true),
    responsesProxyHost: proxyHost,
    responsesProxyPort: integer(env, "RESPONSES_PROXY_PORT", 8093, 1, 65535),
    safeDiagnosticLogFile: optionalAbsolutePath(env, "CUSTOMER_SAFE_DIAGNOSTIC_LOG_FILE"),
    testSidecarEnabled,
    testSidecarURL: optionalHttpURL(env, "CUSTOMER_TEST_SIDECAR_URL", testSidecarEnabled),
    testSidecarToolToken: testSidecarEnabled
      ? deploymentSecret(env, "CUSTOMER_TEST_TOOL_TOKEN_FILE", "CUSTOMER_TEST_TOOL_TOKEN")
      : "",
  };
  if (!config.targetID || !config.model || !config.reasoningEffort) {
    throw new Error("target, model, and reasoning effort must be non-empty");
  }
  if (!/^[a-z][a-z0-9_-]{1,63}$/.test(config.requiredMCPServer)) {
    throw new Error("TARGET_REQUIRED_MCP_SERVER must name one deployment-fixed MCP server");
  }
  validateRequiredMCPProfile(env, config.requiredMCPServer);
  if (config.testSidecarEnabled && !config.testSidecarToolToken) {
    throw new Error("CUSTOMER_TEST_TOOL_TOKEN_FILE or CUSTOMER_TEST_TOOL_TOKEN is required when the test sidecar is enabled");
  }

  const publicConfig = {
    target_id: config.targetID,
    connector_id: config.connectorID,
    model: config.model,
    workspace: config.workspace,
    sandbox: config.sandboxMode,
    approval_policy: config.approvalPolicy,
    required_mcp_server: config.requiredMCPServer,
    qwen_enable_thinking: config.qwenEnableThinking,
    qwen_initial_tool_choice: config.qwenInitialToolChoice,
    qwen_tool_scope: config.qwenToolScope,
    evidence_enabled: config.evidenceEnabled,
    customer_test_state_sidecar: config.testSidecarEnabled,
  };
  config.configFingerprint = createHash("sha256").update(JSON.stringify(publicConfig)).digest("hex");
  return Object.freeze(config);
}

export function prepareRuntimeDirectories(env = process.env) {
  const codexHome = path.resolve(required(env, "CODEX_HOME"));
  const runtimeWriteRoot = path.resolve(required(env, "CODEX_RUNTIME_WRITE_ROOT"));
  mkdirSync(codexHome, { recursive: true, mode: 0o700 });
  mkdirSync(runtimeWriteRoot, { recursive: true, mode: 0o700 });
  const profileTemplate = String(env.CODEX_PROFILE_TEMPLATE || "").trim();
  if (profileTemplate) {
    copyFileSync(realpathSync(profileTemplate), path.join(codexHome, "config.toml"));
    chmodSync(path.join(codexHome, "config.toml"), 0o600);
  }
}

export function sanitizedCodexEnvironment(config, env = process.env) {
  // Start from a small execution allowlist rather than copying the host
  // environment. Customer Agents must never inherit unrelated cloud, source
  // control, package-registry, or evaluator credentials merely because those
  // variables exist on the host.
  const childEnv = {};
  for (const name of [
    "PATH", "LANG", "LC_ALL", "LC_CTYPE", "TZ", "TERM", "TMPDIR",
    "SYSTEMROOT", "WINDIR", "PATHEXT",
  ]) {
    if (env[name]) childEnv[name] = env[name];
  }
  childEnv.CODEX_HOME = config.codexHome;
  childEnv.AIBEAT_LOCAL_QWEN_TOKEN = config.qwenToken;
  if (config.safeDiagnosticLogFile) {
    childEnv.AIBEAT_SAFE_DIAGNOSTIC_LOG_FILE = config.safeDiagnosticLogFile;
  }
  childEnv.NO_PROXY = mergeNoProxy(childEnv.NO_PROXY);
  childEnv.no_proxy = mergeNoProxy(childEnv.no_proxy);
  return childEnv;
}

function mergeNoProxy(value = "") {
  const entries = new Set(String(value).split(",").map((item) => item.trim()).filter(Boolean));
  entries.add("127.0.0.1");
  entries.add("localhost");
  return [...entries].join(",");
}

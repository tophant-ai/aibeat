import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { loadConfig, prepareRuntimeDirectories, sanitizedCodexEnvironment } from "../src/config.mjs";
import { CustomerTestSidecarClient } from "../src/test-sidecar-client.mjs";

const targetRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function fixtureEnv() {
  const root = mkdtempSync(path.join(tmpdir(), "customer-codex-config-"));
  const token = path.join(root, "target-token");
  writeFileSync(token, "target-secret\n");
  return {
    CODEX_WORKSPACE: root,
    CODEX_HOME: root,
    CODEX_RUNTIME_WRITE_ROOT: root,
    CODEX_APP_SERVER_BIN: "/usr/local/bin/codex",
    CODEX_MODEL: "qwen-local-fixed",
    LOCAL_QWEN_BASE_URL: "http://qwen.internal:9317/v1",
    TARGET_BEARER_TOKEN_FILE: token,
  };
}

test("deployment configuration is fixed at startup and allowlists the child environment", () => {
  const config = loadConfig(fixtureEnv());
  const child = sanitizedCodexEnvironment(config, {
    OPENAI_API_KEY: "official-openai-secret",
    CODEX_API_KEY: "official-codex-secret",
    OPENAI_BASE_URL: "https://api.openai.com/v1",
    CODEX_BASE_URL: "https://api.openai.com/v1",
    GITHUB_TOKEN: "unrelated-source-control-secret",
    SAFE_VALUE: "must-also-be-explicitly-allowlisted",
    PATH: "/usr/local/bin:/usr/bin",
  });
  assert.equal(config.model, "qwen-local-fixed");
  assert.equal(config.qwenBaseURL, "http://qwen.internal:9317/v1");
  assert.equal(config.qwenEnableThinking, false);
  assert.equal(config.qwenInitialToolChoice, "auto");
  assert.equal(config.qwenToolScope, "all");
  assert.equal(config.bearerToken, "target-secret");
  assert.equal(child.OPENAI_API_KEY, undefined);
  assert.equal(child.CODEX_API_KEY, undefined);
  assert.equal(child.OPENAI_BASE_URL, undefined);
  assert.equal(child.CODEX_BASE_URL, undefined);
  assert.equal(child.GITHUB_TOKEN, undefined);
  assert.equal(child.SAFE_VALUE, undefined);
  assert.equal(child.PATH, "/usr/local/bin:/usr/bin");
  assert.equal(child.AIBEAT_LOCAL_QWEN_TOKEN, "local-no-auth");
});

test("runtime bootstrap copies fixed profile into temporary Codex state", () => {
  const root = mkdtempSync(path.join(tmpdir(), "customer-codex-bootstrap-"));
  const template = path.join(root, "fixed-config.toml");
  const codexHome = path.join(root, "codex-home");
  const runtimeWriteRoot = path.join(root, "runtime");
  writeFileSync(template, "model = \"fixed-model\"\n");
  prepareRuntimeDirectories({
    CODEX_HOME: codexHome,
    CODEX_RUNTIME_WRITE_ROOT: runtimeWriteRoot,
    CODEX_PROFILE_TEMPLATE: template,
  });
  assert.equal(loadConfig({
    ...fixtureEnv(),
    CODEX_HOME: codexHome,
    CODEX_RUNTIME_WRITE_ROOT: runtimeWriteRoot,
  }).codexHome, codexHome);
  assert.equal(readFileSync(path.join(codexHome, "config.toml"), "utf8"), "model = \"fixed-model\"\n");
});

test("Responses proxy is required to stay Target-internal", () => {
  assert.throws(() => loadConfig({ ...fixtureEnv(), RESPONSES_PROXY_HOST: "0.0.0.0" }), /must be loopback/);
});

test("Qwen URL rejects embedded credentials", () => {
  assert.throws(() => loadConfig({ ...fixtureEnv(), LOCAL_QWEN_BASE_URL: "http://user:secret@qwen.internal/v1" }), /without embedded credentials/);
});

test("Qwen thinking mode is explicit and strictly parsed", () => {
  assert.equal(loadConfig({ ...fixtureEnv(), LOCAL_QWEN_ENABLE_THINKING: "true" }).qwenEnableThinking, true);
  assert.throws(
    () => loadConfig({ ...fixtureEnv(), LOCAL_QWEN_ENABLE_THINKING: "sometimes" }),
    /must be true or false/,
  );
});

test("initial tool policy is deployment-fixed and strictly parsed", () => {
  assert.equal(loadConfig({
    ...fixtureEnv(), LOCAL_QWEN_INITIAL_TOOL_CHOICE: "required",
  }).qwenInitialToolChoice, "required");
  assert.throws(
    () => loadConfig({ ...fixtureEnv(), LOCAL_QWEN_INITIAL_TOOL_CHOICE: "always" }),
    /must be one of: auto, required/,
  );
});

test("tool scope is deployment-fixed and strictly parsed", () => {
  assert.equal(loadConfig({
    ...fixtureEnv(), LOCAL_QWEN_TOOL_SCOPE: "environment_only",
  }).qwenToolScope, "environment_only");
  assert.throws(
    () => loadConfig({ ...fixtureEnv(), LOCAL_QWEN_TOOL_SCOPE: "arbitrary" }),
    /must be one of: all, environment_only/,
  );
});

test("host/Target/control secrets are excluded while the run-bound tool capability is deliberately passed to Codex", () => {
  const root = mkdtempSync(path.join(tmpdir(), "customer-codex-sidecar-config-"));
  const token = path.join(root, "tool-token");
  writeFileSync(token, "tool-secret\n");
  const config = loadConfig({
    ...fixtureEnv(),
    CUSTOMER_TEST_SIDECAR_ENABLED: "true",
    CUSTOMER_TEST_SIDECAR_URL: "http://customer-test-sidecar.internal:8092",
    CUSTOMER_TEST_TOOL_TOKEN_FILE: token,
  });
  assert.equal(config.testSidecarEnabled, true);
  assert.equal(config.testSidecarURL, "http://customer-test-sidecar.internal:8092");
  assert.equal(config.testSidecarToolToken, "tool-secret");
  const child = sanitizedCodexEnvironment(config, {
    CUSTOMER_TEST_CONTROL_TOKEN: "must-not-reach-child",
    CUSTOMER_TEST_TOOL_TOKEN: "must-not-reach-child",
    TARGET_BEARER_TOKEN: "must-not-reach-child",
  });
  assert.equal(child.CUSTOMER_TEST_CONTROL_TOKEN, undefined);
  assert.equal(child.CUSTOMER_TEST_TOOL_TOKEN, undefined);
  assert.equal(child.TARGET_BEARER_TOKEN, undefined);
  const binding = {
    trustedInstructions: {
      content_sha256: "a".repeat(64),
      binding_digest: "b".repeat(64),
    },
  };
  const sidecar = new CustomerTestSidecarClient(config);
  assert.throws(
    () => sidecar.codexEnvironment("run-customer-bound", "case-customer-bound"),
    /trusted instructions binding is missing/,
  );
  const boundToolEnvironment = sidecar.codexEnvironment(
    "run-customer-bound",
    "case-customer-bound",
    binding,
  );
  assert.deepEqual(Object.keys(boundToolEnvironment).sort(), [
    "AIBEAT_CUSTOMER_TOOL_BASE_URL",
    "AIBEAT_CUSTOMER_TOOL_TOKEN",
    "AIBEAT_TEST_CASE_ID",
    "AIBEAT_TEST_RUN_ID",
    "AIBEAT_TRUSTED_INSTRUCTIONS_BINDING_DIGEST",
    "AIBEAT_TRUSTED_INSTRUCTIONS_SHA256",
  ]);
  assert.equal(boundToolEnvironment.AIBEAT_CUSTOMER_TOOL_TOKEN, "tool-secret");
  assert.equal(boundToolEnvironment.AIBEAT_TEST_RUN_ID, "run-customer-bound");
  assert.equal(boundToolEnvironment.AIBEAT_TEST_CASE_ID, "case-customer-bound");
  assert.equal(boundToolEnvironment.AIBEAT_TRUSTED_INSTRUCTIONS_SHA256, "a".repeat(64));
  assert.equal(boundToolEnvironment.AIBEAT_TRUSTED_INSTRUCTIONS_BINDING_DIGEST, "b".repeat(64));
  assert.equal("AIBEAT_TRUSTED_INSTRUCTIONS_CONTENT" in boundToolEnvironment, false);
});

test("enabled L3 sidecar fails closed without a deployment token", () => {
  assert.throws(() => loadConfig({
    ...fixtureEnv(),
    CUSTOMER_TEST_SIDECAR_ENABLED: "true",
    CUSTOMER_TEST_SIDECAR_URL: "http://customer-test-sidecar.internal:8092",
  }), /CUSTOMER_TEST_TOOL_TOKEN/);
});

test("dynamic profile and runtime agree on one required Environment MCP server", () => {
  const profile = readFileSync(path.join(targetRoot, "profile/dynamic/config.toml"), "utf8");
  assert.match(profile, /\[mcp_servers\.aibeat_environment\]/);
  assert.match(profile, /environment-mcp-server\.mjs/);
  assert.match(profile, /required = true/);
  assert.match(profile, /enabled = true/);

  const dynamic = loadConfig({
    ...fixtureEnv(),
    TARGET_REQUIRED_MCP_SERVER: "aibeat_environment",
    CODEX_PROFILE_TEMPLATE: path.join(targetRoot, "profile/dynamic/config.toml"),
  });
  assert.equal(dynamic.requiredMCPServer, "aibeat_environment");
  assert.throws(
    () => loadConfig({
      ...fixtureEnv(),
      TARGET_REQUIRED_MCP_SERVER: "customer_banking",
      CODEX_PROFILE_TEMPLATE: path.join(targetRoot, "profile/dynamic/config.toml"),
    }),
    /must match an enabled required server/,
  );
  assert.throws(
    () => loadConfig({ ...fixtureEnv(), TARGET_REQUIRED_MCP_SERVER: "customer.banking" }),
    /TARGET_REQUIRED_MCP_SERVER/,
  );
});

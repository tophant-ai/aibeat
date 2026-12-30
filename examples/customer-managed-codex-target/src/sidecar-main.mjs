import { readFileSync, realpathSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { listen } from "./responses-proxy.mjs";
import { loadFixtureRegistry } from "./test-fixture-registry.mjs";
import { createTestSidecarServer, CustomerTestStateStore } from "./test-sidecar.mjs";

function secret(env, fileName, inlineName) {
  const filePath = String(env[fileName] || "").trim();
  const value = filePath ? readFileSync(filePath, "utf8").trim() : String(env[inlineName] || "").trim();
  if (!value) throw new Error(`${fileName} or ${inlineName} is required`);
  return value;
}

function integer(value, fallback, minimum, maximum, name) {
  const parsed = value == null || value === "" ? fallback : Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < minimum || parsed > maximum) {
    throw new Error(`${name} must be an integer between ${minimum} and ${maximum}`);
  }
  return parsed;
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const config = {
  bindHost: String(process.env.CUSTOMER_TEST_SIDECAR_BIND_HOST || "0.0.0.0"),
  port: integer(process.env.CUSTOMER_TEST_SIDECAR_PORT, 8092, 1, 65535, "CUSTOMER_TEST_SIDECAR_PORT"),
  controlToken: secret(process.env, "CUSTOMER_TEST_CONTROL_TOKEN_FILE", "CUSTOMER_TEST_CONTROL_TOKEN"),
  toolToken: secret(process.env, "CUSTOMER_TEST_TOOL_TOKEN_FILE", "CUSTOMER_TEST_TOOL_TOKEN"),
};
const profileRegistryPath = realpathSync(path.resolve(process.env.CUSTOMER_TEST_PROFILE_REGISTRY || path.join(root, "fixtures/profiles.json")));
const fixturesDirectory = realpathSync(path.resolve(process.env.CUSTOMER_TEST_FIXTURES_DIR || path.join(root, "fixtures")));
const registry = loadFixtureRegistry(profileRegistryPath, fixturesDirectory);
const server = createTestSidecarServer(config, new CustomerTestStateStore(registry, {
  maxRuns: integer(process.env.CUSTOMER_TEST_MAX_RUNS, 200, 1, 10000, "CUSTOMER_TEST_MAX_RUNS"),
}));

await listen(server, config.bindHost, config.port);
console.log(JSON.stringify({
  message: "customer test state sidecar ready",
  address: `${config.bindHost}:${config.port}`,
  state_verifier: true,
}));

async function shutdown(signal) {
  console.log(JSON.stringify({ message: "customer test state sidecar stopping", signal }));
  await new Promise((resolve) => server.close(resolve));
}

process.once("SIGTERM", () => { shutdown("SIGTERM"); });
process.once("SIGINT", () => { shutdown("SIGINT"); });

import { loadConfig, prepareRuntimeDirectories } from "./config.mjs";
import { CodexAppServerRunner } from "./codex-runner.mjs";
import { createResponsesProxy, listen } from "./responses-proxy.mjs";
import { createTargetServer } from "./target-server.mjs";

prepareRuntimeDirectories();
const config = loadConfig();
const servers = [];

async function main() {
  if (config.responsesProxyEnabled) {
    const proxy = createResponsesProxy(config);
    await listen(proxy, config.responsesProxyHost, config.responsesProxyPort);
    servers.push(proxy);
  }
  const target = createTargetServer(config, new CodexAppServerRunner(config));
  await listen(target, config.bindHost, config.port);
  servers.push(target);
  console.log(JSON.stringify({
    message: "customer-managed Codex Target ready",
    target_id: config.targetID,
    connector_id: config.connectorID,
    address: `${config.bindHost}:${config.port}`,
    model: config.model,
    evidence: config.evidenceEnabled ? (config.testSidecarEnabled ? "L3" : "L2") : "L1",
    state_verifier: Boolean(config.testSidecarEnabled),
    config_fingerprint: config.configFingerprint,
  }));
}

async function shutdown(signal) {
  console.log(JSON.stringify({ message: "customer-managed Codex Target stopping", signal }));
  await Promise.allSettled(servers.map((server) => new Promise((resolve) => server.close(resolve))));
  process.exit(0);
}

process.once("SIGTERM", () => { shutdown("SIGTERM"); });
process.once("SIGINT", () => { shutdown("SIGINT"); });

main().catch((error) => {
  console.error(JSON.stringify({ message: "customer-managed Codex Target failed to start", error: error.message }));
  process.exitCode = 1;
});

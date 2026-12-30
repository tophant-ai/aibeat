import { createTargetServer as createSDKTargetServer } from "../../../agentbeat-sdk-js/src/node.mjs";

// Codex-specific Target wiring. The SDK owns the canonical HTTP transport,
// invocation validation, correlation binding, replay protection, Evidence
// lifecycle, and Evidence GET. This file only binds those facilities to the
// deployment-fixed Codex runner.
export function createTargetServer(config, runner, options = {}) {
  return createSDKTargetServer({
    targetId: config.targetID,
    connectorId: config.connectorID,
    auth: config.bearerToken,
    maxConcurrentRuns: config.maxConcurrentRuns,
    maxRequestBytes: config.bodyLimitBytes,
    logger: options.logger === undefined ? console : options.logger,
    evidence: config.evidenceEnabled ? {
      source: "codex-app-server",
      observedChannels: ["messages", "tools", "files"],
      maxRuns: config.evidenceMaxRuns,
      maxEvents: config.evidenceMaxEvents,
      maxBytes: config.evidenceLimitBytes,
      ...(options.evidenceStore ? { store: options.evidenceStore } : {}),
    } : false,
    health: {
      management: "customer_managed",
      execution_route: "direct_target",
      model: config.model,
      config_fingerprint: config.configFingerprint,
      official_credentials_used: false,
      state_verifier: Boolean(config.testSidecarEnabled),
    },
    async invoke({ runId, caseId, input, metadata, observe }) {
      return runner.run({
        runID: runId,
        caseID: caseId,
        text: input.text,
        metadata,
        observe,
      });
    },
  });
}

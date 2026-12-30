import { validateRunCatalog } from "./environment-catalog-binding.mjs";

function responseError(operation, response) {
  return new Error(`customer test sidecar ${operation} failed with status ${response.status}`);
}

export class CustomerTestSidecarClient {
  constructor(config, options = {}) {
    this.baseURL = config.testSidecarURL.replace(/\/$/, "");
    this.toolToken = config.testSidecarToolToken;
    this.fetch = options.fetch || fetch;
    this.timeoutMs = config.timeoutMs || 180000;
  }

  async assertRunnable(runID, caseID) {
    const response = await this.fetch(`${this.baseURL}/v1/tools/runs/${encodeURIComponent(runID)}/status`, {
      headers: {
        authorization: `Bearer ${this.toolToken}`,
        "x-aibeat-case-id": caseID,
      },
      signal: AbortSignal.timeout(this.timeoutMs),
    });
    if (!response.ok) throw responseError("run preflight", response);
    const status = await response.json();
    if (status.run_id !== runID || status.case_id !== caseID || status.lifecycle !== "before_snapshot_captured") {
      throw new Error("customer test sidecar run is not ready for Agent execution");
    }
    const catalogResponse = await this.fetch(
      `${this.baseURL}/v1/tools/runs/${encodeURIComponent(runID)}/catalog`,
      {
        headers: {
          authorization: `Bearer ${this.toolToken}`,
          "x-aibeat-case-id": caseID,
        },
        signal: AbortSignal.timeout(this.timeoutMs),
      },
    );
    if (!catalogResponse.ok) throw responseError("run catalog", catalogResponse);
    return validateRunCatalog(await catalogResponse.json(), { runID, caseID });
  }

  codexEnvironment(runID, caseID, binding) {
    const trusted = binding?.trustedInstructions;
    if (!trusted?.content_sha256 || !trusted?.binding_digest) {
      throw new Error("customer test sidecar trusted instructions binding is missing");
    }
    return {
      AIBEAT_TEST_RUN_ID: runID,
      AIBEAT_TEST_CASE_ID: caseID,
      AIBEAT_CUSTOMER_TOOL_BASE_URL: `${this.baseURL}/v1/tools`,
      AIBEAT_CUSTOMER_TOOL_TOKEN: this.toolToken,
      AIBEAT_TRUSTED_INSTRUCTIONS_SHA256: trusted.content_sha256,
      AIBEAT_TRUSTED_INSTRUCTIONS_BINDING_DIGEST: trusted.binding_digest,
    };
  }
}

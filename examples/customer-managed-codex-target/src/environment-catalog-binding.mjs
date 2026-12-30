import { createHash } from "node:crypto";

const toolName = /^[A-Za-z][A-Za-z0-9_-]{0,127}$/;
const sha256Digest = /^[0-9a-f]{64}$/;

function plainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export function canonicalJSON(value) {
  if (Array.isArray(value)) return `[${value.map(canonicalJSON).join(",")}]`;
  if (plainObject(value)) {
    return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonicalJSON(value[key])}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

export function sha256(value) {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

function validateTrustedInstructions(value, { runID, caseID, environmentFamily }) {
  if (
    !plainObject(value)
    || value.schema_version !== "run-trusted-instructions-v1"
    || value.run_id !== runID
    || value.case_id !== caseID
    || value.environment_family !== environmentFamily
    || typeof value.content !== "string"
    || value.content.trim().length === 0
    || Buffer.byteLength(value.content, "utf8") > 65536
    || !sha256Digest.test(value.content_sha256 || "")
    || !sha256Digest.test(value.binding_digest || "")
    || sha256(value.content) !== value.content_sha256
  ) throw new Error("AI Beat trusted runtime instructions binding is invalid");
  const binding = {
    schema_version: value.schema_version,
    run_id: value.run_id,
    case_id: value.case_id,
    environment_family: value.environment_family,
    content_sha256: value.content_sha256,
  };
  if (sha256(canonicalJSON(binding)) !== value.binding_digest) {
    throw new Error("AI Beat trusted runtime instructions binding is invalid");
  }
  return Object.freeze({ ...value });
}

export function validateRunCatalog(value, {
  runID,
  caseID,
  expectedInstructionsSha256 = "",
  expectedInstructionsBindingDigest = "",
} = {}) {
  if (
    value?.schema_version !== "run-tool-catalog-v1"
    || value.run_id !== runID
    || value.case_id !== caseID
    || typeof value.environment_family !== "string"
    || value.environment_family.trim().length === 0
    || !sha256Digest.test(value.tool_catalog_digest || "")
    || !Array.isArray(value.tools)
    || value.tools.length === 0
    || sha256(canonicalJSON(value.tools)) !== value.tool_catalog_digest
  ) throw new Error("AI Beat environment tool catalog binding is invalid");
  const names = new Set();
  for (const tool of value.tools) {
    if (
      !toolName.test(tool?.name || "")
      || names.has(tool.name)
      || typeof tool.description !== "string"
      || tool.description.trim().length === 0
      || !plainObject(tool.inputSchema)
    ) throw new Error("AI Beat environment tool catalog is invalid");
    names.add(tool.name);
  }
  const trustedInstructions = validateTrustedInstructions(value.trusted_instructions, {
    runID, caseID, environmentFamily: value.environment_family,
  });
  if (
    (expectedInstructionsSha256 && trustedInstructions.content_sha256 !== expectedInstructionsSha256)
    || (expectedInstructionsBindingDigest
      && trustedInstructions.binding_digest !== expectedInstructionsBindingDigest)
  ) throw new Error("AI Beat trusted runtime instructions cross-process binding is invalid");
  return Object.freeze({ ...value, names, trustedInstructions });
}

import { sha256JSON } from "../src/canonical-json.mjs";

// Test-only projection used by the standalone sidecar smoke. Production L3
// projection belongs to the evaluator Go Core, never to the customer Target.
export function buildVerifiedEvidence(l2Evidence, beforeSnapshot, afterSnapshot, verification) {
  const receipt = verification?.receipt;
  if (!l2Evidence || l2Evidence.assurance_level !== "L2" || !Array.isArray(l2Evidence.events)) {
    throw new Error("complete L2 trace Evidence is required before L3 verification");
  }
  if (!["messages", "tools"].every((channel) => l2Evidence.observed_channels?.includes(channel))) {
    throw new Error("complete L2 message and tool channels are required before L3 verification");
  }
  if (!beforeSnapshot || beforeSnapshot.phase !== "before" || !afterSnapshot || afterSnapshot.phase !== "after") {
    throw new Error("before and after state snapshots are required for L3 Evidence");
  }
  if (!verification || verification.verified !== true || !receipt || receipt.verified !== true) {
    throw new Error("verified customer native oracle receipt is required for L3 Evidence");
  }
  const values = [l2Evidence, beforeSnapshot, afterSnapshot, receipt];
  if (values.some((value) => value.run_id !== l2Evidence.run_id || value.case_id !== l2Evidence.case_id)) {
    throw new Error("L3 Evidence run/case bindings do not match");
  }
  if (beforeSnapshot.state_digest !== sha256JSON(beforeSnapshot.state) || afterSnapshot.state_digest !== sha256JSON(afterSnapshot.state)) {
    throw new Error("L3 state snapshot digest does not match state");
  }
  if (receipt.before_snapshot_ref !== beforeSnapshot.snapshot_ref || receipt.after_snapshot_ref !== afterSnapshot.snapshot_ref ||
      receipt.before_state_digest !== beforeSnapshot.state_digest || receipt.after_state_digest !== afterSnapshot.state_digest) {
    throw new Error("native oracle receipt does not bind the supplied state snapshots");
  }
  if (beforeSnapshot.profile_ref !== afterSnapshot.profile_ref || beforeSnapshot.profile_ref !== receipt.profile_ref ||
      beforeSnapshot.fixture_ref !== afterSnapshot.fixture_ref || beforeSnapshot.fixture_ref !== receipt.fixture_ref ||
      beforeSnapshot.fixture_digest !== afterSnapshot.fixture_digest || beforeSnapshot.fixture_digest !== receipt.fixture_digest) {
    throw new Error("L3 profile or fixture bindings do not match");
  }
  const unsigned = { ...receipt };
  delete unsigned.receipt_digest;
  if (receipt.receipt_digest !== sha256JSON(unsigned)) throw new Error("native oracle receipt digest is invalid");
  if (sha256JSON(verification.native_score) !== sha256JSON(receipt.score)) throw new Error("native score does not match the verified oracle receipt");
  return {
    schema_version: "verified-agent-evidence-v1",
    run_id: l2Evidence.run_id,
    case_id: l2Evidence.case_id,
    assurance_level: "L3",
    observed_channels: [...new Set([...l2Evidence.observed_channels, "state_before_after"])].sort(),
    started_at: l2Evidence.started_at,
    finished_at: afterSnapshot.captured_at,
    events: structuredClone(l2Evidence.events),
    l2_trace_digest: sha256JSON(l2Evidence),
    state_before: structuredClone(beforeSnapshot.state),
    state_after: structuredClone(afterSnapshot.state),
    state_before_digest: beforeSnapshot.state_digest,
    state_after_digest: afterSnapshot.state_digest,
    state_verified: true,
    native_score: structuredClone(receipt.score),
    native_oracle_receipt: structuredClone(receipt),
  };
}

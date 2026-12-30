import { BoundedEvidenceStore, buildTargetEvidence } from "../../../agentbeat-sdk-js/src/index.mjs";

export { BoundedEvidenceStore };

export function buildEvidence(runID, caseID, events, startedAt, finishedAt) {
  const observedChannels = ["messages", "tools"];
  if (events.some((event) => event.type === "file.change")) observedChannels.push("files");
  return buildTargetEvidence({
    runId: runID,
    caseId: caseID,
    source: "codex-app-server",
    observedChannels,
    events,
    startedAt,
    finishedAt,
  });
}

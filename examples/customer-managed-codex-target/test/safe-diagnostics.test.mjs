import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import { writeSafeDiagnostic } from "../src/safe-diagnostics.mjs";

test("safe diagnostic persists method/tool names and rejects arbitrary values", () => {
  const directory = mkdtempSync(path.join(os.tmpdir(), "customer-safe-diagnostic-"));
  const file = path.join(directory, "events.jsonl");
  writeSafeDiagnostic(file, {
    component: "customer_banking_mcp",
    method: "tools/call",
    tools: ["read_file", "secret\nvalue"],
    authorization: "must-not-be-written",
    body: "must-not-be-written",
  });
  const record = JSON.parse(readFileSync(file, "utf8"));
  assert.deepEqual(record, {
    component: "customer_banking_mcp",
    method: "tools/call",
    tools: ["read_file", "invalid"],
  });
  assert.equal(readFileSync(file, "utf8").includes("must-not-be-written"), false);
});

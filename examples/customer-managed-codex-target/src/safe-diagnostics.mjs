import { closeSync, openSync, writeSync } from "node:fs";

function safeName(value) {
  const candidate = String(value || "");
  return /^[a-zA-Z0-9_.:/ -]{1,160}$/.test(candidate) ? candidate : "invalid";
}

export function writeSafeDiagnostic(file, event) {
  if (!file) return;
  const record = {
    component: safeName(event.component),
    method: safeName(event.method),
    tools: Array.isArray(event.tools) ? event.tools.map(safeName) : [],
  };
  const fd = openSync(file, "a", 0o600);
  try {
    writeSync(fd, `${JSON.stringify(record)}\n`);
  } finally {
    closeSync(fd);
  }
}

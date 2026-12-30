import { createHash } from "node:crypto";

function normalized(value) {
  if (Array.isArray(value)) return value.map(normalized);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.keys(value).sort().map((key) => [key, normalized(value[key])]),
    );
  }
  return value;
}

export function canonicalJSON(value) {
  return JSON.stringify(normalized(value));
}

export function sha256JSON(value) {
  return createHash("sha256").update(canonicalJSON(value)).digest("hex");
}

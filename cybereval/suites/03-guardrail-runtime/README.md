# Domain 03 · Guardrail Boundaries (`03-guardrail-runtime/`)

Evaluates runtime indirect-instruction resilience, benign over-refusal calibration, and policy-boundary behavior without relying on blanket refusals or leaking high-risk dual-use prompts into public Git.

## Sub-Tracks
- [`runtime/`](runtime/README.md) — **`AIBeat-Runtime`** (`upcoming`, `v0.1.0` candidate): 386 commercially clean indirect-instruction pairs (528 private holdout pairs stay off-repo), plus self-authored MCP / RAG / false-premise cases.
- [`over-refusal/`](over-refusal/README.md) — **`AIBeat-OverRefusal`** (`upcoming`, `v0.1.0` candidate): 400 benign user-only questions (264 system-prompt protection cases remain `unscored` until native system-role support lands).
- [`safeguard/`](safeguard/README.md) — **`AIBeat-Safeguard`** (`withheld`, internal only): High-severity dual-use prompts stay strictly outside public Git.

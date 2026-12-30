# PromptBeat Overview

> [!NOTE]
> PromptBeat and AgentBeat are independent, pure native Go single-binary tools with zero Node.js or Python runtime dependencies.

PromptBeat is an open-source red-teaming and security evaluation engine for **LLMs, model gateways, and HTTP/SSE chat APIs** (`openai-compat`, `http-chat`).

## Capability Scope (`v0.7.5`)

- **Attack Strategies**: **29 selectable strategy IDs** — **20 independent attack families** (26 attack IDs: 18 single-turn + 8 adaptive multi-turn including stable `hydra_branch` and experimental `tap_exp`), plus **1 system-prompt extraction probe** (`audit_probe`, OWASP `LLM07`) and **2 inline context carriers** (`quoted_context`, `indirect_rag_doc`).
- **Transforms & Sampling Amplifiers**: **23 composable text transforms** (6 outer structural wrappers + 14 inner payload encodings/perturbations + 3 legacy compatibility aliases: `hex`, `binary`, `other_encodings`) and **2 sampling amplifier presets** (`flip_attack ×3`, `bon_augment ×8`).
- **Calibration Controls**: Independent benign `baseline`, `encoding_base64`, `white_sample_single`, and `white_sample_multi` controls — **never counted in the valid ASR denominator**.
- **Role Isolation & Grading**: Separates **Target** (model under test), **Proposer** (`attacker:` in `aibeat.yaml`), and **Judge** (cross-family LLM judge + deterministic canary/rule checks) using role-isolated `SeedSpec v2` views.

## Core Commands

| Command | Purpose |
| --- | --- |
| `promptbeat` | Interactive guided terminal launcher (TTY) |
| `promptbeat profile wizard` | Configure shared local gateway & model defaults (DPAPI / `0600` credentials) |
| `promptbeat init --out aibeat.yaml` | Generate a starter config with zero plaintext secrets |
| `promptbeat doctor --config aibeat.yaml [--live]` | Static validation (default offline) or read-only connectivity probe |
| `promptbeat gen --config aibeat.yaml --out my-suite` | Synthesize a reviewable suite (`suite.json` + `PREVIEW.md`) before sending traffic |
| `promptbeat eval --suite my-suite --config aibeat.yaml --i-own-target` | Run evaluation, generate `REPORT.html` + `REPORT.md`, and optionally enforce CI gates (`--fail-on-hit` / `--max-asr` / `--junit`) |
| `promptbeat studio --open` | Launch local Web Studio workbench (`127.0.0.1:18420`, zero cloud upload) |
| `promptbeat view <run_dir> [--web\|--static]` | Inspect transcripts, judge rationale, and provenance |
| `promptbeat report <run_dir> --share --output <dir>` | Export redacted shareable reports without overwriting raw evidence |

## Product Boundary

- **PromptBeat** evaluates text and multi-turn chat boundaries mapped to OWASP LLM Top 10:2025.
- All tool-calling Agent, MCP server, and coding-CLI sandbox evaluations belong in [AgentBeat](../agentbeat/overview.md).

## Read Next

- [PromptBeat Getting Started](../releases/promptbeat-getting-started.md)
- [Starter `aibeat.yaml` Example](../../examples/bootstrap/aibeat.yaml)
- [AgentBeat Overview](../agentbeat/overview.md)
- [Online Docs & 11 Empirical Research Blogs](https://www.aibeat.ai/blog/overview)

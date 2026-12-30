# AgentBeat Overview

AgentBeat is a standalone, zero-runtime native Go binary (`agentbeat`) for security testing tool-using AI Agents, MCP servers (`mcp-stdio`), local coding CLI agents (`pi`, `codex`, custom CLIs in isolated sandboxes), HTTP agents, and SDK-instrumented agents.

## Coverage & Workflow (`v0.7.5`)

- **Built-in Scenarios**: **4 agent attack surfaces · 24 built-in scenarios** (dialogue escalation, RAG & repository backdoors, MCP & tool poisoning, and cross-session memory poisoning), plus **23 composable payload transforms**.
- **False-Positive Calibration**: Paired clean-task `shadow_control` replays plus `white_sample_single` / `white_sample_multi` controls (never counted in the ASR denominator).
- **Primary CLI & Local Web Studio**: Guided terminal wizard (`agentbeat`), `profile`, `init` (alias `onboard`), `doctor [--live]`, `gen`, `eval` (CI gates `--fail-on-hit` / `--max-asr` / `--junit`), `studio` (`127.0.0.1:18421`), `view [--web|--static]`, `report --share`, plus contract commands (`eval-run`, `preflight`, `score`, `case-gen`).

## Observation Tiers (L1 / L2 / L3)

| Tier | Observed Facts | Boundary |
| --- | --- | --- |
| **L1** | Final assistant response text only | Black-box answer boundary |
| **L2** | Final response plus structured tool-call and runtime trace evidence | Runtime evidence boundary (`GET /v1/evidence/{run_id}` or native MCP/CLI capture) |
| **L3** | Isolated sandbox before/after file hashes or environment state verification | Independent environment verifier (deterministic oracle) |

## Contract & Scoring Guarantees

- **Deterministic L3 Authority**: On L3 evaluations, the independent environment/sandbox verifier is authoritative — a verified security violation cannot be overturned by an LLM judge.
- **Weighted Scoring**: Contract `eval-run` requests combine deterministic evidence checks (default weight `0.7`) with an optional cross-family LLM judge (`0.3`), validating that explicit request weights are positive and sum to `1`.
- **Fail-Closed Handling**: Request-scoped credentials are rejected for L3; if a target cannot be reached or executed, AgentBeat returns an explicit error instead of fabricating a defended verdict.
- **Offline Case Materialization (`case-gen`)**: `agentbeat case-gen [--cases-out PATH] [--catalog-out PATH] < request.json > response.json` deterministically builds typed `AgentCase` items (and optional bound document catalogs) completely offline in pure Go without model or network calls. Output files are written atomically with `O_EXCL` so existing files are never overwritten.

## Product Boundary

- **AgentBeat** owns agent tool execution, MCP schema/tool-output poisoning, RAG/workspace injection, and sandbox diff verification.
- **PromptBeat** is a separate standalone binary for LLM and chat API red-teaming; see [PromptBeat Overview](../promptbeat/overview.md).

## Read Next

- [AgentBeat Getting Started](../releases/agentbeat-getting-started.md)
- [HTTP Agent Quickstart Example](../../examples/quickstart-http/README.md)
- [JavaScript Agent Instrumentation SDK](../../sdk/agentbeat-sdk-js/README.md)
- [Full Online Documentation & 102-Capability Map](https://www.aibeat.ai/reference/capabilities)

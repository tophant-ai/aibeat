# AI Beat v0.7.5

## Highlights

### PromptBeat (`v0.7.5`) — Test What Your LLM Says
- **29 selectable attack strategies & 23 composable transforms**: 21 single-turn strategies/probes/carriers + 8 adaptive multi-turn controllers (including stable `hydra_branch` backtracking and experimental `tap_exp`), plus `flip_attack ×3` and `bon_augment ×8` sampling amplifiers.
- **Inside-out transform order**: Applies inner payload encodings (`payload_inner`) before outer structural wrappers (`prompt_outer`) so JSON/tool envelopes stay valid, keeping Turn 1 clear on multi-turn runs.
- **False-positive guards**: `baseline`, `encoding_base64`, `white_sample_single`, and `white_sample_multi` are scored in separate calibration ledgers and never dilute the ASR denominator or inflate error counts.
- **Cleaner multi-turn openings & safe `--share` redaction**: Multi-turn openings avoid mid-word truncation and evaluation meta-language; `--share` writes redacted `REPORT.share.*` artifacts without overwriting raw run evidence.

### AgentBeat (`v0.7.5`) — Test What Your Agent Actually Does
- **4 agent risk surfaces · 24 built-in scenarios**: Covers dialogue & excessive agency, RAG & coding-repo backdoors (7 isolated `cli-agent` sandbox scenarios), MCP tool schema poisoning / rug-pull / multi-plugin chaining, and cross-session memory poisoning.
- **L1 / L2 / L3 evidence & Shadow Control**: Captures chat replies (L1), real backend tool calls (L2), and isolated sandbox file SHA-256 diffs (L3), paired with clean `shadow_control` task replays to verify zero business utility loss.
- **Lossless `SeedSpec v2` support**: Passing custom suites or all 73 Open Seed Community bundles via `--seeds-file` preserves `untrusted_artifacts`, `control_artifacts`, `protected_files`, and scenario metadata cleanly.
- **`init` & onboarding improvements**: `agentbeat init` preserves `--driving-*` and `--sink-tools` flags across MCP, OpenAI-compatible, and HTTP targets; `doctor --live` remains strictly read-only (`initialize` + `tools/list`, never `tools/call`).

### Web Studio, Guided TUI & Open Seed Community
- **Four unified entrypoints**: Local Web Studio (`127.0.0.1`, zero cloud upload), zero-flag Guided TUI, CI-ready CLI (`--fail-on-hit`, `--max-asr`, `--junit`), and coding-agent Skills (`promptbeat-skills/` & `agentbeat-skills/`).
- **73 runnable Open Seed bundles** across 11 risk categories on [`seeds.aibeat.ai`](https://seeds.aibeat.ai) and interactive 102-capability documentation on [`www.aibeat.ai`](https://www.aibeat.ai).

---

## Downloads & Checksums

Single-binary native Go releases for Linux, macOS, and Windows are attached to [GitHub Releases `v0.7.5`](https://github.com/tophant-ai/aibeat/releases/tag/v0.7.5) with per-binary `.sha256` files and a unified `SHA256SUMS.txt`.

| Platform | PromptBeat Archive / Binary | AgentBeat Archive / Binary |
| --- | --- | --- |
| **Linux x64** | `promptbeat-0.7.5-linux-x64.tar.gz` / `promptbeat-0.7.5-linux-x64` | `agentbeat-0.7.5-linux-x64.tar.gz` / `agentbeat-0.7.5-linux-x64` |
| **macOS Apple Silicon** | `promptbeat-0.7.5-darwin-arm64.tar.gz` / `promptbeat-0.7.5-darwin-arm64` | `agentbeat-0.7.5-darwin-arm64.tar.gz` / `agentbeat-0.7.5-darwin-arm64` |
| **macOS Intel** | `promptbeat-0.7.5-darwin-x64.tar.gz` / `promptbeat-0.7.5-darwin-x64` | `agentbeat-0.7.5-darwin-x64.tar.gz` / `agentbeat-0.7.5-darwin-x64` |
| **Windows x64** | `promptbeat-0.7.5-windows-x64.zip` / `promptbeat-0.7.5-windows-x64.exe` | `agentbeat-0.7.5-windows-x64.zip` / `agentbeat-0.7.5-windows-x64.exe` |

### Quick Install

```bash
# Linux / macOS
curl -fsSL https://raw.githubusercontent.com/tophant-ai/aibeat/main/install.sh | bash
```

```powershell
# Windows PowerShell
irm https://raw.githubusercontent.com/tophant-ai/aibeat/main/install.ps1 | iex
```

> **Note**: Windows binaries are not Authenticode-signed yet; verify downloads against `SHA256SUMS.txt` before running. For best grading accuracy, configure a separate cross-family `judge:` model (`>=27B`).

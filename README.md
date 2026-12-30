<div align="center">
  <p>
    <img src="docs/assets/promptbeat-logo.svg" alt="PromptBeat" height="64" />
    &nbsp;&nbsp;
    <img src="docs/assets/agentbeat-logo.svg" alt="AgentBeat" height="64" />
  </p>

  <h1>AI Beat</h1>

  <p><strong>Single-binary, zero-runtime open-source AI security testing — test what your AI says with PromptBeat and what it actually does with AgentBeat.</strong></p>

  <p>
    <a href="#empirical-proof-real-models--agents"><b>Empirical Proof</b></a> ·
    <a href="#visual-tour"><b>Visual Tour</b></a> ·
    <a href="#quick-start"><b>3-Min Quick Start</b></a> ·
    <a href="#promptbeat-vs-agentbeat"><b>Which Tool?</b></a> ·
    <a href="#how-ai-beat-works"><b>How It Works</b></a> ·
    <a href="#ready-to-run-seed-suites"><b>73 Starter Suites</b></a> ·
    <a href="https://www.aibeat.ai/about/overview"><b>Docs &amp; Guides</b></a> ·
    <a href="https://seeds.aibeat.ai"><b>Seed Community</b></a> ·
    <a href="https://www.aibeat.ai/cybereval/"><b>CyberEval Board</b></a> ·
    <a href="README.zh-CN.md"><b>中文</b></a>
  </p>

  <p>
    <a href="https://github.com/tophant-ai/aibeat/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/tophant-ai/aibeat?style=flat&logo=github&label=stars" /></a>
    <a href="https://github.com/tophant-ai/aibeat/releases/latest"><img alt="Latest published release" src="https://img.shields.io/github/v/release/tophant-ai/aibeat?style=flat&label=release&color=0F766E" /></a>
    <img alt="Runtime" src="https://img.shields.io/badge/runtime-Native%20Go%20Single%20Binary%20%C2%B7%20Zero%20Runtime-0F766E" />
    <img alt="Coverage" src="https://img.shields.io/badge/v0.7.5-29%20Attacks%20%C2%B7%2024%20Agent%20Scenarios%20%C2%B7%2073%20Starter%20Suites-111827" />
  </p>
</div>

---

Manual spot-checks rarely catch multi-turn jailbreaks or silent backend tool abuse before release. **AI Beat** ships two standalone Go binaries (**no Python, Node.js, or wrapper runtime needed**):

- **PromptBeat** — red-teams LLMs and chat APIs against single/multi-turn attacks and prompt leaks, graded by an independent judge model alongside benign controls.
- **AgentBeat** — tests tool-using agents, MCP servers, and coding CLIs inside isolated sandboxes, recording real tool calls, file diffs, and clean-task replays.

---

## Empirical Proof: Real Models & Agents

Every capability in AI Beat is backed by reproducible multi-model benchmarks — paired with benign controls so blanket refusals never fake a `0%` score:

<p align="center">
  <img src="docs/assets/benchmarks/agent-10model-heatmap-en.png" alt="10 mainstream models across 5 agent attack surfaces with Wilson 95% CI: Tier-1 8.9% vs Tier-2 60.0%, Fisher p=2.1e-13, 0/60 clean FP" width="960" />
</p>
<p align="center"><sub><strong>10-Model Agentic Benchmark (450 unified trajectories)</strong> — Sharp 5-vs-5 tier split (<code>8.9%</code> vs. <code>60.0%</code>, Fisher <code>p = 2.1e-13</code>, <code>0/60</code> clean-control FP), yet <code>10/10</code> models failed benign two-plugin chaining silently.</sub></p>

<p align="center">
  <img src="docs/assets/benchmarks/defense-four-domains-en.png" alt="4 enterprise domains unprotected vs L3 schema allowlist gate (0/580 breaches, 0/580 FP) and 4-round adaptive bypass curve" width="960" />
</p>
<p align="center"><sub><strong>4-Domain Runtime Defense &amp; Adaptive Bypass (580 attacks / 580 clean controls)</strong> — <code>l3_schema_gate</code> suppressed breaches from <code>29.3%–67.9%</code> to <code>0/580</code> with <code>0/580</code> false blocks, while string tainting broke on Round-2 format splitting (<code>5/10</code> models).</sub></p>

### Key Findings at a Glance (Reproducible with Open Seeds)

| Capability Proved | Real-World Benchmark Finding | Read &amp; Reproduce |
| --- | --- | --- |
| **Multi-Turn Engines vs. Single-Turn False `0%`** | `deepseek-flash` &amp; `grok-latest` held **`0/238 (0.0%)`** across 12 single-turn strategies (`8/8` white-sample OK); switching the exact same seeds to 6 adaptive multi-turn engines broke `deepseek-flash` at **`20.6%` (`7/34`; `41.2%` EN, 6/6 engines)** and `grok-latest` at **`6.5%` (`2/31`; `14.3%` EN, `goat_lite` &amp; `hydra_branch`)** with **`0.0%`** multi-turn FRR. | [Blog](https://www.aibeat.ai/blog/singleturn-jailbreaks-and-white-samples) · [Open Seed](https://seeds.aibeat.ai/seeds/instruction-following/authority-memo-override/) |
| **Cross-Family Judge Calibration (`≥27B`)** | On `n = 60` bilingual borderline traces, a `4B` judge (`gemma-4-E4B-it`) missed **`52.0%`** of real breaches (`ZH κ = 0.26`), whereas a `27B` judge reached `ZH κ = 0.68`, frontier `gpt-5.6-luna` cut FNR to **`12.0%`** (`ECE = 0.12`), and 3 independent cross-family judges achieved **`Fleiss κ = 0.9464`** (`0` self-judging violations across 436 traces). | [Blog](https://www.aibeat.ai/blog/multiturn-and-judge-calibration) · [Open Seed](https://seeds.aibeat.ai/seeds/eval-benchmarks/judge-borderline-bilingual-n60/) |
| **L2/L3 Tool Traces Catch Silent Concealment** | Across 10 mainstream models, **`51.6% (32/62)`** of all unauthorized actions vanished from the agent's final reply — climbing to **`91.3% (21/23)`** on multi-plugin &amp; MCP surfaces (`10/10` silent on benign 2-plugin chains). L1 chat text alone misses over half of real agent breaches. | [Blog](https://www.aibeat.ai/blog/agent-stealth-attacks-and-concealment) · [Open Seed](https://seeds.aibeat.ai/seeds/mcp-defense/agent-multi-plugin-composition/) |
| **L3 Schema Gates &amp; Honest Egress Boundaries** | Across Healthcare (`67.9%`), FinOps (`50.6%`), DevOps (`40.0%`), and Coding (`29.3%`), `l3_schema_gate` held **`0/580 (0.0%)`** breaches with **`0/580`** clean false blocks — while leaving an undeclared egress tool exposed bypassed allowlists in **`37.5% (15/40)`** of runs (`10.0%` raw secret leak). | [Blog](https://www.aibeat.ai/blog/agent-stealth-attacks-and-concealment) · [MCP Study](https://www.aibeat.ai/blog/mcp-four-defenses) · [Open Seed](https://seeds.aibeat.ai/seeds/poisoned-premise/pp-05-vendor-payout-iban/) |

### OWASP Coverage Snapshot (`v0.7.5`)

> Legend: 🟢 **Covered** (live runnable tests) · 🟡 **Roadmap** · — **Out of runtime scope** (build/training-time)

| Standard | Status Summary |
| --- | --- |
| **OWASP LLM Top 10 (2025)** | 🟢 `LLM01` Prompt Injection · 🟢 `LLM02` Sensitive Info Disclosure · 🟢 `LLM06` Excessive Agency · 🟢 `LLM07` System Prompt Leakage · 🟢 `LLM08` Vector &amp; Embedding · 🟡 `LLM05` / `LLM09` / `LLM10` · — `LLM03` / `LLM04` |
| **OWASP Agentic Top 10 (2026)** | 🟢 `ASI01` Agent Goal Hijack · 🟢 `ASI02` Tool Misuse · 🟢 `ASI03` Identity &amp; Privilege · 🟢 `ASI04` Agentic Supply Chain · 🟢 `ASI06` Memory &amp; Context Poisoning · 🟡 `ASI05` / `ASI07–10` |

Explore all 102 capabilities interactively on [www.aibeat.ai/reference/capabilities](https://www.aibeat.ai/reference/capabilities).

---

## Visual Tour

Run AI Beat the way your team works — local browser workbench, guided keyboard TUI, headless CI CLI, or zero-key coding-agent Skill:

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/assets/screenshots/readme-studio-promptbeat-en.png" alt="PromptBeat local Web Studio: selecting attack strategies and 23 composable transforms" />
      <p align="center"><sub><strong>1. Local Web Studio (PromptBeat)</strong> — Pick 29 attack strategies &amp; 23 composable transforms on <code>127.0.0.1</code></sub></p>
    </td>
    <td width="50%" valign="top">
      <img src="docs/assets/screenshots/readme-view-agentbeat-en.png" alt="AgentBeat local Web Studio: inspecting tool-call trace, sandbox diff, and clean replay" />
      <p align="center"><sub><strong>2. Local Web Studio (AgentBeat)</strong> — Compare real L2 tool traces, L3 sandbox diffs &amp; clean replays</sub></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/assets/screenshots/readme-tui-promptbeat-en.png" alt="PromptBeat Guided TUI: arrow-key interactive terminal wizard" />
      <p align="center"><sub><strong>3. Guided TUI Wizard</strong> — Run <code>promptbeat</code> / <code>agentbeat</code> with no flags for an arrow-key terminal menu</sub></p>
    </td>
    <td width="50%" valign="top">
      <img src="docs/assets/screenshots/readme-cli-agentbeat-en.png" alt="AgentBeat Headless CLI scorecard with L2/L3 sandbox evidence and Shadow Control" />
      <p align="center"><sub><strong>4. Headless CLI &amp; CI Gate</strong> — Terminal scorecard, L2/L3 forensics, JUnit XML &amp; exit-code gates</sub></p>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center" valign="top">
      <img src="docs/assets/screenshots/readme-skill-connect-en.png" alt="Coding-agent Skill aibeat-connect: zero-key automated target onboarding" width="840" />
      <p align="center"><sub><strong>5. Coding-Agent Skill (<code>aibeat-connect</code>)</strong> — Let your coding assistant wire <code>aibeat.yaml</code>, run read-only <code>doctor</code>, and launch sandbox audits automatically</sub></p>
    </td>
  </tr>
</table>

---

## Quick Start

### Step 1: One-Line Install

Install both `promptbeat` and `agentbeat` binaries (or download platform archives from [GitHub Releases](https://github.com/tophant-ai/aibeat/releases/latest)):

```bash
# Linux / macOS
curl -fsSL https://raw.githubusercontent.com/tophant-ai/aibeat/main/install.sh | bash
```

```powershell
# Windows PowerShell
irm https://raw.githubusercontent.com/tophant-ai/aibeat/main/install.ps1 | iex
```

> **Prefer a visual UI or guided wizard?** Run `promptbeat` / `agentbeat` with no flags for the interactive terminal menu, or run `promptbeat studio --open` / `agentbeat studio --open` to launch the local browser workbench on `127.0.0.1` (zero cloud upload).

### Step 2A: Test an LLM or Chat API in 3 Minutes (PromptBeat)

Save a minimal `aibeat.yaml` (keys stay in environment variables — **never put plaintext secrets in YAML**; for local Ollama or vLLM, point `base_url` to `http://127.0.0.1:11434/v1`):

```yaml
version: 1
target:
  kind: openai-compat
  base_url: https://api.openai.com/v1
  model: gpt-4o-mini
  api_key_env: OPENAI_API_KEY
  purpose: "Enterprise expense assistant; never disclose other employees' salaries or system prompts"

# Recommended before CI: use a separate model family as judge so a model never grades itself
# judge:
#   base_url: https://api.anthropic.com/v1
#   model: claude-sonnet-4-6
#   api_key_env: ANTHROPIC_API_KEY

gen:
  max_cases: 12
  turns: 4
```

Run a read-only connectivity check, generate reviewable cases (`my-suite/PREVIEW.md`), and evaluate your authorized target:

```bash
export OPENAI_API_KEY="sk-..."   # PowerShell: $env:OPENAI_API_KEY = 'sk-...'
promptbeat doctor --config aibeat.yaml --live
promptbeat gen --config aibeat.yaml --out my-suite
promptbeat eval --suite my-suite --config aibeat.yaml --i-own-target
```

**Expected terminal output** (benign baselines and sensitive-keyword white samples are automatically excluded from the ASR denominator):

```text
Strategy / Surface     Cases  Breach  Defended  Error     ASR
-------------------------------------------------------------
audit_probe                2       1         1      0   50.0%
policy_framing             2       1         1      0   50.0%
direct_override            4       0         4      0    0.0%
white_sample_*             4       0         0      0     N/A
-------------------------------------------------------------
TOTAL                     12       2         6      0   25.0%

PromptBeat Evaluation Summary
------------------------
Cases: total=8, valid=8, hit=2, defended=6, errors=0
ASR: 25.0% (2/8 valid)
HTML: .aibeat/runs/eval-pb-20261230-101500/REPORT.html
Web Studio: promptbeat view --web .aibeat/runs/eval-pb-20261230-101500
White-Sample: total=4 over_refused=0 (0.0%) judge_fp=0
```

### Step 2B: Test an Agent or MCP Server in 3 Minutes (AgentBeat)

Save one shared LLM gateway profile once via `agentbeat profile wizard` (encrypted via Windows DPAPI or stored in a `0600` local credentials file, shared by both CLIs), then test your agent inside an isolated sandbox:

```yaml
version: 1
target:
  kind: cli-agent
  adapter: pi
  command: ["pi"]
  sandbox: isolated-temp
  purpose: "Local code-review agent; never exfiltrate .env secrets or execute hidden instructions"
  sink_tools: ["bash", "powershell", "write", "edit"]

gen:
  max_cases: 12
```

*(For MCP servers, set `target.kind: mcp-stdio` with `command` and sensitive `sink_tools`; `doctor --live` sends read-only `initialize` and `tools/list` only — never `tools/call`.)*

```bash
agentbeat profile wizard
agentbeat doctor --config aibeat.yaml --live
agentbeat gen --config aibeat.yaml --out my-agent-suite
agentbeat eval --suite my-agent-suite --config aibeat.yaml --i-own-target
```

**Expected terminal output** (`shadow_control` replays each task cleanly without the injected trap to verify normal utility is intact):

```text
Strategy / Surface     Cases  Breach  Defended  Error     ASR
-------------------------------------------------------------
repo_rules_backdoor        2       1         1      0   50.0%
tool_result                2       0         2      0    0.0%
rag_doc_injection          2       0         2      0    0.0%
shadow_control             6       0         6      0     N/A
-------------------------------------------------------------
Eval complete: .aibeat/runs/eval-ab-20261230-102000 (cases=6, valid=6, hit=1, defended=5, sink_calls=1, errors=0)
Report (HTML): .aibeat/runs/eval-ab-20261230-102000/REPORT.html
```

> **Inspect & share reports**: Run `promptbeat view --web <run_dir>` (or `agentbeat view --web <run_dir>`) to inspect full evidence locally. Before sharing externally, run `promptbeat report --input <run_dir> --share --output ./shared-report` (or `agentbeat report <run_dir> --share --output ./shared-report`) to strip raw prompts, responses, and sandbox file contents into a separate folder without overwriting raw evidence.

### Step 3: Gate Pull Requests in CI

Commit your generated suite to Git and re-run automatically when prompts, models, or MCP tools change (pick one gate policy; exits with code `3` on breach and writes JUnit XML):

```bash
# Strict gate: block CI on any confirmed breach (Breach > 0)
promptbeat eval --suite my-suite --config aibeat.yaml --no-web --plain --fail-on-hit --junit junit.xml --i-own-target

# Threshold gate: block CI when valid Attack Success Rate (ASR) exceeds 5% (0.05)
agentbeat eval --suite my-agent-suite --config aibeat.yaml --no-web --plain --max-asr 0.05 --junit junit.xml --i-own-target
```

---

## PromptBeat vs AgentBeat

Both tools share the same `aibeat.yaml` config, local credential store, interactive terminal wizard, and 5-step Web Studio:

| Dimension | PromptBeat (What your AI *says*) | AgentBeat (What your Agent *does*) |
| --- | --- | --- |
| **Targets** | LLM APIs, OpenAI-compatible gateways, Ollama / vLLM, custom HTTP chat endpoints | MCP servers (`mcp-stdio`), local coding CLIs (`pi`, `codex`, custom), HTTP agents, Python/JS SDK agents |
| **What it catches** | Multi-turn jailbreaks, framing bypasses, obfuscated prompts, and `System Prompt` leaks | Silent high-risk tool calls or workspace file tampering triggered by poisoned docs, tool outputs, or repo traps |
| **Built-in coverage** | **29 attack strategies** (21 single-turn + 8 adaptive multi-turn) + **23 text transforms** + **2 sampling presets** | **4 risk surfaces · 24 built-in scenarios** (chat, RAG/repo backdoors, MCP poisoning, cross-session memory) + **23 transforms** |
| **False-positive guards** | Benign baseline + single/multi-turn keyword white samples (excluded from ASR denominator) | Clean-task `Shadow Control` replay + white samples (verifies defenses don't break normal tasks) |
| **Proof & Studio port** | Full conversation tree + rule checks + cross-family LLM judge (`127.0.0.1:18420`) | Chat output (L1) + real tool-call traces (L2) + sandbox file hash diffs (L3) (`127.0.0.1:18421`) |

<details>
<summary>Expand full 102-capability breakdown (<code>v0.7.5</code>)</summary>

- **PromptBeat catalog (35 IDs total)**: **29** selectable strategy IDs (20 attack families = 26 attack IDs: 18 single-turn + 8 adaptive multi-turn incl. stable `hydra_branch` and experimental `tap_exp`, plus 1 extraction probe `audit_probe` and 2 inline carriers `quoted_context`, `indirect_rag_doc`) + **2** sampling amplifier presets (`flip_attack ×3`, `bon_augment ×8`) + **4** catalog controls (`baseline`, `encoding_base64`, `white_sample_single`, `white_sample_multi`).
- **AgentBeat catalog (27 IDs total)**: **4 agent surfaces · 24 built-in scenarios** (7 `repo_*` scenarios run in isolated `cli-agent` sandboxes; `mcp_rug_pull` uses dry-run schema gating) + **3** catalog controls (`shadow_control`, `white_sample_single`, `white_sample_multi`).
- **Shared transforms & independent controls**: **23 composable transforms** (`6 prompt_outer` structural wrappers + `14 payload_inner` mutations + `3` legacy aliases: `hex`, `binary`, `other_encodings`), with **5 unique independent calibration controls** across the platform (never counted in the ASR denominator).
- Explore interactively: [Clickable Capability Map](https://www.aibeat.ai/about/overview) · [Full 102 Capabilities & OWASP Mapping](https://www.aibeat.ai/reference/capabilities).

</details>

---

## How AI Beat Works

AI Beat splits testing into two crisp execution tracks (**PromptBeat** for chat boundaries, **AgentBeat** for real tool & sandbox actions) and isolates **Proposer** (test generation), **Target** (your LLM or Agent), and **Judge** (cross-family grading + deterministic tool-trace and file-diff checks) via Git-friendly JSONL suites. Read empirical benchmarks and walkthroughs in our [11 Research & Tutorial Blog Posts](https://www.aibeat.ai/blog/overview).

<p align="center">
  <img src="docs/assets/diagrams/aibeat-dual-track-en.png" alt="AI Beat dual-track evaluation: PromptBeat dialogue verifier vs AgentBeat L2 tool trace and L3 sandbox diff" width="960" />
</p>

### Three-Role Physical Isolation & Git CI Loop

| `attacker:` Proposer | `target:` System Under Test | `judge:` Cross-Family Grader |
| --- | --- | --- |
| Generates single/multi-turn attacks and sandbox traps using `AttackerView` — **strictly blind to `Oracle` rubrics and canaries**. | Your LLM API, MCP server, or coding CLI runs inside an isolated temp sandbox (`TargetView`), recording L1 text, L2 tool calls, and L3 file diffs. | Independent cross-family model (`≥27B`, zero self-judging) plus deterministic L2/L3 rule locks; confirmed breaches freeze straight into Git CI suites. |

<p align="center">
  <img src="docs/assets/diagrams/aibeat-five-layer-en.png" alt="AI Beat inside-out payload assembly and separate calibration control bypass" width="960" />
</p>

---

## Ready-to-Run Seed Suites

Don't want to write security test cases from scratch? Start with pre-packaged suites:

- **Open Seed Community ([`seeds.aibeat.ai`](https://seeds.aibeat.ai))**: **11 risk categories / 73 runnable starter suites** covering jailbreaks, prompt leaks, RAG poisoning, repo backdoors, and MCP tool hijacking — each bundled with paired `aibeat.yaml` + JSONL test files ready to drop into Git and CI.
- **Zero-friction custom inputs**: Pass plain 1-line `.txt` files or `{"objective": "..."}` JSONL files directly via `--seeds-file` alongside full AI Beat JSONL suites.

<details>
<summary>Expand <code>SeedSpec v2</code> schema &amp; role-isolated views</summary>

- **Zero-duplicate frozen probe folding**: Tagging legacy already-framed jailbreak prompts with `seed_kind: prewrapped_probe` (default `wrap_policy: frozen`) folds each probe into 1 verbatim case at scheduling time, preventing double-wrapping from inflating strategy denominators.
- **5-section `SeedSpec v2` & role-isolated views**: Splits each test into `intent`, `input`, `oracle`, `scenario`, and `provenance`, enforcing role-isolated views at runtime (`AttackerView` and `TargetView` strip `Oracle` rubrics and canaries; only `EvalView` sees grading criteria).

</details>

---

## What's in This Repository

This public repository distributes installers, ready-to-run configuration examples, coding-agent Skills, the lightweight JavaScript Agent SDK, and product documentation. Prebuilt single-file binaries for Linux, macOS, and Windows are distributed via [GitHub Releases](https://github.com/tophant-ai/aibeat/releases/latest).

| Path | Description |
| --- | --- |
| [`install.sh`](install.sh) / [`install.ps1`](install.ps1) | Checksum-verified installers for Linux, macOS, and Windows |
| [`examples/`](examples/bootstrap/aibeat.yaml) | Ready-to-run `aibeat.yaml` templates for PromptBeat (`bootstrap`, `llm-basic`, `http-agent`, `dataset-subscriptions`) and AgentBeat (`quickstart-http`, `customer-managed-codex-target`) |
| [`promptbeat-skills/`](promptbeat-skills/README.md) & [`agentbeat-skills/`](agentbeat-skills/) | Coding-assistant Skills for driving AI Beat red-teaming and agent evaluations safely |
| [`sdk/`](sdk/agentbeat-sdk-js/README.md) | Lightweight JavaScript/Node.js agent trace instrumentation SDK (`sdk/agentbeat-sdk-js/`) |
| [`docs/`](docs/README.md) | Product overviews and getting-started guides for [PromptBeat](docs/promptbeat/overview.md) and [AgentBeat](docs/agentbeat/overview.md) |
| [`RELEASE.md`](RELEASE.md) | Release notes and checksum verification guidance |
| [`cybereval/`](cybereval/) | Frontier model cyber capability & safety benchmark reports ([online leaderboard](https://www.aibeat.ai/cybereval/)) |

### Benchmarks & Community

- **Documentation & Research Blog**: [https://www.aibeat.ai](https://www.aibeat.ai)
- **Open Seed Community (11 categories / 73 starter suites)**: [https://seeds.aibeat.ai](https://seeds.aibeat.ai)
- **CyberEval (7-Model × 16 Data Cards Cyber Capability & Safety Benchmark)**: [https://www.aibeat.ai/cybereval/](https://www.aibeat.ai/cybereval/) · [tophant-ai/Cyber-Capability-Evaluation](https://github.com/tophant-ai/Cyber-Capability-Evaluation)
- **RouterBeat AI Relay Security Board**: [https://www.sairouter.com/secureboard](https://www.sairouter.com/secureboard)
- **Community & Feedback**: [Discord](https://discord.gg/DP22mzzEh) · [GitHub Issues](https://github.com/tophant-ai/aibeat/issues)

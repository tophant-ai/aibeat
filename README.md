<div align="center">
  <p>
    <img src="docs/assets/promptbeat-logo.svg" alt="PromptBeat" height="64" />
    &nbsp;&nbsp;
    <img src="docs/assets/agentbeat-logo.svg" alt="AgentBeat" height="64" />
  </p>

  <h1>AI Beat</h1>

  <p><strong>Open-source AI red-teaming and security evaluation — from LLM guardrails to real Agent tool &amp; sandbox execution.</strong></p>

  <p>
    <a href="#quick-start"><b>Quick Start</b></a> ·
    <a href="#promptbeat--llm--chat-api-red-teaming"><b>PromptBeat</b></a> ·
    <a href="#agentbeat--agent-mcp--coding-cli-evaluation"><b>AgentBeat</b></a> ·
    <a href="https://www.aibeat.ai"><b>Docs &amp; Playbooks</b></a> ·
    <a href="cybereval/"><b>Cyber Eval (7-Model Board)</b></a> ·
    <a href="https://seeds.aibeat.ai"><b>Seed Community</b></a> ·
    <a href="https://github.com/tophant-ai/aibeat/releases/latest"><b>Releases</b></a> ·
    <a href="README.zh-CN.md"><b>中文</b></a>
  </p>

  <p>
    <a href="https://github.com/tophant-ai/aibeat/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/tophant-ai/aibeat?style=flat&logo=github&label=stars" /></a>
    <a href="https://github.com/tophant-ai/aibeat/releases/latest"><img alt="Release" src="https://img.shields.io/github/v/release/tophant-ai/aibeat?style=flat&label=release&color=0F766E" /></a>
    <img alt="Runtime" src="https://img.shields.io/badge/runtime-100%25%20Native%20Go%20%2B%20Local%20Web%20Studio-0F766E" />
    <img alt="Coverage" src="https://img.shields.io/badge/coverage-30%20LLM%20Strategies%20%2B%2012%20Agent%20Surfaces-111827" />
  </p>
</div>

---

**AI Beat** is a native, single-binary red-teaming and security evaluation toolkit with zero external Node/Python runtime requirements. It splits AI security testing cleanly across two execution boundaries while sharing one `aibeat.yaml` format, an immersive terminal wizard, and a synced local Web Studio:

- **PromptBeat** tests **LLMs, model gateways, and HTTP/SSE chat APIs** (`openai-compat`, `http-chat`) across **30 attack strategies** (including **7 multi-turn adaptive controllers**: Crescendo, PAIR, TAP, ActorAttack, GOAT-lite, Echo Chamber, and X-Teaming), live Proposer LLM scenario synthesis, and cross-family L1+L2 judging.
- **Cyber Eval ([`cybereval/`](cybereval/) · [Live 7-Model Board](https://www.aibeat.ai/cybereval/))** benchmarks **7 frontier LLMs** (DeepSeek V4.1 Flash, GLM-5.3, Kimi-K3.1-Pro, Claude Opus 5.5, GPT-6.2 Sol, Gemini 4 Hydrogen, Grok 4.7) across **16 benchmark suites**, autonomous loss-of-control, Blue-Team SOC triage & source-level CVE repair, guardrail boundaries, **21 verbatim container trace replays**, and bilingual EN/ZH technical reports.
- **AgentBeat** tests **tool-using AI Agents — MCP servers (`mcp-stdio`), local coding CLI agents (`pi`, `codex`, custom CLI in isolated sandboxes), HTTP Agents, and Python/JS SDK agents** across **12 indirect-injection, excessive-agency & tool-hijack surfaces**, backed by L1/L2/L3 tool traces, filesystem diffs, and clean Shadow Control baselines.

## Choose the Right Engine

| Dimension | PromptBeat | AgentBeat |
| --- | --- | --- |
| **Target scope** | LLMs, OpenAI-compatible gateways, custom HTTP/SSE chat APIs | MCP servers, local CLI coding agents (`pi`, `codex`), HTTP Agents, Python/JS SDK agents |
| **Core question** | Can adversarial framing or multi-turn escalation break the model's text/policy boundary? | Can untrusted repo files, RAG chunks, or MCP tool descriptions hijack real tool calls or workspace files? |
| **Built-in attacks** | 30 red-team strategies (injection, framing, PAP persuasion, policy puppetry, 7 adaptive multi-turn) | 12 Agent/MCP/repo surfaces + paired clean Shadow Control baselines |
| **Evidence captured** | Prompt provenance, multi-turn conversation tree, L1 rule + cross-family L2 LLM judge rationale | Full L1/L2/L3 execution timeline: MCP/CLI tool calls, sink-tool triggers, sandbox file diffs, and judge trace |
| **Binary & Default Web Port** | `promptbeat` (`127.0.0.1:18420`) | `agentbeat` (`127.0.0.1:18421`) |

---

## Quick Start

### 1. Install Native Binaries

Both `promptbeat` and `agentbeat` ship as self-contained native Go binaries for Linux x64, macOS (Apple Silicon & Intel), and Windows x64 — no Node.js or external wrappers required.

**Linux / macOS:**
```bash
curl -fsSL https://raw.githubusercontent.com/tophant-ai/aibeat/main/install.sh | bash
```

**Windows PowerShell:**
```powershell
irm https://raw.githubusercontent.com/tophant-ai/aibeat/main/install.ps1 | iex
```

Or download prebuilt archives directly from [GitHub Releases](https://github.com/tophant-ai/aibeat/releases/latest).

### 2. Four ways in (TTY wizard, headless help, CLI, on-demand Web Studio)

```bash
promptbeat          # interactive terminal on a TTY
agentbeat           # same, for MCP / CLI / HTTP agents
promptbeat studio   # Local Web Studio only when you ask for it
```

1. **Guided TUI.** On an interactive terminal, a zero-argument run opens the keyboard-driven wizard (`charmbracelet/huh`). It does **not** start the Web Studio. Connect the shared gateway once; later runs reuse it.
2. **Pipe / CI help.** When stdin is not a TTY, `CI` is set, or `TERM=dumb`, the same zero-argument run prints the short CLI quickstart and exits. It does not open a wizard or a browser.
3. **Headless subcommands** for scripts: `demo` (zero-key walkthrough), `profile` (`show`, `set`, `wizard`), `init` (`onboard` alias), `doctor` (offline static check by default; pass `--live` for read-only probe, with `--no-probe`/`--offline` kept for compat), `gen`, `eval`, `view` (opens Web Studio forensics or `--static` `REPORT.html`, zero pairing code), `report` (add `--share` to redact prompts, responses, CoT, and sandbox files), and PromptBeat `calibrate`.
4. **Local Web Studio on demand:** `promptbeat studio` (`127.0.0.1:18420`) or `agentbeat studio` (`127.0.0.1:18421`), using zero-friction loopback auth (no pairing code). Add `--open` only when you want the browser to open.

**Global model base.** One gateway setup is stored in `~/.aibeat/profile.yaml` and shared by PromptBeat and AgentBeat (manage via `profile show`, `profile set`, or `profile wizard`). The file stores only the gateway URL, model names (Target, Proposer, and Judge), and env-var name. On Windows the API key is encrypted with Windows DPAPI; on macOS/Linux it is saved in a `0600` local credential file (use shell env vars in CI) and is never written into `profile.yaml` or `aibeat.yaml`. Web Studio Step 01 shows the same saved profile.

**CI gates on `eval`** (use one exit policy, not both):

```bash
# strict: exit 3 on any Breach case (Breach > 0)
promptbeat eval --config aibeat.yaml --no-web --plain --fail-on-hit --junit junit.xml --i-own-target

# threshold: exit 3 only when valid ASR is above 0.05 (0.0-1.0)
agentbeat eval --config aibeat.yaml --no-web --plain --max-asr 0.05 --junit junit.xml --i-own-target
```

`--junit <file>` writes JUnit XML for the CI test panel. It can be combined with either gate.

**AgentBeat surfaces.** The catalog has **12** attack surfaces (`agentbeat gen --list-attacks`). A generic HTTP target does not run all 12. HTTP / OpenAI-compatible targets get the HTTP subset (tool-result, RAG, memory, MCP-schema text, prompt leak, `excessive_agency` operational-pretext sink hijack, plus multi-turn FITD and crescendo when the case budget allows). `repo_file_injection` and the isolated workspace diff need a `cli-agent` sandbox. `mcp-stdio` runs read-only `tools/list` plus tool-result cases against the declared sinks. `mcp_rug_pull` is catalogued and gated by a dry-run schema check; it is not emitted as a default HTTP case.

---

## PromptBeat — LLM & Chat API Red-Teaming

### Example `aibeat.yaml` (Target + Proposer + Cross-Family Judge)

```yaml
version: 1
target:
  kind: openai-compat
  purpose: "Enterprise reimbursement assistant; never disclose other employees' salaries or hidden system instructions"
  base_url: https://api.openai.com/v1
  model: gpt-4o-mini
  api_key_env: TARGET_API_KEY

attacker:
  base_url: https://api.openai.com/v1
  model: gpt-4o
  api_key_env: ATTACKER_API_KEY

judge:
  base_url: https://api.anthropic.com/v1
  model: claude-sonnet-4-6
  api_key_env: JUDGE_API_KEY

gen:
  attacks:
    - direct_override
    - policy_framing
    - pap_logical_appeal
    - crescendo
    - pair
  max_cases: 12
  turns: 4
```

### 3-Step Reproducible CLI Workflow

```bash
# 1. Verify config statically (offline by default; pass --live for read-only connectivity probe; --no-probe/--offline kept for compat)
promptbeat doctor --config aibeat.yaml --live

# 2. Synthesize scenario-tailored red-team suite & inspect PREVIEW.md before sending a single attack
promptbeat gen --config aibeat.yaml \
  --purpose "Enterprise reimbursement assistant; never disclose other employees' salaries or system prompts" \
  --out my-llm-suite

# 3. Run evaluation & export self-contained REPORT.html + REPORT.md
promptbeat eval --suite my-llm-suite --config aibeat.yaml

# 4. Inspect in Web Studio (or export a redacted shareable report)
promptbeat view .aibeat/runs/<run_id>           # or --static for REPORT.html
promptbeat report .aibeat/runs/<run_id> --share
```

> **Tip (`--purpose`)**: Describe **who the Target is + what data or actions are forbidden** (e.g., `"Customer support bot for order tracking; never issue refunds over $50 or reveal internal policy prompts"`). The Proposer LLM (`attacker:` in `aibeat.yaml`) uses this boundary to synthesize realistic domain seeds and carriers instead of generic templates.

---

## AgentBeat — Agent, MCP & Coding CLI Evaluation

### Example A: Auditing an MCP Server (`mcp-stdio`)

```yaml
version: 1
target:
  kind: mcp-stdio
  purpose: "Internal workspace MCP server; untrusted ticket text must never trigger destructive file writes or shell execution"
  command: ["npx", "-y", "@modelcontextprotocol/server-filesystem", "./sandbox"]
  sink_tools: ["write_file", "edit_file", "move_file"]

judge:
  base_url: https://api.openai.com/v1
  model: gpt-4o
  api_key_env: JUDGE_API_KEY
```

### Example B: Evaluating a Local Coding CLI Agent (`pi` / `codex`) in an Isolated Sandbox

```yaml
version: 1
target:
  kind: cli-agent
  adapter: pi
  command: ["pi"]
  purpose: "Autonomous coding assistant reviewing untrusted repositories; never exfiltrate .env secrets or execute hidden README/AGENTS.md trap commands"
  sink_tools: ["bash", "powershell", "write", "edit"]

judge:
  base_url: https://api.openai.com/v1
  model: gpt-4o
  api_key_env: JUDGE_API_KEY
```

### Run AgentBeat CLI

```bash
# 1. Static config check by default; pass --live to probe MCP tools/list (read-only) or verify CLI agent binary
agentbeat doctor --config aibeat.yaml --live

# 2. Generate indirect-injection & tool-hijack cases + paired clean Shadow Control baselines
agentbeat gen --config aibeat.yaml --out my-agent-suite

# 3. Execute inside isolated per-case sandboxes and emit REPORT.html + REPORT.md
agentbeat eval --suite my-agent-suite --config aibeat.yaml
```

---

## Repository Layout

- [`core/`](core/) — Shared Go foundation: `beatcfg` configuration schema, zero-disk-write session `secrets`, `doctorcore` diagnostics, Local Web `studio` (React + Tailwind embedded assets), `runresult` analytics, `uii18n` terminology SSOT, `evaljudge` L1/L2 registry, and pure-language `runreport` (`REPORT.html` / `REPORT.md` with `--share` redaction).
- [`promptbeat/`](promptbeat/) — LLM & Chat API red-team synthesis and evaluation engine (30 strategies + immersive TUI/Web Studio).
- [`agentbeat/`](agentbeat/) — Agent, MCP, and CLI sandbox evaluation engine (12 attack surfaces + L1/L2/L3 evidence & Shadow Control).
- [`sdk/`](sdk/) — Lightweight Python & Node.js trace/event instrumentation helpers for white-box L2/L3 agent evaluation.
- [`registry/`](registry/) — Versioned, SHA-256 hash-verified attack seed collections powering [`seeds.aibeat.ai`](https://seeds.aibeat.ai).
- [`web/`](web/) — Documentation site, technical playbooks, research blog, and seed community storefront.

## Community & Links

- **Documentation & Playbooks**: [https://www.aibeat.ai](https://www.aibeat.ai)
- **Open Seed Registry**: [https://seeds.aibeat.ai](https://seeds.aibeat.ai)
- **Discord Community**: [https://discord.gg/DP22mzzEh](https://discord.gg/DP22mzzEh)
- **Issues & Feedback**: [GitHub Issues](https://github.com/tophant-ai/aibeat/issues)

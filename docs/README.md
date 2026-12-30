# AI Beat Documentation Index

Welcome to the AI Beat documentation in this repository. For full interactive guides, the 102-item capability catalog, empirical research blogs, and open starter suites, visit [www.aibeat.ai](https://www.aibeat.ai) and [seeds.aibeat.ai](https://seeds.aibeat.ai).

## Start Here

1. [Repository Overview (English)](../README.md) · [中文首页](../README.zh-CN.md)
2. [Release Notes (`v0.7.5`)](../RELEASE.md)
3. [PromptBeat Overview](promptbeat/overview.md) · [PromptBeat Getting Started](releases/promptbeat-getting-started.md)
4. [AgentBeat Overview](agentbeat/overview.md) · [AgentBeat Getting Started](releases/agentbeat-getting-started.md)
5. [Third-Party Notices](releases/NOTICE.md)

## Product Boundaries

| Product | Delivery | Evaluated Target | Core Workflow |
| --- | --- | --- | --- |
| **PromptBeat** | Native Go single binary (`promptbeat`) | LLMs, model gateways, HTTP/SSE chat APIs (`openai-compat`, `http-chat`) | `profile` → `init` → `doctor [--live]` → `gen` → `eval` → `studio` / `view` / `report --share` |
| **AgentBeat** | Native Go single binary (`agentbeat`) | Tool-using Agents, MCP servers (`mcp-stdio`), local coding CLIs (`pi`, `codex`), HTTP/SDK Agents | `profile` → `init` → `doctor [--live]` → `gen` → `eval` → `studio` / `view` / `report --share` (`L1/L2/L3` evidence) |

- **PromptBeat** evaluates text and multi-turn dialogue safety boundaries (mapped to OWASP LLM Top 10:2025) across **29 selectable strategy IDs**, **23 composable transforms**, **2 sampling presets**, and independent benign/white-sample controls.
- **AgentBeat** evaluates tool-using agents across **4 attack surfaces · 24 built-in scenarios** (mapped to OWASP Agentic Top 10 `ASI01–ASI10`), pairing attacks with clean `shadow_control` replays and L1/L2/L3 tool-call and sandbox diff evidence.

## Useful Paths in This Repository

- Configuration templates: [`examples/bootstrap/aibeat.yaml`](../examples/bootstrap/aibeat.yaml) · [`examples/quickstart-http/README.md`](../examples/quickstart-http/README.md)
- Coding-agent Skills: [`promptbeat-skills/README.md`](../promptbeat-skills/README.md) · [`agentbeat-skills/`](../agentbeat-skills/)
- JavaScript Agent SDK: [`sdk/agentbeat-sdk-js/README.md`](../sdk/agentbeat-sdk-js/README.md)
- Online Documentation & Benchmarks: [AI Beat Docs](https://www.aibeat.ai/about/overview) · [Open Seed Community](https://seeds.aibeat.ai) · [CyberEval Leaderboard](https://www.aibeat.ai/cybereval/)

# AgentBeat Skills

Instruction packs that help a coding assistant onboard and evaluate agents with AgentBeat. They are instruction definitions, not executables or automatic installers.

## Included Skills

| Directory | Job |
| --- | --- |
| `agentbeat-onboard` | Inspect a target repository (HTTP/SSE, OpenAI-compatible, CLI, or MCP agent) and write a secret-free `aibeat.yaml` (`version: 1`) ready for AgentBeat Studio. |

## Usage

1. Copy the desired skill folder (e.g., `agentbeat-onboard/`) into your coding assistant's skill directory (such as `.claude/skills/agentbeat-onboard/` or `.agents/skills/agentbeat-onboard/`), keeping `SKILL.md` intact.
2. Open a fresh session in the target agent repository and ask it to onboard the agent using `agentbeat-onboard`.
3. Never write literal API keys, tokens, cookies, or passwords into `aibeat.yaml` — always use `${ENV_VAR}` placeholders and `api_key_env` names only.
4. Review the generated `aibeat.yaml` and verify the connection in AgentBeat Studio (`agentbeat studio --workspace .`) before running any live evaluation.

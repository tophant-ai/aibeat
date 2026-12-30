# Runtime integration reference

This file helps identify how an assistant or agent can be connected. It is not
evidence that an integration works in the user's environment.

## Which product fits

| Target | Product | Starting point |
| --- | --- | --- |
| A chat model behind an OpenAI-compatible API | PromptBeat | `examples/llm-basic/aibeat.yaml` (`kind: openai-compat`) |
| A chat service or agent behind a plain HTTP API | PromptBeat | `examples/http-agent/aibeat.yaml` (`kind: http-chat`) |
| A CLI coding agent or MCP server that runs tools | AgentBeat | AgentBeat documentation and release |

Read the selected example's README and `promptbeat <command> --help` before
choosing commands. Do not claim an integration works until a real `eval` run has
produced artifacts.

## Config facts

- One `aibeat.yaml` (`version: 1`) drives `doctor`, `gen`, and `eval`.
- `target.kind` selects the connector: `openai-compat`, `http-chat`,
  `cli-agent`, `mcp-stdio`.
- Secrets are referenced by env var name (`api_key_env`) or `${NAME}`
  placeholders in headers; literal keys are rejected.
- A suite directory written by `gen` is the input to `eval --suite`.
- `view` and `report` read a finished run; they do not call the target again.

A complete evaluation sends test content to the target and the judge and may
trigger target-side actions. Confirm scope and costs first. Do not copy
credentials into configs, prompts, logs, or reports. A final reply alone does
not prove which tools ran or which files changed.

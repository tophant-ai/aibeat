---
name: promptbeat-connect-coding-agent
description: Use when a user wants a coding assistant to operate PromptBeat, asks about evaluating a coding assistant or agent, or needs to choose between PromptBeat and AgentBeat.
---

# PromptBeat and Coding Assistants

## Decide which side the assistant is on

Ask whether the coding assistant will **help run PromptBeat** or is itself the
**system under test**. Do not conflate these tasks.

### Use an assistant to run PromptBeat

Load a complete Skill directory into a runtime that supports `SKILL.md`, including
its `references/` directory. Use the runtime's documented install location; do not
invent a universal `npx` command or assume all tools use the same directory.
Start a fresh session and provide the extracted PromptBeat package path.

Use `promptbeat-getting-started` or `promptbeat-run-quick-eval` for the first
local `doctor --offline` and `gen --offline` check on `examples/bootstrap/`. If
the runtime cannot discover Skills, explicitly attach the selected `SKILL.md`
and let it read its references. This fallback is manual instruction loading,
not automatic Skill installation.

### Evaluate the assistant as a target

PromptBeat evaluates model and Prompt responses. If the assistant exposes a
chat API, PromptBeat can test its replies through `kind: openai-compat` or
`kind: http-chat` (see `examples/http-agent/`). Testing what an agent *does*
with tools, files, or shell access belongs to AgentBeat, which runs the agent
in a sandbox and checks side effects. A Skill does not implement either
integration.

## Integration details

Read `references/agent-runtimes.md` to pick the product and target kind. Require
explicit user approval, an isolated test workspace, and real run artifacts
before making claims about agent actions.

Do not change sandbox policies, download tools, inspect credentials, start agent
processes, or call model providers simply to load or test a Skill.

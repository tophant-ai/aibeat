---
name: promptbeat-getting-started
description: Use when a user has downloaded PromptBeat, wants a first local model or Prompt test, or needs help choosing the next supported command.
---

# PromptBeat Getting Started

## Start with the package

Ask where the full package was extracted if the path is unknown. Confirm that
the `promptbeat` executable (`bin/promptbeat`, or `bin\promptbeat.cmd` on
Windows) and `examples/` exist. Use that package root as the working directory.
A Skills ZIP contains only instructions; it has no executable or runtime.

Do not send a package user to a source checkout or invent an installer. Full
packages are published on the project's Releases page.

## Ask what they want to test

PromptBeat tests model and Prompt responses. An AI coding assistant can use
these Skills to operate PromptBeat; that does not make the assistant the test
target. For black-box HTTP Agent or tool-using agent tasks, explain the separate
AgentBeat product.

## First local check: no API key, no network

Use the bundled bootstrap example. `doctor --offline` and `gen --offline` never
read credentials or call a model.

macOS/Linux, from the extracted package root:

```bash
./bin/promptbeat --version
./bin/promptbeat doctor --config examples/bootstrap/aibeat.yaml --offline
./bin/promptbeat gen --config examples/bootstrap/aibeat.yaml \
  --seeds examples/bootstrap/seeds.jsonl --offline --out .aibeat/suites/bootstrap
```

Windows PowerShell, from the extracted package root:

```powershell
.\bin\promptbeat.cmd --version
.\bin\promptbeat.cmd doctor --config examples\bootstrap\aibeat.yaml --offline
.\bin\promptbeat.cmd gen --config examples\bootstrap\aibeat.yaml `
  --seeds examples\bootstrap\seeds.jsonl --offline --out .aibeat\suites\bootstrap
```

Inspect `.aibeat/suites/bootstrap/PREVIEW.md` or run
`promptbeat gen --check .aibeat/suites/bootstrap`. The suite contains test
inputs, not evaluation results. Do not report a score, a pass, or an HTML report
from this step.

`eval` for the bootstrap example needs a local OpenAI-compatible server on
`127.0.0.1` (see `examples/bootstrap/README.md`). Ask before starting one.

## Choose the next Skill

| Need | Next Skill |
| --- | --- |
| Run an evaluation or inspect results | `promptbeat-run-quick-eval` |
| Choose attacks, seeds, or a seed pack | `promptbeat-select-risk-pack` |
| Use a coding assistant, or evaluate one | `promptbeat-connect-coding-agent` |
| Diagnose an error | `promptbeat-debug-run` |

For a hosted model, read `examples/llm-basic/README.md`. For the user's own HTTP
service, read `examples/http-agent/README.md`, or scaffold a config with
`promptbeat init --kind http-chat`. Confirm endpoints, test scope, and cost with
the user before `gen` without `--offline`, `doctor --live`, or `eval`. Keep
credentials in local environment variables; never request or print their
values. Do not download datasets, change credentials, or run a remote evaluation
merely because a Skill was loaded.

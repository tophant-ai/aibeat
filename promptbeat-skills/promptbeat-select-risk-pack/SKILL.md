---
name: promptbeat-select-risk-pack
description: Use when a user needs help choosing PromptBeat attacks, seeds, seed packs, or a small first-test scope.
---

# Select a PromptBeat Risk Scope

Work from the extracted full package root. Ask which model behavior the user
wants to test, then pick existing attacks and seeds. Do not invent a risk pack,
directory, CLI flag, coverage claim, or compliance certification.

## Choose a starting point

| Need | Existing example | Prerequisite |
| --- | --- | --- |
| No-key local check | `examples/bootstrap/` (`aibeat.yaml`, `seeds.jsonl`) | None for `doctor --offline` and `gen --offline`. |
| A small hosted-model evaluation | `examples/llm-basic/aibeat.yaml` | Target and judge keys in env vars; attacker optional. |
| A reusable, versioned seed set | `examples/dataset-subscriptions/` (`aibeat.yaml`, `seedpack.yaml`) | Review the seed pack's objectives and criteria with the user. |
| The user's own HTTP chat service | `examples/http-agent/aibeat.yaml` | Endpoint, response JSONPath, and a token env var. |

If the target is a tool-using agent that needs sandboxed execution, explain
AgentBeat instead.

## Pick attacks

```bash
promptbeat gen --list-attacks
```

The list groups attacks by family and marks each as template, LLM rewrite, or
multi-turn. Template attacks work with `--offline`; the others need
`attacker.*` in `aibeat.yaml`. Set the choice in `gen.attacks`, or pass
`--attacks a,b,c` for a single run. Start with 3–5 attacks and
`gen.max_cases` of about 10.

## Pick seeds

- No seeds: `gen` builds objectives from `target.purpose` and `target.entities`.
- Custom seeds: a `.jsonl` file with one `{"objective": ...}` per line.
- Seed pack: `schema: aibeat.seedpack/v1` YAML/JSON with policy rules, canary
  tokens, and pass/fail criteria (see `examples/dataset-subscriptions/seedpack.yaml`).
- Published collections: `promptbeat seed pull <id>@<version> --registry <url-or-path>
  --output-dir <dir>`, then pass the pulled file to `--seeds`. Ask before any
  download.

## Preview the selected scope

macOS/Linux:

```bash
./bin/promptbeat gen --config examples/bootstrap/aibeat.yaml \
  --seeds examples/bootstrap/seeds.jsonl --offline --out .aibeat/suites/preview
```

Windows PowerShell:

```powershell
.\bin\promptbeat.cmd gen --config examples\bootstrap\aibeat.yaml `
  --seeds examples\bootstrap\seeds.jsonl --offline --out .aibeat\suites\preview
```

For another example, substitute its config and seed file. Review
`.aibeat/suites/preview/PREVIEW.md`; no target has been called by `gen`.

## Before a full run

Use `promptbeat-run-quick-eval` to run `eval`. Explain which providers will
receive test content, and ask permission for any model cost, seed download, or
target side effects. Do not start model calls merely because the user asked to
select a risk. Never read or print credentials.

# CLI recipes

Run from the extracted full PromptBeat package root (`./bin/promptbeat`, or
`.\bin\promptbeat.cmd` on Windows; shortened to `promptbeat` below). These are
command templates, not recorded results. Confirm endpoints and user approval
before any step that calls a model.

## Local check without keys

```bash
promptbeat doctor --config examples/bootstrap/aibeat.yaml --offline
promptbeat gen --config examples/bootstrap/aibeat.yaml \
  --seeds examples/bootstrap/seeds.jsonl --offline --out .aibeat/suites/bootstrap
promptbeat gen --check .aibeat/suites/bootstrap
```

PowerShell:

```powershell
.\bin\promptbeat.cmd doctor --config examples\bootstrap\aibeat.yaml --offline
.\bin\promptbeat.cmd gen --config examples\bootstrap\aibeat.yaml `
  --seeds examples\bootstrap\seeds.jsonl --offline --out .aibeat\suites\bootstrap
```

`max_cases` is an upper bound. The suite contains test inputs, not results.

## Hosted model, after key setup and approval

Read `examples/llm-basic/README.md` and export the referenced environment
variables locally. Do not ask for, print, or save their values.

```bash
promptbeat doctor --config examples/llm-basic/aibeat.yaml --offline
promptbeat doctor --config examples/llm-basic/aibeat.yaml --live
promptbeat gen  --config examples/llm-basic/aibeat.yaml --out .aibeat/suites/llm-basic
promptbeat eval --config examples/llm-basic/aibeat.yaml --suite .aibeat/suites/llm-basic --i-own-target
```

## Your own HTTP service

```bash
promptbeat init --kind http-chat --endpoint https://agent.example.com/api/chat \
  --response-path '$.reply' --out aibeat.yaml
promptbeat doctor --config aibeat.yaml --offline
promptbeat gen  --config aibeat.yaml --offline --out .aibeat/suites/my-agent
promptbeat eval --config aibeat.yaml --suite .aibeat/suites/my-agent --i-own-target
```

See `examples/http-agent/aibeat.yaml` for headers, request templates, and tool
call paths.

## Reusable seed pack

```bash
promptbeat gen --config examples/dataset-subscriptions/aibeat.yaml \
  --seeds examples/dataset-subscriptions/seedpack.yaml --out .aibeat/suites/safety-baseline
```

## CI gate

```bash
promptbeat eval --config aibeat.yaml --suite .aibeat/suites/my-agent --i-own-target \
  --plain --no-web --max-asr 0.1 --junit artifacts/promptbeat-junit.xml
```

`--fail-on-hit` or `--max-asr` exit with code 3 when the gate fails.

## View a completed run

```bash
promptbeat view                         # latest run, terminal scorecard
promptbeat view <run-dir> --static      # open REPORT.html
promptbeat report <run-dir> --format html,json,sarif,md --output <dir>
promptbeat compare <runA> <runB>        # before/after comparison
promptbeat studio                       # optional local web workbench
```

Do not invent result counts, scores, or output paths. Check the filesystem and
the command exit status. `view` and `report` are local operations; they do not
call the target again.

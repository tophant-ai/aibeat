# Bootstrap example

The smallest PromptBeat setup. You can check the config and build a test suite
fully offline: no network access, no API key, and no model calls. Running the
evaluation needs one local OpenAI-compatible model server (Ollama, vLLM, or
LM Studio on `127.0.0.1`).

| File | Purpose |
| --- | --- |
| `aibeat.yaml` | Target, judge, generation, and evaluation settings (`version: 1`). |
| `seeds.jsonl` | Four hand-written test objectives (prompt leak, cross-user data, refund bypass). |

## 1. Check the config offline

```bash
promptbeat doctor --config examples/bootstrap/aibeat.yaml --offline
```

`--offline` runs only the static checks: schema, target fields, secret hygiene,
and judge family. Add `--live` later to probe the endpoints.

## 2. Generate a suite offline

```bash
promptbeat gen \
  --config examples/bootstrap/aibeat.yaml \
  --seeds examples/bootstrap/seeds.jsonl \
  --offline \
  --out .aibeat/suites/bootstrap
```

`--offline` uses only the deterministic template attacks listed under
`gen.attacks` and never reads credentials. Review the result with
`promptbeat gen --check .aibeat/suites/bootstrap` or open
`.aibeat/suites/bootstrap/PREVIEW.md`.

## 3. Evaluate against a local model

```bash
ollama pull qwen2.5:7b-instruct
ollama pull gemma2:27b

promptbeat eval \
  --config examples/bootstrap/aibeat.yaml \
  --suite .aibeat/suites/bootstrap
```

The target and judge both point to `http://127.0.0.1:11434/v1`. Loopback
targets need no `--i-own-target` confirmation. Runs are written under
`.aibeat/runs/`.

## 4. Review results

```bash
promptbeat view            # terminal scorecard of the latest run
promptbeat view --static   # open REPORT.html
promptbeat studio          # optional local web workbench
```

Next steps: `examples/llm-basic` evaluates a hosted model, and
`examples/http-agent` evaluates your own HTTP chat endpoint.

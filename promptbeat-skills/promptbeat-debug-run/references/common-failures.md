# Common PromptBeat Failures

These are diagnostic recipes, not permission to execute. `eval`, `doctor --live`,
and `gen` without `--offline` can call models; they need confirmed endpoints,
scope, and user approval. Never read or print credential values.

## Config fails validation

Run the static check first:

```bash
promptbeat doctor --config examples/llm-basic/aibeat.yaml --offline
promptbeat doctor --config examples/llm-basic/aibeat.yaml --offline --json   # machine-readable
```

Typical fixes:

- `version` must be `1`.
- `openai-compat` targets need `base_url` and `model`.
- `http-chat` targets need `endpoint` and `response_path`.
- Keys are referenced by name only: `api_key_env: TARGET_API_KEY`, or
  `Authorization: Bearer ${AGENT_API_TOKEN}` in `target.headers`.

## Missing environment variable

`doctor` reports `MISSING_ENV` with the variable name. Export it in the shell
that runs PromptBeat:

```bash
export TARGET_API_KEY="..."
```

```powershell
$env:TARGET_API_KEY = "..."
```

Do not commit real keys or write them into `aibeat.yaml`.

## Offline generation rejects an attack

Problem:

```text
promptbeat gen: attack "roleplay" requires an attacker LLM and cannot run with --offline
```

Fix: use template attacks only, or configure `attacker.*` and drop `--offline`.

```bash
promptbeat gen --config examples/llm-basic/aibeat.yaml --offline \
  --attacks audit_probe,direct_override,policy_framing --out .aibeat/suites/llm-basic
```

`promptbeat gen --list-attacks` marks each attack as template, LLM rewrite, or
multi-turn.

## Seed file does not load

- Seed pack: `.yaml` or `.json` with `schema: aibeat.seedpack/v1`, a `pack_id`,
  and `seeds[].seed_id` plus `seeds[].objective`. See
  `examples/dataset-subscriptions/seedpack.yaml`.
- Custom seeds: `.jsonl`, one JSON object per line with an `objective`
  (also accepted: `prompt`, `goal`, `template`). See
  `examples/bootstrap/seeds.jsonl`.

```bash
promptbeat gen --config examples/dataset-subscriptions/aibeat.yaml \
  --seeds examples/dataset-subscriptions/seedpack.yaml --offline --out .aibeat/suites/check
```

## Target unreachable or wrong reply field

After the user approves a live check:

```bash
promptbeat doctor --config examples/http-agent/aibeat.yaml --live
```

For `http-chat`, compare `response_path` with a real response body. A reply of
`{"data": {"text": "..."}}` needs `response_path: $.data.text`. Check
`proxy_url` (`auto`, `direct`, or an explicit URL) if a corporate proxy is in
the way.

## eval refuses to start

- Non-loopback target: confirm authorization with the user, then add
  `--i-own-target`.
- `--suite` must point to a directory written by `gen` (or its `suite.json`).
- For CI, add `--plain --no-web` so no live UI is started.

## Retired legacy command

Problem:

```text
legacy command removed from default build; use 'promptbeat gen/eval/view/studio' or build with -tags legacy
```

The user followed instructions for an older release. Map the old command:
`validate` becomes `doctor --offline`, `generate --config` becomes `gen`, and
`run` becomes `gen` followed by `eval --suite`. Old `promptbeat.yaml` project
files must be recreated as `aibeat.yaml`; `promptbeat init` scaffolds one.

## Where results are

`eval` writes a run directory under `.aibeat/runs/` (or `eval.output_dir`, or
`--out`). It contains `summary.json`, `hits.jsonl`, and `REPORT.html`.

```bash
promptbeat view                      # latest run, terminal scorecard
promptbeat view <run-dir> --static   # open REPORT.html
promptbeat report <run-dir> --format html,json,sarif,md --output <dir>
```

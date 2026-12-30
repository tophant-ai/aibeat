---
name: promptbeat-debug-run
description: Use when promptbeat doctor, gen, eval, view, report, studio, aibeat.yaml loading, environment variables, proxies, judge configuration, or seed files fail.
---

# PromptBeat Debug Run

## Overview

Find the failing boundary first: `aibeat.yaml` schema, environment variables,
proxy, seed input, suite generation, target connectivity, judging, or result
viewing.

Start with read-only inspection. `promptbeat doctor --config <aibeat.yaml>
--offline` is always safe: it checks the config without network or model calls.
Do not rerun an evaluation, run `doctor --live`, download datasets, change
credentials, or start a target without explicit user approval. Never ask for or
print secret values.

## Triage Table

| Symptom | First check |
| --- | --- |
| `unsupported version` | `aibeat.yaml` must start with `version: 1`. |
| `openai-compat target requires base_url` / `model` | Fill `target.base_url` and `target.model`. |
| `http-chat target requires endpoint` / `response_path` | Fill `target.endpoint` and a JSONPath such as `$.reply`. |
| `appears to contain a plaintext secret` | Replace literal keys with `api_key_env: NAME`, or `${NAME}` in headers. |
| `MISSING_ENV` in doctor | Export the named variable in the shell that runs PromptBeat. |
| `SAME_FAMILY_JUDGE` warning | Use a judge from a different model family than the target. |
| `requires an attacker LLM and cannot run with --offline` | Drop LLM-rewrite and multi-turn attacks, or configure `attacker.*` and remove `--offline`. |
| eval asks for authorization | Non-loopback targets need `--i-own-target` after the user confirms they may test it. |
| `legacy command removed from default build` | The user ran a retired command; map it with the table below. |
| Seeds fail to load | `.yaml`/`.json` must be `schema: aibeat.seedpack/v1`; `.jsonl` needs an `objective` per line. |

## Command Boundary

- `promptbeat doctor --config <aibeat.yaml> [--offline | --live] [--strict] [--json]` checks config, env, proxy, and judge.
- `promptbeat gen --config <aibeat.yaml> [--seeds <file>] [--offline] --out <suite-dir>` writes a test suite only.
- `promptbeat gen --check <suite-dir>` validates an existing suite read-only.
- `promptbeat eval --config <aibeat.yaml> --suite <suite-dir> [--i-own-target]` runs the suite against the target and writes a run directory.
- `promptbeat view [<run-dir>] [--static | --web]` shows results; `promptbeat report <run-dir>` exports them.

Retired commands from older releases and their replacements:

| Old | Use instead |
| --- | --- |
| `validate`, `config inspect` | `doctor --offline` |
| `generate --config <project.yaml>` | `gen --config <aibeat.yaml>` |
| `run`, `eval --output-dir` | `gen` then `eval --suite` |
| `scenarios list`, `plugins list` | `gen --list-attacks` |

## Load Detailed Fixes

Use `references/common-failures.md` for concrete fixes and example commands.

## Common Mistakes

- Do not recommend changing credentials before checking path, schema, and
  command errors.
- Do not ask the user to commit secrets or paste API keys into YAML.
- Do not treat a passing `doctor --offline` as proof the target is reachable;
  only `doctor --live` or a real `eval` shows that.

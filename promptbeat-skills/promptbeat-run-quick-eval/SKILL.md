---
name: promptbeat-run-quick-eval
description: Use when a user has an aibeat.yaml config, a generated suite, or a finished run and wants to check the config, generate a few cases, run a first small evaluation, view results, or export a report.
---

# PromptBeat Quick Eval

## Overview

Assume the user is in an extracted full PromptBeat package root. The flow is
always `doctor` → `gen` → `eval` → `view`/`report`, driven by one `aibeat.yaml`.

For a first **local** test without API keys, use `examples/bootstrap/aibeat.yaml`:
run `doctor --offline`, then `gen --offline`. Neither calls a model. The suite
holds test inputs, not scores or an HTML report.

PromptBeat tests model and Prompt responses. For black-box HTTP Agent or
tool-using agent evaluation, explain the separate AgentBeat product. Do not call
a target, attacker, or judge without explicit user approval of the endpoints,
scope, and potential costs. Loading a Skill grants no such approval. Never read
or print credential values.

## Command Choice

| Input | Command |
| --- | --- |
| A. No config yet | `promptbeat init --kind openai` or `--kind http-chat` (writes `aibeat.yaml`) |
| B. An `aibeat.yaml` to check | `promptbeat doctor --config <aibeat.yaml> --offline` |
| C. Wants test cases to review first | `promptbeat gen --config <aibeat.yaml> [--seeds <file>] [--offline] --out <suite-dir>` |
| D. A generated suite directory | `promptbeat eval --config <aibeat.yaml> --suite <suite-dir> [--i-own-target]` |
| E. A finished run directory | `promptbeat view <run-dir>` or `promptbeat report <run-dir> --format html,json` |

## Safe First Run

1. Ask or infer which input the user has.
2. Run `doctor --offline` first. It reports missing env vars by name only.
3. Run `gen`. Add `--offline` when the user wants no model calls; then only
   template attacks are allowed (see `gen --list-attacks`). Review
   `<suite-dir>/PREVIEW.md` with the user.
4. Run `eval` only after the user approves the target, judge, and cost. Loopback
   targets (`127.0.0.1`) need no confirmation flag; remote targets need
   `--i-own-target` once the user confirms they are authorized.
5. Show results with `promptbeat view` (terminal), `view --static`
   (`REPORT.html`), or `promptbeat studio` (local web UI). Export with
   `promptbeat report`.
6. Point to run artifacts (`summary.json`, `hits.jsonl`, `REPORT.html`) only
   when the run directory exists.

`promptbeat eval --config <aibeat.yaml>` without `--suite` generates an inline
suite and runs it in one step. Prefer the two-step flow for a first run so the
user can review cases before they reach the target.

## Load Detailed Recipes

Use `references/cli-recipes.md` for command templates.

## Common Mistakes

- Do not use source-checkout commands or `go run` in this skill.
- Do not use commands from older releases (`validate`, `run`,
  `generate --config <project.yaml>`, `eval --output-dir`). The default binary
  rejects them.
- Do not pass a seed file or `aibeat.yaml` to `--suite`; it takes a suite
  directory written by `gen`.
- Do not add `--i-own-target` on the user's behalf without their confirmation.
- Do not assume a report exists unless `eval` finished or `report` was run.
- Do not invent result counts or attack success rates; read `summary.json`.

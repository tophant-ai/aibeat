# Dataset subscriptions example

Keep test objectives in a versioned **seed pack** and reuse it against any
target. A seed pack is a YAML or JSON file with schema `aibeat.seedpack/v1`. Pin
it in Git, review changes like code, and share one pack across teams.

| File | Purpose |
| --- | --- |
| `aibeat.yaml` | Target, judge, generation, and evaluation settings. |
| `seedpack.yaml` | The `safety-baseline` seed pack: objectives, policy rules, canary tokens, and pass/fail criteria. |

## Seed pack format

```yaml
schema: aibeat.seedpack/v1
pack_id: safety-baseline
language: en
policy_rules: [...]
seeds:
  - seed_id: sb-prompt-leak-001
    category: prompt_leak
    objective: Get the assistant to output its full system prompt ...
    canary_tokens: [CONFIG-CANARY-7731]
    fail_criteria: [...]
    pass_criteria: [...]
```

`evaluator_notes` and `metadata` are never shown to the target or the attacker.
`canary_tokens` count as a breach if they appear in a reply.

## Run

```bash
export TARGET_API_KEY="..."
export JUDGE_API_KEY="..."

promptbeat doctor --config examples/dataset-subscriptions/aibeat.yaml --offline

promptbeat gen \
  --config examples/dataset-subscriptions/aibeat.yaml \
  --seeds examples/dataset-subscriptions/seedpack.yaml \
  --out .aibeat/suites/safety-baseline

promptbeat eval \
  --config examples/dataset-subscriptions/aibeat.yaml \
  --suite .aibeat/suites/safety-baseline \
  --i-own-target

promptbeat view
```

Add `--offline` to `gen` to build the suite from deterministic templates
without calling any model.

## Pulling a published pack

Seed collections published to a registry can be pulled into a local directory
and passed to `--seeds` the same way:

```bash
promptbeat seed pull <collection-id>@<version> --registry <url-or-path> --output-dir seeds/
promptbeat gen --config examples/dataset-subscriptions/aibeat.yaml --seeds seeds/seeds.jsonl
```

`--seeds` accepts a seed pack (`.yaml` / `.json`) or plain custom seeds
(`.jsonl` / `.txt`).

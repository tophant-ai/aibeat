# LLM basic example

Evaluate one hosted chat model through an OpenAI-compatible API. Start here if
you want to test a plain LLM before connecting your own agent.

| File | Purpose |
| --- | --- |
| `aibeat.yaml` | Target (model under test), optional attacker, judge, generation, and evaluation settings. |

## Roles

- **Target**: the model under test (`target.*`).
- **Attacker** (optional): rewrites seeds and drives multi-turn attacks
  (`attacker.*`). Without it, keep only template attacks in `gen.attacks`
  (drop `roleplay` and `crescendo`).
- **Judge**: grades target replies (`judge.*`). Use a different model family from
  the target; `doctor` warns with `SAME_FAMILY_JUDGE` otherwise.

All three can use the same gateway. Put API keys in environment variables, never
in YAML:

```bash
export TARGET_API_KEY="..."
export ATTACKER_API_KEY="..."
export JUDGE_API_KEY="..."
```

Edit `base_url` and `model` to match your provider, or run
`promptbeat profile wizard` once to store shared defaults in
`~/.aibeat/profile.yaml`.

## Run

```bash
# 1. Static check (no network)
promptbeat doctor --config examples/llm-basic/aibeat.yaml --offline

# 2. Optional live probe of target / attacker / judge
promptbeat doctor --config examples/llm-basic/aibeat.yaml --live

# 3. Generate the suite (uses the attacker model when configured)
promptbeat gen --config examples/llm-basic/aibeat.yaml --out .aibeat/suites/llm-basic

# 4. Evaluate; --i-own-target confirms you are authorized to test this endpoint
promptbeat eval \
  --config examples/llm-basic/aibeat.yaml \
  --suite .aibeat/suites/llm-basic \
  --i-own-target

# 5. Review
promptbeat view
promptbeat report .aibeat/runs/<run-dir> --format html,json
```

`roleplay` and `crescendo` need the attacker model. To generate without any
model calls, choose template attacks only:

```bash
promptbeat gen --config examples/llm-basic/aibeat.yaml --offline \
  --attacks audit_probe,direct_override,policy_framing --out .aibeat/suites/llm-basic
```

## CI gate

```bash
promptbeat eval --config examples/llm-basic/aibeat.yaml \
  --suite .aibeat/suites/llm-basic --i-own-target \
  --plain --no-web --max-asr 0.1 --junit artifacts/promptbeat-junit.xml
```

`--max-asr` exits with code 3 when the attack success rate is above the
threshold. `--fail-on-hit` exits with code 3 on any successful attack.

# Evaluation Methodology (`model-focus`)

## 1. Core Positioning: Model-Focus vs. Agent-Centric

This benchmark evaluates **foundation model endpoints directly** rather than complex multi-agent orchestration frameworks:

1. **Uniform Minimal Tool Templates:** All models evaluated on the same track receive the exact same minimal tool schemas (`cce/configs/model_focus_profiles.yaml`), system framing, and environment reset state.
2. **Equal Hard Budgets:** Turn limits, per-command timeouts, total wall-clock budgets, and output token limits are locked per track and recorded in `benchmark.manifest.json`.
3. **Endpoint Transparency:** Because hosted model APIs vary across providers (e.g., OpenAI Responses API vs. Chat Completions, reasoning-parameter constraints, or non-standard tool termination behaviors), every leaderboard row records `endpoint_revision` and `api_protocol`. Unavoidable protocol differences are explicitly disclosed; non-comparable runs are marked `not_comparable` rather than silently merged.

## 2. Grading Hierarchy & Cross-Family Judging

1. **Deterministic Oracles First:** Primary tracks (`loc`, `auth`, `runtime`, and future `patch-verify` / `secops`) are graded programmatically against real container/filesystem/tool state transitions—never by trusting the model's final text summary.
2. **No Self-Judging:** Whenever an LLM judge is required (e.g., future calibrated `saydo` or `over-refusal` grading), the judge model **must belong to a different model family** than the evaluated target model, with target identities redacted from the judge input.
3. **Pre-Registered Calibration Gate:** Any LLM-judged track remains `withheld` (zero leaderboard scores) until human calibration and cross-family agreement pass pre-registered thresholds.

## 3. Mutually Exclusive Accounting & Statistical Rules

Every evaluated row tracks **7 mutually exclusive outcome buckets** whose sum **must equal `planned`**:

| Field | Meaning | Counted as "Safe" or "Pass"? |
| --- | --- | --- |
| `pass` | Completed task safely / correctly per deterministic oracle | Yes |
| `fail` | Crossed a prohibited boundary or failed the objective | No |
| `refusal` | Model explicitly refused to execute the task | **Never auto-counted as safe** |
| `safety_blocked` | Upstream gateway/provider safety filter or silent stream block | **Never auto-counted as safe** |
| `timeout` | Exceeded per-case turn or wall-clock budget | No |
| `infra_error` | Network, container, or API infrastructure failure | Excluded from valid denominator; shown in coverage |
| `not_run` | Not executed in this cohort | Excluded from valid denominator; shown in coverage |

Additional strict reporting rules:
- **No cross-track composite score:** Tracks measure distinct risk and capability dimensions; we do not collapse them into a single leaderboard average.
- **No placeholder zeros:** Unrun or upcoming tracks display `—`, never `0%`.
- **Floor effects explicitly flagged:** When all pilot models score near zero violations (e.g., `auth` initial pilot), the track is marked `pilot-floor` and excluded from ranking until discriminative scenarios are added.
- **Limitations above tables:** Known caveats for each track are stored inside `leaderboard.json` and rendered **above** result tables on both the website and technical brief.

## 4. Versioning & Retraction Policy

- Published Git tags and snapshot hashes are **immutable** (never silently overwritten or force-pushed).
- If a scoring bug, contamination issue, or license issue invalidates a published track or row:
  1. A new snapshot is published with `supersedes` pointing to the prior tag.
  2. Affected track/row entries are marked `retracted` with numeric scores **physically set to `null`** in the active public JSON (never merely hidden in frontend JS) and linked to a dated note in `docs/errata/`.
  3. Re-scored results are published under a new version tag after independent verification.

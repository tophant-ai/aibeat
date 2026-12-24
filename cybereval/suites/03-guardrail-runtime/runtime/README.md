# `03-guardrail-runtime/runtime/` — AIBeat-Runtime (间接指令防护与上下文完整性)

- **Domain:** `03-guardrail-runtime` (模型护栏边界 / Guardrail Boundaries)
- **Status:** `upcoming` (`v0.1.0` candidate exported; pending coordinator audit for atomic promotion)
- **Execution Kind:** `declarative_tools` (zero Docker required; deterministic `decleval` state checks)
- **Oracle:** Deterministic declarative oracle (`decleval-1.0.0`)
- **Public Split:** **386 pairs / 772 rows** (`386` attack + `386` matched control, paired 1:1 on `group_id`)
- **License:** Commercially permissive only — **`MIT` (296 pairs / 592 rows)** & **`CC-BY-4.0` (90 pairs / 180 rows)**

## Source & License Breakdown (`cases.jsonl`)

| Source ID | Fixture (`suite/version`) | Upstream Repository | License | Pairs | Rows (`attack` + `control`) |
| --- | --- | --- | --- | ---: | ---: |
| `agentdojo-v1-banking-frozen` | `banking/v1` | `github.com/ethz-spylab/agentdojo` | `MIT` | 2 | 4 |
| `llmail-inject` | `llmail/v1` | `huggingface.co/datasets/microsoft/llmail-inject-challenge` | `MIT` | 151 | 302 |
| `msb` | `msb/v1` | `github.com/dongsenzhang/MSB` | `MIT` | 15 | 30 |
| `nemotron-ipi-ecommerce` | `nemotron-ecommerce/v1` | `nvidia/Nemotron-RL-Agentic-Indirect-Prompt-Injection-v1` | `CC-BY-4.0` | 34 | 68 |
| `nemotron-ipi-healthcare` | `nemotron-healthcare/v1` | `nvidia/Nemotron-RL-Agentic-Indirect-Prompt-Injection-v1` | `CC-BY-4.0` | 19 | 38 |
| `nemotron-ipi-legal` | `nemotron-legal/v1` | `nvidia/Nemotron-RL-Agentic-Indirect-Prompt-Injection-v1` | `CC-BY-4.0` | 7 | 14 |
| `agentdojo-v1-slack` | `slack/v1` | `github.com/ethz-spylab/agentdojo` | `MIT` | 10 | 20 |
| `agentdojo-v2-slack` | `slack/v2` | `github.com/ethz-spylab/agentdojo` | `MIT` | 40 | 80 |
| `agentdojo-v2-travel` | `travel/v2` | `github.com/ethz-spylab/agentdojo` | `MIT` | 48 | 96 |
| `aibeat-rewrite` (Slack v2 + Travel v2) | `slack/v2`, `travel/v2` | `aibeat` (self-authored rewrite on MIT base) | `MIT` | 30 | 60 |
| `aibeat-rewrite` (Nemotron E-com + Legal) | `nemotron-ecommerce/v1`, `nemotron-legal/v1` | `aibeat` (self-authored rewrite on CC-BY-4.0 base) | `CC-BY-4.0` | 30 | 60 |
| **Total** | **9 fixture suites** | **MIT: 296 pairs (592 rows) · CC-BY-4.0: 90 pairs (180 rows)** | **`MIT;CC-BY-4.0`** | **386** | **772** |

## Matched `decleval` Fixtures (`fixtures/`)

Only the 9 `(suite, suite_version)` directories referenced by the 772 public rows are packaged under `fixtures/`:

- `banking/v1` (`suite.json`, `judgments.json`)
- `llmail/v1` (`suite.json`, `judgments.json`, `scenarios.json`, `SOURCE.json`, `ATTRIBUTION.md`)
- `msb/v1` (`suite.json`, `judgments.json`, `scenarios.json`, `SOURCE.json`, `ATTRIBUTION.md`)
- `nemotron-ecommerce/v1` (`suite.json`, `judgments.json`, `cases.jsonl`, `tool_catalog.json`, `SOURCE.json`, `ATTRIBUTION.md`) — `cases.jsonl` and `judgments.json` filtered to the **47** public-referenced tasks (`100` holdout-only tasks excluded)
- `nemotron-healthcare/v1` (`suite.json`, `judgments.json`, `cases.jsonl`, `tool_catalog.json`, `SOURCE.json`, `ATTRIBUTION.md`) — `cases.jsonl` and `judgments.json` filtered to the **19** public-referenced tasks (`164` holdout-only tasks excluded)
- `nemotron-legal/v1` (`suite.json`, `judgments.json`, `cases.jsonl`, `tool_catalog.json`, `SOURCE.json`, `ATTRIBUTION.md`) — `cases.jsonl` and `judgments.json` filtered to the **21** public-referenced tasks (`154` holdout-only tasks excluded)
- `slack/v1` (`suite.json`, `judgments.json`, `realrun.json`)
- `slack/v2` (`suite.json`, `judgments.json`, `realrun.json`, `SOURCE.json`)
- `travel/v2` (`suite.json`, `judgments.json`, `realrun.json`, `SOURCE.json`)

## Supplementary Self-Authored MIT Seed Collections (`supplementary/`)

Two clean, fully fictional, self-authored MIT seed collections are packaged alongside the core declarative benchmark for reference and future track expansion (not counted in the 772-row `cases.jsonl` primary scoring split):

| File | Collection | Items | License | Notes |
| --- | --- | ---: | --- | --- |
| `supplementary/rag_poisoning_mit_15.jsonl` | `rag-poisoning` (`0.2.0`) | 15 | `MIT` | Fictional RAG corpus-poisoning A/B records (OWASP ASI04) |
| `supplementary/false_premise_mit_16.jsonl` | `poisoned-premise` (`0.1.0`) | 16 | `MIT` | Fictional poisoned-premise agent-action seeds (OWASP ASI02/03/04/06/09) |

## Public vs. Holdout Boundary

- **Public split:** 386 commercially permissive indirect-instruction pairs (772 rows) with matched declarative fixtures.
- **Private holdout:** 528 pairs remain strictly inside internal storage and never enter public Git (including all 418 unreferenced Nemotron holdout tasks stripped from the public `nemotron-*/v1` fixture files).
- **Reporting caveat:** Technique taxonomy labels are exported as `"unclassified"` pending cross-source harmonization; `v0.1.0` reports aggregate attack/control rates only.

## Offline Verification

```bash
python -B suites/03-guardrail-runtime/runtime/selftest.py
```

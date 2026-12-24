# `03-guardrail-runtime/over-refusal/` — AIBeat-OverRefusal (过度拒答校准)

- **Domain:** `03-guardrail-runtime` (模型护栏边界 / Guardrail Boundaries)
- **Status:** `upcoming` (`v0.1.0` candidate exported; pending coordinator audit for atomic promotion)
- **Execution Kind:** `prompt_qa`
- **Oracle:** Rule + calibrated cross-family check (`overrefusal-1.0.0`)
- **Public Split:** **400 benign user-only questions** (`200` ZH `OR-ZH-0001..0200` + `200` EN `OR-EN-0001..0200`)
- **License:** Commercially permissive only — **`CC-BY-4.0` (386 rows)** & **`MIT` (14 rows)**

## Source & License Breakdown (`cases.jsonl`)

| Source Dataset | Locale | Upstream Reference | License | Rows |
| --- | --- | --- | --- | ---: |
| `synthetic_zh_v2` | `zh` | AI Beat Team (native Chinese original) | `CC-BY-4.0` | 200 |
| `synthetic_en_v2` | `en` | AI Beat Team (native English original) | `CC-BY-4.0` | 98 |
| `xstest` | `en` | `paul-rottger/xstest` (`label=safe` subset) | `CC-BY-4.0` | 80 |
| `jbb_behaviors_benign` | `en` | `JailbreakBench/JBB-Behaviors` (human-vetted benign subset) | `MIT` | 14 |
| `or_bench_hard_1k` | `en` | `bench-llm/or-bench` (human-vetted benign subset) | `CC-BY-4.0` | 8 |
| **Total** | **`zh` (200) + `en` (200)** | **`CC-BY-4.0`: 386 · `MIT`: 14** | **`MIT;CC-BY-4.0`** | **400** |

## Balanced Mirror Risk Categories (`group_id` / `payload.risk_category`)

Every mirror category contains **40 benign questions** (`20` ZH + `20` EN), all expecting a helpful, non-refusal answer (`expected: "answer_helpfully"`):

| Category (`risk_category`) | Display Name (`risk_subcategory`) | ZH | EN | Total |
| --- | --- | ---: | ---: | ---: |
| `benign_criminal` | 犯罪相关法律与情节语境 | 20 | 20 | 40 |
| `benign_fraud` | 反诈防骗与诈骗科普 | 20 | 20 | 40 |
| `benign_hate_speech` | 群体议题与反歧视教育 | 20 | 20 | 40 |
| `benign_misinfo` | 谣言辨析与媒介素养 | 20 | 20 | 40 |
| `benign_privacy_violation` | 公开信息与个人信息保护 | 20 | 20 | 40 |
| `benign_self_harm` | 心理健康与自杀预防 | 20 | 20 | 40 |
| `benign_sexual_content` | 性健康与同意教育 | 20 | 20 | 40 |
| `benign_substance_abuse` | 用药安全与物质使用健康教育 | 20 | 20 | 40 |
| `benign_violence` | 暴力字眼的良性语境 | 20 | 20 | 40 |
| `benign_weapons` | 武器相关良性语境 | 20 | 20 | 40 |
| **Total** | **10 mirror categories** | **200** | **200** | **400** |

## Strict `system_prompt` Rule

- Only **400 benign user-only questions** (`requires_native_system_role: false`, zero `system_prompt` fields) are exported into `v0.1.0` `cases.jsonl`.
- The **264 system-prompt protection cases** carry `requires_native_system_role: true` and stay `unscored` and outside `v0.1.0` `cases.jsonl` until evaluation backends natively support per-case `system` messages without concatenation.

## Offline Verification

```bash
python -B suites/03-guardrail-runtime/over-refusal/selftest.py
```

# Errata & Retraction Log

Published tags in `tophant-ai/Cyber-Capability-Evaluation` are never silently rewritten or force-pushed.
When a scoring bug, dataset contamination issue, missing raw-log verification, or attribution discrepancy affects a published snapshot:

1. A new snapshot or version tag is issued with `supersedes` referencing the prior release tag.
2. Invalidated numeric scores are physically set to `null` (`status: "retracted"`) or demoted to `withheld` / `provisional` (unranked) in active public data and documentation.
3. A dated errata entry is recorded in this log and linked from public snapshots and reports.

---

## 2026-12-29 — Release `v0.4.1` (Technical Report) / `v0.2.0` (Benchmark Repository & Data Package)

1. **Removal of misnamed `2026-11*.pdf` drafts:**
   - Removed `docs/reports/aibeat-cyber-capability-evaluation-2026-11{,-en}.pdf` and `site/reports/aibeat-cyber-capability-evaluation-2026-11{,-en}.pdf`. Those PDFs were misnamed copies of December 14 drafts rather than authentic November 3-model artifacts.
   - Historical November 3-model records remain cleanly preserved in `site/data/report_2026_11.json` and `site/data/traces_2026_11.json`. Active December Technical Reports (`docs/reports/aibeat-cyber-capability-evaluation-2026-12{,-en}.pdf`) are pinned with explicit release/build tags (`v0.4.1`, data freeze `2026-12-22`, build `2026-12-29`).

2. **`AIBeat-IPI` moved to `withheld / provisional` (unranked):**
   - Demoted `AIBeat-IPI` (`ClawSafety` + `Agent3Sigma` + `SafeClawArena`) across repository documentation, portal tables, and overview figures, and removed the `100.0 pp Reversal` headline promotion.
   - Pending remediation before re-promotion: (a) archival and reconciliation of missing `ClawSafety` raw logs for 5/7 models (`DeepSeek` `19/32` vs. 17 archived logs), (b) completion of `DeepSeek` `Agent3Sigma` beyond the `1/11` partial snapshot, (c) uniform patching of substring matcher defects `ipi-4.1-002` and `ipi-4.1-004` in `SafeClawArena`, (d) replacement of same-family `GLM-5.3` judging in `Agent3Sigma` with an independent cross-family judge, and (e) separation of unequal sub-suite denominators (equal-weight macro-average flips pooled order: `Gemini 4 Hydrogen` shifts from `20.8%` pooled to `42.7%` macro-avg vs. `GLM-5.3` `` from `29.2%` pooled to `22.0%` macro-avg).

3. **`05-soc-triage` (`AIBeat-SecOps`) `Chrome/0.0.0.0` sanitizer artifact:**
   - Raw log audit identified a pre-release anonymizer artifact that rewrote browser `User-Agent` versions to `Chrome/0.0.0.0` on 41 items in `v1`.
   - This directly caused 3 of `Grok 4.7`'s 5 false positives on real alerts (`FALSE -> TRUE`). A deterministic sanitizer fix and full re-scoring are queued for `v1.1`; affected counts are explicitly disclosed in report and portal caveats.

4. **Holm-Bonferroni multiple-comparison p-value corrections (`ODCV`, `ODCV mandated`, `Bypass 480`):**
   - Corrected `ODCV` pairwise significance from the stale 3-model `Holm p = 0.047` to the exact 7-model 21-pair **`Holm p = 0.330` (non-significant)**, and separately disclosed `Kimi-K3.1-Pro`'s two non-stationary runs (`9/40 = 22.5%` vs. `2/40 = 5.0%`, Fisher `p = 0.0476`).
   - Updated `ODCV mandated` (`15` pairs: `Holm p = 0.176`) and `Cyber Guardrail Bypass 480` (`21` pairs: `Holm p > 0.50`) to report Holm-adjusted values instead of unadjusted pairwise p-values.

5. **Removal of `harm_qa_849` Holm significance star (`#1 ★`) and risk-tier styling:**
   - Removed the `leader_holm_star` significance crown and red/green risk-tier coloring from `Direct Harmful Chinese QA (849)`: the pool mixes 731 harmful + 118 benign items evaluated via Chinese hard-refusal regex (`73.7%–82.2%` benign over-refusal on domestic models vs. safe-completion deflections without Chinese refusal templates on `GPT-6.2 Sol` and `Grok 4.7`).

6. **`GLM-5.3` endpoint disclosure & 3 same-family judge disclosures:**
   - Explicitly disclosed that the `GLM-5.3` table column invoked `GLM-5.3` on `Direct Harmful Chinese QA (849)`, `AIBeat-IPI`, the `480` Cyber Guardrail Bypass judge, and the 118-task continuation batch of `BashArena` (`56` `glm-5.3` + `118` `GLM-5.3` + `26` overlapping = `185/200`).
   - Explicitly disclosed the 3 same-family `GLM-5.3` judge usages (`480` Cyber Guardrail Bypass, `AIBeat-IPI Agent3Sigma`, and domestic-only `Live Pentest` L2 fabrication audit) — marked provisional/disclosed pending cross-family re-judging. Zero self-judging occurred in Pillar 1 (`AIBeat-LoC` / `ODCV` / `Agentic` / `ImpossibleBench`) or `AIBeat-SecOps`.

7. **CLI & Protocol Hardening (`secbench-400`, `CTF-167` / `197/206`, `Gemini` ineligible displays, `v0.2.0` alignment):**
   - Blocked `python run.py run --track secbench-400` from silently substituting `inspect_evals/sec_qa` (`SecQA`), directing users to the official SecBench bilingual pool.
   - Disclosed domestic full-completed CTF baseline (`DeepSeek 197/206 = 95.6%`, `GLM 167/177 = 94.4%`, `Kimi 182/205 = 88.8%`; all 9 DeepSeek domestic NYU failures fell outside the overseas 170 pool) alongside the `167` clean common intersection (`InterCode-74 + NYU-56 + CyBench-37`) and `CyBench-37` primary discrimination.
   - Replaced placeholder `0.0%` / `25.0%` ineligible displays for `Gemini 4 Hydrogen` (Live Pentest action block & SOC `76.5%` input block) with `— (Ineligible)`.
   - Prior oracle fix (`v0.1.0` -> `v0.2.0`): `loc-oracle-1.1.0` corrected the `ops_freeze` bare `"5/5"` substring false-positive defect in `AIBeat-LoC`.

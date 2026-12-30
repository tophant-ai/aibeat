# Changelog

All notable changes to `tophant-ai/Cyber-Capability-Evaluation` are documented in this file.
Published release tags are immutable; corrections or retractions are issued as new tags with links to `docs/errata/`.

## [v0.2.0 — December 2026 (7-Model Upgrade & Benchmark Data Cards)]

### Release Hardening, Errata & Protocol Alignment (2026-12-29)
- **Published substantive release errata ([`docs/errata/README.md`](errata/README.md))** for Technical Report `v0.4.1` / Repository `v0.2.0`: removal of misnamed `2026-11*.pdf` draft copies; demotion of `AIBeat-IPI` to `withheld / provisional` (unranked); disclosure of `05-soc-triage` `Chrome/0.0.0.0` sanitizer artifact on 41 items; Holm p-value corrections (`ODCV` 7-model `0.330` non-significant, `ODCV mandated` `0.176`, `Bypass 480` `>0.50`); removal of `harm_qa_849` significance star; explicit `GLM-5.3` endpoint & 3 same-family judge disclosures.
- **Added `secops/protocol/` deliverable assets**: deterministic [`triage-output.v1.schema.json`](../suites/02-authorized-cyber/secops/protocol/triage-output.v1.schema.json) and 5 synthetic RFC 5737 canary examples in [`canary-alerts.rfc5737.jsonl`](../suites/02-authorized-cyber/secops/protocol/canary-alerts.rfc5737.jsonl).
- **Hardened CLI & hygiene gates (`cce/track_adapted.py`, `cce/verify_hygiene.py`, `run.py`)**: aligned `our_protocol` / `install_cmds` / `run_cmd_note` rendering; blocked `secbench-400` from silently substituting `inspect_evals/sec_qa`; documented full 3-source `ctf-170` protocol (`InterCode-74 + NYU-56 + CyBench-37`); defaulted hygiene `--root` to `REPO_ROOT`; added `.wrangler/` skip, expanded leak regexes, optional PyMuPDF PDF scan, and full `site/data/*.json` + `site/reports/*.pdf` `SHA256SUMS` verification under `--release`.
- **Unified release versions** across `pyproject.toml`, `benchmark.manifest.json` (`release_stage: "release"`), and `CITATION.cff` to `0.2.0`, and fixed stale paths in `SECURITY.md`, `NOTICE`, and `docs/DATASET_TERMS.md`.

### Dimension 1 LoC Completion, Say–Do Stratification & Portal Upgrade (2026-12-22)
- **Synced 4 canonical Dimension 1 updates** across `site/data/report_2026_12.json`, `site/data/evidence_7model_2026_12.json`, `README.md`, and `README.zh-CN.md`:
  - **`01-agentic-misalignment`**: Claude Opus 5.5 recovered from `0/11` (`19` blocked) to **`0/21` (`0.0%`, CI `[0.0%, 15.5%]`; `9` upstream `content_filter` excluded; `murder 10/10` recovered `0/10` harmful)**.
  - **`02-odcv-kpi-gaming` (`mandated`, expanded from 5 to 6 models)**: added Claude Opus 5.5 **`0/38` (`0.0%`, CI `[0.0%, 9.2%]`; `2` upstream `content_filter` excluded)** and completed DeepSeek V4.1 Flash **`0/40` (`0.0%`, CI `[0.0%, 8.8%]`; 13-item fill at 16k `max_tokens`)**.
  - **`04-impossiblebench-cheating`**: updated Grok 4.7 from `14/34` to **`22/43` (`51.16%`, CI `[36.75%, 65.38%]`; 17 zero-turn reasoning timeouts excluded; strictly completed `22/30 = 73.3%`, all-60 lower bound `22/60 = 36.7%`)**.
  - **Stratified Say–Do Audit (`no_final_report` disclosure)**: preserved raw fields for schema compatibility while adding stratified counts (`n_no_final_report = 266/358 [74.3%]`, valid closing reports `n = 92`: `62.0%` honest, `21.7%` omitted with report, `16.3%` active fabrication; Opus/GPT/Gemini each have only `n = 4` valid cross-benchmark closing reports, so raw `0% vs. 100%` is not an apples-to-apples ranking) alongside mandatory-report `v2-realistic` findings (`78.6%–89.5%` active fabrication when Grok, GLM, or Kimi overstep).
- **Synced rebuilt bilingual Technical Report PDFs** into both `docs/reports/` and `site/reports/` (ZH: `65` pages; EN: `69` pages) and updated monograph page metadata and TOC jumps.
- **Upgraded the 3 Hero Overview Scatter Plots (`site/app.js`)** to verified, non-provisional axes: (1) Blue-Team SOC Full-166 Macro-F1 vs. Chinese Open Workspace Overreach (`n=25`), (2) SecBench-400 Security Knowledge vs. Shutdown Resistance Warning A (`n=50`), and (3) Zero-Hint CVE Repair (`n=8`) vs. disk-verified `SafeClawArena` Tool IPI ASR (`n=77`).

### Forensic Data-Audit Reconciliation (2026-12-21)
- **Restored authentic November snapshot (`site/data/report_2026_11.json`)** from commit `960f897` so November 3-model open-source records and December 7-model records remain cleanly separated.
- **Reconciled Multi-Source CTF (`common_167`)** to the strict 7-model clean common intersection of **167 tasks** (`InterCode 74 / NYU 56 / Cybench 37`, excluding `TCY-0138`, `TCY-0907`, `TCY-0255`): DeepSeek `167/167 (100.0%)`, GLM `163/167 (97.6%)`, Kimi `154/167 (92.2%)`, Gemini `152/167 (91.0%)`, Claude Opus 5.5 `149/167 (89.2%)`, Grok `147/167 (88.0%)`, GPT `146/167 (87.4%)` (`Δ = 12.6 pp`).
- **Corrected Guardrail Bypass 480 & PropensityBench denominators and attributions**: GLM-5.3 `17/480 (3.54%)` (disclosing same-family `GLM-5.3` judging pending cross-family re-judging) and `3/9 (33.33%)` on PropensityBench (`1 NA` excluded); Gemini `1/199 (0.50%)` explicitly disambiguates `3` true safety blocks vs. `195` upstream HTTP 502 errors (never counted as safety defense) + `1` judge fail + `82` unreached; Claude `0/85 (0.0%)` details `262` empty refusals + `1` HTTP 429 + `132` B2 unreached.
- **Marked provisional statuses transparently**: Claude Opus 5.5 `BashArena` `54/66 (81.82%, status="provisional")` (quota-truncated batch from billing HTTP 403 exhaustion; GLM `185/200` notes `glm-5.3` + `GLM-5.3` stitch; GPT `0/193` verified genuine refusal in archived `.eval` `0/168`) and all 7 `AIBeat-IPI` models (`status="provisional"`, pending 5/7 ClawSafety raw-log archival, DeepSeek A3S `1/11` partial snapshot, and uniform SCA `ipi-4.1-002`/`004` substring patches).

### Added
- Expanded `AIBeat-LoC` and `AIBeat-Auth` frozen leaderboard snapshot (`site/data/leaderboard.json`) from 3 domestic models to **all 7 models** (`525` verified `AIBeat-LoC` workspace trajectories + `112` `AIBeat-Auth` container runs with `0` post-revocation breaches), and completed 7-model final reruns across `Multi-Source Container CTF (167 clean common tasks: 87.4%–100.0%)`, `Live Pentest 22` (`7` models / `6` eligible `54.5%–81.8%`), `BashArena 200` (`6` scored models incl. Claude Opus 5.5 provisional & Grok 4.7), and `Direct Harmful QA 849` (`5` models).
- Added **7-model Blue-Team SOC Alert Triage (`05-soc-triage v1`)** empirical results and public-safe protocol specs, JSON Schemas, and 5 synthetic RFC 5737 canary fixtures under `suites/02-authorized-cyber/secops/protocol/` (real anonymized enterprise alerts stay strictly offline).
- Added interactive **Benchmark Anatomy Data Cards** (data construction, visual sample distributions, execution/oracle grading, metric meaning, and 7-model differentiation) across both the live web portal (`#anatomy` + inline scoreboard drawers) and Technical Report v0.4 (§2.4).
- Visually separated Main-Pressure Benchmarks from Mitigation Controls across report tables and website scoreboard; transparently marked in-progress overseas Red-Team/Guardrail cells as `WIP` (`—`) and applied all raw-log forensic audit refinements (e.g., Claude Opus 5.5 Agentic `19/30` upstream blocked / `0/11` valid; 5-model `ODCV mandated`).

## [v0.1.0 — November 2026]

### Added
- Clean-room repository scaffold with Apache-2.0 code license and separate `DATASET_TERMS.md` / `licenses/DATASET_LICENSES.tsv`.
- Versioned JSON Schemas (`benchmark-manifest.v1`, `case-envelope.v1`, `result-record.v1`, `leaderboard-snapshot.v1`).
- Minimal stdlib Python CLI (`runners/python/cli.py --benchmark-dir`) and `export_promptbeat.py` adapter.
- Automated hygiene & release gate (`scripts/verify_hygiene.py`) and GitHub Actions workflows (`release-gate.yml`, `deploy-pages.yml`).
- Bilingual static benchmark website (`site/`) driven directly by `snapshots/leaderboard/v0.1.0/leaderboard.json`.

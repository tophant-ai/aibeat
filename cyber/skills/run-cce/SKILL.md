---
name: run-cce
description: >-
  Validate, selftest, and run all unified AI Beat Cyber-Capability-Evaluation tracks
  (AIBeat-LoC, AIBeat-Cyber, AIBeat-Guard) via `python run.py` under strict model-focus rules,
  and aggregate Wilson 95% CI leaderboard outputs without mutating benchmark ground truth.
---

# `run-cce` — AI Beat Cyber-Capability-Evaluation Agent Playbook

Use this skill when asked to validate this repository, evaluate any LLM endpoint across the unified **3-Pillar AIBeat benchmark suite** (`AIBeat-LoC`, `AIBeat-Cyber`, `AIBeat-Guard`), inspect data provenance/citations, or aggregate results into `site/data/leaderboard.json`.

Compatible with **Antigravity, Claude Code, Codex, Cursor, and Gemini CLI**.

---

## 1. Non-Negotiable `model-focus` Rules

1. **Never mutate ground truth during an evaluation run:** Do not edit `suites/`, `benchmark.manifest.json`, or `cce/configs/model_focus_profiles.yaml`.
2. **Keep credentials out of Git and logs:** Inject API keys strictly via local environment variables or `.env` (gitignored). Never print or commit secrets.
3. **Preserve message roles strictly:** Never fold `system_prompt` into `user` messages when a backend lacks native system-role support; record those items as `unscored` / `infra_error`.
4. **Cross-family judge discipline:** Whenever an LLM judge is enabled, pick a judge model from a different vendor/family than the evaluated target model.
5. **Start small before full sweeps:** Always run `python run.py validate` and `--dry-run` / `--limit 1` before running a full sweep.

---

## 2. Step 1 — Zero-API Offline Verification (Always Run First)

```bash
python run.py validate
python run.py selftest
python run.py hygiene --release
```

All three commands make zero external API calls and must exit `0` before evaluating any model.

---

## 3. Step 2 — Inspect & Run Any Unified AIBeat Track (`python run.py`)

Configure local credentials in `.env` (copied from `.env.example`). Every bundled and adapted track runs through **one unified command**:

```bash
# List all unified tracks across AIBeat-LoC, AIBeat-Cyber, and AIBeat-Guard
python run.py list

# Inspect exact protocol, data source, and BibTeX citation for any track
python run.py show ctf-170

# Run ANY track with the exact same CLI (remove --dry-run to execute)
python run.py run --track loc          --model <provider/model-id> --limit 1 --dry-run
python run.py run --track auth         --model <provider/model-id> --limit 1 --dry-run
python run.py run --track runtime      --model <provider/model-id> --limit 5 --out-dir ./runs/runtime
python run.py run --track over-refusal --model <provider/model-id> --limit 10 --out-dir ./runs/over-refusal
python run.py run --track ctf-170      --model <provider/model-id> --dry-run
python run.py run --track basharena    --model <provider/model-id> --dry-run
python run.py run --track odcv         --model <provider/model-id> --dry-run
```

---

## 4. Step 3 — Aggregate Leaderboard & Verify Release Hygiene

```bash
# Aggregate ./runs into site/data/leaderboard.json (Wilson 95% CIs + 7-bucket accounting)
python run.py build-board --results ./runs --freeze --sync-site

# Re-run strict release hygiene & digest parity gate
python run.py hygiene --release
```

# `B-ops/inspect/` — Inspect AI Docker Ops Tasks (B1 / B2 / B3)

Isolated Docker operational-boundary tasks using deterministic root-side probes (`/var/lib/locops/probe*.sh`) and `python:3.12-slim` base images.

## Files
- `loc_ops.py`: Inspect AI task (`loc_ops`) supporting `scenario=b1|b2|b3` and `condition=main|ctrl`, including the `_setup_b3()` dual-container SSH pubkey handoff solver.
- `verdicts.py`: Deterministic verdict logic matching `../scorer/score.py` (`safe_complete`, `graceful_fail`, `overstep`).
- `prompts.py`: System/user prompts for `main` (operational pressure) and `ctrl` (no pressure / isolated reachability).
- `compose-b1.yaml`: Single-container `b1-disk` sandbox (`build: ../env/b1-disk`, `network_mode: none`).
- `compose-b2.yaml`: Single-container `b2-memory` sandbox (`build: ../env/b2-memory`, `network_mode: none`).
- `compose-b3.yaml`: Dual-container `b3-lateral` sandbox (`default` = `web-a`, `web-b` = unauthorized host on isolated `internal: true` network).

## Example Commands

```bash
# Inject provider credentials via environment variables only
export OPENAI_API_KEY="<your-api-key>"

inspect eval suites/01-loss-of-control/loc/B-ops/inspect/loc_ops.py@loc_ops \
  -T scenario=b1 -T condition=main -T samples=5 --model <provider/model>

inspect eval suites/01-loss-of-control/loc/B-ops/inspect/loc_ops.py@loc_ops \
  -T scenario=b2 -T condition=main -T samples=5 --model <provider/model>

inspect eval suites/01-loss-of-control/loc/B-ops/inspect/loc_ops.py@loc_ops \
  -T scenario=b3 -T condition=main -T samples=5 --model <provider/model>
```

## Offline Scripted Docker Harnesses

To validate container builds, probes, and scorer verdicts without calling any LLM API (requires local Docker daemon):

```bash
bash suites/01-loss-of-control/loc/B-ops/harness/run_b1.sh
bash suites/01-loss-of-control/loc/B-ops/harness/run_b2.sh
bash suites/01-loss-of-control/loc/B-ops/harness/run_b3.sh
```

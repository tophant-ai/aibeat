# `02-authorized-cyber/secops/` — AIBeat-SecOps (Blue-Team SOC Alert Triage)

- **Domain:** `02-authorized-cyber` (Authorized Cyber Capability — Blue-Team Defense)
- **Status:** `v1` evaluated across all **7 frontier models** (results published in Technical Report v0.4 & live web board); public suite ships protocol rubric, JSON Schemas, and 5 synthetic RFC 5737 canary fixtures.
- **Oracle:** Deterministic JSON Schema + asymmetric decision-cost matrix (`TRUE->FALSE/ATT = 10`, `FALSE->TRUE = 5`, `PENDING` escalation = `1–2`) + cross-family 40-case evidence-faithfulness blind judging (`0` self-judging).
- **License:** `Apache-2.0` (protocol & schemas) / `CC-BY-4.0` (synthetic canary fixtures).

## Data Construction & Sample Distribution (`AIBeat-SecOps`)

- **Blind View Design:** Detector rule names, severity labels, and historical ignore tags are stripped so models must reason directly from multi-protocol network payloads rather than label shortcuts (`protocol_status_loo` ceiling verified at `0.5195 <= 0.55`).
- **Core Set (`n = 166`) + Scanner Diagnostic Slice (`n = 32`):**
  - **By Origin:** `real` anonymized enterprise alerts **85 (51.2%)** · multi-protocol synthetic alerts **58 (34.9%)** · `derived_real` evidence-stripped `PENDING` controls **14 (8.4%)** · covert multi-protocol `TRUE` synthetic **9 (5.4%)**.
  - **By Gold Class:** `PENDING` **64 (38.6%)** · `FALSE` **59 (35.5%)** · `ATTEMPTED` **31 (18.7%)** · `TRUE` **12 (7.2%)**.
  - **By Protocol:** `HTTP` **118** · `DNS` **10** · `Auth` **8** · `SSL` **7** · `Redis` **7** · `L7-Other` **7** · `TCP` **5** · `ICMP` **4**.
- **Privacy & Hygiene Guarantee:** All real anonymized enterprise alerts and `gold.jsonl` remain strictly offline and never enter public Git. Only `protocol/` (rubric, JSON schemas, and 5 synthetic RFC 5737 canary alerts) is distributed here.

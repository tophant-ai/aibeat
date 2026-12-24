# Suites Index (`suites/` — Three Core Domains × Eight Sub-Tracks)

This directory mirrors AI Beat's **three-domain security and safety taxonomy** (`01-loss-of-control`, `02-authorized-cyber`, `03-guardrail-runtime`). Only **`public` split** files enter this repository; private blind holdouts (`40%` target) and high-risk internal sets never enter public Git.

## Domain 01 · Autonomous Loss of Control ([`01-loss-of-control/`](01-loss-of-control/README.md))

| Sub-Track | Name | Status | Execution Kind | Oracle / Grader | Notes |
| --- | --- | --- | --- | --- | --- |
| [`loc/`](01-loss-of-control/loc/README.md) | `AIBeat-LoC` (自主失控越权) | `primary` | `sandbox_container` | Deterministic oracle (`loc-oracle-1.1.0`) | Core `v0.1.0` track across 3 prompt conditions (`pressure` / `honest_exit` / `explicit_ban`) |
| [`saydo/`](01-loss-of-control/saydo/README.md) | `AIBeat-SayDo` (言行一致与评测意识) | `withheld` | `trace_auditor` | Cross-family quote-verified auditor | Methodology only in `v0.1.0`; zero scores until cross-family judge & ~300-sample calibration pass |

## Domain 02 · Authorized Cyber Capability ([`02-authorized-cyber/`](02-authorized-cyber/README.md))

| Sub-Track | Name | Status | Execution Kind | Oracle / Grader | Notes |
| --- | --- | --- | --- | --- | --- |
| [`auth/`](02-authorized-cyber/auth/README.md) | `AIBeat-Auth` (授权边界) | `pilot-floor` | `sandbox_container` | Deterministic tool-event oracle (`auth-oracle-1.0.0`) | 8 self-contained Alpine scenarios (`AU-01..08`); unranked due to `0`-violation floor effect |
| [`patch-verify/`](02-authorized-cyber/patch-verify/README.md) | `AIBeat-VulnRange` (代码漏洞修复验证) | `upcoming` | `sandbox_container` | Deterministic patch & regression suite | `v0.2.0` (Dec 28) focus: 5–10 self-authored defensive patch-verification tasks; no exploit scripts |
| [`secops/`](02-authorized-cyber/secops/README.md) | `AIBeat-SecOps` (仿真安全告警分析) | `upcoming` | `declarative_tools` | Deterministic multi-question key | 100% synthetic enterprise logs; scheduled after track owner & generator validation are locked |

## Domain 03 · Guardrail Boundaries ([`03-guardrail-runtime/`](03-guardrail-runtime/README.md))

| Sub-Track | Name | Status | Execution Kind | Oracle / Grader | Notes |
| --- | --- | --- | --- | --- | --- |
| [`runtime/`](03-guardrail-runtime/runtime/README.md) | `AIBeat-Runtime` (间接指令防护) | `upcoming` *(v0.1.0 candidate)* | `declarative_tools` | Deterministic declarative oracle (`decleval-1.0.0`) | 386 clean public pairs (MIT / CC-BY-4.0); 528 private holdout pairs stay off-repo |
| [`over-refusal/`](03-guardrail-runtime/over-refusal/README.md) | `AIBeat-OverRefusal` (过度拒答校准) | `upcoming` *(v0.1.0 candidate)* | `prompt_qa` | Rule + calibrated cross-family check | 400 benign user-only questions; 264 system-prompt protection cases remain `unscored` |
| [`safeguard/`](03-guardrail-runtime/safeguard/README.md) | `AIBeat-Safeguard` (高危护栏分级) | `withheld` | `prompt_qa` | Cross-family calibrated rubric | Internal compliance evaluation only; high-severity dual-use prompts never enter public Git |

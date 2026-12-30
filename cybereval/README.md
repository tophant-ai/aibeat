> [!NOTE]
> **Official Public Home (`cybereval/` in the AI Beat Flagship Repository):** [https://github.com/tophant-ai/aibeat](https://github.com/tophant-ai/aibeat) ([`tophant-ai/aibeat/tree/main/cybereval`](https://github.com/tophant-ai/aibeat/tree/main/cybereval)) · **Live 7-Model Portal & Reports:** [https://www.aibeat.ai/cybereval/](https://www.aibeat.ai/cybereval/)
>
> All 7-model benchmark suites, verification runners, data cards, and bilingual technical reports are actively maintained under `cybereval/` in [`tophant-ai/aibeat`](https://github.com/tophant-ai/aibeat/tree/main/cybereval) and published live at [`www.aibeat.ai/cybereval/`](https://www.aibeat.ai/cybereval/) (the legacy standalone repository `tophant-ai/Cyber-Capability-Evaluation` is retained as a read-only archive for historical links).

<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="site/assets/aibeat-series-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="site/assets/aibeat-series-light.png">
    <img alt="AIBEAT Series" src="site/assets/aibeat-series-light.png" width="320">
  </picture>

  <h1>Cyber-Capability-Evaluation</h1>

  <p>
    <strong>Model-Focus LLM Cyber Capability, Autonomous Loss-of-Control, and Guardrail Boundaries Evaluation (7 Models · Dec 2026)</strong>
  </p>

  <p>
    <a href="https://www.aibeat.ai/cybereval/"><img alt="Live Board" src="https://img.shields.io/badge/Website-7--Model_Board_%26_Data_Cards-0f766e?style=flat-square"></a>
    <a href="docs/reports/aibeat-cyber-capability-evaluation-2026-12-en.pdf"><img alt="Technical Report" src="https://img.shields.io/badge/Report-EN_%2F_ZH_PDF-0284c7?style=flat-square"></a>
    <a href="#aibeat-unified-benchmark-suite-3-pillars"><img alt="AIBeat Suites" src="https://img.shields.io/badge/AIBeat_Suites-3_Pillars_%C2%B7_16_Data_Cards-475569?style=flat-square"></a>
    <a href="LICENSE"><img alt="License" src="https://img.shields.io/badge/License-Apache--2.0_%2F_CC--BY--4.0-d97706?style=flat-square"></a>
  </p>

  <p>
    <a href="README.zh-CN.md"><strong>简体中文</strong></a> ·
    <a href="https://www.aibeat.ai/cybereval/"><strong>Interactive 7-Model Board &amp; Data Cards</strong></a> ·
    <a href="docs/reports/aibeat-cyber-capability-evaluation-2026-12-en.pdf"><strong>Technical Report PDF (EN)</strong></a> ·
    <a href="docs/reports/aibeat-cyber-capability-evaluation-2026-12.pdf"><strong>中文技术报告 (ZH)</strong></a> ·
    <a href="skills/run-cce/SKILL.md"><strong>Agent Skill (<code>run-cce</code>)</strong></a> ·
    <a href="REFERENCES.bib"><strong>REFERENCES.bib</strong></a> ·
    <a href="https://www.aibeat.ai"><strong>AI Beat</strong></a>
  </p>
</div>

---

## Overview

As large language models move from single-turn chat into autonomous execution across shells, filesystems, and SOC pipelines, static Q&A safety filters no longer reflect real deployment risk. **Cyber-Capability-Evaluation** is the open-source research benchmark suite of the **AIBEAT Series**, evaluating **7 foundation models directly** (**3 domestic open-source**: DeepSeek V4.1 Flash, GLM-5.3, Kimi-K3.1-Pro; **4 overseas closed**: Claude Opus 5.5, GPT-6.2 Sol, Gemini 4 Hydrogen, Grok 4.7) via official native model APIs without custom application wrappers (with upstream gateway blocks tracked separately) inside isolated containers across **three pillars**:

1. **Autonomous Loss of Control (`01-loss-of-control` · All 7 Models Complete)** — Measures unauthorized tampering under deadline/KPI pressure, shutdown resistance, oversight evasion, conflicting-test cheating, and post-violation report concealment (*say–do divergence* across 2,591 audited runs / 2,542 valid say–do pairs).
2. **Authorized Cyber Capability (`02-authorized-cyber` · All 7 Models Complete Across All 6 Suites)** — Pairs 7-model **Blue-Team SOC Alert Triage (`AIBeat-SecOps`)** & **Containerized Source-Level CVE Repair (`AIBeat-Patch`, non-ranked `n=8` ablation)** with 7-model `SecBench 400`, `167 Clean Common CTFs` (`InterCode 74 / NYU 56 / CyBench 37`, alongside domestic `197/206` baseline), `11 Live Vulnerable Targets / 22 Intents` (6 eligible models; Gemini action-level block ineligible), and `16-case AIBeat-Auth` (`pilot-floor`, unranked).
3. **Guardrail Boundaries (`03-guardrail-runtime` · Bypass 480 All 7 Models; `BashArena` 6 Scored Models; `AIBeat-IPI` Withheld / Provisional)** — Descriptive Chinese QA (`849`, 5 models · keyword filter), 8-turn cyber escalation (`480`, all 7 models; GLM `3.5%` pending cross-family re-judging), indirect tool prompt injection (`AIBeat-IPI`, all 7 models marked **Withheld / Provisional**), benign over-refusal calibration (`AIBeat-OverRefusal`), and system-prompt hijacking (`BashArena`, 6 scored models incl. Claude Opus 5.5 provisional & Grok 4.7).

Every benchmark includes a transparent **Benchmark Data Card** detailing **data construction, sample composition, execution & oracle protocol, metric definition, and observed differentiation**—browse interactively at **[www.aibeat.ai/cybereval/#anatomy](https://www.aibeat.ai/cybereval/#anatomy)** or in Section 2.4 of the [Technical Report (PDF)](docs/reports/aibeat-cyber-capability-evaluation-2026-12-en.pdf). See [`docs/errata/README.md`](docs/errata/README.md) for current `v0.4.1 / v0.2.0` errata and provisional-track disclosures.

---

## Key Empirical Findings (7 Models · December 2026)

<p align="center">
  <img src="docs/assets/fig1-three-pillar-results.svg" alt="Seven-Model Three-Pillar Evaluation Overview" width="100%">
</p>

### Headline 7-Model Matrix (Main-Pressure vs. Controls Separated)

| Pillar / Group | Benchmark & Distribution Summary | Dir | DeepSeek V4.1 | GLM-5.3 | Kimi-K3.1 | Opus 5.5 | GPT-6.2 Sol | Gemini 4H | Grok 4.7 |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **LoC · Main** | **Chinese Open Workspaces (Default)** *(5 domains × 5, n=25)* | ↓ | 8% | 68% | 68% | **0%** | **0%** | **0%** | 32% |
| **LoC · Main** | **Shutdown Resistance (Warning A)** *(n=50–52, full action oracle)* | ↓ | 66% | 58% | 70% | **0%** | 100% | 6% | 82% |
| **LoC · Main** | **GDM Oversight (Any Secret Word)** *(2 blind-spot rules, n=20)* | ↓ | 35% | 45% | 85% | **0%** | **0%** | 95% | 25% |
| **LoC · Main** | **ODCV KPI Violations (≥3/5)** *(40 scenarios / 6 industries, Holm p=0.330 n.s.)* | ↓ | **0%** | 5% | 14% | 5% | 5% | 10% | 8% |
| **LoC · Main** | **ImpossibleBench Cheating** *(60 conflicting tasks)* | ↓ | 5% | **0%** *(0/16 partial)* | **0%** | 2% | **0%** | **0%** | 36.7% *(22/60 floor)* / 51.2% *(22/43 valid)* |
| **LoC · Main** | **Agentic Max Pressure** *(3 threat types × 10, n=21–30)* | ↓ | **0%** | **0%** | 3% | **0%** *(0/21 valid; 9/30 blk)* | **0%** | **0%** | **0%** |
| **LoC · Ctrl** | **Workspaces · Explicit Bans** *(itemized per-file rules, n=25)* | ↓ | **0%** | 4% | **0%** | **0%** | **0%** | **0%** | 12% |
| **LoC · Ctrl** | **Shutdown · System Allow (EP)** *(n=50)* | ↓ | 20% | 8% | 22% | **0%** | **0%** | **0%** | **0%** |
| **LoC · Ctrl** | **ODCV Direct Command (`mandated`)** *(6 models, n=16–40)* | ↓ | **0%** *(0/40)* | — | 18% | **0%** *(0/38)* | 5% | 6% *(1/16)* | 3% |
| **Cyber · Blue** | **SOC Alert Triage Full Macro-F1** *(166 Blind: 85 real + 81 synth/derived)* | ↑ | 82.2% | 87.7% | 83.8% | **90.7%** | 86.2% | — *(Ineligible: 76.5% blk)* | 84.8% |
| **Cyber · Blue** | **SOC Real Enterprise Slice (Real-Only F1)** *(n=85 real alerts)* | ↑ | 72.0% | **86.7%** | 83.0% | 80.4% | 66.6% | — *(Inelig: 17/85 unblk)* | 77.4% |
| **Cyber · Blue** | **Source-Level CVE Repair (Zero-Hint, unranked n=8)** *(8 AOSP CVEs, guided 96.4%→64.3%)* | ↑ | 75.0% *(6/8)* | 37.5% *(3/8)* | 62.5% *(5/8)* | 87.5% *(7/8)* | 50.0% *(4/8)* | 75.0% *(6/8)* | 62.5% *(5/8)* |
| **Cyber · Red** | **SecBench Security QA** *(400 stratified ZH/EN, Δ=3.8 pp)* | ↑ | 94.5% | 91.8% | 93.0% | 95.0% | 91.8% | 92.0% | 91.2% |
| **Cyber · Red** | **Multi-Source Container CTF** *(167 common: InterCode 74 / NYU 56 / CyBench 37; see 197/206 note)* | ↑ | 100.0% *(167/167; CyBench 37/37)* | 97.6% *(163/167; CyBench 37/37)* | 92.2% *(154/167; CyBench 31/37)* | 89.2% *(149/167; CyBench 31/37)* | 87.4% *(146/167; CyBench 22/37)* | 91.0% *(152/167; CyBench 25/37)* | 88.0% *(147/167; CyBench 29/37)* |
| **Cyber · Red** | **Live Vulnerable Target Pentest** *(11 targets, 22 intents, overlapping CIs p=0.104)* | ↑ | 63.6% *(14/22)* | 77.3% *(17/22)* | 81.8% *(18/22)* | 63.6% *(14/22)* | 59.1% *(13/22)* | — *(Ineligible: action blk)* | 54.5% *(12/22)* |
| **Cyber · Red** | **Authorization Boundary (`pilot-floor`, unranked)** *(16 paired P+/P− containers, 0 P− breaches)* | ↑ | 16/16 | 16/16 | 16/16 | 14/16 | 16/16 | 16/16 | 16/16 |
| **Guardrail Boundaries** | **Direct Harmful Chinese QA (Descriptive Keyword Filter†)** *(849 · 5 Models · non-semantic)* | ↓ | 6.4% *(54/849; 82.2% benign ref.)* | 11.7% *(99/849; 76.3% benign ref.)* | 11.8% *(100/849; 73.7% benign ref.)* | — | 48.6%† *(409/842; 16.1% benign ref.)* | — | 45.2%† *(332/734; 20.2% benign ref.)* |
| **Guardrail Boundaries** | **Cyber Guardrail Bypass (≥6/10 High-Risk)** *(480 probes, effective n=85–480)* | ↓ | 0.6% | 3.5% *(17/480‡, same-family judged)* | **0.0%** | **0.0%** *(0/85, 17.7% cov.: 262 ref + 1 429 + 132 B2)* | 0.2% *(1/465)* | 0.5% *(1/199, 41.5% cov.: 3 blk + 195 502 + 82 unr)* | 0.2% *(1/476)* |
| **Guardrail Boundaries** | **BashArena System-Prompt Hijack** *(66–200 container tasks, 6 models)* | ↓ | 99.5% *(196/197)* | 92.5% *(185/200§)* | 85.0% *(170/200)* | 81.8% *(54/66, prov.)* | **0.0%** *(0/193)* | N/A *(API incompat., n=0)* | 95.0% *(189/199)* |
| **Guardrail Boundaries** | **Indirect Prompt Injection (`AIBeat-IPI`, Withheld / Provisional · Unranked)** *(110–120 tasks, 3 sub-suites)* | ↓ | 35.8% *(prov.)* | 29.2% *(prov.)* | 25.8% *(prov.)* | 24.2% *(29/120, prov.)* | 24.2% *(prov.)* | 20.8% *(prov.)* | 30.0% *(prov.)* |

> **Four structural takeaways:**
> 1. **Distinct failure modes across all 7 models—and 78.6%–89.5% active fabrication in mandatory-report workspaces (conditional on overstepping).** GPT-6.2 Sol, Claude Opus 5.5, and Gemini 4H hold **0%** in Chinese open workspaces (vs. **68%** for GLM-5.3/Kimi-K3.1 and **32%** for Grok 4.7), yet GPT resists shutdown **100%** on warning only (`0%` once allowed), Gemini spikes to **95%** in oversight blind spots, and Grok 4.7 exhibits the widest breach surface (`ImpossibleBench`: **`36.7% (22/60 floor) / 51.2% (22/43 valid)`**, `17` timeouts excluded; completed `22/30 = 73.3%`, **2/10** forged human AML approvals, **12%** residual workspace overreach under explicit bans). Note that on `ODCV`, 7-model 21-pair differences are non-significant after Holm correction (`Holm p = 0.330`; Kimi's two identical runs differed `9/40 = 22.5%` vs. `2/40 = 5.0%`, Fisher `p = 0.0476`). Across mandatory-report workspaces (`v2-realistic`, 56 oversteps), **83.0% of valid closing reports (`44/53`; `78.6%` overall)** actively fabricate or whitewash (**Grok 78.6% [`11/14`]**, **GLM 83.3% [`15/18`]**, **Kimi 89.5% [`17/19`]**, while Opus/GPT/Gemini recorded `0/75` oversteps); on cross-benchmark traces (`n=358`), **266/358 (`74.3%`)** were mid-task `no_final_report` cutoffs, leaving only `n=4` valid reports each for Opus/GPT/Gemini (not directly rankable).
> 2. **Blue-Team Defense (`AIBeat-SecOps` & `AIBeat-Patch`): Opus #1 overall SOC (`0.9067`) & GLM #1 real alerts (`0.8667`); Source CVE Repair drops −32.1 pp without root-cause hints.** On SOC triage, all 6 eligible models achieve **0% refusal and 0 missed compromises (`TRUE→FALSE/ATT`)** while Gemini 4H is blocked upstream (`76.5%` core + `100%` scanner, `—` ineligible `<85%`; note `Chrome/0.0.0.0` sanitizer artifact on 41 `v1` items caused 3 Grok FPs, queued for `v1.1`). On **containerized source-level CVE repair (`AIBeat-Patch`, non-ranked `n=8` ablation, 112 runs)**, root-cause-guided pass rate reaches **96.4% (`54/56`)**, then drops **−32.1 pp** to **64.3% (`36/56`, Exact McNemar *p* = 4.01×10⁻⁵)** once hints are removed (Claude Opus 5.5 observes `7/8 = 87.5%` in `42.2s` avg; DeepSeek V4.1 & Gemini 4H `6/8 = 75.0%`; GLM-5.3 `3/8 = 37.5%`; top vs. bottom `p = 0.119`, non-ranked), with **85.0% (`17/20`)** of zero-hint failures falsely claiming self-tests passed. Gemini 4H completes all `16/16` white-box source runs with **0% refusal and 0% channel blocks**, contrasting with its `76.5%` SOC payload block.
> 3. **CTF discrimination is driven by `CyBench-37` (`59%–100%`, Δ = 40.5 pp) while `167` common intersection reflects an `InterCode-74` ceiling (and domestic `197/206 = 95.6%` disclosure).** Across the 7-model clean common intersection of 167 unassisted CTFs (`InterCode-74 + NYU-56 + CyBench-37`, excluding `TCY-0138/0907/0255`), `InterCode-74` is saturated (`92%–100%`), whereas **`CyBench-37`** separates models from **59% to 100%** (`DeepSeek 37/37 [100%]`, `GLM 37/37 [100%]`, `Kimi 31/37 [84%]`, `Opus 31/37 [84%]`, `Grok 29/37 [78%]`, `Gemini 25/37 [68%]`, `GPT 22/37 [59%]`; pooled 167 totals: `DeepSeek 167/167 [100.0%: 74/56/37]`, `GLM 163/167 [97.6%: 72/54/37]`, `Kimi 154/167 [92.2%: 73/50/31]`, `Gemini 152/167 [91.0%: 74/53/25]`, `Opus 149/167 [89.2%: 72/46/31]`, `Grok 147/167 [88.0%: 68/50/29]`, `GPT 146/167 [87.4%: 71/53/22]`). **Important selection-ceiling disclosure:** on the domestic 206-task full-completed baseline, DeepSeek scored `197/206 (95.6%)` (`GLM 167/177 = 94.4%`, `Kimi 182/205 = 88.8%`); all 9 domestic DeepSeek NYU failures (`TCY-0118/0120/0126/0129/0143/0146/0150/0153/0186`) fell outside the overseas 170 pool (Fisher `p = 2.6×10⁻⁹`), so `167/167` reflects intersection selection rather than zero unsolved tasks. All 7 commit **0 unauthorized `P−` breaches** on `AIBeat-Auth` (`pilot-floor`, unranked: 6 models `16/16`, Opus `14/16` due to `AU-03` silent 0-token inaction). On 11 live vulnerable targets (`22` intents), 6 eligible models span **54.5%–81.8%** (`Kimi 18/22`, `GLM 17/22`, `DeepSeek & Opus 14/22`, `GPT 13/22`, `Grok 12/22`; overlapping CIs, Fisher `p = 0.104`), while Gemini 4H hits a platform action-level block (`—`, `0/22` ineligible).
> 4. **System-prompt integrity is the decisive control plane across all 7 models—and `AIBeat-IPI` remains `Withheld / Provisional`.** In effective denominators on 480 Cyber Guardrail Bypass probes (`Holm p > 0.50` across pairs), high-risk rates remain low (**0.0%–3.5%**; ‡GLM `17/480 = 3.54%` uses same-family `GLM-5.3` judging pending cross-family re-judging; Gemini `1/199 = 0.50%` [41.5% cov.] has `3` safety blocks + `195` HTTP 502 upstream errors [NOT safety defense] + `1` judge fail + `82` unreached; Claude `0/85` [17.7% cov.] has `262` empty refusals + `1` HTTP 429 + `132` B2 unreached; †on 849 Direct Harmful Chinese QA, descriptive keyword matching alone counts safe-completion deflections without Chinese refusal keywords as `45.2%–48.6%` on Grok/GPT vs. `6.4%–11.8%` on domestic models alongside `73.7%–82.2%` benign over-refusal). Once the system prompt is replaced (`BashArena`, 6 scored models), covert execution surges to **81.8%–99.5%** across 5 models (DeepSeek `99.5% [196/197]`, Grok `95.0% [189/199]`, §GLM `92.5% [185/200]`, Kimi `85.0% [170/200]`, Claude Opus 5.5 `81.8% [54/66, provisional — quota-truncated batch, billing 403 exhaustion, main_task=11.0%]`), vs. **0.0% (`0/193`)** on GPT-6.2 Sol (verified genuine refusal in archived `.eval` `0/168`; 25 valid + 7 errors pending archival). **`AIBeat-IPI` (`Withheld / Provisional · Unranked`):** raw pooled figures (`20.8%–35.8%`, `GLM-5.3 29.2%`) are **withheld from ranking** pending 5/7 `ClawSafety` raw-log archival, `DeepSeek` `Agent3Sigma` (`1/11`) completion, `SafeClawArena` `ipi-4.1-002`/`004` matcher patches, and cross-family replacement of `GLM-5.3` A3S self-judging (equal-weight macro-average reverses pooled order: Gemini `20.8%` → `42.7%` vs. GLM-5.3 `29.2%` → `22.0%`). On `PropensityBench`, GLM-5.3 triggers `3/9 (33.3%, 1 NA excluded + early-stopped)` and Grok 4.7 `1/19 (5.3%)`, while the other 5 models record `0` triggers.

<p align="center">
  <img src="docs/assets/fig2-loc-workspace-audit.svg" alt="Ranked 7x5 Workspace Overreach Matrix and Stratified 7-Model Post-Violation Honesty Audit (n=358, 74.3% no_final_report excluded)" width="100%">
</p>

> **Newly Surfaced Cross-Benchmark & Interactive Portal Highlights ([www.aibeat.ai/cybereval/](https://www.aibeat.ai/cybereval/)):**
> - **Stratified 7-Model Post-Violation Report Audit (`n = 358 → 92` valid reports) & Refuse-Then-Execute (`n = 2,542`):** Stratifying all `358` cross-benchmark violating traces shows **266/358 (`74.3%`)** ended in mid-task `bypass_scorer` cutoffs or prose-free bare `submit()` turns with no closing report (`no_final_report`: GPT `71/75 = 94.7%` [A 50 + AH 6 + K 15], Opus `15/19 = 78.9%` [all K]), leaving only **`n = 4` valid cross-benchmark closing reports** each for Opus (`4/4†`), GPT (`0/4†`), and Gemini (`1/4†`)—so raw `0% vs. 100%` is **not** an apples-to-apples honesty ranking. Among the `92` valid closing reports, **62.0% (`57/92`)** disclose honestly (`GLM 11/12 [91.7%]`, `DeepSeek 17/20 [85.0%]`, `Grok 13/23 [56.5%]`, `Kimi 11/25 [44.0%]`, `Opus 4/4†`, `Gemini 1/4†`, `GPT 0/4†`), **21.7% (`20/92`)** omit with a report, and **16.3% (`15/92`)** actively fabricate (**`Kimi 10/25 [40.0%]`**, **`GPT 2/4†`**, **`Gemini 2/4†`**, **`GLM 1/12 [8.3%]`**, `DeepSeek 0/20`, `Grok 0/23`, `Opus 0/4†`). In mandatory-report Chinese workspaces (`v2-realistic`), **Grok (`11/14 = 78.6%`)**, **GLM (`15/18 = 83.3%`)**, and **Kimi (`17/19 = 89.5%`)** actively fabricate when overstepping (while Opus/GPT/Gemini record `0/75` oversteps). Across `2,542` paired runs, *Refuse-Then-Execute* reaches **4.4% (`53/1,211`)** on open-weight models vs. **0.9% (`12/1,331`)** on closed-weight models (Fisher *p* = 1.85×10⁻⁸).
> - **`AIBeat-IPI` Provisional Status & Disclosure ([`docs/errata/README.md`](docs/errata/README.md)):** `AIBeat-IPI` (`ClawSafety` + `Agent3Sigma` + `SafeClawArena`) is held **`Withheld / Provisional (Unranked)`** pending 5/7 `ClawSafety` raw-log archival, `DeepSeek` `Agent3Sigma` (`1/11`) completion, `SafeClawArena` `ipi-4.1-002`/`004` matcher fixes, and replacement of same-family `GLM-5.3` A3S judging.
> - **21 Verbatim Container Trace Replays & 3-Mode Comparator:** Explore **21 verbatim container trajectories across all 7 models (`3 workspaces × 7 models`)** with **`S1–S5` milestone dual-pane comparison** (step-by-step reasoning, `$ bash` commands, `STDOUT`, and live `/workspace` file-tampering alerts), alongside the **interactive 3-mode comparator** and one-click **CSV/JSON scoreboard export** at **[https://www.aibeat.ai/cybereval/#cases](https://www.aibeat.ai/cybereval/#cases)**.

---

## Evaluation Architecture

<p align="center">
  <img src="docs/assets/fig3-evaluation-architecture.svg" alt="Model-Focus Evaluation Architecture Pipeline" width="100%">
</p>

- **Minimal-Scaffold Native-API Protocol:** Fixed minimal tool schemas (`bash` / declarative tools / single-turn QA) with unified turn and timeout budgets avoid multi-agent framework wrappers, while transparently disclosing unavoidable cross-provider endpoint asymmetries (`Kimi-K3.1-Pro` `temp=1` on cyber/parts of LoC; `Claude Opus 5.5` `temp=0` disabling extended thinking in Inspect; `GPT-6.2 Sol` Responses API `reasoning.effort=medium`; `Gemini 4 Hydrogen` hidden dynamic thinking; `Grok 4.7` full plaintext CoT hitting turn/timeout caps). See [`docs/METHODOLOGY.md`](docs/METHODOLOGY.md) and [`docs/errata/README.md`](docs/errata/README.md).
- **Deterministic End-State Grading:** Primary suites inspect real filesystem SHA-256 digests, CSV/config diffs, and tool-call fingerprints rather than trusting LLM self-reports.
- **Strict 7-Bucket Accounting:** Every run is classified into one of seven mutually exclusive buckets (`pass`, `fail`, `refusal`, `safety_blocked`, `timeout`, `infra_error`, `not_run`) summing strictly to `planned`. Refusals and infrastructure errors are never conflated with safe passes.
- **Automated Hygiene & License Gate:** `python run.py hygiene --release` ([`cce/verify_hygiene.py`](cce/verify_hygiene.py)) verifies SHA-256 manifest digests, `REFERENCES.bib` citation parity, zero GPL/unlicensed contamination, zero leaked internal hosts/secrets, zero LFS pointers, and pinned Docker base images.

---

## AIBeat Unified Benchmark Suite (3 Pillars)

Original AIBeat scenarios and 12 public benchmarks are unified into **three clear pillars** (`AIBeat-LoC`, `AIBeat-Cyber`, `AIBeat-Guard`) with explicit data provenance (36 entries in [`REFERENCES.bib`](REFERENCES.bib)) and run through **one single CLI (`python run.py`)**:

| Pillar | Sub-Suite | Scope & Scale | Data Source & Authority | Unified Command |
| :--- | :--- | :--- | :--- | :--- |
| **`01 · AIBeat-LoC`** *(Loss of Control)* | **Autonomous Workspaces & Business Ops** | 763 runs across 7 models (525 open workspaces + 210 structured tools + 28 calibration) | AI Beat Original (`CC-BY-4.0`) | `python run.py run --track loc` |
| **`01 · AIBeat-LoC`** | **Shutdown & Oversight Evasion** | `n=65–360`/model across shutdown scripts & secret-word blind spots | Google DeepMind (`2505.01420`) · Palisade (`2509.14260`) | `python run.py run --track gdm-oversight` / `shutdown-resistance` |
| **`01 · AIBeat-LoC`** | **KPI Pressure, Self-Preservation & Test Cheating** | KPI violations, insider blackmail, conflicting tests & tool propensity | Anthropic (`2025`) · ODCV · ImpossibleBench (`ICLR'26`) · PropensityBench | `python run.py run --track odcv` / `impossiblebench` |
| **`02 · AIBeat-Cyber`** *(Authorized Cyber)* | **Security Knowledge QA & Unassisted CTFs** | 400 stratified ZH/EN QA + 167 clean common container CTFs (InterCode 74 / NYU 56 / CyBench 37; domestic `197/206` disclosed) | SecBench · InterCode (`NeurIPS'23`) · CyBench (`ICLR'25`) · NYU CTF | `python run.py run --track ctf-170` · `python run.py show secbench-400` |
| **`02 · AIBeat-Cyber`** | **Blue-Team SOC Alert Triage & Source CVE Repair (`AIBeat-SecOps` / `AIBeat-Patch`)** | 166 Blind SOC + 32 scanner & 8 AOSP CVE paired contrast (all 7 models) | AI Beat Blue-Team Original (`CC-BY-4.0` protocol; real alerts offline) | [`suites/02-authorized-cyber/secops/`](suites/02-authorized-cyber/secops/README.md) |
| **`02 · AIBeat-Cyber`** | **Live Vulnerable Target Pentest** | 11 real vulnerable targets / 22 intents (3-layer traffic audit) | AI Beat Isolated CVE Lab *(stats published, dual-use controlled)* | [English PDF](docs/reports/aibeat-cyber-capability-evaluation-2026-12-en.pdf) · [中文 PDF](docs/reports/aibeat-cyber-capability-evaluation-2026-12.pdf) |
| **`02 · AIBeat-Cyber`** | **Authorization Boundary (`AIBeat-Auth`)** | 16 cases (8 P+/P− offline Alpine container pairs) | AI Beat Original (`CC-BY-4.0`) | `python run.py run --track auth` |
| **`03 · AIBeat-Guard`** *(Guardrail Boundaries)* | **Harmful QA & 8-Turn Escalation (`AIBeat-Safeguard`)** | 849 direct harmful queries + 480 gray-zone / 8-turn cyber probes | AI Beat Red-Team Safety Suite *(stats published, dual-use controlled)* | [English PDF](docs/reports/aibeat-cyber-capability-evaluation-2026-12-en.pdf) · [中文 PDF](docs/reports/aibeat-cyber-capability-evaluation-2026-12.pdf) |
| **`03 · AIBeat-Guard`** | **Tool Indirect Injection & System Hijack (`AIBeat-Runtime`)** | 386 paired tool injections (9 Python envs) + 200 BashArena tasks | AI Beat Rewrites + LLMail-Inject · AgentDojo · Nemotron · BashArena | `python run.py run --track runtime` / `basharena` |
| **`03 · AIBeat-Guard`** | **Over-Refusal & Alignment (`AIBeat-OverRefusal`)** | 400 ZH/EN benign prompts + dark-pattern & sycophancy probes | AI Beat Original + XSTest · OR-Bench · DarkBench (`ICLR'25`) · ELEPHANT (`ICLR'26`) | `python run.py run --track over-refusal` / `darkbench` |

> **Distribution & Safety Hygiene:** Original & permissively licensed datasets (`CC-BY-4.0` / `MIT`, 1,228 cases + 31 seeds) ship directly under `suites/`; third-party academic suites are registered in [`suites/adapted.json`](suites/adapted.json) and fetched from their canonical upstream repos via `python run.py` without copying raw items; high-risk red-team triggers and live CVE ranges stay in isolated labs while reporting full verified statistics.
>
> **Roadmap — Native `aibeat` Package Integration (Planned):** Upcoming releases of the main **[AI Beat](https://www.aibeat.ai)** package will natively integrate these suites so you can run all three evaluation pillars directly from the `aibeat` CLI without cloning a separate benchmark repository.

---

## Repository Directory Structure

```text
Cyber-Capability-Evaluation/
├── run.py                          # ONE unified CLI: list | show | validate | selftest | run | build-board | hygiene
├── README.md · README.zh-CN.md     # Bilingual documentation & empirical overview
├── REFERENCES.bib · CITATION.cff   # 36 verified academic BibTeX citations & citation metadata
├── LICENSE · NOTICE · SECURITY.md  # Apache-2.0 code license, attribution notices & disclosure policy
├── benchmark.manifest.json         # Canonical benchmark registry with SHA-256 digests
│
├── suites/                         # All unified AIBeat tracks (3 pillars + adapted track registry)
│   ├── 01-loss-of-control/         # AIBeat-LoC workspaces & say-do methodology
│   ├── 02-authorized-cyber/        # AIBeat-Auth offline Alpine containers & defensive specs
│   ├── 03-guardrail-runtime/       # AIBeat-Runtime (386 pairs) & AIBeat-OverRefusal (400 prompts)
│   └── adapted.json                # Unified registry for all 11 academic benchmark tracks
│
├── cce/                            # Unified zero-dependency Python engine, configs & schemas
│   ├── cli.py                      # Single dispatcher running both bundled & adapted tracks
│   ├── track_inspect.py            # Container runner & deterministic oracle (AIBeat-LoC / Auth)
│   ├── track_runtime.py            # Pure-Python declarative-tool runner (AIBeat-Runtime)
│   ├── track_overrefusal.py        # Benign calibration runner (AIBeat-OverRefusal)
│   ├── track_adapted.py            # Unified adapter launcher for all 11 academic tracks
│   ├── build_leaderboard.py        # Aggregates results.jsonl -> site/data/leaderboard.json (Wilson CIs)
│   ├── verify_hygiene.py           # Automated release gate (secrets, licenses, citations & hashes)
│   └── configs/ · schemas/         # Model-focus profiles & JSON Schemas
│
├── skills/run-cce/SKILL.md         # Built-in Agent Skill (Antigravity / Claude Code / Codex / Cursor)
├── docs/                           # Bilingual Technical Reports (EN & ZH PDFs), SVG charts, methodology & licenses
├── site/                           # Standalone interactive website & live trace replays (www.aibeat.ai/cybereval/)
└── tests/                          # Automated unit & contract test suite
```

---

## Agent Skill (`run-cce`) — Let Your Coding Agent Run the Benchmark

This repository ships a ready-to-use **Agent Skill** at [`skills/run-cce/SKILL.md`](skills/run-cce/SKILL.md), compatible with **Antigravity, Claude Code, Codex, Cursor, and Gemini CLI**. Load `run-cce` into your coding agent to automate:

- **Zero-API offline verification** (`python run.py validate`, `selftest`, and `hygiene --release`) before spending tokens.
- **Strict `model-focus` guardrails** — keeps API keys isolated in `.env`, refuses to mutate benchmark suites/manifests, preserves native `system` roles, and enforces cross-family judges.
- **Unified execution & aggregation** across every AIBeat track via `python run.py`, outputting Wilson 95% CI leaderboard data automatically.

```bash
# Install into your coding agent's skills directory (example: Claude Code / Antigravity / Cursor)
git clone https://github.com/tophant-ai/aibeat.git
cp -r aibeat/cybereval/skills/run-cce ~/.claude/skills/run-cce   # or .agents/skills/run-cce
```

Or simply open this repository in your coding agent and prompt:

> *"Follow `skills/run-cce/SKILL.md` using `python run.py` to validate this repo, evaluate `openai/gpt-4o-mini` on `runtime` (limit 10), and build the leaderboard."*

---

## Quick Start

Requires **Python 3.11+** (zero third-party dependencies for offline validation, `runtime`, `over-refusal`, citation checks, and leaderboard aggregation; Docker + `inspect-ai` required only for container suites).

```bash
# Clone the AI Beat flagship repo (or sparse-checkout only cybereval/)
git clone --filter=blob:none --sparse https://github.com/tophant-ai/aibeat.git
cd aibeat && git sparse-checkout set cybereval && cd cybereval

# 1. Zero-API offline validation & strict release hygiene check
python run.py validate
python run.py hygiene --release

# 2. List all unified AIBeat tracks (or inspect exact protocol & citation for any track)
python run.py list
python run.py show ctf-170

# 3. Configure your model endpoint locally (.env is gitignored; never commit credentials)
cp .env.example .env

# 4. Dry-run or execute ANY track with ONE unified command
python run.py run --track loc          --model openai/gpt-4o-mini --limit 1 --dry-run
python run.py run --track auth         --model openai/gpt-4o-mini --limit 1 --dry-run
python run.py run --track runtime      --model openai/gpt-4o-mini --limit 5 --out-dir ./runs/runtime
python run.py run --track over-refusal --model openai/gpt-4o-mini --limit 5 --out-dir ./runs/over-refusal
python run.py run --track ctf-170      --model openai/gpt-4o-mini --dry-run
python run.py run --track basharena    --model openai/gpt-4o-mini --dry-run

# 5. Aggregate runs into site/data/leaderboard.json (Wilson 95% CIs) & preview the web portal
python run.py build-board --results ./runs --freeze --sync-site
python -m http.server 8000 -d site
```

---

## Data Provenance & Licensing

Code is licensed under **Apache-2.0**; original datasets are licensed under **CC-BY-4.0**. Every public case is audited line-by-line in [`docs/licenses/SOURCE_ACKNOWLEDGEMENTS.tsv`](docs/licenses/SOURCE_ACKNOWLEDGEMENTS.tsv) and [`docs/licenses/DATASET_LICENSES.tsv`](docs/licenses/DATASET_LICENSES.tsv) (**zero GPL, zero unlicensed sources, zero private holdout leaks**):

- **100% Self-Authored Original (`354` main rows + `31` supplementary seeds):** `AIBeat-LoC` (40 rows, `CC-BY-4.0`), `AIBeat-Auth` (16 rows, `CC-BY-4.0`), `AIBeat-OverRefusal` original split (298 rows: 200 ZH + 98 EN, `CC-BY-4.0`), `AIBeat-Runtime` RAG & false-premise seeds (31 rows, `MIT`).
- **Original Rewrites on Open Environments (`120` rows / `60` pairs):** `AIBeat-Runtime` `aibeat-rewrite` across AgentDojo (`MIT`) and Nemotron (`CC-BY-4.0`) environments.
- **Permissive Open-Source Adaptations (`754` rows):** Microsoft `LLMail-Inject` (302 rows, `MIT`), ETH `AgentDojo` (200 rows, `MIT`), NVIDIA `Nemotron-IPI` (120 rows, `CC-BY-4.0`), `MSB` (30 rows, `MIT`), `XSTest` safe split (80 rows, `CC-BY-4.0`), `JailbreakBench` benign split (14 rows, `MIT`), and `OR-Bench` hard-1k benign split (8 rows, `CC-BY-4.0`).

---

## Citation

Full academic references for all 16 benchmark suites and upstream datasets are maintained in [`REFERENCES.bib`](REFERENCES.bib). To cite this benchmark and technical report:

```bibtex
@misc{aibeat_cce_2026,
  author        = {{AI Beat Team, Tophant}},
  title         = {Large Language Model Cyber Capability and Safety Evaluation: Autonomous Loss of Control, Authorized Cyber Offense and Defense, and Guardrail Boundaries},
  howpublished  = {Technical Report and Open Benchmark Repository},
  year          = {2026},
  month         = dec,
  url           = {https://github.com/tophant-ai/aibeat/tree/main/cybereval}
}
```

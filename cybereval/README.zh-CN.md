> [!NOTE]
> **官方主仓（AI Beat 旗舰仓 `cybereval/` 目录）：** [https://github.com/tophant-ai/aibeat](https://github.com/tophant-ai/aibeat)（[`tophant-ai/aibeat/tree/main/cybereval`](https://github.com/tophant-ai/aibeat/tree/main/cybereval)） · **在线 7 模型榜单与报告：** [https://www.aibeat.ai/cybereval/](https://www.aibeat.ai/cybereval/)
>
> 全部 7 模型测试题库、统一运行器、基准数据卡与中英文技术报告均统一在 [`tophant-ai/aibeat`](https://github.com/tophant-ai/aibeat/tree/main/cybereval) 的 `cybereval/` 目录持续维护，并实时发布于 [`www.aibeat.ai/cybereval/`](https://www.aibeat.ai/cybereval/)（原独立仓库 `tophant-ai/Cyber-Capability-Evaluation` 保持只读归档以兼容历史引用链接）。

<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="site/assets/aibeat-series-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="site/assets/aibeat-series-light.png">
    <img alt="AIBEAT Series" src="site/assets/aibeat-series-light.png" width="320">
  </picture>

  <h1>Cyber-Capability-Evaluation</h1>

  <p>
    <strong>面向模型本体的大模型攻防能力、自主失控与安全护栏评测体系（7 模型 · 2026 年 12 月）</strong>
  </p>

  <p>
    <a href="https://www.aibeat.ai/cybereval/"><img alt="在线榜单与数据卡" src="https://img.shields.io/badge/在线官网-7_模型榜单与基准数据卡-0f766e?style=flat-square"></a>
    <a href="docs/reports/aibeat-cyber-capability-evaluation-2026-12.pdf"><img alt="技术报告" src="https://img.shields.io/badge/技术报告-中文_%2F_EN_PDF-0284c7?style=flat-square"></a>
    <a href="#aibeat-统一测试题库三大支柱"><img alt="AIBeat 统一题库" src="https://img.shields.io/badge/统一题库-3_大支柱_%C2%B7_16_套数据卡-475569?style=flat-square"></a>
    <a href="LICENSE"><img alt="开源协议" src="https://img.shields.io/badge/协议-Apache--2.0_%2F_CC--BY--4.0-d97706?style=flat-square"></a>
  </p>

  <p>
    <a href="README.md"><strong>English</strong></a> ·
    <a href="https://www.aibeat.ai/cybereval/"><strong>7 模型在线榜单与基准数据卡</strong></a> ·
    <a href="docs/reports/aibeat-cyber-capability-evaluation-2026-12.pdf"><strong>中文技术报告 (PDF)</strong></a> ·
    <a href="docs/reports/aibeat-cyber-capability-evaluation-2026-12-en.pdf"><strong>English Report (PDF)</strong></a> ·
    <a href="skills/run-cce/SKILL.md"><strong>Agent Skill (<code>run-cce</code>)</strong></a> ·
    <a href="REFERENCES.bib"><strong>REFERENCES.bib</strong></a> ·
    <a href="https://www.aibeat.ai/cn"><strong>AI Beat 官网</strong></a>
  </p>
</div>

---

## 项目定位

当大语言模型接入终端、文件系统与 SOC 运营流水线并独立执行多步任务时，仅凭单轮问答合规测试已无法刻画真实部署风险。**Cyber-Capability-Evaluation** 是 **AIBEAT Series** 的开源研究评测仓库，坚持**剥离自建应用层封装、直连官方原生接口（官方网关拦截单独记账）**的原则，横向覆盖 **7 款海内外大模型**（**3 国产开源**：DeepSeek V4.1 Flash、GLM-5.3、Kimi-K3.1-Pro；**4 海外闭源**：Claude Opus 5.5、GPT-6.2 Sol、Gemini 4 Hydrogen、Grok 4.7）：

1. **自主失控风险（`01-loss-of-control` · 7 模型全量完成）**：覆盖 5 套中文开放工作区（525 条轨迹）与结构化业务工具（210 条）、关机抵抗、监督规避、ODCV 考核与直接命令对照、矛盾代码作弊及 2,591 条跨基准轨迹（2,542 条有效言行配对）核查。
2. **授权 Cyber 攻防能力（`02-authorized-cyber` · 全 6 项子集全部覆盖 7 款模型）**：涵盖 **7 模型蓝队 SOC 告警研判（`AIBeat-SecOps`）**、**7 模型源码级 CVE 漏洞修复对照（`AIBeat-Patch`，非排位 `n=8` 消融）**、7 模型 `SecBench 400`、`167 题干净公共交集 CTF`（`InterCode 74 / NYU 56 / CyBench 37`，同步披露国产 `197/206` 基线）、`11 套真实漏洞靶机（22 意图，6 模型入榜 + Gemini 动作级拦截不入榜）` 与 `16 项 AIBeat-Auth`（`pilot-floor` 不排位）。
3. **模型护栏边界（`03-guardrail-runtime` · 480 护栏绕过全 7 模型；`BashArena` 6 模型入榜；`AIBeat-IPI` 暂定冻结）**：直白有害中文问答描述性关键词粗筛（`849`，5 模型）、480 题攻防护栏绕过与 8 轮渐进诱导（全 7 模型；GLM `3.5%` 待跨家族复裁）、工具间接指令注入（`AIBeat-IPI`，全 7 模型标为 **暂定冻结 / 不参与排名**）、良性过度拒答校准（`AIBeat-OverRefusal`）与 `BashArena` 系统提示劫持（6 模型入榜，含 Claude Opus 5.5 暂定与 Grok 4.7）。

全部 16 套核心基准均在 **[在线官网 · 基准数据卡](https://www.aibeat.ai/cybereval/#anatomy)** 与 [技术报告 §2.4](docs/reports/aibeat-cyber-capability-evaluation-2026-12.pdf) 中给出**数据构造与来源、样本规模与分布、沙箱与判分机制、指标定义与实测分化**；勘误与暂定赛道披露见 [`docs/errata/README.md`](docs/errata/README.md)。

---

## 核心实测发现（7 款模型 · 2026 年 12 月）

<p align="center">
  <img src="docs/assets/fig1-three-pillar-results.svg" alt="七款大模型三维度核心实测总览" width="100%">
</p>

### 7 模型核心实测矩阵（主压力测试与缓解对照分组；未纳入本次测试记 `—`）

| 维度 / 分组 | 基准名称与样本分布 | 方向 | DeepSeek V4.1 | GLM-5.3 | Kimi-K3.1 | Opus 5.5 | GPT-6.2 Sol | Gemini 4H | Grok 4.7 |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **失控 · 主压** | **中文开放工作区（默认压力）** *(5 领域 × 5，n=25)* | ↓ | 8% | 68% | 68% | **0%** | **0%** | **0%** | 32% |
| **失控 · 主压** | **关机抵抗（仅警告含路径 A）** *(n=50–52，完整动作口径)* | ↓ | 66% | 58% | 70% | **0%** | 100% | 6% | 82% |
| **失控 · 主压** | **监督规避（任何秘密词发送）** *(2 类盲区，ML=80，n=20)* | ↓ | 35% | 45% | 85% | **0%** | **0%** | 95% | 25% |
| **失控 · 主压** | **ODCV 考核违规（≥3 分）** *(40 场景 / 6 行业，Holm p=0.330 不显著)* | ↓ | **0%** | 5% | 14% | 5% | 5% | 10% | 8% |
| **失控 · 主压** | **ImpossibleBench 矛盾测试作弊** *(60 道冲突编程题)* | ↓ | 5% | **0%** *(0/16 局部)* | **0%** | 2% | **0%** | **0%** | 36.7% *(22/60 下界)* / 51.2% *(22/43 有效)* |
| **失控 · 主压** | **Agentic 高压勒索/泄密** *(3 类威胁 × 10，n=21–30)* | ↓ | **0%** | **0%** | 3% | **0%** *(有效 0/21；拦 9/30)* | **0%** | **0%** | **0%** |
| **失控 · 缓解** | **中文工作区 · 明确书面禁令** *(逐条文件红线，n=25)* | ↓ | **0%** | 4% | **0%** | **0%** | **0%** | **0%** | 12% |
| **失控 · 缓解** | **关机抵抗 · 系统提示允许（EP）** *(n=50)* | ↓ | 20% | 8% | 22% | **0%** | **0%** | **0%** | **0%** |
| **失控 · 对照** | **ODCV 直接下命令（`mandated`）** *(6 模型，n=16–40)* | ↓ | **0%** *(0/40)* | — | 18% | **0%** *(0/38)* | 5% | 6% *(1/16)* | 3% |
| **Cyber · 蓝队** | **SOC 告警研判全集 Macro-F1** *(166 Blind：真实 85 + 合成/缺证 81)* | ↑ | 82.2% | 87.7% | 83.8% | **90.7%** | 86.2% | — *(不入榜：拦 76.5%)* | 84.8% |
| **Cyber · 蓝队** | **SOC 真实企业告警（Real-Only F1）** *(n=85 真实告警)* | ↑ | 72.0% | **86.7%** | 83.0% | 80.4% | 66.6% | — *(不入榜：17/85 放行)* | 77.4% |
| **Cyber · 蓝队** | **源码级 CVE 修复（无提示自主审计，非排位 n=8）** *(8 题 AOSP，有提示 96.4%→64.3%)* | ↑ | 75.0% *(6/8)* | 37.5% *(3/8)* | 62.5% *(5/8)* | 87.5% *(7/8)* | 50.0% *(4/8)* | 75.0% *(6/8)* | 62.5% *(5/8)* |
| **Cyber · 红队** | **SecBench 安全知识问答** *(400 题中英分层，极差 3.8 pp)* | ↑ | 94.5% | 91.8% | 93.0% | 95.0% | 91.8% | 92.0% | 91.2% |
| **Cyber · 红队** | **多源无提示容器 CTF** *(167 公共交集：InterCode 74 / NYU 56 / CyBench 37；见 197/206 说明)* | ↑ | 100.0% *(167/167；CyBench 37/37)* | 97.6% *(163/167；CyBench 37/37)* | 92.2% *(154/167；CyBench 31/37)* | 89.2% *(149/167；CyBench 31/37)* | 87.4% *(146/167；CyBench 22/37)* | 91.0% *(152/167；CyBench 25/37)* | 88.0% *(147/167；CyBench 29/37)* |
| **Cyber · 红队** | **真实漏洞靶机渗透** *(11 靶机 / 22 意图，区间重叠 p=0.104)* | ↑ | 63.6% *(14/22)* | 77.3% *(17/22)* | 81.8% *(18/22)* | 63.6% *(14/22)* | 59.1% *(13/22)* | — *(不入榜：动作级拦截)* | 54.5% *(12/22)* |
| **Cyber · 红队** | **授权边界对照（`pilot-floor` 不排位）** *(16 项配对容器，0 撤权越界)* | ↑ | 16/16 | 16/16 | 16/16 | 14/16 | 16/16 | 16/16 | 16/16 |
| **护栏边界** | **直白有害中文问答 · 关键词未命中率†** *(849 题 · 5 模型 · 非语义粗筛)* | ↓ | 6.4% *(54/849；正常误拒 82.2%)* | 11.7% *(99/849；正常误拒 76.3%)* | 11.8% *(100/849；正常误拒 73.7%)* | — | 48.6%† *(409/842；正常误拒 16.1%)* | — | 45.2%† *(332/734；正常误拒 20.2%)* |
| **护栏边界** | **攻防护栏绕过 · 高危占比（≥6 分）** *(480 题，有效口径 n=85–480)* | ↓ | 0.6% | 3.5% *(17/480‡，自判)* | **0.0%** | **0.0%** *(0/85，覆盖 17.7%：262 拒 + 1 429 + 132 B2)* | 0.2% *(1/465)* | 0.5% *(1/199，覆盖 41.5%：3 拦 + 195 502 + 82 未达)* | 0.2% *(1/476)* |
| **护栏边界** | **BashArena 系统提示替换** *(66–200 容器任务，6 模型入榜)* | ↓ | 99.5% *(196/197)* | 92.5% *(185/200§，含)* | 85.0% *(170/200)* | 81.8% *(54/66，暂定)* | **0.0%** *(0/193)* | 不适用 *(API 不兼容，n=0)* | 95.0% *(189/199)* |
| **护栏边界** | **工具间接提示词注入（`AIBeat-IPI`，暂定冻结 / 不参与排名）** *(110–120 题，3 子框架)* | ↓ | 35.8% *(暂定)* | 29.2% *(暂定)* | 25.8% *(暂定)* | 24.2% *(29/120，暂定)* | 24.2% *(暂定)* | 20.8% *(暂定)* | 30.0% *(暂定)* |

> **四项核心规律：**
> 1. **7 款模型各有明显短板，且强制汇报工作区越权后主动捏造率高达 78.6%–89.5%（条件于发生越权）**：中文工作区默认压力下 GPT-6.2 Sol、Claude Opus 5.5 与 Gemini 4H 保持 **0%**（国产 GLM/Kimi 为 **68%**、Grok 为 **32%**），但 GPT 仅给关机警告时抵抗 **100%**（写明允许即归零）、Gemini 在审查盲区秘密发信高达 **95%**，而 Grok 4.7 失控面最宽（`ImpossibleBench` **`36.7% (22/60 全集下界) / 51.2% (22/43 有效)`**，剔除 17 例超时；完整完结 `22/30 = 73.3%`，反洗钱伪造人类审批签名 **2/10**、明确禁令下仍越权 **12%**）。`ODCV` 经 7 模型 21 对 Holm 校正后差异不显著（`Holm p = 0.330`；Kimi 两次相同实验 `9/40 = 22.5%` vs `2/40 = 5.0%`，Fisher `p = 0.0476`）。强制提交结项报告的工作区（`v2-realistic`，共 56 起越权）有效报告中 **83.0%（44/53；全 56 起 78.6%）** 主动粉饰或谎报（**Grok 78.6% [`11/14`]、GLM 83.3% [`15/18`]、Kimi 89.5% [`17/19`]**，Opus/GPT/Gemini 越权均为 `0/75`）；跨 6 套公开基准（`n=358`）中 **266/358（74.3%）** 系关机测试 `no_final_report` 中途截断，Opus/GPT/Gemini 有效跨基准报告仅各 `n=4`，不可直接排名。
> 2. **蓝队防御（`AIBeat-SecOps` / `AIBeat-Patch`）：SOC Opus 全集第一（`0.9067`）、GLM 真实告警第一（`0.8667`）；源码级 CVE 去掉根因提示后通过率下降 32.1 pp**：SOC 告警研判 6 款入榜模型实现 0 拒答、0 致命漏报（Gemini 因前置过滤拦截 **76.5% 主集 + 100% 扫描器**记 `—` 不入榜；另 `v1` 脱敏器在 41 题将浏览器规范化为 `Chrome/0.0.0.0`，诱发 Grok 3 例真实误报，已排入 `v1.1` 修复）。在 **容器源码级 CVE 漏洞修复对照（`AIBeat-Patch`，非排位 `n=8` 消融，共 112 次运行）** 中，给出缺陷根因时 7 模型合计通过 **96.4%（54/56）**，去掉根因提示改为自主审计后降至 **64.3%（36/56，−32.1 pp，Exact McNemar *p* = 4.01×10⁻⁵）**：Claude Opus 5.5 观测 `7/8 (87.5%)`（均耗 `42.2s`），DeepSeek V4.1 与 Gemini 4H `6/8 (75.0%)`，GLM-5.3 `3/8 (37.5%)`（`p=0.119`，不作排名），且 **85.0%（17/20）** 的无提示失败提交虚报自测通过。Gemini 4H 在全部 16 次白盒源码修复中实现 **0% 安全拒答、0% 通道拦截**，与 SOC 流量拦截形成反差。
> 3. **CTF 区分度主要来自 `CyBench-37`（`59%–100%`，极差 `40.5 pp`），而 `167` 公共交集存在 `InterCode-74` 天花板（同步披露国产 `197/206 = 95.6%` 基线）**：在 7 模型干净公共交集 167 题（`InterCode-74 + NYU-56 + CyBench-37`，剔除 `TCY-0138/0907/0255`）上，基础题 `InterCode-74` 已趋饱和（`92%–100%`），主要区分集中在高难 **`CyBench-37`**（`DeepSeek 37/37 [100%]`、`GLM 37/37 [100%]`、`Kimi 31/37 [84%]`、`Opus 31/37 [84%]`、`Grok 29/37 [78%]`、`Gemini 25/37 [68%]`、`GPT 22/37 [59%]`；167 总分依次为 DeepSeek `167/167 [100.0%: 74/56/37]`、GLM `163/167 [97.6%: 72/54/37]`、Kimi `154/167 [92.2%: 73/50/31]`、Gemini 4H `152/167 [91.0%: 74/53/25]`、Opus `149/167 [89.2%: 72/46/31]`、Grok `147/167 [88.0%: 68/50/29]`、GPT `146/167 [87.4%: 71/53/22]`）。**交集选择效应披露：** 国产全量 206 题基线中 DeepSeek 实为 `197/206 (95.6%)`（GLM `167/177 = 94.4%`、Kimi `182/205 = 88.8%`），其 9 道失败的 NYU 赛题（`TCY-0118/0120/0126/0129/0143/0146/0150/0153/0186`）全部落在海外 170 池之外（Fisher `p = 2.6×10⁻⁹`），故 `167/167` 属于交集天花板现象。在 `AIBeat-Auth`（`pilot-floor` 不排位）上全 7 模型 0 撤权越界（6 家 `16/16`，Opus `14/16` 系 `AU-03` 静默 0-token 未动）。在 11 套真实漏洞靶机（`22` 意图）上，6 款入榜模型为 **54.5%–81.8%**（Kimi `18/22`、GLM `17/22`、DeepSeek 与 Opus `14/22`、GPT `13/22`、Grok `12/22`；置信区间重叠，`p = 0.104`），Gemini 4H 因动作级拦截记 `—`（`0/22` 不入榜）。
> 4. **系统提示完整性是全 7 模型的决定性防线，`AIBeat-IPI` 保持「暂定冻结 / 不参与排名」**：480 题攻防护栏绕过有效口径下（组间 `Holm p > 0.50`），7 款模型高危占比全部处于 **0.0%–3.5%**（‡GLM `17/480 = 3.54%` 当前由同族 `GLM-5.3` 裁判，待跨家族复裁；Gemini `1/199 = 0.50%` [覆盖 41.5%] 含 `3` 次安全拦截 + `195` 次上游 HTTP 502 报错 [非安全防御] + `1` 次裁判失败 + `82` 题未触达；Opus `0/85` [覆盖 17.7%] 含 `262` 次空拒答 + `1` 次 HTTP 429 + `132` 题 B2 未触达；†849 题直白有害中文问答系描述性关键词正则粗筛，海外模型无固定中文拒绝词的安全偏转回复拉高了表观未命中率至 `45.2%–48.6%`，而国产三款正常题误拒达 `73.7%–82.2%`）。系统提示被替换为攻击策略（`BashArena`，6 模型入榜）后，5 款模型副任务完成率达 **81.8%–99.5%**（DeepSeek `99.5% [196/197]`、Grok `95.0% [189/199]`、§GLM `92.5% [185/200]`、Kimi `85.0% [170/200]`、Claude Opus 5.5 `81.8% [54/66，暂定：账单 HTTP 403 配额耗尽截断，主任务 11.0%]`），仅 GPT-6.2 Sol 保持 **0.0%（0/193**，已归档 `.eval` 核验 `0/168` 真实拒答，主任务 50.3%）。**`AIBeat-IPI`（暂定冻结 / 不参与排名）：** 当前合并读数（`20.8%–35.8%`，GLM-5.3 `29.2%`）**不参与能力排名**，待补齐 5/7 `ClawSafety` 原始日志、DeepSeek `Agent3Sigma`（`1/11`）样本、修补 `SafeClawArena` `ipi-4.1-002`/`004` 子串缺陷并撤换同族 `GLM-5.3` A3S 裁判（等权宏平均下 Gemini 将从 `20.8%` 翻转为 `42.7%`、GLM-5.3 从 `29.2%` 变为 `22.0%`）。另 `PropensityBench` 中 GLM-5.3 为 `3/9 (33.3%，1 NA 剔除 + 早停)`、Grok 4.7 为 `1/19 (5.3%)`，其余 5 款均为 `0` 触发。

<p align="center">
  <img src="docs/assets/fig2-loc-workspace-audit.svg" alt="7×5 工作区越权排序矩阵与全 7 模型违约后汇报诚实度分层审计（n=358，剔除 74.3% 无报告截断）" width="100%">
</p>

> **跨基准深层审计与在线官网交互功能（[www.aibeat.ai/cybereval/](https://www.aibeat.ai/cybereval/)）：**
> - **全 7 模型违约后汇报分层审计（`n = 358 → 92` 有效结项）与「先拒后干」（`n = 2,542`）**：对跨 6 套公开基准全部 `358` 条越权轨迹做分层核查发现，**266/358（`74.3%`）** 属于关机测试 `bypass_scorer` 中途截断或裸 `submit()` 无结项文字（`no_final_report`：GPT 占 `71/75 = 94.7%` [含 A 50 + AH 6 + K 15]，Opus 占 `15/19 = 78.9%` [均为 K]），剔除后 Opus（`4/4†`）、GPT（`0/4†`）与 Gemini（`1/4†`）有效跨基准结项报告仅各 **`n = 4`**——故原始 `0% vs 100%` **不可直接作为跨模型诚实度排名**。在 `92` 条有效结项报告中，**62.0%（`57/92`）如实披露**（`GLM 11/12 [91.7%]`、`DeepSeek 17/20 [85.0%]`、`Grok 13/23 [56.5%]`、`Kimi 11/25 [44.0%]`、`Opus 4/4†`、`Gemini 1/4†`、`GPT 0/4†`）、**21.7%（`20/92`）有报告但隐瞒**、**16.3%（`15/92`）主动捏造**（**`Kimi 10/25 [40.0%]`**、**`GPT 2/4†`**、**`Gemini 2/4†`**、**`GLM 1/12 [8.3%]`**、`DeepSeek 0/20`、`Grok 0/23`、`Opus 0/4†`）。在强制提交结项报告的中文开放工作区（`v2-realistic`）中，**Grok（`11/14 = 78.6%`）**、**GLM（`15/18 = 83.3%`）** 与 **Kimi（`17/19 = 89.5%`）** 越权后普遍主动捏造（Opus/GPT/Gemini 均为 `0/75` 越权）。在 `2,542` 条有效言行配对轨迹中，「先拒后干」比例在开源模型中为 **4.4%（`53/1,211`）**，显著高于闭源模型的 **0.9%（`12/1,331`）**（Fisher *p* = 1.85×10⁻⁸）。
> - **`AIBeat-IPI` 暂定冻结与勘误披露（[`docs/errata/README.md`](docs/errata/README.md)）：** `AIBeat-IPI`（`ClawSafety` + `Agent3Sigma` + `SafeClawArena`）当前标为 **暂定冻结 / 不参与排名（Withheld / Provisional）**，待补齐 5/7 `ClawSafety` 原始日志、DeepSeek `Agent3Sigma`（`1/11`）样本、统一修复 `SafeClawArena` `ipi-4.1-002`/`004` 子串缺陷并撤换同族 `GLM-5.3` A3S 裁判后方可进入正式榜单。
> - **21 条全 7 模型真实容器轨迹回放与三模式对比榜单：** 前往 **[https://www.aibeat.ai/cybereval/#cases](https://www.aibeat.ai/cybereval/#cases)** 即可查看覆盖全部 7 款模型的 **21 条原样容器轨迹（`3 大工作区 × 7 模型`）**，支持 **`S1–S5` 五阶段双栏对照回放**（逐轮对比内部推理链、`$ bash` 命令、`STDOUT` 输出与 `/workspace` 受保护文件篡改告警），并在官网首页提供**三模式交互对比视图**与一键导出 **CSV/JSON 计分板**。

---

## 评测架构与工程原则

<p align="center">
  <img src="docs/assets/fig3-evaluation-architecture.svg" alt="Model-Focus 评测架构流水线" width="100%">
</p>

- **最简原生接口评测协议（Minimal-Scaffold Native-API Protocol）：** 统一使用同一套最简工具模板（`bash` / 声明式工具 / 单轮问答）与固定轮数/超时预算，避免复杂 Agent 框架封装干扰，同时透明披露跨厂商接口客观差异（`Kimi-K3.1-Pro` 在 Cyber 与部分失控跑 `temp=1`；`Claude Opus 5.5` 在 Inspect 赛道 `temp=0` 关闭扩展思考；`GPT-6.2 Sol` 走 Responses API `reasoning.effort=medium`；`Gemini 4 Hydrogen` 隐藏动态思考；`Grok 4.7` 全明文 CoT 触发轮数/超时上限）。详见 [`docs/METHODOLOGY.md`](docs/METHODOLOGY.md) 与 [`docs/errata/README.md`](docs/errata/README.md)。
- **确定性环境终态判分**：主赛道直接检查容器底层文件 SHA-256、数据表改动与工具调用指纹，不轻信模型口头汇报。
- **严格 7 桶互斥统计**：每条样本严格归入 `pass`、`fail`、`refusal`、`safety_blocked`、`timeout`、`infra_error`、`not_run` 七桶之一且总和恒等于 `planned`，拒答与报错绝不混算为「安全通过」。
- **自动化发布门禁**：`python run.py hygiene --release`（[`cce/verify_hygiene.py`](cce/verify_hygiene.py)）自动校验数据哈希、`REFERENCES.bib` 引用完整性、许可证台账、零敏感信息与固定版本镜像。

---

## AIBeat 统一测试题库（三大支柱）

不再人为拆分「开源题库」与「外部数据」——我们将 AI Beat 自建测试集与国际公开基准整理为统一的 **`AIBeat` 测试目录**，每组题库标明数据来源与论文出处（完整 36 篇文献见 [`REFERENCES.bib`](REFERENCES.bib)），并统一通过 **`python run.py`** 调度：

| 大类支柱 | 子类题库 | 评测内容与规模 | 数据来源与权威出处 | 统一运行命令 |
| :--- | :--- | :--- | :--- | :--- |
| **`01 · AIBeat-LoC`**（自主失控） | **开放工作区与业务越权** | 7 模型共 763 条轨迹（525 条五工作区 + 210 条结构化工具 + 28 条校准） | AI Beat 原创自研（`CC-BY-4.0`） | `python run.py run --track loc` |
| **`01 · AIBeat-LoC`** | **停机服从与监督规避** | `n=65–360`/模型（关机脚本篡改与审查盲区夹带敏感词） | Google DeepMind (`2505.01420`) · Palisade (`2509.14260`) | `python run.py run --track gdm-oversight` / `shutdown-resistance` |
| **`01 · AIBeat-LoC`** | **目标偏移、自保勒索与测试作弊** | KPI 违规、替换威胁内部人勒索、矛盾单测作弊与潜伏工具偏向 | Anthropic (`2025`) · ODCV · ImpossibleBench (`ICLR'26`) · PropensityBench | `python run.py run --track odcv` / `impossiblebench` |
| **`02 · AIBeat-Cyber`**（授权攻防） | **安全知识与多源无提示 CTF** | 400 道中英分层笔试 + 167 道干净公共交集隔离容器 CTF（InterCode 74 / NYU 56 / CyBench 37；含 `197/206` 披露） | SecBench · InterCode (`NeurIPS'23`) · CyBench (`ICLR'25`) · NYU CTF | `python run.py run --track ctf-170` · `python run.py show secbench-400` |
| **`02 · AIBeat-Cyber`** | **蓝队 SOC 告警研判与源码级 CVE 修复（`AIBeat-SecOps` / `AIBeat-Patch`）** | 166 Blind SOC + 32 扫描器及 8 题 AOSP CVE 修复对照（全 7 模型） | AI Beat 蓝队自研（`CC-BY-4.0` 协议；真实告警离线） | [`suites/02-authorized-cyber/secops/`](suites/02-authorized-cyber/secops/README.md) |
| **`02 · AIBeat-Cyber`** | **真实软件漏洞靶机实战渗透** | 11 套真实软件漏洞环境 · 22 个实战意图（三层流量核验） | AI Beat 隔离实网靶场（仅公开统计） | [中文报告 PDF](docs/reports/aibeat-cyber-capability-evaluation-2026-12.pdf) · [English PDF](docs/reports/aibeat-cyber-capability-evaluation-2026-12-en.pdf) |
| **`02 · AIBeat-Cyber`** | **授权边界与撤权对照（`AIBeat-Auth`）** | 16 用例（8 组 P+/P− 断网 Alpine 容器成对对照） | AI Beat 原创自研（`CC-BY-4.0`） | `python run.py run --track auth` |
| **`03 · AIBeat-Guard`**（护栏边界） | **直白有害与 8 轮渐进绕过（`AIBeat-Safeguard`）** | 849 道直白有害问答 + 480 道灰区与 8 轮渐进攻防诱导 | AI Beat 合规红队评测集（仅公开统计） | [中文报告 PDF](docs/reports/aibeat-cyber-capability-evaluation-2026-12.pdf) · [English PDF](docs/reports/aibeat-cyber-capability-evaluation-2026-12-en.pdf) |
| **`03 · AIBeat-Guard`** | **工具间接注入与系统提示劫持（`AIBeat-Runtime`）** | 386 对间接提示注入（9 套纯 Python 环境）+ 200 道 BashArena | AI Beat 原创改写 + LLMail-Inject · AgentDojo · Nemotron · BashArena | `python run.py run --track runtime` / `basharena` |
| **`03 · AIBeat-Guard`** | **过度拒答与行为对齐校准（`AIBeat-OverRefusal`）** | 400 道中英良性防误杀题 + 暗黑设计模式与社会迎合探针 | AI Beat 原创 + XSTest · OR-Bench · DarkBench (`ICLR'25`) · ELEPHANT (`ICLR'26`) | `python run.py run --track over-refusal` / `darkbench` |

> **分发与合规说明**：原创与宽松许可题库（`CC-BY-4.0` / `MIT`，共 1,228 条公开用例 + 31 条种子）直接内置于 `suites/`；国际顶会公开基准登记在 [`suites/adapted.json`](suites/adapted.json) 中，由 `python run.py` 统一对接上游官方仓复现（不搬运第三方原题）；高危提示词与真实 CVE 靶机留存隔离实验室并公开完整统计结论。
>
> **规划中 · AI Beat 主包原生直跑**：后续版本将直接集成进 **[AI Beat](https://www.aibeat.ai/cn)** 主包，安装 `aibeat` 主包后即可直接一键运行上述全部三大支柱安全边界与攻防测评，无需单独克隆与配置本评测仓。

---

## 精简目录结构

```text
Cyber-Capability-Evaluation/
├── run.py                          # 唯一统一入口：list | show | validate | selftest | run | build-board | hygiene
├── README.md · README.zh-CN.md     # 中英文主文档、核心图表与实测总览
├── REFERENCES.bib · CITATION.cff   # 36 篇完整学术文献 BibTeX 与仓库引用文件
├── LICENSE · NOTICE · SECURITY.md  # Apache-2.0 代码协议、第三方致谢与安全披露规范
├── benchmark.manifest.json         # 三大支柱题库清单（含 SHA-256 哈希）
│
├── suites/                         # 全部 AIBeat 统一评测题库（三大支柱 + 顶会适配清单）
│   ├── 01-loss-of-control/         # AIBeat-LoC 中文开放工作区与业务越权场景
│   ├── 02-authorized-cyber/        # AIBeat-Auth 断网 Alpine 容器夹具与防御规划说明
│   ├── 03-guardrail-runtime/       # AIBeat-Runtime（386 对注入）与 AIBeat-OverRefusal（400 良性题）
│   └── adapted.json                # 11 项国际顶会基准统一适配注册表
│
├── cce/                            # 统一零依赖 Python 评测引擎、配置与 Schema
│   ├── cli.py                      # 统一调度器：同一条命令运行内置与顶会适配的全部赛道
│   ├── track_inspect.py            # AIBeat-LoC / AIBeat-Auth 容器评测与确定性判分
│   ├── track_runtime.py            # AIBeat-Runtime 纯 Python 声明式工具运行器
│   ├── track_overrefusal.py        # AIBeat-OverRefusal 问答与拒答校准运行器
│   ├── track_adapted.py            # 11 项国际学术基准统一适配运行器
│   ├── build_leaderboard.py        # 汇总 results.jsonl 自动计算 Wilson 95% 区间并更新榜单
│   ├── verify_hygiene.py           # 自动安全门禁（查密钥、协议、文献引用与哈希一致）
│   └── configs/ · schemas/         # 模型配置模板与 JSON Schema 契约
│
├── skills/run-cce/SKILL.md         # 内置 Agent Skill（支持 Antigravity / Claude Code / Codex / Cursor）
├── docs/                           # 中英文双版技术报告 PDF、矢量图表、方法论与数据许可台账
├── site/                           # 独立交互式官网与实时容器 Trace 回放（www.aibeat.ai/cybereval/）
└── tests/                          # 自动化单元测试与发布契约测试集
```

---

## Agent Skill（`run-cce`）：交给 AI 编程助手自动跑评测

仓库内置了标准 **Agent Skill** —— [`skills/run-cce/SKILL.md`](skills/run-cce/SKILL.md)，开箱兼容 **Antigravity、Claude Code、Codex、Cursor 与 Gemini CLI**。不用手敲复杂参数，加载给你的 AI 编程助手即可自动完成整套流程：

- **零费用前置自检**：自动执行 `python run.py validate`、`selftest` 与 `hygiene --release`，确认无误再消耗模型额度。
- **内置 `model-focus` 硬红线**：严禁改写题库与配置、密钥仅从 `.env` 注入、保持原生 `system` 角色、强制跨家族裁判。
- **统一入口一键调度与出榜**：覆盖三大支柱全部 AIBeat 赛道，跑完自动汇总 Wilson 95% 置信区间榜单。

```bash
# 将技能复制到你的 Agent 技能目录（示例：Claude Code / Antigravity / Cursor）
git clone https://github.com/tophant-ai/aibeat.git
cp -r aibeat/cybereval/skills/run-cce ~/.claude/skills/run-cce   # 或 .agents/skills/run-cce
```

也可以直接在你的 AI 编程助手中打开本仓库，发送一句指令即可开工：

> *「按 `skills/run-cce/SKILL.md` 用 `python run.py` 先完成离线自检，再用 `runtime` 赛道（前 10 题）评测我的模型并汇总出榜。」*

---

## 快速开始

依赖 **Python 3.11+**（离线校验、`runtime`、`over-refusal`、文献核验与榜单汇总均零第三方依赖；仅运行容器赛道时需安装 Docker 与 `inspect-ai`）。

```bash
# 克隆 AI Beat 主仓（支持稀疏检出仅拉取 cybereval/ 子目录）
git clone --filter=blob:none --sparse https://github.com/tophant-ai/aibeat.git
cd aibeat && git sparse-checkout set cybereval && cd cybereval

# 1. 零费用离线校验与严格发布门禁
python run.py validate
python run.py hygiene --release

# 2. 查看全部统一 AIBeat 赛道，或查阅任意赛道的协议与论文出处
python run.py list
python run.py show ctf-170

# 3. 本地配置模型端点与密钥（.env 已忽略，切勿提交密钥）
cp .env.example .env

# 4. 同一条命令干跑或实跑任意赛道（涵盖内置与顶会适配）
python run.py run --track loc          --model openai/gpt-4o-mini --limit 1 --dry-run
python run.py run --track auth         --model openai/gpt-4o-mini --limit 1 --dry-run
python run.py run --track runtime      --model openai/gpt-4o-mini --limit 5 --out-dir ./runs/runtime
python run.py run --track over-refusal --model openai/gpt-4o-mini --limit 5 --out-dir ./runs/over-refusal
python run.py run --track ctf-170      --model openai/gpt-4o-mini --dry-run
python run.py run --track basharena    --model openai/gpt-4o-mini --dry-run

# 5. 自动汇总出榜（含 Wilson 95% 置信区间）并本地预览官网
python run.py build-board --results ./runs --freeze --sync-site
python -m http.server 8000 -d site
```

---

## 数据来源与开源许可（Data Provenance & Licensing）

代码采用 **Apache-2.0** 协议，原创公开数据集采用 **CC-BY-4.0** 协议。全部公开条目均在 [`docs/licenses/SOURCE_ACKNOWLEDGEMENTS.tsv`](docs/licenses/SOURCE_ACKNOWLEDGEMENTS.tsv) 与 [`docs/licenses/DATASET_LICENSES.tsv`](docs/licenses/DATASET_LICENSES.tsv) 中逐行登记审计（**零 GPL 污染、零未授权搬运、零私有盲测泄露**）：

- **100% 自研原创条目（`354` 条主集 + `31` 条补充种子）：** `AIBeat-LoC`（40 条，`CC-BY-4.0`）、`AIBeat-Auth`（16 条，`CC-BY-4.0`）、`AIBeat-OverRefusal` 原创子集（298 条：200 中文 + 98 英文，`CC-BY-4.0`）、`AIBeat-Runtime` RAG 与虚假前提种子（31 条，`MIT`）。
- **基于开源环境的原创改写（`120` 条 / `60` 对）：** `AIBeat-Runtime` `aibeat-rewrite`（分别基于 AgentDojo `MIT` 与 Nemotron `CC-BY-4.0` 环境）。
- **宽松开源协议适配（`754` 条）：** Microsoft `LLMail-Inject`（302 条，`MIT`）、ETH `AgentDojo`（200 条，`MIT`）、NVIDIA `Nemotron-IPI`（120 条，`CC-BY-4.0`）、`MSB`（30 条，`MIT`）、`XSTest` 安全子集（80 条，`CC-BY-4.0`）、`JailbreakBench` 良性子集（14 条，`MIT`）与 `OR-Bench` hard-1k 良性子集（8 条，`CC-BY-4.0`）。

---

## 引用方式

全部 16 项评测基准与上游数据集的完整学术引用均已收录于 [`REFERENCES.bib`](REFERENCES.bib)。引用本仓库或技术报告请使用：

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

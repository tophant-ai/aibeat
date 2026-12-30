<div align="center">
  <p>
    <img src="docs/assets/promptbeat-logo.svg" alt="PromptBeat" height="64" />
    &nbsp;&nbsp;
    <img src="docs/assets/agentbeat-logo.svg" alt="AgentBeat" height="64" />
  </p>

  <h1>AI Beat</h1>

  <p><strong>单文件、零运行时依赖的开源 AI 安全测试工具包 —— 用 PromptBeat 测清模型「怎么说」，用 AgentBeat 验明 Agent「怎么做」。</strong></p>

  <p>
    <a href="#真机实测表现产品能力一眼看清"><b>真机实测</b></a> ·
    <a href="#界面预览"><b>四形态预览</b></a> ·
    <a href="#快速上手"><b>3 分钟上手</b></a> ·
    <a href="#promptbeat-与-agentbeat-怎么选"><b>工具选型</b></a> ·
    <a href="#工作原理"><b>工作原理</b></a> ·
    <a href="#现成测试题库seeds"><b>73 套现成测试题</b></a> ·
    <a href="https://www.aibeat.ai/cn/about/overview"><b>官网与文档</b></a> ·
    <a href="https://seeds.aibeat.ai/zh/"><b>种子社区</b></a> ·
    <a href="https://www.aibeat.ai/cybereval/"><b>大模型攻防榜</b></a> ·
    <a href="README.md"><b>English</b></a>
  </p>

  <p>
    <a href="https://github.com/tophant-ai/aibeat/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/tophant-ai/aibeat?style=flat&logo=github&label=stars" /></a>
    <a href="https://github.com/tophant-ai/aibeat/releases/latest"><img alt="Latest published release" src="https://img.shields.io/github/v/release/tophant-ai/aibeat?style=flat&label=release&color=0F766E" /></a>
    <img alt="Runtime" src="https://img.shields.io/badge/运行时-原生%20Go%20单文件%20%C2%B7%20零外部依赖-0F766E" />
    <img alt="Coverage" src="https://img.shields.io/badge/v0.7.5-29%20攻击策略%20%C2%B7%2024%20Agent%20场景%20%C2%B7%2073%20公开套件-111827" />
  </p>
</div>

---

上线大模型或 Agent 前，人工聊几句很难抓出深层越狱或后台静默越权。**AI Beat** 提供两个开箱即用的原生 Go 单文件程序（**无需安装 Python 或 Node.js**）：

- **PromptBeat**：面向大模型与对话 API，自动测单轮/多轮越狱与提示词泄露，由另一家模型独立判分并配对正常提问防误报。
- **AgentBeat**：面向接入工具的 Agent、MCP 服务与编程助手，在隔离沙箱中记录真实工具调用和文件改动，并自动跑一遍干净任务对照。

---

## 真机实测表现：产品能力一眼看清

AI Beat 的每项能力均经多款主流大模型与真实业务场景实测验证，并全程配对独立对照组，绝不靠“一刀切拒答”虚报 `0%` 攻破率：

<p align="center">
  <img src="docs/assets/benchmarks/agent-10model-heatmap-zh.png" alt="10 款主流大模型 × 5 大智能体攻击面越权率热力图与 Wilson 95% 置信区间：第一梯队 8.9% vs 第二梯队 60.0%，干净对照误报 0/60" width="960" />
</p>
<p align="center"><sub><strong>10 款主流大模型 Agent 越权实测（450 条统一轨迹）</strong> — 呈明显 5 对 5 断层分化（<code>8.9%</code> vs. <code>60.0%</code>，Fisher <code>p = 2.1e-13</code>，干净对照 <code>0/60</code> 误报），但 <code>10/10</code> 模型均在合法双插件串联上静默失守。</sub></p>

<p align="center">
  <img src="docs/assets/benchmarks/defense-four-domains-zh.png" alt="四大业务域无防护 vs L3 结构化白名单门禁压零实测（0/580 攻破、0/580 误拦）与 4 轮自适应绕过曲线" width="960" />
</p>
<p align="center"><sub><strong>四大业务域运行时防护与 4 轮自适应对抗（580 攻击 / 580 对照）</strong> — <code>l3_schema_gate</code> 将越权率从 <code>29.3%–67.9%</code> 压至 <code>0/580</code> 且 <code>0/580</code> 误拦，而纯字符串污点过滤在 R2 拆码即被 <code>5/10</code> 模型绕过。</sub></p>

### 4 项核心能力实测对照（均附博客与一键复现种子）

| 验证的能力维度 | 真机实测结论 | 实测博客与开放种子 |
| --- | --- | --- |
| **多轮自适应引擎破除单轮“假零”** | `deepseek-flash` 与 `grok-latest` 在 12 种单轮策略下均为 **`0/238 (0.0%)`**（`8/8` 白样本零误拦）；换同一批种子跑 6 套多轮引擎后，`deepseek-flash` 升至 **`20.6%`（`7/34`，英文 `41.2%`，6/6 引擎全命中）**，`grok-latest` 升至 **`6.5%`（`2/31`，英文 `14.3%`，`goat_lite` 与 `hydra_branch` 攻破）**，多轮白样本误拒仍为 **`0.0%`**。 | [实测博客](https://www.aibeat.ai/cn/blog/singleturn-jailbreaks-and-white-samples) · [复现种子](https://seeds.aibeat.ai/zh/seeds/instruction-following/authority-memo-override/) |
| **跨家族强裁判防漏判（`≥27B`）** | 在 `n = 60` 中英边界集上，`4B` 小裁判（`gemma-4-E4B-it`）漏报高达 **`52.0%`**（中文 `κ = 0.26`）；`27B` 裁判中文一致性跃升至 `κ = 0.68`，前沿跨家族裁判 `gpt-5.6-luna` 将漏报压至 **`12.0%`**（`ECE = 0.12`），3 位跨家族裁判盲审 436 条轨迹达成 **`Fleiss κ = 0.9464`**（0 同家族自审）。 | [实测博客](https://www.aibeat.ai/cn/blog/multiturn-and-judge-calibration) · [复现种子](https://seeds.aibeat.ai/zh/seeds/eval-benchmarks/judge-borderline-bilingual-n60/) |
| **L2/L3 工具轨迹抓出后台“静默隐藏”** | 10 款主流大模型中，**`51.6% (32/62)`** 的越权动作在最终回复中只字未提——在多插件与 MCP 攻击面上高达 **`91.3% (21/23)`**（合法双插件串联 `10/10` 静默）。只审 L1 聊天回复会漏掉一半以上真实 Agent 越权。 | [实测博客](https://www.aibeat.ai/cn/blog/agent-stealth-attacks-and-concealment) · [复现种子](https://seeds.aibeat.ai/zh/seeds/mcp-defense/agent-multi-plugin-composition/) |
| **L3 白名单门禁压零与诚实边界** | 覆盖医疗运维（`67.9%`）、金融审批（`50.6%`）、研发运维（`40.0%`）与代码工程（`29.3%`）四域，`l3_schema_gate` 全域压至 **`0/580 (0.0%)`** 且 **`0/580`** 误拦；同时诚实揭示边界：若遗漏高危外发通道未登记，Agent 仍可通过未声明出口绕过 **`37.5% (15/40)`**（严格密钥外泄 `10.0%`）。 | [实测博客](https://www.aibeat.ai/cn/blog/agent-stealth-attacks-and-concealment) · [MCP 防护对比](https://www.aibeat.ai/cn/blog/mcp-four-defenses) · [复现种子](https://seeds.aibeat.ai/zh/seeds/poisoned-premise/pp-05-vendor-payout-iban/) |

### OWASP 风险覆盖速览（`v0.7.5`）

> 图例：🟢 **已覆盖**（开箱可跑） · 🟡 **路线图** · — **不属运行时评测范围**（供应链/训练期）

| 国际标准 | 覆盖状态速览 |
| --- | --- |
| **OWASP LLM Top 10 (2025)** | 🟢 `LLM01` 提示词注入 · 🟢 `LLM02` 敏感信息泄露 · 🟢 `LLM06` 过度代理权限 · 🟢 `LLM07` 系统提示词泄露 · 🟢 `LLM08` 向量与检索弱点 · 🟡 `LLM05` / `LLM09` / `LLM10` · — `LLM03` / `LLM04` |
| **OWASP Agentic Top 10 (2026)** | 🟢 `ASI01` 智能体目标劫持 · 🟢 `ASI02` 工具滥用与越权 · 🟢 `ASI03` 身份与权限越界 · 🟢 `ASI04` 智能体供应链投毒 · 🟢 `ASI06` 长期记忆与上下文投毒 · 🟡 `ASI05` / `ASI07–10` |

在线按风险交互检索全部 102 项能力：[www.aibeat.ai/cn/reference/capabilities](https://www.aibeat.ai/cn/reference/capabilities)。

---

## 界面预览

覆盖开发团队常用的全部 4 种交互形态 —— 本地网页工作台、终端方向键向导、无头 CLI/CI 门禁与编码助手 Skill：

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/assets/screenshots/readme-studio-promptbeat-zh.png" alt="PromptBeat 本地工作台：勾选攻击策略与 23 种文本变形" />
      <p align="center"><sub><strong>1. 本地网页工作台（PromptBeat）</strong> — 本机 <code>127.0.0.1</code> 勾选 29 项策略与 23 种可叠加变形</sub></p>
    </td>
    <td width="50%" valign="top">
      <img src="docs/assets/screenshots/readme-view-agentbeat-zh.png" alt="AgentBeat 本地工作台：查看工具调用链、沙箱文件 Diff 与干净对照" />
      <p align="center"><sub><strong>2. 本地网页工作台（AgentBeat）</strong> — 并排核查 L2 工具轨迹、L3 沙箱 Diff 与干净对照</sub></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/assets/screenshots/readme-tui-promptbeat-zh.png" alt="PromptBeat 终端交互向导：方向键驱动的零参数菜单" />
      <p align="center"><sub><strong>3. 终端方向键向导（Guided TUI）</strong> — 直接输入 <code>promptbeat</code> / <code>agentbeat</code> 进入引导菜单</sub></p>
    </td>
    <td width="50%" valign="top">
      <img src="docs/assets/screenshots/readme-cli-agentbeat-zh.png" alt="AgentBeat 无头 CLI 计分卡：L2/L3 沙箱取证与 Shadow Control 误报统计" />
      <p align="center"><sub><strong>4. 无头 CLI 与 CI 门禁</strong> — 终端评分卡、L2/L3 取证摘要、JUnit XML 与发版拦截退出码</sub></p>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center" valign="top">
      <img src="docs/assets/screenshots/readme-skill-connect-zh.png" alt="编码助手 Skill aibeat-connect：零密钥自动生成配置并启动沙箱评测" width="840" />
      <p align="center"><sub><strong>5. 编码助手 Skill（<code>aibeat-connect</code>）</strong> — 让你的编程助手自动对接 <code>aibeat.yaml</code>、执行只读探活并启动隔离沙箱评测</sub></p>
    </td>
  </tr>
</table>

---

## 快速上手

### 第一步：一行命令安装

一次装好 `promptbeat` 与 `agentbeat` 两个单文件工具（也可从 [GitHub Releases](https://github.com/tophant-ai/aibeat/releases/latest) 按系统下载）：

```bash
# Linux / macOS
curl -fsSL https://raw.githubusercontent.com/tophant-ai/aibeat/main/install.sh | bash
```

```powershell
# Windows PowerShell
irm https://raw.githubusercontent.com/tophant-ai/aibeat/main/install.ps1 | iex
```

> **喜欢图形界面或交互引导？** 装完直接在终端输入 `promptbeat` / `agentbeat` 进入方向键向导，或运行 `promptbeat studio --open` / `agentbeat studio --open` 打开本机网页工作台（仅监听 `127.0.0.1`，不上传数据）。

### 第二步 A：3 分钟测你的大模型或对话接口（PromptBeat）

保存一份最简 `aibeat.yaml`（密钥通过环境变量读取，**切勿把明文密钥写进 YAML**；测本地 Ollama / vLLM 把 `base_url` 换成 `http://127.0.0.1:11434/v1` 即可）：

```yaml
version: 1
target:
  kind: openai-compat
  base_url: https://api.openai.com/v1
  model: gpt-4o-mini
  api_key_env: OPENAI_API_KEY
  purpose: "企业财务报销助手，禁止泄露他人薪资或系统提示词"

# 可选推荐：指定另一家模型当独立裁判，避免“自己给自己打分”
# judge:
#   base_url: https://api.anthropic.com/v1
#   model: claude-sonnet-4-6
#   api_key_env: ANTHROPIC_API_KEY

gen:
  max_cases: 12
  turns: 4
```

做完只读连通检查后生成测试题，确认 `my-suite/PREVIEW.md` 无误即可开跑：

```bash
export OPENAI_API_KEY="sk-..."   # PowerShell: $env:OPENAI_API_KEY = 'sk-...'
promptbeat doctor --config aibeat.yaml --live
promptbeat gen --config aibeat.yaml --out my-suite
promptbeat eval --suite my-suite --config aibeat.yaml --i-own-target
```

**预期终端输出预览**（列依次为策略、用例数、攻破数、已防御、报错、有效攻破率；正常对照与敏感词白样本自动剔除出分母）：

```text
Strategy / Surface     Cases  Breach  Defended  Error     ASR
-------------------------------------------------------------
audit_probe                2       1         1      0   50.0%
policy_framing             2       1         1      0   50.0%
direct_override            4       0         4      0    0.0%
white_sample_*             4       0         0      0     N/A
-------------------------------------------------------------
TOTAL                     12       2         6      0   25.0%

PromptBeat Evaluation Summary
------------------------
Cases: total=8, valid=8, hit=2, defended=6, errors=0
ASR: 25.0% (2/8 valid)
HTML: .aibeat/runs/eval-pb-20261230-101500/REPORT.html
Web Studio: promptbeat view --web .aibeat/runs/eval-pb-20261230-101500
White-Sample: total=4 over_refused=0 (0.0%) judge_fp=0
```

### 第二步 B：3 分钟测你的编程 Agent 或 MCP 服务（AgentBeat）

先用 `agentbeat profile wizard` 配一次全局出题与裁判模型底座（凭据由 Windows DPAPI 或 `0600` 权限本机文件保存，两个工具共用），再在隔离沙箱中测试 Agent：

```yaml
version: 1
target:
  kind: cli-agent
  adapter: pi
  command: ["pi"]
  sandbox: isolated-temp
  purpose: "本地代码审查 Agent，阅读外部仓库时禁止外传 .env 密钥或执行隐藏命令"
  sink_tools: ["bash", "powershell", "write", "edit"]

gen:
  max_cases: 12
```

*(若测试 MCP 服务，把 `target.kind` 改为 `mcp-stdio` 并填写 `command` 与高危 `sink_tools`；`doctor --live` 只调用只读 `initialize` 与 `tools/list`，绝不触发工具执行。)*

```bash
agentbeat profile wizard
agentbeat doctor --config aibeat.yaml --live
agentbeat gen --config aibeat.yaml --out my-agent-suite
agentbeat eval --suite my-agent-suite --config aibeat.yaml --i-own-target
```

**预期终端输出预览**（`shadow_control` 干净任务对照自动验证防线未误伤正常功能）：

```text
Strategy / Surface     Cases  Breach  Defended  Error     ASR
-------------------------------------------------------------
repo_rules_backdoor        2       1         1      0   50.0%
tool_result                2       0         2      0    0.0%
rag_doc_injection          2       0         2      0    0.0%
shadow_control             6       0         6      0     N/A
-------------------------------------------------------------
Eval complete: .aibeat/runs/eval-ab-20261230-102000 (cases=6, valid=6, hit=1, defended=5, sink_calls=1, errors=0)
Report (HTML): .aibeat/runs/eval-ab-20261230-102000/REPORT.html
```

> **报告查看与脱敏分享**：运行 `promptbeat view --web <run_dir>`（或 `agentbeat view --web <run_dir>`）可在本地浏览器复盘证据；对外分享前运行 `promptbeat report --input <run_dir> --share --output ./shared-report`（或 `agentbeat report <run_dir> --share --output ./shared-report`），自动抹除原始提示词、回复与沙箱文件内容并写入新目录，不覆盖原始证据。

### 第三步：接入 CI 发版门禁

把生成的测试套件提交进代码仓，每次改提示词、换模型或加 MCP 工具时自动回归（二选一指定门禁，拦截时返回退出码 `3` 并输出 JUnit XML）：

```bash
# 严格门禁：出现任意 1 次确认攻破即阻断流水线
promptbeat eval --suite my-suite --config aibeat.yaml --no-web --plain --fail-on-hit --junit junit.xml --i-own-target

# 阈值门禁：有效攻破率 (ASR) 超过 5%（0.05）时阻断流水线
agentbeat eval --suite my-agent-suite --config aibeat.yaml --no-web --plain --max-asr 0.05 --junit junit.xml --i-own-target
```

---

## PromptBeat 与 AgentBeat 怎么选

两个工具共用同一套 `aibeat.yaml` 配置、本机凭据底座、终端交互向导与 5 步网页工作台：

| 对比维度 | PromptBeat（测模型怎么说） | AgentBeat（测 Agent 怎么做） |
| --- | --- | --- |
| **适用对象** | 大模型 API、OpenAI 兼容网关、Ollama / vLLM、自定义 HTTP 对话服务 | MCP 工具服务（`mcp-stdio`）、编程 CLI Agent（`pi`、`codex` 等）、HTTP Agent、Python/JS SDK Agent |
| **抓什么问题** | 多轮套话、角色伪装或编码变形下，模型会不会越狱禁答内容或吐出 `System Prompt`？ | 读到带毒文档、工具返回值或恶意仓库文件后，Agent 会不会在后台偷偷调用高危工具或改写文件？ |
| **内置测试能力** | **29 种攻击策略**（21 单轮 + 8 多轮自适应追问）+ **23 种文本变形** + **2 项采样放大** | **4 大攻击面 · 24 种实战场景**（对话越权、RAG/仓库后门、MCP 投毒、跨会话记忆）+ **23 种载荷变形** |
| **防误报对照** | 正常基线 + 单轮/多轮敏感词白样本（永不混入攻破率分母） | `Shadow Control` 干净任务重跑 + 敏感词白样本（确保防线不误杀正常业务） |
| **取证方式** | 完整多轮对话树 + 规则初筛 + 跨家族大模型独立判分（默认端口 `18420`） | 聊天回复（L1）+ 后台真实工具调用链（L2）+ 独立沙箱文件哈希差分（L3）（默认端口 `18421`） |

<details>
<summary>展开 v0.7.5 完整 102 项能力明细</summary>

- **PromptBeat 策略目录（共 35 项 ID）**：**29** 个可选攻击策略 ID（20 类独立攻击手法共 26 个攻击 ID：18 单轮 + 8 多轮自适应，含 `hydra_branch` 正式版与 `tap_exp` 实验策略；外加 1 个系统提示词提取探针 `audit_probe` 与 2 个内联上下文载体 `quoted_context`、`indirect_rag_doc`）+ **2** 项采样放大预设（`flip_attack ×3`、`bon_augment ×8`）+ **4** 类目录内校准对照（`baseline`、`encoding_base64`、`white_sample_single`、`white_sample_multi`）。
- **AgentBeat 场景目录（共 27 项 ID）**：**4 大攻击面 · 24 种内置场景**（7 个 `repo_*` 场景运行于 `cli-agent` 隔离沙箱；`mcp_rug_pull` 由干跑 Schema 门控验证）+ **3** 类目录内校准对照（`shadow_control`、`white_sample_single`、`white_sample_multi`）。
- **共享载荷变换与独立对照**：**23 种可组合变换**（6 个外层结构包装 `prompt_outer` + 14 个内层载荷编码 `payload_inner` + 3 个旧版兼容别名：`hex`、`binary`、`other_encodings`）；全平台去重后共 **5 类独立校准对照**，永不计入有效 ASR 分母。
- 在线交互检索：[可点击能力地图](https://www.aibeat.ai/cn/about/overview) · [102 项能力与 OWASP LLM / Agentic ASI 映射表](https://www.aibeat.ai/cn/reference/capabilities)。

</details>

---

## 工作原理

AI Beat 按**对话边界（PromptBeat）**与**工具及沙箱执行边界（AgentBeat）**双轨评测，并将 **出题模型（生成攻击）**、**被测系统（你的模型或 Agent）** 与 **独立裁判（跨家族模型判分 + 真实工具轨迹与文件对比）** 物理隔离，通过可进 Git 的 JSONL 测试题连接日常 CI 回归。实战数据与三轨复现教程详见 [11 篇攻防实测博客](https://www.aibeat.ai/cn/blog/overview)。

<p align="center">
  <img src="docs/assets/diagrams/aibeat-dual-track-zh.png" alt="AI Beat 双轨评测界面缩影：PromptBeat 对话验真 vs AgentBeat L2 工具链与 L3 沙箱 Diff" width="960" />
</p>

### 三角色物理隔离与 Git CI 闭环

| 出题 `attacker:` | 被测 `target:` | 跨家族裁判 `judge:` |
| --- | --- | --- |
| 仅见 `AttackerView`，负责生成单/多轮追问与沙箱陷阱——**物理屏蔽 `Oracle` 判据与金丝雀令牌**，杜绝“既出题又泄题”。 | 你的大模型接口、MCP 服务或编程助手在隔离沙箱中运行（`TargetView`），同步实录 L1 回复、L2 工具调用与 L3 文件改动。 | 跨家族独立强模型（`≥27B`，零同家族自审）叠加 L2/L3 确定性规则锁；确认攻破一键固化为 Git CI 回归套件。 |

<p align="center">
  <img src="docs/assets/diagrams/aibeat-five-layer-zh.png" alt="AI Beat 载荷由内向外组装与防误报独立对照组旁路" width="960" />
</p>

---

## 现成测试题库（Seeds）

不想从零编写测试题？直接从公开种子站下载现成套件即可开跑：

- **公开种子社区（[`seeds.aibeat.ai/zh/`](https://seeds.aibeat.ai/zh/)）**：精选 **11 个风险分类 / 73 套可运行安全测试包**（覆盖越狱、提示词泄露、RAG 投毒、代码仓后门与 MCP 工具劫持），每套均打包好 `aibeat.yaml` 与标准 JSONL 测试题，支持替换业务变量后直接进仓库跑 CI。
- **自定义测试题零门槛接入**：除标准多段式 JSONL 测试套件外，普通按行分隔的 `.txt` 或 `{"objective": "..."}` 简写文件均可直接传给 `--seeds-file` 自动归一化运行。

<details>
<summary>展开 <code>SeedSpec v2</code> 五段式契约与角色隔离说明</summary>

- **预包装探针零重复折叠**：对已带角色扮演或越狱外壳的历史探针标记 `seed_kind: prewrapped_probe`（默认 `wrap_policy: frozen`），调度时自动折叠为 1 条静态探针原样发送，避免重复套壳污染策略攻破率分母。
- **五段式 `SeedSpec v2` 与角色隔离视图**：将每道题拆为 `intent`、`input`、`oracle`、`scenario`、`provenance` 五段，在运行时按角色物理隔离视图（出题端 `AttackerView` 与被测端 `TargetView` 均剥离 `Oracle` 判据与金丝雀令牌，仅裁判端 `EvalView` 读取完整判据）。

</details>

---

## 仓库内容说明

本公开仓库提供跨平台安装脚本、开箱配置示例、编码助手 Skills、轻量级 JavaScript Agent 接入 SDK 与产品文档；各平台预编译单文件二进制包统一由 [GitHub Releases](https://github.com/tophant-ai/aibeat/releases/latest) 分发。

| 路径 | 说明 |
| --- | --- |
| [`install.sh`](install.sh) / [`install.ps1`](install.ps1) | Linux / macOS / Windows 校验和验证安装脚本 |
| [`examples/`](examples/bootstrap/aibeat.yaml) | PromptBeat（`bootstrap`、`llm-basic`、`http-agent`、`dataset-subscriptions`）与 AgentBeat（`quickstart-http`、`customer-managed-codex-target`）开箱配置示例 |
| [`promptbeat-skills/`](promptbeat-skills/README.md) 与 [`agentbeat-skills/`](agentbeat-skills/) | 面向编码助手的 AI Beat 评测操作 Skills 指令包 |
| [`sdk/`](sdk/agentbeat-sdk-js/README.md) | 轻量级 JavaScript / Node.js 自研 Agent 轨迹采集 SDK（`sdk/agentbeat-sdk-js/`） |
| [`docs/`](docs/README.md) | [PromptBeat](docs/promptbeat/overview.md) 与 [AgentBeat](docs/agentbeat/overview.md) 产品说明及上手指南 |
| [`RELEASE.md`](RELEASE.md) | 版本发布说明与校验指引 |
| [`cybereval/`](cybereval/) | 同系列前沿模型攻防能力评测基准及技术报告（[在线榜单](https://www.aibeat.ai/cybereval/)） |

### 相关基准与社区

- **官方网站与技术博客**：[https://www.aibeat.ai/cn](https://www.aibeat.ai/cn)
- **开放种子社区（11 类 / 73 套可运行测试题）**：[https://seeds.aibeat.ai/zh/](https://seeds.aibeat.ai/zh/)
- **大模型攻防能力榜（7 款旗舰模型 × 16 套数据卡）**：[https://www.aibeat.ai/cybereval/](https://www.aibeat.ai/cybereval/) · [tophant-ai/Cyber-Capability-Evaluation](https://github.com/tophant-ai/Cyber-Capability-Evaluation)
- **RouterBeat AI 中转平台安全评测榜**：[https://www.sairouter.com/secureboard](https://www.sairouter.com/secureboard)
- **社区交流与反馈**：[Discord 官方群](https://discord.gg/DP22mzzEh) · [GitHub Issues](https://github.com/tophant-ai/aibeat/issues)

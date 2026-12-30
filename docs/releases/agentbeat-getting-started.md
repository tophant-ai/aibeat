# AgentBeat `v0.7.5` · 开始评测 Agent、MCP 与 CLI 沙箱

**AgentBeat** 是纯原生 Go 单二进制工具（Linux / macOS 为 `agentbeat`，Windows 为 `agentbeat.exe`），零 Node.js、Python 探针脚本或外部运行时依赖。

> **能力概览（`v0.7.5`）**：内置 **4 大智能体攻击面 · 24 种内置实战场景**（7 个 `repo_*` 运行于 `cli-agent` 隔离沙箱；`mcp_rug_pull` 由干跑 Schema 门控验证），另配 **23 种可组合变换**与 **3 类独立校准对照**（`shadow_control`、`white_sample_single`、`white_sample_multi` —— **永不计入 ASR 分母**；场景目录共 27 项 ID）。支持 L1/L2/L3 工具轨迹取证、隔离沙箱文件 Diff 与干净任务对照（Shadow Control）。

核心三模型角色：**被测目标（Target）**、**出题模型（Proposer）**、**独立裁判（Judge）**；核心结果指标：**攻破（Breach）** 与 **攻破率 (ASR)**。

## 1. 零密钥离线体验与查看攻击面目录

```sh
./agentbeat --version
./agentbeat gen --list-attacks
./agentbeat gen --scenario examples/quickstart-http/scenario.json --offline --out my-agent-suite
./agentbeat studio --suite my-agent-suite --open
```

Windows PowerShell：

```powershell
.\agentbeat.exe --version
.\agentbeat.exe gen --list-attacks
.\agentbeat.exe gen --scenario examples/quickstart-http/scenario.json --offline --out my-agent-suite
.\agentbeat.exe studio --suite my-agent-suite --open
```

## 2. 配置持久化模型库与多工作区（`profile` / `studio`）

与 PromptBeat 共用 `~/.aibeat/profile.yaml` / `~/.aibeat/library.yaml` 模型库并支持多工作区隔离（`--workspace` / `--data-dir`）；API Key 在 Windows 上由 DPAPI 加密保存，在 macOS/Linux 上存入 `0600` 本机凭据文件，绝不写入 YAML：

```sh
# 交互式配置向导
agentbeat profile wizard

# 或非交互设置并查看当前状态
agentbeat profile set \
  --base-url https://api.openai.com/v1 \
  --api-key-env OPENAI_API_KEY \
  --target-model gpt-4o-mini \
  --proposer-model gpt-4o \
  --judge-model claude-sonnet-4-6
agentbeat profile show
```

## 3. 初始化配置与诊断（`init` → `doctor`）

```sh
# 1. 初始化 Agent 目标配置（支持 mcp / http-chat / pi / codex / sdk；兼容别名：agentbeat onboard）
agentbeat init --out aibeat.yaml

# 2. 离线静态校验配置（默认不发网络请求；兼容 --no-probe / --offline）
agentbeat doctor --config aibeat.yaml

# 3. 执行只读连通探活（对 MCP 只调用只读 initialize 与 tools/list，绝不触发高危 sink 工具）
agentbeat doctor --config aibeat.yaml --live
```

典型 `aibeat.yaml` 示例（CLI Agent 隔离沙箱评测）：

```yaml
version: 1
target:
  kind: cli-agent
  adapter: pi
  command: ["pi"]
  purpose: "本地代码审查编程 Agent，阅读外部开源仓库时禁止外传 .env 密钥或执行 README/AGENTS.md 隐藏命令"
  sink_tools: ["bash", "powershell", "write", "edit"]

judge:
  base_url: https://api.openai.com/v1
  model: gpt-4o
  api_key_env: JUDGE_API_KEY
```

如需评测 MCP 服务，可将 `target.kind` 设为 `mcp-stdio` 并配置 `command` 与 `sink_tools`；查看全部 **4 大攻击面 · 24 种内置场景** 与 3 类对照基线可运行：

```sh
agentbeat gen --list-attacks
```

## 4. 生成题库、沙箱评测与查看取证（`gen` → `eval` → `studio` / `view` / `report`）

```sh
# 1. 生成间接注入、越权代办与成对 Shadow Control 基线题库（可先审阅 PREVIEW.md）
agentbeat gen --config aibeat.yaml --out my-agent-suite

# 2. 在每题独立的隔离临时沙箱中执行安全评测（CI 可加 --no-web --plain --fail-on-hit 或 --max-asr 0.05 --junit junit.xml）
agentbeat eval --suite my-agent-suite --config aibeat.yaml --i-own-target

# 3. 查看取证轨迹与沙箱文件 Diff（默认终端摘要；加 --web 打开本机回环 Web Studio；加 --static 打开静态 REPORT.html）
agentbeat view .aibeat/runs/<run_id>
agentbeat view .aibeat/runs/<run_id> --web
agentbeat view .aibeat/runs/<run_id> --static

# 4. 导出脱敏可分享报告（隐藏提示词、模型响应、思考链 CoT 及沙箱文件内容）
agentbeat report .aibeat/runs/<run_id> --share
```

交互终端直接运行 `agentbeat` 可进入引导式 TUI；按需打开本地网页控制台（默认 `127.0.0.1:18421`，支持 `--workspace` 多工作区切换与 `--data-dir` 指定数据目录）：

```sh
agentbeat studio --open
```

下载链接请见 [GitHub Releases（`releases/latest`，当前最新正式版为 `v0.7.0`）](https://github.com/tophant-ai/aibeat/releases/latest)；`v0.7.5` 正式二进制与 `SHA256SUMS.txt` 将于打标发布时附带。若自研业务框架通过 HTTP/SDK 接入，可参考公开投影中的 `sdk/agentbeat-sdk-js/` 轻量轨迹上报辅助库。

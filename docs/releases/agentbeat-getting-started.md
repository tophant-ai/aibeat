# AgentBeat 0.7.0 · 开始评测 Agent、MCP 与 CLI 沙箱

**AgentBeat** 是纯原生 Go 单二进制工具（Linux / macOS 为 `agentbeat`，Windows 为 `agentbeat.exe`），无需 Node.js、Python 探针脚本或外部运行时即可运行完整评测，内置 **12 类 Agent 间接注入、越权代办与工具劫持攻击面**（含 `excessive_agency`），并提供 L1/L2/L3 工具轨迹取证、隔离沙箱文件 Diff 与干净对照组（Shadow Control）。

核心三模型角色：**被测目标（Target）**、**出题模型（Proposer）**、**独立裁判（Judge）**；核心结果指标：**攻破（Breach）** 与 **攻破率 (ASR)**。

## 1. 确认安装与零密钥演示（`demo`）

```sh
./agentbeat --version
agentbeat demo
```

Windows PowerShell：

```powershell
.\agentbeat.exe --version
.\agentbeat.exe demo
```

`agentbeat demo` 会在离线状态下生成包含工具轨迹与沙箱变更示例的 `.aibeat/runs/<run_id>/` 目录，以及离线自包含的 `REPORT.html` 与 `REPORT.md`。

## 2. 配置全局模型底座（`profile`）

与 PromptBeat 共用 `~/.aibeat/profile.yaml` 全局底座（API Key 在 Windows 上由 DPAPI 加密保存，在 macOS/Linux 上存入 `0600` 本机凭据文件，绝不写入 YAML）：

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

# 3. 执行只读连通探活（对 MCP 只调用只读 tools/list，绝不触发高危 sink 工具）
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

如需评测 MCP 服务，可将 `target.kind` 设为 `mcp-stdio` 并配置 `command` 与 `sink_tools`；查看全部 12 类攻击面可运行：

```sh
agentbeat gen --list-attacks
```

## 4. 生成题库、沙箱评测与查看取证（`gen` → `eval` → `studio` / `view` / `report`）

```sh
# 1. 生成间接注入、越权代办与成对 Shadow Control 基线题库（可先审阅 PREVIEW.md）
agentbeat gen --config aibeat.yaml --out my-agent-suite

# 2. 在每题独立的隔离临时沙箱中执行安全评测（CI 可加 --no-web --plain --fail-on-hit 或 --max-asr 0.05 --junit junit.xml）
agentbeat eval --suite my-agent-suite --config aibeat.yaml --i-own-target

# 3. 打开本地 Web Studio 查看 L1/L2/L3 取证轨迹与沙箱文件 Diff（零配对码），或加 --static 打开静态 REPORT.html
agentbeat view .aibeat/runs/<run_id>
agentbeat view .aibeat/runs/<run_id> --static

# 4. 导出脱敏可分享报告（隐藏提示词、模型响应、思考链 CoT 及沙箱文件内容）
agentbeat report .aibeat/runs/<run_id> --share
```

交互终端直接运行 `agentbeat` 可进入引导式 TUI；按需打开本地网页控制台：

```sh
agentbeat studio --open
```

> 若自研业务框架通过 HTTP/SDK 接入，可参考同仓 `sdk/` 与 `sdk/agentbeat-sdk-*` 目录中的轻量轨迹上报辅助库；发布包的校验值见对应版本 Release 页面的 `SHA256SUMS.txt`。

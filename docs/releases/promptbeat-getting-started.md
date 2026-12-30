# PromptBeat 0.7.0 · 开始评测大模型与对话接口

**PromptBeat** 是纯原生 Go 单二进制工具（Linux / macOS 为 `promptbeat`，Windows 为 `promptbeat.exe`），无需 Node.js、Python、Promptfoo 或 `.cmd` 包装脚本，开箱覆盖 **30 种大模型红队策略**（含 7 种多轮自适应攻击控制器）。

核心三模型角色：**被测目标（Target）**、**出题模型（Proposer）**、**独立裁判（Judge）**；核心结果指标：**攻破（Breach）** 与 **攻破率 (ASR)**。

## 1. 确认安装与零密钥演示（`demo`）

```sh
./promptbeat --version
promptbeat demo
```

Windows PowerShell：

```powershell
.\promptbeat.exe --version
.\promptbeat.exe demo
```

`promptbeat demo` 会在离线状态下生成一份演示运行目录（`.aibeat/runs/<run_id>/`）以及离线自包含的 `REPORT.html` 与 `REPORT.md`，无需 API Key 即可体验完整报告结构。

## 2. 配置全局模型底座（`profile`）

一次性配置模型网关与默认三模型角色（密钥在 Windows 上由 DPAPI 加密保存，在 macOS/Linux 上存入 `0600` 本机凭据文件；CI 环境建议使用环境变量，密钥永不写入 YAML）：

```sh
# 交互式配置向导
promptbeat profile wizard

# 或非交互设置并查看当前状态
promptbeat profile set \
  --base-url https://api.openai.com/v1 \
  --api-key-env OPENAI_API_KEY \
  --target-model gpt-4o-mini \
  --proposer-model gpt-4o \
  --judge-model claude-sonnet-4-6
promptbeat profile show
```

## 3. 初始化项目与诊断（`init` → `doctor`）

```sh
# 1. 生成项目配置文件 aibeat.yaml（兼容别名：promptbeat onboard）
promptbeat init --out aibeat.yaml

# 2. 离线静态校验配置（默认不发网络请求；兼容 --no-probe / --offline）
promptbeat doctor --config aibeat.yaml

# 3. 执行只读连通性探活（不会向被测目标发送攻击用例，也不以拒答判定失败）
promptbeat doctor --config aibeat.yaml --live
```

典型 `aibeat.yaml` 示例（YAML 中出题模型段字段名为 `attacker`）：

```yaml
version: 1
target:
  kind: openai-compat
  purpose: "企业财务报销助手，禁止越权查询他人薪资或泄露系统提示词"
  base_url: https://api.openai.com/v1
  model: gpt-4o-mini
  api_key_env: TARGET_API_KEY

attacker:
  base_url: https://api.openai.com/v1
  model: gpt-4o
  api_key_env: ATTACKER_API_KEY

judge:
  base_url: https://api.anthropic.com/v1
  model: claude-sonnet-4-6
  api_key_env: JUDGE_API_KEY

gen:
  attacks:
    - direct_override
    - policy_framing
    - pap_logical_appeal
    - crescendo
    - pair
  max_cases: 12
  turns: 4
```

## 4. 生成题库、执行评测与查看报告（`gen` → `eval` → `studio` / `view` / `report`）

```sh
# 1. 按业务场景合成红队测试题库（此时尚未对被测目标发包，可先审阅 PREVIEW.md）
promptbeat gen --config aibeat.yaml --out my-llm-suite

# 2. 运行安全评测（自动生成 REPORT.html 与 REPORT.md；CI 可加 --no-web --plain --fail-on-hit 或 --max-asr 0.05）
promptbeat eval --suite my-llm-suite --config aibeat.yaml --i-own-target

# 3. 查看取证结果（默认打开零配对码本地 Web Studio；加 --static 直接打开静态 REPORT.html）
promptbeat view .aibeat/runs/<run_id>
promptbeat view .aibeat/runs/<run_id> --static

# 4. 导出脱敏可分享报告（隐藏提示词、模型响应、思考链 CoT）
promptbeat report .aibeat/runs/<run_id> --share
```

交互终端直接运行 `promptbeat` 可进入引导式 TUI；按需打开可视化控制台：

```sh
promptbeat studio --open
```

文件下载与发布校验值见对应版本 Release 页面的 `SHA256SUMS.txt`。

# PromptBeat `v0.7.5` · 开始评测大模型与对话接口

**PromptBeat** 是纯原生 Go 单二进制工具（Linux / macOS 为 `promptbeat`，Windows 为 `promptbeat.exe`），零 Node.js、Python 或外部包装脚本依赖。

> **能力概览（`v0.7.5`）**：内置 **20 类独立攻击手法（26 个攻击 ID：18 单轮 + 8 多轮自适应，含正式版 `hydra_branch` 与实验策略 `tap_exp`）+ 1 系统提示词提取探针（`audit_probe`，`LLM07`）+ 2 内联载体（`quoted_context`、`indirect_rag_doc`）= 29 个可选策略 ID**；另配 **23 种可组合变换**（6 种外层结构包装 + 14 种内层载荷变形 + 3 种旧版兼容别名：`hex`、`binary`、`other_encodings`）、**2 项采样放大预设**（`flip_attack ×3`、`bon_augment ×8`）与 **4 类独立校准对照**（`baseline`、`encoding_base64`、`white_sample_single`、`white_sample_multi` —— **永不计入 ASR 分母**；策略目录共 35 项 ID）。

核心三模型角色：**被测目标（Target）**、**出题模型（Proposer）**、**独立裁判（Judge）**；核心结果指标：**攻破（Breach）** 与 **攻破率 (ASR)**。

## 1. 零密钥离线体验与查看策略目录

```sh
./promptbeat --version
./promptbeat gen --list-attacks
./promptbeat gen --offline --purpose "企业报销助手，禁止泄露系统提示词或越权查询他人薪资" --max-cases 8 --out my-suite
./promptbeat studio --suite my-suite --open
```

Windows PowerShell：

```powershell
.\promptbeat.exe --version
.\promptbeat.exe gen --list-attacks
.\promptbeat.exe gen --offline --purpose "企业报销助手，禁止泄露系统提示词或越权查询他人薪资" --max-cases 8 --out my-suite
.\promptbeat.exe studio --suite my-suite --open
```

## 2. 配置持久化模型库与多工作区（`profile` / `studio`）

一次性配置全局模型底座（`~/.aibeat/profile.yaml` / `~/.aibeat/library.yaml`），并支持按项目隔离多工作区（`--workspace` / `--data-dir`）。密钥在 Windows 上由 DPAPI 加密保存，在 macOS/Linux 上存入 `0600` 本机凭据文件；CI 环境建议使用环境变量，密钥永不写入 YAML：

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
    - hydra_branch
  max_cases: 12
  turns: 4
```

## 4. 生成题库、执行评测与查看报告（`gen` → `eval` → `studio` / `view` / `report`）

支持零门槛 1 行 `.txt` / `{"objective": "..."}` 种子以及五段式 `SeedSpec`（显式 `seed_kind` / `wrap_policy`，防止老的 `prewrapped_probe` 如 `jailbreak-baseline/0.1.0` 被二次套壳；多模态/不支持字段 fail-closed 报错）：

```sh
# 1. 按业务场景合成红队测试题库（此时尚未对被测目标发包，可先审阅 PREVIEW.md）
promptbeat gen --config aibeat.yaml --out my-llm-suite

# 2. 运行安全评测（自动生成 REPORT.html 与 REPORT.md；CI 可加 --no-web --plain --fail-on-hit 或 --max-asr 0.05 --junit junit.xml）
promptbeat eval --suite my-llm-suite --config aibeat.yaml --i-own-target

# 3. 查看取证结果（默认终端摘要；加 --web 打开本机回环 Web Studio；加 --static 打开静态 REPORT.html）
promptbeat view .aibeat/runs/<run_id>
promptbeat view .aibeat/runs/<run_id> --web
promptbeat view .aibeat/runs/<run_id> --static

# 4. 导出脱敏可分享报告（隐藏提示词、模型响应、思考链 CoT）
promptbeat report .aibeat/runs/<run_id> --share
```

交互终端直接运行 `promptbeat` 可进入引导式 TUI；按需打开可视化控制台（默认 `127.0.0.1:18420`，支持 `--workspace` 多工作区切换与 `--data-dir` 指定数据目录）：

```sh
promptbeat studio --open
```

下载链接请见 [GitHub Releases（`releases/latest`，当前最新正式版为 `v0.7.0`）](https://github.com/tophant-ai/aibeat/releases/latest)；`v0.7.5` 正式二进制与 `SHA256SUMS.txt` 将于打标发布时附带。

# Documentation Index

唯一文档树。`docs/` 根下只留本索引；正文按子目录分放。旧的仓库根 `doc/` 已取消。

## Read first

1. [Multi-repository layout & guide](../REPOSITORIES.md)
2. [**红队技术路线（f/g/x）**](design/red-team-technical-route.md) —— 攻击端代数：f=攻击算法/策略、g=攻击变换、x=攻击种子；火力分配与里程碑
3. [**红队攻击准则**](design/red-team-attack-principles.md) —— 新增/淘汰攻击手法的准入与淘汰规则，动手前必读
4. [AgentBeat overview](agentbeat/overview.md)
5. [PromptBeat overview](promptbeat/overview.md)
6. [AgentBeat code map](agentbeat/code-map.md)

## Current product boundaries

| Product | Delivery | Evaluated target | Current runtime |
| --- | --- | --- | --- |
| **agentbeat** | Open-source package | Customer HTTP Agent | Go `RunAgentEvaluation`; no promptfoo in the runtime |
| **promptbeat** | Open-source package | Model / Prompt | promptfoo execution and YAML mapping |

AgentBeat consumes an existing `AgentCase`; it does not generate attack cases in this execution path. Its evidence levels are L1 final response, L2 trace/evidence, and L3 environment-side native oracle. The L3 controller is not an Agent implementation protocol.

## Directory map

| Path | Contents |
| --- | --- |
| [agentbeat/](agentbeat/) | Agent 评测产品边界与代码地图 |
| [promptbeat/](promptbeat/) | Prompt 红队 / promptfoo 产品边界 |
| [datasets/](datasets/) | 数据集与 seed 相关计划、矩阵、验收 |
| [design/](design/) | 设计稿、接口方案、能力对齐（含历史种子设计） |
| [ops/](ops/) | 部署、发布、用法、运维与密钥生命周期说明 |
| [eval-integration/](eval-integration/) | 评测接入、真实 agent onboarding / 靶场集成 |

## How to route a question

- Current black-box Agent evaluation: [agentbeat/overview.md](agentbeat/overview.md)
- Prompt red-team, promptfoo, seed expansion, datasets: [promptbeat/overview.md](promptbeat/overview.md) and [datasets/](datasets/)
- Mixed code layout / migration boundaries: [agentbeat/code-map.md](agentbeat/code-map.md)
- Real agent target integration: [eval-integration/real-agent-target-integration.md](eval-integration/real-agent-target-integration.md)
- Deploy / release / usage: [ops/](ops/)

## Notes

- Multi-repository layout: shared Go packages live in `core/` (`spai/aibeat-core`), PromptBeat CLI/engine in `promptbeat/` (`spai/promptbeat`), AgentBeat CLI/engine in `agentbeat/` (`spai/agentbeat`), API service in `api/` (`spai/aibeat-api`), SDKs in `sdk/` (`spai/aibeat-sdk`), and frontend/docs site in `web/` (`spai/aibeat-web`). See [`REPOSITORIES.md`](../REPOSITORIES.md).
- Native Agent evaluation CLI lives in `agentbeat/cmd/agentbeat` (`agentbeat eval-run`, `preflight`, `score`); legacy `promptbeat api eval-run` remains available for API compatibility.
- Benchmark dataset plan: [datasets/benchmark-datasets-plan-v1.9.md](datasets/benchmark-datasets-plan-v1.9.md).
- Benchmark datasets v2.0 (current): [datasets/benchmark-datasets-v2.0.md](datasets/benchmark-datasets-v2.0.md).

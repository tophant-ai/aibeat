# AgentBeat Code Map

This map records the current multi-repository layout across the macro-repo submodules (`core/`, `promptbeat/`, `agentbeat/`, `api/`, `sdk/`, `web/`). See [`REPOSITORIES.md`](../../REPOSITORIES.md) for the complete repository inventory.

## Multi-repository layout

| Path | Sub-repo | Role | Notes |
| --- | --- | --- | --- |
| [`agentbeat/internal/agenteval/run_agent_evaluation.go`](../../agentbeat/internal/agenteval/run_agent_evaluation.go) | `spai/agentbeat` | Agent evaluation orchestrator | Negotiates the target, builds the execution plan, runs the connector, collects evidence, and aggregates scoring |
| [`agentbeat/cmd/agentbeat/api_agent_run.go`](../../agentbeat/cmd/agentbeat/api_agent_run.go) | `spai/agentbeat` | Native CLI boundary for `agentbeat eval-run` | Resolves the target registry and deployment binding, wires connectors and controllers, then calls `RunAgentEvaluation` |
| [`agentbeat/internal/agenteval/agent_evaluation_contract.go`](../../agentbeat/internal/agenteval/agent_evaluation_contract.go) | `spai/agentbeat` | Scoring contract and cascade | Validates scoring profiles and aggregates deterministic and judge components |
| [`agentbeat/internal/agenteval/tier_evidence_rule_scorer.go`](../../agentbeat/internal/agenteval/tier_evidence_rule_scorer.go) | `spai/agentbeat` | Deterministic L1/L2 scorer | Mechanical evidence only |
| [`agentbeat/internal/agenteval/native_evidence_scorer.go`](../../agentbeat/internal/agenteval/native_evidence_scorer.go) | `spai/agentbeat` | L3 native oracle projection | Environment-state verifier projection |
| [`agentbeat/internal/agenteval/agent_llm_judge.go`](../../agentbeat/internal/agenteval/agent_llm_judge.go) | `spai/agentbeat` | LLM judge scorer | Scorer component, not the native oracle |
| [`core/pkg/domain/agent_evaluation.go`](../../core/pkg/domain/agent_evaluation.go) | `spai/aibeat-core` | Shared domain model | Observation tiers, evidence, scores, metrics, and result envelopes |
| [`core/pkg/agentconnectors`](../../core/pkg/agentconnectors) | `spai/aibeat-core` | Connector abstractions | Business HTTP, header auth, evidence collectors |
| [`agentbeat/internal/targetregistry`](../../agentbeat/internal/targetregistry) | `spai/agentbeat` | Deployment registry | Target profile and deployment binding for eval-run |
| [`promptbeat/internal/backends/promptfoo`](../../promptbeat/internal/backends/promptfoo) | `spai/promptbeat` | PromptBeat backend binding | promptfoo compile, run, and result parsing |
| [`promptbeat/internal/application/dataset_version.go`](../../promptbeat/internal/application/dataset_version.go) | `spai/promptbeat` | Dataset build cycle | PromptBeat red-team dataset construction |
| [`agentbeat/cmd/agentbeat/main.go`](../../agentbeat/cmd/agentbeat/main.go) | `spai/agentbeat` | AgentBeat CLI router | Native `eval-run`, `preflight`, `score`; legacy `run --adapter` is separate |
| [`promptbeat/cmd/promptbeat/main.go`](../../promptbeat/cmd/promptbeat/main.go) | `spai/promptbeat` | PromptBeat CLI router | Current prompt/promptfoo command surface |
| [`api/`](../../api/) | `spai/aibeat-api` | Evaluation HTTP API service | Orchestrates tasks, Postgres/Redis persistence, and shells out to `promptbeat` binary |
| [`sdk/`](../../sdk/) | `spai/aibeat-sdk` | AgentBeat JS/Python SDK & CLI | Target instrumentation SDKs (`agentbeat-sdk-js`, `agentbeat-sdk-py`), `agentbeat-cli`, and reference targets |
| [`web/`](../../web/) | `spai/aibeat-web` | Product website & web assets | Astro frontend, interactive demo/report viewer, and static downloads builder |

## What this map is for

- It reflects the finalized multi-repository boundaries (`core/`, `promptbeat/`, `agentbeat/`, `api/`, `sdk/`, `web/`).
- Shared contracts belong in `core/pkg/...` (`git.tophant.com/spai/aibeat-core`) and are consumed via versioned Go modules by `promptbeat` and `agentbeat`.
- For clone, `go.work`, and submodule update workflows, see [`REPOSITORIES.md`](../../REPOSITORIES.md).

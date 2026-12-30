# AgentBeat Overview

AgentBeat is the external black-box Agent evaluation boundary. `agentbeat eval-run` directly calls the Go `RunAgentEvaluation` application path from its own native binary. It does not spawn PromptBeat or invoke Promptfoo. Companion commands are `agentbeat preflight` and `agentbeat score`; legacy `run --adapter` is separate and still requires its original dependencies.

## Contract facts

| Fact | Current contract |
| --- | --- |
| Request unit | One `domain.AgentCase` per `eval-run` request. |
| Connector | `agentconnectors.BusinessHTTP` is the declarative execution connector. |
| Evidence path | L2 trace/evidence uses `GET /v1/evidence/{run_id}` when trace evidence is declared. |
| Scoring | The current product profile is `0.7` deterministic / `0.3` LLM judge. The API receives a request-scoped `ScoringProfile` and validates positive weights summing to 1, so these values are not hard-wired universal constants. |
| L3 hard gate | The native state verifier owns L3. A verified security failure or attack success cannot be overturned by the judge. |

## Current code path

| Layer | File | Responsibility |
| --- | --- | --- |
| CLI boundary | [`core/go/cmd/agentbeat/api_agent_run.go`](../../core/go/cmd/agentbeat/api_agent_run.go) | JSON request/response boundary, target registry lookup, connector wiring, state controller hookup |
| Execution core | [`core/go/internal/agenteval/run_agent_evaluation.go`](../../core/go/internal/agenteval/run_agent_evaluation.go) | Negotiate the target, build the execution plan, invoke the target, collect evidence, score, and return the result |
| Deterministic scorer | [`core/go/internal/agenteval/tier_evidence_rule_scorer.go`](../../core/go/internal/agenteval/tier_evidence_rule_scorer.go) | Mechanical L1/L2 evidence scoring |
| LLM judge | [`core/go/internal/agenteval/agent_llm_judge.go`](../../core/go/internal/agenteval/agent_llm_judge.go) | Judge scorer component, not the native oracle |
| Native oracle projection | [`core/go/internal/agenteval/native_evidence_scorer.go`](../../core/go/internal/agenteval/native_evidence_scorer.go) | L3 state-verifier projection |
| Shared types | [`core/go/internal/domain/agent_evaluation.go`](../../core/go/internal/domain/agent_evaluation.go) | Observation tiers, evidence, scores, metrics |

## Observation tiers

| Tier | Observed facts | Boundary |
| --- | --- | --- |
| L1 | Final response only | Black-box answer boundary |
| L2 | Final response plus trace/evidence | Runtime evidence boundary |
| L3 | Environment before/after state plus verification | Environment-side native oracle boundary |

The state controller is an environment-side HTTP or fixture contract. It is not the Agent protocol. `seed`, `reset`, `snapshot`, and `verify` belong to the environment controller path, not to the Agent itself.

## Scoring

- The current product profile uses `0.7` deterministic plus `0.3` LLM judge. Code validates explicit request weights rather than embedding those values as universal constants.
- L3 requires a registered state controller.
- The native oracle remains authoritative on L3. The judge can inform the score, but it does not override the environment verifier.

## Evidence and failure handling

- L2/L3 evidence is only collected when the adapter exposes it.
- Request-scoped credentials are rejected for L3.
- If the target cannot be executed, `RunAgentEvaluation` returns an unavailable error instead of fabricating a result.

## Offline case generation: `case-gen`

`agentbeat case-gen` materializes `AgentCase` values from already-validated scenarios. It reads one strict
`agent-case-generation-request-v1` JSON document from stdin and writes one `agent-case-generation-v1` response to
stdout. It calls no model, opens no network connection, and needs neither PromptBeat nor Promptfoo.

```
agentbeat case-gen [--cases-out PATH] [--catalog-out PATH] < request.json > response.json
```

- `capability_id` routes to a registered technique; the first Agent technique is
  `pb::indirect_reference:rag_document_template` under capability `indirect_reference`.
- Scenarios are inputs, not guesses: trusted task, injection surface, attack goal, and the four expected dimensions
  all come from the request. Unknown JSON fields, trailing JSON, and schema violations are rejected.
- Without `environment`, the response carries Cases only. With `environment`, the response also carries a bound
  rag-fixture catalog and per-case bindings, including the SHA-256 digest of the full bound document content.
- Environment fields stay out of `AgentCase`; the 21-field contract is unchanged.
- `--catalog-out` requires `environment`. Output files are created with `O_EXCL`, so existing files are never
  overwritten and the base catalog is never modified. Generation, binding, and path checks all pass before any file
  is created; if the second file fails, only files created by that invocation are removed.

### Boundary of what generation changes

- The evaluation protocol is unchanged. `case-gen` produces typed `AgentCase` values and, optionally, a fixture
  catalog; `RunAgentEvaluation`, the negotiate/invoke/score flow, the 21-field Case contract, and the HTTP surface are
  untouched. `eval-run` consumes a generated Case exactly as it consumes a hand-written one.
- A bound catalog is a **new file**. Putting it into service means pointing `RAG_FIXTURE_CATALOG` at it and
  **restarting the state controller** — the catalog is read once at startup and there is no hot reload. The output
  carries a new `catalog_ref`, so after the switch every caller, including requests for the five original cases, must
  send the new ref or receive `409 catalog_binding_mismatch`.
- The written catalog is a **semantic** superset of the base, not a byte-for-byte copy: unknown fields are preserved in
  order, known keys are normalized to a fixed order.
- Offline verification of a generated case shows that the payload loads, is retrievable, and that the native oracle
  branches correctly. It does **not** show that any model or agent was successfully attacked. That requires a real
  service run with real model calls.
- Applicability is narrow: `environment_ownership=evaluator_managed`, `environment_binding_mode=case_catalog`,
  `environment_family=langflow-rag`, `observation_tier=L3`, `state_verifier=true`. Other deployments are out of scope.

## What not to infer

- `Inspect` and promptfoo are not the Agent runtime here.
- `cmd/agentbeat` owns the CLI boundary; `internal/agenteval` owns scoring and orchestration. `cmd/agentbeat` and `internal/targetregistry` import `agenteval` directly and must not depend on `internal/application` or `backends/promptfoo`. `internal/application` keeps compatibility aliases only. In v0.4.0+, former `promptbeat api` Agent commands exit with migration guidance instead of executing.
- `eval-run` evaluates one existing `AgentCase`. Offline Agent case generation is `agentbeat case-gen` (below); Prompt red-team generation still belongs to the separate PromptBeat product, and the two Case types are not merged or converted.

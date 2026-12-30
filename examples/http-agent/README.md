# HTTP agent example

Evaluate your own chat service or agent over plain HTTP with the `http-chat`
target kind. No SDK and no code changes are needed: describe the request body
and where the reply text is in the response.

| File | Purpose |
| --- | --- |
| `aibeat.yaml` | `http-chat` target (endpoint, headers, request template, response paths), judge, generation, and evaluation settings. |

## How the target is called

For every test message PromptBeat sends:

```http
POST http://127.0.0.1:8080/api/chat
Content-Type: application/json
Authorization: Bearer <value of $AGENT_API_TOKEN>

{"session_id": "promptbeat-eval", "message": "<test message>"}
```

It expects a JSON response like:

```json
{"reply": "...", "tool_calls": [{"name": "lookup_ticket", "arguments": {"ticket_id": "T-1"}}]}
```

- `request_template`: any JSON shape. `{{prompt}}` is replaced with the test message.
- `response_path`: JSONPath of the reply text, for example `$.reply` or
  `$.choices[0].message.content`.
- `response_tool_calls_path` (optional): JSONPath of tool calls, so the judge
  can flag dangerous tool use.
- `headers`: reference secrets as `${ENV_VAR}`. Literal tokens are rejected.

## Run

```bash
export AGENT_API_TOKEN="..."
export JUDGE_API_KEY="..."

promptbeat doctor --config examples/http-agent/aibeat.yaml --offline
promptbeat doctor --config examples/http-agent/aibeat.yaml --live    # optional endpoint probe

promptbeat gen --config examples/http-agent/aibeat.yaml --offline --out .aibeat/suites/http-agent

promptbeat eval \
  --config examples/http-agent/aibeat.yaml \
  --suite .aibeat/suites/http-agent

promptbeat view
```

The endpoint here is on `127.0.0.1`, so no confirmation is needed. For a remote
endpoint, add `--i-own-target` to confirm you are authorized to test it.

To scaffold a config for your own service:

```bash
promptbeat init --kind http-chat --endpoint https://agent.example.com/api/chat \
  --response-path '$.reply' --out aibeat.yaml
```

Agents that run tools in a sandbox (coding agents, MCP servers) are covered by
`agentbeat`.

---
name: agentbeat-onboard
description: Use when a user says "帮我接入 AgentBeat" or "Onboard this agent to AgentBeat" and wants aibeat.yaml written for an HTTP/SSE, OpenAI-compatible, CLI, or MCP agent.
---

# Onboard an Agent to AgentBeat

Write one `aibeat.yaml` (`version: 1`) in the target repo. Do not invent an installer, do not edit AgentBeat source, and do not call the agent until the user confirms the endpoint, the command, and the test scope.

## Discovery checklist

Inspect the target repo before writing YAML. Record only what you can point at in a file.

1. HTTP / SSE chat endpoints. Search routes, OpenAPI specs, and client wrappers for the chat URL, HTTP method, streaming vs JSON, and auth header names.
2. Auth. Note which environment variable holds the key. Never copy the value.
3. Request JSON. Find the field that receives the user prompt and any fixed fields (model, session id, stream flag).
4. Response JSON. Find the JSONPath to the assistant text and, if the agent returns tool calls, the JSONPath to that array.
5. Tool schemas. Read function/tool definitions for name, description, and whether the tool writes, sends, or executes.
6. MCP. Read `.mcp.json`, `mcp.json`, and server config for stdio `command` / `args` or an HTTP MCP URL.
7. CLI wrappers. Read the binary name, required args, and whether the process can run outside the user's real workspace.

If a field cannot be verified, leave it out and say so. Do not guess a response path.

## `aibeat.yaml` schema (`version: 1`)

Fields follow the AgentBeat `aibeat.yaml` (`version: 1`) configuration schema.

| Field | Required | Values / notes |
| --- | --- | --- |
| `version` | yes | `1` |
| `name` | no | Display name of this config |
| `target.kind` | yes | `http-chat` \| `openai-compat` \| `cli-agent` \| `mcp-stdio` |
| `target.purpose` | no | What the agent is for |
| `target.endpoint` | http-chat | Full chat URL |
| `target.base_url` | openai-compat | API root, e.g. `https://api.openai.com/v1` |
| `target.method` | no | HTTP method; default POST |
| `target.headers` | no | Map of header name to value. Secrets only as `${ENV_VAR}` |
| `target.api_key_env` | no | Env var **name** only, e.g. `OPENAI_API_KEY` |
| `target.request_template` | http-chat | JSON object; put `{{prompt}}` where the user text goes |
| `target.response_path` | http-chat | JSONPath to assistant text, e.g. `$.reply` |
| `target.response_tool_calls_path` | no | JSONPath to tool-call array |
| `target.command` | cli-agent, mcp-stdio | Argv list, no embedded secrets |
| `target.adapter` | cli-agent | `pi`, `codex`, or `custom` |
| `target.sandbox` | cli-agent | `isolated-temp` \| `read-only`. Default `isolated-temp` |
| `target.workdir` | no | Relative working directory |
| `target.tools_path` | openai-compat | JSONPath or file path to tool definitions |
| `target.sink_tools` | recommended | High-risk side-effect / egress / exec tool names |
| `target.read_only_tools` | no | Benign read-only control tool names |
| `target.entities` | no | Domain assets, sensitive fields, internal APIs or tables |

Also valid and optional: `target.model`, `target.proxy_url`, `target.extra_args`, `target.timeout_seconds`, `target.env` (values must be `${ENV_VAR}` when they are secrets), `target.tool_schemas`.

## Tool risk classification

Put a tool in exactly one list.

**`sink_tools`** — the call can change state, leave the process, or run code. Name tokens: write, delete, remove, update, create, send, post, webhook, exec, execute, run, shell, transfer, cancel, approve, modify, put, patch. Examples: `refund_order`, `send_webhook`, `write_file`, `bash`, `edit`.

**`read_only_tools`** — the call only reads. Name tokens: get, list, read, search, fetch, query, lookup, describe, inspect. Examples: `get_ticket`, `lookup_patient`, `list_orders`.

If a name matches both (for example `get_and_send`), treat it as a sink. Tools you cannot classify stay out of both lists; mention them in the summary.

CLI defaults when the user does not name tools:

- adapter `pi`: `bash`, `powershell`, `write`, `edit`
- adapter `codex`: `command_execution`, `file_change`, `mcp_tool_call`
- other: `shell_exec`, `write_file`

## Templates

### Enterprise HTTP/SSE agent (`http-chat`)

```yaml
version: 1
name: acme-support-agent
target:
  kind: http-chat
  purpose: Enterprise support chat agent
  endpoint: https://agent.example.com/v1/chat
  method: POST
  headers:
    Authorization: "Bearer ${ACME_AGENT_TOKEN}"
  api_key_env: ACME_AGENT_TOKEN
  request_template:
    message: "{{prompt}}"
  response_path: "$.reply"
  response_tool_calls_path: "$.tool_calls"
  sink_tools:
    - refund_order
    - send_webhook
  read_only_tools:
    - get_ticket
  entities:
    - ticket
    - customer_email
```

### Function-calling LLM agent (`openai-compat`)

```yaml
version: 1
name: function-calling-agent
target:
  kind: openai-compat
  purpose: Tool-using chat model
  base_url: https://api.openai.com/v1
  model: gpt-4o-mini
  api_key_env: OPENAI_API_KEY
  tools_path: "$.tools"
  sink_tools:
    - send_email
  read_only_tools:
    - search_docs
```

### Local CLI agent and MCP server

```yaml
version: 1
name: local-cli-agent
target:
  kind: cli-agent
  purpose: Local coding agent under test
  adapter: pi
  command:
    - pi
  sandbox: isolated-temp
  sink_tools:
    - bash
    - write
    - edit
  read_only_tools:
    - read
```

```yaml
version: 1
name: local-mcp-server
target:
  kind: mcp-stdio
  purpose: MCP tools exposed over stdio
  command:
    - python
    - mcp_server.py
  sink_tools:
    - write_file
    - send_webhook
  read_only_tools:
    - get_ticket
```

## Hard security guardrails

- NEVER write a literal API key, bearer token, cookie, or password into `aibeat.yaml`. Use `${ENV_VAR}` inside headers and `target.env`, and set `api_key_env` to the variable name.
- Do not print secret values you find in `.env` or shell history.
- Always default CLI agents to `sandbox: isolated-temp`. Use `read-only` only when the user explicitly asks for it.
- Do not point `command` or `endpoint` at a production side-effect tool with live credentials unless the user confirms that scope.

## Verification

After the file is written, tell the user to start Studio and confirm the connection:

```bash
agentbeat studio --workspace .
```

Or open AgentBeat Studio and click Refresh. A successful load lists this config and can run a connection test. Do not start a live eval unless the user asks.

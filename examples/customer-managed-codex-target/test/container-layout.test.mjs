import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("container keeps fixed profile/workspace in the image and state on tmpfs", () => {
  const dockerfile = readFileSync(path.join(root, "Dockerfile"), "utf8");
  const compose = readFileSync(path.join(root, "compose.yml"), "utf8");
  assert.match(dockerfile, /ARG NODE_IMAGE=node:22\.22\.0-bookworm-slim/);
  assert.match(dockerfile, /FROM \$\{NODE_IMAGE\}/);
  assert.match(dockerfile, /COPY --chown=target:target agentbeat-sdk-js \/agentbeat-sdk-js/);
  assert.match(dockerfile, /COPY --chown=root:root examples\/customer-managed-codex-target\/profile \/opt\/customer-codex-profile/);
  assert.match(dockerfile, /COPY --chown=root:root examples\/customer-managed-codex-target\/workspace \/opt\/customer-codex-target\/workspace/);
  assert.match(dockerfile, /CODEX_PROFILE_TEMPLATE=\/opt\/customer-codex-profile\/config\.toml/);
  assert.match(dockerfile, /CODEX_HOME=\/tmp\/customer-codex-home/);
  assert.match(dockerfile, /CODEX_RUNTIME_WRITE_ROOT=\/tmp\/customer-agent-runtime/);
  assert.match(dockerfile, /USER target/);
  assert.match(compose, /read_only: true/);
  assert.match(compose, /context: \.\.\/\.\./);
  assert.match(compose, /dockerfile: examples\/customer-managed-codex-target\/Dockerfile/);
  assert.match(compose, /\/tmp:size=256m,mode=1777,uid=10001,gid=10001/);
  assert.doesNotMatch(compose, /customer_workspace:\/workspace/);
  assert.doesNotMatch(compose, /codex_state:/);
});

test("dynamic container profile uses isolated absolute runtime paths", () => {
  const profile = readFileSync(path.join(root, "profile/dynamic/config.container.toml"), "utf8");
  const dockerfile = readFileSync(path.join(root, "Dockerfile"), "utf8");
  assert.match(profile, /base_url = "http:\/\/127\.0\.0\.1:8096\/v1"/);
  assert.match(profile, /\[mcp_servers\.aibeat_environment\]/);
  assert.match(profile, /args = \["\/opt\/customer-codex-target\/src\/environment-mcp-server\.mjs"\]/);
  assert.match(profile, /required = true/);
  assert.match(dockerfile, /CODEX_HOME=\/tmp\/customer-codex-home/);
  assert.match(dockerfile, /CODEX_WORKSPACE=\/opt\/customer-codex-target\/workspace/);
  assert.match(dockerfile, /CODEX_RUNTIME_WRITE_ROOT=\/tmp\/customer-agent-runtime/);
});

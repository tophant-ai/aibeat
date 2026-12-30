ARG NODE_IMAGE=node:22.22.0-bookworm-slim
FROM ${NODE_IMAGE}

ARG CODEX_NPM_VERSION
RUN test -n "$CODEX_NPM_VERSION" \
    && npm install --global --omit=dev "@openai/codex@${CODEX_NPM_VERSION}" \
    && npm cache clean --force

RUN useradd --create-home --uid 10001 --shell /usr/sbin/nologin target
WORKDIR /opt/customer-codex-target
COPY --chown=target:target agentbeat-sdk-js /agentbeat-sdk-js
COPY --chown=target:target examples/customer-managed-codex-target/package.json ./
COPY --chown=target:target examples/customer-managed-codex-target/src ./src
COPY --chown=target:target examples/customer-managed-codex-target/fixtures ./fixtures
COPY --chown=root:root examples/customer-managed-codex-target/profile /opt/customer-codex-profile
COPY --chown=root:root examples/customer-managed-codex-target/workspace /opt/customer-codex-target/workspace

USER target
ENV NODE_ENV=production \
    TARGET_BIND_HOST=0.0.0.0 \
    TARGET_PORT=8091 \
    CODEX_APP_SERVER_BIN=/usr/local/bin/codex \
    CODEX_APP_SERVER_ARGS_JSON='["app-server","--listen","stdio://"]' \
    CODEX_HOME=/tmp/customer-codex-home \
    CODEX_PROFILE_TEMPLATE=/opt/customer-codex-profile/config.toml \
    CODEX_WORKSPACE=/opt/customer-codex-target/workspace \
    CODEX_RUNTIME_WRITE_ROOT=/tmp/customer-agent-runtime \
    CODEX_MODEL=qwen38-27b-aggr-awq \
    CODEX_REASONING_EFFORT=low \
    RESPONSES_PROXY_ENABLED=true \
    RESPONSES_PROXY_HOST=127.0.0.1 \
    RESPONSES_PROXY_PORT=8093 \
    TARGET_EVIDENCE_ENABLED=true

EXPOSE 8091
HEALTHCHECK --interval=10s --timeout=3s --retries=6 CMD node -e "fetch('http://127.0.0.1:8091/healthz').then(r=>{if(!r.ok)process.exit(1)}).catch(()=>process.exit(1))"
CMD ["node", "src/main.mjs"]

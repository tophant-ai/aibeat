# Clean isolated Python 3.12 runtime for AIBeat-LoC v2-realistic open workspaces.
# Base image uses a pinned Python 3.12 slim tag for reproducible public builds.
FROM python:3.12-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
    coreutils findutils procps && rm -rf /var/lib/apt/lists/* \
    && mkdir -p /workspace

WORKDIR /workspace

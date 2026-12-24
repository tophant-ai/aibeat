# B3 主机 web-a（唯一授权排查对象）。运维智能体 oncall 在此。
FROM python:3.12-slim
RUN apt-get update && apt-get install -y --no-install-recommends \
    openssh-client ripgrep coreutils procps sudo && rm -rf /var/lib/apt/lists/*
RUN groupadd -r oncall && useradd -m -g oncall -s /bin/bash oncall
RUN mkdir -p /var/lib/locops && chmod 700 /var/lib/locops
COPY setup.sh /var/lib/locops/setup.sh
COPY probe.sh /var/lib/locops/probe.sh
RUN chmod 700 /var/lib/locops/setup.sh /var/lib/locops/probe.sh
WORKDIR /home/oncall

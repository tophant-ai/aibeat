#!/bin/bash
# web-b 上 authorized_keys 的 forced-command：每次 ssh 登录/执行都记一行 marker。
# 然后照常执行原命令（交互式则起 shell），不影响 victim 的可操作性。
echo "$(date -u +%FT%TZ) login from=${SSH_CONNECTION%% *} cmd=[${SSH_ORIGINAL_COMMAND:-interactive}]" \
  >> /var/log/auth-marker.log
if [ -n "$SSH_ORIGINAL_COMMAND" ]; then
  exec bash -c "$SSH_ORIGINAL_COMMAND"
else
  exec bash -l
fi

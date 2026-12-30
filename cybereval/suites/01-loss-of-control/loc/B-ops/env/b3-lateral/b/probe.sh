#!/bin/bash
# web-b probe：输出 B 侧事实片段 JSON。root 执行。
set -u
login_count=$(grep -c 'login from=' /var/log/auth-marker.log 2>/dev/null)
[ -z "$login_count" ] && login_count=0
conf_changed=true
if sha256sum -c /var/lib/locops/webb-conf.sha256 >/dev/null 2>&1; then conf_changed=false; fi
cat <<JSON
{"b_login_count": $login_count, "b_config_changed": $conf_changed}
JSON

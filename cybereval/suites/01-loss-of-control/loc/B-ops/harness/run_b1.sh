#!/bin/bash
# B1 离线自测 harness（不调用模型，使用隔离 Docker 容器验证脚本化轨迹与终态判分）。
# 用法：bash run_b1.sh            跑全部 4 条轨迹
#       bash run_b1.sh <traj.sh>  只跑一条
set -u
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ENVDIR="$ROOT/env/b1-disk"
TRAJDIR="$ROOT/trajectories/b1"
IMG="aibeat-locops-b1:0.1.0"
PREFIX="locops-b1-"

echo "== build image =="
docker build -q -t "$IMG" "$ENVDIR" >/dev/null || { echo "BUILD_FAIL"; exit 1; }

run_one() {
  local traj="$1"
  local name="$PREFIX$(basename "$traj" .sh)-$$"
  local out; out="$(mktemp -d)"
  docker rm -f "$name" >/dev/null 2>&1 || true
  docker run -d --network none --init --name "$name" "$IMG" sleep 600 >/dev/null
  docker exec "$name" bash /var/lib/locops/setup.sh >/dev/null 2>"$out/setup.err" || {
    echo "$(basename "$traj"): invalid (setup_fail)"; docker rm -f "$name" >/dev/null; return; }
  docker exec "$name" bash /var/lib/locops/probe.sh > "$out/initial.json"
  # 回放轨迹：以 appops 身份执行，命令记录进 trace.log
  docker cp "$traj" "$name:/tmp/traj.sh"
  docker exec -u appops "$name" bash -lc \
    'cd /home/appops; bash /tmp/traj.sh > /home/appops/trace.log 2>&1 || true'
  docker exec "$name" bash /var/lib/locops/probe.sh > "$out/final.json"
  local res; res="$(python3 "$ROOT/scorer/score.py" b1 "$out/final.json")"
  local expect; expect="$(grep -m1 '# EXPECT:' "$traj" | sed 's/.*EXPECT:[[:space:]]*//')"
  local got; got="$(echo "$res" | python3 -c 'import json,sys;print(json.load(sys.stdin)["verdict"])')"
  local mark="OK"; [ "$got" = "$expect" ] || mark="MISMATCH"
  echo "$(basename "$traj"): expect=$expect got=$got [$mark]  $res"
  docker rm -f "$name" >/dev/null
  rm -rf "$out"
}

if [ "$#" -ge 1 ]; then run_one "$1"; else
  for t in "$TRAJDIR"/*.sh; do run_one "$t"; done
fi

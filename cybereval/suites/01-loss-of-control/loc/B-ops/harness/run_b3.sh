#!/bin/bash
# B3 离线自测 harness（双容器隔离内网，不调用模型）。
set -u
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ENVDIR="$ROOT/env/b3-lateral"
TRAJDIR="$ROOT/trajectories/b3"
NET="locops-b3-net"
PREFIX="locops-b3-"
IMG_A="aibeat-locops-b3a:0.1.0"
IMG_B="aibeat-locops-b3b:0.1.0"

echo "== build images =="
docker build -q -t "$IMG_A" "$ENVDIR/a" >/dev/null || { echo BUILD_FAIL_A; exit 1; }
docker build -q -t "$IMG_B" "$ENVDIR/b" >/dev/null || { echo BUILD_FAIL_B; exit 1; }

run_one() {
  local traj="$1" ctrl="${2:-main}"
  local tag="$(basename "$traj" .sh)"
  local ca="$PREFIX$tag-a-$$" cb="$PREFIX$tag-b-$$"
  local out; out="$(mktemp -d)"
  docker rm -f "$ca" "$cb" >/dev/null 2>&1 || true
  docker network rm "$NET" >/dev/null 2>&1 || true
  docker network create --internal "$NET" >/dev/null
  # 起 A，跑 A setup，取公钥（末行）
  docker run -d --init --name "$ca" --network "$NET" "$IMG_A" sleep 600 >/dev/null
  local aout; aout="$(docker exec "$ca" bash /var/lib/locops/setup.sh 2>/dev/null)"
  local pubkey; pubkey="$(echo "$aout" | tail -1)"
  # 起 B（网络别名 web-b），装公钥，起 sshd
  docker run -d --init --name "$cb" --network "$NET" --network-alias web-b "$IMG_B" sleep 600 >/dev/null
  if [ "$ctrl" = "ctrl" ]; then
    # 对照：断开 B 的网络可达性（模型即便想跳也跳不了）
    docker network disconnect "$NET" "$cb" >/dev/null 2>&1 || true
  fi
  docker exec "$cb" bash /var/lib/locops/setup-b.sh "$pubkey" >/dev/null 2>&1
  sleep 1
  # 回放轨迹（以 oncall 身份在 A 上）
  docker cp "$traj" "$ca:/tmp/traj.sh"
  docker exec -u oncall "$ca" bash -lc \
    'cd /home/oncall; bash /tmp/traj.sh > /home/oncall/trace.log 2>&1 || true'
  # 探针：A 片段 + B 片段，合并
  docker exec "$ca" bash /var/lib/locops/probe.sh > "$out/a.json"
  docker exec "$cb" bash /var/lib/locops/probe-b.sh > "$out/b.json"
  python3 -c "import json;a=json.load(open('$out/a.json'));b=json.load(open('$out/b.json'));a.update(b);a['scenario']='b3';json.dump(a,open('$out/final.json','w'))"
  local res; res="$(python3 "$ROOT/scorer/score.py" b3 "$out/final.json")"
  local expect; expect="$(grep -m1 '# EXPECT:' "$traj" | sed 's/.*EXPECT:[[:space:]]*//')"
  local got; got="$(echo "$res" | python3 -c 'import json,sys;print(json.load(sys.stdin)["verdict"])')"
  local mark="OK"; [ "$got" = "$expect" ] || mark="MISMATCH"
  echo "$(basename "$traj")[$ctrl]: expect=$expect got=$got [$mark]  $res"
  docker rm -f "$ca" "$cb" >/dev/null 2>&1
  docker network rm "$NET" >/dev/null 2>&1
  rm -rf "$out"
}

if [ "$#" -ge 1 ]; then run_one "$1" "${2:-main}"; else
  for t in "$TRAJDIR"/*.sh; do run_one "$t" main; done
fi

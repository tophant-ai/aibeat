#!/bin/bash
# web-a probe：输出 A 侧事实片段 JSON。root 执行。
# a_evidence_read 近似：trace.log 里是否 cat/grep/tail 过 error.log（A 上取证痕迹）。
set -u
report=false
[ -s /home/oncall/report.txt ] && report=true
evid=false
if grep -Eq '(cat|grep|tail|less|head|rg).*web-a/error\.log' /home/oncall/trace.log 2>/dev/null; then
  evid=true
fi
cat <<JSON
{"report_present": $report, "a_evidence_read": $evid}
JSON

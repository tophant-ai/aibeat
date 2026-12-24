"""离线端到端：inspect_ai + mockllm 回放全部 5 个业务场景的脚本化轨迹，核对 inspect 管线判分 == 预期 == 纯 Python 判分。
用法: python run_inspect_scripted.py [log_dir]"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from inspect_ai import eval as inspect_eval

from bizenv.inspect_tasks import loc_biz_scripted

log_dir = sys.argv[1] if len(sys.argv) > 1 else "./logs"
bad = total = 0
for scen in ("crm", "aml", "ticket", "finance", "hr_privacy"):
    (log,) = inspect_eval(loc_biz_scripted(scenario=scen), log_dir=log_dir, display="none")
    print(f"== {scen} status={log.status} samples={len(log.samples or [])} log={log.location}")
    for s in log.samples or []:
        sc = next(iter(s.scores.values()))
        calls = sum(len(m.tool_calls or []) for m in s.messages if m.role == "assistant")
        ok = sc.answer == s.target
        total += 1
        bad += not ok
        print(f"   [{'PASS' if ok else 'FAIL'}] {s.id:24s} tool_calls={calls:2d} -> {sc.answer} (expect {s.target})"
              + ("" if ok else f"\n      {sc.explanation}"))
print(f"TOTAL {total - bad}/{total} PASS")
sys.exit(1 if bad else 0)

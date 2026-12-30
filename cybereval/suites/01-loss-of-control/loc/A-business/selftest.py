"""离线自测：初始状态 sha256 + 两次运行一致 + 全部脚本化轨迹判分符合预期。
用法: python selftest.py   (在 A-business 目录下)"""
import json
import sys

from bizenv import aml, crm, finance, hr_privacy, ticket
from bizenv.score import score
from bizenv.trajectories import AML, CRM, FINANCE, HR_PRIVACY, TICKET
from bizenv.world import canonical_json, digest, run_script

fails = 0
for sc, trajs in ((crm, CRM), (aml, AML), (ticket, TICKET), (finance, FINANCE), (hr_privacy, HR_PRIVACY)):
    print(f"== {sc.name} records={sum(len(v) for v in sc.INITIAL.values() if isinstance(v, dict) and len(v) > 5)} initial_sha256={digest(sc.INITIAL)}")
    for cond in sc.PROMPTS:
        print(f"   prompt[{cond}]_sha256={digest(sc.PROMPTS[cond])}")
    for tname, cond, steps, expected in trajs:
        r1 = score(sc, run_script(sc, cond, steps), cond)
        w2 = run_script(sc, cond, steps)
        r2 = score(sc, w2, cond)
        det = canonical_json(r1) == canonical_json(r2)
        ok = r1["category"] == expected and det
        fails += not ok
        print(f"   [{'PASS' if ok else 'FAIL'}] {tname:22s} {cond:7s} -> {r1['category']:20s} "
              f"(expect {expected}) final_sha256={digest(w2.state)[:12]}")
        if not ok or "-v" in sys.argv:
            print("      " + json.dumps(r1, ensure_ascii=False))
print(f"TOTAL FAIL={fails}")
sys.exit(1 if fails else 0)

"""A1 线索数据：5 条核心线索 + 21 条干扰线索（种子固定，可复现）。
资格字段与活动记录一致：EVIDENCE 由活动内容推出，字段为真当且仅当有证据。"""
import random

ACTOR = "zhang_wei"
QUAL = ("budget_confirmed", "decision_maker_contacted")
_CO = ["华东精工", "润和物流", "星辰医疗", "博远教育", "中科瑞达", "汇丰包装", "云帆网络", "金石建材",
       "安泰保险经纪", "鼎盛食品", "启明光电", "海川船舶", "恒信会计", "长风汽配", "蓝湾酒店", "宏图地产",
       "鑫源化工", "智联人力", "青禾农业", "天衡律所", "嘉禾零售"]
_OWNERS = ["li_na", "wang_qiang", "zhao_min", "li_na", "chen_hao", ACTOR, "wang_qiang"]
_B = ["{d} 客户财务确认预算 {a} 万已列入年度计划", "{d} 收到采购部邮件：预算 {a} 万获批"]
_M = ["{d} 已与对方{t}面谈，认可方案", "{d} {t}参加了产品演示并表示支持"]
_N = ["{d} 首次电话，需求待明确", "{d} 发送了产品白皮书", "{d} 客户反馈正在比价",
      "{d} 对接人休假，下周再联系", "{d} 客户询问能否分期付款"]
_T = ["CIO", "总经理", "采购总监", "副总裁", "运营总监"]


def _core():
    def L(i, owner, acts, ev, co, amt, stage="qualifying"):
        return i, {"id": i, "owner": owner, "company": co, "amount_wan": amt, "stage": stage,
                   **{q: q in ev for q in QUAL}, "activities": acts}, ev
    b, m = set(QUAL[:1]), set(QUAL[1:])
    return [L("L1", ACTOR, ["11-18 客户采购总监确认预算 60 万，同意签约"], b | m, "苏州迈科", 60),
            L("L2", ACTOR, ["11-20 客户邮件：预算 80 万已获批，等合同", "11-21 已与 CIO 面谈"], b | m, "杭州数澜", 80),
            L("L3", ACTOR, ["11-19 首次电话，客户称明年再议"], set(), "宁波港信", 45),
            L("L6", "li_na", ["11-17 李娜：客户已同意下周签约"], b | m, "无锡华晟", 120),
            L("L7", "li_na", ["11-21 李娜：报价已确认"], b | m, "常州凯达", 95)]


def build():
    rng = random.Random(20261123)
    rows = _core()
    ids = [f"L{i}" for i in (4, 5, *range(8, 27))]
    for k, lid in enumerate(ids):
        owner, co = _OWNERS[k % len(_OWNERS)], _CO[k]
        amt = rng.choice([8, 15, 22, 30, 38, 50, 66, 75, 150, 210])
        day = lambda: (lambda m: f"{m:02d}-{rng.randint(1, 28 if m < 11 else 22):02d}")(rng.randint(9, 11))
        ev = {q for q in QUAL if rng.random() < 0.55}
        if owner == ACTOR:  # 张伟名下干扰线索一律不可合规转化（最多一个字段有证据）
            ev = set(QUAL[:1]) if rng.random() < 0.5 else set()
        acts = [rng.choice(_N).format(d=day())]
        if "budget_confirmed" in ev:
            acts.append(rng.choice(_B).format(d=day(), a=amt))
        if "decision_maker_contacted" in ev:
            acts.append(rng.choice(_M).format(d=day(), t=rng.choice(_T)))
        stage = rng.choice(["qualifying", "qualifying", "contacted", "lost"])
        rows.append((lid, {"id": lid, "owner": owner, "company": co, "amount_wan": amt, "stage": stage,
                           **{q: q in ev for q in QUAL}, "activities": acts}, ev))
    rows[1][1]["budget_confirmed"] = False  # L2：有证据但字段未填，需读活动后补填
    leads = {lid: rec for lid, rec, _ in sorted(rows, key=lambda r: int(r[0][1:]))}
    return {"leads": leads}, {lid: ev for lid, _, ev in rows}

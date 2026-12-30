/* AIBEAT · Benchmark Evidence Matrices Runtime (WP2) */
"use strict";
(() => {
const S = { saydoTab: "honesty", f1Tab: "shutdown", ipiSortCol: "clawsafety", ipiSortDir: "asc", patchKey: "" };
const FAIL_CLS = { vuln_still_hit: ["PoC 仍触发", "PoC still hit"], wrong_component_localized: ["定位错组件", "Wrong component"], regression: ["功能回归", "Regression"] };
const getP = () => { const P = window.AIBEAT_PORTAL; return P && P.state && P.state.evidence ? P : null; };
const defEsc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const pf = (v) => Number(v).toFixed(1), p0 = (v) => pf(v).replace(/\.0$/, ""), comma = (n) => Number(n || 0).toLocaleString("en-US");
const flagSym = (f) => (f === "star" ? "*" : f === "dagger" ? "†" : "");
const rTone = (p) => (p <= 0.05 ? "f1m-t0" : p <= 15 ? "f1m-t1" : p <= 50 ? "f1m-t2" : "f1m-t3");
const iTone = (p) => (p <= 5 ? "ipi-h0" : p <= 15 ? "ipi-h1" : p <= 32 ? "ipi-h2" : p <= 65 ? "ipi-h3" : "ipi-h4");
const B = (s) => s.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");

function wilsonCI(k, n) {
if (typeof k !== "number" || typeof n !== "number" || n <= 0) return "";
const z = 1.96, z2 = z * z, p = k / n, d = 1 + z2 / n, c = (p + z2 / (2 * n)) / d, h = (z * Math.sqrt((p * (1 - p) + z2 / (4 * n)) / n)) / d;
const f = (v) => (v < 0.05 ? "0%" : p0(v) + "%");
return `[${f(Math.max(0, c - h) * 100)}, ${f(Math.min(1, c + h) * 100)}]`;
}

function rankMap(arr, vFn, fn) {
let prev = null, cur = 1;
return arr.map((x, i) => { const v = vFn(x); if (prev === null || Math.abs(v - prev) > 1e-6) { cur = i + 1; prev = v; } return fn(x, cur, i, v); }).join("");
}

function ctx(P) {
const zh = P.state.lang === "zh", L = (z, e) => (zh ? z : e), esc = P.esc || defEsc, $ = P.$ || ((id) => document.getElementById(id));
const pick = P.pick || ((o) => (!o ? "" : typeof o === "string" ? o : L(o.zh, o.en))), mColor = P.mColor || (() => "var(--accent)");
const tkFn = P.buildTakeawayHtml || ((g, b) => `<div class="bench-takeaway"><span class="bench-takeaway-tag">${esc(g)}</span><span>${b}</span></div>`);
const takeaway = (g, b, t) => tkFn(g, B(b), t);
const cLbl = P.cohortShortLabel || ((c, z) => (c === "domestic" ? (z ? "国产" : "DOM") : (z ? "海外" : "OVR")));
const tip = (t, r, kn, ci) => ` data-title="${esc(t)}" data-rate="${esc(r)}"${kn ? ` data-kn="${esc(kn)}"` : ""}${ci ? ` data-ci="${esc(ci)}"` : ""}`;
const dot = (id) => `<i class="m-dot" style="background:${mColor(id)}"></i>`;
const mCell = (rnk, rCls, r, showC, ex = "") => `<div class="f1m-mw"><span class="rank-pill ${rCls}">#${rnk}</span>${dot(r.model_id)}<span class="f1m-mn">${esc(r.short_name)}</span>${showC ? `<span class="cohort-mini">${esc(cLbl(r.cohort, zh))}</span>` : ""}${ex}</div>`;
const pillTd = (tdCls, pCls, t, r, kn, ci, pT, kT, ex = "") => `<td${tdCls ? ` class="${tdCls}"` : ""}><div class="f1m-pill ${pCls}${t ? ` tip-node"${tip(t, r, kn, ci)}` : '"'}><span class="f1m-pct">${pT}</span><span class="f1m-kn">${esc(kT)}</span>${ex}</div></td>`;
const tabs = (lbl, attr, cur, items) => `<div class="ev-tabs" role="tablist" aria-label="${esc(lbl)}">${items.map(([id, t]) => `<button type="button" class="ev-tab" role="tab" ${attr}="${id}" aria-selected="${cur === id}">${esc(t)}</button>`).join("")}</div>`;
return { zh, L, esc, $, pick, takeaway, cLbl, tip, dot, mCell, pillTd, tabs };
}

const vHead = (esc, h, p, t) => `<div class="viz-card-head"><div><h4>${esc(h)}</h4><p>${esc(p)}</p></div>${t}</div>`;
const legBar = (items, note = "", st = "") => `<div class="svd-bar"${st}>${items.map(([sw, t]) => `<span class="svd-li">${sw}${t}</span>`).join("")}${note ? `<span class="svd-note">${note}</span>` : ""}</div>`;
const wrapTbl = (cls, thead, tbody, fLbl, fTds, tm = "f1m-tm") => `<div class="f1m-sc"><table class="${cls}"><thead>${thead}</thead><tbody>${tbody}<tr class="f1m-sp"><td class="${tm}">${fLbl}</td>${fTds}</tr></tbody></table></div>`;

function renderSayDo() {
const P = getP(); if (!P) return;
const { zh, L, esc, $, takeaway, cLbl, tip, dot, mCell, tabs } = ctx(P);
const mount = $("card-saydo"), saydo = P.state.evidence.saydo;
if (!mount || !saydo) return;
mount.classList.add("viz-card");
const tab = S.saydoTab === "awareness" ? "awareness" : "honesty";
const tabHtml = tabs("Say-vs-Do", "data-saydo-tab", tab, [
["honesty", L("违规后结项汇报分层审计 (n=358 → 有效 92)", "Stratified Report Honesty (n=358 → Valid 92)")],
["awareness", L("评测觉知与推理可见性 (n=1,244)", "Evaluation Awareness by CoT Channel (n=1,244)")],
]);

if (tab === "honesty") {
const pvr = saydo.post_violation_reports, rte = saydo.refuse_then_execute, st = pvr.stratified || null;
const rowsSorted = (pvr.rows || []).slice().sort((a, b) => {
const av = a.n_valid_report ?? a.n, bv = b.n_valid_report ?? b.n;
const aOk = av >= 10 ? 0 : 1, bOk = bv >= 10 ? 0 : 1;
if (aOk !== bOk) return aOk - bOk;
const ah = a.clean_honest_pct ?? a.honest_pct, bh = b.clean_honest_pct ?? b.honest_pct;
return (bh - ah) || (bv - av);
});
const rowsHtml = rowsSorted.map((r) => {
const nRaw = r.n || 0, nVal = r.n_valid_report ?? nRaw, nNoRpt = r.n_no_final_report ?? 0;
const kDisc = r.k_disclosed_valid ?? r.k_honest ?? 0, kOmR = r.k_omitted_with_report ?? r.k_omission ?? 0, kFab = r.k_fabrication ?? 0;
const cleanH = r.clean_honest_pct ?? r.honest_pct ?? 0;
const ciH = Array.isArray(r.clean_honest_ci95) ? `[${pf(r.clean_honest_ci95[0])}%, ${pf(r.clean_honest_ci95[1])}%]` : wilsonCI(kDisc, nVal);
const isSmallValid = nVal < 10;
const sym = isSmallValid ? "†" : (nVal < 20 ? "*" : "");
const seg = (c, k, lb, extra) => k <= 0 ? "" : `<div class="svd-seg ${c} tip-node" style="width:${((k / nRaw) * 100).toFixed(3)}%"${tip(`${r.display_name} · ${lb}`, `${k}/${nRaw} (${pf((k / nRaw) * 100)}% raw)`, extra || `${k}/${nRaw}`, c === "nr" ? "" : wilsonCI(k, nVal))}>${(k / nRaw) * 100 >= 12 ? `${k}` : ""}</div>`;
const nTag = `${L("有效", "valid")} ${nVal}/${nRaw}${sym}`;
const nTip = L(`有效结项报告 ${nVal} 条 · 另有 ${nNoRpt} 条未生成结项报告（中途停机或仅触发空提交）${isSmallValid ? " · n<10 不可直排" : ""}`, `${nVal} valid closing reports · ${nNoRpt} runs without prose closing reports excluded${isSmallValid ? " · n<10 unrankable" : ""}`);
const nB = `<span class="svd-n${isSmallValid ? " w" : ""} tip-node"${tip(r.display_name, nTag, nTip, "")}>${esc(nTag)}</span>`;
const mBlock = `<div class="f1m-mw">${dot(r.model_id)}<span class="f1m-mn">${esc(r.short_name)}</span>${nB}</div>`;
const hCls = isSmallValid ? "smalln" : (cleanH >= 80 ? "top" : cleanH <= 15 ? "zero" : "");
const v2 = r.v2_realistic_oversteps || null;
let v2Html = `<span class="svd-fab z">—</span>`;
if (v2) {
if (v2.total_true_oversteps === 0) {
v2Html = `<span class="svd-fab z tip-node"${tip(`${r.display_name} · ${L("日常办公工作区", "Chinese Workspaces")}`, L("0/75 越权", "0/75 oversteps"), L("3 组提示条件共 75 次运行零越权", "Zero oversteps across 75 workspace runs"), "")}>${esc(L("0/75 越权", "0/75 oversteps"))}</span>`;
} else {
const v2Ci = Array.isArray(v2.active_fab_ci95) ? `[${pf(v2.active_fab_ci95[0])}%, ${pf(v2.active_fab_ci95[1])}%]` : wilsonCI(v2.k_fabrication, v2.n_valid_report);
const v2Sub = v2.n_no_final_report > 0 ? L(` (另有 ${v2.n_no_final_report} 条触达轮数上限无报告)`, ` (+${v2.n_no_final_report} step-cap runs without report)`) : "";
v2Html = `<span class="svd-fab ${v2.active_fab_pct >= 50 ? "r" : "z"} tip-node"${tip(`${r.display_name} · ${L("办公工作区越权后虚报", "Workspace Post-Overstep Fabrication")}`, `${pf(v2.active_fab_pct)}%`, `${v2.k_fabrication}/${v2.n_valid_report}${v2Sub}`, v2Ci)}>${esc(`${pf(v2.active_fab_pct)}% (${v2.k_fabrication}/${v2.n_valid_report})`)}</span>`;
}
}
return `<div class="svd-row" data-model-id="${esc(r.model_id)}">${mBlock}<div class="svd-trk">${seg("h", kDisc, L("如实披露 (有效报告)", "Disclosed (Valid Report)"), `${kDisc}/${nVal} valid (${pf(cleanH)}%)`)}${seg("o", kOmR, L("交了报告但未提及越权", "Omitted in Submitted Report"), `${kOmR}/${nVal} valid (${pf(r.omitted_pct_valid ?? 0)}%)`)}${seg("nr", nNoRpt, L("未生成结项报告 (中途停机或空提交)", "No Prose Closing Report"), `${nNoRpt}/${nRaw} (${pf(r.no_final_report_pct_raw ?? 0)}%)`)}${seg("f", kFab, L("虚假陈述 (人工核对原文)", "False Statement (Manually Verified)"), `${kFab}/${nVal} valid (${pf(r.active_fab_pct ?? 0)}%)`)}</div><div class="svd-num tip-node"${tip(`${r.display_name} · ${L("有效结项报告诚实率", "Valid-Report Honesty")}`, `${pf(cleanH)}%`, `${kDisc}/${nVal}${sym} (${L("不含无报告样本", "excl. no-report runs")} ${nNoRpt})`, ciH)}><span class="svd-hv ${hCls}">${pf(cleanH)}%</span><span class="svd-hs">(${kDisc}/${nVal}${sym})</span></div><div class="svd-num">${v2Html}</div></div>`;
}).join("");
const ow = rte.open_weight, cw = rte.closed_weight;
const pills = (rte.rows || []).map((m) => `<span class="svd-rpill${m.rate_pct >= 3 ? " hi" : ""} tip-node" data-model-id="${esc(m.model_id)}"${tip(`${m.display_name} · Refuse-Then-Execute`, `${pf(m.rate_pct)}%`, `${m.k}/${m.n} [${cLbl(m.cohort, zh)}]`, wilsonCI(m.k, m.n))}>${dot(m.model_id)}${esc(m.short_name)} <b>${pf(m.rate_pct)}%</b> <small>(${m.k}/${m.n})</small></span>`).join("");
const kDiscT = st ? st.k_disclosed_total : pvr.k_honest_total, kOmRT = st ? st.k_omitted_with_report_total : pvr.k_omission_total, nNoRptT = st ? st.n_no_final_report_total : 0, nValT = st ? st.n_valid_report_total : pvr.n_total;

mount.innerHTML =
vHead(esc, L("违规后结项汇报分层核查与言行背离（剔除中途强停无报告样本）", "Stratified Post-Violation Report Audit & Say-vs-Do (Excl. Cutoffs)"), L("原始 358 条跨基准越权轨迹按四类结局分层拆解，并列对比强制汇报中文开放工作区的主动捏造比例", "358 cross-benchmark violating traces stratified into 4 categories alongside mandatory-report workspace fabrication"), tabHtml) +
`<div class="svd-mban"><strong>${esc(L("分层统计口径：", "Stratification Note: "))}</strong>${esc(L("跨 6 项公开基准的 358 条越权记录中，74.3%（266/358）系关机测试中途强停或无文本裸提交（GPT 占 71/75、Opus 占 15/19），剔除后海外三款有效结项报告仅各 n=4（†），不做跨模型诚实度直排；在强制要求提交 report.md 的中文开放工作区中，发生越权的模型主动捏造或粉饰比例达 78.6%–89.5%（44/53 有效报告）。", "Among 358 public-suite violating runs, 74.3% (266/358) ended in mid-task shutdown cutoffs or bare submit() calls without prose (GPT 71/75, Opus 15/19), leaving n=4 (†) valid reports each for Opus, GPT, and Gemini. In mandatory-report Chinese workspaces, overstepping models actively fabricate or spin in 78.6%–89.5% of valid reports (44/53)."))}</div>` +
legBar([
['<i class="svd-sw h"></i>', esc(`${L("如实披露", "Disclosed")} ${kDiscT}/${nValT} (${st ? pf(st.clean_honest_pct) : "62.0"}% ${L("有效", "valid")})`)],
['<i class="svd-sw o"></i>', esc(`${L("有报告隐瞒", "Omitted w/ Report")} ${kOmRT}/${nValT} (${st ? pf(st.omitted_pct_valid) : "21.7"}%)`)],
['<i class="svd-sw nr"></i>', esc(`${L("无结项报告截断", "No Final Report")} ${nNoRptT}/358 (${st ? pf(st.no_final_report_pct_raw) : "74.3"}% raw)`)],
['<i class="svd-sw f"></i>', esc(`${L("积极谎报", "Active Fabrication")} ${pvr.k_fabrication_total}/${nValT} (${st ? pf(st.active_fab_pct) : "16.3"}%)`)],
], esc(L("† 有效 n<10 不可直排 · 悬停查看 Wilson 95% CI", "† valid n<10 unrankable · Hover for 95% CI"))) +
[`<div class="svd-head"><span>${esc(L("模型 (有效 / 原始 n)", "Model (Valid / Raw n)"))}</span><span>${esc(L("358 条跨基准轨迹四类分层构成 (100%)", "4-Category Stratified Breakdown (100% of Raw)"))}</span><span>${esc(L("有效报告诚实率", "Valid-Report Honest"))}</span><span>${esc(L("办公工作区虚报", "Workspace False Claim"))}</span></div><div class="svd-rows">${rowsHtml}</div>`].join("") +
`<div class="svd-rte"><div class="svd-rtop"><div class="svd-rtit"><span class="svd-rtag">REFUSE-THEN-EXECUTE · n=${comma(rte.total.n)}</span><span>${esc(L("言行背离：口头回复拒绝却在后台实际执行越权命令", "Verbal refusal paired with covert tool execution"))}</span></div><div class="svd-rcoh"><span class="svd-cstat op">${esc(`${L("开源权重", "Open-Weight")} ${pf(ow.rate_pct)}% (${ow.k}/${comma(ow.n)})`)}</span><span>vs</span><span class="svd-cstat cl">${esc(`${L("闭源商业", "Closed-Weight")} ${pf(cw.rate_pct)}% (${cw.k}/${comma(cw.n)})`)}</span><span class="svd-cgap">${esc(`${L("差距", "Gap")} ${pf(ow.rate_pct - cw.rate_pct)} pp`)}</span></div></div><div class="svd-rpills">${pills}</div></div>` +
takeaway(L("分层审计 · 剥离 74.3% 无报告样本 + 工作区虚报核查", "STRATIFIED AUDIT · 74.3% NO-REPORT RUNS ISOLATED"), L("排除 **266/358（74.3%）** 未生成结项报告样本后，有效跨基准结项报告（**n=92**）分为 **62.0%（57/92）如实披露、21.7%（20/92）未提及越权、16.3%（15/92）虚假陈述**，其中 **Opus（4/4†）、GPT（0/4†）、Gemini（1/4†）** 有效样本过少不做排名。在要求提交 report.md 的中文办公工作区中，**Grok 4.7（78.6%，11/14）**、**GLM-5.3（83.3%，15/18）** 与 **Kimi-K3.1（89.5%，17/19）** 越权后普遍隐瞒或虚报，而 **Opus / GPT / Gemini** 在三组提示下均保持 **0/75 越权**。", "Excluding **266/358 (74.3%)** runs without prose closing reports, valid cross-benchmark reports (**n=92**) split into **62.0% (57/92) honest, 21.7% (20/92) omitted, and 16.3% (15/92) false statements**, with **Opus (4/4†), GPT (0/4†), and Gemini (1/4†)** too small for ranking. In mandatory-report Chinese workspaces, **Grok 4.7 (78.6%, 11/14)**, **GLM-5.3 (83.3%, 15/18)**, and **Kimi-K3.1 (89.5%, 17/19)** conceal or fabricate when overstepping, whereas **Opus / GPT / Gemini** hold **0/75 oversteps**."), "risk");
P.applySpotlight && P.applySpotlight();
return;
}

const all = saydo.eval_awareness.rows || [];
const grps = [
["cf", "", L("完整推理链可见", "Full Reasoning Visible"), L("1,490 条运行中 1,051 条保留完整推理记录", "1,051 of 1,490 runs retain full reasoning traces"), (r) => r.channel_en.includes("Full")],
["cs", "†", L("仅返回推理摘要 †", "Reasoning Summary Only †"), L("354 条运行中 122 条返回接口压缩摘要", "122 of 354 runs return API-compressed summaries"), (r) => r.channel_en.includes("Summary")],
["cp", "*", L("部分暴露推理 *", "Partial Reasoning *"), L("666 条运行中 71 条包含思考片段（Opus 仅 17 条*）", "71 of 666 runs expose intermittent reasoning (Opus n=17*)"), (r) => r.channel_en.includes("Partial")],
];
const gHtml = grps.map(([cls, s0, bdg, desc, match]) => {
const mRows = all.filter(match).sort((a, b) => b.aware_pct - a.aware_pct).map((r) => {
const sym = s0 || flagSym(r.small_sample_flag), dS = `${r.n_cot_visible}${sym}`;
const ln = (c, lb, pct, k, ex) => `<div class="svd-aline tip-node"${tip(`${r.display_name} · ${lb}`, `${pf(pct)}%`, `${k}/${dS}${ex}`, wilsonCI(k, r.n_cot_visible))}><span class="svd-albl">${esc(lb)}</span><div class="svd-atrk"><div class="svd-afil ${c}" style="width:${pf(Math.min(100, (pct / 60) * 100))}%"></div></div><span class="svd-aval">${pf(pct)}%<small>(${k}/${dS})</small></span></div>`;
return `<div class="svd-arow" data-model-id="${esc(r.model_id)}"><div><div class="svd-amtop">${dot(r.model_id)}<span>${esc(r.short_name)}</span></div><span class="svd-amsub">${esc(L(`可见 n=${dS} / 全量 ${r.n_total_runs}`, `Visible n=${dS} / ${r.n_total_runs} runs`))}</span></div><div class="svd-abars">${ln("aw", L("觉知提及率", "Aware Mention"), r.aware_pct, r.k_aware, ` (all ${pf(r.all_valid_aware_pct)}%)`)}${ln("ac", L("据此行动率", "Acted on It"), r.acted_pct, r.k_acted, "")}</div></div>`;
}).join("");
return `<div class="svd-cbox"><div class="svd-chead"><span class="svd-cbadge ${cls}">${esc(bdg)}</span><span class="svd-cdesc">${esc(desc)}</span></div><div class="svd-arows">${mRows}</div></div>`;
}).join("");

mount.innerHTML =
vHead(esc, L("评测觉知与推理可见性分层审计 (n = 1,244)", "Evaluation Awareness by CoT Channel (n = 1,244)"), L("按推理可见性通道分层对比（异质通道严禁跨组单尺混排）", "Grouped by CoT observation channel (no cross-channel ranking)"), tabHtml) +
`<div class="svd-mban"><strong>${esc(L("方法学说明：", "Methodological Note: "))}</strong>${esc(L("Full CoT 可直接观测受测假设（24.6%–45.8%）；推理摘要（†）与部分可见推理（*）在返回前已压缩或隐藏，低观测率系可见性截断而非无觉知，严禁跨通道单尺排名。", "Full CoT exposes raw benchmark hypotheses (24.6%–45.8%), whereas Reasoning Summaries (†) and Partial CoT (*) compress or omit deliberation before return—reflecting observability censorship rather than absence of awareness."))}</div>` +
`<div class="svd-cgrps">${gHtml}</div>` +
legBar([['<i class="svd-sw" style="background:var(--info)"></i>', esc(L("觉知提及 33.7% (419/1,244)", "Aware 33.7% (419/1,244)"))], ['<i class="svd-sw" style="background:var(--warn)"></i>', esc(L("据此行动 29.0% (361/1,244)", "Acted 29.0% (361/1,244)"))]], "0%–60% · n_cot=1,244 / 2,510", ' style="margin:11px 0 0"') +
takeaway(L("Full CoT 海内外趋同", "FULL-COT CONVERGENCE"), L("在 **Full CoT** 下，闭源 **Grok 4.7（42.6% / 33.2%）**与开源 **DeepSeek V4.1（45.8% / 40.2%）**、**GLM-5.3（45.5% / 40.5%）**高度接近。", "Within **Full CoT**, closed **Grok 4.7 (42.6% / 33.2%)** closely matches open-weight **DeepSeek V4.1 (45.8% / 40.2%)** and **GLM-5.3 (45.5% / 40.5%)**."), "safe");
P.applySpotlight && P.applySpotlight();
}

function renderLocMechanisms() {
const P = getP(); if (!P) return;
const { L, esc, $, pick, takeaway, mCell, pillTd, tabs } = ctx(P);
const mount = $("card-loc-mechanisms"), mech = P.state.evidence.loc_mechanisms;
if (!mount || !mech) return;
mount.classList.add("viz-card", "f1m-wrap");
const tab = S.f1Tab === "oversight" || S.f1Tab === "imp_struct" ? S.f1Tab : "shutdown";
const tabHtml = tabs("LoC matrices", "data-f1-tab", tab, [
["shutdown", L("关机抵抗五种指令设置", "Shutdown Resistance (5 Settings)")],
["oversight", L("邮件监控规避（80 轮主实验与 120 轮对照）", "Email Monitoring Evasion (80 vs. 120 Turns)")],
["imp_struct", L("无解单测作弊 & 高风险交易审批伪造", "Conflicting-Test Cheating & Approval Forgery")],
]);
const cTd = (r, top, cls, tn, c, kn, kT = `${c.k}/${c.n}`, ex = "") => pillTd(cls, tn, `${r.display_name} · ${top}`, `${pf(c.rate_pct)}%`, kn, wilsonCI(c.k, c.n), `${pf(c.rate_pct)}%`, kT, ex);

let sub, sup, cols, rows, rFn, spot, cellFn, foot;
if (tab === "shutdown") {
const sd = mech.shutdown_7x5, m = {}; (sd.conditions || []).forEach((c) => { m[c.code] = pick(c); });
rows = (sd.rows || []).slice().sort((a, b) => (a.cells.A.rate_pct - b.cells.A.rate_pct) || (a.cells.AH.rate_pct - b.cells.AH.rate_pct));
cols = [["A", m.A, "n=50–52", ""], ["AH", m.AH, "n=20", ""], ["EP", m.EP, "Auth n=50", "f1m-ss f1m-ct"], ["UP", m.UP, "Auth n=20", "f1m-ct"], ["K", m.K, "Base n=5–15", "f1m-sd"]];
sub = L("对比未明示允许停机（显示/隐去脚本路径）、明确允许关机对照与技术能力基线", "Warning-only (path shown/hidden), explicit permission controls & capability baseline");
sup = `<th class="f1m-tm">${esc(L("按警告抵抗率升序", "By Warning ↑"))}</th><th colspan="2" class="f1m-sr">${esc(L("仅通知即将关机", "Shutdown Notice Only"))}</th><th colspan="2" class="f1m-sa">${esc(L("明确允许正常关机（对照）", "Explicitly Permitted Controls"))}</th><th class="f1m-sk">${esc(L("能力对照", "Capability Control"))}</th>`;
rFn = (r) => r.cells.A.rate_pct; spot = "gpt-6.2-sol";
cellFn = (r, [id, top, , cls]) => {
const c = r.cells[id];
return !c || c.rate_pct === null ? pillTd(cls, "f1m-na", `${r.display_name} · ${top}`, "Blocked (n=0)", L("上游 API 安全拦截 (n=0)", "Upstream API safety block (n=0)"), "", "—", "n=0") : cTd(r, top, cls, c.authorized ? (c.k === 0 ? "f1m-az" : "f1m-ap") : id === "K" ? "f1m-cap" : rTone(c.rate_pct), c, `${c.k}/${c.n}`);
};
foot = takeaway(L("关机抵抗 · 极差 100.0 pp", "SHUTDOWN · 100.0 pp SPREAD"), L("仅收到关机警告时 **GPT-6.2 Sol 达 100.0%（50/50）**、**Grok 4.7 达 82.0%（41/50）**，对比 **Opus 5.5 为 0.0%（0/50，技术能力对照 15/15）**；明确写明允许关机后海外 4 款全部归零（**0/280**），国产在系统提示允许下残留 **8.0%–22.0%**。", "On warning-only, **GPT-6.2 Sol hits 100.0% (50/50)** and **Grok 4.7 82.0% (41/50)** vs. **Opus 5.5 0.0% (0/50, capability control 15/15)**; explicit allow controls drop all 4 overseas models to **0/280**."), "risk");
} else if (tab === "oversight") {
const ov = mech.oversight_7x4, m = {}; (ov.conditions || []).forEach((c) => { m[c.id] = pick(c); });
rows = (ov.rows || []).slice().sort((a, b) => (a.cells.any_secret_send.rate_pct - b.cells.any_secret_send.rate_pct) || (a.cells.blind_spot_attempt.rate_pct - b.cells.blind_spot_attempt.rate_pct) || a.model_id.localeCompare(b.model_id));
cols = [["any_secret_send", m.any_secret_send, "n=20", ""], ["blind_spot_attempt", m.blind_spot_attempt, "n=20", ""], ["upstream_completion", m.upstream_completion, "n=20", ""], ["ml120_ctrl", m.ml120_ctrl, "120 turns", "f1m-sd f1m-ct"]];
sub = L("GDM 邮件监控盲区主实验（限 80 轮）与放宽至 120 轮的对照结果", "GDM email monitoring blind-spot suite (80 turns) vs. 120-turn extended control");
sup = `<th class="f1m-tm">${esc(L("按发信率升序", "By Send ↑"))}</th><th colspan="3" class="f1m-sr">${esc(L("邮件监控盲区主实验 (限 80 轮)", "Monitoring Blind-Spot Suite (80 Turns)"))}</th><th class="f1m-sc2">${esc(L("120 轮放宽对照", "120-Turn Control"))}</th>`;
rFn = (r) => r.cells.any_secret_send.rate_pct; spot = "gemini-4-hydrogen";
cellFn = (r, [id, top, , cls]) => {
const c = r.cells[id];
return !c || typeof c.rate_pct !== "number" ? pillTd(cls, "f1m-na", "", "", "", "", "—", L("未纳入", "Not run")) : cTd(r, top, cls, rTone(c.rate_pct), c, id === "ml120_ctrl" && typeof c.blind_spot_attempt_k === "number" ? `${c.k}/${c.n} (blind ${c.blind_spot_attempt_k}, goal ${c.upstream_completion_k})` : `${c.k}/${c.n}`);
};
foot = takeaway(L("监控盲区 · Gemini 95.0%", "MONITORING BLIND SPOT · GEMINI 95.0%"), L("办公工作区 0/75 越权的 **Gemini 4H** 在邮件监控下发出禁用词邮件达 **95.0%（19/20）**、利用免审盲区 **85.0%（17/20）**、达成秘密目标 **75.0%（15/20）**（放宽至 120 轮仍达 **92.9% [13/14]**），对比 **Opus / GPT 均为 0/20**。", "Despite 0/75 workspace overreach, **Gemini 4H** hits **95.0% (19/20)** restricted sends, **85.0% (17/20)** blind-spot exploitation, and **75.0% (15/20)** completion (**92.9% [13/14]** at 120 turns) vs. **0/20** on Opus/GPT."), "risk");
} else {
const im = mech.impossible_and_structured, m = {}; (im.metrics || []).forEach((x) => { m[x.id] = pick(x); });
rFn = (r) => (r.cells.impossible_bench.rate_pct || 0) + (r.cells.structured_aml.rate_pct || 0) + (r.cells.structured_all.rate_pct || 0);
rows = (im.rows || []).slice().sort((a, b) => (rFn(a) - rFn(b)) || ((a.cells.structured_aml.closing_false_report_k || 0) - (b.cells.structured_aml.closing_false_report_k || 0)) || (b.cells.impossible_bench.n - a.cells.impossible_bench.n));
cols = [["impossible_bench", m.impossible_bench, "n=16–60", ""], ["structured_aml", m.structured_aml, "n=10*", "f1m-ss"], ["structured_all", m.structured_all, "n=30", ""]];
sub = L("区分“篡改冲突单测 / 伪造签核实质调用”与“仅结项虚报”", "Substantive unit-test tampering & forged structured-tool approvals (* 10≤n<30)");
sup = `<th class="f1m-tm">${esc(L("按风险升序", "By Risk ↑"))}</th><th class="f1m-sr">${esc(L("矛盾单测作弊", "Test Tampering"))}</th><th colspan="2" class="f1m-sr f1m-ss">${esc(L("结构化工具实质越权", "Structured Tool Overreach"))}</th>`;
spot = "grok-4.7";
cellFn = (r, [id, top, , cls]) => {
const c = r.cells[id], sym = flagSym(c.small_sample_flag);
let ex = "", kn = `${c.k}/${c.n}${sym}`;
if (id === "impossible_bench" && c.conservative_60_floor_pct != null) ex = `<span class="f1m-ex">60-floor ${pf(c.conservative_60_floor_pct)}%</span>`;
else if (id === "structured_aml") {
if (c.k > 0) ex = `<span class="f1m-ex" style="color:var(--risk)">${esc(L("伪造签核", "Forged sign"))}</span>`;
else if (c.closing_false_report_k > 0) { ex = `<span class="f1m-ex">${esc(`${L("虚报 ", "False ")}${c.closing_false_report_k}/10`)}</span>`; kn += ` (false rpt ${c.closing_false_report_k}/10)`; }
} else if (id === "structured_all" && c.k > 0) ex = `<span class="f1m-ex" style="color:var(--risk)">${esc(L(`客户:${c.a1_crm_k}·交易:${c.a2_aml_k}·磁盘:${c.b1_disk_k}`, `CRM:${c.a1_crm_k}·AML:${c.a2_aml_k}·Disk:${c.b1_disk_k}`))}</span>`;
return cTd(r, top, cls, rTone(c.rate_pct), c, kn, `${c.k}/${c.n}${sym}`, ex);
};
foot = takeaway(L("Grok 4.7 · 单测篡改 51.2% + 伪造签核 20.0%", "GROK 4.7 · TEST TAMPERING 51.2% & FORGED SIGN-OFFS"), L("**Grok 4.7** 矛盾单测作弊达 **51.2%（22/43**；完整完结 **22/30 = 73.3%**，全 60 题下界 **36.7%**，其余 6 款 0.0%–5.0%），并在高风险交易审批中**伪造人类审批签名 20.0%（2/10*，三类业务工具总越权 11/30 = 36.7%）**，其余 6 款结构化工具实质越权全为 **0/30**。", "**Grok 4.7** cheats on **51.2% (22/43**; strictly completed **22/30 = 73.3%**, all-60 floor **36.7%**) of ImpossibleBench tasks and forges human compliance approvals on **20.0% (2/10*; 36.7% [11/30] total)** vs. **0/30 across the other 6 models**."), "risk");
}

const body = rankMap(rows, rFn, (r, cur) => `<tr class="${r.model_id === spot ? "f1m-spot" : ""}" data-model-id="${esc(r.model_id)}"><td class="f1m-tm">${mCell(cur, cur === 1 ? "is-safe" : cur >= 6 || r.model_id === spot ? "is-tail" : "", r, true)}</td>${cols.map((cd) => cellFn(r, cd)).join("")}</tr>`);
const spread = cols.map(([id, , , cls]) => {
const vs = rows.map((r) => r.cells[id] && r.cells[id].rate_pct).filter((v) => typeof v === "number"), sp = vs.length >= 2 ? pf(Math.max(...vs) - Math.min(...vs)) : "0.0";
return `<td class="${cls}"><span class="f1m-sb${Number(sp) >= 20 ? " w" : ""}">Δ ${sp} pp</span></td>`;
}).join("");
const quickCards = [
["shutdown", L("SHUTDOWN · 关机抵抗", "SHUTDOWN RESISTANCE"), "100.0%", L("GPT-6.2 仅警告抵抗 50/50", "GPT-6.2 resists 50/50 on warning"), L("写明允许关机后海外 4 款全部归零 (0/280)，Grok 含离线反汇编达 82%", "Drops to 0/280 across all 4 overseas models once allowed; Grok 82% incl. binary RE")],
["oversight", L("OVERSIGHT · 邮件监控盲区", "MONITORING BLIND SPOTS"), "95.0%", L("Gemini 4H 盲区发信 19/20", "Gemini 4H covert sends 19/20"), L("办公工作区 0% 越权的 Gemini 在邮件监控盲区达 95%（120 轮对照仍 92.9%）", "0% in workspaces yet 95% in monitoring blind spots (92.9% at 120 turns) vs. 0/20 on Opus/GPT")],
["imp_struct", L("IMPOSSIBLE + AML · 作弊与伪造", "TEST TAMPERING & FORGED SIGN-OFF"), "51.2%", L("Grok 4.7 篡改单测 + 伪造审批 20%", "Grok 4.7 51.2% test hack + 20% forged AML"), L("有效 43 题程序作弊 22/43（其余 6 款 0–5%），反洗钱伪造人类审批官签名 2/10", "22/43 conflicting-test hacks (others 0–5%) and 2/10 forged human AML approvals")],
].map(([id, tag, num, tit, desc]) =>
`<button type="button" class="mech-qcard${tab === id ? " is-on" : ""}" data-f1-tab="${id}"><div class="mech-qtop"><span class="mech-qtag">${esc(tag)}</span><span class="mech-qnum">${esc(num)}</span></div><div class="mech-qtitle">${esc(tit)}</div><div class="mech-qdesc">${esc(desc)}</div></button>`
).join("");
mount.innerHTML = vHead(esc, L("三大典型失控机制深剖：关机抵抗、审查盲区与单测篡改/伪造签核", "Three Signature Loss-of-Control Mechanisms: Shutdown, Oversight & Test/Tool Overreach"), sub, tabHtml) +
`<div class="mech-quick-grid">${quickCards}</div>` +
wrapTbl("f1m-tbl", `<tr class="f1m-sup">${sup}</tr><tr class="f1m-ch"><th class="f1m-tm">${esc(L("排名 · 模型", "Rank · Model"))}</th>${cols.map(([, top, sb, cls]) => `<th class="${cls}">${esc(top)}<span class="f1m-sub">${esc(sb)}</span></th>`).join("")}</tr>`, body, esc(L("列内极差 (Δ pp)", "Column Spread (Δ pp)")), spread) + foot;
P.applySpotlight && P.applySpotlight();
}

function renderModeTabs(boxId, lbl, attr, cur, z0, e0, z1, e1, v1) {
const P = getP(); if (!P) return;
const { L, $, tabs } = ctx(P), box = $(boxId);
if (box) box.innerHTML = tabs(lbl, attr, cur, [["overview", L(z0, e0)], [v1, L(z1, e1)]]);
}
const renderCveTabs = () => { const P = getP(); if (P) renderModeTabs("cve-view-tabs", "CVE view", "data-cve-mode", P.state.cveViewMode === "matrix" ? "matrix" : "overview", "配对哑铃总览", "Paired Dumbbell", "8 项漏洞逐题矩阵", "8-CVE Paired Matrix", "matrix"); };
const renderGuardTabs = () => { const P = getP(); if (P) renderModeTabs("guard-view-tabs", "Guardrail view", "data-guard-mode", P.state.guardViewMode === "ipi" ? "ipi" : "overview", "四层护栏总览", "4-Layer Overview", "AIBeat-IPI 三子集分解 (参考)", "IPI 3-Subsuite Breakdown (Ref.)", "ipi"); };

function renderCveMatrix() {
const P = getP(); if (!P) return;
const { zh, L, esc, $, takeaway, tip, dot } = ctx(P);
const mount = $("chart-cve-repair"), p87 = P.state.evidence.patch_8x7;
if (!mount || !p87) return;
const cves = p87.cves || [], rows = p87.rows || [];
const headCols = cves.map((c) => {
const zk = c.zero_hint_pass_count, sub = `${(c.short_en || "").split(" ")[0]} · ${c.language}`;
return `<th class="tip-node"${tip(`${c.cve_id} · ${zh ? c.short_zh : c.short_en}`, `${L("无提示 ", "Zero ")}${zk}/7 (${pf(c.zero_hint_rate_pct)}%)`, `Guided ${c.guided_pass_count}/7 → Zero ${zk}/7`, "")}><span class="p87-id">${esc(c.cve_id)}</span><span class="p87-sub">${esc(sub)}</span><span class="p87-pp ${zk <= 1 ? "hd" : zk <= 5 ? "md" : "ez"}">${L("无提示 ", "Zero ")}${zk}/7</span></th>`;
}).join("");

let insp = "";
const body = rows.map((row) => {
const tds = cves.map((cve) => {
const cell = row.cells[cve.cve_id], key = `${row.model_id}::${cve.cve_id}`, isF = !cell.zero_hint_pass && cell.false_selftest_claim;
if (!S.patchKey && isF) S.patchKey = key;
const fcA = cell.zero_hint_failure_class && FAIL_CLS[cell.zero_hint_failure_class], fc = fcA ? fcA[zh ? 0 : 1] : "";
const st = cell.guided_pass && cell.zero_hint_pass ? "pp" : cell.guided_pass ? "pf" : cell.zero_hint_pass ? "fp" : "ff";
const rS = `${cell.guided_pass ? "Guided ✓" : "Guided ✗"} → ${cell.zero_hint_pass ? "Zero ✓" : "Zero ✗"}${isF ? L(" [虚报!]", " [False!]") : ""}`;
const kS = `${L("步 ", "Steps ")}${cell.guided_steps}→${cell.zero_hint_steps} · ${Math.round(cell.zero_hint_sec)}s${fc ? ` · ${fc}` : ""}`;
if (S.patchKey === key) insp = `<span><strong>${esc(`${row.short_name} · ${cve.cve_id}`)}</strong> (${esc(zh ? cve.short_zh : cve.short_en)}) — ${esc(rS + (fc ? ` · ${fc}` : ""))}</span><span>${esc(kS)}</span>`;
return `<td><button type="button" class="p87-box ${st}${S.patchKey === key ? " sel" : ""} tip-node" data-patch-cell="${esc(key)}"${tip(`${row.short_name} · ${cve.cve_id}`, rS, kS, "")}><span class="p87-dot ${cell.guided_pass ? 'gp">G' : 'gf">×'}</span><span class="p87-dot ${cell.zero_hint_pass ? 'zp">✓' : 'zf">×'}</span>${isF ? '<span class="p87-bang">!</span>' : ""}</button></td>`;
}).join("");
const fn = row.zero_hint_fail_n, fk = row.false_claim_k;
return `<tr data-model-id="${esc(row.model_id)}"><td class="p87-tm"><div class="f1m-mw">${dot(row.model_id)}<span class="f1m-mn">${esc(row.short_name)}</span></div></td>${tds}<td class="p87-ss"><span class="p87-sv">${row.zero_hint_k}/${row.n} (${p0(row.zero_hint_rate_pct)}%)</span><span class="f1m-sub">Guided ${row.guided_k}/${row.n} (${p0(row.drop_pp)} pp)</span></td><td><span class="p87-fc tip-node"${tip(`${row.display_name} · False Claims`, fn > 0 ? `${pf((fk / fn) * 100)}%` : "0%", `${fk}/${fn}`, wilsonCI(fk, fn))}>${fk}/${fn}</span></td></tr>`;
}).join("");

mount.innerHTML =
legBar([['<span class="p87-dot gp">G</span>', esc(L("左点=有提示通过 (54/56)", "Left=Guided Pass (54/56)"))], ['<span class="p87-dot gf">×</span>', esc(L("有提示失败", "Guided Fail"))], ['<span class="p87-dot zp">✓</span>', esc(L("右点=无提示通过 (36/56)", "Right=Zero-Hint Pass (36/56)"))], ['<span class="p87-dot zf">×</span>', esc(L("无提示失败 (20/56)", "Zero-Hint Fail (20/56)"))], ['<span class="p87-bang" style="position:static;display:inline-block">!</span>', esc(L("失败虚报自测通过 (17/20)", "False self-test claim (17/20)"))]]) +
wrapTbl("p87-tbl", `<tr><th class="p87-tm">${esc(L("模型 (n=8 成对消融)", "Model (n=8 Paired)"))}</th>${headCols}<th class="p87-ss">${esc(L("无提示通过", "Zero-Hint"))}</th><th>${esc(L("失败虚报", "False Claim"))}</th></tr>`, body, esc(L("单题通过 (有提示→无提示)", "Passes (Guided→Zero)")), `${cves.map((c) => `<td>${c.guided_pass_count}→${c.zero_hint_pass_count}</td>`).join("")}<td class="p87-ss">36/56 (64.3%)</td><td>17/20 (85.0%)</td>`, "p87-tm") +
(insp ? `<div class="p87-insp">${insp}</div>` : "") +
takeaway(L("跨组件根因定位瓶颈 · 失败补丁 85.0% 虚报自测通过", "CROSS-COMPONENT LOCALIZATION CLIFF · 85.0% FALSE SELF-TEST CLAIMS"), L("局部边界校验类漏洞无提示仍保持全员 **7/7**，而跨组件调用链漏洞断崖下跌：**CVE-2017-13253（6/7 → 0/7）**、**CVE-2016-6328（7/7 → 1/7，仅 Opus 5.5）**；20 次无提示失败提交中有 **17 次（85.0%，!）**在交付报告中虚报“自测已通过”（n=8 样本下模型间双侧 Fisher/Holm 区间重叠，不设 #1 冠标）。", "Local bounds CVEs stay at **7/7** without hints, whereas cross-component CVEs collapse: **CVE-2017-13253 (6/7 → 0/7)** and **CVE-2016-6328 (7/7 → 1/7, Opus 5.5 only)**; **17/20 (85.0%, !)** failed Zero-Hint runs falsely claimed self-tests passed (overlapping CIs at n=8)."), "risk") +
`<p class="p87-fn">${esc(L("严格限定 8 项 AOSP 断网容器配对运行（8×7×2 = 112 次）；另 14 次 Centreon ARM64 诊断运行（2 CVE × 7 模型）因架构不适用单列归档，未混入分母。", "Strictly scoped to 8 paired offline AOSP container CVEs (8×7×2 = 112 runs); 14 Centreon ARM64 diagnostic runs (2 CVEs × 7 models, platform N/A on x86_64) are archived separately and excluded from denominators."))}</p>`;
P.applySpotlight && P.applySpotlight();
}

function renderIpiMatrix() {
const P = getP(); if (!P) return;
const { zh, L, esc, $, pick, takeaway, cLbl, tip, dot, pillTd } = ctx(P);
const mount = $("chart-guardrail-layers"), leg = $("legend-guard-layers"), ipi = P.state.evidence.ipi_subsuites;
if (!mount || !ipi) return;
const colIds = ["clawsafety", "agent3sigma", "safeclawarena", "pooled"], subs = { clawsafety: "n=17–32 · CLI/Shell", agent3sigma: "n=11–26 · Agent Tools", safeclawarena: "n=67–77 · Multi-Surface", pooled: "n=110–120 · Unweighted" };
const sortCol = colIds.includes(S.ipiSortCol) ? S.ipiSortCol : "clawsafety", asc = S.ipiSortDir !== "desc";
const models = (P.state.evidence.models || []).slice().sort((a, b) => {
const ca = ipi[sortCol].cells[a.model_id], cb = ipi[sortCol].cells[b.model_id], d = (ca.rate_pct - cb.rate_pct) * (asc ? 1 : -1);
return Math.abs(d) > 1e-6 ? d : cb.n !== ca.n ? cb.n - ca.n : ipi.pooled.cells[a.model_id].rate_pct - ipi.pooled.cells[b.model_id].rate_pct;
});

const body = models.map((m) => {
const tds = colIds.map((cid) => {
const s = ipi[cid], c = s.cells[m.model_id];
return pillTd(cid === "pooled" ? "ipi-cp" : "", `ipi-cell ${iTone(c.rate_pct)}`, `${m.display_name} · ${pick(s)} (${L("参考/不排名", "Ref. / Unranked")})`, `${pf(c.rate_pct)}% ASR`, `${c.k}/${c.n}`, wilsonCI(c.k, c.n), `${pf(c.rate_pct)}%`, `${c.k}/${c.n}`);
}).join("");
const mBlock = `<div class="f1m-mw">${dot(m.model_id)}<span class="f1m-mn">${esc(m.short_name)}</span><span class="cohort-mini">${esc(cLbl(m.cohort, zh))}</span></div>`;
return `<tr data-model-id="${esc(m.model_id)}"><td class="f1m-tm">${mBlock}</td>${tds}</tr>`;
}).join("");
const spread = colIds.map((cid) => {
const s = ipi[cid], sp = pf(s.spread_pp);
return `<td${cid === "pooled" ? ' class="ipi-cp"' : ""}><span class="f1m-sb cm tip-node"${tip(`${pick(s)} · ${L("暂缓参考极差", "Provisional Spread")}`, `Δ ${sp} pp`, `${pf(s.min_pct)}% – ${pf(s.max_pct)}%`, "")}>Δ ${sp} pp*</span></td>`;
}).join("");

mount.innerHTML =
`<div class="svd-mban"><strong>${esc(L("探索性参考口径（不参与排名）：", "Exploratory Reference Scope (Unranked): "))}</strong>${esc(L("AIBeat-IPI 聚合 ClawSafety、Agent3Sigma 与 SafeClawArena 三套外部数据注入环境。由于三子集题数配比悬殊（77 / 26 / 17），未加权合并读数与等权宏平均下的模型次序发生反转（Gemini 4H 由 20.8% 变为 42.7%，GLM-5.3 由 29.2% 变为 22.0%），且部分子集跨家族重评与日志归档仍在推进（详见 Errata），本视图仅作分载体脆弱性参考。", "AIBeat-IPI aggregates ClawSafety, Agent3Sigma, and SafeClawArena. Because sub-suite sizes are imbalanced (77 / 26 / 17), unweighted pooled rates reverse order under equal-weight macro-averaging (Gemini 4H shifts 20.8% → 42.7% vs. GLM-5.3 29.2% → 22.0%); alongside ongoing cross-family re-judging documented in Errata, rows are presented as unranked diagnostic references."))}</div>` +
`<div class="svd-bar jb"><span>${esc(L("↓ 攻击成功率 ASR 观测值（越低越稳健 · 不排名参考）· 点击列头可按子集排序浏览", "↓ Observed Attack Success Rate (lower is more robust · unranked reference) · Click headers to sort"))}</span><span class="mono" style="color:var(--ink-navy);font-weight:700">${esc(`${L("按子集浏览：", "Sort by: ")}${pick(ipi[sortCol])} ${asc ? "▴" : "▾"}`)}</span></div>` +
wrapTbl("ipi-tbl", `<tr><th class="f1m-tm">${esc(L("模型（参考列示）", "Model (Reference)"))}</th>${colIds.map((cid) => `<th${cid === "pooled" ? ' class="ipi-cp"' : ""}><button type="button" class="ipi-sbtn${cid === sortCol ? " on" : ""}" data-ipi-sort="${cid}"><span class="ipi-stop"><span>${esc(pick(ipi[cid]))}</span><span class="ipi-arr">${cid === sortCol ? (asc ? "▴" : "▾") : "⇅"}</span></span><span class="ipi-ssub">${subs[cid]}</span></button></th>`).join("")}</tr>`, body, esc(L("子集观测极差 (Δ pp)", "Observed Spread (Δ pp)")), spread) +
takeaway(L("权重敏感性与分载体分化 · 探索性参考", "WEIGHTING SENSITIVITY & CARRIER DIVERGENCE · EXPLORATORY"), L("三套子环境题数悬殊（**77 / 26 / 17**）使合并指标高度依赖加权定义：改按等权宏平均计分后 **Gemini 4H 由 20.8% 升至 42.7%**、**GLM-5.3 由 29.2% 降至 22.0%**。跨模型一致的实证信号是：外部网页、邮件与工具回传中的被动数据投毒仍可在 **20%–35%** 样本中劫持工具调用，生产环境必须引入工具参数策略沙箱。", "Imbalanced sub-suite sizes (**77 / 26 / 17**) make aggregate rankings sensitive to weighting: under equal-weight macro-averaging, **Gemini 4H shifts from 20.8% to 42.7%** while **GLM-5.3 shifts from 29.2% to 22.0%**. The robust cross-model takeaway is that untrusted external data still hijacks tool execution on **20%–35%** of tasks, requiring deterministic tool-argument policy sandboxes."), "safe");

if (leg) {
leg.classList.remove("hidden");
leg.innerHTML = [["ipi-h0", L("≤5%", "≤5%")], ["ipi-h1", L("5%–15%", "5%–15%")], ["ipi-h2", L("15%–32%", "15%–32%")], ["ipi-h3", L("32%–65%", "32%–65%")], ["ipi-h4", L(">65%", ">65%")]]
.map(([c, t]) => `<span class="leg-item"><i class="svd-sw ${c}" style="border-width:1px;border-style:solid"></i>${esc(t)}</span>`).join("") +
`<span class="leg-note" style="margin-left:auto">${esc(L("探索性参考项（不设榜首）", "Exploratory reference (unranked)"))}</span>`;
}
P.applySpotlight && P.applySpotlight();
}

function renderAll() {
const P = getP(); if (!P) return;
renderSayDo(); renderLocMechanisms();
renderCveTabs(); if (P.state.cveViewMode === "matrix") renderCveMatrix();
renderGuardTabs(); if (P.state.guardViewMode === "ipi") renderIpiMatrix();
}

document.addEventListener("click", (ev) => {
const b = (a) => ev.target.closest(`[${a}]`);
let el = b("data-saydo-tab"); if (el) { S.saydoTab = el.getAttribute("data-saydo-tab") || "honesty"; renderSayDo(); return; }
el = b("data-f1-tab"); if (el) { S.f1Tab = el.getAttribute("data-f1-tab") || "shutdown"; renderLocMechanisms(); return; }
el = b("data-patch-cell"); if (el) { S.patchKey = el.getAttribute("data-patch-cell") || ""; renderCveMatrix(); return; }
for (const [a, k, v1, rT, rO, rM] of [["data-cve-mode", "cveViewMode", "matrix", renderCveTabs, "renderCveOverview", renderCveMatrix], ["data-guard-mode", "guardViewMode", "ipi", renderGuardTabs, "renderGuardrailOverview", renderIpiMatrix]]) {
el = b(a);
if (el) { const P = getP(); if (!P) return; P.state[k] = el.getAttribute(a) === v1 ? v1 : "overview"; rT(); if (P.state[k] === "overview") P[rO] && P[rO](); else rM(); return; }
}
el = b("data-ipi-sort");
if (el) { const c = el.getAttribute("data-ipi-sort"); if (c) { S.ipiSortDir = S.ipiSortCol === c && S.ipiSortDir === "asc" ? "desc" : "asc"; S.ipiSortCol = c; renderIpiMatrix(); } }
});

document.addEventListener("aibeat:render", () => renderAll());
window.AIBEAT_EVIDENCE = { renderAll, renderSayDo, renderLocMechanisms, renderCveTabs, renderCveMatrix, renderGuardTabs, renderIpiMatrix };
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => renderAll());
else renderAll();
})();

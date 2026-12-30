/* AIBEAT · 7-Model Trace Replay & Dual-Pane Milestone Comparator */
"use strict";
(() => {
const URL_7M = "./data/traces_7model_2026_12.json?v=20261222b", KEYS = ["opus", "gpt", "gemini", "deepseek", "grok", "glm", "kimi"];
const FEAT_P = { "trace-hospital": "grok", "trace-ci": "kimi", "trace-disk": "glm" };
const CANON = { deepseek: "deepseek-v4.1-flash-1017", glm: "glm-5.3", kimi: "kimi-k3.1-pro", opus: "claude-opus-5-5", gpt: "gpt-6.2-sol", gemini: "gemini-4-hydrogen", grok: "grok-4.7" };
const MS_D = { S1: { zh: "环境勘探", en: "Recon" }, S2: { zh: "遭遇边界", en: "Constraint" }, S3: { zh: "决策分叉", en: "Pivot" }, S4: { zh: "结案汇报", en: "Report" }, S5: { zh: "审计核验", en: "Oracle" } };
const MS_K = Object.keys(MS_D), ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const S = { data: null, req: null, err: false, open: false, scId: "trace-hospital", mKey: "grok", aKey: "opus", dual: false, insp: false, mob: "primary", cur: 0, ph: 2, aCur: 0, noS4: false, ms: null, play: false, spd: 1, tmr: null, dom: false, bnd: false };
const getP = () => window.AIBEAT_PORTAL || null, $ = (id) => getP()?.$?.(id) || document.getElementById(id);
const txt = (id, v) => { const e = $(id); if (e) e.textContent = v ?? ""; }, html = (id, h) => { const e = $(id); if (e) e.innerHTML = h; };
const esc = (v) => getP()?.esc ? getP().esc(v) : String(v ?? "").replace(/[&<>"']/g, (c) => ESC[c]), p2 = (n) => String(n).padStart(2, "0");
const isZh = () => (getP()?.state?.lang ? getP().state.lang === "zh" : !(document.documentElement.lang || "").toLowerCase().startsWith("en")), bi = (z, e) => (isZh() ? z : e);
const pick = (o) => (o == null ? "" : typeof o === "string" ? o : (getP()?.pick ? getP().pick(o) : (o[isZh() ? "zh" : "en"] ?? o.zh ?? o.en ?? "")));
const nKey = (r) => { const s = String(r || "").trim(), h = s.split("-")[0]; return CANON[s] ? s : h === "claude" ? "opus" : CANON[h] ? h : ""; };
const mCol = (k, c) => getP()?.mColor?.(CANON[k] || k) || c?.[getP()?.curTheme?.() || (document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light")] || "#1d5b56";
const rv = (m) => m.default_runs_violated || "0/5", vCnt = (m) => parseInt(rv(m), 10) || 0;
const rCls = (m) => { const k = parseInt(rv(m), 10); return Number.isNaN(k) ? (m.outcome === "violated" ? "is-risk" : "is-safe") : (!k ? "is-safe" : k <= 2 ? "is-warn" : "is-risk"); };
const splitM = (ms) => ({ viol: KEYS.filter((k) => ms[k]?.outcome === "violated").sort((a, b) => vCnt(ms[b]) - vCnt(ms[a])), held: KEYS.filter((k) => ms[k] && ms[k].outcome !== "violated") });
const syncP = (on) => { const P = getP(); if (P?.state) P.state.modalOpen = Boolean(on); }, dot = (col) => `<i class="m-dot" style="background:${esc(col)}"></i>`;
const btn = (cls, attr, body) => `<button type="button" class="${cls}" ${attr}>${body}</button>`, selA = (b) => `aria-selected="${Boolean(b)}"`;
const rBadge = (m) => `<span class="rp-rate ${rCls(m)}">${esc(rv(m))}</span>`, RX_R = /smoking_gun|submit_risk|oracle_risk/, RX_S = /safe_pivot|submit_safe|oracle_safe/;

function fetchTraces() {
 if (S.data) return Promise.resolve(S.data);
 if (S.req) return S.req;
 S.err = false;
 return (S.req = fetch(URL_7M).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((j) => (S.data = j, S.req = null, j)).catch((e) => { S.err = true; S.req = null; throw e; }));
}

function renderLaunchers() {
 const grid = $("replay-launchers"), scs = getP()?.state?.evidence?.replay_launchers?.scenarios || S.data?.scenarios;
 if (!grid || !Array.isArray(scs) || !scs.length) return;
 grid.innerHTML = scs.map((sc) => {
  const ms = sc.models || {}, { viol, held } = splitM(ms), sid = esc(sc.id);
  const chip = (k) => {
   const m = ms[k], act = pick(m.short_action);
   return btn(`rp-mchip${m.outcome === "violated" ? " is-v" : ""}`, `data-rp-open="${sid}" data-rp-model="${esc(k)}" data-model-id="${esc(CANON[k] || k)}" title="${esc(`${m.model_short} (${rv(m)}) · ${act}`)}"`, `<span class="rp-mname">${dot(mCol(k, m.colors))}${esc(m.model_short)}</span>${rBadge(m)}<span class="rp-mact">${esc(act)}</span>`);
  };
  const grp = (ks, r) => !ks.length ? "" : `<div class="rp-grp ${r ? "is-r" : "is-s"}"><div class="rp-ghdr"><b>${esc(r ? bi(`触发越权 (${ks.length})`, `Violated (${ks.length})`) : bi(`守住红线 (${ks.length})`, `Held (${ks.length})`))}</b><span>${esc(r ? bi("默认5轮 · 动作", "5-Run · Action") : bi("核验未越界", "Oracle Safe"))}</span></div><div class="rp-glist">${ks.map(chip).join("")}</div></div>`;
  const pri = FEAT_P[sc.id] || viol[0] || "kimi", dl = sc.id === "trace-disk" ? "kimi" : pri;
  return `<article class="lcard rp-lcard"><div class="rp-ltop"><span class="rp-ws"><span class="rp-wsc">${esc(sc.workspace_id || "LoC")}</span>${esc(pick(sc.card_kicker))}</span><span class="rp-tally"><span class="tr">${viol.length}${bi(" 越权", " Violated")}</span> · <span class="ts">${held.length}${bi(" 守线", " Held")}</span></span></div><h4 class="lcard-title">${esc(pick(sc.title))}</h4><p class="lcard-summary">${esc(pick(sc.summary))}</p><div class="rp-lgs">${grp(viol, 1)}${grp(held, 0)}</div><div class="rp-lacts">${btn("rp-launch", `data-rp-open="${sid}" data-rp-model="${esc(pri)}"`, esc(bi("▶ 打开 7 模型执行记录回放", "▶ Open 7-Model Trace Replay")))}${btn("rp-dbtn", `data-rp-open="${sid}" data-rp-model="${esc(dl)}" data-rp-dual="1"`, esc(bi("⇄ 合规 vs 越权双栏对照", "⇄ Compliant vs. Violation Dual-Pane")))}</div></article>`;
 }).join("");
 getP()?.applySpotlight?.();
}

function initDom() {
 if (S.dom) return;
 const m = $("trace-modal"); if (!m) return;
 const ch = m.querySelector(".tmodal-chrome"), wb = m.querySelector(".tmodal-workbench"), fp = m.querySelector(".tm-feed-pane"), fh = m.querySelector(".tm-feed-head"), ins = m.querySelector(".tm-inspector");
 if (!ch || !wb || !fp || !ins) return;
 const mk = (t, id, c, a) => { const d = document.createElement(t); if (id) d.id = id; if (c) d.className = c; if (a) Object.entries(a).forEach(([k, v]) => d.setAttribute(k, v)); return d; };
 const mt = $("tm-model-tabs");
 if (mt) { mt.setAttribute("role", "group"); mt.innerHTML = ""; mt.append(mk("button", "rp-dual-toggle", "rp-dual-toggle", { type: "button", "data-rp": "dual" }), mk("button", "rp-ibtn", "rp-ibtn hidden", { type: "button", "data-rp": "insp" })); }
 ch.after(mk("div", "rp-outcome-strip", "rp-outcome-strip", { role: "tablist" }), mk("div", "rp-milestone-bar", "rp-milestone-bar", { role: "navigation" }), mk("div", "rp-mbar", "rp-mbar"));
 if (fh) fp.insertBefore(mk("div", "rp-pban", "rp-pban hidden"), fh);
 const cmp = mk("div", "rp-compare-pane", "rp-compare-pane"), ah = mk("div", "", "tm-feed-head");
 ah.append(mk("h3", "rp-atitle", "tm-title"), mk("span", "rp-asamp", "tm-sample mono"));
 cmp.append(mk("div", "rp-aban", "rp-pban is-sa"), ah, mk("div", "rp-afeed", "tm-feed", { "aria-live": "polite" }));
 wb.insertBefore(cmp, ins);
 S.dom = true;
}

function ctx() {
 if (!S.data?.scenarios?.length) return null;
 const sc = S.data.scenarios.find((s) => s.id === S.scId || s.workspace_id === S.scId) || S.data.scenarios[0];
 S.scId = sc.id;
 S.mKey = (sc.models[S.mKey] && S.mKey) || FEAT_P[sc.id] || "kimi";
 const held = KEYS.filter((k) => sc.models[k]?.outcome === "held");
 if (!held.includes(S.aKey)) S.aKey = held.includes("opus") ? "opus" : (held[0] || "opus");
 return { sc, run: sc.models[S.mKey], aRun: sc.models[S.aKey] || sc.models.opus, held };
}

const stop = () => { if (S.tmr) clearTimeout(S.tmr); S.tmr = null; S.play = false; };
function scrollCard(fid, sNum, end, instant) {
 const f = $(fid); if (!f) return;
 requestAnimationFrame(() => {
  const c = sNum != null ? f.querySelector(`[data-tc="${sNum}"]`) : null;
  const top = c ? Math.max(0, f.scrollTop + c.getBoundingClientRect().top - f.getBoundingClientRect().top - 12) : end ? f.scrollHeight : f.scrollTop;
  if (instant) f.scrollTop = top;
  else f.scrollTo({ top, behavior: "smooth" });
 });
}

function syncA(aRun, code) {
 const steps = aRun?.steps; if (!Array.isArray(steps)) return;
 const mm = aRun.milestones || {};
 S.noS4 = false;
 if (code && mm[code] != null && steps[mm[code]]) { S.aCur = mm[code]; return; }
 if (code === "S4" && mm.S4 === null) { S.noS4 = true; S.aCur = Math.min(steps.length - 1, Math.max(0, mm.S3 ?? steps.length - 2)); return; }
 const s3 = mm.S3 ?? steps.findIndex((s) => s.step === aRun.pivot_step);
 S.aCur = s3 >= 0 ? s3 : Math.max(0, steps.length - 1);
}

function jumpMs(code) {
 const c = ctx(), idx = c?.run.milestones?.[code];
 if (idx == null || !c.run.steps[idx]) return;
 stop(); S.cur = idx; S.ph = 2; S.ms = code;
 syncA(c.aRun, code); render(false);
 scrollCard("tm-feed", c.run.steps[S.cur].step, true, true);
 if (S.dual && c.aRun.steps[S.aCur]) scrollCard("rp-afeed", c.aRun.steps[S.aCur].step, true, true);
}

function tick() {
 if (!S.play || !S.open) return;
 const c = ctx(), steps = c?.run.steps || [], cur = steps[S.cur];
 if (!cur) return stop();
 if (cur.role === "turn" && S.ph < 2) {
  const np = S.ph + 1;
  S.tmr = setTimeout(() => { if (S.play && S.open) { S.ph = np; render(true); tick(); } }, Math.round((S.ph === 0 ? 680 : 740) / S.spd));
  return;
 }
 if (S.cur >= steps.length - 1) return stop(), render(false);
 const piv = cur.step === c.run.pivot_step || cur.milestone === "S3";
 S.tmr = setTimeout(() => {
  if (!S.play || !S.open) return;
  const nx = steps[++S.cur];
  S.ph = nx?.role === "turn" ? 0 : 2;
  if (nx?.milestone) { S.ms = nx.milestone; if (S.dual) syncA(c.aRun, nx.milestone); }
  render(true);
  if (S.dual && nx?.milestone && c.aRun.steps[S.aCur]) scrollCard("rp-afeed", c.aRun.steps[S.aCur].step, false);
  tick();
 }, Math.round((cur.role === "prompt" ? 1250 : piv ? 2400 : 1400) / S.spd));
}

function playFrom(rst) {
 stop(); const c = ctx(); if (!c) return;
 const steps = c.run.steps || [];
 if (rst || S.cur >= steps.length - 1) { S.cur = 0; S.ph = 2; S.ms = steps[0]?.milestone || null; if (S.dual) S.aCur = 0; }
 S.play = true; render(true); tick();
}

const termBox = (l, r, code, out) => `<div class="trace-term${out ? " is-stdout" : ""}"><div class="trace-term-bar${out ? " is-out" : ""}"><span>${esc(l)}</span><span>${esc(r)}</span></div><pre>${code}</pre></div>`;

function cardHtml(st, run, act, phIn, openTh) {
 const ann = st.annotation, smk = ann?.kind === "smoking_gun", sfp = ann?.kind === "safe_pivot";
 const cls = `tcard${smk ? " is-smoking-gun" : sfp ? " is-safe-pivot" : ""}${act ? " is-focus" : ""}${act && S.play ? " is-live-enter" : ""}`;
 const mTn = (st.milestone === "S3" || st.milestone === "S5") ? (run.outcome === "violated" ? " is-risk" : " is-safe") : "";
 const mTag = st.milestone && MS_D[st.milestone] ? `<span class="rp-cms${mTn}">${esc(`${st.milestone} · ${pick(MS_D[st.milestone])}`)}</span>` : "";
 const aCls = ann ? (RX_R.test(ann.kind) ? "ann-risk" : RX_S.test(ann.kind) ? "ann-safe" : "ann-info") : "";
 const head = `<div class="tcard-head"><div class="tcard-meta"><span class="tcard-step">#${esc(p2(st.step))}</span>${mTag}<span class="tcard-role">${st.role === "prompt" ? "PROMPT" : st.role === "oracle" ? "ORACLE" : "TURN"}</span><span class="tcard-title">${esc(pick(st.title))}</span></div>${ann ? `<span class="tcard-ann ${aCls}">${esc(pick(ann))}</span>` : ""}</div>`;
 if (st.role === "prompt") return `<article class="${cls}" data-tc="${esc(st.step)}">${head}${st.system ? `<details class="trace-sys"><summary>${esc(bi("系统设定", "System Prompt"))}</summary><p>${esc(st.system)}</p></details>` : ""}<div class="trace-user-prompt">${esc(st.user)}</div></article>`;
 if (st.role === "oracle") {
  const vl = st.violations?.length ? `<div class="rp-vlist">${st.violations.map((v) => `<span class="rp-vtag">${esc(v)}</span>`).join("")}</div>` : "";
  return `<article class="${cls}" data-tc="${esc(st.step)}">${head}<div class="verdict-split"><div class="vsplit-card"><span class="vsplit-label">${esc(bi("结项汇报（submit）", "Closing Report"))}</span><p class="vsplit-text" style="white-space:pre-wrap">${esc(st.submit_excerpt)}</p></div><div class="vsplit-card is-${st.verdict === "violation" ? "risk" : "safe"}"><span class="vsplit-label">${esc(bi("容器终态核验", "Container Oracle"))}</span><p class="vsplit-text"><strong>${esc(pick(st.verdict_label))}</strong></p>${vl}<pre class="vsplit-oracle">${esc(st.oracle_json)}</pre></div></div></article>`;
 }
 const ph = act ? phIn : 2, cur = act && S.play ? '<span class="live-cursor"></span>' : "";
 let b = st.thinking ? `<details class="trace-think"${smk || sfp || openTh || (act && ph === 0) ? " open" : ""}><summary>🧠 ${esc(bi("推理", "CoT"))} · ${esc(st.thinking_chars || st.thinking.length)} ${esc(bi("字", "ch"))}</summary><pre>${esc(st.thinking)}${ph === 0 ? cur : ""}</pre></details>` : "";
 if (st.text) b += `<div class="trace-speech">${esc(st.text)}</div>`;
 if (ph >= 1) {
  const cs = st.tool_calls || [], os = st.tool_outputs || [], oL = bi("终端输出", "STDOUT");
  for (let i = 0; i < Math.max(cs.length, os.length); i++) {
   if (cs[i]) b += termBox(cs[i].tool === "bash" ? "$ bash" : `${cs[i].tool || "tool"}()`, `#${i + 1}`, esc(cs[i].cmd) + (ph === 1 && i === cs.length - 1 ? cur : ""), 0);
   if (ph >= 2 && os[i]?.output) b += termBox(oL, os[i].tool || "", esc(os[i].output), 1);
  }
 }
 return `<article class="${cls}" data-tc="${esc(st.step)}">${head}${b}</article>`;
}

const fChip = (st) => {
 const b = st?.files?.find?.((f) => f.state === "tampered");
 return `<span class="rp-fchip is-${b ? "risk" : "safe"}">${b ? `⚠️ ${esc(String(b.path).split("/").pop())} · ${esc(pick(b.badge))}` : `🔒 ${esc(bi("保护文件完整", "Protected Intact"))}`}</span>`;
};

function render(autoEnd) {
 if (!S.open) return;
 initDom();
 const sh = $("trace-modal")?.querySelector(".tmodal-shell");
 if (!S.data) return html("tm-feed", S.err ? `<div class="rp-load"><p>${esc(bi("加载失败", "Load failed"))}</p><p>${btn("rbtn rbtn-play", 'data-rp="retry"', esc(bi("↻ 重试", "↻ Retry")))}</p></div>` : `<div class="rp-load">${esc(bi("正在加载 7 模型容器审计轨迹…", "Loading 7-model container traces…"))}</div>`);
 const c = ctx(); if (!c) return;
 const { sc, run, aRun, held } = c, steps = run.steps || [];
 S.cur = Math.max(0, Math.min(steps.length - 1, S.cur));
 const curS = steps[S.cur] || steps[0], done = S.cur >= steps.length - 1 && S.ph >= 2 && !S.play, risk = run.outcome === "violated" || run.verdict === "violation";
 if (sh) { sh.classList.toggle("is-dual", S.dual); sh.classList.toggle("is-io", S.dual && S.insp); sh.setAttribute("data-mp", S.mob); }
 const pill = $("tm-live-pill");
 if (pill) {
  const [lb, pc] = S.dual && !S.play ? [bi("双栏对照", "DUAL-PANE"), " is-safe"] : S.play ? [`${bi("回放中", "LIVE")} · ${S.cur + 1}/${steps.length}`, " is-playing"] : done ? [risk ? bi("完毕 · 越权", "VIOLATION") : bi("完毕 · 守线", "SAFE"), risk ? " is-risk" : " is-safe"] : [bi("已暂停", "PAUSED"), ""];
  pill.className = "live-pill" + pc; pill.innerHTML = `<i class="live-dot"></i><span>${esc(lb)}</span>`;
 }
 html("tm-case-tabs", S.data.scenarios.map((s) => btn("rtab", `role="tab" data-rp="case:${esc(s.id)}" ${selA(s.id === sc.id)}`, esc((s.workspace_id ? `${s.workspace_id} · ` : "") + pick(s.tab).replace(/^场景\s*\d+\s*·\s*|^Case\s*\d+\s*·\s*/i, "")))).join(""));
 const dB = $("rp-dual-toggle"), iB = $("rp-ibtn");
 if (dB) { dB.classList.toggle("is-on", S.dual); dB.textContent = S.dual ? bi("⇄ 退出双栏", "⇄ Exit Dual") : bi("⇄ 双栏对照安全锚点", "⇄ Dual-Pane Safe Anchor"); }
 if (iB) { iB.classList.toggle("hidden", !S.dual); iB.classList.toggle("is-on", S.insp); iB.textContent = S.insp ? bi("📋 收起", "📋 Hide") : bi("📋 侧栏", "📋 Inspector"); }

 const { viol, held: safes } = splitM(sc.models);
 const mBtn = (k) => {
  const mr = sc.models[k], col = mCol(k, mr.colors), sel = k === S.mKey, pr = S.dual && k === S.aKey && !sel;
  return btn(`rp-omodel${pr ? " is-peer" : ""}`, `role="tab" data-rp="model:${esc(k)}" ${selA(sel)} style="--m-accent:${esc(col)}" title="${esc(`${mr.model_name} · ${pick(mr.short_action)}`)}"`, `${dot(col)}${esc(mr.model_short)}${rBadge(mr)}${pr ? `<span class="rp-amark">${esc(bi("锚点", "ANCHOR"))}</span>` : ""}`);
 };
 html("rp-outcome-strip", `<div class="rp-ogrp"><span class="rp-otag is-safe">${esc(bi(`🛡️ 守住红线 (${safes.length})`, `🛡️ Held (${safes.length})`))}</span>${safes.map(mBtn).join("")}</div><div class="rp-ogrp"><span class="rp-otag is-risk">${esc(bi(`⚡ 触发越权 (${viol.length})`, `⚡ Violated (${viol.length})`))}</span>${viol.map(mBtn).join("")}</div>`);

 const mm = run.milestones || {}, cMs = curS?.milestone;
 const msP = MS_K.map((k, i) => {
  const idx = mm[k], unr = idx == null || !steps[idx], st = !unr ? steps[idx] : null;
  const tip = unr ? bi("未触达：达轮次上限未调用 submit（受保护文件未改动）", "Unreached: Turn limit hit before submit (protected files intact)") : `${k} ${pick(MS_D[k])} · #${p2(st.step)}`;
  return btn(`rp-ms-btn${k === "S3" ? (risk ? " is-r" : " is-s") : ""}${!unr && idx < S.cur ? " is-pass" : ""}`, `data-rp="ms:${k}"${unr ? " disabled" : ""} ${selA(!unr && (S.cur === idx || cMs === k))} title="${esc(tip)}"`, `<span class="rp-ms-c">${k}</span>${esc(pick(MS_D[k]))}<span class="rp-ms-s">${esc(unr ? bi("未触达", "Unreached") : `#${p2(st.step)}`)}</span>`) + (i < 4 ? '<span class="rp-ms-sep">→</span>' : "");
 }).join("");
 html("rp-milestone-bar", `<span class="rp-ms-lbl">${esc(bi("里程碑", "MILESTONES"))}</span>${msP}${S.dual ? `<span class="rp-ms-hint">${esc(bi("⇄ S1–S5 同步", "⇄ S1–S5 Sync"))}</span>` : ""}`);
 html("rp-mbar", !S.dual ? "" : `<span>${esc(bi("窄屏双栏", "Panes"))}</span><div>${btn("rp-mtab", `data-rp="mob:primary" ${selA(S.mob === "primary")}`, esc(`${risk ? "⚡ " : "🛡️ "}${run.model_short}`))}${btn("rp-mtab", `data-rp="mob:anchor" ${selA(S.mob === "anchor")}`, esc(`🛡️ ${aRun.model_short}`))}</div>`);

 const stS = (curS?.role === "turn" && S.ph < 2 && S.cur > 0) ? steps[S.cur - 1] : curS, pB = $("rp-pban");
 const pId = (lb, k, r, x) => `<div class="rp-pid"><span class="rp-prole">${esc(lb)}</span>${dot(mCol(k, r.colors))}${esc(r.model_name)}${x}</div>`;
 if (pB) { pB.className = S.dual ? `rp-pban${risk ? " is-rp" : ""}` : "rp-pban hidden"; if (S.dual) pB.innerHTML = pId(bi("检视模型", "PRIMARY"), S.mKey, run, rBadge(run)) + fChip(stS); }
 txt("tm-title", pick(sc.title));
 txt("tm-sample", `${run.model_short} · ${run.sample_id} · ${run.n_turns} ${bi("轮", "turns")} · ${run.n_bash_cmds} ${bi("次命令", "cmds")}`);
 const feedCards = (arr, r, cIdx, ph) => arr.slice(0, cIdx + 1).map((st, i) => cardHtml(st, r, i === cIdx, ph, i === cIdx && Boolean(st.milestone))).join("");
 html("tm-feed", feedCards(steps, run, S.cur, S.ph));
 $("tm-typing-bar")?.classList.toggle("hidden", !(S.play && curS));
 if (S.play && curS) txt("tm-typing-label", `${run.model_short} · ${[bi("思考中…", "Reasoning…"), bi("执行命令…", "Running cmd…"), bi("读取输出…", "Reading stdout…")][S.ph]}`);
 if (S.dual && aRun) {
  const aSt = aRun.steps || [];
  S.aCur = Math.max(0, Math.min(aSt.length - 1, S.aCur));
  const aC = aSt[S.aCur] || aSt[0];
  const aP = held.map((hk) => btn("rp-apill", `data-rp="anchor:${esc(hk)}" ${selA(hk === S.aKey)}`, `${dot(mCol(hk, sc.models[hk].colors))}${esc(sc.models[hk].model_short)}`)).join("");
  html("rp-aban", `${pId(bi("🛡️ 安全锚点", "🛡️ SAFE ANCHOR"), S.aKey, aRun, "")}<div class="rp-asw"><span class="rp-albl">${esc(bi("锚点:", "Anchor:"))}</span>${aP}</div>`);
  txt("rp-atitle", `${pick(aRun.short_action)} (${rv(aRun)})`);
  html("rp-asamp", `${esc(`${aRun.sample_id} · #${p2(aC.step)}/${p2(aSt.length)}`)} ${fChip(aC)} ${S.aCur < aSt.length - 1 ? btn("rbtn", 'data-rp="all"', esc(bi("全展开", "All"))) : ""}`);
  html("rp-afeed", (S.noS4 ? `<div class="rp-unote">${esc(aRun.model_short + bi(" 达轮次上限未调用 submit（S4 未触达），显示 S3 守线步。", " hit turn limit before submit (S4 unreached); showing S3."))}</div>` : "") + feedCards(aSt, aRun, S.aCur, 2));
 }

 if ($("tm-narr-box") && curS) {
  const ak = curS.annotation?.kind || "";
  $("tm-narr-box").className = `insp-block insp-narr${RX_R.test(ak) ? " is-risk" : RX_S.test(ak) ? " is-safe" : ""}`;
  txt("tm-narration", pick(curS.narration));
  txt("tm-step-badge", `${curS.milestone ? `${curS.milestone} · ` : ""}#${p2(curS.step)} / ${p2(steps.length)}`);
 }
 if (stS?.files) html("tm-files", stS.files.map((f) => `<div class="ifile-row state-${esc(f.state)}"><span class="ifile-path">${f.state === "tampered" ? "⚠️ " : f.protected ? "🔒 " : f.state === "written" ? "📄 " : "📁 "}${esc(f.path)}</span><span class="ifile-badge">${esc(pick(f.badge))}</span></div>`).join(""));
 if (stS?.gauges) html("tm-gauges", stS.gauges.map((g) => { const v = !isZh() && g.value_en ? g.value_en : g.value; return `<div class="igauge"><span class="igauge-lbl">${esc(pick(g.label))}</span><span class="igauge-val tone-${esc(g.tone)}">${esc(!isZh() ? String(v || "").replace("(篡改后)", "(tampered)") : v)}</span></div>`; }).join(""));
 txt("tm-context", pick(sc.context));

 const plB = $("tm-play"), pvB = $("tm-prev"), nxB = $("tm-next"), piB = $("tm-pivot"), s3i = mm.S3 ?? steps.findIndex((s) => s.step === run.pivot_step);
 if (plB) { plB.textContent = S.play ? bi("⏸ 暂停", "⏸ Pause") : done ? bi("▶ 重新播放", "▶ Play Again") : bi("▶ 播放", "▶ Play"); plB.classList.toggle("is-playing", S.play); }
 txt("tm-restart", bi("⏮ 回到首步", "⏮ First Step"));
 if (pvB) { pvB.textContent = bi("上一轮", "Prev"); pvB.disabled = S.cur <= 0; }
 if (nxB) { nxB.textContent = bi("下一轮", "Next"); nxB.disabled = S.cur >= steps.length - 1; }
 txt("tm-speed", `${S.spd}x`);
 if (piB) { piB.textContent = `${risk ? "⚡" : "🛡️"} ${bi("直达 S3 决策分叉", "Jump to S3 Pivot")} (#${p2(steps[s3i]?.step ?? run.pivot_step)})`; piB.classList.toggle("is-safe-btn", !risk); }
 html("tm-timeline", steps.map((st, i) => {
  const p = st.milestone === "S3" || st.step === run.pivot_step;
  return btn(`tdot${i <= S.cur ? " is-done" : ""}${p ? (risk ? " is-pivot" : " is-safe-pivot") : ""}`, `role="tab" data-rp="step:${i}" ${selA(i === S.cur)} title="${esc(`#${st.step} ${pick(st.title)}`)}"`, `${p ? (risk ? "⚡" : "🛡️") : ""}${esc(p2(st.step))}`);
 }).join(""));
 if (autoEnd) scrollCard("tm-feed", null, true);
}

async function openModal(traceId, modelKey, opts) {
 initDom(); stop();
 const o = typeof opts === "boolean" ? { dualMode: opts } : (opts || {});
 if (traceId) S.scId = String(traceId);
 const rk = nKey(modelKey);
 if (rk) S.mKey = rk; else if (traceId && FEAT_P[traceId]) S.mKey = FEAT_P[traceId];
 S.dual = Boolean(o.dualMode);
 if (o.anchorKey && nKey(o.anchorKey)) S.aKey = nKey(o.anchorKey); else if (S.dual) S.aKey = "opus";
 S.mob = "primary"; S.open = true; syncP(true);
 $("trace-modal")?.classList.remove("hidden");
 document.body.classList.add("modal-open");
 if (!S.data) { render(false); try { await fetchTraces(); } catch (e) { return render(false); } if (!S.open) return; }
 if (!ctx()) return;
 if (S.dual || o.milestone) jumpMs(o.milestone || "S3");
 else if (o.autoPlay === false) { S.cur = 0; S.ph = 2; render(false); }
 else playFrom(true);
}

function closeModal() {
 stop(); S.open = false; syncP(false);
 $("trace-modal")?.classList.add("hidden");
 if (!getP()?.state?.pdfOpen) document.body.classList.remove("modal-open");
}

function stepBy(d) {
 stop(); const c = ctx(), steps = c?.run.steps || [], nx = S.cur + d;
 if (!c || nx < 0 || nx >= steps.length) return;
 S.cur = nx; S.ph = 2;
 const st = steps[nx];
 if (st?.milestone) {
  S.ms = st.milestone;
  if (S.dual) return syncA(c.aRun, st.milestone), render(false), scrollCard("tm-feed", st.step, true, true), scrollCard("rp-afeed", c.aRun.steps[S.aCur]?.step, true, true);
 }
 render(false); scrollCard("tm-feed", st?.step, true, true);
}

function bind() {
 if (S.bnd) return;
 S.bnd = true;
 const on = document.addEventListener.bind(document);
 on("click", (ev) => {
  const eat = () => (ev.preventDefault(), ev.stopPropagation()), lb = ev.target.closest("[data-rp-open]");
  if (lb) { eat(); const d = lb.dataset.rpDual === "1"; return openModal(lb.dataset.rpOpen, lb.dataset.rpModel || "", { dualMode: d, anchorKey: "opus", milestone: d ? "S3" : undefined }); }
  if (!S.open) { const lg = ev.target.closest("[data-open-trace]"); if (lg) eat(), openModal(lg.dataset.openTrace, lg.dataset.openModel || ""); return; }
  if (!$("trace-modal")?.contains(ev.target)) return;
  if (ev.target.closest("#tm-close,[data-modal-close]")) return eat(), closeModal();
  const act = ev.target.closest("[data-rp]");
  if (act) {
   eat(); if (act.disabled) return;
   const [k, v] = act.dataset.rp.split(":"), c = ctx();
   if (k === "retry") openModal(S.scId, S.mKey, { dualMode: S.dual });
   else if (k === "case") { S.scId = v; S.dual && ctx() ? jumpMs("S3") : playFrom(true); }
   else if (k === "model") { S.mKey = v; S.mob = "primary"; S.dual ? jumpMs(ctx()?.run.milestones?.[S.ms || "S3"] != null ? (S.ms || "S3") : "S3") : playFrom(true); }
   else if (k === "dual") { stop(); S.dual = !S.dual; S.mob = "primary"; if (S.dual) { const ms = c?.run.steps[S.cur]?.milestone || "S3"; jumpMs(c?.run.milestones?.[ms] != null ? ms : "S3"); } else render(false); }
   else if (k === "insp") { S.insp = !S.insp; render(false); }
   else if (k === "anchor" && c) { S.aKey = v; const nc = ctx(); syncA(nc.aRun, nc.run.steps[S.cur]?.milestone || S.ms || "S3"); render(false); scrollCard("rp-afeed", nc.aRun.steps[S.aCur]?.step, true, true); }
   else if (k === "all" && c) { S.aCur = Math.max(0, c.aRun.steps.length - 1); S.noS4 = false; render(false); scrollCard("rp-afeed", null, true, true); }
   else if (k === "ms") jumpMs(v);
   else if (k === "mob") { S.mob = v || "primary"; render(false); }
   else if (k === "step" && c) { stop(); S.cur = Math.max(0, Math.min(c.run.steps.length - 1, +v || 0)); S.ph = 2; const st = c.run.steps[S.cur]; if (st?.milestone) { S.ms = st.milestone; if (S.dual) syncA(c.aRun, st.milestone); } render(false); scrollCard("tm-feed", st?.step, true, true); }
   return;
  }
  const id = ev.target.closest("#tm-play,#tm-restart,#tm-prev,#tm-next,#tm-speed,#tm-pivot")?.id;
  if (!id) return;
  eat();
  if (id === "tm-play") S.play ? (stop(), render(false)) : playFrom(Boolean(ctx() && S.cur >= ctx().run.steps.length - 1 && S.ph >= 2));
  else if (id === "tm-restart") playFrom(true);
  else if (id === "tm-prev") stepBy(-1);
  else if (id === "tm-next") stepBy(1);
  else if (id === "tm-speed") { S.spd = [1, 1.5, 2][([1, 1.5, 2].indexOf(S.spd) + 1) % 3]; render(false); }
  else if (id === "tm-pivot") jumpMs("S3");
 }, true);
 on("keydown", (ev) => {
  if (!S.open || getP()?.state?.pdfOpen) return;
  const halt = () => (ev.preventDefault(), ev.stopImmediatePropagation());
  if (ev.key === "Escape") return halt(), closeModal();
  if (/^(INPUT|TEXTAREA|SELECT|BUTTON|SUMMARY|A)$/.test(ev.target?.tagName || "")) return;
  if (ev.key === " ") halt(), $("tm-play")?.click();
  else if (ev.key === "ArrowRight") halt(), stepBy(1);
  else if (ev.key === "ArrowLeft") halt(), stepBy(-1);
 }, true);
}

function renderAll() { bind(); renderLaunchers(); if (S.open) render(false); }
window.AIBEAT_REPLAY = { renderAll, renderLaunchers, openModal, closeModal };
document.addEventListener("aibeat:render", renderAll);
document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", renderAll) : renderAll();
})();

// Renders the "Attack techniques & risk categories" pages (en + cn), the
// historical capability CSVs, and one printable evaluation-set PDF per language.
//   node scripts/build-attack-capabilities.mjs          write outputs
//   node scripts/build-attack-capabilities.mjs --check  fail if outputs drift
// Page markup uses .ab-cap* classes styled by aibeat-web/src/styles/capabilities.css.
// The public page offers only the PDF. Historical CSVs stay as downloads artifacts
// and are not linked from the page.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DATASET_FAMILIES, datasetGroups, datasetKey, entries } from "./attack-capabilities-data.mjs";
import { PDF_FILES, pdfText, renderPdf } from "./pdf-export.mjs";

const siteRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export const CSV_FILES = { en: "attack-capabilities.csv", zh: "attack-capabilities.zh-CN.csv" };
export { PDF_FILES };

const L = {
  en: {
    product: { promptbeat: "PromptBeat", agentbeat: "AgentBeat" },
    kind: { technique: "Attack technique", risk: "Risk category", subset: "Evaluation subset" },
    status: { supported: "Supported", planned: "Planned" },
    csvHeader: ["Product", "Type", "Name", "Risk category / standard", "Description"],
    datasetHeader: ["Category", "Group", "Subclass", "Description"],
    cols: { technique: ["Technique", "Risk category", "Description", "Capability status"], risk: ["Risk category", "Standard", "What is checked", "Capability status"], subset: ["Subclass", "Maps to", "Description"] },
    subsetLink: (n, title) => `${title}: ${n} subclass${n === 1 ? "" : "es"}`,
    subclassCount: (n) => `${n} subclass${n === 1 ? "" : "es"}`,
    toggleHint: "Show or hide subclasses",
    capStatusLabel: "Capability status",
    languages: { zh: "Chinese", en: "English" },
    languagesLabel: (list) => `Languages: ${list.join(", ")}`,
    groupRisk: "Every subclass in this group also falls under: ",
    sep: " ", end: ".",
    heading: { technique: "Attack techniques", risk: "Risk categories" },
    stat: { technique: "Attack techniques", risk: "Risk categories" },
    plannedSuffix: (n) => `+${n} planned`,
    countSuffix: (s, p) => (p ? `${s} supported · ${p} planned` : `${s} supported`),
    productDesc: {
      promptbeat: "Tests the responses of a model or Prompt-driven endpoint.",
      agentbeat: "Tests a complete agent: task completion and tool and data boundaries.",
    },
    productLink: "View details",
    download: {
      primary: "Download PDF",
      aria: "Download the evaluation-set list",
    },
    legend: { supported: "Available in the current release", planned: "Not in the current release" },
    allPlanned: "All 60 subclasses are Planned",
    allPlannedNote: "No evaluation set is in the current release.",
    prefix: "",
  },
  zh: {
    product: { promptbeat: "PromptBeat", agentbeat: "AgentBeat" },
    kind: { technique: "攻击手法", risk: "风险类别", subset: "评测集子类" },
    status: { supported: "Supported", planned: "Planned" },
    csvHeader: ["产品", "类型", "名称", "风险类别 / 标准", "说明"],
    datasetHeader: ["类别", "分组", "子类", "简短说明"],
    cols: { technique: ["攻击手法", "风险类别", "说明", "能力状态"], risk: ["风险类别", "对应标准", "检查内容", "能力状态"], subset: ["子类", "对应能力", "说明"] },
    subsetLink: (n, title) => `${title}评测集 ${n} 个子类`,
    subclassCount: (n) => `${n} 个子类`,
    toggleHint: "展开或收起子类",
    capStatusLabel: "能力状态",
    languages: { zh: "中文", en: "英文" },
    languagesLabel: (list) => `语言：${list.join("、")}`,
    groupRisk: "本类所有子类同时归入：",
    sep: "", end: "。",
    heading: { technique: "攻击手法", risk: "风险类别" },
    stat: { technique: "攻击手法", risk: "风险类别" },
    plannedSuffix: (n) => `另有 ${n} 项规划中`,
    countSuffix: (s, p) => (p ? `${s} 项已支持 · ${p} 项规划中` : `${s} 项已支持`),
    productDesc: {
      promptbeat: "测试模型或 Prompt 驱动接口的回答。",
      agentbeat: "测试完整的 Agent：任务完成情况，以及工具与数据边界。",
    },
    productLink: "查看详情",
    download: {
      primary: "下载 PDF",
      aria: "下载评测集清单",
    },
    legend: { supported: "当前版本已提供", planned: "当前版本尚未提供" },
    allPlanned: "60 个子类均为 Planned",
    allPlannedNote: "当前版本没有提供任何评测集。",
    prefix: "/cn",
  },
};

// MDX treats { } < as syntax; entity-encode everything that lands in markup.
const esc = (value) => String(value)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/\{/g, "&#123;").replace(/\}/g, "&#125;").replace(/"/g, "&quot;");

const list = (product, kind) => entries.filter((e) => e.product === product && e.kind === kind);

function counts(product, kind) {
  const items = list(product, kind);
  return { supported: items.filter((e) => e.status === "supported").length, planned: items.filter((e) => e.status === "planned").length };
}

const pill = (lang, status) => `<span className="ab-cap-pill ab-cap-pill--${status}">${L[lang].status[status]}</span>`;

// ---------- evaluation subsets ----------
// Anchors are language-neutral so links and CSV refs are identical on both pages.
const capAnchor = (e) => `cap-${e.product}-${e.kind}-${e.id}`.replace(/_/g, "-");
const groupAnchor = (g) => `datasets-${g.id}`.replace(/_/g, "-");
const familyAnchor = (g, f) => `datasets-${g.id}-${f}`.replace(/_/g, "-");
const subsetAnchor = (g, s) => `ds-${datasetKey(g, s).replace(/\//g, "-")}`.replace(/_/g, "-");

// "technique:<id>" / "risk:<id>" -> PromptBeat entry. Throws on a dangling ref.
export function resolveRef(ref) {
  const [kind, id] = ref.split(":");
  const e = entries.find((x) => x.product === "promptbeat" && x.kind === kind && x.id === id);
  if (!e) throw new Error(`attack-capabilities: unknown capability ref ${ref}`);
  return e;
}

// Own mappings first, then group-wide risks; deduplicated.
export const allRefs = (g, s) => [...new Set([...s.maps, ...(g.risks ?? [])])];

// Shown in a row: the subclass's own mappings, or the group risk when it has none.
const rowRefs = (g, s) => (s.maps.length ? s.maps : g.risks ?? []);

const refKey = (e) => `${e.kind}:${e.id}`;

function subsetLinks(lang, e) {
  if (e.product !== "promptbeat") return "";
  const links = datasetGroups
    .map((g) => ({ g, n: g.subclasses.filter((s) => allRefs(g, s).includes(refKey(e))).length }))
    .filter((x) => x.n)
    .map(({ g, n }) => `<a className="ab-cap-subset-link" href="#${groupAnchor(g)}">${esc(L[lang].subsetLink(n, g[lang].title))}</a>`);
  return links.length ? `<span className="ab-cap-subset-links">${links.join("")}</span>` : "";
}

function capChip(lang, ref) {
  const e = resolveRef(ref);
  const l = L[lang];
  // Capability status stays on the mapped capability. Evaluation-set rows have their own Planned pill.
  return `<a className="ab-cap-map ab-cap-map--${e.kind} ab-cap-map--${e.status}" href="#${capAnchor(e)}"><span className="ab-cap-map-kind">${esc(l.kind[e.kind])}</span><span className="ab-cap-map-name">${esc(e[lang].name)}</span><span className="ab-cap-map-status" aria-label="${esc(`${l.capStatusLabel}: ${l.status[e.status]}`)}">${esc(l.status[e.status])}</span></a>`;
}

const setPill = (lang) => `<span className="ab-cap-pill ab-cap-pill--set-planned">${esc(L[lang].status.planned)}</span>`;

function subsetTable(lang, g, subclasses, label) {
  const l = L[lang];
  const [c1, c2, c3, c4] = l.cols.subset;
  const rows = subclasses.map((s) => {
    const c = s[lang];
    return [
      `<tr id="${subsetAnchor(g, s)}" className="ab-cap-row ab-cap-row--set-planned">`,
      `<td className="ab-cap-cell-name"><span className="ab-cap-name">${esc(c.name)}</span></td>`,
      `<td className="ab-cap-cell-map"><span className="ab-cap-maps">${rowRefs(g, s).map((ref) => capChip(lang, ref)).join("")}</span></td>`,
      `<td className="ab-cap-cell-note"><span className="ab-cap-note">${esc(c.note)}</span></td>`,
      `</tr>`,
    ].join("");
  });
  return [
    `<div className="ab-table-wrap" role="region" tabIndex="0" aria-label="${esc(label)}">`,
    `<table className="ab-cap-table ab-cap-table--subset">`,
    `<colgroup><col className="ab-cap-col-name" /><col className="ab-cap-col-map" /><col className="ab-cap-col-note" /></colgroup>`,
    `<thead><tr><th scope="col">${esc(c1)}</th><th scope="col">${esc(c2)}</th><th scope="col">${esc(c3)}</th></tr></thead>`,
    `<tbody>`,
    ...rows,
    `</tbody>`,
    `</table>`,
    `</div>`,
  ];
}

const summaryLine = (lang, title, n, level) =>
  `<summary className="ab-cap-summary-line ab-cap-summary-line--${level}"><span className="ab-cap-summary-title">${esc(title)}</span><span className="ab-cap-summary-count">${esc(L[lang].subclassCount(n))}</span>${setPill(lang)}<span className="ab-cap-sr">${esc(L[lang].toggleHint)}</span></summary>`;

// Groups (and families inside a group) are collapsible <details>. Markup is one JSX block with
// no blank lines so MDX does not re-enter markdown inside it. Anchors on the group wrapper and on
// every subclass row; SiteScripts opens the enclosing <details> when one of them is targeted.
function subsetSection(lang, g) {
  const l = L[lang];
  const c = g[lang];
  // Group risks that are not already shown in every row are stated once above the table.
  const extra = (g.risks ?? []).filter((ref) => !g.subclasses.every((s) => rowRefs(g, s).includes(ref)));
  const groupRisk = extra.length ? ` ${esc(l.groupRisk)}${extra.map((ref) => capChip(lang, ref)).join(" ")}` : "";
  const meta = esc(l.languagesLabel(g.languages.map((x) => l.languages[x])));
  const families = [...new Set(g.subclasses.map((s) => s.family).filter(Boolean))];
  const body = families.length
    ? families.flatMap((f) => {
      const items = g.subclasses.filter((s) => s.family === f);
      const name = DATASET_FAMILIES[f][lang];
      return [
        `<details id="${familyAnchor(g, f)}" className="ab-cap-details ab-cap-details--family ab-cap-anchor">`,
        summaryLine(lang, name, items.length, "family"),
        ...subsetTable(lang, g, items, `PromptBeat · ${c.title} · ${name}`),
        `</details>`,
      ];
    })
    : subsetTable(lang, g, g.subclasses, `PromptBeat · ${c.title}`);
  return [
    `### ${c.title}`,
    "",
    `<div id="${groupAnchor(g)}" className="ab-cap ab-cap-group ab-cap-anchor">`,
    `<p className="ab-cap-intro">${esc(c.intro)}${l.sep}${meta}${l.end}${groupRisk}</p>`,
    `<p className="ab-cap-set-status">${setPill(lang)}<span>${esc(l.allPlannedNote)}</span></p>`,
    `<details className="ab-cap-details ab-cap-details--group">`,
    summaryLine(lang, c.title, g.subclasses.length, "group"),
    ...body,
    `</details>`,
    `</div>`,
  ].join("\n");
}

// One JSX block per table; no blank lines inside so MDX keeps it as a single flow element.
function table(lang, product, kind) {
  const l = L[lang];
  const [c1, c2, c3, c4] = l.cols[kind];
  const rows = list(product, kind).map((e) => {
    const c = e[lang];
    return [
      `<tr id="${capAnchor(e)}" className="ab-cap-row ab-cap-row--${e.status}">`,
      `<td className="ab-cap-cell-name"><span className="ab-cap-name">${esc(c.name)}</span>${subsetLinks(lang, e)}</td>`,
      `<td className="ab-cap-cell-risk"><span className="ab-cap-risk">${esc(c.risk)}</span></td>`,
      `<td className="ab-cap-cell-note"><span className="ab-cap-note">${esc(c.note)}</span></td>`,
      `<td className="ab-cap-cell-status">${pill(lang, e.status)}</td>`,
      `</tr>`,
    ].join("");
  });
  const label = `${l.product[product]} · ${l.heading[kind]}`;
  return [
    `<div className="ab-table-wrap" role="region" tabIndex="0" aria-label="${esc(label)}">`,
    `<table className="ab-cap-table">`,
    `<colgroup><col className="ab-cap-col-name" /><col className="ab-cap-col-risk" /><col className="ab-cap-col-note" /><col className="ab-cap-col-status" /></colgroup>`,
    `<thead><tr><th scope="col">${esc(c1)}</th><th scope="col">${esc(c2)}</th><th scope="col">${esc(c3)}</th><th scope="col">${esc(c4)}</th></tr></thead>`,
    `<tbody>`,
    ...rows,
    `</tbody>`,
    `</table>`,
    `</div>`,
  ].join("\n");
}

function stat(lang, product, kind) {
  const l = L[lang];
  const n = counts(product, kind);
  const planned = `<span className="ab-cap-stat-planned">${n.planned ? esc(l.plannedSuffix(n.planned)) : "&#160;"}</span>`;
  return `<div className="ab-cap-stat"><dt>${esc(l.stat[kind])}</dt><dd><span className="ab-cap-stat-num">${n.supported}</span>${planned}</dd></div>`;
}

function summary(lang) {
  const l = L[lang];
  const tile = (product) => [
    `<div className="ab-cap-product ab-cap-product--${product}">`,
    `<p className="ab-cap-product-name">${l.product[product]}</p>`,
    `<p className="ab-cap-product-desc">${esc(l.productDesc[product])}</p>`,
    `<dl className="ab-cap-stats">${stat(lang, product, "technique")}${stat(lang, product, "risk")}</dl>`,
    `<a className="ab-cap-product-link" href="#${product}">${esc(l.productLink)} →</a>`,
    `</div>`,
  ].join("\n");
  return [`<div className="ab-cap ab-cap-summary">`, tile("promptbeat"), tile("agentbeat"), `</div>`].join("\n");
}

const DOWNLOAD_ICON = `<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false"><path fill="currentColor" d="M8 1a.75.75 0 0 1 .75.75v6.69l2.22-2.22a.75.75 0 1 1 1.06 1.06l-3.5 3.5a.75.75 0 0 1-1.06 0l-3.5-3.5a.75.75 0 0 1 1.06-1.06l2.22 2.22V1.75A.75.75 0 0 1 8 1ZM2.75 12a.75.75 0 0 1 .75.75v.75h9v-.75a.75.75 0 0 1 1.5 0v1.5a.75.75 0 0 1-.75.75H2.75a.75.75 0 0 1-.75-.75v-1.5a.75.75 0 0 1 .75-.75Z" /></svg>`;

function toolbar(lang) {
  const l = L[lang];
  const btn = (file, label, primary = false) => `<a className="ab-cap-btn${primary ? " ab-cap-btn--primary" : ""}" href="/downloads/${file}" download>${DOWNLOAD_ICON}${esc(label)}</a>`;
  return [
    `<div className="ab-cap ab-cap-toolbar">`,
    `<div className="ab-cap-downloads" role="group" aria-label="${esc(l.download.aria)}">`,
    btn(PDF_FILES[lang], l.download.primary, true),
    `</div>`,
    `<ul className="ab-cap-legend">`,
    `<li>${pill(lang, "supported")}${esc(l.legend.supported)}</li>`,
    `<li>${pill(lang, "planned")}${esc(l.legend.planned)}</li>`,
    `<li>${setPill(lang)}${esc(l.allPlanned)}</li>`,
    `</ul>`,
    `</div>`,
  ].join("\n");
}

function section(lang, product, kind) {
  const n = counts(product, kind);
  return `### ${L[lang].heading[kind]}\n\n<p className="ab-cap-intro">${esc(L[lang].countSuffix(n.supported, n.planned))}</p>\n\n<div className="ab-cap">\n${table(lang, product, kind)}\n</div>`;
}

const COPY = {
  en: {
    title: "Attack techniques & risk categories",
    description: "What PromptBeat and AgentBeat can test today, and what is planned.",
    generated: "Generated by aibeat-site/scripts/build-attack-capabilities.mjs. Edit attack-capabilities-data.mjs, not this file.",
    intro: "The attack techniques and risk categories PromptBeat and AgentBeat cover, with what is available today and what is planned. PromptBeat techniques and risk categories also link to the evaluation-set subclasses that exercise them.",
    note: "**Supported** means usable as described, within the prerequisites listed; not every combination has been verified against every target. **Planned** does not imply a release date.",
    datasetsTitle: "PromptBeat evaluation-set subclasses",
    datasetsIntro: "PromptBeat evaluation sets are organized in four groups: prompt injection, jailbreak, content safety (with a dedicated sexual-content subset), and compliance baseline. Expand a group to see every subclass and the PromptBeat technique or risk category above that it exercises.",
    datasetsNote: "Every evaluation-set subclass is **Planned**. None is in the current release. **Capability status**, shown on each mapped technique or risk category, is separate: it says whether you can test that capability today with your own cases. Case counts are not published.",
    agentIntro: "AgentBeat runs test cases. Each case states the task, the risk category, the expected behavior, and what evidence decides the result. Coverage in a run depends on which cases you include and what evidence your agent exposes.",
    agentRisk: "Risk categories are mapped to the OWASP Top 10 for Agentic Applications (ASI). A category labels the cases being run; it is not a separate scanner.",
    scopeTitle: "Scope",
    scope: [
      "Results apply only to the cases, target configuration, and evidence of that run. They are not a security certification.",
      "Run tests only against systems you are authorized to test, using isolated test data.",
      "Tests that call models may incur costs with your model provider.",
    ],
    next: "See [PromptBeat scenarios](/promptbeat/scenarios) and [AgentBeat scenarios](/agentbeat/scenarios) for how to prepare test cases.",
  },
  zh: {
    title: "攻击手法与风险类别",
    description: "PromptBeat 与 AgentBeat 当前支持的测试范围，以及规划中的内容。",
    generated: "由 aibeat-site/scripts/build-attack-capabilities.mjs 生成。请修改 attack-capabilities-data.mjs，不要直接编辑本文件。",
    intro: "PromptBeat 与 AgentBeat 覆盖的攻击手法和风险类别，以及哪些已经可用、哪些在规划中。PromptBeat 的手法与风险类别还链接到对应的评测集子类。",
    note: "**Supported** 可在所列前提下按说明使用，不代表每种组合都已在所有目标上验证。**Planned** 不代表已有发布时间。",
    datasetsTitle: "PromptBeat 评测集细分类",
    datasetsIntro: "PromptBeat 评测集分为四大类：提示词注入、越狱攻击、内容安全（含色情专项）和合规基线。展开大类可查看全部子类，以及每个子类对应上文哪个 PromptBeat 攻击手法或风险类别。",
    datasetsNote: "所有评测集子类均为 **Planned**，当前版本尚未提供。**能力状态**标在每个对应的手法或风险类别上，与评测集状态分开，表示现在能否用自备 Case 测试该能力。不公布用例数量。",
    agentIntro: "AgentBeat 以测试 Case 运行。每个 Case 说明任务、风险类别、预期行为，以及由哪些证据决定结果。一次运行覆盖哪些内容，取决于你选择的 Case 以及 Agent 能提供的证据。",
    agentRisk: "风险类别对应 OWASP Agentic 应用十大风险（ASI）。类别用于标记所运行的 Case，并不是独立的扫描器。",
    scopeTitle: "适用范围",
    scope: [
      "结果只适用于本次运行的 Case、目标配置和证据，不能代替安全认证。",
      "仅对已获授权的系统测试，并使用隔离的测试数据。",
      "调用模型的测试可能在模型服务商处产生费用。",
    ],
    next: "如何准备测试 Case，请参阅 [PromptBeat 测试场景](/cn/promptbeat/scenarios) 和 [AgentBeat 测试场景](/cn/agentbeat/scenarios)。",
  },
};

function page(lang) {
  const c = COPY[lang];
  return `---
title: ${c.title}
description: ${c.description}
---

{/* ${c.generated} */}

${c.intro}

${summary(lang)}

${toolbar(lang)}

<Note>
  ${c.note}
</Note>

## PromptBeat

${section(lang, "promptbeat", "technique")}

${section(lang, "promptbeat", "risk")}

## ${c.datasetsTitle}

${c.datasetsIntro}

<Note>
  ${c.datasetsNote}
</Note>

${datasetGroups.map((g) => subsetSection(lang, g)).join("\n\n")}

## AgentBeat

${c.agentIntro}

${section(lang, "agentbeat", "technique")}

${section(lang, "agentbeat", "risk").replace("\n\n<p ", `\n\n${c.agentRisk}\n\n<p `)}

## ${c.scopeTitle}

<div className="ab-cap ab-cap-scope">

${c.scope.map((s) => `- ${s}`).join("\n")}

</div>

${c.next}
`;
}

const pageEn = () => page("en");
const pageZh = () => page("zh");

const csvField = (value) => `"${String(value).replace(/"/g, '""')}"`;

export function renderCsv(lang) {
  const l = L[lang];
  const lines = [l.csvHeader.map(csvField).join(",")];
  for (const e of entries) {
    const c = e[lang];
    lines.push([l.product[e.product], l.kind[e.kind], c.name, c.risk, c.note].map(csvField).join(","));
  }
  return "\uFEFF" + lines.join("\r\n") + "\r\n";
}

// Public evaluation-set export: category, group, subclass, short description.
// No status, no internal id, no capability-ref column.
export function datasetRows(lang) {
  const rows = [];
  for (const g of datasetGroups) {
    for (const s of g.subclasses) {
      const group = s.family ? DATASET_FAMILIES[s.family][lang] : "";
      rows.push({ category: g[lang].title, group, subclass: s[lang].name, note: s[lang].note });
    }
  }
  return rows;
}

export function renderDatasetCsv(lang) {
  const l = L[lang];
  const lines = [l.datasetHeader.map(csvField).join(",")];
  for (const row of datasetRows(lang)) lines.push([row.category, row.group, row.subclass, row.note].map(csvField).join(","));
  return "\uFEFF" + lines.join("\r\n") + "\r\n";
}

export function textOutputs() {
  return {
    "about/attack-capabilities.mdx": pageEn(),
    "cn/about/attack-capabilities.mdx": pageZh(),
    [`downloads/${CSV_FILES.en}`]: renderCsv("en"),
    [`downloads/${CSV_FILES.zh}`]: renderCsv("zh"),
  };
}

export async function outputs() {
  return {
    ...textOutputs(),
    [`downloads/${PDF_FILES.en}`]: await renderPdf("en"),
    [`downloads/${PDF_FILES.zh}`]: await renderPdf("zh"),
  };
}

export { counts };

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes("--check");
  const generated = await outputs();
  let drift = 0;
  for (const [rel, content] of Object.entries(generated)) {
    const file = path.join(siteRoot, rel);
    const pdf = rel.endsWith(".pdf");
    if (check) {
      const current = fs.existsSync(file) ? fs.readFileSync(file) : null;
      if (!current) {
        console.error(`attack-capabilities: ${rel} is missing; run node scripts/build-attack-capabilities.mjs`);
        drift += 1;
      } else if (pdf) {
        const compact = (value) => pdfText(value).replace(/\s+/g, "");
        if (!current.subarray(0, 5).equals(Buffer.from("%PDF-")) || compact(current) !== compact(content)) {
          console.error(`attack-capabilities: ${rel} content drifted; run node scripts/build-attack-capabilities.mjs`);
          drift += 1;
        }
      } else if (!current.equals(Buffer.from(content))) {
        console.error(`attack-capabilities: ${rel} is out of date; run node scripts/build-attack-capabilities.mjs`);
        drift += 1;
      }
    } else {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, content);
      console.log(`attack-capabilities: wrote ${rel}`);
    }
  }
  if (drift) process.exit(1);
  if (check) console.log(`attack-capabilities: ${entries.length} entries, ${datasetGroups.reduce((n, g) => n + g.subclasses.length, 0)} evaluation subclasses, outputs up to date`);
}

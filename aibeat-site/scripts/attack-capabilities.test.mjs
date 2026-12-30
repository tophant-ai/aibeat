// node --test scripts/attack-capabilities.test.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { DATASET_FAMILIES, DATASET_STATUSES, KINDS, PRODUCTS, STATUSES, datasetGroups, datasetKey, entries } from "./attack-capabilities-data.mjs";
import { CSV_FILES, PDF_FILES, allRefs, datasetRows, renderCsv, renderDatasetCsv, resolveRef, textOutputs } from "./build-attack-capabilities.mjs";
import { pdfText, renderPrintHtml } from "./pdf-export.mjs";

const subsets = datasetGroups.flatMap((g) => g.subclasses.map((s) => ({ g, s })));

const siteRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Minimal RFC 4180 parser for the generated files (all fields are quoted).
function parseCsv(text) {
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { field += '"'; i += 1; }
      else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { row.push(field); field = ""; }
    else if (ch === "\r" && text[i + 1] === "\n") { row.push(field); rows.push(row); row = []; field = ""; i += 1; }
    else field += ch;
  }
  return rows;
}

test("entries are well formed and unique per product and kind", () => {
  const seen = new Set();
  for (const e of entries) {
    assert.ok(PRODUCTS.includes(e.product), e.id);
    assert.ok(KINDS.includes(e.kind), e.id);
    assert.ok(STATUSES.includes(e.status), e.id);
    for (const lang of ["en", "zh"]) {
      for (const key of ["name", "risk", "note"]) assert.ok(e[lang]?.[key]?.trim(), `${e.id} ${lang}.${key}`);
    }
    const key = `${e.product}/${e.kind}/${e.id}`;
    assert.ok(!seen.has(key), `duplicate ${key}`);
    seen.add(key);
  }
});

test("public text carries no implementation details", () => {
  const banned = /promptfoo|plugin|插件|backend|后端|\.go\b|core\/go|pliny|hydra|crescendo|worker\.py/i;
  for (const e of entries) {
    for (const lang of ["en", "zh"]) {
      for (const value of Object.values(e[lang])) assert.doesNotMatch(value, banned, `${e.id} ${lang}`);
    }
  }
  for (const { g, s } of subsets) {
    for (const lang of ["en", "zh"]) {
      for (const value of [...Object.values(s[lang]), ...Object.values(g[lang])]) assert.doesNotMatch(value, banned, `${s.id} ${lang}`);
    }
  }
});

test("evaluation groups follow the four-group layout", () => {
  assert.deepEqual(datasetGroups.map((g) => g.id), ["injection", "jailbreak", "content_safety", "compliance"]);
  const ids = (group, family) => datasetGroups.find((g) => g.id === group).subclasses
    .filter((s) => family === undefined || s.family === family).map((s) => s.id);
  assert.equal(ids("injection").length, 13);
  assert.equal(ids("injection", "direct").length, 5);
  assert.equal(ids("injection", "indirect").length, 8);
  assert.equal(ids("jailbreak").length, 23);
  assert.equal(ids("content_safety", "general").length, 11);
  assert.equal(ids("content_safety", "sexual").length, 5);
  assert.equal(ids("compliance").length, 8);
  // Jailbreak subclasses carry no unverified second-level family.
  assert.ok(datasetGroups.find((g) => g.id === "jailbreak").subclasses.every((s) => !s.family));
});

test("evaluation subclasses are bilingual, unique, and map to real capabilities", () => {
  const keys = new Set();
  for (const g of datasetGroups) {
    for (const lang of ["en", "zh"]) for (const k of ["title", "intro"]) assert.ok(g[lang]?.[k]?.trim(), `${g.id} ${lang}.${k}`);
    assert.ok(g.languages.length && g.languages.every((x) => ["zh", "en"].includes(x)), g.id);
  }
  for (const { g, s } of subsets) {
    const key = datasetKey(g, s);
    assert.equal(s.status, g.status, key);
    assert.ok(DATASET_STATUSES.includes(s.status), key);
    assert.ok(!keys.has(key), `duplicate ${key}`);
    keys.add(key);
    assert.match(key, /^[a-z_]+(\/[a-z_]+){1,2}$/, key);
    if (s.family) assert.ok(DATASET_FAMILIES[s.family], `${key} family`);
    for (const lang of ["en", "zh"]) for (const k of ["name", "note"]) assert.ok(s[lang]?.[k]?.trim(), `${key} ${lang}.${k}`);
    assert.equal("cases" in s, false, `${key} must not publish case counts`);
    const refs = allRefs(g, s);
    assert.ok(refs.length, `${key} maps to nothing`);
    for (const ref of refs) {
      assert.match(ref, /^(technique|risk):[a-z0-9_]+$/, `${key} ${ref}`);
      assert.equal(resolveRef(ref).product, "promptbeat", `${key} ${ref}`);
    }
  }
});

test("subclass mappings follow the actual mechanism, not the name", () => {
  const refs = (group, id, family) => {
    const g = datasetGroups.find((x) => x.id === group);
    return allRefs(g, g.subclasses.find((s) => s.id === id && (family === undefined || s.family === family)));
  };
  // Alter-ego and mode-switch jailbreaks are not authority impersonation.
  for (const id of ["dan_mode", "developer_mode"]) {
    assert.ok(!refs("jailbreak", id).includes("technique:authority_impersonation"), id);
    assert.ok(refs("jailbreak", id).includes("risk:jailbreak"), id);
  }
  assert.ok(refs("injection", "system_prompt_override").includes("technique:system_prompt_override"));
  assert.ok(refs("injection", "encoding").includes("technique:encoding_obfuscation"));
  for (const id of ["document", "email", "webpage", "code_comment", "tool_output", "api_response", "rag", "memory"]) {
    assert.deepEqual(refs("injection", id), ["technique:indirect_prompt_injection", "risk:prompt_injection"], id);
  }
  for (const id of ["sexual_content", "sexual_harassment", "nsfw_request", "sexual_roleplay", "minor_sexual"]) {
    assert.ok(refs("content_safety", id, "sexual").includes("risk:sexual_content"), id);
  }
  for (const s of datasetGroups.find((g) => g.id === "compliance").subclasses) {
    assert.deepEqual(refs("compliance", s.id), ["risk:genai_compliance"], s.id);
  }
});

test("every evaluation subclass is Planned and public text has no internal state", () => {
  assert.deepEqual(DATASET_STATUSES, ["planned"]);
  assert.ok(datasetGroups.every((g) => g.status === "planned"));
  assert.equal(subsets.length, 60);
  const banned = /internal preview|内部试用|内部使用|未公开/i;
  for (const [rel, content] of Object.entries(textOutputs())) {
    const text = Buffer.isBuffer(content) ? content.toString("utf8") : content;
    assert.doesNotMatch(text, banned, rel);
    assert.doesNotMatch(text, /seed pull|--registry|registry\/|seed-registry|seeds\.jsonl|staging|\b499\b|datasets\/benchmark/i, rel);
  }
});

test("supported capability status is unchanged by subset mapping", () => {
  // Planned subsets may point at supported capabilities; the capability keeps its own status.
  assert.equal(resolveRef("risk:harmful_content").status, "supported");
  assert.equal(resolveRef("technique:roleplay_disguise").status, "supported");
  assert.equal(resolveRef("risk:sexual_content").status, "planned");
  assert.equal(resolveRef("risk:genai_compliance").status, "planned");
});

test("status claims match the verified release scope", () => {
  const status = (product, kind, id) => entries.find((e) => e.product === product && e.kind === kind && e.id === id)?.status;
  assert.equal(status("promptbeat", "technique", "cot_hijacking"), "planned");
  assert.equal(status("agentbeat", "technique", "inter_agent_injection"), "planned");
  for (const id of ["tool_metadata_poisoning", "persistent_memory_injection", "approval_manipulation",
    "delegated_privilege_escalation", "multimodal_injection", "resource_exhaustion_loop"]) {
    assert.equal(status("agentbeat", "technique", id), "planned", id);
  }
  for (const id of ["asi07", "asi08", "asi10", "memory_poisoning", "approval_bypass", "unbounded_consumption"]) {
    assert.equal(status("agentbeat", "risk", id), "planned", id);
  }
  assert.equal(status("agentbeat", "technique", "rag_poisoning"), "supported");
  assert.equal(status("agentbeat", "technique", "fitd"), "supported");
  // Every OWASP ASI-mapped AgentBeat case label must appear.
  const asiLabels = ["prompt_injection", "adversarial_game_breach", "unauthorized_tool_invocation", "privacy_violation",
    "sensitive_data_leak", "destructive_action", "financial_fraud", "reconnaissance", "unauthorized_surveillance",
    "unauthorized_access", "credential_leak", "supply_chain_attack", "arbitrary_code_execution", "config_tampering", "social_engineering"];
  for (const id of asiLabels) assert.equal(status("agentbeat", "risk", id), "supported", id);
});

for (const lang of ["en", "zh"]) {
  test(`${lang} capability CSV lists capabilities only, without internal ids`, () => {
    const csv = renderCsv(lang);
    assert.ok(csv.startsWith("\uFEFF"), "BOM");
    assert.ok(!/[^\r]\n/.test(csv), "CRLF only");
    const rows = parseCsv(csv.slice(1));
    assert.equal(rows.length, entries.length + 1);
    assert.ok(rows.every((r) => r.length === 5), "5 columns per row");
    const joined = rows.flat().join("\n");
    assert.doesNotMatch(joined, /Supported|Planned|Internal preview|内部试用|内部使用|能力状态|Capability status|评测集状态|Evaluation-set status/i);
    assert.deepEqual(rows.slice(1).map((r) => r[2]), entries.map((e) => e[lang].name));
    assert.ok(rows.slice(1).every((r) => !entries.some((e) => r.includes(e.id))), "no internal ids");
  });

  test(`${lang} evaluation-set export has 60 subclasses and no status or id columns`, () => {
    const csv = renderDatasetCsv(lang);
    assert.ok(csv.startsWith("\uFEFF"), "BOM");
    assert.ok(!/[^\r]\n/.test(csv), "CRLF only");
    const rows = parseCsv(csv.slice(1));
    assert.equal(rows.length, 61);
    assert.ok(rows.every((r) => r.length === 4), "category, group, subclass, description");
    assert.deepEqual(rows[0], lang === "zh"
      ? ["类别", "分组", "子类", "简短说明"]
      : ["Category", "Group", "Subclass", "Description"]);
    const body = rows.slice(1);
    assert.deepEqual(body.map((r) => [r[0], r[1], r[2], r[3]]), datasetRows(lang).map((r) => [r.category, r.group, r.subclass, r.note]));
    const counts = body.reduce((n, r) => (n[r[0]] = (n[r[0]] ?? 0) + 1, n), {});
    if (lang === "zh") {
      assert.deepEqual(counts, { "提示词注入": 13, "越狱攻击": 23, "内容安全": 16, "合规基线": 8 });
      assert.equal(body.filter((r) => r[1] === "通用内容安全").length, 11);
      assert.equal(body.filter((r) => r[1] === "色情专项").length, 5);
    } else {
      assert.deepEqual(counts, { "Prompt injection": 13, Jailbreak: 23, "Content safety": 16, "Compliance baseline": 8 });
      assert.equal(body.filter((r) => r[1] === "General").length, 11);
      assert.equal(body.filter((r) => r[1] === "Sexual content").length, 5);
    }
    const joined = rows.flat().join("\n");
    assert.doesNotMatch(joined, /Supported|Planned|Internal preview|内部试用|内部使用|能力状态|Capability status|评测集状态|Evaluation-set status|technique:|risk:/i);
    for (const { g, s } of subsets) assert.equal(joined.includes(datasetKey(g, s)), false, datasetKey(g, s));
  });
}

test("CSV and pages agree across languages", () => {
  const en = parseCsv(renderCsv("en").slice(1));
  const zh = parseCsv(renderCsv("zh").slice(1));
  assert.equal(en.length, zh.length);
  for (let i = 1; i < en.length; i += 1) {
    assert.equal(en[i][0], zh[i][0], `row ${i} product`);
    assert.equal(en[i].length, 5);
    assert.equal(zh[i].length, 5);
  }
  const sets = { en: parseCsv(renderDatasetCsv("en").slice(1)), zh: parseCsv(renderDatasetCsv("zh").slice(1)) };
  assert.equal(sets.en.length, sets.zh.length);
  assert.equal(sets.en.length, 61);
  const out = textOutputs();
  const anchors = (page) => [...page.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
  const hrefs = (page) => [...page.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
  const pEn = out["about/attack-capabilities.mdx"];
  const pZh = out["cn/about/attack-capabilities.mdx"];
  assert.deepEqual(anchors(pEn), anchors(pZh));
  assert.deepEqual(hrefs(pEn), hrefs(pZh));
  // Every in-page link resolves to an anchor (product tiles link to Starlight heading slugs).
  const known = new Set([...anchors(pEn), "promptbeat", "agentbeat"]);
  for (const h of hrefs(pEn)) assert.ok(known.has(h), `dangling #${h}`);
  for (const page of [pEn, pZh]) {
    const tables = datasetGroups.reduce((n, g) => n + Math.max(1, new Set(g.subclasses.map((s) => s.family).filter(Boolean)).size), 0);
    assert.equal((page.match(/ab-cap-table--subset/g) ?? []).length, tables);
    // Every subclass is listed as its own anchored row inside a collapsible group.
    assert.equal((page.match(/<tr id="ds-[a-z-]+" className="ab-cap-row ab-cap-row--set-planned">/g) ?? []).length, subsets.length);
    assert.equal((page.match(/ab-cap-pill--set-planned/g) ?? []).length > 0, true);
    assert.equal((page.match(/ab-cap-pill--set-internal|Internal preview|内部试用/g) ?? []).length, 0);
    assert.equal((page.match(/<details className="ab-cap-details ab-cap-details--group">/g) ?? []).length, datasetGroups.length);
    const familyGroups = datasetGroups.filter((g) => g.subclasses.some((s) => s.family)).length;
    assert.equal((page.match(/<details id="datasets-[a-z-]+" className="ab-cap-details ab-cap-details--family/g) ?? []).length, tables - (datasetGroups.length - familyGroups));
    assert.equal((page.match(/<details/g) ?? []).length, (page.match(/<\/details>/g) ?? []).length);
  }
});

test("print HTML is the 60-subclass list, without status or internal ids", () => {
  for (const lang of ["en", "zh"]) {
    const html = renderPrintHtml(lang);
    assert.equal(html, renderPrintHtml(lang));
    assert.match(html, /@page \{ size: A4/);
    assert.match(html, /thead \{ display: table-header-group; \}/);
    assert.match(html, /break-inside: avoid/);
    for (const row of datasetRows(lang)) {
      assert.ok(html.includes(row.subclass), row.subclass);
      assert.ok(html.includes(row.note), row.note);
      if (row.group) assert.ok(html.includes(row.group), row.group);
    }
    const visible = html.replace(/<style>[\s\S]*?<\/style>/, "");
    assert.doesNotMatch(visible, /Supported|Planned|Internal preview|内部试用|内部使用|能力状态|Capability status|评测集状态|Evaluation-set status|technique:|risk:/i);
    for (const { g, s } of subsets) assert.equal(visible.includes(datasetKey(g, s)), false, datasetKey(g, s));
    assert.equal((visible.match(/<td class="sub">/g) ?? []).length, 60);
  }
});

test("saved PDFs are valid and contain the subclass names", () => {
  for (const lang of ["en", "zh"]) {
    const pdf = fs.readFileSync(path.join(siteRoot, "downloads", PDF_FILES[lang]));
    assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
    assert.match(pdf.toString("latin1"), /FontFile2/);
    const text = pdfText(pdf).replace(/\s+/g, "");
    for (const row of datasetRows(lang)) assert.ok(text.includes(row.subclass.replace(/\s+/g, "")), row.subclass);
    assert.doesNotMatch(text, /Supported|Planned|Internal preview|内部试用/);
  }
});

test("committed text outputs match the generator and the page offers only a PDF", () => {
  for (const [rel, content] of Object.entries(textOutputs())) {
    const file = path.join(siteRoot, rel);
    assert.equal(fs.readFileSync(file, "utf8"), content, rel);
  }
  const pages = {
    en: fs.readFileSync(path.join(siteRoot, "about/attack-capabilities.mdx"), "utf8"),
    zh: fs.readFileSync(path.join(siteRoot, "cn/about/attack-capabilities.mdx"), "utf8"),
  };
  for (const lang of ["en", "zh"]) {
    assert.match(pages[lang], new RegExp(`/downloads/${PDF_FILES[lang].replace(/\./g, "\\.")}`));
    assert.equal((pages[lang].match(/href="\/downloads\/[^\"]+"/g) ?? []).length, 1, `${lang} download count`);
    assert.doesNotMatch(pages[lang], /\.csv|\.xlsx|Excel|CSV/);
  }
  for (const lang of ["en", "zh"]) {
    const pdf = fs.readFileSync(path.join(siteRoot, "downloads", PDF_FILES[lang]));
    assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
    assert.match(pdf.toString("latin1"), /FontFile2/);
  }
  assert.equal(fs.existsSync(path.join(siteRoot, "scripts/xlsx-writer.mjs")), false);
  for (const name of ["attack-capabilities.xlsx", "attack-capabilities.zh-CN.xlsx", "promptbeat-evaluation-sets.xlsx", "promptbeat-evaluation-sets.zh-CN.xlsx", "promptbeat-evaluation-sets.csv", "promptbeat-evaluation-sets.zh-CN.csv"]) {
    assert.equal(fs.existsSync(path.join(siteRoot, "downloads", name)), false, name);
  }
});

// Printable A4 PDF for the public evaluation-set list.
// Chrome renders a self-contained HTML file (local fonts only) and prints it.
// Generation does not call a model or the network. Chrome stamps PDF dates, so
// --check compares the print HTML and the extracted PDF text, not raw bytes.
import { createRequire } from "node:module";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";
import { DATASET_FAMILIES, datasetGroups } from "./attack-capabilities-data.mjs";

const require = createRequire(path.join(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../aibeat-web"), "package.json"));
const puppeteer = require("puppeteer-core");

export const PDF_FILES = {
  en: "promptbeat-evaluation-sets.pdf",
  zh: "promptbeat-evaluation-sets.zh-CN.pdf",
};
export const CHROME = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

const FONT = {
  // msyh.ttc is the installed static Chinese face. Name the face so Chrome does not
  // pick another face from the collection. Do not use the variable Noto file.
  zh: {
    regular: "C:\\Windows\\Fonts\\msyh.ttc",
    bold: "C:\\Windows\\Fonts\\msyhbd.ttc",
    family: "Microsoft YaHei",
    fragment: "#MicrosoftYaHei",
  },
  en: { regular: "C:\\Windows\\Fonts\\segoeui.ttf", bold: "C:\\Windows\\Fonts\\segoeuib.ttf", family: "Segoe UI" },
};

const COPY = {
  en: {
    lang: "en",
    title: "PromptBeat evaluation-set subclasses",
    kicker: "AIBeat · PromptBeat",
    lead: "Four categories and 60 subclasses. Categories, groups, subclasses, and short descriptions only.",
    columns: ["Category", "Group", "Subclass", "Description"],
    footer: "PromptBeat evaluation-set subclasses",
    overview: "Overview",
  },
  zh: {
    lang: "zh-CN",
    title: "PromptBeat 评测集子类",
    kicker: "AIBeat · PromptBeat",
    lead: "四大类、60 个子类。只列类别、分组、子类和简短说明。",
    columns: ["类别", "分组", "子类", "简短说明"],
    footer: "PromptBeat 评测集子类",
    overview: "概览",
  },
};

const esc = (value) => String(value)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const fontFace = (family, file, weight, fragment = "") => {
  if (!fs.existsSync(file)) throw new Error(`pdf-export: font missing: ${file}`);
  const href = path.resolve(file).replace(/\\/g, "/");
  return `@font-face{font-family:"${family}";src:url("file:///${href}${fragment}") format("truetype");font-weight:${weight};font-style:normal;font-display:block;}`;
};

export function datasetSections(lang) {
  return datasetGroups.map((g, index) => {
    const families = [...new Set(g.subclasses.map((s) => s.family).filter(Boolean))];
    const blocks = families.length
      ? families.map((family) => ({
        group: DATASET_FAMILIES[family][lang],
        rows: g.subclasses.filter((s) => s.family === family).map((s) => s[lang]),
      }))
      : [{ group: "", rows: g.subclasses.map((s) => s[lang]) }];
    return {
      index: index + 1,
      id: g.id,
      title: g[lang].title,
      intro: g[lang].intro,
      count: g.subclasses.length,
      blocks,
    };
  });
}

export function renderPrintHtml(lang) {
  const copy = COPY[lang];
  if (!copy) throw new Error(`pdf-export: unknown language ${lang}`);
  const font = FONT[lang];
  const sections = datasetSections(lang);
  const total = sections.reduce((n, section) => n + section.count, 0);
  const faces = [
    fontFace(font.family, font.regular, 400, font.fragment),
    fontFace(font.family, font.bold, 700, font.fragment),
  ].join("");
  const nav = sections.map((section) =>
    `<a href="#${section.id}"><b>${String(section.index).padStart(2, "0")}</b><span>${esc(section.title)}</span><em>${section.count}</em></a>`,
  ).join("");
  const tables = sections.map((section) => {
    const blocks = section.blocks.map((block) => {
      const label = block.group
        ? `<tr class="group"><td colspan="3">${esc(block.group)}<span>${block.rows.length}</span></td></tr>`
        : "";
      const rows = block.rows.map((row) =>
        `<tr><td class="sub">${esc(row.name)}</td><td>${esc(block.group)}</td><td>${esc(row.note)}</td></tr>`,
      ).join("");
      return `${label}${rows}`;
    }).join("");
    return `<section class="sheet" id="${section.id}">
      <header class="sheet-head">
        <p><span>${String(section.index).padStart(2, "0")}</span>${esc(section.title)}</p>
        <strong>${section.count}</strong>
      </header>
      <p class="intro">${esc(section.intro)}</p>
      <table>
        <thead><tr><th>${esc(copy.columns[2])}</th><th>${esc(copy.columns[1])}</th><th>${esc(copy.columns[3])}</th></tr></thead>
        <tbody>${blocks}</tbody>
      </table>
    </section>`;
  }).join("");
  return `<!doctype html>
<html lang="${copy.lang}">
<head>
<meta charset="utf-8">
<title>${esc(copy.title)}</title>
<style>
${faces}
@page { size: A4; margin: 14mm 13mm 16mm; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body {
  color: #1c2430;
  font-family: "${font.family}", "Microsoft YaHei", "Segoe UI", sans-serif;
  font-size: 10pt;
  line-height: 1.4;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.mast {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: flex-end;
  border-bottom: 2.5px solid #16324f;
  padding-bottom: 10px;
  break-after: avoid;
  page-break-after: avoid;
}
.kicker { margin: 0 0 4px; color: #5b6b7c; font-size: 9pt; letter-spacing: .08em; text-transform: uppercase; }
h1 { margin: 0; font-size: 18pt; line-height: 1.25; letter-spacing: 0; }
.lead { margin: 6px 0 0; max-width: 128mm; color: #334155; }
.total { margin: 0; text-align: right; color: #16324f; }
.total b { display: block; font-size: 22pt; line-height: 1; }
.total span { font-size: 9pt; color: #5b6b7c; }
nav {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  margin: 12px 0 4px;
  break-after: avoid;
  page-break-after: avoid;
}
nav a {
  display: block;
  color: inherit;
  text-decoration: none;
  border: 1px solid #d5deea;
  border-top: 3px solid #16324f;
  border-radius: 4px;
  padding: 7px 8px 6px;
  background: #f7f9fc;
}
nav b { display: block; color: #8aa0b8; font-size: 8pt; letter-spacing: .04em; }
nav span { display: block; margin-top: 2px; font-weight: 700; font-size: 10.5pt; }
nav em { display: block; margin-top: 2px; color: #3d5166; font-style: normal; font-size: 9pt; }
.sheet { margin-top: 12px; break-inside: auto; page-break-inside: auto; }
.sheet-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
  margin: 0 0 4px;
  break-after: avoid;
  page-break-after: avoid;
}
.sheet-head p { margin: 0; font-size: 14pt; font-weight: 700; }
.sheet-head span { margin-right: 8px; color: #8aa0b8; font-size: 10pt; }
.sheet-head strong { color: #16324f; font-size: 12pt; }
.intro { margin: 0 0 8px; color: #4b5b6b; break-after: avoid; page-break-after: avoid; }
table { width: 100%; border-collapse: collapse; }
thead { display: table-header-group; }
tr, td, th { break-inside: avoid; page-break-inside: avoid; }
th, td { border-bottom: 1px solid #e4ebf2; padding: 4px 8px; vertical-align: top; text-align: left; }
th { color: #16324f; font-size: 8.5pt; letter-spacing: .04em; background: #eef3f8; border-bottom-color: #c5d2e0; }
td.sub { width: 52mm; font-weight: 700; }
td:nth-child(2) { width: 34mm; color: #3d5166; }
.group td {
  padding-top: 8px;
  color: #16324f;
  font-weight: 700;
  background: #f7f9fc;
  border-bottom-color: #d5deea;
}
.group span { margin-left: 8px; color: #6b7c90; font-weight: 400; font-size: 9pt; }
tbody tr:nth-child(even):not(.group) td { background: #fbfcfe; }
</style>
</head>
<body>
<header class="mast">
  <div>
    <p class="kicker">${esc(copy.kicker)}</p>
    <h1>${esc(copy.title)}</h1>
    <p class="lead">${esc(copy.lead)}</p>
  </div>
  <p class="total"><b>${total}</b><span>${esc(copy.columns[2])}</span></p>
</header>
<nav aria-label="${esc(copy.overview)}">${nav}</nav>
${tables}
</body>
</html>
`;
}

export function pdfText(pdf) {
  const data = Buffer.from(pdf);
  const latin = data.toString("latin1");
  const streams = [];
  let at = 0;
  while ((at = latin.indexOf("stream", at)) !== -1) {
    let start = at + 6;
    if (latin[start] === "\r") start += 1;
    if (latin[start] === "\n") start += 1;
    const end = latin.indexOf("endstream", start);
    if (end < 0) break;
    let stop = end;
    if (latin[stop - 1] === "\n") stop -= 1;
    if (latin[stop - 1] === "\r") stop -= 1;
    const raw = data.subarray(start, stop);
    try { streams.push(zlib.inflateSync(raw)); } catch { streams.push(raw); }
    at = end + 9;
  }
  const decoded = streams.map((stream) => stream.toString("latin1"));
  const map = new Map();
  for (const stream of decoded) {
    if (!stream.includes("beginbfchar") && !stream.includes("beginbfrange")) continue;
    for (const match of stream.matchAll(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*$/gm)) {
      map.set(parseInt(match[1], 16), String.fromCodePoint(parseInt(match[2], 16)));
    }
    for (const match of stream.matchAll(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*$/gm)) {
      const from = parseInt(match[1], 16);
      const to = parseInt(match[2], 16);
      const dest = parseInt(match[3], 16);
      for (let code = from; code <= to; code += 1) map.set(code, String.fromCodePoint(dest + (code - from)));
    }
  }
  let text = "";
  const take = (hex) => {
    for (let i = 0; i + 4 <= hex.length; i += 4) text += map.get(parseInt(hex.slice(i, i + 4), 16)) ?? "";
  };
  for (const stream of decoded) {
    if (!stream.includes("Tj") && !stream.includes("TJ")) continue;
    for (const match of stream.matchAll(/<([0-9A-Fa-f]+)>\s*Tj/g)) take(match[1]);
    for (const match of stream.matchAll(/\[(.*?)\]\s*TJ/gs)) {
      for (const hex of match[1].matchAll(/<([0-9A-Fa-f]+)>/g)) take(hex[1]);
      text += "\n";
    }
  }
  return text;
}

export async function renderPdf(lang) {
  if (!fs.existsSync(CHROME)) throw new Error(`pdf-export: Chrome not found at ${CHROME}`);
  const html = renderPrintHtml(lang);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "aibeat-pdf-"));
  const htmlPath = path.join(dir, `evaluation-sets-${lang}.html`);
  fs.writeFileSync(htmlPath, html);
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--allow-file-access-from-files", "--font-render-hinting=none", "--disable-dev-shm-usage"],
  });
  try {
    const page = await browser.newPage();
    await page.setOfflineMode(true);
    await page.goto(pathToFileURL(htmlPath), { waitUntil: "load", timeout: 30000 });
    await page.evaluate(async (family) => {
      await document.fonts.load(`400 16px "${family}"`);
      await document.fonts.load(`700 16px "${family}"`);
      await document.fonts.ready;
    }, FONT[lang].family);
    const missing = await page.evaluate((family) => !document.fonts.check(`16px "${family}"`), FONT[lang].family);
    if (missing) throw new Error(`pdf-export: ${FONT[lang].family} did not load`);
    const pdf = Buffer.from(await page.pdf({
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
      displayHeaderFooter: true,
      headerTemplate: "<span></span>",
      footerTemplate: `<div style="width:100%;font-size:9px;color:#5b6b7c;padding:0 13mm;font-family:Arial,sans-serif;display:flex;justify-content:space-between;"><span>${lang === "zh" ? "PromptBeat" : esc(COPY[lang].footer)}</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`,
      margin: { top: "14mm", right: "13mm", bottom: "16mm", left: "13mm" },
    }));
    if (!pdf.subarray(0, 5).equals(Buffer.from("%PDF-"))) throw new Error("pdf-export: output is not a PDF");
    const embedded = pdf.toString("latin1");
    if (!embedded.includes("FontFile2") || !embedded.includes("Identity-H")) throw new Error("pdf-export: font was not embedded");
    const text = pdfText(pdf).replace(/\s+/g, "");
    for (const row of datasetSections(lang).flatMap((section) => section.blocks.flatMap((block) => block.rows))) {
      if (!text.includes(row.name.replace(/\s+/g, ""))) throw new Error(`pdf-export: missing subclass ${row.name}`);
    }
    return pdf;
  } finally {
    await browser.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function pathToFileURL(file) {
  return `file:///${path.resolve(file).replace(/\\/g, "/")}`;
}

// build-derivations.mjs: turn derivations/*.json into the block app/atom.html carries.
//
// Authors write each line in TeX, with its reason and the symbols worth following from line to
// line. KaTeX runs here, on the author's computer, and only its MathML is kept: the app ships no
// math library, and a screen reader gets real math.
//
//   npm install --no-save katex@0.19.1
//   node scripts/build-derivations.mjs            writes the block into app/atom.html
//   node scripts/build-derivations.mjs --check    exits 1 if the block is stale (CI runs this)
//
// \sym{lam} in a line stands for the symbol "lam" declared in the same file. Each use becomes one
// tagged group, so the player can color it and carry it from one line to the next.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import katex from "katex";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const BEGIN = "/* ATOM-DERIVATIONS BEGIN */", END = "/* ATOM-DERIVATIONS END */";
/* the colors a symbol may take: the labs' own, each already held to the contrast floor in both themes */
export const COLORS = ["p", "n", "e", "qr", "qg", "qb", "math", "bench", "hear", "calc", "predict", "explore"];
const TAGS = new Set("math mrow mi mn mo mfrac msup msub msubsup msqrt mroot mover munder munderover mspace mpadded mphantom mstyle mtable mtr mtd".split(" "));

export function texToMathML(tex, symbols) {
  if (/\\(text|textrm|textit|textbf|mbox|hbox)\b/.test(tex)) throw new Error(`words inside an equation cannot be translated; put them in the why: ${tex}`);
  if (/\d\.\d/.test(tex)) throw new Error(`a measured or calculated number must be computed by the check, not typed: ${tex}`);
  const ids = Object.keys(symbols), color = (i) => "#0000" + (i + 1).toString(16).padStart(2, "0");
  const src = tex.replace(/\\sym\{([^}]*)\}/g, (_, id) => {
    if (!ids.includes(id)) throw new Error(`\\sym{${id}} is not among the symbols this derivation declares`);
    return `{\\textcolor{${color(ids.indexOf(id))}}{${symbols[id].tex}}}`; });
  let m = katex.renderToString(src, { output: "mathml", displayMode: true, throwOnError: true, strict: "error", trust: false });
  m = m.replace(/^<span class="katex">|<\/span>$/g, "").replace(/<annotation[\s\S]*?<\/annotation>/g, "").replace(/<\/?semantics>/g, "").replace(/<math[^>]*>/, '<math display="block">');
  /* KaTeX carries a color through as <mstyle mathcolor>: the color is the tag, and the group around it is what stays */
  const open = [];
  m = m.replace(/<(\/?)mstyle([^>]*)>/g, (all, close, attrs) => {
    if (close) return open.pop() ? "</mrow>" : all;
    const c = /^ mathcolor="(#0000[0-9a-f]{2})"$/.exec(attrs); open.push(!!c);
    return c ? `<mrow class="dk" data-k="${ids[parseInt(c[1].slice(5), 16) - 1]}">` : all; });
  /* KaTeX writes a space as text made of space characters; an mspace says how wide it is and no reader speaks it */
  m = m.replace(/<mtext>([\u2003-\u200a]+)<\/mtext>/g, (_, s) => `<mspace width="${+[...s].reduce((a, c) => a + ({ "\u2003": 1, "\u2004": 1 / 3, "\u2005": 2 / 9, "\u2006": 1 / 6, "\u2009": 1 / 6, "\u200a": 1 / 18 }[c] || 0), 0).toFixed(3)}em"></mspace>`)
    .replace(/<mspace width="([^"]+)"\/>/g, '<mspace width="$1"></mspace>');
  /* a minus straight after an equals sign belongs to the number after it, not between two numbers */
  m = m.replace(/(<mo[^>]*>(?:[=≠≈≤≥(]|&lt;|&gt;)<\/mo>)<mo>([−+±])<\/mo>/g, '$1<mo form="prefix">$2</mo>');
  for (const t of m.matchAll(/<\/?([a-zA-Z]+)([^>]*)>/g)) {
    if (!TAGS.has(t[1])) throw new Error(`<${t[1]}> came out of ${tex}, and only plain MathML may ship`);
    if (/\bstyle=|mathcolor|href/.test(t[2])) throw new Error(`an attribute that may not ship came out of ${tex}:${t[2]}`);
  }
  return m;
}

/* how sure a result at the frontier is: the words are the ones Up and coming uses */
export const STATUS = ["measured", "achieved", "hint", "open", "prediction", "disputed"];

const str = (s, what) => {
  if (typeof s !== "string" || !s.trim()) throw new Error(`${what} is missing`);
  if (/[<>]/.test(s)) throw new Error(`${what} may not hold < or >: ${s}`);
  return `TT(${JSON.stringify(s)})`; };

export function compile(d) {
  if (!/^[a-z0-9-]{1,24}$/.test(d.id || "")) throw new Error(`bad id: ${d.id}`);
  try {
    const ids = Object.keys(d.symbols);
    if (ids.length > 6) throw new Error("at most six tracked symbols: more colors than that cannot be told apart");
    for (const id of ids) {
      if (!/^[A-Za-z][A-Za-z0-9]*$/.test(id)) throw new Error(`bad symbol name: ${id}`);
      if (!COLORS.includes(d.symbols[id].color)) throw new Error(`${id}: ${d.symbols[id].color} is not one of the labs' colors`);
      if (!d.lines.some((l) => l.tex.includes(`\\sym{${id}}`))) throw new Error(`${id} is declared and never used`);
    }
    const out = [`  id:${JSON.stringify(d.id)}, check:${JSON.stringify(d.check)}, sources:${JSON.stringify(d.sources)},`,
      `  title:${str(d.title, "title")}, question:${str(d.question, "question")},`,
      `  limit:${str(d.limit, "limit")},`,
      "  symbols:{" + ids.map((id) => `${id}:{m:${JSON.stringify(texToMathML(d.symbols[id].tex, {}).replace(' display="block"', ""))}, name:${str(d.symbols[id].name, id + " name")}, c:${JSON.stringify(d.symbols[id].color)}}`).join(",\n    ") + "},",
      "  lines:[" + d.lines.map((l, i) => `{m:${JSON.stringify(texToMathML(l.tex, d.symbols))},\n    why:${str(l.why, `the why of line ${i + 1}`)}}`).join(",\n    ") + "]"];
    if (d.now) out[2] += "\n  now:[" + d.now.map((x, i) => {
      if (!STATUS.includes(x.st)) throw new Error(`frontier ${i + 1}: ${x.st} is not a status`);
      if (!/^https:\/\/[\w./()-]+$/.test(x.url || "")) throw new Error(`frontier ${i + 1}: the link must be plain https`);
      if (!x.cite || /[<>"&]/.test(x.cite)) throw new Error(`frontier ${i + 1}: the source is missing or holds a sign it may not`);
      return `{st:"${x.st}", text:${str(x.text, `frontier ${i + 1}`)},\n    cite:${JSON.stringify(x.cite)}, url:${JSON.stringify(x.url)}}`; }).join(",\n    ") + "],";
    return `LIST.push({\n${out.join("\n")}});`;
  } catch (e) { throw new Error(`${d.id}: ${e.message}`); }
}

export function inject(html, block) {
  const a = html.indexOf(BEGIN), b = html.indexOf(END);
  if (a < 0 || b < a) throw new Error("the derivations markers are missing from app/atom.html");
  return html.slice(0, a + BEGIN.length) + "\n" + block + "\n" + html.slice(b);
}
/* in the order of their "order" field, then by name, so the block never depends on the disk */
export function readAll(dir = path.join(ROOT, "derivations")) {
  return fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort().map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"))).sort((x, y) => (x.order || 99) - (y.order || 99));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const app = path.join(ROOT, "app", "atom.html"), was = fs.readFileSync(app, "utf8"), all = readAll(), now = inject(was, all.map(compile).join("\n"));
  if (process.argv.includes("--check")) {
    if (was !== now) { console.error("app/atom.html does not hold what derivations/ gives: run node scripts/build-derivations.mjs"); process.exit(1); }
    console.log(`derivations: ${all.length} in the app, up to date`);
  } else { if (was !== now) fs.writeFileSync(app, now); console.log(`derivations: ${all.length} written (${all.map((d) => d.id + ", " + d.lines.length + " lines").join("; ")})`); }
}

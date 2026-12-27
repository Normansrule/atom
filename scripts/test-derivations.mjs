// test-derivations.mjs: the derivation builder and the player, with no page attached.
//   npm install --no-save katex@0.19.1 && node --test scripts/test-derivations.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { texToMathML, compile, inject, readAll } from "./build-derivations.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const SYMS = { E: { tex: "E", name: "energy", color: "e" }, lam: { tex: "\\lambda", name: "wavelength", color: "math" } };
const doc = (over = {}) => ({ id: "demo", title: "Demo", question: "Why?", symbols: SYMS, check: "demo", limit: "None.", sources: ["bohr1913"],
  lines: [{ tex: "\\sym{E} = 1", why: "One." }, { tex: "\\sym{lam} = \\sym{E}", why: "Two." }], ...over });

test("the same TeX gives the same MathML twice", () => {
  assert.equal(texToMathML("\\frac{1}{\\sym{lam}}", SYMS), texToMathML("\\frac{1}{\\sym{lam}}", SYMS));
});
test("a tracked symbol is one tagged group, wherever it stands", () => {
  const m = texToMathML("\\frac{1}{\\sym{lam}^2} = \\sym{E}", SYMS);
  assert.match(m, /<mrow class="dk" data-k="lam"><mi>λ<\/mi><\/mrow>/);
  assert.match(m, /<mrow class="dk" data-k="E"><mi>E<\/mi><\/mrow>/);
  assert.doesNotMatch(m, /mathcolor/);
});
test("only MathML comes out: no HTML, no TeX annotation", () => {
  const m = texToMathML("\\sym{E}", SYMS);
  assert.match(m, /^<math display="block">.*<\/math>$/);
  assert.doesNotMatch(m, /span|annotation|semantics|xmlns|style=/);
});
test("a matrix keeps its layout, and an accent its bar", () => {
  const m = texToMathML("\\begin{pmatrix} a \\\\ b \\end{pmatrix} = \\bar{x}", SYMS); assert.match(m, /<mtable/); assert.match(m, /<mover accent="true">/);
});
test("a thin space is a space, not a piece of text", () => {
  const m = texToMathML("a\\,b\\qquad c", SYMS);
  assert.doesNotMatch(m, /mtext/); assert.match(m, /<mspace width="0.167em"><\/mspace>/); assert.match(m, /<mspace width="2em"><\/mspace>/);
});
test("a minus after an equals sign is a sign, and a minus between two terms is not", () => {
  assert.equal(texToMathML("a = -b - c", SYMS).match(/form="prefix"/g).length, 1);
});
test("unknown TeX stops the build", () => assert.throws(() => texToMathML("\\nosuchthing", SYMS)));
test("a symbol that was never declared stops the build", () => assert.throws(() => texToMathML("\\sym{zz}", SYMS), /zz/));
test("words inside an equation stop the build: they could not be translated", () => assert.throws(() => texToMathML("x \\text{ if true}", SYMS), /translated/));
test("a typed decimal in an equation stops the build: numbers are computed by the check", () => assert.throws(() => texToMathML("x = 656.47", SYMS), /computed/));
test("no more than six tracked symbols", () => {
  const symbols = Object.fromEntries("abcdefg".split("").map((c) => [c, { tex: c, name: c, color: "e" }]));
  assert.throws(() => compile(doc({ symbols, lines: [{ tex: "\\sym{a}\\sym{b}\\sym{c}\\sym{d}\\sym{e}\\sym{f}\\sym{g}", why: "x" }] })), /six/);
});
test("a declared symbol nothing uses stops the build", () => assert.throws(() => compile(doc({ lines: [{ tex: "\\sym{E}", why: "x" }] })), /lam/));
test("a line without a why stops the build", () => assert.throws(() => compile(doc({ lines: [{ tex: "\\sym{E}\\sym{lam}" }] })), /why/));
test("every sentence reaches the catalog as a plain TT() string", () => {
  const js = compile(doc({ lines: [{ tex: "\\sym{E}\\sym{lam}", why: "It's \"one\" thing." }] }));
  assert.ok(js.includes('TT("It\'s \\"one\\" thing.")')); assert.ok(js.includes('TT("Demo")')); assert.ok(js.includes('TT("wavelength")'));
});
test("a script end tag cannot get out of the page's script", () => assert.throws(() => compile(doc({ title: "</script>" })), /</));
test("inject replaces only what is between the markers", () => {
  const page = "a\n/* ATOM-DERIVATIONS BEGIN */\nold\n/* ATOM-DERIVATIONS END */\nb";
  assert.equal(inject(page, "new"), "a\n/* ATOM-DERIVATIONS BEGIN */\nnew\n/* ATOM-DERIVATIONS END */\nb");
  assert.throws(() => inject("no markers", "new"), /marker/);
});
test("the block in the app is what derivations/ gives", () => {
  const app = fs.readFileSync(path.join(ROOT, "app", "atom.html"), "utf8");
  assert.equal(inject(app, readAll().map(compile).join("\n")), app);
});

// ---- the live checks, with the app's own functions around them and nothing else
function world(change = (x) => x) {
  const read = (f) => fs.readFileSync(path.join(ROOT, "docs", "assets", f), "utf8"), ctx = { TT: (s, v = {}) => s.replace(/\{(\w+)\}/g, (_, k) => v[k]), AtomI18N: { elName: (z) => "Z" + z }, console, Math };
  ctx.window = ctx; vm.createContext(ctx); vm.runInContext(read("atom-data.js") + "\nthis.QM=QM;", ctx);
  const eng = read("atom-engines.js"), app = fs.readFileSync(path.join(ROOT, "app", "atom.html"), "utf8");
  vm.runInContext(eng.slice(eng.indexOf("var AtomColor"), eng.indexOf("var AtomQCD")), ctx);
  vm.runInContext(/\/\* ATOM-DERIVE BEGIN \*\/[\s\S]*?\/\* ATOM-DERIVE END \*\//.exec(app)[0], ctx);
  const ie = JSON.parse(/var IE1=(\[[^\]]*\])/.exec(app)[1]), C = ctx.QM.C, ry = C.Rinf / (1 + C.me / C.mp);
  return { run: () => Object.fromEntries(ctx.AtomDerive.selfTest(change({ constants: { ...C }, ie: (z) => ie[z - 1], line: (u, l) => 1e9 / ry / (1 / (l * l) - 1 / (u * u)) })).map((r) => [r[0].split(" ")[1], r])), ctx };
}
test("every derivation agrees with the app and with what was measured", () => {
  const r = world().run(); assert.deepEqual(Object.keys(r), ["hydrogen", "balmer", "color", "filling", "slater"]);
  for (const k in r) assert.ok(r[k][1], r[k].join(" | "));
});
test("each check fails when what it rests on is wrong", () => {
  assert.equal(world((e) => { e.constants.alpha *= 1.001; return e; }).run().hydrogen[1], false);
  assert.equal(world((e) => { e.constants.Rinf *= 1.001; return e; }).run().balmer[1], false);
  assert.equal(world((e) => { const f = e.ie; e.ie = (z) => (z === 18 ? 5 : f(z)); return e; }).run().slater[1], false);
  const a = world(); a.ctx.QM.hydrogenR = (n, l, r) => Math.exp(-r); assert.equal(a.run().hydrogen[1], false);
  const b = world(); vm.runInContext("AtomColor.linear=function(){ return [1,1,1]; };", b.ctx); assert.equal(b.run().color[1], false);
  const c = world(); vm.runInContext("delete EXCEPT[24];", c.ctx); assert.equal(c.run().filling[1], false);
  const d = world(); vm.runInContext("zEff=function(){ return 1; };", d.ctx); assert.equal(d.run().slater[1], false);
});

// ---- the player, cut out of the app the way the website gets it
function load() {
  const app = fs.readFileSync(path.join(ROOT, "app", "atom.html"), "utf8");
  const m = /\/\* ATOM-DERIVE BEGIN \*\/[\s\S]*?\/\* ATOM-DERIVE END \*\//.exec(app);
  assert.ok(m, "the app has no ATOM-DERIVE block");
  const ctx = { TT: (s) => s, console, Math }; ctx.window = ctx; vm.createContext(ctx); vm.runInContext(m[0], ctx); return ctx.AtomDerive;
}
function rig(n = 4) {
  const seen = [], jobs = []; let id = 0;
  const p = load().player(n, { onChange: (s) => seen.push([s.i, s.from, s.playing]), delay: (i) => 1000 + i,
    set: (f, ms) => { jobs.push({ id: ++id, f, ms }); return id; }, clear: (k) => { const j = jobs.findIndex((x) => x.id === k); if (j >= 0) jobs.splice(j, 1); } });
  return { p, seen, jobs, tick() { const j = jobs.shift(); assert.ok(j, "nothing is waiting"); j.f(); return j.ms; } };
}
test("next and back move one line and stop at the ends", () => {
  const { p } = rig(3); p.back(); assert.equal(p.i, 0); p.next(); p.next(); p.next(); assert.equal(p.i, 2); p.back(); assert.equal(p.i, 1);
});
test("a scrub goes to any line, and a line that is not there is the nearest one", () => {
  const { p } = rig(4); p.go(2); assert.equal(p.i, 2); p.go(99); assert.equal(p.i, 3); p.go(-5); assert.equal(p.i, 0); p.go(NaN); assert.equal(p.i, 0);
});
test("play waits for each line's own reading time and stops on the last", () => {
  const { p, jobs, tick } = rig(3); p.toggle(); assert.equal(p.playing, true); assert.equal(tick(), 1000); assert.equal(p.i, 1); assert.equal(tick(), 1001); assert.equal(p.i, 2); assert.equal(p.playing, false); assert.equal(jobs.length, 0);
});
test("play from the last line starts again at the first", () => { const { p } = rig(3); p.go(2); p.toggle(); assert.equal(p.i, 0); assert.equal(p.playing, true); });
test("a second press pauses, and leaves nothing waiting", () => { const { p, jobs } = rig(3); p.toggle(); p.toggle(); assert.equal(p.playing, false); assert.equal(jobs.length, 0); });
test("stepping by hand stops play", () => { const { p, jobs } = rig(4); p.toggle(); p.next(); assert.equal(p.playing, false); assert.equal(jobs.length, 0); });
test("the page is told where a move came from, and is not told about a move that went nowhere", () => {
  const { p, seen } = rig(3); p.next(); p.go(1); p.back(); p.back(); assert.deepEqual(seen, [[1, 0, false], [0, 1, false]]);
});
test("one line: play does nothing", () => { const { p, jobs } = rig(1); p.toggle(); assert.equal(p.playing, false); assert.equal(jobs.length, 0); });

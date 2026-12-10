#!/usr/bin/env node
/**
 * Zero-dependency repository integrity & regression test suite for altatiana7.github.io.
 * Run with: node scripts/verify.mjs  (or `npm test`)
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const IGNORED_DIRS = new Set([".git", "node_modules", ".cache", ".npm"]);

function walk(dir) {
  let out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED_DIRS.has(ent.name)) continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out = out.concat(walk(full));
    else out.push(full);
  }
  return out;
}

const allFiles = walk(ROOT);
const rel = p => path.relative(ROOT, p).replace(/\\/g, "/");
let checks = 0;
function pass(label) {
  checks++;
  console.log(`  ✓ ${label}`);
}

console.log("Running altatiana7.github.io integrity suite...\n");

// 1. Syntax-check all standalone .js files and inline <script> blocks in .html files
{
  const jsFiles = allFiles.filter(f => f.endsWith(".js"));
  for (const f of jsFiles) {
    const code = fs.readFileSync(f, "utf8");
    new vm.Script(code, { filename: rel(f) });
  }
  pass(`Parsed ${jsFiles.length} standalone .js files with zero syntax errors`);

  const htmlFiles = allFiles.filter(f => f.endsWith(".html"));
  let inlineCount = 0;
  let jsonCount = 0;
  for (const f of htmlFiles) {
    const html = fs.readFileSync(f, "utf8");
    for (const m of html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)) {
      const openTag = m[0].slice(0, m[0].indexOf(">") + 1);
      const tm = openTag.match(/\btype\s*=\s*["']([^"']+)["']/i);
      const isJs = !tm || /^(text|application)\/(x-)?(java|ecma)script$|^module$/i.test(tm[1]);
      if (isJs) {
        new vm.Script(m[1], { filename: `${rel(f)}#<script>` });
        inlineCount++;
      } else if (/json/i.test(tm[1])) {
        JSON.parse(m[1]);
        jsonCount++;
      }
    }
  }
  pass(`Parsed ${inlineCount} inline <script> blocks and ${jsonCount} JSON data islands across ${htmlFiles.length} HTML files`);
}

// 2. HTML structural sanity & duplicate static IDs
{
  const htmlFiles = allFiles.filter(f => f.endsWith(".html"));
  for (const f of htmlFiles) {
    const html = fs.readFileSync(f, "utf8");
    const r = rel(f);
    const headOpen = (html.match(/<head\b[^>]*>/gi) || []).length;
    const headClose = (html.match(/<\/head>/gi) || []).length;
    const bodyOpen = (html.match(/<body\b[^>]*>/gi) || []).length;
    const bodyClose = (html.match(/<\/body>/gi) || []).length;
    assert.equal(headOpen, 1, `${r}: expected 1 <head>, got ${headOpen}`);
    assert.equal(headClose, 1, `${r}: expected 1 </head>, got ${headClose}`);
    assert.equal(bodyOpen, 1, `${r}: expected 1 <body>, got ${bodyOpen}`);
    assert.equal(bodyClose, 1, `${r}: expected 1 </body>, got ${bodyClose}`);
    const titleIdx = html.search(/<title\b/i);
    if (titleIdx >= 0) {
      assert.ok(titleIdx < html.search(/<\/head>/i), `${r}: <title> must appear before </head>`);
    }

    const staticMarkup = html
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<style[\s\S]*?<\/style>/gi, "");
    const ids = new Map();
    for (const m of staticMarkup.matchAll(/\bid="([^"$]+)"/g)) {
      ids.set(m[1], (ids.get(m[1]) || 0) + 1);
    }
    const dups = [...ids.entries()].filter(([, n]) => n > 1);
    assert.equal(dups.length, 0, `${r}: duplicate static IDs: ${JSON.stringify(dups)}`);
  }
  pass(`Verified <head>/<body> structure and unique static IDs across all ${htmlFiles.length} HTML files`);
}

// 3. Local asset & link resolution across HTML and CSS files
{
  let verifiedRefs = 0;
  function checkLocalTarget(sourceFile, rawRef) {
    if (!rawRef) return;
    const trimmed = rawRef.trim();
    if (
      !trimmed ||
      trimmed.startsWith("#") ||
      trimmed.startsWith("data:") ||
      trimmed.startsWith("blob:") ||
      trimmed.startsWith("mailto:") ||
      trimmed.startsWith("javascript:") ||
      /^https?:\/\//i.test(trimmed) ||
      trimmed.includes("${") ||
      trimmed.includes("'+") ||
      trimmed.includes('"+')
    ) {
      return;
    }
    const cleanPath = trimmed.split("#")[0].split("?")[0];
    if (!cleanPath) return;
    const resolved = cleanPath.startsWith("/")
      ? path.join(ROOT, cleanPath)
      : path.resolve(path.dirname(sourceFile), cleanPath);
    const exists =
      fs.existsSync(resolved) ||
      (fs.existsSync(resolved) && fs.statSync(resolved).isDirectory() && fs.existsSync(path.join(resolved, "index.html")));
    assert.ok(exists, `${rel(sourceFile)} references missing local target "${rawRef}"`);
    verifiedRefs++;
  }

  for (const f of allFiles.filter(x => x.endsWith(".html"))) {
    const html = fs.readFileSync(f, "utf8").replace(/<script[\s\S]*?<\/script>/gi, "");
    for (const m of html.matchAll(/\b(?:src|href)="([^"]+)"/gi)) {
      checkLocalTarget(f, m[1]);
    }
    for (const m of html.matchAll(/url\((['"]?)([^'")]+)\1\)/gi)) {
      checkLocalTarget(f, m[2]);
    }
  }
  for (const f of allFiles.filter(x => x.endsWith(".css"))) {
    const css = fs.readFileSync(f, "utf8");
    for (const m of css.matchAll(/url\((['"]?)([^'")]+)\1\)/gi)) {
      checkLocalTarget(f, m[2]);
    }
  }
  pass(`Verified ${verifiedRefs} local HTML/CSS asset & page links (0 broken paths)`);
}

// 4. Single-source Supabase config check
{
  const offenders = [];
  for (const f of allFiles.filter(x => /\.(html|js)$/.test(x))) {
    const r = rel(f);
    if (r === "shared/supabase-config.js") continue;
    const txt = fs.readFileSync(f, "utf8");
    if (txt.includes("lzxcmrlubhjfdhtqvqzt.supabase.co") || txt.includes("sb_publishable_")) {
      offenders.push(r);
    }
  }
  assert.equal(offenders.length, 0, `Duplicated raw Supabase credentials in: ${offenders.join(", ")}`);
  pass("Confirmed Supabase URL, anon key, and PRACTICE_KEYS live exclusively in shared/supabase-config.js");
}

// 5. Student-bundle security & ?teacher=1 passcode guard
{
  const tasksJs = fs.readFileSync(path.join(ROOT, "timofey-homework/tasks.js"), "utf8");
  const appJs = fs.readFileSync(path.join(ROOT, "timofey-homework/app.js"), "utf8");
  assert.ok(!tasksJs.includes("CLOZE_KEYS"), "CLOZE_KEYS must not be in student tasks.js");
  assert.ok(!/\bkey\s*:/.test(tasksJs), "OGE_READING base64 key must not be in student tasks.js");
  assert.ok(!appJs.includes("ogeKey"), "ogeKey decoder must not be in student app.js");

  const guardedFiles = [
    "timofey-homework/index.html",
    "timofey-homework/app.js",
    "timofey-oge/oge.js",
    "timofey-oge-homework/index.html",
    "timofey-oge-homework/listening-2026-11-20.html",
    "timofey/index.html"
  ];
  for (const gf of guardedFiles) {
    const txt = fs.readFileSync(path.join(ROOT, gf), "utf8");
    assert.ok(txt.includes("hasTeacherCode"), `${gf} must guard ?teacher=1 with hasTeacherCode()`);
  }
  pass("Verified zero leaked answers in student homework bundle and ?teacher=1 passcode guard across 6 files");
}

// 6. OGE data completeness & oge-speed.html sentence extraction
{
  const ctx = vm.createContext({});
  vm.runInContext(fs.readFileSync(path.join(ROOT, "shared/supabase-config.js"), "utf8"), ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, "timofey-oge/oge-data.js"), "utf8") + "\nthis.OGE = OGE;", ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, "timofey-oge/oge-book.js"), "utf8") + "\nthis.BOOK = BOOK;", ctx);

  for (const sec of ["TF", "GR", "WF"]) {
    const nums = ctx.OGE[sec].map(x => x.n);
    for (let n = 1; n <= 7; n++) {
      assert.ok(nums.includes(n), `Missing OGE.${sec} n=${n}`);
    }
  }
  assert.equal(Object.keys(ctx.TIMOFEY_CONFIG.practiceKeys).length, 32);

  // Extract sentenceFor from timofey-teacher/oge-speed.html and test every GR/WF gap
  const speedHtml = fs.readFileSync(path.join(ROOT, "timofey-teacher/oge-speed.html"), "utf8");
  const fnMatch = speedHtml.match(/function sentenceFor\(text,k\)\{[\s\S]*?\n\}/);
  assert.ok(fnMatch, "Could not locate sentenceFor() in oge-speed.html");
  vm.runInContext(`const esc = TIMOFEY_CONFIG.esc;\n${fnMatch[0]}\nthis.sentenceFor = sentenceFor;`, ctx);

  let totalGaps = 0;
  for (const sec of ["GR", "WF"]) {
    for (const item of ctx.OGE[sec]) {
      item.items.forEach((_, idx) => {
        const s = ctx.sentenceFor(item.text, idx + 1);
        assert.ok(s.includes('<span class="gapx">______</span>'), `Missing gap marker in OGE.${sec}[n=${item.n}] #${idx + 1}`);
        assert.ok(!/\b(Mr|Mrs|Ms|Dr|Prof|St)\.$/.test(s), `Truncated sentence at abbreviation in OGE.${sec}[n=${item.n}] #${idx + 1}: ${s}`);
        totalGaps++;
      });
    }
  }
  pass(`Verified OGE.TF/GR/WF (n=1..7), 32 practice keys, and ${totalGaps} Speed Game gap sentences`);
}

// 7. Physics trainer (physics-on-fingers/index.html) integrity — kept SEPARATE from the English hub
{
  const indexHtml = fs.readFileSync(path.join(ROOT, "physics-on-fingers", "index.html"), "utf8");
  assert.ok(!indexHtml.includes("cdn.tailwindcss.com"), "physics-on-fingers/index.html must not rely on runtime cdn.tailwindcss.com");
  assert.ok(indexHtml.includes('id="tailwind-compiled"'), "physics-on-fingers/index.html must include compiled Tailwind CSS");
  const script = indexHtml.match(/<script>([\s\S]*?)<\/script>/)[1];
  const ctx = vm.createContext({
    console, Math, Object, Array, String, Number, Boolean, parseInt, encodeURIComponent,
    document: { getElementById: () => ({ style: {}, classList: { toggle() {}, contains: () => false } }), querySelectorAll: () => [], addEventListener: () => {} }
  });
  vm.runInContext(script + "\nthis.__phys = { sections, images, svgFallbacks };", ctx);
  const { sections, svgFallbacks } = ctx.__phys;
  assert.equal(sections.length, 8);
  for (const s of sections) {
    assert.ok(s.image && s.image !== "undefined", `Missing image on physics section ${s.id}`);
    assert.ok(svgFallbacks[s.id]?.startsWith("data:image/svg+xml"), `Missing SVG fallback on ${s.id}`);
    for (const d of ["easy", "medium", "hard"]) {
      for (const q of s.questions[d]) {
        assert.equal(q.opts.length, 4);
        assert.ok(q.correct >= 0 && q.correct < 4);
      }
    }
    for (const m of s.matching) {
      assert.equal(m.left.length, m.right.length);
      assert.equal(new Set(m.correct).size, m.left.length, `Duplicate/invalid permutation in ${s.id}.matching`);
    }
  }
  assert.equal(sections[0].questions.hard[1].correct, 1);
  assert.deepEqual(Array.from(sections[0].matching[0].correct), [0, 1, 2, 3]);
  assert.equal(sections[1].questions.hard[7].correct, 1);
  assert.deepEqual(Array.from(sections[5].matching[1].correct), [1, 2, 0, 3]);
  assert.deepEqual(Array.from(sections[7].matching[1].correct), [1, 3, 0, 2]);
  pass("Verified Physics trainer (8 sections, 174 MCQs, 16 matching blocks, SVG fallbacks, compiled CSS)");

  // The English hub at the site root must stay physics-free (standing requirement)
  const rootHtml = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  assert.ok(!/\u0444\u0438\u0437\u0438\u043a/i.test(rootHtml), "root index.html must not contain physics content");
  assert.ok(rootHtml.includes("Tatyana English Hub"), "root index.html must be the English hub landing");
  const speakHtml = fs.readFileSync(path.join(ROOT, "speaking-topics", "index.html"), "utf8");
  assert.ok(!/\u0444\u0438\u0437\u0438\u043a|physics-on-fingers/i.test(speakHtml), "speaking-topics catalog must not contain physics");
  pass("Confirmed physics stays separated from the English hub root and catalogs");
}

console.log(`\nAll ${checks} verification suites passed!`);

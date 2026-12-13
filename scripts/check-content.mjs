#!/usr/bin/env node
// Content checks the Astro build doesn't do. Run from anywhere (Node >= 22.18, which runs .ts imports):
//   node scripts/check-content.mjs [course n] [--allow-removed-ids]      (or `npm run check -- ...` in site/)
// With a course and lecture number (e.g. `cs505 6`), also checks that the lecture is listed in COURSES
// and has a note, a quiz and an FAQ. Arabic translations (ARABIC.md) are checked too: quiz and FAQ
// fields are all-or-none per lecture, and Arabic notes in <C>/Notes/ar/ (and ProblemSolving/ar/) must
// match an English file, carry its source_hash (stale is only a warning) and copy its code verbatim. --allow-removed-ids turns quiz ids removed since HEAD into a
// warning instead of an error, for a deliberate rewrite of a lecture's quiz.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname, resolve, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { bodyOf, sourceHash } from './source-hash.mjs';

// CHECK_ROOT points the check at another repo (the tests in site/tests/scripts use sample repos).
const root = process.env.CHECK_ROOT ? resolve(process.env.CHECK_ROOT) : join(dirname(fileURLToPath(import.meta.url)), '..');
const coursesTs = join(root, 'site/src/lib/courses.ts');
if (!existsSync(coursesTs)) {
  console.error(`Can't find site/src/lib/courses.ts under ${root}.`);
  process.exit(2);
}
const { COURSES } = await import(pathToFileURL(coursesTs).href);

const errors = [];
const warnings = [];
const err = (m) => errors.push(m);
const warn = (m) => warnings.push(m);

const flags = new Set(['--allow-removed-ids']);
const argv = process.argv.slice(2);
const unknown = argv.filter((a) => a.startsWith('--') && !flags.has(a));
const allowRemovedIds = argv.includes('--allow-removed-ids');
const [wantCourseArg, wantN] = argv.filter((a) => !a.startsWith('--'));
if (unknown.length || (wantCourseArg && !wantN)) {
  console.error('Usage: check-content.mjs [course n] [--allow-removed-ids], e.g. `cs505 6`.');
  process.exit(2);
}
const want = wantCourseArg ? { code: wantCourseArg.toUpperCase(), n: Number(wantN) } : null;

const readJson = (rel) => {
  try { return JSON.parse(readFileSync(join(root, rel), 'utf8')); }
  catch (e) { err(`${rel}: invalid JSON (${e.message})`); return null; }
};
const filesIn = (rel, ext) => (existsSync(join(root, rel)) ? readdirSync(join(root, rel)).filter((f) => f.endsWith(ext)) : []);

// Arabic letters (Arabic, Arabic Supplement, Extended-A and the presentation forms).
const ARABIC = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
/** `code` spans (as the site's inlineMd renders them) that contain Arabic letters. */
const arabicInCode = (s) => [...(s ?? '').matchAll(/`([^`]+)`/g)].map((m) => m[1]).filter((c) => ARABIC.test(c));
const PDF_LINK = /\]\(\s*(<[^>\n]*|[^)\s]*)\.(pdf|docx)\b|\[\[[^\]|#\n]*\.(pdf|docx)\b/i;
const frontmatterOf = (text) => text.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? null;

/** Fenced code blocks (any language, including inside callouts) as "info\nbody" strings. */
function fencedBlocks(text) {
  const blocks = [];
  let open = null; // { depth, fence, info, lines }
  for (const raw of bodyOf(text).split('\n')) {
    if (!open) {
      const m = raw.match(/^((?:[ \t]{0,3}>[ \t]?)*)[ \t]*(`{3,}|~{3,})(.*)$/);
      if (m) open = { depth: (m[1].match(/>/g) ?? []).length, fence: m[2], info: m[3].trim(), lines: [] };
      continue;
    }
    let line = raw;
    for (let i = 0; i < open.depth; i++) line = line.replace(/^[ \t]{0,3}>[ \t]?/, '');
    if (line.trim().startsWith(open.fence) && line.trim().replace(/[`~]/g, '') === '') {
      blocks.push(`${open.info}\n${open.lines.join('\n')}`);
      open = null;
    } else open.lines.push(line);
  }
  return blocks;
}
const gitLines = (...args) => execFileSync('git', args, { encoding: 'utf8', cwd: root }).split('\n').filter(Boolean);

// Course registry
const codes = COURSES.map((c) => c.code);
if (new Set(codes.map((c) => c.toLowerCase())).size !== codes.length) err('COURSES has two courses with the same code');
for (const c of COURSES) {
  if (!/^[A-Za-z0-9-]+$/.test(c.code)) err(`COURSES: code "${c.code}" must be letters, digits and dashes (it is a folder and a URL)`);
  if (!existsSync(join(root, c.code))) err(`COURSES: ${c.code} has no ${c.code}/ folder at the repo root`);
  const ns = c.lectures.map((l) => l.n);
  for (let i = 1; i < ns.length; i++) if (ns[i] <= ns[i - 1]) err(`${c.code}: lectures are not in ascending order at n=${ns[i]}`);
}
// Folders that look like a course but aren't registered never reach the site.
for (const name of readdirSync(root)) {
  if (codes.includes(name) || !statSync(join(root, name)).isDirectory()) continue;
  if (['Notes', 'Quizzes', 'FAQ', 'ProblemSolving'].some((d) => existsSync(join(root, name, d))))
    err(`${name}/ has course content but no entry in COURSES (site/src/lib/courses.ts)`);
}

const status = new Map(); // code -> { notes: Set<n>, quizIds: Map<n, Set<id>>, faq: Set<n> }

for (const c of COURSES) {
  const listed = c.lectures.map((l) => l.n);
  const s = { notes: new Set(), quizIds: new Map(), faq: new Set() };
  status.set(c.code, s);

  // Notes and problem solving: frontmatter lecture number
  for (const folder of ['Notes', 'ProblemSolving']) {
    for (const f of filesIn(`${c.code}/${folder}`, '.md')) {
      const rel = `${c.code}/${folder}/${f}`;
      const text = readFileSync(join(root, rel), 'utf8');
      const fm = text.match(/^---\n([\s\S]*?)\n---/);
      const n = fm && fm[1].match(/^lecture:\s*(\d+)\s*$/m);
      if (!n) { err(`${rel}: frontmatter has no numeric \`lecture:\``); continue; }
      const num = Number(n[1]);
      const fileNum = f.match(/^Lecture (\d+) - /);
      if (!fileNum) warn(`${rel}: name doesn't follow "Lecture <n> - <Title>.md"`);
      else if (Number(fileNum[1]) !== num) err(`${rel}: file says lecture ${fileNum[1]}, frontmatter says ${num}`);
      if (!listed.includes(num)) err(`${rel}: lecture ${num} has no ${c.code} entry in site/src/lib/courses.ts`);
      // Markdown links/images whose target is a PDF/docx, and Obsidian [[...pdf]] links or ![[...]] embeds.
      if (PDF_LINK.test(text))
        err(`${rel}: links to a PDF/docx (course material must not be published)`);
      if (folder === 'Notes') {
        if (s.notes.has(num)) err(`${c.code}: two notes claim lecture ${num}`);
        s.notes.add(num);
      }
    }
  }

  // Arabic notes and problem solving: <C>/<Folder>/ar/<English name> (ar).md
  for (const folder of ['Notes', 'ProblemSolving']) {
    for (const f of filesIn(`${c.code}/${folder}/ar`, '.md')) {
      const rel = `${c.code}/${folder}/ar/${f}`;
      const text = readFileSync(join(root, rel), 'utf8');
      const enName = f.match(/^(.+) \(ar\)\.md$/)?.[1];
      if (!enName) { err(`${rel}: name must be the English file's name plus " (ar)", e.g. "Lecture 1 - Pointers (ar).md"`); continue; }
      const enRel = `${c.code}/${folder}/${enName}.md`;
      if (!existsSync(join(root, enRel))) { err(`${rel}: has no English counterpart ${enRel}`); continue; }
      const enText = readFileSync(join(root, enRel), 'utf8');
      const fm = frontmatterOf(text) ?? '';
      const n = fm.match(/^lecture:\s*(\d+)\s*$/m)?.[1];
      const enN = (frontmatterOf(enText) ?? '').match(/^lecture:\s*(\d+)\s*$/m)?.[1];
      if (!n) err(`${rel}: frontmatter has no numeric \`lecture:\``);
      else if (n !== enN) err(`${rel}: lecture ${n} doesn't match ${enRel} (lecture ${enN})`);
      const hash = fm.match(/^source_hash:\s*["']?([0-9a-f]+)["']?\s*$/m)?.[1];
      const wantHash = sourceHash(enText);
      if (!hash) err(`${rel}: frontmatter has no \`source_hash:\` (it should be ${wantHash}; \`npm run hash -- ${c.code} ${enN}\`)`);
      else if (hash !== wantHash)
        warn(`${rel}: stale, ${enRel} changed since it was translated (source_hash ${hash}, now ${wantHash}); update the translation, then the hash`);
      if (PDF_LINK.test(text)) err(`${rel}: links to a PDF/docx (course material must not be published)`);
      const enBlocks = new Set(fencedBlocks(enText));
      for (const b of fencedBlocks(text))
        if (!enBlocks.has(b))
          err(`${rel}: a \`\`\`${b.split('\n')[0]} block isn't in ${enRel} verbatim (code and diagrams stay English): "${b.split('\n')[1] ?? ''}"`);
    }
  }

  // Quizzes
  for (const f of filesIn(`${c.code}/Quizzes`, '.json')) {
    const rel = `${c.code}/Quizzes/${f}`;
    const d = readJson(rel);
    if (!d) continue;
    const n = d.lecture;
    if (f !== `lecture-${n}.json`) err(`${rel}: "lecture": ${n} doesn't match the file name`);
    if (!listed.includes(n)) err(`${rel}: lecture ${n} has no ${c.code} entry in site/src/lib/courses.ts`);
    const ids = new Set();
    for (const [i, q] of (d.questions ?? []).entries()) {
      const where = `${rel} #${i} (${q.id ?? 'no id'})`;
      if (!q.id) { err(`${where}: missing id`); continue; }
      if (ids.has(q.id)) err(`${where}: duplicate id`);
      ids.add(q.id);
      if (!q.id.startsWith(`l${n}-`)) err(`${where}: id should start with "l${n}-"`);
      if (/^Sheet\b/i.test(q.topic ?? '')) err(`${where}: topic "${q.topic}" — file sheet questions under a lecture topic`);
      if (q.type === 'mcq') {
        if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= (q.options?.length ?? 0))
          err(`${where}: answer ${q.answer} is out of range for ${q.options?.length ?? 0} options`);
        if (new Set(q.options ?? []).size !== (q.options ?? []).length) err(`${where}: duplicate options`);
      }
      if (q.type === 'output' && !(q.accept?.length && q.accept.every((a) => a.replace(/\s/g, '') !== '')))
        err(`${where}: accept[] is empty or has a blank answer`);
      const sheet = (q.prompt ?? '').match(/\(\s*practice sheet[^)]*\)/i);
      if (sheet && !/\(Practice sheet Q\d+\)\s*$/.test(q.prompt))
        err(`${where}: sheet tag must be exactly "(Practice sheet Q<n>)" at the end of the prompt`);
      for (const k of ['prompt', 'explanation', 'explanation_ar'])
        if (/\[[^\]]+\]\([^)]+\)|^#{1,6}\s|\n\s*[-*] /m.test(q[k] ?? '')) warn(`${where}: ${k} looks like Markdown; only \`code\` and **bold** render`);
      for (const code of arabicInCode(q.explanation_ar)) err(`${where}: Arabic letters inside \`${code}\` in explanation_ar (code stays English)`);
    }
    const qs = d.questions ?? [];
    const withAr = qs.filter((q) => q.explanation_ar?.trim());
    if (withAr.length && withAr.length < qs.length)
      err(`${rel}: ${withAr.length} of ${qs.length} questions have explanation_ar; translate all or none (missing: ${qs.filter((q) => !q.explanation_ar?.trim()).map((q) => q.id).join(', ')})`);
    s.quizIds.set(n, ids);
  }

  // FAQ
  for (const f of filesIn(`${c.code}/FAQ`, '.json')) {
    const rel = `${c.code}/FAQ/${f}`;
    const d = readJson(rel);
    if (!d) continue;
    if (f !== `lecture-${d.lecture}.json`) err(`${rel}: "lecture": ${d.lecture} doesn't match the file name`);
    if (!listed.includes(d.lecture)) err(`${rel}: lecture ${d.lecture} has no ${c.code} entry in site/src/lib/courses.ts`);
    s.faq.add(d.lecture);
    const items = d.items ?? [];
    for (const [i, it] of items.entries()) {
      if (!it.q?.trim() || !it.a?.trim() || !it.topic?.trim()) err(`${rel} #${i}: empty q, a or topic`);
      for (const k of ['q_ar', 'a_ar'])
        for (const code of arabicInCode(it[k])) err(`${rel} #${i}: Arabic letters inside \`${code}\` in ${k} (code stays English)`);
    }
    // The Arabic FAQ page needs every item translated, so it's all or none.
    if (items.some((it) => it.q_ar?.trim() || it.a_ar?.trim()))
      for (const [i, it] of items.entries())
        if (!it.q_ar?.trim() || !it.a_ar?.trim()) err(`${rel} #${i}: missing q_ar or a_ar; translate every item or none`);
  }

  // Quiz ids removed since HEAD (users' saved answers are keyed on them)
  try {
    for (const p of gitLines('ls-tree', '--name-only', 'HEAD', `${c.code}/Quizzes/`).filter((p) => p.endsWith('.json'))) {
      const old = JSON.parse(execFileSync('git', ['show', `HEAD:${p}`], { encoding: 'utf8', cwd: root }));
      const now = s.quizIds.get(old.lecture) ?? new Set();
      const gone = old.questions.map((q) => q.id).filter((id) => !now.has(id));
      if (gone.length) (allowRemovedIds ? warn : err)(`${p}: ids removed or renamed since HEAD (saved answers lost): ${gone.join(', ')}`);
    }
  } catch (e) {
    warn(`Couldn't compare ${c.code} quiz ids with HEAD: ${e.message.split('\n')[0]}`);
  }
}

// No course material inside site/
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === '.astro') continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(pdf|docx)$/i.test(name))
      err(`${relative(root, p).split('\\').join('/')}: course PDFs/docx must never be in site/`);
  }
};
walk(join(root, 'site'));

// Requested lecture is complete
if (want) {
  const c = COURSES.find((x) => x.code.toUpperCase() === want.code);
  const s = status.get(c?.code);
  if (!c) err(`Course ${want.code}: not in COURSES`);
  else {
    const where = `${c.code} lecture ${want.n}`;
    if (!c.lectures.some((l) => l.n === want.n)) err(`${where}: not in COURSES`);
    if (!s.notes.has(want.n)) err(`${where}: no note in ${c.code}/Notes/`);
    if (!s.quizIds.has(want.n)) err(`${where}: no ${c.code}/Quizzes/lecture-${want.n}.json`);
    if (!s.faq.has(want.n)) err(`${where}: no ${c.code}/FAQ/lecture-${want.n}.json`);
    if (s.quizIds.has(want.n)) console.log(`${where}: ${s.quizIds.get(want.n).size} quiz questions`);
  }
}

for (const w of warnings) console.log(`warn  ${w}`);
for (const e of errors) console.log(`FAIL  ${e}`);
console.log(errors.length ? `\n${errors.length} problem(s).` : `\nAll content checks passed.`);
process.exit(errors.length ? 1 : 0);

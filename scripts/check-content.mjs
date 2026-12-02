#!/usr/bin/env node
// Content checks the Astro build doesn't do. Run from anywhere:
//   node scripts/check-content.mjs [n]      (or `npm run check -- [n]` in site/)
// With n, also checks that lecture n has a LECTURES entry, a note, a quiz and an FAQ.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const warnings = [];
const err = (m) => errors.push(m);
const warn = (m) => warnings.push(m);
const want = process.argv[2] ? Number(process.argv[2]) : null;

if (!existsSync(join(root, 'site/src/lib/lectures.ts'))) {
  console.error(`Can't find site/src/lib/lectures.ts under ${root}.`);
  process.exit(2);
}

// LECTURES entries
const lecturesTs = readFileSync(join(root, 'site/src/lib/lectures.ts'), 'utf8');
const listed = [...lecturesTs.matchAll(/\{\s*n:\s*(\d+),\s*title:\s*'([^']*)'\s*\}/g)].map((m) => Number(m[1]));
for (let i = 1; i < listed.length; i++) {
  if (listed[i] <= listed[i - 1]) err(`LECTURES is not in ascending order at n=${listed[i]}`);
}

// Notes: frontmatter lecture number
const noteLectures = new Map();
for (const f of readdirSync(join(root, 'Notes/CS505')).filter((f) => f.endsWith('.md'))) {
  const text = readFileSync(join(root, 'Notes/CS505', f), 'utf8');
  const fm = text.match(/^---\n([\s\S]*?)\n---/);
  const n = fm && fm[1].match(/^lecture:\s*(\d+)\s*$/m);
  if (!n) { err(`Notes/CS505/${f}: frontmatter has no numeric \`lecture:\``); continue; }
  const num = Number(n[1]);
  const fileNum = f.match(/^Lecture (\d+) - /);
  if (!fileNum) warn(`Notes/CS505/${f}: name doesn't follow "Lecture <n> - <Title>.md"`);
  else if (Number(fileNum[1]) !== num) err(`Notes/CS505/${f}: file says lecture ${fileNum[1]}, frontmatter says ${num}`);
  if (noteLectures.has(num)) err(`Two notes claim lecture ${num}`);
  noteLectures.set(num, f);
  if (!listed.includes(num)) err(`Note for lecture ${num} has no LECTURES entry in site/src/lib/lectures.ts`);
  if (/\.(pdf|docx)\]\(/i.test(text)) err(`Notes/CS505/${f}: links to a PDF/docx (course material must not be published)`);
}

// Quizzes
const quizIds = new Map(); // lecture -> Set(ids)
const readJson = (rel) => {
  try { return JSON.parse(readFileSync(join(root, rel), 'utf8')); }
  catch (e) { err(`${rel}: invalid JSON (${e.message})`); return null; }
};
for (const f of readdirSync(join(root, 'Quizzes')).filter((f) => f.endsWith('.json'))) {
  const rel = `Quizzes/${f}`;
  const d = readJson(rel);
  if (!d) continue;
  const n = d.lecture;
  if (f !== `lecture-${n}.json`) err(`${rel}: "lecture": ${n} doesn't match the file name`);
  if (!listed.includes(n)) err(`${rel}: lecture ${n} has no LECTURES entry`);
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
    for (const k of ['prompt', 'explanation'])
      if (/\[[^\]]+\]\([^)]+\)|^#{1,6}\s|\n\s*[-*] /m.test(q[k] ?? '')) warn(`${where}: ${k} looks like Markdown; only \`code\` and **bold** render`);
  }
  quizIds.set(n, ids);
}

// FAQ
for (const f of readdirSync(join(root, 'FAQ')).filter((f) => f.endsWith('.json'))) {
  const rel = `FAQ/${f}`;
  const d = readJson(rel);
  if (!d) continue;
  if (f !== `lecture-${d.lecture}.json`) err(`${rel}: "lecture": ${d.lecture} doesn't match the file name`);
  if (!listed.includes(d.lecture)) err(`${rel}: lecture ${d.lecture} has no LECTURES entry`);
  for (const [i, it] of (d.items ?? []).entries())
    if (!it.q?.trim() || !it.a?.trim() || !it.topic?.trim()) err(`${rel} #${i}: empty q, a or topic`);
}

// Quiz ids removed since HEAD (users' saved answers are keyed on them)
try {
  const tracked = execFileSync('git', ['ls-tree', '--name-only', 'HEAD', 'Quizzes/'], { encoding: 'utf8', cwd: root })
    .split('\n').filter((p) => p.endsWith('.json'));
  for (const p of tracked) {
    const old = JSON.parse(execFileSync('git', ['show', `HEAD:${p}`], { encoding: 'utf8', cwd: root }));
    const now = quizIds.get(old.lecture) ?? new Set();
    const gone = old.questions.map((q) => q.id).filter((id) => !now.has(id));
    if (gone.length) err(`${p}: ids removed or renamed since HEAD (saved answers lost): ${gone.join(', ')}`);
  }
} catch (e) {
  warn(`Couldn't compare quiz ids with HEAD: ${e.message.split('\n')[0]}`);
}

// No course material inside site/
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === '.astro') continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(pdf|docx)$/i.test(name)) err(`${p.slice(root.length + 1)}: course PDFs/docx must never be in site/`);
  }
};
walk(join(root, 'site'));

// Requested lecture is complete
if (want !== null) {
  if (!listed.includes(want)) err(`Lecture ${want}: not in LECTURES`);
  if (!noteLectures.has(want)) err(`Lecture ${want}: no note in Notes/CS505/`);
  if (!quizIds.has(want)) err(`Lecture ${want}: no Quizzes/lecture-${want}.json`);
  if (!existsSync(join(root, `FAQ/lecture-${want}.json`))) err(`Lecture ${want}: no FAQ/lecture-${want}.json`);
  if (quizIds.has(want)) console.log(`Lecture ${want}: ${quizIds.get(want).size} quiz questions`);
}

for (const w of warnings) console.log(`warn  ${w}`);
for (const e of errors) console.log(`FAIL  ${e}`);
console.log(errors.length ? `\n${errors.length} problem(s).` : `\nAll content checks passed.`);
process.exit(errors.length ? 1 : 0);

#!/usr/bin/env node
// Compiles and runs the C++ in course content. Run from anywhere (or `npm run check:code -- ...` in site/):
//   node scripts/check-code.mjs [course n] [--changed] [--verbose]
//
// 1. Quiz "output" questions: each question's `code` is wrapped in main() (top-level structs and
//    functions are moved above it), compiled, run, and its output must match one of `accept`
//    (whitespace-insensitive). Questions without code are skipped. Code that doesn't compile on its
//    own (it uses a lecture class, or a function from an earlier sheet question) is skipped too and
//    listed, since only a mismatch or a crash shows a wrong answer.
// 2. Complete programs in Notes and ProblemSolving: every ```cpp block with `int main` must compile.
//    If it doesn't on its own, it is retried with the page's earlier ```cpp blocks (those without
//    main) in front, for pages that build a program up block by block. Blocks that include a local
//    header ("List.h") are skipped. Put <!-- check-code: skip --> on the line above a block to skip it.
//
// [course n] checks one lecture. --changed checks only lectures with files changed since HEAD
// (staged, unstaged or untracked). Needs a C++ compiler ($CXX, clang++ or g++); without one it warns
// and exits 0, so a missing compiler never blocks a commit.
import { readFileSync, readdirSync, existsSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { execFile, execFileSync } from 'node:child_process';
import { promisify } from 'node:util';
import { join, dirname, resolve } from 'node:path';
import { tmpdir, availableParallelism } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';

const run = promisify(execFile);
// CHECK_ROOT points the check at another repo (the tests in site/tests/scripts use sample repos).
const root = process.env.CHECK_ROOT ? resolve(process.env.CHECK_ROOT) : join(dirname(fileURLToPath(import.meta.url)), '..');
const { COURSES } = await import(pathToFileURL(join(root, 'site/src/lib/courses.ts')).href);

const flags = new Set(['--changed', '--verbose']);
const argv = process.argv.slice(2);
const unknown = argv.filter((a) => a.startsWith('--') && !flags.has(a));
const [courseArg, nArg] = argv.filter((a) => !a.startsWith('--'));
if (unknown.length || (courseArg && !nArg) || (courseArg && argv.includes('--changed'))) {
  console.error('Usage: check-code.mjs [course n | --changed] [--verbose], e.g. `cs505 5`.');
  process.exit(2);
}
const verbose = argv.includes('--verbose');

// Compiler
const cxx = [process.env.CXX, 'clang++', 'g++'].filter(Boolean).find((c) => {
  try { execFileSync(c, ['--version'], { stdio: 'ignore' }); return true; } catch { return false; }
});
if (!cxx) {
  console.log('warn  No C++ compiler found ($CXX, clang++ or g++): skipping code checks.');
  process.exit(0);
}

// Which lectures to check: Set of "CODE n"
let only = null;
if (courseArg) only = new Set([`${courseArg.toUpperCase()} ${Number(nArg)}`]);
if (argv.includes('--changed')) {
  const git = (...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean);
  let paths = null;
  try { paths = [...git('diff', '--name-only', 'HEAD'), ...git('ls-files', '--others', '--exclude-standard')]; }
  catch {} // no HEAD yet: check everything
  if (paths) {
    only = new Set();
    for (const p of paths) {
      const m = p.match(/^([^/]+)\/(?:Quizzes\/lecture-(\d+)\.json|(?:Notes|ProblemSolving)\/Lecture (\d+) - )/);
      if (m) only.add(`${m[1].toUpperCase()} ${Number(m[2] ?? m[3])}`);
    }
  }
  if (only && !only.size) { console.log('No lecture content changed: code checks skipped.'); process.exit(0); }
}
const wanted = (code, n) => !only || only.has(`${code.toUpperCase()} ${n}`);

const HEADER = ['iostream', 'iomanip', 'string', 'cstring', 'cmath', 'cstdlib', 'cassert', 'vector', 'stack', 'queue', 'list', 'algorithm', 'utility']
  .map((h) => `#include <${h}>`).join('\n') + '\nusing namespace std;\n';

// Split a quiz snippet into top-level definitions (structs, classes, functions, prototypes) and the
// statements that go inside main(). Works line by line on brace depth.
const STATEMENT_START = /^\s*(return|if|else|while|for|do|switch|delete|cout|cin|std::|throw|case)\b/;
const isParamList = (s) => !s.trim() || s.split(',').every((p) => /^\s*(const\s+)?[A-Za-z_][\w:<>]*(\s*<[^>]*>)?[\s*&]+\s*[A-Za-z_]\w*(\s*\[\s*\d*\s*\])?(\s*=.*)?\s*$/.test(p) || /^\s*void\s*$/.test(p));
function isDefinitionStart(line) {
  if (/^\s*(struct|class|template|typedef|using|enum|#)\b/.test(line)) return true;
  if (STATEMENT_START.test(line)) return false;
  // Function definition or prototype: `Type name(params) [const] [{ | ;]`, with no `=`, `.`, `->` or `<<` before the name.
  const m = line.match(/^\s*([A-Za-z_][\w:<>,\s*&]*?[\s*&])\s*([A-Za-z_~][\w:]*)\s*\(([^()]*)\)\s*(const)?\s*(\{.*|;)?\s*$/);
  return !!m && isParamList(m[3]);
}
function splitSnippet(code) {
  const defs = [], body = [];
  let depth = 0, inDef = false, afterTemplate = false;
  for (const line of code.split('\n')) {
    if (depth === 0) inDef = afterTemplate || isDefinitionStart(line);
    afterTemplate = depth === 0 && /^\s*template\s*<[^>]*>\s*$/.test(line);
    (inDef ? defs : body).push(line);
    for (const ch of line.replace(/"(\\.|[^"\\])*"|'(\\.|[^'\\])*'|\/\/.*$/g, '')) depth += ch === '{' ? 1 : ch === '}' ? -1 : 0;
  }
  return `${HEADER}\n${defs.join('\n')}\nint main() {\n${body.join('\n')}\nreturn 0;\n}\n`;
}

const tmp = mkdtempSync(join(tmpdir(), 'check-code-'));
let fileNo = 0;
const write = (src) => { const f = join(tmp, `t${fileNo++}.cpp`); writeFileSync(f, src); return f; };
const firstError = (e) => (String(e.stderr || e.message).split('\n').find((l) => /error/i.test(l)) ?? '').replace(/^.*?:\d+:\d+:\s*/, '').trim();
const compile = (src, args = []) => {
  const f = write(src);
  return run(cxx, ['-std=c++17', '-w', ...args, f, ...(args.includes('-fsyntax-only') ? [] : ['-o', f.replace(/\.cpp$/, '')])], { timeout: 60000 })
    .then(() => ({ ok: true, bin: f.replace(/\.cpp$/, '') }), (e) => ({ ok: false, error: firstError(e) }));
};
const norm = (s) => s.replace(/\s+/g, ' ').trim();

const errors = [], skipped = [], tasks = [];
let quizChecked = 0, quizNoCode = 0, quizOtherLang = 0, progChecked = 0, progSkipped = 0;

for (const c of COURSES) {
  // 1. Quiz output questions
  const qdir = join(root, c.code, 'Quizzes');
  for (const f of existsSync(qdir) ? readdirSync(qdir).filter((x) => x.endsWith('.json')) : []) {
    let quiz;
    try { quiz = JSON.parse(readFileSync(join(qdir, f), 'utf8')); } catch { continue; } // check-content reports bad JSON
    if (!wanted(c.code, quiz.lecture)) continue;
    for (const q of quiz.questions ?? []) {
      if (q.type !== 'output') continue;
      if (!q.code?.trim()) { quizNoCode++; continue; }
      const lang = (q.codeLang ?? c.lang).toLowerCase();
      if (lang !== 'cpp' && lang !== 'c++') { quizOtherLang++; continue; }
      const where = `${c.code}/Quizzes/${f} (${q.id})`;
      const src = /\bint\s+main\s*\(/.test(q.code) ? `${HEADER}\n${q.code}\n` : splitSnippet(q.code);
      tasks.push(async () => {
        const r = await compile(src);
        if (!r.ok) { skipped.push(`${where}: not standalone (${r.error})`); return; }
        quizChecked++;
        let out;
        try { out = (await run(r.bin, [], { timeout: 5000 })).stdout; }
        catch (e) { errors.push(`${where}: ${e.killed ? 'timed out' : `crashed (exit ${e.code ?? e.signal})`}; output so far: "${norm(e.stdout ?? '')}"`); return; }
        if (!(q.accept ?? []).some((a) => norm(a) === norm(out)))
          errors.push(`${where}: prints "${norm(out)}", but accept is ${JSON.stringify(q.accept)}`);
      });
    }
  }

  // 2. Complete programs in notes and problem solving pages
  for (const folder of ['Notes', 'ProblemSolving']) {
    const dir = join(root, c.code, folder);
    for (const f of existsSync(dir) ? readdirSync(dir).filter((x) => x.endsWith('.md')) : []) {
      const n = Number(f.match(/^Lecture (\d+) - /)?.[1]);
      if (!wanted(c.code, n)) continue;
      const text = readFileSync(join(dir, f), 'utf8');
      const earlier = [];
      for (const m of text.matchAll(/(<!--\s*check-code:\s*skip\s*-->\s*\n)?^```(?:cpp|c\+\+)\s*\n([\s\S]*?)^```/gm)) {
        const code = m[2];
        const line = text.slice(0, m.index).split('\n').length + (m[1] ? 1 : 0);
        const where = `${c.code}/${folder}/${f}:${line}`;
        if (!/\bint\s+main\s*\(/.test(code)) { earlier.push(code); continue; }
        if (m[1] || /#include\s*"/.test(code)) { progSkipped++; continue; }
        const context = earlier.join('\n');
        tasks.push(async () => {
          progChecked++;
          const alone = await compile(`${HEADER}\n${code}`, ['-fsyntax-only']);
          if (alone.ok) return;
          if (context && (await compile(`${HEADER}\n${context}\n${code}`, ['-fsyntax-only'])).ok) return;
          errors.push(`${where}: program doesn't compile: ${alone.error}`);
        });
      }
    }
  }
}

// Run with limited parallelism
const queue = [...tasks];
await Promise.all(Array.from({ length: Math.min(availableParallelism(), 8) }, async () => { while (queue.length) await queue.shift()(); }));
rmSync(tmp, { recursive: true, force: true });

const scope = only ? [...only].join(', ') : 'all lectures';
console.log(`Code checks (${scope}, ${cxx}):`);
console.log(`  quiz output questions: ${quizChecked} run, ${skipped.length} not standalone, ${quizNoCode} without code, ${quizOtherLang} other lang`);
console.log(`  programs: ${progChecked} compiled, ${progSkipped} skipped`);
if (verbose) for (const s of skipped) console.log(`skip  ${s}`);
else if (skipped.length) console.log(`  (--verbose lists the questions that aren't standalone)`);
for (const e of errors) console.log(`FAIL  ${e}`);
console.log(errors.length ? `\n${errors.length} problem(s).` : `\nAll code checks passed.`);
process.exit(errors.length ? 1 : 0);

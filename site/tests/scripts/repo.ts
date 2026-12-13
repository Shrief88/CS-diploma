// Builds small sample repos in a temp folder and runs the real scripts/check-*.mjs against them
// (via CHECK_ROOT), so the checks themselves are tested end to end.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { devNull, tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { afterAll } from 'vitest';

const scripts = resolve(import.meta.dirname, '../../../scripts');
const made: string[] = [];
afterAll(() => made.forEach((d) => rmSync(d, { recursive: true, force: true })));

export type Files = Record<string, string | object>;

export type Course = { code: string; lectures: number[]; lang?: string };

/** courses.ts for the sample repo; check-content and check-code import it from site/src/lib/. */
export const coursesTs = (courses: Course[]) =>
  `export const COURSES = ${JSON.stringify(
    courses.map((c) => ({
      code: c.code,
      title: c.code,
      description: '',
      lang: c.lang ?? 'cpp',
      lectures: c.lectures.map((n) => ({ n, title: `Lecture ${n}` })),
    })),
  )};\n`;

/** One complete lecture: a note, a quiz with one question of each type, and an FAQ. */
export function lecture(code: string, n: number): Files {
  return {
    [`${code}/Notes/Lecture ${n} - Topic.md`]: `---\nlecture: ${n}\n---\n\n# Topic\n`,
    [`${code}/ProblemSolving/Lecture ${n} - Problem Solving.md`]: `---\nlecture: ${n}\n---\n\n# Problems\n`,
    [`${code}/Quizzes/lecture-${n}.json`]: {
      lecture: n,
      questions: [
        mcq(n, 'pick', 1),
        { id: `l${n}-true`, topic: 'Basics', type: 'truefalse', prompt: 'True?', answer: true, explanation: 'Yes.' },
        { id: `l${n}-out`, topic: 'Basics', type: 'output', prompt: 'Prints?', accept: ['1 2'], explanation: '.' },
      ],
    },
    [`${code}/FAQ/lecture-${n}.json`]: { lecture: n, items: [{ topic: 'Basics', q: 'Why?', a: 'Because.' }] },
  };
}

export const mcq = (n: number, slug: string, answer: number, extra: object = {}) => ({
  id: `l${n}-${slug}`,
  topic: 'Basics',
  type: 'mcq',
  prompt: 'Which one?',
  options: ['a', 'b', 'c'],
  answer,
  explanation: 'Because.',
  ...extra,
});

/** Writes `files` (objects as JSON) into a new temp repo with a site/ folder, and returns its path. */
export function makeRepo(files: Files, { courses }: { courses?: Course[] } = {}): string {
  const root = mkdtempSync(join(tmpdir(), 'check-test-'));
  made.push(root);
  const all: Files = { 'site/src/lib/courses.ts': coursesTs(courses ?? []), ...files };
  for (const [rel, body] of Object.entries(all)) writeFile(root, rel, body);
  return root;
}

export function writeFile(root: string, rel: string, body: string | object) {
  const p = join(root, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, typeof body === 'string' ? body : JSON.stringify(body, null, 2));
}

const cleanEnv = () => Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));

/** Commits everything in the sample repo, so checks that compare with HEAD have a HEAD. */
export function commitAll(root: string) {
  const env = { ...cleanEnv(), GIT_CONFIG_GLOBAL: devNull, GIT_CONFIG_NOSYSTEM: '1' };
  const git = (...a: string[]) =>
    execFileSync(
      'git',
      ['-c', 'user.name=test', '-c', 'user.email=test@example.com', '-c', 'commit.gpgsign=false', ...a],
      { cwd: root, env, stdio: 'ignore' },
    );
  git('init', '-q');
  git('add', '-A');
  git('commit', '-q', '--no-verify', '-m', 'sample');
}

/** Runs scripts/<script> against the sample repo. */
export function run(script: string, root: string, args: string[] = []) {
  const r = spawnSync(process.execPath, [join(scripts, script), ...args], {
    env: { ...cleanEnv(), CHECK_ROOT: root },
    encoding: 'utf8',
    timeout: 60_000,
  });
  return { code: r.status, out: `${r.stdout}${r.stderr}` };
}

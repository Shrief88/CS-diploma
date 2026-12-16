import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { commitAll, makeRepo, run, writeFile, type Files } from './repo';

const hasCompiler = [process.env.CXX, 'clang++', 'g++'].some((c) => {
  if (!c) return false;
  try {
    execFileSync(c, ['--version'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
});

const CS = [{ code: 'CS1', lectures: [1, 2] }];
const repo = (files: Files) => makeRepo(files, { courses: CS });
const check = (root: string, args: string[] = []) => run('check-code.mjs', root, args);
const output = (slug: string, code: string, accept: string[]) => ({
  id: `l1-${slug}`,
  topic: 'T',
  type: 'output',
  prompt: 'What does this print?',
  code,
  accept,
  explanation: '.',
});
const quiz = (...questions: object[]) => ({ 'CS1/Quizzes/lecture-1.json': { lecture: 1, questions } });
const note = (body: string, n = 1) => ({ [`CS1/Notes/Lecture ${n} - Topic.md`]: `---\nlecture: ${n}\n---\n\n${body}` });
const cpp = (code: string) => '```cpp\n' + code + '\n```\n';
const cBlock = (code: string) => '```c\n' + code + '\n```\n';

// Each test spawns g++/clang++ to compile C++17 stdlib headers, which can exceed Vitest's 5s default on cold CI runners.
describe.skipIf(!hasCompiler)('check-code', { timeout: 30_000 }, () => {
  describe('quiz output questions', () => {
    it('passes when the output is accepted, ignoring whitespace', () => {
      const r = check(repo(quiz(output('a', 'int x = 1;\ncout << x << "  " << x + 1;', ['1 2']))));
      expect(r.out).toContain('quiz output questions: 1 run');
      expect(r.code).toBe(0);
    });

    it('fails when the code prints something else', () => {
      const r = check(repo(quiz(output('a', 'cout << 3;', ['4']))));
      expect(r.out).toContain('l1-a): prints "3", but accept is ["4"]');
      expect(r.code).toBe(1);
    });

    it('moves structs and functions out of main', () => {
      const code = 'struct P { int v; };\nint twice(int n) {\n  return n * 2;\n}\nP p{4};\ncout << twice(p.v);';
      const r = check(repo(quiz(output('a', code, ['8']))));
      expect(r.out).toContain('1 run, 0 not standalone');
      expect(r.code).toBe(0);
    });

    it('runs snippets that have their own main', () => {
      const r = check(repo(quiz(output('a', 'int main() { cout << 5; }', ['5']))));
      expect(r.code).toBe(0);
    });

    it('fails on a crash', () => {
      const r = check(repo(quiz(output('a', 'cout << "a" << flush;\nabort();', ['a']))));
      expect(r.out).toMatch(/l1-a\): crashed/);
      expect(r.code).toBe(1);
    });

    it('skips code that needs a lecture class', () => {
      const r = check(repo(quiz(output('a', 'Stack s;\ns.push(1);\ncout << s.top();', ['1']))));
      expect(r.out).toContain('0 run, 1 not standalone');
      expect(r.code).toBe(0);
    });

    it('skips non-C++ courses and counts them as other lang', () => {
      const pyRepo = makeRepo(quiz(output('a', 'print(1 + 1)', ['2'])), {
        courses: [{ code: 'CS1', lectures: [1], lang: 'python' }],
      });
      const r = check(pyRepo);
      expect(r.out).toContain('0 run, 0 not standalone, 0 without code, 1 other lang');
      expect(r.code).toBe(0);
    });

    it('skips a snippet with a non-C++ codeLang override', () => {
      const overrideQ = { ...output('a', 'cout << 999;', ['1']), codeLang: 'text' };
      const r = check(repo(quiz(overrideQ)));
      expect(r.out).toContain('0 run, 0 not standalone, 0 without code, 1 other lang');
      expect(r.code).toBe(0);
    });

    it('runs a snippet with a C++ codeLang override in a non-C++ course', () => {
      const badQ = { ...output('a', 'cout << 3;', ['4']), codeLang: 'cpp' };
      const r1 = check(makeRepo(quiz(badQ), { courses: [{ code: 'CS1', lectures: [1], lang: 'python' }] }));
      expect(r1.out).toContain('l1-a): prints "3", but accept is ["4"]');
      expect(r1.code).toBe(1);

      const aliasQ = { ...output('a', 'cout << 7;', ['7']), codeLang: 'C++' };
      const r2 = check(makeRepo(quiz(aliasQ), { courses: [{ code: 'CS1', lectures: [1], lang: 'python' }] }));
      expect(r2.out).toContain('1 run, 0 not standalone, 0 without code, 0 other lang');
      expect(r2.code).toBe(0);
    });

    it('compiles and runs C quiz output questions', () => {
      const okQ = output('a', 'int x = 3;\nprintf("%d %d", x, x * 2);', ['3 6']);
      const r1 = check(makeRepo(quiz(okQ), { courses: [{ code: 'CS1', lectures: [1], lang: 'c' }] }));
      expect(r1.out).toContain('1 run, 0 not standalone, 0 without code, 0 other lang');
      expect(r1.code).toBe(0);

      const badQ = output('a', 'printf("%d", 1 + 1);', ['3']);
      const r2 = check(makeRepo(quiz(badQ), { courses: [{ code: 'CS1', lectures: [1], lang: 'c' }] }));
      expect(r2.out).toContain('l1-a): prints "2", but accept is ["3"]');
      expect(r2.code).toBe(1);
    });
  });

  describe('programs in notes', () => {
    it('fails on a program that does not compile', () => {
      const r = check(repo(note(cpp('int main() {\n  int x = ;\n}'))));
      expect(r.out).toMatch(/CS1\/Notes\/Lecture 1 - Topic.md:5: program doesn't compile/);
      expect(r.code).toBe(1);
    });

    it('retries with the page’s earlier blocks in front', () => {
      const body = cpp('int square(int n) { return n * n; }') + '\n' + cpp('int main() { cout << square(3); }');
      const r = check(repo(note(body)));
      expect(r.out).toContain('programs: 1 compiled');
      expect(r.code).toBe(0);
    });

    it('skips blocks marked check-code: skip, or that include a local header', () => {
      const body =
        '<!-- check-code: skip -->\n' + cpp('int main() { broken }') + '\n' + cpp('#include "List.h"\nint main() {}');
      const r = check(repo(note(body)));
      expect(r.out).toContain('programs: 0 compiled, 2 skipped');
      expect(r.code).toBe(0);
    });

    it('compiles C programs with earlier C blocks and reports C syntax errors', () => {
      const okBody = cBlock('int dbl(int n) { return n * 2; }') + '\n' + cBlock('int main(void) { printf("%d\\n", dbl(4)); return 0; }');
      const r1 = check(makeRepo(note(okBody), { courses: [{ code: 'CS1', lectures: [1], lang: 'c' }] }));
      expect(r1.out).toContain('programs: 1 compiled, 0 skipped');
      expect(r1.code).toBe(0);

      const badBody = cBlock('int main(void) {\n  int x = ;\n}');
      const r2 = check(makeRepo(note(badBody), { courses: [{ code: 'CS1', lectures: [1], lang: 'c' }] }));
      expect(r2.out).toMatch(/CS1\/Notes\/Lecture 1 - Topic.md:5: program doesn't compile/);
      expect(r2.code).toBe(1);
    });
  });

  describe('scope', () => {
    const twoLectures = () =>
      repo({
        ...note(cpp('int main() { broken }'), 1),
        ...note(cpp('int main() { return 0; }'), 2),
      });

    it('checks only the requested lecture', () => {
      expect(check(twoLectures(), ['cs1', '2']).code).toBe(0);
      expect(check(twoLectures(), ['cs1', '1']).code).toBe(1);
    });

    it('--changed checks only lectures changed since HEAD', () => {
      const root = twoLectures();
      commitAll(root);
      const clean = check(root, ['--changed']);
      expect(clean.out).toContain('No lecture content changed');
      expect(clean.code).toBe(0);

      writeFile(root, 'CS1/Notes/Lecture 2 - Topic.md', '---\nlecture: 2\n---\n\n' + cpp('int main() { return 1; }'));
      const r = check(root, ['--changed']);
      expect(r.out).toContain('Code checks (CS1 2,');
      expect(r.code).toBe(0);
    });

    it('--changed checks everything when there is no git HEAD', () => {
      const r = check(twoLectures(), ['--changed']);
      expect(r.out).toContain('Code checks (all lectures,');
      expect(r.code).toBe(1);
    });
  });
});

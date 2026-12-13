import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { commitAll, lecture, makeRepo, mcq, run, writeFile, type Files } from './repo';

const CS = [{ code: 'CS1', lectures: [1] }];
const check = (root: string, args: string[] = []) => run('check-content.mjs', root, args);
/** A valid one-lecture course with `changes` written over it. */
const repo = (changes: Files = {}, courses = CS) => makeRepo({ ...lecture('CS1', 1), ...changes }, { courses });
const quiz = (questions: object[]) => ({ 'CS1/Quizzes/lecture-1.json': { lecture: 1, questions } });

describe('check-content', () => {
  it('passes a valid course', () => {
    const r = check(repo());
    expect(r.out).toContain('All content checks passed.');
    expect(r.code).toBe(0);
  });

  it('rejects unknown flags and a course without a lecture number', () => {
    expect(check(repo(), ['--nope']).code).toBe(2);
    expect(check(repo(), ['cs1']).code).toBe(2);
  });

  describe('quizzes', () => {
    it.each([
      ['an mcq answer out of range', [mcq(1, 'a', 3)], 'answer 3 is out of range for 3 options'],
      ['a negative mcq answer', [mcq(1, 'a', -1)], 'answer -1 is out of range'],
      ['duplicate options', [mcq(1, 'a', 0, { options: ['x', 'x'] })], 'duplicate options'],
      ['duplicate ids', [mcq(1, 'a', 0), mcq(1, 'a', 1)], 'duplicate id'],
      ['an id for another lecture', [{ ...mcq(1, 'a', 0), id: 'l2-a' }], 'id should start with "l1-"'],
      ['a missing id', [{ ...mcq(1, 'a', 0), id: undefined }], 'missing id'],
      ['a "Sheet" topic', [mcq(1, 'a', 0, { topic: 'Sheet: Pointers' })], 'file sheet questions under a lecture topic'],
      [
        'a misplaced sheet tag',
        [mcq(1, 's1-a', 0, { prompt: 'What? (practice sheet q1) Explain.' })],
        'sheet tag must be exactly "(Practice sheet Q<n>)"',
      ],
      [
        'a blank accepted output',
        [{ id: 'l1-o', topic: 'T', type: 'output', prompt: 'p', accept: ['1', ' '], explanation: 'e' }],
        'accept[] is empty or has a blank answer',
      ],
    ])('fails on %s', (_, questions, message) => {
      const r = check(repo(quiz(questions)));
      expect(r.out).toContain(message);
      expect(r.code).toBe(1);
    });

    it('accepts a correct sheet tag', () => {
      const r = check(repo(quiz([mcq(1, 's2-a', 0, { prompt: 'What is p? (Practice sheet Q2)' })])));
      expect(r.code).toBe(0);
    });

    it('warns (without failing) about Markdown in a prompt', () => {
      const r = check(repo(quiz([mcq(1, 'a', 0, { prompt: 'See [the notes](x).' })])));
      expect(r.out).toContain('looks like Markdown');
      expect(r.code).toBe(0);
    });

    it('fails on invalid JSON', () => {
      const r = check(repo({ 'CS1/Quizzes/lecture-1.json': '{ "lecture": 1,' }));
      expect(r.out).toContain('CS1/Quizzes/lecture-1.json: invalid JSON');
      expect(r.code).toBe(1);
    });

    it('fails when the file name and lecture number disagree', () => {
      const r = check(repo({ 'CS1/Quizzes/lecture-2.json': { lecture: 1, questions: [] } }));
      expect(r.out).toContain('"lecture": 1 doesn\'t match the file name');
      expect(r.code).toBe(1);
    });
  });

  describe('quiz ids removed since HEAD', () => {
    const withRemovedId = () => {
      const root = repo(quiz([mcq(1, 'keep', 0), mcq(1, 'gone', 0)]));
      commitAll(root);
      writeFile(root, 'CS1/Quizzes/lecture-1.json', { lecture: 1, questions: [mcq(1, 'keep', 0)] });
      return root;
    };

    it('fails, because users lose their saved answers', () => {
      const r = check(withRemovedId());
      expect(r.out).toContain('ids removed or renamed since HEAD (saved answers lost): l1-gone');
      expect(r.code).toBe(1);
    });

    it('only warns with --allow-removed-ids', () => {
      const r = check(withRemovedId(), ['--allow-removed-ids']);
      expect(r.out).toMatch(/warn .*l1-gone/);
      expect(r.code).toBe(0);
    });

    it('passes when ids are only added', () => {
      const root = repo(quiz([mcq(1, 'keep', 0)]));
      commitAll(root);
      writeFile(root, 'CS1/Quizzes/lecture-1.json', { lecture: 1, questions: [mcq(1, 'keep', 0), mcq(1, 'new', 1)] });
      expect(check(root).code).toBe(0);
    });
  });

  describe('notes and FAQ', () => {
    it('fails on a note without a lecture number', () => {
      const r = check(repo({ 'CS1/Notes/Lecture 1 - Topic.md': '# No frontmatter\n' }));
      expect(r.out).toContain('frontmatter has no numeric `lecture:`');
      expect(r.code).toBe(1);
    });

    it('fails when a note’s file name and frontmatter disagree', () => {
      const r = check(repo({ 'CS1/Notes/Lecture 1 - Topic.md': '---\nlecture: 2\n---\n' }));
      expect(r.out).toContain('file says lecture 1, frontmatter says 2');
      expect(r.code).toBe(1);
    });

    const withNote = (body: string) =>
      check(
        repo({ 'CS1/Notes/Lecture 1 - Topic.md': `---\nlecture: 1\nsource: "Lecture1 Intro.pdf"\n---\n${body}\n` }),
      );

    it.each([
      ['a Markdown link', '[slides](../Lectures/L1.pdf)'],
      ['a link with spaces in <>', '[slides](<../Lectures/Lecture5 Queue.pdf>)'],
      ['a link with a #page', '[slides](L1.PDF#page=3)'],
      ['an image', '![sheet](Sheet/sheet.docx)'],
      ['an Obsidian link', '[[Lecture5 Queue.pdf]]'],
      ['an Obsidian embed with a label', '![[Lecture5 Queue.pdf|slides]]'],
    ])('fails on %s to a slide PDF or the sheet', (_, body) => {
      const r = withNote(body);
      expect(r.out).toContain('links to a PDF/docx');
      expect(r.code).toBe(1);
    });

    it.each([
      ['the frontmatter source field', ''],
      ['a plain mention', 'See the lecture PDF in class.'],
      ['a link to a lecture page', '[[Lecture 2 - Arrays]] and [notes](/cs1/lectures/2/)'],
      ['an unclosed delimiter on an earlier line', 'arr[0](<x\nMentions slides.pdf later.\n[[unclosed\nAlso doc.pdf'],
    ])('allows %s', (_, body) => {
      expect(withNote(body).code).toBe(0);
    });

    it('fails on an empty FAQ answer', () => {
      const r = check(repo({ 'CS1/FAQ/lecture-1.json': { lecture: 1, items: [{ topic: 'T', q: 'Why?', a: ' ' }] } }));
      expect(r.out).toContain('empty q, a or topic');
      expect(r.code).toBe(1);
    });
  });

  describe('Arabic quiz and FAQ fields', () => {
    const ar = (extra: object = {}) => ({ explanation_ar: 'عشان كده.', ...extra });

    it('passes when every question has explanation_ar', () => {
      const r = check(repo(quiz([mcq(1, 'a', 0, ar()), mcq(1, 'b', 0, ar())])));
      expect(r.code).toBe(0);
    });

    it('fails when only some questions have explanation_ar', () => {
      const r = check(repo(quiz([mcq(1, 'a', 0, ar()), mcq(1, 'b', 0)])));
      expect(r.out).toContain('1 of 2 questions have explanation_ar; translate all or none (missing: l1-b)');
      expect(r.code).toBe(1);
    });

    it('fails on Arabic letters inside `code` in explanation_ar', () => {
      const r = check(repo(quiz([mcq(1, 'a', 0, ar({ explanation_ar: 'الـ `قيمة` بتتغير.' }))])));
      expect(r.out).toContain('Arabic letters inside `قيمة` in explanation_ar');
      expect(r.code).toBe(1);
    });

    it('allows English code next to Arabic text', () => {
      const r = check(repo(quiz([mcq(1, 'a', 0, ar({ explanation_ar: 'الـ `rear` بيشاور على آخر node.' }))])));
      expect(r.code).toBe(0);
    });

    const faq = (items: object[]) => ({ 'CS1/FAQ/lecture-1.json': { lecture: 1, items } });
    const item = (extra: object = {}) => ({ topic: 'T', q: 'Why?', a: 'Because.', ...extra });

    it('passes when every FAQ item has q_ar and a_ar', () => {
      const r = check(repo(faq([item({ q_ar: 'ليه؟', a_ar: 'عشان.' }), item({ q_ar: 'إزاي؟', a_ar: 'كده.' })])));
      expect(r.code).toBe(0);
    });

    it('fails when an FAQ item is missing q_ar or a_ar', () => {
      const r = check(repo(faq([item({ q_ar: 'ليه؟', a_ar: 'عشان.' }), item({ q_ar: 'إزاي؟' }), item()])));
      expect(r.out).toContain('CS1/FAQ/lecture-1.json #1: missing q_ar or a_ar');
      expect(r.out).toContain('CS1/FAQ/lecture-1.json #2: missing q_ar or a_ar');
      expect(r.code).toBe(1);
    });

    it('fails on Arabic letters inside `code` in a_ar', () => {
      const r = check(repo(faq([item({ q_ar: 'ليه؟', a_ar: 'استخدم `ده`.' })])));
      expect(r.out).toContain('Arabic letters inside `ده` in a_ar');
      expect(r.code).toBe(1);
    });
  });

  describe('Arabic notes and problem solving', () => {
    const EN = 'CS1/Notes/Lecture 1 - Topic.md';
    const enBody =
      '\n# Topic\n\n```cpp\nint x = 1;\n```\n\n> [!example] Diagram\n> ```mermaid\n> graph LR\n>   A --> B\n> ```\n';
    const enText = `---\nlecture: 1\n---\n${enBody}`;
    const hash = createHash('sha256').update(enBody).digest('hex').slice(0, 12);
    const arText = (body: string, fm = `lecture: 1\nsource_hash: ${hash}`) => `---\n${fm}\n---\n${body}`;
    const AR = 'CS1/Notes/ar/Lecture 1 - Topic (ar).md';
    const arRepo = (files: Files) => repo({ [EN]: enText, ...files });

    it('passes a matching translation, with code copied from a callout into plain text', () => {
      const body = '\n# الموضوع\n\n```cpp\nint x = 1;\n```\n\n```mermaid\ngraph LR\n  A --> B\n```\n';
      const r = check(arRepo({ [AR]: arText(body) }));
      expect(r.out).toContain('All content checks passed.');
      expect(r.code).toBe(0);
    });

    it('fails on an Arabic file without an English counterpart', () => {
      const r = check(arRepo({ 'CS1/Notes/ar/Lecture 1 - Other (ar).md': arText('# x\n') }));
      expect(r.out).toContain('has no English counterpart CS1/Notes/Lecture 1 - Other.md');
      expect(r.code).toBe(1);
    });

    it('fails on a name without the (ar) suffix', () => {
      const r = check(arRepo({ 'CS1/Notes/ar/Lecture 1 - Topic.md': arText('# x\n') }));
      expect(r.out).toContain('name must be the English file\'s name plus " (ar)"');
      expect(r.code).toBe(1);
    });

    it('fails when the lecture number differs from the English file', () => {
      const r = check(arRepo({ [AR]: arText('# x\n', `lecture: 2\nsource_hash: ${hash}`) }));
      expect(r.out).toContain("lecture 2 doesn't match");
      expect(r.code).toBe(1);
    });

    it('fails without a source_hash', () => {
      const r = check(arRepo({ [AR]: arText('# x\n', 'lecture: 1') }));
      expect(r.out).toContain(`frontmatter has no \`source_hash:\` (it should be ${hash}`);
      expect(r.code).toBe(1);
    });

    it('only warns about a stale source_hash, so English fixes are never blocked', () => {
      const r = check(arRepo({ [AR]: arText('# x\n', 'lecture: 1\nsource_hash: 000000000000') }));
      expect(r.out).toMatch(new RegExp(`warn .*stale.*now ${hash}`));
      expect(r.code).toBe(0);
    });

    it('fails on a code block that is not in the English file', () => {
      const r = check(arRepo({ [AR]: arText('\n```cpp\nint x = 2; // اتنين\n```\n') }));
      expect(r.out).toContain("a ```cpp block isn't in CS1/Notes/Lecture 1 - Topic.md verbatim");
      expect(r.code).toBe(1);
    });

    it('fails on a translated diagram label', () => {
      const r = check(arRepo({ [AR]: arText('\n```mermaid\ngraph LR\n  ا --> B\n```\n') }));
      expect(r.out).toContain("a ```mermaid block isn't in");
      expect(r.code).toBe(1);
    });

    it('checks Problem solving translations too', () => {
      const r = check(repo({ 'CS1/ProblemSolving/ar/Lecture 1 - Problems (ar).md': arText('# x\n') }));
      expect(r.out).toContain('has no English counterpart CS1/ProblemSolving/Lecture 1 - Problems.md');
      expect(r.code).toBe(1);
    });

    it('npm run hash prints the hash the check expects', () => {
      const root = arRepo({});
      const r = run('source-hash.mjs', root, ['cs1', '1']);
      expect(r.out).toContain(`CS1/Notes/Lecture 1 - Topic.md: source_hash: ${hash}`);
      expect(r.code).toBe(0);
      expect(run('source-hash.mjs', root, ['cs1', '9']).code).toBe(1);
    });
  });

  describe('courses', () => {
    it('fails on a lecture that is not in COURSES', () => {
      const r = check(repo(lecture('CS1', 2)));
      expect(r.out).toContain('lecture 2 has no CS1 entry in site/src/lib/courses.ts');
      expect(r.code).toBe(1);
    });

    it('fails on a course folder that is not in COURSES', () => {
      const r = check(repo(lecture('MA1', 1)));
      expect(r.out).toContain('MA1/ has course content but no entry in COURSES');
      expect(r.code).toBe(1);
    });

    it('fails on a registered course without a folder', () => {
      const r = check(repo({}, [...CS, { code: 'XX9', lectures: [] }]));
      expect(r.out).toContain('XX9 has no XX9/ folder');
      expect(r.code).toBe(1);
    });

    it('fails on lectures out of order', () => {
      const r = check(repo(lecture('CS1', 2), [{ code: 'CS1', lectures: [2, 1] }]));
      expect(r.out).toContain('lectures are not in ascending order');
      expect(r.code).toBe(1);
    });
  });

  it('fails on course PDFs inside site/', () => {
    const r = check(repo({ 'site/public/slides.pdf': 'x' }));
    expect(r.out).toContain('site/public/slides.pdf: course PDFs/docx must never be in site/');
    expect(r.code).toBe(1);
  });

  describe('a requested lecture', () => {
    it('passes when it is complete', () => {
      const r = check(repo(), ['cs1', '1']);
      expect(r.out).toContain('CS1 lecture 1: 3 quiz questions');
      expect(r.code).toBe(0);
    });

    it('fails when its FAQ is missing', () => {
      const root = makeRepo(
        Object.fromEntries(Object.entries(lecture('CS1', 1)).filter(([p]) => !p.includes('/FAQ/'))),
        { courses: CS },
      );
      const r = check(root, ['cs1', '1']);
      expect(r.out).toContain('CS1 lecture 1: no CS1/FAQ/lecture-1.json');
      expect(r.code).toBe(1);
    });
  });
});

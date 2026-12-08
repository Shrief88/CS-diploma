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

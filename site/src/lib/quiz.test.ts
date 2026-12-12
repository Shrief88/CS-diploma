import { describe, expect, it } from 'vitest';
import {
  choicesFor,
  correctIndex,
  explanationLang,
  grade,
  normalizeOutput,
  parseSaved,
  pruneSaved,
  scoreSummary,
  storageKey,
  verdict,
  type Saved,
} from './quiz';

const answers = (...correct: boolean[]): Saved =>
  Object.fromEntries(correct.map((c, i) => [`q${i}`, { choice: '0', correct: c }]));

describe('choicesFor / correctIndex', () => {
  it('lists mcq options and points at the answer', () => {
    const q = { type: 'mcq', options: ['a', 'b', 'c'], answer: 2 } as const;
    expect(choicesFor({ ...q, options: [...q.options] })).toEqual(['a', 'b', 'c']);
    expect(correctIndex({ ...q, options: [...q.options] })).toBe(2);
  });

  it('puts True first and False second', () => {
    expect(choicesFor({ type: 'truefalse', answer: true })).toEqual(['True', 'False']);
    expect(correctIndex({ type: 'truefalse', answer: true })).toBe(0);
    expect(correctIndex({ type: 'truefalse', answer: false })).toBe(1);
  });

  it('gives output questions no buttons', () => {
    expect(choicesFor({ type: 'output', accept: ['1'] })).toEqual([]);
    expect(correctIndex({ type: 'output', accept: ['1'] })).toBe(-1);
  });
});

describe('storageKey', () => {
  // Users' saved answers live under this key: changing it loses their progress.
  it('keeps the existing format', () => {
    expect(storageKey('cs505:lecture-5')).toBe('quiz:cs505:lecture-5');
  });
});

describe('parseSaved', () => {
  it('reads answers in the stored format', () => {
    const json = '{"l5-a":{"choice":"2","correct":true},"l5-b":{"choice":"6 9 2","correct":false}}';
    expect(parseSaved(json)).toEqual({
      'l5-a': { choice: '2', correct: true },
      'l5-b': { choice: '6 9 2', correct: false },
    });
  });

  it.each([
    ['nothing stored', null],
    ['an empty string', ''],
    ['invalid JSON', '{bad'],
    ['null', 'null'],
    ['an array', '[1,2]'],
    ['a number', '42'],
  ])('treats %s as no answers', (_, json) => {
    expect(parseSaved(json)).toEqual({});
  });
});

describe('pruneSaved', () => {
  it('drops answers to questions that no longer exist', () => {
    const saved = answers(true, false, true);
    expect(pruneSaved(saved, ['q0', 'q2', 'q9'])).toBe(saved);
    expect(Object.keys(saved)).toEqual(['q0', 'q2']);
  });
});

describe('grade', () => {
  it('compares choice indexes as strings', () => {
    expect(grade({ type: 'mcq', correct: '2' }, '2')).toBe(true);
    expect(grade({ type: 'mcq', correct: '2' }, '1')).toBe(false);
    expect(grade({ type: 'truefalse', correct: '1' }, '1')).toBe(true);
    expect(grade({ type: 'truefalse', correct: '1' }, '0')).toBe(false);
  });

  it('ignores case and all whitespace in typed output', () => {
    expect(normalizeOutput('  Hello\tWorld \n')).toBe('helloworld');
    expect(grade({ type: 'output', accept: ['6 9 2'] }, '692')).toBe(true);
    expect(grade({ type: 'output', accept: ['6 9 2'] }, '  6  9 2 ')).toBe(true);
    expect(grade({ type: 'output', accept: ['True'] }, 'TRUE')).toBe(true);
  });

  it('accepts any of the listed answers and nothing else', () => {
    const q = { type: 'output', accept: ['6 9 2', '6,9,2', '[6,9,2]'] };
    expect(grade(q, '6,9,2')).toBe(true);
    expect(grade(q, '[6, 9, 2]')).toBe(true);
    expect(grade(q, '6 9')).toBe(false);
    expect(grade(q, '2 9 6')).toBe(false);
  });

  it('rejects output answers when nothing is accepted', () => {
    expect(grade({ type: 'output' }, '')).toBe(false);
  });
});

describe('verdict', () => {
  it('says Correct. for a right answer', () => {
    expect(verdict(true, ['12'])).toBe('Correct.');
  });

  it('shows the first accepted output answer when wrong', () => {
    expect(verdict(false, ['6 9 2', '6,9,2'])).toBe('Not quite. The answer is 6 9 2.');
  });

  it('says Not quite. for a wrong choice', () => {
    expect(verdict(false)).toBe('Not quite.');
    expect(verdict(false, [])).toBe('Not quite.');
  });
});

describe('scoreSummary', () => {
  it('counts answers without finishing an incomplete quiz', () => {
    const s = scoreSummary(answers(true, false), 4);
    expect(s).toMatchObject({ right: 1, done: 2, goodPct: 25, badPct: 25, finished: false, perfect: false });
    expect(s.message).toBe('');
  });

  it('starts empty', () => {
    expect(scoreSummary({}, 3)).toMatchObject({ right: 0, done: 0, goodPct: 0, badPct: 0, finished: false });
  });

  it('reports a finished quiz with mistakes', () => {
    const s = scoreSummary(answers(true, true, false), 3);
    expect(s).toMatchObject({ finished: true, perfect: false, title: 'Finished' });
    expect(s.message).toBe('You got 2 of 3 (67%). Use "Retry missed" to try the ones you got wrong again.');
  });

  it('reports a perfect score', () => {
    const s = scoreSummary(answers(true, true, true), 3);
    expect(s).toMatchObject({ finished: true, perfect: true, title: 'Perfect score!', goodPct: 100, badPct: 0 });
    expect(s.message).toBe('All 3 questions right. Nicely done.');
  });

  it('words a one-question quiz in the singular', () => {
    expect(scoreSummary(answers(true), 1).message).toBe('You got it right. Nicely done.');
  });
});

describe('explanationLang', () => {
  it('shows Arabic only when chosen and available', () => {
    expect(explanationLang('ar', true)).toBe('ar');
    expect(explanationLang('ar', false)).toBe('en');
  });

  it('treats English and no saved choice as English', () => {
    expect(explanationLang('en', true)).toBe('en');
    expect(explanationLang(null, true)).toBe('en');
  });
});

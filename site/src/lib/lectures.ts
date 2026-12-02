import { getCollection } from 'astro:content';

/** Every lecture in the course, whether or not notes exist yet. */
export const LECTURES = [
  { n: 1, title: 'Pointers' },
  { n: 2, title: 'Object Oriented Data Types' },
  { n: 3, title: 'Linked List' },
  { n: 4, title: 'Stack' },
  { n: 5, title: 'Queue' },
] as const;

export async function lectureStatus() {
  const [notes, problems, quizzes, faq] = await Promise.all([
    getCollection('notes'),
    getCollection('problemSolving'),
    getCollection('quizzes'),
    getCollection('faq'),
  ]);
  return LECTURES.map((l) => ({
    ...l,
    note: notes.find((e) => e.data.lecture === l.n),
    problems: problems.find((e) => e.data.lecture === l.n),
    quiz: quizzes.find((e) => e.data.lecture === l.n),
    faq: faq.find((e) => e.data.lecture === l.n),
  }));
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Minimal inline formatter for quiz/FAQ strings: `code` and **bold**. */
export function inlineMd(s: string): string {
  return esc(s)
    .split(/(`[^`]+`)/g)
    .map((part) =>
      part.startsWith('`') && part.endsWith('`') && part.length > 1
        ? `<code>${part.slice(1, -1)}</code>`
        : part.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>'),
    )
    .join('');
}

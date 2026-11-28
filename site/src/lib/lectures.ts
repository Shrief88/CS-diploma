import { getCollection } from 'astro:content';

/** Every lecture in the course, whether or not notes exist yet. */
export const LECTURES = [
  { n: 1, title: 'Pointers', pdf: 'Lecture 1 Pointers.pdf' },
  { n: 2, title: 'Object Oriented Data Types', pdf: 'Lecture 2- Object Oriented Data Types.pdf' },
  { n: 3, title: 'Linked List', pdf: 'Lecture 3 Linked List .pdf' },
  { n: 4, title: 'Stack', pdf: 'Lecture 4 Stack.pdf' },
  { n: 5, title: 'Queue', pdf: 'Lecture5 Queue.pdf' },
] as const;

export const pdfUrl = (file: string) => `/slides/${encodeURIComponent(file)}`;

export async function lectureStatus() {
  const [notes, quizzes, faq] = await Promise.all([
    getCollection('notes'),
    getCollection('quizzes'),
    getCollection('faq'),
  ]);
  return LECTURES.map((l) => ({
    ...l,
    note: notes.find((e) => e.data.lecture === l.n),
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

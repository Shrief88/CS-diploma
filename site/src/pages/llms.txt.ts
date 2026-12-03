import type { APIRoute } from 'astro';
import { lectureStatus } from '../lib/lectures';

// Machine-readable index of the site for LLMs and agents (https://llmstxt.org/).
// Built from the lecture data so it lists exactly the pages that exist.
export const GET: APIRoute = async () => {
  const lectures = await lectureStatus();
  const lines = [
    '# CS505 Study',
    '',
    '> Study notes for CS505, a C++ data structures course: lecture notes, worked problem-solving examples, quizzes and common questions for each lecture.',
    '',
    '## Lectures',
    '',
  ];
  for (const l of lectures) {
    const base = `/lectures/${l.n}/`;
    const pages = [
      l.note && `[Notes](${base})`,
      l.problems && `[Problem solving](${base}problem-solving/)`,
      l.quiz && `[Quiz](${base}quiz/)`,
      l.faq && `[Common questions](${base}faq/)`,
    ].filter(Boolean);
    if (pages.length) lines.push(`- Lecture ${l.n}, ${l.title}: ${pages.join(', ')}`);
  }
  return new Response(lines.join('\n') + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};

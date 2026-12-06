import type { APIRoute } from 'astro';
import { courseStatus } from '../lib/lectures';

// Machine-readable index of the site for LLMs and agents (https://llmstxt.org/).
// Built from the course data so it lists exactly the pages that exist.
export const GET: APIRoute = async () => {
  const courses = await courseStatus();
  const lines = [
    '# CS Diploma',
    '',
    '> Study notes for the CS Diploma courses: lecture notes, worked problem-solving examples, quizzes and common questions for each lecture.',
  ];
  for (const c of courses) {
    lines.push('', `## ${c.code} ${c.title}`, '', c.description, '', `- [Course page](${c.href})`);
    for (const l of c.lectures) {
      const pages = [
        l.note && `[Notes](${l.href})`,
        l.problems && `[Problem solving](${l.href}problem-solving/)`,
        l.quiz && `[Quiz](${l.href}quiz/)`,
        l.faq && `[Common questions](${l.href}faq/)`,
      ].filter(Boolean);
      if (pages.length) lines.push(`- Lecture ${l.n}, ${l.title}: ${pages.join(', ')}`);
    }
  }
  return new Response(lines.join('\n') + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};

import { getCollection } from 'astro:content';
import { COURSES, courseSlug } from './courses';

/** Content entry ids are "<CODE>/<Folder>/<file>", so the first segment is the course code. */
const courseOf = (e: { id: string }) => e.id.split('/')[0];

/** Every course with each lecture's content attached (undefined where it doesn't exist yet). */
export async function courseStatus() {
  const [notes, problems, quizzes, faq] = await Promise.all([
    getCollection('notes'),
    getCollection('problemSolving'),
    getCollection('quizzes'),
    getCollection('faq'),
  ]);
  return COURSES.map((c) => {
    const slug = courseSlug(c);
    const course = { code: c.code, title: c.title, description: c.description, lang: c.lang, slug, href: `/${slug}/` };
    const mine = <T extends { id: string; data: { lecture: number } }>(list: T[], n: number) =>
      list.find((e) => courseOf(e) === c.code && e.data.lecture === n);
    const lectures = c.lectures.map((l) => ({
      ...l,
      course,
      href: `/${slug}/lectures/${l.n}/`,
      note: mine(notes, l.n),
      problems: mine(problems, l.n),
      quiz: mine(quizzes, l.n),
      faq: mine(faq, l.n),
    }));
    return { ...course, lectures };
  });
}

export type CourseStatus = Awaited<ReturnType<typeof courseStatus>>[number];
export type LectureStatus = CourseStatus['lectures'][number];

/** Static paths for /[course]/lectures/[n]/..., optionally only lectures that have some content. */
export async function lecturePaths(has?: (l: LectureStatus) => unknown) {
  const courses = await courseStatus();
  return courses.flatMap((c) =>
    c.lectures
      .filter((l) => !has || has(l))
      .map((lecture) => ({ params: { course: c.slug, n: String(lecture.n) }, props: { lecture } })),
  );
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** True if a rendered Markdown entry contains a Mermaid diagram block. */
export function hasMermaid(entry?: { body?: string; rendered?: { html?: string } }): boolean {
  if (!entry) return false;
  if (entry.rendered?.html) return entry.rendered.html.includes('<pre class="mermaid">');
  return /^\s*(?:>\s*)*`{3,}mermaid\b/m.test(entry.body ?? '');
}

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

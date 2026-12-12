import { getCollection } from 'astro:content';
import { COURSES, courseSlug } from './courses';

/** Content entry ids are "<CODE>/<Folder>/<file>", so the first segment is the course code. */
const courseOf = (e: { id: string }) => e.id.split('/')[0];

/** Every course with each lecture's content attached (undefined where it doesn't exist yet). */
export async function courseStatus() {
  const [notes, problems, notesAr, problemsAr, quizzes, faq] = await Promise.all([
    getCollection('notes'),
    getCollection('problemSolving'),
    getCollection('notesAr'),
    getCollection('problemSolvingAr'),
    getCollection('quizzes'),
    getCollection('faq'),
  ]);
  return COURSES.map((c) => {
    const slug = courseSlug(c);
    const course = { code: c.code, title: c.title, description: c.description, lang: c.lang, slug, href: `/${slug}/` };
    const mine = <T extends { id: string; data: { lecture: number } }>(list: T[], n: number) =>
      list.find((e) => courseOf(e) === c.code && e.data.lecture === n);
    const lectures = c.lectures.map((l) => {
      const note = mine(notes, l.n);
      const problemsEn = mine(problems, l.n);
      const faqEntry = mine(faq, l.n);
      return {
        ...l,
        course,
        href: `/${slug}/lectures/${l.n}/`,
        note,
        problems: problemsEn,
        quiz: mine(quizzes, l.n),
        faq: faqEntry,
        // Arabic versions, only where the English page exists too.
        noteAr: note && mine(notesAr, l.n),
        problemsAr: problemsEn && mine(problemsAr, l.n),
        faqAr: hasArabicFaq(faqEntry?.data.items),
      };
    });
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

/** The URLs of every Arabic page these lectures have, for rewriting links to the reader's language. */
export function arabicPathsOf(
  lectures: { href: string; noteAr?: unknown; problemsAr?: unknown; faqAr?: boolean }[],
): string[] {
  return lectures.flatMap((l) => [
    ...(l.noteAr ? [`${l.href}ar/`] : []),
    ...(l.problemsAr ? [`${l.href}problem-solving/ar/`] : []),
    ...(l.faqAr ? [`${l.href}faq/ar/`] : []),
  ]);
}

let arabicPathsCache: Promise<string[]> | undefined;

/**
 * Every Arabic page on the site. Base.astro asks on every page, so a build computes it once; dev
 * recomputes so new Arabic files show up without a restart.
 */
export function arabicPaths(): Promise<string[]> {
  const compute = async () => arabicPathsOf((await courseStatus()).flatMap((c) => c.lectures));
  return import.meta.env.PROD ? (arabicPathsCache ??= compute()) : compute();
}

/** The FAQ has an Arabic page when it has items and every item has both `q_ar` and `a_ar`. */
export function hasArabicFaq(items?: { q_ar?: string; a_ar?: string }[]): boolean {
  return !!items?.length && items.every((i) => !!i.q_ar?.trim() && !!i.a_ar?.trim());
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

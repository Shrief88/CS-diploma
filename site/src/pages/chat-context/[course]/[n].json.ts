import type { APIRoute } from 'astro';
import { render, type CollectionEntry } from 'astro:content';
import { lecturePaths, type LectureStatus } from '../../../lib/lectures';
import { chunkMarkdown, faqItemsToChunks, type ChatChunk, type LectureChatContext } from '../../../lib/chat-context';

// The AI study assistant's lecture context (src/components/ChatDrawer.astro fetches it when the chat
// opens): the lecture's Notes, Problem solving page and FAQ, in English and Egyptian Arabic where they
// exist, split into chunks that carry the built page's #slug anchors. Never the quiz, slides or sheets.
export function getStaticPaths() {
  return lecturePaths((l) => l.note || l.problems || l.faq);
}

type Md = CollectionEntry<'notes' | 'notesAr' | 'problemSolving' | 'problemSolvingAr'>;

async function pageChunks(entry: Md | undefined, opts: Parameters<typeof chunkMarkdown>[1]): Promise<ChatChunk[]> {
  if (!entry?.body) return [];
  const { headings } = await render(entry);
  return chunkMarkdown(entry.body, { ...opts, headings });
}

export const GET: APIRoute = async ({ props }) => {
  const { lecture: l } = props as { lecture: LectureStatus };
  const notes = `${l.href}`;
  const problems = `${l.href}problem-solving/`;
  const faq = `${l.href}faq/`;
  const parts = await Promise.all([
    pageChunks(l.note, { tab: 'notes', lang: 'en', href: notes }),
    pageChunks(l.noteAr, { tab: 'notes', lang: 'ar', href: `${notes}ar/` }),
    pageChunks(l.problems, { tab: 'problems', lang: 'en', href: problems }),
    pageChunks(l.problemsAr, { tab: 'problems', lang: 'ar', href: `${problems}ar/` }),
  ]);
  const items = l.faq?.data.items ?? [];
  parts.push(faqItemsToChunks(items, { lang: 'en', href: faq, codeLang: String(l.course.lang) }));
  if (l.faqAr) {
    const ar = items.map((i) => ({ ...i, q: i.q_ar!, a: i.a_ar! }));
    parts.push(faqItemsToChunks(ar, { lang: 'ar', href: `${faq}ar/`, codeLang: String(l.course.lang) }));
  }
  // Ids are per tab and language; make them unique across the lecture.
  const chunks = parts.flat().map((c, i) => ({ ...c, id: `${c.tab}-${c.lang}-${i}` }));
  const ctx: LectureChatContext = {
    course: l.course.code,
    courseTitle: l.course.title,
    lecture: l.n,
    title: l.title,
    codeLang: String(l.course.lang),
    chunks,
  };
  return new Response(JSON.stringify(ctx), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};

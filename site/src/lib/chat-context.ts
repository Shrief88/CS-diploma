/**
 * Lecture context for the AI study assistant: turns a lecture's Notes, Problem solving page and FAQ into
 * small, searchable chunks at build time (src/pages/chat-context/[course]/[n].json.ts), and picks the
 * chunks that answer a question in the browser (src/components/ChatDrawer.astro).
 *
 * Pure functions only (no DOM, no Astro imports), so the browser bundle and Vitest both use them as is.
 * Quizzes, slide PDFs and practice sheets never go in here.
 */

export type ChatTab = 'notes' | 'problems' | 'faq';
export type ChatLang = 'en' | 'ar';

export interface ChatChunk {
  /** Unique within the lecture: `<tab>-<lang>-<index>`. */
  id: string;
  tab: ChatTab;
  lang: ChatLang;
  /** The `## ` section title (or FAQ topic) the chunk belongs to. */
  heading: string;
  /** The `### ` subsection the chunk starts in, when a long section was split. */
  subheading?: string;
  /** The rendered page's id for the section heading (`render(entry).headings`), so links and the reader's position line up. */
  slug?: string;
  /** Page URL, plus `#slug` when the chunk has one. */
  href: string;
  /** Cleaned Markdown: code fences kept, diagrams and comments dropped. */
  text: string;
}

export interface LectureChatContext {
  /** Course code, e.g. "CS505". */
  course: string;
  courseTitle: string;
  lecture: number;
  title: string;
  /** Code language for fenced blocks in answers (the course's Shiki `lang`). */
  codeLang: string;
  chunks: ChatChunk[];
}

export interface HeadingInfo {
  depth: number;
  slug: string;
  text: string;
}

// ---------------------------------------------------------------------------------------------------
// Cleaning

const FENCE = /^\s{0,3}(`{3,}|~{3,})(.*)$/;

const CALLOUT_LABELS: Record<string, string> = {
  note: 'Note',
  info: 'Info',
  tip: 'Tip',
  hint: 'Tip',
  important: 'Important',
  summary: 'Summary',
  abstract: 'Summary',
  tldr: 'Summary',
  success: 'Success',
  check: 'Success',
  done: 'Success',
  question: 'Question',
  help: 'Question',
  faq: 'Question',
  warning: 'Warning',
  caution: 'Warning',
  attention: 'Warning',
  danger: 'Danger',
  error: 'Danger',
  bug: 'Bug',
  failure: 'Failure',
  fail: 'Failure',
  missing: 'Failure',
  example: 'Example',
  quote: 'Quote',
  cite: 'Quote',
  todo: 'To do',
};

/** Splits Markdown into alternating prose and fenced-code segments, so prose rules never touch code. */
function segments(md: string): { code: boolean; lines: string[]; info?: string }[] {
  const out: { code: boolean; lines: string[]; info?: string }[] = [];
  let cur: { code: boolean; lines: string[]; info?: string } = { code: false, lines: [] };
  let fence: string | null = null;
  for (const line of md.split('\n')) {
    const m = line.match(FENCE);
    if (fence === null && m) {
      if (cur.lines.length) out.push(cur);
      fence = m[1];
      cur = { code: true, lines: [line], info: m[2].trim() };
    } else if (fence !== null && m && m[1][0] === fence[0] && m[1].length >= fence.length && !m[2].trim()) {
      cur.lines.push(line);
      out.push(cur);
      fence = null;
      cur = { code: false, lines: [] };
    } else {
      cur.lines.push(line);
    }
  }
  if (cur.lines.length) out.push(cur);
  return out;
}

const flattenWikilinks = (s: string) =>
  s.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, target: string, label?: string) => (label ?? target).trim());

/**
 * Markdown as the assistant should read it: HTML comments stripped, Mermaid blocks replaced with
 * `[Diagram]`, Obsidian callout headers unwrapped (`> [!tip] Title` -> `> Tip: Title`), wikilinks
 * flattened to their label, and horizontal rules dropped. Code fences are kept exactly.
 */
export function cleanMarkdownForChat(raw: string): string {
  const md = raw.replace(/\r\n?/g, '\n');
  const out: string[] = [];
  for (const seg of segments(md)) {
    if (seg.code) {
      if (/^mermaid\b/i.test(seg.info ?? '')) out.push('[Diagram]');
      else out.push(seg.lines.join('\n'));
      continue;
    }
    let text = seg.lines.join('\n').replace(/<!--[\s\S]*?-->/g, '');
    text = text.replace(
      /^(\s*(?:>\s*)+)\[!([\w-]+)\][+-]?[ \t]*(.*)$/gm,
      (_, quote: string, type: string, title: string) => {
        const label = CALLOUT_LABELS[type.toLowerCase()] ?? type[0].toUpperCase() + type.slice(1).toLowerCase();
        return `${quote}${title.trim() ? `${label}: ${title.trim()}` : `${label}:`}`;
      },
    );
    text = flattenWikilinks(text);
    text = text.replace(/^\s{0,3}([-*_])(\s*\1){2,}\s*$/gm, '');
    out.push(text);
  }
  return out
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// ---------------------------------------------------------------------------------------------------
// Chunking

export interface ChunkOptions {
  tab: ChatTab;
  lang: ChatLang;
  /** The page URL (`/cs505/lectures/1/`); chunk hrefs add `#slug`. */
  href: string;
  /** `render(entry).headings`, so slugs match the built HTML exactly. */
  headings?: HeadingInfo[];
  /** Title for the text before the first `## ` heading. */
  introHeading?: string;
  /** Sections longer than this are split at `### ` or paragraph boundaries. */
  maxChars?: number;
}

const HEADING = /^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/;

/** Plain heading text: Markdown markers and wikilinks dropped. */
const plainHeading = (s: string) =>
  flattenWikilinks(s)
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[`*_]/g, '')
    .trim();

/** A slug like github-slugger's, used only when a heading isn't in `headings`. */
export function slugify(s: string): string {
  return plainHeading(s)
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-');
}

interface Block {
  text: string;
  /** Set on a `### ` heading block. */
  sub?: string;
}

/** Paragraph-sized blocks (fences kept whole), with `### ` headings marked. */
function blocksOf(md: string): Block[] {
  const blocks: Block[] = [];
  let cur: string[] = [];
  const flush = () => {
    const t = cur.join('\n').trim();
    if (t) blocks.push({ text: t });
    cur = [];
  };
  for (const seg of segments(md)) {
    if (seg.code) {
      cur.push(...seg.lines);
      continue;
    }
    for (const line of seg.lines) {
      const h = line.match(HEADING);
      if (h && h[1].length === 3) {
        flush();
        blocks.push({ text: line.trim(), sub: plainHeading(h[2]) });
      } else if (!line.trim()) flush();
      else cur.push(line);
    }
  }
  flush();
  return blocks;
}

/** Splits one section into pieces of at most `max` chars, preferring `### ` boundaries, never inside code. */
function splitSection(md: string, max: number): { text: string; sub?: string }[] {
  if (md.length <= max) return [{ text: md }];
  const pieces: { text: string; sub?: string }[] = [];
  let cur: string[] = [];
  let size = 0;
  let sub: string | undefined;
  let curSub: string | undefined;
  const flush = () => {
    if (cur.length) pieces.push({ text: cur.join('\n\n'), sub: curSub });
    cur = [];
    size = 0;
    curSub = sub;
  };
  for (const b of blocksOf(md)) {
    if (b.sub !== undefined) {
      sub = b.sub;
      // A new subsection starts a new piece unless the current one is still small.
      if (size > max / 3) flush();
      else if (!cur.length) curSub = sub;
    } else if (size && size + b.text.length + 2 > max) {
      flush();
    }
    if (!cur.length) curSub = sub;
    cur.push(b.text);
    size += b.text.length + 2;
  }
  flush();
  return pieces;
}

/**
 * Splits a Markdown page into chunks at its `## ` headings (never at a `## ` inside a code fence). Each
 * heading takes the slug of the matching entry in `headings` (in order, same depth), so `#slug` links
 * and the reader's current section line up with the built page. Sections over `maxChars` (default 2,200)
 * are split at `### ` subheadings or paragraphs; a code block is never cut. Text is cleaned with
 * `cleanMarkdownForChat`.
 */
export function chunkMarkdown(body: string, opts: ChunkOptions): ChatChunk[] {
  const max = opts.maxChars ?? 2200;
  const headings = opts.headings ?? [];
  let hi = 0;
  /** The next unused heading of this depth (in document order), or undefined. */
  const take = (depth: number): HeadingInfo | undefined => {
    for (let i = hi; i < headings.length; i++) {
      if (headings[i].depth === depth) {
        hi = i + 1;
        return headings[i];
      }
    }
    return undefined;
  };

  type Section = { heading: string; slug?: string; lines: string[] };
  const intro: Section = { heading: opts.introHeading ?? 'Overview', lines: [] };
  const sections: Section[] = [intro];
  let cur = intro;
  for (const seg of segments(body.replace(/\r\n?/g, '\n'))) {
    if (seg.code) {
      cur.lines.push(...seg.lines);
      continue;
    }
    for (const line of seg.lines) {
      const h = line.match(HEADING);
      if (!h) {
        cur.lines.push(line);
        continue;
      }
      const depth = h[1].length;
      const info = depth <= 2 ? take(depth) : undefined;
      if (depth === 1) {
        // The page title: names the intro and gives it the h1's id.
        if (!intro.slug) {
          intro.slug = info?.slug ?? slugify(h[2]);
          if (!opts.introHeading) intro.heading = info?.text ?? plainHeading(h[2]);
        }
      } else if (depth === 2) {
        cur = { heading: info?.text ?? plainHeading(h[2]), slug: info?.slug ?? slugify(h[2]), lines: [] };
        sections.push(cur);
      } else {
        cur.lines.push(line);
      }
    }
  }

  const chunks: ChatChunk[] = [];
  for (const s of sections) {
    const text = cleanMarkdownForChat(s.lines.join('\n'));
    if (!text) continue;
    for (const piece of splitSection(text, max)) {
      chunks.push({
        id: `${opts.tab}-${opts.lang}-${chunks.length}`,
        tab: opts.tab,
        lang: opts.lang,
        heading: s.heading,
        ...(piece.sub ? { subheading: piece.sub } : {}),
        ...(s.slug ? { slug: s.slug } : {}),
        href: s.slug ? `${opts.href}#${s.slug}` : opts.href,
        text: piece.text,
      });
    }
  }
  return chunks;
}

export interface FaqItemForChat {
  topic: string;
  q: string;
  a: string;
  code?: string;
  codeLang?: string;
}

/** Groups FAQ questions and answers by topic, in chunks of at most `maxChars` (default 2,000). */
export function faqItemsToChunks(
  items: FaqItemForChat[],
  opts: { lang: ChatLang; href: string; codeLang?: string; maxChars?: number },
): ChatChunk[] {
  const max = opts.maxChars ?? 2000;
  const byTopic = new Map<string, string[]>();
  for (const i of items) {
    const code = i.code ? `\n\`\`\`${i.codeLang ?? opts.codeLang ?? ''}\n${i.code.replace(/\n+$/, '')}\n\`\`\`` : '';
    const entry = `Q: ${i.q.trim()}\nA: ${i.a.trim()}${code}`;
    byTopic.set(i.topic, [...(byTopic.get(i.topic) ?? []), entry]);
  }
  const chunks: ChatChunk[] = [];
  for (const [topic, entries] of byTopic) {
    let cur: string[] = [];
    let size = 0;
    const flush = () => {
      if (!cur.length) return;
      chunks.push({
        id: `faq-${opts.lang}-${chunks.length}`,
        tab: 'faq',
        lang: opts.lang,
        heading: topic,
        href: opts.href,
        text: cur.join('\n\n'),
      });
      cur = [];
      size = 0;
    };
    for (const e of entries) {
      if (size && size + e.length + 2 > max) flush();
      cur.push(e);
      size += e.length + 2;
    }
    flush();
  }
  return chunks;
}

// ---------------------------------------------------------------------------------------------------
// Search

const STOPWORDS = new Set(
  (
    'a an and are as at be but by can do does for from how i if in into is it its me my of on or so that the ' +
    'their then there these this to was what when where which while who why will with you your explain show give ' +
    'tell example simply please about between difference ' +
    // Egyptian Arabic and MSA function words (already normalized: ة->ه, ى->ي, أ/إ/آ->ا).
    'في من علي الي عن مع ده دي دا دول ايه ازاي ليه هو هي انا انت احنا ان او ولا لو يعني اللي الي بس كده كمان ' +
    'ال وال بال فال كال لل ممكن عايز عاوز اشرح اشرحلي اديني ادي مثال الجزء جزء هنا فيه بتاع بتاعه بتاعت ما لا هل كل'
  ).split(/\s+/),
);

/**
 * Lowercased search text with Arabic folded: diacritics and tatweel removed, أ/إ/آ/ٱ -> ا, ة -> ه, ى -> ي.
 */
export function normalizeForSearch(s: string): string {
  return s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[ؐ-ًؚ-ٰٟۖ-ۭـ]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي');
}

const ARABIC = /[؀-ۿ]/;

/** Search terms: normalized words, stopwords dropped, leading ال removed from longer Arabic words, English plurals folded. */
export function tokenizeForSearch(s: string): string[] {
  const out: string[] = [];
  for (let w of normalizeForSearch(s).match(/[\p{L}\p{N}_]+/gu) ?? []) {
    if (ARABIC.test(w)) {
      // و/ب/ف/ك/ل + ال ("والـ", "بالـ") and plain ال, only when a real word stays behind.
      w = w.replace(/^(?:[وبفكل]?ال)(?=.{3,})/u, '');
    } else if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) {
      w = w.endsWith('ies') && w.length > 4 ? `${w.slice(0, -3)}y` : w.slice(0, -1);
    }
    if (w.length < 2 || STOPWORDS.has(w)) continue;
    out.push(w);
  }
  return out;
}

export interface SelectOptions {
  /** The page's language: chunks in it are used where the tab has them, English otherwise. */
  lang?: ChatLang;
  /** The section the reader is on (the active "On this page" link); pinned first. */
  activeSlug?: string;
  /** The page the reader is on; its chunks get a small boost. */
  activeTab?: ChatTab;
  /** Total characters of chunk text to return (default 7,500, about 2,000-2,500 tokens). */
  maxChars?: number;
}

/** Chunks in the page's language, falling back to English for a tab that has no translation. */
function pool(ctx: LectureChatContext, lang: ChatLang): ChatChunk[] {
  const tabs = new Set(ctx.chunks.filter((c) => c.lang === lang).map((c) => c.tab));
  return ctx.chunks.filter((c) => (tabs.has(c.tab) ? c.lang === lang : c.lang === 'en'));
}

/**
 * The chunks to send with a question: the reader's current section first (so "explain this section"
 * works), then the best IDF-weighted term matches (heading matches count 3x, the current tab gets a
 * small boost), within `maxChars`. With no section and no match, the start of the current page.
 */
export function selectContextChunks(ctx: LectureChatContext, query: string, opts: SelectOptions = {}): ChatChunk[] {
  const max = opts.maxChars ?? 7500;
  const chunks = pool(ctx, opts.lang ?? 'en');
  const picked: ChatChunk[] = [];
  let used = 0;
  const add = (c: ChatChunk, allowTrim = false) => {
    if (picked.some((p) => p.id === c.id)) return;
    const room = max - used;
    if (c.text.length <= room) {
      picked.push(c);
      used += c.text.length;
    } else if (allowTrim && room > 400) {
      picked.push({ ...c, text: `${c.text.slice(0, room - 1).trimEnd()}…` });
      used = max;
    }
  };

  // 1. The section the reader is looking at, capped at about half the budget so matches still fit.
  if (opts.activeSlug) {
    const tab = opts.activeTab;
    const here = chunks.filter((c) => c.slug === opts.activeSlug && (!tab || c.tab === tab));
    let pinned = 0;
    for (const c of here) {
      if (pinned && pinned + c.text.length > max / 2) break;
      add(c, true);
      pinned += c.text.length;
    }
  }

  // 2. IDF-weighted matches. If the reader asks in the other language (e.g. Arabic on an English page)
  // and nothing matches in the page's language, search the opposite language's chunks too.
  const terms = [...new Set(tokenizeForSearch(query))];
  const scorePool = (candidates: ChatChunk[]) => {
    const docs = candidates.map((c) => ({
      c,
      body: tokenizeForSearch(c.text),
      head: new Set(tokenizeForSearch(`${c.heading} ${c.subheading ?? ''}`)),
    }));
    const counts = docs.map((d) => {
      const m = new Map<string, number>();
      for (const t of d.body) m.set(t, (m.get(t) ?? 0) + 1);
      return m;
    });
    const n = docs.length;
    const idf = new Map(
      terms.map((t) => {
        const df = docs.filter((d, i) => counts[i].has(t) || d.head.has(t)).length;
        return [t, df ? Math.log(1 + n / df) : 0];
      }),
    );
    return docs
      .map((d, i) => {
        let score = 0;
        for (const t of terms) {
          const w = idf.get(t) ?? 0;
          const tf = counts[i].get(t) ?? 0;
          if (tf) score += w * (1 + Math.log(tf));
          if (d.head.has(t)) score += 3 * w;
        }
        // Long chunks match more words by size alone; damp that a little.
        score /= 1 + Math.log(1 + d.c.text.length / 2000) / 2;
        if (score && opts.activeTab && d.c.tab === opts.activeTab) score *= 1.15;
        return { c: d.c, score };
      })
      .filter((s) => s.score > 0)
      .sort((a, b) => b.score - a.score);
  };
  if (terms.length) {
    let scored = scorePool(chunks);
    if (!scored.length) {
      const otherLang: ChatLang = (opts.lang ?? 'en') === 'ar' ? 'en' : 'ar';
      const other = ctx.chunks.filter((c) => c.lang === otherLang);
      if (other.length) scored = scorePool(other);
    }
    for (const s of scored) {
      if (max - used < 200) break;
      add(s.c);
    }
  }

  // 3. Nothing to go on: the start of the page the reader is on.
  if (!picked.length) {
    const start = chunks.filter((c) => !opts.activeTab || c.tab === opts.activeTab);
    for (const c of start.length ? start : chunks) {
      if (used && used + c.text.length > max) break;
      add(c, true);
    }
  }
  return picked;
}

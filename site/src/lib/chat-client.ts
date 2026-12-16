/**
 * Browser-side helpers for the AI study assistant (src/components/ChatDrawer.astro): Markdown rendering
 * of answers, text direction, SSE parsing and the copyable fallback prompt. Pure functions (no DOM), so
 * they're unit tested; the component keeps only the DOM wiring.
 */

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

/** A link target the answer may use: an in-page `#anchor` or a same-site path, nothing else. */
export function safeHref(href: string): string | null {
  const h = href.trim();
  if (/^#[^\s"'<>]*$/.test(h)) return h;
  if (/^\/(?!\/)[^\s"'<>\\]*$/.test(h)) return h;
  return null;
}

/** `code`, **bold**, *italic* and safe [links](#slug) inside one line of escaped-on-output text. */
function inline(src: string): string {
  return src
    .split(/(`[^`\n]+`)/g)
    .map((part) => {
      if (part.length > 2 && part.startsWith('`') && part.endsWith('`'))
        return `<code dir="ltr">${esc(part.slice(1, -1))}</code>`;
      let out = '';
      let last = 0;
      for (const m of part.matchAll(/\[([^\]\n]+)\]\(([^)\s]+)\)/g)) {
        out += emphasis(esc(part.slice(last, m.index)));
        const href = safeHref(m[2]);
        out += href ? `<a href="${esc(href)}">${emphasis(esc(m[1]))}</a>` : emphasis(esc(m[1]));
        last = m.index! + m[0].length;
      }
      return out + emphasis(esc(part.slice(last)));
    })
    .join('');
}

const emphasis = (s: string) =>
  s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*\w])\*(?!\s)([^*\n]+?)\*(?!\w)/g, '$1<em>$2</em>');

/**
 * Renders an answer's Markdown to HTML, escaping everything else: fenced code blocks (always
 * `dir="ltr"`, also while a block is still streaming), inline code, **bold**, *italic*, bullet and
 * numbered lists, headings as bold lines, and links only to `#anchors` or same-site paths.
 */
export function renderChatMarkdown(md: string): string {
  const lines = md.replace(/\r\n?/g, '\n').split('\n');
  const html: string[] = [];
  let para: string[] = [];
  let list: { tag: 'ul' | 'ol'; items: string[] } | null = null;
  const flushPara = () => {
    if (para.length) html.push(`<p>${para.map(inline).join('<br>')}</p>`);
    para = [];
  };
  const flushList = () => {
    if (list) html.push(`<${list.tag}>${list.items.map((i) => `<li>${inline(i)}</li>`).join('')}</${list.tag}>`);
    list = null;
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fence = line.match(/^\s*(`{3,}|~{3,})\s*([\w+#.-]*)/);
    if (fence) {
      flushPara();
      flushList();
      const code: string[] = [];
      i++;
      while (i < lines.length && !new RegExp(`^\\s*${fence[1][0]}{${fence[1].length},}\\s*$`).test(lines[i]))
        code.push(lines[i++]);
      const lang = fence[2] ? ` data-lang="${esc(fence[2])}"` : '';
      html.push(`<pre dir="ltr"${lang}><code>${esc(code.join('\n'))}</code></pre>`);
      continue;
    }
    if (!line.trim()) {
      flushPara();
      flushList();
      continue;
    }
    const heading = line.match(/^\s{0,3}#{1,6}\s+(.*?)\s*#*$/);
    if (heading) {
      flushPara();
      flushList();
      html.push(`<p><strong>${inline(heading[1])}</strong></p>`);
      continue;
    }
    const bullet = line.match(/^\s{0,3}[-*+]\s+(.*)$/);
    const numbered = line.match(/^\s{0,3}\d{1,3}[.)]\s+(.*)$/);
    const item = bullet ?? numbered;
    if (item) {
      flushPara();
      const tag = bullet ? 'ul' : 'ol';
      if (list && list.tag !== tag) flushList();
      list ??= { tag, items: [] };
      list.items.push(item[1]);
      continue;
    }
    if (list && /^\s{2,}\S/.test(line)) {
      // A wrapped list item.
      list.items[list.items.length - 1] += ` ${line.trim()}`;
      continue;
    }
    flushList();
    para.push(line.trim());
  }
  flushPara();
  flushList();
  return html.join('');
}

/** `'rtl'` when Arabic letters make up at least 30% of the letters outside code, else `'ltr'`. */
export function detectTextDir(text: string): 'rtl' | 'ltr' {
  const prose = text.replace(/(`{3,}|~{3,})[\s\S]*?(\1|$)/g, ' ').replace(/`[^`\n]*`/g, ' ');
  const arabic = (prose.match(/[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/g) ?? []).length;
  const latin = (prose.match(/[A-Za-z]/g) ?? []).length;
  return arabic && arabic >= 0.3 * (arabic + latin) ? 'rtl' : 'ltr';
}

export interface SseEvent {
  event: string;
  /** Parsed JSON, or the raw string when it isn't JSON. */
  data: unknown;
}

/**
 * Parses the complete events in an SSE buffer and returns them with the unfinished rest, to prepend
 * to the next network chunk. Events without `event:` are `message`; comment lines are ignored.
 */
export function parseSseChunk(buffer: string): { events: SseEvent[]; rest: string } {
  const parts = buffer.split(/\r?\n\r?\n/);
  const rest = parts.pop() ?? '';
  const events: SseEvent[] = [];
  for (const part of parts) {
    let event = 'message';
    const data: string[] = [];
    for (const line of part.split(/\r?\n/)) {
      if (line.startsWith(':')) continue;
      const i = line.indexOf(':');
      const field = i < 0 ? line : line.slice(0, i);
      const value = i < 0 ? '' : line.slice(i + 1).replace(/^ /, '');
      if (field === 'event') event = value;
      else if (field === 'data') data.push(value);
    }
    if (!data.length) continue;
    const raw = data.join('\n');
    let parsed: unknown = raw;
    try {
      parsed = JSON.parse(raw);
    } catch {
      /* keep the raw string */
    }
    events.push({ event, data: parsed });
  }
  return { events, rest };
}

export interface FallbackPromptInput {
  course: string;
  courseTitle?: string;
  lecture: number;
  title: string;
  question: string;
  excerpts: { heading: string; text: string }[];
  history?: { role: 'user' | 'assistant'; content: string }[];
  lang?: 'en' | 'ar';
  /** Cap on excerpt text, so the prompt stays pasteable (default 8,000 chars). */
  maxChars?: number;
}

/** A self-contained prompt to paste into ChatGPT or Gemini when the free providers are exhausted. */
export function buildExternalFallbackPrompt(i: FallbackPromptInput): string {
  const max = i.maxChars ?? 8000;
  const course = i.courseTitle ? `${i.course} (${i.courseTitle})` : i.course;
  const lines = [
    `I'm studying ${course}, Lecture ${i.lecture}: ${i.title}. Answer my question using the lecture notes below.`,
    i.lang === 'ar'
      ? 'Reply in Egyptian Arabic, keeping code and technical terms in English.'
      : "Say so if the notes don't cover it.",
    '',
  ];
  const turns = (i.history ?? []).slice(-4);
  if (turns.length) {
    lines.push('Our conversation so far:');
    for (const t of turns) lines.push(`${t.role === 'user' ? 'Me' : 'Tutor'}: ${t.content}`);
    lines.push('');
  }
  lines.push(`My question: ${i.question.trim()}`, '', 'Lecture notes:');
  let used = 0;
  for (const e of i.excerpts) {
    if (used >= max) break;
    const text = e.text.slice(0, max - used);
    used += text.length;
    lines.push('', `## ${e.heading}`, '', text);
  }
  return lines.join('\n').trim() + '\n';
}

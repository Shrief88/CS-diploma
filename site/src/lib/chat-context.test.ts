import { describe, expect, it } from 'vitest';
import {
  chunkMarkdown,
  cleanMarkdownForChat,
  faqItemsToChunks,
  normalizeForSearch,
  selectContextChunks,
  tokenizeForSearch,
  type ChatChunk,
  type LectureChatContext,
} from './chat-context';

describe('cleanMarkdownForChat', () => {
  it('drops comments, replaces Mermaid, unwraps callouts and flattens wikilinks', () => {
    const md = [
      '<!-- check-code: skip -->',
      '> [!tip] Two boxes and an arrow',
      '> Draw every pointer.',
      '',
      '> [!warning]- Folded',
      '> careful',
      '',
      'See [[Lecture 2 - Elementary Data Structures]] and [[Lecture 1 - Problem Solving|the problems]].',
      '',
      '---',
      '',
      '```mermaid',
      'flowchart LR',
      '  a --> b',
      '```',
    ].join('\n');
    const out = cleanMarkdownForChat(md);
    expect(out).not.toContain('<!--');
    expect(out).not.toContain('flowchart');
    expect(out).toContain('[Diagram]');
    expect(out).toContain('> Tip: Two boxes and an arrow');
    expect(out).toContain('> Warning: Folded');
    expect(out).toContain('See Lecture 2 - Elementary Data Structures and the problems.');
    expect(out).not.toMatch(/^---$/m);
  });

  it('keeps code blocks exactly, even when they look like Markdown', () => {
    const code = '```cpp\n// [[not a link]]\n<!-- kept -->\n> [!tip] kept\nint* p = &x;\n```';
    expect(cleanMarkdownForChat(`Intro\n\n${code}\n`)).toBe(`Intro\n\n${code}`);
  });
});

describe('chunkMarkdown', () => {
  const body = [
    '# Lecture 1: Pointers',
    '',
    'Intro text.',
    '',
    '## 1. Values',
    '',
    'Values text.',
    '',
    '```cpp',
    '## not a heading',
    '```',
    '',
    '## 2. `p` and `*p`',
    '',
    '### Sub',
    '',
    'More.',
  ].join('\n');
  const headings = [
    { depth: 1, slug: 'lecture-1-pointers', text: 'Lecture 1: Pointers' },
    { depth: 2, slug: '1-values', text: '1. Values' },
    { depth: 2, slug: '2-p-and-p', text: '2. p and *p' },
    { depth: 3, slug: 'sub', text: 'Sub' },
  ];

  it('splits on ## headings (not inside code) with the rendered slugs', () => {
    const chunks = chunkMarkdown(body, { tab: 'notes', lang: 'en', href: '/cs505/lectures/1/', headings });
    expect(chunks.map((c) => [c.heading, c.slug, c.href])).toEqual([
      ['Lecture 1: Pointers', 'lecture-1-pointers', '/cs505/lectures/1/#lecture-1-pointers'],
      ['1. Values', '1-values', '/cs505/lectures/1/#1-values'],
      ['2. p and *p', '2-p-and-p', '/cs505/lectures/1/#2-p-and-p'],
    ]);
    expect(chunks[1].text).toContain('## not a heading');
    expect(chunks[2].text).toContain('### Sub');
    expect(new Set(chunks.map((c) => c.id)).size).toBe(chunks.length);
  });

  it('keeps Arabic slugs from the headings', () => {
    const chunks = chunkMarkdown('## 1. القيم\n\nنص', {
      tab: 'notes',
      lang: 'ar',
      href: '/cs505/lectures/1/ar/',
      headings: [{ depth: 2, slug: '1-القيم', text: '1. القيم' }],
    });
    expect(chunks[0].href).toBe('/cs505/lectures/1/ar/#1-القيم');
    expect(chunks[0].lang).toBe('ar');
  });

  it('keeps ## slugs aligned even when ### headings differ from rendered headings', () => {
    const md = ['## First', '', '### Extra sub', '', 'Body 1.', '', '## Second', '', 'Body 2.'].join('\n');
    const chunks = chunkMarkdown(md, {
      tab: 'notes',
      lang: 'en',
      href: '/x/',
      headings: [
        { depth: 2, slug: 'first', text: 'First' },
        { depth: 2, slug: 'second', text: 'Second' },
        { depth: 3, slug: 'later-sub', text: 'Later sub' },
      ],
    });
    expect(chunks.map((c) => c.slug)).toEqual(['first', 'second']);
  });

  it('splits long sections at ### or paragraphs, never inside a code block', () => {
    const para = (n: number) => `Paragraph ${n} ${'word '.repeat(60)}`;
    const code = '```cpp\n' + Array.from({ length: 30 }, (_, i) => `int v${i} = ${i};`).join('\n') + '\n```';
    const long = [
      '## Big',
      '',
      para(1),
      '',
      para(2),
      '',
      '### Part A',
      '',
      para(3),
      '',
      code,
      '',
      '### Part B',
      '',
      para(4),
      '',
      para(5),
    ].join('\n');
    const chunks = chunkMarkdown(long, { tab: 'notes', lang: 'en', href: '/x/', maxChars: 700 });
    expect(chunks.length).toBeGreaterThan(2);
    for (const c of chunks) {
      expect(c.heading).toBe('Big');
      expect((c.text.match(/```/g) ?? []).length % 2).toBe(0);
    }
    expect(chunks.some((c) => c.subheading === 'Part B')).toBe(true);
    expect(chunks.map((c) => c.text).join('\n\n')).toContain(code);
  });
});

describe('faqItemsToChunks', () => {
  it('groups by topic, with code, under the size cap', () => {
    const items = [
      { topic: 'Basics', q: 'Q1?', a: 'A1.', code: 'int* p;' },
      { topic: 'Arrays', q: 'Q2?', a: 'A2.' },
      { topic: 'Basics', q: 'Q3?', a: 'x'.repeat(150) },
    ];
    const chunks = faqItemsToChunks(items, { lang: 'en', href: '/cs505/lectures/1/faq/', codeLang: 'cpp' });
    expect(chunks.map((c) => c.heading)).toEqual(['Basics', 'Arrays']);
    expect(chunks[0].text).toContain('Q: Q1?\nA: A1.\n```cpp\nint* p;\n```');
    expect(chunks[0].text).toContain('Q: Q3?');
    expect(chunks.every((c) => c.tab === 'faq' && c.href === '/cs505/lectures/1/faq/')).toBe(true);
    const small = faqItemsToChunks(items, { lang: 'en', href: '/f/', maxChars: 100 });
    expect(small.filter((c) => c.heading === 'Basics')).toHaveLength(2);
  });
});

describe('normalizeForSearch / tokenizeForSearch', () => {
  it('folds Arabic letter variants, diacritics and tatweel', () => {
    expect(normalizeForSearch('أإآٱ')).toBe('اااا');
    expect(normalizeForSearch('قائمةُ مُرتبطـة على')).toBe('قائمه مرتبطه علي');
  });

  it('strips a leading ال from longer words and drops stopwords', () => {
    expect(tokenizeForSearch('اشرح الجزء ده: المؤشرات والـ pointers')).toEqual(['مؤشرات', 'pointer']);
    expect(tokenizeForSearch('الـ')).toEqual([]);
  });

  it('lowercases English and folds simple plurals', () => {
    expect(tokenizeForSearch('What are the Pointers and Queues?')).toEqual(['pointer', 'queue']);
    expect(tokenizeForSearch('class')).toEqual(['class']);
  });
});

describe('selectContextChunks', () => {
  const chunk = (id: string, heading: string, text: string, extra: Partial<ChatChunk> = {}): ChatChunk => ({
    id,
    tab: 'notes',
    lang: 'en',
    heading,
    href: '/l/',
    text,
    ...extra,
  });
  const ctx: LectureChatContext = {
    course: 'CS505',
    courseTitle: 'Data Structures',
    lecture: 1,
    title: 'Pointers',
    codeLang: 'cpp',
    chunks: [
      chunk('a', 'Overview', 'Pointers hold addresses.'),
      chunk('b', 'Null pointers', 'A null pointer points to nothing. Check before dereferencing.', { slug: 'null' }),
      chunk('c', 'Arrays', 'Array elements sit next to each other; pointer arithmetic moves by elements.', {
        slug: 'arrays',
      }),
      chunk('d', 'References', 'A reference is another name for an object.', { slug: 'refs' }),
      chunk('e', 'المصفوفات', 'عناصر المصفوفة جنب بعض، والـ pointer arithmetic بيتحرك بالعناصر.', {
        lang: 'ar',
        slug: 'arrays-ar',
      }),
      chunk('f', 'Basics', 'Q: What is dangling? A: A pointer to a dead object.', { tab: 'faq' }),
    ],
  };

  it('pins the reader’s current section first', () => {
    const picked = selectContextChunks(ctx, 'explain this section', { activeSlug: 'refs', activeTab: 'notes' });
    expect(picked[0].id).toBe('d');
  });

  it('ranks heading matches above body matches', () => {
    const picked = selectContextChunks(ctx, 'array', {});
    expect(picked[0].id).toBe('c');
  });

  it('uses the page language where the tab has it, English elsewhere, and falls back across languages on cross-script questions', () => {
    const ar = selectContextChunks(ctx, 'المصفوفات', { lang: 'ar' });
    expect(ar.map((c) => c.id)).toEqual(['e']);
    const faq = selectContextChunks(ctx, 'dangling', { lang: 'ar' });
    expect(faq.map((c) => c.id)).toEqual(['f']);
    // Asking in Arabic while browsing the English page still matches the Arabic chunk.
    const cross = selectContextChunks(ctx, 'اشرحلي المصفوفات', { lang: 'en' });
    expect(cross.map((c) => c.id)).toEqual(['e']);
  });

  it('stays within the character budget', () => {
    const big: LectureChatContext = {
      ...ctx,
      chunks: Array.from({ length: 20 }, (_, i) => chunk(`x${i}`, `Stack ${i}`, `stack push pop ${'x'.repeat(1500)}`)),
    };
    const picked = selectContextChunks(big, 'stack push', { maxChars: 7500 });
    const total = picked.reduce((n, c) => n + c.text.length, 0);
    expect(total).toBeLessThanOrEqual(7500);
    expect(picked.length).toBeGreaterThan(1);
  });

  it('trims a pinned section that alone is over budget', () => {
    const big: LectureChatContext = { ...ctx, chunks: [chunk('x', 'Huge', 'y'.repeat(5000), { slug: 'huge' })] };
    const picked = selectContextChunks(big, 'anything', { activeSlug: 'huge', maxChars: 1000 });
    expect(picked).toHaveLength(1);
    expect(picked[0].text.length).toBeLessThanOrEqual(1000);
  });

  it('falls back to the start of the current page when nothing matches', () => {
    const picked = selectContextChunks(ctx, 'zzz', { activeTab: 'faq' });
    expect(picked.map((c) => c.id)).toEqual(['f']);
  });
});

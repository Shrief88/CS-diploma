import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { unified } from '@astrojs/markdown-remark';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { diagramFile, diagramHash } from './diagrams.mjs';
import { markdownConfig } from './markdown.mjs';
import remarkMermaid from './remark-mermaid.mjs';

type Renderer = Awaited<ReturnType<typeof markdownConfig.processor.createRenderer>>;
let processor: Renderer;
beforeAll(async () => {
  processor = await markdownConfig.processor.createRenderer(markdownConfig);
});

/** Renders Markdown with the site's pipeline, as if it were a file at `path` (default: a CS505 note). */
const render = async (md: string, path = '/repo/CS505/Notes/Lecture 1 - Pointers.md') =>
  (await processor.render(md, { fileURL: new URL(`file://${path}`) })).code;

describe('pipeline order', () => {
  // site/CLAUDE.md: mermaid must run first so Shiki never highlights diagrams.
  it('runs remark-mermaid first', () => {
    expect(markdownConfig.processor.options.remarkPlugins[0]).toBe(remarkMermaid);
  });
});

describe('callouts', () => {
  it('renders a static callout as a div with a title and body', async () => {
    const html = await render('> [!note] Remember\n> Pointers hold addresses.');
    expect(html).toContain('<div class="callout callout-note" data-callout="note">');
    expect(html).toContain('<div class="callout-title"><span class="callout-title-text">Remember</span></div>');
    expect(html).toMatch(/<div class="callout-body">\s*<p>Pointers hold addresses.<\/p>/);
  });

  it('folds `-` callouts into a closed <details>', async () => {
    const html = await render('> [!tip]- Hint\n> Use two pointers.');
    expect(html).toContain('<details class="callout callout-tip" data-callout="tip">');
    expect(html).toContain('<summary class="callout-title">');
  });

  it('opens `+` callouts', async () => {
    const html = await render('> [!tip]+ Hint\n> Use two pointers.');
    expect(html).toMatch(/<details class="callout callout-tip" data-callout="tip" open>/);
  });

  it.each([
    ['tldr', 'summary'],
    ['hint', 'tip'],
    ['caution', 'warning'],
    ['bug', 'danger'],
    ['whatever', 'note'],
  ])('maps [!%s] to %s', async (raw, type) => {
    const html = await render(`> [!${raw}] Title\n> Body`);
    expect(html).toContain(`class="callout callout-${type}" data-callout="${type}"`);
  });

  it('does not treat hyphenated [!made-up] as a callout', async () => {
    const html = await render('> [!made-up] Title\n> Body');
    expect(html).not.toContain('class="callout');
  });

  it('uses the type as the title when none is given', async () => {
    const html = await render('> [!warning]\n> Check for null.');
    expect(html).toContain('<span class="callout-title-text">Warning</span>');
  });

  it('keeps inline code in the title', async () => {
    const html = await render('> [!example] Calling `push(3)`\n> Body');
    expect(html).toContain('<span class="callout-title-text">Calling <code>push(3)</code></span>');
  });

  it('keeps later paragraphs and code blocks in the body', async () => {
    const html = await render('> [!note] T\n> First.\n>\n> Second.\n>\n> ```cpp\n> int x;\n> ```');
    const body = html.slice(html.indexOf('callout-body'));
    expect(body).toContain('<p>First.</p>');
    expect(body).toContain('<p>Second.</p>');
    expect(body).toContain('class="astro-code');
  });

  it('leaves ordinary blockquotes alone', async () => {
    expect(await render('> Just a quote.')).toBe('<blockquote>\n<p>Just a quote.</p>\n</blockquote>');
  });
});

describe('wikilinks', () => {
  it('links to a lecture in the same course', async () => {
    expect(await render('See [[Lecture 2 - Object Oriented Data Types]].')).toContain(
      '<a href="/cs505/lectures/2/" class="wikilink">Lecture 2 - Object Oriented Data Types</a>',
    );
  });

  it('links to a lecture’s problem solving page', async () => {
    expect(await render('[[Lecture 3 - Problem Solving]]')).toContain('href="/cs505/lectures/3/problem-solving/"');
  });

  it('uses the label after |', async () => {
    expect(await render('[[Lecture 4 - Stack|stacks]]')).toContain(
      '<a href="/cs505/lectures/4/" class="wikilink">stacks</a>',
    );
  });

  it('resolves links in problem solving files too', async () => {
    const html = await render('[[Lecture 5 - Queue]]', '/repo/CS505/ProblemSolving/Lecture 5 - Problem Solving.md');
    expect(html).toContain('href="/cs505/lectures/5/"');
  });

  it('resolves links in Arabic files to the English pages', async () => {
    const note = await render('شوف [[Lecture 4 - Stack|الـ stack]].', '/repo/CS505/Notes/ar/Lecture 5 - Queue (ar).md');
    expect(note).toContain('<a href="/cs505/lectures/4/" class="wikilink">الـ stack</a>');
    const problems = await render(
      '[[Lecture 4 - Problem Solving]]',
      '/repo/CS505/ProblemSolving/ar/Lecture 5 - Problem Solving (ar).md',
    );
    expect(problems).toContain('href="/cs505/lectures/4/problem-solving/"');
  });

  it('uses the file’s own course', async () => {
    expect(await render('[[Lecture 1 - Intro]]', '/repo/MA101/Notes/Lecture 2 - Limits.md')).toContain(
      'href="/ma101/lectures/1/"',
    );
  });

  it('renders non-lecture targets as plain text', async () => {
    const html = await render('A [[Glossary|glossary entry]] here.');
    expect(html).toBe('<p>A glossary entry here.</p>');
  });

  it('makes no links outside a course folder', async () => {
    const html = await render('[[Lecture 2 - X]]', '/repo/README.md');
    expect(html).toBe('<p>Lecture 2 - X</p>');
  });

  it('handles several links in one paragraph', async () => {
    const html = await render('From [[Lecture 1 - A]] to [[Lecture 2 - B|B]].');
    expect(html).toBe(
      '<p>From <a href="/cs505/lectures/1/" class="wikilink">Lecture 1 - A</a> to <a href="/cs505/lectures/2/" class="wikilink">B</a>.</p>',
    );
  });
});

describe('mermaid', () => {
  // Rendered SVGs in a temp folder, standing in for public/diagrams/.
  const code = 'graph LR\n  A["a < b"] --> B';
  const dir = mkdtempSync(join(tmpdir(), 'diagrams-'));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));
  for (const theme of ['light', 'dark'] as const)
    writeFileSync(
      join(dir, diagramFile(diagramHash(code), theme)),
      `<svg id="x-${theme}" width="100%" style="max-width:900.5px;background-color:#fff"><text>${theme} a &lt; b</text></svg>\n`,
    );
  const renderWith = async (md: string, path = '/repo/CS505/Notes/Lecture 1 - Pointers.md') => {
    const config = { ...markdownConfig, processor: unified({ remarkPlugins: [[remarkMermaid, { dir }]] }) };
    const r = await config.processor.createRenderer(config);
    return (await r.render(md, { fileURL: new URL(`file://${path}`) })).code;
  };

  it('inlines both SVGs when they cannot be merged, with a download link each, without highlighting', async () => {
    const html = await renderWith('```mermaid\n' + code + '\n```');
    const h = diagramHash(code);
    expect(html).toMatch(/^<figure class="diagram" dir="ltr">.*<\/figure>$/s);
    for (const theme of ['light', 'dark']) {
      expect(html).toContain(
        `<a class="diagram-download diagram-${theme}" href="/diagrams/${h}-${theme}.svg" download`,
      );
      expect(html).toContain(`<div class="diagram-${theme}"><svg id="x-${theme}"`);
    }
    expect(html).toContain('aria-label="Download diagram (SVG)"');
    // Wide diagrams keep a readable width on phones and scroll instead.
    expect(html).toContain('style="max-width:900.5px;min-width:560px;background-color:#fff"');
    expect(html).not.toContain('astro-code');
  });

  it('inlines one SVG that follows the theme when the two renders line up', async () => {
    const md = '```mermaid\nflowchart LR\n  M --> N\n```';
    const h = diagramHash('flowchart LR\n  M --> N');
    const svg = (t: string, bg: string, fill: string) =>
      `<svg id="d${h}-${t}" style="max-width:300px;background-color:${bg}"><style>#d${h}-${t} .node{fill:${fill}}</style><path fill="${fill}" d="M0 0"/><text>M</text></svg>`;
    writeFileSync(join(dir, diagramFile(h, 'light')), svg('light', '#fff', '#eee'));
    writeFileSync(join(dir, diagramFile(h, 'dark')), svg('dark', '#1a1d21', '#1f2020'));
    const html = await renderWith(md);
    expect(html.match(/<svg id=/g)).toHaveLength(1);
    expect(html).not.toContain('<div class="diagram-light">');
    expect(html).toContain(`<a class="diagram-download diagram-dark" href="/diagrams/${h}-dark.svg"`);
  });

  it('gives a second copy of the same diagram on a page its own ids', async () => {
    const twice = 'flowchart LR\n  T --> U';
    const h = diagramHash(twice);
    const svg = (t: string, fill: string) =>
      `<svg id="d${h}-${t}"><style>#d${h}-${t} .node{fill:${fill}}</style><marker id="d${h}-${t}_end"/><path marker-end="url(#d${h}-${t}_end)" fill="${fill}"/></svg>`;
    writeFileSync(join(dir, diagramFile(h, 'light')), svg('light', '#eee'));
    writeFileSync(join(dir, diagramFile(h, 'dark')), svg('dark', '#111'));
    const fence = '```mermaid\n' + twice + '\n```';
    const html = await renderWith(`${fence}\n\ntext\n\n${fence}`);
    const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
    expect(ids).toEqual([`d${h}`, `d${h}_end`, `d${h}-2`, `d${h}-2_end`]);
    expect(html).toContain(`url(#d${h}-2_end)`);
    expect(html).toContain(`#d${h}-2 .node{`);
    // The download links still point at the one pair of files.
    expect(html.match(new RegExp(`href="/diagrams/${h}-light.svg"`, 'g'))).toHaveLength(2);
  });

  it('lets keyboard users scroll a wide diagram', async () => {
    expect(await renderWith('```mermaid\n' + code + '\n```')).toContain(
      '<div class="diagram-scroll" tabindex="0" role="group" aria-label="Diagram">',
    );
  });

  it('labels the download link in Arabic on Arabic pages', async () => {
    const html = await renderWith('```mermaid\n' + code + '\n```', '/repo/CS505/Notes/ar/Lecture 1 - Pointers (ar).md');
    expect(html).toContain('aria-label="نزّل الرسمة (SVG)"');
  });

  it('fails when a diagram is not rendered', async () => {
    await expect(renderWith('```mermaid\ngraph LR\n  X --> Y\n```')).rejects.toThrow(
      /Lecture 1 - Pointers.md:1: Mermaid diagram [0-9a-f]{12} isn't rendered. Run `npm run diagrams`/,
    );
  });

  it('still highlights other code', async () => {
    expect(await render('```cpp\nint x;\n```')).toContain('class="astro-code');
  });
});

describe('shiki contrast', () => {
  it('adjusts low-contrast Shiki token colors for WCAG AA', async () => {
    const html = await render('```cpp\n// note\nint x = 1;\n```');
    expect(html).toContain('color:#CB3745');
    expect(html).toContain('color:#67707A');
    expect(html).toContain('--shiki-dark:#7F878F');
    expect(html).not.toMatch(/color:#D73A49|color:#6A737D|--shiki-dark:#6A737D/i);
  });
});

describe('tables', () => {
  it('makes tables focusable so keyboard users can scroll them', async () => {
    expect(await render('| a | b |\n|---|---|\n| 1 | 2 |')).toContain('<table tabindex="0">');
  });

  it('promotes the first body column to row headers when the top-left header is empty', async () => {
    const html = await render('| | Col A | Col B |\n|---|---|---|\n| Row 1 | 1 | 2 |\n| Row 2 | 3 | 4 |');
    expect(html).toContain('<thead>\n<tr>\n<td></td>\n<th>Col A</th>\n<th>Col B</th>\n</tr>\n</thead>');
    expect(html).toContain('<th scope="row">Row 1</th>');
    expect(html).toContain('<th scope="row">Row 2</th>');
  });

  it('leaves tables with a populated top-left header untouched', async () => {
    const html = await render('| Metric | Col A |\n|---|---|\n| Speed | Fast |');
    expect(html).toContain('<th>Metric</th>');
    expect(html).not.toContain('scope="row"');
  });
});

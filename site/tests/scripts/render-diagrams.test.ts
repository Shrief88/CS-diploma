import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import { describe, expect, it } from 'vitest';
import { diagramFile, diagramHash } from '../../src/plugins/diagrams.mjs';
import { makeRepo, run, writeFile } from './repo';

const code = 'flowchart LR\n    A["p->next<br/>b"] --> B(["b"])';
const note = (body: string) => `---\nlecture: 1\n---\n\n# Topic\n\n${body}\n`;
const fence = (c: string) => '```mermaid\n' + c + '\n```';
const hash = diagramHash(code);
const svgs = (h: string) => ({
  [`site/public/diagrams/${diagramFile(h, 'light')}`]: '<svg/>',
  [`site/public/diagrams/${diagramFile(h, 'dark')}`]: '<svg/>',
});
const dir = (root: string) => join(root, 'site/public/diagrams');
const render = (root: string, args: string[] = []) => run('render-diagrams.mjs', root, args);

describe('render-diagrams --check', () => {
  it('rejects unknown or conflicting flags without touching anything', () => {
    const root = makeRepo({ 'CS1/Notes/Lecture 1 - Topic.md': note(fence(code)) });
    for (const args of [['--chekc'], ['--check', '--force']]) {
      const r = render(root, args);
      expect(r.out).toContain('Usage: render-diagrams.mjs [--force | --check]');
      expect(r.code).toBe(2);
    }
    expect(existsSync(dir(root))).toBe(false);
  });

  it('passes when every diagram has both SVGs and none is unused', () => {
    const root = makeRepo({ 'CS1/Notes/Lecture 1 - Topic.md': note(fence(code)), ...svgs(hash) });
    const r = render(root, ['--check']);
    expect(r.out).toContain('1 diagrams rendered, none unused.');
    expect(r.code).toBe(0);
  });

  it('finds diagrams in callouts, Arabic pages and problem solving pages', () => {
    const other = 'flowchart LR\n    X --> Y';
    const root = makeRepo({
      'CS1/Notes/ar/Lecture 1 - Topic (ar).md': note(`> [!example]\n> ${fence(code).replace(/\n/g, '\n> ')}`),
      'CS1/ProblemSolving/Lecture 1 - Problem Solving.md': note(fence(other)),
      ...svgs(hash),
    });
    const r = render(root, ['--check']);
    expect(r.out).toContain('CS1/ProblemSolving/Lecture 1 - Problem Solving.md:7: diagram not rendered');
    expect(r.out).not.toContain('Notes/ar');
    expect(r.code).toBe(1);
  });

  it('fails on a missing theme and on an unused SVG', () => {
    const root = makeRepo({
      'CS1/Notes/Lecture 1 - Topic.md': note(fence(code)),
      [`site/public/diagrams/${diagramFile(hash, 'light')}`]: '<svg/>',
      'site/public/diagrams/000000000000-dark.svg': '<svg/>',
    });
    const r = render(root, ['--check']);
    expect(r.out).toContain('CS1/Notes/Lecture 1 - Topic.md:7: diagram not rendered');
    expect(r.out).toContain('site/public/diagrams/000000000000-dark.svg: no page uses this diagram');
    expect(r.out).toContain('Run `npm run diagrams`');
    expect(r.code).toBe(1);
  });

  it('ignores other code blocks', () => {
    const root = makeRepo({ 'CS1/Notes/Lecture 1 - Topic.md': note('```cpp\nint x;\n```') });
    expect(render(root, ['--check']).code).toBe(0);
  });
});

// Rendering needs Playwright's Chromium (npx playwright install chromium). Skipped locally without it,
// but never in CI, which installs it first.
const hasChromium = existsSync(chromium.executablePath()) || !!process.env.CI;

// Rendering launches headless Chromium, which can exceed Vitest's 5s default on CI runners.
describe.skipIf(!hasChromium)('render-diagrams', { timeout: 30_000 }, () => {
  it('renders a light and a dark SVG, then deletes them once unused', () => {
    const root = makeRepo({ 'CS1/Notes/Lecture 1 - Topic.md': note(fence(code)) });
    let r = render(root);
    expect(r.out).toContain('1 diagrams: 1 rendered, 0 unchanged, 0 unused deleted.');
    expect(r.code).toBe(0);
    const light = readFileSync(join(dir(root), diagramFile(hash, 'light')), 'utf8');
    expect(light).toMatch(/^<svg[^>]* id="d[0-9a-f]{12}-light"/);
    expect(light).toContain('background-color:#fff');
    // HTML labels, written as XML (<br/>) so the file parses; `>` in a label survives.
    expect(light).toContain('<p>p-&gt;next<br/>b</p>');

    expect(render(root).out).toContain('0 rendered, 1 unchanged');

    writeFile(root, 'CS1/Notes/Lecture 1 - Topic.md', note('No diagrams.'));
    r = render(root);
    expect(r.out).toContain('0 diagrams: 0 rendered, 0 unchanged, 2 unused deleted.');
    expect(readdirSync(dir(root))).toEqual([]);
  });

  it('reports a diagram Mermaid cannot parse', () => {
    const root = makeRepo({ 'CS1/Notes/Lecture 1 - Topic.md': note(fence('flowchart LR\n    A -->')) });
    const r = render(root);
    expect(r.out).toContain('CS1/Notes/Lecture 1 - Topic.md:7:');
    expect(r.code).toBe(1);
  });
});

import { describe, expect, it } from 'vitest';
import { makeRepo, run } from './repo';

const page = (body: string) => `<!doctype html><html><body>${body}</body></html>`;
const site = (pages: Record<string, string>) =>
  makeRepo(Object.fromEntries(Object.entries(pages).map(([p, body]) => [`site/dist/${p}`, page(body)])));
const check = (root: string) => run('check-links.mjs', root);

describe('check-links', () => {
  it('passes when every internal link and anchor exists', () => {
    const r = check(
      site({
        'index.html': '<a href="/cs1/">course</a> <a href="/cs1/lectures/1/#stack">stack</a> <img src="/logo.svg">',
        'cs1/index.html': '<a href="lectures/1/">relative</a> <a href="#top">top</a><h1 id="top">CS1</h1>',
        'cs1/lectures/1/index.html': '<h2 id="stack">Stack</h2><a href="../../">up</a>',
        'logo.svg': '<svg/>',
      }),
    );
    expect(r.out).toContain('No broken links.');
    expect(r.code).toBe(0);
  });

  it('ignores external links, mailto and data URLs', () => {
    const r = check(
      site({
        'index.html':
          '<a href="https://example.com/x">x</a> <a href="//cdn.example.com/y">y</a> <a href="mailto:a@b.c">m</a> <img src="data:image/png;base64,AA">',
      }),
    );
    expect(r.code).toBe(0);
  });

  it('fails on a link to a missing page', () => {
    const r = check(site({ 'index.html': '<a href="/cs1/lectures/9/">nine</a>' }));
    expect(r.out).toContain('href="/cs1/lectures/9/" points to a page or file that doesn\'t exist');
    expect(r.code).toBe(1);
  });

  it('fails on an anchor that is not on the target page', () => {
    const r = check(site({ 'index.html': '<a href="/a/#missing">a</a>', 'a/index.html': '<h2 id="present">A</h2>' }));
    expect(r.out).toContain("points to #missing, which isn't an id on that page");
    expect(r.code).toBe(1);
  });

  it('fails on a same-page anchor that does not exist', () => {
    const r = check(site({ 'index.html': '<a href="#nowhere">x</a>' }));
    expect(r.out).toContain('#nowhere');
    expect(r.code).toBe(1);
  });

  it('exits 2 when there is no build', () => {
    expect(check(makeRepo({})).code).toBe(2);
  });
});

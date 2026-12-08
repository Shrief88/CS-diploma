#!/usr/bin/env node
// Checks the built site (site/dist) for internal links and assets that don't exist: href/src paths
// to missing pages or files, and #anchors that point to a missing id (on the same or another page).
// Catches wikilinks to lectures that don't exist, which the remark plugin turns into links anyway.
// Run after `npm run build`:  node scripts/check-links.mjs   (or `npm run check:links` in site/)
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname, relative, posix, resolve as resolvePath } from 'node:path';
import { fileURLToPath } from 'node:url';

// CHECK_ROOT points the check at another repo (the tests in site/tests/scripts use sample repos).
const root = process.env.CHECK_ROOT ? resolvePath(process.env.CHECK_ROOT) : join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'site/dist');
if (!existsSync(dist)) {
  console.error('site/dist not found: run `npm run build` first.');
  process.exit(2);
}

const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
const pages = walk(dist).filter((f) => f.endsWith('.html'));

const idCache = new Map();
const idsOf = (file) => {
  if (!idCache.has(file)) idCache.set(file, new Set([...readFileSync(file, 'utf8').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  return idCache.get(file);
};
// "/cs505/lectures/5/" -> dist/cs505/lectures/5/index.html; "/favicon.svg" -> dist/favicon.svg
const resolve = (urlPath) => {
  const p = join(dist, decodeURIComponent(urlPath));
  if (existsSync(p) && statSync(p).isFile()) return p;
  if (existsSync(join(p, 'index.html'))) return join(p, 'index.html');
  if (existsSync(`${p}.html`)) return `${p}.html`;
  return null;
};

const errors = [];
let count = 0;
for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  const pageUrl = '/' + relative(dist, page).split('\\').join('/');
  for (const [, attr, raw] of html.matchAll(/\s(href|src)="([^"]*)"/g)) {
    const url = raw.replace(/&amp;/g, '&');
    if (!url || /^([a-z][a-z0-9+.-]*:|\/\/)/i.test(url)) continue; // external, mailto:, data:, ...
    count++;
    const [pathPart, hash] = url.split('#');
    const pathOnly = pathPart.split('?')[0];
    const target = pathOnly ? resolve(pathOnly.startsWith('/') ? pathOnly : posix.join(posix.dirname(pageUrl), pathOnly)) : page;
    const where = `${pageUrl.replace(/index\.html$/, '')}: ${attr}="${raw}"`;
    if (!target) errors.push(`${where} points to a page or file that doesn't exist`);
    else if (hash && target.endsWith('.html') && !idsOf(target).has(decodeURIComponent(hash)))
      errors.push(`${where} points to #${hash}, which isn't an id on that page`);
  }
}

for (const e of errors) console.log(`FAIL  ${e}`);
console.log(`${pages.length} pages, ${count} internal links and assets checked.`);
console.log(errors.length ? `\n${errors.length} broken link(s).` : 'No broken links.');
process.exit(errors.length ? 1 : 0);

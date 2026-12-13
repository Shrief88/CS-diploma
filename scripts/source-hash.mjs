#!/usr/bin/env node
// The `source_hash` of an Arabic note or Problem solving page: the first 12 hex chars of the sha256 of
// the English file's body (everything after the frontmatter). check-content.mjs warns when an Arabic
// file's hash no longer matches, meaning the English changed since it was translated.
//   node scripts/source-hash.mjs <course> <n>      (or `npm run hash -- cs505 1` in site/)
// prints the hash of the lecture's English note and Problem solving page, ready to paste.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Markdown without its frontmatter, with line endings normalised. */
export const bodyOf = (text) => text.replace(/\r\n/g, '\n').replace(/^---\n[\s\S]*?\n---(?:\n|$)/, '');

export const sourceHash = (text) => createHash('sha256').update(bodyOf(text)).digest('hex').slice(0, 12);

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = process.env.CHECK_ROOT ? resolve(process.env.CHECK_ROOT) : join(dirname(fileURLToPath(import.meta.url)), '..');
  const [courseArg, n] = process.argv.slice(2);
  if (!courseArg || !/^\d+$/.test(n ?? '')) {
    console.error('Usage: source-hash.mjs <course> <n>, e.g. `cs505 1`.');
    process.exit(2);
  }
  const course = readdirSync(root).find((d) => d.toLowerCase() === courseArg.toLowerCase());
  let found = 0;
  for (const folder of ['Notes', 'ProblemSolving']) {
    const dir = join(root, course ?? courseArg, folder);
    if (!existsSync(dir)) continue;
    for (const f of readdirSync(dir).filter((x) => x.startsWith(`Lecture ${n} - `) && x.endsWith('.md'))) {
      console.log(`${course}/${folder}/${f}: source_hash: ${sourceHash(readFileSync(join(dir, f), 'utf8'))}`);
      found++;
    }
  }
  if (!found) {
    console.error(`No English note or Problem solving page for ${courseArg} lecture ${n}.`);
    process.exit(1);
  }
}

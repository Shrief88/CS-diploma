---
name: translate-arabic
description: Translate a lecture's content (note, Problem solving page, quiz explanations, FAQ) into Egyptian Arabic following ARABIC.md, or sync stale Arabic translations after English edits. Use when the user asks to translate lecture N to Arabic, sync Arabic, or runs /translate-arabic.
argument-hint: <course> <n> [note|problem-solving|quiz|faq] [--no-review] [--effort <role>=<level>]
---

# Translate to Egyptian Arabic

Translate a lecture's finalized English content into Egyptian Arabic from `$ARGUMENTS` (strip any `--no-review` and `--effort <role>=<level>` flags first): a course code (e.g. `CS505`), a lecture number, and an optional scope (`note`, `problem-solving`, `quiz`, `faq`, or several separated by spaces; omit to translate every English artifact that exists for the lecture). If only a number is given and there is exactly one course in `COURSES`, use that course; otherwise ask. The vault is the source of truth; never write content inside `site/`.

Below, `<C>` is the course folder at the repo root, spelled exactly as its `code` in `site/src/lib/courses.ts` (e.g. `CS505`).

**Translator and reviewer.** Unless the arguments include `--no-review`, run this skill through [review-workflow.md](review-workflow.md): one model translates, then an Arabic reviewer checks fidelity and style against `ARABIC.md` (scope in step 7). Read it before step 1.

## 1. Gather context

1. **Lecture registration.** Confirm `<C>` and lecture `<n>` exist in `COURSES` (`site/src/lib/courses.ts`). If either is missing, stop and suggest `/new-lecture <C> <n>` first.
2. **Style guide.** Read [../../../ARABIC.md](../../../ARABIC.md) in full before writing a single word. It defines the Egyptian Arabic register, spelling choices, punctuation, RTL/LTR spacing around English terms and code spans, verbatim code/Mermaid rule, grammatical gender table, and glossary.
3. **English sources.** Read every in-scope English file that exists for `<C>` lecture `<n>`:
   - `note`: `<C>/Notes/Lecture <n> - <Title>.md`
   - `problem-solving`: `<C>/ProblemSolving/Lecture <n> - Problem Solving.md`
   - `quiz`: `<C>/Quizzes/lecture-<n>.json`
   - `faq`: `<C>/FAQ/lecture-<n>.json`
   If a requested scope file doesn't exist, say so and skip it (or stop if none of the requested files exist).
4. **Existing Arabic files.** Check whether Arabic translations already exist (`<C>/Notes/ar/`, `<C>/ProblemSolving/ar/`, `explanation_ar` in quiz JSON, `q_ar`/`a_ar` in FAQ JSON). When updating or extending an existing translation—such as after `/problem-solving` adds classic problems around an already-translated `Practice sheet` section, or when syncing a stale `source_hash`—preserve untouched translated sections and headings instead of rewriting them from scratch.
5. **Source hashes.** Run `node scripts/source-hash.mjs <C> <n>` to get the current 12-character `source_hash` for the English note and Problem solving page.

Never modify the English source files' prose, code, or quiz `id`s during translation (only add/update the Arabic fields in the quiz and FAQ JSONs).

## 2. Translate Markdown pages (`Notes/ar/` and `ProblemSolving/ar/`)

For each in-scope Markdown file (`note` and/or `problem-solving`), write its Arabic counterpart to `<C>/<Folder>/ar/<English filename without .md> (ar).md` (creating `ar/` if needed). For example:

- `<C>/Notes/ar/Lecture <n> - <Title> (ar).md`
- `<C>/ProblemSolving/ar/Lecture <n> - Problem Solving (ar).md`

Follow [../../../ARABIC.md](../../../ARABIC.md) and these structural conventions:

- **Frontmatter:** Copy the English frontmatter (`tags`, `course`, `lecture`, `date`, and `source` if present) verbatim and add `source_hash: <12-char hash>` from `node scripts/source-hash.mjs <C> <n>`.
- **Top heading:** `# المحاضرة <n>: <Arabic/mixed title>` for notes; `# المحاضرة <n>: حل المسائل` for Problem solving pages.
- **Note nav line:** Mirror the parts present in the English note's nav line using:
  `اللي قبلها: [[Lecture <n-1> - <PrevTitle>]] · اللي بعدها: [[Lecture <n+1> - <NextTitle>]] · حل المسائل: [[Lecture <n> - Problem Solving]]`
  Omit any part not present in the English note. Keep every `[[...]]` wikilink target in English verbatim—the site resolves links to the reader's language automatically.
- **Recurring headings and callout titles:**
  - Note summary callout: `> [!summary] الفكرة في سطر واحد`
  - Note source box: `> [!info] المحتوى ده جاي منين`
  - Folded trace callouts: `> [!question]- اعمل trace: ...`
  - Problem solving fixed sections (when present in English): `## الـ Practice sheet`, `## أنماط المسائل` (matching `## Problem patterns`), `## المسائل` (matching `## Problems`), and `## الـ Cheat sheet` (both notes and Problem solving).
  - Keep callout types (`[!summary]`, `[!info]`, `[!tip]`, `[!note]`, `[!warning]`, `[!danger]`, `[!question]-`) and any `<!-- check-code: skip -->` comments intact.
- **Code, Mermaid, and literals:** Copy every fenced code block and Mermaid block **verbatim** from the English file (including comments, strings, and diagram labels). Keep inline code, identifiers, literals, and program output untouched in English, with no Arabic letters inside backticks. `scripts/check-content.mjs` fails if any fenced block differs from English.
- **Extending or syncing:** When `<C>/ProblemSolving/ar/Lecture <n> - Problem Solving (ar).md` or `<C>/Notes/ar/... (ar).md` already exists, keep unchanged translated sections and heading anchors intact, translate only the newly added or modified English sections in their template order, and update `source_hash`.

## 3. Translate quiz explanations (`<C>/Quizzes/lecture-<n>.json`)

Only when `quiz` is in scope and the file exists.

- Add or update `"explanation_ar"` on **every** question in the file (all-or-none; partial translations fail `check-content.mjs`).
- Keep `id`, `type`, `topic`, `prompt`, `code`, `options`, `answer`, `accept`, and `explanation` completely untouched. Never rename or remove any `id`.
- Translate from `"explanation"` following [../../../ARABIC.md](../../../ARABIC.md): preserve every reason, edge case, and contrast.
- **Strings are not Markdown:** only `` `code` `` and `**bold**` render (no links, lists, or headings), and never put Arabic letters inside backticks.

## 4. Translate FAQ items (`<C>/FAQ/lecture-<n>.json`)

Only when `faq` is in scope and the file exists.

- Add or update `"q_ar"` and `"a_ar"` on **every** item in the file (all-or-none; partial translations fail `check-content.mjs`).
- Keep `topic`, `q`, `a`, and `code` completely untouched.
- Same string rules as the quiz: only `` `code` `` and `**bold**` render, and never put Arabic letters inside backticks.

## 5. Update `ARABIC.md` gender table if needed

Per [../../../ARABIC.md](../../../ARABIC.md), if this lecture introduces English technical terms that are not yet in the grammatical gender table, pick one gender (feminine or masculine), use it consistently across every translated file, and add those terms to the table in [../../../ARABIC.md](../../../ARABIC.md).

## 6. Run the checks

From the repo root:

```bash
node scripts/check-content.mjs <C> <n>
cd site && npm run diagrams && npm run build && npm run check:links
```

`npm run diagrams` deletes the SVGs of a Mermaid block that only the old `ar/` file still used (after an English diagram changed); commit `site/public/diagrams/` with the translation.

When translating a deliberate lecture rewrite whose old quiz is still in `HEAD` (deleted from the working tree so the delete and rewrite go in one commit), add `--allow-removed-ids` to `check-content.mjs`; never fix that failure by restoring or renaming old quiz `id`s.

Verify that:

- `check-content.mjs` passes with zero errors and no `stale` warning for `<C>` lecture `<n>` (or for any neighboring lecture whose Arabic nav line was updated).
- `npm run build` succeeds (confirming Zod schemas accept `source_hash`, `explanation_ar`, `q_ar`, `a_ar` and generating the `/ar/` pages in `site/dist`).
- `npm run check:links` passes with no broken internal links or `#anchors`.

Fix every failure and rerun all checks until they pass. Then report: files created or updated, `source_hash` values set, quiz `explanation_ar` and FAQ `q_ar`/`a_ar` counts, and any new terms added to `ARABIC.md`. Don't commit unless asked; if asked standalone, use `docs(<c>-lecture-<n>): add Arabic translation` (or `update Arabic translation`).

## 7. Review scope

For [review-workflow.md](review-workflow.md), the draft is every Arabic file and JSON field this run created or changed (plus any additions to `ARABIC.md`).

- Arabic review: checks every translated section, quiz `explanation_ar`, and FAQ `q_ar`/`a_ar` against both the finalized English source files and [../../../ARABIC.md](../../../ARABIC.md):
  - **Fidelity:** every explanation, trace step, example, complexity claim, callout, and edge case preserves the English meaning and order of operations with no dropped content or invented claims; fenced code/Mermaid blocks, inline code, literals, wikilink targets, and English JSON fields (especially quiz `id`s) are untouched.
  - **Egyptian Arabic & `ARABIC.md` compliance:** natural second-person Egyptian Arabic (TA-on-a-whiteboard tone, no textbook MSA phrasing), preferred spellings (`عشان`, `ده`/`دي`, `إزاي`, `كده`, `جوه`/`برا`, `آه`, `أوتوماتيك`), sparing shaddas, Arabic punctuation (`،`, `؟`), English technical terms kept in Latin script (no Arabic transliterations), consistent recurring labels (`## الـ Cheat sheet`, `اعمل trace:`, `## الـ Practice sheet`), space after `الـ`/`والـ`/`لـ`/`بـ` before English/code and plain `و` attached, no two separate English terms or code spans side by side without an Arabic word between them (RTL bidi rule), grammatical gender matching (and extending) the table in `ARABIC.md`, valid `source_hash`, and existing translated sections preserved when extending.

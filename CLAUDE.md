# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

CS Diploma study repo: course content for several university courses (CS505 C++ data structures is the first), kept as one Obsidian vault per course, plus a static Astro site in `site/` that publishes it. The course folders are the source of truth; `site/` only renders them.

## Layout

Each course has a folder at the repo root named after its code (`CS505/`), and it must be registered in `COURSES` in `site/src/lib/courses.ts`. Inside it:

| Folder | What it holds |
|---|---|
| `<C>/COURSE.md` | Course-specific guide (code/notation conventions, slide & sheet layout, problem-solving focus), read by `/new-lecture` and `/problem-solving`. Not published on the site. |
| `<C>/Notes/Lecture <n> - <Title>.md` | Lecture notes (Obsidian Markdown). Frontmatter must include `lecture: <n>` (number), matching the filename. Egyptian Arabic version lives in `<C>/Notes/ar/<English name> (ar).md` with `source_hash`. |
| `<C>/ProblemSolving/Lecture <n> - Problem Solving.md` | The practice sheet's worked answers (a `Practice sheet` section) and classic problems with worked solutions, per lecture (shown as the "Problem solving" tab). Notes don't carry sheet answers. Frontmatter needs `lecture: <n>`. Egyptian Arabic version lives in `<C>/ProblemSolving/ar/Lecture <n> - Problem Solving (ar).md` with `source_hash`. |
| `<C>/Quizzes/lecture-<n>.json` | Quiz per lecture: `{ lecture, questions: [...] }` (`lecture` must match the filename). Optional `codeLang` override per question and optional `explanation_ar` (all-or-none per lecture). |
| `<C>/FAQ/lecture-<n>.json` | FAQ per lecture: `{ lecture, items: [{ topic, q, a, code?, codeLang? }] }` (same rule). Optional `q_ar`/`a_ar` per item (all-or-none per lecture). |
| `<C>/Lectures/` | Course slide PDFs (gitignored). Reference material only. Some lectures span multiple PDFs; match on the lecture number. Read them visually with the Read tool so diagrams count (`pdftotext` gives text only). |
| `<C>/Sheet/` | Practice sheets (`.docx` or `.pdf`, gitignored), if the course has any, plus an optional local `map.md` for multi-lecture sheets. Reference material only. Read `.docx` with `textutil -convert txt -stdout <file>` and `.pdf` visually like slides. |
| `<C>/.obsidian/` | The course's Obsidian vault settings (open `<C>/` as the vault). |

Site URLs: `/` lists courses, `/<c>/` is a course (code lowercased), `/<c>/lectures/<n>/` plus `problem-solving/`, `quiz/` and `faq/` (with Arabic pages at `ar/`, `problem-solving/ar/`, and `faq/ar/`).

## Rules

- Edit content in the course folders, never inside `site/`. Don't duplicate content into `site/`.
- **Never publish the slide PDFs** in `<C>/Lectures/` (or anything in `<C>/Sheet/`). The site is public and these are course material: don't link to them or copy them into `site/`.
- Notes are Obsidian-flavoured: callouts (`> [!type] Title`), `[[Lecture N ...]]` wikilinks (resolved within the same course) and ```` ```mermaid ```` fences are all supported by the site's remark plugins.
- **Mermaid diagrams are rendered ahead of time**, not in the reader's browser. After adding or editing a ```` ```mermaid ```` block, run `npm run diagrams` in `site/` (`scripts/render-diagrams.mjs`, needs Playwright's Chromium: `npx playwright install chromium`) and commit `site/public/diagrams/`. It writes a light and a dark SVG per diagram, named by a hash of its code, the Mermaid version and the settings in `site/src/plugins/diagrams.mjs`, and deletes unused ones. `remark-mermaid.mjs` merges the pair into one inline SVG that follows the theme (`mergeThemes` in `diagrams.mjs`: each theme's colours as CSS variables; it falls back to inlining both if they don't line up), adds a download link per theme, and fails the build on a diagram that isn't rendered. Changing those settings or upgrading `mermaid` changes every hash, so rerun it; changing the SVGO step in the script needs `npm run diagrams -- --force`. Arabic pages copy the block verbatim, so they reuse the English SVGs.
- Follow the [Egyptian Arabic translation style guide](ARABIC.md) when translating course explanations.
- Quiz and FAQ strings are not Markdown; only `` `code` `` and `**bold**` render. Code blocks in them are highlighted in the course's `lang` (or an item's optional `codeLang` override). **Keep quiz question `id`s stable**, because users' saved answers are keyed on them (per course and lecture). Ids are `l<n>-<slug>`; practice sheet ones are `l<n>-s<q>-<slug>`.
- **Practice sheet questions** in a quiz: end the prompt with `(Practice sheet Q<n>)` and file them under a normal lecture topic (not a "Sheet: ..." topic). If several questions use the same sheet code (a function or class), put that code in the first question of the group and have later ones refer back to it.
- A new lecture, or a new course, needs an entry in `COURSES` in `site/src/lib/courses.ts`, or it won't appear on the site. `/new-lecture <course> <n>` does the whole job (entry, note, quiz, FAQ, the practice sheet answers on the Problem solving page, Egyptian Arabic translations unless `--no-arabic`, checks) and also sets up a new course; `/problem-solving <course> <n>` adds the classic problems (and their Arabic translation unless `--no-arabic`) afterwards; `/translate-arabic <course> <n>` translates or syncs stale Arabic translations standalone.
- Validate content changes with `cd site && npm run check && npm test && npm run typecheck && npm run check:diagrams && npm run check:code && npm run build && npm run check:links`. `check` runs `scripts/check-content.mjs [course n]`: quiz ids removed since HEAD (run before committing; when rewriting a lecture on purpose, pass `--allow-removed-ids` so the delete and the rewrite go in one commit), mcq answer range, sheet tag format, `COURSES` entries and unregistered course folders, Arabic translation checks (`source_hash` computed via `npm run hash -- <course> <n>` / `scripts/source-hash.mjs`, verbatim fenced code/Mermaid blocks in `ar/`, all-or-none quiz `explanation_ar` and FAQ `q_ar`/`a_ar`, no Arabic letters inside backticks), and no PDF/docx in `site/`. CI runs it too.
- `npm run check:code [-- course n | -- --changed]` (`scripts/check-code.mjs`, needs clang/clang++ or gcc/g++) compiles and runs each quiz `output` question whose language is C or C++ (its `codeLang`, else the course `lang`) and fails if the output isn't in `accept`; questions whose code needs a lecture class or an earlier question are skipped (`--verbose` lists them), and other languages are counted separately without running. It also syntax-checks every ```` ```c ```` and ```` ```cpp ```` block with `int main` in Notes and ProblemSolving (retrying with the page's earlier blocks of the same language in front). A block that includes a local header is skipped; put `<!-- check-code: skip -->` above any other block that can't compile on its own. `npm run check:links` (after `build`) fails on internal links or `#anchors` in `site/dist` that don't exist.
- The pre-commit hook in `.githooks/` runs `check`, `test`, `typecheck`, `check:diagrams`, `check:code --changed`, `build` and `check:links` (enable once per clone: `git config core.hooksPath .githooks`). `ALLOW_REMOVED_IDS=1 git commit` passes `--allow-removed-ids`.

## Git

Conventional commits with a scope, for example `docs(cs505-lecture-2): ...`, `feat(site): ...`, `fix(site): ...`, `chore(ci): ...`. Use `docs(<course>-lecture-<n>)` for content and `site` for code under `site/`.

## Site (`site/`)

Run npm scripts from `site/`. Needs Node >= 22.23.4 (CI uses 24). `npm run check -- cs505 6` also requires CS505 lecture 6 to be complete.

`npm run build` is the main content check: it validates every content file against the Zod schemas in `site/src/content.config.ts`, and `npm run check` covers what the schemas can't. `npm run typecheck` (`astro check`) type-checks `.astro` and `.ts` files; `npm run build` doesn't. There is no linter.

Tests cover the site's code, not the content:

- `npm test` (Vitest, `vitest.config.ts`): unit tests next to the code, as `src/**/*.test.ts`. `src/plugins/markdown.test.ts` renders Markdown through `src/plugins/markdown.mjs`, the same config `astro.config.mjs` uses. `tests/scripts/` runs the real `scripts/check-*.mjs` and `render-diagrams.mjs` against sample repos built in a temp folder (`CHECK_ROOT` points a script at another repo; the `check-code` tests skip without a C++ compiler, and the diagram rendering tests without Playwright's Chromium). When you change a check script, add a case there. Runs in the pre-commit hook and CI.
- `npm run test:e2e` (Playwright, `playwright.config.ts`, tests in `e2e/`): browser tests against the built site, so run `npm run build` first. It serves on port 4327 with `--ignore-lock`, so it won't clash with another `astro preview`. First local run needs `npx playwright install chromium`. CI only.
- Logic in a page `<script>` goes in `src/lib/` as pure functions (no DOM) with unit tests; the page keeps only the DOM wiring (see `src/lib/quiz.ts`). Browser tests read answers from the content JSON rather than hard-coding them.

## Lighthouse

The user-level `lighthouse` and `lighthouse-fix` skills read this section when called without pages. Audit with `--dark` (the site has light and dark themes) and these pages, one per template:

- `/` (course list)
- `/cs505/` (lecture grid)
- `/cs505/lectures/5/` (long note: Shiki code, Mermaid, callouts)
- `/cs505/lectures/5/problem-solving/`
- `/cs505/lectures/5/quiz/`
- `/cs505/lectures/5/faq/`
- `/cs505/lectures/1/ar/` (Arabic note: right-to-left content, Arabic web font)

Use the highest lecture that has all four pages, and update the list when it changes. The build is `site/` (`npm run build`, then `npm run preview`).

Browser checks: set the theme with `localStorage.theme` (`'light'` or `'dark'`) and reload. Check in both themes what Lighthouse misses: quiz feedback (only shown after answering, and not by color alone), folded callouts and FAQ `<details>`, and Mermaid diagrams (inline SVG from `src/plugins/remark-mermaid.mjs`: the theme toggle recolours it, the download link in the top-right corner saves the current theme's SVG and doesn't cover the diagram, wide diagrams scroll sideways on phones). Tab through the theme button, lecture tabs, the "عربي / English" switch, the "On this page" TOC and the quiz controls (including the explanation's language toggle). On Arabic pages also check that callouts (border and folded chevron) and tables mirror, code and Mermaid stay left-to-right, and English pages never download the Arabic font.

When fixing: site-wide issues come from `src/layouts/Base.astro` and `src/styles/global.css`. Content problems (heading levels, alt text, link text) are fixed in the course folders, not in `site/`. Never change a quiz `id`, and never link to the slide PDFs or sheet as a source. Commit fixes as `fix(site): ...` or `perf(site): ...`.

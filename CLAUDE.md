# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

CS505 (C++ data structures) study repo: an Obsidian vault of course content, plus a static Astro site in `site/` that publishes it. The vault is the source of truth; `site/` only renders it.

The repo folder is named `cs506` but the course is CS505; use CS505 everywhere.

## Layout

| Folder | What it holds |
|---|---|
| `Notes/CS505/Lecture <n> - <Title>.md` | Lecture notes (Obsidian Markdown). Frontmatter must include `lecture: <n>` (number), matching the filename. |
| `ProblemSolving/Lecture <n> - Problem Solving.md` | Classic problems and worked solutions per lecture (shown as the "Problem solving" tab). Frontmatter needs `lecture: <n>`. |
| `Quizzes/lecture-<n>.json` | Quiz per lecture: `{ lecture, questions: [...] }` (`lecture` must match the filename) |
| `FAQ/lecture-<n>.json` | FAQ per lecture: `{ lecture, items: [{ topic, q, a, code? }] }` (same rule) |
| `Lectures/` | Course slide PDFs. Reference material only. Names are inconsistent (`Lecture5 Queue.pdf`), so match on the number. Read them with the Read tool (`pdftotext` isn't installed). |
| `Sheet/` | Practice sheet (.docx). Reference material only. Read it with `textutil -convert txt -stdout <file>`. Questions sit under `Lecture N <topic>` headings, and the answer guide repeats those headings further down. |

## Rules

- Edit content in `Notes/`, `ProblemSolving/`, `Quizzes/` and `FAQ/`, never inside `site/`. Don't duplicate content into `site/`.
- **Never publish the slide PDFs** in `Lectures/` (or the `Sheet/` docx). The site is public and these are course material: don't link to them or copy them into `site/`.
- Notes are Obsidian-flavoured: callouts (`> [!type] Title`), `[[Lecture N ...]]` wikilinks and ```` ```mermaid ```` fences are all supported by the site's remark plugins.
- Quiz and FAQ strings are not Markdown; only `` `code` `` and `**bold**` render. **Keep quiz question `id`s stable**, because users' saved answers are keyed on them. Ids are `l<n>-<slug>`; practice sheet ones are `l<n>-s<q>-<slug>`.
- **Practice sheet questions** in a quiz: end the prompt with `(Practice sheet Q<n>)` and file them under a normal lecture topic (not a "Sheet: ..." topic). If several questions use the same sheet code (a function or class), put that code in the first question of the group and have later ones refer back to it.
- A new lecture also needs an entry in `site/src/lib/lectures.ts`, or it won't appear on the site. `/new-lecture <n>` does the whole job (entry, note, quiz, FAQ, checks).
- Validate content changes with `cd site && npm run check && npm run build`. `check` runs `scripts/check-content.mjs [n]`: quiz ids removed since HEAD (run before committing), mcq answer range, sheet tag format, `LECTURES` entries, no PDF/docx in `site/`. CI runs it too.

## Git

Conventional commits with a scope, for example `docs(lecture-2): ...`, `feat(site): ...`, `fix(site): ...`, `chore(ci): ...`. Use `docs(lecture-<n>)` for content and `site` for code under `site/`.

## Site (`site/`)

Run npm scripts from `site/`. Needs Node >= 22.23.4 (CI uses 24). `npm run check -- 6` also requires lecture 6 to be complete.

There is no test suite or linter. `npm run build` is the main check: it validates every content file against the Zod schemas in `site/src/content.config.ts`, and `npm run check` covers what the schemas can't.

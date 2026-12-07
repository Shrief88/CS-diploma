# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

CS Diploma study repo: course content for several university courses (CS505 C++ data structures is the first), kept as one Obsidian vault per course, plus a static Astro site in `site/` that publishes it. The course folders are the source of truth; `site/` only renders them.

## Layout

Each course has a folder at the repo root named after its code (`CS505/`), and it must be registered in `COURSES` in `site/src/lib/courses.ts`. Inside it:

| Folder | What it holds |
|---|---|
| `<C>/Notes/Lecture <n> - <Title>.md` | Lecture notes (Obsidian Markdown). Frontmatter must include `lecture: <n>` (number), matching the filename. |
| `<C>/ProblemSolving/Lecture <n> - Problem Solving.md` | Classic problems and worked solutions per lecture (shown as the "Problem solving" tab). Frontmatter needs `lecture: <n>`. |
| `<C>/Quizzes/lecture-<n>.json` | Quiz per lecture: `{ lecture, questions: [...] }` (`lecture` must match the filename) |
| `<C>/FAQ/lecture-<n>.json` | FAQ per lecture: `{ lecture, items: [{ topic, q, a, code? }] }` (same rule) |
| `<C>/Lectures/` | Course slide PDFs. Reference material only. Names are inconsistent (`Lecture5 Queue.pdf`), so match on the number. Read them with the Read tool (`pdftotext` isn't installed). |
| `<C>/Sheet/` | Practice sheet (.docx), if the course has one. Reference material only. Read it with `textutil -convert txt -stdout <file>`. Questions sit under `Lecture N <topic>` headings, and the answer guide repeats those headings further down. |
| `<C>/.obsidian/` | The course's Obsidian vault settings (open `<C>/` as the vault). |

Site URLs: `/` lists courses, `/<c>/` is a course (code lowercased), `/<c>/lectures/<n>/` plus `problem-solving/`, `quiz/` and `faq/`.

## Rules

- Edit content in the course folders, never inside `site/`. Don't duplicate content into `site/`.
- **Never publish the slide PDFs** in `<C>/Lectures/` (or the `<C>/Sheet/` docx). The site is public and these are course material: don't link to them or copy them into `site/`.
- Notes are Obsidian-flavoured: callouts (`> [!type] Title`), `[[Lecture N ...]]` wikilinks (resolved within the same course) and ```` ```mermaid ```` fences are all supported by the site's remark plugins.
- Quiz and FAQ strings are not Markdown; only `` `code` `` and `**bold**` render. Code blocks in them are highlighted in the course's `lang`. **Keep quiz question `id`s stable**, because users' saved answers are keyed on them (per course and lecture). Ids are `l<n>-<slug>`; practice sheet ones are `l<n>-s<q>-<slug>`.
- **Practice sheet questions** in a quiz: end the prompt with `(Practice sheet Q<n>)` and file them under a normal lecture topic (not a "Sheet: ..." topic). If several questions use the same sheet code (a function or class), put that code in the first question of the group and have later ones refer back to it.
- A new lecture, or a new course, needs an entry in `COURSES` in `site/src/lib/courses.ts`, or it won't appear on the site. `/new-lecture <course> <n>` does the whole job (entry, note, quiz, FAQ, checks) and also sets up a new course.
- Validate content changes with `cd site && npm run check && npm run build`. `check` runs `scripts/check-content.mjs [course n]`: quiz ids removed since HEAD (run before committing), mcq answer range, sheet tag format, `COURSES` entries and unregistered course folders, no PDF/docx in `site/`. CI runs it too.

## Git

Conventional commits with a scope, for example `docs(cs505-lecture-2): ...`, `feat(site): ...`, `fix(site): ...`, `chore(ci): ...`. Use `docs(<course>-lecture-<n>)` for content and `site` for code under `site/`.

## Site (`site/`)

Run npm scripts from `site/`. Needs Node >= 22.23.4 (CI uses 24). `npm run check -- cs505 6` also requires CS505 lecture 6 to be complete.

There is no test suite or linter. `npm run build` is the main check: it validates every content file against the Zod schemas in `site/src/content.config.ts`, and `npm run check` covers what the schemas can't.

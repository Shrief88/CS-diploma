# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

CS505 (C++ data structures) study repo: an Obsidian vault of course content, plus a static Astro site in `site/` that publishes it. The vault is the source of truth; `site/` only renders it.

## Layout

| Folder | What it holds |
|---|---|
| `Notes/CS505/` | Lecture notes (Obsidian Markdown). Frontmatter must include `lecture: <n>` (number). |
| `ExamPrep/Lecture <n> - Exam Prep.md` | Exam problem-solving page per lecture (shown as the "Exam prep" tab). Frontmatter needs `lecture: <n>`. |
| `Quizzes/lecture-<n>.json` | Quiz per lecture: `{ lecture, questions: [...] }` |
| `FAQ/lecture-<n>.json` | FAQ per lecture: `{ lecture, items: [{ topic, q, a, code? }] }` |
| `Lectures/` | Course slide PDFs. Reference material only. |
| `Sheet/` | Practice sheet (.docx). Reference material only. |
| `site/` | Astro site (see below). |
| `.github/workflows/deploy.yml` | Deploys the site to Cloudflare Pages. |
| `.claude/launch.json` | Dev-server launch config. |

## Rules

- Edit content in `Notes/`, `ExamPrep/`, `Quizzes/` and `FAQ/`, never inside `site/`. Don't duplicate content into `site/`.
- **Never publish the slide PDFs** in `Lectures/` (or the `Sheet/` docx). The site is public and these are course material: don't link to them or copy them into `site/`.
- Notes are Obsidian-flavoured: callouts (`> [!type] Title`), `[[Lecture N ...]]` wikilinks and ```` ```mermaid ```` fences are all supported by the site's remark plugins.
- Quiz and FAQ strings are not Markdown; only `` `code` `` and `**bold**` render. **Keep quiz question `id`s stable**, because users' saved answers are keyed on them.
- **Practice sheet questions** in a quiz: end the prompt with `(Practice sheet Q<n>)` and file them under a normal lecture topic (not a "Sheet: ..." topic). If several questions use the same sheet code (a function or class), put that code in the first question of the group and have later ones refer back to it.
- A new lecture also needs an entry in `site/src/lib/lectures.ts`, or it won't appear on the site.
- Validate content changes with `cd site && npm run build`.

## Git

Conventional commits with a scope, for example `docs(lecture-2): ...`, `feat(site): ...`, `fix(site): ...`, `chore(ci): ...`. Use `docs(lecture-<n>)` for content and `site` for code under `site/`.

## Site (`site/`)

Static Astro site (Astro 7, strict TS). Run these from `site/`:

```bash
npm install
npm run dev       # http://localhost:4321 (also wired up in ../.claude/launch.json)
npm run build     # static output in dist/
npm run preview   # serve the built dist/
```

There is no test suite or linter. `npm run build` is the check: Astro validates every content file against the Zod schemas in `src/content.config.ts` and fails the build on a schema error. That file loads the `notes`, `examPrep`, `quizzes` and `faq` collections from `../Notes/CS505`, `../ExamPrep`, `../Quizzes` and `../FAQ`.

### How a lecture is assembled

- `src/lib/lectures.ts` holds the hard-coded `LECTURES` list (number and title). This is the master list: a lecture appears on the site only if it is here. `lectureStatus()` joins each entry to its note/quiz/faq by the `lecture` number in the content, not by filename.
- `src/pages/lectures/[n]/index.astro` is generated for every lecture; with no note it shows a "not written yet" empty state. `quiz.astro` and `faq.astro` only generate paths for lectures that have that content, and `LectureHeader.astro` hides the tabs that don't exist.
- `src/pages/lectures/[n]/exam-prep.astro` only generates paths for lectures with an `ExamPrep` file. `index.astro` and `exam-prep.astro` share `components/ArticleLayout.astro` (article + "On this page" TOC).
- Adding a lecture means: add it to `LECTURES`, then add whichever of note/exam prep/quiz/faq exist.

### Markdown pipeline (Obsidian compatibility)

Custom remark plugins in `src/plugins/`, registered in `astro.config.mjs`:

- `remark-mermaid.mjs`: turns ```` ```mermaid ```` fences into `<pre class="mermaid">`. It must stay **first** in `remarkPlugins` so Shiki never highlights those blocks. `src/lib/mermaid-client.ts` lazy-loads Mermaid in the browser and re-renders on theme toggle (it keeps the source in `data-source`).
- `remark-callouts.mjs`: Obsidian `> [!type] Title` callouts; `-`/`+` suffix makes a folded/open `<details>`. Type aliases map to a small set of CSS classes (`callout-<type>`) styled in `src/styles/global.css`.
- `remark-wikilinks.mjs`: `[[Lecture N ...]]` / `[[Target|Label]]` becomes a link to `/lectures/N/` (a target containing "Exam Prep", e.g. `[[Lecture 3 - Exam Prep]]`, links to `/lectures/N/exam-prep/`); any other wikilink target renders as plain text.

### Quiz and FAQ strings

Quiz/FAQ text fields go through `inlineMd()` in `src/lib/lectures.ts`, which HTML-escapes and supports only `` `code` `` and `**bold**`. `code` fields are rendered as C++ with Astro's `<Code>`.

Quiz question types (discriminated on `type`); all need `id`, `topic`, `prompt`, `explanation`, optional `code`:
- `mcq`: `options[]`, `answer` (0-based index)
- `truefalse`: `answer` (boolean)
- `output`: `accept[]`, compared ignoring case and all whitespace

### Client state

Everything is static; interactivity is inline `<script>` in each page. Quiz answers are saved in `localStorage` under `quiz:lecture-<n>`, keyed by question `id` (the home page reads the same key for progress). Changing an `id` discards that saved answer. Theme is in `localStorage.theme` and applied via `data-theme` on `<html>` before paint (in `Base.astro`); colors are CSS variables in `global.css` with light/dark sets.

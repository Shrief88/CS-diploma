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
| `site/` | Astro site (see below). |
| `.github/workflows/deploy.yml` | Deploys the site to Cloudflare Pages. |
| `scripts/check-content.mjs` | Content checker (see Rules). |
| `.claude/launch.json` | Dev-server launch config. |
| `.claude/skills/new-lecture/` | `/new-lecture` skill. |
| `.claude/skills/problem-solving/` | `/problem-solving` skill (writes or extends a lecture's `ProblemSolving` page). |
| `.claude/skills/lighthouse/` | `/lighthouse [n]` skill (Lighthouse audit of the built site, fix, re-measure). |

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

Static Astro site (Astro 7, strict TS, needs Node >= 22.23.4; CI uses 24). Run these from `site/`:

```bash
npm install
npm run dev       # http://localhost:4321 (also wired up in ../.claude/launch.json)
npm run build     # static output in dist/
npm run preview   # serve the built dist/
npm run check     # content checks (../scripts/check-content.mjs); `npm run check -- 6` also requires lecture 6 to be complete
```

There is no test suite or linter. `npm run check` covers what the schemas can't, and `npm run build` is the main check: Astro validates every content file against the Zod schemas in `src/content.config.ts` and fails the build on a schema error. That file loads the `notes`, `problemSolving`, `quizzes` and `faq` collections from `../Notes/CS505`, `../ProblemSolving`, `../Quizzes` and `../FAQ`.

### How a lecture is assembled

- `src/lib/lectures.ts` holds the hard-coded `LECTURES` list (number and title). This is the master list: a lecture appears on the site only if it is here. `lectureStatus()` joins each entry to its note/quiz/faq by the `lecture` number in the content, not by filename.
- `src/pages/lectures/[n]/index.astro` is generated for every lecture; with no note it shows a "not written yet" empty state. `quiz.astro` and `faq.astro` only generate paths for lectures that have that content, and `LectureHeader.astro` hides the tabs that don't exist.
- `src/pages/lectures/[n]/problem-solving.astro` only generates paths for lectures with a `ProblemSolving` file. `index.astro` and `problem-solving.astro` share `components/ArticleLayout.astro` (article + "On this page" TOC).
- Adding a lecture means: add it to `LECTURES`, then add whichever of note/problem solving/quiz/faq exist.

### Markdown pipeline (Obsidian compatibility)

Custom remark plugins in `src/plugins/`, registered in `astro.config.mjs`:

- `remark-mermaid.mjs`: turns ```` ```mermaid ```` fences into `<pre class="mermaid">`. It must stay **first** in `remarkPlugins` so Shiki never highlights those blocks. `src/lib/mermaid-client.ts` lazy-loads Mermaid in the browser and re-renders on theme toggle (it keeps the source in `data-source`).
- `remark-callouts.mjs`: Obsidian `> [!type] Title` callouts; `-`/`+` suffix makes a folded/open `<details>`. Type aliases map to a small set of CSS classes (`callout-<type>`) styled in `src/styles/global.css`.
- `remark-wikilinks.mjs`: `[[Lecture N ...]]` / `[[Target|Label]]` becomes a link to `/lectures/N/` (a target containing "Problem Solving", e.g. `[[Lecture 3 - Problem Solving]]`, links to `/lectures/N/problem-solving/`); any other wikilink target renders as plain text.

### Quiz and FAQ strings

Quiz/FAQ text fields go through `inlineMd()` in `src/lib/lectures.ts`, which HTML-escapes and supports only `` `code` `` and `**bold**`. `code` fields are rendered as C++ with Astro's `<Code>`.

Quiz question types (discriminated on `type`); all need `id`, `topic`, `prompt`, `explanation`, optional `code`:
- `mcq`: `options[]`, `answer` (0-based index)
- `truefalse`: `answer` (boolean)
- `output`: `accept[]`, compared ignoring case and all whitespace

### Client state

Everything is static; interactivity is inline `<script>` in each page. Quiz answers are saved in `localStorage` under `quiz:lecture-<n>`, keyed by question `id` (the home page reads the same key for progress). Changing an `id` discards that saved answer. Theme is in `localStorage.theme` and applied via `data-theme` on `<html>` before paint (in `Base.astro`); colors are CSS variables in `global.css` with light/dark sets.

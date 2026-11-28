# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install
npm run dev       # http://localhost:4321 (also wired up in ../.claude/launch.json)
npm run build     # static output in dist/
npm run preview   # serve the built dist/
```

There is no test suite or linter. `npm run build` is the check: Astro validates every content file against the Zod schemas in `src/content.config.ts` and fails the build on a schema error.

## Architecture

A static Astro site (Astro 7, strict TS) for the CS506 C++ data structures course. **The content does not live in `site/`.** It lives one folder up, and the Obsidian vault there is the source of truth:

| Collection | Source (relative to `site/`) | Notes |
|---|---|---|
| `notes` | `../Notes/CS506/*.md` | Obsidian Markdown; frontmatter must include `lecture: <n>` (number) |
| `quizzes` | `../Quizzes/lecture-<n>.json` | `{ lecture, questions: [...] }` |
| `faq` | `../FAQ/lecture-<n>.json` | `{ lecture, items: [{ topic, q, a, code? }] }` |
| slides | `../Lectures/*.pdf` | served at `/slides/` via the `public/slides -> ../../Lectures` symlink |

Edit content in those folders, not in `site/`. Nothing in `site/` should duplicate them.

### How a lecture is assembled

- `src/lib/lectures.ts` holds the hard-coded `LECTURES` list (number, title, exact PDF filename). This is the master list: a lecture appears on the site only if it is here. `lectureStatus()` joins each entry to its note/quiz/faq by the `lecture` number in the content, not by filename.
- `src/pages/lectures/[n]/index.astro` is generated for every lecture; with no note it shows an empty state linking to the PDF. `quiz.astro` and `faq.astro` only generate paths for lectures that have that content, and `LectureHeader.astro` hides the tabs that don't exist.
- Adding a lecture means: add it to `LECTURES` (PDF name must match the file in `../Lectures` exactly, including odd spacing), then add whichever of note/quiz/faq exist.

### Markdown pipeline (Obsidian compatibility)

Custom remark plugins in `src/plugins/`, registered in `astro.config.mjs`:

- `remark-mermaid.mjs`: turns ```` ```mermaid ```` fences into `<pre class="mermaid">`. It must stay **first** in `remarkPlugins` so Shiki never highlights those blocks. `src/lib/mermaid-client.ts` lazy-loads Mermaid in the browser and re-renders on theme toggle (it keeps the source in `data-source`).
- `remark-callouts.mjs`: Obsidian `> [!type] Title` callouts; `-`/`+` suffix makes a folded/open `<details>`. Type aliases map to a small set of CSS classes (`callout-<type>`) styled in `src/styles/global.css`.
- `remark-wikilinks.mjs`: `[[Lecture N ...]]` / `[[Target|Label]]` becomes a link to `/lectures/N/`; any other wikilink target renders as plain text.

### Quiz and FAQ strings

Quiz/FAQ text fields are not Markdown. They go through `inlineMd()` in `src/lib/lectures.ts`, which HTML-escapes and supports only `` `code` `` and `**bold**`. `code` fields are rendered as C++ with Astro's `<Code>`.

Quiz question types (discriminated on `type`); all need `id`, `topic`, `prompt`, `explanation`, optional `code`:
- `mcq`: `options[]`, `answer` (0-based index)
- `truefalse`: `answer` (boolean)
- `output`: `accept[]`, compared ignoring case and all whitespace

### Client state

Everything is static; interactivity is inline `<script>` in each page. Quiz answers are saved in `localStorage` under `quiz:lecture-<n>`, keyed by question `id` (the home page reads the same key for progress). **Keep question `id`s stable**, since changing one discards that saved answer. Theme is in `localStorage.theme` and applied via `data-theme` on `<html>` before paint (in `Base.astro`); colors are CSS variables in `global.css` with light/dark sets.

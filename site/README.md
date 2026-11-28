# CS506 Study site

Static Astro site built from the study content one folder up:

| Content | Lives in | Format |
|---|---|---|
| Notes | `../Notes/CS506/*.md` | Obsidian Markdown. Frontmatter needs `lecture: <n>`. Callouts, `[[Lecture N ...]]` links and Mermaid all render. |
| Quizzes | `../Quizzes/lecture-<n>.json` | `{ "lecture": n, "questions": [...] }` |
| Common questions | `../FAQ/lecture-<n>.json` | `{ "lecture": n, "items": [{ "topic", "q", "a", "code?" }] }` |
| Slides | `../Lectures/*.pdf` | Served at `/slides/` through the `public/slides` symlink |

The lecture list (titles and PDF names) is in `src/lib/lectures.ts`.

## Quiz question types

All types need `id` (unique, keep it stable so saved progress survives), `topic`, `prompt` and `explanation`. `code` is optional and shown as C++.

- `mcq`: `options` (array), `answer` (0-based index)
- `truefalse`: `answer` (`true` / `false`)
- `output`: `accept` (array of accepted strings; compared ignoring case and spaces)

Strings support `` `code` `` and `**bold**`.

## Commands

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # static site in dist/
```

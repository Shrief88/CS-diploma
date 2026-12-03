# CS505 Study site

Static Astro site built from the study content one folder up:

| Content          | Lives in                                             | Format                                                                                                                                  |
| ---------------- | ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Notes            | `../Notes/CS505/Lecture <n> - <Title>.md`            | Obsidian Markdown. Frontmatter needs `lecture: <n>`, matching the filename. Callouts, `[[Lecture N ...]]` links and Mermaid all render. |
| Problem solving  | `../ProblemSolving/Lecture <n> - Problem Solving.md` | Same Markdown as notes; shown as the lecture's "Problem solving" tab. Frontmatter needs `lecture: <n>`.                                 |
| Quizzes          | `../Quizzes/lecture-<n>.json`                        | `{ "lecture": n, "questions": [...] }`                                                                                                  |
| Common questions | `../FAQ/lecture-<n>.json`                            | `{ "lecture": n, "items": [{ "topic", "q", "a", "code?" }] }`                                                                           |

The lecture list (numbers and titles) is in `src/lib/lectures.ts`; a lecture only appears on the site if it is listed there. The slide PDFs in `../Lectures` and the practice sheet in `../Sheet` are deliberately not published, since the site is public.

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
npm run preview  # serve the built dist/
npm run check    # content checks (../scripts/check-content.mjs); `npm run check -- <n>` also requires lecture n to be complete
```

Requires Node >= 22.23.4 (Astro 7). Run `npm run check && npm run build` before committing content changes; CI runs both.

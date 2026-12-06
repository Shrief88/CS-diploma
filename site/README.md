# CS Diploma site

Static Astro site built from the course folders one level up. Each course lives in `../<CODE>/` (e.g. `../CS505/`) and is listed in `src/lib/courses.ts`:

| Content          | Lives in                                                    | Format                                                                                                                                                       |
| ---------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Notes            | `../<CODE>/Notes/Lecture <n> - <Title>.md`                  | Obsidian Markdown. Frontmatter needs `lecture: <n>`, matching the filename. Callouts, `[[Lecture N ...]]` links (within the same course) and Mermaid render. |
| Problem solving  | `../<CODE>/ProblemSolving/Lecture <n> - Problem Solving.md` | Same Markdown as notes; shown as the lecture's "Problem solving" tab. Frontmatter needs `lecture: <n>`.                                                      |
| Quizzes          | `../<CODE>/Quizzes/lecture-<n>.json`                        | `{ "lecture": n, "questions": [...] }`                                                                                                                       |
| Common questions | `../<CODE>/FAQ/lecture-<n>.json`                            | `{ "lecture": n, "items": [{ "topic", "q", "a", "code?" }] }`                                                                                                |

`src/lib/courses.ts` holds each course's code, title, description, code language and lecture list; a course or lecture only appears on the site if it is listed there. Pages live at `/` (courses), `/<code>/` (lectures) and `/<code>/lectures/<n>/...`, with the code lowercased. The slide PDFs in `../<CODE>/Lectures` and practice sheets in `../<CODE>/Sheet` are deliberately not published, since the site is public.

## Quiz question types

All types need `id` (unique within the quiz, keep it stable so saved progress survives), `topic`, `prompt` and `explanation`. `code` is optional and highlighted in the course's `lang`.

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
npm run check    # content checks (../scripts/check-content.mjs); `npm run check -- cs505 <n>` also requires that lecture to be complete
```

Requires Node >= 22.23.4 (Astro 7). Run `npm run check && npm run build` before committing content changes; CI runs both.

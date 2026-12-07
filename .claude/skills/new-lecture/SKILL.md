---
name: new-lecture
description: Add a new lecture to a course (note, quiz, FAQ, site entry) from its slides and practice sheet, or start a new course with its first lecture. Use when the user says "add lecture N", "new lecture" or "new course", or runs /new-lecture.
argument-hint: <course> <n> [title]
---

# New lecture

Add a lecture from `$ARGUMENTS` (a course code such as `CS505`, a lecture number, optionally a title): the note, the quiz and the FAQ, plus its entry in the site's course list. If only a number is given and there is exactly one course in `COURSES`, use that course; otherwise ask. The vault is the source of truth; never write content inside `site/`.

Below, `<C>` is the course folder at the repo root, spelled exactly as its `code` in `site/src/lib/courses.ts` (e.g. `CS505`).

## 1. Gather the sources

1. **Slides.** Find the PDF in `<C>/Lectures/` for lecture `<n>`. Read the whole PDF with the Read tool (in page ranges of 20 or fewer). If there is no PDF for this lecture, stop and ask the user for the material.
2. **Practice sheet.** For each `.docx` in `<C>/Sheet/` (a course may have none), convert it to text:
   ```bash
   textutil -convert txt -stdout "<C>/Sheet/<file>.docx"
   ```
   The sheet is split by headings like `Lecture 4 Stacks`, with numbered questions under each, and the answer guide repeats the same headings further down. Take the questions under the heading for lecture `<n>` **and** their answers from the guide. The file name hints at the range covered (`Lectures 1-4`), but trust the headings inside. If no sheet covers this lecture, say so in the note (see below) and carry on.
3. **Title.** Use the title from the arguments, otherwise the slides' title. It becomes the lecture's title in `COURSES` and the note's file name.
4. **Template.** Read [note-template.md](note-template.md) in full. It defines the note's structure, the callouts, and the writing style that the note, quiz and FAQ all follow. Don't use earlier lectures as a guide to structure or length. Open the previous lecture's note only for its file name (for the nav line) and for the terms it already uses, so the two lectures stay consistent.

Never copy the PDF or docx anywhere, never link to them, and never paste slides verbatim at length: explain in our own words, keeping the slides' code where it is the subject.

## 2. Register the lecture

Add `{ n: <n>, title: '<Title>' }` to the course's `lectures` in `COURSES` (`site/src/lib/courses.ts`), in number order. Without it the lecture does not appear on the site.

**New course:** if `<C>` isn't in `COURSES` yet, ask the user for the code, title and language if the slides don't make them clear. Then add an entry (`code`, `title`, a one-sentence `description`, `lang` (the Shiki language for quiz/FAQ code, e.g. `cpp`, `python`, `java`), `lectures`) and create `<C>/` with `Notes/`, `Quizzes/`, `FAQ/` and, if the user has them, `Lectures/` and `Sheet/`. Copy `CS505/.obsidian/` to `<C>/.obsidian/` so the course opens as its own Obsidian vault. The course appears at `/<code lowercased>/`.

Also update the previous lecture's note: its nav line (`Previous: ... · Next: ...`) should gain `Next: [[Lecture <n> - <Title>]]`.

## 3. Write the note: `<C>/Notes/Lecture <n> - <Title>.md`

Copy the skeleton in [note-template.md](note-template.md), fill in every placeholder, and delete its HTML comments. Keep its section order and fixed section names: the summary, nav line and "Where the material comes from" callout at the top, numbered topic sections in the slides' order, `Practice sheet` only if the sheet covers this lecture, and `Cheat sheet` last. The frontmatter's `lecture` number is what joins the note to the site, not the file name.

The note explains the lecture. Don't add a self-test, FAQ or "Pitfalls" section: testing belongs in the quiz, points of confusion in the FAQ, and extra problems on the Problem solving page.

## 4. Write the quiz: `<C>/Quizzes/lecture-<n>.json`

```json
{ "lecture": <n>, "questions": [ ... ] }
```

Size it by coverage, not to a number: at least one question for every topic section in the note, two or three for the core ones (the main operations and traces), and at least one for every practice sheet question. Stop once everything is covered; don't pad. As a sanity check, a short lecture lands around 15 to 25 questions and a heavy one around 35 to 50. Order the questions like the note and mix `mcq`, `truefalse` and `output`. Prompts and explanations follow the writing style in [note-template.md](note-template.md). Every question has `id`, `type`, `topic`, `prompt`, `explanation`, and optional `code` (highlighted in the course's `lang`).

- `mcq`: `options[]` (2 or more) and `answer`, a 0-based index into `options`. Vary which position is correct.
- `truefalse`: `answer` is a boolean.
- `output`: `accept[]`, compared ignoring case and **all** whitespace, so list the reasonable spellings (`"2 3 4"`, `"2,3,4"`).
- **ids**: `l<n>-<short-kebab-slug>`, unique within the file (saved answers are stored per course, so ids only need to be unique within a course's lecture). Sheet questions use `l<n>-s<q>-<slug>` (for example `l4-s18-a`). Once published, an id must never change: saved answers are keyed on it.
- **topics**: short lecture topics (`"Circular array"`, `"Linked queue"`), a handful per lecture. Never a `"Sheet: ..."` topic.
- **Strings are not Markdown.** Only `` `code` `` and `**bold**` render; no links, lists or headings.
- **Practice sheet questions**: turn each sheet question into one or more quiz questions. End each prompt with `(Practice sheet Q<q>)` and file it under the normal lecture topic it tests. When several questions share the same sheet code (a function or class), put the code in the first question of the group and have the later ones refer back to it ("Using the `pop` from the previous question, ...").
- Explanations say **why**, not just the answer.

## 5. Write the FAQ: `<C>/FAQ/lecture-<n>.json`

```json
{ "lecture": <n>, "items": [ { "topic": "...", "q": "...", "a": "...", "code": "optional code" } ] }
```

One item for each real point of confusion: the questions a student actually gets stuck on (why does this work, what's the difference between X and Y, common bugs, what the exam might ask). Don't pad; a short lecture may need around 8 items and a heavy one around 20. Same string rules and writing style as the quiz. Group by a few topics (`"Basics"`, `"Implementation"`, ...), and include sheet-related confusions if the sheet covers the lecture.

## 6. Run the checks

From the repo root:

```bash
node scripts/check-content.mjs <C> <n>
cd site && npm run build
```

`scripts/check-content.mjs` catches what the schema doesn't: the `COURSES` entry (and a course folder that isn't registered), frontmatter and JSON `lecture` numbers, duplicate or badly prefixed ids, mcq `answer` out of range, empty `accept`, the sheet suffix format, quiz ids that existed in `HEAD` but are now gone (any course or lecture), and PDFs or docx files inside `site/`. The build validates every file against the Zod schemas and renders the Markdown.

Fix every failure and rerun both until they pass. Then report: files created or changed, question and FAQ counts, which sheet questions were used (or that none cover the lecture), and anything in the slides you corrected or had to fill in. Don't commit unless asked; if asked, use `docs(<c>-lecture-<n>): ...` with the course lowercased, e.g. `docs(cs505-lecture-6): ...` (plus the `site/src/lib/courses.ts` change in the same commit).

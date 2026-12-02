---
name: new-lecture
description: Add a new CS505 lecture to the vault and site - the lecture note, quiz and FAQ - written from the lecture slide PDF and any practice sheet questions that cover it, then run the content checks and the site build. Use when the user says "add lecture N", "new lecture", "write up lecture N", or runs /new-lecture.
argument-hint: <n> [title]
---

# New lecture

Add lecture `$ARGUMENTS` (a number, optionally followed by a title) to the course: the note, the quiz and the FAQ, plus its entry in the site's lecture list. The vault is the source of truth; never write content inside `site/`.

## 1. Gather the sources

1. **Slides.** Find the PDF in `Lectures/` for lecture `<n>`. Read the whole PDF with the Read tool (in page ranges of 20 or fewer). If there is no PDF for this lecture, stop and ask the user for the material.
2. **Practice sheet.** For each `.docx` in `Sheet/`, convert it to text:
   ```bash
   textutil -convert txt -stdout "Sheet/<file>.docx"
   ```
   The sheet is split by headings like `Lecture 4 Stacks`, with numbered questions under each, and the answer guide repeats the same headings further down. Take the questions under the heading for lecture `<n>` **and** their answers from the guide. The file name hints at the range covered (`Lectures 1-4`), but trust the headings inside. If no sheet covers this lecture, say so in the note (see below) and carry on.
3. **Title.** Use the title from the arguments, otherwise the slides' title. It becomes the `LECTURES` title and the note's file name.
4. **Style reference.** Skim the previous lecture's note, quiz and FAQ (for example `Notes/CS505/Lecture <n-1> - *.md`, `Quizzes/lecture-<n-1>.json`, `FAQ/lecture-<n-1>.json`) and match their tone, depth and structure. Earlier lectures that used the sheet (1 to 4) show how sheet questions are woven in.

Never copy the PDF or docx anywhere, never link to them, and never paste slides verbatim at length: explain in our own words, keeping the slides' code where it is the subject.

## 2. Register the lecture

Add `{ n: <n>, title: '<Title>' }` to `LECTURES` in `site/src/lib/lectures.ts`, in number order. Without it the lecture does not appear on the site.

Also update the previous lecture's note: its nav line (`Previous: ... · Next: ...`) should gain `Next: [[Lecture <n> - <Title>]]`.

## 3. Write the note: `Notes/CS505/Lecture <n> - <Title>.md`

Frontmatter (the `lecture` number is what joins it to the site, not the file name):

```yaml
---
tags: [cs505, cpp, <topic tags>, data-structures]
course: "CS505"
lecture: <n>
date: <today, YYYY-MM-DD>
source: "<exact PDF file name>"
---
```

Structure, following the earlier notes:

- `# Lecture <n>: <Title>`
- `> [!summary] One-line version` callout.
- Nav line: `Previous: [[Lecture <n-1> - <Title>]]`.
- `> [!info] Where the material comes from` callout: which sections follow the slides, which code is ours (for example member function bodies the slides only declare), and which section comes from the practice sheet with its question numbers. If no sheet covers the lecture, say "This lecture has **no practice sheet questions**." Note any slide errors you corrected.
- `---`, then numbered `## <k>. ...` sections that follow the slides' order. Use tables for comparisons, ```` ```cpp ```` blocks for code, ```` ```mermaid ```` for diagrams, and callouts (`[!tip]`, `[!warning]`, `[!example]`) where they help. Use `[[Lecture N - Title]]` wikilinks to earlier lectures.
- If the sheet covers this lecture: a `## <k>. Practice sheet: ...` section that works through each sheet question with the answer and the reasoning. Where the sheet's rules differ from the slides, add a `[!warning]` that says so and which rule to use.
- `## Quick self-test` and `## Cheat sheet` at the end.

Write `nullptr`, not `NULL` (say once that the slides use `NULL` if they do).

## 4. Write the quiz: `Quizzes/lecture-<n>.json`

```json
{ "lecture": <n>, "questions": [ ... ] }
```

Aim for roughly 40 to 55 questions, ordered like the note, mixing `mcq`, `truefalse` and `output`. Every question has `id`, `type`, `topic`, `prompt`, `explanation`, and optional `code` (C++, rendered with highlighting).

- `mcq`: `options[]` (2 or more) and `answer`, a 0-based index into `options`. Vary which position is correct.
- `truefalse`: `answer` is a boolean.
- `output`: `accept[]`, compared ignoring case and **all** whitespace, so list the reasonable spellings (`"2 3 4"`, `"2,3,4"`).
- **ids**: `l<n>-<short-kebab-slug>`, unique within the file. Sheet questions use `l<n>-s<q>-<slug>` (for example `l4-s18-a`). Once published, an id must never change: saved answers are keyed on it.
- **topics**: short lecture topics (`"Circular array"`, `"Linked queue"`), a handful per lecture. Never a `"Sheet: ..."` topic.
- **Strings are not Markdown.** Only `` `code` `` and `**bold**` render; no links, lists or headings.
- **Practice sheet questions**: turn each sheet question into one or more quiz questions. End each prompt with `(Practice sheet Q<q>)` and file it under the normal lecture topic it tests. When several questions share the same sheet code (a function or class), put the code in the first question of the group and have the later ones refer back to it ("Using the `pop` from the previous question, ...").
- Explanations say **why**, not just the answer.

## 5. Write the FAQ: `FAQ/lecture-<n>.json`

```json
{ "lecture": <n>, "items": [ { "topic": "...", "q": "...", "a": "...", "code": "optional C++" } ] }
```

About 15 to 25 items: the questions a student actually gets stuck on (why does this work, what's the difference between X and Y, common bugs, what the exam might ask). Same string rules as the quiz. Group by a few topics (`"Basics"`, `"Implementation"`, ...), and include sheet-related confusions if the sheet covers the lecture.

## 6. Run the checks

From the repo root:

```bash
node scripts/check-content.mjs <n>
cd site && npm run build
```

`scripts/check-content.mjs` catches what the schema doesn't: the `LECTURES` entry, frontmatter and JSON `lecture` numbers, duplicate or badly prefixed ids, mcq `answer` out of range, empty `accept`, the sheet suffix format, quiz ids that existed in `HEAD` but are now gone (any lecture), and PDFs or docx files inside `site/`. The build validates every file against the Zod schemas and renders the Markdown.

Fix every failure and rerun both until they pass. Then report: files created or changed, question and FAQ counts, which sheet questions were used (or that none cover the lecture), and anything in the slides you corrected or had to fill in. Don't commit unless asked; if asked, use `docs(lecture-<n>): ...` (plus the `site/src/lib/lectures.ts` change in the same commit).

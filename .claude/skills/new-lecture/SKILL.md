---
name: new-lecture
description: Add a new lecture to a course (note, quiz, FAQ, practice sheet answers, Egyptian Arabic translations, site entry) from its slides and practice sheet, or start a new course with its first lecture. Use when the user says "add lecture N", "new lecture" or "new course", or runs /new-lecture.
argument-hint: <course> <n> [title] [--no-review] [--no-arabic] [--effort <role>=<level>]
---

# New lecture

Add a lecture from `$ARGUMENTS` (strip any `--no-review`, `--no-arabic`, and `--effort <role>=<level>` flags first; the remaining arguments are a course code such as `CS505`, a lecture number, and optionally a title): the note, the quiz and the FAQ, the practice sheet's worked answers on the Problem solving page, its entry in the site's course list, and—unless `--no-arabic` is passed—its Egyptian Arabic translations (via [../translate-arabic/SKILL.md](../translate-arabic/SKILL.md) once the English content is finalized). If only a number is given and there is exactly one course in `COURSES`, use that course; otherwise ask. The vault is the source of truth; never write content inside `site/`.

Below, `<C>` is the course folder at the repo root, spelled exactly as its `code` in `site/src/lib/courses.ts` (e.g. `CS505`).

**Writer and reviewers.** Unless the arguments include `--no-review`, run this skill through [review-workflow.md](review-workflow.md): one model writes the English draft, two reviewers check accuracy and style & pedagogy in parallel (scope in step 9), and after English revisions settle, the Arabic phase runs through [../translate-arabic/review-workflow.md](../translate-arabic/review-workflow.md) (unless `--no-arabic`). Read it before step 1.

## 1. Gather the sources

1. **Course guide.** If `<C>/COURSE.md` exists, read it first for the course's code/notation conventions, slide and sheet layout, and problem-solving focus.
2. **Slides.** Find all PDFs in `<C>/Lectures/` for lecture `<n>` (some lectures span multiple decks). If there is no PDF for this lecture, stop and ask the user for the material. Read every PDF in full with a tool that shows pages visually when available (Claude's `Read` tool in page ranges of 20 or fewer, or Antigravity's `read_file`), so diagrams and pasted code screenshots count. Otherwise (for example, on Codex), extract the full deck to stdout with `pdftotext "<pdf>" -` (pages are separated by form-feeds `\f`; verify the total with `pdfinfo`), create a fresh scratch directory with `mktemp -d /tmp/slide-XXXXXX`, selectively render only pages with diagrams, sparse/image-only content, or jumbled layout (`pdftoppm -png -r 120 -f <p> -l <p> "<pdf>" "$tmp/slide"`), and inspect those PNGs. If `pdftoppm` cannot run or `/tmp` is not writable in the sandbox, verify from `pdftotext` and explicitly report which diagram slides could not be visually checked. List multiple slide PDFs comma-separated in the note's `source:` frontmatter.
3. **Practice sheet.** Check `<C>/Sheet/` (a course may have none). Follow `<C>/COURSE.md` and `<C>/Sheet/map.md` first if either exists. Otherwise:
   - For `.docx` files, convert to text with `textutil -convert txt -stdout "<C>/Sheet/<file>.docx"` and take the questions under the heading for lecture `<n>` **and** their answers from the answer guide (trust the headings inside over the filename range).
   - For `.pdf` files matching lecture `<n>` (including companion answer-key PDFs), read them using the same visual PDF rule as slides above.

   If no sheet covers this lecture, say so in the note (see below) and carry on.
4. **Title.** Use the title from the arguments, otherwise the slides' title. It becomes the lecture's title in `COURSES` and the note's file name.
5. **Template.** Read [note-template.md](note-template.md) in full. It defines the note's structure, callouts, note pedagogy, and the shared writing style that the note, quiz and FAQ all follow. Don't use earlier lectures as a guide to structure or length. Open the previous lecture's note only for its file name (for the nav line) and for the terms it already uses, so the two lectures stay consistent.

Never copy the PDF or docx anywhere, never link to them, and never paste slides verbatim at length: explain in our own words, keeping the slides' code where it is the subject.

## 2. Register the lecture

Add `{ n: <n>, title: '<Title>' }` to the course's `lectures` in `COURSES` (`site/src/lib/courses.ts`), in number order. Without it the lecture does not appear on the site.

**New course:** if `<C>` isn't in `COURSES` yet, ask the user for the code, title and language if `<C>/COURSE.md` or the slides don't make them clear. Then add an entry (`code`, `title`, a one-sentence `description`, `lang` (the default Shiki language for quiz/FAQ code, e.g. `cpp`, `python`, `java`, `text`), `lectures`), create `<C>/COURSE.md` if missing (documenting the course's code conventions and slide/sheet layout), and create `<C>/` with `Notes/`, `Notes/ar/`, `Quizzes/`, `FAQ/`, `ProblemSolving/`, `ProblemSolving/ar/` and, if the user has them, `Lectures/` and `Sheet/`. Copy `CS505/.obsidian/` to `<C>/.obsidian/` so the course opens as its own Obsidian vault. The course appears at `/<code lowercased>/`.

Also update the previous lecture's note: its nav line (`Previous: ... · Next: ...`) should gain `Next: [[Lecture <n> - <Title>]]`. If the previous lecture has an Arabic note (`<C>/Notes/ar/Lecture <n-1> - <PrevTitle> (ar).md`), add `اللي بعدها: [[Lecture <n> - <Title>]]` to its nav line too and refresh its `source_hash` (`node scripts/source-hash.mjs <C> <n-1>`) so `check-content.mjs` doesn't report it as stale.

## 3. Write the note: `<C>/Notes/Lecture <n> - <Title>.md`

Follow [note-template.md](note-template.md) for the note's structure, pedagogy, callouts, writing style, and what belongs in the note versus the quiz, FAQ, and Problem solving page. The practice sheet's answers go on the Problem solving page (step 6), not here. The frontmatter's `lecture` number is what joins the note to the site, not the file name.

## 4. Write the quiz: `<C>/Quizzes/lecture-<n>.json`

```json
{ "lecture": <n>, "questions": [ ... ] }
```

Size it by coverage, not to a number: at least one question for every topic section in the note, two or three for the core ones (the main operations and traces), and at least one for every practice sheet question. Stop once everything is covered; don't pad. As a sanity check, a short lecture lands around 15 to 25 questions and a heavy one around 35 to 50. Order the questions like the note and mix `mcq`, `truefalse` and `output`. Prompts and explanations follow the writing style in [note-template.md](note-template.md). Every question has `id`, `type`, `topic`, `prompt`, `explanation`, and optional `code` (highlighted in the course's `lang`, or `codeLang` when an individual snippet uses a different language such as `"c"` or `"text"` for pseudocode).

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
{ "lecture": <n>, "items": [ { "topic": "...", "q": "...", "a": "...", "code": "optional code", "codeLang": "optional Shiki lang override" } ] }
```

One item for each real point of confusion: the follow-up questions a student gets stuck on or looks up quickly (why does this work, what's the difference between X and Y, edge cases, common bugs, what the exam might ask). Overlap with concepts explained in the note is fine; the FAQ is a quick Q&A reference, never a reason to leave core explanations out of the note. Don't pad; a short lecture may need around 8 items and a heavy one around 20. Same string rules and writing style as the quiz: write natural, direct explanations (avoid clipped spec-sheet lines) and include a short `"code"` snippet whenever a confusion involves syntax, pointer order, or a common bug. Group by a few topics (`"Basics"`, `"Implementation"`, ...), and include sheet-related confusions if the sheet covers the lecture.

## 6. Write the sheet answers: `<C>/ProblemSolving/Lecture <n> - Problem Solving.md`

Only if the sheet covers this lecture; otherwise skip this step and leave the "Problem solving" link out of the note's nav line.

Read [problem-template.md](../problem-solving/problem-template.md) and write only its frontmatter, the `# Lecture <n>: Problem solving` heading and its `Practice sheet` section: one `###` per sheet question, in the sheet's order, with the worked answer. Leave out the other sections; `/problem-solving <C> <n>` adds the classic problems around it later and keeps this section. If the page already exists, add the `Practice sheet` section in its place in the template's order without touching the rest.

## 7. Run the checks

From the repo root:

```bash
node scripts/check-content.mjs <C> <n>
node scripts/check-code.mjs <C> <n>
cd site && npm run diagrams && npm run build && npm run check:links
```

**Rewriting a lecture:** if the user deleted this lecture's old content to have it rewritten (its quiz is still in `HEAD` but gone from the working tree), add `--allow-removed-ids` to the first command. The old quiz ids then show as a warning instead of failing the check. Never fix that failure by renaming new questions to old ids or by adding the old questions back. Without that deletion, an id removed since `HEAD` is a real failure: fix it. If old `Notes/ar/` or `ProblemSolving/ar/` files for this lecture are still on disk and `check-content.mjs` flags a fenced-block mismatch against the rewritten English files, leave them for step 8 (Arabic translation) to replace rather than reverting English changes—or update/remove the stale `ar/` files when `--no-arabic` is passed.

`scripts/check-content.mjs` catches what the schema doesn't: the `COURSES` entry (and a course folder that isn't registered), frontmatter and JSON `lecture` numbers, duplicate or badly prefixed ids, mcq `answer` out of range, empty `accept`, the sheet suffix format, quiz ids that existed in `HEAD` but are now gone (any course or lecture), and PDFs or docx files inside `site/`. `scripts/check-code.mjs` compiles and runs standalone C and C++ quiz `output` snippets against `accept` (using each question's `codeLang`, else the course `lang`) and compiles every ```` ```c ```` and ```` ```cpp ```` block with `int main` in Notes and ProblemSolving (see `Code` in [note-template.md](note-template.md) for skipping intentional failure demos). `npm run diagrams` renders new or changed Mermaid blocks to `site/public/diagrams/` (commit the SVGs with the lecture; the build fails without them), `npm run build` validates every file against the Zod schemas and renders the Markdown, and `npm run check:links` catches broken internal links or `#anchors` in `site/dist`.

Fix every failure and rerun all checks until they pass. After step 8 (Arabic translation, unless `--no-arabic`), report: files created or changed (English and Arabic), question and FAQ counts (including Arabic translation counts, or note `--no-arabic`), which sheet questions were used in the quiz and worked on the Problem solving page (or that none cover the lecture), any new terms added to `ARABIC.md`, that `/problem-solving <C> <n>` can add the classic problems, and anything in the slides you corrected or had to fill in. Don't commit unless asked; if asked, use `docs(<c>-lecture-<n>): ...` with the course lowercased, e.g. `docs(cs505-lecture-6): ...` (plus the `site/src/lib/courses.ts`, `ARABIC.md` and `site/public/diagrams/` changes in the same commit).

## 8. Translate to Egyptian Arabic

Skip this step only if the arguments include `--no-arabic`.

Translate the lecture's finalized English content (note, quiz explanations, FAQ items, and the Problem solving sheet answers if step 6 wrote them) by following [../translate-arabic/SKILL.md](../translate-arabic/SKILL.md) for `<C> <n>`:

- **With reviews (default):** do not translate during the initial English draft. Wait until the English review and revisions settle (step 4 of [review-workflow.md](review-workflow.md)), then run [../translate-arabic/review-workflow.md](../translate-arabic/review-workflow.md) on the finalized English files.
- **With `--no-review` (and without `--no-arabic`):** after step 7's checks pass, follow [../translate-arabic/SKILL.md](../translate-arabic/SKILL.md) directly (without Arabic review) and rerun its checks (step 6 of `translate-arabic`).

## 9. Review scope

For [review-workflow.md](review-workflow.md), the English draft is everything steps 1–6 add: the note, the quiz, the FAQ, the `COURSES` entry, and the practice sheet answers on the Problem solving page. (The Arabic review scope is defined in step 7 of [../translate-arabic/SKILL.md](../translate-arabic/SKILL.md).)

- Accuracy: checks facts, examples, traces, code, and complexity claims against the slides, practice sheet, and `<C>/COURSE.md` (conventions, notation, and `codeLang` overrides); verifies that no slide topic, diagram, or worked algorithm was dropped; checks that every quiz answer (the mcq `answer` index, the `truefalse` value, the `output` `accept` list) and its explanation are right, FAQ answers and code match the slides and sheet guide, and sheet answers are right; flags when an issue is a gap or conflict in the source rather than an error in the draft.
- Style & pedagogy: checks the note against [note-template.md](note-template.md) and `<C>/COURSE.md` (structure, section names, callouts, code/pseudocode fences, shared writing style, and note pedagogy, especially whether a first-time learner can follow the note without opening the slides); checks the quiz and FAQ against the shared writing style, `codeLang` usage, and steps 4 and 5; checks the sheet answers against [../problem-solving/problem-template.md](../problem-solving/problem-template.md) and step 6. Rewrites keep the technical meaning.

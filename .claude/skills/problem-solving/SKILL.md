---
name: problem-solving
description: Write or extend a lecture's Problem solving page (the practice sheet's worked answers and classic problems with worked solutions) in any course. Use when the user asks for problem solving or practice problems for lecture N, or runs /problem-solving.
argument-hint: <course> <n> [extra problems or focus] [--no-review] [--effort <role>=<level>]
---

# Problem solving page

Write (or extend) the problem solving page for a lecture from `$ARGUMENTS`: the first word is the course code (e.g. `CS505`), the second the lecture number; anything after that is a focus or a list of problems the user wants included. If only a number is given and `COURSES` has exactly one course, use it; otherwise ask. Below, `<C>` is the course folder at the repo root, spelled exactly as its `code` in `site/src/lib/courses.ts`. The page shows on the site as the lecture's "Problem solving" tab. The vault is the source of truth; never write content inside `site/`.

**Writer and reviewers.** Unless the arguments include `--no-review`, run this skill through [review-workflow.md](../new-lecture/review-workflow.md): one model writes, then two others review accuracy and style in parallel (scope in step 6). Read it before step 1.

## 1. Gather context

1. **Lecture.** The lecture must already exist: an entry in the course's `lectures` in `COURSES` (`site/src/lib/courses.ts`) and a note `<C>/Notes/Lecture <n> - <Title>.md`. If either is missing, stop and suggest `/new-lecture <C> <n>` first.
2. **Read the note** fully. The problems must use the structure exactly as the lecture defines it (class names, member functions, the ADT's operations), and every problem the slides or the note already work through should appear here too, marked `(slides)` in its heading.
3. **Slides.** Skim the lecture's PDF in `<C>/Lectures/` (match on the number; read with the Read tool, 20 pages or fewer per call) for any exercises or example problems the note left out.
4. **Practice sheet.** Check `<C>/Sheet/*.docx`, if any (`textutil -convert txt -stdout "<C>/Sheet/<file>.docx"`). Take every question under the lecture's heading and its answer from the answer guide further down. They all go in the page's `Practice sheet` section, tracing questions included. If the page already has that section (`/new-lecture` writes it), check it against the sheet and fill in any missing question instead of rewriting it.
5. **Existing page.** If `<C>/ProblemSolving/Lecture <n> - Problem Solving.md` exists, read it: you are extending it. Keep every existing section and heading text (the site builds "On this page" anchors from headings), add new problems in a sensible place, add their rows to the patterns table, and add a cheat sheet bullet only if a problem brings a new idiom.
6. **Template.** Read [problem-template.md](problem-template.md) in full. It defines the page's structure, the heading tags, the callouts and the code rules, and points to the shared writing style. Don't use other problem solving pages as a guide to structure or length. Open them only to see which problems they already solve, so you can link instead of repeating.

Never copy the PDF or docx anywhere or link to them.

## 2. Choose the problems

Size it by coverage, not to a number. Include these, then stop; don't pad:

- Every problem worked in the slides or the note, tagged `(slides)`.
- The classic interview/LeetCode problems for this data structure (name the LeetCode number in the heading when there is one, e.g. `### Min stack (LeetCode 155)`). Pick the ones that each teach a different idiom; skip variations of a problem already on the page.
- Problems that combine this lecture with earlier ones (a stack inside a queue problem, a linked list behind a stack). Link the earlier page with a wikilink instead of repeating a solution that is already there, e.g. `see [[Lecture 4 - Problem Solving]]`.
- Anything the user named in the arguments.

Don't pick problems that need structures the course hasn't reached yet (check the course's `lectures` in `COURSES` for what has been covered). As a sanity check, a small topic lands around 5 to 8 problems and a rich one around 10 to 12. Order them from easy to hard.

## 3. Write the page: `<C>/ProblemSolving/Lecture <n> - Problem Solving.md`

Copy the skeleton in [problem-template.md](problem-template.md), fill in every placeholder, and delete its HTML comments. Keep its section order and fixed section names: the optional `Which <structure> to use in your answer`, `Practice sheet` (only if the sheet covers the lecture), then `Problem patterns` (one table row per problem, with time and extra space), `Problems` with one `###` per problem, the `How to trace these by hand` tip, and `Cheat sheet` (recurring idioms only, not one bullet per problem). The frontmatter's `lecture` number is what joins the page to the site, not the file name.

Test any solution you are not certain of by compiling it in the scratchpad with a small `main` (for C++, `clang++ -std=c++17`).

## 4. Link it from the note

The note's nav line (line 13 or so, `Previous: ... · Next: ...`) should end with `· Problem solving: [[Lecture <n> - Problem Solving]]` if it doesn't already. That wikilink renders as a link to `/<c>/lectures/<n>/problem-solving/` (course lowercased).

## 5. Run the checks

From the repo root:

```bash
node scripts/check-content.mjs
cd site && npm run build
```

The build validates the frontmatter (`lecture` must be a number) and renders the callouts, wikilinks and mermaid blocks; confirm `dist/<c>/lectures/<n>/problem-solving/index.html` was generated (course lowercased). Fix every failure and rerun until both pass.

Then report: the file created or changed, the sheet questions worked (or that none cover the lecture), the problems added (marking which came from the slides), and any solution you compiled to verify. Don't commit unless asked; if asked, use `docs(<c>-lecture-<n>): add problem solving` (or `extend problem solving`), e.g. `docs(cs505-lecture-5): ...`.

## 6. Review scope

For [review-workflow.md](../new-lecture/review-workflow.md), the draft is the problems and sheet answers this run added or changed, plus the note's nav line if it changed.

- Accuracy: each solution is correct and compiles, the traces match the code, the time and extra space in the patterns table are right, the sheet answers match the answer guide, and every problem uses the structure exactly as the lecture note defines it.
- Style: the page follows [problem-template.md](problem-template.md) and the writing style it points to in `../new-lecture/note-template.md`.

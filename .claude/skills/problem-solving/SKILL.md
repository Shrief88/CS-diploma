---
name: problem-solving
description: Write or extend a lecture's Problem solving page (classic problems with worked solutions) in any course. Use when the user asks for problem solving or practice problems for lecture N, or runs /problem-solving.
argument-hint: <course> <n> [extra problems or focus]
---

# Problem solving page

Write (or extend) the problem solving page for a lecture from `$ARGUMENTS`: the first word is the course code (e.g. `CS505`), the second the lecture number; anything after that is a focus or a list of problems the user wants included. If only a number is given and `COURSES` has exactly one course, use it; otherwise ask. Below, `<C>` is the course folder at the repo root, spelled exactly as its `code` in `site/src/lib/courses.ts`. The page shows on the site as the lecture's "Problem solving" tab. The vault is the source of truth; never write content inside `site/`.

## 1. Gather context

1. **Lecture.** The lecture must already exist: an entry in the course's `lectures` in `COURSES` (`site/src/lib/courses.ts`) and a note `<C>/Notes/Lecture <n> - <Title>.md`. If either is missing, stop and suggest `/new-lecture <C> <n>` first.
2. **Read the note** fully. The problems must use the structure exactly as the lecture defines it (class names, member functions, the ADT's operations), and every problem the slides or the note already work through should appear here too, marked `(slides)` in its heading.
3. **Slides.** Skim the lecture's PDF in `<C>/Lectures/` (match on the number; read with the Read tool, 20 pages or fewer per call) for any exercises or example problems the note left out.
4. **Practice sheet.** Check `<C>/Sheet/*.docx`, if any (`textutil -convert txt -stdout "<C>/Sheet/<file>.docx"`) for coding questions under the lecture's heading. The note and quiz already cover the sheet; only add a sheet problem here if it is a real "write a function that..." exercise worth a full worked solution, and tag its heading `(Practice sheet Q<q>)`.
5. **Existing page.** If `<C>/ProblemSolving/Lecture <n> - Problem Solving.md` exists, read it: you are extending it. Keep every existing section and heading text (the site builds "On this page" anchors from headings), add new problems in a sensible place, and add their rows to the patterns table and cheat sheet.
6. **Style reference.** Read the most recent other problem solving page (for example `<C>/ProblemSolving/Lecture <n-1> - Problem Solving.md`, or CS505's for a course's first page) and match its tone, depth and layout.

Never copy the PDF or docx anywhere or link to them.

## 2. Choose the problems

About 8 to 12 problems, ordered from easy to hard:

- The classic interview/LeetCode problems for this data structure (name the LeetCode number in the heading when there is one, e.g. `### Min stack (LeetCode 155)`).
- Every problem worked in the slides or the note, tagged `(slides)`.
- Problems that combine this lecture with earlier ones (a stack inside a queue problem, a linked list behind a stack). Link the earlier page with a wikilink instead of repeating a solution that is already there, e.g. `see [[Lecture 4 - Problem Solving]]`.
- Anything the user named in the arguments.

Don't pick problems that need structures the course hasn't reached yet (check the course's `lectures` in `COURSES` for what has been covered).

## 3. Write the page: `<C>/ProblemSolving/Lecture <n> - Problem Solving.md`

Frontmatter (the `lecture` number is what joins it to the site, not the file name):

```yaml
---
tags: [<c lowercased>, <language>, <topic tag>, problem-solving]
course: "<C>"
lecture: <n>
date: <today, YYYY-MM-DD>
---
```

Structure:

- `# Lecture <n>: Problem solving`
- Optional `## Which <structure> to use in your answer`: when the solutions use the standard library (`std::stack`, `std::queue`, ...), a table mapping the course's ADT operations to the `std::` ones, plus a `[!warning]` about undefined behaviour on empty containers. When they use the course's own type (e.g. a shared `struct Node`), show that type once at the top instead.
- `## Problem patterns`: a table `| Problem | Core idea | Time / extra space |` with one row per problem, then one or two `[!tip]` callouts with the recurring tricks (when to reach for this structure, the key idiom).
- One `### <Problem name>` section per problem, each with:
  - a one-line statement in quotes when the name alone isn't clear;
  - a complete, runnable solution in the course's language (```` ```cpp ```` for CS505) with short comments on the non-obvious lines (more than one version when they teach different things, e.g. iterative and recursive);
  - a worked example: a small input and its output, and a trace table (`| Step | ... |`) when the state changes in steps;
  - `[!danger]` or `[!warning]` for the classic bug, where there is one.
- A final `[!tip] How to trace these by hand` (adapted to this structure) before the cheat sheet.
- `---`, then `## Cheat sheet`: one bullet per idiom or problem, short enough to revise from.

Code rules (C++): `nullptr`, not `NULL`; check emptiness before reading the top/front; free what you allocate; state time and extra space for every solution in the patterns table. Test any solution you are not certain of by compiling it in the scratchpad (`clang++ -std=c++17`) with a small `main`.

## 4. Link it from the note

The note's nav line (line 13 or so, `Previous: ... · Next: ...`) should end with `· Problem solving: [[Lecture <n> - Problem Solving]]` if it doesn't already. That wikilink renders as a link to `/<c>/lectures/<n>/problem-solving/` (course lowercased).

## 5. Run the checks

From the repo root:

```bash
node scripts/check-content.mjs
cd site && npm run build
```

The build validates the frontmatter (`lecture` must be a number) and renders the callouts, wikilinks and mermaid blocks; confirm `dist/<c>/lectures/<n>/problem-solving/index.html` was generated (course lowercased). Fix every failure and rerun until both pass.

Then report: the file created or changed, the problems added (marking which came from the slides or the sheet), and any solution you compiled to verify. Don't commit unless asked; if asked, use `docs(<c>-lecture-<n>): add problem solving` (or `extend problem solving`), e.g. `docs(cs505-lecture-5): ...`.

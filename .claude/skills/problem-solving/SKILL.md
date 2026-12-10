---
name: problem-solving
description: Write or extend a lecture's Problem solving page (the practice sheet's worked answers and classic problems with worked solutions) in any course. Use when the user asks for problem solving or practice problems for lecture N, or runs /problem-solving.
argument-hint: <course> <n> [extra problems or focus] [--no-review] [--effort <role>=<level>]
---

# Problem solving page

Write (or extend) the problem solving page for a lecture from `$ARGUMENTS`: the first word is the course code (e.g. `CS505`), the second the lecture number; anything after that is a focus or a list of problems the user wants included. If only a number is given and `COURSES` has exactly one course, use it; otherwise ask. Below, `<C>` is the course folder at the repo root, spelled exactly as its `code` in `site/src/lib/courses.ts`. The page shows on the site as the lecture's "Problem solving" tab. The vault is the source of truth; never write content inside `site/`.

**Writer and reviewers.** Unless the arguments include `--no-review`, run this skill through [review-workflow.md](review-workflow.md): one model writes, then two reviewers check accuracy and style in parallel (scope in step 6). Read it before step 1.

## 1. Gather context

1. **Lecture.** The lecture must already exist: an entry in the course's `lectures` in `COURSES` (`site/src/lib/courses.ts`) and a note `<C>/Notes/Lecture <n> - <Title>.md`. If either is missing, stop and suggest `/new-lecture <C> <n>` first.
2. **Read the note** fully. The problems must use the structure exactly as the lecture defines it (class names, member functions, the ADT's operations), and every problem the slides or the note already work through should appear here too, marked `(slides)` in its heading.
3. **Slides.** Skim the lecture's PDF in `<C>/Lectures/` (match on the number; follow the PDF reading rule in step 1.1 of [../new-lecture/SKILL.md](../new-lecture/SKILL.md)) for any exercises or example problems the note left out.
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

Follow [problem-template.md](problem-template.md) for the page's structure, section order and names, heading tags, callouts, trace tables, and code rules. The frontmatter's `lecture` number is what joins the page to the site, not the file name.

Test any solution you are not certain of by compiling it in a fresh scratch directory under `/tmp` (outside the repo, e.g. `mktemp -d /tmp/ps-XXXXXX`) with a small `main` (for C++, `clang++ -std=c++17`).

## 4. Link it from the note

The note's nav line (line 13 or so, `Previous: ... · Next: ...`) should end with `· Problem solving: [[Lecture <n> - Problem Solving]]` if it doesn't already. That wikilink renders as a link to `/<c>/lectures/<n>/problem-solving/` (course lowercased).

## 5. Run the checks

From the repo root:

```bash
node scripts/check-content.mjs <C> <n>
node scripts/check-code.mjs <C> <n>
cd site && npm run build && npm run check:links
```

`scripts/check-content.mjs` validates course registration and frontmatter; `scripts/check-code.mjs` compiles every ```` ```cpp ```` block with `int main` on the page (see `Code` in [problem-template.md](problem-template.md) for skipping intentional failure demos); `npm run build` validates schemas and renders callouts, wikilinks, and mermaid blocks (confirm `dist/<c>/lectures/<n>/problem-solving/index.html` was generated, course lowercased); and `npm run check:links` catches broken internal links or `#anchors`. Fix every failure and rerun all checks until they pass.

Then report: the file created or changed, the sheet questions worked (or that none cover the lecture), the problems added (marking which came from the slides), and any solution you compiled to verify. Don't commit unless asked; if asked, use `docs(<c>-lecture-<n>): add problem solving` (or `extend problem solving`), e.g. `docs(cs505-lecture-5): ...`.

## 6. Review scope

For [review-workflow.md](review-workflow.md), the draft is the problems and sheet answers this run added or changed, plus the note's nav line if it changed.

- Accuracy: compiles and runs each new solution in a scratch directory under `/tmp` on the page's example input and on edge cases (empty, one element, full, or wrap-around where they apply); checks traces step by step against the code, the time and extra space in the patterns table, the sheet answers against the answer guide, and that every problem uses the structure exactly as the lecture note defines it; flags when an issue is a gap or conflict in the source rather than an error in the draft.
- Style: checks the added or changed sections against [problem-template.md](problem-template.md), the shared writing style in [../new-lecture/note-template.md](../new-lecture/note-template.md), and steps 1.5, 2, and 4 (section order and names, heading tags, patterns table order, callouts, code formatting, trace tables, idioms-only cheat sheet, no padding or near-duplicate variations, no structures from future lectures, preserving existing sections/headings when extending, nav-line format if changed, and writing style). Rewrites keep the technical meaning.

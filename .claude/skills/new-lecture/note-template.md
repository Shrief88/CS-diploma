<!--
Note template for every lecture in every course.

How to use it: copy the skeleton below, fill in each <placeholder>, and delete
the template's HTML comments (keep any check-code skip comments; see Code
below). The comments say what goes in each part; they are not part of the note.
Keep the section order and the fixed section names.

What the note is for: it teaches the lecture from scratch so a first-time
learner can understand it without opening the slides, and ends with a cheat
sheet. Testing is the quiz's job, follow-up Q&A and common confusions are the
FAQ's, and sheet answers plus classic applied problems are the Problem solving
page's. Don't add a separate self-test, FAQ-style, "Pitfalls" or "Practice
sheet" section to the note. Never strip core "why?" explanations, concrete
failure demos, or worked traces of the lecture's own algorithms out of the note
just because the FAQ or Problem solving page covers related questions: keep
them inside the topic sections where they belong. When a sheet question relies
on a rule the slides don't give, explain that rule in the topic section it
belongs to.

Length: there is no target. Each section is as long as its slides' content
needs, and a short lecture makes a short note. Explain in your own words;
keep the slides' code where it is the subject.

Writing style (also applies to the quiz, FAQ, and Problem solving pages):
  - Teach like a clear human instructor, not a language-standard spec.
  - Use the course's terms exactly as the slides do (enqueue, front, rear)
    and keep them the same throughout. Use American English spelling
    consistently (behavior, neighbor, initialize).
  - Skip unnecessary standard-version trivia (C++11/C++14/C++17 history) and
    unexplained jargon (such as lvalue or indeterminate value) unless the
    text explains them.
  - Be concrete: say "the loop stops when cursor is nullptr" instead of
    "the loop handles the end case".
  - No filler openers ("It is important to note...", "Let's dive into..."),
    no em dashes, and no inflated words ("crucial", "robust", "leverage").
  - Address the reader as "you". No exclamation marks.

Pedagogy (for the note):
  - Keep one main idea per paragraph so dense concepts have breathing room.
  - Motivate before mechanics (problem before solution): when introducing a
    structure or trick (pointers, circular array, head-as-top, prev pointer),
    show in 2 to 3 lines why the naive approach fails or costs more.
  - Make every example self-contained. Never refer to variables, numbers or
    bugs from a slide without showing the minimal snippet right there, and
    never summarize a multi-step lecture algorithm (such as infix-to-postfix,
    base conversion, or queue sorting) in prose without a worked trace or full
    code.
  - Connect back to earlier lectures when it explains a design choice (for
    example, why a linked stack uses the head instead of the tail).
  - Keep error-handling conventions consistent across examples, or explain
    why an example differs.

Callouts. Use only these, each for one job:
  [!summary]    only the one-line version at the top
  [!info]       only the "Where the material comes from" box at the top
  [!tip]        an intuition, an analogy or an exam tip
  [!note]       a clarification: what a slide's term or naming means
  [!warning]    a mistake students commonly make, or a place where the
                slides and the practice sheet disagree (say which rule to use)
  [!danger]     code that breaks (crash, leak, undefined behavior, wrong
                result), including bugs in the slides
  [!question]-  a folded inline check ("Trace it", "What does this print?").
                Put any code snippet above the callout, state the exact
                question in the callout title, and put only the worked answer
                inside so expanding doesn't spoil it. At most one per section.
At most two callouts per section (and at most one [!question]-), so they stand
out. Across a typical lecture, aim for 1 to 2 [!tip] callouts (mental models,
analogies, or "why this trick works") and 2 to 3 folded [!question]- checks
("Trace it") in core sections, scaling with lecture length (skip trace checks
if a lecture has nothing to trace), rather than relying only on [!warning] and
[!danger] boxes.

Code: fence it in the course's language (```cpp, ```python, ...). Say when
code is ours rather than the slides' (for example member function bodies
the slides only declare). Use the language's modern form (for C++ write
nullptr; mention once in the info box if the slides write NULL). Put
<!-- check-code: skip --> on the line above any ```cpp block with int main()
that is intentionally non-compiling (such as a failure demo), since
scripts/check-code.mjs compiles every int main() block in Notes.

Diagrams: ```mermaid for structures and pointer links (flowchart LR) and
for flows between states. They are rendered to SVG ahead of time, so run
npm run diagrams in site/ after adding or editing one (step 7 does).

Traces: a table with one row per step and one column per variable or
structure that changes.

Links: the first mention of an earlier lecture's idea links to it with
[[Lecture N - Title]].
-->
---
tags: [<course code lowercased>, <language>, <3 to 6 topic tags>]
course: "<C>"
lecture: <n>
date: <YYYY-MM-DD>
source: "<exact PDF file name>"
---
# Lecture <n>: <Title>

> [!summary] One-line version
> <Two or three sentences: what the topic is and the one idea that makes it
> work, or the one mistake everyone makes. Bold the key phrase.>

Previous: [[Lecture <n-1> - <Title>]] · Problem solving: [[Lecture <n> - Problem Solving]]
<!-- First lecture of a course: leave out the "Previous" part. Leave out the
     "Problem solving" part when the lecture has no Problem solving page. The
     next lecture adds " · Next: [[...]]" after "Previous" when it is
     written. -->

<!-- Keep this box to one short paragraph (2 to 3 sentences, roughly 40 to 65
     words). State slide alignment, practice sheet coverage (or none), a
     one-line summary of major additions, and any note-wide convention (e.g.
     `nullptr` for `NULL`). Don't itemize individual helper methods, traces,
     footer typos or slide bugs here: mark additions and explain slide fixes
     inline in the sections where they appear. -->
> [!info] Where the material comes from
> The sections follow the slides<, with the practice sheet's questions <a> to
> <b> worked on [[Lecture <n> - Problem Solving]]. | ; this lecture has **no
> practice sheet questions**.> <One-line summary of major additions, noting
> that additions and slide fixes are marked in place.> <Optional note-wide
> convention, e.g. "The slides write `NULL`; these notes write `nullptr`.">

---

## 1. <First topic, in the slides' order>

<!-- Each topic section follows this pattern; skip a step that doesn't apply:
     1. Why it exists (problem before solution) and the idea in plain words,
        one main idea per short paragraph.
     2. A diagram or a self-contained code block that shows it.
     3. A worked example or a trace table (required for multi-step algorithms).
     4. One or two callouts at most (mix [!tip] intuition and folded
        [!question]- trace checks with [!warning]/[!danger] where they help).
     Use ### subsections only for distinct parts, such as one per operation.
     A comparison between two things (array vs linked, X vs Y) is a table. -->

<Explanation.>

```<lang>
<code>
```

| Step | <state> | <state> |
|---|---|---|
| <...> | <...> | <...> |

> [!tip] <Short title for the intuition or analogy>
> <The mental model or why this trick works.>

```<lang>
<short snippet to trace, if needed>
```

> [!question]- Trace it: <exact question to answer>
> <Worked answer only, in 1 to 3 lines or a small table.>

---

## <k>. <Last topic>

<...>

> [!warning] <Short title naming the mistake>
> <What goes wrong and how to avoid it.>

---

## Cheat sheet

<!-- Six to twelve dense bullets a student could revise from alone:
     definitions, the key code lines, conditions (empty / full / base case),
     complexities and edge cases. A small table is fine for complexities.
     Nothing that isn't explained above. -->

- <...>

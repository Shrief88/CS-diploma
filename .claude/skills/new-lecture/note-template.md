<!--
Note template for every lecture in every course.

How to use it: copy the skeleton below, fill in each <placeholder>, and delete
every HTML comment. The comments say what goes in each part; they are not part
of the note. Keep the section order and the fixed section names.

What the note is for: it explains the lecture and ends with a cheat sheet.
Testing is the quiz's job, points of confusion are the FAQ's, and extra
practice problems are the Problem solving page's. Don't add a self-test,
FAQ-style or "Pitfalls" section to the note.

Length: there is no target. Each section is as long as its slides' content
needs, and a short lecture makes a short note. Explain in your own words;
keep the slides' code where it is the subject.

Writing style (also applies to the quiz and FAQ strings):
  - Use the course's terms exactly as the slides do (enqueue, front, rear)
    and keep them the same throughout.
  - Be concrete: say "the loop stops when cursor is nullptr" instead of
    "the loop handles the end case".
  - No filler openers ("It is important to note...", "Let's dive into..."),
    no em dashes, and no inflated words ("crucial", "robust", "leverage").
  - Address the reader as "you". No exclamation marks.

Callouts. Use only these, each for one job:
  [!summary]    only the one-line version at the top
  [!info]       only the "Where the material comes from" box at the top
  [!tip]        an intuition, an analogy or an exam tip
  [!note]       a clarification: what a slide's term or naming means
  [!warning]    a mistake students commonly make, or a place where the
                slides and the practice sheet disagree (say which rule to use)
  [!danger]     code that breaks (crash, leak, undefined behaviour, wrong
                result), including bugs in the slides
  [!question]-  a folded inline check ("Trace it", "What does this print?"),
                with the answer inside. At most one per section.
At most two callouts per section, so they stand out.

Code: fence it in the course's language (```cpp, ```python, ...). Say when
code is ours rather than the slides' (for example member function bodies
the slides only declare). Use the language's modern form (for C++ write
nullptr; mention once in the info box if the slides write NULL).

Diagrams: ```mermaid for structures and pointer links (flowchart LR) and
for flows between states.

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

Previous: [[Lecture <n-1> - <Title>]]
<!-- First lecture of a course: leave this line out. The next lecture adds
     " · Next: [[...]]" here when it is written. -->

> [!info] Where the material comes from
> Sections 1 to <k> follow the slides. <Section <k+1> works through the
> practice sheet, questions <a> to <b>. | This lecture has **no practice
> sheet questions**.>
> <What code is ours.> <Slide errors corrected, and where.>
> <Language conventions, e.g. "The slides write `NULL`; these notes write
> `nullptr`.">

---

## 1. <First topic, in the slides' order>

<!-- Each topic section follows this pattern; skip a step that doesn't apply:
     1. The idea in plain words, one to three short paragraphs.
     2. A diagram or a code block that shows it.
     3. A worked example or a trace table.
     4. One or two callouts at most (see the list above).
     Use ### subsections only for distinct parts, such as one per operation.
     A comparison between two things (array vs linked, X vs Y) is a table. -->

<Explanation.>

```<lang>
<code>
```

| Step | <state> | <state> |
|---|---|---|
| <...> | <...> | <...> |

> [!warning] <Short title naming the mistake>
> <What goes wrong and how to avoid it.>

---

## <k>. <Last topic>

<...>

---

## <k+1>. Practice sheet

<!-- Only when the sheet covers this lecture; otherwise leave the section out
     (and don't replace it with a "Practice" section). One subsection per
     sheet question, in the sheet's order. -->

### Q<a>: <what the question asks, in a few words>

<The question's code or setup, then the answer with its reasoning: a trace
table for tracing questions, the code for writing questions. End with a
one-line conclusion.>

### Q<b>: <...>

<...>

---

## Cheat sheet

<!-- Six to twelve dense bullets a student could revise from alone:
     definitions, the key code lines, conditions (empty / full / base case),
     complexities and edge cases. A small table is fine for complexities.
     Nothing that isn't explained above. -->

- <...>

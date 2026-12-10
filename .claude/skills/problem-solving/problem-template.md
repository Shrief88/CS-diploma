<!--
Problem solving page template for every lecture in every course.

How to use it: copy the skeleton below, fill in each <placeholder>, and delete
the template's HTML comments (keep any check-code skip comments; see Code
below). Keep the section order and the fixed section names.

What the page is for: worked solutions to problems that use this lecture's
structure, and the worked answers to the course practice sheet's questions
for this lecture. Explaining the structure is the note's job, testing is the
quiz's, and follow-up Q&A is the FAQ's. Don't re-teach the lecture here; link
to the note when a solution relies on something it explains.

Length: there is no target. The page holds as many problems as the topic
supports (see the skill's step 2), and each problem is as long as its
solution needs.

Writing style: follow the "Writing style" rules in
../new-lecture/note-template.md (the same rules as the note, quiz and FAQ).

Callouts. Use only these, each for one job:
  [!tip]        a recurring trick or a way to see the solution
  [!warning]    a mistake students commonly make in this problem
  [!danger]     code that breaks (crash, leak, undefined behavior, wrong
                result): the classic bug for this problem
At most two callouts in the patterns section and one per problem.

Code: complete and runnable in the course's language (```cpp, ```python,
...), with short comments only on the non-obvious lines. Check emptiness
before reading a top or front, free what you allocate, and use the language's
modern form (nullptr in C++). Compile any solution you aren't certain of. Put
<!-- check-code: skip --> on the line above any ```cpp block with int main()
that is intentionally non-compiling, since scripts/check-code.mjs compiles
every int main() block.

Traces: a table with one row per step and one column per variable or
structure that changes.

Links: when a problem is already solved on an earlier page, link it with
[[Lecture N - Problem Solving]] instead of solving it again.
-->
---
tags: [<course code lowercased>, <language>, <topic tag>, problem-solving]
course: "<C>"
lecture: <n>
date: <YYYY-MM-DD>
---
# Lecture <n>: Problem solving

## Which <structure> to use in your answer

<!-- Optional. Include it when the solutions use the standard library
     (std::stack, std::queue, ...): a table mapping the course ADT's operations
     to the library's, then one [!warning] about what happens on an empty
     container. When the solutions use the course's own type instead (e.g. a
     shared struct Node), show that type here once, titled "The <type> used
     below". Leave the section out when neither applies. -->

| Course ADT (`<Class>`) | `<library type>` |
|---|---|
| `<operation>` | `<equivalent>` |

> [!warning] <What breaks on an empty container>
> <What happens and the check to write first.>

## Practice sheet

<!-- Only when the sheet covers this lecture; otherwise leave the section out.
     It holds every sheet question under the lecture's heading, tracing ones
     included, one ### per question in the sheet's order. These are the
     sheet's own exercises, so they are not rows in the patterns table and
     not repeated under Problems. Headings are anchors on the site, so once
     published, never rename them. -->

### Q<a>: <what the question asks, in a few words>

<The question's code or setup, then the answer with its reasoning: a trace
table for tracing questions, the code for writing questions. End with a
one-line conclusion. When the answer relies on something the note explains,
link the note's section instead of re-teaching it.>

### Q<b>: <...>

<...>

---

## Problem patterns

<!-- One row per problem, in the same order as the Problems section. -->

| Problem | Core idea | Time / extra space |
|---|---|---|
| <Problem> | <the idea in a few words> | <O(...) / O(...)> |

> [!tip] When to reach for a <structure>
> <The words in a problem statement that point to this structure, and the
> ones that point to a different one.>

---

## Problems

<!-- Ordered from easy to hard. Tag each heading with where the problem comes
     from, in this form, and nothing else:
       (slides)               worked in the slides or the note
       (LeetCode <number>)    a classic problem with a LeetCode number
     When more than one applies, combine them in that order inside one pair
     of brackets: (slides, LeetCode 20). A problem with none of these has
     no tag. Headings are anchors on the
     site, so once a page is published, never rename a problem heading. -->

### <Problem name> (<tag>)

<!-- 1. The statement in one line, quoted, when the name alone isn't clear.
     2. The solution. Give a second version only when it teaches something
        different (iterative and recursive, for example).
     3. A small input with its output, and a trace table when the state
        changes step by step.
     4. At most one callout: the classic bug or the key insight. -->

> "<One-line statement.>"

```<lang>
<solution>
```

| Step | <state> | <state> |
|---|---|---|
| <...> | <...> | <...> |

<Input `<...>` gives `<...>`.>

### <Next problem>

<...>

> [!tip] How to trace these by hand
> <How to draw this structure on paper and redraw it after every operation,
> then the edge cases to check: empty, one element, full, wrap-around, ...>

---

## Cheat sheet

<!-- The recurring idioms only, one bullet each, with the code line that
     carries the idea: the trick a student should recognize and reuse
     (e.g. "Rotate: q.push(q.front()); q.pop(); size times leaves the queue
     unchanged"). Not one bullet per problem: the patterns table already
     lists every problem. -->

- **<Idiom>**: <code line> <when to use it>.

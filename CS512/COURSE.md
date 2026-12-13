# CS512 — Design and Analysis of Algorithms

Course-specific conventions and material layout for `/new-lecture` and `/problem-solving`.

## Course info
- **Code:** `CS512`
- **Title:** Design and Analysis of Algorithms
- **Default code language (`COURSES.lang`):** `python` (Python 3)
- **Primary references:** Skiena (*The Algorithm Design Manual*, 3rd ed.), CLRS (*Introduction to Algorithms*, 3rd ed.)

## Code & notation conventions
- **Pseudocode + Python:** Present textbook and slide algorithms in clean pseudocode (fenced as ```` ```text ````) when teaching the algorithm conceptually, and write runnable implementations and Problem solving solutions in **Python 3** (```` ```python ````).
- **Mixed-language sheet/slide snippets:** When a practice sheet question gives a C-style loop (e.g. complexity analysis exercises), quote it verbatim in ```` ```c ```` in Markdown and set `"codeLang": "c"` in quiz/FAQ JSON. Use `"codeLang": "text"` for pure pseudocode snippets in quiz/FAQ JSON. For small language-agnostic struct sketches on slides (e.g. a Java node class), translate to clean Python unless quoting the slide directly.
- **Complexity & traces:** State what each variable represents (`n` = input size; for graphs, `V` (`n`) vertices and `E` (`m`) edges) in every time/space bound. Include step-by-step trace tables for sorting, graph traversals, shortest-path relaxations, MST edge picks, and Huffman tree merges.
- **Verification:** `scripts/check-code.mjs` does not execute Python quiz `output` snippets or Python code blocks, so verify non-trivial Python solutions and output snippets in a fresh `/tmp` scratch directory with `python3` on example inputs and edge cases.

## Material layout
- **Slides (`CS512/Lectures/`):** Numbered `Lecture <n> <Title>.pdf`. Some lectures span **multiple decks** (e.g. Lecture 4 has two decks; Lecture 8 has Complexity and Asymptotic Analysis Examples). Read **all** PDFs matching lecture `<n>` in order and list them in `source:`. Lecture 0 is course administrivia (syllabus/references, not a published lecture).
- **Practice sheets (`CS512/Sheet/`):** Individual PDFs (several are scanned or diagram-heavy — read them visually, same rule as slides). Some sheets pair a questions PDF with a separate answer-key PDF, some have inline solutions, one has no answer key (verify solutions carefully), and two sheets span multiple lectures.
  - **Check `CS512/Sheet/map.md` first** (when present locally) for each lecture's exact sheet files, page/question slices, and answer keys so multi-lecture sheets are neither missed nor duplicated.
  - Because separate PDFs restart or omit question numbers, number each lecture's mapped sheet questions sequentially (`Q1, Q2, ...`) in `Practice sheet` and use those same numbers for quiz `(Practice sheet Q<n>)` tags and `l<n>-s<q>-<slug>` ids.

## Problem solving focus
- Work every mapped practice sheet exercise in `Practice sheet` (traces, complexity analyses, counterexamples, proofs, and worked algorithms).
- For the `Problems` section, focus on slide worked examples (`(slides)`), classic algorithm design & LeetCode problems for the lecture's paradigm (greedy, BFS/DFS, Dijkstra, MST, Bellman-Ford, divide & conquer, asymptotic analysis), implemented cleanly in Python 3.

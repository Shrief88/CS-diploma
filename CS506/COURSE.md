# CS506 — Operating Systems

Course-specific conventions and material layout for `/new-lecture` and `/problem-solving`.

## Course info

- **Code:** `CS506`
- **Title:** Operating Systems
- **Default code language (`COURSES.lang`):** `c` (C11 / POSIX)
- **Primary reference:** Silberschatz, Galvin, and Gagne, *Operating System Concepts*, 10th Edition

## Code & notation conventions

- Use C for runnable examples such as `fork()`, `exec()`, `wait()`, and POSIX threads. Use `text` fences for textbook pseudocode and set `"codeLang": "text"` in quiz and FAQ JSON for those snippets. When quoting a Java thread example, use `java` fences and `"codeLang": "java"`.
- Keep the slides' names for synchronization operations, including `acquire()`/`release()` and `wait()`/`signal()`. State the initial lock or semaphore values and the assumptions about atomicity and memory ordering.
- **Verification:** `scripts/check-code.mjs` syntax-checks ```` ```c ```` blocks with `int main` and compiles/runs standalone C quiz `output` snippets (using `-std=gnu11 -pthread`). Also compile and run non-trivial C examples in a fresh `/tmp` scratch directory with `clang -std=c11 -Wall -Wextra` to catch warnings and verify all possible outputs when process or thread scheduling can change their order (use `<!-- check-code: skip -->` for Linux-only APIs like unnamed `sem_init()` or intentional race demos, and avoid `type: "output"` for nondeterministic concurrency questions unless every valid order is listed in `accept`).

## Material layout

- **Slides (`CS506/Lectures/`):** Numbered `Lecture <n> <Title>.pdf` for Lectures 1–8. Inspect diagrams, code, and worked examples visually in the PDF. Lecture 9 (Virtual Memory) has no slide PDF yet; wait for its slides before running `/new-lecture CS506 9` unless asked otherwise.
- **Test bank (`CS506/Sheet/` — main practice-sheet source):** `TEST BANK for Operating System Concepts, 10th Edition.pdf` contains chapters 1, 3, 4, 5, 6, 9, and 10 (multiple choice, true/false, short answer, and essay questions with inline answers). Use it as the **primary source** for the `Practice sheet` section created by `/new-lecture` and for quiz `(Practice sheet Q<n>)` questions, matching each question to the lecture's slide coverage — especially in Chapter 6, which spans Lectures 5–7.
- **Lecture sheets (`CS506/Sheet/` — secondary source):** `lecture<n>.pdf` for Lectures 1–9 contain English multiple-choice questions with inline Arabic explanations. After covering the test bank questions for the lecture, check `lecture<n>.pdf` and **take only the questions from it** (skip duplicates already covered by the test bank, ignore the inline Arabic explanations, and write our own verified answers and reasoning from the slides). Check the PDF visually when extracted text reorders answer choices or mixed-direction text.
- **Question numbering:** Number each lecture's combined `Practice sheet` questions sequentially (`Q1, Q2, ...`) and use those same numbers for quiz `(Practice sheet Q<n>)` tags and `l<n>-s<q>-<slug>` ids.

| Lecture | Textbook chapter | Topic |
| --- | --- | --- |
| 1 | 1 | Introduction |
| 2 | 3 | Processes |
| 3 | 4 | Threads and concurrency |
| 4 | 5 | CPU scheduling |
| 5 | 6 | Synchronization tools, part 1 (race conditions, critical sections, Peterson's solution) |
| 6 | 6 | Synchronization tools, part 2 (memory ordering, barriers, hardware atomics) |
| 7 | 6 | Synchronization tools, part 3 (mutex locks and semaphores) |
| 8 | 9 | Main memory |
| 9 | 10 | Virtual memory (sheet and test bank only; awaiting slide deck) |

## Problem solving focus

- Build the `Practice sheet` section (written by `/new-lecture`) primarily from the matching chapter/topic questions in the test bank, then pull in any additional distinct questions from `CS506/Sheet/lecture<n>.pdf` (questions only — verify every answer against the slides and explain the reasoning in our own words).
- For the `Problems` section (added by `/problem-solving`), focus on worked slide examples (`(slides)`) and hands-on OS trace/calculation problems:
  - Trace process trees and possible output orders for `fork()` examples.
  - For scheduling problems, show the Gantt chart, state tie-breaking and priority conventions, and calculate waiting, turnaround, and response times.
  - Show step-by-step interleavings for races, locks, and semaphores.
  - For memory exercises, show page numbers, offsets, and address translation, and use frame tables to trace page replacement and count faults.

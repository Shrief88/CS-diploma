# CS505 — Data Structures

Course-specific conventions and material layout for `/new-lecture` and `/problem-solving`.

## Course info
- **Code:** `CS505`
- **Title:** Data Structures
- **Default code language (`COURSES.lang`):** `cpp` (C++17)

## Code & notation conventions
- Use modern C++17 (`nullptr` instead of `NULL`; mention once in the note's info box when the slides write `NULL`).
- Keep the slides' ADT names and member signatures when teaching or implementing the course classes (`List`, `Stackt`, `StackL`, `Queuet`, `QueueL`).
- Always check emptiness before reading `top`/`front`, free dynamically allocated memory, and compile-test non-trivial solutions in `/tmp` with `clang++ -std=c++17`.
- When fixing slide bugs (e.g. unchecked `push`/`pop`), mark the fix in place and stay consistent with error handling (`std::underflow_error` / `std::overflow_error` unless a sheet question gives a different signature).

## Material layout
- **Slides (`CS505/Lectures/`):** One PDF per lecture. Filenames vary slightly (e.g. missing space in `Lecture5 Queue.pdf`), so match on the lecture number.
- **Practice sheet (`CS505/Sheet/`):** Single `.docx` file read with `textutil -convert txt -stdout "<file>"`. Questions sit under `Lecture <n> <topic>` headings and the answer guide repeats those headings further down. Trust the headings inside rather than the filename range.

## Problem solving focus
- Work every practice sheet question for the lecture in the `Practice sheet` section first.
- For classic and LeetCode problems, use the standard library (`std::stack`, `std::queue`, etc.) with an ADT-mapping table when the problem asks you to *use* the structure, and the course ADT or `struct Node` when the problem asks you to *implement* it.

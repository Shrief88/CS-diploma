# Egyptian Arabic translation style guide

English is the source of truth. Write Arabic explanations in everyday Egyptian Arabic and preserve the English explanation’s meaning, examples, and order of operations.

## Spelling and terms

- Use **عشان** for “because” or “so that”, **ده** and **دي** for “this”, **إزاي** for “how”, **كده** for “like this” or “that way”, **جوه** and **برا** (not **جوّه**/**برّه**), **آه** for “yes”, and **أوتوماتيك** instead of **تلقائي**.
- Use shaddas (**ّ**) sparingly—only where needed to prevent misreading (such as **بيغيّر**, **بيحرّك**, **بيرجّع**), not on every doubled consonant.
- Write in natural second-person Egyptian Arabic the way a CS TA explains code on a whiteboard. Avoid textbook MSA phrasing such as **التعليمة** (use **السطر**), **أعلن عن** (use **اعمل declare** or **عرّف**), **تحلّ محلّ** (use **تاخد مكان**), **مقارنة صارمة** (use **مقارنة strict**), **العدد الصحيح** (keep **`int`** or **integer**), **الزوج** (keep **`Pair`** or **pair**), or **من النوع** (use **من نوع**).
- Use Arabic punctuation in prose, such as **،** and **؟**, including right after a code span (**`4`،**).
- Keep technical terms in English and use Latin script throughout—including **address**, **element**, **local**, **valid**, **call**, **trace**, **owner**, **garbage**, and **integer** (avoid translating them to **عنوان**, **عنصر**, **محلّي**, **صالح للاستخدام**, **الاستدعاء**, **مالك**, **عدد صحيح**). Avoid Arabic-script transliterations such as **كيو** for **queue**.
- Keep recurring headings and labels consistent across lectures: use **`## الـ Cheat sheet`** (not `## ملخّص سريع`) for the final summary section, and **`اعمل trace:`** (not `تتبّع الخطوات:` / `تتبّع بنفسك.` / `تتبّع الكود:`) for trace callouts.
- Put a space after **الـ**, **والـ**, **لـ**, and **بـ** before an English term or code span. Examples include **الـ queue**, **والـ `rear`**, and **لـ `0`**. Attach a plain **و** directly to what follows, as in **`1` و`2`**.
- Preserve the spelling and case of identifiers. Put identifiers, calls, and expressions in backticks. Keep Arabic letters and surrounding prose punctuation outside the backticks. For example, write **الـ `rear` بيشاور على آخر node**.
- Never put two separate English terms or code spans side by side with only a space between them (a multi-word term like **circular array** is fine). In right-to-left text the browser may join them into one left-to-right run, so `4` lands to the right of `rear` and an Arabic reader meets `4` first. Put an Arabic word between them: write **و`rear` قيمته `4`**, not **قيمة `rear` `4`**.
- Copy code and Mermaid blocks verbatim, including comments, strings, and diagram labels. Keep inline code, literals, and program output exactly as written in English.

## Grammatical gender

English terms have no gender, but the Arabic around them does: demonstratives (**ده** / **دي**), adjectives, verbs and **بتاع** / **بتاعة** all agree with the term. Use the gender below every time, so a term never switches gender between sentences or lectures.

| Feminine | Masculine |
| --- | --- |
| array, loop, function, queue, stack, list (and linked list) | pointer, object, node, address, reference, variable, template, class, element, index |
| data structure, binary tree, interface | algorithm, ADT, implementation, graph, vector, type, string, size, position |
| capacity, storage duration, memory | storage, heap, block, allocation, resize, offset, leak, overflow, free store |
| data, method | field, member, key, parameter, argument, caller, constructor, destructor, scope |
| slide | sheet (including practice sheet), standard, header, compiler, code, extension |
| | expression, operator, literal, input, output, maximum, log, error |
| library, precedence | top, head, operand, token, record, exception, flag, container, resource, signature, copy assignment, push and pop (operations) |
| cycle | cursor, link, traversal, tail |
| tuple, tree, notation, Big-O | pseudocode, recurrence, timer, order of growth, linear search, binary search, bubble sort, insertion sort, sort, pass, swap, probe, range, permutation, median, dynamic programming, brute force, overhead, syntax, Python |
| distance (and tentative distance), adjacency list, adjacency matrix, set, iteration, relaxation, visualization | vertex, edge, walk, score (Dijkstra score), entry (heap entry), dictionary, induction, counterexample, predecessor, base case, upper bound, label, quiz, digraph, source (starting vertex), weight, claim, reduction, destination, precondition, item, scan, relax (operation), minimum |
| grid, cell, layer, call, run | rear, front, enqueue, dequeue, FIFO, LIFO, container adapter, buffer, event, processor, recursion, selection sort, counter, timestamp, BFS, path, binary number, statement, trace, owner, integer, assignment, declaration, dereference, pair, `new` and `delete` (operators) |
| knapsack, leaf, activity, frequency, subset | symbol, character, codeword, root, child, parent, bit, byte, file, text, job, schedule, load, decoder, encoder, merge, optimum, lower bound, running time, heuristic, convention |
| subtree, priority, note | prefix, stream, encoding, decoding, compression, depth |
| matrix, hash function, state, move | hash table, bucket, row, column, neighbor, frontier, level, bug |
| board, operation, version | DFS, self-loop, check, lookup, endpoint, degree, out-degree, ordering, limit, hyperlink |
| process, instruction, routine (and interrupt service routine), page | interrupt, kernel, CPU, core, chip, register, cache, disk, bus, device, controller, driver, firmware |
| status (and exit status), medium (storage medium), packet, policy | system call, trap, handler, signal, mode (and mode bit), thread, program counter, scheduler, PCB, context switch, time slice, quantum |
| | user, mechanism, section, layout, simulator, word, track, sector, transfer, zombie, orphan, pipe, socket |
| edge list, chain | round, router, answer key, helper, target, initialization, best case, worst case, snapshot |
| MST (and spanning tree), forest, star, arborescence, property (as in cut property) | cut, component, union-find, structure (as in union-find structure), representative, invariant, subgraph, sweep, candidate, trick, find and union (operations) |
| task, concurrency, parallelism, synchronization, dependency (and data dependency), affinity (and CPU affinity) | application, address space, request, client, server, worker, pool (and thread pool), TCB, API, model (and multithreading model), mapping, trade-off, flow (flow of execution) |
| specification, machine, value (and return value), balance | attribute (and attributes object), setting, error number, mask (and affinity mask), cpuset, suffix, race (and data race), join, access, behavior, package, bookkeeping |
| | timeline, screenshot, tab, chart (and Gantt chart), bar, slot, sum (and partial sum), document, workload, overload |
| subproblem, strategy, inversion, sequence (and subsequence), sublist | divide and conquer, paradigm, theorem (and master theorem), recursive case, digit, partial product, coefficient, exponent, term, factor, shift |
| complexity (and time complexity, space complexity), space (and extra space), Big-Omega, Big-Theta, little-o, subroutine, asymptotic analysis, inequality, time step | witness, growth rate, polynomial, exponential, average case, threshold, interval, test, body, distribution, bound (and tight bound) |
| cryptography | base (of a log or number), diagram, animation, cutoff, slice |
| utilization (and CPU utilization), latency (and dispatch latency) | dispatcher, burst (CPU burst, I/O burst), throughput, turnaround time, waiting time, response time, burst time, arrival time, completion, preemption, starvation, aging, convoy effect, variance |
| | system (batch system, interactive system), multiprogramming, scheme, module, deck, test bank, transition, step, context, interleaving, priority number, indefinite blocking, processor sharing, exponential average |
| architecture | race condition, critical section (and entry, exit, remainder section), critical-section problem, protocol, requirement, solution (Solution 1, Peterson's solution), mutual exclusion, progress, bounded waiting, deadlock, condition, update (and lost update), store (operation), producer, consumer, memory barrier, proof (and proof sketch), ring, demo, pid, tie-breaker, partner, hardware, scheduling, strict alternation, increment, decrement, busy waiting, undefined behavior, constant |
| CAS (and `test_and_set()`, `compare_and_swap()`), atomicity | lock (and spinlock), fence (and memory fence), boolean, multiprocessor, uniprocessor, read-modify-write, program order |
| expression tree, binary search tree, sample tree | sibling, ancestor, descendant, internal node, height, preorder, inorder, postorder, level order, postfix, infix, serialization, serializer, evaluator, struct, folder, diameter |

- **Feminine:** **الـ array دي بتاخد الفرق**, **الـ loop بتقف لما**, **الـ function محتاجة**, **الـ queue بتمشي بترتيب FIFO**.
- **Masculine:** **الـ pointer ده بيشاور على**, **الـ object نفسه**, **الـ node اللي بعده**, **الـ address بتاعه**.
- Plurals use **دول** whatever the gender: **الـ pointers دول**, **الـ arrays دول**.
- A term that isn't in the table: pick one gender, use it the whole way through, and add it to the table in the same commit.

## Glossary

Use Egyptian Arabic for the surrounding explanation and keep the technical terms in English.

| English phrase | Egyptian Arabic phrasing |
| --- | --- |
| points to | بيشاور على |
| stores a value | بيخزن قيمة |
| reads the value | بيقرا القيمة |
| adds a value | بيضيف قيمة |
| removes the value | بيشيل القيمة |
| is empty | فاضي / فاضية |
| is full | مليان / مليانة |
| wraps back to `0` | بيلف ويرجع لـ `0` |

## Lecture 5 examples

### FIFO order

**English**

A queue follows FIFO order. If `1`, `2`, and `3` are already waiting and you enqueue `4`, it joins at the rear. The next dequeue still removes `1` from the front because it arrived first.

**Egyptian Arabic**

الـ queue بتمشي بترتيب FIFO. لو `1` و`2` و`3` مستنيين وعملت enqueue لـ `4`، هيدخل عند الـ rear. أول dequeue بعد كده برضه هيشيل `1` من الـ front عشان هو اللي دخل الأول.

### Circular indexing

**English**

In a circular array, enqueue writes at `rear` and then advances `rear` to the next slot. If the capacity is `5` and `rear` is `4`, the expression `(4 + 1) % 5` gives `0`, so the next write starts at the beginning of the array.

**Egyptian Arabic**

في الـ circular array، الـ enqueue بيكتب عند `rear`، وبعد كده بيحرّك `rear` للمكان اللي بعده. لو الـ capacity بـ `5` و`rear` قيمته `4`، حسبة `(4 + 1) % 5` بتديك `0`، فالمرة الجاية هتكتب في أول الـ array.

### Removing the last node

**English**

When a linked queue has one node left, both `front` and `rear` point to it. After removing that node, set both pointers to `nullptr` so neither keeps the address of freed memory.

**Egyptian Arabic**

لما يفضل node واحد في الـ linked queue، الـ `front` والـ `rear` الاتنين بيشاوروا عليه. بعد ما تشيل الـ node ده، خلي قيمة الاتنين `nullptr` عشان ولا واحد فيهم يفضل شايل الـ address بتاعه بعد ما اتمسح من الـ memory.

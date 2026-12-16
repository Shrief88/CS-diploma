---
tags: [cs512, python, greedy-algorithms, optimization, knapsack, scheduling, huffman-coding, prefix-codes]
course: "CS512"
lecture: 3
date: 2026-12-14
source: "Lecture 3 Greedy Algorithms.pdf"
---
# Lecture 3: Greedy Algorithms

> [!summary] One-line version
> A **greedy algorithm builds its answer one step at a time and always takes the choice that looks best right now**, never going back. That makes it fast and simple, but **most greedy rules are wrong for some input**, so you either prove a rule correct or break it with a counterexample. **Huffman coding** is a greedy rule that is always optimal: repeatedly merge the two least frequent symbols, and the resulting tree gives the shortest prefix-free binary code.

Previous: [[Lecture 2 - Search and Sort]] · Next: [[Lecture 4 - Graph Algorithms]] · Problem solving: [[Lecture 3 - Problem Solving]]

> [!info] Where the material comes from
> The sections follow the slides, with the practice sheet's questions 1 to 6 (all on Huffman coding) worked on [[Lecture 3 - Problem Solving]]. The slides describe the algorithms in words and figures, so **all Python code and running times here are ours**. Other additions (the earliest-finish rule, the Huffman tree properties) and fixes to a few wrong slide numbers are marked in place.

---

## 1. The greedy choice

Many problems are solved by making a sequence of choices. A **greedy algorithm** makes each choice by one rule: **take the option that looks best right now**, without thinking about later steps and without ever undoing a choice. You make a locally optimal choice in the hope of reaching a globally optimal solution.

That hope comes true when the problem has the **greedy-choice property**: **some optimal solution starts with the greedy choice**, so taking it never rules out the best answer, and what is left is a smaller problem of the same kind. The greedy algorithm is correct when this holds at **every** step and solving the remaining subproblem optimally, added to the greedy choice, gives an optimal solution to the whole problem. When it doesn't hold, greedy can go wrong.

The slides' first example: what is the largest number you can write using **all** of the digits 3, 9, 5, 9, 7, 1?

The greedy rule is to put the biggest digit you have left in the next position:

1. Find the largest digit.
2. Append it to the number.
3. Remove it from the list of digits.
4. Repeat while there are digits left.

```python
def largest_number(digits):
    digits = list(digits)          # work on a copy
    result = ""
    while digits:                  # 4. repeat while digits are left
        d = max(digits)            # 1. find the largest digit
        result += str(d)           # 2. append it to the number
        digits.remove(d)           # 3. remove it from the list
    return result

print(largest_number([3, 9, 5, 9, 7, 1]))   # 997531
```

| Step | Digits left | Largest | Number so far |
|---|---|---|---|
| 1 | 3, 9, 5, 9, 7, 1 | 9 | `9` |
| 2 | 3, 5, 9, 7, 1 | 9 | `99` |
| 3 | 3, 5, 7, 1 | 7 | `997` |
| 4 | 3, 5, 1 | 5 | `9975` |
| 5 | 3, 1 | 3 | `99753` |
| 6 | 1 | 1 | `997531` |

Here the greedy choice is always right: a bigger digit in a more significant position beats anything the later positions can add, so the answer is **997531**.

The loop above runs `n` times and each `max` scans up to `n` digits, so it takes `O(n²)` time for `n` digits (it is selection sort from [[Lecture 2 - Search and Sort]], picking the maximum instead of the minimum). Sorting the digits in descending order gives the same answer in `O(n log n)`.

> [!tip] Selection sort is greedy too
> Every pass of selection sort makes a greedy choice (the smallest remaining element goes next) and never revisits it. The slides list it among the greedy algorithms to study, next to Dijkstra's shortest-path algorithm (a later lecture) and Egyptian fractions: write a fraction as a sum of distinct unit fractions (fractions `1/k`) by always taking the largest unit fraction that still fits, so `6/14 = 1/3 + 1/11 + 1/231`.

---

## 2. Making change

> **Money change problem:** given unlimited coins of denominations `d₁ > d₂ > ... > dₘ`, pay an amount `n` using **the fewest coins**.

The denominations are positive and include a 1-coin, so every amount can be paid. The greedy rule is the one cashiers use: take the largest coin that still fits, subtract it, and repeat. In Python (our code):

```python
def greedy_change(amount, coins):
    # coins: positive, sorted from largest to smallest, ending with 1
    used = []
    for c in coins:
        while amount >= c:         # take the largest coin that still fits
            amount -= c
            used.append(c)
    return used

print(greedy_change(48, [25, 10, 5, 1]))                # [25, 10, 10, 1, 1, 1]
print(greedy_change(96, [200, 100, 50, 20, 10, 5, 1]))  # [50, 20, 20, 5, 1]
```

For the slides' US example, `n = 48` cents with coins 25, 10, 5 and 1 (the slides leave the greedy solution blank; it is filled in here):

| Step | Amount left | Largest coin that fits | Coins so far |
|---|---|---|---|
| 1 | 48 | 25 | 25 |
| 2 | 23 | 10 | 25, 10 |
| 3 | 13 | 10 | 25, 10, 10 |
| 4 | 3 | 1 | 25, 10, 10, 1 |
| 5 | 2 | 1 | 25, 10, 10, 1, 1 |
| 6 | 1 | 1 | 25, 10, 10, 1, 1, 1 |

Six coins, which is the minimum. The Egyptian example, 96 LE with notes and coins of 200, 100, 50, 20, 10, 5 and 1, gives `50 + 2×20 + 5 + 1`, five pieces.

The loop does one pass over the `m` denominations plus one step per coin it hands out, `O(m + k)` for `k` coins. Dividing instead (`amount // c` coins of each kind) finds the **counts** in `O(m)`; listing the coins one by one still takes `O(m + k)`. Without a 1-coin the loop can get stuck with money left over: `greedy_change(6, [4, 3])` returns `[4]` and leaves 2 unpaid.

### When greedy change fails

For "typical" coin systems like these, the greedy answer is always optimal. It is **not optimal for every set of denominations**:

| Coins | Amount | Greedy | Optimal |
|---|---|---|---|
| 20, 8, 1 | 24 | `20 + 1 + 1 + 1 + 1` (5 coins) | `8 + 8 + 8` (3 coins) |
| 4, 3, 1 | 6 | `4 + 1 + 1` (3 coins) | `3 + 3` (2 coins) |

Taking the 20 (or the 4) looks best right now, but it leaves a remainder that only 1s can pay. Greedy never goes back to try the smaller coin instead. Finding the true minimum for any coin set needs a method that compares several options, such as dynamic programming.

> [!question]- Find it: for coins 1, 5 and 6, what is the smallest amount where greedy fails?
> Up to 9 greedy is optimal (for example 8 = 6+1+1 and 9 = 6+1+1+1 already use the fewest coins possible). At **10**, greedy gives 6+1+1+1+1 (five coins) but 5+5 uses two.

---

## 3. Optimization problems

The two problems above are **optimization problems**: there are many **feasible solutions** (answers that satisfy the rules), each solution has a value, and you want the best one, not just any one.

- In a **maximization problem** you want the solution with the largest value (the largest number, the most valuable knapsack).
- In a **minimization problem** you want the smallest value (the fewest coins, the earliest finishing time).

A greedy algorithm works in **phases**. In each phase you take the best you can get right now, without regard for future consequences, and you hope that choosing a local optimum at every step ends at the global optimum. Sometimes it does; often it doesn't.

---

## 4. The knapsack problem

> A thief has a knapsack that holds at most `W` kilograms. Each item has a weight and a value. Which items should go in to make the total value as large as possible?

- **Objective function** (what you maximize): the total value in the knapsack.
- **Constraint** (what makes a solution feasible): the total weight of the chosen items can't exceed the capacity `W`.

The slides open with a picture of a 15 kg knapsack and five boxes:

| Box | Weight (kg) | Value ($) | Value per kg |
|---|---|---|---|
| Yellow | 4 | 10 | 2.5 |
| Grey | 1 | 2 | 2 |
| Blue | 2 | 2 | 1 |
| Orange | 1 | 1 | 1 |
| Green | 12 | 4 | 0.33 |

The slide leaves the answer open (worked here). If each box goes in whole or not at all, the best you can do is every box except the green one: 8 kg for **$15**. Taking the green box leaves only 3 kg, which holds at most $4 more (grey + blue), so $8 at best. If you may cut boxes, you can also add 7 kg of the green box (`7/12 × $4 ≈ $2.33`) for about **$17.33**.

There are two versions:

| | Fractional knapsack | 0-1 knapsack |
|---|---|---|
| What you may take | Any fraction of any item (gold dust) | The whole item or nothing (a gold bar) |
| Greedy by value per kg | **Always optimal** | Not always optimal |

### Brute force

For the 0-1 version you can try every subset of items. Order doesn't matter (a subset, not a permutation), and each of the `n` items is either in or out, so there are `2ⁿ` subsets and the running time is at least `Ω(2ⁿ)`. For each subset:

1. Check that it is feasible (total weight ≤ capacity).
2. Add up its values.
3. Keep track of the maximum.

```python
from itertools import product

def knapsack_brute_force(items, capacity):
    # items: list of (name, weight, value)
    best = 0
    # product([0, 1], repeat=n) yields every tuple of n zeros and ones;
    # a 1 in position i means item i is taken, so this visits all 2^n subsets
    for choice in product([0, 1], repeat=len(items)):
        weight = sum(w for (_, w, _), x in zip(items, choice) if x)
        value = sum(v for (_, _, v), x in zip(items, choice) if x)
        if weight <= capacity:                           # 1. feasible?
            best = max(best, value)                      # 2-3. keep the best
    return best
```

With 30 items that is already over a billion subsets, which is why a fast greedy rule is tempting.

### The slides' example

Capacity 50 kg:

| Item | Weight (kg) | Value ($) | Value per kg |
|---|---|---|---|
| Gold | 10 | 60 | 6 |
| Silver | 20 | 100 | 5 |
| Bronze | 30 | 120 | 4 |

The greedy rule is to take items in order of **value per kg**, highest first.

- **Fractional:** take all the gold (10 kg, $60), all the silver (20 kg, $100), and the 20 kg that still fit of the bronze (`20 × $4 = $80`). Total **$240**, and this is the best possible.
- **0-1 with the same greedy rule:** take the gold and the silver (30 kg, $160). The bronze (30 kg) doesn't fit in the remaining 20 kg, so stop at **$160**.
- **0-1 optimal:** silver + bronze, exactly 50 kg, **$220**.

In Python (our code), using `knapsack_brute_force` from above to check the 0-1 optimum:

```python
def fractional_knapsack(items, capacity):
    # items: list of (name, weight, value)
    total = 0
    for name, w, v in sorted(items, key=lambda it: it[2] / it[1], reverse=True):
        if capacity == 0:
            break
        take = min(w, capacity)     # the whole item, or the part that fits
        total += v * take / w
        capacity -= take
    return total

items = [("gold", 10, 60), ("silver", 20, 100), ("bronze", 30, 120)]
print(fractional_knapsack(items, 50))     # 240.0
print(knapsack_brute_force(items, 50))    # 220
```

Sorting dominates, so the fractional greedy takes `O(n log n)` time for `n` items.

Greedy by ratio fails for 0-1 because it filled 30 kg with gold and silver and left 20 kg that no remaining item fits. It can't see that skipping the gold would have made room for the bronze, and it never backtracks.

Another greedy rule, "take the item with the **highest value** first", fails too. Add an item X weighing 50 kg and worth $121. Greedy by value takes X first (the most valuable single item), the knapsack is then full, and the total is $121, while silver + bronze still gives $220. (The slides label the $121 knapsack "Optimal"; it is the greedy-by-value result, and $220 is the optimum.)

> [!warning] These ranking rules fail on the 0-1 knapsack
> Value per kg, highest value and lightest first each have a counterexample (lightest first also takes gold and silver here, for $160). Greedy has no look-ahead and no backtracking, and the slides add that no known greedy algorithm always solves the 0-1 knapsack. Greedy by value per kg is guaranteed optimal **only** for the fractional version, where the leftover space can always be filled with part of the next item.

---

## 5. Why greedy is tempting, and why it is dangerous

The slides sum up greedy design like this: iteratively make greedy decisions and hope everything works out at the end.

| Pros | Cons |
|---|---|
| It is easy to propose several greedy algorithms for the same problem | Most greedy algorithms are **not correct**, even when your intuition says they are |
| The running time is easy to analyze (usually a sort plus one pass) | Correctness is hard to establish, unlike the straightforward induction proofs of other algorithms |

So when you design a greedy algorithm, you have two jobs: argue why the greedy choice is always safe, or look for a small input where it goes wrong. The coin system {1, 3, 4} and the knapsack item X above are exactly such counterexamples.

---

## 6. Scheduling jobs on processors

> You have nine jobs with running times 3, 5, 6, 10, 11, 14, 15, 18 and 20 minutes and three processors. Assign every job to a processor so that **all jobs finish as early as possible**.

The time to completion is the load of the busiest processor, so this is a minimization problem.

The greedy rule in the slides: **do the longest-running jobs first, each on whichever processor becomes free first**.

In Python (our code):

```python
def longest_first(jobs, p):
    loads = [0] * p                          # total minutes on each processor
    plan = [[] for _ in range(p)]
    for job in sorted(jobs, reverse=True):   # longest job first
        k = loads.index(min(loads))          # the first processor to become free
        loads[k] += job
        plan[k].append(job)
    return max(loads), plan

print(longest_first([3, 5, 6, 10, 11, 14, 15, 18, 20], 3))
# (35, [[20, 10, 3], [18, 11, 6], [15, 14, 5]])
```

| Job | Loads before (P1, P2, P3) | Goes to | Loads after |
|---|---|---|---|
| 20 | 0, 0, 0 | P1 | 20, 0, 0 |
| 18 | 20, 0, 0 | P2 | 20, 18, 0 |
| 15 | 20, 18, 0 | P3 | 20, 18, 15 |
| 14 | 20, 18, 15 | P3 | 20, 18, 29 |
| 11 | 20, 18, 29 | P2 | 20, 29, 29 |
| 10 | 20, 29, 29 | P1 | 30, 29, 29 |
| 6 | 30, 29, 29 | P2 (tie with P3) | 30, 35, 29 |
| 5 | 30, 35, 29 | P3 | 30, 35, 34 |
| 3 | 30, 35, 34 | P1 | 33, 35, 34 |

All jobs finish after **35 minutes** (P2 runs 18 + 11 + 6). That isn't bad, but a better schedule exists:

| Processor | Jobs | Load |
|---|---|---|
| P1 | 20, 14 | 34 |
| P2 | 18, 11, 5 | 34 |
| P3 | 15, 10, 6, 3 | 34 |

**Why 34 is optimal:** the jobs add up to 102 minutes of work, and three processors can do at most 3 minutes of work per minute, so no schedule can finish before `102 / 3 = 34` minutes. This schedule reaches that bound. **Why other optimal schedules exist:** you can swap which processor gets which group, or regroup the jobs (for example 20 + 11 + 3, 18 + 10 + 6, 15 + 14 + 5 also gives 34 on every processor).

One way to find the best schedule is brute force: try all ways to assign the jobs to processors, `3⁹ = 19683` here and `pⁿ` in general for `n` jobs and `p` processors, which takes exponential time. Here you don't need it, because the lower bound already proves that the 34-minute schedule is optimal. The longest-first greedy takes `O(n log n)` to sort plus `O(n·p)` to pick processors, and gives a good, but not always optimal, answer.

---

## 7. Activity selection

> **Input:** a set `S` of `n` activities `a₁, a₂, ..., aₙ`, where activity `i` starts at time `sᵢ` and finishes at `fᵢ`.
> **Output:** the largest possible subset of **compatible** activities. Two activities are compatible if their time intervals don't overlap.

Think of one lecture hall and many requests to book it: you want to accept as many as possible. Every activity has `sᵢ < fᵢ` (it takes some time), and an activity may start exactly when the previous one finishes.

The slides' figure draws three rows of intervals on a time line, with two, two and three intervals. The intervals within each row don't overlap, so each row is a compatible set; the question is how large such a set can get.

The slides state the problem only. The classic greedy rule (added here) is: **sort by finish time, and take each activity that starts at or after the finish of the last one you took.** Finishing as early as possible leaves the most room for everything after it.

In Python (our code):

```python
def select_activities(activities):
    # activities: list of (name, start, finish)
    chosen = []
    last_finish = float("-inf")
    for name, s, f in sorted(activities, key=lambda a: a[2]):   # earliest finish first
        if s >= last_finish:          # compatible with everything chosen so far
            chosen.append(name)
            last_finish = f
    return chosen

acts = [("A", 1, 3), ("B", 2, 5), ("C", 4, 7), ("D", 1, 8),
        ("E", 5, 9), ("F", 8, 10), ("G", 9, 11)]
print(select_activities(acts))   # ['A', 'C', 'F']
```

| Activity (sorted by finish) | Start, finish | Starts after last finish? | Last finish after |
|---|---|---|---|
| A | 1, 3 | yes (nothing chosen yet) | 3 |
| B | 2, 5 | no (2 < 3) | 3 |
| C | 4, 7 | yes (4 ≥ 3) | 7 |
| D | 1, 8 | no (1 < 7) | 7 |
| E | 5, 9 | no (5 < 7) | 7 |
| F | 8, 10 | yes (8 ≥ 7) | 10 |
| G | 9, 11 | no (9 < 10) | 10 |

Three activities, A, C and F, and no compatible set of four exists. Sorting takes `O(n log n)` and the scan `O(n)`.

> [!warning] Other "obvious" greedy rules can fail
> **Earliest start first** fails on one long activity (0, 10) with three short ones inside it, (1, 2), (3, 4), (5, 6): it takes the long one and gets 1 activity instead of 3. **Shortest first** fails on (0, 5), (4, 6), (5, 10): the shortest, (4, 6), overlaps both others, so it gets 1 instead of 2. Of the three rules here, only earliest finish is always optimal. (Its mirror image, latest start first scanned from the end, also works.)

---

## 8. Data compression

**Data compression** reduces the storage or bandwidth needed for digital information by encoding the data in fewer bits than the original representation: original data goes into a compression algorithm, and a smaller encoded file comes out. Smaller files take less disk space and travel faster over a network.

There are two kinds:

| | Lossless | Lossy |
|---|---|---|
| Data loss | None: removes statistical or representational redundancy | Some information is permanently discarded (what people barely notice) |
| Reconstruction | Exact | Approximate |
| Quality | Original quality preserved | May be reduced |
| File size | Usually larger | Usually smaller |
| Examples | PNG (images), FLAC (audio), ZIP (files), GIF (uses lossless LZW) | JPEG (images), MP3 and AAC (audio), MPEG / H.264 (video) |
| Choose it when | Exact data is required: medical or scientific data, documents, source code, archives | Smaller files matter more and a small quality loss is fine: web images, streaming |

For illustration (real ratios depend on the file and settings), a 10 MB file might compress to 7 MB losslessly and come back as exactly the original 10 MB, or to 1 MB lossily and come back similar but not identical.

**Huffman encoding** is a popular **lossless** method: it gives every character a variable-length binary code, with **shorter codes for more frequent characters**, to minimize the average length of the encoded output.

---

## 9. Fixed-length and variable-length codes

The slides present the standard character codes as **fixed-length codes**, where every character takes the same number of bits:

- **ASCII**: the slides say 8 bits per character and 256 characters. Strictly, ASCII is a 7-bit code with 128 characters, but each character is normally stored in one 8-bit byte, so **one byte per ASCII character** is the baseline used below.
- **Unicode**, in the slides' version, uses 16 bits per character, can encode 65,536 characters and includes every ASCII character.

(That describes early 16-bit Unicode. Today Unicode has 1,114,112 code points, and its usual encodings are variable-length: UTF-8 uses 1 to 4 bytes per code point, and UTF-16 uses one or two 16-bit units. The slides' point about wasted space still applies to a fixed 16-bit encoding.)

If a message only uses a few symbols, you need far fewer bits. With five symbols A, B, C, D, E, two bits give only `2² = 4` patterns, which is not enough, so a fixed-length code needs **3 bits** per symbol (`2³ = 8 ≥ 5`). In general, `k` symbols need the smallest `b` with `2ᵇ ≥ k`, written `⌈log₂ k⌉` (the base-2 logarithm rounded up): 4 symbols need 2 bits, 5 to 8 symbols need 3, and 9 to 16 need 4. The 12-symbol message `DEAACAAAAABA` then takes `12 × 3 = 36` bits.

Fixed-length codes have two drawbacks:

- **Wasted space.** A 16-bit encoding such as UTF-16 uses twice the space of one byte per character on plain text that only uses ASCII characters.
- **Every character costs the same**, although some are far more common: in English, `a` and `e` appear much more often than `q` and `z`.

The fix is a **variable-length code**: when you know how often each character occurs, give the frequent ones short codes and the rare ones long codes. With frequency data and a wide spread of frequencies, the slides quote savings of 20% to 90%; that range is illustrative, and the real saving depends on the data.

The slides' running example is the 15-character message `AAAAABBBBCCCDDE`:

| Character | A | B | C | D | E |
|---|---|---|---|---|---|
| Frequency | 5 | 4 | 3 | 2 | 1 |
| Fixed-length code | `000` | `001` | `010` | `011` | `100` |
| Variable-length code | `10` | `11` | `00` | `010` | `011` |

At one byte per ASCII character, the message takes `15 × 8 = 120` bits. A 3-bit fixed code takes 45. The variable-length code gives A and B, the most common, only 2 bits.

> [!question]- Count it: how many bits does `AAAAABBBBCCCDDE` take with the variable-length code above?
> `5×2 + 4×2 + 3×2 + 2×3 + 1×3 = 10 + 8 + 6 + 6 + 3 = 33` bits, against 45 for the 3-bit fixed code and 120 for ASCII.

Variable-length codes have one catch: the decoder has to know where each code ends. They must be designed so that decoding is still unambiguous, which is the next section.

---

## 10. Prefix codes

A **prefix** of a string is an initial segment of it. For codes, one code is a prefix of another if the second one starts with it: in the codes `0` and `01`, `0` is a prefix of `01`.

A **prefix code** (also called **prefix-free**) is one where **no codeword is a prefix of another codeword**. Then you can decode left to right without any commas or spaces: the moment the bits you have read match a codeword, that codeword is complete, because no longer codeword starts the same way.

**Example 1 (prefix-free):** A = `0`, B = `10`, C = `11`. `0` is not the start of `10` or `11`, and `10` is not the start of `11`. The bits `01011` split only one way, `0 | 10 | 11`, which is `ABC`.

**Example 2 (not prefix-free):** A = `0`, B = `10`, C = `100`. Here `10` is a prefix of `100`. (The slides say "0 is a prefix of 10", but `10` starts with 1; the clash is between B and C.) After reading `10` you can't tell whether that is B or the start of C. For example, `1000` could be `10 0 0` (BAA) or `100 0` (CA).

> [!note] Why a tree always gives a prefix code
> Put the symbols at the **leaves** of a binary tree, label every left edge 0 and every right edge 1, and let each symbol's code be the path from the root to its leaf. A codeword can only be a prefix of another if its node lies on the other's path, which would make it an internal node. Since every symbol sits at a leaf, and the internal nodes don't stand for any symbol, no codeword is a prefix of another. Huffman's codes come from such a tree, so they are prefix-free by design.

---

## 11. Huffman's algorithm

David A. Huffman published the method in 1952 ("A Method for the Construction of Minimum Redundancy Codes"). The idea: short codes for frequent symbols, built as a binary tree greedily, and decoded without ambiguity.

1. Count the frequency of every symbol.
2. Create one leaf node per symbol.
3. Select the two nodes with the smallest frequencies.
4. Join them under a new parent whose frequency is the sum of theirs.
5. Repeat steps 3 and 4 until only one node, the root, remains.
6. Label left edges 0 and right edges 1, and read each symbol's code from the root-to-leaf path.

The final tree is called the **Huffman tree**. The greedy choice is in step 3: the two rarest nodes are merged first, so rare symbols tend to end up deep in the tree with long codes.

### Worked example: `AAAAABBBBCCCDDE`

Frequencies: A = 5, B = 4, C = 3, D = 2, E = 1 (15 characters).

| Step | Two smallest nodes | New parent | Nodes left |
|---|---|---|---|
| 1 | E (1), D (2) | (D,E) = 3 | A 5, B 4, C 3, (D,E) 3 |
| 2 | C (3), (D,E) (3) | (C,D,E) = 6 | B 4, A 5, (C,D,E) 6 |
| 3 | B (4), A (5) | (A,B) = 9 | (C,D,E) 6, (A,B) 9 |
| 4 | (C,D,E) (6), (A,B) (9) | root = 15 | only the root |

The root's frequency is 15, the length of the message, as it must be: every merge adds up the frequencies below it. The finished tree, as the slides draw it:

```mermaid
flowchart TB
    R(("15")) -->|0| N6(("6"))
    R -->|1| N9(("9"))
    N6 -->|0| C["C: 3"]
    N6 -->|1| N3(("3"))
    N3 -->|0| D["D: 2"]
    N3 -->|1| E["E: 1"]
    N9 -->|0| A["A: 5"]
    N9 -->|1| B["B: 4"]
```

Reading the paths from the root:

| Character | Frequency | Code | Code length | Bits used |
|---|---|---|---|---|
| A | 5 | `10` | 2 | 5 × 2 = 10 |
| B | 4 | `11` | 2 | 4 × 2 = 8 |
| C | 3 | `00` | 2 | 3 × 2 = 6 |
| D | 2 | `010` | 3 | 2 × 3 = 6 |
| E | 1 | `011` | 3 | 1 × 3 = 3 |
| **Total** | 15 | | | **33** |

The frequent symbols A, B and C get 2-bit codes; the rare D and E get 3-bit codes. Replacing each character by its code gives the 33-bit stream

```text
10 10 10 10 10 11 11 11 11 00 00 00 010 010 011
= 101010101011111111000000010010011
```

(The slides print this stream with two of B's bits missing, 31 bits in all; the correct stream has 33.)

**Compression:** at one byte per character the original takes `15 × 8 = 120` bits, and the Huffman version 33 bits, saving `120 − 33 = 87` bits. The compression ratio is `120 / 33 ≈ 3.64 : 1`, a reduction of `87 / 120 = 72.5%`. This ignores the space needed to store the tree or code table, which the decoder also needs.

> [!note] Which child goes on the left?
> Any consistent choice gives an optimal code. The slides' figures don't agree with each other: the step 1 figure puts D (2) left of E (1), the step 3 figure puts B left of A, and the complete tree puts A left of B. This note uses the complete tree, which matches the slides' code table and the stream above. The priority-queue version in the next section, and the practice sheet's answer key, always make the **first node removed (the smaller) the left child**; with that rule E = `010`, D = `011`, B = `10`, A = `11`. Each code keeps its length, so the total is still 33 bits. On an exam, use one rule throughout and say which.

---

## 12. Building the tree with a priority queue

A practical implementation keeps the nodes in a **priority queue**: a queue where the item with the highest priority leaves first, whatever order the items arrived in. Here the **lower** the frequency, the **higher** the priority, so the two smallest nodes are always at the front. The complete algorithm, in pseudocode:

```text
HUFFMAN(text)
    if text is empty: return (no tree, no bits)
    count how often each character occurs in text
    Q = priority queue holding one leaf node per distinct character
    while Q holds two or more nodes
        left   = DEQUEUE(Q)              // the next two dequeues return
        right  = DEQUEUE(Q)              // the two smallest nodes
        parent = new node with children left and right
        parent.freq = left.freq + right.freq
        ENQUEUE(Q, parent)
    root = DEQUEUE(Q)                    // the single node left
    if root is a leaf: its character gets the code "0"
    else traverse the tree from root: left edge = 0, right edge = 1,
        a codeword is complete when a leaf is reached
    scan text again and write each character's codeword
```

**Why a priority queue?** If you kept the nodes in a plain list and scanned it for the two smallest every time, each merge would cost `O(n)` and the `n − 1` merges `O(n²)`. A **min-heap** is a structure that hands back its smallest item and accepts a new one in `O(log n)` time each, so all the merges together cost `O(n log n)`. Python's standard `heapq` module keeps an ordinary list arranged as a min-heap: `heappush` adds an item and `heappop` removes the smallest. The items below are tuples, and Python compares tuples left to right: by frequency first, and by the second entry only when frequencies tie.

The slides define the node in Java (`myChar`, `myFrequency`, `myLeft`, `myRight`). In Python (our code), with `heapq` as the priority queue:

```python
import heapq
from collections import Counter

class Node:
    def __init__(self, freq, char=None, left=None, right=None):
        self.freq = freq      # frequency of this subtree
        self.char = char      # the character (leaves only)
        self.left = left      # left subtree (edge 0)
        self.right = right    # right subtree (edge 1)

def build_huffman_tree(freq):
    if not freq:
        return None           # empty text: no tree and no bits
    heap = []
    order = 0                 # breaks ties: older nodes come out first
    for ch, f in sorted(freq.items(), key=lambda p: p[1]):
        heapq.heappush(heap, (f, order, Node(f, ch)))
        order += 1
    while len(heap) > 1:
        f1, _, left = heapq.heappop(heap)    # smallest: left subtree
        f2, _, right = heapq.heappop(heap)   # next smallest: right subtree
        heapq.heappush(heap, (f1 + f2, order, Node(f1 + f2, left=left, right=right)))
        order += 1
    return heap[0][2]                        # the root

def make_codes(node, path="", codes=None):
    if codes is None:
        codes = {}
    if node is None:                         # empty text
        return codes
    if node.char is not None:                # a leaf: the codeword is complete
        codes[node.char] = path or "0"       # a one-symbol text still needs 1 bit
    else:
        make_codes(node.left, path + "0", codes)    # left is 0
        make_codes(node.right, path + "1", codes)   # right is 1
    return codes

def encode(text, codes):
    return "".join(codes[ch] for ch in text)

text = "Eerie eyes seen near lake."
root = build_huffman_tree(Counter(text))
codes = make_codes(root)
bits = encode(text, codes)
print(len(bits))   # 84
```

The `order` number does two jobs: Python never has to compare two `Node` objects when frequencies tie, and among equal frequencies the node that entered the queue first leaves first, which is how the slides' figures break ties.

### Worked example: "Eerie eyes seen near lake."

The text has 26 characters (counting the spaces and the period):

| Char | E | e | r | i | space | y | s | n | a | l | k | . |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Frequency | 1 | 8 | 2 | 1 | 4 | 1 | 2 | 2 | 2 | 1 | 1 | 1 |

The queue starts (front first) as `E1 i1 y1 l1 k1 .1 r2 s2 n2 a2 sp4 e8`. Below, `[x y]n` is a subtree with frequency `n`, and a new node goes behind any node with the same frequency.

| Step | Dequeued (left, right) | New node | Queue after (front first) |
|---|---|---|---|
| 1 | E1, i1 | `[E i]2` | y1 l1 k1 .1 r2 s2 n2 a2 `[E i]2` sp4 e8 |
| 2 | y1, l1 | `[y l]2` | k1 .1 r2 s2 n2 a2 `[E i]2` `[y l]2` sp4 e8 |
| 3 | k1, .1 | `[k .]2` | r2 s2 n2 a2 `[E i]2` `[y l]2` `[k .]2` sp4 e8 |
| 4 | r2, s2 | `[r s]4` | n2 a2 `[E i]2` `[y l]2` `[k .]2` sp4 `[r s]4` e8 |
| 5 | n2, a2 | `[n a]4` | `[E i]2` `[y l]2` `[k .]2` sp4 `[r s]4` `[n a]4` e8 |
| 6 | `[E i]2`, `[y l]2` | `[Eiyl]4` | `[k .]2` sp4 `[r s]4` `[n a]4` `[Eiyl]4` e8 |
| 7 | `[k .]2`, sp4 | `[k . sp]6` | `[r s]4` `[n a]4` `[Eiyl]4` `[k . sp]6` e8 |
| 8 | `[r s]4`, `[n a]4` | `[rsna]8` | `[Eiyl]4` `[k . sp]6` e8 `[rsna]8` |
| 9 | `[Eiyl]4`, `[k . sp]6` | 10 | e8 `[rsna]8` 10 |
| 10 | e8, `[rsna]8` | 16 | 10, 16 |
| 11 | 10, 16 | root 26 | root 26 only |

Twelve symbols need 11 merges (each merge turns two nodes into one). The root's frequency, 26, equals the number of characters in the text. Notice what happens to the rare characters: the six that occur once were merged first, so they sink to the bottom of the tree and get the longest codes.

```mermaid
flowchart TB
    R(("26")) -->|0| T10(("10"))
    R -->|1| T16(("16"))
    T10 -->|0| T4a(("4"))
    T10 -->|1| T6(("6"))
    T4a -->|0| T2a(("2"))
    T4a -->|1| T2b(("2"))
    T2a -->|0| UE["E: 1"]
    T2a -->|1| I["i: 1"]
    T2b -->|0| Y["y: 1"]
    T2b -->|1| L["l: 1"]
    T6 -->|0| T2c(("2"))
    T6 -->|1| SP["space: 4"]
    T2c -->|0| K["k: 1"]
    T2c -->|1| DOT["period: 1"]
    T16 -->|0| LE["e: 8"]
    T16 -->|1| T8(("8"))
    T8 -->|0| T4b(("4"))
    T8 -->|1| T4c(("4"))
    T4b -->|0| Rr["r: 2"]
    T4b -->|1| S["s: 2"]
    T4c -->|0| N["n: 2"]
    T4c -->|1| A["a: 2"]
```

Traversing the tree (left is 0, right is 1, and a codeword is only complete at a leaf) gives:

| Char | E | i | y | l | k | . | space | e | r | s | n | a |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Code | `0000` | `0001` | `0010` | `0011` | `0100` | `0101` | `011` | `10` | `1100` | `1101` | `1110` | `1111` |

The most frequent character, `e`, gets the shortest code (2 bits). Rescanning the text and replacing each character gives:

| Piece of text | Codes | Bits |
|---|---|---|
| `Eerie` | `0000 10 1100 0001 10` | 16 |
| space | `011` | 3 |
| `eyes` | `10 0010 10 1101` | 12 |
| space | `011` | 3 |
| `seen` | `1101 10 10 1110` | 12 |
| space | `011` | 3 |
| `near` | `1110 10 1111 1100` | 14 |
| space | `011` | 3 |
| `lake.` | `0011 1111 0100 10 0101` | 18 |
| **Total** | | **84** |

That is **84 bits**: `e` contributes `8 × 2 = 16`, the space `4 × 3 = 12`, and the other ten characters 56 bits (4 bits per occurrence, 14 occurrences). ASCII needs `8 × 26 = 208` bits. (The slides say 73 bits and print a 73-bit stream that leaves out part of the text; counting every character gives 84.)

**Why is there no separator between the codes?** Because the code is prefix-free (section 10), the decoder always knows where one code ends.

**Running time:** with `n ≥ 1` distinct symbols, the queue starts with `n` nodes and the loop does `n − 1` merges (none for a one-symbol text), each with two dequeues and one enqueue on a heap of at most `n` nodes. That is `O(n log n)` to build the tree, plus `O(m)` to count the `m` characters of the text and `O(m + b)` to write the `b` output bits. In total, `O(m + n log n + b)`.

---

## 13. Decoding

The decoder needs the same tree (or code table) that was used for encoding. It then reads the bits one at a time:

1. Start at the root.
2. Read a bit: 0 means go to the left child, 1 means go to the right child.
3. When you reach a leaf, output its character and go back to the root.
4. Continue with the next bit until the bits run out.

In Python (our code), using the tree from section 12:

```python
def decode(bits, root):
    if root is None:                   # empty text
        return ""
    if root.char is not None:          # one-symbol text: the tree is a single leaf
        return root.char * len(bits)   # each bit "0" stands for one symbol
    out = []
    node = root
    for b in bits:
        node = node.left if b == "0" else node.right
        if node.char is not None:      # reached a leaf
            out.append(node.char)
            node = root                # start the next character
    return "".join(out)

print(decode(bits, root) == text)      # True: lossless
```

With the tree from section 11, `101100` splits as `10 | 11 | 00`: right-left reaches A, right-right reaches B, left-left reaches C, so the message is `ABC`. Decoding takes one step per bit.

**How does the receiver get the tree?** Two options:

- **Build a tree for each file** from that file's frequencies and send it along. The codes fit the file best, but the tree itself takes space, a big hit for small files.
- **Use a predetermined tree** built from statistics of typical text files or file types. Nothing extra is sent, but the codes fit a particular file less well.

The output is a stream of **bits**, while files and networks usually work in bytes, so the last byte may need padding.

> [!question]- Decode it: using the "Eerie eyes" codes, what is `10100011011110111101111110000110101`?
> Split at each leaf: `10 | 10 | 0011 | 011 | 1101 | 1110 | 1111 | 1100 | 0011 | 0101` = e, e, l, space, s, n, a, r, l, period, so the message is **"eel snarl."** (35 bits for 10 characters).

---

## 14. Why Huffman is greedy, and why it is optimal

**It is greedy** because at every iteration it makes a locally optimal choice: combine the two nodes with the smallest frequencies. It does not explore every possible binary tree.

**It is optimal.** For known symbol frequencies, Huffman produces the binary prefix-free code that minimizes the total number of encoded bits among all codes that give each symbol its own codeword,

`B(T) = Σ f(c) × d(c)`, summed over every symbol `c`,

where `f(c)` is the frequency of `c` and `d(c)` is its depth in the tree (the length of its code). Dividing by the total frequency gives the **weighted average code length**: `33 / 15 = 2.2` bits per character for `AAAAABBBBCCCDDE`, against 3 for a fixed-length code.

> [!tip] Why merging the two rarest symbols is safe
> In any optimal tree, the two least frequent symbols can be moved to the deepest level as siblings without making the total worse: swapping a rare symbol down and a common one up can only lower `Σ f(c) × d(c)`. So the first merge never rules out the best answer, and the same argument repeats on the smaller problem where the merged pair acts as one symbol.

Two properties of every Huffman tree follow from the way it is built (added here; you need them to judge whether a set of codes could have come from Huffman):

- **Every internal node has exactly two children** (a full binary tree), because each new node is created from two nodes. So no code can be shortened by dropping a bit: if a node had only one child, you could remove that edge and get a shorter prefix code.
- **The deepest leaves come in sibling pairs**, so with at least two symbols the longest code length appears at least twice. Take a leaf at the greatest depth. Its parent has two children, and the other child can't have anything below it, since nothing is deeper than this leaf. So the other child is also a leaf at the same depth: its codeword has the same length and differs only in the last bit. A code set with a single longest codeword can't be a Huffman code.

When frequencies tie, different tie-breaking gives different trees and codes, but the total number of bits is always the same optimum.

- **Applications:** ZIP / DEFLATE compression, JPEG (one of its coding stages), and data transmission.
- **Advantages:** lossless reconstruction, an efficient representation, and the optimal binary prefix code for known frequencies.
- **Limitations:** the tree or code table takes extra space, the saving depends on the frequencies, and uniform data (all symbols equally common) gains little.

| Term | Meaning |
|---|---|
| Frequency | Number of occurrences of a symbol |
| Huffman tree | The binary tree used to generate the codes |
| Greedy strategy | Repeatedly combine the two smallest frequencies |
| Prefix-free code | No codeword is a prefix of another |
| Lossless compression | The original data can be recovered exactly |

The slides' practice question, with this table:

| Character | A | B | C | D | E |
|---|---|---|---|---|---|
| Frequency | 10 | 15 | 30 | 16 | 29 |

> [!question]- Try it: build the Huffman tree, give each code, encode `ABCDE`, and compare with a 3-bit fixed code
> Merges: A 10 + B 15 = 25; D 16 + (A,B) 25 = 41; E 29 + C 30 = 59; 41 + 59 = 100 (root). With the smaller node on the left: D = `00`, A = `010`, B = `011`, E = `10`, C = `11`.
> `ABCDE` = `010 011 11 00 10`, **12 bits**, against `5 × 3 = 15` bits with a fixed-length code. Over the whole text of 100 characters: `10×3 + 15×3 + 30×2 + 16×2 + 29×2 = 225` bits, against 300.

---

## Cheat sheet

- **Greedy:** at each step take the choice that looks best now, never undo it. It is correct when the greedy choice is safe at every step (some optimal solution starts with it) and an optimal answer to the rest completes an optimum. Fast and easy to analyze, but **most greedy rules are wrong**: prove the rule or find a counterexample.
- **Optimization problem:** many feasible solutions, each with a value; maximize or minimize it. Brute force over all subsets is `Ω(2ⁿ)`.
- **Making change:** largest coin first. Optimal for coins like 25/10/5/1, **fails** for {1, 3, 4} at 6 (4+1+1 vs 3+3) and {1, 8, 20} at 24 (5 coins vs 8+8+8).
- **Knapsack:** greedy by value/weight is **optimal for fractional** ($240 in the slides' example) and **can fail for 0-1** ($160 greedy vs $220 optimal), as can ranking by value or by lightest weight.
- **Scheduling, longest job first:** 35 minutes on the slides' 9 jobs; the optimum is 34, proved by the lower bound total work 102 / 3 processors.
- **Activity selection:** sort by **finish time**, take each activity that starts at or after the last chosen finish. `O(n log n)`.
- **Lossless vs lossy:** lossless (Huffman, ZIP, PNG) reconstructs exactly; lossy (JPEG, MP3) discards information for smaller files.
- **Fixed length:** `⌈log₂ k⌉` bits for `k` symbols (5 symbols need 3 bits). **Prefix-free:** no codeword starts another, so no separators are needed.
- **Huffman:** count frequencies; repeatedly merge the two smallest nodes (first removed = left = 0); codes are root-to-leaf paths. Root frequency = text length. `n − 1` merges for `n ≥ 1` symbols, `O(n log n)` with a min-heap for `n` distinct symbols.
- **Cost:** `Σ f(c) × len(c)`; `AAAAABBBBCCCDDE` takes 33 bits (120 at one byte per character, ratio ≈ 3.64:1, 72.5% saved); "Eerie eyes seen near lake." takes 84 bits (208 in ASCII).
- **Decode:** from the root, 0 = left, 1 = right; at a leaf output the symbol and restart at the root.
- **Huffman tree shape:** every internal node has two children, so the deepest leaves come in sibling pairs and, with at least two symbols, the longest code length appears at least twice. Ties change the codes but not the total bits.

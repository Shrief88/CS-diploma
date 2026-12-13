---
tags: [cs512, python, algorithms, fibonacci, running-time, best-worst-average-case, counting-operations]
course: "CS512"
lecture: 1
date: 2026-12-14
source: "Lecture 1 Introduction.pdf"
---
# Lecture 1: Introduction

> [!summary] One-line version
> An algorithm is a well-defined sequence of steps that turns an input into an output, and **the choice of algorithm often matters more than the speed of the computer**: the naive recursive Fibonacci needs about 10^21 steps for `n = 100`, while a simple loop needs 202. To compare algorithms fairly, you **count operations as a function of the input size** and look at the best, worst and average case.

Next: [[Lecture 2 - Search and Sort]]

> [!info] Where the material comes from
> The sections follow the slides; this lecture has **no practice sheet questions**. Runnable Python versions of the slides' pseudocode, the exact step counts behind the slides' rounded figures, and a short preview of order of growth (formalized in a later lecture) are added; additions and slide fixes are marked in place.

---

## 1. Why algorithms matter

Algorithms show up in every area of computer science. For example:

| Area | Algorithms it depends on |
|---|---|
| Operating systems and compilers | Scheduling algorithms and efficient data structures |
| Networking | Shortest-path algorithms (routing packets) |
| Machine learning | Fast geometric algorithms and similarity search |
| Cryptography | Fast number-theoretic and algebraic algorithms |
| Computational biology | Algorithms on strings, often using dynamic programming |

Many things affect how fast a program runs: the hardware, the compiler, the programming language, the operating system, the data structures, and the **algorithm**. This course is about the last one, because it is the factor you control most directly and the one that can change the running time by the largest amount.

A 2010 report to the US President made the same point: Moore's Law (transistor density doubling every 1 to 2 years) gave huge speedups, but "in many areas, performance gains due to improvements in algorithms have vastly exceeded even the dramatic performance gains due to increased processor speed."

> [!tip] Why a better algorithm beats a faster computer
> A faster computer divides the running time by a constant, say 2 or 10. A better algorithm can change *how the time grows* with the input. When the input is large enough, a slow machine running a good algorithm finishes long before a fast machine running a bad one. Section 4 shows this with real numbers.

Picture the running times of two algorithms as curves, with input size `n` on the horizontal axis and time on the vertical axis. The one that grows faster (say like `n³`) may start lower, because it has less overhead, so it can win on small inputs. But the curves cross at some input size, often called `n₀`, and from there on the slower-growing algorithm (say like `n²`) is faster for every larger input. Algorithm analysis cares about that side of the crossing, because that is where running time becomes a problem.

One way the slides put it: to become a world-class programmer, you can program every day for ten years, or program every day for two years and take an algorithms class.

---

## 2. What an algorithm is

> An algorithm is any well-defined computational procedure that takes some value, or set of values, as **input** and produces some value, or set of values, as **output**. It is a sequence of computational steps that transform the input into the output.

"Well-defined" means each step is precise enough that there is no doubt about what to do next. A recipe that says "add some salt" is not an algorithm; "add 5 g of salt" is a step.

### Where the word comes from

The word comes from **Muhammad ibn Musa Al-Khwarizmi**, a mathematician and astronomer who worked at the House of Wisdom in Baghdad around 820 AD under the Abbasid Caliph Al-Ma'mun. His book *The Compendious Book on Calculation by Completion and Balancing* gave the first systematic solution of linear and quadratic equations, which is why he is called the "father of algebra" (the word *algebra* comes from *al-jabr* in the title).

His book *On the Calculation with Hindu Numerals* explained arithmetic with the decimal (Arabic) numerals. The original was lost, but a Latin translation from the 1100s helped spread this number system in Europe, where his name was Latinized as *Algorithmi*. The Old French word *algorisme* first meant "the Arabic numeral system", and only later came to mean any step-by-step recipe for solving a computational problem.

---

## 3. Can't a fast computer just do it?

A computer does two things very well:

- **It calculates**: about a billion operations per second, about one operation in the time light travels one foot (about 30 cm). (The slides say two.)
- **It remembers**: hundreds of gigabytes of storage, enough for roughly 1.5 million standard books.

So why bother designing clever algorithms? Because some problems are too big even for that speed and that memory.

**Brute-force calculation is too slow.** Here are two back-of-the-envelope estimates. They assume a more conservative 100 million simple operations per second; even at a full billion, one web search would still take over 12 hours:

| Task | Brute-force cost | Time |
|---|---|---|
| Search the web for a word | 45 billion pages × 100 words per page × 10 operations per word | about 5.2 days per search |
| Choose a chess move | 35 moves per position, looking 6 moves ahead: 35^6 ≈ 1.8 billion move sequences to check × 100 operations each | about 30 minutes per move |

**Precomputing every answer needs too much storage.** You might try to compute all the answers ahead of time and look them up. For chess, experts estimate about 10^123 different possible games (complete move histories), but there are only about 10^80 atoms in the observable universe. There is nowhere to store them.

The conclusion: raw speed and storage are not enough. You also need **good algorithm design**.

---

## 4. Case study: computing Fibonacci numbers

### The problem

The Fibonacci numbers (Fibonacci used them to model rabbit populations) are defined by:

```text
F(0) = 0
F(1) = 1
F(n) = F(n-1) + F(n-2)    for n > 1
```

This gives 0, 1, 1, 2, 3, 5, 8, 13, 21, 34, ... The numbers grow fast: `F(20) = 6765`, `F(50) = 12586269025`, `F(100) = 354224848179261915075` (21 digits), `F(500)` has 105 digits, and `F(999)` has 209 digits.

- **Input:** an integer `n ≥ 0`.
- **Output:** `F(n)`.

Some books start the sequence with `F(0) = F(1) = 1` instead. That only shifts it by one place; this course uses `F(0) = 0, F(1) = 1`.

### Algorithm 1: the direct recursive translation

The most obvious algorithm copies the definition:

```text
FibRecurs(n)
    if n ≤ 1:
        return n
    else:
        return FibRecurs(n − 1) + FibRecurs(n − 2)
```

The same algorithm in Python (our translation of the slide's pseudocode):

```python
def fib_recurs(n):
    if n <= 1:
        return n
    return fib_recurs(n - 1) + fib_recurs(n - 2)

print(fib_recurs(10))   # 55
```

It is clearly correct. But how long does it take? Let **T(n)** be the number of lines of code executed by `FibRecurs(n)`:

- If `n ≤ 1`, it runs 2 lines (the `if` test and `return n`), so `T(n) = 2`.
- Otherwise it runs 3 lines of its own (the `if` test, the `else`, and the `return` with its addition) plus all the lines of the two recursive calls:

```text
T(n) = 2                          if n ≤ 1
T(n) = T(n − 1) + T(n − 2) + 3    otherwise
```

This looks like the Fibonacci recurrence with something extra added, so `T(n) ≥ F(n)`: the work grows at least as fast as the Fibonacci numbers themselves. For `n = 100`, `T(100)` is about 10^21 (the slides quote about 1.77 sextillion, 1.77 × 10^21). At a billion lines per second (a 1 GHz machine), that takes **tens of thousands of years** (the slides say 56,000).

Solving the recurrence above exactly gives `T(100) ≈ 2.9 × 10^21` lines, a bit more than the slides' figure, and roughly 90,000 years at a billion lines per second. The exact number doesn't change the lesson: both are about 10^21, far beyond what any computer can do.

### Why so slow?

Draw the calls as a tree. `F(n)` calls `F(n−1)` and `F(n−2)`; each of those calls two more, and so on:

```mermaid
flowchart TB
    A["F(n)"] --> B["F(n-1)"]
    A --> C["F(n-2)"]
    B --> D["F(n-2)"]
    B --> E["F(n-3)"]
    C --> F["F(n-3)"]
    C --> G["F(n-4)"]
    D --> H["F(n-3)"]
    D --> I["F(n-4)"]
    E --> J["F(n-4)"]
    E --> K["F(n-5)"]
```

The same values are computed again and again. `F(n−2)` is computed twice, `F(n−3)` three times, `F(n−4)` five times, and the repeats keep growing (they follow the Fibonacci numbers too). Almost all of the work is recomputing answers the algorithm has already found and thrown away. You can watch this happen in an animation at https://www.cs.usfca.edu/~galles/visualization/DPFib.html.

```python
fib_recurs(5)
```

> [!question]- Trace it: how many calls does `fib_recurs(5)` make in total, counting the first call?
> 15 calls. Each call makes `1 + calls(n−1) + calls(n−2)`, with 1 call for `n ≤ 1`: calls(2) = 3, calls(3) = 5, calls(4) = 9, calls(5) = 15. `F(2)` alone is computed 3 times.

### Algorithm 2: remember the answers in a list

The fix is to compute each Fibonacci number **once**, from the bottom up, and store it so you can reuse it:

```text
FibList(n)
    create an array F[0 ... n]
    F[0] ← 0
    F[1] ← 1
    for i from 2 to n:
        F[i] ← F[i − 1] + F[i − 2]
    return F[n]
```

In Python (our translation; the guard for `n = 0` is ours, because the pseudocode writes `F[1]` even when the array only has the slot `F[0]`):

```python
def fib_list(n):
    if n == 0:
        return 0
    F = [0] * (n + 1)
    F[0] = 0
    F[1] = 1
    for i in range(2, n + 1):
        F[i] = F[i - 1] + F[i - 2]
    return F[n]

print(fib_list(100))   # 354224848179261915075
```

Here is how the array fills for `FibList(5)`. Each entry is computed once from the two entries before it:

| `i` | `F[i − 2]` | `F[i − 1]` | `F[i]` | Array so far |
|---|---|---|---|---|
| 2 | 0 | 1 | 1 | `[0, 1, 1]` |
| 3 | 1 | 1 | 2 | `[0, 1, 1, 2]` |
| 4 | 1 | 2 | 3 | `[0, 1, 1, 2, 3]` |
| 5 | 2 | 3 | 5 | `[0, 1, 1, 2, 3, 5]` |

Count the lines executed, as the slides do, for `n ≥ 1` and charging the loop header once per iteration: creating the array, `F[0]`, `F[1]` and `return` run once each (4 lines), and the loop header and its body each run `n − 1` times. That gives `4 + 2(n − 1) = 2n + 2`, so **T(n) = 2n + 2** and `T(100) = 202`.

| Algorithm | Lines executed for `n = 100` | Time at a billion lines per second |
|---|---|---|
| `FibRecurs` | about 10^21 | tens of thousands of years |
| `FibList` | 202 | a fraction of a microsecond |

Same problem, same computer: the only difference is the algorithm.

> [!tip] The idea behind FibList
> Never solve the same subproblem twice: store each answer the first time you compute it. This idea has a name, **dynamic programming**, and it comes back later in the course.

---

## 5. Pseudocode

`FibRecurs` and `FibList` above are written in **pseudocode**: a plain-language description of an algorithm's steps. It borrows the structure of a programming language (`if`, `for`, `return`, indentation) but is meant for people, not computers. It leaves out details a machine needs, such as variable declarations and language-specific syntax.

Writing an algorithm in pseudocode lets you focus on the idea and analyze it without worrying about one language's rules. You then translate it into a real language, as the Python versions above do.

In these notes, algorithms are first shown as pseudocode and then as runnable Python.

---

## 6. Efficiency of programs

The rest of the course builds an **algorithmic toolkit**: a set of standard techniques (greedy algorithms, graph search, divide and conquer, ...) and the tools to judge how efficient they are.

Judging efficiency is harder than it sounds, because the measured speed of a solution depends on many things at once:

- The same algorithm can be **implemented in many different ways**.
- The **computer configuration** (hardware, language, operating system) changes the time.
- The **input** changes the time.

What you actually want to compare is the handful of different **algorithms** that can solve a problem, without these other factors getting in the way.

The next sections handle the input first, then three ways to measure efficiency.

---

## 7. Best, worst and average case

Even for one algorithm on one computer, the running time depends on the input. Take linear search, which checks the elements of a list one by one:

```python
def linearSearch(L, x):
    for e in L:
        if e == x:
            return True
    return False
```

How long it runs depends on **where** `x` is:

| Case | When it happens for linear search | Work done |
|---|---|---|
| **Best case** | `x` is the first element | One comparison, then stop |
| **Worst case** | `x` is not in the list at all | Compare with every element |
| **Average case** | `x` is somewhere in the middle, on average | About half the elements |

Consider these six calls on lists of 9 elements:

1. `linearSearch([14, 15, 6, 27, 13, 16, 25, 11, 7], 15)`
2. `linearSearch([21, 1, 25, 22, 30, 13, 7, 24, 12], 24)`
3. `linearSearch([20, 10, 1, 7, 4, 22, 25, 12, 31], 20)`
4. `linearSearch([9, 3, 12, 24, 7, 8, 23, 11, 19], 8)`
5. `linearSearch([4, 12, 20, 17, 9, 14, 7, 24, 6], 7)`
6. `linearSearch([13, 9, 22, 3, 10, 17, 11, 2, 12], 26)`

> [!question]- Trace it: which of the six calls is the best case, which is the worst case, and which is closest to the average case?
> Best case: call 3 (20 is the 1st element, so one comparison). Worst case: call 6 (26 is not in the list, so all 9 elements are checked). Average: call 4 (8 is the 6th of 9 elements, the closest of these keys to the middle, the 5th). The others are found 2nd (call 1), 8th (call 2) and 7th (call 5).

The worst case is the one you usually analyze. It is a **guarantee**: the algorithm never takes longer than that, whatever the input. All three compare inputs of the **same size** `n`. The best case is often unrealistically lucky, and the average case is the **expected** cost under an assumption about how inputs are distributed, which you may not know. For example, if the key is always in the list and each of the 9 positions is equally likely, linear search makes `(1 + 2 + ... + 9) / 9 = 5` comparisons on average, which is why call 4 (6 comparisons) is the closest of the six to the average case.

---

## 8. Three ways to evaluate efficiency

The goal is to compare different **algorithms**, not different computers. There are three ways to do it.

### Way 1: measure with a timer

Record the clock before and after the code runs:

```python
import time

t0 = time.perf_counter()        # start the clock
total = 0
for i in range(10000000):
    total += i
t1 = time.perf_counter() - t0   # elapsed seconds
print("Time of Running :", t1)
```

> [!danger] `time.clock()` no longer exists
> The slides call `time.clock()`. It was removed in Python 3.8, so the slide code crashes with `AttributeError: module 'time' has no attribute 'clock'` on any current Python. Use `time.perf_counter()`, as above. (The code above also renames the slides' `sum` to `total`, so it doesn't hide Python's built-in `sum`.)

A timer is easy to use, but it is a poor way to compare algorithms:

- The time **depends on the implementation** and the programming language.
- The time **varies between computers**.
- The time varies with the input, but a few measurements **can't express a relationship** between input size and time.

### Way 2: count the operations

Assume each of these basic steps takes the same constant time:

- mathematical operations (`+`, `*`, ...)
- comparisons (`==`, `<`, ...)
- assignments
- accessing an object in memory

Then **count how many steps run, as a function of the input size**. For example, `mysum(x)` adds up the integers from 0 to `x`, so its input size is the number `x`:

```python
def mysum(x):
    total = 0                 # 1 operation
    for i in range(x + 1):    # 1 operation (assign i), counted as x times
        total += i            # 2 operations (add, assign), counted as x times
    return total
```

The slides total this as **1 + 3x operations**.

The slides treat the loop as running `x` times. It actually runs `x + 1` times (for `i = 0, 1, ..., x`), so if you also count the `return` as one operation, the same rules give `1 + 3(x + 1) + 1 = 3x + 5`. Both counts grow in a straight line with `x`, and that growth is what the analysis is after. Small differences in how you count don't change it, which is the point of order of growth below.

Now apply it to `linearSearch`, with **n = the number of elements in L**:

- **Best case: 1 step.** The slides take the extreme case of an empty list (`n = 0`): the loop doesn't run, and only `return False` executes. Strictly, the cases compare inputs of the same size `n`, so for a list with `n ≥ 1` elements the best case is `x` first: 3 steps (assign `e`, compare, `return True`). Either way, it is a constant that doesn't depend on `n`.
- **Worst case: 2n + 1 steps.** `x` is not in `L`, so the loop runs `n` times. Each time it assigns `e` (in the `for e in L` line) and checks `e == x`: that is `2n` steps. Then `return False` runs once.

Counting is better than timing:

- It **still depends on the implementation** (the language and how you write the code).
- It **does not depend on the computer**.
- It **gives a formula** relating the input size to the count.

But it has a weakness: there is **no real definition of which operations to count**. Does `total += i` count as one step or two? Different people get `1 + 3x` or `3x + 5`. Counting removes the computer from the picture, but it still leaves room to disagree about what one step is.

### Way 3: order of growth

The slides name the third way, an **abstract notion of order of growth**; the examples below are our preview of it. It keeps what matters in the count and drops the rest: constant factors and smaller terms. `1 + 3x`, `3x + 5` and `2n + 1` all grow **linearly**: double the input, and the work roughly doubles. `FibList`'s `2n + 2` is linear too, while `FibRecurs` grows **exponentially**: each increase of `n` by 1 multiplies the work by about 1.6.

This is what makes comparisons fair. Whatever the computer and however you count, a linear algorithm eventually beats an exponential one, and once the input is large enough, the difference is the one you saw with Fibonacci: microseconds against millennia. The notation for this, Big-O and its relatives (`O(n)` for an upper bound, `Ω(n)` for a lower bound, `Θ(n)` for a tight bound), is used informally from the next lecture and defined precisely in the Complexity lecture.

> [!tip] Reading a growth rate
> Ask "if I double the input, what happens to the work?" Linear (`n`): it doubles. Quadratic (`n²`): it quadruples. Exponential (`2^n`): adding just **one** to the input doubles it.

---

## Cheat sheet

- **Algorithm:** a well-defined sequence of computational steps that transforms an input into an output. The name comes from Al-Khwarizmi (Baghdad, around 820 AD).
- **Why it matters:** better algorithms have given larger speedups than faster processors. Brute force fails for web search (about 5.2 days) and chess (about 30 minutes per move, and 10^123 games to precompute against 10^80 atoms).
- **Fibonacci:** `F(0) = 0`, `F(1) = 1`, `F(n) = F(n−1) + F(n−2)`.
- **`FibRecurs`:** `T(n) = 2` for `n ≤ 1`, else `T(n−1) + T(n−2) + 3`. Recomputes the same values, exponential: about 10^21 lines for `n = 100`.
- **`FibList`:** stores every `F[i]` once, `T(n) = 2n + 2`, so `T(100) = 202`. Linear.
- **Pseudocode:** human-readable steps without language details such as declarations.
- **Cases:** best (luckiest input), worst (a guarantee, usually what you analyze), average (typical input). Linear search: best = `x` first (or an empty list), worst = `x` absent.
- **Timer:** depends on the implementation and the computer, and gives no formula. Use `time.perf_counter()`, not the removed `time.clock()`.
- **Counting operations:** independent of the computer, gives a formula (`mysum`: `1 + 3x`, linear search worst case: `2n + 1`), but which operations to count is not well defined.
- **Order of growth:** drop constants and lower terms and compare how the count grows (linear, quadratic, exponential).

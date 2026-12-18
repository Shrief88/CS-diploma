---
tags: [cs512, python, complexity, asymptotic-analysis, big-o, ram-model, loop-analysis]
course: "CS512"
lecture: 8
date: 2026-12-16
source: "Lecture 8 Complexity.pdf, Lecture 8 Asymptotic Analysis Examples.pdf"
---
# Lecture 8: Complexity

> [!summary] One-line version
> To compare algorithms without running them, count the steps they take on a **RAM model** computer and describe how that count grows with the input size `n`. Asymptotic notation then **drops constant factors and lower-order terms**: `O` is an upper bound, `Ω` a lower bound, and `Θ` a tight bound. For loops, **add** the costs of loops that run one after another and **multiply** (or sum) the costs of loops nested inside each other.

Previous: [[Lecture 7 - Bellman-Ford]] · Next: [[Lecture 9 - Divide and Conquer]] · Problem solving: [[Lecture 8 - Problem Solving]]

> [!info] Where the material comes from
> The sections follow the two decks (the complexity slides, then the asymptotic analysis examples), with the practice sheets' 16 questions worked on [[Lecture 8 - Problem Solving]]. Disproofs by contradiction, little-o, a growth-rate ranking and a short section on counting recursive calls are added for the sheet; additions and slide fixes are marked in place.

---

## 1. Why analyze an algorithm before running it

Suppose you have two algorithms for the same problem. You could implement both and time them, but the timings depend on the language, the compiler, the machine and even what else the machine was doing. A C program might run twice as fast as the same algorithm in Java. That factor of two says nothing about the **algorithm**, because both programs do exactly the same steps.

So algorithms are studied in a **language-independent and machine-independent** way. The slides name two tools for this:

1. the **RAM model of computation**, which says what counts as one step, and
2. **asymptotic analysis**, mainly the "Big Oh" notation, which says how the number of steps grows as the input grows.

[[Lecture 1 - Introduction]] previewed both ideas as "count the operations" and "order of growth". This lecture makes them precise.

---

## 2. The RAM model of computation

The **Random Access Machine (RAM)** is an imaginary computer. Under the RAM model, the running time of an algorithm on an input is **the number of steps it takes**. The model has three assumptions:

1. Each **simple operation** (`+`, `*`, `−`, `=`, `if`, a function call) takes exactly **one time step**.
2. **Loops and subroutines are not simple operations.** They are made of many single steps: a loop that runs `n` times costs `n` times its body.
3. Each **memory access** takes exactly one time step, and there is **as much memory as you need**.

```python
def total(A):
    s = 0              # 1 step
    for x in A:        # the loop runs n times
        s = s + x      # 2 steps per iteration (+ and =)
    return s           # 1 step
```

(This `total` function is ours, not the slides'.) Counting this way, `total` takes about `2n + 2` steps on a list of `n` numbers. The exact constant depends on what you count (is the loop's own bookkeeping a step?), but every reasonable count is "a constant times `n`, plus a constant".

### The model is wrong, and still useful

None of the three assumptions holds on a real machine:

- Multiplying two numbers takes longer than adding them on most processors (breaks assumption 1).
- Compilers unroll loops and processors run threads in parallel (breaks assumption 2).
- Memory access time depends on where the data sits: cache, main memory or disk (breaks assumption 3).

The slides call this "zero for three" and compare the RAM model to a **flat-earth model**. The earth isn't flat, but a flat map is exactly what you want for planning a walk across town. In the same way, the RAM model is simple enough to reason with, and comparing growth rates is the question it is used for. Real operation costs differ by roughly constant factors (a multiplication may cost a few additions, a cache miss many fast reads), and asymptotic analysis drops constant factors anyway. Keep the limits in mind, though: an operation whose cost grows with the data, like multiplying numbers with thousands of digits, is not one step on a real machine.

---

## 3. Best, worst and average case

The number of steps depends on the **input**, not only on its size. Linear search finds a key in position 1 after one comparison, and a missing key after `n` comparisons. For each size `n` there are many inputs, and each one takes some number of steps.

Picture every input as a dot: the x-axis is the input size `n`, the y-axis the number of steps. Above each `n` there is a column of dots, one per input of that size. For linear search with `n = 4`, the key can be in position 1, 2, 3 or 4, or missing, so the column holds dots at 1, 2, 3, 4 and 4 comparisons (counting only the `x ≠ aᵢ` checks). Three curves summarize the columns: the worst case joins the top dot of every column, the best case the bottom dot, and the average case runs through the middle.

```mermaid
---
config:
  themeVariables:
    xyChart:
      plotColorPalette: "#d9480f, #1c7ed6, #2b8a3e"
---
xychart-beta
    title "Linear search: comparisons by input size"
    x-axis "Input size n" [1, 2, 3, 4, 5, 6, 7, 8]
    y-axis "Comparisons" 0 --> 9
    line [1, 2, 3, 4, 5, 6, 7, 8]
    line [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5]
    line [1, 1, 1, 1, 1, 1, 1, 1]
```

From top to bottom, the three lines are the worst case (`n`, key last or missing), the average case (`(n + 1)/2`, assuming the key is present and equally likely to be in each position, so the missing-key dot is left out of the average) and the best case (1, key first). Every input of size `n` lands somewhere between the top and bottom line.


| Complexity | Defined as | Linear search (`n` elements) |
|---|---|---|
| **Worst case** | the **maximum** number of steps over all inputs of size `n` | `n` comparisons (key last or missing) |
| **Best case** | the **minimum** number of steps over all inputs of size `n` | 1 comparison (key first) |
| **Average case** (expected time) | the **average** number of steps over all inputs of size `n` | about `n/2` comparisons, if every position is equally likely |

Each of these is an ordinary function of `n`, as well defined as `y = x² − 2x + 1`. The average case is an expected value, like the average result of a dice roll, so it needs an assumption about how likely each input is.

This course focuses on the **worst case**. It gives a guarantee: no input of size `n` takes more steps. The average case is usually much harder to work out, because you have to know (or assume) the distribution of the inputs.

> [!warning] Best case is not "small n"
> The best case is the cheapest input **of a given size `n`**, for example a sorted list for insertion sort. It is not "the input with `n = 1`". Every one of the three cases is a function of `n`.

---

## 4. Big-O notation

### Why simplify

Counting the exact number of RAM steps in the worst case needs the algorithm written out as a complete program, and the answer depends on details nobody cares about (did the code use a `switch` or nested `if`s?). You might end up with something like

`T(n) = 12754n² + 4353n + 834 log₂ n + 13546`

All that precision tells you little more than "the time grows quadratically with `n`". Big-O notation keeps only that part. The slides sum it up in seven words:

> **Suppress constant factors and lower-order terms.**

- **Constant factors** (like 12754) are too system-dependent: they change with the language, compiler and hardware.
- **Lower-order terms** (like `4353n`) are irrelevant for large inputs: when `n = 10⁶`, `12754n²` is about `3,000,000` times bigger than `4353n`.

So `T(n)` above is `O(n²)`, and `f(n) = 2n` and `g(n) = n` are the same in Big-O analysis: both are `O(n)`.

### The definition

Let `f` and `g` be functions from the integers or the real numbers to the real numbers. We say **`f(x)` is `O(g(x))`** if there are constants `C > 0` and `k` such that

`|f(x)| ≤ C · |g(x)|` whenever `x > k`.

Read it as "`f(x)` is big-O of `g(x)`" or "`g` asymptotically dominates `f`". The constants `C` and `k` are called **witnesses**, and **one pair** of witnesses is enough to prove the relationship.

In words: past some point `k`, a constant multiple of `g` stays above `f` forever. What happens for small `x` doesn't matter, and `g` itself may well lie below `f` everywhere: only `C · g` has to stay above it. Big-O gives an **upper bound** on the growth of `f`.

The absolute values only matter for functions that can be negative. Running times and step counts are never negative, so for them the condition is simply `f(x) ≤ C · g(x)` for `x > k`. From here on, the examples about running times use `n` for the input size and drop the bars.

### Using the definition

**Show that `f(x) = x² + 2x + 1` is `O(x²)`.**

When `x > 1`, both `x < x²` and `1 < x²`. Replace each smaller term with `x²`:

`0 ≤ x² + 2x + 1 ≤ x² + 2x² + x² = 4x²` for every `x > 1`.

So `C = 4` and `k = 1` are witnesses, and `f(x)` is `O(x²)`. Other pairs work too (`C = 2`, `k = 3`, for instance), but you only need one.

```mermaid
---
config:
  themeVariables:
    xyChart:
      plotColorPalette: "#d9480f, #1c7ed6, #2b8a3e"
---
xychart-beta
    title "x² ≤ f(x) ≤ 4x² for x ≥ 1"
    x-axis "x" [0, 1, 2, 3, 4, 5]
    y-axis "Value" 0 --> 100
    line [0, 4, 16, 36, 64, 100]
    line [1, 4, 9, 16, 25, 36]
    line [0, 1, 4, 9, 16, 25]
```

The top line is `4x²`, the middle one `f(x) = x² + 2x + 1`, the bottom one `x²`. At `x = 0`, `f(0) = 1` is above `4x² = 0`; the lines meet at `x = 1`, and from there on `4x²` stays above `f`. So `k = 1` is a valid threshold for `C = 4` (not the only one: any larger `k` works too). The bottom line `x²` stays below `f`, which is fine for Big-O and is exactly what the Big-Omega bound in the next section uses.

**Showing that something is *not* `O(g)`** (our addition) works by contradiction. Is `n²` `O(n)`? If it were, there would be `C` and `k` with `n² ≤ C · n` for all `n > k`. Dividing by `n` gives `n ≤ C` for all `n > k`, which fails as soon as `n` is bigger than both `k` and `C`. No witnesses exist, so `n²` is not `O(n)`.

> [!note] "f(x) = O(g(x))" is not an equation
> You will often see `f(x) = O(g(x))` instead of "`f(x)` is `O(g(x))`". This is an abuse of the equals sign: it means an inequality holds for large `x`, and you can't flip it (`O(n²) = n` is meaningless). It is also fine to write `f(x) ∈ O(g(x))`, because `O(g(x))` is really the **set** of all functions that are `O(g(x))`.

> [!question]- Check yourself: find witnesses showing `3n + 5` is `O(n)`.
> For `n > 5`, `5 < n`, so `3n + 5 < 3n + n = 4n`. So `C = 4`, `k = 5` work. (`C = 8`, `k = 1` also work, since `5 ≤ 5n` when `n ≥ 1`.)

---

## 5. Big-Omega and Big-Theta

Big-O only says "at most". Saying linear search is `O(n³)` is true but useless. Two more notations give the other direction and the exact rate.

### Big-Omega: a lower bound

**`f(x)` is `Ω(g(x))`** if there are constants `C` (positive) and `k` such that

`|f(x)| ≥ C · |g(x)|` whenever `x > k`.

Read it as "`f(x)` is big-Omega of `g(x)`". Big-Omega tells you a function grows **at least as fast** as another.

Example: `x² + 2x + 1 ≥ x²` for all `x > 0`, so `C = 1`, `k = 0` show that `x² + 2x + 1` is `Ω(x²)`.

### Big-Theta: a tight bound

**`f(x)` is `Θ(g(x))`** if `f(x)` is `O(g(x))` **and** `f(x)` is `Ω(g(x))`. Equivalently, there are positive constants `C₁`, `C₂` and a constant `k` such that

`C₁ · |g(x)| ≤ |f(x)| ≤ C₂ · |g(x)|` whenever `x > k`.

For running times, which are never negative, this is `C₁ · g(n) ≤ f(n) ≤ C₂ · g(n)`.

We say "`f` is big-Theta of `g`", "`f(x)` is of **order** `g(x)`", or "`f(x)` and `g(x)` are of the **same order**". From the two examples above, `x² + 2x + 1` is `Θ(x²)` with `C₁ = 1`, `C₂ = 4`, `k = 1`.

### Little-o: strictly slower

This section is our addition; the slides' quizzes use the notation without defining it. **`f(n)` is `o(g(n))`** when `f` grows **strictly slower** than `g`: the ratio `f(n) / g(n)` goes to 0 as `n` grows. For example, `n² + n + 5` is `o(5n⁷ + 2)`, but `n²` is not `o(n²)`, because the ratio is 1.

Big-O allows "the same rate or slower"; little-o allows only "slower".

> [!tip] Read the notations as comparisons
> Think of them as comparing growth rates: `O` is like `≤`, `Ω` like `≥`, `Θ` like `=`, and little-o like `<`. So `n² + n + 5` compared with `5n⁷ + 2` is "smaller": it is `O(n⁷)` and `o(n⁷)`, but not `Ω(n⁷)` and not `Θ(n⁷)`. This also gives you the rules: `f` is `Θ(g)` exactly when it is both `O(g)` and `Ω(g)`, and `f` is `O(g)` exactly when `g` is `Ω(f)`.

> [!warning] O, Ω and Θ are not "worst, best and average"
> A common mix-up ([[Lecture 2 - Search and Sort]] wrote selection sort's best, average and worst cases as `Ω(n²)`, `Θ(n²)` and `O(n²)`): the three notations are kinds of **bounds**, and each one can describe any **case**. The worst case of Lecture 2's insertion sort is `Θ(n²)`, and its best case is `Θ(n)`. "Selection sort is `Ω(n²)`" is a statement about a lower bound, which here holds for every input.

---

## 6. Comparing growth rates

### The dominant term

For a sum of nonnegative terms, the **fastest-growing term** decides the order; drop the others and drop its constant factor. (With negative terms, things can cancel: `n² − n²` is 0, not `Θ(n²)`. Running times are sums of nonnegative costs, so this doesn't come up.) `5 + 0.001n³ + 0.025n` is `Θ(n³)`, even though `0.001` is tiny: when `n` is large, `n³` wins.

To know which term dominates, use this ranking (our addition), from slowest to fastest:

`1  <  log log n  <  log n  <  (log n)²  <  √n  <  n  <  n log n  <  n²  <  n³  <  2ⁿ  <  3ⁿ  <  n!  <  nⁿ`

Three facts cover most comparisons:

- **Any power of a log grows slower than any positive power of `n`**: `(log n)³` is `o(√n)` and even `o(n^0.01)`.
- **Any polynomial grows slower than any exponential `bⁿ` with `b > 1`**: `n¹⁰⁰` is `o(1.01ⁿ)`.
- **A constant is a constant, however big**: `10^(10^10)` is still `O(1)`, and `log log n` eventually passes it.

When two functions are hard to compare, look at the ratio `f(n) / g(n)` as `n` grows. If it goes to 0, `f` is `o(g)`; if it settles at a positive constant, `f` is `Θ(g)`; if it grows without bound, `f` is `Ω(g)` but not `O(g)`. For example, `log n / √n → 0`, so `√n` grows faster than `log n`.

### Does the base of the log matter?

Are `log n`, `log₂ n` and `log₃ n` different? As functions, yes; in asymptotic notation, **no**. The change-of-base rule says

`log_a n = log_b n / log_b a`

and `log_b a` is a constant. For example `log₂ n = log₁₀ n / log₁₀ 2 ≈ 3.32 · log₁₀ n`. Since constant factors are dropped, `Θ(log₂ n) = Θ(log₃ n) = Θ(log₁₀ n)`, and we simply write `Θ(log n)`.

Two related facts: `log(n²) = 2 log n` is still `Θ(log n)`, but `(log n)² = log² n` is **not**; it grows faster. And bases of **exponentials** do matter: `3ⁿ / 2ⁿ = 1.5ⁿ` grows without bound, so `3ⁿ` is not `O(2ⁿ)`.

> [!question]- Check yourself: what is the tight bound of `n log₃ n + n log₂ n`?
> Both terms are `n` times a log, and logs of different bases differ only by a constant. So both terms are `Θ(n log n)` and so is their sum: `Θ(n log n)`.

### The names of common growth rates

| Complexity | Terminology |
|---|---|
| `Θ(1)` | Constant complexity |
| `Θ(log n)` | Logarithmic complexity |
| `Θ(n)` | Linear complexity |
| `Θ(n log n)` | Linearithmic (log-linear) complexity |
| `Θ(nᵇ)` | Polynomial complexity |
| `Θ(bⁿ)`, where `b > 1` | Exponential complexity |
| `Θ(n!)` | Factorial complexity |

---

## 7. Time complexity and space complexity

To judge how efficient an algorithm is on input of a particular size, ask two questions:

- How much **time** does it use? This is its **time complexity**.
- How much **computer memory** does it use? This is its **space complexity**.

**Time complexity** measures the algorithm's growth rate as the input size increases, by counting the **number of operations** (comparisons, additions, multiplications, assignments) it performs. Minor "housekeeping" details are ignored. We estimate it with Big-O and Big-Theta, and use it to decide whether an algorithm is **practical** for inputs of a given size and to **compare** algorithms for the same problem.

For **space complexity**, count the **extra memory** the algorithm uses beyond its input: variables, new arrays, and (for recursive functions) the call stack. A loop that only updates a few variables uses `O(1)` extra space however long it runs. A function that builds an `n × n` table uses `O(n²)` space, like this one of ours:

```python
def pairs_table(A):
    n = len(A)
    B = [[0] * n for _ in range(n)]   # n × n table: O(n²) extra space
    for i in range(n):
        for j in range(n):
            B[i][j] = A[i] + A[j]
    return B
```

`pairs_table` takes `Θ(n²)` time and `Θ(n²)` extra space; `total` from section 2 takes `Θ(n)` time and `O(1)` extra space.

---

## 8. Analyzing loops

Most of the time you don't count steps one by one. You find **how many times each loop body runs** and combine loops with five rules, below. The loops come from the slides' examples; the body `// constant work` stands for statements that take `O(1)` time.

### Rule 1: a loop that steps by a constant across a range of length Θ(n) runs Θ(n) times

```c
for (i = 3; i <= n; i++)
    // constant work
```

`i` takes the values `3, 4, ..., n`: `n − 2` iterations, so `Θ(n)`. Starting at 3 instead of 1 changes the count by a constant.

```c
for (i = 3; i <= 2*n; i++)
    // constant work
```

`2n − 2` iterations: still `Θ(n)`, because the factor 2 is a constant.

```c
for (i = 1; i <= n; i += 2)
    // constant work
```

`i = 1, 3, 5, 7, 9, ...`: about `n/2` iterations, `Θ(n)`. Stepping by any **constant** `c` across a range of length about `n` gives about `n/c` iterations, still linear. What matters is the distance covered: `for (i = 1; i <= 10; i++)` also steps by 1 but is `Θ(1)`.

### Rule 2: a loop that multiplies or divides by a constant runs Θ(log n) times

```c
for (i = 3; i <= n; i *= 2)
    // constant work
```

Now `i` **doubles**: `3, 6, 12, 24, ...`. After `t` iterations `i = 3 · 2ᵗ`, and the loop stops once that passes `n`, so `t ≈ log₂(n/3)`. That is `Θ(log n)`.

The pattern is clearest when the loop starts at `i = 1`, so the values are `1, 2, 4, 8, 16`:

| `n` | 1 | 2 | 4 | 8 | 16 |
|---|---|---|---|---|---|
| Iterations | 1 | 2 | 3 | 4 | 5 |

Doubling `n` adds only **one** iteration: that is what logarithmic means. (The slides show this table next to the `i = 3` loop, but it belongs to the `i = 1` version; the `i = 3` loop makes 1, 2, 3 and 4 iterations for `n` = 4, 8, 16 and 32, the same growth shifted by a constant.) A loop that **halves**, like

```c
int i = n;
while (i > 0)
    i /= 2;
```

is `Θ(log n)` for the same reason. This needs the loop variable to start at a positive constant (or at `n` when halving) and the factor to be a fixed constant bigger than 1; `i *= 1` would never stop, and `i *= 2` starting from 0 never moves.

### Rule 3: nested loops multiply when the inner count doesn't depend on the outer variable

```c
for (i = 1; i <= n; i++)
    for (j = 1; j <= n; j++)
        // constant work
```

For each of the `n` values of `i`, the inner loop runs `n` times: `n · n = Θ(n²)`.

```c
for (i = 1; i <= n; i++)
    for (j = 1; j <= 1000; j++)
        // constant work
```

The inner loop always runs 1000 times, a constant: `T(n) = Θ(n) · Θ(1) = Θ(n)`.

```c
for (i = 1; i <= n; i++)
    for (j = 1; j <= n*n; j++)
        // constant work
```

The inner loop runs `n²` times: `T(n) = Θ(n) · Θ(n²) = Θ(n³)`.

```c
for (i = 1; i <= n; i++)
    for (j = 1; j <= n*n; j *= 2)
        // constant work
```

The inner loop doubles `j` up to `n²`, so by Rule 2 it runs about `log₂(n²) = 2 log₂ n` times, which is `Θ(log n)`. In total `T(n) = Θ(n) · Θ(log n) = Θ(n log n)`. (The slides write the middle step as `Θ(logn²)`; it means `log(n²)`, not `(log n)²`.)

### Rule 4: when the inner count depends on the outer variable, add up the inner counts

```c
for (i = 1; i <= n; i++)
    for (j = 1; j <= i + 3; j++)
        // constant work
```

Here the inner loop runs `i + 3` times, a different number for each `i`. Add them up:

`(1 + 3) + (2 + 3) + ... + (n + 3) = n(n + 1)/2 + 3n`

which is `Θ(n²)`.

> [!danger] Slide fix: the `j <= i + 3` loop is Θ(n²), not Θ(n)
> The slides give this loop as `Θ(n)`, with `T(n) = Θ(1) * Θ(n)`. That treats the inner loop as constant, but `j <= i + 3` makes it run up to `n + 3` times. The sum above is about `n²/2`, so the answer is `Θ(n²)`. The `+ 3` is the part that doesn't matter; the `i` does. Because `j` starts at 1 and stops at `i + 3`, the span the inner loop covers grows with `i`. If the span stayed fixed, the inner loop would be `Θ(1)`: `j <= 1000` from `j = 1`, or `for (j = i; j <= i + 3; j++)`, which always runs 4 times.

The same thing happens when the inner loop counts down to the outer variable:

```c
for (i = 0; i < N; i++)
    for (j = N; j > i; j--)
        a = a + i + j;
```

> [!question]- Trace it: how many times does the inner statement run, and what is the tight bound?
> For `i = 0` the inner loop runs `N` times (`j = N` down to 1), for `i = 1` it runs `N − 1` times, ..., for `i = N − 1` once. Total `N + (N − 1) + ... + 1 = N(N + 1)/2`, so `Θ(N²)` time, and `O(1)` extra space.

### Rule 5: loops in sequence add, and the bigger one wins

```c
for (i = 1; i <= n; i++)
    for (j = 1; j <= n; j += 5)
        // constant work
for (k = 1; k <= n/2; k++)
    // constant work
```

The nested pair costs `Θ(n) · Θ(n)` by Rule 3 (the inner loop runs `n/5` times, still `Θ(n)`), and the last loop `Θ(n)`. Loops one after another **add**: `T(n) = Θ(n²) + Θ(n) = Θ(n²)`, because the dominant term wins.

### Constant bounds give constant time

A loop's cost only grows with `n` if its bounds do. In Python:

```python
n = 100
x = y = 0
for i in range(n):            # n + n iterations: Θ(n)
    x += 1
for j in range(n):
    y += 1

for i in range(1000):         # 1000 · n iterations: Θ(n)
    for j in range(n):
        y += 1

for i in range(1000):         # 1000 · 1000 · 9 iterations: Θ(1)
    for j in range(1000):
        for s in range(9):
            y += 1
```

The same shapes with `range(n)` everywhere, nested two and three deep, are `Θ(n²)` and `Θ(n³)`. Each bound that is a fixed number instead of `n` removes one factor of `n`. When **every** bound is a number, the code runs the same number of times whatever the input size, so it is `Θ(1)`. A big constant is still a constant.

---

## 9. The complexity of classic algorithms

The slides use the counting rules on algorithms from [[Lecture 2 - Search and Sort]], counting comparisons. Their pseudocode numbers the elements from 1 (`a₁, ..., aₙ`).

### Finding the maximum

```text
procedure max(a1, a2, ..., an: integers)
    max := a1
    for i := 2 to n
        if max < ai then max := ai
    return max
```

The loop runs `n − 1` times with one comparison `max < aᵢ` each (plus the loop test). Every input of size `n` takes the same `n − 1` comparisons, so the time complexity is `Θ(n)`.

### Linear search

```text
procedure linear search(x: integer, a1, a2, ..., an: distinct integers)
    i := 1
    while (i ≤ n and x ≠ ai)
        i := i + 1
    if i ≤ n then location := i
    else location := 0
    return location
```

In the worst case `x` is not in the list. Then the `while` test runs `n + 1` times:

- For `i = 1, ..., n`, both `i ≤ n` and `x ≠ aᵢ` are checked: `2n` comparisons.
- For `i = n + 1`, `i ≤ n` is false, so the test stops there without checking `x ≠ aᵢ`: 1 comparison.
- The `if i ≤ n` after the loop: 1 comparison.

That is `2n + 2` comparisons, so the worst case is `Θ(n)`.

### Binary search

```text
procedure binary search(x: integer, a1, a2, ..., an: increasing integers)
    i := 1      {i is the left endpoint of the interval}
    j := n      {j is the right endpoint of the interval}
    while i < j
        m := ⌊(i + j)/2⌋
        if x > am then i := m + 1
        else j := m
    if x = ai then location := i
    else location := 0
    return location
```

This version differs from Lecture 2's: it never stops early when it hits `x`. It keeps halving the interval `[i, j]` until one element is left, then makes **one** equality check. When `n = 2ᵏ`, each pass of the loop halves the interval, so there are `k = log₂ n` passes with two comparisons each (`i < j` and `x > aₘ`), plus a final `i < j` test and the `x = aᵢ` check: `2 log₂ n + 2` comparisons. The time complexity is `Θ(log n)`, and because it never stops early, that holds for every input.

### Bubble sort

```text
procedure bubblesort(a1, ..., an: real numbers with n ≥ 2)
    for i := 1 to n − 1
        for j := 1 to n − i
            if aj > aj+1 then interchange aj and aj+1
```

There are `n − 1` passes, and pass `i` makes `n − i` comparisons:

`(n − 1) + (n − 2) + ... + 2 + 1 = n(n − 1)/2 = ½n² − ½n`

so bubble sort makes `Θ(n²)` comparisons. This version has no "stop if no swaps" check, so it makes the same `n(n − 1)/2` comparisons on **every** input, even a sorted one.

### Insertion sort

The slides' insertion sort finds each element's place by scanning **from the left**, which is different from the version in Lecture 2, which compares the key with its left neighbors from the right:

```text
procedure insertion sort(a1, ..., an: real numbers with n ≥ 2)
    for j := 2 to n
        i := 1
        while aj > ai
            i := i + 1
        m := aj
        for k := 0 to j − i − 1
            aj−k := aj−k−1
        ai := m
```

On pass `j`, the `while` loop walks `i` from 1 until it finds the first `aᵢ ≥ aⱼ`. If that is position `i`, the pass makes `i` comparisons, then the `for` loop shifts the `j − i` elements between positions `i` and `j − 1` one place right. In the worst case for comparisons, `aⱼ` is larger than everything before it (for example, a list of strictly increasing keys), so `i` walks all the way to `j` (where `aⱼ > aⱼ` is false): `j` comparisons. Adding over `j = 2, ..., n`:

`2 + 3 + ... + n = n(n + 1)/2 − 1`

which is `Θ(n²)`.

> [!danger] Slide fix: the insertion sort count is n(n + 1)/2 − 1
> The slides write `2 + 3 + ... + n = n(n − 1)/2 − 1`. The sum `1 + 2 + ... + n` is `n(n + 1)/2`, so dropping the 1 gives `n(n + 1)/2 − 1`. For `n = 3`, `2 + 3 = 5 = 3 · 4/2 − 1`, while `3 · 2/2 − 1 = 2`. The conclusion `Θ(n²)` doesn't change.

Comparisons are not the whole story for this version. Each pass makes `i` comparisons and `j − i` shifts, which is `j` steps either way. A sorted list makes the most comparisons and no shifts; a reversed list makes one comparison per pass but shifts everything. So the slides' version takes `Θ(n²)` time on **every** input. Lecture 2's right-to-left version is the one with a `Θ(n)` best case: on a sorted list each key is compared once with its left neighbor and nothing moves.

### Selection sort

Selection sort scans the unsorted part for its minimum on every pass: `(n − 1) + (n − 2) + ... + 1 = n(n − 1)/2` comparisons on every input, so `Θ(n²)` in the worst case (and in the best case).

### Summary

| Algorithm | Comparisons (worst case) | Time complexity |
|---|---|---|
| Find the maximum | `n − 1` | `Θ(n)` |
| Linear search | `2n + 2` | `Θ(n)` |
| Binary search (this version) | `2 log₂ n + 2` when `n = 2ᵏ` | `Θ(log n)` |
| Bubble sort | `n(n − 1)/2` | `Θ(n²)` |
| Insertion sort (this version) | `n(n + 1)/2 − 1` | `Θ(n²)` |
| Selection sort | `n(n − 1)/2` | `Θ(n²)` |

### Searching one array or two

Two small search functions show how to read loops placed one after another:

```text
def searchA(A, t)              {A has n integers}
    for i := 1 to n do
        if A[i] = t then return TRUE
    return FALSE

def searchAB(A, B, t)          {A and B have n integers each}
    for i := 1 to n do
        if A[i] = t then return TRUE
    for i := 1 to n do
        if B[i] = t then return TRUE
    return FALSE
```

In the worst case `t` is in neither array, so every element is checked. `searchA` checks `n` elements: `Θ(n)`. `searchAB` checks all of `A`, then all of `B`: `n + n = 2n` element checks, which is still `Θ(n)`, not `Θ(n²)`, because the loops run one after the other, not nested (Rule 5).

---

## 10. Counting recursive calls

This section is our addition. The slides only analyze loops, but the practice sheet also asks about small recursive functions. Solving recurrences properly is part of [[Lecture 9 - Divide and Conquer]]; for these questions, one rule is enough:

**Total time = (number of calls) × (work done in one call)**, when every call does about the same work. When the work changes from call to call, add it up call by call, as with dependent loops.

```c
int smiley(int n) {
    if (n < 5)
        return n * n;
    for (int i = 0; i < 10000; i++)
        print(i);
    return smiley(n / 2);
}
```

Each non-base call (`n ≥ 5`) runs 10,000 `print` iterations (a constant) and calls itself **once** with `n / 2`. The chain of calls is `n, n/2, n/4, ...` until the argument drops below 5 (for example 16, 8, 4), about `log₂ n` calls. Total: `Θ(log n)`. It is the halving loop of Rule 2, written as recursion.

The pattern to recognize:

| Each call does | and calls itself on | Total |
|---|---|---|
| `Θ(1)` work | `n / 2`, once | `Θ(log n)` |
| `Θ(n)` work | `n − 2`, once | `n + (n − 2) + (n − 4) + ... ≈ n²/4`, so `Θ(n²)` |
| `Θ(1)` work | `n / 2`, **twice** | the number of calls doubles at each level, about `n` calls in all, so `Θ(n)` |

The last row surprises people: two calls on half the input look like "logarithmic", but the calls branch. Level 0 has 1 call, level 1 has 2, level 2 has 4, and after `log₂ n` levels there are about `n` calls at the bottom. Summing `1 + 2 + 4 + ... + n ≈ 2n` gives `Θ(n)`.

---

## 11. What growth rates mean in practice

### Running times for real input sizes

Take a machine that does one operation per nanosecond (`10⁹` per second) and an input of size `n = 1000`. The table takes the operation counts to be exactly `1`, `log₂ n`, `n`, `n log₂ n`, `n²`, `nᶜ` and `2ⁿ` (a `Θ` label alone doesn't fix the constant):

| Growth | `Θ(1)` | `Θ(log n)` | `Θ(n)` | `Θ(n log n)` | `Θ(n²)` | `Θ(nᶜ)` | `2ⁿ` |
|---|---|---|---|---|---|---|---|
| Operations | 1 | ≈ 10 | 1000 | ≈ 10,000 | 1,000,000 | `1000ᶜ` | `2¹⁰⁰⁰ ≈ 10³⁰¹` |
| Time | 1 ns | 10 ns | 1 µs | 10 µs | 1 ms | `10^(3c−9)` s | `10²⁸¹` millennia |

(The slides head the last column `2^Θ(nᶜ)`, the general form of exponential time; the numbers are for `c = 1`, that is `2ⁿ`.)

Here is the same comparison for growing `n`, on a machine that takes `10⁻¹¹` seconds per bit operation, again with exactly `log₂ n`, `n`, ..., `n!` operations. (The slides' table shows `3 × 10⁻⁷` s for `n!` at `n = 10`; `10! ≈ 3.6 × 10⁶` operations take about `3.6 × 10⁻⁵` s.)

| `n` | `log n` | `n` | `n log n` | `n²` | `2ⁿ` | `n!` |
|---|---|---|---|---|---|---|
| 10 | `3 × 10⁻¹¹` s | `10⁻¹⁰` s | `3 × 10⁻¹⁰` s | `10⁻⁹` s | `10⁻⁸` s | `3.6 × 10⁻⁵` s |
| `10²` | `7 × 10⁻¹¹` s | `10⁻⁹` s | `7 × 10⁻⁹` s | `10⁻⁷` s | `4 × 10¹¹` years | more than `10¹⁰⁰` years |
| `10³` | `1.0 × 10⁻¹⁰` s | `10⁻⁸` s | `1 × 10⁻⁷` s | `10⁻⁵` s | more than `10¹⁰⁰` years | more than `10¹⁰⁰` years |
| `10⁶` | `2 × 10⁻¹⁰` s | `10⁻⁵` s | `2 × 10⁻⁴` s | 0.17 min | more than `10¹⁰⁰` years | more than `10¹⁰⁰` years |

At `n = 10⁶`, an `n²` algorithm still finishes in about 10 seconds. A `2ⁿ` algorithm already needs `4 × 10¹¹` years at `n = 100`, and more than `10¹⁰⁰` years at `n = 1000`. Polynomial algorithms stay practical as `n` grows; exponential and factorial ones stop being practical almost at once.

### Worked example: `n` against `n²` operations

A 1 GHz processor does `10⁹` cycles per second, and one operation takes 10 cycles on average. Algorithm A is `O(n)` and algorithm B is `O(n²)`; to get actual times, assume A does exactly `n` operations and B exactly `n²`. Compare them on input size `10⁵`.

1. Operations per second: `10⁹ / 10 = 10⁸`.
2. Algorithm A: `10⁵` operations, `10⁵ / 10⁸ = 10⁻³` seconds, 1 millisecond.
3. Algorithm B: `(10⁵)² = 10¹⁰` operations, `10¹⁰ / 10⁸ = 100` seconds.

Same machine, same input: 1 millisecond against almost two minutes. (Big-O alone doesn't fix the constants, which is why the exact counts are assumed.)

### Worked example: an exponential algorithm

An algorithm takes `2ⁿ` operations on a machine that does `10⁸` operations per second.

- `n = 50`: `2⁵⁰ ≈ 1.13 × 10¹⁵` operations, so `1.13 × 10⁷` seconds, about **0.36 years** (four months).
- `n = 100`: `2¹⁰⁰ = 2⁵⁰ · 2⁵⁰` operations, so `2⁵⁰ ≈ 10¹⁵` times longer: about `4 × 10¹⁴` years.

A useful shortcut: `2¹⁰ ≈ 10³` (1K), `2²⁰ ≈ 10⁶` (1M), `2³⁰ ≈ 10⁹` (1G).

Even hardware a million times faster only divides `4 × 10¹⁴` years by `10⁶`: still hundreds of millions of years. For exponential algorithms, faster computers don't help; only a better algorithm does.

> [!danger] Slide fix: the exponential example's numbers
> The slides give 0.317 years for `n = 50`; `2⁵⁰ / 10⁸` seconds is about 0.357 years. Their second case is labeled `n = 1000` but computes `2¹⁰⁰`, which is the `n = 100` case. For a real `n = 1000`, `2¹⁰⁰⁰ / 10⁸` seconds is about `10²⁸⁵` years.

### Where `2ⁿ` comes from: the subset sum problem

Given a set `S` of integers and a target `T`, does some subset of `S` sum to exactly `T`? For `S = {2, 3, 4, 8}`:

| Target `T` | Answer |
|---|---|
| 7 | Yes: `{3, 4}` |
| 9 | Yes: `{2, 3, 4}` |
| 11 | Yes: `{3, 8}` |
| 16 | No |

(The slides list `{3, 4}` for `T = 11`, which sums to 7; the subset is `{3, 8}`.)

The obvious algorithm checks every subset. A set of size `n` has `2ⁿ` subsets (each element is either in or out), so it takes `2ⁿ` checks in the worst case. Our Python version:

```python
from itertools import combinations

def subset_sum(S, T):
    for size in range(len(S) + 1):
        for subset in combinations(S, size):   # 2^n subsets in total
            if sum(subset) == T:               # adding up a subset: up to n steps
                return subset
    return None

print(subset_sum([2, 3, 4, 8], 11))   # (3, 8)
print(subset_sum([2, 3, 4, 8], 16))   # None
```

Each check adds up its subset, which takes up to `n` steps, so this code does `O(n · 2ⁿ)` work. It is also `Ω(n · 2ⁿ)` when no subset works: each element appears in `2ⁿ⁻¹` of the subsets, so the sums add up `n · 2ⁿ⁻¹` elements in total. That makes the worst case `Θ(n · 2ⁿ)`. The `2ⁿ` factor is what makes it hopeless; the extra `n` hardly matters next to it.

### Worked example: Merge sort against insertion sort

Merge sort (the next lecture) runs in `O(n log n)`; insertion sort runs in `O(n²)`. Ignoring constants, merge sort is faster by a factor of

`n² / (n log n) = n / log n`.

- `n = 1000`: `1000 / log₂ 1000 ≈ 1000 / 10 = 100` times faster.
- `n = 10⁶`: `10⁶ / log₂ 10⁶ ≈ 10⁶ / 20 = 50,000` times faster.

The gap itself grows with `n`.

### Worked example: scaling up the input

An algorithm takes 3 seconds on an input of size `10⁴`. How long does it take on `10⁵`, on the same machine?

A `Θ` bound alone can't answer this exactly, because lower-order terms could still matter at these sizes. So assume the simple model: running time = `c · f(n)` for some constant `c`, where `f(n)` is `n` or `n²`. Then the constant cancels when you divide one time by the other:

`Time₂ / Time₁ = f(n₂) / f(n₁)`, so `Time₂ = Time₁ · f(n₂) / f(n₁)`.

- If the time is `c · n`: `Time₂ = 3 · (10⁵ / 10⁴) = 30` seconds.
- If the time is `c · n²`: `Time₂ = 3 · (10⁵ / 10⁴)² = 300` seconds.

Under this `c · f(n)` model, ten times the input means ten times the time for a linear algorithm and a hundred times for a quadratic one.

### Constants lose in the end: a fast machine against a better algorithm

Run linear search on a fast computer A and binary search on a slow computer B. Say A's constant is 0.2 and B's is 1000, so A is 5000 times more powerful:

- Linear search on A: `0.2 · n` seconds.
- Binary search on B: `1000 · log₂ n` seconds.

| `n` | Running time on A | Running time on B |
|---|---|---|
| 10 | 2 s | ≈ 1 h |
| 100 | 20 s | ≈ 1.8 h |
| `10⁶` | ≈ 55.5 h | ≈ 5.5 h |
| `10⁹` | ≈ 6.3 years | ≈ 8.3 h |

For small inputs the fast machine wins. Past some input size, binary search wins on the slow machine, because logarithmic growth beats linear growth whatever the constants. This is the `k` in the definition of Big-O at work: constant factors decide who wins for small `n`, and the growth rate decides it for all large `n`.

> [!tip] What to remember from the numbers
> For large inputs, the growth rate matters more than the machine. Improving the hardware multiplies the speed by a constant; improving the algorithm can change `n²` into `n log n` or `2ⁿ` into a polynomial, and that gap keeps widening as `n` grows.

---

## Cheat sheet

- **RAM model:** each simple operation and each memory access is one step; loops and calls are many steps. Running time = number of steps on an input.
- **Worst / best / average case:** the maximum / minimum / average number of steps over all inputs **of size `n`**. This course uses the worst case.
- **Big-O (upper bound):** `f` is `O(g)` if `|f(x)| ≤ C|g(x)|` for all `x > k`, with `C > 0`; `C` and `k` are witnesses, one pair is enough. Example: `x² + 2x + 1 ≤ 4x²` for `x > 1`.
- **Big-Omega (lower bound):** `|f(x)| ≥ C|g(x)|` for all `x > k`, with `C > 0`. **Big-Theta (tight):** both, `C₁|g(x)| ≤ |f(x)| ≤ C₂|g(x)|` for `x > k`, with `C₁, C₂ > 0`. **Little-o:** `f/g → 0`, strictly slower.
- **Simplify:** drop constant factors and lower-order terms; keep the dominant term. Log bases don't matter: `log₂ n = Θ(log₁₀ n)`; exponential bases do.
- **Ranking:** `1 < log n < √n < n < n log n < n² < n³ < 2ⁿ < n! < nⁿ`; logs lose to positive powers, powers lose to exponentials.
- **Loops:** step by a constant over a range of length `Θ(n)` → `Θ(n)`; multiply or divide by a constant bigger than 1 up to (or down from) `n` → `Θ(log n)`; a fixed span → `Θ(1)`.
- **Combining loops:** nested with independent bounds → multiply; inner bound depends on `i` → sum the inner counts (`1 + 2 + ... + n = n(n + 1)/2 = Θ(n²)`); in sequence → add (the bigger wins).
- **Classic results:** max and linear search `Θ(n)`, binary search `Θ(log n)`, bubble, insertion and selection sort `Θ(n²)` comparisons in the worst case.
- **Recursion:** total = calls × work per call; one call on `n/2` → `Θ(log n)`, two calls on `n/2` with `Θ(1)` work → `Θ(n)`.
- **Space complexity:** count extra memory beyond the input; a few variables is `O(1)`, an `n × n` table is `O(n²)`.
- **Scaling:** if the time is `c · f(n)`, then `Time₂ = Time₁ · f(n₂)/f(n₁)`; 10× input gives 10× time for `c · n` and 100× for `c · n²`.

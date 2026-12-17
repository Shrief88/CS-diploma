---
tags: [cs512, python, complexity, problem-solving]
course: "CS512"
lecture: 8
date: 2026-12-16
---
# Lecture 8: Problem solving

## Practice sheet

This lecture's questions come from three sheets, numbered Q1 to Q16 here: the first complexity sheet (Q1 to Q9, which has an answer key), four exam-style pages of the second complexity sheet (Q10 to Q13, which have no key, so every answer below is worked out in full), and three items from the sort and complexity sheet (Q14 to Q16). The rules used throughout are in [[Lecture 8 - Complexity#8. Analyzing loops|Analyzing loops]] and [[Lecture 8 - Complexity#6. Comparing growth rates|Comparing growth rates]].

### Q1: Two loops in sequence (time and space)

```c
int a = 0, b = 0;
for (i = 0; i < N; i++) {
    a = a + rand();
}
for (j = 0; j < M; j++) {
    b = b + rand();
}
```

The first loop runs `N` times and the second `M` times, one after the other, each with constant work. Loops in sequence add: `N + M` iterations.

`N` and `M` are two **independent** input sizes, so neither can be dropped: you don't know which is bigger. The only extra memory is `a`, `b`, `i` and `j`, whatever `N` and `M` are.

**Answer:** `O(N + M)` time, `O(1)` space.

### Q2: A triangular nested loop

```c
int a = 0;
for (i = 0; i < N; i++) {
    for (j = N; j > i; j--) {
        a = a + i + j;
    }
}
```

The inner loop counts `j` down from `N` to `i + 1`, so it runs `N − i` times. This depends on `i`, so add up the inner counts:

| `i` | 0 | 1 | 2 | ... | `N − 1` |
|---|---|---|---|---|---|
| Inner iterations | `N` | `N − 1` | `N − 2` | ... | 1 |

`N + (N − 1) + ... + 1 = N(N + 1)/2`, which is about `N²/2`.

**Answer:** `O(N²)` time (in fact `Θ(N²)`), `O(1)` space.

### Q3: A linear loop around a doubling loop

```c
int i, j, k = 0;
for (i = n / 2; i <= n; i++) {
    for (j = 2; j <= n; j = j * 2) {
        k = k + n / 2;
    }
}
```

- The outer loop runs from `n/2` to `n`: about `n/2 + 1` iterations, which is `Θ(n)`. Starting halfway only halves the count.
- The inner loop doubles `j`: `2, 4, 8, ...` up to `n`, so it runs `⌊log₂ n⌋` times, `Θ(log n)`. Its bound doesn't depend on `i`, so the loops multiply.

`Θ(n) · Θ(log n) = Θ(n log n)`. For example, `n = 16` gives 9 outer iterations × 4 inner ones (`j` = 2, 4, 8, 16) = 36.

**Answer:** `O(n log n)` time, `O(1)` space.

### Q4: A halving while loop

```c
int a = 0, i = N;
while (i > 0) {
    a += i;
    i /= 2;
}
```

`i` takes the values `N, N/2, N/4, ..., 1` (integer division), then becomes 0 and the loop stops. Halving from `N` down to 1 takes `⌊log₂ N⌋ + 1` steps: for `N = 16` that is 16, 8, 4, 2, 1, five iterations.

**Answer:** `O(log N)` time, `O(1)` space.

### Q5: Dominant terms

> "For each expression, give the dominant term(s) and the Big-O."

Keep the fastest-growing term (by the ranking `log log n < log n < n^a < n^a log n < n^b` for `0 < a < b`) and drop its constant. Logs of different bases differ only by a constant factor, so all of them become `log n`.

| Expression | Dominant term(s) | `O(...)` |
|---|---|---|
| `5 + 0.001n³ + 0.025n` | `0.001n³` | `O(n³)` |
| `500n + 100n^1.5 + 50n log₁₀ n` | `100n^1.5` | `O(n^1.5)` |
| `0.3n + 5n^1.5 + 2.5 · n^1.75` | `2.5n^1.75` | `O(n^1.75)` |
| `n² log₂ n + n(log₂ n)²` | `n² log₂ n` | `O(n² log n)` |
| `n log₃ n + n log₂ n` | `n log₃ n`, `n log₂ n` | `O(n log n)` |
| `3 log₈ n + log₂ log₂ log₂ n` | `3 log₈ n` | `O(log n)` |
| `100n + 0.01n²` | `0.01n²` | `O(n²)` |
| `0.01n + 100n²` | `100n²` | `O(n²)` |
| `2n + n^0.5 + 0.5n^1.25` | `0.5n^1.25` | `O(n^1.25)` |
| `0.01n log₂ n + n(log₂ n)²` | `n(log₂ n)²` | `O(n (log n)²)` |
| `100n log₃ n + n³ + 100n` | `n³` | `O(n³)` |
| `0.003 log₄ n + log₂ log₂ n` | `0.003 log₄ n` | `O(log n)` |

Notes on the tricky rows:

- **Row 2:** `n log n` grows slower than `n^1.5`, because `log n` grows slower than `n^0.5`.
- **Row 5:** the two terms are of the same order (`log₃ n = log₂ n / log₂ 3`), so both are dominant.
- **Rows 7 and 8:** the coefficients 0.01 and 100 don't matter; `n²` beats `n` either way. In row 7, `100n` is bigger than `0.01n²` until `n = 10,000`, but Big-O only cares about large `n`.
- **Row 10:** `n(log n)²` beats `n log n` by a factor of `log n`; the small coefficient 0.01 doesn't change that.

### Q6: The criterion for comparing algorithms

> "Which of the following best describes the useful criterion for comparing the efficiency of algorithms? 1. Time 2. Memory 3. Both of the above 4. None of the above"

**Answer: 3, both.** An algorithm's efficiency has two sides: its **time complexity** (how many operations it performs) and its **space complexity** (how much memory it uses). An algorithm that is fast but needs an `n × n` table may be useless on a large input, so both count.

### Q7: How time complexity is measured

> "How is time complexity measured? 1. By counting the number of algorithms in an algorithm. 2. By counting the number of primitive operations performed by the algorithm on given input size. 3. By counting the size of data input to the algorithm. 4. None of the above"

**Answer: 2.** Under the RAM model, time is the number of primitive (simple) operations the algorithm performs, expressed as a function of the input size. Option 3 confuses the input size, which is the variable `n`, with the time, which is a function of `n`.

### Q8: Twelve asymptotic statements

> "Are each of the following true or false?"

In each case, find the dominant term on the left and compare it with the bound on the right (`O` means the left grows no faster, `Ω` no slower, `Θ` at the same rate).

| | Statement | Dominant term | Answer |
|---|---|---|---|
| (a) | `3n² + 10n log n = O(n log n)` | `3n²` | **False:** `n²` grows faster than `n log n`, so `n log n` can't bound it from above. |
| (b) | `3n² + 10n log n = Ω(n²)` | `3n²` | **True:** it grows like `n²`, so at least as fast as `n²`. |
| (c) | `3n² + 10n log n = Θ(n²)` | `3n²` | **True:** both (b) and the matching `O(n²)` hold. |
| (d) | `n log n + n/2 = O(n)` | `n log n` | **False:** `n log n` is not bounded by `C · n`, because `log n` exceeds any constant `C`. |
| (e) | `10√n + log n = O(n)` | `10√n` | **True:** `√n` grows slower than `n`. |
| (f) | `√n + log n = O(log n)` | `√n` | **False:** `log n / √n → 0`, so `√n` grows faster than `log n`. |
| (g) | `√n + log n = Θ(log n)` | `√n` | **False:** it isn't even `O(log n)`, by (f). |
| (h) | `√n + log n = Θ(n)` | `√n` | **False:** `√n` grows slower than `n`, so it isn't `Ω(n)`. |
| (i) | `2√n + log n = Θ(√n)` | `2√n` | **True:** the constant 2 doesn't change the order. |
| (j) | `√n + log n = Ω(1)` | `√n` | **True:** it grows, so it is at least a constant. |
| (k) | `√n + log n = Ω(log n)` | `√n` | **True:** `√n` grows faster than `log n`. |
| (l) | `√n + log n = Ω(n)` | `√n` | **False:** `√n` grows slower than `n`. |

**Answer:** true are (b), (c), (e), (i), (j), (k); false are (a), (d), (f), (g), (h), (l).

### Q9: Best, average and worst case of four sorts

> "Fill in the best, average and worst case of Selection Sort, Bubble Sort, Insertion Sort and Merge Sort."

| | Best | Average | Worst |
|---|---|---|---|
| Selection sort | `Ω(n²)` | `Θ(n²)` | `O(n²)` |
| Bubble sort | `Ω(n)` | `Θ(n²)` | `O(n²)` |
| Insertion sort | `Ω(n)` | `Θ(n²)` | `O(n²)` |
| Merge sort | `Ω(n log n)` | `Θ(n log n)` | `O(n log n)` |

- **Selection sort** always scans the whole unsorted part for its minimum: `n(n − 1)/2` comparisons on every input, so all three cases are quadratic.
- **Bubble sort** has a `Θ(n)` best case (an already sorted list: one pass of `n − 1` comparisons, then stop) only with the "stop when a pass makes no swaps" check from [[Lecture 2 - Search and Sort]]. The version on this lecture's slides has no such check and always makes `n(n − 1)/2` comparisons, so its best case is `Θ(n²)`. `Ω(n)` is still a true lower bound for it, just not a tight one; the early exit is what makes `Ω(n)` the exact answer.
- **Insertion sort** has its `Θ(n)` best case in Lecture 2's version, which compares each key with its left neighbors from the right: on a sorted list each key needs one comparison and nothing moves. The slides' left-scanning version in [[Lecture 8 - Complexity#Insertion sort|this lecture]] is different: a reversed list makes only one comparison per key, but then every key is shifted across the whole sorted part, so that version takes `Θ(n²)` time on every input.
- **Merge sort** always splits the list in half and merges, whatever the order of the input, so every case is `Θ(n log n)`. It is taught in [[Lecture 9 - Divide and Conquer]].

The average-case entries assume the input is a uniformly random order of distinct keys. The sheet's table writes `Ω` for the best case, `Θ` for the average and `O` for the worst. That works because each cell is a tight bound here (with the usual versions of bubble and insertion sort); in general each case has its own `Θ`.

### Q10: Big-O of four functions (haunted, sweet, treat, spooky)

> "Describe the worst case running time of the following pseudocode functions in Big-Oh notation in terms of the variable `n`. Your answer should be as 'tight' and 'simple' as possible."

**I. `haunted`**

```c
void haunted(int n, int sum) {
    for (int i = 1; i < n * n; i++) {
        for (int j = 0; j < n; j += 3) {
            sum++;
        }
    }
    for (int k = 0; k < n * n; k++) {
        sum++;
    }
}
```

The outer loop runs `n² − 1` times; the inner loop steps by 3 up to `n`, about `n/3` times. Nested: about `n³/3`. Then a separate loop of `n²`. In sequence: `n³/3 + n²`.

**Answer: `O(n³)`.**

**II. `sweet`**

```c
int sweet(int n, int sum) {
    if (n < 5) {
        return sum;
    } else {
        for (int i = 0; i < n; i++) {
            sum++;
        }
    }
    return sweet(n - 2, sum);
}
```

Each call with `n ≥ 5` (a non-base call) does `n` loop steps and calls itself once on `n − 2`. The calls see `n, n − 2, n − 4, ...` down to below 5, about `n/2` calls, so the total work is

`n + (n − 2) + (n − 4) + ... ≈ n²/4`.

**Answer: `O(n²)`.**

**III. `treat`**

```c
int treat(int n) {
    if (n < 10) {
        return n;
    } else if (n < 100) {
        return n + 1;
    }
    return n * treat(n / 2) + treat(n / 2);
}
```

Each call does constant work and, for `n ≥ 100`, makes **two** calls on `n / 2`. The calls branch: 1 call on `n`, 2 on `n/2`, 4 on `n/4`, and so on until the argument drops below 100. That takes about `log₂(n/100)` levels, and the last level has about `n/100` calls. The total `1 + 2 + 4 + ... + n/100` is about `n/50` calls, each `O(1)`.

**Answer: `O(n)`.** (Not `O(log n)`: that would need **one** call per level. See [[Lecture 8 - Complexity#10. Counting recursive calls|counting recursive calls]].)

**IV. `spooky`**

```c
void spooky(int n, int sum) {
    int k = n;
    while (k > 0) {
        for (int i = 0; i < n * n; i++) {
            if (i % 2 == 0) {
                for (int j = 0; j < i; j++) {
                    sum++;
                }
            }
        }
        k--;
    }
}
```

- The `while` loop runs `n` times (`k = n` down to 1).
- Inside it, `i` goes up to `n²`. For the even values of `i`, the innermost loop runs `i` times. Summing `i` over the even `i` below `n²` gives `0 + 2 + 4 + ...` up to the last even index below `n²` (`n² − 2` when `n` is even, `n² − 1` when `n` is odd): about `n²/2` terms with an average of about `n²/2`, so about `(n²/2) · (n²/2) = n⁴/4`. Skipping the odd `i` halves the work compared with all `i` (which would give about `n⁴/2`), a constant factor.

`n` iterations × `Θ(n⁴)` each = `Θ(n⁵)`.

**Answer: `O(n⁵)`.**

### Q11: Circle all true bounds (first set)

> "For parts (a) to (e) circle ALL of the items (if any) that are TRUE."

**(a) `N log(N²)`.** Simplify first: `log(N²) = 2 log N`, so this is `2N log N = Θ(N log N)`.

| `Ω(N log N)` | `Θ(N log² N)` | `O(N log N)` | `Θ(N²)` |
|---|---|---|---|
| **True** | False: `log² N` grows faster than `log N` | **True** | False |

**(b) `N log(log N)`.** `log log N` grows slower than `log N`.

| `Ω(N log N)` | `O(N log N)` | `O(N²)` | `Ω(N log² N)` |
|---|---|---|---|
| False | **True** | **True** | False |

**(c) `5ᴺ log N + N⁴`.** The exponential term dominates: the function is `Θ(5ᴺ log N)`.

| `Ω(N⁵)` | `O(N⁵)` | `Θ(5ᴺ)` | `Θ(Nᴺ)` |
|---|---|---|---|
| **True:** exponentials beat polynomials | False | False: the extra `log N` factor grows, so it isn't `O(5ᴺ)` | False: `Nᴺ / (5ᴺ log N) = (N/5)ᴺ / log N` grows without bound |

**(d) `N log N + N log³ N`.** The dominant term is `N log³ N` (`log³ N` means `(log N)³`). The options write `N log N³`, which read literally is `N log(N³) = 3N log N = Θ(N log N)`.

| `Ω(N log N³)` | `O(N²)` | `O(N log N)` | `Θ(N log N³)` |
|---|---|---|---|
| **True** | **True:** `log³ N` grows slower than `N` | False | False if read as `Θ(N log N)` |

> [!warning] Two ways to read "log N³" in part (d)
> If the exam meant `Θ(N log³ N)` (a typo for `log³ N`), the last option is **true**. With the literal reading `log(N³) = 3 log N`, it is false. The other three answers are the same either way. On an exam, write down which reading you used.

**(e) `N^(1/2) + log N`.** The dominant term is `√N`.

| `Ω(log N³)` | `O(N^(1/2))` | `O(log N)` | `Ω(N^(1/3))` |
|---|---|---|---|
| **True:** `log N³ = 3 log N`, and `√N` grows faster than `log N` | **True** | False | **True:** `N^(1/2)` grows faster than `N^(1/3)` |

### Q12: Big-O of four functions (happy, smiley, sunny, funny)

> "Describe the worst case running time of the following pseudocode functions in Big-Oh notation in terms of the variable `n`."

**I. `happy`**

```c
void happy(int n, int sum) {
    int k = 1;
    while (k < n) {
        for (int i = 0; i < k; i++) {
            sum++;
        }
        k++;
    }
    for (int j = n; j > 0; j--) {
        sum++;
    }
}
```

The inner loop runs `k` times for `k = 1, 2, ..., n − 1`: `1 + 2 + ... + (n − 1) = n(n − 1)/2`. The last loop adds `n`. In sequence: `n(n − 1)/2 + n`.

**Answer: `O(n²)`.**

**II. `smiley`**

```c
int smiley(int n) {
    if (n < 5)
        return n * n;
    else {
        for (int i = 0; i < 10000; i++) {
            print i
        }
        return smiley(n / 2);
    }
}
```

Each non-base call (`n ≥ 5`) runs 10,000 `print` iterations, a constant, and calls itself **once** on `n / 2`. The chain `n, n/2, n/4, ...` drops below 5 after about `log₂ n` calls (for example 16, 8, 4).

**Answer: `O(log n)`.** The 10,000 is a constant factor, however large it looks.

**III. `sunny`**

```c
void sunny(int n, int sum) {
    for (int i = 1; i < n * n; i++) {
        if (sum > 10) {
            for (int j = 0; j < n; j++) {
                sum++;
            }
        } else {
            sum++;
        }
    }
}
```

The outer loop runs `n² − 1` times. The worst case is when the `if` takes the expensive branch, the inner loop of `n` steps, every time. That happens whenever `sum > 10` at the start, and the branch keeps `sum` above 10 from then on. (Even if `sum` starts at 0, it grows by 1 per iteration and passes 10 after 11 iterations, provided the loop runs at least that many times, which it does once `n ≥ 4`.) Worst case: `n² · n`.

**Answer: `O(n³)`.**

**IV. `funny`**

```c
void funny(int n, int sum) {
    for (int i = 0; i < n * n; i++) {
        if (i % 10 == 0) {
            for (int j = 0; j < i; j++) {
                sum++;
            }
        }
    }
}
```

The innermost loop runs `i` times, but only for `i = 0, 10, 20, ...` below `n²`. That is `n²/10` values of `i`, with an average of about `n²/2` steps each: a total of about `n⁴/20`. Skipping 9 out of 10 values of `i` is only a constant factor.

**Answer: `O(n⁴)`.**

### Q13: Circle all true bounds (second set)

> "For parts (a) to (e) circle ALL of the items that are TRUE."

**(a) `N² + N² log N`.** Dominant term `N² log N`, which grows faster than `N²`.

| `Ω(N²)` | `O(N²)` | `Θ(N²)` | None of these |
|---|---|---|---|
| **True** | False | False | False |

**(b) `N log N + log(log N) + 300`.** Dominant term `N log N`.

| `Ω(log N)` | `O(log N)` | `Θ(log N)` | None of these |
|---|---|---|---|
| **True** | False | False | False |

**(c) `N² log N + N⁴`.** Dominant term `N⁴` (`log N` grows slower than `N²`).

| `Ω(N³)` | `O(N⁵)` | `Θ(N⁴)` | None of these |
|---|---|---|---|
| **True** | **True** | **True** | False |

**(d) `N log² N + N² log N`.** Dominant term `N² log N` (compare `N log² N` with `N² log N`: dividing both by `N log N` leaves `log N` against `N`).

| `Ω(N²)` | `O(N²)` | `Θ(N² log N)` | None of these |
|---|---|---|---|
| **True** | False | **True** | False |

**(e) If `f(n)` is `O(g(n))` and `g(n)` is `O(h(n))`, which are true?**

- **i. `f(n) · g(n)` is `O(f(n) · g(n))`: True.** Every function is `O` of itself (take `C = 1`).
- **ii. `f(n) + g(n)` is `O(min(g(n), h(n)))`: True.** Since `g` is `O(h)`, `|g(n)| ≤ C · |h(n)|` for large `n`, and you can always take `C ≥ 1` (a bigger `C` still works). So `|h(n)| ≥ |g(n)|/C`, and since also `|g(n)| ≥ |g(n)|/C`, whichever of `g(n)` and `h(n)` the minimum picks has size at least `|g(n)|/C`. That makes `g` `O(min(g, h))`, and `f` is `O(g)`, so `f + g` is too (`|f + g| ≤ |f| + |g|`). In plain words: in size, `h` is at least as big as `g` (up to a constant), so the minimum is at least as big as `g` in size (up to a constant), and `f + g` is `O(g)`. For running times, which are positive, you can ignore the bars.
- **iii. `f(n)` is `O(h(n))`: True.** Big-O is transitive: `|f| ≤ C₁|g| ≤ C₁C₂|h|` for large `n`.
- **iv. `h(n)` is `O(f(n))`: False.** Counterexample: `f(n) = 1`, `g(n) = n`, `h(n) = n²`. The bounds only go one way.
- **v. none of the above: False.**

**Answer:** i, ii and iii.

> [!warning] Don't dismiss (e) ii because it mentions "min"
> It looks wrong at first, because the minimum of two functions sounds smaller than either. But `|g| ≤ C · |h|` (with `C ≥ 1`) means the minimum is never much smaller than `g` in size, and `f + g` is `O(g)`. Check it with `f = 1`, `g = n`, `h = n²`: `min(n, n²) = n`, and `1 + n` is `O(n)`.

### Q14: `log log n` against a huge constant

> "Consider `f(n) = log log n` and `g(n) = 10^(10^(10^(10^(10^10))))`. Then `f(n)` is `O(g(n))`. True or false? Justify your answer."

**False.** `g(n)` is a constant: however enormous, it doesn't change with `n`. `f(n) = log log n` grows without bound, very slowly. For `f` to be `O(g)`, you would need `log log n ≤ C · g` for all large `n`, but `C · g` is just another constant, and for some (astronomically) large `n`, `log log n` passes it and stays above it. So `f` is **not** `O(g)`; it's the other way around: `g` is `O(f)`.

The lesson: in asymptotic analysis, any function that grows, however slowly, beats any constant, however large.

### Q15: `nⁿ` against `2^(400n)`

> "Consider `f(n) = nⁿ` and `g(n) = 2^(400n)`. Then `f(n)` is `Ω(g(n))`. True or false?"

**True.** Write both as powers of 2: `f(n) = nⁿ = 2^(n log₂ n)` and `g(n) = 2^(400n)`. Compare the exponents: `n log₂ n ≥ 400n` exactly when `log₂ n ≥ 400`, that is when `n ≥ 2⁴⁰⁰`. So `f(n) ≥ g(n)` for every `n ≥ 2⁴⁰⁰`, which is the definition of `Ω` with witnesses `C = 1`, `k = 2⁴⁰⁰`.

The huge constant 400 in the exponent only delays the crossover; the growing factor `log₂ n` wins in the end.

### Q16: The nested loops that fill a max table

> "Given an array `A` of `n` integers, consider the following algorithm that computes a related value (and an intermediate matrix `B`): for every `i = 1, ..., n`, for every `j = i, ..., n`, assign `B[i, j]` to be the maximum value among `A[i], A[i + 1], ..., A[j]`. Output the minimum value among all values in `B[i, j]`. What is the complexity of the following algorithm?"

```text
for i := 1 to n
    for j := i to n
        B[i, j] := max(A[i], A[i+1], ..., A[j])     {scans j − i + 1 elements}
output the minimum of all B[i, j] with j ≥ i
```

Count the work in three layers:

1. The outer loop runs `n` times, `O(n)`.
2. For each `i`, the inner loop runs `n − i + 1` times, `O(n)`. Together they fill the upper triangle of `B`: `n(n + 1)/2` entries, `O(n²)`.
3. Each entry needs the maximum of `j − i + 1` elements, which takes up to `n` comparisons, `O(n)`.

So `O(n²)` entries × `O(n)` comparisons each = `O(n³)`. The final minimum scans the `O(n²)` entries once, which doesn't change the total.

**Answer: `O(n³)`.** It is also `Θ(n³)`: the sum of `j − i + 1` over all pairs is about `n³/6`. (A smarter version keeps a running maximum as `j` grows: `B[i, i] = A[i]`, and `B[i, j] = max(B[i, j − 1], A[j])` for `j > i`. That takes `O(n²)`. But the question asks about the algorithm as written.)

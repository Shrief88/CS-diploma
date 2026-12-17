---
tags: [cs512, python, divide-and-conquer, merge-sort, recurrences, master-theorem, karatsuba]
course: "CS512"
lecture: 9
date: 2026-12-16
source: "Lecture 9 Divide and Conquer.pdf"
---
# Lecture 9: Divide and Conquer

> [!summary] One-line version
> **Divide and conquer** splits a problem into smaller copies of itself, solves them recursively, and **combines** their answers. Merge sort splits a list in half and merges the sorted halves, which gives the recurrence `T(n) = 2T(n/2) + Θ(n)` and a running time of `Θ(n log n)`. The **master theorem** solves recurrences like this in one line, and it shows why Karatsuba's trick of making **three recursive multiplications instead of four** beats `n²` for multiplying `n`-digit numbers.

Previous: [[Lecture 8 - Complexity]] · Problem solving: [[Lecture 9 - Problem Solving]]

> [!info] Where the material comes from
> The sections follow the slides, with the practice sheet's four questions worked on [[Lecture 9 - Problem Solving]] as Q1 to Q4. The slides show merge sort as an animation, so its merge step, Python code and traces are added, along with Python versions of both multiplication algorithms, a section on writing a recurrence from code, and a comparison with the sorts of Lecture 2. Additions and slide fixes are marked in place.

---

## 1. Merge sort

### Why a new sort

The three sorts of [[Lecture 2 - Search and Sort]] (bubble, selection and insertion sort) all take `O(n²)` time in the worst case on a list of `n` elements. Each of them puts one element in its final place per pass, and a pass can cost about `n` comparisons: selection sort scans the whole unsorted part for its minimum, insertion sort may compare the new key with everything sorted so far, and bubble sort compares every pair of neighbors. For a million elements that is about `5 × 10¹¹` comparisons.

Merge sort takes a different route. Sorting one long list is hard, but two facts make it easy to build from smaller pieces:

- A list of **one** element is already sorted.
- Two lists that are **already sorted** can be **merged** into one sorted list in a single left-to-right pass.

So merge sort cuts the list in half, sorts each half by the same method, and merges the two sorted halves.

### The algorithm

The slides write it for an array `A[1 .. n]` (indices start at 1):

```text
MERGE-SORT A[1 .. n]
    1. If n = 1, done.
    2. Recursively sort A[1 .. ⌈n/2⌉] and A[⌈n/2⌉ + 1 .. n].
    3. "Merge" the two sorted lists.
```

`⌈n/2⌉` is `n/2` rounded up, so when `n` is odd the left half gets the extra element. The recursion "bottoms out" at step 1: a list of length 1 needs no work.

The diagram follows the slides' animation on `6 5 3 1 8 7 2 4`. The top half splits the list until every piece has one element; the bottom half merges the pieces back, two at a time, into longer sorted lists.

```mermaid
flowchart TD
    A["6 5 3 1 8 7 2 4"] --> B["6 5 3 1"]
    A --> C["8 7 2 4"]
    B --> D["6 5"]
    B --> E["3 1"]
    C --> F["8 7"]
    C --> G["2 4"]
    D --> L1["6"]
    D --> L2["5"]
    E --> L3["3"]
    E --> L4["1"]
    F --> L5["8"]
    F --> L6["7"]
    G --> L7["2"]
    G --> L8["4"]
    L1 --> M1["5 6"]
    L2 --> M1
    L3 --> M2["1 3"]
    L4 --> M2
    L5 --> M3["7 8"]
    L6 --> M3
    L7 --> M4["2 4"]
    L8 --> M4
    M1 --> N1["1 3 5 6"]
    M2 --> N1
    M3 --> N2["2 4 7 8"]
    M4 --> N2
    N1 --> R["1 2 3 4 5 6 7 8"]
    N2 --> R
```

### The merge step

The slides only name the merge, so here is how it works. Keep one finger at the front of each sorted list. Compare the two front elements, copy the smaller one to the output, and move that finger one step right. When one list runs out, copy whatever is left of the other one: it is already sorted and every element in it is at least as large as everything output so far.

In Python (our code):

```python
def merge(left, right):
    result = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:          # <= keeps equal keys in their original order
            result.append(left[i])
            i += 1
        else:
            result.append(right[j])
            j += 1
    result.extend(left[i:])              # at most one of these two is non-empty
    result.extend(right[j:])
    return result

def merge_sort(A):
    if len(A) <= 1:                      # base case: already sorted
        return A
    mid = (len(A) + 1) // 2              # ⌈n/2⌉ elements go left, as on the slides
    left = merge_sort(A[:mid])
    right = merge_sort(A[mid:])
    return merge(left, right)

print(merge_sort([6, 5, 3, 1, 8, 7, 2, 4]))   # [1, 2, 3, 4, 5, 6, 7, 8]
```

The last merge in the diagram combines `left = [1, 3, 5, 6]` and `right = [2, 4, 7, 8]`:

| Step | `left[i]` | `right[j]` | Copied | `result` |
|---|---|---|---|---|
| 1 | 1 | 2 | 1 (left) | `[1]` |
| 2 | 3 | 2 | 2 (right) | `[1, 2]` |
| 3 | 3 | 4 | 3 (left) | `[1, 2, 3]` |
| 4 | 5 | 4 | 4 (right) | `[1, 2, 3, 4]` |
| 5 | 5 | 7 | 5 (left) | `[1, 2, 3, 4, 5]` |
| 6 | 6 | 7 | 6 (left) | `[1, 2, 3, 4, 5, 6]` |
| end | (left is exhausted) | 7, 8 left | 7, 8 copied | `[1, 2, 3, 4, 5, 6, 7, 8]` |

Every comparison outputs one element, and once one list runs out the rest is copied without comparing, so at least the last element never needs a comparison. Merging two lists with `m ≥ 1` elements in total therefore takes **at most `m − 1` comparisons** and `Θ(m)` time.

It can take fewer, because the merge stops comparing as soon as one list is exhausted. If every element of one list is smaller than every element of the other, the list holding the smaller values runs out first, so the merge makes exactly as many comparisons as that list has elements. Merging `[1, 2]` with `[3, 4]` takes 2 comparisons, not 3; merging `[1, 2, 3]` with `[4]` takes 3.

```python
merge([2, 5, 9], [1, 3, 4, 8])
```

> [!question]- Trace it: what does this merge return, and how many comparisons does it make?
> It returns `[1, 2, 3, 4, 5, 8, 9]`. The comparisons are 2 vs 1, 2 vs 3, 5 vs 3, 5 vs 4, 5 vs 8 and 9 vs 8: six in total, which is `m − 1` for `m = 7`. Then `right` is empty and the 9 is copied without a comparison.

---

## 2. Analyzing merge sort

Let `T(n)` be the time merge sort takes on `n` elements. Each line of the algorithm contributes one term:

| Line | What it does | Cost |
|---|---|---|
| 1 | Test `n = 1` and stop | `Θ(1)` |
| 2 | Sort two halves of size about `n/2` | `2T(n/2)` |
| 3 | Merge two sorted lists with `n` elements in total | `Θ(n)` |

Line 2 costs `T(n/2)` per half because each half is sorted by merge sort itself, on an input half as large. Putting the lines together gives a **recurrence**: an equation that defines `T(n)` in terms of `T` on smaller inputs.

```text
T(n) = Θ(1)                 if n = 1
T(n) = 2T(n/2) + Θ(n)       if n > 1
```

The slides write `n/2` for both halves. When `n` is odd the halves have sizes `⌈n/2⌉` and `⌊n/2⌋`, but rounding doesn't change the order of growth, so it is normal to drop it.

A recurrence is not an answer yet. It says how `T(n)` relates to smaller cases; the next section turns it into a plain bound such as `Θ(n log n)`.

---

## 3. Solving the recurrence with a recursion tree

`Θ(n)` says the merge costs at most and at least some constant times `n`. To add the costs up, replace it with `cn` for a constant `c > 0`, and solve `T(n) = 2T(n/2) + cn`. To keep the sizes whole numbers, assume `n` is a power of 2 (for other `n`, the height becomes `⌈log₂ n⌉` and the result is the same).

Draw every call as a node labeled with the work it does **outside** its recursive calls.

- The root is the call on `n` elements. It does `cn` work (the merge) and has two children, each a call on `n/2`.
- Each call on `n/2` does `cn/2` work and has two children on `n/4`, which do `cn/4` each.
- This continues until the size reaches 1. Those leaves are the base case, `Θ(1)` each.

```mermaid
flowchart TD
    R["cn"] --> A1["cn/2"]
    R --> A2["cn/2"]
    A1 --> B1["cn/4"]
    A1 --> B2["cn/4"]
    A2 --> B3["cn/4"]
    A2 --> B4["cn/4"]
    B1 --> C1["⋮"]
    B4 --> C2["⋮"]
    C1 --> D1["Θ(1)"]
    C2 --> D2["Θ(1)"]
```

The diagram shows the first three levels; below them, every branch keeps halving until it reaches a `Θ(1)` leaf.

Now add the work **one level at a time**:

| Level | Number of calls | Size of each call | Work per call | Work on the level |
|---|---|---|---|---|
| 0 | 1 | `n` | `cn` | `cn` |
| 1 | 2 | `n/2` | `cn/2` | `cn` |
| 2 | 4 | `n/4` | `cn/4` | `cn` |
| `k` | `2ᵏ` | `n/2ᵏ` | `cn/2ᵏ` | `cn` |
| leaves | `n` | 1 | `Θ(1)` | `Θ(n)` |

Every level above the leaves costs the same total, `cn`: there are twice as many calls, but each is half the size. Halving `n` repeatedly reaches 1 after `lg n` halvings (`lg` means `log₂`), so the tree has height `h = lg n`: `lg n` levels of `cn` above the leaves. The bottom level has `2^(lg n) = n` leaves, one per element.

```text
Total = cn · lg n + Θ(n) = Θ(n lg n)
```

So merge sort runs in `Θ(n log n)` time, on **every** input. (`Θ(n lg n)` and `Θ(n log n)` are the same class: logs in different bases differ only by a constant factor, as [[Lecture 8 - Complexity]] explains for Big-O.) The splitting and merging happen the same way whether the list is sorted, reversed or random; only the number of comparisons inside each merge changes a little.

> [!tip] Read the tree as "levels times work per level"
> For merge sort the work is spread evenly: `lg n` levels, `cn` each. Other recurrences give trees whose levels get heavier toward the leaves (the leaves dominate) or lighter (the root dominates). The master theorem in section 5 is a shortcut for deciding which of these three cases you are in.

```text
T(n) = 2T(n/2) + cn,   n = 8
```

> [!question]- Trace it: in the recursion tree for `n = 8`, how many levels sit above the leaves, and what is the total work outside the leaves?
> The sizes are 8, 4 and 2, then the leaves of size 1: `lg 8 = 3` levels. Each level does `8c`, so the work outside the leaves is `3 · 8c = 24c`. The 8 leaves add `Θ(8)`.

---

## 4. The divide-and-conquer paradigm

Merge sort is one example of a general strategy, **divide and conquer**. It has three steps:

1. **Divide** the problem into a number of subproblems that are smaller instances of the same problem.
2. **Conquer** the subproblems by solving them recursively. If a subproblem is small enough, solve it directly instead.
3. **Combine** the solutions of the subproblems into a solution of the original problem.

When the subproblems are still large enough to solve recursively, that is the **recursive case**. Once they are small enough that you stop recursing, the recursion **bottoms out** and you have reached the **base case**.

Sometimes the combine step has to solve extra problems that are **not** smaller copies of the original. Merge sort's merge is one: merging is a different problem from sorting. Such work counts as part of the combine step.

For merge sort the three steps are:

| Step | Merge sort |
|---|---|
| Divide | Split the `n`-element sequence into two subsequences of about `n/2` elements |
| Conquer | Sort the two subsequences recursively with merge sort |
| Combine | Merge the two sorted subsequences into the sorted answer |
| Base case | A sequence of length 1 is already sorted |

You can picture the strategy as a tree: a big problem breaks into smaller problems, which break into yet smaller ones, often recursively. Binary search from [[Lecture 2 - Search and Sort]] fits the same pattern with only **one** subproblem: compare with the middle element, then search one half and ignore the other. Its combine step is empty.

---

## 5. Recurrences and the master theorem

### The general form

A divide-and-conquer algorithm that makes `a` recursive calls, each on `1/b` of the input, has a running time of the form

```text
T(n) = a T(n/b) + f(n)        where a ≥ 1 and b > 1
```

- `a` is the **number of subproblems** (recursive calls).
- `n/b` is the **size of each subproblem**: `b` is how many times smaller it is.
- `f(n)` is the time for the divide and combine steps together, everything the call does besides its recursive calls.

For merge sort, `a = 2`, `b = 2` and `f(n) = Θ(n)`.

### Writing a recurrence from code

This part is added; the practice sheet asks for it. To turn a recursive function into a recurrence, read its code and answer three questions:

1. **Base case:** for which inputs does it stop without recursing, and how long does that take? This becomes `T(n) = c₁` for those `n`.
2. **Recursive calls:** how many calls are there, and on what input size? Each call on size `n/b` adds one `T(n/b)` term. Two calls on `n/2` add `2T(n/2)`; one call on `n/2` and one on `n/3` add `T(n/2) + T(n/3)`.
3. **The rest:** how much work does one call do outside its recursive calls (loops, arithmetic, merging)? That is `f(n)`. A loop that runs a fixed number of times, such as 100 times whatever `n` is, is a constant.

Recursive binary search (our code) is a short example:

```python
def binary_search(A, key, low, high):
    if low > high:                       # base case: empty range
        return -1
    mid = (low + high) // 2
    if A[mid] == key:                    # also stops without recursing
        return mid
    if A[mid] < key:
        return binary_search(A, key, mid + 1, high)
    return binary_search(A, key, low, mid - 1)
```

With `n = high − low + 1` elements in the range: the base case is `T(0) = c₁`. In the worst case (the key is not found early), each call does a constant amount of work `c₂` and then makes **one** call on about half the range (only one of the two recursive calls runs). So the worst case is `T(n) = T(n/2) + c₂`.

> [!warning] Count calls, not the numbers in the expression
> In `return n * f(n / 2) + 4 * f(n / 3)`, the `n *` and `4 *` multiply the **values** the calls return; they cost one multiplication each. The time is `T(n/2) + T(n/3) + c`, not `n T(n/2) + 4T(n/3)`. A coefficient in a recurrence only appears when the same call is made several times, like the `2` in merge sort's `2T(n/2)`.

### The master theorem

The slides state the master theorem for recurrences whose extra work is a power of `n`:

```text
If  T(n) = a T(⌈n/b⌉) + O(nᵈ)   for constants a ≥ 1, b > 1, d ≥ 0, then

         ⎧ O(nᵈ)            if d > log_b a
T(n) =   ⎨ O(nᵈ log n)      if d = log_b a
         ⎩ O(n^(log_b a))   if d < log_b a
```

The base case is any input up to some sufficiently large constant size, and it takes constant time. To use the theorem, read off `a`, `b` and `d`, compute `log_b a`, and compare it with `d`. Because the extra work is only bounded by `O(nᵈ)`, the result is an upper bound.

The master theorem slide writes `a > 0`, while the slide before it writes `a ≥ 1`. Use `a ≥ 1`: `a` counts recursive calls, so it is a whole number of at least 1. The slides' version uses Big-O throughout; if the extra work is `Θ(nᵈ)` instead of `O(nᵈ)`, the same three cases give `Θ` bounds.

Why compare `d` with `log_b a`? Picture the recursion tree when the extra work is about `nᵈ` (that is, `Θ(nᵈ)`). First count the leaves in the idealized tree where `n = bᵏ` and the recursion stops at size 1. The size reaches 1 after `k = log_b n` divisions, and every level has `a` times as many calls as the one above, so there are exactly `a^(log_b n)` leaves. Writing `a = b^(log_b a)` turns this into `a^(log_b n) = b^(log_b a · log_b n) = n^(log_b a)` leaves. With rounding and a larger constant cutoff the count is no longer exact, but it is still `Θ(n^(log_b a))`.

Now compare the root's work, about `nᵈ`, with the number of leaves, `n^(log_b a)`:

- **`d > log_b a`:** the work shrinks from level to level, so the root's `nᵈ` dominates.
- **`d < log_b a`:** the work grows toward the bottom, so the `n^(log_b a)` leaves dominate.
- **`d = log_b a`:** every level does about `nᵈ` work and there are about `log n` levels, so the total is `nᵈ log n`, exactly as in merge sort's tree.

### The slides' five examples

| # | Recurrence | `a` | `b` | `d` | `log_b a` | Case | Result |
|---|---|---|---|---|---|---|---|
| 1 | `T(n) = 4T(n/2) + O(n)` | 4 | 2 | 1 | 2 | `d < log_b a` | `O(n²)` |
| 2 | `T(n) = 3T(n/2) + O(n)` | 3 | 2 | 1 | `log₂ 3 ≈ 1.585` | `d < log_b a` | `O(n^(log₂ 3))` |
| 3 | `T(n) = T(n/2) + O(1)` | 1 | 2 | 0 | 0 | `d = log_b a` | `O(log n)` |
| 4 | `T(n) = 2T(n/2) + O(n²)` | 2 | 2 | 2 | 1 | `d > log_b a` | `O(n²)` |
| 5 | `T(n) = 2T(n/2) + O(n)` | 2 | 2 | 1 | 1 | `d = log_b a` | `O(n log n)` |

Example 3 is binary search: `O(1)` is `O(n⁰)`, so `d = 0`, and `log₂ 1 = 0`. Example 5 is merge sort, matching the recursion tree. Examples 1 and 2 come back in sections 6 and 7 as the two ways to multiply large numbers.

```text
T(n) = 8T(n/2) + O(n²)
```

> [!question]- Trace it: what does the master theorem give for this recurrence?
> `a = 8`, `b = 2`, `d = 2`, and `log₂ 8 = 3`. Since `d = 2 < 3`, the leaves dominate: `T(n) = O(n³)`.

The master theorem needs every subproblem to have the **same** size `n/b`. A recurrence such as `T(n) = T(n/2) + T(n/3) + c` has two different sizes, so the theorem doesn't apply to it; you would draw its recursion tree instead.

---

## 6. Integer multiplication

### The problem

- **Input:** two `n`-digit nonnegative integers `x` and `y`.
- **Output:** their product `x × y`.

For `44 × 97` this is quick. For two 40-digit numbers it takes real work, and cryptography multiplies numbers with hundreds of digits. The question is how the work grows with `n`.

### The grade-school algorithm

The method from school multiplies `x` by each digit of `y` to get one **partial product** per digit, shifts each one left by its position, and adds them up:

```text
      5678
    × 1234
    ------
     22712     5678 × 4
    17034      5678 × 3, shifted one place
   11356       5678 × 2, shifted two places
  5678         5678 × 1, shifted three places
  --------
   7006652
```

Counting the work:

- One partial product takes `n` one-digit multiplications (one per digit of `x`) and at most `n` additions for the carries: at most `2n` primitive operations.
- There are `n` partial products, one per digit of `y`, so computing them all takes at most `n · 2n = 2n²` operations.
- Adding the partial products up costs about as much again.

The slides total this as at most a constant times `n²` (they use `4n²`). The algorithm is `O(n²)`: doubling the number of digits makes the work about four times larger.

### A divide-and-conquer attempt

Split each number into its first and second halves. For a number with an even number of digits `n`:

```text
x = a · 10^(n/2) + b        a = first n/2 digits, b = last n/2 digits
y = c · 10^(n/2) + d
```

For example, `5678 = 56 · 10² + 78`, so `a = 56` and `b = 78`. Multiplying out:

```text
x · y = (a · 10^(n/2) + b)(c · 10^(n/2) + d)
      = ac · 10ⁿ + (ad + bc) · 10^(n/2) + bd
```

One `n`-digit multiplication has become **four** `(n/2)`-digit multiplications, `ac`, `ad`, `bc` and `bd`, plus some additions and shifts. Multiplying by a power of 10 only appends zeros, so it costs `O(n)` and needs no real multiplication. The slides' **RecIntMult** applies this split recursively. It treats `n` as a fixed width that is a power of 2, so it halves evenly all the way down; a half may then start with zeros (`5601` splits into `56` and `01`).

```text
RecIntMult(x, y, n)                      x, y: nonnegative, written with n digits (leading zeros allowed)
    if n = 1:                            // base case
        compute x · y in one step and return it
    else:                                // recursive case, n even
        a, b := first and second halves of x
        c, d := first and second halves of y
        recursively compute ac := RecIntMult(a, c, n/2), ad := RecIntMult(a, d, n/2),
                            bc := RecIntMult(b, c, n/2), bd := RecIntMult(b, d, n/2)
        return 10ⁿ · ac + 10^(n/2) · (ad + bc) + bd
```

In Python (our code; `divmod(x, 10 ** half)` returns the first half and the second half of `x` as a pair):

```python
def rec_int_mult(x, y, n):               # x, y have n digits, n a power of 2
    if n == 1:
        return x * y
    half = n // 2
    a, b = divmod(x, 10 ** half)
    c, d = divmod(y, 10 ** half)
    ac = rec_int_mult(a, c, half)
    ad = rec_int_mult(a, d, half)
    bc = rec_int_mult(b, c, half)
    bd = rec_int_mult(b, d, half)
    return ac * 10 ** n + (ad + bc) * 10 ** half + bd

print(rec_int_mult(5678, 1234, 4))       # 7006652
```

### It is no faster

The slides count the one-digit multiplications for `12345678 × 87654321`. The top problem splits into 4 problems with 4 digits each (`1234 × 8765`, `5678 × 8765`, `1234 × 4321`, `5678 × 4321`), each of those into 4 with 2 digits (`12 × 87`, `34 × 87`, ...), and each of those into 4 one-digit problems (`1 × 8`, `1 × 7`, ...).

| Level | Problems | Digits each |
|---|---|---|
| 0 | 1 | `n` |
| 1 | 4 | `n/2` |
| `t` | `4ᵗ` | `n/2ᵗ` |
| last (`t = log₂ n`) | `4^(log₂ n) = n²` | 1 |

Halving `n` takes `log₂ n` steps to reach 1, so the bottom level has `4^(log₂ n) = (2^(log₂ n))² = n²` one-digit problems. Every digit of `x` still gets multiplied by every digit of `y`, just in a different order. The slides follow one branch to show it: `12345678 × 87654321` leads to `1234 × 4321`, then to `34 × 43`, and finally to the one-digit problem `3 × 4`. That count is only a lower bound, since the higher levels add work too, so the running time is **at least** `n²`.

The master theorem confirms it: each call makes 4 calls on half-size numbers and does `O(n)` work adding and shifting, so `T(n) = 4T(n/2) + O(n)`. That is the slides' Example 1, `O(n²)`, no better than school.

---

## 7. Karatsuba multiplication

### The trick: three multiplications instead of four

Look at the formula again:

```text
x · y = ac · 10ⁿ + (ad + bc) · 10^(n/2) + bd
```

It needs only **three** things: `ac`, `bd` and the **sum** `ad + bc`. You never need `ad` and `bc` on their own. Anatoly Karatsuba, a 23-year-old student in 1960, noticed that one extra multiplication gives that sum:

```text
(a + b)(c + d) = ac + ad + bc + bd
```

You already have `ac` and `bd`, so subtract them off:

```text
ad + bc = (a + b)(c + d) − ac − bd
```

That is three recursive multiplications, `ac`, `bd` and `(a + b)(c + d)`, plus a few additions and subtractions, which only cost `O(n)`.

The slides write it for `n` a power of 2, like RecIntMult. But `a + b` can have one more digit than `a` (`56 + 78 = 134`), so the call on `p · q` may not have `n/2` digits. The version below (ours) avoids that by measuring the width at every call:

```text
Karatsuba(x, y)
    n := number of digits of the longer of x and y
    if n = 1:                            // base case
        compute x · y in one step and return it
    else:                                // recursive case
        half := ⌊n/2⌋
        a, b := x split into a · 10^half + b
        c, d := y split into c · 10^half + d
        p := a + b,  q := c + d
        recursively compute ac := a · c, bd := b · d, pq := p · q
        adbc := pq − ac − bd
        return 10^(2·half) · ac + 10^half · adbc + bd
```

When `n` is even, `2 · half = n` and this is exactly the slides' formula.

### Worked example

The slides multiply `x = 5678` by `y = 1234`, so `a = 56`, `b = 78`, `c = 12`, `d = 34`:

| Step | Computation | Result |
|---|---|---|
| 1 | `ac = 56 · 12` | 672 |
| 2 | `bd = 78 · 34` | 2652 |
| 3 | `(a + b)(c + d) = (56 + 78)(12 + 34) = 134 · 46` | 6164 |
| 4 | `ad + bc = 6164 − 672 − 2652` | 2840 |
| 5 | `10⁴ · 672 + 10² · 2840 + 2652 = 6720000 + 284000 + 2652` | **7006652** |

Step 5 appends four zeros to the result of step 1 and two zeros to the result of step 4 before adding. The result matches the grade-school answer above. (Slide fix: the slide ends with `70066552`, which has an extra 5; the correct sum is `7006652`.)

In Python (our code), following the version above:

```python
def karatsuba(x, y):
    if x < 10 or y < 10:                 # base case; also exits early on a one-digit factor
        return x * y
    n = max(len(str(x)), len(str(y)))
    half = n // 2
    a, b = divmod(x, 10 ** half)         # x = a · 10^half + b
    c, d = divmod(y, 10 ** half)         # y = c · 10^half + d
    ac = karatsuba(a, c)
    bd = karatsuba(b, d)
    pq = karatsuba(a + b, c + d)         # (a + b)(c + d)
    adbc = pq - ac - bd                  # = ad + bc
    return ac * 10 ** (2 * half) + adbc * 10 ** half + bd

print(karatsuba(5678, 1234))             # 7006652
```

When `n` is odd, the shift for `ac` is `10^(2·half)`, not `10ⁿ`, because `b` and `d` have `half` digits.

The pseudocode's base case is a one-digit width; the Python version also stops early when either factor has one digit, which saves calls but doesn't change the algorithm.

This code shows the arithmetic, not the speed. The analysis assumes the digits are stored in an array, where multiplying by `10ᵏ` just appends zeros in `O(n)` time. CPython, the standard Python implementation, stores integers in binary, so `divmod` by a power of 10 and `len(str(x))` are not that cheap, and by default (a configurable limit) `str` refuses integers with more than 4300 digits. CPython's own `x * y` already uses Karatsuba for large numbers.

### Running time

Each call makes 3 calls on half-size numbers and does `O(n)` work for the additions, subtractions and shifts:

```text
T(n) = 3T(n/2) + O(n)
```

This is the slides' Example 2: `a = 3`, `b = 2`, `d = 1 < log₂ 3`, so `T(n) = O(n^(log₂ 3)) ≈ O(n^1.585)`. The slides round this to `n^1.6`.

The same level count as before shows where it comes from, in an idealized model where every half has exactly `n/2` digits: level `t` has `3ᵗ` problems of size `n/2ᵗ`, so the bottom level has `3^(log₂ n) = n^(log₂ 3)` one-digit problems instead of `n²` (the same leaf count as in [[#The master theorem|the master theorem]]). The slides note that this count ignores the work at the higher levels; the master theorem accounts for it and still gives `n^(log₂ 3)`, because the leaves dominate.

The real calls don't split that evenly: the `p · q` call can have `⌈n/2⌉ + 1` digits. That only adds a constant to the size, `T(n) ≤ 3T(⌈n/2⌉ + 1) + O(n)`. Treating `n ≤ 3` as constant work and substituting `m = n − 3` turns `⌈n/2⌉ + 1` into `⌊m/2⌋`, so the master theorem still gives `O(n^(log₂ 3))`. This is a **worst-case upper bound** in the digit-array model. The exact number of one-digit multiplications varies with the input: the Python code makes 5 for `99 × 99`, but far fewer than `n^(log₂ 3)` when one factor has many zeros.

| Algorithm | Recursive calls | Recurrence | Time |
|---|---|---|---|
| Grade school | none | | `O(n²)` |
| RecIntMult | 4 on `n/2` digits | `4T(n/2) + O(n)` | `O(n²)` |
| Karatsuba | 3 on `n/2` digits | `3T(n/2) + O(n)` | `O(n^1.585)` |

> [!tip] Divide and conquer pays off only when it removes work
> Splitting alone changed nothing: RecIntMult does the same `n²` digit products as school, rearranged. The gain came from making **fewer** subproblems (3 instead of 4) for the same split. In the master theorem, lowering `a` lowers `log_b a`, the exponent of the leaves.

For `n = 1000` digits, `n²` is a million one-digit products, while `n^(log₂ 3)` is about 57,000. The gap widens as `n` grows.

---

## 8. Merge sort and the Lecture 2 sorts

This section is added; the practice sheet compares merge sort with selection and insertion sort from [[Lecture 2 - Search and Sort]].

| | Selection sort | Insertion sort | Merge sort |
|---|---|---|---|
| Already sorted | `Θ(n²)` | `Θ(n)` | `Θ(n log n)` |
| Reversed | `Θ(n²)` | `Θ(n²)` | `Θ(n log n)` |
| All elements equal | `Θ(n²)` | `Θ(n)` | `Θ(n log n)` |
| Worst case | `Θ(n²)` | `Θ(n²)` | `Θ(n log n)` |
| Extra memory | `O(1)` | `O(1)` | `O(n)` |
| In place | yes | yes | no |

- **Merge sort** always splits and merges the same way, so it is `Θ(n log n)` whatever the input looks like.
- **Selection sort** always scans the whole unsorted part to find its minimum, so on `n` elements it makes exactly `n(n − 1)/2` comparisons, on any input.
- **Insertion sort** depends on the input. Its inner loop shifts the key left past every larger element before it, so it runs once per **inversion**: a pair of positions `i < j` with `A[i] > A[j]`. A sorted list has no inversions; a reversed list of distinct values has `n(n − 1)/2`. Every key also needs one comparison that stops its loop (unless it reaches the front), so the total number of comparisons is the number of inversions plus at most `n − 1`. With `I` inversions, the time is `Θ(n + I)`: linear whenever `I` is `O(n)`.

On a list of equal elements, insertion sort's test `A[j] > key` is false at once, because equal is not greater. Each key makes one comparison and stays put, so the time is `Θ(n)`.

### In place

A sort is **in place** when it rearranges the list using only `O(1)` extra memory. Selection and insertion sort are in place: they only swap or shift elements inside the list. Merge sort is not: the merge writes its output into a separate list (`result`), so merging `n` elements needs `Θ(n)` extra memory.

### Recognizing a sort from a partly sorted list

If you stop each algorithm partway, it leaves a different pattern:

| Algorithm | What the list looks like partway through |
|---|---|
| Selection sort | A prefix holds the **smallest** elements of the whole list, in final order; the rest is in any order |
| Insertion sort | A prefix is sorted, but it holds only the **first** elements of the input, not the smallest overall; the rest is untouched |
| Merge sort | The list is made of separate **sorted blocks** (halves, quarters, ...) that haven't been merged with each other yet |

For example, from the input `5 1 4 2 8 3`, after two steps selection sort gives `1 2 | 4 5 8 3` (the two smallest values), while insertion sort after placing the first three elements gives `1 4 5 | 2 8 3` (sorted, but 2 and 3 are still missing). Merge sort, after sorting both halves and before the final merge, gives `1 4 5 | 2 3 8`: two sorted blocks, not yet merged.

The patterns can overlap. Merge sort, right after it finishes its first block, has a sorted prefix and an untouched rest, just like insertion sort; one snapshot can't always tell them apart, so look for the clearest pattern.

---

## Cheat sheet

- **Divide and conquer:** divide into smaller instances of the same problem, conquer them recursively (solve small ones directly: the base case), combine their solutions. Extra problems that aren't smaller copies, like merging, count as combine work.
- **Merge sort:** split at `⌈n/2⌉`, sort both halves recursively, merge. Base case: length 1. `Θ(n log n)` on every input; `Θ(n)` extra memory, so **not in place**.
- **Merge:** compare the two fronts, copy the smaller (`<=` takes from the left on ties), then copy what is left. At most `n − 1` comparisons for `n ≥ 1` elements in total; when one list is entirely smaller, exactly as many as that list has elements.
- **Recurrence:** `T(n) = a T(n/b) + f(n)`: `a` calls, each on size `n/b`, plus `f(n)` divide-and-combine work. Merge sort: `2T(n/2) + Θ(n)`. Binary search: `T(n/2) + O(1)`.
- **From code:** the base case gives `T(small) = c₁`; each recursive call adds `T(its size)`; fixed-count loops are constants; numbers that multiply a call's **return value** don't go into the recurrence.
- **Recursion tree:** replace `Θ(n)` with `cn` and sum the work level by level. Merge sort (`n` a power of 2): `lg n` levels of `cn` plus `n` leaves, `Θ(n lg n)`.
- **Master theorem** for `aT(n/b) + O(nᵈ)`: `d > log_b a` gives `O(nᵈ)`; `d = log_b a` gives `O(nᵈ log n)`; `d < log_b a` gives `O(n^(log_b a))`. Needs equal-size subproblems.
- **Integer multiplication (`n`-digit numbers):** grade school `O(n²)`. Split `x = a · 10^(n/2) + b`, `y = c · 10^(n/2) + d`: `xy = ac · 10ⁿ + (ad + bc) · 10^(n/2) + bd`. Four recursive products: `4T(n/2) + O(n) = O(n²)`.
- **Karatsuba:** `ad + bc = (a + b)(c + d) − ac − bd`, so three products: `3T(n/2) + O(n) = O(n^(log₂ 3)) ≈ O(n^1.585)`. `5678 × 1234`: 672, 2652, 6164 − 672 − 2652 = 2840, total 7006652.
- **Sorts compared:** selection `n(n − 1)/2` comparisons always; insertion is inversions plus at most `n − 1` (sorted or all equal `Θ(n)`, reversed `Θ(n²)`); merge sort `Θ(n log n)` always. Partway through, selection leaves the smallest values in front, insertion a sorted prefix of the first elements, merge sort separate sorted blocks.

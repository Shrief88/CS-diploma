---
tags: [cs512, python, sorting, problem-solving]
course: "CS512"
lecture: 2
date: 2026-12-14
---
# Lecture 2: Problem solving

## Practice sheet

### Q1: Sorting a list of 0s and 1s in linear time

> "True or False, and justify your answer: there is an algorithm that sorts `n` numbers `a₁, ..., aₙ`, where each `aᵢ ∈ {0, 1}`, in `O(n)` time."

**True.** Bubble, selection and insertion sort need `O(n²)` in the worst case, but they work for any values. Here every value is 0 or 1, so you don't need to compare elements at all (see [[Lecture 2 - Search and Sort#When the values are special, you can beat quadratic time|counting special values]]):

1. Scan the list once and count how many elements equal 0. Call that count `n₀`.
2. Output `n₀` zeros followed by `n − n₀` ones.

```python
def sort_zeros_ones(A):
    n0 = 0
    for x in A:                 # one pass: n steps
        if x == 0:
            n0 += 1
    return [0] * n0 + [1] * (len(A) - n0)   # writes n values

print(sort_zeros_ones([1, 0, 0, 1, 0, 1, 1]))   # [0, 0, 0, 1, 1, 1, 1]
```

For `[1, 0, 0, 1, 0, 1, 1]`:

| Element | 1 | 0 | 0 | 1 | 0 | 1 | 1 |
|---|---|---|---|---|---|---|---|
| `n0` after it | 0 | 1 | 2 | 2 | 3 | 3 | 3 |

So `n₀ = 3`, and the output is three 0s and `7 − 3 = 4` 1s.

The count takes one pass (`n` steps) and writing the output takes `n` more, so the whole algorithm is `O(n)`. The output is a permutation of the input in non-decreasing order, which is exactly what sorting requires.

### Q2: Median of the 10 smallest and 10 largest numbers

> "True or False, and justify your answer: given `n` numbers `a₁, ..., aₙ`, the median of the smallest ten numbers and the largest ten numbers among them can be computed in `O(n)` time."

**True**, assuming `n ≥ 20` so that the 10 smallest and the 10 largest come from 20 different positions in the input (equal values are fine). The key is that 10 is a constant: it doesn't grow with `n` (see [[Lecture 2 - Search and Sort#A fixed number of steps per element is still linear|fixed work per element]]).

1. **Find the 10 smallest in one pass.** Keep a list of the 10 smallest values seen so far. For each new number, compare it with the largest value in that list, and if it is smaller, replace that value. Each element costs at most about 10 comparisons, a constant, so the pass is `O(10n) = O(n)`.
2. **Find the 10 largest the same way**, in another `O(n)` pass, keeping the 10 largest seen so far and replacing the smallest of them.
3. **Take the median of these 20 numbers.** Sorting 20 numbers, even with insertion sort, costs a fixed amount of work that doesn't depend on `n`: `O(1)`. With 20 (an even count), the median is the average of the 10th and 11th values in sorted order.

The total is `O(n) + O(n) + O(1) = O(n)`.

```python
def smallest_k(A, k):                      # k >= 1
    best = []                              # the k smallest seen so far
    for x in A:
        if len(best) < k:
            best.append(x)
        elif x < max(best):                # max of k values: O(k) = O(1)
            best.remove(max(best))
            best.append(x)
    return best

def largest_k(A, k):                       # k >= 1
    best = []                              # the k largest seen so far
    for x in A:
        if len(best) < k:
            best.append(x)
        elif x > min(best):                # min of k values: O(k) = O(1)
            best.remove(min(best))
            best.append(x)
    return best

def median_of_extremes(A):
    assert len(A) >= 20
    twenty = sorted(smallest_k(A, 10) + largest_k(A, 10))   # 20 values: O(1)
    return twenty[9] / 2 + twenty[10] / 2   # average of the 10th and 11th

A = list(range(1, 101))         # 1, 2, ..., 100
print(median_of_extremes(A))    # 50.5
```

For `A = [1, 2, ..., 100]`, the 10 smallest are 1 to 10 and the 10 largest are 91 to 100. In sorted order, the 10th value is 10 and the 11th is 91, so the median is `(10 + 91) / 2 = 50.5`.

> [!warning] Don't sort the whole list
> Sorting all `n` numbers first with bubble, selection or insertion sort costs `O(n²)`, which breaks the `O(n)` bound. Only the 20 extreme values need sorting, and that part is constant.

Two linear scans plus a constant amount of work for the 20 values: the median of the extremes takes `O(n)` time.

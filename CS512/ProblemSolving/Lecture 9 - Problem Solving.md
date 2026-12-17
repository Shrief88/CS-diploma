---
tags: [cs512, python, divide-and-conquer, problem-solving]
course: "CS512"
lecture: 9
date: 2026-12-16
---
# Lecture 9: Problem solving

## Practice sheet

The four questions come from three sheets and are numbered Q1 to Q4 here: insertion sort against merge sort on special inputs, in-place sorts and partly sorted snapshots, comparison counts on an organ-pipe array, and a recurrence for a recursive function. The comparisons with selection and insertion sort use [[Lecture 9 - Divide and Conquer#8. Merge sort and the Lecture 2 sorts|merge sort and the Lecture 2 sorts]].

### Q1: Insertion sort vs merge sort on special inputs

> Consider insertion sort and merge sort. For each algorithm, what is the worst-case asymptotic upper bound on the running time if you know additionally that (a) the input is already sorted, (b) the input is reversely sorted, (c) the input is a list containing `n` copies of the same number? Justify each answer in one sentence.

**Merge sort** runs in `Θ(n log n)` on every input: it splits the list in half and merges at every level no matter what the values are, and each level of merging still copies all `n` elements (see [[Lecture 9 - Divide and Conquer#3. Solving the recurrence with a recursion tree|the recursion tree]]). So it is `O(n log n)` in all three cases.

**Insertion sort** depends on how far each key has to move:

| Input | Insertion sort | Merge sort | Why insertion sort takes that long |
|---|---|---|---|
| (a) Already sorted | `O(n)` | `O(n log n)` | Each key is compared once with its left neighbor, which is not larger, so the inner loop body never runs: `n − 1` comparisons. |
| (b) Reversed | `O(n²)` | `O(n log n)` | With distinct values, each key is smaller than everything before it, so it shifts past the whole sorted part: `1 + 2 + ... + (n − 1) = n(n − 1)/2` shifts. |
| (c) `n` copies of one number | `O(n)` | `O(n log n)` | The test `A[j] > key` is false for equal elements, so again each key makes one comparison and doesn't move. |

So insertion sort beats merge sort on sorted and all-equal inputs, and loses on reversed input.

> [!warning] Case (c) relies on the strict `>`
> The inner loop shifts only elements that are **strictly** greater than the key. An insertion sort written with `A[j] >= key` would shift every equal element and take `Θ(n²)` on case (c).

### Q2: In-place sorts and which sort produced each snapshot

> (a) Which of the following are in-place sorts: selection sort, insertion sort, merge sort?

**Selection sort and insertion sort.** Both rearrange the list using only `O(1)` extra memory (a swap, or a saved `key` and an index). Merge sort is not in place: its merge step writes into a separate output list, which needs `Θ(n)` extra memory.

> (b) Each line below is the array partway through one of selection sort, merge sort and insertion sort. State the sort algorithm for each.

```text
01 02 04 64 12 08 35 09 51 07 77 33 44 19 25 85 98 13 27 56
12 25 51 64 77 01 07 08 09 35 04 19 33 44 02 85 98 13 27 56
12 25 51 64 77 08 35 09 01 07 04 33 44 19 02 85 98 13 27 56
```

Use the patterns from [[Lecture 9 - Divide and Conquer#Recognizing a sort from a partly sorted list|recognizing a sort from a partly sorted list]]:

| Line | Algorithm | Reason |
|---|---|---|
| 1 | **Selection sort** | The first three elements, `01 02 04`, are the three smallest values of the whole array, in order. |
| 2 | **Merge sort** | The 20 elements split into halves of 10 and then quarters of 5. The first two quarters, `12 25 51 64 77` and `01 07 08 09 35`, are each sorted but not merged with each other, and the rest is not sorted yet. |
| 3 | **Insertion sort** | The first five elements, `12 25 51 64 77`, are sorted, but they are not the smallest values (01 and 02 are still further right). |

These labels follow the sheet's answer key, which reads each line by its clearest pattern. Line 3 alone could also be merge sort right after it finishes its first block of five, since that also leaves a sorted prefix and an untouched rest; see [[Lecture 9 - Divide and Conquer#Recognizing a sort from a partly sorted list|the note]].

### Q3: Comparisons on an organ-pipe array

> An organ-pipe array contains two copies of the integers 1 through `n`, first in ascending order, then in descending order. For `n = 8`: `1 2 3 4 5 6 7 8 8 7 6 5 4 3 2 1`. The array has length `2n`. How many compares does (a) selection sort, (b) insertion sort, (c) merge sort make, as a function of `n`? For merge sort, assume `n` is a power of 2.

Let `m = 2n` be the array length.

**(a) Selection sort: about `2n²`.** Selection sort makes `m(m − 1)/2` comparisons on **any** array of length `m`, because each step scans the whole unsorted part. With `m = 2n` that is `2n(2n − 1)/2 = 2n² − n`, which is about `2n²`.

**(b) Insertion sort: about `n²`.** Its comparisons are the number of **inversions** (pairs out of order) plus at most one stopping comparison per key. Count the inversions:

- The left half `1 2 ... n` is ascending, so it has no inversions.
- A value `i` in the right half comes after the `n − i` larger values `i + 1, ..., n` in the left half, and after the same `n − i` larger values earlier in the right half (which is descending). That is `2(n − i)` inversions.
- Summing over `i = 1, ..., n`: `0 + 2 + 4 + ... + 2(n − 1) = n(n − 1)`.

Each of the `2n − 1` keys (every element after the first) also makes one comparison that stops its loop, because the first element, 1, is never larger than a key, so no key runs off the front. In total: `n(n − 1) + (2n − 1) = n² + n − 1`, which is about `n²`.

**(c) Merge sort: about `n log₂ n`.** For two lists of equal length, a merge makes the fewest comparisons when every element of one list is smaller than every element of the other: it compares only until the list with the smaller values runs out, which is half of the elements.

- Sorting the left half (sorted, length `n`) takes `½ n log₂ n` comparisons. In a sorted list, every element of a left sublist is smaller than every element of the right sublist, so each merge stops after the left sublist runs out: `log₂ n` levels of merges, `n/2` comparisons per level.
- Sorting the right half (reversed, length `n`) also takes `½ n log₂ n`. In a reversed list it is the other way round: every element of the right sublist is smaller than every element of the left, so each merge stops after the right sublist runs out, again half of the elements.
- The final merge of `1 2 ... n` with `1 2 ... n` interleaves the two lists, so it makes the full `2n − 1` comparisons.

In total: `n log₂ n + 2n − 1`, which is about `n log₂ n`.

For `n = 8` (length 16), running the three sorts of the lecture and counting comparisons confirms the exact formulas:

| Sort | Formula | `n = 8` |
|---|---|---|
| Selection | `2n² − n` | 120 |
| Insertion | `n² + n − 1` | 71 |
| Merge | `n log₂ n + 2n − 1` | 39 |

### Q4: A recurrence for `boo(n)`

> Give a base case and a recurrence for the runtime of the following function. Feel free to use `c1`, `c2` in your recurrence. You do not need to solve it.

```c
int boo(int n) {
    if (n < 2)
        return n + 5;
    else {
        for (int i = 0; i < 1000; i++) {
            print i
        }
        return n * boo(n / 2) + 4 * boo(n / 3);
    }
}
```

Follow the steps from [[Lecture 9 - Divide and Conquer#Writing a recurrence from code|writing a recurrence from code]]:

1. **Base case:** when `n < 2`, the function returns `n + 5` without recursing. That is a constant amount of work.
2. **Recursive calls:** the `else` branch makes exactly **two** calls, one on `n / 2` and one on `n / 3`.
3. **The rest:** the loop always runs 1000 times, whatever `n` is, so it is a constant. The multiplication by `n`, the multiplication by 4 and the addition are a few more constant-time operations.

```text
T(n) = c₁                          if n < 2
T(n) = T(⌊n/2⌋) + T(⌊n/3⌋) + c₂    if n ≥ 2
```

The `n *` and `4 *` multiply the **values** that the calls return, so they don't appear as coefficients: the answer is not `n T(n/2) + 4T(n/3)`. The `1000` doesn't appear either, because a fixed number of iterations is folded into the constant `c₂`.

(`int` division rounds down, so the sizes are `⌊n/2⌋` and `⌊n/3⌋`.)

The question doesn't ask you to solve it, and the master theorem can't, since the two calls have different sizes. You can still bound it. Every call does constant work besides its own calls, so the time is proportional to the number of calls. Both calls are on at most `n/2`, so the call tree is no bigger than the one for `T(n) = 2T(n/2) + c₂`, which halves twice per call and has at most about `2n − 1` calls, like merge sort's: `O(n)`. Following only the halving calls gives a chain of about `log₂ n` nested calls: `Ω(log n)`.

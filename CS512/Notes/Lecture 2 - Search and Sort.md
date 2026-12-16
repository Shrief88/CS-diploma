---
tags: [cs512, python, linear-search, binary-search, bubble-sort, selection-sort, insertion-sort]
course: "CS512"
lecture: 2
date: 2026-12-14
source: "Lecture 2 Search and Sort.pdf"
---
# Lecture 2: Search and Sort

> [!summary] One-line version
> **Linear search** checks elements one by one and works on any list in `O(n)`; **binary search** halves the search range at every step and needs only `O(log n)`, but **only on sorted data**. The three simple sorts (bubble, selection, insertion) all take `O(n²)` time in the worst case with `O(1)` extra space; bubble and insertion sort finish in `O(n)` on an already-sorted list, while selection sort always does about `n²/2` comparisons.

Previous: [[Lecture 1 - Introduction]] · Next: [[Lecture 3 - Greedy Algorithms]] · Problem solving: [[Lecture 2 - Problem Solving]]

> [!info] Where the material comes from
> The sections follow the slides, with the practice sheet's questions 1 and 2 worked on [[Lecture 2 - Problem Solving]]. The slides show binary search and insertion sort mostly as animations, so their pseudocode, Python code, traces and complexity are added here, along with Python versions of the other algorithms; additions and slide fixes are marked in place.

---

## 1. What searching is

**Searching** is finding a specific element, called the **key**, in a collection of data such as an array or a list. The searching algorithm decides *how* you look for it.

For example, given `A = [10, 25, 30, 45, 50, 65]` and `key = 45`, how do you find the position of 45? (It is at index 3, counting from 0 as Python does.)

There are two fundamental searching algorithms:

| | Linear search | Binary search |
|---|---|---|
| Data | Sorted **or** unsorted | **Must be sorted** |
| How it works | Checks the elements one by one until it finds the key or the list ends | Repeatedly halves the part of the list that could still hold the key |
| Worst case | `O(n)` checks | `O(log n)` checks |

Here and below, **n** is the number of elements in the list. `O(n)` means "grows at most linearly with `n`" and `O(log n)` means "grows like the base-2 logarithm of `n`"; [[Lecture 1 - Introduction]] introduced this idea as order of growth, and a later lecture defines the notation formally.

---

## 2. Linear search

### The idea

Start at the first element and compare it with the key. If they are equal, return the position. Otherwise move to the next element. If you check every element without finding the key, return **NOT FOUND**.

```text
LinearSearch(A, key)
    for i from 0 to n − 1:
        if A[i] = key:
            return i
    return NOT FOUND
```

In Python (our code; the slides only list the steps), returning `-1` for NOT FOUND:

```python
def linear_search(A, key):
    for i in range(len(A)):
        if A[i] == key:
            return i
    return -1

print(linear_search([12, 25, 8, 40, 15], 40))   # 3
print(linear_search([12, 25, 8, 40, 15], 7))    # -1
```

This is the same algorithm as the `linearSearch` in [[Lecture 1 - Introduction]], except that it returns the position instead of `True` or `False`.

### Worked example

Search for `key = 40` in `A = [12, 25, 8, 40, 15]`:

| Step | `i` | `A[i]` | `A[i] == 40`? |
|---|---|---|---|
| 1 | 0 | 12 | no, move on |
| 2 | 1 | 25 | no, move on |
| 3 | 2 | 8 | no, move on |
| 4 | 3 | 40 | **yes**, return 3 |

It took 4 comparisons.

```python
A = [3, 6, 7, 10, 4, 12, 9, 5, 8]
linear_search(A, 5)
```

> [!question]- Trace it: how many comparisons does `linear_search` make to find 5, and what does it return?
> 8 comparisons (3, 6, 7, 10, 4, 12, 9, then 5), and it returns index 7. The list isn't sorted, which doesn't matter for linear search.

### How long it takes

- **Best case:** the key is the first element, 1 comparison: `O(1)`.
- **Worst case:** the key's first occurrence is the last element, or the key is not in the list: `n` comparisons, `O(n)`.
- **Average case:** if the key is equally likely to be anywhere, about `n/2` comparisons, which is still `O(n)`.

Linear search uses no extra space beyond a loop variable: `O(1)` space.

---

## 3. Binary search

### Why it needs sorted data

Linear search on a list of a million elements may need a million comparisons. If the list is **sorted**, you can do much better: compare the key with the **middle** element.

- If they are equal, you are done.
- If the key is **larger**, it can only be in the right half, because everything on the left is at most the middle element.
- If the key is **smaller**, it can only be in the left half, because everything on the right is at least the middle element.

Each look at the middle throws away half of the remaining elements. That reasoning only works because the list is in order; on an unsorted list, the key could be on either side of the middle. For example, in `[5, 1, 4, 2, 3]` the middle element is 4, and 1 is smaller, yet 1 sits on the left only by luck; nothing guarantees it.

### The algorithm

Keep two indices, `low` and `high`, that mark the part of the list that could still hold the key. This pseudocode and the Python below are ours; the slides show binary search only as an animation.

```text
BinarySearch(A, key)
    low ← 0
    high ← n − 1
    while low ≤ high:
        mid ← ⌊(low + high) / 2⌋
        if A[mid] = key:
            return mid
        else if A[mid] < key:
            low ← mid + 1          // key is in the right half
        else:
            high ← mid − 1         // key is in the left half
    return NOT FOUND
```

```python
def binary_search(A, key):
    low, high = 0, len(A) - 1
    while low <= high:
        mid = (low + high) // 2
        if A[mid] == key:
            return mid
        elif A[mid] < key:
            low = mid + 1
        else:
            high = mid - 1
    return -1

A = [3, 4, 5, 7, 8, 9, 10, 12, 15, 19, 20, 21, 22, 24, 25]
print(binary_search(A, 22))   # 12
print(binary_search(A, 6))    # -1
```

Two details matter here. After checking `A[mid]`, the new range starts at `mid + 1` or ends at `mid − 1`, because `A[mid]` is already ruled out; keeping `mid` in the range (`low = mid`) can make the loop repeat the same `mid` forever. And the loop runs while `low <= high`, not `low < high`: when `low == high`, one element is still left to check. When `low` passes `high`, the range is empty and the key is not in the list.

Below, a **probe** means one loop iteration: one look at `A[mid]`. (The code may compare `A[mid]` with the key twice in one probe, with `==` and then `<`.)

### Worked example

Search for `key = 22` in the slides' sorted list of 15 elements:

```text
index:  0  1  2  3  4  5  6   7   8   9  10  11  12  13  14
A:      3  4  5  7  8  9  10  12  15  19  20  21  22  24  25
```

| Step | `low` | `high` | `mid` | `A[mid]` | Decision |
|---|---|---|---|---|---|
| 1 | 0 | 14 | 7 | 12 | 12 < 22, so `low = 8` |
| 2 | 8 | 14 | 11 | 21 | 21 < 22, so `low = 12` |
| 3 | 12 | 14 | 13 | 24 | 24 > 22, so `high = 12` |
| 4 | 12 | 12 | 12 | 22 | **found**, return 12 |

Four probes for 15 elements. Linear search would have needed 13 comparisons.

```python
A = [10, 25, 30, 45, 50, 65]
binary_search(A, 45)
```

> [!question]- Trace it: which values of `mid` does `binary_search` visit, and how many probes does it make?
> `mid = 2` (30 < 45, so `low = 3`), then `mid = 4` (50 > 45, so `high = 3`), then `mid = 3` (45, found). Three probes, returning index 3.

### How long it takes

Every step halves the range: `n`, then `n/2`, `n/4`, ..., down to 1. The number of halvings until one element is left is about `log₂ n`, so for `n ≥ 1` binary search makes at most `⌊log₂ n⌋ + 1` probes.

- **Best case:** the key is the first middle element, 1 probe: `O(1)`.
- **Worst case:** `⌊log₂ n⌋ + 1` probes: `O(log n)`.
- **Space:** `O(1)` for this loop version.

| `n` | Linear search, worst-case comparisons | Binary search, worst-case probes |
|---|---|---|
| 15 | 15 | 4 |
| 1,000 | 1,000 | 10 |
| 1,000,000 | 1,000,000 | 20 |

Doubling the list adds only **one** probe to binary search, because one probe halves it back. A million elements need 20 probes; a billion need 30.

> [!warning] Binary search on unsorted data gives wrong answers
> Binary search doesn't check that the list is sorted. On an unsorted list it can quietly discard the half that holds the key. For example, `binary_search([5, 1, 4, 2, 3], 1)` first looks at `mid = 2` (4), decides 1 must be on the left, then checks index 0 (5) and gives up with `-1`, even though 1 is at index 1. Sort first, or use linear search.

---

## 4. Linear vs binary search

The slides compare the two searches on this sorted list of 17 elements:

```text
index:  0  1  2  3  4   5   6   7   8   9  10  11  12  13  14  15  16
A:      1  3  5  7  11  13  17  19  23  29  31  37  41  43  47  53  59
```

Counting one step per element looked at (with `mid = ⌊(low + high) / 2⌋` as in our code):

| Slides' example (labeled for binary search) | Key | Binary search probes | Linear (sequential) search comparisons |
|---|---|---|---|
| "Best case" | 23 | 1 (23 is the first `mid`, index 8) | 9 |
| "Average case" | 37 | 4 (`mid` = 8, 12, 10, 11) | 12 |
| "Worst case" | 1 | 4 (`mid` = 8, 3, 1, 0) | 1 |
| A true worst case for our code | 59 | 5 (`mid` = 8, 12, 14, 15, 16) | 17 |

The labels on these slides describe binary search, and the slides' "average" (key 37) and "worst" (key 1) rows are examples rather than exact average or worst cases. With our `mid` formula, 1 and 37 both take 4 probes, while 59 (or a missing key larger than 59) takes the full `⌊log₂ 17⌋ + 1 = 5`. Notice the key 1: it is at the very front, which is linear search's best case, so linear search wins there. On average, and especially for large lists, binary search wins by a wide margin.

So which should you choose? It depends on whether the data is sorted and how often you search:

- **Already sorted data:** use binary search.
- **Unsorted data, few searches:** use linear search. Sorting first costs more than a linear scan (the sorts below are `O(n²)`).
- **Unsorted data, many searches:** compare the worst-case totals. `q` linear searches cost up to `q · n`; sorting once and then doing `q` binary searches costs about `S(n) + q · log₂ n`, where `S(n)` is the cost of sorting. Sort first when `q` is large enough to pay back `S(n)`. With an `O(n²)` sort that means on the order of `n` searches; with a faster `n log n` sort (later in the course), about `log n` searches are enough.

---

## 5. The sorting problem

Binary search only works on sorted data, so how do you sort a list in the first place?

- **Input:** an array `A[1 ... n]` of numbers.
- **Output:** a **permutation** (rearrangement) `B[1 ... n]` of `A` such that `B[1] ≤ B[2] ≤ ... ≤ B[n]`.

For example, `A = [7, 2, 5, 5, 9.6]` becomes `B = [2, 5, 5, 7, 9.6]`. "Permutation" means the output has exactly the same elements, duplicates included: both 5s are still there.

> [!note] Indexing
> The slides number arrays from 1 in this definition (`A[1 ... n]`) but from 0 in their code. These notes use Python's 0-based indices in code and traces.

The next three sections cover three simple sorting algorithms. All three sort **in place**: they rearrange the list itself and use only `O(1)` extra memory.

---

## 6. Bubble sort

### The idea

Walk through the list comparing each pair of neighbors. Whenever a pair is in the wrong order (`list[i] > list[i+1]`), swap it. One full walk is a **pass**. After the first pass, the largest element has "bubbled" all the way to the end, because every swap carries it one step right. Repeat passes until a whole pass makes **no swaps**: then the list is sorted.

```text
repeat until no more swaps
    for i from 0 to n − 2
        if list[i] > list[i+1]
            swap(list[i], list[i+1])
        end if
    end for
```

### The slides' code

```python
def bubble_sort(L):
    swap = False
    while not swap:
        swap = True
        print(L)
        for j in range(1, len(L)):
            if L[j-1] > L[j]:
                swap = False
                temp = L[j]
                L[j] = L[j-1]
                L[j-1] = temp

bubble_sort([6, 5, 3, 1, 8, 7, 2, 4])
```

> [!note] The flag `swap` means "no swap happened"
> The name is the opposite of what the variable stores. Each pass starts with `swap = True` ("assume sorted") and sets it to `False` when it swaps. The `while not swap` loop therefore runs another pass whenever the last pass swapped something, and stops after a pass with no swaps. The code is correct; the name is just misleading. The `print(L)` shows the list at the start of each pass.

### Trace

Sorting `[6, 5, 3, 1, 8, 7, 2, 4]` (the slides' animation). In pass 1, 6 is swapped past 5, 3 and 1, then stops because 6 < 8; 8 is then swapped past 7, 2 and 4 to the end. Each row is the list at the **end** of a pass:

| Pass | List after the pass | Swaps in the pass? |
|---|---|---|
| 1 | `[5, 3, 1, 6, 7, 2, 4, 8]` | yes (8 has bubbled to the end) |
| 2 | `[3, 1, 5, 6, 2, 4, 7, 8]` | yes |
| 3 | `[1, 3, 5, 2, 4, 6, 7, 8]` | yes |
| 4 | `[1, 3, 2, 4, 5, 6, 7, 8]` | yes |
| 5 | `[1, 2, 3, 4, 5, 6, 7, 8]` | yes |
| 6 | `[1, 2, 3, 4, 5, 6, 7, 8]` | no, so stop |

The list was sorted after pass 5, but the algorithm only knows that after pass 6 finds nothing to swap. The slides' code prints 6 lines: the original list and the list at the start of each later pass.

```python
bubble_sort([3, 1, 2])
```

> [!question]- Trace it: what does the slides' `bubble_sort` print for `[3, 1, 2]`?
> Two lines: `[3, 1, 2]`, then `[1, 2, 3]`. Pass 1 swaps 3 with 1, then 3 with 2, giving `[1, 2, 3]`. Pass 2 prints `[1, 2, 3]`, finds no swaps, and the loop stops.

### Complexity

After pass `k`, the last `k` elements are in their final places, so a careful version compares `n − 1` pairs in the first pass, `n − 2` in the second, and so on. The total number of comparisons is:

`(n − 1) + (n − 2) + ... + 2 + 1 = n(n − 1) / 2`

- **Worst case** (for example, a reversed list): `n(n − 1)/2` comparisons and as many swaps, so `O(n²)`.
- **Best case** (already sorted): the first pass makes `n − 1` comparisons and no swaps, and the algorithm stops: `O(n)`. This needs the "no swaps" check; without it, bubble sort would always do every pass.
- **Space:** `O(1)` extra for the sort itself, only the `temp` variable used for swapping. (The slides' `print(L)` builds a printable copy of the list each pass, but that is for display, not part of sorting.)

The slides' code doesn't shrink the passes: it compares all `n − 1` pairs in every pass, even the ones at the end that are already in place. On a reversed list of `n` different values it makes `n − 1` passes that swap plus one final clean pass, `n(n − 1)` comparisons in total, twice the careful count. That is still `O(n²)` in the worst case and `O(n)` in the best case. You can skip the finished tail with `range(1, len(L) - k)`, where `k` is the number of passes already finished; this halves the comparisons but doesn't change the order of growth.

### Bubble sort and a presidential candidate

In 2007, Google's CEO Eric Schmidt asked presidential candidate Barack Obama, as a joke, "What is the most efficient way to sort a million 32-bit integers?" Obama answered: "I think the bubble sort would be the wrong way to go." He was right: for a million elements, `n²/2` is about 5 × 10^11 comparisons. Faster sorting algorithms, such as merge sort later in this course, need about `n log₂ n`, around 2 × 10^7.

---

## 7. Selection sort

### The idea

Bubble sort moves an element toward its place one neighbor swap at a time. Selection sort instead picks the element that belongs at the next position and puts it there with a single swap.

Split the list into a **sorted** part on the left (empty at first) and an **unsorted** part on the right.

1. Find the minimum element of the whole list and swap it with the element at index 0.
2. In the remaining sublist (from index 1 on), find the minimum and swap it with the element at index 1.
3. Continue, each time growing the sorted part by one, until the unsorted part has one element left.

```text
SelectionSort(A)
    for i from 0 to n − 2:
        find the index m of the minimum of A[i ... n − 1]
        swap(A[i], A[m])
```

In Python (our code; the slides give the steps above):

```python
def selection_sort(L):
    n = len(L)
    for i in range(n - 1):
        min_index = i
        for j in range(i + 1, n):          # find the minimum of L[i:]
            if L[j] < L[min_index]:
                min_index = j
        L[i], L[min_index] = L[min_index], L[i]
    return L

print(selection_sort([5, 2, 4, 6, 1, 3]))   # [1, 2, 3, 4, 5, 6]
```

### Trace

Sorting `[5, 2, 4, 6, 1, 3]` (the slides' animation). The `|` marks the end of the sorted part:

| `i` | Minimum of `L[i:]` | Swap | List after the step |
|---|---|---|---|
| 0 | 1 (index 4) | `L[0]` ↔ `L[4]` | `[1 \| 2, 4, 6, 5, 3]` |
| 1 | 2 (index 1) | none needed (already in place) | `[1, 2 \| 4, 6, 5, 3]` |
| 2 | 3 (index 5) | `L[2]` ↔ `L[5]` | `[1, 2, 3 \| 6, 5, 4]` |
| 3 | 4 (index 5) | `L[3]` ↔ `L[5]` | `[1, 2, 3, 4 \| 5, 6]` |
| 4 | 5 (index 4) | none needed | `[1, 2, 3, 4, 5 \| 6]` |

After `n − 1 = 5` steps the last element is automatically the largest, so the list is sorted.

```python
selection_sort([4, 1, 3, 2])
```

> [!question]- Trace it: what is the list after the first two steps (`i = 0` and `i = 1`) of `selection_sort([4, 1, 3, 2])`?
> `i = 0`: the minimum is 1 (index 1), swap with index 0: `[1, 4, 3, 2]`. `i = 1`: the minimum of `[4, 3, 2]` is 2 (index 3), swap with index 1: `[1, 2, 3, 4]`.

### Complexity

Finding the minimum of the unsorted part always scans all of it, whatever the values are. So selection sort makes `(n − 1) + (n − 2) + ... + 1 = n(n − 1)/2` comparisons on **every** input, even a sorted one.

| Case | Time |
|---|---|
| Worst case | `O(n²)` |
| Best case | `Ω(n²)`: still about `n²/2` comparisons |
| Average case | `Θ(n²)` |
| Space | `O(1)` |

It does make at most `n − 1` swaps, fewer than bubble sort, which helps when moving elements is expensive.

> [!note] O, Ω and Θ on the slides
> The slides label the worst case with Big-O, the best case with Big-Omega (Ω) and the average with Big-Theta (Θ). For now, read all three as "grows like `n²`". Strictly, O, Ω and Θ are upper, lower and tight bounds, and each can describe any case; the Complexity lecture defines them properly.

---

## 8. Insertion sort

The slides show insertion sort only as an animation (and a dance video); the algorithm, code, trace and complexity below are added.

### The idea

This is how most people sort a hand of playing cards. Keep a **sorted** part on the left, starting with just the first element. Take the next element (the **key**), and shift every larger element of the sorted part one place right until you find where the key belongs; then put it there. Repeat for each element.

```text
InsertionSort(A)
    for i from 1 to n − 1:
        key ← A[i]
        j ← i − 1
        while j ≥ 0 and A[j] > key:
            A[j + 1] ← A[j]        // shift the larger element right
            j ← j − 1
        A[j + 1] ← key
```

```python
def insertion_sort(L):
    for i in range(1, len(L)):
        key = L[i]
        j = i - 1
        while j >= 0 and L[j] > key:
            L[j + 1] = L[j]          # shift right
            j -= 1
        L[j + 1] = key
    return L

print(insertion_sort([6, 5, 3, 1, 8, 7, 2, 4]))   # [1, 2, 3, 4, 5, 6, 7, 8]
```

The order of the two tests in the `while` matters. When the key is smaller than everything in the sorted part, `j` reaches `-1`. In Python, `L[-1]` is not an error: it reads the **last** element, so `L[j] > key` would compare with the wrong value. Writing `j >= 0` first makes `and` stop before `L[-1]` is ever read.

### Trace

Sorting `[6, 5, 3, 1, 8, 7, 2, 4]` (the slides' animation). The `|` marks the end of the sorted part:

| `i` | `key` | Elements shifted right | List after inserting `key` |
|---|---|---|---|
| 1 | 5 | 6 | `[5, 6 \| 3, 1, 8, 7, 2, 4]` |
| 2 | 3 | 6, 5 | `[3, 5, 6 \| 1, 8, 7, 2, 4]` |
| 3 | 1 | 6, 5, 3 | `[1, 3, 5, 6 \| 8, 7, 2, 4]` |
| 4 | 8 | none | `[1, 3, 5, 6, 8 \| 7, 2, 4]` |
| 5 | 7 | 8 | `[1, 3, 5, 6, 7, 8 \| 2, 4]` |
| 6 | 2 | 8, 7, 6, 5, 3 | `[1, 2, 3, 5, 6, 7, 8 \| 4]` |
| 7 | 4 | 8, 7, 6, 5 | `[1, 2, 3, 4, 5, 6, 7, 8]` |

### Complexity

- **Best case** (already sorted): each key is compared once with its left neighbor, which is not larger, and nothing shifts: `n − 1` comparisons, `O(n)`.
- **Worst case** (reversed): each key shifts past the whole sorted part, `1 + 2 + ... + (n − 1) = n(n − 1)/2` shifts: `O(n²)`.
- **Average case:** for a random order of different values, each key shifts past about half of the sorted part, about `n(n − 1)/4` shifts in total: still `O(n²)`.
- **Space:** `O(1)`, only `key` and `j`.

> [!tip] Insertion sort loves nearly sorted lists
> Each shift fixes exactly one pair of elements that are out of order, so the work is about `n` plus the number of out-of-order pairs. On a list that is almost sorted, there are few such pairs and insertion sort is close to linear, which is why it is often used to finish off nearly sorted data.

---

## 9. Comparing the three sorts

| | Bubble sort | Selection sort | Insertion sort |
|---|---|---|---|
| Idea | Swap neighbors that are out of order; repeat passes | Select the minimum of the unsorted part; put it next | Insert the next element into the sorted part |
| Best case | `O(n)` (sorted, with the no-swap check) | `O(n²)` | `O(n)` (sorted) |
| Worst case | `O(n²)` | `O(n²)` | `O(n²)` |
| Average case | `O(n²)` | `O(n²)` | `O(n²)` |
| Extra space | `O(1)` | `O(1)` | `O(1)` |
| Swaps in the worst case | about `n²/2` | at most `n − 1` | about `n²/2` shifts |

### When the values are special, you can beat quadratic time

These three algorithms only compare elements and move them, so they work for any values. If you know more about the values, you can sometimes sort much faster. Suppose every element is either 0 or 1. You don't need to compare elements at all: **count** the 0s in one pass, then write that many 0s followed by the right number of 1s. That is two passes over the list, `O(n)` time.

```python
def sort_zeros_ones(A):
    zeros = A.count(0)                 # one pass to count
    return [0] * zeros + [1] * (len(A) - zeros)

print(sort_zeros_ones([1, 0, 1, 1, 0, 0, 1]))   # [0, 0, 0, 1, 1, 1, 1]
```

The same counting idea works whenever the values come from a small fixed set.

### A fixed number of steps per element is still linear

Order of growth ignores constants. If an algorithm does a **fixed** amount of work for each element, like comparing it with 10 saved values, the total is about `10n` steps, which is still `O(n)`. Only work that grows with `n` changes the order of growth. Sorting 20 numbers is a constant amount of work too: the size, 20, doesn't depend on `n`, so it costs `O(1)`.

> [!warning] Constant means "doesn't grow with n", not "small"
> `O(1)` describes work that stays the same however large the input gets. Sorting 20 fixed numbers is `O(1)`; sorting all `n` numbers with insertion sort is `O(n²)`, even if `n` happens to be 20 in one particular run.

---

## Cheat sheet

- **Linear search:** check elements left to right. Works on any list. Best `O(1)`, worst and average `O(n)`, space `O(1)`.
- **Binary search:** sorted data only. `mid = ⌊(low + high)/2⌋`; if `A[mid] < key` then `low = mid + 1`, if greater then `high = mid − 1`; loop while `low <= high`. Best `O(1)`, worst `⌊log₂ n⌋ + 1` probes for `n ≥ 1`, `O(log n)`.
- **Choosing a search:** few searches on unsorted data, linear; enough searches to pay for the sort (`q · n` against `S(n) + q · log n`), sort once then binary search.
- **Sorting:** output a permutation of the input in non-decreasing order (duplicates kept).
- **Bubble sort:** swap out-of-order neighbors; stop after a pass with no swaps. `n(n − 1)/2` comparisons in the worst case if each pass skips the finished tail (the slides' code makes `n(n − 1)`). Best `O(n)` (sorted), worst `O(n²)`, extra space `O(1)` for the sort (not counting the slides' `print`). In the slides' code, `swap = True` means "no swap happened yet".
- **Selection sort:** swap the minimum of the unsorted part into place. Always `n(n − 1)/2` comparisons, so best `Ω(n²)`, average `Θ(n²)`, worst `O(n²)`; at most `n − 1` swaps; space `O(1)`.
- **Insertion sort:** shift larger elements right and insert the key. Best `O(n)` (sorted), worst `O(n²)` (reversed), space `O(1)`; fast on nearly sorted data.
- **Special values:** a list of only 0s and 1s sorts in `O(n)` by counting the 0s.
- **Constants:** a fixed amount of work per element is `O(n)`; work on a fixed number of items (such as 20) is `O(1)`.

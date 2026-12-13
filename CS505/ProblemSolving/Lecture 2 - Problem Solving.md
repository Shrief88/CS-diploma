---
tags: [cs505, cpp, arrays, problem-solving]
course: "CS505"
lecture: 2
date: 2026-12-10
---
# Lecture 2: Problem solving

## Practice sheet

### Q6: Find the row with the greatest sum

> "Write `int bestRow(const int a[][3], int rows)` to return the index of the row with the greatest sum. On ties, return the first such index. Return -1 when there are no rows. Trace the row sums and return value for `{{-2, 4, 1}, {5, -4, 2}, {0, 1, 1}}`."

This is the find-the-maximum algorithm from [[Lecture 2 - Elementary Data Structures]], run on row sums and tracking the index instead of the value.

```cpp
#include <iostream>

int bestRow(const int a[][3], int rows) {
    int best = -1;          // -1 means "no row yet"
    long long bestSum = 0;
    for (int i = 0; i < rows; ++i) {
        long long sum = static_cast<long long>(a[i][0]) + a[i][1] + a[i][2];
        if (best == -1 || sum > bestSum) {
            best = i;
            bestSum = sum;
        }
    }
    return best;
}

int main() {
    int a[3][3] = {{-2, 4, 1}, {5, -4, 2}, {0, 1, 1}};
    std::cout << bestRow(a, 3);  // 0
}
```

- The parameter states the column count (`[][3]`), because the function must compute where each row starts; the row count comes in `rows`.
- `bestSum` starts at 0 only as a placeholder: the `best == -1` test accepts the first row whatever its sum and replaces it. Checking `sum > bestSum` without that first-row test would fail when every row sum is negative, because no sum beats 0 and the function would return -1. That is the same trap as starting a maximum at 0.
- With `rows == 0` the loop never runs, so the function returns -1.
- The strict `>` keeps the first row on a tie.
- The sum is computed in `long long`, so adding three large `int`s can't overflow. `static_cast<long long>` converts the first term, and the other two are converted to match.

| `i` | Row | Sum | `sum > bestSum`? | `best` | `bestSum` |
|---:|---|---:|---|---:|---:|
| start | | | | -1 | 0 |
| 0 | `{-2, 4, 1}` | 3 | first row, taken | 0 | 3 |
| 1 | `{5, -4, 2}` | 3 | no (3 > 3 is false) | 0 | 3 |
| 2 | `{0, 1, 1}` | 2 | no | 0 | 3 |

The row sums are 3, 3 and 2, and `bestRow` returns **0**: rows 0 and 1 tie, and the first wins.

### Q7: Grow a dynamic array

> "Write `void grow(int*& data, int size, int& capacity)` to double a dynamic array's capacity while preserving its first `size` elements. When the old capacity is zero, grow it to one. Assume `0 <= size <= capacity` and that `data` owns the old allocation or is null. Trace the size, capacity, and stored elements when a full array `{8, 1, 6}` grows and the caller appends 4."

`grow` is the copy-and-replace resize from [[Lecture 2 - Elementary Data Structures]], with size and capacity kept apart.

```cpp
#include <iostream>

void grow(int*& data, int size, int& capacity) {
    int next = capacity == 0 ? 1 : capacity * 2;
    int* larger = new int[next];
    for (int i = 0; i < size; ++i)
        larger[i] = data[i];  // copy only the real elements
    delete[] data;            // does nothing when data is nullptr
    data = larger;
    capacity = next;
}

int main() {
    int size = 3, capacity = 3;
    int* data = new int[capacity]{8, 1, 6};

    if (size == capacity)       // full: make room first
        grow(data, size, capacity);
    data[size++] = 4;           // append

    for (int i = 0; i < size; ++i)
        std::cout << data[i] << " ";  // 8 1 6 4
    std::cout << "\nsize " << size << ", capacity " << capacity;  // size 4, capacity 6
    delete[] data;
}
```

- `int*& data` lets `grow` move the caller's pointer to the new block; `int& capacity` lets it report the new capacity. `size` is passed by value, because growing doesn't change how many elements there are.
- The loop copies `size` elements, not `capacity`: slots past `size` hold no elements.
- `grow` assumes valid input: if `data` is `nullptr`, `size` must be 0, because there is nothing to copy; otherwise `data` owns an array from `new[]` whose first `size` elements are initialized.
- When the capacity is 0, `data` may be `nullptr`. The loop doesn't run (`size` is 0 too), and `delete[] nullptr` does nothing, so no extra check is needed.
- This assumes `capacity * 2` fits in an `int`.

| Step | `size` | `capacity` | Stored elements |
|---|---:|---:|---|
| start (full) | 3 | 3 | `{8, 1, 6}` |
| after `grow` | 3 | 6 | `{8, 1, 6}` (3 unused slots) |
| after appending 4 | 4 | 6 | `{8, 1, 6, 4}` |

Growing changes only the capacity, from 3 to 6. The append then makes the size 4, leaving `{8, 1, 6, 4}` with 2 free slots.

### Q8: Fix a shrink function and its caller

> "A caller allocates `int* a = new int[4]{2, 4, 6, 8};` and saves `int* middle = a + 2;`. It then calls the function below, reads `*middle`, and releases the resized array. Correct the function and the caller so the first three values survive and the caller can read the value at index 2 after resizing."

```cpp
void shrink(int*& a) {
    int* smaller = new int[3];
    for (int i = 0; i <= 3; ++i)
        smaller[i] = a[i];
    delete a;
    a = smaller;
}
```

There are three bugs, two in the function and one in the caller:

1. **`i <= 3` runs one step too far.** `smaller` has 3 slots, indices 0 to 2, so the step `i = 3` writes `smaller[3]`, past the end. Use `i < 3`.
2. **`delete a` is the wrong form.** The old block came from `new int[4]`, so it must be released with `delete[] a`.
3. **`middle` dangles after the call.** It points into the old block, which `shrink` deletes. Only `a` is moved to the new block (correctly, through `int*&`), so the caller must recompute `middle` from the new `a`. See "Other pointers into the old block" in [[Lecture 2 - Elementary Data Structures]].

```cpp
#include <iostream>

void shrink(int*& a) {
    int* smaller = new int[3];
    for (int i = 0; i < 3; ++i)
        smaller[i] = a[i];
    delete[] a;
    a = smaller;
}

int main() {
    int* a = new int[4]{2, 4, 6, 8};
    int* middle = a + 2;
    shrink(a);
    middle = a + 2;          // the old middle pointed into the deleted block
    std::cout << *middle;    // 6
    delete[] a;
    a = nullptr;
    middle = nullptr;
}
```

| Step | `a` points to | `middle` points to | `*middle` |
|---|---|---|---|
| after allocation | old block `{2, 4, 6, 8}` | old block, index 2 | 6 |
| after `shrink(a)` | new block `{2, 4, 6}` | released memory (dangling) | don't read |
| after `middle = a + 2` | new block `{2, 4, 6}` | new block, index 2 | 6 |

With the fixes, the first three values survive, `*middle` reads **6** from the new block, and `delete[] a;` releases it at the end.

### Q9: A score log with fixed capacity

> "Write a `ScoreLog` class with a private array of capacity four and a private count. Implement `bool add(int score)` and `bool removeLast(int& removed)`. A failed operation leaves the log and any output argument unchanged. Starting empty, trace the return values, removed values, and stored scores for adds of 6, 3, 8, 5, and 9, followed by two removals and an add of 7."

The log is the partially filled array from [[Lecture 2 - Elementary Data Structures]] wrapped in a class, so the private members hide the array and the count ([[Lecture 1 - Pointers]] covers `public` and `private`). The `print` member is ours, added only to show the trace.

```cpp
#include <iostream>

class ScoreLog {
    int scores[4];
    int count = 0;
public:
    bool add(int score) {
        if (count == 4) return false;  // full: change nothing
        scores[count++] = score;
        return true;
    }
    bool removeLast(int& removed) {
        if (count == 0) return false;  // empty: removed is untouched
        removed = scores[--count];
        return true;
    }
    void print() const {
        std::cout << "[";
        for (int i = 0; i < count; ++i)
            std::cout << (i ? ", " : "") << scores[i];
        std::cout << "]\n";
    }
};

int main() {
    ScoreLog log;
    std::cout << std::boolalpha;  // print true/false instead of 1/0
    int adds[] = {6, 3, 8, 5, 9};
    for (int i = 0; i < 5; ++i)
        std::cout << log.add(adds[i]) << " ";  // true true true true false
    std::cout << "\n";
    int removed = 0;
    for (int k = 0; k < 2; ++k) {
        std::cout << log.removeLast(removed) << " " << removed << "\n";  // true 5, then true 8
    }
    std::cout << log.add(7) << "\n";          // true
    log.print();                              // [6, 3, 7]
}
```

Each function checks its failure condition **before** it changes anything. That is what "a failed operation leaves the log and any output argument unchanged" asks for: a full `add` returns before writing, and an empty `removeLast` returns before assigning `removed`.

| Operation | Returns | `removed` | Stored scores | `count` |
|---|---|---:|---|---:|
| `add(6)` | `true` | | `[6]` | 1 |
| `add(3)` | `true` | | `[6, 3]` | 2 |
| `add(8)` | `true` | | `[6, 3, 8]` | 3 |
| `add(5)` | `true` | | `[6, 3, 8, 5]` | 4 |
| `add(9)` | `false` | | `[6, 3, 8, 5]` | 4 |
| `removeLast` | `true` | 5 | `[6, 3, 8]` | 3 |
| `removeLast` | `true` | 8 | `[6, 3]` | 2 |
| `add(7)` | `true` | | `[6, 3, 7]` | 3 |

The four adds succeed, `add(9)` fails because the log is full, the removals give 5 then 8, and the final `add(7)` leaves **`[6, 3, 7]`**.

### Q10: A class template `Pair<T>`

> "Write a class template `Pair<T>` that stores two values, returns the larger with `larger() const`, and swaps the stored values with `swapValues()`. Return the first value when the values compare equal. Show the stored pair and the result of `larger()` before and after swapping `Pair<int>(8, 3)` and `Pair<double>(2.5, 4.75)`."

Class templates are explained in [[Lecture 1 - Pointers]]. The getters `getFirst` and `getSecond` are ours, added to show the stored pair.

```cpp
#include <iostream>

template <typename T>
class Pair {
    T first, second;
public:
    Pair(T a, T b) : first(a), second(b) {}
    T larger() const { return first < second ? second : first; }
    void swapValues() {
        T saved = first;
        first = second;
        second = saved;
    }
    T getFirst() const { return first; }
    T getSecond() const { return second; }
};

template <typename T>
void show(const Pair<T>& p) {
    std::cout << "(" << p.getFirst() << ", " << p.getSecond() << ") larger " << p.larger() << "\n";
}

int main() {
    Pair<int> p(8, 3);
    Pair<double> q(2.5, 4.75);
    show(p);           // (8, 3) larger 8
    show(q);           // (2.5, 4.75) larger 4.75
    p.swapValues();
    q.swapValues();
    show(p);           // (3, 8) larger 8
    show(q);           // (4.75, 2.5) larger 4.75
}
```

- `larger()` is `const` because it only reads; `swapValues()` isn't, because it changes both members.
- When the values are equal, `first < second` is false, so `larger()` returns `first`, as required.
- The swap needs the temporary `saved`: writing `first = second; second = first;` would leave both members equal to the old `second`.
- The template needs three things from `T`: `<` on `const` values (inside `larger() const`), copying (the constructor, `saved` and the return values), and copy assignment (for `swapValues()`). `int` and `double` support all three.

| Pair | Before swap | `larger()` | After swap | `larger()` |
|---|---|---:|---|---:|
| `Pair<int>(8, 3)` | (8, 3) | 8 | (3, 8) | 8 |
| `Pair<double>(2.5, 4.75)` | (2.5, 4.75) | 4.75 | (4.75, 2.5) | 4.75 |

Swapping changes the stored order but not the larger value: **8** for the `int` pair and **4.75** for the `double` pair.

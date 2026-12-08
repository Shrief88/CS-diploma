---
tags: [cs505, cpp, pointers, problem-solving]
course: "CS505"
lecture: 1
date: 2026-12-07
---
# Lecture 1: Problem solving

## Practice sheet

### Q1: Trace two pointer aliases

```cpp
int main() {
    int a = 4, b = 9;
    int* p = &a;
    int* q = p;
    *q += 3;
    q = &b;
    *p = *q - 2;
    p = q;
    *p += a;
}
```

| After | a | b | Target of p | Target of q |
|---|---:|---:|---|---|
| Initialization | 4 | 9 | a | a |
| 1. `*q += 3` | 7 | 9 | a | a |
| 2. `q = &b` | 7 | 9 | a | b |
| 3. `*p = *q - 2` | 7 | 9 | a | b |
| 4. `p = q` | 7 | 9 | b | b |
| 5. `*p += a` | 7 | 16 | b | b |

[[Lecture 1 - Pointers#2. Initialization, aliasing and equality|Tracing the aliases]] shows why step 3 writes 9 − 2 back to `a`, which already holds 7. By step 5 both pointers identify `b`, so the addition stores 16 there.

### Q2: Sum an inclusive pointer range

```cpp
#include <iostream>

int main() {
    int a[] = {3, 5, 7, 9, 11};
    int* p = a + 1;
    int* q = a + 4;
    *p = *q - *(p + 1);
    ++p;
    --q;

    int sum = 0;
    for (int* it = p; it != q + 1; ++it) {
        sum += *it;
    }
    std::cout << sum;
}
```

| After | Array | Index of p | Index of q |
|---|---|---:|---:|
| Initialization | 3, 5, 7, 9, 11 | 1 | 4 |
| `*p = *q - *(p + 1)` | 3, 4, 7, 9, 11 | 1 | 4 |
| `++p` | 3, 4, 7, 9, 11 | 2 | 4 |
| `--q` | 3, 4, 7, 9, 11 | 2 | 3 |

| Loop step | Index of it | Value read | Sum after step |
|---|---:|---:|---:|
| Initialize | 2 | | 0 |
| Read and add | 2 | 7 | 7 |
| Advance, read and add | 3 | 9 | 16 |
| Advance to the stopping position | 4 | | 16 |

[[Lecture 1 - Pointers#3. Array arithmetic and traversal|In this array traversal]], the assignment stores 11 − 7 at index 1. The final pointers give `q - p == 1` and `*p + *q == 16`. Stopping at `q + 1` includes both 7 and 9, so the loop prints 16.

### Q3: Rebind the caller's pointer

```cpp
void move(int* p, int* target) {
    *p += 3;
    p = target;
}

int main() {
    int x = 6, y = 10;
    int* p = &x;
    move(p, &y);
    *p += 2;
}
```

For the revised run, change only the signature to `void move(int*& p, int* target)`. Start both runs with the same initial values.

| Step | Original x | Original y | Caller's p | Original parameter p | Revised x | Revised y | Caller's p (revised) |
|---|---:|---:|---|---|---:|---:|---|
| Before call | 6 | 10 | &x | Outside call | 6 | 10 | &x |
| `*p += 3` | 9 | 10 | &x | &x | 9 | 10 | &x |
| `p = target` | 9 | 10 | &x | &y | 9 | 10 | &y |
| After caller's `*p += 2` | 11 | 10 | &x | Outside call | 9 | 12 | &y |

[[Lecture 1 - Pointers#4. Pointer parameters and references|With a pointer parameter passed by value]], the original function reassigns its local copy. With a reference to the pointer, the caller's last write follows the new address to `y`.

### Q4: Return the first maximum by address

[[Lecture 1 - Pointers#5. Returning a pointer to a live object|As the return-by-address example shows]], returning the address of an ordinary local variable `best` would leave a dangling pointer. Keep the address of a candidate in the caller's array instead. Assume `n` is nonnegative and a nonempty input has at least `n` accessible elements.

```cpp
int* findMax(int* first, int n) {
    if (n == 0) return nullptr;
    int* best = first;
    for (int* it = first + 1; it != first + n; ++it) {
        if (*it > *best) best = it;
    }
    return best;
}

int main() {
    int a[] = {4, 9, 2, 9};
    int* result = findMax(a, 4);
    if (result) *result = 0;
}
```

| Index inspected | Value | Index of best |
|---:|---:|---:|
| 0 | 4 | 0 |
| 1 | 9 | 1 |
| 2 | 2 | 1 |
| 3 | 9 | 1 |

The strict comparison keeps index 1 on the tie. Writing through the result leaves `{4, 0, 2, 9}`.

### Q5: Transfer between two counters

[[Lecture 1 - Pointers#6. Pointers to structs and classes|When accessing members through the two pointers]], assume each non-null argument points to a live counter and the destination sum fits in an `int`. Check every failure condition before changing either counter.

```cpp
struct Counter {
    int value;
};

void transfer(Counter* from, Counter* to, int amount) {
    if (!from || !to || from == to || amount <= 0) return;
    if (amount > from->value) return;
    from->value -= amount;
    to->value += amount;
}

int main() {
    Counter items[] = {{3}, {7}, {5}};
    transfer(&items[1], &items[0], 4);
    transfer(&items[1], &items[2], 6);
}
```

| After | Index 0 | Index 1 | Index 2 |
|---|---:|---:|---:|
| Initialization | 3 | 7 | 5 |
| Transfer 4 from 1 to 0 | 7 | 3 | 5 |
| Attempt 6 from 1 to 2 | 7 | 3 | 5 |

The first transfer spends four of the seven units at index 1. The second asks for six when only three remain, so both balances keep their values.

---
tags: [cs505, cpp, pointers, problem-solving]
course: "CS505"
lecture: 1
date: 2026-12-10
---
# Lecture 1: Problem solving

## Practice sheet

### Q1: Trace two aliasing pointers

> "After each numbered line, give the values of `a` and `b` and the target of each pointer."

```cpp
#include <iostream>

int main() {
    int a = 4, b = 9;
    int* p = &a;
    int* q = p;
    *q += 3;      // 1
    q = &b;       // 2
    *p = *q - 2;  // 3
    p = q;        // 4
    *p += a;      // 5
    std::cout << a << " " << b;  // 7 16
}
```

Use the two moves from the "Two boxes and an arrow" tip in [[Lecture 1 - Pointers]]: an assignment to `p` or `q` moves an arrow, and an assignment through `*p` or `*q` changes a value. Before line 1, `q = p` makes `q` an alias of `a`.

| Line | Statement | `a` | `b` | `p` points to | `q` points to |
|---|---|---:|---:|---|---|
| start | | 4 | 9 | `a` | `a` |
| 1 | `*q += 3;` | 7 | 9 | `a` | `a` |
| 2 | `q = &b;` | 7 | 9 | `a` | `b` |
| 3 | `*p = *q - 2;` | 7 | 9 | `a` | `b` |
| 4 | `p = q;` | 7 | 9 | `b` | `b` |
| 5 | `*p += a;` | 7 | 16 | `b` | `b` |

Line 3 reads `*q` (that is `b`, 9) and writes `9 - 2 = 7` into `a`, which already held 7, so nothing visibly changes. Line 5 writes `b`, because line 4 moved `p` to `b`: `9 + 7 = 16`.

The program ends with `a = 7`, `b = 16`, and both pointers on `b`.

### Q2: Pointer arithmetic on an array

> "Given `int a[] = {3, 5, 7, 9, 11};`, `int* p = a + 1;` and `int* q = a + 4;`, execute `*p = *q - *(p + 1); ++p; --q;`. Give the final array, `q - p` and `*p + *q`. Then write a pointer-only loop that sums the elements from `p` through `q`, inclusive."

`p` starts at index 1 and `q` at index 4. As the "Arrays and pointer arithmetic" section of [[Lecture 1 - Pointers]] explains, `*(p + 1)` is the element one after `p` (index 2), not `*p + 1`.

| Step | Effect | Array | `p` index | `q` index |
|---|---|---|---:|---:|
| start | | `{3, 5, 7, 9, 11}` | 1 | 4 |
| `*p = *q - *(p + 1);` | `a[1] = 11 - 7 = 4` | `{3, 4, 7, 9, 11}` | 1 | 4 |
| `++p;` | `p` moves to index 2 | `{3, 4, 7, 9, 11}` | 2 | 4 |
| `--q;` | `q` moves to index 3 | `{3, 4, 7, 9, 11}` | 2 | 3 |

So the final array is `{3, 4, 7, 9, 11}`, `q - p = 3 - 2 = 1` element, and `*p + *q = 7 + 9 = 16`.

For the inclusive sum, the loop's stop pointer must be one past `q`, so the loop compares against `q + 1`:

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
    for (int* it = p; it != q + 1; ++it)
        sum += *it;

    std::cout << (q - p) << " " << (*p + *q) << " " << sum;  // 1 16 16
}
```

The loop visits indices 2 and 3, so `sum` is `7 + 9 = 16`. `q + 1` is index 4, a real element here, but the loop would still be correct if `q` were the last element, because the one-past pointer may be compared without being dereferenced.

### Q3: Rebinding a pointer inside a function

> "The caller runs `int x = 6, y = 10; int* p = &x; move(p, &y); *p += 2;`. Given `void move(int* p, int* target) { *p += 3; p = target; }`, compute the final values of `x` and `y` and identify the target of `p`. Then change only the parameter declaration needed to make the final addition affect `y`, and trace the revised call."

**Original version.** The parameter `p` is a copy of the caller's pointer (see "Pointers as function parameters" in [[Lecture 1 - Pointers]]). `*p += 3` writes through the copy into `x`. `p = target` moves only the copy, which is destroyed when `move` returns.

```cpp
#include <iostream>

void move(int* p, int* target) {
    *p += 3;
    p = target;  // moves the local copy only
}

int main() {
    int x = 6, y = 10;
    int* p = &x;
    move(p, &y);
    *p += 2;
    std::cout << x << " " << y << " " << (p == &x);  // 11 10 1
}
```

| Step | `x` | `y` | caller's `p` | parameter `p` |
|---|---:|---:|---|---|
| call `move(p, &y)` | 6 | 10 | `x` | `x` |
| `*p += 3;` | 9 | 10 | `x` | `x` |
| `p = target;` | 9 | 10 | `x` | `y` |
| return, then `*p += 2;` | 11 | 10 | `x` | gone |

Final state: `x = 11`, `y = 10`, and `p` still points to `x`.

**Revised version.** Change the first parameter to `int*& p`. Now the parameter is another name for the caller's pointer, so `p = target` moves the caller's pointer to `y`.

```cpp
#include <iostream>

void move(int*& p, int* target) {
    *p += 3;
    p = target;  // moves the caller's pointer
}

int main() {
    int x = 6, y = 10;
    int* p = &x;
    move(p, &y);
    *p += 2;
    std::cout << x << " " << y << " " << (p == &y);  // 9 12 1
}
```

| Step | `x` | `y` | caller's `p` |
|---|---:|---:|---|
| call `move(p, &y)` | 6 | 10 | `x` |
| `*p += 3;` | 9 | 10 | `x` |
| `p = target;` | 9 | 10 | `y` |
| return, then `*p += 2;` | 9 | 12 | `y` |

Final state: `x = 9`, `y = 12`, and `p` points to `y`.

### Q4: Return the address of the largest element

> "A function finds the largest element by storing its value in a local variable `best` and returning `&best`. Rewrite it as `int* findMax(int* first, int n)` so the caller can modify the first occurrence of the maximum in the original array through the returned pointer. Return `nullptr` for an empty array. Show the resulting array when the caller sets the returned element to zero for `{4, 9, 2, 9}`."

The original has two problems. `&best` is the address of a local variable, so the caller gets a dangling pointer (see "Returning pointers and object lifetimes" in [[Lecture 1 - Pointers]]). And even if `best` survived, it is a *copy* of the maximum, so writing through it could never change the array.

The fix is to keep a pointer to the best element instead of its value. That pointer points into the caller's array, which outlives the call.

The function's contract: `n >= 0`, and when `n > 0`, `first` points to at least `n` elements. `findMax` can't check that itself, so the caller must make sure of it.

```cpp
#include <iostream>

// requires n >= 0, and first pointing to at least n elements
int* findMax(int* first, int n) {
    if (n == 0) return nullptr;  // no elements, no maximum
    int* best = first;
    for (int* it = first + 1; it != first + n; ++it)
        if (*it > *best) best = it;  // strict >: keep the first maximum
    return best;
}

int main() {
    int a[] = {4, 9, 2, 9};
    int* m = findMax(a, 4);
    if (m) *m = 0;
    for (int* it = a; it != a + 4; ++it)
        std::cout << *it << " ";  // 4 0 2 9
}
```

| `it` index | `*it` | `*it > *best`? | `best` index after |
|---:|---:|---|---:|
| start | | | 0 (value 4) |
| 1 | 9 | yes, 9 > 4 | 1 |
| 2 | 2 | no | 1 |
| 3 | 9 | no, 9 > 9 is false | 1 |

`findMax` returns `&a[1]`. With `>=` instead of `>`, the tie at index 3 would replace it, and the function would return the *last* maximum. Setting `*m = 0` gives `{4, 0, 2, 9}`.

### Q5: Transfer an amount between two objects

> "Given `struct Counter { int value; };` and `Counter items[] = {{3}, {7}, {5}};`, write `void transfer(Counter* from, Counter* to, int amount)`. A transfer succeeds only when both pointers are valid, refer to different objects, and the positive amount is available in the source. Trace the values after transferring 4 from index 1 to index 0, then attempting to transfer 6 from index 1 to index 2."

This `Counter` is the sheet's plain `struct`, not the class with a private member from the lecture. Each condition in the statement becomes one test, and the function returns early if any fails:

| Condition | Test that rejects it |
|---|---|
| both pointers non-null | `!from` or `!to` (null) |
| different objects | `from == to` (same address) |
| positive amount | `amount <= 0` |
| amount available | `amount > from->value` |

```cpp
#include <iostream>

struct Counter {
    int value;
};

void transfer(Counter* from, Counter* to, int amount) {
    if (!from || !to || from == to || amount <= 0 ||
        amount > from->value)
        return;  // reject without changing anything
    from->value -= amount;
    to->value += amount;
}

int main() {
    Counter items[] = {{3}, {7}, {5}};
    transfer(&items[1], &items[0], 4);
    transfer(&items[1], &items[2], 6);
    for (Counter* it = items; it != items + 3; ++it)
        std::cout << it->value << " ";  // 7 3 5
}
```

A pointer test only tells you whether a pointer is `nullptr`. It can't tell whether the `Counter` still exists, so `transfer` assumes every non-null argument points to a live `Counter`. It also assumes `to->value + amount` fits in an `int`.

The `from == to` test compares addresses, not values. Two counters that both hold 5 are still different objects, while `transfer(&items[0], &items[0], 2)` passes the same object twice and is rejected, since nothing could move between two counters.

| Call | Checks | `items` after |
|---|---|---|
| start | | `{3, 7, 5}` |
| `transfer(&items[1], &items[0], 4)` | all pass, 4 <= 7 | `{7, 3, 5}` |
| `transfer(&items[1], &items[2], 6)` | fails: 6 > 3 | `{7, 3, 5}` |

The first call moves 4 from index 1 to index 0. The second is rejected because index 1 now holds only 3, so the array stays `{7, 3, 5}`.

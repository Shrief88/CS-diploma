---
tags: [cs505, cpp, adt, arrays, dynamic-memory, pointers]
course: "CS505"
lecture: 2
date: 2026-12-10
source: "Lecture 2 Elementary Data Structures.pdf"
---
# Lecture 2: Elementary Data Structures

> [!summary] One-line version
> An abstract data type says **what** operations do; a data structure decides **how** the data is stored. The first structure is the array, whose size `new[]` can choose at run time, and **every `new` needs exactly one matching `delete`, and every `new[]` a `delete[]`**. An array can't grow in place, so you resize it by allocating a bigger block, copying, deleting the old block and moving the pointer.

Previous: [[Lecture 1 - Pointers]] · Next: [[Lecture 3 - Linked List]] · Problem solving: [[Lecture 2 - Problem Solving]]

> [!info] Where the material comes from
> The sections follow the slides. The practice sheet's questions 6 to 10 are worked on [[Lecture 2 - Problem Solving]]; questions 9 and 10 use the classes and class templates explained in [[Lecture 1 - Pointers]]. The `main` functions around the slides' snippets are ours, so every example runs on its own, and so is the `IntStack` sketch in section 2.
> Also ours, because the practice sheet relies on them: the tie rule in section 3, the partially filled array in section 6, `delete` on a null pointer in section 10, and size versus capacity and stale pointers after a resize in section 12. The slides' last check asks "When should you prefer `std::vector`?" without showing it; section 12 answers it.
> Gaps in the slides: the title slide's footer says "Lecture 01". The roadmap's last item is linked lists, stacks, queues and trees, but the deck only previews them (a stack trace on slide 6 and the overview of common structures on slide 7), then jumps from slide 41 to slide 51 without that section. Linked lists start in [[Lecture 3 - Linked List]], stacks in [[Lecture 4 - Stack]] and queues in [[Lecture 5 - Queue]].

---

## 1. Data structures and algorithms

A **data structure** is how data is organized and accessed. An **algorithm** is a finite series of instructions that solves a problem. "Finite" means it must stop: a list of steps that can loop forever isn't an algorithm.

A library shows both. The shelves and the catalog are the data structure: every book has a code, and the catalog tells you which shelf holds each code. "Look up the book's code, find its shelf, then take the book" is the algorithm.

The two depend on each other. Because the library is organized by shelf and catalog, finding a book takes a few steps. If the books were piled in one heap, the only algorithm left would be to check them one by one. Choosing a data structure is choosing which operations will be cheap.

---

## 2. Abstract data types

### What versus how

Suppose a program uses a stack and reads its internal array directly, for example `data[count - 1]` to get the top. If you later store the stack in linked nodes instead, every line that touched `data` breaks. The fix is to let the rest of the program use only a fixed set of operations.

An **abstract data type (ADT)** lists the operations a type supports and what each one does, without committing to how the data is stored inside. A stack ADT supports:

- `push(x)`: put `x` on top,
- `pop()`: remove the top element,
- `top()`: read the top element.

The **implementation** is the hidden part: the same stack ADT can be built on an array or on linked nodes ([[Lecture 4 - Stack]] builds both). Code that only calls `push`, `pop` and `top` works with either one.

In C++, an ADT usually becomes a class: the public member functions are the interface, and the private members are the implementation ([[Lecture 1 - Pointers]] covers `public` and `private`). This sketch is ours; it only declares the operations:

```cpp
class IntStack {
public:
    void push(int x);  // put x on top
    void pop();        // remove the top element
    int top() const;   // read the top element
private:
    // the representation: an array and a count,
    // or a pointer to the first linked node
};
```

A class template ([[Lecture 1 - Pointers]], section 10) goes one step further and lets one ADT hold any element type.

Following only the ADT's rules, `push(3)`, `push(7)`, `pop()` on an empty stack gives:

| Operation | Stack (bottom to top) | Removed |
|---|---|---|
| `push(3)` | `[3]` | |
| `push(7)` | `[3, 7]` | |
| `pop()` | `[3]` | `7` |

You can answer this without knowing whether the stack lives in an array or in nodes. That is the point of an ADT.

> [!tip] An ADT is a menu
> A restaurant menu tells you what you can order and what you will get, not how the kitchen cooks it. The kitchen can change its recipes without reprinting the menu. The ADT is the menu; the implementation is the kitchen.

### Common data structures

| Structure | Idea | Where in this course |
|---|---|---|
| Array | Indexed elements, side by side | This lecture |
| Linked list | Nodes connected by links (pointers) | [[Lecture 3 - Linked List]] |
| Stack | Last in, first out (LIFO) | [[Lecture 4 - Stack]] |
| Queue | First in, first out (FIFO) | [[Lecture 5 - Queue]] |
| Binary tree | Hierarchical nodes: each node has at most two children | Later |
| Graph | Vertices (points) joined by edges (connections) | Later |

---

## 3. Algorithm example: find the maximum

The algorithm keeps a **running maximum**: start with the first element, then look at each remaining element and replace the maximum whenever a larger one appears.

```cpp
#include <iostream>

int main() {
    int a[] = {4, 9, 2, 7};
    int maximum = a[0];
    for (int i = 1; i < 4; ++i) {
        if (a[i] > maximum)
            maximum = a[i];
    }
    std::cout << maximum;  // 9
}
```

| Step | `i` | `a[i]` | `a[i] > maximum`? | `maximum` |
|---|---:|---:|---|---:|
| start | | | | 4 |
| 1 | 1 | 9 | yes | 9 |
| 2 | 2 | 2 | no | 9 |
| 3 | 3 | 7 | no | 9 |

Three details in those few lines:

- `maximum` starts at `a[0]`, not at `0`. For `{-5, -2, -9}` a start of `0` would never be beaten, and the answer would be `0`, a value that isn't even in the array.
- The loop starts at `i = 1`, because `a[0]` is already counted.
- The array must have at least one element; on an empty array there is no `a[0]` to start from.

The comparison is strict (`>`). When the maximum appears twice, as in `{4, 9, 2, 9}`, the second `9` doesn't replace the first. That doesn't change the value, but it matters when you track *where* the maximum is: a strict comparison keeps the **first** position, and `>=` would keep the last.

> [!question]- Trace it: what is the running maximum after each element of `[3, 1, 6, 4]`?
> Start at 3. Reading 1: still 3. Reading 6: becomes 6. Reading 4: still 6. The result is **6**.

---

## 4. From problem to working program

The slides split programming into six steps:

1. Understand the input and output.
2. Design the algorithm.
3. Write the C++ code.
4. Compile and fix syntax errors.
5. Run test cases.
6. Debug logic and runtime errors.

Designing the algorithm comes before the code. For "find the sum of `[2, 4, 6]`" the design is: set `sum = 0`, add 2 (sum is 2), add 4 (6), add 6 (12), print 12. Only then does it become C++:

```cpp
#include <iostream>

int main() {
    int a[] = {2, 4, 6};
    int sum = 0;  // adding to 0 changes nothing, so 0 is the right start
    for (int i = 0; i < 3; ++i)
        sum += a[i];
    std::cout << sum;  // 12
}
```

Compare it with section 3: a sum starts at `0` and loops from index 0, while a maximum starts at `a[0]` and loops from index 1.

Errors show up at different steps, and the step tells you the kind:

| Kind of error | Found when | Example |
|---|---|---|
| Syntax | Compiling (step 4): the compiler rejects the code | A missing `;` |
| Linker | Building, after compiling: a function is declared but never defined | Calling `findMax` with no body for it anywhere |
| Runtime | Running: the program crashes or misbehaves | Reading through a pointer after `delete` (section 10) |
| Logical | Testing (step 5): it runs, but the answer is wrong | Printing 11 when the answer is 10 |

A logical error is the hardest to spot, because nothing complains. Only comparing the output with the answer you expected reveals it, which is why step 5 needs test cases whose answers you know.

---

## 5. Static vs dynamic memory

An array declared as `int scores[5];` has a **fixed size**: the 5 is part of the code, and the array can't hold a sixth score while the program runs. That is a problem whenever the count is only known after input, for example the number of students in a class.

A **dynamically allocated** array gets its size while the program runs: `int* p = new int[n];` asks for `n` ints, where `n` can come from the user. Sections 10 and 11 explain `new` in detail.

| | Fixed-size array | Dynamically allocated array |
|---|---|---|
| Example | `int scores[5];` | `int* scores = new int[n];` |
| Size chosen | When you write the code | While the program runs |
| Released | Automatically, when its scope ends (for a local array) | Only when you write `delete[] scores;` |

An ordinary local variable (one not marked `static`), including a fixed-size array, has **automatic storage**: it is created when its block starts running and destroyed when the block ends. Compilers typically keep such variables on the stack (section 10). A dynamic array lives until you delete it.

```cpp
#include <iostream>

int main() {
    int n = 0;
    std::cin >> n;  // the count, for example 5
    if (n <= 0) return 0;
    int* scores = new int[n];  // n slots, chosen at run time
    for (int i = 0; i < n; ++i)
        scores[i] = 0;
    std::cout << n << " scores ready\n";
    delete[] scores;  // release the whole array
    scores = nullptr;  // clear the pointer (section 10)
}
```

> [!warning] `int scores[n];` with a runtime `n` isn't standard C++
> Some compilers accept an array whose size is a variable read at run time, but that is a compiler extension, not C++, and other compilers reject it. When the size is only known while the program runs, use `new int[n]`.

---

## 6. Static arrays

### Index-based access

An array stores elements of the **same type**, side by side in memory. Each element has an **index**: the first is at index 0, and for an array of size `n` the valid indices are `0` through `n - 1`.

```cpp
#include <iostream>

int main() {
    int scores[5] = {11, 22, 33, 44, 55};
    std::cout << scores[2] << "\n";  // 33
    scores[1] = 99;                  // update element 1
    std::cout << scores[1] << "\n";  // 99
}
```

| Index | 0 | 1 | 2 | 3 | 4 |
|---|---:|---:|---:|---:|---:|
| Value | 11 | 22 | 33 | 44 | 55 |

The index is a distance from the start: `scores[2]` is "two elements after the first". Because the elements sit side by side, the computer finds `scores[i]` with one calculation (start address plus `i` elements, see [[Lecture 1 - Pointers]] on `a[i]` and `*(a + i)`), however long the array is. That is what makes arrays **fast for indexed access**.

The slides give two short checks. With `int a[4] = {2, 3, 5, 7};`, `a[0]` is the first element, 2, and `a[3]` is the last, 7, so `a[0] + a[3]` is 9. An indexed element can also be written to:

```cpp
int a[4] = {5, 8, 3, 1};
a[2] = a[0] + a[1];
std::cout << a[2];  // 13
```

`a[0]` is 5 and `a[1]` is 8, so index 2 now holds 13 (the old 3 is overwritten).

> [!warning] Valid indices stop at `n - 1`
> In `int scores[5];` there is no `scores[5]`. C++ doesn't check the index: reading or writing past the end is undefined behavior, which can return garbage, silently overwrite another variable, or crash. Loops over an array of size `n` use `i < n`, never `i <= n`.

### A partially filled array

Often an array's **capacity** (how many slots it has) is fixed, but only some slots are in use. You then keep a second variable, `count`, for the number of elements stored. The elements live at indices `0` to `count - 1`, and `count` is also the index of the next free slot.

```cpp
#include <iostream>

int main() {
    const int CAP = 4;
    int scores[CAP];
    int count = 0;  // slots 0 to count - 1 are in use

    scores[count++] = 6;         // writes scores[0], then count becomes 1
    scores[count++] = 3;         // writes scores[1], then count becomes 2
    int last = scores[--count];  // count becomes 1, then reads scores[1]

    std::cout << last << " " << count;  // 3 1
}
```

- `scores[count++] = x;` uses the **old** `count` as the index, then adds 1. It appends.
- `scores[--count]` subtracts 1 **first**, then uses the new value. It reads the last element and removes it from the used part.

After the removal, `3` is still physically in `scores[1]`, but it no longer counts: only `count` decides which slots hold elements. Before appending, check that the array isn't full (`count == CAP`); before removing, check that it isn't empty (`count == 0`). [[Lecture 4 - Stack]] builds its array stack on exactly this pattern.

---

## 7. Arrays as function parameters

A function that works on an array takes the array and its length as two parameters. Here `findMax` is the algorithm from section 3 moved into a function, and `sum` is the one from section 4:

```cpp
#include <iostream>

int findMax(const int a[], int n) {  // requires n >= 1
    int best = a[0];
    for (int i = 1; i < n; ++i)
        if (a[i] > best) best = a[i];
    return best;
}

int sum(const int a[], int n) {
    int total = 0;
    for (int i = 0; i < n; ++i)
        total += a[i];
    return total;
}

int main() {
    int a[] = {3, 5, 2};
    std::cout << findMax(a, 3) << " " << sum(a, 3);  // 5 10
}
```

When you pass an array to a function, the array isn't copied. The parameter `const int a[]` is adjusted to a pointer, `const int* a`, and receives the address of the first element (the array name turns into that address, as in [[Lecture 1 - Pointers]]). Two things follow.

**The function needs the length separately.** A pointer to the first element doesn't say how many elements follow it, so `findMax` takes `n` as a second parameter.

**The function works on the caller's array.** Without `const`, writes through `a` change the caller's elements:

```cpp
#include <iostream>

void doubleAll(int a[], int n) {
    for (int i = 0; i < n; ++i)
        a[i] *= 2;  // changes the caller's array
}

int main() {
    int a[] = {1, 2, 3};
    doubleAll(a, 3);
    std::cout << a[0] << " " << a[2];  // 2 6
}
```

`const int a[]` forbids changing the elements through `a`: inside `findMax`, `a[0] = 1;` doesn't compile, while reading `a[0]` is fine. Use `const` whenever a function only reads the array.

> [!danger] `sizeof` inside the function measures the pointer
> `int n = sizeof(a) / sizeof(a[0]);` gives the number of elements only where `a` is a real array. Inside a function with an `int a[]` parameter, `a` is a pointer, so the division is really `sizeof(int*) / sizeof(int)`. On a typical 64-bit machine a pointer is 8 bytes and an `int` is 4, so `n` comes out as `8 / 4 = 2` for an `int` array of any length. Pass the length as a parameter instead.

---

## 8. Two-dimensional arrays

### Rows and columns

A **two-dimensional (2D) array** is a grid. `int matrix[2][3]` has 2 rows and 3 columns, and `matrix[row][column]` picks one element. Both indices start from 0.

```cpp
#include <iostream>

int main() {
    int matrix[2][3] = {
        {1, 2, 3},
        {4, 5, 6}
    };
    std::cout << matrix[1][2];  // 6
}
```

| | column 0 | column 1 | column 2 |
|---|---:|---:|---:|
| **row 0** | 1 | 2 | 3 |
| **row 1** | 4 | 5 | 6 |

`matrix[1][2]` is row 1 (the second row), column 2 (the third column): 6.

Memory isn't a grid, though. C++ stores a 2D array **row-major**: all of row 0, then all of row 1, in one block. The element `[r][c]` sits `r * COLS + c` elements from the start, where `COLS` is the number of columns.

| Offset | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---:|---:|---:|---:|---:|---:|
| Element | `[0][0]` | `[0][1]` | `[0][2]` | `[1][0]` | `[1][1]` | `[1][2]` |
| Value | 1 | 2 | 3 | 4 | 5 | 6 |

`matrix[1][2]` is at offset `1 * 3 + 2 = 5`, the sixth slot.

> [!tip] Row-major is reading order
> Read the grid like a line of text: left to right along row 0, then jump to the start of row 1. To skip a whole row you must know how long a row is, and that is why the column count keeps coming back.

### 2D array parameters need the column count

A function that takes a 2D array must state the column count inside the parameter, as in `const int a[][COLS]`, and receives the row count as a separate argument. Here `display` prints every row and `rowSum` adds up one row:

```cpp
#include <iostream>

const int COLS = 3;

void display(const int a[][COLS], int rows) {
    for (int r = 0; r < rows; ++r) {
        for (int c = 0; c < COLS; ++c)
            std::cout << a[r][c] << " ";
        std::cout << "\n";
    }
}

int rowSum(const int a[][COLS], int r) {
    int sum = 0;
    for (int c = 0; c < COLS; ++c)
        sum += a[r][c];
    return sum;
}

int main() {
    int matrix[2][COLS] = {{1, 2, 3}, {4, 5, 6}};
    display(matrix, 2);               // 1 2 3, then 4 5 6
    std::cout << rowSum(matrix, 1);   // 4 + 5 + 6 = 15
}
```

Inside `display`, finding `a[r][c]` means computing `r * COLS + c`. The function can't compute that without knowing `COLS`, so the column count must be part of the parameter's type. The row count can be left out, exactly like the size of a 1D array parameter, and is passed separately as `rows`.

| Parameter | Valid? | Why |
|---|---|---|
| `int a[][3]` | Yes | The column count is given |
| `int a[][]` | No | No column count, so no way to find row 1 |
| `int a[2][]` | No | Only the **first** dimension may be left empty |

So a function for a 2×4 array is declared `void show(const int a[][4], int rows);` and called as `show(a, 2);`.

```cpp
int m[2][3] = {{1, 2, 3}, {4, 5, 6}};
std::cout << m[1][1];
```

> [!question]- Trace it: how many elements from the start is `m[1][1]`, and what does it print?
> Offset `1 * 3 + 1 = 4`: skip the 3 elements of row 0, then 1 more. The fifth element is **5**.

---

## 9. Addresses and pointers

This section is a short recap of [[Lecture 1 - Pointers]], which covers pointers in depth (null pointers, aliasing, pointer parameters). You need it here because `new` returns an address.

Every variable has a **value** (what is stored) and an **address** (where it lives in memory). `&x` gives the address of `x`. A **pointer** is a variable that stores an address, and `*p` reaches the object at that address, to read it or to change it.

```cpp
#include <iostream>

int main() {
    int x = 45;
    int* p = &x;               // p stores the address of x
    std::cout << x << "\n";    // 45: the value
    std::cout << &x << "\n";   // the address, for example 0x7ffd5c3a1b2c
    std::cout << *p << "\n";   // 45: follow p to x
    *p = 20;                   // write into x through p
    std::cout << x << "\n";    // 20
}
```

```mermaid
flowchart LR
    p["p<br/>holds the address of x"] --> xv["x<br/>45, then 20"]
```

The printed address changes from run to run and between computers, so never expect a specific number.

The `*` has two jobs, and its position tells you which:

| Code | Role of `*` | Meaning |
|---|---|---|
| `int* p;` | Declaration | `p` is a pointer to `int` |
| `*p = 20;` | Dereference | Reach the `int` that `p` points to |

Writing through `*p` changes the target, not the pointer. In `int k = 1; int* p = &k; *p = 2;` the pointer `p` still holds the address of `k`, and `k` itself changes from 1 to 2. Only dereference a pointer once it points to a valid object.

---

## 10. The heap: `new` and `delete`

### Two kinds of storage

Ordinary local variables (not marked `static`) have **automatic storage**: they are destroyed when their scope ends, and compilers typically keep them on the **stack** (a memory region, not the stack ADT of [[Lecture 4 - Stack]]). That is a problem for a linked list ([[Lecture 3 - Linked List]]): its nodes must outlive the function that created them, and their number is known only while the program runs.

The **free store**, usually called the **heap**, solves it. `new` creates an object there and returns its address. The object stays alive until you release it with `delete` (or an owner such as `unique_ptr` from [[Lecture 1 - Pointers]] releases it for you).

| | Stack (automatic) | Heap (free store) |
|---|---|---|
| Created by | Declaring a local variable | `new` |
| Destroyed | Automatically, when its scope ends | Only by `delete` |

This shows that an object's **scope** (where in the code its name can be used) and its **storage duration** (how long the object exists) are different things:

```cpp
int* make() {
    int* p = new int(5);  // p's scope ends with this function
    return p;             // but the int it points to stays alive
}
```

The local pointer `p` dies when `make` returns; the heap `int` lives on. Returning `p` hands **ownership** to the caller: the caller now holds the address and must delete the `int`, so nothing leaks. This is the opposite of the dangling local in [[Lecture 1 - Pointers]], where the object died while a pointer to it was still in use.

### Creating an object with `new`

`new int` creates one `int` on the heap and gives back its address, which you keep in a pointer. You use the object through `*p`, and release it with `delete p;` once you are done:

```cpp
#include <iostream>

int main() {
    int* p = new int;  // one int on the heap, value not set yet
    *p = 15;           // store 15
    std::cout << *p;   // 15: use it
    delete p;          // release it
    p = nullptr;       // clear the pointer
}
```

Read it aloud: allocate one `int`, store 15, use it, release it, clear the pointer. `new int` leaves the value unset, so it must be assigned before it is read; `new int(15)` creates it holding 15 in one step.

### Correct use of `delete`

Each object from `new` is released exactly once, with `delete`, after its last use. This program creates an `int` holding 8, prints it, and only then releases it:

```cpp
#include <iostream>

int main() {
    int* number = new int(8);
    std::cout << *number;  // 8
    delete number;
    number = nullptr;
}
```

After `delete number;` the int is gone and its old address is no longer valid. The rules:

- Use `delete` for an object from `new T`, and `delete[]` for an array from `new T[n]` (section 11). `free` pairs with C allocation functions such as `malloc`, never with `new` or `new[]`.
- Never read `*number` after the delete. That is a **use after free**.
- Never delete the same allocation twice (a **double delete**). Both are undefined behavior.
- Delete only what came from `new`, never the address of a local variable.
- If you lose the last pointer to an allocation without deleting it or handing it to another owner, that is a **memory leak**: nothing can release it anymore, so it stays reserved until the program ends. Returning the pointer, as `make()` does, hands it on and is not a leak.

`delete` on a null pointer does nothing. That is why `number = nullptr;` after the delete helps: an accidental second `delete number;` is then harmless, and `if (number)` correctly reports that nothing is there.

The slides' debugging example breaks the second rule:

```cpp
int* h = new int(9);
int* z = new int(5);
*z = *h + *z;      // 9 + 5 = 14
delete z;
std::cout << *z;   // BUG: use after delete
delete h;
```

> [!danger] A use after free can look like it works
> Reading `*z` after `delete z;` is undefined behavior. The program may print 14 because the old bytes are still there, print garbage, or crash, and the result can change between runs. "It printed the right number" proves nothing. The fix is to use the value first and delete afterwards.

The corrected program reads `*z` before deleting it:

```cpp
#include <iostream>

int main() {
    int* h = new int(9);
    int* z = new int(5);
    *z = *h + *z;      // 14
    std::cout << *z;   // 14: read before deleting
    delete z;
    z = nullptr;
    delete h;
    h = nullptr;
}
```

Setting the pointer to `nullptr` clears that one pointer only. Here `q` is a second pointer to the same `int`:

```cpp
int* p = new int(4);
int* q = p;
delete p;
p = nullptr;
if (q)
    std::cout << *q;
```

> [!question]- Does the `if (q)` test make reading `*q` safe here?
> No. `q` still holds the old address, so it isn't null and the test passes, but the `int` it points to was deleted. Reading `*q` is a use after free. Every copy of a deleted address dangles, so clear `q` too (`q = nullptr;`) or don't keep the copy.

---

## 11. Dynamic arrays

A fixed array such as `int a[5];` has capacity 5 even if you later need more. A **dynamic array** chooses its capacity while the program runs:

```cpp
int n = 10;
int* a = new int[n];  // n ints, chosen at run time
```

When `n > 0`, `new int[n]` returns the address of the first element, and `a[i]` then works on the pointer just as on an array (`a[i]` is `*(a + i)`). The pointer doesn't know how many elements it points to, so keep `n` next to it, as with array parameters in section 7. (`new int[0]` is also valid, but the block has no elements, so there is nothing to read; it still needs `delete[]`.)

```cpp
#include <iostream>

int main() {
    int n = 4;
    int* a = new int[n]{2, 4, 6, 8};
    for (int i = 0; i < n; ++i)
        std::cout << a[i] << " ";  // 2 4 6 8
    delete[] a;
    a = nullptr;
}
```

The braces after `new int[n]` set the starting values:

| Expression | Starting values |
|---|---|
| `new int[4]` | Not set: assign before reading |
| `new int[4]{}` | All zero: `0 0 0 0` |
| `new int[4]{2, 4}` | Listed values, the rest zero: `2 4 0 0` |

The slides' worked example stores 1, 2 and 3 in a dynamic array of size 3 and adds them up:

```cpp
#include <iostream>

int main() {
    int n = 3;
    int* a = new int[n]{1, 2, 3};
    int sum = 0;
    for (int i = 0; i < n; ++i)
        sum += a[i];
    std::cout << sum;  // 6
    delete[] a;
    a = nullptr;
}
```

The key rule pairs each form of `new` with its own `delete`:

| You allocated with | Release with |
|---|---|
| `new int` or `new int(8)` | `delete p;` |
| `new int[n]` | `delete[] p;` |
| `int a[5];` (local) | Nothing: released automatically |

> [!warning] `delete` on an array is a bug
> `int* p = new int[3]; delete p;` compiles, but it is undefined behavior: `delete` is meant for a single object and `delete[]` for a whole array. Look at how the pointer got its memory. If there were square brackets in the `new`, there are square brackets in the `delete`.

A dynamic array still can't grow in place. Once `new int[n]` has returned, that block has exactly `n` slots, and the memory right after it may already belong to something else. Growing needs a new block, which is the next section.

---

## 12. Resizing a dynamic array

### Copy and replace

To "grow" an array you build a bigger one and move in:

1. Allocate a larger block.
2. Copy the elements across.
3. Delete the old block.
4. Point the old pointer at the new block.

```cpp
#include <iostream>

int main() {
    int oldSize = 3, newSize = 6;
    int* a = new int[oldSize]{3, 5, 7};
    int* bigger = new int[newSize]{};  // 1. six zeros
    for (int i = 0; i < oldSize; ++i)
        bigger[i] = a[i];              // 2. copy
    delete[] a;                        // 3. release the old block
    a = bigger;                        // 4. a now points to the new block
    for (int i = 0; i < newSize; ++i)
        std::cout << a[i] << " ";      // 3 5 7 0 0 0
    delete[] a;
}
```

| Step | Old block | New block | `a` points to |
|---|---|---|---|
| start | `{3, 5, 7}` | | old |
| 1. allocate | `{3, 5, 7}` | `{0, 0, 0, 0, 0, 0}` | old |
| 2. copy | `{3, 5, 7}` | `{3, 5, 7, 0, 0, 0}` | old |
| 3. `delete[] a` | released | `{3, 5, 7, 0, 0, 0}` | released memory (dangling) |
| 4. `a = bigger` | released | `{3, 5, 7, 0, 0, 0}` | new |

```mermaid
flowchart LR
    a["a"] -.->|before| old["old block<br/>3 5 7"]
    a ==>|after| big["new block<br/>3 5 7 0 0 0"]
    bigger["bigger"] --> big
```

The order is not a matter of taste:

- **Copy before deleting.** After `delete[] a;` the old elements are gone.
- **Delete before reassigning.** If you write `a = bigger;` first, the old block's only address is lost and the block leaks. Writing `a = bigger; delete[] a;` is worse: it deletes the new block and leaves `a` dangling.

### A resize function

The slides wrap the steps in a function that doubles the array:

```cpp
#include <iostream>

void extendArray(int*& a, int& size) {
    int newSize = size * 2;
    int* b = new int[newSize]{};
    for (int i = 0; i < size; ++i)
        b[i] = a[i];
    delete[] a;
    a = b;
    size = newSize;
}

int main() {
    int size = 2;
    int* a = new int[size]{4, 5};
    extendArray(a, size);
    for (int i = 0; i < size; ++i)
        std::cout << a[i] << " ";  // 4 5 0 0
    delete[] a;
}
```

**Why `int*&`?** The function must replace the caller's pointer. With a plain `int*` parameter, `a = b;` would change only the function's copy, and the caller would be left holding the address that `delete[] a;` just released ([[Lecture 1 - Pointers]] shows the same difference between `int*` and `int*&`). **Why `int&` for `size`?** So the caller's `size` becomes the new size too.

The function relies on two things it doesn't check: `a` must own a heap array from `new[]` whose first `size` elements are set, and `size * 2` must fit in an `int`.

Doubling also has a gap: when `size` is 0, `newSize` is `0 * 2 = 0`, so the array never grows. A function that may start from an empty array needs a special case, such as "grow 0 to 1".

```cpp
int size = 3;
int* a = new int[size]{10, 20, 30};
extendArray(a, size);
```

> [!question]- Trace it: what do `a` and `size` hold after the call?
> `newSize` is 6 and `b` starts as `{0, 0, 0, 0, 0, 0}`. The loop copies 10, 20 and 30, giving `{10, 20, 30, 0, 0, 0}`. The old block is deleted, the caller's `a` now points to `b`'s block, and `size` is **6**.

### Size and capacity

`extendArray` treats every slot as an element: it copies all `size` slots and calls the new length `size`. Most growable arrays keep two numbers instead, the same two as the partially filled array in section 6:

- **capacity**: how many slots the block has,
- **size**: how many of them hold elements.

You append at index `size` while `size < capacity`. Only when an append finds the array full (`size == capacity`) do you grow the block (capacity doubles), and then you copy just the `size` real elements. After the grow, `size` is unchanged and only `capacity` is bigger; the append that follows adds 1 to `size`.

Doubling keeps grows rare. If each grow added only one slot, then once the array was full, every later append would copy all the elements. With doubling, after a grow from 4 to 8 the next four appends copy nothing.

### Other pointers into the old block

A resize moves the elements to a new address. `a` is updated, but any other pointer you saved into the old block still holds an old address:

```cpp
int* first = a;      // saved before the resize
extendArray(a, size);
// first now points into the deleted block
first = a;           // recompute it from the new a
```

> [!danger] Pointers saved before a resize dangle afterwards
> After `delete[]` releases the old block, every pointer into it (`first`, `a + 2` saved in a variable, ...) is dangling, even though nothing changed it. Reading through one is a use after free. After a resize, recompute a saved pointer from the updated array pointer, as long as its element still exists in the new block (a shrink can drop it).

### `std::vector` does this for you

Writing the grow, copy, delete steps by hand is how you learn what a growable array does, and this course's data structures use raw arrays and pointers so you can see every step. In real code, prefer the standard library's `std::vector` (from `<vector>`) whenever you need an array whose size changes: it keeps size and capacity, grows itself when full, knows its own length, and releases its memory automatically.

```cpp
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {3, 5, 7};
    v.push_back(9);  // grows by itself when it is full
    for (std::size_t i = 0; i < v.size(); ++i)  // std::size_t is the unsigned type v.size() returns
        std::cout << v[i] << " ";  // 3 5 7 9
}   // v releases its memory here
```

When `push_back` needs more room than the capacity, the vector allocates a new block and moves its elements there, so pointers and references to its elements dangle for the same reason as above. An append that fits in the existing capacity moves nothing, and those pointers stay valid.

---

## Cheat sheet

- **Data structure** = how data is organized; **algorithm** = a finite series of steps. **ADT** = what the operations do (the contract), not how they are stored. A stack ADT has `push`, `pop`, `top`; `push(3)`, `push(7)`, `pop()` leaves `[3]` and removes 7.
- **Find the maximum**: `maximum = a[0]`, loop `i = 1` to `n - 1`, replace when `a[i] > maximum`. Never start at 0 (fails for all-negative arrays); needs `n >= 1`; strict `>` keeps the first position on ties.
- **Error kinds**: syntax (compiler rejects), linker (declared but not defined), runtime (crash), logical (runs, wrong answer).
- **Arrays**: same type, side by side, indices `0` to `n - 1`, no bounds check (`a[n]` is undefined behavior). `a[i]` is one calculation, so indexed access is fast.
- **Partially filled**: `count` elements in a fixed capacity. Append `a[count++] = x;` if `count < CAP`; remove last `x = a[--count];` if `count > 0`.
- **Array parameters**: `int a[]` is really `int* a`; pass the length separately; `const int a[]` makes the elements read-only; `sizeof(a)` inside gives the pointer's size.
- **2D arrays**: `m[row][col]`, stored row-major, `[r][c]` at offset `r * COLS + c`. Parameters need the column count: `int a[][3]` is valid, `int a[][]` and `int a[2][]` are not.
- **Pointers**: `&x` is the address, `int* p = &x;` stores it, `*p` reads or writes `x`. In a declaration `*` makes a pointer; in an expression it dereferences.
- **Heap**: `new` objects live until `delete`; local variables die at scope end. Scope is not storage duration.
- **Pairs**: `new T` / `delete p;` and `new T[n]` / `delete[] p;`. After delete: set `p = nullptr;` (deleting null does nothing). Never read after delete, never delete twice, never lose the last pointer without deleting or handing it on (leak).
- **Dynamic array**: `int* a = new int[n]{};` (`{}` zero-fills). It can't grow in place.
- **Resize**: allocate bigger, copy, `delete[]` old, point at new, in that order. A resize function takes `int*&`. Doubling from 0 stays 0. When appending, grow only when `size == capacity`. Pointers saved into the old block dangle. In real code, `std::vector` does all of this.

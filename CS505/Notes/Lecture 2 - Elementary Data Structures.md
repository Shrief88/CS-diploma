---
tags: [cs505, cpp, adt, arrays, pointers, dynamic-memory]
course: "CS505"
lecture: 2
date: 2026-12-07
source: "Lecture 2 Elementary Data Structures.pdf"
---
# Lecture 2: Elementary Data Structures

> [!summary] One-line version
> An abstract data type describes the operations you can use. When you implement one with an array, **each allocation has a fixed length**. To grow it, you need a new block, a copy of the stored values and a pointer to the replacement.

Previous: [[Lecture 1 - Pointers]] · Next: [[Lecture 3 - Linked List]] · Problem solving: [[Lecture 2 - Problem Solving]]

> [!info] Where the material comes from
> The sections follow the slides through array resizing. The practice sheet's questions 6 to 10 are worked on [[Lecture 2 - Problem Solving]]. The class and template examples extend the slides for Q9 and Q10.

---

## 1. Data structures, algorithms and abstract data types

A **data structure** organizes values so you can access them. An **algorithm** gives the steps for a task. If you store scores in an array and scan for the highest score, the array is the structure and the scan is the algorithm.

An **abstract data type (ADT)** specifies the available operations and their behavior. In a stack, `push` adds at the top, `top` reads the most recent item and `pop` removes it. Push 3, push 7 and pop once. The top is now 3 whether the implementation uses array slots or linked nodes.

| Structure | How you access or connect the data |
|---|---|
| Array | Use an index to reach a slot. |
| Linked list | Follow a link from one node to the next. |
| Stack | Remove the most recently added item first (LIFO). |
| Queue | Remove the earliest remaining arrival first (FIFO). |
| Binary tree | Each node has at most two children. |
| Graph | Edges connect vertices. |

---

## 2. Finding the maximum

Start with the first value of a **nonempty** array. After each comparison, `best` holds the largest value you have visited.

| Index | Value | best after visiting |
|---|---|---|
| 0 | 4 | 4 |
| 1 | 9 | 9 |
| 2 | 2 | 9 |
| 3 | 7 | 9 |

To turn this into a program, specify the input and expected output, design the scan, then write and compile the C++ code. Test the result on cases that distinguish correct and incorrect algorithms. For example, a program that initializes `best` to zero compiles, but returns 0 for `{-8, -3}`. That test exposes a logic error. The scan needs one comparison per remaining element, so it takes O(n) time and O(1) extra space.

---

## 3. Fixed-size arrays and array parameters

An array stores elements of one type consecutively. Indexing counts from zero and takes O(1) time. For `int scores[5] = {11, 22, 33, 44, 55};`, `scores[2]` reads 33 and `scores[1] = 99;` replaces 22. Accessing `scores[5]` goes past the last slot and gives undefined behavior.

| Declaration inside a function | When the bound is chosen | Lifetime |
|---|---|---|
| `int scores[5];` | At compile time | This local array lasts until its block ends. |
| `int* scores = new int[n];` | At runtime | The allocated array lasts until you release it. |

The slides use “static array” for a fixed-size array. An ordinary local array like the first one has **automatic storage duration**. The C++ keyword `static` would change its lifetime.

The maximum scan from the slides takes the length separately. In a function parameter, `const int a[]` becomes `const int* a`. The pointer gives you access to the first element, and `const` prevents writing to the elements through it.

```cpp
// Requires n >= 1 and at least n elements in a.
int findMax(const int a[], int n) {
    int best = a[0];
    for (int i = 1; i < n; ++i) {
        if (a[i] > best) best = a[i];
    }
    return best;
}
```

---

## 4. Two-dimensional arrays

A two-dimensional array is an array of rows. In `int matrix[2][3] = {{1, 2, 3}, {4, 5, 6}};`, the second row starts at 4. The expression `matrix[1][2]` reads 6. In **row-major order**, row 0 occupies the first three slots, then row 1 occupies the next three. The element offset is `row * columns + column`.

You can use the same parameter form to sum one row. The `rowSum` example below is ours, not the slides'. The parameter `a[][3]` gives C++ the width of each row, so advancing by one row skips three integers. A function that visits every row also needs the row count.

```cpp
long long rowSum(const int a[][3], int row) {
    long long sum = 0;
    for (int col = 0; col < 3; ++col) sum += a[row][col];
    return sum;
}
```

Calling `rowSum(matrix, 1)` gives 15. When you compare row sums to find the first maximum, accept the first row even if its sum is negative. Replace it only when a later sum is strictly greater.

---

## 5. Addresses and pointers

As in [[Lecture 1 - Pointers]], `&x` gives the address of `x`. In the declaration `int* p = &x;`, the star declares a pointer. In the expression `*p`, it follows the pointer to the integer.

```mermaid
flowchart LR
    p["p holds the address of x"] --> x["x holds 45"]
```

If you write `*p = 20;`, the value in `x` changes to 20. The arrow still ends at the same object. Printing `p` shows an address that can vary between runs. Printing `*p` reads the current value of `x`.

---

## 6. Dynamic storage and ownership

A local pointer and the object it points to can have different lifetimes. When a local pointer goes out of scope, you lose that name. An object created with `new` stays allocated until its owner releases it. Losing the last pointer to such a block leaks the allocation.

```cpp
int* number = new int(8);
std::cout << *number;
delete number;
number = nullptr;
```

This prints 8 while the object is alive. Use `delete` for one object allocated with `new` and `delete[]` for an array allocated with `new[]`, even if the array contains one element.

> [!danger] Reading after deletion
> In the slide's debugging example, `*z = *h + *z` stores 14 from 9 and 5. Move the print **before** `delete z` to read 14. After deletion, reading through any pointer to that object or deleting the allocation again gives undefined behavior. Clearing one pointer leaves any other aliases dangling.

---

## 7. Dynamic arrays and resizing

You can choose an array's capacity at runtime with `new int[n]`. Once allocated, that block has exactly `n` slots. **Size** counts the values you currently store. **Capacity** counts all allocated slots, and `capacity - size` is the number of spare slots. Appending into spare space increases size by one.

To grow a full array, allocate the replacement first and copy the live elements while both blocks exist. Then release the old storage and update the owner's pointer. The slides call the allocated slot count `size`. Their `extendArray` function assumes a full array with positive capacity and a doubled capacity that fits in an `int`.

```cpp
void extendArray(int*& a, int& size) {
    int newSize = size * 2;
    int* b = new int[newSize]{};
    for (int i = 0; i < size; ++i)
        b[i] = a[i];
    delete[] a;
    a = b;
    size = newSize;
}
```

| Step | Capacity (`size`) | Slots in the caller's array |
|---|---:|---|
| Before the call | 2 | 4, 5 |
| After the call | 4 | 4, 5, 0, 0 |

The empty braces zero-initialize the new array. The loop copies 4 and 5 into its first two slots. The reference `int*& a` lets the assignment replace the caller's pointer, and `int& size` lets the function update the caller's capacity. Copying takes time proportional to the old capacity. When shrinking, copy only the elements that fit in the new block. If you need to revisit one of those elements, save its index before resizing and form its address again afterward. In ordinary C++ code, `std::vector<int>` manages allocation, growth and cleanup for you. A vector reallocation also invalidates pointers to its old elements.

---

## 8. Classes and templates in the practice sheet

A class can enforce the rules of an ADT. For a fixed-capacity log, keep the array and the count private. The count is also the index of the next unused slot. Check for a full log before an insertion and for an empty log before a removal. On failure the caller keeps the original log and output value. On success a removal can deliver a score through an `int&` parameter and return `true`.

A class template lets you write the operations once for several element types. In a `Pair<T>`, the constructor initializes two members of type `T`. A member declared `larger() const` can read both members on a const pair. Testing `first < second` picks the second only when it is larger, so the first wins a tie. To swap, save the first member before overwriting it with the second.

---

## Cheat sheet

- A stack removes the newest item and a queue removes the oldest. Their ADTs specify that order across implementations.
- Initialize a maximum from the first element of a nonempty input. Use strict comparison to preserve the first tied index.
- Valid array indices run from 0 through `n - 1`. Raw array parameters need the length separately.
- In `a[][C]`, moving down one row skips `C` elements. Index with `a[row][col]`.
- `&x` obtains an address. Writing to `*p` changes the live object at that address.
- Match `new` with `delete` and `new[]` with `delete[]`. Releasing a block invalidates every pointer into it.
- To grow, allocate, copy the stored elements, release the old block and replace the owner's pointer. Capacity grows before size changes.
- For a fixed-capacity log, `count == capacity` prevents an add and `count == 0` prevents a removal.
- A const member function can inspect a const object. A template parameter supplies the element type for each instantiation.

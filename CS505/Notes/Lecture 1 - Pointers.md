---
tags: [cs505, cpp, pointers, arrays, object-lifetime, templates]
course: "CS505"
lecture: 1
date: 2026-12-07
source: "Lecture 1 Pointers.pdf"
---
# Lecture 1: Pointers

> [!summary] One-line version
> A pointer stores an address. To trace a statement, ask **which object it changes**. Assigning to `p` changes the pointer's target, while assigning to `*p` changes the object at that target.

Next: [[Lecture 2 - Elementary Data Structures]] · Problem solving: [[Lecture 1 - Problem Solving]]

> [!info] Where the material comes from
> The sections follow the slides. Practice sheet questions 1 to 5 are worked on [[Lecture 1 - Problem Solving]]. The aliasing trace combines the slides’ copying and equality examples. The inclusive loop bound, first-maximum tie rule and counter identity check come from the sheet.

---

## 1. Addresses, declarations and dereferencing

An object occupies storage during its lifetime. If `x` is an integer, `&x` gives you its address and `int* p = &x;` stores that address in a separate object named `p`. The pointed-to type tells the compiler what kind of object you access through the pointer.

```mermaid
flowchart LR
    P["p holds &x"] --> X["x holds 37"]
```

In a declaration, `*` marks an individual variable as a pointer. In an expression, unary `*` follows the stored address. You can read or write the integer through that expression.

```cpp
int x = 37;
int* p = &x;
std::cout << *p << '\n';
*p = 85;
std::cout << x << '\n';
```

| Expression after the write | Type | What it gives you |
|---|---|---|
| `p` | `int*` | The address of `x` |
| `*p` | `int` (lvalue) | The integer `x`, whose value is now 85 |
| `&p` | `int**` | The address of the pointer variable itself |

> [!warning] Read each declaration separately
> In `int* p, q;`, only `p` is a pointer. Give each pointer its own declaration to make the types clear.

---

## 2. Initialization, aliasing and equality

Initialize a pointer with the address of a live object or with `nullptr` if it has no target yet. C++11 introduced `nullptr`. In C++17, an uninitialized local pointer such as `int* p;` has an indeterminate value. Assign to it before reading it. A pointer whose target has ended its lifetime is **dangling**.

Copying a pointer copies the address. Two pointers can now refer to the same object. Each pointer can still be reassigned independently.

```cpp
int a = 10, b = 20;
int* p = &a;
int* q = p;
*q = 50;
p = &b;
*p = 50;
```

| After | Target of `p` | Target of `q` | `a` | `b` |
|---|---|---|---:|---:|
| Initialization | a | a | 10 | 20 |
| `*q = 50` | a | a | 50 | 20 |
| `p = &b` | b | a | 50 | 20 |
| `*p = 50` | b | a | 50 | 50 |

At the end, `p == q` is false because the addresses identify different integers. Comparing their values with `*p == *q` gives true.

> [!danger] A non-null pointer can dangle
> The test `if (p)` rules out a null pointer. To dereference it, you also need to know its target is still alive and accessible.

---

## 3. Array arithmetic and traversal

Array elements occupy consecutive positions. In `int* p = a;`, the array expression converts to the address of its first element. Adding one advances by one element, a distance of `sizeof(*p)` bytes. For example, if an integer takes four bytes and the first address is 0x1000, the third element is at 0x1008.

```cpp
int a[] = {10, 20, 30};
int* end = a + 3;
int sum = 0;
for (int* p = a; p != end; ++p) {
    sum += *p;
}
```

| Iteration | Element read | Sum after addition |
|---|---|---:|
| 1 | `a[0]` = 10 | 10 |
| 2 | `a[1]` = 20 | 30 |
| 3 | `a[2]` = 30 | 60 |

The loop stops at the **one-past** position. Subtracting two pointers into this same array, including its one-past position, gives a signed element count of type `std::ptrdiff_t`. Here `end - a` is 3. For an inclusive range from `p` through `q` in the array, use `q + 1` as the stopping position.

> [!danger] Stay inside the arithmetic bounds
> You may form `a + 3` for this array, but dereferencing it has undefined behavior. Even forming `a + 4` goes outside the permitted range.

---

## 4. Pointer parameters and references

A function taking `int* p` receives its own copy of the address. Writing `*p = 100;` through a valid copy changes the caller's integer. Assigning another address to that copy affects only the parameter.

| Parameter | Call with `int x` or `int* q = &x` | Effect in the caller |
|---|---|---|
| `int* p` | `f(&x)` | `++*p` increments `x`. A caller can also pass `nullptr` if the function handles it. |
| `int& r` | `f(x)` | `++r` increments `x` through another name for it. |
| `int*& p` | `f(q)` | `p = nullptr` reassigns `q` itself. |

```cpp
void reset(int*& p) {
    p = nullptr;
}

int x = 5;
int* q = &x;
reset(q);
```

After the call, `q` is null and `x` still holds 5.

---

## 5. Returning a pointer to a live object

A search can return the address of a matching element in the caller's array. The caller supplies a nonnegative length and at least that many accessible elements.

```cpp
int* find(int* a, int n, int key) {
    for (int i = 0; i < n; ++i) {
        if (a[i] == key) return &a[i];
    }
    return nullptr;
}
```

For `int a[] = {4, 8, 12};`, searching for 8 returns `&a[1]`, the address of the second element. After checking the result, the caller can write through it while the array is alive. To search for the first maximum instead, keep a pointer to the best element so far and replace it only when you see a strictly larger value.

> [!danger] Returning a local address
> If `salary` is an ordinary local `double`, returning `&salary` leaves the caller with a dangling pointer. Return the salary by value when the caller only needs the number. For the slide's rate of 26.48 and 46.5 hours, the weekly pay is approximately 1231.32.

---

## 6. Pointers to structs and classes

Use dot to select a member of an object. Use arrow to select a member through a pointer to that object.

```cpp
struct Student {
    double gpa = 0.0;
};
Student student;
Student* p = &student;
p->gpa = 3.9;
```

Reading `student.gpa`, `(*p).gpa` or `p->gpa` now gives 3.9. The parentheses matter because dot binds more tightly than unary `*`.

| Declaration | Default member access | Access through a pointer |
|---|---|---|
| `struct Student` | Public | `p->gpa` can access the public field. |
| `class Counter` | Private | A public method such as `p->set(5)` can update a private field. |

Both forms support constructors, methods and explicit access specifiers. For an operation on two objects, compare their pointers to check whether they identify the same object before changing their fields.

---

## 7. Class templates and typed pointers

A class template describes a family of types. Instantiating it with `int` makes the stored value and the getter's result integers.

```cpp
template <typename T>
class Number {
    T num;
public:
    explicit Number(T n) : num(n) {}
    T get() const { return num; }
};

Number<int> n(7);
Number<int>* p = &n;
```

Here `p->get()` gives 7. A `Number<double>` can store 7.7. Its specialization is a different class, so its address cannot initialize a `Number<int>*`.

The slides' `Calculator<T>` stores two operands of type `T`. Its methods add, subtract, multiply or divide them and return a `T`. With `int`, `5 / 2` gives 2 because integer division discards the fractional part toward zero. With `double`, `5.0 / 2.0` gives 2.5. The calculator assumes a nonzero divisor and representable integer results.

---

## 8. Exclusive ownership with unique_ptr

A raw pointer can observe an object owned elsewhere. A `std::unique_ptr` owns its dynamically allocated target and deletes it when the owner goes out of scope.

```cpp
#include <memory>

void example() {
    auto owner = std::make_unique<int>(42);
    *owner += 1;
} // The owner deletes the integer here.
```

You can dereference the owner to access the integer. The standard library introduced `std::unique_ptr` in C++11 and `std::make_unique` in C++14.

---

## Cheat sheet

- `&x` gives the address of `x`. After `int* p = &x;`, `*p` accesses `x` and `&p` identifies the pointer variable.
- `q = p` copies an address. `*q = value` changes the shared target until the pointers are rebound.
- Initialize with `nullptr` when there is no target. Dereference only pointers to live, accessible objects.
- `p + n` moves by elements. Within an array, subtract pointers to count the elements between their positions.
- The one-past pointer marks the end of traversal. Stop before dereferencing it.
- `int* p` lets a function write through a copied address. `int*& p` also lets it redirect the caller's pointer.
- Return an element address only while its storage remains valid. Return an ordinary local scalar by value.
- `p->member` means `(*p).member`. Both obey the member's access rules.
- Include the template argument in the pointer type, as in `Number<int>*`. The argument also determines arithmetic in `Calculator<T>`.
- `std::make_unique<T>(...)` creates an exclusive owner that deletes its target at scope exit.

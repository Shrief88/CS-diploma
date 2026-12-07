---
tags: [cs505, cpp, pointers, pointer-arithmetic, references, templates]
course: "CS505"
lecture: 1
date: 2026-11-28
source: "Lecture 1 Pointers.pdf"
---
# Lecture 1: Pointers in C++

> [!summary] One-line version
> A pointer is an object that stores the **address** of another object. Almost every pointer bug comes from mixing up *which* of the two objects you are touching, or from using a target that is no longer alive.

Next: [[Lecture 2 - Object Oriented Data Types]]

> [!info] Where the material comes from
> Sections 1 to 8 follow the slides. Section 9 works through the practice sheet, questions 1 to 5. Ours, not the slides': the block-scope and `delete` examples in section 2, the pointer vs reference table and the optional-argument example in section 5.

---

## 1. Declarations and operators

```cpp
int x = 37;
int* p = &x;   // p holds x's address
*p = 85;       // x is now 85
```

Two separate objects, linked only by the address stored in `p`:

```mermaid
flowchart LR
    p["p<br/>value: 0x1000"] -->|points to| x["x (at 0x1000)<br/>value: 85"]
```

`T*` means "pointer to `T`". The pointed-to type decides what `*p` gives you and how far `p + 1` moves (section 4).

| Expression | Meaning |
|---|---|
| `x` | the int itself |
| `&x` | address of `x` |
| `p` | stored address (same as `&x`) |
| `*p` | the object `p` points to (`x`) |
| `&p` | address of the pointer variable itself |

> [!warning] `*` has two jobs
> In a declaration `int* p`, `*` means "pointer to". In an expression `*p`, it means "dereference". Same symbol, different roles.

**Declaration gotcha:** the `*` binds to each declarator, not the type.
```cpp
int* p, q;   // p is int*, q is a plain int
```
Declare one variable per line.

### Reading and writing through a pointer

```cpp
int num = 78;
int* p = &num;
std::cout << *p;   // read: 78
*p = 24;           // write: num is 24, p still holds &num
```

Writing through `p` changes the **target**. The address stored in `p` does not change.

> [!question]- Trace it
> ```cpp
> int x = 10; int* p = &x;
> *p += 5;   // x = 15
> x *= 2;    // x = 30
> std::cout << *p;
> ```
> **Answer:** `30`. `p` still points to `x`, so it sees the updated value.

---

## 2. Pointer states

```mermaid
stateDiagram-v2
    [*] --> Null: = nullptr
    Null --> Valid: p = &x
    Valid --> Dangling: x's lifetime ends
    Valid --> Null: p = nullptr
```

- **Null:** deliberately points at nothing. Initialise with `nullptr` (C++11). An uninitialised local pointer holds an indeterminate value, not `nullptr`.
- **Valid:** points to a live object.
- **Dangling:** the target is gone. `p != nullptr` will **not** catch this.
- Never dereference `nullptr` or a dangling pointer (undefined behaviour).

```cpp
int* p = nullptr;
int x = 7;
p = &x;
if (p != nullptr) std::cout << *p;   // guard against null
```

The null check only protects against **null**. It cannot detect a dangling pointer:

```cpp
int* p = nullptr;
{
    int x = 7;
    p = &x;
}                                    // x's lifetime ends here, p now dangles
if (p != nullptr) std::cout << *p;   // check passes, but *p is undefined behaviour
```

The same happens after `delete` (covered in [[Lecture 2 - Object Oriented Data Types]]), which is why you reset the pointer straight away:

```cpp
int* p = new int(7);
delete p;        // p still holds the old address (dangling)
p = nullptr;     // now the null check works for this pointer
```

Other pointers that held the same address stay dangling, so resetting one pointer is not a full fix.

---

## 3. Aliasing and copying

Copying a pointer copies the *address*, so both now refer to the same object.

```cpp
int a = 10, b = 20;
int* p = &a;
int* q = p;    // alias: q -> a
p = &b;        // retarget p only
*p = 99;       // b = 99; q STILL points to a
```

**Equality:** `p == q` compares addresses; `*p == *q` compares values.

```cpp
int a = 5, b = 5;
int* p = &a; int* q = &b;
p == q;     // 0  different addresses
*p == *q;   // 1  same values
```

---

## 4. Arrays and pointer arithmetic

- An array is consecutive elements. `int* p = a;` points to `a[0]`.
- `p + n` moves by **n elements**, i.e. `n * sizeof(*p)` bytes. You never count bytes yourself.
- `last - first` gives the number of **elements** between them (type `std::ptrdiff_t`). It is only valid for pointers into the same array.
- **One-past-the-end** (`a + size`) is legal to form and compare, but **never** to dereference. `a + size + 1` is already invalid.

```cpp
int a[] = {10, 20, 30, 40};
int* p = a;
++p;       // a[1] -> 20
p += 2;    // a[3] -> 40
```

Illustrative addresses (assuming `sizeof(int) == 4`):

| a[0] | a[1] | a[2] | a[3] |
|---|---|---|---|
| `0x1000` | `0x1004` | `0x1008` | `0x100C` |
| 10 | 20 | 30 | 40 |

The index goes up by 1 while the address goes up by 4.

### Subtraction counts elements

```cpp
int* first = a;        // 0x1000
int* last  = a + 3;    // 0x100C
last - first;          // 3 (elements), not 12 (bytes)
```

### Traversal

```cpp
int sum = 0;
for (int* p = a; p != a + 3; ++p) sum += *p;   // 60
```

> [!tip] Why one-past matters
> It gives loops a clean stop condition (`p != end`) without needing a valid element to compare against. The loop stops *before* dereferencing it.

> [!question]- Array practice
> ```cpp
> int a[] = {2,4,6}; int* p = a; int* q = p + 2; *p = 10;
> ```
> 1. `*q` = **6**
> 2. `q - p` = **2** elements
> 3. `a[0]` = **10**

---

## 5. Pointers and functions

**Pass-by-value copies the pointer**, but the copy still points to the same target.

```cpp
void set100(int* p) { if (p) *p = 100; }
int x = 0;
set100(&x);   // x == 100
```

| Goal | Signature | Effect |
|---|---|---|
| Modify the pointed-to object | `void f(int* p)` → `*p = 100` | caller's variable changes |
| Re-aim the caller's pointer | `void f(int*& p)` → `p = nullptr` | caller's pointer changes |

> [!question]- Does `reset(int* p) { p = nullptr; }` null the caller's pointer?
> **No.** It only changes the local copy. Use `int*&` ("reference to a pointer to int") to rebind the caller's pointer.

**Pointer vs reference parameter:** both can modify the caller's object, but a pointer can be **null** (an "optional" argument). A reference always names a real object.

```cpp
void setRef(int& r) { r = 100; }           // reference: no null check needed
void setPtr(int* p) { if (p) *p = 100; }   // pointer: must check for null

int x = 0;
setRef(x);         // x == 100
setPtr(&x);        // x == 100
setPtr(nullptr);   // legal: "no object", the function does nothing
```

| Aspect | Reference `int&` | Pointer `int*` |
|---|---|---|
| Can be null | No, must bind to a real object | Yes, check before `*p` |
| Caller passes | `x` | `&x` (or `nullptr`) |
| Can be re-aimed inside the function | No | Only the local copy (use `int*&` to re-aim the caller's) |
| Use when | the argument is **required** | the argument is **optional** |

An optional argument looks like this:

```cpp
void save(const std::string& msg, int* errorCode = nullptr) {
    if (errorCode) *errorCode = 42;   // report only if the caller asked for it
}
int code = 0;
save("hi");           // caller doesn't care about the code
save("hi", &code);    // caller wants it: code == 42
```

### Returning pointers

Safe only if the target outlives the function, for example pointing into the caller's array:

```cpp
int* find(int* a, int n, int key) {
    for (int i = 0; i < n; ++i)
        if (a[i] == key) return &a[i];
    return nullptr;   // not found
}
```
Precondition: `a` has at least `n` accessible elements.

> [!danger] Classic bug: returning the address of a local
> ```cpp
> double* badSalary() {
>     double salary = 26.48;
>     return &salary;   // salary dies at return
> }
> ```
> The returned pointer dangles, and dereferencing it is undefined behaviour. **Fix:** return the *value* when the caller just needs a value:
> ```cpp
> double hourlySalary() { return 26.48; }
> ```

---

## 6. Pointers to structs and classes

- `struct` members default to **public**; `class` members default to **private**. Otherwise they are the same.
- Member access:
  - object → `student.gpa`
  - pointer → `p->gpa`, equivalent to `(*p).gpa`
  - `*p.gpa` is a **bug**: `.` binds tighter than `*`.
- Access control still applies through a pointer: `p->set(5)` works on public methods, but private data stays private.

```cpp
Student student;
Student* p = &student;
student.gpa = 3.9;   // dot with an object
p->gpa      = 3.7;   // arrow with a pointer
```

---

## 7. Templates

A class template is one definition reused for many types. The compiler generates a separate class for each type used.

```cpp
template <typename T>
class Number {
    T num;
public:
    explicit Number(T n) : num(n) {}
    T get() const { return num; }
};

Number<int> a(7);        // distinct types:
Number<double> b(7.7);   // Number<int> != Number<double>
```

Operations follow the rules of `T`. The slides' calculator shows it with division:

```cpp
template <typename T>
class Calculator {
    T a, b;
public:
    Calculator(T x, T y) : a(x), b(y) {}
    T add() const      { return a + b; }
    T subtract() const { return a - b; }
    T multiply() const { return a * b; }
    T divide() const   { return a / b; }   // precondition: b != 0
};

Calculator<int>(5, 2).divide();          // 2: integer division drops the .5
Calculator<double>(5.0, 2.0).divide();   // 2.5
```

The template argument is part of the type, so a pointer must match it exactly:

```cpp
Number<int> n(7);
Number<int>* p = &n;       // fine: p->get() is 7
Number<double>* q = &n;    // compile error: incompatible pointer type
```

---

## 8. Ownership: `unique_ptr`

- **Raw pointers** are the plain `T*` pointers used in every section above. They are best for *observing* existing objects. They don't own anything, so they never free what they point to.
- **`std::unique_ptr`** expresses *exclusive ownership* of a dynamically allocated object, and frees it automatically. `unique_ptr` is C++11; `make_unique` is C++14.

```cpp
#include <memory>
auto p = std::make_unique<int>(42);
std::cout << *p;   // 42; freed automatically at scope exit
```

---

## 9. Practice sheet

### Q1: trace two aliases

```cpp
int a = 4, b = 9;
int* p = &a;
int* q = p;
*q += 3;       // 1
q = &b;        // 2
*p = *q - 2;   // 3
p = q;         // 4
*p += a;       // 5
```

| After line | `a` | `b` | `p` → | `q` → |
|---|---|---|---|---|
| 1 | 7 | 9 | `a` | `a` |
| 2 | 7 | 9 | `a` | `b` |
| 3 | 7 | 9 | `a` | `b` |
| 4 | 7 | 9 | `b` | `b` |
| 5 | 7 | 16 | `b` | `b` |

Line 3 writes `9 - 2 = 7` into `a`, which already held 7, so nothing visibly changes. Line 5 adds `a` (7) to `b` through `p`.

### Q2: pointer arithmetic on an array

```cpp
int a[] = {3, 5, 7, 9, 11};
int* p = a + 1;            // -> 5
int* q = a + 4;            // -> 11
*p = *q - *(p + 1);        // a[1] = 11 - 7 = 4
++p;                       // -> a[2] (7)
--q;                       // -> a[3] (9)
```

The array is now `{3, 4, 7, 9, 11}`. `q - p` is `1` element and `*p + *q` is `7 + 9 = 16`.

A pointer-only loop over `p` through `q` **inclusive** must stop at `q + 1`, the position just past the last element you want:

```cpp
int sum = 0;
for (int* it = p; it != q + 1; ++it) sum += *it;   // 7 + 9 = 16
```

### Q3: a pointer passed by value can't be re-aimed

```cpp
void move(int* p, int* target) { *p += 3; p = target; }

int x = 6, y = 10;
int* p = &x;
move(p, &y);
*p += 2;
```

`move` adds 3 to `x` through its copy of the pointer, then re-aims only that copy. The caller's `p` still points to `x`, so the last line also lands on `x`: **x = 11, y = 10, `p` → `x`**.

Changing the first parameter to `int*& p` makes it an alias of the caller's pointer. Now `move` adds 3 to `x`, re-aims the caller's `p` at `y`, and the last line adds 2 to `y`: **x = 9, y = 12, `p` → `y`**.

### Q4: return the address of an element, not of a local

The broken version copies the largest value into a local `best` and returns `&best`: the same dangling bug as `badSalary()` in section 5. Return a pointer into the caller's array instead:

```cpp
int* findMax(int* first, int n) {
    if (n == 0) return nullptr;          // empty array: no element to point to
    int* best = first;
    for (int* it = first + 1; it != first + n; ++it)
        if (*it > *best) best = it;      // strict > keeps the first maximum
    return best;
}
```

For `{4, 9, 2, 9}`, `findMax` returns `&a[1]`, the first 9. Setting `*findMax(a, 4) = 0` gives `{4, 0, 2, 9}`.

### Q5: transfer between two objects

Here `Counter` is the sheet's own `struct Counter { int value; };`, not the slides' class.

```cpp
void transfer(Counter* from, Counter* to, int amount) {
    if (!from || !to || from == to || amount <= 0 ||
        amount > from->value) return;    // reject every invalid case first
    from->value -= amount;
    to->value += amount;
}
```

`from == to` compares addresses, so it rejects a transfer from an object to itself (section 3).

| Call | Result | `items` |
|---|---|---|
| start | | `{3, 7, 5}` |
| `transfer(&items[1], &items[0], 4)` | succeeds | `{7, 3, 5}` |
| `transfer(&items[1], &items[2], 6)` | fails: `items[1]` has only 3 | `{7, 3, 5}` |

---

## Cheat sheet

- `int* p = &x;`: `p` holds `x`'s address, `*p` is `x` itself, `&p` is the pointer's own address.
- `int* p, q;` makes only `p` a pointer. Declare one variable per line.
- States: null (`nullptr`), valid, dangling. `p != nullptr` catches null, never dangling. After `delete p;` write `p = nullptr;`.
- `q = p` copies the address, so both alias one object. `p == q` compares addresses, `*p == *q` compares values.
- `p + n` moves n **elements** (`n * sizeof(*p)` bytes). `q - p` counts elements, for pointers into the same array only.
- One-past (`a + n`) may be formed and compared, never dereferenced: `for (int* p = a; p != a + n; ++p)`.
- `f(int* p)` can change `*p` but not the caller's pointer. `f(int*& p)` can re-aim it.
- Reference parameter: the argument is required. Pointer parameter: it is optional (`nullptr`), so check it first.
- Return a pointer only to something that outlives the call, never `&local`. If the caller needs a value, return the value.
- `p->m` is `(*p).m`; `*p.m` is a bug. `struct` defaults to public, `class` to private.
- `Number<int>` and `Number<double>` are different types. Operations follow `T`'s rules: `5 / 2` is `2` for `int`.
- `std::make_unique<T>(...)` owns the object and frees it at scope exit. Raw pointers only observe.

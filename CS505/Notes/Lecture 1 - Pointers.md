---
tags: [cs505, cpp, pointers, references, structs, templates]
course: "CS505"
lecture: 1
date: 2026-12-10
source: "Lecture 1 Pointers.pdf"
---
# Lecture 1: Pointers

> [!summary] One-line version
> A pointer is a separate object that **stores the address of another object**. `*p` reaches that object, so a write through the pointer changes the original. Most pointer bugs come from forgetting which of the two you changed, the pointer or its target, or from using a target that no longer exists.

Next: [[Lecture 2 - Elementary Data Structures]] · Problem solving: [[Lecture 1 - Problem Solving]]

> [!info] Where the material comes from
> The sections follow the slides: pointer basics, arrays and pointer arithmetic, functions and lifetimes, then structs, classes and templates. The practice sheet's questions 1 to 5 are worked on [[Lecture 1 - Problem Solving]]. The `main` functions around the slides' snippets are ours, so every example runs on its own. The `a[i]` and `*(a + i)` equivalence and the `if (p)` test are explained here because the sheet relies on them.

---

## 1. Values, objects and addresses

`int x = 37;` creates an **object**: a piece of memory, named `x`, that holds the value `37`. While the object exists, its memory sits at a fixed place, and that place has a number called its **address**.

Most of the time you use the name and never think about the address. You need addresses once two parts of a program must work on the *same* object: a function that changes its caller's variable, or (from [[Lecture 3 - Linked List]] on) a node that has to find the next node. A copy of the value isn't enough there, because changing a copy leaves the original alone.

A **pointer** is an object whose value is an address. `int* p = &x;` creates a second object, `p`, and stores the address of `x` in it.

```cpp
int x = 37;
int* p = &x;
```

```mermaid
flowchart LR
    p["p<br/>value: 0x1000"] --> x["x at 0x1000<br/>value: 37"]
```

The diagram above puts `x` at the made-up address `0x1000`. Real addresses depend on the machine and can change between runs. What matters is that `p` and `x` are two separate boxes, and the address stored in `p` connects them.

> [!tip] Two boxes and an arrow
> Draw every pointer as its own box with an arrow to its target. When code assigns to `p`, move the arrow. When code assigns to `*p`, change the number in the target's box. Almost every pointer trace in this course is one of those two moves.

---

## 2. Declaring pointers

`T*` means "pointer to `T`". An `int*` holds the address of an `int`, a `double*` the address of a `double`.

```cpp
int* p = nullptr;
char* ch = nullptr;
double* rate = nullptr;
```

The pointed-to type matters. It tells C++ what type `*p` has, so reading or writing the target uses the right size and meaning, and it tells pointer arithmetic (section 6) how far to move.

`nullptr` means "points to no object". Section 4 explains why you should start pointers there instead of leaving them unset.

> [!warning] The star belongs to each name
> `int* p, q;` declares `p` as a pointer to `int` and `q` as a plain `int`. The spacing doesn't matter: the `*` attaches to the name after it, not to `int`. Declare one pointer per line (`int* first = nullptr;` then `int* second = nullptr;`) so the types are obvious.

---

## 3. Address-of and dereferencing

Two operators do all the work:

- `&x` (**address-of**) gives the address of `x`.
- `*p` (**dereference**) follows the address in `p` and gives you the object it points to.

The same `*` symbol also appears in declarations. In `int* p = &x;` the star says "`p` is a pointer". In the statement `*p = 24;` the star says "follow `p`". Read the star by where it appears.

### Reading and writing through a pointer

`*p` *is* the target object, so you can read it and assign to it. Reading gives the target's value; assigning changes the target. The address stored in `p` stays the same either way.

```cpp
#include <iostream>

int main() {
    int x = 37;
    int* p = &x;
    std::cout << *p << "\n";  // reads x: 37
    *p = 85;                  // writes x
    std::cout << x << "\n";   // 85
}
```

Both `*p` and `x` name the same integer, so after `*p = 85` reading `x` gives `85`.

Here is the same move as a picture, with `int num = 78; int* p = &num;` followed by `*p = 24;`. The arrow stays where it was; only the number in the target's box changes.

```mermaid
flowchart LR
    subgraph before["before *p = 24"]
        p1["p<br/>0x1000"] --> n1["num at 0x1000<br/>78"]
    end
    subgraph after["after *p = 24"]
        p2["p<br/>0x1000"] --> n2["num at 0x1000<br/>24"]
    end
```

### `p`, `*p` and `&p`

With `int x = 85; int* p = &x;` there are three different things you can print:

| Expression | What it is | Example value |
|---|---|---|
| `p` | the address stored in `p` (the address of `x`) | `0x1000` |
| `*p` | the object `p` points to, `x` | `85` |
| `&p` | the address of the pointer object itself | `0x2000` |

`p` is an object too, so it has its own address. The addresses you see printed vary between runs; only `*p` is predictable.

```cpp
int x = 10;
int* p = &x;
*p += 5;
x *= 2;
std::cout << *p;
```

> [!question]- Trace it: what does this print?
> `*p += 5` makes `x` 15. `x *= 2` makes it 30. `p` still points to `x`, so `*p` prints **30**. Both lines change the same object; they just name it differently.

---

## 4. Null, valid and dangling pointers

Before you dereference a pointer, ask which of these states it is in:

| State | Meaning | Safe to dereference? |
|---|---|---|
| **Null** | holds `nullptr`: deliberately points to no object | no |
| **Valid** | holds the address of an object that still exists | yes |
| **One-past** | points just past the last element of an array (section 6) | no, but you may hold and compare it |
| **Dangling** | holds the address of an object whose lifetime has ended (for example, a local variable after its function returns; see section 8) | no |

A local pointer you declare without a value (`int* p;`) is in none of these states. Its value is garbage, and even *reading* it, for example to test `if (p)`, is **undefined behavior**: the language makes no promise about what happens. That is why you initialize pointers to `nullptr` when you have no target yet: a null pointer is a value you can test for.

```cpp
#include <iostream>

int main() {
    int* p = nullptr;
    int x = 7;
    p = &x;
    if (p != nullptr) {
        std::cout << *p;  // 7
    }
}
```

You can write the test as `if (p)` too. A pointer converts to `false` when it is null and to `true` otherwise, so `if (p)` means "if `p` is not null" and `!p` means "`p` is null".

> [!danger] `if (p)` checks for null, nothing more
> Dereferencing `nullptr` is undefined behavior, and on most systems the program crashes. But a non-null pointer isn't automatically safe either: `if (p)` can't tell you that the target still exists or that there is an element there. The one-past pointer is a non-null pointer you must not dereference. A dangling pointer is worse, because no test on the pointer can tell that its target is gone, and reading through it may return garbage or seem to work. Section 8 shows the most common way to create one.

---

## 5. Aliasing and reassignment

### Copying a pointer creates an alias

`int* q = p;` copies the *address*, not the integer. Now two pointers point to the same object; each is an **alias** for it.

```cpp
int x = 10;
int* p = &x;
int* q = p;  // copies the address
*q = 50;     // *p is now 50 too
```

```mermaid
flowchart LR
    p["p<br/>&x"] --> x["x<br/>50"]
    q["q<br/>&x"] --> x
```

### Reassigning a pointer changes only that pointer

Assigning a new address to `p` moves `p`'s arrow. It doesn't move any other pointer, even one that was copied from `p`.

```cpp
#include <iostream>

int main() {
    int a = 10, b = 20;
    int* p = &a;
    int* q = p;   // q points to a
    p = &b;       // p moves to b; q stays on a
    *p = 99;      // writes b
    std::cout << a << " " << b << " " << *q;  // 10 99 10
}
```

| After | `a` | `b` | `p` points to | `q` points to |
|---|---|---|---|---|
| `int* p = &a;` | 10 | 20 | `a` | |
| `int* q = p;` | 10 | 20 | `a` | `a` |
| `p = &b;` | 10 | 20 | `b` | `a` |
| `*p = 99;` | 10 | 99 | `b` | `a` |

### `p == q` compares addresses

`p == q` asks "do they point to the same object?". `*p == *q` asks "are the two targets' values equal?". Two different objects can hold the same value.

```cpp
#include <iostream>

int main() {
    int a = 5, b = 5;
    int* p = &a;
    int* q = &b;
    std::cout << (p == q) << "\n";    // 0: different objects
    std::cout << (*p == *q) << "\n";  // 1: equal values
}
```

`std::cout` prints `true` as `1` and `false` as `0`.

```cpp
int a = 1, b = 2;
int* p = &a;
int* q = &b;
q = p;
*q = 7;
```

> [!question]- Trace it: what are `a`, `b`, and each pointer's target?
> `q = p` moves `q` to `a`. `*q = 7` writes `a`. Final state: `a = 7`, `b = 2`, and both pointers point to `a`.

---

## 6. Arrays and pointer arithmetic

### Array elements sit next to each other

An array's elements are stored one after another with no gaps. When you use the array's name where a pointer is expected, you get a pointer to its first element: `int* p = a;` is the same as `int* p = &a[0];`.

```cpp
int a[] = {10, 20, 30, 40};
int* p = a;  // points to a[0]
```

With `sizeof(int) == 4` (a common size, but the slides stress it depends on the system), the addresses could look like this:

| Element | `a[0]` | `a[1]` | `a[2]` | `a[3]` |
|---|---|---|---|---|
| Address | `0x1000` | `0x1004` | `0x1008` | `0x100C` |
| Value | 10 | 20 | 30 | 40 |

> [!note] Neighbors, not links
> The slides draw arrows between the array cells to show their order. An array has no arrows inside it: each element is simply the next one in memory. Elements that point to the next element are the linked list of [[Lecture 3 - Linked List]].

### `p + n` moves by elements, not bytes

Adding `n` to a pointer moves it `n` **elements** forward. The compiler multiplies by the element size for you, so the byte distance is `n * sizeof(*p)`. On the table above, `a + 2` is `0x1008`, which is `a[2]`.

```cpp
#include <iostream>

int main() {
    int a[] = {10, 20, 30, 40};
    int* p = a;
    ++p;                      // a[1]
    std::cout << *p << "\n";  // 20
    p += 2;                   // a[3]
    std::cout << *p << "\n";  // 40
}
```

This is also what array indexing does. `a[i]` means `*(a + i)`, and it works on any pointer into an array: if `p` points to `a[1]`, then `*(p + 1)` and `p[1]` are both `a[2]`.

The parentheses matter. With `a = {10, 20, 30, 40}` and `p` pointing to `a[1]`, `*(p + 1)` moves one element and then reads, giving `30`. `*p + 1` reads `*p` first (`20`) and then adds 1 to the value, giving `21`.

### `q - p` counts elements

Subtracting two pointers into the same array gives the signed difference of their indices, measured in elements. Below, `first` is at index 0 and `last` at index 3, so `last - first` is `3`. The result has the signed type `std::ptrdiff_t`, so `auto` is a convenient way to store it.

```cpp
int a[] = {10, 20, 30, 40};
int* first = a;
int* last = a + 3;
auto distance = last - first;  // 3
```

Only subtract pointers into the same array. Two separate variables have no defined distance.

### The one-past pointer

For an array of `n` elements, a pointer may point to any element **or to the position just past the last one** (`a + n`). That one-past pointer is valid to hold, compare and subtract, which is what makes it a good loop end. It points to no element, so you must never dereference it. Moving further, to `a + n + 1`, is already undefined behavior even if you never read through it.

```cpp
int a[] = {10, 20, 30};
int* end = a + 3;  // valid: one past the end
// *end;           // invalid: no element there
// a + 4;          // invalid: beyond one-past
```

### Traversal with a pointer

Combine the pieces: start at `a`, stop when you reach the one-past pointer, and move one element per step.

```cpp
#include <iostream>

int main() {
    int a[] = {10, 20, 30};
    int sum = 0;
    for (int* p = a; p != a + 3; ++p) {
        sum += *p;
    }
    std::cout << sum;  // 60
}
```

| Step | `p` points to | `*p` | `sum` after |
|---|---|---|---|
| 1 | `a[0]` | 10 | 10 |
| 2 | `a[1]` | 20 | 30 |
| 3 | `a[2]` | 30 | 60 |
| check | `a + 3` (one past) | not read | loop stops |

Each pass reads one real element. The loop compares `p` against the one-past pointer and stops before it would dereference it.

```cpp
int a[] = {2, 4, 6};
int* p = a;
int* q = p + 2;
*p = 10;
```

> [!question]- Trace it: what are `*q`, `q - p`, and `a[0]`?
> `q` points to `a[2]`, so `*q` is **6**. `q - p` is **2** elements. `*p = 10` wrote `a[0]`, so `a[0]` is **10**.

---

## 7. Pointers as function parameters

### A function can change its caller's object

A plain parameter such as `int n` or `int* p` is passed **by value**: the parameter is a copy of the argument. If you pass an `int`, the function changes its own copy and the caller sees nothing. If you pass a pointer, the function gets a copy of the *address*, and that copy still points to the caller's object.

```cpp
#include <iostream>

void set100(int* p) {
    if (p) *p = 100;  // skip a null pointer
}

int main() {
    int x = 0;
    int* p = &x;
    set100(p);
    std::cout << x;  // 100
}
```

```mermaid
flowchart LR
    cp["caller p<br/>&x"] --> x["shared x<br/>100"]
    pp["parameter p<br/>&x"] --> x
```

The caller's pointer and the parameter are two pointer objects holding the same address. Writing through either one changes `x`.

### Rebinding the copy doesn't reach the caller

Because the parameter is a copy, assigning a new address to it moves only the copy's arrow.

```cpp
#include <iostream>

void reset(int* p) {
    p = nullptr;  // changes the local copy only
}

int main() {
    int x = 5;
    int* q = &x;
    reset(q);
    std::cout << (q == &x);  // 1: q still points to x
}
```

### `int*&` lets the function move the caller's pointer

To change *which object* the caller's pointer points to, take the pointer by reference. `int*& p` reads right to left: "`p` is a reference to a pointer to `int`". A **reference** is another name for an existing object, so here `p` *is* the caller's pointer, not a copy.

```cpp
#include <iostream>

void reset(int*& p) {
    p = nullptr;  // changes the caller's pointer
}

int main() {
    int x = 5;
    int* q = &x;
    reset(q);
    std::cout << (q == nullptr);  // 1
}
```

| Parameter | `*p = ...` changes | `p = ...` changes |
|---|---|---|
| `int* p` | the caller's target | only the local copy |
| `int*& p` | the caller's target | the caller's pointer |

> [!warning] Writing through a pointer is not moving it
> You might expect `p = nullptr;` (or `p = &other;`) inside a function to move the caller's pointer. With an `int*` parameter it doesn't: only `*p = ...` reaches the caller. Ask "does the caller need a new value in its object, or a new target for its pointer?". The second needs `int*&`.

### Pointer or reference parameter?

Both an `int*` and an `int&` parameter let a function change the caller's integer.

```cpp
#include <iostream>

void byPointer(int* p) {
    if (p) ++(*p);  // increments the int p points to, not p
}

void byReference(int& x) {
    ++x;
}

int main() {
    int n = 4;
    byPointer(&n);   // n == 5
    byReference(n);  // n == 6
    std::cout << n;  // 6
}
```

The difference is in the call and in what "nothing" means. A reference always names an existing object, and the caller just writes `n`. A pointer parameter needs `&n` at the call, but it can also receive `nullptr`, so it suits an **optional** target. That is why `byPointer` checks `if (p)` and `byReference` doesn't need to. The parentheses in `++(*p)` make it clear that the target is incremented; `++*p` means the same, but is easy to misread.

---

## 8. Returning pointers and object lifetimes

### Return a pointer only to an object that outlives the call

A function can return the address of an element in the caller's array. The result stays valid as long as that array exists.

```cpp
#include <iostream>

int* find(int* a, int n, int key) {
    for (int i = 0; i < n; ++i)
        if (a[i] == key) return &a[i];
    return nullptr;  // not found
}

int main() {
    int a[] = {4, 8, 12};
    int* hit = find(a, 3, 8);
    if (hit) std::cout << *hit;  // 8
}
```

`find` assumes `a` has at least `n` elements; the function can't check that for you. It returns `nullptr` for "not found", so the caller must test the result before dereferencing it. Because `hit` points into `a`, `*hit = 0;` would change `a[1]` in the caller's array.

### A pointer to a local variable dangles

An ordinary local variable lives only until its function returns. Returning its address hands the caller a dangling pointer.

```cpp
double* badSalary() {
    double salary = 26.48;
    return &salary;  // dangling: salary dies when the function returns
}
// Never dereference the result.
```

Returning the address doesn't extend `salary`'s life. Reading `*badSalary()` is undefined behavior: it may print `26.48` once by luck and garbage the next time. Most compilers warn about this line.

When the caller needs a value, return the value:

```cpp
#include <iostream>

double hourlySalary() {
    return 26.48;
}

int main() {
    double hours = 46.5;
    double weekly = hours * hourlySalary();
    std::cout << weekly;  // about 1231.32
}
```

The result is "about" `1231.32` because `double` stores most decimals in binary with a tiny rounding error.

> [!danger] Returning `&local`
> Any `return &x;` where `x` is an ordinary local variable (declared in the function without `static`) or a parameter passed by value returns a dangling pointer, because `x` is destroyed when the function returns. Return the value instead, or return the address of something the caller owns, like an element of the caller's array.

---

## 9. Structs, classes and the arrow operator

### `struct` versus `class`

Both group data and functions into one type. The difference you will meet in this course is the **default member access**: members of a `struct` are public until you say otherwise, and members of a `class` are private.

```cpp
struct Student {
    double gpa = 0.0;  // public
};

class Record {
    double gpa = 0.0;  // private
};
```

Code outside `Record` can't read or write its `gpa`. Both kinds can have constructors, member functions, and explicit `public:` and `private:` sections.

### Dot for objects, arrow for pointers

With an object, use `.` to reach a member. With a pointer to an object, use `->`. `p->gpa` means `(*p).gpa`: follow `p`, then take the member.

```cpp
#include <iostream>

struct Student {
    double gpa = 0.0;
};

int main() {
    Student student;
    Student* p = &student;
    student.gpa = 3.9;  // object: dot
    (*p).gpa = 3.8;     // dereference, then dot
    p->gpa = 3.7;       // the same thing, shorter
    std::cout << student.gpa;  // 3.7
}
```

```mermaid
flowchart LR
    p["p<br/>&student"] --> s["student<br/>gpa: 3.7"]
```

`p` points to the whole `Student` object; `->gpa` picks one field inside it.

> [!warning] `*p.gpa` doesn't compile
> The dot binds more tightly than `*`, so `*p.gpa` means `*(p.gpa)`. `p` is a pointer and has no member `gpa`, so the compiler rejects it. Write `(*p).gpa` or, better, `p->gpa`.

### Access rules still apply through a pointer

A pointer doesn't bypass `private`. Through a `Counter*` you can call the public member functions and nothing else.

```cpp
#include <iostream>

class Counter {
    int x = 0;  // private
public:
    void set(int value) { x = value; }
    int get() const { return x; }
};

int main() {
    Counter c;
    Counter* p = &c;
    p->set(5);
    std::cout << p->get();  // 5
    // p->x = 7;            // error: x is private
}
```

The `const` after `get()` promises that `get` doesn't change the object.

---

## 10. Class templates

Suppose you want a small class that stores one number. You would write it once for `int`, again for `double`, and again for every other type, with identical code. A **class template** lets you write it once with a placeholder type `T`:

```cpp
template <typename T>
class Number {
    T num;
public:
    explicit Number(T n) : num(n) {}
    T get() const { return num; }
};
```

`T` is a **type parameter**. `: num(n)` is a member initializer list: it initializes `num` from the constructor's argument before the body runs. `explicit` stops the compiler from silently turning a plain `7` into a `Number<int>`.

### Instantiation

When you write `Number<int>`, the compiler generates a concrete class with every `T` replaced by `int`. That is called **instantiation**.

```cpp
Number<int> a(7);       // a Number<int> holding 7
Number<double> b(7.7);  // a Number<double> holding 7.7
```

`Number<int>` and `Number<double>` come from the same definition but are **different types**.

### The type argument changes the behavior

The template's code uses the operators of `T`, so the same line can behave differently for different types. Division shows it clearly:

```cpp
#include <iostream>

template <typename T>
class Calculator {
    T a, b;
public:
    Calculator(T x, T y) : a(x), b(y) {}
    T add() const { return a + b; }
    T subtract() const { return a - b; }
    T multiply() const { return a * b; }
    T divide() const { return a / b; }  // requires b != 0
};

int main() {
    Calculator<int> a(5, 2);
    Calculator<double> b(5.0, 2.0);
    std::cout << a.divide() << "\n";  // 2
    std::cout << b.divide() << "\n";  // 2.5
}
```

```mermaid
flowchart LR
    t["template Calculator#lt;T#gt;"] --> i["Calculator#lt;int#gt;<br/>divide: 5 / 2 = 2"]
    t --> d["Calculator#lt;double#gt;<br/>divide: 5.0 / 2.0 = 2.5"]
```

One template, two concrete classes: the compiler writes `Calculator<int>` and `Calculator<double>` separately, each with its own `divide`.

Integer division drops the fractional part (toward zero), so `5 / 2` is `2`. `double` division keeps it: `2.5`. The class doesn't check its inputs, so the caller must make sure `b` is nonzero before `divide()` and that integer results fit in `T`.

### Pointers to template instances

A pointer's type includes the template argument. A `Number<int>*` can point to a `Number<int>` and nothing else.

```cpp
Number<int> n(7);
Number<int>* p = &n;
std::cout << p->get();  // 7
// Number<double>* q = &n;  // error: incompatible pointer type
```

```cpp
Calculator<int> c(7, 2);
std::cout << c.divide() << " " << c.subtract();
```

> [!question]- What does this print?
> `7 / 2` with `int` is `3` (the `.5` is dropped), and `7 - 2` is `5`. It prints **3 5**.

---

## 11. Ownership with `unique_ptr`

The pointers in this lecture **observe** objects that something else created and will destroy: a local variable, an array element. From [[Lecture 2 - Elementary Data Structures]] on, you will also create objects with `new` and must remember to free them with `delete`. Forgetting leaks memory; deleting the same object twice is undefined behavior and often crashes.

`std::unique_ptr` (from `<memory>`) is the standard library's answer. It is the **only owner** of one dynamically created object (exclusive ownership) and destroys it automatically when the `unique_ptr` goes out of scope.

```cpp
#include <iostream>
#include <memory>

int main() {
    auto p = std::make_unique<int>(42);  // p is a std::unique_ptr<int>
    std::cout << *p;                     // 42
}   // p goes out of scope here and frees the int
```

`std::make_unique<int>(42)` creates an `int` holding 42 and returns a `std::unique_ptr<int>` that owns it. You dereference it like a **raw pointer** (a plain pointer like `int*`). The slides mark this as an extension: the course's data structures use raw pointers so you can see every step, but in real code an owning pointer is usually a `unique_ptr`.

---

## Cheat sheet

- **Pointer**: an object holding an address. `int* p = &x;` then `*p` is `x`. `p`, `*p` and `&p` are the address of `x`, the value of `x`, and the address of `p`.
- **Two moves**: `p = ...` changes where `p` points; `*p = ...` changes the target. Copying a pointer (`q = p`) makes an alias; reassigning one alias doesn't move the other.
- **Declarations**: `int* p, q;` makes only `p` a pointer. One pointer per line.
- **States**: null (`nullptr`), valid, one-past (hold and compare only), dangling (target dead). `if (p)` only checks for null. Never dereference null, one-past or dangling pointers. Start pointers at `nullptr`; an uninitialized pointer can't even be tested.
- **Equality**: `p == q` compares addresses; `*p == *q` compares values.
- **Arithmetic**: `p + n` moves `n` elements (`n * sizeof(*p)` bytes). `a[i]` is `*(a + i)`. `q - p` is the difference in elements (`std::ptrdiff_t`), only within one array.
- **Bounds**: `a + n` (one past the end) may be held and compared, never dereferenced. Loop: `for (int* p = a; p != a + n; ++p)`.
- **Parameters**: `int* p` copies the address (`*p` reaches the caller, `p = ...` doesn't). `int*& p` lets the function move the caller's pointer. `int&` always names an object; `int*` can be `nullptr` for "optional".
- **Returning**: return addresses only of objects that outlive the call (caller's array element). `return &local;` dangles for an ordinary local. Return `nullptr` for "not found" and check it.
- **Members**: `.` on objects, `->` on pointers. `p->m` is `(*p).m`; `*p.m` doesn't compile. `struct` members default to public, `class` members to private; a pointer still obeys `private`.
- **Templates**: `template <typename T> class X {...};` and `X<int>`, `X<double>` are distinct types. `Calculator<int>(5, 2).divide()` is `2`, `<double>` gives `2.5`. `X<int>*` can't point to an `X<double>`.
- **`unique_ptr`**: `auto p = std::make_unique<int>(42);` gives a `std::unique_ptr<int>`, the object's only owner, which frees it at scope exit.

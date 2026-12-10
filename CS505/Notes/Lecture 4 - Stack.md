---
tags: [cs505, cpp, stack, lifo, linked-stack, postfix, backtracking]
course: "CS505"
lecture: 4
date: 2026-12-10
source: "Lecture 4 Stack.pdf"
---
# Lecture 4: Stack

> [!summary] One-line version
> A stack is a list where every insertion (**push**) and every removal (**pop**) happens at the same end, the **top**, so the last element pushed is the first one popped (**LIFO**). An array stack keeps the top as an index that moves up and down; a linked stack keeps it as the head node of a linked list. That one rule is enough to check brackets, evaluate and build postfix expressions, convert numbers between bases, and backtrack through a maze.

Previous: [[Lecture 3 - Linked List]] · Next: [[Lecture 5 - Queue]] · Problem solving: [[Lecture 4 - Problem Solving]]

> [!info] Where the material comes from
> The sections follow the slides. The practice sheet's questions 16 to 20 are worked on [[Lecture 4 - Problem Solving]].
> Ours: the member function bodies the slides declare but don't write (the array stack's `pop`, `stackTop`, copy constructor and destructor, and all of `StackL`), the copy assignment operator in `Stackt`, the two deleted copy operations in `StackL`, the exceptions on a full or empty stack, section 6 on `std::stack`, and the C++ programs and traces in sections 7 to 11. The slides list decimal to hexadecimal and infix to postfix as self study and give no algorithm for them; sections 9 and 10 fill that in.
> Slide errors corrected: the header slides name the class `Stackt` with members `stack`, `MaxSize`, `stackIsEmpty` and `stackIsFull`, but the code slides call it `Stack` with `st`, `SIZE`, `isEmpty` and `isFull`. These notes use the header's names. The constructor slide's `Stack<T>::Stack()` only initializes `top` and leaves the array allocation that the header's `Stackt(int)` implies unexplained, `push` keeps writing after it prints "Stack is full" (section 4), the usage example calls `pop()` as if it returned a value although it is declared `void pop(Type &)`, and the postfix algorithm says to use a stack of characters, which can't hold multi-digit or negative results such as `-15` as digit characters (section 8). The linked push slide's "before" picture already labels the new node "TOP", although `top` only moves to it in the last step (section 5). The headers also place their `#include "...cpp"` line after `#endif`; here it is inside the guard.

---

## 1. What a stack is

A stack is a simple container: a linear list of elements where you are only allowed to touch one end. That end is called the **top**. Adding an element at the top is a **push**, and removing the element at the top is a **pop**. You never reach into the middle.

Because both operations use the same end, the element you pop is always the one pushed most recently. This order is called **last in, first out (LIFO)**. Think of a pile of plates: you put a clean plate on the pile and take the next plate from the same place.

```mermaid
flowchart TB
    T["30  ← top"] --- B["20"] --- C["10  (pushed first)"]
```

A push moves the top up by one element, and a pop moves it down by one. Pushing `40` onto a stack holding `30, 20` (with `30` on top) puts `40` on top (`40, 30, 20`), and a pop removes `40` again, leaving `30, 20`.

Here is the slides' worked example: start with an empty stack of integers and run `push(4)`, `push(9)`, `pop()`, `push(2)`, `push(7)`, `pop()`.

| Step | Operation | Value popped | Stack (bottom to top) |
|---|---|---|---|
| 1 | `push(4)` | | `4` |
| 2 | `push(9)` | | `4, 9` |
| 3 | `pop()` | `9` | `4` |
| 4 | `push(2)` | | `4, 2` |
| 5 | `push(7)` | | `4, 2, 7` |
| 6 | `pop()` | `7` | `4, 2` |

The two pops return `9` and then `7`, and the final stack has `2` on top of `4`.

> [!warning] Say which end is the top
> The slides write a stack with the top first (`[9,4]` means 9 is on top), while the practice sheet writes it with the top last (`[4, 9]` means 9 is on top). These notes write it bottom to top, like the sheet, except the linked lists in section 5, which are written head (top) first. Every table labels which end is the top. When you answer a tracing question, label the top so the reader can't misread your list.

> [!question]- Trace it: starting empty, run `push(5)`, `push(8)`, `pop()`, `push(1)`, `pop()`, `push(6)`. Which values do the pops return, and what is the final stack?
> The pops return `8` and then `1`. The final stack, bottom to top, is `5, 6`, so `6` is on top.

---

## 2. Where stacks are used

You reach for a stack whenever the most recent unfinished thing has to be handled first. The slides list these uses:

| Use | What gets pushed | What a pop means |
|---|---|---|
| Run-time stack for function calls | A record for each call (its parameters, local variables and where to return) | The function returns, so the caller continues |
| Page history in a web browser | Each page you leave | The Back button returns to the last page |
| Undo in a text editor | Each edit you make | Undo reverts the most recent edit |
| Removal of recursion | The work a recursive call would have saved on the run-time stack | Resume the most recent pending piece of work |
| Infix to postfix conversion | Operators and `(` waiting for their place in the output | An operator is written to the output (section 9) |
| Postfix evaluation | Operands and intermediate results | An operator takes its two operands (section 8) |
| Reversal of sequences | Each element, in order | Elements come back in reverse order (section 10) |
| Checking balanced symbols | Each opening bracket | A closing bracket meets the opener it should match (section 7) |

The run-time stack is the one you already use in every program. When `main` calls `f` and `f` calls `g`, the program pushes a record for `f` and then one for `g`. `g` must finish before `f` can continue, which is LIFO order. That is also why infinite recursion usually ends in a "stack overflow": the run-time stack has a limited size, and each recursive call that is still active keeps its record on it. A recursion that never returns keeps adding records until the stack runs out of room. (A compiler can sometimes turn a recursive call into a loop, and then no new records are added.)

---

## 3. The Stack ADT

An **abstract data type (ADT)** ([[Lecture 2 - Elementary Data Structures]]) lists the operations a structure offers without saying how it stores its data. The same stack ADT is implemented twice below, once on an array and once on a linked list.

| Operation | Effect |
|---|---|
| construct | Create an empty stack |
| `stackIsEmpty() → bool` | `true` if the stack has no elements |
| `stackIsFull() → bool` | `true` if no more elements fit |
| `push(el)` | Add `el` at the top |
| `pop(el)` | Copy the top element into `el` and remove it |
| `stackTop(el)` | Copy the top element into `el` without removing it |

`pop` and `stackTop` hand back the element through a reference parameter: the caller passes a variable, and the function writes the top element into it.

```cpp
int x;
s.pop(x);       // x now holds the old top, and the stack is one element shorter
s.stackTop(x);  // x now holds the new top; the stack is unchanged
```

Popping or reading the top of an empty stack has no answer, and pushing onto a full one has no room. In these notes both classes **throw an exception** in those cases: `std::underflow_error` when empty and `std::overflow_error` when full, both from `<stdexcept>`. A `throw` stops the function at once and signals the error to the caller, which can handle it with `try` and `catch`; if nothing catches it, the program ends with the error message instead of reading or writing memory outside the stack. ([[Lecture 5 - Queue]] uses the same convention.) Call `stackIsEmpty()` first when an empty stack is a normal outcome in your program.

> [!note] The practice sheet's version of `pop`
> The sheet writes `bool pop(int& out)` and `bool peek(int& out)`: they return `false` on an empty stack and leave `out` unchanged instead of throwing. `peek` is another common name for `stackTop`. Both conventions protect the empty case; just follow the signature the question gives you.

---

## 4. Array stack (`Stackt`)

The first implementation stores the elements in a **dynamic array** ([[Lecture 2 - Elementary Data Structures]]). The constructor takes the capacity, `MaxSize`, with a default of 128, and the class is a template so the same code works for a stack of `int`, `char` or `string`.

The array fills from index 0 upward, so the top sits at the high end. Keeping the top at index 0 instead would mean shifting every element one slot on each push and pop, which is O(n) ([[Lecture 3 - Linked List]] compares this cost); at the high end, a push or pop touches one slot. An integer `top` holds the index of the top element, so:

- the stack is empty when `top == -1` (no element yet),
- the top element is `stack[top]`,
- the stack is full when `top == MaxSize - 1` (the last index is in use).

```mermaid
flowchart LR
    subgraph arr["stack (MaxSize = 5)"]
        direction LR
        a0["[0] 10"] --- a1["[1] 20"] --- a2["[2] 30"] --- a3["[3] unused"] --- a4["[4] unused"]
    end
    top["top = 2"] --> a2
```

### The declaration

This is the slides' header with the names they use there. `push` takes the new element by value, and `pop` and `stackTop` take a reference to the variable that receives the top. The `const` after `stackTop`, `stackIsEmpty` and `stackIsFull` promises that they don't change the stack.

```cpp
// File: Stackt.h
// Stack template class definition: dynamic array implementation
#ifndef STACKT_H
#define STACKT_H

template <class Type>
class Stackt
{
public:
    explicit Stackt(int nelements = 128);       // constructor
    Stackt(const Stackt<Type> &);               // copy constructor
    Stackt<Type> & operator=(const Stackt<Type> &);  // ours: copy assignment
    ~Stackt();                                  // destructor

    void push(Type);                            // push
    void pop(Type &);                           // pop
    void stackTop(Type &) const;                // retrieve top
    bool stackIsEmpty() const;                  // test for empty stack
    bool stackIsFull() const;                   // test for full stack

private:
    Type *stack;                                // pointer to dynamic array
    int top, MaxSize;
};

#include "Stackt.cpp"                           // the member definitions (below)
#endif // STACKT_H
```

As in [[Lecture 3 - Linked List]], the header includes the `.cpp` file because the compiler needs a template's full code wherever the template is used. `explicit` stops a plain `int` from silently turning into a stack (for example, `Stackt<int> s = 5;` doesn't compile).

### The member functions

The slides write the constructor, `push`, `stackIsEmpty` and `stackIsFull`; the rest is ours. Each function defined outside the class starts with `template <class Type>` and names the class as `Stackt<Type>::`.

```cpp
// File: Stackt.cpp
#include <stdexcept>
#include <utility>

// Constructor: allocate the array and start empty
template <class Type>
Stackt<Type>::Stackt(int nelements) : MaxSize(nelements)
{
    if (MaxSize <= 0)
        throw std::invalid_argument("Stack capacity must be positive");
    stack = new Type[MaxSize];
    top = -1;
}

// Copy constructor: a new array with the same elements
template <class Type>
Stackt<Type>::Stackt(const Stackt<Type> & other) : Stackt(other.MaxSize)
{
    for (int i = 0; i <= other.top; i++)
        stack[i] = other.stack[i];
    top = other.top;
}

// Copy assignment (ours): copy, then swap the copy's contents in
template <class Type>
Stackt<Type> & Stackt<Type>::operator=(const Stackt<Type> & other)
{
    Stackt<Type> copy(other);
    std::swap(stack, copy.stack);
    std::swap(top, copy.top);
    std::swap(MaxSize, copy.MaxSize);
    return *this;           // copy's destructor frees the old array
}

// Destructor
template <class Type>
Stackt<Type>::~Stackt()
{
    delete [] stack;
}

template <class Type>
void Stackt<Type>::push(Type v)
{
    if (stackIsFull())
        throw std::overflow_error("Stack is full");
    stack[top + 1] = v;     // store in the first free slot
    top = top + 1;          // only now does the new element count
}

template <class Type>
void Stackt<Type>::pop(Type & v)
{
    stackTop(v);            // copy the top out (throws if empty)
    top = top - 1;          // the slot is now free
}

template <class Type>
void Stackt<Type>::stackTop(Type & v) const
{
    if (stackIsEmpty())
        throw std::underflow_error("Stack is empty");
    v = stack[top];
}

template <class Type>
bool Stackt<Type>::stackIsEmpty() const
{
    return top == -1;
}

template <class Type>
bool Stackt<Type>::stackIsFull() const
{
    return top == MaxSize - 1;
}
```

A few points about these functions:

- **`push` stores first, then moves `top`.** `top` points at the current top element, not at the free slot, so the new element goes in `stack[top + 1]`. Storing before moving `top` is the safer order: if copying `v` into the slot throws (a `string` that can't get memory, for example), `top` hasn't changed and the stack is exactly as it was. The slides move `top` first and then store, which gives the same result for `int` but leaves `top` counting a slot without the new element if the store throws.
- **`pop` doesn't erase anything.** It only moves `top` down. The old value stays in the array until a later `push` overwrites it, but it is no longer part of the stack because only indices `0` to `top` count.
- **The copy constructor copies the elements, not the pointer.** The compiler's default copy would copy the address in `stack`, so two objects would share one array. The first destructor would free it, and the second would free the same array again. That is why a class that owns heap memory needs its own copy constructor, destructor and copy assignment. `: Stackt(other.MaxSize)` is a delegating constructor: it first runs the allocating constructor with the same capacity, so the copy gets its own array, and the body then copies `stack[0..top]` into it.
- **The copy assignment builds a copy, then swaps it in.** `s = t;` first makes `copy`, a full copy of `t`. `std::swap` (from `<utility>`) exchanges the values of two variables, so after the three swaps `s` holds the new array, `top` and `MaxSize`, and `copy` holds `s`'s old ones. When `copy` goes out of scope at the end of the function, its destructor frees the old array. `return *this;` returns a reference to the object that was assigned to, so `a = b = c;` works. Since the copy is complete before `s` changes, `s = s;` and an exception during the copy both leave `s` intact.

Here are the operations on a `Stackt<int> s(3);` (capacity 3). A dash marks a slot that has never been written.

| Operation | `top` | `stack[0..2]` | Result |
|---|---|---|---|
| construct | -1 | `-, -, -` | empty |
| `push(10)` | 0 | `10, -, -` | |
| `push(20)` | 1 | `10, 20, -` | |
| `push(30)` | 2 | `10, 20, 30` | now full |
| `push(40)` | 2 | `10, 20, 30` | throws `overflow_error` |
| `pop(x)` | 1 | `10, 20, 30` | `x = 30`; slot 2 is free |
| `stackTop(x)` | 1 | `10, 20, 30` | `x = 20` |

This is the slides' usage example, with `pop` called the way it is declared. Both pops and pushes cost **O(1)**: each one reads or writes a single slot and moves `top` by one.

```cpp
#include <iostream>
#include <string>
#include "Stackt.h"
using namespace std;

int main()
{
    Stackt<int> integer_stack;          // capacity 128
    Stackt<string> string_stack(3);     // capacity 3
    integer_stack.push(2);
    integer_stack.push(54);
    integer_stack.push(255);
    string_stack.push("Welcome");
    string_stack.push("to");
    string_stack.push("CS505");

    int x;
    integer_stack.pop(x);
    cout << x << " is removed from stack" << endl;   // 255 is removed from stack
}
```

> [!danger] The slides' `push` writes past the end of the array
> The slides' version prints a message and then carries on:
> ```cpp
> if (isFull()) {
>     cout << "Stack is full\n";
> }
> top = top + 1;
> st[top] = k;
> ```
> On a full stack, `top` becomes `MaxSize` and the value is written one slot past the array, which is undefined behavior (it can corrupt other data or crash). The full test must stop the function: `return` after the message, or throw as above.

> [!question]- Trace it: after `Stackt<int> s(4);` you run `push(1)`, `push(2)`, `push(3)`, `pop(x)`, `push(9)`. What are `top`, `x` and `stack[2]`?
> `top` goes 0, 1, 2, then 1 after the pop, then 2 again. The pop sets `x = 3` but leaves `3` in `stack[2]`; the next push overwrites that slot. So `top = 2`, `x = 3` and `stack[2] = 9`.

---

## 5. Linked stack (`StackL`)

An array stack has a fixed capacity: you choose `MaxSize` up front, and either some slots go unused or the stack fills up. A **linked stack** stores each element in its own node ([[Lecture 3 - Linked List]]), so it grows and shrinks one node at a time. The price is one extra `next` pointer per element, so it uses more memory per element than an array.

The top of the stack is the **head** of the list, the pointer `top`. Lecture 3 showed why: inserting and deleting at the head take O(1), since each touches only a constant number of pointers (push writes the new node's `next` and updates `top`; pop reads the old top's `next` and updates `top`). If the top were the last node, a pop would have to walk the whole list to find the node before it, which is O(n) in a singly linked list.

```mermaid
flowchart LR
    T[top] --> A["2"] --> B["3"] --> N[nullptr]
```

### Push

To push `1` onto the stack `2, 3` (top first), make a new node `pnew`, point it at the current top node, then move `top` to it:

```cpp
pnew->next = top;   // the new node links to the old top
top = pnew;         // the new node becomes the top
```

```mermaid
flowchart LR
    T[top] --> P["1 (pnew)"] --> A["2"] --> B["3"] --> N[nullptr]
```

Until `top = pnew;` runs, `top` still points at node `2`. The order matters: if you run `top = pnew;` first, the address of node `2` is lost.

In C++ the whole push fits in one line, `top = new node{v, top};`. The right side is evaluated first: it builds the node with `e = v` and `next` set to the current `top`, and only then is the new address stored in `top`. If `new` fails, it throws before `top` changes, so the stack is left as it was.

### Pop

To pop, save the top element, keep a pointer to the old top node, advance `top`, then delete the old node:

```cpp
v = top->e;         // save the top element
cursor = top;       // remember the node to free
top = top->next;    // the next node becomes the top
delete cursor;      // free the old top
```

| Step | `v` | `cursor` | `top` | List (top first) |
|---|---|---|---|---|
| start | | | node `2` | `2 → 3` |
| `v = top->e;` | `2` | | node `2` | `2 → 3` |
| `cursor = top;` | `2` | node `2` | node `2` | `2 → 3` |
| `top = top->next;` | `2` | node `2` | node `3` | `3` |
| `delete cursor;` | `2` | freed | node `3` | `3` |

On the last node, `top->next` is `nullptr`, so `top` becomes `nullptr` and the stack is empty again. On an empty stack, `top->e` would follow a null pointer, so `pop` must check `stackIsEmpty()` first.

> [!danger] Deleting before you advance
> `delete top; top = top->next;` reads `next` from a node that was just freed (undefined behavior). `top = top->next; delete top;` never frees the old top, so it leaks. With a second node, that node is deleted while `top` still points at it (a dangling pointer); on a one-node stack, `top` becomes `nullptr` and `delete nullptr` does nothing, but the old node still leaks. Keep the old node in `cursor`, advance `top`, then `delete cursor`.

### The class

The slides' header has no `stackIsFull`: a linked stack has no fixed capacity. A push can still fail, either when the program runs out of heap memory (then `new` throws `std::bad_alloc`, the standard library's out-of-memory exception) or when copying the `Type` value throws. The `node` class sits in the private part, so code outside `StackL` can't create or relink nodes.

```cpp
// File: StackL.h
// Linked list stack class definition
#ifndef STACKL_H
#define STACKL_H

template <class Type>
class StackL
{
public:
    StackL();                                   // constructor
    ~StackL();                                  // destructor
    StackL(const StackL &) = delete;            // ours: no copying
    StackL & operator=(const StackL &) = delete;    // ours: no assignment

    void push(Type);                            // push
    void pop(Type &);                           // pop
    void stackTop(Type &) const;                // retrieve top
    bool stackIsEmpty() const;                  // test for empty stack

private:
    class node                                  // hidden from the user
    {
    public:
        Type e;                                 // stack element
        node *next;                             // pointer to next node
    };

    typedef node * NodePointer;
    NodePointer top;                            // pointer to top
};

#include "StackL.cpp"                           // the member definitions (below)
#endif // STACKL_H
```

The slides declare no copy constructor for `StackL`. Without one, the compiler's default copy would copy only the `top` address, so two stacks would share the same nodes and both destructors would delete them. The two `= delete` lines turn `StackL<int> b = a;` and `b = a;` into compile errors instead.

All the member bodies are ours:

```cpp
// File: StackL.cpp
#include <stdexcept>

template <class Type>
StackL<Type>::StackL()
{
    top = nullptr;              // empty
}

template <class Type>
StackL<Type>::~StackL()
{
    while (top != nullptr) {    // free every node
        NodePointer cursor = top;
        top = top->next;
        delete cursor;
    }
}

template <class Type>
void StackL<Type>::push(Type v)
{
    top = new node{v, top};     // e = v, next = old top
}

template <class Type>
void StackL<Type>::pop(Type & v)
{
    stackTop(v);                // copy the top out (throws if empty)
    NodePointer cursor = top;
    top = top->next;
    delete cursor;
}

template <class Type>
void StackL<Type>::stackTop(Type & v) const
{
    if (stackIsEmpty())
        throw std::underflow_error("Stack is empty");
    v = top->e;
}

template <class Type>
bool StackL<Type>::stackIsEmpty() const
{
    return top == nullptr;
}
```

`push`, `pop` and `stackTop` are all **O(1)**: none of them walks the list. Only the destructor visits every node. Like the array stack's O(1), this counts the stack's own steps and assumes copying one element takes a fixed time (true for `int`, not for a very long `string`).

> [!question]- Trace it: on a `StackL<int>` holding `5` (top) and `8`, you call `push(3)`, `pop(x)`, `pop(x)`. What is `x`, and what does `top` point to at the end?
> `push(3)` makes a node `3` whose `next` is node `5`, and `top` points to it. The first pop sets `x = 3` and moves `top` back to node `5`; the second sets `x = 5` and moves `top` to node `8`. So `x = 5` and `top` points to node `8`, the only node left.

### Array or linked

| | Array stack (`Stackt`) | Linked stack (`StackL`) |
|---|---|---|
| Storage | One block of `MaxSize` slots, allocated up front | One node per element, allocated on each push |
| Memory per element | The element only | The element plus a `next` pointer |
| Size limit | Full at `MaxSize` elements | No fixed capacity (a push fails only if allocation or copying the element throws) |
| `push`, `pop`, `stackTop` (fixed-cost elements) | O(1) | O(1) |
| Empty test | `top == -1` | `top == nullptr` |

---

## 6. The standard library's `std::stack`

The applications below use `std::stack` from `<stack>`, the stack the C++ standard library provides, so each program is complete on its own. It is a class template like `Stackt` and `StackL`, but its member names differ, and its `pop` returns nothing:

| Course ADT | `std::stack<T> s` |
|---|---|
| `push(el)` | `s.push(el)` |
| `stackTop(el)` | `el = s.top()` (returns the top) |
| `pop(el)` | `el = s.top(); s.pop();` (`pop` only removes) |
| `stackIsEmpty()` | `s.empty()` |
| (none) | `s.size()`, the number of elements |
| `stackIsFull()` | (none: it grows as needed) |

```cpp
#include <iostream>
#include <stack>
using namespace std;

int main()
{
    stack<int> s;
    s.push(4);
    s.push(9);
    int x = s.top();    // read the top: 9
    s.pop();            // then remove it
    cout << x << " " << s.top() << " " << s.size() << endl;   // 9 4 1
}
```

> [!warning] `top()` and `pop()` on an empty `std::stack`
> Unlike the classes above, `std::stack` doesn't check: calling `s.top()` or `s.pop()` on an empty stack is undefined behavior, and the program may crash or carry on with garbage. Test `s.empty()` (or `s.size()`) before every `top()` and `pop()` whose stack could be empty.

---

## 7. Balancing enclosure symbols

A program or a formula is only well formed if every `(`, `[` and `{` is closed by the matching `)`, `]` or `}`, and the pairs nest properly: `([])` is fine, `([)]` is not. Counting each kind of bracket isn't enough, because `([)]` has one of each and still fails. What matters is that each closing symbol must match the **most recent opener that is still open**, and "most recent" is exactly what a stack's top gives you.

The algorithm reads the characters from left to right:

1. A left symbol (`(`, `[`, `{`) is pushed.
2. A right symbol (`)`, `]`, `}`) needs an opener: if the stack is empty, the text is unbalanced. Otherwise pop the top; if it isn't the matching left symbol, the text is unbalanced.
3. Any other character is ignored.
4. At the end, the text is balanced only if the stack is empty. A left symbol still on the stack was never closed.

The slides read the characters from a file and keep a `balanced` flag; this version reads a `string` and returns as soon as it finds an error, which gives the same answer. To read from a file instead, replace the `for` loop with `while (file.get(ch))`.

```cpp
#include <iostream>
#include <stack>
#include <string>
using namespace std;

// The left symbol that a right symbol closes
char partner(char right)
{
    if (right == ')') return '(';
    if (right == ']') return '[';
    return '{';
}

bool enclosureBalance(const string & text)
{
    stack<char> s;
    for (char ch : text) {
        if (ch == '(' || ch == '[' || ch == '{') {
            s.push(ch);
        } else if (ch == ')' || ch == ']' || ch == '}') {
            if (s.empty()) return false;            // nothing left to close
            char left = s.top();
            s.pop();
            if (left != partner(ch)) return false;  // wrong kind of symbol
        }
    }
    return s.empty();                               // leftovers were never closed
}

int main()
{
    cout << boolalpha;
    cout << enclosureBalance("{[(a+b)*(c-d)]}") << endl;   // true
    cout << enclosureBalance("{[(a+b)*(c-d)]]") << endl;   // false
}
```

The slides check `{ [ ( a + b ) * ( c - d ) ] }`. Only the brackets change the stack:

| Symbol | Action | Stack (bottom to top) |
|---|---|---|
| `{` | push | `{` |
| `[` | push | `{ [` |
| `(` | push | `{ [ (` |
| `)` | pop `(`, it matches | `{ [` |
| `(` | push | `{ [ (` |
| `)` | pop `(`, it matches | `{ [` |
| `]` | pop `[`, it matches | `{` |
| `}` | pop `{`, it matches | empty |
| end | stack is empty | balanced |

If the final `}` is replaced by `]`, the last row pops `{`, which doesn't match `]`, so the expression is **unbalanced** even though it has as many closers as openers.

The three ways to fail are: a closer that meets the wrong opener (`( ]`), a closer that meets an empty stack (`a)`), and openers left at the end (`((a)`). Each symbol is pushed and popped at most once, so the check is **O(n)** for `n` characters.

---

## 8. Evaluating postfix expressions

We normally write arithmetic in **infix** notation, with the operator between its two operands: `(A+B) * (C-(D+E))`. Infix needs precedence rules (`*` before `+`) and parentheses to override them, which makes it awkward for a program to evaluate in one left-to-right pass.

In **postfix** notation, also called **Reverse Polish Notation (RPN)**, each operator comes right after its two operands. `A B +` means `A + B`, and the expression above becomes:

```text
A B + C D E + - *
```

Postfix needs no parentheses and no precedence rules: the order of the tokens already says which operation happens first. (When the slides say "regular expressions are written in infix notation", they mean ordinary arithmetic expressions, not the regular expressions used for text search.)

The evaluation rule: scan from left to right. When you meet an operator, apply it to the two operands just before it, and replace those three tokens by the result. Here it is on the expression above, writing `R1`, `R2`, `R3` for results:

| Expression | What happens |
|---|---|
| `A B + C D E + - *` | `+` applies to `A`, `B` |
| `R1 C D E + - *` | `R1 = A + B`; next `+` applies to `D`, `E` |
| `R1 C R2 - *` | `R2 = D + E`; `-` applies to `C`, `R2` |
| `R1 R3 *` | `R3 = C - R2`; `*` applies to `R1`, `R3` |
| `RESULT` | `RESULT = R1 * R3` |

"The two operands just before it" are always the two most recent values not yet used, so a stack holds them:

1. Read the tokens from left to right.
2. An operand is pushed.
3. An operator pops two values (if there aren't two, the expression is malformed), applies itself, and pushes the result.
4. At the end, the result is the only value on the stack. If no value or more than one value is left, the expression is malformed.

The first value popped is the **right** operand and the second is the **left** one, because the right operand was pushed last.

The program reads the expression with two library tools. An `istringstream` (from `<sstream>`) reads a string the way `cin` reads the keyboard, so `in >> token` gets one space-separated token at a time and a multi-digit number such as `"18"` stays whole. `stoi(token, &pos)` converts a numeric token to an `int` and stores in `pos` how many characters it used, so a token such as `"12junk"` (where `pos` stops at 2) is rejected instead of being read as `12`.

`apply` does the arithmetic in `long long`, a wider integer type, then checks that the result fits in an `int`. Computing in `int` a result that doesn't fit, as in `2147483647 1 +` or `-2147483648 -1 /`, is undefined behavior, so `apply` throws `overflow_error` instead. Integer division rounds toward zero, so `-7 2 /` gives `-3`.

```cpp
#include <iostream>
#include <limits>
#include <sstream>
#include <stack>
#include <stdexcept>
#include <string>
using namespace std;

int apply(char op, int left, int right)
{
    static_assert(sizeof(long long) >= 2 * sizeof(int),
                  "long long must be wide enough for int products");
    long long a = left, b = right, result;  // wide enough for any 32-bit int result
    switch (op) {
        case '+': result = a + b; break;
        case '-': result = a - b; break;
        case '*': result = a * b; break;
        default:                            // '/'
            if (b == 0) throw invalid_argument("Division by zero");
            result = a / b;                 // integer division
    }
    if (result < numeric_limits<int>::min() || result > numeric_limits<int>::max())
        throw overflow_error("Result doesn't fit in an int");
    return static_cast<int>(result);
}

// Tokens are separated by spaces: "2 3 + 2 4 1 + - *"
int evalPostfix(const string & expr)
{
    stack<int> s;
    istringstream in(expr);
    string token;
    while (in >> token) {
        if (token == "+" || token == "-" || token == "*" || token == "/") {
            if (s.size() < 2) throw invalid_argument("Missing operand");
            int right = s.top(); s.pop();   // popped first: the right operand
            int left = s.top(); s.pop();
            s.push(apply(token[0], left, right));
        } else {
            size_t pos;
            int value = stoi(token, &pos);  // operand: convert "18" to 18
            if (pos != token.size()) throw invalid_argument("Bad token: " + token);
            s.push(value);
        }
    }
    if (s.size() != 1) throw invalid_argument("Expected exactly one result");
    return s.top();
}

int main()
{
    cout << evalPostfix("2 3 + 2 4 1 + - *") << endl;   // -15
}
```

The slides' numeric example is `(2+3) * (2-(4+1))`, which is `2 3 + 2 4 1 + - *` in postfix:

| Token | Action | Stack (bottom to top) |
|---|---|---|
| `2` | push | `2` |
| `3` | push | `2, 3` |
| `+` | pop 3, pop 2, push 2 + 3 | `5` |
| `2` | push | `5, 2` |
| `4` | push | `5, 2, 4` |
| `1` | push | `5, 2, 4, 1` |
| `+` | pop 1, pop 4, push 4 + 1 | `5, 2, 5` |
| `-` | pop 5, pop 2, push 2 - 5 | `5, -3` |
| `*` | pop -3, pop 5, push 5 * (-3) | `-15` |

The result is **-15**. The slides' algorithm says to use "a stack of characters". If the stack holds digit characters such as `'5'`, a result like `-15` can't be stored as a single digit. A `char` can also hold small numbers directly, but its range is limited (often -128 to 127) and whether it is signed depends on the system. `stack<int>` avoids both problems.

> [!warning] Popping the operands in the wrong order
> For `+` and `*` the order doesn't matter, but for `-` and `/` it does. In `8 2 -`, the stack is `8, 2` with `2` on top, so the first pop gives the right operand: `8 - 2 = 6`. Computing `first popped - second popped` gives `2 - 8 = -6`.

> [!question]- Trace it: evaluate `4 10 2 / -`. What is on the stack after each token, and what is the result?
> `4` → `4`; `10` → `4, 10`; `2` → `4, 10, 2`; `/` pops 2 then 10 and pushes 10 / 2 → `4, 5`; `-` pops 5 then 4 and pushes 4 - 5 → `-1`. The result is **-1**.

---

## 9. Converting infix to postfix

The slides leave this conversion as self study. The idea: operands keep their order, so they go straight to the output. Operators have to wait, because an operator can only be written once you know nothing after it binds more tightly. A stack holds the waiting operators.

Each operator has a **precedence**: `*` and `/` are 2, `+` and `-` are 1. Read the infix expression from left to right:

1. An operand goes straight to the output.
2. `(` is pushed.
3. `)` pops operators to the output until it reaches the `(`, then pops the `(` and throws both parentheses away.
4. An operator first pops to the output every operator on the stack with **greater or equal** precedence (stopping at a `(` or an empty stack), then pushes itself.
5. At the end, pop every remaining operator to the output.

Popping equal precedence in step 4 makes operators of the same level work left to right: `A - B + C` becomes `A B - C +`, which means `(A - B) + C`.

The code below handles well-formed expressions made of single-character operands (one letter or one digit each), the binary operators `+`, `-`, `*` and `/`, and parentheses. Spaces are skipped, and any other character, such as `^`, throws `invalid_argument`; mistakes such as `A + * B` aren't detected. `isalnum` (from `<cctype>`) tests for a letter or digit. The `static_cast<unsigned char>` is there because `char` is signed on many systems, and passing a negative value to `isalnum` is undefined behavior.

```cpp
#include <cctype>
#include <iostream>
#include <stack>
#include <stdexcept>
#include <string>
using namespace std;

bool isOperator(char ch)
{
    return ch == '+' || ch == '-' || ch == '*' || ch == '/';
}

int precedence(char op)
{
    return (op == '*' || op == '/') ? 2 : 1;      // + and - are 1
}

// Operands are single letters or digits; spaces are ignored.
string infixToPostfix(const string & infix)
{
    stack<char> ops;
    string out;
    for (char ch : infix) {
        if (ch == ' ') continue;
        if (isalnum(static_cast<unsigned char>(ch))) {
            out += ch;                            // operands go straight out
            out += ' ';
        } else if (ch == '(') {
            ops.push(ch);
        } else if (ch == ')') {
            while (!ops.empty() && ops.top() != '(') {  // flush back to the '('
                out += ops.top();
                out += ' ';
                ops.pop();
            }
            if (ops.empty()) throw invalid_argument("Unmatched )");
            ops.pop();                            // discard the '('
        } else if (isOperator(ch)) {
            while (!ops.empty() && ops.top() != '(' &&
                   precedence(ops.top()) >= precedence(ch)) {
                out += ops.top();
                out += ' ';
                ops.pop();
            }
            ops.push(ch);
        } else {
            throw invalid_argument(string("Unsupported character: ") + ch);
        }
    }
    while (!ops.empty()) {                        // flush what is left
        if (ops.top() == '(') throw invalid_argument("Unmatched (");
        out += ops.top();
        out += ' ';
        ops.pop();
    }
    if (!out.empty()) out.pop_back();             // drop the last space
    return out;
}

int main()
{
    cout << infixToPostfix("A + B * C - D") << endl;       // A B C * + D -
    cout << infixToPostfix("(A+B) * (C-(D+E))") << endl;   // A B + C D E + - *
}
```

First, `A + B * C - D`, where precedence decides the order:

| Token | Action | Operator stack (bottom to top) | Output |
|---|---|---|---|
| `A` | output | | `A` |
| `+` | stack empty, push | `+` | `A` |
| `B` | output | `+` | `A B` |
| `*` | `+` has lower precedence, so push | `+ *` | `A B` |
| `C` | output | `+ *` | `A B C` |
| `-` | pop `*` (2 ≥ 1), pop `+` (1 ≥ 1), push `-` | `-` | `A B C * +` |
| `D` | output | `-` | `A B C * + D` |
| end | pop `-` | | `A B C * + D -` |

Then the slides' expression `(A+B) * (C-(D+E))`, where parentheses decide it:

| Token | Action | Operator stack (bottom to top) | Output |
|---|---|---|---|
| `(` | push | `(` | |
| `A` | output | `(` | `A` |
| `+` | top is `(`, push | `( +` | `A` |
| `B` | output | `( +` | `A B` |
| `)` | pop `+`, discard `(` | | `A B +` |
| `*` | stack empty, push | `*` | `A B +` |
| `(` | push | `* (` | `A B +` |
| `C` | output | `* (` | `A B + C` |
| `-` | top is `(`, push | `* ( -` | `A B + C` |
| `(` | push | `* ( - (` | `A B + C` |
| `D` | output | `* ( - (` | `A B + C D` |
| `+` | top is `(`, push | `* ( - ( +` | `A B + C D` |
| `E` | output | `* ( - ( +` | `A B + C D E` |
| `)` | pop `+`, discard `(` | `* ( -` | `A B + C D E +` |
| `)` | pop `-`, discard `(` | `*` | `A B + C D E + -` |
| end | pop `*` | | `A B + C D E + - *` |

The result matches the slides' postfix form. Because each operand is one character, the converter also handles single-digit numbers: `(2+3) * (2-(4+1))` becomes `2 3 + 2 4 1 + - *`, and `evalPostfix` from section 8 turns that into -15. That is how a calculator can handle infix input in two stack passes. Multi-digit numbers would need the converter to read whole tokens, as `evalPostfix` does.

> [!tip] Why a lower-precedence operator flushes the stack
> An operator waiting on the stack is still hoping its right operand will grow. When a new operator of lower or equal precedence arrives, that can't happen any more: in `A * B + C`, the `+` tells you `A * B` is complete, so `*` can be written out. A higher-precedence arrival, like `*` after `+`, means the `+`'s right operand is still being built, so the `+` keeps waiting.

> [!question]- Trace it: convert `A * (B + C) - D` to postfix. What is on the operator stack just before `D` is read?
> `A` out; `*` pushed; `(` pushed; `B` out; `+` pushed on top of `(`; `C` out; `)` pops `+` and discards `(`; `-` pops `*` (2 ≥ 1) and is pushed. Just before `D`, the stack holds only `-`. The result is `A B C + * D -`.

---

## 10. Converting decimal to hexadecimal

This is the "reversal of sequences" use, and the slides leave it as self study. Hexadecimal is base 16: the digits are `0` to `9` and then `A` = 10 up to `F` = 15. To convert a non-negative number `n`, repeatedly divide by 16. Each remainder (`n % 16`) is one hex digit, but the remainders come out **last digit first**. Pushing them on a stack and then popping them all reverses that order.

```cpp
#include <iostream>
#include <stack>
#include <stdexcept>
#include <string>
using namespace std;

string toHex(int n)
{
    if (n < 0)                    // n % 16 would be negative: not a digit index
        throw invalid_argument("toHex needs n >= 0");
    const string digits = "0123456789ABCDEF";
    stack<char> s;
    do {
        s.push(digits[n % 16]);   // remainders come out last digit first
        n = n / 16;
    } while (n > 0);
    string hex;
    while (!s.empty()) {          // popping reverses them
        hex += s.top();
        s.pop();
    }
    return hex;
}

int main()
{
    cout << toHex(2024) << endl;  // 7E8
}
```

Converting 2024:

| `n` | `n % 16` | Digit pushed | `n / 16` | Stack (bottom to top) |
|---|---|---|---|---|
| 2024 | 8 | `8` | 126 | `8` |
| 126 | 14 | `E` | 7 | `8, E` |
| 7 | 7 | `7` | 0 | `8, E, 7` |

The loop stops when `n` reaches 0. Popping gives `7`, `E`, `8`, so 2024 is **7E8** in hexadecimal (check: 7 × 256 + 14 × 16 + 8 = 2024). The `do ... while` runs the body at least once, so `toHex(0)` returns `"0"` instead of an empty string. A negative `n` would give negative remainders, which aren't valid indices into `digits`, so `toHex` throws for it. Changing `16` to `2` or `8` (and the digit string to match) converts to binary or octal the same way.

---

## 11. Backtracking

A maze can be drawn as a graph of **decision points**: each circle is a place where you choose a path, and each line is a corridor between two of them. In the slides' maze the entrance is `A` and the exit is `G`:

```mermaid
flowchart LR
    A((A entrance)) --- B((B))
    A --- C((C))
    B --- D((D))
    C --- E((E))
    D --- E
    D --- F((F))
    E --- G((G exit))
```

**Backtracking** explores this way: keep walking forward to a place you haven't visited yet, and when there is nowhere new to go, step back to the last place that still has an untried choice. A stack records the track you walked:

1. Push the entrance and mark it visited.
2. Look at the top of the stack. If it has an unvisited neighbor, mark that neighbor visited and push it (move forward).
3. If it has none, pop it (backtrack one step).
4. Repeat until the exit is on top (found) or the stack is empty (no way out).

When the exit is pushed, the stack from bottom to top is a path from the entrance to the exit.

You need a fixed order for trying the choices. The slides suggest South, East, North, West for a maze drawn on a grid (the practice sheet uses right, down, left, up). This graph has no compass directions, so the trace below tries neighbors in alphabetical order. A fixed order also makes the search reproducible: the same maze always gives the same path. Going as deep as possible before backing up like this is called **depth-first search (DFS)**.

| Step | Top | Unvisited neighbors of the top | Action | Stack (bottom to top) |
|---|---|---|---|---|
| 1 | | | push `A` | `A` |
| 2 | `A` | `B`, `C` | push `B` | `A, B` |
| 3 | `B` | `D` | push `D` | `A, B, D` |
| 4 | `D` | `E`, `F` | push `E` | `A, B, D, E` |
| 5 | `E` | `C`, `G` | push `C` | `A, B, D, E, C` |
| 6 | `C` | none (`A` and `E` are visited) | pop `C` | `A, B, D, E` |
| 7 | `E` | `G` | push `G`: exit found | `A, B, D, E, G` |

Room `C` was a dead end from `E`, so the search backtracked one step and tried `E`'s next choice. The path found is **A → B → D → E → G**. It isn't necessarily the shortest path (here `A → C → E → G` is shorter); backtracking finds *a* path.

The program below runs the same search. Each room is a letter, `neighbors` lists each room's neighbors in alphabetical order, and `visited` records which rooms have been pushed.

```cpp
#include <algorithm>
#include <iostream>
#include <stack>
#include <string>
using namespace std;

int main()
{
    // Neighbors of rooms A to G, each list in alphabetical order
    const string neighbors[] = {"BC", "AD", "AE", "BEF", "CDG", "D", "E"};
    const char entrance = 'A', exitRoom = 'G';

    bool visited[7] = {};                 // all false
    stack<char> track;
    track.push(entrance);
    visited[entrance - 'A'] = true;

    while (!track.empty() && track.top() != exitRoom) {
        char room = track.top();
        char next = '\0';                 // '\0' means none found
        for (char n : neighbors[room - 'A']) {
            if (!visited[n - 'A']) { next = n; break; }   // first unvisited neighbor
        }
        if (next != '\0') {
            visited[next - 'A'] = true;
            track.push(next);
            cout << "push " << next << endl;
        } else {
            track.pop();                                   // dead end: backtrack
            cout << "pop  " << room << endl;
        }
    }

    string path;                          // the stack holds the path, top first
    while (!track.empty()) {
        path += track.top();
        track.pop();
    }
    reverse(path.begin(), path.end());    // entrance first
    cout << "path: " << path << endl;     // ABDEG
}
```

`neighbors[room - 'A']` turns a room letter into an index: `'D' - 'A'` is 3, so `neighbors[3]` is `"BEF"`. Marking a room visited when it is pushed means it is never pushed twice, so the loop ends after at most 7 pushes and 7 pops.

> [!tip] The stack is your trail of breadcrumbs
> The stack holds exactly the rooms between the entrance and where you stand. Moving forward pushes one; backing out of a dead end pops one. Later in the course this same search is written recursively, letting the run-time stack from section 2 keep the trail instead of an explicit stack. Both versions are depth-first search (DFS); only the stack that holds the trail differs.

---

## Cheat sheet

- **Stack**: insert (`push`) and remove (`pop`) at one end, the **top**; last in, first out. `stackTop` reads the top without removing it. Always label which end of a written stack is the top.
- **ADT**: construct, `stackIsEmpty`, `stackIsFull`, `push(el)`, `pop(el)`, `stackTop(el)`. `pop` and `stackTop` return the element through a reference parameter. These notes throw on an empty pop or top and on a full push; the sheet's `bool pop(int& out)` returns `false` instead.
- **Array stack**: `top` is the index of the top element. Empty: `top == -1`. Full: `top == MaxSize - 1`. Push: `stack[top + 1] = v; ++top;` after the full check (storing first means a throwing copy leaves the stack unchanged). Pop: `v = stack[top]; --top;` after the empty check (copying before decrementing keeps the element if assignment throws). A pop leaves the old value in the array.
- **Copying `Stackt`**: the copy constructor allocates a new array and copies `stack[0..top]`; copying the pointer would make two destructors free one array.
- **Linked stack**: the top is the head node. Push: `top = new node{v, top};`. Pop: `v = top->e; cursor = top; top = top->next; delete cursor;`. Empty: `top == nullptr`. No full test. Copy operations deleted.
- **Cost**: push, pop and top are O(1) in both versions. The array stack reserves `MaxSize` slots; the linked stack pays one `next` pointer per element.
- **`std::stack`**: `push`, `top()`, `pop()` (returns nothing), `empty()`, `size()`. `top()` or `pop()` on an empty one is undefined behavior.
- **Balanced symbols**: push left symbols; a right symbol pops and must match; unbalanced if a right symbol meets an empty stack, a pop doesn't match, or the stack isn't empty at the end.
- **Postfix evaluation**: push operands; an operator pops `right` first, then `left`, and pushes `left op right`; the answer is the one value left. `2 3 + 2 4 1 + - *` = -15.
- **Infix to postfix**: operands go to the output; `(` is pushed; `)` pops to the `(`; an operator pops everything of greater or equal precedence above the nearest `(`, then is pushed; flush at the end. `(A+B)*(C-(D+E))` → `A B + C D E + - *`.
- **Decimal to hex**: push `n % 16` while dividing `n` by 16, then pop the digits. 2024 → `7E8`.
- **Backtracking (DFS)**: push the entrance; push an unvisited neighbor of the top (mark it when pushed) or pop on a dead end; stop when the exit is pushed. The stack, bottom to top, is the path.

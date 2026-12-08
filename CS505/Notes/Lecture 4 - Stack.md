---
tags: [cs505, cpp, stack, lifo, postfix, backtracking]
course: "CS505"
lecture: 4
date: 2026-12-08
source: "Lecture 4 Stack.pdf"
---
# Lecture 4: Stack

> [!summary] One-line version
> A stack lets you add, remove and inspect elements at one end, the **top**. The last item you push is the first one you can pop.

Previous: [[Lecture 3 - Linked List]] · Next: [[Lecture 5 - Queue]] · Problem solving: [[Lecture 4 - Problem Solving]]

> [!info] Where the material comes from
> The sections follow the slides. Practice sheet questions 16 to 20 are worked on [[Lecture 4 - Problem Solving]]. The array and linked member bodies fill in slide declarations or adapt slide snippets to those declarations. Section 2 fixes the array `push` so it returns when full. Section 3 clarifies when linked `push` changes `top`. Section 5 evaluates whole numeric tokens on a stack of numbers. The linked code uses `nullptr`.

---

## 1. The stack ADT

Stack order is **last in, first out** (LIFO). If you push `10`, `20` and `30` in that order, the top is `30`. A pop exposes `20`, then another pop exposes `10`.

| Operation | What you get |
|---|---|
| Construct | An empty stack |
| `push(el)` | Adds `el` at the top |
| `pop(el)` | Copies the top into `el` and removes it |
| `stackTop(el)` | Copies the top into `el` and leaves the stack intact |
| `stackIsEmpty()` | Tells you whether there is an item to read or remove |
| `stackIsFull()` | Tells you whether a fixed-capacity stack has room for another item |

The practice sheet calls the read-only operation `peek`. Its `bool pop(int& out)` and `bool peek(int& out)` report success and leave `out` unchanged on failure. The course's class declarations use `void` methods with output references, so call `stackIsEmpty()` first when you need to know whether you will get a value. A separate slide demo shows `pop()` returning the value directly. In the declared classes you would write `int removed; integer_stack.pop(removed);` after checking for emptiness.

| Operation | Stack, bottom to top | Value retrieved |
|---|---|---|
| Starting state | `10, 20` | |
| `push(30)` | `10, 20, 30` | |
| `stackTop(out)` | `10, 20, 30` | `30` |
| `pop(out)` | `10, 20` | `30` |

You can use the same order to undo the latest edit, back up through visited pages or reverse a sequence. A function call adds a frame to the run-time stack. Returning removes that frame, so the caller resumes. An explicit stack can hold the pending work when you turn a recursive procedure into a loop.

---

## 2. Array-based stack

`Stackt<Type>` allocates an array at construction. Its capacity `MaxSize` defaults to `128`, and the array keeps that capacity throughout the stack's lifetime. The template lets you use the same operations for types such as `int` and `std::string`.

`top` is the **index of the last occupied slot**. An empty stack has `top == -1`. After the first successful push, `top == 0`. A stack of capacity `MaxSize` is full at `top == MaxSize - 1`, since valid indices run from `0` through `MaxSize - 1`. The number of live items is `top + 1`.

The declaration below follows the slide interface. Copy assignment is disabled here because a compiler-generated assignment would copy the owning pointer. The copy constructor allocates a separate array with the same capacity and copies the live elements.

```cpp
template <class Type>
class Stackt {
public:
    Stackt(int nelements = 128);
    Stackt(const Stackt<Type>& other);
    Stackt& operator=(const Stackt&) = delete;
    ~Stackt();

    void push(Type el);
    void pop(Type& el);
    void stackTop(Type& el) const;
    bool stackIsEmpty() const;
    bool stackIsFull() const;

private:
    Type* stack;
    int top;
    int MaxSize;
};
```

These member bodies use the declaration's names. Assume `nelements` is positive. The constructor pairs `new[]` with `delete[]` in the destructor.

```cpp
template <class Type>
Stackt<Type>::Stackt(int nelements)
    : stack(new Type[nelements]), top(-1), MaxSize(nelements) {}

template <class Type>
Stackt<Type>::Stackt(const Stackt<Type>& other) : Stackt(other.MaxSize) {
    for (int index = 0; index <= other.top; ++index) {
        stack[index] = other.stack[index];
    }
    top = other.top;
}

template <class Type>
Stackt<Type>::~Stackt() {
    delete[] stack;
}

template <class Type>
bool Stackt<Type>::stackIsEmpty() const {
    return top == -1;
}

template <class Type>
bool Stackt<Type>::stackIsFull() const {
    return top == MaxSize - 1;
}

template <class Type>
void Stackt<Type>::push(Type el) {
    if (stackIsFull()) return;
    stack[top + 1] = el;
    ++top;
}

template <class Type>
void Stackt<Type>::pop(Type& el) {
    if (stackIsEmpty()) return;
    el = stack[top];
    --top;
}

template <class Type>
void Stackt<Type>::stackTop(Type& el) const {
    if (stackIsEmpty()) return;
    el = stack[top];
}
```

| Operation (capacity 2) | `top` | Live array cells |
|---|---:|---|
| Construct | -1 | Empty |
| `push(4)` | 0 | `[4]` |
| `push(9)` | 1 | `[4, 9]` |
| `push(7)` | 1 | `[4, 9]` |
| `pop(out)` | 0 | `[4]` |

> [!danger] A full stack must skip the write
> The slide demo on page 19 prints a warning and then continues into the insertion. When `top == MaxSize - 1`, the next slot would be outside the array. Return from the full branch before touching the index or storage.

> [!note] The sheet uses different member names
> In Q16, `data` holds the array and `topIndex` names the top index. The `-1` convention is the same. Pop changes which slots count as live, even if the old value still occupies the array slot.

---

## 3. Linked stack

`StackL<Type>` uses the head of a [[Lecture 3 - Linked List|linked list]] as the top. The private `node` holds a value `e` and a link `next`. An empty stack has `top == nullptr`. Each push allocates a node, and the stack grows as memory allows.

```mermaid
flowchart LR
    T[top] --> A["node: 1"]
    A --> B["node: 2"]
    B --> C["node: 3"]
    C --> N["nullptr"]
```

This version keeps the slides' `node`, `NodePointer` and `top` names, fills in the member bodies and disables copying.

```cpp
template <class Type>
class StackL {
public:
    StackL() : top(nullptr) {}

    StackL(const StackL&) = delete;
    StackL& operator=(const StackL&) = delete;

    ~StackL() {
        while (top != nullptr) {
            NodePointer cursor = top;
            top = top->next;
            delete cursor;
        }
    }

    void push(Type el) {
        NodePointer pnew = new node{el, top};
        top = pnew;
    }

    void pop(Type& el) {
        if (stackIsEmpty()) return;
        el = top->e;
        NodePointer cursor = top;
        top = top->next;
        delete cursor;
    }

    void stackTop(Type& el) const {
        if (stackIsEmpty()) return;
        el = top->e;
    }

    bool stackIsEmpty() const {
        return top == nullptr;
    }

private:
    class node {
    public:
        Type e;
        node* next;
    };

    typedef node* NodePointer;
    NodePointer top;
};
```

The initializer `new node{el, top}` stores the old top in the new node's `next`. Only then do you point `top` at that new node. Pop saves the old node, advances `top`, then frees the node it removed. The destructor uses the same pointer order to free every remaining node. The class disables copying because two stacks sharing the same nodes would both try to delete them.

| Step | `top` | What the links contain |
|---|---|---|
| Before pushing `1` | Node `2` | `2 → 3` |
| Allocate `pnew` with `next = top` | Node `2` | `pnew: 1 → 2 → 3` |
| Set `top = pnew` | Node `1` | `1 → 2 → 3` |
| Pop `1` | Node `2` | `2 → 3`, with node `1` freed |

The `TOP` label on the new node in slide 13 anticipates the assignment `top = pnew`. Before that assignment, `top` still points at node `2`.

| Property | `Stackt<Type>` | `StackL<Type>` |
|---|---|---|
| Top | Array index | Head pointer |
| Capacity | Fixed at construction | Grows one node at a time |
| Storage | One array of `MaxSize` slots | One node and one next link per item |
| Push, pop, inspect top | `O(1)` | `O(1)` |

> [!danger] Read the link before freeing the node
> If you delete the old top first, reading its `next` pointer afterward accesses freed memory. With one node left, copying its `next` into `top` sets `top` to `nullptr`.

---

## 4. Balancing enclosure symbols

Scan the text left to right. Push each opener `(`, `[` or `{`. A closer must match the last opener still waiting for a partner. If the stack is empty or the top has the wrong type, the text is unbalanced. After the scan, the stack must be empty. Ignore other characters.

Matching counts are insufficient. In `([)]` the first `)` would have to close the `[` at the top, so the scan fails there. In `((`, no closer triggers a mismatch, but two unmatched openers remain at the end.

With `n` characters you take `O(n)` time and use up to `O(n)` stack space. The maximum stack size during a successful scan is the deepest nesting level.

---

## 5. Infix and postfix expressions

In **infix**, you write the operator between operands, as in `A + B`. Parentheses set the grouping when needed. In **postfix** (Reverse Polish Notation), you write each operator after both operands, as in `A B +`. The operator positions encode grouping. For example, the outer multiplication in `(A+B) * (C-(D+E))` appears last in `A B + C D E + - *`.

### Postfix evaluation

To evaluate postfix, scan one token at a time. Push each number. For an operator, pop the **right operand** first and the **left operand** second. Apply the operator and push the result. Reject operators with fewer than two available values, and finish with exactly one value. Use numeric stack values so intermediate results can be negative or contain multiple digits. With integer operands, division truncates toward zero.

| Token | Action | Stack, bottom to top |
|---|---|---|
| `8` | Push `8` | `[8]` |
| `3` | Push `3` | `[8, 3]` |
| `-` | Compute `8 - 3` | `[5]` |

> [!warning] Token boundaries affect the result
> The slide algorithm scans characters for single-character operands. In Q19, `18` is one token. Read the entire number before pushing it.

### Infix to postfix

For the slides' infix-to-postfix self-study, send operands directly to the output and hold pending operators on a stack. For the left-associative operators `+`, `-`, `*` and `/`, emit pending operators of higher or equal precedence before pushing an incoming operator. A left parenthesis blocks those pops. When you read a right parenthesis, emit operators up to its matching left parenthesis, then discard the pair. At the end, emit the remaining operators.

---

## 6. Backtracking and depth-first search

Keep your current route on a stack. At the top, try the first open, unvisited neighbor in the required order. Mark it visited when you push it. If there is no such neighbor, pop the current point and continue from the newly exposed top. Stop when you reach the goal or run out of points to explore. If the goal is on top, the stack from bottom to top gives the route from start to goal.

```mermaid
flowchart LR
    A["A (entrance)"] --- B
    A --- C
    B --- D
    C --- E
    D --- E
    D --- F
    E --- G["G (exit)"]
```

Each edge in the slide maze joins adjacent decision points. `F` is a dead end after arriving from `D`. Popping `F` exposes `D`, where you can look for an unvisited neighbor. Keep `F` marked visited so you do not immediately enter the same dead end again. This exploration is depth-first search. Recursion can use the run-time stack for the same trail.

> [!warning] Use the exercise's direction order
> The slide maze suggests south, east, north, west. Q20 asks for right, down, left, up. Direction order can change which dead ends you visit and which valid path you find first.

---

## 7. Decimal to hexadecimal

For the slides' conversion self-study, repeatedly divide a nonnegative integer by `16` and push each remainder. The first remainder you get is the least significant digit, so popping the stack produces the digits in reading order. Map remainders `10` through `15` to `A` through `F`. Convert zero to `0`.

---

## Cheat sheet

- **LIFO.** Push and pop at the same end. `stackTop` reads without removing.
- **Practice sheet status.** A failed `bool pop` or `bool peek` leaves the output reference unchanged.
- **Array bounds.** Empty at `top == -1`, full at `top == MaxSize - 1`, live count `top + 1`.
- **Linked push.** An empty linked stack has `top == nullptr`. Link the new node to the old `top`, then move `top` to the new node.
- **Linked pop.** Save the old top, advance to its `next`, then delete the saved node.
- **Matching symbols.** Each closer must match the latest opener. Finish with no unmatched openers.
- **Postfix.** Push whole numbers. Pop right then left at each operator. Finish with one result.
- **Infix conversion.** Hold pending operators on the stack. Parentheses limit how far you pop.
- **Backtracking.** Mark on push, pop at dead ends and follow the given direction order.
- **Hex conversion.** Push remainders from division by `16` and pop to print the digits. Zero converts to `0`.
- **Complexity.** Stack operations take `O(1)`. Balancing `n` symbols takes `O(n)` time and up to `O(n)` space.

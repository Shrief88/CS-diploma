---
tags: [cs505, cpp, queue, fifo, circular-array, templates, linked-list, data-structures]
course: "CS505"
lecture: 5
date: 2026-11-30
source: "Lecture5 Queue.pdf"
---
# Lecture 5: Queue

> [!summary] One-line version
> A queue is a list with **two ends**: `enqueue` adds at the `rear` and `dequeue` removes from the `front`, so the first item in is the first one out (**FIFO**). You can build it on a **circular** dynamic array (`front` and `rear` are indices that wrap around with `% MaxSize`) or on a linked list with a `front` and a `rear` pointer. Either way every operation is O(1).

Previous: [[Lecture 4 - Stack]] · Problem solving: [[Lecture 5 - Problem Solving]]

> [!info] Where the material comes from
> Sections 1 to 5 and 7 to 8 follow the slides. The slides show the class declarations but not the full `.cpp` files, so the array member function bodies in section 4 are written to match the `Queuet.h` declaration. This lecture has **no practice sheet questions**; the traces in section 9 are ours. The slide footer says "Lecture 4", but this is the Queue lecture (5).

---

## 1. What is a queue?

- A simple container holding a **linear list** of elements.
- Access is by **position**, meaning order of insertion. There is no searching and no indexing.
- Insertions happen at one end, the **rear**. Deletions happen at the other end, the **front**.
- So it is **First In, First Out (FIFO)**: the element that has waited longest leaves first.

Two basic operations:

| Operation | Effect | Which end |
|---|---|---|
| `enqueue(x)` | add `x` behind everyone else | **rear** |
| `dequeue()` | remove the element that arrived first | **front** |

```mermaid
flowchart TB
    subgraph s0["start"]
        direction LR
        a1["1 ← front"] --- a2["2"] --- a3["3 ← rear"]
    end
    subgraph s1["after enqueue(4)"]
        direction LR
        b1["1 ← front"] --- b2["2"] --- b3["3"] --- b4["4 ← rear"]
    end
    subgraph s2["after dequeue() → 1 leaves"]
        direction LR
        c2["2 ← front"] --- c3["3"] --- c4["4 ← rear"]
    end
    s0 --> s1 --> s2
```

> [!tip] Picture a line at a ticket counter
> New people join at the back. The person served is always the one at the front, who has waited the longest. Nobody jumps the line.

### Stack vs queue

| Aspect | Stack ([[Lecture 4 - Stack]]) | Queue |
|---|---|---|
| Order | LIFO | **FIFO** |
| Ends used | one (`top`) | two (`front` and `rear`) |
| Add | `push` at top | `enqueue` at rear |
| Remove | `pop` from top | `dequeue` from front |
| Peek | `stackTop` | `queueFront` |
| Push 1, 2, 3 then remove all | 3, 2, 1 | **1, 2, 3** |

---

## 2. Where queues are used

| Use | What the queue holds |
|---|---|
| Simulation of waiting lines | customers waiting for a service (bank, checkout) |
| Simulation of serviceable events | events, processed in the order they happen |
| Job scheduling | tasks, run in order of arrival (print queue, CPU ready queue) |
| Input / output buffering | data waiting between a producer and a consumer (keyboard buffer, network packets) |

Every row has the same shape: **things are handled in the order they arrived**, and the fair thing is to serve whoever has waited longest. Compare a stack, where the thing you need next is the one you saw most recently.

---

## 3. The Queue ADT

| Operation | Meaning |
|---|---|
| construct | create an empty queue |
| `queueIsEmpty()` → `bool` | true if the queue is empty |
| `queueIsFull()` → `bool` | true if the queue is full (array version only) |
| `enqueue(el)` | add `el` at the **rear** |
| `dequeue(el)` | **retrieve and remove** the front element, into `el` |
| `queueFront(el)` | retrieve the front element **without removing it** (peek) |
| `queueLength()` → `int` | the number of elements currently in the queue |

> [!note] `dequeue` and `queueFront` return through a reference
> Same style as the stack: `dequeue(Type &)` and `queueFront(Type &)` hand the value back through a reference parameter. The caller writes `q.dequeue(x);` and then uses `x`. Only `dequeue` changes the queue.

> [!warning] Overflow and underflow
> - **Overflow**: `enqueue` on a full queue. Only an array queue can be full.
> - **Underflow**: `dequeue` or `queueFront` on an empty queue. Either version can be empty.

---

## 4. Array-based queue (`Queuet`)

### The problem with a plain array

The obvious idea: keep the elements in `queue[front..rear]`, enqueue with `rear = rear + 1` and dequeue with `front = front + 1`. Both ends only ever move **right**. After a few rounds of enqueue and dequeue, `rear` hits the end of the array while the slots at the beginning, already dequeued, sit empty and unused.

```text
MaxSize = 5, after enqueue 10,20,30,40,50 and dequeue twice:

index:   0    1    2    3    4
        [ ]  [ ]  [30] [40] [50]
                   ↑          ↑
                 front       rear   → "full", but 2 slots are free
```

Shifting every element left after each dequeue would fix it, but that makes `dequeue` O(n).

### The fix: a circular array

Treat the array as a ring: when an index passes the last slot, it **wraps back to 0**. Both `front` and `rear` advance "clockwise".

| To | Do |
|---|---|
| enqueue | `rear = (rear + 1) % MaxSize;` then store at `queue[rear]` |
| dequeue | read `queue[front]`, then `front = (front + 1) % MaxSize;` |

```mermaid
flowchart LR
    s0["[0]"] --> s1["[1]"] --> s2["[2]"] --> s3["[3]"] --> s4["[4]"] --> s5["[5]"] --> s6["[6]"] --> s7["[7]"]
    s7 -->|"(7 + 1) % 8 = 0"| s0
```

> [!tip] What `%` does here
> `(i + 1) % MaxSize` is `i + 1` for every index except the last one, where it gives `0`. With `MaxSize = 8`: `5 → 6`, `6 → 7`, `7 → 0`. That one line is the whole trick.

### Full or empty? Keep a `count`

In a circular array, `front` and `rear` alone can't tell a full queue from an empty one: in both cases `rear` is just "behind" `front`. The slides' class solves this with a **`count`** of elements:

- empty: `count == 0`
- full: `count == MaxSize`

(The other textbook fix is to always leave one slot unused. Because our `rear` starts at `-1` (the last element) and `front` starts at `0`, empty means `(rear + 1) % MaxSize == front` and full means `(rear + 2) % MaxSize == front`. If `rear` started at the same position as `front` (`0`, so it is the next free slot), empty would be `front == rear` and full would be `(rear + 1) % MaxSize == front`. The course class uses `count`.)

### Declaration (`Queuet.h`, from the slides)

- The queue is a **dynamic array** allocated in the constructor.
- The capacity `MaxSize` is a constructor parameter, **default 128**.
- It is a **template class**, so the element type is chosen by the user (`Queuet<int>`, `Queuet<char>`, ...).

```cpp
// File: Queuet.h
// Queue template class definition
// Dynamic array implementation
#ifndef QUEUET_H
#define QUEUET_H

template <class Type>
class Queuet
{
public:
    Queuet(int nelements = 128);       // Constructor
    Queuet(const Queuet<Type> &);      // Copy Constructor
    ~Queuet();                         // Destructor

    // Member Functions
    void enqueue(Type);                // Add to rear
    void dequeue(Type &);              // Remove from front
    void queueFront(Type &) const;     // Retrieve front
    bool queueIsEmpty() const;         // Test for Empty queue
    bool queueIsFull() const;          // Test for Full queue
    int queueLength() const;           // Queue Length
private:
    Type *queue;                       // pointer to dynamic array
    int front, rear, count, MaxSize;
};

#endif // QUEUET_H
#include "Queuet.cpp"
```

As with `Stackt`, the implementation file is `#include`d at the bottom of the header because templates must be visible where they're used.

### Implementation (`Queuet.cpp`)

Here `front` is the index of the first element and `rear` is the index of the **last** element. Starting `rear` at `-1` makes the first enqueue land in slot `0`, since `(-1 + 1) % MaxSize == 0`.

```cpp
template <class Type>
Queuet<Type>::Queuet(int nelements)       // default value only in the .h
{
    MaxSize = nelements;
    queue = new Type[MaxSize];
    front = 0;
    rear = -1;                            // first enqueue goes to [0]
    count = 0;                            // empty
}

template <class Type>
Queuet<Type>::Queuet(const Queuet<Type> &original)
{
    MaxSize = original.MaxSize;
    front = original.front;
    rear = original.rear;
    count = original.count;
    queue = new Type[MaxSize];            // our OWN array, full capacity
    for (int i = 0, j = front; i < count; i++, j = (j + 1) % MaxSize)
        queue[j] = original.queue[j];     // copy the live elements, same slots
}

template <class Type>
Queuet<Type>::~Queuet()
{
    delete[] queue;
}

template <class Type>
void Queuet<Type>::enqueue(Type v)
{
    if (queueIsFull()) {
        std::cout << "Queue is full\n";
        return;                           // don't overwrite the front
    }
    rear = (rear + 1) % MaxSize;          // advance circularly
    queue[rear] = v;
    count++;
}

template <class Type>
void Queuet<Type>::dequeue(Type &v)
{
    if (queueIsEmpty()) {
        std::cout << "Queue is empty\n";
        return;
    }
    v = queue[front];                     // read first
    front = (front + 1) % MaxSize;        // then advance circularly
    count--;
}

template <class Type>
void Queuet<Type>::queueFront(Type &v) const
{
    if (!queueIsEmpty())
        v = queue[front];                 // read only
}

template <class Type>
bool Queuet<Type>::queueIsEmpty() const { return count == 0; }

template <class Type>
bool Queuet<Type>::queueIsFull() const { return count == MaxSize; }

template <class Type>
int Queuet<Type>::queueLength() const { return count; }
```

### Trace: wrapping around

`Queuet<int> q(5);`

| Step | Array `[0] [1] [2] [3] [4]` | `front` | `rear` | `count` |
|---|---|---|---|---|
| start | `_ _ _ _ _` | 0 | -1 | 0 |
| enqueue 10, 20, 30 | `10 20 30 _ _` | 0 | 2 | 3 |
| dequeue → 10 | `· 20 30 _ _` | 1 | 2 | 2 |
| dequeue → 20 | `· · 30 _ _` | 2 | 2 | 1 |
| enqueue 40, 50 | `· · 30 40 50` | 2 | 4 | 3 |
| enqueue 60 | `60 · 30 40 50` | 2 | **0** | 4 |
| enqueue 70 | `60 70 30 40 50` | 2 | 1 | 5 (full) |
| enqueue 80 | "Queue is full" | 2 | 1 | 5 |

`·` marks a slot that still holds an old value but is no longer part of the queue; the next enqueue to reach it overwrites it. The dequeue order from here is 30, 40, 50, 60, 70: FIFO is kept even though the elements are no longer stored left to right.

### Why the copy constructor matters

Same reason as the stack: the class owns a heap array, and the default copy would make two queues share it (changes leak between them and both destructors `delete[]` the same memory). The copy constructor allocates a **new** array of the full `MaxSize` and copies the elements: a **deep copy**.

> [!danger] The slides' copy constructor doesn't match the class
> The slide shows this (non-template, different member names):
>
> ```cpp
> Queue::Queue(const Queue &other)
> {
>     Length = other.Length;
>     Size = other.Size;
>     front = other.front;
>     rear = other.rear;
>     Array = new int[Length];          // allocates Length slots...
>     for (int i = 0; i < Size; i++)    // ...but copies Size slots
>         Array[i] = other.Array[i];
> }
> ```
>
> The idea (new array, copy each element) is right, but if `Length` is the number of elements and `Size` the capacity, it allocates too little and writes past the end. In a circular array the elements can sit anywhere up to index `Size - 1`, so the new array must have the **full capacity**: `new int[Size]`. The version above uses `Queuet`'s own names and `MaxSize`.

### The slides' second `enqueue`

The slides also show an enqueue with different names (`queue<Type>`, `array`, `tail`, `array_size`) that **returns `bool`** instead of printing:

```cpp
template <class Type>
bool queue<Type>::enqueue(const Type &item)
{
    if (count == array_size) return false;   // 1. full → fail
    array[tail] = item;                      // 2. store at the tail
    tail = (tail + 1) % array_size;          // 3. advance circularly
    count++;                                 // 4. one more element
    return true;
}
```

Notice the order: **store, then advance**. Here `tail` is the next **free** slot, not the last element, so it starts at `0`. In `Queuet` above, `rear` is the last element, so the order is **advance, then store**. Both are correct; just don't mix the two conventions in one class.

> [!tip] Exam tip: pick one convention and say it
> Write a comment like `// rear = index of last element` or `// tail = next free slot`, then check that your constructor's starting value matches (`-1` or `MaxSize - 1` for the first, `0` for the second).

---

## 5. Linked queue (`QueueL`)

- A queue can be a **linked structure** of nodes.
- It needs more space than the array version (a `next` pointer per element) but is **flexible in size**: it is never full.
- It needs **two pointers**: `front` for dequeue and `rear` for enqueue.

```mermaid
flowchart LR
    F(["front"]) --> n1["10 | next"] --> n2["20 | next"] --> n3["30 | next"] --> N["NULL"]
    R(["rear"]) --> n3
```

> [!warning] Why dequeue at the head and enqueue at the tail?
> In a singly linked list, deleting the **head** is O(1) and inserting after the **tail** is O(1) if you keep a `rear` pointer. Deleting the tail is O(n) because you'd need its predecessor. So the front of the queue must be the head of the list, and the rear must be the tail. Swap them and `dequeue` becomes O(n).

### The node class

The node is declared inside the private part of the queue class, so it's hidden from the user.

```cpp
class node                  // Hidden from user
{
public:
    Type e;                 // queue element
    node *next;             // pointer to next node
}; // end of class node declaration

typedef node * NodePointer;
NodePointer front, rear;    // pointers
```

### Declaration (`QueueL.h`, from the slides)

```cpp
// File: QueueL.h
// Linked List Queue class definition
#ifndef QUEUEL_H
#define QUEUEL_H

template <class Type>
class QueueL
{
public:
    QueueL();                        // Constructor
    ~QueueL();                       // Destructor
    void enqueue(Type);              // Add to rear
    void dequeue(Type &);            // Remove from front
    void queueFront(Type &) const;   // retrieve front
    bool queueIsEmpty() const;       // Test for Empty queue
    int queueLength() const;         // Queue Length
private:
    // Node Class
    class node
    {
    public:
        Type e;                      // queue element
        node *next;                  // pointer to next node
    }; // end of class node declaration

    typedef node * NodePointer;      // Pointers
    NodePointer front, rear;
    int count;                       // length
};

#endif // QUEUEL_H
#include "QueueL.cpp"
```

There is no `queueIsFull()`: a linked queue only runs out of room if `new` fails.

### Enqueue: insert after the rear

```mermaid
flowchart LR
    F(["front"]) --> a["10"] --> b["20"]
    R(["rear (old)"]) -.-> b
    b -->|"① rear->next = pnew"| p["v (pnew)"]
    p --> N["NULL"]
    R2(["rear (new)"]) -->|"② rear = pnew"| p
```

```cpp
template <class Type>
void QueueL<Type>::enqueue(Type v)
{
    NodePointer pnew = new node;
    pnew->e = v;
    pnew->next = NULL;
    if (queueIsEmpty())
    {
        front = pnew;           // the only node is both
        rear = pnew;            // the front and the rear
    }
    else
    {
        rear->next = pnew;      // 1. link the old rear to it
        rear = pnew;            // 2. move rear
    }
    count++;
}
```

Two cases:

- **Empty queue**: `front` and `rear` both point to the new node.
- **Non-empty queue**: link the old rear to the new node, then move `rear`.

> [!danger] Forgetting the empty case
> The short version on the slide's diagram (`rear->next = pnew; rear = pnew;` only) crashes on the first enqueue: `rear` is `NULL`, so `rear->next` dereferences a null pointer. It also never sets `front`. Always handle the empty queue separately.

### Dequeue: delete the head

```cpp
template <class Type>
void QueueL<Type>::dequeue(Type &v)
{
    NodePointer cursor;
    if (queueIsEmpty())
        cout << "Queue is empty" << endl;
    else
    {
        v = front->e;           // 1. read the value
        cursor = front;         // 2. remember the old front
        front = front->next;    // 3. move front forward
        delete cursor;          // 4. free the old node
        count--;
    }
}
```

1. Check for an empty queue first.
2. Read the value at the front.
3. Move `front` to the next node.
4. Delete the old node (through `cursor`) to free memory.
5. Decrease the count.

> [!note] What about `rear` when the last node leaves?
> After dequeuing the only element, `front` becomes `NULL` but `rear` still points at the deleted node. The slides' version gets away with it because `enqueue` checks `queueIsEmpty()` (which uses `count`) and resets both pointers. To be safe, add `if (front == NULL) rear = NULL;` after the delete.

### Peek: `queueFront`

```cpp
template <class Type>
void QueueL<Type>::queueFront(Type &v) const
{
    if (queueIsEmpty())
        cout << "Queue is Empty" << endl;
    else
        v = front->e;           // read, don't remove
}
```

It reads the first element and leaves the queue unchanged, so the function is `const`.

### The rest of `QueueL.cpp`

```cpp
template <class Type>
QueueL<Type>::QueueL()
{
    front = NULL;
    rear = NULL;
    count = 0;
}

template <class Type>
QueueL<Type>::~QueueL()
{
    Type v;
    while (!queueIsEmpty())
        dequeue(v);             // frees every node
}

template <class Type>
bool QueueL<Type>::queueIsEmpty() const { return count == 0; }

template <class Type>
int QueueL<Type>::queueLength() const { return count; }
```

### Array vs linked

| Aspect | Circular array (`Queuet`) | Linked (`QueueL`) |
|---|---|---|
| Storage | one block of `MaxSize` slots | one node per element |
| Can be full | yes | no |
| Extra memory | unused slots | a `next` pointer per element |
| `enqueue` / `dequeue` | O(1) | O(1) |
| Pointers / indices | `front`, `rear` (indices, wrap with `%`) | `front`, `rear` (pointers) |
| Empty test | `count == 0` | `count == 0` (or `front == NULL`) |

---

## 6. Using the queue

The slides' example creates a linked queue and enqueues three elements:

```cpp
#include "QueueL.h"

int main()
{
    QueueL<int> *myq = new QueueL<int>();
    myq->enqueue(4);
    myq->enqueue(4);
    myq->enqueue(4);        // front → 4 → 4 → 4 ← rear
    delete myq;             // not on the slide; without it the queue leaks
}
```

Two small fixes from the slide: your own header is included with quotes, `"QueueL.h"`, not angle brackets; and a queue made with `new` needs a `delete`. Simpler still is a local object, `QueueL<int> myq; myq.enqueue(4);`, which is destroyed automatically.

The slides' exercises: implement a queue (1) using the linked list ADT from [[Lecture 3 - Linked List]] and (2) using a circular dynamic array. Section 5 and section 4 above are those two answers.

---

## 7. Problem: reverse a queue

> Given a queue, write a function to reverse it, using only `enqueue`, `dequeue` and `empty`.
>
> `Q = [5, 24, 9, 6, 8, 4, 1, 8, 3, 6]` → `Q = [6, 3, 8, 1, 4, 8, 6, 9, 24, 5]`

The idea: a **stack reverses order** (LIFO). Move every element from the queue onto a stack, then move them all back.

```cpp
void reverseQueue(queue<int> &Queue)
{
    stack<int> Stack;
    while (!Queue.empty()) {          // 1. queue → stack
        Stack.push(Queue.front());
        Queue.pop();
    }
    while (!Stack.empty()) {          // 2. stack → queue
        Queue.push(Stack.top());
        Stack.pop();
    }
}

void Print(queue<int> &Queue)
{
    while (!Queue.empty()) {
        cout << Queue.front() << " ";
        Queue.pop();
    }
}
```

These use the standard library `std::queue` (`<queue>`) and `std::stack` (`<stack>`), where `push` means enqueue and `pop` means dequeue:

| Course ADT | `std::queue<T> q` |
|---|---|
| `enqueue(el)` | `q.push(el)` |
| `dequeue(el)` | `el = q.front(); q.pop();` (`pop()` returns nothing) |
| `queueFront(el)` | `el = q.front();` |
| `queueIsEmpty()` | `q.empty()` |
| `queueLength()` | `q.size()` |
| (no ADT equivalent) | `q.back()` reads the rear |

The slides' `main` pushes `10, 20, ..., 100`, calls `reverseQueue`, then `Print`:

```text
100 90 80 70 60 50 40 30 20 10
```

The queue is printed from the front, so the last element pushed now comes out first.

> [!warning] `Print` empties the queue
> It takes the queue by reference and pops every element. After `Print(Queue)` the queue is empty. To print without destroying it, take the parameter **by value** (`queue<int> Queue`), so the function pops a copy.

Cost: each element is moved twice, so O(n) time and O(n) extra space for the stack.

---

## 8. Problem: sort a queue (no extra space)

> Given a queue with random elements, sort it. We are **not allowed to use extra space** (no array, no second queue or stack). Operations: `enqueue`, `dequeue`, `isEmpty`.
>
> `11 5 4 21` → `4 5 11 21`

The idea is **selection sort by rotation**. The sorted part grows at the **rear** of the queue:

1. Find the minimum in the **unsorted** part (the front part of the queue).
2. Move it to the rear: rotate the whole queue once, re-enqueuing everything except the minimum, then enqueue the minimum last.
3. Repeat `n` times.

A full rotation (dequeue then enqueue `n` times) leaves the queue unchanged, which is how you "look at" every element without extra storage.

### `minIndex`: find the minimum in the unsorted part

```cpp
int minIndex(queue<int> &q, int sortedIndex)
{
    int min_index = -1;
    int min_val = INT_MAX;               // needs <climits>
    int n = q.size();
    for (int i = 0; i < n; i++)
    {
        int curr = q.front();
        q.pop();                         // dequeue
        // i <= sortedIndex: don't look at the sorted part,
        // which is the right part (the rear) of the queue.
        if (curr <= min_val && i <= sortedIndex)
        {
            min_index = i;
            min_val = curr;
        }
        q.push(curr);                    // enqueue it straight back
    }
    return min_index;                    // queue is unchanged
}
```

`sortedIndex` is the **last index of the unsorted part**. Positions after it are already sorted.

### `insertMinToRear`: move that element to the rear

```cpp
void insertMinToRear(queue<int> &q, int min_index)
{
    int min_val;
    int n = q.size();
    for (int i = 0; i < n; i++)
    {
        int curr = q.front();
        q.pop();
        if (i != min_index)
            q.push(curr);                // everyone else goes back in order
        else
            min_val = curr;              // hold the minimum aside
    }
    q.push(min_val);                     // enqueue it last
}
```

### `sortQueue`

```cpp
void sortQueue(queue<int> &q)
{
    for (int i = 1; i <= q.size(); i++)
    {
        int min_index = minIndex(q, q.size() - i);
        insertMinToRear(q, min_index);
    }
}
```

At pass `i`, the last `i - 1` positions are sorted, so the unsorted part is indices `0 .. n - i`.

### Trace (slides' `main`: 30, 11, 15, 4)

| Pass `i` | Unsorted indices | Queue before (front → rear) | Min (index) | Queue after |
|---|---|---|---|---|
| 1 | 0..3 | 30 11 15 4 | 4 (3) | 30 11 15 **4** |
| 2 | 0..2 | 30 11 15 \| 4 | 11 (1) | 30 15 **4 11** |
| 3 | 0..1 | 30 15 \| 4 11 | 15 (1) | 30 **4 11 15** |
| 4 | 0..0 | 30 \| 4 11 15 | 30 (0) | **4 11 15 30** |

Output: `4 11 15 30`.

Cost: each pass rotates the queue twice (2n operations), and there are n passes, so **O(n²) time** and **O(1) extra space** (a few `int`s).

> [!warning] The slides mix two naming styles
> The slides' `main` and `minIndex` call `q.enqueue()` / `q.dequeue()` on a `queue<int>`, while `insertMinToRear` calls `q.push()` / `q.pop()`. `std::queue` only has `push` and `pop`, so with the standard library the `enqueue`/`dequeue` lines won't compile. The code above uses `push`/`pop` throughout. In the exam, use one set of names consistently: either the course ADT or `std::queue`.

> [!note] `<=` and duplicates
> With `curr <= min_val`, ties pick the **last** copy of the minimum. That still sorts correctly; it just isn't *stable* (equal elements may swap relative order). Using `<` would pick the first copy and keep it stable.

---

## 9. Practice: tracing queues

These are ours, in the style the exam is likely to use.

### Trace 1: circular array

`Queuet<char> q(4);` then: enqueue A, enqueue B, enqueue C, dequeue, dequeue, enqueue D, enqueue E, enqueue F. Give `front`, `rear`, `count` at the end and the dequeue order.

| Step | `[0] [1] [2] [3]` | `front` | `rear` | `count` |
|---|---|---|---|---|
| start | `_ _ _ _` | 0 | -1 | 0 |
| A, B, C | `A B C _` | 0 | 2 | 3 |
| dequeue → A | `· B C _` | 1 | 2 | 2 |
| dequeue → B | `· · C _` | 2 | 2 | 1 |
| D | `· · C D` | 2 | 3 | 2 |
| E | `E · C D` | 2 | 0 | 3 |
| F | `E F C D` | 2 | 1 | 4 (full) |

At the end: `front = 2`, `rear = 1`, `count = 4`. Dequeue order: **C D E F**.

### Trace 2: queue and stack together

```cpp
queue<int> q; stack<int> s;
for (int i = 1; i <= 4; i++) q.push(i);   // q: 1 2 3 4
s.push(q.front()); q.pop();               // s: 1      q: 2 3 4
s.push(q.front()); q.pop();               // s: 1 2    q: 3 4
q.push(s.top()); s.pop();                 // s: 1      q: 3 4 2
q.push(s.top()); s.pop();                 // s: (empty) q: 3 4 2 1
```

Final queue, front to rear: **3 4 2 1**. Moving the first `k` elements through a stack and back to the rear reverses them and puts them behind the rest.

### Trace 3: linked queue pointers

`QueueL<int> q;` then enqueue 5, enqueue 7, dequeue, dequeue, enqueue 9.

| Step | List | `front` | `rear` | `count` |
|---|---|---|---|---|
| start | (empty) | NULL | NULL | 0 |
| enqueue 5 | 5 | → 5 | → 5 | 1 |
| enqueue 7 | 5 → 7 | → 5 | → 7 | 2 |
| dequeue → 5 | 7 | → 7 | → 7 | 1 |
| dequeue → 7 | (empty) | NULL | (stale, or NULL with the fix) | 0 |
| enqueue 9 | 9 | → 9 | → 9 | 1 |

The last enqueue takes the **empty** branch because `count == 0`, which resets both pointers.

---

## Quick self-test

> [!question]- What does FIFO mean, and which end of a queue does each operation use?
> First In, First Out. `enqueue` adds at the **rear**, `dequeue` removes from the **front**.

> [!question]- Why does the array queue use a circular array?
> With a plain array, `front` and `rear` only move right, so dequeued slots at the start are never reused and the queue "fills up" with free space left. Wrapping the indices with `% MaxSize` reuses them, keeping every operation O(1).

> [!question]- With `MaxSize = 6` and `rear = 5`, where does the next enqueue go?
> `(5 + 1) % 6 = 0`, so slot `0` (if the queue isn't full).

> [!question]- Why does `Queuet` keep a `count`?
> In a circular array, `front` and `rear` are in the same relative position when the queue is full and when it is empty. `count` tells them apart: `0` is empty, `MaxSize` is full.

> [!question]- In a linked queue, why is the front the head of the list?
> Deleting the head is O(1). Deleting the tail of a singly linked list needs its predecessor, which is O(n). Enqueue goes at the tail, which is O(1) thanks to the `rear` pointer.

> [!question]- What goes wrong if linked `enqueue` has no empty-queue case?
> `rear` is `NULL`, so `rear->next = pnew` dereferences a null pointer and crashes, and `front` is never set.

> [!question]- How do you reverse a queue, and what does it cost?
> Dequeue everything onto a stack, then pop everything back into the queue. O(n) time, O(n) extra space.

> [!question]- How does the "sort a queue without extra space" solution work?
> Selection sort by rotation: find the minimum of the unsorted front part by rotating the queue once, rotate again to move that minimum to the rear, and repeat n times. O(n²) time, O(1) extra space.

---

## Cheat sheet

- Queue = FIFO; `enqueue` at the **rear**, `dequeue` from the **front**. Every operation is O(1).
- ADT: construct, `queueIsEmpty`, `queueIsFull`, `enqueue(el)`, `dequeue(el)`, `queueFront(el)` (peek), `queueLength`.
- Uses: waiting-line and event simulation, job scheduling, I/O buffering.
- Circular array: `rear = (rear + 1) % MaxSize; queue[rear] = v; count++;` and `v = queue[front]; front = (front + 1) % MaxSize; count--;`.
- Empty `count == 0`, full `count == MaxSize`. Start `front = 0`, `rear = -1` (rear = last element) or `tail = 0` (tail = next free slot, store then advance).
- Array queue owns heap memory: destructor `delete[]`, deep-copy copy constructor with the **full capacity**.
- Linked: `front` = head (dequeue), `rear` = tail (enqueue), never full. Enqueue has two cases: empty (`front = rear = pnew`) or not (`rear->next = pnew; rear = pnew;`).
- Linked dequeue: `v = front->e; cursor = front; front = front->next; delete cursor; count--;`.
- `std::queue`: `push`, `pop` (returns nothing), `front`, `back`, `empty`, `size`.
- Reverse a queue: queue → stack → queue. Sort without extra space: find min of the unsorted part, rotate it to the rear, n times, O(n²).

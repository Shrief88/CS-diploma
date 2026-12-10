---
tags: [cs505, cpp, queue, fifo, circular-array, linked-queue]
course: "CS505"
lecture: 5
date: 2026-12-10
source: "Lecture5 Queue.pdf"
---
# Lecture 5: Queue

> [!summary] One-line version
> A queue is a list where elements join at one end, the **rear** (**enqueue**), and leave from the other end, the **front** (**dequeue**), so the first element in is the first one out (**FIFO**). An array queue lets `front` and `rear` move forward and **wrap around with `% MaxSize`** (a circular array), so freed slots are reused; a linked queue keeps `front` at the first node and `rear` at the last. With only those operations you can reverse a queue (with a stack's help) and sort one without extra space.

Previous: [[Lecture 4 - Stack]] · Problem solving: [[Lecture 5 - Problem Solving]]

> [!info] Where the material comes from
> The sections follow the slides. This lecture has **no practice sheet questions**.
> Ours: the member function bodies the slides don't write (in `Queuet`, everything except `enqueue` and the copy constructor; in `QueueL`, the constructor, destructor, `queueIsEmpty` and `queueLength`), the copy assignment operator in `Queuet`, the two deleted copy operations in `QueueL`, the exceptions on a full or empty queue and on a capacity below 1, resetting `rear` when the last node leaves a linked queue, section 7 on `std::queue`, the naive-array trace in section 4, and the traces in sections 5, 6, 8 and 9.
> Slide errors corrected: the deck is labeled "Lecture 04" on its title slide and footers, but it is lecture 5. The copy constructor slide belongs to a different class (`Queue`, with `Length`, `Size` and an `int` array) and copies `Size` elements into an array of `Length` slots (section 5). The array `enqueue` slide returns `bool` and uses `queue<Type>`, `array`, `tail` and `array_size`, while the header declares `void enqueue(Type)` with `queue` and `rear`; these notes use the header's names. The node slide comments its element as a "stack element". The first linked enqueue slide skips the empty-queue case (section 6). The linked `dequeue` and `queueFront` print a message on an empty queue and leave `v` unchanged, and `dequeue` leaves `rear` pointing at a deleted node (section 6). The linked `enqueue` slide allocates with `new node` and then sets `pnew->e = v`, which leaks the node if copying `v` throws; these notes write `new node{v, nullptr}` instead (section 6). The usage slide writes `#include <QueueL.h>` instead of `"QueueL.h"` and never deletes the queue it creates with `new`. The sorting slides call `q.enqueue` and `q.dequeue` on a `std::queue`, which only has `push` and `pop` (section 9).
> The slides write `NULL`; these notes write `nullptr`. The headers place their `#include "...cpp"` line after `#endif`; here it is inside the guard.

---

## 1. What a queue is

A queue is a simple container: a linear list of elements where you add at one end and remove at the other. The end where elements join is the **rear**, and the end where they leave is the **front**. Adding an element at the rear is an **enqueue**, and removing the element at the front is a **dequeue**. You never reach into the middle or search by value: access is only by position in the line, meaning the order in which elements arrived.

Because elements leave from the end opposite to the one they joined, the element you dequeue is always the one that has waited longest. This order is called **first in, first out (FIFO)**. A line at a bank counter works the same way: newcomers join the back, and the person at the front is served next. Compare a stack ([[Lecture 4 - Stack]]), where push and pop use the same end, so the newest element leaves first.

```mermaid
flowchart RL
    IN(["enqueue"]) --> R["4 (rear)"] --- C["3"] --- B["2"] --- A["1 (front)"] --> OUT(["dequeue"])
```

Here is the slides' illustration: three elements are waiting, `4` joins, and then one element leaves.

| Step | Operation | Value dequeued | Queue (front to rear) |
|---|---|---|---|
| start | | | `1, 2, 3` |
| 1 | `enqueue(4)` | | `1, 2, 3, 4` |
| 2 | `dequeue()` | `1` | `2, 3, 4` |

`4` joins behind `3`, and the dequeue returns `1`, the element that arrived first, even though `4` is the newest.

> [!note] How these notes write a queue
> Every queue in these notes is written front first: in `2, 3, 4`, `2` leaves next and `4` joined last. Tables label the order as "front to rear" so you can't misread it.

---

## 2. Where queues are used

You reach for a queue whenever things must be handled in the order they arrived, while new ones keep arriving. The slides list these uses:

| Use | What gets enqueued | What a dequeue means |
|---|---|---|
| Simulating waiting lines | A customer who arrives for a service (a bank teller, a checkout) | The customer who has waited longest is served |
| Simulating serviceable events | Each event as it happens (a request, a signal) | The oldest pending event is handled |
| Job scheduling | A task submitted to run (a print job, a program waiting for the processor) | The task that arrived first runs next |
| Input/output buffering | Data from a producer (keystrokes, bytes from a disk or a network) | The consumer takes the oldest data, in the order it was produced |

Buffering is the one you meet most often without noticing it. A keyboard produces keystrokes whenever you type, and a program reads them when it is ready. The queue holds the keystrokes in between, so none are lost and they come out in the order you typed them.

---

## 3. The Queue ADT

Like the stack ADT in [[Lecture 4 - Stack]], the queue ADT lists the operations a queue offers without saying how it stores its data. Sections 5 and 6 implement it twice, on an array and on a linked list.

| Operation | Effect |
|---|---|
| construct | Create an empty queue |
| `queueIsEmpty() → bool` | `true` if the queue has no elements |
| `queueIsFull() → bool` | `true` if no more elements fit |
| `enqueue(el)` | Add `el` at the rear |
| `dequeue(el)` | Copy the front element into `el` and remove it |
| `queueFront(el)` | Copy the front element into `el` without removing it |
| `queueLength() → int` | The number of elements in the queue |

`dequeue` and `queueFront` hand back the element through a reference parameter, the same way Lecture 4's `pop` and `stackTop` do:

```cpp
int x;
q.dequeue(x);      // x now holds the old front, and the queue is one element shorter
q.queueFront(x);   // x now holds the new front; the queue is unchanged
```

Dequeuing from or reading the front of an empty queue has no answer, and enqueuing onto a full array queue has no room. These notes follow Lecture 4's convention and **throw an exception** in those cases: `std::underflow_error` when the queue is empty and `std::overflow_error` when it is full, both from `<stdexcept>`. The array queue's constructor also throws `std::invalid_argument` if you ask for a capacity of 0 or less. Call `queueIsEmpty()` first when an empty queue is a normal outcome in your program.

---

## 4. The circular array

### Why a plain array wastes space

The first idea for an array queue is to keep two indices that only move forward. `front` is the index of the front element and `rear` is the index of the next free slot. An enqueue writes at `rear` and adds 1 to it; a dequeue reads at `front` and adds 1 to it. Here is that idea in an array of 4 slots (a value in parentheses has already been dequeued):

| Operation | `front` | `rear` | Slots `[0..3]` |
|---|---|---|---|
| start | 0 | 0 | `-, -, -, -` |
| enqueue `10, 20, 30, 40` | 0 | 4 | `10, 20, 30, 40` |
| dequeue twice | 2 | 4 | `(10), (20), 30, 40` |
| `enqueue(50)` | 2 | 4 | no room: `rear` is past the last index |

The queue holds only two elements and slots 0 and 1 are free, yet the enqueue fails. Each dequeue leaves a dead slot behind, so the queue drifts toward the high end of the array and runs off it. Shifting every element down one slot on each dequeue would fix that, but then a dequeue costs O(n), the same cost as removing the first element of an array in [[Lecture 3 - Linked List]].

### Wrapping around

The slides' solution is a **circular array**: treat the array as a ring, where the slot after the last index is index 0. Both `front` and `rear` still move forward (clockwise in the slides' picture), but when one passes the last index it goes back to the start. The remainder operator `%` does this in one line:

```cpp
rear = (rear + 1) % MaxSize;     // to enqueue
front = (front + 1) % MaxSize;   // to dequeue
```

With `MaxSize = 8`, `(3 + 1) % 8` is 4, so most steps just add 1; only `(7 + 1) % 8` gives 0.

The slides draw a ring of 8 slots holding five elements, in slots 3 to 7. `front` is 3, the slot of the front element. `rear` is 0, the next free slot, because the last element sits in slot 7 and the next one wraps around.

```mermaid
flowchart LR
    F(["front = 3"]) --> s3
    R(["rear = 0"]) --> s0
    s3["[3] used"] --> s4["[4] used"] --> s5["[5] used"] --> s6["[6] used"] --> s7["[7] used"]
    s7 -->|"wraps"| s0["[0] free"] --> s1["[1] free"] --> s2["[2] free"]
    s2 --> s3
```

Reading clockwise from `front`, the elements are in slots 3, 4, 5, 6, 7. The next enqueue writes into slot 0 and moves `rear` to 1, and the next dequeue removes the element in slot 3 and moves `front` to 4. Slots freed at one end are reused by the other, so the queue never drifts off the array.

> [!tip] `% MaxSize` works like a clock
> On a clock, one hour after 11 is 12, but one hour after 12 is 1, not 13. An index in a circular array behaves the same way with `MaxSize` positions: adding 1 moves to the next slot, and only the last slot wraps to 0.

> [!question]- Trace it: with `MaxSize = 5` and `rear = 3`, you enqueue three elements into a queue with enough room. Which slots do they go into, and what is `rear` at the end?
> They go into slots 3, 4 and 0: `(3 + 1) % 5 = 4` and `(4 + 1) % 5 = 0`. After the third one, `rear = (0 + 1) % 5 = 1`.

---

## 5. Array queue (`Queuet`)

The slides' first implementation stores the elements in a **dynamic array** ([[Lecture 2 - Elementary Data Structures]]) used as a circular array. The constructor takes the capacity, `MaxSize`, with a default of 128, and the class is a template, so the same code works for a queue of `int`, `char` or `string`.

### Why the class keeps a `count`

`front` and `rear` alone can't tell an empty queue from a full one. In an empty queue, nothing separates them, so `front == rear`. Fill every slot and `rear` wraps all the way around to `front` again, so `front == rear` once more. The trace further down shows both: they are equal at the start, and equal again when the queue is full.

So the class also keeps `count`, the number of elements:

- the queue is empty when `count == 0`,
- the queue is full when `count == MaxSize`,
- the front element is `queue[front]`, and the next free slot is `queue[rear]`.

(Another common design keeps no `count` and leaves one slot always unused: the queue is then full when `(rear + 1) % MaxSize == front`. The slides keep a `count`, which also makes `queueLength` a one-liner.)

### The declaration

This is the slides' header. `enqueue` takes the new element by value, and `dequeue` and `queueFront` take a reference to the variable that receives the front. The `const` after `queueFront`, `queueIsEmpty`, `queueIsFull` and `queueLength` promises that they don't change the queue.

```cpp
// File: Queuet.h
// Queue template class definition: circular dynamic array
#ifndef QUEUET_H
#define QUEUET_H

template <class Type>
class Queuet
{
public:
    explicit Queuet(int nelements = 128);           // constructor
    Queuet(const Queuet<Type> &);                   // copy constructor
    Queuet<Type> & operator=(const Queuet<Type> &); // ours: copy assignment
    ~Queuet();                                      // destructor

    void enqueue(Type);                             // add to rear
    void dequeue(Type &);                           // remove from front
    void queueFront(Type &) const;                  // retrieve front
    bool queueIsEmpty() const;                      // test for empty queue
    bool queueIsFull() const;                       // test for full queue
    int  queueLength() const;                       // queue length

private:
    Type *queue;                                    // pointer to dynamic array
    int front, rear, count, MaxSize;
};

#include "Queuet.cpp"                               // the member definitions (below)
#endif // QUEUET_H
```

As in [[Lecture 4 - Stack]], the header includes the `.cpp` file because the compiler needs a template's full code wherever the template is used, and `explicit` stops a plain `int` from silently turning into a queue.

### The member functions

The slides write `enqueue` and a copy constructor (both corrected here); the rest is ours.

```cpp
// File: Queuet.cpp
#include <stdexcept>
#include <utility>

// Constructor: allocate the array and start empty
template <class Type>
Queuet<Type>::Queuet(int nelements) : MaxSize(nelements)
{
    if (MaxSize <= 0)
        throw std::invalid_argument("Queue capacity must be positive");
    queue = new Type[MaxSize];
    front = 0;
    rear = 0;
    count = 0;
}

// Copy constructor: a new array holding the same elements in the same slots
template <class Type>
Queuet<Type>::Queuet(const Queuet<Type> & other) : Queuet(other.MaxSize)
{
    int idx = other.front;                      // slot of the front element
    for (int k = 0; k < other.count; k++) {
        const Type & elem = other.queue[idx];   // read only: other stays unchanged
        queue[idx] = elem;                      // same slot in the copy
        idx = (idx + 1) % MaxSize;              // next slot, wrapping
    }
    front = other.front;
    rear = other.rear;
    count = other.count;
}

// Copy assignment (ours): copy, then swap the copy's contents in
template <class Type>
Queuet<Type> & Queuet<Type>::operator=(const Queuet<Type> & other)
{
    Queuet<Type> copy(other);
    std::swap(queue, copy.queue);
    std::swap(front, copy.front);
    std::swap(rear, copy.rear);
    std::swap(count, copy.count);
    std::swap(MaxSize, copy.MaxSize);
    return *this;           // copy's destructor frees the old array
}

// Destructor
template <class Type>
Queuet<Type>::~Queuet()
{
    delete [] queue;
}

template <class Type>
void Queuet<Type>::enqueue(Type v)
{
    if (queueIsFull())
        throw std::overflow_error("Queue is full");
    queue[rear] = v;                    // store in the free slot at the rear
    rear = (rear + 1) % MaxSize;        // advance clockwise
    count++;
}

template <class Type>
void Queuet<Type>::dequeue(Type & v)
{
    queueFront(v);                      // copy the front out (throws if empty)
    front = (front + 1) % MaxSize;      // advance clockwise
    count--;
}

template <class Type>
void Queuet<Type>::queueFront(Type & v) const
{
    if (queueIsEmpty())
        throw std::underflow_error("Queue is empty");
    const Type & elem = queue[front];   // read only: the queue stays unchanged
    v = elem;
}

template <class Type>
bool Queuet<Type>::queueIsEmpty() const
{
    return count == 0;
}

template <class Type>
bool Queuet<Type>::queueIsFull() const
{
    return count == MaxSize;
}

template <class Type>
int Queuet<Type>::queueLength() const
{
    return count;
}
```

A few points about these functions:

- **`enqueue` stores first, then moves `rear` and `count`.** If copying `v` into the slot throws (a `string` that can't get memory, for example), `rear` and `count` haven't changed, so the queue is exactly as it was. Lecture 4's `push` uses the same order for the same reason.
- **`dequeue` copies first, then moves `front` and `count`.** It calls `queueFront(v)`, which throws on an empty queue and otherwise copies the front element into `v`. Only after that copy succeeds does `front` advance. If the copy into `v` throws, `v` may be partly changed, but `front`, `count` and the stored elements are exactly as they were. Like a stack's pop, nothing is erased: the old value stays in its slot until a later enqueue overwrites it.
- **The copy constructor copies the elements, not the pointer.** The compiler's default copy would copy the address in `queue`, so two objects would share one array and both destructors would free it. `: Queuet(other.MaxSize)` first runs the allocating constructor with the same capacity, so the copy gets its own array. The loop then copies only the `count` elements that are in use, starting at `other.front` and stepping `idx` one slot at a time with `% MaxSize`, into the same slots, so `front` and `rear` can be copied as they are. Stepping `idx` instead of computing `(other.front + k) % MaxSize` keeps every sum at most `MaxSize`, so it can't overflow an `int` even for a huge capacity.
- **`const Type &` reads an element without being able to change it.** `queueFront` is `const`, but that only makes the pointer `queue` constant, not the elements it points to, so `queue[front]` would still allow changes. Binding the element to `const Type & elem` first means `v = elem;` can only read it, even for a `Type` whose assignment would modify its source. The copy constructor reads `other`'s elements the same way.
- **The copy assignment builds a copy, then swaps it in**, as `Stackt`'s does in Lecture 4. After the five swaps, the target holds the new array and indices, and `copy` holds the old ones; `copy`'s destructor frees the old array when the function ends. If the copy throws, the target hasn't been touched.

Here are the operations on a `Queuet<int> q(4);` (capacity 4). A dash marks a slot that has never been written.

| Operation | `front` | `rear` | `count` | `queue[0..3]` | Result |
|---|---|---|---|---|---|
| construct | 0 | 0 | 0 | `-, -, -, -` | empty: `front == rear` |
| `enqueue(10)` | 0 | 1 | 1 | `10, -, -, -` | |
| `enqueue(20)` | 0 | 2 | 2 | `10, 20, -, -` | |
| `enqueue(30)` | 0 | 3 | 3 | `10, 20, 30, -` | |
| `dequeue(x)` | 1 | 3 | 2 | `10, 20, 30, -` | `x = 10` |
| `dequeue(x)` | 2 | 3 | 1 | `10, 20, 30, -` | `x = 20` |
| `enqueue(40)` | 2 | 0 | 2 | `10, 20, 30, 40` | `rear` wraps: `(3 + 1) % 4 = 0` |
| `enqueue(50)` | 2 | 1 | 3 | `50, 20, 30, 40` | reuses slot 0 |
| `enqueue(60)` | 2 | 2 | 4 | `50, 60, 30, 40` | full: `front == rear` again |
| `enqueue(70)` | 2 | 2 | 4 | `50, 60, 30, 40` | throws `overflow_error` |

Reading from `front = 2` and wrapping, the queue holds `30, 40, 50, 60`, front to rear. The plain array in section 4 failed at `enqueue(50)`; the circular one fits two more elements into the slots the dequeues freed.

This program runs the trace above up to `enqueue(60)`, stopping before the `enqueue(70)` that would throw, and then prints the queue by dequeuing until it is empty.

Each queue operation (`enqueue`, `dequeue`, `queueFront`, `queueIsEmpty`, `queueIsFull`, `queueLength`) is **O(1)**: it does a fixed amount of index and `count` bookkeeping and copies at most one element, however long the queue is. The constructor, the copy operations and the destructor are different: they create, copy or destroy a whole array of slots.

```cpp
#include <iostream>
#include "Queuet.h"
using namespace std;

int main()
{
    Queuet<int> q(4);
    int x;
    q.enqueue(10);
    q.enqueue(20);
    q.enqueue(30);
    q.dequeue(x);               // x = 10
    q.dequeue(x);               // x = 20
    q.enqueue(40);              // rear wraps to 0
    q.enqueue(50);
    q.enqueue(60);              // now full

    while (!q.queueIsEmpty()) {
        q.dequeue(x);
        cout << x << " ";
    }
    cout << endl;               // 30 40 50 60
}
```

> [!danger] The slides' copy constructor overflows its array
> The slide is written for a different class, with `Length`, `Size` and an `int` array:
> ```cpp
> Array = new int[Length];
> for (int i = 0; i < Size; i++)
>     Array[i] = other.Array[i];
> ```
> It allocates `Length` slots but copies `Size` of them. If `Length` is the number of elements and `Size` the capacity, every copy of a queue that isn't full writes past the end of the new array (undefined behavior). Allocate the full capacity, as `: Queuet(other.MaxSize)` does above, and store `Type`, not `int`.

> [!question]- Trace it: after the table above (`front = 2`, `rear = 2`, `count = 4`), you call `dequeue(x)` twice and then `enqueue(70)`. What are `front`, `rear` and `count`, and which slot holds `70`?
> The dequeues return `30` and `40` and move `front` to 3 and then to `(3 + 1) % 4 = 0`, with `count` down to 2. `enqueue(70)` writes into `queue[rear]`, slot 2, and moves `rear` to 3. So `front = 0`, `rear = 3`, `count = 3`, and the queue is `50, 60, 70`.

---

## 6. Linked queue (`QueueL`)

An array queue has a fixed capacity: you choose `MaxSize` up front, and either some slots go unused or the queue fills up. A **linked queue** stores each element in its own node ([[Lecture 3 - Linked List]]), so it grows and shrinks one node at a time. The price, as the slides say, is more space: one extra `next` pointer per element.

A linked queue needs **two pointers**: `front` to the first node, where dequeues happen, and `rear` to the last node, where enqueues happen. The choice of ends follows from Lecture 3's costs. Deleting the head node is O(1), and so is inserting after the last node when you keep a pointer to it (Lecture 3's `tail`). Deleting the last node is O(n) in a singly linked list, because you must walk to the node before it. So the front of the queue is the head of the list, and the rear is the tail.

```mermaid
flowchart LR
    F([front]) --> A["1"] --> B["2"] --> C["3"] --> N[nullptr]
    R([rear]) --> C
```

### Enqueue

To enqueue `v`, build a new node whose `next` is `nullptr` (it will be the last node), link the current last node to it, and move `rear` to it. An empty queue has no last node to link from, so there the new node becomes both `front` and `rear`:

```cpp
NodePointer pnew = new node{v, nullptr};    // e = v, next = nullptr
if (queueIsEmpty())
    front = pnew;           // the only node is also the front
else
    rear->next = pnew;      // link the old rear to the new node
rear = pnew;                // the new node is the rear
count++;
```

Enqueuing `4` onto the queue `1, 2, 3` gives:

```mermaid
flowchart LR
    F([front]) --> A["1"] --> B["2"] --> C["3"] --> P["4 (pnew)"] --> N[nullptr]
    R([rear]) --> P
```

`new node{v, nullptr}` builds the node with `e = v` and `next = nullptr` in one step. The slides write `new node` and then `pnew->e = v; pnew->next = NULL;` as separate lines; if that assignment throws, nothing deletes the node, so it leaks. With the one-step form, a throwing copy makes `new` free the node itself, and if `new` fails or copying `v` throws, no pointer or `count` has changed yet, so the queue is left as it was.

> [!danger] Enqueuing onto an empty queue without the empty test
> The slides' first enqueue picture shows only the non-empty case:
> ```cpp
> rear->next = pnew;
> rear = pnew;
> ```
> On an empty queue, `rear` is `nullptr`, so `rear->next` dereferences a null pointer (undefined behavior, usually a crash), and `front` would never point at the new node anyway. The slides' full `enqueue` adds the `queueIsEmpty()` case, as above.

### Dequeue

Dequeuing uses the same four steps as Lecture 4's linked pop: save the front element, keep a pointer to the old front node, advance `front`, then delete the old node. The queue version also lowers `count`, and when the last node leaves it sets `rear` to `nullptr`. These lines assume the queue isn't empty: on an empty queue `front` is `nullptr`, so `front->e` would dereference a null pointer. The full `dequeue` below calls `queueFront(v)` first, which throws `std::underflow_error` in that case.

```cpp
v = front->e;               // save the front element
NodePointer cursor = front; // remember the node to free
front = front->next;        // the next node becomes the front
delete cursor;              // free the old front
if (front == nullptr)       // removed the last node
    rear = nullptr;
count--;
```

This is the queue `1, 2, 3` right after `front = front->next;` and before `delete cursor;`. `cursor` still holds the old front node, `front` has moved to the next node, and `rear` hasn't moved:

```mermaid
flowchart LR
    K([cursor]) --> A["1 (old front)"] --> B["2"] --> C["3"] --> N[nullptr]
    F([front]) --> B
    R([rear]) --> C
```

`delete cursor;` then frees node `1`, and the queue is `2, 3`. Without `cursor`, nothing would point at node `1` once `front` moved, and its memory could never be freed.

| Operation | `front` | `rear` | `count` | List (front first) | Result |
|---|---|---|---|---|---|
| construct | `nullptr` | `nullptr` | 0 | (empty) | |
| `enqueue(4)` | node `4` | node `4` | 1 | `4` | empty case: both point to the new node |
| `enqueue(5)` | node `4` | node `5` | 2 | `4 → 5` | node `4`'s `next` is node `5` |
| `dequeue(x)` | node `5` | node `5` | 1 | `5` | `x = 4` |
| `dequeue(x)` | `nullptr` | `nullptr` | 0 | (empty) | `x = 5`; `rear` reset |

The `rear = nullptr;` line is ours. The slides' `dequeue` never touches `rear`, so after the last node is deleted, `rear` still holds that node's address: a dangling pointer ([[Lecture 1 - Pointers]]). Their code happens to survive, because the next `enqueue` sees an empty queue and overwrites `rear` before using it. But any code that follows `rear` while the queue is empty (a function that reads the rear element, or an `enqueue` written without the empty test) would use freed memory. With the reset, an empty queue always has `front` and `rear` both `nullptr`, the same rule Lecture 3 keeps for `head` and `tail`.

### The class

The slides' header has no `queueIsFull`: a linked queue has no fixed capacity. An enqueue can still fail, when `new` runs out of heap memory (it throws `std::bad_alloc`) or when copying the `Type` value throws. The `node` class sits in the private part, so code outside `QueueL` can't create or relink nodes.

```cpp
// File: QueueL.h
// Linked list queue class definition
#ifndef QUEUEL_H
#define QUEUEL_H

template <class Type>
class QueueL
{
public:
    QueueL();                                       // constructor
    ~QueueL();                                      // destructor
    QueueL(const QueueL &) = delete;                // ours: no copying
    QueueL & operator=(const QueueL &) = delete;    // ours: no assignment

    void enqueue(Type);                             // add to rear
    void dequeue(Type &);                           // remove from front
    void queueFront(Type &) const;                  // retrieve front
    bool queueIsEmpty() const;                      // test for empty queue
    int  queueLength() const;                       // queue length

private:
    class node                                      // hidden from the user
    {
    public:
        Type e;                                     // queue element
        node *next;                                 // pointer to next node
    };

    typedef node * NodePointer;
    NodePointer front, rear;                        // pointers
    int count;                                      // length
};

#include "QueueL.cpp"                               // the member definitions (below)
#endif // QUEUEL_H
```

`count` is an `int`, matching the slides' `int queueLength() const`, so these notes assume a `QueueL` never holds more than `INT_MAX` elements (about 2.1 billion); one more `count++` would overflow.

The slides declare no copy constructor for `QueueL`. Without one, the compiler's default copy would copy only the `front` and `rear` addresses, so two queues would share the same nodes, and both destructors would delete them. The two `= delete` lines turn `QueueL<int> b = a;` and `b = a;` into compile errors instead.

The slides write `enqueue`, `dequeue` and `queueFront`; here `dequeue` and `queueFront` throw instead of printing a message, and `dequeue` resets `rear`. The other bodies are ours.

```cpp
// File: QueueL.cpp
#include <stdexcept>

template <class Type>
QueueL<Type>::QueueL()
{
    front = nullptr;            // empty
    rear = nullptr;
    count = 0;
}

template <class Type>
QueueL<Type>::~QueueL()
{
    while (front != nullptr) {  // free every node
        NodePointer cursor = front;
        front = front->next;
        delete cursor;
    }
}

template <class Type>
void QueueL<Type>::enqueue(Type v)
{
    NodePointer pnew = new node{v, nullptr};    // e = v, next = nullptr
    if (queueIsEmpty())
        front = pnew;           // the only node is also the front
    else
        rear->next = pnew;      // link the old rear to the new node
    rear = pnew;                // the new node is the rear
    count++;
}

template <class Type>
void QueueL<Type>::dequeue(Type & v)
{
    queueFront(v);              // copy the front out (throws if empty)
    NodePointer cursor = front;
    front = front->next;
    delete cursor;
    if (front == nullptr)       // removed the last node
        rear = nullptr;
    count--;
}

template <class Type>
void QueueL<Type>::queueFront(Type & v) const
{
    if (queueIsEmpty())
        throw std::underflow_error("Queue is empty");
    const Type & elem = front->e;   // read only: the queue stays unchanged
    v = elem;
}

template <class Type>
bool QueueL<Type>::queueIsEmpty() const
{
    return front == nullptr;
}

template <class Type>
int QueueL<Type>::queueLength() const
{
    return count;
}
```

`enqueue`, `dequeue`, `queueFront`, `queueIsEmpty` and `queueLength` are all **O(1)**: each one changes a fixed number of pointers and `count` and copies at most one element. None of them walks the list, thanks to the `rear` pointer and the `count`. Only the destructor visits every node.

This is the slides' usage example, which enqueues `4` three times. It writes `#include "QueueL.h"` with quotes, the standard convention for a header that belongs to your own project (angle brackets are the convention for standard and library headers), and it makes the queue a local object instead of a `new` that is never deleted:

```cpp
#include <iostream>
#include "QueueL.h"
using namespace std;

int main()
{
    QueueL<int> myq;            // its destructor frees the nodes
    myq.enqueue(4);
    myq.enqueue(4);
    myq.enqueue(4);
    cout << myq.queueLength() << endl;   // 3
}
```

> [!question]- Trace it: a `QueueL<int>` holds `7` (front) and `8` (rear). You call `dequeue(x)`, `enqueue(9)`, `dequeue(x)`. What is `x`, and which nodes do `front` and `rear` point to?
> The first dequeue sets `x = 7` and moves `front` to node `8`, which is also the rear. `enqueue(9)` links node `8` to a new node `9` and moves `rear` there. The second dequeue sets `x = 8` and moves `front` to node `9`. So `x = 8`, and `front` and `rear` both point to node `9`.

### Array or linked

| | Array queue (`Queuet`) | Linked queue (`QueueL`) |
|---|---|---|
| Storage | One block of `MaxSize` slots, used as a ring | One node per element, allocated on each enqueue |
| Memory per element | The element only | The element plus a `next` pointer |
| Size limit | Full at `MaxSize` elements | No fixed capacity (an enqueue fails only if allocation or copying the element throws) |
| `enqueue`, `dequeue`, `queueFront` | O(1) | O(1) |
| Empty test | `count == 0` | `front == nullptr` |
| Full test | `count == MaxSize` | none |

The slides' exercises ask you to build both versions yourself: a queue on a circular dynamic array, as in section 5, and a queue on top of a linked list ADT. With Lecture 3's `List` class, an enqueue is `insertEnd` (O(n) unless you add a tail pointer to `List`), and a dequeue moves to the head with `toFirst()`, reads the data with `retrieveData`, and calls `deleteFirst`.

---

## 7. The standard library's `std::queue`

The two problems below use `std::queue` from `<queue>`, the queue the C++ standard library provides, so each program is complete on its own. It is a class template like `Queuet` and `QueueL`, but its member names differ. Its `push` adds at the rear, and its `pop` removes the front and returns nothing:

| Course ADT | `std::queue<T> q` |
|---|---|
| `enqueue(el)` | `q.push(el)` (adds at the rear) |
| `queueFront(el)` | `el = q.front()` (returns the front) |
| `dequeue(el)` | `el = q.front(); q.pop();` (`pop` only removes) |
| `queueIsEmpty()` | `q.empty()` |
| `queueLength()` | `q.size()` |
| (none) | `q.back()`, the rear element |
| `queueIsFull()` | (none: it grows as needed) |

```cpp
#include <iostream>
#include <queue>
using namespace std;

int main()
{
    queue<int> q;
    q.push(4);
    q.push(9);
    q.push(2);
    int x = q.front();  // read the front: 4
    q.pop();            // then remove it
    cout << x << " " << q.front() << " " << q.back() << " " << q.size() << endl;   // 4 9 2 2
}
```

`std::queue` has no `enqueue` or `dequeue` members. The sorting slides call `q.enqueue(...)` and `q.dequeue()` on a `std::queue`, which doesn't compile; the code in section 9 uses `push` and `pop`.

> [!warning] `front()` and `pop()` on an empty `std::queue`
> Like `std::stack`, `std::queue` doesn't check: calling `q.front()`, `q.back()` or `q.pop()` on an empty queue is undefined behavior. Test `q.empty()` (or `q.size()`) first whenever the queue could be empty.

---

## 8. Reversing a queue

The first problem: given a queue, reverse it, using only the standard operations (enqueue, dequeue and an empty test). The slides' example:

| | Queue (front to rear) |
|---|---|
| Input | `5, 24, 9, 6, 8, 4, 1, 8, 3, 6` |
| Output | `6, 3, 8, 1, 4, 8, 6, 9, 24, 5` |

A single rotation of the queue doesn't help. If you dequeue every element and enqueue it again, FIFO brings them back in exactly the same order, so a full rotation leaves the queue unchanged. You could reverse it with rotations alone, moving one element into place per rotation, but that takes `n` rotations of up to `n` moves each, O(n²) work. The slides' method takes O(n) time by passing the elements through a structure that hands them back in the opposite order: a stack, last in, first out ([[Lecture 4 - Stack]] lists reversing a sequence as one of its uses).

The algorithm has two loops:

1. Dequeue every element and push it onto a stack. The front element goes in first, so it ends up at the bottom; the rear element ends up on top.
2. Pop every element off the stack and enqueue it. The old rear comes off first, so it becomes the new front.

```cpp
#include <iostream>
#include <queue>
#include <stack>
using namespace std;

void reverseQueue(queue<int> & q)
{
    stack<int> s;
    while (!q.empty()) {        // 1. move every element onto the stack
        s.push(q.front());
        q.pop();
    }
    while (!s.empty()) {        // 2. move them back, top first
        q.push(s.top());
        s.pop();
    }
}

void print(queue<int> & q)      // empties q while it prints
{
    while (!q.empty()) {
        cout << q.front() << " ";
        q.pop();
    }
    cout << endl;
}

int main()
{
    queue<int> q;
    for (int v = 10; v <= 100; v += 10)
        q.push(v);              // 10 20 30 ... 100
    reverseQueue(q);
    print(q);                   // 100 90 80 70 60 50 40 30 20 10
}
```

The slides' `main` pushes `10` to `100` with ten separate `push` calls; the loop does the same. `print` takes the queue by reference and dequeues to reach each element, so the queue is empty afterward. Pass it by value (`queue<int> q`) if you want to keep the original.

Here is `reverseQueue` on the queue `1, 2, 3`:

| Step | Action | Queue (front to rear) | Stack (bottom to top) |
|---|---|---|---|
| start | | `1, 2, 3` | (empty) |
| 1 | push `1` onto the stack, dequeue it | `2, 3` | `1` |
| 2 | push `2`, dequeue | `3` | `1, 2` |
| 3 | push `3`, dequeue | (empty) | `1, 2, 3` |
| 4 | enqueue the top, `3`, pop | `3` | `1, 2` |
| 5 | enqueue `2`, pop | `3, 2` | `1` |
| 6 | enqueue `1`, pop | `3, 2, 1` | (empty) |

Each element is moved twice, once into the stack and once back, so the reversal is **O(n)** time. It also uses **O(n)** extra space, since the stack holds every element at the end of the first loop.

> [!tip] A queue keeps order, a stack reverses it
> Passing a sequence through a queue gives back the same order; passing it through a stack gives back the reverse. Whenever a problem asks you to reverse something that only offers front or top access, think "stack in the middle".

---

## 9. Sorting a queue

The second problem: given a queue of random elements, sort it so the smallest element is at the front, **without extra space**. That rules out a second queue, a stack or an array to hold the elements; only a few `int` variables are allowed. The slides allow enqueue, dequeue and an empty test, and their code also reads the front element and the size.

| | Queue (front to rear) |
|---|---|
| Input | `11, 5, 4, 21` |
| Output | `4, 5, 11, 21` |

### The idea

The solution is a **selection sort**: repeatedly find the smallest element that isn't sorted yet and move it to the end of the sorted part. Here the sorted part grows at the **rear** of the queue:

1. Find the minimum in the unsorted part of the queue.
2. Move it to the rear.
3. Repeat; after `k` rounds, the last `k` positions hold the `k` smallest elements in ascending order, and the first `n - k` positions are still unsorted.

A queue only lets you see its front, so how do you look at every element? By **cycling**: dequeue the front element and enqueue it right back, `n` times. After one full cycle, the queue is in its original order again, and you have seen each element once, along with its position `i` (0 is the front). Both helper functions below cycle the queue once.

### The code

`minIndex` cycles the queue once and returns the position of the smallest element among positions `0` to `sortedIndex`. Despite its name, `sortedIndex` is the **last position of the unsorted part**: positions after it are already sorted, and the test `i <= sortedIndex` skips them. `insertMinToRear` cycles the queue once more and enqueues every element except the one at `min_index`, which it holds aside and enqueues last. It assumes `min_index` is a valid position (0 to `n - 1`); with any other value no element is held aside, and it would enqueue an extra `0`. `sortQueue` runs one round per element, shrinking the unsorted part by one each time.

```cpp
#include <climits>
#include <iostream>
#include <queue>
using namespace std;

// Index of the smallest element among positions 0 to sortedIndex
int minIndex(queue<int> & q, int sortedIndex)
{
    int min_index = -1;
    int min_val = INT_MAX;
    int n = q.size();
    for (int i = 0; i < n; i++) {
        int curr = q.front();
        q.pop();
        // i <= sortedIndex skips the sorted part at the rear
        if (curr <= min_val && i <= sortedIndex) {
            min_index = i;
            min_val = curr;
        }
        q.push(curr);           // back to the rear: one full cycle keeps the order
    }
    return min_index;
}

// Move the element at position min_index to the rear
// (min_index must be a valid position in q)
void insertMinToRear(queue<int> & q, int min_index)
{
    int min_val = 0;
    int n = q.size();
    for (int i = 0; i < n; i++) {
        int curr = q.front();
        q.pop();
        if (i != min_index)
            q.push(curr);       // everything else goes back in order
        else
            min_val = curr;     // hold the minimum aside
    }
    q.push(min_val);            // and add it last
}

void sortQueue(queue<int> & q)
{
    size_t n = q.size();                            // size_t: the type size() returns
    for (size_t sorted = 0; sorted < n; sorted++) { // sorted = rounds done so far
        int min_index = minIndex(q, n - 1 - sorted);
        insertMinToRear(q, min_index);
    }
}

int main()
{
    queue<int> q;
    q.push(30);
    q.push(11);
    q.push(15);
    q.push(4);

    sortQueue(q);

    while (!q.empty()) {        // print the sorted queue
        cout << q.front() << " ";
        q.pop();
    }
    cout << endl;               // 4 11 15 30
}
```

Two small changes from the slides. First, the slides' `sortQueue` counts `int i` from 1 while `i <= q.size()` and passes `q.size() - i`, which compares an `int` with the unsigned value `size()` returns. This version stores the size in `size_t n`, the same unsigned type `size()` returns, and counts the finished rounds, `sorted`, from 0 while `sorted < n`. In round `sorted`, `n - 1 - sorted` is the last unsorted position, the same value as the slides' `n - i` with `i = sorted + 1`, and the counter never has to step past `n`. (The helpers keep the slides' `int` positions, so they handle queues of up to `INT_MAX` elements.) Second, `INT_MAX`, the largest `int`, needs `<climits>`; it is a starting minimum that any element is less than or equal to.

### Tracing it

Take the slides' `main`, with the queue `30, 11, 15, 4` (`n = 4`). Here is the whole sort, one row per round. `sortedIndex` is the `n - 1 - sorted` that `sortQueue` passes to `minIndex`:

| Round | `sorted` | `sortedIndex` | Unsorted part | Minimum (position) | Queue after `insertMinToRear` |
|---|---|---|---|---|---|
| 1 | 0 | 3 | `30, 11, 15, 4` | `4` (3) | `30, 11, 15, 4` |
| 2 | 1 | 2 | `30, 11, 15` | `11` (1) | `30, 15, 4, 11` |
| 3 | 2 | 1 | `30, 15` | `15` (1) | `30, 4, 11, 15` |
| 4 | 3 | 0 | `30` | `30` (0) | `4, 11, 15, 30` |

Round 1 searches all four positions and finds the minimum, `4`, at position 3. That is already the rear, so moving it to the rear leaves the queue as it was: `30, 11, 15, 4`, with `4` now counted as the sorted part. In every round, the sorted part at the rear (`4`, then `4, 11`, then `4, 11, 15`) grows by one element in ascending order.

Here is round 2 in detail. `minIndex(q, 2)` runs on the queue round 1 left, `30, 11, 15, 4`, and position 3 belongs to the sorted part:

| `i` | `curr` | `i <= 2`? | `min_val` | `min_index` | Queue after `push(curr)` |
|---|---|---|---|---|---|
| start | | | `INT_MAX` | -1 | `30, 11, 15, 4` |
| 0 | `30` | yes, `30 <= INT_MAX` | `30` | 0 | `11, 15, 4, 30` |
| 1 | `11` | yes, `11 <= 30` | `11` | 1 | `15, 4, 30, 11` |
| 2 | `15` | yes, but `15 > 11` | `11` | 1 | `4, 30, 11, 15` |
| 3 | `4` | no: sorted part | `11` | 1 | `30, 11, 15, 4` |

The cycle leaves the queue in its original order and returns 1, the position of `11`. `4` is smaller, but it was placed in round 1 and is skipped. `insertMinToRear(q, 1)` then gives `30, 15, 4, 11`, the round 2 row above.

Each round cycles the queue twice, which is `2n` dequeues and `2n` enqueues, and there are `n` rounds. So the sort takes **O(n²)** time but only **O(1)** extra space: a handful of counter and `int` variables, however long the queue is.

> [!warning] Without `i <= sortedIndex` the sort never moves on
> If `minIndex` searched every position, it would find the overall minimum every round. That element is already at the rear after round 1, so every later round moves it to the rear again and nothing changes: `30, 11, 15, 4` would stay `30, 11, 15, 4`. The unsorted part has to shrink by one each round.

> [!question]- Trace it: sort the slides' other example, `11, 5, 4, 21`. What is the queue after each round?
> Round 1 moves `4` (position 2) to the rear: `11, 5, 21, 4`. Round 2 searches positions 0 to 2 and moves `5`: `11, 21, 4, 5`. Round 3 searches positions 0 and 1 and moves `11`: `21, 4, 5, 11`. Round 4 moves `21`: `4, 5, 11, 21`.

---

## Cheat sheet

- **Queue**: enqueue at the **rear**, dequeue at the **front**; first in, first out. `queueFront` reads the front without removing it. Write queues front to rear and label the order.
- **ADT**: construct, `queueIsEmpty`, `queueIsFull`, `enqueue(el)`, `dequeue(el)`, `queueFront(el)`, `queueLength`. `dequeue` and `queueFront` return the element through a reference parameter. These notes throw `underflow_error` on an empty dequeue or front, `overflow_error` on a full enqueue, and `invalid_argument` on a capacity below 1.
- **Circular array**: `rear = (rear + 1) % MaxSize;` and `front = (front + 1) % MaxSize;`. Without the wrap, dequeued slots are wasted and the queue runs off the end of the array.
- **Array queue (`Queuet`)**: `front` is the front element's slot, `rear` the next free slot. Empty: `count == 0`. Full: `count == MaxSize`. `front == rear` in both cases, so `front` and `rear` alone can't tell them apart.
- **Array enqueue**: full check, `queue[rear] = v;`, advance `rear`, `count++` (store first). **Array dequeue**: empty check, `v = queue[front];`, advance `front`, `count--` (copy first).
- **Copying `Queuet`**: allocate a new array of `MaxSize` and copy the `count` live elements from `front`, wrapping; copy assignment copies, then swaps.
- **Linked queue (`QueueL`)**: `front` is the head node, `rear` the last node. Enqueue: `pnew = new node{v, nullptr};` then `front = pnew` if empty, else `rear->next = pnew`; then `rear = pnew; count++`. Dequeue: empty check, `v = front->e; cursor = front; front = front->next; delete cursor;`, set `rear = nullptr` if `front` became `nullptr`, and `count--`. Copy operations deleted.
- **Cost**: each queue operation (enqueue, dequeue, front, the empty and full tests, length) is O(1) in both versions, assuming copying one element is O(1). The array reserves `MaxSize` slots; the linked queue pays one `next` pointer per element.
- **`std::queue`**: `push` (at the rear), `front()`, `back()`, `pop()` (returns nothing), `empty()`, `size()`. No `enqueue` or `dequeue`. `front()` or `pop()` on an empty one is undefined behavior.
- **Reverse a queue**: dequeue everything onto a stack, then pop everything back into the queue. O(n) time, O(n) extra space.
- **Sort a queue in place**: selection sort with the sorted part at the rear. Each round, `minIndex` cycles the queue to find the minimum among positions `0` to `n - 1 - sorted`, and `insertMinToRear` cycles again to move it to the rear. O(n²) time, O(1) extra space.

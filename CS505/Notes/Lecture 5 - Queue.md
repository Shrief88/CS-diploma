---
tags: [cs505, cpp, queue, fifo, circular-array, linked-list]
course: "CS505"
lecture: 5
date: 2026-12-08
source: "Lecture5 Queue.pdf"
---
# Lecture 5: Queue

> [!summary] One-line version
> A queue serves elements in **first-in, first-out (FIFO)** order. You enqueue at the rear and dequeue at the front, using either circular array indices or pointers to the two ends of a linked list.

Previous: [[Lecture 4 - Stack]] · Problem solving: [[Lecture 5 - Problem Solving]]

> [!info] Where the material comes from
> The sections follow the Queue slides, which are labeled Lecture 4 in the deck and listed as Lecture 5 in the course. This lecture has **no practice sheet questions**.
> The C++ examples complete the slide declarations and use `nullptr` where the slides use `NULL`. Section 5 uses the `Queuet.h` signatures and copies wrapped values in FIFO order. Section 6 resets `rear` when the last node is removed. Section 7 uses consistent `std::queue` calls in the slide algorithms.

---

## 1. FIFO order

The front of a queue holds the element that has waited longest. The rear is the end where the next item joins. If you enqueue `4` behind `1, 2, 3`, the next dequeue still gives you `1`. A [[Lecture 4 - Stack|stack]] removes the most recently added element because its insertions and removals use the same end.

```mermaid
flowchart LR
    E[enqueue 4] --> C[3 at rear] --- B[2] --- A[1 at front] --> D[dequeue 1]
```

| Operation | Value removed | Queue from front to rear |
|---|---|---|
| Start | | `1, 2, 3` |
| `enqueue(4)` | | `1, 2, 3, 4` |
| `dequeue(v)` | `1` | `2, 3, 4` |

---

## 2. Circular indexing

If you move `front` forward in a plain array, the slots behind it become free. At the last index, a circular array lets you advance to index `0` and use those slots again. With capacity `MaxSize`, `(index + 1) % MaxSize` advances either index by one slot.

In the array queue (`Queuet`), `front` is the next slot to read and `rear` is the next slot to write. Enqueue writes at `rear` and then advances it. Dequeue reads at `front` and then advances it. Keep a `count` because `front == rear` holds both when the queue is empty (`count == 0`) and when it is full (`count == MaxSize`).

| Operation, capacity 3 | `front` | `rear` | `count` | Queue from front to rear |
|---|---:|---:|---:|---|
| Start | 0 | 0 | 0 | Empty |
| Enqueue `10`, `20` | 0 | 2 | 2 | `10, 20` |
| Dequeue `10` | 1 | 2 | 1 | `20` |
| Enqueue `30` | 1 | 0 | 2 | `20, 30` |
| Enqueue `40` | 1 | 1 | 3 | `20, 30, 40` |

> [!note] Two meanings of `rear`
> In the linked diagrams, `rear` points to the last occupied node. The circular array diagram and enqueue code track the **next write slot**, using `rear` or `tail` for that index. The array code below calls it `rear`.

---

## 3. Where queues are used

A queue gives each of these systems a next item to serve while new work can still join at the rear.

| Application | What waits in the queue |
|---|---|
| Waiting-line simulation | Customers waiting for the next available server |
| Event simulation | Events processed in the order they arrive |
| FIFO job scheduling | Jobs waiting for a worker |
| Input/output buffering | Data waiting for a consumer to read it in arrival order |

---

## 4. The Queue ADT

The ADT specifies the operations you can ask for. An array and a linked list provide the same FIFO behavior with different storage.

| Operation | Effect |
|---|---|
| Construct | Start with an empty queue |
| `queueIsEmpty()` | Test whether there are any elements |
| `queueIsFull()` | Test whether a bounded queue has reached capacity |
| `enqueue(el)` | Add a value at the rear |
| `dequeue(el)` | Write the front value to `el` and remove it |
| `queueFront(el)` | Write the front value to `el` and keep it in the queue |
| `queueLength()` | Return the number of elements currently stored |

The slide declarations use `Type&` for `dequeue` and `queueFront`. Pass a variable to receive the value. The examples below throw on empty access, so call `queueIsEmpty()` first when an empty queue is a normal outcome. The linked queue (`QueueL`) grows one node at a time.

---

## 5. Array queue (`Queuet`)

`Queuet<Type>` owns a dynamically allocated array with a fixed capacity for the lifetime of that storage. Its constructor accepts a positive capacity and defaults to `128`. `count` starts at zero, increases on a successful enqueue, and decreases on a successful dequeue. `queueIsFull()` tests `count == MaxSize`, so all `MaxSize` slots are usable.

This implementation completes the operations declared in `Queuet.h`. It uses the header's `void enqueue(Type)` and reports a full queue with an exception. The enqueue slide shows a different, Boolean-returning signature that reports failure with `false`.

```cpp
#include <stdexcept>
#include <utility>

template <class Type>
class Queuet {
public:
    explicit Queuet(int nelements = 128) : MaxSize(nelements) {
        if (MaxSize <= 0) {
            throw std::invalid_argument("Queue capacity must be positive");
        }
        queue = new Type[MaxSize];
    }

    Queuet(const Queuet& other) : Queuet(other.MaxSize) {
        front = other.front;
        rear = other.rear;
        count = other.count;
        int pos = front;
        for (int i = 0; i < count; ++i) {
            queue[pos] = other.queue[pos];
            pos = (pos + 1) % MaxSize;
        }
    }

    Queuet& operator=(const Queuet& other) {
        Queuet copy(other);
        std::swap(queue, copy.queue);
        std::swap(front, copy.front);
        std::swap(rear, copy.rear);
        std::swap(count, copy.count);
        std::swap(MaxSize, copy.MaxSize);
        return *this;
    }

    ~Queuet() { delete[] queue; }

    bool queueIsEmpty() const { return count == 0; }
    bool queueIsFull() const { return count == MaxSize; }
    int queueLength() const { return count; }

    void enqueue(Type el) {
        if (queueIsFull()) {
            throw std::overflow_error("Queue is full");
        }
        queue[rear] = el;
        rear = (rear + 1) % MaxSize;
        ++count;
    }

    void dequeue(Type& el) {
        queueFront(el);
        front = (front + 1) % MaxSize;
        --count;
    }

    void queueFront(Type& el) const {
        if (queueIsEmpty()) {
            throw std::underflow_error("Queue is empty");
        }
        el = queue[front];
    }

private:
    Type* queue;
    int front = 0;
    int rear = 0;
    int count = 0;
    int MaxSize;
};
```

The copy constructor allocates its own array and visits exactly `count` slots starting at `front`. This works when a queue wraps across index `0`. Assignment first makes that deep copy, then swaps storage and indices with it. The temporary's destructor releases the original destination array.

> [!danger] Copying the wrong array slots
> The slide's copy sketch loops from index `0`. A wrapped queue can still have a live value at the end of the array, so start at `front` and advance circularly. Copying just the pointer also makes both destructors try to free the same array.

---

## 6. Linked queue (`QueueL`)

A `QueueL` stores elements in a singly linked list, as in [[Lecture 3 - Linked List]]. Each `node` stores a value `e` and a pointer `next`. The queue keeps both `front` and `rear` so it can remove the first node and append at the end in constant time. An empty queue starts with both pointers set to `nullptr`. When one node remains, both pointers refer to that node.

```mermaid
flowchart LR
    F[front] --> A[10]
    A --> B[20]
    B --> C[30]
    R[rear] --> C
    C --> N[nullptr]
```

The implementation below completes the slide declarations and keeps the slide's two enqueue cases. It adds the empty-state reset after the last dequeue and frees the remaining nodes in the destructor. Copying is disabled here because the slides do not define a deep copy for `QueueL`.

```cpp
#include <stdexcept>

template <class Type>
class QueueL {
public:
    QueueL() = default;
    QueueL(const QueueL&) = delete;
    QueueL& operator=(const QueueL&) = delete;

    ~QueueL() {
        while (front != nullptr) {
            NodePointer cursor = front;
            front = front->next;
            delete cursor;
        }
    }

    bool queueIsEmpty() const { return count == 0; }
    int queueLength() const { return count; }

    void enqueue(Type v) {
        NodePointer pnew = new node{v, nullptr};
        if (queueIsEmpty()) {
            front = pnew;
        } else {
            rear->next = pnew;
        }
        rear = pnew;
        ++count;
    }

    void dequeue(Type& v) {
        queueFront(v);
        NodePointer cursor = front;
        front = front->next;
        delete cursor;
        --count;
        if (front == nullptr) {
            rear = nullptr;
        }
    }

    void queueFront(Type& v) const {
        if (queueIsEmpty()) {
            throw std::underflow_error("Queue is empty");
        }
        v = front->e;
    }

private:
    struct node {
        Type e;
        node* next;
    };
    using NodePointer = node*;

    NodePointer front = nullptr;
    NodePointer rear = nullptr;
    int count = 0;
};
```

| Operation | `front` | `rear` | `count` |
|---|---|---|---:|
| Construct | `nullptr` | `nullptr` | 0 |
| Enqueue `10` | Node `10` | Node `10` | 1 |
| Enqueue `20` | Node `10` | Node `20` | 2 |
| Dequeue `10` | Node `20` | Node `20` | 1 |
| Dequeue `20` | `nullptr` | `nullptr` | 0 |

> [!danger] Removing the last node
> The slide advances `front` and deletes the old node. On the last removal that also leaves `rear` pointing at freed memory unless you reset it to `nullptr`.

For the slides' usage example you can construct `QueueL<int> myq;` as a local object and call `myq.enqueue(4)` three times. The destructor handles cleanup when `myq` leaves scope.

### Array and linked storage

| Implementation | Enqueue, dequeue, peek, length | Storage |
|---|---|---|
| `Queuet` | `O(1)` per operation | `O(MaxSize)`, allocated up front |
| `QueueL` | `O(1)` per operation | `O(n)`, one node and one `next` pointer per element |

These bounds treat the element operations as constant time.

---

## 7. Reversing and sorting a queue

### Reversing a queue

To reverse a queue, dequeue each value onto a stack. The last dequeued value becomes the top of the stack. Pop the stack back into the queue to put that value at the front. For `n` values, reversal takes `O(n)` time and `O(n)` extra space.

```cpp
#include <queue>
#include <stack>

void reverseQueue(std::queue<int>& q) {
    std::stack<int> pending;
    while (!q.empty()) {
        pending.push(q.front());
        q.pop();
    }
    while (!pending.empty()) {
        q.push(pending.top());
        pending.pop();
    }
}
```

| Phase | Stack from bottom to top | Queue from front to rear |
|---|---|---|
| Start | Empty | `2, 7, 5` |
| After loading the stack | `2, 7, 5` | Empty |
| After returning the values | Empty | `5, 7, 2` |

### Sorting a queue

To sort with constant extra space, treat the queue as an unsorted prefix followed by a sorted suffix. Dequeue and re-enqueue every element once to find the minimum in the prefix without changing the order at the end of the pass. Record the minimum by its index. On a second pass, set aside the value at that index and enqueue it last. After each pair of passes the suffix grows by one. There are `n` pairs of passes over `n` values, giving `O(n²)` time and `O(1)` extra space.

This is the minimum search from the slides, using `unsorted` for the number of values still in the prefix. Start with a nonempty prefix so there is a first value to compare.

```cpp
#include <cstddef>
#include <queue>

std::size_t minIndex(std::queue<int>& q, std::size_t unsorted) {
    const std::size_t n = q.size();
    std::size_t best = 0;
    int minValue = q.front();
    for (std::size_t i = 0; i < n; ++i) {
        int value = q.front();
        q.pop();
        if (i < unsorted && value <= minValue) {
            best = i;
            minValue = value;
        }
        q.push(value);
    }
    return best;
}
```

| Pass | Minimum moved | Unsorted prefix | Sorted suffix |
|---|---:|---|---|
| Start | | `11, 5, 4, 21` | Empty |
| 1 | 4 | `11, 5, 21` | `4` |
| 2 | 5 | `11, 21` | `4, 5` |
| 3 | 11 | `21` | `4, 5, 11` |
| 4 | 21 | Empty | `4, 5, 11, 21` |

> [!note] Course and library operations
> The sorting statement lists enqueue, dequeue and emptiness. The slide solution also reads the length with `size()`, which corresponds to `queueLength()`. Its examples mix course and library operation names. In `std::queue`, use `push()` for enqueue and read `front()` before `pop()` when you need the dequeued value.

---

## Cheat sheet

- **FIFO** removes the oldest waiting element. Enqueue at the rear and dequeue at the front.
- `queueFront(v)` reads the oldest value and leaves the queue length unchanged.
- For a circular array, `(index + 1) % MaxSize` advances one slot. Start with positive capacity.
- For `Queuet`, write before advancing `rear`, and read before advancing `front`.
- `count == 0` marks empty. `count == MaxSize` marks full in `Queuet`, even though both states can have equal indices.
- Deep-copy the `count` live slots from `front` and release array storage with `delete[]`.
- For `QueueL`, initialize both ends on the first enqueue and reset both to `nullptr` after the last dequeue.
- With the saved rear pointer and count, enqueue, dequeue, peek and length take `O(1)` for either representation.
- Reverse through a stack in `O(n)` time and `O(n)` extra space. Sort by moving each prefix minimum to the rear in `O(n²)` time and `O(1)` extra space.

---
tags: [cs505, cpp, queue, problem-solving]
course: "CS505"
lecture: 5
date: 2026-12-08
---
# Lecture 5: Problem solving

## Which queue to use in your answer

The two implementation exercises use the `Queuet` and `QueueL` definitions in [[Lecture 5 - Queue]]. The other exercises use standard-library containers, including the `std::queue` interface shown in the slide example on reversal.

| Course queue operation | `std::queue<int>` |
|---|---|
| `enqueue(x)` | `q.push(x)` |
| `dequeue(x)` | `x = q.front()` followed by `q.pop()` |
| `queueFront(x)` | `x = q.front()` |
| `queueIsEmpty()` | `q.empty()` |
| `queueLength()` | `q.size()` |
| `queueIsFull()` in `Queuet` | The library queue has no fixed capacity test |

> [!warning] Guard the front
> Calling `front()` or `pop()` on an empty `std::queue` has undefined behavior. Check `empty()` first unless the loop or a known length already guarantees that an element is present.

## Problem patterns

| Problem | Core idea | Time / extra space |
|---|---|---|
| Build and use a linked queue | Keep both ends of a singly linked list | `O(1)` per enqueue or dequeue / `O(n)` node storage |
| Build a circular array queue | Reuse earlier slots with modulo and a count | `O(1)` per enqueue or dequeue / `O(capacity)` array storage |
| Reverse a queue | Change FIFO order to LIFO order through a stack | `O(n)` / `O(n)` |
| Number of recent calls | Evict expired timestamps from the front | `O(1)` amortized per ping / `O(w)` |
| Stack using one queue | Rotate older values behind a new push | `O(n)` push, `O(1)` pop or top / `O(n)` |
| Queue using stacks | Transfer a batch only when the outgoing stack is empty | `O(1)` amortized per operation / `O(n)` |
| Sort a queue without extra space | Rotate to find and place one minimum per pass | `O(n²)` / `O(1)` |
| Dota2 Senate | Track each side's next turn in its own queue | `O(n)` / `O(n)` |

`n` is the number of values or senators, and `w` is the maximum number of calls in any time window during the run. For the class implementations, space counts the elements held by the class itself.

> [!tip] When to reach for a queue
> Use a queue when you serve the oldest request, expire timestamps in arrival order, or give each active participant a turn. Use a stack when you need the most recent item first, as in an undo operation.

---

## Problems

### Build and use a linked queue (slides)

> Implement a queue with a singly linked list, then construct a queue and enqueue three copies of `4`.

Save the `QueueL` definition from [[Lecture 5 - Queue]] in `QueueL.h` alongside this driver. The class appends through `rear` and removes through `front`. The driver drains the list and enqueues into it again.

```cpp
#include "QueueL.h"
#include <iostream>

int main() {
    QueueL<int> q;
    q.enqueue(4);
    q.enqueue(4);
    q.enqueue(4);

    while (!q.queueIsEmpty()) {
        int value;
        q.dequeue(value);
        std::cout << value << ' ';
    }
    std::cout << '\n';

    q.enqueue(9);
    int value;
    q.queueFront(value);
    std::cout << value << '\n';
}
```

| Step | `front` | `rear` | `count` |
|---|---|---|---:|
| Enqueue first `4` | First node | First node | 1 |
| Enqueue second `4` | First node | Second node | 2 |
| Enqueue third `4` | First node | Third node | 3 |
| Dequeue the first `4` | Second node | Third node | 2 |
| Dequeue the second `4` | Third node | Third node | 1 |
| Dequeue the last `4` | `nullptr` | `nullptr` | 0 |
| Enqueue `9` | Node `9` | Node `9` | 1 |

The first line prints `4 4 4` and the second prints `9`. Each of the three `4` values occupies a separate node.

### Build a circular array queue (slides)

> Implement a queue with a dynamic array and check that enqueue can reuse a slot before `front`.

Save the `Queuet` definition from [[Lecture 5 - Queue]] in `Queuet.h` alongside this driver. The driver fills a capacity-three queue after moving `front` forward once, then drains it in FIFO order.

```cpp
#include "Queuet.h"
#include <iostream>

int main() {
    Queuet<int> q(3);
    q.enqueue(10);
    q.enqueue(20);
    int value;
    q.dequeue(value);
    q.enqueue(30);
    q.enqueue(40);

    while (!q.queueIsEmpty()) {
        q.dequeue(value);
        std::cout << value << ' ';
    }
    std::cout << '\n';
}
```

| Operation | `front` | `rear` | `count` | Live values in dequeue order |
|---|---:|---:|---:|---|
| Enqueue `10` | 0 | 1 | 1 | `10` |
| Enqueue `20` | 0 | 2 | 2 | `10, 20` |
| Dequeue `10` | 1 | 2 | 1 | `20` |
| Enqueue `30` | 1 | 0 | 2 | `20, 30` |
| Enqueue `40` | 1 | 1 | 3 | `20, 30, 40` |
| Dequeue `20` | 2 | 1 | 2 | `30, 40` |
| Dequeue `30` | 0 | 1 | 1 | `40` |
| Dequeue `40` | 1 | 1 | 0 | Empty |

The driver prints `20 30 40`. Compare the two rows with `front == rear`. In the first the queue is full, and in the second it is empty.

### Reverse a queue (slides)

> Reverse the order of all elements using queue operations and a stack.

Push each front value onto a stack before removing it from the queue. Return the values from the top of the stack. This makes the last original value the first one enqueued in the result.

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

| Step | Queue from front to rear | Stack from bottom to top |
|---|---|---|
| Start | `2, 7, 5` | Empty |
| Move `2` to stack | `7, 5` | `2` |
| Move `7` to stack | `5` | `2, 7` |
| Move `5` to stack | Empty | `2, 7, 5` |
| Move `5` to queue | `5` | `2, 7` |
| Move `7` to queue | `5, 7` | `2` |
| Move `2` to queue | `5, 7, 2` | Empty |

The slide input `5, 24, 9, 6, 8, 4, 1, 8, 3, 6` becomes `6, 3, 8, 1, 4, 8, 6, 9, 24, 5`. For the slide's second run, `10, 20, …, 100` becomes `100, 90, …, 10`.

> [!tip] Printing by removing values
> The slide printer calls `pop()` repeatedly, so it leaves the queue empty. Pass the queue by value if you want a printer that consumes its own copy.

### Number of recent calls (LeetCode 933)

> On each call at time `t`, count the calls in the inclusive interval `[t - 3000, t]`. Call times are strictly increasing.

Put the new time at the rear, then remove old times from the front until the oldest remaining time is inside the interval. Every timestamp is enqueued once and removed at most once, which gives constant amortized time per ping. [LeetCode 933](https://leetcode.com/problems/number-of-recent-calls/)

```cpp
#include <queue>

class RecentCounter {
public:
    int ping(int t) {
        times.push(t);
        while (!times.empty() && times.front() < t - 3000) {
            times.pop();
        }
        return static_cast<int>(times.size());
    }

private:
    std::queue<int> times;
};
```

| Ping | Window starts at | Queue after eviction | Returned |
|---|---:|---|---:|
| `2` | -2998 | `2` | 1 |
| `110` | -2890 | `2, 110` | 2 |
| `3002` | 2 | `2, 110, 3002` | 3 |
| `3200` | 200 | `3002, 3200` | 2 |

> [!warning] Keep the boundary timestamp
> At `t = 3002`, the call at time `2` is exactly `3000` milliseconds old and still counts. Evict with `<`.

### Stack using one queue (LeetCode 225)

> Implement the stack operations using queue operations alone.

This solves the one-queue follow-up. Put the new item at the rear, then rotate the older elements behind it. The newest item becomes the front, so `pop()` and `top()` work in constant time. [LeetCode 225](https://leetcode.com/problems/implement-stack-using-queues/)

```cpp
#include <queue>
#include <stdexcept>

class MyStack {
public:
    void push(int x) {
        auto older = values.size();
        values.push(x);
        while (older > 0) {
            int frontValue = values.front();
            values.pop();
            values.push(frontValue);
            --older;
        }
    }

    int pop() {
        int value = top();
        values.pop();
        return value;
    }

    int top() const {
        if (empty()) {
            throw std::underflow_error("Stack is empty");
        }
        return values.front();
    }

    bool empty() const { return values.empty(); }

private:
    std::queue<int> values;
};
```

| Operation | Queue from front to rear | Returned |
|---|---|---|
| `push(3)` | `3` | |
| `push(6)` | `6, 3` | |
| `push(8)` | `8, 6, 3` | |
| `pop()` | `6, 3` | `8` |
| `top()` | `6, 3` | `6` |

### Queue using stacks (LeetCode 232)

> Implement the queue operations using two stacks.

`incoming` accepts new items. When `outgoing` is empty, transfer every value from `incoming` to it. This reverses that batch and puts its oldest value on top. If `outgoing` has values left, those arrived before anything in `incoming`, so serve them first. Each item can transfer only once. [LeetCode 232](https://leetcode.com/problems/implement-queue-using-stacks/)

```cpp
#include <stack>
#include <stdexcept>

class MyQueue {
public:
    void push(int x) { incoming.push(x); }

    int pop() {
        int value = peek();
        outgoing.pop();
        return value;
    }

    int peek() {
        if (outgoing.empty()) {
            while (!incoming.empty()) {
                outgoing.push(incoming.top());
                incoming.pop();
            }
        }
        if (outgoing.empty()) {
            throw std::underflow_error("Queue is empty");
        }
        return outgoing.top();
    }

    bool empty() const { return incoming.empty() && outgoing.empty(); }

private:
    std::stack<int> incoming;
    std::stack<int> outgoing;
};
```

| Operation | `incoming`, top first | `outgoing`, top first | Returned |
|---|---|---|---|
| `push(4)` | `4` | Empty | |
| `push(7)` | `7, 4` | Empty | |
| `peek()` | Empty | `4, 7` | `4` |
| `push(9)` | `9` | `4, 7` | |
| `pop()` | `9` | `7` | `4` |
| `pop()` | `9` | Empty | `7` |
| `pop()` | Empty | Empty | `9` |

One `peek()` or `pop()` can take `O(n)` when it triggers a batch transfer. Across a sequence, each value enters each stack at most once, so the amortized time per operation is `O(1)`.

### Sort a queue without extra space (slides)

> Sort the queue into ascending order using constant extra space and the queue operations.

Remember how many values are in the unsorted prefix. Rotate all `n` values once and record a minimum's index within that prefix. The rotation restores the order. During a second pass, re-enqueue every value except that occurrence of the minimum. Append the saved minimum at the end, extending the sorted suffix. The slides use the queue's length in both passes and mix the course names with `std::queue` names. The code below uses `size()`, `push()` and `pop()` consistently.

```cpp
#include <cstddef>
#include <queue>

void sortQueue(std::queue<int>& q) {
    const std::size_t n = q.size();
    for (std::size_t unsorted = n; unsorted > 0; --unsorted) {
        std::size_t minIndex = 0;
        int minValue = q.front();
        for (std::size_t i = 0; i < n; ++i) {
            int value = q.front();
            q.pop();
            if (i < unsorted && value <= minValue) {
                minIndex = i;
                minValue = value;
            }
            q.push(value);
        }
        for (std::size_t i = 0; i < n; ++i) {
            int value = q.front();
            q.pop();
            if (i != minIndex) {
                q.push(value);
            }
        }
        q.push(minValue);
    }
}
```

| Pass | Minimum in prefix | Queue from front to rear | Sorted suffix |
|---|---:|---|---|
| Start | | `11, 5, 4, 21` | Empty |
| 1 | 4 | `11, 5, 21, 4` | `4` |
| 2 | 5 | `11, 21, 4, 5` | `4, 5` |
| 3 | 11 | `21, 4, 5, 11` | `4, 5, 11` |
| 4 | 21 | `4, 5, 11, 21` | `4, 5, 11, 21` |

The slides' `main` input `30, 11, 15, 4` gives `4, 11, 15, 30`. If the minimum occurs more than once, `<=` records its last occurrence in the prefix for this pass. Matching by index moves exactly one value.

### Dota2 Senate (LeetCode 649)

> Given a nonempty recurring turn order of Radiant (`R`) and Dire (`D`) senators, determine which party wins when each senator can remove one opponent from future turns.

Store the two parties' pending turn indices separately. Compare the queue fronts to see who acts next. That senator removes the opponent with the earliest pending turn, preventing the next chance for the opposing party to act. Put the surviving senator back at index `oldIndex + n` to schedule the next round. Each comparison removes one senator, so there are at most `n - 1` comparisons. [LeetCode 649](https://leetcode.com/problems/dota2-senate/)

```cpp
#include <queue>
#include <string>

std::string predictPartyVictory(const std::string& senate) {
    std::queue<int> radiant;
    std::queue<int> dire;
    const int n = static_cast<int>(senate.size());
    for (int i = 0; i < n; ++i) {
        if (senate[i] == 'R') {
            radiant.push(i);
        } else {
            dire.push(i);
        }
    }

    while (!radiant.empty() && !dire.empty()) {
        const int r = radiant.front();
        const int d = dire.front();
        radiant.pop();
        dire.pop();
        if (r < d) {
            radiant.push(r + n);
        } else {
            dire.push(d + n);
        }
    }
    return radiant.empty() ? "Dire" : "Radiant";
}
```

| Step for `RDDR` | Radiant turns | Dire turns | Senator requeued |
|---|---|---|---|
| Start | `0, 3` | `1, 2` | |
| Compare `0` and `1` | `3, 4` | `2` | Radiant `0` at `4` |
| Compare `3` and `2` | `4` | `6` | Dire `2` at `6` |
| Compare `4` and `6` | `8` | Empty | Radiant `4` at `8` |

`RDDR` returns `Radiant`. An index at least `n` represents a later turn in the same cyclic order, so it waits behind any earlier turn still pending.

> [!tip] How to trace these by hand
> Write queue values front to rear. For a circular array draw the physical slots too, and track `front`, `rear` and `count` after each operation. For a linked queue draw both end pointers, especially when you go from one node to zero and back. On rotation problems, fix the number of values in the pass before you start moving them.

---

## Cheat sheet

- **Read before removal.** `int value = q.front(); q.pop();` preserves the value for the next operation.
- **Rotate exactly one pass.** Repeat `q.push(q.front()); q.pop();` exactly `q.size()` times to restore the starting order.
- **Turn order around with a stack.** Repeat `s.push(q.front()); q.pop();` until the queue is empty. The last transferred value comes out of the stack first.
- **Evict a prefix.** Use `while (!q.empty() && q.front() < cutoff) { q.pop(); }` when timestamps arrive in increasing order.
- **Count live values.** `count == 0` and `count == MaxSize` tell apart equal indices in the circular array.

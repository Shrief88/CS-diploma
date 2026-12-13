---
tags: [cs505, cpp, queue, problem-solving]
course: "CS505"
lecture: 5
date: 2026-12-10
---
# Lecture 5: Problem solving

## Which queue to use in your answer

Use `Queuet` or `QueueL` when the problem asks you to implement a queue. When the problem gives you a queue to work with, use `std::queue<T>` from `<queue>`. See [[Lecture 5 - Queue]] for the course implementations.

| Course ADT (`Queuet` / `QueueL`) | `std::queue<T> q` |
|---|---|
| Construct an empty queue | `std::queue<T> q;` |
| `q.enqueue(el)` | `q.push(el)` |
| `q.queueFront(el)` | `el = q.front();` |
| `q.dequeue(el)` | `el = q.front(); q.pop();` |
| `q.queueIsEmpty()` | `q.empty()` |
| `q.queueLength()` | `q.size()` |
| `q.queueIsFull()` (`Queuet` only) | Grows as elements are added |
| Rear access has no separate operation | `q.back()` |

> [!warning] Reading or removing from an empty queue
> Calling `front()`, `back()`, or `pop()` on an empty `std::queue` is undefined behavior. Check `q.empty()` first if the queue could be empty. Save the front value before calling `pop()`, which returns nothing.

## Problem patterns

| Problem | Core idea | Time / extra space |
|---|---|---|
| Trace FIFO operations (slides) | Add at the rear and read or remove at the front | O(1) per operation / O(1) beyond the queue |
| Reverse a queue with a stack (slides) | Move the elements through a stack | O(n) / O(n) |
| Number of recent calls (LeetCode 933) | Remove expired timestamps from the front | O(1) amortized per call, O(w) worst case / O(w) stored timestamps |
| Generate binary numbers from 1 to n | Append `0` and `1` to each number as you print it | O(n log(n + 1)) / O(n log(n + 1)) characters |
| Implement a stack using queues (LeetCode 225) | Rotate the old elements behind the new top | O(n) push, O(1) top, pop, and empty / O(n) stored elements |
| Implement a queue using stacks (LeetCode 232) | Move a batch only when the outgoing stack is empty | O(1) amortized per operation, O(n) worst case for peek or pop / O(n) stored elements |
| Implement a linked queue (slides) | Keep pointers to both ends and reset them when the last node leaves | O(1) per queue operation / O(n) nodes |
| Implement and copy a circular array queue (slides) | Wrap both indices and copy only occupied slots | O(1) per queue operation, O(MaxSize) to construct or copy (O(n) element copies) / O(MaxSize) slots per queue |
| Sort a queue in place (slides) | Scan the unsorted prefix and move its minimum behind the sorted part | O(n²) / O(1) beyond the queue |
| Find the shortest path length in a grid | Visit open cells in order of distance | O(rows × cols) / O(rows × cols) |

> [!tip] When to reach for a queue
> Use a queue when the oldest item should leave first or when work arrives in layers and you need to finish the current layer before the next one. If the newest item should leave first, use a stack.

---

## Problems

### Trace FIFO operations (slides)

> "Start with `1, 2, 3` waiting. Enqueue `4`, then dequeue once. What leaves, what is now at the front and rear, and how many elements remain?"

Each enqueue adds at the rear and each dequeue removes from the front (see section 1 of [[Lecture 5 - Queue]]).

```cpp
#include <initializer_list>
#include <iostream>
#include <queue>

void traceDequeue(std::queue<int> &q)
{
    if (q.empty()) {
        std::cout << "empty\n";
        return;
    }
    int removed = q.front();
    q.pop();
    std::cout << removed;
    if (!q.empty())
        std::cout << ' ' << q.front() << ' ' << q.back();
    std::cout << ' ' << q.size() << '\n';
}

int main()
{
    std::queue<int> q;
    for (int value : {1, 2, 3})
        q.push(value);
    q.push(4);  // enqueue 4 at the rear
    traceDequeue(q);
}
```

| Step | Value dequeued | Queue (front to rear) |
|---|---|---|
| Start | | `1, 2, 3` |
| Enqueue `4` | | `1, 2, 3, 4` |
| Dequeue | `1` | `2, 3, 4` |

The program prints `1 2 4 3`, the removed value, new front, rear, and length in that order.

### Reverse a queue with a stack (slides)

> "Reverse the queue using its front, enqueue, dequeue, and empty operations."

Move the front elements onto a [[Lecture 4 - Stack|stack]]. The original rear lands on top, so it is the first element to go back into the queue.

```cpp
#include <initializer_list>
#include <iostream>
#include <queue>
#include <stack>

void reverseQueue(std::queue<int> &q)
{
    std::stack<int> s;
    while (!q.empty()) {
        s.push(q.front());
        q.pop();
    }
    while (!s.empty()) {
        q.push(s.top());
        s.pop();
    }
}

int main()
{
    std::queue<int> q;
    for (int value : {4, 9, 2})
        q.push(value);

    reverseQueue(q);
    while (!q.empty()) {
        std::cout << q.front();
        q.pop();
        std::cout << (q.empty() ? '\n' : ' ');
    }
}
```

| Move | Queue (front to rear) | Stack (bottom to top) |
|---|---|---|
| Start | `4, 9, 2` | Empty |
| Move `4` to the stack | `9, 2` | `4` |
| Move `9` to the stack | `2` | `4, 9` |
| Move `2` to the stack | Empty | `4, 9, 2` |
| Move `2` to the queue | `2` | `4, 9` |
| Move `9` to the queue | `2, 9` | `4` |
| Move `4` to the queue | `2, 9, 4` | Empty |

Input `4, 9, 2` gives `2 9 4`.

### Number of recent calls (LeetCode 933)

> "Each call to `ping(t)` records a request at a strictly increasing time in milliseconds. Count the requests from `t - 3000` through `t`, including both endpoints."

Enqueue the new timestamp and remove timestamps older than the lower bound. The oldest timestamp is at the front, so you can stop at the first one still in the window. Each timestamp enters once and leaves at most once. A single call can remove several requests, but across `n` calls there are at most `n` removals. That gives O(1) amortized time, meaning constant time per call when you spread the total work across all calls. Here `w` is the peak number of timestamps stored.

```cpp
#include <initializer_list>
#include <iostream>
#include <queue>
#include <stdexcept>

class RecentCounter {
public:
    int ping(int t)
    {
        if (!calls.empty() && t <= calls.back())
            throw std::invalid_argument("Timestamps must increase");

        calls.push(t);
        long long earliest = static_cast<long long>(t) - 3000;  // avoid int underflow if t is very negative
        while (!calls.empty() && calls.front() < earliest)
            calls.pop();
        return static_cast<int>(calls.size());
    }

private:
    std::queue<int> calls;
};

int main()
{
    RecentCounter counter;
    for (int t : {10, 20, 3010, 3011, 7000})
        std::cout << counter.ping(t) << '\n';
}
```

| `t` | Earliest included time | Expired timestamps removed | Queue (front to rear) | Count printed |
|---|---|---|---|---|
| 10 | -2990 | | `10` | 1 |
| 20 | -2980 | | `10, 20` | 2 |
| 3010 | 10 | | `10, 20, 3010` | 3 |
| 3011 | 11 | `10` | `20, 3010, 3011` | 3 |
| 7000 | 4000 | `20, 3010, 3011` | `7000` | 1 |

Calls at `10`, `20`, `3010`, `3011`, and `7000` print `1`, `2`, `3`, `3`, and `1`, each on its own line.

> [!warning] Keep a timestamp on the boundary
> At `t = 3010`, the request at `10` still counts. Remove timestamps with `< earliest`.

### Generate binary numbers from 1 to n

> "Print the binary representations of `1` through `n` in increasing order. Print nothing for `n <= 0`."

Start with the string `"1"`. Each time you print a string, enqueue its two extensions in order. Appending `0` to the representation of `k` gives the representation of `2k`, and appending `1` gives `2k + 1`. The extensions of consecutive numbers therefore join the rear in increasing order.

```cpp
#include <iostream>
#include <queue>
#include <string>

void printBinaryNumbers(int n)
{
    if (n <= 0)
        return;

    std::queue<std::string> pending;
    pending.push("1");
    for (int printed = 0; printed < n; ++printed) {
        std::string current = pending.front();
        pending.pop();
        std::cout << current << '\n';
        pending.push(current + '0');
        pending.push(current + '1');
    }
}

int main()
{
    printBinaryNumbers(5);
}
```

| Step | Printed | Queue (front to rear) |
|---|---|---|
| Start | | `1` |
| 1 | `1` | `10, 11` |
| 2 | `10` | `11, 100, 101` |
| 3 | `11` | `100, 101, 110, 111` |
| 4 | `100` | `101, 110, 111, 1000, 1001` |
| 5 | `101` | `110, 111, 1000, 1001, 1010, 1011` |

The program prints `1`, `10`, `11`, `100`, and `101`, each on its own line. The queue holds O(n) strings of up to O(log(n + 1)) characters each. Copying and printing these strings accounts for the time bound.

### Implement a stack using queues (LeetCode 225)

> "Implement a stack using only one queue's operations."

Keep the top of the stack at the front of the queue. After pushing a value at the rear, rotate the queue `oldSize` times so the new value reaches the front and the old elements keep their order.

```cpp
#include <cstddef>
#include <iostream>
#include <queue>
#include <stdexcept>

class MyStack {
public:
    void push(int x)
    {
        std::size_t oldSize = q.size();
        q.push(x);
        for (std::size_t i = 0; i < oldSize; ++i) {
            q.push(q.front());
            q.pop();
        }
    }

    int pop()
    {
        int x = top();
        q.pop();
        return x;
    }

    int top() const
    {
        if (empty())
            throw std::underflow_error("Stack is empty");
        return q.front();
    }

    bool empty() const
    {
        return q.empty();
    }

private:
    std::queue<int> q;
};

int main()
{
    MyStack s;
    s.push(4);
    s.push(9);
    s.push(2);
    int firstTop = s.top();
    int firstPop = s.pop();
    int secondPop = s.pop();
    std::cout << firstTop << ' ' << firstPop << ' ' << secondPop << '\n';
}
```

| Step | Queue (front to rear) | Returned |
|---|---|---|
| `push(4)` | `4` | |
| Enqueue `9` | `4, 9` | |
| Rotate `4` | `9, 4` | |
| Enqueue `2` | `9, 4, 2` | |
| Rotate `9` | `4, 2, 9` | |
| Rotate `4` | `2, 9, 4` | |
| `top()` | `2, 9, 4` | `2` |
| `pop()` | `9, 4` | `2` |
| `pop()` | `4` | `9` |

The program prints `2 2 9`.

### Implement a queue using stacks (LeetCode 232)

> "Implement `push`, `peek`, `pop`, and `empty` using only two stacks."

Push new elements onto `incoming`. When `outgoing` is empty and you need the front, move every element from `incoming` to `outgoing`. The transfer reverses that batch, leaving its oldest element on top. Finish the older batch in `outgoing` before transferring a newer one. Each element is transferred at most once, which gives O(1) amortized time per operation.

```cpp
#include <iostream>
#include <stack>
#include <stdexcept>

class MyQueue {
public:
    void push(int x)
    {
        incoming.push(x);
    }

    int pop()
    {
        int x = peek();
        outgoing.pop();
        return x;
    }

    int peek()
    {
        if (empty())
            throw std::underflow_error("Queue is empty");

        if (outgoing.empty()) {
            while (!incoming.empty()) {
                outgoing.push(incoming.top());
                incoming.pop();
            }
        }
        return outgoing.top();
    }

    bool empty() const
    {
        return incoming.empty() && outgoing.empty();
    }

private:
    std::stack<int> incoming;
    std::stack<int> outgoing;
};

int main()
{
    MyQueue q;
    q.push(4);
    q.push(9);
    std::cout << q.peek() << ' ';
    q.push(2);
    int first = q.pop();
    int second = q.pop();
    int third = q.pop();
    std::cout << first << ' ' << second << ' ' << third << '\n';
}
```

| Step | Incoming (bottom to top) | Outgoing (bottom to top) | Returned |
|---|---|---|---|
| `push(4)` | `4` | Empty | |
| `push(9)` | `4, 9` | Empty | |
| `peek()` transfers the batch | Empty | `9, 4` | `4` |
| `push(2)` | `2` | `9, 4` | |
| `pop()` | `2` | `9` | `4` |
| `pop()` | `2` | Empty | `9` |
| `pop()` transfers and removes `2` | Empty | Empty | `2` |

The program prints `4 4 9 2`.

> [!warning] Transfer only into an empty outgoing stack
> In the trace, transferring `2` before removing `4` and `9` would put `2` on top of both and break FIFO order.

### Implement a linked queue (slides)

> "Implement `QueueL` with a singly linked list. Enqueue three values, drain the queue, and reuse it."

The linked list needs constant-time insertion at the rear and removal at the front. The `List` ADT in [[Lecture 3 - Linked List]] already offers those operations as `insertEnd` and `deleteFirst`, with `toFirst` followed by `retrieveData` to read the front. Its `insertEnd` walks the list to find the last node. The `QueueL` implementation from [[Lecture 5 - Queue]] keeps a `rear` pointer so an enqueue can link the new node directly.

```cpp
#include <iostream>
#include <stdexcept>

template <class Type>
class QueueL {
public:
    QueueL() = default;
    QueueL(const QueueL &) = delete;
    QueueL &operator=(const QueueL &) = delete;

    ~QueueL()
    {
        while (front != nullptr) {
            NodePointer cursor = front;
            front = front->next;
            delete cursor;
        }
    }

    void enqueue(Type v)
    {
        NodePointer pnew = new node{v, nullptr};
        if (queueIsEmpty())
            front = pnew;
        else
            rear->next = pnew;
        rear = pnew;
        ++count;
    }

    void dequeue(Type &v)
    {
        queueFront(v);
        NodePointer cursor = front;
        front = front->next;
        delete cursor;
        if (front == nullptr)
            rear = nullptr;
        --count;
    }

    void queueFront(Type &v) const
    {
        if (queueIsEmpty())
            throw std::underflow_error("Queue is empty");
        const Type &element = front->e;
        v = element;
    }

    bool queueIsEmpty() const { return front == nullptr; }
    int queueLength() const { return count; }

private:
    struct node {
        Type e;
        node *next;
    };

    using NodePointer = node *;
    NodePointer front = nullptr;
    NodePointer rear = nullptr;
    int count = 0;
};

int main()
{
    QueueL<int> q;
    q.enqueue(4);
    q.enqueue(6);
    q.enqueue(4);
    std::cout << q.queueLength() << '\n';

    int x;
    while (!q.queueIsEmpty()) {
        q.dequeue(x);
        std::cout << x << '\n';
    }

    q.enqueue(2);
    q.queueFront(x);
    std::cout << x << '\n';
}
```

The subscripts label separate nodes that both hold `4`.

| Operation | `front` | `rear` | `count` | List (front to rear) | Printed |
|---|---|---|---|---|---|
| Construct | `nullptr` | `nullptr` | 0 | Empty | |
| Enqueue `4` | 4₁ | 4₁ | 1 | 4₁ | |
| Enqueue `6` | 4₁ | 6 | 2 | 4₁ → 6 | |
| Enqueue `4` | 4₁ | 4₂ | 3 | 4₁ → 6 → 4₂ | |
| Read length | 4₁ | 4₂ | 3 | 4₁ → 6 → 4₂ | `3` |
| Dequeue | 6 | 4₂ | 2 | 6 → 4₂ | `4` |
| Dequeue | 4₂ | 4₂ | 1 | 4₂ | `6` |
| Dequeue | `nullptr` | `nullptr` | 0 | Empty | `4` |
| Enqueue `2` | 2 | 2 | 1 | 2 | |
| Read front | 2 | 2 | 1 | 2 | `2` |

The program prints `3`, `4`, `6`, `4`, and `2`, each on its own line. When the program ends, the destructor frees the remaining node.

### Implement and copy a circular array queue (slides)

> "Implement `Queuet` with a circular dynamic array. Copy the queue after its live elements wrap across the end of the array."

With forward-only indices, an enqueue stops at the end of the array even if earlier dequeues made room. Advance both indices with `% MaxSize` to reuse those slots. When the indices coincide, use `count` to tell whether the queue is full or empty. A copy allocates its own array of the same capacity and copies `count` slots starting from `front`. This uses the corrected implementation in [[Lecture 5 - Queue]].

```cpp
#include <iostream>
#include <stdexcept>
#include <utility>

template <class Type>
class Queuet {
public:
    explicit Queuet(int nelements = 128) : MaxSize(nelements)
    {
        if (MaxSize <= 0)
            throw std::invalid_argument("Queue capacity must be positive");
        queue = new Type[MaxSize];
    }

    Queuet(const Queuet &other) : Queuet(other.MaxSize)
    {
        int slot = other.front;
        for (int i = 0; i < other.count; ++i) {
            const Type &element = other.queue[slot];
            queue[slot] = element;
            slot = (slot + 1) % MaxSize;
        }
        front = other.front;
        rear = other.rear;
        count = other.count;
    }

    Queuet &operator=(const Queuet &other)
    {
        Queuet copy(other);
        std::swap(queue, copy.queue);
        std::swap(front, copy.front);
        std::swap(rear, copy.rear);
        std::swap(count, copy.count);
        std::swap(MaxSize, copy.MaxSize);
        return *this;
    }

    ~Queuet() { delete[] queue; }

    void enqueue(Type v)
    {
        if (queueIsFull())
            throw std::overflow_error("Queue is full");
        queue[rear] = v;
        rear = (rear + 1) % MaxSize;
        ++count;
    }

    void dequeue(Type &v)
    {
        queueFront(v);
        front = (front + 1) % MaxSize;
        --count;
    }

    void queueFront(Type &v) const
    {
        if (queueIsEmpty())
            throw std::underflow_error("Queue is empty");
        const Type &element = queue[front];
        v = element;
    }

    bool queueIsEmpty() const { return count == 0; }
    bool queueIsFull() const { return count == MaxSize; }
    int queueLength() const { return count; }

private:
    Type *queue;
    int front = 0;
    int rear = 0;
    int count = 0;
    int MaxSize;
};

int main()
{
    Queuet<int> q(3);
    int x;
    q.enqueue(6);
    q.enqueue(8);
    q.dequeue(x);
    q.enqueue(10);
    q.enqueue(12);
    q.dequeue(x);

    Queuet<int> copy(q);
    q.enqueue(14);
    while (!copy.queueIsEmpty()) {
        copy.dequeue(x);
        std::cout << x << '\n';
    }
    std::cout << q.queueLength() << '\n';
}
```

| Operation on `q` | `front` | `rear` | `count` | Occupied slots in queue order | Value dequeued |
|---|---|---|---|---|---|
| Construct | 0 | 0 | 0 | Empty | |
| Enqueue `6` | 0 | 1 | 1 | `0` | |
| Enqueue `8` | 0 | 2 | 2 | `0, 1` | |
| Dequeue | 1 | 2 | 1 | `1` | `6` |
| Enqueue `10` | 1 | 0 | 2 | `1, 2` | |
| Enqueue `12` | 1 | 1 | 3 | `1, 2, 0` | |
| Dequeue | 2 | 1 | 2 | `2, 0` | `8` |
| Copy `q` | 2 | 1 | 2 | `2, 0` | |
| Enqueue `14` | 2 | 2 | 3 | `2, 0, 1` | |

The copy drains in the order `10, 12`, wrapping its `front` from 2 to 0 on the first dequeue. The original still holds three elements. The program prints `10`, `12`, and `3`, each on its own line.

Copying visits each live element once. Allocating the array also runs the default constructor on every slot if `Type` is a class such as `std::string`.

> [!warning] Allocate capacity and copy live elements
> A copy needs `MaxSize` slots so that its indices remain valid. Walk `count` occupied slots starting at `front`. A loop starting at slot 0 can copy unused slots and miss live ones.

### Sort a queue in place (slides)

> "Sort an integer queue in ascending order using queue operations and a fixed number of variables."

Each round finds the minimum among the first `n - sorted` elements. Cycle through the whole queue once to find its index, then cycle again and hold that element aside. Enqueue it after the second cycle. The sorted part at the rear grows by one each round. The helpers use the names from [[Lecture 5 - Queue]] and are called only while the unsorted part has at least one element.

```cpp
#include <cstddef>
#include <initializer_list>
#include <iostream>
#include <queue>

std::size_t minIndex(std::queue<int> &q, std::size_t sortedIndex)
{
    std::size_t min_index = 0;
    int min_val = q.front();
    std::size_t n = q.size();
    for (std::size_t i = 0; i < n; ++i) {
        int current = q.front();
        q.pop();
        if (i <= sortedIndex && current < min_val) {  // skip the sorted part at the rear
            min_index = i;
            min_val = current;
        }
        q.push(current);
    }
    return min_index;
}

void insertMinToRear(std::queue<int> &q, std::size_t min_index)
{
    int min_val = 0;
    std::size_t n = q.size();
    for (std::size_t i = 0; i < n; ++i) {
        int current = q.front();
        q.pop();
        if (i == min_index)
            min_val = current;
        else
            q.push(current);
    }
    q.push(min_val);
}

void sortQueue(std::queue<int> &q)
{
    std::size_t n = q.size();
    for (std::size_t sorted = 0; sorted < n; ++sorted) {
        std::size_t min_index = minIndex(q, n - 1 - sorted);
        insertMinToRear(q, min_index);
    }
}

int main()
{
    std::queue<int> q;
    for (int value : {7, 3, 7, 1})
        q.push(value);

    sortQueue(q);
    while (!q.empty()) {
        std::cout << q.front();
        q.pop();
        std::cout << (q.empty() ? '\n' : ' ');
    }
}
```

| Round | Unsorted part before the round | Minimum (index) | Queue after the move (front to rear) | Sorted part at the rear |
|---|---|---|---|---|
| 1 | `7, 3, 7, 1` | `1` (3) | `7, 3, 7, 1` | `1` |
| 2 | `7, 3, 7` | `3` (1) | `7, 7, 1, 3` | `1, 3` |
| 3 | `7, 7` | `7` (0) | `7, 1, 3, 7` | `1, 3, 7` |
| 4 | `7` | `7` (0) | `1, 3, 7, 7` | `1, 3, 7, 7` |

Input `7, 3, 7, 1` gives `1 3 7 7`. Starting the comparison at the actual front handles `INT_MAX`, the largest `int`. Using `<` keeps the first occurrence when two values tie.

> [!warning] Search only the unsorted part
> Round 2 must ignore `1` at the rear. If you search all positions in every round, you keep selecting the overall minimum after it has already been placed.

### Find the shortest path length in a grid

> "Find the fewest moves from the upper-left to the lower-right of a rectangular grid. Each move steps one cell up, down, left, or right. Cells containing `0` are open. Other cells are walls. Return `-1` if no path exists."

Use **breadth-first search (BFS)**. Enqueue the starting cell with distance 0. Each cell at distance `d` adds its still-unseen open neighbors at distance `d + 1`. Because a queue removes the cells at distance `d` before their new neighbors, the first distance you assign to any cell is the shortest. The stack-based maze exercise in [[Lecture 4 - Problem Solving]] follows a path until it has to backtrack. Here the queue explores all cells at each distance before moving farther.

```cpp
#include <climits>
#include <iostream>
#include <queue>
#include <stdexcept>
#include <vector>

struct Cell {
    int row;
    int col;
};

int shortestPath(const std::vector<std::vector<int>> &grid)
{
    if (grid.empty())
        return -1;
    for (const std::vector<int> &row : grid) {
        if (row.size() != grid.front().size())
            throw std::invalid_argument("Grid must be rectangular");
    }
    if (grid.front().empty())
        return -1;
    if (grid.size() > INT_MAX / grid.front().size())  // keep total cell count within int
        throw std::invalid_argument("Grid has too many cells for int distances");
    if (grid.front().front() != 0 || grid.back().back() != 0)
        return -1;

    int rows = static_cast<int>(grid.size());
    int cols = static_cast<int>(grid.front().size());
    std::vector<std::vector<int>> distance(rows, std::vector<int>(cols, -1));
    std::queue<Cell> pending;
    distance[0][0] = 0;
    pending.push({0, 0});

    const Cell directions[] = {{0, 1}, {1, 0}, {0, -1}, {-1, 0}};  // right, down, left, up
    while (!pending.empty()) {
        Cell current = pending.front();
        pending.pop();
        int moves = distance[current.row][current.col];
        if (current.row == rows - 1 && current.col == cols - 1)
            return moves;

        for (Cell direction : directions) {
            int r = current.row + direction.row;
            int c = current.col + direction.col;
            if (r < 0 || r >= rows || c < 0 || c >= cols)
                continue;
            if (grid[r][c] != 0 || distance[r][c] >= 0)
                continue;
            distance[r][c] = moves + 1;  // mark when enqueuing
            pending.push({r, c});
        }
    }
    return -1;
}

int main()
{
    const std::vector<std::vector<int>> grid = {
        {0, 0, 1, 0},
        {0, 0, 0, 0},
        {1, 1, 0, 0}
    };
    std::cout << shortestPath(grid) << '\n';
}
```

The trace uses zero-based `(row, col)` coordinates. It tries neighbors in the order right, down, left, up.

| Cell dequeued | Distance | Newly marked cells | Queue (front to rear) |
|---|---|---|---|
| | | `(0,0)` at 0 | `(0,0)` |
| `(0,0)` | 0 | `(0,1), (1,0)` at 1 | `(0,1), (1,0)` |
| `(0,1)` | 1 | `(1,1)` at 2 | `(1,0), (1,1)` |
| `(1,0)` | 1 | | `(1,1)` |
| `(1,1)` | 2 | `(1,2)` at 3 | `(1,2)` |
| `(1,2)` | 3 | `(1,3), (2,2)` at 4 | `(1,3), (2,2)` |
| `(1,3)` | 4 | `(2,3), (0,3)` at 5 | `(2,2), (2,3), (0,3)` |
| `(2,2)` | 4 | | `(2,3), (0,3)` |
| `(2,3)` | 5 | | `(0,3)` |

The program prints `5`. One shortest route is `(0,0) → (0,1) → (1,1) → (1,2) → (1,3) → (2,3)`. Each cell enters the queue at most once and each dequeue checks at most four neighbors.

> [!tip] Mark a cell when you enqueue it
> Set its distance before pushing it into the queue. In the trace, `(1,0)` can reach `(1,1)` too, but `(0,1)` already put it in the queue.

> [!tip] How to trace these by hand
> Write the queue from front to rear and label the top of each stack. For a circular array, draw the numbered slots separately and track `front`, `rear`, and `count`. For a linked queue, draw both pointers and the last node's `nullptr` link. Try an empty queue, one element, a full array, and an index crossing slot `MaxSize - 1`. For BFS, write each distance beside the cell as soon as you enqueue it.

---

## Cheat sheet

- **Read and remove**: `int x = q.front(); q.pop();` after checking that the queue has an element.
- **Rotate**: `q.push(q.front()); q.pop();` moves the front to the rear. Save the number of steps before looping.
- **Wrap an index**: `rear = (rear + 1) % MaxSize;` advances to the next slot, wrapping from the last slot to 0. Advance `front` the same way.
- **Check empty and full**: `count == 0` means the circular array is empty. `count == MaxSize` means it is full.
- **Reset the rear**: `if (front == nullptr) rear = nullptr;` after removing the last linked node.
- **Discard expired values**: `while (!calls.empty() && calls.front() < earliest) calls.pop();` clears the old part of an inclusive time window.
- **Mark before enqueuing**: `distance[r][c] = moves + 1; pending.push({r, c});` records a cell as seen before another neighbor can add it again.

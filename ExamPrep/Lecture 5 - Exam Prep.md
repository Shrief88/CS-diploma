---
tags: [cs505, cpp, queue, exam-prep, problem-solving]
course: "CS505"
lecture: 5
date: 2026-11-30
---
# Lecture 5: Exam prep

> [!summary] What this page is
> The exam has three problem-solving questions, probably one each on linked lists, stacks and queues. This page collects the classic queue problems (many are LeetCode or GeeksforGeeks staples) that reuse the ideas from [[Lecture 5 - Queue]]. Apart from "reverse" and "sort", which are in the slides, it is extra practice.

## Which queue to use in your answer

The solutions below use `std::queue` from `<queue>` (and `std::stack` from `<stack>`) to keep them short. It maps directly onto the course ADT:

| Course ADT (`Queuet` / `QueueL`) | `std::queue<T> q` |
|---|---|
| `enqueue(el)` | `q.push(el)` |
| `dequeue(el)` (read **and** remove) | `el = q.front(); q.pop();` (`pop()` returns nothing) |
| `queueFront(el)` | `el = q.front();` |
| `queueIsEmpty()` | `q.empty()` |
| `queueLength()` | `q.size()` |
| (none) | `q.back()` reads the rear |

> [!warning] `q.front()` and `q.pop()` on an empty `std::queue`
> Both are undefined behaviour, not an error message. Always test `q.empty()` first. If the exam says "use the queue class from the lecture", swap in `enqueue`, `dequeue(x)`, `queueFront(x)` and `queueIsEmpty()`; the logic doesn't change.

## Problem patterns

| Problem | Core idea | Time / extra space |
|---|---|---|
| Design a circular queue | array + `head` + `count`, indices `% capacity` | O(1) per op / O(k) |
| Reverse a queue | queue → stack → queue (or recursion) | O(n) / O(n) |
| Reverse the first k elements | first k through a stack, then rotate the rest | O(n) / O(k) |
| Interleave the two halves | save the first half in a second queue, then alternate | O(n) / O(n) |
| Sort a queue, no extra space | find min of the unsorted part, rotate it to the rear | O(n²) / O(1) |
| Stack using one queue | after each push, rotate the older elements behind it | O(n) push / O(1) |
| Queue using two stacks | see [[Lecture 4 - Exam Prep]] | O(1) amortized |
| Generate binary numbers 1..n | dequeue `s`, enqueue `s+"0"` and `s+"1"` | O(n) / O(n) |
| Josephus / hot potato | rotate k − 1 times, remove the front | O(nk) / O(n) |
| Recent calls in a time window | enqueue the new time, dequeue the ones too old | O(1) amortized / O(w) |
| Shortest path in a grid (BFS) | queue of cells, each visited once | O(R·C) / O(R·C) |
| Palindrome check | compare queue order with stack order | O(n) / O(n) |

> [!tip] When to reach for a queue
> If the problem says "in order of arrival", "first come first served", "level by level", "shortest number of steps", "round robin" or "every k-th", the answer is almost always a queue. If it says "most recent", "reverse" or "matching", think stack. Many problems combine the two.

> [!tip] The rotation trick
> `q.push(q.front()); q.pop();` moves the front to the rear. Doing it `q.size()` times visits every element and leaves the queue unchanged. That's how you search, count or remove from a queue using only its own operations.

### Design a circular queue (LeetCode 622)

This is the array implementation from the lecture as a self-contained class. Keeping `head` and `count` (instead of `head` and `tail`) avoids the full/empty ambiguity.

```cpp
class MyCircularQueue {
    std::vector<int> a;
    int head = 0, count = 0;
public:
    MyCircularQueue(int k) : a(k) {}

    bool enQueue(int v) {
        if (isFull()) return false;
        a[(head + count) % a.size()] = v;      // next free slot
        count++;
        return true;
    }
    bool deQueue() {
        if (isEmpty()) return false;
        head = (head + 1) % a.size();
        count--;
        return true;
    }
    int Front() const { return isEmpty() ? -1 : a[head]; }
    int Rear()  const { return isEmpty() ? -1 : a[(head + count - 1) % a.size()]; }
    bool isEmpty() const { return count == 0; }
    bool isFull()  const { return count == (int)a.size(); }
};
```

With `k = 3`: enqueue 1, 2, 3 succeed, enqueue 4 fails (full); `Rear()` is 3; deQueue; enqueue 4 now succeeds and lands in slot 0; `Front()` is 2, `Rear()` is 4.

> [!danger] The classic bug
> `Rear()` is the slot **before** the next free one: `(head + count - 1) % size`. Writing `head + count` reads the wrong slot, and forgetting the `% size` reads past the end once the queue has wrapped.

### Reverse a queue (slides)

Iterative, with a stack (from the slides):

```cpp
void reverseQueue(std::queue<int>& q) {
    std::stack<int> s;
    while (!q.empty()) { s.push(q.front()); q.pop(); }
    while (!s.empty()) { q.push(s.top());   s.pop(); }
}
```

Recursive, where the call stack plays the role of the stack:

```cpp
void reverseRec(std::queue<int>& q) {
    if (q.empty()) return;
    int x = q.front(); q.pop();     // take the front off
    reverseRec(q);                  // reverse the rest
    q.push(x);                      // the old front goes to the rear
}
```

`1 2 3 4 5` → `5 4 3 2 1`.

### Reverse the first k elements

"Reverse the first k elements of a queue, leaving the rest in order."

```cpp
void reverseFirstK(std::queue<int>& q, int k) {
    if (k <= 0 || k > (int)q.size()) return;
    std::stack<int> s;
    for (int i = 0; i < k; i++) { s.push(q.front()); q.pop(); }   // 1. first k → stack
    while (!s.empty()) { q.push(s.top()); s.pop(); }             // 2. back in, reversed, at the rear
    int rest = q.size() - k;
    for (int i = 0; i < rest; i++) { q.push(q.front()); q.pop(); } // 3. rotate the rest behind them
}
```

`10 20 30 40 50`, k = 3:

| Step | Queue (front → rear) | Stack (bottom → top) |
|---|---|---|
| after 1 | 40 50 | 10 20 30 |
| after 2 | 40 50 30 20 10 | (empty) |
| after 3 | **30 20 10 40 50** | (empty) |

### Interleave the first half with the second half

"`1 2 3 4 5 6` → `1 4 2 5 3 6`" (even length).

```cpp
void interleave(std::queue<int>& q) {
    int half = q.size() / 2;
    std::queue<int> first;
    for (int i = 0; i < half; i++) { first.push(q.front()); q.pop(); }  // q: 4 5 6
    while (!first.empty()) {
        q.push(first.front()); first.pop();    // one from the first half
        q.push(q.front());     q.pop();        // one from the second half, rotated
    }
}
```

Each round takes one element from `first` and rotates one element of the second half from the front of `q` to its rear, so the pairs build up behind the second half until it's gone.

### Sort a queue without extra space (slides)

The full code and trace are in [[Lecture 5 - Queue]] section 8. The plan to remember:

```cpp
void sortQueue(std::queue<int>& q) {
    int n = q.size();
    for (int i = 1; i <= n; i++) {
        int mi = minIndex(q, n - i);   // min among indices 0 .. n-i (rotate once)
        insertMinToRear(q, mi);        // rotate again, holding the min aside, push it last
    }
}
```

> [!tip] Saying it in one sentence
> "Each pass finds the smallest element in the unsorted front part and moves it to the rear, so the sorted part grows at the rear; n passes of O(n) rotations make it O(n²) with O(1) extra space."

### Stack using one queue (LeetCode 225)

After pushing `x`, rotate the `size - 1` older elements behind it, so `x` is at the front.

```cpp
class MyStack {
    std::queue<int> q;
public:
    void push(int x) {
        q.push(x);
        for (int i = 0; i < (int)q.size() - 1; i++) {
            q.push(q.front());
            q.pop();
        }
    }
    int pop()   { int x = q.front(); q.pop(); return x; }
    int top()   { return q.front(); }
    bool empty() const { return q.empty(); }
};
```

Push 1, 2, 3: the queue becomes `1`, then `2 1`, then `3 2 1`. `pop()` returns 3, `top()` is then 2. Push is O(n), pop and top are O(1). The reverse direction, a queue from two stacks, is in [[Lecture 4 - Exam Prep]].

### Generate binary numbers 1 to n

```cpp
std::vector<std::string> binaries(int n) {
    std::vector<std::string> out;
    std::queue<std::string> q;
    q.push("1");
    for (int i = 0; i < n; i++) {
        std::string s = q.front(); q.pop();
        out.push_back(s);
        q.push(s + "0");
        q.push(s + "1");
    }
    return out;
}
```

n = 6: `1 10 11 100 101 110`. Each number generates its two "children", and the queue hands them out in increasing order. This is a breadth-first walk of a binary tree, a preview of BFS.

### Josephus problem / hot potato

"n people stand in a circle; every k-th person is removed. Who is left?"

```cpp
int josephus(int n, int k) {
    std::queue<int> q;
    for (int i = 1; i <= n; i++) q.push(i);
    while (q.size() > 1) {
        for (int i = 0; i < k - 1; i++) {   // pass the potato k-1 times
            q.push(q.front());
            q.pop();
        }
        q.pop();                            // the k-th person is out
    }
    return q.front();
}
```

n = 7, k = 3: removed in order `3 6 2 7 5 1`, survivor **4**. The queue *is* the circle: rotating the front to the rear is walking around it.

### Number of recent calls (LeetCode 933)

"`ping(t)` returns how many pings happened in `[t - 3000, t]`. Times are increasing."

```cpp
class RecentCounter {
    std::queue<int> q;
public:
    int ping(int t) {
        q.push(t);
        while (q.front() < t - 3000) q.pop();   // too old: leave from the front
        return q.size();
    }
};
```

`ping(1) = 1`, `ping(100) = 2`, `ping(3001) = 3`, `ping(3002) = 3` (the ping at time 1 has expired). The oldest element is always at the front, which is exactly the one to expire first. Every time enters and leaves once, so it's O(1) amortized.

### Shortest path in a grid (BFS)

The maze from [[Lecture 4 - Stack]] with a **queue** instead of a stack. A stack (DFS) finds *a* path; a queue (BFS) explores cells in order of distance, so the first time it reaches the goal is the **shortest** path.

```cpp
int shortestPath(const std::vector<std::string>& g, int sr, int sc, int gr, int gc) {
    int R = g.size(), C = g[0].size();
    std::vector<std::vector<int>> dist(R, std::vector<int>(C, -1));  // -1 = not visited
    std::queue<std::pair<int, int>> q;
    q.push({sr, sc});
    dist[sr][sc] = 0;
    int dr[] = {0, 1, 0, -1}, dc[] = {1, 0, -1, 0};                 // right, down, left, up
    while (!q.empty()) {
        auto [r, c] = q.front(); q.pop();
        if (r == gr && c == gc) return dist[r][c];
        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr >= 0 && nr < R && nc >= 0 && nc < C &&
                g[nr][nc] != '#' && dist[nr][nc] == -1) {
                dist[nr][nc] = dist[r][c] + 1;    // mark when enqueued
                q.push({nr, nc});
            }
        }
    }
    return -1;                                    // unreachable
}
```

```text
S . . # #
. # # # #
. . . # #
# # . . G
```

Result: **7** moves. Mark a cell visited when you **enqueue** it, not when you dequeue it, or the same cell can be enqueued several times.

### Palindrome check with a queue and a stack

Put the same elements in a queue and a stack: the queue gives them front to back, the stack back to front. If every pair matches, it's a palindrome.

```cpp
bool isPalindrome(std::queue<int> q) {        // by value: works on a copy
    std::stack<int> s;
    std::queue<int> copy = q;
    while (!copy.empty()) { s.push(copy.front()); copy.pop(); }
    while (!q.empty()) {
        if (q.front() != s.top()) return false;
        q.pop(); s.pop();
    }
    return true;
}
```

`1 2 3 2 1` → true, `1 2 3` → false.

> [!tip] How to trace these in the exam
> Write the queue horizontally, front on the left, and redraw it after **every** operation. For an array queue add three columns: `front`, `rear`, `count`. For a combined problem, draw the stack next to it as a vertical column. Then check the edge cases: empty queue, a single element, a full array queue, and wrap-around (`rear` going from `MaxSize - 1` to `0`).

---

## Cheat sheet

- `std::queue`: `push` (rear), `front` (read), `pop` (remove front, returns nothing), `back`, `empty`, `size`. Check `empty()` before `front`/`pop`.
- **Rotate**: `q.push(q.front()); q.pop();` × `size` visits every element and leaves the queue as it was.
- **Circular queue**: `head` + `count`; next free slot `(head + count) % cap`; rear `(head + count - 1) % cap`.
- **Reverse**: queue → stack → queue. **First k**: k through a stack, then rotate `size - k`.
- **Sort, no extra space**: find min of the unsorted part, rotate it to the rear; O(n²).
- **Stack from one queue**: push, then rotate `size - 1`.
- **Josephus**: rotate k − 1, pop one, repeat.
- **BFS**: queue of states, mark visited when enqueued; first arrival = shortest path.

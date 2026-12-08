---
tags: [cs505, cpp, linked-list, problem-solving]
course: "CS505"
lecture: 3
date: 2026-12-07
---
# Lecture 3: Problem solving

## Practice sheet

### Q11: Insert and delete nodes, tracking head and tail

Start with `head → A(4) → B(8) → C(12) → nullptr` and `tail` on C. Insert D(6) after A, delete B, insert E(2) at the head, then append F(14). For each operation, the changes are the "Basic linked list operations" of [[Lecture 3 - Linked List]], with the `tail` rules from the same section.

| Operation | Assignments, in order | List after | `head` / `tail` |
|---|---|---|---|
| Insert D after A | `D->next = B; A->next = D;` | A → D → B → C | A / C |
| Delete B | `D->next = C;` then `delete B;` | A → D → C | A / C |
| Insert E at the head | `E->next = A; head = E;` | E → A → D → C | E / C |
| Append F | `F->next = nullptr; C->next = F; tail = F;` | E → A → D → C → F | E / F |

Deleting B changes D's link because D is B's predecessor after the first insertion; A is no longer next to B. Only the last two operations move a list pointer: inserting at the head moves `head`, and appending moves `tail`.

The final list is E(2) → A(4) → D(6) → C(12) → F(14) with `head` on E and `tail` on F.

### Q12: Remove the first node with a given key

Assume each `Node` has fields `key` and `next`, and the list tracks `head` and `tail`. Walk with `prev` one step behind `node` until you find the key or `node` reaches `nullptr`. If you reach `nullptr`, return `false` before changing any links. Otherwise three cases decide which pointers change:

- `prev == nullptr`: the match is the head, so `head` moves to the next node.
- otherwise: the predecessor bypasses the match, `prev->next = node->next`.
- `node == tail`: `tail` moves back to `prev`, which is `nullptr` when the list had one node.

```cpp
struct Node {
    int key;
    Node* next;
};

Node* head = nullptr;
Node* tail = nullptr;

bool removeFirst(int key) {
    Node* prev = nullptr;
    Node* node = head;
    while (node && node->key != key) {
        prev = node;
        node = node->next;
    }
    if (!node) return false;             // no match: nothing changes
    if (prev) prev->next = node->next;
    else head = node->next;              // removing the head
    if (node == tail) tail = prev;       // removing the tail
    delete node;
    return true;
}
```

Trace on `7 → 3 → 7` (the two 7s are different nodes, the first and the last):

| Call | Match found at | `prev` | Pointer changes | List after | `head` / `tail` | Returns |
|---|---|---|---|---|---|---|
| `removeFirst(7)` | first node | `nullptr` | `head` = node 3 | 3 → 7 | 3 / 7 | `true` |
| `removeFirst(7)` | last node | node 3 | `3->next = nullptr`, `tail` = node 3 | 3 | 3 / 3 | `true` |
| `removeFirst(3)` | only node | `nullptr` | `head = nullptr`, `tail = nullptr` | empty | `nullptr` / `nullptr` | `true` |

The three calls return `true`, `true`, `true` and leave `3 → 7`, then `3`, then an empty list with both pointers `nullptr`.

### Q13: Ordered insertion that keeps duplicates in order

The list is sorted in ascending order and tracked by `head` and `tail`, with the `Node` from Q12. Walk while the next node's key is `<=` the new key, so the new node lands **after** every node with the same key. This is the same walk as `orderInsert` in [[Lecture 3 - Linked List]], section 8.

```cpp
void orderedInsert(int key) {
    Node* prev = nullptr;
    Node* next = head;
    while (next && next->key <= key) {
        prev = next;
        next = next->next;
    }
    Node* node = new Node{key, next};
    if (prev) prev->next = node;
    else head = node;                    // new first node (also the empty list)
    if (!next) tail = node;              // new last node
}
```

A driver for Q12 and Q13 (it uses `removeFirst` from Q12) that runs both traces and frees what it allocates:

```cpp
#include <iostream>

void print() {
    for (Node* n = head; n; n = n->next) std::cout << n->key << ' ';
    std::cout << '\n';
}

int main() {
    for (int k : {7, 3, 7}) {                // build 7 -> 3 -> 7 by appending
        Node* n = new Node{k, nullptr};
        if (tail) tail->next = n; else head = n;
        tail = n;
    }
    removeFirst(7); print();                 // 3 7
    removeFirst(7); print();                 // 3
    removeFirst(3); print();                 // (empty)

    for (int k : {4, 9, 9, 15}) orderedInsert(k);
    orderedInsert(2);  print();              // 2 4 9 9 15
    orderedInsert(9);  print();              // 2 4 9 9 9 15
    orderedInsert(20); print();              // 2 4 9 9 9 15 20

    while (head) {                           // free the list
        Node* old = head;
        head = head->next;
        delete old;
    }
    tail = nullptr;
}
```

Start with `4 → 9a → 9b → 15`:

| Insert | Loop stops with `prev` / `next` | Links set | List after | `head` / `tail` |
|---|---|---|---|---|
| 2 | `nullptr` / 4 (4 > 2) | `2->next = 4`, `head` = 2 | 2 → 4 → 9a → 9b → 15 | 2 / 15 |
| 9c | 9b / 15 (9a and 9b are ≤ 9) | `9c->next = 15`, `9b->next = 9c` | 2 → 4 → 9a → 9b → 9c → 15 | 2 / 15 |
| 20 | 15 / `nullptr` | `20->next = nullptr`, `15->next = 20`, `tail` = 20 | 2 → 4 → 9a → 9b → 9c → 15 → 20 | 2 / 20 |

The `<=` is what puts 9c after 9b; with `<` the loop would stop at 9a and 9c would come first. The final list is 2 → 4 → 9a → 9b → 9c → 15 → 20.

### Q14: Follow head, tail and current through five calls

The list starts as `10 → 20 → 30` with `current` on 20. This question sets its own rules, which differ from the slides' `List` class (see the warning in section 6 of [[Lecture 3 - Linked List]]):

- `insertAfter(x)` inserts after `current` and moves `current` to the new node.
- `advance()` moves `current` one node forward.
- `deleteEnd()` deletes the last node and sets `current` to `nullptr`.
- `toEnd()` moves `current` to the tail.
- `deleteHead()` deletes the first node and clears `current` only if `current` was that node.

| Call | List after | `head` | `tail` | `current` |
|---|---|---|---|---|
| start | 10 → 20 → 30 | 10 | 30 | 20 |
| `insertAfter(25)` | 10 → 20 → 25 → 30 | 10 | 30 | 25 |
| `advance()` | 10 → 20 → 25 → 30 | 10 | 30 | 30 |
| `deleteEnd()` | 10 → 20 → 25 | 10 | 25 | `nullptr` |
| `toEnd()` | 10 → 20 → 25 | 10 | 25 | 25 |
| `deleteHead()` | 20 → 25 | 20 | 25 | 25 |

`insertAfter(25)` doesn't move `tail`, because 25 is not inserted after the last node. `deleteEnd()` moves `tail` back to 25. `deleteHead()` leaves `current` on 25, because `current` was not on the deleted node 10.

The final state is `20 → 25` with `head` on 20, `tail` on 25 and `current` on 25.

### Q15: Delete and insert in a circular doubly linked list

The list is A, B, C, D in a circle, with `head` on A. So A's `prev` is D and D's `next` is A. In a circular doubly linked list every node has both neighbours, so the general link updates from section 5 of [[Lecture 3 - Linked List]] apply with no special case.

**Delete A.** A's neighbours are D (before) and B (after). Connect them to each other, move `head` off A, then free A:

```cpp
D->next = B;     // A->prev->next = A->next
B->prev = D;     // A->next->prev = A->prev
head = B;
delete A;
```

The circle is now B, C, D.

**Insert X between D and B**, keeping `head` on B. Set X's own links first, then its neighbours':

```cpp
X->prev = D;
X->next = B;
D->next = X;
B->prev = X;
```

| State | `head` | Circle (following `next`) | Links changed |
|---|---|---|---|
| Start | A | A → B → C → D → A | none |
| After deleting A | B | B → C → D → B | `D->next = B`, `B->prev = D` |
| After inserting X | B | B → C → D → X → B | `X->prev = D`, `X->next = B`, `D->next = X`, `B->prev = X` |

Final links:

| Node | `prev` | `next` |
|---|---|---|
| B | X | C |
| C | B | D |
| D | C | X |
| X | D | B |

Forward from `head`, following `next`: B → C → D → X → B. Backward from `head`, following `prev`: B → X → D → C → B. Both traversals stop when they return to B.

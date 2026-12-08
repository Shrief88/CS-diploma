---
tags: [cs505, cpp, linked-list, problem-solving]
course: "CS505"
lecture: 3
date: 2026-12-07
---
# Lecture 3: Problem solving

## The node used below

The singly linked solutions under **Problems** use the word-count node from [[Lecture 3 - Linked List]]. In numeric examples, each number is an `e.count` value and `e.word` can be empty. The practice sheet and the `List` ADT use the node types given in their own examples.

```cpp
#include <string>

struct elType {
    std::string word;
    int count;
};

struct node {
    elType e;
    node* next;
};
```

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

---

## Problem patterns

| Problem | Core idea | Time / extra space |
|---|---|---|
| Build and edit a word-count list | Save the successor before you redirect a link | O(1) / O(1) for the fixed edits |
| Traverse a circular list once | Stop when the cursor returns to `head` | O(n) / O(1) |
| Insert and delete in a linear doubly linked list | Update `next` and `back` together | O(1) / O(1) with the node given |
| Trace the ordered List ADT | Follow `prev` and `cursor` through each call | O(n) / O(1) per walk |
| Find the middle node | Move one pointer twice as fast as the other | O(n) / O(1) |
| Reverse a linked list | Save the successor, then set `cursor->next = prev` | O(n) / O(1) |
| Merge two sorted lists | Append the smaller front node to a list with a dummy head | O(m + n) / O(1) |
| Remove the nth node from the end | Keep a fixed gap so the trailing pointer finds the predecessor | O(L) / O(1) for list length L |
| Find where two lists intersect | Switch lists at the end to align the pointers | O(m + n) / O(1) |
| Find the start of a cycle | Meet inside the cycle, then walk from the head and the meeting point | O(n) / O(1) |

> [!tip] When to reach for a linked list
> If a problem gives you a pointer to an insertion point or to the predecessor of a node to delete, you can change the links in O(1). A `tail` pointer also lets you append in O(1). Choose an array when the problem needs direct access by index.

---

## Problems

### Build and edit a word-count list (slides)

> Build `hat(2) → top(3)`. Insert `if(4)` at the head and `the(5)` after `hat`. Append a second `if(4)`, then delete the head and the node after `hat`.

```cpp
node* editWordList() {
    node* q = new node{{"top", 3}, nullptr};
    node* head = new node{{"hat", 2}, q};

    node* p = new node{{"if", 4}, head};
    head = p;

    node* cursor = head->next;  // hat
    p = new node{{"the", 5}, cursor->next};
    cursor->next = p;

    cursor = q;  // top is still the last node
    cursor->next = new node{{"if", 4}, nullptr};

    cursor = head;
    head = head->next;
    delete cursor;

    cursor = head;  // hat is the predecessor of the node to delete
    q = cursor->next;
    cursor->next = q->next;
    delete q;

    return head;
}
```

| Step | Links changed | List from `head` |
|---|---|---|
| Connect the first two nodes | `hat.next → top`, `top.next → nullptr` | hat → top |
| Insert at the head | `if₁.next → hat`, `head → if₁` | if₁ → hat → top |
| Insert after `hat` | `the.next → top`, `hat.next → the` | if₁ → hat → the → top |
| Append after `top` | `if₂.next → nullptr`, `top.next → if₂` | if₁ → hat → the → top → if₂ |
| Delete the head | `head → hat` | hat → the → top → if₂ |
| Delete the successor of `hat` | `hat.next → top` | hat → top → if₂ |

`editWordList()` returns `hat(2) → top(3) → if(4)`. The caller owns the three remaining nodes and deletes them when finished.

### Traverse a circular list once (slides)

> Print the words in a circular singly linked list once, starting at `head`.

```cpp
#include <iostream>

void printCircle(const node* head) {
    if (head == nullptr) return;

    const node* cursor = head;
    do {
        std::cout << cursor->e.word << '\n';
        cursor = cursor->next;
    } while (cursor != head);
}
```

In the slides' circular list, `tail->next == head`. Start at A in `A → B → C → A`.

| Step | Word printed | `cursor` after advancing |
|---|---|---|
| 1 | A | B |
| 2 | B | C |
| 3 | C | A, so the loop stops |

On a one-node circle, the first advance returns to `head` and the word prints once.

### Insert and delete in a linear doubly linked list (slides)

> Delete the node at `cursor`, then insert a new node after a given node. Keep the links correct in both directions.

Use the slides' name `back` for the link to the predecessor. In a linear list, `head->back` and the last node's `next` are `nullptr`.

```cpp
struct doublyNode {
    elType e;
    doublyNode* next;
    doublyNode* back;
};

void deleteDoublyNode(doublyNode*& head, doublyNode* cursor) {
    if (cursor == nullptr) return;

    if (cursor->back != nullptr) cursor->back->next = cursor->next;
    else head = cursor->next;

    if (cursor->next != nullptr) cursor->next->back = cursor->back;
    delete cursor;
}

void insertDoublyAfter(doublyNode* cursor, const elType& e) {
    if (cursor == nullptr) return;

    doublyNode* p = new doublyNode{e, cursor->next, cursor};
    if (p->next != nullptr) p->next->back = p;
    cursor->next = p;
}
```

Start with `A ↔ B ↔ C`, with `head` on A. Delete A and insert X after B.

| Step | `head` | Links set | List |
|---|---|---|---|
| Delete A | B | `B.back → nullptr` | B ↔ C |
| Insert X after B | B | `X.back → B`, `X.next → C`, `C.back → X`, `B.next → X` | B ↔ X ↔ C |

Following `next` from B gives B → X → C. Following `back` from C gives C → X → B. When you're finished with the list, call `deleteDoublyNode(head, head)` until `head` is `nullptr`.

### Trace the ordered List ADT (slides)

> Trace `toEnd()` on keys 5 → 8 → 2 and `orderInsert(6, "six")` on ordered keys 2 → 5 → 9. Which node becomes current in each case?

Use `List.h` and `List.cpp` from [[Lecture 3 - Linked List]]. The driver calls the public operations and checks the current node through `retrieveData`.

```cpp
#include <cassert>
#include <string>
#include "List.h"

int main() {
    List<int, std::string> positions;
    positions.insertFirst(5, "five");
    positions.insertAfter(8, "eight");
    positions.advance();  // insertAfter leaves cursor on 5
    positions.insertAfter(2, "two");
    positions.toEnd();

    std::string data;
    positions.retrieveData(data);
    assert(data == "two");
    assert(positions.atEnd());
    assert(positions.listSize() == 3);

    List<int, std::string> ordered;
    ordered.orderInsert(2, "two");
    ordered.orderInsert(5, "five");
    ordered.orderInsert(9, "nine");
    ordered.orderInsert(6, "six");
    ordered.retrieveData(data);
    assert(data == "six");
    ordered.traverse();
}
```

Trace `toEnd()` on `5 → 8 → 2`.

| Step | `prev` | `cursor` |
|---|---|---|
| Call `toFirst()` | `nullptr` | 5 |
| Advance from 5 | 5 | 8 |
| Advance from 8 | 8 | 2 |
| Stop because `cursor->next == nullptr` | 8 | 2 |

`listSize()` counts three nodes using its own pointer, so `cursor` stays on 2.

Trace `orderInsert(6, "six")` on `2 → 5 → 9`.

| Step | `prev` | `cursor` | Keys |
|---|---|---|---|
| Call `toFirst()` | `nullptr` | 2 | 2 → 5 → 9 |
| Advance past 2 | 2 | 5 | 2 → 5 → 9 |
| Advance past 5 | 5 | 9 | 2 → 5 → 9 |
| Link 6 between 5 and 9 | 5 | 6 | 2 → 5 → 6 → 9 |

After `toEnd()`, 2 is the current node. After `orderInsert(6, "six")`, 6 is the current node and `traverse()` prints `2 two`, `5 five`, `6 six` and `9 nine` on separate lines.

### Find the middle node (LeetCode 876)

> Return the middle of a singly linked list. If there are two middle nodes, return the second.

Move `slow` one link and `fast` two links each time. When `fast` reaches the end, `slow` has taken half as many steps.

```cpp
node* middleNode(node* head) {
    node* slow = head;
    node* fast = head;
    while (fast != nullptr && fast->next != nullptr) {
        slow = slow->next;
        fast = fast->next->next;
    }
    return slow;
}
```

Trace the pointers on `2 → 4 → 6 → 8`.

| Step | `slow` | `fast` |
|---|---|---|
| Start | 2 | 2 |
| 1 | 4 | 6 |
| 2 | 6 | `nullptr` |

The function returns the node holding 6. An empty input returns `nullptr` ([LeetCode 876](https://leetcode.com/problems/middle-of-the-linked-list/)).

### Reverse a linked list (LeetCode 206)

> Reverse every `next` link and return the new head.

`prev` heads the part you've reversed. `cursor` heads the part you still have to visit. Save the successor before assigning `cursor->next = prev`.

```cpp
node* reverseList(node* head) {
    node* prev = nullptr;
    node* cursor = head;
    while (cursor != nullptr) {
        node* next = cursor->next;
        cursor->next = prev;
        prev = cursor;
        cursor = next;
    }
    return prev;
}
```

Start with `2 → 5 → 8`.

| Step | Saved `next` | Reversed part at `prev` | Unvisited part at `cursor` |
|---|---|---|---|
| Start | | empty | 2 → 5 → 8 |
| Reverse 2's link | 5 | 2 | 5 → 8 |
| Reverse 5's link | 8 | 5 → 2 | 8 |
| Reverse 8's link | `nullptr` | 8 → 5 → 2 | empty |

The caller sets `head = reverseList(head)` to get `8 → 5 → 2` ([LeetCode 206](https://leetcode.com/problems/reverse-linked-list/)).

### Merge two sorted lists (LeetCode 21)

> Given two disjoint lists sorted by `e.count`, join their existing nodes into one sorted list.

`tail` starts on a local dummy node, so the first append uses the same assignment as every other append. When one input is exhausted, the other is already sorted and can be joined as a whole.

```cpp
node* mergeLists(node* a, node* b) {
    node dummy{{"", 0}, nullptr};
    node* tail = &dummy;

    while (a != nullptr && b != nullptr) {
        if (a->e.count <= b->e.count) {
            tail->next = a;
            a = a->next;
        } else {
            tail->next = b;
            b = b->next;
        }
        tail = tail->next;
    }

    tail->next = (a != nullptr) ? a : b;
    return dummy.next;
}
```

Start with `a` on `1ᵃ → 5` and `b` on `1ᵇ → 3`. The two nodes holding 1 have different addresses.

| Step | `a` | `b` | `tail` | Nodes added to the result |
|---|---|---|---|---|
| Start | 1ᵃ → 5 | 1ᵇ → 3 | dummy | empty |
| Take 1ᵃ | 5 | 1ᵇ → 3 | 1ᵃ | 1ᵃ |
| Take 1ᵇ | 5 | 3 | 1ᵇ | 1ᵃ → 1ᵇ |
| Take 3 | 5 | `nullptr` | 3 | 1ᵃ → 1ᵇ → 3 |
| Attach the remaining node | 5 | `nullptr` | 3 | 1ᵃ → 1ᵇ → 3 → 5 |

The returned list is `1 → 1 → 3 → 5`, with the first 1 from `a`. If the inputs were allocated with `new`, free the merged chain once through its returned head ([LeetCode 21](https://leetcode.com/problems/merge-two-sorted-lists/)).

### Remove the nth node from the end (LeetCode 19)

> Remove the `n`th node from the end of a singly linked list and return its head.

Start `lead` and `prev` on a dummy before `head`. Give `lead` an `n`-link head start. When `lead` reaches the last node, `prev` is exactly one node before the one to delete. The dummy supplies a predecessor when you're deleting the first node.

```cpp
node* removeNthFromEnd(node* head, int n) {
    if (n <= 0) return head;

    node dummy{{"", 0}, head};
    node* lead = &dummy;
    node* prev = &dummy;

    for (int step = 0; step < n; ++step) {
        lead = lead->next;
        if (lead == nullptr) return head;
    }

    while (lead->next != nullptr) {
        lead = lead->next;
        prev = prev->next;
    }

    node* old = prev->next;
    prev->next = old->next;
    delete old;
    return dummy.next;
}
```

Start with `2 → 4 → 6 → 8` and `n = 2`.

| Step | `lead` | `prev` |
|---|---|---|
| Start | dummy | dummy |
| First head-start step | 2 | dummy |
| Second head-start step | 4 | dummy |
| Move both once | 6 | 2 |
| Move both again | 8 | 4 |

Delete 6 to get `2 → 4 → 8`. The function deletes a node allocated with `new`. An out-of-range `n` leaves the list as it was ([LeetCode 19](https://leetcode.com/problems/remove-nth-node-from-end-of-list/)).

### Find where two lists intersect (LeetCode 160)

> Return the first node shared by two acyclic lists, or `nullptr` if they share no node.

An intersection is a shared address, as in the aliasing examples in [[Lecture 1 - Pointers]]. Start one pointer on each list. Each pointer that reaches `nullptr` restarts at the other head. By the time each pointer reaches the shared node on its second list, it has crossed both prefixes and the shared tail of its first list. The two routes take the same number of steps.

```cpp
node* intersectionNode(node* headA, node* headB) {
    node* a = headA;
    node* b = headB;
    while (a != b) {
        a = (a == nullptr) ? headB : a->next;
        b = (b == nullptr) ? headA : b->next;
    }
    return a;
}
```

In `A1 → A2 → X → Y` and `B1 → X → Y`, X and Y are the same nodes in both lists.

| Step | `a` | `b` |
|---|---|---|
| Start | A1 | B1 |
| 1 | A2 | X |
| 2 | X | Y |
| 3 | Y | `nullptr` |
| 4 | `nullptr` | A1 |
| 5 | B1 | A2 |
| 6 | X | X |

The function returns X. For two disjoint lists, the pointers meet at `nullptr`. If both lists have the same length, the pointers reach `nullptr` together on their first pass ([LeetCode 160](https://leetcode.com/problems/intersection-of-two-linked-lists/)).

### Find the start of a cycle (LeetCode 142)

> Return the first node in the cycle of a singly linked list, or `nullptr` if the list ends.

Move `slow` by one link and `fast` by two. Once both are in the cycle, `fast` gains one link per step until it meets `slow`. After they meet, send one pointer back to `head` and move both one link at a time until they point to the same node. That node is the cycle entry.

```cpp
node* cycleStart(node* head) {
    node* slow = head;
    node* fast = head;

    while (fast != nullptr && fast->next != nullptr) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) {
            node* entry = head;
            while (entry != slow) {
                entry = entry->next;
                slow = slow->next;
            }
            return entry;
        }
    }

    return nullptr;
}
```

At the first meeting, `fast` has walked twice as far as `slow`. The difference is a whole number of laps, so `slow`'s total distance from `head` to the meeting point is a multiple of the cycle length. If the entry is `p` links from `head`, then walking `p` more links from the meeting point also lands at the entry.

Trace `A → B → C → D → E → C`, with the last link returning to C.

| Step | `slow` | `fast` | `entry` |
|---|---|---|---|
| Start | A | A | |
| 1 | B | C | |
| 2 | C | E | |
| 3 | D | D | |
| Start again from `head` | D | D | A |
| One link each | E | D | B |
| One more link each | C | D | C |

The function returns C ([LeetCode 142](https://leetcode.com/problems/linked-list-cycle-ii/)).

> [!tip] How to trace these by hand
> Give each node its own label, even if two nodes hold the same value. Draw `head` and the moving pointers beside the list, then redraw each arrow as the code assigns it. Check an empty list, a one-node list and an edit that changes the first or last node. For circular input, mark where the loop comes back to a node you've already seen.

---

## Cheat sheet

- **Save the successor.** Write `node* next = cursor->next;` before replacing the link when you reverse or unlink a node.
- **Give the head a predecessor.** Use `node dummy{{"", 0}, head};` when the same append or bypass should work at the front as in the middle. Return `dummy.next`.
- **Guard a two-link move.** Test `fast != nullptr && fast->next != nullptr` before `fast = fast->next->next`.
- **Compare node addresses.** Use `a == b` to tell whether two walks have reached the same node.

---
tags: [cs505, cpp, linked-list, nodes, pointers, templates]
course: "CS505"
lecture: 3
date: 2026-12-07
source: "Lecture 3 Linked List.pdf"
---
# Lecture 3: Linked List

> [!summary] One-line version
> A linked list is a chain of dynamically allocated nodes. Each node holds its data and a `next` pointer to the node after it, `head` points to the first node, and the last node's `next` is `nullptr`. Every insertion and deletion is a few pointer assignments, and **the order of those assignments decides whether you keep the rest of the list or lose it**.

Previous: [[Lecture 2 - Elementary Data Structures]] · Next: [[Lecture 4 - Stack]] · Problem solving: [[Lecture 3 - Problem Solving]]

> [!info] Where the material comes from
> The sections follow the slides. The practice sheet's questions 11 to 15 are worked on [[Lecture 3 - Problem Solving]]. The slides implement only some of the `List` class's member functions and leave the rest as further study; the other bodies in section 8 are ours, written to the slides' specifications. The `tail` pointer (section 4) and the doubly linked insert and delete (section 5) are also ours, because the practice sheet uses them.
> Corrections: the title slide says "Lecture 2"; the `elType` struct on the node slide is missing a `;` after `int count`; and the "Deleting a non-head node" slide's text says `cursor` points to the node being deleted, while its code deletes the node *after* `cursor` (section 4 explains it).
> The slides write `NULL`; these notes write `nullptr`. The deleted copy operations in `List.h` are ours (section 7). In `List.h` the `#include "List.cpp"` line is moved inside the include guard (section 7).

---

## 1. The linked list idea

Think of children's pop beads: each bead clicks into the next one to make a chain, and you can pull the chain apart and reconnect it somewhere else. A linked list does the same with structs allocated by `new` (see [[Lecture 2 - Elementary Data Structures]]): each node's `next` points to the following node.

Each element of the list is a **node**. A node holds a data element `e` and a pointer `next` to the following node.

- `head` points to the first node.
- The last node's `next` is `nullptr`. That is how you know the list ends.
- A `cursor` points to the **current node**. In a singly linked list it can only move one way: forward, with `cursor = cursor->next`.

```mermaid
flowchart LR
    head([head]) --> A["10 | next"] --> B["20 | next"] --> C["30 | next"] --> D["40 | next"] --> N([nullptr])
    cursor([cursor]) -.-> C
```

Each node is a separate allocation, so the nodes need not be next to each other in memory and there is no index: to reach the fourth node you start at `head` and follow `next` three times. In exchange, you can add or remove a node anywhere without shifting the other elements.

| | Array | Linked list |
|---|---|---|
| Reach element `i` | Directly, `a[i]` | Follow `next` `i` times from `head` |
| Size | Fixed per allocation; growing means copying | Grows one node at a time with `new` |
| Insert or delete in the middle | Shift every later element | Change two or three pointers |
| Extra memory | None | One `next` pointer per node |

---

## 2. Specifying the node structure

The slides' example stores a dictionary word and the number of times it occurs in a document. The data part is one struct, and the node wraps it together with the link:

```cpp
struct elType          // the data element
{ string word; int count; };

struct node            // the node structure
{ elType e; node *next; };

node *p, *q;           // pointers to nodes of type node
```

`node` refers to itself: its `next` member is a `node*`. That is allowed because a pointer to a type can be declared before the type is complete; a member of type `node` itself could not.

Through `p` you reach three fields: `p->e.word` (a `string`), `p->e.count` (an `int`) and `p->next` (an address).

> [!danger] A missing semicolon stops compilation
> The slide writes `{ string word;  int count};`, which does not compile: the last member declaration still needs `;` before the `}`. Write `{ string word; int count; };`.

---

## 3. Allocating, initializing and connecting nodes

`new node` allocates one node and returns its address. The slides then fill the data parts by copying whole `elType` values in:

```cpp
p = new node;
q = new node;

elType el1, el2;
el1.word = "hat"; el1.count = 2;
el2.word = "top"; el2.count = 3;
p->e = el1;   q->e = el2;
```

At this point both `next` fields are **uninitialized**: they hold garbage, not `nullptr`. To chain the two nodes, store `q`'s address in `p`'s `next`, and mark `q` as the last node:

```cpp
p->next = q;
q->next = nullptr;
```

```mermaid
flowchart LR
    p([p]) --> H["hat | 2 | next"] --> T["top | 3 | nullptr"]
    q([q]) --> T
```

> [!danger] An unset `next` is not the end of the list
> `new node` does not set `next` to `nullptr`; its value is indeterminate. A loop that walks until `nullptr` reads it, which is undefined behaviour, often a crash. Set `next` on every node you create, or give the struct a default: `node *next = nullptr;`.

---

## 4. Basic linked list operations

The slides cover five operations. In each diagram on the slides the steps are numbered, and the numbers are the order that matters.

### Insertion at the head

```cpp
elType el;
el.word = "if"; el.count = 4;
p = new node;        // 1. create the node
p->e = el;
p->next = head;      // 2. new node points to the old first node
head = p;            // 3. head points to the new node
```

Step 2 must come before step 3. If you set `head = p` first, `p->next = head` makes the node point to itself and the old list is unreachable. The same code works on an empty list: `head` is `nullptr`, so the new node's `next` becomes `nullptr`.

### Insertion after a given node

`cursor` points to the node to insert after (`hat` on the slide):

```cpp
el.word = "the"; el.count = 5;
p = new node;              // 1
p->e = el;
p->next = cursor->next;    // 2. new node points to cursor's successor
cursor->next = p;          // 3. cursor's node points to the new node
```

| Step | `cursor->next` | `p->next` | List |
|---|---|---|---|
| Start | `top` | unset | if → hat → top |
| 2 | `top` | `top` | if → hat → top (the new node is not linked yet) |
| 3 | `the` | `top` | if → hat → the → top |

> [!danger] Swap steps 2 and 3 and you lose the rest of the list
> If you run `cursor->next = p;` first, then `p->next = cursor->next;` sets `p->next = p`. The new node points to itself, and every node after `cursor` is unreachable: a leak, and an infinite loop for any traversal.

### Insertion at the end

`cursor` must point to the last node first (you walk there from `head`):

```cpp
p = new node;          // 1
p->e = el;
p->next = nullptr;     // 2. the new node is the new last node
cursor->next = p;      // 3. the old last node points to it
```

Finding the last node takes a walk through the whole list, which is O(n). That is why many lists also keep a `tail` pointer (below).

### Deleting the head node

```cpp
cursor = head;          // 1. remember the first node
head = head->next;      // 2. head moves to the second node
delete cursor;          // 3. free the old first node
```

You need the extra pointer: after step 2 nothing else points to the old first node, so without `cursor` you could not free it.

### Deleting a non-head node

To delete a node in a singly linked list you must change its **predecessor's** `next`, because nothing points back. The slide's code keeps `cursor` on the predecessor (`hat`) and deletes the node after it (`the`). The slide's text says something different ("cursor points to node, prev points to predecessor node"), which is the `List` class's convention from section 8: there `cursor` is the node to delete, `prev` is its predecessor, and the bypass is `prev->next = cursor->next`. Both need a pointer to the node **before** the one you delete. (The slide also writes `Cursor` and `Delete` with capitals, which C++ would reject.)

```cpp
node *q;
q = cursor->next;          // 1. q is the node to delete
cursor->next = q->next;    // 2. bypass it
delete q;                  // 3. free it
```

### Keeping a tail pointer

The slides' list tracks only `head`. The practice sheet also tracks `tail`, a pointer to the last node. It makes appending O(1), but every operation that changes the first or last node must now keep both pointers right:

| Operation | Extra work for `tail` |
|---|---|
| Insert into an empty list | `head = tail = p;` |
| Append | `p->next = nullptr; tail->next = p; tail = p;` |
| Insert at the head of a non-empty list | none |
| Delete the last node | `tail` moves to its predecessor (`nullptr` if the list is now empty) |
| Delete the only node | `head = tail = nullptr;` |

To remove the first node that holds a key, walk with two pointers, `prev` one step behind `node`. When the loop stops, `prev == nullptr` means the match is the head (so `head` moves), and `node == tail` means `tail` moves back to `prev`. [[Lecture 3 - Problem Solving]] works this out as Q12.

> [!question]- Trace it: what changes when you append F(14) to E → A → D → C?
> `F->next = nullptr`, `C->next = F` and `tail = F`. `head` does not change. The list is E → A → D → C → F.

---

## 5. Circular, doubly linked and 2-D lists

### Circular linked list

In a circular list the last node points back to the first, so `tail->next == head` instead of `nullptr`. You can reach every node from any node, but a traversal can no longer stop at `nullptr`; it stops when it comes back to where it started.

```mermaid
flowchart LR
    head([head]) --> A[A] --> B[B] --> C[C] --> D[D]
    D --> A
    tail([tail]) --> D
```

### Doubly linked list

Each node has two links: `next` to its successor and `back` to its predecessor. The cursor can now move both ways:

```cpp
cursor = cursor->next;   // advance
cursor = cursor->back;   // move back
```

Because each node knows its predecessor, you can delete the node `cursor` points to without walking from `head` to find the one before it. The cost is one more pointer per node, and every insertion or deletion must update links in both directions.

> [!note] `back` and `prev`
> The slides name the backward link `back`. The practice sheet calls it `prev`. They are the same field. Don't confuse it with the `List` class's `prev` member in section 6, which is a separate pointer to the node before `cursor` in a singly linked list.

These link updates are ours (the slides only show the picture). To delete a node `x` that has a node on each side, connect its two neighbours to each other, then free it:

```cpp
x->back->next = x->next;
x->next->back = x->back;
delete x;
```

In a linear (non-circular) doubly linked list the end nodes are missing a neighbour: when `x` is the first node, set `head = x->next` instead of the first line; when it is the last node, skip the second line (and move `tail` back if you track one).

To insert node `n` between `a` and `b` (where `a->next == b`), set the new node's own links first, then the two neighbours':

```cpp
n->back = a;
n->next = b;
a->next = n;
b->back = n;
```

### Circular doubly linked list

Combine both: the last node's `next` is the first node and the first node's `back` is the last node. There is no `nullptr` anywhere, so as long as the list has at least two nodes, the two lines above work for every node, including the first and last. If you delete the node `head` points to, move `head` to its successor first; if it was the only node, set `head = nullptr` instead.

```mermaid
flowchart LR
    A[A] <--> B[B] <--> C[C] <--> D[D]
    D <-->|"D.next = A, A.back = D"| A
```

### 2-D list

A node can have four links (left, right, up, down) so that nodes form a grid of rows and columns. The slides show only the picture; it is used, for example, for sparse matrices where only the non-zero cells exist as nodes.

---

## 6. The List ADT

The slides build a class `List` whose objects are linked lists of dynamically allocated nodes.

- A node has a **key** of type `keyType`, a **data** field of type `dataType`, and a link `next`. You search by content: by key.
- The list is kept **ordered** on the key field (by `orderInsert`).
- The class has three pointers: `head` (the first node), `cursor` (the current node) and `prev` (the node before `cursor`).

```mermaid
flowchart LR
    head([head]) --> A[First] --> B["node"] --> C[Current] --> D[Last] --> N([nullptr])
    prev([prev]) -.-> B
    cursor([cursor]) -.-> C
```

`prev` exists because the list is singly linked: to delete the current node or insert before it, you need the node before it, and you cannot walk backwards to find it.

The slides use this notation: `head`, `cursor`, `prev`, `pnew` (a new node), `d` (a data value), `k` (a key), `b` (a boolean), `L` (a length).

### The operations

"The current position is empty" means `cursor` is `nullptr`.

| Operation | What it does |
|---|---|
| constructor | Create an empty list. |
| `listIsEmpty → b` | True if the list has no nodes. |
| `curIsEmpty → b` | True if the current position is empty. |
| `toFirst` | Make the first node current (still empty if the list is empty). |
| `atFirst → b` | True if the current node is the first, or if the list and the current position are both empty. |
| `advance` | Move to the next node. Assumes the current position is not empty. |
| `toEnd` | Make the last node current (still empty if the list is empty). |
| `atEnd → b` | True if the current node is the last, or if the list and the current position are both empty. |
| `listSize → L` | Number of nodes. |
| `updateData(d)` | Replace the current node's data. Assumes a current node. |
| `retrieveData → d` | Return the current node's data. Assumes a current node. |
| `insertFirst(k, d)` | Insert at the head; the new node becomes current. |
| `insertAfter(k, d)` | Insert after the current node; the current position **does not change**. Assumes a current node. |
| `insertBefore(k, d)` | Insert before the current node; the new node becomes current. |
| `insertEnd(k, d)` | Insert at the end; the new node becomes current. |
| `deleteNode` | Delete the current node; the next node becomes current (empty if it was the last). Assumes a current node. |
| `deleteFirst` | Delete the first node; the next node becomes current (empty if it was the only node). |
| `deleteEnd` | Delete the last node; the current position becomes empty. |
| `makeListEmpty` | Delete every node. |
| `search(k) → b` | If a node has key `k`, make it current and return true; otherwise return false and the current position becomes empty. |
| `orderInsert(k, d)` | Insert so the keys stay in ascending order. |
| `traverse` | Print every node's key and data. |

> [!warning] The practice sheet's cursor rules are different
> Sheet Q14 defines its own rules: its `insertAfter` moves current to the new node (the slides' version leaves current where it was), and its `deleteHead` clears current only if current was the deleted node (the slides' `deleteFirst` moves current to the next node). When a question states its own rules, follow the question; otherwise use the slides' table.

---

## 7. The List class declaration

`List` is a **class template** with two type parameters, so the key and data can be any types (for example `List<int, string>`). The header declares the public member functions, then hides the node class and the pointers in the private part:

```cpp
// File: List.h
#ifndef LIST_H
#define LIST_H

template <class keyType, class dataType>
class List
{
public:
    List();                     // create an empty list
    ~List();                    // destructor
    List(const List &) = delete;             // ours: no copying
    List &operator=(const List &) = delete;  // ours: no copying
    bool listIsEmpty() const;
    bool curIsEmpty() const;
    void toFirst();
    bool atFirst() const;
    void advance();
    void toEnd();
    bool atEnd() const;
    int  listSize() const;
    void updateData(const dataType &);
    void retrieveData(dataType &) const;
    void insertFirst(const keyType &, const dataType &);
    void insertAfter(const keyType &, const dataType &);
    void insertBefore(const keyType &, const dataType &);
    void insertEnd(const keyType &, const dataType &);
    void deleteNode();
    void deleteFirst();
    void deleteEnd();
    void makeListEmpty();
    bool search(const keyType &);
    void orderInsert(const keyType &, const dataType &);
    void traverse();

private:
    class node                  // hidden from the user
    {
    public:
        keyType  key;
        dataType data;
        node    *next;
    };

    typedef node *NodePointer;
    NodePointer head, cursor, prev;
};

#include "List.cpp"   // the slides put this after #endif

#endif // LIST_H
```

Three details:

- `node` is declared **inside** `List`'s private part, so code that uses a `List` cannot create or touch nodes directly. Its members are public only to `List`'s own functions.
- `typedef node *NodePointer;` gives the pointer type a name. Modern C++ writes the same thing as `using NodePointer = node*;`.
- `#include "List.cpp"` sits at the bottom of the header. A template's member functions must be visible wherever the template is used, so the implementation file is pulled into the header instead of being compiled on its own. The slides place it after `#endif`; here it is moved inside the include guard, so including `List.h` twice doesn't define the member functions twice.

`retrieveData` returns the data through a reference parameter, `void retrieveData(dataType &) const`, rather than as a return value.

The two `= delete` lines are ours. Without them, copying a `List` copies only the three pointers, so two objects share the same nodes, and when the first one's destructor frees them the second is left with dangling pointers. Deleting the copy operations makes the compiler reject a copy.

"Any types" has limits: the insert functions run `new node` and then assign `key` and `data`, so both types need a default constructor and assignment; `search` and `orderInsert` compare keys with `!=` and `<=`; and `traverse` prints both with `<<`.

---

## 8. Implementing the List class

Each member function defined outside the class repeats the template header and qualifies its name with `List<keyType, dataType>::`.

### From the slides

`List.cpp` starts with `#include <iostream>`, which `traverse` needs.

```cpp
template <class keyType, class dataType>
List<keyType, dataType>::List()
{
    head = nullptr; cursor = nullptr; prev = nullptr;
}

template <class keyType, class dataType>
List<keyType, dataType>::~List()
{
    makeListEmpty();
}

template <class keyType, class dataType>
bool List<keyType, dataType>::listIsEmpty() const
{
    return head == nullptr;
}

template <class keyType, class dataType>
void List<keyType, dataType>::toFirst()
{
    cursor = head; prev = nullptr;
}

template <class keyType, class dataType>
void List<keyType, dataType>::advance()   // assumes cursor != nullptr
{
    prev = cursor;
    cursor = cursor->next;
}

template <class keyType, class dataType>
void List<keyType, dataType>::toEnd()
{
    toFirst();
    if (!listIsEmpty())
        while (cursor->next != nullptr)
            advance();
}

template <class keyType, class dataType>
int List<keyType, dataType>::listSize() const
{
    NodePointer q = head;
    int count = 0;
    while (q != nullptr) {
        count++;
        q = q->next;
    }
    return count;
}

template <class keyType, class dataType>
void List<keyType, dataType>::insertFirst(const keyType &k, const dataType &d)
{
    NodePointer pnew = new node;
    pnew->key = k; pnew->data = d;
    pnew->next = head;
    head = pnew;
    cursor = head;
    prev = nullptr;
}
```

`advance()` saves the old `cursor` in `prev` before moving `cursor` to the next node, so `prev` is the node before `cursor` (and the last node once `cursor` runs off the end). `toEnd` checks `listIsEmpty()` first because `cursor->next` on an empty list would dereference `nullptr`. `listSize` uses its own pointer `q` so it can be `const`: it doesn't move `cursor`.

> [!question]- Trace it: `toEnd()` on 5 → 8 → 2
> | Step | `prev` | `cursor` |
> |---|---|---|
> | `toFirst()` | `nullptr` | 5 |
> | 5's `next` is not `nullptr`: `advance()` | 5 | 8 |
> | 8's `next` is not `nullptr`: `advance()` | 8 | 2 |
> | 2's `next` is `nullptr`: stop | 8 | 2 |

### The rest (ours)

The slides leave these as further study. Each follows the specification in section 6.

```cpp
template <class keyType, class dataType>
bool List<keyType, dataType>::curIsEmpty() const
{
    return cursor == nullptr;
}

template <class keyType, class dataType>
bool List<keyType, dataType>::atFirst() const
{
    return cursor == head;                 // also true when both are nullptr
}

template <class keyType, class dataType>
bool List<keyType, dataType>::atEnd() const
{
    if (cursor == nullptr) return head == nullptr;
    return cursor->next == nullptr;
}

template <class keyType, class dataType>
void List<keyType, dataType>::updateData(const dataType &d)
{
    cursor->data = d;
}

template <class keyType, class dataType>
void List<keyType, dataType>::retrieveData(dataType &d) const
{
    d = cursor->data;
}

template <class keyType, class dataType>
void List<keyType, dataType>::insertAfter(const keyType &k, const dataType &d)
{
    NodePointer pnew = new node;
    pnew->key = k; pnew->data = d;
    pnew->next = cursor->next;
    cursor->next = pnew;                   // cursor and prev stay put
}

template <class keyType, class dataType>
void List<keyType, dataType>::insertBefore(const keyType &k, const dataType &d)
{
    if (prev == nullptr) {                 // before the first node
        insertFirst(k, d);
        return;
    }
    NodePointer pnew = new node;
    pnew->key = k; pnew->data = d;
    pnew->next = cursor;
    prev->next = pnew;
    cursor = pnew;                         // prev is still the node before
}

template <class keyType, class dataType>
void List<keyType, dataType>::insertEnd(const keyType &k, const dataType &d)
{
    if (listIsEmpty()) {
        insertFirst(k, d);
        return;
    }
    toEnd();
    NodePointer pnew = new node;
    pnew->key = k; pnew->data = d;
    pnew->next = nullptr;
    cursor->next = pnew;
    prev = cursor;
    cursor = pnew;
}

template <class keyType, class dataType>
void List<keyType, dataType>::deleteNode()   // assumes cursor != nullptr
{
    NodePointer q = cursor;
    if (prev == nullptr) head = cursor->next;
    else prev->next = cursor->next;
    cursor = cursor->next;                  // nullptr if q was the last node
    delete q;
}

template <class keyType, class dataType>
void List<keyType, dataType>::deleteFirst()
{
    if (listIsEmpty()) return;
    toFirst();
    deleteNode();
}

template <class keyType, class dataType>
void List<keyType, dataType>::deleteEnd()
{
    if (listIsEmpty()) return;
    toEnd();
    deleteNode();                           // leaves cursor == nullptr
}

template <class keyType, class dataType>
void List<keyType, dataType>::makeListEmpty()
{
    toFirst();
    while (!listIsEmpty())
        deleteNode();                       // always deletes the first node
}

template <class keyType, class dataType>
bool List<keyType, dataType>::search(const keyType &k)
{
    toFirst();
    while (cursor != nullptr && cursor->key != k)
        advance();
    return cursor != nullptr;
}

template <class keyType, class dataType>
void List<keyType, dataType>::orderInsert(const keyType &k, const dataType &d)
{
    toFirst();
    while (cursor != nullptr && cursor->key <= k)
        advance();                          // stop at the first larger key
    if (prev == nullptr) {
        insertFirst(k, d);
        return;
    }
    NodePointer pnew = new node;
    pnew->key = k; pnew->data = d;
    pnew->next = cursor;                    // nullptr when inserting at the end
    prev->next = pnew;
    cursor = pnew;
}

template <class keyType, class dataType>
void List<keyType, dataType>::traverse()
{
    for (NodePointer q = head; q != nullptr; q = q->next)
        std::cout << q->key << " " << q->data << '\n';
}
```

`deleteNode` is the "delete a non-head node" step with `prev` as the predecessor, plus the head case. After it, `prev` is still the node before the new `cursor`, so nothing else needs fixing. `deleteFirst`, `deleteEnd` and `makeListEmpty` are all built on it.

`orderInsert` keeps the list sorted only if it was sorted before: positional inserts such as `insertFirst` can break the order, so a list meant to stay ordered should be built with `orderInsert` alone. It walks until it reaches the first key **larger** than `k`, then inserts between `prev` and `cursor`. Because the loop continues past equal keys (`<=`), a new key goes **after** the keys equal to it, so equal keys keep their insertion order. With `<` it would go before them.

| `orderInsert(6)` on 2 → 5 → 9 | `prev` | `cursor` |
|---|---|---|
| `toFirst()` | `nullptr` | 2 |
| 2 ≤ 6, `advance()` | 2 | 5 |
| 5 ≤ 6, `advance()` | 5 | 9 |
| 9 > 6, stop; link 5 → 6 → 9 | 5 | 6 |

> [!danger] `makeListEmpty` must free the nodes one at a time
> Writing `head = nullptr;` to "empty" the list leaks every node: they are still allocated and can no longer be reached from `head`. Free each node before you lose the pointer to it, which is what the loop over `deleteNode` does. The destructor calls `makeListEmpty` for the same reason.

---

## Cheat sheet

- **Node**: data plus `node *next`. `head` points to the first node; the last node's `next` is `nullptr`. `new node` leaves `next` uninitialized, so set it.
- **Insert at head**: `p->next = head; head = p;` in that order. Works on an empty list.
- **Insert after `cursor`**: `p->next = cursor->next; cursor->next = p;` in that order, or the rest of the list is lost.
- **Insert at end**: `p->next = nullptr; last->next = p;` (with a tail: `tail->next = p; tail = p;`). Finding the last node without a tail is O(n).
- **Delete head**: `old = head; head = head->next; delete old;`.
- **Delete a later node**: needs the predecessor: `prev->next = cursor->next; delete cursor;`. With a tail, deleting the last node moves `tail` to `prev`; deleting the only node sets `head = tail = nullptr`.
- **Circular**: `tail->next == head`; stop a traversal when you return to the start, not at `nullptr`.
- **Doubly linked**: `next` and `back` (sheet: `prev`). Delete `x` with a node on each side: `x->back->next = x->next; x->next->back = x->back;`. Insert `n` between `a` and `b`: set `n`'s two links, then `a->next = n; b->back = n;`.
- **List class**: template on `keyType` and `dataType`; private `node` class; pointers `head`, `cursor`, `prev`, with `prev` one node behind `cursor` (`advance`: `prev = cursor; cursor = cursor->next;`).
- **Cursor rules (slides)**: `insertFirst`, `insertBefore`, `insertEnd` make the new node current; `insertAfter` does not move it; `deleteNode` and `deleteFirst` move to the next node; `deleteEnd` and a failed `search` leave it empty.
- **orderInsert**: walk while `cursor->key <= k`, then insert between `prev` and `cursor`; equal keys keep their insertion order.
- **Costs**: insert or delete at the head O(1); reach element `i`, search, `toEnd`, `listSize` O(n); free every node in `makeListEmpty`.

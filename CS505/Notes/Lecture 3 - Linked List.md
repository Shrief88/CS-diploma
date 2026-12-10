---
tags: [cs505, cpp, linked-list, nodes, doubly-linked-list, circular-list, class-templates]
course: "CS505"
lecture: 3
date: 2026-12-10
source: "Lecture 3 Linked List.pdf"
---
# Lecture 3: Linked List

> [!summary] One-line version
> A linked list keeps each element in its own heap-allocated **node** that holds the data and a `next` pointer to the following node. `head` points to the first node, and the last node's `next` is `nullptr`. Inserting and deleting only rewire a few pointers, so the whole skill is **changing those pointers in the right order**: link the new node before anything points to it, and keep a pointer to a node you unlink until you `delete` it.

Previous: [[Lecture 2 - Elementary Data Structures]] · Next: [[Lecture 4 - Stack]] · Problem solving: [[Lecture 3 - Problem Solving]]

> [!info] Where the material comes from
> The sections follow the slides. The practice sheet's questions 11 to 15 are worked on [[Lecture 3 - Problem Solving]].
> Ours: the `main` functions that make the slides' snippets run, the `tail` pointer in section 3 (the slides draw `tail` only on the circular list, but the sheet uses it on ordinary lists), the doubly linked insert and delete in section 5, and the bodies of the `List` operations the slides declare but don't implement (section 7). The slides stop after `insertFirst` with "check the rest of the list operations"; section 7 writes them out. Also ours in section 7: the two deleted copy operations in `List.h`, the empty-list checks in `insertAfter` and `deleteFirst`, and building each node in one step with `new node{k, d, next}`.
> Slide errors corrected: the title slide says "Lecture 2". The "Deleting a non-head node" slide says `cursor` points to the node being deleted, but its code deletes the node *after* `cursor`, and it writes `Cursor` and `Delete` with capitals, which don't compile. Section 4 follows the code. Section 7 also moves the header's `#include "List.cpp"` inside the include guard.
> The slides write `NULL`; these notes write `nullptr`. The last slide lists an array-based implementation of linked lists as further study; the slides don't cover it.

---

## 1. Why a linked list

[[Lecture 2 - Elementary Data Structures]] stored a sequence in an array: one block of memory with the elements side by side. That layout has two costs. The size is fixed when you allocate the block, so growing means allocating a bigger block and copying everything. And inserting near the front means shifting every later element one slot to the right.

A **linked list** avoids both costs by giving up the side-by-side layout. Each element lives in its own small block on the heap, called a **node**. Next to the data, each node stores the address of the next node. The order of the list comes from those addresses, not from where the nodes sit in memory.

```mermaid
flowchart LR
    head([head]) --> A["10"] --> B["20"] --> C["30"] --> D["40"] --> N(["nullptr"])
```

The slides name the parts like this:

- **`head`** is a pointer to the first node. It isn't a node itself; it is how you find the list.
- Each node holds a data element `e` and a **`next`** pointer to the following node.
- The **last node's `next` is `nullptr`**. That is how a loop knows the list has ended.
- A **`cursor`** is a pointer to the **current node**. In this list it can only move one way, forward to `cursor->next`, for example to visit every node in turn.

> [!tip] Pop beads
> The slides compare a linked list to children's pop beads. Each bead clips onto the next one, so you can open the chain anywhere, add or remove a bead, and clip it shut again without touching the other beads. Pointers do the clipping: changing one `next` field opens or closes the chain at that spot.

The trade-off is access by position. An array finds element `i` with one address calculation, `a[i]`. A linked list has no such shortcut: to reach the fifth node you start at `head` and follow `next` four times.

The table compares costs with two labels. **O(1)** means a fixed number of steps however long the sequence is, and **O(n)** means the work grows with the number of elements `n`.

| | Array ([[Lecture 2 - Elementary Data Structures]]) | Singly linked list |
|---|---|---|
| Layout | One block, elements side by side | Separate nodes anywhere on the heap |
| Size | Fixed per block; growing copies every element | Grows and shrinks one node at a time |
| Reach element `i` | Direct, `a[i]`: O(1) | Walk from `head`: O(n) |
| Insert or delete at the front | Shift every element: O(n) | Change one or two pointers: O(1) |
| Insert after a node you already point to | Shift the rest: O(n) | Change two pointers: O(1) |
| Extra memory | None | One pointer per node |

---

## 2. Defining and connecting nodes

The slides' example stores dictionary words and how many times each occurs in a document. The data element and the node are two structs:

```cpp
struct elType {     // the data element
    string word;
    int count;
};

struct node {       // the node: one element plus a link
    elType e;
    node* next;
};

node *p, *q;        // pointers to nodes
```

`node` contains a `node*` even though `node` isn't finished yet. C++ allows a pointer to a struct that is still being declared: storing an address doesn't need the full layout of the thing it points to, so the compiler can reserve room for `next` before `node` is complete. A `node` that contained a whole `node` would be infinitely large, so a member of type `node` (without the `*`) doesn't compile.

Through a pointer `p` to a node, `p->e.word` is the string, `p->e.count` is the integer, and `p->next` is the address of the next node. The arrow reaches a member through a pointer, and the dot then reaches a member of `e`, as in [[Lecture 1 - Pointers]].

Here is the slides' whole sequence as one program: allocate two nodes, fill their data, and connect them.

```cpp
#include <iostream>
#include <string>
using namespace std;

struct elType {
    string word;
    int count;
};

struct node {
    elType e;
    node* next;
};

int main() {
    node *p, *q;
    p = new node;          // allocate two nodes on the heap
    q = new node;

    elType el1, el2;       // fill the data
    el1.word = "hat"; el1.count = 2;
    el2.word = "top"; el2.count = 3;
    p->e = el1;
    q->e = el2;

    p->next = q;           // hat -> top
    q->next = nullptr;     // top is the last node

    for (node* cursor = p; cursor != nullptr; cursor = cursor->next)
        cout << cursor->e.word << " " << cursor->e.count << "\n";

    delete p;
    delete q;
}
```

It prints `hat 2` and then `top 3`. The two links are the whole list:

```mermaid
flowchart LR
    p([p]) --> hat["hat | 2 | next"]
    q([q]) --> top["top | 3 | nullptr"]
    hat -->|"p->next = q"| top
```

The `for` loop is the standard **traversal**. `cursor` starts at the first node, and `cursor = cursor->next` moves it forward one node. After the last node, `cursor` becomes `nullptr` and the loop stops. You can't write `cursor++`: that would move to the next address in memory, and the next node can be anywhere.

> [!warning] A new node's `next` is garbage
> `new node` doesn't set `next`, which is why the slides draw a `?` in that field before the nodes are connected. Following that pointer, or looping until `nullptr` over a list whose last node was never set, is undefined behavior. Give every new node's `next` a value (another node or `nullptr`) before anything walks the list.

---

## 3. Inserting a node

The slides list five basic operations: three insertions (at the head, after a given node, at the end) and two deletions (of the head node, of a non-head node). This section covers the insertions on the slides' running example, starting from the list `hat 2 → top 3`.

Every insertion follows the same three steps, numbered 1 to 3 in the slides' diagrams: create the new node, point it at its successor, then point its predecessor (or `head`) at it.

### Insertion at the head

The new node goes in front of the current first node, so the pointer that leads into it is `head` itself:

```cpp
elType el;
el.word = "if";
el.count = 4;
p = new node;       // 1. create the node
p->e = el;
p->next = head;     // 2. the new node points to the old first node
head = p;           // 3. head points to the new node
```

```mermaid
flowchart LR
    head([head]) -->|3| ifn["if 4"]
    p([p]) -->|1| ifn
    ifn -->|2| hat["hat 2"] --> top["top 3"] --> N(["nullptr"])
```

The same code works on an empty list. There `head` is `nullptr`, so step 2 sets the new node's `next` to `nullptr`, and step 3 makes it the only node.

### Insertion after a given node

`cursor` points to the node the new one should follow. In the slides, `cursor` is at `hat 2`, and `the 5` goes between `hat` and `top`:

```cpp
el.word = "the";
el.count = 5;
p = new node;              // 1. create the node
p->e = el;
p->next = cursor->next;    // 2. the new node points to cursor's successor (top)
cursor->next = p;          // 3. cursor's node points to the new node
```

```mermaid
flowchart LR
    head([head]) --> ifn["if 4"] --> hat["hat 2"]
    cursor([cursor]) --> hat
    p([p]) -->|1| the["the 5"]
    the -->|2| top["top 3"] --> N(["nullptr"])
    hat -->|3| the
    hat -.-> top
```

The dotted arrow is the old link from `hat` to `top`, which step 3 replaces.

Only two existing pointers change, `p->next` and `cursor->next`, whatever the list's length. That is the O(1) insert from the table in section 1, and it needs `cursor` to be at the predecessor already.

> [!tip] Link the new node first
> Step 2 only writes into the new node, which nothing else points to yet, so it can't break the list. Step 3 is the one that changes the list. Doing them in this order means the successor's address is already saved in the new node before `cursor->next` is overwritten.

```cpp
p->e = el;
cursor->next = p;          // steps 3 and 2 swapped
p->next = cursor->next;
```

> [!question]- What happens to the list `if → hat → top` if the last two lines are swapped, with `cursor` at `hat`?
> `cursor->next = p` overwrites the only pointer to `top`. Then `p->next = cursor->next` copies `p` into `p->next`, so the new node points to itself. A traversal goes `if → hat → the → the → ...` forever, and `top` is unreachable (leaked).

### Insertion at the end

The slides' version has `cursor` at the last node:

```cpp
p = new node;          // 1. create the node
p->e = el;
p->next = nullptr;     // 2. the new node is the new last node
cursor->next = p;      // 3. the old last node points to it
```

```mermaid
flowchart LR
    head([head]) --> ifn["if 4"] --> hat["hat 2"] --> the["the 5"] --> top["top 3"]
    cursor([cursor]) --> top
    p([p]) -->|1| andn["and 1"]
    andn -->|2| N(["nullptr"])
    top -->|3| andn
```

Getting `cursor` to the last node is a walk from the head: stop at the node whose `next` is `nullptr`.

```cpp
cursor = head;
while (cursor->next != nullptr)
    cursor = cursor->next;
```

That walk visits every node, so appending costs O(n). It also needs one special case: in an empty list there is no last node, `cursor->next` would dereference `nullptr`, and the new node must become `head` instead.

Many lists, including the ones in the practice sheet, keep a second pointer, **`tail`**, that always points to the last node. Appending then takes O(1) and handles the empty list in one place:

```cpp
p = new node;
p->e = el;
p->next = nullptr;
if (head == nullptr)   // empty list: the new node is also the first node
    head = p;
else
    tail->next = p;    // otherwise link it after the old last node
tail = p;
```

The price is bookkeeping. Every operation that can change the last node must also update `tail`: inserting into an empty list, appending, and deleting the last node.

### The three insertions in one program

This program builds the list `hat 2 → top 3`, runs the three insertions in the slides' order, and prints the list after each one:

```cpp
#include <iostream>
#include <string>
using namespace std;

struct elType {
    string word;
    int count;
};

struct node {
    elType e;
    node* next;
};

void print(node* head) {
    for (node* cursor = head; cursor != nullptr; cursor = cursor->next)
        cout << cursor->e.word << " " << cursor->e.count << " -> ";
    cout << "nullptr\n";
}

int main() {
    // The list from section 2: hat 2 -> top 3
    node* head = new node;
    head->e.word = "hat"; head->e.count = 2;
    head->next = new node;
    head->next->e.word = "top"; head->next->e.count = 3;
    head->next->next = nullptr;

    elType el;
    node* p;

    // Insertion at the head
    el.word = "if"; el.count = 4;
    p = new node;
    p->e = el;
    p->next = head;
    head = p;
    print(head);

    // Insertion after a given node (cursor at hat)
    node* cursor = head->next;
    el.word = "the"; el.count = 5;
    p = new node;
    p->e = el;
    p->next = cursor->next;
    cursor->next = p;
    print(head);

    // Insertion at the end: walk to the last node first
    cursor = head;
    while (cursor->next != nullptr)
        cursor = cursor->next;
    el.word = "and"; el.count = 1;
    p = new node;
    p->e = el;
    p->next = nullptr;
    cursor->next = p;
    print(head);

    while (head != nullptr) {   // free every node (section 4)
        node* old = head;
        head = head->next;
        delete old;
    }
}
```

| Step | Operation | List afterwards | Pointers that changed |
|---|---|---|---|
| 0 | Start | `hat 2 → top 3` | |
| 1 | Insert `if 4` at the head | `if 4 → hat 2 → top 3` | new `next` = hat, `head` = new |
| 2 | Insert `the 5` after `hat` | `if 4 → hat 2 → the 5 → top 3` | new `next` = top, `hat->next` = new |
| 3 | Insert `and 1` at the end | `if 4 → hat 2 → the 5 → top 3 → and 1` | new `next` = `nullptr`, `top->next` = new |

---

## 4. Deleting a node

Deleting is insertion in reverse: make the list skip the node, then free it with `delete` ([[Lecture 2 - Elementary Data Structures]]). Skipping changes one pointer, the one that leads into the node. The node's own `next` tells you where that pointer should go now.

### Deleting the head node

The pointer that leads into the first node is `head`:

```cpp
cursor = head;          // 1. remember the first node
head = head->next;      // 2. head skips it
delete cursor;          // 3. free it
```

```mermaid
flowchart LR
    cursor([cursor]) -->|1| ifn["if 4 (deleted)"]
    head([head]) -->|2| hat["hat 2"]
    ifn -.-> hat
    hat --> the["the 5"] --> top["top 3"]
```

Step 1 matters. Once `head` moves, the old first node has no other pointer to it, so without `cursor` you could never free it. If the list has one node, step 2 sets `head` to `nullptr` and the list is empty. On an empty list there is nothing to delete, and `head->next` would dereference `nullptr`, so check `head != nullptr` first.

> [!danger] Freeing before reading `next`
> ```cpp
> delete head;
> head = head->next;   // reads a node that was just freed
> ```
> After `delete head`, the node's memory no longer belongs to you, so reading its `next` is undefined behavior. It may seem to work and then fail later. Save the node in a second pointer, move `head`, and `delete` last.

### Deleting a non-head node

In a singly linked list, the pointer that leads into a middle node is the `next` field of the node **before** it. A node has no link back to its predecessor, so to unlink a node you need a pointer to that predecessor.

The slides' code has `cursor` at the predecessor (`hat`) and deletes the node after it (`the`). It needs `cursor->next != nullptr`, that is, a node after `cursor` to delete:

```cpp
node *q;
q = cursor->next;         // 1. q is the node to delete
cursor->next = q->next;   // 2. cursor's node skips q
delete q;                 // 3. free it
```

```mermaid
flowchart LR
    cursor([cursor]) --> hat["hat"]
    q([q]) -->|1| the["the (deleted)"]
    hat -->|2| top["top"]
    hat -.-> the -.-> top
```

The slide's caption says `cursor` points to the node being deleted and `prev` to its predecessor. Its code does something different, and the code is right: `cursor` is the predecessor, and `q` is the node being deleted.

### Finding the node and its predecessor

Usually you know the value to delete, not where it is. Walk from `head` with two pointers: `cursor` on the node you're checking and `prev` one step behind it. When `cursor` finds the node, `prev` is its predecessor, or `nullptr` if the node is the first one.

```cpp
#include <iostream>
#include <string>
using namespace std;

struct elType {
    string word;
    int count;
};

struct node {
    elType e;
    node* next;
};

node* makeNode(string word, int count, node* next) {
    node* p = new node;
    p->e.word = word;
    p->e.count = count;
    p->next = next;
    return p;
}

void print(node* head) {
    for (node* cursor = head; cursor != nullptr; cursor = cursor->next)
        cout << cursor->e.word << " ";
    cout << "\n";
}

// Deletes the first node holding word. Returns false if there is none.
// head is passed by reference (node*&) so deleting the first node can move the caller's head.
bool deleteWord(node*& head, const string& word) {
    node* prev = nullptr;
    node* cursor = head;
    while (cursor != nullptr && cursor->e.word != word) {
        prev = cursor;
        cursor = cursor->next;
    }
    if (cursor == nullptr)
        return false;               // not in the list
    if (prev == nullptr)
        head = cursor->next;        // deleting the head node
    else
        prev->next = cursor->next;  // deleting a non-head node
    delete cursor;
    return true;
}

int main() {
    node* head = makeNode("if", 4, makeNode("hat", 2,
                 makeNode("the", 5, makeNode("top", 3, nullptr))));
    print(head);                             // if hat the top

    deleteWord(head, "the");                 // middle node
    print(head);                             // if hat top
    deleteWord(head, "if");                  // head node
    print(head);                             // hat top
    cout << deleteWord(head, "cat") << "\n"; // 0: not found
    deleteWord(head, "top");                 // last node
    deleteWord(head, "hat");                 // only node
    cout << (head == nullptr) << "\n";       // 1: empty
}
```

The `node*&` parameter is the reference-to-pointer from [[Lecture 1 - Pointers]]: without it, `head = cursor->next` would only move the function's copy. The `const string&` parameter is a reference too, so the word isn't copied, and `const` promises the function won't change it. The loop condition tests `cursor != nullptr` first, so `cursor->e.word` is never read through `nullptr`.

| Call | Walk stops with | Branch | List afterwards |
|---|---|---|---|
| `deleteWord(head, "the")` | `prev` = hat, `cursor` = the | `prev->next = cursor->next` | `if → hat → top` |
| `deleteWord(head, "if")` | `prev` = `nullptr`, `cursor` = if | `head = cursor->next` | `hat → top` |
| `deleteWord(head, "cat")` | `cursor` = `nullptr` | return `false` | `hat → top` |
| `deleteWord(head, "top")` | `prev` = hat, `cursor` = top | `prev->next = nullptr` | `hat` |
| `deleteWord(head, "hat")` | `prev` = `nullptr`, `cursor` = hat | `head = nullptr` | empty |

With a `tail` pointer there is one more line: if the deleted node was the last one (`cursor == tail`), set `tail = prev`. When the only node goes, that sets `tail` to `nullptr` along with `head`.

```cpp
node* head = makeNode("a", 1, makeNode("b", 2, makeNode("c", 3, nullptr)));
deleteWord(head, "b");
deleteWord(head, "a");
print(head);
```

> [!question]- Trace it: what does `print(head)` show, and which branch ran in each call?
> `c`. The first call stops with `prev` = a and `cursor` = b, so `a->next` becomes `c`. The second stops with `prev` = `nullptr` at `a`, so `head` moves to `c`.

---

## 5. Circular and doubly linked lists

The simple list has two limits: the cursor can only move forward, and the last node leads nowhere. The slides show three variations that change the links.

### Circular linked list

In a **circular list**, the last node's `next` points back to the first node instead of `nullptr`: `tail->next == head`. From any node you can reach every other node by moving forward, and from `tail` the first node is one step away.

```mermaid
flowchart LR
    head([head]) --> A["A"] --> B["B"] --> C["C"] --> D["D"]
    tail([tail]) --> D
    D -->|"tail->next == head"| A
```

There is no `nullptr` to stop at, so a traversal stops when it gets back to where it started. A `do`-`while` loop visits the first node before testing:

```cpp
if (head != nullptr) {
    node* cursor = head;
    do {
        cout << cursor->e.word << " ";
        cursor = cursor->next;
    } while (cursor != head);
}
```

In a circular list with a single node, that node's `next` points to itself.

> [!danger] `while (cursor != nullptr)` never stops on a circular list
> The loop from section 2 waits for a `nullptr` that a circular list doesn't have, so it goes around forever. Stop when `cursor` returns to `head`, and check for an empty list before the first step.

### Doubly linked list

A **doubly linked list** gives each node two links: `next` to the following node and `back` to the previous one. The cursor can then move both ways:

```cpp
cursor = cursor->next;   // advance
cursor = cursor->back;   // move back
```

```mermaid
flowchart LR
    A["A"] -->|next| B["B"] -->|next| C["C"]
    C -->|back| B -->|back| A
```

The second link costs one pointer per node, and every insert or delete has to fix twice as many links. In return, a node knows its predecessor, so you can delete a node given only a pointer to it, and you can traverse in reverse. The practice sheet calls the backward link `prev`; it is the same field as the slides' `back`.

The slides don't show the doubly linked insert and delete. To insert `X` between neighbors `A` and `B`, set the new node's two links first, then the two links that lead into it:

```cpp
X->back = A;
X->next = B;
A->next = X;
B->back = X;
```

To delete a node `N`, make each neighbor skip it, then free it:

```cpp
N->back->next = N->next;
N->next->back = N->back;
delete N;
```

Read `N->back->next` left to right: `N->back` is the node before `N`, and `->next` is that node's forward link, which now skips to `N->next`. The second line does the same for the node after `N` and its `back` link.

In a non-circular doubly linked list, the first node's `back` and the last node's `next` are `nullptr`, so deleting at either end needs a check (and an update of `head` or `tail`) instead of one of those lines.

### Circular doubly linked list and 2-D list

A **circular doubly linked list** combines both: the last node's `next` is the first node, and the first node's `back` is the last node.

```mermaid
flowchart LR
    head([head]) --> A["A"]
    A -->|next| B["B"] -->|next| C["C"]
    C -->|back| B -->|back| A
    C -->|"next (wraps around)"| A
    A -->|"back (wraps around)"| C
```

Every node has two real neighbors, so the four-line insert above works at every position with no `nullptr` checks.

Deleting has two cases to handle first. In a ring with one node, that node is its own neighbor (`node->next == node`), so the list becomes empty: set `head = nullptr`, then delete the node. In a ring with at least two nodes, the two-line unlink works at every position, but if you delete the node `head` points to, move `head` to another node first.

```cpp
if (node->next == node) {          // the only node in the ring
    head = nullptr;
    delete node;
} else {                           // at least two nodes
    if (node == head)
        head = node->next;         // move head off the node first
    node->back->next = node->next;
    node->next->back = node->back;
    delete node;
}
```

The slides end the variations with a **2-D list**, where each node has four links (left, right, up and down). It can represent a grid, such as a table where most cells are empty, by linking only the cells that hold data. The slides show only the picture.

```mermaid
flowchart LR
    X["2-D node"] -->|left| L["node to the left"]
    X -->|right| R["node to the right"]
    X -->|up| U["node above"]
    X -->|down| D["node below"]
```

Here is a circular doubly linked list of characters, built and changed with the code above:

```cpp
#include <iostream>
using namespace std;

struct dnode {
    char e;
    dnode* back;
    dnode* next;
};

void printBothWays(dnode* head) {
    if (head == nullptr) return;    // empty list: nothing to print
    dnode* cursor = head;
    do { cout << cursor->e << " "; cursor = cursor->next; } while (cursor != head);
    cout << "| ";
    cursor = head->back;    // the last node
    do { cout << cursor->e << " "; cursor = cursor->back; } while (cursor != head->back);
    cout << "\n";
}

int main() {
    dnode* a = new dnode{'A', nullptr, nullptr};
    dnode* b = new dnode{'B', nullptr, nullptr};
    dnode* c = new dnode{'C', nullptr, nullptr};
    a->next = b; b->next = c; c->next = a;    // forward ring
    a->back = c; b->back = a; c->back = b;    // backward ring
    dnode* head = a;
    printBothWays(head);                      // A B C | C B A

    dnode* x = new dnode{'X', nullptr, nullptr};
    x->back = c; x->next = a;                 // insert X between C and A
    c->next = x; a->back = x;
    printBothWays(head);                      // A B C X | X C B A

    b->back->next = b->next;                  // delete B
    b->next->back = b->back;
    delete b;
    printBothWays(head);                      // A C X | X C A

    delete a; delete c; delete x;
}
```

> [!question]- In a circular doubly linked list `P ⇄ Q ⇄ R ⇄ S` (with `S` linked back to `P`), which two assignments unlink `R`, and what is the forward traversal from `P` afterwards?
> `Q->next = S` and `S->back = Q` (that is, `R->back->next = R->next` and `R->next->back = R->back`). Forward from `P`: `P → Q → S → P`.

---

## 6. The ordered List ADT

The slides now package the linked list as a class, `List`, whose objects are linked lists of dynamically allocated nodes. Two things change from the word list in sections 2 to 4:

- Each node has a **`key`** field and a **`data`** field. Searching is by content: you look for a node by its key.
- The list is **ordered** on the key, in ascending order. `orderInsert` puts each new node in its place, so it keeps an already sorted list sorted. The positional insertions (`insertFirst`, `insertAfter`, `insertBefore`, `insertEnd`) don't look at keys, so if you want the list to stay sorted, use `orderInsert` or choose a position that keeps the order yourself.

### Data members

A node has a `key` of type `keyType`, a `data` field of type `dataType`, and a `next` link. The list object itself keeps three pointers:

- `head`, a pointer to the first node;
- `cursor`, a pointer to the **current node**;
- `prev`, a pointer to the node **before** the current node.

```mermaid
flowchart LR
    head([head]) --> F["first"] --> P2["node"] --> C["current"] --> L["last"] --> N(["nullptr"])
    prev([prev]) --> P2
    cursor([cursor]) --> C
```

`prev` is there because of section 4. In a singly linked list, inserting before the current node or deleting it changes the `next` field of the node before it. If the list always keeps `prev` one step behind `cursor`, those operations don't need a fresh walk from `head`.

The **current position** is the node `cursor` points to. When `cursor` is `nullptr`, the slides say the current position is **empty**: there is no current node, for example in an empty list or after a search that finds nothing.

### Notation

The slides use these names in the operation descriptions and the code:

| Notation | Meaning |
|---|---|
| `head` | The head pointer |
| `cursor` | Pointer to the current node |
| `prev` | Pointer to the predecessor node |
| `pnew` | Pointer to a new node |
| `d` | An item of the same type as a node's data |
| `k` | An item of the same type as a node's key |
| `b` | A boolean value |
| `L` | The length of the list |

An arrow such as `listIsEmpty → b` means the operation returns `b`.

### Operations

| Operation | What it does | Current position afterwards |
|---|---|---|
| construct | Creates an empty list | Empty |
| `listIsEmpty → b` | True if the list has no nodes | Unchanged |
| `curIsEmpty → b` | True if the current position is empty | Unchanged |
| `toFirst` | Makes the first node current | First node, or empty if the list is empty |
| `atFirst → b` | True if the current node is the first node, or if the list and the current position are both empty | Unchanged |
| `advance` | Moves to the next node; assumes the current position is nonempty | Next node (empty after the last node) |
| `toEnd` | Makes the last node current | Last node, or empty if the list is empty |
| `atEnd → b` | True if the current node is the last node, or if the list and the current position are both empty | Unchanged |
| `listSize → L` | Returns the number of nodes | Unchanged |
| `updateData(d)` | Replaces the current node's data with `d`; assumes the current position is nonempty | Unchanged |
| `retrieveData → d` | Gives back the current node's data; assumes the current position is nonempty | Unchanged |
| `insertFirst(k, d)` | Inserts a node at the head | The new node |
| `insertAfter(k, d)` | Inserts a node after the current node. If the current position is empty (always the case in an empty list), it inserts at the head like `insertFirst` | **Unchanged**; the new node if it inserted at the head |
| `insertBefore(k, d)` | Inserts a node before the current node | The new node |
| `insertEnd(k, d)` | Inserts a node at the end | The new node |
| `deleteNode` | Deletes the current node; assumes the current position is nonempty | The next node, or empty if the deleted node was last |
| `deleteFirst` | Deletes the first node; does nothing on an empty list | The new first node, or empty if it was the only node |
| `deleteEnd` | Deletes the last node | Empty |
| `makeListEmpty` | Deletes every node | Empty |
| `search(k) → b` | Looks for the node whose key is `k` | That node and returns true, or empty and returns false |
| `orderInsert(k, d)` | Inserts a node before the first larger key, so an already sorted list stays in ascending order | The new node |
| `traverse` | Prints every node's key and data | Unchanged |

The list is a class template, so one definition works for any key and data types, such as `List<int, string>` or `List<string, double>` ([[Lecture 1 - Pointers]] covers class templates).

> [!warning] Where the current position goes depends on the spec
> The slides' `insertAfter` leaves the current position where it was, and their `deleteFirst` moves it to the new first node. Practice sheet Q14 uses a list with a `tail` pointer and states different rules: insertion makes the new node current, and `deleteHead` clears the current position only if it pointed at the deleted node. Neither is wrong; they are two specs. Use the rules a question states, and the slides' table when it states none.

---

## 7. The List class in C++

### The declaration

The declaration goes in a header file, `List.h`, wrapped in an include guard (`#ifndef LIST_H` ... `#endif`) so that including it twice in one file doesn't define the class twice.

```cpp
// File: List.h
// Definition of Simple Linked List Template Class
#ifndef LIST_H
#define LIST_H

template <class keyType, class dataType>
class List
{
public:
    List();                 // create an empty list
    ~List();                // class destructor
    List(const List &) = delete;               // ours: no copying
    List & operator=(const List &) = delete;   // ours: no assignment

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
    class node              // hidden from the user
    {
    public:
        keyType key;
        dataType data;
        node *next;         // pointer to next node
    };

    typedef node * NodePointer;

    NodePointer head, cursor, prev;
};

#include "List.cpp"         // the member definitions (see below)
#endif // LIST_H
```

A few points about this declaration:

- **`template <class keyType, class dataType>`** means the same as `template <typename keyType, typename dataType>`, the form [[Lecture 1 - Pointers]] uses. The word `class` here doesn't restrict the types to classes: `List<int, string>` works, with `int` as the key type.
- **`const keyType &` and `const dataType &` parameters** pass the caller's key and data by reference, so a large value such as a `string` isn't copied just to call the function, and `const` promises the function won't change it.
- **The two `= delete` lines are ours.** Without them, the compiler writes a copy constructor and a copy assignment that copy each member, so the copy gets the same `head`, `cursor` and `prev` addresses and shares the original's nodes. When one object is destroyed, its destructor deletes those nodes, the other object is left pointing to freed memory, and its destructor deletes the same nodes a second time. `= delete` turns `List b = a;` or `b = a;` into a compile error instead.
- **`node` is a class inside the private part of `List`.** Code outside the class can't name `List<...>::node`, so a user can't create or relink nodes behind the list's back. Its members are `public` so that `List`'s own functions can reach `key`, `data` and `next` directly.
- **`typedef node * NodePointer;`** gives `node*` a second name. `NodePointer head, cursor, prev;` then declares three pointers. Writing `node *head, *cursor, *prev;` means the same thing.
- **`retrieveData(dataType &)` returns the data through its parameter.** The caller passes a variable, and the function copies the current node's data into it.
- **`#include "List.cpp"` at the end of the header.** The compiler needs a template's full code wherever the template is used, to generate `List<int, string>` and so on. Including the `.cpp` from the header puts the member definitions into every file that includes `List.h`, so you don't compile `List.cpp` on its own. The slides place this line after `#endif`; here it is inside the guard, so a second `#include "List.h"` doesn't define every member function twice.

### The slides' member functions

Each member function defined outside the class starts with the same template line and names the class as `List<keyType, dataType>::`. The constructor sets all three pointers to `nullptr`, and the destructor deletes every node, so a `List` object frees its nodes when it goes out of scope.

```cpp
// File: List.cpp
#include <iostream>

// Class constructor
template <class keyType, class dataType>
List<keyType, dataType>::List()
{
    head = nullptr; cursor = nullptr; prev = nullptr;
}

// Class destructor
template <class keyType, class dataType>
List<keyType, dataType>::~List()
{
    makeListEmpty();
}

// return true if list is empty
template <class keyType, class dataType>
bool List<keyType, dataType>::listIsEmpty() const
{
    return (head == nullptr);
}
```

`toFirst` puts the cursor on the first node. The first node has no predecessor, so `prev` becomes `nullptr`. In an empty list, `head` is `nullptr`, so the current position stays empty.

```cpp
template <class keyType, class dataType>
void List<keyType, dataType>::toFirst()
{
    cursor = head; prev = nullptr;
}
```

`advance` moves both pointers forward one node, `prev` first, so `prev` stays one step behind `cursor`. It reads `cursor->next`, which is why it assumes the current position is nonempty.

```cpp
template <class keyType, class dataType>
void List<keyType, dataType>::advance()
{
    prev = cursor;
    cursor = cursor->next;
}
```

`toEnd` starts at the first node and advances until the current node's `next` is `nullptr`. The `listIsEmpty()` check keeps it from reading `cursor->next` when `cursor` is `nullptr`.

```cpp
template <class keyType, class dataType>
void List<keyType, dataType>::toEnd()
{
    toFirst();
    if (!listIsEmpty())
        while (cursor->next != nullptr)
            advance();
}
```

On the list `10 → 20 → 30`:

| Step | `prev` | `cursor` | `cursor->next != nullptr`? |
|---|---|---|---|
| `toFirst()` | `nullptr` | 10 | yes |
| `advance()` | 10 | 20 | yes |
| `advance()` | 20 | 30 | no, stop |

`listSize` counts with its own pointer `q`, so it doesn't move the current position, and it can be `const`:

```cpp
template <class keyType, class dataType>
int List<keyType, dataType>::listSize() const
{
    NodePointer q; int count;
    q = head; count = 0;
    while (q != nullptr)
    {
        count++; q = q->next;
    }
    return count;
}
```

`insertFirst` is the insertion at the head from section 3, with `key` and `data` in place of `e`. The new node becomes current, and since it is first, `prev` is `nullptr`.

The slides write `pnew = new node;` and then assign `pnew->key`, `pnew->data` and `pnew->next` one by one. Here `new node{k, d, head}` builds the node in one step, filling `key`, `data` and `next` in the order the class declares them. The difference shows when copying `k` or `d` fails, for example when a `string` can't get memory: the one-step form frees the half-built node itself, while the slides' form leaves a node that nothing points to.

```cpp
template <class keyType, class dataType>
void List<keyType, dataType>::insertFirst(const keyType &k, const dataType &d)
{
    NodePointer pnew = new node{k, d, head};   // key, data, next
    head = pnew;
    cursor = head;
    prev = nullptr;
}
```

> [!danger] `advance()` with an empty current position
> `advance` reads `cursor->next` without checking. If `cursor` is `nullptr` (an empty list, after `deleteEnd`, or after a failed `search`), that dereferences `nullptr` and the program usually crashes. Check `curIsEmpty()` before calling `advance()`, as `toEnd` does with `listIsEmpty()`.

### The rest of the operations

The slides declare the remaining operations without code. These bodies are ours. They follow the slides' table in section 6, and they keep one rule that makes `insertBefore` and `orderInsert` simple: **`prev` is always the node before the current position**. When the current position is empty because `cursor` walked off the end, `prev` is the last node; in an empty list, `prev` is `nullptr`.

```cpp
template <class keyType, class dataType>
bool List<keyType, dataType>::curIsEmpty() const
{
    return cursor == nullptr;
}

template <class keyType, class dataType>
bool List<keyType, dataType>::atFirst() const
{
    return cursor == head;      // also true when both are nullptr
}

template <class keyType, class dataType>
bool List<keyType, dataType>::atEnd() const
{
    if (listIsEmpty())
        return true;            // list and current position both empty
    return cursor != nullptr && cursor->next == nullptr;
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
```

`insertAfter` is the insertion after a given node from section 3, with `cursor` as the given node. Per the slides it doesn't move `cursor`. When the current position is empty there is no node to insert after, and `cursor->next` would dereference `nullptr`, so it inserts at the head with `insertFirst` instead.

`insertBefore` uses `prev`. Before the first node (`prev` is `nullptr`) it is an `insertFirst`. Otherwise the new node goes between `prev` and `cursor` and becomes current. If `cursor` has walked off the end, `cursor` is `nullptr` and `prev` is the last node, so the same lines append.

`insertEnd` creates a node whose `next` is `nullptr`. In an empty list it becomes `head`; otherwise `toEnd` puts `cursor` on the old last node, which then links to it. Either way the new node becomes current.

```cpp
template <class keyType, class dataType>
void List<keyType, dataType>::insertAfter(const keyType &k, const dataType &d)
{
    if (cursor == nullptr)      // no current node (always so in an empty list)
    {
        insertFirst(k, d);
        return;
    }
    NodePointer pnew = new node{k, d, cursor->next};
    cursor->next = pnew;
}

template <class keyType, class dataType>
void List<keyType, dataType>::insertBefore(const keyType &k, const dataType &d)
{
    if (prev == nullptr)        // no node before the current position
    {
        insertFirst(k, d);
        return;
    }
    NodePointer pnew = new node{k, d, cursor};
    prev->next = pnew;
    cursor = pnew;              // prev is still the node before it
}

template <class keyType, class dataType>
void List<keyType, dataType>::insertEnd(const keyType &k, const dataType &d)
{
    NodePointer pnew = new node{k, d, nullptr};
    if (listIsEmpty())
    {
        head = pnew;
        prev = nullptr;
    }
    else
    {
        toEnd();                // cursor at the old last node
        cursor->next = pnew;
        prev = cursor;
    }
    cursor = pnew;
}
```

The deletions are the ones from section 4.

`deleteNode` relinks either `head` or `prev->next` around the current node, then moves `cursor` to the next node. `prev` stays put because it is still the node before the new current position. It assumes the current position is nonempty.

`deleteFirst` returns at once on an empty list, where there is no `head->next` to read. Otherwise it removes the first node and makes the new first node current.

`deleteEnd` uses `toEnd` to reach the last node and its predecessor, unlinks the last node and leaves the current position empty. `makeListEmpty` calls `deleteFirst` until no nodes remain, and the destructor relies on it.

```cpp
template <class keyType, class dataType>
void List<keyType, dataType>::deleteNode()
{
    NodePointer q = cursor;
    if (prev == nullptr)
        head = cursor->next;    // deleting the first node
    else
        prev->next = cursor->next;
    cursor = cursor->next;      // nullptr if q was the last node
    delete q;
}

template <class keyType, class dataType>
void List<keyType, dataType>::deleteFirst()
{
    if (head == nullptr)        // empty list: nothing to delete
        return;
    NodePointer q = head;
    head = head->next;
    delete q;
    cursor = head;              // empty if q was the only node
    prev = nullptr;
}

template <class keyType, class dataType>
void List<keyType, dataType>::deleteEnd()
{
    toEnd();                    // assumes the list is nonempty
    if (prev == nullptr)
        head = nullptr;         // it was the only node
    else
        prev->next = nullptr;   // prev becomes the last node
    delete cursor;
    cursor = nullptr;
}

template <class keyType, class dataType>
void List<keyType, dataType>::makeListEmpty()
{
    while (!listIsEmpty())
        deleteFirst();
}
```

`search` walks with `toFirst` and `advance` until it finds the key or runs off the end. On a miss, `cursor` ends at `nullptr` (empty current position), as the slides require. It checks every node; if you know the list is sorted in ascending order, it could stop at the first larger key, though it would then have to clear `cursor` itself.

`orderInsert` walks past every key that is less than **or equal to** `k`, then inserts before the first larger key. Using `<=` puts a new key after any equal keys already in the list, so equal keys keep the order they arrived in. That is the rule practice sheet Q13 asks for; with `<` the new node would go before them.

```cpp
template <class keyType, class dataType>
bool List<keyType, dataType>::search(const keyType &k)
{
    toFirst();
    while (cursor != nullptr)
    {
        if (cursor->key == k)
            return true;
        advance();
    }
    return false;
}

template <class keyType, class dataType>
void List<keyType, dataType>::orderInsert(const keyType &k, const dataType &d)
{
    toFirst();
    while (cursor != nullptr && cursor->key <= k)
        advance();
    insertBefore(k, d);         // between prev and cursor
}

template <class keyType, class dataType>
void List<keyType, dataType>::traverse()
{
    NodePointer q = head;
    while (q != nullptr)
    {
        std::cout << q->key << " " << q->data << "\n";
        q = q->next;
    }
}
```

With the declaration in `List.h` and every definition above in `List.cpp`, a program includes only the header:

```cpp
#include <iostream>
#include <string>
#include "List.h"
using namespace std;

int main()
{
    List<int, string> words;            // key: an id, data: a word
    words.orderInsert(30, "top");
    words.orderInsert(10, "if");
    words.orderInsert(20, "hat");
    words.traverse();                   // 10 if, 20 hat, 30 top

    if (words.search(20))               // cursor at 20
        words.updateData("cap");
    words.insertAfter(25, "the");       // cursor stays at 20
    words.deleteFirst();                // removes 10; cursor at 20
    words.traverse();                   // 20 cap, 25 the, 30 top

    words.toEnd();
    string d;
    words.retrieveData(d);
    cout << d << " " << words.listSize() << "\n";   // top 3
}                                       // the destructor frees the 3 nodes
```

> [!question]- Starting from an empty `List<int, char>`, you call `insertEnd(5, 'a')`, `insertFirst(3, 'b')`, `insertAfter(4, 'c')` and `deleteEnd()`. What are the keys, and where is the current position?
> `insertEnd` gives `5` (current 5). `insertFirst` gives `3 → 5` (current 3). `insertAfter` gives `3 → 4 → 5` and leaves current at 3. `deleteEnd` gives `3 → 4` and leaves the current position empty.

---

## Cheat sheet

- **Node**: `struct node { elType e; node* next; };`. `head` points to the first node; the last node's `next` is `nullptr`; `new node` leaves `next` unset until you assign it.
- **Traverse**: `for (node* cursor = head; cursor != nullptr; cursor = cursor->next)`. Never `cursor++`.
- **Insert at head**: `p->next = head; head = p;`. Works on an empty list.
- **Insert after `cursor`**: `p->next = cursor->next; cursor->next = p;`. Link the new node first; the swapped order makes it point to itself and loses the rest.
- **Insert at end**: walk to the node whose `next` is `nullptr` (O(n)), or keep a `tail` (O(1)): `p->next = nullptr; if (!head) head = p; else tail->next = p; tail = p;`.
- **Delete head**: `cursor = head; head = head->next; delete cursor;`. Check for an empty list; never read `next` after `delete`.
- **Delete after `cursor`**: `q = cursor->next; cursor->next = q->next; delete q;`. A singly linked delete needs the predecessor: walk with `prev` one step behind `cursor`, and if `prev` is `nullptr` the node is the head. With a tail, `if (cursor == tail) tail = prev;`.
- **Circular**: `tail->next == head`; traverse with `do { ... } while (cursor != head);`. A `nullptr` test loops forever.
- **Doubly** (`back`/`next`, the sheet's `prev`/`next`): insert `X` between `A` and `B` with `X->back = A; X->next = B; A->next = X; B->back = X;`. Unlink `N` with `N->back->next = N->next; N->next->back = N->back;`.
- **List class**: keys and data; `orderInsert` keeps an already sorted list in ascending key order, while `insertFirst`, `insertAfter`, `insertBefore` and `insertEnd` ignore keys. `head`, `cursor` (current node) and `prev` (its predecessor). `toFirst` sets `cursor = head, prev = nullptr`; `advance` sets `prev = cursor, cursor = cursor->next` and assumes a nonempty current position.
- **Current position after each operation**: inserts make the new node current except `insertAfter` (unchanged; with an empty current position it inserts at the head instead); `deleteNode` and `deleteFirst` move to the next node; `deleteEnd` and a failed `search` leave it empty.
- **Templates**: `List.h` includes `List.cpp` because a template's code must be visible where it's used. The destructor calls `makeListEmpty()` to free every node, and the copy operations are deleted so two `List` objects never share nodes. `deleteFirst` on an empty list does nothing.

| Operation (singly linked) | Cost |
|---|---|
| Insert or delete at the head | O(1) |
| Insert after a node you point to | O(1) |
| Append without `tail` / with `tail` | O(n) / O(1) |
| Delete a node by value, search, `listSize`, `toEnd` | O(n) |

---
tags: [cs505, cpp, linked-list, problem-solving]
course: "CS505"
lecture: 3
date: 2026-12-10
---
# Lecture 3: Problem solving

## The node used below

The singly linked solutions under **Problems** use the lecture's word-count `node` from [[Lecture 3 - Linked List]]. In the LeetCode examples, you read `e.count` as the node's value.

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

The doubly linked solution uses the note's `dnode` with a `back` link, and the ordered-list solution uses the public operations of `List<keyType, dataType>` from the note. The practice sheet solutions use the node types given in their questions.

## Practice sheet

### Q11: Insert and delete nodes in a list with head and tail

> "Start with head → A(4) → B(8) → C(12) → nullptr and tail pointing to C. Insert D(6) after A, delete B, insert E(2) at the head, then append F(14). Draw the list after each operation and identify the links and list pointers that change."

Each operation is one of the basic operations from [[Lecture 3 - Linked List]]: insertion after a given node, deletion of a non-head node, insertion at the head, and appending with a `tail`. In every insertion the new node's `next` is set first, then the pointer that should lead into it.

| Step | Operation | Assignments | List afterwards | `head` | `tail` |
|---|---|---|---|---|---|
| 0 | Start | | A(4) → B(8) → C(12) → nullptr | A | C |
| 1 | Insert D after A | `D->next = B`, then `A->next = D` | A → D → B → C | A | C |
| 2 | Delete B (its predecessor is now D) | `D->next = C`, then `delete B` | A → D → C | A | C |
| 3 | Insert E at the head | `E->next = A`, then `head = E` | E → A → D → C | **E** | C |
| 4 | Append F | `F->next = nullptr`, `C->next = F`, then `tail = F` | E → A → D → C → F | E | **F** |

Step 2 is the one to watch: after step 1, B's predecessor is D, not A, so the link that changes is `D->next`. `head` changes only in step 3 and `tail` only in step 4. The final list is **E → A → D → C → F**.

### Q12: Delete the first node with a given key

> "Using a singly linked list with head and tail, write `bool removeFirst(int key)`. Delete the first matching node, return whether a deletion occurred, and handle removal from the head, tail, or a one-node list. Trace two calls with key 7 on 7 → 3 → 7, then a call with key 3."

Walk with `node` and `prev` one step behind it, as in section 4 of [[Lecture 3 - Linked List]]. When the walk stops on a match, `prev` tells you which link to change: `head` if the match is the first node, otherwise `prev->next`. If the match was the last node, `tail` moves back to `prev`; for a one-node list both `head` and `tail` become `nullptr`.

```cpp
#include <iostream>
using namespace std;

struct Node {
    int key;
    Node* next;
};

Node* head = nullptr;
Node* tail = nullptr;

void append(int key) {
    Node* node = new Node{key, nullptr};
    if (head == nullptr) head = node;
    else tail->next = node;
    tail = node;
}

bool removeFirst(int key) {
    Node* prev = nullptr;
    Node* node = head;
    while (node != nullptr && node->key != key) {
        prev = node;
        node = node->next;
    }
    if (node == nullptr) return false;       // no match: nothing changes
    if (prev != nullptr) prev->next = node->next;
    else head = node->next;                  // the match is the first node
    if (node == tail) tail = prev;           // the match is the last node
    delete node;
    return true;
}

void print() {
    if (head == nullptr) { cout << "empty, head and tail are nullptr\n"; return; }
    for (Node* node = head; node != nullptr; node = node->next)
        cout << node->key << " ";
    cout << "(tail " << tail->key << ")\n";
}

int main() {
    append(7); append(3); append(7);
    cout << removeFirst(7) << ": "; print();   // 1: 3 7 (tail 7)
    cout << removeFirst(7) << ": "; print();   // 1: 3 (tail 3)
    cout << removeFirst(3) << ": "; print();   // 1: empty
    while (head != nullptr) removeFirst(head->key);
}
```

Call the first 7 `7a` and the second `7b`.

| Call | Walk stops at | `prev` | Links changed | List afterwards | `head` | `tail` | Returns |
|---|---|---|---|---|---|---|---|
| `removeFirst(7)` | 7a | `nullptr` | `head = 3` | 3 → 7b | 3 | 7b | `true` |
| `removeFirst(7)` | 7b | 3 | `3.next = nullptr`, `tail = 3` | 3 | 3 | 3 | `true` |
| `removeFirst(3)` | 3 | `nullptr` | `head = nullptr`, `tail = nullptr` | empty | `nullptr` | `nullptr` | `true` |

The three calls return `true` and leave **3 → 7**, then **3**, then an **empty list with both pointers null**. A call on a key that isn't there stops with `node == nullptr` and returns `false` without touching the list.

### Q13: Ordered insertion that keeps duplicates stable

> "Write `void orderedInsert(int key)` for a singly linked list sorted in ascending order and tracked by head and tail. Insert a new node after any existing nodes with the same key. Starting with 4 → 9a → 9b → 15, trace inserts of 2, 9c, and 20. The letters identify distinct nodes with key 9."

Walk until the first node whose key is **greater** than `key`, keeping `prev` one step behind. The test `next->key <= key` walks past equal keys too, so a new 9 lands after the 9s already there. The new node goes between `prev` and `next`: if `prev` is `nullptr` it becomes the head, and if `next` is `nullptr` it is the new tail. The same idea is `orderInsert` in section 7 of [[Lecture 3 - Linked List]].

```cpp
#include <iostream>
using namespace std;

struct Node {
    int key;
    Node* next;
};

Node* head = nullptr;
Node* tail = nullptr;

void orderedInsert(int key) {
    Node* prev = nullptr;
    Node* next = head;
    while (next != nullptr && next->key <= key) {   // <= walks past equal keys
        prev = next;
        next = next->next;
    }
    Node* node = new Node{key, next};
    if (prev != nullptr) prev->next = node;
    else head = node;                    // smallest key so far: new head
    if (next == nullptr) tail = node;    // largest key so far: new tail
}

void print() {
    if (head == nullptr) { cout << "empty\n"; return; }
    for (Node* node = head; node != nullptr; node = node->next)
        cout << node->key << " ";
    cout << "(head " << head->key << ", tail " << tail->key << ")\n";
}

int main() {
    for (int key : {4, 9, 9, 15}) orderedInsert(key);   // 4 9a 9b 15
    orderedInsert(2);  print();    // 2 4 9 9 15 (head 2, tail 15)
    orderedInsert(9);  print();    // 2 4 9 9 9 15 (head 2, tail 15)
    orderedInsert(20); print();    // 2 4 9 9 9 15 20 (head 2, tail 20)
    while (head != nullptr) {
        Node* old = head;
        head = head->next;
        delete old;
    }
}
```

| Insert | Walk passes | Stops with `prev`, `next` | Links changed | List afterwards |
|---|---|---|---|---|
| 2 | nothing (4 > 2) | `nullptr`, 4 | `2.next = 4`, `head = 2` | 2 → 4 → 9a → 9b → 15 |
| 9c | 2, 4, 9a, 9b | 9b, 15 | `9c.next = 15`, `9b.next = 9c` | 2 → 4 → 9a → 9b → 9c → 15 |
| 20 | 2, 4, 9a, 9b, 9c, 15 | 15, `nullptr` | `20.next = nullptr`, `15.next = 20`, `tail = 20` | 2 → 4 → 9a → 9b → 9c → 15 → 20 |

The lists are **2 → 4 → 9a → 9b → 15**, then **2 → 4 → 9a → 9b → 9c → 15**, then **2 → 4 → 9a → 9b → 9c → 15 → 20**. With `<` instead of `<=`, the walk would stop at 9a and 9c would go before both older 9s.

### Q14: Follow the current pointer

> "A list tracks head, tail, and current. Initially it contains 10 → 20 → 30, with current at 20. Trace insertAfter(25), advance(), deleteEnd(), toEnd(), and deleteHead(). Insertion moves current to the new node, advance() moves it one node forward, deleteEnd() clears it, toEnd() selects the tail, and deleteHead() clears it only if it selected the deleted node. Show the list and all three pointers after each call."

The question states its own rules for the current pointer, and they differ from the slides' `List` class (its `insertAfter` leaves the current position alone): see the warning at the end of section 6 of [[Lecture 3 - Linked List]]. Use the question's rules.

| Call | What happens | List afterwards | `head` | `tail` | `current` |
|---|---|---|---|---|---|
| Start | | 10 → 20 → 30 | 10 | 30 | 20 |
| `insertAfter(25)` | 25 goes after 20; insertion makes it current | 10 → 20 → 25 → 30 | 10 | 30 | 25 |
| `advance()` | One node forward | 10 → 20 → 25 → 30 | 10 | 30 | 30 |
| `deleteEnd()` | 30 is removed, 25 becomes the tail, current is cleared | 10 → 20 → 25 | 10 | 25 | `nullptr` |
| `toEnd()` | Current selects the tail | 10 → 20 → 25 | 10 | 25 | 25 |
| `deleteHead()` | 10 is removed; current was 25, not 10, so it stays | 20 → 25 | 20 | 25 | 25 |

The final state is **20 → 25 with head 20, tail 25 and current 25**. In `deleteEnd`, the tail moves back to 25 because 25 is the node before the deleted 30. In `deleteHead`, the current node survives, so it isn't cleared.

### Q15: Update links in a circular doubly linked list

> "A circular doubly linked list contains A, B, C, and D in that order, with head pointing to A. Delete A, set head to B, and insert X between D and B while keeping head at B. List the next and prev assignments for each operation, then show one full traversal from head in each direction."

In a circular doubly linked list every node has a real `next` and `prev`, so A's neighbors are D (before) and B (after). The sheet's `prev` is the slides' `back` (section 5 of [[Lecture 3 - Linked List]]).

**Delete A.** Make A's neighbors skip it, move `head`, then free A:

```cpp
D->next = B;    // A->prev->next = A->next
B->prev = D;    // A->next->prev = A->prev
head = B;
delete A;
```

The list is now B ⇄ C ⇄ D, with D's `next` back at B.

**Insert X between D and B.** Set X's own links first, then the two links that lead into it:

```cpp
X->prev = D;
X->next = B;
D->next = X;
B->prev = X;
```

| Node | `prev` | `next` |
|---|---|---|
| B | X | C |
| C | B | D |
| D | C | X |
| X | D | B |

Following `next` from `head`: **B → C → D → X → B**. Following `prev` from `head`: **B → X → D → C → B**. Each traversal stops when it gets back to B.

---

## Problem patterns

The bounds count node visits and pointer updates for fixed-size data. Extra space excludes printed output and nodes you are asked to create. For two lists, `m` and `n` are their lengths.

| Problem | Core idea | Time / extra space |
|---|---|---|
| Build and traverse a word list | Set the last link to `nullptr` | O(n) traversal / O(1) |
| Insert at the head, after a node, or at the end | Save the successor in the new node before linking it in | O(1) given the predecessor or `tail`, O(n) if you walk to the end / O(1) |
| Delete at the head or after a given node | Redirect the link into the node before freeing it | O(1) given the position, O(n) to find a word / O(1) |
| Traverse a circular list | Stop when the cursor returns to the first node | O(n) / O(1) |
| Use the ordered List cursor | Track where each operation leaves the current position | O(1) for head or cursor operations, O(n) per search, ordered insert, end scan, count, or traversal / O(1) |
| Find the middle node | Take one step with one pointer and two with the other | O(n) / O(1) |
| Reverse a linked list | Save the next node before turning the link around | O(n) / O(1) |
| Merge two sorted lists | Append the smaller first node and advance its list | O(m + n) / O(1) |
| Edit a circular doubly linked list | Reconnect both neighbors and keep `head` on a node that survives | O(1) per edit, O(n) to traverse / O(1) |
| Find the intersection of two lists | Switch each pointer to the other list at the end | O(m + n) / O(1) |
| Find the start of a cycle | Meet at two speeds, then walk at equal speeds | O(n) / O(1) |

> [!tip] When to reach for a linked list
> Reach for a linked list when a problem inserts or deletes at the front or after a known node, changes size as it runs, or asks you to relink nodes in place without extra memory. Reach for an array when you need fast direct access by index `a[i]`.

---

## Problems

### Build and traverse a word list (slides)

> "Allocate nodes for `hat 2` and `top 3`, link them in that order, and print both entries."

Set the last node's `next` to `nullptr` and point the first node's `next` at it. You can then start at the first node and follow `next` until `cursor` is `nullptr`.

```cpp
#include <iostream>
#include <string>

struct elType {
    std::string word;
    int count;
};

struct node {
    elType e;
    node* next;
};

void print(const node* head) {
    for (const node* cursor = head; cursor != nullptr; cursor = cursor->next)
        std::cout << cursor->e.word << ' ' << cursor->e.count << '\n';
}

int main() {
    node* p = new node{{"hat", 2}, nullptr};
    node* q = new node{{"top", 3}, nullptr};
    p->next = q;
    print(p);
    delete p;
    delete q;
}
```

| Step | `cursor` | Printed on this step |
|---|---|---|
| Start at `p` | hat | `hat 2` |
| Follow `p->next` | top | `top 3` |
| Follow `q->next` | `nullptr` | Stop |

### Insert at the head, after a node, or at the end (slides)

> "Start with `hat 2 → top 3`. Prepend `if 4`, insert `the 5` after `hat 2`, and append `and 1`."

Build the new node with its successor already set. For the head and middle insertions, the successor comes from `head` or `cursor->next`. For the append, walk to the last node and use `nullptr` as the successor. Q11 shows the append when you already keep a `tail` pointer.

```cpp
#include <iostream>
#include <string>

struct elType {
    std::string word;
    int count;
};

struct node {
    elType e;
    node* next;
};

void insertFirst(node*& head, const elType& e) {
    head = new node{e, head};
}

void insertAfter(node* cursor, const elType& e) {
    if (cursor == nullptr)
        return;
    node* p = new node{e, cursor->next};
    cursor->next = p;
}

void insertEnd(node*& head, const elType& e) {
    if (head == nullptr) {
        insertFirst(head, e);
        return;
    }
    node* cursor = head;
    while (cursor->next != nullptr)
        cursor = cursor->next;
    insertAfter(cursor, e);
}

void print(const node* head) {
    for (const node* cursor = head; cursor != nullptr; cursor = cursor->next)
        std::cout << cursor->e.word << ' ' << cursor->e.count << " -> ";
    std::cout << "nullptr\n";
}

int main() {
    node* head = new node{{"hat", 2}, new node{{"top", 3}, nullptr}};
    insertFirst(head, {"if", 4});
    print(head);
    insertAfter(head->next, {"the", 5});
    print(head);
    insertEnd(head, {"and", 1});
    print(head);

    while (head != nullptr) {
        node* old = head;
        head = head->next;
        delete old;
    }
}
```

| Step | New node's `next` | Link redirected | List from `head` |
|---|---|---|---|
| Start | | | hat 2 → top 3 |
| Prepend if 4 | hat | `head` to if | if 4 → hat 2 → top 3 |
| Insert the 5 after hat | top | `hat->next` to the | if 4 → hat 2 → the 5 → top 3 |
| Append and 1 | `nullptr` | `top->next` to and | if 4 → hat 2 → the 5 → top 3 → and 1 |

> [!danger] Overwriting the successor too soon
> If you assign `cursor->next = p` and then copy `cursor->next` to `p->next`, the new node points to itself. In the middle insertion, the traversal repeats `the` and loses its link to `top`.

### Delete at the head or after a given node (slides)

> "Remove `if` from the front and remove the node after `hat` from `if → hat → the → top`. Then use the same operations to delete a word when you only know its value."

You change `head` to remove the first node and `cursor->next` to remove a node after `cursor`. When you only know the word, move `prev` one step behind the node you are checking. The slides' non-head deletion code takes the predecessor as its `cursor`. Q12 adds the updates for a list with a `tail` pointer.

```cpp
#include <iostream>
#include <string>

struct elType {
    std::string word;
    int count;
};

struct node {
    elType e;
    node* next;
};

void deleteFirst(node*& head) {
    if (head == nullptr)
        return;
    node* cursor = head;
    head = head->next;
    delete cursor;
}

void deleteAfter(node* cursor) {
    if (cursor == nullptr || cursor->next == nullptr)
        return;
    node* q = cursor->next;
    cursor->next = q->next;
    delete q;
}

bool deleteWord(node*& head, const std::string& word) {
    node* prev = nullptr;
    node* cursor = head;
    while (cursor != nullptr && cursor->e.word != word) {
        prev = cursor;
        cursor = cursor->next;
    }
    if (cursor == nullptr)
        return false;
    if (prev == nullptr)
        deleteFirst(head);
    else
        deleteAfter(prev);
    return true;
}

void print(const node* head) {
    for (const node* cursor = head; cursor != nullptr; cursor = cursor->next)
        std::cout << cursor->e.word << " -> ";
    std::cout << "nullptr\n";
}

int main() {
    node* top = new node{{"top", 3}, nullptr};
    node* hat = new node{{"hat", 2}, new node{{"the", 5}, top}};
    node* head = new node{{"if", 4}, hat};
    deleteFirst(head);
    print(head);
    deleteAfter(hat);
    print(head);
    std::cout << std::boolalpha << deleteWord(head, "cat") << '\n';
    deleteWord(head, "top");
    print(head);
    deleteWord(head, "hat");
    print(head);
}
```

| Step | Node to free | Link redirected | List from `head` |
|---|---|---|---|
| Start | | | if → hat → the → top |
| `deleteFirst(head)` | if | `head` to hat | hat → the → top |
| `deleteAfter(hat)` | the | `hat->next` to top | hat → top |
| `deleteWord(head, "cat")` | None, returns `false` | None | hat → top |
| `deleteWord(head, "top")` | top | `hat->next` to `nullptr` | hat |
| `deleteWord(head, "hat")` | hat | `head` to `nullptr` | Empty |

On the note's `a → b → c` example, deleting `b` redirects `a->next` to `c`. Deleting `a` next moves `head` to `c`.

### Traverse a circular list (slides)

> "Print each node once when the last node points back to `head`."

Check for an empty list. A `do`-`while` loop prints the node at `head` on its first pass and stops as soon as `cursor` comes back to it.

```cpp
#include <iostream>
#include <string>

struct elType {
    std::string word;
    int count;
};

struct node {
    elType e;
    node* next;
};

void printCircle(const node* head) {
    if (head == nullptr)
        return;
    const node* cursor = head;
    do {
        std::cout << cursor->e.word << '\n';
        cursor = cursor->next;
    } while (cursor != head);
}

int main() {
    node a{{"A", 1}, nullptr};
    node b{{"B", 1}, nullptr};
    node c{{"C", 1}, nullptr};
    node d{{"D", 1}, &a};
    a.next = &b;
    b.next = &c;
    c.next = &d;
    printCircle(&a);
}
```

| Pass | `cursor` before printing | Printed | `cursor` after advancing |
|---|---|---|---|
| 1 | A | A | B |
| 2 | B | B | C |
| 3 | C | C | D |
| 4 | D | D | A, stop |

### Use the ordered List cursor (slides)

> "Build an ordered list of words, update the data for key 20, insert 25 after it, remove the first node, and retrieve the last word."

Use the `List.h` and `List.cpp` from the implementation section of [[Lecture 3 - Linked List]]. Save this program next to those two files and compile the program alone. The header includes the template definitions. `search(20)` sets the current position before `updateData` and `insertAfter` use it. The positional insert preserves the order here because 25 belongs between 20 and 30.

```cpp
#include <iostream>
#include <string>
#include "List.h"

int main() {
    List<int, std::string> words;
    words.orderInsert(30, "top");
    words.orderInsert(10, "if");
    words.orderInsert(20, "hat");
    words.traverse();

    if (words.search(20)) {
        words.updateData("cap");
        words.insertAfter(25, "the");
    }
    words.deleteFirst();
    words.traverse();

    words.toEnd();
    std::string data;
    words.retrieveData(data);
    std::cout << data << ' ' << words.listSize() << '\n';
}
```

| Step | List from `head` as key and word pairs | `prev` | `cursor` |
|---|---|---|---|
| Start | Empty | `nullptr` | `nullptr` |
| `orderInsert(30, "top")` | 30 top | `nullptr` | 30 |
| `orderInsert(10, "if")` | 10 if → 30 top | `nullptr` | 10 |
| `orderInsert(20, "hat")` | 10 if → 20 hat → 30 top | 10 | 20 |
| `search(20)` | 10 if → 20 hat → 30 top | 10 | 20 |
| `updateData("cap")` | 10 if → 20 cap → 30 top | 10 | 20 |
| `insertAfter(25, "the")` | 10 if → 20 cap → 25 the → 30 top | 10 | 20 |
| `deleteFirst()` | 20 cap → 25 the → 30 top | `nullptr` | 20 |
| `toEnd()` | 20 cap → 25 the → 30 top | 25 | 30 |

The first traversal prints `10 if`, `20 hat`, and `30 top` on separate lines. The second prints `20 cap`, `25 the`, and `30 top`. The last line is `top 3`. For step-by-step traces of `toEnd()` and a short `List<int, char>` sequence, see section 7 of [[Lecture 3 - Linked List]].

> [!warning] Check the current position after a search
> A failed `search` leaves `cursor` at `nullptr` even if the list has nodes. Check the return value before reading or updating the current node.

### Find the middle node (LeetCode 876)

> "Return the middle node of a singly linked list. With two middle nodes, return the second one."

Start `slow` and `fast` at `head`. For every two steps `fast` can take, `slow` takes one. After `k` passes, `slow` is `k` links from `head`. There are `n / 2` passes with integer division, which puts `slow` on the second middle in an even-length list. For an empty list the function returns `nullptr`.

```cpp
#include <iostream>
#include <string>

struct elType {
    std::string word;
    int count;
};

struct node {
    elType e;
    node* next;
};

node* middleNode(node* head) {
    node* slow = head;
    node* fast = head;
    while (fast != nullptr && fast->next != nullptr) {
        slow = slow->next;
        fast = fast->next->next;
    }
    return slow;
}

int main() {
    node d{{"", 4}, nullptr};
    node c{{"", 3}, &d};
    node b{{"", 2}, &c};
    node a{{"", 1}, &b};
    std::cout << middleNode(&a)->e.count << '\n';
}
```

| Step | `slow` | `fast` |
|---|---|---|
| Start | 1 | 1 |
| First pass | 2 | 3 |
| Second pass | 3 | `nullptr` |

For `1 → 2 → 3 → 4`, the function returns the node with value `3`.

### Reverse a linked list (LeetCode 206)

`prev` is the head of the part you have reversed. `cursor` is the first node you still need to process. Save its old `next`, point it backward to `prev`, then move both pointers forward. When `cursor` is `nullptr`, `prev` is the new head.

```cpp
#include <iostream>
#include <string>

struct elType {
    std::string word;
    int count;
};

struct node {
    elType e;
    node* next;
};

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

int main() {
    node c{{"", 3}, nullptr};
    node b{{"", 2}, &c};
    node a{{"", 1}, &b};
    for (node* cursor = reverseList(&a); cursor != nullptr; cursor = cursor->next)
        std::cout << cursor->e.count << '\n';
}
```

| Node processed | Saved `next` | List from `prev` after the pass | `cursor` after the pass |
|---|---|---|---|
| None yet | | Empty | 1 |
| 1 | 2 | 1 → `nullptr` | 2 |
| 2 | 3 | 2 → 1 → `nullptr` | 3 |
| 3 | `nullptr` | 3 → 2 → 1 → `nullptr` | `nullptr` |

For `1 → 2 → 3`, the returned head is `3` and the old head is now the last node.

### Merge two sorted lists (LeetCode 21)

> "Relink two disjoint lists sorted in ascending order into one sorted list."

Each list's first remaining node is its smallest. Link the smaller of the two to the end of the merged list and advance its source pointer. Use a temporary node before the result so the first link uses the same assignment as every later link. When one input runs out, attach the other input's remaining chain in one step.

```cpp
#include <iostream>
#include <string>

struct elType {
    std::string word;
    int count;
};

struct node {
    elType e;
    node* next;
};

node* mergeTwoLists(node* a, node* b) {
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
    tail->next = a != nullptr ? a : b;
    return dummy.next;
}

int main() {
    node a5{{"A", 5}, nullptr};
    node a3{{"A", 3}, &a5};
    node a1{{"A", 1}, &a3};
    node b4{{"B", 4}, nullptr};
    node b2{{"B", 2}, &b4};
    node b1{{"B", 1}, &b2};
    for (node* cursor = mergeTwoLists(&a1, &b1);
         cursor != nullptr; cursor = cursor->next)
        std::cout << cursor->e.word << cursor->e.count << '\n';
}
```

| Step | Link set | `tail` after the step | `a` | `b` |
|---|---|---|---|---|
| Start | | dummy | A1 | B1 |
| Take A1 on the tie | dummy → A1 | A1 | A3 | B1 |
| Take B1 | A1 → B1 | B1 | A3 | B2 |
| Take B2 | B1 → B2 | B2 | A3 | B4 |
| Take A3 | B2 → A3 | A3 | A5 | B4 |
| Take B4 | A3 → B4 | B4 | A5 | `nullptr` |
| Attach the rest | B4 → A5 | B4 | A5 | `nullptr` |

The merged values are `1 → 1 → 2 → 3 → 4 → 5`. The returned pointer is `dummy.next`, which points to A1 in the original input.

### Edit a circular doubly linked list (slides)

> "Start with the ring `A ⇄ B ⇄ C ⇄ A`. Insert X between C and A, keeping A as `head`, then remove B. Print forward from `head` and backward from the last node after each edit."

Use the existing neighbors' links to place or remove a node. In a nonempty ring the last node is `head->back`. Inserting after it connects the new node to `head` in both directions. When deleting, clear `head` if the node is alone. If you delete `head` from a larger ring, advance it before freeing the old head.

```cpp
#include <iostream>

struct dnode {
    char e;
    dnode* back;
    dnode* next;
};

void append(dnode*& head, char e) {
    if (head == nullptr) {
        head = new dnode{e, nullptr, nullptr};
        head->back = head;
        head->next = head;
        return;
    }
    dnode* tail = head->back;
    dnode* p = new dnode{e, tail, head};
    tail->next = p;
    head->back = p;
}

void erase(dnode*& head, dnode* cursor) {
    if (cursor == nullptr)
        return;
    if (cursor->next == cursor) {
        head = nullptr;
    } else {
        if (cursor == head)
            head = cursor->next;
        cursor->back->next = cursor->next;
        cursor->next->back = cursor->back;
    }
    delete cursor;
}

void printBothWays(const dnode* head) {
    if (head == nullptr)
        return;
    const dnode* cursor = head;
    do {
        std::cout << cursor->e << ' ';
        cursor = cursor->next;
    } while (cursor != head);
    std::cout << '|';
    const dnode* tail = head->back;
    cursor = tail;
    do {
        std::cout << ' ' << cursor->e;
        cursor = cursor->back;
    } while (cursor != tail);
    std::cout << '\n';
}

int main() {
    dnode* head = nullptr;
    append(head, 'A');
    append(head, 'B');
    append(head, 'C');
    printBothWays(head);
    append(head, 'X');
    printBothWays(head);
    erase(head, head->next);
    printBothWays(head);

    while (head != nullptr)
        erase(head, head);
}
```

| Step | Changed `next` links | Changed `back` links | `head` | Printed |
|---|---|---|---|---|
| Start | | | A | `A B C \| C B A` |
| Append X | X to A, C to X | X to C, A to X | A | `A B C X \| X C B A` |
| Remove B | A to C | C to A | A | `A C X \| X C A` |

On the note's ring `P ⇄ Q ⇄ R ⇄ S ⇄ P`, deleting R writes `Q->next = S` and `S->back = Q`. Starting from P and following `next` visits P, Q, and S before returning to P. Q15 traces the case where the deleted node is the head.

### Find the intersection of two lists (LeetCode 160)

> "Return the first node shared by two acyclic singly linked lists, or `nullptr` if they share no nodes."

Walk from both heads. When a pointer reaches `nullptr`, start it at the other list's head on the next pass. Each pointer takes a route through both prefixes. Switching heads cancels the difference in prefix lengths, so the pointers reach the first shared node together. If the lists are disjoint, the pointers both reach `nullptr` by the ends of those routes.

```cpp
#include <iostream>
#include <string>

struct elType {
    std::string word;
    int count;
};

struct node {
    elType e;
    node* next;
};

node* getIntersectionNode(node* headA, node* headB) {
    node* a = headA;
    node* b = headB;
    while (a != b) {
        a = a == nullptr ? headB : a->next;
        b = b == nullptr ? headA : b->next;
    }
    return a;
}

int main() {
    node c2{{"C2", 4}, nullptr};
    node c1{{"C1", 3}, &c2};
    node a2{{"A2", 2}, &c1};
    node a1{{"A1", 1}, &a2};
    node b1{{"B1", 1}, &c1};
    node* shared = getIntersectionNode(&a1, &b1);
    if (shared != nullptr)
        std::cout << shared->e.word << '\n';
}
```

| Step | `a` | `b` |
|---|---|---|
| Start | A1 | B1 |
| 1 | A2 | C1 |
| 2 | C1 | C2 |
| 3 | C2 | `nullptr` |
| 4 | `nullptr` | A1 |
| 5 | B1 | A2 |
| 6 | C1 | C1, stop |

The result is the node C1. A1 and B1 have equal values and distinct addresses, so the loop continues when it compares them.

### Find the start of a cycle (LeetCode 142)

> "Return the first node in the cycle reached from `head`, or `nullptr` if the list ends."

Move `slow` one link at a time and `fast` two. Inside a cycle, `fast` gains one link per pass until it catches `slow`. If `fast` cannot advance two links, the list has no cycle.

At the meeting, suppose `slow` has taken `t` steps. `fast` has taken `2t`, so the difference `t` is a whole number of trips around the cycle. If the entry is `d` links from `head`, the meeting is `t - d` steps beyond the entry along the walk from `head`. Taking another `d` steps from the meeting brings you back to the entry. Reset one pointer to `head` and move both one step at a time so you can find that entry without counting.

```cpp
#include <iostream>
#include <string>

struct elType {
    std::string word;
    int count;
};

struct node {
    elType e;
    node* next;
};

node* detectCycle(node* head) {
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

int main() {
    node e{{"", 5}, nullptr};
    node d{{"", 4}, &e};
    node c{{"", 3}, &d};
    node b{{"", 2}, &c};
    node a{{"", 1}, &b};
    e.next = &c;
    node* entry = detectCycle(&a);
    if (entry != nullptr)
        std::cout << entry->e.count << '\n';
}
```

| Step | `slow` | `fast` | `entry` |
|---|---|---|---|
| Start | 1 | 1 | |
| First pass | 2 | 3 | |
| Second pass | 3 | 5 | |
| Third pass | 4 | 4, meet | |
| Start the entry search | 4 | 4 | 1 |
| Advance `slow` and `entry` | 5 | 4 | 2 |
| Advance again | 3 | 4 | 3, return |

For `1 → 2 → 3 → 4 → 5 → 3`, the two pointers first meet at `4`. The cycle starts at `3`.

> [!tip] How to trace these by hand
> Draw one box per node and one arrow per link, and redraw the links after each pointer assignment. Give nodes with equal values distinct labels so you can tell when two pointers reach the same node. Always check the edge cases: an empty list, a single node, two nodes, head or tail updates, and circular wrap-around.

---

## Cheat sheet

- **Link a new node**: save the successor with `p->next = cursor->next` before redirecting `cursor->next = p`.
- **Unlink before freeing**: use `cursor->next = q->next` before `delete q` when `q` follows `cursor`. For the first node, redirect `head`.
- **Keep a predecessor**: advance `prev = cursor` before `cursor = cursor->next` when you will need the link into the current node.
- **Check the stop condition**: use `cursor != nullptr` on a linear list. In a nonempty ring, use a `do`-`while` loop with `cursor != head` to visit the head once.
- **Guard a two-link advance**: use `fast != nullptr && fast->next != nullptr` before `fast = fast->next->next`.
- **Save the rest before reversing**: use `node* next = cursor->next` before redirecting `cursor->next`.
- **Link through a temporary first node**: start with `node* tail = &dummy` and return `dummy.next` when this lets you add every node the same way.
- **Check both directions in a ring**: for every node, `cursor->next->back == cursor` and `cursor->back->next == cursor`.

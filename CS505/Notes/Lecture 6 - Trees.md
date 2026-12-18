---
tags: [cs505, cpp, trees, binary-tree, traversal, expression-tree]
course: "CS505"
lecture: 6
date: 2026-12-17
source: "Lecture 6 Trees.pdf"
---
# Lecture 6: Trees

> [!summary] One-line version
> A tree stores a **hierarchy**: one root at the top, and every other node hangs from exactly one parent, so a nonempty tree with n nodes has **n − 1 edges**. In a **binary tree** each node has at most a left and a right child, and because every subtree is itself a binary tree, you **traverse it recursively**: preorder (root, left, right), inorder (left, root, right) and postorder (left, right, root) differ only in when they visit the root.

Previous: [[Lecture 5 - Queue]] · Problem solving: [[Lecture 6 - Problem Solving]]

> [!info] Where the material comes from
> The sections follow the slides; this lecture has **no practice sheet questions** (the slides' six multiple-choice questions are in the quiz). A short recursion primer, an expression-tree evaluator and the cost of each traversal are added, and additions and slide fixes are marked where they appear.

---

## 1. Nodes, edges and paths

Every structure so far has been **linear**. In an array, a linked list ([[Lecture 3 - Linked List]]), a stack or a queue, each element has at most one element after it. That fits a line of people, but not a family tree or the folders on your disk, where one item can lead to several others.

A **tree** handles that. It is made of **nodes**, which store the data, and **edges**, which link two nodes. One node sits at the top and is called the **root**. Every other node is reached from the root through edges going downward.

Here is the example tree the slides use throughout. The root is `a`.

```mermaid
flowchart TD
    a((a)) --- b((b))
    a --- c((c))
    b --- d((d))
    b --- e((e))
    c --- f((f))
    c ~~~ cR(( ))
    style cR fill:none,stroke:none
```

A **path** is the sequence of nodes you pass through when you follow edges from one node down to another. The path from `a` to `e` is `a, b, e`: it contains three nodes and two edges. The rule that makes this a tree, and not just any web of links, is that **every node except the root has exactly one parent**, so there is exactly **one path from the root** to each node. You can never reach `e` by two different routes.

> [!note] Drawing trees upside down
> Computer science draws trees with the root at the top and the branches growing down. "Down" means away from the root, toward the leaves.

---

## 2. Parents, leaves and subtrees

The vocabulary for the relationships comes from family trees. In the example tree:

| Term | Meaning | In the example |
|---|---|---|
| **Parent** | The node directly above, joined by one edge | `b` is the parent of `d` and `e` |
| **Child** | A node directly below its parent | `d` and `e` are the children of `b` |
| **Siblings** | Nodes with the same parent | `d` and `e`; also `b` and `c` |
| **Leaf** | A node with no children | `d`, `e` and `f` |
| **Internal node** | A node with at least one child | `a`, `b` and `c` |
| **Ancestors** | Every node on the path from the root down to the node's parent | The ancestors of `e` are `b` and `a` |
| **Descendants** | Every node reachable by following edges down from a node | The descendants of `b` are `d` and `e` |

A **subtree** is a node together with all its descendants. The subtree rooted at `b` contains `b`, `d` and `e`. It is a complete tree on its own, with `b` as its root. This idea, that any node is the root of a smaller tree, is what makes the traversals in section 7 so short.

---

## 3. Where trees are useful

A folder can contain several folders, each of which can contain several more. This **one-to-many** relationship is a hierarchy, and a tree is the natural way to store it. The slides list three typical uses:

- **Representing categories**, such as folders, a company's departments, or the chapters and sections of a book.
- **Tracing ancestors**: walk up from a node to the root, as in a family tree. The ancestors of `e` are `b` and `a`.
- **Supporting a search**: a well-shaped tree lets you discard a whole subtree at each step instead of checking every element.

### Counting edges

A nonempty tree with n nodes has exactly **n − 1 edges**. The reason is the one-parent rule: every node except the root has exactly one edge going up to its parent, and every edge is the "up" edge of exactly one node. So the edges and the non-root nodes match one to one, and there are n − 1 non-root nodes.

The example tree has 6 nodes and 5 edges (`a–b`, `a–c`, `b–d`, `b–e`, `c–f`).

> [!tip] Count edges by counting non-root nodes
> Asked how many edges a tree has, don't try to draw it. Subtract one from the number of nodes: a tree with 9 nodes has 8 edges, one above each node except the root.

---

## 4. Binary trees and levels

A **binary tree** is a tree where each node has **at most two children**, called the **left child** and the **right child**. Left and right are different positions: a node whose only child hangs on the left is a different binary tree from one whose only child hangs on the right. In the example tree, `f` is the **left** child of `c`, and `c` has no right child.

The slides count levels starting from the root:

- The root is on **level 1**, its children on level 2, their children on level 3, and so on.
- The **height** of a tree is its largest level number. The example tree has height 3. A tree with only a root has height 1.

> [!warning] Two ways to count height
> These notes follow the slides: levels start at 1, so a single node has height 1. Some books and websites count edges instead, giving a single node height 0 and every height one less. Check which convention a question uses before you answer, and use the slides' one in this course.

### How many nodes fit

Each node has at most two children, so each level can hold at most twice as many nodes as the level above:

| Level | Maximum nodes on the level | Maximum nodes in a tree of this height |
|---|---|---|
| 1 | 1 | 1 |
| 2 | 2 | 3 |
| 3 | 4 | 7 |
| 4 | 8 | 15 |
| L | 2^(L − 1) | 2^L − 1 |

So level L holds at most **2^(L − 1)** nodes, and a tree of height h holds at most **2^h − 1** nodes: add up the levels, 1 + 2 + 4 + ... + 2^(h − 1) = 2^h − 1.

---

## 5. Full, perfect, balanced and complete trees

Some binary trees have a regular shape, and each shape has a name. The four names below are easy to mix up, so read each definition next to its example.

| Shape | Rule |
|---|---|
| **Full** | Every node has **zero or two** children, never exactly one |
| **Perfect** | Full, **and** all leaves are on the same level, so **every level is filled** |
| **Height-balanced** | At **every** node, the heights of the left and right subtrees differ by **at most one** |
| **Complete** | Every level above the last is full, and the last level **fills from left to right without gaps** |

When you measure a subtree's height for the balanced rule, a missing child counts as an empty subtree of height 0.

### Full but not balanced

This tree is full, because each node has zero or two children. It is not balanced: at the root, the left subtree (just `L`) has height 1 and the right subtree has height 3, a difference of 2.

```mermaid
flowchart TD
    r((r)) --- L((L))
    r --- R((R))
    R --- R1((R1))
    R --- R2((R2))
    R1 --- x((x))
    R1 --- y((y))
```

### Perfect

A perfect tree is full and has all its leaves on the same level, so every level holds its maximum 2^(L − 1) nodes. Here is a perfect tree of height 3 with 2^3 − 1 = 7 nodes:

```mermaid
flowchart TD
    1((1)) --- 2((2))
    1 --- 3((3))
    2 --- 4((4))
    2 --- 5((5))
    3 --- 6((6))
    3 --- 7((7))
```

A perfect tree is always balanced, because at every node both subtrees have exactly the same height.

### Complete

The slides' example tree from section 1 is complete. Levels 1 and 2 are full, and on level 3 the nodes `d`, `e` and `f` occupy the first three positions from the left with no gap. The next node added would go in the fourth position, the right child of `c`.

It is not full (`c` has one child) and not perfect (level 3 has 3 of its 4 slots), but it is balanced: at `c`, the left subtree has height 1 and the right subtree height 0.

A complete tree can only be missing nodes at the right end of its last level. If `f` were the **right** child of `c` instead of the left, the left child slot of `c` would be a gap, and the tree would no longer be complete.

| Tree | Full | Perfect | Balanced | Complete |
|---|---|---|---|---|
| Full but not balanced (`r`, `L`, `R`, ...) | yes | no | no | no |
| Perfect (`1` to `7`) | yes | yes | yes | yes |
| Example tree (`a` to `f`) | no | no | yes | yes |

> [!tip] How the shapes relate
> Perfect is the strictest: a perfect tree is also full, complete and balanced. "Complete" only allows the last level to be partly filled, from the left. "Full" says nothing about levels at all, only that no node has exactly one child, which is why a full tree can still be lopsided.

---

## 6. Storing a tree

### Linked nodes

The usual way to store a binary tree is the same idea as a linked list node ([[Lecture 3 - Linked List]]), with two links instead of one. Each node stores a value and two pointers, `left` and `right`. A missing child is an empty pointer, `nullptr`.

```cpp
struct Node {
    int val;
    Node* left;
    Node* right;
    Node(int v) : val(v), left(nullptr), right(nullptr) {}   // added: the slides leave the constructor out
};
```

The slides build their **sample tree** with `new Node(...)` calls. Each call needs a constructor that takes the value; the slides leave a blank where it goes, and without it `new Node(1)` doesn't compile. The constructor above also sets both children to `nullptr`, so a new node starts as a leaf.

```cpp
Node* root = new Node(1);
root->left = new Node(2);
root->right = new Node(3);
root->left->left = new Node(4);
root->left->right = new Node(5);
root->right->right = new Node(6);
```

```mermaid
flowchart TD
    1((1)) --- 2((2))
    1 --- 3((3))
    2 --- 4((4))
    2 --- 5((5))
    3 ~~~ 3L(( ))
    3 --- 6((6))
    style 3L fill:none,stroke:none
```

`6` is the **right** child of `3`, while in the letter example `f` is the **left** child of `c`. The code sections below all run on this sample tree.

### An array, for a complete tree

Linked nodes spend two pointers on every node. A complete tree has no gaps, so you can drop the pointers and list its nodes level by level, left to right, in an array. With the root at index 0, the positions follow a fixed pattern. For the node at index `i`, in an array holding n nodes:

- its left child position is **2i + 1**,
- its right child position is **2i + 2**,
- a child exists only if its position is less than n,
- its parent is at **floor((i − 1) / 2)**, for every `i > 0` (the root has no parent).

Here is the letter example stored this way:

| Index | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| Value | `a` | `b` | `c` | `d` | `e` | `f` |

`b` is at index 1, so its children are at 2·1 + 1 = 3 (`d`) and 2·1 + 2 = 4 (`e`). `c` is at index 2, so its child positions are 5 (`f`) and 6, but n = 6, so index 6 is past the end: `c` has no right child. `f` is at index 5, so its parent is at floor((5 − 1) / 2) = 2 (`c`). The array needs no pointers at all: the index arithmetic replaces them. In C++, `(i - 1) / 2` on non-negative `int`s already rounds down.

| | Linked nodes | Array |
|---|---|---|
| Suits | Any binary tree | Complete binary trees |
| Extra memory per node | Two pointers (`left`, `right`) | None, if there are no gaps |
| Finding children | Follow `left` and `right` | Index arithmetic: `2i + 1`, `2i + 2` |
| Finding the parent | Not stored; needs an extra pointer or a search | Index arithmetic: `(i - 1) / 2` |
| Drawback | Pointer overhead on every node | Gaps waste slots on trees that aren't complete |

> [!warning] Gaps waste slots (addition)
> The formulas only work if every node sits at its level-order position. A tree with missing nodes in the middle still needs a slot for each missing position, marked empty. In the worst case, a chain of h nodes that each have only a right child needs 2^h − 1 slots for h values. That is why the array form is used for complete trees and linked nodes for everything else.

> [!question]- Check it: in a zero-based array, what are the child indices of node 3, and the parent index of node 8?
> Children of 3: 2·3 + 1 = 7 and 2·3 + 2 = 8. Parent of 8: floor((8 − 1) / 2) = floor(3.5) = 3, which matches.

---

## 7. Traversal

### Why recursion fits

A list has one obvious order: start at the head and follow `next`. A tree branches, so after visiting a node you must go down both sides, and you need some rule for which comes first. Visiting every node exactly once is called a **traversal**.

The slides' key observation is the recursive definition of a binary tree: **a binary tree is either empty, or a root with two subtrees, and each subtree is itself a binary tree.** So "traverse the tree" breaks into "visit the root, traverse the left subtree, traverse the right subtree", and traversing a subtree is the same job on a smaller tree. An empty subtree needs no work, which is where it stops.

A function that calls itself on a smaller version of its input is **recursive** (this primer is an addition). It needs a **base case** that stops without a further call (here: the tree is empty) and a **recursive case** that does a little work and hands the rest to calls on smaller inputs (here: the two subtrees). Each pending call waits on the run-time stack from [[Lecture 4 - Stack]] until the calls it made return.

The three depth-first orders all traverse the **left subtree before the right**. They differ only in **when they visit the root**:

| Order | Steps | Root is visited |
|---|---|---|
| **Preorder** | root, left, right | before its subtrees |
| **Inorder** | left, root, right | between its subtrees |
| **Postorder** | left, right, root | after its subtrees |

### By hand on the example tree

```mermaid
flowchart TD
    a((a)) --- b((b))
    a --- c((c))
    b --- d((d))
    b --- e((e))
    c --- f((f))
    c ~~~ cR(( ))
    style cR fill:none,stroke:none
```

**Preorder.** Visit `a`. Then traverse the left subtree, rooted at `b`: visit `b`, then its left subtree (`d`), then its right subtree (`e`), which gives `b, d, e`. Then traverse the right subtree rooted at `c`: visit `c`, then `f`, giving `c, f`. The whole order is **a, b, d, e, c, f**.

**Inorder.** First the left subtree of `a`: in the subtree of `b`, that is `d`, then `b`, then `e`, giving `d, b, e`. Then visit `a`. Then the right subtree: `c`'s left subtree is `f`, then `c` itself, and `c` has no right subtree, giving `f, c`. The whole order is **d, b, e, a, f, c**.

**Postorder.** Both subtrees first, left one first: the subtree of `b` gives `d, e, b`, the subtree of `c` gives `f, c`. Finish with the root `a`. The whole order is **d, e, b, f, c, a**.

> [!tip] Where the root lands
> Each order has a fingerprint. In preorder the root is always **first**, in postorder always **last**, and in inorder it **splits** the left subtree's nodes from the right subtree's. That fingerprint is how you name an order from its output, and how section 9 rebuilds a tree from two orders.

> [!question]- Trace it: on the sample tree from section 6 (`1` with children `2` and `3`, `2` with children `4` and `5`, and `6` the right child of `3`), what is the preorder traversal?
> `1, 2, 4, 5, 3, 6`. Visit `1`, then `2`'s subtree (`2, 4, 5`), then `3`'s subtree, which has no left child (`3, 6`).

---

## 8. An expression tree

An arithmetic expression is itself a tree. Each **operator** is an internal node, and its two **operands** are its subtrees. The **leaves** hold the plain operands (variables or numbers). Operators lower in the tree are applied first, because an operator needs its subtrees' values before it can work.

Here is the slides' tree for **(A − (B × C)) + D**. The multiplication is deepest, so it happens first; then the subtraction; the addition at the root comes last.

```mermaid
flowchart TD
    plus(("+")) --- minus(("−"))
    plus --- D((D))
    minus --- A((A))
    minus --- times(("×"))
    times --- B((B))
    times --- C((C))
```

Each traversal of this tree prints the expression in a different notation:

| Traversal | Notation | Output |
|---|---|---|
| Preorder | **Prefix**: operator before its operands | `+ − A × B C D` |
| Postorder | **Postfix**: operator after its operands | `A B C × − D +` |
| Inorder | **Infix**: operator between its operands | `A − B × C + D` (written with parentheses as `(A − (B × C)) + D`) |

Postfix is the notation from [[Lecture 4 - Stack]], section 8, so walking an expression tree in postorder hands you exactly the input a stack-based evaluator expects. Prefix and postfix never need parentheses: the tree's shape is fixed by the order of the symbols alone. Infix may need them to keep the tree's grouping: here the usual precedence happens to read `A − B × C + D` correctly, but inorder on the tree for `(A − B) × C` prints `A − B × C`, which the usual precedence rules read as `A − (B × C)`, a different tree. To print correct infix, wrap each operator's subtree in parentheses.

### Evaluating it (addition)

Evaluating the tree is a postorder job: to compute an operator node, you first need the values of its left and right subtrees, and only then apply the operator. Here is a small evaluator. It assumes a well-formed tree: every operator node has exactly two children, every leaf holds a single digit, and no division is by zero.

```cpp
#include <iostream>
using namespace std;

struct ExprNode {
    char sym;            // an operator (+ - * /) or a digit
    ExprNode* left;
    ExprNode* right;
    ExprNode(char s, ExprNode* l = nullptr, ExprNode* r = nullptr) : sym(s), left(l), right(r) {}
};

int evaluate(ExprNode* t) {
    if (!t->left && !t->right) return t->sym - '0';   // a leaf holds a digit
    int a = evaluate(t->left);                       // left subtree first
    int b = evaluate(t->right);                      // then the right subtree
    switch (t->sym) {                                // the root last: postorder
        case '+': return a + b;
        case '-': return a - b;
        case '*': return a * b;
        case '/': return a / b;
        default:  return 0;                          // not an operator this evaluator knows
    }
}

void freeExpr(ExprNode* t) {
    if (!t) return;
    freeExpr(t->left);
    freeExpr(t->right);
    delete t;
}

int main() {
    // (8 - (2 * 3)) + 1, the same shape as (A - (B * C)) + D
    ExprNode* tree = new ExprNode('+',
        new ExprNode('-', new ExprNode('8'),
                          new ExprNode('*', new ExprNode('2'), new ExprNode('3'))),
        new ExprNode('1'));
    cout << evaluate(tree) << "\n";   // prints 3
    freeExpr(tree);
}
```

With A = 8, B = 2, C = 3, D = 1, the calls finish in postorder: `×` returns 6, then `−` returns 8 − 6 = 2, then `+` returns 2 + 1 = 3.

> [!question]- Trace it: what prefix and postfix expressions does the expression tree for `(A − B) × C` give?
> Prefix (preorder): `× − A B C`. Postfix (postorder): `A B − C ×`. The root is `×`; its left subtree is `−` with leaves `A` and `B`, and its right child is `C`.

---

## 9. Rebuilding a tree from preorder and inorder

One traversal is not enough to recover a tree. The preorder `1, 2` fits both a tree where `2` is the left child of `1` and one where `2` is the right child. But **preorder and inorder together** pin the tree down (when no value repeats), using the fingerprints from section 7:

- **Preorder** visits the root first, so its **first entry is the root**.
- **Inorder** visits the left subtree before the root and the right subtree after it, so the root **splits** the inorder list into the left subtree's nodes and the right subtree's nodes.
- If k nodes come before the root in inorder, the left subtree has k nodes, so the **next k preorder entries** are the left subtree's preorder, and the rest are the right subtree's.

Then repeat the same steps on each group. The slides work this example:

```text
Preorder  F B A D C E G I H
Inorder   A B C D E F G H I
```

### How F splits the tree

`F` is first in preorder, so `F` is the root. In inorder, five nodes come before `F` (`A B C D E`), so they form the left subtree, and `G H I` form the right subtree. The next five preorder entries, `B A D C E`, are the left subtree's preorder, and the remaining `G I H` are the right subtree's.

### Building the left branch

The left group has preorder `B A D C E` and inorder `A B C D E`. `B` comes first in preorder, so `B` is the left child of `F`. Only `A` comes before `B` in inorder, so `A` is `B`'s left child (a leaf), and `C D E` belong on `B`'s right.

For that remaining group, preorder is `D C E` and inorder is `C D E`. `D` is first, so `D` is `B`'s right child. `C` comes before `D` in inorder, so it is `D`'s left child, and `E` comes after, so it is `D`'s right child.

### Why H goes to the left of I

The right group has preorder `G I H` and inorder `G H I`. `G` is first, so `G` is `F`'s right child. Nothing comes before `G` in this inorder group, so **`G` has no left child**, and both `H` and `I` belong on its right.

The remaining preorder is `I H`, so `I` is `G`'s right child. Its inorder group is `H I`: `H` comes before `I`, so `H` is **`I`'s left child**.

Every split in one table (the single-node groups `A`, `C`, `E` and `H` are leaves):

| Group (preorder / inorder) | Root | Left group (inorder) | Right group (inorder) |
|---|---|---|---|
| `F B A D C E G I H` / `A B C D E F G H I` | `F` | `A B C D E` | `G H I` |
| `B A D C E` / `A B C D E` | `B` | `A` | `C D E` |
| `D C E` / `C D E` | `D` | `C` | `E` |
| `G I H` / `G H I` | `G` | empty | `H I` |
| `I H` / `H I` | `I` | `H` | empty |

The finished tree:

```mermaid
flowchart TD
    F((F)) --- B((B))
    F --- G((G))
    B --- A((A))
    B --- D((D))
    D --- C((C))
    D --- E((E))
    G ~~~ GL(( ))
    G --- I((I))
    I --- H((H))
    I ~~~ IR(( ))
    style GL fill:none,stroke:none
    style IR fill:none,stroke:none
```

You can check a rebuilt tree by traversing it again: its preorder and inorder must match the two lists you started from.

> [!warning] A one-child node: left or right?
> When a node has a single child, the drawing must show which side it is on, because left and right are different trees. Inorder decides: a child that comes **before** its parent in inorder is a left child, one that comes **after** is a right child. That is why `H`, which comes before `I`, hangs on the left of `I`, and `I`, which comes after `G`, hangs on the right of `G`.

> [!question]- Trace it: what is the postorder of the rebuilt tree?
> `A C E D B H I G F`. The left subtree of `F` gives `A`, then `D`'s subtree `C E D`, then `B`; the right subtree gives `H I` (I's subtree), then `G`; `F` comes last.

---

## 10. Traversals in code

The slides' code puts each traversal into a short recursive function on the sample tree from section 6 (`1` with children `2` and `3`, `2` with children `4` and `5`, and `6` as the right child of `3`). Every function starts with the same base case, `if (!root) return;`: an empty subtree prints nothing. The three functions are identical except for where the `cout` line sits.

### Inorder

```cpp
void inorder(Node* root) {
    if (!root) return;
    inorder(root->left);
    cout << root->val << " ";
    inorder(root->right);
}
```

Visit order: left, root, right. On the sample tree it prints **4 2 5 1 3 6**. Here is how the calls unfold. The "Active calls" column is the run-time stack, bottom to top (calls on an empty subtree return at once and are left out).

| Call | Active calls | What happens | Printed so far |
|---|---|---|---|
| `inorder(1)` | `1` | go left to `2` | |
| `inorder(2)` | `1, 2` | go left to `4` | |
| `inorder(4)` | `1, 2, 4` | left is empty; print 4; right is empty | `4` |
| back in `inorder(2)` | `1, 2` | print 2; go right to `5` | `4 2` |
| `inorder(5)` | `1, 2, 5` | left is empty; print 5; right is empty | `4 2 5` |
| back in `inorder(1)` | `1` | print 1; go right to `3` | `4 2 5 1` |
| `inorder(3)` | `1, 3` | left is empty; print 3; go right to `6` | `4 2 5 1 3` |
| `inorder(6)` | `1, 3, 6` | left is empty; print 6; right is empty | `4 2 5 1 3 6` |

Use it for: reading a **binary search tree** in sorted order. In a binary search tree (coming later in the course), every value in a node's left subtree is smaller than the node and every value in its right subtree is larger, so left, root, right lists the values from smallest to largest.

### Preorder

```cpp
void preorder(Node* root) {
    if (!root) return;
    cout << root->val << " ";
    preorder(root->left);
    preorder(root->right);
}
```

Visit order: root, left, right. On the sample tree it prints **1 2 4 5 3 6**.

Use it for: **copying or serializing** a tree (writing it out to rebuild later). Preorder reaches every parent before its children, so when you copy, each parent node already exists by the time you create and attach its children. To serialize, the output must also mark each missing child (for example with a `#` for every `nullptr`), because the values alone don't fix the shape, as section 9 shows.

### Postorder and freeing a tree

```cpp
void postorder(Node* root) {
    if (!root) return;
    postorder(root->left);
    postorder(root->right);
    cout << root->val << " ";
}

// The same order frees a tree safely
void freeTree(Node* root) {
    if (!root) return;
    freeTree(root->left);
    freeTree(root->right);
    delete root;
}
```

Visit order: left, right, root. On the sample tree it prints **4 5 2 6 3 1**.

Use it for: **deleting a tree** and **evaluating expression trees** (section 8). A node is handled only after both its subtrees are done, which is exactly what deletion needs.

> [!danger] Deleting the root first loses the children
> If you `delete root` before freeing its subtrees, the next line reads `root->left` from memory you just gave back: undefined behavior. Postorder avoids the problem, because the children are gone before their parent is deleted, so no pointer is ever read from a deleted node.
>
> ```cpp
> void freeTreeWrong(Node* root) {
>     if (!root) return;
>     delete root;
>     freeTreeWrong(root->left);    // reads a deleted node
>     freeTreeWrong(root->right);
> }
> ```

### Level order

The three orders above go deep along one branch before moving to the next (**depth-first**). **Level order** goes across instead: it visits level 1, then all of level 2 from left to right, then level 3, and so on (**breadth-first**). On the sample tree that is `1`, then `2 3`, then `4 5 6`.

Recursion can't do this directly, because the next node to visit is often on a different branch. A queue ([[Lecture 5 - Queue]]) can: nodes leave in the order they joined, and children always join after every node of their parent's level.

```cpp
void levelOrder(Node* root) {
    if (!root) return;
    queue<Node*> q;
    q.push(root);
    while (!q.empty()) {
        int size = q.size();             // how many nodes are on this level
        for (int i = 0; i < size; i++) {
            Node* cur = q.front(); q.pop();
            cout << cur->val << " ";
            if (cur->left) q.push(cur->left);
            if (cur->right) q.push(cur->right);
        }
        cout << "\n";                    // one line per level
    }
}
```

At the start of each pass of the `while` loop, the queue holds exactly one level. Saving `q.size()` before the `for` loop fixes how many nodes belong to that level, so the children pushed during the loop wait for the next pass. The output is one line per level:

| Pass | Queue at start (front to rear) | `size` | Printed line | Queue at end |
|---|---|---|---|---|
| 1 | `1` | 1 | `1` | `2, 3` |
| 2 | `2, 3` | 2 | `2 3` | `4, 5, 6` |
| 3 | `4, 5, 6` | 3 | `4 5 6` | empty |

> [!question]- Trace it: if the `for` loop used `i < q.size()` instead of the saved `size`, what would it print on the sample tree?
> Three lines, `1 2 3`, then `4 5`, then `6`. `q.size()` is re-read on every check, so the bound moves: in the first pass, popping `1` and pushing `2` and `3` lets the loop run into level 2, and in the second pass, popping without pushing makes it stop before `6`. The nodes still come out in level order, but the line breaks land in the wrong places.

### Iterative inorder

A recursive traversal uses the run-time stack to remember the nodes it still has to come back to. On a very deep tree, say a chain of a million nodes, that is a million pending calls, which can overflow the run-time stack. The iterative version keeps those nodes on an explicit `std::stack` ([[Lecture 4 - Stack]]) instead, which lives on the heap and can grow much larger.

```cpp
void inorderIterative(Node* root) {
    stack<Node*> st;
    Node* cur = root;
    while (cur || !st.empty()) {
        while (cur) {              // go as far left as possible, remembering the path
            st.push(cur);
            cur = cur->left;
        }
        cur = st.top(); st.pop();  // the leftmost node not yet visited
        cout << cur->val << " ";
        cur = cur->right;          // then handle its right subtree
    }
}
```

The inner loop walks left, pushing every node it passes; those are the nodes still waiting for their "root" moment. When it hits `nullptr`, the top of the stack is the leftmost unvisited node: print it, then move to its right subtree and repeat. The outer loop runs while there is either a subtree to explore (`cur`) or a node waiting on the stack.

| Step | Action | Stack (bottom to top) | `cur` after | Printed so far |
|---|---|---|---|---|
| 1 | push 1, 2, 4 walking left | `1, 2, 4` | `nullptr` | |
| 2 | pop 4, print, go right | `1, 2` | `nullptr` | `4` |
| 3 | pop 2, print, go right | `1` | `5` | `4 2` |
| 4 | push 5 | `1, 5` | `nullptr` | `4 2` |
| 5 | pop 5, print, go right | `1` | `nullptr` | `4 2 5` |
| 6 | pop 1, print, go right | empty | `3` | `4 2 5 1` |
| 7 | push 3 | `3` | `nullptr` | `4 2 5 1` |
| 8 | pop 3, print, go right | empty | `6` | `4 2 5 1 3` |
| 9 | push 6 | `6` | `nullptr` | `4 2 5 1 3` |
| 10 | pop 6, print, go right | empty | `nullptr` | `4 2 5 1 3 6` |

After step 10, `cur` is `nullptr` and the stack is empty, so the outer loop stops. The output matches the recursive `inorder`.

### The whole program

Here is the sample tree with every traversal in one program. The `Node` constructor is the one added in section 6.

```cpp
#include <iostream>
#include <queue>
#include <stack>
using namespace std;

struct Node {
    int val;
    Node* left;
    Node* right;
    Node(int v) : val(v), left(nullptr), right(nullptr) {}
};

void preorder(Node* root) {
    if (!root) return;
    cout << root->val << " ";
    preorder(root->left);
    preorder(root->right);
}

void inorder(Node* root) {
    if (!root) return;
    inorder(root->left);
    cout << root->val << " ";
    inorder(root->right);
}

void postorder(Node* root) {
    if (!root) return;
    postorder(root->left);
    postorder(root->right);
    cout << root->val << " ";
}

void levelOrder(Node* root) {
    if (!root) return;
    queue<Node*> q;
    q.push(root);
    while (!q.empty()) {
        int size = q.size();
        for (int i = 0; i < size; i++) {
            Node* cur = q.front(); q.pop();
            cout << cur->val << " ";
            if (cur->left) q.push(cur->left);
            if (cur->right) q.push(cur->right);
        }
        cout << "\n";
    }
}

void inorderIterative(Node* root) {
    stack<Node*> st;
    Node* cur = root;
    while (cur || !st.empty()) {
        while (cur) {
            st.push(cur);
            cur = cur->left;
        }
        cur = st.top(); st.pop();
        cout << cur->val << " ";
        cur = cur->right;
    }
}

void freeTree(Node* root) {
    if (!root) return;
    freeTree(root->left);
    freeTree(root->right);
    delete root;
}

int main() {
    Node* root = new Node(1);
    root->left = new Node(2);
    root->right = new Node(3);
    root->left->left = new Node(4);
    root->left->right = new Node(5);
    root->right->right = new Node(6);

    preorder(root);         cout << "\n";   // 1 2 4 5 3 6
    inorder(root);          cout << "\n";   // 4 2 5 1 3 6
    postorder(root);        cout << "\n";   // 4 5 2 6 3 1
    inorderIterative(root); cout << "\n";   // 4 2 5 1 3 6
    levelOrder(root);                       // 1 / 2 3 / 4 5 6, one level per line

    freeTree(root);
    root = nullptr;
}
```

### What a traversal costs (addition)

Every traversal visits each of the n nodes once and does a constant amount of work per visit, so each one takes **O(n)** time. The extra memory differs:

| Traversal | Extra memory | Why |
|---|---|---|
| Recursive preorder, inorder, postorder | O(h) | One pending call per level of the current path, h = height |
| Iterative inorder | O(h) | The stack holds the current path's nodes |
| Level order | O(w) | The queue holds the rest of one level plus the children already pushed from the next, at most 2w nodes, where w = the widest level's size |

For a balanced tree, h is small (about log₂ n) but the widest level can hold about half the nodes, so w is O(n); for a chain of n nodes it flips: h = n and w = 1.

---

## Cheat sheet

- **Tree**: nodes linked by edges, one **root**, every other node has exactly **one parent**, so exactly one path from the root to each node. A nonempty tree with n nodes has **n − 1 edges**.
- **Terms**: parent, child, siblings (same parent), **leaf** (no children), internal node (has a child), ancestors (path up to the root), descendants, **subtree** (a node plus all its descendants).
- **Binary tree**: at most two children, **left and right are different positions**. Root is **level 1**; **height** = largest level. Level L holds at most **2^(L − 1)** nodes; height h holds at most **2^h − 1**.
- **Shapes**: **full** = every node has 0 or 2 children; **perfect** = full and every level filled; **balanced** = subtree heights differ by at most 1 at every node; **complete** = levels full except the last, which fills from the left with no gaps. Perfect implies all the others; a full tree can be unbalanced.
- **Linked node**: `struct Node { int val; Node* left; Node* right; Node(int v) : val(v), left(nullptr), right(nullptr) {} };` A missing child is `nullptr`.
- **Array (complete tree of n nodes, root at index 0)**: child positions of `i` are **2i + 1** and **2i + 2** (a child exists only if its position is less than n), parent at **floor((i − 1) / 2)** for `i > 0`.
- **Traversals** (left always before right): **preorder** root, left, right; **inorder** left, root, right; **postorder** left, right, root. Each recursive function starts with `if (!root) return;` and places the visit before, between or after the two calls. On the example tree (`a` to `f`): pre `a b d e c f`, in `d b e a f c`, post `d e b f c a`.
- **Uses**: inorder reads a binary search tree in sorted order; preorder copies or serializes; postorder frees a tree (`freeTree`) and evaluates expression trees.
- **Expression tree**: operators inside, operands at the leaves. Preorder = prefix, postorder = postfix, inorder = infix (needs parentheses). `(A − (B × C)) + D` → prefix `+ − A × B C D`, postfix `A B C × − D +`.
- **Rebuild from preorder + inorder**: preorder's first entry is the root; it splits inorder into left and right groups; the left group's size k says the next k preorder entries are the left subtree. Recurse on each group.
- **Level order**: queue, push the root; each pass saves `size = q.size()`, pops that many nodes, prints them and pushes their children. **Iterative inorder**: stack, push while going left, pop and print, then go right.
- **Cost**: every traversal is O(n) time; recursion and iterative inorder use O(h) extra space, level order O(widest level).

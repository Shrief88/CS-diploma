---
tags: [cs505, cpp, trees, problem-solving]
course: "CS505"
lecture: 6
date: 2026-12-17
---
# Lecture 6: Problem solving

## The Node used below

The programs use the linked node from [[Lecture 6 - Trees]]. A missing child is `nullptr`. The examples that only read a tree link local variables by address. The deletion and rebuilding examples allocate nodes with `new` and release them with `freeTree`.

```cpp
struct Node {
    int val;
    Node* left;
    Node* right;
    Node(int v) : val(v), left(nullptr), right(nullptr) {}
};
```

## Which stack and queue to use in your answer

| Course stack ADT (`Stackt` / `StackL`) | `std::stack<Node*>` | Course queue ADT (`Queuet` / `QueueL`) | `std::queue<Node*>` |
|---|---|---|---|
| `stackIsEmpty()` | `empty()` | `queueIsEmpty()` | `empty()` |
| `push(node)` | `push(node)` | `enqueue(node)` | `push(node)` |
| `stackTop(node)` | `node = top()` | `queueFront(node)` | `node = front()` |
| `pop(node)` | `node = top(); pop();` | `dequeue(node)` | `node = front(); pop();` |
| No corresponding operation | `size()` | `queueLength()` | `size()` |

See [[Lecture 4 - Problem Solving]] and [[Lecture 5 - Problem Solving]] for stack and queue operations.

> [!warning] Check for an empty container first
> Calling `top()`, `front()`, or `pop()` on an empty container is undefined behavior. In the programs below, the loop conditions and push steps ensure a node is available before you read or remove it.

---

## Problem patterns

Let `n` be the number of nodes, `h` the height, and `w` the width of the widest level. For Same tree, `n₁` and `n₂` are the node counts and `h₁` and `h₂` are the heights of the first and second trees, respectively. The last column excludes the nodes allocated for the rebuilt tree.

| Problem | Core idea | Time / extra space |
|---|---|---|
| Read paths, levels and shape | Follow parent-child links and count levels from 1 | By hand |
| Look up array positions | Compute indices from a node's position | O(1) / O(1) per lookup |
| Trace the three recursive traversals | Move the visit before, between, or after the recursive calls | O(n) / O(h) |
| Free a tree | Delete each node after its subtrees | O(n) / O(h) |
| Maximum depth of binary tree | Return one plus the greater child height | O(n) / O(h) |
| Same tree | Compare corresponding nodes and missing children | O(min(n₁, n₂) + 1) / O(min(h₁, h₂) + 1) |
| Path sum | Pass the remaining sum down to a leaf | O(n) / O(h) |
| Print an expression in prefix and postfix | Visit operators before or after their operands | O(n) / O(h) |
| Level order with a queue | Save the size of the current level before pushing children | O(n) / O(w) |
| Iterative inorder with a stack | Save nodes while going left and return to them from the stack | O(n) / O(h) |
| Diameter of a binary tree | Combine both child heights at each possible turning point | O(n) / O(h) |
| Rebuild from preorder and inorder | Take the next preorder value and split the inorder range | O(n²) worst case / O(h) |

> [!tip] When to reach for a tree
> Look for parent-child relationships, nested expressions, or levels that group items by distance from a root. A linear structure fits when each item has at most one successor.

> [!tip] What does each call have to return?
> For a subtree result like height, decide what an empty subtree returns before you write the recursive case. For a path question like Path sum, decide what each child receives from its parent and which nodes are allowed to finish the path.

---

## Problems

### Read paths, levels and shape (slides)

> "Given the lettered tree, find the path from `a` to `e`, identify the subtree rooted at `b`, and decide where the next node would go if the tree stays complete."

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

| Step | What you inspect | Result |
|---|---|---|
| 1 | Start at `a` and follow the links to `e` | `a → b → e`, three nodes and two edges |
| 2 | Read the links below `b` | `d` and `e` are siblings. With `b` they form its subtree. |
| 3 | Count each node with a parent | Five edges for six nodes. The root `a` has no parent. |
| 4 | List each level from left to right | Level 1 has `a`, level 2 has `b, c`, and level 3 has `d, e, f`. The height is 3. |
| 5 | Find the first missing slot on level 3 | The tree is complete, and the next node would be the right child of `c`. |

The leaves are `d`, `e`, and `f`. Using the shape rules in [[Lecture 6 - Trees]] (section 5), the tree is height-balanced because the child heights differ by at most one at each node. It fails the full tree rule at `c`, which has only one child, and the perfect tree rule on level 3, which has only three of its four possible nodes.

### Look up array positions (slides)

> "Store the complete lettered tree in a zero-based array and find the children of `b` and `c` and the parent of `f`."

The level order gives the array `[a, b, c, d, e, f]`. Using the index formulas in [[Lecture 6 - Trees]] (section 6), check `2*i + 1` and `2*i + 2` for the children of the node at index `i`. For a non-root node, integer division gives its parent at `(i - 1) / 2`.

| Node | Index | Position calculation | Result |
|---|---|---|---|
| `b` | 1 | `2*1 + 1 = 3`, `2*1 + 2 = 4` | Children `d` and `e` |
| `c` | 2 | `2*2 + 1 = 5`, `2*2 + 2 = 6` | Left child `f`. Index 6 is outside the array. |
| `f` | 5 | `(5 - 1) / 2 = 2` | Parent `c` |

The possible child positions of index 3 are 7 and 8. In a larger complete tree with a node at index 8, its parent index would be `(8 - 1) / 2 = 3`.

### Trace the three recursive traversals (slides)

> "Write the preorder, inorder, and postorder of the lettered tree."

Start with the left subtree rooted at `b` and the right subtree rooted at `c`. Each order visits the left subtree before the right subtree. Use the traversal rules in [[Lecture 6 - Trees]] (section 7) to place `a` relative to those two groups.

| Order | Left subtree output | Right subtree output | Full output |
|---|---|---|---|
| Preorder | `b d e` | `c f` | `a b d e c f` |
| Inorder | `d b e` | `f c` | `d b e a f c` |
| Postorder | `d e b` | `f c` | `d e b f c a` |

The program uses the numbered tree from the slides. In this tree, `6` is the **right** child of `3`.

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

```cpp
#include <iostream>

struct Node {
    int val;
    Node* left;
    Node* right;
    Node(int v) : val(v), left(nullptr), right(nullptr) {}
};

void preorder(Node* root) {
    if (!root) return;
    std::cout << root->val << " ";
    preorder(root->left);
    preorder(root->right);
}

void inorder(Node* root) {
    if (!root) return;
    inorder(root->left);
    std::cout << root->val << " ";
    inorder(root->right);
}

void postorder(Node* root) {
    if (!root) return;
    postorder(root->left);
    postorder(root->right);
    std::cout << root->val << " ";
}

int main() {
    Node one(1), two(2), three(3), four(4), five(5), six(6);
    one.left = &two;
    one.right = &three;
    two.left = &four;
    two.right = &five;
    three.right = &six;

    preorder(&one);
    std::cout << '\n';
    inorder(&one);
    std::cout << '\n';
    postorder(&one);
    std::cout << '\n';
}
```

On the numbered tree, the three lines are `1 2 4 5 3 6`, `4 2 5 1 3 6`, and `4 5 2 6 3 1`. Each traversal prints nothing for an empty tree and prints the root once for a single node.

### Free a tree (slides)

> "Release all nodes of the numbered tree, assuming each was allocated with `new`."

You need a node's links until both recursive calls have received them. Delete the node after those calls return, following the postorder deletion in [[Lecture 6 - Trees]] (section 10).

```cpp
struct Node {
    int val;
    Node* left;
    Node* right;
    Node(int v) : val(v), left(nullptr), right(nullptr) {}
};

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

    freeTree(root);
    root = nullptr;
}
```

| Step | Node deleted | Why deletion can happen now |
|---|---|---|
| 1 | `4` | Both children are empty. |
| 2 | `5` | Both children are empty. |
| 3 | `2` | Its children `4` and `5` are gone. |
| 4 | `6` | Both children are empty. |
| 5 | `3` | Its left child was empty and its right child `6` is gone. |
| 6 | `1` | Its two subtrees are gone. |

> [!danger] Clear the caller's root pointer
> `freeTree(root)` takes the pointer by value. Set the caller's `root = nullptr` afterward so you cannot accidentally follow a pointer to the deleted root.

### Maximum depth of binary tree (LeetCode 104)

> "Return the number of nodes on the longest path from the root to a leaf."

Use the height convention in [[Lecture 6 - Trees]] (section 4). An empty subtree contributes 0, so a leaf contributes 1. At an internal node, add 1 for the node itself to the taller child height.

```cpp
#include <algorithm>
#include <iostream>

struct Node {
    int val;
    Node* left;
    Node* right;
    Node(int v) : val(v), left(nullptr), right(nullptr) {}
};

int maxDepth(Node* root) {
    if (!root) return 0;
    int left = maxDepth(root->left);
    int right = maxDepth(root->right);
    return 1 + std::max(left, right);
}

int main() {
    Node root(7), left(4), leaf(2);
    root.left = &left;
    left.right = &leaf;
    std::cout << maxDepth(&root) << '\n';
}
```

For the chain `7 → 4 → 2`, the answer is 3. The calls return in this order, with empty subtree calls omitted.

| Node | Left height | Right height | Returns |
|---|---|---|---|
| `2` | 0 | 0 | 1 |
| `4` | 0 | 1 | 2 |
| `7` | 2 | 0 | 3 |

### Same tree (LeetCode 100)

> "Check whether two binary trees have equal values at all the same positions."

Compare the roots, then compare left with left and right with right. If either pointer is empty, the pair matches only when both pointers are empty. This checks shape even when values repeat.

```cpp
#include <iostream>

struct Node {
    int val;
    Node* left;
    Node* right;
    Node(int v) : val(v), left(nullptr), right(nullptr) {}
};

bool isSameTree(Node* p, Node* q) {
    if (!p || !q) return p == q;
    if (p->val != q->val) return false;

    return isSameTree(p->left, q->left)
        && isSameTree(p->right, q->right);
}

int main() {
    Node p(1), q(1), pChild(2), qChild(2);
    p.left = &pChild;
    q.right = &qChild;

    std::cout << std::boolalpha << isSameTree(&p, &q) << '\n';
}
```

| Step | First tree | Second tree | Result |
|---|---|---|---|
| 1 | Root `1` | Root `1` | Values match. Compare the left children. |
| 2 | Left child `2` | Left child `nullptr` | Return `false`. The right children can be skipped. |

Both trees print `1 2` in preorder. Comparing the missing child positions catches the difference.

### Path sum (LeetCode 112)

> "Check whether some path from the root to a leaf has values that add up to the target."

Subtract the current node's value before passing the remaining sum to either child. A leaf succeeds when its value leaves a remainder of 0. An empty tree has no path.

```cpp
#include <iostream>

struct Node {
    int val;
    Node* left;
    Node* right;
    Node(int v) : val(v), left(nullptr), right(nullptr) {}
};

bool hasPathSum(Node* root, long long remaining) {
    if (!root) return false;
    remaining -= root->val;

    if (!root->left && !root->right) return remaining == 0;

    return hasPathSum(root->left, remaining)
        || hasPathSum(root->right, remaining);
}

int main() {
    Node root(5), left(4), right(8), leaf(-2);
    root.left = &left;
    root.right = &right;
    left.left = &leaf;

    std::cout << std::boolalpha << hasPathSum(&root, 7) << '\n';
}
```

| Node | Remaining on entry | Remaining after subtracting | Action |
|---|---|---|---|
| `5` | 7 | 2 | Try the left subtree. |
| `4` | 2 | −2 | Keep going. This node has a child. |
| `-2` | −2 | 0 | Return `true` at the leaf. |

The program prints `true` for `5 → 4 → -2`. Target 9 gives `false` because the path `5 → 4` ends at an internal node.

> [!warning] A negative remainder can still reach zero
> A later node with a negative value can bring the remainder back to zero. Only check for a match when you reach a leaf.

### Print an expression in prefix and postfix (slides)

> "Write the prefix and postfix strings for `(A − (B × C)) + D`."

```mermaid
flowchart TD
    plus(("+")) --- minus(("−"))
    plus --- D((D))
    minus --- A((A))
    minus --- times(("×"))
    times --- B((B))
    times --- C((C))
```

Apply the expression-tree traversals in [[Lecture 6 - Trees]] (section 8). In preorder, print each operator before its operands to get prefix. In postorder, print it after both operands to get postfix.

| Visit | Prefix (preorder) | Postfix (postorder) |
|---|---|---|
| 1 | `+` | `A` |
| 2 | `−` | `B` |
| 3 | `A` | `C` |
| 4 | `×` | `×` |
| 5 | `B` | `−` |
| 6 | `C` | `D` |
| 7 | `D` | `+` |

Prefix is `+ − A × B C D`. Postfix is `A B C × − D +`. Compare the postorder with the stack-based postfix evaluator in [[Lecture 4 - Problem Solving]].

You can also evaluate the tree directly by returning each subtree's value before applying its operator. This version stores character tokens in `Node::val`, with single digits for leaves and binary operators `+`, `-`, and `*` at internal nodes. For subtraction, keep the two child values in order so you compute `left - right`.

```cpp
#include <iostream>
#include <stdexcept>

struct Node {
    int val;
    Node* left;
    Node* right;
    Node(int v) : val(v), left(nullptr), right(nullptr) {}
};

int evaluate(Node* root) {
    if (!root) throw std::invalid_argument("empty expression tree");
    if (!root->left && !root->right) return root->val - '0';

    int left = evaluate(root->left);
    int right = evaluate(root->right);
    switch (root->val) {
        case '+': return left + right;
        case '-': return left - right;
        case '*': return left * right;
        default: throw std::invalid_argument("unknown operator");
    }
}

int main() {
    Node plus('+'), minus('-'), times('*');
    Node a('8'), b('2'), c('3'), d('1');
    plus.left = &minus;
    plus.right = &d;
    minus.left = &a;
    minus.right = &times;
    times.left = &b;
    times.right = &c;

    std::cout << evaluate(&plus) << '\n';
}
```

| Operator reached in postorder | Left operand | Right operand | Result |
|---|---|---|---|
| `×` | 2 | 3 | 6 |
| `−` | 8 | 6 | 2 |
| `+` | 2 | 1 | 3 |

### Level order with a queue (slides)

> "Print one line per level of the numbered tree, from left to right."

Use the saved queue size from the level-order traversal in [[Lecture 6 - Trees]] (section 10). At the start of each pass, save the number of nodes in the queue and process just that many nodes. Push each node's left child before its right child so the next level is ready in the correct order.

```cpp
#include <iostream>
#include <queue>

struct Node {
    int val;
    Node* left;
    Node* right;
    Node(int v) : val(v), left(nullptr), right(nullptr) {}
};

void levelOrder(Node* root) {
    if (!root) return;
    std::queue<Node*> q;
    q.push(root);
    while (!q.empty()) {
        int size = q.size();
        for (int i = 0; i < size; i++) {
            Node* cur = q.front();
            q.pop();
            std::cout << cur->val << " ";
            if (cur->left) q.push(cur->left);
            if (cur->right) q.push(cur->right);
        }
        std::cout << '\n';
    }
}

int main() {
    Node one(1), two(2), three(3), four(4), five(5), six(6);
    one.left = &two;
    one.right = &three;
    two.left = &four;
    two.right = &five;
    three.right = &six;

    levelOrder(&one);
}
```

The initial queue contains `1`. Each row shows the queue after processing one node. The queue can hold nodes from two adjacent levels at once, so it holds at most `2w` nodes.

| Level | Saved size | Node printed | Queue after adding children (front to rear) | Line so far |
|---|---|---|---|---|
| 1 | 1 | `1` | `2, 3` | `1` |
| 2 | 2 | `2` | `3, 4, 5` | `2` |
| 2 | 2 | `3` | `4, 5, 6` | `2 3` |
| 3 | 3 | `4` | `5, 6` | `4` |
| 3 | 3 | `5` | `6` | `4 5` |
| 3 | 3 | `6` | empty | `4 5 6` |

> [!warning] Keep the level size fixed
> Using `i < q.size()` in the loop would read a different bound as you pop nodes and push their children. After processing `1`, for example, the queue already contains two nodes from level 2.

### Iterative inorder with a stack (slides)

> "Print the numbered tree in inorder without recursive calls."

Follow the iterative inorder traversal in [[Lecture 6 - Trees]] (section 10). Push nodes while following left links. When you run out of left links, pop the most recent node, print its value, and make its right child the next subtree to explore. When the outer loop begins with `cur == nullptr`, its condition guarantees a saved node. Otherwise the inner loop pushes at least one before you call `top()`.

```cpp
#include <iostream>
#include <stack>

struct Node {
    int val;
    Node* left;
    Node* right;
    Node(int v) : val(v), left(nullptr), right(nullptr) {}
};

void inorderIterative(Node* root) {
    std::stack<Node*> st;
    Node* cur = root;
    while (cur || !st.empty()) {
        while (cur) {
            st.push(cur);
            cur = cur->left;
        }
        cur = st.top();
        st.pop();
        std::cout << cur->val << " ";
        cur = cur->right;
    }
}

int main() {
    Node one(1), two(2), three(3), four(4), five(5), six(6);
    one.left = &two;
    one.right = &three;
    two.left = &four;
    two.right = &five;
    three.right = &six;

    inorderIterative(&one);
    std::cout << '\n';
}
```

Start with `cur = 1` and an empty stack.

| Action | Stack after (bottom to top) | `cur` after | Output so far |
|---|---|---|---|
| Push `1` and go left | `1` | `2` | empty |
| Push `2` and go left | `1, 2` | `4` | empty |
| Push `4` and go left | `1, 2, 4` | `nullptr` | empty |
| Pop and print `4`, then go right | `1, 2` | `nullptr` | `4` |
| Pop and print `2`, then go right | `1` | `5` | `4 2` |
| Push `5` and go left | `1, 5` | `nullptr` | `4 2` |
| Pop and print `5`, then go right | `1` | `nullptr` | `4 2 5` |
| Pop and print `1`, then go right | empty | `3` | `4 2 5 1` |
| Push `3` and go left | `3` | `nullptr` | `4 2 5 1` |
| Pop and print `3`, then go right | empty | `6` | `4 2 5 1 3` |
| Push `6` and go left | `6` | `nullptr` | `4 2 5 1 3` |
| Pop and print `6`, then go right | empty | `nullptr` | `4 2 5 1 3 6` |

### Diameter of a binary tree (LeetCode 543)

> "Find the longest path between any two nodes and return its length in edges."

At any node, the longest path that turns there reaches as far as possible into each child subtree. With the height convention from [[Lecture 6 - Trees]] (section 4), the left height gives the number of edges from the current node down the left arm, including the edge to its left child. The right height works the same way, so the candidate length is `left + right`. Each call records that candidate and returns the height of its own subtree to its parent.

```cpp
#include <algorithm>
#include <iostream>

struct Node {
    int val;
    Node* left;
    Node* right;
    Node(int v) : val(v), left(nullptr), right(nullptr) {}
};

int height(Node* root, int& best) {
    if (!root) return 0;
    int left = height(root->left, best);
    int right = height(root->right, best);
    best = std::max(best, left + right);
    return 1 + std::max(left, right);
}

int diameterOfBinaryTree(Node* root) {
    int best = 0;
    height(root, best);
    return best;
}

int main() {
    Node one(1), two(2), three(3), four(4), five(5), six(6);
    one.left = &two;
    two.left = &three;
    two.right = &four;
    three.left = &five;
    four.right = &six;

    std::cout << diameterOfBinaryTree(&one) << '\n';
}
```

Empty subtrees return 0. The other calls finish in this order.

| Node | Left height | Right height | Candidate (edges) | Best so far | Height returned |
|---|---|---|---|---|---|
| `5` | 0 | 0 | 0 | 0 | 1 |
| `3` | 1 | 0 | 1 | 1 | 2 |
| `6` | 0 | 0 | 0 | 1 | 1 |
| `4` | 0 | 1 | 1 | 1 | 2 |
| `2` | 2 | 2 | 4 | 4 | 3 |
| `1` | 3 | 0 | 3 | 4 | 4 |

The program prints `4` for the path `5 → 3 → 2 → 4 → 6`. A single node has height 1 and diameter 0.

### Rebuild from preorder and inorder (slides, LeetCode 105)

> "Rebuild the binary tree given its preorder and inorder traversals. Assume the two lists are valid traversals of the same tree and every value is distinct."

Use the traversal fingerprints in [[Lecture 6 - Trees]] (section 9). Preorder tells you the root of the current subtree. Its location in inorder separates the left subtree from the right subtree. Build the left subtree first so it consumes exactly its entries from preorder. The next unused entry then starts the right subtree.

```text
Preorder  F B A D C E G I H
Inorder   A B C D E F G H I
```

Read down the table in the order the program creates nodes. Calls on empty ranges return immediately and leave the preorder index where it is.

| Next preorder value | Current inorder group | Left group | Right group | Where it goes |
|---|---|---|---|---|
| `F` | `A B C D E F G H I` | `A B C D E` | `G H I` | Root |
| `B` | `A B C D E` | `A` | `C D E` | Left of `F` |
| `A` | `A` | empty | empty | Left of `B` |
| `D` | `C D E` | `C` | `E` | Right of `B` |
| `C` | `C` | empty | empty | Left of `D` |
| `E` | `E` | empty | empty | Right of `D` |
| `G` | `G H I` | empty | `H I` | Right of `F` |
| `I` | `H I` | `H` | empty | Right of `G` |
| `H` | `H` | empty | empty | Left of `I` |

The code carries one preorder index by reference. An inorder range `[first, last)` includes `first` and stops before `last`. This gives the left range `[first, split)` and the right range `[split + 1, last)`. The search for `split` scans only the current range. On a chain whose roots are all at the end of their ranges, the scans can add up to n + (n − 1) + ... + 1 comparisons.

```cpp
#include <cstddef>
#include <iostream>
#include <vector>

struct Node {
    int val;
    Node* left;
    Node* right;
    Node(int v) : val(v), left(nullptr), right(nullptr) {}
};

Node* buildSubtree(const std::vector<int>& pre, const std::vector<int>& in,
                   std::size_t& next, std::size_t first, std::size_t last) {
    if (first == last) return nullptr;

    int value = pre[next++];
    std::size_t split = first;
    while (in[split] != value) {
        ++split;
    }

    Node* root = new Node(value);
    root->left = buildSubtree(pre, in, next, first, split);
    root->right = buildSubtree(pre, in, next, split + 1, last);
    return root;
}

Node* buildTree(const std::vector<int>& pre, const std::vector<int>& in) {
    std::size_t next = 0;
    return buildSubtree(pre, in, next, 0, in.size());
}

void freeTree(Node* root) {
    if (!root) return;
    freeTree(root->left);
    freeTree(root->right);
    delete root;
}

int main() {
    const std::vector<int> pre{'F', 'B', 'A', 'D', 'C', 'E', 'G', 'I', 'H'};
    const std::vector<int> in{'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'};
    Node* root = buildTree(pre, in);

    Node* cur = root;
    std::cout << static_cast<char>(cur->val);
    cur = cur->right;
    std::cout << ' ' << static_cast<char>(cur->val);
    cur = cur->right;
    std::cout << ' ' << static_cast<char>(cur->val);
    cur = cur->left;
    std::cout << ' ' << static_cast<char>(cur->val) << '\n';

    freeTree(root);
    root = nullptr;
}
```

The program prints `F G I H`, following right, right, then left. To check the entire tree, run preorder and inorder again and compare both lists to the input. A postorder check gives `A C E D B H I G F`.

> [!tip] How to trace these by hand
> Draw each node as a circle with explicit left and right branches so a one-child node clearly shows which side its child is on. For bottom-up recursion, write each subtree's return value beside its root as calls finish. For level order or iterative inorder, track the queue (front to rear) or stack (bottom to top) row by row. Always test an empty tree, a single node, a chain with only left or only right children, and negative values when summing paths.

---

## Cheat sheet

- **Choose when to visit**: Put the visit before, between, or after the two child calls for preorder, inorder, or postorder. Postorder is also where you can safely put `delete root`.
- **Combine results on the way back up**: Use `1 + std::max(left, right)` for height, starting at 0 for an empty subtree. Use both child heights when a path can extend down both sides.
- **Compare matching positions**: For paired traversals, `if (!p || !q) return p == q;` checks the shape before you compare values.
- **Carry path state down**: Pass `remaining - root->val` to each child. Test for zero at a leaf when the path must reach a leaf.
- **Keep pending nodes in a container**: Save `q.size()` before processing a level. In iterative inorder, push on the left descent and continue with `cur = cur->right` after a pop and visit.
- **Split the range at the root**: Take `pre[next++]` and use its inorder position to split the range. Finish the left range before starting the right.

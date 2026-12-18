---
tags: [cs505, cpp, trees, problem-solving]
course: "CS505"
lecture: 6
date: 2026-12-17
source_hash: 679945f154c2
---
# المحاضرة 6: حل المسائل

## الـ Node اللي هنستخدمه تحت

البرامج هنا بتستخدم الـ linked node اللي في [[Lecture 6 - Trees]]. الـ child اللي مش موجود قيمته `nullptr`. الأمثلة اللي بتقرا الـ tree بس بتربط local variables ببعض عن طريق الـ address بتاعها. أما أمثلة المسح وإعادة البناء فبتحجز الـ nodes بـ `new` وبتمسحها بـ `freeTree`.

```cpp
struct Node {
    int val;
    Node* left;
    Node* right;
    Node(int v) : val(v), left(nullptr), right(nullptr) {}
};
```

## تستخدم أنهي stack وأنهي queue في إجابتك؟

| الـ stack بتاعة الكورس (`Stackt` أو `StackL`) | `std::stack<Node*>` | الـ queue بتاعة الكورس (`Queuet` أو `QueueL`) | `std::queue<Node*>` |
|---|---|---|---|
| `stackIsEmpty()` | `empty()` | `queueIsEmpty()` | `empty()` |
| `push(node)` | `push(node)` | `enqueue(node)` | `push(node)` |
| `stackTop(node)` | `node = top()` | `queueFront(node)` | `node = front()` |
| `pop(node)` | `node = top(); pop();` | `dequeue(node)` | `node = front(); pop();` |
| مفيش عملية مقابلة | `size()` | `queueLength()` | `size()` |

شوف [[Lecture 4 - Problem Solving]] و[[Lecture 5 - Problem Solving]] عشان تراجع عمليات الـ stack والـ queue.

> [!warning] اتأكد الأول إن الـ container مش فاضي
> لو ناديت `top()` أو `front()` أو `pop()` على container فاضي، ده undefined behavior. في البرامج اللي تحت، شروط الـ loops وخطوات الـ push بتضمن إن فيه node موجود قبل ما تقراه أو تشيله.

---

## أنماط المسائل

خلي `n` عدد الـ nodes، و`h` الـ height، و`w` عدد الـ nodes في أعرض level. في مسألة الـ trees المتطابقة، `n₁` و`n₂` هما عدد الـ nodes، و`h₁` و`h₂` هما الـ heights بتوع الـ tree الأولى والتانية بالترتيب. العمود الأخير مش بيحسب الـ nodes اللي بتتحجز للـ tree اللي بنبنيها تاني.

| المسألة | الفكرة الأساسية | الوقت / المساحة الإضافية |
|---|---|---|
| اقرا الـ paths والـ levels والشكل | امشي ورا الروابط بين كل parent والـ children بتوعه، وعدّ الـ levels من 1 | بالإيد |
| هات الأماكن في الـ array | احسب الـ indices من مكان الـ node | O(1) / O(1) لكل lookup |
| اعمل trace للتلات traversals الـ recursive | حرّك الزيارة قبل الـ recursive calls أو بينهم أو بعدهم | O(n) / O(h) |
| امسح الـ tree | امسح كل node بعد الـ subtrees بتاعته | O(n) / O(h) |
| أقصى depth للـ binary tree | رجّع واحد زائد أكبر height من الاتنين children | O(n) / O(h) |
| الـ trees المتطابقة | قارن الـ nodes اللي في نفس المكان والـ children اللي مش موجودين | O(min(n₁, n₂) + 1) / O(min(h₁, h₂) + 1) |
| مجموع الـ path | ابعت المجموع اللي فاضل لتحت لحد ما توصل لـ leaf | O(n) / O(h) |
| اطبع الـ expression بالـ prefix والـ postfix | زور كل operator قبل الـ operands بتوعه أو بعدهم | O(n) / O(h) |
| الـ level order باستخدام queue | احفظ حجم الـ level الحالي قبل ما تعمل push للـ children | O(n) / O(w) |
| الـ inorder الـ iterative باستخدام stack | احفظ الـ nodes وإنت نازل شمال وارجعلهم من الـ stack | O(n) / O(h) |
| الـ diameter بتاع الـ binary tree | اجمع الـ heights بتوع الاتنين children عند كل نقطة ممكن الـ path يلف عندها | O(n) / O(h) |
| ابني الـ tree تاني من الـ preorder والـ inorder | خد قيمة الـ preorder اللي عليها الدور وقسّم الـ range بتاع الـ inorder | O(n²) في أسوأ حالة / O(h) |

> [!tip] إمتى تفكر في tree؟
> دوّر على علاقات بين parent وchildren، أو expressions جوه بعض، أو levels بتجمّع الحاجات حسب بعدها عن الـ root. الـ data structure الـ linear بتناسب لما كل حاجة يبقى بعدها حاجة واحدة بالكتير.

> [!tip] كل call لازم ترجّع إيه؟
> لو النتيجة بتاعة subtree زي الـ height، حدد الـ subtree الفاضية بترجّع إيه قبل ما تكتب الـ recursive case. ولو السؤال عن path زي مسألة مجموع الـ path، حدد كل child بياخد إيه من الـ parent بتاعه، وأنهي nodes مسموح للـ path إنه يخلص عندها.

---

## المسائل

### اقرا الـ paths والـ levels والشكل (الـ slides)

> «في الـ tree اللي بالحروف، هات الـ path من `a` لـ `e`، وحدد الـ subtree اللي الـ root بتاعها `b`، وقول الـ node الجاي هيروح فين لو الـ tree هتفضل complete.»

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

| الخطوة | بتبص على إيه | النتيجة |
|---|---|---|
| 1 | ابدأ من `a` وامشي ورا الروابط لحد `e` | `a → b → e`، تلات nodes واتنين edges |
| 2 | اقرا الروابط اللي تحت `b` | `d` و`e` هما siblings. ومعاهم `b` بيكوّنوا الـ subtree بتاعته. |
| 3 | عدّ كل node ليه parent | 5 edges لـ 6 nodes. الـ root، اللي هو `a`، ملوش parent. |
| 4 | اكتب كل level من الشمال لليمين | الـ level 1 فيه `a`، والـ level 2 فيه `b, c`، والـ level 3 فيه `d, e, f`. والـ height قيمته 3. |
| 5 | دوّر على أول مكان فاضي في الـ level 3 | الـ tree دي complete، والـ node الجاي هيبقى الـ right child بتاع `c`. |

الـ leaves هي `d` و`e` و`f`. لو استخدمت قواعد الأشكال اللي في [[Lecture 6 - Trees]] (القسم 5)، الـ tree دي height-balanced عشان الفرق بين الـ heights بتوع الـ children عند كل node واحد بالكتير. وهي بتفشل في قاعدة الـ full عند `c`، عشان ليه child واحد بس، وبتفشل في قاعدة الـ perfect في الـ level 3، عشان فيه 3 nodes بس من 4 ممكنين.

### هات الأماكن في الـ array (الـ slides)

> «خزّن الـ tree اللي بالحروف، وهي complete، في array بتبدأ من صفر، وهات الـ children بتوع `b` و`c` والـ parent بتاع `f`.»

الـ level order بيديك الـ array دي: `[a, b, c, d, e, f]`. باستخدام معادلات الـ index اللي في [[Lecture 6 - Trees]] (القسم 6)، شيك على `2*i + 1` و`2*i + 2` عشان تلاقي الـ children بتوع الـ node اللي عند الـ index رقم `i`. ولأي node مش root، قسمة الـ integers بتديك الـ parent بتاعه عند `(i - 1) / 2`.

| الـ node | الـ index | حسبة المكان | النتيجة |
|---|---|---|---|
| `b` | 1 | `2*1 + 1 = 3` و`2*1 + 2 = 4` | الـ children هما `d` و`e` |
| `c` | 2 | `2*2 + 1 = 5` و`2*2 + 2 = 6` | الـ left child هو `f`. والـ index 6 برا الـ array. |
| `f` | 5 | `(5 - 1) / 2 = 2` | الـ parent هو `c` |

الأماكن الممكنة للـ children بتوع الـ index 3 هي 7 و8. ولو فيه complete tree أكبر فيها node عند الـ index 8، الـ index بتاع الـ parent بتاعه هيبقى `(8 - 1) / 2 = 3`.

### اعمل trace للتلات traversals الـ recursive (الـ slides)

> «اكتب الـ preorder والـ inorder والـ postorder بتوع الـ tree اللي بالحروف.»

ابدأ بالـ left subtree اللي الـ root بتاعها `b` والـ right subtree اللي الـ root بتاعها `c`. كل ترتيب بيزور الـ left subtree قبل الـ right subtree. استخدم قواعد الـ traversal اللي في [[Lecture 6 - Trees]] (القسم 7) عشان تحدد مكان `a` بالنسبة للمجموعتين دول.

| الترتيب | الـ output بتاع الـ left subtree | الـ output بتاع الـ right subtree | الـ output كله |
|---|---|---|---|
| Preorder | `b d e` | `c f` | `a b d e c f` |
| Inorder | `d b e` | `f c` | `d b e a f c` |
| Postorder | `d e b` | `f c` | `d e b f c a` |

البرنامج بيستخدم الـ tree اللي بالأرقام من الـ slides. في الـ tree دي، `6` هو الـ **right** child بتاع `3`.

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

على الـ tree اللي بالأرقام، التلات سطور هما `1 2 4 5 3 6`، و`4 2 5 1 3 6`، و`4 5 2 6 3 1`. كل traversal ما بيطبعش حاجة لو الـ tree فاضية، وبيطبع الـ root مرة واحدة لو فيها node واحد.

### امسح الـ tree (الـ slides)

> «امسح كل الـ nodes بتاعة الـ tree اللي بالأرقام، على افتراض إن كل واحد فيهم اتحجز بـ `new`.»

إنت محتاج الـ links بتاعة الـ node لحد ما الاتنين recursive calls ياخدوها. امسح الـ node بعد ما الـ calls دول يرجعوا، زي المسح بالـ postorder اللي في [[Lecture 6 - Trees]] (القسم 10).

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

| الخطوة | الـ node اللي اتمسح | ليه ينفع يتمسح دلوقتي |
|---|---|---|
| 1 | `4` | الاتنين children فاضيين. |
| 2 | `5` | الاتنين children فاضيين. |
| 3 | `2` | الـ children بتوعه، `4` و`5`، اتمسحوا خلاص. |
| 4 | `6` | الاتنين children فاضيين. |
| 5 | `3` | الـ left child بتاعه كان فاضي، والـ right child بتاعه، `6`، اتمسح خلاص. |
| 6 | `1` | الاتنين subtrees بتوعه اتمسحوا خلاص. |

> [!danger] صفّر الـ root pointer اللي عند الـ caller
> `freeTree(root)` بتاخد الـ pointer بالقيمة (by value)، يعني بتاخد نسخة منه. خلي `root = nullptr` عند الـ caller بعدها عشان ما تمشيش بالغلط ورا pointer بيشاور على الـ root اللي اتمسح.

### أقصى depth للـ binary tree (LeetCode 104)

> «رجّع عدد الـ nodes اللي على أطول path من الـ root لـ leaf.»

استخدم الـ convention بتاع الـ height اللي في [[Lecture 6 - Trees]] (القسم 4). الـ subtree الفاضية بتدي 0، فالـ leaf بتدي 1. وعند الـ internal node، زوّد 1 عشان الـ node نفسه على الـ height الأكبر من الاتنين children.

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

في الـ chain اللي هي `7 → 4 → 2`، الإجابة 3. الـ calls بترجع بالترتيب ده، من غير الـ calls اللي على subtrees فاضية.

| الـ node | الـ height الشمال | الـ height اليمين | بيرجّع |
|---|---|---|---|
| `2` | 0 | 0 | 1 |
| `4` | 0 | 1 | 2 |
| `7` | 2 | 0 | 3 |

### الـ trees المتطابقة (LeetCode 100)

> «شيك لو الاتنين binary trees فيهم نفس القيم في نفس الأماكن بالظبط.»

قارن الـ roots، وبعدين قارن الشمال بالشمال واليمين باليمين. لو أي pointer من الاتنين فاضي، الاتنين بيتطابقوا بس لو الاتنين فاضيين. وده بيشيك على الشكل كمان حتى لو القيم بتتكرر.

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

| الخطوة | الـ tree الأولى | الـ tree التانية | النتيجة |
|---|---|---|---|
| 1 | الـ root قيمته `1` | الـ root قيمته `1` | القيم متطابقة. قارن الـ left children. |
| 2 | الـ left child قيمته `2` | الـ left child هو `nullptr` | رجّع `false`. مش محتاج تقارن الـ right children. |

الاتنين trees بيطبعوا `1 2` في الـ preorder. مقارنة أماكن الـ children اللي مش موجودين هي اللي بتمسك الفرق.

### مجموع الـ path (LeetCode 112)

> «شيك لو فيه path من الـ root لـ leaf مجموع القيم اللي عليه بيساوي الـ target.»

اطرح قيمة الـ node الحالي قبل ما تبعت المجموع اللي فاضل لأي child. الـ leaf بتنجح لما قيمتها تخلي الباقي 0. والـ tree الفاضية مفيهاش أي path.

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

| الـ node | الباقي وإنت داخل | الباقي بعد الطرح | العملية |
|---|---|---|---|
| `5` | 7 | 2 | جرّب الـ left subtree. |
| `4` | 2 | −2 | كمّل. الـ node ده ليه child. |
| `-2` | −2 | 0 | رجّع `true` عند الـ leaf. |

البرنامج بيطبع `true` للـ path اللي هو `5 → 4 → -2`. ولو الـ target قيمته 9 بيطبع `false`، عشان الـ path اللي هو `5 → 4` بيخلص عند internal node.

> [!warning] الباقي السالب ممكن يرجع صفر
> لو فيه node بعد كده قيمته سالبة، ممكن يرجّع الباقي لصفر تاني. ما تشيكش على التطابق غير لما توصل لـ leaf.

### اطبع الـ expression بالـ prefix والـ postfix (الـ slides)

> «اكتب الـ prefix والـ postfix بتوع `(A − (B × C)) + D`.»

```mermaid
flowchart TD
    plus(("+")) --- minus(("−"))
    plus --- D((D))
    minus --- A((A))
    minus --- times(("×"))
    times --- B((B))
    times --- C((C))
```

طبّق الـ traversals بتاعة الـ expression tree اللي في [[Lecture 6 - Trees]] (القسم 8). في الـ preorder، اطبع كل operator قبل الـ operands بتوعه عشان يطلعلك prefix. وفي الـ postorder، اطبعه بعد الاتنين operands عشان يطلعلك postfix.

| الزيارة | الـ prefix (بالـ preorder) | الـ postfix (بالـ postorder) |
|---|---|---|
| 1 | `+` | `A` |
| 2 | `−` | `B` |
| 3 | `A` | `C` |
| 4 | `×` | `×` |
| 5 | `B` | `−` |
| 6 | `C` | `D` |
| 7 | `D` | `+` |

الـ prefix هو `+ − A × B C D`. والـ postfix هو `A B C × − D +`. قارن الـ postorder بالـ evaluator اللي بيستخدم stack عشان يحسب الـ postfix في [[Lecture 4 - Problem Solving]].

تقدر كمان تحسب قيمة الـ tree على طول، إنك ترجّع قيمة كل subtree قبل ما تطبّق الـ operator بتاع الـ node. النسخة دي بتخزن tokens من نوع character في `Node::val`، فيها digit واحد في كل leaf، والـ binary operators اللي هي `+` و`-` و`*` في الـ internal nodes. في الطرح، حافظ على ترتيب القيمتين بتوع الـ children عشان تحسب `left - right`.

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

| الـ operator اللي وصلناله في الـ postorder | الـ operand الشمال | الـ operand اليمين | النتيجة |
|---|---|---|---|
| `×` | 2 | 3 | 6 |
| `−` | 8 | 6 | 2 |
| `+` | 2 | 1 | 3 |

### الـ level order باستخدام queue (الـ slides)

> «اطبع سطر لكل level في الـ tree اللي بالأرقام، من الشمال لليمين.»

استخدم حجم الـ queue المحفوظ زي الـ level-order traversal اللي في [[Lecture 6 - Trees]] (القسم 10). في بداية كل لفة، احفظ عدد الـ nodes اللي في الـ queue واشتغل على العدد ده بس. اعمل push للـ left child بتاع كل node قبل الـ right child بتاعه، عشان الـ level اللي بعده يبقى جاهز بالترتيب الصح.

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

الـ queue في الأول فيها `1`. كل صف بيوريك الـ queue بعد ما تخلص node واحد. الـ queue ممكن تشيل nodes من اتنين levels ورا بعض في نفس الوقت، فبتشيل بالكتير `2w` من الـ nodes.

| الـ level | الحجم المحفوظ | الـ node اللي اتطبع | الـ queue بعد إضافة الـ children (من الـ front للـ rear) | السطر لحد دلوقتي |
|---|---|---|---|---|
| 1 | 1 | `1` | `2, 3` | `1` |
| 2 | 2 | `2` | `3, 4, 5` | `2` |
| 2 | 2 | `3` | `4, 5, 6` | `2 3` |
| 3 | 3 | `4` | `5, 6` | `4` |
| 3 | 3 | `5` | `6` | `4 5` |
| 3 | 3 | `6` | فاضية | `4 5 6` |

> [!warning] خلي حجم الـ level ثابت
> لو استخدمت `i < q.size()` في الـ loop، هتقرا حد مختلف كل ما تعمل pop لـ nodes وpush للـ children بتوعهم. مثلًا بعد ما تخلص `1`، الـ queue بتبقى فيها خلاص اتنين nodes من الـ level 2.

### الـ inorder الـ iterative باستخدام stack (الـ slides)

> «اطبع الـ tree اللي بالأرقام بالـ inorder من غير recursive calls.»

امشي على الـ iterative inorder traversal اللي في [[Lecture 6 - Trees]] (القسم 10). اعمل push للـ nodes وإنت ماشي ورا الـ left links. لما الـ left links تخلص، اعمل pop لآخر node دخل، واطبع قيمته، وخلي الـ right child بتاعه هو الـ subtree الجاية اللي هتمشي فيها. لما الـ loop اللي برا تبدأ و`cur == nullptr`، الشرط بتاعها بيضمن إن فيه node محفوظ. وغير كده الـ loop اللي جوه بتعمل push لواحد على الأقل قبل ما تنادي `top()`.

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

ابدأ بـ `cur = 1` وstack فاضية.

| العملية | الـ stack بعدها (من تحت لفوق) | قيمة `cur` بعدها | اللي اتطبع لحد دلوقتي |
|---|---|---|---|
| اعمل push لـ `1` وروح شمال | `1` | `2` | ولا حاجة |
| اعمل push لـ `2` وروح شمال | `1, 2` | `4` | ولا حاجة |
| اعمل push لـ `4` وروح شمال | `1, 2, 4` | `nullptr` | ولا حاجة |
| اعمل pop لـ `4` واطبعه، وبعدين روح يمين | `1, 2` | `nullptr` | `4` |
| اعمل pop لـ `2` واطبعه، وبعدين روح يمين | `1` | `5` | `4 2` |
| اعمل push لـ `5` وروح شمال | `1, 5` | `nullptr` | `4 2` |
| اعمل pop لـ `5` واطبعه، وبعدين روح يمين | `1` | `nullptr` | `4 2 5` |
| اعمل pop لـ `1` واطبعه، وبعدين روح يمين | فاضية | `3` | `4 2 5 1` |
| اعمل push لـ `3` وروح شمال | `3` | `nullptr` | `4 2 5 1` |
| اعمل pop لـ `3` واطبعه، وبعدين روح يمين | فاضية | `6` | `4 2 5 1 3` |
| اعمل push لـ `6` وروح شمال | `6` | `nullptr` | `4 2 5 1 3` |
| اعمل pop لـ `6` واطبعه، وبعدين روح يمين | فاضية | `nullptr` | `4 2 5 1 3 6` |

### الـ diameter بتاع الـ binary tree (LeetCode 543)

> «هات أطول path بين أي اتنين nodes ورجّع طوله بعدد الـ edges.»

عند أي node، أطول path بيلف عنده بيوصل لأبعد مكان ممكن في كل subtree من الاتنين subtrees بتوعه. ومع الـ convention بتاع الـ height من [[Lecture 6 - Trees]] (القسم 4)، الـ height الشمال بيديك عدد الـ edges من الـ node الحالي لتحت في الدراع الشمال، ومعاهم الـ edge اللي رايح للـ left child بتاعه. والـ height اليمين نفس الكلام، فطول الـ candidate هو `left + right`. كل call بتسجّل الـ candidate ده، وبترجّع الـ height بتاع الـ subtree بتاعتها للـ parent.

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

الـ subtrees الفاضية بترجّع 0. والـ calls التانية بتخلص بالترتيب ده.

| الـ node | الـ height الشمال | الـ height اليمين | الـ candidate (بالـ edges) | أحسن قيمة لحد دلوقتي | الـ height اللي بيرجع |
|---|---|---|---|---|---|
| `5` | 0 | 0 | 0 | 0 | 1 |
| `3` | 1 | 0 | 1 | 1 | 2 |
| `6` | 0 | 0 | 0 | 1 | 1 |
| `4` | 0 | 1 | 1 | 1 | 2 |
| `2` | 2 | 2 | 4 | 4 | 3 |
| `1` | 3 | 0 | 3 | 4 | 4 |

البرنامج بيطبع `4` للـ path اللي هو `5 → 3 → 2 → 4 → 6`. الـ node الواحد الـ height بتاعه 1 والـ diameter بتاعه 0.

### ابني الـ tree تاني من الـ preorder والـ inorder (الـ slides، LeetCode 105)

> «ابني الـ binary tree تاني لو عندك الـ preorder والـ inorder traversals بتوعها. افترض إن اللستتين traversals صح لنفس الـ tree، وإن كل قيمة مختلفة عن التانية.»

استخدم بصمات الـ traversals اللي في [[Lecture 6 - Trees]] (القسم 9). الـ preorder بيقولك مين الـ root بتاع الـ subtree الحالية. ومكانه في الـ inorder بيفصل الـ left subtree عن الـ right subtree. ابني الـ left subtree الأول عشان تاخد من الـ preorder القيم بتاعتها بالظبط. وبعدها أول قيمة لسه ما اتستخدمتش بتبدأ الـ right subtree.

```text
Preorder  F B A D C E G I H
Inorder   A B C D E F G H I
```

اقرا الجدول من فوق لتحت بنفس الترتيب اللي البرنامج بيعمل بيه الـ nodes. الـ calls اللي على ranges فاضية بترجع على طول ومش بتحرّك الـ index بتاع الـ preorder.

| قيمة الـ preorder اللي عليها الدور | مجموعة الـ inorder الحالية | المجموعة الشمال | المجموعة اليمين | بتروح فين |
|---|---|---|---|---|
| `F` | `A B C D E F G H I` | `A B C D E` | `G H I` | الـ root |
| `B` | `A B C D E` | `A` | `C D E` | على شمال `F` |
| `A` | `A` | فاضية | فاضية | على شمال `B` |
| `D` | `C D E` | `C` | `E` | على يمين `B` |
| `C` | `C` | فاضية | فاضية | على شمال `D` |
| `E` | `E` | فاضية | فاضية | على يمين `D` |
| `G` | `G H I` | فاضية | `H I` | على يمين `F` |
| `I` | `H I` | `H` | فاضية | على يمين `G` |
| `H` | `H` | فاضية | فاضية | على شمال `I` |

الـ code بيبعت index واحد للـ preorder بالـ reference. والـ range بتاع الـ inorder اللي هو `[first, last)` بيشمل `first` وبيقف قبل `last`. وده بيديك الـ range الشمال `[first, split)` والـ range اليمين `[split + 1, last)`. التدوير على `split` بيمشي على الـ range الحالي بس. وفي chain كل الـ roots فيها في آخر الـ ranges بتاعتهم، عدد المقارنات ممكن يوصل لـ n + (n − 1) + ... + 1.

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

البرنامج بيطبع `F G I H`، وهو ماشي يمين، وبعدين يمين، وبعدين شمال. عشان تتأكد من الـ tree كلها، اعمل الـ preorder والـ inorder تاني وقارن اللستتين بالـ input. ولو عملت check بالـ postorder هيديك `A C E D B H I G F`.

> [!tip] إزاي تعمل trace للحلول دي بإيدك؟
> ارسم كل node دايرة ليها فرع left وفرع right واضحين، عشان الـ node اللي عنده child واحد يبان الـ child بتاعه على أنهي ناحية. في الـ recursion اللي بيرجع من تحت لفوق، اكتب القيمة اللي بترجّعها كل subtree جنب الـ root بتاعها أول ما الـ calls تخلص. في الـ level order أو الـ inorder الـ iterative، تابع الـ queue (من الـ front للـ rear) أو الـ stack (من تحت لفوق) صف بصف. وجرّب دايمًا tree فاضية، وnode واحد، وchain فيها left children بس أو right children بس، وقيم سالبة لما تجمع paths.

---

## الـ Cheat sheet

- **اختار إمتى تزور**: حط الزيارة قبل الاتنين calls بتوع الـ children أو بينهم أو بعدهم عشان تعمل preorder أو inorder أو postorder. والـ postorder هو كمان المكان اللي تقدر تحط فيه `delete root` وإنت مطمن.
- **اجمع النتايج وإنت راجع لفوق**: استخدم `1 + std::max(left, right)` للـ height، وابدأ من 0 للـ subtree الفاضية. واستخدم الاتنين heights بتوع الـ children لما الـ path يقدر ينزل في الناحيتين.
- **قارن الأماكن اللي قصاد بعض**: في الـ traversals اللي بتمشي على اتنين trees مع بعض، السطر `if (!p || !q) return p == q;` بيشيك على الشكل قبل ما تقارن القيم.
- **انزل بمعلومة الـ path لتحت**: ابعت `remaining - root->val` لكل child. وشيك على الصفر عند الـ leaf لما الـ path لازم يوصل لـ leaf.
- **خلي الـ nodes اللي مستنية في container**: احفظ `q.size()` قبل ما تشتغل على level. وفي الـ inorder الـ iterative، اعمل push وإنت نازل شمال، وكمّل بـ `cur = cur->right` بعد الـ pop والزيارة.
- **قسّم الـ range عند الـ root**: خد `pre[next++]` واستخدم مكانه في الـ inorder عشان تقسم الـ range. خلّص الـ range الشمال قبل ما تبدأ اليمين.

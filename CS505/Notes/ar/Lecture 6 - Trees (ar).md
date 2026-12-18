---
tags: [cs505, cpp, trees, binary-tree, traversal, expression-tree]
course: "CS505"
lecture: 6
date: 2026-12-17
source: "Lecture 6 Trees.pdf"
source_hash: e90971de359f
---
# المحاضرة 6: الـ Trees

> [!summary] الفكرة في سطر واحد
> الـ tree بتخزن **شكل هرمي**: root واحد فوق، وكل node تاني متعلق في parent واحد بالظبط، فأي tree مش فاضية عدد الـ nodes فيها n بيبقى فيها **n − 1 من الـ edges**. في الـ **binary tree** كل node ليه بالكتير left child وright child، وعشان كل subtree هي نفسها binary tree، بتعمل **traverse ليها بالـ recursion**: الـ preorder (الـ root وبعدين الـ left وبعدين الـ right)، والـ inorder (الـ left وبعدين الـ root وبعدين الـ right)، والـ postorder (الـ left وبعدين الـ right وبعدين الـ root) الفرق بينهم بس في إمتى بيزوروا الـ root.

اللي قبلها: [[Lecture 5 - Queue]] · حل المسائل: [[Lecture 6 - Problem Solving]]

> [!info] المحتوى ده جاي منين
> الأقسام ماشية ورا الـ slides، والمحاضرة دي **ملهاش أسئلة في الـ practice sheet** (الستة أسئلة الـ multiple choice اللي في الـ slides موجودين في الـ quiz). ضفنا مقدمة قصيرة عن الـ recursion، وevaluator لـ expression tree، وتكلفة كل traversal، ووضّحنا كل إضافة وكل تصليح للـ slides في مكانه.

---

## 1. الـ nodes والـ edges والـ paths

كل الـ data structures اللي فاتت كانت **linear**. في الـ array، والـ linked list ([[Lecture 3 - Linked List]])، والـ stack، والـ queue، كل element بييجي بعده element واحد بالكتير. ده ينفع لطابور ناس، بس ما ينفعش لشجرة عيلة أو للـ folders اللي على الـ disk بتاعك، اللي فيها حاجة واحدة ممكن توديك لكذا حاجة تانية.

الـ **tree** بتحل المشكلة دي. هي معمولة من **nodes**، ودي اللي بتخزن الـ data، و**edges**، وكل edge بيربط بين اتنين nodes. فيه node واحد فوق خالص اسمه **الـ root**. وكل node تاني بتوصله من الـ root عن طريق edges نازلة لتحت.

ده مثال الـ tree اللي الـ slides بتستخدمه طول المحاضرة. الـ root هو `a`.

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

الـ **path** هو تسلسل الـ nodes اللي بتعدي عليها وإنت ماشي على الـ edges من node لـ node تاني تحته. الـ path من `a` لـ `e` هو `a, b, e`: فيه تلات nodes واتنين edges. القاعدة اللي بتخلي ده tree، مش مجرد شبكة روابط وخلاص، هي إن **كل node ما عدا الـ root ليه parent واحد بالظبط**، فيبقى فيه **path واحد بس من الـ root** لكل node. عمرك ما هتوصل لـ `e` من طريقين مختلفين.

> [!note] بنرسم الـ trees مقلوبة
> في الـ computer science بنرسم الـ trees والـ root فوق والفروع نازلة لتحت. «لتحت» معناها بعيد عن الـ root، في اتجاه الـ leaves.

---

## 2. الـ parents والـ leaves والـ subtrees

الكلمات اللي بنوصف بيها العلاقات جاية من شجرة العيلة. في مثال الـ tree:

| المصطلح | معناه | في المثال |
|---|---|---|
| **Parent** | الـ node اللي فوقه على طول، ومتوصل بيه بـ edge واحد | `b` هو الـ parent بتاع `d` و`e` |
| **Child** | node تحت الـ parent بتاعه على طول | `d` و`e` هما الـ children بتوع `b` |
| **Siblings** | nodes ليهم نفس الـ parent | `d` و`e`، وكمان `b` و`c` |
| **Leaf** | node ملوش children | `d` و`e` و`f` |
| **Internal node** | node ليه child واحد على الأقل | `a` و`b` و`c` |
| **Ancestors** | كل node على الـ path من الـ root لحد الـ parent بتاع الـ node | الـ ancestors بتوع `e` هما `b` و`a` |
| **Descendants** | كل node تقدر توصله لو نزلت على الـ edges من node معين | الـ descendants بتوع `b` هما `d` و`e` |

الـ **subtree** هي node ومعاه كل الـ descendants بتوعه. الـ subtree اللي الـ root بتاعها `b` فيها `b` و`d` و`e`. هي tree كاملة لوحدها، والـ root بتاعها `b`. الفكرة دي، إن أي node هو root لـ tree أصغر، هي اللي بتخلي الـ traversals في القسم 7 قصيرة كده.

---

## 3. الـ trees بتنفع في إيه؟

الـ folder ممكن يكون جواه كذا folder، وكل واحد فيهم ممكن يكون جواه كذا folder تاني. العلاقة دي، **واحد لكتير** (one-to-many)، هي شكل هرمي، والـ tree هي الطريقة الطبيعية عشان تخزنه. الـ slides بتذكر تلات استخدامات مشهورة:

- **تمثيل التصنيفات**، زي الـ folders، أو أقسام شركة، أو فصول كتاب وأجزاءها.
- **تتبع الـ ancestors**: اطلع من node لحد الـ root، زي شجرة العيلة. الـ ancestors بتوع `e` هما `b` و`a`.
- **المساعدة في البحث**: الـ tree اللي شكلها كويس بتخليك ترمي subtree كاملة في كل خطوة بدل ما تشيك على كل element.

### عدّ الـ edges

أي tree مش فاضية عدد الـ nodes فيها n بيبقى فيها بالظبط **n − 1 من الـ edges**. السبب هو قاعدة الـ parent الواحد: كل node ما عدا الـ root ليه edge واحد بالظبط طالع لفوق للـ parent بتاعه، وكل edge هو الـ edge «اللي لفوق» لـ node واحد بالظبط. يبقى الـ edges والـ nodes اللي مش root بيتقابلوا واحد قصاد واحد، وعدد الـ nodes اللي مش root هو n − 1.

مثال الـ tree فيه 6 nodes و5 edges (`a–b` و`a–c` و`b–d` و`b–e` و`c–f`).

> [!tip] عدّ الـ edges عن طريق عدّ الـ nodes اللي مش root
> لو اتسألت الـ tree فيها كام edge، ما تحاولش ترسمها. اطرح واحد من عدد الـ nodes: tree فيها 9 nodes يبقى فيها 8 edges، edge فوق كل node ما عدا الـ root.

---

## 4. الـ binary trees والـ levels

الـ **binary tree** هي tree كل node فيها ليه **بالكتير اتنين children**، اسمهم **الـ left child** و**الـ right child**. الـ left والـ right مكانين مختلفين: node عنده child واحد بس متعلق على الشمال تبقى binary tree مختلفة عن واحد الـ child الوحيد بتاعه متعلق على اليمين. في مثال الـ tree، `f` هو الـ **left** child بتاع `c`، و`c` ملوش right child.

الـ slides بتعدّ الـ levels من الـ root:

- الـ root على **level 1**، والـ children بتوعه على level 2، والـ children بتوعهم على level 3، وهكذا.
- الـ **height** بتاع الـ tree هو أكبر رقم level فيها. مثال الـ tree الـ height بتاعه 3. والـ tree اللي فيها root بس الـ height بتاعها 1.

> [!warning] فيه طريقتين لعدّ الـ height
> الشرح ده ماشي على الـ slides: الـ levels بتبدأ من 1، فالـ node الواحد الـ height بتاعه 1. فيه كتب ومواقع بتعدّ الـ edges بدل كده، فالـ node الواحد عندهم الـ height بتاعه 0 وكل height بيقل واحد. شوف السؤال ماشي على أنهي convention قبل ما تجاوب، واستخدم الـ convention بتاع الـ slides في الكورس ده.

### كام node يقدر يدخل؟

كل node ليه بالكتير اتنين children، فكل level يقدر يشيل بالكتير ضعف عدد الـ nodes اللي في الـ level اللي فوقه:

| الـ level | أكبر عدد nodes على الـ level ده | أكبر عدد nodes في tree بالـ height ده |
|---|---|---|
| 1 | 1 | 1 |
| 2 | 2 | 3 |
| 3 | 4 | 7 |
| 4 | 8 | 15 |
| L | 2^(L − 1) | 2^L − 1 |

يبقى الـ level رقم L بيشيل بالكتير **2^(L − 1)** من الـ nodes، والـ tree اللي الـ height بتاعها h بتشيل بالكتير **2^h − 1** من الـ nodes: اجمع الـ levels، 1 + 2 + 4 + ... + 2^(h − 1) = 2^h − 1.

---

## 5. الـ trees الـ full والـ perfect والـ balanced والـ complete

فيه binary trees ليها شكل منتظم، وكل شكل ليه اسم. الأسامي الأربعة دي سهل تتلخبط فيها، فاقرا كل تعريف جنب المثال بتاعه.

| الشكل | القاعدة |
|---|---|
| **Full** | كل node عنده **صفر أو اتنين** children، عمره ما يكون عنده واحد بس |
| **Perfect** | full، **وكمان** كل الـ leaves على نفس الـ level، **فكل level مليان** |
| **Height-balanced** | عند **كل** node، الفرق بين الـ height بتاع الـ left subtree والـ height بتاع الـ right subtree **واحد بالكتير** |
| **Complete** | كل level فوق الأخير مليان، والـ level الأخير **بيتملي من الشمال لليمين من غير فراغات** |

لما تقيس الـ height بتاع subtree عشان قاعدة الـ balanced، الـ child اللي مش موجود بيتحسب subtree فاضية الـ height بتاعها 0.

### full بس مش balanced

الـ tree دي full، عشان كل node عنده صفر أو اتنين children. بس مش balanced: عند الـ root، الـ left subtree (اللي هي `L` بس) الـ height بتاعها 1، والـ right subtree الـ height بتاعها 3، والفرق 2.

```mermaid
flowchart TD
    r((r)) --- L((L))
    r --- R((R))
    R --- R1((R1))
    R --- R2((R2))
    R1 --- x((x))
    R1 --- y((y))
```

### الـ perfect

الـ perfect tree هي full وكل الـ leaves بتاعتها على نفس الـ level، فكل level فيها شايل أكبر عدد ممكن، 2^(L − 1) من الـ nodes. دي perfect tree الـ height بتاعها 3 وفيها 2^3 − 1 = 7 nodes:

```mermaid
flowchart TD
    1((1)) --- 2((2))
    1 --- 3((3))
    2 --- 4((4))
    2 --- 5((5))
    3 --- 6((6))
    3 --- 7((7))
```

الـ perfect tree دايمًا balanced، عشان عند كل node الاتنين subtrees ليهم نفس الـ height بالظبط.

### الـ complete

الـ tree اللي في مثال الـ slides من القسم 1 هي complete. الـ level 1 والـ level 2 مليانين، وفي الـ level 3، `d` و`e` و`f` واخدين أول تلات أماكن من الشمال من غير فراغ. الـ node الجاي اللي هيتضاف هيدخل في المكان الرابع، كـ right child لـ `c`.

هي مش full (`c` ليه child واحد) ومش perfect (الـ level 3 فيه 3 من 4 أماكن)، بس هي balanced: عند `c`، الـ left subtree الـ height بتاعها 1 والـ right subtree الـ height بتاعها 0.

الـ complete tree ممكن يكون ناقصها nodes بس عند الطرف اليمين في آخر level. لو `f` كان الـ **right** child بتاع `c` بدل الـ left، مكان الـ left child بتاع `c` هيبقى فراغ، والـ tree مش هتبقى complete.

| الـ tree | Full | Perfect | Balanced | Complete |
|---|---|---|---|---|
| full بس مش balanced (`r` و`L` و`R` و...) | آه | لأ | لأ | لأ |
| Perfect (من `1` لـ `7`) | آه | آه | آه | آه |
| مثال الـ tree (من `a` لـ `f`) | لأ | لأ | آه | آه |

> [!tip] الأشكال دي علاقتها ببعض إيه؟
> الـ perfect هي الأشد: الـ perfect tree بتبقى كمان full وcomplete وbalanced. الـ «complete» بتسمح بس إن آخر level يبقى مليان جزء منه، من الشمال. والـ «full» ما بتقولش أي حاجة عن الـ levels خالص، كل اللي بتقوله إن مفيش node عنده child واحد بس، وعشان كده الـ full tree ممكن تبقى مايلة على جنب.

---

## 6. تخزين الـ tree

### nodes متوصلة ببعض

الطريقة المعتادة عشان تخزن binary tree هي نفس فكرة الـ node بتاع الـ linked list ([[Lecture 3 - Linked List]])، بس باتنين links بدل واحد. كل node بيخزن قيمة واتنين pointers، `left` و`right`. والـ child اللي مش موجود بيبقى pointer فاضي، `nullptr`.

```cpp
struct Node {
    int val;
    Node* left;
    Node* right;
    Node(int v) : val(v), left(nullptr), right(nullptr) {}   // added: the slides leave the constructor out
};
```

الـ slides بتبني الـ **sample tree** بتاعتها بـ calls لـ `new Node(...)`. كل call محتاجة constructor بياخد القيمة. الـ slides سايبة مكانه فاضي، ومن غيره `new Node(1)` مش هتعمل compile. الـ constructor اللي فوق كمان بيخلي الاتنين children قيمتهم `nullptr`، فأي node جديد بيبدأ leaf.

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

الـ `6` هو الـ **right** child بتاع `3`، أما في مثال الحروف فـ `f` هو الـ **left** child بتاع `c`. كل أقسام الـ code اللي جاية شغالة على الـ sample tree دي.

### array، للـ complete tree

الـ nodes المتوصلة ببعض بتصرف اتنين pointers على كل node. الـ complete tree مفيهاش فراغات، فتقدر تستغنى عن الـ pointers وتكتب الـ nodes بتاعتها كل level ورا التاني، من الشمال لليمين، في array. ولو الـ root عند index 0، الأماكن بتمشي على نمط ثابت. للـ node اللي عند الـ index رقم `i`، في array فيها n من الـ nodes:

- مكان الـ left child بتاعه هو **2i + 1**،
- مكان الـ right child بتاعه هو **2i + 2**،
- الـ child بيبقى موجود بس لو مكانه أقل من n،
- الـ parent بتاعه عند **floor((i − 1) / 2)**، لأي `i > 0` (الـ root ملوش parent).

ده مثال الحروف متخزن بالطريقة دي:

| الـ index | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| القيمة | `a` | `b` | `c` | `d` | `e` | `f` |

الـ `b` عند index 1، فالـ children بتوعه عند 2·1 + 1 = 3 (`d`) و2·1 + 2 = 4 (`e`). والـ `c` عند index 2، فأماكن الـ children بتوعه هي 5 (`f`) و6، بس n = 6، فالـ index 6 بعد آخر الـ array: يعني `c` ملوش right child. والـ `f` عند index 5، فالـ parent بتاعه عند floor((5 − 1) / 2) = 2 (`c`). الـ array مش محتاجة أي pointers خالص: حسبة الـ index بتاخد مكانهم. وفي C++، `(i - 1) / 2` على `int`s مش سالبة بتقرّب لتحت أوتوماتيك.

| | nodes متوصلة ببعض | Array |
|---|---|---|
| بتناسب | أي binary tree | الـ complete binary trees |
| memory زيادة لكل node | اتنين pointers (`left` و`right`) | مفيش، لو مفيش فراغات |
| توصل للـ children إزاي | تمشي ورا `left` و`right` | حسبة index: `2i + 1` و`2i + 2` |
| توصل للـ parent إزاي | مش متخزن، محتاج pointer زيادة أو تدوّر عليه | حسبة index: `(i - 1) / 2` |
| العيب | overhead الـ pointers على كل node | الفراغات بتضيّع أماكن في الـ trees اللي مش complete |

> [!warning] الفراغات بتضيّع أماكن (إضافة)
> المعادلات دي بتشتغل بس لو كل node قاعد في مكانه حسب الـ level order. الـ tree اللي ناقصها nodes في النص لسه محتاجة مكان لكل مكان ناقص، وبنعلّم عليه إنه فاضي. وفي أسوأ حالة، chain فيها h من الـ nodes، كل واحد فيهم ليه right child بس، بتحتاج 2^h − 1 من الأماكن عشان h قيم. وعشان كده شكل الـ array بيستخدم للـ complete trees والـ nodes المتوصلة ببعض لأي حاجة تانية.

> [!question]- اتأكد بنفسك: في array بتبدأ من صفر، إيه الـ indices بتاعة الـ children بتوع الـ node رقم 3؟ وإيه الـ index بتاع الـ parent بتاع الـ node رقم 8؟
> الـ children بتوع 3: 2·3 + 1 = 7 و2·3 + 2 = 8. والـ parent بتاع 8: floor((8 − 1) / 2) = floor(3.5) = 3، وده متطابق.

---

## 7. الـ traversal

### ليه الـ recursion مناسب؟

الـ list ليها ترتيب واحد واضح: ابدأ من الـ head وامشي ورا `next`. لكن الـ tree بتتفرع، فبعد ما تزور node لازم تنزل في الناحيتين، ومحتاج قاعدة تحدد أنهي ناحية الأول. إنك تزور كل node مرة واحدة بالظبط اسمه **traversal**.

الملاحظة المهمة في الـ slides هي التعريف الـ recursive للـ binary tree: **الـ binary tree يا إما فاضية، يا إما root ومعاه اتنين subtrees، وكل subtree منهم هي نفسها binary tree.** فـ«اعمل traverse للـ tree» بتتقسم لـ«زور الـ root، واعمل traverse للـ left subtree، واعمل traverse للـ right subtree»، والـ traversal بتاع الـ subtree هو نفس الشغلانة على tree أصغر. والـ subtree الفاضية مش محتاجة أي شغل، وده المكان اللي بيقف عنده.

الـ function اللي بتنادي نفسها على نسخة أصغر من الـ input بتاعها اسمها **recursive** (المقدمة دي إضافة). محتاجة **base case** بيوقف من غير call تانية (هنا: الـ tree فاضية)، و**recursive case** بيعمل شوية شغل ويسيب الباقي لـ calls على inputs أصغر (هنا: الاتنين subtrees). وكل call لسه ما خلصتش بتستنى على الـ run-time stack اللي في [[Lecture 4 - Stack]] لحد ما الـ calls اللي عملتها ترجع.

التلات ترتيبات الـ depth-first كلهم بيعملوا traverse للـ **left subtree قبل الـ right**. والفرق بينهم بس في **إمتى بيزوروا الـ root**:

| الترتيب | الخطوات | الـ root بيتزار |
|---|---|---|
| **Preorder** | الـ root وبعدين الـ left وبعدين الـ right | قبل الـ subtrees بتاعته |
| **Inorder** | الـ left وبعدين الـ root وبعدين الـ right | بين الـ subtrees بتاعته |
| **Postorder** | الـ left وبعدين الـ right وبعدين الـ root | بعد الـ subtrees بتاعته |

### بإيدك على مثال الـ tree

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

**الـ Preorder.** زور `a`. بعدين اعمل traverse للـ left subtree اللي الـ root بتاعها `b`: زور `b`، وبعدين الـ left subtree بتاعته (`d`)، وبعدين الـ right subtree بتاعته (`e`)، وده بيديك `b, d, e`. بعدين اعمل traverse للـ right subtree اللي الـ root بتاعها `c`: زور `c`، وبعدين `f`، وده بيديك `c, f`. الترتيب كله هو **a, b, d, e, c, f**.

**الـ Inorder.** الأول الـ left subtree بتاعة `a`: في الـ subtree بتاعة `b`، ده `d`، وبعدين `b`، وبعدين `e`، وده بيديك `d, b, e`. بعدين زور `a`. بعدين الـ right subtree: الـ left subtree بتاعة `c` هي `f`، وبعدين `c` نفسه، و`c` ملوش right subtree، وده بيديك `f, c`. الترتيب كله هو **d, b, e, a, f, c**.

**الـ Postorder.** الاتنين subtrees الأول، والشمال الأول: الـ subtree بتاعة `b` بتديك `d, e, b`، والـ subtree بتاعة `c` بتديك `f, c`. وتختم بالـ root، اللي هو `a`. الترتيب كله هو **d, e, b, f, c, a**.

> [!tip] الـ root بييجي فين؟
> كل ترتيب ليه بصمة. في الـ preorder الـ root دايمًا **الأول**، وفي الـ postorder دايمًا **الأخير**، وفي الـ inorder هو اللي **بيفصل** nodes الـ left subtree عن nodes الـ right subtree. البصمة دي هي اللي بتعرف بيها اسم الترتيب من الـ output بتاعه، وهي اللي القسم 9 بيستخدمها عشان يبني الـ tree تاني من ترتيبين.

> [!question]- اعمل trace: على الـ sample tree من القسم 6 (`1` وتحته `2` و`3`، و`2` وتحته `4` و`5`، و`6` هو الـ right child بتاع `3`)، إيه الـ preorder traversal؟
> `1, 2, 4, 5, 3, 6`. زور `1`، وبعدين الـ subtree بتاعة `2`، يعني `2, 4, 5`، وبعدين الـ subtree بتاعة `3`، اللي ملهاش left child، يعني `3, 6`.

---

## 8. الـ expression tree

الـ expression الحسابي هو نفسه tree. كل **operator** بيبقى internal node، والاتنين **operands** بتوعه هما الـ subtrees بتاعته. والـ **leaves** بتشيل الـ operands العادية (variables أو أرقام). الـ operators اللي تحت في الـ tree بتتنفذ الأول، عشان الـ operator محتاج قيم الـ subtrees بتاعته قبل ما يشتغل.

دي الـ tree بتاعة الـ slides لـ **(A − (B × C)) + D**. الضرب هو الأعمق، فبيحصل الأول، وبعدين الطرح، والجمع اللي عند الـ root بييجي في الآخر.

```mermaid
flowchart TD
    plus(("+")) --- minus(("−"))
    plus --- D((D))
    minus --- A((A))
    minus --- times(("×"))
    times --- B((B))
    times --- C((C))
```

كل traversal للـ tree دي بيطبع الـ expression بـ notation مختلفة:

| الـ traversal | الـ notation | الـ output |
|---|---|---|
| Preorder | **Prefix**: الـ operator قبل الـ operands بتوعه | `+ − A × B C D` |
| Postorder | **Postfix**: الـ operator بعد الـ operands بتوعه | `A B C × − D +` |
| Inorder | **Infix**: الـ operator بين الـ operands بتوعه | `A − B × C + D` (ولو كتبته بالأقواس `(A − (B × C)) + D`) |

الـ postfix هو الـ notation اللي في [[Lecture 4 - Stack]]، القسم 8، فلما تمشي على الـ expression tree بالـ postorder بيديك بالظبط الـ input اللي الـ evaluator المبني على stack مستنيه. الـ prefix والـ postfix عمرهم ما بيحتاجوا أقواس: شكل الـ tree بيتحدد من ترتيب الـ symbols لوحده. أما الـ infix فممكن يحتاجهم عشان تحافظ على تجميع الـ tree: هنا الـ precedence العادية صدفة بتقرا `A − B × C + D` صح، لكن الـ inorder على الـ tree بتاعة `(A − B) × C` بيطبع `A − B × C`، وقواعد الـ precedence العادية بتقراه `A − (B × C)`، ودي tree مختلفة. عشان تطبع infix صح، حط الـ subtree بتاعة كل operator بين أقواس.

### حساب القيمة (إضافة)

حساب قيمة الـ tree ده شغل postorder: عشان تحسب node فيه operator، محتاج الأول قيم الـ left subtree والـ right subtree بتوعه، وبعدين بس تطبّق الـ operator. ده evaluator صغير. بيفترض إن الـ tree مكتوبة صح: كل node فيه operator ليه اتنين children بالظبط، وكل leaf فيها digit واحد، ومفيش قسمة على صفر.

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

لو A = 8 وB = 2 وC = 3 وD = 1، الـ calls بتخلص بترتيب الـ postorder: الـ `×` بيرجّع 6، وبعدين الـ `−` بيرجّع 8 − 6 = 2، وبعدين الـ `+` بيرجّع 2 + 1 = 3.

> [!question]- اعمل trace: إيه الـ prefix expression والـ postfix expression اللي بتطلعهم الـ expression tree بتاعة `(A − B) × C`؟
> الـ prefix (الـ preorder): `× − A B C`. والـ postfix (الـ postorder): `A B − C ×`. الـ root هو `×`، والـ left subtree بتاعته هي `−` وتحته الـ leaves اللي هما `A` و`B`، والـ right child بتاعه هو `C`.

---

## 9. بناء الـ tree تاني من الـ preorder والـ inorder

traversal واحد مش كفاية عشان ترجّع الـ tree. الـ preorder اللي هو `1, 2` ينفع لـ tree فيها `2` هو الـ left child بتاع `1`، وينفع لواحدة فيها `2` هو الـ right child. لكن **الـ preorder والـ inorder مع بعض** بيحددوا الـ tree بالظبط (لما مفيش قيمة متكررة)، باستخدام البصمات اللي في القسم 7:

- الـ **preorder** بيزور الـ root الأول، **فأول قيمة فيه هي الـ root**.
- الـ **inorder** بيزور الـ left subtree قبل الـ root والـ right subtree بعده، فالـ root **بيقسم** لستة الـ inorder لـ nodes الـ left subtree وnodes الـ right subtree.
- لو فيه k من الـ nodes قبل الـ root في الـ inorder، يبقى الـ left subtree فيها k من الـ nodes، **فالـ k قيم اللي بعد كده في الـ preorder** هما الـ preorder بتاع الـ left subtree، والباقي بتوع الـ right subtree.

بعدين كرر نفس الخطوات على كل مجموعة. الـ slides بتحل المثال ده:

```text
Preorder  F B A D C E G I H
Inorder   A B C D E F G H I
```

### الـ F بيقسم الـ tree إزاي؟

الـ `F` هو الأول في الـ preorder، فـ `F` هو الـ root. في الـ inorder، فيه خمس nodes قبل `F`، وهما `A B C D E`، فدول بيكوّنوا الـ left subtree، و`G H I` بيكوّنوا الـ right subtree. والخمس قيم اللي بعد كده في الـ preorder، `B A D C E`، هما الـ preorder بتاع الـ left subtree، والباقي، `G I H`، بتوع الـ right subtree.

### بناء الفرع الشمال

المجموعة الشمال الـ preorder بتاعها `B A D C E` والـ inorder بتاعها `A B C D E`. الـ `B` هو الأول في الـ preorder، فـ `B` هو الـ left child بتاع `F`. وقبل `B` في الـ inorder فيه `A` بس، فـ `A` هو الـ left child بتاع `B` (وهو leaf)، و`C D E` مكانهم على يمين `B`.

المجموعة اللي فاضلة الـ preorder بتاعها `D C E` والـ inorder بتاعها `C D E`. الـ `D` هو الأول، فـ `D` هو الـ right child بتاع `B`. والـ `C` قبل `D` في الـ inorder، فهو الـ left child بتاع `D`، والـ `E` بعده، فهو الـ right child بتاع `D`.

### ليه الـ H بييجي على شمال الـ I؟

المجموعة اليمين الـ preorder بتاعها `G I H` والـ inorder بتاعها `G H I`. الـ `G` هو الأول، فـ `G` هو الـ right child بتاع `F`. ومفيش حاجة قبل `G` في مجموعة الـ inorder دي، يعني **`G` ملوش left child**، والاتنين `H` و`I` مكانهم على يمينه.

الـ preorder اللي فاضل هو `I H`، فـ `I` هو الـ right child بتاع `G`. ومجموعة الـ inorder بتاعته هي `H I`: الـ `H` بييجي قبل `I`، فـ `H` هو **الـ left child بتاع `I`**.

كل التقسيمات في جدول واحد (المجموعات اللي فيها node واحد، `A` و`C` و`E` و`H`، هي leaves):

| المجموعة (الـ preorder / الـ inorder) | الـ root | المجموعة الشمال (inorder) | المجموعة اليمين (inorder) |
|---|---|---|---|
| `F B A D C E G I H` / `A B C D E F G H I` | `F` | `A B C D E` | `G H I` |
| `B A D C E` / `A B C D E` | `B` | `A` | `C D E` |
| `D C E` / `C D E` | `D` | `C` | `E` |
| `G I H` / `G H I` | `G` | فاضية | `H I` |
| `I H` / `H I` | `I` | `H` | فاضية |

الـ tree بعد ما خلصت:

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

تقدر تتأكد من الـ tree اللي بنيتها إنك تعمل لها traverse تاني: الـ preorder والـ inorder بتوعها لازم يطابقوا اللستتين اللي بدأت بيهم.

> [!warning] node عنده child واحد: على الشمال ولا اليمين؟
> لما الـ node يكون عنده child واحد بس، الرسمة لازم توضح هو على أنهي ناحية، عشان الشمال واليمين بيدوا trees مختلفة. الـ inorder هو اللي بيحدد: الـ child اللي بييجي **قبل** الـ parent بتاعه في الـ inorder يبقى left child، واللي بييجي **بعده** يبقى right child. وعشان كده `H`، اللي بييجي قبل `I`، متعلق على شمال `I`، و`I`، اللي بييجي بعد `G`، متعلق على يمين `G`.

> [!question]- اعمل trace: إيه الـ postorder بتاع الـ tree اللي بنيتها؟
> `A C E D B H I G F`. الـ left subtree بتاعة `F` بتديك `A`، وبعدين الـ subtree بتاعة `D` اللي هي `C E D`، وبعدين `B`. والـ right subtree بتديك `H I` (الـ subtree بتاعة `I`)، وبعدين `G`. والـ `F` بييجي في الآخر.

---

## 10. الـ traversals في الـ code

الـ code بتاع الـ slides بيحط كل traversal في function قصيرة recursive على الـ sample tree من القسم 6 (`1` وتحته `2` و`3`، و`2` وتحته `4` و`5`، و`6` هو الـ right child بتاع `3`). كل function بتبدأ بنفس الـ base case، `if (!root) return;`: الـ subtree الفاضية ما بتطبعش حاجة. والتلات functions زي بعض بالظبط ما عدا مكان سطر الـ `cout`.

### الـ Inorder

```cpp
void inorder(Node* root) {
    if (!root) return;
    inorder(root->left);
    cout << root->val << " ";
    inorder(root->right);
}
```

ترتيب الزيارة: الـ left وبعدين الـ root وبعدين الـ right. على الـ sample tree بيطبع **4 2 5 1 3 6**. تعالى نشوف الـ calls بتتفك إزاي. عمود «الـ calls الشغالة» هو الـ run-time stack، من تحت لفوق (الـ calls على subtree فاضية بترجع على طول فمش مكتوبة).

| الـ call | الـ calls الشغالة | إيه اللي بيحصل | اللي اتطبع لحد دلوقتي |
|---|---|---|---|
| `inorder(1)` | `1` | انزل شمال لـ `2` | |
| `inorder(2)` | `1, 2` | انزل شمال لـ `4` | |
| `inorder(4)` | `1, 2, 4` | الشمال فاضي، اطبع 4، اليمين فاضي | `4` |
| رجعنا في `inorder(2)` | `1, 2` | اطبع 2، روح يمين لـ `5` | `4 2` |
| `inorder(5)` | `1, 2, 5` | الشمال فاضي، اطبع 5، اليمين فاضي | `4 2 5` |
| رجعنا في `inorder(1)` | `1` | اطبع 1، روح يمين لـ `3` | `4 2 5 1` |
| `inorder(3)` | `1, 3` | الشمال فاضي، اطبع 3، روح يمين لـ `6` | `4 2 5 1 3` |
| `inorder(6)` | `1, 3, 6` | الشمال فاضي، اطبع 6، اليمين فاضي | `4 2 5 1 3 6` |

بيستخدم في: قراية **binary search tree** بترتيب تصاعدي. في الـ binary search tree (هتيجي بعدين في الكورس)، كل قيمة في الـ left subtree بتاعة node أصغر من الـ node، وكل قيمة في الـ right subtree بتاعته أكبر، فالـ left وبعدين الـ root وبعدين الـ right بيطلّع القيم من الأصغر للأكبر.

### الـ Preorder

```cpp
void preorder(Node* root) {
    if (!root) return;
    cout << root->val << " ";
    preorder(root->left);
    preorder(root->right);
}
```

ترتيب الزيارة: الـ root وبعدين الـ left وبعدين الـ right. على الـ sample tree بيطبع **1 2 4 5 3 6**.

بيستخدم في: **نسخ الـ tree أو عمل serialization ليها** (إنك تكتبها عشان تبنيها تاني بعدين). الـ preorder بيوصل لكل parent قبل الـ children بتوعه، فلما تنسخ، كل parent بيبقى موجود فعلًا لما تيجي تعمل الـ children بتوعه وتوصلهم بيه. وعشان تعمل serialization، الـ output لازم كمان يعلّم على كل child مش موجود (مثلًا بـ `#` مكان كل `nullptr`)، عشان القيم لوحدها مش بتحدد الشكل، زي ما القسم 9 بيوضح.

### الـ Postorder ومسح الـ tree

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

ترتيب الزيارة: الـ left وبعدين الـ right وبعدين الـ root. على الـ sample tree بيطبع **4 5 2 6 3 1**.

بيستخدم في: **مسح الـ tree** و**حساب قيمة الـ expression trees** (القسم 8). بتتعامل مع الـ node بس بعد ما الاتنين subtrees بتوعه يخلصوا، وده بالظبط اللي المسح محتاجه.

> [!danger] لو مسحت الـ root الأول هتضيّع الـ children
> لو عملت `delete root` قبل ما تمسح الـ subtrees بتاعته، السطر اللي بعده بيقرا `root->left` من memory إنت لسه مرجّعها: ده undefined behavior. الـ postorder بيتفادى المشكلة دي، عشان الـ children بيتمسحوا قبل الـ parent بتاعهم، فعمر ما pointer بيتقري من node اتمسح.
>
> ```cpp
> void freeTreeWrong(Node* root) {
>     if (!root) return;
>     delete root;
>     freeTreeWrong(root->left);    // reads a deleted node
>     freeTreeWrong(root->right);
> }
> ```

### الـ Level order

التلات ترتيبات اللي فوق بينزلوا لتحت في فرع واحد قبل ما ينقلوا للي بعده (**depth-first**). أما الـ **level order** فبيمشي بالعرض: بيزور level 1، وبعدين الـ level 2 كله من الشمال لليمين، وبعدين level 3، وهكذا (**breadth-first**). على الـ sample tree ده بيبقى `1`، وبعدين `2 3`، وبعدين `4 5 6`.

الـ recursion ما يقدرش يعمل ده على طول، عشان الـ node اللي عليه الدور غالبًا بيبقى في فرع تاني. لكن الـ queue ([[Lecture 5 - Queue]]) تقدر: الـ nodes بتخرج بنفس ترتيب دخولها، والـ children دايمًا بيدخلوا بعد كل nodes الـ level بتاع الـ parent بتاعهم.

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

في بداية كل لفة في الـ `while` loop، الـ queue بتبقى شايلة level واحد بالظبط. لما تحفظ `q.size()` قبل الـ `for` loop، بتثبّت عدد الـ nodes اللي تبع الـ level ده، فالـ children اللي بتعملهم push جوه الـ loop بيستنوا اللفة الجاية. والـ output بيبقى سطر لكل level:

| اللفة | الـ queue في البداية (من الـ front للـ rear) | `size` | السطر اللي اتطبع | الـ queue في الآخر |
|---|---|---|---|---|
| 1 | `1` | 1 | `1` | `2, 3` |
| 2 | `2, 3` | 2 | `2 3` | `4, 5, 6` |
| 3 | `4, 5, 6` | 3 | `4 5 6` | فاضية |

> [!question]- اعمل trace: لو الـ `for` loop استخدمت `i < q.size()` بدل الـ `size` المحفوظ، هتطبع إيه على الـ sample tree؟
> تلات سطور، `1 2 3`، وبعدين `4 5`، وبعدين `6`. الـ `q.size()` بيتقري تاني في كل check، فالحد بيتحرك: في اللفة الأولى، لما بتعمل pop لـ `1` وpush لـ `2` و`3` الـ loop بتكمّل لحد ما تدخل في level 2، وفي اللفة التانية، الـ pop من غير push بيخليها تقف قبل `6`. الـ nodes لسه بتطلع بترتيب الـ level order، بس نهايات السطور بتيجي في أماكن غلط.

### الـ Inorder من غير recursion

الـ recursive traversal بيستخدم الـ run-time stack عشان يفتكر الـ nodes اللي لسه لازم يرجعلها. في tree عميقة جدًا، قول مثلًا chain فيها مليون node، ده معناه مليون call مستنيين، وده ممكن يعمل overflow للـ run-time stack. النسخة الـ iterative بتحتفظ بالـ nodes دي في `std::stack` صريحة ([[Lecture 4 - Stack]]) بدل كده، ودي عايشة على الـ heap وتقدر تكبر أكتر بكتير.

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

الـ loop اللي جوه بتمشي شمال، وبتعمل push لكل node بتعدي عليه، ودول الـ nodes اللي لسه مستنيين لحظة الـ «root» بتاعتهم. لما توصل لـ `nullptr`، الـ top بتاع الـ stack بيبقى أقصى node على الشمال لسه ما اتزارش: اطبعه، وبعدين روح للـ right subtree بتاعته وكرر. والـ loop اللي برا بتفضل شغالة طول ما فيه يا إما subtree لسه ما اتمشاش فيها (`cur`) يا إما node مستني على الـ stack.

| الخطوة | العملية | الـ stack (من تحت لفوق) | قيمة `cur` بعدها | اللي اتطبع لحد دلوقتي |
|---|---|---|---|---|
| 1 | push لـ 1 و2 و4 وإنت ماشي شمال | `1, 2, 4` | `nullptr` | |
| 2 | pop لـ 4، اطبع، روح يمين | `1, 2` | `nullptr` | `4` |
| 3 | pop لـ 2، اطبع، روح يمين | `1` | `5` | `4 2` |
| 4 | push لـ 5 | `1, 5` | `nullptr` | `4 2` |
| 5 | pop لـ 5، اطبع، روح يمين | `1` | `nullptr` | `4 2 5` |
| 6 | pop لـ 1، اطبع، روح يمين | فاضية | `3` | `4 2 5 1` |
| 7 | push لـ 3 | `3` | `nullptr` | `4 2 5 1` |
| 8 | pop لـ 3، اطبع، روح يمين | فاضية | `6` | `4 2 5 1 3` |
| 9 | push لـ 6 | `6` | `nullptr` | `4 2 5 1 3` |
| 10 | pop لـ 6، اطبع، روح يمين | فاضية | `nullptr` | `4 2 5 1 3 6` |

بعد الخطوة 10، `cur` قيمته `nullptr` والـ stack فاضية، فالـ loop اللي برا بتقف. والـ output مطابق للـ `inorder` الـ recursive.

### البرنامج كله

دي الـ sample tree ومعاها كل الـ traversals في برنامج واحد. الـ constructor بتاع `Node` هو اللي ضفناه في القسم 6.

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

### الـ traversal بيكلّف كام؟ (إضافة)

كل traversal بيزور كل node من الـ nodes، وعددهم n، مرة واحدة وبيعمل شغل ثابت في كل زيارة، فكل واحد بياخد **O(n)** وقت. الفرق في الـ memory الزيادة:

| الـ traversal | الـ memory الزيادة | ليه |
|---|---|---|
| الـ preorder والـ inorder والـ postorder بالـ recursion | O(h) | call واحدة مستنية لكل level في الـ path الحالي، وh هو الـ height |
| الـ inorder الـ iterative | O(h) | الـ stack شايلة nodes الـ path الحالي |
| الـ level order | O(w) | الـ queue شايلة باقي level واحد زائد الـ children اللي اتعملهم push من الـ level اللي بعده، يعني 2w من الـ nodes بالكتير، وw هو عدد nodes أعرض level |

في الـ balanced tree، الـ h صغير (حوالي log₂ n) بس أعرض level ممكن يشيل حوالي نص الـ nodes، فالـ w بيبقى O(n). وفي chain فيها n من الـ nodes بيحصل العكس: h = n وw = 1.

---

## الـ Cheat sheet

- **الـ tree**: nodes متوصلة بـ edges، فيها **root** واحد، وكل node تاني ليه **parent واحد** بالظبط، فيبقى فيه path واحد بالظبط من الـ root لكل node. الـ tree اللي مش فاضية وفيها n من الـ nodes فيها **n − 1 من الـ edges**.
- **المصطلحات**: الـ parent، والـ child، والـ siblings (ليهم نفس الـ parent)، والـ **leaf** (ملهاش children)، والـ internal node (ليه child)، والـ ancestors (الـ path لفوق لحد الـ root)، والـ descendants، والـ **subtree** (node ومعاه كل الـ descendants بتوعه).
- **الـ binary tree**: بالكتير اتنين children، و**الـ left والـ right مكانين مختلفين**. الـ root على **level 1**، والـ **height** هو أكبر level. الـ level رقم L بيشيل بالكتير **2^(L − 1)** من الـ nodes، والـ height اللي قيمته h بيشيل بالكتير **2^h − 1**.
- **الأشكال**: الـ **full** يعني كل node عنده 0 أو 2 children، والـ **perfect** يعني full وكل level مليان، والـ **balanced** يعني الـ heights بتاعة الـ subtrees بتفرق بواحد بالكتير عند كل node، والـ **complete** يعني الـ levels مليانة ما عدا الأخير، اللي بيتملي من الشمال من غير فراغات. الـ perfect بتحقق كل الباقيين، والـ full tree ممكن تبقى مش balanced.
- **الـ linked node**: `struct Node { int val; Node* left; Node* right; Node(int v) : val(v), left(nullptr), right(nullptr) {} };` والـ child اللي مش موجود بيبقى `nullptr`.
- **الـ array (complete tree فيها n من الـ nodes، والـ root عند index 0)**: أماكن الـ children بتوع `i` هي **2i + 1** و**2i + 2** (الـ child بيبقى موجود بس لو مكانه أقل من n)، والـ parent عند **floor((i − 1) / 2)** لأي `i > 0`.
- **الـ traversals** (الـ left دايمًا قبل الـ right): الـ **preorder** هو الـ root وبعدين الـ left وبعدين الـ right، والـ **inorder** هو الـ left وبعدين الـ root وبعدين الـ right، والـ **postorder** هو الـ left وبعدين الـ right وبعدين الـ root. كل recursive function بتبدأ بـ `if (!root) return;` وبتحط الزيارة قبل الاتنين calls أو بينهم أو بعدهم. على مثال الـ tree (من `a` لـ `f`): الـ pre هو `a b d e c f`، والـ in هو `d b e a f c`، والـ post هو `d e b f c a`.
- **الاستخدامات**: الـ inorder بيقرا الـ binary search tree بالترتيب، والـ preorder بينسخ أو بيعمل serialization، والـ postorder بيمسح الـ tree (`freeTree`) وبيحسب قيمة الـ expression trees.
- **الـ expression tree**: الـ operators جوه والـ operands في الـ leaves. الـ preorder بيدي prefix، والـ postorder بيدي postfix، والـ inorder بيدي infix (ومحتاج أقواس). الـ `(A − (B × C)) + D` بيدي prefix قيمته `+ − A × B C D` وpostfix قيمته `A B C × − D +`.
- **البناء من الـ preorder والـ inorder**: أول قيمة في الـ preorder هي الـ root، وهو بيقسم الـ inorder لمجموعة شمال ومجموعة يمين، وحجم المجموعة الشمال k بيقولك إن الـ k قيم اللي بعده في الـ preorder هما الـ left subtree. كرر على كل مجموعة.
- **الـ level order**: queue، اعمل push للـ root، وفي كل لفة احفظ `size = q.size()`، واعمل pop للعدد ده من الـ nodes، واطبعهم، واعمل push للـ children بتوعهم. **الـ inorder الـ iterative**: stack، اعمل push وإنت نازل شمال، وبعدين pop واطبع، وبعدين روح يمين.
- **التكلفة**: كل traversal بياخد O(n) وقت، والـ recursion والـ inorder الـ iterative بيستخدموا O(h) مساحة زيادة، والـ level order بيستخدم O(w)، وw هو حجم أعرض level.

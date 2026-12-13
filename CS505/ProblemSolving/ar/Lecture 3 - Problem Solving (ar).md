---
tags: [cs505, cpp, linked-list, problem-solving]
course: "CS505"
lecture: 3
date: 2026-12-10
source_hash: d9acd27d8c70
---
# المحاضرة 3: حل المسائل

## الـ node اللي هنستخدمه

حلول الـ singly linked list في قسم **المسائل** بتستخدم `node` بتاع عدّ الكلمات من [[Lecture 3 - Linked List]]. في أمثلة LeetCode اعتبر `e.count` هو قيمة الـ node.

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

حل الـ doubly linked list بيستخدم `dnode` اللي في المحاضرة، وفيه وصلة اسمها `back`. وحل الـ list المترتبة بيستخدم العمليات المتاحة للكل في `List<keyType, dataType>` من المحاضرة. أما حلول الـ practice sheet فبتستخدم أنواع الـ nodes اللي في كل سؤال.

## الـ Practice sheet

### Q11: الإضافة والمسح في list فيها `head` و`tail`

> "ابدأ بالشكل ده `head → A(4) → B(8) → C(12) → nullptr`، و`tail` بيشاور على C. ضيف D(6) بعد A، وامسح B، وضيف E(2) في الأول، وبعد كده ضيف F(14) في الآخر. ارسم الـ list بعد كل عملية، وحدد الوصلات والـ pointers بتاعة الـ list اللي اتغيّرت."

كل عملية من دول واحدة من العمليات الأساسية في [[Lecture 3 - Linked List]]: الإضافة بعد node معين، ومسح node غير الأول، والإضافة في الأول، والإضافة في الآخر باستخدام `tail`. في كل إضافة بنظبط `next` بتاع الـ node الجديد الأول، وبعد كده الـ pointer اللي المفروض يشاور عليه.

| الخطوة | العملية | الـ assignments | الـ list بعدها | `head` | `tail` |
|---|---|---|---|---|---|
| 0 | البداية | | A(4) → B(8) → C(12) → nullptr | A | C |
| 1 | نضيف D بعد A | `D->next = B`، وبعدين `A->next = D` | A → D → B → C | A | C |
| 2 | نمسح B (دلوقتي اللي قبله هو D) | `D->next = C`، وبعدين `delete B` | A → D → C | A | C |
| 3 | نضيف E في الأول | `E->next = A`، وبعدين `head = E` | E → A → D → C | **E** | C |
| 4 | نضيف F في الآخر | `F->next = nullptr`، و`C->next = F`، وبعدين `tail = F` | E → A → D → C → F | E | **F** |

خلي بالك من الخطوة 2: بعد الخطوة 1، اللي قبل B بقى D مش A، فالوصلة اللي هتتغيّر هي `D->next`. الـ `head` بيتغيّر بس في الخطوة 3، والـ `tail` بس في الخطوة 4. في الآخر الـ list بتبقى **E → A → D → C → F**.

### Q12: امسح أول node بالـ key المطلوب

> "باستخدام singly linked list فيها `head` و`tail`، اكتب `bool removeFirst(int key)`. امسح أول node بالـ key المطلوب، ورجّع إذا كان حصل مسح ولا لأ، وراعي حالات المسح من الأول ومن الآخر ومن list فيها node واحد. اعمل trace لاتنين calls بالـ key اللي قيمته 7 على `7 → 3 → 7`، وبعدهم call بالـ key اللي قيمته 3."

امشي بـ `node` وخلي `prev` وراه بخطوة، زي القسم 4 من [[Lecture 3 - Linked List]]. لما تقف عند الـ node المطلوب، `prev` بيقولك تغيّر أنهي وصلة: لو ده أول node غيّر `head`، غير كده غيّر `prev->next`. لو ده كان آخر node، رجّع `tail` لـ `prev`. ولو الـ list فيها node واحد، قيمة `head` و`tail` الاتنين بتبقى `nullptr`.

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

سمي أول 7 باسم `7a` والتاني باسم `7b`.

| الـ call | وقفنا عند | `prev` | الوصلات اللي اتغيّرت | الـ list بعدها | `head` | `tail` | القيمة اللي رجعت |
|---|---|---|---|---|---|---|---|
| `removeFirst(7)` | 7a | `nullptr` | `head = 3` | `3 → 7b` | 3 | 7b | `true` |
| `removeFirst(7)` | 7b | 3 | `3.next = nullptr`، و`tail = 3` | 3 | 3 | 3 | `true` |
| `removeFirst(3)` | 3 | `nullptr` | `head = nullptr`، و`tail = nullptr` | فاضية | `nullptr` | `nullptr` | `true` |

التلات calls بيرجّعوا `true`، وبعد الأولى بتفضل **`3 → 7`**، وبعد التانية **3**، وبعد التالتة **الـ list بتبقى فاضية والاتنين pointers قيمتهم null**. لو ناديت الـ function بـ key مش موجود، بتقف لما `node == nullptr` وبترجّع `false` من غير ما تلمس الـ list.

### Q13: إضافة بالترتيب بتحافظ على ترتيب الـ elements المتساوية

> "اكتب `void orderedInsert(int key)` لـ singly linked list مترتبة تصاعدي وبنتابع أولها وآخرها بـ `head` و`tail`. ضيف الـ node الجديد بعد كل الـ nodes الموجودة اللي ليها نفس الـ key. ابدأ بـ `4 → 9a → 9b → 15`، واعمل trace لإضافة 2 وبعدها 9c وبعدها 20. الحروف بتميز بين الـ nodes المختلفة اللي الـ key بتاعها قيمته 9."

امشي لحد أول node الـ key بتاعه **أكبر من** `key`، وخلي `prev` وراك بخطوة. الشرط `next->key <= key` بيعدّي الـ keys المتساوية كمان، فأي 9 جديد بيتحط بعد كل التسعات اللي موجودة أصلًا. الـ node الجديد بيروح بين `prev` و`next`: لو قيمة `prev` هي `nullptr` يبقى هو الأول، ولو قيمة `next` هي `nullptr` يبقى هو الأخير. دي نفس فكرة `orderInsert` في القسم 7 من [[Lecture 3 - Linked List]].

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

| اللي هنضيفه | عدّينا على | وقفنا و`prev` و`next` عند | الوصلات اللي اتغيّرت | الـ list بعدها |
|---|---|---|---|---|
| 2 | مفيش (عشان `4 > 2`) | `nullptr`، و4 | `2.next = 4`، و`head = 2` | `2 → 4 → 9a → 9b → 15` |
| 9c | 2، 4، 9a، 9b | 9b، 15 | `9c.next = 15`، و`9b.next = 9c` | `2 → 4 → 9a → 9b → 9c → 15` |
| 20 | 2، 4، 9a، 9b، 9c، 15 | 15، و`nullptr` | `20.next = nullptr`، و`15.next = 20`، و`tail = 20` | `2 → 4 → 9a → 9b → 9c → 15 → 20` |

بعد أول إضافة الـ list بتبقى **`2 → 4 → 9a → 9b → 15`**، وبعد التانية **`2 → 4 → 9a → 9b → 9c → 15`**، وبعد التالتة **`2 → 4 → 9a → 9b → 9c → 15 → 20`**. لو استخدمنا `<` بدل `<=` كنا هنقف عند 9a، و9c كان هيتحط قبل التسعتين القدام.

### Q14: اعمل trace للـ pointer اللي اسمه `current`

> "عندك list فيها `head` و`tail` و`current`. في الأول شكلها `10 → 20 → 30`، و`current` عند 20. اعمل trace لـ `insertAfter(25)` وبعدها `advance()` وبعدها `deleteEnd()` وبعدها `toEnd()` وبعدها `deleteHead()`. الإضافة بتنقل `current` للـ node الجديد، و`advance()` بتحرّكه node واحد لقدام، و`deleteEnd()` بتفضّيه، و`toEnd()` بتخليه يشاور على آخر node، و`deleteHead()` مبتفضّيهوش إلا لو كان بيشاور على الـ node اللي اتمسح. وري شكل الـ list والتلاتة pointers بعد كل call."

السؤال محدد قواعد للـ pointer اللي اسمه `current`، وهي مختلفة عن قواعد الـ class اللي اسمه `List` في الـ slides (هناك `insertAfter` بتسيب المكان الحالي زي ما هو). راجع التحذير في آخر القسم 6 من [[Lecture 3 - Linked List]]. هنا امشي على قواعد السؤال.

| الـ call | إيه اللي بيحصل؟ | الـ list بعدها | `head` | `tail` | `current` |
|---|---|---|---|---|---|
| البداية | | `10 → 20 → 30` | 10 | 30 | 20 |
| `insertAfter(25)` | بنحط 25 بعد 20، والإضافة بتخلي 25 هو الحالي | `10 → 20 → 25 → 30` | 10 | 30 | 25 |
| `advance()` | بنتحرّك node واحد لقدام | `10 → 20 → 25 → 30` | 10 | 30 | 30 |
| `deleteEnd()` | بنشيل 30، و25 بيبقى الأخير، والمكان الحالي بيفضى | `10 → 20 → 25` | 10 | 25 | `nullptr` |
| `toEnd()` | المكان الحالي بيبقى عند آخر node | `10 → 20 → 25` | 10 | 25 | 25 |
| `deleteHead()` | بنشيل 10، والمكان الحالي كان عند 25 مش 10، فبيفضل زي ما هو | `20 → 25` | 20 | 25 | 25 |

في الآخر عندنا **`20 → 25`، و`head` عند 20، و`tail` عند 25، و`current` عند 25**. في `deleteEnd`، آخر الـ list بيرجع لـ 25 عشان ده الـ node اللي قبل الـ 30 اللي اتمسح. وفي `deleteHead`، الـ node الحالي لسه موجود، فالمكان الحالي مبيفضاش.

### Q15: تعديل الوصلات في circular doubly linked list

> "عندك circular doubly linked list فيها A وB وC وD بالترتيب ده، و`head` بيشاور على A. امسح A، وخلي `head` عند B، وضيف X بين D وB مع تثبيت `head` عند B. اكتب كل الـ assignments بتاعة `next` و`prev` في كل عملية، وبعد كده وري لفة كاملة من `head` في كل اتجاه."

في الـ circular doubly linked list، كل node ليه `next` و`prev` بيشاوروا على جيران فعليين، فجيران A هما D (قبله) وB (بعده). الـ `prev` في الـ sheet هو `back` في الـ slides (القسم 5 من [[Lecture 3 - Linked List]]).

**امسح A.** خلي جيران A يعدّوا من حواليه، وحرّك `head`، وبعد كده حرّر مكان A:

```cpp
D->next = B;    // A->prev->next = A->next
B->prev = D;    // A->next->prev = A->prev
head = B;
delete A;
```

دلوقتي الـ list بقت B ⇄ C ⇄ D، والـ `next` بتاع D راجع يشاور على B.

**ضيف X بين D وB.** ظبط وصلات X نفسه الأول، وبعد كده الوصلتين اللي بيشاوروا عليه:

```cpp
X->prev = D;
X->next = B;
D->next = X;
B->prev = X;
```

| الـ Node | `prev` | `next` |
|---|---|---|
| B | X | C |
| C | B | D |
| D | C | X |
| X | D | B |

لو مشيت ورا `next` من `head`: **B → C → D → X → B**. ولو مشيت ورا `prev` من `head`: **B → X → D → C → B**. كل لفة بتقف لما ترجع لـ B.

---

## أنماط المسائل

بنحسب التكلفة بعدد المرات اللي بنعدّي فيها على الـ nodes وبنحدّث فيها الـ pointers، على أساس إن حجم البيانات ثابت. المساحة الزيادة مش بنحسب فيها اللي بنطبعه ولا الـ nodes المطلوب منك تعملها. لو عندنا اتنين lists، أطوالهم `m` و`n`.

| المسألة | الفكرة الأساسية | الوقت / المساحة الزيادة |
|---|---|---|
| بناء list كلمات والمرور عليها | خلي قيمة آخر وصلة `nullptr` | المرور بياخد O(n) / O(1) |
| الإضافة في الأول أو بعد node أو في الآخر | احفظ الـ address بتاع اللي بعده في الـ node الجديد قبل ما توصّله بالـ list | لو معاك اللي قبله أو `tail` بتاخد O(1)، ولو هتمشي للآخر بتاخد O(n) / O(1) |
| المسح من الأول أو بعد node معين | غيّر اتجاه الوصلة اللي بتشاور على الـ node قبل ما تحرّر مكانه | لو عارف المكان بتاخد O(1)، ولو بتدور على كلمة بتاخد O(n) / O(1) |
| المرور على circular list | قف لما الـ cursor يرجع لأول node | O(n) / O(1) |
| استخدام الـ cursor في الـ List المترتبة | تابع كل عملية بتسيب المكان الحالي فين | عمليات أول الـ list أو الـ cursor بتاخد O(1)، وكل بحث أو إضافة بالترتيب أو مشي للآخر أو عدّ أو مرور بياخد O(n) / O(1) |
| إيجاد الـ node اللي في النص | حرّك pointer خطوة والتاني خطوتين | O(n) / O(1) |
| عكس linked list | احفظ الـ address بتاع الـ node اللي بعده قبل ما تعكس اتجاه الوصلة | O(n) / O(1) |
| دمج اتنين lists مترتبين | قارن أول node في كل list، وضيف الأصغر واتحرّك في الـ list اللي جه منها | O(m + n) / O(1) |
| تعديل circular doubly linked list | وصّل الجارين من جديد، وخلي `head` عند node هيفضل موجود | كل تعديل بياخد O(1)، والمرور بياخد O(n) / O(1) |
| إيجاد نقطة تقاطع اتنين lists | لما كل pointer يوصل للآخر، انقله لأول الـ list التانية | O(m + n) / O(1) |
| إيجاد بداية cycle | خليهم يتقابلوا بسرعتين مختلفتين، وبعدها امشي بنفس السرعة | O(n) / O(1) |

> [!tip] إمتى تختار linked list؟
> اختار linked list لو المسألة فيها إضافة أو مسح في الأول أو بعد node معروف، أو الحجم بيتغيّر وقت التشغيل، أو مطلوب منك تعيد توصيل الـ nodes في مكانها من غير memory زيادة. واختار array لو محتاج توصل بسرعة لأي element مباشرةً بالـ index زي `a[i]`.

---

## المسائل

### بناء list كلمات والمرور عليها (من الـ slides)

> "احجز اتنين nodes لـ `hat 2` و`top 3`، ووصّلهم بالترتيب ده، واطبع الاتنين."

خلي قيمة `next` في آخر node تبقى `nullptr`، وخلي `next` بتاع أول node يشاور على الأخير. كده تقدر تبدأ من أول node وتمشي ورا `next` لحد ما قيمة `cursor` تبقى `nullptr`.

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

| الخطوة | `cursor` | اللي اتطبع في الخطوة دي |
|---|---|---|
| نبدأ من `p` | hat | `hat 2` |
| نمشي ورا `p->next` | top | `top 3` |
| نمشي ورا `q->next` | `nullptr` | نقف |

### الإضافة في الأول أو بعد node أو في الآخر (من الـ slides)

> "ابدأ بـ `hat 2 → top 3`. ضيف `if 4` في الأول، وحط `the 5` بعد `hat 2`، وضيف `and 1` في الآخر."

اعمل الـ node الجديد وحدد من البداية هيشاور على مين. لو بتضيف في الأول أو النص، بتجيب الـ address بتاع اللي بعده من `head` أو `cursor->next`. لو بتضيف في الآخر، امشي لحد آخر node وخلي الـ node الجديد يشاور على `nullptr`. سؤال Q11 بيوريك الإضافة في الآخر لو عندك أصلًا pointer اسمه `tail`.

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

| الخطوة | `next` بتاع الـ node الجديد | الوصلة اللي غيّرنا اتجاهها | الـ list من `head` |
|---|---|---|---|
| البداية | | | hat 2 → top 3 |
| نضيف if 4 في الأول | hat | `head` بيشاور على if | if 4 → hat 2 → top 3 |
| نحط the 5 بعد hat | top | `hat->next` بيشاور على the | if 4 → hat 2 → the 5 → top 3 |
| نضيف and 1 في الآخر | `nullptr` | `top->next` بيشاور على and | if 4 → hat 2 → the 5 → top 3 → and 1 |

> [!danger] لو كتبت فوق الـ address بتاع اللي بعده بدري
> لو عملت `cursor->next = p` وبعد كده نسخت `cursor->next` في `p->next`، الـ node الجديد هيشاور على نفسه. في الإضافة في النص، هتفضل تكرر `the` وانت ماشي وهتضيع الوصلة اللي بتوصّل لـ `top`.

### المسح من الأول أو بعد node معين (من الـ slides)

> "شيل `if` من الأول وشيل الـ node اللي بعد `hat` من الـ list دي `if → hat → the → top`. بعد كده استخدم نفس العمليات عشان تمسح كلمة لما تكون عارف قيمتها بس."

بتغيّر `head` عشان تشيل أول node، و`cursor->next` عشان تشيل الـ node اللي بعد `cursor`. لو مش عارف غير الكلمة، حرّك `prev` ورا الـ node اللي بتفحصه بخطوة. كود الـ slides لمسح node غير الأول بياخد اللي قبله على إنه `cursor`. سؤال Q12 بيضيف التعديلات المطلوبة لو الـ list فيها pointer اسمه `tail`.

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

| الخطوة | الـ node اللي هنحرّر مكانه | الوصلة اللي غيّرنا اتجاهها | الـ list من `head` |
|---|---|---|---|
| البداية | | | if → hat → the → top |
| `deleteFirst(head)` | if | `head` بيشاور على hat | hat → the → top |
| `deleteAfter(hat)` | the | `hat->next` بيشاور على top | hat → top |
| `deleteWord(head, "cat")` | مفيش، وبترجّع `false` | مفيش | hat → top |
| `deleteWord(head, "top")` | top | قيمة `hat->next` بقت `nullptr` | hat |
| `deleteWord(head, "hat")` | hat | قيمة `head` بقت `nullptr` | فاضية |

في مثال المحاضرة `a → b → c`، مسح `b` بيخلي `a->next` يشاور على `c`. وبعد كده مسح `a` بينقل `head` لـ `c`.

### المرور على circular list (من الـ slides)

> "اطبع كل node مرة واحدة لما آخر node يرجع يشاور على `head`."

اتأكد إن الـ list مش فاضية. الـ loop بتاعة `do` و`while` بتطبع الـ node اللي عند `head` في أول لفة، وبتقف أول ما `cursor` يرجع له.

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

| اللفة | `cursor` قبل الطباعة | اللي اتطبع | `cursor` بعد ما اتحرّك |
|---|---|---|---|
| 1 | A | A | B |
| 2 | B | B | C |
| 3 | C | C | D |
| 4 | D | D | A، نقف |

### استخدام الـ cursor في الـ List المترتبة (من الـ slides)

> "اعمل list كلمات مترتبة، وعدل بيانات الـ key اللي قيمته 20، وضيف 25 بعده، وشيل أول node، وهات آخر كلمة."

استخدم `List.h` و`List.cpp` من قسم الكود في [[Lecture 3 - Linked List]]. احفظ البرنامج ده جنب الملفين واعمل compile للبرنامج لوحده. الـ header بيضم تعريفات الـ template. الـ `search(20)` بتحدد المكان الحالي قبل ما `updateData` و`insertAfter` يستخدموه. الإضافة حسب المكان هنا بتحافظ على الترتيب عشان مكان 25 بين 20 و30.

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

| الخطوة | الـ list من `head`، كل key ومعاه الكلمة | `prev` | `cursor` |
|---|---|---|---|
| البداية | فاضية | `nullptr` | `nullptr` |
| `orderInsert(30, "top")` | `30 top` | `nullptr` | 30 |
| `orderInsert(10, "if")` | `10 if → 30 top` | `nullptr` | 10 |
| `orderInsert(20, "hat")` | `10 if → 20 hat → 30 top` | 10 | 20 |
| `search(20)` | `10 if → 20 hat → 30 top` | 10 | 20 |
| `updateData("cap")` | `10 if → 20 cap → 30 top` | 10 | 20 |
| `insertAfter(25, "the")` | `10 if → 20 cap → 25 the → 30 top` | 10 | 20 |
| `deleteFirst()` | `20 cap → 25 the → 30 top` | `nullptr` | 20 |
| `toEnd()` | `20 cap → 25 the → 30 top` | 25 | 30 |

أول مرة بنعدّي على الـ list بنطبع `10 if` و`20 hat` و`30 top`، كل واحدة في سطر. تاني مرة بنطبع `20 cap` و`25 the` و`30 top`. آخر سطر هو `top 3`. عشان تعمل trace لـ `toEnd()` وكام عملية على `List<int, char>` خطوة بخطوة، راجع القسم 7 من [[Lecture 3 - Linked List]].

> [!warning] اتأكد من المكان الحالي بعد البحث
> لو `search` ملقتش حاجة، بتسيب قيمة `cursor` عند `nullptr` حتى لو الـ list فيها nodes. اتأكد من القيمة اللي رجعت قبل ما تقرا الـ node الحالي أو تعدله.

### إزاي تلاقي الـ node اللي في النص؟ (LeetCode 876)

> "رجّع الـ node اللي في نص الـ singly linked list. لو فيه اتنين في النص، رجّع التاني."

ابدأ بـ `slow` و`fast` عند `head`. قصاد كل خطوتين يقدر `fast` ياخدهم، `slow` بياخد خطوة واحدة. بعد `k` لفات، المسافة بين `slow` و`head` بتبقى `k` وصلات. عدد اللفات `n / 2` بالـ integer division، وده بيخلي `slow` يقف عند التاني من الاتنين اللي في النص لو طول الـ list زوجي. لو الـ list فاضية، الـ function بترجّع `nullptr`.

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

| الخطوة | `slow` | `fast` |
|---|---|---|
| البداية | 1 | 1 |
| أول لفة | 2 | 3 |
| تاني لفة | 3 | `nullptr` |

لو الـ list هي `1 → 2 → 3 → 4`، الـ function بترجّع الـ node اللي قيمته `3`.

### عكس linked list (LeetCode 206)

الـ `prev` بيشاور على بداية الجزء اللي عكسته، والـ `cursor` على أول node لسه هتشتغل عليه. احفظ قيمة `next` القديمة بتاعته، وخليه يشاور لورا على `prev`، وبعد كده حرّك الاتنين pointers لقدام. لما قيمة `cursor` تبقى `nullptr`، `prev` بيبقى هو بداية الـ list الجديدة.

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

| الـ node اللي اشتغلنا عليه | قيمة `next` اللي حفظناها | الـ list من `prev` بعد اللفة | `cursor` بعد اللفة |
|---|---|---|---|
| لسه مفيش | | فاضية | 1 |
| 1 | 2 | `1 → nullptr` | 2 |
| 2 | 3 | `2 → 1 → nullptr` | 3 |
| 3 | `nullptr` | `3 → 2 → 1 → nullptr` | `nullptr` |

لو بدأنا بـ `1 → 2 → 3`، الـ function بترجّع `3` كبداية للـ list، واللي كان الأول بقى الأخير.

### دمج اتنين lists مترتبين (LeetCode 21)

> "غيّر الوصلات في اتنين lists مترتبين تصاعدي ومفيش بينهم أي nodes مشتركة، عشان تعمل منهم list واحدة مترتبة."

أول node فاضل في كل list هو أصغر واحد فيها. وصّل الأصغر من الاتنين بآخر الـ list اللي بتبنيها، وحرّك الـ pointer بتاع الـ list اللي أخدته منها. حط node مؤقت قبل النتيجة عشان تستخدم نفس سطر الـ assignment في أول وصلة وفي كل الوصلات اللي بعدها. لما واحدة من الـ lists تخلص، وصّل باقي التانية كله في خطوة واحدة.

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

| الخطوة | الوصلة اللي ظبطناها | `tail` بعد الخطوة | `a` | `b` |
|---|---|---|---|---|
| البداية | | dummy | A1 | B1 |
| عند التساوي ناخد A1 | dummy → A1 | A1 | A3 | B1 |
| ناخد B1 | A1 → B1 | B1 | A3 | B2 |
| ناخد B2 | B1 → B2 | B2 | A3 | B4 |
| ناخد A3 | B2 → A3 | A3 | A5 | B4 |
| ناخد B4 | A3 → B4 | B4 | A5 | `nullptr` |
| نوصّل الباقي | B4 → A5 | B4 | A5 | `nullptr` |

القيم بعد الدمج هي `1 → 1 → 2 → 3 → 4 → 5`. الـ pointer اللي بيرجع هو `dummy.next`، وبيشاور على A1 من الـ list الأصلية.

### تعديل circular doubly linked list (من الـ slides)

> "ابدأ بالدايرة دي `A ⇄ B ⇄ C ⇄ A`. ضيف X بين C وA، وخلي A هو `head`، وبعد كده شيل B. بعد كل تعديل، اطبع لقدام من `head` ولورا من آخر node."

استخدم وصلات الجيران الموجودين عشان تضيف node أو تشيله. لو الدايرة مش فاضية، آخر node هو `head->back`. لو ضفت بعده، الـ node الجديد بيتوصّل بـ `head` في الاتجاهين. في المسح، فضّي `head` لو الـ node لوحده. ولو هتمسح `head` من دايرة أكبر، حرّكه لقدام قبل ما تحرّر مكان أول node القديم.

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

| الخطوة | وصلات `next` اللي اتغيّرت | وصلات `back` اللي اتغيّرت | `head` | اللي اتطبع |
|---|---|---|---|---|
| البداية | | | A | `A B C \| C B A` |
| نضيف X في الآخر | X لـ A، وC لـ X | X لـ C، وA لـ X | A | `A B C X \| X C B A` |
| نشيل B | A لـ C | C لـ A | A | `A C X \| X C A` |

في دايرة المحاضرة `P ⇄ Q ⇄ R ⇄ S ⇄ P`، لما بنمسح R بنكتب `Q->next = S` و`S->back = Q`. لو بدأنا من P ومشينا ورا `next` هنعدّي على P وQ وS قبل ما نرجع لـ P. سؤال Q15 بيعمل trace لحالة مسح أول node.

### إزاي تلاقي نقطة تقاطع اتنين lists؟ (LeetCode 160)

> "رجّع أول node مشترك بين اتنين singly linked lists مفيهمش cycles، أو `nullptr` لو مفيش بينهم أي nodes مشتركة."

ابدأ من أول كل list. لما pointer يوصل لـ `nullptr`، ابدأ بيه من أول الـ list التانية في اللفة اللي بعدها. كده كل pointer بيعدّي على الجزئين اللي قبل التقاطع في الـ lists الاتنين. تبديل البدايات بيلغي فرق الطول بين الجزئين، فالاتنين pointers بيوصلوا لأول node مشترك مع بعض. لو الـ lists منفصلين، الاتنين pointers بيوصلوا لـ `nullptr` في نهاية المسارين دول.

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

| الخطوة | `a` | `b` |
|---|---|---|
| البداية | A1 | B1 |
| 1 | A2 | C1 |
| 2 | C1 | C2 |
| 3 | C2 | `nullptr` |
| 4 | `nullptr` | A1 |
| 5 | B1 | A2 |
| 6 | C1 | C1، نقف |

النتيجة هي الـ node اللي اسمه C1. A1 وB1 ليهم نفس القيمة بس الـ addresses مختلفة، فالـ loop بتكمل لما بتقارنهم.

### إزاي تلاقي بداية الـ cycle؟ (LeetCode 142)

> "رجّع أول node في الـ cycle وانت ماشي من `head`، أو `nullptr` لو الـ list ليها نهاية."

حرّك `slow` وصلة واحدة في المرة و`fast` وصلتين. جوه الـ cycle، الـ `fast` بيكسب وصلة على `slow` في كل لفة لحد ما يلحقه. لو `fast` مش قادر يتحرّك وصلتين، يبقى الـ list مفيهاش cycle.

عند نقطة التقابل، افترض إن `slow` مشي `t` خطوة. يبقى `fast` مشي `2t`، فالفرق `t` بيساوي عدد كامل من اللفات حوالين الـ cycle. لو المدخل على بُعد `d` وصلات من `head`، يبقى وانت ماشي من `head` وصلت لنقطة التقابل بعد ما عدّيت المدخل بـ `t - d` خطوة. لو مشيت `d` خطوة كمان من نقطة التقابل هترجع للمدخل. رجّع واحد من الـ pointers لـ `head` وحرّك الاتنين خطوة خطوة مع بعض عشان تلاقي المدخل من غير ما تعدّ.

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

| الخطوة | `slow` | `fast` | `entry` |
|---|---|---|---|
| البداية | 1 | 1 | |
| أول لفة | 2 | 3 | |
| تاني لفة | 3 | 5 | |
| تالت لفة | 4 | 4، اتقابلوا | |
| نبدأ ندور على المدخل | 4 | 4 | 1 |
| نحرّك `slow` و`entry` | 5 | 4 | 2 |
| نتحرّك تاني | 3 | 4 | 3، نرجّعه |

لو الـ list هي `1 → 2 → 3 → 4 → 5 → 3`، الاتنين pointers بيتقابلوا أول مرة عند `4`. الـ cycle بتبدأ عند `3`.

> [!tip] إزاي تعمل trace للمسائل دي بإيدك؟
> ارسم صندوق لكل node وسهم لكل وصلة، وارسم الوصلات من جديد بعد كل assignment لـ pointer. ادي الـ nodes اللي قيمها متساوية أسامي مختلفة عشان تعرف إمتى اتنين pointers بيوصلوا لنفس الـ node. جرب دايمًا الحالات الخاصة: list فاضية، وnode واحد، واتنين nodes، وتغيير أول أو آخر الـ list، والرجوع للأول في الدايرة.

---

## الـ Cheat sheet

- **توصيل node جديد**: احفظ الـ address بتاع اللي بعده بـ `p->next = cursor->next` قبل ما تغيّر اتجاه الوصلة بـ `cursor->next = p`.
- **افصل الـ node قبل ما تحرّر مكانه**: استخدم `cursor->next = q->next` قبل `delete q` لما `q` يبقى بعد `cursor`. لو ده أول node، غيّر اتجاه `head`.
- **افتكر اللي قبله**: لو هتحتاج الوصلة اللي بتشاور على الـ node الحالي، حرّك `prev = cursor` قبل `cursor = cursor->next`.
- **راجع شرط التوقف**: استخدم `cursor != nullptr` لو الـ list خطية. لو عندك دايرة مش فاضية، استخدم loop من نوع `do` و`while` بالشرط `cursor != head` عشان تعدّي على أول node مرة واحدة.
- **اتأكد قبل ما تتحرّك وصلتين**: استخدم `fast != nullptr && fast->next != nullptr` قبل `fast = fast->next->next`.
- **احفظ الباقي قبل ما تعكس الاتجاه**: استخدم `node* next = cursor->next` قبل ما تغيّر اتجاه `cursor->next`.
- **وصّل عن طريق node مؤقت في الأول**: ابدأ بـ `node* tail = &dummy` ورجّع `dummy.next` لو ده هيخليك تضيف كل node بنفس الطريقة.
- **راجع الاتجاهين في الدايرة**: لكل node، لازم `cursor->next->back == cursor` وكمان `cursor->back->next == cursor`.

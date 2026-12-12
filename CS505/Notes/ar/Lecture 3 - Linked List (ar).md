---
tags: [cs505, cpp, linked-list, nodes, doubly-linked-list, circular-list, class-templates]
course: "CS505"
lecture: 3
date: 2026-12-10
source: "Lecture 3 Linked List.pdf"
source_hash: 970ef2fe4ce2
---
# المحاضرة 3: الـ Linked List

> [!summary] الفكرة في سطر واحد
> الـ linked list بتحط كل element في **node** لوحده على الـ heap، وفيه الـ data وpointer اسمه `next` بيشاور على الـ node اللي بعده. الـ `head` بيشاور على أول node، وقيمة `next` في آخر node هي `nullptr`. عشان تضيف أو تمسح، كل اللي بتعمله إنك تغيّر كام pointer، فالمهم إنك **تغيّر الـ pointers دول بالترتيب الصح**: وصّل الـ node الجديد باللي بعده قبل ما تخلي أي حاجة تشاور عليه، ولما تفصل node خليك محتفظ بـ pointer ليه لحد ما تعمل له `delete`.

اللي قبلها: [[Lecture 2 - Elementary Data Structures]] · اللي بعدها: [[Lecture 4 - Stack]] · حل المسائل: [[Lecture 3 - Problem Solving]]

> [!info] المحتوى ده جاي منين
> الأقسام ماشية ورا الـ slides، وأسئلة الـ practice sheet من 11 لـ 15 محلولة في [[Lecture 3 - Problem Solving]]. كمّلنا الكود الناقص بتاع الـ methods في `List`، وضفنا الإضافة والمسح في الـ doubly linked list، وحطينا الأمثلة جوه `main` عشان تشتغل. هنوضح كل إضافة في مكانها، وأي غلطة في الـ slides صلّحناها ونبّهنا عليها في مكانها برضه. الـ slides بتكتب `NULL`، وإحنا هنا بنكتب `nullptr`.

---

## 1. ليه نستخدم linked list؟

في [[Lecture 2 - Elementary Data Structures]] خزّنّا مجموعة عناصر بالترتيب في array، يعني block واحد في الـ memory والعناصر جنب بعض. الترتيب ده ليه تكلفتين. حجم الـ block بيتحدد أول ما تحجزه، فعشان تكبّره لازم تحجز block أكبر وتنسخ كل حاجة. ولو عايز تضيف عنصر قريب من الأول، لازم تزق كل عنصر بعده مكان واحد لليمين.

الـ **linked list** بتوفّر التكلفتين دول عشان مش لازم العناصر تبقى جنب بعض. كل element ليه block صغير لوحده على الـ heap اسمه **node**. وجنب الـ data، كل node بيخزن الـ address بتاع الـ node اللي بعده. الـ addresses دول هما اللي بيحددوا ترتيب الـ list، مش أماكن الـ nodes في الـ memory.

```mermaid
flowchart LR
    head([head]) --> A["10"] --> B["20"] --> C["30"] --> D["40"] --> N(["nullptr"])
```

الـ slides بتسمّي الأجزاء كده:

- **`head`** ده pointer بيشاور على أول node. هو نفسه مش node، ده اللي بتوصل منه للـ list.
- كل node فيه عنصر البيانات `e` ومعاه pointer اسمه **`next`** بيشاور على الـ node اللي بعده.
- **قيمة `next` في آخر node هي `nullptr`**. كده الـ loop بتعرف إن الـ list خلصت.
- الـ **`cursor`** ده pointer بيشاور على **الـ node الحالي**. في الـ list دي يقدر يتحرك في اتجاه واحد بس، لقدّام عن طريق `cursor->next`، عشان مثلًا يعدّي على كل node بالترتيب.

> [!tip] خرز الأطفال اللي بيشبك في بعضه
> الـ slides بتشبّه الـ linked list بخرز الأطفال. كل خرزة بتشبك في اللي بعدها، فتقدر تفتح السلسلة من أي حتة وتزوّد خرزة أو تشيل واحدة وتقفلها تاني من غير ما تلمس باقي الخرز. الـ pointers هي اللي بتشبك الخرز في بعضه: لما تغيّر قيمة `next` في node واحد، بتفتح السلسلة أو بتقفلها عند النقطة دي.

في المقابل، الوصول لعنصر بمكانه بقى أصعب. الـ array بتوصل للعنصر رقم `i` بحسبة واحدة للـ address، وهي `a[i]`. الـ linked list مفيهاش الاختصار ده: عشان توصل لخامس node، بتبدأ من `head` وتمشي ورا `next` أربع مرات.

الجدول بيقارن التكلفة باستخدام رمزين. **O(1)** معناها إن عدد الخطوات ثابت مهما كان طول المجموعة، و**O(n)** معناها إن الشغل بيزيد مع عدد العناصر `n`.

| | الـ Array (من [[Lecture 2 - Elementary Data Structures]]) | الـ Singly linked list |
|---|---|---|
| الترتيب في الـ memory | block واحد، والعناصر جنب بعض | كل node لوحده في أي حتة على الـ heap |
| الحجم | ثابت لكل block، وعشان تكبّر بتنسخ كل عنصر | بتكبر وبتصغر بمقدار node واحد في المرة |
| الوصول للعنصر رقم `i` | مباشرةً بـ `a[i]`، بتكلفة O(1) | بتمشي من `head`، بتكلفة O(n) |
| الإضافة أو المسح في الأول | بتحرّك كل عنصر، بتكلفة O(n) | بتغيّر pointer أو اتنين، بتكلفة O(1) |
| الإضافة بعد node بتشاور عليه بالفعل | بتحرّك الباقي، بتكلفة O(n) | بتغيّر اتنين pointers، بتكلفة O(1) |
| الـ memory الزيادة | مفيش | pointer واحد لكل node |

---

## 2. إزاي تعرّف الـ nodes وتوصّلها ببعض؟

مثال الـ slides بيخزن كلمات من القاموس وعدد مرات ظهور كل كلمة في مستند. عندنا اتنين structs، واحد لعنصر البيانات والتاني للـ node:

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

جوه `node` فيه `node*` مع إن تعريف `node` لسه مخلصش. في `C++` ينفع تعمل pointer لـ struct لسه بتعرّفه، عشان تخزين الـ address مش محتاج تعرف شكل الحاجة اللي بيشاور عليها بالكامل، فالـ compiler يقدر يحجز مكان لـ `next` قبل ما تعريف `node` يخلص. إنما لو `node` جواه `node` كامل، حجمه هيبقى مالوش نهاية، فعشان كده لو حطّيت member من النوع `node` (من غير الـ `*`) الكود مش هيعمل compile.

لو عندك pointer اسمه `p` بيشاور على node، يبقى `p->e.word` هو الـ string، و`p->e.count` هو العدد الصحيح، و`p->next` هو الـ address بتاع الـ node اللي بعده. السهم بيوصّلك لـ member عن طريق pointer، وبعد كده النقطة بتوصّلك لـ member جوه `e`، زي ما شفنا في [[Lecture 1 - Pointers]].

دي كل خطوات الـ slides في برنامج واحد: احجز اتنين nodes، واملأ البيانات بتاعتهم، ووصّلهم ببعض.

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

البرنامج بيطبع `hat 2` وبعدها `top 3`. والـ list كلها عبارة عن الوصلتين دول:

```mermaid
flowchart LR
    p([p]) --> hat["hat | 2 | next"]
    q([q]) --> top["top | 3 | nullptr"]
    hat -->|"p->next = q"| top
```

الـ loop بتاعة `for` دي هي الطريقة المعتادة للـ **traversal**. الـ `cursor` بيبدأ عند أول node، وكل مرة `cursor = cursor->next` بتحرّكه node واحد لقدّام. بعد آخر node، قيمة `cursor` بتبقى `nullptr` والـ loop بتقف. مينفعش تكتب `cursor++`، عشان كده هتروح للـ address اللي بعده في الـ memory، والـ node اللي بعده ممكن يبقى في أي حتة.

> [!warning] قيمة `next` في الـ node الجديد لسه مش متحددة
> لما بتكتب `new node`، ده مش بيحدد قيمة `next`، وعشان كده الـ slides بترسم `?` في المكان ده قبل ما توصل الـ nodes ببعض. لو مشيت ورا الـ pointer ده، أو فضلت تلف لحد `nullptr` في list محددتش فيها قيمة `next` في آخر node، ده اسمه undefined behavior. حط قيمة في `next` بتاع كل node جديد (عنوان node تاني أو `nullptr`) قبل ما أي حاجة تمشي على الـ list.

---

## 3. إضافة node

الـ slides بتعرض خمس عمليات أساسية: تلات طرق للإضافة (في الأول، وبعد node معيّن، وفي الآخر) وطريقتين للمسح (مسح أول node، ومسح أي node غير الأول). في القسم ده هنطبّق طرق الإضافة على المثال اللي الـ slides ماشية عليه، وهنبدأ بالـ list دي: `hat 2 → top 3`.

كل إضافة ليها نفس التلات خطوات، والـ slides مرقّماهم من 1 لـ 3 في الرسومات: اعمل الـ node الجديد، وخلّيه يشاور على اللي بعده، وبعد كده خلّي اللي قبله (أو `head`) يشاور عليه.

### الإضافة في الأول

الـ node الجديد هيتحط قبل أول node موجود دلوقتي، فالـ pointer اللي هيشاور عليه هو `head` نفسه:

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

نفس الكود بيشتغل لو الـ list فاضية. ساعتها قيمة `head` بتبقى `nullptr`، فالخطوة 2 بتخلي `next` بتاع الـ node الجديد قيمته `nullptr`، والخطوة 3 بتخليه الـ node الوحيد.

### الإضافة بعد node معيّن

الـ `cursor` بيشاور على الـ node اللي عايزين نضيف بعده. في الـ slides، الـ `cursor` واقف عند `hat 2`، وهنحط `the 5` بين `hat` و`top`:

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

السهم المنقّط هو الوصلة القديمة من `hat` لـ `top`، وهي اللي الخطوة 3 بتستبدلها.

مهما كان طول الـ list، فيه اتنين pointers بس بيتغيّروا، وهما `p->next` و`cursor->next`. دي الإضافة اللي تكلفتها O(1) في جدول القسم 1، وشرطها إن `cursor` يكون واقف أصلًا عند الـ node اللي هنضيف بعده.

> [!tip] وصّل الـ node الجديد باللي بعده الأول
> الخطوة 2 بتكتب بس في الـ node الجديد، ولسه مفيش حاجة في الـ list بتشاور عليه، فمش ممكن تبوّظ الـ list. الخطوة 3 هي اللي بتغيّر الـ list. بالترتيب ده، الـ address بتاع الـ node اللي بعده بيكون اتحفظ فعلًا في الـ node الجديد قبل ما تكتب فوق قيمة `cursor->next`.

```cpp
p->e = el;
cursor->next = p;          // steps 3 and 2 swapped
p->next = cursor->next;
```

> [!question]- إيه اللي هيحصل للـ list دي `if → hat → top` لو عكست آخر سطرين، والـ `cursor` واقف عند `hat`؟
> السطر `cursor->next = p` بيكتب فوق الـ pointer الوحيد اللي بيشاور على `top`. بعد كده `p->next = cursor->next` بينسخ `p` في `p->next`، فالـ node الجديد بيشاور على نفسه. لو مشيت على الـ list هتفضل تلف كده `if → hat → the → the → ...` من غير ما تقف، ومش هتعرف توصل لـ `top` تاني، وده memory leak.

### الإضافة في الآخر

في نسخة الـ slides، الـ `cursor` واقف عند آخر node:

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

عشان توصل بـ `cursor` لآخر node، امشي من أول الـ list لحد ما تلاقي node قيمة `next` فيه هي `nullptr`.

```cpp
cursor = head;
while (cursor->next != nullptr)
    cursor = cursor->next;
```

كده بتعدّي على كل node، فتكلفة الإضافة في الآخر O(n). وفيه حالة خاصة لازم تراعيها: لو الـ list فاضية مفيش آخر node، ولو كتبت `cursor->next` هتعمل dereference لـ `nullptr`، فلازم تخلي `head` يشاور على الـ node الجديد.

فيه lists كتير، منها اللي في الـ practice sheet، بتحتفظ بـ pointer تاني اسمه **`tail`** بيشاور دايمًا على آخر node. كده الإضافة في الآخر بتاخد O(1)، وبتتعامل مع حالة الـ list الفاضية في نفس المكان:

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

في المقابل، لازم تتابع قيمة `tail` وتحدّثها مع كل عملية ممكن تغيّر آخر node: لما تضيف في list فاضية، أو تضيف في الآخر، أو تمسح آخر node.

### التلات طرق للإضافة في برنامج واحد

البرنامج ده بيبني الـ list دي `hat 2 → top 3`، وبينفّذ التلات إضافات بترتيب الـ slides، وبيطبع الـ list بعد كل واحدة:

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

| الخطوة | العملية | الـ list بعدها | الـ pointers اللي اتغيّرت |
|---|---|---|---|
| 0 | البداية | `hat 2 → top 3` | |
| 1 | نضيف `if 4` في الأول | `if 4 → hat 2 → top 3` | الـ `next` بتاع الجديد بيشاور على hat، و`head` على الجديد |
| 2 | نضيف `the 5` بعد `hat` | `if 4 → hat 2 → the 5 → top 3` | الـ `next` بتاع الجديد بيشاور على top، و`hat->next` على الجديد |
| 3 | نضيف `and 1` في الآخر | `if 4 → hat 2 → the 5 → top 3 → and 1` | قيمة `next` في الجديد هي `nullptr`، و`top->next` بيشاور على الجديد |

---

## 4. مسح node

المسح عكس الإضافة: خلّي الـ list تعدّي من حوالين الـ node، وبعد كده حرّر مكانه بـ `delete` (زي ما شفنا في [[Lecture 2 - Elementary Data Structures]]). عشان تعدّي من حواليه بتغيّر pointer واحد، وهو اللي بيشاور عليه. والـ `next` بتاع الـ node نفسه بيقولك توجّه الـ pointer ده فين دلوقتي.

### مسح أول node

الـ pointer اللي بيشاور على أول node هو `head`:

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

الخطوة 1 مهمة. أول ما `head` يتحرّك، مش هيفضل أي pointer تاني بيشاور على أول node القديم، فمن غير `cursor` مش هتعرف تحرّر مكانه. لو الـ list فيها node واحد، الخطوة 2 بتخلي قيمة `head` تبقى `nullptr` والـ list بتفضى. لو الـ list فاضية أصلًا مفيش حاجة تتمسح، و`head->next` هيعمل dereference لـ `nullptr`، فاتأكد الأول إن `head != nullptr`.

> [!danger] لو حرّرت المكان قبل ما تقرا `next`
> ```cpp
> delete head;
> head = head->next;   // reads a node that was just freed
> ```
> بعد `delete head`، الـ memory بتاعة الـ node مبقتش بتاعتك، فقراءة `next` منه بتبقى undefined behavior. ممكن يبان إن الكود شغّال وبعدين يبوظ. احتفظ بعنوان الـ node في pointer تاني، وحرّك `head`، وخلّي `delete` آخر خطوة.

### مسح node غير الأول

في الـ singly linked list، الـ pointer اللي بيشاور على node في النص هو الـ field اللي اسمه `next` في الـ node اللي **قبله**. مفيش وصلة بترجّع الـ node للي قبله، فعشان تفصله لازم يبقى معاك pointer للي قبله.

في كود الـ slides، الـ `cursor` واقف عند الـ node السابق (`hat`) وبيمسح اللي بعده (`the`). لازم `cursor->next != nullptr`، يعني لازم يبقى فيه node بعد `cursor` عشان تمسحه:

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

التعليق تحت الرسمة في الـ slide بيقول إن `cursor` بيشاور على الـ node اللي هنمسحه و`prev` على اللي قبله. الكود بيعمل حاجة تانية، والكود هو الصح: الـ `cursor` عند اللي قبله، و`q` عند الـ node اللي هنمسحه.

### إزاي تلاقي الـ node واللي قبله؟

غالبًا بتبقى عارف القيمة اللي عايز تمسحها، بس مش عارف مكانها. ابدأ من `head` وامشي باتنين pointers: الـ `cursor` عند الـ node اللي بتفحصه، و`prev` وراه بخطوة. لما `cursor` يلاقي الـ node، هيكون `prev` بيشاور على اللي قبله، أو قيمته `nullptr` لو ده أول node.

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

الـ parameter من النوع `node*&` هو الـ reference لـ pointer اللي شفناه في [[Lecture 1 - Pointers]]، ومن غيره `head = cursor->next` مش هيحرّك غير النسخة اللي جوه الـ function. والـ parameter من النوع `const string&` برضه reference عشان الكلمة متتنسخش، و`const` بتضمن إن الـ function مش هتغيّرها. شرط الـ loop بيختبر `cursor != nullptr` الأول، فعمرك ما هتقرا `cursor->e.word` عن طريق `nullptr`.

| الاستدعاء | وقفنا فين؟ | الفرع اللي اتنفّذ | الـ list بعدها |
|---|---|---|---|
| `deleteWord(head, "the")` | `prev` عند hat، و`cursor` عند the | `prev->next = cursor->next` | `if → hat → top` |
| `deleteWord(head, "if")` | قيمة `prev` هي `nullptr`، و`cursor` عند if | `head = cursor->next` | `hat → top` |
| `deleteWord(head, "cat")` | قيمة `cursor` هي `nullptr` | بترجّع `false` | `hat → top` |
| `deleteWord(head, "top")` | `prev` عند hat، و`cursor` عند top | `prev->next = nullptr` | `hat` |
| `deleteWord(head, "hat")` | قيمة `prev` هي `nullptr`، و`cursor` عند hat | `head = nullptr` | فاضية |

لو عندك pointer اسمه `tail`، فيه سطر زيادة: لو الـ node اللي بتمسحه كان الأخير (`cursor == tail`)، اعمل `tail = prev`. لما تمسح الـ node الوحيد، كده قيمة `tail` بتبقى `nullptr` زي `head`.

```cpp
node* head = makeNode("a", 1, makeNode("b", 2, makeNode("c", 3, nullptr)));
deleteWord(head, "b");
deleteWord(head, "a");
print(head);
```

> [!question]- تتبّع الكود: إيه اللي `print(head)` بتطبعه، وأنهي فرع اتنفّذ في كل استدعاء؟
> `c`. في أول استدعاء بنقف و`prev` عند a و`cursor` عند b، فـ `a->next` بيشاور على `c`. في التاني بنقف عند `a` وقيمة `prev` هي `nullptr`، فـ `head` بيتحرّك لـ `c`.

---

## 5. الـ circular والـ doubly linked lists

الـ list البسيطة ليها قيدين: الـ cursor مبيتحرّكش غير لقدّام، وآخر node مش بيوصّل لأي حتة. الـ slides بتعرض تلات أشكال بتغيّر الوصلات دي.

### الـ Circular linked list

في الـ **circular list**، الـ `next` بتاع آخر node بيرجع يشاور على أول node بدل `nullptr`، يعني `tail->next == head`. من أي node تقدر توصل لكل الـ nodes التانية لو فضلت ماشي لقدّام، ومن `tail` تقدر توصل لأول node في خطوة واحدة.

```mermaid
flowchart LR
    head([head]) --> A["A"] --> B["B"] --> C["C"] --> D["D"]
    tail([tail]) --> D
    D -->|"tail->next == head"| A
```

مفيش `nullptr` تقف عندها، فعشان تعدّي على الـ list مرة واحدة، بتقف لما ترجع للمكان اللي بدأت منه. الـ loop بتاعة `do` و`while` بتعدّي على أول node قبل ما تختبر الشرط:

```cpp
if (head != nullptr) {
    node* cursor = head;
    do {
        cout << cursor->e.word << " ";
        cursor = cursor->next;
    } while (cursor != head);
}
```

لو الـ circular list فيها node واحد، الـ `next` بتاعه بيشاور على الـ node نفسه.

> [!danger] الـ loop بشرط `while (cursor != nullptr)` عمرها ما هتقف على circular list
> الـ loop اللي في القسم 2 مستنية `nullptr` مش موجودة في الـ circular list، فهتفضل تلف على طول. وقّفها لما `cursor` يرجع لـ `head`، واتأكد قبل أول خطوة إن الـ list مش فاضية.

### الـ Doubly linked list

في الـ **doubly linked list**، كل node ليه وصلتين: `next` للي بعده و`back` للي قبله. كده الـ cursor يقدر يتحرّك في الاتجاهين:

```cpp
cursor = cursor->next;   // advance
cursor = cursor->back;   // move back
```

```mermaid
flowchart LR
    A["A"] -->|next| B["B"] -->|next| C["C"]
    C -->|back| B -->|back| A
```

الوصلة التانية بتكلّفك pointer زيادة لكل node، ومع كل إضافة أو مسح لازم تظبط ضعف عدد الوصلات. في المقابل، كل node عارف اللي قبله، فتقدر تمسح node لو معاك بس pointer ليه، وتقدر تمشي على الـ list بالعكس. الـ practice sheet بيسمّي الوصلة اللي لورا `prev`، وده نفس الـ field اللي الـ slides بتسمّيه `back`.

الـ slides مش بتورّي الإضافة والمسح في الـ doubly linked list. عشان تضيف `X` بين اتنين جنب بعض، `A` و`B`، ظبّط الوصلتين بتوع الـ node الجديد الأول، وبعد كده الوصلتين اللي بيشاوروا عليه:

```cpp
X->back = A;
X->next = B;
A->next = X;
B->back = X;
```

عشان تمسح node اسمه `N`، خلّي كل واحد من جيرانه يعدّي من حواليه، وبعد كده حرّر مكانه:

```cpp
N->back->next = N->next;
N->next->back = N->back;
delete N;
```

اقرا `N->back->next` من الشمال لليمين: `N->back` بيوصّلك للـ node اللي قبل `N`، و`->next` دي الوصلة بتاعته اللي لقدّام، ودلوقتي بقت بتعدّي على طول لـ `N->next`. السطر التاني بيعمل نفس الفكرة مع الـ node اللي بعد `N` والوصلة بتاعته اللي اسمها `back`.

لو الـ doubly linked list مش دايرة على نفسها، قيمة `back` في أول node وقيمة `next` في آخر node بيبقوا `nullptr`. عشان كده لما تمسح من أي طرف، هتحتاج تختبر الشرط وتحدّث `head` أو `tail` بدل واحد من السطرين دول.

### الـ Circular doubly linked list والـ `2-D list`

الـ **circular doubly linked list** بتجمع الفكرتين: الـ `next` بتاع آخر node بيشاور على أول node، والـ `back` بتاع أول node بيشاور على آخر node.

```mermaid
flowchart LR
    head([head]) --> A["A"]
    A -->|next| B["B"] -->|next| C["C"]
    C -->|back| B -->|back| A
    C -->|"next (wraps around)"| A
    A -->|"back (wraps around)"| C
```

كل node ليه جارين فعليين، فالأربع سطور بتوع الإضافة اللي فوق بيشتغلوا في أي مكان من غير ما تحتاج تختبر وجود `nullptr`.

في المسح لازم تفرّق الأول بين حالتين. لو الدايرة فيها node واحد، هو نفسه جاره (`node->next == node`)، فالـ list هتفضى: اعمل `head = nullptr`، وبعد كده امسح الـ node. لو الدايرة فيها اتنين nodes أو أكتر، السطرين اللي بيفصلوا الـ node بيشتغلوا في أي مكان، بس لو هتمسح الـ node اللي `head` بيشاور عليه، حرّك `head` لـ node تاني الأول.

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

آخر شكل في الـ slides هو الـ **`2-D list`**، وفيها كل node ليه أربع وصلات (شمال ويمين وفوق وتحت). تقدر تمثّل بيها شبكة زي جدول أغلب خلاياه فاضية، بإنك توصل بس الخلايا اللي فيها بيانات. الـ slides بتعرض الرسمة بس.

```mermaid
flowchart LR
    X["2-D node"] -->|left| L["node to the left"]
    X -->|right| R["node to the right"]
    X -->|up| U["node above"]
    X -->|down| D["node below"]
```

دي circular doubly linked list فيها حروف، بنبنيها ونعدّلها بالكود اللي فوق:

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

> [!question]- عندك circular doubly linked list بالشكل ده `P ⇄ Q ⇄ R ⇄ S` (و`S` راجع متوصّل بـ `P`). إيه السطرين اللي بيفصلوا `R`، وبعد كده إيه الترتيب لو مشيت لقدّام من `P`؟
> `Q->next = S` و`S->back = Q` (يعني `R->back->next = R->next` و`R->next->back = R->back`). لو مشيت لقدّام من `P` هتلاقي الترتيب ده: `P → Q → S → P`.

---

## 6. الـ List ADT المرتّبة

دلوقتي الـ slides بتجمع الـ linked list وعملياتها في class اسمه `List`، وكل object منه عبارة عن linked list بنحجز مكان الـ nodes بتاعتها وقت التشغيل. فيه فرقين عن الـ list بتاعة الكلمات في الأقسام من 2 لـ 4:

- كل node فيه field اسمه **`key`** وواحد اسمه **`data`**. البحث بالمحتوى، يعني بتدوّر على الـ node بالـ key بتاعه.
- الـ list **مترتّبة** تصاعدي حسب الـ key. الـ `orderInsert` بتحط كل node جديد في مكانه، فلو الـ list مترتّبة أصلًا هتفضل مترتّبة. الإضافة حسب المكان (`insertFirst` و`insertAfter` و`insertBefore` و`insertEnd`) مش بتبص على الـ keys، فلو عايز الـ list تفضل مترتّبة، استخدم `orderInsert` أو اختار بنفسك مكان يحافظ على الترتيب.

### الـ Data members

كل node فيه `key` من النوع `keyType`، وfield اسمه `data` من النوع `dataType`، ووصلة اسمها `next`. والـ object بتاع الـ list نفسه بيحتفظ بتلاتة pointers:

- `head`، بيشاور على أول node.
- `cursor`، بيشاور على **الـ node الحالي**.
- `prev`، بيشاور على الـ node اللي **قبل** الـ node الحالي.

```mermaid
flowchart LR
    head([head]) --> F["first"] --> P2["node"] --> C["current"] --> L["last"] --> N(["nullptr"])
    prev([prev]) --> P2
    cursor([cursor]) --> C
```

سبب وجود `prev` شفناه في القسم 4. في الـ singly linked list، لما تضيف قبل الـ node الحالي أو تمسحه، بتغيّر قيمة `next` في الـ node اللي قبله. لو الـ list بتخلّي `prev` دايمًا ورا `cursor` بخطوة، مش هتحتاج تبدأ من `head` من جديد عشان تعمل العمليات دي.

**المكان الحالي** هو الـ node اللي `cursor` بيشاور عليه. لما قيمة `cursor` تبقى `nullptr`، الـ slides بتقول إن المكان الحالي **فاضي**، يعني مفيش node حالي، زي ما بيحصل لما الـ list تبقى فاضية أو لما تدوّر على حاجة ومتلاقيهاش.

### الرموز

الـ slides بتستخدم الأسامي دي في وصف العمليات وفي الكود:

| الرمز | معناه |
|---|---|
| `head` | الـ pointer اللي بيشاور على أول node |
| `cursor` | pointer للـ node الحالي |
| `prev` | pointer للـ node اللي قبله |
| `pnew` | pointer لـ node جديد |
| `d` | عنصر من نفس نوع البيانات اللي في الـ node |
| `k` | عنصر من نفس نوع الـ key بتاع الـ node |
| `b` | قيمة من النوع boolean |
| `L` | طول الـ list |

سهم زي `listIsEmpty → b` معناه إن العملية بترجّع `b`.

### العمليات

| العملية | بتعمل إيه؟ | المكان الحالي بعدها |
|---|---|---|
| إنشاء الـ list | بتعمل list فاضية | فاضي |
| `listIsEmpty → b` | بترجّع true لو مفيش أي nodes في الـ list | زي ما هو |
| `curIsEmpty → b` | بترجّع true لو المكان الحالي فاضي | زي ما هو |
| `toFirst` | بتخلّي أول node هو الحالي | أول node، أو فاضي لو الـ list فاضية |
| `atFirst → b` | بترجّع true لو الـ node الحالي هو الأول، أو لو الـ list والمكان الحالي الاتنين فاضيين | زي ما هو |
| `advance` | بتتحرّك للـ node اللي بعده، وبتفترض إن المكان الحالي مش فاضي | الـ node اللي بعده (فاضي بعد آخر node) |
| `toEnd` | بتخلّي آخر node هو الحالي | آخر node، أو فاضي لو الـ list فاضية |
| `atEnd → b` | بترجّع true لو الـ node الحالي هو الأخير، أو لو الـ list والمكان الحالي الاتنين فاضيين | زي ما هو |
| `listSize → L` | بترجّع عدد الـ nodes | زي ما هو |
| `updateData(d)` | بتحط `d` مكان بيانات الـ node الحالي، وبتفترض إن المكان الحالي مش فاضي | زي ما هو |
| `retrieveData → d` | بترجّع بيانات الـ node الحالي، وبتفترض إن المكان الحالي مش فاضي | زي ما هو |
| `insertFirst(k, d)` | بتضيف node في الأول | الـ node الجديد |
| `insertAfter(k, d)` | بتضيف node بعد الـ node الحالي. لو المكان الحالي فاضي (وده بيحصل دايمًا لو الـ list فاضية)، بتضيف في الأول زي `insertFirst` | **زي ما هو**، إلا لو أضافت في الأول، ساعتها بيبقى الـ node الجديد |
| `insertBefore(k, d)` | بتضيف node قبل الـ node الحالي | الـ node الجديد |
| `insertEnd(k, d)` | بتضيف node في الآخر | الـ node الجديد |
| `deleteNode` | بتمسح الـ node الحالي، وبتفترض إن المكان الحالي مش فاضي | الـ node اللي بعده، أو فاضي لو اللي اتمسح كان الأخير |
| `deleteFirst` | بتمسح أول node، ولو الـ list فاضية مبتعملش حاجة | أول node بعد المسح، أو فاضي لو اللي اتمسح كان الوحيد |
| `deleteEnd` | بتمسح آخر node | فاضي |
| `makeListEmpty` | بتمسح كل الـ nodes | فاضي |
| `search(k) → b` | بتدوّر على الـ node اللي الـ key بتاعه هو `k` | الـ node ده وبترجّع true، أو فاضي وبترجّع false |
| `orderInsert(k, d)` | بتضيف node قبل أول key أكبر منه، فلو الـ list مترتّبة تصاعدي بتفضل مترتّبة | الـ node الجديد |
| `traverse` | بتطبع الـ key والـ data بتوع كل node | زي ما هو |

الـ list معمولة بـ class template، فتعريف واحد بيشتغل مع أي نوع للـ key والـ data، زي `List<int, string>` أو `List<string, double>` (شرحنا الـ class templates في [[Lecture 1 - Pointers]]).

> [!warning] المكان الحالي هيروح فين؟ ده حسب القواعد المطلوبة
> في الـ slides، الـ `insertAfter` بتسيب المكان الحالي زي ما هو، والـ `deleteFirst` بتنقله لأول node بعد المسح. في سؤال Q14 من الـ practice sheet، الـ list فيها pointer اسمه `tail` والقواعد مختلفة: الإضافة بتخلّي الـ node الجديد هو الحالي، و`deleteHead` مبتفضّيش المكان الحالي إلا لو كان بيشاور على الـ node اللي اتمسح. الاتنين صح، كل واحد فيهم ليه قواعده. امشي على القواعد اللي السؤال بيحدّدها، ولو محدّدش حاجة امشي على جدول الـ slides.

---

## 7. الـ C++ class اللي اسمه List

### الـ declaration

بنحط الـ declaration في ملف header اسمه `List.h`، جوه include guard (من `#ifndef LIST_H` لحد `#endif`)، عشان لو عملنا له include مرتين في نفس الملف، الـ class ميتعرّفش مرتين.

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

كام ملاحظة على الـ declaration ده:

- **`template <class keyType, class dataType>`** معناها نفس معنى `template <typename keyType, typename dataType>`، وده الشكل اللي استخدمناه في [[Lecture 1 - Pointers]]. كلمة `class` هنا مش معناها إن الأنواع لازم تكون classes، بدليل إن `List<int, string>` بيشتغل مع إن نوع الـ key هو `int`.
- **الـ parameters من النوعين `const keyType &` و`const dataType &`** بيمرّروا الـ key والـ data بتوع اللي بينادي الـ function بالـ reference، فقيمة كبيرة زي `string` مش هتتنسخ لمجرد إنك ناديت الـ function، و`const` بتضمن إن الـ function مش هتغيّرها.
- **إحنا اللي ضفنا السطرين اللي فيهم `= delete`.** من غيرهم، الـ compiler بيكتب copy constructor وcopy assignment بينسخوا كل member، فالنسخة بتاخد نفس الـ addresses بتاعة `head` و`cursor` و`prev` وبتشارك الأصل في نفس الـ nodes. لما واحد من الـ objects ينتهي، الـ destructor بتاعه بيمسح الـ nodes دول، فالتاني بيفضل بيشاور على memory اتحرّرت، والـ destructor بتاعه بيمسح نفس الـ nodes مرة تانية. لما بنكتب `= delete`، أي محاولة زي `List b = a;` أو `b = a;` بتدي compile error.
- **`node` ده class جوه الجزء الـ private من `List`.** الكود اللي برّه الـ class ميقدرش يستخدم الاسم `List<...>::node`، فالمستخدم ميقدرش يعمل nodes أو يغيّر الوصلات من ورا الـ list. الـ members بتوعه `public` عشان الـ functions بتاعة `List` نفسها تقدر توصل لـ `key` و`data` و`next` مباشرةً.
- **`typedef node * NodePointer;`** بيدي `node*` اسم تاني. كده `NodePointer head, cursor, prev;` بتعرّف تلاتة pointers. ولو كتبت `node *head, *cursor, *prev;` يبقى نفس المعنى.
- **`retrieveData(dataType &)` بترجّع البيانات عن طريق الـ parameter بتاعها.** اللي بيناديها بيبعت variable، والـ function بتنسخ فيه بيانات الـ node الحالي.
- **`#include "List.cpp"` في آخر الـ header.** الـ compiler محتاج يشوف كود الـ template كله في كل مكان بتستخدمه فيه، عشان يولّد `List<int, string>` وغيره. لما تعمل include لملف الـ `.cpp` من جوه الـ header، تعريفات الـ members بتوصل لكل ملف بيعمل include لـ `List.h`، فمش بتعمل compile لـ `List.cpp` لوحده. الـ slides حاطّة السطر ده بعد `#endif`، وإحنا حطّيناه جوه الـ guard عشان لو كتبت `#include "List.h"` مرة تانية، كل member function متتعرّفش مرتين.

### الـ member functions اللي في الـ slides

كل member function بتعرّفها برّه الـ class بتبدأ بنفس سطر الـ template وبتكتب اسم الـ class بالشكل ده `List<keyType, dataType>::`. الـ constructor بيخلّي قيمة التلاتة pointers تبقى `nullptr`، والـ destructor بيمسح كل node، فكده أي object من `List` بيحرّر مكان الـ nodes بتاعته لما يخرج من الـ scope.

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

الـ `toFirst` بتحط الـ cursor عند أول node. مفيش node قبله، فقيمة `prev` بتبقى `nullptr`. لو الـ list فاضية، قيمة `head` أصلًا `nullptr`، فالمكان الحالي بيفضل فاضي.

```cpp
template <class keyType, class dataType>
void List<keyType, dataType>::toFirst()
{
    cursor = head; prev = nullptr;
}
```

الـ `advance` بتحرّك الاتنين pointers لقدّام بمقدار node واحد، وبتحرّك `prev` الأول عشان يفضل `prev` ورا `cursor` بخطوة. وهي بتقرا `cursor->next`، فعشان كده بتفترض إن المكان الحالي مش فاضي.

```cpp
template <class keyType, class dataType>
void List<keyType, dataType>::advance()
{
    prev = cursor;
    cursor = cursor->next;
}
```

الـ `toEnd` بتبدأ من أول node وبتتحرّك لحد ما قيمة `next` في الـ node الحالي تبقى `nullptr`. اختبار `listIsEmpty()` بيمنعها من إنها تقرا `cursor->next` لو قيمة `cursor` هي `nullptr`.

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

لو الـ list بالشكل ده `10 → 20 → 30`:

| الخطوة | `prev` | `cursor` | هل `cursor->next != nullptr`؟ |
|---|---|---|---|
| `toFirst()` | `nullptr` | 10 | أيوه |
| `advance()` | 10 | 20 | أيوه |
| `advance()` | 20 | 30 | لأ، نقف |

الـ `listSize` بتعدّ بـ pointer خاص بيها اسمه `q`، فمش بتحرّك المكان الحالي، وعشان كده ينفع تبقى `const`:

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

الـ `insertFirst` هي نفس الإضافة في الأول اللي شفناها في القسم 3، بس بـ `key` و`data` مكان `e`. الـ node الجديد بيبقى هو الحالي، وبما إنه الأول فقيمة `prev` بتبقى `nullptr`.

الـ slides بتكتب `pnew = new node;` وبعد كده بتحط قيم في `pnew->key` و`pnew->data` و`pnew->next` واحدة واحدة. هنا `new node{k, d, head}` بتبني الـ node في خطوة واحدة، وبتملأ `key` و`data` و`next` بنفس ترتيب تعريفهم في الـ class. الفرق بيبان لو نسخ `k` أو `d` فشل، مثلًا لو `string` ملقاش مكان في الـ memory: طريقة الخطوة الواحدة بتحرّر تلقائيًا مكان الـ node اللي بناؤه مكملش، إنما طريقة الـ slides بتسيب node مفيش حاجة بتشاور عليه.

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

> [!danger] لو ناديت `advance()` والمكان الحالي فاضي
> الـ `advance` بتقرا `cursor->next` من غير ما تتأكد الأول. لو قيمة `cursor` هي `nullptr` (الـ list فاضية، أو بعد `deleteEnd`، أو بعد `search` ملقتش حاجة)، كده بتعمل dereference لـ `nullptr` وغالبًا البرنامج هيقع. اختبر `curIsEmpty()` قبل ما تنادي `advance()`، زي ما `toEnd` بتعمل مع `listIsEmpty()`.

### باقي العمليات

الـ slides بتعرض تعريفات باقي العمليات من غير كود التنفيذ. إحنا اللي كتبنا الكود ده، وماشيين على جدول الـ slides في القسم 6، ومحافظين على قاعدة بتسهّل `insertBefore` و`orderInsert`: **الـ `prev` دايمًا بيشاور على الـ node اللي قبل المكان الحالي**. لو المكان الحالي فاضي عشان `cursor` عدّى آخر الـ list، يبقى `prev` عند آخر node. ولو الـ list فاضية، فقيمة `prev` هي `nullptr`.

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

الـ `insertAfter` هي الإضافة بعد node معيّن من القسم 3، واللي بيحدّد الـ node هنا هو `cursor`. حسب الـ slides، هي مش بتحرّك `cursor`. لو المكان الحالي فاضي، مفيش node نضيف بعده، و`cursor->next` هيعمل dereference لـ `nullptr`، فعشان كده بتضيف في الأول بـ `insertFirst`.

الـ `insertBefore` بتستخدم `prev`. لو هنضيف قبل أول node (قيمة `prev` هي `nullptr`)، يبقى دي `insertFirst`. غير كده الـ node الجديد بيروح بين `prev` و`cursor` وبيبقى هو الحالي. لو `cursor` عدّى الآخر، فقيمة `cursor` هتبقى `nullptr` و`prev` هيبقى عند آخر node، فنفس السطور بتضيف في الآخر.

الـ `insertEnd` بتعمل node قيمة `next` فيه هي `nullptr`. لو الـ list فاضية، الـ `head` بيشاور عليه. غير كده `toEnd` بتحط `cursor` عند الـ node اللي كان الأخير، وهو ده اللي بيتوصّل بالجديد. في الحالتين الـ node الجديد بيبقى هو الحالي.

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

عمليات المسح هي اللي شفناها في القسم 4.

الـ `deleteNode` بتغيّر `head` أو `prev->next` عشان تعدّي من حوالين الـ node الحالي، وبعد كده بتنقل `cursor` للي بعده. الـ `prev` بيفضل مكانه عشان لسه بيشاور على الـ node اللي قبل المكان الحالي الجديد. العملية دي بتفترض إن المكان الحالي مش فاضي.

الـ `deleteFirst` بترجع فورًا لو الـ list فاضية، عشان ساعتها مفيش `head->next` تقراه. غير كده بتمسح أول node وبتخلّي أول node بعد المسح هو الحالي.

الـ `deleteEnd` بتستخدم `toEnd` عشان توصل لآخر node واللي قبله، وبتفصل آخر node وبتسيب المكان الحالي فاضي. الـ `makeListEmpty` بتنادي `deleteFirst` لحد ما ميفضلش أي nodes، والـ destructor بيعتمد عليها.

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

الـ `search` بتمشي باستخدام `toFirst` و`advance` لحد ما تلاقي الـ key أو تعدّي الآخر. لو ملقتوش، قيمة `cursor` في الآخر بتبقى `nullptr` (المكان الحالي فاضي)، زي ما الـ slides طالبة. هي بتفحص كل node، بس لو عارف إن الـ list مترتّبة تصاعدي، ممكن تقف عند أول key أكبر من اللي بتدوّر عليه، وساعتها هتحتاج تفضّي `cursor` بنفسها.

الـ `orderInsert` بتعدّي كل key أصغر من `k` **أو بيساويه**، وبعد كده بتضيف قبل أول key أكبر منه. استخدام `<=` بيحط الـ key الجديد بعد أي keys مساوية ليه موجودة أصلًا في الـ list، فالـ keys المتساوية بتفضل بترتيب وصولها. دي القاعدة اللي سؤال Q13 في الـ practice sheet طالبها، ولو استخدمنا `<` كان الـ node الجديد هيتحط قبلهم.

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

لو الـ declaration في `List.h` وكل التعريفات اللي فوق في `List.cpp`، البرنامج بيعمل include للـ header بس:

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

> [!question]- بدأت بـ `List<int, char>` فاضية، وناديت `insertEnd(5, 'a')` وبعدها `insertFirst(3, 'b')` وبعدها `insertAfter(4, 'c')` وبعدها `deleteEnd()`. إيه الـ keys وفين المكان الحالي؟
> بعد `insertEnd` عندك `5` (الحالي 5). بعد `insertFirst` عندك `3 → 5` (الحالي 3). بعد `insertAfter` عندك `3 → 4 → 5` والحالي بيفضل 3. بعد `deleteEnd` عندك `3 → 4` والمكان الحالي فاضي.

---

## ملخّص سريع

- **الـ Node**: `struct node { elType e; node* next; };`. الـ `head` بيشاور على أول node، وقيمة `next` في آخر node هي `nullptr`، و`new node` بتسيب `next` من غير قيمة محدّدة لحد ما تدّيله قيمة.
- **المرور على الـ list**: `for (node* cursor = head; cursor != nullptr; cursor = cursor->next)`. متستخدمش `cursor++` أبدًا.
- **الإضافة في الأول**: `p->next = head; head = p;`. بتنفع مع الـ list الفاضية.
- **الإضافة بعد `cursor`**: `p->next = cursor->next; cursor->next = p;`. وصّل الـ node الجديد باللي بعده الأول، عشان لو عكست الترتيب هيشاور على نفسه وهتضيّع الباقي.
- **الإضافة في الآخر**: امشي لحد الـ node اللي قيمة `next` فيه هي `nullptr` بتكلفة O(n)، أو احتفظ بـ `tail` بتكلفة O(1): `p->next = nullptr; if (!head) head = p; else tail->next = p; tail = p;`.
- **مسح أول node**: `cursor = head; head = head->next; delete cursor;`. اتأكد إن الـ list مش فاضية، ومتقراش `next` أبدًا بعد `delete`.
- **المسح بعد `cursor`**: `q = cursor->next; cursor->next = q->next; delete q;`. المسح في الـ singly linked list محتاج الـ node السابق: امشي و`prev` ورا `cursor` بخطوة، ولو قيمة `prev` هي `nullptr` يبقى ده أول node. لو بتحتفظ بآخر node، اعمل `if (cursor == tail) tail = prev;`.
- **الـ Circular list**: `tail->next == head`، وبتعدّي عليها بـ `do { ... } while (cursor != head);`. لو بتختبر الوصول لـ `nullptr` هتفضل تلف على طول.
- **الـ Doubly linked list** (فيها `back`/`next`، وفي الـ sheet اسمهم `prev`/`next`): ضيف `X` بين `A` و`B` بـ `X->back = A; X->next = B; A->next = X; B->back = X;`. وافصل `N` بـ `N->back->next = N->next; N->next->back = N->back;`.
- **الـ class اللي اسمه List**: فيه keys وبيانات. الـ `orderInsert` بتحافظ على الترتيب التصاعدي حسب الـ key لو الـ list مترتّبة أصلًا، إنما `insertFirst` و`insertAfter` و`insertBefore` و`insertEnd` مش بيبصّوا على الـ keys. عندك `head` و`cursor` (الـ node الحالي) و`prev` (اللي قبله). الـ `toFirst` بتعمل `cursor = head, prev = nullptr`، والـ `advance` بتعمل `prev = cursor, cursor = cursor->next` وبتفترض إن المكان الحالي مش فاضي.
- **المكان الحالي بعد كل عملية**: الإضافات بتخلّي الـ node الجديد هو الحالي ما عدا `insertAfter` (بتسيبه زي ما هو، ولو المكان الحالي فاضي بتضيف في الأول). الـ `deleteNode` والـ `deleteFirst` بينقلوه للـ node اللي بعده، والـ `deleteEnd` والـ `search` اللي ملقتش حاجة بيسيبوه فاضي.
- **الـ Templates**: ملف `List.h` بيعمل include لـ `List.cpp` عشان كود الـ template لازم يبقى ظاهر في المكان اللي بتستخدمه فيه. الـ destructor بينادي `makeListEmpty()` عشان يحرّر كل node، وعمليات النسخ ممنوعة عشان مفيش اتنين objects من `List` يشتركوا في نفس الـ nodes. الـ `deleteFirst` مبتعملش حاجة لو الـ list فاضية.

| العملية في الـ singly linked list | التكلفة |
|---|---|
| الإضافة أو المسح في الأول | O(1) |
| الإضافة بعد node بتشاور عليه | O(1) |
| الإضافة في الآخر من غير `tail` / مع `tail` | O(n) / O(1) |
| مسح node بالقيمة، أو البحث، أو `listSize`، أو `toEnd` | O(n) |

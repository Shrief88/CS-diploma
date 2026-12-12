---
tags: [cs505, cpp, queue, fifo, circular-array, linked-queue]
course: "CS505"
lecture: 5
date: 2026-12-10
source: "Lecture5 Queue.pdf"
source_hash: 993f63dadb21
---
# المحاضرة 5: الـ Queue

> [!summary] الفكرة في سطر واحد
> الـ queue دي list بتدخلها الـ elements من طرف اسمه **الـ rear** (عملية **enqueue**) وبتخرج من الطرف التاني اللي اسمه **الـ front** (عملية **dequeue**)، فاللي بيدخل الأول بيخرج الأول (**FIFO**). في الـ queue المبنية على array، بيتحرّك `front` و`rear` لقدّام **وبيلفّوا باستخدام `% MaxSize`** (دي circular array)، فبنستخدم الأماكن اللي فضيت تاني. أما الـ linked queue فبتخلّي `front` عند أول node و`rear` عند آخر واحد. بالعمليات دي بس تقدر تعكس queue (بمساعدة stack) وترتّب queue من غير مساحة إضافية.

اللي قبلها: [[Lecture 4 - Stack]] · حل المسائل: [[Lecture 5 - Problem Solving]]

> [!info] المحتوى ده جاي منين
> الأقسام ماشية ورا الـ slides، والمحاضرة دي **ملهاش أسئلة في الـ practice sheet**. كمّلنا الـ methods الناقصة في `Queuet` و`QueueL`، وضفنا شرح `std::queue` (القسم 7) وأمثلة تتبّع محلولة، ووضّحنا كل إضافة في مكانها. صلّحنا كمان أخطاء الـ slides والاختلافات في التسمية ونبّهنا ليها في مكانها. الـ slides بتكتب `NULL` وإحنا هنا بنكتب `nullptr`.

---

## 1. يعني إيه queue؟

الـ queue دي container بسيط، عبارة عن linear list من الـ elements بتضيف من طرف وبتشيل من الطرف التاني. الطرف اللي بتدخل منه الـ elements اسمه **الـ rear**، واللي بتخرج منه اسمه **الـ front**. إضافة element عند الـ rear اسمها **enqueue**، وشيل الـ element اللي عند الـ front اسمه **dequeue**. مش بتدخل في النص ولا بتدوّر بالقيمة، اللي بيحدّد دورك هو مكانك في الطابور، يعني ترتيب وصول الـ elements.

عشان الـ elements بتخرج من الطرف اللي قصاد طرف الدخول، فالـ element اللي بتشيله بالـ dequeue هو دايمًا أكتر واحد استنى. الترتيب ده اسمه **first in, first out (FIFO)**، يعني اللي يدخل الأول يخرج الأول. زي الطابور عند شباك البنك، اللي لسه جاي بيقف في الآخر واللي واقف في الأول هو اللي عليه الدور. قارن ده بالـ stack في [[Lecture 4 - Stack]]، الـ push والـ pop بيستخدموا نفس الطرف، فأحدث element بيخرج الأول.

```mermaid
flowchart RL
    IN(["enqueue"]) --> R["4 (rear)"] --- C["3"] --- B["2"] --- A["1 (front)"] --> OUT(["dequeue"])
```

ده مثال الـ slides. فيه تلاتة elements مستنيين، وبيدخل `4` وبعدين بيخرج element واحد.

| الخطوة | العملية | القيمة اللي خرجت | الـ queue (من الـ front للـ rear) |
|---|---|---|---|
| البداية | | | `1, 2, 3` |
| 1 | `enqueue(4)` | | `1, 2, 3, 4` |
| 2 | `dequeue()` | `1` | `2, 3, 4` |

الـ `4` بيدخل ورا `3`، والـ dequeue بيرجّع `1`، اللي وصل الأول، مع إن `4` هو الأحدث.

> [!note] بنكتب الـ queue إزاي هنا؟
> في الشرح ده دايمًا بنكتب الـ front الأول. في `2, 3, 4`، اللي عليه الدور يخرج هو `2` وآخر واحد دخل هو `4`. في الجداول بنكتب «من الـ front للـ rear» عشان الترتيب ما يتفهمش بالعكس.

---

## 2. بنستخدم الـ queues في إيه؟

بتحتاج queue لما يبقى لازم تتعامل مع الحاجات بترتيب وصولها وفي نفس الوقت لسه فيه حاجات جديدة بتوصل. دي الاستخدامات اللي في الـ slides:

| الاستخدام | إيه اللي بيدخل بالـ enqueue؟ | إيه اللي بيحصل مع الـ dequeue؟ |
|---|---|---|
| محاكاة طوابير الانتظار | عميل جاي عشان خدمة (شباك بنك أو خزنة دفع) | العميل اللي استنى أكتر واحد بياخد الخدمة |
| محاكاة الأحداث اللي محتاجة معالجة | كل event أول ما يحصل (طلب أو إشارة) | بنتعامل مع أقدم event لسه مستني |
| جدولة المهام | مهمة اتبعتت للتنفيذ (طلب طباعة أو برنامج مستني الـ processor) | المهمة اللي وصلت الأول هي اللي عليها الدور تتنفّذ |
| الـ input/output buffering | الـ data اللي جاية من منتِج (ضغطات مفاتيح أو bytes من قرص أو شبكة) | المستهلك بياخد أقدم data بنفس ترتيب إنتاجها |

أكتر استخدام بتقابله من غير ما تاخد بالك هو الـ buffering. كل ما بتكتب، لوحة المفاتيح بتولّد ضغطات، والبرنامج بيقراها لما يبقى جاهز. في الوقت اللي بينهم الـ queue بتحتفظ بالضغطات، فمفيش حاجة بتضيع وبتخرج بنفس ترتيب كتابتك.

---

## 3. الـ ADT بتاع الـ queue

زي الـ ADT بتاع الـ stack في [[Lecture 4 - Stack]]، الـ ADT بتاع الـ queue بيحدّد العمليات اللي بتوفّرها من غير ما يقول بتخزن الـ data إزاي. في القسمين 5 و6 هننفّذه مرتين، مرة على array ومرة على linked list.

| العملية | بتعمل إيه؟ |
|---|---|
| الإنشاء | بتعمل queue فاضية |
| `queueIsEmpty() → bool` | بترجّع `true` لو الـ queue مفيهاش أي elements |
| `queueIsFull() → bool` | بترجّع `true` لو مفيش مكان لأي element تاني |
| `enqueue(el)` | بتضيف `el` عند الـ rear |
| `dequeue(el)` | بتنسخ أول element في `el` وبتشيله |
| `queueFront(el)` | بتنسخ أول element في `el` من غير ما تشيله |
| `queueLength() → int` | عدد الـ elements اللي في الـ queue |

الـ `dequeue` والـ `queueFront` بيرجّعوا الـ element عن طريق reference parameter، زي `pop` و`stackTop` بتوع المحاضرة 4:

```cpp
int x;
q.dequeue(x);      // x now holds the old front, and the queue is one element shorter
q.queueFront(x);   // x now holds the new front; the queue is unchanged
```

لو الـ queue فاضية مفيش حاجة تشيلها أو تقراها من الأول، ولو الـ queue المبنية على array مليانة مفيش مكان تضيف فيه. هنا ماشيين زي المحاضرة 4 **وبنرمي exception** في الحالات دي، `std::underflow_error` لو فاضية و`std::overflow_error` لو مليانة، والاتنين من `<stdexcept>`. كمان الـ constructor بتاع الـ queue المبنية على array بيرمي `std::invalid_argument` لو طلبت capacity بتساوي 0 أو أقل. لو وارد في برنامجك إن الـ queue تبقى فاضية بشكل طبيعي، نادي `queueIsEmpty()` الأول.

---

## 4. الـ circular array

### ليه الـ array العادية بتهدر مساحة؟

أول فكرة عشان تعمل queue على array هي إنك تحتفظ باتنين indices بيتحرّكوا لقدّام بس. الـ `front` هو الـ index بتاع أول element والـ `rear` هو الـ index بتاع المكان الفاضي اللي عليه الدور. الـ enqueue بيكتب عند `rear` وبيزوّده 1، والـ dequeue بيقرا عند `front` وبيزوّده 1. دي الفكرة على array فيها 4 أماكن (القيمة اللي بين قوسين خرجت بالـ dequeue خلاص):

| العملية | `front` | `rear` | الأماكن `[0..3]` |
|---|---|---|---|
| البداية | 0 | 0 | `-, -, -, -` |
| ضيف القيم `10, 20, 30, 40` | 0 | 4 | `10, 20, 30, 40` |
| اعمل dequeue مرتين | 2 | 4 | `(10), (20), 30, 40` |
| `enqueue(50)` | 2 | 4 | مفيش مكان عشان `rear` عدّى آخر index |

الـ queue فيها اتنين elements بس والمكانين 0 و1 فاضيين، ومع كده الـ enqueue بيفشل. كل dequeue بيسيب وراه مكان مبقاش بيتستخدم، فالـ queue بتفضل تتحرّك ناحية آخر الـ array لحد ما تخرج برّه. لو زحزحنا كل element مكان واحد لورا مع كل dequeue هنحلّ المشكلة، بس ساعتها الـ dequeue هيتكلّف O(n)، نفس تكلفة شيل أول element من array في [[Lecture 3 - Linked List]].

### نلفّ ونرجع للأول

حلّ الـ slides هو **الـ circular array**. اعتبر الـ array حلقة، المكان اللي بعد آخر index فيها هو اللي الـ index بتاعه 0. الـ `front` والـ `rear` لسه بيتحرّكوا لقدّام (مع عقارب الساعة في رسمة الـ slides)، بس لما واحد فيهم يعدّي آخر index بيرجع للبداية. الـ operator بتاع باقي القسمة `%` بيعمل ده في سطر واحد:

```cpp
rear = (rear + 1) % MaxSize;     // to enqueue
front = (front + 1) % MaxSize;   // to dequeue
```

لو `MaxSize = 8`، حسبة `(3 + 1) % 8` بتدي 4، يعني في أغلب الخطوات بنزوّد 1 بس، ومفيش غير `(7 + 1) % 8` اللي بتدي 0.

الـ slides بترسم حلقة فيها 8 أماكن وشايلة خمسة elements في الأماكن من 3 لـ 7. الـ `front` قيمته 3، مكان أول element. والـ `rear` قيمته 0، أول مكان فاضي، عشان آخر element في المكان 7 واللي بعده بيلف ويرجع للأول.

```mermaid
flowchart LR
    F(["front = 3"]) --> s3
    R(["rear = 0"]) --> s0
    s3["[3] used"] --> s4["[4] used"] --> s5["[5] used"] --> s6["[6] used"] --> s7["[7] used"]
    s7 -->|"wraps"| s0["[0] free"] --> s1["[1] free"] --> s2["[2] free"]
    s2 --> s3
```

لو قريت مع عقارب الساعة من عند `front`، هتلاقي الـ elements في الأماكن 3 و4 و5 و6 و7. الـ enqueue الجاي هيكتب في المكان 0 ويحرّك `rear` لـ 1، والـ dequeue الجاي هيشيل الـ element اللي في المكان 3 ويحرّك `front` لـ 4. الأماكن اللي بتفضى من طرف بنستخدمها تاني من الطرف التاني، فالـ queue عمرها ما بتخرج برّه الـ array.

> [!tip] حسبة `% MaxSize` شغّالة زي الساعة
> على الساعة، بعد 11 بساعة تبقى 12، بس بعد 12 بساعة تبقى 1 مش 13. الـ index في الـ circular array بيعمل كده مع عدد أماكن قدّه `MaxSize`. لما تزوّد 1 بتروح للمكان اللي بعده، وآخر مكان بس هو اللي بيلف ويرجع لـ 0.

> [!question]- تتبّع بنفسك. لو `MaxSize = 5` و`rear = 3`، وضفت تلاتة elements في queue فيها مكان كفاية، هيدخلوا في أنهي أماكن؟ وقيمة `rear` هتبقى كام في الآخر؟
> هيدخلوا في الأماكن 3 و4 و0 عشان `(3 + 1) % 5 = 4` و`(4 + 1) % 5 = 0`. بعد التالت هيبقى `rear = (0 + 1) % 5 = 1`.

---

## 5. الـ queue المبنية على array (`Queuet`)

أول implementation في الـ slides بيخزن الـ elements في **dynamic array** من [[Lecture 2 - Elementary Data Structures]] وبنستخدمها كـ circular array. الـ constructor بياخد الـ capacity اللي اسمها `MaxSize`، وقيمتها الافتراضية 128. والـ class ده template، فنفس الـ code ينفع مع queue من النوع `int` أو `char` أو `string`.

### ليه الـ class بيحتفظ بـ `count`؟

الـ `front` والـ `rear` لوحدهم مش بيقدروا يفرّقوا بين queue فاضية وواحدة مليانة. لما تبقى فاضية مفيش حاجة فاصلة بينهم، فبيكون `front == rear`. املا كل الأماكن وهتلاقي `rear` لفّ لفة كاملة ورجع عند `front` تاني، فبرضه `front == rear`. التتبّع اللي تحت بيورّيك الحالتين، متساويين في البداية ومتساويين تاني لما الـ queue تتملي.

عشان كده الـ class بيحتفظ كمان بـ `count`، عدد الـ elements:

- الـ queue فاضية لو `count == 0`،
- الـ queue مليانة لو `count == MaxSize`،
- أول element هو `queue[front]`، والمكان الفاضي اللي عليه الدور هو `queue[rear]`.

(فيه تصميم تاني شائع مبيستخدمش `count` وبيسيب مكان واحد دايمًا من غير استخدام، وساعتها الـ queue بتبقى مليانة لو `(rear + 1) % MaxSize == front`. الـ slides بتحتفظ بـ `count` وده كمان بيخلّي `queueLength` تتكتب في سطر واحد.)

### التصريح

ده الـ header بتاع الـ slides. الـ `enqueue` بتاخد الـ element الجديد بالـ value، والـ `dequeue` والـ `queueFront` بياخدوا reference للـ variable اللي هيستقبل أول قيمة. كلمة `const` اللي بعد `queueFront` و`queueIsEmpty` و`queueIsFull` و`queueLength` معناها إنهم ملتزمين ما يغيّروش الـ queue.

```cpp
// File: Queuet.h
// Queue template class definition: circular dynamic array
#ifndef QUEUET_H
#define QUEUET_H

template <class Type>
class Queuet
{
public:
    explicit Queuet(int nelements = 128);           // constructor
    Queuet(const Queuet<Type> &);                   // copy constructor
    Queuet<Type> & operator=(const Queuet<Type> &); // ours: copy assignment
    ~Queuet();                                      // destructor

    void enqueue(Type);                             // add to rear
    void dequeue(Type &);                           // remove from front
    void queueFront(Type &) const;                  // retrieve front
    bool queueIsEmpty() const;                      // test for empty queue
    bool queueIsFull() const;                       // test for full queue
    int  queueLength() const;                       // queue length

private:
    Type *queue;                                    // pointer to dynamic array
    int front, rear, count, MaxSize;
};

#include "Queuet.cpp"                               // the member definitions (below)
#endif // QUEUET_H
```

زي [[Lecture 4 - Stack]]، الـ header بيضمّ ملف الـ `.cpp` عشان الـ compiler محتاج الـ code الكامل بتاع الـ template في أي مكان بيتستخدم فيه، و`explicit` بتمنع إن `int` عادي يتحوّل لـ queue من غير ما تاخد بالك.

### الـ member functions

الـ slides كاتبة `enqueue` وcopy constructor (صلّحنا الاتنين هنا)، والباقي من عندنا.

```cpp
// File: Queuet.cpp
#include <stdexcept>
#include <utility>

// Constructor: allocate the array and start empty
template <class Type>
Queuet<Type>::Queuet(int nelements) : MaxSize(nelements)
{
    if (MaxSize <= 0)
        throw std::invalid_argument("Queue capacity must be positive");
    queue = new Type[MaxSize];
    front = 0;
    rear = 0;
    count = 0;
}

// Copy constructor: a new array holding the same elements in the same slots
template <class Type>
Queuet<Type>::Queuet(const Queuet<Type> & other) : Queuet(other.MaxSize)
{
    int idx = other.front;                      // slot of the front element
    for (int k = 0; k < other.count; k++) {
        const Type & elem = other.queue[idx];   // read only: other stays unchanged
        queue[idx] = elem;                      // same slot in the copy
        idx = (idx + 1) % MaxSize;              // next slot, wrapping
    }
    front = other.front;
    rear = other.rear;
    count = other.count;
}

// Copy assignment (ours): copy, then swap the copy's contents in
template <class Type>
Queuet<Type> & Queuet<Type>::operator=(const Queuet<Type> & other)
{
    Queuet<Type> copy(other);
    std::swap(queue, copy.queue);
    std::swap(front, copy.front);
    std::swap(rear, copy.rear);
    std::swap(count, copy.count);
    std::swap(MaxSize, copy.MaxSize);
    return *this;           // copy's destructor frees the old array
}

// Destructor
template <class Type>
Queuet<Type>::~Queuet()
{
    delete [] queue;
}

template <class Type>
void Queuet<Type>::enqueue(Type v)
{
    if (queueIsFull())
        throw std::overflow_error("Queue is full");
    queue[rear] = v;                    // store in the free slot at the rear
    rear = (rear + 1) % MaxSize;        // advance clockwise
    count++;
}

template <class Type>
void Queuet<Type>::dequeue(Type & v)
{
    queueFront(v);                      // copy the front out (throws if empty)
    front = (front + 1) % MaxSize;      // advance clockwise
    count--;
}

template <class Type>
void Queuet<Type>::queueFront(Type & v) const
{
    if (queueIsEmpty())
        throw std::underflow_error("Queue is empty");
    const Type & elem = queue[front];   // read only: the queue stays unchanged
    v = elem;
}

template <class Type>
bool Queuet<Type>::queueIsEmpty() const
{
    return count == 0;
}

template <class Type>
bool Queuet<Type>::queueIsFull() const
{
    return count == MaxSize;
}

template <class Type>
int Queuet<Type>::queueLength() const
{
    return count;
}
```

كام ملحوظة على الـ functions دي:

- **الـ `enqueue` بتخزن الأول وبعدين بتحدّث `rear` و`count`.** لو نسخ `v` في المكان رمى exception (مثلًا لو فيه `string` مش لاقي memory)، مش هيكون اتغيّر `rear` ولا `count`، فالـ queue هتفضل زي ما هي بالظبط. الـ `push` بتاعة المحاضرة 4 بتستخدم نفس الترتيب لنفس السبب.
- **الـ `dequeue` بتنسخ الأول وبعدين بتحدّث `front` و`count`.** بتنادي `queueFront(v)`، ودي بترمي exception لو الـ queue فاضية، وغير كده بتنسخ أول element في `v`. الـ `front` مش بيتحرّك غير لما النسخ ينجح. لو النسخ في `v` رمى exception، ممكن يكون جزء من `v` اتغيّر، بس `front` و`count` والـ elements المتخزّنة زي ما كانوا بالظبط. زي الـ pop في الـ stack، مفيش حاجة بتتمسح، القيمة القديمة بتفضل في مكانها لحد ما enqueue بعد كده يكتب فوقها.
- **الـ copy constructor بينسخ الـ elements نفسها، مش الـ pointer.** النسخ التلقائي بتاع الـ compiler كان هينسخ الـ address اللي في `queue`، فاتنين objects هيشتركوا في array واحدة والاتنين destructors هيحرّروها. الجزء `: Queuet(other.MaxSize)` بيشغّل الأول الـ constructor اللي بيحجز بنفس الـ capacity، فالنسخة بيبقى ليها array لوحدها. بعد كده الـ loop بتنسخ بس الـ elements المستخدمة اللي عددها `count`، بداية من `other.front`، وبتحرّك `idx` مكان واحد كل مرة باستخدام `% MaxSize`. بتحطّهم في نفس الأماكن عشان نقدر ننسخ `front` و`rear` زي ما هم. لما تحرّك `idx` خطوة خطوة بدل ما تحسب `(other.front + k) % MaxSize`، أكبر مجموع ممكن هو `MaxSize`، فمش ممكن يحصل overflow في `int` حتى لو الـ capacity ضخمة.
- **باستخدام `const Type &` تقدر تقرا الـ element من غير ما تقدر تغيّره.** الـ `queueFront` متعرّفة على إنها `const`، بس ده بيثبّت الـ pointer اللي اسمه `queue` بس، مش الـ elements اللي بيشاور عليها، فـ `queue[front]` لسه ممكن يتغيّر. لما تربط الـ element الأول بـ `const Type & elem`، السطر `v = elem;` مش هيقدر غير إنه يقراه، حتى لو عندك `Type` الإسناد فيه بيغيّر المصدر. الـ copy constructor بيقرا الـ elements بتاعة `other` بنفس الطريقة.
- **الـ copy assignment بيبني نسخة وبعدين بيبدّلها مكان القديمة**، زي بتاع `Stackt` في المحاضرة 4. بعد الخمس تبديلات، الـ object اللي بنسند ليه بيبقى معاه الـ array الجديدة والـ indices الجديدة، و`copy` معاه القدام. الـ destructor بتاع `copy` بيحرّر الـ array القديمة لما الـ function تخلص. لو النسخ رمى exception، مش هنكون لمسنا الـ object اللي بنسند ليه.

دي العمليات على `Queuet<int> q(4);` (الـ capacity بتاعتها 4). الشرطة معناها مكان عمرنا ما كتبنا فيه.

| العملية | `front` | `rear` | `count` | `queue[0..3]` | النتيجة |
|---|---|---|---|---|---|
| الإنشاء | 0 | 0 | 0 | `-, -, -, -` | فاضية، `front == rear` |
| `enqueue(10)` | 0 | 1 | 1 | `10, -, -, -` | |
| `enqueue(20)` | 0 | 2 | 2 | `10, 20, -, -` | |
| `enqueue(30)` | 0 | 3 | 3 | `10, 20, 30, -` | |
| `dequeue(x)` | 1 | 3 | 2 | `10, 20, 30, -` | `x = 10` |
| `dequeue(x)` | 2 | 3 | 1 | `10, 20, 30, -` | `x = 20` |
| `enqueue(40)` | 2 | 0 | 2 | `10, 20, 30, 40` | الـ `rear` بيلف، `(3 + 1) % 4 = 0` |
| `enqueue(50)` | 2 | 1 | 3 | `50, 20, 30, 40` | بنستخدم المكان 0 تاني |
| `enqueue(60)` | 2 | 2 | 4 | `50, 60, 30, 40` | مليانة، `front == rear` تاني |
| `enqueue(70)` | 2 | 2 | 4 | `50, 60, 30, 40` | بترمي `overflow_error` |

لو قريت من عند `front = 2` ولفّيت، هتلاقي الـ queue فيها `30, 40, 50, 60` من الـ front للـ rear. الـ array العادية في القسم 4 فشلت عند `enqueue(50)`، إنما الـ circular array وسعت اتنين elements كمان في الأماكن اللي فضيت بالـ dequeue.

البرنامج ده بينفّذ التتبّع اللي فوق لحد `enqueue(60)`، وبيقف قبل `enqueue(70)` اللي كانت هترمي exception، وبعدين بيطبع الـ queue بإنه بيعمل dequeue لحد ما تفضى.

كل عملية على الـ queue (`enqueue` و`dequeue` و`queueFront` و`queueIsEmpty` و`queueIsFull` و`queueLength`) بتاخد **O(1)**، عشان بتعمل شغل ثابت على الـ indices و`count` وبتنسخ element واحد بالكتير مهما كان طول الـ queue. الـ constructor وعمليات النسخ والـ destructor مختلفين، عشان بينشئوا أو بينسخوا أو بيدمّروا array كاملة بكل أماكنها.

```cpp
#include <iostream>
#include "Queuet.h"
using namespace std;

int main()
{
    Queuet<int> q(4);
    int x;
    q.enqueue(10);
    q.enqueue(20);
    q.enqueue(30);
    q.dequeue(x);               // x = 10
    q.dequeue(x);               // x = 20
    q.enqueue(40);              // rear wraps to 0
    q.enqueue(50);
    q.enqueue(60);              // now full

    while (!q.queueIsEmpty()) {
        q.dequeue(x);
        cout << x << " ";
    }
    cout << endl;               // 30 40 50 60
}
```

> [!danger] الـ copy constructor بتاع الـ slides بيعدّي حدود الـ array
> الـ slide دي مكتوبة لـ class تاني، فيه `Length` و`Size` وarray من النوع `int`:
> ```cpp
> Array = new int[Length];
> for (int i = 0; i < Size; i++)
>     Array[i] = other.Array[i];
> ```
> بيحجز عدد أماكن قدّه `Length` بس بينسخ عدد قدّه `Size`. لو `Length` هو عدد الـ elements و`Size` هي الـ capacity، كل نسخة من queue مش مليانة هتكتب بعد آخر الـ array الجديدة (وده undefined behavior). احجز الـ capacity كلها زي ما `: Queuet(other.MaxSize)` بيعمل فوق، وخزّن النوع `Type` مش `int`.

> [!question]- تتبّع بنفسك. بعد الجدول اللي فوق (`front = 2` و`rear = 2` و`count = 4`)، ناديت `dequeue(x)` مرتين وبعدين `enqueue(70)`. إيه قيم `front` و`rear` و`count`؟ وأنهي مكان فيه `70`؟
> لما تعمل dequeue مرتين بترجّع `30` و`40` وبتحرّك `front` لـ 3 وبعدين لـ `(3 + 1) % 4 = 0`، و`count` بينزل لـ 2. الـ `enqueue(70)` بتكتب في `queue[rear]`، المكان 2، وبتحرّك `rear` لـ 3. يعني `front = 0` و`rear = 3` و`count = 3`، والـ queue فيها `50, 60, 70`.

---

## 6. الـ linked queue (`QueueL`)

الـ queue المبنية على array ليها capacity ثابتة. بتختار `MaxSize` من الأول، ويا إمّا شوية أماكن مش هتتستخدم يا إمّا الـ queue هتتملي. الـ **linked queue** بتخزن كل element في node لوحده ([[Lecture 3 - Linked List]])، فبتكبر وبتصغر بمقدار node واحد كل مرة. التمن زي ما الـ slides بتقول هو مساحة أكبر، pointer زيادة اسمه `next` لكل element.

الـ linked queue محتاجة **اتنين pointers**، `front` لأول node وده اللي بنعمل عنده dequeue، و`rear` لآخر node وده اللي بنعمل عنده enqueue. اختيار الأطراف مبني على التكاليف اللي شفناها في المحاضرة 3. مسح الـ head بياخد O(1)، والإضافة بعد آخر node برضه لو محتفظ بـ pointer ليه (الـ `tail` بتاع المحاضرة 3). مسح آخر node بياخد O(n) في الـ singly linked list، عشان لازم تمشي لحد الـ node اللي قبله. فعشان كده الـ front بتاع الـ queue هو الـ head بتاع الـ list، والـ rear هو الـ tail.

```mermaid
flowchart LR
    F([front]) --> A["1"] --> B["2"] --> C["3"] --> N[nullptr]
    R([rear]) --> C
```

### الإضافة بالـ enqueue

عشان تضيف `v`، اعمل node جديد يكون `next` بتاعه قيمته `nullptr` (عشان هيبقى آخر node)، واربط آخر node حالي بيه وانقل `rear` عنده. لو الـ queue فاضية مفيش آخر node تربط منه، فالـ node الجديد بيبقى هو `front` و`rear` مع بعض:

```cpp
NodePointer pnew = new node{v, nullptr};    // e = v, next = nullptr
if (queueIsEmpty())
    front = pnew;           // the only node is also the front
else
    rear->next = pnew;      // link the old rear to the new node
rear = pnew;                // the new node is the rear
count++;
```

لما تضيف `4` للـ queue اللي فيها `1, 2, 3` هتاخد الشكل ده:

```mermaid
flowchart LR
    F([front]) --> A["1"] --> B["2"] --> C["3"] --> P["4 (pnew)"] --> N[nullptr]
    R([rear]) --> P
```

التعبير `new node{v, nullptr}` بيبني الـ node بحيث `e = v` و`next = nullptr` في خطوة واحدة. الـ slides بتكتب `new node` وبعدين `pnew->e = v; pnew->next = NULL;` على سطور منفصلة. لو الإسناد ده رمى exception مفيش حاجة هتمسح الـ node، فهيحصل memory leak. في طريقة الخطوة الواحدة، لو النسخ رمى exception، الـ `new` نفسها بتحرّر الـ node. ولو `new` فشلت أو نسخ `v` رمى exception، مش هيكون اتغيّر أي pointer ولا `count`، فالـ queue هتفضل زي ما هي.

> [!danger] الإضافة لـ queue فاضية من غير ما تختبر إنها فاضية
> أول رسمة للـ enqueue في الـ slides بتورّي بس حالة إن الـ queue مش فاضية:
> ```cpp
> rear->next = pnew;
> rear = pnew;
> ```
> لو الـ queue فاضية، بيكون `rear` قيمته `nullptr`، فـ `rear->next` بيعمل dereference لـ null pointer (وده undefined behavior وغالبًا البرنامج بيقع)، وكده كده `front` مش هيشاور على الـ node الجديد. الـ `enqueue` الكاملة في الـ slides بتضيف حالة `queueIsEmpty()` زي اللي فوق.

### الشيل بالـ dequeue

الـ dequeue بيستخدم نفس الأربع خطوات بتوع الـ pop في الـ linked stack في المحاضرة 4. احفظ أول element، واحتفظ بـ pointer لأول node قديم، وحرّك `front` لقدّام، وبعدين امسح الـ node القديم. في نسخة الـ queue بنقلّل `count` كمان، ولما آخر node يخرج بنخلّي `rear` قيمته `nullptr`. السطور دي بتفترض إن الـ queue مش فاضية. لو فاضية، هيبقى `front` قيمته `nullptr`، فـ `front->e` هيعمل dereference لـ null pointer. الـ `dequeue` الكاملة اللي تحت بتنادي `queueFront(v)` الأول، ودي بترمي `std::underflow_error` في الحالة دي.

```cpp
v = front->e;               // save the front element
NodePointer cursor = front; // remember the node to free
front = front->next;        // the next node becomes the front
delete cursor;              // free the old front
if (front == nullptr)       // removed the last node
    rear = nullptr;
count--;
```

دي الـ queue اللي فيها `1, 2, 3` بعد `front = front->next;` على طول وقبل `delete cursor;`. الـ `cursor` لسه شايل عنوان أول node قديم، و`front` اتحرّك للـ node اللي بعده، و`rear` ما اتحرّكش:

```mermaid
flowchart LR
    K([cursor]) --> A["1 (old front)"] --> B["2"] --> C["3"] --> N[nullptr]
    F([front]) --> B
    R([rear]) --> C
```

بعد كده `delete cursor;` بيحرّر الـ node اللي قيمته `1`، والـ queue بتبقى `2, 3`. من غير `cursor`، مفيش حاجة هتشاور على الـ node اللي قيمته `1` أول ما `front` يتحرّك، ومش هنقدر نحرّر الـ memory بتاعته أبدًا.

| العملية | `front` | `rear` | `count` | الـ list (الـ front الأول) | النتيجة |
|---|---|---|---|---|---|
| الإنشاء | `nullptr` | `nullptr` | 0 | (فاضية) | |
| `enqueue(4)` | الـ node بتاع `4` | الـ node بتاع `4` | 1 | `4` | كانت فاضية، فالاتنين بيشاوروا على الـ node الجديد |
| `enqueue(5)` | الـ node بتاع `4` | الـ node بتاع `5` | 2 | `4 → 5` | في الـ node بتاع `4`، الـ `next` بيشاور على الـ node بتاع `5` |
| `dequeue(x)` | الـ node بتاع `5` | الـ node بتاع `5` | 1 | `5` | `x = 4` |
| `dequeue(x)` | `nullptr` | `nullptr` | 0 | (فاضية) | `x = 5` وصفّرنا `rear` |

سطر `rear = nullptr;` من عندنا. الـ `dequeue` في الـ slides مش بتلمس `rear` خالص، فبعد مسح آخر node، بيفضل `rear` شايل عنوان الـ node ده، يعني dangling pointer من [[Lecture 1 - Pointers]]. الـ code بتاعهم بيعدّي منها عشان `enqueue` اللي بعدها بتلاقي الـ queue فاضية وبتكتب فوق `rear` قبل ما تستخدمه. بس أي code يتتبّع `rear` والـ queue فاضية (زي function بتقرا آخر element، أو `enqueue` مكتوبة من غير اختبار إن الـ queue فاضية) هيستخدم memory اتحرّرت. لما بنصفّر الـ pointer، بتبقى الـ queue الفاضية دايمًا فيها `front` و`rear` الاتنين قيمتهم `nullptr`، نفس قاعدة المحاضرة 3 مع `head` و`tail`.

### الـ class

الـ header بتاع الـ slides مفيهوش `queueIsFull` عشان الـ linked queue ملهاش capacity ثابتة. الـ enqueue برضه ممكن يفشل لو `new` ملقتش memory كفاية على الـ heap (بترمي `std::bad_alloc`)، أو لو نسخ القيمة من النوع `Type` رمى exception. الـ class اللي اسمه `node` موجود في الجزء الـ private، فأي code برّه `QueueL` مش هيقدر يعمل nodes أو يغيّر الربط بينهم.

```cpp
// File: QueueL.h
// Linked list queue class definition
#ifndef QUEUEL_H
#define QUEUEL_H

template <class Type>
class QueueL
{
public:
    QueueL();                                       // constructor
    ~QueueL();                                      // destructor
    QueueL(const QueueL &) = delete;                // ours: no copying
    QueueL & operator=(const QueueL &) = delete;    // ours: no assignment

    void enqueue(Type);                             // add to rear
    void dequeue(Type &);                           // remove from front
    void queueFront(Type &) const;                  // retrieve front
    bool queueIsEmpty() const;                      // test for empty queue
    int  queueLength() const;                       // queue length

private:
    class node                                      // hidden from the user
    {
    public:
        Type e;                                     // queue element
        node *next;                                 // pointer to next node
    };

    typedef node * NodePointer;
    NodePointer front, rear;                        // pointers
    int count;                                      // length
};

#include "QueueL.cpp"                               // the member definitions (below)
#endif // QUEUEL_H
```

الـ `count` نوعه `int` عشان يطابق `int queueLength() const` اللي في الـ slides، فعشان كده بنفترض هنا إن `QueueL` عمرها ما بتشيل أكتر من `INT_MAX` من الـ elements (حوالي 2.1 مليار)، عشان عملية `count++` كمان هتعمل overflow.

الـ slides مش بتصرّح بـ copy constructor لـ `QueueL`. من غيره، النسخ التلقائي بتاع الـ compiler هينسخ بس الـ addresses اللي في `front` و`rear`، فالـ queues الاتنين هيشتركوا في نفس الـ nodes، والاتنين destructors هيمسحوهم. السطرين اللي فيهم `= delete` بيخلّوا `QueueL<int> b = a;` و`b = a;` يدّوك أخطاء وقت الـ compile بدل كده.

الـ slides كاتبة `enqueue` و`dequeue` و`queueFront`. هنا `dequeue` و`queueFront` بيرموا exception بدل ما يطبعوا رسالة، و`dequeue` بتصفّر `rear`. باقي التعريفات من عندنا.

```cpp
// File: QueueL.cpp
#include <stdexcept>

template <class Type>
QueueL<Type>::QueueL()
{
    front = nullptr;            // empty
    rear = nullptr;
    count = 0;
}

template <class Type>
QueueL<Type>::~QueueL()
{
    while (front != nullptr) {  // free every node
        NodePointer cursor = front;
        front = front->next;
        delete cursor;
    }
}

template <class Type>
void QueueL<Type>::enqueue(Type v)
{
    NodePointer pnew = new node{v, nullptr};    // e = v, next = nullptr
    if (queueIsEmpty())
        front = pnew;           // the only node is also the front
    else
        rear->next = pnew;      // link the old rear to the new node
    rear = pnew;                // the new node is the rear
    count++;
}

template <class Type>
void QueueL<Type>::dequeue(Type & v)
{
    queueFront(v);              // copy the front out (throws if empty)
    NodePointer cursor = front;
    front = front->next;
    delete cursor;
    if (front == nullptr)       // removed the last node
        rear = nullptr;
    count--;
}

template <class Type>
void QueueL<Type>::queueFront(Type & v) const
{
    if (queueIsEmpty())
        throw std::underflow_error("Queue is empty");
    const Type & elem = front->e;   // read only: the queue stays unchanged
    v = elem;
}

template <class Type>
bool QueueL<Type>::queueIsEmpty() const
{
    return front == nullptr;
}

template <class Type>
int QueueL<Type>::queueLength() const
{
    return count;
}
```

الـ `enqueue` والـ `dequeue` والـ `queueFront` والـ `queueIsEmpty` والـ `queueLength` كلهم **O(1)**. شغل كل واحدة على الـ pointers و`count` ثابت، وبتنسخ element واحد بالكتير. ولا واحدة فيهم بتمشي على الـ list، بفضل الـ pointer اللي اسمه `rear` والـ `count`. الـ destructor بس هو اللي بيعدّي على كل node.

ده مثال الاستخدام بتاع الـ slides، بيضيف `4` تلات مرات. هنا بنكتب `#include "QueueL.h"` بعلامات تنصيص، ودي الطريقة المعتادة مع أي header من مشروعك (الأقواس الزاوية هي المعتادة مع الـ headers القياسية وبتاعة الـ libraries). وبنخلّي الـ queue عبارة عن local object بدل ما نحجزها بـ `new` ومنمسحهاش أبدًا:

```cpp
#include <iostream>
#include "QueueL.h"
using namespace std;

int main()
{
    QueueL<int> myq;            // its destructor frees the nodes
    myq.enqueue(4);
    myq.enqueue(4);
    myq.enqueue(4);
    cout << myq.queueLength() << endl;   // 3
}
```

> [!question]- تتبّع بنفسك. عندك `QueueL<int>` فيها `7` عند الـ front و`8` عند الـ rear. ناديت `dequeue(x)` وبعدين `enqueue(9)` وبعدين `dequeue(x)`. قيمة `x` كام؟ و`front` و`rear` بيشاوروا على أنهي nodes؟
> أول dequeue بيخلّي `x = 7` وبينقل `front` للـ node بتاع `8`، وهو كمان الـ rear. والـ `enqueue(9)` بتربط الـ node بتاع `8` بـ node جديد قيمته `9` وبتنقل `rear` عنده. تاني dequeue بيخلّي `x = 8` وبينقل `front` للـ node بتاع `9`. يعني `x = 8`، و`front` و`rear` الاتنين بيشاوروا على الـ node بتاع `9`.

### نستخدم array ولا linked list؟

| | الـ queue المبنية على array (`Queuet`) | الـ linked queue (`QueueL`) |
|---|---|---|
| التخزين | block واحد فيه عدد أماكن قدّه `MaxSize` بنستخدمه كحلقة | لكل element بنحجز node مع كل enqueue |
| الـ memory لكل element | الـ element بس | الـ element ومعاه pointer اسمه `next` |
| أقصى حجم | بتتملي لما عدد الـ elements يوصل لـ `MaxSize` | مفيش capacity ثابتة (الـ enqueue بيفشل بس لو الحجز أو نسخ الـ element رمى exception) |
| `enqueue` و`dequeue` و`queueFront` | O(1) | O(1) |
| اختبار إنها فاضية | `count == 0` | `front == nullptr` |
| اختبار إنها مليانة | `count == MaxSize` | مفيش |

تمارين الـ slides بتطلب منك تبني النسختين بنفسك، queue على circular dynamic array زي القسم 5، وqueue مبنية على الـ ADT بتاع الـ linked list. لو استخدمت الـ class اللي اسمه `List` من المحاضرة 3، فالـ enqueue هو `insertEnd` (بياخد O(n) إلا لو ضفت tail pointer لـ `List`)، والـ dequeue بيروح للـ head باستخدام `toFirst()`، وبيقرا الـ data باستخدام `retrieveData`، وبينادي `deleteFirst`.

---

## 7. الـ `std::queue` بتاعة الـ standard library

المسألتين اللي تحت بيستخدموا `std::queue` من `<queue>`، ودي الـ queue اللي بتوفّرها الـ standard library بتاعة C++، عشان كل برنامج يبقى كامل لوحده. هي class template زي `Queuet` و`QueueL`، بس أسماء الـ members مختلفة. الـ `push` بتاعتها بتضيف عند الـ rear، والـ `pop` بتشيل أول element ومش بترجّع حاجة:

| الـ ADT بتاع الكورس | `std::queue<T> q` |
|---|---|
| `enqueue(el)` | `q.push(el)` (بتضيف عند الـ rear) |
| `queueFront(el)` | `el = q.front()` (بترجّع أول element) |
| `dequeue(el)` | `el = q.front(); q.pop();` (الـ `pop` بتشيل بس) |
| `queueIsEmpty()` | `q.empty()` |
| `queueLength()` | `q.size()` |
| (مفيش) | `q.back()`، آخر element |
| `queueIsFull()` | (مفيش، بتكبر حسب الحاجة) |

```cpp
#include <iostream>
#include <queue>
using namespace std;

int main()
{
    queue<int> q;
    q.push(4);
    q.push(9);
    q.push(2);
    int x = q.front();  // read the front: 4
    q.pop();            // then remove it
    cout << x << " " << q.front() << " " << q.back() << " " << q.size() << endl;   // 4 9 2 2
}
```

مفيش في `std::queue` أي member اسمه `enqueue` أو `dequeue`. الـ slides بتاعة الترتيب بتنادي `q.enqueue(...)` و`q.dequeue()` على `std::queue`، وده مش بيعمل compile. الـ code في القسم 9 بيستخدم `push` و`pop`.

> [!warning] استخدام `front()` و`pop()` على `std::queue` فاضية
> زي `std::stack`، الـ `std::queue` مش بتختبر بنفسها. استدعاء `q.front()` أو `q.back()` أو `q.pop()` على queue فاضية ده undefined behavior. اختبر `q.empty()` (أو `q.size()`) الأول لو فيه احتمال إن الـ queue تبقى فاضية.

---

## 8. عكس ترتيب الـ queue

المسألة الأولى، معاك queue والمطلوب تعكسها باستخدام العمليات العادية بس (الـ enqueue والـ dequeue واختبار إنها فاضية). ده مثال الـ slides:

| | الـ queue (من الـ front للـ rear) |
|---|---|
| الـ input | `5, 24, 9, 6, 8, 4, 1, 8, 3, 6` |
| الـ output | `6, 3, 8, 1, 4, 8, 6, 9, 24, 5` |

لفة واحدة على الـ queue مش هتفيد. لو عملت dequeue لكل element ورجّعته بالـ enqueue، الـ FIFO هيرجّعهم بنفس الترتيب بالظبط، فبعد لفة كاملة الـ queue مش هتتغيّر. ينفع تعكسها باللف لوحده، كل لفة بتنقل element واحد لمكانه، بس ده محتاج `n` لفات، كل لفة ممكن توصل لـ `n` حركة، يعني شغل O(n²). طريقة الـ slides بتاخد وقت O(n) عشان بتعدّي الـ elements على data structure بترجّعهم بالترتيب العكسي، وهي الـ stack، اللي يدخل في الآخر يخرج الأول (عكس ترتيب سلسلة من الاستخدامات المذكورة في [[Lecture 4 - Stack]]).

الـ algorithm فيه اتنين loops:

1. اعمل dequeue لكل element وحطّه بالـ push في stack. أول element بيدخل الأول فبينتهي تحت خالص، وآخر element بينتهي فوق.
2. شيل كل element بالـ pop من الـ stack واعمل له enqueue. الـ rear القديم بيخرج الأول فبيبقى الـ front الجديد.

```cpp
#include <iostream>
#include <queue>
#include <stack>
using namespace std;

void reverseQueue(queue<int> & q)
{
    stack<int> s;
    while (!q.empty()) {        // 1. move every element onto the stack
        s.push(q.front());
        q.pop();
    }
    while (!s.empty()) {        // 2. move them back, top first
        q.push(s.top());
        s.pop();
    }
}

void print(queue<int> & q)      // empties q while it prints
{
    while (!q.empty()) {
        cout << q.front() << " ";
        q.pop();
    }
    cout << endl;
}

int main()
{
    queue<int> q;
    for (int v = 10; v <= 100; v += 10)
        q.push(v);              // 10 20 30 ... 100
    reverseQueue(q);
    print(q);                   // 100 90 80 70 60 50 40 30 20 10
}
```

الـ `main` في الـ slides بتضيف من `10` لـ `100` بعشر استدعاءات منفصلة لـ `push`، والـ loop بتعمل نفس الحاجة. الـ `print` بتاخد الـ queue بالـ reference وبتعمل dequeue عشان توصل لكل element، فالـ queue بتبقى فاضية بعدها. مرّرها بالـ value (`queue<int> q`) لو عايز تحتفظ بالأصل.

ده تتبّع `reverseQueue` على الـ queue اللي فيها `1, 2, 3`:

| الخطوة | اللي بيحصل | الـ queue (من الـ front للـ rear) | الـ stack (من تحت لفوق) |
|---|---|---|---|
| البداية | | `1, 2, 3` | (فاضية) |
| 1 | حطّ `1` في الـ stack وشيله من الـ queue | `2, 3` | `1` |
| 2 | حطّ `2` بالـ push واعمل dequeue | `3` | `1, 2` |
| 3 | حطّ `3` بالـ push واعمل dequeue | (فاضية) | `1, 2, 3` |
| 4 | ضيف قيمة الـ top اللي هي `3` بالـ enqueue واعمل pop | `3` | `1, 2` |
| 5 | ضيف `2` بالـ enqueue واعمل pop | `3, 2` | `1` |
| 6 | ضيف `1` بالـ enqueue واعمل pop | `3, 2, 1` | (فاضية) |

كل element بيتنقل مرتين، مرة للـ stack ومرة يرجع، فعكس الترتيب بياخد وقت **O(n)**. وبيستخدم كمان مساحة إضافية **O(n)** عشان الـ stack بتبقى شايلة كل الـ elements في آخر أول loop.

> [!tip] الـ queue بتحافظ على الترتيب والـ stack بتعكسه
> لو عدّيت سلسلة قيم على queue هترجعلك بنفس الترتيب، ولو عدّيتها على stack هترجعلك بالعكس. كل ما مسألة تطلب منك تعكس حاجة مش بتوصلك غير للـ front أو الـ top، فكّر في «stack في النص».

---

## 9. ترتيب الـ queue

المسألة التانية، معاك queue فيها elements عشوائية، رتّبها بحيث أصغر element يبقى عند الـ front، **من غير مساحة إضافية**. يعني مش مسموح تستخدم queue تانية ولا stack ولا array تشيل الـ elements، مسموح بس بكام variable من النوع `int`. الـ slides بتسمح بالـ enqueue والـ dequeue واختبار إن الـ queue فاضية، والـ code بتاعها بيقرا كمان أول element والحجم.

| | الـ queue (من الـ front للـ rear) |
|---|---|
| الـ input | `11, 5, 4, 21` |
| الـ output | `4, 5, 11, 21` |

### الفكرة

الحل ده **selection sort**. كل مرة بنلاقي أصغر element لسه مترتّبش وننقله لآخر الجزء المترتّب. هنا الجزء المترتّب بيكبر عند **الـ rear** بتاع الـ queue:

1. دوّر على أصغر قيمة في الجزء اللي لسه مترتّبش من الـ queue.
2. انقلها عند الـ rear.
3. كرّر. بعد `k` جولات، آخر `k` أماكن هيبقى فيهم أصغر `k` من الـ elements بترتيب تصاعدي، وأول `n - k` أماكن لسه مترتّبوش.

الـ queue مش بتخلّيك تشوف غير أول element، فإزاي تبص على كل element؟ **باللفّ**. شيل أول element بالـ dequeue ورجّعه بالـ enqueue على طول، وكرّر ده `n` مرة. بعد لفة كاملة الـ queue بترجع لترتيبها الأصلي، وإنت بتكون شفت كل element مرة وعرفت مكانه `i` (المكان 0 هو الـ front). كل واحدة من الـ functions المساعدة اللي تحت بتلفّ على الـ queue مرة.

### الـ code

الـ `minIndex` بتلفّ على الـ queue مرة وبترجّع مكان أصغر element بين الأماكن من `0` لـ `sortedIndex`. رغم اسمه، `sortedIndex` هو **آخر مكان في الجزء اللي لسه مترتّبش**. الأماكن اللي بعده مترتّبة خلاص، والشرط `i <= sortedIndex` بيفوّتها. الـ `insertMinToRear` بتلفّ على الـ queue مرة كمان وبترجّع كل element بالـ enqueue ما عدا اللي في المكان `min_index`، ده بتشيله على جنب وتدخّله الآخر. بتفترض إن `min_index` مكان صالح (من 0 لـ `n - 1`)، عشان لو أي قيمة تانية مش هتشيل أي element على جنب وهتضيف `0` زيادة. الـ `sortQueue` بتعمل جولة لكل element، وكل مرة بتصغّر الجزء اللي لسه مترتّبش بمقدار واحد.

```cpp
#include <climits>
#include <iostream>
#include <queue>
using namespace std;

// Index of the smallest element among positions 0 to sortedIndex
int minIndex(queue<int> & q, int sortedIndex)
{
    int min_index = -1;
    int min_val = INT_MAX;
    int n = q.size();
    for (int i = 0; i < n; i++) {
        int curr = q.front();
        q.pop();
        // i <= sortedIndex skips the sorted part at the rear
        if (curr <= min_val && i <= sortedIndex) {
            min_index = i;
            min_val = curr;
        }
        q.push(curr);           // back to the rear: one full cycle keeps the order
    }
    return min_index;
}

// Move the element at position min_index to the rear
// (min_index must be a valid position in q)
void insertMinToRear(queue<int> & q, int min_index)
{
    int min_val = 0;
    int n = q.size();
    for (int i = 0; i < n; i++) {
        int curr = q.front();
        q.pop();
        if (i != min_index)
            q.push(curr);       // everything else goes back in order
        else
            min_val = curr;     // hold the minimum aside
    }
    q.push(min_val);            // and add it last
}

void sortQueue(queue<int> & q)
{
    size_t n = q.size();                            // size_t: the type size() returns
    for (size_t sorted = 0; sorted < n; sorted++) { // sorted = rounds done so far
        int min_index = minIndex(q, n - 1 - sorted);
        insertMinToRear(q, min_index);
    }
}

int main()
{
    queue<int> q;
    q.push(30);
    q.push(11);
    q.push(15);
    q.push(4);

    sortQueue(q);

    while (!q.empty()) {        // print the sorted queue
        cout << q.front() << " ";
        q.pop();
    }
    cout << endl;               // 4 11 15 30
}
```

غيّرنا حاجتين صغيرين عن الـ slides. أولًا، الـ `sortQueue` في الـ slides بتعدّ باستخدام `int i` من 1 طول ما `i <= q.size()` وبتمرّر `q.size() - i`، وده بيقارن `int` بالقيمة اللي من نوع unsigned وبترجّعها `size()`. النسخة دي بتخزن الحجم في `size_t n`، نفس النوع الـ unsigned اللي بترجّعه `size()`، وبتعدّ الجولات اللي خلصت في `sorted` من 0 طول ما `sorted < n`. في الجولة رقم `sorted`، يبقى `n - 1 - sorted` هو آخر مكان لسه مترتّبش، نفس قيمة `n - i` بتاعة الـ slides لما `i = sorted + 1`، والعدّاد مش بيحتاج يعدّي `n`. (الـ functions المساعدة بتستخدم النوع `int` للأماكن زي الـ slides، فبتشتغل مع queues فيها لحد `INT_MAX` من الـ elements.) تانيًا، `INT_MAX`، اللي هو أكبر قيمة من النوع `int`، محتاج `<climits>`. بنبدأ بيه كأصغر قيمة مبدئية عشان أي element هيبقى أصغر منه أو بيساويه.

### نتتبّع التنفيذ

خد الـ `main` بتاعة الـ slides، فيها الـ queue اللي قيمها `30, 11, 15, 4` (`n = 4`). ده الترتيب كله، كل صف جولة. الـ `sortedIndex` هو قيمة `n - 1 - sorted` اللي `sortQueue` بتمرّرها لـ `minIndex`:

| الجولة | `sorted` | `sortedIndex` | الجزء اللي لسه مترتّبش | أصغر قيمة (مكانها) | الـ queue بعد `insertMinToRear` |
|---|---|---|---|---|---|
| 1 | 0 | 3 | `30, 11, 15, 4` | `4` (3) | `30, 11, 15, 4` |
| 2 | 1 | 2 | `30, 11, 15` | `11` (1) | `30, 15, 4, 11` |
| 3 | 2 | 1 | `30, 15` | `15` (1) | `30, 4, 11, 15` |
| 4 | 3 | 0 | `30` | `30` (0) | `4, 11, 15, 30` |

الجولة الأولى بتدوّر في الأربع أماكن وبتلاقي أصغر قيمة، `4`، في المكان 3. ده الـ rear أصلًا، فنقلها للـ rear بيسيب الـ queue زي ما هي، `30, 11, 15, 4`، بس دلوقتي `4` بتتحسب على إنها الجزء المترتّب. في كل جولة، الجزء المترتّب عند الـ rear (`4`، وبعدين `4, 11`، وبعدين `4, 11, 15`) بيكبر بمقدار element واحد بترتيب تصاعدي.

دي الجولة التانية بالتفصيل. الـ `minIndex(q, 2)` بتشتغل على الـ queue اللي سابتها الجولة الأولى، `30, 11, 15, 4`، والمكان 3 تبع الجزء المترتّب:

| `i` | `curr` | هل `i <= 2`؟ | `min_val` | `min_index` | الـ queue بعد `push(curr)` |
|---|---|---|---|---|---|
| البداية | | | `INT_MAX` | `-1` | `30, 11, 15, 4` |
| 0 | `30` | أيوه، `30 <= INT_MAX` | `30` | 0 | `11, 15, 4, 30` |
| 1 | `11` | أيوه، `11 <= 30` | `11` | 1 | `15, 4, 30, 11` |
| 2 | `15` | أيوه، بس `15 > 11` | `11` | 1 | `4, 30, 11, 15` |
| 3 | `4` | لأ، تبع الجزء المترتّب | `11` | 1 | `30, 11, 15, 4` |

اللفة بتسيب الـ queue بترتيبها الأصلي وبترجّع 1، مكان الـ `11`. الـ `4` أصغر، بس اتحطّت في مكانها في الجولة الأولى فبنعدّيها. بعد كده `insertMinToRear(q, 1)` بتدّينا `30, 15, 4, 11`، صف الجولة التانية اللي فوق.

كل جولة بتلفّ على الـ queue مرتين، يعني `2n` عملية dequeue و`2n` عملية enqueue، وعدد الجولات `n`. فالترتيب بياخد وقت **O(n²)** بس مساحة إضافية **O(1)**، كام عدّاد وvariable من النوع `int` مهما كان طول الـ queue.

> [!warning] من غير `i <= sortedIndex` الترتيب مش هيتقدّم
> لو `minIndex` دوّرت في كل الأماكن، هتلاقي أصغر قيمة في الـ queue كلها كل جولة. الـ element ده بيبقى عند الـ rear أصلًا بعد أول جولة، فكل جولة بعدها بتنقله للـ rear تاني ومفيش حاجة بتتغيّر، يعني `30, 11, 15, 4` هتفضل `30, 11, 15, 4`. الجزء اللي لسه مترتّبش لازم يصغر بمقدار واحد كل جولة.

> [!question]- تتبّع بنفسك. رتّب المثال التاني بتاع الـ slides، `11, 5, 4, 21`. الـ queue شكلها إيه بعد كل جولة؟
> الجولة الأولى بتنقل `4` (المكان 2) للـ rear، فتبقى `11, 5, 21, 4`. الجولة التانية بتدوّر في الأماكن من 0 لـ 2 وبتنقل `5`، فتبقى `11, 21, 4, 5`. الجولة التالتة بتدوّر في المكانين 0 و1 وبتنقل `11`، فتبقى `21, 4, 5, 11`. الجولة الرابعة بتنقل `21`، فتبقى `4, 5, 11, 21`.

---

## ملخّص سريع

- **الـ queue**: الـ enqueue عند **الـ rear** والـ dequeue عند **الـ front**، اللي يدخل الأول يخرج الأول. الـ `queueFront` بتقرا أول element من غير ما تشيله. اكتب الـ queues من الـ front للـ rear ووضّح الترتيب.
- **الـ ADT**: الإنشاء، `queueIsEmpty` و`queueIsFull` و`enqueue(el)` و`dequeue(el)` و`queueFront(el)` و`queueLength`. الـ `dequeue` والـ `queueFront` بيرجّعوا الـ element عن طريق reference parameter. هنا بنرمي `underflow_error` لو شيلنا أو قرينا من queue فاضية، و`overflow_error` لو ضفنا لواحدة مليانة، و`invalid_argument` لو الـ capacity أقل من 1.
- **الـ circular array**: بنستخدم `rear = (rear + 1) % MaxSize;` و`front = (front + 1) % MaxSize;`. من غير اللف، الأماكن اللي فضيت بالـ dequeue بتضيع والـ queue بتعدّي آخر الـ array.
- **الـ queue المبنية على array (`Queuet`)**: الـ `front` مكان أول element، والـ `rear` المكان الفاضي اللي عليه الدور. فاضية لو `count == 0`. مليانة لو `count == MaxSize`. في الحالتين `front == rear`، فـ `front` و`rear` لوحدهم مش بيفرّقوا بينهم.
- **الـ enqueue في الـ array**: اختبر إنها مليانة، وبعد ما تتأكد إن فيه مكان نفّذ `queue[rear] = v;` وحرّك `rear` واعمل `count++` (خزّن الأول). **الـ dequeue في الـ array**: اختبر إنها فاضية، وبعد ما تتأكد إن فيها حاجة نفّذ `v = queue[front];` وحرّك `front` واعمل `count--` (انسخ الأول).
- **نسخ `Queuet`**: احجز array جديدة حجمها `MaxSize` وانسخ الـ elements الموجودة فعلًا اللي عددها `count` من عند `front` مع اللف. الـ copy assignment بينسخ وبعدين بيبدّل.
- **الـ linked queue (`QueueL`)**: الـ `front` هو الـ head والـ `rear` آخر node. في الـ enqueue نفّذ `pnew = new node{v, nullptr};` وبعدين `front = pnew` لو فاضية، وإلا `rear->next = pnew`، وبعد كده `rear = pnew; count++`. في الـ dequeue اختبر الأول إنها مش فاضية، وبعدين نفّذ `v = front->e; cursor = front; front = front->next; delete cursor;`، وخلّي `rear = nullptr` لو `front` بقت قيمته `nullptr`، واعمل `count--`. عمليات النسخ ملغية.
- **التكلفة**: كل عملية على الـ queue (الـ enqueue والـ dequeue وقراءة الـ front واختباري الفراغ والامتلاء والطول) بتاخد O(1) في النسختين، بافتراض إن نسخ element واحد بياخد O(1). الـ array بتحجز عدد أماكن قدّه `MaxSize`، والـ linked queue بتحتاج pointer اسمه `next` لكل element.
- **الـ `std::queue`**: فيها `push` (عند الـ rear) و`front()` و`back()` و`pop()` (مش بترجّع حاجة) و`empty()` و`size()`. مفيش `enqueue` ولا `dequeue`. استدعاء `front()` أو `pop()` وهي فاضية ده undefined behavior.
- **عكس الـ queue**: شيل كل حاجة بالـ dequeue وحطّها في stack، وبعدين طلّع كل حاجة بالـ pop ورجّعها للـ queue. الوقت O(n) والمساحة الإضافية O(n).
- **ترتيب الـ queue في مكانها**: بنستخدم selection sort والجزء المترتّب عند الـ rear. كل جولة، `minIndex` بتلفّ على الـ queue عشان تلاقي أصغر قيمة بين الأماكن من `0` لـ `n - 1 - sorted`، و`insertMinToRear` بتلفّ تاني عشان تنقلها للـ rear. الوقت O(n²) والمساحة الإضافية O(1).

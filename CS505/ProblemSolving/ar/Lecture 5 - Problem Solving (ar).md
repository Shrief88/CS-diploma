---
tags: [cs505, cpp, queue, problem-solving]
course: "CS505"
lecture: 5
date: 2026-12-10
source_hash: 0aa4fd4452d0
---
# المحاضرة 5: حل المسائل

## تستخدم أنهي queue في إجابتك؟

استخدم `Queuet` أو `QueueL` لو المسألة بتطلب منك تنفّذ queue بنفسك. لو المسألة مديّاك queue تشتغل عليها، استخدم `std::queue<T>` من `<queue>`. شوف [[Lecture 5 - Queue]] عشان تراجع طرق التنفيذ بتاعة الكورس.

| الـ ADT بتاع الكورس (`Queuet` أو `QueueL`) | `std::queue<T> q` |
|---|---|
| اعمل queue فاضية | `std::queue<T> q;` |
| `q.enqueue(el)` | `q.push(el)` |
| `q.queueFront(el)` | `el = q.front();` |
| `q.dequeue(el)` | `el = q.front(); q.pop();` |
| `q.queueIsEmpty()` | `q.empty()` |
| `q.queueLength()` | `q.size()` |
| `q.queueIsFull()` (في `Queuet` بس) | بتكبر كل ما تضيف elements |
| مفيش عملية منفصلة لقراءة الـ rear | `q.back()` |

> [!warning] القراءة أو الشيل من queue فاضية
> لو ناديت `front()` أو `back()` أو `pop()` على `std::queue` فاضية، ده undefined behavior. اختبر `q.empty()` الأول لو الـ queue ممكن تكون فاضية. احفظ أول قيمة قبل ما تنادي `pop()` عشان مش بترجّع حاجة.

## أنواع المسائل

| المسألة | الفكرة الأساسية | الوقت / المساحة الإضافية |
|---|---|---|
| تتبّع عمليات الـ FIFO (الـ slides) | ضيف عند الـ rear واقرا أو شيل من الـ front | O(1) لكل عملية / O(1) غير الـ queue |
| اعكس queue باستخدام stack (الـ slides) | عدّي الـ elements على stack | O(n) / O(n) |
| عدد الطلبات الأخيرة (LeetCode 933) | شيل الـ timestamps اللي وقتها عدّى من الـ front | O(1) لكل استدعاء بحساب الـ amortized time، وفي أسوأ حالة O(w) / بنخزن O(w) من الـ timestamps |
| ولّد الأعداد بالنظام الثنائي من 1 لـ n | ضيف `0` و`1` في آخر كل عدد وإنت بتطبعه عشان تكوّن العددين اللي طالعين منه | O(n log(n + 1)) / O(n log(n + 1)) من الحروف |
| نفّذ stack باستخدام queues (مسألة LeetCode 225) | لفّ بالـ elements القديمة لورا الـ top الجديد | الـ push بياخد O(n)، وقراءة الـ top والـ pop واختبار الفراغ كل واحدة O(1) / بنخزن O(n) من الـ elements |
| نفّذ queue باستخدام stacks (مسألة LeetCode 232) | انقل دفعة بس لما الـ stack بتاعة الخروج تفضى | O(1) لكل عملية بحساب الـ amortized time، وفي أسوأ حالة O(n) للـ peek أو الـ pop / بنخزن O(n) من الـ elements |
| نفّذ linked queue (الـ slides) | احتفظ بـ pointers للطرفين وصفّرهم لما آخر node يخرج | O(1) لكل عملية على الـ queue / بنخزن O(n) من الـ nodes |
| نفّذ queue مبنية على circular array وانسخها (الـ slides) | خلّي الاتنين indices يلفّوا وانسخ الأماكن المشغولة بس | O(1) لكل عملية على الـ queue، وO(MaxSize) للإنشاء أو النسخ (بنعمل O(n) عملية نسخ للـ elements) / بنحجز O(MaxSize) من الأماكن لكل queue |
| رتّب queue في مكانها (الـ slides) | عدّي على الجزء اللي لسه مترتّبش في الأول وانقل أصغر قيمة فيه ورا الجزء المترتّب | الوقت O(n²) / المساحة O(1) غير الـ queue |
| احسب طول أقصر طريق في grid | زور الخانات المفتوحة بترتيب المسافة | O(rows × cols) / O(rows × cols) |

> [!tip] إمتى تستخدم queue؟
> استخدم queue لما يبقى المفروض الأقدم يخرج الأول، أو لما الشغل يوصلك على طبقات وتحتاج تخلّص الطبقة الحالية قبل اللي بعدها. لو المفروض الأحدث يخرج الأول، استخدم stack.

---

## المسائل

### تتبّع عمليات الـ FIFO (الـ slides)

> «ابدأ وعندك `1, 2, 3` مستنيين. ضيف `4` بالـ enqueue وبعدين اعمل dequeue مرة واحدة. إيه اللي هيخرج؟ وإيه اللي عند الـ front والـ rear دلوقتي؟ وفضل كام element؟»

كل enqueue بيضيف عند الـ rear وكل dequeue بيشيل من الـ front (شوف القسم 1 في [[Lecture 5 - Queue]]).

```cpp
#include <initializer_list>
#include <iostream>
#include <queue>

void traceDequeue(std::queue<int> &q)
{
    if (q.empty()) {
        std::cout << "empty\n";
        return;
    }
    int removed = q.front();
    q.pop();
    std::cout << removed;
    if (!q.empty())
        std::cout << ' ' << q.front() << ' ' << q.back();
    std::cout << ' ' << q.size() << '\n';
}

int main()
{
    std::queue<int> q;
    for (int value : {1, 2, 3})
        q.push(value);
    q.push(4);  // enqueue 4 at the rear
    traceDequeue(q);
}
```

| الخطوة | القيمة اللي خرجت | الـ queue (من الـ front للـ rear) |
|---|---|---|
| البداية | | `1, 2, 3` |
| ضيف `4` | | `1, 2, 3, 4` |
| اعمل dequeue | `1` | `2, 3, 4` |

البرنامج بيطبع `1 2 4 3`، بالترتيب القيمة اللي خرجت، والـ front الجديد، والـ rear، والطول.

### اعكس queue باستخدام stack (الـ slides)

> «اعكس الـ queue باستخدام عمليات قراءة الـ front والـ enqueue والـ dequeue واختبار إنها فاضية.»

انقل الـ elements من الـ front لـ [[Lecture 4 - Stack|stack]]. الـ rear الأصلي بيبقى فوق خالص، فبيبقى أول element يرجع للـ queue.

```cpp
#include <initializer_list>
#include <iostream>
#include <queue>
#include <stack>

void reverseQueue(std::queue<int> &q)
{
    std::stack<int> s;
    while (!q.empty()) {
        s.push(q.front());
        q.pop();
    }
    while (!s.empty()) {
        q.push(s.top());
        s.pop();
    }
}

int main()
{
    std::queue<int> q;
    for (int value : {4, 9, 2})
        q.push(value);

    reverseQueue(q);
    while (!q.empty()) {
        std::cout << q.front();
        q.pop();
        std::cout << (q.empty() ? '\n' : ' ');
    }
}
```

| الحركة | الـ queue (من الـ front للـ rear) | الـ stack (من تحت لفوق) |
|---|---|---|
| البداية | `4, 9, 2` | فاضية |
| انقل `4` للـ stack | `9, 2` | `4` |
| انقل `9` للـ stack | `2` | `4, 9` |
| انقل `2` للـ stack | فاضية | `4, 9, 2` |
| انقل `2` للـ queue | `2` | `4, 9` |
| انقل `9` للـ queue | `2, 9` | `4` |
| انقل `4` للـ queue | `2, 9, 4` | فاضية |

لو دخلت `4, 9, 2` هتاخد `2 9 4`.

### عدد الطلبات الأخيرة (LeetCode 933)

> «كل استدعاء لـ `ping(t)` بيسجّل طلب في وقت بالملي ثانية أكبر من وقت الطلب اللي قبله. احسب عدد الطلبات من `t - 3000` لحد `t` بما فيهم الطرفين.»

ضيف الـ timestamp الجديد بالـ enqueue وشيل أي timestamps أقدم من الحد الأدنى. أقدم timestamp عند الـ front، فتقدر تقف عند أول واحد لسه جوّه الفترة. كل timestamp بيدخل مرة وبيخرج مرة بالكتير. استدعاء واحد ممكن يشيل كذا طلب، بس على مدار `n` استدعاء مش هيبقى فيه أكتر من `n` عملية إزالة. ده بيدّيك amortized time قدّه O(1)، يعني وقت ثابت لكل استدعاء لما توزّع الشغل كله على كل الاستدعاءات. هنا `w` هو أكبر عدد من الـ timestamps اتخزّنوا في نفس الوقت.

```cpp
#include <initializer_list>
#include <iostream>
#include <queue>
#include <stdexcept>

class RecentCounter {
public:
    int ping(int t)
    {
        if (!calls.empty() && t <= calls.back())
            throw std::invalid_argument("Timestamps must increase");

        calls.push(t);
        long long earliest = static_cast<long long>(t) - 3000;  // avoid int underflow if t is very negative
        while (!calls.empty() && calls.front() < earliest)
            calls.pop();
        return static_cast<int>(calls.size());
    }

private:
    std::queue<int> calls;
};

int main()
{
    RecentCounter counter;
    for (int t : {10, 20, 3010, 3011, 7000})
        std::cout << counter.ping(t) << '\n';
}
```

| `t` | أقدم وقت بيتحسب | الـ timestamps القديمة اللي اتشالت | الـ queue (من الـ front للـ rear) | العدد اللي اتطبع |
|---|---|---|---|---|
| 10 | `-2990` | | `10` | 1 |
| 20 | `-2980` | | `10, 20` | 2 |
| 3010 | 10 | | `10, 20, 3010` | 3 |
| 3011 | 11 | `10` | `20, 3010, 3011` | 3 |
| 7000 | 4000 | `20, 3010, 3011` | `7000` | 1 |

الاستدعاءات عند `10` و`20` و`3010` و`3011` و`7000` بتطبع `1` و`2` و`3` و`3` و`1`، كل قيمة في سطر لوحدها.

> [!warning] سيب الـ timestamp اللي على الحدّ
> عند `t = 3010`، الطلب اللي عند `10` لسه بيتحسب. استخدم الشرط `< earliest` عشان تشيل الـ timestamps القديمة.

### ولّد الأعداد بالنظام الثنائي من 1 لـ n

> «اطبع التمثيل الثنائي للأعداد من `1` لحد `n` بترتيب تصاعدي. لو `n <= 0` ما تطبعش حاجة.»

ابدأ بالـ string اللي قيمته `"1"`. كل ما تطبع string، ضيف بالـ enqueue الشكلين اللي تقدر تكوّنهم منه بالترتيب. لما تضيف `0` في آخر تمثيل العدد `k` بتاخد تمثيل `2k`، ولما تضيف `1` بتاخد `2k + 1`. عشان كده النتايج اللي طالعة من أعداد متتالية بتدخل عند الـ rear بترتيب تصاعدي.

```cpp
#include <iostream>
#include <queue>
#include <string>

void printBinaryNumbers(int n)
{
    if (n <= 0)
        return;

    std::queue<std::string> pending;
    pending.push("1");
    for (int printed = 0; printed < n; ++printed) {
        std::string current = pending.front();
        pending.pop();
        std::cout << current << '\n';
        pending.push(current + '0');
        pending.push(current + '1');
    }
}

int main()
{
    printBinaryNumbers(5);
}
```

| الخطوة | اللي اتطبع | الـ queue (من الـ front للـ rear) |
|---|---|---|
| البداية | | `1` |
| 1 | `1` | `10, 11` |
| 2 | `10` | `11, 100, 101` |
| 3 | `11` | `100, 101, 110, 111` |
| 4 | `100` | `101, 110, 111, 1000, 1001` |
| 5 | `101` | `110, 111, 1000, 1001, 1010, 1011` |

البرنامج بيطبع `1` و`10` و`11` و`100` و`101`، كل واحد في سطر لوحده. الـ queue بتشيل O(n) من الـ strings، طول كل واحد بيوصل لـ O(log(n + 1)) من الحروف. نسخ وطباعة الـ strings دول هو اللي بيحدّد تكلفة الوقت.

### نفّذ stack باستخدام queues (مسألة LeetCode 225)

> «نفّذ stack باستخدام عمليات queue واحدة بس.»

خلّي الـ top بتاع الـ stack عند الـ front بتاع الـ queue. بعد ما تضيف قيمة عند الـ rear، لفّ بالـ queue عدد مرات قدّه `oldSize` عشان القيمة الجديدة توصل للـ front والـ elements القديمة تحتفظ بترتيبها.

```cpp
#include <cstddef>
#include <iostream>
#include <queue>
#include <stdexcept>

class MyStack {
public:
    void push(int x)
    {
        std::size_t oldSize = q.size();
        q.push(x);
        for (std::size_t i = 0; i < oldSize; ++i) {
            q.push(q.front());
            q.pop();
        }
    }

    int pop()
    {
        int x = top();
        q.pop();
        return x;
    }

    int top() const
    {
        if (empty())
            throw std::underflow_error("Stack is empty");
        return q.front();
    }

    bool empty() const
    {
        return q.empty();
    }

private:
    std::queue<int> q;
};

int main()
{
    MyStack s;
    s.push(4);
    s.push(9);
    s.push(2);
    int firstTop = s.top();
    int firstPop = s.pop();
    int secondPop = s.pop();
    std::cout << firstTop << ' ' << firstPop << ' ' << secondPop << '\n';
}
```

| الخطوة | الـ queue (من الـ front للـ rear) | القيمة اللي رجعت |
|---|---|---|
| `push(4)` | `4` | |
| ضيف `9` | `4, 9` | |
| لفّ بـ `4` للآخر | `9, 4` | |
| ضيف `2` | `9, 4, 2` | |
| لفّ بـ `9` للآخر | `4, 2, 9` | |
| لفّ بـ `4` للآخر | `2, 9, 4` | |
| `top()` | `2, 9, 4` | `2` |
| `pop()` | `9, 4` | `2` |
| `pop()` | `4` | `9` |

البرنامج بيطبع `2 2 9`.

### نفّذ queue باستخدام stacks (مسألة LeetCode 232)

> «نفّذ `push` و`peek` و`pop` و`empty` باستخدام اتنين stacks بس.»

حطّ الـ elements الجديدة بالـ push في `incoming`. لما `outgoing` تبقى فاضية وتحتاج الـ front، انقل كل الـ elements من `incoming` لـ `outgoing`. النقل بيعكس ترتيب الدفعة دي، فبيسيب أقدم element فيها فوق. خلّص الدفعة الأقدم اللي في `outgoing` قبل ما تنقل دفعة أحدث. كل element بيتنقل مرة بالكتير، وده بيدّيك amortized time قدّه O(1) لكل عملية.

```cpp
#include <iostream>
#include <stack>
#include <stdexcept>

class MyQueue {
public:
    void push(int x)
    {
        incoming.push(x);
    }

    int pop()
    {
        int x = peek();
        outgoing.pop();
        return x;
    }

    int peek()
    {
        if (empty())
            throw std::underflow_error("Queue is empty");

        if (outgoing.empty()) {
            while (!incoming.empty()) {
                outgoing.push(incoming.top());
                incoming.pop();
            }
        }
        return outgoing.top();
    }

    bool empty() const
    {
        return incoming.empty() && outgoing.empty();
    }

private:
    std::stack<int> incoming;
    std::stack<int> outgoing;
};

int main()
{
    MyQueue q;
    q.push(4);
    q.push(9);
    std::cout << q.peek() << ' ';
    q.push(2);
    int first = q.pop();
    int second = q.pop();
    int third = q.pop();
    std::cout << first << ' ' << second << ' ' << third << '\n';
}
```

| الخطوة | الـ incoming (من تحت لفوق) | الـ outgoing (من تحت لفوق) | القيمة اللي رجعت |
|---|---|---|---|
| `push(4)` | `4` | فاضية | |
| `push(9)` | `4, 9` | فاضية | |
| `peek()` بتنقل الدفعة | فاضية | `9, 4` | `4` |
| `push(2)` | `2` | `9, 4` | |
| `pop()` | `2` | `9` | `4` |
| `pop()` | `2` | فاضية | `9` |
| `pop()` بتنقل وبتشيل `2` | فاضية | فاضية | `2` |

البرنامج بيطبع `4 4 9 2`.

> [!warning] ما تنقلش للـ stack بتاعة الخروج غير وهي فاضية
> في التتبّع ده، لو نقلت `2` قبل ما تشيل `4` و`9` هتحطّ `2` فوق الاتنين وتبوّظ ترتيب الـ FIFO.

### نفّذ linked queue (الـ slides)

> «نفّذ `QueueL` باستخدام singly linked list. ضيف تلات قيم، وفضّي الـ queue واستخدمها تاني.»

محتاج في الـ linked list تضيف عند الـ rear وتشيل من الـ front في وقت ثابت. الـ ADT اللي اسمه `List` في [[Lecture 3 - Linked List]] بيوفّر العمليتين دول فعلًا باسم `insertEnd` و`deleteFirst`، ومعاهم `toFirst` وبعدها `retrieveData` عشان تقرا أول قيمة. بس الـ `insertEnd` بتاعته بتمشي على الـ list عشان تلاقي آخر node. تنفيذ `QueueL` في [[Lecture 5 - Queue]] بيحتفظ بـ pointer اسمه `rear` عشان الـ enqueue يقدر يربط الـ node الجديد على طول.

```cpp
#include <iostream>
#include <stdexcept>

template <class Type>
class QueueL {
public:
    QueueL() = default;
    QueueL(const QueueL &) = delete;
    QueueL &operator=(const QueueL &) = delete;

    ~QueueL()
    {
        while (front != nullptr) {
            NodePointer cursor = front;
            front = front->next;
            delete cursor;
        }
    }

    void enqueue(Type v)
    {
        NodePointer pnew = new node{v, nullptr};
        if (queueIsEmpty())
            front = pnew;
        else
            rear->next = pnew;
        rear = pnew;
        ++count;
    }

    void dequeue(Type &v)
    {
        queueFront(v);
        NodePointer cursor = front;
        front = front->next;
        delete cursor;
        if (front == nullptr)
            rear = nullptr;
        --count;
    }

    void queueFront(Type &v) const
    {
        if (queueIsEmpty())
            throw std::underflow_error("Queue is empty");
        const Type &element = front->e;
        v = element;
    }

    bool queueIsEmpty() const { return front == nullptr; }
    int queueLength() const { return count; }

private:
    struct node {
        Type e;
        node *next;
    };

    using NodePointer = node *;
    NodePointer front = nullptr;
    NodePointer rear = nullptr;
    int count = 0;
};

int main()
{
    QueueL<int> q;
    q.enqueue(4);
    q.enqueue(6);
    q.enqueue(4);
    std::cout << q.queueLength() << '\n';

    int x;
    while (!q.queueIsEmpty()) {
        q.dequeue(x);
        std::cout << x << '\n';
    }

    q.enqueue(2);
    q.queueFront(x);
    std::cout << x << '\n';
}
```

الأرقام الصغيرة اللي تحت بتميّز بين اتنين nodes مختلفين الاتنين شايلين `4`.

| العملية | `front` | `rear` | `count` | الـ list (من الـ front للـ rear) | اللي اتطبع |
|---|---|---|---|---|---|
| الإنشاء | `nullptr` | `nullptr` | 0 | فاضية | |
| ضيف `4` | `4₁` | `4₁` | 1 | `4₁` | |
| ضيف `6` | `4₁` | 6 | 2 | `4₁ → 6` | |
| ضيف `4` | `4₁` | `4₂` | 3 | `4₁ → 6 → 4₂` | |
| اقرا الطول | `4₁` | `4₂` | 3 | `4₁ → 6 → 4₂` | `3` |
| اعمل dequeue | 6 | `4₂` | 2 | `6 → 4₂` | `4` |
| اعمل dequeue | `4₂` | `4₂` | 1 | `4₂` | `6` |
| اعمل dequeue | `nullptr` | `nullptr` | 0 | فاضية | `4` |
| ضيف `2` | 2 | 2 | 1 | 2 | |
| اقرا الـ front | 2 | 2 | 1 | 2 | `2` |

البرنامج بيطبع `3` و`4` و`6` و`4` و`2`، كل واحدة في سطر لوحدها. لما البرنامج يخلص الـ destructor بيحرّر الـ node اللي فضل.

### نفّذ queue مبنية على circular array وانسخها (الـ slides)

> «نفّذ `Queuet` باستخدام circular dynamic array. انسخ الـ queue بعد ما الـ elements الموجودة فيها تلفّ من آخر الـ array لأولها.»

لو الـ indices بتتحرّك لقدّام بس، الـ enqueue بيقف عند آخر الـ array حتى لو عمليات dequeue قبل كده فضّت أماكن. حرّك الاتنين indices باستخدام `% MaxSize` عشان تستخدم الأماكن دي تاني. لما يبقوا متساويين، استخدم `count` عشان تعرف الـ queue مليانة ولا فاضية. النسخة بتحجز array لوحدها بنفس الـ capacity وبتنسخ عدد أماكن قدّه `count` بداية من `front`. هنا بنستخدم التنفيذ بعد التصحيح في [[Lecture 5 - Queue]].

```cpp
#include <iostream>
#include <stdexcept>
#include <utility>

template <class Type>
class Queuet {
public:
    explicit Queuet(int nelements = 128) : MaxSize(nelements)
    {
        if (MaxSize <= 0)
            throw std::invalid_argument("Queue capacity must be positive");
        queue = new Type[MaxSize];
    }

    Queuet(const Queuet &other) : Queuet(other.MaxSize)
    {
        int slot = other.front;
        for (int i = 0; i < other.count; ++i) {
            const Type &element = other.queue[slot];
            queue[slot] = element;
            slot = (slot + 1) % MaxSize;
        }
        front = other.front;
        rear = other.rear;
        count = other.count;
    }

    Queuet &operator=(const Queuet &other)
    {
        Queuet copy(other);
        std::swap(queue, copy.queue);
        std::swap(front, copy.front);
        std::swap(rear, copy.rear);
        std::swap(count, copy.count);
        std::swap(MaxSize, copy.MaxSize);
        return *this;
    }

    ~Queuet() { delete[] queue; }

    void enqueue(Type v)
    {
        if (queueIsFull())
            throw std::overflow_error("Queue is full");
        queue[rear] = v;
        rear = (rear + 1) % MaxSize;
        ++count;
    }

    void dequeue(Type &v)
    {
        queueFront(v);
        front = (front + 1) % MaxSize;
        --count;
    }

    void queueFront(Type &v) const
    {
        if (queueIsEmpty())
            throw std::underflow_error("Queue is empty");
        const Type &element = queue[front];
        v = element;
    }

    bool queueIsEmpty() const { return count == 0; }
    bool queueIsFull() const { return count == MaxSize; }
    int queueLength() const { return count; }

private:
    Type *queue;
    int front = 0;
    int rear = 0;
    int count = 0;
    int MaxSize;
};

int main()
{
    Queuet<int> q(3);
    int x;
    q.enqueue(6);
    q.enqueue(8);
    q.dequeue(x);
    q.enqueue(10);
    q.enqueue(12);
    q.dequeue(x);

    Queuet<int> copy(q);
    q.enqueue(14);
    while (!copy.queueIsEmpty()) {
        copy.dequeue(x);
        std::cout << x << '\n';
    }
    std::cout << q.queueLength() << '\n';
}
```

| العملية على `q` | `front` | `rear` | `count` | الأماكن المشغولة بترتيب الـ queue | القيمة اللي خرجت |
|---|---|---|---|---|---|
| الإنشاء | 0 | 0 | 0 | فاضية | |
| ضيف `6` | 0 | 1 | 1 | `0` | |
| ضيف `8` | 0 | 2 | 2 | `0, 1` | |
| اعمل dequeue | 1 | 2 | 1 | `1` | `6` |
| ضيف `10` | 1 | 0 | 2 | `1, 2` | |
| ضيف `12` | 1 | 1 | 3 | `1, 2, 0` | |
| اعمل dequeue | 2 | 1 | 2 | `2, 0` | `8` |
| انسخ `q` | 2 | 1 | 2 | `2, 0` | |
| ضيف `14` | 2 | 2 | 3 | `2, 0, 1` | |

النسخة بتفضى بالترتيب `10, 12`، والـ `front` بتاعها بيلف من 2 لـ 0 مع أول dequeue. الأصل لسه فيه تلاتة elements. البرنامج بيطبع `10` و`12` و`3`، كل واحدة في سطر لوحدها.

النسخ بيعدّي على كل element موجود فعلًا مرة واحدة. حجز الـ array بيشغّل كمان الـ default constructor على كل مكان لو `Type` عبارة عن class زي `std::string`.

> [!warning] احجز الـ capacity كلها وانسخ الـ elements الموجودة فعلًا
> النسخة محتاجة عدد أماكن قدّه `MaxSize` عشان الـ indices بتاعتها تفضل صالحة. عدّي على الأماكن المشغولة اللي عددها `count` بداية من `front`. لو الـ loop بدأت من المكان 0 ممكن تنسخ أماكن مش مستخدمة وتفوّت أماكن فيها قيم.

### رتّب queue في مكانها (الـ slides)

> «رتّب queue من الأعداد الصحيحة تصاعدي باستخدام عمليات الـ queue وعدد ثابت من الـ variables.»

كل جولة بتلاقي أصغر قيمة في أول `n - sorted` من الـ elements. لفّ على الـ queue كلها مرة عشان تلاقي الـ index بتاعها، وبعدين لفّ مرة كمان وشيل الـ element ده على جنب. بعد اللفة التانية ضيفه بالـ enqueue. الجزء المترتّب عند الـ rear بيكبر بمقدار واحد كل جولة. الـ functions المساعدة ليها نفس الأسماء اللي في [[Lecture 5 - Queue]] ومش بنناديها غير لما يكون في الجزء اللي لسه مترتّبش element واحد على الأقل.

```cpp
#include <cstddef>
#include <initializer_list>
#include <iostream>
#include <queue>

std::size_t minIndex(std::queue<int> &q, std::size_t sortedIndex)
{
    std::size_t min_index = 0;
    int min_val = q.front();
    std::size_t n = q.size();
    for (std::size_t i = 0; i < n; ++i) {
        int current = q.front();
        q.pop();
        if (i <= sortedIndex && current < min_val) {  // skip the sorted part at the rear
            min_index = i;
            min_val = current;
        }
        q.push(current);
    }
    return min_index;
}

void insertMinToRear(std::queue<int> &q, std::size_t min_index)
{
    int min_val = 0;
    std::size_t n = q.size();
    for (std::size_t i = 0; i < n; ++i) {
        int current = q.front();
        q.pop();
        if (i == min_index)
            min_val = current;
        else
            q.push(current);
    }
    q.push(min_val);
}

void sortQueue(std::queue<int> &q)
{
    std::size_t n = q.size();
    for (std::size_t sorted = 0; sorted < n; ++sorted) {
        std::size_t min_index = minIndex(q, n - 1 - sorted);
        insertMinToRear(q, min_index);
    }
}

int main()
{
    std::queue<int> q;
    for (int value : {7, 3, 7, 1})
        q.push(value);

    sortQueue(q);
    while (!q.empty()) {
        std::cout << q.front();
        q.pop();
        std::cout << (q.empty() ? '\n' : ' ');
    }
}
```

| الجولة | الجزء اللي لسه مترتّبش قبل الجولة | أصغر قيمة (الـ index) | الـ queue بعد النقل (من الـ front للـ rear) | الجزء المترتّب عند الـ rear |
|---|---|---|---|---|
| 1 | `7, 3, 7, 1` | `1` (3) | `7, 3, 7, 1` | `1` |
| 2 | `7, 3, 7` | `3` (1) | `7, 7, 1, 3` | `1, 3` |
| 3 | `7, 7` | `7` (0) | `7, 1, 3, 7` | `1, 3, 7` |
| 4 | `7` | `7` (0) | `1, 3, 7, 7` | `1, 3, 7, 7` |

لو دخلت `7, 3, 7, 1` هتاخد `1 3 7 7`. لما تبدأ المقارنة بالقيمة الفعلية اللي عند الـ front، الحل هيشتغل حتى مع `INT_MAX`، أكبر قيمة من النوع `int`. استخدام `<` بيخلّيك تحتفظ بأول ظهور للقيمة لو فيه قيمتين متساويتين.

> [!warning] دوّر في الجزء اللي لسه مترتّبش بس
> الجولة التانية لازم تتجاهل الـ `1` اللي عند الـ rear. لو دوّرت في كل الأماكن في كل جولة، هتفضل تختار أصغر قيمة في الـ queue كلها حتى بعد ما اتحطّت في مكانها.

### احسب طول أقصر طريق في grid

> «احسب أقل عدد حركات من الركن اللي فوق على الشمال للركن اللي تحت على اليمين في grid مستطيلة. كل حركة بتنقلك خانة واحدة فوق أو تحت أو شمال أو يمين. الخانات اللي فيها `0` مفتوحة والباقي حيطان. رجّع `-1` لو مفيش طريق.»

استخدم **breadth-first search (BFS)**. دخّل خانة البداية في الـ queue بمسافة 0. كل خانة على مسافة `d` بتضيف الخانات المفتوحة اللي جنبها ولسه ما شفناهاش على مسافة `d + 1`. عشان الـ queue بتطلّع الخانات اللي على مسافة `d` قبل جيرانها الجداد، فأول مسافة بتسجّلها لأي خانة بتبقى الأقصر. تمرين المتاهة اللي بيستخدم stack في [[Lecture 4 - Problem Solving]] بيمشي في طريق لحد ما يضطر يرجع لورا. هنا الـ queue بتستكشف كل الخانات اللي على نفس المسافة قبل ما تروح لأبعد منها.

```cpp
#include <climits>
#include <iostream>
#include <queue>
#include <stdexcept>
#include <vector>

struct Cell {
    int row;
    int col;
};

int shortestPath(const std::vector<std::vector<int>> &grid)
{
    if (grid.empty())
        return -1;
    for (const std::vector<int> &row : grid) {
        if (row.size() != grid.front().size())
            throw std::invalid_argument("Grid must be rectangular");
    }
    if (grid.front().empty())
        return -1;
    if (grid.size() > INT_MAX / grid.front().size())  // keep total cell count within int
        throw std::invalid_argument("Grid has too many cells for int distances");
    if (grid.front().front() != 0 || grid.back().back() != 0)
        return -1;

    int rows = static_cast<int>(grid.size());
    int cols = static_cast<int>(grid.front().size());
    std::vector<std::vector<int>> distance(rows, std::vector<int>(cols, -1));
    std::queue<Cell> pending;
    distance[0][0] = 0;
    pending.push({0, 0});

    const Cell directions[] = {{0, 1}, {1, 0}, {0, -1}, {-1, 0}};  // right, down, left, up
    while (!pending.empty()) {
        Cell current = pending.front();
        pending.pop();
        int moves = distance[current.row][current.col];
        if (current.row == rows - 1 && current.col == cols - 1)
            return moves;

        for (Cell direction : directions) {
            int r = current.row + direction.row;
            int c = current.col + direction.col;
            if (r < 0 || r >= rows || c < 0 || c >= cols)
                continue;
            if (grid[r][c] != 0 || distance[r][c] >= 0)
                continue;
            distance[r][c] = moves + 1;  // mark when enqueuing
            pending.push({r, c});
        }
    }
    return -1;
}

int main()
{
    const std::vector<std::vector<int>> grid = {
        {0, 0, 1, 0},
        {0, 0, 0, 0},
        {1, 1, 0, 0}
    };
    std::cout << shortestPath(grid) << '\n';
}
```

التتبّع بيستخدم إحداثيات `(row, col)` بتبدأ من صفر. بيجرّب الجيران بالترتيب ده، يمين، تحت، شمال، فوق.

| الخانة اللي خرجت | المسافة | الخانات اللي علّمنا عليها دلوقتي | الـ queue (من الـ front للـ rear) |
|---|---|---|---|
| | | `(0,0)` على مسافة 0 | `(0,0)` |
| `(0,0)` | 0 | `(0,1), (1,0)` على مسافة 1 | `(0,1), (1,0)` |
| `(0,1)` | 1 | `(1,1)` على مسافة 2 | `(1,0), (1,1)` |
| `(1,0)` | 1 | | `(1,1)` |
| `(1,1)` | 2 | `(1,2)` على مسافة 3 | `(1,2)` |
| `(1,2)` | 3 | `(1,3), (2,2)` على مسافة 4 | `(1,3), (2,2)` |
| `(1,3)` | 4 | `(2,3), (0,3)` على مسافة 5 | `(2,2), (2,3), (0,3)` |
| `(2,2)` | 4 | | `(2,3), (0,3)` |
| `(2,3)` | 5 | | `(0,3)` |

البرنامج بيطبع `5`. واحد من أقصر الطرق هو `(0,0) → (0,1) → (1,1) → (1,2) → (1,3) → (2,3)`. كل خانة بتدخل الـ queue مرة بالكتير وكل dequeue بيفحص أربع جيران بالكتير.

> [!tip] علّم على الخانة أول ما تدخلها الـ queue
> سجّل مسافتها قبل ما تضيفها للـ queue. في التتبّع، الخانة `(1,0)` تقدر توصل لـ `(1,1)` برضه، بس `(0,1)` كانت حطّتها في الـ queue خلاص.

> [!tip] إزاي تتتبّع الحلول دي بإيدك؟
> اكتب الـ queue من الـ front للـ rear وحدّد الـ top بتاع كل stack. في الـ circular array ارسم الأماكن بأرقامها لوحدها وتابع `front` و`rear` و`count`. في الـ linked queue ارسم الاتنين pointers والوصلة اللي قيمتها `nullptr` في آخر node. جرّب queue فاضية، وواحدة فيها element واحد، وarray مليانة، وindex بيعدّي المكان `MaxSize - 1`. في الـ BFS اكتب كل مسافة جنب الخانة أول ما تدخلها الـ queue.

---

## ملخّص سريع

- **اقرا وشيل**: نفّذ `int x = q.front(); q.pop();` بعد ما تتأكّد إن فيه element في الـ queue.
- **لفّ**: السطر `q.push(q.front()); q.pop();` بينقل أول element للـ rear. احفظ عدد الخطوات قبل ما تبدأ الـ loop.
- **خلّي الـ index يلفّ**: السطر `rear = (rear + 1) % MaxSize;` بينقلك للمكان اللي بعده، وبيلفّ من آخر مكان ويرجع لـ 0. حرّك `front` بنفس الطريقة.
- **اختبر الفراغ والامتلاء**: لو `count == 0` تبقى الـ circular array فاضية. لو `count == MaxSize` تبقى مليانة.
- **صفّر الـ rear**: نفّذ `if (front == nullptr) rear = nullptr;` بعد ما تشيل آخر node في الـ linked queue.
- **شيل القيم اللي وقتها عدّى**: السطر `while (!calls.empty() && calls.front() < earliest) calls.pop();` بيشيل القيم الأقدم من بداية الفترة الزمنية اللي بتحسب الطرفين معاها.
- **علّم قبل الإضافة**: السطر `distance[r][c] = moves + 1; pending.push({r, c});` بيسجّل إننا شفنا الخانة قبل ما أي جار تاني يضيفها تاني.

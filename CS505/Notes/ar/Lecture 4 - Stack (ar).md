---
tags: [cs505, cpp, stack, lifo, linked-stack, postfix, backtracking]
course: "CS505"
lecture: 4
date: 2026-12-10
source: "Lecture 4 Stack.pdf"
source_hash: 617015f548e1
---
# المحاضرة 4: الـ Stack

> [!summary] الفكرة في سطر واحد
> الـ stack دي list كل إضافة (**push**) وكل إزالة (**pop**) فيها بتحصل عند نفس الطرف، اللي هو الـ **top**، فآخر element يدخل هو أول واحد يطلع (**LIFO**). في الـ array stack بنمثّل الـ top بـ index بيطلع وينزل، وفي الـ linked stack بيبقى هو أول node في الـ linked list. بالقاعدة دي لوحدها نقدر نراجع الأقواس، ونكوّن تعبيرات بالـ postfix ونحسب قيمتها، ونحوّل الأعداد من أساس للتاني، ونستخدم الـ backtracking عشان نلاقي طريقنا في متاهة.

اللي قبلها: [[Lecture 3 - Linked List]] · اللي بعدها: [[Lecture 5 - Queue]] · حل المسائل: [[Lecture 4 - Problem Solving]]

> [!info] المحتوى ده جاي منين
> الأقسام ماشية ورا الـ slides، وحل أسئلة الـ practice sheet من 16 لـ 20 في [[Lecture 4 - Problem Solving]]. كمّلنا الكود الناقص للـ methods في `Stackt` و`StackL`، وضفنا `std::stack` (القسم 6)، وشرحنا الـ algorithms اللي الـ slides سايباها للمذاكرة لوحدك (القسمين 9 و10). هتلاقي كل إضافة متوضّحة في مكانها، وكمان صلّحنا الـ bugs واختلافات الأسامي في الـ slides ونبّهنا عليها في مكانها.

---

## 1. يعني إيه stack؟

الـ stack دي container بسيط، عبارة عن list خطّية من الـ elements مبتقدرش تتعامل معاها غير من طرف واحد. الطرف ده اسمه الـ **top**. لما تضيف element من فوق بتعمل **push**، ولما تشيل الـ element اللي فوق بتعمل **pop**. عمرك ما بتمد إيدك في النص.

عشان العمليتين بيحصلوا عند نفس الطرف، الـ element اللي بتشيله دايمًا هو آخر واحد ضفته. الترتيب ده اسمه **last in, first out (LIFO)**، يعني آخر واحد يدخل هو أول واحد يطلع. تخيّل شوية أطباق فوق بعض. بتحط الطبق النضيف فوقهم، ولما تحتاج طبق بتاخده من نفس المكان.

```mermaid
flowchart TB
    T["30  ← top"] --- B["20"] --- C["10  (pushed first)"]
```

كل push بيطلّع الـ top لفوق بمقدار element واحد، وكل pop بينزّله واحد. لو عملت push لـ `40` على stack فيها `30, 20` واللي فوق هو `30`، هتلاقي `40` بقت فوق (الترتيب `40, 30, 20`). لو عملت pop هتشيل `40` تاني، وهيفضل `30, 20`.

ده المثال المحلول في الـ slides. ابدأ بـ stack فاضية من الأعداد الصحيحة ونفّذ `push(4)`، وبعدها `push(9)`، وبعدها `pop()`، وبعدها `push(2)`، وبعدها `push(7)`، وبعدها `pop()`.

| الخطوة | العملية | القيمة اللي طلعت | الـ stack من تحت لفوق |
|---|---|---|---|
| 1 | `push(4)` | | `4` |
| 2 | `push(9)` | | `4, 9` |
| 3 | `pop()` | `9` | `4` |
| 4 | `push(2)` | | `4, 2` |
| 5 | `push(7)` | | `4, 2, 7` |
| 6 | `pop()` | `7` | `4, 2` |

أول pop بيرجّع `9` والتاني بيرجّع `7`، وفي الآخر بيبقى في الـ stack قيمة `2` فوق `4`.

> [!warning] وضّح أنهي طرف هو الـ top
> الـ slides بتكتب الـ top في الأول (يعني `[9,4]` معناها إن 9 فوق)، والـ practice sheet بيكتبه في الآخر (يعني `[4, 9]` معناها إن 9 فوق). هنا بنكتب الـ stack من تحت لفوق زي الـ sheet، ما عدا الـ linked lists في القسم 5، بنكتب الـ head اللي هو الـ top في الأول. كل جدول موضّح أنهي طرف هو الـ top. وانت بتحل سؤال تتبّع، علّم على الـ top عشان اللي بيقرا ميفهمش ترتيبك بالعكس.

> [!question]- تتبّع بنفسك. ابدأ بـ stack فاضية ونفّذ `push(5)`، وبعدها `push(8)`، وبعدها `pop()`، وبعدها `push(1)`، وبعدها `pop()`، وبعدها `push(6)`. كل pop رجّع إيه، وإيه اللي فاضل في الـ stack؟
> أول pop بيرجّع `8` والتاني بيرجّع `1`. في الآخر الـ stack من تحت لفوق فيها `5, 6`، يعني `6` فوق.

---

## 2. بنستخدم الـ stacks في إيه؟

استخدم stack لما تكون محتاج تبدأ بآخر حاجة لسه مخلصتش. دي الاستخدامات اللي في الـ slides.

| الاستخدام | بنضيف إيه؟ | الـ pop معناه إيه؟ |
|---|---|---|
| الـ run-time stack لاستدعاءات الـ functions | لكل استدعاء record فيه الـ parameters والـ local variables والمكان اللي هيرجعله | الـ function بترجع، فاللي ناداها بيكمّل |
| سجل الصفحات في الـ browser | كل صفحة بتسيبها | زرار Back بيرجّعك لآخر صفحة |
| الـ Undo في محرر النصوص | كل تعديل بتعمله | الـ Undo بيلغي آخر تعديل |
| الاستغناء عن الـ recursion | الشغل اللي كان الاستدعاء المتكرر هيحفظه على الـ run-time stack | بتكمّل آخر جزء من الشغل كان مستني |
| التحويل من infix لـ postfix | الـ operators وقوس الفتح `(` اللي مستنيين دورهم في الـ output | بنكتب operator في الـ output (القسم 9) |
| حساب قيمة تعبير بالـ postfix | الـ operands والنتايج اللي في النص | الـ operator بياخد الاتنين operands بتوعه (القسم 8) |
| عكس ترتيب سلسلة | كل element بالترتيب | الـ elements بتطلع بالعكس (القسم 10) |
| التأكد إن الأقواس متوازنة | كل قوس فتح | قوس القفل بيقابل قوس الفتح اللي المفروض يطابقه (القسم 7) |

الـ run-time stack دي بتستخدمها فعلًا في كل برنامج. لما `main` تنادي `f` و`f` تنادي `g`، البرنامج بيضيف record لـ `f` وبعده واحد لـ `g`. لازم `g` تخلص قبل ما `f` تقدر تكمّل، وده ترتيب LIFO. وده كمان سبب إن الـ recursion اللي مبيخلصش غالبًا بينتهي بـ «stack overflow». حجم الـ run-time stack محدود، وكل استدعاء متكرر لسه شغّال بيحتفظ بالـ record بتاعه عليها. لو الاستدعاءات مبتِرجعش، هتفضل تضيف records لحد ما المساحة تخلص. (ساعات الـ compiler يقدر يحوّل الاستدعاء المتكرر لـ loop، وساعتها مش بيتضاف records جديدة.)

---

## 3. الـ Stack ADT

الـ **abstract data type (ADT)** اللي شفناه في [[Lecture 2 - Elementary Data Structures]] بيحدد العمليات اللي الـ data structure بتوفّرها من غير ما يحدد بتخزّن البيانات إزاي. هننفّذ نفس الـ stack ADT مرتين، مرة بـ array ومرة بـ linked list.

| العملية | بتعمل إيه؟ |
|---|---|
| الإنشاء | بتعمل stack فاضية |
| `stackIsEmpty() → bool` | بترجّع `true` لو مفيش elements في الـ stack |
| `stackIsFull() → bool` | بترجّع `true` لو مفيش مكان لأي element زيادة |
| `push(el)` | بتضيف `el` فوق |
| `pop(el)` | بتنسخ الـ element اللي فوق في `el` وبتشيله |
| `stackTop(el)` | بتنسخ الـ element اللي فوق في `el` من غير ما تشيله |

الـ `pop` والـ `stackTop` بيرجّعوا الـ element عن طريق reference parameter. اللي بينادي الـ function بيبعت variable، وهي بتكتب فيه الـ element اللي فوق.

```cpp
int x;
s.pop(x);       // x now holds the old top, and the stack is one element shorter
s.stackTop(x);  // x now holds the new top; the stack is unchanged
```

لو الـ stack فاضية، مفيش حاجة فوق تقراها أو تشيلها، ولو مليانة مفيش مكان تضيف فيه. هنا في الحالتين كل class من الاتنين **بيرمي exception**. لو فاضية بيرمي `std::underflow_error`، ولو مليانة بيرمي `std::overflow_error`، والاتنين من `<stdexcept>`. الـ `throw` بيوقّف الـ function فورًا وبيبلّغ اللي ناداها بالخطأ، ويقدر يتعامل معاه بـ `try` و`catch`. لو محدش مسكه، البرنامج بينتهي برسالة الخطأ بدل ما يقرا أو يكتب في memory برّه الـ stack. (بنستخدم نفس الطريقة في [[Lecture 5 - Queue]].) لو عادي في برنامجك إن الـ stack تبقى فاضية، نادي `stackIsEmpty()` الأول.

> [!note] نسخة `pop` في الـ practice sheet
> في الـ sheet هتلاقي `bool pop(int& out)` و`bool peek(int& out)`. لو الـ stack فاضية بيرجّعوا `false` وبيسيبوا `out` زي ما هو بدل ما يرموا exception. الـ `peek` اسم تاني شائع لـ `stackTop`. الطريقتين بيحمُوك لو الـ stack فاضية، فامشي على الـ signature اللي في السؤال.

---

## 4. الـ Array stack باستخدام `Stackt`

في أول طريقة بنخزّن الـ elements في **dynamic array** زي اللي في [[Lecture 2 - Elementary Data Structures]]. الـ constructor بياخد السعة اللي اسمها `MaxSize`، وقيمتها الافتراضية 128. والـ class عبارة عن template عشان نفس الكود ينفع مع stack من نوع `int` أو `char` أو `string`.

بنملا الـ array من الخانة رقم 0 وطالع، فالـ top بيبقى ناحية الأرقام الكبيرة. لو خلّيناه عند الخانة رقم 0، هنحتاج نزحزح كل element خانة مع كل push وكل pop، وده بياخد `O(n)` (شوف مقارنة التكلفة في [[Lecture 3 - Linked List]]). في الطرف التاني، كل push أو pop بيتعامل مع خانة واحدة. عندنا عدد صحيح اسمه `top` بيخزّن الـ index بتاع الـ element اللي فوق، فبالتالي:

- الـ stack بتبقى فاضية لما `top == -1` (لسه مفيش أي element).
- الـ element اللي فوق هو `stack[top]`.
- الـ stack بتبقى مليانة لما `top == MaxSize - 1` (آخر خانة مستخدمة).

```mermaid
flowchart LR
    subgraph arr["stack (MaxSize = 5)"]
        direction LR
        a0["[0] 10"] --- a1["[1] 20"] --- a2["[2] 30"] --- a3["[3] unused"] --- a4["[4] unused"]
    end
    top["top = 2"] --> a2
```

### الـ declaration

ده الـ header بتاع الـ slides بنفس الأسامي اللي فيه. الـ `push` بتاخد الـ element الجديد بالـ value، والـ `pop` والـ `stackTop` بياخدوا reference للـ variable اللي هيستقبل الـ element اللي فوق. وجود `const` بعد `stackTop` و`stackIsEmpty` و`stackIsFull` معناه إنهم مش هيغيّروا الـ stack.

```cpp
// File: Stackt.h
// Stack template class definition: dynamic array implementation
#ifndef STACKT_H
#define STACKT_H

template <class Type>
class Stackt
{
public:
    explicit Stackt(int nelements = 128);       // constructor
    Stackt(const Stackt<Type> &);               // copy constructor
    Stackt<Type> & operator=(const Stackt<Type> &);  // ours: copy assignment
    ~Stackt();                                  // destructor

    void push(Type);                            // push
    void pop(Type &);                           // pop
    void stackTop(Type &) const;                // retrieve top
    bool stackIsEmpty() const;                  // test for empty stack
    bool stackIsFull() const;                   // test for full stack

private:
    Type *stack;                                // pointer to dynamic array
    int top, MaxSize;
};

#include "Stackt.cpp"                           // the member definitions (below)
#endif // STACKT_H
```

زي ما شفنا في [[Lecture 3 - Linked List]]، الـ header بيعمل include لملف الـ `.cpp` عشان الـ compiler محتاج كود الـ template كله في كل مكان بيتستخدم فيه. الـ `explicit` بيمنع إن عدد عادي من نوع `int` يتحوّل لـ stack من غير ما تاخد بالك (مثلًا `Stackt<int> s = 5;` مش هيعمل compile).

### الـ member functions

الـ slides كاتبة الـ constructor و`push` و`stackIsEmpty` و`stackIsFull`، والباقي إحنا اللي كمّلناه. كل function بنعرّفها برّه الـ class بتبدأ بـ `template <class Type>` وبنكتب اسم الـ class بالشكل ده `Stackt<Type>::`.

```cpp
// File: Stackt.cpp
#include <stdexcept>
#include <utility>

// Constructor: allocate the array and start empty
template <class Type>
Stackt<Type>::Stackt(int nelements) : MaxSize(nelements)
{
    if (MaxSize <= 0)
        throw std::invalid_argument("Stack capacity must be positive");
    stack = new Type[MaxSize];
    top = -1;
}

// Copy constructor: a new array with the same elements
template <class Type>
Stackt<Type>::Stackt(const Stackt<Type> & other) : Stackt(other.MaxSize)
{
    for (int i = 0; i <= other.top; i++)
        stack[i] = other.stack[i];
    top = other.top;
}

// Copy assignment (ours): copy, then swap the copy's contents in
template <class Type>
Stackt<Type> & Stackt<Type>::operator=(const Stackt<Type> & other)
{
    Stackt<Type> copy(other);
    std::swap(stack, copy.stack);
    std::swap(top, copy.top);
    std::swap(MaxSize, copy.MaxSize);
    return *this;           // copy's destructor frees the old array
}

// Destructor
template <class Type>
Stackt<Type>::~Stackt()
{
    delete [] stack;
}

template <class Type>
void Stackt<Type>::push(Type v)
{
    if (stackIsFull())
        throw std::overflow_error("Stack is full");
    stack[top + 1] = v;     // store in the first free slot
    top = top + 1;          // only now does the new element count
}

template <class Type>
void Stackt<Type>::pop(Type & v)
{
    stackTop(v);            // copy the top out (throws if empty)
    top = top - 1;          // the slot is now free
}

template <class Type>
void Stackt<Type>::stackTop(Type & v) const
{
    if (stackIsEmpty())
        throw std::underflow_error("Stack is empty");
    v = stack[top];
}

template <class Type>
bool Stackt<Type>::stackIsEmpty() const
{
    return top == -1;
}

template <class Type>
bool Stackt<Type>::stackIsFull() const
{
    return top == MaxSize - 1;
}
```

خد بالك من كام حاجة في الـ functions دي:

- **الـ `push` بتخزّن الأول وبعد كده بتحرّك `top`.** الـ `top` بيشاور على الـ element اللي فوق دلوقتي، مش على الخانة الفاضية، فالـ element الجديد بيروح في `stack[top + 1]`. التخزين قبل ما تحرّك `top` أأمن. لو نسخ `v` في الخانة رمى exception (مثلًا لو فيه `string` مش لاقي memory)، هيكون `top` لسه متغيّرش والـ stack زي ما هي بالظبط. الـ slides بتحرّك `top` الأول وبعدين بتخزّن، وده بيدي نفس النتيجة مع `int`، بس لو التخزين رمى exception، هيبقى `top` حسب خانة مفيهاش الـ element الجديد.
- **الـ `pop` مبتِمسحش حاجة.** هي بس بتنزّل `top`. القيمة القديمة بتفضل في الـ array لحد ما `push` بعدها تكتب فوقها، بس مبقتش جزء من الـ stack عشان الخانات اللي بتتحسب هي من `0` لحد `top` بس.
- **الـ copy constructor بينسخ الـ elements نفسها مش الـ pointer.** النسخ التلقائي اللي الـ compiler بيعمله هينسخ العنوان اللي في `stack`، فكده اتنين objects هيشتركوا في array واحدة. أول destructor هيحرّرها، والتاني هيحرّر نفس الـ array تاني. عشان كده أي class بيملك memory على الـ heap محتاج يعرّف بنفسه الـ copy constructor والـ destructor والـ copy assignment. هنا `: Stackt(other.MaxSize)` ده delegating constructor، يعني الأول بيشغّل الـ constructor اللي بيحجز الـ memory بنفس السعة، فبيبقى للنسخة array لوحدها، وبعد كده الكود اللي جوّاه بينسخ فيها `stack[0..top]`.
- **الـ copy assignment بيعمل نسخة وبعدين بيبدّلها بالقديمة.** السطر `s = t;` بيعمل الأول `copy`، وهي نسخة كاملة من `t`. الـ `std::swap` من `<utility>` بتبدّل قيم اتنين variables، فبعد التلات تبديلات، `s` بيبقى شايل الـ array الجديدة وقيم `top` و`MaxSize` الجديدة، و`copy` بتبقى شايلة القيم القديمة بتاعة `s`. لما `copy` تخرج برّه الـ scope في آخر الـ function، الـ destructor بتاعها بيحرّر الـ array القديمة. السطر `return *this;` بيرجّع reference للـ object اللي اتعمله assign، فعشان كده `a = b = c;` بتشتغل. وبما إن النسخة بتكمل قبل ما `s` يتغيّر، سواء عملت `s = s;` أو حصل exception أثناء النسخ، `s` بيفضل سليم.

دي العمليات على `Stackt<int> s(3);` اللي سعتها 3. الشرطة معناها إن الخانة دي لسه متكتبش فيها خالص.

| العملية | `top` | `stack[0..2]` | النتيجة |
|---|---|---|---|
| الإنشاء | `-1` | `-, -, -` | فاضية |
| `push(10)` | 0 | `10, -, -` | |
| `push(20)` | 1 | `10, 20, -` | |
| `push(30)` | 2 | `10, 20, 30` | دلوقتي مليانة |
| `push(40)` | 2 | `10, 20, 30` | بترمي `overflow_error` |
| `pop(x)` | 1 | `10, 20, 30` | `x = 30`، والخانة رقم 2 فاضية للاستخدام |
| `stackTop(x)` | 1 | `10, 20, 30` | `x = 20` |

ده مثال الاستخدام بتاع الـ slides، بس نادينا `pop` زي ما هي متعرّفة. تكلفة الـ pop والـ push هي **`O(1)`**، عشان كل عملية بتقرا أو بتكتب خانة واحدة وبتحرّك `top` خطوة واحدة.

```cpp
#include <iostream>
#include <string>
#include "Stackt.h"
using namespace std;

int main()
{
    Stackt<int> integer_stack;          // capacity 128
    Stackt<string> string_stack(3);     // capacity 3
    integer_stack.push(2);
    integer_stack.push(54);
    integer_stack.push(255);
    string_stack.push("Welcome");
    string_stack.push("to");
    string_stack.push("CS505");

    int x;
    integer_stack.pop(x);
    cout << x << " is removed from stack" << endl;   // 255 is removed from stack
}
```

> [!danger] الـ `push` بتاعة الـ slides بتكتب بعد نهاية الـ array
> النسخة اللي في الـ slides بتطبع رسالة وبعد كده بتكمّل:
> ```cpp
> if (isFull()) {
>     cout << "Stack is full\n";
> }
> top = top + 1;
> st[top] = k;
> ```
> لو الـ stack مليانة، `top` هيوصل لـ `MaxSize` والقيمة هتتكتب بعد آخر خانة في الـ array بخانة، وده undefined behavior (ممكن يبوّظ بيانات تانية أو يوقّع البرنامج). لو الاختبار لقى الـ stack مليانة لازم يوقّف الـ function. اعمل `return` بعد الرسالة، أو ارمي exception زي ما عملنا فوق.

> [!question]- تتبّع بنفسك. بعد `Stackt<int> s(4);` نفّذت `push(1)`، وبعدها `push(2)`، وبعدها `push(3)`، وبعدها `pop(x)`، وبعدها `push(9)`. إيه قيم `top` و`x` و`stack[2]`؟
> قيمة `top` بتمشي من 0 لـ 1 لـ 2، وبعد الـ pop بترجع لـ 1، وبعدين بتطلع لـ 2 تاني. الـ pop بيخلّي `x = 3` بس بيسيب `3` في `stack[2]`، والـ push اللي بعده بيكتب فوق الخانة دي. ففي الآخر `top = 2`، و`x = 3`، و`stack[2] = 9`.

---

## 5. الـ Linked stack باستخدام `StackL`

الـ array stack ليها سعة ثابتة. بتختار `MaxSize` من الأول، فيا إمّا خانات بتفضل من غير استخدام يا إمّا الـ stack بتتملي. الـ **linked stack** بتخزّن كل element في node لوحده (زي ما شفنا في [[Lecture 3 - Linked List]])، فبتكبر وبتصغر بمقدار node واحد كل مرة. تمن ده إن كل element معاه pointer زيادة اسمه `next`، فبتستخدم memory أكتر لكل element مقارنة بالـ array.

الـ top بتاع الـ stack هو الـ **head** بتاع الـ list، يعني الـ pointer اللي اسمه `top`. شفنا السبب في المحاضرة 3. الإضافة والحذف عند الـ head بياخدوا `O(1)`، عشان كل عملية بتتعامل مع عدد ثابت من الـ pointers (الـ push بيكتب في `next` بتاع الـ node الجديد وبيحدّث `top`، والـ pop بيقرا `next` بتاع الـ top القديم وبيحدّث `top`). لو الـ top كان آخر node، كل pop كان هيحتاج يمشي على الـ list كلها عشان يلاقي الـ node اللي قبله، ودي تكلفتها `O(n)` في الـ singly linked list.

```mermaid
flowchart LR
    T[top] --> A["2"] --> B["3"] --> N[nullptr]
```

### الإضافة بالـ push

عشان تضيف `1` على stack فيها `2, 3` (الـ top الأول)، اعمل node جديد اسمه `pnew`، وخلّيه يشاور على الـ node اللي فوق دلوقتي، وبعد كده حرّك `top` عليه:

```cpp
pnew->next = top;   // the new node links to the old top
top = pnew;         // the new node becomes the top
```

```mermaid
flowchart LR
    T[top] --> P["1 (pnew)"] --> A["2"] --> B["3"] --> N[nullptr]
```

لحد ما السطر `top = pnew;` يتنفّذ، `top` لسه بيشاور على الـ node اللي قيمته `2`. الترتيب بيفرق، عشان لو نفّذت `top = pnew;` الأول هيضيع عنوان الـ node اللي قيمته `2`.

في C++ تقدر تعمل الـ push كله في سطر واحد، `top = new node{v, top};`. الطرف اليمين بيتحسب الأول، فبيعمل الـ node وفيه `e = v`، وبيخلّي `next` يساوي قيمة `top` الحالية، وبعد كده بس العنوان الجديد بيتخزّن في `top`. لو `new` فشل، بيرمي exception قبل ما `top` يتغيّر، فالـ stack بتفضل زي ما كانت.

### الإزالة بالـ pop

عشان تعمل pop، احفظ الـ element اللي فوق، واحتفظ بـ pointer للـ node اللي كان فوق، وحرّك `top`، وبعد كده امسح الـ node القديم:

```cpp
v = top->e;         // save the top element
cursor = top;       // remember the node to free
top = top->next;    // the next node becomes the top
delete cursor;      // free the old top
```

| الخطوة | `v` | `cursor` | `top` | الـ list والـ top في الأول |
|---|---|---|---|---|
| البداية | | | الـ node اللي قيمته `2` | `2 → 3` |
| `v = top->e;` | `2` | | الـ node اللي قيمته `2` | `2 → 3` |
| `cursor = top;` | `2` | الـ node اللي قيمته `2` | الـ node اللي قيمته `2` | `2 → 3` |
| `top = top->next;` | `2` | الـ node اللي قيمته `2` | الـ node اللي قيمته `3` | `3` |
| `delete cursor;` | `2` | الـ node اتحرّر | الـ node اللي قيمته `3` | `3` |

عند آخر node بتبقى قيمة `top->next` هي `nullptr`، فـ `top` بيبقى `nullptr` والـ stack بترجع فاضية. لو الـ stack فاضية، `top->e` هيتتبّع null pointer، فعشان كده لازم `pop` تختبر `stackIsEmpty()` الأول.

> [!danger] لو مسحت قبل ما تتحرّك
> الكود `delete top; top = top->next;` بيقرا `next` من node لسه متحرّر، وده undefined behavior. أما `top = top->next; delete top;` فمبيحرّرش الـ top القديم خالص، فبيحصل memory leak. لو فيه node تاني، بيتمسح و`top` لسه بيشاور عليه (فبيبقى dangling pointer). لو الـ stack فيها node واحد، `top` بيبقى `nullptr` و`delete nullptr` مبيعملش حاجة، بس برضه الـ node القديم بيعمل leak. احتفظ بالـ node القديم في `cursor`، وحرّك `top`، وبعد كده نفّذ `delete cursor`.

### الـ class

الـ header في الـ slides مفيهوش `stackIsFull`، عشان الـ linked stack ملهاش سعة ثابتة. الـ push لسه ممكن يفشل لو البرنامج خلّص الـ memory المتاحة على الـ heap (وساعتها `new` بيرمي `std::bad_alloc`، وده الـ exception بتاع نفاد الـ memory في الـ standard library)، أو لو نسخ القيمة اللي نوعها `Type` رمى exception. الـ class اللي اسمه `node` موجود في الجزء الـ private، فالكود اللي برّه `StackL` ميقدرش يعمل nodes أو يغيّر الروابط بينها.

```cpp
// File: StackL.h
// Linked list stack class definition
#ifndef STACKL_H
#define STACKL_H

template <class Type>
class StackL
{
public:
    StackL();                                   // constructor
    ~StackL();                                  // destructor
    StackL(const StackL &) = delete;            // ours: no copying
    StackL & operator=(const StackL &) = delete;    // ours: no assignment

    void push(Type);                            // push
    void pop(Type &);                           // pop
    void stackTop(Type &) const;                // retrieve top
    bool stackIsEmpty() const;                  // test for empty stack

private:
    class node                                  // hidden from the user
    {
    public:
        Type e;                                 // stack element
        node *next;                             // pointer to next node
    };

    typedef node * NodePointer;
    NodePointer top;                            // pointer to top
};

#include "StackL.cpp"                           // the member definitions (below)
#endif // STACKL_H
```

الـ slides مفيهاش declaration لـ copy constructor في `StackL`. من غيره، النسخ التلقائي اللي الـ compiler بيعمله هينسخ بس العنوان اللي في `top`، فكده اتنين stacks هيشتركوا في نفس الـ nodes والـ destructors الاتنين هيمسحوهم. السطرين اللي فيهم `= delete` بيخلّوا `StackL<int> b = a;` و`b = a;` يطلّعوا أخطاء وقت الـ compile بدل ما ده يحصل.

الكود اللي جوّه كل الـ member functions إحنا اللي كتبناه:

```cpp
// File: StackL.cpp
#include <stdexcept>

template <class Type>
StackL<Type>::StackL()
{
    top = nullptr;              // empty
}

template <class Type>
StackL<Type>::~StackL()
{
    while (top != nullptr) {    // free every node
        NodePointer cursor = top;
        top = top->next;
        delete cursor;
    }
}

template <class Type>
void StackL<Type>::push(Type v)
{
    top = new node{v, top};     // e = v, next = old top
}

template <class Type>
void StackL<Type>::pop(Type & v)
{
    stackTop(v);                // copy the top out (throws if empty)
    NodePointer cursor = top;
    top = top->next;
    delete cursor;
}

template <class Type>
void StackL<Type>::stackTop(Type & v) const
{
    if (stackIsEmpty())
        throw std::underflow_error("Stack is empty");
    v = top->e;
}

template <class Type>
bool StackL<Type>::stackIsEmpty() const
{
    return top == nullptr;
}
```

تكلفة `push` و`pop` و`stackTop` كلها **`O(1)`**، عشان ولا واحدة فيهم بتمشي على الـ list. الـ destructor بس هو اللي بيزور كل node. وزي حساب `O(1)` في الـ array stack، إحنا بنعدّ الخطوات بتاعة الـ stack نفسها وبنفترض إن نسخ element واحد بياخد وقت ثابت (وده صح مع `int` بس مش مع `string` طويل جدًا).

> [!question]- تتبّع بنفسك. عندك `StackL<int>` فيها `5` فوق وتحتها `8`. ناديت `push(3)`، وبعدها `pop(x)`، وبعدها `pop(x)`. إيه قيمة `x`، و`top` بيشاور على إيه في الآخر؟
> الـ `push(3)` بتعمل node قيمته `3`، والـ `next` بتاعه بيشاور على الـ node اللي قيمته `5`، و`top` بيشاور على الجديد. أول pop بيخلّي `x = 3` وبيرجّع `top` للـ node اللي قيمته `5`. التاني بيخلّي `x = 5` وبيحرّك `top` للـ node اللي قيمته `8`. يبقى `x = 5` و`top` بيشاور على الـ node اللي قيمته `8`، وده الوحيد اللي فاضل.

### نستخدم array ولا linked list؟

| | الـ array stack باستخدام `Stackt` | الـ linked stack باستخدام `StackL` |
|---|---|---|
| التخزين | block واحد فيه `MaxSize` من الخانات بنحجزه من الأول | لكل element فيه node بنحجزه مع كل push |
| الـ memory لكل element | الـ element بس | الـ element ومعاه pointer اسمه `next` |
| الحد الأقصى للحجم | بتتملي لما عدد الـ elements يوصل لـ `MaxSize` | مفيش سعة ثابتة (الـ push بيفشل بس لو الحجز أو نسخ الـ element رمى exception) |
| `push` و`pop` و`stackTop` (لو تكلفة نسخ الـ element ثابتة) | `O(1)` | `O(1)` |
| اختبار إن الـ stack فاضية | `top == -1` | `top == nullptr` |

---

## 6. الـ `std::stack` في الـ standard library

في التطبيقات اللي جاية هنستخدم `std::stack` من `<stack>`، ودي الـ stack اللي بتوفّرها الـ standard library بتاعة C++، عشان كل برنامج يبقى كامل لوحده. هي class template زي `Stackt` و`StackL`، بس أسامي الـ members بتاعتها مختلفة والـ `pop` بتاعتها مبترجّعش حاجة:

| الـ ADT بتاع الكورس | `std::stack<T> s` |
|---|---|
| `push(el)` | `s.push(el)` |
| `stackTop(el)` | `el = s.top()` (بترجّع الـ element اللي فوق) |
| `pop(el)` | `el = s.top(); s.pop();` (الـ `pop` بتشيل بس) |
| `stackIsEmpty()` | `s.empty()` |
| (مفيش) | `s.size()` بترجّع عدد الـ elements |
| `stackIsFull()` | (مفيش، بتكبر حسب الحاجة) |

```cpp
#include <iostream>
#include <stack>
using namespace std;

int main()
{
    stack<int> s;
    s.push(4);
    s.push(9);
    int x = s.top();    // read the top: 9
    s.pop();            // then remove it
    cout << x << " " << s.top() << " " << s.size() << endl;   // 9 4 1
}
```

> [!warning] استخدام `top()` و`pop()` على `std::stack` فاضية
> بعكس الـ classes اللي فوق، الـ `std::stack` مبتشيّكش بنفسها. لو ناديت `s.top()` أو `s.pop()` والـ stack فاضية، ده undefined behavior، والبرنامج ممكن يقع أو يكمّل بقيم ملهاش معنى. اختبر `s.empty()` (أو `s.size()`) قبل كل `top()` و`pop()` فيه احتمال إن الـ stack وقتها تبقى فاضية.

---

## 7. التأكد إن الأقواس متوازنة

عشان البرنامج أو المعادلة يتكتبوا صح، لازم كل قوس فتح من النوع `(` أو `[` أو `{` يتقفل بالقوس اللي بيطابقه، يعني `)` أو `]` أو `}` بالترتيب، ولازم الأقواس تتداخل صح. مثلًا `([])` صح، إنما `([)]` غلط. مش كفاية تعدّ كل نوع، عشان `([)]` فيها واحد من كل رمز وبرضه غلط. المهم إن كل قوس قفل يطابق **آخر قوس فتح لسه متقفلش**، و«آخر واحد» ده بالظبط اللي بتلاقيه فوق الـ stack.

الـ algorithm بيقرا الحروف من الشمال لليمين:

1. لو الرمز قوس فتح (`(` أو `[` أو `{`)، اعمله push.
2. لو قوس قفل (`)` أو `]` أو `}`)، محتاج قوس فتح. لو الـ stack فاضية، النص مش متوازن. غير كده شيل اللي فوق، ولو مش قوس الفتح اللي بيطابقه، النص مش متوازن.
3. تجاهل أي حرف تاني.
4. في الآخر النص يبقى متوازن بس لو الـ stack فاضية. أي قوس فتح لسه فيها معناه إنه متقفلش.

الـ slides بتقرا الحروف من ملف وبتستخدم flag اسمه `balanced`. النسخة دي بتقرا `string` وبترجع أول ما تلاقي غلطة، وده بيدي نفس الإجابة. لو عايز تقرا من ملف، بدّل الـ loop بتاعة `for` بـ `while (file.get(ch))`.

```cpp
#include <iostream>
#include <stack>
#include <string>
using namespace std;

// The left symbol that a right symbol closes
char partner(char right)
{
    if (right == ')') return '(';
    if (right == ']') return '[';
    return '{';
}

bool enclosureBalance(const string & text)
{
    stack<char> s;
    for (char ch : text) {
        if (ch == '(' || ch == '[' || ch == '{') {
            s.push(ch);
        } else if (ch == ')' || ch == ']' || ch == '}') {
            if (s.empty()) return false;            // nothing left to close
            char left = s.top();
            s.pop();
            if (left != partner(ch)) return false;  // wrong kind of symbol
        }
    }
    return s.empty();                               // leftovers were never closed
}

int main()
{
    cout << boolalpha;
    cout << enclosureBalance("{[(a+b)*(c-d)]}") << endl;   // true
    cout << enclosureBalance("{[(a+b)*(c-d)]]") << endl;   // false
}
```

الـ slides بتختبر `{ [ ( a + b ) * ( c - d ) ] }`. الأقواس بس هي اللي بتغيّر الـ stack:

| الرمز | بنعمل إيه؟ | الـ stack من تحت لفوق |
|---|---|---|
| `{` | بنضيف | `{` |
| `[` | بنضيف | `{ [` |
| `(` | بنضيف | `{ [ (` |
| `)` | بنشيل `(`، وده مطابق | `{ [` |
| `(` | بنضيف | `{ [ (` |
| `)` | بنشيل `(`، وده مطابق | `{ [` |
| `]` | بنشيل `[`، وده مطابق | `{` |
| `}` | بنشيل `{`، وده مطابق | فاضية |
| النهاية | الـ stack فاضية | متوازن |

لو بدّلنا آخر `}` بقوس `]`، هنشيل في آخر خطوة `{`، وده مش مطابق لـ `]`، فالتعبير **مش متوازن** مع إن عدد أقواس القفل قد عدد أقواس الفتح.

فيه 3 حالات الفحص بيفشل فيها. قوس قفل بيقابل قوس فتح غلط (`( ]`)، أو قوس قفل بيلاقي الـ stack فاضية (`a)`)، أو أقواس فتح بتفضل في الآخر (`((a)`). كل رمز بيتعمله push وpop مرة واحدة بالكتير، فتكلفة فحص نص فيه عدد حروف `n` هي **`O(n)`**.

---

## 8. حساب قيمة تعبيرات الـ postfix

في العادي بنكتب الحسابات بطريقة الـ **infix**، يعني الـ operator بيبقى بين الاتنين operands بتوعه، زي `(A+B) * (C-(D+E))`. الـ infix محتاج قواعد للأولوية (الـ `*` قبل الـ `+`) وأقواس عشان نغيّر الترتيب ده، وده بيصعّب على البرنامج إنه يحسب القيمة وهو ماشي من الشمال لليمين مرة واحدة.

في الـ **postfix**، واللي اسمه كمان **Reverse Polish Notation (RPN)**، كل operator بييجي بعد الاتنين operands بتوعه على طول. يعني `A B +` معناها `A + B`، والتعبير اللي فوق بيتكتب كده:

```text
A B + C D E + - *
```

الـ postfix مش محتاج أقواس ولا قواعد للأولوية، عشان ترتيب الـ tokens نفسه بيقولك أنهي عملية بتحصل الأول. (لما الـ slides بتقول إن الـ regular expressions بتتكتب بالـ infix، قصدها التعبيرات الحسابية العادية، مش الـ regular expressions اللي بنستخدمها في البحث في النصوص.)

قاعدة الحساب إنك تمشي من الشمال لليمين. لما تقابل operator، طبّقه على الاتنين operands اللي قبله على طول وحط النتيجة مكان التلات tokens دول. نطبّق ده على التعبير اللي فوق ونسمّي النتايج `R1` و`R2` و`R3`:

| التعبير | اللي بيحصل |
|---|---|
| `A B + C D E + - *` | بنطبّق الـ `+` على `A` و`B` |
| `R1 C D E + - *` | عندنا `R1 = A + B`، وبنطبّق الـ `+` اللي بعده على `D` و`E` |
| `R1 C R2 - *` | عندنا `R2 = D + E`، وبنطبّق الـ `-` على `C` و`R2` |
| `R1 R3 *` | عندنا `R3 = C - R2`، وبنطبّق الـ `*` على `R1` و`R3` |
| `RESULT` | `RESULT = R1 * R3` |

«الاتنين operands اللي قبله على طول» هما دايمًا آخر قيمتين لسه مستخدمناهمش، فهنخزّنهم في stack:

1. اقرا الـ tokens من الشمال لليمين.
2. لو قابلت operand، اعمله push.
3. لو قابلت operator، شيل قيمتين (لو مفيش قيمتين يبقى التعبير غلط)، ونفّذ العملية عليهم، واعمل push للنتيجة.
4. في الآخر النتيجة هي القيمة الوحيدة اللي فاضلة في الـ stack. لو مفيش ولا قيمة أو فاضل أكتر من قيمة، التعبير غلط.

أول قيمة بتطلع هي الـ operand **اليمين** والتانية هي اللي على **الشمال**، عشان اليمين دخل آخر واحد.

البرنامج بيقرا التعبير بأداتين من الـ library. الـ `istringstream` من `<sstream>` بيقرا من string زي ما `cin` بيقرا من الكيبورد، فـ `in >> token` بياخد كل مرة token واحد مفصول بمسافات، وأي عدد من كذا خانة زي `"18"` بيفضل كامل. الـ `stoi(token, &pos)` بتحوّل الـ token اللي فيه رقم لـ `int` وبتخزّن في `pos` عدد الحروف اللي استخدمتها. كده لو جالها حاجة زي `"12junk"` (هنا `pos` بيقف عند 2)، البرنامج بيرفضها بدل ما يقراها على إنها `12`.

الـ `apply` بتحسب باستخدام `long long`، وده نوع أعداد صحيحة مداه أوسع، وبعد كده بتتأكد إن النتيجة تنفع تتخزّن في `int`. لو حسبت بـ `int` والنتيجة برّه مداه، زي `2147483647 1 +` أو `-2147483648 -1 /`، ده undefined behavior، فعشان كده `apply` بترمي `overflow_error` بدل ما ده يحصل. القسمة الصحيحة بتقرّب ناحية الصفر، فـ `-7 2 /` بتديك `-3`.

```cpp
#include <iostream>
#include <limits>
#include <sstream>
#include <stack>
#include <stdexcept>
#include <string>
using namespace std;

int apply(char op, int left, int right)
{
    static_assert(sizeof(long long) >= 2 * sizeof(int),
                  "long long must be wide enough for int products");
    long long a = left, b = right, result;  // wide enough for any 32-bit int result
    switch (op) {
        case '+': result = a + b; break;
        case '-': result = a - b; break;
        case '*': result = a * b; break;
        default:                            // '/'
            if (b == 0) throw invalid_argument("Division by zero");
            result = a / b;                 // integer division
    }
    if (result < numeric_limits<int>::min() || result > numeric_limits<int>::max())
        throw overflow_error("Result doesn't fit in an int");
    return static_cast<int>(result);
}

// Tokens are separated by spaces: "2 3 + 2 4 1 + - *"
int evalPostfix(const string & expr)
{
    stack<int> s;
    istringstream in(expr);
    string token;
    while (in >> token) {
        if (token == "+" || token == "-" || token == "*" || token == "/") {
            if (s.size() < 2) throw invalid_argument("Missing operand");
            int right = s.top(); s.pop();   // popped first: the right operand
            int left = s.top(); s.pop();
            s.push(apply(token[0], left, right));
        } else {
            size_t pos;
            int value = stoi(token, &pos);  // operand: convert "18" to 18
            if (pos != token.size()) throw invalid_argument("Bad token: " + token);
            s.push(value);
        }
    }
    if (s.size() != 1) throw invalid_argument("Expected exactly one result");
    return s.top();
}

int main()
{
    cout << evalPostfix("2 3 + 2 4 1 + - *") << endl;   // -15
}
```

المثال بالأرقام في الـ slides هو `(2+3) * (2-(4+1))`، وبيتكتب بالـ postfix كده `2 3 + 2 4 1 + - *`:

| الـ token | بنعمل إيه؟ | الـ stack من تحت لفوق |
|---|---|---|
| `2` | بنضيف | `2` |
| `3` | بنضيف | `2, 3` |
| `+` | بنشيل `3` وبعدين `2`، وبنضيف ناتج `2 + 3` | `5` |
| `2` | بنضيف | `5, 2` |
| `4` | بنضيف | `5, 2, 4` |
| `1` | بنضيف | `5, 2, 4, 1` |
| `+` | بنشيل `1` وبعدين `4`، وبنضيف ناتج `4 + 1` | `5, 2, 5` |
| `-` | بنشيل `5` وبعدين `2`، وبنضيف ناتج `2 - 5` | `5, -3` |
| `*` | بنشيل `-3` وبعدين `5`، وبنضيف ناتج `5 * (-3)` | `-15` |

النتيجة **`-15`**. الـ algorithm في الـ slides بيقول نستخدم «stack من حروف». لو الـ stack بتخزّن حروف بتمثّل أرقام زي `'5'`، مش هينفع تخزّن نتيجة زي `-15` كرقم من خانة واحدة. الـ `char` ينفع كمان يخزّن أعداد صغيرة مباشرة، بس مداه محدود (غالبًا من `-128` لـ 127)، وهل هو signed ولا لأ بيعتمد على النظام. باستخدام `stack<int>` بنتفادى المشكلتين.

> [!warning] لو شلت الـ operands بترتيب غلط
> مع `+` و`*` الترتيب مبيفرقش، بس مع `-` و`/` بيفرق. في `8 2 -`، الـ stack فيها `8, 2` واللي فوق هو `2`، فأول pop بيديك الـ operand اليمين، والحسبة `8 - 2 = 6`. لو حسبت `first popped - second popped` هتطلع `2 - 8 = -6`.

> [!question]- تتبّع بنفسك. احسب `4 10 2 / -`. إيه اللي في الـ stack بعد كل token، وإيه النتيجة؟
> مع `4` بتبقى `4`، ومع `10` بتبقى `4, 10`، ومع `2` بتبقى `4, 10, 2`. الـ `/` بيشيل `2` وبعده `10` وبيضيف ناتج `10 / 2` فتبقى `4, 5`. الـ `-` بيشيل `5` وبعده `4` وبيضيف ناتج `4 - 5` فتبقى `-1`. النتيجة **`-1`**.

---

## 9. التحويل من infix لـ postfix

الـ slides سايبة التحويل ده تذاكره لوحدك. الفكرة إن الـ operands بيفضلوا بنفس الترتيب، فبيروحوا للـ output على طول. إنما الـ operators لازم يستنّوا، عشان مينفعش تكتب operator غير لما تتأكد إن مفيش حاجة بعده ليها أولوية أعلى منه. بنخزّن الـ operators اللي مستنيين في stack.

كل operator ليه أولوية اسمها **precedence**. الـ `*` والـ `/` أولويتهم 2، والـ `+` والـ `-` أولويتهم 1. اقرا التعبير المكتوب بالـ infix من الشمال لليمين:

1. الـ operand بيروح للـ output على طول.
2. لو قابلت `(`، اعمله push.
3. لو قابلت `)`، طلّع الـ operators على الـ output لحد ما توصل لـ `(`، وبعدها شيل `(` وارمي القوسين.
4. لو قابلت operator، طلّع الأول على الـ output كل operator في الـ stack أولويته **أعلى من أولوية الجديد أو مساوية ليها** (وقّف عند `(` أو لما الـ stack تفضى)، وبعدين اعمل push للجديد.
5. في الآخر طلّع كل الـ operators اللي فاضلين على الـ output.

لما بنشيل في الخطوة 4 حتى لو الأولوية متساوية، الـ operators اللي في نفس المستوى بتتنفّذ من الشمال لليمين. يعني `A - B + C` بتبقى `A B - C +`، ودي معناها `(A - B) + C`.

الكود اللي تحت بيتعامل مع تعبيرات مكتوبة صح، كل operand فيها حرف واحد أو رقم من خانة واحدة، والـ operators الثنائية هي `+` و`-` و`*` و`/`، وممكن يكون فيها أقواس. بيتجاهل المسافات، وأي حرف تاني زي `^` بيخلّيه يرمي `invalid_argument`، بس مش بيكتشف غلطات زي `A + * B`. الـ `isalnum` من `<cctype>` بتختبر إذا كان الرمز حرف أو رقم. حطّينا `static_cast<unsigned char>` عشان `char` بيبقى signed على أنظمة كتير، ولو بعتّ قيمة سالبة لـ `isalnum` ده undefined behavior.

```cpp
#include <cctype>
#include <iostream>
#include <stack>
#include <stdexcept>
#include <string>
using namespace std;

bool isOperator(char ch)
{
    return ch == '+' || ch == '-' || ch == '*' || ch == '/';
}

int precedence(char op)
{
    return (op == '*' || op == '/') ? 2 : 1;      // + and - are 1
}

// Operands are single letters or digits; spaces are ignored.
string infixToPostfix(const string & infix)
{
    stack<char> ops;
    string out;
    for (char ch : infix) {
        if (ch == ' ') continue;
        if (isalnum(static_cast<unsigned char>(ch))) {
            out += ch;                            // operands go straight out
            out += ' ';
        } else if (ch == '(') {
            ops.push(ch);
        } else if (ch == ')') {
            while (!ops.empty() && ops.top() != '(') {  // flush back to the '('
                out += ops.top();
                out += ' ';
                ops.pop();
            }
            if (ops.empty()) throw invalid_argument("Unmatched )");
            ops.pop();                            // discard the '('
        } else if (isOperator(ch)) {
            while (!ops.empty() && ops.top() != '(' &&
                   precedence(ops.top()) >= precedence(ch)) {
                out += ops.top();
                out += ' ';
                ops.pop();
            }
            ops.push(ch);
        } else {
            throw invalid_argument(string("Unsupported character: ") + ch);
        }
    }
    while (!ops.empty()) {                        // flush what is left
        if (ops.top() == '(') throw invalid_argument("Unmatched (");
        out += ops.top();
        out += ' ';
        ops.pop();
    }
    if (!out.empty()) out.pop_back();             // drop the last space
    return out;
}

int main()
{
    cout << infixToPostfix("A + B * C - D") << endl;       // A B C * + D -
    cout << infixToPostfix("(A+B) * (C-(D+E))") << endl;   // A B + C D E + - *
}
```

الأول نجرب `A + B * C - D`، وهنا الأولوية هي اللي بتحدد الترتيب:

| الـ token | بنعمل إيه؟ | الـ stack بتاعة الـ operators من تحت لفوق | الـ output |
|---|---|---|---|
| `A` | بنكتب في الـ output | | `A` |
| `+` | الـ stack فاضية، فبنضيف | `+` | `A` |
| `B` | بنكتب في الـ output | `+` | `A B` |
| `*` | الـ `+` أولويته أقل، فبنضيف | `+ *` | `A B` |
| `C` | بنكتب في الـ output | `+ *` | `A B C` |
| `-` | بنشيل `*` عشان `2 ≥ 1`، وبنشيل `+` عشان `1 ≥ 1`، وبنضيف `-` | `-` | `A B C * +` |
| `D` | بنكتب في الـ output | `-` | `A B C * + D` |
| النهاية | بنشيل `-` | | `A B C * + D -` |

بعد كده نجرب تعبير الـ slides اللي هو `(A+B) * (C-(D+E))`، وهنا الأقواس هي اللي بتحدد الترتيب:

| الـ token | بنعمل إيه؟ | الـ stack بتاعة الـ operators من تحت لفوق | الـ output |
|---|---|---|---|
| `(` | بنضيف | `(` | |
| `A` | بنكتب في الـ output | `(` | `A` |
| `+` | اللي فوق هو `(`، فبنضيف | `( +` | `A` |
| `B` | بنكتب في الـ output | `( +` | `A B` |
| `)` | بنطلّع `+` وبنرمي `(` | | `A B +` |
| `*` | الـ stack فاضية، فبنضيف | `*` | `A B +` |
| `(` | بنضيف | `* (` | `A B +` |
| `C` | بنكتب في الـ output | `* (` | `A B + C` |
| `-` | اللي فوق هو `(`، فبنضيف | `* ( -` | `A B + C` |
| `(` | بنضيف | `* ( - (` | `A B + C` |
| `D` | بنكتب في الـ output | `* ( - (` | `A B + C D` |
| `+` | اللي فوق هو `(`، فبنضيف | `* ( - ( +` | `A B + C D` |
| `E` | بنكتب في الـ output | `* ( - ( +` | `A B + C D E` |
| `)` | بنطلّع `+` وبنرمي `(` | `* ( -` | `A B + C D E +` |
| `)` | بنطلّع `-` وبنرمي `(` | `*` | `A B + C D E + -` |
| النهاية | بنطلّع `*` | | `A B + C D E + - *` |

النتيجة زي صيغة الـ postfix اللي في الـ slides. وعشان كل operand رمز واحد، المحوّل بينفع كمان مع الأعداد اللي من خانة واحدة. التعبير `(2+3) * (2-(4+1))` بيبقى `2 3 + 2 4 1 + - *`، والـ `evalPostfix` من القسم 8 بتحسبه وبتطلع `-15`. كده الآلة الحاسبة تقدر تتعامل مع مدخلات بالـ infix على مرحلتين، كل مرحلة بتستخدم stack. للأعداد اللي من كذا خانة، المحوّل محتاج يقرا كل token كامل زي ما `evalPostfix` بتعمل.

> [!tip] ليه الـ operator اللي أولويته أقل بيطلّع اللي على الـ stack؟
> الـ operator اللي مستني على الـ stack لسه ممكن الـ operand بتاعه على اليمين يكبر. أول ما يوصل operator أولويته أقل أو مساوية، الاحتمال ده بيروح. في `A * B + C`، الـ `+` بيقولك إن `A * B` كملت، فتقدر تكتب الـ `*` في الـ output. إنما لو وصل واحد أولويته أعلى، زي `*` بعد `+`، ده معناه إن الـ operand اليمين بتاع الـ `+` لسه بيتكوّن، فالـ `+` بيفضل مستني.

> [!question]- تتبّع بنفسك. حوّل `A * (B + C) - D` لـ postfix. إيه اللي في الـ stack بتاعة الـ operators قبل ما تقرا `D` على طول؟
> بنكتب `A`، وبنضيف `*`، وبنضيف `(`، وبنكتب `B`، وبنضيف `+` فوق `(`، وبنكتب `C`. مع `)` بنطلّع `+` وبنرمي `(`. مع `-` بنطلّع `*` عشان `2 ≥ 1`، وبعدين بنضيف علامة الطرح. قبل `D` على طول، الـ stack مفيهاش غير `-`. النتيجة `A B C + * D -`.

---

## 10. التحويل من decimal لـ hexadecimal

ده تطبيق على عكس ترتيب السلاسل، والـ slides سايباه تذاكره لوحدك. الـ hexadecimal أساسه 16. الرموز من `0` لـ `9` وبعدها `A` اللي قيمته 10 لحد `F` اللي قيمته 15. عشان تحوّل عدد غير سالب اسمه `n`، اقسم على 16 كذا مرة. كل باقي قسمة (`n % 16`) بيديك خانة واحدة بالـ hex، بس البواقي بتطلع بترتيب **آخر خانة الأول**. لو عملتلهم push على stack وبعدين عملتلهم كلهم pop، الترتيب بيتعكس.

```cpp
#include <iostream>
#include <stack>
#include <stdexcept>
#include <string>
using namespace std;

string toHex(int n)
{
    if (n < 0)                    // n % 16 would be negative: not a digit index
        throw invalid_argument("toHex needs n >= 0");
    const string digits = "0123456789ABCDEF";
    stack<char> s;
    do {
        s.push(digits[n % 16]);   // remainders come out last digit first
        n = n / 16;
    } while (n > 0);
    string hex;
    while (!s.empty()) {          // popping reverses them
        hex += s.top();
        s.pop();
    }
    return hex;
}

int main()
{
    cout << toHex(2024) << endl;  // 7E8
}
```

نحوّل 2024:

| `n` | `n % 16` | الرمز اللي ضفناه | `n / 16` | الـ stack من تحت لفوق |
|---|---|---|---|---|
| 2024 | 8 | `8` | 126 | `8` |
| 126 | 14 | `E` | 7 | `8, E` |
| 7 | 7 | `7` | 0 | `8, E, 7` |

الـ loop بتقف لما `n` يوصل لـ 0. لما نعمل pop بيطلع `7`، وبعده `E`، وبعده `8`، يبقى 2024 بالـ hexadecimal هو **`7E8`** (راجعها، `7 × 256 + 14 × 16 + 8 = 2024`). الـ `do ... while` بتنفّذ اللي جوّاها مرة على الأقل، فعشان كده `toHex(0)` بترجّع `"0"` بدل string فاضي. لو `n` سالب، بواقي القسمة هتبقى سالبة ومتنفعش تبقى indices في `digits`، فعشان كده `toHex` بترمي exception في الحالة دي. لو بدّلت `16` بـ `2` أو `8` (وغيّرت الرموز في الـ string عشان تناسب الأساس)، هتحوّل بنفس الطريقة لـ binary أو octal.

---

## 11. الـ Backtracking

نقدر نرسم المتاهة على شكل graph من **نقط اتخاذ القرار**. كل دايرة مكان بتختار عنده طريق، وكل خط ممر بين مكانين. في متاهة الـ slides المدخل هو `A` والمخرج هو `G`:

```mermaid
flowchart LR
    A((A entrance)) --- B((B))
    A --- C((C))
    B --- D((D))
    C --- E((E))
    D --- E
    D --- F((F))
    E --- G((G exit))
```

في الـ **backtracking** بتفضل تتقدّم لمكان لسه مزرتوش، ولما متلاقيش مكان جديد تروحله بترجع لآخر مكان لسه فيه اختيار مجرّبتوش. بنسجّل الطريق اللي مشيناه في stack:

1. ضيف المدخل وعلّم عليه إنك زرته.
2. بص على اللي فوق الـ stack. لو ليه جار لسه مزرتوش، علّم على الجار ده إنك زرته وضيفه (اتقدّم).
3. لو مفيش، شيل اللي فوق (ارجع خطوة).
4. كرّر لحد ما المخرج يبقى فوق (لقيته) أو الـ stack تفضى (مفيش طريق للخروج).

أول ما تضيف المخرج، اللي في الـ stack من تحت لفوق بيبقى مسار من المدخل للمخرج.

لازم يبقى فيه ترتيب ثابت لتجربة الاختيارات. لو المتاهة مرسومة على شبكة، الـ slides بتقترح جنوب، شرق، شمال، غرب (والـ practice sheet بيستخدم يمين، تحت، شمال، فوق). الـ graph ده مفيهوش اتجاهات بوصلة، فهنجرّب الجيران بالترتيب الأبجدي في التتبّع اللي تحت. الترتيب الثابت بيخلّي البحث يديك نفس النتيجة كل مرة، يعني نفس المتاهة هتديك نفس المسار. إنك تمشي لأبعد نقطة تقدر توصلها قبل ما ترجع كده اسمه **depth-first search (DFS)**.

| الخطوة | الـ top | جيران الـ top اللي لسه مزرناهمش | بنعمل إيه؟ | الـ stack من تحت لفوق |
|---|---|---|---|---|
| 1 | | | بنضيف `A` | `A` |
| 2 | `A` | `B` و`C` | بنضيف `B` | `A, B` |
| 3 | `B` | `D` | بنضيف `D` | `A, B, D` |
| 4 | `D` | `E` و`F` | بنضيف `E` | `A, B, D, E` |
| 5 | `E` | `C` و`G` | بنضيف `C` | `A, B, D, E, C` |
| 6 | `C` | مفيش (زرنا `A` و`E`) | بنشيل `C` | `A, B, D, E` |
| 7 | `E` | `G` | بنضيف `G`، لقينا المخرج | `A, B, D, E, G` |

لما وصلنا للأوضة `C` من `E` لقينا الطريق مسدود، فالبحث رجع خطوة وجرّب الاختيار اللي بعده عند `E`. المسار اللي لقيناه هو **`A → B → D → E → G`**. مش شرط يبقى أقصر مسار (هنا `A → C → E → G` أقصر)، فالـ backtracking بيلاقي *مسار* وخلاص.

البرنامج اللي تحت بينفّذ نفس البحث. كل أوضة بنمثّلها بحرف، و`neighbors` فيها جيران كل أوضة بالترتيب الأبجدي، و`visited` بتسجّل الأوض اللي ضفناها.

```cpp
#include <algorithm>
#include <iostream>
#include <stack>
#include <string>
using namespace std;

int main()
{
    // Neighbors of rooms A to G, each list in alphabetical order
    const string neighbors[] = {"BC", "AD", "AE", "BEF", "CDG", "D", "E"};
    const char entrance = 'A', exitRoom = 'G';

    bool visited[7] = {};                 // all false
    stack<char> track;
    track.push(entrance);
    visited[entrance - 'A'] = true;

    while (!track.empty() && track.top() != exitRoom) {
        char room = track.top();
        char next = '\0';                 // '\0' means none found
        for (char n : neighbors[room - 'A']) {
            if (!visited[n - 'A']) { next = n; break; }   // first unvisited neighbor
        }
        if (next != '\0') {
            visited[next - 'A'] = true;
            track.push(next);
            cout << "push " << next << endl;
        } else {
            track.pop();                                   // dead end: backtrack
            cout << "pop  " << room << endl;
        }
    }

    string path;                          // the stack holds the path, top first
    while (!track.empty()) {
        path += track.top();
        track.pop();
    }
    reverse(path.begin(), path.end());    // entrance first
    cout << "path: " << path << endl;     // ABDEG
}
```

التعبير `neighbors[room - 'A']` بيحوّل حرف الأوضة لـ index. ناتج `'D' - 'A'` هو 3، فـ `neighbors[3]` قيمتها `"BEF"`. لما بنعلّم على الأوضة إننا زرناها وقت ما بنضيفها، مش هنضيفها مرتين، فالـ loop بتخلص بعد 7 عمليات push و7 عمليات pop بالكتير.

> [!tip] الـ stack بتورّيك الطريق اللي مشيته
> الـ stack شايلة بالظبط الأوض اللي من المدخل لحد مكانك. لما بتتقدّم بتضيف أوضة، ولما بترجع من طريق مسدود بتشيل أوضة. قدّام في الكورس هنكتب نفس البحث بالـ recursion، وهنسيب الـ run-time stack اللي في القسم 2 تسجّل الطريق بدل ما نعمل stack بنفسنا. النسختين بيستخدموا depth-first search (DFS)، والفرق بس أنهي stack بتسجّل الطريق.

---

## ملخّص سريع

- **الـ Stack** بتضيف بـ `push` وبتشيل بـ `pop` من طرف واحد هو الـ **top**، فآخر واحد يدخل هو أول واحد يطلع. الـ `stackTop` بتقرا اللي فوق من غير ما تشيله. لما تكتب الـ stack دايمًا وضّح أنهي طرف هو الـ top.
- **الـ ADT** فيه الإنشاء، و`stackIsEmpty` و`stackIsFull` و`push(el)` و`pop(el)` و`stackTop(el)`. الـ `pop` والـ `stackTop` بيرجّعوا الـ element عن طريق reference parameter. في المذكرة بنرمي exception لو حاولنا نشيل أو نقرا والـ stack فاضية، أو نضيف وهي مليانة. في الـ sheet، الـ `bool pop(int& out)` بترجّع `false` بدل كده.
- **الـ Array stack** فيها `top` هو الـ index بتاع الـ element اللي فوق. فاضية لو `top == -1`، ومليانة لو `top == MaxSize - 1`. في الـ push بننفّذ `stack[top + 1] = v; ++top;` بعد ما نتأكد إن فيه مكان (بنخزّن الأول عشان لو النسخ رمى exception، الـ stack تفضل زي ما هي). في الـ pop بننفّذ `v = stack[top]; --top;` بعد ما نتأكد إنها مش فاضية (النسخ قبل التنقيص بيحافظ على الـ element لو الـ assignment رمى exception). الـ pop بيسيب القيمة القديمة في الـ array.
- **نسخ `Stackt`** بيتم بإن الـ copy constructor يحجز array جديدة وينسخ `stack[0..top]`. نسخ الـ pointer هيخلّي اتنين destructors يحرّروا نفس الـ array.
- **الـ Linked stack** فيها الـ top هو الـ head بتاع الـ list. للإضافة بنكتب `top = new node{v, top};`، وللإزالة بنكتب `v = top->e; cursor = top; top = top->next; delete cursor;`. فاضية لو `top == nullptr`. مفيش اختبار إنها مليانة، وعمليات النسخ ممنوعة.
- **التكلفة** في الطريقتين هي `O(1)` لكل من الـ push والـ pop والـ top. الـ array stack بتحجز عدد خانات قد `MaxSize`، والـ linked stack بتحجز مع كل element فيها pointer اسمه `next`.
- **الـ `std::stack`** فيها `push` و`top()` و`pop()` (مبترجّعش حاجة) و`empty()` و`size()`. لو ناديت `top()` أو `pop()` وهي فاضية، ده undefined behavior.
- **توازن الأقواس** بنضيف قوس الفتح، ومع قوس القفل بنشيل اللي فوق ولازم يطابقه. الأقواس مش متوازنة لو قوس قفل لقى الـ stack فاضية، أو اللي شلناه مش مطابق، أو الـ stack مفضيتش في الآخر.
- **حساب الـ postfix** بنضيف الـ operands. كل operator بيشيل `right` الأول وبعده `left`، وبيضيف `left op right`. الإجابة هي القيمة الوحيدة اللي بتفضل. قيمة `2 3 + 2 4 1 + - *` بتساوي `-15`.
- **التحويل من infix لـ postfix** الـ operands بتروح للـ output، وبنضيف `(`، ومع `)` بنطلّع لحد `(`. كل operator بيطلّع كل اللي أولويته أعلى أو مساوية فوق أقرب `(` وبعدين بيتضاف. في الآخر بنطلّع الباقي. التعبير `(A+B)*(C-(D+E))` بيبقى `A B + C D E + - *`.
- **التحويل من decimal لـ hex** بنضيف `n % 16` كل مرة بنقسم فيها `n` على 16، وبعدين بنطلّع الخانات. العدد 2024 بيبقى `7E8`.
- **الـ Backtracking (DFS)** بنضيف المدخل، وبعدين بنضيف جار للـ top لسه مزرناهوش (وبنعلّم عليه وقت الإضافة)، أو بنشيل اللي فوق لو الطريق مسدود. بنقف أول ما نضيف المخرج. اللي في الـ stack من تحت لفوق هو المسار.

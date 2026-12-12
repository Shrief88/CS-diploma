---
tags: [cs505, cpp, pointers, references, structs, templates]
course: "CS505"
lecture: 1
date: 2026-12-10
source: "Lecture 1 Pointers.pdf"
source_hash: 60e9f7a8311f
---
# المحاضرة 1: الـ Pointers

> [!summary] الفكرة في سطر واحد
> الـ pointer ده object لوحده **بيخزن الـ address بتاع object تاني**. و`*p` بيوصّلك للـ object ده، فأي كتابة عن طريق الـ pointer بتغيّر الأصل. وأغلب الـ bugs بتاعة الـ pointers بتيجي من إنك تنسى انت غيّرت مين فيهم، الـ pointer ولا الـ target بتاعه، أو من إنك تستخدم target مبقاش موجود.

اللي بعدها: [[Lecture 2 - Elementary Data Structures]] · حل المسائل: [[Lecture 1 - Problem Solving]]

> [!info] المحتوى ده جاي منين
> الأقسام ماشية ورا الـ slides، وأسئلة الـ practice sheet من 1 لـ 5 محلولة في [[Lecture 1 - Problem Solving]]. واتضاف لكل مثال `main` كاملة، وكمان كام قاعدة الـ sheet بيعتمد عليها (`a[i]` بمعنى `*(a + i)`، و`if (p)`)، عشان كل مثال يشتغل لوحده.

---

## 1. القيم والـ objects والـ addresses

`int x = 37;` بيعمل **object**: حتة من الـ memory اسمها `x`، شايلة القيمة `37`. وطول ما الـ object موجود، الـ memory بتاعته قاعدة في مكان ثابت، والمكان ده ليه رقم اسمه الـ **address** بتاعه.

أغلب الوقت بتستخدم الاسم ومبتفكرش في الـ address خالص. بتحتاج الـ addresses لما جزئين من البرنامج لازم يشتغلوا على *نفس* الـ object: function بتغيّر variable بتاع الـ caller، أو (من [[Lecture 3 - Linked List]] وانت طالع) node محتاج يلاقي الـ node اللي بعده. نسخة من القيمة مش كفاية هنا، عشان لو غيّرت النسخة الأصل بيفضل زي ما هو.

الـ **pointer** ده object قيمته address. و`int* p = &x;` بيعمل object تاني، اسمه `p`، وبيخزن فيه الـ address بتاع `x`.

```cpp
int x = 37;
int* p = &x;
```

```mermaid
flowchart LR
    p["p<br/>value: 0x1000"] --> x["x at 0x1000<br/>value: 37"]
```

الرسمة اللي فوق حاطة `x` في address متألف هو `0x1000`. الـ addresses الحقيقية بتعتمد على الجهاز، وممكن تتغير من run للتانية. المهم إن `p` و`x` صندوقين منفصلين، والـ address اللي متخزن في `p` هو اللي بيربطهم.

> [!tip] صندوقين وسهم
> ارسم كل pointer كصندوق لوحده طالع منه سهم للـ target بتاعه. لما الكود يعمل assign لـ `p`، حرّك السهم. ولما يعمل assign لـ `*p`، غيّر الرقم اللي في صندوق الـ target. تقريبًا كل trace للـ pointers في الكورس ده هو حركة من الحركتين دول.

---

## 2. تعريف الـ pointers

`T*` معناها "pointer لـ `T`". الـ `int*` بيشيل الـ address بتاع `int`، والـ `double*` بيشيل الـ address بتاع `double`.

```cpp
int* p = nullptr;
char* ch = nullptr;
double* rate = nullptr;
```

الـ type اللي الـ pointer بيشاور عليه مهم. هو اللي بيقول للـ C++ إيه الـ type بتاع `*p`، عشان القراءة أو الكتابة في الـ target تستخدم الحجم والمعنى الصح، وهو كمان اللي بيقول للـ pointer arithmetic (القسم 6) يتحرك قد إيه.

`nullptr` معناها "مش بيشاور على أي object". والقسم 4 بيشرح ليه المفروض تبدأ الـ pointers من هناك بدل ما تسيبها من غير قيمة.

> [!warning] النجمة تبع كل اسم لوحده
> السطر `int* p, q;` بيعرّف `p` كـ pointer لـ `int`، و`q` كـ `int` عادي. المسافات مش فارقة: الـ `*` بتتلزق في الاسم اللي بعدها، مش في `int`. اعمل declare لـ pointer واحد في كل سطر (`int* first = nullptr;` وبعدين `int* second = nullptr;`) عشان الـ types تبقى واضحة.

---

## 3. الـ address-of والـ dereference

فيه اتنين operators بيعملوا الشغل كله:

- `&x` (الـ **address-of**) بيديك الـ address بتاع `x`.
- `*p` (الـ **dereference**) بيمشي ورا الـ address اللي في `p` ويديك الـ object اللي بيشاور عليه.

نفس رمز الـ `*` بيظهر كمان في الـ declarations. في `int* p = &x;` النجمة بتقول "`p` ده pointer". وفي الـ statement اللي هو `*p = 24;` النجمة بتقول "امشي ورا `p`". اقرا النجمة حسب مكانها.

### القراءة والكتابة عن طريق pointer

`*p` *هو* الـ target object نفسه، فتقدر تقراه وتعمله assign. القراءة بتديك قيمة الـ target، والـ assignment بيغيّر الـ target. والـ address اللي متخزن في `p` بيفضل زي ما هو في الحالتين.

```cpp
#include <iostream>

int main() {
    int x = 37;
    int* p = &x;
    std::cout << *p << "\n";  // reads x: 37
    *p = 85;                  // writes x
    std::cout << x << "\n";   // 85
}
```

`*p` و`x` الاتنين اسمين لنفس الـ integer، فبعد `*p = 85` لما تقرا `x` هيديك `85`.

ودي نفس الحركة في رسمة، بـ `int num = 78; int* p = &num;` وبعدها `*p = 24;`. السهم بيفضل مكانه، واللي بيتغيّر بس هو الرقم اللي في صندوق الـ target.

```mermaid
flowchart LR
    subgraph before["before *p = 24"]
        p1["p<br/>0x1000"] --> n1["num at 0x1000<br/>78"]
    end
    subgraph after["after *p = 24"]
        p2["p<br/>0x1000"] --> n2["num at 0x1000<br/>24"]
    end
```

### `p` و`*p` و`&p`

مع `int x = 85; int* p = &x;` فيه تلات حاجات مختلفة تقدر تطبعها:

| الـ Expression | هو إيه | قيمة كمثال |
|---|---|---|
| `p` | الـ address المتخزن في `p` (الـ address بتاع `x`) | `0x1000` |
| `*p` | الـ object اللي `p` بيشاور عليه، اللي هو `x` | `85` |
| `&p` | الـ address بتاع الـ pointer object نفسه | `0x2000` |

`p` هو كمان object، فليه address خاص بيه. الـ addresses اللي بتشوفها مطبوعة بتتغير من run للتانية، والوحيد اللي تقدر تتوقعه هو `*p`.

```cpp
int x = 10;
int* p = &x;
*p += 5;
x *= 2;
std::cout << *p;
```

> [!question]- اعمل trace: الكود ده بيطبع إيه؟
> `*p += 5` بيخلي `x` قيمته 15. و`x *= 2` بيخليه 30. والـ `p` لسه بيشاور على `x`، فـ `*p` بيطبع **30**. السطرين بيغيّروا نفس الـ object، بس كل واحد بيسميه باسم مختلف.

---

## 4. الـ pointers الـ null والـ valid والـ dangling

قبل ما تعمل dereference لأي pointer، اسأل نفسك هو في أنهي حالة من دول:

| الحالة | معناها | ينفع تعمله dereference؟ |
|---|---|---|
| **Null** | شايل `nullptr`: بقصد مش بيشاور على أي object | لأ |
| **Valid** | شايل الـ address بتاع object لسه موجود | آه |
| **One-past** | بيشاور على المكان اللي بعد آخر element في array على طول (القسم 6) | لأ، بس مسموح تشيله وتقارن بيه |
| **Dangling** | شايل الـ address بتاع object الـ lifetime بتاعه خلص (مثلًا local variable بعد ما الـ function بتاعته ترجع، شوف القسم 8) | لأ |

الـ local pointer اللي بتعرّفه من غير قيمة (`int* p;`) مش في أي حالة من دول. قيمته garbage، وحتى إنك *تقراه*، مثلًا عشان تختبر `if (p)`، ده **undefined behavior**: يعني اللغة مش بتوعدك بأي حاجة عن اللي هيحصل. وعشان كده بتعمل initialize للـ pointers بـ `nullptr` لما ميكونش عندك target لسه: الـ null pointer قيمة تقدر تختبرها.

```cpp
#include <iostream>

int main() {
    int* p = nullptr;
    int x = 7;
    p = &x;
    if (p != nullptr) {
        std::cout << *p;  // 7
    }
}
```

تقدر تكتب الاختبار كـ `if (p)` برضه. الـ pointer بيتحول لـ `false` لو كان null، ولـ `true` في أي حالة تانية، فـ `if (p)` معناها "لو `p` مش null"، و`!p` معناها "`p` قيمته null".

> [!danger] الـ `if (p)` بيتأكد من الـ null وبس
> الـ dereference لـ `nullptr` يعتبر undefined behavior، وفي أغلب الـ systems البرنامج بيقع. بس كمان الـ pointer اللي مش null مش آمن أوتوماتيك: `if (p)` مش هيقولك إن الـ target لسه موجود، ولا إن فيه element هناك. الـ one-past pointer مثلًا مش null، وممنوع تعمله dereference. والـ dangling pointer أوحش، عشان مفيش أي اختبار على الـ pointer يقدر يعرف إن الـ target بتاعه راح، والقراءة عن طريقه ممكن ترجّع garbage أو تبان إنها شغالة. والقسم 8 بيوريك أشهر طريقة بيتعمل بيها.

---

## 5. الـ aliasing وإعادة الـ assignment

### نسخ الـ pointer بيعمل alias

`int* q = p;` بينسخ الـ *address*، مش الـ integer. دلوقتي فيه اتنين pointers بيشاوروا على نفس الـ object، وكل واحد فيهم **alias** ليه.

```cpp
int x = 10;
int* p = &x;
int* q = p;  // copies the address
*q = 50;     // *p is now 50 too
```

```mermaid
flowchart LR
    p["p<br/>&x"] --> x["x<br/>50"]
    q["q<br/>&x"] --> x
```

### إعادة الـ assignment للـ pointer بتغيّر الـ pointer ده بس

لما تعمل assign لـ address جديد في `p` بتحرّك السهم بتاع `p`. ومبتحرّكش أي pointer تاني، حتى لو كان متنسخ من `p`.

```cpp
#include <iostream>

int main() {
    int a = 10, b = 20;
    int* p = &a;
    int* q = p;   // q points to a
    p = &b;       // p moves to b; q stays on a
    *p = 99;      // writes b
    std::cout << a << " " << b << " " << *q;  // 10 99 10
}
```

| بعد | `a` | `b` | `p` بيشاور على | `q` بيشاور على |
|---|---|---|---|---|
| `int* p = &a;` | 10 | 20 | `a` | |
| `int* q = p;` | 10 | 20 | `a` | `a` |
| `p = &b;` | 10 | 20 | `b` | `a` |
| `*p = 99;` | 10 | 99 | `b` | `a` |

### `p == q` بيقارن الـ addresses

`p == q` بيسأل "هما بيشاوروا على نفس الـ object؟". و`*p == *q` بيسأل "قيم الـ targets الاتنين متساوية؟". واتنين objects مختلفين ممكن يكون فيهم نفس القيمة.

```cpp
#include <iostream>

int main() {
    int a = 5, b = 5;
    int* p = &a;
    int* q = &b;
    std::cout << (p == q) << "\n";    // 0: different objects
    std::cout << (*p == *q) << "\n";  // 1: equal values
}
```

`std::cout` بيطبع `true` كـ `1` و`false` كـ `0`.

```cpp
int a = 1, b = 2;
int* p = &a;
int* q = &b;
q = p;
*q = 7;
```

> [!question]- اعمل trace: قيمة `a` و`b` إيه، وكل pointer بيشاور على إيه؟
> `q = p` بيحرّك `q` لـ `a`. و`*q = 7` بيكتب في `a`. الحالة في الآخر: `a = 7`، و`b = 2`، والـ pointers الاتنين بيشاوروا على `a`.

---

## 6. الـ arrays والـ pointer arithmetic

### عناصر الـ array جنب بعض

عناصر الـ array متخزنة ورا بعض من غير أي فراغات. ولما تستخدم اسم الـ array في مكان متوقع فيه pointer، بتاخد pointer لأول element فيها: يعني `int* p = a;` هي هي `int* p = &a[0];`.

```cpp
int a[] = {10, 20, 30, 40};
int* p = a;  // points to a[0]
```

مع `sizeof(int) == 4` (ده حجم منتشر، بس الـ slides بتأكد إنه بيعتمد على الـ system)، الـ addresses ممكن تبقى كده:

| الـ Element | `a[0]` | `a[1]` | `a[2]` | `a[3]` |
|---|---|---|---|---|
| الـ Address | `0x1000` | `0x1004` | `0x1008` | `0x100C` |
| القيمة | 10 | 20 | 30 | 40 |

> [!note] جيران، مش links
> الـ slides بترسم أسهم بين خانات الـ array عشان توضح ترتيبها. بس الـ array مفيهاش أسهم جواها: كل element هو ببساطة اللي بعده في الـ memory. أما الـ elements اللي بتشاور على الـ element اللي بعدها فدي الـ linked list بتاعة [[Lecture 3 - Linked List]].

### `p + n` بيتحرك بالـ elements، مش بالـ bytes

لما تزوّد `n` على pointer بيتحرك `n` من الـ **elements** لقدّام. الـ compiler بيضرب في حجم الـ element بدالك، فالمسافة بالـ bytes بتبقى `n * sizeof(*p)`. في الجدول اللي فوق، `a + 2` بيبقى `0x1008`، اللي هو `a[2]`.

```cpp
#include <iostream>

int main() {
    int a[] = {10, 20, 30, 40};
    int* p = a;
    ++p;                      // a[1]
    std::cout << *p << "\n";  // 20
    p += 2;                   // a[3]
    std::cout << *p << "\n";  // 40
}
```

ودي برضه نفس الحاجة اللي الـ indexing بيعملها. `a[i]` معناها `*(a + i)`، وبتشتغل مع أي pointer جوه array: لو `p` بيشاور على `a[1]`، يبقى `*(p + 1)` و`p[1]` الاتنين هما `a[2]`.

الأقواس فارقة. مع `a = {10, 20, 30, 40}` و`p` بيشاور على `a[1]`، فـ `*(p + 1)` بيتحرك element واحد وبعدين يقرا، فيديك `30`. أما `*p + 1` فبيقرا `*p` الأول (`20`) وبعدين يزوّد 1 على القيمة، فيديك `21`.

### `q - p` بيعد elements

لما تطرح اتنين pointers جوه نفس الـ array بتاخد الفرق بين الـ indices بتاعتهم بإشارته، محسوب بالـ elements. تحت، `first` عند الـ index رقم 0 و`last` عند الـ index رقم 3، فـ `last - first` بيبقى `3`. والنتيجة نوعها `std::ptrdiff_t`، وده signed type، فـ `auto` طريقة مريحة تخزنها بيها.

```cpp
int a[] = {10, 20, 30, 40};
int* first = a;
int* last = a + 3;
auto distance = last - first;  // 3
```

اطرح بس الـ pointers اللي جوه نفس الـ array. أي اتنين variables منفصلين مفيش بينهم مسافة متعرّفة.

### الـ one-past pointer

في array فيها `n` من الـ elements، الـ pointer مسموح يشاور على أي element **أو على المكان اللي بعد آخر واحد على طول** (`a + n`). الـ one-past pointer ده مسموح تشيله وتقارن بيه وتطرح منه، وده اللي بيخليه نهاية كويسة للـ loop. هو مش بيشاور على أي element، فممنوع تعمله dereference خالص. ولو رحت أبعد، لـ `a + n + 1`، يبقى ده undefined behavior من الأول حتى لو عمرك ما قريت عن طريقه.

```cpp
int a[] = {10, 20, 30};
int* end = a + 3;  // valid: one past the end
// *end;           // invalid: no element there
// a + 4;          // invalid: beyond one-past
```

### الـ traversal بـ pointer

اجمع الحتت دي مع بعض: ابدأ من `a`، واقف لما توصل للـ one-past pointer، واتحرك element واحد في كل خطوة.

```cpp
#include <iostream>

int main() {
    int a[] = {10, 20, 30};
    int sum = 0;
    for (int* p = a; p != a + 3; ++p) {
        sum += *p;
    }
    std::cout << sum;  // 60
}
```

| الخطوة | `p` بيشاور على | `*p` | `sum` بعدها |
|---|---|---|---|
| 1 | `a[0]` | 10 | 10 |
| 2 | `a[1]` | 20 | 30 |
| 3 | `a[2]` | 30 | 60 |
| الاختبار | `a + 3` (الـ one-past) | مش بيتقري | الـ loop بتقف |

كل لفة بتقرا element حقيقي واحد. والـ loop بتقارن `p` بالـ one-past pointer وبتقف قبل ما تعمله dereference.

```cpp
int a[] = {2, 4, 6};
int* p = a;
int* q = p + 2;
*p = 10;
```

> [!question]- اعمل trace: قيم `*q` و`q - p` و`a[0]` إيه؟
> `q` بيشاور على `a[2]`، فـ `*q` قيمته **6**. و`q - p` بيساوي **2**، يعني اتنين elements. و`*p = 10` كتب في `a[0]`، فـ `a[0]` قيمته **10**.

---

## 7. الـ pointers كـ function parameters

### الـ function تقدر تغيّر الـ object بتاع الـ caller

الـ parameter العادي، زي `int n` أو `int* p`، بيتبعت **by value**: يعني الـ parameter نسخة من الـ argument. لو بعت `int`، الـ function بتغيّر النسخة بتاعتها والـ caller مش بيشوف أي حاجة. ولو بعت pointer، الـ function بتاخد نسخة من الـ *address*، والنسخة دي لسه بتشاور على الـ object بتاع الـ caller.

```cpp
#include <iostream>

void set100(int* p) {
    if (p) *p = 100;  // skip a null pointer
}

int main() {
    int x = 0;
    int* p = &x;
    set100(p);
    std::cout << x;  // 100
}
```

```mermaid
flowchart LR
    cp["caller p<br/>&x"] --> x["shared x<br/>100"]
    pp["parameter p<br/>&x"] --> x
```

الـ pointer بتاع الـ caller والـ parameter هما اتنين pointer objects شايلين نفس الـ address. والكتابة عن طريق أي واحد فيهم بتغيّر `x`.

### تغيير النسخة مبيوصلش للـ caller

عشان الـ parameter نسخة، لما تعمله assign لـ address جديد بتحرّك السهم بتاع النسخة بس.

```cpp
#include <iostream>

void reset(int* p) {
    p = nullptr;  // changes the local copy only
}

int main() {
    int x = 5;
    int* q = &x;
    reset(q);
    std::cout << (q == &x);  // 1: q still points to x
}
```

### `int*&` بيخلي الـ function تحرّك الـ pointer بتاع الـ caller

عشان تغيّر الـ pointer بتاع الـ caller *بيشاور على أنهي object*، خد الـ pointer كـ reference. و`int*& p` بيتقري من اليمين للشمال: "`p` هو reference لـ pointer لـ `int`". والـ **reference** ده اسم تاني لـ object موجود، فهنا `p` *هو* الـ pointer بتاع الـ caller نفسه، مش نسخة.

```cpp
#include <iostream>

void reset(int*& p) {
    p = nullptr;  // changes the caller's pointer
}

int main() {
    int x = 5;
    int* q = &x;
    reset(q);
    std::cout << (q == nullptr);  // 1
}
```

| الـ Parameter | `*p = ...` بيغيّر | `p = ...` بيغيّر |
|---|---|---|
| `int* p` | الـ target بتاع الـ caller | النسخة الـ local بس |
| `int*& p` | الـ target بتاع الـ caller | الـ pointer بتاع الـ caller |

> [!warning] الكتابة عن طريق الـ pointer غير إنك تحرّكه
> ممكن تتوقع إن `p = nullptr;` (أو `p = &other;`) جوه function هيحرّك الـ pointer بتاع الـ caller. مع parameter من نوع `int*` ده مش بيحصل: اللي بيوصل للـ caller بس هو `*p = ...`. اسأل نفسك "الـ caller محتاج قيمة جديدة في الـ object بتاعه، ولا target جديد للـ pointer بتاعه؟". التانية محتاجة `int*&`.

### parameter من نوع pointer ولا reference؟

الاتنين، الـ parameter من نوع `int*` والـ parameter من نوع `int&`، بيخلوا الـ function تغيّر الـ integer بتاع الـ caller.

```cpp
#include <iostream>

void byPointer(int* p) {
    if (p) ++(*p);  // increments the int p points to, not p
}

void byReference(int& x) {
    ++x;
}

int main() {
    int n = 4;
    byPointer(&n);   // n == 5
    byReference(n);  // n == 6
    std::cout << n;  // 6
}
```

الفرق في الـ call وفي معنى "مفيش حاجة". الـ reference دايمًا اسم لـ object موجود، والـ caller بيكتب `n` وخلاص. أما الـ pointer parameter فمحتاج `&n` في الـ call، بس ممكن كمان ياخد `nullptr`، فبيناسب الـ target الـ **optional**. وعشان كده `byPointer` بيتأكد بـ `if (p)`، و`byReference` مش محتاج. الأقواس في `++(*p)` بتوضح إن اللي بيزيد هو الـ target. و`++*p` معناها نفس الحاجة، بس سهل تتقري غلط.

---

## 8. ترجيع الـ pointers وعمر الـ objects

### رجّع pointer بس لـ object هيعيش أكتر من الـ call

الـ function تقدر ترجّع الـ address بتاع element في الـ array بتاعة الـ caller. والنتيجة بتفضل valid طول ما الـ array دي موجودة.

```cpp
#include <iostream>

int* find(int* a, int n, int key) {
    for (int i = 0; i < n; ++i)
        if (a[i] == key) return &a[i];
    return nullptr;  // not found
}

int main() {
    int a[] = {4, 8, 12};
    int* hit = find(a, 3, 8);
    if (hit) std::cout << *hit;  // 8
}
```

`find` بتفترض إن `a` فيها على الأقل `n` من الـ elements، والـ function متقدرش تتأكد من ده بدالك. وبترجّع `nullptr` عشان تقول "ملقيتهوش"، فالـ caller لازم يختبر النتيجة قبل ما يعملها dereference. وعشان `hit` بيشاور جوه `a`، فـ `*hit = 0;` كان هيغيّر `a[1]` في الـ array بتاعة الـ caller.

### الـ pointer لـ local variable بيبقى dangling

الـ local variable العادي عايش بس لحد ما الـ function بتاعته ترجع. ولو رجّعت الـ address بتاعه، بتسلّم dangling pointer للـ caller.

```cpp
double* badSalary() {
    double salary = 26.48;
    return &salary;  // dangling: salary dies when the function returns
}
// Never dereference the result.
```

ترجيع الـ address مش بيطوّل عمر `salary`. وقراءة `*badSalary()` تعتبر undefined behavior: ممكن تطبع `26.48` مرة بالصدفة، وgarbage المرة اللي بعدها. وأغلب الـ compilers بتطلّع warning على السطر ده.

ولما الـ caller يكون محتاج قيمة، رجّع القيمة:

```cpp
#include <iostream>

double hourlySalary() {
    return 26.48;
}

int main() {
    double hours = 46.5;
    double weekly = hours * hourlySalary();
    std::cout << weekly;  // about 1231.32
}
```

النتيجة "تقريبًا" `1231.32` عشان الـ `double` بيخزن أغلب الكسور العشرية بالـ binary بغلطة تقريب صغيرة جدًا.

> [!danger] ترجيع `&local`
> أي `return &x;`، لما يكون `x` ده local variable عادي (متعرّف جوه الـ function من غير `static`) أو parameter متبعت by value، بيرجّع dangling pointer، عشان `x` بيتمسح لما الـ function ترجع. رجّع القيمة بدل كده، أو رجّع الـ address بتاع حاجة الـ caller هو اللي يملكها، زي element في الـ array بتاعة الـ caller.

---

## 9. الـ structs والـ classes والـ arrow operator

### `struct` ولا `class`

الاتنين بيجمعوا data وfunctions في type واحد. والفرق اللي هتقابله في الكورس ده هو الـ **default member access**: الـ members بتوع الـ `struct` بيبقوا public لحد ما تقول غير كده، والـ members بتوع الـ `class` بيبقوا private.

```cpp
struct Student {
    double gpa = 0.0;  // public
};

class Record {
    double gpa = 0.0;  // private
};
```

الكود اللي برا `Record` ميقدرش يقرا أو يكتب الـ `gpa` بتاعه. والنوعين ينفع يبقى فيهم constructors وmember functions وsections صريحة بـ `public:` و`private:`.

### النقطة للـ objects، والسهم للـ pointers

مع الـ object، استخدم `.` عشان توصل لـ member. ومع pointer لـ object، استخدم `->`. و`p->gpa` معناها `(*p).gpa`: امشي ورا `p`، وبعدين خد الـ member.

```cpp
#include <iostream>

struct Student {
    double gpa = 0.0;
};

int main() {
    Student student;
    Student* p = &student;
    student.gpa = 3.9;  // object: dot
    (*p).gpa = 3.8;     // dereference, then dot
    p->gpa = 3.7;       // the same thing, shorter
    std::cout << student.gpa;  // 3.7
}
```

```mermaid
flowchart LR
    p["p<br/>&student"] --> s["student<br/>gpa: 3.7"]
```

`p` بيشاور على الـ object كله من نوع `Student`، و`->gpa` بيختار field واحد جواه.

> [!warning] الـ `*p.gpa` مبيعملش compile
> النقطة بتتربط أقوى من `*`، فـ `*p.gpa` معناها `*(p.gpa)`. و`p` ده pointer ومفيهوش member اسمه `gpa`، فالـ compiler بيرفضه. اكتب `(*p).gpa`، أو الأحسن `p->gpa`.

### قواعد الـ access بتفضل شغالة عن طريق الـ pointer

الـ pointer مبيتخطاش الـ `private`. عن طريق `Counter*` تقدر تنادي الـ public member functions وبس.

```cpp
#include <iostream>

class Counter {
    int x = 0;  // private
public:
    void set(int value) { x = value; }
    int get() const { return x; }
};

int main() {
    Counter c;
    Counter* p = &c;
    p->set(5);
    std::cout << p->get();  // 5
    // p->x = 7;            // error: x is private
}
```

الـ `const` اللي بعد `get()` وعد إن `get` مش بتغيّر الـ object.

---

## 10. الـ class templates

افترض إنك عايز class صغير بيخزن رقم واحد. هتكتبه مرة لـ `int`، ومرة تانية لـ `double`، ومرة لكل type تاني، والكود هو هو. الـ **class template** بيخليك تكتبه مرة واحدة بـ type مؤقت اسمه `T`:

```cpp
template <typename T>
class Number {
    T num;
public:
    explicit Number(T n) : num(n) {}
    T get() const { return num; }
};
```

`T` ده **type parameter**. و`: num(n)` ده member initializer list: بيعمل initialize لـ `num` من الـ argument بتاع الـ constructor قبل ما الـ body يشتغل. و`explicit` بتمنع الـ compiler إنه يحوّل `7` عادية لـ `Number<int>` من ورا ضهرك.

### الـ Instantiation

لما تكتب `Number<int>`، الـ compiler بيولّد concrete class كل `T` فيه متبدلة بـ `int`. ده اسمه **instantiation**.

```cpp
Number<int> a(7);       // a Number<int> holding 7
Number<double> b(7.7);  // a Number<double> holding 7.7
```

`Number<int>` و`Number<double>` جايين من نفس الـ definition، بس هما **types مختلفة**.

### الـ type argument بيغيّر السلوك

الكود بتاع الـ template بيستخدم الـ operators بتوع `T`، فنفس السطر ممكن يتصرف بشكل مختلف مع types مختلفة. والقسمة بتوضح ده:

```cpp
#include <iostream>

template <typename T>
class Calculator {
    T a, b;
public:
    Calculator(T x, T y) : a(x), b(y) {}
    T add() const { return a + b; }
    T subtract() const { return a - b; }
    T multiply() const { return a * b; }
    T divide() const { return a / b; }  // requires b != 0
};

int main() {
    Calculator<int> a(5, 2);
    Calculator<double> b(5.0, 2.0);
    std::cout << a.divide() << "\n";  // 2
    std::cout << b.divide() << "\n";  // 2.5
}
```

```mermaid
flowchart LR
    t["template Calculator#lt;T#gt;"] --> i["Calculator#lt;int#gt;<br/>divide: 5 / 2 = 2"]
    t --> d["Calculator#lt;double#gt;<br/>divide: 5.0 / 2.0 = 2.5"]
```

الـ template واحد، وطلع منه اتنين concrete classes: الـ compiler بيكتب `Calculator<int>` و`Calculator<double>` كل واحد لوحده، وكل واحد فيهم ليه `divide` بتاعته.

الـ integer division بترمي الكسر (ناحية الصفر)، فـ `5 / 2` بتبقى `2`. أما قسمة الـ `double` فبتحتفظ بيه: `2.5`. والـ class مش بيتأكد من الـ inputs بتاعته، فالـ caller لازم يتأكد إن `b` مش صفر قبل `divide()`، وإن نتايج الـ integer تكفي في `T`.

### الـ pointers للـ template instances

الـ type بتاع الـ pointer بيشمل الـ template argument. الـ `Number<int>*` يقدر يشاور على `Number<int>` وبس.

```cpp
Number<int> n(7);
Number<int>* p = &n;
std::cout << p->get();  // 7
// Number<double>* q = &n;  // error: incompatible pointer type
```

```cpp
Calculator<int> c(7, 2);
std::cout << c.divide() << " " << c.subtract();
```

> [!question]- الكود ده بيطبع إيه؟
> `7 / 2` مع `int` بتبقى `3` (الـ `.5` بيتشال)، و`7 - 2` بتبقى `5`. فبيطبع **`3 5`**.

---

## 11. الـ ownership بـ `unique_ptr`

الـ pointers في المحاضرة دي **بتراقب** objects حاجة تانية عملتها وهي اللي هتمسحها: local variable، أو element في array. ومن [[Lecture 2 - Elementary Data Structures]] وانت طالع، هتعمل objects بـ `new` كمان، ولازم تفتكر تعملها free بـ `delete`. لو نسيت يبقى عندك memory leak، ولو مسحت نفس الـ object مرتين يبقى undefined behavior وغالبًا البرنامج بيقع.

`std::unique_ptr` (من `<memory>`) هو الحل بتاع الـ standard library. هو الـ **owner الوحيد** لـ object واحد اتعمل dynamically، يعني exclusive ownership، وبيمسحه أوتوماتيك لما الـ `unique_ptr` يخرج برا الـ scope.

```cpp
#include <iostream>
#include <memory>

int main() {
    auto p = std::make_unique<int>(42);  // p is a std::unique_ptr<int>
    std::cout << *p;                     // 42
}   // p goes out of scope here and frees the int
```

`std::make_unique<int>(42)` بيعمل `int` قيمته 42 وبيرجّع `std::unique_ptr<int>` بيملكه. وبتعمله dereference زي الـ **raw pointer**، يعني pointer عادي زي `int*`. الـ slides معلّمة عليه إنه حاجة زيادة: الـ data structures بتاعة الكورس بتستخدم raw pointers عشان تشوف كل خطوة، بس في الكود الحقيقي الـ pointer اللي بيملك object غالبًا بيبقى `unique_ptr`.

---

## الـ Cheat sheet

- **الـ Pointer**: ده object شايل address. السطر `int* p = &x;` وبعده `*p` هو `x`. و`p` و`*p` و`&p` هما الـ address بتاع `x`، وقيمة `x`، والـ address بتاع `p`.
- **الحركتين**: `p = ...` بيغيّر `p` بيشاور فين، و`*p = ...` بيغيّر الـ target. نسخ الـ pointer (`q = p`) بيعمل alias، وإعادة الـ assignment لـ alias منهم مبتحرّكش التاني.
- **الـ Declarations**: السطر `int* p, q;` بيخلي `p` بس هو الـ pointer. واعمل pointer واحد في كل سطر.
- **الحالات**: الـ null وقيمته `nullptr`، والـ valid، والـ one-past (تشيله وتقارن بيه بس)، والـ dangling (الـ target بتاعه مات). الـ `if (p)` بيتأكد من الـ null بس. عمرك ما تعمل dereference لـ pointer قيمته null أو one-past أو dangling. ابدأ الـ pointers بـ `nullptr`، عشان الـ pointer اللي متعملهوش initialize متقدرش حتى تختبره.
- **المساواة**: `p == q` بيقارن الـ addresses، و`*p == *q` بيقارن القيم.
- **الـ Arithmetic**: الـ `p + n` بيتحرك `n` من الـ elements (يعني `n * sizeof(*p)` من الـ bytes). و`a[i]` هي `*(a + i)`. و`q - p` هو الفرق بالـ elements (ونوعه `std::ptrdiff_t`)، وجوه array واحدة بس.
- **الحدود**: `a + n` (اللي بعد الآخر بواحد) مسموح تشيله وتقارن بيه، وعمرك ما تعمله dereference. والـ loop بتتكتب كده: `for (int* p = a; p != a + n; ++p)`.
- **الـ Parameters**: الـ `int* p` بينسخ الـ address، فـ `*p` بيوصل للـ caller و`p = ...` لأ. و`int*& p` بيخلي الـ function تحرّك الـ pointer بتاع الـ caller. و`int&` دايمًا اسم لـ object، أما `int*` فممكن يبقى `nullptr` عشان يعني "اختياري".
- **الترجيع**: رجّع addresses بس لـ objects هتعيش أكتر من الـ call (زي element في الـ array بتاعة الـ caller). و`return &local;` بيبقى dangling مع الـ local العادي. رجّع `nullptr` عشان تقول "ملقيتهوش"، واختبره.
- **الـ Members**: استخدم `.` مع الـ objects، و`->` مع الـ pointers. و`p->m` هي `(*p).m`، و`*p.m` مبتعملش compile. الـ members بتوع الـ `struct` بيبقوا public بالـ default، وبتوع الـ `class` بيبقوا private، والـ pointer برضه بيلتزم بالـ `private`.
- **الـ Templates**: بتكتب `template <typename T> class X {...};`، و`X<int>` و`X<double>` بيبقوا types مختلفة. و`Calculator<int>(5, 2).divide()` بتطلّع `2`، و`<double>` بيدي `2.5`. والـ `X<int>*` مينفعش يشاور على `X<double>`.
- **الـ `unique_ptr`**: السطر `auto p = std::make_unique<int>(42);` بيديك `std::unique_ptr<int>`، اللي هو الـ owner الوحيد للـ object، وبيعمله free عند الخروج من الـ scope.

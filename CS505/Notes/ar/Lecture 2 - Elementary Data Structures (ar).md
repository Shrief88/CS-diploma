---
tags: [cs505, cpp, adt, arrays, dynamic-memory, pointers]
course: "CS505"
lecture: 2
date: 2026-12-10
source: "Lecture 2 Elementary Data Structures.pdf"
source_hash: baad57ba3d57
---
# المحاضرة 2: الـ Data Structures الأساسية

> [!summary] الفكرة في سطر واحد
> الـ abstract data type بيحدد العمليات بتعمل **إيه**، والـ data structure بتحدد الـ data بتتخزن **إزاي**. أول واحدة هنتعرف عليها هي الـ array، وتقدر تختار حجمها وقت التشغيل بـ `new[]`. **كل `new` لازم يقابله `delete` واحد بالظبط، وكل `new[]` لازم يقابله `delete[]` واحد**. الـ array مش بتكبر في مكانها، فعشان تغيّر حجمها بتحجز block أكبر، وتنسخ الـ elements، وتمسح الـ block القديم، وتحرّك الـ pointer.

اللي قبلها: [[Lecture 1 - Pointers]] · اللي بعدها: [[Lecture 3 - Linked List]] · حل المسائل: [[Lecture 2 - Problem Solving]]

> [!info] المحتوى ده جاي منين
> الأقسام ماشية ورا الـ slides، وأسئلة الـ practice sheet من 6 لـ 10 محلولة في [[Lecture 2 - Problem Solving]]. واتضاف لكل مثال `main` كاملة، وكام موضوع الـ sheet بيعتمد عليهم (زي الـ arrays اللي جزء منها بس مستخدم، والفرق بين الـ size والـ capacity)، وكمان حل بـ `std::vector` في القسم 12، عشان تقدر تذاكر من المحاضرة دي لوحدها.

---

## 1. الـ data structures والـ algorithms

الـ **data structure** هي طريقة تنظيم الـ data والوصول ليها. والـ **algorithm** هو سلسلة محدودة من الخطوات بتحل مشكلة. "محدودة" يعني لازم تقف، فلو عندك خطوات ممكن تفضل تلف للأبد يبقى ده مش algorithm.

المكتبة مثال على الاتنين. الرفوف والفهرس هما الـ data structure، عشان كل كتاب ليه كود والفهرس بيقولك كل كود موجود على أنهي رف. أما "دوّر على كود الكتاب، اعرف الرف بتاعه، وبعد كده هات الكتاب" فده الـ algorithm.

الاتنين بيعتمدوا على بعض. عشان المكتبة متقسمة لرفوف وليها فهرس، بتلاقي الكتاب في كام خطوة. لو الكتب كلها فوق بعض في كومة واحدة، الـ algorithm الوحيد اللي هيفضل قدامك إنك تراجعهم كتاب كتاب. لما بتختار data structure، انت بتختار أنهي عمليات هتكلفك مجهود قليل.

---

## 2. الـ abstract data types

### بتعمل إيه وبتعمله إزاي؟

تخيل برنامج بيستخدم stack وبيقرا من الـ array اللي جواها على طول، زي إنه يستخدم `data[count - 1]` عشان يجيب الـ element اللي فوق. لو قررت بعد كده تخزن الـ stack في nodes مربوطة ببعض، كل سطر اتعامل مع `data` هيبوظ. الحل إنك تخلي باقي البرنامج يتعامل بس مع مجموعة ثابتة من العمليات.

الـ **abstract data type (ADT)** بيحدد العمليات اللي الـ type بيدعمها وكل واحدة بتعمل إيه، من غير ما يفرض عليك تخزن الـ data جوه إزاي. الـ ADT بتاع الـ stack بيدعم العمليات دي:

- `push(x)` بتحط `x` فوق.
- `pop()` بتشيل الـ element اللي فوق.
- `top()` بتقرا الـ element اللي فوق.

الـ **implementation** هو الجزء المستخبي. تقدر تبني نفس الـ ADT بتاع الـ stack على array أو على nodes مربوطة ببعض (هنبني الاتنين في [[Lecture 4 - Stack]]). والكود اللي بينادي `push` و`pop` و`top` وبس هيشتغل مع أي واحد فيهم.

في C++، الـ ADT عادةً بيبقى class. الـ public member functions هي الـ interface، والـ private members هي الـ implementation (شرحنا `public` و`private` في [[Lecture 1 - Pointers]]). المثال المختصر ده احنا اللي كاتبينه، وبيعمل declare للعمليات بس:

```cpp
class IntStack {
public:
    void push(int x);  // put x on top
    void pop();        // remove the top element
    int top() const;   // read the top element
private:
    // the representation: an array and a count,
    // or a pointer to the first linked node
};
```

الـ class template (القسم 10 في [[Lecture 1 - Pointers]]) بياخدنا خطوة كمان، وبيخلي نفس الـ ADT يقدر يشيل elements من أي type.

لو بدأت بـ stack فاضية وطبقت قواعد الـ ADT بس، لما تنادي `push(3)` وبعدها `push(7)` وبعدها `pop()` النتيجة هتبقى كده:

| العملية | الـ stack (من تحت لفوق) | اللي اتشال |
|---|---|---|
| `push(3)` | `[3]` | |
| `push(7)` | `[3, 7]` | |
| `pop()` | `[3]` | `7` |

تقدر تجاوب من غير ما تعرف الـ stack متخزنة في array ولا في nodes. ودي فكرة الـ ADT.

> [!tip] الـ ADT زي المنيو
> منيو المطعم بيقولك تقدر تطلب إيه وهيوصلك إيه، من غير ما يقولك المطبخ بيحضره إزاي. والمطبخ يقدر يغيّر وصفاته من غير ما يطبع المنيو من تاني. الـ ADT هو المنيو، والـ implementation هو المطبخ.

### أشهر الـ data structures

| الـ data structure | الفكرة | هناخدها فين في الكورس؟ |
|---|---|---|
| Array | elements جنب بعض، لكل واحد index | المحاضرة دي |
| Linked list | nodes متوصلة ببعض عن طريق links (يعني pointers) | [[Lecture 3 - Linked List]] |
| Stack | آخر واحد يدخل هو أول واحد يخرج (LIFO) | [[Lecture 4 - Stack]] |
| Queue | أول واحد يدخل هو أول واحد يخرج (FIFO) | [[Lecture 5 - Queue]] |
| Binary tree | nodes مترتبة بشكل هرمي، كل node ليه اتنين children بالكتير | بعدين |
| Graph | vertices (نقط) متوصلة ببعض عن طريق edges (وصلات) | بعدين |

---

## 3. مثال على algorithm: إزاي تلاقي أكبر قيمة؟

الـ algorithm بيحتفظ بأكبر قيمة شفتها لحد دلوقتي (الـ **running maximum**). ابدأ بأول element، وبعد كده بص على كل element من الباقيين، وكل ما تلاقي قيمة أكبر خليها هي اللي معاك.

```cpp
#include <iostream>

int main() {
    int a[] = {4, 9, 2, 7};
    int maximum = a[0];
    for (int i = 1; i < 4; ++i) {
        if (a[i] > maximum)
            maximum = a[i];
    }
    std::cout << maximum;  // 9
}
```

| الخطوة | `i` | `a[i]` | هل `a[i] > maximum`؟ | `maximum` |
|---|---:|---:|---|---:|
| البداية | | | | 4 |
| 1 | 1 | 9 | آه | 9 |
| 2 | 2 | 2 | لأ | 9 |
| 3 | 3 | 7 | لأ | 9 |

خد بالك من 3 تفاصيل في السطور القليلة دي:

- الـ `maximum` بيبدأ بـ `a[0]`، مش بـ `0`. في `{-5, -2, -9}` لو بدأت بـ `0`، مفيش حاجة هتبقى أكبر منه، فالإجابة هتطلع `0`، ودي قيمة مش موجودة أصلًا في الـ array.
- الـ loop بتبدأ من `i = 1` عشان `a[0]` اتحسب حسابه خلاص.
- لازم الـ array يبقى فيها element واحد على الأقل، عشان لو فاضية مفيش `a[0]` تبدأ بيه.

المقارنة هنا strict (`>`). لو أكبر قيمة ظهرت مرتين زي `{4, 9, 2, 9}`، تاني `9` مش هتاخد مكان الأولى. ده مش بيغيّر القيمة، بس بيفرق لو انت بتتابع أكبر قيمة موجودة *فين*. المقارنة الـ strict بتحتفظ **بأول** مكان، إنما `>=` هتحتفظ بآخر مكان.

> [!question]- اعمل trace: بعد كل element في `[3, 1, 6, 4]`، إيه أكبر قيمة شفتها لحد دلوقتي؟
> ابدأ بـ 3. لما تقرا 1 بتفضل 3. لما تقرا 6 بتبقى 6. لما تقرا 4 بتفضل 6. النتيجة **6**.

---

## 4. من المسألة لبرنامج شغال

الـ slides بتقسم البرمجة لـ 6 خطوات:

1. افهم الـ input والـ output.
2. صمم الـ algorithm.
3. اكتب الكود بـ C++.
4. اعمل compile وصلح أي syntax errors.
5. شغل الـ test cases.
6. دوّر على الأخطاء في المنطق واللي بتحصل وقت التشغيل وصلحها.

صمم الـ algorithm قبل ما تكتب الكود. لو المطلوب "احسب مجموع `[2, 4, 6]`"، يبقى التصميم كده: ابدأ بـ `sum = 0`، زوّد 2 (المجموع بقى 2)، زوّد 4 (بقى 6)، زوّد 6 (بقى 12)، اطبع 12. بعد كده بس حوّل الخطوات لكود C++:

```cpp
#include <iostream>

int main() {
    int a[] = {2, 4, 6};
    int sum = 0;  // adding to 0 changes nothing, so 0 is the right start
    for (int i = 0; i < 3; ++i)
        sum += a[i];
    std::cout << sum;  // 12
}
```

قارن ده بالقسم 3. المجموع بيبدأ بـ `0` والـ loop بتبدأ من الـ index رقم 0، إنما أكبر قيمة بتبدأ بـ `a[0]` والـ loop بتبدأ من الـ index رقم 1.

الأخطاء بتظهر في خطوات مختلفة، والخطوة اللي بيظهر فيها الـ error بتقولك نوعه:

| نوع الـ error | بتكتشفه إمتى؟ | مثال |
|---|---|---|
| Syntax | وقت الـ compilation (الخطوة 4)، الـ compiler بيرفض الكود | ناقص `;` |
| Linker | وقت الـ build بعد الـ compilation، لما تعمل declare لـ function من غير ما تكتب الـ definition بتاعتها | بتنادي `findMax` ومفيش body ليها في أي حتة |
| Runtime | وقت التشغيل، البرنامج بيقع أو بيتصرف غلط | بتقرا عن طريق pointer بعد `delete` (القسم 10) |
| Logical | وقت الاختبار (الخطوة 5)، البرنامج بيشتغل بس الإجابة غلط | بيطبع 11 والإجابة 10 |

أصعب error تلاحظه هو الـ logical error، عشان مفيش حاجة بتنبهك. مش هتكتشفه غير لما تقارن الـ output بالإجابة اللي كنت متوقعها، وعشان كده في الخطوة 5 محتاج test cases انت عارف إجاباتها.

---

## 5. الفرق بين الـ static memory والـ dynamic memory

لو عرّفت array كده `int scores[5];`، يبقى ليها **حجم ثابت**. الـ 5 جزء من الكود، والـ array متقدرش تشيل درجة سادسة والبرنامج شغال. ودي مشكلة لو مش هتعرف العدد إلا بعد ما تقرا الـ input، زي عدد الطلبة في فصل.

أما الـ array اللي بتحجزها **وقت التشغيل** (dynamically allocated) فحجمها بيتحدد والبرنامج شغال. السطر `int* p = new int[n];` بيطلب مساحة تكفي `n` من الـ `int`، وممكن قيمة `n` تيجي من المستخدم. هنشرح `new` بالتفصيل في القسمين 10 و11.

| | Array حجمها ثابت | Array بتحجزها وقت التشغيل |
|---|---|---|
| مثال | `int scores[5];` | `int* scores = new int[n];` |
| بتختار الحجم إمتى؟ | وانت بتكتب الكود | والبرنامج شغال |
| بتتحرر إمتى؟ | أوتوماتيك لما الـ scope بتاعها يخلص (لو local array) | بس لما تكتب `delete[] scores;` |

أي local variable عادي (مش مكتوب عليه `static`)، بما فيهم أي array حجمها ثابت، ليه **automatic storage**. يعني بيتعمل لما تنفيذ الـ block بتاعه يبدأ، وبيتمسح لما الـ block يخلص. الـ compilers عادةً بتحط الـ variables دول على الـ stack (القسم 10). أما الـ dynamic array فبتفضل موجودة لحد ما تمسحها.

```cpp
#include <iostream>

int main() {
    int n = 0;
    std::cin >> n;  // the count, for example 5
    if (n <= 0) return 0;
    int* scores = new int[n];  // n slots, chosen at run time
    for (int i = 0; i < n; ++i)
        scores[i] = 0;
    std::cout << n << " scores ready\n";
    delete[] scores;  // release the whole array
    scores = nullptr;  // clear the pointer (section 10)
}
```

> [!warning] كتابة `int scores[n];` لما `n` بيتحدد وقت التشغيل مش من الـ standard بتاع C++
> بعض الـ compilers بتقبل array حجمها variable بيتقري وقت التشغيل، بس ده extension في الـ compiler مش جزء من C++، وفيه compilers تانية بترفضه. لما متعرفش الحجم إلا والبرنامج شغال، استخدم `new int[n]`.

---

## 6. الـ static arrays

### الوصول للـ elements بالـ index

الـ array بتخزن elements من **نفس الـ type** جنب بعض في الـ memory. كل element ليه **index**. أول element عند الـ index رقم 0، ولو حجم الـ array هو `n`، فالـ indices المسموح بيها من `0` لحد `n - 1`.

```cpp
#include <iostream>

int main() {
    int scores[5] = {11, 22, 33, 44, 55};
    std::cout << scores[2] << "\n";  // 33
    scores[1] = 99;                  // update element 1
    std::cout << scores[1] << "\n";  // 99
}
```

| الـ index | 0 | 1 | 2 | 3 | 4 |
|---|---:|---:|---:|---:|---:|
| القيمة | 11 | 22 | 33 | 44 | 55 |

الـ index هو المسافة من البداية. يعني `scores[2]` هو الـ element اللي بعد الأول بخطوتين. وعشان الـ elements جنب بعض، الكمبيوتر بيلاقي `scores[i]` بحسبة واحدة (الـ address بتاع البداية زائد مسافة `i` من الـ elements، راجع `a[i]` و`*(a + i)` في [[Lecture 1 - Pointers]])، مهما كان طول الـ array. عشان كده **الوصول بالـ index سريع** في الـ arrays.

في الـ slides فيه مثالين سريعين. لو عندك `int a[4] = {2, 3, 5, 7};`، يبقى `a[0]` هو أول element وقيمته 2، و`a[3]` هو آخر element وقيمته 7، فـ `a[0] + a[3]` بيساوي 9. وتقدر كمان تكتب في element عن طريق الـ index بتاعه:

```cpp
int a[4] = {5, 8, 3, 1};
a[2] = a[0] + a[1];
std::cout << a[2];  // 13
```

قيمة `a[0]` هي 5 وقيمة `a[1]` هي 8، فالـ index رقم 2 دلوقتي فيه 13 (اتكتبت فوق القيمة القديمة 3).

> [!warning] آخر index مسموح بيه هو `n - 1`
> في `int scores[5];`، مفيش element اسمه `scores[5]`. الـ C++ مش بتراجع الـ index، والقراءة أو الكتابة بعد النهاية undefined behavior. ممكن تقرا garbage، أو تكتب فوق variable تاني من غير ما تاخد بالك، أو البرنامج يقع. لو حجم الـ array هو `n`، استخدم في الـ loop الشرط `i < n`، وأوعى تستخدم `i <= n`.

### Array جزء منها بس مستخدم

كتير بتبقى الـ **capacity** بتاعة الـ array (عدد الأماكن اللي فيها) ثابتة، بس مش كل الأماكن مستخدمة. ساعتها بتحتفظ بـ variable تاني اسمه `count` لعدد الـ elements المتخزنة. الـ elements موجودة من الـ index رقم `0` لحد `count - 1`، و`count` هو كمان الـ index بتاع أول مكان فاضي.

```cpp
#include <iostream>

int main() {
    const int CAP = 4;
    int scores[CAP];
    int count = 0;  // slots 0 to count - 1 are in use

    scores[count++] = 6;         // writes scores[0], then count becomes 1
    scores[count++] = 3;         // writes scores[1], then count becomes 2
    int last = scores[--count];  // count becomes 1, then reads scores[1]

    std::cout << last << " " << count;  // 3 1
}
```

- `scores[count++] = x;` بيستخدم قيمة `count` **القديمة** كـ index، وبعد كده بيزوّد 1. كده بتضيف element في الآخر.
- `scores[--count]` بينقص 1 **الأول**، وبعد كده بيستخدم القيمة الجديدة. كده بتقرا آخر element وبتشيله من الجزء المستخدم.

بعد ما تشيل الـ element، القيمة `3` لسه موجودة فعليًا في `scores[1]`، بس مبقتش بتتحسب. الـ `count` بس هو اللي بيحدد أنهي أماكن فيها elements. قبل ما تضيف اتأكد إن الـ array مش مليانة (بتبقى مليانة لما `count == CAP`)، وقبل ما تشيل اتأكد إنها مش فاضية (بتبقى فاضية لما `count == 0`). في [[Lecture 4 - Stack]] هنبني الـ stack اللي على array بنفس الفكرة دي بالظبط.

---

## 7. الـ arrays كـ parameters للـ functions

الـ function اللي بتشتغل على array بتاخد اتنين parameters: الـ array وطولها. هنا `findMax` هي الـ algorithm بتاع القسم 3 بعد ما حطيناه في function، و`sum` هي الـ algorithm بتاع القسم 4:

```cpp
#include <iostream>

int findMax(const int a[], int n) {  // requires n >= 1
    int best = a[0];
    for (int i = 1; i < n; ++i)
        if (a[i] > best) best = a[i];
    return best;
}

int sum(const int a[], int n) {
    int total = 0;
    for (int i = 0; i < n; ++i)
        total += a[i];
    return total;
}

int main() {
    int a[] = {3, 5, 2};
    std::cout << findMax(a, 3) << " " << sum(a, 3);  // 5 10
}
```

لما تبعت array لـ function، الـ array مش بتتنسخ. الـ parameter المكتوب `const int a[]` بيبقى pointer من نوع `const int* a`، وبياخد الـ address بتاع أول element (اسم الـ array بيتحول للـ address ده زي ما شفنا في [[Lecture 1 - Pointers]]). وده بيترتب عليه حاجتين.

**الـ function محتاجة الطول لوحده.** الـ pointer اللي بيشاور على أول element مش بيقول بعده كام element، فعشان كده `findMax` بتاخد `n` كـ parameter تاني.

**الـ function بتشتغل على الـ array بتاعة الـ caller.** من غير `const`، الكتابة عن طريق `a` بتغيّر الـ elements بتاعة الـ caller:

```cpp
#include <iostream>

void doubleAll(int a[], int n) {
    for (int i = 0; i < n; ++i)
        a[i] *= 2;  // changes the caller's array
}

int main() {
    int a[] = {1, 2, 3};
    doubleAll(a, 3);
    std::cout << a[0] << " " << a[2];  // 2 6
}
```

الـ `const int a[]` بيمنع تغيير الـ elements عن طريق `a`. جوه `findMax`، الـ compiler مش هيقبل `a[0] = 1;`، إنما قراءة `a[0]` عادي. استخدم `const` كل ما الـ function تكون بتقرا الـ array بس.

> [!danger] جوه الـ function، الـ `sizeof` بيقيس حجم الـ pointer
> السطر `int n = sizeof(a) / sizeof(a[0]);` بيديك عدد الـ elements بس لو `a` في المكان ده array فعلًا. جوه function عندها parameter مكتوب `int a[]`، الـ `a` بيبقى pointer، فالقسمة في الحقيقة هي `sizeof(int*) / sizeof(int)`. على جهاز 64-bit عادي حجم الـ pointer بيبقى 8 bytes وحجم الـ `int` بيبقى 4، فقيمة `n` بتطلع `8 / 4 = 2` لأي array من نوع `int` مهما كان طولها. ابعت الطول في parameter لوحده بدل كده.

---

## 8. الـ arrays اللي ليها بعدين

### الصفوف والأعمدة

الـ **two-dimensional (2D) array** شكلها زي جدول. الـ `int matrix[2][3]` فيها صفين و3 أعمدة، و`matrix[row][column]` بيختار element واحد. العد في الاتنين indices بيبدأ من 0.

```cpp
#include <iostream>

int main() {
    int matrix[2][3] = {
        {1, 2, 3},
        {4, 5, 6}
    };
    std::cout << matrix[1][2];  // 6
}
```

| | العمود 0 | العمود 1 | العمود 2 |
|---|---:|---:|---:|
| **الصف 0** | 1 | 2 | 3 |
| **الصف 1** | 4 | 5 | 6 |

الـ element اللي هو `matrix[1][2]` في الصف رقم 1 (الصف التاني)، والعمود رقم 2 (العمود التالت)، وقيمته 6.

بس الـ memory مش جدول. الـ C++ بتخزن الـ 2D array بترتيب **row-major**، يعني الصف رقم 0 كله وبعده الصف رقم 1 كله في block واحد. الـ element اللي هو `[r][c]` بيبعد عن البداية بعدد elements يساوي `r * COLS + c`، و`COLS` هو عدد الأعمدة.

| الـ offset | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---:|---:|---:|---:|---:|---:|
| الـ element | `[0][0]` | `[0][1]` | `[0][2]` | `[1][0]` | `[1][1]` | `[1][2]` |
| القيمة | 1 | 2 | 3 | 4 | 5 | 6 |

الـ `matrix[1][2]` عند الـ offset اللي قيمته `1 * 3 + 2 = 5`، يعني في المكان السادس.

> [!tip] ترتيب الـ row-major زي ترتيب القراية بالإنجليزي
> اقرا الجدول كإنك بتقرا كلام بالإنجليزي، من الشمال لليمين في الصف رقم 0، وبعد كده انزل لأول الصف رقم 1. عشان تعدي صف كامل لازم تعرف طوله قد إيه، وعشان كده بترجع تحتاج عدد الأعمدة كل شوية.

### ليه لازم تحدد عدد الأعمدة لما تبعت 2D array لـ function؟

الـ function اللي بتاخد 2D array لازم تحدد عدد الأعمدة في الـ parameter نفسه، زي `const int a[][COLS]`، وتبعتلها عدد الصفوف في argument لوحده. هنا `display` بتطبع كل الصفوف، و`rowSum` بتجمع الـ elements بتاعة صف واحد:

```cpp
#include <iostream>

const int COLS = 3;

void display(const int a[][COLS], int rows) {
    for (int r = 0; r < rows; ++r) {
        for (int c = 0; c < COLS; ++c)
            std::cout << a[r][c] << " ";
        std::cout << "\n";
    }
}

int rowSum(const int a[][COLS], int r) {
    int sum = 0;
    for (int c = 0; c < COLS; ++c)
        sum += a[r][c];
    return sum;
}

int main() {
    int matrix[2][COLS] = {{1, 2, 3}, {4, 5, 6}};
    display(matrix, 2);               // 1 2 3, then 4 5 6
    std::cout << rowSum(matrix, 1);   // 4 + 5 + 6 = 15
}
```

جوه `display`، عشان تلاقي `a[r][c]` لازم تحسب `r * COLS + c`. الـ function متقدرش تحسبها من غير ما تعرف `COLS`، فلازم عدد الأعمدة يبقى جزء من الـ type بتاع الـ parameter. أما عدد الصفوف فممكن تسيبه فاضي، زي حجم الـ 1D array بالظبط لما بتبقى parameter، وتبعته لوحده في `rows`.

| الـ parameter | ينفع؟ | ليه؟ |
|---|---|---|
| `int a[][3]` | آه | عدد الأعمدة موجود |
| `int a[][]` | لأ | مفيش عدد أعمدة، فمش هتعرف تلاقي بداية الصف رقم 1 |
| `int a[2][]` | لأ | البعد **الأول** بس هو اللي ينفع تسيبه فاضي |

عشان كده لو الـ array مقاسها `2×4`، بتعمل declare للـ function كده `void show(const int a[][4], int rows);` وبتناديها كده `show(a, 2);`.

```cpp
int m[2][3] = {{1, 2, 3}, {4, 5, 6}};
std::cout << m[1][1];
```

> [!question]- اعمل trace: الـ `m[1][1]` بيبعد كام element عن البداية، والكود هيطبع إيه؟
> الـ offset بيساوي `1 * 3 + 1 = 4`. بتعدي التلات elements بتوع الصف رقم 0 وبعدهم element كمان. الـ element الخامس قيمته **5**.

---

## 9. الـ addresses والـ pointers

القسم ده مراجعة سريعة على [[Lecture 1 - Pointers]] اللي شرحنا فيها الـ pointers بالتفصيل (الـ null pointers والـ aliasing والـ pointer parameters). ومحتاجين الكلام ده هنا عشان `new` بيرجّع address.

كل variable ليه **قيمة** (إيه اللي متخزن فيه) و**address** (مكانه فين في الـ memory). الـ `&x` بيديك الـ address بتاع `x`. والـ **pointer** ده variable بيخزن address، و`*p` بيوصلك للـ object اللي في الـ address ده عشان تقراه أو تغيّره.

```cpp
#include <iostream>

int main() {
    int x = 45;
    int* p = &x;               // p stores the address of x
    std::cout << x << "\n";    // 45: the value
    std::cout << &x << "\n";   // the address, for example 0x7ffd5c3a1b2c
    std::cout << *p << "\n";   // 45: follow p to x
    *p = 20;                   // write into x through p
    std::cout << x << "\n";    // 20
}
```

```mermaid
flowchart LR
    p["p<br/>holds the address of x"] --> xv["x<br/>45, then 20"]
```

الـ address اللي بيتطبع بيتغيّر من run للتانية ومن جهاز للتاني، فمتستناش رقم معين.

الـ `*` ليها وظيفتين، ومكانها بيقولك أنهي واحدة فيهم:

| الكود | دور الـ `*` | المعنى |
|---|---|---|
| `int* p;` | Declaration | الـ `p` ده pointer لـ `int` |
| `*p = 20;` | Dereference | وصلني للـ `int` اللي `p` بيشاور عليه |

الكتابة عن طريق `*p` بتغيّر الحاجة اللي الـ pointer بيشاور عليها، مش الـ pointer نفسه. في `int k = 1; int* p = &k; *p = 2;`، الـ pointer اللي اسمه `p` لسه شايل الـ address بتاع `k`، و`k` نفسه هو اللي اتغيّر من 1 لـ 2. متعملش dereference لأي pointer غير لما يبقى بيشاور على object لسه valid.

---

## 10. الـ heap واستخدام `new` و`delete`

### نوعين من الـ storage

الـ local variables العادية (اللي مش مكتوب عليها `static`) ليها **automatic storage**، يعني بتتمسح لما الـ scope بتاعها يخلص. الـ compilers عادةً بتحطها على الـ **stack** (دي منطقة في الـ memory، غير الـ stack اللي هندرسها كـ ADT في [[Lecture 4 - Stack]]). ودي مشكلة للـ linked list في [[Lecture 3 - Linked List]]، عشان الـ nodes بتاعتها لازم تفضل موجودة بعد ما الـ function اللي عملتها تخلص، ومش بتعرف عددها إلا والبرنامج شغال.

الـ **free store**، اللي عادةً بنسميه الـ **heap**، بيحل المشكلة دي. الـ `new` بيعمل object هناك وبيرجّع الـ address بتاعه. والـ object بيفضل موجود لحد ما تحرره بـ `delete` (أو لحد ما الـ owner بتاعه يحرره بدالك، زي `unique_ptr` اللي شفناه في [[Lecture 1 - Pointers]]).

| | الـ stack (automatic storage) | الـ heap (الـ free store) |
|---|---|---|
| بيتعمل إزاي؟ | لما تعرّف local variable | بـ `new` |
| بيتمسح إمتى؟ | أوتوماتيك لما الـ scope بتاعه يخلص | بس لما تستخدم `delete` |

المثال ده بيوضح إن الـ **scope** (المكان في الكود اللي تقدر تستخدم فيه اسم الـ object) والـ **storage duration** (المدة اللي الـ object بيفضل موجود فيها) حاجتين مختلفتين:

```cpp
int* make() {
    int* p = new int(5);  // p's scope ends with this function
    return p;             // but the int it points to stays alive
}
```

الـ pointer الـ local اللي اسمه `p` بينتهي لما `make` ترجع، بس الـ `int` اللي على الـ heap بيفضل موجود. ولما ترجّع `p` انت كده بتسلّم الـ **ownership** للـ caller، عشان هو دلوقتي اللي شايل الـ address، ولازم يمسح الـ `int` عشان ميحصلش memory leak. ده عكس مثال الـ pointer اللي كان بيشاور على local variable في [[Lecture 1 - Pointers]]، اللي فيه الـ object انتهى واحنا لسه بنستخدم الـ pointer اللي بيشاور عليه.

### إزاي تعمل object بـ `new`

الـ `new int` بيعمل `int` واحد على الـ heap وبيرجّع الـ address بتاعه، وانت بتحتفظ بالـ address ده في pointer. بتستخدم الـ object عن طريق `*p`، ولما تخلص بتحرره بـ `delete p;`:

```cpp
#include <iostream>

int main() {
    int* p = new int;  // one int on the heap, value not set yet
    *p = 15;           // store 15
    std::cout << *p;   // 15: use it
    delete p;          // release it
    p = nullptr;       // clear the pointer
}
```

اقرا الخطوات بصوت عالي: احجز `int` واحد، خزن 15، استخدمه، حرره، فضّي الـ pointer. الـ `new int` بيسيب القيمة من غير ما يحددها، فلازم تديله قيمة قبل ما تقراه. أما `new int(15)` فبيعمله ويحط فيه 15 في خطوة واحدة.

### إزاي تستخدم `delete` صح

كل object بتعمله بـ `new` بتحرره مرة واحدة بالظبط بـ `delete` بعد آخر استخدام ليه. البرنامج ده بيعمل `int` شايل 8 وبيطبعه، وبعد كده بس بيحرره:

```cpp
#include <iostream>

int main() {
    int* number = new int(8);
    std::cout << *number;  // 8
    delete number;
    number = nullptr;
}
```

بعد `delete number;`، الـ `int` مبقاش موجود، والـ address القديم بتاعه مبقاش valid. ودي القواعد:

- استخدم `delete` مع object جاي من `new T`، و`delete[]` مع array جاية من `new T[n]` (القسم 11). والـ `free` بتستخدمها مع functions الحجز بتاعة C زي `malloc`، وأوعى تستخدمها مع `new` أو `new[]`.
- متقراش `*number` أبدًا بعد المسح. ده اسمه **use after free**.
- متمسحش نفس الـ allocation مرتين (ده اسمه **double delete**). الغلطتين دول undefined behavior.
- امسح بس اللي حجزته بـ `new`، وأوعى تعمل `delete` لـ address بتاع local variable.
- لو ضيّعت آخر pointer بيشاور على allocation من غير ما تحرره أو تسلّمه لـ owner تاني، ده اسمه **memory leak**. مبقاش فيه حاجة تقدر تحرره، فبيفضل محجوز لحد ما البرنامج يخلص. لو رجّعت الـ pointer زي ما `make()` بتعمل، انت كده بتسلّمه لحد تاني ومفيش leak.

الـ `delete` مع null pointer مش بيعمل حاجة. عشان كده بيفيدك إنك تكتب `number = nullptr;` بعد المسح: لو عملت `delete number;` تاني بالغلط مش هيحصل ضرر، و`if (number)` هيقولك صح إن مفيش حاجة.

مثال الـ debugging في الـ slides بيكسر القاعدة التانية:

```cpp
int* h = new int(9);
int* z = new int(5);
*z = *h + *z;      // 9 + 5 = 14
delete z;
std::cout << *z;   // BUG: use after delete
delete h;
```

> [!danger] ممكن الـ use after free يبان إنه شغال
> قراءة `*z` بعد `delete z;` دي undefined behavior. ممكن البرنامج يطبع 14 عشان الـ bytes القديمة لسه موجودة، أو يطبع garbage، أو يقع، والنتيجة ممكن تتغيّر من run للتانية. "طبع الرقم الصح" مش دليل على حاجة. الحل إنك تستخدم القيمة الأول وبعد كده تمسح.

بعد التصليح البرنامج بيقرا `*z` قبل المسح:

```cpp
#include <iostream>

int main() {
    int* h = new int(9);
    int* z = new int(5);
    *z = *h + *z;      // 14
    std::cout << *z;   // 14: read before deleting
    delete z;
    z = nullptr;
    delete h;
    h = nullptr;
}
```

لما تخلي الـ pointer قيمته `nullptr`، انت بتفضّي الـ pointer ده بس. هنا `q` ده pointer تاني بيشاور على نفس الـ `int`:

```cpp
int* p = new int(4);
int* q = p;
delete p;
p = nullptr;
if (q)
    std::cout << *q;
```

> [!question]- هل الـ `if (q)` بيخلي قراءة `*q` آمنة هنا؟
> لأ. الـ `q` لسه شايل الـ address القديم، فهو مش null والشرط بيتحقق، بس الـ `int` اللي بيشاور عليه اتمسح. قراءة `*q` كده use after free. أي نسخة من الـ address بعد المسح بتبقى dangling، ففضّي `q` كمان (`q = nullptr;`) أو متحتفظش بالنسخة أصلًا.

---

## 11. الـ dynamic arrays

الـ array اللي حجمها ثابت زي `int a[5];` الـ capacity بتاعتها 5 حتى لو احتجت أكتر من كده بعدين. مع الـ **dynamic array** بتختار الـ capacity والبرنامج شغال:

```cpp
int n = 10;
int* a = new int[n];  // n ints, chosen at run time
```

لما `n > 0`، الـ `new int[n]` بيرجّع الـ address بتاع أول element، وساعتها `a[i]` بيشتغل مع الـ pointer زي ما بيشتغل مع الـ array بالظبط (عشان `a[i]` هو `*(a + i)`). الـ pointer مش عارف بيشاور على كام element، فاحتفظ بـ `n` جنبه زي ما عملنا مع الـ array parameters في القسم 7. (ينفع كمان تكتب `new int[0]`، بس الـ block مفيهوش elements فمفيش حاجة تقراها، وبرضه محتاج `delete[]`.)

```cpp
#include <iostream>

int main() {
    int n = 4;
    int* a = new int[n]{2, 4, 6, 8};
    for (int i = 0; i < n; ++i)
        std::cout << a[i] << " ";  // 2 4 6 8
    delete[] a;
    a = nullptr;
}
```

الأقواس المعقوفة بعد `new int[n]` بتحدد القيم الابتدائية:

| الـ expression | القيم الابتدائية |
|---|---|
| `new int[4]` | مش محددة، ادي الـ elements قيم قبل ما تقراها |
| `new int[4]{}` | كلها أصفار: `0 0 0 0` |
| `new int[4]{2, 4}` | القيم المكتوبة والباقي أصفار: `2 4 0 0` |

المثال المحلول في الـ slides بيخزن 1 و2 و3 في dynamic array حجمها 3 وبيجمعهم:

```cpp
#include <iostream>

int main() {
    int n = 3;
    int* a = new int[n]{1, 2, 3};
    int sum = 0;
    for (int i = 0; i < n; ++i)
        sum += a[i];
    std::cout << sum;  // 6
    delete[] a;
    a = nullptr;
}
```

القاعدة الأساسية إن كل شكل من `new` ليه شكل `delete` بيقابله:

| حجزت بإيه؟ | تحرر بإيه؟ |
|---|---|
| `new int` أو `new int(8)` | `delete p;` |
| `new int[n]` | `delete[] p;` |
| `int a[5];` (local) | ولا حاجة، بتتحرر أوتوماتيك |

> [!warning] استخدام `delete` مع array غلط
> الـ compiler بيقبل `int* p = new int[3]; delete p;`، بس ده undefined behavior. الـ `delete` معمول لـ object واحد، والـ `delete[]` لـ array كاملة. بص الـ pointer خد الـ memory بتاعته إزاي: لو فيه أقواس مربعة في الـ `new` يبقى فيه أقواس مربعة في الـ `delete`.

حتى الـ dynamic array متقدرش تكبر في مكانها. أول ما `new int[n]` يرجع، الـ block ده فيه بالظبط `n` مكان، والـ memory اللي بعده على طول ممكن تكون بتاعة حاجة تانية. التكبير محتاج block جديد، وده موضوع القسم الجاي.

---

## 12. تغيير حجم الـ dynamic array

### انسخ واستبدل

عشان "تكبّر" array، بتعمل واحدة أكبر وتنقل فيها:

1. احجز block أكبر.
2. انسخ الـ elements فيه.
3. امسح الـ block القديم.
4. خلي الـ pointer القديم يشاور على الـ block الجديد.

```cpp
#include <iostream>

int main() {
    int oldSize = 3, newSize = 6;
    int* a = new int[oldSize]{3, 5, 7};
    int* bigger = new int[newSize]{};  // 1. six zeros
    for (int i = 0; i < oldSize; ++i)
        bigger[i] = a[i];              // 2. copy
    delete[] a;                        // 3. release the old block
    a = bigger;                        // 4. a now points to the new block
    for (int i = 0; i < newSize; ++i)
        std::cout << a[i] << " ";      // 3 5 7 0 0 0
    delete[] a;
}
```

| الخطوة | الـ block القديم | الـ block الجديد | `a` بيشاور على إيه؟ |
|---|---|---|---|
| البداية | `{3, 5, 7}` | | القديم |
| 1. احجز | `{3, 5, 7}` | `{0, 0, 0, 0, 0, 0}` | القديم |
| 2. انسخ | `{3, 5, 7}` | `{3, 5, 7, 0, 0, 0}` | القديم |
| 3. `delete[] a` | اتحرر | `{3, 5, 7, 0, 0, 0}` | memory اتحررت (dangling) |
| 4. `a = bigger` | اتحرر | `{3, 5, 7, 0, 0, 0}` | الجديد |

```mermaid
flowchart LR
    a["a"] -.->|before| old["old block<br/>3 5 7"]
    a ==>|after| big["new block<br/>3 5 7 0 0 0"]
    bigger["bigger"] --> big
```

الترتيب ده ليه سبب:

- **انسخ قبل ما تمسح.** بعد `delete[] a;` الـ elements القديمة مبقتش موجودة.
- **امسح قبل ما تغيّر قيمة الـ pointer.** لو كتبت `a = bigger;` الأول، هتضيّع النسخة الوحيدة من الـ address بتاع الـ block القديم وهيحصل memory leak. ولو كتبت `a = bigger; delete[] a;` يبقى أوحش، عشان كده بتمسح الـ block الجديد وبتسيب `a` وهو dangling.

### Function لتغيير الحجم

الـ slides بتجمع الخطوات في function بتضاعف حجم الـ array:

```cpp
#include <iostream>

void extendArray(int*& a, int& size) {
    int newSize = size * 2;
    int* b = new int[newSize]{};
    for (int i = 0; i < size; ++i)
        b[i] = a[i];
    delete[] a;
    a = b;
    size = newSize;
}

int main() {
    int size = 2;
    int* a = new int[size]{4, 5};
    extendArray(a, size);
    for (int i = 0; i < size; ++i)
        std::cout << a[i] << " ";  // 4 5 0 0
    delete[] a;
}
```

**ليه `int*&`؟** عشان الـ function لازم تغيّر الـ pointer بتاع الـ caller. لو استخدمت parameter من نوع `int*` عادي، السطر `a = b;` هيغيّر النسخة اللي عند الـ function بس، والـ caller هيفضل شايل الـ address بتاع الـ block اللي `delete[] a;` لسه محرره (شفنا نفس الفرق بين `int*` و`int*&` في [[Lecture 1 - Pointers]]). **وليه `int&` مع `size`؟** عشان قيمة `size` عند الـ caller كمان تبقى الحجم الجديد.

الـ function بتعتمد على حاجتين مش بتختبرهم: لازم `a` يكون الـ owner بتاع array على الـ heap محجوزة بـ `new[]` وأول `size` من الـ elements بتوعها واخدين قيم، ولازم ناتج `size * 2` يقدر يتخزن في `int`.

وفيه حالة كمان المضاعفة مش بتحلها. لما `size` يبقى 0، قيمة `newSize` هتبقى `0 * 2 = 0`، فالـ array مش هتكبر أبدًا. لو الـ function ممكن تبدأ بـ array فاضية، لازم تتعامل مع الحالة دي لوحدها، زي إنك "تكبّر من 0 لـ 1".

```cpp
int size = 3;
int* a = new int[size]{10, 20, 30};
extendArray(a, size);
```

> [!question]- اعمل trace: إيه اللي متخزن في `a` و`size` بعد الـ call؟
> قيمة `newSize` هي 6، و`b` بيبدأ بـ `{0, 0, 0, 0, 0, 0}`. الـ loop بتنسخ 10 و20 و30، فبتوصل لـ `{10, 20, 30, 0, 0, 0}`. الـ block القديم بيتمسح، و`a` عند الـ caller دلوقتي بيشاور على الـ block بتاع `b`، وقيمة `size` بقت **6**.

### الـ size والـ capacity

الـ `extendArray` بتعتبر كل مكان فيه element، فبتنسخ كل الأماكن اللي عددها `size` وبتسمي الطول الجديد `size`. أغلب الـ arrays اللي بتكبر بتحتفظ برقمين، هما نفس الرقمين بتوع الـ array اللي جزء منها بس مستخدم في القسم 6:

- الـ **capacity** هي عدد الأماكن في الـ block.
- الـ **size** هو عدد الأماكن اللي فيها elements فعلًا.

بتضيف في الآخر عند الـ index اللي قيمته `size` طول ما `size < capacity`. ومبتكبّرش الـ block إلا لما تيجي تضيف وتلاقي الـ array مليانة (`size == capacity`). ساعتها بتضاعف الـ capacity وبتنسخ بس الـ elements الفعلية اللي عددها `size`. بعد التكبير، `size` بيفضل زي ما هو و`capacity` بس هي اللي بتزيد، والإضافة اللي بعدها بتزوّد `size` بـ 1.

المضاعفة بتقلل عدد مرات التكبير. لو كل مرة بتكبّر فيها زوّدت مكان واحد بس، أول ما الـ array تتملي كل إضافة بعد كده هتنسخ الـ elements كلها. إنما مع المضاعفة، لما تكبّر من 4 لـ 8، الأربع إضافات اللي بعد كده مش هتنسخ أي حاجة.

### الـ pointers التانيين اللي بيشاوروا جوه الـ block القديم

تغيير الحجم بينقل الـ elements لـ address جديد. الـ `a` بيتحدث، بس أي pointer تاني احتفظت بيه بيشاور جوه الـ block القديم بيفضل شايل address قديم:

```cpp
int* first = a;      // saved before the resize
extendArray(a, size);
// first now points into the deleted block
first = a;           // recompute it from the new a
```

> [!danger] الـ pointers اللي احتفظت بيهم قبل تغيير الحجم بيبقوا dangling بعده
> بعد ما `delete[]` يحرر الـ block القديم، أي pointer بيشاور جواه (زي `first`، أو ناتج `a + 2` لو خزنته في variable، وهكذا) بيبقى dangling، مع إن مفيش حاجة غيّرته. والقراءة عن طريق أي واحد فيهم use after free. بعد تغيير الحجم احسب الـ pointer اللي احتفظت بيه من تاني من الـ pointer بتاع الـ array بعد ما اتحدث، بشرط إن الـ element بتاعه يفضل موجود في الـ block الجديد (التصغير ممكن يشيله).

### الـ `std::vector` بيعملك ده كله

لما تكتب خطوات التكبير والنسخ والمسح بإيدك، بتتعلم الـ array اللي بتكبر بتشتغل إزاي، وعشان تشوف كل خطوة، الـ data structures في الكورس ده بتستخدم raw arrays وpointers. في الشغل الفعلي، كل ما تحتاج array حجمها بيتغيّر، الأحسن تستخدم `std::vector` من الـ standard library (من `<vector>`). هو بيحتفظ بالـ size والـ capacity، وبيكبّر نفسه لما يتملي، وعارف طوله، وبيحرر الـ memory بتاعته أوتوماتيك.

```cpp
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {3, 5, 7};
    v.push_back(9);  // grows by itself when it is full
    for (std::size_t i = 0; i < v.size(); ++i)  // std::size_t is the unsigned type v.size() returns
        std::cout << v[i] << " ";  // 3 5 7 9
}   // v releases its memory here
```

لما `push_back` تحتاج مساحة أكبر من الـ capacity، الـ vector بيحجز block جديد وبينقل الـ elements بتاعته هناك، فالـ pointers والـ references اللي بيشاوروا على الـ elements دي بيبقوا dangling لنفس السبب اللي فوق. ولو فيه مكان للإضافة جوه الـ capacity الحالية، مفيش حاجة بتتنقل والـ pointers دول بيفضلوا valid.

---

## الـ Cheat sheet

- الـ **data structure** هي إزاي بتنظم الـ data، والـ **algorithm** هو سلسلة محدودة من الخطوات. الـ **ADT** بيحدد العمليات بتعمل إيه (الاتفاق)، من غير ما يحدد طريقة التخزين. الـ ADT بتاع الـ stack فيه `push` و`pop` و`top`. لو ناديت `push(3)` وبعدها `push(7)` وبعدها `pop()`، هيفضل `[3]` والـ 7 هي اللي هتتشال.
- **عشان تلاقي أكبر قيمة** ابدأ بـ `maximum = a[0]`، ولف من `i = 1` لحد `n - 1`، وغيّر القيمة لما `a[i] > maximum`. أوعى تبدأ بـ 0 (هتفشل لو كل القيم سالبة). لازم `n >= 1`، والمقارنة الـ strict بـ `>` بتحتفظ بأول مكان لو فيه تعادل.
- **أنواع الـ errors**: syntax (الـ compiler بيرفض الكود)، وlinker (عملت declare لحاجة من غير ما تكتب الـ definition بتاعتها)، وruntime (البرنامج بيقع)، وlogical (بيشتغل بس الإجابة غلط).
- الـ **arrays** فيها elements من نفس الـ type جنب بعض، والـ indices من `0` لحد `n - 1`. مفيش مراجعة للحدود (`a[n]` ده undefined behavior). الـ `a[i]` بيحتاج حسبة واحدة، عشان كده الوصول بالـ index سريع.
- **لو جزء بس من الـ array مستخدم**، عندك `count` من الـ elements في capacity ثابتة. ضيف في الآخر بـ `a[count++] = x;` لو `count < CAP`، وشيل آخر element بـ `x = a[--count];` لو `count > 0`.
- **لما تبعت array لـ function**، الـ `int a[]` هو في الحقيقة `int* a`. ابعت الطول لوحده. الـ `const int a[]` بيخلي الـ elements للقراية بس، و`sizeof(a)` جوه الـ function بيديك حجم الـ pointer.
- الـ **2D arrays** بتوصل للـ elements بتاعتها بـ `m[row][col]`، وبتتخزن بترتيب row-major. الـ element اللي هو `[r][c]` عند الـ offset اللي قيمته `r * COLS + c`. لازم تحدد عدد الأعمدة في الـ parameters، فينفع `int a[][3]`، ومينفعش `int a[][]` ولا `int a[2][]`.
- الـ **pointers**: الـ `&x` بيديك الـ address، و`int* p = &x;` بيخزنه، و`*p` بيقرا `x` أو بيكتب فيه. في الـ declaration الـ `*` بتعرّف pointer، وفي الـ expression بتعمل dereference.
- على الـ **heap**، أي object بتعمله بـ `new` بيفضل موجود لحد `delete`. الـ local variables بتنتهي مع نهاية الـ scope. الـ scope والـ storage duration حاجتين مختلفتين.
- **كل شكل واللي بيقابله**: `new T` معاه `delete p;`، و`new T[n]` معاه `delete[] p;`. بعد المسح اكتب `p = nullptr;` (الـ `delete` لـ null pointer مش بيعمل حاجة). أوعى تقرا بعد المسح، أو تمسح مرتين، أو تضيّع آخر pointer من غير ما تمسح اللي بيشاور عليه أو تسلّمه لحد تاني (عشان ميحصلش leak).
- الـ **dynamic array** بتحجزها بـ `int* a = new int[n]{};` (الأقواس `{}` بتملاها أصفار). ومش بتكبر في مكانها.
- **تغيير الحجم**: احجز block أكبر، انسخ، امسح القديم بـ `delete[]`، وخلي الـ pointer يشاور على الجديد، بالترتيب ده. الـ function اللي بتغيّر الحجم بتاخد `int*&`. ضعف الصفر صفر. لما تضيف في الآخر، متكبّرش إلا لو `size == capacity`. الـ pointers اللي احتفظت بيهم وبيشاوروا جوه الـ block القديم بيبقوا dangling. في الشغل الفعلي، `std::vector` بيعملك ده كله.

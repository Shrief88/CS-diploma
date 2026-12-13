---
tags: [cs505, cpp, pointers, problem-solving]
course: "CS505"
lecture: 1
date: 2026-12-10
source_hash: 7f09db350cc8
---
# المحاضرة 1: حل المسائل

## الـ Practice sheet

### Q1: تتبّع اتنين pointers بيعملوا aliasing

> "بعد كل سطر عليه رقم، اكتب قيم `a` و`b`، وكل pointer بيشاور على إيه."

```cpp
#include <iostream>

int main() {
    int a = 4, b = 9;
    int* p = &a;
    int* q = p;
    *q += 3;      // 1
    q = &b;       // 2
    *p = *q - 2;  // 3
    p = q;        // 4
    *p += a;      // 5
    std::cout << a << " " << b;  // 7 16
}
```

استخدم الحركتين اللي في الـ tip اللي اسمه "صندوقين وسهم" في [[Lecture 1 - Pointers]]: الـ assignment لـ `p` أو `q` بيحرّك سهم، والـ assignment عن طريق `*p` أو `*q` بيغيّر قيمة. وقبل سطر 1، السطر `q = p` بيخلي `q` الـ alias بتاع `a`.

| السطر | الـ Statement | `a` | `b` | `p` بيشاور على | `q` بيشاور على |
|---|---|---:|---:|---|---|
| البداية | | 4 | 9 | `a` | `a` |
| 1 | `*q += 3;` | 7 | 9 | `a` | `a` |
| 2 | `q = &b;` | 7 | 9 | `a` | `b` |
| 3 | `*p = *q - 2;` | 7 | 9 | `a` | `b` |
| 4 | `p = q;` | 7 | 9 | `b` | `b` |
| 5 | `*p += a;` | 7 | 16 | `b` | `b` |

سطر 3 بيقرا `*q` (اللي هو `b`، يعني 9) وبيكتب `9 - 2 = 7` في `a`، اللي كان فيه 7 أصلًا، فمفيش حاجة باينة بتتغير. وسطر 5 بيكتب في `b`، عشان سطر 4 حرّك `p` لـ `b`، فيبقى `9 + 7 = 16`.

البرنامج بيخلص و`a = 7`، و`b = 16`، والـ pointers الاتنين على `b`.

### Q2: الـ pointer arithmetic على array

> "عندك `int a[] = {3, 5, 7, 9, 11};`، و`int* p = a + 1;`، و`int* q = a + 4;`. نفّذ `*p = *q - *(p + 1); ++p; --q;`. اكتب الـ array في الآخر، و`q - p`، و`*p + *q`. وبعدين اكتب loop بالـ pointers بس بتجمع الـ elements من `p` لحد `q`، و`q` نفسه معاهم."

`p` بيبدأ عند الـ index رقم 1، و`q` عند الـ index رقم 4. وزي ما قسم "الـ arrays والـ pointer arithmetic" في [[Lecture 1 - Pointers]] بيشرح، `*(p + 1)` هو الـ element اللي بعد `p` بواحد (الـ index رقم 2)، مش `*p + 1`.

| الخطوة | التأثير | الـ Array | الـ index بتاع `p` | الـ index بتاع `q` |
|---|---|---|---:|---:|
| البداية | | `{3, 5, 7, 9, 11}` | 1 | 4 |
| `*p = *q - *(p + 1);` | `a[1] = 11 - 7 = 4` | `{3, 4, 7, 9, 11}` | 1 | 4 |
| `++p;` | `p` بيتحرك للـ index رقم 2 | `{3, 4, 7, 9, 11}` | 2 | 4 |
| `--q;` | `q` بيتحرك للـ index رقم 3 | `{3, 4, 7, 9, 11}` | 2 | 3 |

يبقى الـ array في الآخر `{3, 4, 7, 9, 11}`، و`q - p = 3 - 2 = 1`، يعني element واحد، و`*p + *q = 7 + 9 = 16`.

وعشان الجمع يشمل `q`، الـ pointer اللي الـ loop بتقف عنده لازم يكون بعد `q` بواحد، فالـ loop بتقارن بـ `q + 1`:

```cpp
#include <iostream>

int main() {
    int a[] = {3, 5, 7, 9, 11};
    int* p = a + 1;
    int* q = a + 4;
    *p = *q - *(p + 1);
    ++p;
    --q;

    int sum = 0;
    for (int* it = p; it != q + 1; ++it)
        sum += *it;

    std::cout << (q - p) << " " << (*p + *q) << " " << sum;  // 1 16 16
}
```

الـ loop بتعدّي على الـ indices رقم 2 و3، فـ `sum` بيبقى `7 + 9 = 16`. و`q + 1` هو الـ index رقم 4، وده element حقيقي هنا، بس الـ loop كانت هتفضل صح حتى لو `q` كان آخر element، عشان الـ one-past pointer مسموح تقارن بيه من غير ما تعمله dereference.

### Q3: تغيير الـ pointer جوه function

> "الـ caller بيشغّل `int x = 6, y = 10; int* p = &x; move(p, &y); *p += 2;`. ولو عندك `void move(int* p, int* target) { *p += 3; p = target; }`، احسب القيم النهائية لـ `x` و`y`، وقول `p` بيشاور على إيه. وبعدين غيّر بس الـ parameter declaration اللي محتاجه عشان آخر جمع يأثر على `y`، واعمل trace للـ call بعد التعديل."

**النسخة الأصلية.** الـ parameter اللي هو `p` نسخة من الـ pointer بتاع الـ caller (شوف "الـ pointers كـ function parameters" في [[Lecture 1 - Pointers]]). و`*p += 3` بيكتب في `x` عن طريق النسخة. و`p = target` بيحرّك النسخة بس، واللي بتتمسح لما `move` ترجع.

```cpp
#include <iostream>

void move(int* p, int* target) {
    *p += 3;
    p = target;  // moves the local copy only
}

int main() {
    int x = 6, y = 10;
    int* p = &x;
    move(p, &y);
    *p += 2;
    std::cout << x << " " << y << " " << (p == &x);  // 11 10 1
}
```

| الخطوة | `x` | `y` | الـ `p` بتاع الـ caller | الـ `p` اللي في الـ parameter |
|---|---:|---:|---|---|
| الـ call بتاع `move(p, &y)` | 6 | 10 | `x` | `x` |
| `*p += 3;` | 9 | 10 | `x` | `x` |
| `p = target;` | 9 | 10 | `x` | `y` |
| الرجوع، وبعدين `*p += 2;` | 11 | 10 | `x` | اختفى |

الحالة في الآخر: `x = 11`، و`y = 10`، و`p` لسه بيشاور على `x`.

**النسخة المعدّلة.** غيّر أول parameter لـ `int*& p`. دلوقتي الـ parameter بقى اسم تاني للـ pointer بتاع الـ caller، فـ `p = target` بيحرّك الـ pointer بتاع الـ caller لـ `y`.

```cpp
#include <iostream>

void move(int*& p, int* target) {
    *p += 3;
    p = target;  // moves the caller's pointer
}

int main() {
    int x = 6, y = 10;
    int* p = &x;
    move(p, &y);
    *p += 2;
    std::cout << x << " " << y << " " << (p == &y);  // 9 12 1
}
```

| الخطوة | `x` | `y` | الـ `p` بتاع الـ caller |
|---|---:|---:|---|
| الـ call بتاع `move(p, &y)` | 6 | 10 | `x` |
| `*p += 3;` | 9 | 10 | `x` |
| `p = target;` | 9 | 10 | `y` |
| الرجوع، وبعدين `*p += 2;` | 9 | 12 | `y` |

الحالة في الآخر: `x = 9`، و`y = 12`، و`p` بيشاور على `y`.

### Q4: رجّع الـ address بتاع أكبر element

> "فيه function بتدوّر على أكبر element عن طريق إنها تخزن قيمته في local variable اسمه `best` وترجّع `&best`. اكتبها من جديد كـ `int* findMax(int* first, int n)` عشان الـ caller يقدر يعدّل أول ظهور للـ maximum في الـ array الأصلية عن طريق الـ pointer اللي رجع. ورجّع `nullptr` لو الـ array فاضية. ووضّح الـ array هتبقى إزاي لما الـ caller يخلي الـ element اللي رجع بصفر في `{4, 9, 2, 9}`."

النسخة الأصلية فيها مشكلتين. `&best` هو الـ address بتاع local variable، فالـ caller بياخد dangling pointer (شوف "ترجيع الـ pointers وعمر الـ objects" في [[Lecture 1 - Pointers]]). وحتى لو `best` فضل عايش، فهو *نسخة* من الـ maximum، فالكتابة عن طريقه عمرها ما كانت هتغيّر الـ array.

الحل إنك تحتفظ بـ pointer لأكبر element بدل قيمته. الـ pointer ده بيشاور جوه الـ array بتاعة الـ caller، واللي بتعيش أكتر من الـ call.

الـ contract بتاع الـ function إن `n >= 0`، ولما `n > 0` يبقى `first` بيشاور على `n` من الـ elements على الأقل. و`findMax` متقدرش تتأكد من ده بنفسها، فالـ caller هو اللي لازم يضمنه.

```cpp
#include <iostream>

// requires n >= 0, and first pointing to at least n elements
int* findMax(int* first, int n) {
    if (n == 0) return nullptr;  // no elements, no maximum
    int* best = first;
    for (int* it = first + 1; it != first + n; ++it)
        if (*it > *best) best = it;  // strict >: keep the first maximum
    return best;
}

int main() {
    int a[] = {4, 9, 2, 9};
    int* m = findMax(a, 4);
    if (m) *m = 0;
    for (int* it = a; it != a + 4; ++it)
        std::cout << *it << " ";  // 4 0 2 9
}
```

| الـ index بتاع `it` | `*it` | `*it > *best`؟ | الـ index بتاع `best` بعدها |
|---:|---:|---|---:|
| البداية | | | 0 (القيمة 4) |
| 1 | 9 | آه، `9 > 4` | 1 |
| 2 | 2 | لأ | 1 |
| 3 | 9 | لأ، `9 > 9` قيمتها false | 1 |

`findMax` بترجّع `&a[1]`. ولو استخدمت `>=` بدل `>`، التعادل عند الـ index رقم 3 كان هياخد مكانه، والـ function كانت هترجّع *آخر* maximum. ولما تعمل `*m = 0` النتيجة بتبقى `{4, 0, 2, 9}`.

### Q5: انقل كمية بين اتنين objects

> "عندك `struct Counter { int value; };` و`Counter items[] = {{3}, {7}, {5}};`، اكتب `void transfer(Counter* from, Counter* to, int amount)`. الـ transfer ينجح بس لما الـ pointers الاتنين يكونوا valid، ويشاوروا على objects مختلفة، والكمية الموجبة تكون موجودة في المصدر. اعمل trace للقيم بعد ما تنقل 4 من الـ index رقم 1 للـ index رقم 0، وبعدين تحاول تنقل 6 من الـ index رقم 1 للـ index رقم 2."

الـ `Counter` ده هو الـ `struct` العادي بتاع الـ sheet، مش الـ class اللي فيها private member من المحاضرة. كل شرط في السؤال بيتحول لاختبار واحد، والـ function بترجع بدري لو أي واحد فيهم فشل:

| الشرط | الاختبار اللي بيرفضه |
|---|---|
| الـ pointers الاتنين مش null | `!from` أو `!to` (قيمته null) |
| objects مختلفة | `from == to` (نفس الـ address) |
| الكمية موجبة | `amount <= 0` |
| الكمية موجودة | `amount > from->value` |

```cpp
#include <iostream>

struct Counter {
    int value;
};

void transfer(Counter* from, Counter* to, int amount) {
    if (!from || !to || from == to || amount <= 0 ||
        amount > from->value)
        return;  // reject without changing anything
    from->value -= amount;
    to->value += amount;
}

int main() {
    Counter items[] = {{3}, {7}, {5}};
    transfer(&items[1], &items[0], 4);
    transfer(&items[1], &items[2], 6);
    for (Counter* it = items; it != items + 3; ++it)
        std::cout << it->value << " ";  // 7 3 5
}
```

اختبار الـ pointer بيقولك بس إذا كان الـ pointer قيمته `nullptr`. ومش هيقدر يقولك إذا كان الـ `Counter` لسه موجود، فـ `transfer` بتفترض إن كل argument مش null بيشاور على `Counter` عايش. وبتفترض كمان إن `to->value + amount` يكفي في `int`.

اختبار `from == to` بيقارن الـ addresses، مش القيم. اتنين counters شايلين 5 الاتنين برضه objects مختلفة، أما `transfer(&items[0], &items[0], 2)` فبتبعت نفس الـ object مرتين وبتترفض، عشان مفيش اتنين counters أصلًا يتنقل بينهم حاجة.

| الـ Call | الاختبارات | `items` بعدها |
|---|---|---|
| البداية | | `{3, 7, 5}` |
| `transfer(&items[1], &items[0], 4)` | كلها نجحت، `4 <= 7` | `{7, 3, 5}` |
| `transfer(&items[1], &items[2], 6)` | فشل، `6 > 3` | `{7, 3, 5}` |

أول call بتنقل 4 من الـ index رقم 1 للـ index رقم 0. والتانية بتترفض عشان الـ index رقم 1 بقى فيه 3 بس، فالـ array بتفضل `{7, 3, 5}`.

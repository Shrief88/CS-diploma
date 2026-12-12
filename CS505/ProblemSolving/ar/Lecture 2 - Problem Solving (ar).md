---
tags: [cs505, cpp, arrays, problem-solving]
course: "CS505"
lecture: 2
date: 2026-12-10
source_hash: 53c973647f74
---
# المحاضرة 2: حل المسائل

## الـ Practice sheet

### Q6: دوّر على الصف اللي مجموعه أكبر

> "اكتب `int bestRow(const int a[][3], int rows)` عشان ترجّع الـ index بتاع الصف اللي مجموعه أكبر. لو أكتر من صف ليهم نفس أكبر مجموع، رجّع أول index فيهم. لو مفيش صفوف، رجّع `-1`. تتبّع مجموع كل صف والقيمة اللي هترجع لو الـ array هي `{{-2, 4, 1}, {5, -4, 2}, {0, 1, 1}}`."

ده نفس الـ algorithm اللي بندوّر بيه على أكبر قيمة في [[Lecture 2 - Elementary Data Structures]]، بس هنا بنطبّقه على مجاميع الصفوف وبنتتبّع الـ index بدل القيمة.

```cpp
#include <iostream>

int bestRow(const int a[][3], int rows) {
    int best = -1;          // -1 means "no row yet"
    long long bestSum = 0;
    for (int i = 0; i < rows; ++i) {
        long long sum = static_cast<long long>(a[i][0]) + a[i][1] + a[i][2];
        if (best == -1 || sum > bestSum) {
            best = i;
            bestSum = sum;
        }
    }
    return best;
}

int main() {
    int a[3][3] = {{-2, 4, 1}, {5, -4, 2}, {0, 1, 1}};
    std::cout << bestRow(a, 3);  // 0
}
```

- بنحدّد عدد الأعمدة في الـ parameter نفسه (`[][3]`) عشان الـ function لازم تحسب كل صف بيبدأ فين، وعدد الصفوف بييجي في `rows`.
- بنبدأ `bestSum` بـ 0 مؤقتًا بس. الشرط `best == -1` بيقبل أول صف مهما كان مجموعه وبيحط المجموع ده مكان الـ 0. لو اكتفينا بـ `sum > bestSum` من غير ما نختبر إذا كان ده أول صف، الحل هيفشل لو مجاميع الصفوف كلها سالبة، عشان مفيش مجموع أكبر من 0 وساعتها الـ function هترجّع `-1`. دي نفس غلطة إنك تبدأ أكبر قيمة بـ 0.
- لما `rows == 0`، الـ loop مش هتشتغل خالص، فالـ function هترجّع `-1`.
- المقارنة بـ `>` بس بتخلّينا نحتفظ بأول صف في حالة التعادل.
- بنحسب المجموع بـ `long long` عشان لما نجمع 3 قيم كبيرة من النوع `int` ميحصلش overflow. الـ `static_cast<long long>` بيحوّل أول قيمة، والاتنين التانيين بيتحوّلوا لنفس النوع.

| `i` | الصف | المجموع | هل `sum > bestSum`؟ | `best` | `bestSum` |
|---:|---|---:|---|---:|---:|
| البداية | | | | `-1` | 0 |
| 0 | `{-2, 4, 1}` | 3 | أول صف، فبناخده | 0 | 3 |
| 1 | `{5, -4, 2}` | 3 | لأ (3 مش أكبر من 3) | 0 | 3 |
| 2 | `{0, 1, 1}` | 2 | لأ | 0 | 3 |

مجاميع الصفوف هي 3 و3 و2، والـ `bestRow` بترجّع **0** عشان الصفين 0 و1 متعادلين وبناخد الأول.

### Q7: كبّر dynamic array

> "اكتب `void grow(int*& data, int size, int& capacity)` عشان تضاعف الـ capacity بتاعة dynamic array وتحافظ على أول `size` من عناصرها. لو الـ capacity القديمة بصفر، خلّيها واحد. افترض إن `0 <= size <= capacity` وإن `data` يا إما هو اللي مالك الـ allocation القديم يا إما قيمته null. تتبّع الـ size والـ capacity والعناصر المتخزّنة لما نكبّر الـ array المليانة `{8, 1, 6}` وبعد كده الـ caller يضيف 4 في الآخر."

الـ `grow` بتعمل resize بالنسخ والاستبدال زي ما شفنا في [[Lecture 2 - Elementary Data Structures]]، بس هنا بنفصل الـ size عن الـ capacity.

```cpp
#include <iostream>

void grow(int*& data, int size, int& capacity) {
    int next = capacity == 0 ? 1 : capacity * 2;
    int* larger = new int[next];
    for (int i = 0; i < size; ++i)
        larger[i] = data[i];  // copy only the real elements
    delete[] data;            // does nothing when data is nullptr
    data = larger;
    capacity = next;
}

int main() {
    int size = 3, capacity = 3;
    int* data = new int[capacity]{8, 1, 6};

    if (size == capacity)       // full: make room first
        grow(data, size, capacity);
    data[size++] = 4;           // append

    for (int i = 0; i < size; ++i)
        std::cout << data[i] << " ";  // 8 1 6 4
    std::cout << "\nsize " << size << ", capacity " << capacity;  // size 4, capacity 6
    delete[] data;
}
```

- الـ `int*& data` بيخلّي `grow` تقدر تحرّك الـ pointer بتاع الـ caller عشان يشاور على الـ block الجديد، والـ `int& capacity` بيخلّيها توصّل للـ caller قيمة الـ capacity الجديدة. بنبعت `size` بالـ value عشان تكبير الـ array مش بيغيّر عدد العناصر اللي فيها.
- الـ loop بتنسخ عدد عناصر قدّ `size`، مش قدّ `capacity`، عشان بعد ما تعدّي عدد أماكن قدّ `size`، الباقي مفيهوش عناصر.
- الـ `grow` بتفترض إن الـ input سليم. لو `data` قيمته `nullptr`، لازم `size` يبقى 0 عشان مفيش حاجة تتنسخ. غير كده، `data` بيملك array محجوزة بـ `new[]` وأول `size` من عناصرها واخدين قيم ابتدائية.
- لما الـ capacity تبقى 0، ممكن `data` يبقى `nullptr`. الـ loop مش هتشتغل عشان `size` كمان قيمته 0، و`delete[] nullptr` مش بتعمل حاجة، فمش محتاجين نعمل اختبار زيادة.
- هنا بنفترض إن ناتج `capacity * 2` ينفع يتخزّن في `int`.

| الخطوة | `size` | `capacity` | العناصر المتخزّنة |
|---|---:|---:|---|
| البداية (مليانة) | 3 | 3 | `{8, 1, 6}` |
| بعد `grow` | 3 | 6 | `{8, 1, 6}` (3 أماكن مش مستخدمة) |
| بعد إضافة 4 | 4 | 6 | `{8, 1, 6, 4}` |

التكبير بيغيّر الـ capacity بس، من 3 لـ 6. بعد الإضافة الـ size بيبقى 4، فبيفضل عندنا `{8, 1, 6, 4}` ومكانين فاضيين.

### Q8: صلّح الـ function اللي بتصغّر الـ array والـ caller بتاعها

> "الـ caller بيحجز array بـ `int* a = new int[4]{2, 4, 6, 8};` وبيحتفظ بـ pointer عن طريق `int* middle = a + 2;`. بعد كده بينادي الـ function اللي تحت، وبيقرا `*middle`، وبيحرّر الـ array بعد ما حجمها اتغيّر. صلّح الـ function والـ caller عشان أول 3 قيم يفضلوا موجودين والـ caller يقدر يقرا القيمة اللي عند الـ index رقم 2 بعد تغيير الحجم."

```cpp
void shrink(int*& a) {
    int* smaller = new int[3];
    for (int i = 0; i <= 3; ++i)
        smaller[i] = a[i];
    delete a;
    a = smaller;
}
```

عندنا 3 أخطاء، اتنين في الـ function وواحد في الـ caller:

1. **الشرط `i <= 3` بيخلّي الـ loop تعمل خطوة زيادة.** الـ `smaller` فيها 3 أماكن، من الـ index رقم 0 لحد 2، فخطوة `i = 3` بتكتب في `smaller[3]`، برّه الـ array. استخدم `i < 3`.
2. **الصيغة `delete a` غلط.** الـ block القديم اتحجز بـ `new int[4]`، فلازم نحرّره بـ `delete[] a`.
3. **الـ `middle` بيبقى dangling بعد الاستدعاء.** هو بيشاور جوّه الـ block القديم اللي `shrink` بتحذفه. الـ `a` بس هو اللي بيتحرّك للـ block الجديد (وده صح، عن طريق `int*&`)، فلازم الـ caller يحسب `middle` من تاني من قيمة `a` الجديدة. راجع قسم "الـ pointers التانيين اللي بيشاوروا جوّه الـ block القديم" في [[Lecture 2 - Elementary Data Structures]].

```cpp
#include <iostream>

void shrink(int*& a) {
    int* smaller = new int[3];
    for (int i = 0; i < 3; ++i)
        smaller[i] = a[i];
    delete[] a;
    a = smaller;
}

int main() {
    int* a = new int[4]{2, 4, 6, 8};
    int* middle = a + 2;
    shrink(a);
    middle = a + 2;          // the old middle pointed into the deleted block
    std::cout << *middle;    // 6
    delete[] a;
    a = nullptr;
    middle = nullptr;
}
```

| الخطوة | `a` بيشاور على إيه؟ | `middle` بيشاور على إيه؟ | `*middle` |
|---|---|---|---|
| بعد الحجز | الـ block القديم `{2, 4, 6, 8}` | الـ block القديم عند الـ index رقم 2 | 6 |
| بعد `shrink(a)` | الـ block الجديد `{2, 4, 6}` | حتة من الـ memory اتحرّرت (dangling) | متقراش القيمة |
| بعد `middle = a + 2` | الـ block الجديد `{2, 4, 6}` | الـ block الجديد عند الـ index رقم 2 | 6 |

بعد التصليح، أول 3 قيم بيفضلوا موجودين، و`*middle` بيقرا **6** من الـ block الجديد، وفي الآخر `delete[] a;` بتحرّره.

### Q9: سجل درجات ليه capacity ثابتة

> "اكتب class اسمه `ScoreLog` فيه array بتشيل 4 درجات وعدّاد، والاتنين private. نفّذ `bool add(int score)` و`bool removeLast(int& removed)`. لو العملية فشلت، لازم السجل وأي output argument يفضلوا زي ما هم. ابدأ بسجل فاضي وتتبّع القيم اللي بترجع والدرجات اللي بتتشال واللي بتفضل متخزّنة لما تضيف 6 و3 و8 و5 و9، وبعد كده تشيل مرتين وتضيف 7."

السجل هو نفس الـ array اللي جزء منها بس مستخدم في [[Lecture 2 - Elementary Data Structures]]، بس حطيناها جوّه class عشان نخفي الـ array والعدّاد عن طريق الـ private members (شرحنا `public` و`private` في [[Lecture 1 - Pointers]]). إحنا اللي ضفنا الـ member function اللي اسمها `print` عشان نعرض خطوات التتبّع بس.

```cpp
#include <iostream>

class ScoreLog {
    int scores[4];
    int count = 0;
public:
    bool add(int score) {
        if (count == 4) return false;  // full: change nothing
        scores[count++] = score;
        return true;
    }
    bool removeLast(int& removed) {
        if (count == 0) return false;  // empty: removed is untouched
        removed = scores[--count];
        return true;
    }
    void print() const {
        std::cout << "[";
        for (int i = 0; i < count; ++i)
            std::cout << (i ? ", " : "") << scores[i];
        std::cout << "]\n";
    }
};

int main() {
    ScoreLog log;
    std::cout << std::boolalpha;  // print true/false instead of 1/0
    int adds[] = {6, 3, 8, 5, 9};
    for (int i = 0; i < 5; ++i)
        std::cout << log.add(adds[i]) << " ";  // true true true true false
    std::cout << "\n";
    int removed = 0;
    for (int k = 0; k < 2; ++k) {
        std::cout << log.removeLast(removed) << " " << removed << "\n";  // true 5, then true 8
    }
    std::cout << log.add(7) << "\n";          // true
    log.print();                              // [6, 3, 7]
}
```

كل function بتختبر شرط الفشل بتاعها **قبل** ما تغيّر أي حاجة. ده المقصود بإن "لو العملية فشلت، لازم السجل وأي output argument يفضلوا زي ما هم". لو السجل مليان، `add` بترجع قبل ما تكتب، ولو فاضي، `removeLast` بترجع قبل ما تحط قيمة في `removed`.

| العملية | القيمة اللي بترجع | `removed` | الدرجات المتخزّنة | `count` |
|---|---|---:|---|---:|
| `add(6)` | `true` | | `[6]` | 1 |
| `add(3)` | `true` | | `[6, 3]` | 2 |
| `add(8)` | `true` | | `[6, 3, 8]` | 3 |
| `add(5)` | `true` | | `[6, 3, 8, 5]` | 4 |
| `add(9)` | `false` | | `[6, 3, 8, 5]` | 4 |
| `removeLast` | `true` | 5 | `[6, 3, 8]` | 3 |
| `removeLast` | `true` | 8 | `[6, 3]` | 2 |
| `add(7)` | `true` | | `[6, 3, 7]` | 3 |

أول 4 إضافات بينجحوا، و`add(9)` بتفشل عشان السجل مليان. بنشيل 5 وبعدها 8، وفي الآخر بعد `add(7)` بيفضل في السجل **`[6, 3, 7]`**.

### Q10: الـ class template اللي اسمه `Pair<T>`

> "اكتب class template اسمه `Pair<T>` بيخزّن قيمتين، وبيرجّع الأكبر فيهم بـ `larger() const`، وبيبدّل مكان القيمتين المتخزّنتين بـ `swapValues()`. لو القيمتين طلعوا متساويين في المقارنة، رجّع الأولى. اعرض القيمتين المتخزّنتين وناتج `larger()` قبل التبديل وبعده لكل من `Pair<int>(8, 3)` و`Pair<double>(2.5, 4.75)`."

شرحنا الـ class templates في [[Lecture 1 - Pointers]]. إحنا اللي ضفنا الـ getters اللي اسمهم `getFirst` و`getSecond` عشان نعرض القيمتين المتخزّنتين.

```cpp
#include <iostream>

template <typename T>
class Pair {
    T first, second;
public:
    Pair(T a, T b) : first(a), second(b) {}
    T larger() const { return first < second ? second : first; }
    void swapValues() {
        T saved = first;
        first = second;
        second = saved;
    }
    T getFirst() const { return first; }
    T getSecond() const { return second; }
};

template <typename T>
void show(const Pair<T>& p) {
    std::cout << "(" << p.getFirst() << ", " << p.getSecond() << ") larger " << p.larger() << "\n";
}

int main() {
    Pair<int> p(8, 3);
    Pair<double> q(2.5, 4.75);
    show(p);           // (8, 3) larger 8
    show(q);           // (2.5, 4.75) larger 4.75
    p.swapValues();
    q.swapValues();
    show(p);           // (3, 8) larger 8
    show(q);           // (4.75, 2.5) larger 4.75
}
```

- الـ `larger()` واخدة `const` عشان بتقرا بس، إنما `swapValues()` لأ، عشان بتغيّر الاتنين members.
- لما القيمتين يبقوا قدّ بعض، الشرط `first < second` بيطلع false، فـ `larger()` بترجّع `first` زي ما السؤال طالب.
- التبديل محتاج الـ variable المؤقت `saved`، عشان لو كتبنا `first = second; second = first;` الاتنين members هيبقى فيهم نفس القيمة القديمة بتاعة `second`.
- الـ template محتاج 3 حاجات من `T`: المقارنة بـ `<` بين قيم من نوع `const` (جوّه `larger() const`)، والنسخ (في الـ constructor وفي `saved` والقيم اللي بترجع)، والـ copy assignment (عشان `swapValues()`). الـ `int` والـ `double` بيدعموا التلاتة.

| الزوج | قبل التبديل | `larger()` | بعد التبديل | `larger()` |
|---|---|---:|---|---:|
| `Pair<int>(8, 3)` | `(8, 3)` | 8 | `(3, 8)` | 8 |
| `Pair<double>(2.5, 4.75)` | `(2.5, 4.75)` | 4.75 | `(4.75, 2.5)` | 4.75 |

التبديل بيغيّر ترتيب القيم المتخزّنة، بس القيمة الأكبر بتفضل زي ما هي: **8** للزوج اللي نوعه `int` و**4.75** للزوج اللي نوعه `double`.

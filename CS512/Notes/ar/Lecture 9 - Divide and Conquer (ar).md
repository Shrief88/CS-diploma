---
tags: [cs512, python, divide-and-conquer, merge-sort, recurrences, master-theorem, karatsuba]
course: "CS512"
lecture: 9
date: 2026-12-16
source: "Lecture 9 Divide and Conquer.pdf"
source_hash: 95045b3932dd
---
# المحاضرة 9: Divide and Conquer

> [!summary] الفكرة في سطر واحد
> الـ **divide and conquer** بيقسم المسألة لنسخ أصغر منها هي نفسها، ويحلهم recursively، وبعدين **يجمّع** الإجابات بتاعتهم (combine). الـ merge sort بيقسم الـ list نصين ويعمل merge للنصين بعد ما يترتبوا، وده بيدينا الـ recurrence اللي هو `T(n) = 2T(n/2) + Θ(n)` وrunning time قيمته `Θ(n log n)`. الـ **master theorem** بيحل recurrences زي دي في سطر واحد، وبيوضح ليه الـ trick بتاع Karatsuba، إنه يعمل **تلات ضربات recursive بدل أربعة**، بيكسب `n²` في ضرب أرقام فيها `n` من الـ digits.

اللي قبلها: [[Lecture 8 - Complexity]] · حل المسائل: [[Lecture 9 - Problem Solving]]

> [!info] المحتوى ده جاي منين
> الأقسام ماشية ورا الـ slides، والأسئلة الأربعة بتاعة الـ practice sheet محلولة في [[Lecture 9 - Problem Solving]] على إنها Q1 لـ Q4. الـ slides بتعرض الـ merge sort كـ animation بس، فضفنا خطوة الـ merge والكود بالـ Python والـ traces، ومعاهم نسخ Python للاتنين algorithms بتوع الضرب، وجزء عن إزاي تكتب recurrence من الكود، ومقارنة مع الـ sorts بتوع المحاضرة 2. هتلاقي كل إضافة وكل تصحيح للـ slides متوضح في مكانه.

---

## 1. الـ Merge sort

### ليه sort جديد

الـ sorts التلاتة بتوع [[Lecture 2 - Search and Sort]] (الـ bubble، والـ selection، والـ insertion sort) كلهم بياخدوا وقت `O(n²)` في أسوأ حالة على list فيها `n` من الـ elements. كل واحد فيهم بيحط element واحد في مكانه النهائي في كل pass، والـ pass الواحد ممكن يكلف حوالي `n` مقارنة: الـ selection sort بيدوّر في الجزء اللي لسه مش مترتب كله على الـ minimum بتاعه، والـ insertion sort ممكن يقارن الـ key الجديد بكل اللي اترتب لحد دلوقتي، والـ bubble sort بيقارن كل اتنين جنب بعض. لو عندك مليون element، ده حوالي `5 × 10¹¹` مقارنة.

الـ merge sort بيمشي في طريق تاني. ترتيب list واحدة طويلة صعب، بس فيه حقيقتين بيخلوا من السهل إنك تبنيها من حتت أصغر:

- الـ list اللي فيها element **واحد** مترتبة أصلًا.
- أي اتنين lists **مترتبين أصلًا** ينفع تعملهم **merge** في list واحدة مترتبة في pass واحد من الشمال لليمين.

فالـ merge sort بيقطع الـ list نصين، ويرتب كل نص بنفس الطريقة، ويعمل merge للنصين المترتبين.

### الـ Algorithm

الـ slides بتكتبه لـ array اسمها `A[1 .. n]` (الـ indices بتبدأ من 1):

```text
MERGE-SORT A[1 .. n]
    1. If n = 1, done.
    2. Recursively sort A[1 .. ⌈n/2⌉] and A[⌈n/2⌉ + 1 .. n].
    3. "Merge" the two sorted lists.
```

الـ `⌈n/2⌉` هو `n/2` متقرّب لفوق، فلما `n` يبقى فردي، النص الشمال بياخد الـ element الزيادة. الـ recursion بيوصل للقاع (بيعمل "bottom out") عند الخطوة 1: الـ list اللي طولها 1 مش محتاجة أي شغل.

الـ diagram ماشي ورا الـ animation بتاع الـ slides على `6 5 3 1 8 7 2 4`. النص اللي فوق بيقسم الـ list لحد ما كل حتة يبقى فيها element واحد، والنص اللي تحت بيعمل merge للحتت تاني، اتنين اتنين، في lists مترتبة أطول.

```mermaid
flowchart TD
    A["6 5 3 1 8 7 2 4"] --> B["6 5 3 1"]
    A --> C["8 7 2 4"]
    B --> D["6 5"]
    B --> E["3 1"]
    C --> F["8 7"]
    C --> G["2 4"]
    D --> L1["6"]
    D --> L2["5"]
    E --> L3["3"]
    E --> L4["1"]
    F --> L5["8"]
    F --> L6["7"]
    G --> L7["2"]
    G --> L8["4"]
    L1 --> M1["5 6"]
    L2 --> M1
    L3 --> M2["1 3"]
    L4 --> M2
    L5 --> M3["7 8"]
    L6 --> M3
    L7 --> M4["2 4"]
    L8 --> M4
    M1 --> N1["1 3 5 6"]
    M2 --> N1
    M3 --> N2["2 4 7 8"]
    M4 --> N2
    N1 --> R["1 2 3 4 5 6 7 8"]
    N2 --> R
```

### خطوة الـ merge

الـ slides بتذكر اسم الـ merge بس، فخلينا نشوف بيشتغل إزاي. حط صباع عند أول كل list مترتبة. قارن الاتنين elements اللي في الأول، انسخ الأصغر فيهم للـ output، وحرّك الصباع ده خطوة لليمين. لما list من الاتنين تخلص، انسخ اللي فاضل من التانية زي ما هو: هو مترتب أصلًا، وكل element فيه أكبر من أو بيساوي كل اللي اتنسخ للـ output لحد دلوقتي.

بالـ Python (الكود بتاعنا):

```python
def merge(left, right):
    result = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:          # <= keeps equal keys in their original order
            result.append(left[i])
            i += 1
        else:
            result.append(right[j])
            j += 1
    result.extend(left[i:])              # at most one of these two is non-empty
    result.extend(right[j:])
    return result

def merge_sort(A):
    if len(A) <= 1:                      # base case: already sorted
        return A
    mid = (len(A) + 1) // 2              # ⌈n/2⌉ elements go left, as on the slides
    left = merge_sort(A[:mid])
    right = merge_sort(A[mid:])
    return merge(left, right)

print(merge_sort([6, 5, 3, 1, 8, 7, 2, 4]))   # [1, 2, 3, 4, 5, 6, 7, 8]
```

آخر merge في الـ diagram بيجمع `left = [1, 3, 5, 6]` مع `right = [2, 4, 7, 8]`:

| الخطوة | `left[i]` | `right[j]` | اللي اتنسخ | `result` |
|---|---|---|---|---|
| 1 | 1 | 2 | 1 (من الشمال) | `[1]` |
| 2 | 3 | 2 | 2 (من اليمين) | `[1, 2]` |
| 3 | 3 | 4 | 3 (من الشمال) | `[1, 2, 3]` |
| 4 | 5 | 4 | 4 (من اليمين) | `[1, 2, 3, 4]` |
| 5 | 5 | 7 | 5 (من الشمال) | `[1, 2, 3, 4, 5]` |
| 6 | 6 | 7 | 6 (من الشمال) | `[1, 2, 3, 4, 5, 6]` |
| النهاية | (الشمال خلص) | فاضل 7 و8 | اتنسخوا 7 و8 | `[1, 2, 3, 4, 5, 6, 7, 8]` |

كل مقارنة بتطلّع element واحد، ولما list تخلص الباقي بيتنسخ من غير مقارنة، فعلى الأقل آخر element عمره ما بيحتاج مقارنة. عشان كده الـ merge لاتنين lists فيهم `m ≥ 1` من الـ elements على بعض بياخد **`m − 1` مقارنة بالكتير** ووقت `Θ(m)`.

وممكن ياخد أقل، عشان الـ merge بيبطل يقارن أول ما list من الاتنين تخلص. لو كل element في list أصغر من كل element في التانية، الـ list اللي فيها القيم الأصغر هي اللي هتخلص الأول، فالـ merge بيعمل عدد مقارنات بالظبط قد عدد الـ elements اللي في الـ list دي. الـ merge لـ `[1, 2]` مع `[3, 4]` بياخد مقارنتين مش 3، والـ merge لـ `[1, 2, 3]` مع `[4]` بياخد 3.

```python
merge([2, 5, 9], [1, 3, 4, 8])
```

> [!question]- اعمل trace: الـ merge ده بيرجّع إيه، وبيعمل كام مقارنة؟
> بيرجّع `[1, 2, 3, 4, 5, 8, 9]`. المقارنات هي 2 مع 1، و2 مع 3، و5 مع 3، و5 مع 4، و5 مع 8، و9 مع 8: ست مقارنات، وده `m − 1` لما `m = 7`. بعد كده `right` بتبقى فاضية والـ 9 بيتنسخ من غير مقارنة.

---

## 2. تحليل الـ merge sort

خلي `T(n)` هو الوقت اللي الـ merge sort بياخده على `n` من الـ elements. كل سطر في الـ algorithm بيساهم بـ term واحد:

| السطر | بيعمل إيه | التكلفة |
|---|---|---|
| 1 | يختبر `n = 1` ويقف | `Θ(1)` |
| 2 | يرتب نصين حجم كل واحد حوالي `n/2` | `2T(n/2)` |
| 3 | يعمل merge لاتنين lists مترتبين فيهم `n` من الـ elements على بعض | `Θ(n)` |

السطر 2 بيكلف `T(n/2)` لكل نص عشان كل نص بيترتب بالـ merge sort نفسه، على input حجمه النص. لما تجمع السطور مع بعض بيطلع **recurrence**: معادلة بتعرّف `T(n)` بدلالة `T` على inputs أصغر.

```text
T(n) = Θ(1)                 if n = 1
T(n) = 2T(n/2) + Θ(n)       if n > 1
```

الـ slides بتكتب `n/2` للنصين. لما `n` يبقى فردي، حجم النصين بيبقى `⌈n/2⌉` و`⌊n/2⌋`، بس التقريب مش بيغيّر الـ order of growth، فعادي إننا نشيله.

الـ recurrence لسه مش إجابة. هو بيقول `T(n)` مرتبط إزاي بالحالات الأصغر، والقسم اللي جاي بيحوّله لـ bound عادي زي `Θ(n log n)`.

---

## 3. حل الـ recurrence بالـ recursion tree

الـ `Θ(n)` معناها إن الـ merge بيكلف بالكتير وعلى الأقل ثابت ما مضروب في `n`. عشان تجمع التكاليف، بدّلها بـ `cn` لثابت `c > 0`، وحل `T(n) = 2T(n/2) + cn`. وعشان الأحجام تفضل أرقام صحيحة، افترض إن `n` أُس من أُسس الـ 2 (power of 2) (لأي `n` تاني، الارتفاع بيبقى `⌈log₂ n⌉` والنتيجة هي هي).

ارسم كل call على إنها node مكتوب عليه الشغل اللي بتعمله **برا** الـ recursive calls بتاعتها.

- الـ root هو الـ call على `n` من الـ elements. بيعمل شغل `cn` (الـ merge) وليه اتنين children، كل واحد فيهم call على `n/2`.
- كل call على `n/2` بتعمل شغل `cn/2` وليها اتنين children على `n/4`، كل واحد بيعمل `cn/4`.
- ده بيكمل لحد ما الحجم يوصل 1. الـ leaves دي هي الـ base case، كل واحدة بـ `Θ(1)`.

```mermaid
flowchart TD
    R["cn"] --> A1["cn/2"]
    R --> A2["cn/2"]
    A1 --> B1["cn/4"]
    A1 --> B2["cn/4"]
    A2 --> B3["cn/4"]
    A2 --> B4["cn/4"]
    B1 --> C1["⋮"]
    B4 --> C2["⋮"]
    C1 --> D1["Θ(1)"]
    C2 --> D2["Θ(1)"]
```

الـ diagram بيوري أول تلات levels، وتحتهم كل فرع بيفضل يتقسم نصين لحد ما يوصل لـ leaf قيمتها `Θ(1)`.

دلوقتي اجمع الشغل **level ورا level**:

| الـ Level | عدد الـ calls | حجم كل call | الشغل لكل call | الشغل على الـ level |
|---|---|---|---|---|
| 0 | 1 | `n` | `cn` | `cn` |
| 1 | 2 | `n/2` | `cn/2` | `cn` |
| 2 | 4 | `n/4` | `cn/4` | `cn` |
| `k` | `2ᵏ` | `n/2ᵏ` | `cn/2ᵏ` | `cn` |
| الـ leaves | `n` | 1 | `Θ(1)` | `Θ(n)` |

كل level فوق الـ leaves بيكلف نفس المجموع، `cn`: عدد الـ calls بيتضاعف، بس كل واحدة حجمها النص. لو فضلت تقسم `n` على 2، هيوصل 1 بعد `lg n` مرة (`lg` معناها `log₂`)، فارتفاع الـ tree هو `h = lg n`: يعني `lg n` من الـ levels كل واحد بـ `cn` فوق الـ leaves. والـ level اللي تحت خالص فيه `2^(lg n) = n` من الـ leaves، واحدة لكل element.

```text
Total = cn · lg n + Θ(n) = Θ(n lg n)
```

فالـ merge sort بياخد وقت `Θ(n log n)` على **أي** input. (الـ `Θ(n lg n)` والـ `Θ(n log n)` نفس الـ class: الـ logs اللي بـ bases مختلفة بتفرق عن بعض بـ constant factor بس، زي ما [[Lecture 8 - Complexity]] بتشرح في الـ Big-O.) التقسيم والـ merge بيحصلوا بنفس الطريقة سواء الـ list مترتبة أو معكوسة أو عشوائية، الحاجة الوحيدة اللي بتتغير شوية هي عدد المقارنات جوه كل merge.

> [!tip] اقرا الـ tree على إنها "عدد الـ levels في الشغل بتاع كل level"
> في الـ merge sort الشغل متوزع بالتساوي: `lg n` من الـ levels، كل واحد بـ `cn`. فيه recurrences تانية بتدي trees الـ levels بتاعتها بتتقل كل ما تنزل ناحية الـ leaves (الـ leaves هي اللي بتكسب) أو بتخف (الـ root هو اللي بيكسب). الـ master theorem اللي في القسم 5 اختصار بيحددلك انت في أنهي حالة من التلاتة دول.

```text
T(n) = 2T(n/2) + cn,   n = 8
```

> [!question]- اعمل trace: في الـ recursion tree لـ `n = 8`، فيه كام level فوق الـ leaves، وإيه مجموع الشغل برا الـ leaves؟
> الأحجام هي 8 و4 و2، وبعدين الـ leaves اللي حجمها 1: يعني `lg 8 = 3` من الـ levels. كل level بيعمل `8c`، فالشغل برا الـ leaves هو `3 · 8c = 24c`. والـ 8 leaves بيزودوا `Θ(8)`.

---

## 4. الـ paradigm بتاع الـ divide and conquer

الـ merge sort مثال واحد لـ strategy عامة اسمها **divide and conquer**. ليها تلات خطوات:

1. **Divide:** قسّم المسألة لعدد من الـ subproblems، وهي نسخ أصغر من نفس المسألة.
2. **Conquer:** حل الـ subproblems دي recursively. ولو subproblem صغيرة كفاية، حلها على طول بدل كده.
3. **Combine:** جمّع حلول الـ subproblems في حل للمسألة الأصلية.

طول ما الـ subproblems لسه كبيرة كفاية إنك تحلها recursively، ده اسمه الـ **recursive case**. وأول ما تصغر لدرجة إنك تبطل recursion، الـ recursion بيوصل للقاع (**bottoms out**) وتبقى وصلت للـ **base case**.

ساعات خطوة الـ combine بيبقى لازم تحل فيها مسائل زيادة **مش** نسخ أصغر من الأصلية. الـ merge بتاع الـ merge sort واحدة منهم: الـ merge مسألة مختلفة عن الـ sort. الشغل ده بيتحسب جزء من خطوة الـ combine.

في الـ merge sort التلات خطوات هم:

| الخطوة | الـ Merge sort |
|---|---|
| Divide | قسّم الـ sequence اللي فيها `n` من الـ elements لاتنين subsequences كل واحدة فيها حوالي `n/2` من الـ elements |
| Conquer | رتب الـ subsequences الاتنين recursively بالـ merge sort |
| Combine | اعمل merge للـ subsequences الاتنين المترتبين عشان تطلع الإجابة المترتبة |
| Base case | الـ sequence اللي طولها 1 مترتبة أصلًا |

تقدر تتخيل الـ strategy دي على إنها tree: مسألة كبيرة بتتكسر لمسائل أصغر، وهي كمان بتتكسر لمسائل أصغر منها، وغالبًا بشكل recursive. الـ binary search بتاع [[Lecture 2 - Search and Sort]] ماشي على نفس النمط بس بـ subproblem **واحدة**: قارن بالـ element اللي في النص، وبعدين دوّر في نص واحد وسيب التاني. وخطوة الـ combine بتاعته فاضية.

---

## 5. الـ Recurrences والـ master theorem

### الشكل العام

الـ divide-and-conquer algorithm اللي بيعمل `a` من الـ recursive calls، كل واحدة على `1/b` من الـ input، الـ running time بتاعه بيبقى بالشكل ده:

```text
T(n) = a T(n/b) + f(n)        where a ≥ 1 and b > 1
```

- الـ `a` هو **عدد الـ subproblems** (الـ recursive calls).
- الـ `n/b` هو **حجم كل subproblem**: والـ `b` هو هي أصغر كام مرة.
- الـ `f(n)` هو وقت خطوة الـ divide وخطوة الـ combine مع بعض، يعني كل حاجة الـ call بتعملها غير الـ recursive calls بتاعتها.

في الـ merge sort: `a = 2`، و`b = 2`، و`f(n) = Θ(n)`.

### إزاي تكتب recurrence من الكود

الجزء ده إضافة، عشان الـ practice sheet بيسأل عليه. عشان تحوّل recursive function لـ recurrence، اقرا الكود بتاعها وجاوب على تلات أسئلة:

1. **الـ Base case:** أنهي inputs بتقف عندها من غير recursion، وده بياخد قد إيه؟ ده بيبقى `T(n) = c₁` للـ `n` دي.
2. **الـ Recursive calls:** فيه كام call، وعلى input حجمه قد إيه؟ كل call على حجم `n/b` بتزود term واحد هو `T(n/b)`. اتنين calls على `n/2` بيزودوا `2T(n/2)`، وcall على `n/2` وواحدة على `n/3` بيزودوا `T(n/2) + T(n/3)`.
3. **الباقي:** الـ call الواحدة بتعمل شغل قد إيه برا الـ recursive calls بتاعتها (loops، وحسابات، وmerge)؟ ده هو `f(n)`. الـ loop اللي بتلف عدد ثابت من المرات، زي 100 مرة مهما كان `n`، بتبقى constant.

الـ binary search الـ recursive (الكود بتاعنا) مثال قصير:

```python
def binary_search(A, key, low, high):
    if low > high:                       # base case: empty range
        return -1
    mid = (low + high) // 2
    if A[mid] == key:                    # also stops without recursing
        return mid
    if A[mid] < key:
        return binary_search(A, key, mid + 1, high)
    return binary_search(A, key, low, mid - 1)
```

لو الـ range فيه `n = high − low + 1` من الـ elements: الـ base case هو `T(0) = c₁`. في أسوأ حالة (الـ key مش بيتلاقي بدري)، كل call بتعمل شغل ثابت `c₂` وبعدين بتعمل call **واحدة** على حوالي نص الـ range (واحدة بس من الاتنين recursive calls هي اللي بتتنفذ). فأسوأ حالة هي `T(n) = T(n/2) + c₂`.

> [!warning] عِد الـ calls، مش الأرقام اللي في الـ expression
> في `return n * f(n / 2) + 4 * f(n / 3)`، الـ `n *` والـ `4 *` بيضربوا في **القيم** اللي الـ calls بترجّعها، وكل واحد فيهم بيكلف ضربة واحدة. الوقت هو `T(n/2) + T(n/3) + c`، مش `n T(n/2) + 4T(n/3)`. الـ coefficient في الـ recurrence بيظهر بس لما نفس الـ call تتعمل كذا مرة، زي الـ `2` اللي في `2T(n/2)` بتاع الـ merge sort.

### الـ master theorem

الـ slides بتكتب الـ master theorem للـ recurrences اللي الشغل الزيادة فيها أُس من `n`:

```text
If  T(n) = a T(⌈n/b⌉) + O(nᵈ)   for constants a ≥ 1, b > 1, d ≥ 0, then

         ⎧ O(nᵈ)            if d > log_b a
T(n) =   ⎨ O(nᵈ log n)      if d = log_b a
         ⎩ O(n^(log_b a))   if d < log_b a
```

الـ base case هو أي input لحد حجم ثابت كبير كفاية، وبياخد وقت ثابت. عشان تستخدم الـ theorem، طلّع `a` و`b` و`d`، واحسب `log_b a`، وقارنه بـ `d`. وعشان الشغل الزيادة متحدد بـ `O(nᵈ)` بس، النتيجة بتبقى upper bound.

الـ slide بتاعة الـ master theorem كاتبة `a > 0`، والـ slide اللي قبلها كاتبة `a ≥ 1`. استخدم `a ≥ 1`: الـ `a` بيعِد الـ recursive calls، فهو رقم صحيح أقل حاجة 1. النسخة بتاعة الـ slides بتستخدم Big-O في كل حتة، ولو الشغل الزيادة `Θ(nᵈ)` بدل `O(nᵈ)`، نفس التلات حالات بيدوا bounds بـ `Θ`.

ليه بنقارن `d` بـ `log_b a`؟ اتخيل الـ recursion tree لما الشغل الزيادة يبقى حوالي `nᵈ` (يعني `Θ(nᵈ)`). الأول عِد الـ leaves في الـ tree المثالية اللي فيها `n = bᵏ` والـ recursion بيقف عند حجم 1. الحجم بيوصل 1 بعد `k = log_b n` قسمة، وكل level فيه `a` أضعاف الـ calls اللي في الـ level اللي فوقه، فبيبقى فيه بالظبط `a^(log_b n)` من الـ leaves. ولو كتبت `a = b^(log_b a)`، ده بيتحول لـ `a^(log_b n) = b^(log_b a · log_b n) = n^(log_b a)` من الـ leaves. ومع التقريب والـ cutoff الثابت الأكبر العدد مبيبقاش بالظبط، بس بيفضل `Θ(n^(log_b a))`.

دلوقتي قارن شغل الـ root، اللي هو حوالي `nᵈ`، بعدد الـ leaves، اللي هو `n^(log_b a)`:

- **`d > log_b a`:** الشغل بيقل من level للي بعده، فالـ `nᵈ` بتاع الـ root هو اللي بيكسب.
- **`d < log_b a`:** الشغل بيزيد كل ما تنزل لتحت، فالـ leaves اللي عددها `n^(log_b a)` هي اللي بتكسب.
- **`d = log_b a`:** كل level بيعمل حوالي `nᵈ` شغل وفيه حوالي `log n` من الـ levels، فالمجموع `nᵈ log n`، بالظبط زي الـ tree بتاعة الـ merge sort.

### الخمس أمثلة بتوع الـ slides

| # | الـ Recurrence | `a` | `b` | `d` | `log_b a` | الحالة | النتيجة |
|---|---|---|---|---|---|---|---|
| 1 | `T(n) = 4T(n/2) + O(n)` | 4 | 2 | 1 | 2 | `d < log_b a` | `O(n²)` |
| 2 | `T(n) = 3T(n/2) + O(n)` | 3 | 2 | 1 | `log₂ 3 ≈ 1.585` | `d < log_b a` | `O(n^(log₂ 3))` |
| 3 | `T(n) = T(n/2) + O(1)` | 1 | 2 | 0 | 0 | `d = log_b a` | `O(log n)` |
| 4 | `T(n) = 2T(n/2) + O(n²)` | 2 | 2 | 2 | 1 | `d > log_b a` | `O(n²)` |
| 5 | `T(n) = 2T(n/2) + O(n)` | 2 | 2 | 1 | 1 | `d = log_b a` | `O(n log n)` |

المثال 3 هو الـ binary search: الـ `O(1)` هو `O(n⁰)`، فـ `d = 0`، و`log₂ 1 = 0`. المثال 5 هو الـ merge sort، ومطابق للـ recursion tree. والمثالين 1 و2 هيرجعوا في القسمين 6 و7 على إنهم الطريقتين اللي تضرب بيهم أرقام كبيرة.

```text
T(n) = 8T(n/2) + O(n²)
```

> [!question]- اعمل trace: الـ master theorem بيدي إيه للـ recurrence ده؟
> `a = 8`، و`b = 2`، و`d = 2`، و`log₂ 8 = 3`. وبما إن `d = 2 < 3`، الـ leaves هي اللي بتكسب: `T(n) = O(n³)`.

الـ master theorem محتاج كل الـ subproblems يبقى ليها **نفس** الحجم `n/b`. الـ recurrence زي `T(n) = T(n/2) + T(n/3) + c` فيه حجمين مختلفين، فالـ theorem مش بينطبق عليه، وبدل كده ترسم الـ recursion tree بتاعته.

---

## 6. ضرب الـ integers

### المسألة

- **الـ Input:** اتنين integers مش سالبين `x` و`y`، كل واحد فيه `n` من الـ digits.
- **الـ Output:** حاصل ضربهم `x × y`.

لـ `44 × 97` ده سريع. لاتنين أرقام كل واحد فيه 40 digit ده محتاج شغل بجد، والـ cryptography بتضرب أرقام فيها مئات الـ digits. السؤال هو الشغل بيكبر إزاي مع `n`.

### الـ grade-school algorithm

الطريقة بتاعة المدرسة بتضرب `x` في كل digit من `y` عشان يطلع **partial product** واحد لكل digit، وتزق كل واحد للشمال على حسب مكانه، وتجمعهم:

```text
      5678
    × 1234
    ------
     22712     5678 × 4
    17034      5678 × 3, shifted one place
   11356       5678 × 2, shifted two places
  5678         5678 × 1, shifted three places
  --------
   7006652
```

لو عدّينا الشغل:

- الـ partial product الواحد بياخد `n` ضربة لـ digit واحد (واحدة لكل digit في `x`) و`n` جمعة بالكتير للـ carries: يعني `2n` من الـ primitive operations بالكتير.
- فيه `n` من الـ partial products، واحد لكل digit في `y`، فحسابهم كلهم بياخد `n · 2n = 2n²` من الـ operations بالكتير.
- جمع الـ partial products بيكلف حوالي نفس الكمية تاني.

الـ slides بتجمّع ده على إنه بالكتير ثابت مضروب في `n²` (بيستخدموا `4n²`). الـ algorithm ده `O(n²)`: لو ضاعفت عدد الـ digits، الشغل بيكبر حوالي أربع أضعاف.

### محاولة بالـ divide and conquer

قسّم كل رقم لنصه الأول ونصه التاني. لرقم عدد الـ digits بتاعه `n` زوجي:

```text
x = a · 10^(n/2) + b        a = first n/2 digits, b = last n/2 digits
y = c · 10^(n/2) + d
```

مثلًا، `5678 = 56 · 10² + 78`، فـ `a = 56` و`b = 78`. ولما تفك الضرب:

```text
x · y = (a · 10^(n/2) + b)(c · 10^(n/2) + d)
      = ac · 10ⁿ + (ad + bc) · 10^(n/2) + bd
```

الضربة الواحدة اللي فيها `n` من الـ digits بقت **أربع** ضربات كل واحدة فيها `n/2` من الـ digits، وهم `ac` و`ad` و`bc` و`bd`، ومعاهم شوية جمع وshifts. الضرب في أُس من أُسس الـ 10 بيضيف أصفار بس، فبيكلف `O(n)` ومش محتاج ضرب حقيقي. الـ **RecIntMult** بتاع الـ slides بيطبّق التقسيمة دي recursively. بيعامل `n` على إنه عرض ثابت وأُس من أُسس الـ 2، فبيتقسم نصين بالظبط لحد تحت خالص، وساعات النص بيبدأ بأصفار (`5601` بيتقسم لـ `56` و`01`).

```text
RecIntMult(x, y, n)                      x, y: nonnegative, written with n digits (leading zeros allowed)
    if n = 1:                            // base case
        compute x · y in one step and return it
    else:                                // recursive case, n even
        a, b := first and second halves of x
        c, d := first and second halves of y
        recursively compute ac := RecIntMult(a, c, n/2), ad := RecIntMult(a, d, n/2),
                            bc := RecIntMult(b, c, n/2), bd := RecIntMult(b, d, n/2)
        return 10ⁿ · ac + 10^(n/2) · (ad + bc) + bd
```

بالـ Python (الكود بتاعنا، والـ `divmod(x, 10 ** half)` بترجّع النص الأول والنص التاني من `x` على إنهم pair):

```python
def rec_int_mult(x, y, n):               # x, y have n digits, n a power of 2
    if n == 1:
        return x * y
    half = n // 2
    a, b = divmod(x, 10 ** half)
    c, d = divmod(y, 10 ** half)
    ac = rec_int_mult(a, c, half)
    ad = rec_int_mult(a, d, half)
    bc = rec_int_mult(b, c, half)
    bd = rec_int_mult(b, d, half)
    return ac * 10 ** n + (ad + bc) * 10 ** half + bd

print(rec_int_mult(5678, 1234, 4))       # 7006652
```

### مش أسرع

الـ slides بتعِد الضربات اللي من digit واحد في `12345678 × 87654321`. المسألة اللي فوق بتتقسم لـ 4 مسائل كل واحدة فيها 4 digits (`1234 × 8765`، و`5678 × 8765`، و`1234 × 4321`، و`5678 × 4321`)، وكل واحدة منهم لـ 4 فيها 2 digit (`12 × 87`، و`34 × 87`، ...)، وكل واحدة من دول لـ 4 مسائل من digit واحد (`1 × 8`، و`1 × 7`، ...).

| الـ Level | المسائل | الـ Digits في كل واحدة |
|---|---|---|
| 0 | 1 | `n` |
| 1 | 4 | `n/2` |
| `t` | `4ᵗ` | `n/2ᵗ` |
| الأخير (`t = log₂ n`) | `4^(log₂ n) = n²` | 1 |

القسمة على 2 بتاخد `log₂ n` خطوة عشان `n` توصل 1، فالـ level اللي تحت خالص فيه `4^(log₂ n) = (2^(log₂ n))² = n²` مسألة من digit واحد. كل digit في `x` لسه بيتضرب في كل digit في `y`، بس بترتيب مختلف. الـ slides بتمشي ورا فرع واحد عشان توضح ده: `12345678 × 87654321` بيوصّل لـ `1234 × 4321`، وبعدين لـ `34 × 43`، وفي الآخر للمسألة اللي من digit واحد `3 × 4`. العدد ده lower bound بس، عشان الـ levels اللي فوق بتزود شغل هي كمان، فالـ running time **على الأقل** `n²`.

الـ master theorem بيأكد ده: كل call بتعمل 4 calls على أرقام حجمها النص، وبتعمل شغل `O(n)` في الجمع والـ shifts، فـ `T(n) = 4T(n/2) + O(n)`. ده المثال 1 بتاع الـ slides، يعني `O(n²)`، مش أحسن من المدرسة.

---

## 7. ضرب الـ Karatsuba

### الـ trick: تلات ضربات بدل أربعة

بص على المعادلة تاني:

```text
x · y = ac · 10ⁿ + (ad + bc) · 10^(n/2) + bd
```

هي محتاجة **تلات** حاجات بس: `ac` و`bd` و**مجموع** `ad + bc`. عمرك ما بتحتاج `ad` و`bc` لوحدهم. Anatoly Karatsuba، وكان طالب عنده 23 سنة في 1960، لاحظ إن ضربة واحدة زيادة بتديك المجموع ده:

```text
(a + b)(c + d) = ac + ad + bc + bd
```

انت أصلًا معاك `ac` و`bd`، فاطرحهم:

```text
ad + bc = (a + b)(c + d) − ac − bd
```

كده بقوا تلات ضربات recursive، وهم `ac` و`bd` و`(a + b)(c + d)`، ومعاهم شوية جمع وطرح، اللي بيكلفوا `O(n)` بس.

الـ slides بتكتبه لـ `n` أُس من أُسس الـ 2، زي الـ RecIntMult. بس `a + b` ممكن يبقى فيه digit زيادة عن `a` (`56 + 78 = 134`)، فالـ call على `p · q` ممكن ميبقاش فيها `n/2` من الـ digits. النسخة اللي تحت (بتاعتنا) بتتفادى ده إنها بتقيس العرض في كل call:

```text
Karatsuba(x, y)
    n := number of digits of the longer of x and y
    if n = 1:                            // base case
        compute x · y in one step and return it
    else:                                // recursive case
        half := ⌊n/2⌋
        a, b := x split into a · 10^half + b
        c, d := y split into c · 10^half + d
        p := a + b,  q := c + d
        recursively compute ac := a · c, bd := b · d, pq := p · q
        adbc := pq − ac − bd
        return 10^(2·half) · ac + 10^half · adbc + bd
```

لما `n` يبقى زوجي، `2 · half = n` وده بيبقى بالظبط المعادلة بتاعة الـ slides.

### مثال محلول

الـ slides بتضرب `x = 5678` في `y = 1234`، فـ `a = 56`، و`b = 78`، و`c = 12`، و`d = 34`:

| الخطوة | الحسبة | النتيجة |
|---|---|---|
| 1 | `ac = 56 · 12` | 672 |
| 2 | `bd = 78 · 34` | 2652 |
| 3 | `(a + b)(c + d) = (56 + 78)(12 + 34) = 134 · 46` | 6164 |
| 4 | `ad + bc = 6164 − 672 − 2652` | 2840 |
| 5 | `10⁴ · 672 + 10² · 2840 + 2652 = 6720000 + 284000 + 2652` | **7006652** |

الخطوة 5 بتضيف أربع أصفار لنتيجة الخطوة 1 وصفرين لنتيجة الخطوة 4 قبل الجمع. النتيجة مطابقة لإجابة طريقة المدرسة اللي فوق. (تصحيح للـ slide: الـ slide بتخلص بـ `70066552`، وفيها 5 زيادة، والمجموع الصح هو `7006652`.)

بالـ Python (الكود بتاعنا)، ماشي ورا النسخة اللي فوق:

```python
def karatsuba(x, y):
    if x < 10 or y < 10:                 # base case; also exits early on a one-digit factor
        return x * y
    n = max(len(str(x)), len(str(y)))
    half = n // 2
    a, b = divmod(x, 10 ** half)         # x = a · 10^half + b
    c, d = divmod(y, 10 ** half)         # y = c · 10^half + d
    ac = karatsuba(a, c)
    bd = karatsuba(b, d)
    pq = karatsuba(a + b, c + d)         # (a + b)(c + d)
    adbc = pq - ac - bd                  # = ad + bc
    return ac * 10 ** (2 * half) + adbc * 10 ** half + bd

print(karatsuba(5678, 1234))             # 7006652
```

لما `n` يبقى فردي، الـ shift بتاع `ac` بيبقى `10^(2·half)` مش `10ⁿ`، عشان `b` و`d` فيهم `half` من الـ digits.

الـ base case في الـ pseudocode هو عرض digit واحد، ونسخة الـ Python كمان بتقف بدري لما أي factor من الاتنين يبقى فيه digit واحد، وده بيوفر calls بس مش بيغيّر الـ algorithm.

الكود ده بيوري الحسبة، مش السرعة. التحليل بيفترض إن الـ digits متخزنة في array، والضرب في `10ᵏ` بيضيف أصفار بس في وقت `O(n)`. الـ CPython، وهو الـ implementation الـ standard بتاع Python، بيخزن الـ integers بالـ binary، فالـ `divmod` على أُس من أُسس الـ 10 والـ `len(str(x))` مش رخاص كده، وبالـ default (limit تقدر تغيّره) الـ `str` بيرفض الـ integers اللي فيها أكتر من 4300 digit. والـ `x * y` بتاع الـ CPython نفسه بيستخدم الـ Karatsuba أصلًا مع الأرقام الكبيرة.

### الـ Running time

كل call بتعمل 3 calls على أرقام حجمها النص، وبتعمل شغل `O(n)` في الجمع والطرح والـ shifts:

```text
T(n) = 3T(n/2) + O(n)
```

ده المثال 2 بتاع الـ slides: `a = 3`، و`b = 2`، و`d = 1 < log₂ 3`، فـ `T(n) = O(n^(log₂ 3)) ≈ O(n^1.585)`. والـ slides بتقرّب ده لـ `n^1.6`.

نفس عدّ الـ levels اللي فات بيوضح ده جاي منين، في model مثالي كل نص فيه بالظبط `n/2` من الـ digits: الـ level رقم `t` فيه `3ᵗ` مسألة حجمها `n/2ᵗ`، فالـ level اللي تحت خالص فيه `3^(log₂ n) = n^(log₂ 3)` مسألة من digit واحد بدل `n²` (نفس عدد الـ leaves اللي في [[#The master theorem|الـ master theorem]]). الـ slides بتنبّه إن العدد ده بيتجاهل الشغل اللي في الـ levels اللي فوق، والـ master theorem بيحسبه وبرضه بيدي `n^(log₂ 3)`، عشان الـ leaves هي اللي بتكسب.

الـ calls الحقيقية مش بتتقسم بالتساوي كده: الـ call بتاعة `p · q` ممكن يبقى فيها `⌈n/2⌉ + 1` من الـ digits. ده بيزود constant بس على الحجم: `T(n) ≤ 3T(⌈n/2⌉ + 1) + O(n)`. لو اعتبرت `n ≤ 3` شغل ثابت وعوّضت بـ `m = n − 3`، الـ `⌈n/2⌉ + 1` بيتحول لـ `⌊m/2⌋`، فالـ master theorem برضه بيدي `O(n^(log₂ 3))`. ده **worst-case upper bound** في الـ model بتاع الـ digit array. العدد بالظبط بتاع الضربات اللي من digit واحد بيختلف حسب الـ input: كود الـ Python بيعمل 5 في `99 × 99`، بس بيعمل أقل بكتير من `n^(log₂ 3)` لما factor يبقى فيه أصفار كتير.

| الـ Algorithm | الـ Recursive calls | الـ Recurrence | الوقت |
|---|---|---|---|
| طريقة المدرسة | مفيش | | `O(n²)` |
| RecIntMult | 4 على `n/2` من الـ digits | `4T(n/2) + O(n)` | `O(n²)` |
| Karatsuba | 3 على `n/2` من الـ digits | `3T(n/2) + O(n)` | `O(n^1.585)` |

> [!tip] الـ divide and conquer بيكسب بس لما يشيل شغل
> التقسيم لوحده ماغيّرش حاجة: الـ RecIntMult بيعمل نفس الـ `n²` ضربة digit بتوع المدرسة، بس مترتبين بشكل تاني. المكسب جه من إنك تعمل subproblems **أقل** (3 بدل 4) لنفس التقسيمة. في الـ master theorem، لما تقلل `a` بتقلل `log_b a`، اللي هو الـ exponent بتاع الـ leaves.

لـ `n = 1000` من الـ digits، الـ `n²` مليون ضربة digit، أما `n^(log₂ 3)` فحوالي 57,000. والفرق بيوسع كل ما `n` يكبر.

---

## 8. الـ Merge sort والـ sorts بتوع المحاضرة 2

القسم ده إضافة، عشان الـ practice sheet بيقارن الـ merge sort بالـ selection والـ insertion sort بتوع [[Lecture 2 - Search and Sort]].

| | الـ Selection sort | الـ Insertion sort | الـ Merge sort |
|---|---|---|---|
| مترتبة أصلًا | `Θ(n²)` | `Θ(n)` | `Θ(n log n)` |
| معكوسة | `Θ(n²)` | `Θ(n²)` | `Θ(n log n)` |
| كل الـ elements متساوية | `Θ(n²)` | `Θ(n)` | `Θ(n log n)` |
| أسوأ حالة | `Θ(n²)` | `Θ(n²)` | `Θ(n log n)` |
| Memory زيادة | `O(1)` | `O(1)` | `O(n)` |
| In place | آه | آه | لأ |

- **الـ Merge sort** دايمًا بيقسم ويعمل merge بنفس الطريقة، فهو `Θ(n log n)` مهما كان شكل الـ input.
- **الـ Selection sort** دايمًا بيدوّر في الجزء اللي مش مترتب كله على الـ minimum بتاعه، فعلى `n` من الـ elements بيعمل بالظبط `n(n − 1)/2` مقارنة، على أي input.
- **الـ Insertion sort** بيعتمد على الـ input. الـ inner loop بتاعته بتزق الـ key للشمال ورا كل element أكبر منه قبله، فبتلف مرة لكل **inversion**: وهي pair من المواقع `i < j` فيها `A[i] > A[j]`. الـ list المترتبة مفيهاش inversions، والـ list المعكوسة اللي قيمها مختلفة فيها `n(n − 1)/2`. وكل key كمان محتاج مقارنة واحدة بتوقّف الـ loop بتاعته (إلا لو وصل لأول الـ list)، فعدد المقارنات الكلي هو عدد الـ inversions زائد `n − 1` بالكتير. ولو فيه `I` من الـ inversions، الوقت بيبقى `Θ(n + I)`: يعني linear طول ما `I` هو `O(n)`.

على list كل الـ elements فيها متساوية، الاختبار `A[j] > key` بتاع الـ insertion sort بيطلع false على طول، عشان المساوي مش أكبر. كل key بيعمل مقارنة واحدة ويفضل مكانه، فالوقت `Θ(n)`.

### الـ In place

الـ sort بيبقى **in place** لما يرتب الـ list باستخدام memory زيادة قدها `O(1)` بس. الـ selection والـ insertion sort الاتنين in place: بيعملوا swap أو بيزقوا elements جوه الـ list بس. الـ merge sort مش in place: الـ merge بيكتب الـ output بتاعه في list منفصلة (`result`)، فالـ merge لـ `n` من الـ elements محتاج memory زيادة `Θ(n)`.

### إزاي تعرف الـ sort من list مترتبة حتة منها

لو وقّفت كل algorithm في النص، هيسيب نمط مختلف:

| الـ Algorithm | شكل الـ list في النص |
|---|---|
| الـ Selection sort | فيه prefix شايل **أصغر** elements في الـ list كلها، بترتيبهم النهائي، والباقي بأي ترتيب |
| الـ Insertion sort | فيه prefix مترتب، بس شايل **أول** elements في الـ input، مش الأصغر في الكل، والباقي زي ما هو محدش لمسه |
| الـ Merge sort | الـ list متكونة من **blocks مترتبة** منفصلة (أنصاص، أرباع، ...) لسه ماتعملهمش merge مع بعض |

مثلًا، من الـ input اللي هو `5 1 4 2 8 3`، بعد خطوتين الـ selection sort بيدي `1 2 | 4 5 8 3` (أصغر قيمتين)، أما الـ insertion sort بعد ما يحط أول تلات elements بيدي `1 4 5 | 2 8 3` (مترتبين، بس 2 و3 لسه ناقصين). والـ merge sort، بعد ما يرتب النصين وقبل آخر merge، بيدي `1 4 5 | 2 3 8`: اتنين blocks مترتبين، لسه ماتعملهمش merge.

الأنماط دي ممكن تتداخل. الـ merge sort، أول ما يخلص أول block، بيبقى عنده prefix مترتب وباقي محدش لمسه، زي الـ insertion sort بالظبط. snapshot واحد مش دايمًا يقدر يفرّق بينهم، فدوّر على أوضح نمط.

---

## الـ Cheat sheet

- **الـ Divide and conquer:** قسّم لنسخ أصغر من نفس المسألة (divide)، حلها recursively (conquer) (والصغيرة حلها على طول: ده الـ base case)، وجمّع الحلول بتاعتها (combine). المسائل الزيادة اللي مش نسخ أصغر، زي الـ merge، بتتحسب شغل combine.
- **الـ Merge sort:** اقسم عند `⌈n/2⌉`، رتب النصين recursively، واعمل merge. الـ base case: طول 1. وقته `Θ(n log n)` على أي input، ومحتاج memory زيادة `Θ(n)`، فهو **مش in place**.
- **الـ Merge:** قارن الاتنين اللي في الأول، انسخ الأصغر (الـ `<=` بياخد من الشمال لو متساويين)، وبعدين انسخ اللي فاضل. بالكتير `n − 1` مقارنة لو فيه `n ≥ 1` من الـ elements على بعض، ولما list تبقى أصغر كلها، بالظبط قد عدد الـ elements اللي فيها.
- **الـ Recurrence:** `T(n) = a T(n/b) + f(n)`: يعني `a` من الـ calls، كل واحدة على حجم `n/b`، زائد `f(n)` شغل divide وcombine. الـ Merge sort: `2T(n/2) + Θ(n)`. الـ Binary search: `T(n/2) + O(1)`.
- **من الكود:** الـ base case بيدي `T(small) = c₁`، وكل recursive call بيزود `T` على الحجم بتاعه، والـ loops اللي عددها ثابت بتبقى constants، والأرقام اللي بتضرب في **القيمة اللي الـ call بترجّعها** مش بتدخل في الـ recurrence.
- **الـ Recursion tree:** بدّل `Θ(n)` بـ `cn` واجمع الشغل level ورا level. الـ Merge sort (و`n` أُس من أُسس الـ 2): `lg n` من الـ levels كل واحد بـ `cn` زائد `n` من الـ leaves، يعني `Θ(n lg n)`.
- **الـ Master theorem** لـ `aT(n/b) + O(nᵈ)`: لو `d > log_b a` بيدي `O(nᵈ)`، ولو `d = log_b a` بيدي `O(nᵈ log n)`، ولو `d < log_b a` بيدي `O(n^(log_b a))`. محتاج subproblems حجمها متساوي.
- **ضرب الـ integers (أرقام فيها `n` من الـ digits):** طريقة المدرسة `O(n²)`. قسّم `x = a · 10^(n/2) + b` و`y = c · 10^(n/2) + d`: فيبقى `xy = ac · 10ⁿ + (ad + bc) · 10^(n/2) + bd`. أربع ضربات recursive: `4T(n/2) + O(n) = O(n²)`.
- **الـ Karatsuba:** `ad + bc = (a + b)(c + d) − ac − bd`، فبقوا تلات ضربات: `3T(n/2) + O(n) = O(n^(log₂ 3)) ≈ O(n^1.585)`. في `5678 × 1234`: 672، و2652، و6164 − 672 − 2652 = 2840، والمجموع 7006652.
- **مقارنة الـ sorts:** الـ selection دايمًا `n(n − 1)/2` مقارنة، والـ insertion عدد الـ inversions زائد `n − 1` بالكتير (المترتبة أو اللي كلها متساوية `Θ(n)`، والمعكوسة `Θ(n²)`)، والـ merge sort دايمًا `Θ(n log n)`. وفي النص، الـ selection بيسيب أصغر القيم في الأول، والـ insertion بيسيب prefix مترتب من أول الـ elements، والـ merge sort بيسيب blocks مترتبة منفصلة.

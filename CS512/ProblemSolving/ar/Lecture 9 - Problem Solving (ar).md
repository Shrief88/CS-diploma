---
tags: [cs512, python, divide-and-conquer, problem-solving]
course: "CS512"
lecture: 9
date: 2026-12-16
source_hash: a515afa972d5
---
# المحاضرة 9: حل المسائل

## الـ Practice sheet

الأسئلة الأربعة جايين من تلات sheets، ومترقمين هنا من Q1 لـ Q4: الـ insertion sort قصاد الـ merge sort على inputs خاصة، والـ sorts اللي in place والـ snapshots اللي مترتبة حتة منها، وعدد المقارنات على organ-pipe array، وrecurrence لـ recursive function. المقارنات مع الـ selection والـ insertion sort بتستخدم [[Lecture 9 - Divide and Conquer#8. Merge sort and the Lecture 2 sorts|الـ merge sort والـ sorts بتوع المحاضرة 2]].

### Q1: الـ Insertion sort قصاد الـ merge sort على inputs خاصة

> "خد الـ insertion sort والـ merge sort. لكل algorithm، إيه الـ asymptotic upper bound للـ running time في أسوأ حالة لو عرفت كمان إن (a) الـ input مترتب أصلًا، (b) الـ input مترتب بالعكس، (c) الـ input عبارة عن list فيها `n` نسخة من نفس الرقم؟ برّر كل إجابة في جملة واحدة."

**الـ Merge sort** بياخد `Θ(n log n)` على أي input: بيقسم الـ list نصين ويعمل merge في كل level مهما كانت القيم، وكل level من الـ merge لسه بينسخ الـ elements كلهم، وعددهم `n` (شوف [[Lecture 9 - Divide and Conquer#3. Solving the recurrence with a recursion tree|الـ recursion tree]]). فهو `O(n log n)` في التلات حالات.

**الـ Insertion sort** بيعتمد على كل key محتاج يتحرك قد إيه:

| الـ Input | الـ Insertion sort | الـ Merge sort | ليه الـ insertion sort بياخد الوقت ده |
|---|---|---|---|
| (a) مترتب أصلًا | `O(n)` | `O(n log n)` | كل key بيتقارن مرة واحدة بالـ neighbor اللي على شماله، واللي مش أكبر منه، فجسم الـ inner loop عمره ما بيتنفذ: `n − 1` مقارنة. |
| (b) معكوس | `O(n²)` | `O(n log n)` | لو القيم مختلفة، كل key بيبقى أصغر من كل اللي قبله، فبيتزق ورا الجزء المترتب كله: `1 + 2 + ... + (n − 1) = n(n − 1)/2` من الـ shifts. |
| (c) فيه `n` نسخة من رقم واحد | `O(n)` | `O(n log n)` | الاختبار `A[j] > key` بيطلع false مع الـ elements المتساوية، فبرضه كل key بيعمل مقارنة واحدة ومش بيتحرك. |

فالـ insertion sort بيكسب الـ merge sort على الـ inputs المترتبة واللي كلها متساوية، وبيخسر على الـ input المعكوس.

> [!warning] الحالة (c) معتمدة على الـ `>` الـ strict
> الـ inner loop بتزق بس الـ elements اللي أكبر من الـ key **بشكل strict**. لو الـ insertion sort مكتوب بـ `A[j] >= key`، هيزق كل element مساوي وهياخد `Θ(n²)` في الحالة (c).

### Q2: الـ sorts اللي in place، وأنهي sort طلّع كل snapshot

> "(a) أنهي من دول in-place sorts: الـ selection sort، والـ insertion sort، والـ merge sort؟"

**الـ Selection sort والـ insertion sort.** الاتنين بيرتبوا الـ list باستخدام memory زيادة قدها `O(1)` بس (swap، أو `key` متخزن وindex). الـ merge sort مش in place: خطوة الـ merge بتاعته بتكتب في output list منفصلة، ودي محتاجة memory زيادة `Θ(n)`.

> "(b) كل سطر تحت هو الـ array في نص الشغل بتاع واحد من الـ selection sort والـ merge sort والـ insertion sort. قول الـ sort algorithm بتاع كل سطر."

```text
01 02 04 64 12 08 35 09 51 07 77 33 44 19 25 85 98 13 27 56
12 25 51 64 77 01 07 08 09 35 04 19 33 44 02 85 98 13 27 56
12 25 51 64 77 08 35 09 01 07 04 33 44 19 02 85 98 13 27 56
```

استخدم الأنماط اللي في [[Lecture 9 - Divide and Conquer#Recognizing a sort from a partly sorted list|إزاي تعرف الـ sort من list مترتبة حتة منها]]:

| السطر | الـ Algorithm | السبب |
|---|---|---|
| 1 | **Selection sort** | أول تلات elements، `01 02 04`، هم أصغر تلات قيم في الـ array كلها، وبالترتيب. |
| 2 | **Merge sort** | الـ 20 element بيتقسموا لنصين كل واحد 10، وبعدين لأرباع كل واحد 5. أول ربعين، `12 25 51 64 77` و`01 07 08 09 35`، كل واحد فيهم مترتب بس ماتعملهمش merge مع بعض، والباقي لسه مش مترتب. |
| 3 | **Insertion sort** | أول خمس elements، `12 25 51 64 77`، مترتبين، بس مش هم أصغر القيم (01 و02 لسه على اليمين). |

التصنيفات دي ماشية ورا الـ answer key بتاع الـ sheet، اللي بيقرا كل سطر بأوضح نمط فيه. السطر 3 لوحده ممكن برضه يبقى merge sort بعد ما خلص أول block فيه خمسة على طول، عشان ده كمان بيسيب prefix مترتب وباقي محدش لمسه، شوف [[Lecture 9 - Divide and Conquer#Recognizing a sort from a partly sorted list|الـ note]].

### Q3: المقارنات على organ-pipe array

> "الـ organ-pipe array فيها نسختين من الأرقام من 1 لـ `n`، الأولى بترتيب تصاعدي، وبعدين التانية بترتيب تنازلي. لـ `n = 8`: `1 2 3 4 5 6 7 8 8 7 6 5 4 3 2 1`. طول الـ array هو `2n`. كام مقارنة بيعملها (a) الـ selection sort، (b) الـ insertion sort، (c) الـ merge sort، كـ function في `n`؟ في الـ merge sort، افترض إن `n` أُس من أُسس الـ 2."

خلي `m = 2n` هو طول الـ array.

**(a) الـ Selection sort: حوالي `2n²`.** الـ selection sort بيعمل `m(m − 1)/2` مقارنة على **أي** array طولها `m`، عشان كل خطوة بتدوّر في الجزء اللي مش مترتب كله. ولما `m = 2n` ده بيبقى `2n(2n − 1)/2 = 2n² − n`، يعني حوالي `2n²`.

**(b) الـ Insertion sort: حوالي `n²`.** المقارنات بتاعته هي عدد الـ **inversions** (الـ pairs اللي مش في ترتيبها) زائد مقارنة توقيف واحدة بالكتير لكل key. عِد الـ inversions:

- النص الشمال `1 2 ... n` تصاعدي، فمفيهوش inversions.
- القيمة `i` اللي في النص اليمين جاية بعد الـ `n − i` قيمة الأكبر منها، وهم `i + 1, ..., n`، في النص الشمال، وبعد نفس الـ `n − i` قيمة الأكبر اللي قبلها في النص اليمين (عشان هو تنازلي). ده `2(n − i)` من الـ inversions.
- لو جمعت على `i = 1, ..., n`: `0 + 2 + 4 + ... + 2(n − 1) = n(n − 1)`.

كل key من الـ `2n − 1` (كل element بعد الأول) كمان بيعمل مقارنة واحدة بتوقّف الـ loop بتاعته، عشان أول element، اللي هو 1، عمره ما بيبقى أكبر من أي key، فمفيش key بيعدّي أول الـ array. المجموع: `n(n − 1) + (2n − 1) = n² + n − 1`، يعني حوالي `n²`.

**(c) الـ Merge sort: حوالي `n log₂ n`.** لاتنين lists طولهم متساوي، الـ merge بيعمل أقل عدد مقارنات لما كل element في list يبقى أصغر من كل element في التانية: بيقارن بس لحد ما الـ list اللي فيها القيم الأصغر تخلص، وده نص الـ elements.

- ترتيب النص الشمال (مترتب، وطوله `n`) بياخد `½ n log₂ n` مقارنة. في الـ list المترتبة، كل element في الـ sublist الشمال أصغر من كل element في الـ sublist اليمين، فكل merge بيقف بعد ما الـ sublist الشمال تخلص: `log₂ n` من الـ levels بتاعة الـ merges، و`n/2` مقارنة في كل level.
- ترتيب النص اليمين (معكوس، وطوله `n`) برضه بياخد `½ n log₂ n`. في الـ list المعكوسة الموضوع بالعكس: كل element في الـ sublist اليمين أصغر من كل element في الشمال، فكل merge بيقف بعد ما الـ sublist اليمين تخلص، وبرضه ده نص الـ elements.
- آخر merge لـ `1 2 ... n` مع `1 2 ... n` بيداخل الاتنين lists في بعض، فبيعمل الـ `2n − 1` مقارنة كاملين.

المجموع: `n log₂ n + 2n − 1`، يعني حوالي `n log₂ n`.

لـ `n = 8` (الطول 16)، لو شغّلت التلات sorts بتوع المحاضرة وعدّيت المقارنات، بتتأكد من المعادلات بالظبط:

| الـ Sort | المعادلة | `n = 8` |
|---|---|---|
| Selection | `2n² − n` | 120 |
| Insertion | `n² + n − 1` | 71 |
| Merge | `n log₂ n + 2n − 1` | 39 |

### Q4: recurrence لـ `boo(n)`

> "اكتب base case وrecurrence للـ runtime بتاع الـ function اللي تحت. تقدر تستخدم `c1` و`c2` في الـ recurrence بتاعك. مش محتاج تحله."

```c
int boo(int n) {
    if (n < 2)
        return n + 5;
    else {
        for (int i = 0; i < 1000; i++) {
            print i
        }
        return n * boo(n / 2) + 4 * boo(n / 3);
    }
}
```

امشي على الخطوات اللي في [[Lecture 9 - Divide and Conquer#Writing a recurrence from code|إزاي تكتب recurrence من الكود]]:

1. **الـ Base case:** لما `n < 2`، الـ function بترجّع `n + 5` من غير recursion. ده شغل ثابت.
2. **الـ Recursive calls:** الفرع بتاع `else` بيعمل **اتنين** calls بالظبط، واحدة على `n / 2` وواحدة على `n / 3`.
3. **الباقي:** الـ loop دايمًا بتلف 1000 مرة مهما كان `n`، فهي constant. والضرب في `n` والضرب في 4 والجمع هم شوية operations تانية وقتها ثابت.

```text
T(n) = c₁                          if n < 2
T(n) = T(⌊n/2⌋) + T(⌊n/3⌋) + c₂    if n ≥ 2
```

الـ `n *` والـ `4 *` بيضربوا في **القيم** اللي الـ calls بترجّعها، فمش بيظهروا كـ coefficients: الإجابة مش `n T(n/2) + 4T(n/3)`. والـ `1000` كمان مش بيظهر، عشان عدد اللفات الثابت بيدخل جوه الثابت `c₂`.

(القسمة في الـ `int` بتقرّب لتحت، فالأحجام هي `⌊n/2⌋` و`⌊n/3⌋`.)

السؤال مش طالب منك تحله، والـ master theorem مش هيقدر، عشان الاتنين calls حجمهم مختلف. بس تقدر برضه تحطله bound. كل call بتعمل شغل ثابت غير الـ calls بتاعتها، فالوقت متناسب مع عدد الـ calls. الاتنين calls على `n/2` بالكتير، فالـ call tree مش أكبر من بتاعة `T(n) = 2T(n/2) + c₂`، اللي بتقسم نصين مرتين في كل call وفيها حوالي `2n − 1` من الـ calls بالكتير، زي بتاعة الـ merge sort: يعني `O(n)`. ولو مشيت ورا الـ calls اللي بتقسم نصين بس، هتلاقي سلسلة فيها حوالي `log₂ n` من الـ calls جوه بعض: يعني `Ω(log n)`.

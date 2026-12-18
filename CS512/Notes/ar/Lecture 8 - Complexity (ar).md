---
tags: [cs512, python, complexity, asymptotic-analysis, big-o, ram-model, loop-analysis]
course: "CS512"
lecture: 8
date: 2026-12-16
source: "Lecture 8 Complexity.pdf, Lecture 8 Asymptotic Analysis Examples.pdf"
source_hash: f43524cd3ce2
---
# المحاضرة 8: الـ Complexity

> [!summary] الفكرة في سطر واحد
> عشان تقارن بين algorithms من غير ما تشغّلهم، عِد الخطوات اللي بياخدوها على كمبيوتر ماشي بالـ **RAM model**، واوصف العدد ده بيكبر إزاي مع حجم الـ input اللي هو `n`. بعد كده الـ asymptotic notation **بتشيل الـ constant factors والـ lower-order terms**: الـ `O` هي upper bound، والـ `Ω` هي lower bound، والـ `Θ` هي tight bound. وفي الـ loops، **اجمع** تكلفة الـ loops اللي بتشتغل ورا بعض، و**اضرب** (أو اجمع) تكلفة الـ loops اللي جوه بعض.

اللي قبلها: [[Lecture 7 - Bellman-Ford]] · اللي بعدها: [[Lecture 9 - Divide and Conquer]] · حل المسائل: [[Lecture 8 - Problem Solving]]

> [!info] المحتوى ده جاي منين
> الأقسام ماشية ورا الـ decks الاتنين بتوع المحاضرة (الـ slides بتاعة الـ complexity، وبعدها أمثلة الـ asymptotic analysis)، والـ 16 سؤال اللي في الـ practice sheets محلولين في [[Lecture 8 - Problem Solving]]. ضفنا عشان الـ sheet: إثبات إن حاجة غلط بالتناقض (contradiction)، والـ little-o، وترتيب للـ growth rates، وقسم صغير عن عد الـ recursive calls. وهتلاقي كل إضافة وكل تصحيح للـ slides متوضح في مكانه.

---

## 1. ليه تحلل الـ algorithm قبل ما تشغّله

افترض إن عندك اتنين algorithms لنفس المسألة. ممكن تعمل implementation للاتنين وتقيس الوقت، بس الوقت ده معتمد على اللغة، والـ compiler، والـ machine، وحتى على الـ machine كانت بتعمل إيه تاني ساعتها. برنامج C ممكن يشتغل أسرع مرتين من نفس الـ algorithm مكتوب بـ Java. الفرق ده (الضعف) ملوش أي علاقة بالـ **algorithm**، عشان البرنامجين بيعملوا نفس الخطوات بالظبط.

عشان كده بندرس الـ algorithms بطريقة **مستقلة عن اللغة ومستقلة عن الـ machine** (language-independent وmachine-independent). الـ slides بتسمّي أداتين لده:

1. الـ **RAM model of computation**، وده بيقول إيه اللي يتحسب خطوة واحدة، و
2. الـ **asymptotic analysis**، وأساسها الـ "Big Oh" notation، ودي بتقول عدد الخطوات بيكبر إزاي لما الـ input يكبر.

[[Lecture 1 - Introduction]] قدّمت الفكرتين دول بشكل مبدئي على إنهم "عِد الـ operations" و"الـ order of growth". المحاضرة دي بتخليهم مظبوطين.

---

## 2. الـ RAM model of computation

الـ **Random Access Machine (RAM)** هي كمبيوتر خيالي. في الـ RAM model، الـ running time بتاع algorithm على input معين هو **عدد الخطوات اللي بياخدها**. الـ model ده ليه تلات افتراضات:

1. كل **simple operation** (`+`، و`*`، و`−`، و`=`، و`if`، والـ function call) بتاخد **time step واحدة** بالظبط.
2. **الـ loops والـ subroutines مش simple operations.** دي معمولة من خطوات كتير: loop بتلف `n` مرة بتكلف `n` مرة قد الـ body بتاعها.
3. كل **memory access** بياخد time step واحدة بالظبط، وعندك **memory قد ما انت عايز**.

```python
def total(A):
    s = 0              # 1 step
    for x in A:        # the loop runs n times
        s = s + x      # 2 steps per iteration (+ and =)
    return s           # 1 step
```

(الـ function اللي اسمها `total` دي بتاعتنا، مش من الـ slides.) لو عديت بالطريقة دي، `total` بتاخد حوالي `2n + 2` خطوة على list فيها `n` رقم. الثابت بالظبط معتمد على انت بتعد إيه (هل الـ bookkeeping بتاع الـ loop نفسها خطوة؟)، بس أي عد معقول هيطلع "ثابت مضروب في `n`، زائد ثابت".

### الـ model غلط، وبرضه مفيد

ولا افتراض من التلاتة صح على machine حقيقية:

- ضرب رقمين بياخد وقت أكتر من جمعهم على أغلب الـ processors (ده بيكسر الافتراض 1).
- الـ compilers بتعمل unroll للـ loops، والـ processors بتشغّل threads بالتوازي (ده بيكسر الافتراض 2).
- وقت الـ memory access معتمد على الـ data قاعدة فين: في الـ cache، ولا الـ main memory، ولا الـ disk (ده بيكسر الافتراض 3).

الـ slides بتسمّي ده "zero for three" (صفر من تلاتة)، وبتشبّه الـ RAM model بـ **flat-earth model** (إن الأرض مسطحة). الأرض مش مسطحة، بس الخريطة المسطحة هي بالظبط اللي انت عايزه عشان تخطط لمشوار على رجلك جوه المدينة. وبنفس الطريقة، الـ RAM model بسيط كفاية إنك تفكر بيه، ومقارنة الـ growth rates هي بالظبط السؤال اللي بنستخدمه فيه. تكلفة الـ operations الحقيقية بتختلف بـ constant factors تقريبًا (الضرب ممكن يكلف قد كام عملية جمع، والـ cache miss قد قرايات سريعة كتير)، والـ asymptotic analysis كده كده بتشيل الـ constant factors. بس خلي بالك من الحدود: operation تكلفتها بتكبر مع الـ data، زي ضرب أرقام فيها آلاف الـ digits، مش خطوة واحدة على machine حقيقية.

---

## 3. الـ Best case والـ worst case والـ average case

عدد الخطوات معتمد على الـ **input** نفسه، مش بس على حجمه. الـ linear search بيلاقي key في المكان 1 بعد مقارنة واحدة، والـ key اللي مش موجود بعد `n` مقارنة. ولكل حجم `n` فيه inputs كتير، وكل واحد منهم بياخد عدد خطوات معين.

تخيّل كل input على إنه نقطة: المحور الأفقي هو حجم الـ input اللي هو `n`، والمحور الرأسي عدد الخطوات. فوق كل `n` فيه عمود نقط، نقطة لكل input من الحجم ده. في الـ linear search لما `n = 4`، الـ key ممكن يبقى في المكان 1 أو 2 أو 3 أو 4، أو مش موجود، فالعمود فيه نقط عند 1 و2 و3 و4 و4 مقارنات (لو عديت بس الـ checks بتاعة `x ≠ aᵢ`). تلات منحنيات بيلخصوا الأعمدة: الـ worst case بيوصل أعلى نقطة في كل عمود، والـ best case أوطى نقطة، والـ average case بيعدي من النص.

```mermaid
---
config:
  themeVariables:
    xyChart:
      plotColorPalette: "#d9480f, #1c7ed6, #2b8a3e"
---
xychart-beta
    title "Linear search: comparisons by input size"
    x-axis "Input size n" [1, 2, 3, 4, 5, 6, 7, 8]
    y-axis "Comparisons" 0 --> 9
    line [1, 2, 3, 4, 5, 6, 7, 8]
    line [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5]
    line [1, 1, 1, 1, 1, 1, 1, 1]
```

من فوق لتحت، التلات خطوط هما الـ worst case (`n`، الـ key في الآخر أو مش موجود)، والـ average case (`(n + 1)/2`، على افتراض إن الـ key موجود وفرصته متساوية إنه يبقى في أي مكان، فنقطة الـ key اللي مش موجود متشالة من المتوسط)، والـ best case (1، الـ key في الأول). أي input حجمه `n` بيقع في حتة ما بين الخط اللي فوق والخط اللي تحت.


| الـ Complexity | تعريفها | الـ Linear search (`n` من الـ elements) |
|---|---|---|
| **الـ Worst case** | **أكبر** عدد خطوات على كل الـ inputs اللي حجمها `n` | `n` مقارنة (الـ key في الآخر أو مش موجود) |
| **الـ Best case** | **أقل** عدد خطوات على كل الـ inputs اللي حجمها `n` | مقارنة واحدة (الـ key في الأول) |
| **الـ Average case** (الـ expected time) | **متوسط** عدد الخطوات على كل الـ inputs اللي حجمها `n` | حوالي `n/2` مقارنة، لو كل الأماكن فرصتها متساوية |

كل واحد من دول function عادية في `n`، متعرّفة كويس زي `y = x² − 2x + 1`. الـ average case هو expected value، زي متوسط نتيجة رمية زهر، فمحتاج افتراض عن احتمال كل input.

الكورس ده بيركز على الـ **worst case**. ده بيديك ضمان: مفيش input حجمه `n` هياخد خطوات أكتر من كده. الـ average case عادةً أصعب بكتير إنك تحسبه، عشان لازم تعرف (أو تفترض) الـ distribution بتاع الـ inputs.

> [!warning] الـ Best case مش معناه "n صغيرة"
> الـ best case هو أرخص input **من حجم معين `n`**، مثلًا list مترتبة في الـ insertion sort. مش هو "الـ input اللي فيه `n = 1`". كل حالة من التلاتة هي function في `n`.

---

## 4. الـ Big-O notation

### ليه نبسّط

إنك تعد عدد خطوات الـ RAM بالظبط في الـ worst case محتاج الـ algorithm يبقى مكتوب كبرنامج كامل، والإجابة بتعتمد على تفاصيل محدش مهتم بيها (هل الكود استخدم `switch` ولا `if`s جوه بعض؟). ممكن في الآخر تطلع بحاجة زي

`T(n) = 12754n² + 4353n + 834 log₂ n + 13546`

كل الدقة دي مبتقولكش حاجة أكتر من "الوقت بيكبر بشكل تربيعي مع `n`". الـ Big-O notation بتحتفظ بالجزء ده بس. والـ slides بتلخصها في سبع كلمات:

> **Suppress constant factors and lower-order terms.** (شيل الـ constant factors والـ lower-order terms.)

- الـ **Constant factors** (زي 12754) معتمدة على الـ system زيادة عن اللزوم: بتتغير مع اللغة والـ compiler والـ hardware.
- الـ **Lower-order terms** (زي `4353n`) ملهاش لازمة مع الـ inputs الكبيرة: لما `n = 10⁶`، الـ `12754n²` بيبقى أكبر من `4353n` حوالي `3,000,000` مرة.

فـ `T(n)` اللي فوق هو `O(n²)`، و`f(n) = 2n` و`g(n) = n` هما هما في تحليل الـ Big-O: الاتنين `O(n)`.

### التعريف

خلي `f` و`g` يكونوا functions من الـ integers أو الـ real numbers للـ real numbers. بنقول إن **`f(x)` هو `O(g(x))`** لو فيه ثوابت `C > 0` و`k` بحيث إن

`|f(x)| ≤ C · |g(x)|` لما `x > k`.

اقراها "`f(x)` is big-O of `g(x)`" أو "`g` asymptotically dominates `f`". الثابتين `C` و`k` اسمهم **witnesses**، و**pair واحد** من الـ witnesses كفاية عشان تثبت العلاقة.

بالكلام: بعد نقطة معينة `k`، مضاعف ثابت من `g` بيفضل فوق `f` على طول. اللي بيحصل لما `x` صغيرة ملوش لازمة، و`g` نفسها ممكن جدًا تبقى تحت `f` في كل حتة: المطلوب بس إن `C · g` هي اللي تفضل فوقها. الـ Big-O بتديك **upper bound** على نمو `f`.

القيمة المطلقة مهمة بس مع الـ functions اللي ممكن تبقى سالبة. الـ running times وعدد الخطوات عمرهم ما بيبقوا سالبين، فبالنسبة لهم الشرط ببساطة `f(x) ≤ C · g(x)` لما `x > k`. ومن هنا ورايح، الأمثلة اللي عن الـ running times هتستخدم `n` لحجم الـ input ومن غير الشُرط.

### إزاي تستخدم التعريف

**اثبت إن `f(x) = x² + 2x + 1` هو `O(x²)`.**

لما `x > 1`، الاتنين `x < x²` و`1 < x²` صح. بدّل كل term أصغر بـ `x²`:

`0 ≤ x² + 2x + 1 ≤ x² + 2x² + x² = 4x²` لكل `x > 1`.

فـ `C = 4` و`k = 1` هما witnesses، و`f(x)` هو `O(x²)`. فيه pairs تانية بتنفع برضه (مثلًا `C = 2` و`k = 3`)، بس انت محتاج واحد بس.

```mermaid
---
config:
  themeVariables:
    xyChart:
      plotColorPalette: "#d9480f, #1c7ed6, #2b8a3e"
---
xychart-beta
    title "x² ≤ f(x) ≤ 4x² for x ≥ 1"
    x-axis "x" [0, 1, 2, 3, 4, 5]
    y-axis "Value" 0 --> 100
    line [0, 4, 16, 36, 64, 100]
    line [1, 4, 9, 16, 25, 36]
    line [0, 1, 4, 9, 16, 25]
```

الخط اللي فوق هو `4x²`، واللي في النص `f(x) = x² + 2x + 1`، واللي تحت `x²`. عند `x = 0`، `f(0) = 1` بيبقى فوق `4x² = 0`. الخطوط بتتقابل عند `x = 1`، ومن هناك ورايح `4x²` بيفضل فوق `f`. فـ `k = 1` ينفع يبقى threshold لـ `C = 4` (ومش هو الوحيد: أي `k` أكبر بينفع برضه). والخط اللي تحت، `x²`، بيفضل تحت `f`، وده عادي بالنسبة للـ Big-O، وهو بالظبط اللي الـ Big-Omega bound في القسم الجاي بيستخدمه.

**إنك تثبت إن حاجة *مش* `O(g)`** (إضافة) بيتعمل بالتناقض. هل `n²` هو `O(n)`؟ لو كان كده، يبقى فيه `C` و`k` بحيث `n² ≤ C · n` لكل `n > k`. لو قسمت على `n` هيطلع `n ≤ C` لكل `n > k`، وده بيقع أول ما `n` تبقى أكبر من `k` ومن `C` الاتنين. مفيش witnesses، فـ `n²` مش `O(n)`.

> [!note] الـ "f(x) = O(g(x))" مش معادلة
> هتشوف كتير `f(x) = O(g(x))` بدل "`f(x)` هو `O(g(x))`". ده استخدام غلط لعلامة اليساوي: معناه إن فيه inequality بتتحقق لما `x` تكبر، ومتقدرش تقلبها (`O(n²) = n` ملهاش معنى). وعادي برضه تكتب `f(x) ∈ O(g(x))`، عشان `O(g(x))` في الحقيقة هي **set** كل الـ functions اللي هي `O(g(x))`.

> [!question]- اختبر نفسك: لاقي witnesses تثبت إن `3n + 5` هو `O(n)`.
> لما `n > 5`، يبقى `5 < n`، فـ `3n + 5 < 3n + n = 4n`. يعني `C = 4` و`k = 5` بينفعوا. (و`C = 8` و`k = 1` بينفعوا برضه، عشان `5 ≤ 5n` لما `n ≥ 1`.)

---

## 5. الـ Big-Omega والـ Big-Theta

الـ Big-O بتقول "على الأكثر" وبس. إنك تقول إن الـ linear search هو `O(n³)` كلام صح بس ملوش فايدة. فيه notations تانيين بيدوك الاتجاه التاني والـ rate بالظبط.

### الـ Big-Omega: الـ lower bound

**`f(x)` هو `Ω(g(x))`** لو فيه ثوابت `C` (موجب) و`k` بحيث إن

`|f(x)| ≥ C · |g(x)|` لما `x > k`.

اقراها "`f(x)` is big-Omega of `g(x)`". الـ Big-Omega بتقولك إن function بتكبر **على الأقل بنفس سرعة** function تانية.

مثال: `x² + 2x + 1 ≥ x²` لكل `x > 0`، فـ `C = 1` و`k = 0` بيثبتوا إن `x² + 2x + 1` هو `Ω(x²)`.

### الـ Big-Theta: الـ tight bound

**`f(x)` هو `Θ(g(x))`** لو `f(x)` هو `O(g(x))` **و**`f(x)` هو `Ω(g(x))`. وبنفس المعنى، فيه ثوابت موجبة `C₁` و`C₂` وثابت `k` بحيث إن

`C₁ · |g(x)| ≤ |f(x)| ≤ C₂ · |g(x)|` لما `x > k`.

وبالنسبة للـ running times، اللي عمرها ما بتبقى سالبة، ده بيبقى `C₁ · g(n) ≤ f(n) ≤ C₂ · g(n)`.

بنقول "`f` is big-Theta of `g`"، أو "`f(x)` is of **order** `g(x)`"، أو إن "`f(x)` و`g(x)` من **نفس الـ order**". ومن المثالين اللي فوق، `x² + 2x + 1` هو `Θ(x²)` بـ `C₁ = 1` و`C₂ = 4` و`k = 1`.

### الـ Little-o: أبطأ بشكل strict

القسم ده إضافة مننا. الـ quizzes اللي في الـ slides بتستخدم الـ notation دي من غير ما تعرّفها. **`f(n)` هو `o(g(n))`** لما `f` بتكبر **أبطأ بشكل strict** من `g`: النسبة `f(n) / g(n)` بتروح لـ 0 لما `n` تكبر. مثلًا، `n² + n + 5` هو `o(5n⁷ + 2)`، بس `n²` مش `o(n²)`، عشان النسبة 1.

الـ Big-O بتسمح بـ "نفس الـ rate أو أبطأ"، والـ little-o بتسمح بـ "أبطأ" وبس.

> [!tip] اقرا الـ notations على إنها مقارنات
> فكّر فيهم على إنهم بيقارنوا growth rates: الـ `O` زي `≤`، والـ `Ω` زي `≥`، والـ `Θ` زي `=`، والـ little-o زي `<`. فلو قارنت `n² + n + 5` بـ `5n⁷ + 2` هتلاقيها "أصغر": هي `O(n⁷)` و`o(n⁷)`، بس مش `Ω(n⁷)` ومش `Θ(n⁷)`. وده بيديك القواعد كمان: `f` بتبقى `Θ(g)` بالظبط لما تبقى `O(g)` و`Ω(g)` الاتنين، و`f` بتبقى `O(g)` بالظبط لما `g` تبقى `Ω(f)`.

> [!warning] الـ O والـ Ω والـ Θ مش "worst وbest وaverage"
> لخبطة مشهورة ([[Lecture 2 - Search and Sort]] كتبت الـ best والـ average والـ worst cases بتوع الـ selection sort على إنهم `Ω(n²)` و`Θ(n²)` و`O(n²)`): التلات notations دول أنواع **bounds**، وكل واحدة فيهم تقدر توصف أي **case**. الـ worst case بتاع الـ insertion sort اللي في المحاضرة 2 هو `Θ(n²)`، والـ best case بتاعه `Θ(n)`. وجملة "الـ selection sort هو `Ω(n²)`" كلام عن lower bound، وهو هنا متحقق مع كل input.

---

## 6. مقارنة الـ growth rates

### الـ term المسيطر

في مجموع terms مش سالبة، **الـ term اللي بيكبر أسرع** هو اللي بيحدد الـ order. شيل الباقيين وشيل الـ constant factor بتاعه. (لو فيه terms سالبة، ممكن حاجات تلغي بعض: `n² − n²` بيطلع 0، مش `Θ(n²)`. الـ running times هي مجموع تكاليف مش سالبة، فده مبيحصلش.) الـ `5 + 0.001n³ + 0.025n` هو `Θ(n³)`، حتى لو `0.001` صغيرة أوي: لما `n` تبقى كبيرة، `n³` هي اللي بتكسب.

عشان تعرف أنهي term بيسيطر، استخدم الترتيب ده (إضافة)، من الأبطأ للأسرع:

`1  <  log log n  <  log n  <  (log n)²  <  √n  <  n  <  n log n  <  n²  <  n³  <  2ⁿ  <  3ⁿ  <  n!  <  nⁿ`

تلات حقايق بيغطوا أغلب المقارنات:

- **أي أُس للـ log بيكبر أبطأ من أي أُس موجب لـ `n`**، مثلًا `(log n)³` هو `o(√n)` وحتى `o(n^0.01)`.
- **أي polynomial بيكبر أبطأ من أي exponential زي `bⁿ` لما `b > 1`**، مثلًا `n¹⁰⁰` هو `o(1.01ⁿ)`.
- **الثابت ثابت، مهما كان كبير**: `10^(10^10)` لسه `O(1)`، و`log log n` بتعدّيه في الآخر.

لما يبقى صعب تقارن بين اتنين functions، بص على النسبة `f(n) / g(n)` لما `n` تكبر. لو بتروح لـ 0، يبقى `f` هو `o(g)`. لو بتستقر عند ثابت موجب، يبقى `f` هو `Θ(g)`. ولو بتكبر من غير حد، يبقى `f` هو `Ω(g)` بس مش `O(g)`. مثلًا، `log n / √n → 0`، فـ `√n` بيكبر أسرع من `log n`.

### هل الـ base بتاع الـ log فارق؟

هل `log n` و`log₂ n` و`log₃ n` مختلفين؟ كـ functions، آه. في الـ asymptotic notation، **لأ**. قاعدة تغيير الـ base بتقول

`log_a n = log_b n / log_b a`

و`log_b a` ثابت. مثلًا `log₂ n = log₁₀ n / log₁₀ 2 ≈ 3.32 · log₁₀ n`. وبما إن الـ constant factors بتتشال، يبقى `Θ(log₂ n) = Θ(log₃ n) = Θ(log₁₀ n)`، وبنكتب ببساطة `Θ(log n)`.

حقيقتين ليهم علاقة: `log(n²) = 2 log n` لسه `Θ(log n)`، بس `(log n)² = log² n` **مش** كده، ده بيكبر أسرع. والـ bases بتاعة الـ **exponentials** فارقة: `3ⁿ / 2ⁿ = 1.5ⁿ` بيكبر من غير حد، فـ `3ⁿ` مش `O(2ⁿ)`.

> [!question]- اختبر نفسك: إيه الـ tight bound بتاع `n log₃ n + n log₂ n`؟
> الـ terms الاتنين عبارة عن `n` مضروبة في log، والـ logs اللي ليها bases مختلفة بتختلف بثابت بس. فالـ terms الاتنين `Θ(n log n)` والمجموع بتاعهم كمان: `Θ(n log n)`.

### أسامي الـ growth rates المشهورة

| الـ Complexity | الاسم |
|---|---|
| `Θ(1)` | Constant complexity |
| `Θ(log n)` | Logarithmic complexity |
| `Θ(n)` | Linear complexity |
| `Θ(n log n)` | Linearithmic (log-linear) complexity |
| `Θ(nᵇ)` | Polynomial complexity |
| `Θ(bⁿ)`، و`b > 1` | Exponential complexity |
| `Θ(n!)` | Factorial complexity |

---

## 7. الـ Time complexity والـ space complexity

عشان تحكم على كفاءة algorithm على input من حجم معين، اسأل سؤالين:

- بيستخدم **وقت** قد إيه؟ دي الـ **time complexity** بتاعته.
- بيستخدم **memory** قد إيه من الكمبيوتر؟ دي الـ **space complexity** بتاعته.

الـ **Time complexity** بتقيس الـ growth rate بتاع الـ algorithm لما حجم الـ input يزيد، عن طريق إنها تعد **عدد الـ operations** (المقارنات، والجمع، والضرب، والـ assignments) اللي بيعملها. وبنتجاهل التفاصيل الصغيرة بتاعة الـ "housekeeping". بنقدّرها بالـ Big-O والـ Big-Theta، وبنستخدمها عشان نقرر إذا كان الـ algorithm **عملي** مع inputs من حجم معين، وعشان **نقارن** بين algorithms لنفس المسألة.

في الـ **space complexity**، عِد الـ **memory الزيادة** اللي الـ algorithm بيستخدمها فوق الـ input بتاعه: الـ variables، والـ arrays الجديدة، و(في الـ recursive functions) الـ call stack. الـ loop اللي مبتعملش غير إنها تحدّث كام variable بتستخدم `O(1)` من الـ extra space مهما لفت. أما الـ function اللي بتبني جدول `n × n` فبتستخدم `O(n²)` من الـ space، زي دي اللي من عندنا:

```python
def pairs_table(A):
    n = len(A)
    B = [[0] * n for _ in range(n)]   # n × n table: O(n²) extra space
    for i in range(n):
        for j in range(n):
            B[i][j] = A[i] + A[j]
    return B
```

الـ `pairs_table` وقتها `Θ(n²)` والـ extra space اللي بتستخدمها `Θ(n²)`، والـ `total` اللي في القسم 2 وقتها `Θ(n)` والـ extra space اللي بتستخدمها `O(1)`.

---

## 8. تحليل الـ loops

أغلب الوقت مش هتعد الخطوات واحدة واحدة. هتلاقي **الـ body بتاع كل loop بيتنفذ كام مرة**، وتجمّع الـ loops بخمس قواعد، تحت. الـ loops جاية من أمثلة الـ slides، والـ body اللي هو `// constant work` معناه statements بتاخد وقت `O(1)`.

### القاعدة 1: الـ loop اللي بتمشي بخطوة ثابتة على range طوله Θ(n) بتلف Θ(n) مرة

```c
for (i = 3; i <= n; i++)
    // constant work
```

`i` بياخد القيم `3, 4, ..., n`: يعني `n − 2` من الـ iterations، فهي `Θ(n)`. إنك تبدأ من 3 بدل 1 بيغيّر العدد بثابت.

```c
for (i = 3; i <= 2*n; i++)
    // constant work
```

`2n − 2` من الـ iterations: لسه `Θ(n)`، عشان الـ factor اللي هو 2 ثابت.

```c
for (i = 1; i <= n; i += 2)
    // constant work
```

`i = 1, 3, 5, 7, 9, ...`: حوالي `n/2` من الـ iterations، يعني `Θ(n)`. إنك تمشي بأي خطوة **ثابتة** `c` على range طوله حوالي `n` بيديك حوالي `n/c` من الـ iterations، ولسه linear. اللي فارق هو المسافة اللي بتقطعها: `for (i = 1; i <= 10; i++)` برضه بتمشي بخطوة 1، بس هي `Θ(1)`.

### القاعدة 2: الـ loop اللي بتضرب أو تقسم على ثابت بتلف Θ(log n) مرة

```c
for (i = 3; i <= n; i *= 2)
    // constant work
```

دلوقتي `i` **بيتضاعف**: `3, 6, 12, 24, ...`. بعد `t` من الـ iterations يبقى `i = 3 · 2ᵗ`، والـ loop بتقف أول ما ده يعدّي `n`، فـ `t ≈ log₂(n/3)`. وده `Θ(log n)`.

النمط بيبان أوضح لما الـ loop تبدأ من `i = 1`، فالقيم بتبقى `1, 2, 4, 8, 16`:

| `n` | 1 | 2 | 4 | 8 | 16 |
|---|---|---|---|---|---|
| عدد الـ Iterations | 1 | 2 | 3 | 4 | 5 |

إنك تضاعف `n` بيزوّد iteration **واحدة** بس: ده معنى logarithmic. (الـ slides بتحط الجدول ده جنب الـ loop اللي بتبدأ بـ `i = 3`، بس هو بتاع نسخة الـ `i = 1`. الـ loop اللي بتبدأ بـ `i = 3` بتعمل 1 و2 و3 و4 iterations لما `n` تبقى 4 و8 و16 و32، يعني نفس النمو بس مزحوح بثابت.) والـ loop اللي **بتقسم على اتنين**، زي

```c
int i = n;
while (i > 0)
    i /= 2;
```

هي `Θ(log n)` لنفس السبب. ده محتاج الـ loop variable يبدأ من ثابت موجب (أو من `n` في حالة القسمة على اتنين)، والـ factor يبقى ثابت أكبر من 1. الـ `i *= 1` عمرها ما هتقف، والـ `i *= 2` لو بدأت من 0 مبتتحركش.

### القاعدة 3: الـ nested loops بتتضرب لما عدد الـ inner مايعتمدش على الـ outer variable

```c
for (i = 1; i <= n; i++)
    for (j = 1; j <= n; j++)
        // constant work
```

لكل قيمة من الـ `n` قيمة بتوع `i`، الـ inner loop بتلف `n` مرة: `n · n = Θ(n²)`.

```c
for (i = 1; i <= n; i++)
    for (j = 1; j <= 1000; j++)
        // constant work
```

الـ inner loop دايمًا بتلف 1000 مرة، وده ثابت: `T(n) = Θ(n) · Θ(1) = Θ(n)`.

```c
for (i = 1; i <= n; i++)
    for (j = 1; j <= n*n; j++)
        // constant work
```

الـ inner loop بتلف `n²` مرة: `T(n) = Θ(n) · Θ(n²) = Θ(n³)`.

```c
for (i = 1; i <= n; i++)
    for (j = 1; j <= n*n; j *= 2)
        // constant work
```

الـ inner loop بتضاعف `j` لحد `n²`، فبالقاعدة 2 بتلف حوالي `log₂(n²) = 2 log₂ n` مرة، وده `Θ(log n)`. والمجموع `T(n) = Θ(n) · Θ(log n) = Θ(n log n)`. (الـ slides بتكتب الخطوة اللي في النص `Θ(logn²)`، ومعناها `log(n²)`، مش `(log n)²`.)

### القاعدة 4: لما عدد الـ inner يعتمد على الـ outer variable، اجمع عدد لفات الـ inner

```c
for (i = 1; i <= n; i++)
    for (j = 1; j <= i + 3; j++)
        // constant work
```

هنا الـ inner loop بتلف `i + 3` مرة، رقم مختلف مع كل `i`. اجمعهم:

`(1 + 3) + (2 + 3) + ... + (n + 3) = n(n + 1)/2 + 3n`

وده `Θ(n²)`.

> [!danger] تصحيح للـ slides: الـ loop اللي فيها `j <= i + 3` هي Θ(n²)، مش Θ(n)
> الـ slides بتدي الـ loop دي `Θ(n)`، مع `T(n) = Θ(1) * Θ(n)`. ده بيعامل الـ inner loop على إنها ثابتة، بس `j <= i + 3` بيخليها تلف لحد `n + 3` مرة. المجموع اللي فوق حوالي `n²/2`، فالإجابة `Θ(n²)`. الـ `+ 3` هو الجزء اللي ملوش لازمة، أما الـ `i` فهو اللي فارق. عشان `j` بيبدأ من 1 ويقف عند `i + 3`، المسافة اللي الـ inner loop بتغطيها بتكبر مع `i`. لو المسافة دي كانت ثابتة، الـ inner loop كانت هتبقى `Θ(1)`: زي `j <= 1000` من `j = 1`، أو `for (j = i; j <= i + 3; j++)`، اللي دايمًا بتلف 4 مرات.

نفس الحكاية بتحصل لما الـ inner loop تعد تنازلي لحد الـ outer variable:

```c
for (i = 0; i < N; i++)
    for (j = N; j > i; j--)
        a = a + i + j;
```

> [!question]- اعمل trace: الـ inner statement بيتنفذ كام مرة، وإيه الـ tight bound؟
> لما `i = 0` الـ inner loop بتلف `N` مرة (`j = N` نازل لحد 1)، ولما `i = 1` بتلف `N − 1` مرة، ...، ولما `i = N − 1` مرة واحدة. المجموع `N + (N − 1) + ... + 1 = N(N + 1)/2`، فالوقت `Θ(N²)` والـ extra space بتاعته `O(1)`.

### القاعدة 5: الـ loops اللي ورا بعض بتتجمع، والأكبر بيكسب

```c
for (i = 1; i <= n; i++)
    for (j = 1; j <= n; j += 5)
        // constant work
for (k = 1; k <= n/2; k++)
    // constant work
```

الـ pair اللي جوه بعض بيكلف `Θ(n) · Θ(n)` بالقاعدة 3 (الـ inner loop بتلف `n/5` مرة، ولسه `Θ(n)`)، والـ loop الأخيرة `Θ(n)`. الـ loops اللي ورا بعض **بتتجمع**: `T(n) = Θ(n²) + Θ(n) = Θ(n²)`، عشان الـ term المسيطر هو اللي بيكسب.

### الحدود الثابتة بتدي وقت ثابت

تكلفة الـ loop مبتكبرش مع `n` إلا لو الحدود بتاعتها بتكبر. بالـ Python:

```python
n = 100
x = y = 0
for i in range(n):            # n + n iterations: Θ(n)
    x += 1
for j in range(n):
    y += 1

for i in range(1000):         # 1000 · n iterations: Θ(n)
    for j in range(n):
        y += 1

for i in range(1000):         # 1000 · 1000 · 9 iterations: Θ(1)
    for j in range(1000):
        for s in range(9):
            y += 1
```

نفس الأشكال دي بـ `range(n)` في كل حتة، جوه بعض على مستويين وتلاتة، بتبقى `Θ(n²)` و`Θ(n³)`. كل حد بيبقى رقم ثابت بدل `n` بيشيل factor واحد من `n`. ولما **كل** الحدود تبقى أرقام، الكود بيتنفذ نفس عدد المرات مهما كان حجم الـ input، فهو `Θ(1)`. الثابت الكبير برضه ثابت.

---

## 9. الـ Complexity بتاعة الـ algorithms المشهورة

الـ slides بتطبّق قواعد العد على algorithms من [[Lecture 2 - Search and Sort]]، وبتعد المقارنات. الـ pseudocode بتاعهم بيرقّم الـ elements من 1 (`a₁, ..., aₙ`).

### إيجاد الـ maximum

```text
procedure max(a1, a2, ..., an: integers)
    max := a1
    for i := 2 to n
        if max < ai then max := ai
    return max
```

الـ loop بتلف `n − 1` مرة، وفي كل مرة مقارنة واحدة `max < aᵢ` (زائد الـ test بتاع الـ loop). كل input حجمه `n` بياخد نفس الـ `n − 1` مقارنة، فالـ time complexity هي `Θ(n)`.

### الـ Linear search

```text
procedure linear search(x: integer, a1, a2, ..., an: distinct integers)
    i := 1
    while (i ≤ n and x ≠ ai)
        i := i + 1
    if i ≤ n then location := i
    else location := 0
    return location
```

في الـ worst case، `x` مش موجود في الـ list. ساعتها الـ test بتاع الـ `while` بيتنفذ `n + 1` مرة:

- لما `i = 1, ..., n`، بيتعمل check على `i ≤ n` و`x ≠ aᵢ` الاتنين: `2n` مقارنة.
- لما `i = n + 1`، الشرط `i ≤ n` بيطلع false، فالـ test بيقف هناك من غير ما يعمل check على `x ≠ aᵢ`: مقارنة واحدة.
- الـ `if i ≤ n` اللي بعد الـ loop: مقارنة واحدة.

يبقى المجموع `2n + 2` مقارنة، فالـ worst case هو `Θ(n)`.

### الـ Binary search

```text
procedure binary search(x: integer, a1, a2, ..., an: increasing integers)
    i := 1      {i is the left endpoint of the interval}
    j := n      {j is the right endpoint of the interval}
    while i < j
        m := ⌊(i + j)/2⌋
        if x > am then i := m + 1
        else j := m
    if x = ai then location := i
    else location := 0
    return location
```

النسخة دي مختلفة عن بتاعة المحاضرة 2: عمرها ما بتقف بدري لما تقابل `x`. بتفضل تقسم الـ interval اللي هو `[i, j]` نصين لحد ما يفضل element واحد، وبعدين بتعمل equality check **واحد**. لما `n = 2ᵏ`، كل لفة في الـ loop بتقسم الـ interval نصين، فبيبقى فيه `k = log₂ n` لفة، في كل واحدة مقارنتين (`i < j` و`x > aₘ`)، زائد test أخير لـ `i < j` والـ check بتاع `x = aᵢ`: يعني `2 log₂ n + 2` مقارنة. الـ time complexity هي `Θ(log n)`، وعشان عمرها ما بتقف بدري، ده متحقق مع كل input.

### الـ Bubble sort

```text
procedure bubblesort(a1, ..., an: real numbers with n ≥ 2)
    for i := 1 to n − 1
        for j := 1 to n − i
            if aj > aj+1 then interchange aj and aj+1
```

فيه `n − 1` من الـ passes، والـ pass رقم `i` بيعمل `n − i` مقارنة:

`(n − 1) + (n − 2) + ... + 2 + 1 = n(n − 1)/2 = ½n² − ½n`

فالـ bubble sort بيعمل `Θ(n²)` مقارنة. النسخة دي مفيهاش check "اقف لو مفيش swaps"، فبتعمل نفس الـ `n(n − 1)/2` مقارنة مع **كل** input، حتى لو مترتب.

### الـ Insertion sort

الـ insertion sort اللي في الـ slides بيلاقي مكان كل element عن طريق إنه يعمل scan **من الشمال**، وده مختلف عن النسخة اللي في المحاضرة 2، اللي بتقارن الـ key بالـ neighbors اللي على شماله من اليمين:

```text
procedure insertion sort(a1, ..., an: real numbers with n ≥ 2)
    for j := 2 to n
        i := 1
        while aj > ai
            i := i + 1
        m := aj
        for k := 0 to j − i − 1
            aj−k := aj−k−1
        ai := m
```

في الـ pass رقم `j`، الـ `while` loop بتمشّي `i` من 1 لحد ما تلاقي أول `aᵢ ≥ aⱼ`. لو ده المكان `i`، الـ pass بيعمل `i` مقارنة، وبعدين الـ `for` loop بتزق الـ elements اللي عددهم `j − i` واللي ما بين المكان `i` والمكان `j − 1` خطوة لليمين. في الـ worst case بالنسبة للمقارنات، `aⱼ` بيبقى أكبر من كل اللي قبله (مثلًا، list من keys متزايدة بشكل strict)، فـ `i` بيمشي لحد `j` على طول (وهناك `aⱼ > aⱼ` بتطلع false): يعني `j` مقارنة. ولو جمعت على `j = 2, ..., n`:

`2 + 3 + ... + n = n(n + 1)/2 − 1`

وده `Θ(n²)`.

> [!danger] تصحيح للـ slides: عدد مقارنات الـ insertion sort هو n(n + 1)/2 − 1
> الـ slides بتكتب `2 + 3 + ... + n = n(n − 1)/2 − 1`. المجموع `1 + 2 + ... + n` هو `n(n + 1)/2`، فلو شيلت الـ 1 يطلع `n(n + 1)/2 − 1`. لما `n = 3` هتلاقي `2 + 3 = 5 = 3 · 4/2 − 1`، لكن `3 · 2/2 − 1 = 2`. النتيجة اللي هي `Θ(n²)` مبتتغيرش.

المقارنات مش هي الحكاية كلها في النسخة دي. كل pass بيعمل `i` مقارنة و`j − i` من الـ shifts، يعني `j` خطوة في الحالتين. الـ list المترتبة بتعمل أكتر عدد مقارنات ومفيهاش shifts، والـ list المعكوسة بتعمل مقارنة واحدة في كل pass بس بتزق كل حاجة. فنسخة الـ slides بتاخد وقت `Θ(n²)` مع **كل** input. أما نسخة المحاضرة 2 اللي من اليمين للشمال فهي اللي ليها best case بـ `Θ(n)`: في الـ list المترتبة، كل key بيتقارن مرة واحدة بالـ neighbor اللي على شماله ومفيش حاجة بتتحرك.

### الـ Selection sort

الـ selection sort بيعمل scan على الجزء اللي مش مترتب عشان يلاقي الـ minimum بتاعه في كل pass: `(n − 1) + (n − 2) + ... + 1 = n(n − 1)/2` مقارنة مع كل input، فهو `Θ(n²)` في الـ worst case (وفي الـ best case كمان).

### الخلاصة

| الـ Algorithm | المقارنات (الـ worst case) | الـ Time complexity |
|---|---|---|
| إيجاد الـ maximum | `n − 1` | `Θ(n)` |
| الـ Linear search | `2n + 2` | `Θ(n)` |
| الـ Binary search (النسخة دي) | `2 log₂ n + 2` لما `n = 2ᵏ` | `Θ(log n)` |
| الـ Bubble sort | `n(n − 1)/2` | `Θ(n²)` |
| الـ Insertion sort (النسخة دي) | `n(n + 1)/2 − 1` | `Θ(n²)` |
| الـ Selection sort | `n(n − 1)/2` | `Θ(n²)` |

### البحث في array واحدة أو اتنين

اتنين search functions صغيرين بيوروك إزاي تقرا loops محطوطة ورا بعض:

```text
def searchA(A, t)              {A has n integers}
    for i := 1 to n do
        if A[i] = t then return TRUE
    return FALSE

def searchAB(A, B, t)          {A and B have n integers each}
    for i := 1 to n do
        if A[i] = t then return TRUE
    for i := 1 to n do
        if B[i] = t then return TRUE
    return FALSE
```

في الـ worst case، `t` مش موجود في ولا array فيهم، فكل element بيتعمله check. الـ `searchA` بتعمل check على `n` من الـ elements: `Θ(n)`. والـ `searchAB` بتعمل check على `A` كلها، وبعدين على `B` كلها: `n + n = 2n` من الـ element checks، وده لسه `Θ(n)`، مش `Θ(n²)`، عشان الـ loops بتشتغل ورا بعض، مش جوه بعض (القاعدة 5).

---

## 10. عد الـ recursive calls

القسم ده إضافة مننا. الـ slides بتحلل الـ loops بس، لكن الـ practice sheet بيسأل كمان عن recursive functions صغيرة. حل الـ recurrences بالطريقة الصح جزء من [[Lecture 9 - Divide and Conquer]]، وفي الأسئلة دي قاعدة واحدة كفاية:

**الوقت الكلي = (عدد الـ calls) × (الشغل اللي بيتعمل في call واحدة)**، لما كل call تعمل تقريبًا نفس الشغل. ولما الشغل يتغير من call للتانية، اجمعه call ورا call، زي ما عملنا مع الـ loops المعتمدة على بعض.

```c
int smiley(int n) {
    if (n < 5)
        return n * n;
    for (int i = 0; i < 10000; i++)
        print(i);
    return smiley(n / 2);
}
```

كل call مش base (`n ≥ 5`) بتعمل 10,000 iteration للـ `print` (ثابت)، وبتعمل call لنفسها **مرة واحدة** بـ `n / 2`. سلسلة الـ calls هي `n, n/2, n/4, ...` لحد ما الـ argument ينزل تحت 5 (مثلًا 16 و8 و4)، يعني حوالي `log₂ n` من الـ calls. المجموع: `Θ(log n)`. دي نفس الـ loop اللي بتقسم على اتنين في القاعدة 2، بس مكتوبة كـ recursion.

النمط اللي لازم تعرفه:

| كل call بتعمل | وبتعمل call لنفسها على | المجموع |
|---|---|---|
| شغل `Θ(1)` | `n / 2`، مرة واحدة | `Θ(log n)` |
| شغل `Θ(n)` | `n − 2`، مرة واحدة | `n + (n − 2) + (n − 4) + ... ≈ n²/4`، فهي `Θ(n²)` |
| شغل `Θ(1)` | `n / 2`، **مرتين** | عدد الـ calls بيتضاعف في كل level، حوالي `n` من الـ calls في المجموع، فهي `Θ(n)` |

الصف الأخير بيفاجئ ناس كتير: اتنين calls على نص الـ input شكلهم "logarithmic"، بس الـ calls بتتفرع. الـ level 0 فيه call واحدة، والـ level 1 فيه 2، والـ level 2 فيه 4، وبعد `log₂ n` من الـ levels بيبقى فيه حوالي `n` من الـ calls تحت خالص. ولو جمعت `1 + 2 + 4 + ... + n ≈ 2n` يطلع `Θ(n)`.

---

## 11. الـ growth rates معناها إيه في الواقع

### الـ Running times مع أحجام input حقيقية

خد machine بتعمل operation واحدة في الـ nanosecond (`10⁹` في الثانية)، وinput حجمه `n = 1000`. الجدول بيعتبر عدد الـ operations بالظبط `1` و`log₂ n` و`n` و`n log₂ n` و`n²` و`nᶜ` و`2ⁿ` (الـ label بتاع `Θ` لوحده مبيحددش الثابت):

| الـ Growth | `Θ(1)` | `Θ(log n)` | `Θ(n)` | `Θ(n log n)` | `Θ(n²)` | `Θ(nᶜ)` | `2ⁿ` |
|---|---|---|---|---|---|---|---|
| الـ Operations | 1 | ≈ 10 | 1000 | ≈ 10,000 | 1,000,000 | `1000ᶜ` | `2¹⁰⁰⁰ ≈ 10³⁰¹` |
| الوقت | 1 ns | 10 ns | 1 µs | 10 µs | 1 ms | `10^(3c−9)` s | `10²⁸¹` ألف سنة |

(الـ slides بتكتب في راس العمود الأخير `2^Θ(nᶜ)`، وده الشكل العام للـ exponential time. الأرقام محسوبة لـ `c = 1`، يعني `2ⁿ`.)

ودي نفس المقارنة مع `n` بتكبر، على machine بتاخد `10⁻¹¹` ثانية لكل bit operation، وبرضه بعدد operations بالظبط `log₂ n` و`n` و...، و`n!`. (جدول الـ slides بيوري `3 × 10⁻⁷` ثانية لـ `n!` لما `n = 10`، لكن `10! ≈ 3.6 × 10⁶` من الـ operations بياخدوا حوالي `3.6 × 10⁻⁵` ثانية.)

| `n` | `log n` | `n` | `n log n` | `n²` | `2ⁿ` | `n!` |
|---|---|---|---|---|---|---|
| 10 | `3 × 10⁻¹¹` s | `10⁻¹⁰` s | `3 × 10⁻¹⁰` s | `10⁻⁹` s | `10⁻⁸` s | `3.6 × 10⁻⁵` s |
| `10²` | `7 × 10⁻¹¹` s | `10⁻⁹` s | `7 × 10⁻⁹` s | `10⁻⁷` s | `4 × 10¹¹` سنة | أكتر من `10¹⁰⁰` سنة |
| `10³` | `1.0 × 10⁻¹⁰` s | `10⁻⁸` s | `1 × 10⁻⁷` s | `10⁻⁵` s | أكتر من `10¹⁰⁰` سنة | أكتر من `10¹⁰⁰` سنة |
| `10⁶` | `2 × 10⁻¹⁰` s | `10⁻⁵` s | `2 × 10⁻⁴` s | 0.17 دقيقة | أكتر من `10¹⁰⁰` سنة | أكتر من `10¹⁰⁰` سنة |

لما `n = 10⁶`، الـ algorithm اللي هو `n²` لسه بيخلص في حوالي 10 ثواني. أما الـ algorithm اللي هو `2ⁿ` فمحتاج `4 × 10¹¹` سنة من عند `n = 100`، وأكتر من `10¹⁰⁰` سنة عند `n = 1000`. الـ polynomial algorithms بتفضل عملية لما `n` تكبر، والـ exponential والـ factorial بيبطلوا يبقوا عمليين تقريبًا على طول.

### مثال محلول: `n` قصاد `n²` من الـ operations

processor سرعته 1 GHz بيعمل `10⁹` من الـ cycles في الثانية، والـ operation الواحدة بتاخد 10 cycles في المتوسط. الـ algorithm اللي اسمه A هو `O(n)` والـ algorithm اللي اسمه B هو `O(n²)`. عشان نطلع أوقات حقيقية، افترض إن A بيعمل `n` من الـ operations بالظبط وB بيعمل `n²` بالظبط. قارنهم على input حجمه `10⁵`.

1. عدد الـ operations في الثانية: `10⁹ / 10 = 10⁸`.
2. الـ Algorithm A: `10⁵` من الـ operations، يعني `10⁵ / 10⁸ = 10⁻³` ثانية، أي 1 millisecond.
3. الـ Algorithm B: `(10⁵)² = 10¹⁰` من الـ operations، يعني `10¹⁰ / 10⁸ = 100` ثانية.

نفس الـ machine، ونفس الـ input، والوقت: 1 millisecond قصاد حوالي دقيقتين. (الـ Big-O لوحدها مبتحددش الثوابت، وعشان كده افترضنا العدد بالظبط.)

### مثال محلول: algorithm من نوع exponential

algorithm بياخد `2ⁿ` من الـ operations على machine بتعمل `10⁸` من الـ operations في الثانية.

- لما `n = 50` يبقى `2⁵⁰ ≈ 1.13 × 10¹⁵` من الـ operations، يعني `1.13 × 10⁷` ثانية، حوالي **0.36 سنة** (أربع شهور).
- لما `n = 100` يبقى `2¹⁰⁰ = 2⁵⁰ · 2⁵⁰` من الـ operations، يعني أطول بـ `2⁵⁰ ≈ 10¹⁵` مرة: حوالي `4 × 10¹⁴` سنة.

اختصار مفيد: `2¹⁰ ≈ 10³` (1K)، و`2²⁰ ≈ 10⁶` (1M)، و`2³⁰ ≈ 10⁹` (1G).

حتى hardware أسرع مليون مرة مش هيعمل أكتر من إنه يقسم `4 × 10¹⁴` سنة على `10⁶`: ولسه مئات الملايين من السنين. مع الـ exponential algorithms، الكمبيوترات الأسرع مبتساعدش، اللي بيساعد بس هو algorithm أحسن.

> [!danger] تصحيح للـ slides: أرقام مثال الـ exponential
> الـ slides بتدي 0.317 سنة لـ `n = 50`، لكن `2⁵⁰ / 10⁸` ثانية حوالي 0.357 سنة. والحالة التانية عندهم مكتوب عليها `n = 1000` بس بتحسب `2¹⁰⁰`، ودي حالة `n = 100`. ولـ `n = 1000` بجد، `2¹⁰⁰⁰ / 10⁸` ثانية حوالي `10²⁸⁵` سنة.

### الـ `2ⁿ` جاي منين: مسألة الـ subset sum

عندك set اسمها `S` من الـ integers وtarget اسمه `T`، هل فيه subset من `S` مجموعها `T` بالظبط؟ لما `S = {2, 3, 4, 8}`:

| الـ Target اللي هو `T` | الإجابة |
|---|---|
| 7 | آه: `{3, 4}` |
| 9 | آه: `{2, 3, 4}` |
| 11 | آه: `{3, 8}` |
| 16 | لأ |

(الـ slides بتكتب `{3, 4}` لـ `T = 11`، ودي مجموعها 7، والـ subset الصح هي `{3, 8}`.)

الـ algorithm الواضح بيجرّب كل subset. الـ set اللي حجمها `n` فيها `2ⁿ` من الـ subsets (كل element يا جوه يا برا)، فبياخد `2ⁿ` من الـ checks في الـ worst case. نسختنا بالـ Python:

```python
from itertools import combinations

def subset_sum(S, T):
    for size in range(len(S) + 1):
        for subset in combinations(S, size):   # 2^n subsets in total
            if sum(subset) == T:               # adding up a subset: up to n steps
                return subset
    return None

print(subset_sum([2, 3, 4, 8], 11))   # (3, 8)
print(subset_sum([2, 3, 4, 8], 16))   # None
```

كل check بيجمع الـ subset بتاعته، وده بياخد لحد `n` خطوة، فالكود ده بيعمل شغل `O(n · 2ⁿ)`. وهو كمان `Ω(n · 2ⁿ)` لما مفيش subset تنفع: كل element بيظهر في `2ⁿ⁻¹` من الـ subsets، فالجمع بيجمع `n · 2ⁿ⁻¹` من الـ elements في المجموع. وده بيخلي الـ worst case هو `Θ(n · 2ⁿ)`. الـ factor اللي هو `2ⁿ` هو اللي بيخليها ميؤوس منها، والـ `n` الزيادة تقريبًا ملهاش لازمة جنبه.

### مثال محلول: الـ Merge sort قصاد الـ insertion sort

الـ merge sort (المحاضرة الجاية) بيشتغل في `O(n log n)`، والـ insertion sort بيشتغل في `O(n²)`. لو تجاهلت الثوابت، الـ merge sort أسرع بـ factor قيمته

`n² / (n log n) = n / log n`.

- لما `n = 1000` يبقى `1000 / log₂ 1000 ≈ 1000 / 10 = 100` مرة أسرع.
- لما `n = 10⁶` يبقى `10⁶ / log₂ 10⁶ ≈ 10⁶ / 20 = 50,000` مرة أسرع.

الفرق نفسه بيكبر مع `n`.

### مثال محلول: تكبير الـ input

algorithm بياخد 3 ثواني على input حجمه `10⁴`. هياخد قد إيه على `10⁵`، على نفس الـ machine؟

الـ bound بتاع `Θ` لوحده ميقدرش يجاوب على ده بالظبط، عشان الـ lower-order terms ممكن لسه تفرق في الأحجام دي. فافترض الـ model البسيط: الـ running time = `c · f(n)` لثابت ما `c`، و`f(n)` هي `n` أو `n²`. ساعتها الثابت بيتشال لما تقسم وقت على التاني:

`Time₂ / Time₁ = f(n₂) / f(n₁)`، يعني `Time₂ = Time₁ · f(n₂) / f(n₁)`.

- لو الوقت `c · n` يبقى `Time₂ = 3 · (10⁵ / 10⁴) = 30` ثانية.
- لو الوقت `c · n²` يبقى `Time₂ = 3 · (10⁵ / 10⁴)² = 300` ثانية.

تحت الـ model اللي هو `c · f(n)`، عشر أضعاف الـ input معناها عشر أضعاف الوقت للـ linear algorithm، ومية ضعف للـ quadratic.

### الثوابت بتخسر في الآخر: machine سريعة قصاد algorithm أحسن

شغّل الـ linear search على كمبيوتر سريع A، والـ binary search على كمبيوتر بطيء B. قول إن الثابت بتاع A هو 0.2 وبتاع B هو 1000، فـ A أقوى بـ 5000 مرة:

- الـ Linear search على A: `0.2 · n` ثانية.
- الـ Binary search على B: `1000 · log₂ n` ثانية.

| `n` | الـ Running time على A | الـ Running time على B |
|---|---|---|
| 10 | 2 s | ≈ 1 h |
| 100 | 20 s | ≈ 1.8 h |
| `10⁶` | ≈ 55.5 h | ≈ 5.5 h |
| `10⁹` | ≈ 6.3 سنة | ≈ 8.3 h |

مع الـ inputs الصغيرة الـ machine السريعة بتكسب. بعد حجم input معين، الـ binary search بيكسب على الـ machine البطيئة، عشان النمو الـ logarithmic بيغلب النمو الـ linear مهما كانت الثوابت. وده الـ `k` اللي في تعريف الـ Big-O وهو شغّال: الـ constant factors بتحدد مين يكسب لما `n` صغيرة، والـ growth rate بيحددها لكل `n` كبيرة.

> [!tip] تفتكر إيه من الأرقام دي
> مع الـ inputs الكبيرة، الـ growth rate فارق أكتر من الـ machine. إنك تحسّن الـ hardware بيضرب السرعة في ثابت، لكن إنك تحسّن الـ algorithm ممكن يحوّل `n²` لـ `n log n` أو `2ⁿ` لـ polynomial، والفرق ده بيفضل يوسع كل ما `n` تكبر.

---

## الـ Cheat sheet

- **الـ RAM model:** كل simple operation وكل memory access خطوة واحدة، والـ loops والـ calls خطوات كتير. الـ Running time = عدد الخطوات على input.
- **الـ Worst / best / average case:** أكبر / أقل / متوسط عدد خطوات على كل الـ inputs **اللي حجمها `n`**. الكورس ده بيستخدم الـ worst case.
- **الـ Big-O (upper bound):** `f` هو `O(g)` لو `|f(x)| ≤ C|g(x)|` لكل `x > k`، مع `C > 0`. الـ `C` والـ `k` هما الـ witnesses، وpair واحد كفاية. مثال: `x² + 2x + 1 ≤ 4x²` لما `x > 1`.
- **الـ Big-Omega (lower bound):** `|f(x)| ≥ C|g(x)|` لكل `x > k`، مع `C > 0`. **الـ Big-Theta (tight):** الاتنين مع بعض، `C₁|g(x)| ≤ |f(x)| ≤ C₂|g(x)|` لما `x > k`، مع `C₁, C₂ > 0`. **الـ Little-o:** `f/g → 0`، أبطأ بشكل strict.
- **التبسيط:** شيل الـ constant factors والـ lower-order terms، وخلي الـ term المسيطر. الـ bases بتاعة الـ log مش فارقة: `log₂ n = Θ(log₁₀ n)`، لكن الـ bases بتاعة الـ exponential فارقة.
- **الترتيب:** `1 < log n < √n < n < n log n < n² < n³ < 2ⁿ < n! < nⁿ`. الـ logs بتخسر قدام الأُسس الموجبة، والأُسس بتخسر قدام الـ exponentials.
- **الـ Loops:** خطوة ثابتة على range طوله `Θ(n)` تدّيك `Θ(n)`. الضرب أو القسمة على ثابت أكبر من 1 لحد `n` (أو نازل منها) يدّيك `Θ(log n)`. المسافة الثابتة تدّيك `Θ(1)`.
- **تجميع الـ loops:** لو جوه بعض والحدود مستقلة، اضرب. لو الـ inner bound معتمد على `i`، اجمع عدد لفات الـ inner (`1 + 2 + ... + n = n(n + 1)/2 = Θ(n²)`). لو ورا بعض، اجمع (والأكبر بيكسب).
- **النتايج المشهورة:** الـ max والـ linear search وقتهم `Θ(n)`، والـ binary search وقته `Θ(log n)`، والـ bubble والـ insertion والـ selection sort بيعملوا `Θ(n²)` مقارنة في الـ worst case.
- **الـ Recursion:** المجموع = عدد الـ calls × الشغل في كل call. لو فيه call واحدة على `n/2` تدّيك `Θ(log n)`، واتنين calls على `n/2` بشغل `Θ(1)` يدّوك `Θ(n)`.
- **الـ Space complexity:** عِد الـ memory الزيادة فوق الـ input. كام variable يبقى `O(1)`، وجدول `n × n` يبقى `O(n²)`.
- **التكبير:** لو الوقت `c · f(n)`، يبقى `Time₂ = Time₁ · f(n₂)/f(n₁)`. الـ input لو اتضرب في 10 الوقت بيتضرب في 10 مع `c · n` وفي 100 مع `c · n²`.

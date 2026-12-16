---
tags: [cs512, python, shortest-paths, dijkstra, greedy, negative-edges]
course: "CS512"
lecture: 5
date: 2026-12-14
source: "Lecture 5 Dijkstra.pdf"
source_hash: 78f1ecbd68f6
---
# المحاضرة 5: Dijkstra

> [!summary] الفكرة في سطر واحد
> الـ **Dijkstra's algorithm** بيلاقي طول أقصر path من vertex بداية واحد `s` لكل vertex تاني في graph أطوال الـ edges فيه كلها **مش سالبة**. بيكبّر مجموعة `X` من الـ vertices اللي خلصت، vertex واحد في كل مرة، ودايمًا بيضيف الـ vertex اللي بيوصله الـ crossing edge صاحب **أصغر Dijkstra score**، وهو `len(v) + ℓ_vw`. لو استخدمت heap بياخد `O((n + m) log n)`، لكن مع **أطوال edges سالبة** ممكن يدي إجابات غلط، وإنك تزوّد رقم ثابت على كل edge مش بيصلّح ده.

اللي قبلها: [[Lecture 4 - Graph Algorithms]] · اللي بعدها: [[Lecture 6 - Minimum Spanning Tree]] · حل المسائل: [[Lecture 5 - Problem Solving]]

> [!info] المحتوى ده جاي منين
> الأقسام ماشية ورا الـ slides، ما عدا الـ slides اللي عن أطوال الـ edges السالبة: الـ slides بتعرضها قبل الـ algorithm، وهنا متجمعة في القسمين 8 و9 بعده. حل أسئلة 1 لـ 5 من الـ practice sheet في [[Lecture 5 - Problem Solving]]. ضفنا كود Python، وإثبات إن الـ algorithm صح، وتحليل الـ running time، وtrace للـ graph بتاع الـ visualization، وهتلاقي كل إضافة وكل تصحيح للـ slides متوضح في مكانه.

---

## 1. مسألة الـ single-source shortest path

في [[Lecture 4 - Graph Algorithms]]، الـ edges بتاعة الـ graph كانت بتقول بس "الاتنين vertices دول متوصلين ببعض". graphs كتير في الحقيقة بيبقى على كل edge فيها رقم كمان: طول طريق بالكيلومتر، أو وقت السفر بين مدينتين، أو تكلفة link في network. ساعتها السؤال بيبقى: إيه أرخص طريقة توصل بيها من vertex لـ vertex تاني؟

Edsger W. Dijkstra طلّع algorithm للمسألة دي سنة 1956 ونشره سنة 1959. الـ algorithm ده بيحل **مسألة الـ single-source shortest path**:

- **الـ Input:** directed graph اسمه `G = (V, E)`، وvertex بداية `s ∈ V`، و**طول مش سالب** `ℓ_e` لكل edge، يعني لكل `e ∈ E`.
- **الـ Output:** قيمة `dist(s, v)` لكل `v ∈ V`.

**طول الـ path** هو مجموع أطوال الـ edges بتاعته. و**الـ shortest path** (أقصر path) من `v` لـ `w` هو path من `v` لـ `w` طوله هو الأقل من بين كل الـ paths دي، و`dist(s, v)` هو طول أقصر path من `s` لـ `v`. ولو مفيش path خالص من `s` لـ `v`، يبقى `dist(s, v) = +∞`.

كلمة "single-source" معناها vertex بداية واحد ثابت `s`، وإجابات لكل الوجهات مرة واحدة. وفي المحاضرة كلها، `n = |V|` هو عدد الـ vertices و`m = |E|` هو عدد الـ edges، زي المحاضرة 4.

> [!note] معنيين لكلمة "source"، ولكلمة "length"
> في اسم المسألة، الـ **source** هو ببساطة vertex البداية `s`. وكلمة "source vertex" بتتقال كمان في حتت تانية على vertex في directed graph مفيش ولا edge داخل عليه، والمعنيين ملهمش علاقة ببعض، وهنا عادي جدًا إن `s` يبقى داخل عليه edges. والـ slides كمان بتنقل بين **length** الـ edge، اللي هو `ℓ_e`، و**weight** الـ edge، اللي هو `w(e)`: الاتنين نفس الرقم.

ده الـ graph اللي الـ slides بتستخدمه في أول quiz وأول مثال محلول:

```mermaid
flowchart LR
    s((s)) -->|1| v((v))
    s -->|4| w((w))
    v -->|2| w
    v -->|6| t((t))
    w -->|3| t
```

> [!question]- إيه مسافات أقصر path لـ s وv وw وt؟
> `0, 1, 3, 6`. أولًا `dist(s, s) = 0` (الـ path الفاضي). و`v` مفيش غير `s → v` اللي بيوصله (1). ولـ `w`، الـ path اللي هو `s → v → w` بيكلف `1 + 2 = 3`، وده أرخص من الـ edge المباشر اللي طوله 4. ولـ `t`، الاختيارات هي `s → v → t` (7) و`s → w → t` (7) و`s → v → w → t`، وده بيكلف `1 + 2 + 3 = 6`، فالـ path اللي طوله 6 هو اللي بيكسب، مع إنه بيستخدم أكتر عدد من الـ edges.

---

## 2. ليه مش الـ breadth-first search؟

الـ breadth-first search من [[Lecture 4 - Graph Algorithms]] أصلًا بيحسب shortest paths، بس في حالة خاصة واحدة: بيلاقي **أقل عدد edges** من `s` لكل vertex. وده بالظبط مسألة الـ shortest path لما **كل edge يبقى طوله 1**. وبشكل أعم، لو كل edge ليه نفس الطول الموجب `c`، الـ BFS برضه بينفع: اضرب أعداد الـ edges اللي طلّعها في `c`.

فالفكرة اللي تيجي على بالك إنك تحوّل الـ edge الطويل لسلسلة edges طول كل واحد فيها 1، وبعدين تشغّل BFS. الـ edge اللي طوله 3 بيبقى تلات edges طول كل واحد منهم 1، وبينهم اتنين vertices جداد وهميين (dummy):

```mermaid
flowchart TB
    subgraph before["one edge of length 3"]
        direction LR
        v1((v)) -->|3| w1((w))
    end
    subgraph after["three edges of length 1"]
        direction LR
        v2((v)) -->|1| a(( )) -->|1| b(( )) -->|1| w2((w))
    end
    before ~~~ after
```

ده بيدي إجابات صح لما كل طول يبقى integer موجب، لكن **بيفجّر حجم الـ graph**. الـ edge اللي طوله 1,000,000 بيتحول لمليون edge. والـ BFS وقته خطي في حجم الـ graph *بعد التكبير*، وده ممكن يبقى بعيد جدًا عن إنه خطي في حجم الـ graph الأصلي. (وكمان مش بينفع مع طول زي 2.5، ولا مع طول 0، عشان دول مينفعش يتحولوا لسلسلة edges طول كل واحد فيها 1.)

الـ Dijkstra's algorithm بيتعامل مع الأطوال نفسها على طول بدل كده. ولما كل edge يبقى طوله 1، بيطلّع في الآخر بالظبط نفس اللي الـ BFS بيطلّعه.

---

## 3. الـ Dijkstra's algorithm

### الفكرة

الـ algorithm بيحتفظ بمجموعة `X` من الـ vertices اللي خلّص منها. لكل vertex جوه `X`، وليكن `v`، قيمة `len(v)` هي المسافة النهائية بتاعة أقصر path ليه. في الأول `X = {s}` و`len(s) = 0`. وبعدين `X` بتكبر vertex واحد في كل iteration، "زي العفن"، لحد ما تغطي كل vertex ممكن توصله من `s`.

عشان تقرر مين اللي هيدخل بعد كده، بص على كل edge بيعدي (**crosses**) من `X` لـ `V − X`، يعني edge زي `(v, w)` الـ tail بتاعه `v` جوه `X` والـ head بتاعه `w` مش جواها. كل edge زي ده ليه **Dijkstra score**:

```text
len(v) + ℓ_vw
```

ده طول أحسن path لـ `v` إنت عارفه لحد دلوقتي، زائد edge واحد كمان عشان تطلع برا `X`. الـ algorithm بيختار الـ crossing edge صاحب **أصغر** score، وليكن `(v*, w*)`، ويضيف الـ head بتاعه `w*` لـ `X`، ويخلي `len(w*)` يساوي الـ score ده. والـ vertex بياخد قيمة `len` المحدودة (finite) بتاعته في نفس اللحظة اللي بيدخل فيها `X`.

### الـ pseudocode بتاع الـ slides

```text
Dijkstra
Input: directed graph G = (V, E) in adjacency-list representation,
       a vertex s ∈ V, a length ℓ_e ≥ 0 for each e ∈ E.
Postcondition: for every vertex v, len(v) equals dist(s, v).

// Initialization
1  X := {s}
2  len(s) := 0, len(v) := +∞ for every v ≠ s
// Main loop
3  while there is an edge (v, w) with v ∈ X, w ∉ X do
4      (v*, w*) := such an edge minimizing len(v) + ℓ_vw
5      add w* to X
6      len(w*) := len(v*) + ℓ_v*w*
```

لما مايبقاش فيه ولا edge بيعدي من `X` لـ `V − X`، الـ loop بتقف. وأي vertex لسه برا `X` مينفعش توصله من `s`، والـ `len` بتاعه بيفضل `+∞`.

> [!tip] الـ Dijkstra يعتبر greedy algorithm
> كل iteration بتعمل الاختيار اللي شكله أحسن حاجة دلوقتي (أصغر score) ومبترجعش فيه تاني، زي بالظبط الـ greedy algorithms اللي في [[Lecture 3 - Greedy Algorithms]]. القسم 6 بيشرح ليه الاختيار الـ greedy ده آمن لما مفيش ولا edge طوله سالب، والقسم 8 بيوريك إزاي بيبوظ لما يبقى فيه edges كده.

---

## 4. أول مثال

شغّل الـ algorithm على الـ graph اللي في القسم 1، وابدأ من `s`.

| الـ Iteration | `X` قبلها | الـ crossing edges والـ scores بتاعتهم | اللي اتختار | قيمة `len` الجديدة |
|---|---|---|---|---|
| البداية | | | | `len(s) = 0` |
| 1 | `{s}` | `(s,v)`: 0 + 1 = **1**، و`(s,w)`: 0 + 4 = 4 | `(s,v)` | `len(v) = 1` |
| 2 | `{s, v}` | `(s,w)`: 0 + 4 = 4، و`(v,w)`: 1 + 2 = **3**، و`(v,t)`: 1 + 6 = 7 | `(v,w)` | `len(w) = 3` |
| 3 | `{s, v, w}` | `(v,t)`: 1 + 6 = 7، و`(w,t)`: 3 + 3 = **6** | `(w,t)` | `len(t) = 6` |
| النهاية | `{s, v, w, t}` | مفيش | | |

الـ algorithm بيقف و`len(s) = 0` و`len(v) = 1` و`len(w) = 3` و`len(t) = 6`، ودي نفس الإجابات اللي في القسم 1.

خد بالك من الـ iteration رقم 2: الـ edge اللي هو `(s, w)` كان crossing من الـ iteration الأولى وبـ score قيمته 4، لكن الـ algorithm استنى، ولحد ما جه دوره كان لقى الطريق الأرخص عن طريق `v`. إنك تأجل كل قرار لحد ما الـ vertex يبقى صاحب أصغر score هو اللي بيخلي الإجابات تطلع صح.

---

## 5. الـ trace بالـ tentative distances

إنك تراجع كل crossing edge من الأول في كل iteration حاجة بطيئة لو بتحل بإيدك. المثال التاني في الـ slides بيستخدم طريقة حساب مكافئة: كل vertex برا `X` معاه **tentative distance** (مسافة مؤقتة)، وهي أصغر score لأي crossing edge بيشاور عليه. الطريقة:

1. **البداية:** `d(s) = 0`، و`d(v) = ∞` لكل vertex تاني، ولسه مفيش ولا vertex بقى permanent.
2. لو كل الـ vertices بقت permanent، أو أصغر tentative distance بين الـ vertices اللي مش permanent بتساوي `∞`، **وقّف**: الـ vertices اللي فاضلة مينفعش توصلها من `s`، وبتفضل برا `X`. غير كده، خلي الـ vertex اللي مش permanent وصاحب أصغر tentative distance يبقى permanent (ضيفه لـ `X`).
3. لكل edge زي `(u, w)` خارج من `u`، الـ vertex اللي لسه مخليه permanent، و`w` لسه مش permanent، حدّث `d(w) = min{ d(w), d(u) + ℓ_uw }`. التحديث ده اسمه إنك تعمل **relax** للـ edge (relaxing). وبعدين ارجع للخطوة 2.

وعشان الـ tentative distance هي أقل score من بين الـ crossing edges اللي داخلة على الـ vertex ده، فأصغر tentative distance هي نفسها أصغر Dijkstra score، والطريقتين بيضيفوا نفس الـ vertex بنفس القيمة.

> [!note] معنى الـ labels اللي في الـ slides
> الـ slides بتكتب pair جنب كل vertex: أول قيمة هي المسافة الحالية، والتانية يا **t** ومعناها tentative، يعني ممكن لسه تقل، يا **p** ومعناها permanent، يعني نهائية والـ vertex جوه `X`. يعني `(∞, t)` معناها "لسه موصلناش له" و`(7, p)` معناها "المسافة النهائية 7". والـ practice sheet بيكتب نفس المعلومات في جدول فيه عمود `known` (لو فيه T يبقى permanent)، وعمود `d_v` (المسافة)، وعمود `p_v` (الـ vertex اللي قبله على أحسن path لقيناه لحد دلوقتي).

الـ graph بتاع الـ slides فيه ست vertices، وعايزين أقصر paths من vertex 1:

```mermaid
flowchart LR
    n1((1)) -->|7| n2((2))
    n1 -->|9| n3((3))
    n1 -->|14| n6((6))
    n2 -->|10| n3
    n2 -->|15| n4((4))
    n3 -->|11| n4
    n3 -->|2| n6
    n6 -->|9| n5((5))
    n4 -->|6| n5
```

كل صف بيوري المسافات على طول بعد ما الـ vertex اللي في العمود التاني يبقى permanent ويتعمل relax للـ edges الخارجة منه. القيمة الـ bold معناها permanent.

| الخطوة | اللي بقى permanent | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| البداية | | 0 | ∞ | ∞ | ∞ | ∞ | ∞ |
| 1 | 1 (المسافة 0) | **0** | 7 | 9 | ∞ | ∞ | 14 |
| 2 | 2 (المسافة 7) | **0** | **7** | 9 | 22 | ∞ | 14 |
| 3 | 3 (المسافة 9) | **0** | **7** | **9** | 20 | ∞ | 11 |
| 4 | 6 (المسافة 11) | **0** | **7** | **9** | 20 | 20 | **11** |
| 5 | 4 (المسافة 20) | **0** | **7** | **9** | **20** | 20 | **11** |
| 6 | 5 (المسافة 20) | **0** | **7** | **9** | **20** | **20** | **11** |

التحديثات في كل خطوة:

- **الخطوة 1**، من vertex 1، بنحسب `d2 = min{∞, 0 + 7} = 7`، و`d3 = min{∞, 0 + 9} = 9`، و`d6 = min{∞, 0 + 14} = 14`. الـ vertex 2 عنده أصغر tentative distance.
- **الخطوة 2**، من vertex 2، بنحسب `d3 = min{9, 7 + 10} = 9` (مفيش تغيير)، و`d4 = min{∞, 7 + 15} = 22`. الـ vertex 3 هو اللي بعده.
- **الخطوة 3**، من vertex 3، بنحسب `d4 = min{22, 9 + 11} = 20`، و`d6 = min{14, 9 + 2} = 11`. الـ vertex 6 هو اللي بعده.
- **الخطوة 4**، من vertex 6، بنحسب `d5 = min{∞, 11 + 9} = 20`. الـ vertices 4 و5 متعادلين عند 20.
- **الخطوة 5**، من vertex 4، بنحسب `d5 = min{20, 20 + 6} = 20` (مفيش تغيير). التعادل ممكن يتكسر لأي ناحية، والمسافات النهائية هي هي.

المسافات النهائية من vertex 1 هي `0, 7, 9, 20, 20, 11` للـ vertices من 1 لـ 6.

**تصحيح للـ slides:** الـ slides بتكتب القيمة القديمة `1` في `d2 = min{1, 0+7}` و`d3 = min{1, 0+9}` و`d6 = min{1, 0+14}` و`d5 = min{1, 11+9}`، والمفروض تبقى `∞`، عشان ولا vertex من دول كان اتوصل له لسه. وفي الخطوة اللي من vertex 2 بتكتب كمان `d6 = min{1, 7+15} = 22`، وده في الحقيقة التحديث بتاع vertex 4، يعني `d4 = min{∞, 7 + 15} = 22`.

المسافات لوحدها مش بتقولك الطريق. عشان ترجّعه، افتكر لكل vertex الـ vertex اللي آخر مرة اتحسّن منه (الـ `p_v` بتاع الـ sheet). هنا vertex 6 اتحسّن من 3، و3 اتحسّن من 1، فأقصر path لـ 6 هو `1 → 3 → 6` وطوله 11. وvertex 5 اتحسّن من 6، فده بيدي `1 → 3 → 6 → 5` وطوله 20.

> [!question]- اعمل trace: الـ algorithm بيلاقي أنهي path لـ vertex 4، وفي أنهي خطوة vertex 4 بياخد الـ predecessor النهائي بتاعه؟
> `1 → 3 → 4`، وطوله `9 + 11 = 20`. في الخطوة 2، vertex 4 بيتوصل له أول مرة من vertex 2 (`d4 = 22`، والـ predecessor هو 2). في الخطوة 3، الـ relax لـ `(3, 4)` بينزّله لـ 20 ويغيّر الـ predecessor لـ 3، ومفيش حاجة بعد كده بتحسّنه.

---

## 6. ليه الاختيار الـ greedy صح (إضافة)

الإثبات ده induction على الـ iterations. اللي عايزين نثبته (الـ claim): **كل vertex جوه `X`، وليكن `v`، قيمة `len(v)` بتاعته بتساوي `dist(s, v)`، وفيه path من `s` لـ `v` بالطول ده بيستخدم vertices من `X` بس**. الـ claim ده صح في البداية، لما `X = {s}` و`len(s) = 0`، والـ path الفاضي بيفضل عند `s`.

دلوقتي خد اللحظة اللي `w*` بيدخل فيها `X` و`len(w*) = len(v*) + ℓ_v*w*`، اللي هو أصغر score بين كل الـ crossing edges. فيه حاجتين محتاجين نتأكد منهم.

أولًا، `len(w*)` هو طول path حقيقي: بالـ claim، فيه path من `s` لـ `v*` طوله `len(v*)` وبيفضل جوه `X`. وعشان `w*` برا `X`، الـ path ده مش بيعدي على `w*`، فلو كمّلت بعده بـ `v* → w*` هيطلع path حقيقي من `s` لـ `w*` طوله `len(w*)`، وبيستخدم vertices من `X` بس زائد `w*`. يعني `dist(s, w*) ≤ len(w*)`.

ثانيًا، مفيش path من `s` لـ `w*` أقصر من كده. أي path زي ده، وليكن `P`، بيبدأ جوه `X` ويخلص براها، فلازم في حتة ما يستخدم crossing edge لأول مرة، وليكن `(y, z)`. اقسم `P` عند النقطة دي:

```text
s ⇝ y   →   z ⇝ w*
(inside X)  (crossing edge)  (the rest)
```

- الجزء `s ⇝ y` بيكلف على الأقل `dist(s, y) = len(y)`، بالـ claim عشان `y ∈ X`.
- لما تزود الـ crossing edge بيبقى على الأقل `len(y) + ℓ_yz`، وده على الأقل قد أصغر score، اللي هو `len(w*)`.
- الباقي `z ⇝ w*` بيزود أطوال edges **كلها ≥ 0**.

يعني `P` بيكلف على الأقل `len(w*)`، وده معناه إن `len(w*) = dist(s, w*)`. ومع الـ path اللي في النقطة الأولى، اللي موجود جوه `X` الجديدة، الـ claim بيفضل صح بعد ما `w*` يدخل `X`.

الخطوة الأخيرة دي هي المكان الوحيد اللي الإثبات بيستخدم فيه إن الأطوال مش سالبة، وهي بالظبط اللي بتبوظ في القسم 8: لو فيه edge سالب بعد الـ crossing edge، فـ path كان شكله أغلى عند الحدود ممكن يبقى أرخص بعد كده.

> [!tip] العفن بيكبر لبرا بس
> اعتبر `X` بركة مية بتفرش من عند `s`. مع أطوال مش سالبة، إنك تمشي أكتر عمره ما بيخلي الـ path أرخص، فأول مرة البركة توصل فيها لـ vertex، بتكون وصلت له من أرخص طريق.

---

## 7. الـ Implementation والـ running time

الـ graph متخزن كـ adjacency list (المحاضرة 4): dictionary بيربط كل vertex بـ list من الـ pairs اللي على شكل `(neighbor, length)`. الـ visualization اللي في الـ slides بتعرض نفس الفكرة كـ array من الـ linked lists، وكمان كـ adjacency matrix القيمة اللي فيها في الصف `u` والعمود `w` هي طول الـ edge اللي من `u` لـ `w`. وفي matrix فيها weights، الـ edge اللي مش موجود محتاج علامة مخصوصة ليه، زي `∞`، عشان لو كتبت 0 هيبان كأنه edge طوله 0.

### على طول من الـ pseudocode

الـ slides بتدي pseudocode بس، فكود الـ Python اللي في القسم ده بتاعنا. النسخة الأولى دي ماشية ورا الـ pseudocode سطر بسطر، و`dist` بياخد دور `len` (اللي هو اسم built-in في Python).

```python
import math

def dijkstra_simple(graph, s):
    X = {s}
    dist = {v: math.inf for v in graph}
    dist[s] = 0
    while True:
        best = None                          # (score, head) of the best crossing edge
        for v in X:
            for w, length in graph[v]:
                if w not in X and (best is None or dist[v] + length < best[0]):
                    best = (dist[v] + length, w)
        if best is None:                     # no edge crosses from X to V - X
            return dist
        score, w = best
        X.add(w)
        dist[w] = score

graph = {'s': [('v', 1), ('w', 4)], 'v': [('w', 2), ('t', 6)],
         'w': [('t', 3)], 't': []}
print(dijkstra_simple(graph, 's'))   # {'s': 0, 'v': 1, 'w': 3, 't': 6}
```

هو صح بس بطيء: تجهيز `dist` بيكلف `O(n)`، والـ main loop بتعمل لحد `n − 1` إضافة ناجحة، زائد scan أخير مبيلاقيش فيه crossing edge، وكل scan من دول (وعددهم `n` على الأكتر) ممكن يبص على كل الـ edges، وعددهم `m`، فبياخد وقت `O(n + n · m)` (الحد `n` بيفرق بس لما يبقى تقريبًا مفيش edges).

### بالـ heap

الـ slides بتقول إن الـ running time هو `O((n + m) log n)`. هتوصل له (كـ upper bound، شوف تحت) لو خليت الـ tentative distances اللي في القسم 5 في **min-heap**، يعني priority queue بترجّع أصغر حاجة فيها في وقت `O(log size)`، وده في Python اسمه `heapq`:

```python
import heapq
import math

def dijkstra(graph, s):
    dist = {v: math.inf for v in graph}
    prev = {v: None for v in graph}      # previous vertex on the best path found
    dist[s] = 0
    heap = [(0, s)]                      # (tentative distance, vertex)
    done = set()                         # the set X
    while heap:
        d, u = heapq.heappop(heap)
        if u in done:                    # an old entry for a vertex already in X
            continue
        done.add(u)
        for w, length in graph[u]:       # relax every edge leaving u
            if w not in done and d + length < dist[w]:
                dist[w] = d + length
                prev[w] = u
                heapq.heappush(heap, (dist[w], w))
    return dist, prev

def path_to(dist, prev, t):
    if dist[t] == math.inf:
        return None                      # t can't be reached from s
    path = []
    while t is not None:
        path.append(t)
        t = prev[t]
    return path[::-1]

graph = {1: [(2, 7), (3, 9), (6, 14)], 2: [(3, 10), (4, 15)],
         3: [(4, 11), (6, 2)], 4: [(5, 6)], 5: [], 6: [(5, 9)]}
dist, prev = dijkstra(graph, 1)
print(dist)                   # {1: 0, 2: 7, 3: 9, 4: 20, 5: 20, 6: 11}
print(path_to(dist, prev, 5)) # [1, 3, 6, 5]
```

الكود بيشتغل إزاي:

- كل entry في الـ heap عبارة عن tuple على شكل `(distance, vertex)` والمسافة الأول، فالـ `heapq` بيرتب الـ entries حسب المسافة، و`heappop` بترجّع الـ vertex صاحب أصغر tentative distance. ولو المسافتين متساويين بيقارن الـ labels بتاعة الـ vertices، فلازم الـ labels تبقى ينفع تتقارن ببعض (كلها أرقام أو كلها strings، مش خليط زي `1` و`'a'`).
- الـ `heapq` مفيهوش عملية "decrease this key"، فلما مسافة تتحسن، الكود بيعمل push لـ entry جديد وخلاص. الـ entry القديم الأكبر بيفضل في الـ heap وبيتعمل له skip لما يطلع، عشان الـ vertex بتاعه خلاص بقى في `done`.
- الشرط `w not in done` عمره ما بيعمل relax لـ edge داخل على vertex خلص، زي ما الـ pseudocode بيبص بس على الـ edges الخارجة من `X`. ومع أطوال مش سالبة، التحديث ده عمره ما كان هينجح أصلًا.
- الـ `path_to` بتقف لما توصل لـ `prev = None`، فمينفعش تستخدم `None` كـ label لـ vertex.

الوقت بيروح فين:

- تجهيز `dist` و`prev` بيكلف `O(n)`.
- كل vertex بيدخل `done` مرة واحدة، والـ adjacency list بتاعته بيتعمل لها scan مرة واحدة ساعتها، فعدد الـ relaxations في المجموع `m` على الأكتر.
- كل relaxation ناجحة بتعمل push لـ entry واحد، زائد الـ entry بتاع البداية، فعدد الـ pushes على الأكتر `m + 1`، وكمان عدد الـ pops على الأكتر `m + 1`. الـ heap عمره ما بيشيل أكتر من `m + 1` من الـ entries، فكل push أو pop بيكلف `O(log(m + 2))` (الـ `+ 2` موجودة بس عشان المعادلة يبقى ليها معنى لما `m = 0` أو `1`، ودي حالات كل عملية فيها `O(1)`).
- المجموع: `O(n + m log m)`، واعتبر `m log m` بصفر لما `m < 2`.

### الـ graph ممكن يكون فيه كام edge؟

الـ quiz بتاع الـ slides بيسأل عن أكبر عدد edges في graph مفيهوش self-loops ولا parallel edges (كل اتنين vertices بيتوصلوا ببعض مرة واحدة على الأكتر، زي الـ complete graph). الـ slides بتسمي عدد الـ vertices بالحرف `v`، وهنا هو الـ `n` بتاعنا:

| الـ Graph | أكبر عدد edges |
|---|---|
| Undirected | `n(n − 1)/2` (نفس الحد اللي في [[Lecture 4 - Graph Algorithms]]) |
| Directed | `n(n − 1)` |

> [!note] تصحيح للـ slides
> الـ quiz بيقول "graph من غير cycles"، بس الإجابات بتاعته بتعد الـ edges بتاعة **complete** graph، وده مليان cycles. الشرط المقصود هو "من غير self-loops ولا parallel edges". (الـ undirected graph اللي مفيهوش cycles بجد بيبقى فيه على الأكتر `n − 1` من الـ edges.)

الحد ده بيربط الـ `O(n + m log m)` بتاع الـ heap بالـ `O((n + m) log n)` بتاع الـ slides. من غير parallel edges يبقى `m ≤ n²`، فـ `log m ≤ 2 log n`، وده بيدي `log m = O(log n)`، وبالتالي:

```text
O(n + m log m)  ⊆  O(n + m log n)  ⊆  O((n + m) log n)
```

العكس مش صح: graph ممكن يبقى فيه vertices كتير وedges قليلة بس، فـ `log n` مش `O(log m)` بشكل عام. الحد بتاع الـ slides هو upper bound صح، بس أوسع شوية من الأول.

### الـ Undirected graphs

الـ graph بتاع الـ visualization في الـ slides هو undirected graph:

```mermaid
flowchart TB
    n0((0)) ---|1| n1((1))
    n0 ---|2| n2((2))
    n0 ---|7| n4((4))
    n1 ---|9| n3((3))
    n1 ---|1| n5((5))
    n1 ---|6| n6((6))
    n2 ---|5| n6
    n3 ---|8| n7((7))
    n4 ---|8| n6
    n5 ---|2| n6
```

الـ adjacency matrix بتاعته symmetric، عشان كل edge بيظهر في الصف `u` والعمود `w`، وكمان في الصف `w` والعمود `u` (والـ `∞` معناها edge مش موجود):

| | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| **0** | ∞ | 1 | 2 | ∞ | 7 | ∞ | ∞ | ∞ |
| **1** | 1 | ∞ | ∞ | 9 | ∞ | 1 | 6 | ∞ |
| **2** | 2 | ∞ | ∞ | ∞ | ∞ | ∞ | 5 | ∞ |
| **3** | ∞ | 9 | ∞ | ∞ | ∞ | ∞ | ∞ | 8 |
| **4** | 7 | ∞ | ∞ | ∞ | ∞ | ∞ | 8 | ∞ |
| **5** | ∞ | 1 | ∞ | ∞ | ∞ | ∞ | 2 | ∞ |
| **6** | ∞ | 6 | 5 | ∞ | 8 | 2 | ∞ | ∞ |
| **7** | ∞ | ∞ | ∞ | 8 | ∞ | ∞ | ∞ | ∞ |

الـ Dijkstra بيشتغل على undirected graph أطواله مش سالبة لو اعتبرت كل edge، زي `{u, w}`، اتنين directed edges هما `(u, w)` و`(w, u)` بنفس الطول، وده اللي الـ undirected adjacency list بتعمله أصلًا:

```python
viz = {0: [(1, 1), (2, 2), (4, 7)],
       1: [(0, 1), (3, 9), (5, 1), (6, 6)],
       2: [(0, 2), (6, 5)],
       3: [(1, 9), (7, 8)],
       4: [(0, 7), (6, 8)],
       5: [(1, 1), (6, 2)],
       6: [(1, 6), (2, 5), (4, 8), (5, 2)],
       7: [(3, 8)]}
```

> [!question]- اعمل trace: الـ vertices بتبقى permanent بأنهي ترتيب من vertex 0، وبأنهي مسافات؟
> كل صف بيوري المسافات بعد ما الـ vertex اللي في العمود الأول يبقى permanent ويتعمل relax للـ edges بتاعته (التعادل بين 2 و5 اتكسر ناحية الـ label الأصغر، والترتيب التاني بيدي نفس المسافات).
>
> | الـ Permanent | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
> |---|---|---|---|---|---|---|---|---|
> | 0 | **0** | 1 | 2 | ∞ | 7 | ∞ | ∞ | ∞ |
> | 1 | **0** | **1** | 2 | 10 | 7 | 2 | 7 | ∞ |
> | 2 | **0** | **1** | **2** | 10 | 7 | 2 | 7 | ∞ |
> | 5 | **0** | **1** | **2** | 10 | 7 | **2** | 4 | ∞ |
> | 6 | **0** | **1** | **2** | 10 | 7 | **2** | **4** | ∞ |
> | 4 | **0** | **1** | **2** | 10 | **7** | **2** | **4** | ∞ |
> | 3 | **0** | **1** | **2** | **10** | **7** | **2** | **4** | 18 |
> | 7 | **0** | **1** | **2** | **10** | **7** | **2** | **4** | **18** |
>
> الـ vertex 6 بيخلص عند 4 عن طريق `0 → 1 → 5 → 6`، والطرق اللي بتعدي على 1 بس أو على 2 بس بتكلف 7.

---

## 8. أطوال الـ edges السالبة

تعريف المسألة بيشترط `ℓ_e ≥ 0`. والـ slides بتوريك إيه اللي بيبوظ من غير الشرط ده.

### مثال وحش للـ Dijkstra

```mermaid
flowchart LR
    s((s)) -->|1| v((v))
    v -->|"-5"| t((t))
    s -->|"-2"| t
```

أقصر path من `s` لـ `t` هو `s → v → t` وطوله `1 + (−5) = −4`. الـ Dijkstra بيبدأ بـ `X = {s}` و`len(s) = 0`، ويقارن الـ score بتاع `(s, v)`، اللي هو `0 + 1 = 1`، بالـ score بتاع `(s, t)`، اللي هو `0 + (−2) = −2`. التاني أصغر، فـ `t` بيدخل `X` بـ `len(t) = −2` والـ algorithm مبيرجعلوش تاني. بعد كده `v` بيدخل بـ `len(v) = 1`، والـ algorithm بيقف بالإجابة الغلط `len(t) = −2`.

الإثبات اللي في القسم 6 كان فارض إن الجزء من الـ path اللي بعد الـ crossing edge مبيزودش حاجة سالبة. هنا الـ path اللي بيعدي على `v` كان شكله أغلى عند الحدود (1 قصاد −2)، وبعدين بقى أرخص لما خد الـ edge اللي طوله −5.

المثال التاني في الـ slides: الـ vertices هي `s` و`v` و`w`، والـ edges هي `(s, v)` وطوله 3، و`(s, w)` وطوله 2، و`(v, w)` وطوله −2. هنا وفي اللي جاي، "الـ Dijkstra بيحسب" معناها الـ pseudocode بتاع الـ slides (أو نسخة الـ heap من القسم 7، اللي بتدي نفس القيم عشان عمرها ما بتحدّث vertex خلص).

```mermaid
flowchart LR
    s((s)) -->|3| v((v))
    s -->|2| w((w))
    v -->|"-2"| w
```

> [!question]- الـ Dijkstra بيحسب طول أقصر path من s لـ w بكام، وإيه الإجابة الصح؟
> الـ Dijkstra بيحسب **2**، والإجابة الصح **1**. في أول iteration الـ score بتاع `(s, w)` بـ 2 والـ score بتاع `(s, v)` بـ 3، فـ `w` بيدخل بـ `len(w) = 2`. الـ path اللي هو `s → v → w` بيكلف `3 + (−2) = 1`، بس على ما `v` يتضاف، يكون `w` خلاص بقى نهائي.

الـ edge السالب مش *دايمًا* بيطلّع إجابة غلط: في بعض الـ graphs الـ algorithm بيختار الـ vertices بترتيب آمن بالصدفة. بس مفيش حاجة بتضمن ده، وعشان كده القاعدة بتاعة الـ slides هي **متستخدمش الـ Dijkstra's algorithm لما يبقى فيه أطوال edges سالبة**.

الـ slides بتسأل quiz عن الموضوع ده: إنت عايز سلسلة معاملات مالية (financial transactions) تكسّب وفيها شرا وبيع، ودي بتقابل shortest path في graph أطوال الـ edges فيه موجبة وسالبة. هل الـ Dijkstra's algorithm أحسن أداة؟ لأ: مع أطوال edges سالبة ممكن يرجّع مسافات غلط، فمحتاج algorithm تاني (القسم 9).

### reduction مضروب: إنك تزوّد رقم ثابت

حل مُغري: زوّد رقم ثابت كبير كفاية على كل edge عشان كل الأطوال تبقى مش سالبة، وبعدين شغّل Dijkstra. في المثال الوحش أصغر طول هو −5، فالـ slides بتزود 5:

```mermaid
flowchart TB
    subgraph original["original lengths"]
        direction LR
        s1((s)) -->|1| v1((v))
        v1 -->|"-5"| t1((t))
        s1 -->|"-2"| t1
    end
    subgraph shifted["after adding 5 to every edge"]
        direction LR
        s2((s)) -->|6| v2((v))
        v2 -->|0| t2((t))
        s2 -->|3| t2
    end
    original ~~~ shifted
```

| الـ Path | الـ Edges | الطول الأصلي | الطول بعد ما تزود 5 |
|---|---|---|---|
| `s → v → t` | 2 | **−4** (الأقصر) | 6 + 0 = 6 |
| `s → t` | 1 | −2 | **3** (الأقصر) |

أقصر path اتغير. وإنك تزود رقم أكبر مش هيفرق: مع 6، الأطوال بتبقى 7 و1 و4 (كلها موجبة)، و`s → v → t` بيكلف 8 قصاد 4 لـ `s → t`، فالترتيب برضه بيتقلب. إنك تزود `c` على كل edge بيزود `k · c` على أي path فيه `k` من الـ edges، فالـ paths اللي فيها edges أكتر بتتعاقب أكتر. والـ paths المختلفة من vertex لـ vertex تاني ممكن يبقى عدد الـ edges فيها مختلف، فالترتيب بينها مش مضمون يفضل زي ما هو، ومينفعش تختزل (reduce) المسألة العامة لحالة الأطوال اللي مش سالبة بالطريقة دي.

> [!warning] "ارفع كل الـ weights" بيغيّر الإجابة
> إنك تزود رقم ثابت على كل edge مضمون إنه يحافظ على الـ shortest paths لما كل الـ paths المرشحة يبقى فيها نفس عدد الـ edges، وغير كده الترتيب بين الـ paths ممكن يتقلب. في الامتحان، رد على الفكرة دي بـ counterexample زي اللي فوق: اتنين paths عدد الـ edges فيهم مختلف والترتيب بينهم بيتقلب.

---

## 9. الـ Negative cycles وفكرة الـ dynamic programming

الـ edges السالبة مش ميؤوس منها، بس محتاجة algorithm تاني. الـ graph اللي في الـ slides تحت فيه edge سالب واحد، `a → e` وطوله −2:

```mermaid
flowchart LR
    s((s)) -->|5| b((b))
    b -->|3| a((a))
    a -->|4| d((d))
    d -->|3| a
    a -->|"-2"| e((e))
    e -->|2| b
    b -->|8| e
    e -->|5| f((f))
```

أقصر مسافات فيه لسه ليها تعريف واضح: `dist(s) = 0`، و`dist(b) = 5`، و`dist(a) = 8`، و`dist(e) = 6` عن طريق `s → b → a → e`، يعني `5 + 3 − 2`، وده أرخص من `s → b → e` اللي بـ 13، و`dist(d) = 12` عن طريق `a`، و`dist(f) = 11` عن طريق `e`.

### الـ Negative cycles

دلوقتي غيّر طول `a → e` لـ −6. الـ cycle اللي هي `b → a → e → b` طولها الكلي `3 + (−6) + 2 = −1`. كل لفة حواليها بتخلي الطريق أرخص بـ 1، فالطريق ده لـ `d`

```text
s → b → a → e → b → a → d
```

أرخص من `s → b → a → d`، ولو لفيت حوالين الـ cycle تاني يبقى أرخص كمان، ومن غير نهاية. الـ **path** بيعدي على كل vertex مرة واحدة على الأكتر، أما الـ **walk** فممكن يكرر vertices وedges. الطريق ده بيكرر `b` و`a`، فهو walk. لما يبقى فيه **negative cycle** ممكن توصلها من `s`، كل vertex ممكن توصله من أي cycle زي دي (هنا `b` و`a` و`e` و`d` و`f`) ملوش أقصر مسافة: دايمًا فيه walk أرخص، فالمسافة بتاعته بتنزل لتحت من غير حد. والـ vertices اللي الـ cycle متقدرش توصلها بتفضل مسافاتها عادية، و`dist(s, s)` لسه 0، عشان مفيش edge بيرجع داخل على `s`.

### فكرة الـ dynamic programming (نظرة لقدام)

لو مفيش negative cycle ممكن توصلها من `s`، الـ shortest path عمره ما هيحتاج يكرر vertex (إنك تلف حوالين cycle طولها ≥ 0 مش هيفيد). فهو بيعدي على كل vertex مرة واحدة على الأكتر، وفيه **على الأكتر `n − 1` من الـ edges**. الـ slides بتستخدم ده عشان تبني حل بالـ **dynamic programming**: حل المسائل الصغيرة الأول، وخزّن إجاباتها في جدول، وابني منها الإجابات الأكبر. محاضرة جاية هتشرحه بالتفصيل باسم الـ Bellman-Ford algorithm:

- لكل `0 ≤ i ≤ n − 1` ولكل `z` من الـ vertices، خلي `D(i, z)` هو طول أقصر **walk** من `s` لـ `z` بيستخدم **على الأكتر `i` من الـ edges** (الـ recurrence اللي تحت مش بيمنع إن الطريق يكرر vertex).
- **الـ Base case:** `D(0, s) = 0`، و`D(0, z) = ∞` لما `z ≠ s` (بصفر edges مش ممكن تكون غير عند `s`).
- **لما `i ≥ 1`:** أقصر walk فيه على الأكتر `i` من الـ edges يا إما بيستخدم على الأكتر `i − 1` من الـ edges، يا إما بيخلص بـ edge زي `(y, z)`:

```text
D(i, z) = min{ D(i − 1, z),  min over edges (y, z) of  D(i − 1, y) + w(y, z) }
```

على الـ graph اللي فوق (والـ `a → e` طوله −2) هتلاقي `D(1, b) = 5` (ده الـ edge اللي من `s` لـ `b`)، و`D(2, a) = D(1, b) + 3 = 8`، و`D(2, e) = 5 + 8 = 13` عن طريق `s → b → e`. ولو سمحت بـ edge كمان ينفع الطريق اللي بيعدي على `a`، فيبقى `D(3, e) = min{13, D(2, a) + (−2)} = 6`.

لو مفيش negative cycle ممكن توصلها من `s`، تكرار vertex عمره ما بيفيد، فأقصر walks اللي فيها على الأكتر `n − 1` من الـ edges بتبقى قصيرة قد أقصر paths بالظبط، و`D(n − 1, z) = dist(s, z)` لكل `z` من الـ vertices. ومع negative cycle ده بيبوظ: لما `a → e` يبقى −6، هتلاقي `D(4, b) = 4` عن طريق walk هو `s → b → a → e → b`، وده أقل من طول الـ path اللي هو 5. الطريقة دي عمرها ما بتلتزم بـ vertex بدري، وعشان كده الـ edges السالبة مش بتبوظها.

> [!note] تصحيح للـ slides
> الـ slide اللي بتقول إن الـ running time هو `O((n + m) log n)` عنوانها "Shortest path algorithms using DP" وبتعرض الـ graph اللي فوق، وفيه edge سالب. الـ running time ده بتاع الـ Dijkstra (القسم 7)، وفكرة الـ dynamic programming هي اللي في القسم ده، للـ graphs اللي مينفعش تثق فيها في الـ Dijkstra. وعلى الـ graph ده بالذات، الـ Dijkstra بيرجّع المسافات الصح بالصدفة، بس ده حظ، مش ضمان.

---

## الـ Cheat sheet

- **المسألة:** directed graph اسمه `G = (V, E)`، وvertex بداية `s`، وأطوال `ℓ_e ≥ 0`. الـ output هو `dist(s, v)` لكل `v` (و`+∞` لو مينفعش توصله). طول الـ path = مجموع أطوال الـ edges بتاعته. وكمان `n = |V|` و`m = |E|`.
- **الـ BFS** بيحل الحالة الخاصة اللي كل edge فيها طوله 1 (أو كلهم نفس الطول الموجب). إنك تقسم الأطوال اللي integers موجبة لـ edges طولها 1 صح، بس بيفجّر حجم الـ graph.
- **الـ Dijkstra:** `X = {s}`، و`len(s) = 0`. طول ما فيه edge زي `(v, w)` فيه `v ∈ X` و`w ∉ X`: اختار اللي صاحب أصغر **Dijkstra score**، يعني `len(v) + ℓ_vw`، وضيف `w` لـ `X`، وخلي `len(w)` يساوي الـ score ده.
- **بإيدك:** `d(s) = 0`، والباقي `∞`. خلي الـ vertex الـ tentative اللي قيمته هي الأصغر يبقى permanent (ووقّف لما القيمة دي تبقى `∞` أو لما كلهم يبقوا permanent)، وبعدين اعمل relax للـ edges الخارجة منه: `d(w) = min{d(w), d(u) + ℓ_uw}`. سجّل `p_v` (الـ vertex اللي اتحسّن منه) عشان تبني الـ paths تاني. التعادل ممكن يروح لأي ناحية.
- **الصحة:** greedy، بالـ induction على `X`. الـ `len` بتاع الـ vertex بيبقى نهائي لما يدخل `X`، عشان أي path تاني بيطلع برا `X` بـ score ≥ أصغر score، وبعدين بيزود أطوال ≥ 0 بس.
- **الـ Running time:** الـ pseudocode بالحرف بياخد `O(n + n · m)`، وبالـ lazy min-heap بياخد `O(n + m log m)`، وده جوه الـ `O((n + m) log n)` بتاع الـ slides، عشان `m ≤ n(n − 1)` في الـ directed graph الـ simple، وده بيدي `log m = O(log n)`.
- **أكبر عدد edges من غير self-loops ولا parallel edges:** في الـ undirected يبقى `n(n − 1)/2`، وفي الـ directed يبقى `n(n − 1)`.
- **الـ Undirected graphs:** اعتبر كل edge اتنين directed edges بنفس الطول.
- **الـ edges السالبة:** الـ Dijkstra ممكن يرجّع مسافات غلط (لو `s→v` بـ 1، و`v→t` بـ −5، و`s→t` بـ −2، هيدي `len(t) = −2` بدل −4). متستخدموش.
- **إنك تزود رقم ثابت** على كل الـ edges بيعاقب الـ path بـ `k · c` لو فيه `k` من الـ edges، فأقصر path ممكن يتغير. ده مش حل صح.
- **الـ Negative cycle** اللي ممكن توصلها من `s`: إنك تلف حواليها بينزّل الطول من غير نهاية، فالـ vertices اللي ممكن توصلها من الـ cycle ملهاش أقصر مسافة (والباقيين مش بيتأثروا). من غيرها، أقصر paths فيها على الأكتر `n − 1` من الـ edges، و`D(i, z) = min{D(i−1, z), min_y D(i−1, y) + w(y, z)}` (الـ Bellman-Ford، بعدين).

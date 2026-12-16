---
tags: [cs512, python, bellman-ford, problem-solving]
course: "CS512"
lecture: 7
date: 2026-12-15
source_hash: d8e433861b6e
---
# المحاضرة 7: حل المسائل

## الـ Practice sheet

الـ sheet فيه تمرينين وتلات أسئلة مناقشة، ومترقمين هنا من Q1 لـ Q5. الجداول ماشية على الـ convention بتاع الـ sheet: كل pass بيعمل relax لكل edge **باستخدام المسافات اللي من الـ pass اللي قبله** (round by round، شوف [[Lecture 7 - Bellman-Ford#6. Two ways to fill in a trace table|الطريقتين اللي تملا بيهم جدول الـ trace]]). ولو مشيت على الـ pseudocode بطريقة الـ in place والـ edges بالترتيب المكتوب، هتوصل لنفس المسافات النهائية، وغالبًا في passes أقل.

### Q1: الـ Bellman-Ford من A على graph فيه edge سالب

> "طبّق الـ Bellman-Ford algorithm على الـ weighted directed graph اللي تحت، واستخدم A على إنه الـ source vertex. خلي قيمة الـ path بتاعة A بـ 0 وكل الـ vertices التانية بـ infinity. وريني قيم المسافات بعد كل pass، وقول المسافة النهائية الأقصر من A لكل vertex. وحدد إذا كان الـ graph فيه negative cycle ولا لأ."

```mermaid
flowchart LR
    A((A)) -->|2| B((B))
    A -->|2| C((C))
    B -->|3| D((D))
    C -->|6| D
    C -->|4| E((E))
    E -->|"-5"| D
```

الـ Edges: `A → B` (2)، و`A → C` (2)، و`B → D` (3)، و`C → D` (6)، و`C → E` (4)، و`E → D` (−5). فيه `V = 5` من الـ vertices، فالـ algorithm بيعمل `V − 1 = 4` من الـ passes.

| الـ Pass | A | B | C | D | E |
|---|---|---|---|---|---|
| البداية | 0 | ∞ | ∞ | ∞ | ∞ |
| 1 | 0 | 2 | 2 | ∞ | ∞ |
| 2 | 0 | 2 | 2 | 5 | 6 |
| 3 | 0 | 2 | 2 | **1** | 6 |
| 4 | 0 | 2 | 2 | 1 | 6 |
| 5 (الـ check) | 0 | 2 | 2 | 1 | 6 |

- **الـ Pass 1.** `A` بس هو اللي مسافته finite، فالـ edges الطالعة من `A` بس هي اللي بتفيد: `B = 0 + 2 = 2`، و`C = 0 + 2 = 2`.
- **الـ Pass 2.** من قيم الـ pass 1: `D = min(2 + 3, 2 + 6) = 5` عن طريق `B`، و`E = 2 + 4 = 6` عن طريق `C`.
- **الـ Pass 3.** من قيمة الـ pass 2 اللي هي `E = 6`: الـ `E → D` بيدي `6 − 5 = 1 < 5`، فـ `D = 1`.
- **الـ Pass 4.** مفيش حاجة بتتغير: القيم استقرت.
- **الـ Pass 5.** الـ check الزيادة مبيلاقيش أي تحسين.

**المسافات النهائية من A:** `A = 0`، و`B = 2`، و`C = 2`، و`D = 1`، و`E = 6`. الـ shortest path لـ `D` هو `A → C → E → D` وتكلفته `2 + 4 − 5 = 1`، وده path فيه 3 edges بيغلب الـ path اللي فيه 2 edges، `A → B → D` (تكلفته 5).

**فيه negative cycle؟ لأ.** الـ pass بتاع الـ check الزيادة مبيلاقيش ولا edge لسه يقدر ينزّل مسافة. وتقدر كمان تشوف ليه مفيش directed cycle أصلًا. في الترتيب `A, B, C, E, D`، كل edge بيروح من vertex قبل لـ vertex بعده، فمفيش directed path يقدر يرجع للبداية بتاعته.

### Q2: الـ Bellman-Ford من D مع كذا edge سالب

> "طبّق الـ Bellman-Ford algorithm على الـ weighted directed graph اللي تحت، واستخدم D على إنه الـ source vertex. خلي قيمة الـ path بتاعة D بـ 0 وكل الـ vertices التانية بـ infinity. وريني كل iteration، ومعاها المسافات بعد التحديث، وقول المسافة النهائية الأقصر من D لكل vertex. خد بالك إن الـ graph فيه negative edges."

```mermaid
flowchart LR
    D((D)) -->|4| A((A))
    D -->|7| C((C))
    D -->|3| E((E))
    A -->|4| C
    A -->|5| E
    C -->|"-3"| A
    E -->|3| C
    E -->|2| B((B))
    B -->|"-4"| C
```

الـ Edges: `D → A` (4)، و`D → C` (7)، و`D → E` (3)، و`A → C` (4)، و`A → E` (5)، و`C → A` (−3)، و`E → C` (3)، و`E → B` (2)، و`B → C` (−4). وعندنا `V = 5`، فالـ passes من 1 لـ 4 بتحسب المسافات، والـ pass 5 هو الـ check على الـ negative cycle.

| الـ Pass | A | B | C | D | E |
|---|---|---|---|---|---|
| البداية | ∞ | ∞ | ∞ | 0 | ∞ |
| 1 | 4 | ∞ | 7 | 0 | 3 |
| 2 | 4 | 5 | **6** | 0 | 3 |
| 3 | **3** | 5 | **1** | 0 | 3 |
| 4 | **−2** | 5 | 1 | 0 | 3 |
| 5 (الـ check) | −2 | 5 | 1 | 0 | 3 |

- **الـ Pass 1.** الـ edges الطالعة من `D`: `A = 4`، و`C = 7`، و`E = 3`.
- **الـ Pass 2.** من قيم الـ pass 1: الـ `E → C` بيدي `3 + 3 = 6 < 7`، والـ `E → B` بيدي `B = 3 + 2 = 5`. (والـ `A → C` بيدي `4 + 4 = 8`، ومش أحسن.)
- **الـ Pass 3.** من قيم الـ pass 2: الـ `B → C` بيدي `5 − 4 = 1 < 6`، والـ `C → A` مع قيمة الـ pass 2 اللي هي `C = 6` بيدي `6 − 3 = 3 < 4`.
- **الـ Pass 4.** الـ `C → A` مع قيمة الـ pass 3 اللي هي `C = 1` بيدي `1 − 3 = −2 < 3`.
- **الـ Pass 5.** مفيش حاجة بتتغير.

**المسافات النهائية من D:** `D = 0`، و`A = −2`، و`B = 5`، و`C = 1`، و`E = 3`. الـ shortest path لـ `A` هو `D → E → B → C → A` وتكلفته `3 + 2 − 4 − 3 = −2`: أربع edges، وعشان كده `A` مبيستقرش غير في الـ pass 4.

**فيه negative cycle؟ لأ.** الـ pass 5، اللي هو الـ check الزيادة، مبينزّلش ولا مسافة، فمفيش negative cycle ممكن توصلها من `D`. الـ answer key بيكتب `A → C → A` وتكلفتها `4 − 3 = 1`، و`A → E → C → A` وتكلفتها `5 + 3 − 3 = 5`. وبيسيب الـ simple cycle التالتة، `A → E → B → C → A`، وتكلفتها `5 + 2 − 4 − 3 = 0`. والتلات تكاليف كلهم مش سالبين.

> [!tip] الـ in place بيوصل للإجابة أسرع
> لو مشيت على الـ pseudocode بطريقة الـ in place والـ edges بالترتيب المكتوب، الـ pass 1 أصلًا بيخلي `B = 5` (على طول بعد `E = 3`)، وبعدين `C = 1` عن طريق `B → C`، وبعدين الـ pass 2 بيخلي `A = 1 − 3 = −2`. الصف الأخير هو هو. والجدول اللي round by round هو اللي الـ sheet مستنيه لما يطلب منك "show each iteration".

### Q3: ليه تاخد بالك من الـ weights السالبة، وليه الـ Dijkstra بيفشل

> "ليه لازم تاخد بالك من الـ negative weights وانت بتدور على الـ shortest paths؟ اشرح ليه الـ Dijkstra's algorithm ممكن يدي نتايج غلط على graph فيه negative weight cycle."

**الافتراض بتاع الـ Dijkstra.** الـ Dijkstra بيخلي الـ vertex ده permanent أول ما يبقى أقرب vertex لسه مخلصش، ومبيغيّروش تاني أبدًا. ده آمن بس لما كل edge weight يبقى ≥ 0، عشان ساعتها أي طريق تاني للـ vertex ده بيطلع برا المجموعة اللي خلصت بتكلفة على الأقل قد كده، ومبيعملش حاجة غير إنه يزيد بعدها ([[Lecture 5 - Dijkstra#6. Why the greedy choice is correct (added)|ليه الاختيار الـ greedy صح]]). والـ edge السالب بيبوّظ ده: طريق كان شكله أغلى ممكن يبقى أرخص بعدين، بعد ما الـ vertex يكون بقى نهائي خلاص.

الـ graph بتاع Q1 بيوضح ده. الـ Dijkstra من `A` بيثبّت `A = 0`، وبعدين `B = 2` و`C = 2`، ودول بيخلوا `D = 5` و`E = 6`. دلوقتي `D = 5` هو أقرب vertex لسه مخلصش، فـ `D` بيبقى نهائي على 5. وبعد كده بس `E` بيخلص، والـ edge اللي هو `E → D` كان هيدي `6 − 5 = 1`، لكن `D` بقى نهائي خلاص. الـ Dijkstra بيقول `D = 5`، والمسافة الحقيقية 1.

خد بالك إن الـ graph ده فيه edge سالب و**مفيهوش** negative cycle، والـ Dijkstra فشل برضه. يعني المشكلة في الـ edges السالبة عمومًا، مش في الـ negative cycles بس.

**الـ negative cycle بتخلي الدنيا أوحش.** لو فيه cycle الـ weight الكلي بتاعها سالب وممكن توصلها من الـ source، إنك تلف عليها كمان مرة دايمًا بيخلي الطريق أرخص. والـ vertices اللي ممكن توصلها من الـ cycle دي ملهاش shortest path خالص: التكلفة ملهاش حد من تحت. الـ Dijkstra مبيكشفش الـ cycle دي. وأي أرقام بيطلّعها للـ vertices اللي ممكن توصلها من الـ cycle مش ممكن تمثل مسافات shortest path قيمتها finite. أما الـ Bellman-Ford فبيكشفها: لو فيه pass بعد أول `V − 1` لسه بينزّل مسافة، يبقى فيه negative cycle ممكن توصلها ([[Lecture 7 - Bellman-Ford#7. Negative cycles|الـ negative cycles]]).

### Q4: ليه `V − 1` من الـ passes، والـ pass الزيادة بيلاقي الـ negative cycle إزاي

> "اشرح ليه الـ Bellman-Ford algorithm بيعمل check على كل الـ edges عدد V − 1 مرة، وV هو عدد الـ vertices. ده بيضمن إيه، وإزاي ممكن نستخدمه عشان نكشف negative cycle؟"

**ليه `V − 1`.** لو مفيش negative cycle ممكن توصلها من الـ source، الـ shortest path عمره ما بيكرر vertex (الـ cycle اللي الـ weight بتاعها ≥ 0 مش ممكن تخلي الطريق أرخص). والـ path اللي بيعدي على `V` من الـ vertices مختلفين على الأكتر فيه على الأكتر `V − 1` من الـ edges.

**كل pass بيضمن إيه.** بعد الـ pass رقم `k`، كل vertex الـ shortest path بتاعه فيه `k` من الـ edges على الأكتر بيبقى معاه المسافة الصح: الـ pass 1 بيظبط أول edge في الـ path، والـ pass 2 التاني، وهكذا. وتقدر تشوف ده في Q2: الـ shortest path بتاع `A` فيه 4 edges، و`A` بيبقى صح في الـ pass 4 بالظبط.

فبعد `V − 1` من الـ passes، كل shortest path، وهو فيه `V − 1` من الـ edges على الأكتر، بيكون اتلاقى، وكل مسافة بتبقى نهائية.

**كشف الـ negative cycle.** اعمل pass كمان، اللي هو رقم `V`. لو مفيش negative cycle ممكن توصلها، المسافات بتكون نهائية خلاص، فمفيش ولا edge يقدر ينزّل أي واحدة فيهم. ولو فيه مسافة لسه بتنزل، يبقى المسافات دي مش ممكن تكون الـ shortest distances النهائية، وده مش ممكن يحصل غير لما يبقى فيه negative cycle ممكن توصلها من الـ source. وكمان الـ negative cycle اللي ممكن توصلها دايمًا بتسيب edge واحد على الأقل من الـ edges بتاعتها ينفع يتعمله relax (شوف [[Lecture 7 - Bellman-Ford#How the extra pass detects it|الـ pass الزيادة بيكشفها إزاي]] عشان الإثبات)، فالـ check عمره ما بيفوّت واحدة.

### Q5: الـ time complexity والـ space complexity

> "حلّل الـ time complexity والـ space complexity بتوع الـ Bellman-Ford algorithm. اشرح وصلت لكل نتيجة إزاي."

خلي `V` هو عدد الـ vertices و`E` عدد الـ edges.

**الوقت: `O(V + V · E)`، وعادةً بيتكتب `O(V · E)` لما `E ≥ 1`.**

| الجزء | الشغل |
|---|---|
| الـ Initialization: اظبط `dist` و`parent` لكل vertex | `O(V)` |
| عدد `V − 1` من الـ passes، فيهم overhead قيمته `O(1)` للـ loop و`O(1)` شغل لكل edge | `O(V · (1 + E))` |
| الـ check على الـ negative cycle: pass كمان على الـ edges | `O(E)` |
| **المجموع** | **`O(V + V · E)`** |

مع الوقف بدري (تبطّل أول ما pass كامل ميغيرش حاجة)، الـ best case بيبقى `O(V + E)`. الـ initialization لسه بيعدي على كل الـ vertices قبل اللف على الـ edges. والـ `O(E)` اللي في الـ answer key بيفترض إن فيه edges كفاية تغطي تكلفة الـ `O(V)` دي، زي لما كل الـ vertices يبقى ممكن توصلها و`V > 1`. والـ algorithm اللي عدد الـ passes بتاعه ثابت لسه بيعمل كل الـ passes اللي عددهم `V − 1`.

**الـ extra space: `O(V)`.** الـ algorithm بيخزن قيمة `dist` واحدة وقيمة `parent` واحدة لكل vertex. والـ edge list هي الـ input نفسه وبتاخد `O(E)`، والـ algorithm مش محتاج أي حاجة غير الاتنين arrays دول.

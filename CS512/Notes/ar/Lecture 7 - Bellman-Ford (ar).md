---
tags: [cs512, python, shortest-paths, bellman-ford, negative-edges, negative-cycles, dynamic-programming]
course: "CS512"
lecture: 7
date: 2026-12-15
source: "Lecture 7 Bellman-Ford.pdf"
source_hash: 65c3253b1157
---
# المحاضرة 7: Bellman-Ford

> [!summary] الفكرة في سطر واحد
> الـ **Bellman-Ford algorithm** بيحل مسألة الـ single-source shortest path حتى لو فيه edges الـ weights بتاعتها **سالبة**. بيعمل **relax لكل edge عدد `|V| − 1` مرة**، وده كفاية عشان الـ shortest path عمره ما بيحتاج أكتر من `|V| − 1` من الـ edges، وبعدين بيعمل **pass زيادة واحد**: لو لسه فيه أي edge ينفع يتعمله relax، يبقى فيه **negative cycle** ممكن توصلها من الـ source. الـ running time المعتاد هو `O(V · E)`، و`V` هنا عدد الـ vertices و`E` عدد الـ edges.

اللي قبلها: [[Lecture 6 - Minimum Spanning Tree]] · اللي بعدها: [[Lecture 8 - Complexity]] · حل المسائل: [[Lecture 7 - Problem Solving]]

> [!info] المحتوى ده جاي منين
> الأقسام ماشية ورا الـ slides، والتمرينين وتلات أسئلة المناقشة اللي في الـ practice sheet محلولين في [[Lecture 7 - Problem Solving]] على إنهم Q1 لـ Q5. ضفنا كود Python، وإثبات إن الـ algorithm صح، وجداول trace كاملة pass ورا pass، وتحليل الـ running time، وهتلاقي كل إضافة وكل تصحيح للـ slides متوضح في مكانه. الـ slides بتكتب `d[v]`/`parent[v]` وكمان `dist[v]`/`prev[v]`، والـ notes دي بتكتب `dist[v]` و`parent[v]`.

---

## 1. مسألة الـ shortest path تاني

[[Lecture 5 - Dijkstra]] حلّت المسألة دي للـ graphs اللي كل الـ weights بتاعة الـ edges فيها مش سالبة. التعريفات زي ما هي:

- الـ **weighted path length** (أو الـ **cost**، يعني التكلفة) بتاع الـ path هو مجموع الـ weights بتاعة كل الـ edges (الـ links) اللي عليه.
- **مسألة الـ single-source shortest path** بتسأل عن أقل تكلفة من source اسمه `s` لكل vertex في weighted directed graph اسمه `G`. في الـ pseudocode، مجموعة الـ vertices هي `V` ومجموعة الـ edges هي `E`. وفي حدود الـ running time، `V` و`E` معناهم الحجم بتاعهم.

اللي اتغير إن الـ weights دلوقتي ممكن تبقى **سالبة**. الـ weight السالب ممكن يمثل مكسب بدل تكلفة: فلوس راجعة لك، أو صفقة كسبانة، أو طاقة بترجع لك وانت نازل منحدر.

المحاضرة 5 ورّت إن الـ Dijkstra ممكن يفشل هنا. في الـ graph اللي فيه `s → v` (1)، و`v → t` (−5)، و`s → t` (−2)، الـ Dijkstra بيثبّت `t` على −2 عشان −2 شكلها أرخص من 1 في الأول، ومبيرجعش تاني عشان يشوف إن `s → v → t` بيكلف `1 + (−5) = −4`. الـ Dijkstra بيثق في مسافة الـ vertex أول ما يختاره. أما الـ Bellman-Ford فعمره ما بيثق في أي مسافة بدري: بيفضل يحسّن كل تقدير لحد ما ميبقاش فيه تحسين ممكن.

| | Bellman-Ford | Dijkstra |
|---|---|---|
| الـ edge weights السالبة | بيشتغل | ممكن يدي إجابات غلط |
| الـ implementation الـ distributed | الـ neighbors بيبادلوا التقديرات مع بعض | لازم تنسيق عشان تختار الـ minimum على مستوى الـ graph كله |
| الـ worst-case time المعتاد | `O(V · E)` لما `E ≥ 1` | `O((V + E) log V)` بالـ heap |

القسم 9 بيقارن الاتنين algorithms بيشتغلوا إزاي.

> [!note] كلام الـ slides
> السطر اللي في الـ slides "Time complexity: The Bellman-Ford algorithm is higher than Dijkstra's algorithm" معناه إن الـ **running time** بتاعه أعلى، مش إنه بيعمل حاجة زيادة.

---

## 2. الـ Relaxation

الاتنين algorithms بيحتفظوا، لكل vertex اسمه `v`، بتقدير اسمه `dist[v]`: طول أحسن path من `s` لـ `v` لقيناه **لحد دلوقتي**. في البداية `dist[s] = 0` وكل تقدير تاني `∞` (لسه ملقيناش path). وكل vertex كمان بيفتكر `parent[v]`، وهو الـ vertex اللي قبل `v` على أحسن path ده، عشان نقدر نبني الـ path نفسه بعدين.

الطريقة الوحيدة اللي التقدير بيتغير بيها هي إنك تعمل **relax** لـ edge زي `(u, v)` الـ weight بتاعه `w(u, v)`:

```text
Relax(u, v, w)
    if dist[v] > dist[u] + w(u, v)
        dist[v] := dist[u] + w(u, v)
        parent[v] := u
```

بالكلام: "أنا عارف طريق يوصلني لـ `u` بيكلف `dist[u]`. لو مشيت بعده على الـ edge اللي هو `u → v` هوصل لـ `v` بـ `dist[u] + w(u, v)`. لو ده أرخص من أحسن طريق أعرفه لـ `v`، استخدمه." التحديث بتاع المحاضرة 5، `d(w) = min{d(w), d(u) + ℓ_uw}`، هو نفس الخطوة.

مثلًا، لو `dist[u] = 6` و`dist[v] = 11` و`w(u, v) = −2`، الـ relax لـ `(u, v)` بيخلي `dist[v] = 4` و`parent[v] = u`. ولو `dist[u] = ∞`، مفيش حاجة بتحصل: `∞ + w` لسه `∞`، ومش أصغر من أي حاجة.

> [!tip] ليه الـ relax عمره ما بيغلط
> كل `dist[v]` قيمته finite هو طول طريق حقيقي من `s` لـ `v` (الطريق لـ `u`، وبعده الـ edge اللي هو `(u, v)`). فالـ relaxation عمرها ما بتعمل حاجة غير إنها تبدّل طريق حقيقي بطريق حقيقي أرخص منه. ولما ميبقاش فيه negative cycle ممكن توصلها من `s`، مفيش طريق حقيقي بيغلب الـ shortest path، فـ `dist[v]` عمره ما ينزل تحت المسافة الحقيقية، مهما عملت relax كام مرة أو بأي ترتيب.

الـ Dijkstra بيعالج كل vertex ممكن توصله مرة واحدة. والترتيب بتاعه معتمد على إنك لما تطوّل path بـ edge مش سالب، التكلفة اللي وصلت لها مبتقلش. الـ Bellman-Ford بيسيب الترتيب الحريص ده، وببساطة بيعمل relax لـ **كل** edge، تاني وتالت.

---

## 3. الـ Algorithm

الـ slides بتدي الـ algorithm مرتين. أول نسخة بتستخدم خطوة الـ `Relax` اللي فوق:

```text
Bellman-Ford(G, w, s)
1. Initialize-Single-Source(G, s)        // dist[v] := ∞, parent[v] := nil; dist[s] := 0
2. for i := 1 to |V| − 1 do
3.     for each edge (u, v) ∈ E do
4.         Relax(u, v, w)
5. for each edge (u, v) ∈ E do
6.     if dist[v] > dist[u] + w(u, v)
7.         then return False             // there is a negative cycle
8. return True
```

> [!note] تصحيح للـ slides
> السطر 5 في الـ slide مكتوب فيه "for each vertex v ∈ u.adj"، وده بيسيب `u` من غير تعريف. الـ check لازم يبص على **كل edge** من نوع `(u, v) ∈ E`، زي ما النسخة التانية في الـ slides (اللي تحت) بتعمل.

النسخة التانية بتكتب الـ initialization بالتفصيل. الـ slide بتقف عند حالة الفشل، فكمّلنا تحت الـ return بتاع النجاح. الـ slides بتعلّم على التلات أجزاء بتوعها واحد واحد: السطور من 1 لـ 4 بتعمل **initialize لكل المسافات**، والسطور من 5 لـ 9 **بتلف على كل الـ edges وتطبّق قاعدة التحديث** (الـ relax) عدد `|V| − 1` مرة، والسطور من 10 لـ 12 **بتعمل check على الـ negative cycles**.

```text
Bellman-Ford(G, s)
1   for all v ∈ V
2       dist[v] ← ∞
3       parent[v] ← null
4   dist[s] ← 0
5   for i ← 1 to |V| − 1
6       for all edges (u, v) ∈ E
7           if dist[v] > dist[u] + w(u, v)
8               dist[v] ← dist[u] + w(u, v)
9               parent[v] ← u
10  for all edges (u, v) ∈ E
11      if dist[v] > dist[u] + w(u, v)
12          return false
13  return true
```

اللفة الواحدة للـ inner loop على كل الـ edges اسمها **pass** (والـ slides بتقول عليها كمان **iteration**). تقدر تعدي على الـ edges بأي ترتيب. ولما الـ check على الـ cycle ينجح، المسافات النهائية بتطلع هي هي مهما كان الترتيب. أما التقديرات اللي في النص، والـ parents اللي بتتختار للـ paths اللي ليها نفس التكلفة، فممكن تختلف.

### بالـ Python (إضافة)

لو خزّنت الـ graph على إنه list من الـ triples اللي شكلها `(u, v, w)` (يعني **edge list**)، ده بيمشي مع الـ algorithm، اللي مبيعملش حاجة غير إنه يلف على كل الـ edges:

```python
import math

def bellman_ford(vertices, edges, s):
    """edges: list of (u, v, w). Returns (dist, parent, no_negative_cycle)."""
    dist = {v: math.inf for v in vertices}
    parent = {v: None for v in vertices}
    dist[s] = 0
    for _ in range(len(vertices) - 1):        # |V| - 1 passes
        for u, v, w in edges:                 # relax every edge
            if dist[u] + w < dist[v]:         # inf + w stays inf, so unreached u does nothing
                dist[v] = dist[u] + w
                parent[v] = u
    for u, v, w in edges:                     # the extra check
        if dist[u] + w < dist[v]:
            return dist, parent, False        # a negative cycle is reachable from s
    return dist, parent, True


def path_to(parent, v):
    """Rebuild the path after a successful cycle check and a finite dist[v]."""
    path = []
    while v is not None:
        path.append(v)
        v = parent[v]
    return path[::-1]


vertices = ["s", "t", "x", "y", "z"]
edges = [("t", "x", 5), ("t", "z", -4), ("x", "t", -2), ("y", "x", -3), ("y", "t", 8),
         ("y", "z", 9), ("z", "x", 7), ("z", "s", 2), ("s", "t", 6), ("s", "y", 7)]
dist, parent, ok = bellman_ford(vertices, edges, "s")
print(dist)                  # {'s': 0, 't': 2, 'x': 4, 'y': 7, 'z': -2}
print(ok)                    # True
if ok and dist["z"] != math.inf:
    print(path_to(parent, "z"))  # ['s', 'y', 'x', 't', 'z']
```

اعمل call لـ `path_to` بس لما `ok` تبقى True والمسافة بتاعة الـ target تبقى finite. الـ target اللي مش ممكن توصله ملوش parent، فالـ helper هيرجّع الـ target ده لوحده. وبعد check فاشل على الـ cycle، إنك تمشي ورا الـ parents ممكن يلف للأبد. القسم الجاي بيعمل trace لنفس الـ graph ده وبنفس ترتيب الـ edges بالظبط.

---

## 4. مثال محلول

أول مثال في الـ slides فيه خمس vertices وعشر edges، والـ source هو `s`:

```mermaid
flowchart LR
    s((s)) -->|6| t((t))
    s -->|7| y((y))
    t -->|5| x((x))
    x -->|"-2"| t
    t -->|"-4"| z((z))
    y -->|8| t
    y -->|"-3"| x
    y -->|9| z
    z -->|7| x
    z -->|2| s
```

كل pass بيبص على الـ edges بالترتيب ده:

```text
(t, x), (t, z), (x, t), (y, x), (y, t), (y, z), (z, x), (z, s), (s, t), (s, y)
```

فيه خمس vertices، فالـ algorithm بيعمل أربع passes. كل خانة تحت هي `dist, parent` في آخر الـ pass. الـ source بيفضل مسافته 0 ومن غير parent.

| بعد | `s` | `t` | `x` | `y` | `z` |
|---|---|---|---|---|---|
| الـ Initialization | 0 | ∞, nil | ∞, nil | ∞, nil | ∞, nil |
| Pass 1 | 0 | 6, s | ∞, nil | 7, s | ∞, nil |
| Pass 2 | 0 | 6, s | 4, y | 7, s | 2, t |
| Pass 3 | 0 | **2, x** | 4, y | 7, s | 2, t |
| Pass 4 | 0 | 2, x | 4, y | 7, s | **−2, t** |

إيه اللي بيحصل جوه كل pass (إضافة، الـ slides بتوري بس الحالة بعد كل pass):

- **الـ Pass 1.** أول تمن edges كلهم طالعين من vertex الـ `dist` بتاعه `∞`، فمفيش حاجة بتتغير. آخر اتنين edges بس هما اللي طالعين من `s`: `t = 0 + 6 = 6` و`y = 0 + 7 = 7`.
- **الـ Pass 2.** الـ `(t, x)`: `x = 6 + 5 = 11`. الـ `(t, z)`: `z = 6 − 4 = 2`. الـ `(x, t)`: `11 − 2 = 9`، ومش أحسن من 6. الـ `(y, x)`: `7 − 3 = 4 < 11`، فـ `x = 4` والـ parent بتاعه `y`. مفيش ولا edge تاني بيحسّن حاجة. خد بالك إن `x` كان 11 للحظة في نص الـ pass.
- **الـ Pass 3.** الـ `(x, t)`: `4 − 2 = 2 < 6`، فـ `t = 2` والـ parent بتاعه `x`. مفيش حاجة تانية بتتحسن.
- **الـ Pass 4.** الـ `(t, z)`: `2 − 4 = −2 < 2`، فـ `z = −2`. مفيش حاجة تانية بتتحسن.

الـ check اللي بعد الـ pass 4 مبيلاقيش ولا edge لسه ينفع يتعمله relax (مثلًا `(z, x)` بيدي `−2 + 7 = 5`، ومش أقل من 4، و`(z, s)` بيدي `0`، ومش أقل من 0)، فالـ algorithm بيرجّع True. لو مشيت ورا الـ parent pointers من `z` لورا هتلاقي `z ← t ← x ← y ← s`، يعني الـ shortest path لـ `z` هو `s → y → x → t → z` وتكلفته `7 − 3 − 2 − 4 = −2`. والـ parent pointers كلها مع بعض بتعمل الـ **shortest-path tree**، اللي هي `s → y → x → t → z`.

> [!question]- اعمل trace: في الـ pass 2، ليه `t` بيفضل 6 مع إن `(x, t)` بيتبص عليه على طول بعد ما `x` ياخد قيمة؟
> لما بنبص على `(x, t)`، يبقى `x` لسه 11 (ومش بينزل لـ 4 غير بعدين في نفس الـ pass، عند `(y, x)`)، و`11 − 2 = 9` مش أقل من 6. ولما `x = 4`، يكون الـ edge اللي هو `(x, t)` عدّى خلاص، فالتحسين `4 − 2 = 2` لازم يستنى الـ pass 3.

---

## 5. ليه `|V| − 1` من الـ passes كفاية

فيه حقيقتين بيدوك الإجابة.

**حقيقة 1: الـ shortest path فيه على الأكتر `|V| − 1` من الـ edges.** لو مفيش negative cycle ممكن توصلها من `s`، الـ shortest path عمره ما بيحتاج يكرر vertex: إنك تلف على cycle الـ weight الكلي بتاعها ≥ 0 مش ممكن يخلي الطريق أرخص. والـ path اللي بيعدي على كل vertex من الـ vertices اللي عددهم `|V|` مرة واحدة على الأكتر فيه على الأكتر `|V| − 1` من الـ edges. دي نفس الملاحظة اللي [[Lecture 5 - Dijkstra]] استخدمتها عشان تجهّز النظرة لقدام بتاعة الـ dynamic programming.

**حقيقة 2: الـ pass رقم `k` بيدي المسافة الصح لكل vertex ليه shortest path فيه على الأكتر `k` من الـ edges.** افترض إن مفيش negative cycle ممكن توصلها من `s`. خد shortest path زي `s = v0 → v1 → ... → vk`. كل prefix منه هو الأقصر لآخر vertex فيه، عشان لو فيه prefix أرخص كان هيدي طريق أرخص لـ `vk`. الـ pass 1 بيعمل relax لكل edge، ومنهم `(v0, v1)`، فبعده `dist[v1]` بيبقى صح. والـ pass 2 بيعمل relax لـ `(v1, v2)` بالـ `dist[v1]` الصح، فبعده `dist[v2]` بيبقى صح، وهكذا على طول الـ path. وبعد الـ pass رقم `k`، يبقى `dist[vk]` صح. والـ relaxation عمرها ما بتنزّل تقدير تحت المسافة الحقيقية (الـ tip اللي في القسم 2)، فالقيمة الصح بتفضل صح.

بعد `|V| − 1` من الـ passes، كل الـ shortest distances بتبقى صح. ولو ترتيب الـ edges جه في صالحك، ممكن path كامل يتلاقى في pass واحد.

### المثال التاني في الـ slides: عد الـ edges

الـ slides بتستخدم الـ graph ده، والـ source هو `S`، عشان توضح النقطة دي:

```mermaid
flowchart LR
    S((S)) -->|10| A((A))
    S -->|8| G((G))
    G -->|1| F((F))
    F -->|"-4"| A
    F -->|"-1"| E((E))
    A -->|2| E
    E -->|"-2"| B((B))
    B -->|1| A
    B -->|1| C((C))
    C -->|3| D((D))
    D -->|"-1"| E
```

الـ shortest path من `S` بيستخدم كام edge؟

| لـ | الـ Shortest path | التكلفة | عدد الـ Edges |
|---|---|---|---|
| `A` | `S → G → F → A` | `8 + 1 − 4 = 5` | 3 |
| `B` | `S → G → F → A → E → B` | `5 + 2 − 2 = 5` | 5 |
| `D` | `S → G → F → A → E → B → C → D` | `5 + 1 + 3 = 9` | 7 |

الـ edge المباشر `S → A` بيكلف 10، لكن الـ path اللي فيه 3 edges بيكلف 5. الـ path اللي فيه edges أكتر ممكن يبقى أرخص حتى لو كل الـ weights مش سالبة. هنا الـ edge السالب `F → A` بيخلي طريق تكلفته وصلت 9 ينزل لـ 5. والنزول ده بالظبط هو اللي بيبوّظ الضمان بتاع الـ Dijkstra.

بعد كده الـ slides بتشغّل الـ algorithm بنظام **iteration ورا iteration**، وكل iteration بتحسب القيم الجديدة من القيم اللي في آخر الـ iteration اللي قبلها (القسم 6 بيشرح الـ convention ده):

| الـ Iteration | `S` | `A` | `B` | `C` | `D` | `E` | `F` | `G` |
|---|---|---|---|---|---|---|---|---|
| 0 | 0 | ∞ | ∞ | ∞ | ∞ | ∞ | ∞ | ∞ |
| 1 | 0 | 10 | ∞ | ∞ | ∞ | ∞ | ∞ | 8 |
| 2 | 0 | 10 | ∞ | ∞ | ∞ | 12 | 9 | 8 |
| 3 | 0 | **5** | 10 | ∞ | ∞ | 8 | 9 | 8 |
| 4 | 0 | 5 | 6 | 11 | ∞ | 7 | 9 | 8 |
| 5 | 0 | 5 | **5** | 7 | 14 | 7 | 9 | 8 |
| 6 | 0 | 5 | 5 | 6 | 10 | 7 | 9 | 8 |
| 7 | 0 | 5 | 5 | 6 | **9** | 7 | 9 | 8 |

الـ `A` بياخد مسافته الصح في الـ iteration رقم 3، و`B` في الـ iteration رقم 5، و`D` في الـ iteration رقم 7، وده ماشي مع عدد الـ edges اللي في الجدول اللي قبله. وعدد الـ vertices هو `|V| = 8`، فالـ algorithm بيقف بعد `|V| − 1 = 7` من الـ iterations، وده بالظبط الوقت اللي بيتلاقى فيه الـ path اللي فيه 7 edges لـ `D`. لو عملت iterations أقل، `D` هيفضل غلط.

> [!question]- اعمل trace: الـ `E = 12` اللي في الـ iteration رقم 2 جاية منين، وليه بتنزل لـ 8 في الـ iteration رقم 3؟
> في الـ iteration رقم 2، بنوصل لـ `E` من `A = 10` (قيمة الـ iteration رقم 1) عن طريق `A → E`: `10 + 2 = 12`. وفي الـ iteration رقم 3، قيمة `F = 9` (قيمة الـ iteration رقم 2) بتدي عن طريق `F → E`: `9 − 1 = 8`. وفي الـ iteration رقم 4، القيمة المتحسّنة `A = 5` بتدي `5 + 2 = 7`، ودي القيمة النهائية.

---

## 6. طريقتين تملا بيهم جدول الـ trace

المثالين اللي فوق ماشيين على convention مختلف، والـ practice sheet ماشي على التاني، فيستاهل تشوف الاتنين.

- **الـ In place** (الـ pseudocode، والمثال الأول). الـ relaxation بتستخدم الـ `dist[u]` **الحالي**، حتى لو `u` اتحسّن قبلها في نفس الـ pass. النتيجة بتعتمد على ترتيب الـ edges: في الـ pass 2 بتاع القسم 4، الـ `(t, x)` خلّى `x = 11`، والـ edges اللي بعده على طول في نفس الـ pass استخدموا الـ 11 دي (الـ `(x, t)` حسب `11 − 2 = 9`).
- **الـ Round by round** (المثال التاني في الـ slides، والـ answer key بتاع الـ practice sheet). الـ pass رقم `k` بيحسب كل قيمة جديدة من القيم اللي في آخر الـ pass رقم `k − 1`. ترتيب الـ edges مبيفرقش، وبعد الـ pass رقم `k`، يبقى `dist[v]` هو أرخص تكلفة لـ `v` باستخدام **`k` من الـ edges على الأكتر**. المحاضرة 5 بتكتب الـ recurrence ده على إنه `D(i, z)`.

الاتنين بيستخدموا لحد `|V| − 1` من الـ passes. ولما ميبقاش فيه negative cycle ممكن توصلها، الاتنين بيدوا نفس المسافات النهائية. الـ in place يقدر يستخدم القيمة أول ما تتغير، فغالبًا بيستقر أسرع. وفي المثال التاني، لو عدّيت على الـ edge list بالترتيب اللي في الكود اللي تحت، الـ in place هيدي كل القيم النهائية بعد الـ pass 1.

الـ helper ده بتاع الـ trace بالـ Python بياخد نسخة من المسافات اللي قبل كده مرة واحدة في كل round، وبيطبع الصف بعد التحديث. الـ check المنفصل بتاع الـ negative cycle اللي في الـ algorithm الكامل موجود في القسم 3.

```python
import math

def bellman_ford_rounds(vertices, edges, s):
    dist = {v: math.inf for v in vertices}
    dist[s] = 0
    for k in range(1, len(vertices)):          # |V| - 1 rounds
        old = dict(dist)                       # the values at the end of round k - 1
        for u, v, w in edges:
            if old[u] + w < dist[v]:
                dist[v] = old[u] + w
        print(k, dist)
    return dist

vertices = ["S", "A", "B", "C", "D", "E", "F", "G"]
edges = [("S", "A", 10), ("S", "G", 8), ("G", "F", 1), ("F", "A", -4), ("F", "E", -1),
         ("A", "E", 2), ("E", "B", -2), ("B", "A", 1), ("B", "C", 1), ("C", "D", 3), ("D", "E", -1)]
bellman_ford_rounds(vertices, edges, "S")    # prints the 7 rows of the table above
```

> [!warning] قول جدولك ماشي على أنهي convention
> الجدول اللي pass ورا pass من الـ pseudocode الـ in place، والجدول اللي ماشي على الـ convention بتاع الـ round by round، ممكن يختلفوا في الصفوف اللي في النص، والاتنين صح. الـ answer key بتاع الـ practice sheet بيستخدم الـ round by round ("using the distances from the previous pass")، فاملا جداول الامتحان بالطريقة دي، إلا لو السؤال اداك ترتيب للـ edges وطلب منك تمشي على الـ pseudocode. ولما ميبقاش فيه negative cycle ممكن توصلها، المسافات النهائية بتطلع هي هي.

---

## 7. الـ Negative cycles

الـ **negative cycle** هي cycle مجموع الـ weights بتاعة الـ edges بتاعتها أقل من 0. الـ slides بتسأل: إيه الـ shortest path من `A` لـ `E` في الـ graph ده؟

```mermaid
flowchart LR
    A((A)) -->|1| B((B))
    A -->|10| C((C))
    B -->|1| D((D))
    C -->|"-10"| D
    D -->|5| E((E))
    E -->|3| C
```

الـ cycle اللي هي `C → D → E → C` بتكلف `−10 + 5 + 3 = −2`. الطريق `A → B → D → E` بيكلف 7، لكن لو كمّلت ولفّيت على الـ cycle، `E → C → D → E`، هتنزّله لـ 5، ولفة كمان لـ 3، وهكذا من غير نهاية. **مفيش shortest path** لـ `C` ولا `D` ولا `E`: أي طريق ممكن يتغلب بلفة زيادة. أما `A` و`B` فمش ممكن توصلهم من الـ cycle، فمسافاتهم (0 و1) لسه سليمة.

### الـ pass الزيادة بيكشفها إزاي

لما ميبقاش فيه negative cycle ممكن توصلها، القسم 5 بيضمن كل الـ shortest distances بعد `|V| − 1` من الـ passes، فـ **مفيش ولا edge ينفع يتعمله relax تاني**: الشرط `dist[v] ≤ dist[u] + w(u, v)` بيبقى متحقق لكل edge. وده اللي آخر loop في الـ pseudocode بتعمله check. لو فيه edge لسه بيحسّن مسافة، يبقى المسافات دي مش ممكن تكون الـ shortest distances النهائية، فلازم يكون فيه negative cycle ممكن توصلها من `s`، والـ algorithm بيرجّع False.

لما ييجي وقت الـ check الزيادة، كل vertex ممكن توصله بيبقى معاه تقدير finite. الـ simple path بيوصله باستخدام `|V| − 1` من الـ edges على الأكتر، وكل pass يقدر يمدّ التقدير على edge كمان. عشان تشوف ليه الـ check دايمًا بيمسك أي negative cycle ممكن توصلها، افترض إن cycle ممكن توصلها زي `v0 → v1 → ... → vk = v0` عدّت من الـ check، يعني `dist[vi] ≤ dist[v(i−1)] + w(v(i−1), vi)` لكل edge في الـ cycle. لو جمعت الـ inequalities دي، وعددها `k`، كل قيمة `dist` بتظهر مرة في كل ناحية وبتروح مع بعض، وبيفضل `0 ≤` (الـ weight الكلي بتاع الـ cycle). يعني الـ cycle دي مش سالبة. بكلام تاني، الـ negative cycle دايمًا بتسيب edge واحد على الأقل من الـ edges بتاعتها ينفع يتعمله relax.

لو شغّلت الـ algorithm الـ in place على الـ graph اللي فوق، والـ source هو `A`، والـ edges بالترتيب المكتوب (`A → B`، و`A → C`، و`B → D`، و`C → D`، و`D → E`، و`E → C`):

| بعد | `A` | `B` | `C` | `D` | `E` |
|---|---|---|---|---|---|
| الـ Initialization | 0 | ∞ | ∞ | ∞ | ∞ |
| Pass 1 | 0 | 1 | 8 | 0 | 5 |
| Pass 2 | 0 | 1 | 6 | −2 | 3 |
| Pass 3 | 0 | 1 | 4 | −4 | 1 |
| Pass 4 | 0 | 1 | 2 | −6 | −1 |

الـ `C` و`D` و`E` بينزلوا 2 (الـ weight بتاع الـ cycle) في كل pass وعمرهم ما بيستقروا. وفي الـ check، `(C, D)` بيدي `2 − 10 = −8 < −6`، فالـ algorithm بيرجّع False.

لو الـ source مش بيقدر يوصل لـ negative cycle، كل vertex على الـ cycle دي بيفضل `∞`. والـ edges بتاعتها مش ممكن تحسّن أي مسافة، فالـ check بيسيب الـ cycle دي من غير ما يكشفها. وفي الـ undirected graph، الـ edge اللي الـ weight بتاعه سالب وممكن توصله تقدر تعدي عليه في الاتجاهين، وكل ما تروح وترجع عليه التكلفة بتقل.

> [!warning] الـ edge السالب مش هو الـ negative cycle
> الـ graph ممكن يبقى فيه edges سالبة ومفيهوش negative cycle: ساعتها الـ shortest paths موجودة والـ Bellman-Ford بيلاقيها (القسمين 4 و5). الـ negative **cycle** اللي ممكن توصلها من `s` بس هي اللي بتخلي الـ shortest paths ملهاش تعريف. وكمان، الـ edge اللي هو `C → D` والـ weight بتاعه −10 مش cycle لوحده، لازم تجمع cycle كاملة عشان تقرر.

---

## 8. الـ Running time والـ space (إضافة)

الـ slides بتقول بس إن الـ Bellman-Ford أبطأ من الـ Dijkstra. لو عدّينا من الـ pseudocode، وعدد الـ vertices هو `V` (أو `n`) وعدد الـ edges هو `E` (أو `m`):

| الجزء | الشغل |
|---|---|
| الـ Initialize | `O(V)` |
| عدد `V − 1` من الـ passes، فيهم overhead قيمته `O(1)` للـ loop و`O(1)` شغل لكل edge | `O(V · (1 + E))` |
| الـ check على الـ negative cycle: pass كمان على الـ edges | `O(E)` |
| **المجموع** | **`O(V + V · E)`** |

لما `E ≥ 1`، المجموع بيتبسط للحد المعتاد `O(V · E)`. والـ **extra space** هو `O(V)` للـ arrays اللي هي `dist` و`parent`. والـ edge list بتاخد `O(E)` كجزء من الـ input. والـ helper بتاع الـ trace اللي round by round في القسم 6 كمان بياخد نسخة من الـ entries اللي عددهم `V` في كل pass، فالـ helper ده بياخد `O(V(V + E))` من غير الـ output اللي بيتطبع.

فيه تحسين مشهور إنك **توقف بدري** لما pass كامل ميغيرش حاجة، عشان كل pass بعده مش هيغير حاجة برضه. في `bellman_ford` اللي في القسم 3، الـ loop بتاعة الـ passes بتبقى كده:

```python
    for _ in range(len(vertices) - 1):
        changed = False
        for u, v, w in edges:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                parent[v] = u
                changed = True
        if not changed:
            break    # converged: later passes would change nothing
```

مع الوقف بدري، الـ best case بيبقى `O(V + E)`. انت لسه بتعمل initialize لكل الـ vertices اللي عددهم `V` وبتعدي على الـ edges. والـ worst case لسه محتاج كل الـ passes اللي متحددة.

> [!question]- بتبقى كام `O(V · E)` في الـ dense graph، اللي فيه `E` حوالي `V²`؟
> `O(V · V²) = O(V³)`. وفي الـ sparse graph اللي فيه `E` حوالي `V` بيبقى `O(V²)`. أما الـ Dijkstra بالـ heap فبياخد `O((V + E) log V)`، وده أقل بكتير في الحالتين، وعشان كده بتستخدم الـ Bellman-Ford بس لما الـ weights السالبة تجبرك.

---

## 9. الـ Bellman-Ford ضد الـ Dijkstra

| | Bellman-Ford | Dijkstra |
|---|---|---|
| الطريقة | dynamic programming: حسّن كل تقدير، في كل pass | greedy: دايمًا كمّل من أقرب vertex لسه مخلصش، باستخدام priority queue (min-heap) |
| الـ Relaxation | كل الـ edges، عدد `V − 1` مرة | بيبص على كل edge خارج لما الـ vertex اللي بيبدأ منه، واللي ممكن توصله، يتختار |
| الـ edge weights السالبة | بيتعامل معاها | ممكن يدي نتايج غلط |
| الـ Negative cycles | بيكشف الـ cycles اللي ممكن توصلها من الـ source بـ pass زيادة | ملوش check على الـ negative cycles |
| الـ implementation الـ distributed | الـ neighbors بيبادلوا التقديرات مع بعض | لازم تنسيق عشان تختار الـ minimum على مستوى الـ graph كله |
| الوقت | `O(V · E)` لما `E ≥ 1` | `O((V + E) log V)` بالـ heap |

> [!note] تصحيح للـ slides
> الـ slide اللي عن الـ relaxation process مكتوب فيها "V−1V-1V−1" وهي قصدها `|V| − 1` (المعادلة اتلزقت تلات مرات). وكمان بتقول إن الـ Dijkstra "relaxes edges only once when a node is selected": يعني كل **edge** بيتعمله relax مرة واحدة، لما الـ vertex اللي طالع منه يتختار.

ليه الـ distributed سهل في الـ Bellman-Ford (إضافة): الـ relaxation لـ `(u, v)` محتاجة `dist[u]` بس، و`u` يقدر يبعته للـ neighbor بتاعه `v`. فكل vertex، زي مثلًا كل router في network، يقدر يفضل ياخد التقديرات اللي الـ neighbors بتوعه بيبعتوها، ويقارن كل قيمة جاية `dist[u] + w(u, v)` بالـ `dist[v]` الحالي بتاعه، ويبعت التقدير بتاعه هو. مفيش جهاز محتاج يشوف الـ graph كله. أما الـ Dijkstra فلازم ينسّق مين الـ vertex اللي لسه مخلصش وعنده أصغر تقدير على مستوى الـ graph كله. والـ implementation الـ centralized عادةً بيتابع الـ minimum ده بـ priority queue. وبروتوكولات الـ distance-vector routing في الـ computer networks شغالة بطريقة الـ Bellman-Ford.

> [!tip] تستخدم أنهي واحد
> كل الـ weights ≥ 0: الـ Dijkstra، عشان أسرع. فيه weights سالبة، أو محتاج تكشف negative cycle ممكن توصلها من الـ source بتاعك: الـ Bellman-Ford. كل edge الـ weight بتاعه 1: الـ BFS العادي من [[Lecture 4 - Graph Algorithms]].

---

## الـ Cheat sheet

- **المسألة:** الـ single-source shortest paths من `s` في weighted directed graph، والـ weights ممكن تبقى سالبة. تكلفة الـ path = مجموع الـ weights بتاعة الـ edges بتاعته.
- **الـ Relax لـ `(u, v)`:** لو `dist[u] + w(u, v) < dist[v]`، حدّث `dist[v]` وخلي `parent[v] = u`. كل تقدير finite هو تكلفة طريق لقيناه لحد دلوقتي.
- **الـ Algorithm:** `dist[s] = 0`، والباقي `∞`، والـ parents كلها nil. اعمل relax لـ **كل** edge، عدد `|V| − 1` مرة. وبعدين loop كمان على الـ edges: أي edge لسه ينفع يتعمله relax معناه إن فيه **negative cycle** ممكن توصلها (رجّع False).
- **ليه `|V| − 1`:** من غير negative cycle، الـ shortest path فيه على الأكتر `|V| − 1` من الـ edges، والـ pass رقم `k` بيدي المسافة الصح لكل vertex ليه shortest path فيه على الأكتر `k` من الـ edges.
- **جداول الـ trace:** الـ in place بيستخدم القيم الحالية. والـ round by round بيستخدم قيم الـ pass اللي قبله، فالـ pass رقم `k` بيدي أرخص تكلفة بـ `k` من الـ edges على الأكتر. ولما ميبقاش فيه negative cycle ممكن توصلها، الاتنين بيدوا نفس المسافات النهائية.
- **الـ Paths:** بعد ما الـ check على الـ cycle ينجح، امشي ورا `parent` من target مسافته finite لحد `s`، وبعدين اعكس. الـ parent edges بتعمل الـ shortest-path tree.
- **الـ Negative cycle:** الـ weight الكلي < 0. لو تقدر توصل لـ negative cycle من الـ source، أي vertex تقدر توصل له من الـ cycle دي ملوش shortest path. والـ edge السالب لوحده مش negative cycle.
- **التكلفة:** وقت `O(V + V · E)` (و`O(V³)` في الـ dense)، وextra space بـ `O(V)`. وقّف بدري لما pass ميغيرش حاجة عشان الـ best case يبقى `O(V + E)`.
- **ضد الـ Dijkstra:** الـ Dijkstra شغال greedy، وبياخد `O((V + E) log V)`، ومحتاج weights ≥ 0، ومبيقدرش يكشف الـ negative cycles. الـ Bellman-Ford أبطأ، بس بيتعامل مع الـ weights السالبة وسهل تعمله distributed.

---
tags: [cs512, python, graphs, graph-representation, hash-table, bfs, dfs]
course: "CS512"
lecture: 4
date: 2026-12-14
source: "Lecture 4 Graph Algorithms.pdf, Lecture 4 Graph Algorithms (2).pdf"
source_hash: 7de862b1a2ff
---
# المحاضرة 4: الـ Graph Algorithms

> [!summary] الفكرة في سطر واحد
> الـ **graph**، واللي بنكتبه `G = (V, E)`، هو `n` من الـ vertices متوصلين بـ `m` من الـ edges. بنخزنه يا إما كـ **adjacency lists** (مساحتها `Θ(m + n)`، ودي الأحسن للـ graphs الـ sparse) يا إما كـ **adjacency matrix** (مساحتها `Θ(n²)`). من vertex بداية اسمه `s`، الـ **breadth-first search** بيستخدم queue عشان يستكشف الـ graph layer ورا layer، وبيلاقي أقل عدد edges يوصّلك من `s` لكل vertex؛ أما الـ **depth-first search** فبيستخدم stack (أو recursion) عشان ينزل لأعمق نقطة يقدر يوصلها قبل ما يرجع (backtrack). ومع الـ adjacency lists، الاتنين بيلاقوا كل vertex ممكن توصله من `s` في **وقت خطي، `O(m + n)`**.

اللي قبلها: [[Lecture 3 - Greedy Algorithms]] · اللي بعدها: [[Lecture 5 - Dijkstra]] · حل المسائل: [[Lecture 4 - Problem Solving]]

> [!info] المحتوى ده جاي منين
> الأقسام ماشية ورا الـ slide decks الاتنين بتوع المحاضرة (الـ graphs وطرق تمثيلها، وبعدين الـ graph search)، وحل أسئلة الـ practice sheet من 1 لـ 8 موجود في [[Lecture 4 - Problem Solving]]. الكود بالـ Python، وجداول الـ trace، والـ pseudocode بتاع الـ Augmented-BFS، والـ BFS tree متضافين هنا، وهتلاقي كل إضافة وكل تصحيح للـ slides متوضح في مكانه.

---

## 1. يعني إيه graph؟

لما تسمع كلمة "graph"، غالبًا هييجي في بالك رسم بياني فيه x-axis وy-axis، زي رسم بيقارن بين المنحنيين `f(n) = n` و`f(n) = log n`. في الـ algorithms، الـ graph حاجة تانية خالص: طريقة بنمثل بيها **مجموعة objects والعلاقات اللي بين كل اتنين منهم**، زي الناس والصداقات اللي بينهم. الـ slides بترسم واحد على شكل خمس دواير (الـ objects) متوصلين بتمن خطوط (العلاقات)، ومفيش أي axes خالص.

- الـ objects اسمها **vertices** (والمفرد **vertex**)، وبيتقال عليها كمان **nodes**.
- العلاقات اسمها **edges**. الـ edge بيوصل بين اتنين vertices، اسمهم الـ **endpoints** بتوعه، واتنين vertices بينهم edge بيتقال عليهم **neighbors**.
- بنكتب `G = (V, E)` للـ graph اللي اسمه `G`، واللي مجموعة الـ vertices بتاعته اسمها `V` ومجموعة الـ edges بتاعته اسمها `E`.

الـ graphs بتظهر في أي حتة فيها حاجات متوصلة ببعض:

| التطبيق | الـ Vertices | الـ Edges |
|---|---|---|
| شبكة الطرق (اتجاهات السواقة) | التقاطعات | أجزاء الطرق |
| الـ World Wide Web | صفحات الـ web | الـ hyperlinks، من الصفحة اللي فيها الـ link للصفحة اللي بيشاور عليها |
| الـ social network | الناس | الصداقة، أو الـ "follow" |
| الـ Internet | الـ end hosts والـ routers | الوصلات الفيزيائية أو الـ wireless |
| تخطيط المواد (precedence constraints) | المواد | "لازم تاخد دي قبل دي" |

الـ slides بتذكر كمان الـ web crawling (إزاي محرك البحث بيلاقي الصفحات)، والـ friend finders، والـ network broadcast routing، والـ garbage collection (إنك تلاقي الـ memory اللي البرنامج لسه يقدر يوصلها من الـ variables بتاعته، عشان الباقي يتمسح)، والـ model checking (إنك تستكشف كل state ممكن الـ finite state machine توصلها، عشان تتأكد إن مفيش state وحشة منهم)، وحل الألغاز والألعاب.

### الألغاز كـ graphs

أي لغز بيتحول لـ graph لما تخلي كل **state** تبقى vertex، وكل **move** تبقى edge. ده اسمه **configuration graph**.

**الـ Rubik's cube مقاس 2×2×2.** الـ configuration graph فيه vertex لكل ترتيب ممكن للمكعب، وedge لكل move أساسية. المكعب المحلول هو vertex واحد، والـ neighbors بتوعه هما الترتيبات اللي بعيدة عنه move واحدة، والـ layer اللي بعدها فيها الترتيبات اللي محتاجة على الأقل اتنين moves، وهكذا. الـ slides بترسم أول اتنين layers كده (ومرسوم بس شوية من الـ vertices، و"2 moves away" معناها الترتيبات اللي محتاجة على الأقل اتنين moves):

```mermaid
flowchart LR
    subgraph L0["0 moves"]
        solved((solved))
    end
    subgraph L1["1 move away"]
        m1((" "))
        m2((" "))
        m3((" "))
    end
    subgraph L2["2 moves away"]
        t1((" "))
        t2((" "))
        t3((" "))
    end
    solved --- m1
    solved --- m2
    solved --- m3
    m1 --- t1
    m2 --- t1
    m2 --- t2
    m3 --- t2
    m3 --- t3
```

لو دورت لبرا من الـ state المحلولة layer ورا layer (الـ breadth-first search، القسم 6)، هتلاقي أقل عدد moves محتاجه عشان تحل أي ترتيب. ده ممكن في مكعب 2×2×2، لكن في مكعب 7×7×7 الـ graph كبير جدًا لدرجة إن البحث هياخد وقت أطول من عمر الكون.

**الـ 8-puzzle.** عندك board مقاس 3×3 عليها tiles من 1 لـ 8 ومربع واحد فاضي (`_` تحت). كل board هي vertex، وكل move بتزق tile جنب المربع الفاضي لجواه، وده بيدي كل board من 2 لـ 4 neighbors. حل اللغز معناه إنك تلاقي path من الـ board اللي بتبدأ بيها للـ board الهدف. البداية والهدف في الـ slides:

```text
Start      Goal
1 2 3      1 2 3
8 _ 4      4 5 6
7 6 5      7 8 _
```

المربع الفاضي بيبدأ في النص، فالبداية ليها أربع neighbors، ودي أول layer في الـ search tree اللي في الـ slides:

| اللي بتزقه في الفاضي | الـ board اللي بتطلع (الصفوف) |
|---|---|
| 2 (الفاضي بيطلع لفوق) | `1 _ 3` / `8 2 4` / `7 6 5` |
| 4 (الفاضي بيروح يمين) | `1 2 3` / `8 4 _` / `7 6 5` |
| 6 (الفاضي بينزل لتحت) | `1 2 3` / `8 6 4` / `7 _ 5` |
| 8 (الفاضي بيروح شمال) | `1 2 3` / `_ 8 4` / `7 6 5` |

كل board من دول ليها neighbors بتوعها (واحدة منهم هي البداية تاني)، والـ tree بتفضل تكبر level ورا level.

> [!warning] الهدف اللي في الـ slides مش ممكن توصله من البداية بتاعتهم
> لو قريت الـ tiles صف صف ونطيت الفاضي، البداية هي `1 2 3 8 4 7 6 5`، وفيها 7 pairs مش مترتبين (8 قبل 4 و7 و6 و5؛ و7 قبل 6 و5؛ و6 قبل 5)، والهدف فيه 0. على board مقاس 3×3، كل move بتحافظ على العدد ده زوجي أو فردي زي ما هو، فالـ boards الاتنين واقعين في حتتين مختلفين من الـ graph: الـ BFS الكامل من البداية بيستكشف كل الـ boards اللي ممكن توصلها، وعددها 181,440، من غير ما يلاقي الهدف. الـ board اللي الـ slides بتبدأ بيها هي في العادة **الهدف** في نسخة الكتاب من اللغز ده، فاعتبر الصورة مثال على configuration graph، مش لغز ينفع يتحل.

---

## 2. الـ graphs الـ directed والـ undirected

في الـ **undirected graph**، الـ edge عبارة عن **unordered pair** زي `{v, w}`: يعني `(v, w)` و`(w, v)` هما نفس الـ edge. (في الـ undirected graphs، `(v, w)` مجرد اختصار لـ `{v, w}`.) الصداقة undirected: لو إنت صاحبي، يبقى أنا صاحبك.

في الـ **directed graph**، كل edge زي `(v, w)` هو **ordered pair** بيمشي من أول vertex فيه، وهو `v`، واسمه الـ **tail**، لتاني vertex فيه، وهو `w`، واسمه الـ **head**. الـ hyperlink مثلًا directed: لو الصفحة `v` فيها link للصفحة `w`، ده مش معناه إن `w` فيها link راجع.

دول المثالين بتوع الـ slides بالـ set notation. الأول undirected graph فيه `V = {a, b, c, d}` و`E = {{a, b}, {a, c}, {b, c}, {b, d}, {c, d}}`:

```mermaid
flowchart LR
    a((a)) --- b((b))
    a --- c((c))
    b --- c
    b --- d((d))
    c --- d
```

التاني directed graph فيه `V = {a, b, c}` و`E = {(a, b), (a, c), (b, c), (c, b)}`. الـ list بتاعة الـ edges في الـ slide مكتوب فيها `(b, a)`، بس الرسمة فيها السهم من `a` لـ `b`، والـ notes دي ماشية ورا الرسمة.

```mermaid
flowchart LR
    a((a)) --> b((b))
    a --> c((c))
    b --> c
    c --> b
```

في الـ directed graph، `(b, c)` و`(c, b)` هما اتنين edges مختلفين، واحد في كل اتجاه.

الـ slides كمان بترسم نفس الأربع vertices، اللي هما `s, v, w, t`، بالطريقتين. لو undirected، الـ edges بتبقى `{s, v}` و`{s, w}` و`{v, w}` و`{v, t}` و`{w, t}`؛ ولو directed، بتبقى `s → v` و`s → w` و`v → w` و`v → t` و`w → t`، فكل سهم طالع بعيد عن `s` ورايح ناحية `t`:

```mermaid
flowchart LR
    s((s)) --> v((v))
    s --> w((w))
    v --> w
    v --> t((t))
    w --> t
```

شوية مصطلحات كمان المحاضرة بتستخدمها:

- **Parallel edges:** اتنين edges أو أكتر ليهم نفس الـ endpoints (وفي الـ directed graph، نفس الـ tail ونفس الـ head). إلا لو السؤال قال غير كده، الـ graphs في المحاضرة دي مفيهاش parallel edges.
- **Self-loop:** ده edge من vertex لنفسه.
- **Path:** سلسلة edges بتوديك من vertex لـ vertex تاني، وفي الـ directed graph لازم تمشي مع اتجاه الأسهم.
- **Connected (في الـ undirected graph):** الـ graph "حتة واحدة": فيه path بين كل اتنين vertices.
- **Strongly connected (في الـ directed graph):** كل vertex يقدر يوصل لكل vertex تاني **وهو ماشي مع اتجاه الـ edges**. في مثال الـ directed اللي فوق بتاع `a, b, c`، الـ `a` بيوصل لـ `b` و`c`، بس مفيش حاجة بترجع لـ `a`، فالـ graph ده مش strongly connected. بس هو لسه **weakly connected**: لو تجاهلت الاتجاهات هتلاقيه حتة واحدة. ولما سؤال يسأل إذا كان directed graph "connected" بمعنى إنك تقدر تروح من أي حتة لأي حتة، يبقى قصده strongly connected.

---

## 3. قياس حجم الـ graph

للـ graph اللي هو `G = (V, E)`:

- `n = |V|` هو عدد الـ **vertices**.
- `m = |E|` هو عدد الـ **edges**.

الـ running time بتاع أي graph algorithm بيتكتب بدلالة الاتنين، زي `O(m + n)`.

### الـ graph ممكن يكون فيه كام edge؟

خد undirected graph فيه `n` من الـ vertices، ومفيهوش parallel edges ولا self-loops، وافترض إنه connected. إيه أصغر وأكبر قيمة ممكنة لـ `m`؟

- **أقل حاجة `n − 1`.** كل edge يقدر يضيف vertex جديد واحد بالكتير للحتة اللي بنيتها لحد دلوقتي، فمحتاج `n − 1` من الـ edges عشان توصل `n` من الـ vertices. والـ path اللي شكله `1 − 2 − 3 − ... − n` بيستخدم العدد ده بالظبط.
- **أكتر حاجة `n(n − 1)/2`.** من غير parallel edges ولا self-loops، كل اتنين vertices مختلفين بينهم edge واحد بالكتير. كل vertex من الـ `n` بيعمل pair مع الـ `n − 1` التانيين، وده بيعد كل pair مرتين (مرة من كل ناحية)، فعدد الـ pairs هو `n(n − 1)/2`. والـ graph اللي فيه كل pair متوصل بيوصل للعدد ده.

يبقى `m` هو `Ω(n)` (على الأقل خطي في `n`) و`O(n²)` (على الأكتر تربيعي في `n`). والشروط دي فارقة: لو الـ graph مش لازم يبقى connected، ممكن يبقى من غير ولا edge؛ ولو الـ self-loops مسموحة، كل vertex ممكن يزود edge واحد كمان (self-loop عليه)، فالمجموع يوصل لحد `n(n + 1)/2`؛ ولو الـ parallel edges مسموحة، أي graph فيه اتنين vertices على الأقل ممكن يبقى فيه edges قد ما إنت عايز.

الـ connected graph مش محتاج **بالظبط** `n − 1` من الـ edges، محتاج على الأقل العدد ده. الـ cycle اللي على `n` من الـ vertices (`1 − 2 − ... − n − 1`) هي connected وفيها `n` من الـ edges.

> [!question]- اعمل trace: عندك connected undirected graph فيه 6 vertices، ومفيهوش parallel edges ولا self-loops. أقل عدد edges ممكن يكون فيه كام، وأكتر عدد كام؟
> أقل عدد `6 − 1 = 5` (مثلًا، path بيعدي على الست vertices كلهم). وأكتر عدد `6 · 5 / 2 = 15` (كل pair متوصل).

### الـ graphs الـ sparse والـ dense

بشكل غير رسمي، الـ graph بيبقى **sparse** لو `m` قريب من إنه خطي في `n`، و**dense** لو `m` قريب من إنه تربيعي في `n`. مفيش حد فاصل واضح:

- الـ graphs اللي فيها `O(n log n)` من الـ edges عادةً بتتحسب sparse.
- الـ graphs اللي فيها `Ω(n² / log n)` من الـ edges عادةً بتتحسب dense.
- الـ graphs اللي في النص، زي اللي فيها حوالي `n^(3/2)` من الـ edges، ممكن تتحسب أي واحدة فيهم، حسب التطبيق.

شبكات الطرق والـ Web الاتنين sparse: التقاطع بيقابل شوية طرق بس، والصفحة بتعمل links لجزء صغير جدًا من كل الصفحات. وكون الـ graph يبقى sparse أو dense هو اللي بيحدد أنهي representation (القسم الجاي) أحسن.

---

## 4. تمثيل الـ graph

الـ algorithm مش هيعرف يشتغل على رسمة؛ محتاج الـ graph يبقى في الـ memory. المحاضرة بتقدم طريقتين مشهورين: الـ **adjacency lists** والـ **adjacency matrix**. الأمثلة اللي تحت بتستخدم الـ graph ده من الـ slides، والـ vertices بتاعته من 1 لـ 4:

```mermaid
flowchart LR
    v1((1)) --- v2((2))
    v2 --- v3((3))
    v2 --- v4((4))
    v3 --- v4
```

### الـ Adjacency lists

الـ slides بتوصف الـ adjacency lists كأربع مكونات:

1. array فيها الـ vertices بتوع الـ graph.
2. array فيها الـ edges بتوع الـ graph.
3. لكل edge فيه pointer لكل واحد من الـ endpoints الاتنين بتوعه.
4. لكل vertex فيه pointer لكل edge من الـ edges الـ **incident** عليه (يعني الـ edges اللي هو endpoint ليها).

في الواقع، وفي كل الكود اللي تحت، بنخزن الجزء اللي الـ algorithms بتستخدمه أكتر حاجة: لكل vertex، الـ list اللي فيها الـ neighbors بتوعه. في Python ده dictionary بيربط كل vertex بـ list (ده الكود بتاعنا):

```python
graph = {
    1: [2],
    2: [1, 3, 4],
    3: [2, 4],
    4: [2, 3],
}

print(graph[2])          # [1, 3, 4]: the neighbors of vertex 2
print(len(graph[2]))     # 3
```

في الـ undirected graph، كل edge بين اتنين vertices مختلفين بيظهر **مرتين**، مرة في الـ list بتاعة كل endpoint: الـ edge اللي هو `{2, 3}` بيحط 3 في `graph[2]` و2 في `graph[3]`. وفي الـ directed graph، الـ edge اللي هو `(v, w)` بيظهر بس في الـ list بتاعة `v`، ودي الـ list بتاعة الـ edges **الطالعة** من `v`. (الـ self-loop عند `v` ليه endpoint واحد بس؛ والـ convention المعتاد، واللي ماشيين عليه هنا، إنه يتخزن مرة واحدة، في الـ list بتاعة `v`. يعني في الـ undirected graph، الـ edge اللي مش self-loop بيدي اتنين entries في الـ lists، والـ self-loop بيدي entry واحد. ومفيش ولا list في أمثلة المحاضرة دي فيها self-loop.)

**المساحة.** الـ dictionary فيه entry واحد لكل vertex (يعني `n` من الـ entries). وفي الـ undirected graph اللي من غير self-loops، الـ lists فيها `2m` من الـ items في المجموع (و`m` للـ directed). يعني الـ adjacency lists بتاخد مساحة **`Θ(m + n)`**: مساحة بتكبر بنسبة `m + n`، لحد constant factor، في الاتجاهين.

### الـ Hash tables

ليه منستخدمش list عادية الـ index بتاعها هو رقم الـ vertex؟ ده بيمشي لما الـ vertices تكون مترقمة من `0` لـ `n − 1`، بس الـ vertices الحقيقية غالبًا بتبقى أسامي (زي `'s'` أو `'Cairo'`) أو IDs كبيرة ومتفرقة (رقم user زي 48,213,557). لو دورت على الـ vertex الصح في list عادية من الـ pairs، كل واحد منهم شكله `(vertex, neighbors)`، هتاخد وقت `O(n)`، والـ array اللي الـ index بتاعها هو الـ ID هتحتاج مكان لكل ID ممكن. الـ **hash table** بيحل المشكلتين: بيلاقي أي item بالـ key بتاعه في وقت ثابت متوقع (expected constant time)، وبمساحة بتتناسب مع عدد الـ items.

الـ Python dictionary اللي فوق ده hash table، والـ slides بتقدم الـ data structure دي هنا عشان هي الطريقة اللي بتلاقي بيها الـ list بتاعة الـ vertex بسرعة. الـ hash table بيخزن set مش مترتبة من الـ items، لكل item منهم identifier مميز اسمه الـ **key** (زي رقم ID) وقيم مرتبطة بيه. وبيدعم تلات operations:

- `Insert(k)`: يضيف الـ key اللي هو `k`.
- `Lookup(k)`: يشوف الـ key اللي هو `k` موجود في الـ table ولا لأ.
- `Delete(k)`: يشيل الـ key اللي هو `k`.

مع hash function كويسة وtable بيكبر مع اللي جواه، كل operation بتاخد **وقت ثابت متوقع (in expectation)**، يعني في المتوسط، مش دايمًا. الـ `dict` والـ `set` في Python، والـ `HashMap` والـ `HashSet` في Java، والـ `unordered_map` في C++، كلهم hash tables.

**بيشتغل إزاي (الـ chaining).** الـ table عبارة عن array فيها `b` من الـ **buckets**، وهي `B₀, B₁, ..., B_(b−1)`. الـ **hash function** اللي اسمها `h` بتحول الـ key لرقم bucket، وكل bucket فيه linked list بالـ keys اللي وقعت فيه. الـ `Lookup` والـ `Delete` على الـ key اللي هو `k` بياخدوا وقت **خطي في طول الـ list بتاعة الـ bucket بتاع `k`**، عشان ممكن يحتاجوا يلفوا على الـ list دي. والـ `Insert` لازم يلف على الـ list هو كمان لو لازم يتأكد الأول إن `k` مش موجود؛ لو إنت عارف إن `k` جديد، تقدر تتخطى الـ check وتضيفه في أول الـ list (الـ head) في وقت ثابت.

لو عندك `k` من الـ keys متوزعين بالتساوي على `b` من الـ buckets، كل list فيها في المتوسط `k / b` من الـ keys. الـ hash function الكويسة بتوزع الـ keys بالتساوي، والـ hash tables الحقيقية بتزود buckets لما تتملي، فـ `k / b` بيفضل أقل من constant صغير. ومن هنا بييجي الـ `O(1)` المتوقع. ولو keys كتير وقعت في نفس الـ bucket، operation واحدة ممكن تاخد `O(k)`.

**مثال (من الـ slides).** table فيه 5 buckets و`h(x) = (13x + 2) mod 5`، بعد ما ضفنا `1, 2, 4, 7, 8`:

| `x` | `13x + 2` | `h(x)` |
|---|---|---|
| 1 | 15 | 0 |
| 2 | 28 | 3 |
| 4 | 54 | 4 |
| 7 | 93 | 3 |
| 8 | 106 | 1 |

| الـ Bucket | الـ List |
|---|---|
| `B₀` | 1 |
| `B₁` | 8 |
| `B₂` | فاضي (NIL) |
| `B₃` | `2 → 7` |
| `B₄` | 4 |

الـ keys 2 و7 **بيحصل بينهم collision** (الاتنين بيروحوا لـ 3)، فالـ `B₃` فيه list من اتنين keys. البحث عن 7 معناه إنك تحسب `h(7) = 3` وتلف على الـ list بتاعة `B₃`. الـ slides بترسم الـ list بترتيب الإدخال (2 وبعدين 7)؛ أما الـ table اللي بيضيف في الـ head فكان هيبقى فيه `7 → 2` بدلها.

> [!question]- اعمل trace: في نفس الـ table، الـ 12 هيروح أنهي bucket، وطول الـ list بتاعته هيبقى كام بعد كده؟
> `13 · 12 + 2 = 158`، و`158 mod 5 = 3`، فالـ 12 هيروح لـ `B₃`، والـ list بتاعته هتكبر لتلات keys: 2 و7 و12.

### الـ adjacency matrix

رقّم الـ vertices كده: `1, 2, ..., n`. الـ **adjacency matrix** بتاعة `G` هي grid مقاسها `n × n` من أصفار ووحايد (يعني two-dimensional array):

`A[i][j] = 1` لو الـ edge اللي هو `(i, j)` موجود في `E`، و`0` غير كده.

للـ graph اللي فيه 4 vertices اللي فوق:

| | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| **1** | 0 | 1 | 0 | 0 |
| **2** | 1 | 0 | 1 | 1 |
| **3** | 0 | 1 | 0 | 1 |
| **4** | 0 | 1 | 1 | 0 |

**الـ undirected graphs بتدي matrix متماثلة (symmetric)**، يعني `A[i][j] = A[j][i]`، عشان الـ edge اللي هو `{i, j}` هو نفسه `{j, i}`. الـ slides بعد كده بتعمل تلات variants على graph تاني فيه 4 vertices، والـ edges بتاعته هي `{1, 3}` و`{2, 3}` و`{2, 4}` و`{3, 4}`:

| Undirected | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| **1** | 0 | 0 | 1 | 0 |
| **2** | 0 | 0 | 1 | 1 |
| **3** | 1 | 1 | 0 | 1 |
| **4** | 0 | 1 | 1 | 0 |

**الـ self-loop** عند الـ vertex رقم `i` بيحط 1 على الـ diagonal، عند `A[i][i]`. ولو ضفت self-loop عند vertex 1، هيتغير بس الـ entry اللي فوق على الشمال:

| فيها self-loop عند 1 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| **1** | **1** | 0 | 1 | 0 |
| **2** | 0 | 0 | 1 | 1 |
| **3** | 1 | 1 | 0 | 1 |
| **4** | 0 | 1 | 1 | 0 |

**في الـ directed graph،** الـ row هو الـ **source** (الـ tail) والـ column هو الـ **destination** (الـ head). النسخة الـ directed في الـ slides فيها الـ edges دي: `1 → 3` و`2 → 4` و`3 → 2` و`3 → 4` و`4 → 3`:

| Directed (الـ row هو الـ source) | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| **1** | 0 | 0 | 1 | 0 |
| **2** | 0 | 0 | 0 | 1 |
| **3** | 0 | 1 | 0 | 1 |
| **4** | 0 | 0 | 1 | 0 |

الـ edge اللي هو `1 → 3` بيدي `A[1][3] = 1`، بس `A[3][1] = 0` عشان مفيش edge راجع، فالـ matrix مبقتش متماثلة.

**المساحة.** الـ matrix دايمًا فيها `n²` من الـ entries، مهما كان عدد الـ edges قليل: مساحة **`Θ(n²)`**.

### تحويل الـ matrix لـ adjacency lists

عشان تحول matrix لـ adjacency lists، لف عليها row ورا row. للـ vertex اللي هو `u`، بتاع الـ row الحالي، ضيف للـ list بتاعته كل `w` الـ entry بتاعه `A[u][w]` قيمته 1 (ده الكود بتاعنا، والـ vertices مترقمة من 0 زي ما Python بيعمل):

```python
def matrix_to_list(A):
    n = len(A)
    adj = [[] for _ in range(n)]
    for u in range(n):              # n rows
        for w in range(n):          # n entries per row
            if A[u][w] == 1:
                adj[u].append(w)
    return adj

A = [[0, 1, 0, 0],
     [1, 0, 1, 1],
     [0, 1, 0, 1],
     [0, 1, 1, 0]]
print(matrix_to_list(A))   # [[1], [0, 2, 3], [1, 3], [1, 2]]
```

كل row بياخد وقت `O(n)` وفيه `n` من الـ rows، فالتحويل بياخد `O(n²)`. ومش هتقدر تعمل أحسن من كده بشكل عام: لازم تقرا كل الـ entries، وعددهم `n²`، عشان تعرف الوحايد فين.

### أنهي أحسن؟

إجابة الـ slides: **"it depends"**، يعني حسب حاجتين.

| | الـ Adjacency lists | الـ Adjacency matrix |
|---|---|---|
| المساحة | `Θ(m + n)` | `Θ(n²)` |
| هل `(v, w)` ده edge؟ | لف على الـ list بتاعة `v`: لحد `deg(v)` خطوة | lookup واحد هو `A[v][w]`، وده `O(1)` |
| هات كل الـ neighbors بتوع `v` | `deg(v)` خطوة | لف على row كامل: `n` خطوة |
| مناسبة لإيه | الـ graphs الـ sparse؛ واستكشاف الـ graph (BFS وDFS) | الـ graphs الـ dense؛ والـ edge checks السريعة |

هنا `deg(v)` هو طول الـ list بتاعة `v`: في الـ undirected graph اللي من غير self-loops، ده الـ **degree** بتاع `v` (عدد الـ edges اللي عند `v`)؛ وفي الـ directed graph، ده الـ **out-degree** بتاع `v` (عدد الـ edges الطالعة من `v`). وعلى الـ convention اللي فوق، الـ self-loop بيزود entry واحد في الـ list بتاعة `v`.

1. **الـ Density.** الـ matrix كفاءتها كويسة مع الـ dense graph، اللي معظم الـ entries فيه 1 أصلًا، لكن بتضيّع مساحة على الفاضي مع الـ sparse graph، اللي تقريبًا كل الـ entries فيه 0.
2. **الـ Operations.** استكشاف الـ graph معناه إنك تسأل كل شوية "مين الـ neighbors بتوع `v`؟"، والـ adjacency lists بتجاوب على ده على طول. وعشان كده الـ search algorithms اللي تحت بتفترض adjacency lists.

الـ Web هو الحالة المتطرفة. فيه على الأقل 10 مليار صفحة (يعني `10¹⁰` من الـ vertices)، فالـ adjacency matrix بتاعته هيبقى فيها حوالي `(10¹⁰)² = 10²⁰` من الـ entries (100 quintillion)، وده كتير جدًا إنك تخزنه أو تعالجه. أما الـ adjacency lists بتاعته فمحتاجة مساحة بتتناسب مع عدد الصفحات زائد الـ links بس.

> [!note] "Dense" مش معناها "أكتر من `n²`"
> فيه slide بتقول إن الـ graphs اللي فيها "`O(n²)` أو أكتر" هي dense. بس الـ undirected graph اللي من غير parallel edges ولا self-loops عمره ما يقدر يبقى فيه أكتر من `n(n − 1)/2` من الـ edges، فاقراها على إنها "graphs عدد الـ edges فيها قريب من `n²`"، زي ما تعريف الـ sparse والـ dense في القسم 3 بيقول.

---

## 5. مشكلة الـ graph search

### ليه نعمل search في graph؟

- **التأكد من الـ connectivity.** في شبكة طرق أو شبكة كمبيوتر، أبسط sanity check إنك تقدر تروح من أي حتة لأي حتة تانية.
- **درجات الانفصال (degrees of separation).** في شبكة الأفلام، الـ vertices هم الممثلين، وفيه undirected edge بيوصل بين أي اتنين ممثلين ظهروا في نفس الفيلم. الـ **Bacon number** بتاع ممثل هو أقل عدد خطوات محتاجها عشان توصل للممثل Kevin Bacon. وBacon نفسه الـ Bacon number بتاعه 0، وأي حد ظهر معاه في فيلم ليه 1، وأي حد ظهر مع حد عنده 1 (بس مش مع Bacon) ليه 2، وهكذا. والفكرة دي مأخوذة من الـ **Erdős number** الأقدم، وهو درجات الانفصال عن عالم الرياضيات Paul Erdős في الـ co-authorship graph (الـ vertices هم الباحثين، واتنين بيتوصلوا لو كتبوا paper مع بعض).

### المشكلة

- **الـ Input:** graph اسمه `G = (V, E)`، undirected أو directed، وvertex بداية اسمه `s ∈ V`.
- **الهدف:** إنك تلاقي الـ vertices اللي في `G` واللي ممكن **توصلها (reachable)** من `s`، يعني فيه path من `s` ليهم.

الـ search المفروض يلاقي كل vertex ممكن توصله **من غير ما يستكشف أي حاجة مرتين**.

الـ slides بتوري الفرق اللي الاتجاه بيعمله على نفس الأربع vertices. لو undirected، والـ edges هي `{s, u}` و`{s, v}` و`{u, v}` و`{u, w}` و`{v, w}`، يبقى كل vertex ممكن توصله من `s`، يعني `{s, u, v, w}`.

```mermaid
flowchart LR
    s((s)) --- u((u))
    s --- v((v))
    u --- v
    u --- w((w))
    v --- w
```

ولو الـ edges directed زي اللي تحت بدل كده، اللي ممكن توصله هو `{s, u, v}` بس. الـ `w` ليه edges رايحة لـ `u` و`v`، بس مفيش ولا edge داخل **على** `w`، فمش هتقدر توصله من `s`.

```mermaid
flowchart LR
    s((s)) --> u((u))
    s --> v((v))
    u --> v
    w((w)) --> u
    w --> v
```

### الـ Generic search

الـ slides بتبدأ بـ search سايب اختيار واحد مفتوح:

```text
GenericSearch(G, s)
    mark s as explored, all other vertices as unexplored
    while there is an edge (v, w) ∈ E with v explored and w unexplored:
        choose some such edge (v, w)
        mark w as explored
```

في الـ directed graph، الـ edge لازم يكون رايح **من** الـ `v` اللي بقى explored **ناحية** الـ `w` اللي لسه unexplored: مش هتقدر تمشي على edge غير في اتجاهه هو.

**الـ Postcondition:** لما يقف، أي vertex بيبقى ممكن توصله من `s` **لو وبس لو** (if and only if) كان متعلم عليه explored. الـ **frontier** هو الحد الفاصل بين الجزء اللي بقى explored والجزء اللي لسه unexplored من الـ graph، والـ loop بتدور على edge تقدر تمشي عليه من ناحية الـ explored لناحية الـ unexplored. كل iteration بتنقل vertex واحد عبر الـ frontier، والـ search بيخلص لما مايبقاش فيه edge طالع من الجزء اللي بقى explored. في المثال الـ directed اللي فوق، الـ search بيخلص والـ vertices اللي بقوا explored هما `{s, u, v}`، مع إن الـ edges اللي هما `w → u` و`w → v` لامسين الجزء اللي بقى explored: بس هما في الاتجاه الغلط.

**مثال (من الـ slides).** خد الـ undirected graph اللي فيه الـ edges دي: `{s, u}` و`{s, v}` و`{u, v}` و`{u, w}` و`{v, w}`:

| الـ Iteration | الـ edges اللي تنفع | اخترنا | اتعلم عليه |
|---|---|---|---|
| البداية | | | `s` |
| 1 | `(s, u)` و`(s, v)` | `(s, u)` | `u` |
| 2 | `(s, v)` و`(u, v)` و`(u, w)` | `(u, w)` | `w` |
| 3 | `(s, v)` و`(u, v)` و`(w, v)` | أي واحد فيهم | `v` |

بعد كده مفيش edge طالع من vertex بقى explored لـ vertex لسه unexplored، فالـ search بيقف والأربع vertices كلهم بقوا explored. (في الـ iteration رقم 2، الـ slide بتذكر بس `(s, v)` و`(u, w)` كاختيارات، بس الرسمة فيها كمان الـ edge اللي هو `{u, v}`، فـ `(u, v)` بينفع هو كمان.)

الـ generic algorithm **مش محدد كفاية (underspecified)**: ممكن أكتر من edge ينفعوا في نفس الـ iteration، وهو مش بيقول تختار أنهي واحد. **الـ breadth-first search والـ depth-first search هما قاعدتين محددتين للاختيار ده.**

---

## 6. الـ Breadth-first search (BFS)

### الاستكشاف على layers

الـ BFS بيستكشف الـ graph على **layers**:

- **الـ Layer رقم 0** فيها vertex البداية `s` ومفيش حاجة غيره.
- **الـ Layer رقم 1** فيها الـ vertices اللي على بعد خطوة واحدة من `s`: يعني الـ neighbors بتوعه.
- **الـ Layer رقم `i`** فيها الـ vertices اللي الـ BFS بيوصلها من الـ layer رقم `i − 1` ومش موجودة في layer قبلها.

الـ BFS بيستكشف الـ layer رقم `i` **كلها** على طول بعد ما يخلص الـ layer رقم `i − 1`، زي الموجات اللي بتتفرع من `s`. والـ vertices اللي مش ممكن توصلها من `s` مش تبع أي layer.

ده المثال اللي الـ slides ماشية بيه طول المحاضرة. الـ edges هي `{s, a}` و`{s, b}` و`{a, c}` و`{b, c}` و`{b, d}` و`{c, d}` و`{c, e}` و`{d, e}`:

```mermaid
flowchart LR
    subgraph L0["layer 0"]
        s((s))
    end
    subgraph L1["layer 1"]
        a((a))
        b((b))
    end
    subgraph L2["layer 2"]
        c((c))
        d((d))
    end
    subgraph L3["layer 3"]
        e((e))
    end
    s --- a
    s --- b
    a --- c
    b --- c
    b --- d
    c --- d
    c --- e
    d --- e
```

**ممكن يبقى فيه كام layer؟** خد undirected graph متوصل (connected) فيه `n ≥ 2` من الـ vertices. هيبقى فيه على الأقل **2** من الـ layers: لو `s` متوصل بكل vertex تاني، كله هيبقى في الـ layer رقم 1. وعلى الأكتر **`n`** من الـ layers: في الـ path اللي شكله `s − v₂ − v₃ − ... − vₙ`، كل vertex بيبقى في layer أبعد بواحد من اللي قبله.

إجابة الـ slides، "2 و`n`"، بتفترض إن الـ graph connected. لو `s` ملوش edges خالص، هيبقى فيه الـ layer رقم 0 بس.

### الـ algorithm

الـ BFS محتاج **queue**، ودي list من نوع first-in first-out. بتضيف الـ vertices في **الآخر** (وده **enqueue**) وبتشيلها من **الـ front** (وده **dequeue**)، فالـ vertices بتطلع بنفس الترتيب اللي دخلت بيه، وده بالظبط layer ورا layer.

```text
BFS(G, s)        // G in adjacency-list representation
    mark s as explored, all other vertices as unexplored
    Q := a queue, initialized with s
    while Q is not empty:
        remove the vertex from the front of Q, call it v
        for each edge (v, w) in v's adjacency list:
            if w is unexplored:
                mark w as explored
                add w to the end of Q
```

**الـ Postcondition:** أي vertex بيبقى ممكن توصله من `s` لو وبس لو كان متعلم عليه explored.

بالـ Python (ده الكود بتاعنا)، الـ `collections.deque` هي الـ queue، عشان الشيل من أول list عادية بـ `pop(0)` بيزق كل الـ elements الباقية وبيكلف `O(n)`:

```python
from collections import deque

def bfs(graph, s):
    explored = {s}
    order = [s]                     # the order in which vertices are explored
    Q = deque([s])
    while Q:
        v = Q.popleft()             # remove from the front
        for w in graph[v]:
            if w not in explored:
                explored.add(w)
                order.append(w)
                Q.append(w)         # add to the end
    return order

graph = {
    's': ['a', 'b'],
    'a': ['s', 'c'],
    'b': ['s', 'c', 'd'],
    'c': ['a', 'b', 'd', 'e'],
    'd': ['b', 'c', 'e'],
    'e': ['c', 'd'],
}
print(bfs(graph, 's'))   # ['s', 'a', 'b', 'c', 'd', 'e']
```

الـ `explored` هنا عبارة عن `set` في Python، والـ set دي نوع من الـ hash tables (القسم 4)، فالـ check بتاع `w not in explored` بياخد وقت `O(1)` متوقع.

الـ vertex بيتعلم عليه **لما يدخل الـ queue**، مش لما يطلع منها. كده مفيش vertex هيدخل مرتين: أول ما يبقى في الـ queue، العلامة بتاعته بتمنع أي neighbor تاني إنه يضيفه تاني.

### الـ Trace

الـ BFS من `s` على الـ graph بتاع المثال، وبناخد الـ neighbors بتوع كل vertex بالترتيب اللي في `graph` فوق (الـ figures اللي في الـ slides بتوري نفس الخطوات):

| الـ Iteration | شيلنا `v` | الـ edges اللي اتفحصت | اتكتشف جديد | الـ queue بعدها (الـ front الأول) |
|---|---|---|---|---|
| البداية | | | `s` | `s` |
| 1 | `s` | `(s, a)` و`(s, b)` | `a` و`b` | `a, b` |
| 2 | `a` | `(a, s)` اتخطيناه، و`(a, c)` | `c` | `b, c` |
| 3 | `b` | `(b, s)` اتخطيناه، و`(b, c)` اتخطيناه، و`(b, d)` | `d` | `c, d` |
| 4 | `c` | `(c, a)` اتخطيناه، و`(c, b)` اتخطيناه، و`(c, d)` اتخطيناه، و`(c, e)` | `e` | `d, e` |
| 5 | `d` | كل الـ neighbors بقوا explored | | `e` |
| 6 | `e` | كل الـ neighbors بقوا explored | | فاضية: وقف |

بنستكشف الـ vertices بالترتيب ده: `s, a, b, c, d, e`، يعني layer 0، وبعدين layer 1، وبعدين layer 2، وبعدين layer 3.

> [!tip] الـ queue فيها اتنين layers بالكتير
> في أي لحظة، الـ queue بيبقى فيها شوية vertices من الـ layer رقم `i` في الأول، ووراهم الـ vertices بتوع الـ layer رقم `i + 1` اللي هما اكتشفوها. وعشان الـ front دايمًا هو أقدم vertex، الـ BFS مش هيقدر يبدأ الـ layer رقم `i + 1` غير لما الـ layer رقم `i` كلها تطلع. وعشان كده الـ queue بتديك layers.

### الـ Running time: `O(m + n)`

الـ BFS بيشتغل في **وقت خطي**، `O(m + n)`، على افتراض إن الـ graph متخزن كـ adjacency lists، وإن الـ check على علامة الـ vertex أو تعليمها بياخد `O(1)` (وده صح لو عندك array من الـ flags، ومتوقع لو hash set زي الـ `set` بتاعة Python):

- **الـ Vertices:** الـ vertex مش بيدخل الـ queue غير لما يتعلم عليه، وهو بيتعلم عليه مرة واحدة، فبالكتير فيه `n` مرة شيل. وإنك تعلّم على كل حاجة إنها unexplored في الأول بياخد `O(n)` كمان.
- **الـ Edges:** الـ adjacency list بتاعة كل vertex بنلف عليها مرة واحدة، لما الـ vertex ده يطلع. والـ lists فيها بالكتير `2m` من الـ items في المجموع للـ undirected graph (و`m` للـ directed)، فكل اللفات مع بعض بتاخد `O(m)`.

لو جمعتهم هيطلع `O(m + n)`. الـ algorithm بيبقى **linear time** لما يشتغل في `O(N)` على input حجمه `N`، والـ graph اللي في شكل adjacency lists حجمه `N = Θ(m + n)`، فـ `O(m + n)` خطي في الـ input. والـ search من `s` بيلف بس على الـ lists بتاعة الـ vertices اللي بيوصلها، فالـ main loop بتكلف `O(m_s + n_s)`، و`n_s` هو عدد الـ vertices اللي ممكن توصلها، و`m_s` هو عدد الـ edges اللي بينهم؛ والـ vertices اللي الـ BFS عمره ما بيوصلها مش بتكلف حاجة غير التعليم اللي في الأول (`O(n)`)، و`O(m + n)` بتغطي كل ده.

مع **adjacency matrix**، إنك تلاقي الـ neighbors بتوع `v` معناه إنك تلف على row كامل فيه `n` من الـ entries، فالـ BFS بياخد `Θ(n²)` في أسوأ حالة. وعلى graph متوصل، بيلف على الـ rows كلها، وعددها `n`، مهما كان عدد الـ edges، فحتى الـ sparse graph المتوصل بيكلف `Θ(n²)`.

### الـ BFS tree

*إضافة: الـ slides مش بتسميها، بس الـ practice sheet بيسأل عنها.* كل vertex غير `s` بيتكتشف عن طريق edge واحد بالظبط، وهو الـ edge اللي اسمه `(v, w)` اللي كان بيتفحص لما `w` اتعلم عليه. سمّي `v` الـ **parent** بتاع `w`. الـ discovery edges دي بتكوّن الـ **BFS tree**: فيها كل vertex ممكن توصله، والـ edges بتاعتها دايمًا بتروح من layer للي بعدها.

في الـ trace اللي فوق، الـ BFS tree فيها الـ edges دي: `(s, a)` و`(s, b)` و`(a, c)` و`(b, d)` و`(c, e)`. أما الـ edges اللي هي `(b, c)` و`(c, d)` و`(d, e)` فمش في الـ tree: لما اتفحصوا، الـ endpoint التاني كان بقى explored خلاص.

الـ BFS tree **مش unique**: بتعتمد على ترتيب الـ adjacency lists. هنا `c` اتكتشف من `a` عشان `a` جه قبل `b` في الـ list بتاعة `s`؛ ولو `b` كان جه الأول، كان `c` هيتكتشف من `b`، وكانت الـ tree هيبقى فيها `(b, c)` بدل `(a, c)`. ترتيب الاستكشاف بيتغير هو كمان (`s, b, a, ...`)، بس الـ layers دايمًا هي هي.

```python
graph = {1: [2, 4], 2: [1, 3], 3: [2, 4], 4: [1, 3]}   # a cycle 1-2-3-4-1
bfs(graph, 1)
```

> [!question]- اعمل trace: مين الـ parent بتاع vertex 3 في الـ BFS tree، وإيه اللي بيتغير لو الـ list بتاعة vertex 1 بقت `[4, 2]` بدلها؟
> لما `graph[1] = [2, 4]`، الـ queue بتبقى `2, 4`، فـ 2 بيطلع الأول وبيكتشف 3: يبقى الـ parent بتاع 3 هو 2. ومع `[4, 2]`، الـ 4 بيطلع الأول وبيكتشف 3، فالـ parent بيبقى 4. نفس الـ layers (`{1}` و`{2, 4}` و`{3}`)، بس trees مختلفة.

---

## 7. الـ Shortest paths بالـ BFS

الـ **length** بتاع الـ path هنا هو عدد الـ edges اللي فيه. والـ `dist(s, v)` هو طول **shortest path** من `s` لـ `v`: أقل عدد edges محتاجه عشان توصل من `s` لـ `v`. والـ Bacon number هو بالظبط `dist(Kevin Bacon, actor)` في شبكة الأفلام.

الـ BFS بيحسب المسافات دي تقريبًا ببلاش. رقم الـ layer اللي فيها `v` هو `dist(s, v)`: الـ layer رقم 1 فيها كل حاجة على بعد edge واحد، والـ layer رقم 2 فيها كل حاجة على بعد اتنين edges (ومش أقرب)، وهكذا. الـ **Augmented-BFS** بيسجل ده: بيحتفظ بـ label اسمه `l(v)` لكل vertex، بيبدأ بـ `l(s) = 0` و`l(v) = +∞` للباقيين، وبيخلي `l(w) = l(v) + 1` لما `v` يكتشف `w`. الـ slides بتوصفه بالكلام؛ والـ pseudocode ده بتاعنا (السطرين الجداد هما اللي فيهم `l`):

```text
Augmented-BFS(G, s)
    mark s as explored, all other vertices as unexplored
    l(s) := 0;  l(v) := +∞ for every v ≠ s
    Q := a queue, initialized with s
    while Q is not empty:
        remove the vertex from the front of Q, call it v
        for each edge (v, w) in v's adjacency list:
            if w is unexplored:
                mark w as explored
                l(w) := l(v) + 1
                add w to the end of Q
```

بالـ Python (ده الكود بتاعنا):

```python
from collections import deque
import math

def bfs_distances(graph, s):
    dist = {v: math.inf for v in graph}    # +∞ means "not reached yet"
    dist[s] = 0
    Q = deque([s])
    while Q:
        v = Q.popleft()
        for w in graph[v]:
            if dist[w] == math.inf:        # unexplored
                dist[w] = dist[v] + 1
                Q.append(w)
    return dist

graph = {
    's': ['a', 'b'],
    'a': ['s', 'c'],
    'b': ['s', 'c', 'd'],
    'c': ['a', 'b', 'd', 'e'],
    'd': ['b', 'c', 'e'],
    'e': ['c', 'd'],
}
print(bfs_distances(graph, 's'))
# {'s': 0, 'a': 1, 'b': 1, 'c': 2, 'd': 2, 'e': 3}
```

هنا `dist[w] == math.inf` بيلعب دور "`w` لسه unexplored"، فمش محتاج set منفصلة زي `explored`.

**الـ Trace (من الـ slides).** على المثال اللي ماشيين بيه:

| الـ Iteration | شيلنا `v` | الـ labels اللي اتحطت | الـ queue بعدها |
|---|---|---|---|
| البداية | | `l(s) = 0`، والباقي `+∞` | `s` |
| 1 | `s` | `l(a) = l(b) = 0 + 1 = 1` | `a, b` |
| 2 | `a` | `l(c) = l(a) + 1 = 2` | `b, c` |
| 3 | `b` | `l(d) = l(b) + 1 = 2` | `c, d` |
| 4 | `c` | `l(e) = l(c) + 1 = 3` | `d, e` |
| 5 و6 | `d`، وبعده `e` | ولا حاجة | فاضية |

في الآخر، كل `l(v)` بيساوي `dist(s, v)`، واللي هو برضه رقم الـ layer اللي فيها `v`.

**الصحة والـ running time.** الـ slides بتقول النتيجة دي لأي graph، undirected أو directed، اسمه `G = (V, E)` ومتخزن كـ adjacency lists، ولأي vertex بداية `s`:

1. في آخر الـ Augmented-BFS، `l(v) = dist(s, v)` لكل `v ∈ V`، أو `+∞` لو مفيش path من `s` لـ `v`.
2. الـ Augmented-BFS بيشتغل في وقت `O(m + n)`: هو BFS زائد assignment واحد بوقت ثابت لكل vertex بيتكتشف.

ليه (1) صح، في خطوتين:

- **الـ label عمره ما بيبقى أصغر من اللازم.** كل label قيمته finite بيسجل path حقيقي: `l(w) = l(v) + 1` بيتحط وإحنا ماشيين على الـ edge اللي هو `(v, w)`، فلو مشيت ورا الـ parents راجع من `w` هتلاقي path من `s` عدد الـ edges فيه `l(w)` بالظبط. والـ shortest path مش ممكن يبقى أطول من الـ path ده، يعني `dist(s, w) ≤ l(w)`.
- **الـ label عمره ما بيبقى أكبر من اللازم.** الـ queue بتطلّع الـ vertices بترتيب الـ labels بتاعتها (كل اللي بـ 0، وبعدين كل اللي بـ 1، ...). خد shortest path شكله `s = v₀, v₁, ..., v_k = w` وامشي عليه: لو `l(v_(i−1)) ≤ i − 1`، يبقى لما `v_(i−1)` يطلع من الـ queue هيفحص `v_i`، واللي يا إما عنده label خلاص (اتحط قبل كده، فهو بالكتير `i`) يا إما هياخد `l(v_i) = l(v_(i−1)) + 1 ≤ i`. ولو بدأت من `l(s) = 0`، ده بيديك `l(w) ≤ k = dist(s, w)`.

لو حطيتهم مع بعض، `l(w) = dist(s, w)`. والـ vertices اللي مش ممكن توصلها عمرها ما بتتكتشف وبتفضل `+∞`.

ولما الـ slides تطبع `+∝` أو `+1` كـ label، قصدها `+∞`.

> [!warning] مسافات الـ BFS بتعد edges، مش weights
> الـ BFS بيلاقي الـ path اللي فيه **أقل عدد edges**. لو كل edge ليه نفس الطول الموجب، ده كمان هيبقى أقصر path في الطول الكلي. لو الـ edges أطوالها مختلفة (كيلومترات على خريطة طرق)، الـ path اللي فيه أقل edges ممكن يبقى أو ميبقاش الأقصر: طريقين كل واحد فيهم 1 كم أحسن من طريق واحد طوله 5 كم، والـ BFS هيختار الطريق الواحد. الـ Dijkstra's algorithm، موضوع [[Lecture 5 - Dijkstra]]، بيتعامل مع أطوال الـ edges اللي مش سالبة.

---

## 8. الـ Depth-first search (DFS)

### ليه search تاني؟

الـ BFS أصلًا بيلاقي كل vertex ممكن توصله في وقت خطي، وبيحسب مسافات الـ shortest paths في السكة. الـ **depth-first search** هو search تاني بوقت خطي، وليه تطبيقاته اللي الـ BFS مش بيغطيها. الـ slides بتذكر اتنين منهم هييجوا بعدين: الـ **topological ordering** لأي directed acyclic graph (يعني directed graph مفيهوش cycle؛ والـ ordering ده بيرتب الـ vertices بتاعته بحيث كل edge يشاور لقدام، زي ترتيب مهام بيحترم كل قيود "قبل")، والـ **connected components** بتوع الـ directed graph.

### الفكرة: انزل لتحت، وبعدين ارجع (backtrack)

الـ BFS حذر: بيخلص layer كاملة قبل ما يروح أبعد. الـ DFS هو القريب الأجرأ بتاعه. **دايمًا بيستكشف من آخر vertex اتكتشف**، ومش بيرجع (**backtrack**) غير لما ميبقاش عنده مكان جديد يروحه، زي ما بتستكشف متاهة: امشي في ممر لآخره، وارجع خطوة بس لما توصل لطريق مسدود. وزي الـ BFS، الـ DFS بيعلّم على الـ vertex إنه explored أول مرة يكتشفه.

الـ slides بتمشي الـ DFS على المثال اللي ماشيين بيه، وبتختار الـ neighbors وهي ماشية:

| الخطوة | واقف عند | اللي بيحصل |
|---|---|---|
| 1 | `s` | بيبدأ من `s` (#1)؛ بيفحص `(s, a)` الأول وبيكتشف `a` (#2) |
| 2 | `a` | على عكس الـ BFS، مش بيرجع عشان `b`: بيكمل من `a` وبيكتشف `c` (#3) |
| 3 | `c` | بيفحص الـ neighbors بتوع `c` بأي ترتيب؛ نقول إنه اكتشف `d` (#4) |
| 4 | `d` | بيكتشف `e` (#5) |
| 5 | `e` | الـ neighbors الاتنين بتوع `e` (يعني `c` و`d`) بقوا explored: طريق مسدود، فبيعمل backtrack لـ `d` |
| 6 | `d` | بيكتشف آخر vertex، وهو `b` (#6)، يمكن بعد ما يلاقي `c` بقى explored |
| 7 | `b` | كل الـ neighbors بتوع `b` بقوا explored: بيعمل backtrack لـ `d`، وبعدين `c`، وبعدين `a`، وبعدين `s` |
| 8 | `s` | الـ neighbor اللي فاضل له، وهو `b`، بقى explored خلاص: وقف |

ترتيب الاكتشاف هو `s, a, c, d, e, b`. ولو غيرت ترتيب الـ neighbors هتاخد ترتيب DFS مختلف وصحيح برضه، زي ما الكود اللي تحت بيوري.

### الـ DFS الـ iterative (بـ stack)

عشان تحول الـ BFS لـ DFS، اعمل تغييرين:

1. استخدم **stack**، ودي last-in first-out، بدل الـ queue اللي هي first-in first-out، عشان آخر vertex اتضاف هو اللي يطلع الأول.
2. **أجّل** الـ check بتاع "هل بقى explored؟" لحد **بعد** ما تشيل الـ vertex من الـ stack.

```text
DFS-Iterative(G, s)      // G in adjacency-list representation
    mark all vertices as unexplored
    S := a stack, initialized with s
    while S is not empty:
        remove ("pop") the vertex v from the top of S
        if v is unexplored:
            mark v as explored
            for each edge (v, w) in v's adjacency list:
                add ("push") w to the top of S
```

بسبب التغيير رقم 2، الـ vertex ممكن يبقى على الـ stack كذا مرة؛ أول نسخة بس اللي بتطلع هي اللي بتشتغل، والنسخ اللي بعدها بنعدّيها. (الـ slides بتقول "front of S"؛ وبالنسبة للـ stack، الـ front هو الـ top.)

بالـ Python (ده الكود بتاعنا)، الـ list هي الـ stack: `append` بيعمل push على الـ top و`pop()` بيشيل من الـ top، والاتنين `O(1)` (بالنسبة لـ `append`، في المتوسط على pushes كتير). الـ neighbors بيتعملهم push بترتيب **معكوس**، عشان أول neighbor في الـ list يبقى على الـ top ونستكشفه الأول، وده بيطابق النسخة الـ recursive اللي تحت:

```python
def dfs_iterative(graph, s):
    explored = set()
    order = []
    S = [s]
    while S:
        v = S.pop()                       # from the top
        if v not in explored:             # checked after popping
            explored.add(v)
            order.append(v)
            for w in reversed(graph[v]):
                S.append(w)               # push onto the top
    return order

graph = {
    's': ['a', 'b'],
    'a': ['s', 'c'],
    'b': ['s', 'c', 'd'],
    'c': ['a', 'b', 'd', 'e'],
    'd': ['b', 'c', 'e'],
    'e': ['c', 'd'],
}
print(dfs_iterative(graph, 's'))   # ['s', 'a', 'c', 'b', 'd', 'e']
```

**الـ Trace.** الـ stack مكتوبة من تحت لفوق، فأقصى vertex على اليمين هو الـ top. وأول أربع صفوف هما مثال "Stack for DFS" بتاع الـ slides:

| الخطوة | Pop | اللي بيحصل | الـ stack بعدها |
|---|---|---|---|
| البداية | | | `s` |
| 1 | `s` | علّم `s`، واعمل push لـ `b` وبعدين `a` | `b, a` |
| 2 | `a` | علّم `a`، واعمل push لـ `c` وبعدين `s` | `b, c, s` |
| 3 | `s` | بقى explored خلاص: اتخطاه | `b, c` |
| 4 | `c` | علّم `c`، واعمل push لـ `e` و`d` و`b` و`a` | `b, e, d, b, a` |
| 5 | `a` | اتخطاه | `b, e, d, b` |
| 6 | `b` | علّم `b`، واعمل push لـ `d` و`c` و`s` | `b, e, d, d, c, s` |
| 7 و8 | `s` و`c` | اتخطى الاتنين | `b, e, d, d` |
| 9 | `d` | علّم `d`، واعمل push لـ `e` و`c` و`b` | `b, e, d, e, c, b` |
| 10 و11 | `b` و`c` | اتخطى الاتنين | `b, e, d, e` |
| 12 | `e` | علّم `e`، واعمل push لـ `d` و`c` | `b, e, d, d, c` |
| من 13 لـ 17 | `c` و`d` و`d` و`e` و`b` | اتخطاهم كلهم | فاضية: وقف |

الترتيب هو `s, a, c, b, d, e`. وده مختلف عن مشي الـ slides (`s, a, c, d, e, b`) عشان الاتنين بياخدوا الـ neighbors بترتيب مختلف: هنا الـ list بتاعة `c` فيها `b` قبل `d`، أما مشي الـ slides فبيختار `d` من `c`، وبعدين `e` قبل `b` من `d`. والاتنين depth-first.

**ليه نأجل الـ check؟** افترض إنك نقلت الـ BFS زي ما هو وعلّمت على `w` إنه explored لما تعمله push (ومبتعملش push غير للـ neighbors اللي لسه unexplored). على المثال اللي ماشيين بيه، `b` بيتعلم عليه وإحنا بنعالج `s`، فـ `c` مش هيقدر يكتشفه بعد كده: الـ search بيعمل pop بالترتيب `s, a, c, d, e, b` وبيعتبر إن `b` اتلقى من `s`، مع إن الـ DFS الحقيقي بيوصل لـ `b` في العمق على path. وعلى بعض الـ graphs، ترتيب الزيارة نفسه بيبطل يبقى depth-first. خد الـ edges دي: `{s, a}` و`{s, b}` و`{a, c}` و`{c, b}` و`{a, x}`، والـ lists دي: `s: [a, b]` و`a: [s, c, x]` و`b: [s, c]` و`c: [a, b]` و`x: [a]`. التعليم وقت الـ push بيزور `s, a, c, x, b`. بس لما الـ DFS يبقى عند `c`، الـ neighbor بتاعه `b` لسه unexplored، فأي DFS لازم يروح لـ `b` بعدها: الترتيب الحقيقي هو `s, a, c, b, x`. وعشان كده الـ iterative DFS بتاع الـ slides، اللي بيعمل push لكل الـ neighbors مرة واحدة، بيعلّم على الـ vertex لما **يطلع (pop)**، وده السبب إن نفس الـ vertex ممكن يتعمله push أكتر من مرة. (نسخة الـ stack اللي بتعمل push لـ neighbor **واحد** لسه unexplored في كل مرة، يعني الـ "path stack" اللي بتترسم في بعض التمارين، ينفع تعلّم وقت الـ push، عشان هي مش بتعمل push غير للـ neighbor اللي هي على وشك تستكشفه.)

### الـ DFS الـ recursive

الـ DFS ليه كمان نسخة recursive قصيرة. الـ call stack بتاعة الـ recursion بتعمل شغل الـ stack الصريحة:

```text
DFS(G, s)        // all vertices unexplored before the outer call
    mark s as explored
    for each edge (s, v) in s's adjacency list:
        if v is unexplored:
            DFS(G, v)
```

بالـ Python (ده الكود بتاعنا):

```python
def dfs(graph, s, explored=None, order=None):
    if explored is None:                  # the outer call
        explored, order = set(), []
    explored.add(s)
    order.append(s)
    for v in graph[s]:
        if v not in explored:
            dfs(graph, v, explored, order)
    return order

graph = {
    's': ['a', 'b'],
    'a': ['s', 'c'],
    'b': ['s', 'c', 'd'],
    'c': ['a', 'b', 'd', 'e'],
    'd': ['b', 'c', 'e'],
    'e': ['c', 'd'],
}
print(dfs(graph, 's'))   # ['s', 'a', 'c', 'b', 'd', 'e']
```

في أي لحظة، الـ calls الشغالة (active) بتكوّن الـ **path** من `s` للـ vertex الحالي. والـ call بترجع (backtrack) أول ما كل الـ neighbors بتوع الـ vertex بتاعها يبقوا explored.

```python
graph = {'S': ['A', 'B', 'C'], 'A': ['D', 'S'], 'B': ['D', 'S'],
         'C': ['D', 'S'], 'D': ['A', 'B', 'C']}
dfs(graph, 'S')
```

> [!question]- اعمل trace: الـ `dfs` بتستكشف الـ vertices بأنهي ترتيب، وإيه الـ path بتاع الـ calls الشغالة لما `C` يتكتشف؟
> الترتيب `S, A, D, B, C`. من `S` بيروح لـ `A`، وبعدين لـ `D` (أول neighbor لسه unexplored عند `A`)، وبعدين لـ `B`. كل الـ neighbors بتوع `B` بقوا explored، فبيرجع (backtrack) لـ `D`، واللي أول neighbor لسه unexplored عنده هو `C`. ولما `C` يتكتشف، الـ calls الشغالة بتبقى `S → A → D → C`.

### الـ Running time: `O(m + n)`

الـ DFS خطي برضه، تحت نفس افتراضات الـ BFS: adjacency lists، والعلامات بنشيك عليها ونحطها في `O(1)` (متوقع لـ `set` بتاعة Python)، والـ pushes في `O(1)` (بالنسبة لـ `append` في Python، في المتوسط على pushes كتير). كل vertex بيتعلم عليه مرة واحدة، والـ adjacency list بتاعته بنلف عليها مرة واحدة، في اللحظة اللي بيتعلم عليه فيها، فاللفات بتكلف `O(m)` في المجموع والـ vertices بتكلف `O(n)`. وفي النسخة الـ iterative، كل لفة بتعمل push لكل neighbor، فالـ stack بتستقبل بالكتير `2m + 1` من الـ pushes للـ undirected graph اللي من غير self-loops (و`m + 1` للـ directed graph)، وكل واحد منهم بيتعمله pop مرة واحدة: برضه `O(m + n)`. وزي الـ BFS، اللفات بتبقى بس على الـ lists بتاعة الـ vertices اللي اتوصل لها.

> [!danger] الـ recursion العميق بيوقّع البرنامج في Python
> الـ Python بيوقف الـ recursion بعد حوالي 1000 من الـ calls المتداخلة. على path graph فيه 5000 من الـ vertices، الـ `dfs` الـ recursive بترمي `RecursionError: maximum recursion depth exceeded`، عشان كل خطوة على الـ path بتبقى call متداخلة زيادة. استخدم `dfs_iterative` للـ graphs الكبيرة.

---

## 9. الـ BFS مقابل الـ DFS

| | BFS | DFS |
|---|---|---|
| الـ Data structure | الـ queue (اللي هي first-in first-out) | الـ stack (اللي هي last-in first-out)، أو الـ recursion |
| الـ vertex بيتعلم عليه إمتى | لما يدخل الـ queue | لما يطلع بالـ pop (في الـ iterative اللي بيعمل push لكل الـ neighbors) أو لما الـ call بتاعته تبدأ (في الـ recursive) |
| ترتيب الاستكشاف | layer ورا layer، والأقرب الأول | لأعمق نقطة ممكنة، وبعدين backtrack |
| مسافات الـ shortest path (أقل عدد edges) | آه، بالـ Augmented-BFS | لأ |
| الـ Running time (مع adjacency lists) | `O(m + n)` | `O(m + n)` |
| التطبيقات اللي في الـ slides | الـ connectivity، والـ shortest paths، والألغاز (الـ Rubik's cube) | الـ topological ordering، والـ components بتوع الـ directed graphs |

الاتنين بيحلوا مشكلة الـ graph search: في الآخر، الـ vertex بيبقى explored لو وبس لو ممكن توصله من `s`. والفرق الوحيد بينهم هو **أنهي** frontier edge بيمشوا عليه بعد كده.

---

## الـ Cheat sheet

- **الـ Graph** اللي هو `G = (V, E)`: فيه vertices وedges؛ و`n = |V|`، و`m = |E|`. الـ undirected edge زي `{v, w}` (unordered)؛ والـ directed edge زي `(v, w)` بيروح من الـ tail، وهو `v`، للـ head، وهو `w`.
- **عدد الـ edges** (لو undirected، وconnected، ومن غير parallel edges ولا self-loops): `n − 1 ≤ m ≤ n(n − 1)/2`، فـ `m` هو `Ω(n)` و`O(n²)`. الـ sparse يعني `m` قريب من الخطي في `n`؛ والـ dense يعني قريب من التربيعي.
- **الـ Adjacency lists:** كل vertex مربوط بالـ neighbors بتوعه (`dict` في Python)؛ وكل undirected edge مش self-loop بيظهر مرتين (والـ self-loop مرة واحدة)؛ والمساحة `Θ(m + n)`. الأحسن للـ graphs الـ sparse وللـ search.
- **الـ Adjacency matrix:** فيها `A[i][j] = 1` لو `(i, j)` ده edge؛ ومتماثلة في الـ undirected graphs؛ والـ row هو الـ source والـ column هو الـ destination في الـ directed؛ والمساحة `Θ(n²)`؛ والـ edge check بياخد `O(1)`. ومن matrix لـ lists: لف على كل row، وده `O(n²)`.
- **الـ Hash table بالـ chaining:** الـ `Lookup` والـ `Delete` والـ check على التكرار بيكلفوا `O(1 + length of the bucket's list)`، يعني `O(1)` زائد طول الـ list بتاعة الـ bucket، وده `O(1)` متوقع لما الـ keys تتوزع بالتساوي والـ table يكبر عشان يخلي `k / b` صغير (`k` من الـ keys، و`b` من الـ buckets). وإضافة key معروف إنه جديد في الـ head بتاع الـ list بتاعته بتاخد `O(1)` (ولو حسبت الـ resizes يبقى `O(1)` بشكل expected amortized).
- **الـ Graph search:** إنك تلاقي كل vertex ممكن توصله من `s`، من غير ما تستكشف حاجة مرتين. الـ generic search بيمشي على أي edge من vertex بقى explored لـ vertex لسه unexplored (في اتجاهه هو)؛ والـ BFS والـ DFS بيحددوا الاختيار ده.
- **الـ BFS:** بيستخدم queue؛ وبيعلّم وقت الـ enqueue؛ وبيستكشف على layers؛ وبياخد `O(m + n)` مع الـ adjacency lists، و`Θ(n²)` في أسوأ حالة مع الـ matrix. الـ BFS tree (يعني الـ discovery edges) بتعتمد على ترتيب الـ adjacency lists؛ أما الـ layers فلأ.
- **الـ Augmented-BFS:** بيبدأ بـ `l(s) = 0` والباقي `+∞`، و`l(w) = l(v) + 1` وقت الاكتشاف؛ وفي الآخر `l(v) = dist(s, v)` (أقل عدد edges). وده مضمون يبقى أقصر weighted path بس لما كل الـ edges ليها نفس الطول الموجب؛ والـ Dijkstra بيتعامل مع الـ weights اللي مش سالبة.
- **الـ DFS الـ iterative:** بيستخدم stack؛ اعمل pop، وبعدين شيك وعلّم؛ واعمل push لكل الـ neighbors (معكوسين، عشان تزور أول neighbor الأول)؛ والـ vertex ممكن يتعمله push كذا مرة؛ والوقت `O(m + n)`.
- **الـ DFS الـ recursive:** علّم `s`، واعمل recursion على كل neighbor لسه unexplored؛ والـ calls الشغالة هي الـ path الحالي؛ وخلي بالك من الـ recursion limit بتاع Python (حوالي 1000).
- **الـ Layers** في connected graph فيه `n ≥ 2` من الـ vertices: على الأقل 2، وعلى الأكتر `n`.

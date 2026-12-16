---
tags: [cs512, python, minimum-spanning-tree, prim, kruskal, greedy, union-find]
course: "CS512"
lecture: 6
date: 2026-12-15
source: "Lecture 6 Minimum Spanning Tree.pdf"
source_hash: 2360cf7a7f8a
---
# المحاضرة 6: Minimum Spanning Tree

> [!summary] الفكرة في سطر واحد
> الـ **minimum spanning tree (MST)** بتوصّل كل الـ vertices (وعددهم `n`) في graph متوصل وundirected وweighted بـ `n − 1` من الـ edges بالظبط، وبـ **أقل total weight ممكن**. الـ **Prim's algorithm** بيكبّر tree واحدة من vertex بيبدأ منه، وكل مرة بيضيف أخف edge بيوصل لـ vertex جديد. والـ **Kruskal's algorithm** بيمشي على كل الـ edges من الأخف للأتقل، ومبيحتفظش بالـ edge غير لو طرفينه في **components مختلفة**. الاتنين greedy، والاتنين دايمًا بيلاقوا tree بأقل weight.

اللي قبلها: [[Lecture 5 - Dijkstra]] · اللي بعدها: [[Lecture 7 - Bellman-Ford]] · حل المسائل: [[Lecture 6 - Problem Solving]]

> [!info] المحتوى ده جاي منين
> الأقسام ماشية ورا الـ slides. المسائل التلاتة بتوع الـ Prim والمسألة بتاعة الـ Kruskal اللي في الـ practice sheet محلولين في [[Lecture 6 - Problem Solving]]، والمقارنة اللي في الـ sheet بين الـ algorithms متغطية في قسم 7. ضفنا implementations بالـ Python، وتحليل للـ running time، وإثبات إن الاختيارات الـ greedy صح، وهتلاقي التصحيحات متوضحة في مكانها.

---

## 1. الـ Minimum spanning trees

افترض إنك لازم توصّل مجموعة نقط (مدن، أو بيوت، أو تقاطعات) بطرق أو أسلاك أو مواسير، وكل وصلة ممكنة ليها تكلفة. انت عايز كل نقطة توصل لأي نقطة تانية، وعايز تدفع أقل حاجة ممكنة في المجموع. دي هي مسألة الـ minimum spanning tree.

مثّل النقط على إنها vertices في **undirected graph**، وكل وصلة ممكنة على إنها edge والـ **weight** بتاعه هو تكلفتها (نفس نوع الـ graph اللي في [[Lecture 4 - Graph Algorithms]]، ومعاه رقم على كل edge زي [[Lecture 5 - Dijkstra]]). وبعدين:

- الـ **spanning tree** بتاعة graph متوصل اسمه `G` هي مجموعة edges بتوصّل كل الـ vertices (وعددهم `n`) ومفيهاش **ولا cycle**. ودايمًا بيبقى فيها `n − 1` من الـ edges بالظبط: أقل من كده مش هيوصّل `n` من الـ vertices (المحاضرة 4)، وedge زيادة هيقفل cycle.
- الـ **weight** بتاعها هو مجموع الـ weights بتاعة الـ edges اللي فيها.
- الـ **minimum spanning tree** هي spanning tree الـ weight بتاعها أصغر واحد من بين كل الـ spanning trees بتاعة `G`.

ليه tree؟ لو شبكة متوصلة فيها cycle، تقدر تشيل أتقل edge في الـ cycle دي: كل vertex هيفضل متوصل (باقي الـ cycle لسه بيوصّل طرفين الـ edge ده)، ولو الـ weight بتاع الـ edge ده مش سالب، المجموع مش هيزيد. فلما ميبقاش فيه weight سالب، أرخص شبكة متوصلة عمرها ما بتحتاج cycle، وفيه واحدة من أرخص الشبكات بتبقى tree.

أرخص subgraph متوصل كان هيحتفظ بـ **كل** edge سالب، حتى لو كام edge منهم عاملين cycle. مسألة الـ MST بتقارن بين spanning **trees**. وقسم 6 بيوري ليه الـ Prim والـ Kruskal بيلاقوا أرخص tree حتى مع الـ weights السالبة.

المسألة ليها معنى بس في graph **متوصل وundirected وweighted**. الـ graph اللي مش متوصل ملوش spanning tree أصلًا، وفي الـ directed graph فكرة "يوصّل كل حاجة" بتعتمد على اتجاهات الـ edges، ودي مسألة تانية (وأصعب).

### الـ spanning trees لنفس النقط

الـ slides بتعرض مجموعة نقط واحدة واتنين spanning trees مختلفين جدًا ليها. تخيّل نقطة في النص ونقط كتير متوزعة حواليها على شكل دايرة. أي اتنين نقط ينفع يتوصلوا، والـ weight بتاع الوصلة هو طولها.

- **الـ path اللي حوالين الدايرة:** لف حوالين الدايرة ووصّل كل نقطة باللي بعدها، بس **سيب وصلة واحدة** (لو قفلت الدايرة كلها هتعمل cycle)، ووصّل النص بأقرب نقطة ليه على الدايرة. كل الوصلات قصيرة.
- **الـ star:** وصّل كل نقطة على الدايرة بالنص على طول. كده كل نقطة على الدايرة بتبعد وصلة واحدة بس عن النص، بس كل وصلة طولها نص قطر كامل.

الاتنين spanning trees (كل واحدة فيها `n − 1` من الـ edges ومفيهاش cycle)، بس الـ path اللي حوالين الدايرة طوله الكلي أصغر بكتير. لما نقط الدايرة تبقى قريبة من بعض مقارنةً بنص القطر، زي الصورة اللي في الـ slides، الـ minimum spanning tree بيبقى شكلها زي الـ path ده. ده شكل الترتيب ده بالذات، مش قاعدة: في مجموعات نقط تانية الـ MST ممكن يبقى شكلها مختلف خالص، والـ algorithm هو اللي بيقولك هي أنهي tree. الـ star هي اللي كنت هتعوزها لو الهدف "paths قصيرة من النص"، ودي مسألة الـ shortest path اللي في [[Lecture 5 - Dijkstra]]، مش المسألة دي.

> [!warning] الـ minimum spanning tree مش shortest-path tree
> الـ MST بتقلل الـ weight **الكلي** بتاع الشبكة. أما الـ Dijkstra فبيقلل المسافة من start vertex **واحد** لكل vertex تاني. خد تلات vertices فيهم `s–a` بـ 2، و`a–b` بـ 2، و`s–b` بـ 3. الـ Dijkstra من `s` بيحتفظ بـ `s–a` و`s–b` (الـ weight بـ 5)، عشان `b` أقرب بالـ edge المباشر. أما الـ MST فبتحتفظ بـ `s–a` و`a–b` (الـ weight بـ 4).

### أكتر من minimum spanning tree

الـ graph ممكن يبقى ليه كذا minimum spanning tree، وكلهم ليهم نفس الـ weight (الأقل). وفي أقصى حالة، لو كل الـ edges ليها نفس الـ weight (unweighted graph)، كل spanning tree فيها `n − 1` من الـ edges متساويين، فـ **كل** spanning tree بتبقى minimum. ساعتها تقدر تجيب واحدة بالـ BFS أو الـ DFS من المحاضرة 4: الـ edges اللي الـ search بيكتشف عن طريقها كل vertex لأول مرة بتعمل spanning tree.

### الـ Loops والـ parallel edges

قبل ما تشغّل الـ Prim's algorithm (أو الـ Kruskal's)، الـ slides بتقول **شيل كل الـ loops والـ parallel edges**:

- الـ **self-loop** (edge من vertex لنفسه) هو cycle من edge واحد، فعمره ما يبقى جوه spanning tree.
- من كذا **parallel edges** بين نفس الاتنين vertices، الـ tree بتستخدم واحد بس على الأكتر، ولو بدّلت نسخة أتقل بالأخف عمر الـ tree ما هتتقل، فالنسخ الأتقل ينفع تتشال.

بعد كده الـ graph بيبقى **simple**: edge واحد على الأكتر لكل اتنين vertices. وده مهم للـ running times اللي تحت، عشان الـ simple graph اللي فيه `n` من الـ vertices بيبقى فيه `n(n − 1)/2` من الـ edges على الأكتر.

---

## 2. الـ Prim's algorithm

الـ Prim's algorithm بيبدأ من vertex واحد ويكبّر tree واحدة، edge ورا edge، لحد ما كل vertex يبقى جواها.

ده **greedy algorithm** (زي [[Lecture 3 - Greedy Algorithms]]): في كل خطوة بياخد أحسن اختيار قدامه من غير ما يبص لقدام. وأحسن اختيار هنا هو **أخف edge بيضيف vertex جديد للـ tree**، يعني أخف edge طرف منه جوه الـ tree والطرف التاني برا. الـ edge اللي طرفينه الاتنين جوه الـ tree خلاص هيقفل cycle بس، فعمره ما بيبقى candidate.

الـ pseudocode بتاع الـ slides:

```text
Prim-MST(G)
    Select an arbitrary vertex s to start the tree T_prim from.
    While (there are still non-tree vertices)
        Find the minimum-weight edge between a tree and non-tree vertex
        Add the selected edge and vertex to the tree T_prim.
```

كل لفة في الـ loop بتضيف vertex واحد وedge واحد، فبعد `n − 1` لفة الـ tree بتغطي كل الـ vertices (وعددهم `n`) بـ `n − 1` من الـ edges.

### مثال الـ slides

الـ slides بتشغّل الـ Prim على الـ graph ده، وبتبدأ من `C`:

```mermaid
flowchart LR
    A((A)) ---|4| B((B))
    A ---|4| C((C))
    B ---|2| C
    C ---|3| D((D))
    C ---|4| F((F))
    C ---|2| E((E))
    D ---|3| F
    E ---|3| F
```

الـ slides بتحتفظ بالـ edges الـ candidates في list مترتبة بالـ weight: كل ما vertex يدخل الـ tree، الـ edges بتاعته بتدخل الـ list. الجدول بيوري الـ edges اللي **بتعدّي** (طرف جوه الـ tree وطرف برا) قبل كل اختيار.

| الخطوة | الـ vertices اللي في الـ tree | الـ edges اللي بتعدّي، الأخف الأول | اللي اتختار | المجموع |
|---|---|---|---|---|
| 1 | C | CB 2, CE 2, CD 3, CA 4, CF 4 | CB 2 | 2 |
| 2 | C, B | CE 2, CD 3, CA 4, CF 4, BA 4 | CE 2 | 4 |
| 3 | C, B, E | CD 3, EF 3, CA 4, CF 4, BA 4 | EF 3 | 7 |
| 4 | C, B, E, F | CD 3, FD 3, CA 4, BA 4 | CD 3 | 10 |
| 5 | C, B, E, F, D | CA 4, BA 4 | CA 4 | 14 |

الـ minimum spanning tree هي `{CB, CE, EF, CD, CA}` والـ weight بتاعها `2 + 2 + 3 + 3 + 4 = 14`.

شوية تفاصيل الجدول بيوضحها:

- **التعادل.** في الخطوات 1 و3 و4 و5 فيه اتنين edges ليهم نفس أصغر weight. ينفع تاخد أي واحد فيهم، والـ slides خدت CB وEF وCD وCA. لو اخترت غير كده ممكن تطلع tree مختلفة بنفس الـ weight اللي هو 14 (مثلًا `FD` بدل `CD` في خطوة 4). الـ graph ده ليه ست MSTs مختلفة، وكلها الـ weight بتاعها 14.
- **edges بتبطّل تعدّي.** في خطوة 4، `CF` مبقاش candidate: `C` و`F` الاتنين جوه الـ tree، فهيقفل الـ cycle اللي هي `C–E–F–C`.
- **تصحيح للـ slides:** الـ list المترتبة اللي في الـ slides مبتضيفش `(FD) 3` لما `F` يدخل. ده مش بيغيّر حاجة هنا، عشان `CD` ليه نفس الـ weight، بس الـ trace المظبوط بيضيف كل edge بتاع الـ vertex الجديد. وآخر صورة في الـ slides بتضيف `CD` و`CA` في خطوة واحدة، والجدول قسمها على خطوتين 4 و5.

> [!question]- اعمل trace: شغّل الـ Prim على نفس الـ graph وابدأ من `A`. هيختار أنهي edges، والمجموع كام؟
> من `A`: `AB` بـ 4 أو `AC` بـ 4 (تعادل، خد `AB`)، وبعدين `BC` بـ 2، وبعدين `CE` بـ 2، وبعدين `CD` بـ 3 أو `EF` بـ 3 (تعادل، خد `CD`)، وبعدين `DF` بـ 3 أو `EF` بـ 3 (تعادل، خد `DF`). الـ tree هي `{AB, BC, CE, CD, DF}`، والمجموع `4 + 2 + 2 + 3 + 3 = 14`. الـ start vertex بيغيّر الترتيب وممكن يغيّر الـ tree، بس عمره ما بيغيّر الـ weight.

---

## 3. الـ Implementation بتاع الـ Prim والـ running time بتاعه

الـ slides بتدي pseudocode بس، فكود الـ Python اللي هنا بتاعنا. الـ graph عبارة عن adjacency list (المحاضرة 4): dictionary بيربط كل vertex بـ list من الـ pairs اللي على شكل `(neighbor, weight)`، وكل undirected edge مكتوب عند طرفينه الاتنين.

### بالـ heap

الـ "sorted data structure" اللي الـ slides بتحط فيها الـ edges الـ candidates هي **min-heap** (الـ `heapq` بتاع Python، اللي شفته في المحاضرة 5). كل heap entry شكله `(weight, u, v)` لـ edge من tree vertex اسمه `u` لـ vertex اسمه `v`:

```python
import heapq

def prim(graph, s):
    in_tree = {s}
    heap = [(weight, s, v) for v, weight in graph[s]]
    heapq.heapify(heap)
    tree_edges = []
    while heap and len(in_tree) < len(graph):
        weight, u, v = heapq.heappop(heap)
        if v in in_tree:                 # both ends in the tree: it would close a cycle
            continue
        in_tree.add(v)
        tree_edges.append((u, v, weight))
        for w, wt in graph[v]:           # the new vertex's edges become candidates
            if w not in in_tree:
                heapq.heappush(heap, (wt, v, w))
    if len(in_tree) < len(graph):
        raise ValueError("the graph is not connected")
    return tree_edges

graph = {'A': [('B', 4), ('C', 4)],
         'B': [('A', 4), ('C', 2)],
         'C': [('A', 4), ('B', 2), ('D', 3), ('E', 2), ('F', 4)],
         'D': [('C', 3), ('F', 3)],
         'E': [('C', 2), ('F', 3)],
         'F': [('C', 4), ('D', 3), ('E', 3)]}
tree = prim(graph, 'C')
print(tree)                       # [('C', 'B', 2), ('C', 'E', 2), ('C', 'D', 3), ('D', 'F', 3), ('B', 'A', 4)]
print(sum(w for _, _, w in tree)) # 14
```

الكود بيشتغل إزاي:

- الـ edge مش بيتشال من الـ heap لما طرفه التاني يدخل الـ tree. بيفضل موجود، ولما يطلع بيتعدّى (`if v in in_tree`). ده نفس الـ trick الـ "lazy" بتاع كود الـ Dijkstra في المحاضرة 5.
- لما الـ weights تتساوى، الـ `heapq` بيقارن الـ items اللي بعدها في الـ tuple، يعني الـ labels بتاعة الـ vertices، فلازم الـ labels تبقى قابلة للمقارنة ببعض. وطريقة فك التعادل دي هي السبب إن الـ run دي بتاخد `CD` و`DF` في المكان اللي الـ slides خدت فيه `EF` و`CD`: tree مختلفة بنفس الـ weight اللي هو 14.
- لو الـ heap فضي قبل ما كل vertex يدخل الـ tree، يبقى فيه vertex مينفعش توصله، فالـ graph ملوش spanning tree.

### الـ Running time

النقطة اللي الـ slides عايزة توصلها إن الـ running time **بيعتمد على الـ data structure**. في كل حد تحت، `n` عدد الـ vertices و`m` عدد الـ edges، بعد ما تشيل الـ loops والـ parallel edges. الـ graph ساعتها بيبقى simple ومتوصل، فـ `n − 1 ≤ m ≤ n(n − 1)/2`.

| الـ Implementation | الوقت | الفكرة |
|---|---|---|
| على طول من الـ pseudocode (الكود المضاف تحت) | `O(mn)` | `n − 1` من الـ iterations، وكل واحدة بتلف على كل الـ edges (وعددهم `m`) عشان تلاقي أخف واحد بيعدّي |
| array فيها أرخص edges (الكود المضاف تحت) | `O(n²)` | كل iteration بتفحص الـ keys بتاعة الـ vertices (وعددهم `n`)، مش الـ edges (وعددهم `m`) |
| Binary heap (الكود اللي فوق) | `O(m log n)` | `2m` عملية push وpop على الأكتر، وكل عملية بـ `O(log m) = O(log n)` |
| priority queue "أعقد" (الـ slides، وهي Fibonacci heap، مش متشرحة) | `O(m + n log n)` | تحديث أسرع لأرخص edge لكل vertex |

النسخة اللي على طول سهل تكتبها: خلي الـ edges في list واحدة، ولكل vertex من الـ vertices الجداد (وعددهم `n − 1`) لف على الـ list كلها.

```python
def prim_naive(vertices, edges, s):
    in_tree = {s}
    tree_edges = []
    for _ in range(len(vertices) - 1):          # n − 1 iterations, one per new vertex
        best = None
        for u, v, weight in edges:              # sweep all m edges
            if (u in in_tree) != (v in in_tree):    # exactly one end in the tree
                if best is None or weight < best[2]:
                    best = (u, v, weight)
        if best is None:
            raise ValueError("the graph is not connected")
        u, v, weight = best
        in_tree.add(v if u in in_tree else u)
        tree_edges.append(best)
    return tree_edges

edges = [('A', 'B', 4), ('A', 'C', 4), ('B', 'C', 2), ('C', 'D', 3),
         ('C', 'E', 2), ('C', 'F', 4), ('D', 'F', 3), ('E', 'F', 3)]
print(prim_naive('ABCDEF', edges, 'C'))
# [('B', 'C', 2), ('C', 'E', 2), ('C', 'D', 3), ('D', 'F', 3), ('A', 'B', 4)]
```

كل sweep بيكلف `O(m)` (الـ lookups في الـ set بتاخد `O(1)`)، وفيه `n − 1` من الـ sweeps، يعني `O(mn)`. ولما يحصل تعادل بياخد أول edge في الـ list.

أما نسخة الـ heap: الـ adjacency list بتاعة كل vertex بتتفحص مرة واحدة، لما يدخل الـ tree، فبيبقى فيه `2m` عملية push على الأكتر (كل undirected edge مكتوب مرتين) وعدد عمليات pop قدهم على الأكتر، وكل عملية بـ `O(log m)`. وفي الـ simple graph بيبقى `m < n²`، فـ `log m < 2 log n` والمجموع `O(m log n)`.

### نسخة الـ `O(n²)` (إضافة)

الـ slides بتقول نتيجة الـ `O(n²)` من غير تفاصيل. الـ trick: بدل ما تفحص الـ edges من الأول كل مرة، افتكر لكل vertex برا الـ tree **أرخص edge** بيوصّله بالـ tree (وده الـ `key` بتاعه)، وحدّث الـ keys دي لما vertex يدخل.

```python
import math

def prim_dense(graph, s):
    key = {v: math.inf for v in graph}   # cheapest known edge from v to the tree
    parent = {v: None for v in graph}    # the tree end of that edge
    key[s] = 0
    in_tree = set()
    tree_edges = []
    for _ in range(len(graph)):
        u = min((v for v in graph if v not in in_tree), key=lambda v: key[v])
        if key[u] == math.inf:
            raise ValueError("the graph is not connected")
        in_tree.add(u)
        if u != s:                       # every vertex but the start joins by an edge
            tree_edges.append((parent[u], u, key[u]))
        for w, weight in graph[u]:       # u may now offer a cheaper edge to w
            if w not in in_tree and weight < key[w]:
                key[w] = weight
                parent[w] = u
    return tree_edges

print(prim_dense(graph, 'C'))     # the slides' graph from the heap example
# [('C', 'B', 2), ('C', 'E', 2), ('C', 'D', 3), ('E', 'F', 3), ('C', 'A', 4)]
```

الـ check هنا `u != s`، مش `parent[u] is not None`: ممكن يبقى فيه vertex اسمه نفسه `None` (أي label ينفع يتعمله hash مسموح)، وساعتها الـ check التاني هيوقّع edges حقيقية. ولما يحصل تعادل، الـ `min` بياخد الـ vertex اللي جاي الأول في `graph`.

كل iteration من الـ `n` بتلاقي أصغر key عن طريق إنها تفحص `n` من الـ vertices على الأكتر، فالجزء ده `O(n²)`. وكل تحديثات الـ keys مع بعض بتبص على كل adjacency list مرة واحدة، يعني `O(m)`، و`m ≤ n(n − 1)/2`. المجموع `O(n²)`، أيًا كان عدد الـ edges.

> [!tip] أنهي نسخة تكسب
> مع `n` من الـ vertices و`m` من الـ edges: في الـ graph الـ **dense** (`m` قريب من `n²`)، الـ `O(n²)` بتاع نسخة الـ array بيكسب الـ `O(m log n) = O(n² log n)` بتاع الـ heap. وفي الـ graph الـ **sparse** (`m` قريب من `n`)، الـ `O(m log n) = O(n log n)` بتاع الـ heap بيكسب الـ `O(n²)` بتاع الـ array. وده اللي الـ slides بتسميه "the power of data structures to speed up algorithms".

---

## 4. الـ Kruskal's algorithm

الـ Kruskal's algorithm هو كمان greedy، بس **مش بيبدأ من vertex معين**. بيبص على الـ edges بترتيب الـ weight من الصغير للكبير، وبيحتفظ بالـ edge إلا لو هيقفل cycle.

وعشان يقرر ده بسرعة، بيتابع الـ **connected components**. في الأول، كل vertex بيبقى component لوحده (forest فيها `n` من الـ trees، كل tree فيها vertex واحد). ولكل edge اسمه `(v, w)`، من الأخف:

- لو `v` و`w` في **نفس** الـ component خلاص، يبقى فيه path بينهم أصلًا، فالـ edge هيعمل cycle: **ارميه** (discard).
- لو في components **مختلفة**، **دخّل** الـ edge (insert) و**ادمج** (merge) الاتنين components في واحد.

كل component دايمًا بيبقى tree، فالـ algorithm عمره ما بيحتاج يدوّر على الـ cycles بشكل صريح: "نفس الـ component" هو الـ check بتاع الـ cycle. وبعد `n − 1` من الـ insertions بيبقى فيه component واحد فيه كل الـ vertices، وهو ده الـ minimum spanning tree.

الـ pseudocode بتاع الـ slides:

```text
Kruskal-MST(G)
    Put the edges into a priority queue ordered by increasing weight.
    count = 0
    while (count < n − 1) do
        get next edge (v,w)
        if (component(v) <> component(w))
            increment count
            add (v,w) to T_kruskal
            merge component(v) and component(w)
```

(`<>` معناها "مش بيساوي".) الـ loop بتقف أول ما الـ tree يبقى فيها `n − 1` من الـ edges.

### مثال الـ slides

```mermaid
flowchart LR
    A((A)) ---|1| B((B))
    A ---|7| C((C))
    A ---|10| D((D))
    A ---|5| E((E))
    B ---|3| C
    C ---|4| D
    D ---|2| E
```

الـ edges مترتبة بالـ weight هي `AB 1, DE 2, BC 3, CD 4, AE 5, AC 7, AD 10`. وعدد الـ vertices هو `n = 5`، فالـ tree محتاجة 4 edges:

| الخطوة | الـ Edge | الـ components قبلها | اللي حصل | count |
|---|---|---|---|---|
| 1 | AB 1 | {A} {B} {C} {D} {E} | مختلفين: insert وmerge | 1 |
| 2 | DE 2 | {A,B} {C} {D} {E} | مختلفين: insert وmerge | 2 |
| 3 | BC 3 | {A,B} {C} {D,E} | مختلفين: insert وmerge | 3 |
| 4 | CD 4 | {A,B,C} {D,E} | مختلفين: insert وmerge | 4 |

`count = 4 = n − 1`، فالـ loop بتقف. الـ MST هي `{AB, DE, BC, CD}` والـ weight بتاعها `1 + 2 + 3 + 4 = 10`.

الـ slides كمان بتمشي على باقي الـ edges عشان توري ليه كانوا هيترموا: `AE` بـ 5، و`AC` بـ 7، و`AD` بـ 10 كلهم بيوصّلوا اتنين vertices في الـ component الوحيد `{A,B,C,D,E}`، فكل واحد فيهم كان هيقفل cycle. والـ pseudocode عمره ما بيبص عليهم، عشان هو وقف خلاص.

خد بالك من خطوة 2: الـ tree بتاعة الـ Kruskal بتبقى **مش متوصلة** في نص الـ run (`{A,B}` و`{D,E}` حتت منفصلة). أما الـ tree بتاعة الـ Prim فدايمًا حتة واحدة متوصلة.

```text
edges: PQ 1, QR 2, PR 3, RS 4, PS 5
```

> [!question]- اعمل trace: شغّل الـ Kruskal على الـ 4 vertices اللي هما `P` و`Q` و`R` و`S` بالـ edges اللي فوق. أنهي edges بتفضل، والـ loop بتقف إمتى؟
> `PQ` بـ 1 بيدخل ({P,Q})، و`QR` بـ 2 بيدخل ({P,Q,R})، و`PR` بـ 3 بيترمي (P وR في نفس الـ component)، و`RS` بـ 4 بيدخل. دلوقتي `count = 3 = n − 1`، فالـ loop بتقف من غير ما تبص على `PS`. الـ weight هو `1 + 2 + 4 = 7`.

---

## 5. الـ Implementation بتاع الـ Kruskal: الـ union-find (إضافة)

الـ pseudocode محتاج عمليتين على الـ components: "`v` في أنهي component؟" و"ادمج الاتنين components دول". لو دوّرت في الـ tree اللي اتبنت لحد دلوقتي بالـ BFS أو الـ DFS عند كل edge، هيكلفك `O(n)` لكل edge و`O(mn)` في المجموع. الأداة المعتادة هي structure اسمه **union-find** (وبيتسمى كمان disjoint sets):

- كل component بيتخزن على شكل tree صغيرة من الـ **parent pointers**، والـ root بتاعها هو الـ **representative** بتاع الـ component.
- الـ `find(v)` بيمشي ورا الـ parent pointers من `v` لحد الـ root. اتنين vertices بيبقوا في نفس الـ component بالظبط لما يبقى ليهم نفس الـ root.
- الـ `union` بيخلي root من الاتنين هو الـ parent بتاع التاني. ولو علّقت الـ component **الأصغر** تحت الأكبر، كل tree هتفضل قصيرة: الـ vertex مبينزلش level واحد لتحت غير لما الـ component بتاعه حجمه يتضاعف على الأقل، فمفيش tree عمقها بيعدّي `log₂ n`، والـ `find` بيكلف `O(log n)`.

```python
def kruskal(vertices, edges):
    parent = {v: v for v in vertices}    # every vertex starts as its own component
    size = {v: 1 for v in vertices}

    def find(v):                         # the root (representative) of v's component
        while parent[v] != v:
            v = parent[v]
        return v

    tree_edges = []
    for v, w, weight in sorted(edges, key=lambda e: e[2]):
        rv, rw = find(v), find(w)
        if rv == rw:                     # same component: the edge would close a cycle
            continue
        if size[rv] < size[rw]:
            rv, rw = rw, rv
        parent[rw] = rv                  # merge: smaller component under the larger
        size[rv] += size[rw]
        tree_edges.append((v, w, weight))
        if len(tree_edges) == len(vertices) - 1:
            break                        # the slides' "while count < n - 1"
    return tree_edges

edges = [('A', 'B', 1), ('A', 'C', 7), ('A', 'D', 10), ('A', 'E', 5),
         ('B', 'C', 3), ('C', 'D', 4), ('D', 'E', 2)]
tree = kruskal('ABCDE', edges)
print(tree)                        # [('A', 'B', 1), ('D', 'E', 2), ('B', 'C', 3), ('C', 'D', 4)]
print(sum(w for _, _, w in tree))  # 10
```

الـ `sorted` بتاع Python بيبقى stable، فالـ edges اللي ليها نفس الـ weight بتفضل بترتيب الـ input بتاعها، ودي طريقة صح من طرق فك التعادل. ولو الـ graph مش متوصل، الـ loop بتخلص الـ edges وهي لسه عندها أقل من `n − 1`، وبترجّع minimum spanning **forest** (tree لكل component).

**الـ Running time** (مش في الـ slides)، مع `n` من الـ vertices و`m` من الـ edges في simple graph متوصل:

- ترتيب الـ edges (وعددهم `m`) بيكلف `O(m log m) = O(m log n)`، عشان `m < n²` بيدي `log m < 2 log n`.
- كل edge بيتفحص محتاج اتنين `find`، كل واحد `O(log n)`، فالـ finds ممكن هي كمان تكلف لحد `O(m log n)` في المجموع.
- فيه `n − 1` من الـ unions على الأكتر، كل واحد `O(1)`.

بالـ union by size لوحده، الترتيب والـ finds الاتنين ليهم نفس الحد الكلي اللي هو `O(m log n)`. لو الـ edges جاية مترتبة، تقدر تتخطى الترتيب. بس الـ finds لسه بتاخد لحد `O(m log n)`. ولو جمعت الـ union by size مع الـ path compression هتاخد وقت amortized ثابت تقريبًا لكل عملية.

---

## 6. ليه الاختيارات الـ greedy صح (إضافة)

الـ greedy algorithms ممكن تفشل (المحاضرة 3 ورّت أنظمة عملات بتفشل فيها)، طب ليه الـ Prim والـ Kruskal دايمًا صح؟ الاتنين معتمدين على حقيقة واحدة.

الـ **cut** بيقسم الـ vertices لمجموعتين مش فاضيين، `S` والباقي. والـ edge **بيعدّي** الـ cut لو طرف منه في كل مجموعة.

> [!tip] الـ cut property
> لأي cut، أخف edge بيعدّيه بيبقى جوه minimum spanning tree **ما**. ولو هو أخف edge بيعدّي **الوحيد**، يبقى جوه **كل** minimum spanning tree.

ليه: خد MST اسمها `T` مفيهاش أخف edge بيعدّي، واللي هو `e = (u, v)`. لو ضفت `e` لـ `T` هتتعمل cycle. الـ cycle دي بتروح من ناحية `u` في الـ cut لناحية `v` عن طريق `e`، فعشان ترجع لازم تعدّي الـ cut تاني عن طريق edge تاني من `T` اسمه `f`. شيل `f`: اللي هيطلع لسه متوصل (الـ cycle بتدي طريق تاني حوالين `f`)، وفيه `n − 1` من الـ edges، والـ weight بتاعه بيتغيّر بـ `w(e) − w(f) ≤ 0`، عشان `e` أخف edge بيعدّي. فالـ tree بعد التبديل هي كمان minimum، وفيها `e`. ولو `e` أخف بشكل strict من كل edge تاني بيعدّي، التبديل كان هيخلي `T` أخف بشكل strict، وده مستحيل، فكل MST فيها `e` أصلًا.

الاتنين algorithms محتاجين نسخة أقوى شوية، عشان لحد ما بيختاروا edge بيكونوا اختاروا edges تانية قبله. ونفس التبديل بيديها:

> [!note] الـ invariant اللي الاتنين algorithms ماشيين عليه
> خلي `F` هي الـ edges اللي اتختارت لحد دلوقتي، وافترض إن فيه MST اسمها `T` فيها كل `F`. خد cut **مفيش ولا edge من `F` بيعدّيه**، وأخف edge بيعدّيه اسمه `e`. يبقى فيه MST فيها `F` و`e`.
>
> لو `e` جوه `T`، يبقى `T` نفسها تنفع. غير كده ضيف `e` لـ `T` وزي ما عملنا فوق، دوّر على الـ edge التاني في الـ cycle اللي بيعدّي الـ cut، واللي هو `f`. مفيش edge من `F` بيعدّي الـ cut، فـ `f` مش في `F`، و`T + e − f` بتحتفظ بكل `F`، وفيها `e`، والـ weight بتاعها مش أكتر من `T`: يبقى هي MST.

في الأول `F` بتبقى فاضية وتدخل في أي MST. ولو كل خطوة بتضيف أخف edge بيعدّي cut مفيش edge قديم بيعدّيه، يبقى بعد كل خطوة `F` لسه داخلة جوه MST ما. وبعد `n − 1` خطوة `F` بيبقى فيها `n − 1` من الـ edges وقاعدة جوه MST فيها هي كمان `n − 1` من الـ edges، فـ `F` **هي** الـ MST دي.

وكل algorithm فيهم مبيختارش غير edge زي ده:

- **الـ Prim:** الـ cut هو "الـ vertices اللي في الـ tree" قصاد "الـ vertices اللي برا الـ tree". الـ edges اللي الـ Prim اختارها قبل كده كلها جوه الـ tree، فولا واحد فيهم بيعدّي الـ cut، وهو بيختار أخف edge بيعدّيه.
- **الـ Kruskal:** لما بيدخّل `(v, w)`، خد الـ cut اللي هو "الـ component بتاع `v`" قصاد "كل حاجة تانية". الـ edges اللي اختارها قبل كده كلها جوه components، فولا واحد فيهم بيعدّي الـ cut ده. وكل edge أخف كان اتعالج قبل كده: يا إما دخل (فهو جوه component)، يا إما اترمى (فطرفينه كانوا في component واحد أصلًا). وفي الحالتين مفيش edge أخف بيعدّي الـ cut ده، فـ `(v, w)` هو أخف edge بيعدّيه.

النتايج:

- **الـ weights المختلفة معناها MST واحدة.** افترض إن مفيش اتنين edges ليهم نفس الـ weight، وخلي `T` أي MST. خد أي edge من `T` اسمه `e` وشيله: `T` بتتقسم حتتين، والحتتين دول بيعملوا cut مفيش edge من `T` بيعدّيه غير `e`. لو فيه edge تاني اسمه `f` بيعدّي الـ cut ده وأخف من `e`، يبقى `T − e + f` هتبقى spanning tree أخف من `T`، وده مستحيل. ومع الـ weights المختلفة، كل edge تاني بيعدّي بيبقى أتقل بشكل strict، فـ `e` هو أخف edge **الوحيد** اللي بيعدّي الـ cut ده، وبالـ cut property كل MST فيها `e`. وده بيحصل لكل edge من الـ edges بتوع `T` (وعددهم `n − 1`)، فكل MST فيها كل `T`، وعشان فيها هي كمان `n − 1` من الـ edges، فهي بتساوي `T`. والـ Prim والـ Kruskal الاتنين بيرجّعوا MST، فبيرجّعوا دي.
- **التعادل بيسمح بكذا MST بس مش بيفرضه.** في مثلث الـ edges بتاعته `a–b` بـ 1، و`b–c` بـ 1، و`a–c` بـ 3، فيه اتنين edges متعادلين، ومع كده الـ tree الوحيدة اللي الـ weight بتاعها 2 هي `{a–b, b–c}` (الاتنين trees التانيين الـ weight بتاعهم 4). الإثبات اللي فوق لسه شغال طول ما كل edge في الـ tree هو أخف edge الوحيد اللي بيعدّي الـ cut بتاعه، زي هنا.
- **الـ weights السالبة مفيهاش مشكلة.** الإثبات بيقارن weights بتاعة edges لوحدها بس، وعمره ما بيجمعها على طول path. وعكس الـ Dijkstra (المحاضرة 5)، الاتنين algorithms بيشتغلوا مع edge weights سالبة.
- **الإزاحة والعكس.** لو زودت نفس الرقم الثابت `c` على كل weight، هتزود `c(n − 1)` على **كل** spanning tree، فنفس الـ trees بتفضل minimum (الـ shortest paths مبتستحملش ده، زي ما [[Lecture 5 - Dijkstra#A bogus reduction: adding a constant|المحاضرة 5]] ورّت لما زودت 5 على كل edge، عشان الـ paths عدد الـ edges فيها مختلف). أما إنك تعكس إشارة كل weight فحاجة تانية: بيخلي أتقل spanning tree هي الأخف، فلو شغّلت الـ Prim أو الـ Kruskal على الـ weights بعد عكس إشارتها هتلاقي **maximum** spanning tree.

---

## 7. الـ Prim ضد الـ Kruskal

الاتنين algorithms بيلاقوا tree بنفس الـ weight الأقل، بس لما يبقى فيه تعادل ممكن يلاقوا trees **مختلفة**. آخر رسمة في الـ slides بتوري ده على graph فيه 7 vertices. الـ slides بتسمي `A` بس، وباقي الأسامي هنا بتاعتنا:

```mermaid
flowchart LR
    A((A)) ---|5| B((B))
    A ---|7| F((F))
    A ---|12| G((G))
    B ---|7| C((C))
    B ---|9| F
    C ---|4| F
    C ---|2| E((E))
    C ---|5| D((D))
    D ---|2| E
    E ---|3| F
    E ---|7| G
    F ---|4| G
```

الـ list المترتبة بتاعة الـ Kruskal، والـ weights المتساوية بتتاخد بالترتيب المكتوب: `DE 2, CE 2, EF 3, CF 4, FG 4, AB 5, CD 5, BC 7, AF 7, EG 7, BF 9, AG 12`. وبالذات، الـ edges اللي الـ weight بتاعها 7 جايين بالترتيب `BC`، وبعدين `AF`، وبعدين `EG`.

| ترتيب الإضافة | الـ Prim من `A` | الـ Kruskal |
|---|---|---|
| 1 | AB 5 | DE 2 |
| 2 | AF 7 | CE 2 |
| 3 | FE 3 | EF 3 |
| 4 | EC 2 | FG 4 |
| 5 | ED 2 | AB 5 |
| 6 | FG 4 | BC 7 |
| الـ Weight | 23 | 23 |

الـ trees دول مشتركين في خمس edges ومختلفين في واحد: تاني خطوة في الـ Prim بيقابلها تعادل بين `AF` بـ 7 و`BC` بـ 7 وبتاخد `AF`، أما الـ Kruskal، اللي بياخد الـ edges اللي الـ weight بتاعها 7 بالترتيب `BC` وبعدين `AF` وبعدين `EG`، فبيدخّل `BC` الأول، وده بيكمّل الـ tree بتاعته. ودول الاتنين MSTs الوحيدين في الـ graph ده. وخد بالك كمان إن طريقة كبرهم مختلفة إزاي: الـ tree بتاعة الـ Prim حتة واحدة من أول خطوة، أما الـ Kruskal فبيبدأ بالـ edges الرخيصة اللي في نص الـ graph، أيًا كان مكانها.

> [!question]- اعمل trace: في الـ run بتاعة الـ Kruskal اللي فوق، أنهي edges بتترمي، وأنهي edges عمره ما بيبص عليها؟
> اللي بيترمي: `CF` بـ 4 (`C` و`F` متوصلين خلاص عن طريق `E`)، و`CD` بـ 5 (`C` و`D` متوصلين عن طريق `E`). ولما بيدخّل `BC` بـ 7، اللي هو أول واحد في الـ edges اللي الـ weight بتاعها 7 بالترتيب `BC` وبعدين `AF` وبعدين `EG`، بيبقى `count = 6 = n − 1`، فالـ loop بتقف وعمرها ما بتبص على `AF` بـ 7، ولا `EG` بـ 7، ولا `BF` بـ 9، ولا `AG` بـ 12. ولو `AF` كان جاي قبل `BC` في الـ edges اللي الـ weight بتاعها 7، كان الـ Kruskal هيبني نفس الـ tree بتاعة الـ Prim بالظبط.

الـ practice sheet بيلخص الفروق:

| | الـ Prim | الـ Kruskal |
|---|---|---|
| بيبدأ من | أي start vertex | أرخص edge في الـ graph كله |
| النتيجة في النص | دايمًا tree واحدة متوصلة | غالبًا forest فيها كذا tree |
| كل خطوة بتضيف | أرخص edge لـ **vertex جديد** | أرخص edge فاضل بيوصّل **اتنين components** |
| الـ structure الأساسي | priority queue فيها الـ edges اللي بتعدّي (أو array للـ keys) | list مترتبة للـ edges ومعاها union-find |
| الـ Running time (`n` من الـ vertices و`m` من الـ edges) | `O(n²)` بالـ array، و`O(m log n)` بالـ heap | `O(m log n)` (الترتيب والـ finds) |
| أحسن لـ | الـ graphs الـ **dense** (`m` قريب من `n²`) | الـ graphs الـ **sparse** (`m` قريب من `n`)، أو لما الـ edges تبقى مترتبة أصلًا |

الـ slides بتقول إن الـ Kruskal "proves more efficient on sparse graphs": لما `m` يبقى قريب من `n`، الـ `O(m log n)` بتاعه بيبقى حوالي `O(n log n)`، أقل بكتير من الـ `O(n²)` بتاع الـ Prim بالـ array. (الـ Prim بالـ heap ليه نفس الحد `O(m log n)`، فعلى الـ sparse graphs بيعمل زي الـ Kruskal بالظبط، والمقارنة هنا مع نسخة الـ array.) وعلى الـ dense graph، لما `m` يبقى قريب من `n²`، الـ `O(n²)` بتاع الـ Prim بالـ array بيكسب الـ `O(m log n) = O(n² log n)` بتاع الـ Kruskal. ولو الـ edges جاية مترتبة أصلًا، الـ Kruskal بيتخطى الترتيب، ومع الـ union by size لوحده الـ finds بتاعته لسه بتخلي الـ worst case عند `O(m log n)`، بس التوفير حقيقي.

---

## الـ Cheat sheet

- **الـ Spanning tree:** بتوصّل كل الـ vertices (وعددهم `n`)، ومفيهاش cycle، وفيها `n − 1` من الـ edges بالظبط. **الـ MST:** spanning tree بأقل total weight. محتاجة graph **متوصل وundirected وweighted**.
- **كذا MST** ممكن يبقوا موجودين (وكلهم بنفس الـ weight)، ومع **weights مختلفة** الـ MST بتبقى unique (التعادل بيسمح بكذا واحدة بس مش بيفرضه). ولو كل الـ weights متساوية، أي BFS tree أو DFS tree بتبقى MST.
- **قبل ما تبدأ:** شيل الـ self-loops، ومن الـ parallel edges احتفظ بالأخف بس. الـ graph ساعتها بيبقى simple: `m ≤ n(n − 1)/2` لـ `n` من الـ vertices و`m` من الـ edges.
- **الـ Prim:** ابدأ من أي مكان، وكرر "ضيف أخف edge ليه طرف واحد بالظبط جوه الـ tree" لحد ما كل الـ vertices (وعددهم `n`) يدخلوا. النتيجة في النص دايمًا tree واحدة.
- **وقت الـ Prim:** `O(mn)` في الـ naive (`n − 1` من الـ sweeps، وكل واحد بيلف على الـ edges كلهم وعددهم `m`)، و`O(n²)` بـ array للـ keys (الأحسن للـ dense graphs)، و`O(m log n)` بالـ binary heap، و`O(m + n log n)` بـ priority queue أعقد (Fibonacci heap).
- **الـ Kruskal:** رتّب الـ edges بالـ weight، ودخّل الـ edge لو طرفينه في **components مختلفة** وادمجهم، واقف عند `count = n − 1`. النتيجة في النص forest.
- **الـ Union-find:** الـ `find` بيمشي على الـ parent pointers لحد الـ root، والـ `union` بيعلّق الـ tree الأصغر تحت الأكبر، فالـ `find` بيبقى `O(log n)`. المجموع بتاع الـ Kruskal هو `O(m log n)`: الترتيب والـ finds كل واحد فيهم ممكن يكلف كده. الـ edges اللي جاية مترتبة بتوفّر الترتيب، مش الـ finds.
- **الـ Cut property:** أخف edge بيعدّي أي cut بيبقى جوه MST ما، حتى لو MST فيها الـ edges اللي اتختارت لحد دلوقتي، طول ما مفيش واحد منهم بيعدّي الـ cut. الاتنين algorithms مبيختاروش غير edges زي دي، فالاتنين optimal.
- **الـ Weights:** الـ weights السالبة مفيهاش مشكلة، وإنك تزود رقم ثابت على كل weight بيخلي نفس الـ MSTs، وإنك تعكس إشارة كل weight بيلاقي maximum spanning tree.
- **التعادل** بيخلي الـ Prim والـ Kruskal (أو اتنين runs للـ Prim من start vertices مختلفة) يرجّعوا trees مختلفة، بس دايمًا بنفس الـ weight.
- **الـ MST ≠ الـ shortest-path tree:** الـ MST بتقلل الـ total weight، والـ Dijkstra بيقلل المسافة من vertex واحد.

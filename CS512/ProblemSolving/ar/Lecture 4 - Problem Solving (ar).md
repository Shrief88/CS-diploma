---
tags: [cs512, python, graphs, problem-solving]
course: "CS512"
lecture: 4
date: 2026-12-14
source_hash: 3f204c11e062
---
# المحاضرة 4: حل المسائل

## الـ Practice sheet

### Q1: الـ Breadth-first traversal لـ binary tree

> "اعمل breadth-first traversal للـ binary tree اللي تحت."

```mermaid
flowchart TD
    A((A)) --> B((B))
    A --> C((C))
    B --> D((D))
    B --> E((E))
    C --> R((R))
    C --> S((S))
    D --> F((F))
    D --> G((G))
    E --> L((L))
```

الـ tree نفسها graph، والـ breadth-first traversal هو BFS بيبدأ من الـ root: بيزور الـ tree **level ورا level**، ومن الشمال لليمين جوه كل level. الـ levels دي هي بالظبط [[Lecture 4 - Graph Algorithms#Exploring in layers|الـ layers بتاعة الـ BFS]]. والـ children بتوع كل node هما الـ neighbors بتوعه بالترتيب من الشمال لليمين:

| الخطوة | بنشيل | بنضيف للـ queue | الـ Queue بعدها (الـ front الأول) |
|---|---|---|---|
| البداية | | `A` | `A` |
| 1 | `A` | `B` و`C` | `B, C` |
| 2 | `B` | `D` و`E` | `C, D, E` |
| 3 | `C` | `R` و`S` | `D, E, R, S` |
| 4 | `D` | `F` و`G` | `E, R, S, F, G` |
| 5 | `E` | `L` | `R, S, F, G, L` |
| من 6 لـ 10 | `R` و`S` و`F` و`G` و`L` | ولا حاجة (leaves) | فاضية |

يبقى الـ traversal هو **A, B, C, D, E, R, S, F, G, L**: الـ level 0 (`A`)، والـ level 1 (`B, C`)، والـ level 2 (`D, E, R, S`)، والـ level 3 (`F, G, L`).

### Q2: ترتيب الـ enqueue في الـ BFS من `A`

> "شغّل breadth-first search على الـ graph اللي تحت، وابدأ من الـ vertex اللي هو `A`. افترض إن الـ adjacency sets مترتبة، يعني مثلًا لما الـ algorithm يستكشف الـ vertex اللي هو `F`، هيبص على الـ edge اللي هو `F-C` قبل `F-D` أو `F-E` أو `F-H`. اكتب الـ vertices بالترتيب اللي اتعملهم بيه enqueue في الـ FIFO queue."

```mermaid
flowchart LR
    A((A)) --- B((B))
    A --- C((C))
    A --- D((D))
    B --- C
    B --- E((E))
    B --- G((G))
    C --- D
    C --- E
    C --- F((F))
    D --- F
    E --- F
    E --- G
    E --- H((H))
    F --- H
    G --- H
    G --- I((I))
    H --- I
```

الـ adjacency lists مترتبة:

| الـ Vertex | الـ Neighbors |
|---|---|
| `A` | `B, C, D` |
| `B` | `A, C, E, G` |
| `C` | `A, B, D, E, F` |
| `D` | `A, C, F` |
| `E` | `B, C, F, G, H` |
| `F` | `C, D, E, H` |
| `G` | `B, E, H, I` |
| `H` | `E, F, G, I` |
| `I` | `G, H` |

شغّل [[Lecture 4 - Graph Algorithms#The algorithm|الـ BFS]]: الـ vertex بيتعمله enqueue (وبيتعلّم) أول مرة يتشاف.

| الخطوة | الـ Dequeue | الـ Neighbors اللي اتفحصوا | اللي اتعمله enqueue دلوقتي | الـ Queue بعدها |
|---|---|---|---|---|
| البداية | | | `A` | `A` |
| 1 | `A` | `B, C, D` | `B, C, D` | `B, C, D` |
| 2 | `B` | `A, C` بقوا explored؛ و`E, G` جداد | `E, G` | `C, D, E, G` |
| 3 | `C` | `A, B, D, E` بقوا explored؛ و`F` جديد | `F` | `D, E, G, F` |
| 4 | `D` | `A, C, F` كلهم بقوا explored | | `E, G, F` |
| 5 | `E` | `B, C, F, G` بقوا explored؛ و`H` جديد | `H` | `G, F, H` |
| 6 | `G` | `B, E, H` بقوا explored؛ و`I` جديد | `I` | `F, H, I` |
| من 7 لـ 9 | `F` و`H` و`I` | كلهم بقوا explored | | فاضية |

ترتيب الـ enqueue هو **A B C D E G F H I**. لاحظ إن `G` جه قبل `F`: الـ `G` اتكتشف من `B`، و`B` اتعمله dequeue قبل `C`، اللي هو الـ vertex اللي اكتشف `F`.

### Q3: مسافات الـ BFS والـ queue من `S`

> "BFS. اعتبر `S` هو الـ source vertex."

```mermaid
flowchart LR
    S((S)) --- A((A))
    S --- C((C))
    S --- G((G))
    A --- B((B))
    C --- D((D))
    C --- E((E))
    C --- F((F))
    F --- G
    G --- H((H))
    E --- H
```

إجابة الـ sheet بتشغّل [[Lecture 4 - Graph Algorithms#7. Shortest paths with BFS|الـ Augmented-BFS]]، وبتستخدم `d(v)` للـ distance label (اللي هو `l(v)` في الـ slides)، وبتاخد الـ neighbors بالترتيب الأبجدي. بنبدأ بـ `d(S) = 0`، وأي `d` تاني بيبدأ بـ `+∞`. كل row هو edge واحد `(v, w)` بنفحصه وإحنا بنعالج `v`، اللي لسه طالع من الـ queue؛ وعمود الـ queue بيوريك الـ queue بعد الـ edge ده (يعني `v` مبقاش فيها):

| `v` | `w` | اللي بيحصل | الـ Queue |
|---|---|---|---|
| | | البداية | `S` |
| `S` | `A` | خلي `d(A) = 1` | `A` |
| `S` | `C` | خلي `d(C) = 1` | `A, C` |
| `S` | `G` | خلي `d(G) = 1` | `A, C, G` |
| `A` | `B` | خلي `d(B) = 2` | `C, G, B` |
| `A` | `S` | ولا حاجة، `S` عنده `d(S) = 0` من الأول | `C, G, B` |
| `C` | `D` | خلي `d(D) = 2` | `G, B, D` |
| `C` | `E` | خلي `d(E) = 2` | `G, B, D, E` |
| `C` | `F` | خلي `d(F) = 2` | `G, B, D, E, F` |
| `C` | `S` | ولا حاجة | `G, B, D, E, F` |
| `G` | `F` | ولا حاجة، `d(F)` متحدد خلاص | `B, D, E, F` |
| `G` | `H` | خلي `d(H) = 2` | `B, D, E, F, H` |
| `G` | `S` | ولا حاجة | `B, D, E, F, H` |
| `B` | `A` | ولا حاجة | `D, E, F, H` |
| `D` | `C` | ولا حاجة | `E, F, H` |
| `E` | `C` | ولا حاجة | `F, H` |
| `E` | `H` | ولا حاجة | `F, H` |
| `F` | `C` | ولا حاجة | `H` |
| `F` | `G` | ولا حاجة | `H` |
| `H` | `E` | ولا حاجة | فاضية |
| `H` | `G` | ولا حاجة | فاضية |

المسافات النهائية:

| الـ Vertex | `S` | `A` | `C` | `G` | `B` | `D` | `E` | `F` | `H` |
|---|---|---|---|---|---|---|---|---|---|
| `d(v)` | 0 | 1 | 1 | 1 | 2 | 2 | 2 | 2 | 2 |

الـ `G` مش بيغيّر `d(F)` مع إن `F` برضه على بعد edge واحد من `G`: الـ `F` كان اتكتشف خلاص من `C` بنفس المسافة 2، والـ BFS عمره ما بيغيّر الـ label بتاع أي vertex. والـ layers هي `{S}` و`{A, C, G}` و`{B, D, E, F, H}`.

### Q4: الـ stack بتاعة الـ DFS من `S`

> "DFS. الـ source vertex هو `S`."

```mermaid
flowchart TD
    S((S)) --- A((A))
    S --- B((B))
    S --- C((C))
    A --- D((D))
    B --- D
    C --- D
```

الـ sheet بيرسم الـ stack على إنها الـ **path الحالي** بتاع [[Lecture 4 - Graph Algorithms#Recursive DFS|الـ DFS الـ recursive]]، وبياخد الـ neighbors بالترتيب الأبجدي: بص على الـ vertex اللي فوق، واعمل push لأول neighbor ليه لسه unexplored (وعلّمه)، واعمل pop لما ميفضلش ولا واحد.

| الخطوة | اللي فوق | اللي بيحصل | الـ Stack (من تحت لفوق) |
|---|---|---|---|
| 1 | | اعمل push لـ `S` | `S` |
| 2 | `S` | أول neighbor لسه unexplored هو `A`: اعمل push | `S, A` |
| 3 | `A` | `S` بقى explored، و`D` لسه: اعمل push | `S, A, D` |
| 4 | `D` | `A` بقى explored، و`B` لسه: اعمل push | `S, A, D, B` |
| 5 | `B` | `D` و`S` بقوا explored: اعمل pop (backtrack) | `S, A, D` |
| 6 | `D` | `C` لسه unexplored: اعمل push | `S, A, D, C` |
| 7 | `C` | `D` و`S` بقوا explored: اعمل pop | `S, A, D` |
| 8 | `D` | مفيش neighbors لسه unexplored: اعمل pop | `S, A` |
| 9 | `A` | اعمل pop | `S` |
| 10 | `S` | `B` و`C` بقوا explored خلاص: اعمل pop | فاضية |

الخطوات من 1 لـ 4 والخطوة 6 هما الخمس خطوات بتوع الـ push، وده مطابق للخمس snapshots بتوع الـ stack اللي في الـ sheet. والـ vertices بنستكشفها بالترتيب ده: **S, A, D, B, C**.

الـ DFS الـ iterative اللي في الـ slides (اعمل pop، وبعدين شيك، وبعدين اعمل push لكل الـ neighbors) بيدي نفس الترتيب لو عمل push لكل list بالعكس، عشان أول neighbor أبجديًا يبقى فوق؛ بس الـ stack بتاعته بيبقى فيها entries أكتر، عشان بيعمل push لكل neighbor، سواء بقى explored أو لأ.

### Q5: هل الـ BFS بياخد linear time؟

> "صح ولا غلط، ووضّح إجابتك: الـ BFS هو linear time algorithm. (افتكر إن الـ algorithm بيبقى linear time algorithm لو بياخد وقت `O(N)` على inputs حجمها `N`.)"

**صح.** لو الـ graph متخزن كـ adjacency lists، الـ BFS بياخد `O(m + n)`، و`n` هو عدد الـ vertices و`m` عدد الـ edges، على افتراض إن تعليم الـ vertex بياخد `O(1)` (وده المتوقع مع hash set). كل vertex بيدخل الـ queue مرة واحدة بالكتير، والـ adjacency list بتاعة كل vertex بنوصله بنلف عليها مرة واحدة، لما يطلع من الـ queue (شوف [[Lecture 4 - Graph Algorithms#6. Breadth-first search (BFS)|الـ running time بتاع الـ BFS]]). والـ input نفسه هو الـ adjacency lists، وحجمها `N = Θ(n + m)`. يبقى الـ running time هو `O(N)`، يعني linear.

### Q6: هل الـ BFS tree بتبقى واحدة بس؟

> "صح ولا غلط، ووضّح إجابتك: أي graph ليه BFS tree واحدة بس."

**غلط.** [[Lecture 4 - Graph Algorithms#The BFS tree|الـ BFS tree]] بتحتفظ، لكل vertex، بالـ edge اللي اتكتشف من خلاله، وده بيعتمد على ترتيب الـ adjacency lists. خد الـ cycle اللي على أربع vertices، وهما `v₁, v₂, v₃, v₄`، والـ edges بتاعتها `{v₁, v₂}` و`{v₂, v₃}` و`{v₃, v₄}` و`{v₄, v₁}`، وابدأ الـ BFS من `v₁`:

| الـ list بتاعة `v₁` | اللي بيتعمله dequeue بعد `v₁` على طول | الـ `v₃` اتكتشف من | الـ edges بتاعة الـ BFS tree |
|---|---|---|---|
| `v₂, v₄` | `v₂` | `v₂` | `{v₁, v₂}` و`{v₁, v₄}` و`{v₂, v₃}` |
| `v₄, v₂` | `v₄` | `v₄` | `{v₁, v₂}` و`{v₁, v₄}` و`{v₄, v₃}` |

يعني مرتين BFS على نفس الـ graph بيدوك اتنين trees مختلفين، وترتيبين مختلفين للاستكشاف (`v₁, v₂, v₄, v₃` و`v₁, v₄, v₂, v₃`). أما الـ layers (`{v₁}` و`{v₂, v₄}` و`{v₃}`) فهي نفسها في الاتنين.

### Q7: هل أي directed graph فيه `n − 1` من الـ edges على الأقل بيبقى connected؟

> "صح ولا غلط، ووضّح إجابتك: أي directed graph فيه `n` من الـ vertices و`n − 1` من الـ edges على الأقل بيبقى connected."

**غلط.** في الـ directed graph، "connected" هنا معناها [[Lecture 4 - Graph Algorithms#2. Directed and undirected graphs|strongly connected]]: كل vertex يقدر يوصل لكل vertex تاني وهو ماشي مع اتجاه الـ edges. خد التلات vertices اللي في الـ sheet، وهما `A, B, C`، والـ directed edges اللي هي `(A, B)` و`(B, C)` و`(A, C)`. يعني `3 ≥ n − 1 = 2` من الـ edges، بس `C` مفيش منه ولا edge طالع، فمفيش path من `C` لـ `A` (ولا لـ `B`). فالـ graph ده مش strongly connected.

بس الـ graph ده لسه **weakly connected**: لو تجاهلت الاتجاهات هتلاقيه حتة واحدة. وده counterexample بيفشل في التعريفين: أربع vertices، وهما `A, B, C, D`، فيهم directed triangle هو `A → B` و`B → C` و`C → A`، ومفيش أي حاجة عند `D`. يعني `3 = n − 1` من الـ edges، بس `D` مقطوع عن الباقي بأي تعريف تستخدمه.

عدد الـ edges مش هو الاختبار الصح: المهم الـ edges رايحة فين، وفي الـ directed graph، بتشاور في أنهي اتجاه. وحتى في الـ undirected graphs، الـ `n − 1` من الـ edges دول هما بس **أقل عدد** محتاجه الـ connected graph؛ و`n − 1` من الـ edges ممكن برضه يسيبوا vertex معزول (isolated) لو الباقيين عاملين cycle.

### Q8: تحويل الـ adjacency matrix لـ adjacency lists

> "صح ولا غلط، ووضّح إجابتك: لو عندك graph فيه `n` من الـ vertices ومتخزن كـ adjacency matrix، فيه algorithm وقته `O(n²)` بيحوله لـ adjacency list representation."

**صح.** لف على الـ matrix row ورا row. وللـ vertex اللي هو `u` بتاع الـ row الحالي، ابني الـ list بتاعة `u` من كل `w` الـ entry بتاعه، `A[u][w]`، قيمته 1:

```python
def matrix_to_list(A):
    n = len(A)
    adj = [[] for _ in range(n)]
    for u in range(n):              # n rows
        for w in range(n):          # O(n) per row
            if A[u][w] == 1:
                adj[u].append(w)
    return adj

# The slides' second 4-vertex example (edges 1-3, 2-3, 2-4, 3-4), numbered from 0 here
A = [[0, 0, 1, 0],
     [0, 0, 1, 1],
     [1, 1, 0, 1],
     [0, 1, 1, 0]]
print(matrix_to_list(A))   # [[2], [2, 3], [0, 1, 3], [1, 2]]
```

كل row بياخد وقت `O(n)`، وفيه `n` من الـ rows، فالمجموع `O(n²)`. وده نفس الـ algorithm اللي في [[Lecture 4 - Graph Algorithms#Converting a matrix to adjacency lists|الـ note]].

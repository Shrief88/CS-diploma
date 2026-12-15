---
tags: [cs512, python, shortest-paths, dijkstra, greedy, negative-edges]
course: "CS512"
lecture: 5
date: 2026-12-14
source: "Lecture 5 Dijkstra.pdf"
---
# Lecture 5: Dijkstra

> [!summary] One-line version
> **Dijkstra's algorithm** finds the length of a shortest path from one starting vertex `s` to every other vertex of a graph whose edge lengths are **nonnegative**. It grows a set `X` of finished vertices one at a time, always adding the vertex reached by the crossing edge with the **smallest Dijkstra score** `len(v) + ℓ_vw`. With a heap it runs in `O((n + m) log n)`, but with **negative edge lengths** it can give wrong answers, and adding a constant to every edge does not fix that.

Previous: [[Lecture 4 - Graph Algorithms]] · Next: [[Lecture 6 - Minimum Spanning Tree]] · Problem solving: [[Lecture 5 - Problem Solving]]

> [!info] Where the material comes from
> The sections follow the slides, except that the slides on negative edge lengths, which the deck shows before the algorithm, are gathered in sections 8 and 9 after it. The practice sheet's questions 1 to 5 are worked on [[Lecture 5 - Problem Solving]]. Python code, a correctness argument, the running time analysis and a trace of the visualization graph are added; additions and slide fixes are marked in place.

---

## 1. The single-source shortest path problem

In [[Lecture 4 - Graph Algorithms]] the edges of a graph only said "these two vertices are connected". Many real graphs also carry a number on each edge: the length of a road in kilometers, the travel time between two cities, or the cost of a network link. The question then becomes: what is the cheapest way to get from one vertex to another?

Edsger W. Dijkstra developed an algorithm for this in 1956 and published it in 1959. It solves the **single-source shortest path problem**:

- **Input:** a directed graph `G = (V, E)`, a starting vertex `s ∈ V`, and a **nonnegative length** `ℓ_e` for every edge `e ∈ E`.
- **Output:** `dist(s, v)` for every vertex `v ∈ V`.

The **length of a path** is the sum of the lengths of its edges. A **shortest path** from `v` to `w` is a `v`-`w` path with the minimum length among all of them, and `dist(s, v)` is the length of a shortest `s`-`v` path. If there is no path at all from `s` to `v`, then `dist(s, v) = +∞`.

"Single-source" means one fixed starting vertex `s` and answers for all destinations at once. Throughout, `n = |V|` is the number of vertices and `m = |E|` the number of edges, as in Lecture 4.

> [!note] Two meanings of "source", and of "length"
> In the problem's name, the **source** is simply the starting vertex `s`. The term "source vertex" is also used elsewhere for a vertex of a directed graph with no incoming edges; the two meanings are unrelated, and here `s` may well have incoming edges. The slides also switch between edge **length** `ℓ_e` and edge **weight** `w(e)`: they are the same number.

Here is the graph the slides use for their first quiz and their first worked example:

```mermaid
flowchart LR
    s((s)) -->|1| v((v))
    s -->|4| w((w))
    v -->|2| w
    v -->|6| t((t))
    w -->|3| t
```

> [!question]- What are the shortest-path distances to s, v, w and t?
> `0, 1, 3, 6`. `dist(s, s) = 0` (the empty path). `v` is reached only by `s → v` (1). For `w`, the path `s → v → w` costs `1 + 2 = 3`, cheaper than the direct edge of length 4. For `t`, the options are `s → v → t` (7), `s → w → t` (7) and `s → v → w → t` (`1 + 2 + 3 = 6`), so 6 wins even though it uses the most edges.

---

## 2. Why not breadth-first search?

Breadth-first search from [[Lecture 4 - Graph Algorithms]] already computes shortest paths, in one special case: it finds the **minimum number of edges** from `s` to every vertex. That is exactly the shortest path problem when **every edge has length 1**. More generally, if every edge has the same positive length `c`, BFS still works: multiply its edge counts by `c`.

So a natural idea is to turn a longer edge into a chain of unit edges and then run BFS. An edge of length 3 becomes three edges of length 1 with two new dummy vertices in between:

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

This gives correct answers when every length is a positive integer, but it **blows up the size of the graph**. An edge of length 1,000,000 turns into a million edges. BFS runs in time linear in the size of the *expanded* graph, which can be far from linear in the size of the original graph. (It also doesn't work for a length like 2.5, or for a length of 0, which can't become a chain of unit edges.)

Dijkstra's algorithm handles the lengths directly instead. When every edge has length 1 it ends up computing exactly what BFS computes.

---

## 3. Dijkstra's algorithm

### The idea

The algorithm keeps a set `X` of vertices it has already dealt with. For each vertex `v` in `X`, `len(v)` is its final shortest-path distance. At the start `X = {s}` and `len(s) = 0`. Then `X` grows one vertex per iteration, "like a mold", until it covers every vertex reachable from `s`.

To decide which vertex joins next, look at every edge `(v, w)` that **crosses** from `X` to `V − X`: its tail `v` is in `X` and its head `w` is not. Each such edge has a **Dijkstra score**:

```text
len(v) + ℓ_vw
```

This is the length of the best path to `v` that you already know, plus one more edge to step out of `X`. The algorithm picks the crossing edge `(v*, w*)` with the **smallest** score, adds its head `w*` to `X`, and sets `len(w*)` to that score. A vertex gets its finite `len` value at the same moment it joins `X`.

### The slides' pseudocode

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

When no edge crosses from `X` to `V − X`, the loop stops. Every vertex still outside `X` cannot be reached from `s`, and its `len` stays `+∞`.

> [!tip] Dijkstra is a greedy algorithm
> Each iteration makes the choice that looks best right now (the smallest score) and never revisits it, just like the greedy algorithms of [[Lecture 3 - Greedy Algorithms]]. Section 6 explains why this greedy choice is safe when no edge length is negative, and section 8 shows how it goes wrong when some are.

---

## 4. A first example

Run the algorithm on the graph from section 1, starting at `s`.

| Iteration | `X` before | Crossing edges and their scores | Chosen | New `len` |
|---|---|---|---|---|
| Start | | | | `len(s) = 0` |
| 1 | `{s}` | `(s,v)`: 0 + 1 = **1**, `(s,w)`: 0 + 4 = 4 | `(s,v)` | `len(v) = 1` |
| 2 | `{s, v}` | `(s,w)`: 0 + 4 = 4, `(v,w)`: 1 + 2 = **3**, `(v,t)`: 1 + 6 = 7 | `(v,w)` | `len(w) = 3` |
| 3 | `{s, v, w}` | `(v,t)`: 1 + 6 = 7, `(w,t)`: 3 + 3 = **6** | `(w,t)` | `len(t) = 6` |
| End | `{s, v, w, t}` | none | | |

The algorithm stops with `len(s) = 0`, `len(v) = 1`, `len(w) = 3` and `len(t) = 6`, matching the answers from section 1.

Notice iteration 2: the edge `(s, w)` was already crossing in iteration 1 with score 4, but the algorithm waited, and by then it had found the cheaper route through `v`. Delaying every decision until a vertex has the smallest score is what makes the answers come out right.

---

## 5. Tracing with tentative distances

Rescanning every crossing edge in every iteration is slow to do by hand. The slides' second example uses an equivalent bookkeeping: every vertex outside `X` carries a **tentative distance**, the smallest score of any crossing edge that points to it. The recipe:

1. **Start:** `d(s) = 0`, `d(v) = ∞` for every other vertex, and no vertex is permanent yet.
2. If every vertex is permanent, or the smallest tentative distance among the non-permanent vertices is `∞`, **stop**: the remaining vertices can't be reached from `s`, and they stay out of `X`. Otherwise make the non-permanent vertex with the smallest tentative distance permanent (add it to `X`).
3. For each edge `(u, w)` leaving the vertex `u` you just made permanent, with `w` not yet permanent, update `d(w) = min{ d(w), d(u) + ℓ_uw }`. This update is called **relaxing** the edge. Then go back to step 2.

Because a tentative distance is the minimum score over the crossing edges into that vertex, the smallest tentative distance is the smallest Dijkstra score, so both views add the same vertex with the same value.

> [!note] What the slides' labels mean
> The slides write a pair next to each vertex: the first entry is the current distance, the second is **t** (tentative, may still drop) or **p** (permanent, final; the vertex is in `X`). So `(∞, t)` means "not reached yet" and `(7, p)` means "final distance 7". The practice sheet writes the same information as a table with columns `known` (T for permanent), `d_v` (the distance) and `p_v` (the previous vertex on the best path found so far).

The slides' graph has six vertices; find the shortest paths from vertex 1:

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

Each row shows the distances right after the vertex in the second column becomes permanent and its outgoing edges are relaxed. A bold value is permanent.

| Step | Made permanent | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| Start | | 0 | ∞ | ∞ | ∞ | ∞ | ∞ |
| 1 | 1 (distance 0) | **0** | 7 | 9 | ∞ | ∞ | 14 |
| 2 | 2 (distance 7) | **0** | **7** | 9 | 22 | ∞ | 14 |
| 3 | 3 (distance 9) | **0** | **7** | **9** | 20 | ∞ | 11 |
| 4 | 6 (distance 11) | **0** | **7** | **9** | 20 | 20 | **11** |
| 5 | 4 (distance 20) | **0** | **7** | **9** | **20** | 20 | **11** |
| 6 | 5 (distance 20) | **0** | **7** | **9** | **20** | **20** | **11** |

The updates in each step:

- **Step 1**, from vertex 1: `d2 = min{∞, 0 + 7} = 7`, `d3 = min{∞, 0 + 9} = 9`, `d6 = min{∞, 0 + 14} = 14`. Vertex 2 has the smallest tentative distance.
- **Step 2**, from vertex 2: `d3 = min{9, 7 + 10} = 9` (no change), `d4 = min{∞, 7 + 15} = 22`. Vertex 3 is next.
- **Step 3**, from vertex 3: `d4 = min{22, 9 + 11} = 20`, `d6 = min{14, 9 + 2} = 11`. Vertex 6 is next.
- **Step 4**, from vertex 6: `d5 = min{∞, 11 + 9} = 20`. Vertices 4 and 5 tie at 20.
- **Step 5**, from vertex 4: `d5 = min{20, 20 + 6} = 20` (no change). The tie can be broken either way; the final distances are the same.

Final distances from vertex 1: `0, 7, 9, 20, 20, 11` for vertices 1 to 6.

**Slide fix:** the slides write the old value as `1` in `d2 = min{1, 0+7}`, `d3 = min{1, 0+9}`, `d6 = min{1, 0+14}` and `d5 = min{1, 11+9}`; it should be `∞`, since none of these vertices had been reached yet. On the step from vertex 2 they also write `d6 = min{1, 7+15} = 22`, which is really the update of vertex 4: `d4 = min{∞, 7 + 15} = 22`.

Distances alone don't tell you the route. To recover it, remember for each vertex the vertex it was last improved from (the sheet's `p_v`). Here vertex 6 was improved from 3, and 3 from 1, so the shortest path to 6 is `1 → 3 → 6` of length 11. Vertex 5 was improved from 6, giving `1 → 3 → 6 → 5` of length 20.

> [!question]- Trace it: which path does the algorithm find to vertex 4, and in which step does vertex 4 get its final predecessor?
> `1 → 3 → 4`, of length `9 + 11 = 20`. In step 2 vertex 4 is first reached from vertex 2 (`d4 = 22`, predecessor 2). In step 3 relaxing `(3, 4)` lowers it to 20 and changes the predecessor to 3, and nothing later improves it.

---

## 6. Why the greedy choice is correct (added)

The argument is an induction over the iterations. The claim: **every vertex `v` in `X` has `len(v) = dist(s, v)`, and some `s`-`v` path of that length uses only vertices in `X`**. It holds at the start, when `X = {s}`, `len(s) = 0`, and the empty path stays at `s`.

Now take the moment when `w*` joins `X` with `len(w*) = len(v*) + ℓ_v*w*`, the smallest score among all crossing edges. Two things need checking.

First, `len(w*)` is the length of a real path: by the claim, there is an `s ⇝ v*` path of length `len(v*)` that stays inside `X`. Since `w*` is outside `X`, that path doesn't visit `w*`, so following it with the edge `v* → w*` gives a genuine `s`-`w*` path of length `len(w*)`, and it uses only vertices of `X` plus `w*`. So `dist(s, w*) ≤ len(w*)`.

Second, no `s`-`w*` path is shorter. Any such path `P` starts inside `X` and ends outside it, so somewhere it uses a crossing edge `(y, z)` for the first time. Split `P` there:

```text
s ⇝ y   →   z ⇝ w*
(inside X)  (crossing edge)  (the rest)
```

- The part `s ⇝ y` costs at least `dist(s, y) = len(y)`, by the claim for `y ∈ X`.
- Adding the crossing edge gives at least `len(y) + ℓ_yz`, which is at least the minimum score, `len(w*)`.
- The rest `z ⇝ w*` adds edge lengths that are **all ≥ 0**.

So `P` costs at least `len(w*)`, which means `len(w*) = dist(s, w*)`. Together with the path from the first point, which lies inside the new `X`, the claim still holds after `w*` joins `X`.

That last step is the only place the proof uses nonnegative lengths, and it is exactly what breaks in section 8: with a negative edge after the crossing edge, a path that looked more expensive at the boundary can become cheaper later.

> [!tip] The mold only grows outward
> Think of `X` as a puddle spreading from `s`. With nonnegative lengths, walking further never makes a path cheaper, so the first time the puddle reaches a vertex, it has arrived by the cheapest route.

---

## 7. Implementation and running time

The graph is stored as an adjacency list (Lecture 4): a dictionary that maps each vertex to a list of `(neighbor, length)` pairs. The slides' visualization shows the same idea as an array of linked lists, and also as an adjacency matrix where the entry in row `u`, column `w` is the length of edge `(u, w)`. In a weighted matrix an absent edge needs its own marker, such as `∞`; writing 0 would look like an edge of length 0.

### Straight from the pseudocode

The slides give only pseudocode, so the Python code in this section is ours. This first version follows the pseudocode line by line; `dist` plays the role of `len` (which is a built-in name in Python).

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

It is correct but slow: setting up `dist` costs `O(n)`, the main loop makes up to `n − 1` successful additions plus one final scan that finds no crossing edge, and each of these at most `n` scans may look at all `m` edges, so it takes `O(n + n · m)` time (the `n` term matters only when there are almost no edges).

### With a heap

The slides give the running time as `O((n + m) log n)`. You get it (as an upper bound, see below) by keeping the tentative distances from section 5 in a **min-heap** (a priority queue that returns its smallest item in `O(log size)` time; Python's `heapq`):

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

How the code works:

- Each heap entry is a tuple `(distance, vertex)` with the distance first, so `heapq` orders the entries by distance and `heappop` returns the vertex with the smallest tentative distance. On a distance tie it compares the vertex labels, so the labels must be comparable with each other (all numbers or all strings, not a mix like `1` and `'a'`).
- `heapq` has no "decrease this key" operation, so when a distance improves the code simply pushes a new entry. The old, larger entry stays in the heap and is skipped when it comes out, because its vertex is already in `done`.
- The check `w not in done` never relaxes an edge into a finished vertex, just as the pseudocode only looks at edges leaving `X`. With nonnegative lengths such an update could never succeed anyway.
- `path_to` stops when it reaches `prev = None`, so `None` can't be used as a vertex label.

Where the time goes:

- Setting up `dist` and `prev` costs `O(n)`.
- Each vertex enters `done` once, and its adjacency list is scanned once then, so there are at most `m` relaxations in total.
- Each successful relaxation pushes one entry, plus the starting entry, so there are at most `m + 1` pushes and at most `m + 1` pops. The heap never holds more than `m + 1` entries, so each push or pop costs `O(log(m + 2))` (the `+ 2` only keeps the formula meaningful for `m = 0` or `1`, where each operation is `O(1)`).
- Total: `O(n + m log m)`, reading `m log m` as 0 when `m < 2`.

### How many edges can a graph have?

The slides' quiz asks for the maximum number of edges in a graph with no self-loops and no parallel edges (every pair of vertices is joined at most once, as in a complete graph). The slides call the number of vertices `v`; here it is our `n`:

| Graph | Maximum edges |
|---|---|
| Undirected | `n(n − 1)/2` (the same bound as in [[Lecture 4 - Graph Algorithms]]) |
| Directed | `n(n − 1)` |

> [!note] Slide fix
> The quiz says "a graph without cycles", but its answers count the edges of a **complete** graph, which is full of cycles. The intended condition is "no self-loops and no parallel edges". (A truly cycle-free undirected graph has at most `n − 1` edges.)

This bound connects the heap's `O(n + m log m)` to the slides' `O((n + m) log n)`. Without parallel edges `m ≤ n²`, so `log m ≤ 2 log n`, which gives `log m = O(log n)` and

```text
O(n + m log m)  ⊆  O(n + m log n)  ⊆  O((n + m) log n)
```

The converse does not hold: a graph can have many vertices and only a few edges, so `log n` is not `O(log m)` in general. The slides' bound is a valid upper bound, slightly looser than the first one.

### Undirected graphs

The slides' visualization graph is undirected:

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

Its adjacency matrix is symmetric, since each edge appears in row `u`, column `w` and in row `w`, column `u` (`∞` marks a missing edge):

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

Dijkstra works on an undirected graph with nonnegative lengths if you treat each edge `{u, w}` as two directed edges `(u, w)` and `(w, u)` with the same length, which is what an undirected adjacency list already does:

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

> [!question]- Trace it: in which order do the vertices become permanent from vertex 0, and with which distances?
> Each row shows the distances after the vertex in the first column is made permanent and its edges are relaxed (the 2-5 tie is broken toward the smaller label; the other order gives the same distances).
>
> | Permanent | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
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
> Vertex 6 ends at 4 via `0 → 1 → 5 → 6`; the routes through 1 or 2 alone cost 7.

---

## 8. Negative edge lengths

The problem statement demands `ℓ_e ≥ 0`. The slides show what goes wrong without it.

### A bad example for Dijkstra

```mermaid
flowchart LR
    s((s)) -->|1| v((v))
    v -->|"-5"| t((t))
    s -->|"-2"| t
```

The shortest `s`-`t` path is `s → v → t` with length `1 + (−5) = −4`. Dijkstra starts with `X = {s}`, `len(s) = 0`, and compares the scores of `(s, v)`, `0 + 1 = 1`, and `(s, t)`, `0 + (−2) = −2`. The second is smaller, so `t` joins `X` with `len(t) = −2` and is never revisited. Then `v` joins with `len(v) = 1`, and the algorithm stops with the wrong answer `len(t) = −2`.

The proof in section 6 assumed that the part of a path after the crossing edge adds nothing negative. Here the path through `v` looked more expensive at the boundary (1 against −2), then became cheaper by taking the edge of length −5.

The slides' second example: vertices `s, v, w` with edges `(s, v)` of length 3, `(s, w)` of length 2 and `(v, w)` of length −2. Here and below, "Dijkstra computes" means the slides' pseudocode (or the heap version from section 7, which gives the same values because it never updates a finished vertex).

```mermaid
flowchart LR
    s((s)) -->|3| v((v))
    s -->|2| w((w))
    v -->|"-2"| w
```

> [!question]- What does Dijkstra compute as the length of a shortest s-w path, and what is the correct answer?
> Dijkstra computes **2**, the correct answer is **1**. In the first iteration `(s, w)` scores 2 and `(s, v)` scores 3, so `w` joins with `len(w) = 2`. The path `s → v → w` costs `3 + (−2) = 1`, but by the time `v` is added, `w` is already final.

A negative edge does not *always* produce a wrong answer: on some graphs the algorithm happens to pick vertices in a safe order. But nothing guarantees it, which is why the slides' rule is **don't use Dijkstra's algorithm when some edge lengths are negative**.

The slides ask a quiz question about this: you want a profitable sequence of financial transactions that involves both buying and selling, which corresponds to a shortest path in a graph whose edge lengths are both positive and negative. Is Dijkstra's algorithm the best tool? No: with negative edge lengths it can return wrong distances, so you need a different algorithm (section 9).

### A bogus reduction: adding a constant

A tempting fix: add a big enough constant to every edge so that all lengths become nonnegative, then run Dijkstra. In the bad example the smallest length is −5, so the slides add 5:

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

| Path | Edges | Original length | Length after adding 5 |
|---|---|---|---|
| `s → v → t` | 2 | **−4** (shortest) | 6 + 0 = 6 |
| `s → t` | 1 | −2 | **3** (shortest) |

The shortest path changed. Adding a larger constant doesn't help: with 6, the lengths become 7, 1 and 4 (all positive), and `s → v → t` costs 8 against 4 for `s → t`, so the order still flips. Adding `c` to every edge adds `k · c` to a path with `k` edges, so paths with more edges are penalized more. Different paths from one vertex to another can have different numbers of edges, so their order is not guaranteed to survive, and you can't reduce the general problem to the nonnegative case this way.

> [!warning] "Shift all weights up" changes the answer
> Adding a constant to every edge is guaranteed to preserve shortest paths when every candidate path has the same number of edges; otherwise the order between paths can flip. On an exam, refute the idea with a counterexample like the one above: two paths with different edge counts whose order flips.

---

## 9. Negative cycles and a dynamic programming idea

Negative edges are not hopeless; they need a different algorithm. The slides' graph below has one negative edge, `a → e` with length −2:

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

Its shortest distances are still well defined: `dist(s) = 0`, `dist(b) = 5`, `dist(a) = 8`, `dist(e) = 6` through `s → b → a → e` (`5 + 3 − 2`, cheaper than `s → b → e` at 13), `dist(d) = 12` through `a`, and `dist(f) = 11` through `e`.

### Negative cycles

Now change the length of `a → e` to −6. The cycle `b → a → e → b` has total length `3 + (−6) + 2 = −1`. Every trip around it makes a route 1 cheaper, so the route to `d`

```text
s → b → a → e → b → a → d
```

is cheaper than `s → b → a → d`, and going around the cycle again is cheaper still, without end. A **path** visits each vertex at most once; a **walk** may repeat vertices and edges. This route repeats `b` and `a`, so it is a walk. When a **negative cycle** is reachable from `s`, every vertex reachable from any such cycle (here `b`, `a`, `e`, `d` and `f`) has no shortest distance: there is always a cheaper walk, so its distance is unbounded below. Vertices that the cycle can't reach keep normal distances; `dist(s, s)` is still 0, because no edge leads back into `s`.

### The dynamic programming idea (a look ahead)

If no negative cycle is reachable from `s`, a shortest path never needs to repeat a vertex (going around a cycle of length ≥ 0 can't help). So it visits each vertex at most once and has **at most `n − 1` edges**. The slides use this to set up a **dynamic programming** solution: solve small subproblems first, store their answers in a table, and build larger answers from them. A later lecture develops it as the Bellman-Ford algorithm:

- For `0 ≤ i ≤ n − 1` and every vertex `z`, let `D(i, z)` be the length of a shortest **walk** from `s` to `z` that uses **at most `i` edges** (the recurrence below doesn't stop a route from repeating a vertex).
- **Base case:** `D(0, s) = 0`, and `D(0, z) = ∞` for `z ≠ s` (with zero edges you can only be at `s`).
- **For `i ≥ 1`:** a shortest walk with at most `i` edges either uses at most `i − 1` edges, or ends with some edge `(y, z)`:

```text
D(i, z) = min{ D(i − 1, z),  min over edges (y, z) of  D(i − 1, y) + w(y, z) }
```

On the graph above (with `a → e` of length −2): `D(1, b) = 5` (the edge `s → b`), `D(2, a) = D(1, b) + 3 = 8`, and `D(2, e) = 5 + 8 = 13` through `s → b → e`. One more edge allows the route through `a`: `D(3, e) = min{13, D(2, a) + (−2)} = 6`.

If no negative cycle is reachable from `s`, repeating a vertex never helps, so the shortest walks with at most `n − 1` edges are as short as the shortest paths, and `D(n − 1, z) = dist(s, z)` for every vertex `z`. With a negative cycle this breaks: with `a → e` changed to −6, `D(4, b) = 4` through the walk `s → b → a → e → b`, below the path length 5. This approach never commits to a vertex early, which is why negative edges don't break it.

> [!note] Slide fix
> The slide that states the `O((n + m) log n)` running time is titled "Shortest path algorithms using DP" and shows the graph above, which has a negative edge. The running time belongs to Dijkstra (section 7); the dynamic programming idea is the one in this section, for graphs where Dijkstra can't be trusted. On this particular graph Dijkstra happens to return the right distances, but that is luck, not a guarantee.

---

## Cheat sheet

- **Problem:** directed `G = (V, E)`, start `s`, lengths `ℓ_e ≥ 0`. Output `dist(s, v)` for every `v` (`+∞` if unreachable). Path length = sum of its edge lengths. `n = |V|`, `m = |E|`.
- **BFS** solves the special case where every edge has length 1 (or the same positive length). Splitting positive integer lengths into unit edges is correct but blows up the graph.
- **Dijkstra:** `X = {s}`, `len(s) = 0`. While some edge `(v, w)` has `v ∈ X`, `w ∉ X`: pick the one with the smallest **Dijkstra score** `len(v) + ℓ_vw`, add `w` to `X`, set `len(w)` to that score.
- **By hand:** `d(s) = 0`, others `∞`. Make the smallest tentative vertex permanent (stop when that value is `∞` or all are permanent), then relax its outgoing edges: `d(w) = min{d(w), d(u) + ℓ_uw}`. Record `p_v` (the vertex it was improved from) to rebuild paths. Ties can go either way.
- **Correctness:** greedy, by induction on `X`; a vertex's `len` is final when it joins `X`, because any other path crosses out of `X` at a score ≥ the minimum and then only adds lengths ≥ 0.
- **Running time:** literal pseudocode `O(n + n · m)`; with a lazy min-heap `O(n + m log m)`, which is within the slides' `O((n + m) log n)` because `m ≤ n(n − 1)` (directed, simple) gives `log m = O(log n)`.
- **Max edges, no self-loops or parallel edges:** undirected `n(n − 1)/2`, directed `n(n − 1)`.
- **Undirected graphs:** treat each edge as two directed edges with the same length.
- **Negative edges:** Dijkstra may return wrong distances (`s→v` 1, `v→t` −5, `s→t` −2 gives `len(t) = −2` instead of −4). Don't use it.
- **Adding a constant** to all edges penalizes paths by `k · c` for `k` edges, so the shortest path can change. Not a valid fix.
- **Negative cycle** reachable from `s`: walking around it lowers the length forever, so vertices reachable from the cycle have no shortest distance (others are unaffected). Without one, shortest paths have at most `n − 1` edges and `D(i, z) = min{D(i−1, z), min_y D(i−1, y) + w(y, z)}` (Bellman-Ford, later).

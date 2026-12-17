---
tags: [cs512, python, shortest-paths, bellman-ford, negative-edges, negative-cycles, dynamic-programming]
course: "CS512"
lecture: 7
date: 2026-12-15
source: "Lecture 7 Bellman-Ford.pdf"
---
# Lecture 7: Bellman-Ford

> [!summary] One-line version
> The **Bellman-Ford algorithm** solves the single-source shortest path problem even when some edge weights are **negative**. It **relaxes every edge `|V| − 1` times**, which is enough because a shortest path never needs more than `|V| − 1` edges, and then makes **one extra pass**: if any edge can still be relaxed, a **negative cycle** is reachable from the source. The usual running time is `O(V · E)`, where `V` is the number of vertices and `E` is the number of edges.

Previous: [[Lecture 6 - Minimum Spanning Tree]] · Next: [[Lecture 8 - Complexity]] · Problem solving: [[Lecture 7 - Problem Solving]]

> [!info] Where the material comes from
> The sections follow the slides, with the practice sheet's two exercises and three discussion questions worked on [[Lecture 7 - Problem Solving]] as Q1 to Q5. Python code, a correctness argument, full pass-by-pass trace tables and the running time analysis are added; additions and slide fixes are marked in place. The slides write both `d[v]`/`parent[v]` and `dist[v]`/`prev[v]`; these notes write `dist[v]` and `parent[v]`.

---

## 1. The shortest path problem, again

[[Lecture 5 - Dijkstra]] solved this problem for graphs whose edge weights are all nonnegative. The definitions stay the same:

- The **weighted path length** (or **cost**) of a path is the sum of the weights of all the edges (links) on it.
- The **single-source shortest path problem** asks for the minimum cost from a source `s` to every vertex of a weighted, directed graph `G`. In pseudocode, the vertex and edge sets are `V` and `E`. In running-time bounds, `V` and `E` are their sizes.

What changes is that weights may now be **negative**. A negative weight can model a gain instead of a cost: a refund, a profitable trade, or energy recovered going downhill.

Lecture 5 showed that Dijkstra can fail here. In the graph `s → v` (1), `v → t` (−5), `s → t` (−2), Dijkstra finalizes `t` at −2 because −2 looks cheaper than 1 at the start, and never comes back to see that `s → v → t` costs `1 + (−5) = −4`. Dijkstra trusts a vertex's distance the moment it picks it. Bellman-Ford never trusts any distance early: it keeps improving every estimate until no improvement is possible.

| | Bellman-Ford | Dijkstra |
|---|---|---|
| Negative edge weights | works | can give wrong answers |
| Distributed implementation | exchanges estimates between neighbors | coordinates the global minimum selection |
| Typical worst-case time | `O(V · E)` for `E ≥ 1` | `O((V + E) log V)` with a heap |

Section 9 compares how the two algorithms work.

> [!note] Slide wording
> The slides' line "Time complexity: The Bellman-Ford algorithm is higher than Dijkstra's algorithm" means its **running time** is higher, not that it does anything more.

---

## 2. Relaxation

Both algorithms keep, for every vertex `v`, an estimate `dist[v]`: the length of the best path from `s` to `v` found **so far**. At the start `dist[s] = 0` and every other estimate is `∞` (no path found yet). Each vertex also remembers `parent[v]`, the vertex just before `v` on that best path, so the path itself can be rebuilt later.

The only way an estimate changes is by **relaxing** an edge `(u, v)` with weight `w(u, v)`:

```text
Relax(u, v, w)
    if dist[v] > dist[u] + w(u, v)
        dist[v] := dist[u] + w(u, v)
        parent[v] := u
```

In words: "I know a way to reach `u` that costs `dist[u]`. Taking the edge `u → v` afterwards reaches `v` for `dist[u] + w(u, v)`. If that is cheaper than the best way to `v` I know, use it." Lecture 5's update `d(w) = min{d(w), d(u) + ℓ_uw}` is the same step.

For example, if `dist[u] = 6`, `dist[v] = 11` and `w(u, v) = −2`, relaxing `(u, v)` sets `dist[v] = 4` and `parent[v] = u`. If `dist[u] = ∞`, nothing happens: `∞ + w` is still `∞`, which is not smaller than anything.

> [!tip] Why relaxing can never go wrong
> Every finite `dist[v]` is the length of an actual route from `s` to `v` (the route to `u`, then the edge `(u, v)`). So relaxation only ever replaces one real route by a cheaper real route. When no negative cycle is reachable from `s`, no real route beats the shortest path, so `dist[v]` can never drop below the true distance, no matter how many times or in what order you relax.

Dijkstra processes each reachable vertex once. Its order relies on the fact that extending a path by a nonnegative edge cannot lower the cost so far. Bellman-Ford drops the careful order and simply relaxes **every** edge, over and over.

---

## 3. The algorithm

The slides give the algorithm twice. The first version uses the `Relax` step above:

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

> [!note] Slide fix
> The slide's line 5 reads "for each vertex v ∈ u.adj", which leaves `u` undefined. The check has to look at **every edge** `(u, v) ∈ E`, as the slides' second version (below) does.

The second version spells out the initialization. The slide stops at the failure case, so the success return is filled in below. The slides highlight its three parts one at a time: lines 1 to 4 **initialize all the distances**, lines 5 to 9 **iterate over all edges and apply the update rule** (relax) `|V| − 1` times, and lines 10 to 12 **check for negative cycles**.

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

One run of the inner loop over all edges is called a **pass** (the slides also say **iteration**). You can scan the edges in any order. When the cycle check succeeds, the final distances agree across orders. Intermediate estimates, and the parents selected for equally cheap paths, can differ.

### In Python (added)

Storing the graph as a list of `(u, v, w)` triples (an **edge list**) matches the algorithm, which only ever walks over all edges:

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

Call `path_to` only when `ok` is True and the target distance is finite. An unreachable target has no parent, so the helper would return only that target. After a failed cycle check, following parents can loop indefinitely. The next section traces exactly this graph and edge order.

---

## 4. A worked example

The slides' first example has five vertices and ten edges, with source `s`:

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

Every pass examines the edges in this order:

```text
(t, x), (t, z), (x, t), (y, x), (y, t), (y, z), (z, x), (z, s), (s, t), (s, y)
```

There are five vertices, so the algorithm makes four passes. Each entry below is `dist, parent` at the end of a pass. The source stays at distance 0 with no parent.

| After | `s` | `t` | `x` | `y` | `z` |
|---|---|---|---|---|---|
| Initialization | 0 | ∞, nil | ∞, nil | ∞, nil | ∞, nil |
| Pass 1 | 0 | 6, s | ∞, nil | 7, s | ∞, nil |
| Pass 2 | 0 | 6, s | 4, y | 7, s | 2, t |
| Pass 3 | 0 | **2, x** | 4, y | 7, s | 2, t |
| Pass 4 | 0 | 2, x | 4, y | 7, s | **−2, t** |

What happens inside each pass (added; the slides show only the state after each pass):

- **Pass 1.** The first eight edges all leave a vertex whose `dist` is `∞`, so nothing changes. Only the last two edges leave `s`: `t = 0 + 6 = 6` and `y = 0 + 7 = 7`.
- **Pass 2.** `(t, x)`: `x = 6 + 5 = 11`. `(t, z)`: `z = 6 − 4 = 2`. `(x, t)`: `11 − 2 = 9`, not better than 6. `(y, x)`: `7 − 3 = 4 < 11`, so `x = 4` with parent `y`. No other edge improves anything. Note that `x` was 11 for a moment in the middle of the pass.
- **Pass 3.** `(x, t)`: `4 − 2 = 2 < 6`, so `t = 2` with parent `x`. Nothing else improves.
- **Pass 4.** `(t, z)`: `2 − 4 = −2 < 2`, so `z = −2`. Nothing else improves.

The check after pass 4 finds no edge that can still be relaxed (for example `(z, x)` gives `−2 + 7 = 5`, not below 4, and `(z, s)` gives `0`, not below 0), so the algorithm returns True. Following the parent pointers back from `z` gives `z ← t ← x ← y ← s`, so the shortest path to `z` is `s → y → x → t → z` with cost `7 − 3 − 2 − 4 = −2`. The parent pointers together form the **shortest-path tree** `s → y → x → t → z`.

> [!question]- Trace it: in pass 2, why does `t` stay at 6 even though `(x, t)` is examined right after `x` gets a value?
> When `(x, t)` is examined, `x` is still 11 (it only drops to 4 later in the same pass, at `(y, x)`), and `11 − 2 = 9` is not below 6. By the time `x = 4`, the edge `(x, t)` has already been passed, so the improvement `4 − 2 = 2` has to wait for pass 3.

---

## 5. Why `|V| − 1` passes are enough

Two facts give the answer.

**Fact 1: a shortest path has at most `|V| − 1` edges.** If no negative cycle is reachable from `s`, a shortest path never needs to repeat a vertex: going around a cycle of total weight ≥ 0 can't make a route cheaper. A path that visits each of the `|V|` vertices at most once has at most `|V| − 1` edges. This is the observation [[Lecture 5 - Dijkstra]] used to set up its dynamic programming look-ahead.

**Fact 2: pass `k` gives the correct distance to each vertex with a shortest path of at most `k` edges.** Assume no negative cycle is reachable from `s`. Take a shortest path `s = v0 → v1 → ... → vk`. Each prefix is shortest to its endpoint, since a cheaper prefix would give a cheaper route to `vk`. Pass 1 relaxes every edge, including `(v0, v1)`, so after it `dist[v1]` is correct. Pass 2 relaxes `(v1, v2)` with the correct `dist[v1]`, so after it `dist[v2]` is correct, and so on along the path. After pass `k`, `dist[vk]` is correct. Relaxation never pushes an estimate below the true distance (the tip in section 2), so a correct value stays correct.

After `|V| − 1` passes, all shortest distances are correct. With a favorable edge order, a whole path can be found in a single pass.

### The slides' second example: counting edges

The slides use this graph, source `S`, to make the point concrete:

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

How many edges does the shortest path from `S` use?

| To | Shortest path | Cost | Edges |
|---|---|---|---|
| `A` | `S → G → F → A` | `8 + 1 − 4 = 5` | 3 |
| `B` | `S → G → F → A → E → B` | `5 + 2 − 2 = 5` | 5 |
| `D` | `S → G → F → A → E → B → C → D` | `5 + 1 + 3 = 9` | 7 |

The direct edge `S → A` costs 10, but the 3-edge path costs 5. A path with more edges can be cheaper even if all weights are nonnegative. Here the negative edge `F → A` lets a route that already costs 9 drop to 5. It is that possible decrease which breaks Dijkstra’s guarantee.

The slides then run the algorithm **iteration by iteration**, where each iteration computes the new values from the values at the end of the previous iteration (section 6 explains this convention):

| Iteration | `S` | `A` | `B` | `C` | `D` | `E` | `F` | `G` |
|---|---|---|---|---|---|---|---|---|
| 0 | 0 | ∞ | ∞ | ∞ | ∞ | ∞ | ∞ | ∞ |
| 1 | 0 | 10 | ∞ | ∞ | ∞ | ∞ | ∞ | 8 |
| 2 | 0 | 10 | ∞ | ∞ | ∞ | 12 | 9 | 8 |
| 3 | 0 | **5** | 10 | ∞ | ∞ | 8 | 9 | 8 |
| 4 | 0 | 5 | 6 | 11 | ∞ | 7 | 9 | 8 |
| 5 | 0 | 5 | **5** | 7 | 14 | 7 | 9 | 8 |
| 6 | 0 | 5 | 5 | 6 | 10 | 7 | 9 | 8 |
| 7 | 0 | 5 | 5 | 6 | **9** | 7 | 9 | 8 |

`A` has its correct distance at iteration 3, `B` at iteration 5 and `D` at iteration 7, matching the edge counts in the previous table. With `|V| = 8` vertices the algorithm stops after `|V| − 1 = 7` iterations, which is exactly when the 7-edge path to `D` is found. Fewer iterations would leave `D` wrong.

> [!question]- Trace it: where does `E = 12` at iteration 2 come from, and why does it drop to 8 at iteration 3?
> At iteration 2, `E` is reached from `A = 10` (iteration 1's value) by `A → E`: `10 + 2 = 12`. At iteration 3, `F = 9` (iteration 2's value) gives `F → E`: `9 − 1 = 8`. At iteration 4 the improved `A = 5` gives `5 + 2 = 7`, the final value.

---

## 6. Two ways to fill in a trace table

The two examples above follow different conventions, and the practice sheet follows the second one, so it is worth seeing both.

- **In place** (the pseudocode, and the first example). A relaxation uses the **current** `dist[u]`, even if `u` was improved earlier in the same pass. Results depend on the edge order: in pass 2 of section 4, `(t, x)` set `x = 11`, and the very next edges in the same pass already used that 11 (`(x, t)` checked `11 − 2 = 9`).
- **Round by round** (the slides' second example and the practice sheet's answer key). Pass `k` computes every new value from the values at the end of pass `k − 1`. The edge order doesn't matter, and after pass `k`, `dist[v]` is the cheapest cost to `v` using **at most `k` edges**. Lecture 5 writes this recurrence as `D(i, z)`.

Both use up to `|V| − 1` passes. When no negative cycle is reachable, they give the same final distances. In place can use a value as soon as it changes, so it often settles sooner. On the second example, scanning the edge list in the order shown in the code below gives the in-place version every final value after pass 1.

This Python trace helper copies the previous distances once per round and prints the updated row. The full algorithm’s separate negative-cycle check is shown in section 3.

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

> [!warning] Say which convention your table uses
> A pass-by-pass table from the in-place pseudocode and one from the round-by-round convention can differ in the middle rows, and both are correct. The practice sheet's answer key uses round by round ("using the distances from the previous pass"), so fill in exam tables that way unless the question gives an edge order and asks you to follow the pseudocode. When no negative cycle is reachable, the final distances agree.

---

## 7. Negative cycles

A **negative cycle** is a cycle whose edge weights add up to less than 0. The slides ask: what is the shortest path from `A` to `E` in this graph?

```mermaid
flowchart LR
    A((A)) -->|1| B((B))
    A -->|10| C((C))
    B -->|1| D((D))
    C -->|"-10"| D
    D -->|5| E((E))
    E -->|3| C
```

The cycle `C → D → E → C` costs `−10 + 5 + 3 = −2`. The route `A → B → D → E` costs 7, but going on around the cycle, `E → C → D → E`, lowers it to 5, another lap to 3, and so on without end. There is **no shortest path** to `C`, `D` or `E`: every route can be beaten by one more lap. `A` and `B` are not reachable from the cycle, so their distances (0 and 1) are still fine.

### How the extra pass detects it

When there is no reachable negative cycle, section 5 guarantees all shortest distances after `|V| − 1` passes, so **no edge can be relaxed any more**: `dist[v] ≤ dist[u] + w(u, v)` holds for every edge. That is what the last loop of the pseudocode checks. If some edge still improves a distance, the distances can't be final shortest distances, so a negative cycle reachable from `s` must exist, and the algorithm returns False.

By the time of the extra check, every reachable vertex has a finite estimate. A simple path reaches it using at most `|V| − 1` edges, and each pass can propagate an estimate along one more edge. To see why the check always catches a reachable negative cycle, suppose a reachable cycle `v0 → v1 → ... → vk = v0` passed the check, so `dist[vi] ≤ dist[v(i−1)] + w(v(i−1), vi)` for every edge of the cycle. Adding these `k` inequalities, each `dist` value appears once on each side and cancels, leaving `0 ≤` (total weight of the cycle). So the cycle is not negative. In other words, a negative cycle always leaves at least one of its edges relaxable.

Running the in-place algorithm on the graph above with source `A` and the edges in the listed order (`A → B`, `A → C`, `B → D`, `C → D`, `D → E`, `E → C`):

| After | `A` | `B` | `C` | `D` | `E` |
|---|---|---|---|---|---|
| Initialization | 0 | ∞ | ∞ | ∞ | ∞ |
| Pass 1 | 0 | 1 | 8 | 0 | 5 |
| Pass 2 | 0 | 1 | 6 | −2 | 3 |
| Pass 3 | 0 | 1 | 4 | −4 | 1 |
| Pass 4 | 0 | 1 | 2 | −6 | −1 |

`C`, `D` and `E` drop by 2 (the cycle's weight) every pass and never settle. In the check, `(C, D)` gives `2 − 10 = −8 < −6`, so the algorithm returns False.

If the source cannot reach a negative cycle, every vertex on the cycle stays at `∞`. Its edges cannot improve a distance, so the check leaves that cycle undetected. In an undirected graph, a reachable edge of negative weight can be traversed in both directions, lowering the cost every time you go across and back.

> [!warning] Negative edge is not negative cycle
> A graph can have negative edges and no negative cycle: then shortest paths exist and Bellman-Ford finds them (sections 4 and 5). Only a negative **cycle** reachable from `s` makes shortest paths undefined. Also, an edge `C → D` of weight −10 is not a cycle by itself; you must add up a whole cycle to decide.

---

## 8. Running time and space (added)

The slides only say Bellman-Ford is slower than Dijkstra. Counting the pseudocode, with `V` (`n`) vertices and `E` (`m`) edges:

| Part | Work |
|---|---|
| Initialize | `O(V)` |
| `V − 1` passes with `O(1)` of loop overhead and `O(1)` work per edge | `O(V · (1 + E))` |
| Negative cycle check: one more pass over the edges | `O(E)` |
| **Total** | **`O(V + V · E)`** |

When `E ≥ 1`, the total simplifies to the usual `O(V · E)` bound. **Extra space** is `O(V)` for the `dist` and `parent` arrays. The edge list takes `O(E)` as part of the input. The round-by-round trace helper in section 6 also copies `V` entries per pass, so that helper runs in `O(V(V + E))` excluding printed output.

A common improvement **stops early** when a whole pass changes nothing, since every later pass would change nothing too. In `bellman_ford` from section 3, the pass loop becomes:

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

With early stopping the best case is `O(V + E)`. You still initialize all `V` vertices and scan the edges. The worst case still needs all of the scheduled passes.

> [!question]- What is `O(V · E)` for a dense graph, where `E` is about `V²`?
> `O(V · V²) = O(V³)`. On a sparse graph with `E` about `V` it is `O(V²)`. Dijkstra with a heap is `O((V + E) log V)`, much less in both cases, which is why you use Bellman-Ford only when negative weights force you to.

---

## 9. Bellman-Ford vs Dijkstra

| | Bellman-Ford | Dijkstra |
|---|---|---|
| Approach | dynamic programming: improve every estimate, every pass | greedy: always extend the closest unfinished vertex, using a priority queue (min-heap) |
| Relaxation | all edges, `V − 1` times | considers each outgoing edge when its reachable start vertex is selected |
| Negative edge weights | handles them | may give incorrect results |
| Negative cycles | detects cycles reachable from the source with an extra pass | has no negative-cycle check |
| Distributed implementation | exchanges estimates between neighbors | coordinates the global minimum selection |
| Time | `O(V · E)` for `E ≥ 1` | `O((V + E) log V)` with a heap |

> [!note] Slide fix
> The slide on the relaxation process prints "V−1V-1V−1" where it means `|V| − 1` (the formula was pasted three times). It also says Dijkstra "relaxes edges only once when a node is selected": each **edge** is relaxed once, when the vertex it leaves is selected.

Why distributed is easy for Bellman-Ford (added): a relaxation of `(u, v)` only needs `dist[u]`, which `u` can send to its neighbor `v`. So each vertex, for example each router in a network, can repeatedly take the estimates its neighbors send, compare each incoming candidate `dist[u] + w(u, v)` with its current `dist[v]`, and send its own estimate on. No machine needs to see the whole graph. Dijkstra has to coordinate which unfinished vertex has the globally smallest estimate. A centralized implementation usually tracks that minimum with a priority queue. Distance-vector routing protocols in computer networks work the Bellman-Ford way.

> [!tip] Which one to reach for
> All weights ≥ 0: Dijkstra, it is faster. Some weights negative, or you need to detect a negative cycle reachable from your source: Bellman-Ford. Every edge weight 1: plain BFS from [[Lecture 4 - Graph Algorithms]].

---

## Cheat sheet

- **Problem:** single-source shortest paths from `s` in a weighted directed graph; weights may be negative. Path cost = sum of its edge weights.
- **Relax `(u, v)`:** if `dist[u] + w(u, v) < dist[v]`, update `dist[v]` and set `parent[v] = u`. Each finite estimate is the cost of a route found so far.
- **Algorithm:** `dist[s] = 0`, others `∞`, parents nil. Relax **every** edge, `|V| − 1` times. Then one more loop over the edges: any edge that can still be relaxed means a reachable **negative cycle** (return False).
- **Why `|V| − 1`:** with no negative cycle, a shortest path has at most `|V| − 1` edges, and pass `k` gives the correct distance to each vertex with a shortest path of at most `k` edges.
- **Trace tables:** in place uses current values. Round by round uses the previous pass's values, so pass `k` gives the cheapest cost with at most `k` edges. When no negative cycle is reachable, both give the same final distances.
- **Paths:** after a successful cycle check, follow `parent` from a target with finite distance back to `s`, then reverse. The parent edges form the shortest-path tree.
- **Negative cycle:** total weight < 0. Vertices reachable from a reachable negative cycle have no shortest path. A negative edge alone is not a negative cycle.
- **Cost:** `O(V + V · E)` time (`O(V³)` dense), `O(V)` extra space. Early stop when a pass changes nothing for a best case of `O(V + E)`.
- **vs Dijkstra:** Dijkstra is greedy, `O((V + E) log V)`, needs weights ≥ 0, can't detect negative cycles. Bellman-Ford is slower but handles negative weights and is easy to distribute.

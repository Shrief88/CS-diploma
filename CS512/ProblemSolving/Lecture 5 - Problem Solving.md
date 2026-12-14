---
tags: [cs512, python, dijkstra, problem-solving]
course: "CS512"
lecture: 5
date: 2026-12-14
---
# Lecture 5: Problem solving

## Practice sheet

### Q1: True or false about shortest paths

> "Consider an edge-weighted digraph `G` with distinct and positive edge weights, a source vertex `s`, and a destination vertex `t`. Assume that `G` contains at least 3 vertices, has no parallel edges or self loops, and that every vertex is reachable from `s`."

A **digraph** is a directed graph. All four statements are **false**. Two small graphs are enough to refute them. The first has edges `s → v` (1), `v → w` (2), `w → t` (3) and `s → t` (4):

```mermaid
flowchart LR
    s((s)) -->|1| v((v))
    v -->|2| w((w))
    w -->|3| t((t))
    s -->|4| t
```

The path `s → v → w → t` costs `1 + 2 + 3 = 6`, while the single edge `s → t` costs 4, so the shortest `s`-`t` path is `s → t`.

**(a) "Any shortest s → t path must include the lightest edge."** False. The lightest edge is `s → v` (1), and the shortest path `s → t` doesn't use it. A light edge can lead the wrong way, or start a route whose total is large.

**(b) "Any shortest s → t path must include the second lightest edge."** False. In the same graph the second lightest edge is `v → w` (2), and the shortest path excludes it too.

**(c) "Any shortest s → t path must exclude the heaviest edge."** False. The heaviest edge is `s → t` (4), and the shortest path is exactly that edge. What counts is the sum along the whole path, not any single edge.

**(d) "The shortest s → t path is unique."** False. Take edges `s → v` (1), `v → t` (2) and `s → t` (3). The weights are distinct, but both `s → v → t` and `s → t` have length 3, so there are two shortest paths. Distinct *edge* weights don't make *path* lengths distinct.

```mermaid
flowchart LR
    s((s)) -->|1| v((v))
    v -->|2| t((t))
    s -->|3| t
```

Conclusion: F, F, F, F.

### Q2: Dijkstra on a graph with negative edges

> "For the following directed graph on 6 vertices `r, s, t, u, v, w`, with 9 edges given in order as: `r → s` (−3), `s → t` (3), `v → t` (1), `t → s` (1), `v → r` (5), `s → v` (−2), `u → s` (1), `u → v` (1), `w → u` (1). Find the shortest path using Dijkstra's algorithm."

```mermaid
flowchart LR
    w((w)) -->|1| u((u))
    u -->|1| s((s))
    u -->|1| v((v))
    s -->|"-2"| v
    s -->|3| t((t))
    t -->|1| s
    v -->|1| t
    v -->|5| r((r))
    r -->|"-3"| s
```

**Dijkstra's algorithm cannot be used here**, because two edges have negative lengths (`r → s` is −3 and `s → v` is −2). Its input requires `ℓ_e ≥ 0`, and the reason it is correct (a vertex's distance is final when it joins `X`) depends on that; see [[Lecture 5 - Dijkstra#6. Why the greedy choice is correct (added)|why the greedy choice is correct]].

You can see the failure on this graph. Start at `u`. Both `u → s` and `u → v` have score 1, a tie. If the algorithm adds `v` first, then `len(v) = 1` becomes final. Next `s` joins with `len(s) = 1`, and only now does the edge `s → v` reveal the path `u → s → v` of length `1 + (−2) = −1`, but `v` is already in `X`. The errors then spread to the vertices reached through `v`:

| Vertex | Dijkstra's `len` (tie broken toward `v`) | True distance from `u` | True shortest path |
|---|---|---|---|
| `u` | 0 | 0 | `u` |
| `s` | 1 | 1 | `u → s` |
| `v` | 1 | **−1** | `u → s → v` |
| `t` | 2 | **0** | `u → s → v → t` |
| `r` | 6 | **4** | `u → s → v → r` |
| `w` | ∞ | ∞ | no edge enters `w` |

(If the tie happens to go to `s`, Dijkstra gets lucky and returns the true distances. A correct algorithm can't depend on luck.)

The sheet gives no source vertex. Whatever source you pick, the right tool is an algorithm that allows negative edges, such as Bellman-Ford (covered in a later lecture), which uses the [[Lecture 5 - Dijkstra#The dynamic programming idea (a look ahead)|dynamic programming idea]] from the note. It works here because the graph has no negative cycle: the cycles `s → v → r → s` (`−2 + 5 − 3 = 0`), `s → v → t → s` (`−2 + 1 + 1 = 0`) and `s → t → s` (`3 + 1 = 4`) are all ≥ 0.

Conclusion: Dijkstra's algorithm is not valid on this graph because it has negative edge weights.

### Q3: Adding a constant to make all weights positive

> "Professor F. Lake suggests the following algorithm for finding the shortest path from node `s` to node `t` in a directed graph with some negative edges: add a large constant to each edge weight so that all the weights become positive, then run Dijkstra's algorithm starting at node `s`, and return the shortest path found to node `t`. Is this a valid method? Either prove that it works correctly, or give a counterexample."

**No, it is not valid.** Here is a counterexample to the method on 3 vertices, with edges `s → v` (1), `v → t` (−5) and `s → t` (−2). The slides first add 5 to every edge:

```mermaid
flowchart TB
    subgraph original["original weights"]
        direction LR
        s1((s)) -->|1| v1((v))
        v1 -->|"-5"| t1((t))
        s1 -->|"-2"| t1
    end
    subgraph shifted["after adding 5"]
        direction LR
        s2((s)) -->|6| v2((v))
        v2 -->|0| t2((t))
        s2 -->|3| t2
    end
    original ~~~ shifted
```

| Path | Edges | Original length | Length after adding 5 |
|---|---|---|---|
| `s → v → t` | 2 | **−4** | 6 |
| `s → t` | 1 | −2 | **3** |

In the original graph the shortest path is `s → v → t` (−4). In the shifted graph all weights are nonnegative, Dijkstra works correctly, and it returns `s → t` (3), which has length −2 in the original graph. That is the wrong path.

Adding 5 leaves a weight of 0, while the method asks for all weights to become **positive**. Any larger constant fails the same way. With 6 the weights become 7, 1 and 4:

| Path | Edges | Original length | Length after adding 6 |
|---|---|---|---|
| `s → v → t` | 2 | **−4** | 7 + 1 = 8 |
| `s → t` | 1 | −2 | **4** |

All weights are now positive, Dijkstra again returns `s → t`, and the method again gives the wrong path.

The reason: adding a constant `c` to every edge adds `k · c` to a path with `k` edges. Paths from `s` to `t` can have different numbers of edges, so they grow by different amounts and their order can flip ([[Lecture 5 - Dijkstra#A bogus reduction: adding a constant|bogus reduction]]).

Conclusion: the method is not valid. It can fail whenever the true shortest path has more edges than another `s`-`t` path, because the shift penalizes it more.

### Q4: Dijkstra from the top-left to the bottom-right corner

> "Given the graph below, use Dijkstra's algorithm to find the shortest path from the top-left corner vertex to the bottom-right corner vertex. Label the vertices accordingly. Give the length of the shortest path."

The vertices are labeled `v1, v2, v3` along the top and `v4, v5, v6` along the bottom, so the path runs from `v1` to `v6`. The edges are `v1 → v2` (7), `v1 → v4` (2), `v4 → v2` (4), `v2 → v3` (4), `v2 → v5` (1), `v5 → v3` (2), `v3 → v6` (3), and two diagonals that point back toward the left, `v5 → v1` (2) and `v6 → v2` (1). Those two lead into vertices that are already permanent when they are relaxed, so they never change a distance.

```mermaid
flowchart LR
    v1((v1)) -->|7| v2((v2))
    v1 -->|2| v4((v4))
    v4 -->|4| v2
    v2 -->|4| v3((v3))
    v2 -->|1| v5((v5))
    v5 -->|2| v3
    v3 -->|3| v6((v6))
    v5 -->|2| v1
    v6 -->|1| v2
```

`S` is the set of permanent vertices (the note's `X`). A bold value is permanent:

| `S` after the step | v1 | v2 | v3 | v4 | v5 | v6 |
|---|---|---|---|---|---|---|
| `{}` | 0 | ∞ | ∞ | ∞ | ∞ | ∞ |
| `{v1}` | **0** | 7 | ∞ | 2 | ∞ | ∞ |
| `{v1, v4}` | **0** | 6 | ∞ | **2** | ∞ | ∞ |
| `{v1, v4, v2}` | **0** | **6** | 10 | **2** | 7 | ∞ |
| `{v1, v4, v2, v5}` | **0** | **6** | 9 | **2** | **7** | ∞ |
| `{v1, v4, v2, v5, v3}` | **0** | **6** | **9** | **2** | **7** | 12 |
| `{v1, v4, v2, v5, v3, v6}` | **0** | **6** | **9** | **2** | **7** | **12** |

The updates:

1. `v1` (0): `d(v2) = 7`, `d(v4) = 2`. Smallest: `v4`.
2. `v4` (2): `d(v2) = min{7, 2 + 4} = 6`. Smallest: `v2`.
3. `v2` (6): `d(v3) = 6 + 4 = 10`, `d(v5) = 6 + 1 = 7`. Smallest: `v5`.
4. `v5` (7): `d(v3) = min{10, 7 + 2} = 9`; `v5 → v1` leads to a permanent vertex. Smallest: `v3`.
5. `v3` (9): `d(v6) = 9 + 3 = 12`.
6. `v6` (12) becomes permanent; `v6 → v2` leads to a permanent vertex.

Following the predecessors back from `v6`: `v6` from `v3`, `v3` from `v5`, `v5` from `v2`, `v2` from `v4`, `v4` from `v1`.

Conclusion: the shortest path is `v1 → v4 → v2 → v5 → v3 → v6`, with length `2 + 4 + 1 + 2 + 3 = 12`.

### Q5: Dijkstra trace with known, d and p on a 7-vertex graph

The sheet gives a weighted directed graph and the tables of a Dijkstra run from `v1`, which record for each vertex whether it is `known`, its distance `d_v`, and its previous vertex `p_v`. Reproduce that run.

The edges are `v1 → v2` (2), `v1 → v4` (1), `v2 → v4` (3), `v2 → v5` (10), `v3 → v1` (4), `v3 → v6` (5), `v4 → v3` (2), `v4 → v5` (2), `v4 → v6` (8), `v4 → v7` (4), `v5 → v7` (6) and `v7 → v6` (1).

```mermaid
flowchart LR
    v1((v1)) -->|2| v2((v2))
    v1 -->|1| v4((v4))
    v3((v3)) -->|4| v1
    v2 -->|3| v4
    v2 -->|10| v5((v5))
    v4 -->|2| v3
    v4 -->|2| v5
    v4 -->|8| v6((v6))
    v4 -->|4| v7((v7))
    v3 -->|5| v6
    v5 -->|6| v7
    v7 -->|1| v6
```

The `known`, `d_v`, `p_v` columns are the sheet's way of writing permanent/tentative, the distance, and the previous vertex on the best path (see [[Lecture 5 - Dijkstra#5. Tracing with tentative distances|tracing with tentative distances]]). Each cell below is `d_v (p_v)` after the vertex in the first column becomes known; a bold entry is known. A dash means `p_v` is not set yet.

| Made known | v1 | v2 | v3 | v4 | v5 | v6 | v7 |
|---|---|---|---|---|---|---|---|
| (start) | 0 (–) | ∞ (–) | ∞ (–) | ∞ (–) | ∞ (–) | ∞ (–) | ∞ (–) |
| v1 | **0 (–)** | 2 (v1) | ∞ (–) | 1 (v1) | ∞ (–) | ∞ (–) | ∞ (–) |
| v4 | **0 (–)** | 2 (v1) | 3 (v4) | **1 (v1)** | 3 (v4) | 9 (v4) | 5 (v4) |
| v2 | **0 (–)** | **2 (v1)** | 3 (v4) | **1 (v1)** | 3 (v4) | 9 (v4) | 5 (v4) |
| v3 | **0 (–)** | **2 (v1)** | **3 (v4)** | **1 (v1)** | 3 (v4) | 8 (v3) | 5 (v4) |
| v5 | **0 (–)** | **2 (v1)** | **3 (v4)** | **1 (v1)** | **3 (v4)** | 8 (v3) | 5 (v4) |
| v7 | **0 (–)** | **2 (v1)** | **3 (v4)** | **1 (v1)** | **3 (v4)** | 6 (v7) | **5 (v4)** |
| v6 | **0 (–)** | **2 (v1)** | **3 (v4)** | **1 (v1)** | **3 (v4)** | **6 (v7)** | **5 (v4)** |

The steps:

1. `v1` (0): `d(v2) = 2`, `d(v4) = 1`, both with `p = v1`. Smallest: `v4`.
2. `v4` (1): `d(v3) = 1 + 2 = 3`, `d(v5) = 1 + 2 = 3`, `d(v6) = 1 + 8 = 9`, `d(v7) = 1 + 4 = 5`, all with `p = v4`. Smallest: `v2` (2).
3. `v2` (2): `v2 → v4` leads to a known vertex, and `v2 → v5` gives `2 + 10 = 12 > 3`, no change. Next, `v3` and `v5` tie at 3.
4. `v3` (3): `d(v6) = min{9, 3 + 5} = 8`, `p(v6) = v3`. (`v3 → v1` leads to a known vertex.)
5. `v5` (3): `v5 → v7` gives `3 + 6 = 9 > 5`, no change. The sheet shows steps 4 and 5 in one table; breaking the tie the other way gives the same final values.
6. `v7` (5): `d(v6) = min{8, 5 + 1} = 6`, `p(v6) = v7`.
7. `v6` (6) becomes known; it has no outgoing edges.

Notice how `d(v6)` drops three times, `∞ → 9 → 8 → 6`, as cheaper routes appear. Only the last value, the one it has when it becomes known, is final.

Conclusion: from `v1` the distances are `v1` 0, `v2` 2, `v3` 3, `v4` 1, `v5` 3, `v6` 6, `v7` 5. Following `p_v` back, the shortest path to `v6` is `v1 → v4 → v7 → v6` (`1 + 4 + 1 = 6`).

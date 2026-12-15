---
tags: [cs512, python, bellman-ford, problem-solving]
course: "CS512"
lecture: 7
date: 2026-12-15
---
# Lecture 7: Problem solving

## Practice sheet

The sheet has two exercises and three discussion questions, numbered Q1 to Q5 here. The tables use the sheet's convention: each pass relaxes every edge **using the distances from the previous pass** (round by round, see [[Lecture 7 - Bellman-Ford#6. Two ways to fill in a trace table|two ways to fill in a trace table]]). Following the pseudocode in place with the edges in the listed order reaches the same final distances, usually in fewer passes.

### Q1: Bellman-Ford from A on a graph with a negative edge

> "Apply the Bellman-Ford algorithm to the weighted directed graph below, using A as the source vertex. Set the path value of A to 0 and all other vertices to infinity. Show the distance values after each pass, and state the final shortest distance from A to every vertex. Determine whether the graph contains a negative cycle."

```mermaid
flowchart LR
    A((A)) -->|2| B((B))
    A -->|2| C((C))
    B -->|3| D((D))
    C -->|6| D
    C -->|4| E((E))
    E -->|"-5"| D
```

Edges: `A → B` (2), `A → C` (2), `B → D` (3), `C → D` (6), `C → E` (4), `E → D` (−5). There are `V = 5` vertices, so the algorithm makes `V − 1 = 4` passes.

| Pass | A | B | C | D | E |
|---|---|---|---|---|---|
| Initial | 0 | ∞ | ∞ | ∞ | ∞ |
| 1 | 0 | 2 | 2 | ∞ | ∞ |
| 2 | 0 | 2 | 2 | 5 | 6 |
| 3 | 0 | 2 | 2 | **1** | 6 |
| 4 | 0 | 2 | 2 | 1 | 6 |
| 5 (check) | 0 | 2 | 2 | 1 | 6 |

- **Pass 1.** Only `A` has a finite distance, so only the edges leaving `A` help: `B = 0 + 2 = 2`, `C = 0 + 2 = 2`.
- **Pass 2.** From pass 1's values: `D = min(2 + 3, 2 + 6) = 5` through `B`, and `E = 2 + 4 = 6` through `C`.
- **Pass 3.** From pass 2's `E = 6`: `E → D` gives `6 − 5 = 1 < 5`, so `D = 1`.
- **Pass 4.** Nothing changes: the values have converged.
- **Pass 5.** The extra check finds no improvement.

**Final distances from A:** `A = 0`, `B = 2`, `C = 2`, `D = 1`, `E = 6`. The shortest path to `D` is `A → C → E → D` with cost `2 + 4 − 5 = 1`, a 3-edge path that beats the 2-edge `A → B → D` (cost 5).

**Negative cycle: no.** The extra check pass finds no edge that can still lower a distance. You can also see why there is no directed cycle. In the ordering `A, B, C, E, D`, each edge goes from an earlier vertex to a later one, so no directed path can come back to its start.

### Q2: Bellman-Ford from D with several negative edges

> "Apply the Bellman-Ford algorithm to the weighted directed graph below, using D as the source vertex. Set the path value of D to 0 and all other vertices to infinity. Show each iteration, including the updated distances, and state the final shortest distance from D to every vertex. Note that the graph contains negative edges."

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

Edges: `D → A` (4), `D → C` (7), `D → E` (3), `A → C` (4), `A → E` (5), `C → A` (−3), `E → C` (3), `E → B` (2), `B → C` (−4). `V = 5`, so passes 1 to 4 compute the distances and pass 5 is the negative-cycle check.

| Pass | A | B | C | D | E |
|---|---|---|---|---|---|
| Initial | ∞ | ∞ | ∞ | 0 | ∞ |
| 1 | 4 | ∞ | 7 | 0 | 3 |
| 2 | 4 | 5 | **6** | 0 | 3 |
| 3 | **3** | 5 | **1** | 0 | 3 |
| 4 | **−2** | 5 | 1 | 0 | 3 |
| 5 (check) | −2 | 5 | 1 | 0 | 3 |

- **Pass 1.** The edges leaving `D`: `A = 4`, `C = 7`, `E = 3`.
- **Pass 2.** From pass 1's values: `E → C` gives `3 + 3 = 6 < 7`, and `E → B` gives `B = 3 + 2 = 5`. (`A → C` gives `4 + 4 = 8`, not better.)
- **Pass 3.** From pass 2's values: `B → C` gives `5 − 4 = 1 < 6`, and `C → A` with pass 2's `C = 6` gives `6 − 3 = 3 < 4`.
- **Pass 4.** `C → A` with pass 3's `C = 1` gives `1 − 3 = −2 < 3`.
- **Pass 5.** Nothing changes.

**Final distances from D:** `D = 0`, `A = −2`, `B = 5`, `C = 1`, `E = 3`. The shortest path to `A` is `D → E → B → C → A` with cost `3 + 2 − 4 − 3 = −2`: four edges, which is why `A` only settles in pass 4.

**Negative cycle: no.** Pass 5, the extra check, lowers no distance, so no negative cycle is reachable from `D`. The key lists `A → C → A` with cost `4 − 3 = 1` and `A → E → C → A` with cost `5 + 3 − 3 = 5`. It omits the third simple cycle, `A → E → B → C → A`, with cost `5 + 2 − 4 − 3 = 0`. All three costs are nonnegative.

> [!tip] In place reaches the answer sooner
> Following the pseudocode in place with the edges in the listed order, pass 1 already sets `B = 5` (right after `E = 3`) and then `C = 1` through `B → C`; pass 2 then sets `A = 1 − 3 = −2`. The final row is the same. The round-by-round table is what the sheet expects when it asks you to "show each iteration".

### Q3: Why be careful with negative weights, and why Dijkstra fails

> "Why should you be cautious with negative weights when finding shortest paths? Explain why Dijkstra's algorithm may give incorrect results on a graph with a negative weight cycle."

**Dijkstra's assumption.** Dijkstra makes a vertex permanent as soon as it is the closest unfinished vertex, and never changes it again. That is safe only when every edge weight is ≥ 0, because then any other route to that vertex leaves the finished set at a cost at least as large and can only grow from there ([[Lecture 5 - Dijkstra#6. Why the greedy choice is correct (added)|why the greedy choice is correct]]). A negative edge breaks this: a route that looked more expensive can become cheaper later, after the vertex is already final.

The graph from Q1 shows it. Dijkstra from `A` finalizes `A = 0`, then `B = 2` and `C = 2`, which set `D = 5` and `E = 6`. Now `D = 5` is the closest unfinished vertex, so `D` becomes final at 5. Only then is `E` finished, and the edge `E → D` would give `6 − 5 = 1`, but `D` is already final. Dijkstra reports `D = 5`; the true distance is 1.

Note that this graph has a negative edge and **no** negative cycle, and Dijkstra already fails. So the problem is negative edges in general, not only negative cycles.

**A negative cycle makes things worse.** If a cycle with negative total weight is reachable from the source, going around it once more always makes a route cheaper. Vertices reachable from that cycle have no shortest path at all: the cost has no lower limit. Dijkstra does not detect the cycle. Any numbers it reports for vertices reachable from the cycle cannot represent finite shortest-path distances. Bellman-Ford detects it: if a pass after the first `V − 1` still lowers some distance, a reachable negative cycle exists ([[Lecture 7 - Bellman-Ford#7. Negative cycles|negative cycles]]).

### Q4: Why `V − 1` passes, and how the extra pass finds a negative cycle

> "Explain why the Bellman-Ford algorithm checks all edges V − 1 times, where V is the number of vertices. What does this guarantee, and how can it be used to detect a negative cycle?"

**Why `V − 1`.** If no negative cycle is reachable from the source, a shortest path never repeats a vertex (a cycle of weight ≥ 0 can't make a route cheaper). A path through at most `V` distinct vertices has at most `V − 1` edges.

**What each pass guarantees.** After pass `k`, every vertex whose shortest path uses at most `k` edges has its correct distance: pass 1 fixes the first edge of the path, pass 2 the second, and so on. You can see this in Q2: `A`'s shortest path has 4 edges and `A` becomes correct exactly in pass 4.

So after `V − 1` passes every shortest path, which has at most `V − 1` edges, has been found, and every distance is final.

**Detecting a negative cycle.** Run one more pass, the `V`-th. If there is no reachable negative cycle, the distances are already final, so no edge can lower any of them. If some distance still drops, the distances can't be final shortest distances, which is only possible when a negative cycle is reachable from the source. And a reachable negative cycle always leaves at least one of its own edges relaxable (see [[Lecture 7 - Bellman-Ford#How the extra pass detects it|how the extra pass detects it]] for the proof), so the check never misses one.

### Q5: Time and space complexity

> "Analyze the time complexity and the space complexity of the Bellman-Ford algorithm. Explain how you arrived at each result."

Let `V` be the number of vertices and `E` the number of edges.

**Time: `O(V + V · E)`, usually written `O(V · E)` when `E ≥ 1`.**

| Part | Work |
|---|---|
| Initialization: set `dist` and `parent` for every vertex | `O(V)` |
| `V − 1` passes with `O(1)` of loop overhead and `O(1)` work per edge | `O(V · (1 + E))` |
| The negative-cycle check: one more pass over the edges | `O(E)` |
| **Total** | **`O(V + V · E)`** |

With early stopping (quit as soon as a full pass changes nothing), the best case is `O(V + E)`. Initialization still visits all vertices before the edge scans. The answer key’s `O(E)` assumes there are enough edges to absorb that `O(V)` cost, as when all vertices are reachable and `V > 1`. The fixed-pass algorithm still runs all `V − 1` passes.

**Space: `O(V)` extra.** The algorithm stores one `dist` value and one `parent` value per vertex. The edge list is the input itself and takes `O(E)`; the algorithm needs nothing beyond the two arrays.

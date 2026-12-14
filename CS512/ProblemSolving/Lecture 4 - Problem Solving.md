---
tags: [cs512, python, graphs, problem-solving]
course: "CS512"
lecture: 4
date: 2026-12-14
---
# Lecture 4: Problem solving

## Practice sheet

### Q1: Breadth-first traversal of a binary tree

> "Perform a breadth-first traversal of the following binary tree."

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

A tree is a graph, and a breadth-first traversal is BFS from the root: it visits the tree **level by level**, left to right within each level. The levels are exactly BFS's [[Lecture 4 - Graph Algorithms#Exploring in layers|layers]]. Each node's children are its neighbors in left-to-right order:

| Step | Remove | Add to the queue | Queue afterward (front first) |
|---|---|---|---|
| start | | `A` | `A` |
| 1 | `A` | `B`, `C` | `B, C` |
| 2 | `B` | `D`, `E` | `C, D, E` |
| 3 | `C` | `R`, `S` | `D, E, R, S` |
| 4 | `D` | `F`, `G` | `E, R, S, F, G` |
| 5 | `E` | `L` | `R, S, F, G, L` |
| 6 to 10 | `R`, `S`, `F`, `G`, `L` | nothing (leaves) | empty |

The traversal is **A, B, C, D, E, R, S, F, G, L**: level 0 (`A`), level 1 (`B, C`), level 2 (`D, E, R, S`), level 3 (`F, G, L`).

### Q2: BFS enqueue order from `A`

> "Run breadth-first search on the graph below, starting at vertex `A`. Assume the adjacency sets are in sorted order, e.g., when exploring vertex `F`, the algorithm considers the edge `F-C` before `F-D`, `F-E`, or `F-H`. List the vertices in the order in which they are enqueued on the FIFO queue."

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

The adjacency lists, in sorted order:

| Vertex | Neighbors |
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

Run [[Lecture 4 - Graph Algorithms#The algorithm|BFS]]: a vertex is enqueued (and marked) the first time it is seen.

| Step | Dequeue | Neighbors examined | Enqueued now | Queue afterward |
|---|---|---|---|---|
| start | | | `A` | `A` |
| 1 | `A` | `B, C, D` | `B, C, D` | `B, C, D` |
| 2 | `B` | `A, C` explored; `E, G` new | `E, G` | `C, D, E, G` |
| 3 | `C` | `A, B, D, E` explored; `F` new | `F` | `D, E, G, F` |
| 4 | `D` | `A, C, F` all explored | | `E, G, F` |
| 5 | `E` | `B, C, F, G` explored; `H` new | `H` | `G, F, H` |
| 6 | `G` | `B, E, H` explored; `I` new | `I` | `F, H, I` |
| 7 to 9 | `F`, `H`, `I` | all explored | | empty |

The enqueue order is **A B C D E G F H I**. Notice that `G` comes before `F`: `G` is discovered from `B`, which is dequeued before `C`, the vertex that discovers `F`.

### Q3: BFS distances and queue from `S`

> "BFS. Take `S` to be the source vertex."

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

The sheet's answer runs [[Lecture 4 - Graph Algorithms#7. Shortest paths with BFS|Augmented-BFS]] with `d(v)` for the distance label (the slides' `l(v)`), and the neighbors in alphabetical order. `d(S) = 0` and every other `d` starts at `+∞`. Each row is one edge `(v, w)` examined while processing `v`, the vertex just dequeued; the queue column shows the queue after that edge (so `v` is no longer in it):

| `v` | `w` | Action | Queue |
|---|---|---|---|
| | | start | `S` |
| `S` | `A` | set `d(A) = 1` | `A` |
| `S` | `C` | set `d(C) = 1` | `A, C` |
| `S` | `G` | set `d(G) = 1` | `A, C, G` |
| `A` | `B` | set `d(B) = 2` | `C, G, B` |
| `A` | `S` | none, `S` already has `d(S) = 0` | `C, G, B` |
| `C` | `D` | set `d(D) = 2` | `G, B, D` |
| `C` | `E` | set `d(E) = 2` | `G, B, D, E` |
| `C` | `F` | set `d(F) = 2` | `G, B, D, E, F` |
| `C` | `S` | none | `G, B, D, E, F` |
| `G` | `F` | none, `d(F)` is already set | `B, D, E, F` |
| `G` | `H` | set `d(H) = 2` | `B, D, E, F, H` |
| `G` | `S` | none | `B, D, E, F, H` |
| `B` | `A` | none | `D, E, F, H` |
| `D` | `C` | none | `E, F, H` |
| `E` | `C` | none | `F, H` |
| `E` | `H` | none | `F, H` |
| `F` | `C` | none | `H` |
| `F` | `G` | none | `H` |
| `H` | `E` | none | empty |
| `H` | `G` | none | empty |

Final distances:

| Vertex | `S` | `A` | `C` | `G` | `B` | `D` | `E` | `F` | `H` |
|---|---|---|---|---|---|---|---|---|---|
| `d(v)` | 0 | 1 | 1 | 1 | 2 | 2 | 2 | 2 | 2 |

`G` doesn't change `d(F)` even though `F` is also one edge from `G`: `F` was already discovered from `C` with the same distance 2, and BFS never relabels a vertex. The layers are `{S}`, `{A, C, G}` and `{B, D, E, F, H}`.

### Q4: DFS stack from `S`

> "DFS. `S` is the source vertex."

```mermaid
flowchart TD
    S((S)) --- A((A))
    S --- B((B))
    S --- C((C))
    A --- D((D))
    B --- D
    C --- D
```

The sheet draws the stack as the **current path** of a [[Lecture 4 - Graph Algorithms#Recursive DFS|recursive DFS]], taking neighbors in alphabetical order: look at the vertex on top, push its first unexplored neighbor (and mark it), and pop when it has none left.

| Step | Top | Action | Stack (bottom to top) |
|---|---|---|---|
| 1 | | push `S` | `S` |
| 2 | `S` | first unexplored neighbor is `A`: push | `S, A` |
| 3 | `A` | `S` explored, `D` unexplored: push | `S, A, D` |
| 4 | `D` | `A` explored, `B` unexplored: push | `S, A, D, B` |
| 5 | `B` | `D` and `S` explored: pop (backtrack) | `S, A, D` |
| 6 | `D` | `C` unexplored: push | `S, A, D, C` |
| 7 | `C` | `D` and `S` explored: pop | `S, A, D` |
| 8 | `D` | no unexplored neighbors: pop | `S, A` |
| 9 | `A` | pop | `S` |
| 10 | `S` | `B`, `C` already explored: pop | empty |

Steps 1 to 4 and step 6 are the five push steps, matching the sheet's five stack snapshots. The vertices are explored in the order **S, A, D, B, C**.

The slides' iterative DFS (pop, check, push all neighbors) gives the same order if it pushes each list in reverse, so that the alphabetically first neighbor is on top; its stack holds more entries, because it pushes every neighbor, explored or not.

### Q5: Is BFS a linear-time algorithm?

> "True or False, and justify your answer: BFS is a linear time algorithm. (Recall that an algorithm is a linear time algorithm if it runs in time `O(N)` on inputs of size `N`.)"

**True.** With the graph in adjacency-list form, BFS runs in `O(m + n)`, where `n` is the number of vertices and `m` the number of edges, assuming marking a vertex takes `O(1)` (expected for a hash set). Each vertex enters the queue at most once, and each reached vertex's adjacency list is scanned once, when it leaves the queue (see [[Lecture 4 - Graph Algorithms#6. Breadth-first search (BFS)|BFS's running time]]). The input itself is the adjacency lists, whose size is `N = Θ(n + m)`. So the running time is `O(N)`, which is linear.

### Q6: Is the BFS tree unique?

> "True or False, and justify your answer: for any graph, there is a unique BFS tree for it."

**False.** The [[Lecture 4 - Graph Algorithms#The BFS tree|BFS tree]] keeps, for every vertex, the edge it was discovered through, and that depends on the order of the adjacency lists. Take the cycle on four vertices `v₁, v₂, v₃, v₄` with edges `{v₁, v₂}`, `{v₂, v₃}`, `{v₃, v₄}`, `{v₄, v₁}`, and start BFS at `v₁`:

| `v₁`'s list | Dequeued immediately after `v₁` | `v₃` discovered from | BFS tree edges |
|---|---|---|---|
| `v₂, v₄` | `v₂` | `v₂` | `{v₁, v₂}`, `{v₁, v₄}`, `{v₂, v₃}` |
| `v₄, v₂` | `v₄` | `v₄` | `{v₁, v₂}`, `{v₁, v₄}`, `{v₄, v₃}` |

Two runs of BFS on the same graph give two different trees, and two different orders of exploration (`v₁, v₂, v₄, v₃` and `v₁, v₄, v₂, v₃`). The layers (`{v₁}`, `{v₂, v₄}`, `{v₃}`) are the same in both.

### Q7: Is every directed graph with at least `n − 1` edges connected?

> "True or False, and justify your answer: every directed graph on `n` vertices with at least `n − 1` edges is connected."

**False.** For a directed graph, "connected" here means [[Lecture 4 - Graph Algorithms#2. Directed and undirected graphs|strongly connected]]: every vertex can reach every other vertex along the edge directions. Take the sheet's three vertices `A, B, C` with the directed edges `(A, B)`, `(B, C)` and `(A, C)`. That is `3 ≥ n − 1 = 2` edges, but `C` has no outgoing edge, so there is no path from `C` to `A` (or to `B`). The graph is not strongly connected.

That graph is still **weakly connected**: ignoring the directions, it is in one piece. A counterexample that fails both definitions: four vertices `A, B, C, D` with the directed triangle `A → B`, `B → C`, `C → A` and nothing at `D`. That is `3 = n − 1` edges, but `D` is cut off from the rest whichever definition you use.

The edge count is the wrong test: what matters is where the edges go and, in a directed graph, which way they point. Even for undirected graphs, `n − 1` edges is only the **minimum** a connected graph needs; `n − 1` edges can still leave a vertex isolated if the others form a cycle.

### Q8: Converting an adjacency matrix to adjacency lists

> "True or False, and justify your answer: given a graph on `n` vertices in its adjacency matrix, there is an `O(n²)` time algorithm to convert it into its adjacency list representation."

**True.** Go through the matrix row by row. For the vertex `u` of the current row, build `u`'s list from every `w` whose entry `A[u][w]` is 1:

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

Each row takes `O(n)` time and there are `n` rows, so the total is `O(n²)`. This is the same algorithm as in [[Lecture 4 - Graph Algorithms#Converting a matrix to adjacency lists|the note]].

---
tags: [cs512, python, minimum-spanning-tree, prim, kruskal, greedy, union-find]
course: "CS512"
lecture: 6
date: 2026-12-15
source: "Lecture 6 Minimum Spanning Tree.pdf"
---
# Lecture 6: Minimum Spanning Tree

> [!summary] One-line version
> A **minimum spanning tree (MST)** connects all `n` vertices of a connected, undirected, weighted graph with exactly `n − 1` edges and the **smallest possible total weight**. **Prim's algorithm** grows one tree from a start vertex, always adding the lightest edge that reaches a new vertex. **Kruskal's algorithm** scans all edges from lightest to heaviest and keeps an edge only if its ends are in **different components**. Both are greedy, and both always find a tree of the minimum weight.

Previous: [[Lecture 5 - Dijkstra]] · Next: [[Lecture 7 - Bellman-Ford]] · Problem solving: [[Lecture 6 - Problem Solving]]

> [!info] Where the material comes from
> The sections follow the slides. The practice sheet's three Prim problems and one Kruskal problem are worked on [[Lecture 6 - Problem Solving]], and its comparison of the algorithms is covered in section 7. The note adds Python implementations, running-time analysis and a proof of the greedy choices, with corrections marked in place.

---

## 1. Minimum spanning trees

Suppose you must connect a set of points (cities, homes, junctions) with roads, wires or pipes, and every possible link has a cost. You want every point reachable from every other, and you want to pay as little as possible in total. That is the minimum spanning tree problem.

Model the points as the vertices of an **undirected graph** and each possible link as an edge whose **weight** is its cost (the same kind of graph as in [[Lecture 4 - Graph Algorithms]], with a number on each edge as in [[Lecture 5 - Dijkstra]]). Then:

- A **spanning tree** of a connected graph `G` is a set of edges that connects all `n` vertices and contains **no cycle**. It always has exactly `n − 1` edges: fewer can't connect `n` vertices (Lecture 4), and one more would close a cycle.
- Its **weight** is the sum of the weights of its edges.
- A **minimum spanning tree** is a spanning tree whose weight is the smallest among all spanning trees of `G`.

Why a tree? If a connected network contains a cycle, you can delete the heaviest edge of that cycle: every vertex stays connected (the rest of the cycle still joins its two ends), and if that edge's weight isn't negative the total doesn't go up. So when no weight is negative, a cheapest connected network never needs a cycle, and some cheapest one is a tree.

The cheapest connected subgraph would keep **every** negative edge, even if some of those edges form a cycle. The MST problem compares spanning **trees**. Section 6 shows why Prim and Kruskal find the cheapest tree even with negative weights.

The problem only makes sense for a **connected, undirected, weighted** graph. A disconnected graph has no spanning tree at all, and in a directed graph "connects everything" depends on edge directions, which is a different (harder) problem.

### Spanning trees of the same points

The slides show one set of points and two very different spanning trees of it. Picture one point in the center and many points spread around it in a ring. Every pair of points can be linked, and the weight of a link is its length.

- **The ring path:** go around the ring linking each point to the next one, but **leave out one link** (closing the full circle would make a cycle), and link the center to its nearest ring point. Every link is short.
- **The star:** link every ring point straight to the center. Each ring point is then only one link from the center, but every link is a full radius long.

Both are spanning trees (each has `n − 1` edges and no cycle), but the ring path has a much smaller total length. When the ring points sit close together compared with the radius, as in the slides' picture, the minimum spanning tree looks like this ring path. That is a picture of this one arrangement, not a rule: for other point sets the MST can look quite different, and an algorithm is what tells you which tree it is. The star is what you would want if the goal were "short paths from the center", which is the shortest-path problem from [[Lecture 5 - Dijkstra]], not this one.

> [!warning] A minimum spanning tree is not a shortest-path tree
> An MST minimizes the **total** weight of the network. Dijkstra minimizes the distance from **one** start vertex to each other vertex. Take three vertices with `s–a` (2), `a–b` (2) and `s–b` (3). Dijkstra from `s` keeps `s–a` and `s–b` (weight 5), since `b` is closer by the direct edge. The MST keeps `s–a` and `a–b` (weight 4).

### More than one minimum spanning tree

A graph can have several minimum spanning trees, all with the same (minimum) weight. In the extreme, if every edge has the same weight (an unweighted graph), every spanning tree has `n − 1` equal edges, so **every** spanning tree is minimum. You can then get one with BFS or DFS from Lecture 4: the edges along which a search first discovers each vertex form a spanning tree.

### Loops and parallel edges

Before running Prim's algorithm (or Kruskal's), the slides say to **remove all loops and parallel edges**:

- A **self-loop** (an edge from a vertex to itself) is a cycle of one edge, so it can never be in a spanning tree.
- Of several **parallel edges** between the same two vertices, a tree uses at most one, and swapping a heavier copy for the lightest never makes a tree heavier, so the heavier copies can go.

After this the graph is **simple**: at most one edge per pair of vertices. That matters for the running times below, because a simple graph with `n` vertices has at most `n(n − 1)/2` edges.

---

## 2. Prim's algorithm

Prim's algorithm starts from one vertex and grows a single tree, one edge at a time, until every vertex is in it.

It is a **greedy** algorithm (as in [[Lecture 3 - Greedy Algorithms]]): at each step it takes the best local option without looking ahead. Here the best local option is the **lightest edge that adds a new vertex to the tree**, that is, the lightest edge with one end inside the tree and the other end outside it. An edge with both ends already in the tree would only close a cycle, so it is never a candidate.

The slides' pseudocode:

```text
Prim-MST(G)
    Select an arbitrary vertex s to start the tree T_prim from.
    While (there are still non-tree vertices)
        Find the minimum-weight edge between a tree and non-tree vertex
        Add the selected edge and vertex to the tree T_prim.
```

Each pass of the loop adds one vertex and one edge, so after `n − 1` passes the tree spans all `n` vertices with `n − 1` edges.

### The slides' example

The slides run Prim on this graph, starting at `C`:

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

The slides keep the candidate edges in a list sorted by weight: whenever a vertex joins the tree, its edges go into the list. The table shows the **crossing** edges (one end in the tree, one outside) before each choice.

| Step | Tree vertices | Crossing edges, lightest first | Chosen | Total |
|---|---|---|---|---|
| 1 | C | CB 2, CE 2, CD 3, CA 4, CF 4 | CB 2 | 2 |
| 2 | C, B | CE 2, CD 3, CA 4, CF 4, BA 4 | CE 2 | 4 |
| 3 | C, B, E | CD 3, EF 3, CA 4, CF 4, BA 4 | EF 3 | 7 |
| 4 | C, B, E, F | CD 3, FD 3, CA 4, BA 4 | CD 3 | 10 |
| 5 | C, B, E, F, D | CA 4, BA 4 | CA 4 | 14 |

The minimum spanning tree is `{CB, CE, EF, CD, CA}` with weight `2 + 2 + 3 + 3 + 4 = 14`.

Some details the table makes visible:

- **Ties.** In steps 1, 3, 4 and 5 two edges share the smallest weight. Any of them may be taken; the slides take CB, EF, CD and CA. Other choices can give a different tree with the same weight 14 (for example `FD` instead of `CD` in step 4). This graph has six different MSTs, all of weight 14.
- **Edges that stop crossing.** In step 4, `CF` is no longer a candidate: both `C` and `F` are in the tree, so it would close the cycle `C–E–F–C`.
- **Slide fix:** the slides' sorted list doesn't add `(FD) 3` when `F` joins. It changes nothing here, since `CD` has the same weight, but a careful trace adds every edge of the new vertex. The slides' last picture also adds `CD` and `CA` in one step; the table splits it into steps 4 and 5.

> [!question]- Trace it: run Prim on the same graph starting at `A`. Which edges does it pick, and what is the total?
> From `A`: `AB` 4 or `AC` 4 (tie; take `AB`), then `BC` 2, then `CE` 2, then `CD` 3 or `EF` 3 (tie; take `CD`), then `DF` 3 or `EF` 3 (tie; take `DF`). Tree `{AB, BC, CE, CD, DF}`, total `4 + 2 + 2 + 3 + 3 = 14`. The start vertex changes the order and maybe the tree, never the weight.

---

## 3. Implementing Prim, and its running time

The slides give only pseudocode, so the Python code here is ours. The graph is an adjacency list (Lecture 4): a dictionary mapping each vertex to a list of `(neighbor, weight)` pairs, with each undirected edge listed at both ends.

### With a heap

The slides' "sorted data structure" of candidate edges is a **min-heap** (Python's `heapq`, which you met in Lecture 5). Each heap entry is `(weight, u, v)` for an edge from tree vertex `u` to vertex `v`:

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

How the code works:

- An edge is not removed from the heap when its far end joins the tree. It stays there and is skipped when it comes out (`if v in in_tree`). This is the same "lazy" trick as the Dijkstra code in Lecture 5.
- On equal weights, `heapq` compares the next tuple items, the vertex labels, so the labels must be comparable with each other. That tie-break is why this run takes `CD` and `DF` where the slides took `EF` and `CD`: a different tree with the same weight 14.
- If the heap empties before every vertex is in the tree, some vertex can't be reached, so the graph has no spanning tree.

### Running time

The slides' point is that the running time **depends on the data structure**. In every bound below, `n` is the number of vertices and `m` the number of edges, counted after removing loops and parallel edges. The graph is then simple and connected, so `n − 1 ≤ m ≤ n(n − 1)/2`.

| Implementation | Time | Idea |
|---|---|---|
| Straight from the pseudocode (added code below) | `O(mn)` | `n − 1` iterations, each sweeping all `m` edges for the lightest crossing one |
| Array of cheapest edges (added code below) | `O(n²)` | each iteration scans the `n` vertices' keys, not the `m` edges |
| Binary heap (the code above) | `O(m log n)` | at most `2m` pushes and pops, each `O(log m) = O(log n)` |
| A "more sophisticated" priority queue (slides; a Fibonacci heap, not covered) | `O(m + n log n)` | faster updates of the cheapest edge to each vertex |

The straight version is easy to write: keep the edges in one list and, for each of the `n − 1` new vertices, sweep the whole list.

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

Each sweep costs `O(m)` (set lookups are `O(1)`), and there are `n − 1` sweeps: `O(mn)`. On ties it keeps the first edge in the list.

For the heap version: each vertex's adjacency list is scanned once, when it joins the tree, so there are at most `2m` pushes (each undirected edge is listed twice) and at most as many pops, each `O(log m)`. In a simple graph `m < n²`, so `log m < 2 log n` and the total is `O(m log n)`.

### The `O(n²)` version (added)

The slides state an `O(n²)` result without the details. The trick: instead of rescanning edges, remember for every vertex outside the tree the **cheapest edge** that connects it to the tree (its `key`), and update those keys when a vertex joins.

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

The test is `u != s`, not `parent[u] is not None`: a vertex may itself be called `None` (any hashable label is allowed), and then the second test would drop real edges. On ties, `min` takes the vertex that comes first in `graph`.

Each of the `n` iterations finds the minimum key by scanning at most `n` vertices, so that part is `O(n²)`. All the key updates together look at each adjacency list once, `O(m)`, and `m ≤ n(n − 1)/2`. Total `O(n²)`, whatever the number of edges.

> [!tip] Which version wins
> With `n` vertices and `m` edges: on a **dense** graph (`m` close to `n²`) the array version's `O(n²)` beats the heap's `O(m log n) = O(n² log n)`. On a **sparse** graph (`m` close to `n`) the heap's `O(m log n) = O(n log n)` beats the array's `O(n²)`. This is "the power of data structures to speed up algorithms" from the slides.

---

## 4. Kruskal's algorithm

Kruskal's algorithm is also greedy, but it **doesn't start from a particular vertex**. It looks at the edges in increasing order of weight and keeps an edge unless it would close a cycle.

To decide that quickly, it tracks **connected components**. At the start, every vertex is its own component (a forest of `n` single-vertex trees). For each edge `(v, w)`, lightest first:

- If `v` and `w` are already in the **same** component, there is already a path between them, so the edge would create a cycle: **discard** it.
- If they are in **different** components, **insert** the edge and **merge** the two components into one.

Every component is always a tree, so the algorithm never has to search for cycles explicitly: "same component" is the cycle test. After `n − 1` insertions one component holds all the vertices, and it is the minimum spanning tree.

The slides' pseudocode:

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

(`<>` means "not equal".) The loop stops as soon as the tree has `n − 1` edges.

### The slides' example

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

The edges sorted by weight are `AB 1, DE 2, BC 3, CD 4, AE 5, AC 7, AD 10`. With `n = 5` vertices the tree needs 4 edges:

| Step | Edge | Components before | Action | count |
|---|---|---|---|---|
| 1 | AB 1 | {A} {B} {C} {D} {E} | different: insert, merge | 1 |
| 2 | DE 2 | {A,B} {C} {D} {E} | different: insert, merge | 2 |
| 3 | BC 3 | {A,B} {C} {D,E} | different: insert, merge | 3 |
| 4 | CD 4 | {A,B,C} {D,E} | different: insert, merge | 4 |

`count = 4 = n − 1`, so the loop stops. The MST is `{AB, DE, BC, CD}` with weight `1 + 2 + 3 + 4 = 10`.

The slides also walk through the remaining edges to show why they would be discarded: `AE` (5), `AC` (7) and `AD` (10) all join two vertices of the single component `{A,B,C,D,E}`, so each would close a cycle. The pseudocode never looks at them, because it has already stopped.

Notice step 2: Kruskal's tree is **disconnected** in the middle of the run (`{A,B}` and `{D,E}` are separate pieces). Prim's tree is always one connected piece.

```text
edges: PQ 1, QR 2, PR 3, RS 4, PS 5
```

> [!question]- Trace it: run Kruskal on the 4 vertices `P, Q, R, S` with the edges above. Which edges are kept, and when does the loop stop?
> `PQ` 1 inserted ({P,Q}), `QR` 2 inserted ({P,Q,R}), `PR` 3 discarded (P and R are in the same component), `RS` 4 inserted. Now `count = 3 = n − 1`, so the loop stops without looking at `PS`. Weight `1 + 2 + 4 = 7`.

---

## 5. Implementing Kruskal: union-find (added)

The pseudocode needs two operations on components: "which component is `v` in?" and "merge these two components". Searching the tree built so far with BFS or DFS for every edge would cost `O(n)` per edge and `O(mn)` in total. The standard tool is a **union-find** structure (also called disjoint sets):

- Each component is stored as a small tree of **parent pointers**; its root is the component's **representative**.
- `find(v)` follows parent pointers from `v` up to the root. Two vertices are in the same component exactly when they have the same root.
- `union` makes one root the parent of the other. Hanging the **smaller** component under the larger keeps every tree shallow: a vertex only moves one level deeper when its component at least doubles in size, so no tree is ever deeper than `log₂ n`, and `find` costs `O(log n)`.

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

Python's `sorted` is stable, so edges of equal weight keep their input order; that is one valid way to break ties. If the graph is disconnected, the loop runs out of edges with fewer than `n − 1` of them and returns a minimum spanning **forest** (one tree per component).

**Running time** (not in the slides), with `n` vertices and `m` edges in a simple connected graph:

- Sorting the `m` edges costs `O(m log m) = O(m log n)`, since `m < n²` gives `log m < 2 log n`.
- Each examined edge needs two `find`s of `O(log n)` each, so the finds can also cost up to `O(m log n)` in total.
- There are at most `n − 1` unions of `O(1)` each.

With union by size alone, the sort and the finds share a total bound of `O(m log n)`. If the edges come sorted, you can skip the sort. The finds still take up to `O(m log n)`. Combining union by size with path compression gives nearly constant amortized time per operation.

---

## 6. Why the greedy choices are correct (added)

Greedy algorithms can fail (Lecture 3 showed coin systems where they do), so why are Prim and Kruskal always right? Both rely on one fact.

A **cut** splits the vertices into two non-empty groups, `S` and the rest. An edge **crosses** the cut if it has one end in each group.

> [!tip] The cut property
> For any cut, a lightest edge crossing it belongs to **some** minimum spanning tree. If it is the **only** lightest crossing edge, it belongs to **every** minimum spanning tree.

Why: take an MST `T` that doesn't contain the lightest crossing edge `e = (u, v)`. Adding `e` to `T` creates a cycle. That cycle goes from `u`'s side of the cut to `v`'s side through `e`, so to get back it must cross the cut again through some other edge `f` of `T`. Remove `f`: the result is still connected (the cycle offers a detour around `f`), has `n − 1` edges, and its weight changes by `w(e) − w(f) ≤ 0`, since `e` is a lightest crossing edge. So the swapped tree is also minimum, and it contains `e`. If `e` is strictly lighter than every other crossing edge, the swap would make `T` strictly lighter, which is impossible, so every MST already contains `e`.

Both algorithms need a slightly stronger version, because by the time they pick an edge they have already chosen others. The same swap gives it:

> [!note] The invariant both algorithms keep
> Let `F` be the edges chosen so far, and suppose some MST `T` contains all of `F`. Take a cut that **no edge of `F` crosses**, and a lightest edge `e` crossing it. Then some MST contains `F` and `e`.
>
> If `e` is in `T`, `T` itself works. Otherwise add `e` to `T` and, as above, find the other edge `f` of the cycle that crosses the cut. No edge of `F` crosses the cut, so `f` isn't in `F`, and `T + e − f` keeps all of `F`, contains `e`, and weighs no more than `T`: it is an MST.

At the start `F` is empty and fits in any MST. If each step adds a lightest edge across a cut that no earlier edge crosses, then after every step `F` still fits inside some MST. After `n − 1` steps `F` has `n − 1` edges and sits inside an MST that also has `n − 1` edges, so `F` **is** that MST.

Each algorithm only ever picks such an edge:

- **Prim:** the cut is "tree vertices" versus "non-tree vertices". Prim's earlier edges all lie inside the tree, so none crosses the cut, and it picks the lightest edge that does.
- **Kruskal:** when it inserts `(v, w)`, take the cut "`v`'s component" versus "everything else". Its earlier edges all lie inside components, so none crosses this cut. Every lighter edge was already processed: it was either inserted (so it lies inside a component) or discarded (so its ends were already in one component). Either way no lighter edge crosses this cut, so `(v, w)` is a lightest crossing edge.

Consequences:

- **Distinct weights mean one MST.** Suppose no two edges have the same weight, and let `T` be any MST. Take any edge `e` of `T` and remove it: `T` falls into two pieces, and those pieces form a cut that `e` is the only edge of `T` to cross. If another edge `f` crossing that cut were lighter than `e`, then `T − e + f` would be a spanning tree lighter than `T`, which is impossible. With distinct weights, every other crossing edge is therefore strictly heavier, so `e` is the **only** lightest edge across that cut, and by the cut property every MST contains `e`. That holds for each of the `n − 1` edges of `T`, so every MST contains all of `T`, and having `n − 1` edges itself, equals `T`. Prim and Kruskal both return an MST, so they return this one.
- **Ties allow several MSTs but don't force them.** In a triangle with edges `a–b` 1, `b–c` 1 and `a–c` 3, two edges tie, yet the only tree of weight 2 is `{a–b, b–c}` (the other two trees weigh 4). The argument above still works whenever each tree edge is the only lightest edge across its cut, as here.
- **Negative weights are fine.** The argument only compares weights of single edges; it never adds them along a path. Unlike Dijkstra (Lecture 5), both algorithms work with negative edge weights.
- **Shifting and negating.** Adding the same constant `c` to every weight adds `c(n − 1)` to **every** spanning tree, so the same trees stay minimum (shortest paths don't survive this, as [[Lecture 5 - Dijkstra#A bogus reduction: adding a constant|Lecture 5]] showed by adding 5 to every edge, because paths have different numbers of edges). Negating every weight is different: it turns the heaviest spanning tree into the lightest, so running Prim or Kruskal on the negated weights finds a **maximum** spanning tree.

---

## 7. Prim vs Kruskal

Both algorithms find a tree of the same, minimum weight, but when there are ties they can find **different** trees. The slides' last figure shows this on a graph with 7 vertices. The slides only label `A`; the other labels here are ours:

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

Kruskal's sorted edge list, with equal weights taken in the order shown: `DE 2, CE 2, EF 3, CF 4, FG 4, AB 5, CD 5, BC 7, AF 7, EG 7, BF 9, AG 12`. In particular, its weight-7 edges come in the order `BC`, `AF`, `EG`.

| Insertion order | Prim from `A` | Kruskal |
|---|---|---|
| 1 | AB 5 | DE 2 |
| 2 | AF 7 | CE 2 |
| 3 | FE 3 | EF 3 |
| 4 | EC 2 | FG 4 |
| 5 | ED 2 | AB 5 |
| 6 | FG 4 | BC 7 |
| Weight | 23 | 23 |

The trees share five edges and differ in one: Prim's second step faces a tie between `AF` 7 and `BC` 7 and takes `AF`, while Kruskal, taking the weight-7 edges in the order `BC`, `AF`, `EG`, inserts `BC` first, which completes its tree. These are the graph's only two MSTs. Notice also how differently they grow: Prim's tree is one piece from the first step, while Kruskal starts with the cheap edges in the middle of the graph, wherever they are.

> [!question]- Trace it: in Kruskal's run above, which edges are discarded, and which are never looked at?
> Discarded: `CF` 4 (`C` and `F` are already joined through `E`) and `CD` 5 (`C` and `D` are joined through `E`). Inserting `BC` 7, the first of the weight-7 edges in the order `BC`, `AF`, `EG`, makes `count = 6 = n − 1`, so the loop stops and never looks at `AF` 7, `EG` 7, `BF` 9 or `AG` 12. Had `AF` come before `BC` among the weight-7 edges, Kruskal would have built exactly Prim's tree.

The practice sheet sums up the differences:

| | Prim | Kruskal |
|---|---|---|
| Starts from | an arbitrary start vertex | the cheapest edge in the whole graph |
| Partial result | always one connected tree | usually a forest of several trees |
| Each step adds | the cheapest edge to a **new vertex** | the cheapest remaining edge that joins **two components** |
| Key structure | priority queue of crossing edges (or key array) | sorted edge list plus union-find |
| Running time (`n` vertices, `m` edges) | `O(n²)` with an array, `O(m log n)` with a heap | `O(m log n)` (the sort, and the finds) |
| Better for | **dense** graphs (`m` close to `n²`) | **sparse** graphs (`m` close to `n`), or edges already sorted |

The slides say Kruskal "proves more efficient on sparse graphs": with `m` close to `n`, its `O(m log n)` is about `O(n log n)`, far below the array Prim's `O(n²)`. (Heap Prim has the same `O(m log n)` bound, so on sparse graphs it does as well as Kruskal; the contrast is with the array version.) On a dense graph, with `m` close to `n²`, the array Prim's `O(n²)` beats Kruskal's `O(m log n) = O(n² log n)`. If the edges come already sorted, Kruskal skips the sort; with union by size alone its finds still keep the worst case at `O(m log n)`, but the saving is real.

---

## Cheat sheet

- **Spanning tree:** connects all `n` vertices, no cycle, exactly `n − 1` edges. **MST:** a spanning tree of minimum total weight. Needs a **connected, undirected, weighted** graph.
- **Several MSTs** can exist (all with the same weight); with **distinct weights** the MST is unique (ties allow several but don't force them). With all weights equal, any BFS or DFS tree is an MST.
- **Preprocess:** drop self-loops; of parallel edges keep only the lightest. The graph is then simple: `m ≤ n(n − 1)/2` for `n` vertices and `m` edges.
- **Prim:** start anywhere; repeat "add the lightest edge with exactly one end in the tree" until all `n` vertices are in. The partial result is always one tree.
- **Prim's time:** `O(mn)` naive (`n − 1` sweeps of all `m` edges), `O(n²)` with a key array (best for dense graphs), `O(m log n)` with a binary heap, `O(m + n log n)` with a more sophisticated priority queue (Fibonacci heap).
- **Kruskal:** sort edges by weight; insert an edge if its ends are in **different components** and merge them; stop at `count = n − 1`. The partial result is a forest.
- **Union-find:** `find` walks parent pointers to the root; `union` hangs the smaller tree under the larger, so `find` is `O(log n)`. Kruskal's total is `O(m log n)`: the sort and the finds can each cost that much. Already-sorted edges save the sort, not the finds.
- **Cut property:** a lightest edge crossing any cut is in some MST, even one that contains the edges chosen so far, if none of them crosses the cut. Both algorithms only pick such edges, so both are optimal.
- **Weights:** negative weights are fine; adding a constant to every weight keeps the same MSTs; negating every weight finds a maximum spanning tree.
- **Ties** let Prim and Kruskal (or two runs of Prim from different start vertices) return different trees, always with the same weight.
- **MST ≠ shortest-path tree:** the MST minimizes the total weight, Dijkstra the distance from one vertex.

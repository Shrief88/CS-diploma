---
tags: [cs512, python, graphs, graph-representation, hash-table, bfs, dfs]
course: "CS512"
lecture: 4
date: 2026-12-14
source: "Lecture 4 Graph Algorithms.pdf, Lecture 4 Graph Algorithms (2).pdf"
---
# Lecture 4: Graph Algorithms

> [!summary] One-line version
> A **graph** `G = (V, E)` is a set of `n` vertices joined by `m` edges, stored either as **adjacency lists** (`Θ(m + n)` space, best for sparse graphs) or as an **adjacency matrix** (`Θ(n²)` space). From a starting vertex `s`, **breadth-first search** uses a queue to explore the graph layer by layer and finds the fewest-edge distance from `s` to every vertex; **depth-first search** uses a stack (or recursion) to go as deep as it can before backtracking. With adjacency lists, both find every vertex reachable from `s` in **linear time, `O(m + n)`**.

Previous: [[Lecture 3 - Greedy Algorithms]] · Next: [[Lecture 5 - Dijkstra]] · Problem solving: [[Lecture 4 - Problem Solving]]

> [!info] Where the material comes from
> The sections follow the lecture's two slide decks (graphs and their representations, then graph search), with the practice sheet's questions 1 to 8 worked on [[Lecture 4 - Problem Solving]]. The Python code, the trace tables, the Augmented-BFS pseudocode and the BFS tree are added here; additions and slide fixes are marked in place.

---

## 1. What a graph is

When you hear "graph", you probably think of a plot with an x-axis and a y-axis, such as a plot comparing the curves `f(n) = n` and `f(n) = log n`. In algorithms, a graph is something else: a way to represent **a set of objects and the pairwise relationships between them**, such as people and their friendships. The slides draw one as five circles (the objects) joined by eight lines (the relationships); there are no axes at all.

- The objects are the **vertices** (singular: **vertex**), also called **nodes**.
- The relationships are the **edges**. An edge joins two vertices, its **endpoints**, and two vertices joined by an edge are **neighbors**.
- We write `G = (V, E)` for the graph `G` with vertex set `V` and edge set `E`.

Graphs show up wherever things are connected:

| Application | Vertices | Edges |
|---|---|---|
| Road network (driving directions) | Intersections | Road segments |
| World Wide Web | Web pages | Hyperlinks, from the page with the link to the page it points to |
| Social network | People | Friendship, or "follows" |
| The Internet | End hosts and routers | Physical or wireless connections |
| Course planning (precedence constraints) | Courses | "Must take this one before that one" |

The slides also list web crawling (how a search engine finds pages), friend finders, network broadcast routing, garbage collection (finding the memory a program can still reach from its variables, so the rest can be freed), model checking (exploring every state a finite state machine can reach, to check that no bad state is among them), and solving puzzles and games.

### Puzzles as graphs

A puzzle becomes a graph once you let each **state** be a vertex and each **move** be an edge. This is called a **configuration graph**.

**2×2×2 Rubik's cube.** The configuration graph has one vertex for every possible arrangement of the cube and one edge for every basic move. The solved cube is one vertex; its neighbors are the arrangements one move away, the next layer holds the arrangements that need a minimum of two moves, and so on. The slides draw the first two layers like this (only a few of the vertices are shown; "2 moves away" means the arrangements that need a minimum of two moves):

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

Searching outward from the solved state layer by layer (breadth-first search, section 6) finds the fewest moves needed to solve any arrangement. For a 2×2×2 cube this is feasible; for a 7×7×7 cube the graph is so large that the search would take longer than the lifetime of the universe.

**8-puzzle.** A 3×3 board holds tiles 1 to 8 and one blank square (`_` below). Each board is a vertex, and each move slides a tile next to the blank into it, which gives 2 to 4 neighbors per board. Solving the puzzle means finding a path from the start board to the goal board. The slides' start and goal:

```text
Start      Goal
1 2 3      1 2 3
8 _ 4      4 5 6
7 6 5      7 8 _
```

The blank starts in the middle, so the start has four neighbors, the first layer of the slides' search tree:

| Slide into the blank | Resulting board (rows) |
|---|---|
| 2 (blank moves up) | `1 _ 3` / `8 2 4` / `7 6 5` |
| 4 (blank moves right) | `1 2 3` / `8 4 _` / `7 6 5` |
| 6 (blank moves down) | `1 2 3` / `8 6 4` / `7 _ 5` |
| 8 (blank moves left) | `1 2 3` / `_ 8 4` / `7 6 5` |

Each of these boards has its own neighbors (one of which is the start again), and the tree keeps growing level by level.

> [!warning] The slides' goal can't be reached from their start
> Reading the tiles row by row and skipping the blank, the start is `1 2 3 8 4 7 6 5`, which has 7 pairs out of order (8 before 4, 7, 6, 5; 7 before 6, 5; 6 before 5), and the goal has 0. On a 3×3 board every move keeps this count even or odd, so the two boards lie in different pieces of the graph: a full BFS from the start explores all 181,440 reachable boards without finding the goal. The slides' start board is the usual **goal** of the textbook version of this puzzle; take the picture as an example of a configuration graph, not as a solvable instance.

---

## 2. Directed and undirected graphs

In an **undirected graph**, an edge is an **unordered pair** `{v, w}`: the edge `(v, w)` and the edge `(w, v)` are the same edge. (In undirected graphs, `(v, w)` is just a shorthand for `{v, w}`.) Friendship is undirected: if you are my friend, I am yours.

In a **directed graph**, each edge `(v, w)` is an **ordered pair** that travels from its first vertex `v`, the **tail**, to its second vertex `w`, the **head**. A hyperlink is directed: page `v` linking to page `w` doesn't mean `w` links back.

Here are the slides' two set-notation examples. First, an undirected graph with `V = {a, b, c, d}` and `E = {{a, b}, {a, c}, {b, c}, {b, d}, {c, d}}`:

```mermaid
flowchart LR
    a((a)) --- b((b))
    a --- c((c))
    b --- c
    b --- d((d))
    c --- d
```

Second, a directed graph with `V = {a, b, c}` and `E = {(a, b), (a, c), (b, c), (c, b)}`. The slide's edge list writes `(b, a)`, but its drawing has the arrow from `a` to `b`; these notes follow the drawing.

```mermaid
flowchart LR
    a((a)) --> b((b))
    a --> c((c))
    b --> c
    c --> b
```

In the directed graph, `(b, c)` and `(c, b)` are two different edges, one in each direction.

The slides also draw the same four vertices `s, v, w, t` both ways. Undirected, the edges are `{s, v}`, `{s, w}`, `{v, w}`, `{v, t}`, `{w, t}`; directed, they become `s → v`, `s → w`, `v → w`, `v → t`, `w → t`, so every arrow leads away from `s` and toward `t`:

```mermaid
flowchart LR
    s((s)) --> v((v))
    s --> w((w))
    v --> w
    v --> t((t))
    w --> t
```

A few more terms the lecture uses:

- **Parallel edges:** two or more edges with the same endpoints (in a directed graph, the same tail and the same head). Unless a question says otherwise, graphs in this lecture have none.
- **Self-loop:** an edge from a vertex to itself.
- **Path:** a sequence of edges that leads from one vertex to another, following the arrows in a directed graph.
- **Connected (undirected graph):** the graph is "in one piece": there is a path between every pair of vertices.
- **Strongly connected (directed graph):** every vertex can reach every other vertex **following the edge directions**. In the directed `a, b, c` example above, `a` reaches `b` and `c`, but nothing leads back to `a`, so that graph is not strongly connected. It is still **weakly connected**: ignore the directions and it is in one piece. When a question asks whether a directed graph is "connected" in the sense of getting from anywhere to anywhere, it means strongly connected.

---

## 3. Measuring the size of a graph

For a graph `G = (V, E)`:

- `n = |V|` is the number of **vertices**.
- `m = |E|` is the number of **edges**.

The running time of a graph algorithm is stated in terms of both, for example `O(m + n)`.

### How many edges can a graph have?

Take an undirected graph with `n` vertices, no parallel edges and no self-loops, and assume it is connected. What are the smallest and largest possible values of `m`?

- **Minimum `n − 1`.** Each edge can join at most one new vertex to the piece you have built so far, so you need `n − 1` edges to connect `n` vertices. A path `1 − 2 − 3 − ... − n` uses exactly that many.
- **Maximum `n(n − 1)/2`.** Without parallel edges or self-loops, each pair of different vertices has at most one edge. Each of the `n` vertices pairs with the `n − 1` others, and that counts every pair twice (once from each end), so there are `n(n − 1)/2` pairs. The graph with every pair joined reaches it.

So `m` is `Ω(n)` (at least linear in `n`) and `O(n²)` (at most quadratic in `n`). The conditions matter: if the graph doesn't have to be connected, it can have zero edges; each allowed self-loop adds one more edge per vertex (up to `n(n + 1)/2` in total); and if parallel edges are allowed, a graph with at least two vertices can have as many edges as you like.

A connected graph doesn't need **exactly** `n − 1` edges, only at least that many. A cycle on `n` vertices (`1 − 2 − ... − n − 1`) is connected and has `n` edges.

> [!question]- Trace it: a connected undirected graph has 6 vertices, no parallel edges and no self-loops. What are the fewest and the most edges it can have?
> Fewest `6 − 1 = 5` (for example, a path through all six vertices). Most `6 · 5 / 2 = 15` (every pair joined).

### Sparse and dense graphs

Informally, a graph is **sparse** if `m` is close to linear in `n`, and **dense** if `m` is close to quadratic in `n`. There is no sharp cut-off:

- Graphs with `O(n log n)` edges are usually considered sparse.
- Graphs with `Ω(n² / log n)` edges are usually considered dense.
- Graphs in between, such as those with about `n^(3/2)` edges, can count as either, depending on the application.

Road networks and the Web are sparse: an intersection meets a handful of roads, and a page links to a tiny fraction of all pages. Whether a graph is sparse or dense decides which representation (next section) is better.

---

## 4. Representing a graph

An algorithm can't work on a drawing; it needs the graph in memory. The lecture gives two standard ways: **adjacency lists** and the **adjacency matrix**. The examples below use this graph from the slides, with vertices 1 to 4:

```mermaid
flowchart LR
    v1((1)) --- v2((2))
    v2 --- v3((3))
    v2 --- v4((4))
    v3 --- v4
```

### Adjacency lists

The slides describe adjacency lists as four ingredients:

1. An array containing the graph's vertices.
2. An array containing the graph's edges.
3. For each edge, a pointer to each of its two endpoints.
4. For each vertex, a pointer to each of its **incident** edges (the edges it is an endpoint of).

In practice, and in all the code below, you store the part that algorithms use most: for each vertex, the list of its neighbors. In Python that is a dictionary that maps each vertex to a list (our code):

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

In an undirected graph, every edge between two different vertices appears **twice**, once in each endpoint's list: the edge `{2, 3}` puts 3 in `graph[2]` and 2 in `graph[3]`. In a directed graph, the edge `(v, w)` appears only in `v`'s list, the list of the edges **leaving** `v`. (A self-loop at `v` has only one endpoint; the usual convention, and the one used here, stores it once, in `v`'s list. So in an undirected graph a non-loop edge gives two list entries and a loop gives one. None of the lists in this lecture's examples has a loop.)

**Space.** The dictionary has one entry per vertex (`n` entries). For an undirected graph without self-loops the lists hold `2m` items in total (`m` for a directed one). So adjacency lists take **`Θ(m + n)`** space: space that grows in proportion to `m + n`, up to a constant factor, in both directions.

### Hash tables

Why not just use a list indexed by vertex number? That works when the vertices are numbered `0` to `n − 1`, but real vertices are often names (`'s'`, `'Cairo'`) or large, scattered IDs (a user number like 48,213,557). Searching a plain list of `(vertex, neighbors)` pairs for the right vertex takes `O(n)` time, and an array indexed by ID would need a slot for every possible ID. A **hash table** fixes both: it finds an item by its key in expected constant time, using space proportional to the number of items.

The Python dictionary above is a hash table, a data structure the slides introduce here because it is how you find a vertex's list quickly. A hash table stores an unordered set of items, each with a unique identifier called its **key** (such as an ID number) and associated values. It supports three operations:

- `Insert(k)`: insert key `k`.
- `Lookup(k)`: check whether key `k` is in the table.
- `Delete(k)`: remove key `k`.

With a good hash function and a table that grows with its contents, each operation takes **constant time in expectation** (on average, not always). Python's `dict` and `set`, Java's `HashMap` and `HashSet`, and C++'s `unordered_map` are all hash tables.

**How it works (chaining).** The table is an array of `b` **buckets** `B₀, B₁, ..., B_(b−1)`. A **hash function** `h` turns a key into a bucket number, and each bucket holds a linked list of the keys that landed in it. `Lookup` and `Delete` on key `k` take time **linear in the length of `k`'s bucket list**, because they may have to walk that list. `Insert` has to walk the list too if it must first check that `k` isn't already there; if you know `k` is new, you can skip the check and add it at the head of the list in constant time.

With `k` keys spread evenly over `b` buckets, a list holds `k / b` keys on average. A good hash function spreads the keys evenly, and real hash tables add buckets as they fill up, so `k / b` stays below a small constant. That is where the expected `O(1)` comes from. If many keys land in the same bucket, one operation can take `O(k)`.

**Example (slides).** A table with 5 buckets and `h(x) = (13x + 2) mod 5`, after inserting `1, 2, 4, 7, 8`:

| `x` | `13x + 2` | `h(x)` |
|---|---|---|
| 1 | 15 | 0 |
| 2 | 28 | 3 |
| 4 | 54 | 4 |
| 7 | 93 | 3 |
| 8 | 106 | 1 |

| Bucket | List |
|---|---|
| `B₀` | 1 |
| `B₁` | 8 |
| `B₂` | empty (NIL) |
| `B₃` | 2 → 7 |
| `B₄` | 4 |

Keys 2 and 7 **collide** (both hash to 3), so `B₃` holds a list of two. Looking up 7 means computing `h(7) = 3` and walking `B₃`'s list. The slides draw the list in insertion order (2 then 7); an insert-at-head table would hold 7 → 2 instead.

> [!question]- Trace it: in the same table, which bucket does 12 go to, and how long is that bucket's list afterward?
> `13 · 12 + 2 = 158`, and `158 mod 5 = 3`, so 12 goes to `B₃`, whose list grows to three keys: 2, 7 and 12.

### The adjacency matrix

Label the vertices `1, 2, ..., n`. The **adjacency matrix** of `G` is an `n × n` grid (a two-dimensional array) of zeros and ones:

`A[i][j] = 1` if the edge `(i, j)` belongs to `E`, and `0` otherwise.

For the 4-vertex graph above:

| | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| **1** | 0 | 1 | 0 | 0 |
| **2** | 1 | 0 | 1 | 1 |
| **3** | 0 | 1 | 0 | 1 |
| **4** | 0 | 1 | 1 | 0 |

**Undirected graphs give a symmetric matrix:** `A[i][j] = A[j][i]`, because the edge `{i, j}` is the same as `{j, i}`. The slides then build three variants on a second 4-vertex graph with the edges `{1, 3}`, `{2, 3}`, `{2, 4}`, `{3, 4}`:

| Undirected | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| **1** | 0 | 0 | 1 | 0 |
| **2** | 0 | 0 | 1 | 1 |
| **3** | 1 | 1 | 0 | 1 |
| **4** | 0 | 1 | 1 | 0 |

**A self-loop** at vertex `i` puts a 1 on the diagonal, at `A[i][i]`. Adding a self-loop at vertex 1 changes only the top-left entry:

| With a self-loop at 1 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| **1** | **1** | 0 | 1 | 0 |
| **2** | 0 | 0 | 1 | 1 |
| **3** | 1 | 1 | 0 | 1 |
| **4** | 0 | 1 | 1 | 0 |

**In a directed graph,** the row is the **source** (tail) and the column is the **destination** (head). The slides' directed version has the edges `1 → 3`, `2 → 4`, `3 → 2`, `3 → 4` and `4 → 3`:

| Directed (row = source) | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| **1** | 0 | 0 | 1 | 0 |
| **2** | 0 | 0 | 0 | 1 |
| **3** | 0 | 1 | 0 | 1 |
| **4** | 0 | 0 | 1 | 0 |

The edge `1 → 3` gives `A[1][3] = 1`, but `A[3][1] = 0` because there is no edge back, so the matrix is no longer symmetric.

**Space.** The matrix always has `n²` entries, however few edges there are: **`Θ(n²)`** space.

### Converting a matrix to adjacency lists

To turn a matrix into adjacency lists, go through it row by row. For the vertex `u` of the current row, add every `w` whose entry `A[u][w]` is 1 to `u`'s list (our code, with vertices numbered from 0 as Python does):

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

Each row takes `O(n)` time and there are `n` rows, so the conversion takes `O(n²)`. You can't do better in general: you have to read all `n²` entries to know where the 1s are.

### Which is better?

The slides' answer: **"it depends"**, on two things.

| | Adjacency lists | Adjacency matrix |
|---|---|---|
| Space | `Θ(m + n)` | `Θ(n²)` |
| Is `(v, w)` an edge? | Scan `v`'s list: up to `deg(v)` steps | One lookup, `A[v][w]`: `O(1)` |
| List all neighbors of `v` | `deg(v)` steps | Scan a whole row: `n` steps |
| Good for | Sparse graphs; exploring a graph (BFS, DFS) | Dense graphs; fast edge checks |

Here `deg(v)` is the length of `v`'s list: in an undirected graph without self-loops, the **degree** of `v` (the number of edges at `v`); in a directed graph, the **out-degree** of `v` (the number of edges leaving `v`). Under the convention above, a self-loop adds one entry to `v`'s list.

1. **Density.** The matrix is efficient for a dense graph, where most entries are 1 anyway, but wasteful for a sparse graph, where almost all entries are 0.
2. **Operations.** Exploring a graph means repeatedly asking "what are the neighbors of `v`?", which adjacency lists answer directly. That is why the search algorithms below assume adjacency lists.

The Web is the extreme case. It has at least 10 billion pages (`10¹⁰` vertices), so its adjacency matrix would have about `(10¹⁰)² = 10²⁰` (100 quintillion) entries, far too many to store or process. Its adjacency lists only need space proportional to the number of pages plus links.

> [!note] "Dense" doesn't mean "more than `n²`"
> One slide says "graphs `O(n²)` or more" are dense. An undirected graph without parallel edges or self-loops can never have more than `n(n − 1)/2` edges, so read it as "graphs whose edge count is close to `n²`", as the sparse/dense definition in section 3 says.

---

## 5. The graph search problem

### Why search a graph?

- **Checking connectivity.** In a road network or a computer network, a basic sanity check is that you can get from anywhere to anywhere else.
- **Degrees of separation.** In the movie network, vertices are actors and an undirected edge joins two actors who appeared in the same movie. An actor's **Bacon number** is the fewest hops needed to reach the actor Kevin Bacon: Bacon himself has Bacon number 0, everyone who appeared in a movie with him has 1, everyone who appeared with someone who has 1 (but not with Bacon) has 2, and so on. It is a riff on the older **Erdős number**, the degrees of separation from the mathematician Paul Erdős in the co-authorship graph (researchers, joined when they have written a paper together).

### The problem

- **Input:** a graph `G = (V, E)`, undirected or directed, and a starting vertex `s ∈ V`.
- **Goal:** find the vertices of `G` that are **reachable** from `s`, meaning there is a path from `s` to them.

The search should find every reachable vertex **without exploring anything twice**.

The slides show the difference direction makes on the same four vertices. Undirected, with the edges `{s, u}`, `{s, v}`, `{u, v}`, `{u, w}`, `{v, w}`, every vertex is reachable from `s`: `{s, u, v, w}`.

```mermaid
flowchart LR
    s((s)) --- u((u))
    s --- v((v))
    u --- v
    u --- w((w))
    v --- w
```

If the edges are directed as below instead, only `{s, u, v}` is reachable. `w` has edges to `u` and `v`, but no edge points **into** `w`, so you can't get there from `s`.

```mermaid
flowchart LR
    s((s)) --> u((u))
    s --> v((v))
    u --> v
    w((w)) --> u
    w --> v
```

### Generic search

The slides start with a search that leaves one choice open:

```text
GenericSearch(G, s)
    mark s as explored, all other vertices as unexplored
    while there is an edge (v, w) ∈ E with v explored and w unexplored:
        choose some such edge (v, w)
        mark w as explored
```

In a directed graph, the edge has to lead **from** the explored `v` **to** the unexplored `w`: you can only travel along an edge in its own direction.

**Postcondition:** when it stops, a vertex is reachable from `s` **if and only if** it is marked as explored. The **frontier** is the boundary between the explored and the unexplored part of the graph, and the loop looks for an edge you can travel from the explored side to the unexplored side. Each iteration moves one vertex across the frontier, and the search ends when no edge leads out of the explored part. In the directed example above, the search ends with `{s, u, v}` explored even though the edges `w → u` and `w → v` touch the explored part: they point the wrong way.

**Example (slides).** Take the undirected graph with edges `{s, u}`, `{s, v}`, `{u, v}`, `{u, w}`, `{v, w}`:

| Iteration | Edges that qualify | Chosen | Marked |
|---|---|---|---|
| start | | | `s` |
| 1 | `(s, u)`, `(s, v)` | `(s, u)` | `u` |
| 2 | `(s, v)`, `(u, v)`, `(u, w)` | `(u, w)` | `w` |
| 3 | `(s, v)`, `(u, v)`, `(w, v)` | any of them | `v` |

After that no edge leads from an explored vertex to an unexplored one, so the search stops with all four vertices explored. (For iteration 2 the slide lists only `(s, v)` and `(u, w)` as choices, but the drawing also has the edge `{u, v}`, so `(u, v)` qualifies too.)

The generic algorithm is **underspecified**: several edges can qualify in the same iteration, and it doesn't say which one to choose. **Breadth-first search and depth-first search are two specific rules for that choice.**

---

## 6. Breadth-first search (BFS)

### Exploring in layers

BFS explores the graph in **layers**:

- **Layer 0** contains the starting vertex `s` and nothing else.
- **Layer 1** contains the vertices one hop away from `s`: its neighbors.
- **Layer `i`** contains the vertices that BFS reaches from layer `i − 1` and that aren't in an earlier layer.

BFS explores **all** of layer `i` immediately after finishing layer `i − 1`, like ripples spreading out from `s`. Vertices that are not reachable from `s` belong to no layer.

This is the slides' running example. The edges are `{s, a}`, `{s, b}`, `{a, c}`, `{b, c}`, `{b, d}`, `{c, d}`, `{c, e}`, `{d, e}`:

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

**How many layers can there be?** Take an undirected, connected graph with `n ≥ 2` vertices. It has at least **2** layers: if `s` is joined to every other vertex, everything is in layer 1. It has at most **`n`** layers: in a path `s − v₂ − v₃ − ... − vₙ`, each vertex is one layer further than the last.

The slides' answer, "2 and `n`", assumes the graph is connected. If `s` has no edges at all, there is only layer 0.

### The algorithm

BFS needs a **queue**: a first-in first-out list. You add vertices at the **end** (**enqueue**) and remove them from the **front** (**dequeue**), so vertices leave in the order they arrived, which is exactly layer by layer.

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

**Postcondition:** a vertex is reachable from `s` if and only if it is marked as explored.

In Python (our code), `collections.deque` is the queue, because removing from the front of a plain list with `pop(0)` shifts every remaining element and costs `O(n)`:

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

`explored` is a Python `set`, a hash table (section 4), so checking `w not in explored` takes expected `O(1)` time.

A vertex is marked **when it is added to the queue**, not when it is removed. That way no vertex is ever added twice: once it is in the queue, its mark stops every other neighbor from adding it again.

### Trace

BFS from `s` on the example graph, taking each vertex's neighbors in the order shown in `graph` above (the slides' figures show the same steps):

| Iteration | Remove `v` | Edges examined | Newly explored | Queue afterward (front first) |
|---|---|---|---|---|
| start | | | `s` | `s` |
| 1 | `s` | `(s, a)`, `(s, b)` | `a`, `b` | `a, b` |
| 2 | `a` | `(a, s)` skip, `(a, c)` | `c` | `b, c` |
| 3 | `b` | `(b, s)` skip, `(b, c)` skip, `(b, d)` | `d` | `c, d` |
| 4 | `c` | `(c, a)` skip, `(c, b)` skip, `(c, d)` skip, `(c, e)` | `e` | `d, e` |
| 5 | `d` | all neighbors explored | | `e` |
| 6 | `e` | all neighbors explored | | empty: stop |

The vertices are explored in the order `s, a, b, c, d, e`: layer 0, then layer 1, then layer 2, then layer 3.

> [!tip] The queue holds at most two layers
> At any moment, the queue holds some vertices of layer `i` at the front and the layer `i + 1` vertices they discovered behind them. Because the front is always the oldest vertex, BFS can't start layer `i + 1` until all of layer `i` has been removed. That is why a queue gives you layers.

### Running time: `O(m + n)`

BFS runs in **linear time**, `O(m + n)`, assuming the graph is in adjacency lists and that checking or setting a vertex's mark takes `O(1)` (true for an array of flags, and expected for a hash set like Python's `set`):

- **Vertices:** a vertex is added to the queue only when it is marked, and it is marked once, so there are at most `n` removals. Marking everything unexplored at the start is another `O(n)`.
- **Edges:** each vertex's adjacency list is scanned once, when that vertex is removed. The lists hold at most `2m` items in total for an undirected graph (`m` for a directed one), so all the scans together take `O(m)`.

Adding these gives `O(m + n)`. An algorithm is **linear time** when it runs in `O(N)` on an input of size `N`, and a graph in adjacency-list form has size `N = Θ(m + n)`, so `O(m + n)` is linear in the input. A search from `s` only scans the lists of the vertices it reaches, so the main loop costs `O(m_s + n_s)` for the `n_s` reachable vertices and the `m_s` edges among them; the vertices BFS never reaches cost nothing beyond the initial marking (`O(n)`), and `O(m + n)` covers everything.

With an **adjacency matrix**, finding `v`'s neighbors means scanning a whole row of `n` entries, so BFS takes `Θ(n²)` in the worst case. On a connected graph it scans all `n` rows whatever the number of edges, so even a sparse connected graph costs `Θ(n²)`.

### The BFS tree

*Added: the slides don't name it, but the practice sheet asks about it.* Every vertex other than `s` is discovered through exactly one edge, the edge `(v, w)` that was being examined when `w` was marked. Call `v` the **parent** of `w`. These discovery edges form the **BFS tree**: it contains every reachable vertex, and its edges always go from one layer to the next.

In the trace above, the BFS tree has the edges `(s, a)`, `(s, b)`, `(a, c)`, `(b, d)` and `(c, e)`. The edges `(b, c)`, `(c, d)` and `(d, e)` are not in the tree: when they were examined, the other endpoint was already explored.

The BFS tree is **not unique**. It depends on the order of the adjacency lists. Here `c` was discovered from `a` because `a` came before `b` in `s`'s list; if `b` had come first, `c` would have been discovered from `b`, and the tree would contain `(b, c)` instead of `(a, c)`. The order of exploration changes too (`s, b, a, ...`), but the layers are always the same.

```python
graph = {1: [2, 4], 2: [1, 3], 3: [2, 4], 4: [1, 3]}   # a cycle 1-2-3-4-1
bfs(graph, 1)
```

> [!question]- Trace it: what is the parent of vertex 3 in the BFS tree, and what changes if vertex 1's list is `[4, 2]` instead?
> With `graph[1] = [2, 4]`, the queue is `2, 4`, so 2 is removed first and discovers 3: the parent of 3 is 2. With `[4, 2]`, 4 is removed first and discovers 3, so the parent is 4. Same layers (`{1}`, `{2, 4}`, `{3}`), different trees.

---

## 7. Shortest paths with BFS

The **length** of a path, here, is its number of edges. `dist(s, v)` is the length of a **shortest path** from `s` to `v`: the fewest edges you need to get from `s` to `v`. A Bacon number is exactly `dist(Kevin Bacon, actor)` in the movie network.

BFS computes these distances almost for free. The layer that contains `v` is `dist(s, v)`: layer 1 is everything one edge away, layer 2 everything two edges away (and not closer), and so on. **Augmented-BFS** records it: it keeps a label `l(v)` for every vertex, starting at `l(s) = 0` and `l(v) = +∞` for the rest, and sets `l(w) = l(v) + 1` when `v` discovers `w`. The slides describe it in words; this pseudocode is ours (the two new lines are the ones with `l`):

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

In Python (our code):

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

Here `dist[w] == math.inf` plays the role of "`w` is unexplored", so no separate `explored` set is needed.

**Trace (slides).** On the running example:

| Iteration | Remove `v` | Labels set | Queue afterward |
|---|---|---|---|
| start | | `l(s) = 0`, the rest `+∞` | `s` |
| 1 | `s` | `l(a) = l(b) = 0 + 1 = 1` | `a, b` |
| 2 | `a` | `l(c) = l(a) + 1 = 2` | `b, c` |
| 3 | `b` | `l(d) = l(b) + 1 = 2` | `c, d` |
| 4 | `c` | `l(e) = l(c) + 1 = 3` | `d, e` |
| 5, 6 | `d`, then `e` | none | empty |

At the end, every `l(v)` equals `dist(s, v)`, which is also the number of the layer that contains `v`.

**Correctness and running time.** The slides state this result for every undirected or directed graph `G = (V, E)` in adjacency-list representation and every starting vertex `s`:

1. At the end of Augmented-BFS, `l(v) = dist(s, v)` for every `v ∈ V`, or `+∞` if no path from `s` to `v` exists.
2. Augmented-BFS runs in `O(m + n)` time: it is BFS plus one constant-time assignment per discovered vertex.

Why (1) holds, in two steps:

- **A label is never too small.** Every finite label records a real path: `l(w) = l(v) + 1` is set while following the edge `(v, w)`, so following parents back from `w` gives a path from `s` with exactly `l(w)` edges. A shortest path can't be longer than that path, so `dist(s, w) ≤ l(w)`.
- **A label is never too big.** The queue releases vertices in order of their labels (all the 0s, then all the 1s, ...). Take a shortest path `s = v₀, v₁, ..., v_k = w` and walk along it: if `l(v_(i−1)) ≤ i − 1`, then when `v_(i−1)` is dequeued it examines `v_i`, which either already has a label (given earlier, so at most `i`) or gets `l(v_i) = l(v_(i−1)) + 1 ≤ i`. Starting from `l(s) = 0`, this gives `l(w) ≤ k = dist(s, w)`.

Together, `l(w) = dist(s, w)`. Unreachable vertices are never discovered and keep `+∞`.

Where the slides print `+∝` or `+1` for a label, they mean `+∞`.

> [!warning] BFS distances count edges, not weights
> BFS finds the path with the **fewest edges**. If every edge has the same positive length, that is also the shortest path in total length. If edges have different lengths (kilometers on a road map), the fewest-edge path may or may not be the shortest: two 1 km roads beat one 5 km road, and BFS would pick the single road. Dijkstra's algorithm, the topic of [[Lecture 5 - Dijkstra]], handles nonnegative edge lengths.

---

## 8. Depth-first search (DFS)

### Why another search?

BFS already finds every reachable vertex in linear time and computes shortest-path distances along the way. **Depth-first search** is another linear-time search with its own applications that BFS doesn't cover. The slides mention two for later: a **topological ordering** of a directed acyclic graph (a directed graph with no cycle; the ordering lists its vertices so that every edge points forward, like an order of tasks that respects all "before" constraints) and the **connected components** of a directed graph.

### The idea: go deep, then backtrack

BFS is cautious: it finishes a whole layer before going further. DFS is its more aggressive cousin. It **always explores from the most recently discovered vertex**, and goes back (**backtracks**) only when it has nowhere new to go, like exploring a maze: follow one corridor as far as it goes, and step back only at a dead end. Like BFS, DFS marks a vertex as explored the first time it discovers it.

The slides walk DFS through the running example, choosing neighbors as they go:

| Step | At | What happens |
|---|---|---|
| 1 | `s` | Starts at `s` (#1); examines `(s, a)` first and discovers `a` (#2) |
| 2 | `a` | Unlike BFS, doesn't go back for `b`: moves on from `a` and discovers `c` (#3) |
| 3 | `c` | Examines `c`'s neighbors in some order; say it discovers `d` (#4) |
| 4 | `d` | Discovers `e` (#5) |
| 5 | `e` | Both of `e`'s neighbors (`c`, `d`) are explored: dead end, backtrack to `d` |
| 6 | `d` | Discovers the last vertex, `b` (#6), perhaps after finding `c` explored |
| 7 | `b` | All of `b`'s neighbors are explored: backtrack to `d`, then `c`, then `a`, then `s` |
| 8 | `s` | Its remaining neighbor `b` is already explored: stop |

The order of discovery is `s, a, c, d, e, b`. A different neighbor order gives a different, equally valid, DFS order, as the code below shows.

### Iterative DFS (with a stack)

To turn BFS into DFS, make two changes:

1. Use a **stack** (last-in first-out) instead of the queue (first-in first-out), so the most recently added vertex comes out first.
2. **Postpone** the "is it explored?" check until **after** removing a vertex from the stack.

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

Because of change 2, a vertex can be on the stack several times; only the first copy popped does any work, and later copies are skipped. (The slides say "front of S"; for a stack, the front is the top.)

In Python (our code), a list is the stack: `append` pushes onto the top and `pop()` removes from the top, both `O(1)` (for `append`, on average over many pushes). The neighbors are pushed in **reverse** order, so the first neighbor in the list ends up on top and is explored first, which matches the recursive version below:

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

**Trace.** The stack is written bottom to top, so the rightmost vertex is the top. The first four rows are the slides' "Stack for DFS" example:

| Step | Pop | Action | Stack afterward |
|---|---|---|---|
| start | | | `s` |
| 1 | `s` | mark `s`, push `b`, `a` | `b, a` |
| 2 | `a` | mark `a`, push `c`, `s` | `b, c, s` |
| 3 | `s` | already explored: skip | `b, c` |
| 4 | `c` | mark `c`, push `e`, `d`, `b`, `a` | `b, e, d, b, a` |
| 5 | `a` | skip | `b, e, d, b` |
| 6 | `b` | mark `b`, push `d`, `c`, `s` | `b, e, d, d, c, s` |
| 7, 8 | `s`, `c` | skip both | `b, e, d, d` |
| 9 | `d` | mark `d`, push `e`, `c`, `b` | `b, e, d, e, c, b` |
| 10, 11 | `b`, `c` | skip both | `b, e, d, e` |
| 12 | `e` | mark `e`, push `d`, `c` | `b, e, d, d, c` |
| 13 to 17 | `c`, `d`, `d`, `e`, `b` | skip all | empty: stop |

The order is `s, a, c, b, d, e`. It differs from the slides' walk (`s, a, c, d, e, b`) because the two runs take neighbors in different orders: here `c`'s list has `b` before `d`, while the slides' walk chooses `d` from `c` and then `e` before `b` from `d`. Both are depth-first.

**Why postpone the check?** Suppose you copy BFS and mark `w` as explored when you push it (and push only unexplored neighbors). On the running example, `b` is marked while `s` is processed, so `c` can no longer discover it: the search pops `s, a, c, d, e, b` and treats `b` as found from `s`, although a real DFS reaches `b` deep along a path. On some graphs the visit order itself stops being depth-first. Take the edges `{s, a}`, `{s, b}`, `{a, c}`, `{c, b}`, `{a, x}`, with the lists `s: [a, b]`, `a: [s, c, x]`, `b: [s, c]`, `c: [a, b]`, `x: [a]`. Marking on push visits `s, a, c, x, b`. But when DFS is at `c`, its neighbor `b` is still unexplored, so any DFS must go to `b` next: the real order is `s, a, c, b, x`. So the slides' iterative DFS, which pushes all neighbors at once, marks a vertex when it is **popped**, which is why the same vertex can be pushed more than once. (A stack version that pushes **one** unexplored neighbor at a time, the "path stack" drawn in some exercises, can mark on push, because it only ever pushes the neighbor it is about to explore.)

### Recursive DFS

DFS also has a short recursive version. The recursion's call stack does the job of the explicit stack:

```text
DFS(G, s)        // all vertices unexplored before the outer call
    mark s as explored
    for each edge (s, v) in s's adjacency list:
        if v is unexplored:
            DFS(G, v)
```

In Python (our code):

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

At any moment, the active calls form the **path** from `s` to the current vertex. A call returns (backtracks) once every neighbor of its vertex is explored.

```python
graph = {'S': ['A', 'B', 'C'], 'A': ['D', 'S'], 'B': ['D', 'S'],
         'C': ['D', 'S'], 'D': ['A', 'B', 'C']}
dfs(graph, 'S')
```

> [!question]- Trace it: in what order does `dfs` explore the vertices, and what is the path of active calls when `C` is discovered?
> `S, A, D, B, C`. From `S` it goes to `A`, then `D` (A's first unexplored neighbor), then `B`. `B`'s neighbors are all explored, so it backtracks to `D`, whose next unexplored neighbor is `C`. When `C` is discovered, the active calls are `S → A → D → C`.

### Running time: `O(m + n)`

DFS is linear time too, under the same assumptions as BFS: adjacency lists, marks checked and set in `O(1)` (expected for Python's `set`), and pushes in `O(1)` (for Python's `append`, on average over many pushes). Each vertex is marked once, and its adjacency list is scanned once, at the moment it is marked, so the scans cost `O(m)` in total and the vertices `O(n)`. In the iterative version, every scan pushes each neighbor, so the stack receives at most `2m + 1` pushes for an undirected graph without self-loops (`m + 1` for a directed graph) and each is popped once: still `O(m + n)`. As with BFS, only the lists of reached vertices are scanned.

> [!danger] Deep recursion crashes in Python
> Python stops a recursion after about 1000 nested calls. On a path graph with 5000 vertices, the recursive `dfs` raises `RecursionError: maximum recursion depth exceeded`, because each step along the path is one more nested call. Use `dfs_iterative` for large graphs.

---

## 9. BFS vs DFS

| | BFS | DFS |
|---|---|---|
| Data structure | Queue (first-in first-out) | Stack (last-in first-out), or recursion |
| When a vertex is marked | When it is added to the queue | When it is popped (iterative, pushing all neighbors) or when its call starts (recursive) |
| Order of exploration | Layer by layer, nearest first | As deep as possible, then backtrack |
| Shortest-path (fewest-edge) distances | Yes, with Augmented-BFS | No |
| Running time (adjacency lists) | `O(m + n)` | `O(m + n)` |
| Applications in the slides | Connectivity, shortest paths, puzzles (Rubik's cube) | Topological ordering, components of directed graphs |

Both solve the graph search problem: at the end, a vertex is explored if and only if it is reachable from `s`. They differ only in **which** frontier edge they follow next.

---

## Cheat sheet

- **Graph** `G = (V, E)`: vertices and edges; `n = |V|`, `m = |E|`. Undirected edge `{v, w}` (unordered); directed edge `(v, w)` from tail `v` to head `w`.
- **Edge counts** (undirected, connected, no parallel edges or self-loops): `n − 1 ≤ m ≤ n(n − 1)/2`, so `m` is `Ω(n)` and `O(n²)`. Sparse: `m` near linear in `n`; dense: near quadratic.
- **Adjacency lists:** each vertex maps to its neighbors (a Python `dict`); each undirected non-loop edge appears twice (a loop once); space `Θ(m + n)`. Best for sparse graphs and for searching.
- **Adjacency matrix:** `A[i][j] = 1` if `(i, j)` is an edge; symmetric for undirected graphs; row = source, column = destination for directed ones; space `Θ(n²)`; edge check `O(1)`. Matrix to lists: scan every row, `O(n²)`.
- **Hash table (chaining):** `Lookup`, `Delete` and a duplicate check cost `O(1 + length of the bucket's list)`, which is expected `O(1)` when keys spread evenly and the table grows to keep `k / b` small (`k` keys, `b` buckets). Inserting a key known to be new at the head of its list is `O(1)` (expected amortized `O(1)` counting resizes).
- **Graph search:** find every vertex reachable from `s`, exploring nothing twice. Generic search follows any edge from an explored to an unexplored vertex (in its own direction); BFS and DFS fix the choice.
- **BFS:** queue; mark when enqueued; explores in layers; `O(m + n)` with adjacency lists, `Θ(n²)` worst case with a matrix. The BFS tree (discovery edges) depends on the adjacency-list order; the layers don't.
- **Augmented-BFS:** `l(s) = 0`, others `+∞`, `l(w) = l(v) + 1` on discovery; ends with `l(v) = dist(s, v)` (fewest edges). That is guaranteed to be the shortest weighted path only when all edges have the same positive length; Dijkstra handles nonnegative weights.
- **DFS (iterative):** stack; pop, then check and mark; push all neighbors (reversed, to visit the first neighbor first); a vertex may be pushed several times; `O(m + n)`.
- **DFS (recursive):** mark `s`, recurse on each unexplored neighbor; the active calls are the current path; watch Python's recursion limit (about 1000).
- **Layers** in a connected graph with `n ≥ 2` vertices: at least 2, at most `n`.

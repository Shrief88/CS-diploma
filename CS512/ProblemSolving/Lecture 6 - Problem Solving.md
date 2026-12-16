---
tags: [cs512, python, minimum-spanning-tree, problem-solving]
course: "CS512"
lecture: 6
date: 2026-12-15
---
# Lecture 6: Problem solving

## Practice sheet

The sheet has four problems: three Prim runs (Q1 to Q3) and one Kruskal run (Q4). Its other pages are worked walkthroughs rather than questions (Prim and Kruskal on a 9-vertex graph) and a list of facts comparing the two algorithms; those facts are covered in [[Lecture 6 - Minimum Spanning Tree#7. Prim vs Kruskal|Prim vs Kruskal]].

### Q1: Prim on a 5-vertex graph with a parallel edge

> "Find the minimum spanning tree using Prim."

The graph has vertices `A` to `E` and the edges `AB` 7, a second `AB` 9 (drawn as a curve), `AC` 3, `AD` 12, `BE` 9, `CE` 7 and `DE` 5:

```mermaid
flowchart LR
    A((A)) ---|7| B((B))
    A ---|9| B
    A ---|3| C((C))
    A ---|12| D((D))
    B ---|9| E((E))
    C ---|7| E
    D ---|5| E
```

First remove the parallel edge, as the slides require ([[Lecture 6 - Minimum Spanning Tree#Loops and parallel edges|Loops and parallel edges]]): of the two `A–B` edges keep the lighter, `AB` 7. The sheet doesn't name a start vertex; start at `A`.

| Step | Tree vertices | Crossing edges, lightest first | Chosen | Total |
|---|---|---|---|---|
| 1 | A | AC 3, AB 7, AD 12 | AC 3 | 3 |
| 2 | A, C | AB 7, CE 7, AD 12 | AB 7 | 10 |
| 3 | A, C, B | CE 7, BE 9, AD 12 | CE 7 | 17 |
| 4 | A, C, B, E | DE 5, AD 12 | DE 5 | 22 |

In step 2, `AB` and `CE` tie at 7, and the table takes `AB` first. Taking `CE` first instead puts `E` in the tree, which exposes `DE` 5: it is now the lightest crossing edge, so `DE` joins **before** `AB`, giving the order `AC`, `CE`, `DE`, `AB`. Both orders end with the same four edges and the same cost.

The MST is `{AC, AB, CE, DE}` with total weight `3 + 7 + 7 + 5 = 22`, matching the sheet.

It is also the **only** MST, despite the tie. Remove any one of its edges and look at the cut that leaves: that edge is the only lightest edge across it. For example, removing `AB` cuts off `{B}`, which only `AB` 7 and `BE` 9 cross; removing `CE` cuts `{A, B, C}` from `{D, E}`, crossed by `CE` 7, `BE` 9 and `AD` 12. By the argument in [[Lecture 6 - Minimum Spanning Tree#6. Why the greedy choices are correct (added)|why the greedy choices are correct]], every MST must then contain all four edges.

### Q2: Prim on a 7-vertex graph

> "Construct the minimum spanning tree (MST) for the given graph using Prim's Algorithm."

```mermaid
flowchart LR
    n1((1)) ---|28| n2((2))
    n1 ---|10| n6((6))
    n2 ---|14| n7((7))
    n2 ---|16| n3((3))
    n6 ---|25| n5((5))
    n7 ---|24| n5
    n7 ---|18| n4((4))
    n5 ---|22| n4
    n3 ---|12| n4
```

Start at `1`, as the sheet's solution does:

| Step | Tree vertices | Crossing edges, lightest first | Chosen | Total |
|---|---|---|---|---|
| 1 | 1 | 1–6 10, 1–2 28 | 1–6 10 | 10 |
| 2 | 1, 6 | 6–5 25, 1–2 28 | 6–5 25 | 35 |
| 3 | 1, 6, 5 | 5–4 22, 5–7 24, 1–2 28 | 5–4 22 | 57 |
| 4 | 1, 6, 5, 4 | 4–3 12, 4–7 18, 5–7 24, 1–2 28 | 4–3 12 | 69 |
| 5 | 1, 6, 5, 4, 3 | 3–2 16, 4–7 18, 5–7 24, 1–2 28 | 3–2 16 | 85 |
| 6 | 1, 6, 5, 4, 3, 2 | 2–7 14, 4–7 18, 5–7 24 | 2–7 14 | 99 |

Step 2 is the instructive one: `6–5` (25) is heavy, but it is the only way out of `{1, 6}` other than `1–2` (28). Prim can't take the cheap edges in the middle of the graph until the tree reaches them.

The MST is `{1–6, 6–5, 5–4, 4–3, 3–2, 2–7}` with cost `10 + 25 + 22 + 12 + 16 + 14 = 99` units.

### Q3: Prim on a 7-vertex graph, cost only

> "Using Prim's Algorithm, find the cost of minimum spanning tree (MST) of the given graph."

**Sheet fix:** the sheet's figure labels two different vertices `e` (the top one and the far-right one). Here the far-right one is called `g`:

```mermaid
flowchart LR
    a((a)) ---|1| b((b))
    a ---|5| c((c))
    b ---|4| c
    b ---|8| d((d))
    b ---|7| e((e))
    c ---|6| d
    c ---|2| f((f))
    d ---|11| e
    d ---|9| f
    e ---|3| f
    e ---|10| g((g))
    f ---|12| g
```

Start at `a`:

| Step | Tree vertices | Crossing edges, lightest first | Chosen | Total |
|---|---|---|---|---|
| 1 | a | ab 1, ac 5 | ab 1 | 1 |
| 2 | a, b | bc 4, ac 5, be 7, bd 8 | bc 4 | 5 |
| 3 | a, b, c | cf 2, cd 6, be 7, bd 8 | cf 2 | 7 |
| 4 | a, b, c, f | fe 3, cd 6, be 7, bd 8, fd 9, fg 12 | fe 3 | 10 |
| 5 | a, b, c, f, e | cd 6, bd 8, fd 9, eg 10, ed 11, fg 12 | cd 6 | 16 |
| 6 | a, b, c, f, e, d | eg 10, fg 12 | eg 10 | 26 |

All weights are distinct, so this MST is the only one, whatever the start vertex.

The cost of the MST `{ab, bc, cf, fe, cd, eg}` is `1 + 4 + 2 + 3 + 6 + 10 = 26` units.

### Q4: Kruskal on the graph from Q2

> "Construct the minimum spanning tree (MST) for the given graph using Kruskal's Algorithm."

The graph is the one from [Q2](#q2-prim-on-a-7-vertex-graph). The sorted edges: `1–6` 10, `3–4` 12, `2–7` 14, `2–3` 16, `4–7` 18, `4–5` 22, `5–7` 24, `5–6` 25, `1–2` 28. The tree needs 6 edges.

| Step | Edge | Components before (only those with 2+ vertices) | Action | count |
|---|---|---|---|---|
| 1 | 1–6 10 | none | insert | 1 |
| 2 | 3–4 12 | {1,6} | insert | 2 |
| 3 | 2–7 14 | {1,6} {3,4} | insert | 3 |
| 4 | 2–3 16 | {1,6} {3,4} {2,7} | insert | 4 |
| 5 | 4–7 18 | {1,6} {2,3,4,7} | same component: discard | 4 |
| 6 | 4–5 22 | {1,6} {2,3,4,7} | insert | 5 |
| 7 | 5–7 24 | {1,6} {2,3,4,5,7} | same component: discard | 5 |
| 8 | 5–6 25 | {1,6} {2,3,4,5,7} | insert | 6 |

The sheet's pictures skip the two discarded edges: `4–7` (18) would close the cycle `4–7–2–3–4`, and `5–7` (24) the cycle `5–7–2–3–4–5`. After `5–6` the count is 6, so `1–2` (28) is never needed.

The weight is `10 + 12 + 14 + 16 + 22 + 25 = 99` units: the same tree as Prim's in Q2. The weights are distinct, so the MST is unique and both algorithms must find it.

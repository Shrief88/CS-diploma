---
tags: [cs512, python, huffman-coding, problem-solving]
course: "CS512"
lecture: 3
date: 2026-12-14
---
# Lecture 3: Problem solving

## Practice sheet

All six questions are on Huffman coding. The trees below follow the answer key's convention: the **first node removed (the smaller) becomes the left child**, left edges are 0 and right edges are 1. When two nodes tie, either order is correct; the codes change but the total number of bits doesn't (see [[Lecture 3 - Greedy Algorithms#14. Why Huffman is greedy, and why it is optimal|why Huffman is optimal]]).

### Q1: Which statement about Huffman coding is true?

Here "optimal" means what Huffman guarantees: the fewest total bits among **binary prefix codes that give each symbol its own codeword**, for the given symbol frequencies. (Codes that group symbols into blocks can sometimes do better: for `AABB`, the block code AA = `0`, BB = `10`, AB = `110`, BA = `111` takes 3 bits, while symbol-by-symbol Huffman needs 4. That is a different comparison.)

> "Which of the following is true about Huffman Coding?
> (A) Huffman coding may become lossy in some cases
> (B) Huffman codes may not be optimal lossless codes in some cases
> (C) In Huffman coding, no code is prefix of any other code.
> (D) All of the above"

**(C).**

- **(A) is false.** Huffman coding is always lossless: every symbol gets its own codeword, and decoding the bits gives back exactly the original message (see [[Lecture 3 - Greedy Algorithms#13. Decoding|decoding]]).
- **(B) is false** under that meaning: for the given frequencies, Huffman's code always has the fewest total bits of any binary prefix code that codes one symbol at a time.
- **(C) is true.** Every symbol sits at a leaf of the Huffman tree, so no codeword is the start of another (see [[Lecture 3 - Greedy Algorithms#10. Prefix codes|prefix codes]]). This is what lets the decoder split the bit stream without separators.
- **(D) is false**, since (A) and (B) are false.

### Q2: Bits needed to encode "mississippi"

> "How many bits may be required for encoding the message 'mississippi'?"

Count the frequencies (11 characters in all):

| Character | m | p | s | i |
|---|---|---|---|---|
| Frequency | 1 | 2 | 4 | 4 |

Build the tree by merging the two smallest nodes each time:

| Step | Two smallest (left, right) | New node | Nodes left |
|---|---|---|---|
| 1 | m 1, p 2 | (m,p) = 3 | (m,p) 3, s 4, i 4 |
| 2 | (m,p) 3, s 4 | (m,p,s) = 7 | i 4, (m,p,s) 7 |
| 3 | i 4, (m,p,s) 7 | root = 11 | root only |

In step 2, s and i tie at 4; the answer key takes s, and taking i instead just swaps their codes.

```mermaid
flowchart TB
    R(("11")) -->|0| I["i: 4"]
    R -->|1| N7(("7"))
    N7 -->|0| N3(("3"))
    N7 -->|1| S["s: 4"]
    N3 -->|0| M["m: 1"]
    N3 -->|1| P["p: 2"]
```

| Character | Frequency | Code | Length | Bits |
|---|---|---|---|---|
| m | 1 | `100` | 3 | 3 |
| p | 2 | `101` | 3 | 6 |
| s | 4 | `11` | 2 | 8 |
| i | 4 | `0` | 1 | 4 |
| **Total** | 11 | | | **21** |

The message takes **21 bits**: `100 0 11 11 0 11 11 0 101 101 0`. That is `21 / 11 ≈ 1.91` bits per character on average, against 22 bits for a 2-bit fixed-length code (4 symbols) and `11 × 8 = 88` bits in ASCII.

### Q3: Decode a bit string

> "a : 1, b : 1, c : 2, d : 3, e : 5, f : 8, g : 13, h : 21. A Huffman code is used to represent the characters. What is the sequence of characters corresponding to the following code? `110111100111010`"

The frequencies are Fibonacci numbers, so the node built from everything merged so far is always one of the two smallest at the next step. Each merge adds one new symbol, and the tree becomes a long chain:

| Step | Two smallest (left, right) | New node |
|---|---|---|
| 1 | a 1, b 1 | 2 |
| 2 | c 2, (a,b) 2 | 4 |
| 3 | d 3, 4 | 7 |
| 4 | e 5, 7 | 12 |
| 5 | f 8, 12 | 20 |
| 6 | g 13, 20 | 33 |
| 7 | h 21, 33 | root = 54 |

```mermaid
flowchart TB
    R(("54")) -->|0| H["h: 21"]
    R -->|1| N33(("33"))
    N33 -->|0| G["g: 13"]
    N33 -->|1| N20(("20"))
    N20 -->|0| F["f: 8"]
    N20 -->|1| N12(("12"))
    N12 -->|0| E["e: 5"]
    N12 -->|1| N7(("7"))
    N7 -->|0| D["d: 3"]
    N7 -->|1| N4(("4"))
    N4 -->|0| C["c: 2"]
    N4 -->|1| N2(("2"))
    N2 -->|0| A["a: 1"]
    N2 -->|1| B["b: 1"]
```

| Character | h | g | f | e | d | c | a | b |
|---|---|---|---|---|---|---|---|---|
| Code | `0` | `10` | `110` | `1110` | `11110` | `111110` | `1111110` | `1111111` |

Decode from the root: follow 1s to the right until a 0 takes you to a leaf.

| # | Bits read | Path from the root | Character |
|---|---|---|---|
| 1 | `110` | right, right, left | f |
| 2 | `11110` | right ×4, left | d |
| 3 | `0` | left | h |
| 4 | `1110` | right ×3, left | e |
| 5 | `10` | right, left | g |

All 15 bits are used (`3 + 5 + 1 + 4 + 2 = 15`), and under the answer key's tree the message is **fdheg**.

The frequencies alone don't fix which child goes left, so the answer depends on the tree. For example, if you swap the two children of the node at `1111` (so d = `11111` and the c, a, b subtree moves under `11110`, making c = `111100`), the same bits read `110 | 111100 | 1110 | 10` = **fceg**. Always decode with the tree the encoder used.

### Q4: Bits saved on a network message

> "Suppose the message contains the following characters with their frequency: a 5, b 9, c 12, d 13, e 16, f 45. Note that each character in input message takes 1 byte. If the compression technique used is Huffman Coding, how many bits will be saved in the message?"

**Without compression:** the message has `5 + 9 + 12 + 13 + 16 + 45 = 100` characters at 8 bits each, so `100 × 8 = 800` bits.

**With Huffman:**

| Step | Two smallest (left, right) | New node | Nodes left |
|---|---|---|---|
| 1 | a 5, b 9 | (a,b) = 14 | c 12, d 13, (a,b) 14, e 16, f 45 |
| 2 | c 12, d 13 | (c,d) = 25 | (a,b) 14, e 16, (c,d) 25, f 45 |
| 3 | (a,b) 14, e 16 | (a,b,e) = 30 | (c,d) 25, (a,b,e) 30, f 45 |
| 4 | (c,d) 25, (a,b,e) 30 | 55 | f 45, 55 |
| 5 | f 45, 55 | root = 100 | root only |

```mermaid
flowchart TB
    R(("100")) -->|0| F["f: 45"]
    R -->|1| N55(("55"))
    N55 -->|0| N25(("25"))
    N55 -->|1| N30(("30"))
    N25 -->|0| C["c: 12"]
    N25 -->|1| D["d: 13"]
    N30 -->|0| N14(("14"))
    N30 -->|1| E["e: 16"]
    N14 -->|0| A["a: 5"]
    N14 -->|1| B["b: 9"]
```

| Character | Frequency | Code | Length | Bits |
|---|---|---|---|---|
| a | 5 | `1100` | 4 | 20 |
| b | 9 | `1101` | 4 | 36 |
| c | 12 | `100` | 3 | 36 |
| d | 13 | `101` | 3 | 39 |
| e | 16 | `111` | 3 | 48 |
| f | 45 | `0` | 1 | 45 |
| **Total** | 100 | | | **224** |

Bits saved on the message itself (the payload): `800 − 224` = **576 bits** (72% of the original). The 224 bits are exactly 28 bytes, so no padding is needed. Storing or sending the tree (or code table) is separate overhead that this question doesn't count.

### Q5: Which codes cannot be Huffman codes?

> "Which of these codes cannot be a Huffman code for any probability assignment? Justify your answers. (a) {0, 10, 11}. (b) {00, 01, 10, 110}. (c) {01, 10}."

**(b) and (c) cannot; (a) can.** The test is the shape of a Huffman tree (see [[Lecture 3 - Greedy Algorithms#14. Why Huffman is greedy, and why it is optimal|Huffman tree shape]]): every internal node has exactly two children, so no codeword can be shortened.

- **(a) {0, 10, 11} can be a Huffman code.** For probabilities 1/2, 1/4, 1/4, Huffman merges the two 1/4 symbols (codes `10` and `11`) and then joins that node with the 1/2 symbol (code `0`). Every internal node has two children.
- **(b) {00, 01, 10, 110} cannot.** Huffman's construction always gives a full tree, but in this code's tree the node reached by `11` has only one child, `110`. That unary node is the proof: no Huffman run builds this tree, whatever the probabilities. It also shows why: replacing `110` with `11` gives {00, 01, 10, 11}, still prefix-free, and strictly cheaper whenever that symbol's probability is positive. A quick symptom of the same fact: in a full tree the deepest leaves come in sibling pairs, so with at least two symbols the longest length appears at least twice, while here `110` is the only codeword of length 3.
- **(c) {01, 10} cannot.** Both nodes `0` and `1` have a single child, so the tree isn't full and no Huffman run builds it. Shortening to {0, 1} keeps the code prefix-free and uses one bit per symbol instead of two.

### Q6: Draw the Huffman tree

> "Draw Huffman tree" for a 10, e 15, i 12, o 3, u 4, s 13, t 1.

Arrange the nodes in ascending order: t 1, o 3, u 4, a 10, i 12, s 13, e 15 (58 in total). Then merge the two smallest each time:

| Step | Two smallest (left, right) | New node | Nodes left (ascending) |
|---|---|---|---|
| 1 | t 1, o 3 | (t,o) = 4 | (t,o) 4, u 4, a 10, i 12, s 13, e 15 |
| 2 | (t,o) 4, u 4 | 8 | 8, a 10, i 12, s 13, e 15 |
| 3 | 8, a 10 | 18 | i 12, s 13, e 15, 18 |
| 4 | i 12, s 13 | (i,s) = 25 | e 15, 18, 25 |
| 5 | e 15, 18 | 33 | 25, 33 |
| 6 | 25, 33 | root = 58 | root only |

```mermaid
flowchart TB
    R(("58")) -->|0| N25(("25"))
    R -->|1| N33(("33"))
    N25 -->|0| I["i: 12"]
    N25 -->|1| S["s: 13"]
    N33 -->|0| E["e: 15"]
    N33 -->|1| N18(("18"))
    N18 -->|0| N8(("8"))
    N18 -->|1| A["a: 10"]
    N8 -->|0| N4(("4"))
    N8 -->|1| U["u: 4"]
    N4 -->|0| T["t: 1"]
    N4 -->|1| O["o: 3"]
```

| Character | Frequency | Code | Length | Bits |
|---|---|---|---|---|
| i | 12 | `00` | 2 | 24 |
| s | 13 | `01` | 2 | 26 |
| e | 15 | `10` | 2 | 30 |
| a | 10 | `111` | 3 | 30 |
| u | 4 | `1101` | 4 | 16 |
| t | 1 | `11000` | 5 | 5 |
| o | 3 | `11001` | 5 | 15 |
| **Total** | 58 | | | **146** |

The message takes 146 bits, against `58 × 3 = 174` bits with a 3-bit fixed-length code (7 symbols) and `58 × 8 = 464` in ASCII.

In step 2, the new node (t,o) and u both have frequency 4. The answer key puts (t,o) on the left. If you put u on the left instead, you get u = `1100`, t = `11010`, o = `11011`: both children of node 8 just trade places, every code keeps its length, and the total is still 146 bits.

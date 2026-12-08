---
tags: [cs505, cpp, stack, problem-solving]
course: "CS505"
lecture: 4
date: 2026-12-08
---
# Lecture 4: Problem solving

## Which stack to use in your answer

Use the interface named in the question. The worked problems below use `std::stack`. The course classes `Stackt` and `StackL` use output references, as explained in [[Lecture 4 - Stack]]. The practice sheet supplies its own method signatures.

| Course ADT (`Stackt` or `StackL`) | `std::stack<T> s` |
|---|---|
| `push(value)` | `s.push(value)` |
| `stackTop(out)` | `out = s.top()` |
| `pop(out)` | `out = s.top(); s.pop()` |
| `stackIsEmpty()` | `s.empty()` |
| `stackIsFull()` on `Stackt` | Capacity follows the underlying container |

> [!warning] Accessing the top of an empty stack
> Calling `s.top()` or `s.pop()` on an empty stack has undefined behavior. Check `!s.empty()` before either call. The `pop()` method returns `void`, so read `top()` first when you need the removed value.

## Practice sheet

### Q16: Implement and trace array pop and peek

The array is `data`. Its last occupied index is `topIndex`, initially `-1` for an empty stack. Both methods check that index before assigning to `out`. Only `pop` decrements it. See section 2 of [[Lecture 4 - Stack]] for the array index convention.

```cpp
struct ArrayStack {
    int data[2]{};
    int topIndex = -1;

    bool pop(int& out) {
        if (topIndex == -1) return false;
        out = data[topIndex];
        --topIndex;
        return true;
    }

    bool peek(int& out) const {
        if (topIndex == -1) return false;
        out = data[topIndex];
        return true;
    }
};
```

Start with `ArrayStack stack{{3, 7}, 1};` and `out = 0`. The rightmost item is the top.

| Call | Return value | `out` | `topIndex` | Live stack |
|---|---|---:|---:|---|
| `peek(out)` | `true` | 7 | 1 | `[3, 7]` |
| `pop(out)` | `true` | 7 | 0 | `[3]` |
| `pop(out)` | `true` | 3 | -1 | Empty |
| `pop(out)` | `false` | 3 | -1 | Empty |

After the failed pop, the stack is empty and `out` still contains `3`.

### Q17: Remove and free the top linked node

The sheet's node has `value` and `next` fields. Save the pointer to the current top so you can advance `topNode` and still free the removed node. Section 3 of [[Lecture 4 - Stack]] shows the same pointer order with the slides' member names.

```cpp
class LinkedStack {
    struct Node {
        int value;
        Node* next;
    };

    Node* topNode = nullptr;

public:
    LinkedStack() = default;
    LinkedStack(const LinkedStack&) = delete;
    LinkedStack& operator=(const LinkedStack&) = delete;

    ~LinkedStack() {
        int discarded;
        while (pop(discarded)) {}
    }

    void push(int value) {
        topNode = new Node{value, topNode};
    }

    bool pop(int& out) {
        if (topNode == nullptr) return false;
        Node* old = topNode;
        out = old->value;
        topNode = old->next;
        delete old;
        return true;
    }
};
```

Push `4`, then `11`. Reuse the same `out` for all three calls.

| Call | Return value | `out` | `topNode` after the call |
|---|---|---:|---|
| First pop | `true` | 11 | Node holding `4` |
| Second pop | `true` | 4 | `nullptr` |
| Third pop | `false` | 4 | `nullptr` |

The first two calls free one node each. The third leaves `out` at `4`.

### Q18: Trace matching and mismatched brackets

Check A, `{ [ ( ) ] }`, and B, `{ [ ( ] ) }`. Positions start at 1 and count brackets only. The stack is shown from bottom to top.

| Position | A bracket | A stack after the bracket | B bracket | B stack after the bracket |
|---:|---|---|---|---|
| 1 | `{` | `{` | `{` | `{` |
| 2 | `[` | `{[` | `[` | `{[` |
| 3 | `(` | `{[(` | `(` | `{[(` |
| 4 | `)` | `{[` | `]` | `{[(` (stop before popping) |
| 5 | `]` | `{` | | |
| 6 | `}` | Empty | | |

A balances. B fails at position 4 because the top opener is `(` and its partner is `)`.

### Q19: Evaluate a postfix expression one token at a time

Evaluate `18 6 2 / - 3 4 + *`. Each number is a whole token. At an operator, the first pop gives the right operand. See section 5 of [[Lecture 4 - Stack]].

| Token | Action | Stack, bottom to top |
|---|---|---|
| `18` | Push 18 | `[18]` |
| `6` | Push 6 | `[18, 6]` |
| `2` | Push 2 | `[18, 6, 2]` |
| `/` | Compute `6 / 2` | `[18, 3]` |
| `-` | Compute `18 - 3` | `[15]` |
| `3` | Push 3 | `[15, 3]` |
| `4` | Push 4 | `[15, 3, 4]` |
| `+` | Compute `3 + 4` | `[15, 7]` |
| `*` | Compute `15 * 7` | `[105]` |

The one value left is **105**.

### Q20: Find the route through the maze

Start at `S` and stop when you push `G`. Use 1-based `(row, column)` coordinates. Try right, down, left, up and mark each cell visited when you push it. See section 6 of [[Lecture 4 - Stack]] for the backtracking rule.

| Row | 1 | 2 | 3 | 4 | 5 |
|---:|---|---|---|---|---|
| 1 | `S` | `.` | `.` | `#` | `#` |
| 2 | `.` | `#` | `#` | `#` | `#` |
| 3 | `.` | `.` | `.` | `#` | `#` |
| 4 | `#` | `#` | `.` | `.` | `G` |

| Step | Action | Stack, bottom to top |
|---:|---|---|
| 1 | Push `(1,1)` | `(1,1)` |
| 2 | Push `(1,2)` | `(1,1), (1,2)` |
| 3 | Push `(1,3)` | `(1,1), (1,2), (1,3)` |
| 4 | Pop `(1,3)` | `(1,1), (1,2)` |
| 5 | Pop `(1,2)` | `(1,1)` |
| 6 | Push `(2,1)` | `(1,1), (2,1)` |
| 7 | Push `(3,1)` | `(1,1), (2,1), (3,1)` |
| 8 | Push `(3,2)` | `(1,1), (2,1), (3,1), (3,2)` |
| 9 | Push `(3,3)` | `(1,1), (2,1), (3,1), (3,2), (3,3)` |
| 10 | Push `(4,3)` | `(1,1), (2,1), (3,1), (3,2), (3,3), (4,3)` |
| 11 | Push `(4,4)` | `(1,1), (2,1), (3,1), (3,2), (3,3), (4,3), (4,4)` |
| 12 | Push `(4,5)` | `(1,1), (2,1), (3,1), (3,2), (3,3), (4,3), (4,4), (4,5)` |

Read the remaining stack from bottom to top for the route `(1,1) → (2,1) → (3,1) → (3,2) → (3,3) → (4,3) → (4,4) → (4,5)`.

---

## Problem patterns

| Problem | Core idea | Time / extra space |
|---|---|---|
| Trace stack operations | Read the top before each pop | `O(n) / O(n)` |
| Print a linked list backwards | Push node values in traversal order | `O(n) / O(n)` |
| Decimal to hexadecimal | Reverse the order of the remainders | `O(d) / O(d)` for `d` hex digits |
| Balanced brackets | Match the most recent unmatched opener | `O(n) / O(n)` |
| Remove adjacent duplicates | Compare each item with the end of the reduced prefix | `O(n) / O(n)` |
| Valid pop sequence | Push in input order and pop whenever the expected value is exposed | `O(n) / O(n)` |
| Min stack | Store the minimum alongside each value | `O(1)` per operation / `O(n)` total |
| Evaluate postfix | Pop right and left operands and push their result | `O(m) / O(n)` for `m` token characters and `n` tokens |
| Convert infix to postfix | Hold operators until their operands are in the output | `O(n) / O(n)` |
| Backtrack through a maze | Keep the current route and each point's next choice | `O(V + E) / O(V)` |
| Daily temperatures | Resolve pending indices when a warmer day arrives | `O(n) / O(n)` |

> [!tip] When to reach for a stack
> Look for the latest pending item, the most recent unmatched opener or the last decision you can undo. First-in, first-out service calls for a queue, covered in [[Lecture 5 - Queue]].

---

## Problems

### Trace stack operations (slides)

> Starting empty, run `push(4), push(9), pop(), push(2), push(7), pop()`. Which values are removed, and what remains?

```cpp
#include <iostream>
#include <stack>

void printStackTrace() {
    std::stack<int> pending;
    auto popAndPrint = [&pending](char separator) {
        if (pending.empty()) return;
        std::cout << pending.top() << separator;
        pending.pop();
    };

    pending.push(4);
    pending.push(9);
    popAndPrint(' ');
    pending.push(2);
    pending.push(7);
    popAndPrint('\n');

    while (!pending.empty()) {
        popAndPrint(pending.size() == 1 ? '\n' : ' ');
    }
}
```

| Operation | Removed value | Stack, bottom to top |
|---|---:|---|
| `push(4)` | | `[4]` |
| `push(9)` | | `[4, 9]` |
| `pop()` | 9 | `[4]` |
| `push(2)` | | `[4, 2]` |
| `push(7)` | | `[4, 2, 7]` |
| `pop()` | 7 | `[4, 2]` |

The first output line gives the two removed values, `9 7`. The second prints the remaining stack from top to bottom, `2 4`.

The slides' template demo also pushes `2`, `54` and `255` to an integer stack. Its pop retrieves `255`. The string stack in the same demo keeps its own top and remains unchanged.

### Print a linked list backwards

> Print the values in reverse traversal order while preserving the links.

Push each value as you follow the `next` pointers from [[Lecture 3 - Linked List]]. Then pop and print. The caller retains ownership of the nodes.

```cpp
#include <ostream>
#include <stack>

struct Node {
    int key;
    Node* next;
};

void printBackwards(const Node* head, std::ostream& out) {
    std::stack<int> values;
    for (const Node* cursor = head; cursor != nullptr; cursor = cursor->next) {
        values.push(cursor->key);
    }

    while (!values.empty()) {
        out << values.top();
        values.pop();
        if (!values.empty()) out << ' ';
    }
}
```

| Step | Stack, bottom to top | Output |
|---|---|---|
| Visit `3` and push it | `[3]` | Empty |
| Visit `8` and push it | `[3, 8]` | Empty |
| Visit `5` and push it | `[3, 8, 5]` | Empty |
| Pop | `[3, 8]` | `5` |
| Pop | `[3]` | `5 8` |
| Pop | Empty | `5 8 3` |

For the list `3 → 8 → 5`, the function writes `5 8 3` and preserves every `next` pointer.

### Decimal to hexadecimal

> Write a nonnegative integer in base 16 using `0` through `9` and `A` through `F`.

The lecture lists this as self-study. Each division fixes one digit at the right-hand end of the answer. Push those digits and then read them back in reverse. The `do` loop also emits one digit for zero.

```cpp
#include <stack>
#include <string>

std::string toHex(unsigned value) {
    const char digits[] = "0123456789ABCDEF";
    std::stack<char> remainders;
    do {
        remainders.push(digits[value % 16]);
        value /= 16;
    } while (value != 0);

    std::string result;
    while (!remainders.empty()) {
        result += remainders.top();
        remainders.pop();
    }
    return result;
}
```

| Input to division | Quotient | Pushed digit | Stack, bottom to top |
|---:|---:|---|---|
| 254 | 15 | `E` | `[E]` |
| 15 | 0 | `F` | `[E, F]` |

Popping writes `FE`, since `15 × 16 + 14 = 254`.

### Balanced brackets (slides, LeetCode 20)

> Check whether every closing symbol in a text expression matches the latest unmatched opening symbol.

Ignore characters outside `()[]{}` as the slides do. On the brackets-only input for LeetCode, the same scan checks every character. See [LeetCode 20](https://leetcode.com/problems/valid-parentheses/).

```cpp
#include <stack>
#include <string_view>

bool balancedBrackets(std::string_view text) {
    std::stack<char> openers;
    for (char symbol : text) {
        if (symbol == '(' || symbol == '[' || symbol == '{') {
            openers.push(symbol);
            continue;
        }

        char expected;
        switch (symbol) {
            case ')': expected = '('; break;
            case ']': expected = '['; break;
            case '}': expected = '{'; break;
            default: continue;
        }

        if (openers.empty() || openers.top() != expected) return false;
        openers.pop();
    }
    return openers.empty();
}
```

The slide expression is `{[(a+b)*(c-d)]}`. The table skips letters and operators.

| Bracket | Stack after processing, bottom to top |
|---|---|
| `{` | `{` |
| `[` | `{[` |
| `(` | `{[(` |
| `)` | `{[` |
| `(` | `{[(` |
| `)` | `{[` |
| `]` | `{` |
| `}` | Empty |

The expression balances. If you replace the final `}` with `]`, the scan stops because the top opener is `{`.

### Remove adjacent duplicates (LeetCode 1047)

> Delete equal adjacent letters in pairs until every neighboring pair has different letters.

Use the result string as a stack. When its last character equals the incoming one, delete the last character and skip the incoming one. Otherwise append it. After each step the string contains the reduced prefix in reading order. See [LeetCode 1047](https://leetcode.com/problems/remove-all-adjacent-duplicates-in-string/).

```cpp
#include <string>
#include <string_view>

std::string removeAdjacentPairs(std::string_view input) {
    std::string reduced;
    for (char letter : input) {
        if (!reduced.empty() && reduced.back() == letter) {
            reduced.pop_back();
        } else {
            reduced.push_back(letter);
        }
    }
    return reduced;
}
```

| Letter from `cbaabd` | Reduced prefix |
|---|---|
| `c` | `c` |
| `b` | `cb` |
| `a` | `cba` |
| `a` | `cb` |
| `b` | `c` |
| `d` | `cd` |

The two `a`s disappear first and expose the two `b`s. The result is `cd`.

### Valid pop sequence (LeetCode 946)

> Given a push order and a proposed pop order for distinct values, determine whether one stack can produce the proposed order.

Push the next input value, then pop as long as the top matches the next expected value. Popping a match immediately is safe because that value has to be the next one removed. See [LeetCode 946](https://leetcode.com/problems/validate-stack-sequences/).

```cpp
#include <cstddef>
#include <stack>
#include <vector>

bool validPopSequence(const std::vector<int>& pushes,
                      const std::vector<int>& pops) {
    std::stack<int> pending;
    std::size_t next = 0;
    for (int value : pushes) {
        pending.push(value);
        while (next < pops.size() && !pending.empty() &&
               pending.top() == pops[next]) {
            pending.pop();
            ++next;
        }
    }
    return pending.empty() && next == pops.size();
}
```

| Action | Stack, bottom to top | Next expected pop |
|---|---|---|
| Push `4` | `[4]` | 9 |
| Push `9` | `[4, 9]` | 9 |
| Pop `9` | `[4]` | 1 |
| Push `1` | `[4, 1]` | 1 |
| Pop `1` | `[4]` | 4 |
| Pop `4` | Empty | All matched |

For pushes `[4, 9, 1]`, pops `[9, 1, 4]` are possible. Pops `[1, 4, 9]` are impossible because after removing `1`, the `9` blocks access to `4`.

### Min stack (LeetCode 155)

> Add a constant-time minimum query to a stack.

Store the minimum at the time of each push alongside the value. Popping an entry exposes the previous minimum. The methods below check emptiness before accessing an entry. See [LeetCode 155](https://leetcode.com/problems/min-stack/).

```cpp
#include <algorithm>
#include <stack>
#include <stdexcept>

class MinStack {
    struct Entry {
        int value;
        int minimum;
    };
    std::stack<Entry> entries;

    const Entry& current() const {
        if (entries.empty()) throw std::out_of_range("empty min stack");
        return entries.top();
    }

public:
    void push(int value) {
        int minimum = entries.empty() ? value : std::min(value, entries.top().minimum);
        entries.push({value, minimum});
    }

    void pop() {
        if (entries.empty()) throw std::out_of_range("empty min stack");
        entries.pop();
    }

    int top() const { return current().value; }
    int getMin() const { return current().minimum; }
};
```

| Operation | Entries `(value, minimum)`, bottom to top | `getMin()` |
|---|---|---:|
| Push `5` | `[(5, 5)]` | 5 |
| Push `2` | `[(5, 5), (2, 2)]` | 2 |
| Push `2` | `[(5, 5), (2, 2), (2, 2)]` | 2 |
| Pop | `[(5, 5), (2, 2)]` | 2 |
| Pop | `[(5, 5)]` | 5 |

A duplicate minimum stays active until every copy above the previous minimum has been removed.

### Evaluate postfix (slides, LeetCode 150)

> Evaluate integer postfix tokens with the four binary operators `+`, `-`, `*` and `/`.

Use a stack of integers. Read each number as a decimal token with an optional leading minus. This version reports invalid syntax, out-of-range values or division by zero with `std::nullopt`. LeetCode supplies valid tokens and results that fit in a 32-bit integer, so a submission can return the result's value. See [LeetCode 150](https://leetcode.com/problems/evaluate-reverse-polish-notation/).

```cpp
#include <charconv>
#include <limits>
#include <optional>
#include <stack>
#include <string>
#include <system_error>
#include <vector>

std::optional<int> evaluatePostfix(const std::vector<std::string>& tokens) {
    std::stack<int> values;
    for (const std::string& token : tokens) {
        if (token != "+" && token != "-" && token != "*" && token != "/") {
            int value;
            const char* end = token.data() + token.size();
            auto parsed = std::from_chars(token.data(), end, value);
            if (parsed.ec != std::errc{} || parsed.ptr != end) return std::nullopt;
            values.push(value);
            continue;
        }

        if (values.size() < 2) return std::nullopt;
        long long right = values.top();
        values.pop();
        long long left = values.top();
        values.pop();

        long long result;
        switch (token.front()) {
            case '+': result = left + right; break;
            case '-': result = left - right; break;
            case '*': result = left * right; break;
            default:
                if (right == 0) return std::nullopt;
                result = left / right;
        }

        if (result < std::numeric_limits<int>::min() ||
            result > std::numeric_limits<int>::max()) return std::nullopt;
        values.push(static_cast<int>(result));
    }

    if (values.size() != 1) return std::nullopt;
    return values.top();
}
```

The symbolic slide example `A B + C D E + - *` and the numeric slide example `2 3 + 2 4 1 + - *` follow the same sequence of pushes and reductions.

| Numeric token | Symbolic stack, bottom to top | Numeric stack, bottom to top |
|---|---|---|
| `2` | `[A]` | `[2]` |
| `3` | `[A, B]` | `[2, 3]` |
| `+` | `[A+B]` | `[5]` |
| `2` | `[A+B, C]` | `[5, 2]` |
| `4` | `[A+B, C, D]` | `[5, 2, 4]` |
| `1` | `[A+B, C, D, E]` | `[5, 2, 4, 1]` |
| `+` | `[A+B, C, D+E]` | `[5, 2, 5]` |
| `-` | `[A+B, C-(D+E)]` | `[5, -3]` |
| `*` | `[(A+B)*(C-(D+E))]` | `[-15]` |

> [!warning] Preserve left and right operand order
> In the subtraction step you first pop `5`, then `2`. Compute `2 - 5` to get `-3`.

### Convert infix to postfix (slides)

> Produce postfix from a well-formed infix expression with single-letter operands, the four binary operators and parentheses.

Emit operands immediately. Pop a pending operator before pushing an incoming one whenever the pending operator has at least as much precedence. When you close parentheses, emit operators back to the matching opener.

```cpp
#include <cctype>
#include <stack>
#include <string>
#include <string_view>

int precedence(char op) {
    if (op == '*' || op == '/') return 2;
    if (op == '+' || op == '-') return 1;
    return 0;
}

std::string toPostfix(std::string_view infix) {
    std::stack<char> ops;
    std::string output;
    for (char token : infix) {
        unsigned char character = static_cast<unsigned char>(token);
        if (std::isalpha(character)) {
            output += token;
        } else if (token == '(') {
            ops.push(token);
        } else if (token == ')') {
            while (!ops.empty() && ops.top() != '(') {
                output += ops.top();
                ops.pop();
            }
            if (!ops.empty()) ops.pop();
        } else if (precedence(token) > 0) {
            while (!ops.empty() && precedence(ops.top()) >= precedence(token)) {
                output += ops.top();
                ops.pop();
            }
            ops.push(token);
        }
    }

    while (!ops.empty()) {
        output += ops.top();
        ops.pop();
    }
    return output;
}
```

| Part read from `(A+B)*(C-(D+E))` | Pending operators, bottom to top | Output |
|---|---|---|
| `(` | `(` | Empty |
| `A` | `(` | `A` |
| `+` | `( +` | `A` |
| `B` | `( +` | `AB` |
| `)` | Empty | `AB+` |
| `*` | `*` | `AB+` |
| `(` | `* (` | `AB+` |
| `C` | `* (` | `AB+C` |
| `-` | `* ( -` | `AB+C` |
| `(` | `* ( - (` | `AB+C` |
| `D` | `* ( - (` | `AB+CD` |
| `+` | `* ( - ( +` | `AB+CD` |
| `E` | `* ( - ( +` | `AB+CDE` |
| `)` | `* ( -` | `AB+CDE+` |
| `)` | `*` | `AB+CDE+-` |
| End of input | Empty | `AB+CDE+-*` |

The final multiplication combines `AB+` and `CDE+-`. With the same rules, `A-B-C` becomes `AB-C-`.

### Backtrack through a maze (slides)

> Find a path from entrance `A` to exit `G` in the slide maze.

Each decision point has a list of neighboring points in the order you want to try them. Keep a cursor into each list. After backing out of a branch, the cursor lets you resume from the next neighbor. For this trace, try `B` before `C` at `A` and `F` first at `D` so you can see a dead end and its pop. The slide's south-first order takes `A → C → E → G` directly. See the maze diagram in section 6 of [[Lecture 4 - Stack]].

```cpp
#include <algorithm>
#include <cstddef>
#include <stack>
#include <vector>

std::vector<int> depthFirstPath(const std::vector<std::vector<int>>& neighbors,
                                int entrance, int exit) {
    if (entrance < 0 || exit < 0 ||
        static_cast<std::size_t>(entrance) >= neighbors.size() ||
        static_cast<std::size_t>(exit) >= neighbors.size()) return {};

    std::vector<bool> visited(neighbors.size(), false);
    std::vector<std::size_t> nextEdge(neighbors.size(), 0);
    std::stack<int> route;
    visited[entrance] = true;
    route.push(entrance);

    while (!route.empty() && route.top() != exit) {
        int point = route.top();
        if (nextEdge[point] == neighbors[point].size()) {
            route.pop();
            continue;
        }

        int neighbor = neighbors[point][nextEdge[point]];
        ++nextEdge[point];
        if (!visited[neighbor]) {
            visited[neighbor] = true;
            route.push(neighbor);
        }
    }

    std::vector<int> path;
    while (!route.empty()) {
        path.push_back(route.top());
        route.pop();
    }
    std::reverse(path.begin(), path.end());
    return path;
}
```

Index the points from `0` to `6` in alphabetical order. Use this neighbor list, with all entries referring to valid points.

```text
A: B C
B: D A
C: E A
D: F E B
E: G D C
F: D
G: E
```

| Action | Route, bottom to top | Visited |
|---|---|---|
| Push `A` | `A` | `A` |
| Push `B` | `A B` | `A B` |
| Push `D` | `A B D` | `A B D` |
| Push `F` | `A B D F` | `A B D F` |
| Pop `F`, whose only neighbor is already visited | `A B D` | `A B D F` |
| Push `E` | `A B D E` | `A B D F E` |
| Push `G` and stop | `A B D E G` | `A B D F E G` |

This order returns `A → B → D → E → G`. If all branches are exhausted before reaching the exit, the function returns an empty path.

### Daily temperatures (LeetCode 739)

> For each day, find how many days you wait for the next strictly warmer temperature. Use zero when no such day exists.

Push indices of days that still need an answer. Their temperatures stay in non-increasing order from bottom to top. A warmer day resolves the top index and may resolve several more. Store indices so you can subtract them to get the wait. See [LeetCode 739](https://leetcode.com/problems/daily-temperatures/).

```cpp
#include <cstddef>
#include <stack>
#include <vector>

std::vector<int> dailyTemperatures(const std::vector<int>& temperatures) {
    std::vector<int> wait(temperatures.size(), 0);
    std::stack<std::size_t> pending;

    for (std::size_t day = 0; day < temperatures.size(); ++day) {
        while (!pending.empty() &&
               temperatures[day] > temperatures[pending.top()]) {
            std::size_t earlier = pending.top();
            pending.pop();
            wait[earlier] = static_cast<int>(day - earlier);
        }
        pending.push(day);
    }
    return wait;
}
```

| Day and temperature | Newly resolved waits | Pending indices, bottom to top |
|---|---|---|
| `0: 72` | | `[0]` |
| `1: 70` | | `[0, 1]` |
| `2: 70` | | `[0, 1, 2]` |
| `3: 73` | `wait[2] = 1`, `wait[1] = 2`, `wait[0] = 3` | `[3]` |

The result is `[3, 2, 1, 0]`. Each index can be pushed and popped at most once, so the whole scan takes linear time.

> [!tip] How to trace these by hand
> Draw the stack with the newest entry at the top. After a push or pop, record the stack and any output or index that changed. For a maze, write visited marks outside the stack so you keep them when a route is popped. Try empty and one-item inputs, an unmatched bracket, a duplicate minimum and a maze whose exit cannot be reached.

---

## Cheat sheet

- **Read and remove.** Under a nonempty check, `value = s.top(); s.pop();` gives the most recent item.
- **Reverse an order.** `while (!s.empty()) { out += s.top(); s.pop(); }` appends characters or digits in reverse push order.
- **Match or cancel.** `if (!reduced.empty() && reduced.back() == letter) reduced.pop_back();` cancels an adjacent pair in a string used as a stack.
- **Reduce a binary expression.** `right = s.top(); s.pop(); left = s.top(); s.pop();` gets the operands in the order needed to compute `left - right` or `left / right`.
- **Save state at each depth.** `entries.push({value, minimum});` saves the minimum so popping restores the previous one.
- **Resume after a dead end.** `visited[neighbor] = true; route.push(neighbor);` saves the route. Keep the visited mark after a pop and resume from the next neighbor.
- **Resolve pending positions.** `wait[earlier] = day - earlier;` turns a match into a distance when you keep unanswered indices on the stack.

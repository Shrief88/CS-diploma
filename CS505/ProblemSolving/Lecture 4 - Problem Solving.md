---
tags: [cs505, cpp, stack, problem-solving]
course: "CS505"
lecture: 4
date: 2026-12-10
---
# Lecture 4: Problem solving

## Which stack to use in your answer

Use `Stackt` or `StackL` ([[Lecture 4 - Stack]]) when the question asks for the course ADT. The application examples below use `std::stack` from `<stack>`. In the Practice sheet section, follow the signatures given in each question, such as `bool pop(int& out)` in Q16 and Q17.

| Course ADT (`Stackt` / `StackL`) | `std::stack<T> s` |
|---|---|
| `Stackt<T> s(capacity)` or `StackL<T> s` | `std::stack<T> s` starts empty and grows as needed |
| `s.push(el)` | `s.push(el)` |
| `s.stackTop(el)` | `el = s.top()` |
| `s.pop(el)` | `el = s.top(); s.pop();` |
| `s.stackIsEmpty()` | `s.empty()` |
| `s.stackIsFull()` (`Stackt` only) | No corresponding operation |
| No corresponding operation | `s.size()` counts the elements |

> [!warning] Check for an empty stack
> Calling `s.top()` or `s.pop()` on an empty `std::stack` is undefined behavior. Check `s.empty()` first whenever the stack might be empty. To remove and keep a value, copy `s.top()` before you call `s.pop()`. The call to `pop()` only removes the element.

## Practice sheet

### Q16: Pop and peek on an array stack

> "An array stack stores integers in `data`. The variable `topIndex` is -1 when the stack is empty. In this section, the rightmost item in a list is the top. Write `pop(int& out)` and `peek(int& out)`. Both return false on an empty stack and leave `out` unchanged. Only `pop` removes an item. Start with [3, 7] and `out = 0`. Run peek, pop, pop, pop. Give each return value and the value of `out`."

This is the array stack from section 4 of [[Lecture 4 - Stack]] with the sheet's names: `data` for the array and `topIndex` for `top`. Instead of throwing, both functions report an empty stack by returning `false`, so the empty check comes first and returns before `out` is touched. `data[topIndex--]` reads the top slot and then moves `topIndex` down; `peek` reads the same slot without the `--`.

```cpp
#include <iostream>
using namespace std;

struct IntStack {
    int data[100];
    int topIndex = -1;                 // -1 when the stack is empty

    bool empty() const { return topIndex == -1; }

    bool push(int v) {
        if (topIndex == 99) return false;
        data[++topIndex] = v;
        return true;
    }

    bool pop(int& out) {
        if (empty()) return false;     // out is left unchanged
        out = data[topIndex--];        // read the top, then move topIndex down
        return true;
    }

    bool peek(int& out) const {
        if (empty()) return false;
        out = data[topIndex];          // read only: topIndex stays
        return true;
    }
};

int main() {
    IntStack s;
    s.push(3);
    s.push(7);                         // [3, 7], 7 on top
    int out = 0;
    cout << boolalpha;
    bool r = s.peek(out); cout << "peek: " << r << ", out = " << out << '\n';
    r = s.pop(out);       cout << "pop:  " << r << ", out = " << out << '\n';
    r = s.pop(out);       cout << "pop:  " << r << ", out = " << out << '\n';
    r = s.pop(out);       cout << "pop:  " << r << ", out = " << out << '\n';
}
```

| Call | Returns | `out` | `topIndex` | Stack (top on the right) |
|---|---|---|---|---|
| start | | 0 | 1 | [3, 7] |
| `peek(out)` | `true` | 7 | 1 | [3, 7] |
| `pop(out)` | `true` | 7 | 0 | [3] |
| `pop(out)` | `true` | 3 | -1 | [] |
| `pop(out)` | `false` | 3 | -1 | [] |

The (return value, `out`) pairs are **(true, 7), (true, 7), (true, 3) and (false, 3)**. The last pop finds the stack empty, so `out` keeps the 3 from the call before.

### Q17: Pop on a linked stack

> "Each node has a value and a next pointer. The pointer `topNode` points to the top node. Write `pop(int& out)` for the linked stack. Free the removed node. Start with 11 at the top and 4 below it. Pop three times using the same variable. Show the return value, `out`, and `topNode` after each call."

This is the linked pop from section 5 of [[Lecture 4 - Stack]], returning `bool` like Q16. Keep the old top in `old` so it can be deleted after `topNode` has moved on.

```cpp
#include <iostream>
#include <string>
using namespace std;

struct Node {
    int value;
    Node* next;
};

Node* topNode = nullptr;

void push(int v) {
    topNode = new Node{v, topNode};
}

bool pop(int& out) {
    if (!topNode) return false;        // empty: out is left unchanged
    Node* old = topNode;               // keep the node so you can delete it
    out = old->value;
    topNode = old->next;
    delete old;
    return true;
}

int main() {
    push(4);
    push(11);                          // 11 on top, 4 below
    int out = 0;
    cout << boolalpha;
    for (int i = 0; i < 3; ++i) {
        bool r = pop(out);
        cout << r << ", out = " << out << ", topNode -> "
             << (topNode ? to_string(topNode->value) : "nullptr") << '\n';
    }
}
```

| Call | Returns | `out` | `topNode` | Node freed |
|---|---|---|---|---|
| start | | 0 | node 11 | |
| 1st `pop(out)` | `true` | 11 | node 4 | node 11 |
| 2nd `pop(out)` | `true` | 4 | `nullptr` | node 4 |
| 3rd `pop(out)` | `false` | 4 | `nullptr` | none |

The states are **(true, 11, node 4), (true, 4, `nullptr`) and (false, 4, `nullptr`)**. Both nodes are freed, so nothing leaks.

### Q18: Match brackets

> "Use a stack to check these strings of brackets. For each bracket, show the stack. Stop at the first error. Give its position, starting at 1. A. `{ [ ( ) ] }` B. `{ [ ( ] ) }` Spaces do not count as positions."

Use the bracket check from section 7 of [[Lecture 4 - Stack]]: push an opener; a closer pops the top, which must be its partner.

**A.** `{ [ ( ) ] }`

| Position | Bracket | Action | Stack (top on the right) |
|---|---|---|---|
| 1 | `{` | push | `{` |
| 2 | `[` | push | `{[` |
| 3 | `(` | push | `{[(` |
| 4 | `)` | pop `(`, matches | `{[` |
| 5 | `]` | pop `[`, matches | `{` |
| 6 | `}` | pop `{`, matches | empty |

Every closer matches and the stack ends empty, so A is **balanced**.

**B.** `{ [ ( ] ) }`

| Position | Bracket | Action | Stack (top on the right) |
|---|---|---|---|
| 1 | `{` | push | `{` |
| 2 | `[` | push | `{[` |
| 3 | `(` | push | `{[(` |
| 4 | `]` | the top is `(`, but `]` needs `[`: mismatch, stop | `{[(` |

The first error is at **position 4**: `]` arrives while `(` is on top, so the program expected `)`. The check stops there.

This version returns the position of the first error instead of `true` or `false`. If openers are left over at the end, it reports one past the last bracket, since that is where the error is found.

```cpp
#include <iostream>
#include <stack>
#include <string>
using namespace std;

// The left symbol that a right symbol closes
char partner(char right) {
    if (right == ')') return '(';
    if (right == ']') return '[';
    return '{';
}

// 0 if balanced; otherwise the position (from 1, spaces skipped) where the
// error is found. Openers left at the end give one past the last bracket.
int firstError(const string& text) {
    stack<char> s;
    int pos = 0;
    for (char ch : text) {
        if (ch == ' ') continue;
        ++pos;
        if (ch == '(' || ch == '[' || ch == '{') {
            s.push(ch);
        } else {
            if (s.empty() || s.top() != partner(ch)) return pos;
            s.pop();
        }
    }
    return s.empty() ? 0 : pos + 1;
}

int main() {
    cout << firstError("{ [ ( ) ] }") << '\n';   // 0: balanced
    cout << firstError("{ [ ( ] ) }") << '\n';   // 4
}
```

### Q19: Evaluate postfix

> "Evaluate this postfix expression with a stack. `18 6 2 / - 3 4 + *` Show the stack after every token. Each number is one token."

Push each number. At each operator, pop the right operand first, then the left operand, and push `left op right`, as in section 8 of [[Lecture 4 - Stack]]. The note's `evalPostfix` reads whole tokens, so `18` is one number.

| Token | Action | Stack (top on the right) |
|---|---|---|
| `18` | push | [18] |
| `6` | push | [18, 6] |
| `2` | push | [18, 6, 2] |
| `/` | pop 2, pop 6, push 6 / 2 | [18, 3] |
| `-` | pop 3, pop 18, push 18 - 3 | [15] |
| `3` | push | [15, 3] |
| `4` | push | [15, 3, 4] |
| `+` | pop 4, pop 3, push 3 + 4 | [15, 7] |
| `*` | pop 7, pop 15, push 15 * 7 | [105] |

One value is left, so the expression is well formed and its value is **105**. It is the postfix form of `(18 - 6 / 2) * (3 + 4)`.

### Q20: Find a path in a maze

> "Use a stack to find a path from S to G. A dot is an open cell. A # is a wall. Start at S and try directions in this order: right, down, left, up. Mark a cell as visited when you push it. Pop a cell when there is no unvisited open neighbor. Stop when you push G. Give each push and pop. Use (row, column) starting at (1, 1)."

| | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| **1** | S | . | . | # | # |
| **2** | . | # | # | # | # |
| **3** | . | . | . | # | # |
| **4** | # | # | . | . | G |

This is the backtracking search from section 11 of [[Lecture 4 - Stack]] on a grid. At each step, look at the cell on top of the stack and try its four neighbors in the order right, down, left, up. Push the first one that is open and unvisited; if there is none, pop.

| Step | Top | Action | Why | Stack (top on the right) |
|---|---|---|---|---|
| 1 | | push (1,1) | start at S | (1,1) |
| 2 | (1,1) | push (1,2) | right is open | (1,1) (1,2) |
| 3 | (1,2) | push (1,3) | right is open | (1,1) (1,2) (1,3) |
| 4 | (1,3) | pop (1,3) | right (1,4) and down (2,3) are walls, left is visited, up is off the grid | (1,1) (1,2) |
| 5 | (1,2) | pop (1,2) | right is visited, down (2,2) is a wall, left is visited | (1,1) |
| 6 | (1,1) | push (2,1) | right is visited, down is open | (1,1) (2,1) |
| 7 | (2,1) | push (3,1) | right (2,2) is a wall, down is open | (1,1) (2,1) (3,1) |
| 8 | (3,1) | push (3,2) | right is open | ... (3,1) (3,2) |
| 9 | (3,2) | push (3,3) | right is open | ... (3,2) (3,3) |
| 10 | (3,3) | push (4,3) | right (3,4) is a wall, down is open | ... (3,3) (4,3) |
| 11 | (4,3) | push (4,4) | right is open | ... (4,3) (4,4) |
| 12 | (4,4) | push (4,5) | right is G: stop | ... (4,4) (4,5) |

The pushes are (1,1), (1,2), (1,3), then after popping (1,3) and (1,2), the pushes are (2,1), (3,1), (3,2), (3,3), (4,3), (4,4) and (4,5). The stack from bottom to top is the path: **(1,1) → (2,1) → (3,1) → (3,2) → (3,3) → (4,3) → (4,4) → (4,5)**.

The program below runs the same search and prints each push and pop. It stores 0-based indices and adds 1 when printing.

```cpp
#include <algorithm>
#include <iostream>
#include <stack>
#include <string>
#include <vector>
using namespace std;

struct Cell {
    int r, c;                                   // 0-based row and column
};

int main() {
    const vector<string> maze = {
        "S..##",
        ".####",
        "...##",
        "##..G",
    };
    const int rows = maze.size(), cols = maze[0].size();
    const int dr[] = {0, 1, 0, -1};             // right, down, left, up
    const int dc[] = {1, 0, -1, 0};

    vector<vector<bool>> visited(rows, vector<bool>(cols, false));
    stack<Cell> path;
    path.push({0, 0});
    visited[0][0] = true;
    cout << "push (1,1)\n";

    while (!path.empty() && maze[path.top().r][path.top().c] != 'G') {
        Cell cur = path.top();
        bool moved = false;
        for (int d = 0; d < 4 && !moved; ++d) {
            int nr = cur.r + dr[d], nc = cur.c + dc[d];
            if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;  // off the grid
            if (maze[nr][nc] == '#' || visited[nr][nc]) continue;
            visited[nr][nc] = true;             // mark when pushed
            path.push({nr, nc});
            cout << "push (" << nr + 1 << "," << nc + 1 << ")\n";
            moved = true;
        }
        if (!moved) {                           // dead end: backtrack
            cout << "pop  (" << cur.r + 1 << "," << cur.c + 1 << ")\n";
            path.pop();
        }
    }

    vector<Cell> cells;                         // the stack, top first
    while (!path.empty()) {
        cells.push_back(path.top());
        path.pop();
    }
    reverse(cells.begin(), cells.end());        // S first
    for (Cell cell : cells) cout << "(" << cell.r + 1 << "," << cell.c + 1 << ") ";
    cout << '\n';
}
```

---

## Problem patterns

| Problem | Core idea | Time / extra space |
|---|---|---|
| Trace stack operations | Keep the most recent push at the top | O(n) / O(n) for n operations |
| Valid parentheses | Match each closer with the last unmatched opener | O(n) / O(n) for n characters |
| Convert decimal to hexadecimal | Push remainders and pop the digits in reverse order | O(d) / O(d) for d digits |
| Evaluate Reverse Polish Notation | Pop two operands and push their result | O(c) / O(t) for c characters across t tokens |
| Min stack | Save the minimum alongside each value | O(1) per operation / O(n) for n stored values |
| Convert infix to postfix | Keep operators waiting until their operands are complete | O(n) / O(n) for n characters |
| Daily temperatures | Keep indices of days still waiting for a warmer day | O(n) / O(n) for n days |
| Find a path by backtracking | Keep the current path and the next choice at each room | O(v + e) / O(v) for v rooms and e neighbor entries |

> [!tip] When to reach for a stack
> Look for phrases such as "most recent unmatched," "undo the last step," or "first larger value to the right." Each points to pending items you can resolve from the top. If you need to inspect an arbitrary position directly, use an array or vector.

---

## Problems

### Trace stack operations (slides)

> "Start empty. Run `push(4)`, `push(9)`, `pop()`, `push(2)`, `push(7)`, `pop()`. Which values come out, and what remains from top to bottom?"

Read the top before each pop. After the last operation, drain the stack to list the remaining values top first.

```cpp
#include <iostream>
#include <stack>
#include <stdexcept>
#include <vector>

struct Operation {
    bool push;
    int value;  // Used by pushes.
};

void traceStack(const std::vector<Operation>& operations, std::ostream& out)
{
    std::stack<int> s;
    out << "Popped:";
    for (Operation operation : operations) {
        if (operation.push) {
            s.push(operation.value);
        } else {
            if (s.empty()) {
                throw std::underflow_error("Cannot pop an empty stack");
            }
            out << ' ' << s.top();
            s.pop();
        }
    }

    out << "\nFinal stack, top first:";
    while (!s.empty()) {
        out << ' ' << s.top();
        s.pop();
    }
    out << '\n';
}

int main()
{
    traceStack({{true, 4}, {true, 9}, {false, 0},
                {true, 2}, {true, 7}, {false, 0}}, std::cout);
}
```

| Operation | Popped | Stack (top first) |
|---|---|---|
| Start | | empty |
| `push(4)` | | `4` |
| `push(9)` | | `9, 4` |
| `pop()` | `9` | `4` |
| `push(2)` | | `2, 4` |
| `push(7)` | | `7, 2, 4` |
| `pop()` | `7` | `2, 4` |

The pops give `9, 7` and the program prints the final stack as `2 4` (top first). For how the array index `top` and linked `top` pointer change during pushes and pops, see sections 4 and 5 of [[Lecture 4 - Stack]] (and [[Lecture 3 - Problem Solving]] for linked head insertion and removal).

### Valid parentheses (slides, LeetCode 20)

> "Check whether each closing bracket matches the most recent unmatched opener."

LeetCode supplies only brackets. You can use the same checker for the slides' arithmetic expression by ignoring other characters. Push the closing bracket you expect for each opener. A closer then needs only one comparison against the stack top.

```cpp
#include <iostream>
#include <stack>
#include <string>

bool isValid(const std::string& text)
{
    std::stack<char> expected;
    for (char ch : text) {
        switch (ch) {
        case '(':
            expected.push(')');
            break;
        case '[':
            expected.push(']');
            break;
        case '{':
            expected.push('}');
            break;
        case ')':
        case ']':
        case '}':
            if (expected.empty() || expected.top() != ch) {
                return false;
            }
            expected.pop();
            break;
        }
    }
    return expected.empty();
}

int main()
{
    std::cout << std::boolalpha
              << isValid("{[(a+b)*(c-d)]}") << '\n'
              << isValid("{[(a+b)*(c-d)]]") << '\n';
}
```

| Bracket | Action | Expected closers (bottom to top) |
|---|---|---|
| `{` | Push `}`. | `}` |
| `[` | Push `]`. | `}, ]` |
| `(` | Push `)`. | `}, ], )` |
| `)` | Match and pop. | `}, ]` |
| `(` | Push `)`. | `}, ], )` |
| `)` | Match and pop. | `}, ]` |
| `]` | Match and pop. | `}` |
| `}` | Match and pop. | empty |

Input `{[(a+b)*(c-d)]}` gives `true`. Replacing its final `}` with `]` gives `false` because the last entry on the stack is `}`. An empty stack at the end confirms that every opener was closed.

### Convert decimal to hexadecimal (slides)

> "Write a nonnegative integer in base 16."

Each division by 16 gives the next quotient and one remainder. The first remainder is the rightmost digit. Push the digits as you find them, then pop to print them left to right. The `do` loop gives zero a digit too.

```cpp
#include <iostream>
#include <stack>
#include <stdexcept>
#include <string>

std::string toHex(int n)
{
    if (n < 0) {
        throw std::invalid_argument("Expected a nonnegative integer");
    }

    const std::string digits = "0123456789ABCDEF";
    std::stack<char> reversedDigits;
    do {
        reversedDigits.push(digits[n % 16]);
        n /= 16;
    } while (n > 0);

    std::string hex;
    while (!reversedDigits.empty()) {
        hex += reversedDigits.top();
        reversedDigits.pop();
    }
    return hex;
}

int main()
{
    std::cout << toHex(2024) << '\n';
}
```

| Step | Remainder | `n` after the step | Stack (bottom to top) | Output |
|---|---:|---:|---|---|
| Divide 2024 by 16, push `8` | 8 | 126 | `8` | |
| Divide 126 by 16, push `E` | 14 | 7 | `8, E` | |
| Divide 7 by 16, push `7` | 7 | 0 | `8, E, 7` | |
| Pop | | 0 | `8, E` | `7` |
| Pop | | 0 | `8` | `7E` |
| Pop | | 0 | empty | `7E8` |

The output for `2024` is `7E8`.

### Evaluate Reverse Polish Notation (slides, LeetCode 150)

> "Evaluate postfix tokens containing signed integers and the binary operators `+`, `-`, `*`, and `/`."

An operator reduces the two latest values to one new value. Check that two values are available before popping. The evaluator accepts a vector with one token per string, so `"-15"` is a single number. It rejects missing or extra operands, invalid tokens, division by zero, and arithmetic results outside the range of `int`.

```cpp
#include <iostream>
#include <limits>
#include <stack>
#include <stdexcept>
#include <string>
#include <vector>

int applyOperator(char op, int left, int right)
{
    static_assert(std::numeric_limits<long long>::digits >
                      2 * std::numeric_limits<int>::digits,
                  "long long must hold any product of two int values");
    long long a = left;
    long long b = right;
    long long result;
    switch (op) {
    case '+':
        result = a + b;
        break;
    case '-':
        result = a - b;
        break;
    case '*':
        result = a * b;
        break;
    case '/':
        if (b == 0) {
            throw std::invalid_argument("Division by zero");
        }
        result = a / b;
        break;
    default:
        throw std::invalid_argument("Unknown operator");
    }

    if (result < std::numeric_limits<int>::min() ||
        result > std::numeric_limits<int>::max()) {
        throw std::overflow_error("Result is outside the range of int");
    }
    return static_cast<int>(result);
}

int evalRPN(const std::vector<std::string>& tokens)
{
    std::stack<int> values;
    for (const std::string& token : tokens) {
        if (token == "+" || token == "-" || token == "*" || token == "/") {
            if (values.size() < 2) {
                throw std::invalid_argument("Missing operand");
            }
            int right = values.top();
            values.pop();
            int left = values.top();
            values.pop();
            values.push(applyOperator(token[0], left, right));
        } else {
            if (token.find_first_of(" \t\n\r\f\v") != std::string::npos) {
                throw std::invalid_argument("Expected one token per string");
            }
            std::size_t used;
            int value = std::stoi(token, &used);
            if (used != token.size()) {
                throw std::invalid_argument("Invalid number");
            }
            values.push(value);
        }
    }

    if (values.size() != 1) {
        throw std::invalid_argument("Expected exactly one result");
    }
    return values.top();
}

int main()
{
    std::cout << evalRPN({"2", "3", "+", "2", "4", "1", "+", "-", "*"}) << '\n';
}
```

`std::stoi(token, &used)` converts the start of a token to an integer and reports how many characters it read. The length check rejects suffixes such as the `z` in `"12z"`. Arithmetic uses `long long` before checking the result so an overflowing `int` calculation never runs. Integer division rounds toward zero.

| Token | Action | Value stack (bottom to top) |
|---|---|---|
| `2` | Push `2`. | `2` |
| `3` | Push `3`. | `2, 3` |
| `+` | Push `2 + 3`. | `5` |
| `2` | Push `2`. | `5, 2` |
| `4` | Push `4`. | `5, 2, 4` |
| `1` | Push `1`. | `5, 2, 4, 1` |
| `+` | Push `4 + 1`. | `5, 2, 5` |
| `-` | Push `2 - 5`. | `5, -3` |
| `*` | Push `5 * (-3)`. | `-15` |

Input `"2 3 + 2 4 1 + - *"` gives `-15`. For the symbolic walkthrough of `A B + C D E + - *`, see section 8 of [[Lecture 4 - Stack]].

> [!warning] Pop the right operand first
> In `8 2 -`, the first pop gives `2` and the second gives `8`. Use the second value as the left operand so you compute `8 - 2`.

### Min stack (LeetCode 155)

> "Support push, pop, top, and getMin in constant time."

After a pop, you need to recover the minimum of the entries that remain. Store each value together with the minimum from the bottom of the stack through that entry. When you push, compare the new value with the previous minimum. When you pop, the next entry already holds the minimum you need.

```cpp
#include <algorithm>
#include <iostream>
#include <stack>
#include <stdexcept>

class MinStack {
public:
    void push(int value)
    {
        int minimum = entries.empty() ? value : std::min(value, getMin());
        entries.push({value, minimum});
    }

    void pop()
    {
        if (entries.empty()) {
            throw std::underflow_error("Stack is empty");
        }
        entries.pop();
    }

    int top() const
    {
        return topEntry().value;
    }

    int getMin() const
    {
        return topEntry().minimum;
    }

private:
    struct Entry {
        int value;
        int minimum;
    };

    std::stack<Entry> entries;

    const Entry& topEntry() const
    {
        if (entries.empty()) {
            throw std::underflow_error("Stack is empty");
        }
        return entries.top();
    }
};

int main()
{
    MinStack s;
    s.push(3);
    s.push(1);
    s.push(1);
    std::cout << s.getMin() << '\n';
    s.pop();
    std::cout << s.getMin() << '\n';
    s.pop();
    std::cout << s.top() << ' ' << s.getMin() << '\n';
}
```

| Operation | Entries as (value, minimum), bottom to top | Minimum |
|---|---|---:|
| `push(3)` | `(3, 3)` | 3 |
| `push(1)` | `(3, 3), (1, 1)` | 1 |
| `push(1)` | `(3, 3), (1, 1), (1, 1)` | 1 |
| `pop()` | `(3, 3), (1, 1)` | 1 |
| `pop()` | `(3, 3)` | 3 |

The minimum is `1` before the first pop and after it. After the second pop the top and minimum are both `3`. The duplicate `1` entries each carry their own minimum.

### Convert infix to postfix (slides)

> "Convert an infix expression with single letters or digits as operands, binary `+`, `-`, `*`, and `/`, and optional parentheses to space-separated postfix tokens."

Send operands straight to the output. Keep operators on a stack so you can emit them once their right operands are complete. An incoming operator lets you emit any operators of greater or equal precedence above the nearest `(`. On `)`, emit everything back to the matching `(` and discard that opener.

Track whether the next token must start an operand. Initially it must. After an operand or `)`, you can accept a binary operator, another `)`, or the end of the input.

```cpp
#include <cctype>
#include <iostream>
#include <stack>
#include <stdexcept>
#include <string>

int precedence(char ch)
{
    switch (ch) {
    case '+':
    case '-':
        return 1;
    case '*':
    case '/':
        return 2;
    default:
        return 0;
    }
}

void appendToken(std::string& output, char ch)
{
    output += ch;
    output += ' ';
}

std::string infixToPostfix(const std::string& infix)
{
    std::stack<char> ops;
    std::string output;
    bool expectOperand = true;

    for (unsigned char ch : infix) {
        if (std::isspace(ch)) {
            continue;
        }

        if (expectOperand) {
            if (ch == '(') {
                ops.push(ch);
            } else if (std::isalnum(ch)) {
                appendToken(output, ch);
                expectOperand = false;
            } else {
                throw std::invalid_argument("Expected an operand or (");
            }
        } else if (ch == ')') {
            while (!ops.empty() && ops.top() != '(') {
                appendToken(output, ops.top());
                ops.pop();
            }
            if (ops.empty()) {
                throw std::invalid_argument("Unmatched )");
            }
            ops.pop();
        } else if (precedence(ch) > 0) {
            while (!ops.empty() && precedence(ops.top()) >= precedence(ch)) {
                appendToken(output, ops.top());
                ops.pop();
            }
            ops.push(ch);
            expectOperand = true;
        } else {
            throw std::invalid_argument("Expected an operator or )");
        }
    }

    if (expectOperand) {
        throw std::invalid_argument("Expected an operand before the end");
    }
    while (!ops.empty()) {
        if (ops.top() == '(') {
            throw std::invalid_argument("Unmatched (");
        }
        appendToken(output, ops.top());
        ops.pop();
    }
    output.pop_back();  // Remove the trailing separator.
    return output;
}

int main()
{
    std::cout << infixToPostfix("A + B * C - D") << '\n'
              << infixToPostfix("(A+B) * (C-(D+E))") << '\n';
}
```

`std::isspace` skips whitespace and `std::isalnum` recognizes letters and digits. Reading each character as `unsigned char` keeps the values passed to those helpers in their valid range. The precedence of `(` is 0, so the comparison in the operator loop stops there.

Tracing `A + B * C - D` gives `A B C * + D -`:

| Token | Action | Operator stack (bottom to top) | Output |
|---|---|---|---|
| `A` | Emit `A`. | empty | `A` |
| `+` | Push `+`. | `+` | `A` |
| `B` | Emit `B`. | `+` | `A B` |
| `*` | Push `*`. | `+, *` | `A B` |
| `C` | Emit `C`. | `+, *` | `A B C` |
| `-` | Emit `*` and `+`, then push `-`. | `-` | `A B C * +` |
| `D` | Emit `D`. | `-` | `A B C * + D` |
| End | Emit `-`. | empty | `A B C * + D -` |

Tracing `(A+B) * (C-(D+E))` gives `A B + C D E + - *`:

| Token | Action | Operator stack (bottom to top) | Output |
|---|---|---|---|
| `(` | Push `(`. | `(` | empty |
| `A` | Emit `A`. | `(` | `A` |
| `+` | Push `+`. | `(, +` | `A` |
| `B` | Emit `B`. | `(, +` | `A B` |
| `)` | Emit `+` and pop `(`. | empty | `A B +` |
| `*` | Push `*`. | `*` | `A B +` |
| `(` | Push `(`. | `*, (` | `A B +` |
| `C` | Emit `C`. | `*, (` | `A B + C` |
| `-` | Push `-`. | `*, (, -` | `A B + C` |
| `(` | Push `(`. | `*, (, -, (` | `A B + C` |
| `D` | Emit `D`. | `*, (, -, (` | `A B + C D` |
| `+` | Push `+`. | `*, (, -, (, +` | `A B + C D` |
| `E` | Emit `E`. | `*, (, -, (, +` | `A B + C D E` |
| `)` | Emit `+` and pop `(`. | `*, (, -` | `A B + C D E +` |
| `)` | Emit `-` and pop `(`. | `*` | `A B + C D E + -` |
| End | Emit `*`. | empty | `A B + C D E + - *` |

Substitute `2, 3, 2, 4, 1` for `A, B, C, D, E`, respectively, and you get the input to the postfix evaluator above.

### Daily temperatures (LeetCode 739)

> "For each day, return the number of days until the first strictly warmer temperature. Use 0 if no later day is warmer."

Store indices of days whose answers are still unknown. Their temperatures stay in nonincreasing order from the bottom of the stack to the top. When today's temperature is greater than the one at the top, today is the first warmer day for that index. Pop it, record the difference in indices, and check the next top. This is a **monotonic stack**, meaning its values stay ordered as it changes.

```cpp
#include <iostream>
#include <limits>
#include <stack>
#include <stdexcept>
#include <vector>

std::vector<int> dailyTemperatures(const std::vector<int>& temperatures)
{
    if (temperatures.size() > static_cast<std::size_t>(std::numeric_limits<int>::max())) {
        throw std::length_error("Day count is outside the range of int");
    }

    const int days = static_cast<int>(temperatures.size());
    std::vector<int> waits(days, 0);
    std::stack<int> pending;
    for (int day = 0; day < days; ++day) {
        while (!pending.empty() &&
               temperatures[day] > temperatures[pending.top()]) {
            int previous = pending.top();
            pending.pop();
            waits[previous] = day - previous;
        }
        pending.push(day);
    }
    return waits;
}

int main()
{
    for (int wait : dailyTemperatures({73, 74, 75, 71, 69, 72, 76, 73})) {
        std::cout << wait << ' ';
    }
    std::cout << '\n';
}
```

| Day index | Temperature | Waits set on this day | Pending indices (bottom to top) |
|---:|---:|---|---|
| 0 | 73 | | `0` |
| 1 | 74 | `waits[0] = 1` | `1` |
| 2 | 75 | `waits[1] = 1` | `2` |
| 3 | 71 | | `2, 3` |
| 4 | 69 | | `2, 3, 4` |
| 5 | 72 | `waits[4] = 1`, `waits[3] = 2` | `2, 5` |
| 6 | 76 | `waits[5] = 1`, `waits[2] = 4` | `6` |
| 7 | 73 | | `6, 7` |

The output is `1 1 4 2 1 1 0 0`. Each index is pushed once and popped at most once, so all iterations of the inner loop together take O(n) time. The same scan finds the next greater element if you record `temperatures[day]` when you pop an index.

> [!warning] Equal temperatures stay pending
> Use `>` for a strictly warmer day. If two consecutive days are both 73, the second day leaves the first index on the stack.

### Find a path by backtracking (slides)

> "Find a path from entrance A to exit G in the slides' maze. Try each room's neighbors in alphabetical order."

Store the rooms from the maze diagram in section 11 of [[Lecture 4 - Stack]] in a vector. Entry 0 lists the neighbors of `A`, entry 1 those of `B`, and so on. Each stack entry stores one room on the current path and the index of its next untried neighbor. When you return to a room after a dead end, that index lets you resume where you left off.

Mark a room visited when you push it. This stops a corridor back to an earlier room from starting a loop. Once the exit is on top, read the path from the bottom to the top.

```cpp
#include <algorithm>
#include <iostream>
#include <stack>
#include <stdexcept>
#include <string>
#include <vector>

struct RoomVisit {
    char room;
    std::size_t nextNeighbor;
};

std::size_t roomIndex(char room, std::size_t roomCount)
{
    if (room < 'A' || static_cast<std::size_t>(room - 'A') >= roomCount) {
        throw std::invalid_argument("Unknown room");
    }
    return static_cast<std::size_t>(room - 'A');
}

std::string findPath(const std::vector<std::string>& neighbors,
                     char entrance, char exitRoom)
{
    if (neighbors.empty() || neighbors.size() > 26) {
        throw std::invalid_argument("Expected rooms A through at most Z");
    }
    const std::size_t start = roomIndex(entrance, neighbors.size());
    roomIndex(exitRoom, neighbors.size());
    for (const std::string& choices : neighbors) {
        for (char room : choices) {
            roomIndex(room, neighbors.size());
        }
    }

    std::vector<bool> visited(neighbors.size(), false);
    std::stack<RoomVisit> path;
    path.push({entrance, 0});
    visited[start] = true;

    while (!path.empty() && path.top().room != exitRoom) {
        RoomVisit& current = path.top();
        const std::string& choices = neighbors[current.room - 'A'];
        if (current.nextNeighbor == choices.size()) {
            path.pop();
            continue;
        }

        char next = choices[current.nextNeighbor];
        ++current.nextNeighbor;  // Resume at the following choice on return.
        std::size_t nextIndex = next - 'A';
        if (!visited[nextIndex]) {
            visited[nextIndex] = true;
            path.push({next, 0});
        }
    }

    std::string result;
    while (!path.empty()) {
        result += path.top().room;
        path.pop();
    }
    std::reverse(result.begin(), result.end());
    return result;
}

int main()
{
    const std::vector<std::string> neighbors{"BC", "AD", "AE", "BEF", "CDG", "D", "E"};
    std::cout << findPath(neighbors, 'A', 'G') << '\n';
}
```

Each entry below is `room:nextNeighbor`, with neighbor indices starting at 0. Skipping a visited room advances the index just like taking an unvisited corridor.

| Choice examined | Action | Path stack (bottom to top) |
|---|---|---|
| Entrance | Push `A`. | `A:0` |
| `A → B` | Push `B`. | `A:1, B:0` |
| `B → A` | Skip visited `A`. | `A:1, B:1` |
| `B → D` | Push `D`. | `A:1, B:2, D:0` |
| `D → B` | Skip visited `B`. | `A:1, B:2, D:1` |
| `D → E` | Push `E`. | `A:1, B:2, D:2, E:0` |
| `E → C` | Push `C`. | `A:1, B:2, D:2, E:1, C:0` |
| `C → A` | Skip visited `A`. | `A:1, B:2, D:2, E:1, C:1` |
| `C → E` | Skip visited `E`. | `A:1, B:2, D:2, E:1, C:2` |
| `C` has no choices left | Pop `C`. | `A:1, B:2, D:2, E:1` |
| `E → D` | Skip visited `D`. | `A:1, B:2, D:2, E:2` |
| `E → G` | Push the exit and stop. | `A:1, B:2, D:2, E:3, G:0` |

The output `ABDEG` gives one path to the exit. The maze also has a shorter path, `ACEG`. If all choices run out and the stack becomes empty, the function returns an empty string. Each room enters the stack at most once and each of its choices is examined at most once during the search.

> [!tip] How to trace these by hand
> Label the top, then add a row for each operation or token. Include the value you popped and any change to the output. For a backtracking search, write each room's next choice beside it. Try tracing an empty stack, a single pending item, a duplicate value, and a dead end when those cases fit the problem.

---

## Cheat sheet

- **Read before removing**: After the empty check, copy `value = s.top(); s.pop();` when you need to use the removed value.
- **Reverse by draining**: Push items in the order you find them, then drain with `while (!s.empty()) { out += s.top(); s.pop(); }` so the last item pushed comes out first.
- **Resolve pending work in a loop**: Use `while (!s.empty() && condition)` when one token can resolve several entries. Recheck the new top after every pop.
- **Store the context needed later**: Use `s.push({value, minimum})` to save a summary with a value, or `path.push({room, 0})` to remember where to resume a search.

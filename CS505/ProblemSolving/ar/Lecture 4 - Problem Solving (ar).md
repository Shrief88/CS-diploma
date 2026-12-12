---
tags: [cs505, cpp, stack, problem-solving]
course: "CS505"
lecture: 4
date: 2026-12-10
source_hash: 1d361a3c3782
---
# المحاضرة 4: حل المسائل

## تستخدم أنهي stack في إجابتك؟

لو السؤال طالب الـ ADT بتاع الكورس، استخدم `Stackt` أو `StackL` من [[Lecture 4 - Stack]]. أمثلة التطبيقات اللي تحت بتستخدم `std::stack` من `<stack>`. في جزء الـ Practice sheet، امشي على الـ signatures اللي في كل سؤال، زي `bool pop(int& out)` في Q16 وQ17.

| الـ ADT بتاع الكورس (`Stackt` أو `StackL`) | `std::stack<T> s` |
|---|---|
| `Stackt<T> s(capacity)` أو `StackL<T> s` | مع `std::stack<T> s` بتبدأ فاضية وبتكبر حسب الحاجة |
| `s.push(el)` | `s.push(el)` |
| `s.stackTop(el)` | `el = s.top()` |
| `s.pop(el)` | `el = s.top(); s.pop();` |
| `s.stackIsEmpty()` | `s.empty()` |
| `s.stackIsFull()` (في `Stackt` بس) | مفيش عملية بتقابلها |
| مفيش عملية بتقابلها | `s.size()` بتحسب عدد الـ elements |

> [!warning] اتأكد إن الـ stack مش فاضية
> لو ناديت `s.top()` أو `s.pop()` على `std::stack` فاضية، ده undefined behavior. اختبر `s.empty()` الأول كل ما يكون فيه احتمال إن الـ stack تبقى فاضية. عشان تشيل قيمة وتحتفظ بيها، انسخ قيمة `s.top()` قبل ما تنادي `s.pop()`. الـ `pop()` بتشيل الـ element بس.

## الـ Practice sheet

### Q16: الـ pop والـ peek في الـ array stack

> "عندك array stack بتخزن integers في `data`. الـ variable اللي اسمه `topIndex` قيمته `-1` لما الـ stack تبقى فاضية. في الجزء ده، الـ element اللي على أقصى اليمين في الـ list هو الـ top. اكتب `pop(int& out)` و`peek(int& out)`. الاتنين بيرجّعوا `false` لما الـ stack تبقى فاضية وبيسيبوا `out` زي ما هو. الـ `pop` بس هي اللي بتشيل element. ابدأ بـ `[3, 7]` و`out = 0`. نفّذ peek، وبعدها pop، وبعدها pop، وبعدها pop. اكتب كل مرة الـ function رجّعت إيه وقيمة `out` بقت كام."

دي الـ array stack من القسم 4 في [[Lecture 4 - Stack]] بأسامي الـ sheet. هنا `data` اسم الـ array، و`topIndex` بدل `top`. بدل ما يرموا exception، الاتنين functions بيقولولك إن الـ stack فاضية بإنهم يرجّعوا `false`، فعشان كده بنختبر الأول إذا كانت فاضية وبنرجع قبل ما نغيّر `out`. التعبير `data[topIndex--]` بيقرا الخانة اللي فوق وبعد كده بينزّل `topIndex`. الـ `peek` بتقرا نفس الخانة من غير الـ `--`.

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

| الـ call | بترجّع إيه؟ | `out` | `topIndex` | الـ stack والـ top على اليمين |
|---|---|---|---|---|
| البداية | | 0 | 1 | `[3, 7]` |
| `peek(out)` | `true` | 7 | 1 | `[3, 7]` |
| `pop(out)` | `true` | 7 | 0 | `[3]` |
| `pop(out)` | `true` | 3 | `-1` | `[]` |
| `pop(out)` | `false` | 3 | `-1` | `[]` |

لو كتبنا كل مرة (القيمة اللي رجعت، وقيمة `out`)، هنلاقي **`(true, 7)`، و`(true, 7)`، و`(true, 3)`، و`(false, 3)`**. آخر pop بيلاقي الـ stack فاضية، فـ `out` بيفضل شايل الـ `3` من الـ call اللي قبلها.

### Q17: الـ pop في الـ linked stack

> "كل node فيه قيمة وpointer بيشاور على اللي بعده. الـ pointer اللي اسمه `topNode` بيشاور على الـ node اللي فوق. اكتب `pop(int& out)` للـ linked stack. حرّر الـ node اللي شلته. ابدأ بـ 11 فوق وتحتها 4. اعمل pop تلات مرات بنفس الـ variable. بعد كل call ورّي القيمة اللي رجعت وقيمة `out` و`topNode`."

ده الـ pop بتاع الـ linked stack في القسم 5 من [[Lecture 4 - Stack]]، بس هنا بنرجّع `bool` زي Q16. احتفظ بالـ top القديم في `old` عشان تقدر تمسحه بعد ما `topNode` يتحرّك.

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

| الـ call | بترجّع إيه؟ | `out` | `topNode` | الـ node اللي اتحرّر |
|---|---|---|---|---|
| البداية | | 0 | الـ node اللي قيمته 11 | |
| أول `pop(out)` | `true` | 11 | الـ node اللي قيمته 4 | الـ node اللي قيمته 11 |
| تاني `pop(out)` | `true` | 4 | `nullptr` | الـ node اللي قيمته 4 |
| تالت `pop(out)` | `false` | 4 | `nullptr` | مفيش |

الحالات بالترتيب هي **`(true, 11, node 4)`، و`(true, 4, nullptr)`، و`(false, 4, nullptr)`**. الاتنين nodes اتحرّروا، فمفيش memory leak.

### Q18: طابق الأقواس

> "استخدم stack عشان تفحص سلاسل الأقواس دي. ورّي الـ stack مع كل قوس. وقّف عند أول غلطة واكتب مكانها، وابدأ العد من 1. الحالة A هي `{ [ ( ) ] }` والحالة B هي `{ [ ( ] ) }`. المسافات مبتتحسبش في العد."

استخدم اختبار الأقواس من القسم 7 في [[Lecture 4 - Stack]]. اعمل push لقوس الفتح. مع قوس القفل شيل اللي فوق، ولازم يبقى القوس اللي بيطابقه.

**الحالة A.** `{ [ ( ) ] }`

| المكان | القوس | بنعمل إيه؟ | الـ stack والـ top على اليمين |
|---|---|---|---|
| 1 | `{` | بنضيف | `{` |
| 2 | `[` | بنضيف | `{[` |
| 3 | `(` | بنضيف | `{[(` |
| 4 | `)` | بنشيل `(`، وده مطابق | `{[` |
| 5 | `]` | بنشيل `[`، وده مطابق | `{` |
| 6 | `}` | بنشيل `{`، وده مطابق | فاضية |

كل قوس قفل لقى اللي بيطابقه والـ stack فضيت في الآخر، فالحالة A **متوازنة**.

**الحالة B.** `{ [ ( ] ) }`

| المكان | القوس | بنعمل إيه؟ | الـ stack والـ top على اليمين |
|---|---|---|---|
| 1 | `{` | بنضيف | `{` |
| 2 | `[` | بنضيف | `{[` |
| 3 | `(` | بنضيف | `{[(` |
| 4 | `]` | اللي فوق هو `(`، بس `]` محتاج `[`. مفيش تطابق، فنقف | `{[(` |

أول غلطة في **المكان رقم 4**. القوس `]` وصل واللي فوق كان `(`، فالبرنامج كان مستني `)`. الفحص بيقف هنا.

النسخة دي بترجّع مكان أول غلطة بدل `true` أو `false`. لو فاضل أقواس فتح في الآخر، بترجّع رقم المكان اللي بعد آخر قوس على طول، عشان ده المكان اللي اكتشفنا فيه الغلطة.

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

### Q19: احسب قيمة تعبير بالـ postfix

> "استخدم stack عشان تحسب قيمة التعبير ده المكتوب بالـ postfix، `18 6 2 / - 3 4 + *`. ورّي الـ stack بعد كل token. كل عدد بيتحسب token واحد."

اعمل push لكل عدد. مع كل operator شيل الـ operand اليمين الأول، وبعده الشمال، واعمل push لناتج `left op right` زي القسم 8 في [[Lecture 4 - Stack]]. الـ `evalPostfix` اللي في المذكرة بتقرا كل token كامل، فـ `18` عدد واحد.

| الـ token | بنعمل إيه؟ | الـ stack والـ top على اليمين |
|---|---|---|
| `18` | بنضيف | `[18]` |
| `6` | بنضيف | `[18, 6]` |
| `2` | بنضيف | `[18, 6, 2]` |
| `/` | بنشيل `2` وبعدين `6`، وبنضيف ناتج `6 / 2` | `[18, 3]` |
| `-` | بنشيل `3` وبعدين `18`، وبنضيف ناتج `18 - 3` | `[15]` |
| `3` | بنضيف | `[15, 3]` |
| `4` | بنضيف | `[15, 3, 4]` |
| `+` | بنشيل `4` وبعدين `3`، وبنضيف ناتج `3 + 4` | `[15, 7]` |
| `*` | بنشيل `7` وبعدين `15`، وبنضيف ناتج `15 * 7` | `[105]` |

فاضل قيمة واحدة، فالتعبير مكتوب صح وقيمته **105**. ده نفس التعبير `(18 - 6 / 2) * (3 + 4)` مكتوب بالـ postfix.

### Q20: لاقي طريق في متاهة

> "استخدم stack عشان تلاقي مسار من S لـ G. النقطة معناها خانة مفتوحة، وعلامة # معناها حيطة. ابدأ من S وجرب الاتجاهات بالترتيب ده، يمين، تحت، شمال، فوق. علّم على الخانة إنك زرتها لما تضيفها. شيل الخانة لما متلاقيش جنبها خانة مفتوحة لسه مزرتهاش. وقّف أول ما تضيف G. اكتب كل push وكل pop. استخدم (الصف، العمود) وابدأ من `(1, 1)`."

<div dir="ltr">

| | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| **1** | S | . | . | # | # |
| **2** | . | # | # | # | # |
| **3** | . | . | . | # | # |
| **4** | # | # | . | . | G |

</div>

ده بحث بالـ backtracking زي اللي في القسم 11 من [[Lecture 4 - Stack]]، بس على شبكة. في كل خطوة بص على الخانة اللي فوق الـ stack وجرب الأربع خانات اللي جنبها بالترتيب، يمين، تحت، شمال، فوق. ضيف أول واحدة مفتوحة ولسه مزرتهاش، ولو مفيش اعمل pop.

| الخطوة | الـ top | بنعمل إيه؟ | ليه؟ | الـ stack والـ top على اليمين |
|---|---|---|---|---|
| 1 | | بنضيف `(1,1)` | بنبدأ من S | `(1,1)` |
| 2 | `(1,1)` | بنضيف `(1,2)` | اليمين مفتوح | `(1,1) (1,2)` |
| 3 | `(1,2)` | بنضيف `(1,3)` | اليمين مفتوح | `(1,1) (1,2) (1,3)` |
| 4 | `(1,3)` | بنشيل `(1,3)` | اليمين `(1,4)` وتحت `(2,3)` حيطان، والشمال زرناه، وفوق برا الشبكة | `(1,1) (1,2)` |
| 5 | `(1,2)` | بنشيل `(1,2)` | اليمين زرناه، وتحت `(2,2)` حيطة، والشمال زرناه | `(1,1)` |
| 6 | `(1,1)` | بنضيف `(2,1)` | اليمين زرناه، وتحت مفتوح | `(1,1) (2,1)` |
| 7 | `(2,1)` | بنضيف `(3,1)` | اليمين `(2,2)` حيطة، وتحت مفتوح | `(1,1) (2,1) (3,1)` |
| 8 | `(3,1)` | بنضيف `(3,2)` | اليمين مفتوح | `... (3,1) (3,2)` |
| 9 | `(3,2)` | بنضيف `(3,3)` | اليمين مفتوح | `... (3,2) (3,3)` |
| 10 | `(3,3)` | بنضيف `(4,3)` | اليمين `(3,4)` حيطة، وتحت مفتوح | `... (3,3) (4,3)` |
| 11 | `(4,3)` | بنضيف `(4,4)` | اليمين مفتوح | `... (4,3) (4,4)` |
| 12 | `(4,4)` | بنضيف `(4,5)` | على اليمين لقينا G، فنقف | `... (4,4) (4,5)` |

بنضيف `(1,1)` و`(1,2)` و`(1,3)`، وبعد ما نشيل `(1,3)` و`(1,2)`، بنضيف `(2,1)` و`(3,1)` و`(3,2)` و`(3,3)` و`(4,3)` و`(4,4)` و`(4,5)`. اللي في الـ stack من تحت لفوق هو المسار **`(1,1) → (2,1) → (3,1) → (3,2) → (3,3) → (4,3) → (4,4) → (4,5)`**.

البرنامج اللي تحت بينفّذ نفس البحث وبيطبع كل push وكل pop. بيخزن الـ indices بداية من 0 وبيزود 1 وقت الطباعة.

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

## أنماط المسائل

| المسألة | الفكرة الأساسية | الوقت / المساحة الزيادة |
|---|---|---|
| الـ trace لعمليات الـ stack | خلّي آخر حاجة ضفتها فوق | `O(n) / O(n)` لو عدد العمليات n |
| التأكد إن الأقواس صح | طابق كل قوس قفل مع آخر قوس فتح لسه متقفلش | `O(n) / O(n)` لو عدد الحروف n |
| التحويل من decimal لـ hexadecimal | اعمل push للبواقي وطلّع الخانات بالعكس | `O(d) / O(d)` لو عدد الخانات d |
| حساب قيمة تعبير بالـ Reverse Polish Notation | شيل اتنين operands وضيف ناتج العملية عليهم | `O(c) / O(t)` لو عدد الحروف c موزعين على عدد tokens قد t |
| الـ Min stack | خزن أصغر قيمة جنب كل قيمة | `O(1)` لكل عملية / `O(n)` لو عدد القيم المتخزنة n |
| التحويل من infix لـ postfix | سيب الـ operators مستنيين لحد ما الـ operands بتوعهم يكتملوا | `O(n) / O(n)` لو عدد الحروف n |
| درجات الحرارة اليومية | احتفظ بالـ indices بتاعة الأيام اللي لسه مستنية يوم أدفى | `O(n) / O(n)` لو عدد الأيام n |
| إيجاد مسار بالـ backtracking | احتفظ بالمسار الحالي والاختيار الجاي في كل أوضة | `O(v + e) / O(v)` لو عدد الأوض v وعدد الجيران المسجّلة في القوائم e |

> [!tip] إمتى تستخدم stack؟
> دور على عبارات زي «آخر واحد لسه ملقاش اللي بيطابقه»، أو «ارجع في آخر خطوة»، أو «أول قيمة أكبر على اليمين». كل واحدة بتدلك إن فيه حاجات مستنية تقدر تحسمها من فوق. لو محتاج تبص على أي مكان تختاره مباشرة، استخدم array أو vector.

---

## المسائل

### الـ trace لعمليات الـ stack (من الـ slides)

> "ابدأ بـ stack فاضية. نفّذ `push(4)`، وبعدها `push(9)`، وبعدها `pop()`، وبعدها `push(2)`، وبعدها `push(7)`، وبعدها `pop()`. إيه القيم اللي بتطلع، وإيه اللي بيفضل من فوق لتحت؟"

اقرا اللي فوق قبل كل pop. بعد آخر عملية، فضّي الـ stack عشان تعرض القيم اللي فاضلة من فوق الأول.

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

| العملية | القيمة اللي طلعت | الـ stack والـ top في الأول |
|---|---|---|
| البداية | | فاضية |
| `push(4)` | | `4` |
| `push(9)` | | `9, 4` |
| `pop()` | `9` | `4` |
| `push(2)` | | `2, 4` |
| `push(7)` | | `7, 2, 4` |
| `pop()` | `7` | `2, 4` |

عمليات الـ pop بتطلع `9, 7`، والبرنامج بيطبع الـ stack في الآخر بالشكل ده `2 4` (الـ top الأول). عشان تشوف إزاي الـ index اللي اسمه `top` في الـ array والـ pointer اللي اسمه `top` في الـ linked stack بيتغيّروا مع الإضافة والإزالة، راجع القسمين 4 و5 في [[Lecture 4 - Stack]] (وشوف [[Lecture 3 - Problem Solving]] للإضافة والإزالة عند الـ head).

### التأكد إن الأقواس صح (من الـ slides وLeetCode 20)

> "اتأكد إن كل قوس قفل بيطابق آخر قوس فتح لسه متقفلش."

في LeetCode كل اللي بيجيلك أقواس. تقدر تستخدم نفس الفحص للتعبير الحسابي بتاع الـ slides لو تجاهلت باقي الحروف. مع كل قوس فتح اعمل push لقوس القفل اللي مستنيه. كده مع أي قوس قفل هتحتاج مقارنة واحدة بس مع اللي فوق الـ stack.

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

| القوس | بنعمل إيه؟ | أقواس القفل اللي مستنيينها من تحت لفوق |
|---|---|---|
| `{` | بنضيف `}` | `}` |
| `[` | بنضيف `]` | `}, ]` |
| `(` | بنضيف `)` | `}, ], )` |
| `)` | القوس مطابق، فبنشيل اللي فوق | `}, ]` |
| `(` | بنضيف `)` | `}, ], )` |
| `)` | القوس مطابق، فبنشيل اللي فوق | `}, ]` |
| `]` | القوس مطابق، فبنشيل اللي فوق | `}` |
| `}` | القوس مطابق، فبنشيل اللي فوق | فاضية |

لو دخلت `{[(a+b)*(c-d)]}` هتاخد `true`. لو بدّلت آخر `}` بقوس `]` هتاخد `false`، عشان آخر حاجة في الـ stack هي `}`. لو الـ stack فاضية في الآخر، ده بيأكد إن كل قوس فتح اتقفل.

### التحويل من decimal لـ hexadecimal (من الـ slides)

> "اكتب integer غير سالب بالأساس 16."

كل مرة بتقسم على 16 بتاخد خارج قسمة جديد وباقي واحد. أول باقي هو الخانة اللي على أقصى اليمين. ضيف الخانات أول ما تجيبها وبعدين اعمل pop عشان تطبعها من الشمال لليمين. الـ loop بتاعة `do` بتضمن إن حتى الصفر يبقى ليه خانة.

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

| الخطوة | الباقي | قيمة `n` بعد الخطوة | الـ stack من تحت لفوق | الـ output |
|---|---:|---:|---|---|
| اقسم 2024 على 16 وضيف `8` | 8 | 126 | `8` | |
| اقسم 126 على 16 وضيف `E` | 14 | 7 | `8, E` | |
| اقسم 7 على 16 وضيف `7` | 7 | 0 | `8, E, 7` | |
| شيل اللي فوق | | 0 | `8, E` | `7` |
| شيل اللي فوق | | 0 | `8` | `7E` |
| شيل اللي فوق | | 0 | فاضية | `7E8` |

لما ندخل `2024`، اللي بيطلع هو `7E8`.

### حساب قيمة تعبير بالـ Reverse Polish Notation (من الـ slides وLeetCode 150)

> "احسب قيمة تعبير بالـ postfix، الـ tokens بتاعته signed integers والـ operators الثنائية `+` و`-` و`*` و`/`."

كل operator بيحوّل آخر قيمتين لقيمة واحدة جديدة. اتأكد إن فيه قيمتين قبل ما تشيل. الـ function بتاخد vector فيه كل token في string لوحده، فـ `"-15"` عدد واحد. وبترفض أي تعبير فيه operands ناقصة أو زيادة، أو tokens مش صحيحة، أو قسمة على صفر، أو نتيجة حسابية برا مدى `int`.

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

الـ `std::stoi(token, &used)` بتحوّل بداية الـ token لـ integer وبتقولك هي قرت كام حرف. اختبار الطول بيرفض أي حروف زيادة في الآخر، زي `z` في `"12z"`. بنحسب باستخدام `long long` وبعدين بنراجع النتيجة، عشان مننفّذش أبدًا حسبة بـ `int` يحصل فيها overflow. الـ integer division بتقرّب ناحية الصفر.

| الـ token | بنعمل إيه؟ | الـ stack بتاعة القيم من تحت لفوق |
|---|---|---|
| `2` | بنضيف `2` | `2` |
| `3` | بنضيف `3` | `2, 3` |
| `+` | بنضيف `2 + 3` | `5` |
| `2` | بنضيف `2` | `5, 2` |
| `4` | بنضيف `4` | `5, 2, 4` |
| `1` | بنضيف `1` | `5, 2, 4, 1` |
| `+` | بنضيف `4 + 1` | `5, 2, 5` |
| `-` | بنضيف `2 - 5` | `5, -3` |
| `*` | بنضيف `5 * (-3)` | `-15` |

لو دخلت `"2 3 + 2 4 1 + - *"` هتاخد `-15`. لو عايز تعمل trace للمثال `A B + C D E + - *` بالرموز، شوف القسم 8 في [[Lecture 4 - Stack]].

> [!warning] شيل الـ operand اليمين الأول
> في `8 2 -`، أول pop بيديك `2` والتاني بيديك `8`. استخدم القيمة التانية على الشمال عشان تحسب `8 - 2`.

### الـ Min stack (مسألة LeetCode 155)

> "خلّي عمليات push وpop وtop وgetMin كلها تشتغل في وقت ثابت."

بعد ما تعمل pop، محتاج تعرف أصغر قيمة من اللي فاضلين. خزن مع كل قيمة أصغر قيمة من تحت خالص في الـ stack لحد مكان القيمة دي. لما تعمل push قارن القيمة الجديدة بأصغر قيمة قبلها. ولما تعمل pop، هتلاقي الخانة اللي بعدها فيها أصغر قيمة محتاجها جاهزة.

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

| العملية | الخانات بالشكل (القيمة، أصغر قيمة) من تحت لفوق | أصغر قيمة |
|---|---|---:|
| `push(3)` | `(3, 3)` | 3 |
| `push(1)` | `(3, 3), (1, 1)` | 1 |
| `push(1)` | `(3, 3), (1, 1), (1, 1)` | 1 |
| `pop()` | `(3, 3), (1, 1)` | 1 |
| `pop()` | `(3, 3)` | 3 |

أصغر قيمة هي `1` قبل أول pop وبعده. بعد تاني pop، القيمة اللي فوق وأصغر قيمة الاتنين بقوا `3`. كل نسخة من الـ `1` المكررة شايلة أصغر قيمة خاصة بيها.

### التحويل من infix لـ postfix (من الـ slides)

> "حوّل تعبير مكتوب بالـ infix لـ tokens بالـ postfix مفصولة بمسافات. كل operand فيه حرف واحد أو رقم من خانة واحدة، والعمليات الثنائية هي `+` و`-` و`*` و`/`، وممكن يبقى فيه أقواس."

ابعت الـ operands للـ output على طول. احتفظ بالـ operators على stack عشان تقدر تكتبهم أول ما الـ operands اللي على يمينهم تكتمل. لما يوصلك operator جديد، تقدر تكتب أي operator فوق أقرب `(` أولويته أعلى من أولوية الجديد أو مساوية ليها. مع `)` طلّع كل حاجة لحد `(` اللي بيطابقه وارمي قوس الفتح ده.

خليك متابع هل لازم الـ token الجاي يبدأ operand ولا لأ. في الأول لازم. بعد أي operand أو بعد `)`، ينفع تقبل operator ثنائي، أو قوس `)` تاني، أو نهاية الـ input.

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

بنستخدم `std::isspace` عشان نعدّي المسافات، و`std::isalnum` عشان نتعرف على الحروف والأرقام. لما نقرا كل حرف على إنه `unsigned char`، القيم اللي بنبعتها للـ functions دي بتفضل جوه المدى المسموح. أولوية `(` هي 0، فعشان كده المقارنة في الـ loop بتاعة الـ operators بتقف عنده.

لما نعمل trace لـ `A + B * C - D`، النتيجة بتبقى `A B C * + D -`:

| الـ token | بنعمل إيه؟ | الـ stack بتاعة الـ operators من تحت لفوق | الـ output |
|---|---|---|---|
| `A` | بنكتب `A` | فاضية | `A` |
| `+` | بنضيف `+` | `+` | `A` |
| `B` | بنكتب `B` | `+` | `A B` |
| `*` | بنضيف `*` | `+, *` | `A B` |
| `C` | بنكتب `C` | `+, *` | `A B C` |
| `-` | بنكتب `*` و`+`، وبعد كده بنضيف `-` | `-` | `A B C * +` |
| `D` | بنكتب `D` | `-` | `A B C * + D` |
| النهاية | بنكتب `-` | فاضية | `A B C * + D -` |

لما نعمل trace لـ `(A+B) * (C-(D+E))`، النتيجة بتبقى `A B + C D E + - *`:

| الـ token | بنعمل إيه؟ | الـ stack بتاعة الـ operators من تحت لفوق | الـ output |
|---|---|---|---|
| `(` | بنضيف `(` | `(` | فاضي |
| `A` | بنكتب `A` | `(` | `A` |
| `+` | بنضيف `+` | `(, +` | `A` |
| `B` | بنكتب `B` | `(, +` | `A B` |
| `)` | بنكتب `+` وبنشيل `(` | فاضية | `A B +` |
| `*` | بنضيف `*` | `*` | `A B +` |
| `(` | بنضيف `(` | `*, (` | `A B +` |
| `C` | بنكتب `C` | `*, (` | `A B + C` |
| `-` | بنضيف `-` | `*, (, -` | `A B + C` |
| `(` | بنضيف `(` | `*, (, -, (` | `A B + C` |
| `D` | بنكتب `D` | `*, (, -, (` | `A B + C D` |
| `+` | بنضيف `+` | `*, (, -, (, +` | `A B + C D` |
| `E` | بنكتب `E` | `*, (, -, (, +` | `A B + C D E` |
| `)` | بنكتب `+` وبنشيل `(` | `*, (, -` | `A B + C D E +` |
| `)` | بنكتب `-` وبنشيل `(` | `*` | `A B + C D E + -` |
| النهاية | بنكتب `*` | فاضية | `A B + C D E + - *` |

حط `2, 3, 2, 4, 1` مكان `A, B, C, D, E` بالترتيب، هتلاقي ده نفس الـ input اللي استخدمناه فوق في حساب قيمة تعبير الـ postfix.

### درجات الحرارة اليومية (مسألة LeetCode 739)

> "لكل يوم، رجّع عدد الأيام لحد أول يوم بعده حرارته أعلى منه فعلًا. استخدم 0 لو مفيش يوم بعده أدفى منه."

خزن الـ indices بتاعة الأيام اللي لسه منعرفش إجابتها. من تحت الـ stack لفوق، درجات الحرارة بتاعتها يا إما بتقل يا إما بتفضل زي ما هي. لما درجة حرارة النهارده تبقى أعلى من اللي فوق، يبقى النهارده هو أول يوم أدفى بالنسبة للـ index ده. شيله وسجل الفرق بين الـ indices وبص على اللي بقى فوق. دي اسمها **monotonic stack**، يعني قيمها بتفضل مترتبة وهي بتتغيّر.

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

| الـ index بتاع اليوم | درجة الحرارة | مدد الانتظار اللي عرفناها النهارده | الـ indices اللي لسه مستنية من تحت لفوق |
|---:|---:|---|---|
| 0 | 73 | | `0` |
| 1 | 74 | `waits[0] = 1` | `1` |
| 2 | 75 | `waits[1] = 1` | `2` |
| 3 | 71 | | `2, 3` |
| 4 | 69 | | `2, 3, 4` |
| 5 | 72 | `waits[4] = 1`، و`waits[3] = 2` | `2, 5` |
| 6 | 76 | `waits[5] = 1`، و`waits[2] = 4` | `6` |
| 7 | 73 | | `6, 7` |

الـ output هو `1 1 4 2 1 1 0 0`. كل index بنضيفه مرة وبنشيله مرة بالكتير، فكل لفات الـ loop الداخلية مع بعض بياخدوا وقت `O(n)`. تقدر بنفس الطريقة تلاقي أول element أكبر على اليمين لو سجلت `temperatures[day]` لما تشيل كل index.

> [!warning] لو درجات الحرارة متساوية، بنفضل مستنيين
> استخدم `>` عشان اليوم يبقى أدفى فعلًا. لو يومين ورا بعض حرارتهم 73، اليوم التاني بيسيب الـ index بتاع الأول على الـ stack.

### إيجاد مسار بالـ backtracking (من الـ slides)

> "لاقي مسار من المدخل A للمخرج G في متاهة الـ slides. جرب جيران كل أوضة بالترتيب الأبجدي."

خزن الأوض اللي في رسمة المتاهة في القسم 11 من [[Lecture 4 - Stack]] في vector. الخانة رقم 0 فيها جيران `A`، والخانة رقم 1 فيها جيران `B`، وهكذا. كل خانة في الـ stack بتخزن أوضة من المسار الحالي والـ index بتاع الجار الجاي اللي لسه مجربناهوش. لما ترجع لأوضة بعد طريق مسدود، الـ index ده بيخلّيك تكمّل من مكان ما وقفت.

علّم على الأوضة إنك زرتها وقت ما تضيفها. كده لو فيه ممر بيرجّعك لأوضة قديمة، مش هتدخل في loop. أول ما المخرج يبقى فوق، اقرا المسار من تحت لفوق.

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

كل خانة تحت مكتوبة بالشكل ده `room:nextNeighbor`، والـ indices بتاعة الجيران بتبدأ من 0. لما تعدّي أوضة زرتها قبل كده، الـ index بيتقدم زي ما بيتقدم لما تختار ممر لسه ممشيتش فيه.

| الاختيار اللي بنفحصه | بنعمل إيه؟ | الـ stack بتاعة المسار من تحت لفوق |
|---|---|---|
| المدخل | بنضيف `A` | `A:0` |
| `A → B` | بنضيف `B` | `A:1, B:0` |
| `B → A` | بنفوّت `A` عشان زرناها قبل كده | `A:1, B:1` |
| `B → D` | بنضيف `D` | `A:1, B:2, D:0` |
| `D → B` | بنفوّت `B` عشان زرناها قبل كده | `A:1, B:2, D:1` |
| `D → E` | بنضيف `E` | `A:1, B:2, D:2, E:0` |
| `E → C` | بنضيف `C` | `A:1, B:2, D:2, E:1, C:0` |
| `C → A` | بنفوّت `A` عشان زرناها قبل كده | `A:1, B:2, D:2, E:1, C:1` |
| `C → E` | بنفوّت `E` عشان زرناها قبل كده | `A:1, B:2, D:2, E:1, C:2` |
| مفيش اختيارات فاضلة عند `C` | بنشيل `C` | `A:1, B:2, D:2, E:1` |
| `E → D` | بنفوّت `D` عشان زرناها قبل كده | `A:1, B:2, D:2, E:2` |
| `E → G` | بنضيف المخرج وبنقف | `A:1, B:2, D:2, E:3, G:0` |

اللي بيطلع هو `ABDEG`، وده مسار للمخرج. فيه كمان مسار أقصر في المتاهة، وهو `ACEG`. لو الاختيارات كلها خلصت والـ stack فضيت، الـ function بترجّع string فاضي. كل أوضة بتدخل الـ stack مرة بالكتير وكل اختيار فيها بيتفحص مرة بالكتير طول البحث.

> [!tip] إزاي تعمل trace للمسائل دي بإيدك؟
> حدد فين الـ top، وبعدها زود صف لكل عملية أو token. اكتب القيمة اللي شلتها وأي تغيير في الـ output. في البحث بالـ backtracking، اكتب جنب كل أوضة اختيارها الجاي. جرب تعمل trace لـ stack فاضية، ولـ element واحد لسه مستني، وقيمة مكررة، وطريق مسدود، لو الحالات دي تنفع مع المسألة.

---

## الـ Cheat sheet

- **اقرا قبل ما تشيل.** لو هتحتاج القيمة اللي هتشيلها، اتأكد إن الـ stack مش فاضية، وبعدين انسخ القيمة وشيلها كده `value = s.top(); s.pop();`.
- **اعكس الترتيب بتفريغ الـ stack.** ضيف الـ elements بالترتيب اللي بتقابلهم بيه وبعدين فضّي الـ stack باستخدام `while (!s.empty()) { out += s.top(); s.pop(); }` عشان آخر واحد ضفته يطلع الأول.
- **استخدم loop عشان تخلّص الشغل اللي مستني.** استخدم `while (!s.empty() && condition)` لو token واحد ممكن يحسم كذا خانة. بعد كل pop راجع اللي بقى فوق من جديد.
- **خزن المعلومات اللي هتحتاجها بعدين.** استخدم `s.push({value, minimum})` عشان تحفظ ملخص مع القيمة، أو `path.push({room, 0})` عشان تفتكر هتكمّل البحث منين.

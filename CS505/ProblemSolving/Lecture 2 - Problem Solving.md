---
tags: [cs505, cpp, arrays, problem-solving]
course: "CS505"
lecture: 2
date: 2026-12-07
---
# Lecture 2: Problem solving

## Practice sheet

### Q6: Find the first row with the greatest sum

Each row has three integers. Use the row width described in the “Two-dimensional arrays” section of [[Lecture 2 - Elementary Data Structures]]. Keep the winning index separately from its sum so you can return `-1` for an empty input.

```cpp
#include <iostream>

int bestRow(const int a[][3], int rows) {
    int best = -1;
    long long bestSum = 0;
    for (int row = 0; row < rows; ++row) {
        long long sum = 0;
        for (int col = 0; col < 3; ++col) sum += a[row][col];
        if (best == -1 || sum > bestSum) {
            best = row;
            bestSum = sum;
        }
    }
    return best;
}

int main() {
    int a[][3] = {{-2, 4, 1}, {5, -4, 2}, {0, 1, 1}};
    std::cout << bestRow(a, 3);
}
```

| Row | Sum | Best index | Best sum |
|---|---:|---:|---:|
| 0 | -2 + 4 + 1 = 3 | 0 | 3 |
| 1 | 5 - 4 + 2 = 3 | 0 | 3 |
| 2 | 0 + 1 + 1 = 2 | 0 | 3 |

The program prints **0**. Row 1 ties row 0, so the strict comparison keeps the earlier index.

### Q7: Grow a full dynamic array

Assume `0 <= size <= capacity`, the old pointer owns the allocation or is null, and doubling the capacity fits in an integer. Follow the copy-and-replace sequence in the “Dynamic arrays and resizing” section of [[Lecture 2 - Elementary Data Structures]]. The caller appends after the function returns.

```cpp
#include <iostream>

void grow(int*& data, int size, int& capacity) {
    int next = capacity == 0 ? 1 : 2 * capacity;
    int* larger = new int[next];
    for (int i = 0; i < size; ++i) larger[i] = data[i];
    delete[] data;
    data = larger;
    capacity = next;
}

int main() {
    int size = 3, capacity = 3;
    int* data = new int[capacity]{8, 1, 6};
    grow(data, size, capacity);
    data[size++] = 4;
    for (int i = 0; i < size; ++i) std::cout << data[i] << ' ';
    delete[] data;
}
```

| Step | Size | Capacity | Stored elements |
|---|---:|---:|---|
| Start | 3 | 3 | 8, 1, 6 |
| Grow | 3 | 6 | 8, 1, 6 |
| Append | 4 | 6 | 8, 1, 6, 4 |

After the append, four of the six slots hold values.

### Q8: Shrink an array and refresh its alias

The original loop writes index 3 of a three-slot destination, and the original `delete a` mismatches the array allocation. Copy indices 0 through 2 and use `delete[]`. The caller's saved `middle` also needs a new address once `shrink` releases the old block.

```cpp
#include <iostream>

void shrink(int*& a) {
    int* smaller = new int[3];
    for (int i = 0; i < 3; ++i) smaller[i] = a[i];
    delete[] a;
    a = smaller;
}

int main() {
    int* a = new int[4]{2, 4, 6, 8};
    int* middle = a + 2;
    shrink(a);
    middle = a + 2;
    std::cout << *middle;
    delete[] a;
}
```

The replacement holds 2, 4 and 6. The refreshed pointer reads **6** from its last slot.

### Q9: Trace a fixed-capacity score log

The count marks the boundary between stored scores and unused slots. Test that boundary before changing the count, the array or the output argument.

```cpp
#include <iostream>

class ScoreLog {
    int scores[4];
    int count = 0;

public:
    bool add(int score) {
        if (count == 4) return false;
        scores[count++] = score;
        return true;
    }

    bool removeLast(int& removed) {
        if (count == 0) return false;
        removed = scores[--count];
        return true;
    }
};

int main() {
    ScoreLog log;
    int removed = 0;
    int scores[] = {6, 3, 8, 5, 9};
    std::cout << std::boolalpha;
    for (int score : scores) std::cout << log.add(score) << '\n';
    for (int i = 0; i < 2; ++i) {
        if (log.removeLast(removed)) std::cout << removed << '\n';
    }
    std::cout << log.add(7);
}
```

| Operation | Return | Value written to `removed` | Stored scores |
|---|---|---|---|
| `add(6)` | `true` | No write | 6 |
| `add(3)` | `true` | No write | 6, 3 |
| `add(8)` | `true` | No write | 6, 3, 8 |
| `add(5)` | `true` | No write | 6, 3, 8, 5 |
| `add(9)` | `false` | No write | 6, 3, 8, 5 |
| `removeLast(removed)` | `true` | 5 | 6, 3, 8 |
| `removeLast(removed)` | `true` | 8 | 6, 3 |
| `add(7)` | `true` | No write | 6, 3, 7 |

The next add reuses index 2, leaving **6, 3, 7** in the log.

### Q10: Compare and swap a template pair

Choose the second value only if it compares greater than the first. Save the first value before swapping so you still have it after the first assignment.

```cpp
#include <iostream>

template <typename T>
class Pair {
    T first, second;

public:
    Pair(T a, T b) : first(a), second(b) {}

    T larger() const {
        return first < second ? second : first;
    }

    void swapValues() {
        T saved = first;
        first = second;
        second = saved;
    }
};

int main() {
    Pair<int> integers(8, 3);
    Pair<double> fractions(2.5, 4.75);
    std::cout << integers.larger() << ' ' << fractions.larger() << '\n';
    integers.swapValues();
    fractions.swapValues();
    std::cout << integers.larger() << ' ' << fractions.larger();
}
```

| Step | Integer pair | larger() | Double pair | larger() |
|---|---|---:|---|---:|
| Construct | (8, 3) | 8 | (2.5, 4.75) | 4.75 |
| Swap both | (3, 8) | 8 | (4.75, 2.5) | 4.75 |

Swapping reverses the two positions and preserves each pair's maximum.

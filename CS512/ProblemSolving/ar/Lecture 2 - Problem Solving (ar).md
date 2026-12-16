---
tags: [cs512, python, sorting, problem-solving]
course: "CS512"
lecture: 2
date: 2026-12-14
source_hash: 0f720d7ced79
---
# المحاضرة 2: حل المسائل

## الـ Practice sheet

### Q1: ترتيب list فيها أصفار ووحايد في وقت خطي

> "صح ولا غلط، ووضّح إجابتك: فيه algorithm بيرتب `n` رقم `a₁, ..., aₙ`، وكل `aᵢ ∈ {0, 1}`، في وقت `O(n)`."

**صح.** الـ bubble والـ selection والـ insertion sort محتاجين `O(n²)` في أسوأ حالة، بس هما بيشتغلوا مع أي قيم. هنا كل قيمة يا 0 يا 1، فمش محتاج تقارن الـ elements خالص (شوف [[Lecture 2 - Search and Sort#When the values are special, you can beat quadratic time|عد القيم المميزة]]):

1. لف على الـ list مرة واحدة وعد الـ elements اللي بتساوي 0. سمّي العدد ده `n₀`.
2. طلّع `n₀` صفر وبعدهم `n − n₀` واحد.

```python
def sort_zeros_ones(A):
    n0 = 0
    for x in A:                 # one pass: n steps
        if x == 0:
            n0 += 1
    return [0] * n0 + [1] * (len(A) - n0)   # writes n values

print(sort_zeros_ones([1, 0, 0, 1, 0, 1, 1]))   # [0, 0, 0, 1, 1, 1, 1]
```

للـ list دي `[1, 0, 0, 1, 0, 1, 1]`:

| الـ Element | 1 | 0 | 0 | 1 | 0 | 1 | 1 |
|---|---|---|---|---|---|---|---|
| قيمة `n0` بعده | 0 | 1 | 2 | 2 | 3 | 3 | 3 |

يبقى `n₀ = 3`، والـ output تلات أصفار و`7 − 3 = 4` وحايد.

العد بياخد لفة واحدة (`n` خطوة)، وكتابة الـ output بتاخد `n` كمان، فالـ algorithm كله `O(n)`. والـ output هو permutation للـ input بترتيب مش نازل، وده بالظبط اللي الـ sorting محتاجه.

### Q2: الـ median بتاع أصغر 10 أرقام وأكبر 10 أرقام

> "صح ولا غلط، ووضّح إجابتك: لو عندك `n` رقم `a₁, ..., aₙ`، تقدر تحسب الـ median بتاع أصغر عشر أرقام وأكبر عشر أرقام فيهم في وقت `O(n)`."

**صح**، على افتراض إن `n ≥ 20`، عشان أصغر 10 وأكبر 10 ييجوا من 20 مكان مختلف في الـ input (القيم المتساوية مفيهاش مشكلة). المهم هنا إن الـ 10 ثابت: مش بيكبر مع `n` (شوف [[Lecture 2 - Search and Sort#A fixed number of steps per element is still linear|شغل ثابت لكل element]]).

1. **هات أصغر 10 في لفة واحدة.** خلي معاك list فيها أصغر 10 قيم شفتهم لحد دلوقتي. مع كل رقم جديد، قارنه بأكبر قيمة في الـ list دي، ولو هو أصغر، حطه مكانها. كل element بيكلف حوالي 10 مقارنات على الأكتر، وده ثابت، فاللفة `O(10n) = O(n)`.
2. **هات أكبر 10 بنفس الطريقة**، في لفة تانية `O(n)`، وخلي معاك أكبر 10 شفتهم لحد دلوقتي وبدّل أصغر واحد فيهم.
3. **هات الـ median بتاع الـ 20 رقم دول.** ترتيب 20 رقم، حتى بالـ insertion sort، بيكلف شغل ثابت مش معتمد على `n`: `O(1)`. ومع 20 (عدد زوجي)، الـ median هو متوسط القيمة العاشرة والحداشر بعد الترتيب.

المجموع `O(n) + O(n) + O(1) = O(n)`.

```python
def smallest_k(A, k):                      # k >= 1
    best = []                              # the k smallest seen so far
    for x in A:
        if len(best) < k:
            best.append(x)
        elif x < max(best):                # max of k values: O(k) = O(1)
            best.remove(max(best))
            best.append(x)
    return best

def largest_k(A, k):                       # k >= 1
    best = []                              # the k largest seen so far
    for x in A:
        if len(best) < k:
            best.append(x)
        elif x > min(best):                # min of k values: O(k) = O(1)
            best.remove(min(best))
            best.append(x)
    return best

def median_of_extremes(A):
    assert len(A) >= 20
    twenty = sorted(smallest_k(A, 10) + largest_k(A, 10))   # 20 values: O(1)
    return twenty[9] / 2 + twenty[10] / 2   # average of the 10th and 11th

A = list(range(1, 101))         # 1, 2, ..., 100
print(median_of_extremes(A))    # 50.5
```

لما `A = [1, 2, ..., 100]`، أصغر 10 هما من 1 لـ 10، وأكبر 10 من 91 لـ 100. بعد الترتيب، القيمة العاشرة هي 10 والحداشر هي 91، فالـ median يبقى `(10 + 91) / 2 = 50.5`.

> [!warning] مترتبش الـ list كلها
> لو رتبت الـ `n` رقم كلهم الأول بالـ bubble أو الـ selection أو الـ insertion sort، هيكلفك `O(n²)`، وده بيكسر حد الـ `O(n)`. الـ 20 قيمة اللي في الأطراف بس هما اللي محتاجين ترتيب، والجزء ده ثابت.

لفتين خطيين وشغل ثابت للـ 20 قيمة: الـ median بتاع الأطراف بياخد وقت `O(n)`.

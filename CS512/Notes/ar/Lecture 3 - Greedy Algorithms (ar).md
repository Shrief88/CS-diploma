---
tags: [cs512, python, greedy-algorithms, optimization, knapsack, scheduling, huffman-coding, prefix-codes]
course: "CS512"
lecture: 3
date: 2026-12-14
source: "Lecture 3 Greedy Algorithms.pdf"
source_hash: 25488453d88d
---
# المحاضرة 3: الـ Greedy Algorithms

> [!summary] الفكرة في سطر واحد
> الـ **greedy algorithm بيبني الإجابة خطوة خطوة، وفي كل خطوة بياخد الاختيار اللي شكله الأحسن دلوقتي**، ومن غير ما يرجع ورا أبدًا. ده بيخليه سريع وبسيط، بس **أغلب قواعد الـ greedy بتغلط مع input معين**، فيا إما تثبت إن القاعدة صح، يا إما تكسرها بـ counterexample. الـ **Huffman coding** قاعدة greedy بتطلع optimal دايمًا: ادمج أقل اتنين symbols في الـ frequency مرة ورا مرة، والـ tree اللي هتطلع بتديك أقصر binary code من نوع prefix-free.

اللي قبلها: [[Lecture 2 - Search and Sort]] · اللي بعدها: [[Lecture 4 - Graph Algorithms]] · حل المسائل: [[Lecture 3 - Problem Solving]]

> [!info] المحتوى ده جاي منين
> الأقسام ماشية ورا الـ slides، وحل أسئلة الـ practice sheet من 1 لـ 6 (كلها على الـ Huffman coding) موجود في [[Lecture 3 - Problem Solving]]. الـ slides بتوصف الـ algorithms بالكلام والرسومات، يبقى **كل كود الـ Python والـ running times اللي هنا بتوعنا**. باقي الإضافات (قاعدة الـ earliest finish، وخصائص الـ Huffman tree) والتصحيحات لكام رقم غلط في الـ slides متوضحة في مكانها.

---

## 1. الاختيار الـ greedy

مسائل كتير بتتحل بإنك تاخد سلسلة اختيارات ورا بعض. الـ **greedy algorithm** بياخد كل اختيار بقاعدة واحدة: **خد الاختيار اللي شكله الأحسن دلوقتي**، من غير ما تفكر في الخطوات الجاية، ومن غير ما ترجع في أي اختيار أبدًا. بتاخد اختيار locally optimal على أمل إنك توصل لحل optimal على مستوى المسألة كلها (globally optimal).

الأمل ده بيتحقق لما المسألة يبقى فيها الـ **greedy-choice property**: **فيه حل optimal بيبدأ بالاختيار الـ greedy**، فإنك تاخده عمره ما بيضيّع عليك أحسن إجابة، واللي فاضل بيبقى مسألة أصغر من نفس النوع. الـ greedy algorithm بيبقى صح لما ده يتحقق في **كل** خطوة، ولما حل المسألة الأصغر اللي فاضلة بشكل optimal، مع الاختيار الـ greedy، يدي حل optimal للمسألة كلها. ولما ده ميتحققش، الـ greedy ممكن يغلط.

أول مثال في الـ slides: إيه أكبر رقم تقدر تكتبه باستخدام **كل** الأرقام 3، 9، 5، 9، 7، 1؟

القاعدة الـ greedy إنك تحط أكبر رقم فاضل معاك في الخانة الجاية:

1. دوّر على أكبر رقم.
2. ضيفه للرقم اللي بتبنيه.
3. شيله من list الأرقام.
4. كرر طول ما فيه أرقام فاضلة.

```python
def largest_number(digits):
    digits = list(digits)          # work on a copy
    result = ""
    while digits:                  # 4. repeat while digits are left
        d = max(digits)            # 1. find the largest digit
        result += str(d)           # 2. append it to the number
        digits.remove(d)           # 3. remove it from the list
    return result

print(largest_number([3, 9, 5, 9, 7, 1]))   # 997531
```

| الخطوة | الأرقام الفاضلة | الأكبر | الرقم لحد دلوقتي |
|---|---|---|---|
| 1 | 3، 9، 5، 9، 7، 1 | 9 | `9` |
| 2 | 3، 5، 9، 7، 1 | 9 | `99` |
| 3 | 3، 5، 7، 1 | 7 | `997` |
| 4 | 3، 5، 1 | 5 | `9975` |
| 5 | 3، 1 | 3 | `99753` |
| 6 | 1 | 1 | `997531` |

هنا الاختيار الـ greedy دايمًا صح: رقم أكبر في خانة قيمتها أعلى بيكسب أي حاجة الخانات اللي بعدها ممكن تضيفها، فالإجابة هي **997531**.

الـ loop اللي فوق بتلف `n` مرة، وكل `max` بيعدي على `n` رقم على الأكتر، فبتاخد وقت `O(n²)` لـ `n` رقم (ده الـ selection sort من [[Lecture 2 - Search and Sort]]، بس بيختار الأكبر بدل الأصغر). لو رتبت الأرقام ترتيب تنازلي هتوصل لنفس الإجابة في `O(n log n)`.

> [!tip] الـ Selection sort برضه greedy
> كل pass في الـ selection sort بياخد اختيار greedy (أصغر element فاضل هو اللي عليه الدور) ومش بيرجعله تاني. الـ slides بتحطه في list الـ greedy algorithms اللي هندرسها، جنب الـ shortest-path algorithm بتاع Dijkstra (في محاضرة جاية) والـ Egyptian fractions: إنك تكتب كسر كمجموع unit fractions مختلفة (كسور على شكل `1/k`) بإنك دايمًا تاخد أكبر unit fraction لسه تدخل، فيطلع `6/14 = 1/3 + 1/11 + 1/231`.

---

## 2. الفكة

> **مسألة الفكة (Money change problem):** عندك عملات من فئات `d₁ > d₂ > ... > dₘ`، وعدد لا نهائي من كل فئة، وعايز تدفع مبلغ `n` **بأقل عدد عملات**.

الفئات موجبة وفيها عملة بـ 1، فأي مبلغ ينفع يتدفع. القاعدة الـ greedy هي اللي الكاشير بيمشي بيها: خد أكبر عملة لسه تدخل، اطرحها، وكرر. بالـ Python (الكود بتاعنا):

```python
def greedy_change(amount, coins):
    # coins: positive, sorted from largest to smallest, ending with 1
    used = []
    for c in coins:
        while amount >= c:         # take the largest coin that still fits
            amount -= c
            used.append(c)
    return used

print(greedy_change(48, [25, 10, 5, 1]))                # [25, 10, 10, 1, 1, 1]
print(greedy_change(96, [200, 100, 50, 20, 10, 5, 1]))  # [50, 20, 20, 5, 1]
```

لمثال الـ slides الأمريكاني، `n = 48` سنت بعملات 25 و10 و5 و1 (الـ slides سايبة الحل الـ greedy فاضي، وكملناه هنا):

| الخطوة | المبلغ الفاضل | أكبر عملة لسه تدخل | العملات لحد دلوقتي |
|---|---|---|---|
| 1 | 48 | 25 | 25 |
| 2 | 23 | 10 | 25، 10 |
| 3 | 13 | 10 | 25، 10، 10 |
| 4 | 3 | 1 | 25، 10، 10، 1 |
| 5 | 2 | 1 | 25، 10، 10، 1، 1 |
| 6 | 1 | 1 | 25، 10، 10، 1، 1، 1 |

ست عملات، وده أقل عدد ممكن. المثال المصري، 96 جنيه بفلوس ورق وفكة من 200 و100 و50 و20 و10 و5 و1، بيدي `50 + 2×20 + 5 + 1`، يعني خمس حتت.

الـ loop بتعمل لفة واحدة على الـ `m` فئة، وخطوة زيادة لكل عملة بتطلّعها، يعني `O(m + k)` لـ `k` عملة. لو قسمت بدل كده (`amount // c` عملة من كل نوع) هتلاقي **الأعداد** في `O(m)`، بس إنك تطلّع العملات واحدة واحدة برضه بياخد `O(m + k)`. ومن غير عملة بـ 1 الـ loop ممكن تقف وفيه فلوس لسه متدفعتش: `greedy_change(6, [4, 3])` بترجّع `[4]` وبتسيب 2 من غير ما يتدفعوا.

### إمتى الفكة بالـ greedy بتفشل

مع أنظمة العملات "العادية" زي دي، الإجابة الـ greedy دايمًا optimal. لكنها **مش optimal مع أي مجموعة فئات**:

| العملات | المبلغ | الـ Greedy | الـ Optimal |
|---|---|---|---|
| 20، 8، 1 | 24 | `20 + 1 + 1 + 1 + 1` (5 عملات) | `8 + 8 + 8` (3 عملات) |
| 4، 3، 1 | 6 | `4 + 1 + 1` (3 عملات) | `3 + 3` (عملتين) |

إنك تاخد الـ 20 (أو الـ 4) شكله الأحسن دلوقتي، بس بيسيب باقي مفيش غير الـ 1 يدفعه. والـ greedy عمره ما بيرجع يجرب العملة الأصغر بدلها. عشان تلاقي أقل عدد بجد مع أي مجموعة عملات، محتاج طريقة بتقارن كذا اختيار، زي الـ dynamic programming.

> [!question]- لاقيها: مع عملات 1 و5 و6، إيه أصغر مبلغ الـ greedy بيفشل فيه؟
> لحد 9 الـ greedy بيطلع optimal (مثلًا 8 = 6+1+1 و9 = 6+1+1+1 بيستخدموا أقل عدد عملات ممكن أصلًا). عند **10**، الـ greedy بيدي 6+1+1+1+1 (خمس عملات)، لكن 5+5 بتستخدم اتنين بس.

---

## 3. مسائل الـ optimization

المسألتين اللي فوق **مسائل optimization**: فيه **حلول feasible** كتير (إجابات ماشية على قواعد المسألة)، وكل حل ليه قيمة، وإنت عايز أحسن واحد، مش أي واحد وخلاص.

- في **مسألة maximization** بتدور على الحل اللي قيمته أكبر حاجة (أكبر رقم، أغلى knapsack).
- في **مسألة minimization** بتدور على أصغر قيمة (أقل عدد عملات، أبدر وقت تخلص فيه).

الـ greedy algorithm بيشتغل على **مراحل** (phases). في كل مرحلة بتاخد أحسن حاجة تقدر تاخدها دلوقتي، من غير ما تهتم بالنتايج اللي بعدين، وبتتمنى إن اختيار الـ local optimum في كل خطوة يوصلك في الآخر للـ global optimum. ساعات بيحصل، وكتير مبيحصلش.

---

## 4. مسألة الـ knapsack

> حرامي معاه knapsack بتشيل `W` كيلو على الأكتر. كل item ليه وزن وقيمة. يحط أنهي items عشان مجموع القيمة يبقى أكبر حاجة ممكنة؟

- **الـ Objective function** (اللي بتعملها maximize): مجموع القيمة اللي في الـ knapsack.
- **الـ Constraint** (اللي بيخلي الحل feasible): مجموع وزن الـ items اللي اخترتها ميعديش الـ capacity، اللي هي `W`.

الـ slides بتبدأ بصورة knapsack بتشيل 15 كيلو وخمس صناديق:

| الصندوق | الوزن (kg) | القيمة ($) | القيمة لكل kg |
|---|---|---|---|
| أصفر | 4 | 10 | 2.5 |
| رمادي | 1 | 2 | 2 |
| أزرق | 2 | 2 | 1 |
| برتقاني | 1 | 1 | 1 |
| أخضر | 12 | 4 | 0.33 |

الـ slide سايبة الإجابة مفتوحة (حليناها هنا). لو كل صندوق يا يدخل كله يا ميدخلش خالص، أحسن حاجة تقدر تعملها إنك تاخد كل الصناديق ما عدا الأخضر: 8 كيلو بـ **$15**. لو أخدت الصندوق الأخضر هيفضل 3 كيلو بس، ودول يشيلوا $4 زيادة على الأكتر (الرمادي + الأزرق)، يعني $8 في أحسن الأحوال. ولو مسموحلك تقطّع الصناديق، تقدر كمان تضيف 7 كيلو من الصندوق الأخضر (`7/12 × $4 ≈ $2.33`)، فيبقى المجموع حوالي **$17.33**.

فيه نسختين:

| | الـ Fractional knapsack | الـ 0-1 knapsack |
|---|---|---|
| تقدر تاخد إيه | أي جزء من أي item (تراب دهب) | الـ item كله أو ولا حاجة (سبيكة دهب) |
| الـ Greedy بالقيمة لكل kg | **optimal دايمًا** | مش optimal دايمًا |

### الـ Brute force

في نسخة الـ 0-1 تقدر تجرب كل subset من الـ items. الترتيب مش فارق (subset، مش permutation)، وكل item من الـ `n` يا جوه يا برا، فيبقى عندك `2ⁿ` من الـ subsets، والـ running time على الأقل `Ω(2ⁿ)`. ولكل subset:

1. اتأكد إنها feasible (مجموع الوزن ≤ الـ capacity).
2. اجمع قيمها.
3. احتفظ بأكبر قيمة.

```python
from itertools import product

def knapsack_brute_force(items, capacity):
    # items: list of (name, weight, value)
    best = 0
    # product([0, 1], repeat=n) yields every tuple of n zeros and ones;
    # a 1 in position i means item i is taken, so this visits all 2^n subsets
    for choice in product([0, 1], repeat=len(items)):
        weight = sum(w for (_, w, _), x in zip(items, choice) if x)
        value = sum(v for (_, _, v), x in zip(items, choice) if x)
        if weight <= capacity:                           # 1. feasible?
            best = max(best, value)                      # 2-3. keep the best
    return best
```

مع 30 item ده بالفعل أكتر من مليار subset، وعشان كده قاعدة greedy سريعة بتبقى مغرية.

### مثال الـ slides

الـ capacity بـ 50 كيلو:

| الـ Item | الوزن (kg) | القيمة ($) | القيمة لكل kg |
|---|---|---|---|
| دهب | 10 | 60 | 6 |
| فضة | 20 | 100 | 5 |
| برونز | 30 | 120 | 4 |

القاعدة الـ greedy إنك تاخد الـ items بترتيب **القيمة لكل kg**، الأعلى الأول.

- **الـ Fractional:** خد الدهب كله (10 كيلو، $60)، والفضة كلها (20 كيلو، $100)، والـ 20 كيلو اللي لسه تدخل من البرونز (`20 × $4 = $80`). المجموع **$240**، وده أحسن حاجة ممكنة.
- **الـ 0-1 بنفس القاعدة الـ greedy:** خد الدهب والفضة (30 كيلو، $160). البرونز (30 كيلو) مش هيدخل في الـ 20 كيلو الفاضلين، فتقف عند **$160**.
- **الـ Optimal في الـ 0-1:** الفضة + البرونز، 50 كيلو بالظبط، بـ **$220**.

بالـ Python (الكود بتاعنا)، وبنستخدم `knapsack_brute_force` اللي فوق عشان نتأكد من الـ optimum في الـ 0-1:

```python
def fractional_knapsack(items, capacity):
    # items: list of (name, weight, value)
    total = 0
    for name, w, v in sorted(items, key=lambda it: it[2] / it[1], reverse=True):
        if capacity == 0:
            break
        take = min(w, capacity)     # the whole item, or the part that fits
        total += v * take / w
        capacity -= take
    return total

items = [("gold", 10, 60), ("silver", 20, 100), ("bronze", 30, 120)]
print(fractional_knapsack(items, 50))     # 240.0
print(knapsack_brute_force(items, 50))    # 220
```

الـ sorting هو اللي بياخد أغلب الوقت، فالـ fractional greedy بياخد `O(n log n)` لـ `n` من الـ items.

الـ greedy بالنسبة (ratio) بيفشل في الـ 0-1 عشان ملا 30 كيلو بالدهب والفضة وساب 20 كيلو مفيش item فاضل يدخل فيهم. هو مش شايف إنه لو كان ساب الدهب كان هيبقى فيه مكان للبرونز، وعمره ما بيعمل backtrack.

فيه قاعدة greedy تانية، "خد الـ item اللي **قيمته أعلى** الأول"، وبتفشل هي كمان. ضيف item اسمه X، وزنه 50 كيلو وقيمته $121. الـ greedy بالقيمة بياخد X الأول (أغلى item لوحده)، فالـ knapsack تتملي، والمجموع يبقى $121، في حين إن الفضة + البرونز لسه بيدوا $220. (الـ slides كاتبة "Optimal" على الـ knapsack اللي بـ $121، بس دي نتيجة الـ greedy بالقيمة، والـ optimum هو $220.)

> [!warning] قواعد الترتيب دي بتفشل في الـ 0-1 knapsack
> القيمة لكل kg، والقيمة الأعلى، والأخف الأول، كل قاعدة فيهم ليها counterexample (الأخف الأول برضه بياخد الدهب والفضة هنا، بـ $160). الـ greedy مفيهوش look-ahead ولا backtracking، والـ slides بتضيف إن مفيش greedy algorithm معروف بيحل الـ 0-1 knapsack صح دايمًا. الـ greedy بالقيمة لكل kg مضمون يطلع optimal في النسخة الـ fractional **بس**، عشان المكان الفاضل دايمًا تقدر تملاه بجزء من الـ item اللي بعده.

---

## 5. ليه الـ greedy مغري، وليه خطير

الـ slides بتلخص تصميم الـ greedy كده: خد قرارات greedy واحد ورا التاني، واتمنى إن كل حاجة تظبط في الآخر.

| المميزات | العيوب |
|---|---|
| سهل تطلع بكذا greedy algorithm لنفس المسألة | أغلب الـ greedy algorithms **مش صح**، حتى لما إحساسك يقولك إنهم صح |
| الـ running time سهل تحلله (غالبًا sort ولفة واحدة) | صعب تثبت إنهم صح، عكس الـ induction proofs المباشرة بتاعة algorithms تانية |

فلما تصمم greedy algorithm، قدامك شغلانتين: تثبت ليه الاختيار الـ greedy دايمًا آمن، أو تدور على input صغير بيغلط فيه. نظام العملات {1, 3, 4} والـ item اللي اسمه X فوق هما بالظبط counterexamples من النوع ده.

---

## 6. توزيع الـ jobs على الـ processors

> عندك تسع jobs وقت تشغيلها 3 و5 و6 و10 و11 و14 و15 و18 و20 دقيقة، وتلات processors. وزّع كل job على processor بحيث **كل الـ jobs تخلص بدري على قد ما تقدر**.

الوقت لحد ما كله يخلص هو الـ load بتاع أكتر processor مشغول، فدي مسألة minimization.

القاعدة الـ greedy في الـ slides: **شغّل الـ jobs الأطول الأول، كل واحد على أول processor يفضى**.

بالـ Python (الكود بتاعنا):

```python
def longest_first(jobs, p):
    loads = [0] * p                          # total minutes on each processor
    plan = [[] for _ in range(p)]
    for job in sorted(jobs, reverse=True):   # longest job first
        k = loads.index(min(loads))          # the first processor to become free
        loads[k] += job
        plan[k].append(job)
    return max(loads), plan

print(longest_first([3, 5, 6, 10, 11, 14, 15, 18, 20], 3))
# (35, [[20, 10, 3], [18, 11, 6], [15, 14, 5]])
```

| الـ Job | الـ loads قبله (P1، P2، P3) | راح لـ | الـ loads بعده |
|---|---|---|---|
| 20 | 0، 0، 0 | P1 | 20، 0، 0 |
| 18 | 20، 0، 0 | P2 | 20، 18، 0 |
| 15 | 20، 18، 0 | P3 | 20، 18، 15 |
| 14 | 20، 18، 15 | P3 | 20، 18، 29 |
| 11 | 20، 18، 29 | P2 | 20، 29، 29 |
| 10 | 20، 29، 29 | P1 | 30، 29، 29 |
| 6 | 30، 29، 29 | P2 (متعادل مع P3) | 30، 35، 29 |
| 5 | 30، 35، 29 | P3 | 30، 35، 34 |
| 3 | 30، 35، 34 | P1 | 33، 35، 34 |

كل الـ jobs بتخلص بعد **35 دقيقة** (P2 بيشغّل 18 + 11 + 6). ده مش وحش، بس فيه schedule أحسن:

| الـ Processor | الـ Jobs | الـ Load |
|---|---|---|
| P1 | 20، 14 | 34 |
| P2 | 18، 11، 5 | 34 |
| P3 | 15، 10، 6، 3 | 34 |

**ليه 34 optimal:** مجموع الـ jobs هو 102 دقيقة شغل، والتلات processors يقدروا يعملوا 3 دقايق شغل على الأكتر في الدقيقة، فمفيش schedule يقدر يخلص قبل `102 / 3 = 34` دقيقة. والـ schedule ده وصل للحد ده. **ليه فيه schedules تانية optimal:** تقدر تبدّل أنهي processor ياخد أنهي مجموعة، أو تعيد تقسيم الـ jobs (مثلًا 20 + 11 + 3، و18 + 10 + 6، و15 + 14 + 5 برضه بيدوا 34 على كل processor).

من طرق إنك تلاقي أحسن schedule الـ brute force: جرب كل طرق توزيع الـ jobs على الـ processors، يعني `3⁹ = 19683` هنا، و`pⁿ` بشكل عام لما يبقى عندك `n` من الـ jobs و`p` من الـ processors، وده بياخد وقت exponential. هنا مش محتاجه، عشان الـ lower bound أصلًا بيثبت إن الـ schedule اللي بـ 34 دقيقة optimal. الـ longest-first greedy بياخد `O(n log n)` للـ sort و`O(n·p)` عشان يختار الـ processors، وبيدي إجابة كويسة، بس مش optimal دايمًا.

---

## 7. الـ Activity selection

> **الـ Input:** مجموعة `S` فيها `n` من الـ activities هما `a₁, a₂, ..., aₙ`، والـ activity رقم `i` بتبدأ عند الوقت `sᵢ` وبتخلص عند `fᵢ`.
> **الـ Output:** أكبر subset ممكنة من الـ activities الـ **compatible**. اتنين activities بيبقوا compatible لو الفترات بتاعتهم مش متداخلة.

تخيل قاعة محاضرات واحدة وطلبات كتير لحجزها: عايز تقبل أكبر عدد ممكن. كل activity فيها `sᵢ < fᵢ` (بتاخد وقت)، والـ activity ممكن تبدأ بالظبط في اللحظة اللي بتخلص فيها الـ activity اللي قبلها.

رسمة الـ slides بترسم تلات صفوف من الفترات على خط زمني، فيهم فترتين، وفترتين، وتلات فترات. الفترات اللي في كل صف مش متداخلة، فكل صف مجموعة compatible، والسؤال هو مجموعة زي دي ممكن توصل لحجم قد إيه.

الـ slides بتعرض المسألة بس. القاعدة الـ greedy المشهورة (ضفناها هنا) هي: **رتّب حسب وقت الانتهاء، وخد كل activity بتبدأ عند أو بعد انتهاء آخر واحدة أخدتها.** إنك تخلص بدري على قد ما تقدر بيسيب أكبر مساحة لكل اللي بعده.

بالـ Python (الكود بتاعنا):

```python
def select_activities(activities):
    # activities: list of (name, start, finish)
    chosen = []
    last_finish = float("-inf")
    for name, s, f in sorted(activities, key=lambda a: a[2]):   # earliest finish first
        if s >= last_finish:          # compatible with everything chosen so far
            chosen.append(name)
            last_finish = f
    return chosen

acts = [("A", 1, 3), ("B", 2, 5), ("C", 4, 7), ("D", 1, 8),
        ("E", 5, 9), ("F", 8, 10), ("G", 9, 11)]
print(select_activities(acts))   # ['A', 'C', 'F']
```

| الـ Activity (مترتبة حسب الانتهاء) | البداية، الانتهاء | بتبدأ بعد آخر انتهاء؟ | آخر انتهاء بعدها |
|---|---|---|---|
| A | 1، 3 | آه (لسه مخترناش حاجة) | 3 |
| B | 2، 5 | لأ (2 < 3) | 3 |
| C | 4، 7 | آه (4 ≥ 3) | 7 |
| D | 1، 8 | لأ (1 < 7) | 7 |
| E | 5، 9 | لأ (5 < 7) | 7 |
| F | 8، 10 | آه (8 ≥ 7) | 10 |
| G | 9، 11 | لأ (9 < 10) | 10 |

تلات activities، هما A وC وF، ومفيش مجموعة compatible فيها أربعة. الترتيب بياخد `O(n log n)` واللفة عليها `O(n)`.

> [!warning] قواعد greedy تانية "واضحة" ممكن تفشل
> قاعدة الـ **Earliest start first** بتفشل مع activity واحدة طويلة (0، 10) جواها تلاتة قصيرين، (1، 2) و(3، 4) و(5، 6): بتاخد الطويلة وتطلع بـ activity واحدة بدل 3. وقاعدة الـ **Shortest first** بتفشل مع (0، 5) و(4، 6) و(5، 10): الأقصر، (4، 6)، متداخلة مع الاتنين التانيين، فبتطلع بواحدة بدل اتنين. من التلات قواعد دول، الـ earliest finish بس هي اللي optimal دايمًا. (والصورة المعكوسة بتاعتها، إنك تاخد الـ latest start first وإنت ماشي من الآخر، بتشتغل برضه.)

---

## 8. الـ Data compression

الـ **Data compression** بيقلل الـ storage أو الـ bandwidth اللي محتاجهم للمعلومات الديجيتال، بإنه يعمل encoding للـ data بعدد bits أقل من الـ representation الأصلي: الـ data الأصلية بتدخل compression algorithm، ويطلع منه file أصغر معموله encoding. الـ files الأصغر بتاخد مساحة أقل على الـ disk وبتتنقل أسرع على الـ network.

فيه نوعين:

| | الـ Lossless | الـ Lossy |
|---|---|---|
| ضياع الـ data | مفيش: بيشيل التكرار الزيادة (redundancy) سواء إحصائي أو في طريقة التمثيل | فيه معلومات بتتشال للأبد (الحاجات اللي الناس بالعافية تاخد بالها منها) |
| الاسترجاع | بالظبط | تقريبي |
| الجودة | الجودة الأصلية بتفضل زي ما هي | ممكن تقل |
| حجم الـ file | غالبًا أكبر | غالبًا أصغر |
| أمثلة | PNG (صور)، وFLAC (صوت)، وZIP (files)، وGIF (بيستخدم LZW، وده lossless) | JPEG (صور)، وMP3 وAAC (صوت)، وMPEG / H.264 (فيديو) |
| اختاره لما | تكون محتاج الـ data بالظبط: data طبية أو علمية، مستندات، source code، أرشيف | الحجم الأصغر يهمك أكتر وشوية خسارة في الجودة مش مشكلة: صور الويب، الـ streaming |

للتوضيح (النسب الحقيقية بتعتمد على الـ file والإعدادات)، file حجمه 10 MB ممكن يتضغط لـ 7 MB بشكل lossless ويرجع بالظبط الـ 10 MB الأصليين، أو لـ 1 MB بشكل lossy ويرجع شبهه بس مش هو هو.

الـ **Huffman encoding** طريقة **lossless** مشهورة: بتدي كل character الـ code بتاعه بالـ binary، وطوله متغير، و**الـ characters الأكتر تكرارًا بتاخد codes أقصر**، عشان تقلل متوسط طول الـ output بعد الـ encoding.

---

## 9. الـ Fixed-length والـ variable-length codes

الـ slides بتعرض الـ character codes القياسية على إنها **fixed-length codes**، يعني كل character بياخد نفس عدد الـ bits:

- **الـ ASCII**: الـ slides بتقول 8 bits لكل character و256 character. لو هندقق، الـ ASCII هو code بـ 7 bits فيه 128 character، بس كل character عادةً بيتخزن في byte واحد بـ 8 bits، فبنعتبر **byte واحد لكل character من الـ ASCII** هو الأساس اللي هنقيس عليه تحت.
- الـ **Unicode**، في النسخة اللي في الـ slides، بيستخدم 16 bit لكل character، ويقدر يعمل encoding لـ 65,536 character، وفيه كل characters الـ ASCII.

(ده بيوصف الـ Unicode الأولاني اللي كان 16-bit. النهارده الـ Unicode فيه 1,114,112 code point، والـ encodings المعتادة بتاعته variable-length: الـ UTF-8 بيستخدم من 1 لـ 4 bytes لكل code point، والـ UTF-16 بيستخدم unit أو اتنين، كل واحدة 16-bit. ونقطة الـ slides عن المساحة اللي بتضيع لسه صح مع encoding ثابت بـ 16-bit.)

لو الرسالة بتستخدم symbols قليلة بس، هتحتاج bits أقل بكتير. مع خمس symbols هما A وB وC وD وE، الـ 2 bits بيدوا 4 patterns بس (`2² = 4`)، ودول مش كفاية، فالـ fixed-length code محتاج **3 bits** لكل symbol (`2³ = 8 ≥ 5`). بشكل عام، `k` من الـ symbols محتاجين أصغر `b` بحيث `2ᵇ ≥ k`، وبتتكتب `⌈log₂ k⌉` (الـ logarithm للأساس 2 متقرب لفوق): 4 symbols محتاجين 2 bits، ومن 5 لـ 8 symbols محتاجين 3، ومن 9 لـ 16 محتاجين 4. والرسالة `DEAACAAAAABA`، اللي فيها 12 symbol، بتاخد ساعتها `12 × 3 = 36` من الـ bits.

الـ fixed-length codes ليها عيبين:

- **مساحة بتضيع.** encoding بـ 16-bit زي الـ UTF-16 بياخد ضعف مساحة byte واحد لكل character، على text عادي مش بيستخدم غير characters من الـ ASCII.
- **كل character بيكلف نفس التمن**، مع إن فيه characters أشهر بكتير: في الإنجليزي، `a` و`e` بيظهروا أكتر بكتير من `q` و`z`.

الحل هو **variable-length code**: لما تبقى عارف كل character بيظهر كام مرة، ادي المتكررين codes قصيرة، والنادرين codes طويلة. مع data عن الـ frequency وفروق كبيرة بين الـ frequencies، الـ slides بتقول إن التوفير بيبقى من 20% لـ 90%، والأرقام دي للتوضيح بس، والتوفير الحقيقي بيعتمد على الـ data.

المثال اللي الـ slides ماشية بيه هو الرسالة `AAAAABBBBCCCDDE`، اللي فيها 15 character:

| الـ Character | A | B | C | D | E |
|---|---|---|---|---|---|
| الـ Frequency | 5 | 4 | 3 | 2 | 1 |
| الـ Fixed-length code | `000` | `001` | `010` | `011` | `100` |
| الـ Variable-length code | `10` | `11` | `00` | `010` | `011` |

لو بـ byte واحد لكل character من الـ ASCII، الرسالة بتاخد `15 × 8 = 120` من الـ bits. والـ fixed code بـ 3 bits بياخد 45. والـ variable-length code بيدي A وB، الأشهر، 2 bits بس.

> [!question]- احسبها: الرسالة `AAAAABBBBCCCDDE` بتاخد كام bit بالـ variable-length code اللي فوق؟
> المجموع `5×2 + 4×2 + 3×2 + 2×3 + 1×3 = 10 + 8 + 6 + 6 + 3 = 33`، قصاد 45 bit للـ fixed code بـ 3 bits، و120 للـ ASCII.

الـ variable-length codes فيها مشكلة واحدة: الـ decoder لازم يعرف كل code بيخلص فين. فلازم تتصمم بحيث الـ decoding يفضل من غير لبس، وده موضوع القسم الجاي.

---

## 10. الـ Prefix codes

الـ **prefix** بتاع string هو جزء من أوله. في الـ codes، code بيبقى prefix لـ code تاني لو التاني بيبدأ بيه: في الـ codes دي `0` و`01`، الـ `0` هو prefix لـ `01`.

الـ **prefix code** (واسمه كمان **prefix-free**) هو code **مفيش فيه codeword هو prefix لـ codeword تاني**. ساعتها تقدر تعمل decoding من الشمال لليمين من غير فواصل أو مسافات: أول ما الـ bits اللي قريتها تطابق codeword، يبقى الـ codeword ده خلص، عشان مفيش codeword أطول بيبدأ بنفس الطريقة.

**مثال 1 (prefix-free):** A = `0`، وB = `10`، وC = `11`. الـ `0` مش بداية `10` ولا `11`، و`10` مش بداية `11`. والـ bits دي `01011` بتتقسم بطريقة واحدة بس، `0 | 10 | 11`، اللي هي `ABC`.

**مثال 2 (مش prefix-free):** A = `0`، وB = `10`، وC = `100`. هنا `10` هو prefix لـ `100`. (الـ slides بتقول إن "0 هو prefix لـ 10"، بس `10` بيبدأ بـ 1، والتعارض بين B وC.) بعد ما تقرا `10` مش هتعرف ده B ولا بداية C. مثلًا، `1000` ممكن تبقى `10 0 0` (يعني BAA) أو `100 0` (يعني CA).

> [!note] ليه الـ tree دايمًا بتدي prefix code
> حط الـ symbols على **الـ leaves** بتاعة binary tree، وسمّي كل edge على الشمال 0 وكل edge على اليمين 1، وخلي الـ code بتاع كل symbol هو الـ path من الـ root لحد الـ leaf بتاعته. الـ codeword مش ممكن يبقى prefix لـ codeword تاني غير لو الـ node بتاعه واقع على الـ path بتاع التاني، وده هيخليه internal node. وبما إن كل symbol قاعد على leaf، والـ internal nodes مش بتمثل أي symbol، يبقى مفيش codeword هو prefix لتاني. الـ codes بتاعة Huffman جاية من tree زي دي، فهي prefix-free من الأساس.

---

## 11. الـ algorithm بتاع Huffman

David A. Huffman نشر الطريقة دي سنة 1952 ("A Method for the Construction of Minimum Redundancy Codes"). الفكرة: codes قصيرة للـ symbols المتكررة، بتتبني كـ binary tree بطريقة greedy، وبيتعملها decoding من غير لبس.

1. عد الـ frequency بتاعة كل symbol.
2. اعمل leaf node لكل symbol.
3. اختار الاتنين nodes اللي الـ frequencies بتاعتهم أصغر حاجة.
4. اربطهم تحت parent جديد، والـ frequency بتاعته مجموع الـ frequencies بتوعهم.
5. كرر خطوة 3 و4 لحد ما يفضل node واحد بس، وهو الـ root.
6. سمّي الـ edges اللي على الشمال 0 واللي على اليمين 1، واقرا الـ code بتاع كل symbol من الـ path اللي من الـ root للـ leaf.

الـ tree النهائية اسمها **الـ Huffman tree**. الاختيار الـ greedy في خطوة 3: أندر اتنين nodes بيتدمجوا الأول، فالـ symbols النادرة غالبًا بتنزل لتحت في الـ tree وبتاخد codes طويلة.

### مثال محلول: `AAAAABBBBCCCDDE`

الـ Frequencies هي: A = 5، وB = 4، وC = 3، وD = 2، وE = 1 (15 character).

| الخطوة | أصغر اتنين nodes | الـ parent الجديد | الـ nodes الفاضلة |
|---|---|---|---|
| 1 | E (1)، D (2) | (D,E) = 3 | A 5، B 4، C 3، (D,E) 3 |
| 2 | C (3)، (D,E) (3) | (C,D,E) = 6 | B 4، A 5، (C,D,E) 6 |
| 3 | B (4)، A (5) | (A,B) = 9 | (C,D,E) 6، (A,B) 9 |
| 4 | (C,D,E) (6)، (A,B) (9) | الـ root = 15 | الـ root بس |

الـ frequency بتاعة الـ root هي 15، طول الرسالة، وده لازم يحصل: كل merge بيجمع الـ frequencies اللي تحته. والـ tree الكاملة، زي ما الـ slides راسماها:

```mermaid
flowchart TB
    R(("15")) -->|0| N6(("6"))
    R -->|1| N9(("9"))
    N6 -->|0| C["C: 3"]
    N6 -->|1| N3(("3"))
    N3 -->|0| D["D: 2"]
    N3 -->|1| E["E: 1"]
    N9 -->|0| A["A: 5"]
    N9 -->|1| B["B: 4"]
```

لو قريت الـ paths من الـ root:

| الـ Character | الـ Frequency | الـ Code | طول الـ code | الـ bits المستخدمة |
|---|---|---|---|---|
| A | 5 | `10` | 2 | 5 × 2 = 10 |
| B | 4 | `11` | 2 | 4 × 2 = 8 |
| C | 3 | `00` | 2 | 3 × 2 = 6 |
| D | 2 | `010` | 3 | 2 × 3 = 6 |
| E | 1 | `011` | 3 | 1 × 3 = 3 |
| **المجموع** | 15 | | | **33** |

الـ symbols المتكررة A وB وC بتاخد codes بـ 2 bits، والنادرين D وE بياخدوا codes بـ 3 bits. ولو بدّلت كل character بالـ code بتاعه هيطلع الـ stream ده، اللي فيه 33 bit

```text
10 10 10 10 10 11 11 11 11 00 00 00 010 010 011
= 101010101011111111000000010010011
```

(الـ slides بتطبع الـ stream ده وناقص منه اتنين bits من بتوع B، يعني 31 bit في المجموع، والـ stream الصح فيه 33.)

**الـ Compression:** لو بـ byte واحد لكل character، الأصل بياخد `15 × 8 = 120` من الـ bits، ونسخة الـ Huffman بتاخد 33 bit، فالتوفير `120 − 33 = 87` من الـ bits. نسبة الـ compression هي `120 / 33 ≈ 3.64 : 1`، يعني الحجم قل بنسبة `87 / 120 = 72.5%`. والحسبة دي مش بتحسب المساحة اللي محتاجها عشان تخزن الـ tree أو جدول الـ codes، اللي الـ decoder محتاجه هو كمان.

> [!note] أنهي child يروح الشمال؟
> أي اختيار ثابت بيدي optimal code. رسومات الـ slides مش متفقة مع بعض: رسمة الخطوة 1 بتحط D (2) على شمال E (1)، ورسمة الخطوة 3 بتحط B على شمال A، والـ tree الكاملة بتحط A على شمال B. الـ note دي ماشية على الـ tree الكاملة، اللي بتطابق جدول الـ codes اللي في الـ slides والـ stream اللي فوق. نسخة الـ priority queue اللي في القسم الجاي، ونموذج الإجابة بتاع الـ practice sheet، دايمًا بيخلوا **أول node بيطلع (الأصغر) هو الـ left child**، وبالقاعدة دي E = `010`، وD = `011`، وB = `10`، وA = `11`. كل code بيحافظ على طوله، فالمجموع برضه 33 bit. في الامتحان، امشي على قاعدة واحدة من الأول للآخر وقول هي إيه.

---

## 12. بناء الـ tree بـ priority queue

التطبيق العملي بيحط الـ nodes في **priority queue**، وهي queue الـ item اللي الـ priority بتاعته أعلى بيطلع منها الأول، مهما كان ترتيب دخول الـ items. هنا كل ما الـ frequency تبقى **أقل**، الـ priority تبقى **أعلى**، فأصغر اتنين nodes دايمًا بيبقوا في الـ front. الـ algorithm كامل، بالـ pseudocode:

```text
HUFFMAN(text)
    if text is empty: return (no tree, no bits)
    count how often each character occurs in text
    Q = priority queue holding one leaf node per distinct character
    while Q holds two or more nodes
        left   = DEQUEUE(Q)              // the next two dequeues return
        right  = DEQUEUE(Q)              // the two smallest nodes
        parent = new node with children left and right
        parent.freq = left.freq + right.freq
        ENQUEUE(Q, parent)
    root = DEQUEUE(Q)                    // the single node left
    if root is a leaf: its character gets the code "0"
    else traverse the tree from root: left edge = 0, right edge = 1,
        a codeword is complete when a leaf is reached
    scan text again and write each character's codeword
```

**ليه priority queue؟** لو حطيت الـ nodes في list عادية وعدّيت عليها عشان تلاقي أصغر اتنين كل مرة، كل merge هيكلف `O(n)`، والـ merges اللي عددها `n − 1` هتكلف `O(n²)`. الـ **min-heap** هو data structure بترجّعلك أصغر item عندها وبتقبل item جديد، وكل عملية فيهم بتاخد وقت `O(log n)`، فكل الـ merges مع بعض بتكلف `O(n log n)`. الـ module الـ standard في Python اللي اسمه `heapq` بيرتب list عادية على إنها min-heap: الـ `heappush` بيضيف item، والـ `heappop` بيشيل الأصغر. الـ items اللي تحت عبارة عن tuples، والـ Python بيقارن الـ tuples من الشمال لليمين: بالـ frequency الأول، وبالـ entry التاني بس لما الـ frequencies تتعادل.

الـ slides بتعرّف الـ node بالـ Java (`myChar`، و`myFrequency`، و`myLeft`، و`myRight`). بالـ Python (الكود بتاعنا)، و`heapq` شغال كـ priority queue:

```python
import heapq
from collections import Counter

class Node:
    def __init__(self, freq, char=None, left=None, right=None):
        self.freq = freq      # frequency of this subtree
        self.char = char      # the character (leaves only)
        self.left = left      # left subtree (edge 0)
        self.right = right    # right subtree (edge 1)

def build_huffman_tree(freq):
    if not freq:
        return None           # empty text: no tree and no bits
    heap = []
    order = 0                 # breaks ties: older nodes come out first
    for ch, f in sorted(freq.items(), key=lambda p: p[1]):
        heapq.heappush(heap, (f, order, Node(f, ch)))
        order += 1
    while len(heap) > 1:
        f1, _, left = heapq.heappop(heap)    # smallest: left subtree
        f2, _, right = heapq.heappop(heap)   # next smallest: right subtree
        heapq.heappush(heap, (f1 + f2, order, Node(f1 + f2, left=left, right=right)))
        order += 1
    return heap[0][2]                        # the root

def make_codes(node, path="", codes=None):
    if codes is None:
        codes = {}
    if node is None:                         # empty text
        return codes
    if node.char is not None:                # a leaf: the codeword is complete
        codes[node.char] = path or "0"       # a one-symbol text still needs 1 bit
    else:
        make_codes(node.left, path + "0", codes)    # left is 0
        make_codes(node.right, path + "1", codes)   # right is 1
    return codes

def encode(text, codes):
    return "".join(codes[ch] for ch in text)

text = "Eerie eyes seen near lake."
root = build_huffman_tree(Counter(text))
codes = make_codes(root)
bits = encode(text, codes)
print(len(bits))   # 84
```

الرقم `order` بيعمل حاجتين: الـ Python عمره ما هيحتاج يقارن اتنين objects من نوع `Node` لما الـ frequencies تتعادل، ومن بين الـ frequencies المتساوية، الـ node اللي دخل الـ queue الأول بيطلع الأول، وده نفس اللي رسومات الـ slides بتعمله لما يحصل تعادل.

### مثال محلول: "Eerie eyes seen near lake."

الـ text فيه 26 character (بالمسافات والنقطة):

| الـ Char | E | e | r | i | مسافة | y | s | n | a | l | k | . |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| الـ Frequency | 1 | 8 | 2 | 1 | 4 | 1 | 2 | 2 | 2 | 1 | 1 | 1 |

الـ queue بتبدأ (من الـ front) كده: `E1 i1 y1 l1 k1 .1 r2 s2 n2 a2 sp4 e8`. تحت، `[x y]n` معناها subtree الـ frequency بتاعتها `n`، والـ node الجديد بيقف ورا أي node ليه نفس الـ frequency.

| الخطوة | اللي طلع (الشمال، اليمين) | الـ node الجديد | الـ queue بعدها (من الـ front) |
|---|---|---|---|
| 1 | E1، i1 | `[E i]2` | `y1 l1 k1 .1 r2 s2 n2 a2 [E i]2 sp4 e8` |
| 2 | y1، l1 | `[y l]2` | `k1 .1 r2 s2 n2 a2 [E i]2 [y l]2 sp4 e8` |
| 3 | k1، .1 | `[k .]2` | `r2 s2 n2 a2 [E i]2 [y l]2 [k .]2 sp4 e8` |
| 4 | r2، s2 | `[r s]4` | `n2 a2 [E i]2 [y l]2 [k .]2 sp4 [r s]4 e8` |
| 5 | n2، a2 | `[n a]4` | `[E i]2 [y l]2 [k .]2 sp4 [r s]4 [n a]4 e8` |
| 6 | `[E i]2`، `[y l]2` | `[Eiyl]4` | `[k .]2 sp4 [r s]4 [n a]4 [Eiyl]4 e8` |
| 7 | `[k .]2`، sp4 | `[k . sp]6` | `[r s]4 [n a]4 [Eiyl]4 [k . sp]6 e8` |
| 8 | `[r s]4`، `[n a]4` | `[rsna]8` | `[Eiyl]4 [k . sp]6 e8 [rsna]8` |
| 9 | `[Eiyl]4`، `[k . sp]6` | 10 | `e8 [rsna]8 10` |
| 10 | e8، `[rsna]8` | 16 | `10, 16` |
| 11 | 10، 16 | الـ root = 26 | الـ root بس (26) |

اتناشر symbol محتاجين 11 merge (كل merge بيحوّل اتنين nodes لواحد). والـ frequency بتاعة الـ root، 26، بتساوي عدد الـ characters في الـ text. خد بالك من اللي بيحصل للـ characters النادرة: الستة اللي ظهروا مرة واحدة اتدمجوا الأول، فبينزلوا لقاع الـ tree وبياخدوا أطول codes.

```mermaid
flowchart TB
    R(("26")) -->|0| T10(("10"))
    R -->|1| T16(("16"))
    T10 -->|0| T4a(("4"))
    T10 -->|1| T6(("6"))
    T4a -->|0| T2a(("2"))
    T4a -->|1| T2b(("2"))
    T2a -->|0| UE["E: 1"]
    T2a -->|1| I["i: 1"]
    T2b -->|0| Y["y: 1"]
    T2b -->|1| L["l: 1"]
    T6 -->|0| T2c(("2"))
    T6 -->|1| SP["space: 4"]
    T2c -->|0| K["k: 1"]
    T2c -->|1| DOT["period: 1"]
    T16 -->|0| LE["e: 8"]
    T16 -->|1| T8(("8"))
    T8 -->|0| T4b(("4"))
    T8 -->|1| T4c(("4"))
    T4b -->|0| Rr["r: 2"]
    T4b -->|1| S["s: 2"]
    T4c -->|0| N["n: 2"]
    T4c -->|1| A["a: 2"]
```

لما تمشي في الـ tree (الشمال 0، واليمين 1، والـ codeword مش بيكمل غير عند leaf) هيطلعلك:

| الـ Char | E | i | y | l | k | . | مسافة | e | r | s | n | a |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| الـ Code | `0000` | `0001` | `0010` | `0011` | `0100` | `0101` | `011` | `10` | `1100` | `1101` | `1110` | `1111` |

أكتر character متكرر، `e`، بياخد أقصر code (2 bits). ولو عدّيت على الـ text تاني وبدّلت كل character بالـ code بتاعه هيطلع:

| الجزء من الـ text | الـ Codes | الـ Bits |
|---|---|---|
| `Eerie` | `0000 10 1100 0001 10` | 16 |
| مسافة | `011` | 3 |
| `eyes` | `10 0010 10 1101` | 12 |
| مسافة | `011` | 3 |
| `seen` | `1101 10 10 1110` | 12 |
| مسافة | `011` | 3 |
| `near` | `1110 10 1111 1100` | 14 |
| مسافة | `011` | 3 |
| `lake.` | `0011 1111 0100 10 0101` | 18 |
| **المجموع** | | **84** |

يعني **84 bit**: الـ `e` بيساهم بـ `8 × 2 = 16`، والمسافة بـ `4 × 3 = 12`، والعشر characters التانيين بـ 56 bit (4 bits لكل مرة بيظهروا فيها، و14 مرة في المجموع). الـ ASCII محتاج `8 × 26 = 208` من الـ bits. (الـ slides بتقول 73 bit، وبتطبع stream فيه 73 bit وناقص منه جزء من الـ text، ولو عديت كل character هيطلع 84.)

**ليه مفيش فاصل بين الـ codes؟** عشان الـ code ده prefix-free (القسم 10)، فالـ decoder دايمًا عارف كل code بيخلص فين.

**الـ Running time:** مع `n ≥ 1` من الـ symbols المختلفة، الـ queue بتبدأ بـ `n` من الـ nodes، والـ loop بتعمل `n − 1` من الـ merges (ولا واحد لو الـ text فيه symbol واحد بس)، وكل merge فيه اتنين dequeue وenqueue واحد على heap فيه `n` من الـ nodes على الأكتر. ده `O(n log n)` عشان تبني الـ tree، زائد `O(m)` عشان تعد الـ `m` من الـ characters بتوع الـ text، و`O(m + b)` عشان تكتب الـ `b` من الـ bits بتوع الـ output. المجموع `O(m + n log n + b)`.

---

## 13. الـ Decoding

الـ decoder محتاج نفس الـ tree (أو جدول الـ codes) اللي اتعمل بيه الـ encoding. وبعدين بيقرا الـ bits واحد واحد:

1. ابدأ من الـ root.
2. اقرا bit: الـ 0 معناه روح للـ left child، والـ 1 معناه روح للـ right child.
3. لما توصل لـ leaf، طلّع الـ character بتاعها وارجع للـ root.
4. كمّل بالـ bit اللي بعده لحد ما الـ bits تخلص.

بالـ Python (الكود بتاعنا)، وبنستخدم الـ tree من القسم 12:

```python
def decode(bits, root):
    if root is None:                   # empty text
        return ""
    if root.char is not None:          # one-symbol text: the tree is a single leaf
        return root.char * len(bits)   # each bit "0" stands for one symbol
    out = []
    node = root
    for b in bits:
        node = node.left if b == "0" else node.right
        if node.char is not None:      # reached a leaf
            out.append(node.char)
            node = root                # start the next character
    return "".join(out)

print(decode(bits, root) == text)      # True: lossless
```

مع الـ tree من القسم 11، الـ bits دي `101100` بتتقسم كده `10 | 11 | 00`: يمين ثم شمال بيوصل لـ A، ويمين ثم يمين بيوصل لـ B، وشمال ثم شمال بيوصل لـ C، فالرسالة هي `ABC`. الـ decoding بياخد خطوة واحدة لكل bit.

**المستقبِل بيجيب الـ tree منين؟** فيه اختيارين:

- **ابني tree لكل file** من الـ frequencies بتاعة الـ file ده وابعتها معاه. الـ codes بتبقى مناسبة للـ file على الآخر، بس الـ tree نفسها بتاخد مساحة، وده تمن كبير للـ files الصغيرة.
- **استخدم tree متحددة مسبقًا** ومبنية من إحصائيات الـ text files العادية أو من أنواع الـ files. مش بتبعت حاجة زيادة، بس الـ codes بتبقى أقل مناسبة لأي file بعينه.

الـ output عبارة عن stream من الـ **bits**، في حين إن الـ files والـ networks غالبًا بتشتغل بالـ bytes، فآخر byte ممكن يحتاج padding.

> [!question]- اعمل decode: باستخدام الـ codes بتاعة "Eerie eyes"، الـ bits دي `10100011011110111101111110000110101` معناها إيه؟
> قسّم عند كل leaf: `10 | 10 | 0011 | 011 | 1101 | 1110 | 1111 | 1100 | 0011 | 0101` = e، e، l، مسافة، s، n، a، r، l، نقطة، فالرسالة هي **"eel snarl."** (35 bit لـ 10 characters).

---

## 14. ليه الـ Huffman بيبقى greedy، وليه optimal

**هو greedy** عشان في كل لفة بياخد اختيار locally optimal: يدمج الاتنين nodes اللي الـ frequencies بتاعتهم أصغر حاجة. ومش بيجرب كل binary tree ممكنة.

**وهو optimal.** لما الـ frequencies بتاعة الـ symbols تبقى معروفة، الـ Huffman بيطلع الـ binary prefix-free code اللي بيوصّل إجمالي عدد الـ bits بعد الـ encoding لأقل حاجة، من بين كل الـ codes اللي بتدي كل symbol الـ codeword بتاعه لوحده،

`B(T) = Σ f(c) × d(c)`، والمجموع على كل symbol اسمه `c`،

و`f(c)` هي الـ frequency بتاعة `c`، و`d(c)` هو الـ depth بتاعه في الـ tree (طول الـ code بتاعه). ولو قسمت على مجموع الـ frequencies هيطلعلك **متوسط طول الـ code الموزون** (weighted average code length): في `AAAAABBBBCCCDDE` بيطلع `33 / 15 = 2.2`، يعني 2.2 bit لكل character، قصاد 3 في الـ fixed-length code.

> [!tip] ليه دمج أندر اتنين symbols آمن
> في أي optimal tree، تقدر تنزّل أقل اتنين symbols في الـ frequency لأعمق مستوى كـ siblings من غير ما المجموع يبوظ: إنك تنزّل symbol نادر لتحت وتطلّع symbol متكرر لفوق ممكن بس يقلل `Σ f(c) × d(c)`. فأول merge عمره ما بيضيّع عليك أحسن إجابة، ونفس الكلام بيتكرر على المسألة الأصغر اللي فيها الاتنين المدموجين بيتعاملوا كـ symbol واحد.

فيه خاصيتين لكل Huffman tree جايين من طريقة بنائها (ضفناهم هنا، ومحتاجهم عشان تحكم إذا كانت مجموعة codes ممكن تكون طالعة من Huffman ولا لأ):

- **كل internal node ليه اتنين children بالظبط** (full binary tree)، عشان كل node جديد بيتعمل من اتنين nodes. فمفيش code تقدر تقصّره بإنك تشيل منه bit: لو فيه node ليه child واحد بس، كنت تقدر تشيل الـ edge ده وتطلع بـ prefix code أقصر.
- **أعمق leaves بييجوا في أزواج siblings**، فمع اتنين symbols على الأقل، أكبر طول للـ code بيتكرر مرتين على الأقل. خد leaf في أعمق depth. الـ parent بتاعها ليه اتنين children، والـ child التاني مش ممكن يكون تحته أي حاجة، عشان مفيش حاجة أعمق من الـ leaf دي. يبقى الـ child التاني هو كمان leaf في نفس الـ depth: الـ codeword بتاعها ليه نفس الطول ومختلف بس في آخر bit. ومجموعة codes فيها codeword واحد بس هو الأطول مش ممكن تكون Huffman code.

لما الـ frequencies تتعادل، الطرق المختلفة لكسر التعادل بتدي trees وcodes مختلفة، بس إجمالي عدد الـ bits دايمًا هو نفس الـ optimum.

- **الاستخدامات:** الـ compression في ZIP / DEFLATE، والـ JPEG (في مرحلة من مراحل الـ coding بتاعه)، ونقل الـ data.
- **المميزات:** استرجاع lossless، وrepresentation كفء، وأحسن binary prefix code لـ frequencies معروفة.
- **العيوب:** الـ tree أو جدول الـ codes بياخد مساحة زيادة، والتوفير بيعتمد على الـ frequencies، والـ data المتساوية (كل الـ symbols متكررة زي بعض) مكسبها قليل.

| المصطلح | معناه |
|---|---|
| الـ Frequency | عدد مرات ظهور الـ symbol |
| الـ Huffman tree | الـ binary tree اللي بنطلّع منها الـ codes |
| الـ Greedy strategy | ادمج أصغر اتنين frequencies مرة ورا مرة |
| الـ Prefix-free code | مفيش codeword هو prefix لـ codeword تاني |
| الـ Lossless compression | تقدر ترجّع الـ data الأصلية بالظبط |

سؤال التدريب اللي في الـ slides، بالجدول ده:

| الـ Character | A | B | C | D | E |
|---|---|---|---|---|---|
| الـ Frequency | 10 | 15 | 30 | 16 | 29 |

> [!question]- جرب: ابني الـ Huffman tree، وطلّع كل code، واعمل encoding لـ `ABCDE`، وقارن بـ fixed code بـ 3 bits
> الـ merges هي: A 10 + B 15 = 25؛ وD 16 + (A,B) 25 = 41؛ وE 29 + C 30 = 59؛ و41 + 59 = 100 (الـ root). ولو الـ node الأصغر على الشمال: D = `00`، وA = `010`، وB = `011`، وE = `10`، وC = `11`.
> الـ `ABCDE` بتبقى `010 011 11 00 10`، يعني **12 bit**، قصاد `5 × 3 = 15` في الـ fixed-length code. وعلى الـ text كله، اللي فيه 100 character: المجموع `10×3 + 15×3 + 30×2 + 16×2 + 29×2 = 225`، قصاد 300.

---

## الـ Cheat sheet

- **الـ Greedy:** في كل خطوة خد الاختيار اللي شكله الأحسن دلوقتي، ومترجعش فيه أبدًا. بيبقى صح لما الاختيار الـ greedy يكون آمن في كل خطوة (فيه حل optimal بيبدأ بيه)، والإجابة الـ optimal لباقي المسألة تكمّل optimum. سريع وسهل تحلله، بس **أغلب قواعد الـ greedy غلط**: اثبت القاعدة أو لاقي counterexample.
- **مسألة الـ Optimization:** حلول feasible كتير، كل واحد ليه قيمة، وعايز تعمل maximize أو minimize للقيمة دي. الـ brute force على كل الـ subsets بياخد `Ω(2ⁿ)`.
- **الفكة:** أكبر عملة الأول. Optimal مع عملات زي 25/10/5/1، و**بتفشل** مع {1, 3, 4} عند 6 (4+1+1 قصاد 3+3)، ومع {1, 8, 20} عند 24 (5 عملات قصاد 8+8+8).
- **الـ Knapsack:** الـ greedy بالقيمة/الوزن **optimal في الـ fractional** ($240 في مثال الـ slides)، و**ممكن يفشل في الـ 0-1** ($160 بالـ greedy قصاد $220 الـ optimal)، وكذلك الترتيب بالقيمة أو بالأخف وزنًا.
- **الـ Scheduling بالـ job الأطول الأول:** 35 دقيقة على التسع jobs اللي في الـ slides، والـ optimum هو 34، ومثبوت بالـ lower bound: مجموع الشغل 102 على 3 processors.
- **الـ Activity selection:** رتّب حسب **وقت الانتهاء**، وخد كل activity بتبدأ عند أو بعد آخر انتهاء اخترته. `O(n log n)`.
- **الـ Lossless قصاد الـ lossy:** الـ lossless (Huffman، وZIP، وPNG) بيرجّع الأصل بالظبط، والـ lossy (JPEG، وMP3) بيرمي معلومات عشان files أصغر.
- **الـ Fixed length:** عدد `k` من الـ symbols محتاج `⌈log₂ k⌉` من الـ bits (5 symbols محتاجين 3 bits). **الـ Prefix-free:** مفيش codeword هو بداية codeword تاني، فمش محتاج فواصل.
- **الـ Huffman:** عد الـ frequencies، وادمج أصغر اتنين nodes مرة ورا مرة (أول واحد يطلع = الشمال = 0)، والـ codes هي الـ paths من الـ root للـ leaves. الـ frequency بتاعة الـ root = طول الـ text. عدد الـ merges هو `n − 1` لما يبقى عندك `n ≥ 1` من الـ symbols، و`O(n log n)` بالـ min-heap لـ `n` من الـ symbols المختلفة.
- **التكلفة:** `Σ f(c) × len(c)`، والرسالة `AAAAABBBBCCCDDE` بتاخد 33 bit (120 لو بـ byte لكل character، والنسبة ≈ 3.64:1، ووفّرنا 72.5%)، و"Eerie eyes seen near lake." بتاخد 84 bit (208 بالـ ASCII).
- **الـ Decode:** من الـ root، 0 = شمال، و1 = يمين، وعند الـ leaf طلّع الـ symbol وارجع للـ root.
- **شكل الـ Huffman tree:** كل internal node ليه اتنين children، فأعمق leaves بييجوا في أزواج siblings، ومع اتنين symbols على الأقل أكبر طول للـ code بيتكرر مرتين على الأقل. التعادل بيغيّر الـ codes، بس مش بيغيّر إجمالي الـ bits.

---
tags: [cs506, c, synchronization, memory-barrier, test-and-set, compare-and-swap]
course: "CS506"
lecture: 6
date: 2026-12-17
source: "Lecture 6 Synchronization Tools Part 2.pdf"
source_hash: 185abcb68894
---
# المحاضرة 6: الـ Synchronization Tools (الجزء التاني)

> [!summary] الفكرة في سطر واحد
> الـ processors والـ compilers الحديثة ممكن **يعيدوا ترتيب الـ memory operations المستقلة**، وده بيبوّظ حلول software زي بتاع Peterson. الـ **memory barrier**، في الـ model بتاع الـ slides، بيجبر الـ loads والـ stores اللي قبله إنها تخلص قبل اللي بعده، والـ hardware كمان بيدّيك **atomic instructions**، وهما `test_and_set()` و`compare_and_swap()`، بيقروا word ويغيّروه في خطوة واحدة ماتتقسمش. الـ spin loop على أي واحدة فيهم بتدّيك mutual exclusion؛ ولو زوّدت array اسمها `waiting[]` وسلّمت الـ lock للـ process اللي مستنية بعدك، هتاخد كمان **bounded waiting**.

اللي قبلها: [[Lecture 5 - Synchronization Tools Part 1]]

> [!info] المحتوى ده جاي منين
> الأقسام ماشية ورا الـ slides (الجزء بتاع Chapter 6 عن ترتيب الـ memory والـ hardware instructions)، وأسئلة الـ practice sheet من 1 لـ 14 موجودة في الـ quiz بتاع المحاضرة دي. الإضافات هي نسخ C11 من الأمثلة، ومكان الـ barrier في الـ Peterson's solution، وtrace وproof sketch للـ lock اللي بيحقق الـ bounded waiting، والـ atomic variables، اللي الـ slides بتذكرها بس مابتشرحهاش؛ والإضافات والتصحيحات على الـ slides متعلّم عليها في مكانها.

---

## 1. الـ Peterson's solution والـ architecture الحديثة

الجزء ده من الـ slides بيكرر آخر [[Lecture 5 - Synchronization Tools Part 1]]. الـ Peterson's solution صح بس لو الـ loads والـ stores بتوع كل process بتحصل بالترتيب اللي البرنامج كاتبهم بيه. والـ machines الحديثة مابتضمنش ده: عشان تحسّن الـ performance، **الـ processors والـ compilers ممكن يعيدوا ترتيب الـ operations اللي مفيش dependencies بينها**.

لو فيه thread واحد، ده مش مشكلة. الـ hardware بيعيد ترتيب الـ operations اللي مش معتمدة على بعض بس، فالنتيجة بتاعة الـ thread نفسه بتفضل هي هي دايمًا. أما مع كذا thread، فـ thread تاني ممكن **يشوف** الـ operations بالترتيب الجديد، والنتيجة ممكن تطلع inconsistent أو مش متوقعة.

المثال بتاع الـ slides فيه اتنين threads مشتركين في اتنين variables:

```text
boolean flag = false;
int x = 0;

/* Thread 1 */                 /* Thread 2 */
while (!flag)                  x = 100;
    ;                          flag = true;
print x;
```

الـ output المتوقع هو **100**: الـ Thread 1 بيستنى لحد ما `flag` يبقى `true`، والـ Thread 2 بيحط `x` قبل ما يحط `flag`. بس `x` و`flag` مستقلين عن بعض، فالاتنين stores بتوع الـ Thread 2 ممكن يتعاد ترتيبهم:

```text
/* Thread 2, as it may actually execute */
flag = true;
x = 100;
```

لو الـ Thread 1 شاف `flag == true` بين الـ stores دول، هيخرج من الـ loop بتاعته ويطبع **0**. والناحية بتاعة الـ Thread 1 ممكن يتعاد ترتيبها هي كمان: ممكن يعمل load لـ `x` قبل ما يشوف `flag` اتغيّر.

نفس الحكاية بتبوّظ الـ Peterson's solution. الـ entry section بتاعه بيكتب في اتنين variables مستقلين، `flag[i] = true` و`turn = j`. لو الـ processor بدّل الكتابتين دول، الـ entry section بتاع Pi بيتنفذ فعليًا كده:

```text
turn = j;                        /* swapped: turn is written first */
flag[i] = true;
while (flag[j] && turn == j);
```

ولو الـ processes الاتنين شغالين بالكود المعاد ترتيبه ده، الـ timeline ده (من الـ slides؛ والمحاضرة 5 بتعمله trace خطوة بخطوة) بيدخّل الاتنين:

| الخطوة | الـ P0 | الـ P1 | `flag[0]` | `flag[1]` | `turn` |
|---|---|---|---|---|---|
| 1 | `turn = 1` | | false | false | 1 |
| 2 | | `turn = 0`، و`flag[1] = true` | false | true | 0 |
| 3 | | `flag[0]` بـ false: **بتدخل** | false | true | 0 |
| 4 | `flag[0] = true` | جوه الـ critical section | true | true | 0 |
| 5 | `turn` قيمته 0 مش 1: **بتدخل** | جوه الـ critical section | true | true | 0 |

**الـ processes الاتنين جوه الـ critical sections بتاعتهم في نفس الوقت.** والحل اللي الـ slides بتقدّمه إنك تستخدم **memory barrier**، واللي القسمين الجايين بيبنوا لحد ما يوصلوله.

> [!note] إزاي تقرا كود الـ slides للـ timeline ده
> الـ slides بتطبع الـ entry section المعاد ترتيبه للـ processes الاتنين: `turn = i; flag[j] = true; while (flag[i] && turn == i);` ده كود Pj، و`turn = j; flag[i] = true; while (flag[j] && turn == j);` ده كود Pi. في الاتنين، `turn` بيتكتب قبل `flag`، وده هو إعادة الترتيب، مش algorithm مختلف.

---

## 2. الـ Memory models

قد إيه إعادة الترتيب ممكن تبان للبرنامج، ده بيعتمد على الـ **memory model** بتاع الـ machine: يعني الضمانات اللي الـ computer architecture بتدّيها لبرامج الـ application عن إمتى الكتابات اللي processor بيعملها في الـ memory تبان للـ processors التانيين. الـ slides بتذكر نوعين.

- **الـ Strongly ordered**: أي تعديل في الـ memory من processor **بيبان على طول** لكل الـ processors التانيين.
- **الـ Weakly ordered**: التعديل في الـ memory من processor **ممكن مايبانش على طول** للـ processors التانيين.

```text
/* shared variable */
int x = 0;

/* Processor 1 */
x = 10;

/* Processor 2, a moment later */
y = x;    /* strongly ordered: sees 10
             weakly ordered:   might still see the old value 0 for a short time */
```

في الـ machine الـ weakly ordered، الكتابات كمان ممكن تبان للـ processors التانيين بترتيب مختلف عن اللي البرنامج كتبها بيه. وده بالظبط اللي باظ مع `x = 100; flag = true;` في القسم 1: الـ Thread 1 ممكن يشوف `flag` الجديد وهو لسه شايف `x` القديم.

الـ memory models بتختلف من نوع processor للتاني، فالـ kernel developer مايقدرش يفترض إن الكتابة على processor هتبان لـ processor تاني على طول. والـ weak models منتشرة عشان أسرع: الـ processor يقدر يكمّل شغله بدل ما يستنى كل كتابة توصل لكل الباقيين.

> [!tip] اعتبر إن كل processor بيبعت جوابات بالبوستة
> في الـ machine الـ weakly ordered، الكتابات بتاعة كل processor بتسافر للـ processors التانيين زي الجوابات: بتوصل متأخرة شوية، ومش دايمًا بنفس الترتيب اللي اتبعتت بيه. أما الـ machine الـ strongly ordered فزي المكالمة التليفون: كل الناس بتسمع كل تغيير لحظة ما يحصل، وبالترتيب.

---

## 3. الـ Memory barriers

### الـ barrier بيعمل إيه

في الـ model بتاع الـ slides، الـ **memory barrier** (واسمه كمان **memory fence**) هو instruction بتجبر أي تغيير في الـ memory إنه **يتنشر** (propagated، يعني يبان) لكل الـ processors التانيين. وكمان **بيمنع إعادة ترتيب الـ memory operations من ناحية للناحية التانية من الـ barrier**:

```text
x = 10;
memory_barrier();   /* x = 10 is visible to other threads before anything below */
flag = true;
```

من غير الـ barrier، الـ processor ممكن ينفذ الـ stores الاتنين كده: `flag = true; x = 10;`.

القاعدة الدقيقة بتاعة الـ slides: لما memory barrier instruction تتنفذ، الـ system بيضمن إن **كل الـ loads والـ stores اللي قبلها تخلص قبل ما أي load أو store بعدها يتنفذ**. فحتى لو الـ processor عاد ترتيب الـ instructions على كل ناحية، الـ stores اللي قبل الـ barrier بتكون خلصت في الـ memory وبانت للـ processors التانيين قبل أي load أو store بعد كده. الـ operations لسه ممكن تتحرك جوه نفس الناحية من الـ barrier، بس عمرها ما تعدّيه.

> [!note] الـ slides بتوصف full barrier
> القاعدة دي هي الـ model بتاع الـ slides لـ **full** barrier، وهو اللي هتستخدمه في الكورس ده. الـ processors الحقيقية وC كمان فيهم barriers أضعف بتشتغل في اتجاه واحد. والـ barrier بيتحكم بس في ترتيب الـ operations بتاعة الـ thread بتاعه: الـ thread التاني بياخد الضمان بس لو رتّب القرايات بتاعته هو كمان، وعشان كده المثال اللي تحت بيحط barrier في الـ threads الاتنين.

### تصليح مثال الـ flag

لو رجعنا للقسم 1 (الـ slides بتسميه "المثال اللي في slides من 6.28 لـ 6.29"، بالترقيم بتاع الـ deck بتاع الكتاب)، barrier واحد في كل thread بيضمن إن الـ Thread 1 يطبع 100:

```text
/* Thread 1 */                 /* Thread 2 */
while (!flag)                  x = 100;
    ;                          memory_barrier();
memory_barrier();              flag = true;
print x;
```

- **الـ Thread 2:** الـ assignment لـ `x` بيخلص قبل الـ assignment لـ `flag`. فلما `flag` يبقى `true`، يكون `x` بقى 100 خلاص.
- **الـ Thread 1:** قيمة `flag` بيتعمل لها load قبل قيمة `x`. والـ load بتاع `x` مايقدرش يطلع فوق الـ loop، فبيحصل بعد ما الـ Thread 1 يكون شاف `flag == true`.

كل barrier بيقفل نص المشكلة: يا إما الـ stores بتوع الـ Thread 2 يتعاد ترتيبهم، يا إما الـ loads بتوع الـ Thread 1. وأي واحدة من الحالتين دول لوحدها ممكن برضه تطبع 0، فلازم الاتنين.

### نفس التصليح في C (إضافة)

في C11 فيه portable memory barrier، وهو `atomic_thread_fence()` من `<stdatomic.h>`. ولما تستخدمه مع `memory_order_seq_cst` بيبقى أقوى fence في C، وبيلعب دور `memory_barrier()` بتاع الـ slides، مع إن الـ standard بتاع C بيوصفه بإيه اللي الـ threads التانية مضمون تشوفه، مش بإمتى الـ stores تخلص. في C، الـ variable العادي اللي thread بيلف عليه وthread تاني بيكتب فيه ده **data race**، وده undefined behavior: الـ C standard مابيوعدش بأي حاجة عن اللي البرنامج هيعمله. فـ `flag` لازم يبقى من نوع atomic (القسم 8 بيغطي الـ atomic variables؛ ودلوقتي اعتبر إن الـ atomic variable هو variable الـ threads مسموح لها تقرا منه وتكتب فيه في نفس الوقت من غير data race). أما `x` فينفع يفضل `int` عادي، عشان الـ fences الاتنين بيرتّبوه.

```c
#include <pthread.h>
#include <stdatomic.h>
#include <stdbool.h>
#include <stdio.h>

int x = 0;                  /* ordinary shared data */
atomic_bool flag = false;   /* the signal: an atomic, so reading it while it changes is allowed */

void *thread1(void *arg) {
    (void)arg;
    while (!atomic_load_explicit(&flag, memory_order_relaxed))
        ;                                         /* spin until flag is true */
    atomic_thread_fence(memory_order_seq_cst);    /* memory_barrier() */
    printf("%d\n", x);
    return NULL;
}

void *thread2(void *arg) {
    (void)arg;
    x = 100;
    atomic_thread_fence(memory_order_seq_cst);    /* memory_barrier() */
    atomic_store_explicit(&flag, true, memory_order_relaxed);
    return NULL;
}

int main(void) {
    pthread_t t1, t2;
    pthread_create(&t1, NULL, thread1, NULL);
    pthread_create(&t2, NULL, thread2, NULL);
    pthread_join(t1, NULL);
    pthread_join(t2, NULL);
    return 0;
}
```

أول ما الـ Thread 1 يشوف `flag == true`، بيطبع `100`. الـ load والـ store بتوع الـ flag بيستخدموا `memory_order_relaxed`: هما atomic، بس لوحدهم مابيدّوش أي ضمان عن `x`. وده مقصود، عشان الـ fences الاتنين هما اللي يعملوا الترتيب، زي الـ slides. واللي بيربط الـ fences ببعض هو الـ flag نفسه: الـ relaxed load بتاع الـ Thread 1 بيقرا الـ `true` اللي الـ Thread 2 خزّنه، فالـ fence بتاع الـ Thread 2 (قبل الـ store) بيتربط بالـ fence بتاع الـ Thread 1 (بعد الـ load)، والـ C standard بيضمن إن `x = 100` بيحصل قبل ما الـ Thread 1 يقرا `x`. (لو عملت load لـ `flag` أقوى، من نوع acquire، كان ممكن هو يعمل الترتيب بتاع القارئ من غير fence منفصل.)

من غير `_explicit` و`memory_order`، الـ atomic operations في C بتبقى **sequentially consistent**: كل الـ threads بتشوف كل الـ operations دي بترتيب واحد بس ماشي مع الـ program order بتاع كل thread، كأنهم بياخدوا أدوار على processor واحد. ودي الـ machine المثالية بتاعة الـ slides اللي "مفيهاش إعادة ترتيب"، بالنسبة للـ atomic variables.

### تصليح الـ Peterson's solution (إضافة من الكتاب)

الـ slides بتقول إن الـ Peterson's solution محتاج memory barrier بس مابتوريش فين. الكتاب بيحط واحد بين الكتابتين اللي في الـ entry section:

```text
do {
    flag[i] = true;
    memory_barrier();                /* flag[i] = true is visible before turn changes */
    turn = j;
    while (flag[j] && turn == j);
        /* critical section */
    flag[i] = false;
        /* remainder section */
} while (1);
```

دلوقتي `turn = j` مايقدرش يتنفذ فعليًا قبل `flag[i] = true`، فالـ timeline اللي في القسم 1 مايقدرش يحصل: الـ `turn = 1` بتاع P0 (الخطوة 1) هييجي بعد `flag[0] = true`، والـ P1 هتلاقي `flag[0]` بـ true أصلًا في الخطوة 3 وهتستنى.

> [!warning] الـ barrier الواحد بيصلّح الـ timeline بتاع الـ slides، مش كل إعادة ترتيب
> الـ processors الحقيقية كمان ممكن تخلي load يسبق store قبله. لو الكتابتين بتوع P0 لسه في الطريق وهي بتعمل load لـ `flag[1]`، ونفس الحكاية مع P1 وهي بتعمل load لـ `flag[0]`، الاتنين هيشوفوا `false` والاتنين هيدخلوا. الـ barrier اللي قبل الـ `while` على طول، ومعاه barriers بتخلي الـ loads والـ stores بتوع الـ critical section نفسه محصورة بين الـ entry والـ exit، بيقفلوا الفجوات دي كمان. وفي C، لو خليت `flag` و`turn` من نوع atomic بالـ ordering الـ default (sequentially consistent)، كل الـ barriers دي بتتحط لك أوتوماتيك. والبرامج الحقيقية بتستخدم بدل كده الـ locks اللي في الأقسام من 5 لـ 7، والـ mutex locks والـ semaphores بتوع المحاضرة الجاية.

---

## 4. الـ Hardware support للـ synchronization

الحلول الـ software زي بتاع Peterson فيها تفاصيل دقيقة ومعتمدة على الـ memory model. فـ systems كتير بدل كده بتوفر **hardware support** عشان تطبّق كود الـ critical section.

أبسط أداة hardware، من المحاضرة 5، إنك **تقفل الـ interrupts** على uniprocessor: من غير interrupts، الكود اللي شغال دلوقتي بيتنفذ **من غير preemption**، فمفيش حاجة تقدر تتداخل معاه. أما على الـ multiprocessor فده **مش efficient خالص**: قفل الـ interrupts على CPU واحد مابيوقفش الباقيين، وقفلها على كل الـ CPUs محتاج message لكل processor، وده بيأخّر كل دخلة للـ critical section. والـ operating systems اللي بتعتمد عليه مابتعملش scale.

الـ slides بتعلن عن "تلات أشكال من الـ hardware support" بس بتذكر اتنين بس؛ والتلاتة بتوع الكتاب هما:

1. **الـ Memory barriers** (القسم 3).
2. **الـ Hardware instructions**: `test_and_set()` و`compare_and_swap()` (الأقسام من 5 لـ 7).
3. **الـ Atomic variables**، وعادةً بيتعمل لها implementation بالـ instructions دي (القسم 8).

التلاتة محتاجين hardware support: الـ barrier هو processor instruction، والـ hardware instructions بتقرا وتكتب memory word واحد كخطوة واحدة ماتتقسمش، والـ atomic variables عادةً بيتعمل لها implementation بالـ instructions دي (والطريقة بتعتمد على الـ system).

---

## 5. الـ instruction اللي اسمها `test_and_set`

الـ Solution 3 في المحاضرة 5 فشل عشان الـ process كانت بتعمل **test** لـ flag مشترك وبعدين **set** ليه في خطوتين منفصلين، والـ process التانية كانت تقدر تدخل بينهم. والحل هو hardware instruction بتعمل الاتنين في خطوة واحدة.

الـ **Hardware instructions** بتخليك يا إما تعمل *test وتعدّل* محتوى word، يا إما تعمل *swap* لمحتوى اتنين words، وده **atomically** (من غير ما حاجة تقطعها). الـ slides بتغطي اتنين: **test-and-set** و**compare-and-swap**.

### التعريف

```text
boolean test_and_set(boolean *target) {
    boolean rv = *target;
    *target = true;
    return rv;
}
```

(الـ slides بتنهي سطر الـ `return` بـ colon، كده: `return rv:`؛ والصح إنها semicolon.) الكود بيوصف الـ instruction بتعمل إيه؛ والـ hardware بينفذها كـ instruction واحدة. والـ properties بتاعتها:

- بتتنفذ **atomically**: لو اتنين CPUs نفذوا `test_and_set()` في نفس الوقت، الـ hardware بيشغّلهم واحدة ورا التانية، بأي ترتيب.
- **بترجّع القيمة الأصلية** لـ `*target` (الـ word اللي `target` بيشاور عليه).
- **بتحط القيمة الجديدة** للـ parameter اللي اتبعت على إنها **true**.

فـ `test_and_set(&lock)` بتجاوب على سؤال "هو كان متاخد أصلًا؟" وبتاخده في نفس الخطوة. لو ناديتها على `false` بترجّع `false` وبتسيبه `true`؛ ولو ناديتها على `true` بترجّع `true` وبتسيبه `true`.

### الـ Mutual exclusion بـ `test_and_set`

فيه boolean مشترك اسمه `lock`، قيمته الأولى **false** (فاضي)، بيحمي الـ critical section. وكل الـ processes بتشغّل نفس الكود:

```text
boolean lock = false;              /* shared */

do {
    while (test_and_set(&lock))
        ;                          /* do nothing */
        /* critical section */
    lock = false;
        /* remainder section */
} while (true);
```

الـ entry section بيفضل ينادي `test_and_set()` لحد ما ترجّع `false`، ومعناها "الـ lock كان فاضي، ودلوقتي بقى بتاعي". والـ exit section بيرجّع `lock` لـ `false`.

زي كل الـ pseudocode بتاع الـ slides، ده بيفترض حاجات أكتر من إن `test_and_set()` تبقى atomic: الـ `lock = false` العادي كمان بيتعامل على إنه store واحد atomic، والـ memory accesses بتحصل بترتيب البرنامج (من غير إعادة ترتيب). فكل حاجة الـ critical section كتبها بتبان قبل ما `lock` يبقى false، واللي هيمسك الـ lock بعد كده بيشوفها. أما على machine حقيقية فالـ lock لازم يوفر الترتيب ده بنفسه، بـ barriers في الـ entry والـ exit؛ ونسخة C اللي تحت بتاخده من الـ atomic operations بتوع C.

> [!question]- اعمل trace: لو P0 وP1 الاتنين نادوا `test_and_set(&lock)` في نفس اللحظة، و`lock = false`، إيه اللي هيحصل، وإيه اللي هيحصل لما P0 تخرج؟
> الـ hardware بيشغّل الـ calls الاتنين واحدة ورا التانية. افترض إن بتاعة P0 جت الأول: بترجّع `false` (فـ P0 بتدخل) وبتحط `lock = true`. بعدها الـ call بتاعة P1 بترجّع `true`، فـ P1 بتفضل تلف؛ وكل call بعد كده برضه بترجّع `true`. ولما P0 تنفذ `lock = false`، الـ call اللي بعدها من P1 بترجّع `false` وبتحط `lock = true`، فـ P1 بتدخل. ومفيش أي لحظة يكون فيها الاتنين جوه.

### هل بيحل الـ critical-section problem؟

الـ slides بتسأل السؤال ده؛ ودي الإجابة، متشيّكة قصاد التلات requirements بتوع المحاضرة 5:

- **الـ Mutual exclusion: آه.** الـ call الوحيدة اللي بترجّع `false` هي اللي بتلاقي `lock == false`، ونفس الـ call دي بتحط `lock = true`. ولحد ما اللي ماسك الـ lock يحط `lock = false`، كل call تانية بترجّع `true`.
- **الـ Progress: آه.** لو الـ lock فاضي وفيه processes بتحاول تدخل، أول `test_and_set()` جاية من أي واحدة فيهم بتنجح. والـ processes اللي في الـ remainder sections بتاعتها مابتلمسش `lock`.
- **الـ Bounded waiting: لأ.** لما اللي ماسك الـ lock يسيبه، أي process من اللي بيلفوا تنادي `test_and_set()` الأول هي اللي بتكسب، ومفيش أي ترتيب بينهم. والـ process اللي حظها وحش ممكن تخسر السباق ده كل مرة، فمفيش حد لعدد المرات اللي الباقيين بيدخلوا فيها قبلها. القسم 7 بيصلّح ده.

والـ processes اللي مستنية كمان بتعمل **busy wait**: بتفضل شاغلة الـ CPU بالـ loop من غير ما تعمل أي شغل مفيد. والـ lock اللي بيستنى بالطريقة دي اسمه **spinlock**.

### الـ `test_and_set` في C (إضافة)

في C11 فيه `test_and_set()` على طول: `atomic_flag_test_and_set()` بتحط `atomic_flag` بـ true بشكل atomic وبترجّع قيمته القديمة، و`atomic_flag_clear()` بترجّعه false. البرنامج ده بيحمي counter مشترك بالـ loop بتاعة الـ slides:

```c
#include <pthread.h>
#include <stdatomic.h>
#include <stdio.h>

#define TIMES 100000

atomic_flag lock = ATOMIC_FLAG_INIT;   /* clear, like lock = false */
long counter = 0;

void *worker(void *arg) {
    (void)arg;
    for (int k = 0; k < TIMES; k++) {
        while (atomic_flag_test_and_set(&lock))
            ;                          /* entry: spin while the old value was true */
        counter++;                     /* critical section */
        atomic_flag_clear(&lock);      /* exit: lock = false */
    }
    return NULL;
}

int main(void) {
    pthread_t a, b;
    pthread_create(&a, NULL, worker, NULL);
    pthread_create(&b, NULL, worker, NULL);
    pthread_join(a, NULL);
    pthread_join(b, NULL);
    printf("%ld\n", counter);
    return 0;
}
```

دايمًا بيطبع `200000`. من غير الـ lock، الـ threads الاتنين كانوا هيشغّلوا `counter++` على `long` عادي في نفس الوقت. وده في C اسمه data race، فالـ behavior بتاع البرنامج بيبقى undefined. ومن النتايج الممكنة الـ lost update بتاع المحاضرة 5: الـ threads الاتنين بيقروا `counter` على إنه 5، والاتنين بيزوّدوا 1، والاتنين بيخزنوا 6، فـ increment واحد بيختفي والمجموع ممكن يخلص أقل من 200000. ومع الـ lock، الـ atomic operations بتوع C (اللي هي sequentially consistent بشكل default) بتشتغل كمان كأنها الـ barriers اللي الـ critical section محتاجهم: مفيش حاجة جواه تقدر تطلع فوق الـ `test_and_set` أو تنزل تحت الـ `clear`.

---

## 6. الـ instruction اللي اسمها `compare_and_swap`

الـ `test_and_set()` دايمًا بتكتب `true`، فهي تقدر بس تقلب الـ lock من فاضي لمتاخد. وكتير بتحتاج حاجة أعم: "غيّر الـ word ده، بس لو لسه شايل القيمة اللي أنا متوقعها". والـ conditional update ده كفاية تعمل بيه lock، وكمان بيخلي الـ threads يحدّثوا counter مشترك بأمان من غير أي lock (القسم 8).

### التعريف

الـ `compare_and_swap()` (وغالبًا بيختصروها لـ **CAS**) بتاخد تلات operands وبتغيّر الـ word بس لو شايل القيمة اللي إنت متوقعها:

```text
int compare_and_swap(int *value, int expected, int new_value) {
    int temp = *value;
    if (*value == expected)
        *value = new_value;
    return temp;
}
```

الـ properties بتاعتها:

- بتتنفذ **atomically**.
- **بترجّع القيمة الأصلية** لـ `*value` (الـ word اللي `value` بيشاور عليه).
- بتحط `*value` بـ `new_value` **بس لو** `*value == expected` طلعت true. يعني الـ swap بيحصل بس تحت الـ condition ده.

| الـ Call | `*value` قبل | بترجّع | `*value` بعد |
|---|---|---|---|
| `compare_and_swap(&lock, 0, 1)` | 0 | 0 | 1 (اتعمل swap) |
| `compare_and_swap(&lock, 0, 1)` | 1 | 1 | 1 (ماتغيّرش) |

القيمة اللي بترجع بتقول للـ caller إذا كان الـ swap بتاعه حصل ولا لأ: حصل بالظبط لما القيمة اللي رجعت تساوي `expected`.

### الـ Mutual exclusion بـ `compare_and_swap`

فيه integer مشترك اسمه `lock`، قيمته الأولى **0** (فاضي؛ و1 معناها متاخد):

```text
int lock = 0;                      /* shared */

while (true) {
    while (compare_and_swap(&lock, 0, 1) != 0)
        ;                          /* do nothing */
        /* critical section */
    lock = 0;
        /* remainder section */
}
```

"لو `lock` بـ 0، خليه 1" بتحصل في خطوة واحدة. أول process تناديها و`lock == 0` بترجّع 0 وبتدخل؛ وكل call تانية بترجّع 1 ومابتغيّرش `lock`، فالـ processes دي بتفضل تلف. والـ exit بيحط `lock = 0`، واللي بنفترض، زي القسم 5، إنه atomic store بيحصل بعد كل حاجة في الـ critical section.

الـ slides بتسأل تاني إذا كان ده بيحل الـ critical-section problem، والإجابة نفس إجابة `test_and_set()`: **الـ mutual exclusion والـ progress آه؛ الـ bounded waiting لأ**، عشان الـ lock لما يتساب بيروح لأي process من اللي بيلفوا تنادي الأول. وهو كمان spinlock.

> [!tip] الـ `test_and_set` حالة خاصة من الـ `compare_and_swap`
> لو `lock` قيمته 0 أو 1، الـ `test_and_set(&lock)` بتتصرف زي `compare_and_swap(&lock, 0, 1)`: الاتنين بيرجّعوا القيمة القديمة وبيسيبوا الـ lock متاخد. والـ CAS أعم عشان `expected` و`new_value` ممكن يبقوا أي قيم، وده اللي القسم 8 بيستخدمه عشان يحدّث counter.

### الـ `compare_and_swap` في C (إضافة)

الـ `atomic_compare_exchange_strong(obj, &expected, desired)` بتاعة C11 بترجّع `bool` (هل الـ swap حصل؟)، ولو فشلت بتكتب القيمة اللي لقتها في `expected`. ولو غلّفتها في function، هتاخد النسخة بتاعة الـ slides، اللي بترجّع القيمة الأصلية في الحالتين:

```c
#include <stdatomic.h>

int compare_and_swap(atomic_int *value, int expected, int new_value) {
    atomic_compare_exchange_strong(value, &expected, new_value);
    return expected;   /* the original value of *value, whether or not the swap happened */
}
```

في حالة النجاح، `expected` كان أصلًا بيساوي القيمة الأصلية؛ وفي حالة الفشل، الـ call كتبت فوقه القيمة الأصلية. ومع `atomic_int lock = 0;`، الـ entry loop بتاعة الـ slides، وهي `while (compare_and_swap(&lock, 0, 1) != 0);`، والـ exit اللي هو `atomic_store(&lock, 0);`، بيشتغلوا زي ما هما مكتوبين.

---

## 7. الـ Bounded waiting بـ `compare_and_swap`

الـ spinlocks الاتنين بيفشلوا في الـ bounded waiting عشان الـ lock لما يتساب بيروح لأي حد يمسكه الأول. والحل: لما process تخرج، **تسلّم الـ lock على طول للـ process اللي مستنية بعدها**، بترتيب دايري ثابت. الـ algorithm بتاع الـ slides، لـ n processes من P0 لـ Pn-1، بيستخدم الـ shared variables دي:

```text
int lock = 0;              /* 0: critical section is empty */
boolean waiting[n];        /* all false; waiting[i] = true means Pi wants to enter */
```

كل process اسمها Pi عندها كمان local variables اسمهم `key` و`j`. وزي القسمين 5 و6، كل قراية وكتابة لـ `lock` و`waiting[]` بنفترض إنها atomic وsequentially consistent (كل الـ processes بتشوفهم بترتيب واحد ماشي مع الـ program order بتاع كل process)، وبنفترض إن الـ data بتاعة الـ critical section نفسه بتبان للـ process اللي بعدها لما الـ lock يتنقل. والـ implementation الحقيقي لازم يوفر الاتنين، مثلًا بالـ C atomics بالـ ordering الـ default بتاعهم.

الكود بتاع Pi:

```text
while (true) {
    waiting[i] = true;              /* Pi needs the critical section */
    key = 1;
    while (waiting[i] && key == 1)
        key = compare_and_swap(&lock, 0, 1);
    waiting[i] = false;             /* Pi is entering: no longer waiting */

        /* critical section */

    j = (i + 1) % n;                /* look for the next waiting process: i+1, ..., i-1 */
    while ((j != i) && !waiting[j])
        j = (j + 1) % n;

    if (j == i)
        lock = 0;                   /* the scan found no waiter: free the lock */
    else
        waiting[j] = false;         /* Pj is waiting: let it in, lock stays 1 */

        /* remainder section */
}
```

### الـ Entry section

الـ Pi بتعلن عن نفسها بـ `waiting[i] = true`، وبعدين بتلف طول ما هي لسه مستنية **و**لسه ماكسبتش الـ lock. وبتخرج من الـ loop بطريقة من اتنين:

- `key` بيبقى **0**: الـ `compare_and_swap()` بتاعتها لقت الـ lock فاضي وخدته (و`lock` بقى 1).
- `waiting[i]` بيبقى **false**: process خارجة من الـ critical section سلّمت الـ lock لـ Pi.

وفي الحالتين، Pi بعد كده بتحط `waiting[i] = false` بنفسها. في الحالة التانية هو أصلًا false، بس في الحالة الأولى (`key == 0`) لسه true. ومن غير السطر ده الـ lock ممكن يعلق. مثلًا: Pi بتاخد الـ lock بالـ `compare_and_swap()` بتاعتها، وبتسيب `waiting[i]` بـ true، وبتخلص، وبتروح الـ remainder section بتاعها. بعدين Pk بتاخد الـ lock. ولما Pk تخرج، الـ scan بتاعها بيلاقي `waiting[i]` بتاع Pi لسه true من المرة اللي فاتت، وبيفتكره طلب، فبيمسحه ويسيب `lock` بـ 1. والـ Pi مش بتحاول تدخل، فمحدش بياخد التسليم ده، وكل process تحاول تدخل بعد كده، ومنهم Pi نفسها، بتلف للأبد.

### الـ Exit section

الـ process الخارجة بتعمل scan على الـ processes التانية بترتيب دايري، وبتبدأ من اللي بعدها على طول: i+1، وi+2، ...، وتلف من n-1 و0 لحد i-1. مثلًا، لو n = 5 وP2 هي اللي خارجة:

```mermaid
flowchart LR
    P2["P2 leaves (i = 2)"] -->|"j = 3"| P3
    P3 -->|"j = 4"| P4
    P4 -->|"j = 0"| P0
    P0 -->|"j = 1"| P1
    P1 -->|"back to j = i: no waiter found"| P2
```

- لو لقت Pj مستنية، بتحط `waiting[j] = false`. وده بينهي الـ entry loop بتاعة Pj، فـ **Pj بتدخل**. والـ process الخارجة **مابتحطش** `lock = 0`: الـ lock بيفضل 1 وبيتنقل على طول لـ Pj، فمفيش process تانية بتلف تقدر تخطفه في النص.
- لو الـ scan رجع لـ i، يبقى الـ scan مالقاش حد مستني، فبتحط `lock = 0`. وأول process بتحاول تدخل والـ `compare_and_swap()` بتاعتها تشوف 0 هي اللي بتدخل. (ممكن process تعلن عن نفسها بعد ما الـ scan يعدّي على الـ slot بتاعها على طول. دي مش هتتساب معلّقة: تقدر تكسب الـ lock الفاضي بالـ `compare_and_swap()` بتاعتها، ولو process تانية كسبت الأول، الـ exit scan بتاع الـ process دي هيلاقيها.)

### ليه بيحقق التلات requirements (proof sketch مضاف)

هنسمي الـ process الخارجة Pk، عشان نفرّقها عن Pi اللي مستنية.

- **الـ Mutual exclusion.** الـ Pi بتدخل بس لو `key == 0` أو `waiting[i] == false`. و`key` بيبقى 0 بس للـ `compare_and_swap()` الوحيدة اللي لقت `lock == 0`، و`lock` مابيرجعش 0 غير لما الـ scan بتاع Pk خارجة مايلاقيش حد مستني. وغير السطر `waiting[i] = false` اللي Pi بتكتبه بنفسها بعد الـ loop بتاعتها، الوحيدة اللي بتحط `waiting[i]` بـ false هي process خارجة، فلو Pi شافته false جوه الـ loop بتاعتها (بعد ما أعلنت عن نفسها)، يبقى فيه process خارجة سلّمتها الـ critical section. وكل Pk خارجة بتدخّل process واحدة بالكتير بعدها: يا إما `waiting[j] = false` مرة واحدة يا إما `lock = 0` مرة واحدة، عمرها ما بتعمل الاتنين. فالـ critical section بيتنقل من process لـ process واحدة بالكتير بعدها.
- **الـ Progress.** الـ Pk الخارجة يا إما بتسلّم الـ critical section لـ process مستنية الـ scan بتاعها لقاها، يا إما بتحط `lock = 0`. وفي الحالة التانية، أول process بتحاول تدخل والـ `compare_and_swap()` بتاعتها تشوف 0 هي اللي بتدخل (ومن ضمنهم process وصلت متأخر والـ scan فاتها). فلو فيه processes بتحاول تدخل، واحدة منهم بتدخل، والـ processes اللي في الـ remainder sections بتاعتها مالهاش أي دور في اختيارها.
- **الـ Bounded waiting.** أول ما Pi تحط `waiting[i] = true`، بيحصل بالكتير **n - 1** دخلة من processes تانية قبل ما Pi تدخل (بافتراض إن كل process في الـ critical section بتخرج في الآخر، والـ processes المستنية بتفضل شغالة). الـ exit scan اللي كان شغال أصلًا لما Pi أعلنت عن نفسها ممكن يكون قرا `waiting[i]` على إنه false قبل ما Pi تحطه على طول، فممكن يسلّم لـ process بعد Pi أو يفضّي الـ lock. فأول process تدخل بعد ما Pi تعلن عن نفسها ممكن تبقى أي process تانية. أما كل scan بعد كده فبيبدأ بعد ما Pi أعلنت، وبيشوف `waiting[i]` بـ true، فالـ Pk الخارجة بتعمل scan على k+1، وk+2، ... وبتقف عند Pi أو عند process مستنية **قبل** Pi في الترتيب ده؛ عمرها ما بتعدّي Pi، وعمرها ما بتفضّي الـ lock. فكل process جاية بتبقى أقرب لـ Pi في الدايرة من اللي قبلها، فالـ processes التانية اللي بتدخل كلها مختلفة. وهما n - 1 بس.

### مثال trace بخمس processes (إضافة)

الـ slides بتكتب الكود لـ P2 وP3 مع n = 5. ابدأ بـ `lock = 0` ومفيش حد مستني:

| الخطوة | اللي بيحصل | `lock` | `waiting[2]` | `waiting[3]` |
|---|---|---|---|---|
| 1 | الـ P2 بتحط `waiting[2] = true`، والـ CAS بترجّع 0 فـ `key = 0`: بتخرج من الـ loop، وبتحط `waiting[2] = false`، و**بتدخل** | 1 | false | false |
| 2 | الـ P3 بتحط `waiting[3] = true`، والـ CAS بترجّع 1 فـ `key = 1`: بتفضل تلف | 1 | false | true |
| 3 | الـ P2 بتخرج: `j = 3`، و`waiting[3]` بـ true، فالـ scan بيقف؛ و`j != 2`، فبتحط `waiting[3] = false` | 1 | false | false |
| 4 | الـ P3 بتلاقي `waiting[3]` بـ false، فالـ loop بتخلص، و**بتدخل** (والـ lock لسه 1) | 1 | false | false |
| 5 | الـ P3 بتخرج: بتعمل scan على j = 4، و0، و1، و2 (مفيش حد مستني)، وبتوصل لـ `j = 3 = i`، فبتحط `lock = 0` | 0 | false | false |

في الخطوة 3 الـ lock عمره ما بقى 0، فلو process تالتة وصلت ساعتها ماكانتش هتقدر تتسحب وتدخل قبل P3.

> [!question]- اعمل trace: لو n = 5، والـ P3 في الـ critical section بتاعها، والـ P0 وP1 وP4 مستنيين، الـ processes المستنية هتدخل بأنهي ترتيب؟
> الـ scan بتاع P3 بيبدأ من 4: `waiting[4]` بـ true، فـ **P4** هي اللي بعدها. الـ scan بتاع P4 بيبدأ من 0: فـ **P0** هي اللي بعدها. الـ scan بتاع P0 بيبدأ من 1: فـ **P1** هي اللي بعدها. وبعدين الـ scan بتاع P1 بيمشي على 2، و3، و4، و0 (مفيش حد مستني، بافتراض إن مفيش حد جديد وصل) ويوصل لـ 1، فـ P1 بتحط `lock = 0`. الترتيب: P4، وP0، وP1.

---

## 8. الـ Atomic variables (إضافة من الكتاب)

الـ slides بتذكر الـ atomic variables على إنها الشكل التالت من الـ hardware support من غير ما تشرحها. الـ **atomic variable** بيوفر atomic operations على data type أساسي زي integer أو boolean. وبيخليك تعمل update واحد، زي إنك تزوّد counter، بشكل atomic من غير ما تكتب lock بنفسك: وده بالظبط الـ race بتاع `counter++` اللي في المحاضرة 5.

من الطرق المنتشرة لعمل implementation ليهم إنك تستخدم `compare_and_swap()`. الـ `increment()` بتاعة الكتاب بتقرا القيمة وبتعيد المحاولة لحد ما مايكونش فيه thread تاني غيّرها في النص:

```text
void increment(atomic_int *v) {
    int temp;
    do {
        temp = *v;
    } while (temp != compare_and_swap(v, temp, temp + 1));
}
```

الـ CAS بتكتب `temp + 1` بس لو `*v` لسه بيساوي الـ `temp` اللي الـ thread ده قراه. ولو thread تاني سبقه، الـ CAS بترجّع قيمة مختلفة، ومابيتكتبش حاجة، والـ loop بتقرا تاني.

> [!question]- اعمل trace: لو `v` قيمته 5، والـ threads اللي هما A وB الاتنين بيشغّلوا `increment(&v)`. الـ A بيقرا `temp = 5`، وبعدين B بيشغّل الـ `increment()` بتاعته كلها، وبعدين A بيكمّل. `v` هيبقى كام في الآخر؟
> الـ B بيقرا 5، والـ CAS بتاعته بتلاقي 5، فبتكتب 6 وبترجّع 5، فـ B خلص. الـ CAS بتاعة A متوقعة 5 بس بتلاقي 6: فبترجّع 6، ومابتكتبش حاجة، والـ A بيلف تاني. الـ A بيقرا `temp = 6`، والـ CAS بتاعته بتكتب 7 وبترجّع 6. و`v` بيخلص عند **7**، ومفيش increment ضاع.

في C11، `<stdatomic.h>` بيوفر الـ types دي. على `atomic_int`، الـ `counter++` بيبقى atomic read-modify-write واحد، فلو اتنين threads كل واحد فيهم زوّد 1 مية ألف مرة، هيخلصوا دايمًا عند 200000. والـ C standard بيوعد بس إن الـ operation تبقى atomic، مش إزاي: حسب الـ processor، الـ compiler ممكن يستخدم atomic add instruction واحدة، أو CAS retry loop زي اللي فوق، أو، للـ types اللي الـ hardware مايقدرش يحدّثها atomically، lock مستخبي.

```c
#include <pthread.h>
#include <stdatomic.h>
#include <stdio.h>

#define TIMES 100000

atomic_int counter = 0;

void *worker(void *arg) {
    (void)arg;
    for (int k = 0; k < TIMES; k++)
        counter++;           /* on an atomic_int, ++ is one atomic read-modify-write */
    return NULL;
}

int main(void) {
    pthread_t a, b;
    pthread_create(&a, NULL, worker, NULL);
    pthread_create(&b, NULL, worker, NULL);
    pthread_join(a, NULL);
    pthread_join(b, NULL);
    printf("%d\n", atomic_load(&counter));
    return 0;
}
```

الـ atomic variables بتخلي update **واحد** atomic، مش سلسلة خطوات. في الـ bounded buffer بتاع المحاضرة 5، الـ `count` الـ atomic مايقدرش يتبوّظ، بس لو اتنين consumers مستنيين `count > 0` والـ producer ضاف item واحد، الاتنين ممكن يخرجوا من الـ loops بتاعتهم ويحاولوا يستهلكوا نفس الـ item الوحيد. وحماية critical section فيه كذا خطوة لسه محتاجة حاجة تغطي كل الخطوات مع بعض، زي الـ lock.

---

## الـ Cheat sheet

- **إعادة الترتيب**: الـ processors والـ compilers ممكن يعيدوا ترتيب الـ loads والـ stores المستقلة. مش مشكلة لو thread واحد؛ ومع كذا thread ممكن تبوّظ algorithms زي بتاع Peterson (`x = 100; flag = true;` ممكن تخلي الـ thread التاني يطبع 0، والـ processes الاتنين بتوع Peterson ممكن يدخلوا).
- **الـ Memory model**: الـ machine بتضمن إيه عن إمتى الكتابات تبان. **الـ Strongly ordered**: الكتابة بتبان على طول لكل الـ processors. **الـ Weakly ordered**: ممكن ماتبانش.
- **الـ Memory barrier** (أو fence)، في الـ full-barrier model بتاع الـ slides: كل الـ loads والـ stores اللي قبله بتخلص قبل أي load أو store بعده؛ ومفيش حاجة بيتعاد ترتيبها من ناحية الـ barrier للناحية التانية. الـ threads الاتنين محتاجين واحد: الكاتب بيرتّب الـ stores بتاعته، والقارئ بيرتّب الـ loads بتاعته. التصليح لمثال الـ flag: barrier بين `x = 100` و`flag = true` عند الكاتب، وبين loop الـ `while (!flag)` و`print x` عند القارئ. واللي بيقابله في C11: `atomic_thread_fence(memory_order_seq_cst)`.
- **قفل الـ interrupts**: بيشتغل على uniprocessor (مفيش preemption)، ومش efficient خالص على الـ multiprocessors.
- **تلات أشكال من الـ hardware support** (من الكتاب): الـ memory barriers، والـ hardware instructions، والـ atomic variables. والتلاتة محتاجين hardware.
- **`test_and_set(&target)`**: بشكل atomic بترجّع القيمة القديمة وبتحط `*target = true`. الـ lock بيبدأ **false**؛ والـ entry هو `while (test_and_set(&lock));`، والـ exit هو `lock = false;`.
- **`compare_and_swap(&value, expected, new_value)`**: بشكل atomic بترجّع القيمة القديمة وبتحط `*value = new_value` بس لو `*value == expected`. الـ lock بيبدأ **0**؛ والـ entry هو `while (compare_and_swap(&lock, 0, 1) != 0);`، والـ exit هو `lock = 0;`.
- الـ spinlocks البسيطة الاتنين بيدّوا **mutual exclusion وprogress بس مش bounded waiting**، والاتنين بيعملوا busy wait.
- **الـ Bounded waiting بالـ CAS**: `waiting[n]` ومعاها `key`؛ الـ process بتدخل لما `key == 0` أو `waiting[i] == false`. وهي خارجة، بتعمل scan على i+1، ...، i-1 لحد أول Pj مستنية وبتحط `waiting[j] = false` (والـ lock بيفضل 1)؛ ولو الـ scan مالقاش حد مستني، `lock = 0`. وأول ما Pi تبقى مستنية، بالكتير n - 1 processes تانية بتدخل قبلها.
- **الـ Atomic variables**: كل operation لوحدها (زي الـ increment) على integers وbooleans بتبقى atomic، وغالبًا بيتعمل لها implementation بـ CAS retry loop. مابتحميش critical sections فيها كذا خطوة.
- **الافتراضات**: الـ locks بتوع الـ slides بتفترض إن الـ accesses لـ `lock` و`waiting[]` بتبقى atomic وبالترتيب (sequentially consistent)؛ والكود الحقيقي بياخد ده من الـ C atomics.

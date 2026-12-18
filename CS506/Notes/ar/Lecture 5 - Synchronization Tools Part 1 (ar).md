---
tags: [cs506, c, synchronization, race-condition, critical-section, peterson]
course: "CS506"
lecture: 5
date: 2026-12-16
source: "Lecture 5 Synchronization Tools Part 1.pdf"
source_hash: b38caab41e65
---
# المحاضرة 5: الـ Synchronization Tools (الجزء الأول)

> [!summary] الفكرة في سطر واحد
> لما الـ processes تشارك في data، وممكن يحصلها interrupt بين أي اتنين instructions، النتيجة ممكن تعتمد على مين اشتغل إمتى: وده اسمه **race condition**. الحل إنك تحط الكود اللي بيلمس الـ shared data جوه **critical section** محمي بـ entry section وexit section، وأي حماية صح لازم تحقق **الـ mutual exclusion، والـ progress، والـ bounded waiting**. الـ **Peterson's solution** بيحقق التلاتة لاتنين processes، بس بشرط إن الـ loads والـ stores تحصل بترتيب البرنامج، ودي حاجة الـ hardware الحديث مابيضمنهاش.

اللي قبلها: [[Lecture 4 - CPU Scheduling]] · اللي بعدها: [[Lecture 6 - Synchronization Tools Part 2]] · حل المسائل: [[Lecture 5 - Problem Solving]]

> [!info] المحتوى ده جاي منين
> الأقسام ماشية ورا الـ slides (النص الأول من Chapter 6 في الكتاب)، وأسئلة الـ practice sheet من 1 لـ 31 (Chapter 6 بتاع الـ test bank ومعاه الـ lecture sheet) محلولة في [[Lecture 5 - Problem Solving]]. الإضافات بتغطي demo لـ race بـ C تقدر تشغّله، وtraces بتوضح فين المحاولات بتفشل، وproof sketch وtrace للـ Peterson's solution، والقواعد بتاعة الـ test bank اللي بتربط الـ requirements ببعض، والفرق بين الـ preemptive والـ nonpreemptive kernels، وكل إضافة متوضحة في مكانها.

---

## 1. الخلفية: ليه الـ processes محتاجة synchronization؟

الـ processes (والـ threads اللي في [[Lecture 3 - Threads and Concurrency]]) بتشتغل **concurrently**. الـ scheduler يقدر ياخد الـ CPU من أي process في أي لحظة تقريبًا. في الـ process state diagram اللي في [[Lecture 2 - Processes]]، ده السهم اللي اسمه **interrupt (preempted)** من *running* ورجوعًا لـ *ready*، وده بالظبط السهم اللي المحاضرة دي بتتكلم عنه.

```mermaid
flowchart LR
    N((new)) -->|admitted| R((ready))
    R -->|scheduler dispatch| Ru((running))
    Ru -->|"interrupt (preempted)"| R
    Ru -->|"blocking I/O or event wait"| W((waiting))
    W -->|"I/O or event completion"| R
    Ru -->|exit| T((terminated))
```

الـ interrupt ده ممكن ييجي بين أي اتنين machine instructions، فالـ process ممكن تقف في نص update كانت عايزاه يبقى خطوة واحدة. ولو process تانية لمست نفس الـ data قبل ما الأولى تكمّل، الـ data ممكن تبقى **inconsistent**: يعني قيمة ماكانش ممكن أي ترتيب sequential للـ processes الاتنين يطلّعها.

فعشان الـ shared data تفضل consistent، محتاجين mechanism يخلي الـ **cooperating processes** (الـ processes اللي بتشارك في data) تتنفذ بشكل منظم. وبناء الـ mechanisms دي هو موضوع Chapter 6 كله، والمحاضرة دي بتغطي المشكلة وأول حلول software.

---

## 2. الـ race على `counter` في الـ bounded buffer

الـ slides بترجع للـ circular bounded buffer بتاع [[Lecture 2 - Processes#13. The circular buffer|المحاضرة 2]]: الـ producer بيضيف items، والـ consumer بيشيلها، وفيه `counter` مشترك شايل عدد الـ slots المليانة (الـ slides بتسميه `count` برضه؛ الاتنين نفس الـ variable، وبيبدأ من 0). ده الكود بتاع الـ slides:

```text
/* producer */
int in = 0;
while (true) {
    /* produce an item in next_produced */
    while (counter == BUFFER_SIZE)
        ; /* do nothing */
    counter++;
    buffer[in] = next_produced;
    in = (in + 1) % BUFFER_SIZE;
}
```

```text
/* consumer */
int out = 0;
while (true) {
    while (counter == 0)
        ; /* do nothing */
    counter--;
    next_consumed = buffer[out];
    out = (out + 1) % BUFFER_SIZE;
    /* consume the item in next_consumed */
}
```

الـ slides بتغيّر `counter` قبل ما تلمس الـ buffer، وده مش آمن من الناحيتين. الـ `counter++` بتاع الـ producer بيعلن عن slot قبل ما `buffer[in]` يتكتب، فالـ consumer ممكن يقرا item لسه مش موجود. والـ `counter--` بتاع الـ consumer بيفضّي slot قبل ما `buffer[out]` يتقري، فالـ producer ممكن يكتب فوق item لسه ماتستهلكش. وزي ما [[Lecture 2 - Processes#13. The circular buffer|المحاضرة 2]] بتشرح، الكتاب بيكتب في الـ slot أو يقرا منه الأول، وبعد كده بس بيغيّر `counter`. مشكلة الترتيب دي منفصلة عن الـ race اللي تحت، اللي بيحصل في النسختين.

الـ simulator اللي في الـ slides بيعرض الـ buffer كـ ring فيه 5 slots، في الحالة `out = 1`، و`in = 4`، و`count = 3`، وشايل 99 و55 و12 (نفس الـ snapshot ده متتبّع في [[Lecture 2 - Processes#13. The circular buffer|المحاضرة 2]]):

| idx 0 | idx 1 | idx 2 | idx 3 | idx 4 |
|---|---|---|---|---|
| | 99 | 55 | 12 | |

كل loop صح لما تشتغل لوحدها. المشكلة إن `counter++` و`counter--` على integer عادي مشترك **مش atomic**: الـ operation الـ **atomic** هي اللي بتتنفذ كخطوة واحدة ماتتقسمش، فمفيش process تانية تقدر تشوفها وهي نص نص أو تدخل بين أجزائها. الـ slides بتعتبر كل update تلات machine instructions: load، وخطوة حسابية، وstore (الـ compiler الحقيقي ممكن يطلّع instructions مختلفة، بس أي نسخة بتعمل load وتغيير وstore كل واحد لوحده عندها نفس المشكلة):

```text
counter++:                        counter--:
  register1 = counter               register2 = counter
  register1 = register1 + 1         register2 = register2 - 1
  counter = register1               counter = register2
```

الـ producer والـ consumer كل واحد فيهم ليه register بتاعه (الـ context switch بيحفظه ويرجّعه)، بس `counter` عايش في الـ shared memory. بص على الحسابات اللي على `counter` لوحدها (افترض إن الـ buffer فيه مكان، فولا واحد فيهم واقف في الـ `while` loop بتاعته). ابدأ من `counter = 5`، وخلي الـ scheduler يخلط الست خطوات كده (ده المثال بتاع الـ slides):

| الخطوة | مين | الـ Instruction | `register1` | `register2` | `counter` |
|---|---|---|---|---|---|
| S0 | producer | `register1 = counter` | 5 | | 5 |
| S1 | producer | `register1 = register1 + 1` | 6 | | 5 |
| S2 | consumer | `register2 = counter` | 6 | 5 | 5 |
| S3 | consumer | `register2 = register2 - 1` | 6 | 4 | 5 |
| S4 | producer | `counter = register1` | 6 | 4 | **6** |
| S5 | consumer | `counter = register2` | 6 | 4 | **4** |

item واحد اتنتج وواحد اتستهلك، فالمفروض `counter` يفضل 5، بس هو خلص عند **4**: الـ consumer قرا القيمة القديمة 5 قبل ما الـ producer يخزن 6، وبعدين كتب فوقها. وده اسمه **race condition**: كذا process بيوصلوا لنفس الـ data ويغيّروا فيها concurrently، والنتيجة بتعتمد على الترتيب اللي الـ accesses حصلت بيه بالظبط.

> [!question]- اعمل trace: في نفس الست خطوات، `counter` هيبقى كام في الآخر لو S5 اتنفذت قبل S4؟
> الـ consumer بيخزن 4 الأول، وبعدين الـ producer بيخزن 6، فـ `counter` بيخلص عند **6**. الترتيبين الغلط الاتنين بيضيّعوا update واحد؛ والترتيبات الوحيدة اللي بتدي 5 هي اللي واحد فيهم بيخلص التلات خطوات بتوعه قبل ما التاني يبدأ.

### الـ race في الـ simulator

الـ simulator اللي في الـ slides بيوري نفس الحكاية. في الأول الـ producer بيشتغل لوحده ويعمل produce لاتنين items ورا بعض، فـ `count` بيروح 0، و1، و2 من غير أي مشكلة: الـ race محتاج updates **متداخلة**. بعد كده، و`count = 2`، الخطوات بتتداخل (الـ register بتاع كل واحد مكتوب "reg"):

| الخطوة | مين | الـ Action | الـ reg بتاع الـ Producer | الـ reg بتاع الـ Consumer | `count` |
|---|---|---|---|---|---|
| 1 | consumer | load لـ `count` | | 2 | 2 |
| 2 | producer | load لـ `count` | 2 | 2 | 2 |
| 3 | producer | increment | 3 | 2 | 2 |
| 4 | producer | store | 3 | 2 | **3** |
| 5 | consumer | decrement للقيمة اللي عمل لها load | 3 | 1 | 3 |
| 6 | consumer | store | 3 | 1 | **1** |

الـ slide بتقف بعد الخطوة 4 (`count = 3`)، والـ decrement بتاع الـ consumer متعلّم عليه إنه اللي جاي؛ والخطوتين 5 و6 بيكمّلوا الـ run. الإجابة المفروض تبقى 2، بس النسخة القديمة اللي مع الـ consumer هي اللي بتكسب، و`count` بيبقى **1**.

### نشوفه في C بجد (إضافة)

نفس الـ lost update بيحصل مع threads حقيقية. البرنامج ده (بتاعنا، مش من الـ slides) بيشغّل thread اسمه "producer" بيعمل increment لـ `counter` مشترك مليون مرة، وthread اسمه "consumer" بيعمله decrement مليون مرة. لو اتنفذوا واحد ورا التاني، النتيجة هتبقى 0:

<!-- check-code: skip -->
```c
#include <pthread.h>
#include <stdio.h>
#include <string.h>

#define TIMES 1000000

int counter = 0;                 /* shared by both threads */

void *producer(void *arg) {
    (void)arg;
    for (int k = 0; k < TIMES; k++)
        counter++;               /* load, add 1, store */
    return NULL;
}

void *consumer(void *arg) {
    (void)arg;
    for (int k = 0; k < TIMES; k++)
        counter--;               /* load, subtract 1, store */
    return NULL;
}

int main(void) {
    pthread_t p, c;
    int err;
    if ((err = pthread_create(&p, NULL, producer, NULL)) != 0 ||
        (err = pthread_create(&c, NULL, consumer, NULL)) != 0) {
        fprintf(stderr, "pthread_create: %s\n", strerror(err));
        return 1;
    }
    if ((err = pthread_join(p, NULL)) != 0 ||
        (err = pthread_join(c, NULL)) != 0) {
        fprintf(stderr, "pthread_join: %s\n", strerror(err));
        return 1;
    }
    printf("counter = %d (expected 0)\n", counter);
    return 0;
}
```

لما اتعمله compile بـ `clang -std=c11 -pthread` (من غير optimization) واتشغّل أربع مرات على machine فيها كذا core، طبع 463153، و647127، و-417209، و-243799، يعني إجابة غلط مختلفة في كل run. الأرقام عندك هتختلف، وممكن run بالصدفة تطبع 0.

> [!danger] الـ `counter++` من غير synchronization ده bug، مش مجرد طريق أبطأ
> في C، لما اتنين threads يكتبوا في نفس الـ variable العادي من غير synchronization، ده اسمه **data race**، وده undefined behavior: الـ compiler ممكن كمان يعيد كتابة الـ loop (مثلًا يخليها `counter += 1000000` واحدة)، فالقيم الغلط بتتغيّر مع مستوى الـ optimization. ماتعتمدش أبدًا على إن `++` أو `--` تبقى atomic.

---

## 3. race جوه الـ kernel: `next_available_pid`

الـ races مش مقتصرة على برامج الـ user. الـ kernel عنده shared data هو كمان. لما P0 وP1 الاتنين يعملوا call لـ `fork()` ([[Lecture 2 - Processes]])، الـ kernel لازم يدي كل child رقم process identifier (pid) جديد، عن طريق إنه يقرا الـ kernel variable اللي اسمه `next_available_pid` وبعدين يزوّده. ولو الطلبين اتداخلوا:

```mermaid
sequenceDiagram
    participant P0
    participant K as kernel: next_available_pid = 2615
    participant P1
    P0->>K: fork() requests a pid
    P1->>K: fork() requests a pid
    K-->>P0: return 2615
    K-->>P1: return 2615
    Note over P0,P1: both children get pid 2615
```

الطلبين الاتنين قروا 2615 قبل ما أي واحد فيهم يزوّد الـ variable، فـ **نفس الـ pid بيتدي لاتنين processes مختلفين**. ولو مفيش حاجة بتمنع P0 وP1 إنهم يوصلوا لـ `next_available_pid` في نفس الوقت، ده ممكن يحصل. والـ data structures بتاعة الـ kernel نفسه (lists للملفات المفتوحة، وجداول الـ memory allocation، وlists للـ processes) كلها محتاجة نفس الحماية.

---

## 4. الـ critical-section problem

خد system فيه *n* processes {P0, P1, ..., Pn-1}. كل واحدة فيهم ليها جزء من الكود اسمه الـ **critical section**، وفيه بتغيّر variables مشتركة، أو بتحدّث جدول، أو بتكتب في ملف، وهكذا. والقاعدة بسيطة: **لما process تكون بتنفذ الـ critical section بتاعها، مفيش أي process تانية ينفع تكون بتنفذ الـ critical section بتاعها**.

الـ **critical-section problem** هو إنك تصمم protocol الـ processes تمشي عليه عشان تطبّق القاعدة دي. كل process بتطلب إذن الدخول في **entry section**، وممكن يبقى بعد الـ critical section **exit section**، وبعدين بتشغّل باقي الكود بتاعها، اللي اسمه الـ **remainder section**. الشكل العام لـ process اسمها Pi:

```text
while (true) {
    entry section        /* ask permission */

        critical section /* touch the shared data */

    exit section         /* announce that you left */

        remainder section
}
```

باقي المحاضرة عن إيه اللي يتحط في الـ entry section والـ exit section. في الـ trace المعزول بتاع `counter` اللي في القسم 2، الـ critical sections هي الـ `counter++` في الـ producer والـ `counter--` في الـ consumer. بس للـ bounded buffer كامل ده مش كفاية: أي protocol صح لازم كمان ينسّق الـ availability check لما **ينجح** (يعني فيه slot فاضي، أو فيه slot مليان)، والـ access للـ slot (`buffer[in]` أو `buffer[out]`)، والـ update بتاع `counter`، وإلا الـ producer والـ consumer ممكن يتقابلوا على نفس الـ slot برضه. ولما الـ check يفشل، الـ process لازم تستنى من غير ما تمسك أي حاجة بتمنع الناحية التانية إنها تشتغل، وإلا producer بيلف على buffer مليان هيعطّل الـ consumer اللي كان ممكن يفضّيه. أما في `fork()`، فالـ critical section هو قراية `next_available_pid` وتزويده.

> [!tip] خلي الـ critical section قصير
> الكود اللي بيلمس الـ shared data بس هو اللي يتحط جوه. إنتاج الـ item اللي جاي، والشغل على الـ item بعد ما اتشال من الـ buffer، ينفع يفضلوا برا، عشان كل ما process تمسك الـ critical section أطول، كل الـ processes التانية بتستنى أطول.

---

## 5. الـ Requirements بتاعة الحل

الـ protocol يبقى حل صح للـ critical-section problem بس لو حقق الـ requirements التلاتة دول كلهم.

1. **الـ Mutual exclusion.** لو الـ process اللي اسمها Pi بتنفذ الـ critical section بتاعها، يبقى مفيش أي process تانية ينفع تكون بتنفذ الـ critical section بتاعها.
2. **الـ Progress.** لو مفيش process بتنفذ الـ critical section بتاعها، وفيه processes عايزة تدخل الـ critical sections بتاعتها، يبقى اختيار الـ process اللي هتدخل بعد كده ماينفعش يتأجل لأجل غير مسمى. والـ processes اللي مش في الـ remainder sections بتاعتها بس هي اللي بتشارك في القرار ده، فالـ process اللي مش عايزة تدخل ماتقدرش تعطّل الباقيين.
3. **الـ Bounded waiting.** فيه حد أقصى لعدد المرات اللي الـ processes التانية مسموح لها تدخل فيها الـ critical sections بتاعتها، بعد ما process طلبت تدخل الـ critical section بتاعها وقبل ما الطلب ده يتوافق عليه.

| الـ Requirement | الفشل اللي بيمنعه |
|---|---|
| الـ Mutual exclusion | اتنين processes جوه في نفس الوقت (الـ race بيرجع) |
| الـ Progress | الـ critical section فاضي وفيه حد عايز يدخل، بس الاختيار بيتأجل للأبد (مثلًا الاتنين المتنافسين بيستنوا بعض في الـ entry sections بتاعتهم: وده **deadlock**)، أو process في الـ remainder section بتاعها بتعطّل الباقيين |
| الـ Bounded waiting | process بيتعدّى عليها تاني وتالت والباقيين عمالين يدخلوا (**starvation**) |

الكتاب بيفترض إن كل process بتشتغل بسرعة أكبر من صفر، بس **مابيفترضش أي حاجة عن السرعات النسبية** للـ processes، فالحل ماينفعش يعتمد على إن process "غالبًا" أسرع.

الـ mutual exclusion هو **safety** property (مفيش حاجة وحشة بتحصل: عمر ما يبقى فيه اتنين جوه)، أما الـ progress والـ bounded waiting فعن الدخول نفسه. والـ test bank بيرتّب الـ properties بتاعة "الدخول" من الأقوى للأضعف:

- **الـ bounded waiting بيستلزم الـ progress**: لو كل طلب بيتوافق عليه بعد عدد محدود من دخلات الباقيين، يبقى الـ critical section الفاضي مايقدرش يفضل فاضي للأبد والـ processes مستنية؛
- **الـ progress بيستلزم إن مفيش deadlock**: الـ progress بيمنع الـ entry deadlock، اللي فيه المتنافسين بيعطّلوا بعض لدرجة إن ولا واحد فيهم يقدر يدخل أبدًا.

إن مفيش deadlock لوحده أضعف من الـ progress. في الـ strict alternation (الـ Solution 1 اللي تحت) مفيش حد واقف في انتظار متبادل، ومع ذلك process ممكن تستنى critical section فاضي للأبد، عشان الـ process التانية قاعدة في الـ remainder section بتاعها وخلاص.

ولا واحد فيهم بيستلزم الـ mutual exclusion، والـ mutual exclusion مابيستلزمش ولا واحد فيهم: الـ Solution 1 اللي في القسم 7 فيه mutual exclusion من غير progress، والـ Solution 3 دايمًا بيدخّل الـ process المستنية الـ critical section الفاضي في الآخر، بس بيسمح لاتنين يبقوا جوه في نفس الوقت.

> [!warning] قراية الـ test bank للـ bounded waiting
> جملة "الـ bounded waiting بيستلزم الـ progress" صح بس لو قريت الـ bounded waiting على إنه "كل طلب **بيتوافق عليه في الآخر** بعد عدد محدود من دخلات الباقيين"، ودي القراية اللي الـ test bank ماشي بيها. لو أخدت التعريف بالحرف، هو بيحدد بس عدد المرات اللي *الباقيين* بيدخلوا فيها، والـ strict alternation (الـ Solution 1) بيحقق الحد ده وهو فاشل في الـ progress. في أسئلة الـ test bank، استخدم السلسلة بتاعته (الـ bounded waiting، بعدين الـ progress، بعدين مفيش deadlock). وفيه جملة في الـ test bank بتروح أبعد من كده وبتقول إن الـ progress بيستلزم الـ mutual exclusion؛ ودي غلط (الـ Solution 3 مثال عكسي)، فجاوب False هناك، وإنت عارف إن الـ key بيقول True ([[Lecture 5 - Problem Solving]]، Q20).

---

## 6. الحل اللي بيعتمد على الـ interrupts

على CPU واحد، الـ race محتاج context switch في نص الـ critical section، والـ context switches بيحصلوا بسبب الـ interrupts. فأبسط فكرة هي:

- **الـ Entry section:** اقفل الـ interrupts.
- **الـ Exit section:** شغّل الـ interrupts تاني.

والـ interrupts مقفولة، الـ timer مايقدرش يضرب، والـ process الشغالة ماينفعش يتعملها preempt، فالـ critical section بتاعها بيتنفذ من غير تداخل. الـ slides بتسأل هل ده بيحل المشكلة، والإجابة لأ بشكل عام:

- **لو الـ critical section فضل شغال ساعة؟** على الـ CPU ده مفيش حاجة تانية بتتعمل لها schedule طول الساعة، والـ device interrupts بتفضل pending، فالتعامل معاها بيتأخر لحد ما الـ interrupts تشتغل تاني. والبرنامج بتاع الـ user اللي ينسى يشغّل الـ interrupts تاني هيعلّق الـ system كله، فالصلاحية دي ماينفعش تتدي للبرامج العادية.
- **ممكن processes تعمل starve؟** آه. قفل الـ interrupts مابيقولش أي حاجة عن **مين يدخل بعد كده**، فممكن process يتعدّى عليها تاني وتالت، وده فشل في الـ bounded waiting.
- **لو فيه اتنين CPUs؟** قفل الـ interrupts بيأثر بس على الـ CPU اللي عمله. process على الـ CPU التاني لسه تقدر تدخل الـ critical section بتاعها في نفس الوقت، فالـ mutual exclusion بيفشل على الـ multiprocessor. ولو عايز تقفل الـ interrupts على كل الـ CPUs، هتحتاج تبعت message لكل واحد، وده بطيء وبيأخّر كل دخلة.

### الـ Preemptive والـ nonpreemptive kernels (إضافة من الكتاب)

نفس الفكرة بتشرح الطريقتين العامتين اللي الـ operating system بيتعامل بيهم مع الـ critical sections في الكود بتاعه هو:

| | الـ Preemptive kernel | الـ Nonpreemptive kernel |
|---|---|---|
| القاعدة | الـ process ممكن يتعملها preempt وهي شغالة في الـ kernel mode | الـ process اللي في الـ kernel mode بتفضل شغالة لحد ما تخرج من الـ kernel mode، أو تعمل block، أو تسيب الـ CPU بمزاجها |
| الـ Races على الـ kernel data (على CPU واحد) | ممكنة: الـ kernel لازم يحمي الـ shared data بتاعته | تقريبًا مفيش races، عشان process واحدة بس بتبقى active جوه الـ kernel في المرة |
| الـ Responsiveness | ممكن يبقى responsive أكتر: إنك تعمل preempt لـ operation طويلة في الـ kernel mode ممكن يقلل وقت انتظار الباقيين | الـ kernel operation الطويلة بتأخّر الباقيين لحد ما تخرج من الـ kernel، أو تعمل block، أو تعمل yield |
| شغل الـ Real-time | مناسب أكتر | مناسب أقل |

ده بيرجّعنا للـ preemptive scheduling اللي في [[Lecture 4 - CPU Scheduling]]: إنك تقدر تعمل preempt لـ process في أي لحظة هو بالظبط اللي بيعمل الـ races، والـ nonpreemptive kernel بيتجنبها عن طريق إنه عمره ما بيبدّل جوه الـ kernel. وعلى الـ multiprocessor، اتنين CPUs لسه يقدروا يشغّلوا kernel code في نفس الوقت، فحتى الـ nonpreemptive kernel محتاج locking هناك.

---

## 7. محاولات software لاتنين processes

الـ slides بعد كده بتبني حل software خطوة بخطوة لاتنين processes، P0 وP1. الكود بيتكتب مرة واحدة لـ process اسمها Pi، وj هي الـ process التانية (j = 1 - i): الـ P0 بتشغّله بـ i = 0 وj = 1، والـ P1 بـ i = 1 وj = 0. كل محاولة بتستخدم shared variables عادية بس، وكل واحدة بتتختبر قصاد الـ requirements. الـ loops اللي تحت بتستخدم `do { ... } while (1);` و`while (cond);`، والـ `;` الفاضية اللي في الـ body معناها "افضل اعمل check" (**busy waiting**). الـ slides بتكتب `bool` في الكود و`boolean` في الكلام؛ والاتنين نفس الحاجة.

كل الـ traces اللي في القسمين 7 و8 بتفترض اللي الكتاب بيفترضه: كل load أو store لوحده atomic، وبيحصلوا بالترتيب اللي كل process كتبتهم بيه، وكل process بتفضل شغالة (مفيش واحدة بتقف للأبد)، فالـ process اللي في الـ critical section أو الـ exit section بتاعها بتخلصه أول ما يتعملها schedule. والـ process ممكن تفضل في الـ remainder section بتاعها قد ما هي عايزة. القسم 9 بيوري إيه اللي بيحصل لما افتراض الترتيب ده يقع. الـ traces اللي بتوري الفشل في القسم ده بتاعتنا؛ الـ slides بتقول الحكم بس.

### الـ Solution 1: كل واحد ياخد دوره

```text
int turn = 0;          /* shared, set once before either process starts */

do {
    while (turn != i);     /* entry: wait for my turn */
        /* critical section */
    turn = j;              /* exit: give the turn away */
        /* remainder section */
} while (1);
```

الـ slides بتكتب الـ initialization كده: `int turn = i;`؛ ومعناها إن `turn` بيبدأ بواحد من رقمين الـ processes، وبيتحط مرة واحدة، مش كل process بتحطه. والـ Pj بتشغّل نفس الـ loop بس i وj متبدّلين. **الـ mutual exclusion متحقق**: `turn` ليه قيمة واحدة في المرة، والـ process اللي رقمها هو القيمة دي بس هي اللي تقدر تعدّي الـ `while`.

**الـ progress بيفشل.** الـ processes بتتجبر على strict alternation: يعني i، وj، وi، وj، ... افترض إن Pi خرجت من الـ critical section بتاعها (وخلت `turn = j`) وعايزة تدخل تاني، بس Pj مشغولة في remainder section طويل ومش عايزة تدخل. الـ critical section فاضي، ومع ذلك Pi بتستنى لحد ما Pj تدخل وتخرج، وده ممكن عمره ما يحصل. يعني process في الـ remainder section بتاعها بتعطّل process تانية، وده الـ progress بيمنعه.

| الخطوة | الـ Pi | الـ Pj | `turn` |
|---|---|---|---|
| 1 | بتعدّي الـ `while`، وجوه الـ critical section | في الـ remainder | i |
| 2 | بتخرج: `turn = j` | في الـ remainder | j |
| 3 | عايزة تدخل تاني: بتلف على `turn != i` | فاضلة في الـ remainder | j |
| 4 | لسه بتلف | عمرها ما بتدخل | j |

### الـ Solution 2: ارفع الـ flag الأول

المحاولة اللي بعدها بتبدّل الـ turn بـ flag لكل process: `flag[i] = true` معناها "Pi عايزة تدخل". والـ flags الاتنين بيبدأوا `false`.

```text
bool flag[2];          /* shared, both false */

do {
    flag[i] = true;        /* entry: I want in */
    while (flag[j]);       /*        wait while the other wants in */
        /* critical section */
    flag[i] = false;       /* exit */
        /* remainder section */
} while (1);
```

**الـ mutual exclusion متحقق**: كل process بترفع الـ flag بتاعها قبل ما تبص على الـ flag بتاع التانية، وبتسيبه مرفوع لحد ما تخرج. واللي بتعمل الـ check التاني من الاتنين بتلاقي الـ flag بتاع الأولى `true` أصلًا، فماتقدرش تدخل والأولى جوه.

**الـ progress بيفشل.** لو الاتنين رفعوا الـ flags بتاعتهم قبل ما أي واحدة تعمل check، الاتنين هيلفوا للأبد:

| الخطوة | الـ Pi | الـ Pj | `flag[i]` | `flag[j]` |
|---|---|---|---|---|
| 1 | `flag[i] = true` | | true | false |
| 2 | (اتعملها preempt) | `flag[j] = true` | true | true |
| 3 | بتلف على `flag[j]` | بتلف على `flag[i]` | true | true |

الـ critical section فاضي والاتنين عايزينه، بس ولا واحدة فيهم تقدر تدخل أبدًا: ده deadlock.

> [!question]- ليه الـ Solution 2 مايعملش deadlock لو process واحدة بس هي اللي عايزة تدخل؟
> لو Pj فضلت في الـ remainder section بتاعها، `flag[j]` بيفضل `false`، فالـ `while (flag[j])` بتاعة Pi بتخرج على طول. الـ deadlock محتاج الـ flags **الاتنين** يبقوا `true` في نفس الوقت، يعني الـ processes الاتنين يبقوا في الـ entry sections بتاعتهم مع بعض.

### الـ Solution 3: اعمل check الأول، وبعدين ارفع الـ flag

لو بدّلت سطرين الـ entry، شكله كده إنك اتجنبت الـ deadlock ده: بص الأول، وبعدين احجز.

```text
bool flag[2];          /* shared, both false */

do {
    while (flag[j]);       /* entry: wait while the other is inside */
    flag[i] = true;        /*        now claim it */
        /* critical section */
    flag[i] = false;       /* exit */
        /* remainder section */
} while (1);
```

دلوقتي **الـ mutual exclusion بيفشل**. الـ check والحجز خطوتين منفصلين، والـ context switch ممكن ييجي بين سطر الـ `while (flag[j]);` وسطر الـ `flag[i] = true;`:

| الخطوة | الـ Pi | الـ Pj | `flag[i]` | `flag[j]` |
|---|---|---|---|---|
| 1 | `while (flag[j])`: بـ false، بتخرج من الـ loop | | false | false |
| 2 | (اتعملها preempt قبل ما ترفع الـ flag بتاعها) | `while (flag[i])`: بـ false، بتخرج من الـ loop | false | false |
| 3 | | `flag[j] = true`، وبتدخل الـ critical section | false | true |
| 4 | `flag[i] = true`، وبتدخل الـ critical section | جوه الـ critical section | true | true |

الاتنين جوه: الـ race اللي في القسم 2 رجع. (هو بيحقق الـ progress فعلًا: الـ process بتستنى بس طول ما الـ flag بتاع التانية مرفوع، والـ flag مابيترفعش غير بعد ما صاحبته تكون عدّت الـ check بتاعها، فصاحبته تقدر تكمّل للـ critical section بتاعها من غير ما تستنى، وبعدين تنزّل الـ flag وهي خارجة. فالانتظار دايمًا مؤقت. المشكلة بس إنه بيفشل في أهم requirement.)

> [!tip] اعمل test، وبعدين set: الفخ الكلاسيكي
> الـ Solution 3 بيعمل نفس غلطة `counter++`: بيقرا الـ shared state، وياخد قرار، وبعدين يكتب، وفيه فجوة في النص. أي protocol صحته معتمدة على إن مفيش حاجة تحصل بين check وupdate محتاج الاتنين دول يبقوا خطوة واحدة ماتتقسمش، أو محتاج تصميم (زي بتاع Peterson) يفضل صح مهما حصل في الفجوة.

---

## 8. الـ Peterson's solution

الـ Peterson's solution بيجمع الفكرتين: الـ flag بيقول "أنا عايز أدخل"، و`turn` مشترك بيفك التعادل. هو **two-process solution**، وبيفترض إن الـ **load والـ store instructions بتوع الـ machine atomic** (يعني القراية أو الكتابة الواحدة لـ variable ماينفعش يحصلها interrupt في نصها). الـ processes الاتنين بيشاركوا في:

- `int turn;` بيقول دور مين إنه يدخل الـ critical section.
- `bool flag[2];` بيقول إذا كانت الـ process جاهزة تدخل: `flag[i] = true` معناها إن Pi جاهزة.

```text
int turn;              /* shared; its starting value doesn't matter */
bool flag[2];          /* shared, both false */

do {
    flag[i] = true;                  /* entry: I want in            */
    turn = j;                        /*        but you go first     */
    while (flag[j] && turn == j);    /*        wait only if you want in AND it's your turn */
        /* critical section */
    flag[i] = false;                 /* exit */
        /* remainder section */
} while (1);
```

والـ Pj بتشغّل نفس الكود بس i وj متبدّلين: `flag[j] = true; turn = i; while (flag[i] && turn == i);`.

الحركة المهمة هي **الذوق**: كل process بتحط `turn` على الـ process **التانية**. لو الاتنين عايزين يدخلوا في نفس الوقت، الاتنين بيكتبوا في `turn`، و**آخر كتابة هي اللي بتكسب**: الـ process اللي كتبت الآخر تكون اتنازلت عن الدور وبتستنى، والتانية بتدخل. وده برضه السبب إن `turn` مش محتاج قيمة بداية: الـ process مابتبصش على `turn` غير بعد ما تكتب فيه هي بنفسها.

### ليه بيحقق التلات requirements (proof sketch مضاف)

الـ slides بتقول إن الـ Peterson's solution بيحقق التلات requirements، وإن Pi بتدخل بس لو `flag[j] == false` أو `turn == i`. وده السبب، تحت الافتراضات اللي في القسم 7.

**الـ Mutual exclusion.** افترض إن الـ processes الاتنين جوه الـ critical sections بتاعتهم. كل واحدة كتبت الـ flag بتاعها وبعدين `turn` قبل ما تدخل، فبص على **آخر** كتابة من الكتابتين دول في `turn`؛ وقول إن Pi هي اللي عملتها، وخلت `turn = j`. الـ Pj كانت كتبت `flag[j] = true` قبل كتابة الـ `turn` بتاعتها، فلما Pi تعمل check على الـ condition بتاعها بعد كده، بتلاقي `flag[j] == true` و`turn == j`. والاتنين دول مابيتغيروش غير لما Pj تخرج من الـ critical section بتاعها: الـ Pj مش هتكتب في `turn` تاني غير بعد ما تعدّي على الـ critical section والـ exit section بتوعها، والـ Pi مش هتكتب فيه تاني وهي مستنية، و`flag[j]` مابينزلش غير في الـ exit section بتاع Pj. فـ Pi بتفضل في الـ `while` بتاعتها لحد ما Pj تخرج، وده بيناقض الافتراض إن الاتنين جوه.

**الـ Progress.** لو Pj مش عايزة تدخل، `flag[j]` بيبقى `false` وPi بتدخل على طول. ولو الاتنين عايزين يدخلوا، `turn` يا إما i يا إما j، فواحدة بالظبط فيهم هي اللي بتعدّي الـ `while` بتاعتها. والقرار بتاخده بس الـ processes الاتنين اللي في الـ entry sections بتاعتهم، وماينفعش يتأجل.

**الـ Bounded waiting.** افترض إن Pi كتبت `flag[i] = true` و`turn = j` الاتنين، ودلوقتي بتلف في الـ `while` بتاعتها. أول ما الاتنين المتنافسين يخلصوا كتابات الـ entry بتاعتهم، `turn` بيفضل ثابت لحد ما واحدة فيهم تعدّي الـ `while` بتاعتها. الـ Pj ممكن تاخد زيارة واحدة للـ critical section بتاعها الأول. لما تخرج (`flag[j] = false`)، الـ condition بتاع Pi بيبقى false؛ ولو Pj عايزة ترجع على طول، المحاولة الجاية بتاعتها بتكتب `turn = i` قبل ما تعمل check، وساعتها Pj ماتقدرش تعدّي تاني قبل ما Pi تدخل. ولو Pj بدل كده فضلت في الـ remainder section بتاعها، `flag[j]` بيفضل `false` وPi بتدخل. في الحالتين، Pj بتدخل **مرة واحدة بالكتير** وPi مستنية: الحد هو 1.

### trace لدخول فيه تنافس (إضافة)

الـ processes الاتنين بيبدأوا في الـ remainder sections بتاعتهم والـ flags الاتنين `false`، والاتنين بيقرروا يدخلوا في نفس الوقت تقريبًا:

| الخطوة | الـ P0 | الـ P1 | `flag[0]` | `flag[1]` | `turn` |
|---|---|---|---|---|---|
| 1 | `flag[0] = true` | | true | false | ? |
| 2 | | `flag[1] = true` | true | true | ? |
| 3 | `turn = 1` | | true | true | 1 |
| 4 | | `turn = 0` | true | true | 0 |
| 5 | بتعمل check على `flag[1] && turn == 1`: بـ false، و**بتدخل** | بتعمل check على `flag[0] && turn == 0`: بـ true، وبتستنى | true | true | 0 |
| 6 | بتخرج: `flag[0] = false` | الـ condition بقى false، و**بتدخل** | false | true | 0 |

الـ P1 هي اللي كتبت `turn` الآخر (الخطوة 4)، فـ P1 بتستنى وP0 بتدخل الأول.

> [!question]- اعمل trace: الـ P0 خلصت الـ critical section بتاعها في الخطوة 6 وعايزة تدخل تاني على طول، والـ P1 لسه جوه. إيه اللي بيحصل؟
> الـ P0 بتحط `flag[0] = true` و`turn = 1`، وبعدين بتعمل check على `flag[1] && turn == 1`: الاتنين true، فـ P0 بتستنى. لما P1 تخرج (`flag[1] = false`)، الـ condition بتاع P0 بيبقى false وبتدخل. الـ P0 ماتقدرش تسبق P1 عن طريق إنها ترجع بسرعة، عشان هي بتدي الدور لـ P1 في كل دخلة.

> [!note] حل software، لاتنين processes بس
> الـ Peterson's solution مش محتاج أي hardware instruction مخصوصة: بس loads وstores عادية لـ `flag` و`turn`. وعشان كده اسمه حل **software-based**. وبالشكل ده، بيشتغل لـ **اتنين** processes بالظبط (`flag[2]`، و`turn` معناه "التانية").

---

## 9. الـ Peterson's solution والـ architecture الحديثة

الـ Peterson's solution مفيد عشان تفهم المشكلة، بس **مش مضمون إنه يشتغل على الـ computer architectures الحديثة**. عشان يحسّنوا الأداء، الـ processors والـ compilers ممكن **يعيدوا ترتيب** الـ reads والـ writes اللي مفيش بينها dependencies. بالنسبة لـ thread واحد ده مش مضر: إعادة الترتيب عمرها ما بتغيّر النتيجة بتاعة الـ thread ده. بس مع كذا thread، إعادة الترتيب ممكن تطلّع نتايج inconsistent أو مش متوقعة، عشان thread تاني يقدر يشوف الـ writes بالترتيب الجديد.

### مثال صغير على إعادة الترتيب

اتنين threads بيشاركوا في الـ variables دي:

```text
bool flag = false;
int x = 0;

/* Thread 1 */                 /* Thread 2 */
while (!flag)                  x = 100;
    ;                          flag = true;
print x;
```

الـ output المتوقع **100**: الـ Thread 1 بيستنى لحد ما `flag` يبقى `true`، والـ Thread 2 بيحط `x` قبل `flag`. بس `x` و`flag` مستقلين عن بعض، فالـ processor أو الـ compiler ممكن ينفذ الـ stores الاتنين بتوع Thread 2 بالترتيب العكسي:

```text
/* Thread 2, as it may actually execute */
flag = true;
x = 100;
```

لو Thread 1 شاف `flag == true` بين الـ stores دول، هيطبع **0**. (والناحية بتاعة Thread 1 ممكن يتعاد ترتيبها هي كمان: ممكن يقرا `x` قبل ما يشوف `flag` اتغيّر.)

### التأثير على الـ Peterson's solution

جوه الـ entry section بتاع Peterson، `flag[i] = true` و`turn = j` بيكتبوا في اتنين variables مختلفين، فممكن يتعاد ترتيبهم هما كمان. ولو الكتابتين اتبدّلوا، الـ entry section بيبقى فعليًا كده:

```text
turn = j;                        /* moved earlier */
flag[i] = true;                  /* moved later   */
while (flag[j] && turn == j);
```

الـ slides بتعرض الـ entry section المتبدّل ده للـ processes الاتنين، ومعاه timeline بيوضح الدنيا بتبوظ إزاي. والـ timeline ده كـ trace (الكتابتين بتوع P1 في صف واحد، زي الـ slides):

| الخطوة | الـ P0 | الـ P1 | `flag[0]` | `flag[1]` | `turn` |
|---|---|---|---|---|---|
| 1 | `turn = 1` | | false | false | 1 |
| 2 | | `turn = 0`، و`flag[1] = true` | false | true | 0 |
| 3 | | بتعمل check على `flag[0] && turn == 0`: و`flag[0]` بـ false، و**بتدخل** | false | true | 0 |
| 4 | `flag[0] = true` | جوه الـ critical section | true | true | 0 |
| 5 | بتعمل check على `flag[1] && turn == 1`: و`turn` بـ 0، و**بتدخل** | لسه جوه الـ critical section | true | true | 0 |

**الـ processes الاتنين جوه الـ critical sections بتاعتهم في نفس الوقت.** الـ proof اللي في القسم 8 كان مفترض إن الكتابات بتاعة كل process بتحصل بترتيب البرنامج، وإعادة الترتيب بتكسر الافتراض ده. (التبديل بتاع P0 بس هو اللي فارق هنا: الـ P1 كانت هتدخل في الخطوة 3 بأي ترتيب للكتابات بتاعتها.)

الخلاصة بتاعة الـ slides إن الـ Peterson's solution عشان يشتغل على الـ computer architectures الحديثة، لازم يستخدم **memory barrier**: يعني instruction بتحدد إزاي الـ memory operations ممكن يتعاد ترتيبها حواليها. أنهي ترتيبات الـ barrier بيفرضها، وفين تحطه، ده موضوع المحاضرة الجاية.

> [!warning] الـ Peterson's solution للتعلم، مش للكود الحقيقي
> ماتكتبش الـ Peterson's solution بـ variables عادية في برنامج C حقيقي: الـ compiler والـ CPU مسموح لهم يعيدوا ترتيب الـ accesses دي، وفي C، الـ shared variables العادية لما تستخدمها بالشكل ده بتبقى data race. أي نسخة C هتحتاج atomic variables بـ ordering قوي كفاية؛ والكود الحقيقي بيستخدم الأدوات اللي في المحاضرتين 6 و7 (الـ atomic instructions، والـ mutex locks، والـ semaphores).

---

## الـ Cheat sheet

- **الـ Race condition**: كذا process بيوصلوا لنفس الـ data ويغيّروها concurrently، والنتيجة بتعتمد على ترتيب الـ access. الـ `counter++` على integer عادي مشترك هو load، وadd، وstore في الـ model بتاع الـ slides، فهو **مش atomic**؛ ولو بدأت من `counter = 5`، فـ `++` واحد و`--` واحد متداخلين ممكن يدّوا 4 أو 6 بدل 5.
- الـ races بتحصل في الـ kernel كمان: اتنين calls لـ `fork()` بيقروا `next_available_pid` مع بعض ممكن يدّوا **نفس الـ pid** لاتنين processes.
- **الـ Critical section**: الكود اللي بيلمس الـ shared data. الشكل: **entry section**، وبعدين الـ critical section، وبعدين **exit section**، وبعدين **remainder section**.
- **الـ Requirements**: **الـ mutual exclusion** (واحدة جوه بالكتير)، و**الـ progress** (لو الـ critical section فاضي وفيه حد عايز يدخل، الاختيار مابيتأجلش للأبد، والـ processes اللي في الـ remainder sections بتاعتها مابتشاركش فيه)، و**الـ bounded waiting** (حد أقصى لعدد المرات اللي الباقيين بيدخلوا فيها بعد ما process تطلب وقبل ما تدخل).
- **سلسلة الـ test bank**: الـ bounded waiting بيستلزم الـ progress (لو قريت الـ bounded waiting على إنه "كل طلب بيتوافق عليه في الآخر")، والـ progress بيستلزم إن مفيش deadlock. ومفيش حاجة بتستلزم الـ mutual exclusion.
- **قفل الـ interrupts**: بيشتغل على CPU واحد بس، وماينفعش يتدي لبرامج الـ user (الـ critical section الطويل أو اللي فيه bug بيوقّف الـ scheduling وبيأخّر التعامل مع الـ devices)، ومابيمنعش الـ starvation.
- **الـ Preemptive kernel**: يقدر يعمل preempt في الـ kernel mode، فمحتاج يحمي الـ kernel data، بس ممكن يبقى responsive أكتر وأحسن للـ real-time. **الـ Nonpreemptive kernel**: تقريبًا مفيش فيه races على الـ kernel data على CPU واحد.
- **الـ Solution 1** (`turn`، strict alternation): الـ mutual exclusion آه، والـ progress **لأ**.
- **الـ Solution 2** (ارفع الـ flag، وبعدين استنى): الـ mutual exclusion آه، والـ progress **لأ** (الـ flags الاتنين مرفوعين معناها deadlock).
- **الـ Solution 3** (استنى، وبعدين ارفع الـ flag): الـ mutual exclusion **لأ** (الاتنين ممكن يعدّوا الـ check قبل ما أي واحدة ترفع الـ flag بتاعها).
- **الـ Peterson** (اتنين processes، ومشتركين في `int turn` و`bool flag[2]`): `flag[i] = true; turn = j; while (flag[j] && turn == j);` ... `flag[i] = false;`. الـ Pi بتدخل بس لو `flag[j] == false` أو `turn == i`. بيحقق التلات requirements، والحد بتاعه 1. وهو حل software-based؛ وبيفترض إن الـ loads والـ stores atomic.
- **الـ hardware الحديث** ممكن يعيد ترتيب الـ loads والـ stores المستقلة، فالـ Peterson's solution ممكن يدخّل الـ processes الاتنين؛ والحل بتاع الـ slides هو **memory barrier** (المحاضرة 6).

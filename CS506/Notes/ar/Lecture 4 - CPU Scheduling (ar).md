---
tags: [cs506, c, cpu-scheduling, scheduling-algorithms, round-robin, priority-scheduling, multilevel-queue]
course: "CS506"
lecture: 4
date: 2026-12-16
source: "Lecture 4 CPU Scheduling.pdf"
source_hash: "8252e0051405"
---
# المحاضرة 4: الـ CPU Scheduling

> [!summary] الفكرة في سطر واحد
> الـ **CPU scheduler** بيختار أنهي process من اللي ready تاخد الـ CPU بعد كده، والـ **dispatcher** بيسلّمها الـ CPU. الـ algorithms زي FCFS، وSJF، وSRTF، وRound Robin، والـ priority، والـ multilevel queues كل واحد فيهم بيختار بطريقة مختلفة، وبتقارن بينهم عن طريق إنك ترسم **Gantt chart** وتحسب **الـ waiting time والـ turnaround time والـ response time**.

اللي قبلها: [[Lecture 3 - Threads and Concurrency]] · اللي بعدها: [[Lecture 5 - Synchronization Tools Part 1]] · حل المسائل: [[Lecture 4 - Problem Solving]]

> [!info] المحتوى ده جاي منين
> الأقسام ماشية ورا الـ slides (Chapter 5 في الكتاب)، وأسئلة الـ practice sheet من 1 لـ 37 محلولة في [[Lecture 4 - Problem Solving]]. الإضافات بتغطي الـ cooperative scheduling، والـ convoy effect، والـ processes اللي I/O-bound واللي CPU-bound، وبرنامج C بيحسب الـ waiting time، وإجابات التمارين اللي الـ slides سابتها من غير حل؛ وكل إضافة متوضحة في مكانها، ومعاها تصحيحات الـ slides.

---

## 1. الـ CPU–I/O burst cycle

هو الـ operating system محتاج scheduler أصلًا ليه؟ لو فيه process واحدة بس في الـ memory، الـ CPU بيقعد فاضي كل مرة الـ process دي تستنى الـ disk أو الـ network. الـ **multiprogramming** بيخلي كذا process موجودين في الـ memory، عشان لما واحدة تستنى، واحدة تانية تقدر تستخدم الـ CPU. وكده بتوصل لـ **أقصى CPU utilization**.

ده بيشتغل عشان الـ processes مابتحسبش على طول من غير وقفة. الـ process بتبدّل بين نوعين من الفترات:

- **CPU burst**: مجموعة instructions بتتنفذ على الـ CPU (load، add، store، ...)،
- **I/O burst**: انتظار لعملية I/O (القراية من file، الكتابة في file، ...).

التبديل ده اسمه **CPU–I/O burst cycle**. الـ process بتبدأ بـ CPU burst، وبعدين تستنى I/O، وبعدين تحسب تاني، وهكذا، لحد ما آخر CPU burst يخلص بطلب إنها تنتهي (terminate).

```text
load, store, add, read from file   ->  CPU burst
wait for I/O                       ->  I/O burst
store, increment, write to file    ->  CPU burst
wait for I/O                       ->  I/O burst
...
```

كل CPU burst هو الوحدة اللي الـ scheduler بيتعامل معاها. الـ **burst time** في كل الأمثلة اللي جاية هو طول الـ CPU burst الجاي بتاع الـ process. الـ slides بتقول إن **توزيع أطوال الـ CPU bursts** هو أهم حاجة لما تختار أو تصمم scheduler: لو قست على برامج كتير، هتلاقي أغلب الـ CPU bursts قصيرة، وقليل منهم بس طويل.

**الـ processes اللي I/O-bound واللي CPU-bound** (إضافة من الكتاب). الـ process الـ **I/O-bound**، زي الـ text editor، بتقضي أغلب وقتها مستنية I/O، فعندها **CPU bursts كتير قصيرة**. أما الـ process الـ **CPU-bound**، زي الـ video encoder، فبتحسب لفترات طويلة، فعندها **CPU bursts قليلة طويلة**. الـ scheduler الكويس بيدّي الـ bursts القصيرة الـ CPU بسرعة، عشان الـ processes اللي I/O-bound تقدر تبدأ الـ I/O الجاي بتاعها وتخلي الـ devices مشغولة هي كمان.

---

## 2. الـ CPU scheduler

الـ **CPU scheduler** (هو الـ short-term scheduler اللي في [[Lecture 2 - Processes#7. Schedulers|المحاضرة 2]]) **بيختار process من اللي في الـ ready queue ويدّيها CPU core**. الـ ready queue مش لازم تبقى FIFO queue: على حسب الـ algorithm ممكن تبقى FIFO queue، أو priority queue، أو tree، أو linked list مش مترتبة (إضافة من الكتاب). وأيًا كان الـ structure، الـ entries اللي فيه هي الـ PCBs بتوع الـ processes.

إمتى الـ scheduler لازم ياخد قرار؟ بص على [[Lecture 2 - Processes#3. Process state|الـ process state diagram]]. قرارات الـ scheduling ممكن تحصل عند أربع transitions:

```mermaid
flowchart LR
    N((new)) -->|admitted| R((ready))
    R -->|scheduler dispatch| Ru((running))
    Ru -->|"2: interrupt"| R
    Ru -->|"1: I/O or event wait"| W((waiting))
    W -->|"3: I/O or event completion"| R
    Ru -->|"4: exit"| T((terminated))
```

| الحالة | الـ Transition | مثال | هل الـ scheduler عنده اختيار؟ |
|---|---|---|---|
| 1 | running → waiting | الـ process بتطلب I/O | **لأ**: الـ CPU فاضي، فلازم تتختار process جديدة لو فيه واحدة في الـ ready queue |
| 2 | running → ready | timer interrupt | **آه**: الـ OS ممكن يقلب على process تانية أو يسيب دي تكمّل |
| 3 | waiting → ready | الـ I/O بتاع الـ process خلص | **آه**: الـ OS ممكن يعمل preempt للـ process الشغالة عشان خاطر دي |
| 4 | running → terminated | الـ process بتعمل exit | **لأ**: الـ CPU فاضي، فلازم تتختار process جديدة لو فيه واحدة في الـ ready queue |

في الحالتين 1 و4، الـ process الشغالة بتسيب الـ CPU بنفسها، فالـ scheduler مالوش اختيار في *إنه يعمل* scheduling ولا لأ: لازم يختار process جديدة، لو فيه واحدة في الـ ready queue. أما في الحالتين 2 و3، الـ process الشغالة كان ممكن تكمّل، فالـ scheduler عنده اختيار حقيقي.

### الـ simulator بتاع القرارات

الـ slides بتوري كل حالة في simulator. كل process ليها priority (`pr`)، وفي الـ simulator ده **الرقم الأكبر معناه priority أعلى**:

| الحالة | قبل | بعد |
|---|---|---|
| running → waiting | الـ P1 (pr=10) شغالة؛ والـ ready فيها P2 (9)، وP3 (7)، وP4 (7)، وP5 (1) | الـ P1 بتروح الـ waiting queue؛ والـ P2 (pr=9)، صاحبة أعلى priority في الـ ready، بتتحمّل |
| running → terminated | الـ P4 (pr=7) شغالة؛ والـ ready فيها P1 (4)، وP2 (4)، وP3 (1)، وP5 (3) | الـ P4 بتنتهي؛ والـ P1 (pr=4) بتتحمّل |
| running → ready | الـ P1 (pr=10) شغالة؛ والـ ready فيها P2 (9)، وP3 (1)، وP4 (9)، وP5 (3) | الحالة دي فيها زرارين عشان P1 كان ممكن تكمّل. الـ **preemptive step** بيرجّع P1 للـ ready وبيختار أعلى priority، اللي هي P1 نفسها تاني (10 أكبر من 9)، فـ P1 بتتختار تاني؛ أما الـ **nonpreemptive step** فمابيعملش حاجة، والـ P1 بتكمّل |
| waiting → ready | الـ P3 (pr=5) شغالة؛ والـ ready فيها P1 (4)، وP2 (4)؛ والـ waiting فيها P4 (7)، وP5 (7) | الـ preemptive step: الـ P4 (pr=7) بترجع للـ ready، والـ priority بتاعتها أعلى من P3، فبتاخد الـ CPU؛ والـ P3 بترجع للـ ready جنب P1 وP2، والـ P5 بتفضل في الـ waiting queue |

> [!note] طريقتين للـ priority
> الـ simulator بيعتبر الرقم الأكبر priority أعلى. أما الـ slides بتاعة الـ priority scheduling في القسم 10 فبتستخدم العكس: **أصغر integer هو أعلى priority**. دايمًا اتأكد السؤال بيستخدم أنهي طريقة.

> [!question]- لما P1 بتروح waiting، ليه الـ scheduler مالوش اختيار، وفي حالة running → ready ليه اختيار؟
> لما P1 تستنى I/O ماتقدرش تستخدم الـ CPU، فالـ CPU هيقعد فاضي إلا لو process تانية ready (هنا P2) اتحمّلت. أما في حالة running → ready، فالـ P1 لسه تقدر تشتغل، فالـ scheduler يقدر يعملها preempt أو يسيبها شغالة.

---

## 3. الـ Preemptive والـ nonpreemptive scheduling

- لو الـ scheduling بيحصل **في الحالتين 1 و4 بس**، يبقى الـ scheme ده **nonpreemptive**. أول ما process تاخد الـ CPU، **بتفضل ماسكاه لحد ما تسيبه بنفسها**، يا إما بإنها تنتهي، يا إما بإنها تروح الـ waiting state. الكتاب بيسمي ده كمان **cooperative** scheduling (إضافة من الكتاب): الـ processes بتتعاون وبترجّع الـ CPU بنفسها.
- غير كده (يعني الـ scheduler بيتدخل كمان في الحالتين 2 و3)، يبقى **preemptive**: الـ OS يقدر ياخد الـ CPU من process شغالة.

**تقريبًا كل الـ operating systems الحديثة**، ومنهم Windows، وmacOS، وLinux، وUNIX، بتستخدم **preemptive** scheduling. الـ system الـ nonpreemptive بيسيب process واحدة طويلة أو فيها bug تمسك الـ CPU قد ما هي عايزة.

### الـ Preemption والـ race conditions

الـ preemption ليه تمن: ممكن يعمل **race conditions** لما الـ processes تبقى بتشارك data. افترض إن اتنين processes بيشاركوا data. واحدة منهم وهي بتعدّل فيها اتعملها preempt، والتانية اشتغلت وقرت الـ data، اللي بقت دلوقتي في **inconsistent state** (متعدّلة نصها بس). [[Lecture 2 - Processes#14. Race condition|المحاضرة 2]] ورّت ده بـ shared counter. وChapter 6 (محاضرات الـ synchronization) بيشرح إزاي تمنعه.

> [!warning] الـ Preemptive معناه مين يقدر يوقّف الـ process الشغالة
> الـ scheduler الـ nonpreemptive برضه بيعمل scheduling لما process تعمل block أو exit. الفرق إن الـ scheduler الـ **preemptive** بس هو اللي يقدر ياخد الـ CPU من process لسه تقدر تشتغل (timer بيخلص، أو process بـ priority أعلى بقت ready).

---

## 4. الـ Dispatcher

الـ scheduler بس *بيختار*. الـ **dispatcher** هو الـ module اللي **بيدّي التحكم في الـ CPU للـ process اللي الـ scheduler اختارها**. وده فيه:

1. **تبديل الـ context**: حفظ الـ state بتاعة الـ process القديمة في الـ PCB بتاعها، وتحميل الـ state بتاعة الجديدة من الـ PCB بتاعها (الـ [[Lecture 2 - Processes#9. Context switch|context switch]])،
2. **التحويل لـ user mode** (إضافة من الكتاب؛ الـ slides سايبة الخطوة دي)، عشان الـ dispatcher شغال في الـ kernel mode والـ process بتشتغل في الـ user mode،
3. **النط للمكان الصح في الـ user program** عشان يكمّله، يعني تحميل الـ program counter المحفوظ بتاعه.

الـ **dispatch latency** هي الوقت اللي الـ dispatcher بياخده عشان **يوقّف process ويشغّل تانية**:

```mermaid
flowchart TB
    A["P0 executing"] --> B["save state into PCB0"]
    B --> C["restore state from PCB1"]
    C --> D["P1 executing"]
```

الـ dispatch latency بتبدأ من اللحظة اللي P0 بتقف فيها لحد ما P1 تبدأ تشتغل. الشكل اللي في الـ slide بيوري الشغل اللي في النص على إنه حفظ الـ state بتاعة P0 واسترجاع الـ state بتاعة P1، وده اللي سؤال Q5 في الـ test bank بيسأل عنه؛ والتحويل لـ user mode والنط لكود P1 جزء من نفس عملية التسليم. وطول ما P0 أو P1 بتتنفذ، الـ system بيعمل شغل مفيد. الـ dispatcher بيشتغل مع كل switch، فلازم يبقى سريع على قد ما يقدر.

### الـ Scheduler في مقابل الـ dispatcher

الـ simulator بتاع الـ slides بيقسم الـ switch الواحد للشغلانتين دول. من P1 لـ P5 متسجلين في الـ ready queue، والـ CPU context panel لسه شايل P5، اللي هي آخر process اشتغلت:

| الخطوة | الزرار | اللي بيحصل | الـ Dispatcher latency اللي ظاهرة |
|---|---|---|---|
| 1 | Scheduler: Select Process | "CPU Scheduler selects P1 to enter CPU"؛ والـ CPU context لسه بيوري Process ID قيمته P5 | 0 ms |
| 2 | Dispatcher: Context Switch | "Saving old context and loading new one..." | 320 ms (لسه شغالة) |
| 3 | (الـ switch خلص) | "Dispatcher loaded context of P1"؛ والـ P1 على الـ CPU، والـ context بيوري P1 | 800 ms (خلصت) |

الـ latency في الـ simulator متبطّأة عشان تقدر تتفرج عليها. على system حقيقي، الـ context switch بياخد كام microsecond.

| | الـ CPU scheduler | الـ Dispatcher |
|---|---|---|
| الشغلانة | بيقرر **أنهي** process من اللي ready تشتغل بعد كده | **بيدّي** الـ process دي الـ CPU |
| الشغل | بيشغّل الـ scheduling algorithm (FCFS، وSJF، وRR، ...) | الـ context switch، والتحويل لـ user mode، والنط للبرنامج |
| التكلفة بتتقاس كـ | (مابيتحسبش وقته لوحده) | الـ dispatch latency |

---

## 5. معايير الـ scheduling

عشان تقارن بين الـ algorithms محتاج مقاييس. الـ slides بتذكر خمسة:

| المعيار | معناه | الهدف |
|---|---|---|
| **الـ CPU utilization** | تخلي الـ CPU مشغول على قد ما تقدر | تكبّرها |
| **الـ Throughput** | عدد الـ processes اللي **بتخلص** تنفيذها في وحدة الوقت | تكبّره |
| **الـ Turnaround time** | الوقت اللي process معينة بتاخده عشان تتنفذ، من وصولها لحد ما تخلص | تصغّره |
| **الـ Waiting time** | مجموع الوقت اللي الـ process بتقضيه **مستنية في الـ ready queue** | تصغّره |
| **الـ Response time** | الوقت من لحظة ما الـ request اتبعت لحد ما **أول response** يطلع | تصغّره |

في تمارين المحاضرة دي، كل process ليها **arrival time** و**burst time**، وبتحسب الأوقات لكل process من الـ Gantt chart:

```text
turnaround time = completion time - arrival time
waiting time    = turnaround time - burst time
response time   = time it first gets the CPU - arrival time
```

قانون الـ waiting time ده شغال عشان الـ process اللي وصلت ولسه ماخلصتش يا إما شغالة يا إما مستنية في الـ ready queue (الأمثلة دي فيها CPU burst واحد لكل process، فمفيش انتظار لـ I/O). لما تطرح الوقت اللي اشتغلته، يفضل الوقت اللي استنته، حتى لو استنت على كذا حتة. وفي التمارين اللي فيها burst واحد دي، اللحظة اللي الـ process بتاخد فيها الـ CPU لأول مرة هي اللي بتتحسب "أول response".

أنهي معيار أهم ده بيعتمد على مين اللي بيسأل:

- **الـ process المعينة** بيهمها أكتر الـ **turnaround time** بتاعها: قد إيه لحد ما شغلها يخلص.
- الـ **interactive system** (فيه user قاعد على الـ keyboard) بيهمه أكتر الـ **response time**: قد إيه بسرعة الـ user بيشوف حاجة بتحصل. والكتاب بيضيف إن في الـ interactive systems ساعات بيبقى أهم إنك تصغّر الـ **variance** في الـ response time من إنك تصغّر المتوسط: الـ system اللي دايمًا بيرد في نفس الوقت تقريبًا بيبقى إحساسه أحسن من واحد غالبًا سريع بس ساعات بيهنج.
- الـ **batch system** بيهمه الـ **throughput** والـ CPU utilization.

---

## 6. الـ First-Come, First-Served (FCFS)

أبسط algorithm: الـ process اللي **تطلب الـ CPU الأول تاخده الأول**. الـ ready queue عبارة عن FIFO queue؛ الـ process الجديدة بتدخل عند الـ tail، والـ scheduler بياخد من الـ head. والـ FCFS بيكون **nonpreemptive**: أول ما process تاخد الـ CPU، بتفضل ماسكاه لحد ما تخلص الـ burst بتاعها أو تعمل block.

**إزاي تقرا Gantt chart.** كل مربع هو فترة process واحدة ماسكة فيها الـ CPU، والأرقام اللي تحت هي الأوقات اللي مربع بيخلص فيها واللي بعده بيبدأ. الـ completion time بتاع الـ process هو الحافة اليمين لآخر مربع ليها، وأول مرة اشتغلت فيها هي الحافة الشمال لأول مربع ليها.

**مثال 1.** تلات processes بيوصلوا عند الوقت 0 بالترتيب P1، وP2، وP3:

| الـ Process | الـ Burst time |
|---|---|
| P1 | 24 |
| P2 | 3 |
| P3 | 3 |

```text
|           P1           | P2 | P3 |
0                        24   27   30
```

| الـ Process | الـ Waiting time |
|---|---|
| P1 | 0 |
| P2 | 24 |
| P3 | 27 |
| **المتوسط** | (0 + 24 + 27) / 3 = **17** |

لما كل process توصل عند 0 وتشتغل من غير preemption، الـ waiting time بتاع كل واحدة هو ببساطة وقت بدايتها. والقانون بيوافق: الـ P2 الـ turnaround بتاعها 27 - 0 = 27، فالـ waiting = 27 - 3 = 24.

**مثال 2.** نفس الـ processes، بس واصلين بالترتيب P2، وP3، وP1:

```text
| P2 | P3 |           P1           |
0    3    6                        30
```

الـ Waiting times: الـ P1 = 6، والـ P2 = 0، والـ P3 = 3. المتوسط = (6 + 0 + 3) / 3 = **3**، أحسن بكتير من 17.

الفرق الوحيد هو الترتيب. في مثال 1، فيه اتنين processes قصيرين قاعدين ورا واحدة طويلة. ده اسمه **convoy effect** (إضافة من الكتاب): الـ processes القصيرة بتستنى ورا process واحدة طويلة، زي العربيات اللي محبوسة ورا تريلا بطيئة. ولما الـ process الـ CPU-bound تبقى ماسكة الـ CPU، كل الـ processes اللي I/O-bound بتتكوّم في الـ ready queue والـ I/O devices قاعدة فاضية.

> [!tip] الـ jobs القصيرة الأول بتقلل المتوسط
> كل process بتشتغل بتضيف الـ burst time بتاعها على الـ waiting time بتاع كل اللي وراها. لو حطيت الـ 24 الأول، بتخلي اتنين processes يستنوها؛ لو حطيتها في الآخر، محدش بيستناها. الملاحظة دي هي الفكرة كلها ورا الـ SJF في القسم الجاي.

### برنامج C بيحسب الـ waiting time (إضافة مننا)

في ترتيب nonpreemptive زي الـ FCFS، الحسبة ميكانيكية. البرنامج ده بيمشي على الـ processes بتوع مثال 1 (الـ P1، والـ P2، والـ P3، والـ bursts بتاعتهم 24، و3، و3) بالترتيب، وبيطبّق القوانين اللي في القسم 5:

```c
#include <stdio.h>

int main(void) {
    const char *name[] = {"P1", "P2", "P3"};
    int arrival[] = {0, 0, 0};
    int burst[]   = {24, 3, 3};
    int n = 3, clock = 0, total_wait = 0;

    for (int i = 0; i < n; i++) {
        int start = clock > arrival[i] ? clock : arrival[i];  /* CPU may idle until arrival */
        int finish = start + burst[i];                        /* runs to completion */
        int turnaround = finish - arrival[i];
        int wait = turnaround - burst[i];
        printf("%s: waiting %2d, turnaround %2d\n", name[i], wait, turnaround);
        total_wait += wait;
        clock = finish;
    }
    printf("average waiting time = %.2f\n", (double)total_wait / n);
    return 0;
}
```

```text
P1: waiting  0, turnaround 24
P2: waiting 24, turnaround 27
P3: waiting 27, turnaround 30
average waiting time = 17.00
```

بيطبع نفس الأرقام اللي في جدول مثال 1. وسطر الـ `start` كمان بيتعامل مع الـ process اللي بتوصل بعد ما الـ CPU يكون فضي: بتبدأ عند الـ arrival time بتاعها، مش عند `clock`.

---

## 7. الـ Shortest-Job-First (SJF)

الـ SJF بيربط بكل process **طول الـ CPU burst الجاي بتاعها**، وبيدّي الـ CPU للـ process اللي الـ burst بتاعها **الأقصر**. ولو فيه تعادل، بيتحل بالـ FCFS. الـ slides ساعات بتسميه **SJN** (shortest job next)؛ وهو نفس الـ algorithm.

**مثال.** أربع processes بيوصلوا عند الوقت 0:

| الـ Process | الـ Burst time |
|---|---|
| P1 | 6 |
| P2 | 8 |
| P3 | 7 |
| P4 | 3 |

رتّبهم حسب الـ burst: الـ P4 (3)، والـ P1 (6)، والـ P3 (7)، والـ P2 (8).

```text
| P4 |    P1   |    P3    |     P2     |
0    3         9          16           24
```

| الـ Process | بتبدأ عند | الـ Waiting time |
|---|---|---|
| P1 | 3 | 3 |
| P2 | 16 | 16 |
| P3 | 9 | 9 |
| P4 | 0 | 0 |
| **المتوسط** | | (3 + 16 + 9 + 0) / 4 = **7** |

للمقارنة، الـ FCFS بالترتيب P1، وP2، وP3، وP4 كان هيدّي (0 + 6 + 14 + 21) / 4 = 10.25.

**الـ SJF هو الـ optimal**: لما كل الـ processes تبقى موجودة مع بعض، بيدّي **أقل average waiting time** للمجموعة دي. لما تقدّم process قصيرة قبل واحدة طويلة، الـ wait بتاع القصيرة بيقل بأكتر ما الـ wait بتاع الطويلة بيزيد، فأي ترتيب مش الأقصر الأول ممكن يتحسّن. وعشان الـ bursts ثابتة، نفس الترتيب ده بيدّي كمان أقل average turnaround time. ولما الـ processes توصل في أوقات مختلفة، الـ SJF الـ nonpreemptive ممكن النسخة الـ preemptive بتاعته تغلبه (القسم 8).

المشكلة إن الـ scheduler مايقدرش يعرف طول الـ CPU burst الجاي مقدمًا (إضافة من الكتاب). الـ systems الحقيقية **بتتوقعه** من أطوال الـ bursts اللي فاتت بتاعة الـ process، وغالبًا بـ exponential average بيدّي الـ bursts الأحدث وزن أكبر. فالـ SJF في الحقيقة هو المقياس اللي الـ algorithms التانية بتتقاس عليه أكتر ما هو algorithm بيتستخدم بالظبط زي ما هو مكتوب.

> [!warning] الـ Optimal بس في الـ average waiting time
> الـ SJF بيصغّر الـ waiting time *المتوسط*. ممكن يخلي process طويلة تستنى للأبد لو الـ processes القصيرة فضلت توصل (ده الـ **starvation**، اللي في القسم 10)، ومابيدّيش أحسن response time للـ interactive users.

---

## 8. الـ Shortest-Remaining-Time-First (SRTF)

الـ SJF ممكن يبقى nonpreemptive أو preemptive. **النسخة الـ preemptive** اسمها **shortest-remaining-time-first** (SRTF، أو SRT). **كل ما process جديدة توصل للـ ready queue**، القرار بيتاخد من الأول: لو الـ burst بتاع الجديدة أقصر من **الباقي** من الـ burst بتاع الـ process الشغالة، الـ process الشغالة بيتعملها preempt. والـ scheduler كمان بيختار process جديدة لما الشغالة **تخلص** الـ burst بتاعها.

**مثال.** المرة دي الـ processes بيوصلوا في أوقات مختلفة:

| الـ Process | الـ Arrival time | الـ Burst time |
|---|---|---|
| P1 | 0 | 8 |
| P2 | 1 | 4 |
| P3 | 2 | 9 |
| P4 | 3 | 5 |

| الوقت | اللي حصل | الأوقات الباقية (P1، P2، P3، P4) | اللي هتشتغل بعد كده |
|---|---|---|---|
| 0 | الـ P1 وصلت | 8, -, -, - | P1 |
| 1 | الـ P2 وصلت؛ و4 أقل من الـ 7 الباقيين لـ P1 | 7, 4, -, - | **P2** (الـ P1 اتعملها preempt) |
| 2 | الـ P3 وصلت؛ و9 أكبر من الـ 3 الباقيين لـ P2 | 7, 3, 9, - | P2 |
| 3 | الـ P4 وصلت؛ و5 أكبر من الـ 2 الباقيين لـ P2 | 7, 2, 9, 5 | P2 |
| 5 | الـ P2 خلصت | 7, 0, 9, 5 | **P4** (الـ 5 هي الأقصر) |
| 10 | الـ P4 خلصت | 7, 0, 9, 0 | **P1** (الـ 7 أقل من 9) |
| 17 | الـ P1 خلصت | 0, 0, 9, 0 | P3 |
| 26 | الـ P3 خلصت | | |

```text
| P1 |  P2  |   P4   |    P1    |      P3      |
0    1      5        10         17             26
```

| الـ Process | الـ Completion | الـ Turnaround | الـ Waiting = turnaround - burst |
|---|---|---|---|
| P1 | 17 | 17 - 0 = 17 | 17 - 8 = 9 |
| P2 | 5 | 5 - 1 = 4 | 4 - 4 = 0 |
| P3 | 26 | 26 - 2 = 24 | 24 - 9 = 15 |
| P4 | 10 | 10 - 3 = 7 | 7 - 5 = 2 |
| **المتوسط** | | | 26 / 4 = **6.5** |

الـ slides بتكتب نفس المجموع كده: [(10 - 1) + (1 - 1) + (17 - 2) + (5 - 3)] / 4: الـ P1 بتستنى من 1 لـ 10، وكل process تانية بتستنى من وقت وصولها لحد ما تبدأ.

### هل الـ SRTF أكتر optimal من الـ SJF؟

الـ slides سايبة السؤال ده مفتوح. شغّل الـ SJF الـ **nonpreemptive** على نفس الأربع processes: عند الوقت 0 مفيش غير P1، فبتشتغل لحد 8؛ وبعدين الأقصر هي P2 (من 8 لـ 12)، وبعدها P4 (من 12 لـ 17)، وبعدها P3 (من 17 لـ 26).

```text
|     P1     |  P2  |   P4   |      P3      |
0            8      12       17             26
```

الـ Waiting times: الـ P1 = 0، والـ P2 = 8 - 1 = 7، والـ P4 = 12 - 3 = 9، والـ P3 = 17 - 2 = 15. المتوسط = 31 / 4 = **7.75**، أوحش من الـ 6.5 بتاعة الـ SRTF.

فـ **آه، لما الـ processes توصل في أوقات مختلفة** (لو تجاهلت تكلفة الـ context switches، المتوسط بتاع الـ SRTF عمره ما بيبقى أوحش من بتاع الـ SJF الـ nonpreemptive، وهنا أحسن منه): الـ SJF الـ nonpreemptive يقدر يختار بس من الـ processes اللي موجودة أصلًا، وأول ما يبدأ job طويل، الـ job القصير اللي يوصل بعدها بلحظة لازم يستنى. والـ SRTF بيصلّح ده بالـ preemption. ولما كل الـ processes توصل مع بعض، الاتنين بيطلّعوا نفس الـ schedule. وفي الواقع الـ SRTF بيدفع التمن في context switches أكتر.

> [!question]- اعمل trace: في المثال ده، ليه P4 مابتعملش preempt لـ P2 لما توصل عند الوقت 3؟
> الـ P4 محتاجة 5، والـ P2 فاضل لها 2 بس (اشتغلت من 1 لـ 3 من الـ 4 بتوعها). الـ SRTF بيقارن الجديدة بالوقت **الباقي** للـ process الشغالة، مش بالـ burst الأصلي بتاعها، و5 أكبر من 2.

---

## 9. الـ Round Robin (RR)

الـ FCFS والـ SJF بيسيبوا الـ process تشتغل لحد ما تخلص الـ burst بتاعها، وده وحش للـ interactive users. الـ **Round Robin** معمول عشان الـ **time-sharing**: كل process بتاخد وحدة صغيرة من وقت الـ CPU، اسمها الـ **time quantum** (ورمزه `q`) (وبيتقال عليه كمان time slice)، وعادة بيبقى **من 10 لـ 100 millisecond**. بعد ما الـ `q` يخلص، الـ process **بيتعملها preempt وبتتحط في آخر الـ ready queue**. والـ **timer interrupt** اللي بييجي كل quantum بيدّي الـ OS فرصة يعمل schedule للـ process اللي بعدها. ولو الـ burst بتاع الـ process خلص قبل الـ quantum، بتسيب الـ CPU على طول.

لو عندك processes قادرين يشتغلوا (runnable) عددهم `n` في المجموع (ومنهم الشغالة) والـ quantum قيمته `q`، كل process بتفضل runnable بتاخد **1/n من وقت الـ CPU**، على حتت كل واحدة فيها `q` وحدة وقت على الأكتر. ولو تجاهلت الـ dispatch overhead، **مفيش process بتستنى أكتر من (n - 1)q وحدة وقت** للدور الجاي بتاعها: في أوحش حالة بتستنى كل واحدة من الـ n - 1 processes التانيين تستخدم quantum كامل. الحد ده هو السبب إن الـ RR بيدّي **response time** كويس: كل process بتاخد الـ CPU بسرعة، مع إن إنها تاخد الـ CPU ده لوحده مش معناه إن البرنامج طلّع الـ response بتاعه خلاص.

**مثال بـ q = 4.** الـ P1 (burst 24)، والـ P2 (3)، والـ P3 (3) بيوصلوا عند الوقت 0:

```text
| P1 | P2 | P3 | P1 | P1 | P1 | P1 | P1 |
0    4    7    10   14   18   22   26   30
```

الـ P1 بتستخدم أول quantum بتاعها (من 0 لـ 4) وبتروح ورا. الـ P2 محتاجة 3 بس، فبتخلص عند 7 من غير ما تستخدم الـ quantum كله، والـ P3 بتخلص عند 10. ومن ساعتها الـ P1 لوحدها وبتاخد quantum ورا التاني.

| الـ Process | الـ Completion | الـ Waiting time |
|---|---|---|
| P1 | 30 | 30 - 24 = 6 |
| P2 | 7 | 4 |
| P3 | 10 | 7 |
| **المتوسط** | | 17 / 3 ≈ **5.67** (إضافة مننا؛ الـ slides بتقف عند الـ chart) |

قارنه بالـ 17 بتاعة الـ FCFS لنفس الـ processes. الـ RR في العادي بيبقى عنده **average turnaround أعلى من الـ SJF، بس response أحسن**.

> [!note] مين يدخل الأول لما quantum يخلص في نفس اللحظة اللي process بتوصل فيها؟
> كل الأمثلة اللي في الـ slides بتوصل عند الوقت 0، فالموقف ده مابيحصلش. الـ convention المعتاد في الامتحانات إن الـ process اللي لسه واصلة بتدخل الـ queue **قبل** اللي اتعملها preempt. قول الـ convention اللي بتستخدمه وانت بتعمل trace.

### اختيار الـ time quantum

حجم الـ quantum هو اللي بيحدد الـ RR هيتصرف إزاي:

- **الـ q كبير**: مفيش process بتخلّص الـ quantum بتاعها أبدًا، فالـ RR بيبقى **FIFO (FCFS)**.
- **الـ q صغير**: الـ processes بتاخد أدوار قصيرة جدًا. وفي الحد الأقصى (الكتاب بيسميه **processor sharing**) كل واحدة من الـ processes اللي عددهم `n` بتبان كأن ليها processor خاص بيها شغال بـ 1/n من السرعة الحقيقية. بس كل دور بيكلّف context switch.

الـ slides بتوضح التكلفة بـ process واحدة محتاجة 10 وحدات وقت. الشكل بيسمّي كل مكان الـ quantum بيخلص فيه قبل ما الـ burst يخلص **context switch**، فالعدد هو عدد مرات انتهاء الـ quantum قبل الـ completion، يعني `ceil(10 / q) - 1` (والـ `ceil` بتقرّب لفوق):

| الـ Quantum | الـ Context switches |
|---|---|
| 12 | 0 |
| 6 | 1 |
| 1 | 9 |

لو فيه process واحدة بس، الـ OS ببساطة هيرجّع الـ CPU لنفس الـ process عند كل انتهاء؛ والشكل بيعدّ النقط دي عشان لو فيه processes تانية ready، كل واحدة فيهم بتبقى switch لـ process مختلفة. فـ **الـ q لازم يبقى كبير بالنسبة لوقت الـ context switch**، وإلا الـ overhead هيبقى عالي جدًا: لو الـ context switch بيكلّف قد الـ quantum، نص وقت الـ CPU هيروح في التبديل. وفي الواقع الـ q بيبقى **من 10 لـ 100 millisecond** والـ context switch بياخد **أقل من 10 microseconds**، فالـ overhead بيفضل أقل من 1% بكتير.

> [!question]- لو q = 4 ومعاك الـ process اللي الـ burst بتاعها 10 اللي فوق، القاعدة بتاعة الشكل بتعدّ كام context switch؟
> الـ process بتشتغل 4 + 4 + 2، فالـ quantum بيخلص مرتين قبل ما هي تخلص: **2** context switches بعدّ الشكل، يعني `ceil(10 / 4) - 1 = 3 - 1 = 2`.

---

## 10. الـ Priority scheduling

كل process بيترتبط بيها **priority number** (عبارة عن integer)، والـ CPU بيروح للـ process اللي ليها **أعلى priority**. وفي الـ slides (والكتاب)، **أصغر integer هو أعلى priority**. والـ processes اللي ليها نفس الـ priority بتتعمل schedule بترتيب **FCFS** (إضافة من الكتاب، ومستخدمة في سؤال Q37 في الـ sheet).

الـ priority scheduling ليه الشكلين:

- **Nonpreemptive**: الـ process اللي توصل بـ priority أعلى بتستنى لحد ما الشغالة تخلص الـ burst بتاعها.
- **Preemptive**: الـ process اللي توصل بـ priority أعلى بتاخد الـ CPU على طول.

الـ SJF حالة خاصة من الـ priority scheduling (إضافة من الكتاب): الـ priority هي الـ CPU burst الجاي المتوقع، فأقصر burst ليه أعلى priority.

### الـ Starvation والـ aging

**المشكلة** هي الـ **starvation** (وبيتقال عليه كمان **indefinite blocking**): الـ process اللي الـ priority بتاعتها واطية ممكن **عمرها ما تتنفذ** لو الـ processes اللي الـ priority بتاعتها أعلى فضلت توصل. و**الحل** هو الـ **aging**: مع مرور الوقت، **زوّد الـ priority** بتاعة الـ process اللي بقالها مستنية. وفي الآخر حتى الـ process اللي ليها أوطى priority بتبقى الأعلى وبتشتغل.

### مثال: nonpreemptive

الخمس processes كلهم بيوصلوا عند الوقت 0:

| الـ Process | الـ Burst time | الـ Priority |
|---|---|---|
| P1 | 10 | 3 |
| P2 | 1 | 1 |
| P3 | 2 | 4 |
| P4 | 1 | 5 |
| P5 | 5 | 2 |

رتّب حسب الـ priority (الـ 1 الأول): الـ P2، والـ P5، والـ P1، والـ P3، والـ P4.

```text
| P2 |   P5   |       P1      | P3 | P4 |
0    1        6               16   18   19
```

الـ Waiting times: الـ P1 = 6، والـ P2 = 0، والـ P3 = 16، والـ P4 = 18، والـ P5 = 1. المتوسط = 41 / 5 = **8.2**.

### مثال: preemptive

المرة دي الـ processes بيوصلوا في أوقات مختلفة:

| الـ Process | الـ Burst time | الـ Priority | الـ Arrival time |
|---|---|---|---|
| P1 | 10 | 3 | 0 |
| P2 | 1 | 1 | 2 |
| P3 | 2 | 4 | 3 |
| P4 | 1 | 5 | 5 |
| P5 | 5 | 2 | 7 |

| الوقت | اللي حصل | اللي هتشتغل بعد كده |
|---|---|---|
| 0 | الـ P1 وصلت (مفيش process غيرها) | P1 |
| 2 | الـ P2 وصلت بـ priority قيمتها 1، أحسن من الـ 3 بتاعة P1 | **P2** (الـ P1 اتعملها preempt) |
| 3 | الـ P2 خلصت؛ والـ P3 وصلت بـ priority قيمتها 4، أوحش من الـ 3 بتاعة P1 | P1 |
| 5 | الـ P4 وصلت بـ priority قيمتها 5 | الـ P1 بتكمّل |
| 7 | الـ P5 وصلت بـ priority قيمتها 2، أحسن من الـ 3 بتاعة P1 | **P5** (الـ P1 اتعملها preempt، وخلّصت 6 من الـ 10 بتوعها) |
| 12 | الـ P5 خلصت | الـ P1 (فاضل لها 4) |
| 16 | الـ P1 خلصت | الـ P3 (الـ priority بتاعتها 4) |
| 18 | الـ P3 خلصت | P4 |
| 19 | الـ P4 خلصت | |

```text
| P1 | P2 |  P1  |   P5   |  P1  | P3 | P4 |
0    2    3      7        12     16   18   19
```

الـ slides بترسم الـ run بتاعة P1 من 3 لـ 7 على شكل كذا مربع، وفيه علامة عند 5 (وصول P4)؛ والـ P1 شغالة طول الوقت ده، عشان لا P3 ولا P4 الـ priority بتاعتهم أعلى منها.

الـ slides سايبة الـ average waiting time كـ "??". ولو استخدمت waiting = completion - arrival - burst:

| الـ Process | الـ Completion | الـ Waiting |
|---|---|---|
| P1 | 16 | 16 - 0 - 10 = 6 |
| P2 | 3 | 3 - 2 - 1 = 0 |
| P3 | 18 | 18 - 3 - 2 = 13 |
| P4 | 19 | 19 - 5 - 1 = 13 |
| P5 | 12 | 12 - 7 - 5 = 0 |
| **المتوسط** | | 32 / 5 = **6.4** |

> [!warning] اتأكد من اتجاه الـ priority قبل ما تعمل trace
> "أعلى priority" معناها **أصغر رقم** في الـ slides دي، فالـ priority اللي قيمتها 1 بتغلب اللي قيمتها 3. والـ simulator اللي في القسم 2 استخدم الاتجاه العكسي. لو قريتها بالعكس، الـ Gantt chart كله هيتقلب.

---

## 11. الـ Priority scheduling مع الـ Round Robin

الـ priority scheduling العادي بيخدم الـ processes اللي ليها نفس الـ priority بترتيب FCFS، فـ process واحدة طويلة ممكن تعطّل كل اللي في نفس المستوى بتاعها. النسخة دي **بتشغّل الـ process اللي ليها أعلى priority، والـ processes اللي ليها نفس الـ priority بتشتغل round-robin**.

**مثال بـ q = 2**، وكلهم واصلين عند الوقت 0:

| الـ Process | الـ Burst time | الـ Priority |
|---|---|---|
| P1 | 4 | 3 |
| P2 | 5 | 2 |
| P3 | 8 | 2 |
| P4 | 7 | 1 |
| P5 | 3 | 3 |

1. الـ P4 الـ priority بتاعتها 1 ولوحدها في المستوى ده، فبتشتغل لحد ما تخلص (من 0 لـ 7). وعشان هي لوحدها، مابيتعملهاش preempt بعد الـ quantum بتاعها.
2. الـ P2 والـ P3 ليهم نفس الـ priority اللي هي 2، وبيتبادلوا بـ quanta كل واحد فيهم 2: الـ P2 من 7 لـ 9، والـ P3 من 9 لـ 11، والـ P2 من 11 لـ 13، والـ P3 من 13 لـ 15، والـ P2 من 15 لـ 16 (آخر وحدة ليها)، وبعدين الـ P3 لوحدها من 16 لـ 20.
3. الـ P1 والـ P5 ليهم نفس الـ priority اللي هي 3: الـ P1 من 20 لـ 22، والـ P5 من 22 لـ 24، والـ P1 من 24 لـ 26، والـ P5 من 26 لـ 27.

```text
|   P4  | P2 | P3 | P2 | P3 | P2 | P3 | P1 | P5 | P1 | P5 |
0       7    9    11   13   15   16   20   22   24   26   27
```

الـ slides بتقف عند الـ chart. والـ waiting times (إضافة مننا) هي: الـ P1 = 26 - 4 = 22، والـ P2 = 16 - 5 = 11، والـ P3 = 20 - 8 = 12، والـ P4 = 0، والـ P5 = 27 - 3 = 24، يعني المتوسط 69 / 5 = **13.8**.

> [!question]- اعمل trace: عند الوقت 16، الـ P2 لسه خالصة. ليه P3 بتشتغل من 16 لـ 20 من غير ما تقف، مع إن q = 2؟
> الـ P3 هي الـ process الوحيدة اللي فاضلة في الـ priority اللي قيمتها 2، والـ P1 والـ P5 (الـ priority بتاعتهم 3) مايقدروش يشتغلوا طول ما فيه process بـ priority قيمتها 2 لسه ready. ولما الـ quantum بتاعها يخلص، مفيش حد بنفس الـ priority تلف عليه، فبتفضل ماسكة الـ CPU لحد ما الـ 4 وحدات الباقيين بتوعها يخلصوا.

---

## 12. الـ Multilevel queue

الأنواع المختلفة من الـ processes محتاجة معاملة مختلفة: الـ interactive editor محتاج response سريع، أما الـ batch job اللي بيشتغل بالليل فكل اللي محتاجه إنه يخلص. الـ **multilevel queue** بتتعامل مع ده عن طريق إنها **تقسم الـ ready queue لـ queues منفصلة**، مثلًا:

- الـ processes الـ **foreground** (الـ interactive)،
- الـ processes الـ **background** (الـ batch).

كل **process بتتحط بشكل دائم في queue واحدة**، غالبًا على حسب نوعها، و**كل queue ليها scheduling algorithm خاص بيها**، مثلًا:

- الـ foreground: **RR**، عشان الـ response time،
- الـ background: **FCFS**، عشان محدش قاعد مستني قدام الشاشة.

وبعد كده **لازم يحصل scheduling كمان بين الـ queues**. الـ slides بتدّي طريقتين:

- **Fixed priority**: اخدم كل الـ processes اللي في الـ foreground queue، وبعدين اللي في الـ background queue. الـ process الـ background مابتشتغلش غير لما الـ foreground queue تبقى فاضية، ففيه **احتمال starvation**.
- **Time slice**: كل queue بتاخد نسبة معينة من وقت الـ CPU توزعها على الـ processes بتوعها، مثلًا **80% للـ foreground بالـ RR** و**20% للـ background بالـ FCFS**.

المثال الأكبر اللي في الكتاب (إضافة من الكتاب، ومستخدم في سؤال Q19 في الـ sheet) فيه أربع queues بترتيب fixed priority: الـ **real-time processes** (الأعلى)، والـ system processes، والـ interactive processes، والـ batch processes (الأوطى).

---

## 13. الـ Multilevel feedback queue

في الـ multilevel queue العادية الـ process عمرها ما تقدر تغيّر الـ queue بتاعتها. الـ **multilevel feedback queue** بتسمح للـ processes إنها **تتنقل بين الـ queues** على حسب تصرفها. الـ process اللي بتستخدم وقت CPU كتير بتتنقل لـ queue الـ priority بتاعتها أوطى، فالـ processes اللي I/O-bound والـ interactive، بالـ CPU bursts القصيرة بتاعتهم، بيفضلوا في الـ queues اللي الـ priority بتاعتها أعلى. وده بيخليها أعم scheduling algorithm، وكمان أعقدهم في الـ configuration: لازم تختار عدد الـ queues، والـ algorithm بتاع كل queue، والقواعد اللي بتطلّع وتنزّل بيها الـ processes.

الـ slides مخلية العنوان "Multilevel Queue" للمثال اللي جاي، بس الـ processes بتتنقل من queue لـ queue، فهو اللي الكتاب بيسميه **multilevel feedback queue**. أما الـ multilevel queue العادية اللي في القسم 12 فبتخلي كل process في queue واحدة بشكل دائم.

مثال الـ slides فيه تلات queues:

- الـ **Q0**: الـ RR بـ time quantum قيمته **8 ms**،
- الـ **Q1**: الـ RR بـ time quantum قيمته **16 ms**،
- الـ **Q2**: الـ **FCFS**.

```mermaid
flowchart TB
    In(["new process"]) --> Q0["Q0: RR, quantum = 8"]
    Q0 -->|"finishes within 8 ms"| D0(["done"])
    Q0 -->|"still not finished after 8 ms"| Q1["Q1: RR, quantum = 16"]
    Q1 -->|"finishes within 16 more ms"| D1(["done"])
    Q1 -->|"still not finished after 16 more ms"| Q2["Q2: FCFS"]
    Q2 -->|"runs to completion"| D2(["done"])
```

القواعد:

1. الـ **process الجديدة بتدخل Q0**، اللي بتتخدم بالـ RR. ولما تاخد الـ CPU، بتاخد **8 ms**.
2. لو **ماخلصتش في الـ 8 ms**، **بتتنقل لـ Q1**.
3. في Q1 بتتخدم بالـ RR تاني وبتاخد **16 ms زيادة**.
4. لو **لسه ماخلصتش**، بيتعملها preempt و**بتتنقل لـ Q2**، اللي بتشتغل فيها FCFS.

بين الـ queues، الـ slides بتستخدم "fixed priority, non-preemptive": في الـ trace اللي على core واحد، الـ Q1 مابتشتغلش غير لما Q0 تبقى فاضية، والـ Q2 بس لما Q0 وQ1 يبقوا فاضيين. والـ nonpreemptive هنا معناه إن الـ process اللي توصل في queue أعلى مابتقاطعش الـ process الشغالة؛ بس الـ process الشغالة برضه بتسيب الـ CPU لما الـ quantum بتاعها يخلص. (النسخة اللي في الكتاب preemptive: الـ process اللي توصل في Q0 كانت هتعمل preempt للـ process اللي من Q1 على طول. وفي أمثلة الـ slides كل process بتوصل في أول كام millisecond، فالنسختين بيطلّعوا نفس الـ chart.)

### مثال محلول على single-core processor

| الـ Process | الـ Arrival time | الـ Burst time |
|---|---|---|
| P1 | 0 | 7 |
| P2 | 1 | 60 |
| P3 | 2 | 20 |
| P4 | 3 | 40 |

عمود "الباقي" بيتابع الـ burst بتاع كل process زي ما الـ slides بتعمل، وبيشطب القيمة القديمة في كل خطوة:

| الوقت | الـ Queue | اللي بتشتغل | ليه | الباقي (P1، P2، P3، P4) |
|---|---|---|---|---|
| من 0 لـ 7 | Q0 | P1 | الـ P1 محتاجة 7 بس وده أقل من 8، فبتخلص في Q0 | 0, 60, 20, 40 |
| من 7 لـ 15 | Q0 | P2 | بتستخدم الـ 8 ms كاملين، وبتتنقل لـ Q1 | 0, 52, 20, 40 |
| من 15 لـ 23 | Q0 | P3 | بتستخدم الـ 8 ms كاملين، وبتتنقل لـ Q1 | 0, 52, 12, 40 |
| من 23 لـ 31 | Q0 | P4 | بتستخدم الـ 8 ms كاملين، وبتتنقل لـ Q1؛ والـ Q0 بقت فاضية | 0, 52, 12, 32 |
| من 31 لـ 47 | Q1 | P2 | بتستخدم الـ 16 ms كاملين، وبتتنقل لـ Q2 | 0, 36, 12, 32 |
| من 47 لـ 59 | Q1 | P3 | محتاجة 12 بس وده أقل من 16، فبتخلص | 0, 36, 0, 32 |
| من 59 لـ 75 | Q1 | P4 | بتستخدم الـ 16 ms كاملين، وبتتنقل لـ Q2؛ والـ Q1 بقت فاضية | 0, 36, 0, 16 |
| من 75 لـ 111 | Q2 | P2 | الـ FCFS: بتشغّل الـ 36 الباقيين لحد ما تخلص | 0, 0, 0, 16 |
| من 111 لـ 127 | Q2 | P4 | بتشغّل الـ 16 الباقيين لحد ما تخلص | 0, 0, 0, 0 |

```text
| P1 | P2 | P3 | P4 |  P2  |  P3 |  P4  |      P2      |  P4  |
0    7    15   23   31     47    59     75             111    127
```

| الـ Process | الـ Waiting time | الـ Turnaround time | الـ Response time |
|---|---|---|---|
| P1 | 0 | 7 - 0 = 7 | 0 - 0 = 0 |
| P2 | 6 + 16 + 28 = 50 | 111 - 1 = 110 | 7 - 1 = 6 |
| P3 | 13 + 24 = 37 | 59 - 2 = 57 | 15 - 2 = 13 |
| P4 | 20 + 28 + 36 = 84 | 127 - 3 = 124 | 23 - 3 = 20 |

الـ slides بتجمع كل فترة انتظار لوحدها. الـ P2 مثلًا بتستنى من 1 لـ 7 (6)، ومن 15 لـ 31 (16)، ومن 47 لـ 75 (28). والطريقة المختصرة بتدّي نفس الإجابات: الـ waiting time بتاع P2 هو 110 - 60 = 50. والمتوسطات (إضافة مننا) هي 171 / 4 = 42.75 للـ waiting، و298 / 4 = 74.5 للـ turnaround، و39 / 4 = 9.75 للـ response.

> [!tip] كل دور للـ process في queue هو quantum جديد
> الـ Q0 بتدّي 8 ms، والـ Q1 بتدّي 16 **زيادة**، والـ Q2 بتدّي اللي فاضل. فالـ process اللي محتاجة أكتر من 8 + 16 = 24 ms دايمًا هتوصل لـ Q2. وهنا دول P2 (60) وP4 (40)، أما P1 (7) فبتخلص في Q0، والـ P3 (20) بتخلص في Q1.

### نفس المثال بـ core لكل queue

الـ slides كمان بتشغّل المثال "using multi-processors or a multi-core processor". الـ model بتاع الـ deck إن **كل مستوى queue ليه core خاص بيه**، فالـ Q0 والـ Q1 والـ Q2 يقدروا يشغّلوا processes في نفس الوقت. وكل core برضه بيخدم الـ queue بتاعته بنفس الترتيب، والـ process ماتقدرش تشتغل على اتنين cores في نفس الوقت.

| الـ Core | بيشغّل |
|---|---|
| Q0 | الـ P1 من 0 لـ 7، والـ P2 من 7 لـ 15، والـ P3 من 15 لـ 23، والـ P4 من 23 لـ 31 |
| Q1 | الـ P2 من 15 لـ 31، والـ P3 من 31 لـ 43، والـ P4 من 43 لـ 59 |
| Q2 | الـ P2 من 31 لـ 67، والـ P4 من 67 لـ 83 |

الـ P2 بتتنقل لـ Q1 عند 15 وبتبدأ فيها على طول، عشان الـ core بتاع Q1 فاضي. أما P3 فبتوصل Q1 عند 23 بس لازم تستنى لحد 31، لما P2 تمشي على Q2.

| الـ Process | الـ Waiting time | الـ Turnaround time | الـ Response time |
|---|---|---|---|
| P1 | 0 | 7 - 0 = 7 | 0 |
| P2 | 7 - 1 = 6 | 67 - 1 = 66 | 6 |
| P3 | (15 - 2) + (31 - 23) = 13 + 8 = 21 | 43 - 2 = 41 | 13 |
| P4 | (23 - 3) + (43 - 31) + (67 - 59) = 20 + 12 + 8 = 40 | 83 - 3 = 80 | 20 |

الطريقة المختصرة بتوافق: الـ waiting time بتاع P3 هو 41 - 20 = 21، وبتاع P4 هو 80 - 40 = 40. كل حاجة بتخلص عند 83 بدل 127، والـ response times مابتتغيرش، عشان كل process بتاخد الـ CPU أول مرة في Q0، اللي هي نفسها بالظبط في الـ runs الاتنين.

ده model للشرح، مش الطريقة اللي الـ multicore scheduler الحقيقي بيشتغل بيها: الـ OS الحقيقي مابيخصصش core لكل مستوى queue، وكل core بياخد أعلى شغل ready بالـ priority يلاقيه. استخدم الـ model ده (core لكل queue) بس لما السؤال يطلب صراحةً النسخة الـ multicore بتاعة الـ slides.

### التمرين بتاع الـ slides

آخر slide فيها تمرين من غير حل: استخدم نفس التلات queues (fixed priority، وnonpreemptive بين الـ queues) على core واحد للـ processes دي.

| الـ Process | الـ Arrival time | الـ Burst time |
|---|---|---|
| P1 | 0 | 20 |
| P2 | 1 | 60 |
| P3 | 2 | 5 |
| P4 | 2 | 40 |

> [!question]- ارسم الـ Gantt chart واحسب الـ waiting time والـ turnaround time والـ response time لكل process.
> الـ P3 والـ P4 بيوصلوا مع بعض، والـ slide مابتقولش مين الأول؛ والإجابة دي بتفترض ترتيب الأرقام (P3 الأول). ولو P4 هي الأول، الـ P1 برضه بتخلص عند 41، بس الـ average waiting time بيبقى 43.5.
>
> ```text
> | P1 | P2 | P3 | P4 |  P1 |  P2  |  P4  |      P2      |  P4  |
> 0    8    16   21   29    41     57     73             109    125
> ```
>
> الـ P1 بتستخدم الـ 8 ms بتوعها وبتنزل لـ Q1 وفاضل لها 12؛ والـ P2 والـ P4 كمان بينزلوا وفاضل لهم 52 و32؛ والـ P3 (5) بتخلص في Q0. في Q1، الـ P1 بتخلّص الـ 12 بتوعها (من 29 لـ 41)، والـ P2 بتشتغل 16 (فاضل 36)، والـ P4 بتشتغل 16 (فاضل 16). وفي Q2، الـ P2 بتشتغل 36 والـ P4 بتشتغل 16.
>
> | الـ Process | الـ Turnaround | الـ Waiting | الـ Response |
> |---|---|---|---|
> | P1 | 41 - 0 = 41 | 41 - 20 = 21 | 0 |
> | P2 | 109 - 1 = 108 | 108 - 60 = 48 | 8 - 1 = 7 |
> | P3 | 21 - 2 = 19 | 19 - 5 = 14 | 16 - 2 = 14 |
> | P4 | 125 - 2 = 123 | 123 - 40 = 83 | 21 - 2 = 19 |
>
> الـ Average waiting time = 166 / 4 = 41.5.

---

## 14. الـ algorithms جنب بعض

| الـ Algorithm | Preemptive؟ | بيختار | ميزته | عيبه |
|---|---|---|---|---|
| FCFS | دايمًا nonpreemptive | أبدر arrival | بسيط | الـ convoy effect؛ والـ average wait طويل |
| SJF | nonpreemptive | أقصر burst جاي | أقل average waiting time لما كل الـ processes تبقى موجودة مع بعض | محتاج طول الـ burst؛ والـ jobs الطويلة ممكن يحصلها starvation |
| SRTF | preemptive | أقل remaining time | بيغلب الـ SJF لما الـ arrivals تختلف | context switches أكتر؛ والـ jobs الطويلة ممكن يحصلها starvation |
| RR | دايمًا preemptive (بالـ timer) | اللي عليها الدور بترتيب FIFO، لمدة quantum واحد | response time كويس، وعادل | turnaround أعلى من الـ SJF؛ وoverhead لو الـ q صغير |
| Priority | الاتنين | أعلى priority (أصغر رقم) | بيعبّر عن الأهمية | الـ starvation، واللي بيحله الـ aging |
| Priority + RR | preemptive عند الـ quantum | أعلى priority، وRR بين المتساويين | عادل جوه مستوى الـ priority الواحد | الـ starvation للمستويات الواطية |
| Multilevel queue | بين الـ queues: fixed priority أو time slice | بالـ queue، وبعدين بالـ algorithm بتاع الـ queue دي | سياسات مختلفة لكل نوع process | الـ processes ماتقدرش تغيّر الـ queues؛ والـ starvation مع الـ fixed priority |
| Multilevel feedback queue | على حسب قواعد الـ queues | بالـ queue؛ واللي بيستخدموا CPU كتير بينزلوا | بيتأقلم مع تصرف الـ process | أعقد واحد في الـ configuration |

---

## الـ Cheat sheet

- **الـ Burst cycle**: الـ processes بتبدّل بين CPU bursts وI/O bursts. الـ I/O-bound: عندها CPU bursts كتير قصيرة؛ والـ CPU-bound: عندها CPU bursts قليلة طويلة.
- **الـ Scheduler** بيختار process من الـ ready queue؛ والـ **dispatcher** بيدّيها الـ CPU (الـ context switch، والتحويل لـ user mode، والنط للـ PC المحفوظ). الـ **Dispatch latency** = الوقت اللي بيتاخد عشان توقّف process وتشغّل تانية (شكل الـ slides: احفظ في PCB0، واسترجع من PCB1).
- **نقط القرار**: الـ running → waiting (1) والـ terminate (4) مافيهمش اختيار (اختار process جديدة لو فيه واحدة ready)؛ أما الـ running → ready (2) والـ waiting → ready (3) فيهم اختيار. لو 1 و4 بس يبقى **nonpreemptive** (cooperative)؛ وغير كده **preemptive**. والـ preemption ممكن يعمل race conditions على الـ shared data.
- **القوانين**: الـ turnaround = completion - arrival؛ والـ waiting = turnaround - burst؛ والـ response = أول run - arrival. كبّر الـ CPU utilization والـ throughput؛ وصغّر الـ turnaround والـ waiting والـ response.
- **الـ FCFS**: nonpreemptive، وفيه convoy effect. مثال 24، و3، و3: الـ average wait بيبقى 17 بالترتيب ده، و3 لو القصيرين الأول.
- **الـ SJF**: الـ optimal في الـ average waiting time لما كل الـ processes تبقى موجودة مع بعض؛ وأطوال الـ bursts لازم تتوقع. الـ **SRTF** = الـ SJF الـ preemptive؛ بياخد القرار من الأول مع كل arrival وكل completion، وبيقارن بالوقت **الباقي**.
- **الـ RR**: الـ quantum اللي قيمته q (من 10 لـ 100 ms)، والـ process اللي اتعملها preempt بتروح الـ **tail**؛ ولو فيه n من الـ processes اللي runnable، مفيش واحدة بتستنى أكتر من (n - 1)q للدور الجاي بتاعها؛ الـ q الكبير بيخليه FCFS؛ والـ q الصغير بيعمل context switches كتير زيادة عن اللزوم (الـ q لازم يبقى كبير مقارنة بوقت الـ context switch، اللي أقل من 10 µs).
- **الـ Priority**: أصغر integer = أعلى priority (في الـ slides دي)؛ والتعادل بيتحل بالـ FCFS؛ والـ starvation بيتحل بالـ **aging**. والـ Priority + RR: الـ RR بين الـ priorities المتساوية.
- **الـ Multilevel queue**: queues ثابتة لكل نوع process (الـ foreground بالـ RR، والـ background بالـ FCFS)؛ وبين الـ queues يا fixed priority (والـ starvation ممكن)، يا time slices (80% / 20%).
- **الـ Multilevel feedback queue**: الـ Q0 بالـ RR وq = 8، وبعدها Q1 بالـ RR وq = 16، وبعدها Q2 بالـ FCFS؛ والـ process اللي محتاجة أكتر من 24 ms بتخلص في Q2. مثال الـ single-core (الـ bursts هي 7، و60، و20، و40 واصلين من 0 لـ 3): الـ completions هي 7، و111، و59، و127.

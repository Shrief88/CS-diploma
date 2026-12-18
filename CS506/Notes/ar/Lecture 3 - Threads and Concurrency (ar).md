---
tags: [cs506, c, threads, concurrency, parallelism, pthreads, multithreading-models, thread-pools]
course: "CS506"
lecture: 3
date: 2026-12-15
source: "Lecture 3 Threads and Concurrency.pdf"
source_hash: 485fb667a273
---
# المحاضرة 3: الـ Threads والـ Concurrency

> [!summary] الفكرة في سطر واحد
> الـ **thread** هو flow of execution واحد جوه الـ process. الـ threads بيشاركوا في الـ code، والـ data، والـ open files بتوع الـ process، وكل واحد فيهم ليه registers وprogram counter وstack بتوعه. على logical CPU واحد، الـ threads ممكن ياخدوا أدوار (**concurrency**). ومع كذا logical CPU، ممكن يتنفذوا في نفس الوقت (**parallelism**). والـ mapping من الـ user threads للـ **kernel threads** بيأثر على أنهي threads تقدر تكمّل شغل لما واحد فيهم يعمل block.

اللي قبلها: [[Lecture 2 - Processes]] · اللي بعدها: [[Lecture 4 - CPU Scheduling]]

> [!info] المحتوى ده جاي منين
> الأقسام ماشية ورا الـ slides (Chapter 4 في الكتاب)، والـ quiz بيغطي أسئلة الـ practice sheet من 1 لـ 33. الأمثلة اللي في الـ slides مكتوبة بـ C++، واتكتبت هنا تاني بـ C باستخدام POSIX threads (Pthreads)، وكل screenshot من الـ simulator متوصف بالكلام أو في جدول. الإضافات بتغطي الـ calls بتاعة Pthreads والـ error handling، والـ logical CPUs، والـ implementations بتاعة الـ thread libraries، والـ CPU affinity، وكل إضافة متوضحة في مكانها، ومعاها تصحيحات الـ slides.

---

## 1. ليه الـ threads؟

أغلب الـ applications الحديثة **multithreaded**: الـ application الواحد وهو شغال بيعمل كذا شغلانة في نفس الوقت، وكل شغلانة عبارة عن **thread** منفصل شغال جوه الـ application. المثال المعتاد فيه thread لكل واحدة من دول:

- تحديث الشاشة،
- سحب الـ data،
- الـ spell checking،
- الرد على network request.

تقدر توصل لنفس النتيجة بكذا process، زي ما في [[Lecture 2 - Processes]]. المشكلة في التكلفة. **إنشاء الـ process تقيل (heavy-weight)**: الـ operating system لازم يبني PCB جديد و**address space منفصل** للـ process الجديدة. الـ `fork()` مابتنسخش كل الـ memory بتاعة الـ parent من الأول (أغلب الأنظمة بتستخدم [[Lecture 2 - Processes#Process creation|copy-on-write]]، فالـ page بتتنسخ بس لما process من الاتنين تكتب فيها)، بس لسه الـ address space الجديد والـ bookkeeping بتاعه لازم يتجهزوا، والـ child اللي بيعمل call لـ `exec` بيتحمّل فيه بعد كده برنامج جديد بالكامل. **إنشاء الـ thread خفيف (light-weight)**: الـ thread الجديد عايش جوه process موجودة أصلًا وبيستخدم الـ address space بتاعها، فالسيستم محتاج بس يجهزله stack وset من الـ registers. وعشان كده الـ threads ساعات بيتقال عليهم **lightweight processes**.

الـ threads كمان ممكن **يبسّطوا الكود** (كل شغلانة بتتكتب كـ function عادية sequential، بدل loop واحدة كبيرة بتلاعب كل الشغلانات مع بعض) و**يزوّدوا الكفاءة** (الشغلانة اللي مستنية ماتوقفش الباقي). والـ **kernels في الغالب multithreaded** هي كمان: الـ kernel بيشغّل كذا thread بتوعه، كل واحد بيعمل شغلانة مختلفة، زي إدارة الـ devices أو الـ memory.

---

## 2. الـ Single-threaded والـ multithreaded processes

[[Lecture 2 - Processes#5. Threads|المحاضرة 2]] قدمت الفكرة: الـ process اللي ليها program counter واحد بتعمل حاجة واحدة في المرة، والـ process اللي ليها كذا program counter فيها كذا **thread** of control. الشكل اللي في الـ slide بيوضح الـ threads بيشاركوا في إيه، وكل واحد فيهم بيملك إيه:

| | الـ Single-threaded process | الـ Multithreaded process (فيها 3 threads) |
|---|---|---|
| مشترك في الـ process كلها | الـ code، والـ data، والـ files | **الـ code، والـ data، والـ files** (نسخة واحدة، وكل الـ threads بتستخدمها) |
| لكل thread | set واحدة من الـ registers، وPC واحد، وstack واحدة | **كل** thread ليه registers وPC وstack بتوعه |
| عدد الـ threads of execution | 1 | 3 |

ليه كل thread محتاج نسخة خاصة بيه من التلاتة دول؟

- **الـ Program counter**: كل thread واقف في مكان مختلف في الكود.
- **الـ Registers**: كل thread في نص الحسبة بتاعته، فالقيم اللي شغال بيها ماينفعش thread تاني يكتب فوقها.
- **الـ Stack**: كل thread بيعمل call للـ functions بتاعته، فمحتاج سلسلة خاصة بيه من الـ local variables، والـ parameters، والـ return addresses.

أي حاجة غير كده بتاعة الـ process ومشتركة: الـ **code** (الـ text section)، والـ **data** section اللي فيه الـ global variables (والـ heap كمان، فالـ memory اللي thread بياخدها من `malloc` الـ threads التانيين يقدروا يستخدموها)، والـ **open files**. المشاركة دي هي اللي بتخلي الـ threads رخيصين في الإنشاء وسهل توصّلهم ببعض: الـ global variable اللي thread بيكتب فيه، thread تاني يقدر يقراه من غير أي IPC خالص.

الـ stacks منفصلة لكل thread، بس برضه قاعدة جوه الـ address space الواحد المشترك. فالـ local variables بتوع الـ thread خاصة بيه بالاسم بس: لو thread ادّى thread تاني pointer لـ local من بتوعه، الـ thread التاني يقدر يقرا ويكتب في الـ variable ده عن طريق الـ pointer. ده آمن بس طول ما الـ variable لسه موجود (الـ function بتاعته لسه مارجعتش)، ولما الاتنين threads مايستخدموهوش في نفس الوقت، مثلًا عشان الـ owner بيستنى الـ thread التاني يخلص (بـ `pthread_join` اللي في القسم 3) قبل ما يلمس الـ variable تاني.

> [!tip] بيت واحد، وكذا عامل
> اعتبر الـ process ورشة، والـ threads عمال فيها. كلهم بيستخدموا نفس العِدّة والخامات (الـ code، والـ data، والـ files)، بس كل عامل فاتح النوتة بتاعته على الصفحة بتاعته (الـ stack والـ registers)، وعنده الخطوة الحالية بتاعته (الـ PC).

---

## 3. أول برنامج multithreaded

الـ slides بتبدأ ببرنامج بيقسم شغلانتين على اتنين threads: واحد بيحسب مجموع الأرقام من 0 لـ 999، والتاني بيحسب المتوسط بتاعهم، والـ main thread بيستنى الاتنين. الـ slides كاتباه بـ C++ باستخدام `std::thread`؛ وهنا هو مكتوب بـ C باستخدام **POSIX threads (Pthreads)**، الـ thread library اللي الكورس ده بيستخدمها (القسم 12):

```c
#include <pthread.h>
#include <stdio.h>
#include <string.h>

/* Thread 1: add 0 to 999 and print the sum. */
static void *sum_program(void *arg) {
    (void)arg;                      /* this thread needs no argument */
    int sum = 0;
    for (int i = 0; i < 1000; i++)
        sum += i;
    printf("Sum = %d\n", sum);
    return NULL;
}

/* Thread 2: add 0 to 999 and print the average. */
static void *avg_program(void *arg) {
    (void)arg;
    int sum = 0;
    for (int i = 0; i < 1000; i++)
        sum += i;
    printf("Average = %d\n", sum / 1000);
    return NULL;
}

int main(void) {
    pthread_t t1, t2;
    int err;

    /* Create threads instead of child processes. */
    err = pthread_create(&t1, NULL, sum_program, NULL);
    if (err != 0) {
        fprintf(stderr, "pthread_create: %s\n", strerror(err));
        return 1;
    }
    err = pthread_create(&t2, NULL, avg_program, NULL);
    if (err != 0) {
        fprintf(stderr, "pthread_create: %s\n", strerror(err));
        return 1;
    }

    printf("Main thread waiting for child threads...\n");

    /* Wait for both threads to finish. */
    err = pthread_join(t1, NULL);
    if (err != 0) {
        fprintf(stderr, "pthread_join: %s\n", strerror(err));
        return 1;
    }
    err = pthread_join(t2, NULL);
    if (err != 0) {
        fprintf(stderr, "pthread_join: %s\n", strerror(err));
        return 1;
    }

    printf("All threads done!\n");
    return 0;
}
```

اعمله compile بـ `-pthread` (مثلًا `cc -std=c11 -Wall -pthread threads.c`). الـ calls اللي بيستخدمها (إضافة من الكتاب):

| الـ Call | بتعمل إيه |
|---|---|
| `pthread_create(&tid, attr, func, arg)` | بتبدأ thread جديد بيشغّل `func(arg)`، وبتخزن الـ id بتاعه في `tid`. الـ `attr` بيحدد الـ attributes بتوع الـ thread؛ وقيمة `NULL` معناها الـ defaults. |
| `pthread_join(tid, &result)` | الـ thread اللي عامل الـ call بيستنى لحد ما الـ thread اللي هو `tid` يخلص (النسخة بتاعة الـ threads من `waitpid`). ابعت `NULL` لو مش محتاج الـ return value بتاعة الـ thread. |
| `pthread_attr_init(&attr)` | بتملا attributes object بالـ settings الـ default، عشان تقدر تغيّر setting واحد (القسم 14 بيستخدمها) قبل ما تبعته لـ `pthread_create`. |

الـ thread function دايمًا شكلها `void *func(void *arg)`: بتاخد pointer واحد (أي data عايز تدخّلها)، وبترجّع pointer واحد (أي نتيجة عايز ترجّعها).

لازم نقول كلمة عن الـ error numbers هنا. أغلب الـ system calls، زي `fork()` في [[Lecture 2 - Processes#Process creation|المحاضرة 2]]، بتبلّغ عن الفشل إنها بترجّع -1، وبتخزن **error number** (يعني code زي `EAGAIN`، ومعناه "resource temporarily unavailable") في الـ variable اللي اسمه **`errno`**؛ والـ `perror("msg")` بتطبع `msg` وبعده النص بتاع الـ `errno` الحالي. الـ functions بتاعة Pthreads بتشتغل بشكل مختلف: **بترجّع 0 لو نجحت، والـ error number نفسه لو فشلت**، ومابتغيّرش `errno`. وعشان كده الكود بيحفظ الـ return value في `err`، وبيحوّلها لنص بـ `strerror(err)`، اللي بترجّع الرسالة بتاعة أي error number، بدل ما يعمل call لـ `perror`.

### ليه الـ output بيتغير من run للتانية

قيمة كل سطر ثابتة دايمًا: `0 + 1 + … + 999 = 499500`، و`499500 / 1000 = 499` (يعني integer division). أما **ترتيب** السطور فلأ. الـ thread الجديد ممكن يبدأ يشتغل أول ما يتعمل، حتى قبل ما `pthread_create` ترجع لـ `main`: الـ sum thread ممكن يطبع، أو حتى يخلص، قبل ما `main` تعمل الـ average thread. ومن ساعتها الـ scheduler هو اللي بيقرر أنهي thread من التلاتة (الـ main، والـ sum thread، والـ average thread) يشتغل إمتى. فأول تلات سطور ممكن يطلعوا بأي ترتيب من الـ 3! = 6 ترتيبات، مثلًا:

```text
Main thread waiting for child threads...
Average = 499
Sum = 499500
All threads done!
```

السطر الأخير بس هو الثابت: الـ `main` بتطبعه بعد ما الـ calls بتوع `pthread_join` **الاتنين** يرجعوا، فيكون الاتنين threads طبعوا خلاص. ده الضمان الوحيد للترتيب في البرنامج ده، وجاي من الـ joins.

الـ joins كمان بيخلوا البرنامج صح. الرجوع من `main` بينهي **الـ process كلها**، ومعاها أي thread لسه شغال. من غير الاتنين calls بتوع `pthread_join`، الـ `main` ممكن تطبع سطورها وترجع قبل ما worker يطبع، والسطر بتاع الـ worker ده عمره ما هيظهر.

الـ screenshots بتوع الـ slides بتوري نفس الحاجة مع نسخة الـ C++: خمس runs لنفس البرنامج بيدّوا خمس outputs مختلفة. البرنامج بتاعهم كمان بيطبع label زي `sum thread:`، وبيبني كل سطر من كذا حتة بـ `<<`، وساعات حتت من threads مختلفة بتقع **في نص سطور بعض**، زي `Sum = Average = 499500` وبعده `499` في السطر اللي بعده. كل `<<` عبارة عن output call منفصلة، وthread تاني ممكن يطبع بين اتنين منهم. في C، كل call لـ `printf` بتكتب النص بتاعها كله كوحدة واحدة (POSIX بيقفل الـ output stream طول مدة الـ call)، فلو طبعت السطر كله بـ call واحدة، السطور بتفضل سليمة، بس ترتيب السطور لسه بيتغير.

> [!note] الكود اللي في الـ slide مش متطابق مع الـ output بتاعه
> الـ loop اللي في كود الـ slide هي `for (int i = 0; i < 10; i++)`، ودي كانت هتطبع `Sum = 45` و`Average = 4`. الـ screenshots بتوري `499500` و`499`، وده مجموع الأرقام من 0 لـ 999، والـ labels اللي زي `sum thread:` مش موجودة في الكود أصلًا. نسخة الـ C اللي فوق بتلف لحد 1000 عشان تطابق القيم اللي في الـ screenshots.

---

## 4. Sequential وconcurrent وparallel: الـ PCB/TCB simulator

الـ slides بتقارن تلات طرق لتشغيل نفس الخمس tasks في simulator. كل thread بيتوصف بـ **TCB (thread control block)**، وده الـ record الخاص بكل thread، اللي فيه الـ thread id بتاعه (TID)، والـ state بتاعته، والـ stack بتاعته، بنفس الطريقة اللي الـ PCB بيوصف بيها الـ process.

| الـ Tab | مين بيشغّل الـ tasks | الـ screenshot بيوري إيه |
|---|---|---|
| **Single-threaded** (يعني sequential، وكذا PCB) | خمس single-threaded processes منفصلة، من PCB 1 لـ PCB 5 (الـ PID بتاعهم 1000، و1001، …)، كل واحدة ليها stack بتاعتها حجمها 4 MB | الـ Task 1 خلصت، والـ Task 2 خلص جزء منها، ومن Task 3 لـ Task 5 لسه مابدأوش. الـ PCB 1 حالته Finished، والـ PCB 2 حالته Running، والباقيين Ready. الـ tasks بتشتغل **واحدة ورا التانية**. |
| **Multithreading-Concurrent** (على single core) | process **واحدة** (PCB واحد مشترك، الـ PID بتاعه 2000، وفيه Text وData وFiles مشتركين) وخمس threads، من TCB 1 لـ TCB 5 (الـ TID من 3000 لـ 3004)، كل واحد ليه stack address خاص بيه (من 0x7FF0 لـ 0x7FF4) | الخمس tasks كلهم اتقدموا **شوية صغيرين**. الـ TCB 3 بس هو اللي Running؛ والأربعة التانيين Ready. الـ single core **بيقلب بين الـ threads**. |
| **Multithreading-Parallel** (على multicore) | نفس الـ process ونفس الخمس threads | الخمس tasks خلصوا كلهم، والخمس TCBs حالتهم Finished، والوقت الكلي 3.07 ثانية. الـ tab ده بيمثّل كل thread شغال على core خاص بيه **في نفس الوقت**. |

أول اتنين screenshots اتاخدوا **في نص الـ run**، والتالت **بعد ما الـ run خلصت**. الـ parallel tab بس هو اللي بيوري وقت كلي، فالـ screenshots بتوري الـ tasks بتتقدم إزاي في كل mode، مش أنهي mode أسرع وبقد إيه.

اقرا التلات tabs بالترتيب:

1. **Sequential**: الـ task لازم تخلص قبل ما اللي بعدها تبدأ، وكل task بتكلّف process كاملة (بالـ PCB والـ address space بتوعها).
2. **Concurrent**: فيه process واحدة، وخمس threads، وcore واحد (يعني logical CPU واحد، وتعريفه في القسم 10). thread واحد بس بيشتغل في أي لحظة، بس الـ scheduler بيقلب بينهم بسرعة لدرجة إن الخمسة بيتقدموا مع بعض.
3. **Parallel**: نفس الخمس threads على multicore machine. كذا thread بيشتغلوا فعلًا في نفس اللحظة، فشغلانة زي دي ممكن تخلص أسرع.

الكلمتين *concurrent* و*parallel* ليهم تعريفات دقيقة، موجودة في القسم 10. الـ simulator بيفترض core لكل thread في الـ parallel tab؛ والـ machine الحقيقية اللي فيها logical CPUs أقل من عدد الـ threads هتضطر برضه تخلي الـ threads ياخدوا أدوار على كل واحد فيهم.

> [!question]- في الـ concurrent tab، كام thread ممكن يبقوا في الـ Running state في نفس اللحظة، وليه؟
> واحد. الـ tab ده بيمثّل single core بيشغّل thread واحد في المرة (يعني logical CPU واحد)؛ والأربع TCBs التانيين مستنيين في الـ Ready state لحد ما الـ scheduler يقلب عليهم.

---

## 5. الـ Multithreaded server architecture

الـ web server بيستقبل requests من clients كتير. الـ slides بتفترض server بيتعامل مع كل request بـ calls من نوع **blocking**: قراية الـ request، وقراية ملف، وبعت الرد، كل واحدة فيهم بتخلي الـ thread يستنى لحد ما العملية تخلص. لو server زي ده اشتغل كـ **single-threaded process**، هيقدر يخدم **client واحد بس في المرة**: وهو بيتعامل مع request، كل الـ clients التانيين بيستنوا، والـ server اللي عليه ضغط هيخليهم يستنوا وقت طويل جدًا.

(القيد ده جاي من التصميم الـ blocking، مش من أي single-threaded server. الـ single-threaded server المبني على **event loop** وnonblocking calls يقدر يخلي requests كتير ماشية في نفس الوقت، ويقلب على أي واحد فيهم يكون جاهز. التصميم ده خارج المحاضرة دي؛ والحل اللي الـ slides بتقدمه للمشكلة هو الـ threads.)

الـ multithreaded server بيشتغل كده:

```mermaid
flowchart LR
    C["client"] -->|"(1) request"| S["server"]
    S -->|"(2) create new thread<br/>to service the request"| T["thread"]
    S -->|"(3) resume listening for<br/>additional client requests"| S
```

1. الـ client بيبعت **request**.
2. الـ server **بيعمل thread جديد** عشان يخدم الـ request ده.
3. الـ server نفسه بيرجع على طول **يسمع** لـ requests تانية (listening).

الـ thread الجديد بيعمل الشغل البطيء (قراية الملفات، وبناء الرد)، والـ main thread بتاع الـ server بيبقى فاضي يستقبل الـ client اللي بعده. كل request بياخد thread خاص بيه، مش process خاصة بيه، فبدايته رخيصة. القسم 16 بيحسّن التصميم ده بـ thread pool.

---

## 6. مميزات الـ multithreading

الـ slides بتعدّ أربع مميزات:

| الميزة | معناها | مثال |
|---|---|---|
| **Responsiveness** | البرنامج يقدر يفضل شغال حتى لو جزء منه blocked أو مشغول، ودي أهم حاجة في الـ user interfaces. | الـ user-interface thread بتاع الـ text editor بيفضل يرد على الكتابة، وthread تاني بيحفظ الملف. |
| **Resource sharing** | الـ threads بيشاركوا في الـ resources بتوع الـ process بتاعتهم أوتوماتيك، وده أسهل من إنك تجهز shared memory أو message passing بين الـ processes. | اتنين threads بيقروا نفس الـ global array من غير أي IPC calls. |
| **Economy** | إنشاء thread أرخص من إنشاء process، والتنقل بين الـ threads الـ overhead بتاعه أقل من الـ process context switch. | القسم 1: الـ thread محتاج بس stack وregisters، مش address space منفصل. |
| **Scalability** | الـ multithreaded process تقدر تستفيد من الـ **multicore** architectures. الـ single-threaded process بتشتغل على core واحد بس في المرة، مهما كان عدد الـ cores اللي في الـ machine. | أربع threads يقدروا يشتغلوا على أربع cores في نفس الوقت (القسم 9). |

ليه التنقل بين الـ threads أرخص؟ التنقل بين اتنين threads في **نفس** الـ process بيحافظ على نفس الـ address space، ونفس الـ open files، ونفس الـ PCB؛ اللي بيتغير بس الـ registers والـ PC والـ stack pointer. أما الـ [[Lecture 2 - Processes#9. Context switch|context switch]] بين processes فلازم كمان يقلب على الـ address space بتاع الـ process التانية.

> [!warning] صعوبة الـ debugging تكلفة، مش ميزة
> اختيارات الامتحان ساعات بتدسّ "increased complexity" أو "harder debugging" وسط لستة المميزات. الـ multithreaded programs أصعب في الـ testing والـ debugging (القسم 7)، فدي واحدة من تحديات الـ multithreading، عمرها ما تبقى من مميزاته.

---

## 7. الـ Multicore programming: التحديات

الـ Multicore (كذا core على chip واحد) والـ multiprocessor systems بيحطوا ضغط على المبرمجين: الـ hardware يقدر يشغّل كذا thread في نفس الوقت، بس بشرط إن البرنامج يكون مكتوب بحيث يدّيله كذا thread عندهم شغل مفيد. التحديات هي:

| التحدي | السؤال اللي لازم تجاوب عليه |
|---|---|
| **Dividing activities** | أنهي أجزاء في الـ application هي tasks منفصلة ممكن تشتغل بالتوازي؟ |
| **Data splitting** | ينفع الـ data تتقسم بحيث كل task تشتغل على الجزء بتاعها، على الـ core بتاعها؟ |
| **Balance** | كل task بتعمل تقريبًا نفس كمية الشغل؟ الـ task الصغيرة أوي ماتستاهلش core لوحدها، والشغلانة كلها مابتخلصش غير لما أبطأ task تخلص. |
| **Data dependency** | فيه task محتاجة data بتطلّعها task تانية؟ لو آه، لازم الـ tasks تترتب أو تبقى **synchronized**، عشان الـ data ماتتقريش غير لما تكون جاهزة. |
| **Testing and debugging** | مع وجود ترتيبات تنفيذ كتير ممكنة (القسم 3)، الـ bug ممكن يظهر في بعض الـ runs بس، وده بيخليه صعب تكرره وتصلحه. |

خد بالك من اللي **مش** موجود في اللستة: إنك تجيب cores كفاية. الـ hardware أصلًا بيوفر الـ cores؛ والتحديات كلها عن البرنامج متصمم إزاي عشان يستخدمها.

القسمين الجايين بيوضحوا أول تلات تحديات بالكود بتاع الـ slides.

---

## 8. تقسيم الـ activities: الـ threads في مقابل الـ processes

**Dividing activities** يعني إنك تلاقي الشغلانات المستقلة في البرنامج. في مثال الـ slides، الشغلانتين هما حساب المجموع وحساب المتوسط. والـ slides بتقسمهم بطريقتين.

**بالـ threads** (البرنامج اللي في القسم 3): الـ `main` بتعمل اتنين threads في نفس الـ process بـ `pthread_create`، وبتستناهم بـ `pthread_join`.

**بالـ processes**: الـ `main` بتعمل اتنين child processes بـ `fork()`. كل child بيعمل call لـ `execl` عشان يتحول لبرنامج منفصل، يا `sum_program` يا `avg_program`، والـ parent بيستنى الاتنين بـ `waitpid`. ده الـ parent بـ C (الـ slides كاتباه بـ C++، والـ error handling من عندنا):

```c
#include <errno.h>
#include <stdio.h>
#include <sys/types.h>
#include <sys/wait.h>
#include <unistd.h>

/* Wait for one specific child and report how it ended.
   Returns 0 if the child exited normally with status 0, -1 otherwise. */
static int wait_for_child(pid_t pid, const char *name) {
    int status;
    pid_t r;
    do {
        r = waitpid(pid, &status, 0);
    } while (r == -1 && errno == EINTR);     /* a signal interrupted the wait */
    if (r == -1) {
        perror("waitpid");
        return -1;
    }
    if (WIFEXITED(status) && WEXITSTATUS(status) == 0)
        return 0;
    if (WIFEXITED(status))
        fprintf(stderr, "%s exited with status %d\n", name, WEXITSTATUS(status));
    else if (WIFSIGNALED(status))
        fprintf(stderr, "%s was killed by signal %d\n", name, WTERMSIG(status));
    return -1;
}

int main(void) {
    /* Create the first child process. */
    pid_t child1 = fork();
    if (child1 < 0) {
        perror("fork");
        return 1;
    }
    if (child1 == 0) {
        /* The first child runs the sum_program executable. */
        execl("./sum_program", "sum_program", (char *)NULL);
        perror("execl ./sum_program");  /* reached only if execl failed */
        _exit(127);
    }

    /* Create the second child process. */
    pid_t child2 = fork();
    if (child2 < 0) {
        perror("fork");
        wait_for_child(child1, "sum_program");  /* still reap the first child */
        return 1;
    }
    if (child2 == 0) {
        /* The second child runs the avg_program executable. */
        execl("./avg_program", "avg_program", (char *)NULL);
        perror("execl ./avg_program");
        _exit(127);
    }

    /* The parent waits for both child processes, even if the first failed. */
    printf("Parent process waiting for children to finish...\n");
    int failed = 0;
    if (wait_for_child(child1, "sum_program") != 0)
        failed = 1;
    if (wait_for_child(child2, "avg_program") != 0)
        failed = 1;

    if (failed) {
        fprintf(stderr, "A child process failed\n");
        return 1;
    }
    printf("All child processes have completed!\n");
    return 0;
}
```

الاتنين child programs دول برامج عادية منفصلة، بيتعملهم compile لـ executables اسمهم `sum_program` و`avg_program`. الأول هو:

```c
#include <stdio.h>

int main(void) {
    int sum = 0;
    for (int i = 0; i < 1000; i++)
        sum += i;
    printf("Sum = %d\n", sum);
    return 0;
}
```

والـ `avg_program` هو هو، بس بيطبع `Average = %d` بقيمة `sum / 1000`. (زي القسم 3، الـ loops اللي في الـ slides بتقف عند 10؛ ودول بيلفوا لحد 1000 عشان يطابقوا الـ outputs اللي الـ slides بتوريها.)

النسخة اللي في الـ slide مابتشيّكش إذا كانت `fork()` فشلت، ولا الـ children خلصوا إزاي. التفاصيل اللي الكود بتاعنا بتاع الـ parent بيضيفها:

- **الـ `waitpid(pid, &status, 0)` بتستنى child معين**، اللي الـ PID بتاعه رجع من `fork()` للـ parent. وعشان كده الـ parent بيحفظ `child1` و`child2`. أما `wait()` العادية من [[Lecture 2 - Processes#Process termination|المحاضرة 2]] فممكن تجمع الـ exit status بتاعة أي child. ده اسمه **reaping**. في الـ reaping العادي، الـ child اللي خلص بيفضل zombie لحد ساعتها.
- **الـ `status` بيقول الـ child خلص إزاي.** الـ `WIFEXITED(status)` بترجع true لو الـ child رجع من `main` أو عمل call لـ `exit` أو `_exit`. ساعتها `WEXITSTATUS(status)` بتديك الـ exit status بتاعته (و0 معناها نجاح). والـ `WIFSIGNALED(status)` بترجع true لو signal قتل الـ child، و`WTERMSIG(status)` بتديك رقم الـ signal ده.
- **الـ `EINTR` معناه "جرّب تاني".** لو signal وصل والـ parent blocked في `waitpid`، الـ call ممكن ترجّع -1، و`errno` قيمته `EINTR`، قبل ما الـ child يخلص. والـ loop ببساطة بتستنى تاني.
- **كل child بيتعمله reap، حتى لو حصل فشل.** الـ parent بيستنى الـ children **الاتنين** قبل ما يقرر إذا كانت الـ run فشلت، ولو تاني `fork()` فشلت، برضه بيعمل reap للـ child الأول قبل ما يرجع.
- **الـ `execl` اللي بتفشل بتنهي الـ child بـ `_exit(127)`.** لو `./avg_program` مش موجود، الـ `execl` بترجع، و`perror` بتشرح السبب، و`_exit` بتنهي الـ child من غير ما تعمل flush للـ output buffers اللي اتنسخت من الـ parent (زي [[Lecture 2 - Processes#Process creation|المحاضرة 2]]). وبعد كده الـ parent بيشوف exit status قيمتها 127 (الرقم اللي الـ shells بتستخدمه لـ "command not found") وبيبلّغ عن الفشل.

الـ `execl` بتاخد **path name**: مثلًا `"./avg_program"` معناها الملف `avg_program` اللي في الـ current directory. أما `execlp` بتاعة المحاضرة 2 فبتدور في الـ directories اللي في `PATH` لما الاسم مايكونش فيه `/`، فـ `execlp("ls", "ls", (char *)NULL)` بتشغّل أول executable اسمه `ls` تلاقيه هناك. والاتنين بياخدوا الـ `argv[0]` بتاع البرنامج الجديد، وبعده الـ arguments التانية بتاعته، وبيخلصوا بـ `(char *)NULL`.

مقارنة بين التصميمين:

| | اتنين threads | اتنين child processes |
|---|---|---|
| إنشاء worker | `pthread_create` (رخيصة) | `fork()` ومعاها `execl` (يعني process جديدة بالـ address space بتاعها، وبعدين برنامج جديد بيتحمّل فيها) |
| الـ Memory | address space واحد، مشترك بين الاتنين threads | كل process ليها address space بتاعها |
| مشاركة النتايج | اكتب في shared variable | محتاج IPC (يا shared memory يا message passing) |
| انتظار الـ worker | `pthread_join` | `waitpid` |
| لو worker عمل crash | **الـ process كلها** عادةً بتخلص، ومعاها الـ thread التاني | الـ process التانية بتكمّل شغل |

آخر صف ده هو تمن المشاركة. الـ fatal error في thread واحد، زي segmentation fault بسبب pointer بايظ، عادةً بينهي **الـ process كلها**: الـ error حصل في الـ address space اللي كل الـ threads بيستخدموه، وفي أنظمة POSIX الـ signal اللي بيطلع منه بينهي الـ process كلها by default. الـ processes المنفصلة ليها address spaces منفصلة، فالـ child اللي بيعمل crash مابيوقّعش التاني معاه؛ والـ parent بيعرف بالـ crash من `WIFSIGNALED(status)`.

---

## 9. الـ Data splitting والـ balance

**Data splitting** يعني إنك تقسم الـ data، مش الشغلانات: كل thread بيشغّل **نفس** الكود على **الجزء بتاعه** من الـ data. الـ slides بتقسم array فيها 1000 integer على أربع threads:

| الـ Thread | الـ Elements |
|---|---|
| Thread 1 | `data[0..249]` |
| Thread 2 | `data[250..499]` |
| Thread 3 | `data[500..749]` |
| Thread 4 | `data[750..999]` |

كل جزء فيه 250 element، فالشغل **balanced**: مفيش thread بيخلص قبل التانيين بكتير ويقعد فاضي.

دي نسخة C كاملة (من عندنا، مش من الـ slides) بتجمع الـ array بالطريقة دي. الـ threads مترقمين من 0، زي الـ array indexes:

```c
#include <pthread.h>
#include <stdio.h>
#include <string.h>

#define N 1000
#define NUM_THREADS 4
#define CHUNK (N / NUM_THREADS)          /* 250 elements per thread */

static int data[N];
static long partial[NUM_THREADS];       /* one result slot per thread */

static void *sum_chunk(void *arg) {
    int id = *(int *)arg;
    int start = id * CHUNK;              /* thread 1 starts at 250, ... */
    int end = start + CHUNK;             /* one past its last index */
    long sum = 0;
    for (int i = start; i < end; i++)
        sum += data[i];
    partial[id] = sum;                   /* writes only its own slot */
    return NULL;
}

int main(void) {
    pthread_t threads[NUM_THREADS];
    int ids[NUM_THREADS];

    for (int i = 0; i < N; i++)
        data[i] = i;

    for (int i = 0; i < NUM_THREADS; i++) {
        ids[i] = i;
        int err = pthread_create(&threads[i], NULL, sum_chunk, &ids[i]);
        if (err != 0) {
            fprintf(stderr, "pthread_create: %s\n", strerror(err));
            return 1;
        }
    }

    long total = 0;
    for (int i = 0; i < NUM_THREADS; i++) {
        int err = pthread_join(threads[i], NULL);
        if (err != 0) {
            fprintf(stderr, "pthread_join: %s\n", strerror(err));
            return 1;
        }
        printf("Thread %d: data[%d..%d] sum = %ld\n",
               i, i * CHUNK, i * CHUNK + CHUNK - 1, partial[i]);
        total += partial[i];
    }
    printf("Total = %ld\n", total);
    return 0;
}
```

البرنامج ده بيطبع نفس الحاجة دايمًا، مهما كان الترتيب اللي الـ threads اشتغلوا بيه:

```text
Thread 0: data[0..249] sum = 31125
Thread 1: data[250..499] sum = 93625
Thread 2: data[500..749] sum = 156125
Thread 3: data[750..999] sum = 218625
Total = 499500
```

فيه تلات تفاصيل بيخلوا النتيجة آمنة وبتتكرر زي ما هي، وكل واحدة فيهم بترد على تحدي من القسم 7:

- **مفيش data dependency بين الـ threads**: كل thread بيقرا الـ range بتاعه بس، وبيكتب في الـ slot بتاعه بس، اللي هو `partial[id]`، فعمر ما اتنين threads بيكتبوا في نفس الـ variable.
- **الـ dependency الحقيقية الوحيدة اتحلت بالانتظار**: الـ total محتاج الأربع partial sums، فالـ `main` بتقرا `partial[i]` بس بعد ما `pthread_join(threads[i], ...)` ترجع. والـ `main` بس هي اللي بتطبع، وبتطبع بترتيب ثابت.
- **كل thread بياخد argument خاص بيه**: الـ `&ids[i]` بيشاور على element منفصل في الـ array لكل thread. الـ `main` بتخزن `ids[i] = i` **قبل** ما تعمل call لـ `pthread_create`، فالقيمة بتبقى موجودة أصلًا لما الـ thread الجديد يقراها، ومحدش بيغيّرها بعد كده. الـ array اللي اسمها `ids` هي local جوه `main`، فهي موجودة لحد ما `main` ترجع، وده بيحصل بعد الأربع joins: يعني الـ pointer بتاع كل thread بيفضل valid طول ما الـ thread ممكن يستخدمه.

لو بعت `&i` بدلها، القاعدتين دول بيتكسروا:

```c
for (int i = 0; i < NUM_THREADS; i++)
    pthread_create(&threads[i], NULL, sum_chunk, &i);   /* wrong: &i, not &ids[i] */
```

- الأربع threads بياخدوا الـ address بتاع **نفس** الـ variable. الـ worker بيقرا `*(int *)arg` والـ `main` بتحدّث `i`، من غير أي synchronization ترتّب الـ accesses دي. ده **data race**، حتى لو الـ threads بياخدوا أدوار على logical CPU واحد. وفي C الـ behavior ده undefined. ومن الأعراض الممكنة إن اتنين workers ياخدوا نفس الـ id، فيجمعوا نفس الربع ويسيبوا ربع تاني.
- الـ `i` متعرّف جوه الـ statement بتاع `for`، فهو **بيبطل يبقى موجود لما الـ loop تخلص**. والـ thread اللي بيبدأ متأخر ممكن يعمل dereference للـ pointer بتاعه بعد كده، وساعتها يكون بيشاور على variable مابقاش موجود (**dangling pointer**).

نفس القاعدة بتنطبق على أي pointer بتبعته لـ thread: الـ object لازم يفضل عايش طول ما الـ thread ممكن يستخدمه، وماينفعش يتغير والـ thread بيقراه، إلا لو الاتنين threads متزامنين (synchronized).

خد حجم مختلف تعمله trace بإيدك. افترض إن `N` قيمته 100، و`NUM_THREADS` قيمته 5، يعني `CHUNK = 100 / 5 = 20`، و`data[i] = i` زي الأول.

> [!question]- اعمل trace: لو N = 100 و5 threads، الـ thread اللي عنده `id = 3` بيجمع أنهي indexes، والـ partial sum بتاعه كام؟
> الـ `start = 3 × 20 = 60` والـ `end = 60 + 20 = 80`، فهو بيجمع من `data[60]` لحد `data[79]`، يعني 60 + 61 + … + 79. دول 20 رقم متوسطهم (60 + 79) / 2 = 69.5، فالمجموع 20 × 69.5 = 1390.

---

## 10. الـ Concurrency في مقابل الـ parallelism

الـ slides بتعرّف المصطلحين بدقة، والفرق بينهم سؤال امتحانات مشهور:

- الـ **Concurrency** بتسمح لـ **أكتر من task إنهم يتقدموا** في نفس الفترة. على **logical CPU واحد**، الـ **scheduler** بيقلب بين الـ tasks عشان كل واحدة تتقدم مع الوقت.
- الـ **Parallelism** معناها إن **أكتر من task بيتنفذوا في نفس اللحظة**. وعشان تشغّل كذا OS thread في نفس اللحظة، لازم يبقى فيه أكتر من logical CPU.

الـ operating system بيعمل schedule للـ threads على **logical CPUs**، وكل واحد فيهم يقدر يشغّل thread واحد بس على الأكتر في المرة. الـ processor chip الواحد ممكن يبقى فيه كذا physical core. والـ core اللي فيه **hardware multithreading** (زي الـ Hyper-Threading بتاع Intel) ممكن يظهر على إنه كذا logical CPU، بيشاركوا في الـ execution units والـ caches بتوع الـ core. ولما الـ slides تقول "single core" أو "single processor" في الـ timelines بتوعها، قصدها **logical CPU واحد**.

الـ timelines بتوع الـ slides بتوري أربع threads، من T1 لـ T4، بالطريقتين:

**الـ Concurrent execution على single-core system:**

| الـ Time slot | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|
| single core | T1 | T2 | T3 | T4 | T1 | T2 | T3 | T4 | T1 |

**الـ Parallelism على multicore system (اتنين cores):**

| الـ Time slot | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| core 1 | T1 | T3 | T1 | T3 | T1 |
| core 2 | T2 | T4 | T2 | T4 | T2 |

على core واحد، الـ threads بتبقى **interleaved**: في كل لحظة واحد بس فيهم شغال. في الـ two-core timeline، الأربع threads متقسمين بالتساوي: T1 وT3 على core 1، وT2 وT4 على core 2، فاتنين threads بيشتغلوا في كل لحظة. وكل core برضه بيعمل interleave للاتنين threads بتوعه، فالـ multicore timeline بيوري parallelism **وكمان** concurrency في نفس الوقت.

فالفكرتين **مش** نفس الحاجة:

- ممكن يبقى عندك **concurrency من غير parallelism**: زي logical CPU واحد بيقلب بسرعة بين اتنين threads.
- **ماينفعش** يبقى عندك **parallelism من غير أكتر من logical CPU**: على single core من غير hardware multithreading، task واحدة بس بتتنفذ في المرة، مهما كان التقليب سريع.

> [!tip] اللعب بالكور في مقابل إيدين زيادة
> الـ Concurrency زي واحد بيلعب بكذا كورة في الهوا: كورة واحدة بس بتبقى في إيده في المرة، بس كلهم بيفضلوا يتحركوا. والـ Parallelism زي كذا واحد بيلعبوا، كل واحد فيهم بيمسك كورة في نفس اللحظة.

---

## 11. أنواع الـ parallelism: الـ data والـ task

فيه طريقتين لتقسيم الشغل على الـ cores:

- الـ **Data parallelism** بتوزّع **subsets من نفس الـ data** على كذا core، وبتعمل **نفس العملية** على كل subset. الـ array sum اللي في القسم 9 هو data parallelism: أربع threads بيشغّلوا نفس كود `sum_chunk` على أربع أرباع مختلفة من الـ array.
- الـ **Task parallelism** بتوزّع **الـ threads** على الـ cores، وكل thread بيعمل **عملية مختلفة (unique operation)**. الـ threads ممكن يشتغلوا على نفس الـ data أو على data مختلفة. والـ threads بتوع الـ sum والـ average اللي في القسم 8 هما task parallelism: عمليتين مختلفتين على نفس الأرقام.

**الـ Data parallelism**: الـ data متقسمة أربع أجزاء، وكل core بيعمل نفس العملية على جزء منهم.

```mermaid
flowchart TB
    D["data, split into 4 parts"] -->|"part 0"| C0["core 0"]
    D -->|"part 1"| C1["core 1"]
    D -->|"part 2"| C2["core 2"]
    D -->|"part 3"| C3["core 3"]
```

**الـ Task parallelism**: الـ data بتفضل كاملة، وكل core بيشغّل task مختلفة عليها.

```mermaid
flowchart TB
    E["the whole data"] -->|"task A"| K0["core 0"]
    E -->|"task B"| K1["core 1"]
    E -->|"task C"| K2["core 2"]
    E -->|"task D"| K3["core 3"]
```

الفرق هو **إيه اللي بيتقسم**: في الـ data parallelism، الـ data هي اللي بتتقسم والعملية واحدة؛ وفي الـ task parallelism، الشغل هو اللي بيتقسم لعمليات مختلفة. الـ Task parallelism **مش محتاجة** إنك تقسم الـ data. الـ tasks بتاعتها ممكن يصادف إنها تستخدم data مختلفة (thread بيعمل compress لملف، وthread تاني بيشيّك على الـ spelling بتاع document)، بس اللي بيخليها task parallelism هو إن العمليات مختلفة؛ أما تقسيم data set واحدة لـ subsets فده اللي بيميّز الـ data parallelism. والاتنين ممكن يتجمعوا في برنامج واحد.

### الـ simulator بتاع الـ data parallelism

الـ simulator اللي في الـ slides بيشغّل data parallelism على 12 data item (من Data 0 لـ Data 11) بأربع threads، كل واحد فيهم مرسوم بلون مختلف:

| الـ Thread | الـ Data items | الـ state في الـ screenshot |
|---|---|---|
| Thread 0 (أحمر) | Data 0، و1، و2 | الـ 0 والـ 1 خلصوا (غامق)، والـ 2 لسه شغال عليه (فاتح) |
| Thread 1 (أزرق) | Data 3، و4، و5 | الـ 3 والـ 4 خلصوا، والـ 5 لسه شغال عليه |
| Thread 2 (أخضر) | Data 6، و7، و8 | الـ 6 والـ 7 خلصوا، والـ 8 لسه شغال عليه |
| Thread 3 (أصفر) | Data 9، و10، و11 | الـ 9 والـ 10 خلصوا، والـ 11 لسه شغال عليه |

كل thread بياخد block متساوي ومتصل فيه تلات items، زي الأربع ranges بتوع القسم 9 بالظبط، والأربع threads بيشتغلوا على الـ blocks بتوعهم جنب بعض.

---

## 12. الـ User threads والـ kernel threads

لحد دلوقتي، كلمة "thread" كان معناها الـ thread اللي البرنامج بتاعك بيعمله. الـ operating system كمان ليه threads بتوعه، فعندنا مستويين:

- الـ **User threads** هما الـ threads اللي البرنامج بيعملهم ويديرهم على مستوى الـ user، عن طريق إنه يعمل call لـ **API بتاع thread library** (يعني مجموعة الـ functions بتاعتها، زي `pthread_create` و`pthread_join`). أهم تلات thread libraries هما **POSIX Pthreads** (الـ thread API الـ standard على الأنظمة اللي شبه UNIX، زي Linux وmacOS)، و**Windows threads**، و**Java threads**.
- الـ **Kernel threads** الـ **kernel** هو اللي بيدعمهم ويديرهم مباشرةً: دول اللي الـ scheduler بتاع الـ kernel بيحطهم على CPU. وتقريبًا كل الـ general-purpose operating systems بتدعم الـ kernel threads، ومنهم **Windows، وLinux، وMac OS X، وiOS، وAndroid**.

في الشكل اللي في الـ slides، الـ user threads عايشين في الـ **user space**، والـ kernel threads في الـ **kernel space**، وبينهم خط. والـ user threads بتوع البرنامج مابيشتغلوش على الـ CPU غير عن طريق الـ kernel threads، والقسم الجاي بيتكلم عن المستويين دول بيتوصلوا ببعض إزاي.

عبارة "managed at user level" بتوصف البرنامج **بيشوف** الـ threads بتوعه إزاي: بيعمل call لـ library functions، وعمره ما بيتعامل مع الـ kernel threads مباشرةً. ومابتقولش الـ kernel داخل في الموضوع قد إيه ورا الـ functions دي. ده بيعتمد على الـ library والـ operating system بيعملوا implement ليها إزاي.

### الـ API في مقابل الـ implementation (إضافة من الكتاب)

الـ API بيقول بس كل call بتعمل إيه: `pthread_create` بتبدأ thread جديد بيشغّل function معينة. مابيقولش إزاي. والـ thread library ممكن تتعمل implement بطريقتين:

1. **كلها في الـ user space**، من غير أي دعم من الـ kernel: كل الكود والـ data structures بتوع الـ library عايشين جوه الـ process. الـ call لـ library function زي "create a thread" هي function call عادية، مش system call، فهي سريعة، بس الـ kernel مايعرفش إن الـ threads دي موجودة أصلًا.
2. **كـ kernel-level library** مدعومة مباشرةً من الـ operating system: الكود والـ data structures عايشين في الـ kernel space، والـ call لـ library function غالبًا معناها system call للـ kernel.

الـ libraries الحقيقية غالبًا بتبقى في النص بين الاتنين. والـ Pthreads specification بتسمح بأي implementation. في Linux، الـ Pthreads library عبارة عن كود user-space عادي في الـ C library، بس `pthread_create` بتعمل system call بيطلب kernel thread جديد من الـ kernel، فكل Pthread الـ kernel هو اللي بيعمله schedule (الـ one-to-one model اللي تحت). فالـ "user-level library" ممكن برضه تعتمد على الـ kernel، وإن الـ kernel هو اللي بيعمل schedule للـ thread مش معناه إن الـ library بتاعته كلها عايشة في الـ kernel.

---

## 13. الـ Multithreading models

الـ **multithreading model** هو العلاقة بين الـ user threads بتوع البرنامج والـ kernel threads اللي بتشغّلهم. الأربع models هما **many-to-one**، و**one-to-one**، و**many-to-many**، والـ **two-level** model.

ليه الـ mapping مهم؟ فيه تلات حقايق عن الـ kernel threads هي اللي بتحرك كل trade-off تحت:

- **الـ kernel threads بس هما اللي بيتعملهم schedule.** الـ scheduler بتاع الـ kernel بيحط الـ kernel threads على الـ logical CPUs؛ وماعندوش أي فكرة عن الـ user threads اللي مش شايفهم. فعدد الـ kernel threads بيحدد كام thread من threads البرنامج يقدروا يشتغلوا في نفس اللحظة.
- **الـ Blocking بيحصل للـ kernel threads.** لما thread يعمل blocking system call، الـ kernel بينيّم الـ kernel thread اللي عمله، ومعاه أي user threads معتمدين عليه.
- **الـ kernel threads بتكلّف resources من الـ kernel.** كل واحد فيهم محتاج kernel memory (يعني kernel stack خاصة بيه وcontrol block) وشغل scheduling، فإنك تعمل كتير منهم مش ببلاش.

كل ما الـ kernel threads تكتر، يبقى فيه parallelism أكتر وblocking أقل؛ وكل ما تقل، التكلفة بتقل. وكل model بيختار نقطة مختلفة على الـ trade-off ده.

### Many-to-one

**كذا user-level thread بيتعملهم map على kernel thread واحد.** الـ thread library بتقلب بين الـ user threads جوه الـ process، والـ kernel شايف thread واحد بس يقدر يعمله schedule.

```mermaid
flowchart TB
    subgraph US["user space"]
        U1["user thread 1"]
        U2["user thread 2"]
        U3["user thread 3"]
        U4["user thread 4"]
    end
    subgraph KS["kernel space"]
        K["kernel thread"]
    end
    U1 --> K
    U2 --> K
    U3 --> K
    U4 --> K
```

ده ليه عيبين كبار:

- **لما thread واحد يعمل block، الكل بيعمل block.** لو user thread عمل blocking system call (مثلًا قراية بتستنى الـ disk)، الـ kernel thread الوحيد بيعمل block، ومعاه كل الـ user threads بتوع الـ process، حتى اللي عندهم شغل يعملوه.
- **مفيش parallelism على multicore system.** الـ kernel بيعمل schedule للـ kernel thread الوحيد على core واحد في المرة، فـ user thread واحد بس يقدر يشتغل في أي لحظة. (الـ slide بتقولها كده: "only one may be in the kernel at a time".)

**أنظمة قليلة بس اللي بتستخدم الـ model ده دلوقتي.** الأمثلة اللي في الـ slides هي **Solaris Green Threads** (دي thread library لـ Solaris، واتستخدمت كمان في النسخ الأولى من Java) و**GNU Portable Threads**.

### One-to-one

**كل user-level thread بيتعمله map على kernel thread خاص بيه**، فـ **إنشاء user-level thread بيعمل kernel thread**.

```mermaid
flowchart TB
    subgraph US["user space"]
        U1["user thread 1"]
        U2["user thread 2"]
        U3["user thread 3"]
        U4["user thread 4"]
    end
    subgraph KS["kernel space"]
        K1["kernel thread 1"]
        K2["kernel thread 2"]
        K3["kernel thread 3"]
        K4["kernel thread 4"]
    end
    U1 --> K1
    U2 --> K2
    U3 --> K3
    U4 --> K4
```

- بيدّي **concurrency أكتر من many-to-one**: لما thread يعمل blocking system call، الـ kernel thread بتاعه بس هو اللي بيعمل block، والـ kernel يقدر يشغّل thread تاني في الوقت ده.
- الـ kernel يقدر يعمل schedule للـ kernel threads على cores مختلفة، فالـ threads تقدر تشتغل **بالتوازي (in parallel)**، بعدد الـ logical CPUs المتاحة في نفس الوقت.
- التكلفة: كل user thread محتاج kernel thread، والـ kernel threads بتاخد kernel memory وشغل scheduling، فـ **عدد الـ threads في الـ process ساعات بيبقى محدود** بسبب الـ overhead ده.

أمثلة: **Windows** و**Linux**. وبرامج الـ Pthreads اللي في الـ note دي بتشتغل كده على Linux.

### Many-to-many

**كذا user-level thread بيتعملهم multiplex على كذا kernel thread**، غالبًا على عدد **أقل أو مساوي** من الـ kernel threads. الـ library بتدّي أي user threads جاهزين لأي kernel threads فاضيين.

```mermaid
flowchart TB
    subgraph US["user space"]
        U1["user thread 1"]
        U2["user thread 2"]
        U3["user thread 3"]
        U4["user thread 4"]
    end
    M(("thread library<br/>assigns"))
    subgraph KS["kernel space"]
        K1["kernel thread 1"]
        K2["kernel thread 2"]
        K3["kernel thread 3"]
    end
    U1 --> M
    U2 --> M
    U3 --> M
    U4 --> M
    M --> K1
    M --> K2
    M --> K3
```

- **بيسمح للـ operating system إنه يعمل عدد كفاية من الـ kernel threads**: كفاية عشان يستخدم الـ cores ويفضل شغال لما شوية threads يعملوا block، من غير ما يدفع تمن kernel thread لكل user thread.
- البرنامج يقدر يعمل user threads قد ما هو عايز. بس كام واحد فيهم **بيشتغلوا** في نفس اللحظة ده محدود من ناحيتين: بعدد الـ kernel threads اللي runnable (مش blocked) وعندها user thread تشغّله، وبعدد الـ logical CPUs المتاحة. وباقي الـ user threads بيبقوا ready بس مستنيين.
- مثال: **Windows مع الـ ThreadFiber package**. غير كده الـ model ده **مش منتشر أوي**، عشان صعب في الـ implementation.

ليه صعب؟ لازم اتنين schedulers يتعاونوا. الـ library بتقرر أنهي user thread يشتغل على أنهي kernel thread، والـ kernel بيقرر أنهي kernel thread يشتغل على أنهي CPU. لما kernel thread يعمل block في system call، الـ kernel لازم يبلّغ الـ library، عشان الـ library تنقل الـ user threads التانيين الجاهزين بتوعها لـ kernel thread لسه يقدر يشتغل، أو تطلب kernel thread تاني. وإنك تظبط التنسيق ده صح، وبسرعة، شغل أكتر بكتير من الـ one-to-one، اللي فيه الـ kernel لوحده بيعمل كل الـ scheduling.

### الـ Two-level model

الـ two-level model **شبه الـ many-to-many، بس كمان بيسمح إن user thread يتعمله bind على kernel thread**. أغلب الـ user threads بيتعملهم multiplex زي الـ many-to-many، بس الـ thread المهم ممكن يبقى ليه kernel thread خاص بيه.

```mermaid
flowchart TB
    subgraph US["user space"]
        U1["user thread 1"]
        U2["user thread 2"]
        U3["user thread 3"]
        U4["user thread 4"]
        U5["user thread 5<br/>(bound)"]
    end
    M(("thread library<br/>assigns"))
    subgraph KS["kernel space"]
        K1["kernel thread 1"]
        K2["kernel thread 2"]
        K3["kernel thread 3"]
        K4["kernel thread 4"]
    end
    U1 --> M
    U2 --> M
    U3 --> M
    U4 --> M
    M --> K1
    M --> K2
    M --> K3
    U5 --> K4
```

الـ user threads من 1 لـ 4 بيشاركوا في الـ kernel threads من 1 لـ 3 زي الـ many-to-many؛ والـ user thread رقم 5 بيبقى **bound** على الـ kernel thread رقم 4، اللي هو بس اللي بيستخدمه، فعمره ما بيستنى الـ library تدّيله kernel thread.

### الأربع models جنب بعض

| الـ Model | User : kernel threads | لما thread واحد يعمل block | parallel على الـ multicore؟ | العيب الأساسي | أمثلة |
|---|---|---|---|---|---|
| Many-to-one | many : 1 | **الكل** بيعمل block | لأ | blocking call واحدة بتوقف كل الـ threads، وcore واحد بس اللي بيتستخدم | Solaris Green Threads، وGNU Portable Threads |
| One-to-one | 1 : 1 | الـ thread ده بس | آه | kernel thread لكل user thread، فعدد الـ threads ساعات بيبقى محدود | Windows، وLinux |
| Many-to-many | many : many أقل أو مساوي | الباقيين بيكملوا شغل على الـ kernel threads التانيين | آه، لحد عدد الـ kernel threads اللي runnable وعدد الـ logical CPUs | صعب في الـ implementation: الـ library والـ kernel لازم ينسّقوا مع بعض | Windows مع ThreadFiber |
| Two-level | many-to-many ومعاه bound threads | زي الـ many-to-many | آه، زي الـ many-to-many | زي الـ many-to-many، وكل bound thread بيكلّف kernel thread | مفيش أمثلة في الـ slides |

> [!question]- عندك process فيها أربع user threads، والـ thread رقم 2 عمل blocking read. في أنهي models الـ thread رقم 3 يقدر يكمّل شغل؟
> في الـ one-to-one، والـ many-to-many، والـ two-level. أما في الـ many-to-one، فالقراية بتاعة الـ thread رقم 2 بتعمل block للـ kernel thread الوحيد، فالـ threads 1 و3 و4 بيفضلوا واقفين لحد ما ترجع.

---

## 14. ربط الـ thread بـ CPU

الـ slides بتكمّل بعد الـ two-level model ببرنامج Pthreads بيثبّت thread 0 على CPU معين. البرنامج بيعمل أربع threads؛ كل واحد بيطبع هو شغال على أنهي CPU، خمس مرات، وبين كل مرة والتانية ثانية. الـ slides كاتباه بـ C++، وبتحدد الـ CPU بعد ما الـ thread يتعمل:

```c
pthread_create(&threads[i], NULL, threadFunc, &ids[i]);
if (i == 0) {
    cpu_set_t cpuset;
    CPU_ZERO(&cpuset);        // empty set of CPUs
    CPU_SET(0, &cpuset);      // add CPU 0
    pthread_setaffinity_np(threads[i], sizeof(cpu_set_t), &cpuset);
}
```

الـ **CPU affinity** بتاعة الـ thread هي الـ set بتاعة الـ logical CPUs (القسم 10) اللي الـ scheduler مسموحله يشغّله عليها. الـ `CPU_ZERO` بتفضّي الـ set، و`CPU_SET(0, &cpuset)` بتضيف logical CPU 0 ليها، و`pthread_setaffinity_np` بتخلي الـ set دي هي الـ affinity بتاعة الـ thread. الـ thread الجديد بيبدأ بالـ affinity بتاعة الـ thread اللي عمله، فالـ threads من 1 لـ 3 هنا بيفضلوا بالـ affinity بتاعة `main`، اللي عادةً بتسمح بأي CPU الـ process مسموحلها تستخدمه.

ليه تثبّت thread أصلًا؟ الـ slides بتقول بس "run on a specific CPU"؛ والسبب المعتاد (إضافة) هو **cache reuse**. الـ thread الشغال بيملا الـ caches بتوع الـ core بتاعه، زي [[Lecture 1 - Introduction#Dual-core design|الـ L1 cache اللي جوه كل core]]، بالـ data بتاعته. ولو اشتغل على نفس الـ CPU المرة الجاية، ممكن جزء من الـ data دي يكون لسه موجود، فيشتغل أسرع. ده مكسب محتمل، مش مضمون: الـ threads التانيين اللي بيشتغلوا على نفس الـ CPU في النص ممكن يطلّعوا الـ data دي من الـ cache. والتثبيت ليه تكلفة كمان، عشان thread 0 لازم يستنى CPU 0 حتى لو فيه CPUs تانية فاضية.

> [!warning] الـ CPU affinity مش هي الـ "bound" بتاع الـ two-level model
> الـ slide حاطة الكود ده تحت عنوان "Two-level Model"، بس الفكرتين مشتركين في كلمة *binding* وبس. الـ two-level model بيعمل bind لـ user thread على **kernel thread**؛ أما الـ CPU affinity فبتحصر الـ thread في set من الـ **CPUs**. في Linux كل Pthread أصلًا ليه kernel thread خاص بيه (one-to-one)، والكود ده مابيغيّرش الـ mapping ده.

> [!danger] كود الـ slide بيعمل race مع thread 0
> الـ affinity بتتحدد بس بعد ما `pthread_create` ترجع. وساعتها thread 0 ممكن يكون شغال أصلًا، وممكن يطبع أول سطر بتاعه، أو أكتر، من CPU تاني. ولو حطيت الـ affinity في الـ attributes بتوع الـ thread قبل ما تعمله، الـ race ده مش هيحصل.

ده البرنامج كله بـ C ومعاه التصليح ده (من عندنا). الـ `pthread_attr_init` بتملا attributes object بالـ defaults، و`pthread_attr_setaffinity_np` بتضيف الـ CPU set ليه، و`pthread_create` بتبدأ الـ thread بالـ attributes دي:

<!-- check-code: skip -->
```c
#define _GNU_SOURCE                     /* for the Linux-only *_np calls */
#include <pthread.h>
#include <sched.h>
#include <stdio.h>
#include <string.h>
#include <unistd.h>

#define NUM_THREADS 4

static void *thread_func(void *arg) {
    int id = *(int *)arg;
    for (int i = 0; i < 5; i++) {
        int cpu = sched_getcpu();         /* returns -1 and sets errno on failure */
        if (cpu == -1) {
            perror("sched_getcpu");
            return NULL;
        }
        printf("Thread %d running on CPU %d\n", id, cpu);
        sleep(1);
    }
    return NULL;
}

int main(void) {
    pthread_t threads[NUM_THREADS];
    int ids[NUM_THREADS];
    int created = 0;                      /* threads started so far */
    int err = 0;

    for (int i = 0; i < NUM_THREADS; i++) {
        ids[i] = i;

        pthread_attr_t attr;
        err = pthread_attr_init(&attr);   /* default attributes */
        if (err != 0) {
            fprintf(stderr, "pthread_attr_init: %s\n", strerror(err));
            break;
        }

        if (i == 0) {
            /* Thread 0 may run only on logical CPU 0. */
            cpu_set_t cpuset;
            CPU_ZERO(&cpuset);
            CPU_SET(0, &cpuset);
            err = pthread_attr_setaffinity_np(&attr, sizeof cpuset, &cpuset);
            if (err != 0)
                fprintf(stderr, "pthread_attr_setaffinity_np: %s\n", strerror(err));
        }

        if (err == 0) {
            /* Fails if CPU 0 is offline or not allowed for this process. */
            err = pthread_create(&threads[i], &attr, thread_func, &ids[i]);
            if (err != 0)
                fprintf(stderr, "pthread_create: %s\n", strerror(err));
        }

        pthread_attr_destroy(&attr);      /* the new thread keeps its own copy */
        if (err != 0)
            break;
        created++;
    }

    /* Join every thread that was started, even after an error. */
    for (int i = 0; i < created; i++) {
        int join_err = pthread_join(threads[i], NULL);
        if (join_err != 0) {
            fprintf(stderr, "pthread_join: %s\n", strerror(join_err));
            err = join_err;
        }
    }
    return err == 0 ? 0 : 1;
}
```

حاجات لازم تعرفها قبل ما تشغّله:

- **ده Linux بس.** الـ suffix اللي هو `_np` معناه *non-portable*: الـ calls دي GNU extensions، مش Pthreads standard، ومحتاجة `#define _GNU_SOURCE` قبل أول `#include`. والـ `sched_getcpu` هي كمان GNU function، وعلى عكس الـ Pthreads calls بتبلّغ عن الفشل بطريقة الـ `errno` (القسم 3)، فالكود بيستخدم `perror`.
- **الـ CPU 0 لازم يكون online ومسموح بيه.** في container أو Linux *cpuset* بيستبعد CPU 0، الـ mask المطلوب مافيهوش أي CPU ينفع يتستخدم. وساعتها `pthread_create` بتفشل (غالبًا بـ `EINVAL`)، والبرنامج بيبلّغ عن ده.
- **التنضيف لما يحصل فشل.** كل ما `pthread_attr_init` تنجح، الـ loop بتعمل call لـ `pthread_attr_destroy` كمان، وبعد أي error البرنامج برضه بيعمل join للـ threads اللي بدأها قبل ما يرجع.

لو كل الـ calls نجحت، thread 0 بيطبع `running on CPU 0` الخمس مرات، عشان الـ affinity بتاعته فيها logical CPU 0 بس. والتلات threads التانيين يقدروا يشتغلوا على أي logical CPU مسموح بيه في الـ affinity mask اللي ورثوه من `main`. ورقم الـ CPU اللي بيقروه بـ `sched_getcpu` ممكن يتغير من iteration للتانية. والـ logical CPU 0 ممكن يكون core كامل، أو hardware thread واحد من core (القسم 10). وترتيب السطور بيتغير من run للتانية.

---

## 15. الـ simulator بتاع الـ thread models

الـ simulator اللي في الـ slides بيعمل خمس threads، من T0 لـ T4، تحت تلات models جنب بعض. والـ screenshot متاخد في نص الـ run:

| الـ Model | T0 | T1 | T2 | T3 | T4 | شغالين في نفس الوقت |
|---|---|---|---|---|---|---|
| One-to-one | Running | Running | Running | Running | Running | الخمسة كلهم |
| Many-to-one | Finished | Running | Ready | Ready | Ready | 1 |
| Many-to-many | Finished | Finished | Running | Running | Ready | 2 |

- **One-to-one**: كل thread ليه kernel thread خاص بيه، فالخمسة بيشتغلوا مع بعض.
- **Many-to-one**: فيه kernel thread واحد، فالـ threads بتشتغل **واحد واحد**: T0 خلص، وT1 شغال، ومن T2 لـ T4 مستنيين.
- **Many-to-many**: الخمس threads بيشاركوا في عدد أقل من الـ kernel threads (اتنين في الـ run دي)، فاتنين بس بيشتغلوا في المرة: T0 وT1 خلصوا، وT2 وT3 شغالين، وT4 مستني kernel thread يفضى.

الـ simulator بيفترض إن فيه logical CPU لكل kernel thread. في machine حقيقية، إن الـ thread يكون **runnable** (عنده kernel thread مش blocked) مش زي إنه يكون **running**: عدد الـ threads اللي بتشتغل في نفس اللحظة على الأكتر قد عدد الـ logical CPUs المتاحة، والباقيين بيستنوا في الـ Ready state وبياخدوا أدوار. تحت الـ one-to-one على machine فيها 4 logical CPUs، على الأكتر 4 من الخمس threads هيبقوا running في أي لحظة؛ وتحت الـ many-to-many باتنين kernel threads، اتنين على الأكتر، وده بس لو فيه اتنين logical CPUs فاضيين ليهم.

---

## 16. الـ Thread pools

الـ multithreaded server اللي في القسم 5 بيعمل thread جديد لكل request. ده ليه تكلفتين: الوقت اللي بياخده إنشاء كل thread وبعدين إنهاؤه، و**مفيش حد** لعدد الـ threads الموجودة. موجة requests ممكن تعمل threads كتير لدرجة إن السيستم يخلص منه الـ memory أو وقت الـ CPU.

الـ **thread pool** بيحل المشكلتين. الـ process **بتعمل عدد من الـ threads في pool** أول ما تبدأ، وهما **بيستنوا شغل**. لما request يوصل، الـ server بيدّيه لـ thread فاضي في الـ pool بدل ما يعمل واحد جديد؛ ولما الـ thread يخلص، بيرجع للـ pool ويستنى الـ request اللي بعده. ولو مفيش thread فاضي، الـ request بيستنى في queue لحد ما واحد يفضى. المميزات:

- **إنك تخدم request بـ thread موجود أصلًا غالبًا أسرع شوية** من إنك تعمل thread جديد ليه.
- الـ pool **بيحدد عدد الـ worker threads اللي بيديرهم** بـ **حجم الـ pool**.

خليك دقيق في النقطة التانية دي. الحد ده بينطبق على **الـ worker threads اللي الـ pool بيديرهم**: الـ application ممكن يبقى عنده threads تانية بتوعه، زي الـ thread اللي بيستقبل الـ requests. وكمان الحد على عدد الـ threads مش ضمان ضد الـ overload: لو الـ requests بتوصل أسرع ما الـ workers بيخلصوها، الـ queue بتاعة الـ requests المستنية بتفضل تكبر. اللي الـ pool بيضمنه فعلًا إن موجة requests ماتقدرش تعمل عدد لا نهائي من الـ threads.

الـ pool ليه ميزتين **اتنين**، مش واحدة: بيوفّر وقت الإنشاء **وكمان** بيحدد عدد الـ threads.

### الـ simulator بتاع الـ thread pool

الـ slides بتقارن تشغيل ست tasks، من T1 لـ T6، بـ pool ومن غير pool. كل screenshot فيه Gantt chart: صف لكل task، فيه bar من اللحظة اللي الـ task بدأت فيها للحظة اللي خلصت فيها.

| | من غير thread pool | بـ thread pool (فيه 3 workers) |
|---|---|---|
| الـ Threads | thread جديد لكل task: سطر الـ status بيقول `Threads: 6` | 3 worker threads، بيتعاد استخدامهم |
| الـ tasks بتبدأ إمتى | من T1 لـ T6 بيبدأوا ورا بعض، كل واحدة متأخرة شوية عن اللي قبلها | الـ T1، والـ T2، والـ T3 بيبدأوا مع بعض. الـ T3 بتخلص الأول، والـ worker بتاعها بياخد T4؛ والـ T2 بتخلص بعدها، والـ worker بتاعها بياخد T5؛ والـ T1 بتخلص في الآخر، والـ worker بتاعها بياخد T6. |
| الوقت الكلي اللي ظاهر | 1.51 s | 2.18 s |
| شرح الـ simulator | كل task بتشتغل في thread خاص بيها؛ overhead عالي من إنشاء threads كتير؛ التنفيذ concurrent بس أقل كفاءة | عدد ثابت من الـ worker threads بيتعامل مع كل الـ tasks؛ الـ threads بيتعاد استخدامهم، فالـ overhead بتاع الإنشاء أقل |

الـ charts بتوضح فكرة الـ **queueing**. الـ bars بتوري مدد مختلفة للـ tasks في كل run. مثلًا، الـ T1 بتاخد وقت أطول بكتير من T2 من غير الـ pool، وتقريبًا نفس وقت T2 بالـ pool. والأوقات الكلية (1.51 s و2.18 s) لوحدها ماتقدرش تثبت أنهي طريقة هتبقى أسرع لنفس الـ workload. ده بيعتمد على عوامل زي تكلفة إنشاء الـ thread، وعدد الـ tasks اللي بتوصل مع بعض، وعدد الـ logical CPUs المتاحة.

اللي الـ charts بتوريه فعلًا هو **الانتظار**. من غير pool، الست tasks كلهم شغالين مع بعض. أما مع 3 workers، فمن T4 لـ T6 بيقعدوا في الـ queue لحد ما worker يفضى، وكل واحدة فيهم بتبدأ في نفس اللحظة اللي task قبلها بتخلص فيها.

> [!question]- اعمل trace: عندك pool فيه 2 workers، والـ tasks اللي هي T1 (مدتها 4 s)، وT2 (مدتها 2 s)، وT3 (مدتها 3 s) بتوصل عند الوقت 0 وبتتوزع بالترتيب ده. الـ T3 بتبدأ إمتى، والشغل كله بيخلص إمتى؟
> الـ T1 والـ T2 بيبدأوا مع بعض على الاتنين workers. الـ T2 بتخلص عند 2 s، فالـ worker بتاعها بياخد T3، اللي بتشتغل من 2 s لحد 5 s؛ والـ T1 بتخلص عند 4 s. الشغل كله بيخلص عند 5 s، والـ T3 قضت أول 2 s بتوعها مستنية في الـ queue.

---

## الـ Cheat sheet

- **الـ Thread**: هو flow of execution واحد جوه process (يعني "lightweight process"). الـ threads بتوع process واحدة **بيشاركوا في الـ code، والـ data (الـ globals والـ heap)، والـ open files** في address space واحد؛ وكل واحد فيهم ليه **registers وPC وstack بتوعه**. إنشاء الـ thread خفيف (light-weight)؛ وإنشاء الـ process تقيل (heavy-weight): محتاج PCB جديد وaddress space منفصل، غالبًا بـ copy-on-write. والـ kernels هي كمان multithreaded.
- **الـ Pthreads**: الـ `pthread_create(&tid, attr, func, arg)` بتبدأ `void *func(void *)`؛ و`pthread_join(tid, &result)` بتستناه (النسخة بتاعة الـ threads من `waitpid`)؛ و`pthread_attr_init` بتجهز attributes بالـ defaults (وقيمة `NULL` معناها الـ defaults). بيرجّعوا 0 أو error number (ومابيغيّروش `errno`؛ اطبعه بـ `strerror`). اعمل compile بـ `-pthread`. ادّي كل thread الـ argument الخاص بيه، اللي بيعيش أكتر منه (يعني `&ids[i]`، وعمرك ما تبعت `&i`: ده data race، و`i` بيبطل يبقى موجود لما الـ loop تخلص).
- **ترتيب الـ output** بتاع الـ threads بيتغير من run للتانية، والـ thread ممكن يشتغل قبل ما `pthread_create` ترجع. أي حاجة بتتطبع بعد `pthread_join` بتيجي بعد كل اللي الـ thread اللي اتعمله join طبعه. والرجوع من `main` بينهي كل الـ threads.
- **الـ Multithreaded server**: بيشتغل كده: (1) يستقبل request، (2) يعمل thread يخدمه، (3) يرجع يسمع تاني. والـ single-threaded server اللي بيستخدم blocking calls بيخدم client واحد في المرة.
- **المميزات**: الـ responsiveness، والـ resource sharing، والـ economy، والـ scalability. صعوبة الـ debugging تحدي، مش ميزة.
- **تحديات الـ multicore**: الـ dividing activities، والـ data splitting، والـ balance، والـ data dependency، والـ testing and debugging (مش "enough cores").
- **الـ Threads في مقابل الـ processes**: الـ threads بيشاركوا في الـ memory وبيتواصلوا عن طريق الـ variables، بس الـ fatal error في thread واحد غالبًا بينهي الـ process كلها؛ أما الـ processes فمحتاجة IPC بس معزولة عن بعض. الـ `waitpid(pid, &status, 0)` بتستنى الـ child ده بالذات (وجرّب تاني لو رجعت `EINTR`)؛ و`WIFEXITED` مع `WEXITSTATUS`، و`WIFSIGNALED` مع `WTERMSIG`، بيقولوا الـ child خلص إزاي. الـ `execl` بتاخد path؛ والـ `execlp` كمان بتدور في `PATH`.
- **الـ Concurrency**: أكتر من task بيتقدموا (ده ممكن على logical CPU واحد، عن طريق الـ scheduler). **الـ Parallelism**: أكتر من task بيشتغلوا في نفس اللحظة (محتاجة أكتر من logical CPU). الـ parallelism معناها إن فيه concurrency؛ بس العكس مش صحيح.
- **الـ Data parallelism**: نفس العملية على subsets مختلفة من نفس الـ data. **الـ Task parallelism**: عمليات مختلفة (threads) على cores مختلفة، على نفس الـ data أو على data مختلفة؛ وتقسيم الـ data مش شرط.
- **الـ User threads**: البرنامج بيعملهم ويديرهم عن طريق الـ API بتاع thread library (زي Pthreads، وWindows، وJava)؛ والـ kernel داخل فيهم قد إيه ده بيعتمد على الـ library والـ OS. **الـ Kernel threads**: الـ kernel هو اللي بيديرهم (Windows، وLinux، وMac OS X، وiOS، وAndroid). والـ library بتتعمل implement في الـ user space (بـ function calls عادية) أو في الـ kernel (بـ system calls)، أو خليط من الاتنين، زي الـ Pthreads في Linux.
- **الـ Models**: الـ many-to-one (واحد يعمل block، الكل يعمل block؛ مفيش parallelism؛ Solaris Green Threads، وGNU Portable Threads)، والـ one-to-one (بيدّي concurrency أكتر، وparallel؛ عدد الـ threads ساعات بيبقى محدود؛ Windows، وLinux)، والـ many-to-many (كتير على عدد أقل أو مساوي من الـ kernel threads؛ الـ threads الشغالة محدودة بعدد الـ kernel threads اللي runnable وعدد الـ logical CPUs؛ صعب في الـ implementation؛ Windows ThreadFiber؛ نادر)، والـ two-level (يعني many-to-many، ومعاه user threads **bound** كل واحد على kernel thread خاص بيه).
- **الـ CPU affinity** (في Linux عن طريق `pthread_attr_setaffinity_np`، و`sched_getcpu`): بتحصر الـ thread في set من الـ logical CPUs، غالبًا عشان الـ cache reuse (محتمل، مش مضمون). الـ threads الجديدة بتورث الـ affinity بتاعة اللي عملها. ومش هي نفس الـ binding بتاع الـ two-level. حطها في الـ attributes قبل `pthread_create`؛ والـ CPU لازم يكون online ومسموح بيه.
- **الـ Thread pool**: عبارة عن threads متعملة مقدمًا بتستنى شغل. المميزات: خدمة أسرع شوية، وعدد الـ worker threads محدود بحجم الـ pool. والـ tasks الزيادة بتستنى في queue، فالـ pool الصغير ممكن يخلي الـ tasks تستنى.

---
tags: [cs506, c, processes, pcb, scheduling-queues, fork, ipc, producer-consumer]
course: "CS506"
lecture: 2
date: 2026-12-14
source: "Lecture 2 Processes.pdf"
source_hash: 1cfd3001463f
---
# المحاضرة 2: الـ Processes

> [!summary] الفكرة في سطر واحد
> الـ **process هي برنامج وهو بيتنفذ**: كود ومعاه program counter، وregisters، وstack، وdata، وheap، والـ operating system بيعرفها عن طريق الـ **process control block (PCB)** بتاعها. الـ operating system بينقل الـ processes بين **states** و**queues**، وبيقلب الـ CPU بينهم بـ **context switch** (overhead صافي)، وبيعملهم بـ `fork()` و`exec()`، وبيخليهم يتعاونوا عن طريق **shared memory** أو **message passing**، ولو الوصول للداتا المشتركة مش متزامن بيحصل **race condition**.

اللي قبلها: [[Lecture 1 - Introduction]] · اللي بعدها: [[Lecture 3 - Threads and Concurrency]]

> [!info] المحتوى ده جاي منين
> الأقسام ماشية ورا الـ slides (الـ Chapter 3 في الكتاب)، والـ quiz بيغطي أسئلة الـ practice sheet من 1 لـ 37. الـ trace tables بتورّيك الخطوات اللي في screenshots الـ simulator. ضفنا شرح قصير من الكتاب عن الـ zombies، والـ orphans، والـ circular buffer اللي من غير counter. كل إضافة وكل تصحيح للـ slides متوضح في مكانه.

---

## 1. فكرة الـ process

الـ operating system بيشغّل برامج كتير، وكل واحد فيهم بيشتغل كـ **process**. الـ **process هي برنامج وهو بيتنفذ**. في الـ single-threaded processes اللي المحاضرة دي بتبدأ بيها، التنفيذ بيمشي بشكل **sequential**: الـ process ليها program counter واحد، فالـ instructions بتاعتها بتشتغل واحدة ورا التانية، عمرها ما بتشتغل بالتوازي مع بعض. (القسم 5 بيضيف الـ threads، اللي بتدّي الـ process الواحدة كذا program counter.)

الفرق بين الـ program والـ process:

| | الـ Program | الـ Process |
|---|---|---|
| هو إيه | **executable file** متخزن على الـ disk | البرنامج ده متحمّل في الـ memory وشغال |
| طبيعته | **Passive**: لستة instructions | **Active**: ليها مكان حالي وداتا بتتغير |
| كام واحد | ملف واحد | ممكن كذا process يشغّلوا نفس البرنامج |

البرنامج بيبقى process لما الـ executable file بتاعه يتحمّل في الـ memory. واتنين users بيشغّلوا نفس الـ editor بيعملوا اتنين processes من برنامج واحد.

الـ process ليها **كذا جزء**:

- كود البرنامج، واسمه **text section**؛
- **النشاط الحالي** بتاعها: الـ **program counter** (الـ address بتاع الـ instruction اللي جاية) والـ processor registers؛
- الـ **stack**، وبتشيل داتا مؤقتة: الـ function parameters، والـ return addresses، والـ local variables؛
- الـ **data section**، وبيشيل الـ global variables؛
- الـ **heap**، وبيشيل الـ memory اللي بتتعملها allocation بشكل dynamic وقت التشغيل (بـ `malloc()` في C).

---

## 2. الـ Process في الـ memory

الـ slides بتستخدم الـ layout الكلاسيكي بتاع الكتاب للـ address space بتاع الـ process:

| الـ Address | الـ Section | بيكبر |
|---|---|---|
| max | **stack** | لتحت، ناحية الـ addresses الأصغر |
| | (مساحة فاضية) | |
| | **heap** | لفوق، ناحية الـ addresses الأكبر |
| | **data** | حجمه ثابت |
| 0 | **text** | حجمه ثابت |

الـ text والـ data sections حجمهم ثابت، بيتحدد لما البرنامج يتحمّل. أما الـ stack والـ heap فلأ: الـ stack بتكبر كل ما function يتعملها call (وبتصغر لما ترجع)، والـ heap بيكبر كل ما memory تتعملها allocation. ولا حجم فيهم معروف من الأول، فالـ layout بيحطهم في الطرفين المعاكسين لمنطقة فاضية واحدة ويسيبهم يكبروا ناحية بعض. بالطريقة دي المساحة الفاضية بتبقى محجوزة للـ **اتنين**، واللي يحتاج أكتر يقدر ياخد أكتر منها.

الاتجاه بالظبط بيعتمد على الـ architecture، بس في الأنظمة المشهورة اللي هتستخدمها (x86-64، وARM)، الـ stack فعلًا بتكبر لتحت زي ما هو موضح.

### الـ memory layout بتاع برنامج C

الـ slides بتوضح كل جزء من برنامج الـ C ده بيروح فين. الـ check على `NULL`، والـ call لـ `free`، والـ casts لـ `(void)` دول من عندنا: البرنامج اللي في الـ slides عمره ما بيشيّك على الـ array ولا بيحررها، وعمره ما بيستخدم `argc` و`argv`، ودول موجودين بس عشان يوضحوا هما عايشين فين.

```c
#include <stdio.h>
#include <stdlib.h>

int x;          /* global, uninitialized */
int y = 15;     /* global, initialized */

int main(int argc, char *argv[])
{
    int *values;    /* local variables */
    int i;

    (void)argc;     /* unused here */
    (void)argv;

    values = (int *)malloc(sizeof(int) * 5);
    if (values == NULL)
        return 1;   /* allocation failed */

    for (i = 0; i < 5; i++)
        values[i] = i;

    free(values);
    return 0;
}
```

في برنامج C، الـ data section بيتقسم لاتنين:

| جزء البرنامج | الـ Section |
|---|---|
| `argc` و`argv` (الـ command-line arguments) | فوق الـ stack، في أعلى الـ memory |
| `values` و`i` (الـ local variables بتوع `main`) | **stack** |
| الـ 5 قيم من نوع `int` اللي `malloc` بتحجز لهم مساحة | **heap** |
| `x` (global، من غير قيمة أولية) | **uninitialized data** |
| `y = 15` (global بقيمة أولية) | **initialized data** |
| الـ machine code بتاع `main` | **text** |

الجزئين بتوع الـ data بيختلفوا في اللي الـ executable file محتاج يخزنه. الـ global اللي ليه initialization زي `y` محتاج قيمته (15) تتحفظ في الملف. أما الـ global اللي مالوش initialization زي `x` فمش محتاج أي حاجة تتحفظ: C بتضمن إن الـ globals اللي من غير initializer بتبدأ بـ **0**، فالـ loader بيحجز لها memory متملية أصفار وخلاص.

خد بالك إن الـ pointer اللي اسمه `values` نفسه local variable على الـ stack؛ الـ block اللي بيشاور عليه بس هو اللي على الـ heap.

الـ simulator اللي في الـ slides بيشغّل مثال تاني. مكتوب كـ C سليمة (الـ slide فيها `printf(y)`، ودي مش بتعمل compile بالمعنى المقصود؛ هي قصدها "اطبع القيمة اللي `y` بيشاور عليها")، ومعاه نفس نوع الـ check و`free` متضافين:

```c
#include <stdio.h>
#include <stdlib.h>

int l, g = 10;              /* globals */

int main() {
    int x;
    x = 5;
    (void)x;                /* ours: x is never read */
    int *y;
    y = (int *)malloc(sizeof(int));
    if (y == NULL)
        return 1;
    *y = 50;
    printf("%d\n", *y);     /* prints 50 */
    free(y);
    return 0;
}
```

> [!question]- الـ `l` والـ `g` والـ `x` والـ `y` والقيمة 50 عايشين فين؟
> الـ `l` والـ `g` دول globals، فهما في **الـ data section**: الـ `l` مالوش initializer، فهو في **الـ uninitialized data** وبيبدأ بـ 0؛ والـ `g = 10` في **الـ initialized data**. الـ `x = 5` والـ pointer اللي اسمه `y` دول locals، فهما على **الـ stack**. والـ `int` اللي شايل **50** اتعمله allocation بـ `malloc`، فهو على **الـ heap**. والكود بتاع `main` في **الـ text section**.

---

## 3. الـ Process state

والـ process بتتنفذ، الـ **state** بتاعتها بتتغير. الـ slides بتستخدم الـ **five-state model** الـ standard:

| الـ State | معناها |
|---|---|
| **New** | الـ process بتتعمل |
| **Ready** | الـ process مستنية تتدّي لـ processor |
| **Running** | الـ instructions بتاعتها بتتنفذ |
| **Waiting** | الـ process مستنية event يحصل (I/O يخلص، أو signal) |
| **Terminated** | الـ process خلصت تنفيذ |

```mermaid
flowchart LR
    N((new)) -->|admitted| R((ready))
    R -->|scheduler dispatch| Ru((running))
    Ru -->|"interrupt (preempted)"| R
    Ru -->|"blocking I/O or event wait"| W((waiting))
    W -->|"I/O or event completion"| R
    Ru -->|exit| T((terminated))
```

كل سهم ليه سبب:

- **من new لـ ready** (لما يتعملها admit): الـ process اتعملت ومسموح لها تنافس على الـ CPU.
- **من ready لـ running** (عن طريق الـ scheduler dispatch): الـ **scheduler**، الجزء من الـ operating system اللي بيختار أنهي process تشتغل بعد كده (شوف [[Lecture 1 - Introduction#Multitasking (timesharing)|الـ CPU scheduling]] في المحاضرة 1)، بيدّيها الـ CPU. في الـ model ده، الـ dispatch هو الطريق الوحيد للخروج من ready.
- **من running لـ ready** (بسبب interrupt): بييجي [[Lecture 1 - Introduction#7. Interrupts|interrupt]] والـ operating system بيقرر **يعمل preempt** للـ process، مثلًا لأن الـ timer بيقول إن الـ time slice بتاعها خلص. هي لسه تقدر تشتغل؛ بس مش معاها الـ CPU.
- **من running لـ waiting** (بسبب blocking I/O أو event wait): طلبت I/O لازم تستناه، أو لازم تستنى event، فماتقدرش تكمّل حتى لو اتدّت الـ CPU.
- **من waiting لـ ready** (لما الـ I/O أو الـ event يخلص): الـ event حصل. خد بالك إنها بتروح **ready**، مش بترجع running على طول: لازم تتعملها dispatch تاني.
- **من running لـ terminated** (بسبب exit).

مش كل interrupt بينقل الـ process الشغالة. بعد ما يتعامل مع ضغطة زرار مثلًا، الـ operating system غالبًا بيكمّل نفس الـ process؛ والسهم اللي رايح ready ده للـ interrupt اللي بعده الـ operating system بيقلب على process تانية.

في الـ model بتاع الـ slides فيه **logical CPU** واحد، أو execution context واحد، فـ **process واحدة على الأكتر بتبقى running** في أي لحظة. وكتير ممكن يبقوا ready أو waiting.

> [!warning] الـ Ready مش waiting
> الـ process الـ **ready** معاها كل اللي محتاجاه ماعدا الـ CPU. أما الـ process الـ **waiting** فمستنية event، ومش هتقدر تستخدم الـ CPU حتى لو خدته. الـ interrupt اللي بيعمل preempt أو الـ time slice اللي خلص بيبعت الـ process الشغالة لـ **ready**؛ أما طلب الـ blocking I/O فبيبعتها لـ **waiting**.

---

## 4. الـ Process control block (PCB)

على CPU واحد، الـ processes بتاخد أدوار: process بتشتغل شوية، وبتتوقف، وبعدين تكمّل. وهي واقفة، processes تانية بتكتب القيم بتاعتها فوق الـ program counter والـ registers بتوع الـ CPU. فعشان الـ operating system يكمّل الـ process بالظبط من المكان اللي وقفت فيه، لازم يحفظ الـ CPU state دي في حتة، ومعاها كل حاجة تانية بيتابعها عن الـ process (الـ state بتاعتها، والـ memory بتاعتها، والملفات اللي فاتحاها).

الـ record ده هو الـ **process control block (PCB)**، واسمه كمان **task control block**:

| الـ field في الـ PCB | بيشيل إيه |
|---|---|
| **Process state** | running، وwaiting، وهكذا |
| **Process number** | الـ process identifier (pid) |
| **Program counter** | مكان الـ instruction اللي هتتنفذ بعد كده |
| **CPU registers** | محتوى كل الـ registers الخاصة بالـ process |
| **CPU-scheduling information** | الـ priority، والـ pointers للـ scheduling queues |
| **Memory-management information** | الـ memory اللي اتعملها allocation للـ process (حدود الـ memory بتاعتها) |
| **Accounting information** | الـ CPU اللي استخدمته، والوقت اللي عدّى من ساعة ما بدأت، والـ time limits |
| **I/O status information** | الـ I/O devices اللي متخصصة للـ process، ولستة الملفات المفتوحة |

### تحديث الـ PCB أثناء التنفيذ

الـ slides بتشغّل البرنامج ده في simulator وبتطبع الـ PCB بعد كل خطوة (وبرضه `printf(y)` اللي في الـ slide مكتوبة كـ C سليمة، ومعاها `(void)z` من عندنا عشان نسكّت الـ warning بتاع الـ compiler إن `z` عمره ما بيتقري):

```c
#include <stdio.h>

int g = 10;

int main()
{
    int x, y, z;
    x = 5;
    y = x + 2;
    printf("%d\n", y);
    z = x + y * 2;
    (void)z;
    return 0;
}
```

الـ PCB اللي في الـ simulator بيعرض CPU مبسّط، فاقرا العواميد بتاعته كده:

- الـ **R1** والـ **R2** دول اتنين CPU registers. الـ simulator بيحمّل `x` في R1 و`y` في R2 وهو بيحسبهم.
- الـ **user stack** هي الـ stack بتاعة الـ process نفسها، اللي فيها الـ local variables بتوع `x` و`y` و`z`.
- الـ **kernel stack** هي stack منفصلة الـ operating system بيستخدمها وهو بيشتغل نيابة عن الـ process. لما الـ process تقف، الـ simulator بيعمل push للـ program counter والـ registers هناك قبل ما يتحفظوا في الـ PCB.

| الخطوة | الـ State | R1 | R2 | الـ User stack (من تحت لفوق) | الـ Kernel stack | اللي حصل |
|---|---|---|---|---|---|---|
| created | **NEW** | 0 | 0 | فاضية | فاضية | الـ PCB اتبنى؛ والـ global `g = 10` في الـ data section |
| admitted | **READY** | 0 | 0 | فاضية | فاضية | مستنية الـ CPU |
| `x = 5` | **RUNNING** | 5 | 0 | 5 | فاضية | اتعملها dispatch؛ وأول instruction اشتغلت |
| `y = x + 2` | **RUNNING** | 5 | 7 | 5, 7 | فاضية | |
| `printf(...)` | **WAITING** | 5 | 7 | 5, 7 | PC, R1 = 5, R2 = 7 | I/O للشاشة: الـ CPU state اتحفظت |
| I/O done | **RUNNING** (عن طريق ready) | 5 | 7 | 5, 7 | فاضية | الـ state رجعت؛ والـ output بقى `7` |
| `z = x + y * 2` | **RUNNING** | 5 | 7 | 5, 7, 19 | فاضية | |
| end | **TERMINATED** | 5 | 7 | 5, 7, 19 | فاضية | |

والـ process مستنية الشاشة، الـ program counter والـ registers بتوعها بيتحفظوا. ولما الـ I/O يخلص، بيرجعوا، والـ process بتكمّل عند `z = x + y * 2` كأنها عمرها ما وقفت. والـ simulator كمان بيعد خطوات الـ CPU وعمليات الـ I/O: ودي الـ **accounting information** بتاعة الـ PCB.

> [!note] هي `printf` دايمًا بتعمل block؟
> في الـ simulator ده، كل `printf` بتتعامل على إنها blocking I/O، فالـ process دايمًا بتروح waiting. أما في نظام حقيقي، `printf` غالبًا بتنسخ النص في buffer جوه الـ process وخلاص؛ والـ system call الحقيقي اللي اسمه `write` ممكن ييجي بعدين، وممكن يخلي الـ process تستنى وممكن لأ.

---

## 5. الـ Threads

لحد دلوقتي، الـ process ليها **single thread of execution**: يعني program counter واحد، فبتعمل حاجة واحدة في المرة. دلوقتي فكّر إن يبقى فيه **كذا program counter لكل process**: كذا مكان في البرنامج يقدروا يتنفذوا في نفس الوقت، وكل واحد فيهم **thread** of control. ساعتها الـ PCB لازم يخزن تفاصيل لكل thread، ومنها program counter لكل thread.

الـ word processor مثال طبيعي: process واحدة، فيها threads منفصلة للـ grammar checker، والـ spell checker، والـ auto-save، والـ user interface، والطباعة، والـ clipboard. والـ spreadsheet ممكن يبقى فيها thread بيعيد حساب المعادلات وthread تاني بيرسم graph من جديد.

| | الـ Single-threaded process | الـ Multithreaded process |
|---|---|---|
| مشترك في الـ process كلها | code، وdata، وfiles | code، وdata، وfiles |
| لكل thread | set واحدة من الـ registers، وstack واحدة، وPC واحد | **كل thread** ليه registers وstack وPC بتوعه |

الـ threads ليها محاضرة كاملة لوحدها الجاية (الـ Chapter 4 في الكتاب).

---

## 6. تمثيل الـ process في Linux

في Linux، الـ PCB هو الـ C structure اللي اسمه `task_struct`. شوية من الـ fields بتوعه:

```c
pid_t pid;                        /* process identifier */
long state;                       /* state of the process */
unsigned int time_slice;          /* scheduling information */
struct task_struct *parent;       /* this process's parent */
struct list_head children;        /* this process's children */
struct files_struct *files;       /* list of open files */
struct mm_struct *mm;             /* address space of this process */
```

كل field بيقابل صف في جدول الـ PCB: الـ identifier، والـ state، والـ scheduling information، والـ I/O status (الملفات المفتوحة)، والـ memory management (الـ address space). الـ **doubly linked list** بتضم `task_struct` لكل process نشطة، وفيه pointer اسمه `current` بيشاور على الـ process اللي بتتنفذ دلوقتي.

```mermaid
flowchart LR
    A["task_struct<br/>process information"] <--> B["task_struct<br/>process information<br/>(pointed to by current)"] <--> C["…"] <--> D["task_struct<br/>process information"]
```

---

## 7. الـ Schedulers

الـ processes بتتنقل بين الـ disk والـ memory والـ CPU، وفيه تلات schedulers بيقرروا مين يروح فين:

| الـ Scheduler | بيختار | كل قد إيه | ملاحظات |
|---|---|---|---|
| **Short-term** (الـ CPU scheduler) | أنهي ready process تشتغل بعد كده، وبيدّيها الـ CPU | كتير جدًا (milliseconds) | لازم يبقى **سريع** |
| **Long-term** (الـ job scheduler) | أنهي jobs على الـ disk تدخل الـ memory، في الـ ready queue | نادرًا (ثواني، دقايق) | ممكن يبقى بطيء؛ بيتحكم في الـ **degree of multiprogramming** |
| **Medium-term** | أنهي process تطلع من الـ memory للـ disk، وترجع بعدين | وقت الحاجة | **swapping**؛ بيتستخدم عشان **يقلل** الـ degree of multiprogramming |

الـ **degree of multiprogramming** هو عدد الـ processes اللي في الـ memory. الـ long-term scheduler بيزوّده لما يعمل admit لـ jobs؛ والـ medium-term scheduler بيقلله لما يعمل swap out لـ processes. أما الـ short-term scheduler فمابيغيّرهوش؛ هو بس بيقرر أنهي process من اللي في الـ memory أصلًا تاخد الـ CPU.

> [!warning] الـ Q11 بتاع الـ test bank بيستخدم التعريف الغلط
> الـ Q11 في الـ practice sheet بيسأل عن "the degree of multiprogramming for a single-processor system" والإجابة بتاعته **1**. الرقم ده في الحقيقة أقصى عدد processes ممكن يبقوا **running** في نفس الوقت على CPU واحد. الـ degree of multiprogramming بيعد الـ processes اللي **في الـ memory**، وممكن يبقوا كتير على CPU واحد (5 في الـ simulator اللي تحت). اكتب إجابة الـ key لو السؤال ده بالظبط جالك، بس استخدم التعريف الحقيقي في أي حتة تانية.

### الـ simulator خطوة بخطوة

الـ slides بتحرك التلات schedulers بإيدها في simulator. عشر jobs من P1 لـ P10 بيبدأوا في الـ **job pool** على الـ disk (الـ job queue)، والـ ready queue اللي في الـ memory بتشيل خمس processes على الأكتر:

| الخطوة | الـ Scheduler | الـ Job pool (الـ disk) | الـ Ready queue (الـ memory) | الـ CPU | Suspended (اتعملها swap out) |
|---|---|---|---|---|---|
| البداية | | P1 … P10 | فاضية | idle | |
| admit | long-term | P6 … P10 | P1, P2, P3, P4, P5 ("limit reached, cannot admit more") | idle | |
| dispatch | short-term | P6 … P10 | P2, P3, P4, P5 | **P1** | |
| … من P1 لـ P4 بيشتغلوا ويخلصوا؛ وP5 بتتعملها dispatch؛ ومن P6 لـ P9 بيتعملهم admit | | P10 | P6, P7, P8, P9 | **P5** | |
| swap out | medium-term | P10 | P6, P7 | P5 | P9, P8 |
| swap in | medium-term | P10 | P6, P7, P9 | P5 | P8 |

لما job يتعمله admit، الـ operating system بيعمل الـ **PCB** بتاعه، وفيه الـ state بتاعته (ready)، والـ priority بتاعته، والـ program counter بتاعه، والـ **burst** بتاعه، يعني وقت الـ CPU اللي محتاجه (الـ **CPU burst** هو فترة حساب بين انتظارين للـ I/O). الـ swap out لـ P8 وP9 بيقلل الـ degree of multiprogramming من 5 (من P5 لـ P9 في الـ memory) لـ 3 من غير ما يضيعوا: هما مستنيين على الـ disk، والـ swap in لواحد فيهم بيرجّعه للـ ready queue من المكان اللي وقف فيه.

---

## 8. الـ Process scheduling

الـ **process scheduler** بيختار من الـ processes المتاحة اللي عليها الدور تتنفذ على CPU core. وهدفه إنه **يستخدم الـ CPU لأقصى حد** عن طريق إنه يقلب الـ processes على الـ core بسرعة.

وعشان يعمل كده، بيحتفظ بـ **scheduling queues** للـ processes:

- الـ **ready queue**: كل الـ processes اللي موجودة في الـ main memory، وجاهزة ومستنية تتنفذ؛
- الـ **wait queues** (الـ device queues): الـ processes اللي مستنية event، زي الـ I/O.

الـ processes **بتتنقل بين الـ queues المختلفة** طول عمرها. كل queue هي linked list من الـ PCBs. والـ header بتاعها فيه اتنين pointers منفصلين: الـ **head** بيشاور على أول PCB (اللي عليه الدور يطلع)، والـ **tail** بيشاور على آخر واحد (اللي الـ PCBs الجديدة بتنضم عنده). كل PCB بيشاور على اللي بعده، والـ pointer بتاع آخر PCB قيمته null:

```mermaid
flowchart LR
    subgraph RQ["ready queue header"]
        RH["head"]
        RT["tail"]
    end
    RH --> P7["PCB 7<br/>registers …"] --> P2["PCB 2<br/>registers …"]
    RT --> P2
    subgraph WQ["wait queue header"]
        WH["head"]
        WT["tail"]
    end
    WH --> P3["PCB 3"] --> P14["PCB 14"] --> P6["PCB 6"]
    WT --> P6
```

### الـ queueing diagram

الـ process بتبدأ في الـ ready queue وفي الآخر بتتعملها dispatch للـ CPU. الـ diagram بيوضح الـ exit وأربع طرق تانية ممكن تسيب بيها الـ CPU:

```mermaid
flowchart LR
    RQ["ready queue"] --> CPU(("CPU"))
    CPU --> EXIT["exit"]
    CPU --> IOR["blocking I/O request"] --> IOQ["I/O wait queue"] --> IO(("I/O completes")) --> RQ
    CPU --> TS["time slice expired"] --> RQ
    CPU --> FC["create child and wait"] --> CQ["child termination wait queue"] --> CT(("child terminates")) --> RQ
    CPU --> WI["wait for an interrupt"] --> IQ["interrupt wait queue"] --> IN(("interrupt occurs")) --> RQ
```

1. بتطلب **I/O request** لازم تستناه (blocking I/O) وبتتحط في I/O wait queue.
2. الـ **time slice بتاعها بيخلص** (timer interrupt بيعمل preempt)، وبترجع على طول للـ ready queue.
3. **بتعمل child process** وبعدين **بتستنى** الـ child يخلص. إنك تعمل child بـ `fork()` مش لوحده بيخلي الـ parent يستنى: الطريق ده بيحصل لما الـ parent يعمل call لـ `wait()` بعدها.
4. **بتستنى interrupt** في interrupt wait queue.

في الـ model ده، كل طريق من الأربعة دول بيرجع لـ **الـ ready queue** قبل ما الـ process تشتغل تاني.

> [!question]- اعمل trace: الـ P1 بتشتغل، وبتطلب blocking I/O request، وبعدين بتخلص. بتعدي على أنهي queues؟
> الأول بتبقى في الـ ready queue، وبعد كده بتبقى **running**، وبعدين بتطلب الـ I/O request فبتروح حالة **waiting** (في الـ I/O wait queue)، ولما الـ I/O يخلص بترجع للـ **ready** queue، وبعدين تبقى **running** تاني، وفي الآخر بتبقى terminated. ودي الـ simulation اللي اسمها "I/O Request" في الـ slides.

---

## 9. الـ Context switch

لما الـ CPU يقلب من process لـ process تانية، النظام لازم **يحفظ الـ state بتاعة الـ process القديمة** و**يحمّل الـ state المحفوظة بتاعة الـ process الجديدة**. وده اسمه **context switch**. والـ **context** بتاع الـ process هو اللي متخزن في الـ **PCB** بتاعها. والـ switch بيبدأ لما الـ operating system ياخد الكنترول، عن طريق interrupt أو [[Lecture 1 - Introduction#Dual mode|system call]].

```mermaid
sequenceDiagram
    participant P0 as process P0
    participant OS as operating system
    participant P1 as process P1
    Note over P0: executing
    P0->>OS: interrupt or system call
    Note over OS: save state into PCB0<br/>reload state from PCB1
    OS->>P1: P1 resumes
    Note over P1: executing
    P1->>OS: interrupt or system call
    Note over OS: save state into PCB1<br/>reload state from PCB0
    OS->>P0: P0 resumes
```

إنك تقلب من P0 لـ P1 معناه: احفظ الـ state بتاعة P0 في **PCB0**، وبعدين حمّل الـ state بتاعة P1 من **PCB1**. وطول ما process بتتنفذ، التانية بتبقى idle.

**وقت الـ context switch ده overhead صافي**: النظام مابيعملش أي شغل مفيد وهو بيقلب. وكل ما الـ operating system والـ PCB يبقوا أعقد، الـ context switch بياخد وقت أطول.

### الـ context-switch simulator

الـ slides بتوضح ده في simulator بيشغّل خمس processes بـ **time quantum قيمته 3** (كل process بتاخد 3 خطوات على الأكتر قبل ما يتعملها preempt) وبيرسم Gantt chart: فيه bar لكل فترة الـ process بتقضيها على الـ CPU.

| خطوات الـ CPU | على الـ CPU | إيه اللي بينهي الدور |
|---|---|---|
| من 1 لـ 3 | P1 | الـ quantum خلص: الـ context بتاع P1 اتحفظ، وP1 رجعت ready |
| من 4 لـ 6 | P2 | الـ quantum خلص: الـ context بتاع P2 اتحفظ |
| (ولا خطوة) | P3 | الـ context رجع لـ P3، بس P3 عملت block على طول وراحت waiting |
| من 7 لـ 9 | P4 | الـ quantum خلص: الـ context بتاع P4 اتحفظ |
| switch | ولا حد | الـ context بيرجع لـ P5؛ والمؤشر مكتوب عليه "CPU idle" |

عند النقطة دي الـ simulator بيقول 9 خطوات و5 context switches. وبيعلّم على P5 إنها running والـ PC بتاعها عند 0، وهتاخد أول خطوة ليها أول ما الـ restore يخلص. والـ P1 والـ P2 والـ P4 ready، والـ P3 waiting. والـ P3 مالهاش bar في الـ Gantt chart لأنها عمرها ما كمّلت خطوة قبل ما تعمل block.

كلمة "CPU idle" معناها إن **مفيش user process بتتقدم** أثناء الـ switch. الـ CPU نفسه مشغول بيشغّل كود الـ switch بتاع الـ operating system، وعشان كده الـ switch ده overhead. وفي تشغيلة تانية لنفس الـ simulator، المؤشر بيبقى مكتوب عليه "CPU active" والـ P3 بتنفذ خطوات.

> [!tip] bookmark في كل PCB
> فكّر في كل PCB على إنه bookmark. الـ context switch بيكتب رقم الصفحة الحالية في الـ bookmark بتاع P0، ويفتح كتاب P1 على الصفحة اللي في الـ bookmark بتاعه. ومفيش حاجة بتتقري وإنت بتبدّل الكتب، وعشان كده الـ switch ده overhead.

---

## 10. العمليات على الـ processes

النظام لازم يوفر mechanisms لـ **إنشاء الـ process** و**إنهاء الـ process**.

### إنشاء الـ Process

الـ **parent** process بتعمل **child processes**، واللي بدورها بتعمل processes تانية، فبتتكوّن **tree** من الـ processes. وكل process بتتعرف وبتتدار عن طريق **process identifier (pid)**.

الاختيارات لما الـ parent يعمل child:

- **مشاركة الـ resources**: الـ parent والـ children بيشاركوا في كل الـ resources؛ أو الـ children بيشاركوا في جزء من resources الـ parent؛ أو الـ parent والـ child مابيشاركوش في أي resources.
- **التنفيذ**: الـ parent والـ children بيتنفذوا **في نفس الوقت (concurrently)**؛ أو الـ parent **بيستنى** لحد ما الـ children يخلصوا.
- **الـ Address space**: الـ child يبقى **نسخة (duplicate)** من الـ parent؛ أو الـ child يتحمّل فيه **برنامج جديد**.

في UNIX:

- الـ system call اللي اسمه `fork()` بيعمل process جديدة، نسخة من الـ parent؛
- الـ system call اللي اسمه `exec()`، وبيتستخدم بعد `fork()`، **بيبدّل الـ memory space بتاعة الـ process ببرنامج جديد**؛
- الـ parent بيعمل call لـ `wait()` عشان يستنى الـ child يخلص.

```mermaid
flowchart LR
    P["parent"] --> F["pid = fork()"]
    F -->|"parent (pid > 0)"| W["wait()"]
    F -->|"child (pid = 0)"| E["exec()"]
    E --> X["exit()"]
    X --> W
    W --> R["parent resumes"]
```

الـ `fork()` بيتعمله call مرة واحدة بس **بيرجع مرتين**، مرة في كل process: بيرجّع **0 في الـ child** و**الـ pid بتاع الـ child (أكبر من 0) في الـ parent**. والقيمة السالبة معناها إن الـ fork فشل ومفيش child. والـ return value دي هي اللي بتخلي نفس الكود ياخد branches مختلفة في الـ processes الاتنين:

```c
#include <sys/types.h>
#include <sys/wait.h>
#include <stdio.h>
#include <unistd.h>

int main()
{
    pid_t pid;

    /* fork a child process */
    pid = fork();

    if (pid < 0) { /* error occurred */
        fprintf(stderr, "Fork Failed\n");
        return 1;
    }
    else if (pid == 0) { /* child process */
        execlp("/bin/ls", "ls", (char *)NULL);
        perror("execlp");   /* reached only if exec failed */
        _exit(1);
    }
    else { /* parent process */
        /* parent will wait for the child to complete */
        wait(NULL);
        printf("Child Complete\n");
    }

    return 0;
}
```

الـ arguments بتوع `execlp` هما البرنامج اللي هيشتغل (`/bin/ls`)، وبعده لستة الـ arguments اللي البرنامج الجديد هيشوفها. وبالـ convention أول argument، اللي هو `argv[0]`، بيبقى اسم البرنامج نفسه، فهو `"ls"`. والـ `execlp` بتاخد عدد arguments متغير، فماتقدرش تعرف هما كام: فيه null pointer بيعلّم على نهاية اللستة (**sentinel**). وإنك تكتبه `(char *)NULL` بيضمن إن اللي بيتبعت pointer، مش integer عادي قيمته 0.

لو `exec` نجح، الـ child بيبقى `ls`، اللي بيعرض محتوى الـ directory ويخلص. وعلى افتراض إن `wait(NULL)` نجح، الـ parent بيستنى الـ child يخلص وبيطبع "Child Complete" **بعد** اللستة.

لو `exec` فشل (مثلًا الملف مش موجود)، بيرجع، والـ child كان هيكمّل لتحت ويفضل يشغّل كود الـ parent. فالـ child بيبلّغ عن الـ error بـ `perror` وبيخلص بـ `_exit(1)`. الـ `_exit` بتنهي الـ process على طول، من غير ما تعمل flush للـ `stdio` buffers اللي ورثتها من الـ parent، واللي لولا كده ممكن كانت تطبع الـ output المتعلق بتاع الـ parent مرتين. النسخة اللي في الـ slide مفيهاش أي حاجة من دي، وكمان ناقصها `#include <sys/wait.h>` (اللي بيعمل declare لـ `wait()`) والـ `\n` بعد الرسايل؛ إحنا اللي ضفناهم.

الـ `exec()` الناجح **عمره ما بيرجع**: الكود اللي بعده راح، واتبدّل بالبرنامج الجديد. وعشان كده `exec()` بييجي **بعد** `fork()`. لو عملت call لـ `exec()` الأول ونجح، البرنامج هيتحول للبرنامج الجديد وعمره ما هيوصل لـ `fork()`، فمفيش child هيتعمل.

الـ fork simulator اللي في الـ slides بيوضح اختيارين التنفيذ باستخدام الـ **pages** بتاعة الـ processes: الـ memory بتتدار في blocks حجمها ثابت اسمها pages، والـ simulator بيرسم كل واحدة. في الـ mode الـ **concurrent**، الـ parent والـ child الاتنين بيكتبوا في الـ pages بتاعتهم والتاني شغال. وفي الـ mode الـ **wait**، الـ parent بيقعد idle ("waiting for child termination") لحد ما الـ child يعمل call لـ `exec()` ويخلص، وبعدها بس بيكمّل. والـ simulator كمان بيوضح إن بعد `fork()` الـ pages بتاعة الـ child بتبدأ هي نفسها بتاعة الـ parent: الـ page مابتتنسخش غير لما واحد فيهم يكتب فيها (**copy-on-write**)، و`exec()` بيبدّل كل الـ pages بتاعة الـ child بالـ pages بتاعة البرنامج الجديد.

```c
#include <stdio.h>
#include <unistd.h>

int main() {
    fork();
    printf("hi\n");
    return 0;
}
```

> [!question]- البرنامج ده بيطبع `hi` كام مرة؟
> **مرتين** (على افتراض إن الـ fork نجح). الـ `fork()` بيعمل child بيكمّل من نفس النقطة، فالـ parent والـ child الاتنين بينفذوا الـ `printf`. ولو فيه اتنين calls لـ `fork()` ورا بعض كانت هتبقى 4: كل call بتضاعف عدد الـ processes.

### tree من الـ processes في Linux

أول userspace process على Linux الـ PID بتاعها 1 وبتاخد دور الـ **init**. المثال اللي في الـ slide بيستخدم **`systemd`**، وده implementation مشهور للـ init، كـ root للـ userspace process tree:

```mermaid
flowchart TB
    S["systemd<br/>pid = 1"] --> L["logind<br/>pid = 8415"]
    S --> PY["python<br/>pid = 2808"]
    S --> SS["sshd<br/>pid = 3028"]
    L --> B["bash<br/>pid = 8416"]
    B --> PS["ps<br/>pid = 9298"]
    B --> V["vim<br/>pid = 9204"]
    SS --> SS2["sshd<br/>pid = 3610"]
    SS2 --> T["tcsh<br/>pid = 4005"]
```

### إنهاء الـ Process

الـ process بتنفذ آخر statement فيها وبعدين بتطلب من الـ operating system يمسحها بـ **`exit()`**. في C، الـ `exit()` دي library function للإنهاء **العادي**: بتعمل flush للـ `stdio` buffers وبتعمل cleanup، وبعدين بتعمل الـ system call اللي بينهي الـ process. والـ operating system **بيعمل deallocate للـ resources بتاعة الـ process**.

الـ parent كمان ممكن ينهي الـ children بتوعه. ومن الأسباب:

- الـ child **عدّى الـ resources اللي اتخصصت له**؛
- الـ **task** اللي اتدّت للـ child **مابقتش مطلوبة**؛
- الـ **parent بيخرج**، والـ operating system مابيسمحش للـ child إنه يكمّل لو الـ parent بتاعه خلص.

> [!warning] الـ `abort()` اللي في الـ slide مش هي الطريقة اللي الـ parent بينهي بيها الـ child
> الـ slide بتقول إن الـ parent بيستخدم "the `abort()` system call". اعتبرها اسم عام. في C، الـ [`abort()`](https://man7.org/linux/man-pages/man3/abort.3.html) بتطلّع الـ signal اللي اسمه `SIGABRT` في الـ process **اللي عملت الـ call** نفسها، وعادةً بتخليها **هي** تخلص بشكل غير طبيعي؛ ماتقدرش تستهدف child. على UNIX وLinux، الـ parent (أو أي process مسموح لها تبعت signal للـ child) بيبعت للـ child طلب إنهاء بـ [`kill(child_pid, SIGTERM)`](https://man7.org/linux/man-pages/man2/kill.2.html)، والـ child يقدر يتعامل معاه أو يتجاهله. في أسئلة الامتحان، افتكر: `exit()` = process بتنهي نفسها بشكل طبيعي؛ وإنهاء الـ child = طلب من الـ parent.

فيه operating systems مابتسمحش للـ child إنه يفضل موجود لو الـ parent بتاعه خلص: لما process تخلص، كل الـ children بتوعها لازم يخلصوا هما كمان. وده اسمه **cascading termination**: كل الـ children، والأحفاد، وهكذا بيخلصوا، والإنهاء ده **الـ operating system هو اللي بيبدأه**.

**الـ Zombies والـ orphans (إضافة من الكتاب).** UNIX وLinux مابيستخدموش الـ cascading termination بشكل default: الـ child مابيخلصش لمجرد إن الـ parent بتاعه خرج. والـ sheet بيسأل هما بيعملوا إيه بدل كده:

- لما child يخلص، الـ resources بتاعته بتتحرر، بس الـ entry بتاعه في الـ process table (ومعاه الـ exit status بتاعته) بيفضل موجود لحد ما الـ parent ياخد الـ status دي بـ `wait()` (شوف [`waitpid(2)`](https://man7.org/linux/man-pages/man2/waitpid.2.html)). ولحد ساعتها الـ child بيبقى **zombie**. ومع الـ reaping العادي ده، كل child بيبقى zombie ولو لفترة قصيرة. الاستثناء: الـ parent اللي بيظبط صراحةً إن `SIGCHLD` يتعمله ignore (أو بيستخدم الـ flag اللي اسمه `SA_NOCLDWAIT`) بيقول لـ Linux يعمل reap للـ children بتوعه أوتوماتيك، فمابيفضلوش zombies.
- الـ child اللي الـ parent بتاعه يخلص والـ child **لسه عايش** بيبقى **orphan**. وده بيشمل الـ children اللي ready أو waiting. Linux بيدّيه parent جديد هو أقرب جد عايش متعلّم عليه إنه "subreaper"، أو، لو مفيش، pid 1 (الـ `init`، واللي هو `systemd` على النظام اللي في الـ slides). والـ parent الجديد بيعمله reap لما يخلص، فالـ exit status بتاعته بتتاخد والـ entry بتاعه في الـ process table بيتحرر.

---

## 11. الـ Interprocess communication

الـ processes اللي في النظام ممكن تبقى **independent** أو **cooperating**. الـ **cooperating process** تقدر تأثر في processes تانية أو تتأثر بيها، مثلًا عن طريق إنها تشارك داتا. والـ cooperating processes محتاجة **interprocess communication (IPC)**، وفيه اتنين models:

(a) الـ Shared memory: الـ processes الاتنين بيعملوا map لنفس المنطقة في الـ address spaces بتوعهم.

```mermaid
flowchart LR
    A1["process A"] -->|write| SH["shared memory"] -->|read| B1["process B"]
```

(b) الـ Message passing: الـ kernel بيشيل الرسايل في queue.

```mermaid
flowchart LR
    A2["process A"] -->|"send(m)"| Q["message queue<br/>in the kernel"] -->|"receive(m)"| B2["process B"]
```

**الـ Shared memory**: منطقة من الـ memory بتبقى مشتركة بين الـ processes اللي عايزة تتواصل.

- التواصل بيبقى **تحت كنترول الـ user processes، مش الـ operating system**. الـ operating system بيساعد يجهّز المنطقة المشتركة بـ system calls؛ وبعد كده القراية والكتابة فيها بتبقى memory accesses عادية مابتعديش على الـ kernel.
- المشكلة الكبيرة هي إنك توفر mechanism يخلي الـ user processes **تعمل synchronize** للي بتعمله لما توصل للـ shared memory. والـ synchronization هيتشرح بالتفصيل بعدين في الكورس (الـ Chapters 6 و7 في الكتاب).

**الـ Message passing** متغطي في القسم 15، اللي كمان بيقارن بين الـ models الاتنين. الـ processes مابتلمسش الـ memory بتاعة بعض؛ الـ kernel هو اللي بيوصّل كل رسالة.

---

## 12. الـ Producer-consumer problem

الـ **producer-consumer problem** هو المثال الـ standard للـ cooperating processes: فيه process اسمها **producer** بتنتج معلومات، وprocess اسمها **consumer** بتستهلكها، عن طريق buffer مشترك. وفيه نوعين:

| | الـ Unbounded buffer | الـ Bounded buffer |
|---|---|---|
| حجم الـ buffer | مفيش حد عملي | حجم ثابت |
| الـ Producer | **عمره ما بيستنى** | لازم يستنى لو الـ buffer **مليان** |
| الـ Consumer | بيستنى لو مفيش حاجة يستهلكها | بيستنى لو مفيش حاجة يستهلكها |

### أول محاولة: array عادية

الـ slides بتجرب الأول bounded buffer فيه 5 slots، ومعاه `in` (الـ slot اللي عليه الدور في الكتابة) و`out` (الـ slot اللي عليه الدور في القراية)، والاتنين بيبدأوا بـ 0. اعتبره كود للشرح: بيوضح الـ logic بتاع الـ routines الاتنين، مش برنامج concurrent شغال (اتنين processes حقيقيين كانوا هيحتاجوا كمان الـ buffer يبقى في shared memory، ويحتاجوا synchronization).

```c
#define BUFFER_SIZE 5
int buffer[BUFFER_SIZE];
int count = 0;
int in = 0;
int out = 0;

int isEmpty() { return count == 0; }
int isFull()  { return count == 5; }

void producer(int x)
{
    while (isFull())
        ;               /* wait */
    buffer[in] = x;
    in = in + 1;
    count++;
}

int consumer()
{
    while (isEmpty())
        ;               /* wait */
    count--;
    int x = buffer[out];
    out = out + 1;
    return x;           /* ours: the slide's consumer doesn't return x */
}
```

الـ slide بتبدأ `count` بـ 4، بس الـ trace بتاعها بيبدأ بـ buffer فاضي، فـ `count` لازم يبدأ بـ **0**. اعمل trace زي ما الـ slides بتعمل، لحد الـ snapshot اللي هو `_ _ 8 9 7`:

| الخطوة | مين | الـ Check | الـ Buffer | `in` | `out` | `count` |
|---|---|---|---|---|---|---|
| 1 | consumer | `isEmpty()` بترجّع true: بيستنى | `_ _ _ _ _` | 0 | 0 | 0 |
| 2 | الـ producer بيحط 2 | `isFull()` بترجّع false | `2 _ _ _ _` | 1 | 0 | 1 |
| 3 | الـ producer بيحط 5 و8 و9 و7 | `isFull()` بترجّع false كل مرة | `2 5 8 9 7` | 5 | 0 | 5 |
| 4 | producer | `isFull()` بترجّع true: بيستنى | `2 5 8 9 7` | 5 | 0 | 5 |
| 5 | الـ consumer بياخد 2 | `isEmpty()` بترجّع false | `_ 5 8 9 7` | 5 | 1 | 4 |
| 6 | الـ consumer بياخد 5 | `isEmpty()` بترجّع false | `_ _ 8 9 7` | 5 | 2 | 3 |
| 7 | producer | `isFull()` بترجّع false، وبيكتب `buffer[5]` | **out of bounds** | | | |

> [!danger] الـ array العادية بتجري لبرا آخرها
> بعد ما اتنين items يتستهلكوا، `count` قيمته 3، فالـ producer مسموح له يكتب، بس `in` قيمته أصلًا 5: و`buffer[5]` بعد آخر array فيها 5 elements. الـ slots رقم 0 و1 فاضيين، ومع ذلك ولا حاجة بترجع تستخدمهم. والحل هو **circular buffer**: رجّع الـ index لـ 0 بـ `% BUFFER_SIZE`.

---

## 13. الـ Circular buffer

إنك تخلي `in` و`out` يلفوا بيحوّل الـ array لدايرة، فالـ slots اللي فضيت بترجع تتستخدم. الـ producer والـ consumer اللي في الـ slides، ومعاهم `counter` مشترك بعدد الـ slots المليانة، دول pseudocode من الكتاب (نوع الـ item، و`true`، وخطوة "produce" متسابين abstract):

```text
/* producer */
while (true) {
    /* produce an item in next_produced */

    while (counter == BUFFER_SIZE)
        ; /* do nothing */
    buffer[in] = next_produced;
    in = (in + 1) % BUFFER_SIZE;
    counter++;
}
```

```text
/* consumer */
while (true) {
    while (counter == 0)
        ; /* do nothing */
    next_consumed = buffer[out];
    out = (out + 1) % BUFFER_SIZE;
    counter--;

    /* consume the item in next_consumed */
}
```

> [!warning] حدّث `counter` بعد الـ buffer، مش قبله
> الـ slides بتحط `counter++` **قبل** `buffer[in] = next_produced`، و`counter--` **قبل** قراية `buffer[out]`. في الـ model بتاع الكتاب، اللي فيه كل statement بياخد تأثيره بالترتيب اللي مكتوب بيه، الترتيب ده بيخلي الـ consumer يشوف `counter > 0` ويقرا slot الـ producer لسه ماكتبش فيه، أو بيخلي الـ producer يشوف slot فاضي ويكتب فوق item الـ consumer لسه ماقراهوش. الكود اللي فوق ماشي ورا الكتاب: اشتغل على الـ buffer الأول، وبعدين أعلن ده عن طريق `counter`.
>
> ده بيصلّح مشكلة الإعلان بدري في الـ model ده. الـ compilers والـ CPUs الحقيقية ممكن تعيد ترتيب الـ memory accesses، والـ update اللي بيضيع على `counter` لسه ممكن يحصل (القسم 14). الـ implementation الشغال محتاج updates مابتتقسمش (atomic) وضمان إن الكتابة في الـ buffer تبان قبل الـ count الجديد. وإنك تخلي `counter++` يبقى atomic لوحده مابيدّيش أي ضمان زي ده للـ buffer. والمحاضرات من 5 لـ 7 بتغطي المتطلبات دي.

الـ simulator اللي في الـ slides بيعرض circular buffer في الـ state دي: `out = 1`، و`in = 4`، و`count = 3` (`count` ده اسم `counter` في الـ simulator)، وشايل 99 و55 و12 في الـ slots من 1 لـ 3:

| idx 0 | idx 1 | idx 2 | idx 3 | idx 4 |
|---|---|---|---|---|
| | 99 | 55 | 12 | |

> [!question]- من الـ state دي، الـ producer بيضيف اتنين items، الأول A وبعده B. بيروحوا فين، وقيمة `in` و`count` بعدها كام؟
> الـ A بيروح الـ slot رقم **4**، و`in = (4 + 1) % 5 = 0`. والـ B بيروح الـ slot رقم **0**، و`in = 1`. دلوقتي `count = 5`، فالـ buffer مليان والـ call الجاية للـ producer هتستنى. واللفة من الـ slot رقم 4 للـ slot رقم 0 هي بالظبط اللي الـ array العادية ماكانتش تقدر تعملها.

### من غير counter (إضافة من الكتاب)

أول نسخة في الكتاب للـ circular buffer مفيهاش `counter` خالص؛ بتفرق بين الفاضي والمليان بـ `in` و`out` بس:

- الـ buffer بيبقى **فاضي** لما `in == out`؛
- الـ buffer بيبقى **مليان** لما `((in + 1) % BUFFER_SIZE) == out`.

المشكلة إن النسخة دي تقدر تشيل **`BUFFER_SIZE - 1`** items على الأكتر في نفس الوقت: لو ملت آخر slot فاضي، `in` هيلحق `out`، و"مليان" هيبان بالظبط زي "فاضي". (كل slot برضه بيتستخدم مع الوقت، لأن الـ indexes بتلف؛ بس فيه واحد دايمًا فاضي.) وإضافة `counter` هي اللي بتخلي كل الـ `BUFFER_SIZE` slots يتملوا مرة واحدة، على حساب الـ shared variable اللي هنتكلم عنه دلوقتي.

---

## 14. الـ Race condition

كل routine لوحدها صح، بس لو اشتغلوا في نفس الوقت ممكن يبوّظوا `counter`. الكتاب بيعتبر `counter++` و`counter--` كل واحد فيهم تلات خطوات على مستوى الـ machine: يعني load، وmodify، وstore (الـ compiler الحقيقي ممكن يطلّع instructions مختلفة، بس أي نسخة بتعمل load وتغيير وstore كل واحد لوحده عندها نفس المشكلة):

```text
counter++:                        counter--:
  register1 = counter               register2 = counter
  register1 = register1 + 1         register2 = register2 - 1
  counter = register1               counter = register2
```

الـ CPU يقدر يقلب بين الـ producer والـ consumer **بين أي خطوتين**. بص على الحسابات اللي على `counter` لوحدها، وابدأ من `counter = 5` وافترض إن الـ buffer فيه مكان لـ item كمان (الـ buffer اللي فيه 5 slots اللي فوق هيبقى مليان عند 5، فاعتبر ده trace معزول للـ counter بس). item واحد اتنتج وواحد اتستهلك المفروض يسيبوا 5. بس بص على الـ interleaving ده:

| الخطوة | مين | الـ Instruction | `register1` | `register2` | `counter` |
|---|---|---|---|---|---|
| S0 | producer | `register1 = counter` | 5 | | 5 |
| S1 | producer | `register1 = register1 + 1` | 6 | | 5 |
| S2 | consumer | `register2 = counter` | 6 | 5 | 5 |
| S3 | consumer | `register2 = register2 - 1` | 6 | 4 | 5 |
| S4 | producer | `counter = register1` | 6 | 4 | **6** |
| S5 | consumer | `counter = register2` | 6 | 4 | **4** |

القيمة النهائية **4**، وده غلط. ولو S4 وS5 اتبدّلوا، كانت هتبقى 6، وده غلط برضه. وده اسمه **race condition**: كذا process بيوصلوا لنفس الداتا ويغيّروا فيها في نفس الوقت، والنتيجة بتعتمد على الترتيب اللي الـ accesses حصلت بيه بالظبط.

الـ simulator اللي في الـ slides بيعيد المشكلة دي على buffer شايل أصلًا اتنين items (`count = 2`، اسمه لـ `counter`):

| الخطوة | مين | الـ Action | الـ R بتاع الـ Producer | الـ R بتاع الـ Consumer | `count` |
|---|---|---|---|---|---|
| 1 | consumer | load لـ `count` | | 2 | 2 |
| 2 | producer | load لـ `count` | 2 | 2 | 2 |
| 3 | producer | increment | 3 | 2 | 2 |
| 4 | producer | store | 3 | 2 | **3** |
| 5 | consumer | decrement للقيمة اللي عمل لها load | 3 | 1 | 3 |
| 6 | consumer | store | 3 | 1 | **1** |

بعد produce واحد وconsume واحد، `count` المفروض يبقى **2** (2 في الأول، زائد 1، ناقص 1)، بس هو **1**: النسخة القديمة اللي مع الـ consumer كتبت فوق الـ update بتاع الـ producer. وإنك تخلي كل update على `counter` مايتقسمش بيمنع الـ lost update ده بالذات. والقسم 13 بيشرح شرط الترتيب الزيادة بتاع الـ buffer.

> [!tip] إزاي تكتشف race
> دوّر على shared variable اتنين processes بيعملوا عليه **read وmodify وwrite back**. لو process تقدر تقراه بين الـ read والـ write بتوع التانية، ممكن update يضيع.

---

## 15. الـ IPC: الـ message passing

مع الـ **message passing**، الـ processes بتتواصل مع بعض **من غير ما تلجأ لـ shared variables**. والـ IPC facility بتوفر اتنين operations:

- `send(message)`
- `receive(message)`

وحجم الرسالة يا إما **ثابت** يا إما **متغير**.

في الـ model اللي معتمد على الـ kernel في القسم 11، الـ kernel بيوصّل كل رسالة، فكل `send` و`receive` غالبًا بيبقى system call. وبما إن الـ processes مش محتاجة memory مشتركة، فمش محتاجة أصلًا تبقى على نفس الجهاز، وعشان كده الـ message passing **أسهل في التنفيذ في distributed system** (processes على كمبيوترات مختلفة متوصلة بشبكة).

| | الـ Shared memory | الـ Message passing |
|---|---|---|
| التجهيز | system calls بتعمل المنطقة المشتركة وبتربطها | بيتجهز communication channel |
| كل تبادل | memory reads وwrites عادية، من غير الـ kernel | غالبًا system call لكل `send` أو `receive` |
| السرعة | سريعة في التبادلات الكبيرة أو الكتير | أبطأ في كل تبادل (عبور للـ kernel، ونسخ) |
| التنسيق | الـ processes لازم تعمل synchronize لنفسها، وإلا هيحصل races على الداتا المشتركة | مفيش shared variables يحصل عليها race، بس الـ processes لسه بتنسّق (مثلًا `receive` بيستنى رسالة) |
| بين الأجهزة | محتاجة memory مشتركة، فجهاز واحد | بيشتغل على شبكة |

---

## الـ Cheat sheet

- **الـ process** هي برنامج وهو بيتنفذ (active)، والـ **program** هو executable file على الـ disk (يعني passive). الأجزاء: **text** (الكود)، و**data** (الـ globals؛ ولغة C بتفصل الـ initialized عن الـ uninitialized، واللي بيبدأ بـ 0)، و**heap** (`malloc`)، و**stack** (الـ locals، والـ parameters، والـ return addresses؛ في الـ layout الكلاسيكي بتكبر من الـ memory العالية للواطية ناحية الـ heap)، ومعاهم الـ PC والـ registers.
- **الـ States** (الـ five-state model): هي new، وready، وrunning، وwaiting، وterminated. الـ interrupt اللي بيعمل preempt أو الـ time slice بينقلها من running لـ ready. الـ blocking I/O أو الـ event بينقلها من running لـ waiting. الـ completion بينقلها من waiting لـ **ready**. الـ dispatch (الطريق الوحيد للخروج من ready) بينقلها من ready لـ running. process واحدة running على الأكتر لكل logical CPU.
- **الـ PCB** (الـ task control block): الـ state، والـ pid، والـ PC، والـ registers، والـ scheduling info، وحدود الـ memory، والـ accounting، والـ I/O status/الملفات المفتوحة؛ وهو اللي بيخلي الـ process اللي وقفت تكمّل. في Linux: `task_struct`، محفوظ في doubly linked list؛ و`current` بيشاور على اللي شغالة.
- **الـ Threads**: كذا PC في process واحدة؛ الـ threads بيشاركوا في الـ code والـ data والـ files، وكل واحد ليه registers وstack وPC بتوعه.
- **الـ Schedulers**: الـ short-term (الـ CPU scheduler، بالـ ms، من ready للـ CPU)، والـ long-term (الـ job scheduler، من الـ disk للـ ready queue، بيتحكم في الـ **degree of multiprogramming** = الـ processes اللي في الـ memory؛ والـ "1" بتاع الـ test bank هو في الحقيقة عدد الـ running)، والـ medium-term (**swapping**، بيقلل الـ degree).
- **الـ Queues**: الـ ready queue، والـ wait (device) queues، وهي linked lists من الـ PCBs ليها head pointer وtail pointer منفصلين. طرق سيبان الـ CPU: إما blocking I/O request، أو الـ time slice خلص، أو إنك تعمل child وتستناه، أو إنك تستنى interrupt؛ وكلهم بيرجعوا للـ ready queue.
- **الـ Context switch**: احفظ الـ state القديمة في الـ PCB بتاعها (P0 → PCB0)، وحمّل الـ state الجديدة من الـ PCB بتاعها (PCB1)؛ وده overhead صافي (مفيش user process بتتقدم)، وبياخد وقت أطول مع PCB أكبر.
- **الـ `fork()`**: بيعمل نسخة child؛ بيرجّع 0 في الـ child، والـ pid بتاع الـ child في الـ parent، وقيمة أقل من 0 لو فيه error. **الـ `exec()`**: بيبدّل الـ memory ببرنامج جديد، وعمره ما بيرجع لو نجح (ومابيعملش process)؛ `execlp(path, argv0, ..., (char *)NULL)`. **الـ `wait()`**: الـ parent بيعمل block لحد ما child يخلص. **الـ `exit()`**: إنهاء ذاتي عادي. الـ parent بينهي الـ child بطلب زي `kill(pid, SIGTERM)` (الـ slides بتسميه `abort()`؛ والـ `abort()` بتاعة C بتنهي اللي عمل الـ call). الـ Cascading termination: الـ children بيموتوا مع الـ parent (الـ OS هو اللي بيبدأه؛ ومش default في UNIX/Linux).
- **الـ Zombie**: هو child خلص والـ status بتاعته لسه مستنية حد ياخدها. **الـ Orphan**: هو child عايش والـ parent بتاعه خلص. على Linux، الـ subreaper أو pid 1 بيتبنّاه وبيعمله reap بعد ما يخلص.
- **الـ IPC**: الـ shared memory (سريعة، وتحت كنترول الـ user processes، ومحتاجة synchronization، ومفيش kernel في كل access) ضد الـ message passing (`send`/`receive`، غالبًا system call لكل واحدة، ومفيش shared variables، وأسهل في الـ distributed systems).
- **الـ Bounded buffer**: بيستخدم index دايري `in = (in + 1) % BUFFER_SIZE`. مع `counter`: مليان لما `counter == BUFFER_SIZE`، وفاضي لما `counter == 0`. من غيره: فاضي لما `in == out`، ومليان لما `(in + 1) % BUFFER_SIZE == out` (على الأكتر `BUFFER_SIZE - 1` items في نفس الوقت).
- **الـ Race condition**: `counter++`/`counter--` متعاملين على إنهم load، وmodify، وstore؛ والـ interleaving بينهم بيضيّع update (5 بتبقى 4 أو 6). إنك تحدّث `counter` بعد الـ buffer بيمنع الإعلان بدري بس مش synchronization.

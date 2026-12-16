---
tags: [cs506, c, operating-systems, interrupts, storage-hierarchy, dual-mode, multiprocessors]
course: "CS506"
lecture: 1
date: 2026-12-14
source: "Lecture 1 Introduction.pdf"
source_hash: a104abbd9fa5
---
# المحاضرة 1: مقدمة

> [!summary] الفكرة في سطر واحد
> الـ operating system هو البرنامج اللي قاعد **بين الـ user والـ hardware**: بيشغّل البرامج، وبيخلي الكمبيوتر سهل في الاستخدام، و**بيوزّع الـ CPU والـ memory والـ I/O devices** بشكل عادل وكفء. وبيفضل ماسك الكنترول عن طريق **الـ interrupts** (الأجهزة والبرامج بتبعت إشارة للـ CPU بدل ما هو يفضل يسألهم بالـ polling)، و**الـ dual-mode operation** (كود الـ user مايقدرش يشغّل الـ privileged instructions)، و**الـ timer** (مفيش برنامج يقدر يمسك الـ CPU على طول).

اللي بعدها: [[Lecture 2 - Processes]]

> [!info] المحتوى ده جاي منين
> الأقسام ماشية ورا الـ slides، والـ quiz بيغطي أسئلة الـ practice sheet من 1 لـ 48. ضفنا من الكتاب تفاصيل عن الـ interrupt vector، والـ DMA، والـ tertiary storage، والفرق بين الـ cores والـ processors، والـ clustered systems في الأقسام اللي تخصها. كل إضافة وكل تصحيح للـ slides متوضح في مكانه.

---

## 1. تركيب الـ computer system

الـ computer system ممكن نقسمه لـ **أربع components**، متراصين فوق بعض من الجهاز لحد الناس اللي بتستخدمه:

| الـ Component | بيعمل إيه | أمثلة |
|---|---|---|
| **الـ Hardware** | بيوفر الـ resources الأساسية للحساب | الـ CPU، والـ memory، والـ I/O devices |
| **الـ Operating system** | بيتحكم في استخدام الـ hardware وبينظمه بين الـ applications والـ users المختلفين | Windows، وLinux، وmacOS |
| **الـ Application programs** | بتحدد الطرق اللي بتتستخدم بيها resources النظام عشان تحل مشاكل الـ users الحسابية | Word processors، وcompilers، وweb browsers، وdatabase systems، وألعاب الفيديو |
| **الـ Users** | أي حد بيستخدم النظام | ناس، أو أجهزة، أو كمبيوترات تانية |

```mermaid
flowchart TB
    U["Users 1 … n"] --> A["System and application programs<br/>(compiler, assembler, text editor, database system)"]
    A --> OS["Operating system"]
    OS --> HW["Computer hardware"]
```

كل layer بتكلم اللي تحتها بس. الـ text editor عمره ما بيشغّل الـ disk بنفسه؛ هو بيطلب من الـ operating system، والـ operating system هو اللي بيشغّل الـ hardware.

الـ layer اللي في النص في الرسمة بتخلط نوعين من البرامج القسم 5 بيفرق بينهم: **الـ system programs**، اللي بتيجي مع الـ operating system (compiler أو assembler في الأنظمة القديمة، أو command بيعرض الـ processes النهارده)، و**الـ application programs**، اللي الـ users بينزلوها لشغلهم هما (database system، أو لعبة).

---

## 2. تشغيل الكمبيوتر

لما تفتح الكمبيوتر (أو تعمله reboot)، الـ memory بتبقى فاضية، فلازم حاجة تحمّل الـ operating system. الشغلانة دي بتاعة **الـ bootstrap program**:

- بيتخزن في **ROM** أو **EEPROM** (electrically erasable programmable read-only memory)، والاتنين مع بعض اسمهم **firmware**، عشان كده بيفضل موجود حتى لو الكهربا قطعت.
- **بيعمل initialize لكل حاجة في النظام**: الـ CPU registers، والـ device controllers، ومحتوى الـ memory.
- وبعد كده **بيحمّل الـ kernel بتاع الـ operating system** في الـ memory ويبدأ يشغّله.

على الشاشة، مرحلة الـ firmware هي شاشة اللوجو بتاعة الشركة المصنّعة ("ROM loading")؛ وشاشة الـ operating system نفسه بتظهر لما الـ kernel يبدأ يتحمّل في الـ memory.

> [!note] EPROM ولا EEPROM؟
> الـ slide بتكتب "electrically erasable programmable read-only memory" كاملة، بس بتختصرها EPROM. الاسم الكامل اللي هي كاتباه ده بتاع **EEPROM**؛ الـ EPROM العادي بيتمسح بالأشعة فوق البنفسجية، مش بالكهربا. وفي الحالتين النقطة واحدة: الـ bootstrap program عايش في firmware من نوع nonvolatile.

---

## 3. يعني إيه operating system؟

الـ **operating system** هو برنامج بيشتغل **وسيط بين الـ user بتاع الكمبيوتر والـ hardware بتاع الكمبيوتر**. وليه تلات أهداف:

1. **يشغّل برامج الـ user** ويسهّل حل مشاكل الـ user.
2. يخلي الـ computer system **سهل في الاستخدام**.
3. يستخدم الـ hardware بطريقة **efficient**.

فيه تشبيه مفيد (من الكتاب) وهو الحكومة: الـ operating system لوحده مابيعملكش أي شغل مفيد، بس هو **بيعمل بيئة** البرامج التانية تقدر تعمل فيها شغل مفيد.

---

## 4. الـ operating systems بتعمل إيه

المفروض الـ operating system يعمل إيه ده بيعتمد على مين اللي باصص عليه.

**من وجهة نظر الـ user.** الـ user اللي قاعد على laptop عايز **راحة، وسهولة في الاستخدام، وأداء كويس**. الـ user ده **مش** فارق معاه **الـ resource utilization** (قد إيه من الـ CPU أو الـ memory قاعد فاضي). الكمبيوتر المشترك زي **الـ mainframe** أو **الـ minicomputer** مختلف: users كتير بيشاركوا فيه، فالـ operating system لازم يرضيهم كلهم، والأنظمة دي متصممة أساسًا عشان **تزوّد الـ resource utilization لأقصى حد**.

**من وجهة نظر النظام.** من ناحية الكمبيوتر، الـ operating system هو البرنامج اللي أقرب حاجة للـ hardware. الكمبيوتر فيه resources كتير ممكن مشكلة تحتاجها: وقت على الـ CPU، ومساحة في الـ memory، ومساحة لتخزين الملفات، وI/O devices. والـ operating system بيشتغل **manager** للـ resources دي، فنقدر نشوفه على إنه **resource allocator**.

على Linux تقدر تتفرج على الـ resource allocator وهو شغال. الـ command اللي اسمه `top` بيعرض كل **process** (برنامج شغال؛ المحاضرة 2 بتعرّفها صح) ونصيبها من الـ CPU (`%CPU`) ومن الـ memory (`%MEM`). والـ slides كمان بتشغّل script صغير بيطبع شوية من الـ policies بتاعة الـ kernel:

- الـ **CPU scheduler**، الجزء من الـ kernel اللي بيقرر أنهي process تشتغل بعد كده. الـ script اللي في الـ slide بيطبع CFS كمثال، ودي اختصار Completely Fair Scheduler.
- قيمة الـ **swappiness** (60 بشكل default، واتغيرت لـ 10 في آخر command في الـ slide). لما الـ memory تقرب تخلص، Linux يقدر يفضّيها بطريقتين: يكتب الداتا بتاعة process نفسها برا في الـ swap space على الـ disk، أو يرمي الـ pages اللي اتقرت من ملفات (ودي ممكن تتقري تاني من الملف بعدين). الـ swappiness بتحدد **الأفضلية النسبية** بين الطريقتين: كل ما القيمة تعلى، الـ kernel يبقى أكتر استعدادًا إنه يعمل swap.

---

## 5. تعريف الـ operating system

**كـ resource allocator**، الـ operating system بيدير كل الـ resources و**بيفصل بين الطلبات اللي بتتعارض مع بعض** عشان الـ resources تتستخدم بشكل كفء وعادل.

**مفيش تعريف متفق عليه من الكل** للي يعتبر جزء من الـ operating system. التعريف المشهور هو:

- الـ **kernel** هو "البرنامج الوحيد اللي شغال طول الوقت على الكمبيوتر". ده قلب الـ operating system. "شغال طول الوقت" معناها إنه بيفضل **موجود في الـ memory** من الـ boot لحد الـ shutdown، وبياخد الكنترول وقت ما يتحتاج (interrupt، أو system call، أو error)؛ هو مش بيتنفذ على الـ CPU كل لحظة، لأن برامج الـ user هي اللي شغالة معظم الوقت.
- وأي حاجة تانية يا إما:
  - **system program**: مرتبط بالـ operating system بس مش لازم يكون جزء من الـ kernel (مثلًا utility بتعرض الـ processes)، يا إما
  - **application program**: أي برنامج مش مرتبط بالـ operating system (لعبة، أو browser).

> [!tip] تلات دواير
> تخيل تلات دواير: الـ kernel في النص (شغال على طول)، والـ system programs حواليه (بتيجي مع الـ operating system، بس بتشتغل زي أي برنامج عادي)، والـ application programs برا (أي حاجة بتنزلها بنفسك).

---

## 6. تنظيم الـ computer system وطريقة شغله

الكمبيوتر الحديث اللي بيتعمل لأغراض عامة فيه **CPU** واحد أو أكتر وعدد من **الـ device controllers**، وكلهم متوصلين ببعض عن طريق **bus** مشترك بيدّي وصول لـ **memory مشتركة**.

```mermaid
flowchart LR
    CPU["CPU"] --- BUS(("system bus"))
    DC["disk controller<br/>(disks)"] --- BUS
    USB["USB controller<br/>(mouse, keyboard, printer)"] --- BUS
    GA["graphics adapter<br/>(monitor)"] --- BUS
    BUS --- MEM["memory"]
```

الأجزاء بتشتغل مع بعض إزاي:

- الـ I/O devices والـ CPU **بيشتغلوا في نفس الوقت**: الـ disk ممكن يكون بيقرا والـ CPU بيحسب.
- كل **device controller** مسؤول عن **نوع واحد معين من الأجهزة** (كل الـ disks، أو كل أجهزة الـ USB).
- كل device controller ليه **local buffer**: الـ I/O بيتنقل من الجهاز للـ local buffer بتاع الـ controller.
- لكل نوع device controller، الـ operating system عنده **device driver** فاهم الـ controller ده وبيدّي باقي الـ operating system interface موحدة ليه.
- الـ **CPU هو اللي بينقل الداتا** بين الـ main memory والـ local buffers بتاعة الـ controllers.
- لما الـ device controller **يخلّص العملية بتاعته**، بيبلّغ الـ CPU عن طريق إنه يعمل **interrupt**.

والنقطة الأخيرة دي هي موضوع القسم الجاي.

---

## 7. الـ Interrupts

### يعني إيه interrupt

الـ **interrupt** هو mechanism **للتواصل بين الـ hardware أو الـ software وبين الـ CPU**. هو إشارة بتتبعت للـ CPU بتقوله: "وقّف اللي بتعمله دلوقتي حالًا، فيه حاجة مهمة لازم تتعالج."

### ليه محتاجين interrupts

من غير interrupts، الـ CPU هيبقى لازم يفضل يعمل **polling** على الأجهزة، يعني يشيّك على كل واحد مرة ورا مرة. "حد داس على زرار؟" "الـ disk خلّص قراية؟" وكل تشييك إجابته "لأ" بياخد من وقت الـ CPU اللي كان ممكن يروح لشغل تاني. مع الـ interrupts، الـ CPU يقدر يشتغل على البرامج وهو مستني الجهاز يبعتله إشارة.

**مميزات** الـ interrupts:

- **بتوفر وقت الـ CPU** (مفيش polling).
- **بتتعامل مع الأحداث فورًا**.
- **بتسمح بالـ multitasking**: الـ CPU يقدر يشغّل برامج ويرد على الأجهزة في نفس الوقت.

### أنواع الـ interrupts

1. **الـ Hardware interrupts** بتطلع من **أجهزة فعلية**. أمثلة: تدوس على زرار فالـ keyboard يبعت interrupt؛ الـ printer يخلّص طباعة ملف؛ توصّل جهاز USB؛ كارت الشبكة يستقبل packet.
2. **الـ Software interrupts** بتطلع من **البرامج**. الـ traps والـ exceptions دول software interrupts. مثال: برنامج محتاج خدمة من الـ operating system، فبيعمل **system call** (طلب للـ kernel)، والـ system call ده بيتنفذ كـ interrupt للـ kernel. والـ errors زي القسمة على صفر برضه بتطلّع exception.

> [!note] نقطة في غير مكانها في الـ slide
> الـ slide بتاعة "Types of Interrupts" بتخلص بـ "This wastes a lot of time. With interrupts, the CPU can continue working…". السطرين دول بتوع **الـ polling** (الجزء اللي فات)، مش بتوع الـ software interrupts: الـ system call مابيضيعش وقت، ده الطريقة اللي البرنامج بيطلب بيها خدمة.

### الـ interrupts بتشتغل إزاي (الدورة)

1. الـ CPU بيشغّل برنامج.
2. بيحصل interrupt (مثلًا ضغطة زرار).
3. الـ CPU بيوقّف شغله و**بيحفظ الـ state بتاعته** (كان فين، وقيم الـ registers).
4. بيشغّل الـ **interrupt handler**، ودي routine جوه الـ operating system.
5. بعد ما يخلّص، **بيكمّل البرنامج** من المكان اللي وقف فيه.

الخطوة 5 هي الحالة البسيطة اللي الـ slides بتعرضها. الـ operating system ممكن بدل كده يقرر يشغّل برنامج تاني، مثلًا لما الـ timer interrupt (القسم 11) يقول إن البرنامج الحالي خلّص دوره؛ ساعتها البرنامج اللي اتقطع بيكمّل بعدين. و[[Lecture 2 - Processes]] بتوضح النقلة دي بتحصل إزاي.

### من غير interrupts ومع interrupts: رسمة timeline

الـ slides بتقارن user program بيشغّل أجزاء كود 1 و2 و3 وبينهم `WRITE` (طلب I/O). كل `WRITE` بيعمل call للـ I/O program بتاع الـ operating system: الجزء 4 بيجهّز الـ I/O ويبعت الـ I/O command، والجهاز بينفذ العملية، والجزء 5 بيقفل الموضوع لما الـ I/O يخلص.

**من غير interrupts**، الـ CPU لازم يقعد في loop يعمل polling على الجهاز بعد ما يبعت الـ command:

| الوقت ← | 1 | 4 | **انتظار** | 5 | 2 | 4 | **انتظار** | 5 | 3 |
|---|---|---|---|---|---|---|---|---|---|
| الـ CPU | كود الـ user | تجهيز الـ I/O | بيعمل polling على الجهاز: مفيش شغل مفيد | إنهاء الـ I/O | كود الـ user | تجهيز الـ I/O | بيعمل polling على الجهاز: مفيش شغل مفيد | إنهاء الـ I/O | كود الـ user |
| الـ I/O device | | | **بينفذ الـ I/O** | | | | **بينفذ الـ I/O** | | |

**مع الـ interrupts**، الـ CPU بيرجع على طول للـ user program بعد ما يبعت الـ command. الجزء 2 بيتقسم لـ 2a (بيشتغل والجهاز شغال) و2b (بعد الـ interrupt)، ونفس الكلام للجزء 3:

| الوقت ← | 1 | 4 | 2a | 5 | 2b | 4 | 3a | 5 | 3b |
|---|---|---|---|---|---|---|---|---|---|
| الـ CPU | كود الـ user | تجهيز الـ I/O | كود الـ user | الـ interrupt handler | كود الـ user | تجهيز الـ I/O | كود الـ user | الـ interrupt handler | كود الـ user |
| الـ I/O device | | | **بينفذ الـ I/O** | بيطلّع الـ interrupt | | | **بينفذ الـ I/O** | بيطلّع الـ interrupt | |

عواميد "الانتظار" اختفت: الوقت اللي الجهاز بيقضيه في الـ I/O بقى ماشي بالتوازي مع شغل مفيد. والجزء 5 هو الـ **interrupt handler**، ومابيشتغلش غير لما الجهاز يبعت إشارة إنه خلّص.

الرسمة اللي في الـ slides مكتوب عليها **short I/O wait**. كل I/O بيخلص والبرنامج لسه بيشغّل الجزء اللي بعده، قبل ما يوصل للـ `WRITE` الجاي. لو الـ I/O خد وقت أطول، البرنامج ممكن يوصل للـ `WRITE` اللي بعده والجهاز لسه مشغول بالـ I/O اللي قبله. ساعتها البرنامج هيضطر يستنى عند النقطة دي. بس برضه بيلحق يعمل شغل مفيد في الوقت اللي ماشي بالتوازي.

> [!question]- اعمل trace: في الـ timeline بتاعة "مع الـ interrupts"، الـ CPU بيعمل إيه وأول عملية I/O شغالة، وإيه اللي بيخليه يشغّل الجزء 5؟
> بيشغّل الجزء **2a** من الـ user program. لما الجهاز يخلص، الـ controller بتاعه بيطلّع **interrupt**؛ الـ CPU بيحفظ الـ state بتاعته، ويشغّل الـ interrupt handler (الجزء 5)، وبعدين يكمّل الـ user program من 2b.

### جوه الـ interrupt mechanism (إضافة من الكتاب)

الـ slides بتقف عند "الـ CPU بيشغّل الـ interrupt handler". الكتاب بيسمّي الخطوات اللي في النص، والـ practice sheet بيسأل عنها:

1. الـ device controller **بيعمل raise** للـ interrupt عن طريق إنه يبعت signal على الـ **interrupt request line**.
2. الـ CPU **بيعمل catch** للـ interrupt (بيشيّك على الـ line بعد كل instruction) و**بيعمل dispatch** ليه للـ interrupt handler.
3. الـ handler **بيعمل clear** للـ interrupt عن طريق إنه **يخدم الجهاز**. والـ routine اللي بتعمل كده اسمها **interrupt service routine**.

عشان الـ dispatch يبقى سريع، الـ CPU بيستخدم الـ **interrupt vector**: جدول فيه pointers (addresses) للـ interrupt service routines، والـ index بتاعه هو رقم الـ interrupt. وبما إن عدد أنواع الـ interrupts ثابت، الـ CPU يقدر ينط على طول للـ routine الصح بدل ما يشغّل routine عامة واحدة تدوّر مين الجهاز اللي عمل interrupt.

في طلب I/O المراحل هي: البرنامج بيعمل **I/O request**، والجهاز بيعمل الـ **transfer**، والـ transfer **بيخلص**، والـ controller **بيبعت إشارة الـ interrupt** للـ CPU، والـ interrupt **بيتعالج**. واللحظة اللي الـ CPU بيسيب فيها الـ user program ويروح لمعالجة الـ interrupt هي لما **إشارة الـ interrupt تتبعت**.

---

## 8. تركيب الـ storage

### وحدات الـ storage

- الـ **bit** بيشيل قيمة من اتنين، 0 أو 1. وكل الـ storage التاني مبني من bits.
- الـ **byte** هو 8 bits. في معظم الكمبيوترات هو أصغر حتة storage مريحة في التعامل: معظم الكمبيوترات فيها instruction تنقل byte، بس مفيهاش instruction تنقل bit لوحده.
- الـ **word** هو وحدة الداتا الأصلية لـ computer architecture معين، ومتكون من byte واحد أو أكتر. الكمبيوتر اللي فيه registers بـ 64-bit وaddressing بـ 64-bit عادةً الـ words بتاعته بتبقى 64-bit (8 bytes).

الكورس (زي الكتاب) بيستخدم الأسامي التقليدية في الحوسبة، اللي فيها كل وحدة أكبر من اللي قبلها بـ 1,024 مرة:

| الوحدة (اسمها في الكورس) | الحجم | الاسم الدقيق |
|---|---|---|
| kilobyte (KB) | 1,024 bytes | kibibyte (KiB) |
| megabyte (MB) | 1,024² bytes | mebibyte (MiB) |
| gigabyte (GB) | 1,024³ bytes | gibibyte (GiB) |
| terabyte (TB) | 1,024⁴ bytes | tebibyte (TiB) |
| petabyte (PB) | 1,024⁵ bytes | pebibyte (PiB) |

بالظبط، الـ metric prefixes معناها قوى الـ 10. الـ GB الواحد فيه **10⁹** من الـ bytes، والـ GiB الواحد فيه **1,024³** من الـ bytes (أكتر بحوالي 7%). الشركات اللي بتصنع الـ disks بتستخدم المعنى الـ metric، وعشان كده الـ disk الجديد اللي مكتوب عليه "1 TB" بيظهر حوالي 931 GiB. في أسئلة الكورس ده، استخدم قوى الـ 1,024 اللي فوق. والشبكات هي الاستثناء التاني من الجدول: سرعات الشبكة بتتقاس بالـ **bits**، لأن الشبكات بتنقل الداتا bit ورا bit.

### الـ Main memory والـ secondary storage

الـ **Main memory** هي **الـ storage medium الكبيرة الوحيدة اللي الـ CPU يقدر يوصلها مباشرة**. وهي:

- **random access** (الـ CPU يقدر يقرا أو يكتب أي byte على طول بالـ address بتاعه، من غير ما يعدي على الـ bytes اللي قبله زي الـ tape)،
- عادةً **volatile** (محتواها بيضيع لما الكهربا تقطع)،
- عادةً معمولة من **dynamic random-access memory (DRAM)**.

وبما إن الـ main memory نوعها volatile، فهي مش مناسبة إنها تحفظ البرامج والداتا بشكل دايم. الـ **Secondary storage** هو امتداد للـ main memory بيدّي capacity تخزين كبيرة من نوع **nonvolatile**:

- **الـ Hard disk drives (HDD)**: أطباق جامدة من معدن أو زجاج متغطية بمادة تسجيل مغناطيسية. سطح الـ disk متقسم منطقيًا لـ **tracks**، وكل track متقسم لـ **sectors**.
- **الـ Solid-state disks (SSD)**: نوعها nonvolatile زي الـ hard disks، بس **أسرع**، لأن مفيهاش أجزاء بتتحرك.

والمقايضة هنا في السرعة: الـ disk بيحفظ الداتا بشكل دايم وبيشيل أكتر بكتير من الـ main memory، بس الوصول ليه أبطأ بكتير.

### الـ storage-device hierarchy

```mermaid
flowchart TB
    R["registers"] --> C["cache"] --> M["main memory"]
    M -.->|"volatile above, nonvolatile below"| S["solid-state disk"]
    S --> H["hard disk"] --> O["optical disk"] --> T["magnetic tapes"]
```

كل ما **تطلع لفوق** في الـ hierarchy، الـ storage بيبقى **أسرع** (access time أقصر)، و**أصغر**، وأغلى لكل byte. وكل ما **تنزل لتحت**، بيبقى **أبطأ** و**أكبر**. الـ registers هي الأسرع والأصغر؛ والـ magnetic tape هو الأبطأ والأكبر.

الخط اللي بين الـ main memory والـ solid-state disk هو الخط اللي بين الـ storage الـ **volatile** والـ **nonvolatile**.

الكتاب كمان بيجمّع المستويات حسب دورها. الـ **Primary storage** هو اللي الـ CPU يقدر يوصله مباشرة: الـ registers والـ cache والـ main memory. وبالمعنى الضيق، الـ **secondary storage** هو الـ storage الـ nonvolatile اللي بيشيل البرامج والداتا في الشغل اليومي، يعني الـ hard disks والـ SSDs، أما الوسايط البطيئة والكبيرة اللي بتتستخدم أساسًا للـ backup والأرشيف، زي الـ **magnetic tape** والـ optical disks، فدي **tertiary storage**. بعض الأسئلة بتستخدم "secondary storage" بمعنى واسع لكل حاجة تحت الـ main memory، والـ tape معاهم؛ والـ practice sheet بيعمل كده في Q6.

> [!question]- رتّب دول من الأسرع للأبطأ: الـ main memory، والـ SSD، والـ cache، والـ register.
> **الـ Register، وبعده الـ cache، وبعده الـ main memory، وبعدها الـ SSD.** الـ SSD هو الأبطأ في الأربعة، لأنه الوحيد اللي تحت خط الـ volatile/nonvolatile.

---

## 9. الكمبيوتر الحديث بيشتغل إزاي

الـ slides بتعرض **von Neumann architecture**: الـ CPU (وممكن يكونوا N منه) بيجيب **الـ instructions والداتا** من نفس الـ memory في **instruction execution cycle**، واسمها كمان fetch-decode-execute cycle: يجيب الـ instruction اللي عليها الدور من الـ memory، ويعمل decode يعرف هي طالبة إيه، وينفذها، ويعيد. والـ cache اللي بين الـ CPU والـ memory بيسرّع الموضوع ده. كل CPU بيشغّل **thread of execution**، يعني سلسلة instructions واحدة ماشي وراها (المحاضرة 2 بتبني الـ processes والـ threads على الفكرة دي). والأجهزة (وهما M) بتكلم الـ CPU عن طريق **I/O requests**، ونقل **data**، و**interrupts**.

```mermaid
flowchart LR
    CPU["CPU × N<br/>(thread of execution + cache)"] <-->|"instruction execution cycle,<br/>data movement"| MEM["memory<br/>(instructions and data)"]
    CPU -->|"I/O request"| DEV["device × M"]
    CPU <-->|"data"| DEV
    DEV -->|"interrupt"| CPU
    DEV <-->|"DMA"| MEM
```

السهم اللي بين الأجهزة والـ memory، اللي مكتوب عليه DMA، ده **direct memory access**. مع الـ I/O اللي معتمد على الـ interrupts بس، الـ CPU لسه لازم ينسخ كل byte بين الـ buffer بتاع الـ controller والـ memory، ونقل block كبير (ملف كامل من الـ disk) هيعمل interrupt للـ CPU مع كل حتة صغيرة. مع الـ DMA، الـ operating system بيجهّز الـ transfer، و**الـ device controller بينقل block داتا كامل مباشرة بين الجهاز والـ main memory**، من غير الـ CPU. وبيطلع **interrupt واحد بس لكل block**، لما الـ transfer يخلص. وعشان كده الـ DMA **بيقلل الـ overhead بتاع نقل الداتا الكبيرة**: الـ CPU بيبقى فاضي لشغل تاني أثناء الـ transfer. (الـ slides بتعرض الـ DMA كسهم بس؛ الشرح ده من الكتاب.)

---

## 10. الـ Multiprogramming والـ multitasking

### الـ Multiprogramming (الـ batch systems)

user واحد مش دايمًا يقدر يخلي الـ CPU والـ I/O devices الاتنين مشغولين: وبرنامج مستني الـ disk، الـ CPU بيبقى قاعد فاضي. الـ **Multiprogramming** بيحل ده عن طريق إنه ينظم الـ jobs (كود وداتا) بحيث **الـ CPU يبقى دايمًا عنده واحد ينفذه**:

- **جزء من إجمالي الـ jobs** اللي في النظام بيتحفظ في الـ memory.
- job واحد بيتختار ويشتغل عن طريق الـ **job scheduling**.
- لما الـ job ده يضطر **يستنى** (مثلًا عشان I/O)، الـ operating system **بيقلب على job تاني**.

الـ memory layout بتاع نظام فيه multiprogramming بيشيل الـ operating system وكذا process في نفس الوقت:

| الـ Address | المحتوى |
|---|---|
| max | operating system |
| | process 1 |
| | process 2 |
| | process 3 |
| 0 | process 4 |

### الـ Multitasking (الـ timesharing)

الـ **Multitasking** هو امتداد منطقي للـ batch systems: الـ CPU بيقلب بين الـ jobs **بسرعة جدًا** لدرجة إن الـ users يقدروا **يتفاعلوا** مع كل job وهو شغال، وده بيعمل حوسبة **interactive**. وبيجيب معاه كذا فكرة هتقابلها تاني في الكورس:

- الـ **Response time** المفروض يبقى **أقل من ثانية واحدة**.
- كل user عنده على الأقل برنامج واحد شغال في الـ memory، والبرنامج ده اسمه **process**.
- لو كذا job جاهزين يشتغلوا في نفس الوقت، النظام محتاج **CPU scheduling** عشان يختار واحد.
- لو الـ processes مش مكفية في الـ memory، الـ **swapping** بيدخّلهم ويطلّعهم من الـ memory عشان يشتغلوا.
- الـ **Virtual memory** بتسمح للـ process إنها تتنفذ حتى لو **مش موجودة كلها في الـ memory**.

> [!tip] الفرق في جملة واحدة
> الـ multiprogramming بيقلب بين الـ jobs **لما واحد يضطر يستنى**، عشان الـ CPU يفضل مشغول؛ والـ multitasking كمان بيقلب بينهم **على timer قصير**، عشان كل user يشوف رد سريع.

---

## 11. الـ Dual-mode operation والـ timer

### الـ Dual mode

لو أي برنامج يقدر يعمل أي حاجة، برنامج فيه bug أو برنامج خبيث ممكن يكتب فوق الـ operating system أو فوق داتا user تاني. الـ **Dual-mode operation** بتخلي الـ operating system **يحمي نفسه ويحمي الـ components التانية في النظام**. الـ CPU بيشتغل في mode من اتنين:

- **الـ User mode**، لما كود الـ user يكون هو اللي شغال.
- **الـ Kernel mode**، لما كود الـ operating system يكون هو اللي شغال.

فيه **mode bit**، الـ hardware هو اللي بيوفره، بيقول مين فيهم اللي شغال. الـ convention بتاع الكتاب، واللي الكورس ماشي عليه، هو **kernel = 0** و**user = 1**؛ الـ processors الحقيقية بتعمل encode للـ modes بتاعتها بطرقها الخاصة، بس الفكرة واحدة. فيه machine instructions بتكون **privileged**: الـ hardware مابيسمحش بيها غير في الـ kernel mode. أمثلة: instructions بتعمل I/O مباشرة، أو بتظبط الـ timer (شوف تحت)، أو بتقفل الـ interrupts، أو بتغيّر الـ mode نفسه.

الـ **system call** هو الطريقة اللي الـ user program بيعدّي بيها الخط ده:

```mermaid
flowchart LR
    A["user process executing<br/>(mode bit = 1)"] --> B["calls system call"]
    B -->|"trap: mode bit = 0"| C["kernel executes<br/>system call"]
    C -->|"return: mode bit = 1"| D["return from system call<br/>(user mode)"]
```

الـ user process بتعمل call للـ system call، واللي بيعمل **trap** للـ kernel ويخلي الـ mode bit بـ 0. الـ kernel بينفذ الخدمة، وبعدين يرجّع الـ mode bit لـ 1 ويرجع للـ user process. يعني الـ system call بيطلع من **software** (trap)، مش من hardware device، والخدمة نفسها دايمًا بتشتغل في **الـ kernel mode**.

عمليًا، الكود بتاعك (الـ loops، والحسابات، والـ calls للـ functions بتاعتك) بيشتغل في **الـ user mode**، أما الشغل اللي الـ kernel بيعمله عشانك (تحميل البرنامج، وقراية الملفات، والكتابة على الشاشة) فبيشتغل في **الـ kernel mode**. الـ slides بتقيس ده بـ `perf stat`، اللي بيقولك البرنامج قعد قد إيه في كل mode (الـ user time والـ sys time)، على برنامجين صغيرين.

الأول، `hello`، بيطبع سطر بس:

```c
#include <stdio.h>

int main() {
    printf("Hello from printf!\n");
    return 0;
}
```

التاني، `cal`، بيقضي وقته في الحسابات:

```c
#include <stdio.h>

int main() {
    double x = 0.0;
    for (long long i = 0; i < 1000000000; i++) {
        x += i * 0.000001;   // heavy CPU calculation
    }
    printf("Result = %f\n", x);
    return 0;
}
```

| البرنامج | الـ User time | الـ System (kernel) time |
|---|---|---|
| `hello` | 0.000000 s | 0.003164 s |
| `cal` | 7.253361 s | 0.002999 s |

الـ `hello` تقريبًا مابيعملش أي حسابات بتاعته هو: وقته كله بيروح للـ kernel (تحميل البرنامج، والـ system call اللي اسمه `write` اللي الـ C library بتعمله عشان تحط النص اللي `printf` حاطاه في الـ buffer على الشاشة). أما `cal` فبيقضي أكتر من 7 ثواني في **الـ user mode** وهو بيشغّل الـ loop، ونفس الكام millisecond دول بس في الـ kernel.

> [!question]- لو user program حاول ينفذ privileged instruction في الـ user mode، إيه اللي بيحصل؟
> الـ hardware مابينفذهاش. بيعتبر المحاولة دي غير مسموحة و**بيعمل trap للـ operating system** (والـ mode bit بيبقى 0)، والـ operating system بيتعامل مع الـ error، وغالبًا بيقفل البرنامج.

### الـ Timer

الـ dual mode بيمنع البرنامج إنه يشغّل privileged instructions، بس برنامج واقع في **infinite loop** (أو برنامج ببساطة عمره ما بيسيب الـ CPU) لسه ممكن يمنع الـ operating system إنه يشتغل تاني أبدًا. الـ **timer** بيمنع ده:

- الـ timer بيتظبط إنه **يعمل interrupt للكمبيوتر بعد فترة معينة**.
- بيحتفظ بـ **counter** و**الـ physical clock بيقلله**.
- **الـ operating system هو اللي بيظبط الـ counter** (وظبطه ده privileged instruction).
- لما الـ counter يوصل لـ **صفر**، **بيطلّع interrupt**، والكنترول بيرجع للـ operating system، اللي ساعتها يقدر يقفل البرنامج أو يدّي الـ CPU لبرنامج تاني.

---

## 12. الـ Protection والـ security

- الـ **Protection** هي أي mechanism **بيتحكم في وصول** الـ processes أو الـ users للـ resources اللي الـ operating system معرّفها.
- الـ **Security** هي **الدفاع عن النظام ضد الهجمات اللي من جوه ومن برا** (الفيروسات، والـ denial of service، وسرقة الهوية).

الـ protection موضوعها *مين يقدر يستخدم إيه*، جوه قواعد النظام نفسه؛ والـ security موضوعها *الدفاع عن النظام* لما حد يحاول يكسر القواعد دي.

---

## 13. الـ Computer-system architecture

### الـ Single processor والـ multiprocessors

معظم الأنظمة بتستخدم **general-purpose processor واحد**، بس أنظمة الـ **multiprocessor** استخدامها وأهميتها بيزيدوا. واسمها كمان **parallel systems** أو **tightly-coupled systems**، لأن الـ CPUs بتاعتها بتشارك في memory وbus كمبيوتر واحد.

مميزات الـ multiprocessors:

1. **Throughput أعلى**: processors أكتر بتخلّص شغل أكتر في وقت أقل.
2. **Economy of scale**: الـ processors بتشارك في الـ peripherals والـ memory والـ power supplies، فـ multiprocessor واحد بيتكلف أقل من كذا كمبيوتر كل واحد فيه processor واحد.
3. **Reliability أعلى**: لو processor واحد وقع، الباقيين بيكمّلوا شغل، بس أبطأ. وده اسمه **graceful degradation** أو **fault tolerance**.

فيه نوعين:

1. **الـ Asymmetric multiprocessing**: كل processor ليه **مهمة معينة**. غالبًا فيه processor رئيسي بيتحكم في النظام ويوزّع الشغل على الباقيين.
2. **الـ Symmetric multiprocessing (SMP)**: **كل processor بيعمل كل المهام**، ومنها شغل الـ operating system. تقريبًا كل الـ operating systems الحديثة بتدعم الـ SMP.

في الـ SMP architecture، كل processor ليه CPU خاص بيه بـ **registers** و**cache** بتوعه، وكل الـ processors بيشاركوا في نفس الـ **main memory**:

```mermaid
flowchart TB
    subgraph P0["processor 0"]
        R0["registers"] --- C0["cache"]
    end
    subgraph P1["processor 1"]
        R1["registers"] --- C1["cache"]
    end
    C0 --- MM["main memory"]
    C1 --- MM
```

> [!note] Tightly ضد loosely coupled (إضافة من الكتاب)
> الـ multiprocessor (ومنه الـ multicore chip) بيبقى tightly coupled: كمبيوتر واحد، وmemory واحدة. أما الـ **clustered system** فبيوصّل اتنين أو أكتر من **الكمبيوترات المنفصلة** على شبكة، وكل واحد ليه الـ memory بتاعته، فهو **loosely coupled**.

### تصميم الـ Dual-core

تصميم الـ **multicore** بيحط كذا computing core على **نفس الـ chip**. الكلمات دي سهل تتلخبط، فالكتاب بيعرّفها:

- الـ **core** هو وحدة الحساب الأساسية في الـ CPU: بينفذ instructions وليه registers بتاعته.
- الـ **processor** هو **chip فعلي** فيه **CPU واحد أو أكتر** (cores).
- الـ **Multicore** معناها إنك تحط كذا computing core على نفس الـ CPU chip.

```mermaid
flowchart TB
    subgraph P["processor 0 (one chip)"]
        subgraph K0["CPU core 0"]
            RA["registers"] --- L1A["L1 cache"]
        end
        subgraph K1["CPU core 1"]
            RB["registers"] --- L1B["L1 cache"]
        end
        L1A --- L2["L2 cache"]
        L1B --- L2
    end
    L2 --- MM["main memory"]
```

كل core ليه **L1 cache جوه الـ core** نفسه؛ والـ cores الاتنين بيشاركوا في **L2 cache** على الـ chip. الـ multicore chip أكفأ من إنك تحط كل processor على chip لوحده لأن **التواصل بين الـ cores اللي على نفس الـ chip أسرع** من التواصل بين chips منفصلة، وchip واحد فيه كذا core بيستهلك كهربا أقل.

---

## الـ Cheat sheet

- **أربع components**: الـ hardware، والـ operating system، والـ application programs، والـ users. الـ application programs بتحدد الـ resources بتتستخدم إزاي عشان تحل مشاكل الـ users.
- **الـ OS** = وسيط بين الـ user والـ hardware؛ أهدافه: يشغّل البرامج، ويبقى مريح، ويبقى efficient. وجهة نظر الـ user عايزة الراحة؛ ووجهة نظر النظام بتشوفه **resource allocator**. الـ mainframes متصممة عشان تزوّد الـ utilization لأقصى حد.
- **الـ Kernel** = البرنامج الوحيد اللي شغال طول الوقت (موجود في الـ memory، وبياخد الكنترول لما يتحتاج). الـ system programs بتيجي مع الـ OS بس مش هي الـ kernel؛ والـ application programs مش مرتبطة بالـ OS. مفيش تعريف متفق عليه من الكل للـ OS.
- **الـ Bootstrap**: في الـ ROM/EEPROM (firmware)؛ بيعمل initialize للنظام ويحمّل الـ kernel.
- **التنظيم**: الـ CPUs والـ device controllers على bus مشترك؛ كل controller ليه local buffer وdevice driver في الـ OS؛ والـ controller بيقول "خلصت" بـ **interrupt** (لما الـ I/O يخلص بيطلّع interrupt). **الـ DMA**: الـ controller بينقل block كامل بين الجهاز والـ memory من غير الـ CPU؛ وبيطلّع interrupt واحد لكل block.
- **الـ Interrupts**: يا hardware (أجهزة) يا software (traps/exceptions، وsystem calls). الدورة: حفظ الـ state، وبعدين الـ interrupt handler، وبعدين تكملة (أو نقلة لبرنامج تاني). بتاخد مكان الـ polling (الـ CPU بيشيّك على الأجهزة بنفسه). الـ controller **بيعمل raise** على الـ request line، والـ CPU **بيعمل catch** و**dispatch** عن طريق الـ **interrupt vector** (جدول addresses الـ service routines)، والـ ISR **بتعمل clear** عن طريق إنها تخدم الجهاز.
- **الـ Storage**: الـ main memory هي الـ storage الكبير الوحيد اللي الـ CPU يوصل له مباشرة: نوعها random access (بالـ address)، وvolatile، وDRAM. الـ hierarchy (من السريع والصغير للبطيء والكبير): registers، وcache، وmain memory، ودول فوق خط الـ volatile؛ وتحت الخط ده SSD، وHDD، وoptical disk، وmagnetic tape، ودول nonvolatile (وبالمعنى الضيق الـ tape والـ optical بيتسموا tertiary). في الكورس الـ KB بـ 1,024 bytes، والـ MB بـ 1,024² bytes، والـ GB بـ 1,024³ bytes (اسمها الدقيق KiB وMiB وGiB؛ والـ GB الـ metric بـ 10⁹ bytes).
- **الـ Multiprogramming**: يقلب بين الـ jobs لما واحد يستنى (الـ CPU دايمًا مشغول). **الـ Multitasking**: يقلب كتير لدرجة إن الـ users يقدروا يتفاعلوا؛ الـ response أقل من ثانية؛ وبيجيب معاه الـ processes، والـ CPU scheduling، والـ swapping، والـ virtual memory.
- **الـ Dual mode**: الـ mode bit فيه kernel = 0 وuser = 1 (convention الكتاب)؛ الـ privileged instructions (الـ I/O، والـ timer، وقفل الـ interrupts) في الـ kernel mode بس؛ الـ system call هو software trap وبيشتغل في الـ kernel mode.
- **الـ Timer**: ده counter الـ OS بيظبطه، والـ clock بيقلله، وبيعمل interrupt عند الصفر، فمفيش برنامج يحتكر الـ CPU.
- **الـ Protection** بتتحكم في الوصول للـ resources؛ و**الـ security** بتدافع ضد الهجمات.
- **الـ Multiprocessors** (parallel، وtightly coupled): بتدّي throughput، وeconomy of scale، وreliability (graceful degradation). الـ Asymmetric = كل processor ليه مهمة معينة؛ والـ **SMP** = كل processor بيعمل كل المهام. الـ processor هو chip فيه core واحد أو أكتر؛ والـ L1 cache جوه الـ core.

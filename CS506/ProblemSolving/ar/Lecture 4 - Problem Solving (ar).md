---
tags: [cs506, c, cpu-scheduling, problem-solving]
course: "CS506"
lecture: 4
date: 2026-12-16
source_hash: f98559978013
---
# المحاضرة 4: حل المسائل

## الـ Practice sheet

الأسئلة من 1 لـ 27 جاية من Chapter 5 في الـ test bank (الـ multiple choice من 1 لـ 19، والـ essay من 1 لـ 5، والـ true/false من 1 لـ 3)؛ وباقي أسئلة Chapter 5 في الـ test bank بتغطي الـ thread scheduling، والـ multiprocessor scheduling، والـ real-time scheduling، والـ schedulers بتوع Linux وWindows وSolaris، ودول المحاضرة دي مابتشرحهمش. والأسئلة من 28 لـ 37 هي أسئلة الـ sheet بتاع المحاضرة اللي الـ test bank مابيسألهاش أصلًا. الـ priorities ماشية على الـ slides: **أصغر رقم هو أعلى priority**.

### Q1: الـ ready queue ممكن تتعمل implement إزاي

> "الـ ready queue ممكن تتعمل implement كـ _______________.
> A) FIFO queue B) priority queue C) tree D) unordered linked list E) all of the above"

**(E) all of the above.** الـ ready queue بتشيل الـ PCBs بتوع الـ processes اللي مستنية الـ CPU، والـ structure بتاعها بيعتمد على الـ algorithm: الـ FIFO queue مناسبة للـ FCFS والـ RR، والـ priority queue أو الـ tree مناسبين للـ priority scheduling والـ SJF، والـ list اللي مش مترتبة تنفع لو الـ scheduler بيلف على الـ list كلها مع كل قرار (شوف [[Lecture 4 - CPU Scheduling#2. The CPU scheduler|الـ CPU scheduler]]).

### Q2: الـ cooperative scheduling ممكن يحصل إمتى

> "في أنهي حالة من دول ممكن يحصل cooperative scheduling؟
> A) when a process switches from the running state to the waiting state
> B) when a process switches from the running state to the ready state
> C) when a process switches from the waiting state to the ready state
> D) none of the above"

**(A).** الـ cooperative معناه nonpreemptive: في الـ model بتاع الـ slides، الـ scheduler بيتدخل بس لما الـ process الشغالة تسيب الـ CPU بنفسها، يا إما بإنها تعمل block (يعني running → waiting) يا إما بإنها تنتهي. أما (B) و(C) فهم الحالتين اللي الـ scheduler بياخد فيهم قرار الـ process الشغالة ماطلبتهوش، وده هو الـ preemption. (فيه cooperative systems حقيقية كمان بتسمح للـ task إنها تعمل yield بمزاجها وترجع ready؛ والـ model بتاع الـ slides اللي فيه أربع حالات مش بيشمل ده (شوف [[Lecture 4 - CPU Scheduling#3. Preemptive and nonpreemptive scheduling|الـ preemptive والـ nonpreemptive scheduling]]).

### Q3: الـ preemptive scheduling ممكن يحصل إمتى

> "في أنهي حالة من دول ممكن يحصل preemptive scheduling؟
> A) when a process switches from the running state to the waiting state
> B) when a process switches from the waiting state to the ready state
> C) when a process terminates
> D) none of the above"

**(B).** السؤال بيسأل أنهي event ممكن **يعمل preemption**. لما process ترجع ready تاني بعد الـ I/O بتاعها، الـ scheduler ممكن ياخد الـ CPU من الـ process الشغالة ويدّيه لدي (مثلًا عشان الـ priority بتاعتها أعلى). والـ scheduler الـ preemptive برضه بيعمل scheduling عند (A) و(C)، بس دول الحالتين اللي مافيهمش اختيار: الـ CPU فاضي كده كده، فحتى الـ scheduler الـ nonpreemptive بيختار process جديدة هناك (لو فيه واحدة ready)، ومحدش بيتعمله preempt.

### Q4: الـ dispatcher مابيعملش إيه

> "أنهي حاجة من دول مش من شغل الـ dispatcher؟
> A) switching context from one process to another
> B) selecting a process among the available ones in the ready queue
> C) switching to user mode
> D) jumping to the proper location in the user program to resume that program"

**(B).** اختيار الـ process ده شغل الـ **CPU scheduler**. وبعدين الـ dispatcher بينفّذ الاختيار ده: الـ context switch، والتحويل لـ user mode، والنط للـ program counter المحفوظ (شوف [[Lecture 4 - CPU Scheduling#4. The dispatcher|الـ dispatcher]]).

### Q5: الـ dispatch latency فيها إيه

> "افترض إن P0 وP1 هما الـ process اللي قبل الـ context switch واللي بعده، وإن PCB0 وPCB1 هما الـ process control block بتوعهم بالترتيب. أنهي وحدات وقت من دول داخلة جوه الـ dispatch latency؟
> A) P0 executing B) save state into PCB0, and restore state from PCB1 C) P1 executing D) all of the above"

**(B).** الـ dispatch latency هي الوقت من لحظة ما process بتقف لحد ما اللي بعدها تبدأ تشتغل. الشكل اللي في الـ slide بيوري الفترة دي على إنها حفظ الـ state بتاعة P0 واسترجاع الـ state بتاعة P1، فمن الاختيارات دي (B) بس هي اللي جواها. وطول ما P0 أو P1 بتتنفذ، الـ CPU بيعمل شغل مفيد، فالفترات دي مش جزء من الـ latency.

### Q6: المعيار المهم للـ interactive system

> "أنهي معيار من دول أهم للـ interactive system؟
> A) CPU utilization B) Response time C) Turnaround time D) Throughput"

**(B).** الـ user القاعد على الـ keyboard بياخد باله الـ system بيرد على الـ request أول مرة بسرعة قد إيه، وده هو الـ response time. أما الـ CPU utilization والـ throughput فبيوصفوا كمية الشغل الكلية اللي بتخلص، والـ turnaround time بيقيس الوقت اللي بيعدي لحد ما الـ job يخلص؛ ودول بيهموا أكتر في الـ batch systems.

### Q7: المعيار المهم لـ process معينة

> "أنهي معيار من دول أهم من وجهة نظر process معينة؟
> A) CPU utilization B) Response time C) Turnaround time D) Throughput"

**(C).** الـ process الواحدة بيهمها قد إيه لحد ما شغلها يخلص: من وصولها لحد ما تخلص، يعني الـ turnaround time بتاعها. أما الـ CPU utilization والـ throughput فمقاييس على مستوى الـ system كله.

### Q8: إيه اللي نصغّره في الـ interactive systems

> "في الـ interactive systems، الأهم إننا نصغّر ________.
> A) the average response time B) the average turnaround time C) the variance in response time D) the waiting time"

**(C).** دي نقطة الكتاب عن إن الـ system يبقى متوقع: الـ system اللي دايمًا بيرد في نفس الوقت تقريبًا بيبقى إحساسه أحسن للـ user من واحد سريع في المتوسط بس ساعات بيهنج (شوف [[Lecture 4 - CPU Scheduling#5. Scheduling criteria|معايير الـ scheduling]]). وده مش بيناقض Q6: الـ response time لسه هو المعيار المهم، والـ variance بتاعه هو اللي الكتاب بيقول نصغّره.

### Q9: أنهي algorithm بيعاني من الـ convoy effect

> "أنهي scheduling algorithm من دول ممكن يعاني من الـ convoy effect؟
> A) SJF B) FCFS C) RR D) Multilevel queue"

**(B).** في الـ FCFS، الـ processes القصيرة اللي بتوصل ورا process طويلة بتستنى الـ burst بتاعها كله، زي العربيات اللي محبوسة ورا تريلا بطيئة (شوف [[Lecture 4 - CPU Scheduling#6. First-Come, First-Served (FCFS)|الـ FCFS]]). الـ SJF كان هيشغّل القصيرين الأول، والـ RR كان هيوقف الطويلة بعد quantum واحد.

### Q10: أنهي algorithm لازم يبقى nonpreemptive

> "أنهي scheduling algorithm من دول لازم يبقى nonpreemptive؟
> A) SJF B) RR C) FCFS D) priority algorithms"

**(C).** الـ FCFS عمره ما بياخد الـ CPU من process شغالة: بتفضل شغالة لحد ما تخلص الـ burst بتاعها أو تعمل block. أما الـ SJF والـ priority scheduling فليهم الشكلين (والـ SRTF هو الـ SJF الـ preemptive)، والـ RR دايمًا preemptive.

### Q11: شكل الـ bursts في البرامج اللي I/O-bound واللي CPU-bound

> "البرنامج الـ I/O-bound في العادي بيبقى عنده ______ كتير قصيرة، والبرنامج الـ CPU-bound ممكن يبقى عنده __________ قليلة طويلة.
> A) I/O burst, CPU burst B) I/O burst, I/O burst C) CPU burst, CPU burst D) CPU burst, I/O burst"

**(C) CPU burst, CPU burst.** البرنامج الـ I/O-bound بيحسب لفترة قصيرة بس بين كل I/O request والتاني، فعنده CPU bursts كتير قصيرة. أما البرنامج الـ CPU-bound فبيحسب لفترات طويلة، فعنده CPU bursts قليلة طويلة (شوف [[Lecture 4 - CPU Scheduling#1. The CPU–I/O burst cycle|الـ burst cycle]]).

### Q12: اسم مشكلة الـ burst الطويل في الـ FCFS

> "الـ ______ بيحصل في الـ first-come-first-served scheduling لما process عندها CPU burst طويل تمسك الـ CPU.
> A) dispatch latency B) waiting time C) convoy effect D) system-contention scope"

**(C) convoy effect**، لنفس السبب اللي في Q9.

### Q13: أقل average waiting time

> "أنهي scheduling algorithm من دول بيدّي أقل average waiting time لمجموعة processes معينة؟
> A) SJF B) FCFS C) RR D) Multilevel queue"

**(A) SJF.** لما كل الـ processes تبقى موجودة مع بعض، إنك تشغّل أقصر burst الأول معناه إن أقل عدد من الـ processes بيستنى ورا كل burst طويل. (ولو الـ arrivals متفرقة، النسخة الـ preemptive بتاعته، الـ SRTF، ممكن تعمل أحسن منه؛ شوف [[Lecture 4 - CPU Scheduling#Is SRTF more optimal than SJF?|الـ SRTF في مقابل الـ SJF]].) وفي مثال الـ slides، الـ SJF بيدّي متوسط 7، أما الـ FCFS بترتيب الوصول فبيدّي 10.25 (شوف [[Lecture 4 - CPU Scheduling#7. Shortest-Job-First (SJF)|الـ SJF]]).

### Q14: الـ SRTF هو النسخة الـ preemptive من أنهي algorithm

> "الـ shortest-remaining-time-first scheduling هو النسخة الـ preemptive من __________؟
> A) SJF B) FCFS C) RR D) Multilevel queue"

**(A) SJF.** الـ SRTF بيستخدم نفس القاعدة (الأقصر الأول)، بس بياخد القرار من الأول كل ما process توصل، وبيعمل preempt للـ process الشغالة لو الـ burst بتاع الجديدة أقصر من الوقت الباقي ليها.

### Q15: أقل average response time

> "أنهي scheduling algorithm من دول بيدّي أقل average response time؟
> A) SJF B) FCFS C) RR D) Multilevel queue"

**(C) RR**، على حسب الـ key بتاع الـ test bank. الـ RR بيحط حد لأقصى وقت أي process بتستناه لحد أول دور ليها: لو فيه n من الـ processes اللي runnable، بتاخد الـ CPU في خلال (n - 1)q وحدة وقت، عشان مفيش process تقدر تمسك الـ CPU أكتر من quantum واحد في المرة. أما مع الـ FCFS أو الـ SJF، فالـ process ممكن تستنى bursts طويلة كاملة قبل ما تشتغل أول مرة.

> [!warning] الـ RR بيحط حد للتأخير؛ بس مش دايمًا بيصغّر المتوسط
> لمجموعة processes معينة، الـ RR مش دايمًا بيدّي أقل **average** response time. لو الـ bursts هي 24، و3، و3 وواصلين عند 0، الـ SJF بيشغّلهم أول مرة عند 6، و0، و3 (متوسط 3)، أما الـ RR بـ q = 4 فبيشغّلهم أول مرة عند 0، و4، و7 (متوسط 11/3 ≈ 3.67). اكتب إجابة الـ key، اللي هي RR، واعرف إن السبب هو الانتظار القصير المضمون لكل process، مش إنه أقل حاجة مع كل input.

### Q16: المشكلة الأساسية في الـ priority scheduling

> "فيه مشكلة كبيرة في الـ priority scheduling algorithms وهي _____.
> A) complexity B) starvation C) determining the length of the next CPU burst D) determining the length of the time quantum"

**(B) starvation.** الـ process اللي الـ priority بتاعتها واطية ممكن عمرها ما تشتغل لو الـ processes اللي الـ priority بتاعتها أعلى فضلت توصل. أما (C) فدي مشكلة الـ SJF، و(D) مشكلة الـ RR.

### Q17: الـ RR بيبقى إيه لو الـ quantum كبير جدًا

> "لو الـ time quantum بقى كبير جدًا، الـ RR scheduling بيتحول لـ __________؟
> A) SJF B) FCFS C) Shortest-remaining-time-first D) Multilevel queue"

**(B) FCFS.** لو الـ quantum أطول من كل الـ bursts، مفيش process بيتعملها preempt أبدًا؛ كل واحدة بتشغّل الـ burst بتاعها كله في أول دور ليها، بترتيب الـ queue، وده هو الـ FCFS بالظبط (شوف [[Lecture 4 - CPU Scheduling#Choosing the time quantum|اختيار الـ time quantum]]).

### Q18: الحل للـ indefinite blocking

> "أنهي حاجة من دول ممكن تبقى حل لمشكلة الـ indefinite blockage بتاعة الـ processes اللي الـ priority بتاعتها واطية؟
> A) Aging B) Starvation C) Multilevel queue D) All of the above"

**(A) Aging.** الـ indefinite blocking اسم تاني للـ starvation، فـ (B) هي المشكلة نفسها. والـ aging بيعلّي الـ priority بتاعة الـ process كل ما تستنى أكتر، لحد ما في الآخر تشتغل (شوف [[Lecture 4 - CPU Scheduling#Starvation and aging|الـ starvation والـ aging]]).

### Q19: أنهي processes في العادي ليها أعلى priority

> "أنهي processes من دول في العادي بيبقى ليها أعلى priority؟
> A) real-time processes B) system processes C) interactive processes D) batch processes"

**(A) real-time processes.** في الـ multilevel queue اللي في الكتاب، الأربع queues من أعلى priority لأوطى هما: الـ real-time، والـ system، والـ interactive، والـ batch (شوف [[Lecture 4 - CPU Scheduling#12. Multilevel queue|الـ multilevel queue]]). الـ real-time processes عندها deadlines، فلازم تشتغل الأول.

### Q20: اشرح الـ CPU–I/O burst cycle

> "اشرح فكرة الـ CPU–I/O burst cycle."

تنفيذ الـ process بيبدّل بين نوعين من الفترات: **CPU bursts**، لما بتنفّذ instructions، و**I/O bursts**، لما بتستنى عملية I/O تخلص. بتبدأ بـ CPU burst، وبعدين تستنى I/O، وبعدين تحسب تاني، وهكذا، لحد ما آخر CPU burst يخلص والـ process تنتهي. فالـ process ممكن تتوصف كـ cycle من التنفيذ على الـ CPU والانتظار للـ I/O. وده اللي بيخلي الـ multiprogramming يستاهل: وواحدة من الـ processes في I/O burst، الـ scheduler بيدّي الـ CPU لـ process تانية جاهزة لـ CPU burst.

### Q21: دور الـ dispatcher

> "الـ dispatcher دوره إيه في الـ CPU scheduling؟"

الـ dispatcher بيدّي التحكم في الـ CPU للـ process اللي الـ CPU scheduler (الـ short-term scheduler) اختارها. وعشان يعمل كده بيعمل **context switch** (بيحفظ الـ state بتاعة الـ process القديمة في الـ PCB بتاعها وبيحمّل الـ state بتاعة الجديدة)، و**بيحوّل لـ user mode**، و**بينط للمكان الصح** في الـ user program عشان يكمّله. وبيشتغل مع كل switch، فلازم يبقى سريع على قد ما يقدر. والوقت اللي بياخده عشان يوقّف process ويشغّل تانية هو الـ **dispatch latency**، والوقت ده overhead صافي.

### Q22: الـ response time في مقابل الـ turnaround time

> "اشرح الفرق بين الـ response time والـ turnaround time. الوقتين دول بيتستخدموا عشان نقيس الـ scheduling schemes كويسة قد إيه."

الـ **Turnaround time** هو الوقت كله من لحظة ما الـ process اتبعتت لحد ما تخلص: الوقت اللي قضته مستنية تدخل الـ memory، ومستنية في الـ ready queue، وبتتنفذ على الـ CPU، وبتعمل I/O. يعني بيقيس تنفيذ الـ process بياخد قد إيه. أما الـ **Response time** فهو الوقت من لحظة ما الـ request اتبعت لحد ما **أول response** يطلع، مش لحد ما الـ output يخلص كله. وفي تمارين الـ scheduling، هو الوقت من الـ arrival لحد ما الـ process تاخد الـ CPU أول مرة. والـ job الطويل ممكن يبقى الـ response time بتاعه قصير (بيبدأ بسرعة)، وبرضه الـ turnaround time بتاعه طويل.

### Q23: الـ starvation والـ aging

> "اشرح الـ starvation وإزاي الـ aging ممكن يتستخدم عشان يمنعه."

الـ **Starvation** بيحصل لما process تبقى جاهزة تشتغل بس تفضل مستنية الـ CPU للأبد. في الـ priority scheduling مثلًا، سيل مستمر من الـ processes اللي الـ priority بتاعتها أعلى ممكن يمنع process الـ priority بتاعتها واطية إنها تاخد الـ CPU أبدًا. والـ **Aging** بيعلّي الـ scheduling priority بتاعة الـ process شوية بشوية كل ما تستنى أكتر (ومع الـ convention بتاع الـ slides اللي فيه الرقم الأصغر هو الأعلى، ده بيحصل بإنك **تقلل** الـ priority number بتاعها، مثلًا بـ 1 كل 15 دقيقة)، فحتى الـ process اللي بدأت بأوطى priority بتوصل في الآخر لـ priority عالية كفاية إنها تشتغل.

### Q24: تأثير حجم الـ quantum على الـ RR

> "حجم الـ time quantum بيأثر إزاي على أداء الـ RR algorithm؟"

لو الـ quantum **كبير جدًا**، مفيش process بتخلّص الـ quantum بتاعها، والـ RR بيتصرف زي الـ **FCFS** بالظبط. ولو الـ quantum **صغير جدًا**، الـ RR بيقرب من الـ **processor sharing**: كل واحدة من الـ processes اللي عددهم n بتبان كأن ليها processor خاص بيها شغال بـ 1/n من سرعة الحقيقي. بس كل quantum بيخلص بـ context switch، فالـ quantum الصغير جدًا بيضيّع جزء كبير من وقت الـ CPU في التبديل. فالـ quantum لازم يبقى كبير مقارنة بوقت الـ context switch (من 10 لـ 100 ms في مقابل أقل من 10 µs في الـ slides)، وفي نفس الوقت صغير كفاية إنه يدّي response time كويس. (الشكل اللي في الـ slides بيعدّ كل مرة الـ quantum بيخلص فيها قبل ما الـ burst يخلص على إنها context switch: 0، و1، و9 للـ burst اللي طوله 10 وحدات مع q = 12، و6، و1. ولو فيه processes تانية ready، كل انتهاء بيبقى switch لـ process مختلفة.)

### Q25: الـ quantum صغير مقارنة بالـ context switch (true/false)

> "في الـ RR scheduling، الـ time quantum المفروض يبقى صغير بالنسبة لوقت الـ context switch."

**False.** الموضوع بالعكس: الـ quantum لازم يبقى **كبير** بالنسبة لوقت الـ context switch. لو الـ switch بياخد قد الـ quantum، نص وقت الـ CPU هيروح في التبديل بدل ما يشغّل processes.

### Q26: الـ RR بـ quantum طويل بيبقى FCFS (true/false)

> "الـ Round-robin (RR) scheduling بيتحول لـ first-come-first-served (FCFS) scheduling لو الـ time quantum طويل جدًا."

**True**، لنفس السبب اللي في Q17.

### Q27: أعقد algorithm (true/false)

> "أعقد scheduling algorithm هو الـ multilevel feedback-queue algorithm."

**True.** هو أعم algorithm، وعشان تعرّف واحد لازم تختار عدد الـ queues، والـ scheduling algorithm بتاع كل queue، والقواعد اللي بتنقل بيها الـ process لـ queue أعلى أو أوطى، والقاعدة اللي بتختار بيها أول queue للـ process الجديدة (شوف [[Lecture 4 - CPU Scheduling#13. Multilevel feedback queue|الـ multilevel feedback queue]]).

### Q28: الهدف الأساسي من الـ CPU scheduling

> "إيه الهدف الأساسي من الـ CPU scheduling؟
> a) To minimize memory usage b) To maximize CPU utilization and system performance c) To increase the number of processes in the system d) To prevent any process from using I/O"

**(b).** الـ scheduling بيقرر أنهي process من اللي ready تستخدم الـ CPU عشان الـ CPU يفضل مشغول (مايقعدش فاضي وprocess مستنية I/O) والمعايير تتحسن: throughput أعلى، وwaiting وturnaround وresponse times أقل. أما استخدام الـ memory وعدد الـ processes فمش حاجات الـ CPU scheduler بيتحكم فيها.

### Q29: إيه اللي بيحصل لما الـ quantum بتاع الـ RR يخلص

> "في الـ Round Robin scheduling، إيه اللي بيحصل لما الـ time quantum بتاع process يخلص؟
> a) It is terminated b) It is moved to the waiting queue c) It is preempted and placed at the end of the ready queue d) Its priority is increased"

**(c).** الـ process لسه تقدر تشتغل، فبتروح **ready**، مش waiting: الـ timer interrupt بيعملها preempt، وبتدخل عند الـ tail بتاع الـ ready queue تستنى الدور الجاي بتاعها (شوف [[Lecture 4 - CPU Scheduling#9. Round Robin (RR)|الـ Round Robin]]).

### Q30: الـ algorithm المناسب للـ time-sharing

> "أنهي scheduling algorithm مناسب بالذات للـ time-sharing systems؟
> a) FCFS b) SJF c) Round Robin d) Multilevel Queue"

**(c) Round Robin.** هو معمول عشان الـ time-sharing: كل process بتاخد دور قصير بالتناوب، فلو فيه n من الـ processes اللي runnable كل واحدة بتاخد الـ CPU تاني في خلال (n - 1)q وحدة وقت (لو تجاهلت الـ dispatch overhead).

### Q31: تمن الـ quantum الصغير جدًا

> "إيه العيب الكبير في الـ time quantum الصغير جدًا في الـ Round Robin؟
> a) Increased starvation b) High context switch overhead c) Poor CPU utilization d) Inability to handle long processes"

**(b).** لما يبقى فيه processes تانية ready، كل انتهاء للـ quantum بيخلص بـ context switch، فالـ quantum الأصغر معناه switches أكتر لنفس الشغل. والشكل اللي في الـ slides بيعدّ مرات انتهاء الـ quantum للـ burst اللي طوله 10 وحدات: 0 مع q = 12، و1 مع q = 6، و9 مع q = 1. والـ RR مايقدرش يعمل starvation لأي process، فـ (a) غلط.

### Q32: الـ multilevel queue بتوزع الـ processes إزاي

> "في الـ Multilevel Queue scheduling system، الـ processes في العادي بتتوزع على الـ queues إزاي؟
> a) Randomly b) Based on their CPU burst time c) Based on process type (e.g., interactive vs batch) d) Based on process size"

**(c).** كل process بتتحط بشكل دائم في queue واحدة على حسب نوعها، مثلًا الـ interactive processes في الـ foreground queue (بالـ RR) والـ batch processes في الـ background queue (بالـ FCFS). أما نقل الـ processes على حسب استخدامها للـ CPU فده اللي الـ multilevel **feedback** queue بتعمله.

### Q33: أنهي transition بيدّي الـ scheduler الـ preemptive اختيار

> "أنهي قرار scheduling بيبقى اختياري (يعني فيه اختيار) مع الـ preemptive scheduler؟
> a) Process switches from running to waiting b) Process switches from running to ready c) Process terminates d) Process switches from waiting to ready"

الـ key بتاع الـ sheet بيقول **(b)**، بس على حسب الـ slides **الاتنين (b) و(d)** صح. الـ slides بتذكر أربع نقط قرار وبتقول إن في الحالة 2 (running → ready) والحالة 3 (waiting → ready) "there is a choice"، أما في الحالة 1 (running → waiting) والحالة 4 (terminates) فلازم تتختار process جديدة (شوف [[Lecture 4 - CPU Scheduling#2. The CPU scheduler|الـ CPU scheduler]]). ولما process ترجع من waiting لـ ready، الـ scheduler ممكن يعمل preempt للـ process الشغالة أو يسيبها شغالة، فالقرار ده كمان اختياري.

> [!warning] اختيارين صح، وواحد بس في الـ key
> لو امتحان سأل السؤال ده بالظبط ومسموح بإجابة واحدة بس، فالـ (b) اللي في الـ key بتاع الـ sheet هي المتوقعة، عشان الـ timer interrupt هو المثال المعتاد للـ preemption في الكتاب. ولو تقدر، اكتب إن الاتنين (b) و(d) فيهم اختيار. وعمرك ما تختار (a) أو (c): دول الحالتين اللي الـ scheduler مالوش فيهم اختيار.

### Q34: الـ throughput بيقيس إيه

> "الـ throughput بيقيس إيه في الـ scheduling؟
> a) The average time a process spends in the system b) The number of processes completed per unit time c) The time a process waits before its first response d) The percentage of time the CPU is busy"

**(b).** الاختيارات التانية بتوصف معايير تانية: (a) هو الـ average turnaround time، و(c) هو الـ response time، و(d) هي الـ CPU utilization.

### Q35: الـ SRTF بياخد قراراته إمتى

> "في الـ Shortest-Remaining-Time-First (SRTF) algorithm، قرارات الـ scheduling بتتاخد لما:
> a) A process arrives in the ready queue b) A process finishes its CPU burst c) Both (a) and (b) d) Only when the time quantum expires"

**(c).** مع كل arrival، الـ SRTF بيقارن الـ burst بتاع الجديدة بالوقت الباقي للـ process الشغالة، وبيعمل preempt لو الجديدة أقصر. ولما الـ process الشغالة تخلص، الـ CPU بيبقى فاضي والـ SRTF بيختار الـ process الـ ready اللي الوقت الباقي ليها أقل. والـ SRTF مافيهوش time quantum، فـ (d) غلط. وفي مثال الـ slides، القرارات بتحصل عند الأوقات 0، و1، و2، و3 (الـ arrivals)، و5، و10، و17، و26 (الـ completions؛ وعند 26 آخر process بتخلص والـ CPU بيبقى idle) (شوف [[Lecture 4 - CPU Scheduling#8. Shortest-Remaining-Time-First (SRTF)|الـ SRTF]]).

### Q36: ميزة الـ multilevel feedback queue

> "إيه الميزة الأساسية للـ multilevel feedback queue scheduling على الـ multilevel queue البسيطة؟
> a) It uses fewer queues b) Processes can move between queues based on their behavior c) It is non-preemptive d) It does not require a time quantum"

**(b).** في الـ multilevel queue البسيطة، الـ process بتفضل في الـ queue بتاعتها طول عمرها. أما الـ feedback queue فبتنقل الـ process اللي بتستخدم وقت CPU كتير لـ queue أوطى، فالـ system بيتأقلم مع تصرف كل process الحقيقي. وفي مثال الـ slides، الـ P2 (الـ burst بتاعها 60) بتنزل من Q0 لـ Q1 لـ Q2، أما P1 (الـ burst بتاعها 7) فبتخلص في Q0.

### Q37: أنهي algorithm بيطلّع نفس نتيجة الـ FCFS لما الـ priorities والـ arrivals متساوية

> "لو كل الـ processes ليها نفس الـ priority وواصلة في نفس الوقت، أنهي algorithm هيدّي نفس نتيجة الـ FCFS؟
> a) SJF b) Round Robin (with any quantum) c) Priority Scheduling d) Multilevel Queue"

الـ key بتاع الـ sheet بيقول **(a) SJF**، بس الإجابة الصح هي **(c) Priority Scheduling**. لما كل الـ priorities تبقى متساوية، الـ priority scheduling مالوش حاجة يختار على أساسها، والـ processes اللي ليها نفس الـ priority بتتعمل schedule بترتيب **FCFS** (شوف [[Lecture 4 - CPU Scheduling#10. Priority scheduling|الـ priority scheduling]])، فالـ schedule بيبقى هو بتاع الـ FCFS بالظبط.

- **(a) SJF** بيرتّب على حسب طول الـ burst، والسؤال مابيقولش إنه متساوي. لو الـ bursts هي 24، و3، و3 بالترتيب ده، الـ FCFS بيشغّل P1 الأول والـ SJF بيشغّلها في الآخر.
- **(b) RR with any quantum** بيفشل مع الـ quantum الصغير: مع q = 4، الـ RR chart اللي في الـ slides (الـ P1، والـ P2، والـ P3، والـ P1، ...) مش هو بتاع الـ FCFS (الـ P1، والـ P2، والـ P3).
- **(d) Multilevel queue** بتعتمد على الـ queues متجهزة وبتتعمل schedule إزاي، والسؤال مابيدّيش أي queues.

> [!warning] الـ key بتاع الـ sheet غلط هنا
> الشرح اللي في الـ sheet نفسه بيعترف إن السؤال مش واضح، وإن الـ SJF بيطابق الـ FCFS بس لو الـ bursts بالصدفة بنفس ترتيب الـ arrivals. جاوب **(c)**، ولو فيه مساحة، ضيف السبب: الـ priorities المتساوية بترجع لترتيب الـ FCFS.

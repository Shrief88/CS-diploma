---
tags: [cs506, c, synchronization, problem-solving]
course: "CS506"
lecture: 5
date: 2026-12-16
source_hash: 96cdfaa0045b
---
# المحاضرة 5: حل المسائل

## الـ Practice sheet

الأسئلة من 1 لـ 23 جاية من Chapter 6 بتاع الـ test bank (أسئلة multiple choice، وessay، وtrue/false عن الـ race conditions، والـ critical-section problem، والـ Peterson's solution)، والأسئلة من 24 لـ 31 جاية من الـ lecture sheet. الـ concepts متشرحة في [[Lecture 5 - Synchronization Tools Part 1]].

### Q1: هل `count++` أو `count--` تبقى atomic؟

> افترض إن `count` اسم variable. أنهي operation من دول atomic؟
> - A) `count++`
> - B) `count--`
> - C) الاتنين اللي فوق
> - D) ولا واحدة من اللي فوق

**الإجابة: D، ولا واحدة من اللي فوق.** على integer عادي مشترك، الـ slides بتعتبر كل واحدة فيهم تلات خطوات على مستوى الـ machine: load لـ `count` في register، وبعدين تزوّد أو تنقص 1، وبعدين store للـ register تاني. والـ context switch ممكن ييجي بين أي خطوتين فيهم، وده بالظبط اللي بيعمل الـ lost update في الـ race بتاع الـ bounded buffer اللي في [[Lecture 5 - Synchronization Tools Part 1]].

### Q2: إيه الصح عن الـ race condition؟

> - A) بيحصل لما كذا process بيوصلوا لنفس الـ data ويغيّروا فيها concurrently
> - B) لما بيحصل، النتيجة بتعتمد على الترتيب اللي الـ access حصل بيه بالظبط
> - C) الاتنين اللي فوق
> - D) ولا واحدة من اللي فوق

**الإجابة: C، الاتنين.** الـ A والـ B هما نصّين التعريف: access متزامن لنفس الـ data، ونتيجة بتعتمد على ترتيب الـ accesses.

### Q3: الـ cooperating processes المفروض تعمل إيه؟

> أنهي حاجة المفروض تحصل بين الـ cooperating processes؟
> - A) process synchronization
> - B) coordination
> - C) الاتنين اللي فوق
> - D) ولا واحدة من اللي فوق

**الإجابة: C، الاتنين.** الـ cooperating processes بتشارك في data، فمحتاجة synchronization عشان الـ data تفضل consistent، وبشكل أعم لازم تنسّق الترتيب اللي بتشتغل بيه (مثلًا الـ consumer بيستنى لحد ما الـ producer يكون أنتج حاجة).

### Q4: الـ process بتغيّر الـ variables المشتركة فين؟

> في ________، الـ process ممكن تكون بتغيّر variables مشتركة، أو بتحدّث جدول، أو بتكتب في ملف، وهكذا.
> - A) entry section
> - B) critical section
> - C) exit section
> - D) remainder section

**الإجابة: B، الـ critical section.** اللستة دي هي نفس الوصف اللي الـ slides بتقوله على الـ critical section: الكود اللي بيلمس الـ shared data.

### Q5: الـ process بتطلب الإذن فين؟

> في ________، الـ process بتطلب إذن إنها توصل للـ variables المشتركة مع الباقيين وتغيّر فيها.
> - A) entry section
> - B) critical section
> - C) exit section
> - D) remainder section

**الإجابة: A، الـ entry section.** بيتنفذ قبل الـ critical section على طول، وبيقرر إذا كانت الـ process تقدر تدخل ولا لأ. أما الـ exit section فبيتنفذ بعد الـ critical section على طول.

### Q6: أنهي requirement بيسمح لـ process واحدة بس تبقى في الـ critical section بتاعها؟

> - A) mutual exclusion
> - B) progress
> - C) bounded waiting
> - D) ولا واحدة من اللي فوق

**الإجابة: A، الـ mutual exclusion.** لو Pi بتنفذ الـ critical section بتاعها، مفيش أي process تانية ينفع تكون بتنفذ الـ critical section بتاعها هي.

### Q7: أنهي requirement بيخلي الـ processes تقرر مين يدخل بعد كده؟

> أنهي requirement بيضمن إن البرامج تحدد مع بعض أنهي process هتدخل الـ critical section بتاعها بعد كده؟
> - A) mutual exclusion
> - B) progress
> - C) bounded waiting
> - D) ولا واحدة من اللي فوق

**الإجابة: B، الـ progress.** لما الـ critical section يبقى فاضي وفيه processes عايزة تدخل، الـ processes اللي مش في الـ remainder sections بتاعتها هي اللي بتختار مين يدخل بعد كده، والاختيار ده ماينفعش يتأجل لأجل غير مسمى.

### Q8: أنهي requirement بيحدد الـ process بتستنى قد إيه؟

> أنهي requirement بيحدد كمية الوقت اللي البرنامج هيستناها قبل ما يقدر يدخل الـ critical section بتاعه؟
> - A) mutual exclusion
> - B) progress
> - C) bounded waiting
> - D) ولا واحدة من اللي فوق

**الإجابة: C، الـ bounded waiting.** صياغة الـ test bank عن الوقت مش دقيقة. اللي الـ bounded waiting بيحدده فعلًا هو **عدد المرات اللي processes تانية تقدر تدخل فيها** الـ critical sections بتاعتها بعد ما process طلبت وقبل ما تدخل، مش الوقت اللي عدّى. والعدد ده لوحده مابيقولش أي حاجة عن إذا كانت الـ process هتدخل أصلًا ولا لأ (شوف Q9).

### Q9: أنهي استلزام بين الـ requirements صح؟

السؤال ده وQ10 بيفترضوا قراية الـ test bank للـ bounded waiting: كل طلب **بيتوافق عليه في الآخر** بعد عدد محدود من دخلات الباقيين.

> - A) الـ mutual exclusion بيستلزم الـ progress
> - B) الـ progress بيستلزم الـ bounded waiting
> - C) الـ bounded waiting بيستلزم الـ progress
> - D) ولا واحدة من اللي فوق

**الإجابة (حسب الـ key بتاع الـ test bank): C، الـ bounded waiting بيستلزم الـ progress.** ده صح تحت قراية الـ test bank للـ bounded waiting: كل طلب **بيتوافق عليه في الآخر** بعد عدد محدود من دخلات الباقيين. ساعتها الـ processes اللي عايزة الـ critical section الفاضي ماينفعش كلها تستنى للأبد، فالـ progress بيتحقق هو كمان.

- الـ A غلط: الـ Solution 1 بتاع الـ slides (الـ strict alternation) فيه mutual exclusion بس مفيهوش progress.
- الـ B غلط: الـ progress بيقول بس إن *حد* بيدخل، فنفس الـ process ممكن تكسب كل مرة وprocess تانية تعمل starve.

> [!warning] اقرا الـ bounded waiting على إنه "كل طلب بيتوافق عليه في الآخر"
> إجابة الـ key معتمدة على القراية دي. لو أخدت التعريف بالحرف، الـ bounded waiting بيحدد بس عدد المرات اللي *الباقيين* بيدخلوا فيها، والـ strict alternation (الـ Solution 1) بيحققه بحد 1 وهو فاشل في الـ progress. في امتحان مبني على الـ test bank ده، جاوب C.

### Q10: إيه العلاقة بين الـ bounded waiting والـ progress وإن مفيش deadlock؟

زي Q9، اقرا الـ bounded waiting على إنه "كل طلب بيتوافق عليه في الآخر بعد عدد محدود من دخلات الباقيين".

> - A) مفيش deadlock بيستلزم progress، والـ progress بيستلزم bounded waiting
> - B) الـ bounded waiting بيستلزم progress، والـ progress بيستلزم إن مفيش deadlock
> - C) الـ progress بيستلزم إن مفيش deadlock، ومفيش deadlock بيستلزم bounded waiting
> - D) الـ bounded waiting بيستلزم إن مفيش deadlock، ومفيش deadlock بيستلزم progress

**الإجابة: B.** بنفس قراية الـ bounded waiting اللي في Q9، الـ properties التلاتة بيعملوا سلسلة من الأقوى للأضعف: الـ bounded waiting بيستلزم الـ progress، والـ progress بيستلزم إن مفيش deadlock، عشان الـ progress بيمنع الـ entry deadlock اللي فيه المتنافسين بيعطّلوا بعض لدرجة إن ولا واحد فيهم يقدر يدخل أبدًا. الاتجاهات العكسية بتفشل: إن مفيش deadlock مابيمنعش process إنه يتعدّى عليها للأبد، فمابيديش bounded waiting (وده بيستبعد A وC وD، اللي كل واحدة فيهم بتستخدم property أضعف عشان تستلزم property أقوى). وإن مفيش deadlock مابيديش progress برضه: في الـ strict alternation (الـ Solution 1) مفيش حد واقف في circular wait، ومع ذلك process ممكن تستنى critical section فاضي للأبد، عشان الـ process التانية فاضلة في الـ remainder section بتاعها لأجل غير مسمى، من غير أي اعتماد متبادل.

### Q11: إيه اللي مش صح عن الـ Peterson's solution؟

> - A) الـ mutual exclusion متحقق
> - B) الـ progress requirement متحقق
> - C) الـ bounded-waiting requirement متحقق
> - D) الـ Peterson's solution بيشتغل للـ synchronization بين أكتر من اتنين processes

**الإجابة: D.** الـ Peterson's solution هو two-process solution: الـ `flag[2]` فيه entry واحد لكل process، و`turn = j` معناها "التانية". والـ A والـ B والـ C هما التلات properties اللي الـ slides بتثبتها له.

### Q12: أنهي variables مشتركة في الـ Peterson's solution؟

> - A) `int turn`
> - B) `boolean flag[2]`
> - C) الاتنين اللي فوق
> - D) ولا واحدة من اللي فوق

**الإجابة: C، الاتنين.** الـ `turn` بيسجّل دور مين لما الاتنين يبقوا عايزين يدخلوا، و`flag[i]` بيسجّل إذا كانت Pi جاهزة تدخل. الـ processes الاتنين بيقروا ويكتبوا في `turn`؛ وكل process بتكتب في الـ flag بتاعها بس، وبتقرا الـ flag بتاع التانية.

### Q13: الـ Pi تقدر تدخل الـ critical section بتاعها إمتى في الـ Peterson's solution؟

> - A) `flag[j] == false or turn == i`
> - B) `flag[j] == true or turn == i`
> - C) `flag[j] == false or turn == j`
> - D) `flag[j] == true and turn == j`

**الإجابة: A.** الـ Pi بتستنى في `while (flag[j] && turn == j);`، فبتعدّي الـ loop لما الـ condition ده يبقى false: يعني `!(flag[j] && turn == j)` هو نفسه `flag[j] == false || turn != j`، ومع اتنين processes، `turn != j` معناها `turn == i`. والـ D هو الـ condition بتاع **الانتظار**، مش الدخول.

### Q14: أنهي حل software-based؟

> - A) Peterson's solution
> - B) `test_and_set`
> - C) `compare_and_swap`
> - D) كل اللي فوق

**الإجابة: A، الـ Peterson's solution.** بيستخدم بس loads وstores عادية لـ shared variables. أما `test_and_set` و`compare_and_swap` فهما **hardware instructions** مخصوصة بتعمل read وwrite كخطوة واحدة ماتتقسمش؛ وهيتشرحوا في المحاضرة 6.

### Q15: اشرح يعني إيه race condition.

الـ race condition هو موقف فيه كذا process بيوصلوا لنفس الـ data ويغيّروا فيها concurrently، والنتيجة بتاعة التنفيذ بتعتمد على الترتيب اللي الـ accesses حصلت بيه بالظبط.

مثلًا، لو producer بيشغّل `counter++` وconsumer بيشغّل `counter--` و`counter = 5`، كل واحدة فيهم load، وتغيير، وstore. ولو الاتنين عملوا load لـ 5 قبل ما أي واحد يعمل store، آخر store هو اللي بيكسب، و`counter` بيخلص عند 6 أو 4 بدل 5.

### Q16: اشرح يعني إيه critical-section problem.

الـ **critical section** هو جزء من الكود الـ process بتوصل فيه للـ shared data (بتغيّر variables مشتركة، أو بتحدّث جدول، أو بتكتب في ملف)، فممكن يحصل فيه race condition. والـ **critical-section problem** هو إنك تصمم protocol الـ processes تمشي عليه عشان تعمل synchronize للنشاط بتاعها وتشارك الـ data بالتعاون: لما process تكون بتنفذ الـ critical section بتاعها، مفيش process تانية ينفع تكون بتنفذ الـ critical section بتاعها هي. كل process بتطلب إذن في **entry section**، وبتشغّل الـ critical section، وبتخرج من خلال **exit section**، وبعدين بتشغّل الـ **remainder section** بتاعها.

### Q17: إيه التلات شروط اللي الحل لازم يحققها؟

1. **الـ Mutual exclusion**: لو process بتنفذ الـ critical section بتاعها، مفيش أي process تانية ينفع تكون بتنفذ الـ critical section بتاعها.
2. **الـ Progress**: لو مفيش process في الـ critical section بتاعها وفيه processes عايزة تدخل، الـ processes اللي مش في الـ remainder sections بتاعتها بس هي اللي بتشارك في اختيار مين يدخل بعد كده، والاختيار ده ماينفعش يتأجل لأجل غير مسمى.
3. **الـ Bounded waiting**: بعد ما process تطلب تدخل، فيه حد أقصى لعدد المرات اللي processes تانية ممكن تدخل فيها الـ critical sections بتاعتها قبل ما الطلب بتاعها يتوافق عليه.

### Q18: اشرح طريقتين عامتين للتعامل مع الـ critical sections في الـ operating systems.

الـ operating systems بتستخدم يا إما **preemptive** kernel يا إما **nonpreemptive** kernel.

- الـ **preemptive kernel** بيسمح إن الـ process يتعملها preempt وهي شغالة في الـ kernel mode. ساعتها الـ kernel data ممكن تفضل في نص update، فالـ kernel لازم يحمي الـ shared data structures بتاعته. وفي المقابل، ممكن يبقى responsive أكتر (إنك تعمل preempt لـ operation طويلة في الـ kernel mode ممكن يقلل وقت انتظار الباقيين)، ومناسب أكتر للـ real-time programming.
- الـ **nonpreemptive kernel** مابيسمحش إن الـ process الشغالة في الـ kernel mode يتعملها preempt: بتفضل شغالة لحد ما تخرج من الـ kernel mode، أو تعمل block، أو تسيب الـ CPU بمزاجها. process واحدة بس بتبقى active جوه الـ kernel في المرة، فعلى CPU واحد هو تقريبًا مفيهوش race conditions على الـ kernel data structures.

شوف [[Lecture 5 - Synchronization Tools Part 1#Preemptive and nonpreemptive kernels (textbook addition)|الـ preemptive والـ nonpreemptive kernels]] في الـ note.

### Q19: صح ولا غلط: الـ race conditions ممكن تبوّظ الـ shared data.

> الـ race conditions ممكن تطلّع قيم بايظة للـ shared data.

**صح.** في مثال الـ bounded buffer، produce واحد وconsume واحد المفروض يسيبوا `counter` زي ما هو، بس الـ race ممكن يسيبه زيادة واحد أو ناقص واحد: القيمة المشتركة ماعادتش مطابقة لعدد الـ items اللي في الـ buffer.

### Q20: صح ولا غلط: الـ bounded waiting بيستلزم الـ progress، والـ progress بيستلزم الـ mutual exclusion.

**الـ key بتاع الـ test bank: صح. حسب التعريفات اللي في الـ slides: غلط.** النص الأول صح بس تحت قراية الـ test bank للـ bounded waiting (كل طلب بيتوافق عليه في الآخر؛ شوف Q9). أما النص التاني فمش صح خالص: الـ progress عن إن الـ critical section مايفضلش فاضي وفيه حد مستني، ومابيقولش أي حاجة عن اتنين processes يبقوا جوه مع بعض. والـ Solution 3 بتاع الـ slides (اعمل check على `flag[j]`، وبعدين حط `flag[i]`) مثال عكسي. الـ process هناك بتستنى بس طول ما الـ flag بتاع التانية مرفوع. والـ flag مابيترفعش غير لما صاحبته تكون عدّت الـ check بتاعها خلاص، فصاحبته تقدر تكمّل للـ critical section بتاعها من غير ما تستنى، وبعدين تنزّل الـ flag وهي خارجة. فالانتظار دايمًا مؤقت، والـ critical section الفاضي بيدخله حد في الآخر: يعني الـ progress متحقق. ومع ذلك الـ processes الاتنين ممكن يعدّوا الـ check قبل ما أي واحدة ترفع الـ flag بتاعها، فالـ mutual exclusion بيفشل.

> [!warning] الـ key والـ slides مختلفين هنا
> تحت قراية الـ test bank للـ bounded waiting (إن كل طلب بيتوافق عليه في الآخر)، السلسلة هي: الـ bounded waiting بيستلزم الـ progress، والـ progress بيستلزم إن مفيش deadlock (Q10). والـ mutual exclusion هو safety property منفصلة، ومفيش حاجة من الباقيين بتستلزمه. الـ quiz بتاع الموقع ده بيعتبر الجملة **غلط**، ماشي ورا المثال العكسي بتاع الـ slides؛ بس خلي بالك إن الـ key بتاع الـ test bank بيقول صح.

### Q21: صح ولا غلط: الـ preemptive kernel مناسب أكتر للـ real-time programming.

> الـ preemptive kernel مناسب أكتر للـ real-time programming من الـ non-preemptive kernel.

**صح.** الـ real-time process لازم تقدر تشتغل أول ما تحتاج. الـ preemptive kernel يقدر يقاطع process أولويتها أقل حتى وهي في الـ kernel mode عشان يشغّلها؛ أما الـ nonpreemptive kernel فلازم يستنى لحد ما الـ process الشغالة تخرج من الـ kernel، أو تعمل block، أو تسيب الـ CPU.

### Q22: صح ولا غلط: الـ preemptive kernel ممكن يبقى responsive أكتر.

> الـ preemptive kernel ممكن يبقى responsive أكتر من الـ non-preemptive kernel.

**صح.** في الـ preemptive kernel، الـ process اللي بتشغّل operation طويلة في الـ kernel mode ممكن يتعملها preempt، وده ممكن يقلل وقت انتظار الـ processes التانية. أما الـ nonpreemptive kernel فمابيبدّلش غير لما الـ process دي تخرج من الـ kernel، أو تعمل block، أو تعمل yield. وده الـ trade-off قصاد إنك لازم تحمي الـ kernel data من الـ races (Q18).

### Q23: صح ولا غلط: الـ Peterson's solution بيشتغل على الـ computer architectures الحديثة.

**غلط.** الـ Peterson's solution بيفترض إن الـ loads والـ stores بتاعة كل process بتحصل بترتيب البرنامج. الـ processors والـ compilers الحديثة ممكن يعيدوا ترتيب الـ memory accesses المستقلة، زي `flag[i] = true` و`turn = j`؛ ولو اتبدّلوا، الـ processes الاتنين ممكن يبقوا جوه الـ critical sections بتاعتهم في نفس الوقت (شوف [[Lecture 5 - Synchronization Tools Part 1#The effect on Peterson's solution|الـ trace بتاع إعادة الترتيب]]). والخلاصة بتاعة الـ slides إنه لازم يستخدم memory barriers عشان يشتغل هناك (المحاضرة 6). وفي C، النسخة اللي بالـ variables العادية مش آمنة مهما كان الـ hardware: النسخة اللي تشتغل محتاجة atomic accesses بـ ordering قوي كفاية.

### Q24: أنهي حاجة مش requirement لحل الـ critical section؟

> - A) Mutual Exclusion
> - B) Progress
> - C) Bounded Waiting
> - D) Starvation Freedom

**الإجابة: D، الـ starvation freedom.** التلات requirements الرسمية هما الـ mutual exclusion، والـ progress، والـ bounded waiting. والتحرر من الـ starvation نتيجة للـ bounded waiting (الـ process اللي بتستنى بس عدد محدود من دخلات الباقيين ماينفعش تعمل starve)، مش requirement منفصل في التعريف.

### Q25: إيه أكبر عيب في قفل الـ interrupts؟

الـ lecture sheet بيسأل عن "أكبر عيب" بشكل عام، بس كذا اختيار بيذكر نقط ضعف حقيقية، فخد السيناريو بتاع الـ slides: على CPU واحد، process قفلت الـ interrupts وبتشغّل critical section مابيعملش block ولا بيستنى أي حاجة، بس بياخد ساعة. إيه اللي بيحصل في الساعة دي؟

> - A) بيشتغل بس على الـ single-processor systems
> - B) ممكن يوصّل لـ deadlock
> - C) بيدي صلاحيات كتير أوي للـ user processes
> - D) مش efficient وممكن يعلّق الـ system لو process قعدت وقت طويل في الـ critical section بتاعها

**الإجابة (حسب الـ key بتاع الـ sheet): D.** والـ interrupts مقفولة، الـ timer مايقدرش يضرب، فالـ scheduling اللي معتمد على الـ timer بيتأجل: مفيش process تانية بتشتغل على الـ CPU ده طول الساعة. والـ device interrupts مقفولة هي كمان، فالتعامل معاها بيتأجل لحد ما الـ interrupts تشتغل تاني. وبالنسبة لأي حد تاني، الـ system شكله معلّق.

في السيناريو ده فيه CPU واحد، فالـ A مالهاش دخل، ومفيش حاجة في الـ critical section بتستنى، فالـ B مالهاش دخل برضه. بس الـ A والـ C لسه نقط ضعف حقيقية بشكل عام (الـ CPU التاني مابيتأثرش، وبرامج الـ user ماينفعش تتأمّن على الصلاحية دي)، ومفيد تعرفها عشان أسئلة تانية.

### Q26: إيه وظيفة `turn` في الـ Peterson's solution؟

> - A) يوضح أنهي process جوه الـ critical section بتاعها دلوقتي
> - B) يوضح أنهي process المفروض تدخل الـ critical section بعد كده لو الاتنين عايزين يدخلوا
> - C) يمنع أي process إنها تدخل الـ critical section بتاعها
> - D) يسمح للاتنين يدخلوا في نفس الوقت

**الإجابة: B.** الـ `turn` مالوش لازمة غير لما الـ flags الاتنين يبقوا `true`. كل process بتحط `turn` على التانية، فآخر واحدة تكتب فيه هي اللي بتستنى، والتانية بتدخل الأول. وهو مابيسجّلش مين جوه (A): لما process واحدة بس تبقى عايزة تدخل، `turn` ممكن يكون بيشاور على التانية والـ process برضه بتدخل، عشان `flag[j]` بـ `false`.

### Q27: إيه المشكلة الأساسية في الـ Peterson's solution على الـ architectures الحديثة؟

> - A) بيستخدم variables كتير أوي
> - B) محتاج busy waiting
> - C) الـ compilers والـ processors ممكن يعيدوا ترتيب الـ instructions، وده بيكسر صحة الـ algorithm
> - D) بيشتغل بس لاتنين processes

**الإجابة: C.** ده السبب اللي الـ slides بتقوله (شوف Q23). الـ B والـ D حقايق صح عن الـ Peterson's solution (هو بيلف في `while` loop، وهو two-process solution)، بس دول قيود في كل حتة، مش السبب إنه بيبوظ على الـ hardware الحديث.

### Q28: الـ race condition ممكن يحصل إمتى في الـ producer-consumer problem؟

> - A) الـ producer أسرع من الـ consumer
> - B) الـ processes الاتنين بيعملوا update للـ count variable المشترك من غير synchronization مظبوطة
> - C) الـ buffer مليان
> - D) الـ buffer فاضي

**الإجابة: B.** اختلاف السرعات، والـ buffer المليان أو الفاضي، كل ده بيخلي ناحية واحدة تستنى في الـ `while` loop بتاعتها وخلاص؛ ودول مش races في حد ذاتهم. الـ race اللي السؤال يقصده جاي من إن `counter++` و`counter--` بيتداخلوا على نفس الـ shared variable، ومفيش حاجة بتمنع خطوات الـ load والتغيير والـ store بتاعتهم إنها تتخلط. (في الكود بتاع الـ slides فيه خطر تاني: `counter` بيتغيّر قبل ما الـ slot يتكتب أو يتقري، فالحل الكامل لازم ينسّق الـ availability check لما ينجح، والـ access للـ slot، والـ update بتاع الـ count، ويسيب الناحية التانية حرة تشتغل لما الـ check يفشل؛ شوف الـ note.)

### Q29: إيه وظيفة الـ `flag` array في الـ Peterson's solution؟

> - A) توضح أنهي process ليها priority
> - B) توضح أنهي process عايزة تدخل الـ critical section بتاعها
> - C) تعدّ عدد المرات اللي كل process دخلت فيها الـ critical section بتاعها
> - D) تخزن data مؤقتة

**الإجابة: B.** الـ `flag[i] = true` معناها إن Pi جاهزة تدخل (بتحطه في الـ entry section وبتنزّله في الـ exit section). أما فك التعادل، اللي هو أقرب حاجة لـ "priority" اللي في A، فده شغل `turn`.

### Q30: أنهي variable في الـ bounded buffer معرّض للـ race conditions بالذات؟

> - A) الـ buffer array نفسها
> - B) الـ indices اللي اسمها `in` و`out`
> - C) الـ variable اللي اسمه `count`
> - D) الـ constant بتاع حجم الـ buffer

**الإجابة: C، `count`.** ده الـ variable الوحيد اللي الـ processes **الاتنين** بيغيّروا فيه: الـ producer بيعمله increment والـ consumer بيعمله decrement. أما `in` فالـ producer بس هو اللي بيغيّره، و`out` الـ consumer بس، و`BUFFER_SIZE` عمره ما بيتغيّر.

### Q31: ليه مثال إعادة الترتيب ممكن يطبع 0 بدل 100؟

```text
boolean flag = false;
int x = 0;

/* Thread 1 */                 /* Thread 2 */
while (!flag)                  x = 100;
    ;                          flag = true;
print x;
```

> - A) عشان الـ variable اللي اسمه `x` مش متعمله initialize
> - B) عشان الـ Thread 2 ممكن ينفذ `flag = true` قبل `x = 100` بسبب إعادة الترتيب
> - C) عشان الـ Thread 1 ممكن يتخطى الـ print statement
> - D) بسبب compiler error

**الإجابة: B.** الـ `x` والـ `flag` مستقلين، فالـ processor أو الـ compiler ممكن ينفذ الـ stores بتوع Thread 2 بالترتيب ده: `flag = true; x = 100;`. ولو Thread 1 شاف `flag == true` بين الـ stores الاتنين، بيخرج من الـ loop بتاعته ويطبع `x` وهو لسه 0. (الـ `x` متعمله initialize بـ 0، فالـ A غلط.)

---
tags: [cs506, c, synchronization, problem-solving]
course: "CS506"
lecture: 5
date: 2026-12-16
---
# Lecture 5: Problem solving

## Practice sheet

Questions 1 to 23 come from the test bank's Chapter 6 (multiple choice, essay and true/false questions on race conditions, the critical-section problem and Peterson's solution), and questions 24 to 31 from the lecture sheet. The concepts are explained in [[Lecture 5 - Synchronization Tools Part 1]].

### Q1: Is `count++` or `count--` atomic?

> Assume `count` is a variable name. Which of the following operations is atomic? A) `count++` B) `count--` C) both of the above D) none of the above

**Answer: D, none of the above.** On a plain shared integer, the slides model each one as three machine-level steps: load `count` into a register, add or subtract 1, store the register back. A context switch can fall between any two of them, which is exactly how the lost update in the bounded-buffer race in [[Lecture 5 - Synchronization Tools Part 1]] happens.

### Q2: What is true about a race condition?

> A) it occurs where several processes access and manipulate the same data concurrently B) when it occurs, the outcome depends on the particular order in which the access takes place C) both of the above D) none of the above

**Answer: C, both.** A and B are the two halves of the definition: concurrent access to the same data, and a result that depends on the order of the accesses.

### Q3: What should cooperating processes perform?

> Which actions should be performed among cooperating processes? A) process synchronization B) coordination C) both of the above D) none of the above

**Answer: C, both.** Cooperating processes share data, so they need synchronization to keep it consistent, and more generally they must coordinate the order in which they run (for example, the consumer waits until the producer has produced something).

### Q4: Where does a process change common variables?

> In ________, the process may be changing common variables, updating a table, writing a file, and so on. A) entry section B) critical section C) exit section D) remainder section

**Answer: B, the critical section.** That list is the slides' own description of a critical section: the code that touches shared data.

### Q5: Where does a process request permission?

> In ________, the process requests permission to access and modify variables shared with others. A) entry section B) critical section C) exit section D) remainder section

**Answer: A, the entry section.** It runs just before the critical section and decides whether the process may go in. The exit section runs right after the critical section.

### Q6: Which requirement allows only one process in its critical section?

> A) mutual exclusion B) progress C) bounded waiting D) none of the above

**Answer: A, mutual exclusion.** If Pi is executing in its critical section, no other process can be executing in its own.

### Q7: Which requirement makes processes decide who enters next?

> Which requirement ensures programs will cooperatively determine what process will next enter its critical section? A) mutual exclusion B) progress C) bounded waiting D) none of the above

**Answer: B, progress.** When the critical section is free and some processes want to enter, the processes that are not in their remainder sections choose which one goes next, and that choice can't be postponed indefinitely.

### Q8: Which requirement limits how long a process waits?

> Which requirement limits the amount of time a program will wait before it can enter its critical section? A) mutual exclusion B) progress C) bounded waiting D) none of the above

**Answer: C, bounded waiting.** The test bank's wording about time is loose. What bounded waiting actually limits is **how many times other processes can enter** their critical sections after a process has asked and before it gets in, not the elapsed time. On its own, that count says nothing about whether the process ever gets in (see Q9).

### Q9: Which implication between the requirements is true?

This question and Q10 assume the test bank's reading of bounded waiting: every request is **eventually granted** after a limited number of other entries.

> A) mutual exclusion implies progress B) progress implies bounded waiting C) bounded waiting implies progress D) none of the above

**Answer (test bank key): C, bounded waiting implies progress.** This holds under the test bank's reading of bounded waiting: every request is **eventually granted** after a limited number of other entries. Then processes that want the free critical section can't all wait forever, so progress holds too.

- A is false: the slides' Solution 1 (strict alternation) has mutual exclusion but not progress.
- B is false: progress only says *someone* gets in, so the same process could win every time while another starves.

> [!warning] Read bounded waiting as "every request is eventually granted"
> The key's answer relies on that reading. Taken word for word, bounded waiting only limits how many times *others* enter, and strict alternation (Solution 1) meets it with a bound of 1 while failing progress. In an exam built from this test bank, answer C.

### Q10: How do bounded waiting, progress and no deadlock relate?

As in Q9, read bounded waiting as "every request is eventually granted after a limited number of other entries".

> A) No deadlock implies progress, and progress implies bounded waiting B) Bounded waiting implies progress, and progress implies no deadlock C) Progress implies no deadlock, and no deadlock implies bounded waiting D) Bounded waiting implies no deadlock, and no deadlock implies progress

**Answer: B.** Under the same reading of bounded waiting as in Q9, the three properties form a chain from strongest to weakest: bounded waiting implies progress, and progress implies no deadlock, because progress rules out an entry deadlock in which the contenders block each other so that none of them can ever enter. The reverse directions fail: no deadlock doesn't stop a process from being passed over forever, so it doesn't give bounded waiting (that rules out A, C and D, which each use a weaker property to imply a stronger one). No deadlock doesn't give progress either: in strict alternation (Solution 1) nobody is stuck in a circular wait, yet a process can wait for a free critical section forever because its peer stays in its remainder section indefinitely, with no mutual dependency.

### Q11: What is NOT true of Peterson's solution?

> A) Mutual exclusion is preserved B) The progress requirement is satisfied C) The bounded-waiting requirement is met D) Peterson's solution works for synchronization among more than two processes

**Answer: D.** Peterson's solution is a two-process solution: `flag[2]` has one entry per process, and `turn = j` means "the other one". A, B and C are the three properties the slides prove for it.

### Q12: Which variables are shared in Peterson's solution?

> A) `int turn` B) `boolean flag[2]` C) both of the above D) none of the above

**Answer: C, both.** `turn` records whose turn it is when both want in, and `flag[i]` records whether Pi is ready to enter. Both processes read and write `turn`; each process writes only its own flag and reads the other's.

### Q13: When can Pi enter its critical section in Peterson's solution?

> A) `flag[j] == false or turn == i` B) `flag[j] == true or turn == i` C) `flag[j] == false or turn == j` D) `flag[j] == true and turn == j`

**Answer: A.** Pi waits in `while (flag[j] && turn == j);`, so it gets past the loop when that condition is false: `!(flag[j] && turn == j)` is `flag[j] == false || turn != j`, and with two processes, `turn != j` means `turn == i`. D is the condition for **waiting**, not entering.

### Q14: Which is a software-based solution?

> A) Peterson's solution B) `test_and_set` C) `compare_and_swap` D) all of the above

**Answer: A, Peterson's solution.** It uses only ordinary loads and stores of shared variables. `test_and_set` and `compare_and_swap` are special **hardware instructions** that do a read and a write as one indivisible step; they are covered in Lecture 6.

### Q15: Explain what a race condition is.

A race condition is a situation where several processes access and manipulate the same data concurrently, and the outcome of the execution depends on the particular order in which the accesses take place.

For example, if a producer runs `counter++` and a consumer runs `counter--` with `counter = 5`, each is a load, a change and a store. If both load 5 before either stores, the last store wins and `counter` ends at 6 or 4 instead of 5.

### Q16: Explain what the critical-section problem is.

A **critical section** is a segment of code in which a process accesses shared data (changes common variables, updates a table, writes a file), so a race condition could occur there. The **critical-section problem** is to design a protocol that processes follow to synchronize their activity and share data cooperatively: when one process is executing in its critical section, no other process may be executing in its own. Each process asks permission in an **entry section**, runs the critical section, leaves through an **exit section**, and then runs its **remainder section**.

### Q17: What three conditions must a solution satisfy?

1. **Mutual exclusion**: if a process is executing in its critical section, no other process can be executing in its critical section.
2. **Progress**: if no process is in its critical section and some want to enter, only the processes not in their remainder sections take part in choosing who enters next, and that choice can't be postponed indefinitely.
3. **Bounded waiting**: after a process has asked to enter, there is a bound on the number of times other processes may enter their critical sections before its request is granted.

### Q18: Explain two general approaches to handle critical sections in operating systems.

Operating systems use either a **preemptive** or a **nonpreemptive** kernel.

- A **preemptive kernel** allows a process to be preempted while it is running in kernel mode. Kernel data can then be left halfway through an update, so the kernel must protect its shared data structures. In return it may be more responsive (preempting a long kernel-mode operation can reduce how long others wait) and is more suitable for real-time programming.
- A **nonpreemptive kernel** does not allow a process running in kernel mode to be preempted: it runs until it exits kernel mode, blocks, or voluntarily gives up the CPU. Only one process is active in the kernel at a time, so on a single CPU it is essentially free from race conditions on kernel data structures.

See [[Lecture 5 - Synchronization Tools Part 1#Preemptive and nonpreemptive kernels (textbook addition)|preemptive and nonpreemptive kernels]] in the note.

### Q19: True or false: race conditions can corrupt shared data.

> Race conditions can result in corrupted values of shared data.

**True.** In the bounded-buffer example, one produce and one consume should leave `counter` unchanged, but a race can leave it one higher or one lower: the shared value no longer matches the number of items in the buffer.

### Q20: True or false: bounded waiting implies progress, and progress implies mutual exclusion.

**Test bank key: True. By the definitions in the slides: false.** The first half holds only under the test bank's reading of bounded waiting (every request is eventually granted; see Q9). The second half doesn't hold at all: progress is about the critical section never staying empty while someone waits, and says nothing about two processes being inside together. The slides' Solution 3 (check `flag[j]`, then set `flag[i]`) is a counterexample. A process there waits only while the other's flag is up. A flag is up only once its owner has already passed its own check, so the owner can continue into its critical section without waiting and then clear the flag on exit. The wait is therefore always temporary, and a free critical section is eventually entered: progress holds. Yet both processes can pass the check before either sets its flag, so mutual exclusion fails.

> [!warning] The key and the slides disagree here
> Under the test bank's eventual-grant reading of bounded waiting, the chain is: bounded waiting implies progress, and progress implies no deadlock (Q10). Mutual exclusion is a separate safety property that none of the others implies. This site's quiz marks the statement **False**, following the slides' counterexample; be aware that the test bank's key says True.

### Q21: True or false: a preemptive kernel suits real-time programming better.

> The preemptive kernel is more suitable for real-time programming than a non-preemptive kernel.

**True.** A real-time process must be able to run as soon as it needs to. A preemptive kernel can interrupt a lower-priority process even in kernel mode to run it; a nonpreemptive kernel has to wait until the running process leaves the kernel, blocks or gives up the CPU.

### Q22: True or false: a preemptive kernel may be more responsive.

> The preemptive kernel may be more responsive than a non-preemptive kernel.

**True.** In a preemptive kernel, a process running a long kernel-mode operation can be preempted, which can reduce how long other processes wait. A nonpreemptive kernel switches only when that process exits the kernel, blocks or yields. That is the trade-off for having to protect kernel data against races (Q18).

### Q23: True or false: Peterson's solution works on modern computer architectures.

**False.** Peterson's solution assumes each process's loads and stores happen in program order. Modern processors and compilers may reorder independent memory accesses, such as `flag[i] = true` and `turn = j`; if they are swapped, both processes can be in their critical sections at the same time (see the [[Lecture 5 - Synchronization Tools Part 1#The effect on Peterson's solution|reordering trace]]). The slides' conclusion is that it must use memory barriers to work there (Lecture 6). In C, the plain-variable version is unsafe whatever the hardware: a working version needs atomic accesses with strong enough ordering.

### Q24: Which is NOT a requirement for a critical-section solution?

> A) Mutual Exclusion B) Progress C) Bounded Waiting D) Starvation Freedom

**Answer: D, starvation freedom.** The three formal requirements are mutual exclusion, progress and bounded waiting. Freedom from starvation is a consequence of bounded waiting (a process that only waits for a limited number of other entries can't starve), not a separate requirement in the definition.

### Q25: What is the main drawback of disabling interrupts?

The lecture sheet asks for the "main drawback" in general, but several options name real weaknesses, so take the slides' scenario: on a single CPU, a process disables interrupts and runs a critical section that doesn't block or wait for anything, but takes an hour. What happens during that hour?

> A) It works only for single-processor systems B) It can lead to deadlock C) It gives too much power to user processes D) It is inefficient and can cause system hangs if a process spends a long time in its critical section

**Answer (sheet key): D.** While interrupts are off, the timer can't fire, so timer-driven scheduling is deferred: no other process runs on that CPU for the hour. Device interrupts are masked too, so their handling is deferred until interrupts are enabled again. To everyone else the system looks hung.

In this scenario there is one CPU, so A doesn't come into play, and nothing in the critical section waits, so B doesn't either. A and C remain real weaknesses in general (another CPU isn't affected, and user programs can't be trusted with the power), which is worth knowing for other questions.

### Q26: What is the purpose of `turn` in Peterson's solution?

> A) To indicate which process is currently in its critical section B) To indicate which process should enter the critical section next if both want to enter C) To prevent any process from entering its critical section D) To allow both processes to enter simultaneously

**Answer: B.** `turn` matters only when both flags are `true`. Each process sets `turn` to the other one, so the last one to write it waits and the other goes first. It doesn't record who is inside (A): when only one process wants in, `turn` may point at the other one and the process still enters, because `flag[j]` is `false`.

### Q27: What is the key problem with Peterson's solution on modern architectures?

> A) It uses too many variables B) It requires busy waiting C) Compilers and processors may reorder instructions, breaking the algorithm's correctness D) It only works for two processes

**Answer: C.** This is the reason the slides give (see Q23). B and D are true facts about Peterson's solution (it spins in a `while` loop, and it is a two-process solution), but they are limitations everywhere, not the reason it breaks on modern hardware.

### Q28: When can a race condition occur in the producer-consumer problem?

> A) The producer is faster than the consumer B) Both processes update the shared count variable without proper synchronization C) The buffer is full D) The buffer is empty

**Answer: B.** Speed differences and a full or empty buffer only make one side wait in its `while` loop; they aren't races by themselves. The race the question means comes from `counter++` and `counter--` overlapping on the same shared variable with nothing to stop their load-change-store steps from interleaving. (In the slides' code there is a second hazard: `counter` changes before the slot is written or read, so a full solution must coordinate the successful availability check, the slot access and the count update, while leaving the other side free to run when the check fails; see the note.)

### Q29: What is the purpose of the `flag` array in Peterson's solution?

> A) To indicate which process has priority B) To indicate which process wants to enter its critical section C) To count the number of times each process entered its critical section D) To store temporary data

**Answer: B.** `flag[i] = true` means Pi is ready to enter (it sets it in the entry section and clears it in the exit section). Breaking ties, the closest thing to "priority" in A, is the job of `turn`.

### Q30: Which variable in the bounded buffer is particularly prone to race conditions?

> A) The buffer array itself B) The `in` and `out` indices C) The `count` variable D) The buffer size constant

**Answer: C, `count`.** It is the one variable that **both** processes modify: the producer increments it and the consumer decrements it. `in` is changed only by the producer and `out` only by the consumer, and `BUFFER_SIZE` never changes.

### Q31: Why might the reordering example print 0 instead of 100?

```text
boolean flag = false;
int x = 0;

/* Thread 1 */                 /* Thread 2 */
while (!flag)                  x = 100;
    ;                          flag = true;
print x;
```

> A) Because the variable `x` is not initialized B) Because Thread 2 might execute `flag = true` before `x = 100` due to reordering C) Because Thread 1 might skip the print statement D) Because of a compiler error

**Answer: B.** `x` and `flag` are independent, so the processor or compiler may perform Thread 2's stores in the order `flag = true; x = 100;`. If Thread 1 sees `flag == true` between the two stores, it leaves its loop and prints `x` while it is still 0. (`x` is initialized to 0, so A is wrong.)

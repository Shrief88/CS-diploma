---
tags: [cs506, c, synchronization, race-condition, critical-section, peterson]
course: "CS506"
lecture: 5
date: 2026-12-16
source: "Lecture 5 Synchronization Tools Part 1.pdf"
---
# Lecture 5: Synchronization Tools Part 1

> [!summary] One-line version
> When processes share data and can be interrupted between any two instructions, the result can depend on who runs when: a **race condition**. The fix is to wrap the code that touches shared data in a **critical section** guarded by an entry and an exit section, and any correct guard must give **mutual exclusion, progress and bounded waiting**. **Peterson's solution** meets all three for two processes, but only if loads and stores happen in program order, which modern hardware doesn't promise.

Previous: [[Lecture 4 - CPU Scheduling]] · Next: [[Lecture 6 - Synchronization Tools Part 2]] · Problem solving: [[Lecture 5 - Problem Solving]]

> [!info] Where the material comes from
> The sections follow the slides (the first half of Chapter 6 of the textbook), with the practice sheet's questions 1 to 31 (the test bank's Chapter 6 plus the lecture sheet) worked on [[Lecture 5 - Problem Solving]]. Additions cover a runnable C race demo, failure traces for the attempted solutions, a proof sketch and trace for Peterson's solution, the test bank's rules relating the requirements, and preemptive versus nonpreemptive kernels; they are marked in place.

---

## 1. Background: why processes need synchronization

Processes (and the threads of [[Lecture 3 - Threads and Concurrency]]) run **concurrently**. The scheduler can take the CPU away from a process at almost any moment. In the process state diagram from [[Lecture 2 - Processes]], that is the **interrupt (preempted)** arrow from *running* back to *ready*, and it is the arrow this lecture is about.

```mermaid
flowchart LR
    N((new)) -->|admitted| R((ready))
    R -->|scheduler dispatch| Ru((running))
    Ru -->|"interrupt (preempted)"| R
    Ru -->|"blocking I/O or event wait"| W((waiting))
    W -->|"I/O or event completion"| R
    Ru -->|exit| T((terminated))
```

That interrupt can arrive between any two machine instructions, so a process may be stopped halfway through an update it meant as one step. If another process touches the same data before the first one resumes, the data can end up **inconsistent**: a value that no sequential order of the two processes would have produced.

Keeping shared data consistent therefore needs a mechanism that makes **cooperating processes** (processes that share data) execute in an orderly way. Building those mechanisms is what Chapter 6 is about, and this lecture covers the problem and the first software solutions.

---

## 2. The race on `counter` in the bounded buffer

The slides return to the circular bounded buffer from [[Lecture 2 - Processes#13. The circular buffer|Lecture 2]]: a producer adds items, a consumer removes them, and a shared `counter` holds the number of full slots (the slides also call it `count`; they are the same variable, starting at 0). Here is the slides' code:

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

The slides update `counter` before touching the buffer, which is unsafe on both sides. The producer's `counter++` announces a slot before `buffer[in]` is written, so the consumer can read an item that isn't there yet. The consumer's `counter--` frees a slot before `buffer[out]` is read, so the producer can overwrite an item that hasn't been consumed. As [[Lecture 2 - Processes#13. The circular buffer|Lecture 2]] explains, the textbook writes or reads the slot first and only then changes `counter`. That ordering issue is separate from the race below, which happens in either version.

The simulator on the slides shows the buffer as a ring of 5 slots in the state `out = 1`, `in = 4`, `count = 3`, holding 99, 55 and 12 (the same snapshot is traced in [[Lecture 2 - Processes#13. The circular buffer|Lecture 2]]):

| idx 0 | idx 1 | idx 2 | idx 3 | idx 4 |
|---|---|---|---|---|
| | 99 | 55 | 12 | |

Each loop is correct when it runs alone. The trouble is that `counter++` and `counter--` on a plain shared integer are **not atomic**: an **atomic** operation is one that runs as a single indivisible step, so no other process can see it half done or slip in between its parts. The slides model each update as three machine instructions, a load, an arithmetic step and a store (a real compiler may emit different instructions, but any version that loads, changes and stores separately has the same problem):

```text
counter++:                        counter--:
  register1 = counter               register2 = counter
  register1 = register1 + 1         register2 = register2 - 1
  counter = register1               counter = register2
```

The producer and consumer each have their own register (a context switch saves and restores it), but `counter` lives in shared memory. Look at the arithmetic on `counter` alone (assume the buffer has room, so neither side is stuck in its `while` loop). Start with `counter = 5` and let the scheduler interleave the six steps like this (the slides' example):

| Step | Who | Instruction | `register1` | `register2` | `counter` |
|---|---|---|---|---|---|
| S0 | producer | `register1 = counter` | 5 | | 5 |
| S1 | producer | `register1 = register1 + 1` | 6 | | 5 |
| S2 | consumer | `register2 = counter` | 6 | 5 | 5 |
| S3 | consumer | `register2 = register2 - 1` | 6 | 4 | 5 |
| S4 | producer | `counter = register1` | 6 | 4 | **6** |
| S5 | consumer | `counter = register2` | 6 | 4 | **4** |

One item produced and one consumed should leave `counter` at 5, but it ends at **4**: the consumer read the old value 5 before the producer stored 6, then overwrote it. This is a **race condition**: several processes access and manipulate the same data concurrently, and the outcome depends on the particular order in which the accesses take place.

> [!question]- Trace it: in the same six steps, what is the final `counter` if S5 runs before S4?
> The consumer stores 4 first, then the producer stores 6, so `counter` ends at **6**. Both wrong orders lose one update; only orders where one side finishes its three steps before the other starts give 5.

### The race in the simulator

The slides' simulator shows the same thing. First the producer runs alone and produces two items one after the other, so `count` goes 0, 1, 2 with no problem: a race needs **overlapping** updates. Then, with `count = 2`, the steps interleave (each side's register is shown as "reg"):

| Step | Who | Action | Producer reg | Consumer reg | `count` |
|---|---|---|---|---|---|
| 1 | consumer | load `count` | | 2 | 2 |
| 2 | producer | load `count` | 2 | 2 | 2 |
| 3 | producer | increment | 3 | 2 | 2 |
| 4 | producer | store | 3 | 2 | **3** |
| 5 | consumer | decrement its loaded value | 3 | 1 | 3 |
| 6 | consumer | store | 3 | 1 | **1** |

The slide stops after step 4 (`count = 3`) with the consumer's decrement highlighted as next; steps 5 and 6 finish the run. The answer should be 2, but the consumer's stale copy wins and `count` becomes **1**.

### Seeing it in real C (addition)

The same lost update happens with real threads. This program (ours, not the slides') runs a "producer" thread that increments a shared `counter` a million times and a "consumer" thread that decrements it a million times. Done one after the other, the result would be 0:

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

Compiled with `clang -std=c11 -pthread` (no optimization) and run four times on a multicore machine, it printed 463153, 647127, -417209 and -243799, a different wrong answer each run. Your numbers will differ, and a run can even happen to print 0.

> [!danger] Unsynchronized `counter++` is a bug, not just a slow path
> In C, two threads writing the same plain variable without synchronization is a **data race**, which is undefined behavior: the compiler may even rewrite the loop (for example into a single `counter += 1000000`), so the wrong values change with the optimization level. Never rely on `++` or `--` being atomic.

---

## 3. A race inside the kernel: `next_available_pid`

Races aren't limited to user programs. The kernel has shared data too. When processes P0 and P1 both call `fork()` ([[Lecture 2 - Processes]]), the kernel must give each child a new process identifier (pid) by reading the kernel variable `next_available_pid` and then advancing it. If the two requests interleave:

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

Both requests read 2615 before either one advances the variable, so **the same pid is assigned to two different processes**. Unless something stops P0 and P1 from accessing `next_available_pid` at the same time, this can happen. The kernel's own data structures (lists of open files, memory allocation tables, process lists) all need the same protection.

---

## 4. The critical-section problem

Consider a system of *n* processes {P0, P1, ..., Pn-1}. Each one has a segment of code called its **critical section**, where it changes common variables, updates a table, writes a file, and so on. The rule is simple: **when one process is executing in its critical section, no other process may be executing in its critical section**.

The **critical-section problem** is to design a protocol that the processes follow to enforce that rule. Each process asks permission to enter in an **entry section**, may follow the critical section with an **exit section**, and then runs the rest of its code, the **remainder section**. The general structure of a process Pi is:

```text
while (true) {
    entry section        /* ask permission */

        critical section /* touch the shared data */

    exit section         /* announce that you left */

        remainder section
}
```

The rest of the lecture is about what to put in the entry and exit sections. In the isolated `counter` trace of section 2, the critical sections are the `counter++` in the producer and the `counter--` in the consumer. For the full bounded buffer that isn't enough: a correct protocol must also coordinate the **successful** availability check (there is a free slot, or a full one), the slot access (`buffer[in]` or `buffer[out]`) and the `counter` update, or the producer and consumer can still meet on the same slot. When the check fails, the process must wait without holding anything that stops the other side from running, or a producer spinning on a full buffer would block the consumer that could empty it. For `fork()`, the critical section is reading and advancing `next_available_pid`.

> [!tip] Keep the critical section short
> Only the code that touches shared data belongs inside. Producing the next item, and processing an item once it has been taken out of the buffer, can stay outside, because the longer one process holds the critical section, the longer every other process waits.

---

## 5. Requirements for a solution

A protocol is a correct solution to the critical-section problem only if it satisfies all three of these requirements.

1. **Mutual exclusion.** If process Pi is executing in its critical section, then no other process can be executing in its critical section.
2. **Progress.** If no process is executing in its critical section and some processes wish to enter theirs, then the selection of the process that will enter next cannot be postponed indefinitely. Only processes that are not in their remainder sections take part in that decision, so a process that doesn't want to enter can't block the others.
3. **Bounded waiting.** There is a bound on the number of times other processes are allowed to enter their critical sections after a process has made a request to enter its own critical section and before that request is granted.

| Requirement | The failure it rules out |
|---|---|
| Mutual exclusion | two processes inside at once (the race comes back) |
| Progress | the critical section is free and someone wants in, but the choice is put off forever (for example, both contenders wait for each other in their entry sections: a **deadlock**), or a process in its remainder section holds up the others |
| Bounded waiting | one process is passed over again and again while others keep entering (**starvation**) |

The textbook assumes each process runs at nonzero speed but makes **no assumption about the relative speeds** of the processes, so a solution can't rely on one process "usually" being faster.

Mutual exclusion is a **safety** property (nothing bad happens: never two inside), while progress and bounded waiting are about getting in. The test bank ranks the "getting in" properties from strongest to weakest:

- **bounded waiting implies progress**: if every request is granted after a limited number of other entries, a free critical section can't stay empty forever while processes wait;
- **progress implies no deadlock**: progress rules out an entry deadlock, where the contenders block each other so that none of them can ever enter.

No deadlock alone is weaker than progress. In strict alternation (Solution 1 below) nobody is stuck in a mutual wait, yet a process can wait forever for a free critical section because its peer simply stays in its remainder section.

None of them implies mutual exclusion, and mutual exclusion implies none of them: section 7's Solution 1 has mutual exclusion without progress, and Solution 3 always lets a waiting process into a free critical section eventually, yet lets two in at once.

> [!warning] The test bank's reading of bounded waiting
> "Bounded waiting implies progress" holds only if bounded waiting is read as "every request is **eventually granted** after at most so many other entries", which is how the test bank reads it. Taken word for word, the definition only limits how many times *others* enter, and strict alternation (Solution 1) meets that limit while failing progress. For the test bank's questions, use its chain (bounded waiting, then progress, then no deadlock). One test bank statement goes further and claims that progress implies mutual exclusion; that is false (Solution 3 is a counterexample), so answer False there, knowing the key says True ([[Lecture 5 - Problem Solving]], Q20).

---

## 6. The interrupt-based solution

On a single CPU, a race needs a context switch in the middle of the critical section, and context switches are triggered by interrupts. So the simplest idea is:

- **Entry section:** disable interrupts.
- **Exit section:** enable interrupts.

With interrupts off, the timer can't fire and the running process can't be preempted, so its critical section runs without interleaving. The slides ask whether this solves the problem, and the answer is no in general:

- **What if the critical section runs for an hour?** On that CPU nothing else gets scheduled for the whole hour, and device interrupts are left pending, so their handling is delayed until interrupts are enabled again. A user program that forgets to re-enable interrupts would hang the whole system, so this power can't be handed to ordinary programs.
- **Can some processes starve?** Yes. Disabling interrupts says nothing about **who goes next**, so a process can be passed over again and again, failing bounded waiting.
- **What if there are two CPUs?** Disabling interrupts affects only the CPU that does it. A process on the other CPU can still enter its critical section at the same time, so mutual exclusion fails on a multiprocessor. Disabling interrupts on every CPU would need a message to each one, which is slow and delays every entry.

### Preemptive and nonpreemptive kernels (textbook addition)

The same idea explains the two general ways an operating system handles critical sections in its own code:

| | Preemptive kernel | Nonpreemptive kernel |
|---|---|---|
| Rule | a process can be preempted while it runs in kernel mode | a kernel-mode process runs until it exits kernel mode, blocks, or voluntarily gives up the CPU |
| Races on kernel data (one CPU) | possible: the kernel must protect its shared data | essentially free of races, since only one process is active in the kernel at a time |
| Responsiveness | may be more responsive: preempting a long kernel-mode operation can reduce how long others wait | a long kernel operation delays others until it exits the kernel, blocks or yields |
| Real-time work | more suitable | less suitable |

This links back to preemptive scheduling in [[Lecture 4 - CPU Scheduling]]: being able to preempt a process at any moment is exactly what creates races, and a nonpreemptive kernel avoids them by never switching inside the kernel. On a multiprocessor, two CPUs can still run kernel code at the same time, so even a nonpreemptive kernel needs locking there.

---

## 7. Software attempts for two processes

The slides then build a software solution step by step for two processes, P0 and P1. The code is written once for a process Pi, where j is the other process (j = 1 - i): P0 runs it with i = 0, j = 1 and P1 with i = 1, j = 0. Each attempt uses only ordinary shared variables, and each is tested against the requirements. The loops below use `do { ... } while (1);` and `while (cond);`, where the empty `;` body means "keep checking" (**busy waiting**). The slides write `bool` in code and `boolean` in prose; they mean the same thing.

All the traces in sections 7 and 8 assume what the textbook assumes: each single load or store is atomic, they take effect in the order each process wrote them, and every process keeps running (none is stopped forever), so a process in its critical or exit section finishes it once it is scheduled. A process may stay in its remainder section as long as it likes. Section 9 shows what happens when the order assumption fails. The failure traces in this section are ours; the slides state only the verdicts.

### Solution 1: take turns

```text
int turn = 0;          /* shared, set once before either process starts */

do {
    while (turn != i);     /* entry: wait for my turn */
        /* critical section */
    turn = j;              /* exit: give the turn away */
        /* remainder section */
} while (1);
```

The slides write the initialization as `int turn = i;`; it means `turn` starts at one of the two process numbers, set once, not by each process. Pj runs the same loop with i and j swapped. **Mutual exclusion holds**: `turn` has one value at a time, and only the process whose number it holds can pass the `while`.

**Progress fails.** The processes are forced into strict alternation: i, j, i, j, ... Suppose Pi leaves its critical section (setting `turn = j`) and wants to enter again, but Pj is busy in a long remainder section and doesn't want to enter. The critical section is free, yet Pi waits until Pj enters and leaves, which may never happen. A process in its remainder section is blocking another, which progress forbids.

| Step | Pi | Pj | `turn` |
|---|---|---|---|
| 1 | passes the `while`, in critical section | in remainder | i |
| 2 | exits: `turn = j` | in remainder | j |
| 3 | wants in again: spins on `turn != i` | stays in remainder | j |
| 4 | still spinning | never enters | j |

### Solution 2: raise a flag first

The next attempt replaces the turn with a flag per process: `flag[i] = true` means "Pi wants to enter". Both flags start `false`.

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

**Mutual exclusion holds**: each process raises its own flag before looking at the other's, and keeps it raised until it leaves. Whichever of the two checks second finds the other's flag already `true`, so it can't get in while the first one is inside.

**Progress fails.** If both raise their flags before either checks, both spin forever:

| Step | Pi | Pj | `flag[i]` | `flag[j]` |
|---|---|---|---|---|
| 1 | `flag[i] = true` | | true | false |
| 2 | (preempted) | `flag[j] = true` | true | true |
| 3 | spins on `flag[j]` | spins on `flag[i]` | true | true |

The critical section is empty and both want it, but neither can ever enter: a deadlock.

> [!question]- Why can't Solution 2 deadlock if only one process wants to enter?
> If Pj stays in its remainder section, `flag[j]` stays `false`, so Pi's `while (flag[j])` exits at once. Deadlock needs **both** flags `true` at the same time, which means both processes are in their entry sections together.

### Solution 3: check first, then raise the flag

Swapping the two entry lines seems to avoid that deadlock: look first, then claim.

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

Now **mutual exclusion fails**. The check and the claim are two separate steps, and a context switch can fall between the `while (flag[j]);` line and the `flag[i] = true;` line:

| Step | Pi | Pj | `flag[i]` | `flag[j]` |
|---|---|---|---|---|
| 1 | `while (flag[j])`: false, exits loop | | false | false |
| 2 | (preempted before setting its flag) | `while (flag[i])`: false, exits loop | false | false |
| 3 | | `flag[j] = true`, enters critical section | false | true |
| 4 | `flag[i] = true`, enters critical section | in critical section | true | true |

Both are inside: the race from section 2 is back. (It does satisfy progress: a process waits only while the other's flag is up, and a flag is up only after its owner has passed its own check, so the owner can continue into its critical section without waiting and then clear the flag on exit. The wait is always temporary. It just fails the most basic requirement.)

> [!tip] Test, then set, is the classic trap
> Solution 3 makes the same mistake as `counter++`: it reads shared state, decides, and then writes, with a gap in between. Any protocol whose correctness depends on nothing happening between a check and an update needs that pair to be indivisible, or needs a design (like Peterson's) that stays correct whatever happens in the gap.

---

## 8. Peterson's solution

Peterson's solution combines the two ideas: a flag says "I want in", and a shared `turn` breaks ties. It is a **two-process solution**, and it assumes that the machine's **load and store instructions are atomic** (a single read or write of a variable can't be interrupted halfway). The two processes share:

- `int turn;` indicates whose turn it is to enter the critical section.
- `bool flag[2];` indicates whether a process is ready to enter: `flag[i] = true` means Pi is ready.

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

Pj runs the same code with i and j swapped: `flag[j] = true; turn = i; while (flag[i] && turn == i);`.

The key move is **politeness**: each process sets `turn` to the **other** one. If both want in at the same time, both write `turn`, and the **last write wins**: the process that wrote last has given the turn away and waits, and the other one enters. That is also why `turn` needs no starting value: a process looks at `turn` only after writing it itself.

### Why it meets all three requirements (proof sketch added)

The slides state that Peterson's solution meets all three requirements and that Pi enters only if `flag[j] == false` or `turn == i`. Here is why, under the assumptions of section 7.

**Mutual exclusion.** Suppose both processes are in their critical sections. Each wrote its own flag and then `turn` before entering, so look at the **last** of those two `turn` writes; say Pi made it, setting `turn = j`. Pj had already written `flag[j] = true` before its own `turn` write, so when Pi checks its condition afterwards it sees `flag[j] == true` and `turn == j`. Neither changes until Pj has left its critical section: Pj won't write `turn` again before it has been through its critical section and exit section, Pi won't write it again while waiting, and `flag[j]` drops only in Pj's exit section. So Pi stays in its `while` until Pj is out, which contradicts the assumption that both are inside.

**Progress.** If Pj doesn't want to enter, `flag[j]` is `false` and Pi enters at once. If both want to enter, `turn` is either i or j, so exactly one of them passes its `while`. The decision is made only by the two processes in their entry sections, and it can't be postponed.

**Bounded waiting.** Suppose Pi has written both `flag[i] = true` and `turn = j` and is now spinning in its `while`. Once both contenders have finished their entry writes, `turn` stays fixed until one of them passes its `while`. Pj may get one visit to its critical section first. When it leaves (`flag[j] = false`), Pi's condition becomes false; if Pj wants to come back right away, its next attempt writes `turn = i` before it checks, and then Pj can't pass again before Pi has entered. If Pj instead stays in its remainder section, `flag[j]` stays `false` and Pi enters. Either way Pj enters **at most once** while Pi waits: the bound is 1.

### Tracing a contested entry (addition)

Both processes start in their remainder sections with both flags `false`, and both decide to enter at about the same time:

| Step | P0 | P1 | `flag[0]` | `flag[1]` | `turn` |
|---|---|---|---|---|---|
| 1 | `flag[0] = true` | | true | false | ? |
| 2 | | `flag[1] = true` | true | true | ? |
| 3 | `turn = 1` | | true | true | 1 |
| 4 | | `turn = 0` | true | true | 0 |
| 5 | checks `flag[1] && turn == 1`: false, **enters** | checks `flag[0] && turn == 0`: true, waits | true | true | 0 |
| 6 | exits: `flag[0] = false` | condition now false, **enters** | false | true | 0 |

P1 wrote `turn` last (step 4), so P1 waits and P0 goes first.

> [!question]- Trace it: P0 finishes its critical section at step 6 and immediately wants to enter again while P1 is still inside. What happens?
> P0 sets `flag[0] = true` and `turn = 1`, then checks `flag[1] && turn == 1`: both true, so P0 waits. When P1 exits (`flag[1] = false`), P0's condition becomes false and it enters. P0 can't overtake P1 by rushing back, because it hands the turn to P1 on every entry.

> [!note] Software solution, two processes only
> Peterson's solution needs no special hardware instruction: only ordinary loads and stores of `flag` and `turn`. That is why it is called a **software-based** solution. As written, it works for exactly **two** processes (`flag[2]`, and `turn` names "the other one").

---

## 9. Peterson's solution and modern architecture

Peterson's solution is useful for understanding the problem, but it is **not guaranteed to work on modern computer architectures**. To improve performance, processors and compilers may **reorder** reads and writes that have no dependencies between them. For a single thread this is harmless: the reordering never changes that thread's own result. For multiple threads, the reordering may produce inconsistent or unexpected results, because another thread can observe the writes in the new order.

### A small reordering example

Two threads share these variables:

```text
bool flag = false;
int x = 0;

/* Thread 1 */                 /* Thread 2 */
while (!flag)                  x = 100;
    ;                          flag = true;
print x;
```

The expected output is **100**: Thread 1 waits until `flag` is `true`, and Thread 2 sets `x` before `flag`. But `x` and `flag` are independent of each other, so the processor or compiler may run Thread 2's two stores in the opposite order:

```text
/* Thread 2, as it may actually execute */
flag = true;
x = 100;
```

If Thread 1 sees `flag == true` between those two stores, it prints **0**. (Thread 1's side can be reordered too: it may read `x` before it sees `flag` change.)

### The effect on Peterson's solution

Inside Peterson's entry section, `flag[i] = true` and `turn = j` write two different variables, so they can be reordered too. With the two writes swapped, the entry section effectively becomes:

```text
turn = j;                        /* moved earlier */
flag[i] = true;                  /* moved later   */
while (flag[j] && turn == j);
```

The slides show this swapped entry section for both processes and a timeline of how it goes wrong. Here is that timeline as a trace (P1's two writes are on one row, as in the slides):

| Step | P0 | P1 | `flag[0]` | `flag[1]` | `turn` |
|---|---|---|---|---|---|
| 1 | `turn = 1` | | false | false | 1 |
| 2 | | `turn = 0`, `flag[1] = true` | false | true | 0 |
| 3 | | checks `flag[0] && turn == 0`: `flag[0]` is false, **enters** | false | true | 0 |
| 4 | `flag[0] = true` | in critical section | true | true | 0 |
| 5 | checks `flag[1] && turn == 1`: `turn` is 0, **enters** | still in critical section | true | true | 0 |

**Both processes are in their critical sections at the same time.** The proof in section 8 assumed each process's writes happen in program order, and reordering breaks that assumption. (Only P0's swap matters here: P1 would get in at step 3 with its writes in either order.)

The slides' conclusion is that, to work on modern computer architectures, Peterson's solution must use a **memory barrier**: an instruction that limits how memory operations may be reordered around it. Which orderings a barrier enforces, and where to put them, is the subject of the next lecture.

> [!warning] Peterson's solution is for learning, not for real code
> Don't write Peterson's solution with plain variables in a real C program: the compiler and CPU are allowed to reorder those accesses, and in C, plain shared variables used this way are a data race. A C version would need atomic variables with strong enough ordering; real code uses the tools from Lectures 6 and 7 (atomic instructions, mutex locks, semaphores).

---

## Cheat sheet

- **Race condition**: several processes access and change the same data concurrently, and the result depends on the order of access. `counter++` on a plain shared integer is load, add, store in the slides' model, so it is **not atomic**; from `counter = 5`, one `++` and one `--` interleaved can give 4 or 6 instead of 5.
- Races also happen in the kernel: two `fork()` calls reading `next_available_pid` together can hand the **same pid** to two processes.
- **Critical section**: the code that touches shared data. Structure: **entry section**, critical section, **exit section**, **remainder section**.
- **Requirements**: **mutual exclusion** (at most one inside), **progress** (if the critical section is free and someone wants in, the choice isn't postponed forever, and processes in their remainder sections don't take part), **bounded waiting** (a limit on how many times others enter after a process asks and before it gets in).
- **Test bank chain**: bounded waiting implies progress (reading bounded waiting as "every request is eventually granted"), and progress implies no deadlock. Nothing implies mutual exclusion.
- **Disabling interrupts**: works only on one CPU, can't be given to user programs (a long or buggy critical section stops scheduling and delays device handling), and doesn't prevent starvation.
- **Preemptive kernel**: can preempt in kernel mode, so it needs protection for kernel data, but may be more responsive and is better for real-time. **Nonpreemptive kernel**: essentially free of races on kernel data on one CPU.
- **Solution 1** (`turn`, strict alternation): mutual exclusion yes, progress **no**.
- **Solution 2** (raise flag, then wait): mutual exclusion yes, progress **no** (both flags up means deadlock).
- **Solution 3** (wait, then raise flag): mutual exclusion **no** (both can pass the check before either sets its flag).
- **Peterson** (two processes, shared `int turn` and `bool flag[2]`): `flag[i] = true; turn = j; while (flag[j] && turn == j);` ... `flag[i] = false;`. Pi enters only if `flag[j] == false` or `turn == i`. Meets all three requirements, with a bound of 1. Software-based; assumes atomic loads and stores.
- **Modern hardware** may reorder independent loads and stores, so Peterson's solution can let both processes in; the slides' fix is a **memory barrier** (Lecture 6).

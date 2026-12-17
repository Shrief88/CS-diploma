---
tags: [cs506, c, synchronization, memory-barrier, test-and-set, compare-and-swap]
course: "CS506"
lecture: 6
date: 2026-12-17
source: "Lecture 6 Synchronization Tools Part 2.pdf"
---
# Lecture 6: Synchronization Tools Part 2

> [!summary] One-line version
> Modern processors and compilers may **reorder independent memory operations**, which breaks software solutions like Peterson's. A **memory barrier**, in the slides' model, forces earlier loads and stores to finish before later ones, and the hardware also offers **atomic instructions**, `test_and_set()` and `compare_and_swap()`, that read and change a word in one indivisible step. A spin loop on either one gives mutual exclusion; adding a `waiting[]` array and handing the lock to the next waiting process also gives **bounded waiting**.

Previous: [[Lecture 5 - Synchronization Tools Part 1]]

> [!info] Where the material comes from
> The sections follow the slides (Chapter 6's memory ordering and hardware instructions), and the practice sheet's questions 1 to 14 are in this lecture's quiz. Additions are C11 versions of the examples, barrier placement for Peterson's solution, a trace and proof sketch for the bounded-waiting lock, and atomic variables, which the slides list but don't cover; additions and slide fixes are marked in place.

---

## 1. Peterson's solution and modern architecture

This part of the slides repeats the end of [[Lecture 5 - Synchronization Tools Part 1]]. Peterson's solution is correct only if each process's loads and stores happen in the order the program lists them. Modern machines don't promise that: to improve performance, **processors and compilers may reorder operations that have no dependencies between them**.

For a single thread, this is harmless. The hardware reorders only operations that don't depend on each other, so the thread's own result is always the same. With several threads, another thread can **observe** the operations in the new order, and the result can be inconsistent or unexpected.

The slides' example has two threads sharing two variables:

```text
boolean flag = false;
int x = 0;

/* Thread 1 */                 /* Thread 2 */
while (!flag)                  x = 100;
    ;                          flag = true;
print x;
```

The expected output is **100**: Thread 1 waits until `flag` is `true`, and Thread 2 sets `x` before it sets `flag`. But `x` and `flag` are independent of each other, so Thread 2's two stores may be reordered:

```text
/* Thread 2, as it may actually execute */
flag = true;
x = 100;
```

If Thread 1 sees `flag == true` between those two stores, it leaves its loop and prints **0**. Thread 1's side can be reordered too: it may load `x` before it sees `flag` change.

The same thing breaks Peterson's solution. Its entry section writes two independent variables, `flag[i] = true` and `turn = j`. If the processor swaps those two writes, Pi's entry section effectively runs as:

```text
turn = j;                        /* swapped: turn is written first */
flag[i] = true;
while (flag[j] && turn == j);
```

With both processes running this reordered code, this timeline (from the slides; Lecture 5 traces it step by step) lets both in:

| Step | P0 | P1 | `flag[0]` | `flag[1]` | `turn` |
|---|---|---|---|---|---|
| 1 | `turn = 1` | | false | false | 1 |
| 2 | | `turn = 0`, `flag[1] = true` | false | true | 0 |
| 3 | | `flag[0]` is false: **enters** | false | true | 0 |
| 4 | `flag[0] = true` | in critical section | true | true | 0 |
| 5 | `turn` is 0, not 1: **enters** | in critical section | true | true | 0 |

**Both processes are in their critical sections at the same time.** The slides' answer is to use a **memory barrier**, which the next two sections build up to.

> [!note] Reading the slides' code for this timeline
> The slides print the reordered entry section for both processes: `turn = i; flag[j] = true; while (flag[i] && turn == i);` is Pj's code and `turn = j; flag[i] = true; while (flag[j] && turn == j);` is Pi's. In both, `turn` is written before `flag`, which is the reordering, not a different algorithm.

---

## 2. Memory models

How much reordering a program can see depends on the machine's **memory model**: the guarantees a computer architecture makes to application programs about when one processor's memory writes become visible to the others. The slides name two kinds.

- **Strongly ordered**: a memory modification by one processor is **immediately visible** to all other processors.
- **Weakly ordered**: a memory modification by one processor **may not be immediately visible** to the other processors.

```text
/* shared variable */
int x = 0;

/* Processor 1 */
x = 10;

/* Processor 2, a moment later */
y = x;    /* strongly ordered: sees 10
             weakly ordered:   might still see the old value 0 for a short time */
```

On a weakly ordered machine, writes can also become visible to other processors in a different order from the one the program wrote them in. That is exactly what went wrong with `x = 100; flag = true;` in section 1: Thread 1 could see the new `flag` while still seeing the old `x`.

Memory models vary between processor types, so a kernel developer can't assume that a write on one processor is visible to another at once. Weak models are common because they are faster: a processor can keep working instead of waiting for every write to reach all the others.

> [!tip] Think of each processor as sending postcards
> On a weakly ordered machine, each processor's writes travel to the other processors like postcards: they arrive a little later, and not always in the order they were sent. A strongly ordered machine is a phone call: everyone hears each change the moment it happens, in order.

---

## 3. Memory barriers

### What a barrier does

In the slides' model, a **memory barrier** (also called a **memory fence**) is an instruction that forces any change in memory to be **propagated** (made visible) to all other processors. It also **prevents reordering of memory operations across the barrier**:

```text
x = 10;
memory_barrier();   /* x = 10 is visible to other threads before anything below */
flag = true;
```

Without the barrier, the processor might perform the two stores as `flag = true; x = 10;`.

The slides' precise rule: when a memory barrier instruction is performed, the system ensures that **all loads and stores before it are completed before any load or store after it is performed**. So even if the processor reorders the instructions on each side, the stores before the barrier are completed in memory and visible to the other processors before any later load or store happens. Operations can still move around on the same side of the barrier, but never across it.

> [!note] The slides describe a full barrier
> This rule is the slides' model of a **full** barrier, and it is the one to use in this course. Real processors and C also offer weaker, one-directional barriers. And a barrier only controls the order of its own thread's operations: another thread gets the guarantee only if it orders its own reads too, which is why the example below puts a barrier in both threads.

### Fixing the flag example

Going back to section 1 (the slides call it "the example of slides 6.28 to 6.29", the textbook deck's numbering), one barrier in each thread guarantees that Thread 1 prints 100:

```text
/* Thread 1 */                 /* Thread 2 */
while (!flag)                  x = 100;
    ;                          memory_barrier();
memory_barrier();              flag = true;
print x;
```

- **Thread 2:** the assignment to `x` is completed before the assignment to `flag`. When `flag` becomes `true`, `x` is already 100.
- **Thread 1:** the value of `flag` is loaded before the value of `x`. The load of `x` can't move up above the loop, so it happens after Thread 1 has seen `flag == true`.

Each barrier closes one half of the problem: Thread 2's stores reordered, or Thread 1's loads reordered. Either reordering alone could still print 0, so both are needed.

### The same fix in C (addition)

C11 has a portable memory barrier, `atomic_thread_fence()` from `<stdatomic.h>`. With `memory_order_seq_cst` it is C's strongest fence and plays the role of the slides' `memory_barrier()`, although C describes it by what other threads are guaranteed to see, not by when stores complete. In C, a plain variable that one thread spins on while another writes it is a **data race**, which is undefined behavior: the C standard promises nothing about what the program does. So `flag` must be an atomic type (section 8 covers atomic variables; for now, an atomic variable is one that threads may read and write at the same time without a data race). `x` can stay a plain `int`, because the two fences order it.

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

Once Thread 1 sees `flag == true`, it prints `100`. The flag's load and store use `memory_order_relaxed`: they are atomic, but on their own they make no guarantee about `x`. That is deliberate, so that the two fences do the ordering, as in the slides. What connects the fences is the flag itself: Thread 1's relaxed load reads the `true` that Thread 2 stored, so Thread 2's fence (before the store) pairs with Thread 1's fence (after the load), and C guarantees that `x = 100` happens before Thread 1 reads `x`. (A stronger, acquire load of `flag` could do the reader's ordering without the separate fence.)

Without `_explicit` and a `memory_order`, C atomic operations are **sequentially consistent**: all threads see all those operations in one single order that matches each thread's program order, as if they took turns on one processor. That is the slides' ideal "no reordering" machine, for the atomic variables.

### Fixing Peterson's solution (textbook addition)

The slides say Peterson's solution needs a memory barrier but don't show where. The textbook puts one between the two writes of the entry section:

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

Now `turn = j` can't take effect before `flag[i] = true`, so the timeline in section 1 can't happen: P0's `turn = 1` (step 1) would come after `flag[0] = true`, and P1 would find `flag[0]` already true at step 3 and wait.

> [!warning] One barrier fixes the slides' timeline, not every reordering
> Real processors can also let a load overtake an earlier store. If P0's two writes are still on their way when it loads `flag[1]`, and P1's are too when it loads `flag[0]`, both see `false` and both enter. A barrier just before the `while`, plus barriers that keep the critical section's own loads and stores between the entry and the exit, close those gaps too. In C, making `flag` and `turn` atomics with the default (sequentially consistent) ordering puts all of these barriers in for you. Real programs use the locks in sections 5 to 7 and the mutex locks and semaphores of the next lecture instead.

---

## 4. Hardware support for synchronization

Software solutions like Peterson's are subtle and depend on the memory model. Many systems instead provide **hardware support** for implementing critical-section code.

The simplest hardware tool, from Lecture 5, is to **disable interrupts** on a uniprocessor: with no interrupts, the currently running code executes **without preemption**, so nothing can interleave with it. On a multiprocessor it is **too inefficient**: disabling interrupts on one CPU doesn't stop the others, and disabling them on all CPUs needs a message to every processor, which delays each entry to a critical section. Operating systems that rely on it don't scale.

The slides announce "three forms of hardware support" but list only two; the textbook's three are:

1. **Memory barriers** (section 3).
2. **Hardware instructions**: `test_and_set()` and `compare_and_swap()` (sections 5 to 7).
3. **Atomic variables**, usually implemented with those instructions (section 8).

All three need hardware support: a barrier is a processor instruction, the hardware instructions read and write one memory word as a single indivisible step, and atomic variables are usually implemented with those instructions (how is up to the system).

---

## 5. The `test_and_set` instruction

Lecture 5's Solution 3 failed because a process **tested** a shared flag and then **set** it in two separate steps, and the other process could slip in between. The fix is a hardware instruction that does both in one step.

**Hardware instructions** let you either *test and modify* the content of a word, or *swap* the contents of two words, **atomically** (uninterruptedly). The slides cover two: **test-and-set** and **compare-and-swap**.

### Definition

```text
boolean test_and_set(boolean *target) {
    boolean rv = *target;
    *target = true;
    return rv;
}
```

(The slides end the `return` line with a colon, `return rv:`; it is a semicolon.) The code describes what the instruction does; the hardware executes it as one instruction. Its properties:

- It is executed **atomically**: if two CPUs execute `test_and_set()` at the same time, the hardware runs them one after the other, in some order.
- It **returns the original value** of `*target` (the word `target` points to).
- It **sets the new value** of the passed parameter to **true**.

So `test_and_set(&lock)` answers "was it already taken?" and takes it in the same step. Calling it on `false` returns `false` and leaves `true`; calling it on `true` returns `true` and leaves `true`.

### Mutual exclusion with `test_and_set`

A shared boolean `lock`, initialized to **false** (free), guards the critical section. Every process runs the same code:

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

The entry section keeps calling `test_and_set()` until it returns `false`, which means "the lock was free, and now it's mine". The exit section sets `lock` back to `false`.

Like all the slides' pseudocode, this assumes more than the atomic `test_and_set()`: the plain `lock = false` is also treated as one atomic store, and memory accesses happen in program order (no reordering). So everything the critical section wrote is visible before `lock` becomes false, and the next holder sees it. On a real machine the lock must provide that ordering itself, with barriers in the entry and exit; the C version below gets it from C's atomic operations.

> [!question]- Trace it: P0 and P1 both call `test_and_set(&lock)` at the same moment, with `lock = false`. What happens, and what happens when P0 leaves?
> The hardware runs the two calls one after the other. Say P0's goes first: it returns `false` (P0 enters) and sets `lock = true`. P1's call then returns `true`, so P1 keeps spinning; each later call also returns `true`. When P0 runs `lock = false`, P1's next call returns `false` and sets `lock = true`, so P1 enters. At no point are both inside.

### Does it solve the critical-section problem?

The slides ask this question; here is the answer, checked against the three requirements from Lecture 5:

- **Mutual exclusion: yes.** Only a call that finds `lock == false` returns `false`, and that same call sets `lock = true`. Until the holder sets `lock = false`, every other call returns `true`.
- **Progress: yes.** If the lock is free and processes are trying to enter, the next `test_and_set()` by any of them succeeds. Processes in their remainder sections don't touch `lock`.
- **Bounded waiting: no.** When the holder releases the lock, whichever spinning process calls `test_and_set()` first wins, with no order among them. An unlucky process can lose that race every time, so there is no bound on how often others enter before it. Section 7 fixes this.

The waiting processes also **busy wait**: they keep the CPU busy running the loop while doing no useful work. A lock that waits this way is called a **spinlock**.

### `test_and_set` in C (addition)

C11 provides `test_and_set()` directly: `atomic_flag_test_and_set()` atomically sets an `atomic_flag` and returns its old value, and `atomic_flag_clear()` resets it to false. This program protects a shared counter with the slides' loop:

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

It always prints `200000`. Without the lock, both threads would run `counter++` on a plain `long` at the same time. In C that is a data race, so the program's behavior is undefined. One possible result is Lecture 5's lost update: both threads read `counter` as 5, both add 1, and both store 6, so one increment disappears and the total can end below 200000. With the lock, the C atomic operations (sequentially consistent by default) also act as the barriers the critical section needs: nothing inside it can move above the `test_and_set` or below the `clear`.

---

## 6. The `compare_and_swap` instruction

`test_and_set()` always writes `true`, so it can only flip a lock from free to taken. Often you need something more general: "change this word, but only if it still holds the value I expect". That conditional update is enough for a lock, and it also lets threads update a shared counter safely without any lock (section 8).

### Definition

`compare_and_swap()` (often shortened to **CAS**) takes three operands and changes the word only if it holds the value you expect:

```text
int compare_and_swap(int *value, int expected, int new_value) {
    int temp = *value;
    if (*value == expected)
        *value = new_value;
    return temp;
}
```

Its properties:

- It is executed **atomically**.
- It **returns the original value** of `*value` (the word `value` points to).
- It sets `*value` to `new_value` **only if** `*value == expected` is true. That is, the swap takes place only under this condition.

| Call | `*value` before | Returns | `*value` after |
|---|---|---|---|
| `compare_and_swap(&lock, 0, 1)` | 0 | 0 | 1 (swapped) |
| `compare_and_swap(&lock, 0, 1)` | 1 | 1 | 1 (unchanged) |

The return value tells the caller whether its swap happened: it did exactly when the returned value equals `expected`.

### Mutual exclusion with `compare_and_swap`

A shared integer `lock`, initialized to **0** (free; 1 means held):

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

"If `lock` is 0, make it 1" happens in one step. The first process to call it while `lock == 0` gets 0 back and enters; every other call gets 1 back and leaves `lock` unchanged, so those processes spin. The exit sets `lock = 0`, which is assumed, as in section 5, to be an atomic store that happens after everything in the critical section.

The slides again ask whether this solves the critical-section problem, and the answer is the same as for `test_and_set()`: **mutual exclusion and progress, yes; bounded waiting, no**, because a released lock goes to whichever spinning process calls first. It is also a spinlock.

> [!tip] `test_and_set` is a special case of `compare_and_swap`
> With `lock` as 0 or 1, `test_and_set(&lock)` behaves like `compare_and_swap(&lock, 0, 1)`: both return the old value and leave the lock held. CAS is more general because `expected` and `new_value` can be any values, which section 8 uses to update a counter.

### `compare_and_swap` in C (addition)

C11's `atomic_compare_exchange_strong(obj, &expected, desired)` returns a `bool` (did the swap happen?) and, on failure, writes the value it found into `expected`. Wrapping it gives the slides' version, which returns the original value either way:

```c
#include <stdatomic.h>

int compare_and_swap(atomic_int *value, int expected, int new_value) {
    atomic_compare_exchange_strong(value, &expected, new_value);
    return expected;   /* the original value of *value, whether or not the swap happened */
}
```

On success, `expected` already equaled the original value; on failure, the call overwrote it with the original value. With `atomic_int lock = 0;`, the slides' entry loop `while (compare_and_swap(&lock, 0, 1) != 0);` and exit `atomic_store(&lock, 0);` work as written.

---

## 7. Bounded waiting with `compare_and_swap`

Both spinlocks fail bounded waiting because a released lock goes to whoever grabs it first. The fix: when a process leaves, it **hands the lock directly to the next waiting process**, in a fixed cyclic order. The slides' algorithm, for n processes P0 to Pn-1, uses these shared variables:

```text
int lock = 0;              /* 0: critical section is empty */
boolean waiting[n];        /* all false; waiting[i] = true means Pi wants to enter */
```

Each process Pi also has a local `key` and `j`. As in sections 5 and 6, every read and write of `lock` and `waiting[]` is assumed to be atomic and sequentially consistent (all processes see them in one order that matches each process's program order), and the critical section's own data is assumed to be visible to the next process when the lock passes on. A real implementation must provide both, for example with C atomics at their default ordering.

The code for Pi:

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

### Entry section

Pi announces itself with `waiting[i] = true`, then loops while it is still waiting **and** hasn't won the lock. It leaves the loop in one of two ways:

- `key` becomes **0**: its `compare_and_swap()` found the lock free and took it (`lock` is now 1).
- `waiting[i]` becomes **false**: a process leaving the critical section handed the lock to Pi.

Either way, Pi then sets `waiting[i] = false` itself. In the second case it is already false, but in the first case (`key == 0`) it is still true. Without this line the lock can get stuck. For example: Pi takes the lock with its `compare_and_swap()`, leaves `waiting[i]` true, finishes, and goes to its remainder section. Pk then takes the lock. On exit, Pk's scan sees Pi's stale `waiting[i] == true`, mistakes it for a request, clears it and leaves `lock` at 1. Pi isn't trying to enter, so nobody takes the hand-off, and every process that tries to enter later, Pi included, spins forever.

### Exit section

The leaving process scans the other processes in cyclic order, starting just after itself: i+1, i+2, ..., wrapping around through n-1 and 0 to i-1. For example, with n = 5 and P2 leaving:

```mermaid
flowchart LR
    P2["P2 leaves (i = 2)"] -->|"j = 3"| P3
    P3 -->|"j = 4"| P4
    P4 -->|"j = 0"| P0
    P0 -->|"j = 1"| P1
    P1 -->|"back to j = i: no waiter found"| P2
```

- If it finds a waiting Pj, it sets `waiting[j] = false`. That ends Pj's entry loop, so **Pj enters**. The leaving process does **not** set `lock = 0`: the lock stays 1 and passes straight to Pj, so no other spinning process can grab it in between.
- If the scan gets back to i, the scan found no waiter, and it sets `lock = 0`. The first trying process whose `compare_and_swap()` then sees 0 gets in. (A process can announce itself just after the scan passed its slot. It isn't stranded: it can win the free lock with its own `compare_and_swap()`, and if another process wins first, that process's exit scan will find it.)

### Why it meets all three requirements (proof sketch added)

Call the leaving process Pk, to keep it apart from a waiting Pi.

- **Mutual exclusion.** Pi enters only if `key == 0` or `waiting[i] == false`. `key` is 0 only for the one `compare_and_swap()` that found `lock == 0`, and `lock` returns to 0 only when a leaving Pk's scan finds no waiter. Apart from Pi's own `waiting[i] = false` after its loop, only a leaving process sets `waiting[i]` to false, so if Pi sees it false inside its loop (after announcing), a leaver handed it the critical section. Each leaving Pk lets in at most one successor: either one `waiting[j] = false` or one `lock = 0`, never both. So the critical section passes from one process to at most one next process.
- **Progress.** A leaving Pk either hands the critical section to a waiter its scan found, or sets `lock = 0`. In the second case, the first trying process whose `compare_and_swap()` sees 0 enters (this includes a late arrival the scan missed). So if processes are trying to enter, one of them gets in, and processes in their remainder sections play no part in choosing it.
- **Bounded waiting.** Once Pi has set `waiting[i] = true`, at most **n - 1** entries by other processes happen before Pi enters (assuming every process in the critical section eventually leaves, and waiting processes keep running). An exit scan already in progress when Pi announces may have read `waiting[i]` as false just before Pi set it, so it can hand off past Pi or free the lock. So the first process to enter after Pi announces can be any other process. Every later scan starts after Pi announced and sees `waiting[i]` true, so the leaving Pk scans k+1, k+2, ... and stops at Pi or at a waiting process **before** Pi in that order; it never skips Pi, and it never frees the lock. Each next process is therefore closer to Pi around the circle than the one before, so the other processes that enter are all different. There are only n - 1 of them.

### A trace with five processes (addition)

The slides write the code out for P2 and P3 with n = 5. Start with `lock = 0` and no one waiting:

| Step | Event | `lock` | `waiting[2]` | `waiting[3]` |
|---|---|---|---|---|
| 1 | P2: `waiting[2] = true`, CAS returns 0, `key = 0`: leaves loop, `waiting[2] = false`, **enters** | 1 | false | false |
| 2 | P3: `waiting[3] = true`, CAS returns 1, `key = 1`: keeps spinning | 1 | false | true |
| 3 | P2 leaves: `j = 3`, `waiting[3]` is true, so the scan stops; `j != 2`, so `waiting[3] = false` | 1 | false | false |
| 4 | P3: `waiting[3]` is false, loop ends, **enters** (lock still 1) | 1 | false | false |
| 5 | P3 leaves: scans j = 4, 0, 1, 2 (none waiting), reaches `j = 3 = i`, so `lock = 0` | 0 | false | false |

At step 3 the lock never becomes 0, so a third process arriving then couldn't sneak in ahead of P3.

> [!question]- Trace it: n = 5, P3 is in its critical section, and P0, P1 and P4 are waiting. In what order do the waiting processes enter?
> P3's scan starts at 4: `waiting[4]` is true, so **P4** goes next. P4's scan starts at 0: **P0** goes next. P0's scan starts at 1: **P1** goes next. P1's scan then goes 2, 3, 4, 0 (none waiting, assuming no new arrivals) and reaches 1, so P1 sets `lock = 0`. Order: P4, P0, P1.

---

## 8. Atomic variables (textbook addition)

The slides list atomic variables as the third form of hardware support without covering them. An **atomic variable** provides atomic operations on a basic data type such as an integer or a boolean. They let you make a single update, like incrementing a counter, atomic without writing a lock yourself: exactly the `counter++` race from Lecture 5.

One common way to implement them is with `compare_and_swap()`. The textbook's `increment()` reads the value and retries until no other thread changed it in between:

```text
void increment(atomic_int *v) {
    int temp;
    do {
        temp = *v;
    } while (temp != compare_and_swap(v, temp, temp + 1));
}
```

The CAS writes `temp + 1` only if `*v` still equals the `temp` this thread read. If another thread got in first, the CAS returns a different value, nothing is written, and the loop reads again.

> [!question]- Trace it: `v` is 5, and threads A and B both run `increment(&v)`. A reads `temp = 5`, then B runs its whole `increment()`, then A continues. What is `v` at the end?
> B reads 5, its CAS finds 5, writes 6 and returns 5, so B is done. A's CAS expects 5 but finds 6: it returns 6, writes nothing, and A loops. A reads `temp = 6`, its CAS writes 7 and returns 6. `v` ends at **7**, and neither increment is lost.

In C11, `<stdatomic.h>` provides these types. On an `atomic_int`, `counter++` is a single atomic read-modify-write, so two threads that each add 1 a hundred thousand times always end at 200000. C promises only that the operation is atomic, not how: depending on the processor, the compiler may use one atomic add instruction, a CAS retry loop like the one above, or, for types the hardware can't update atomically, a hidden lock.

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

Atomic variables make **one** update atomic, not a sequence of steps. In the bounded buffer from Lecture 5, an atomic `count` can't be corrupted, but if two consumers are both waiting for `count > 0` and the producer adds one item, both can leave their loops and try to consume the same single item. Protecting a multi-step critical section still needs something that covers all the steps together, such as a lock.

---

## Cheat sheet

- **Reordering**: processors and compilers may reorder independent loads and stores. Harmless for one thread; with several threads it can break algorithms like Peterson's (`x = 100; flag = true;` may let the other thread print 0, and both Peterson processes can enter).
- **Memory model**: what a machine guarantees about when writes become visible. **Strongly ordered**: a write is immediately visible to all processors. **Weakly ordered**: it may not be.
- **Memory barrier** (fence), in the slides' full-barrier model: all loads and stores before it complete before any load or store after it; nothing is reordered across it. Both threads need one: the writer orders its stores, the reader its loads. Fix for the flag example: a barrier between `x = 100` and `flag = true` in the writer, and between the `while (!flag)` loop and `print x` in the reader. C11 counterpart: `atomic_thread_fence(memory_order_seq_cst)`.
- **Disabling interrupts**: works on a uniprocessor (no preemption), too inefficient on multiprocessors.
- **Three forms of hardware support** (textbook): memory barriers, hardware instructions, atomic variables. All need hardware.
- **`test_and_set(&target)`**: atomically returns the old value and sets `*target = true`. Lock starts **false**; entry `while (test_and_set(&lock));`, exit `lock = false;`.
- **`compare_and_swap(&value, expected, new_value)`**: atomically returns the old value and sets `*value = new_value` only if `*value == expected`. Lock starts **0**; entry `while (compare_and_swap(&lock, 0, 1) != 0);`, exit `lock = 0;`.
- Both simple spinlocks give **mutual exclusion and progress but not bounded waiting**, and both busy wait.
- **Bounded waiting with CAS**: `waiting[n]` plus `key`; enter when `key == 0` or `waiting[i] == false`. On exit, scan i+1, ..., i-1 for the first waiting Pj and set `waiting[j] = false` (lock stays 1); if the scan finds no waiter, `lock = 0`. Once Pi is waiting, at most n - 1 other processes enter before it.
- **Atomic variables**: atomic single operations (such as increment) on integers and booleans, often implemented with a CAS retry loop. They don't protect multi-step critical sections.
- **Assumptions**: the slides' locks assume atomic, in-order (sequentially consistent) accesses to `lock` and `waiting[]`; real code gets this from C atomics.

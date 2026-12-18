---
tags: [cs506, c, cpu-scheduling, scheduling-algorithms, round-robin, priority-scheduling, multilevel-queue]
course: "CS506"
lecture: 4
date: 2026-12-16
source: "Lecture 4 CPU Scheduling.pdf"
---
# Lecture 4: CPU Scheduling

> [!summary] One-line version
> The **CPU scheduler** picks which ready process gets the CPU next, and the **dispatcher** hands the CPU over to it. Algorithms such as FCFS, SJF, SRTF, Round Robin, priority and multilevel queues make that choice differently, and you compare them by drawing a **Gantt chart** and computing **waiting, turnaround and response times**.

Previous: [[Lecture 3 - Threads and Concurrency]] · Next: [[Lecture 5 - Synchronization Tools Part 1]] · Problem solving: [[Lecture 4 - Problem Solving]]

> [!info] Where the material comes from
> The sections follow the slides (Chapter 5 of the textbook), with the practice sheet's questions 1 to 37 worked on [[Lecture 4 - Problem Solving]]. Additions cover cooperative scheduling, the convoy effect, I/O-bound and CPU-bound processes, a C waiting-time calculator, and the answers to the slides' unsolved exercises; they are marked in place, along with slide corrections.

---

## 1. The CPU–I/O burst cycle

Why does an operating system need a scheduler at all? With one process in memory, the CPU sits idle every time that process waits for the disk or the network. **Multiprogramming** keeps several processes in memory so that when one waits, another can use the CPU. That is how you get **maximum CPU utilization**.

This works because processes don't compute nonstop. A process alternates between two kinds of stretches:

- a **CPU burst**: a run of instructions on the CPU (load, add, store, ...),
- an **I/O burst**: a wait for an I/O operation (read from a file, write to a file, ...).

This alternation is the **CPU–I/O burst cycle**. A process starts with a CPU burst, then waits for I/O, then computes again, and so on, until a final CPU burst ends with a request to terminate.

```text
load, store, add, read from file   ->  CPU burst
wait for I/O                       ->  I/O burst
store, increment, write to file    ->  CPU burst
wait for I/O                       ->  I/O burst
...
```

Each CPU burst is the unit the scheduler deals with. The **burst time** in every example below is the length of the process's next CPU burst. The slides say the **distribution of CPU burst lengths** is the main concern when choosing or designing a scheduler: measured over many programs, most CPU bursts are short and only a few are long.

**I/O-bound and CPU-bound processes** (textbook addition). An **I/O-bound** process, such as a text editor, spends most of its time waiting for I/O, so it has **many short CPU bursts**. A **CPU-bound** process, such as a video encoder, computes for long stretches, so it has **a few long CPU bursts**. A good scheduler gives the short bursts the CPU quickly, so the I/O-bound processes can start their next I/O and keep the devices busy too.

---

## 2. The CPU scheduler

The **CPU scheduler** (the short-term scheduler from [[Lecture 2 - Processes#7. Schedulers|Lecture 2]]) **selects one of the processes in the ready queue and allocates a CPU core to it**. The ready queue isn't necessarily a FIFO queue: depending on the algorithm it can be a FIFO queue, a priority queue, a tree, or an unordered linked list (textbook addition). Whatever the structure, its entries are the processes' PCBs.

When does the scheduler have to decide? Look at the [[Lecture 2 - Processes#3. Process state|process state diagram]]. Scheduling decisions can happen at four transitions:

```mermaid
flowchart LR
    N((new)) -->|admitted| R((ready))
    R -->|scheduler dispatch| Ru((running))
    Ru -->|"2: interrupt"| R
    Ru -->|"1: I/O or event wait"| W((waiting))
    W -->|"3: I/O or event completion"| R
    Ru -->|"4: exit"| T((terminated))
```

| Case | Transition | Example | Does the scheduler have a choice? |
|---|---|---|---|
| 1 | running → waiting | the process asks for I/O | **No**: the CPU is free, so a new process must be picked if one exists in the ready queue |
| 2 | running → ready | a timer interrupt | **Yes**: the OS may switch to another process or let this one continue |
| 3 | waiting → ready | the process's I/O completes | **Yes**: the OS may preempt the running process in favor of this one |
| 4 | running → terminated | the process exits | **No**: the CPU is free, so a new process must be picked if one exists in the ready queue |

In cases 1 and 4 the running process gives up the CPU by itself, so the scheduler has no choice about *whether* to schedule: it must select a new process, if one exists in the ready queue. In cases 2 and 3 the running process could keep going, so the scheduler has a real choice.

### The decision simulator

The slides show each case in a simulator. Each process has a priority (`pr`), and in this simulator a **larger number means a higher priority**:

| Case | Before | After |
|---|---|---|
| running → waiting | P1 (pr=10) runs; ready: P2 (9), P3 (7), P4 (7), P5 (1) | P1 moves to the waiting queue; P2 (pr=9), the highest ready priority, is loaded |
| running → terminated | P4 (pr=7) runs; ready: P1 (4), P2 (4), P3 (1), P5 (3) | P4 terminates; P1 (pr=4) is loaded |
| running → ready | P1 (pr=10) runs; ready: P2 (9), P3 (1), P4 (9), P5 (3) | This case offers two buttons because P1 could keep running. The **preemptive step** moves P1 back to ready and schedules the highest priority, which is P1 itself again (10 beats 9), so P1 is re-selected; the **nonpreemptive step** does nothing, and P1 keeps running |
| waiting → ready | P3 (pr=5) runs; ready: P1 (4), P2 (4); waiting: P4 (7), P5 (7) | Preemptive step: P4 (pr=7) returns to ready, outranks P3, and takes the CPU; P3 goes back to ready next to P1 and P2, and P5 stays in the waiting queue |

> [!note] Two priority conventions
> The simulator treats a larger number as a higher priority. The priority scheduling slides in section 10 use the opposite convention: the **smallest integer is the highest priority**. Always check which one a question uses.

> [!question]- When P1 moves to waiting, why does the scheduler have no choice, while in the running → ready case it does?
> When P1 waits for I/O it can't use the CPU, so the CPU would sit idle unless another ready process (here P2) is loaded. In the running → ready case P1 could still run, so the scheduler can either preempt it or leave it running.

---

## 3. Preemptive and nonpreemptive scheduling

- If scheduling happens **only in cases 1 and 4**, the scheme is **nonpreemptive**. Once a process has the CPU, it **keeps it until it releases it**, either by terminating or by switching to the waiting state. The textbook also calls this **cooperative** scheduling (textbook addition): the processes cooperate by giving the CPU back.
- Otherwise (the scheduler also acts in cases 2 and 3), it is **preemptive**: the OS can take the CPU away from a running process.

**Virtually all modern operating systems**, including Windows, macOS, Linux and UNIX, use **preemptive** scheduling. A nonpreemptive system lets one long or buggy process hold the CPU for as long as it likes.

### Preemption and race conditions

Preemption has a cost: it can cause **race conditions** when processes share data. Suppose two processes share data. While one is updating it, it is preempted, and the second process runs and reads the data, which is now in an **inconsistent state** (half updated). [[Lecture 2 - Processes#14. Race condition|Lecture 2]] showed this with a shared counter. Chapter 6 (the synchronization lectures) explores how to prevent it.

> [!warning] Preemptive is about who can stop the running process
> A nonpreemptive scheduler still schedules when a process blocks or exits. The difference is that only a **preemptive** scheduler can take the CPU from a process that is still able to run (a timer expiring, or a higher-priority process becoming ready).

---

## 4. The dispatcher

The scheduler only *chooses*. The **dispatcher** is the module that **gives control of the CPU to the process the scheduler selected**. This involves:

1. **switching context**: saving the old process's state into its PCB and loading the new one's from its PCB (the [[Lecture 2 - Processes#9. Context switch|context switch]]),
2. **switching to user mode** (textbook addition; the slides leave this step out), because the dispatcher runs in kernel mode and the process runs in user mode,
3. **jumping to the proper location in the user program** to restart it, that is, loading its saved program counter.

The **dispatch latency** is the time it takes the dispatcher to **stop one process and start another**:

```mermaid
flowchart TB
    A["P0 executing"] --> B["save state into PCB0"]
    B --> C["restore state from PCB1"]
    C --> D["P1 executing"]
```

Dispatch latency runs from the moment P0 stops until P1 starts running. The slide's figure shows the work in between as saving P0's state and restoring P1's, which is what the test bank's Q5 asks about; the switch to user mode and the jump into P1's code are part of the same hand-over. While P0 or P1 executes, the system does useful work. The dispatcher runs at every switch, so it must be as fast as possible.

### Scheduler versus dispatcher

The slides' simulator splits one switch into the two jobs. P1 to P5 are listed in the ready queue, and the CPU context panel still holds P5, the process that ran last:

| Step | Button | What happens | Dispatcher latency shown |
|---|---|---|---|
| 1 | Scheduler: Select Process | "CPU Scheduler selects P1 to enter CPU"; the CPU context still shows Process ID P5 | 0 ms |
| 2 | Dispatcher: Context Switch | "Saving old context and loading new one..." | 320 ms (in progress) |
| 3 | (switch finished) | "Dispatcher loaded context of P1"; P1 is on the CPU, and the context shows P1 | 800 ms (completed) |

The simulator's latency is slowed down so you can watch it. On a real system, a context switch takes a few microseconds.

| | CPU scheduler | Dispatcher |
|---|---|---|
| Job | decides **which** ready process runs next | **gives** that process the CPU |
| Work | runs the scheduling algorithm (FCFS, SJF, RR, ...) | context switch, switch to user mode, jump to the program |
| Cost measured as | (not timed separately) | dispatch latency |

---

## 5. Scheduling criteria

To compare algorithms you need measures. The slides list five:

| Criterion | Meaning | Goal |
|---|---|---|
| **CPU utilization** | keep the CPU as busy as possible | maximize |
| **Throughput** | number of processes that **complete** their execution per time unit | maximize |
| **Turnaround time** | time to execute a particular process, from arrival to completion | minimize |
| **Waiting time** | total time a process spends **waiting in the ready queue** | minimize |
| **Response time** | time from when a request was submitted until the **first response** is produced | minimize |

For the exercises in this lecture, each process has an **arrival time** and a **burst time**, and you compute the times per process from the Gantt chart:

```text
turnaround time = completion time - arrival time
waiting time    = turnaround time - burst time
response time   = time it first gets the CPU - arrival time
```

The waiting time formula works because a process that has arrived and not yet finished is either running or waiting in the ready queue (these examples have one CPU burst per process, so there is no I/O wait). Subtracting the time it ran leaves the time it waited, even if it waited in several pieces. In these single-burst exercises, the moment a process first gets the CPU stands in for its "first response".

Which criterion matters most depends on who is asking:

- **One particular process** cares most about its **turnaround time**: how long until its job is done.
- An **interactive system** (a user at a keyboard) cares most about **response time**: how soon the user sees something happen. The textbook adds that for interactive systems it is often more important to minimize the **variance** in response time than the average: a system that always answers in about the same time feels better than one that is usually fast but sometimes freezes.
- A **batch system** cares about **throughput** and CPU utilization.

---

## 6. First-Come, First-Served (FCFS)

The simplest algorithm: the process that **requests the CPU first gets it first**. The ready queue is a FIFO queue; a new process joins the tail, and the scheduler takes the head. FCFS is **nonpreemptive**: once a process has the CPU, it keeps it until it finishes its burst or blocks.

**How to read a Gantt chart.** Each box is a stretch of time during which one process has the CPU, and the numbers underneath are the times at which one box ends and the next begins. A process's completion time is the right edge of its last box, and its first run is the left edge of its first box.

**Example 1.** Three processes arrive at time 0 in the order P1, P2, P3:

| Process | Burst time |
|---|---|
| P1 | 24 |
| P2 | 3 |
| P3 | 3 |

```text
|           P1           | P2 | P3 |
0                        24   27   30
```

| Process | Waiting time |
|---|---|
| P1 | 0 |
| P2 | 24 |
| P3 | 27 |
| **Average** | (0 + 24 + 27) / 3 = **17** |

With every process arriving at 0 and running without preemption, each waiting time is just its start time. The formula agrees: P2 has turnaround 27 - 0 = 27, so waiting = 27 - 3 = 24.

**Example 2.** The same processes, arriving in the order P2, P3, P1:

```text
| P2 | P3 |           P1           |
0    3    6                        30
```

Waiting times: P1 = 6, P2 = 0, P3 = 3. Average = (6 + 0 + 3) / 3 = **3**, much better than 17.

The only difference is the order. In example 1, two short processes sit behind one long one. This is the **convoy effect** (textbook addition): short processes wait behind one long process, like cars stuck behind a slow truck. With a CPU-bound process holding the CPU, all the I/O-bound processes pile up in the ready queue while the I/O devices sit idle.

> [!tip] Short jobs first lowers the average
> Every process that runs adds its burst time to the waiting time of everyone behind it. Putting the 24 first makes two processes wait for it; putting it last makes nobody wait for it. That observation is the whole idea behind SJF in the next section.

### A waiting-time calculator in C (our addition)

For a nonpreemptive order such as FCFS, the arithmetic is mechanical. This program walks through example 1's processes (P1, P2, P3 with bursts 24, 3, 3) in order and applies the formulas from section 5:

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

It prints the same numbers as example 1's table. The `start` line also handles a process that arrives after the CPU has gone idle: it starts at its arrival time, not at `clock`.

---

## 7. Shortest-Job-First (SJF)

SJF associates with each process the **length of its next CPU burst** and gives the CPU to the process with the **shortest** one. Ties are broken FCFS. The slides sometimes call it **SJN** (shortest job next); it is the same algorithm.

**Example.** Four processes arrive at time 0:

| Process | Burst time |
|---|---|
| P1 | 6 |
| P2 | 8 |
| P3 | 7 |
| P4 | 3 |

Sort by burst: P4 (3), P1 (6), P3 (7), P2 (8).

```text
| P4 |    P1   |    P3    |     P2     |
0    3         9          16           24
```

| Process | Starts at | Waiting time |
|---|---|---|
| P1 | 3 | 3 |
| P2 | 16 | 16 |
| P3 | 9 | 9 |
| P4 | 0 | 0 |
| **Average** | | (3 + 16 + 9 + 0) / 4 = **7** |

For comparison, FCFS in the order P1, P2, P3, P4 would give (0 + 6 + 14 + 21) / 4 = 10.25.

**SJF is optimal**: when all the processes are available together, it gives the **minimum average waiting time** for that set. Moving a short process ahead of a long one lowers the short one's wait by more than it raises the long one's, so any order that isn't shortest-first can be improved. Because the bursts are fixed, the same order also gives the minimum average turnaround time. When processes arrive at different times, nonpreemptive SJF can be beaten by its preemptive version (section 8).

The catch is that the scheduler can't know the length of the next CPU burst in advance (textbook addition). Real systems **predict** it from the lengths of the process's previous bursts, typically as an exponential average that gives recent bursts more weight. SJF is therefore the yardstick other algorithms are measured against more than an algorithm used exactly as stated.

> [!warning] Optimal only for average waiting time
> SJF minimizes the *average* waiting time. It can make a long process wait indefinitely if short ones keep arriving (**starvation**, covered in section 10), and it doesn't give the best response time for interactive users.

---

## 8. Shortest-Remaining-Time-First (SRTF)

SJF can be nonpreemptive or preemptive. The **preemptive version** is called **shortest-remaining-time-first** (SRTF, or SRT). **Whenever a new process arrives in the ready queue**, the decision is redone: if the newcomer's burst is shorter than what is **left** of the running process's burst, the running process is preempted. The scheduler also picks a new process when the running one **finishes** its burst.

**Example.** Now the processes arrive at different times:

| Process | Arrival time | Burst time |
|---|---|---|
| P1 | 0 | 8 |
| P2 | 1 | 4 |
| P3 | 2 | 9 |
| P4 | 3 | 5 |

| Time | Event | Remaining times (P1, P2, P3, P4) | Runs next |
|---|---|---|---|
| 0 | P1 arrives | 8, -, -, - | P1 |
| 1 | P2 arrives; 4 < P1's 7 left | 7, 4, -, - | **P2** (P1 preempted) |
| 2 | P3 arrives; 9 > P2's 3 left | 7, 3, 9, - | P2 |
| 3 | P4 arrives; 5 > P2's 2 left | 7, 2, 9, 5 | P2 |
| 5 | P2 finishes | 7, 0, 9, 5 | **P4** (5 is the shortest) |
| 10 | P4 finishes | 7, 0, 9, 0 | **P1** (7 < 9) |
| 17 | P1 finishes | 0, 0, 9, 0 | P3 |
| 26 | P3 finishes | | |

```text
| P1 |  P2  |   P4   |    P1    |      P3      |
0    1      5        10         17             26
```

| Process | Completion | Turnaround | Waiting = turnaround - burst |
|---|---|---|---|
| P1 | 17 | 17 - 0 = 17 | 17 - 8 = 9 |
| P2 | 5 | 5 - 1 = 4 | 4 - 4 = 0 |
| P3 | 26 | 26 - 2 = 24 | 24 - 9 = 15 |
| P4 | 10 | 10 - 3 = 7 | 7 - 5 = 2 |
| **Average** | | | 26 / 4 = **6.5** |

The slides write the same sum as [(10 - 1) + (1 - 1) + (17 - 2) + (5 - 3)] / 4: P1 waits from 1 to 10, and each other process waits from its arrival until it starts.

### Is SRTF more optimal than SJF?

The slides leave this question open. Run **nonpreemptive** SJF on the same four processes: at time 0 only P1 is there, so it runs to 8; then the shortest is P2 (8 to 12), then P4 (12 to 17), then P3 (17 to 26).

```text
|     P1     |  P2  |   P4   |      P3      |
0            8      12       17             26
```

Waiting times: P1 = 0, P2 = 8 - 1 = 7, P4 = 12 - 3 = 9, P3 = 17 - 2 = 15. Average = 31 / 4 = **7.75**, worse than SRTF's 6.5.

So **yes, when processes arrive at different times** (ignoring the cost of context switches, SRTF's average is never worse than nonpreemptive SJF's, and here it is better): nonpreemptive SJF can only choose among the processes already there, and once it starts a long job, a short job that arrives a moment later has to wait. SRTF corrects that by preempting. When all processes arrive together, the two produce the same schedule. In practice SRTF pays with more context switches.

> [!question]- Trace it: in this example, why doesn't P4 preempt P2 when it arrives at time 3?
> P4 needs 5, and P2 has only 2 left (it ran from 1 to 3 of its 4). SRTF compares the newcomer with the **remaining** time of the running process, not its original burst, and 5 > 2.

---

## 9. Round Robin (RR)

FCFS and SJF let a process run until it finishes its burst, which is bad for interactive users. **Round Robin** is designed for **time-sharing**: each process gets a small unit of CPU time, the **time quantum** `q` (also called a time slice), usually **10 to 100 milliseconds**. After `q` has elapsed, the process is **preempted and added to the end of the ready queue**. A **timer interrupt** every quantum gives the OS the chance to schedule the next process. If a process's burst ends before its quantum does, it releases the CPU right away.

With `n` runnable processes in all (the running one included) and quantum `q`, each process that stays runnable gets **1/n of the CPU time**, in chunks of at most `q` time units at once. Ignoring dispatch overhead, **no process waits more than (n - 1)q time units** for its next turn: in the worst case it waits for each of the other n - 1 processes to use a full quantum. That bound is why RR gives good **response time**: every process gets the CPU soon, though getting the CPU doesn't by itself mean the program has produced its response yet.

**Example with q = 4.** P1 (burst 24), P2 (3), P3 (3) arrive at time 0:

```text
| P1 | P2 | P3 | P1 | P1 | P1 | P1 | P1 |
0    4    7    10   14   18   22   26   30
```

P1 uses its first quantum (0 to 4) and goes to the back. P2 needs only 3, so it finishes at 7 without using its whole quantum, and P3 finishes at 10. From then on P1 is alone and gets quantum after quantum.

| Process | Completion | Waiting time |
|---|---|---|
| P1 | 30 | 30 - 24 = 6 |
| P2 | 7 | 4 |
| P3 | 10 | 7 |
| **Average** | | 17 / 3 ≈ **5.67** (our addition; the slides stop at the chart) |

Compare FCFS's 17 for these processes. RR typically has a **higher average turnaround than SJF, but better response**.

> [!note] Who goes first when a quantum ends just as a process arrives?
> The slides' examples all arrive at time 0, so this never comes up. The usual exam convention is that the newly arrived process joins the queue **before** the preempted one. State the convention you use when you trace.

### Choosing the time quantum

The quantum's size decides how RR behaves:

- **q large**: no process ever uses up its quantum, so RR becomes **FIFO (FCFS)**.
- **q small**: the processes take very short turns. In the limit (the textbook calls it **processor sharing**) each of `n` processes seems to have its own processor running at 1/n of the real speed. But each turn costs a context switch.

The slides illustrate the cost with one process that needs 10 time units. The figure labels each place where the quantum runs out before the burst is done as a **context switch**, so the count is the number of quantum expirations before completion, `ceil(10 / q) - 1` (`ceil` rounds up):

| Quantum | Context switches |
|---|---|
| 12 | 0 |
| 6 | 1 |
| 1 | 9 |

With a single process, the OS would simply give the CPU back to the same process at each expiration; the figure counts these points because, with other processes ready, each one is a switch to a different process. So **q must be large with respect to the context-switch time**, otherwise the overhead is too high: with a context switch costing as much as the quantum, half the CPU time would go to switching. In practice q is **10 to 100 milliseconds** while a context switch takes **less than 10 microseconds**, so the overhead stays well under 1%.

> [!question]- With q = 4 and the burst-10 process above, how many context switches does the figure's rule count?
> The process runs 4 + 4 + 2, so the quantum expires twice before it finishes: **2** context switches by the figure's count, `ceil(10 / 4) - 1 = 3 - 1 = 2`.

---

## 10. Priority scheduling

A **priority number** (an integer) is associated with each process, and the CPU goes to the process with the **highest priority**. In the slides (and the textbook), the **smallest integer is the highest priority**. Processes with equal priority are scheduled in **FCFS** order (textbook addition, used in the sheet's Q37).

Priority scheduling comes in both forms:

- **Nonpreemptive**: a newly arrived higher-priority process waits until the running one finishes its burst.
- **Preemptive**: a newly arrived higher-priority process takes the CPU right away.

SJF is a special case of priority scheduling (textbook addition): the priority is the predicted next CPU burst, so the shortest burst has the highest priority.

### Starvation and aging

The **problem** is **starvation** (also called **indefinite blocking**): a low-priority process may **never execute** if higher-priority processes keep arriving. The **solution** is **aging**: as time progresses, **increase the priority** of a process that has been waiting. Eventually even the lowest-priority process becomes the highest and runs.

### Example: nonpreemptive

All five processes arrive at time 0:

| Process | Burst time | Priority |
|---|---|---|
| P1 | 10 | 3 |
| P2 | 1 | 1 |
| P3 | 2 | 4 |
| P4 | 1 | 5 |
| P5 | 5 | 2 |

Order by priority (1 first): P2, P5, P1, P3, P4.

```text
| P2 |   P5   |       P1      | P3 | P4 |
0    1        6               16   18   19
```

Waiting times: P1 = 6, P2 = 0, P3 = 16, P4 = 18, P5 = 1. Average = 41 / 5 = **8.2**.

### Example: preemptive

Now the processes arrive at different times:

| Process | Burst time | Priority | Arrival time |
|---|---|---|---|
| P1 | 10 | 3 | 0 |
| P2 | 1 | 1 | 2 |
| P3 | 2 | 4 | 3 |
| P4 | 1 | 5 | 5 |
| P5 | 5 | 2 | 7 |

| Time | Event | Runs next |
|---|---|---|
| 0 | P1 arrives (only process) | P1 |
| 2 | P2 arrives with priority 1, better than P1's 3 | **P2** (P1 preempted) |
| 3 | P2 finishes; P3 arrives with priority 4, worse than P1's 3 | P1 |
| 5 | P4 arrives with priority 5 | P1 continues |
| 7 | P5 arrives with priority 2, better than P1's 3 | **P5** (P1 preempted, 6 of its 10 done) |
| 12 | P5 finishes | P1 (4 left) |
| 16 | P1 finishes | P3 (priority 4) |
| 18 | P3 finishes | P4 |
| 19 | P4 finishes | |

```text
| P1 | P2 |  P1  |   P5   |  P1  | P3 | P4 |
0    2    3      7        12     16   18   19
```

The slides draw P1's run from 3 to 7 as several boxes, with a mark at 5 (P4's arrival); P1 runs throughout, because neither P3 nor P4 outranks it.

The slides leave the average waiting time as "??". With waiting = completion - arrival - burst:

| Process | Completion | Waiting |
|---|---|---|
| P1 | 16 | 16 - 0 - 10 = 6 |
| P2 | 3 | 3 - 2 - 1 = 0 |
| P3 | 18 | 18 - 3 - 2 = 13 |
| P4 | 19 | 19 - 5 - 1 = 13 |
| P5 | 12 | 12 - 7 - 5 = 0 |
| **Average** | | 32 / 5 = **6.4** |

> [!warning] Check the priority direction before you trace
> "Highest priority" means the **smallest number** in these slides, so priority 1 beats priority 3. The simulator in section 2 used the opposite direction. Reading it the wrong way reverses the whole Gantt chart.

---

## 11. Priority scheduling with Round Robin

Plain priority scheduling serves processes of equal priority in FCFS order, so one long process can hold up everyone else at its level. This variant **runs the process with the highest priority, and processes with the same priority run round-robin**.

**Example with q = 2**, all arriving at time 0:

| Process | Burst time | Priority |
|---|---|---|
| P1 | 4 | 3 |
| P2 | 5 | 2 |
| P3 | 8 | 2 |
| P4 | 7 | 1 |
| P5 | 3 | 3 |

1. P4 has priority 1 and is alone at that level, so it runs to completion (0 to 7). Being alone, it isn't preempted after its quantum.
2. P2 and P3 share priority 2 and alternate in quanta of 2: P2 7 to 9, P3 9 to 11, P2 11 to 13, P3 13 to 15, P2 15 to 16 (its last 1 unit), then P3 alone 16 to 20.
3. P1 and P5 share priority 3: P1 20 to 22, P5 22 to 24, P1 24 to 26, P5 26 to 27.

```text
|   P4  | P2 | P3 | P2 | P3 | P2 | P3 | P1 | P5 | P1 | P5 |
0       7    9    11   13   15   16   20   22   24   26   27
```

The slides stop at the chart. The waiting times (our addition) are P1 = 26 - 4 = 22, P2 = 16 - 5 = 11, P3 = 20 - 8 = 12, P4 = 0, P5 = 27 - 3 = 24, for an average of 69 / 5 = **13.8**.

> [!question]- Trace it: at time 16, P2 has just finished. Why does P3 run from 16 to 20 without a break, even though q = 2?
> P3 is the only process left at priority 2, and P1 and P5 (priority 3) can't run while a priority-2 process is ready. When its quantum ends there is nobody of equal priority to rotate to, so it keeps the CPU until its remaining 4 units are done.

---

## 12. Multilevel queue

Different kinds of processes want different treatment: an interactive editor needs quick response, while a nightly batch job only needs to finish. A **multilevel queue** handles this by **partitioning the ready queue into separate queues**, for example:

- **foreground** (interactive) processes,
- **background** (batch) processes.

Each **process is permanently assigned to one queue**, usually by its type, and **each queue has its own scheduling algorithm**, for example:

- foreground: **RR**, for response time,
- background: **FCFS**, since nobody is waiting at a screen.

Then **scheduling must also be done between the queues**. The slides give two ways:

- **Fixed priority**: serve all processes in the foreground queue, then those in the background queue. A background process runs only when the foreground queue is empty, so there is a **possibility of starvation**.
- **Time slice**: each queue gets a certain share of the CPU time to schedule among its processes, for example **80% to the foreground in RR** and **20% to the background in FCFS**.

The textbook's larger example (textbook addition, used in the sheet's Q19) has four queues in fixed priority order: **real-time processes** (highest), system processes, interactive processes, and batch processes (lowest).

---

## 13. Multilevel feedback queue

In a plain multilevel queue a process can never change queues. A **multilevel feedback queue** lets processes **move between queues** based on how they behave. A process that uses a lot of CPU time is moved to a lower-priority queue, so I/O-bound and interactive processes, with their short CPU bursts, stay in the higher-priority queues. This makes it the most general scheduling algorithm, and also the most complex to configure: you have to choose the number of queues, each queue's algorithm, and the rules for moving processes up and down.

The slides keep the title "Multilevel Queue" for the example below, but processes move from queue to queue, so it is what the textbook calls a **multilevel feedback queue**. The plain multilevel queue of section 12 keeps each process in one queue permanently.

The slides' example has three queues:

- **Q0**: RR with time quantum **8 ms**,
- **Q1**: RR with time quantum **16 ms**,
- **Q2**: **FCFS**.

```mermaid
flowchart TB
    In(["new process"]) --> Q0["Q0: RR, quantum = 8"]
    Q0 -->|"finishes within 8 ms"| D0(["done"])
    Q0 -->|"still not finished after 8 ms"| Q1["Q1: RR, quantum = 16"]
    Q1 -->|"finishes within 16 more ms"| D1(["done"])
    Q1 -->|"still not finished after 16 more ms"| Q2["Q2: FCFS"]
    Q2 -->|"runs to completion"| D2(["done"])
```

The rules:

1. A **new process enters Q0**, which is served RR. When it gets the CPU, it receives **8 ms**.
2. If it **doesn't finish in 8 ms**, it is **moved to Q1**.
3. At Q1 it is again served RR and receives **16 additional ms**.
4. If it **still doesn't complete**, it is preempted and **moved to Q2**, where it runs FCFS.

Between the queues, the slides use "fixed priority, non-preemptive": in the single-core trace, Q1 runs only when Q0 is empty, and Q2 only when Q0 and Q1 are empty. Nonpreemptive here means a process arriving in a higher queue doesn't interrupt the running process; the running process still loses the CPU when its quantum ends. (The textbook's version is preemptive: an arrival in Q0 would preempt a Q1 process at once. In the slides' examples every process arrives within the first few milliseconds, so both versions give the same chart.)

### Worked example on a single-core processor

| Process | Arrival time | Burst time |
|---|---|---|
| P1 | 0 | 7 |
| P2 | 1 | 60 |
| P3 | 2 | 20 |
| P4 | 3 | 40 |

The "Remaining" column tracks each process's burst as the slides do, crossing out the old value at each step:

| Time | Queue | Runs | Why | Remaining (P1, P2, P3, P4) |
|---|---|---|---|---|
| 0 to 7 | Q0 | P1 | P1 needs only 7 < 8, so it finishes in Q0 | 0, 60, 20, 40 |
| 7 to 15 | Q0 | P2 | uses its full 8 ms, moves to Q1 | 0, 52, 20, 40 |
| 15 to 23 | Q0 | P3 | uses its full 8 ms, moves to Q1 | 0, 52, 12, 40 |
| 23 to 31 | Q0 | P4 | uses its full 8 ms, moves to Q1; Q0 is now empty | 0, 52, 12, 32 |
| 31 to 47 | Q1 | P2 | uses its full 16 ms, moves to Q2 | 0, 36, 12, 32 |
| 47 to 59 | Q1 | P3 | needs only 12 < 16, finishes | 0, 36, 0, 32 |
| 59 to 75 | Q1 | P4 | uses its full 16 ms, moves to Q2; Q1 is now empty | 0, 36, 0, 16 |
| 75 to 111 | Q2 | P2 | FCFS: runs its remaining 36 to completion | 0, 0, 0, 16 |
| 111 to 127 | Q2 | P4 | runs its remaining 16 to completion | 0, 0, 0, 0 |

```text
| P1 | P2 | P3 | P4 |  P2  |  P3 |  P4  |      P2      |  P4  |
0    7    15   23   31     47    59     75             111    127
```

| Process | Waiting time | Turnaround time | Response time |
|---|---|---|---|
| P1 | 0 | 7 - 0 = 7 | 0 - 0 = 0 |
| P2 | 6 + 16 + 28 = 50 | 111 - 1 = 110 | 7 - 1 = 6 |
| P3 | 13 + 24 = 37 | 59 - 2 = 57 | 15 - 2 = 13 |
| P4 | 20 + 28 + 36 = 84 | 127 - 3 = 124 | 23 - 3 = 20 |

The slides add up each waiting gap separately. P2, for example, waits from 1 to 7 (6), from 15 to 31 (16) and from 47 to 75 (28). The shortcut gives the same answers: P2's waiting time is 110 - 60 = 50. The averages (our addition) are 171 / 4 = 42.75 waiting, 298 / 4 = 74.5 turnaround and 39 / 4 = 9.75 response.

> [!tip] Each process's turn in a queue is a fresh quantum
> Q0 gives 8 ms, Q1 gives 16 **more**, and Q2 gives whatever is left. So a process that needs more than 8 + 16 = 24 ms will always reach Q2. Here that is P2 (60) and P4 (40), while P1 (7) finishes in Q0 and P3 (20) in Q1.

### The same example with one core per queue

The slides also run the example "using multi-processors or a multi-core processor". The deck's model is that **each queue level has its own core**, so Q0, Q1 and Q2 can run processes at the same time. Each core still serves its own queue in the same order, and a process can't run on two cores at once.

| Core | Runs |
|---|---|
| Q0 | P1 0 to 7, P2 7 to 15, P3 15 to 23, P4 23 to 31 |
| Q1 | P2 15 to 31, P3 31 to 43, P4 43 to 59 |
| Q2 | P2 31 to 67, P4 67 to 83 |

P2 moves to Q1 at 15 and starts there at once, because the Q1 core is free. P3 reaches Q1 at 23 but has to wait until 31, when P2 leaves for Q2.

| Process | Waiting time | Turnaround time | Response time |
|---|---|---|---|
| P1 | 0 | 7 - 0 = 7 | 0 |
| P2 | 7 - 1 = 6 | 67 - 1 = 66 | 6 |
| P3 | (15 - 2) + (31 - 23) = 13 + 8 = 21 | 43 - 2 = 41 | 13 |
| P4 | (23 - 3) + (43 - 31) + (67 - 59) = 20 + 12 + 8 = 40 | 83 - 3 = 80 | 20 |

The shortcut agrees: P3's waiting time is 41 - 20 = 21 and P4's is 80 - 40 = 40. Everything finishes at 83 instead of 127, and the response times don't change, because each process first gets the CPU in Q0, which is identical in both runs.

This is a teaching model, not how a real multicore scheduler works: a real OS doesn't dedicate one core to each queue level, and every core picks the highest-priority ready work it can find. Use the one-core-per-queue model only when a question explicitly asks for the slides' multicore version.

### The slides' exercise

The last slide gives an exercise without a solution: use the same three queues (fixed priority, nonpreemptive between the queues) on a single core for these processes.

| Process | Arrival time | Burst time |
|---|---|---|
| P1 | 0 | 20 |
| P2 | 1 | 60 |
| P3 | 2 | 5 |
| P4 | 2 | 40 |

> [!question]- Draw the Gantt chart and compute each process's waiting, turnaround and response time.
> P3 and P4 arrive together and the slide doesn't say which goes first; this answer assumes number order (P3 first). With P4 first, P1 still completes at 41, but the average waiting time becomes 43.5.
>
> ```text
> | P1 | P2 | P3 | P4 |  P1 |  P2  |  P4  |      P2      |  P4  |
> 0    8    16   21   29    41     57     73             109    125
> ```
>
> P1 uses its 8 ms and drops to Q1 with 12 left; P2 and P4 also drop with 52 and 32 left; P3 (5) finishes in Q0. In Q1, P1 finishes its 12 (29 to 41), P2 runs 16 (36 left) and P4 runs 16 (16 left). In Q2, P2 runs 36 and P4 runs 16.
>
> | Process | Turnaround | Waiting | Response |
> |---|---|---|---|
> | P1 | 41 - 0 = 41 | 41 - 20 = 21 | 0 |
> | P2 | 109 - 1 = 108 | 108 - 60 = 48 | 8 - 1 = 7 |
> | P3 | 21 - 2 = 19 | 19 - 5 = 14 | 16 - 2 = 14 |
> | P4 | 125 - 2 = 123 | 123 - 40 = 83 | 21 - 2 = 19 |
>
> Average waiting time = 166 / 4 = 41.5.

---

## 14. The algorithms side by side

| Algorithm | Preemptive? | Picks | Strength | Weakness |
|---|---|---|---|---|
| FCFS | always nonpreemptive | earliest arrival | simple | convoy effect; long average wait |
| SJF | nonpreemptive | shortest next burst | minimum average waiting time when all processes are available together | needs the burst length; long jobs can starve |
| SRTF | preemptive | shortest remaining time | beats SJF when arrivals differ | more context switches; long jobs can starve |
| RR | always preemptive (timer) | next in FIFO order, for one quantum | good response time, fair | higher turnaround than SJF; overhead if q is small |
| Priority | either | highest priority (smallest number) | expresses importance | starvation, fixed by aging |
| Priority + RR | preemptive at the quantum | highest priority, RR among equals | fair within a priority level | starvation of low levels |
| Multilevel queue | between queues: fixed priority or time slice | by queue, then that queue's algorithm | different policies per process type | processes can't change queues; starvation under fixed priority |
| Multilevel feedback queue | per the queues' rules | by queue; long CPU users sink | adapts to process behavior | the most complex to configure |

---

## Cheat sheet

- **Burst cycle**: processes alternate CPU bursts and I/O bursts. I/O-bound: many short CPU bursts; CPU-bound: a few long CPU bursts.
- **Scheduler** chooses a process from the ready queue; **dispatcher** gives it the CPU (context switch, switch to user mode, jump to the saved PC). **Dispatch latency** = time to stop one process and start another (the slides' figure: save into PCB0, restore from PCB1).
- **Decision points**: running → waiting (1) and terminate (4) give no choice (pick a new process if one is ready); running → ready (2) and waiting → ready (3) do. Only 1 and 4 = **nonpreemptive** (cooperative); otherwise **preemptive**. Preemption can cause race conditions on shared data.
- **Formulas**: turnaround = completion - arrival; waiting = turnaround - burst; response = first run - arrival. Maximize CPU utilization and throughput; minimize turnaround, waiting and response.
- **FCFS**: nonpreemptive, convoy effect. Example 24, 3, 3: average wait 17 in that order, 3 with the short ones first.
- **SJF**: optimal average waiting time when all processes are available together; burst lengths must be predicted. **SRTF** = preemptive SJF; re-decide on every arrival and completion, comparing with the **remaining** time.
- **RR**: quantum q (10 to 100 ms), preempted process goes to the **tail**; with n runnable processes, none waits more than (n - 1)q for its next turn; q large → FCFS; q small → too many context switches (q must be large compared with the context-switch time, under 10 µs).
- **Priority**: smallest integer = highest priority (in these slides); ties FCFS; starvation is fixed by **aging**. Priority + RR: RR among equal priorities.
- **Multilevel queue**: fixed queues per process type (foreground RR, background FCFS); between queues fixed priority (starvation possible) or time slices (80% / 20%).
- **Multilevel feedback queue**: Q0 RR q = 8 → Q1 RR q = 16 → Q2 FCFS; a process needing more than 24 ms ends in Q2. Single-core example (7, 60, 20, 40 arriving at 0 to 3): completions 7, 111, 59, 127.

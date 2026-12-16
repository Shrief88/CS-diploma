---
tags: [cs506, c, processes, pcb, scheduling-queues, fork, ipc, producer-consumer]
course: "CS506"
lecture: 2
date: 2026-12-14
source: "Lecture 2 Processes.pdf"
---
# Lecture 2: Processes

> [!summary] One-line version
> A **process is a program in execution**: code plus a program counter, registers, stack, data and heap, described to the operating system by its **process control block (PCB)**. The operating system moves processes between **states** and **queues**, switches the CPU between them with a **context switch** (pure overhead), creates them with `fork()` and `exec()`, and lets them cooperate through **shared memory** or **message passing**, where unsynchronized access to shared data causes a **race condition**.

Previous: [[Lecture 1 - Introduction]] · Next: [[Lecture 3 - Threads and Concurrency]]

> [!info] Where the material comes from
> The sections follow the slides (Chapter 3 of the textbook), and the quiz covers practice sheet questions 1 to 37. Trace tables show the steps in the simulator screenshots. Short textbook additions cover zombies, orphans, and the circular buffer without a counter. Additions and slide corrections are marked in place.

---

## 1. Process concept

An operating system runs many programs, and each one runs as a **process**. A **process is a program in execution**. In the single-threaded processes this lecture starts with, execution progresses in a **sequential** fashion: the process has one program counter, so its instructions run one after another, never in parallel with each other. (Section 5 adds threads, which give one process several program counters.)

The difference between a program and a process:

| | Program | Process |
|---|---|---|
| What it is | An **executable file** stored on disk | That program loaded into memory and running |
| Nature | **Passive**: a list of instructions | **Active**: has a current position and changing data |
| How many | One file | Can be several processes running the same program |

A program becomes a process when its executable file is loaded into memory. Two users running the same editor create two processes from one program.

A process has **multiple parts**:

- the program code, called the **text section**;
- its **current activity**: the **program counter** (the address of the next instruction) and the processor registers;
- the **stack**, holding temporary data: function parameters, return addresses, local variables;
- the **data section**, holding global variables;
- the **heap**, holding memory dynamically allocated during run time (with `malloc()` in C).

---

## 2. Process in memory

The slides use the classic textbook layout of a process's address space:

| Address | Section | Grows |
|---|---|---|
| max | **stack** | downward, toward lower addresses |
| | (free space) | |
| | **heap** | upward, toward higher addresses |
| | **data** | fixed size |
| 0 | **text** | fixed size |

The text and data sections have a fixed size, set when the program is loaded. The stack and heap don't: the stack grows each time a function is called (and shrinks when it returns), and the heap grows each time memory is allocated. Neither size is known in advance, so the layout puts them at opposite ends of one free region and lets them grow toward each other. That way the free space is reserved for **both**, and whichever needs more can use more of it.

The exact direction is architecture-specific, but on the common systems you will use (x86-64, ARM), the stack does grow downward as shown.

### Memory layout of a C program

The slides show where each part of this C program ends up. The `NULL` check, the `free` call and the `(void)` casts are ours: the slides' program never checks or releases the array, and never uses `argc` and `argv`, which only appear to show where they live.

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

For a C program, the data section is split in two:

| Part of the program | Section |
|---|---|
| `argc`, `argv` (the command-line arguments) | above the stack, at the top of memory |
| `values`, `i` (local variables of `main`) | **stack** |
| the five `int` values in the space `malloc` allocates | **heap** |
| `x` (global, no initial value) | **uninitialized data** |
| `y = 15` (global with an initial value) | **initialized data** |
| the machine code of `main` | **text** |

The two data parts differ in what the executable file has to store. An initialized global like `y` needs its value (15) saved in the file. An uninitialized global like `x` needs nothing saved: C guarantees that globals without an initializer start at **0**, so the loader just reserves zero-filled memory for them.

Note that the pointer `values` itself is a local variable on the stack; only the block it points to is on the heap.

The slides' simulator runs a second example. Written as valid C (the slide has `printf(y)`, which doesn't compile as intended; it means "print the value `y` points to"), with the same kind of check and `free` added:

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

> [!question]- Where do `l`, `g`, `x`, `y` and the value 50 live?
> `l` and `g` are globals, so they are in the **data section**: `l` has no initializer, so it is in **uninitialized data** and starts at 0; `g = 10` is in **initialized data**. `x = 5` and the pointer `y` are locals, so they are on the **stack**. The `int` holding **50** was allocated with `malloc`, so it is on the **heap**. The code of `main` is in the **text section**.

---

## 3. Process state

As a process executes, it changes **state**. The slides use the standard **five-state model**:

| State | Meaning |
|---|---|
| **New** | The process is being created |
| **Ready** | The process is waiting to be assigned to a processor |
| **Running** | Its instructions are being executed |
| **Waiting** | The process is waiting for some event to occur (an I/O completion, a signal) |
| **Terminated** | The process has finished execution |

```mermaid
flowchart LR
    N((new)) -->|admitted| R((ready))
    R -->|scheduler dispatch| Ru((running))
    Ru -->|"interrupt (preempted)"| R
    Ru -->|"blocking I/O or event wait"| W((waiting))
    W -->|"I/O or event completion"| R
    Ru -->|exit| T((terminated))
```

Each arrow has a cause:

- **New → ready** (admitted): the process has been created and is allowed to compete for the CPU.
- **Ready → running** (scheduler dispatch): the **scheduler**, the part of the operating system that picks which process runs next (see [[Lecture 1 - Introduction#Multitasking (timesharing)|CPU scheduling]] in Lecture 1), gives it the CPU. In this model, dispatch is the only way out of ready.
- **Running → ready** (interrupt): an [[Lecture 1 - Introduction#7. Interrupts|interrupt]] arrives and the operating system decides to **preempt** the process, for example because the timer says its time slice has expired. It can still run; it just doesn't have the CPU.
- **Running → waiting** (blocking I/O or event wait): it asked for I/O that it must wait for, or must wait for an event, so it can't continue even if given the CPU.
- **Waiting → ready** (I/O or event completion): the event happened. Note that it goes to **ready**, not straight back to running: it has to be dispatched again.
- **Running → terminated** (exit).

Not every interrupt moves the running process. After handling a key press, for example, the operating system often resumes the same process; the arrow to ready is for an interrupt after which the operating system switches to another process.

In the slides' model there is one **logical CPU**, or execution context, so **at most one process is running** at any instant. Many can be ready or waiting.

> [!warning] Ready is not waiting
> A **ready** process has everything it needs except the CPU. A **waiting** process is blocked on an event and couldn't use the CPU even if it got it. A preempting interrupt or an expired time slice sends a running process to **ready**; a blocking I/O request sends it to **waiting**.

---

## 4. Process control block (PCB)

On one CPU, processes take turns: a process runs for a while, is stopped, and later continues. While it is stopped, other processes overwrite the CPU's program counter and registers with their own values. To resume a process exactly where it left off, the operating system has to save that CPU state somewhere, together with everything else it tracks about the process (its state, its memory, its open files).

That record is the **process control block (PCB)**, also called a **task control block**:

| PCB field | What it holds |
|---|---|
| **Process state** | running, waiting, and so on |
| **Process number** | the process identifier (pid) |
| **Program counter** | location of the instruction to execute next |
| **CPU registers** | contents of all process-centric registers |
| **CPU-scheduling information** | priority, pointers to scheduling queues |
| **Memory-management information** | memory allocated to the process (its memory limits) |
| **Accounting information** | CPU used, clock time elapsed since start, time limits |
| **I/O status information** | I/O devices allocated to the process, list of open files |

### Updating the PCB during execution

The slides run this program in a simulator and print the PCB after each step (again with the slide's `printf(y)` written as valid C, and a `(void)z` of ours to silence the compiler's warning that `z` is never read):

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

The simulator's PCB shows a simplified CPU, so read its columns this way:

- **R1** and **R2** are two CPU registers. The simulator loads `x` into R1 and `y` into R2 as it computes them.
- The **user stack** is the process's own stack, where the local variables `x`, `y` and `z` are kept.
- The **kernel stack** is a separate stack that the operating system uses while it works on behalf of the process. When the process stops, the simulator pushes the program counter and registers there before they are saved in the PCB.

| Step | State | R1 | R2 | User stack (bottom → top) | Kernel stack | What happened |
|---|---|---|---|---|---|---|
| created | **NEW** | 0 | 0 | empty | empty | PCB built; global `g = 10` in the data section |
| admitted | **READY** | 0 | 0 | empty | empty | waiting for the CPU |
| `x = 5` | **RUNNING** | 5 | 0 | 5 | empty | dispatched; first instruction runs |
| `y = x + 2` | **RUNNING** | 5 | 7 | 5, 7 | empty | |
| `printf(...)` | **WAITING** | 5 | 7 | 5, 7 | PC, R1 = 5, R2 = 7 | I/O to the screen: the CPU state is saved |
| I/O done | **RUNNING** (via ready) | 5 | 7 | 5, 7 | empty | state restored; output `7` |
| `z = x + y * 2` | **RUNNING** | 5 | 7 | 5, 7, 19 | empty | |
| end | **TERMINATED** | 5 | 7 | 5, 7, 19 | empty | |

While the process waits for the screen, its program counter and registers are saved. When the I/O completes, they are restored, and the process continues at `z = x + y * 2` as if it had never stopped. The simulator also counts CPU steps and I/O operations: that is the PCB's **accounting information**.

> [!note] Does `printf` always block?
> In this simulator, every `printf` is treated as blocking I/O, so the process always goes to waiting. On a real system, `printf` usually just copies the text into a buffer inside the process; the actual `write` system call may come later and may or may not make the process wait.

---

## 5. Threads

So far, a process has a **single thread of execution**: one program counter, so it does one thing at a time. Now consider having **multiple program counters per process**: several locations in the program can execute at once, each one a **thread** of control. The PCB must then store details for each thread, including one program counter per thread.

A word processor is a natural example: one process, with separate threads for the grammar checker, the spell checker, auto-save, the user interface, printing and the clipboard. A spreadsheet might have a thread recomputing equations while another redraws a graph.

| | Single-threaded process | Multithreaded process |
|---|---|---|
| Shared by the whole process | code, data, files | code, data, files |
| Per thread | one set of registers, one stack, one PC | **each thread** has its own registers, stack and PC |

Threads get a full lecture of their own next (the textbook's Chapter 4).

---

## 6. Process representation in Linux

In Linux, the PCB is the C structure `task_struct`. A few of its fields:

```c
pid_t pid;                        /* process identifier */
long state;                       /* state of the process */
unsigned int time_slice;          /* scheduling information */
struct task_struct *parent;       /* this process's parent */
struct list_head children;        /* this process's children */
struct files_struct *files;       /* list of open files */
struct mm_struct *mm;             /* address space of this process */
```

Each field matches a row of the PCB table: identifier, state, scheduling information, I/O status (open files) and memory management (address space). The `task_struct`s of all active processes are kept in a **doubly linked list**, and a pointer called `current` points to the process currently executing.

```mermaid
flowchart LR
    A["task_struct<br/>process information"] <--> B["task_struct<br/>process information<br/>(pointed to by current)"] <--> C["…"] <--> D["task_struct<br/>process information"]
```

---

## 7. Schedulers

Processes travel between disk, memory and the CPU, and three schedulers decide who moves where:

| Scheduler | Chooses | How often | Notes |
|---|---|---|---|
| **Short-term** (CPU scheduler) | which ready process runs next, and gives it the CPU | very often (milliseconds) | must be **fast** |
| **Long-term** (job scheduler) | which jobs on disk are brought into memory, into the ready queue | rarely (seconds, minutes) | may be slow; controls the **degree of multiprogramming** |
| **Medium-term** | which process to remove from memory to disk, and later bring back | when needed | **swapping**; used to **decrease** the degree of multiprogramming |

The **degree of multiprogramming** is the number of processes in memory. The long-term scheduler raises it by admitting jobs; the medium-term scheduler lowers it by swapping processes out. The short-term scheduler doesn't change it; it only decides which of the processes already in memory gets the CPU.

> [!warning] The test bank's Q11 uses the wrong definition
> The practice sheet's Q11 asks for "the degree of multiprogramming for a single-processor system" and its key says **1**. That number is really the most processes that can be **running** at once on one CPU. The degree of multiprogramming counts the processes **in memory**, which can be many on one CPU (5 in the simulator below). Give the key's answer if that exact question appears, but use the real definition everywhere else.

### The simulator walkthrough

The slides drive the three schedulers by hand in a simulator. Ten jobs P1 to P10 start in the **job pool** on disk (the job queue), and the ready queue in memory holds at most five processes:

| Step | Scheduler | Job pool (disk) | Ready queue (memory) | CPU | Suspended (swapped out) |
|---|---|---|---|---|---|
| start | | P1 … P10 | empty | idle | |
| admit | long-term | P6 … P10 | P1, P2, P3, P4, P5 ("limit reached, cannot admit more") | idle | |
| dispatch | short-term | P6 … P10 | P2, P3, P4, P5 | **P1** | |
| … P1 to P4 run and finish; P5 is dispatched; P6 to P9 are admitted | | P10 | P6, P7, P8, P9 | **P5** | |
| swap out | medium-term | P10 | P6, P7 | P5 | P9, P8 |
| swap in | medium-term | P10 | P6, P7, P9 | P5 | P8 |

When a job is admitted, the operating system creates its **PCB**, holding its state (ready), its priority, its program counter and its **burst**, the CPU time it needs (a **CPU burst** is a stretch of computing between I/O waits). Swapping P8 and P9 out lowers the degree of multiprogramming from 5 (P5 to P9 in memory) to 3 without losing them: they wait on disk, and swapping one in brings it back to the ready queue where it left off.

---

## 8. Process scheduling

The **process scheduler** selects among the available processes the next one to execute on a CPU core. Its goal is to **maximize CPU use** by quickly switching processes onto the core.

To do this, it maintains **scheduling queues** of processes:

- the **ready queue**: all processes residing in main memory, ready and waiting to execute;
- **wait queues** (device queues): processes waiting for an event, such as I/O.

Processes **migrate among the various queues** during their lifetime. Each queue is a linked list of PCBs. Its header has two separate pointers: **head** points to the first PCB (the next one to leave) and **tail** to the last (where new PCBs join). Each PCB points to the next one, and the last PCB's pointer is null:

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

### The queueing diagram

A process starts in the ready queue and is eventually dispatched to the CPU. The diagram shows exit and four other ways it can leave the CPU:

```mermaid
flowchart LR
    RQ["ready queue"] --> CPU(("CPU"))
    CPU --> EXIT["exit"]
    CPU --> IOR["blocking I/O request"] --> IOQ["I/O wait queue"] --> IO(("I/O completes")) --> RQ
    CPU --> TS["time slice expired"] --> RQ
    CPU --> FC["create child and wait"] --> CQ["child termination wait queue"] --> CT(("child terminates")) --> RQ
    CPU --> WI["wait for an interrupt"] --> IQ["interrupt wait queue"] --> IN(("interrupt occurs")) --> RQ
```

1. It issues an **I/O request** that it must wait for (blocking I/O) and is placed in an I/O wait queue.
2. Its **time slice expires** (a preempting timer interrupt), and it goes straight back to the ready queue.
3. It **creates a child process** and then **waits** for the child to terminate. Creating a child with `fork()` doesn't by itself make the parent wait: this path applies when the parent then calls `wait()`.
4. It **waits for an interrupt** in an interrupt wait queue.

In this model, each of these four paths leads back to the **ready queue** before the process runs again.

> [!question]- Trace it: P1 runs, issues a blocking I/O request, and then finishes. Which queues does it pass through?
> Ready queue → **running** → I/O request → **waiting** (I/O wait queue) → I/O completes → **ready** queue → **running** again → terminated. This is the slides' "I/O Request" simulation.

---

## 9. Context switch

When the CPU switches from one process to another, the system must **save the state of the old process** and **load the saved state of the new process**. This is a **context switch**. The **context** of a process is what is stored in its **PCB**. The switch starts when the operating system gets control, through an interrupt or a [[Lecture 1 - Introduction#Dual mode|system call]].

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

Switching from P0 to P1 means: save P0's state into **PCB0**, then reload P1's state from **PCB1**. While one process executes, the other is idle.

**Context-switch time is pure overhead**: the system does no useful work while switching. The more complex the operating system and the PCB, the longer the context switch takes.

### The context-switch simulator

The slides show this in a simulator that runs five processes with a **time quantum of 3** (each process gets at most 3 steps before it is preempted) and draws a Gantt chart: one bar per stretch of time a process spends on the CPU.

| CPU steps | On the CPU | What ends the turn |
|---|---|---|
| 1 to 3 | P1 | quantum expired: P1's context saved, P1 back to ready |
| 4 to 6 | P2 | quantum expired: P2's context saved |
| (none) | P3 | context restored to P3, but P3 blocks at once and moves to waiting |
| 7 to 9 | P4 | quantum expired: P4's context saved |
| switch | none | context being restored to P5; indicator reads "CPU idle" |

At this point the simulator reports 9 steps and 5 context switches. It marks P5 as running with its PC at 0, about to take its first step once the restore finishes. P1, P2 and P4 are ready, and P3 is waiting. P3 gets no bar in the Gantt chart because it never completed a step before blocking.

The "CPU idle" label means that **no user process advances** during the switch. The CPU itself is busy running the operating system's switch code, which is why the switch is overhead. In another run of the same simulator, the indicator reads "CPU active" while P3 executes steps.

> [!tip] A bookmark in each PCB
> Think of each PCB as a bookmark. A context switch writes the current page number into P0's bookmark and opens P1's book at the page in its bookmark. Nothing is read while you swap books, which is why the switch is overhead.

---

## 10. Operations on processes

The system must provide mechanisms for **process creation** and **process termination**.

### Process creation

A **parent** process creates **child processes**, which in turn create other processes, forming a **tree** of processes. Each process is identified and managed by a **process identifier (pid)**.

The options when a parent creates a child:

- **Resource sharing**: parent and children share all resources; or children share a subset of the parent's resources; or parent and child share no resources.
- **Execution**: parent and children execute **concurrently**; or the parent **waits** until the children terminate.
- **Address space**: the child is a **duplicate** of the parent; or the child has a **new program** loaded into it.

In UNIX:

- the `fork()` system call creates a new process, a copy of the parent;
- the `exec()` system call, used after a `fork()`, **replaces the process's memory space with a new program**;
- the parent calls `wait()` to wait for the child to terminate.

```mermaid
flowchart LR
    P["parent"] --> F["pid = fork()"]
    F -->|"parent (pid > 0)"| W["wait()"]
    F -->|"child (pid = 0)"| E["exec()"]
    E --> X["exit()"]
    X --> W
    W --> R["parent resumes"]
```

`fork()` is called once but **returns twice**, once in each process: it returns **0 in the child** and the **child's pid (> 0) in the parent**. A negative value means the fork failed and no child exists. That return value is how the same code takes different branches in the two processes:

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

The arguments of `execlp` are the program to run (`/bin/ls`), then the argument list the new program will see. By convention the first argument, `argv[0]`, is the program's own name, so it is `"ls"`. `execlp` takes a variable number of arguments, so it can't know how many there are: a null pointer marks the end of the list (a **sentinel**). Writing it as `(char *)NULL` makes sure a pointer, not a plain integer 0, is passed.

If `exec` succeeds, the child becomes `ls`, which lists the directory and exits. Assuming `wait(NULL)` succeeds, the parent waits for the child to exit and prints "Child Complete" **after** the listing.

If `exec` fails (for example, the file doesn't exist), it returns, and the child would otherwise fall through and continue running the parent's code. So the child reports the error with `perror` and ends with `_exit(1)`. `_exit` ends the process at once, without flushing the `stdio` buffers it inherited from the parent, which could otherwise print the parent's pending output twice. The slide's version has none of this, and also omits `#include <sys/wait.h>` (which declares `wait()`) and the `\n` after the messages; we added them.

A successful `exec()` **never returns**: the code after it is gone, replaced by the new program. That is why `exec()` goes **after** `fork()`. If you called `exec()` first and it succeeded, the program would turn into the new program and never reach the `fork()`, so no child would be created.

The slides' fork simulator shows the two execution options using the processes' **pages**: memory is managed in fixed-size blocks called pages, and the simulator draws each one. In **concurrent** mode, the parent and child both write to their pages while the other runs. In **wait** mode, the parent sits idle ("waiting for child termination") until the child calls `exec()` and terminates, and only then resumes. The simulator also shows that after `fork()` the child's pages start as the parent's: a page is copied only when one of them writes to it (**copy-on-write**), and `exec()` replaces all of the child's pages with the new program's.

```c
#include <stdio.h>
#include <unistd.h>

int main() {
    fork();
    printf("hi\n");
    return 0;
}
```

> [!question]- How many times does this program print `hi`?
> **Twice** (assuming the fork succeeds). `fork()` creates a child that continues from the same point, so both the parent and the child execute the `printf`. With two `fork()` calls in a row it would be 4: each call doubles the number of processes.

### A tree of processes in Linux

The first userspace process on Linux has PID 1 and takes the **init** role. The slide's example uses **`systemd`**, a common init implementation, as the root of the userspace process tree:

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

### Process termination

A process executes its last statement and then asks the operating system to delete it with **`exit()`**. In C, `exit()` is a library function for **normal** termination: it flushes the `stdio` buffers and runs cleanup, then makes the system call that ends the process. The operating system **deallocates the process's resources**.

A parent may also terminate its children. Reasons include:

- the child has **exceeded its allocated resources**;
- the **task** assigned to the child is **no longer required**;
- the **parent is exiting**, and the operating system does not allow a child to continue if its parent terminates.

> [!warning] The slide's `abort()` is not how a parent ends a child
> The slide says the parent uses "the `abort()` system call". Take that as a generic label. In C, [`abort()`](https://man7.org/linux/man-pages/man3/abort.3.html) raises the `SIGABRT` signal in the **calling** process itself and normally makes **it** terminate abnormally; it can't target a child. On UNIX and Linux, a parent (or any process allowed to signal the child) sends the child a termination request with [`kill(child_pid, SIGTERM)`](https://man7.org/linux/man-pages/man2/kill.2.html), which the child can handle or ignore. For exam questions, remember: `exit()` = a process ends itself normally; terminating a child = a request from the parent.

Some operating systems do not allow a child to exist if its parent has terminated: when a process terminates, all its children must also be terminated. This is **cascading termination**: all children, grandchildren and so on are terminated, and the termination is **initiated by the operating system**.

**Zombies and orphans (textbook addition).** UNIX and Linux don't use cascading termination by default: a child isn't terminated just because its parent exits. The sheet asks what they do instead:

- When a child terminates, its resources are freed, but its process-table entry (with its exit status) stays until the parent collects that status with `wait()` (see [`waitpid(2)`](https://man7.org/linux/man-pages/man2/waitpid.2.html)). Until then the child is a **zombie**. Under this normal reaping, every child is a zombie at least briefly. The exception: a parent that explicitly sets `SIGCHLD` to be ignored (or uses the `SA_NOCLDWAIT` flag) tells Linux to reap its children automatically, so they don't remain zombies.
- A child whose parent terminates while the child is **still alive** becomes an **orphan**. That includes children that are ready or waiting. Linux reparents it to the nearest living ancestor marked as a "subreaper", or, if there is none, to pid 1 (`init`, which is `systemd` on the slides' system). The new parent reaps it when it terminates, so its exit status is collected and its process-table entry is released.

---

## 11. Interprocess communication

Processes in a system may be **independent** or **cooperating**. A **cooperating process** can affect or be affected by other processes, for example by sharing data. Cooperating processes need **interprocess communication (IPC)**, and there are two models:

(a) Shared memory: both processes map the same region into their address spaces.

```mermaid
flowchart LR
    A1["process A"] -->|write| SH["shared memory"] -->|read| B1["process B"]
```

(b) Message passing: the kernel holds the messages in a queue.

```mermaid
flowchart LR
    A2["process A"] -->|"send(m)"| Q["message queue<br/>in the kernel"] -->|"receive(m)"| B2["process B"]
```

**Shared memory**: a region of memory is shared among the processes that wish to communicate.

- The communication is **under the control of the user processes, not the operating system**. The operating system helps set up the shared region with system calls; after that, reading and writing it are ordinary memory accesses that don't go through the kernel.
- The major issue is providing a mechanism that lets the user processes **synchronize** their actions when they access the shared memory. Synchronization is covered in detail later in the course (the textbook's Chapters 6 and 7).

**Message passing** is covered in section 15, which also compares the two models. The processes don't touch each other's memory; the kernel carries each message.

---

## 12. Producer-consumer problem

The **producer-consumer problem** is the standard example of cooperating processes: a **producer** process produces information that a **consumer** process consumes, through a shared buffer. There are two variations:

| | Unbounded buffer | Bounded buffer |
|---|---|---|
| Buffer size | no practical limit | fixed size |
| Producer | **never waits** | must wait if the buffer is **full** |
| Consumer | waits if there is nothing to consume | waits if there is nothing to consume |

### A first attempt: a straight array

The slides first try a bounded buffer of 5 slots, with `in` (the next slot to write) and `out` (the next slot to read) both starting at 0. Treat it as teaching code: it shows the logic of the two routines, not a working concurrent program (two real processes would also need the buffer in shared memory, and synchronization).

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

The slide starts `count` at 4, but its trace begins with an empty buffer, so `count` must start at **0**. Trace it, as the slides do, up to the snapshot `_ _ 8 9 7`:

| Step | Who | Check | Buffer | `in` | `out` | `count` |
|---|---|---|---|---|---|---|
| 1 | consumer | `isEmpty()` true: waits | `_ _ _ _ _` | 0 | 0 | 0 |
| 2 | producer puts 2 | `isFull()` false | `2 _ _ _ _` | 1 | 0 | 1 |
| 3 | producer puts 5, 8, 9, 7 | `isFull()` false each time | `2 5 8 9 7` | 5 | 0 | 5 |
| 4 | producer | `isFull()` true: waits | `2 5 8 9 7` | 5 | 0 | 5 |
| 5 | consumer takes 2 | `isEmpty()` false | `_ 5 8 9 7` | 5 | 1 | 4 |
| 6 | consumer takes 5 | `isEmpty()` false | `_ _ 8 9 7` | 5 | 2 | 3 |
| 7 | producer | `isFull()` false, writes `buffer[5]` | **out of bounds** | | | |

> [!danger] The straight array runs off its end
> After two items are consumed, `count` is 3, so the producer is allowed to write, but `in` is already 5: `buffer[5]` is past the end of a 5-element array. Slots 0 and 1 are free, yet nothing ever reuses them. The fix is a **circular buffer**: wrap the index back to 0 with `% BUFFER_SIZE`.

---

## 13. The circular buffer

Making `in` and `out` wrap around turns the array into a ring, so freed slots are reused. The slides' producer and consumer, with a shared `counter` of full slots, are textbook pseudocode (an item type, `true`, and a "produce" step that are left abstract):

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

> [!warning] Update `counter` after the buffer, not before
> The slides put `counter++` **before** `buffer[in] = next_produced`, and `counter--` **before** reading `buffer[out]`. In the textbook's model, where each statement takes effect in the order written, that order lets the consumer see `counter > 0` and read a slot the producer hasn't written yet, or lets the producer see a free slot and overwrite an item the consumer hasn't read yet. The code above follows the textbook: touch the buffer first, then announce it through `counter`.
>
> That fixes the early announcement in this model. Real compilers and CPUs may reorder memory accesses, and the lost update on `counter` is still possible (section 14). A working implementation needs indivisible (atomic) updates and a guarantee that the buffer write is visible before the new count. Making `counter++` atomic by itself gives no such guarantee for the buffer. Lectures 5 to 7 cover these requirements.

The slides' simulator shows a circular buffer in the state `out = 1`, `in = 4`, `count = 3` (`count` is the simulator's name for `counter`), holding 99, 55 and 12 in slots 1 to 3:

| idx 0 | idx 1 | idx 2 | idx 3 | idx 4 |
|---|---|---|---|---|
| | 99 | 55 | 12 | |

> [!question]- From that state, the producer adds two items, A then B. Where do they go, and what are `in` and `count` afterwards?
> A goes to slot **4**, and `in = (4 + 1) % 5 = 0`. B goes to slot **0**, and `in = 1`. Now `count = 5`, so the buffer is full and the next producer call waits. The wrap from slot 4 to slot 0 is exactly what the straight array couldn't do.

### Without a counter (textbook addition)

The textbook's first version of the circular buffer has no `counter` at all; it tells empty from full with `in` and `out` alone:

- the buffer is **empty** when `in == out`;
- the buffer is **full** when `((in + 1) % BUFFER_SIZE) == out`.

The catch is that this version can hold at most **`BUFFER_SIZE - 1`** items at the same time: if it filled the last free slot, `in` would catch up with `out`, and "full" would look exactly like "empty". (Every slot still gets used over time, as the indexes wrap; one is just always empty.) Adding `counter` is what lets all `BUFFER_SIZE` slots be full at once, at the cost of the shared variable discussed next.

---

## 14. Race condition

Each routine is correct on its own, but run concurrently they can corrupt `counter`. The textbook models `counter++` and `counter--` as three machine-level steps each, load, modify, store (a real compiler may emit different instructions, but any version that loads, changes and stores separately has the same problem):

```text
counter++:                        counter--:
  register1 = counter               register2 = counter
  register1 = register1 + 1         register2 = register2 - 1
  counter = register1               counter = register2
```

The CPU can switch between the producer and the consumer **between any two steps**. Look at the arithmetic on `counter` alone, starting from `counter = 5` and assuming the buffer has room for another item (the 5-slot buffer above would be full at 5, so take this as an isolated trace of the counter). One item produced and one consumed should leave 5. But consider this interleaving:

| Step | Who | Instruction | `register1` | `register2` | `counter` |
|---|---|---|---|---|---|
| S0 | producer | `register1 = counter` | 5 | | 5 |
| S1 | producer | `register1 = register1 + 1` | 6 | | 5 |
| S2 | consumer | `register2 = counter` | 6 | 5 | 5 |
| S3 | consumer | `register2 = register2 - 1` | 6 | 4 | 5 |
| S4 | producer | `counter = register1` | 6 | 4 | **6** |
| S5 | consumer | `counter = register2` | 6 | 4 | **4** |

The final value is **4**, which is wrong. If S4 and S5 were swapped, it would be 6, also wrong. This is a **race condition**: several processes access and manipulate the same data concurrently, and the outcome depends on the particular order in which the accesses happen.

The slides' simulator reproduces it on a buffer that already holds two items (`count = 2`, its name for `counter`):

| Step | Who | Action | Producer R | Consumer R | `count` |
|---|---|---|---|---|---|
| 1 | consumer | load `count` | | 2 | 2 |
| 2 | producer | load `count` | 2 | 2 | 2 |
| 3 | producer | increment | 3 | 2 | 2 |
| 4 | producer | store | 3 | 2 | **3** |
| 5 | consumer | decrement its loaded value | 3 | 1 | 3 |
| 6 | consumer | store | 3 | 1 | **1** |

After one produce and one consume, `count` should be **2** (2 initially, plus 1, minus 1), but it is **1**: the consumer's stale copy overwrote the producer's update. Making each update to `counter` indivisible prevents this particular lost update. Section 13 explains the extra ordering requirement for the buffer.

> [!tip] Spotting a race
> Look for a shared variable that two processes **read, modify and write back**. If one process can read it between the other's read and write, an update can be lost.

---

## 15. IPC: message passing

With **message passing**, processes communicate with each other **without resorting to shared variables**. The IPC facility provides two operations:

- `send(message)`
- `receive(message)`

The message size is either **fixed** or **variable**.

In the kernel-based model of section 11, the kernel carries each message, so each `send` and `receive` is usually a system call. Because the processes don't need common memory, they don't even need to be on the same machine, which is why message passing is **easier to implement in a distributed system** (processes on different computers connected by a network).

| | Shared memory | Message passing |
|---|---|---|
| Setup | system calls create and attach the shared region | a communication channel is set up |
| Each exchange | ordinary memory reads and writes, without the kernel | usually a system call per `send` or `receive` |
| Speed | fast for large or frequent exchanges | slower per exchange (kernel crossing, copying) |
| Coordination | processes must synchronize themselves, or races on shared data occur | no shared variables to race on, though processes still coordinate (for example, `receive` waits for a message) |
| Across machines | needs common memory, so one machine | works over a network |

---

## Cheat sheet

- **Process** = program in execution (active); **program** = executable file on disk (passive). Parts: **text** (code), **data** (globals; C splits initialized from uninitialized, which start at 0), **heap** (`malloc`), **stack** (locals, parameters, return addresses; in the classic layout grows from high to low memory toward the heap), plus PC and registers.
- **States** (five-state model): new, ready, running, waiting, terminated. Preempting interrupt or time slice: running → ready. Blocking I/O or event: running → waiting. Completion: waiting → **ready**. Dispatch (the only exit from ready): ready → running. At most one running process per logical CPU.
- **PCB** (task control block): state, pid, PC, registers, scheduling info, memory limits, accounting, I/O status/open files; it lets a stopped process resume. Linux: `task_struct`, kept in a doubly linked list; `current` points to the running one.
- **Threads**: several PCs in one process; threads share code, data, files and each has its own registers, stack, PC.
- **Schedulers**: short-term (CPU scheduler, ms, ready → CPU), long-term (job scheduler, disk → ready queue, controls the **degree of multiprogramming** = processes in memory; the test bank's "1" is really the running count), medium-term (**swapping**, lowers the degree).
- **Queues**: ready queue, wait (device) queues, linked lists of PCBs with separate head and tail pointers. Leaving the CPU: blocking I/O request, time slice expired, creating a child and waiting for it, waiting for an interrupt; all return to the ready queue.
- **Context switch**: save old state into its PCB (P0 → PCB0), load new state from its PCB (PCB1); pure overhead (no user process advances), longer with a bigger PCB.
- **`fork()`**: creates a child copy; returns 0 in the child, child's pid in the parent, < 0 on error. **`exec()`**: replaces the memory with a new program, never returns on success (doesn't create a process); `execlp(path, argv0, ..., (char *)NULL)`. **`wait()`**: parent blocks until a child ends. **`exit()`**: normal self-termination. Parent ends a child with a request such as `kill(pid, SIGTERM)` (the slides call it `abort()`; C's `abort()` ends the caller). Cascading termination: children die with the parent (OS-initiated; not UNIX/Linux by default).
- **Zombie**: terminated child whose status is still waiting to be collected. **Orphan**: live child whose parent terminated. On Linux, a subreaper or pid 1 adopts it and reaps it after it exits.
- **IPC**: shared memory (fast, controlled by user processes, needs synchronization, no kernel per access) vs message passing (`send`/`receive`, usually a system call each, no shared variables, easier for distributed systems).
- **Bounded buffer**: circular index `in = (in + 1) % BUFFER_SIZE`. With `counter`: full when `counter == BUFFER_SIZE`, empty when `counter == 0`. Without it: empty `in == out`, full `(in + 1) % BUFFER_SIZE == out` (at most `BUFFER_SIZE - 1` items at once).
- **Race condition**: `counter++`/`counter--` modeled as load, modify, store; interleaving them loses an update (5 → 4 or 6). Updating `counter` after the buffer avoids early announcement but isn't synchronization.

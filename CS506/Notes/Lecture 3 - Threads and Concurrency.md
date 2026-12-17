---
tags: [cs506, c, threads, concurrency, parallelism, pthreads, multithreading-models, thread-pools]
course: "CS506"
lecture: 3
date: 2026-12-15
source: "Lecture 3 Threads and Concurrency.pdf"
---
# Lecture 3: Threads and Concurrency

> [!summary] One-line version
> A **thread** is one flow of execution inside a process. Threads share the process's code, data, and open files, and each has its own registers, program counter, and stack. On one logical CPU, threads can take turns (**concurrency**). With multiple logical CPUs, they can execute simultaneously (**parallelism**). The mapping from user threads to **kernel threads** affects which threads can keep running when one blocks.

Previous: [[Lecture 2 - Processes]] · Next: [[Lecture 4 - CPU Scheduling]]

> [!info] Where the material comes from
> The sections follow the slides (Chapter 4 of the textbook), and the quiz covers practice sheet questions 1 to 33. The slides' C++ examples are rewritten in C with POSIX threads (Pthreads), and each simulator screenshot is described in words or a table. Additions cover the Pthreads calls and error handling, logical CPUs, thread-library implementations and CPU affinity, and are marked in place along with slide corrections.

---

## 1. Why threads?

Most modern applications are **multithreaded**: one running application does several jobs at once, and each job is a separate **thread** running inside the application. A typical example has one thread for each of these:

- updating the display,
- fetching data,
- spell checking,
- answering a network request.

You could get the same effect with several processes, as in [[Lecture 2 - Processes]]. The problem is cost. **Process creation is heavy-weight**: the operating system has to build a new PCB and a **separate address space** for the new process. `fork()` doesn't copy all of the parent's memory up front (most systems use [[Lecture 2 - Processes#Process creation|copy-on-write]], copying a page only when one process writes to it), but the new address space and its bookkeeping still have to be set up, and a child that calls `exec` then has a whole new program loaded into it. **Thread creation is light-weight**: a new thread lives inside an existing process and reuses its address space, so the system only has to set up a stack and a register set for it. This is why threads are sometimes called **lightweight processes**.

Threads can also **simplify code** (each job is written as a plain sequential function instead of one big loop that juggles every job) and **increase efficiency** (a job that waits doesn't stop the others). Operating system **kernels are generally multithreaded** too: the kernel runs several threads of its own, each doing a different job such as managing devices or memory.

---

## 2. Single-threaded and multithreaded processes

[[Lecture 2 - Processes#5. Threads|Lecture 2]] introduced the idea: a process with one program counter does one thing at a time, and a process with several program counters has several **threads** of control. The slide's figure shows what the threads share and what each one owns:

| | Single-threaded process | Multithreaded process (3 threads) |
|---|---|---|
| Shared by the whole process | code, data, files | **code, data, files** (one copy, used by every thread) |
| Per thread | one set of registers, one PC, one stack | **each** thread has its own registers, PC and stack |
| Threads of execution | 1 | 3 |

Why does each thread need its own copy of these three?

- **Program counter**: each thread is at a different place in the code.
- **Registers**: each thread is in the middle of its own calculation, so its working values can't be overwritten by another thread's.
- **Stack**: each thread calls its own functions, so it needs its own chain of local variables, parameters and return addresses.

Everything else belongs to the process and is shared: the **code** (text section), the **data** section with global variables (and the heap, so memory one thread gets from `malloc` can be used by the others), and the **open files**. Sharing is what makes threads cheap to create and easy to connect: a global variable written by one thread can be read by another with no IPC at all.

The stacks are per thread, but they still sit inside the one shared address space. So a thread's local variables are private only by name: if a thread hands another thread a pointer to one of its locals, the other thread can read and write that variable through the pointer. That is safe only while the variable still exists (its function hasn't returned) and when the two threads don't use it at the same time, for example because the owner waits for the other thread to finish (section 3's `pthread_join`) before it touches the variable again.

> [!tip] One house, several workers
> Think of the process as a workshop and the threads as workers in it. They all use the same tools and materials (code, data, files), but each worker has their own notebook open at their own page (stack and registers) and their own current step (PC).

---

## 3. A first multithreaded program

The slides start with a program that splits two jobs between two threads: one computes the sum of the numbers 0 to 999, the other computes their average, and the main thread waits for both. The slides write it in C++ with `std::thread`; here it is in C with **POSIX threads (Pthreads)**, the thread library this course uses (section 12):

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

Compile it with `-pthread` (for example `cc -std=c11 -Wall -pthread threads.c`). The calls it uses (textbook addition):

| Call | What it does |
|---|---|
| `pthread_create(&tid, attr, func, arg)` | Starts a new thread that runs `func(arg)` and stores its id in `tid`. `attr` chooses the thread's attributes; `NULL` means the defaults. |
| `pthread_join(tid, &result)` | The calling thread waits until thread `tid` finishes (the thread version of `waitpid`). Pass `NULL` if you don't need the thread's return value. |
| `pthread_attr_init(&attr)` | Fills an attributes object with the default settings, so you can change one setting (section 14 uses it) before passing it to `pthread_create`. |

A thread function always has the shape `void *func(void *arg)`: it takes one pointer (any data you want to pass in) and returns one pointer (any result you want to pass back).

Error numbers need a word here. Most system calls, such as `fork()` in [[Lecture 2 - Processes#Process creation|Lecture 2]], report failure by returning -1 and storing an **error number** (a code such as `EAGAIN`, "resource temporarily unavailable") in the variable **`errno`**; `perror("msg")` prints `msg` followed by the text for the current `errno`. The Pthreads functions work differently: they **return 0 on success and the error number itself on failure**, and they don't set `errno`. That is why the code saves the return value in `err` and turns it into text with `strerror(err)`, which returns the message for any error number, instead of calling `perror`.

### Why the output changes from run to run

The value of each line is always the same: `0 + 1 + … + 999 = 499500`, and `499500 / 1000 = 499` (integer division). The **order** of the lines is not. A new thread can start running as soon as it is created, even before `pthread_create` has returned to `main`: the sum thread may print, or even finish, before `main` creates the average thread. From then on the scheduler decides which of the three threads (main, the sum thread and the average thread) runs when. So the first three lines can come out in any of the 3! = 6 orders, for example:

```text
Main thread waiting for child threads...
Average = 499
Sum = 499500
All threads done!
```

Only the last line is fixed: main prints it after **both** `pthread_join` calls have returned, so both threads have already printed. That is the only ordering guarantee in this program, and it comes from the joins.

The joins also keep the program correct. Returning from `main` ends the **whole process**, including any thread that is still running. Without the two `pthread_join` calls, `main` could print its lines and return before a worker has printed, and that worker's line would never appear.

The slides' screenshots show the same thing with the C++ version: five runs of the same program give five different outputs. Their program also prints a label such as `sum thread:` and builds each line from several `<<` pieces, and pieces from different threads sometimes land **in the middle of each other's lines**, as in `Sum = Average = 499500` followed by `499` on the next line. Each `<<` is a separate output call, and another thread can print between two of them. In C, each `printf` call writes its whole text as one unit (POSIX locks the output stream for the length of the call), so printing a full line with one call keeps lines intact, but the order of the lines still varies.

> [!note] The slide's code and its output don't match
> The slide's code loops `for (int i = 0; i < 10; i++)`, which would print `Sum = 45` and `Average = 4`. The screenshots show `499500` and `499`, which is the sum of 0 to 999, and the `sum thread:` labels aren't in the code either. The C version above loops to 1000 so it matches the screenshots' values.

---

## 4. Sequential, concurrent and parallel: the PCB/TCB simulator

The slides compare three ways to run the same five tasks in a simulator. Each thread is described by a **TCB (thread control block)**, the per-thread record that holds its thread id (TID), state and stack, the same way a PCB describes a process.

| Tab | What runs the tasks | What the screenshot shows |
|---|---|---|
| **Single-threaded** (sequential, multiple PCBs) | five separate single-threaded processes, PCB 1 to PCB 5 (PID 1000, 1001, …), each with its own 4 MB stack | Task 1 is complete, Task 2 is part done, Tasks 3 to 5 haven't started. PCB 1 is Finished, PCB 2 is Running, the rest are Ready. The tasks run **one after another**. |
| **Multithreading-Concurrent** (single core) | **one** process (one shared PCB, PID 2000, with shared Text, Data and Files) and five threads, TCB 1 to TCB 5 (TID 3000 to 3004), each with its own stack address (0x7FF0 to 0x7FF4) | All five tasks have made **a little** progress. Only TCB 3 is Running; the other four are Ready. The single core **switches between the threads**. |
| **Multithreading-Parallel** (multicore) | the same process and five threads | All five tasks are complete and all five TCBs are Finished, with a total time of 3.07 seconds. The tab models each thread running on its own core **at the same time**. |

The first two screenshots are taken **in the middle of a run**, and the third **after the run has finished**. Only the parallel tab shows a total time, so the screenshots show how the tasks progress in each mode, not which mode is faster by how much.

Read the three tabs in order:

1. **Sequential**: one task must finish before the next starts, and each task costs a full process (its own PCB and address space).
2. **Concurrent**: one process, five threads, one core (one logical CPU, defined in section 10). Only one thread runs at any moment, but the scheduler switches between them so quickly that all five move forward together.
3. **Parallel**: the same five threads on a multicore machine. Several threads really run at the same instant, so a job like this can finish sooner.

The words *concurrent* and *parallel* have exact definitions, given in section 10. The simulator assumes one core per thread in the parallel tab; a real machine with fewer logical CPUs than threads would still have to take turns on each one.

> [!question]- In the concurrent tab, how many threads can be in the Running state at the same moment, and why?
> One. The tab models a single core that runs one thread at a time (one logical CPU); the other four TCBs wait in the Ready state until the scheduler switches to them.

---

## 5. Multithreaded server architecture

A web server receives requests from many clients. The slides assume a server that handles each request with **blocking** calls: reading the request, reading a file and sending the reply each make the thread wait until the operation is done. If such a server ran as a **single-threaded process**, it could service only **one client at a time**: while it handles one request, every other client waits, and a busy server would make them wait a very long time.

(That limit belongs to the blocking design, not to every single-threaded server. A single-threaded server built around an **event loop** with nonblocking calls can keep many requests in progress at once, switching to whichever one is ready. That design is beyond this lecture; the slides' answer to the problem is threads.)

A multithreaded server works like this:

```mermaid
flowchart LR
    C["client"] -->|"(1) request"| S["server"]
    S -->|"(2) create new thread<br/>to service the request"| T["thread"]
    S -->|"(3) resume listening for<br/>additional client requests"| S
```

1. A client sends a **request**.
2. The server **creates a new thread** to service that request.
3. The server itself goes straight back to **listening** for more requests.

The new thread does the slow work (reading files, building the reply) while the server's main thread is free to accept the next client. Each request gets its own thread, not its own process, so starting one is cheap. Section 16 improves on this design with a thread pool.

---

## 6. Benefits of multithreading

The slides list four benefits:

| Benefit | Meaning | Example |
|---|---|---|
| **Responsiveness** | The program can keep running even if part of it is blocked or busy, which matters most for user interfaces. | A text editor's user-interface thread keeps reacting to typing while another thread saves the file. |
| **Resource sharing** | Threads share the resources of their process automatically, which is easier than setting up shared memory or message passing between processes. | Two threads read the same global array with no IPC calls. |
| **Economy** | Creating a thread is cheaper than creating a process, and switching between threads has lower overhead than a process context switch. | Section 1: a thread needs only a stack and registers, not a separate address space. |
| **Scalability** | A multithreaded process can take advantage of **multicore** architectures. A single-threaded process runs on only one core at a time, however many cores the machine has. | Four threads can run on four cores at once (section 9). |

Why is a thread switch cheaper? Switching between two threads of the **same** process keeps the same address space, the same open files and the same PCB; only the registers, PC and stack pointer change. A process [[Lecture 2 - Processes#9. Context switch|context switch]] also has to switch to the other process's address space.

> [!warning] Harder debugging is a cost, not a benefit
> Exam options sometimes slip "increased complexity" or "harder debugging" into a list of benefits. Multithreaded programs are harder to test and debug (section 7), so that is one of the challenges of multithreading, never one of its benefits.

---

## 7. Multicore programming: the challenges

Multicore (several cores on one chip) and multiprocessor systems put pressure on programmers: the hardware can run several threads at once, but only if the program is written to give it several threads of useful work. The challenges are:

| Challenge | The question you must answer |
|---|---|
| **Dividing activities** | Which parts of the application are separate tasks that can run in parallel? |
| **Data splitting** | Can the data be divided so that each task works on its own part, on its own core? |
| **Balance** | Does each task do about the same amount of work? A tiny task isn't worth a core of its own, and the whole job finishes only when the slowest task does. |
| **Data dependency** | Does one task need data that another task produces? If so, the tasks must be ordered or **synchronized** so that the data is read only when it is ready. |
| **Testing and debugging** | With many possible execution orders (section 3), a bug may show up in only some runs, which makes it hard to reproduce and fix. |

Notice what is **not** on the list: getting enough cores. The hardware already provides the cores; the challenges are all about how the program is designed to use them.

The next two sections show the first three challenges with the slides' code.

---

## 8. Dividing activities: threads versus processes

**Dividing activities** means finding the independent jobs in a program. In the slides' example the two jobs are computing the sum and computing the average. The slides divide them two ways.

**With threads** (the program from section 3): `main` creates two threads in the same process with `pthread_create`, and waits for them with `pthread_join`.

**With processes**: `main` creates two child processes with `fork()`. Each child calls `execl` to become a separate program, `sum_program` or `avg_program`, and the parent waits for both with `waitpid`. Here is the parent, in C (the slides write it in C++, and the error handling is ours):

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

The two child programs are ordinary separate programs, compiled to the executables `sum_program` and `avg_program`. The first is:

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

`avg_program` is the same, except that it prints `Average = %d` with `sum / 1000`. (As in section 3, the slides' loops stop at 10; these loop to 1000 to match the outputs the slides show.)

The slide's version doesn't check whether `fork()` failed or how the children ended. The details our parent code adds:

- **`waitpid(pid, &status, 0)` waits for one specific child**, the one whose PID `fork()` returned to the parent. That is why the parent saves `child1` and `child2`. Plain `wait()` from [[Lecture 2 - Processes#Process termination|Lecture 2]] can collect the exit status of any child. This is called **reaping**. Under normal reaping, the finished child stays a zombie until then.
- **`status` says how the child ended.** `WIFEXITED(status)` is true if the child returned from `main` or called `exit` or `_exit`. Then `WEXITSTATUS(status)` gives its exit status (0 means success). `WIFSIGNALED(status)` is true if a signal killed the child, and `WTERMSIG(status)` gives that signal's number.
- **`EINTR` means "try again".** If a signal arrives while the parent is blocked in `waitpid`, the call can return -1 with `errno` set to `EINTR` before the child has ended. The loop simply waits again.
- **Every child is reaped, even on failure.** The parent waits for **both** children before deciding whether the run failed, and if the second `fork()` fails it still reaps the first child before returning.
- **A failed `execl` ends the child with `_exit(127)`.** If `./avg_program` doesn't exist, `execl` returns, `perror` explains why, and `_exit` ends the child without flushing the parent's copied output buffers (as in [[Lecture 2 - Processes#Process creation|Lecture 2]]). The parent then sees exit status 127 (the number shells use for "command not found") and reports the failure.

`execl` takes a **path name**. `"./avg_program"` means the file `avg_program` in the current directory. Lecture 2's `execlp` searches the directories in `PATH` when the name contains no `/`, so `execlp("ls", "ls", (char *)NULL)` runs the first executable `ls` it finds there. Both take the new program's `argv[0]` and its other arguments next, ending with `(char *)NULL`.

Comparing the two designs:

| | Two threads | Two child processes |
|---|---|---|
| Creating a worker | `pthread_create` (cheap) | `fork()` plus `execl` (a new process with its own address space, then a new program loaded into it) |
| Memory | one address space, shared by both threads | each process has its own address space |
| Sharing results | write a shared variable | needs IPC (shared memory or message passing) |
| Waiting for the worker | `pthread_join` | `waitpid` |
| If one worker crashes | the **whole process** usually ends, including the other thread | the other process keeps running |

The last row is the price of sharing. A fatal error in one thread, such as a segmentation fault from a bad pointer, normally terminates the **entire process**: the error happened in the address space that every thread uses, and on POSIX systems the signal it raises ends the whole process by default. Separate processes have separate address spaces, so one crashing child doesn't take the other down; the parent learns about the crash from `WIFSIGNALED(status)`.

---

## 9. Data splitting and balance

**Data splitting** divides the data, not the jobs: every thread runs the **same** code on **its own part** of the data. The slides split an array of 1000 integers between four threads:

| Thread | Elements |
|---|---|
| Thread 1 | `data[0..249]` |
| Thread 2 | `data[250..499]` |
| Thread 3 | `data[500..749]` |
| Thread 4 | `data[750..999]` |

Each part has 250 elements, so the work is **balanced**: no thread finishes long before the others and then sits idle.

Here is a complete C version (ours, not the slides') that sums the array this way. The threads are numbered from 0, as array indexes are:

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

It always prints the same thing, whatever order the threads run in:

```text
Thread 0: data[0..249] sum = 31125
Thread 1: data[250..499] sum = 93625
Thread 2: data[500..749] sum = 156125
Thread 3: data[750..999] sum = 218625
Total = 499500
```

Three details make the result safe and repeatable, and each one answers a challenge from section 7:

- **No data dependency between the threads**: each thread reads only its own range and writes only its own slot `partial[id]`, so no two threads ever write the same variable.
- **The one real dependency is handled by waiting**: the total needs all four partial sums, so `main` reads `partial[i]` only after `pthread_join(threads[i], ...)` has returned. Only `main` prints, and it prints in a fixed order.
- **Each thread gets its own argument**: `&ids[i]` points to a separate array element for each thread. `main` stores `ids[i] = i` **before** it calls `pthread_create`, so the value is already there when the new thread reads it, and nobody changes it afterwards. The `ids` array is a local of `main`, so it exists until `main` returns, which is after all four joins: every thread's pointer stays valid for as long as the thread can use it.

Passing `&i` instead breaks both of those rules:

```c
for (int i = 0; i < NUM_THREADS; i++)
    pthread_create(&threads[i], NULL, sum_chunk, &i);   /* wrong: &i, not &ids[i] */
```

- All four threads get the address of the **same** variable. The worker reads `*(int *)arg` and `main` updates `i`, with no synchronization to order those accesses. That is a **data race**, even if the threads take turns on a single logical CPU. In C the behavior is undefined. One possible symptom is two workers getting the same id, so they sum the same quarter and skip another.
- `i` is declared in the `for` statement, so it **stops existing when the loop ends**. A thread that starts late may dereference its pointer after that, when it points to a variable that no longer exists (a **dangling pointer**).

The same rule applies to any pointer you pass to a thread: the object must stay alive for as long as the thread may use it, and it must not be changed while the thread reads it unless the two threads are synchronized.

Here is a different size to trace by hand. Suppose `N` is 100 and `NUM_THREADS` is 5, so `CHUNK = 100 / 5 = 20`, and `data[i] = i` as before.

> [!question]- Trace it: with N = 100 and 5 threads, which indexes does the thread with `id = 3` add, and what is its partial sum?
> `start = 3 × 20 = 60` and `end = 60 + 20 = 80`, so it adds `data[60]` to `data[79]`, that is 60 + 61 + … + 79. There are 20 terms averaging (60 + 79) / 2 = 69.5, so the sum is 20 × 69.5 = 1390.

---

## 10. Concurrency versus parallelism

The slides define the two terms carefully, and the difference is a favorite exam question:

- **Concurrency** lets **more than one task make progress** over the same period. On **one logical CPU**, the **scheduler** switches between the tasks so each can move forward over time.
- **Parallelism** means **more than one task executes simultaneously**. Running multiple OS threads at the same instant requires more than one logical CPU.

The operating system schedules threads onto **logical CPUs**, each of which can run at most one thread at a time. One processor chip can have several physical cores. A core with **hardware multithreading** (such as Intel's Hyper-Threading) can present multiple logical CPUs that share the core's execution units and caches. When the slides say "single core" or "single processor" in their timelines, they mean **one logical CPU**.

The slides' timelines show four threads, T1 to T4, both ways:

**Concurrent execution on a single-core system:**

| Time slot | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|
| single core | T1 | T2 | T3 | T4 | T1 | T2 | T3 | T4 | T1 |

**Parallelism on a multicore system (two cores):**

| Time slot | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| core 1 | T1 | T3 | T1 | T3 | T1 |
| core 2 | T2 | T4 | T2 | T4 | T2 |

On one core, the threads are **interleaved**: at every moment exactly one of them is running. In the two-core timeline, the four threads are split evenly, T1 and T3 on core 1 and T2 and T4 on core 2, so two threads run at every moment. Each core still interleaves its own two threads, so the multicore timeline shows parallelism **and** concurrency at once.

So the two ideas are **not** the same thing:

- You can have **concurrency without parallelism**: one logical CPU rapidly switching between two threads.
- You **can't** have **parallelism without more than one logical CPU**: on a single core without hardware multithreading, only one task executes at a time, however fast the switching is.

> [!tip] Juggling versus extra hands
> Concurrency is one juggler keeping several balls in the air: only one ball is in the hand at a time, but all of them keep moving. Parallelism is several jugglers, each catching a ball at the same moment.

---

## 11. Types of parallelism: data and task

There are two ways to share work between cores:

- **Data parallelism** distributes **subsets of the same data** across multiple cores and performs the **same operation** on each subset. Section 9's array sum is data parallelism: four threads run the same `sum_chunk` code on four different quarters of the array.
- **Task parallelism** distributes **threads** across cores, each thread performing a **unique operation**. The threads may work on the same data or on different data. Section 8's sum and average threads are task parallelism: two different operations on the same numbers.

**Data parallelism**: the data is split into four parts, and each core runs the same operation on one part.

```mermaid
flowchart TB
    D["data, split into 4 parts"] -->|"part 0"| C0["core 0"]
    D -->|"part 1"| C1["core 1"]
    D -->|"part 2"| C2["core 2"]
    D -->|"part 3"| C3["core 3"]
```

**Task parallelism**: the data stays whole, and each core runs a different task on it.

```mermaid
flowchart TB
    E["the whole data"] -->|"task A"| K0["core 0"]
    E -->|"task B"| K1["core 1"]
    E -->|"task C"| K2["core 2"]
    E -->|"task D"| K3["core 3"]
```

The difference is **what is split**: in data parallelism, the data is divided and the operation is the same; in task parallelism, the work is divided into different operations. Task parallelism does **not require** splitting the data. Its tasks may happen to use different data (one thread compresses a file while another checks the spelling of a document), but what makes it task parallelism is that the operations differ; dividing one data set into subsets is data parallelism's defining feature. The two can be combined in one program.

### The data parallelism simulator

The slides' simulator runs data parallelism on 12 data items (Data 0 to Data 11) with four threads, each drawn in its own color:

| Thread | Data items | State in the screenshot |
|---|---|---|
| Thread 0 (red) | Data 0, 1, 2 | 0 and 1 done (dark), 2 still in progress (light) |
| Thread 1 (blue) | Data 3, 4, 5 | 3 and 4 done, 5 in progress |
| Thread 2 (green) | Data 6, 7, 8 | 6 and 7 done, 8 in progress |
| Thread 3 (yellow) | Data 9, 10, 11 | 9 and 10 done, 11 in progress |

Each thread gets an equal, contiguous block of three items, exactly like the four ranges of section 9, and all four threads work through their blocks side by side.

---

## 12. User threads and kernel threads

So far "thread" has meant a thread your program creates. The operating system has its own threads too, so there are two levels:

- **User threads** are the threads a program creates and manages at user level, by calling a **thread library's API** (its set of functions, such as `pthread_create` and `pthread_join`). The three primary thread libraries are **POSIX Pthreads** (the standard thread API on UNIX-like systems such as Linux and macOS), **Windows threads** and **Java threads**.
- **Kernel threads** are supported and managed directly by the **kernel**: these are what the kernel's scheduler puts on a CPU. Virtually all general-purpose operating systems support kernel threads, including **Windows, Linux, Mac OS X, iOS and Android**.

In the slides' figure, user threads live in **user space** and kernel threads in **kernel space**, with a line between them. The user threads of a program run on the CPU only through kernel threads, and the next section is about how the two levels are connected.

"Managed at user level" describes how the **program** sees its threads: it calls library functions and never deals with kernel threads directly. It doesn't say how much the kernel is involved behind those functions. That depends on how the library and the operating system implement them.

### API versus implementation (textbook addition)

An API only says what each call does: `pthread_create` starts a new thread running a given function. It doesn't say how. A thread library can be implemented in two ways:

1. **Entirely in user space**, with no kernel support: all the library's code and data structures live in the process. Calling a library function such as "create a thread" is an ordinary function call, not a system call, so it is fast, but the kernel doesn't know these threads exist.
2. **As a kernel-level library** supported directly by the operating system: the code and data structures live in kernel space, and calling a library function usually means a system call into the kernel.

Real libraries often sit between the two. The Pthreads specification allows any implementation. On Linux, the Pthreads library is ordinary user-space code in the C library, but `pthread_create` makes a system call that asks the kernel for a new kernel thread, so every Pthread is scheduled by the kernel (the one-to-one model below). So a "user-level library" can still lean on the kernel, and a thread being scheduled by the kernel doesn't mean all of its library lives in the kernel.

---

## 13. Multithreading models

A **multithreading model** is the relationship between a program's user threads and the kernel threads that run them. The four models are **many-to-one**, **one-to-one**, **many-to-many** and the **two-level** model.

Why does the mapping matter? Three facts about kernel threads drive every trade-off below:

- **Only kernel threads get scheduled.** The kernel's scheduler puts kernel threads on logical CPUs; it knows nothing about user threads it can't see. So the number of kernel threads limits how many of a program's threads can run at the same instant.
- **Blocking happens to kernel threads.** When a thread makes a blocking system call, the kernel puts the kernel thread that made it to sleep, together with whatever user threads depend on it.
- **Kernel threads cost kernel resources.** Each one needs kernel memory (its own kernel stack and a control block) and scheduling work, so creating many of them is not free.

More kernel threads give more parallelism and less blocking; fewer kernel threads cost less. Each model picks a different point on that trade-off.

### Many-to-one

**Many user-level threads are mapped to a single kernel thread.** The thread library switches between the user threads inside the process, and the kernel sees only one schedulable thread.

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

This has two big limits:

- **One thread blocking causes all to block.** If one user thread makes a blocking system call (for example, a read that waits for the disk), the single kernel thread blocks, and with it every user thread of the process, even those with work to do.
- **No parallelism on a multicore system.** The kernel schedules the single kernel thread on one core at a time, so only one user thread can run at any moment. (The slide phrases this as "only one may be in the kernel at a time".)

**Few systems currently use this model.** The slides' examples are **Solaris Green Threads** (a thread library for Solaris, also used by early versions of Java) and **GNU Portable Threads**.

### One-to-one

**Each user-level thread maps to its own kernel thread**, so **creating a user-level thread creates a kernel thread**.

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

- It provides **more concurrency than many-to-one**: when one thread makes a blocking system call, only its own kernel thread blocks, and the kernel can run another thread meanwhile.
- The kernel can schedule the kernel threads on different cores, so the threads can run **in parallel**, as many at once as there are logical CPUs available.
- The cost: every user thread needs a kernel thread, and kernel threads take kernel memory and scheduling work, so the **number of threads per process is sometimes restricted** because of this overhead.

Examples: **Windows** and **Linux**. The Pthreads programs in this note run this way on Linux.

### Many-to-many

**Many user-level threads are multiplexed onto many kernel threads**, usually a **smaller or equal number** of kernel threads. The library assigns whichever user threads are ready to whichever kernel threads are free.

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

- It **allows the operating system to create a sufficient number of kernel threads**: enough to use the cores and to keep running when some threads block, without paying for one kernel thread per user thread.
- A program can create as many user threads as it likes. How many of them **run** at the same instant is capped twice: by the number of kernel threads that are runnable (not blocked) and have a user thread to run, and by the number of logical CPUs available. The other user threads are ready but waiting.
- Example: **Windows with the ThreadFiber package**. Otherwise the model is **not very common**, because it is hard to implement.

Why is it hard? Two schedulers have to cooperate. The library decides which user thread runs on which kernel thread, and the kernel decides which kernel thread runs on which CPU. When a kernel thread blocks in a system call, the kernel has to tell the library, so that the library can move its other ready user threads onto a kernel thread that can still run, or ask for another kernel thread. Getting that coordination right, and fast, is much more work than one-to-one, where the kernel alone does all the scheduling.

### Two-level model

The two-level model is **similar to many-to-many, except that it also allows a user thread to be bound to a kernel thread**. Most user threads are multiplexed as in many-to-many, but a thread that matters can have a kernel thread of its own.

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

User threads 1 to 4 share kernel threads 1 to 3 as in many-to-many; user thread 5 is **bound** to kernel thread 4, which only it uses, so it never waits for the library to give it a kernel thread.

### The four models side by side

| Model | User : kernel threads | One thread blocks | Parallel on multicore? | Main drawback | Examples |
|---|---|---|---|---|---|
| Many-to-one | many : 1 | **all** block | no | one blocking call stops every thread, and only one core is used | Solaris Green Threads, GNU Portable Threads |
| One-to-one | 1 : 1 | only that thread | yes | one kernel thread per user thread, so the thread count is sometimes restricted | Windows, Linux |
| Many-to-many | many : smaller or equal many | others keep running on the other kernel threads | yes, up to the runnable kernel threads and logical CPUs | hard to implement: the library and kernel must coordinate | Windows with ThreadFiber |
| Two-level | many-to-many plus bound threads | as many-to-many | yes, as many-to-many | as many-to-many, and each bound thread costs a kernel thread | none named in the slides |

> [!question]- A process has four user threads, and thread 2 makes a blocking read. Under which models can thread 3 keep running?
> Under one-to-one, many-to-many and two-level. Under many-to-one, thread 2's read blocks the only kernel thread, so threads 1, 3 and 4 are stuck until it returns.

---

## 14. Binding a thread to a CPU

The slides follow the two-level model with a Pthreads program that pins thread 0 to a specific CPU. It creates four threads; each prints which CPU it is running on, five times, one second apart. The slides write it in C++ and set the CPU after creating the thread:

```c
pthread_create(&threads[i], NULL, threadFunc, &ids[i]);
if (i == 0) {
    cpu_set_t cpuset;
    CPU_ZERO(&cpuset);        // empty set of CPUs
    CPU_SET(0, &cpuset);      // add CPU 0
    pthread_setaffinity_np(threads[i], sizeof(cpu_set_t), &cpuset);
}
```

A thread's **CPU affinity** is the set of logical CPUs (section 10) the scheduler may run it on. `CPU_ZERO` empties a set, `CPU_SET(0, &cpuset)` adds logical CPU 0 to it, and `pthread_setaffinity_np` makes that set the thread's affinity. A new thread starts with the affinity of the thread that created it, so threads 1 to 3 here keep `main`'s affinity, which normally allows every CPU the process may use.

Why pin a thread at all? The slides only say "run on a specific CPU"; the usual reason (an addition) is **cache reuse**. A running thread fills the caches of its core, such as the [[Lecture 1 - Introduction#Dual-core design|L1 cache inside each core]], with its data. If it runs on the same CPU next time, some of that data may still be there, so it can run faster. That is a likely gain, not a guarantee: other threads that run on the same CPU in between can push the data out of the cache. Pinning also has a cost, because thread 0 must wait for CPU 0 even when other CPUs are idle.

> [!warning] CPU affinity is not the two-level model's "bound"
> The slide puts this code under a "Two-level Model" title, but the two ideas only share the word *binding*. The two-level model binds a user thread to a **kernel thread**; CPU affinity restricts a thread to a set of **CPUs**. On Linux every Pthread already has its own kernel thread (one-to-one), and this code doesn't change that mapping.

> [!danger] The slide's code races with thread 0
> The affinity is set only after `pthread_create` returns. By then thread 0 may already be running, and it may print its first line, or more, from some other CPU. Putting the affinity into the thread's attributes before creating it avoids this race.

Here is the whole program in C with that fix (ours). `pthread_attr_init` fills an attributes object with the defaults, `pthread_attr_setaffinity_np` adds the CPU set to it, and `pthread_create` starts the thread with those attributes:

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

Things to know before you run it:

- **It is Linux-only.** The `_np` suffix means *non-portable*: these calls are GNU extensions, not standard Pthreads, and they need `#define _GNU_SOURCE` before the first `#include`. `sched_getcpu` is a GNU function too, and unlike the Pthreads calls it reports failure the `errno` way (section 3), so the code uses `perror`.
- **CPU 0 must be online and allowed.** In a container or a Linux *cpuset* that excludes CPU 0, the requested mask contains no usable CPU. Then `pthread_create` fails (typically with `EINVAL`) and the program reports it.
- **Cleanup on failure.** Whenever `pthread_attr_init` succeeded, the loop also runs `pthread_attr_destroy`, and after an error the program still joins the threads it already started before it returns.

If every call succeeds, thread 0 prints `running on CPU 0` all five times because its affinity contains only logical CPU 0. The other three can run on any logical CPU allowed by the affinity mask they inherit from `main`. The CPU number they read with `sched_getcpu` can change between iterations. Logical CPU 0 may be a whole core or one hardware thread of a core (section 10). The order of the lines varies between runs.

---

## 15. The thread models simulator

The slides' simulator creates five threads, T0 to T4, under three models side by side. The screenshot is taken in the middle of a run:

| Model | T0 | T1 | T2 | T3 | T4 | Running at once |
|---|---|---|---|---|---|---|
| One-to-one | Running | Running | Running | Running | Running | all 5 |
| Many-to-one | Finished | Running | Ready | Ready | Ready | 1 |
| Many-to-many | Finished | Finished | Running | Running | Ready | 2 |

- **One-to-one**: each thread has its own kernel thread, so all five run at once.
- **Many-to-one**: one kernel thread, so the threads run **one at a time**: T0 has finished, T1 is running, and T2 to T4 wait.
- **Many-to-many**: the five threads share a smaller number of kernel threads (two in this run), so two run at a time: T0 and T1 have finished, T2 and T3 are running, and T4 waits for a free kernel thread.

The simulator assumes a logical CPU for every kernel thread. On a real machine, being **runnable** (the thread has a kernel thread that isn't blocked) is not the same as **running**: only as many threads as there are logical CPUs available can run at the same instant, and the rest wait in the Ready state and take turns. Under one-to-one on a machine with 4 logical CPUs, at most 4 of the 5 threads would be running at any instant; under many-to-many with 2 kernel threads, at most 2, and only if 2 logical CPUs are free for them.

---

## 16. Thread pools

The multithreaded server of section 5 creates a new thread for every request. That has two costs: the time to create and later destroy each thread, and **no limit** on how many threads exist. A burst of requests could create so many threads that the system runs out of memory or CPU time.

A **thread pool** fixes both. The process **creates a number of threads in a pool** at startup, and they **wait for work**. When a request arrives, the server hands it to a free thread in the pool instead of creating one; when the thread finishes, it goes back to the pool and waits for the next request. If no thread is free, the request waits in a queue until one is. The advantages:

- **Servicing a request with an existing thread is usually slightly faster** than creating a new thread for it.
- The pool **limits the number of worker threads it manages** to the **size of the pool**.

Be precise about that second point. The cap applies to the **worker threads the pool manages**: the application may still have other threads of its own, such as the one that accepts requests. And a cap on threads is not a guarantee against overload: if requests arrive faster than the workers finish them, the queue of waiting requests keeps growing. What the pool does guarantee is that a burst of requests can't create an unlimited number of threads.

The pool has **two** benefits, not one: it saves creation time **and** limits the number of threads.

### The thread pool simulator

The slides compare running six tasks, T1 to T6, with and without a pool. Each screenshot has a Gantt chart: one row per task, with a bar from the moment the task started to the moment it finished.

| | Without a thread pool | With a thread pool (3 workers) |
|---|---|---|
| Threads | one new thread per task: the status line says `Threads: 6` | 3 worker threads, reused |
| When tasks start | T1 to T6 start one after another, each a little later than the one before | T1, T2 and T3 start at once. T3 finishes first and its worker takes T4; T2 finishes next and its worker takes T5; T1 finishes last and its worker takes T6. |
| Total time shown | 1.51 s | 2.18 s |
| The simulator's explanation | each task runs in its own thread; high overhead from creating many threads; execution is concurrent but less efficient | a fixed number of worker threads handle all tasks; threads are reused, so there is less creation overhead |

The charts illustrate **queueing**. The bars show different elapsed durations for the tasks in each run. For example, T1 lasts much longer than T2 without the pool and about as long as T2 with it. The totals (1.51 s and 2.18 s) alone cannot establish which approach would be faster for the same workload. That depends on factors such as the cost of creating a thread, the number of tasks arriving together, and the number of logical CPUs available.

What the charts do show is **waiting**. Without a pool, all six tasks are in progress together. With 3 workers, T4 to T6 sit in the queue until a worker is free, and each one starts at the exact moment an earlier task ends.

> [!question]- Trace it: a pool has 2 workers, and tasks T1 (4 s), T2 (2 s) and T3 (3 s) arrive at time 0 and are handed out in that order. When does T3 start, and when is all the work done?
> T1 and T2 start at once on the two workers. T2 ends at 2 s, so its worker takes T3, which runs from 2 s to 5 s; T1 ends at 4 s. All the work is done at 5 s, and T3 spent its first 2 s waiting in the queue.

---

## Cheat sheet

- **Thread**: one flow of execution inside a process (a "lightweight process"). Threads of one process **share code, data (globals, heap) and open files** in one address space; each has **its own registers, PC and stack**. Thread creation is light-weight; process creation is heavy-weight (a new PCB and a separate address space, usually copy-on-write). Kernels are multithreaded too.
- **Pthreads**: `pthread_create(&tid, attr, func, arg)` starts `void *func(void *)`; `pthread_join(tid, &result)` waits for it (the thread version of `waitpid`); `pthread_attr_init` sets default attributes (`NULL` = defaults). They return 0 or an error number (they don't set `errno`; print it with `strerror`). Compile with `-pthread`. Give each thread its own argument that outlives it (`&ids[i]`, never `&i`: that is a data race, and `i` stops existing when the loop ends).
- **Output order** of threads varies from run to run, and a thread can run before `pthread_create` returns. Anything printed after `pthread_join` comes after everything the joined thread printed. Returning from `main` ends every thread.
- **Multithreaded server**: (1) request, (2) create a thread to service it, (3) resume listening. A single-threaded server that uses blocking calls serves one client at a time.
- **Benefits**: responsiveness, resource sharing, economy, scalability. Harder debugging is a challenge, not a benefit.
- **Multicore challenges**: dividing activities, data splitting, balance, data dependency, testing and debugging (not "enough cores").
- **Threads vs processes**: threads share memory and communicate through variables, but a fatal error in one thread usually ends the whole process; processes need IPC but are isolated. `waitpid(pid, &status, 0)` waits for that child (retry on `EINTR`); `WIFEXITED`/`WEXITSTATUS` and `WIFSIGNALED`/`WTERMSIG` say how it ended. `execl` takes a path; `execlp` also searches `PATH`.
- **Concurrency**: more than one task making progress (possible on one logical CPU, via the scheduler). **Parallelism**: more than one task running simultaneously (needs more than one logical CPU). Parallelism implies concurrency; not the other way around.
- **Data parallelism**: same operation on different subsets of the same data. **Task parallelism**: different operations (threads) on different cores, on the same or different data; splitting the data isn't required.
- **User threads**: created and managed by the program through a thread library's API (Pthreads, Windows, Java); how much the kernel is involved depends on the library and OS. **Kernel threads**: managed by the kernel (Windows, Linux, Mac OS X, iOS, Android). A library is implemented in user space (plain function calls) or in the kernel (system calls), or a mix, like Linux Pthreads.
- **Models**: many-to-one (one blocks, all block; no parallelism; Solaris Green Threads, GNU Portable Threads), one-to-one (more concurrency, parallel; thread count sometimes limited; Windows, Linux), many-to-many (many onto a smaller or equal number of kernel threads; running threads capped by runnable kernel threads and logical CPUs; hard to implement; Windows ThreadFiber; rare), two-level (many-to-many plus user threads **bound** to their own kernel thread).
- **CPU affinity** (Linux `pthread_attr_setaffinity_np`, `sched_getcpu`): restricts a thread to a set of logical CPUs, usually for cache reuse (likely, not guaranteed). New threads inherit their creator's affinity. Not the same as two-level binding. Set it in the attributes before `pthread_create`; the CPU must be online and allowed.
- **Thread pool**: threads created in advance wait for work. Advantages: slightly faster servicing, and the number of worker threads is bounded by the pool size. Extra tasks wait in a queue, so a small pool can make tasks wait.

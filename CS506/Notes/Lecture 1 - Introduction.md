---
tags: [cs506, c, operating-systems, interrupts, storage-hierarchy, dual-mode, multiprocessors]
course: "CS506"
lecture: 1
date: 2026-12-14
source: "Lecture 1 Introduction.pdf"
---
# Lecture 1: Introduction

> [!summary] One-line version
> An operating system is the program that sits **between the user and the hardware**: it runs programs, makes the computer convenient to use, and **allocates the CPU, memory and I/O devices** fairly and efficiently. It stays in control through **interrupts** (devices and programs signal the CPU instead of being polled), **dual-mode operation** (user code can't run privileged instructions) and a **timer** (no program can keep the CPU forever).

Next: [[Lecture 2 - Processes]]

> [!info] Where the material comes from
> The sections follow the slides, and the quiz covers practice sheet questions 1 to 48. The note adds textbook details on the interrupt vector, DMA, tertiary storage, cores versus processors, and clustered systems where they come up. Additions and slide corrections are marked in place.

---

## 1. Computer system structure

A computer system can be split into **four components**, stacked from the machine up to the people who use it:

| Component | What it does | Examples |
|---|---|---|
| **Hardware** | Provides the basic computing resources | CPU, memory, I/O devices |
| **Operating system** | Controls and coordinates the use of the hardware among the various applications and users | Windows, Linux, macOS |
| **Application programs** | Define the ways the system's resources are used to solve the users' computing problems | Word processors, compilers, web browsers, database systems, video games |
| **Users** | Whoever uses the system | People, machines, other computers |

```mermaid
flowchart TB
    U["Users 1 … n"] --> A["System and application programs<br/>(compiler, assembler, text editor, database system)"]
    A --> OS["Operating system"]
    OS --> HW["Computer hardware"]
```

Each layer only talks to the one below it. A text editor never drives the disk directly; it asks the operating system, and the operating system drives the hardware.

The diagram's middle layer mixes two kinds of programs that section 5 tells apart: **system programs**, which ship with the operating system (a compiler or assembler on early systems, a command that lists processes today), and **application programs**, which users install for their own work (a database system, a game).

---

## 2. Computer startup

When you power on (or reboot) a computer, memory is empty, so something has to load the operating system. That job belongs to the **bootstrap program**:

- It is stored in **ROM** or **EEPROM** (electrically erasable programmable read-only memory), known together as **firmware**, so it survives power loss.
- It **initializes all aspects of the system**: CPU registers, device controllers, memory contents.
- It then **loads the operating system kernel** into memory and starts executing it.

On screen, the firmware stage is the manufacturer's logo screen ("ROM loading"); the operating system's own splash screen appears once the kernel is loading into memory.

> [!note] EPROM or EEPROM?
> The slide spells out "electrically erasable programmable read-only memory" but abbreviates it as EPROM. The expansion it gives is **EEPROM**; plain EPROM is erased with ultraviolet light, not electrically. Either way, the point is the same: the bootstrap program lives in nonvolatile firmware.

---

## 3. What is an operating system?

An **operating system** is a program that acts as an **intermediary between a user of a computer and the computer hardware**. It has three goals:

1. **Execute user programs** and make solving user problems easier.
2. Make the computer system **convenient to use**.
3. Use the computer hardware in an **efficient** manner.

A useful comparison (from the textbook) is a government: by itself the operating system does no useful work for you, but it **creates an environment** in which other programs can do useful work.

---

## 4. What operating systems do

What an operating system should do depends on who is looking at it.

**User view.** A user at a laptop wants **convenience, ease of use and good performance**. That user does **not** care about **resource utilization** (how much of the CPU or memory sits idle). A shared computer such as a **mainframe** or **minicomputer** is different: many users share it, so the operating system must keep all of them happy, and those systems are designed primarily to **maximize resource utilization**.

**System view.** From the computer's point of view, the operating system is the program most intimately involved with the hardware. A computer has many resources a problem may need: CPU time, memory space, file-storage space, I/O devices. The operating system acts as the **manager** of these resources, so we can view it as a **resource allocator**.

On Linux you can watch the resource allocator at work. The `top` command lists every **process** (a running program; Lecture 2 defines it properly) with its share of the CPU (`%CPU`) and memory (`%MEM`). The slides also run a small report script that prints some of the kernel's policies:

- the **CPU scheduler**, the part of the kernel that decides which process runs next. The slide's reporting script prints CFS, short for Completely Fair Scheduler, as its example.
- the **swappiness** value (60 by default, set to 10 in the slide's last command). When memory runs short, Linux can free it in two ways: write a process's own data out to swap space on disk, or drop pages read from files (which can be read back from the file later). Swappiness sets the **relative preference** between the two: higher values make the kernel more willing to swap.

---

## 5. Operating system definition

**As a resource allocator**, the operating system manages all resources and **decides between conflicting requests** for efficient and fair resource use.

There is **no universally accepted definition** of what is part of the operating system. The common one is:

- The **kernel** is "the one program running at all times on the computer". It is the core of the operating system. "Running at all times" means it stays **resident in memory** from boot to shutdown and takes control whenever it is needed (an interrupt, a system call, an error); it doesn't execute on the CPU every moment, since user programs run most of the time.
- Everything else is either:
  - a **system program**: associated with the operating system but not necessarily part of the kernel (for example, a utility that lists processes), or
  - an **application program**: any program not associated with the operating system (a game, a browser).

> [!tip] Three circles
> Picture three circles: the kernel in the middle (always running), system programs around it (ship with the operating system, but run like ordinary programs), and application programs outside (everything you install yourself).

---

## 6. Computer-system organization and operation

A modern general-purpose computer has one or more **CPUs** and a number of **device controllers**, all connected through a common **bus** that gives access to **shared memory**.

```mermaid
flowchart LR
    CPU["CPU"] --- BUS(("system bus"))
    DC["disk controller<br/>(disks)"] --- BUS
    USB["USB controller<br/>(mouse, keyboard, printer)"] --- BUS
    GA["graphics adapter<br/>(monitor)"] --- BUS
    BUS --- MEM["memory"]
```

How the parts work together:

- The I/O devices and the CPU **execute concurrently**: a disk can be reading while the CPU computes.
- Each **device controller** is in charge of **one particular device type** (all disks, or all USB devices).
- Each device controller has a **local buffer**: I/O moves from the device to the controller's local buffer.
- For each device controller type, the operating system has a **device driver** that understands the controller and gives the rest of the operating system a uniform interface to it.
- The **CPU moves data** between main memory and the controllers' local buffers.
- When a device controller has **finished its operation**, it informs the CPU by causing an **interrupt**.

That last point is what the next section is about.

---

## 7. Interrupts

### What an interrupt is

An **interrupt** is a mechanism for **communication between hardware or software and the CPU**. It is a signal sent to the CPU that says: "Stop what you're doing right now, there's something important to handle."

### Why we need interrupts

Without interrupts, the CPU would have to keep **polling** the devices by checking each one again and again. "Was a key pressed?" "Is the disk finished reading?" Every check that answers "no" takes CPU time away from other work. With interrupts, the CPU can work on programs while it waits for a device to signal it.

The **advantages** of interrupts:

- **Saves CPU time** (no polling).
- **Handles events immediately**.
- **Enables multitasking**: the CPU can run programs and still respond to devices.

### Types of interrupts

1. **Hardware interrupts** are generated by **physical devices**. Examples: you press a key and the keyboard sends an interrupt; a printer finishes printing a document; you connect a USB device; the network card receives a packet.
2. **Software interrupts** are generated by **programs**. Traps and exceptions are software interrupts. Example: a program needs an operating system service, so it makes a **system call** (a request to the kernel), which is executed as an interrupt to the kernel. Errors such as division by zero also raise an exception.

> [!note] A misplaced bullet on the slide
> The "Types of Interrupts" slide ends with "This wastes a lot of time. With interrupts, the CPU can continue working…". Those two lines belong to **polling** (previous subsection), not to software interrupts: a system call doesn't waste time, it is how a program asks for a service.

### How interrupts work (the cycle)

1. The CPU is executing a program.
2. An interrupt occurs (for example, a key press).
3. The CPU pauses its work and **saves its state** (where it was, the register values).
4. It runs the **interrupt handler**, a routine in the operating system.
5. After handling, it **resumes the program** where it left off.

Step 5 is the simple case the slides show. The operating system may instead decide to run a different program next, for example when the timer interrupt (section 11) says the current one has used up its turn; the interrupted program then resumes later. [[Lecture 2 - Processes]] shows how that switch works.

### Without and with interrupts: a timeline

The slides compare a user program that runs code segments 1, 2 and 3 with a `WRITE` (an I/O request) between them. Each `WRITE` calls the operating system's I/O program: segment 4 prepares the I/O and issues the I/O command, the device performs the operation, and segment 5 finishes up when the I/O is done.

**Without interrupts**, the CPU must sit in a loop, polling the device, after issuing the command:

| Time → | 1 | 4 | **wait** | 5 | 2 | 4 | **wait** | 5 | 3 |
|---|---|---|---|---|---|---|---|---|---|
| CPU | user code | prepare I/O | polls the device: no useful work | finish I/O | user code | prepare I/O | polls the device: no useful work | finish I/O | user code |
| I/O device | | | **performs the I/O** | | | | **performs the I/O** | | |

**With interrupts**, the CPU goes straight back to the user program after issuing the command. Segment 2 is split into 2a (runs while the device works) and 2b (after the interrupt), and the same for 3:

| Time → | 1 | 4 | 2a | 5 | 2b | 4 | 3a | 5 | 3b |
|---|---|---|---|---|---|---|---|---|---|
| CPU | user code | prepare I/O | user code | interrupt handler | user code | prepare I/O | user code | interrupt handler | user code |
| I/O device | | | **performs the I/O** | raises the interrupt | | | **performs the I/O** | raises the interrupt | |

The "wait" columns are gone: the time the device spends on I/O now overlaps with useful work. Segment 5 is the **interrupt handler**, which runs only when the device signals that it has finished.

The slides' figure is labeled a **short I/O wait**. Each I/O finishes while the program is still running its next segment, before it reaches the next `WRITE`. If an I/O took longer, the program could reach the next `WRITE` while the device was still busy with the previous one. The program would have to wait at that point. It still gets to do useful work during the time that overlaps.

> [!question]- Trace it: in the "with interrupts" timeline, what is the CPU doing while the first I/O operation is in progress, and what makes it run segment 5?
> It runs segment **2a** of the user program. When the device finishes, its controller raises an **interrupt**; the CPU saves its state, runs the interrupt handler (segment 5), then resumes the user program at 2b.

### Inside the interrupt mechanism (textbook addition)

The slides stop at "the CPU runs the interrupt handler". The textbook names the steps in between, and the practice sheet asks about them:

1. The device controller **raises** an interrupt by asserting a signal on the **interrupt request line**.
2. The CPU **catches** the interrupt (it checks the line after every instruction) and **dispatches** it to the interrupt handler.
3. The handler **clears** the interrupt by **servicing the device**. The routine that does this is called the **interrupt service routine**.

To dispatch quickly, the CPU uses the **interrupt vector**: a table of pointers (addresses) to the interrupt service routines, indexed by interrupt number. Because there is a fixed number of interrupt types, the CPU can jump straight to the right routine instead of running one general routine that figures out which device interrupted.

For an I/O request the stages are: the program makes an **I/O request**, the device performs the **transfer**, the transfer is **done**, the controller **signals the interrupt**, and the interrupt is **handled**. The moment the CPU switches from the user program to interrupt processing is when the **interrupt is signaled**.

---

## 8. Storage structure

### Units of storage

- A **bit** holds one of two values, 0 or 1. All other storage is built from bits.
- A **byte** is 8 bits. On most computers it is the smallest convenient chunk of storage: most computers have an instruction to move a byte, but not one to move a single bit.
- A **word** is a computer architecture's native unit of data, made of one or more bytes. A computer with 64-bit registers and 64-bit addressing typically has 64-bit (8-byte) words.

The course (like the textbook) uses the traditional computing names, where each unit is 1,024 times the one before:

| Unit (course name) | Size | Precise name |
|---|---|---|
| kilobyte (KB) | 1,024 bytes | kibibyte (KiB) |
| megabyte (MB) | 1,024² bytes | mebibyte (MiB) |
| gigabyte (GB) | 1,024³ bytes | gibibyte (GiB) |
| terabyte (TB) | 1,024⁴ bytes | tebibyte (TiB) |
| petabyte (PB) | 1,024⁵ bytes | pebibyte (PiB) |

Strictly, the metric prefixes mean powers of 10: **1 GB = 10⁹ bytes**, while **1 GiB = 1,024³ bytes** (about 7% more). Disk manufacturers use the metric meaning, which is why a new "1 TB" disk shows as about 931 GiB. For this course's questions, use the powers of 1,024 above. Networking is the other exception to the table: network speeds are given in **bits**, because networks move data a bit at a time.

### Main memory and secondary storage

**Main memory** is the **only large storage medium the CPU can access directly**. It is:

- **random access** (the CPU can read or write any byte directly by its address, without going through the bytes before it, as a tape would),
- typically **volatile** (its contents are lost when power is lost),
- typically built from **dynamic random-access memory (DRAM)**.

Because main memory is volatile, it is not suitable for keeping programs and data permanently. **Secondary storage** is an extension of main memory that provides large **nonvolatile** storage capacity:

- **Hard disk drives (HDD)**: rigid metal or glass platters covered with magnetic recording material. The disk surface is logically divided into **tracks**, which are subdivided into **sectors**.
- **Solid-state disks (SSD)**: nonvolatile like hard disks, but **faster**, because they have no moving parts.

The trade-off is speed: a disk keeps data permanently and holds far more than main memory, but it is much slower to access.

### The storage-device hierarchy

```mermaid
flowchart TB
    R["registers"] --> C["cache"] --> M["main memory"]
    M -.->|"volatile above, nonvolatile below"| S["solid-state disk"]
    S --> H["hard disk"] --> O["optical disk"] --> T["magnetic tapes"]
```

Going **up** the hierarchy, storage gets **faster** (shorter access time), **smaller** and more expensive per byte. Going **down**, it gets **slower** and **larger**. Registers are the fastest and smallest; magnetic tape is the slowest and largest.

The line between main memory and the solid-state disk is the line between **volatile** and **nonvolatile** storage.

The textbook also groups the levels by role. **Primary storage** is what the CPU can access directly: registers, cache and main memory. In the narrow sense, **secondary storage** is the nonvolatile storage that holds programs and data day to day, hard disks and SSDs, and slow, large media used mainly for backup and archives, such as **magnetic tape** and optical disks, are **tertiary storage**. Some questions use "secondary storage" broadly for everything below main memory, tape included; the practice sheet does this in Q6.

> [!question]- Order these from fastest to slowest: main memory, SSD, cache, register.
> **Register → cache → main memory → SSD.** The SSD is the slowest of the four, because it is the only one below the volatile/nonvolatile line.

---

## 9. How a modern computer works

The slides show a **von Neumann architecture**: the CPU (there may be N of them) fetches **instructions and data** from the same memory in an **instruction execution cycle**, also called the fetch-decode-execute cycle: fetch the next instruction from memory, decode what it asks for, execute it, and repeat. A cache between the CPU and memory speeds this up. Each CPU runs a **thread of execution**, one sequence of instructions it is following (Lecture 2 builds processes and threads on this idea). Devices (M of them) talk to the CPU through **I/O requests**, **data** transfers and **interrupts**.

```mermaid
flowchart LR
    CPU["CPU × N<br/>(thread of execution + cache)"] <-->|"instruction execution cycle,<br/>data movement"| MEM["memory<br/>(instructions and data)"]
    CPU -->|"I/O request"| DEV["device × M"]
    CPU <-->|"data"| DEV
    DEV -->|"interrupt"| CPU
    DEV <-->|"DMA"| MEM
```

The arrow between the devices and memory, labeled DMA, is **direct memory access**. With interrupt-driven I/O alone, the CPU still has to copy every byte between the controller's buffer and memory, and moving a large block (a whole file from disk) would interrupt the CPU for every small piece. With DMA, the operating system sets up the transfer, and the **device controller moves a whole block of data directly between the device and main memory**, without the CPU. Only **one interrupt per block** is raised, when the transfer is complete. That is why DMA **reduces the overhead of bulk data movement**: the CPU is free for other work during the transfer. (The slides show DMA only as this arrow; the explanation is from the textbook.)

---

## 10. Multiprogramming and multitasking

### Multiprogramming (batch systems)

A single user cannot always keep both the CPU and the I/O devices busy: while a program waits for the disk, the CPU sits idle. **Multiprogramming** fixes this by organizing jobs (code and data) so the **CPU always has one to execute**:

- A **subset of the total jobs** in the system is kept in memory.
- One job is selected and run via **job scheduling**.
- When that job has to **wait** (for I/O, for example), the operating system **switches to another job**.

The memory layout of a multiprogrammed system holds the operating system and several processes at once:

| Address | Contents |
|---|---|
| max | operating system |
| | process 1 |
| | process 2 |
| | process 3 |
| 0 | process 4 |

### Multitasking (timesharing)

**Multitasking** is a logical extension of batch systems: the CPU switches jobs **so frequently** that users can **interact** with each job while it is running, which creates **interactive** computing. It brings in several ideas you will meet again later in the course:

- **Response time** should be **less than 1 second**.
- Each user has at least one program executing in memory: a **process**.
- If several jobs are ready to run at the same time, the system needs **CPU scheduling** to pick one.
- If the processes don't fit in memory, **swapping** moves them in and out of memory to run.
- **Virtual memory** allows a process to execute even when it is **not completely in memory**.

> [!tip] The difference in one sentence
> Multiprogramming switches jobs **when one has to wait**, to keep the CPU busy; multitasking also switches them **on a short timer**, so every user sees a quick response.

---

## 11. Dual-mode operation and the timer

### Dual mode

If any program could do anything, a buggy or malicious program could overwrite the operating system or another user's data. **Dual-mode operation** lets the operating system **protect itself and other system components**. The CPU runs in one of two modes:

- **User mode**, when user code is running.
- **Kernel mode**, when operating system code is running.

A **mode bit**, provided by the hardware, tells which one is running. The textbook's convention, used in this course, is **kernel = 0**, **user = 1**; real processors encode their modes in their own ways, but the idea is the same. Some machine instructions are **privileged**: the hardware allows them only in kernel mode. Examples are instructions that do I/O directly, set the timer (see below), turn interrupts off, or change the mode itself.

A **system call** is how a user program crosses the line:

```mermaid
flowchart LR
    A["user process executing<br/>(mode bit = 1)"] --> B["calls system call"]
    B -->|"trap: mode bit = 0"| C["kernel executes<br/>system call"]
    C -->|"return: mode bit = 1"| D["return from system call<br/>(user mode)"]
```

The user process calls the system call, which **traps** to the kernel and sets the mode bit to 0. The kernel executes the service, then sets the mode bit back to 1 and returns to the user process. So a system call is triggered by **software** (a trap), not by a hardware device, and the service itself always runs in **kernel mode**.

In practice, your own code (loops, arithmetic, calls to your functions) runs in **user mode**, while work the kernel does for you (loading the program, reading files, writing to the screen) runs in **kernel mode**. The slides measure this with `perf stat`, which reports how long a program spent in each mode (user time and sys time), on two small programs.

The first, `hello`, only prints a line:

```c
#include <stdio.h>

int main() {
    printf("Hello from printf!\n");
    return 0;
}
```

The second, `cal`, spends its time on arithmetic:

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

| Program | User time | System (kernel) time |
|---|---|---|
| `hello` | 0.000000 s | 0.003164 s |
| `cal` | 7.253361 s | 0.002999 s |

`hello` does almost no computation of its own: its time goes to the kernel (loading the program, and the `write` system call that the C library makes to put `printf`'s buffered text on the screen). `cal` spends over 7 seconds in **user mode** running the loop, and only the same few milliseconds in the kernel.

> [!question]- If a user program tries to execute a privileged instruction in user mode, what happens?
> The hardware does not execute it. It treats the attempt as illegal and **traps to the operating system** (mode bit set to 0), which handles the error, typically by terminating the program.

### Timer

Dual mode stops a program from running privileged instructions, but a program stuck in an **infinite loop** (or one that simply never gives up the CPU) would still keep the operating system from ever running again. The **timer** prevents this:

- The timer is set to **interrupt the computer after some time period**.
- It keeps a **counter** that is **decremented by the physical clock**.
- The **operating system sets the counter** (setting it is a privileged instruction).
- When the counter reaches **zero**, it **generates an interrupt**, and control returns to the operating system, which can then end the program or give the CPU to another one.

---

## 12. Protection and security

- **Protection** is any mechanism for **controlling the access** of processes or users to the resources defined by the operating system.
- **Security** is the **defense of the system against internal and external attacks** (viruses, denial of service, identity theft).

Protection is about *who may use what*, inside the system's own rules; security is about *defending the system* when someone tries to break those rules.

---

## 13. Computer-system architecture

### Single processor and multiprocessors

Most systems use a **single general-purpose processor**, but **multiprocessor** systems are growing in use and importance. They are also known as **parallel systems** or **tightly-coupled systems**, because their CPUs share one computer's memory and bus.

Advantages of multiprocessors:

1. **Increased throughput**: more processors get more work done in less time.
2. **Economy of scale**: the processors share peripherals, memory and power supplies, so one multiprocessor costs less than several single-processor computers.
3. **Increased reliability**: if one processor fails, the others keep working, only slower. This is called **graceful degradation** or **fault tolerance**.

There are two types:

1. **Asymmetric multiprocessing**: each processor is assigned a **specific task**. Typically a main processor controls the system and hands work to the others.
2. **Symmetric multiprocessing (SMP)**: **each processor performs all tasks**, including operating system work. Virtually all modern operating systems support SMP.

In the SMP architecture, each processor has its own CPU with its own **registers** and **cache**, and all processors share the same **main memory**:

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

> [!note] Tightly versus loosely coupled (textbook addition)
> A multiprocessor (including a multicore chip) is tightly coupled: one computer, one memory. A **clustered system** joins two or more **separate computers** over a network, each with its own memory, so it is **loosely coupled**.

### Dual-core design

A **multicore** design puts several computing cores on the **same chip**. The words are easy to mix up, so the textbook defines them:

- A **core** is the basic computation unit of the CPU: it executes instructions and has its own registers.
- A **processor** is a **physical chip** that contains **one or more CPUs** (cores).
- **Multicore** means including multiple computing cores on the same CPU chip.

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

Each core has its own **L1 cache inside the core**; the two cores share an **L2 cache** on the chip. A multicore chip is more efficient than placing each processor on its own chip because **communication between cores on the same chip is faster** than between separate chips, and one chip with several cores uses less power.

---

## Cheat sheet

- **Four components**: hardware, operating system, application programs, users. Application programs define how resources are used to solve users' problems.
- **OS** = intermediary between user and hardware; goals: execute programs, convenience, efficiency. User view wants convenience; system view sees a **resource allocator**. Mainframes are designed to maximize utilization.
- **Kernel** = the one program running at all times (resident in memory, takes control when needed). System programs ship with the OS but aren't the kernel; application programs aren't associated with the OS. No universally accepted definition of an OS.
- **Bootstrap**: in ROM/EEPROM (firmware); initializes the system and loads the kernel.
- **Organization**: CPUs and device controllers on a common bus; each controller has a local buffer and an OS device driver; a controller signals "done" with an **interrupt** (I/O completion triggers an interrupt). **DMA**: the controller moves a whole block between device and memory without the CPU; one interrupt per block.
- **Interrupts**: hardware (devices) or software (traps/exceptions, system calls). Cycle: save state → interrupt handler → resume (or switch to another program). They replace polling (the CPU actively checking devices). Controller **raises** on the request line, CPU **catches** and **dispatches** via the **interrupt vector** (table of service-routine addresses), the ISR **clears** it by servicing the device.
- **Storage**: main memory is the only large storage the CPU accesses directly: random access (by address), volatile, DRAM. Hierarchy (fast/small → slow/large): registers, cache, main memory | SSD, HDD, optical disk, magnetic tape (nonvolatile; narrowly, tape and optical = tertiary). Course KB, MB, GB = 1,024, 1,024², 1,024³ bytes (precisely KiB, MiB, GiB; metric GB = 10⁹).
- **Multiprogramming**: switch jobs when one waits (CPU always busy). **Multitasking**: switch so often users can interact; response < 1 s; brings processes, CPU scheduling, swapping, virtual memory.
- **Dual mode**: mode bit kernel = 0, user = 1 (textbook convention); privileged instructions (I/O, timer, interrupts off) only in kernel mode; a system call is a software trap and runs in kernel mode.
- **Timer**: OS-set counter, decremented by the clock, interrupts at zero, so no program hogs the CPU.
- **Protection** controls access to resources; **security** defends against attacks.
- **Multiprocessors** (parallel, tightly coupled): throughput, economy of scale, reliability (graceful degradation). Asymmetric = each processor has a specific task; **SMP** = every processor does all tasks. Processor = chip with one or more cores; L1 cache is inside a core.

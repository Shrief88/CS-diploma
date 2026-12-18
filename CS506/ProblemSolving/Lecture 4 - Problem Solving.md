---
tags: [cs506, c, cpu-scheduling, problem-solving]
course: "CS506"
lecture: 4
date: 2026-12-16
---
# Lecture 4: Problem solving

## Practice sheet

Questions 1 to 27 come from the test bank's Chapter 5 (multiple choice 1 to 19, essay 1 to 5, true/false 1 to 3); the test bank's remaining Chapter 5 questions cover thread, multiprocessor and real-time scheduling and the Linux, Windows and Solaris schedulers, which this lecture doesn't teach. Questions 28 to 37 are the lecture sheet's questions that the test bank doesn't already ask. Priorities follow the slides: the **smallest number is the highest priority**.

### Q1: How the ready queue can be implemented

> "The ready queue can be implemented as a _______________.
> A) FIFO queue B) priority queue C) tree D) unordered linked list E) all of the above"

**(E) all of the above.** The ready queue holds the PCBs of the processes waiting for the CPU, and its structure depends on the algorithm: a FIFO queue suits FCFS and RR, a priority queue or a tree suits priority scheduling and SJF, and an unordered list works if the scheduler scans the whole list on every decision (see [[Lecture 4 - CPU Scheduling#2. The CPU scheduler|the CPU scheduler]]).

### Q2: When cooperative scheduling can take place

> "Which of the following circumstances can cooperative scheduling take place?
> A) when a process switches from the running state to the waiting state
> B) when a process switches from the running state to the ready state
> C) when a process switches from the waiting state to the ready state
> D) none of the above"

**(A).** Cooperative means nonpreemptive: in the slides' model, the scheduler acts only when the running process gives up the CPU by itself, by blocking (running → waiting) or terminating. (B) and (C) are the two cases where the scheduler makes a choice the running process didn't ask for, which is preemption. (Some real cooperative systems also let a task voluntarily yield and go back to ready; the slides' four-case model doesn't include that (see [[Lecture 4 - CPU Scheduling#3. Preemptive and nonpreemptive scheduling|preemptive and nonpreemptive scheduling]]).

### Q3: When preemptive scheduling can take place

> "Which of the following circumstances can preemptive scheduling take place?
> A) when a process switches from the running state to the waiting state
> B) when a process switches from the waiting state to the ready state
> C) when a process terminates
> D) none of the above"

**(B).** The question asks which event can **trigger preemption**. When a process becomes ready again after its I/O, the scheduler may take the CPU from the running process and give it to this one (for example, because it has a higher priority). A preemptive scheduler also schedules at (A) and (C), but those are the no-choice cases: the CPU is free anyway, so even a nonpreemptive scheduler picks a new process there (if one is ready), and nobody is preempted.

### Q4: What the dispatcher does not do

> "Which of the following items does not belong to the function of a dispatcher?
> A) switching context from one process to another
> B) selecting a process among the available ones in the ready queue
> C) switching to user mode
> D) jumping to the proper location in the user program to resume that program"

**(B).** Selecting the process is the **CPU scheduler's** job. The dispatcher then carries out the choice: context switch, switch to user mode, and jump to the saved program counter (see [[Lecture 4 - CPU Scheduling#4. The dispatcher|the dispatcher]]).

### Q5: What dispatch latency includes

> "Assume process P0 and P1 are the process before and after a context switch, and PCB0 and PCB1 are respectively their process control block. Which of the following time units are included inside the dispatch latency?
> A) P0 executing B) save state into PCB0, and restore state from PCB1 C) P1 executing D) all of the above"

**(B).** Dispatch latency is the time from stopping one process until the next starts running. The slide's figure shows that interval as saving P0's state and restoring P1's, so of these options only (B) falls inside it. While P0 or P1 executes, the CPU is doing useful work, so those periods aren't part of the latency.

### Q6: The criterion that matters for an interactive system

> "Which of the following criteria is more important for an interactive system?
> A) CPU utilization B) Response time C) Turnaround time D) Throughput"

**(B).** A user at a keyboard notices how soon the system first reacts to a request, which is the response time. CPU utilization and throughput describe how much total work gets done, and turnaround time measures the elapsed time until a job completes; these matter more for batch systems.

### Q7: The criterion that matters to one particular process

> "Which of the following criteria is more important from the point of view of a particular process?
> A) CPU utilization B) Response time C) Turnaround time D) Throughput"

**(C).** A single process cares about how long it takes until its job is finished: from arrival to completion, its turnaround time. CPU utilization and throughput are system-wide measures.

### Q8: What to minimize for interactive systems

> "For interactive systems, it is more important to minimize ________.
> A) the average response time B) the average turnaround time C) the variance in response time D) the waiting time"

**(C).** This is the textbook's point about predictability: a system that always answers in about the same time feels better to a user than one that is fast on average but sometimes stalls (see [[Lecture 4 - CPU Scheduling#5. Scheduling criteria|scheduling criteria]]). It doesn't contradict Q6: response time is still the criterion that matters, and its variance is what the textbook says to minimize.

### Q9: Which algorithm suffers from the convoy effect

> "Which of the following scheduling algorithm may suffer from convoy effect?
> A) SJF B) FCFS C) RR D) Multilevel queue"

**(B).** In FCFS, short processes that arrive behind a long one wait for its whole burst, like cars stuck behind a slow truck (see [[Lecture 4 - CPU Scheduling#6. First-Come, First-Served (FCFS)|FCFS]]). SJF would run the short ones first, and RR would cut the long one off after one quantum.

### Q10: Which algorithm must be nonpreemptive

> "Which of the following scheduling algorithms must be nonpreemptive?
> A) SJF B) RR C) FCFS D) priority algorithms"

**(C).** FCFS never takes the CPU from a running process: it runs until it finishes its burst or blocks. SJF and priority scheduling come in both forms (SRTF is preemptive SJF), and RR is always preemptive.

### Q11: Burst patterns of I/O-bound and CPU-bound programs

> "I/O-bound program typically has many short ______ and a CPU-bound program might have a few long __________.
> A) I/O burst, CPU burst B) I/O burst, I/O burst C) CPU burst, CPU burst D) CPU burst, I/O burst"

**(C) CPU burst, CPU burst.** An I/O-bound program computes only briefly between I/O requests, so it has many short CPU bursts. A CPU-bound program computes for long stretches, so it has a few long CPU bursts (see [[Lecture 4 - CPU Scheduling#1. The CPU–I/O burst cycle|the burst cycle]]).

### Q12: The name of the long-burst problem in FCFS

> "The ______ occurs in first-come-first-served scheduling when a process with a long CPU burst occupies the CPU.
> A) dispatch latency B) waiting time C) convoy effect D) system-contention scope"

**(C) convoy effect**, for the reason in Q9.

### Q13: Minimum average waiting time

> "Which of the following scheduling algorithms gives the minimum average waiting time for a given set of processes?
> A) SJF B) FCFS C) RR D) Multilevel queue"

**(A) SJF.** When all the processes are available together, running the shortest burst first means the fewest processes wait behind each long burst. (With staggered arrivals, its preemptive version SRTF can do better; see [[Lecture 4 - CPU Scheduling#Is SRTF more optimal than SJF?|SRTF versus SJF]].) In the slides' example, SJF gives an average of 7, while FCFS in arrival order gives 10.25 (see [[Lecture 4 - CPU Scheduling#7. Shortest-Job-First (SJF)|SJF]]).

### Q14: SRTF is the preemptive version of which algorithm

> "Shortest-remaining-time-first scheduling is the preemptive version of __________?
> A) SJF B) FCFS C) RR D) Multilevel queue"

**(A) SJF.** SRTF uses the same rule (shortest first) but re-decides whenever a process arrives, preempting the running process if the newcomer's burst is shorter than its remaining time.

### Q15: Minimum average response time

> "Which of the following scheduling algorithms gives the minimum average response time?
> A) SJF B) FCFS C) RR D) Multilevel queue"

**(C) RR**, by the test bank's key. RR bounds how long any process waits for its first turn: with n runnable processes, it gets the CPU within (n - 1)q time units, because no process can hold the CPU for more than one quantum at a time. Under FCFS or SJF a process may wait for whole long bursts before it first runs.

> [!warning] RR bounds the delay; it doesn't always minimize the average
> For a particular set of processes, RR doesn't always give the lowest **average** response time. With bursts 24, 3, 3 arriving at 0, SJF first runs them at 6, 0 and 3 (average 3), while RR with q = 4 first runs them at 0, 4 and 7 (average 11/3 ≈ 3.67). Give the key's answer, RR, and know that the reason is the guaranteed short wait for every process, not a minimum on every input.

### Q16: The main problem with priority scheduling

> "A significant problem with priority scheduling algorithms is _____.
> A) complexity B) starvation C) determining the length of the next CPU burst D) determining the length of the time quantum"

**(B) starvation.** A low-priority process may never run if higher-priority processes keep arriving. (C) is SJF's problem, and (D) is RR's.

### Q17: What RR becomes with a very large quantum

> "If the time quantum get too large, RR scheduling degenerates to __________?
> A) SJF B) FCFS C) Shortest-remaining-time-first D) Multilevel queue"

**(B) FCFS.** If the quantum is longer than every burst, no process is ever preempted; each runs its whole burst in its first turn, in queue order, which is exactly FCFS (see [[Lecture 4 - CPU Scheduling#Choosing the time quantum|choosing the time quantum]]).

### Q18: The fix for indefinite blocking

> "Which of the following can be a solution to the problem of indefinite blockage of low-priority processes?
> A) Aging B) Starvation C) Multilevel queue D) All of the above"

**(A) Aging.** Indefinite blocking is another name for starvation, so (B) is the problem itself. Aging raises the priority of a process the longer it waits, until it eventually runs (see [[Lecture 4 - CPU Scheduling#Starvation and aging|starvation and aging]]).

### Q19: Which processes usually have the highest priority

> "Which of the following processes usually have highest priority?
> A) real-time processes B) system processes C) interactive processes D) batch processes"

**(A) real-time processes.** In the textbook's multilevel queue the four queues, from highest to lowest priority, are real-time, system, interactive and batch (see [[Lecture 4 - CPU Scheduling#12. Multilevel queue|multilevel queue]]). Real-time processes have deadlines, so they must run first.

### Q20: Explain the CPU–I/O burst cycle

> "Explain the concept of a CPU–I/O burst cycle."

A process's execution alternates between two kinds of periods: **CPU bursts**, when it executes instructions, and **I/O bursts**, when it waits for an I/O operation to finish. It starts with a CPU burst, then waits for I/O, then computes again, and so on, until a final CPU burst ends with the process terminating. So the process can be modeled as a cycle of CPU execution and I/O wait. This is what makes multiprogramming worthwhile: while one process is in an I/O burst, the scheduler gives the CPU to another process that is ready for a CPU burst.

### Q21: The role of the dispatcher

> "What role does the dispatcher play in CPU scheduling?"

The dispatcher gives control of the CPU to the process the CPU scheduler (short-term scheduler) has selected. To do that it performs a **context switch** (saves the old process's state into its PCB and loads the new one's), **switches to user mode**, and **jumps to the proper location** in the user program to resume it. It runs at every switch, so it must be as fast as possible. The time it takes to stop one process and start another is the **dispatch latency**, and that time is pure overhead.

### Q22: Response time versus turnaround time

> "Explain the difference between response time and turnaround time. These times are both used to measure the effectiveness of scheduling schemes."

**Turnaround time** is the whole time from when a process is submitted until it completes: the time spent waiting to get into memory, waiting in the ready queue, executing on the CPU and doing I/O. It measures how long it takes to execute the process. **Response time** is the time from when a request is submitted until the **first response** is produced, not until the output is complete. In the scheduling exercises, it is the time from arrival until the process first gets the CPU. A long job can have a short response time (it starts quickly) and still a long turnaround time.

### Q23: Starvation and aging

> "Explain the process of starvation and how aging can be used to prevent it."

**Starvation** happens when a process is ready to run but waits indefinitely for the CPU. In priority scheduling, for example, a steady stream of higher-priority processes can keep a low-priority process from ever getting the CPU. **Aging** gradually raises the scheduling priority of a process the longer it waits (with the slides' smaller-number-is-higher convention, by **decreasing** its priority number, for example by 1 every 15 minutes), so even a process that started with the lowest priority eventually has a high enough priority to run.

### Q24: The effect of the quantum's size on RR

> "What effect does the size of the time quantum have on the performance of an RR algorithm?"

If the quantum is **extremely large**, no process uses up its quantum, and RR behaves exactly like **FCFS**. If the quantum is **extremely small**, RR approaches **processor sharing**: each of n processes appears to have its own processor running at 1/n the speed of the real one. But every quantum ends in a context switch, so a very small quantum spends a large share of the CPU time on switching. The quantum should therefore be large compared with the context-switch time (10 to 100 ms against under 10 µs in the slides) while still small enough to give good response time. (The slides' figure counts each quantum expiration before a burst finishes as a context switch: 0, 1 and 9 for a 10-unit burst with q = 12, 6 and 1. With other processes ready, each expiration is a switch to a different process.)

### Q25: Quantum small compared with the context switch (true/false)

> "In RR scheduling, the time quantum should be small with respect to the context-switch time."

**False.** It is the other way around: the quantum must be **large** with respect to the context-switch time. If a switch took as long as a quantum, half the CPU time would go to switching instead of running processes.

### Q26: RR with a long quantum becomes FCFS (true/false)

> "Round-robin (RR) scheduling degenerates to first-come-first-served (FCFS) scheduling if the time quantum is too long."

**True**, for the reason in Q17.

### Q27: The most complex algorithm (true/false)

> "The most complex scheduling algorithm is the multilevel feedback-queue algorithm."

**True.** It is the most general algorithm, and to define one you must choose the number of queues, each queue's scheduling algorithm, and the rules for moving a process to a higher or lower queue and for choosing a new process's first queue (see [[Lecture 4 - CPU Scheduling#13. Multilevel feedback queue|multilevel feedback queue]]).

### Q28: The main goal of CPU scheduling

> "What is the main goal of CPU scheduling?
> a) To minimize memory usage b) To maximize CPU utilization and system performance c) To increase the number of processes in the system d) To prevent any process from using I/O"

**(b).** Scheduling decides which ready process uses the CPU so that the CPU stays busy (no idling while a process waits for I/O) and the criteria improve: higher throughput and lower waiting, turnaround and response times. Memory use and the number of processes are not what the CPU scheduler controls.

### Q29: What happens when an RR quantum expires

> "In Round Robin scheduling, what happens when a process's time quantum expires?
> a) It is terminated b) It is moved to the waiting queue c) It is preempted and placed at the end of the ready queue d) Its priority is increased"

**(c).** The process can still run, so it goes to **ready**, not waiting: the timer interrupt preempts it, and it joins the tail of the ready queue to wait for its next turn (see [[Lecture 4 - CPU Scheduling#9. Round Robin (RR)|Round Robin]]).

### Q30: The algorithm suited to time-sharing

> "Which scheduling algorithm is particularly suitable for time-sharing systems?
> a) FCFS b) SJF c) Round Robin d) Multilevel Queue"

**(c) Round Robin.** It was designed for time-sharing: every process gets a short turn in rotation, so with n runnable processes each one gets the CPU again within (n - 1)q time units (ignoring dispatch overhead).

### Q31: The cost of a very small quantum

> "What is a significant disadvantage of a very small time quantum in Round Robin?
> a) Increased starvation b) High context switch overhead c) Poor CPU utilization d) Inability to handle long processes"

**(b).** When other processes are ready, each quantum expiration ends with a context switch, so a smaller quantum means more switches for the same work. The slides' figure counts the quantum expirations for a 10-unit burst: 0 with q = 12, 1 with q = 6 and 9 with q = 1. RR can't starve a process, so (a) is wrong.

### Q32: How a multilevel queue assigns processes

> "In a Multilevel Queue scheduling system, how are processes typically assigned to queues?
> a) Randomly b) Based on their CPU burst time c) Based on process type (e.g., interactive vs batch) d) Based on process size"

**(c).** Each process is permanently assigned to one queue by its type, for example interactive processes to the foreground queue (RR) and batch processes to the background queue (FCFS). Moving processes by their CPU usage is what a multilevel **feedback** queue does.

### Q33: Which transition gives a preemptive scheduler a choice

> "Which scheduling decision is optional (i.e., allows a choice) under a preemptive scheduler?
> a) Process switches from running to waiting b) Process switches from running to ready c) Process terminates d) Process switches from waiting to ready"

The sheet's key gives **(b)**, but by the slides **both (b) and (d)** are correct. The slides list four decision points and say that in cases 2 (running → ready) and 3 (waiting → ready) "there is a choice", while in cases 1 (running → waiting) and 4 (terminates) a new process must be selected (see [[Lecture 4 - CPU Scheduling#2. The CPU scheduler|the CPU scheduler]]). When a process returns from waiting to ready, the scheduler may preempt the running process or leave it running, so that decision is optional too.

> [!warning] Two right options, one in the key
> If an exam asks this exact question with one answer allowed, the supplied sheet key's (b) is what it expects, since a timer interrupt is the textbook example of preemption. If you can, write that both (b) and (d) allow a choice. Never pick (a) or (c): those are the cases where the scheduler has no choice.

### Q34: What throughput measures

> "What does 'throughput' measure in scheduling?
> a) The average time a process spends in the system b) The number of processes completed per unit time c) The time a process waits before its first response d) The percentage of time the CPU is busy"

**(b).** The other options describe other criteria: (a) is the average turnaround time, (c) is the response time, and (d) is the CPU utilization.

### Q35: When SRTF makes its decisions

> "In the Shortest-Remaining-Time-First (SRTF) algorithm, scheduling decisions are made when:
> a) A process arrives in the ready queue b) A process finishes its CPU burst c) Both (a) and (b) d) Only when the time quantum expires"

**(c).** On every arrival, SRTF compares the newcomer's burst with the running process's remaining time and preempts if the newcomer is shorter. When the running process finishes, the CPU is free and SRTF picks the ready process with the shortest remaining time. SRTF has no time quantum, so (d) is wrong. In the slides' example, decisions happen at times 0, 1, 2 and 3 (arrivals) and 5, 10, 17 and 26 (completions; at 26 the last process finishes and the CPU becomes idle) (see [[Lecture 4 - CPU Scheduling#8. Shortest-Remaining-Time-First (SRTF)|SRTF]]).

### Q36: The advantage of a multilevel feedback queue

> "What is a key advantage of multilevel feedback queue scheduling over a simple multilevel queue?
> a) It uses fewer queues b) Processes can move between queues based on their behavior c) It is non-preemptive d) It does not require a time quantum"

**(b).** In a simple multilevel queue a process stays in its queue for life. A feedback queue moves a process that uses a lot of CPU time to a lower queue, so the system adapts to how each process actually behaves. In the slides' example, P2 (burst 60) sinks from Q0 to Q1 to Q2, while P1 (burst 7) finishes in Q0.

### Q37: Which algorithm matches FCFS when priorities and arrivals are equal

> "If all processes have the same priority and arrive at the same time, which algorithm will give the same result as FCFS?
> a) SJF b) Round Robin (with any quantum) c) Priority Scheduling d) Multilevel Queue"

The sheet's key gives **(a) SJF**, but the correct answer is **(c) Priority Scheduling**. With every priority equal, priority scheduling has nothing to choose by, and equal-priority processes are scheduled in **FCFS** order (see [[Lecture 4 - CPU Scheduling#10. Priority scheduling|priority scheduling]]), so the schedule is exactly FCFS's.

- **(a) SJF** orders by burst length, which the question doesn't say is equal. With bursts 24, 3, 3 in that order, FCFS runs P1 first and SJF runs it last.
- **(b) RR with any quantum** fails for a small quantum: with q = 4, the slides' RR chart (P1, P2, P3, P1, ...) is not FCFS's (P1, P2, P3).
- **(d) Multilevel queue** depends on how the queues are set up and scheduled, and the question gives no queues.

> [!warning] The sheet's key is wrong here
> The sheet's own explanation admits the question is ambiguous and that SJF matches FCFS only if the bursts happen to be in the same order as the arrivals. Answer **(c)**, and if you have room, add the reason: equal priorities fall back to FCFS order.

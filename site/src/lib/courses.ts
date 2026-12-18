// Every course on the site and its lectures, whether or not notes exist yet.
// A course's content lives in the repo-root folder named after its `code`
// (CS505/Notes, CS505/Quizzes, ...) and its URLs start with /<code lowercased>/.
//
// Plain data with erasable types only: scripts/check-content.mjs imports this
// file directly with Node, so it must not import anything Astro-specific
// at runtime (`import type` is erased, so types are fine).

import type { CodeLanguage } from 'astro';

export interface Course {
  /** Folder name at the repo root, and the label shown on the site. */
  code: string;
  title: string;
  /** One sentence for the home page and llms.txt. */
  description: string;
  /** Shiki language for quiz and FAQ code. */
  lang: CodeLanguage;
  lectures: readonly { n: number; title: string }[];
}

export const COURSES: readonly Course[] = [
  {
    code: 'CS505',
    title: 'Data Structures',
    description: 'Data structures in C++: pointers, classes, linked lists, stacks, queues and trees.',
    lang: 'cpp',
    lectures: [
      { n: 1, title: 'Pointers' },
      { n: 2, title: 'Elementary Data Structures' },
      { n: 3, title: 'Linked List' },
      { n: 4, title: 'Stack' },
      { n: 5, title: 'Queue' },
      { n: 6, title: 'Trees' },
    ],
  },
  {
    code: 'CS506',
    title: 'Operating Systems',
    description: 'Operating system concepts with C examples: system structure, processes, threads, CPU scheduling, synchronization and memory.',
    lang: 'c',
    lectures: [
      { n: 1, title: 'Introduction' },
      { n: 2, title: 'Processes' },
      { n: 3, title: 'Threads and Concurrency' },
      { n: 4, title: 'CPU Scheduling' },
      { n: 5, title: 'Synchronization Tools Part 1' },
      { n: 6, title: 'Synchronization Tools Part 2' },
    ],
  },
  {
    code: 'CS512',
    title: 'Design and Analysis of Algorithms',
    description: 'Designing and analyzing algorithms in Python: searching, sorting, greedy, graph algorithms and complexity.',
    lang: 'python',
    lectures: [
      { n: 1, title: 'Introduction' },
      { n: 2, title: 'Search and Sort' },
      { n: 3, title: 'Greedy Algorithms' },
      { n: 4, title: 'Graph Algorithms' },
      { n: 5, title: 'Dijkstra' },
      { n: 6, title: 'Minimum Spanning Tree' },
      { n: 7, title: 'Bellman-Ford' },
      { n: 8, title: 'Complexity' },
      { n: 9, title: 'Divide and Conquer' },
    ],
  },
];

/** URL segment for a course: /cs505/... */
export const courseSlug = (c: Pick<Course, 'code'>) => c.code.toLowerCase();

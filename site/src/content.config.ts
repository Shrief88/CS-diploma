import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { COURSES } from './lib/courses';

// All study content lives outside site/, one folder per course (CS505/Notes, CS505/Quizzes, ...),
// so the Obsidian vaults stay the source of truth. Entry ids keep the path, e.g.
// "CS505/Notes/Lecture 1 - Pointers", which is how lib/lectures.ts tells courses apart.
const fromCourses = (folder: string, ext: 'md' | 'json') =>
  glob({
    base: '..',
    pattern: COURSES.map((c) => `${c.code}/${folder}/*.${ext}`),
    generateId: ({ entry }) => entry.replace(/\.(md|json)$/, ''),
  });

const notes = defineCollection({
  loader: fromCourses('Notes', 'md'),
  schema: z.object({
    lecture: z.number(),
    tags: z.array(z.string()).default([]),
    source: z.string().optional(),
  }),
});

const problemSolving = defineCollection({
  loader: fromCourses('ProblemSolving', 'md'),
  schema: z.object({
    lecture: z.number(),
    tags: z.array(z.string()).default([]),
  }),
});

const inline = z.string(); // supports `code` and **bold**

const mcq = z.object({
  id: z.string(),
  type: z.literal('mcq'),
  topic: z.string(),
  prompt: inline,
  code: z.string().optional(),
  options: z.array(inline).min(2),
  answer: z.number().int().nonnegative(),
  explanation: inline,
});

const truefalse = z.object({
  id: z.string(),
  type: z.literal('truefalse'),
  topic: z.string(),
  prompt: inline,
  code: z.string().optional(),
  answer: z.boolean(),
  explanation: inline,
});

const output = z.object({
  id: z.string(),
  type: z.literal('output'),
  topic: z.string(),
  prompt: inline,
  code: z.string().optional(),
  /** Accepted answers; compared ignoring case and whitespace. */
  accept: z.array(z.string()).min(1),
  explanation: inline,
});

const quizzes = defineCollection({
  loader: fromCourses('Quizzes', 'json'),
  schema: z.object({
    lecture: z.number(),
    questions: z.array(z.discriminatedUnion('type', [mcq, truefalse, output])),
  }),
});

const faq = defineCollection({
  loader: fromCourses('FAQ', 'json'),
  schema: z.object({
    lecture: z.number(),
    items: z.array(
      z.object({
        q: inline,
        a: inline,
        topic: z.string(),
        code: z.string().optional(),
      }),
    ),
  }),
});

export const collections = { notes, problemSolving, quizzes, faq };

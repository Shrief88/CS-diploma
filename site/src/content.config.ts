import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// All study content lives outside site/ so the Obsidian vault stays the source of truth.

const notes = defineCollection({
  loader: glob({ pattern: '*.md', base: '../Notes/CS505' }),
  schema: z.object({
    lecture: z.number(),
    tags: z.array(z.string()).default([]),
    source: z.string().optional(),
  }),
});

const problemSolving = defineCollection({
  loader: glob({ pattern: '*.md', base: '../ProblemSolving' }),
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
  loader: glob({ pattern: '*.json', base: '../Quizzes' }),
  schema: z.object({
    lecture: z.number(),
    questions: z.array(z.discriminatedUnion('type', [mcq, truefalse, output])),
  }),
});

const faq = defineCollection({
  loader: glob({ pattern: '*.json', base: '../FAQ' }),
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

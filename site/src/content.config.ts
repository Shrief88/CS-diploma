import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import type { CodeLanguage } from 'astro';
import { bundledLanguages, isSpecialLang } from 'shiki';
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

// Arabic versions live in an ar/ subfolder (CS505/Notes/ar/Lecture 1 - Pointers (ar).md). The English
// globs above don't recurse, so they never pick these up. source_hash is the first 12 hex chars of the
// sha256 of the English body it was translated from (`npm run hash -- <course> <n>` prints it).
const sourceHash = z.string().regex(/^[0-9a-f]{12}$/, 'source_hash must be 12 lowercase hex characters');

const notesAr = defineCollection({
  loader: fromCourses('Notes/ar', 'md'),
  schema: z.object({
    lecture: z.number(),
    tags: z.array(z.string()).default([]),
    source: z.string().optional(),
    source_hash: sourceHash,
  }),
});

const problemSolvingAr = defineCollection({
  loader: fromCourses('ProblemSolving/ar', 'md'),
  schema: z.object({
    lecture: z.number(),
    tags: z.array(z.string()).default([]),
    source_hash: sourceHash,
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
type CodeLangName = Extract<CodeLanguage, string>;
const codeLang = z
  .string()
  .refine((l): l is CodeLangName => l in bundledLanguages || isSpecialLang(l), 'Unknown Shiki codeLang')
  .optional();

const mcq = z.object({
  id: z.string(),
  type: z.literal('mcq'),
  topic: z.string(),
  prompt: inline,
  code: z.string().optional(),
  codeLang,
  options: z.array(inline).min(2),
  answer: z.number().int().nonnegative(),
  explanation: inline,
  /** Egyptian Arabic explanation (see ARABIC.md); if one question in a quiz has it, all must. */
  explanation_ar: inline.optional(),
});

const truefalse = z.object({
  id: z.string(),
  type: z.literal('truefalse'),
  topic: z.string(),
  prompt: inline,
  code: z.string().optional(),
  codeLang,
  answer: z.boolean(),
  explanation: inline,
  /** Egyptian Arabic explanation (see ARABIC.md); if one question in a quiz has it, all must. */
  explanation_ar: inline.optional(),
});

const output = z.object({
  id: z.string(),
  type: z.literal('output'),
  topic: z.string(),
  prompt: inline,
  code: z.string().optional(),
  codeLang,
  /** Accepted answers; compared ignoring case and whitespace. */
  accept: z.array(z.string()).min(1),
  explanation: inline,
  /** Egyptian Arabic explanation (see ARABIC.md); if one question in a quiz has it, all must. */
  explanation_ar: inline.optional(),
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
        codeLang,
        /** Egyptian Arabic question and answer for the /faq/ar/ page; topic and code stay English. */
        q_ar: inline.optional(),
        a_ar: inline.optional(),
      }),
    ),
  }),
});

export const collections = { notes, problemSolving, notesAr, problemSolvingAr, quizzes, faq };

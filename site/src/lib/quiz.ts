/**
 * Quiz logic shared by the quiz page's build-time markup and its browser script.
 * Everything here is pure (no DOM, no storage) so it can be unit tested.
 */

/** A saved answer: the choice index (as a string) or the typed output, and whether it was right. */
export type SavedAnswer = { choice: string; correct: boolean };
/** Saved answers keyed on question id. Stored as JSON under `storageKey()`, so keep the shape stable. */
export type Saved = Record<string, SavedAnswer>;

type QuizQuestion =
  | { type: 'mcq'; options: string[]; answer: number }
  | { type: 'truefalse'; answer: boolean }
  | { type: 'output'; accept: string[] };

/** The buttons shown for a question; output questions have a text box instead. */
export const choicesFor = (q: QuizQuestion): string[] =>
  q.type === 'mcq' ? q.options : q.type === 'truefalse' ? ['True', 'False'] : [];

/** Index of the right button: True is 0 and False is 1. -1 for output questions. */
export const correctIndex = (q: QuizQuestion): number =>
  q.type === 'mcq' ? q.answer : q.type === 'truefalse' ? (q.answer ? 0 : 1) : -1;

/** localStorage key for a quiz. Users' saved answers live under it, so never change the format. */
export const storageKey = (quiz: string) => `quiz:${quiz}`;

/** Parses stored answers; anything missing or malformed counts as no answers. */
export function parseSaved(json: string | null): Saved {
  if (!json) return {};
  try {
    const v: unknown = JSON.parse(json);
    return v && typeof v === 'object' && !Array.isArray(v) ? (v as Saved) : {};
  } catch {
    return {};
  }
}

/** Drops answers for questions that are no longer in the quiz. Mutates and returns `saved`. */
export function pruneSaved(saved: Saved, ids: Iterable<string>): Saved {
  const keep = new Set(ids);
  for (const id of Object.keys(saved)) if (!keep.has(id)) delete saved[id];
  return saved;
}

/** Typed output is compared ignoring case and all whitespace. */
export const normalizeOutput = (s: string) => s.toLowerCase().replace(/\s+/g, '');

/** What a question's markup carries for grading (read from its data attributes). */
export type GradeInput = { type: string; correct?: string; accept?: string[] };

/** Whether `choice` answers the question: a choice index for mcq/truefalse, typed text for output. */
export function grade(q: GradeInput, choice: string): boolean {
  if (q.type === 'output') return (q.accept ?? []).some((a) => normalizeOutput(a) === normalizeOutput(choice));
  return choice === q.correct;
}

/** The verdict line under an answered question. */
export function verdict(correct: boolean, accept?: string[] | null): string {
  if (correct) return 'Correct.';
  return accept?.length ? `Not quite. The answer is ${accept[0]}.` : 'Not quite.';
}

export type ScoreSummary = {
  right: number;
  done: number;
  /** Width of the green and red meter segments, in percent of the whole quiz. */
  goodPct: number;
  badPct: number;
  finished: boolean;
  perfect: boolean;
  title: string;
  /** Text for the done card; empty until the quiz is finished. */
  message: string;
};

/** Score bar and done card contents for the current answers. */
export function scoreSummary(saved: Saved, total: number): ScoreSummary {
  const vals = Object.values(saved);
  const right = vals.filter((v) => v.correct).length;
  const done = vals.length;
  const finished = done >= total;
  const perfect = finished && right === total;
  let message = '';
  if (finished) {
    const pct = Math.round((right / total) * 100);
    message = perfect
      ? `${total === 1 ? 'You got it right' : `All ${total} questions right`}. Nicely done.`
      : `You got ${right} of ${total} (${pct}%). Use "Retry missed" to try the ones you got wrong again.`;
  }
  return {
    right,
    done,
    goodPct: (right / total) * 100,
    badPct: ((done - right) / total) * 100,
    finished,
    perfect,
    title: perfect ? 'Perfect score!' : 'Finished',
    message,
  };
}

/**
 * Which explanation a question shows: Arabic only when the reader chose Arabic and the question has
 * one. Nothing saved (null) counts as English.
 */
export const explanationLang = (pref: 'en' | 'ar' | null, hasArabic: boolean): 'en' | 'ar' =>
  pref === 'ar' && hasArabic ? 'ar' : 'en';

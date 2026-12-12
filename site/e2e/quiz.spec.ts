import type { Locator, Page } from '@playwright/test';
import { expect, test } from './fixtures';
// Answers come from the quiz itself, so editing its content doesn't break these tests.
import quiz from '../../CS505/Quizzes/lecture-5.json' with { type: 'json' };
import quiz1 from '../../CS505/Quizzes/lecture-1.json' with { type: 'json' };

type Question = (typeof quiz.questions)[number];
const URL = '/cs505/lectures/5/quiz/';
const KEY = 'quiz:cs505:lecture-5';
const total = quiz.questions.length;

const ofType = (type: string) => {
  const q = quiz.questions.find((q) => q.type === type);
  if (!q) throw new Error(`lecture 5 quiz has no ${type} question`);
  return q;
};
const mcq = ofType('mcq');
const tf = ofType('truefalse');
const out = ofType('output');

/** Index of the right button: the mcq answer, or 0 for True and 1 for False. */
const rightIndex = (q: Question) => (q.type === 'truefalse' ? (q.answer ? 0 : 1) : Number(q.answer));

const item = (page: Page, q: Question) => page.locator(`li.q[data-id="${q.id}"]`);
const verdict = (li: Locator) => li.locator('.verdict');

async function answer(page: Page, q: Question, right: boolean, typed?: string) {
  const li = item(page, q);
  if (q.type === 'output') {
    await li.locator('.q-input').fill(typed ?? (right ? q.accept![0] : 'definitely wrong'));
    await li.getByRole('button', { name: 'Check' }).click();
  } else {
    const n = q.type === 'truefalse' ? 2 : q.options!.length;
    const i = right ? rightIndex(q) : (rightIndex(q) + 1) % n;
    await li.locator(`.choice[data-index="${i}"]`).click();
  }
}

const score = (page: Page) => page.locator('.scorebar .score-text');
const stored = (page: Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), KEY);

test.beforeEach(async ({ page }) => {
  await page.goto(URL);
});

test('grades each question type and saves the answers', async ({ page }) => {
  await answer(page, mcq, true);
  await expect(verdict(item(page, mcq))).toHaveText('Correct.');
  await expect(item(page, mcq)).toHaveClass(/is-right/);

  await answer(page, tf, false);
  await expect(verdict(item(page, tf))).toHaveText('Not quite.');
  await expect(item(page, tf).locator('.choice.right')).toHaveAttribute('data-index', String(rightIndex(tf)));

  // Typed output ignores spacing (and case; unit-tested in src/lib/quiz.test.ts).
  const messy = `  ${out.accept![0].toUpperCase().replace(/ /g, '   ')} `;
  await answer(page, out, true, messy);
  await expect(verdict(item(page, out))).toHaveText('Correct.');

  await expect(score(page)).toContainText(`2 correct · 3 / ${total} answered`);
  // This shape is what users already have saved; it must not change.
  expect(await stored(page)).toEqual({
    [mcq.id]: { choice: String(rightIndex(mcq)), correct: true },
    [tf.id]: { choice: String((rightIndex(tf) + 1) % 2), correct: false },
    [out.id]: { choice: messy.trim(), correct: true },
  });

  await page.reload();
  await expect(score(page)).toContainText(`2 correct · 3 / ${total} answered`);
  await expect(item(page, tf)).toHaveClass(/is-wrong/);
  await expect(item(page, out).locator('.q-input')).toBeDisabled();
});

test('shows the expected output after a wrong answer', async ({ page }) => {
  await answer(page, out, false);
  await expect(verdict(item(page, out))).toHaveText(`Not quite. The answer is ${out.accept![0]}.`);
});

test('moves focus to the verdict after answering', async ({ page }) => {
  await answer(page, mcq, false);
  await expect(item(page, mcq).locator('.feedback')).toBeFocused();
});

test('restores saved answers and drops ones for removed questions', async ({ page }) => {
  await page.evaluate(
    ([k, id]) =>
      localStorage.setItem(
        k,
        JSON.stringify({
          [id]: { choice: '0', correct: false },
          'l5-removed-question': { choice: '1', correct: true },
        }),
      ),
    [KEY, mcq.id],
  );
  await page.reload();
  await expect(item(page, mcq)).toHaveClass(/answered/);
  await expect(score(page)).toContainText(`0 correct · 1 / ${total} answered`);
});

test('treats corrupt saved data as no answers', async ({ page }) => {
  await page.evaluate((k) => localStorage.setItem(k, '{not json'), KEY);
  await page.reload();
  await expect(score(page)).toContainText(`0 correct · 0 / ${total} answered`);
  await answer(page, mcq, true);
  await expect(score(page)).toContainText(`1 correct · 1 / ${total} answered`);
});

test('retry missed clears wrong answers only; start over clears all', async ({ page }) => {
  await answer(page, mcq, true);
  await answer(page, tf, false);
  await page.locator('.scorebar').getByRole('button', { name: 'Retry missed' }).click();
  await expect(item(page, mcq)).toHaveClass(/answered/);
  await expect(item(page, tf)).not.toHaveClass(/answered/);
  await expect(score(page)).toContainText(`1 correct · 1 / ${total} answered`);

  await page.locator('.scorebar').getByRole('button', { name: 'Start over' }).click();
  await expect(page.locator('li.q.answered')).toHaveCount(0);
  expect(await stored(page)).toEqual({});
});

test('finishing shows the score, and fixing mistakes gives a perfect score', async ({ page }) => {
  const done = page.locator('.done-card');
  for (const q of quiz.questions) await answer(page, q, q.id !== out.id);

  await expect(done).toBeVisible();
  await expect(done.locator('.done-title')).toHaveText('Finished');
  const pct = Math.round(((total - 1) / total) * 100);
  await expect(done.locator('.done-text')).toHaveText(
    `You got ${total - 1} of ${total} (${pct}%). Use "Retry missed" to try the ones you got wrong again.`,
  );

  await done.getByRole('button', { name: 'Retry missed' }).click();
  await expect(done).toBeHidden();
  await answer(page, out, true);
  await expect(done.locator('.done-title')).toHaveText('Perfect score!');
  await expect(done.locator('.done-text')).toHaveText(`All ${total} questions right. Nicely done.`);
  await expect(page.locator('[data-quiz]')).toHaveClass(/is-perfect/);
});

test('topic filters show only that topic', async ({ page }) => {
  const topic = mcq.topic;
  await page.locator('.filters').getByRole('button', { name: topic, exact: true }).click();
  const count = quiz.questions.filter((q) => q.topic === topic).length;
  await expect(page.locator('li.q:visible')).toHaveCount(count);
  await page.locator('.filters').getByRole('button', { name: 'All topics' }).click();
  await expect(page.locator('li.q:visible')).toHaveCount(total);
});

test.describe('Arabic explanations', () => {
  // Lecture 1 is the Arabic pilot; its explanation_ar strings come from the quiz JSON.
  const URL1 = '/cs505/lectures/1/quiz/';
  const [first, second] = quiz1.questions.filter((q) => q.type === 'mcq');
  /** What inlineMd's HTML reads as: `code` and **bold** markers dropped. */
  const plain = (s: string) => s.replace(/`|\*\*/g, '');
  const at = (page: Page, id: string) => page.locator(`li.q[data-id="${id}"]`);
  const explain = (li: Locator, lang: string) => li.locator(`.explain[lang="${lang}"]`);

  test('the toggle shows explanation_ar, applies to every question and persists', async ({ page }) => {
    await page.goto(URL1);
    const li = at(page, first.id);
    await li.locator('.choice[data-index="0"]').click();
    await expect(explain(li, 'en')).toBeVisible();
    await expect(explain(li, 'ar')).toBeHidden();

    await li.getByRole('button', { name: 'عربي' }).click();
    await expect(explain(li, 'ar')).toBeVisible();
    await expect(explain(li, 'ar')).toHaveText(plain(first.explanation_ar!));
    await expect(explain(li, 'ar')).toHaveAttribute('dir', 'rtl');
    await expect(explain(li, 'en')).toBeHidden();
    expect(await page.evaluate(() => localStorage.getItem('lang'))).toBe('ar');

    // One choice for the whole quiz: the next answered question opens in Arabic too.
    const li2 = at(page, second.id);
    await li2.locator('.choice[data-index="0"]').click();
    await expect(explain(li2, 'ar')).toHaveText(plain(second.explanation_ar!));

    await page.reload();
    await expect(explain(li, 'ar')).toBeVisible();
    // The toggle is the same choice as the page switch, so the tabs follow it, live in both directions.
    const notesTab = page.getByRole('navigation', { name: 'Lecture sections' }).getByRole('link', { name: 'Notes' });
    await expect(notesTab).toHaveAttribute('href', '/cs505/lectures/1/ar/');
    await li.getByRole('button', { name: 'English' }).click();
    await expect(explain(li, 'en')).toBeVisible();
    await expect(explain(li2, 'en')).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem('lang'))).toBe('en');
    await expect(notesTab).toHaveAttribute('href', '/cs505/lectures/1/');
    await li.getByRole('button', { name: 'عربي' }).click();
    await expect(notesTab).toHaveAttribute('href', '/cs505/lectures/1/ar/');
  });

  test('the Arabic font downloads only once Arabic is shown', async ({ page }) => {
    const fonts: string[] = [];
    page.on('request', (r) => {
      if (/ibm-plex-sans-arabic/.test(r.url())) fonts.push(r.url());
    });
    await page.goto(URL1);
    await at(page, first.id).locator('.choice[data-index="0"]').click();
    await page.waitForLoadState('networkidle');
    expect(fonts).toEqual([]);
    const font = page.waitForRequest(/ibm-plex-sans-arabic/);
    await at(page, first.id).getByRole('button', { name: 'عربي' }).click();
    await font;
  });

  test('lecture 5 shows the translated explanation after switching to Arabic', async ({ page }) => {
    await answer(page, mcq, true);
    const li = item(page, mcq);
    await li.getByRole('button', { name: 'عربي' }).click();
    await expect(explain(li, 'ar')).toBeVisible();
    await expect(explain(li, 'ar')).toHaveText(plain(mcq.explanation_ar));
    await expect(explain(li, 'en')).toBeHidden();
  });
});

import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';
import faq1 from '../../CS505/FAQ/lecture-1.json' with { type: 'json' };

// One page per template (see CLAUDE.md's Lighthouse section).
const pages = [
  '/',
  '/cs505/',
  '/cs505/lectures/5/',
  '/cs505/lectures/5/problem-solving/',
  '/cs505/lectures/5/quiz/',
  '/cs505/lectures/5/faq/',
  // Arabic pilot (lecture 1)
  '/cs505/lectures/1/ar/',
  '/cs505/lectures/1/problem-solving/ar/',
  '/cs505/lectures/1/faq/ar/',
];

for (const path of pages) {
  test(`${path} loads`, async ({ page }) => {
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
  });
}

test('theme follows the saved choice and the toggle persists it', async ({ page }) => {
  const html = page.locator('html');
  await page.goto('/');
  await page.evaluate(() => localStorage.setItem('theme', 'dark'));
  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'dark');

  await page.getByRole('button', { name: 'Toggle dark mode' }).click();
  await expect(html).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'light');
});

test('mermaid renders on pages with diagrams', async ({ page }) => {
  await page.goto('/cs505/lectures/5/');
  await expect(page.locator('pre.mermaid svg').first()).toBeVisible();
});

test('mermaid re-renders when the theme changes', async ({ page }) => {
  await page.goto('/cs505/lectures/5/');
  const svg = page.locator('pre.mermaid svg').first();
  await expect(svg).toBeVisible();
  const before = await svg.innerHTML();
  await page.getByRole('button', { name: 'Toggle dark mode' }).click();
  await expect.poll(() => svg.innerHTML()).not.toBe(before);
});

test('pages without diagrams never load mermaid', async ({ page }) => {
  const requested: string[] = [];
  page.on('request', (r) => {
    if (/mermaid/i.test(r.url())) requested.push(r.url());
  });
  await page.goto('/cs505/lectures/5/quiz/');
  await page.waitForLoadState('networkidle');
  expect(requested).toEqual([]);
});

test.describe('Arabic pages (lecture 1 pilot)', () => {
  const L = '/cs505/lectures/1/';
  const saved = (page: Page) => page.evaluate(() => localStorage.getItem('lang'));
  const save = (page: Page, lang: string) => page.evaluate((l) => localStorage.setItem('lang', l), lang);
  /** What inlineMd's HTML reads as: `code` and **bold** markers dropped. */
  const plain = (s: string) => s.replace(/`|\*\*/g, '');

  test('the switch moves between /faq/ and /faq/ar/; the English FAQ is unchanged', async ({ page }) => {
    await page.goto(`${L}faq/`);
    await expect(page.locator('h1')).toHaveText('Common questions');
    await expect(page.locator('[data-faq]')).not.toHaveAttribute('dir');
    await expect(page.locator('.item .q').first()).toHaveText(plain(faq1.items[0].q));

    await page.getByRole('link', { name: 'عربي' }).click();
    await expect(page).toHaveURL(`${L}faq/ar/`);
    expect(await saved(page)).toBe('ar');
    const wrap = page.locator('[data-faq]');
    await expect(wrap).toHaveAttribute('dir', 'rtl');
    await expect(wrap).toHaveAttribute('lang', 'ar');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('.item')).toHaveCount(faq1.items.length);
    await expect(page.locator('.item .q').first()).toHaveText(plain(faq1.items[0].q_ar!));
    // Code blocks stay English, left-to-right, and keep their lines.
    await page.locator('.item summary').first().click();
    const pre = page.locator('.item pre.astro-code').first();
    expect(await pre.evaluate((el) => getComputedStyle(el).direction)).toBe('ltr');
    expect(await pre.innerText()).toBe(faq1.items[0].code);
    // Topic labels stay English, and the chips still filter.
    const topic = faq1.items[0].topic;
    await page.locator('.filters').getByRole('button', { name: topic, exact: true }).click();
    await expect(page.locator('.item:visible')).toHaveCount(faq1.items.filter((i) => i.topic === topic).length);

    await page.getByRole('link', { name: 'English' }).click();
    await expect(page).toHaveURL(`${L}faq/`);
    expect(await saved(page)).toBe('en');
  });

  test('with Arabic saved, English pages that have an Arabic version redirect', async ({ page }) => {
    await page.goto('/');
    await save(page, 'ar');
    for (const path of [L, `${L}problem-solving/`, `${L}faq/`]) {
      await page.goto(path);
      await expect(page).toHaveURL(`${path}ar/`);
    }
    // Clicking "English" saves en, which turns the redirect off.
    await page.getByRole('link', { name: 'English' }).click();
    await expect(page).toHaveURL(`${L}faq/`);
    await page.reload();
    await expect(page).toHaveURL(`${L}faq/`);
  });

  test('with Arabic saved, links go straight to the Arabic pages, with no redirect', async ({ page }) => {
    await page.goto('/');
    await save(page, 'ar');
    await page.goto('/cs505/');
    const card = page.locator('.card').filter({ has: page.locator('.num', { hasText: /^Lecture 1$/ }) });
    await expect(card.getByRole('link', { name: 'Notes' })).toHaveAttribute('href', `${L}ar/`);
    await expect(card.getByRole('link', { name: 'Problem solving' })).toHaveAttribute(
      'href',
      `${L}problem-solving/ar/`,
    );
    await expect(card.getByRole('link', { name: /^Common questions/ })).toHaveAttribute('href', `${L}faq/ar/`);
    await expect(card.getByRole('link', { name: /^Quiz/ })).toHaveAttribute('href', `${L}quiz/`);
    // Lectures without Arabic keep their English links.
    const card5 = page.locator('.card').filter({ has: page.locator('.num', { hasText: /^Lecture 5$/ }) });
    await expect(card5.getByRole('link', { name: 'Notes' })).toHaveAttribute('href', '/cs505/lectures/5/');

    // The English page is never requested: one load, straight to Arabic.
    const docs: string[] = [];
    page.on('request', (r) => {
      if (r.resourceType() === 'document') docs.push(new URL(r.url()).pathname);
    });
    await card.getByRole('link', { name: 'Notes' }).click();
    await expect(page).toHaveURL(`${L}ar/`);
    expect(docs).toEqual([`${L}ar/`]);

    // On the quiz (no Arabic page), the tabs lead to the Arabic pages too; the switch keeps its own target.
    await page.goto(`${L}quiz/`);
    const tabs = page.getByRole('navigation', { name: 'Lecture sections' });
    await expect(tabs.getByRole('link', { name: 'Notes' })).toHaveAttribute('href', `${L}ar/`);
    await page.goto(`${L}ar/`);
    await expect(page.getByRole('link', { name: 'English' })).toHaveAttribute('href', L);
  });

  test('with nothing saved, links stay English', async ({ page }) => {
    await page.goto('/cs505/');
    const card = page.locator('.card').filter({ has: page.locator('.num', { hasText: /^Lecture 1$/ }) });
    await expect(card.getByRole('link', { name: 'Notes' })).toHaveAttribute('href', L);
  });

  test('pages without an Arabic version never redirect', async ({ page }) => {
    await page.goto('/');
    await save(page, 'ar');
    for (const path of ['/cs505/lectures/5/', '/cs505/lectures/5/faq/', `${L}quiz/`]) {
      await page.goto(path);
      await expect(page).toHaveURL(path);
      await expect(page.getByRole('link', { name: 'عربي' })).toHaveCount(0);
    }
  });

  test('a shared /ar/ link stays put with nothing saved, and goes to English with English saved', async ({ page }) => {
    await page.goto(`${L}ar/`);
    await expect(page).toHaveURL(`${L}ar/`);
    await save(page, 'en');
    await page.goto(`${L}ar/`);
    await expect(page).toHaveURL(L);
  });

  for (const path of [`${L}ar/`, `${L}problem-solving/ar/`]) {
    test(`${path}: right-to-left content, left-to-right code, and the switch`, async ({ page }) => {
      await page.goto(path);
      const article = page.locator('article.prose');
      await expect(article).toHaveAttribute('dir', 'rtl');
      await expect(article).toHaveAttribute('lang', 'ar');
      const dir = (sel: string) =>
        article
          .locator(sel)
          .first()
          .evaluate((el) => getComputedStyle(el).direction);
      expect(await dir('pre.astro-code')).toBe('ltr');
      expect(await dir(':not(pre) > code')).toBe('ltr');
      expect(await article.evaluate((el) => getComputedStyle(el).direction)).toBe('rtl');
      // The header and "On this page" stay English and left-to-right; only the Arabic headings in it are marked Arabic.
      const toc = page.locator('.toc');
      expect(await toc.evaluate((el) => getComputedStyle(el).direction)).toBe('ltr');
      await expect(toc.locator('.toc-title')).not.toHaveAttribute('lang');
      await expect(toc.locator('.toc-cta')).not.toHaveAttribute('lang');
      const entries = toc.locator('li a');
      expect(await entries.count()).toBeGreaterThan(0);
      for (const a of await entries.all()) {
        await expect(a).toHaveAttribute('lang', 'ar');
        await expect(a).toHaveAttribute('dir', 'auto');
      }

      const en = path.replace(/ar\/$/, '');
      await page.getByRole('link', { name: 'English' }).click();
      await expect(page).toHaveURL(en);
      await expect(page.locator('article.prose')).not.toHaveAttribute('dir');
      await expect(page.locator('.toc li a').first()).not.toHaveAttribute('lang');
      await page.getByRole('link', { name: 'عربي' }).click();
      await expect(page).toHaveURL(path);
    });
  }

  test('tabs on Arabic pages lead to the Arabic pages, and the quiz tab to the quiz', async ({ page }) => {
    await page.goto(`${L}ar/`);
    const tabs = page.getByRole('navigation', { name: 'Lecture sections' });
    await expect(tabs.getByRole('link', { name: 'Notes' })).toHaveAttribute('href', `${L}ar/`);
    await expect(tabs.getByRole('link', { name: 'Problem solving' })).toHaveAttribute(
      'href',
      `${L}problem-solving/ar/`,
    );
    await expect(tabs.getByRole('link', { name: 'Common questions' })).toHaveAttribute('href', `${L}faq/ar/`);
    await expect(tabs.getByRole('link', { name: /^Quiz/ })).toHaveAttribute('href', `${L}quiz/`);
  });

  test('mermaid renders on the Arabic note', async ({ page }) => {
    await page.goto(`${L}ar/`);
    await expect(page.locator('pre.mermaid svg').first()).toBeVisible();
  });

  test('English pages never load the Arabic font', async ({ page }) => {
    const fonts: string[] = [];
    page.on('request', (r) => {
      if (/ibm-plex-sans-arabic/.test(r.url())) fonts.push(r.url());
    });
    for (const path of [L, `${L}faq/`, `${L}problem-solving/`]) {
      await page.goto(path);
      await page.waitForLoadState('networkidle');
    }
    expect(fonts).toEqual([]);
  });
});

import { expect, test } from './fixtures';

// One page per template (see CLAUDE.md's Lighthouse section).
const pages = [
  '/',
  '/cs505/',
  '/cs505/lectures/5/',
  '/cs505/lectures/5/problem-solving/',
  '/cs505/lectures/5/quiz/',
  '/cs505/lectures/5/faq/',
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

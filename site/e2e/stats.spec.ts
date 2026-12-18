import { expect, test } from './fixtures';

const TOKEN = 'test-stats-token';

const sampleStats = (over: Record<string, unknown> = {}) => ({
  windowDays: 30,
  since: '2026-11-18T12:00:00Z',
  course: null,
  totals: { requests: 15, ok: 14, exhausted503: 1, approxUserDays: 9 },
  byDay: [
    { day: '2026-12-18', requests: 10, ok: 10, exhausted503: 0, approxUsers: 6 },
    { day: '2026-12-17', requests: 5, ok: 4, exhausted503: 1, approxUsers: 3 },
  ],
  byCourse: [{ course: 'CS505', requests: 15, ok: 14, exhausted503: 1 }],
  topLectures: [{ course: 'CS505', lecture: 1, tab: 'notes', requests: 12 }],
  topSections: [{ course: 'CS505', lecture: 1, tab: 'notes', activeHeading: '1. Pointers', requests: 7 }],
  byLang: [
    { lang: 'en', requests: 10 },
    { lang: 'ar', requests: 5 },
  ],
  byProvider: [
    { provider: 'gemini', model: 'gemini-3.8-flash', requests: 14, ok: 14, exhausted503: 0 },
    { provider: 'none', model: null, requests: 1, ok: 0, exhausted503: 1 },
  ],
  ...over,
});

test('/stats/ is unlisted (noindex), has one h1, no chat drawer, and gates on token', async ({ page, pageErrors }) => {
  await page.route('**/api/chat-stats**', (route) => {
    const auth = route.request().headers()['authorization'];
    if (auth !== `Bearer ${TOKEN}`) {
      return route.fulfill({ status: 401, json: { code: 'unauthorized', error: 'Unauthorized.' } });
    }
    const url = new URL(route.request().url());
    const days = Number(url.searchParams.get('days') ?? 30);
    const course = url.searchParams.get('course') || null;
    return route.fulfill({ status: 200, json: sampleStats({ windowDays: days, course }) });
  });

  await page.goto('/stats/');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('[data-chat]')).toHaveCount(0);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
  await expect(page.locator('meta[name="referrer"]')).toHaveAttribute('content', 'no-referrer');
  await expect(page.locator('[data-auth-panel]')).toBeVisible();
  await expect(page.locator('[data-dashboard]')).toBeHidden();

  // Bad token shows inline error and stays signed out.
  await page.locator('[data-token-input]').fill('wrong-token');
  await page.locator('[data-submit]').click();
  await expect(page.locator('[data-auth-error]')).toContainText('Invalid token');
  await expect(page.locator('[data-dashboard]')).toBeHidden();

  // Good token with "Remember on this device" loads dashboard and persists across reloads.
  await page.locator('[data-token-input]').fill(TOKEN);
  await page.locator('[data-remember]').check();
  await page.locator('[data-submit]').click();

  await expect(page.locator('[data-auth-panel]')).toBeHidden();
  await expect(page.locator('[data-dashboard]')).toBeVisible();
  await expect(page.locator('[data-kpi-requests]')).toHaveText('15');
  await expect(page.locator('[data-kpi-ok]')).toHaveText('14');
  await expect(page.locator('[data-kpi-503]')).toHaveText('1');
  await expect(page.locator('[data-kpi-users]')).toHaveText('9');
  await expect(page.locator('[data-sections]')).toContainText('1. Pointers');
  await expect(page.locator('[data-providers]')).toContainText('gemini-3.8-flash');

  // Changing window and course filters triggers a new authorized request.
  const filteredReq = page.waitForRequest(
    (r) => r.url().includes('/api/chat-stats?') && r.url().includes('days=7') && r.url().includes('course=CS505'),
  );
  await page.locator('[data-days]').selectOption('7');
  await page.locator('[data-course]').selectOption('CS505');
  expect((await filteredReq).headers()['authorization']).toBe(`Bearer ${TOKEN}`);

  // Reloading auto-loads using the saved localStorage token.
  await page.reload();
  await expect(page.locator('[data-dashboard]')).toBeVisible();
  await expect(page.locator('[data-kpi-requests]')).toHaveText('15');

  // Sign out clears stored token and returns to the prompt.
  await page.locator('[data-signout]').click();
  await expect(page.locator('[data-auth-panel]')).toBeVisible();
  await expect(page.locator('[data-dashboard]')).toBeHidden();
  await page.reload();
  await expect(page.locator('[data-auth-panel]')).toBeVisible();
  // The browser itself logs the intentional 401 from the invalid-token check above.
  for (let i = pageErrors.length - 1; i >= 0; i--) if (/status of 401/.test(pageErrors[i])) pageErrors.splice(i, 1);
});

test('/stats/ fits cleanly on a mobile viewport without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route('**/api/chat-stats**', (route) => route.fulfill({ status: 200, json: sampleStats() }));
  await page.goto('/stats/');
  await page.locator('[data-token-input]').fill(TOKEN);
  await page.locator('[data-submit]').click();
  await expect(page.locator('[data-dashboard]')).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(overflow).toBe(false);
});

test('/stats/ stays usable when signing out mid-request, renders unsafe courses as plain text, and shows empty state', async ({
  page,
}) => {
  let releaseDelayed!: () => void;
  const delayedGate = new Promise<void>((resolve) => {
    releaseDelayed = resolve;
  });
  let callCount = 0;

  await page.route('**/api/chat-stats**', async (route) => {
    callCount++;
    if (callCount === 1) {
      return route.fulfill({
        status: 200,
        json: sampleStats({
          topLectures: [
            { course: 'CS505', lecture: 1, tab: 'notes', requests: 12 },
            { course: '/evil.example', lecture: 1, tab: 'notes', requests: 3 },
          ],
        }),
      });
    }
    if (callCount === 2) {
      await delayedGate;
      return route.fulfill({ status: 200, json: sampleStats() });
    }
    return route.fulfill({
      status: 200,
      json: sampleStats({
        totals: { requests: 0, ok: 0, exhausted503: 0, approxUserDays: 0 },
        byDay: [],
        byCourse: [],
        topLectures: [],
        topSections: [],
        byLang: [],
        byProvider: [],
      }),
    });
  });

  await page.goto('/stats/');
  await page.locator('[data-token-input]').fill(TOKEN);
  await page.locator('[data-submit]').click();
  await expect(page.locator('[data-dashboard]')).toBeVisible();

  // Safe course is a link; unsafe course (/evil.example) renders as plain text, not an off-site link.
  await expect(page.locator('[data-lectures] a')).toHaveCount(1);
  await expect(page.locator('[data-lectures]')).toContainText('/evil.example L1');

  // Trigger a delayed refresh and click Sign out before it finishes: submit button must be re-enabled.
  await page.locator('[data-refresh]').click();
  await page.locator('[data-signout]').click();
  releaseDelayed();
  await expect(page.locator('[data-auth-panel]')).toBeVisible();
  await expect(page.locator('[data-submit]')).toBeEnabled();

  // Signing back in works and renders the empty state cleanly.
  await page.locator('[data-token-input]').fill(TOKEN);
  await page.locator('[data-submit]').click();
  await expect(page.locator('[data-empty]')).toBeVisible();
  await expect(page.locator('[data-dash-body]')).toBeHidden();
});

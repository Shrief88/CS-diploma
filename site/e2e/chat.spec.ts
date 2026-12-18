import type { Page, Request, Route } from '@playwright/test';
import { expect, test } from './fixtures';

// The study assistant (src/components/ChatDrawer.astro). `astro preview` has no /api/chat (it's a
// Cloudflare Pages Function), so every test that opens the drawer mocks it.

const L = '/cs505/lectures/1/';

const sse = (events: [string, unknown][]) =>
  events.map(([e, d]) => `event: ${e}\ndata: ${JSON.stringify(d)}\n\n`).join('');
const answer = (text: string) =>
  sse([
    ['meta', { provider: 'groq', model: 'test' }],
    ...text.split(/(?<=\n)/).map((t): [string, unknown] => ['delta', { text: t }]),
    ['done', {}],
  ]);

interface ChatMock {
  posts: Record<string, any>[];
  /** What the next POSTs answer with (the last one repeats). */
  replies: ((route: Route) => Promise<void>)[];
}

async function mockChat(page: Page, config = { enabled: true, turnstileSiteKey: null as string | null }) {
  const mock: ChatMock = { posts: [], replies: [] };
  await page.route('**/api/chat', async (route) => {
    const req = route.request();
    if (req.method() === 'GET') return route.fulfill({ json: config });
    mock.posts.push(req.postDataJSON());
    const reply = mock.replies.length > 1 ? mock.replies.shift()! : mock.replies[0];
    return reply ? reply(route) : route.fulfill({ status: 200, contentType: 'text/event-stream', body: answer('OK') });
  });
  return mock;
}

const streamed = (text: string) => (route: Route) =>
  route.fulfill({ status: 200, contentType: 'text/event-stream; charset=utf-8', body: answer(text) });

const fab = (page: Page) => page.getByRole('button', { name: 'Ask AI' });
const drawer = (page: Page) => page.getByRole('dialog', { name: 'Study assistant' });

test.describe('where the assistant appears', () => {
  for (const path of [L, `${L}problem-solving/`, `${L}faq/`, `${L}ar/`, `${L}problem-solving/ar/`, `${L}faq/ar/`]) {
    test(`${path} has the chat button`, async ({ page }) => {
      await page.goto(path);
      await expect(fab(page)).toBeVisible();
      await expect(page.locator('h1')).toHaveCount(1);
    });
  }
  for (const path of ['/', '/cs505/', `${L}quiz/`, '/cs505/lectures/5/quiz/']) {
    test(`${path} has no chat`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('[data-chat]')).toHaveCount(0);
    });
  }
});

test('nothing loads until the drawer opens; then the lecture context and settings do', async ({ page }) => {
  const requested: string[] = [];
  page.on('request', (r: Request) => requested.push(new URL(r.url()).pathname));
  await mockChat(page);
  await page.goto(L);
  await page.waitForLoadState('networkidle');
  expect(requested.filter((p) => p.startsWith('/chat-context/') || p === '/api/chat')).toEqual([]);
  expect(requested.some((p) => p.includes('turnstile'))).toBe(false);

  const ctx = page.waitForResponse((r) => r.url().endsWith('/chat-context/cs505/1.json'));
  await fab(page).click();
  expect((await ctx).status()).toBe(200);
  await expect(drawer(page)).toBeVisible();
  await expect(fab(page)).toHaveAttribute('aria-expanded', 'true');
  await expect(drawer(page).getByRole('heading', { level: 2, name: 'Study assistant' })).toBeVisible();
  await expect(drawer(page).locator('[data-chip]')).toHaveCount(4);
  await expect(page.locator('h1')).toHaveCount(1);
  await expect.poll(() => requested.includes('/api/chat')).toBe(true);
  // No site key, so no Turnstile script.
  expect(requested.some((p) => p.includes('turnstile'))).toBe(false);
});

test('streams a grounded answer with left-to-right code, then sends history with a follow-up', async ({
  page,
  request,
}) => {
  const ctx = await (await request.get('/chat-context/cs505/1.json')).json();
  const section = ctx.chunks.find((c: any) => c.tab === 'notes' && c.lang === 'en' && /^4\./.test(c.heading));
  const mock = await mockChat(page);
  mock.replies = [
    streamed(
      'A pointer holds an **address**.\n\n```cpp\nint* p = &x;\n```\n\nSee **4. Null, valid and dangling pointers**.',
    ),
    streamed('Another one:\n\n- `p == nullptr` means no target'),
  ];
  await page.goto(`${L}#${section.slug}`);
  await expect(page.locator('.toc li a.active')).toHaveText(section.heading);

  await fab(page).click();
  const d = drawer(page);
  await expect(d.locator('[data-reading-text]')).toHaveText(section.heading);
  await d.getByRole('button', { name: 'Explain this section simply' }).click();

  const reply = d.locator('.chat-msg-assistant').first();
  await expect(reply.locator('strong').first()).toHaveText('address');
  const pre = reply.locator('pre');
  await expect(pre).toHaveAttribute('dir', 'ltr');
  await expect(pre).toHaveText('int* p = &x;');
  expect(await pre.evaluate((el) => getComputedStyle(el).direction)).toBe('ltr');
  await expect(reply).toHaveAttribute('dir', 'ltr');

  const first = mock.posts[0];
  expect(first.message).toBe('Explain this section simply');
  expect(first.history).toEqual([]);
  expect(first.context).toMatchObject({ course: 'CS505', lecture: 1, lang: 'en', tab: 'notes' });
  expect(first.context.activeHeading).toBe(section.heading);
  expect(first.context.excerpts[0].heading).toBe(section.heading);
  const chars = first.context.excerpts.reduce((n: number, e: any) => n + e.text.length, 0);
  expect(chars).toBeLessThanOrEqual(7500);

  const input = d.getByRole('textbox', { name: 'Your question' });
  await input.fill('Give me another example');
  await input.press('Enter');
  await expect(d.locator('.chat-msg-assistant')).toHaveCount(2);
  await expect(d.locator('.chat-msg-assistant').nth(1).locator('li code')).toHaveText('p == nullptr');
  expect(mock.posts[1].history.map((t: any) => t.role)).toEqual(['user', 'assistant']);
  expect(mock.posts[1].history[0].content).toBe('Explain this section simply');

  await d.getByRole('button', { name: 'Clear chat' }).click();
  await expect(d.locator('.chat-msg')).toHaveCount(0);
  await expect(d.locator('[data-chip]').first()).toBeVisible();
});

test('when the free providers are exhausted: a message, Retry and Copy prompt', async ({
  page,
  context,
  pageErrors,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const mock = await mockChat(page);
  mock.replies = [
    (route) =>
      route.fulfill({
        status: 503,
        json: { code: 'providers_exhausted', error: 'busy' },
      }),
    streamed('Back again.'),
  ];
  await page.goto(`${L}faq/`);
  await fab(page).click();
  const d = drawer(page);
  await d.getByRole('textbox', { name: 'Your question' }).fill('What is a dangling pointer?');
  await d.getByRole('button', { name: 'Send' }).click();

  const alert = d.getByRole('alert');
  await expect(alert).toContainText("today's quota");
  await alert.getByRole('button', { name: 'Copy prompt' }).click();
  await expect(alert.getByRole('button', { name: 'Copied!' })).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain('My question: What is a dangling pointer?');
  expect(copied).toContain('Lecture 1: Pointers');

  await alert.getByRole('button', { name: 'Retry' }).click();
  await expect(alert).toBeHidden();
  await expect(d.locator('.chat-msg-assistant')).toHaveText('Back again.');
  await expect(d.locator('.chat-msg-user')).toHaveCount(1);
  expect(mock.posts).toHaveLength(2);
  // The browser itself logs the 503; that's expected here.
  for (let i = pageErrors.length - 1; i >= 0; i--) if (/status of 503/.test(pageErrors[i])) pageErrors.splice(i, 1);
});

test('the drawer says so when the assistant is turned off', async ({ page }) => {
  const mock = await mockChat(page, { enabled: false, turnstileSiteKey: null });
  await page.goto(L);
  await fab(page).click();
  await drawer(page).getByRole('button', { name: 'Quiz me on this section' }).click();
  await expect(drawer(page).getByRole('alert')).toContainText("isn't available");
  expect(mock.posts).toEqual([]);
});

test('Escape and the close button close the drawer and return focus', async ({ page }) => {
  await mockChat(page);
  await page.goto(`${L}problem-solving/`);
  await fab(page).click();
  await expect(drawer(page)).toBeVisible();
  await expect(drawer(page).getByRole('textbox', { name: 'Your question' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(drawer(page)).toBeHidden();
  await expect(fab(page)).toBeFocused();
  await expect(fab(page)).toHaveAttribute('aria-expanded', 'false');

  await fab(page).click();
  await drawer(page).getByRole('button', { name: 'Close chat' }).click();
  await expect(drawer(page)).toBeHidden();
  await expect(fab(page)).toBeFocused();

  // A click on the backdrop, left of the panel.
  await fab(page).click();
  await page.mouse.click(20, 300);
  await expect(drawer(page)).toBeHidden();
});

test('Arabic pages get Arabic starter chips and right-to-left Arabic answers with left-to-right code', async ({
  page,
}) => {
  const mock = await mockChat(page);
  mock.replies = [streamed('الـ pointer بيشاور على object تاني.\n\n```cpp\nint* p = &x;\n```')];
  await page.goto(`${L}ar/`);
  await fab(page).click();
  const d = drawer(page);
  const chip = d.locator('[data-chip]').first();
  await expect(chip).toHaveText('اشرح الجزء ده ببساطة');
  await chip.click();
  const reply = d.locator('.chat-msg-assistant');
  await expect(reply).toHaveAttribute('dir', 'rtl');
  await expect(reply).toHaveAttribute('lang', 'ar');
  expect(await reply.locator('pre').evaluate((el) => getComputedStyle(el).direction)).toBe('ltr');
  expect(mock.posts[0].context.lang).toBe('ar');
  expect(mock.posts[0].context.excerpts.every((e: any) => e.href.includes('/ar/') || e.tab === 'faq')).toBe(true);
});

test('English pages never load the Arabic font, even with the chat open and an Arabic answer', async ({ page }) => {
  const fonts: string[] = [];
  page.on('request', (r) => {
    if (/ibm-plex-sans-arabic/.test(r.url())) fonts.push(r.url());
  });
  const mock = await mockChat(page);
  mock.replies = [streamed('الـ pointer بيشاور على object تاني.')];
  for (const path of [L, `${L}problem-solving/`, `${L}faq/`]) {
    await page.goto(path);
    await fab(page).click();
    await drawer(page).getByRole('button', { name: 'Show me a short code example' }).click();
    await expect(drawer(page).locator('.chat-msg-assistant')).toHaveAttribute('dir', 'rtl');
    await page.waitForLoadState('networkidle');
  }
  expect(fonts).toEqual([]);
});

test('clicking an in-page section citation closes the drawer and scrolls to the heading', async ({ page, request }) => {
  const ctx = await (await request.get('/chat-context/cs505/1.json')).json();
  const section = ctx.chunks.find((c: any) => c.tab === 'notes' && c.lang === 'en' && /^4\./.test(c.heading));
  const mock = await mockChat(page);
  mock.replies = [streamed(`Check [${section.heading}](${section.href}) for details.`)];
  await page.goto(L);
  await fab(page).click();
  const d = drawer(page);
  await d.getByRole('textbox', { name: 'Your question' }).fill('Where is null?');
  await d.getByRole('button', { name: 'Send' }).click();
  const link = d.locator('.chat-msg-assistant a').first();
  await expect(link).toHaveText(section.heading);
  await link.click();
  await expect(d).toBeHidden();
  await expect(page).toHaveURL(new RegExp(`#${section.slug}$`));
});

test('mid-stream interruption does not keep broken turn on Retry', async ({ page }) => {
  const mock = await mockChat(page);
  mock.replies = [
    (route) =>
      route.fulfill({
        status: 200,
        contentType: 'text/event-stream; charset=utf-8',
        body: sse([
          ['meta', { provider: 'groq', model: 'test' }],
          ['delta', { text: 'Half an ans' }],
          ['error', { code: 'stream_interrupted', error: 'cut off' }],
        ]),
      }),
    streamed('Complete answer.'),
  ];
  await page.goto(L);
  await fab(page).click();
  const d = drawer(page);
  await d.getByRole('textbox', { name: 'Your question' }).fill('Explain pointers');
  await d.getByRole('button', { name: 'Send' }).click();
  const alert = d.getByRole('alert');
  await expect(alert).toContainText('cut off');
  await alert.getByRole('button', { name: 'Retry' }).click();
  await expect(alert).toBeHidden();
  await expect(d.locator('.chat-msg-assistant')).toHaveCount(1);
  await expect(d.locator('.chat-msg-assistant')).toHaveText('Complete answer.');
  expect(mock.posts[1].history).toEqual([]);
});

test('Turnstile supplies a fresh token per turn and recovers after error-callback + Retry', async ({ page }) => {
  await page.route('https://challenges.cloudflare.com/turnstile/v0/api.js*', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/javascript',
      body: `
        window.__tsCalls = 0;
        window.turnstile = {
          render(el, opts) {
            window.__tsOpts = opts;
            setTimeout(() => opts.callback('tok-' + (++window.__tsCalls)), 10);
            return 'w-1';
          },
          reset() {
            const opts = window.__tsOpts;
            if (window.__tsFailNext) {
              window.__tsFailNext = false;
              setTimeout(() => opts['error-callback'](), 10);
            } else {
              setTimeout(() => opts.callback('tok-' + (++window.__tsCalls)), 10);
            }
          }
        };
      `,
    }),
  );
  const mock = await mockChat(page, { enabled: true, turnstileSiteKey: 'site-key-1' });
  mock.replies = [streamed('First reply'), streamed('Recovered reply')];

  await page.goto(L);
  await fab(page).click();
  const d = drawer(page);
  const input = d.getByRole('textbox', { name: 'Your question' });

  await input.fill('First question');
  await input.press('Enter');
  await expect(d.locator('.chat-msg-assistant').first()).toHaveText('First reply');
  expect(mock.posts[0].turnstileToken).toBe('tok-1');

  // Force the next Turnstile challenge to fail, verify fail-fast (no doomed POST), then Retry succeeds with fresh token.
  await page.evaluate(() => {
    (window as any).__tsFailNext = true;
  });
  await input.fill('Second question');
  await input.press('Enter');
  const alert = d.getByRole('alert');
  await expect(alert).toContainText('verify this browser');
  expect(mock.posts).toHaveLength(1);

  await alert.getByRole('button', { name: 'Retry' }).click();
  await expect(alert).toBeHidden();
  await expect(d.locator('.chat-msg-assistant').nth(1)).toHaveText('Recovered reply');
  expect(mock.posts).toHaveLength(2);
  expect(mock.posts[1].turnstileToken).toBe('tok-2');
});

test('shows thinking indicator while waiting, visually distinguishes user vs AI messages, and updates privacy footer', async ({
  page,
}) => {
  let releaseReply!: () => void;
  const replyReady = new Promise<void>((resolve) => {
    releaseReply = resolve;
  });
  let releaseSecond!: () => void;
  const secondReady = new Promise<void>((resolve) => {
    releaseSecond = resolve;
  });

  const mock = await mockChat(page);
  mock.replies = [
    async (route) => {
      await replyReady;
      await route.fulfill({
        status: 200,
        contentType: 'text/event-stream; charset=utf-8',
        body: answer('Here is the answer.'),
      });
    },
    async (route) => {
      await secondReady;
      await route.fulfill({
        status: 200,
        contentType: 'text/event-stream; charset=utf-8',
        body: answer('Never shown'),
      });
    },
  ];

  await page.goto(L);
  await fab(page).click();
  const d = drawer(page);

  // Privacy footer no longer mentions free AI tiers, keeps personal information guidance.
  const privacy = d.locator('.chat-privacy');
  await expect(privacy).toContainText("Don't share personal information");
  await expect(privacy).not.toContainText(/free AI/i);

  // Send a question and verify the thinking indicator appears immediately while waiting.
  const input = d.getByRole('textbox', { name: 'Your question' });
  await input.fill('Hi');
  await input.press('Enter');

  const pendingMsg = d.locator('.chat-msg-assistant.chat-pending');
  await expect(pendingMsg).toBeVisible();
  await expect(pendingMsg.getByRole('status')).toContainText('Checking the lecture notes…');
  await expect(d.getByRole('button', { name: 'Stop' })).toBeVisible();

  // Release the reply and confirm the thinking state is replaced by the answer.
  releaseReply();
  const reply = d.locator('.chat-msg-assistant').first();
  await expect(reply).toHaveText('Here is the answer.');
  await expect(d.locator('.chat-msg-assistant.chat-pending')).toHaveCount(0);

  // User and assistant messages are visually distinct (backgrounds, alignment, and role labels).
  await expect(d.locator('.chat-turn-user .chat-role')).toHaveText('You');
  await expect(d.locator('.chat-turn-assistant .chat-role')).toHaveText('Assistant');

  const userMsg = d.locator('.chat-msg-user').first();
  const styles = await Promise.all([
    userMsg.evaluate((el) => getComputedStyle(el).backgroundColor),
    reply.evaluate((el) => getComputedStyle(el).backgroundColor),
  ]);
  expect(styles[0]).not.toBe('rgba(0, 0, 0, 0)');
  expect(styles[1]).not.toBe('rgba(0, 0, 0, 0)');
  expect(styles[0]).not.toBe(styles[1]);

  const userBox = (await userMsg.boundingBox())!;
  const replyBox = (await reply.boundingBox())!;
  expect(userBox.x).toBeGreaterThan(replyBox.x);

  // Stopping while thinking removes the pending assistant turn cleanly.
  await input.fill('Cancel me');
  await input.press('Enter');
  await expect(d.locator('.chat-msg-assistant.chat-pending')).toBeVisible();
  await d.getByRole('button', { name: 'Stop' }).click();
  releaseSecond();
  await expect(d.locator('.chat-turn-assistant')).toHaveCount(1);
  await expect(d.getByRole('button', { name: 'Send' })).toBeVisible();
});

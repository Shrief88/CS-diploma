import { describe, expect, it, vi } from 'vitest';
import {
  buildTutorMessages,
  createThinkFilter,
  DEFAULT_MODELS,
  geminiText,
  handleChatConfig,
  handleChatRequest,
  isRestrictedGeminiRegion,
  LIMITS,
  openAiText,
  providerOrder,
  TURNSTILE_VERIFY_URL,
  validateChatPayload,
  validateOrigin,
  verifyTurnstile,
  visitorDayHash,
  type AiBinding,
  type ChatEnv,
  type D1Binding,
} from './chat-server';
import { parseSseChunk } from './chat-client';

const SITE = 'https://cs-diploma.pages.dev';

const payload = (over: Record<string, unknown> = {}) => ({
  message: 'What is a pointer?',
  history: [],
  context: {
    course: 'CS505',
    courseTitle: 'Data Structures',
    lecture: 1,
    title: 'Pointers',
    lang: 'en',
    tab: 'notes',
    activeHeading: '1. Values, objects and addresses',
    excerpts: [
      {
        heading: '1. Values, objects and addresses',
        tab: 'notes',
        href: '/cs505/lectures/1/#1-values',
        text: 'A pointer stores an address.',
      },
    ],
  },
  ...over,
});

function chatRequest(
  body: unknown,
  { origin = SITE, cf, headers = {} }: { origin?: string | null; cf?: unknown; headers?: Record<string, string> } = {},
) {
  const req = new Request(`${SITE}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(origin ? { Origin: origin } : {}), ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  // Cloudflare adds request.cf; a plain Request doesn't have it.
  Object.defineProperty(req, 'cf', { value: cf ?? { country: 'EG' } });
  return req;
}

const enc = new TextEncoder();
/** A streamed upstream response, one SSE event per chunk. */
function sse(events: string[], init: ResponseInit = {}) {
  return new Response(
    new ReadableStream({
      start(c) {
        for (const e of events) c.enqueue(enc.encode(`data: ${e}\n\n`));
        c.close();
      },
    }),
    { status: 200, headers: { 'Content-Type': 'text/event-stream' }, ...init },
  );
}
const gemini = (text: string) => JSON.stringify({ candidates: [{ content: { parts: [{ text }] } }] });
const openai = (text: string) => JSON.stringify({ choices: [{ delta: { content: text } }] });

async function readEvents(res: Response) {
  const { events } = parseSseChunk(await res.text());
  return events;
}
const textOf = (events: { event: string; data: unknown }[]) =>
  events
    .filter((e) => e.event === 'delta')
    .map((e) => (e.data as { text: string }).text)
    .join('');

/** A fetch mock routing by host. */
function mockFetch(routes: Record<string, (req: { url: string; init?: RequestInit }) => Response | Promise<Response>>) {
  const calls: string[] = [];
  const fn = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input instanceof Request ? input.url : input);
    calls.push(url);
    const key = Object.keys(routes).find((k) => url.includes(k));
    if (!key) throw new Error(`unexpected fetch ${url}`);
    return routes[key]({ url, init });
  });
  return { fetch: fn as unknown as typeof fetch, calls };
}

describe('isRestrictedGeminiRegion', () => {
  it('blocks the EU, EEA, UK and Switzerland', () => {
    for (const c of ['DE', 'FR', 'IE', 'SE', 'IS', 'LI', 'NO', 'GB', 'CH'])
      expect(isRestrictedGeminiRegion({ country: c }, SITE), c).toBe(true);
    expect(isRestrictedGeminiRegion({ country: 'US', isEUCountry: '1' }, SITE)).toBe(true);
  });
  it('allows other countries', () => {
    for (const c of ['EG', 'US', 'SA', 'AE']) expect(isRestrictedGeminiRegion({ country: c }, SITE), c).toBe(false);
  });
  it('blocks unknown, Tor and missing countries, except on localhost', () => {
    for (const cf of [{ country: 'XX' }, { country: 'T1' }, {}, undefined])
      expect(isRestrictedGeminiRegion(cf, SITE)).toBe(true);
    expect(isRestrictedGeminiRegion(undefined, 'http://localhost:8788/api/chat')).toBe(false);
    expect(isRestrictedGeminiRegion({ country: 'XX' }, 'http://127.0.0.1:8788/api/chat')).toBe(false);
    expect(isRestrictedGeminiRegion({ country: 'DE' }, 'http://localhost:8788/api/chat')).toBe(true);
  });
});

describe('validateOrigin', () => {
  const req = (origin?: string) =>
    new Request(`${SITE}/api/chat`, { method: 'POST', headers: origin ? { Origin: origin } : {} });
  it('allows the same origin and listed ones only', () => {
    expect(validateOrigin(req(SITE), {})).toBe(true);
    expect(validateOrigin(req('https://evil.example'), {})).toBe(false);
    expect(validateOrigin(req('null'), {})).toBe(false);
    expect(validateOrigin(req(), {})).toBe(false);
    expect(
      validateOrigin(req('https://study.example'), { ALLOWED_ORIGINS: 'https://a.example, https://study.example/' }),
    ).toBe(true);
  });
});

describe('validateChatPayload', () => {
  it('accepts a normal payload', () => {
    const r = validateChatPayload(payload());
    expect(r.ok).toBe(true);
  });
  it('rejects empty and over-long messages', () => {
    expect(validateChatPayload(payload({ message: '  ' })).ok).toBe(false);
    const long = validateChatPayload(payload({ message: 'x'.repeat(LIMITS.message + 1) }));
    expect(long.ok || long.code).toBe('message_too_long');
  });
  it('keeps the last 6 history turns, each cut to 1,500 chars', () => {
    const history = Array.from({ length: 10 }, (_, i) => ({
      role: i % 2 ? 'assistant' : 'user',
      content: `${i} ${'y'.repeat(2000)}`,
    }));
    const r = validateChatPayload(payload({ history }));
    if (!r.ok) throw new Error(r.error);
    expect(r.value.history).toHaveLength(6);
    expect(r.value.history[0].content.startsWith('4 ')).toBe(true);
    expect(r.value.history.every((t) => t.content.length <= LIMITS.historyChars)).toBe(true);
  });
  it('rejects bad roles and missing context', () => {
    expect(validateChatPayload(payload({ history: [{ role: 'system', content: 'x' }] })).ok).toBe(false);
    expect(validateChatPayload(payload({ context: undefined })).ok).toBe(false);
    expect(validateChatPayload('nope').ok).toBe(false);
  });
  it('caps the excerpts at 10,000 chars and drops unsafe links', () => {
    const excerpts = Array.from({ length: 5 }, (_, i) => ({
      heading: `S${i}`,
      href: i ? '/x/#a' : 'javascript:alert(1)',
      text: 'z'.repeat(3000),
    }));
    const r = validateChatPayload(payload({ context: { ...payload().context, excerpts } }));
    if (!r.ok) throw new Error(r.error);
    const total = r.value.context.excerpts.reduce((n, e) => n + e.text.length, 0);
    expect(total).toBe(LIMITS.contextChars);
    expect(r.value.context.excerpts[0].href).toBeUndefined();
    expect(r.value.context.excerpts[1].href).toBe('/x/#a');
  });
});

describe('verifyTurnstile', () => {
  it('posts the secret, token and IP to siteverify', async () => {
    let body: FormData | undefined;
    const { fetch, calls } = mockFetch({
      [TURNSTILE_VERIFY_URL]: ({ init }) => {
        body = init?.body as FormData;
        return Response.json({ success: true });
      },
    });
    expect(await verifyTurnstile('tok', 'sec', '1.2.3.4', fetch)).toBe(true);
    expect(calls).toEqual([TURNSTILE_VERIFY_URL]);
    expect(body?.get('secret')).toBe('sec');
    expect(body?.get('response')).toBe('tok');
    expect(body?.get('remoteip')).toBe('1.2.3.4');
  });
  it('fails on a rejected token, wrong hostname, a missing token or secret, and errors', async () => {
    const no = mockFetch({ [TURNSTILE_VERIFY_URL]: () => Response.json({ success: false }) });
    expect(await verifyTurnstile('tok', 'sec', null, no.fetch)).toBe(false);
    expect(await verifyTurnstile(undefined, 'sec', null, no.fetch)).toBe(false);
    expect(await verifyTurnstile('tok', undefined, null, no.fetch)).toBe(false);
    const wrongHost = mockFetch({
      [TURNSTILE_VERIFY_URL]: () => Response.json({ success: true, hostname: 'other.example' }),
    });
    expect(await verifyTurnstile('tok', 'sec', null, wrongHost.fetch, 'cs-diploma.pages.dev')).toBe(false);
    const localDummy = mockFetch({
      [TURNSTILE_VERIFY_URL]: () => Response.json({ success: true, hostname: 'example.com' }),
    });
    expect(await verifyTurnstile('tok', 'sec', null, localDummy.fetch, 'localhost')).toBe(true);
    const boom = mockFetch({ [TURNSTILE_VERIFY_URL]: () => Promise.reject(new Error('down')) });
    expect(await verifyTurnstile('tok', 'sec', null, boom.fetch)).toBe(false);
  });
});

describe('buildTutorMessages', () => {
  it('puts rules and excerpts in the system prompt, then history, then the question', () => {
    const r = validateChatPayload(
      payload({
        history: [
          { role: 'user', content: 'Hi' },
          { role: 'assistant', content: 'Hello' },
        ],
      }),
    );
    if (!r.ok) throw new Error(r.error);
    const msgs = buildTutorMessages(r.value);
    expect(msgs.map((m) => m.role)).toEqual(['system', 'user', 'assistant', 'user']);
    const sys = msgs[0].content;
    expect(sys).toContain('CS505 (Data Structures), Lecture 1: Pointers');
    expect(sys).toContain('reading the section "1. Values, objects and addresses"');
    expect(sys).toContain('Egyptian Arabic');
    expect(sys).toMatch(/isn't covered/);
    expect(sys).toContain('section="1. Values, objects and addresses" link="/cs505/lectures/1/#1-values"');
    expect(sys).toContain('A pointer stores an address.');
    expect(msgs.at(-1)).toEqual({ role: 'user', content: 'What is a pointer?' });
  });
});

describe('stream text helpers', () => {
  it('reads Gemini, OpenAI-style and Workers AI chunks', () => {
    expect(geminiText(JSON.parse(gemini('Hi')))).toBe('Hi');
    expect(
      geminiText({ candidates: [{ content: { parts: [{ text: 'secret', thought: true }, { text: 'ok' }] } }] }),
    ).toBe('ok');
    expect(openAiText(JSON.parse(openai('Hi')))).toBe('Hi');
    expect(openAiText({ response: 'Hey' })).toBe('Hey');
    expect(openAiText({ choices: [{ delta: {} }] })).toBe('');
  });
  it('strips <think> blocks, even split across pieces and followed by whitespace in the next piece', () => {
    const f = createThinkFilter();
    const out =
      ['<th', 'ink>plan', 'ning</thi', 'nk>', '\n\n', '   Answer', ' here <', 'b'].map((p) => f.push(p)).join('') +
      f.flush();
    expect(out).toBe('Answer here <b');
  });
});

describe('providerOrder', () => {
  const ai: AiBinding = { run: async () => ({ response: 'x' }) };
  const env: ChatEnv = { GEMINI_API_KEY: 'g', GROQ_API_KEY: 'q', AI: ai };
  it('tries Gemini, then Groq, then Workers AI, with model overrides', () => {
    const list = providerOrder({ ...env, GROQ_MODEL: 'custom' }, { cf: { country: 'EG' }, requestUrl: SITE });
    expect(list.map((p) => p.name)).toEqual(['gemini', 'groq', 'workers-ai']);
    expect(list.map((p) => p.model)).toEqual(['gemini-3.8-flash', 'custom', '@cf/qwen/qwen3-30b-a3b-fp8']);
  });
  it('skips Gemini in restricted regions and unconfigured providers', () => {
    expect(providerOrder(env, { cf: { country: 'DE' }, requestUrl: SITE }).map((p) => p.name)).toEqual([
      'groq',
      'workers-ai',
    ]);
    expect(
      providerOrder({ GROQ_API_KEY: 'q' }, { cf: { country: 'EG' }, requestUrl: SITE }).map((p) => p.name),
    ).toEqual(['groq']);
  });
});

describe('handleChatConfig', () => {
  it('reports whether a provider is configured, and the Turnstile site key', async () => {
    expect(await handleChatConfig({}).json()).toEqual({ enabled: false, turnstileSiteKey: null });
    expect(await handleChatConfig({ GROQ_API_KEY: 'q', TURNSTILE_SITE_KEY: 'site' }).json()).toEqual({
      enabled: true,
      turnstileSiteKey: 'site',
    });
    expect((await handleChatConfig({ GROQ_API_KEY: 'q', CHAT_DISABLED: 'true' }).json()).enabled).toBe(false);
  });
});

describe('handleChatRequest', () => {
  it('streams Gemini 3.8 as normalized SSE (no temperature, headroom for thinking, alternating roles)', async () => {
    const { fetch, calls } = mockFetch({
      'generativelanguage.googleapis.com': ({ init }) => {
        expect((init?.headers as Record<string, string>)['x-goog-api-key']).toBe('g');
        const body = JSON.parse(String(init?.body));
        expect(body.generationConfig.maxOutputTokens).toBe(LIMITS.geminiThinkingMaxOutputTokens);
        expect(body.generationConfig.temperature).toBeUndefined();
        expect(body.generationConfig.thinkingConfig).toEqual({ thinkingLevel: 'low' });
        expect(body.contents.map((c: { role: string }) => c.role)).toEqual(['user']);
        expect(body.systemInstruction.parts[0].text).toContain('Lecture 1: Pointers');
        return sse([gemini('\n\n'), gemini('A pointer '), gemini('stores an address.')]);
      },
    });
    const res = await handleChatRequest(
      chatRequest(
        payload({
          history: [
            { role: 'assistant', content: 'Leading orphan turn' },
            { role: 'user', content: 'First Q' },
          ],
        }),
      ),
      { GEMINI_API_KEY: 'g' },
      { fetch },
    );
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toMatch(/text\/event-stream/);
    const events = await readEvents(res);
    expect(events[0]).toEqual({ event: 'meta', data: { provider: 'gemini', model: 'gemini-3.8-flash' } });
    expect(textOf(events)).toBe('A pointer stores an address.');
    expect(events.at(-1)?.event).toBe('done');
    expect(calls[0]).toContain('/models/gemini-3.8-flash:streamGenerateContent?alt=sse');
  });

  it('keeps temperature and omits thinkingLevel for older GEMINI_MODEL overrides', async () => {
    const { fetch } = mockFetch({
      'generativelanguage.googleapis.com': ({ init }) => {
        const body = JSON.parse(String(init?.body));
        expect(body.generationConfig).toEqual({ maxOutputTokens: 768, temperature: 0.3 });
        return sse([gemini('Legacy ok')]);
      },
    });
    const res = await handleChatRequest(
      chatRequest(payload()),
      { GEMINI_API_KEY: 'g', GEMINI_MODEL: 'gemini-2.5-flash' },
      { fetch },
    );
    expect(textOf(await readEvents(res))).toBe('Legacy ok');
  });

  it('falls back to Groq on 429 and to Workers AI on 500', async () => {
    const { fetch, calls } = mockFetch({
      'generativelanguage.googleapis.com': () => new Response('quota', { status: 429 }),
      'api.groq.com': () => new Response('down', { status: 500 }),
    });
    const run = vi.fn(
      async () =>
        new ReadableStream({
          start(c) {
            c.enqueue(enc.encode(`data: ${JSON.stringify({ response: 'From ' })}\n\n`));
            c.enqueue(enc.encode(`data: ${openai('Workers AI')}\n\ndata: [DONE]\n\n`));
            c.close();
          },
        }),
    );
    const env: ChatEnv = { GEMINI_API_KEY: 'g', GROQ_API_KEY: 'q', AI: { run } };
    const res = await handleChatRequest(chatRequest(payload()), env, { fetch });
    const events = await readEvents(res);
    expect((events[0].data as { provider: string }).provider).toBe('workers-ai');
    expect(textOf(events)).toBe('From Workers AI');
    expect(calls).toHaveLength(2);
    const [model, inputs] = run.mock.calls[0] as unknown as [
      string,
      { stream: boolean; max_tokens: number; chat_template_kwargs?: { enable_thinking: boolean } },
    ];
    expect(model).toBe('@cf/qwen/qwen3-30b-a3b-fp8');
    expect(inputs).toMatchObject({
      stream: true,
      max_tokens: 768,
      chat_template_kwargs: { enable_thinking: false },
    });
  });

  it('streams Groq, sends reasoning_effort none, and survives whitespace-first deltas after </think>', async () => {
    const { fetch } = mockFetch({
      'api.groq.com': ({ init }) => {
        expect((init?.headers as Record<string, string>).Authorization).toBe('Bearer q');
        const body = JSON.parse(String(init?.body));
        expect(body).toMatchObject({
          model: 'qwen/qwen3.8-27b',
          stream: true,
          max_tokens: 768,
          reasoning_effort: 'none',
        });
        return sse([openai('<think>hmm</think>'), openai('\n\n'), openai('Hello'), '[DONE]']);
      },
    });
    const res = await handleChatRequest(chatRequest(payload()), { GROQ_API_KEY: 'q' }, { fetch });
    expect(textOf(await readEvents(res))).toBe('Hello');
  });

  it('falls through on a timeout and on an empty stream', async () => {
    const { fetch } = mockFetch({
      'generativelanguage.googleapis.com': ({ init }) =>
        new Promise<Response>((_, reject) =>
          init?.signal?.addEventListener('abort', () => reject(new Error('aborted'))),
        ),
      'api.groq.com': () => sse(['[DONE]']),
    });
    const run = async () => ({ response: 'Fallback answer' });
    const env: ChatEnv = { GEMINI_API_KEY: 'g', GROQ_API_KEY: 'q', AI: { run } };
    const res = await handleChatRequest(chatRequest(payload()), env, { fetch, timeoutMs: 30 });
    const events = await readEvents(res);
    expect((events[0].data as { provider: string }).provider).toBe('workers-ai');
    expect(textOf(events)).toBe('Fallback answer');
  });

  it('skips Gemini for visitors in the EU', async () => {
    const { fetch, calls } = mockFetch({ 'api.groq.com': () => sse([openai('Hi')]) });
    const res = await handleChatRequest(
      chatRequest(payload(), { cf: { country: 'FR' } }),
      { GEMINI_API_KEY: 'g', GROQ_API_KEY: 'q' },
      { fetch },
    );
    expect(res.status).toBe(200);
    await res.text();
    expect(calls.every((u) => !u.includes('googleapis'))).toBe(true);
  });

  it('returns 503 providers_exhausted when every provider fails or none is set up', async () => {
    const { fetch } = mockFetch({
      'generativelanguage.googleapis.com': () => new Response('', { status: 429 }),
      'api.groq.com': () => new Response('', { status: 503 }),
    });
    const ai: AiBinding = { run: async () => Promise.reject(new Error('3036: daily limit')) };
    const res = await handleChatRequest(
      chatRequest(payload()),
      { GEMINI_API_KEY: 'g', GROQ_API_KEY: 'q', AI: ai },
      { fetch },
    );
    expect(res.status).toBe(503);
    expect(await res.json()).toMatchObject({ code: 'providers_exhausted' });
    const none = await handleChatRequest(chatRequest(payload()), {}, { fetch });
    expect(none.status).toBe(503);
  });

  it('rejects other origins, big bodies, bad JSON and bad payloads before calling a provider', async () => {
    const { fetch, calls } = mockFetch({});
    const env = { GROQ_API_KEY: 'q' };
    expect(
      (await handleChatRequest(chatRequest(payload(), { origin: 'https://evil.example' }), env, { fetch })).status,
    ).toBe(403);
    expect((await handleChatRequest(chatRequest(payload(), { origin: null }), env, { fetch })).status).toBe(403);
    const huge = JSON.stringify(payload({ pad: 'x'.repeat(LIMITS.bodyBytes) }));
    expect((await handleChatRequest(chatRequest(huge), env, { fetch })).status).toBe(413);
    expect((await handleChatRequest(chatRequest('{nope'), env, { fetch })).status).toBe(400);
    expect((await handleChatRequest(chatRequest(payload({ message: '' })), env, { fetch })).status).toBe(400);
    expect(calls).toEqual([]);
  });

  it('requires a valid Turnstile token when a secret is set', async () => {
    let success = false;
    const { fetch, calls } = mockFetch({
      [TURNSTILE_VERIFY_URL]: () => Response.json({ success }),
      'api.groq.com': () => sse([openai('Hi')]),
    });
    const env: ChatEnv = { GROQ_API_KEY: 'q', TURNSTILE_SECRET_KEY: 'sec' };
    const denied = await handleChatRequest(chatRequest(payload({ turnstileToken: 'bad' })), env, { fetch });
    expect(denied.status).toBe(403);
    expect(await denied.json()).toMatchObject({ code: 'turnstile_failed' });
    expect(calls.some((u) => u.includes('groq'))).toBe(false);

    success = true;
    const ok = await handleChatRequest(
      chatRequest(payload({ turnstileToken: 'good' }), { headers: { 'CF-Connecting-IP': '1.2.3.4' } }),
      env,
      { fetch },
    );
    expect(ok.status).toBe(200);
    await ok.text();

    const missing = await handleChatRequest(
      chatRequest(payload()),
      { GROQ_API_KEY: 'q', REQUIRE_TURNSTILE: 'true' },
      { fetch },
    );
    expect(missing.status).toBe(403);
  });

  it('skips Turnstile when it is not configured', async () => {
    const { fetch, calls } = mockFetch({ 'api.groq.com': () => sse([openai('Hi')]) });
    const res = await handleChatRequest(chatRequest(payload()), { GROQ_API_KEY: 'q' }, { fetch });
    expect(res.status).toBe(200);
    await res.text();
    expect(calls.some((u) => u.includes('turnstile'))).toBe(false);
  });

  it('ends with an error event when the stream breaks after it started', async () => {
    const { fetch } = mockFetch({
      'api.groq.com': () =>
        new Response(
          new ReadableStream({
            pulls: 0,
            pull(c) {
              if (this.pulls++ === 0) c.enqueue(enc.encode(`data: ${openai('Partial')}\n\n`));
              else c.error(new Error('reset'));
            },
          } as UnderlyingDefaultSource<Uint8Array> & { pulls: number }),
          { status: 200 },
        ),
    });
    const res = await handleChatRequest(chatRequest(payload()), { GROQ_API_KEY: 'q' }, { fetch });
    const events = await readEvents(res);
    expect(textOf(events)).toBe('Partial');
    expect(events.at(-1)?.event).toBe('error');
  });
});

function mockDb(onRun?: () => Promise<unknown>) {
  const rows: { sql: string; values: unknown[] }[] = [];
  const db: D1Binding = {
    prepare(sql: string) {
      return {
        bind(...values: unknown[]) {
          return {
            async run() {
              if (onRun) await onRun();
              rows.push({ sql, values });
              return { success: true };
            },
          };
        },
      };
    },
  };
  return { db, rows };
}

describe('usage tracking (D1)', () => {
  it('computes a daily-rotating 12-hex-char visitor hash and returns null without salt or headers', async () => {
    expect(await visitorDayHash(null, null, '2026-12-18', 'salt')).toBeNull();
    expect(await visitorDayHash('1.2.3.4', 'Mozilla/5.0', '2026-12-18')).toBeNull();
    expect(await visitorDayHash('1.2.3.4', 'Mozilla/5.0', '2026-12-18', '   ')).toBeNull();
    const h1 = await visitorDayHash('1.2.3.4', 'Mozilla/5.0', '2026-12-18', 'salt');
    const h2 = await visitorDayHash('1.2.3.4', 'Mozilla/5.0', '2026-12-18', 'salt');
    const nextDay = await visitorDayHash('1.2.3.4', 'Mozilla/5.0', '2026-12-19', 'salt');
    const otherSalt = await visitorDayHash('1.2.3.4', 'Mozilla/5.0', '2026-12-18', 'other');

    expect(h1).toMatch(/^[0-9a-f]{12}$/);
    expect(h1).toBe(h2);
    expect(h1).not.toBe(nextDay);
    expect(h1).not.toBe(otherSalt);
  });

  it('records a 200 event via waitUntil without blocking the response', async () => {
    const { fetch } = mockFetch({ 'api.groq.com': () => sse([openai('Answer')]) });
    const { db, rows } = mockDb();
    const pending: Promise<unknown>[] = [];
    const now = () => new Date('2026-12-18T12:00:00Z');

    const res = await handleChatRequest(
      chatRequest(payload(), { headers: { 'CF-Connecting-IP': '1.2.3.4', 'User-Agent': 'TestUA' } }),
      { GROQ_API_KEY: 'q', DB: db, ANALYTICS_SALT: 's' },
      { fetch, waitUntil: (p) => pending.push(p), now },
    );
    expect(res.status).toBe(200);
    await res.text();
    expect(pending).toHaveLength(1);
    await Promise.all(pending);

    const expectedHash = await visitorDayHash('1.2.3.4', 'TestUA', '2026-12-18', 's');
    expect(rows).toHaveLength(1);
    expect(rows[0].sql).toContain('INSERT INTO chat_events');
    expect(rows[0].values).toEqual([
      'CS505',
      1,
      'notes',
      '1. Values, objects and addresses',
      'en',
      'groq',
      DEFAULT_MODELS.groq,
      200,
      expectedHash,
    ]);
  });

  it('records a 503 event with provider none and model null when all providers fail', async () => {
    const { fetch } = mockFetch({ 'api.groq.com': () => new Response('down', { status: 503 }) });
    const { db, rows } = mockDb();
    const pending: Promise<unknown>[] = [];

    const res = await handleChatRequest(
      chatRequest(payload()),
      { GROQ_API_KEY: 'q', DB: db },
      { fetch, waitUntil: (p) => pending.push(p) },
    );
    expect(res.status).toBe(503);
    await Promise.all(pending);

    expect(rows).toHaveLength(1);
    expect(rows[0].values).toEqual([
      'CS505',
      1,
      'notes',
      '1. Values, objects and addresses',
      'en',
      'none',
      null,
      503,
      null,
    ]);
  });

  it('does not record rejected requests (bad origin, invalid payload, disabled)', async () => {
    const { fetch } = mockFetch({});
    const { db, rows } = mockDb();
    const pending: Promise<unknown>[] = [];
    const waitUntil = (p: Promise<unknown>) => pending.push(p);

    await handleChatRequest(
      chatRequest(payload(), { origin: 'https://evil.example' }),
      { DB: db },
      { fetch, waitUntil },
    );
    await handleChatRequest(chatRequest('{bad'), { DB: db }, { fetch, waitUntil });
    await handleChatRequest(chatRequest(payload()), { CHAT_DISABLED: 'true', DB: db }, { fetch, waitUntil });
    await Promise.all(pending);

    expect(pending).toHaveLength(0);
    expect(rows).toHaveLength(0);
  });

  it('fails open when D1 throws so the chat stream still succeeds', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { fetch } = mockFetch({ 'api.groq.com': () => sse([openai('Still works')]) });
    const { db } = mockDb(async () => {
      throw new Error('D1 unavailable');
    });
    const pending: Promise<unknown>[] = [];

    const res = await handleChatRequest(
      chatRequest(payload()),
      { GROQ_API_KEY: 'q', DB: db },
      { fetch, waitUntil: (p) => pending.push(p) },
    );
    expect(res.status).toBe(200);
    expect(textOf(await readEvents(res))).toBe('Still works');
    await expect(Promise.all(pending)).resolves.toBeDefined();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('chat_analytics_error'));
    warn.mockRestore();
  });

  it('skips D1 recording for unknown courses or lectures and normalizes valid course case', async () => {
    const { fetch } = mockFetch({ 'api.groq.com': () => sse([openai('Answer')]) });
    const { db, rows } = mockDb();
    const pending: Promise<unknown>[] = [];
    const waitUntil = (p: Promise<unknown>) => pending.push(p);

    // Fake / off-site course and out-of-range lecture should still answer but not pollute D1.
    const fakeCourseRes = await handleChatRequest(
      chatRequest(payload({ context: { ...payload().context, course: '/evil.example' } })),
      { GROQ_API_KEY: 'q', DB: db, ANALYTICS_SALT: 's' },
      { fetch, waitUntil },
    );
    expect(fakeCourseRes.status).toBe(200);
    await fakeCourseRes.text();

    const fakeLectureRes = await handleChatRequest(
      chatRequest(payload({ context: { ...payload().context, lecture: 999 } })),
      { GROQ_API_KEY: 'q', DB: db, ANALYTICS_SALT: 's' },
      { fetch, waitUntil },
    );
    expect(fakeLectureRes.status).toBe(200);
    await fakeLectureRes.text();

    // Lowercase known course is normalized to uppercase; missing ANALYTICS_SALT writes null hash.
    const lowerRes = await handleChatRequest(
      chatRequest(payload({ context: { ...payload().context, course: 'cs505' } }), {
        headers: { 'CF-Connecting-IP': '1.2.3.4', 'User-Agent': 'TestUA' },
      }),
      { GROQ_API_KEY: 'q', DB: db },
      { fetch, waitUntil },
    );
    expect(lowerRes.status).toBe(200);
    await lowerRes.text();

    await Promise.all(pending);
    expect(rows).toHaveLength(1);
    expect(rows[0].values[0]).toBe('CS505');
    expect(rows[0].values[8]).toBeNull();
  });
});

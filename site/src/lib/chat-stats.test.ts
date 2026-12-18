import { describe, expect, it, vi } from 'vitest';
import { bearerToken, constantTimeTokenEqual, handleChatStats } from './chat-stats';
import type { D1Binding, D1BoundStatement, D1Result } from './chat-server';

const SITE = 'https://cs-diploma.pages.dev';
const TOKEN = 'super-secret-stats-token';

const statsReq = (query = '', headers: Record<string, string> = {}) =>
  new Request(`${SITE}/api/chat-stats${query}`, { method: 'GET', headers });

interface RecordedQuery {
  sql: string;
  values: unknown[];
}

function mockStatsDb(
  results: Record<string, unknown>[][],
  opts: { useBatch?: boolean; fail?: Error } = {},
): { db: D1Binding; queries: RecordedQuery[] } {
  const queries: RecordedQuery[] = [];
  let idx = 0;

  const makeBound = (sql: string, values: unknown[]): D1BoundStatement => ({
    async run() {
      return {};
    },
    async all<T>() {
      if (opts.fail) throw opts.fail;
      const rows = (results[idx++] ?? []) as T[];
      return { results: rows };
    },
  });

  const db: D1Binding = {
    prepare(sql: string) {
      return {
        bind(...values: unknown[]) {
          queries.push({ sql, values });
          return makeBound(sql, values);
        },
      };
    },
  };

  if (opts.useBatch !== false) {
    db.batch = async <T>(stmts: D1BoundStatement[]): Promise<D1Result<T>[]> => {
      if (opts.fail) throw opts.fail;
      return stmts.map((_, i) => ({ results: (results[i] ?? []) as T[] }));
    };
  }

  return { db, queries };
}

const sampleResults: Record<string, unknown>[][] = [
  [{ requests: 15, ok: 14, exhausted_503: 1, approx_user_days: 9 }],
  [
    { day: '2026-12-18', requests: 10, ok: 10, exhausted_503: 0, approx_users: 6 },
    { day: '2026-12-17', requests: 5, ok: 4, exhausted_503: 1, approx_users: 3 },
  ],
  [{ course: 'CS505', requests: 15, ok: 14, exhausted_503: 1 }],
  [{ course: 'CS505', lecture: 1, tab: 'notes', requests: 12 }],
  [{ course: 'CS505', lecture: 1, tab: 'notes', active_heading: '1. Pointers', requests: 7 }],
  [
    { lang: 'en', requests: 10 },
    { lang: 'ar', requests: 5 },
  ],
  [
    { provider: 'gemini', model: 'gemini-3.8-flash', requests: 14, ok: 14, exhausted_503: 0 },
    { provider: 'none', model: null, requests: 1, ok: 0, exhausted_503: 1 },
  ],
];

describe('chat-stats auth helpers', () => {
  it('extracts bearer tokens cleanly and ignores malformed headers', () => {
    expect(bearerToken(statsReq('', { Authorization: 'Bearer abc123' }))).toBe('abc123');
    expect(bearerToken(statsReq('', { Authorization: 'bearer xyz' }))).toBe('xyz');
    expect(bearerToken(statsReq('', { Authorization: 'Basic abc' }))).toBeNull();
    expect(bearerToken(statsReq('', { Authorization: 'Bearer a b' }))).toBeNull();
    expect(bearerToken(statsReq())).toBeNull();
  });

  it('matches identical tokens and rejects mismatches of equal or differing length', async () => {
    expect(await constantTimeTokenEqual('secret', 'secret')).toBe(true);
    expect(await constantTimeTokenEqual('secret', 'secrex')).toBe(false);
    expect(await constantTimeTokenEqual('secret', 'secret-longer')).toBe(false);
  });
});

describe('handleChatStats', () => {
  it('fails closed with 404 when CHAT_STATS_TOKEN is unset', async () => {
    const { db } = mockStatsDb(sampleResults);
    const res = await handleChatStats(statsReq('', { Authorization: `Bearer ${TOKEN}` }), { DB: db });
    expect(res.status).toBe(404);
    expect(res.headers.get('Cache-Control')).toBe('no-store');
    expect(res.headers.get('X-Robots-Tag')).toBe('noindex');
  });

  it('rejects missing, wrong, or query-string tokens with 401', async () => {
    const { db } = mockStatsDb(sampleResults);
    const env = { DB: db, CHAT_STATS_TOKEN: TOKEN };

    for (const req of [statsReq(), statsReq('', { Authorization: 'Bearer wrong' }), statsReq(`?token=${TOKEN}`)]) {
      const res = await handleChatStats(req, env);
      expect(res.status).toBe(401);
      expect(res.headers.get('WWW-Authenticate')).toBe('Bearer');
    }
  });

  it('returns 503 when authorized but DB is not bound', async () => {
    const res = await handleChatStats(statsReq('', { Authorization: `Bearer ${TOKEN}` }), {
      CHAT_STATS_TOKEN: TOKEN,
    });
    expect(res.status).toBe(503);
    expect(await res.json()).toMatchObject({ code: 'db_not_configured' });
  });

  it('validates days and course query parameters', async () => {
    const { db } = mockStatsDb(sampleResults);
    const env = { DB: db, CHAT_STATS_TOKEN: TOKEN };
    const auth = { Authorization: `Bearer ${TOKEN}` };

    for (const q of ['?days=0', '?days=366', '?days=-1', '?days=abc', '?course=CS505;DROP']) {
      const res = await handleChatStats(statsReq(q, auth), env);
      expect(res.status).toBe(400);
      expect(await res.json()).toMatchObject({ code: 'invalid_query' });
    }
  });

  it('returns aggregated stats via D1 batch for the default 30-day window', async () => {
    const { db, queries } = mockStatsDb(sampleResults);
    const now = () => new Date('2026-12-18T12:00:00Z');

    const res = await handleChatStats(
      statsReq('', { Authorization: `Bearer ${TOKEN}` }),
      { DB: db, CHAT_STATS_TOKEN: TOKEN },
      { now },
    );

    expect(res.status).toBe(200);
    expect(res.headers.get('Cache-Control')).toBe('no-store');
    expect(res.headers.get('X-Robots-Tag')).toBe('noindex');
    expect(res.headers.get('Referrer-Policy')).toBe('no-referrer');
    expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff');

    expect(queries).toHaveLength(7);
    for (const q of queries) {
      expect(q.values).toEqual(['2026-11-19T00:00:00Z']);
    }

    expect(await res.json()).toEqual({
      windowDays: 30,
      since: '2026-11-19T00:00:00Z',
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
    });
  });

  it('supports custom days + course filter and falls back to .all() when batch is absent', async () => {
    const { db, queries } = mockStatsDb(sampleResults, { useBatch: false });
    const now = () => new Date('2026-12-18T12:00:00Z');

    const res = await handleChatStats(
      statsReq('?days=7&course=cs505', { Authorization: `Bearer ${TOKEN}` }),
      { DB: db, CHAT_STATS_TOKEN: TOKEN },
      { now },
    );

    expect(res.status).toBe(200);
    const body = (await res.json()) as { windowDays: number; since: string; course: string };
    expect(body.windowDays).toBe(7);
    expect(body.since).toBe('2026-12-12T00:00:00Z');
    expect(body.course).toBe('CS505');
    for (const q of queries) {
      expect(q.sql).toContain('course = ?');
      expect(q.sql).not.toContain('UPPER(course)');
      expect(q.values).toEqual(['2026-12-12T00:00:00Z', 'CS505']);
    }
  });

  it('returns 500 and logs a warning if D1 query fails', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { db } = mockStatsDb([], { fail: new Error('D1 read error') });

    const res = await handleChatStats(statsReq('', { Authorization: `Bearer ${TOKEN}` }), {
      DB: db,
      CHAT_STATS_TOKEN: TOKEN,
    });

    expect(res.status).toBe(500);
    expect(await res.json()).toMatchObject({ code: 'stats_query_failed' });
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('chat_stats_error'));
    warn.mockRestore();
  });
});

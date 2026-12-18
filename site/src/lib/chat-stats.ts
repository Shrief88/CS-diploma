/**
 * Protected usage stats endpoint (`GET /api/chat-stats`), run by functions/api/chat-stats.ts.
 *
 * Standard Web APIs only (no Node, Astro or Cloudflare type imports), matching chat-server.ts so
 * Wrangler bundles it for Workers and Vitest tests it directly.
 *
 * Security:
 * - Fail closed: when `CHAT_STATS_TOKEN` is unset, responds 404 (advertises nothing on preview/unconfigured deploys).
 * - Token must be sent in `Authorization: Bearer <token>` (never in query strings).
 * - Compared via constant-time XOR over SHA-256 digests so neither value nor length leaks via timing.
 * - Responses carry `Cache-Control: no-store`, `X-Robots-Tag: noindex`, `Referrer-Policy: no-referrer`.
 */
import { jsonResponse, type D1Binding, type D1BoundStatement } from './chat-server';

export interface ChatStatsEnv {
  DB?: D1Binding;
  /** Secret bearer token required to read `GET /api/chat-stats`. Unset disables the endpoint (404). */
  CHAT_STATS_TOKEN?: string;
}

export interface ChatStatsOptions {
  /** Clock override for tests. */
  now?: () => Date;
}

const STATS_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex',
  'Referrer-Policy': 'no-referrer',
} as const;

const DEFAULT_DAYS = 30;
const MIN_DAYS = 1;
const MAX_DAYS = 365;
const TOP_LIMIT = 20;
const COURSE_RE = /^[A-Za-z0-9_-]{1,40}$/;

const encoder = new TextEncoder();

const statsJson = (body: unknown, status = 200, extra: Record<string, string> = {}) =>
  jsonResponse(body, status, { ...STATS_HEADERS, ...extra });

/** Constant-time equality over SHA-256 digests (avoids timing leaks on both content and length). */
export async function constantTimeTokenEqual(a: string, b: string): Promise<boolean> {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) return false;
  const [da, db] = await Promise.all([
    subtle.digest('SHA-256', encoder.encode(a)),
    subtle.digest('SHA-256', encoder.encode(b)),
  ]);
  const ba = new Uint8Array(da);
  const bb = new Uint8Array(db);
  if (ba.length !== bb.length) return false;
  let diff = 0;
  for (let i = 0; i < ba.length; i++) diff |= ba[i] ^ bb[i];
  return diff === 0;
}

/** Extracts the bearer token from `Authorization: Bearer <token>`, or null if missing/malformed. */
export function bearerToken(request: Request): string | null {
  const header = request.headers.get('Authorization');
  if (!header) return null;
  const m = header.match(/^Bearer\s+(\S+)$/i);
  return m ? m[1] : null;
}

function parseQuery(url: URL): { ok: true; days: number; course: string | null } | { ok: false; error: string } {
  const rawDays = url.searchParams.get('days');
  let days = DEFAULT_DAYS;
  if (rawDays !== null && rawDays !== '') {
    if (!/^\d+$/.test(rawDays))
      return { ok: false, error: `days must be an integer between ${MIN_DAYS} and ${MAX_DAYS}.` };
    days = Number(rawDays);
    if (!Number.isSafeInteger(days) || days < MIN_DAYS || days > MAX_DAYS)
      return { ok: false, error: `days must be an integer between ${MIN_DAYS} and ${MAX_DAYS}.` };
  }

  const rawCourse = url.searchParams.get('course')?.trim() ?? '';
  let course: string | null = null;
  if (rawCourse) {
    if (!COURSE_RE.test(rawCourse)) return { ok: false, error: 'Invalid course filter.' };
    course = rawCourse.toUpperCase();
  }

  return { ok: true, days, course };
}

async function runQueries(db: D1Binding, stmts: D1BoundStatement[]): Promise<Record<string, unknown>[][]> {
  if (typeof db.batch === 'function') {
    const out = await db.batch(stmts);
    return out.map((r) => r.results ?? []);
  }
  const out = await Promise.all(
    stmts.map((s) => {
      if (typeof s.all !== 'function') throw new Error('D1 binding does not support .all() or .batch()');
      return s.all();
    }),
  );
  return out.map((r) => r.results ?? []);
}

const num = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? v : Number(v) || 0);
const str = (v: unknown): string => (typeof v === 'string' ? v : v == null ? '' : String(v));

/** `GET /api/chat-stats`: returns aggregated anonymous AI assistant usage from D1. */
export async function handleChatStats(
  request: Request,
  env: ChatStatsEnv,
  opts: ChatStatsOptions = {},
): Promise<Response> {
  const expected = env.CHAT_STATS_TOKEN?.trim();
  if (!expected) return statsJson({ code: 'not_found', error: 'Not found.' }, 404);

  const token = bearerToken(request);
  if (!token || !(await constantTimeTokenEqual(token, expected))) {
    return statsJson({ code: 'unauthorized', error: 'Unauthorized.' }, 401, { 'WWW-Authenticate': 'Bearer' });
  }

  if (!env.DB || typeof env.DB.prepare !== 'function') {
    return statsJson({ code: 'db_not_configured', error: 'Usage database is not bound.' }, 503);
  }

  let url: URL;
  try {
    url = new URL(request.url);
  } catch {
    return statsJson({ code: 'invalid_url', error: 'Invalid request URL.' }, 400);
  }

  const parsed = parseQuery(url);
  if (!parsed.ok) return statsJson({ code: 'invalid_query', error: parsed.error }, 400);

  const now = opts.now?.() ?? new Date();
  // Start of UTC calendar day (days - 1) days ago so "Last N days" covers exactly N UTC calendar days (today inclusive).
  const startUtc = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - (parsed.days - 1)));
  const since = startUtc.toISOString().replace(/\.\d{3}Z$/, 'Z');
  const where = parsed.course ? 'created_at >= ? AND course = ?' : 'created_at >= ?';
  const bindArgs = parsed.course ? [since, parsed.course] : [since];
  const stmt = (sql: string) => env.DB!.prepare(sql).bind(...bindArgs);

  try {
    const [totalsRows, byDayRows, byCourseRows, topLecturesRows, topSectionsRows, byLangRows, byProviderRows] =
      await runQueries(env.DB, [
        stmt(
          `SELECT COUNT(*) AS requests,
                  COALESCE(SUM(CASE WHEN status = 200 THEN 1 ELSE 0 END), 0) AS ok,
                  COALESCE(SUM(CASE WHEN status = 503 THEN 1 ELSE 0 END), 0) AS exhausted_503,
                  COUNT(DISTINCT visitor_day_hash) AS approx_user_days
           FROM chat_events
           WHERE ${where}`,
        ),
        stmt(
          `SELECT substr(created_at, 1, 10) AS day,
                  COUNT(*) AS requests,
                  COALESCE(SUM(CASE WHEN status = 200 THEN 1 ELSE 0 END), 0) AS ok,
                  COALESCE(SUM(CASE WHEN status = 503 THEN 1 ELSE 0 END), 0) AS exhausted_503,
                  COUNT(DISTINCT visitor_day_hash) AS approx_users
           FROM chat_events
           WHERE ${where}
           GROUP BY day
           ORDER BY day DESC`,
        ),
        stmt(
          `SELECT course,
                  COUNT(*) AS requests,
                  COALESCE(SUM(CASE WHEN status = 200 THEN 1 ELSE 0 END), 0) AS ok,
                  COALESCE(SUM(CASE WHEN status = 503 THEN 1 ELSE 0 END), 0) AS exhausted_503
           FROM chat_events
           WHERE ${where}
           GROUP BY course
           ORDER BY requests DESC`,
        ),
        stmt(
          `SELECT course, lecture, tab, COUNT(*) AS requests
           FROM chat_events
           WHERE ${where}
           GROUP BY course, lecture, tab
           ORDER BY requests DESC
           LIMIT ${TOP_LIMIT}`,
        ),
        stmt(
          `SELECT course, lecture, tab, active_heading, COUNT(*) AS requests
           FROM chat_events
           WHERE ${where} AND active_heading IS NOT NULL AND active_heading != ''
           GROUP BY course, lecture, tab, active_heading
           ORDER BY requests DESC
           LIMIT ${TOP_LIMIT}`,
        ),
        stmt(
          `SELECT lang, COUNT(*) AS requests
           FROM chat_events
           WHERE ${where}
           GROUP BY lang
           ORDER BY requests DESC`,
        ),
        stmt(
          `SELECT provider, model,
                  COUNT(*) AS requests,
                  COALESCE(SUM(CASE WHEN status = 200 THEN 1 ELSE 0 END), 0) AS ok,
                  COALESCE(SUM(CASE WHEN status = 503 THEN 1 ELSE 0 END), 0) AS exhausted_503
           FROM chat_events
           WHERE ${where}
           GROUP BY provider, model
           ORDER BY requests DESC`,
        ),
      ]);

    const t = totalsRows[0] ?? {};
    return statsJson({
      windowDays: parsed.days,
      since,
      course: parsed.course,
      totals: {
        requests: num(t.requests),
        ok: num(t.ok),
        exhausted503: num(t.exhausted_503),
        approxUserDays: num(t.approx_user_days),
      },
      byDay: byDayRows.map((r) => ({
        day: str(r.day),
        requests: num(r.requests),
        ok: num(r.ok),
        exhausted503: num(r.exhausted_503),
        approxUsers: num(r.approx_users),
      })),
      byCourse: byCourseRows.map((r) => ({
        course: str(r.course),
        requests: num(r.requests),
        ok: num(r.ok),
        exhausted503: num(r.exhausted_503),
      })),
      topLectures: topLecturesRows.map((r) => ({
        course: str(r.course),
        lecture: num(r.lecture),
        tab: str(r.tab),
        requests: num(r.requests),
      })),
      topSections: topSectionsRows.map((r) => ({
        course: str(r.course),
        lecture: num(r.lecture),
        tab: str(r.tab),
        activeHeading: str(r.active_heading),
        requests: num(r.requests),
      })),
      byLang: byLangRows.map((r) => ({
        lang: str(r.lang),
        requests: num(r.requests),
      })),
      byProvider: byProviderRows.map((r) => ({
        provider: str(r.provider),
        model: typeof r.model === 'string' ? r.model : null,
        requests: num(r.requests),
        ok: num(r.ok),
        exhausted503: num(r.exhausted_503),
      })),
    });
  } catch (e) {
    console.warn(
      JSON.stringify({
        event: 'chat_stats_error',
        error: (e instanceof Error ? e.message : String(e)).slice(0, 200),
      }),
    );
    return statsJson({ code: 'stats_query_failed', error: 'Could not read usage stats.' }, 500);
  }
}

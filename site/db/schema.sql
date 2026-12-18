-- D1 schema for AI study assistant usage tracking.
-- Apply once to your Cloudflare D1 database:
--   npx wrangler d1 execute cs-diploma-chat --remote --file=db/schema.sql

CREATE TABLE IF NOT EXISTS chat_events (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at       TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  course           TEXT    NOT NULL,
  lecture          INTEGER NOT NULL,
  tab              TEXT    NOT NULL,
  active_heading   TEXT,
  lang             TEXT    NOT NULL,
  provider         TEXT    NOT NULL,
  model            TEXT,
  status           INTEGER NOT NULL,
  visitor_day_hash TEXT
);

CREATE INDEX IF NOT EXISTS idx_chat_events_created_at ON chat_events (created_at);
CREATE INDEX IF NOT EXISTS idx_chat_events_course_lec ON chat_events (course, lecture);

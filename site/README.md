# CS Diploma site

Static Astro site built from the course folders one level up. Each course lives in `../<CODE>/` (e.g. `../CS505/`) and is listed in `src/lib/courses.ts`:

| Content          | Lives in                                                    | Format                                                                                                                                                       |
| ---------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Notes            | `../<CODE>/Notes/Lecture <n> - <Title>.md`                  | Obsidian Markdown. Frontmatter needs `lecture: <n>`, matching the filename. Callouts, `[[Lecture N ...]]` links (within the same course) and Mermaid render. |
| Problem solving  | `../<CODE>/ProblemSolving/Lecture <n> - Problem Solving.md` | Same Markdown as notes; shown as the lecture's "Problem solving" tab. Frontmatter needs `lecture: <n>`.                                                      |
| Quizzes          | `../<CODE>/Quizzes/lecture-<n>.json`                        | `{ "lecture": n, "questions": [...] }`                                                                                                                       |
| Common questions | `../<CODE>/FAQ/lecture-<n>.json`                            | `{ "lecture": n, "items": [{ "topic", "q", "a", "code?" }] }`                                                                                                |

`src/lib/courses.ts` holds each course's code, title, description, code language and lecture list; a course or lecture only appears on the site if it is listed there. Pages live at `/` (courses), `/<code>/` (lectures) and `/<code>/lectures/<n>/...`, with the code lowercased. The slide PDFs in `../<CODE>/Lectures` and practice sheets in `../<CODE>/Sheet` are deliberately not published, since the site is public.

## Quiz question types

All types need `id` (unique within the quiz, keep it stable so saved progress survives), `topic`, `prompt` and `explanation`. `code` is optional and highlighted in the course's `lang`.

- `mcq`: `options` (array), `answer` (0-based index)
- `truefalse`: `answer` (`true` / `false`)
- `output`: `accept` (array of accepted strings; compared ignoring case and spaces)

Strings support `` `code` `` and `**bold**`.

## Commands

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # static site in dist/
npm run preview  # serve the built dist/
npm run check    # content checks (../scripts/check-content.mjs); `npm run check -- cs505 <n>` also requires that lecture to be complete
```

Requires Node >= 22.23.4 (Astro 7). Run `npm run check && npm run build` before committing content changes; CI runs both.

## AI study assistant

Notes, Problem solving and Common questions pages have an "Ask AI" button (never the quiz or the index pages). It opens a chat grounded on the current lecture only:

- **Lecture context** is built with the site: `src/pages/chat-context/[course]/[n].json.ts` writes `dist/chat-context/<course>/<n>.json`, the lecture's Notes, Problem solving page and FAQ (English and Egyptian Arabic) split into chunks by `## ` heading and FAQ topic (`src/lib/chat-context.ts`). Quizzes, slides and practice sheets are never included. The browser fetches it only when the drawer opens, and sends the reader's current section plus the best-matching chunks (about 7,500 characters) with each question.
- **The API** is a Cloudflare Pages Function, `functions/api/chat.ts` (logic in `src/lib/chat-server.ts`), deployed with the site by `wrangler pages deploy dist`. It checks the `Origin`, size caps and (if configured) a Turnstile token, then tries free-tier providers in order, each given about 12 seconds to start answering: Google Gemini (`gemini-3.8-flash`, skipped for visitors in the EEA, UK and Switzerland, and for unknown or Tor countries), Groq (`qwen/qwen3.8-27b`), then Cloudflare Workers AI (`@cf/qwen/qwen3-30b-a3b-fp8`). The answer streams back as server-sent events; if every provider fails it returns `503 providers_exhausted` and the drawer offers Retry and "Copy prompt" (for ChatGPT or Gemini).

`npm run preview` has no `/api/chat`, so the drawer opens but says the assistant isn't available. The browser tests (`e2e/chat.spec.ts`) mock it.

### Settings

| Name                                             | Kind     | What it does                                                                                                |
| ------------------------------------------------ | -------- | ----------------------------------------------------------------------------------------------------------- |
| `GEMINI_API_KEY`                                 | secret   | Google AI Studio key (free tier, no billing). Without it Gemini is skipped.                                 |
| `GROQ_API_KEY`                                   | secret   | Groq console key (free tier). Without it Groq is skipped.                                                   |
| `AI`                                             | binding  | Workers AI binding, added in Pages Dashboard (Settings → Bindings → Workers AI, name `AI`).                 |
| `DB`                                             | binding  | Optional D1 database binding for pseudonymous usage tracking (`db/schema.sql`), Production only, name `DB`. |
| `ANALYTICS_SALT`                                 | secret   | Secret salt for the daily `visitor_day_hash` written to D1 (Production; if unset, hash is `NULL`).          |
| `CHAT_STATS_TOKEN`                               | secret   | High-entropy bearer token that enables `GET /api/chat-stats` (Production; unset returns 404).               |
| `TURNSTILE_SITE_KEY`                             | variable | Turnstile widget's site key, returned by `GET /api/chat` so the drawer can load Turnstile.                  |
| `TURNSTILE_SECRET_KEY`                           | secret   | Turnstile secret. When set, every question needs a valid token.                                             |
| `REQUIRE_TURNSTILE`                              | variable | `true` makes a token mandatory even without a secret (requests fail closed).                                |
| `GEMINI_MODEL`, `GROQ_MODEL`, `WORKERS_AI_MODEL` | variable | Override a provider's model without a code change.                                                          |
| `ALLOWED_ORIGINS`                                | variable | Extra origins allowed to call the API, comma separated (the site's own origin always is).                   |
| `CHAT_DISABLED`                                  | variable | `true` turns the assistant off (`GET /api/chat` reports `enabled: false`).                                  |

All variables, secrets and the `AI` binding are managed directly in the Cloudflare Pages dashboard (**Settings → Variables and Secrets** and **Settings → Bindings**, for both Production and Preview) — there is no `wrangler.jsonc` locking dashboard edits, so models (`GEMINI_MODEL`, `GROQ_MODEL`, `WORKERS_AI_MODEL`) or `CHAT_DISABLED` can be changed in the dashboard without touching code.

One-time setup in Cloudflare: create a Turnstile widget (Managed, for the Pages domain) for the two Turnstile keys, add the `AI` Workers AI binding in Settings → Bindings, and (if using a custom domain) optionally add a WAF rate-limiting rule (the free plan includes one), for example 15 requests per minute per IP on `/api/chat` (and a stricter rule on `/api/chat-stats` if enabled).

### Usage tracking (optional D1, Production only)

When a D1 database is bound as `DB`, every validated question for a known course/lecture records one metadata row in `chat_events` (`course`, `lecture`, `tab`, client-supplied `active_heading`, `lang`, `provider`, `model`, `status` when streaming starts or `503` when exhausted, and a daily-rotating salted `visitor_day_hash`) asynchronously via `waitUntil`, server-only, without storing question text or raw IPs (`visitor_day_hash` is stored as `NULL` unless `ANALYTICS_SALT` is set):

```bash
npx wrangler d1 create cs-diploma-chat
npx wrangler d1 execute cs-diploma-chat --remote --file=db/schema.sql
```

Then in Cloudflare Pages (**Production only**, so preview deployments don't pollute stats):

1. Add a **D1 database** binding named `DB` (**Settings → Bindings**) pointing to `cs-diploma-chat`.
2. Add two secrets (**Settings → Variables and Secrets**):
   - `ANALYTICS_SALT` — random salt for the daily `visitor_day_hash` (e.g. `openssl rand -hex 24`). Required for approximate daily user counts.
   - `CHAT_STATS_TOKEN` — high-entropy bearer token to enable `GET /api/chat-stats` (e.g. `openssl rand -hex 32`).

Read aggregated stats anytime from any device via the unlisted `/stats/` dashboard (prompts for `CHAT_STATS_TOKEN` and stores it only in your browser), or directly via `GET /api/chat-stats` (optional `?days=30` up to 365, and `?course=CS505`):

```bash
curl -H "Authorization: Bearer $CHAT_STATS_TOKEN" \
  "https://<your-site>/api/chat-stats?days=14"
```

Or run ad-hoc SQL directly in the Cloudflare D1 Console / `npx wrangler d1 execute cs-diploma-chat --remote --command "..."`.

### Trying it locally

```bash
npm run build
cat > .dev.vars <<'VARS'   # gitignored; any of these can be left out
GEMINI_API_KEY=...
GROQ_API_KEY=...
VARS
npx wrangler pages dev dist --ai AI   # http://localhost:8788, with /api/chat and the Workers AI binding
```

Workers AI calls from `wrangler pages dev` run on your Cloudflare account (`npx wrangler login` first). To check that the function bundles: `npx wrangler pages functions build --outdir /tmp/fn-check`.

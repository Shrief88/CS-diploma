---
name: lighthouse
description: Audit the CS Diploma study site for performance, accessibility, SEO and best practices with Lighthouse, then fix what fails and re-measure. Use when the user asks to audit the site, speed it up, check accessibility or SEO, or improve Lighthouse scores, or runs /lighthouse.
argument-hint: "[course] [lecture number]"
---

# Lighthouse audit

Audit the static Astro site in `site/`. Always audit a production build:
`npm run dev` gives misleading scores. Run every command from `site/`.

## 1. Measure (baseline)

1. Build and serve in the background:
   `npm run check && npm run build && npm run preview` (http://localhost:4321).
   If the check or the build fails, stop and report it.
2. Pick the pages. The site has one template per page type, so audit one of each.
   Use the course and lecture in `$ARGUMENTS` if given (e.g. `cs505 5`),
   otherwise the first course in `src/lib/courses.ts` and its highest lecture
   that has a note, problem solving page, quiz and FAQ:
   - `/` (home: list of courses)
   - `/<course>/` (course page: lecture grid)
   - `/<course>/lectures/<n>/` (note: long Markdown, Shiki code, Mermaid, callouts)
   - `/<course>/lectures/<n>/problem-solving/`
   - `/<course>/lectures/<n>/quiz/`
   - `/<course>/lectures/<n>/faq/`
3. Run Lighthouse on each page for mobile and desktop. It is not a project
   dependency, so use `npx`. Chrome is at `/Applications/Google Chrome.app`.

   **Always set the color scheme.** Lighthouse starts with an empty profile, so
   the theme script in `Base.astro` falls back to `prefers-color-scheme`, and
   `--headless=new` takes that from the macOS appearance setting. Without a flag,
   a Mac in dark mode audits the dark theme and the light theme is never
   checked. `--blink-settings=preferredColorScheme=N` overrides it: `1` is
   light, `0` is dark.

   Run the full audit in light, so scores are comparable between runs:

   ```
   npx lighthouse http://localhost:4321<path> \
     --only-categories=performance,accessibility,best-practices,seo \
     --output=json --output-path=<scratchpad>/lh-<page>-mobile.json \
     --chrome-flags="--headless=new --blink-settings=preferredColorScheme=1"
   npx lighthouse http://localhost:4321<path> --preset=desktop \
     --only-categories=performance,accessibility,best-practices,seo \
     --output=json --output-path=<scratchpad>/lh-<page>-desktop.json \
     --chrome-flags="--headless=new --blink-settings=preferredColorScheme=1"
   ```

   Then run accessibility again in dark (mobile only: contrast doesn't depend on
   the form factor):

   ```
   npx lighthouse http://localhost:4321<path> --only-categories=accessibility \
     --output=json --output-path=<scratchpad>/lh-<page>-dark.json \
     --chrome-flags="--headless=new --blink-settings=preferredColorScheme=0"
   ```

   To confirm which theme an audit saw, check the backgrounds in its
   `color-contrast` failures against the light and dark values in `global.css`
   (for example `--code-bg` is `#f6f5f1` in light, `#16191d` in dark).

   Write reports to the scratchpad directory, never into the repo.
4. Summarize: a table of the four scores per page and form factor, plus the
   dark accessibility score per page, Core Web Vitals (LCP, CLS, TBT), and the
   top failing audits with the element or file each one points to and the theme
   it failed in. Group audits that fail on every page: they usually come from
   `src/layouts/Base.astro` or `src/styles/global.css`.

## 2. Look at the pages (Playwright MCP, if available)

Lighthouse can't see everything. With the Playwright tools, for each page:
- Screenshot at mobile (390px) and desktop (1440px) widths.
- **Both themes.** The Lighthouse runs above check contrast in both themes,
  but only on what is visible during the audit. Check by eye what they miss:
  quiz feedback (shown only after answering) and the contents of folded
  callouts. Mermaid diagrams render after load, so Lighthouse checks them only
  if they finish in time; look at them too. Set the theme with
  `localStorage.theme` ('light' or 'dark') and reload, or toggle it with the
  theme button.
- Tab through: theme button, lecture tabs (`LectureHeader.astro`), the
  "On this page" TOC, quiz options and submit buttons, FAQ disclosures and
  folded callouts (`<details>`). Focus must be visible and the order sensible.
- On the quiz page, answer a question and check the feedback is announced or
  at least reachable by keyboard, and that the result isn't shown by color alone.
- Check the console for runtime errors and warnings.
- Mermaid is lazy-loaded (`src/lib/mermaid-client.ts`): confirm it is not
  fetched on pages without diagrams, and that diagrams rendering in doesn't
  cause a visible layout shift.

## 3. Fix

Map each finding to source:
- Site-wide (head, meta, fonts, theme script, colors): `src/layouts/Base.astro`,
  `src/styles/global.css`.
- Page templates: `src/pages/index.astro`, `src/pages/[course]/index.astro`,
  `src/pages/[course]/lectures/[n]/*.astro`,
  `src/components/`.
- Markdown rendering (callout markup, headings, code blocks, diagrams):
  `src/plugins/`, `astro.config.mjs`, `src/lib/mermaid-client.ts`.

Fix by category:
- **Performance:** render-blocking CSS/JS, Mermaid loading, inline script
  size, font loading, large pages. Load the `frontend-design:frontend-design`
  skill only if a fix changes how the site looks.
- **Accessibility:** contrast (in both themes), labels, `alt`, heading order,
  landmarks, focus styles, `aria-*` on custom controls. Fix directly.
- **SEO:** `<title>`, meta description, `lang`, canonical, Open Graph, robots,
  sitemap. Per-page titles and descriptions come from the lecture data, so
  generate them in the templates rather than hardcoding.
- **Content problems** (a heading that skips a level, a missing image alt, a
  link with unclear text) live in the vault: fix them in the course's
  `Notes/`, `ProblemSolving/`, `Quizzes/` or `FAQ/` (e.g. `CS505/Notes/`), never by patching around them in
  `site/`. Never change a quiz question `id`.

## 4. Re-measure

Run `npm run check && npm run build`, restart the preview, re-run every audit
(light and dark, with the same `preferredColorScheme` flags as the baseline),
and report a before and after table of the four scores per page and form
factor, plus dark accessibility. Say plainly if a score didn't improve or got
worse.

## Rules

- Make one category of change at a time so a regression is easy to trace.
- Don't game the audit (hiding content, dropping diagrams or code highlighting
  just for the score) without asking.
- Lighthouse scores vary by a few points between runs. Treat changes under
  about 3 points as noise.
- Never link to or copy anything from `Lectures/` or `Sheet/` into `site/`
  while fixing (for example as a "source" link for SEO).
- Optional: for a deployed check, audit the Cloudflare Pages URL (ask the user
  for it) with the same commands.
- Stop the background preview server when finished. Don't commit unless asked;
  if asked, use `fix(site): ...` or `perf(site): ...`.

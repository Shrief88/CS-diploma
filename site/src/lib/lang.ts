/**
 * The reader's language choice (English or Egyptian Arabic) and the URLs of each page's two versions.
 * Pure functions only, so they can be unit tested; pages wire them to localStorage and the DOM.
 *
 * Arabic pages live at the English URL plus `ar/`: /cs505/lectures/1/ -> /cs505/lectures/1/ar/.
 */

export type Lang = 'en' | 'ar';

/** localStorage key for the saved choice, shared by the quiz toggle and the page switch. */
export const LANG_KEY = 'lang';

/** The saved choice, or null when nothing (or something invalid) is saved. Null is not the same as 'en': see `redirectTarget`. */
export function savedLang(raw: string | null | undefined): Lang | null {
  return raw === 'en' || raw === 'ar' ? raw : null;
}

const withSlash = (path: string) => (path.endsWith('/') ? path : `${path}/`);

/** The Arabic URL for an English page: `/cs505/lectures/1/faq/` -> `/cs505/lectures/1/faq/ar/`. */
export function toArabic(path: string): string {
  const p = withSlash(path);
  return p.endsWith('/ar/') ? p : `${p}ar/`;
}

/** The English URL for an Arabic page: `/cs505/lectures/1/faq/ar/` -> `/cs505/lectures/1/faq/`. */
export function toEnglish(path: string): string {
  const p = withSlash(path);
  return p.endsWith('/ar/') ? p.slice(0, -'ar/'.length) : p;
}

/**
 * Where to send the reader before the page paints, or null to stay. Only goes when a language is
 * explicitly saved, it differs from this page's, and this page has a version in it. So a shared
 * /ar/ link opened with empty storage (or by Playwright or Lighthouse) stays put.
 *
 * The inline head script in src/layouts/Base.astro repeats this logic (inline scripts can't
 * import modules): keep the two in step.
 */
export function redirectTarget(
  saved: Lang | null,
  page: Lang,
  alternates: Partial<Record<Lang, string>> | undefined,
): string | null {
  if (!saved || saved === page) return null;
  return alternates?.[saved] ?? null;
}

/**
 * A link's href in the reader's saved language, or null to leave it alone. Lets a reader who chose
 * Arabic go straight to the Arabic page instead of loading the English one and being redirected.
 * - Nothing saved: never changes a link.
 * - 'ar': an internal link gets its Arabic URL when that page exists (it's in `arabic`).
 * - 'en': an internal link to a listed Arabic page gets its English URL.
 * Only site-absolute paths ("/...") are touched; any ?query or #hash is kept.
 */
export function preferredHref(href: string, saved: Lang | null, arabic: ReadonlySet<string>): string | null {
  if (!saved) return null;
  const m = href.match(/^(\/(?!\/)[^?#]*)(.*)$/);
  if (!m) return null;
  const path = withSlash(m[1]);
  const rest = m[2];
  const isArabic = path.endsWith('/ar/');
  if (saved === 'ar') {
    if (isArabic) return null;
    const ar = toArabic(path);
    return arabic.has(ar) ? ar + rest : null;
  }
  // Every listed Arabic page has an English one (lib/lectures.ts only lists those), so it's safe to go.
  return isArabic && arabic.has(path) ? toEnglish(path) + rest : null;
}

/** Window event fired after the saved language changes, so open pages can update their links. */
export const LANG_EVENT = 'langchange';

/** Label for a switch that changes to `target`: each language is named in itself. */
export const langLabel = (target: Lang) => (target === 'ar' ? 'عربي' : 'English');

export const otherLang = (l: Lang): Lang => (l === 'ar' ? 'en' : 'ar');

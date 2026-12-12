import { describe, expect, it } from 'vitest';
import { LANG_KEY, langLabel, otherLang, preferredHref, redirectTarget, savedLang, toArabic, toEnglish } from './lang';

describe('savedLang', () => {
  it('accepts en and ar', () => {
    expect(savedLang('en')).toBe('en');
    expect(savedLang('ar')).toBe('ar');
  });

  it('is null when nothing or something invalid is saved', () => {
    expect(savedLang(null)).toBeNull();
    expect(savedLang(undefined)).toBeNull();
    expect(savedLang('')).toBeNull();
    expect(savedLang('AR')).toBeNull();
    expect(savedLang('fr')).toBeNull();
  });

  it('uses a stable storage key', () => {
    expect(LANG_KEY).toBe('lang');
  });
});

describe('toArabic / toEnglish', () => {
  it('adds and removes ar/', () => {
    expect(toArabic('/cs505/lectures/1/')).toBe('/cs505/lectures/1/ar/');
    expect(toArabic('/cs505/lectures/1/faq/')).toBe('/cs505/lectures/1/faq/ar/');
    expect(toEnglish('/cs505/lectures/1/faq/ar/')).toBe('/cs505/lectures/1/faq/');
    expect(toEnglish('/cs505/lectures/1/ar/')).toBe('/cs505/lectures/1/');
  });

  it('copes with a missing trailing slash', () => {
    expect(toArabic('/cs505/lectures/1/problem-solving')).toBe('/cs505/lectures/1/problem-solving/ar/');
    expect(toEnglish('/cs505/lectures/1/ar')).toBe('/cs505/lectures/1/');
  });

  it('leaves a path already in the target language alone', () => {
    expect(toArabic('/cs505/lectures/1/ar/')).toBe('/cs505/lectures/1/ar/');
    expect(toEnglish('/cs505/lectures/1/')).toBe('/cs505/lectures/1/');
  });

  it('only treats a whole ar segment as Arabic', () => {
    expect(toEnglish('/cs505/lectures/1/radar/')).toBe('/cs505/lectures/1/radar/');
  });
});

describe('redirectTarget', () => {
  const both = { en: '/x/', ar: '/x/ar/' };

  it('stays when nothing is saved', () => {
    expect(redirectTarget(null, 'ar', both)).toBeNull();
    expect(redirectTarget(null, 'en', both)).toBeNull();
  });

  it('stays when the saved language is the page language', () => {
    expect(redirectTarget('ar', 'ar', both)).toBeNull();
    expect(redirectTarget('en', 'en', both)).toBeNull();
  });

  it('stays when there is no version in the saved language', () => {
    expect(redirectTarget('ar', 'en', { en: '/x/' })).toBeNull();
    expect(redirectTarget('ar', 'en', undefined)).toBeNull();
  });

  it('goes to the version in the saved language', () => {
    expect(redirectTarget('ar', 'en', both)).toBe('/x/ar/');
    expect(redirectTarget('en', 'ar', both)).toBe('/x/');
  });
});

describe('langLabel / otherLang', () => {
  it('names each language in itself', () => {
    expect(langLabel('ar')).toBe('عربي');
    expect(langLabel('en')).toBe('English');
  });

  it('swaps the language', () => {
    expect(otherLang('ar')).toBe('en');
    expect(otherLang('en')).toBe('ar');
  });
});

describe('preferredHref', () => {
  const arabic = new Set(['/cs505/lectures/1/ar/', '/cs505/lectures/1/faq/ar/']);

  it('leaves every link alone when nothing is saved', () => {
    expect(preferredHref('/cs505/lectures/1/', null, arabic)).toBeNull();
    expect(preferredHref('/cs505/lectures/1/ar/', null, arabic)).toBeNull();
  });

  it('with Arabic saved, sends links to the Arabic page when it exists', () => {
    expect(preferredHref('/cs505/lectures/1/', 'ar', arabic)).toBe('/cs505/lectures/1/ar/');
    expect(preferredHref('/cs505/lectures/1/faq/', 'ar', arabic)).toBe('/cs505/lectures/1/faq/ar/');
    expect(preferredHref('/cs505/lectures/1', 'ar', arabic)).toBe('/cs505/lectures/1/ar/');
  });

  it('with Arabic saved, keeps links to pages without an Arabic version', () => {
    expect(preferredHref('/cs505/lectures/1/quiz/', 'ar', arabic)).toBeNull();
    expect(preferredHref('/cs505/lectures/2/', 'ar', arabic)).toBeNull();
    expect(preferredHref('/cs505/', 'ar', arabic)).toBeNull();
    expect(preferredHref('/', 'ar', arabic)).toBeNull();
    expect(preferredHref('/cs505/lectures/1/ar/', 'ar', arabic)).toBeNull();
  });

  it('with English saved, sends Arabic links to the English page', () => {
    expect(preferredHref('/cs505/lectures/1/ar/', 'en', arabic)).toBe('/cs505/lectures/1/');
    expect(preferredHref('/cs505/lectures/1/faq/ar/', 'en', arabic)).toBe('/cs505/lectures/1/faq/');
    expect(preferredHref('/cs505/lectures/1/', 'en', arabic)).toBeNull();
  });

  it('handles links without the trailing slash', () => {
    expect(preferredHref('/cs505/lectures/1/ar', 'en', arabic)).toBe('/cs505/lectures/1/');
    expect(preferredHref('/cs505/lectures/1/ar#sec', 'en', arabic)).toBe('/cs505/lectures/1/#sec');
    expect(preferredHref('/cs505/lectures/1/ar', 'ar', arabic)).toBeNull();
  });

  it('with English saved, leaves ar/ paths that are not listed Arabic pages', () => {
    expect(preferredHref('/other/ar/', 'en', arabic)).toBeNull();
    expect(preferredHref('/ar/', 'en', arabic)).toBeNull();
  });

  it('keeps the query and hash', () => {
    expect(preferredHref('/cs505/lectures/1/#pointers', 'ar', arabic)).toBe('/cs505/lectures/1/ar/#pointers');
    expect(preferredHref('/cs505/lectures/1/faq/ar/?q=x#a', 'en', arabic)).toBe('/cs505/lectures/1/faq/?q=x#a');
  });

  it('ignores links that are not site-absolute paths', () => {
    for (const href of ['#top', 'faq/', 'https://example.com/cs505/lectures/1/', '//example.com/x/', 'mailto:a@b.c'])
      expect(preferredHref(href, 'ar', arabic)).toBeNull();
  });
});

import { describe, expect, it } from 'vitest';
import { LANG_KEY, langLabel, otherLang, redirectTarget, savedLang, toArabic, toEnglish } from './lang';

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

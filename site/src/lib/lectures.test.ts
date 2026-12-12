import { describe, expect, it } from 'vitest';
import { arabicPathsOf, hasArabicFaq, hasMermaid, inlineMd } from './lectures';

describe('inlineMd', () => {
  it('escapes HTML', () => {
    expect(inlineMd('a < b && c > "d"')).toBe('a &lt; b &amp;&amp; c &gt; &quot;d&quot;');
  });

  it('renders `code` and **bold**', () => {
    expect(inlineMd('Use `p->next` for **the next** node')).toBe(
      'Use <code>p-&gt;next</code> for <strong>the next</strong> node',
    );
  });

  it('does not bold inside code', () => {
    expect(inlineMd('`**p`')).toBe('<code>**p</code>');
    expect(inlineMd('`int **pp`')).toBe('<code>int **pp</code>');
  });

  it('leaves a lone backtick alone', () => {
    expect(inlineMd('a ` b')).toBe('a ` b');
  });
});

describe('hasMermaid', () => {
  it('is false without an entry', () => {
    expect(hasMermaid()).toBe(false);
    expect(hasMermaid(undefined)).toBe(false);
  });

  it('prefers the rendered HTML', () => {
    expect(hasMermaid({ rendered: { html: '<pre class="mermaid">graph LR</pre>' } })).toBe(true);
    expect(hasMermaid({ body: '```mermaid\ngraph LR\n```', rendered: { html: '<p>none</p>' } })).toBe(false);
  });

  it('finds a mermaid fence in the body', () => {
    expect(hasMermaid({ body: 'Intro\n\n```mermaid\ngraph LR\n```' })).toBe(true);
    expect(hasMermaid({ body: '````mermaid\ngraph LR\n````' })).toBe(true);
  });

  it('finds a fence inside a callout', () => {
    expect(hasMermaid({ body: '> [!example]\n> ```mermaid\n> graph LR\n> ```' })).toBe(true);
    expect(hasMermaid({ body: '> > ```mermaid' })).toBe(true);
  });

  it('ignores other code and inline mentions', () => {
    expect(hasMermaid({ body: '```cpp\nint main() {}\n```' })).toBe(false);
    expect(hasMermaid({ body: 'Write ```mermaid fences to draw.' })).toBe(false);
    expect(hasMermaid({ body: '```mermaidish' })).toBe(false);
  });
});

describe('hasArabicFaq', () => {
  it('is true when every item has q_ar and a_ar', () => {
    expect(
      hasArabicFaq([
        { q_ar: 'ليه؟', a_ar: 'عشان.' },
        { q_ar: 'إزاي؟', a_ar: 'كده.' },
      ]),
    ).toBe(true);
  });

  it('is false when any item is missing either', () => {
    expect(hasArabicFaq([{ q_ar: 'ليه؟', a_ar: 'عشان.' }, { q_ar: 'إزاي؟' }])).toBe(false);
    expect(hasArabicFaq([{ a_ar: 'عشان.' }])).toBe(false);
    expect(hasArabicFaq([{ q_ar: ' ', a_ar: 'عشان.' }])).toBe(false);
  });

  it('is false without items', () => {
    expect(hasArabicFaq()).toBe(false);
    expect(hasArabicFaq([])).toBe(false);
  });
});

describe('arabicPathsOf', () => {
  it('lists the Arabic pages each lecture has', () => {
    expect(
      arabicPathsOf([
        { href: '/c/lectures/1/', noteAr: {}, problemsAr: {}, faqAr: true },
        { href: '/c/lectures/2/', noteAr: undefined, problemsAr: undefined, faqAr: true },
        { href: '/c/lectures/3/', faqAr: false },
      ]),
    ).toEqual([
      '/c/lectures/1/ar/',
      '/c/lectures/1/problem-solving/ar/',
      '/c/lectures/1/faq/ar/',
      '/c/lectures/2/faq/ar/',
    ]);
  });
});

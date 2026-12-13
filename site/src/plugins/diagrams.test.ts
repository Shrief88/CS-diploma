import { describe, expect, it } from 'vitest';
import { mergeThemes } from './diagrams.mjs';

const h = 'abcdef012345';
const svg = (t: string, c: { bg: string; fill: string; text: string; stop: string }) =>
  `<svg id="d${h}-${t}" style="max-width:300px;background-color:${c.bg}">` +
  `<style>@keyframes dash{to{stroke-dashoffset:0}}#d${h}-${t}{fill:${c.text}}#d${h}-${t} .a,#d${h}-${t} .b{stroke:url(#d${h}-${t}-gradient)}</style>` +
  `<marker id="d${h}-${t}_pointEnd"/><path fill="${c.fill}" style="opacity:1" d="M0 0"/><stop stop-color="${c.stop}"/>` +
  `<path stroke="#666" d="M1 1"/><text>head</text></svg>\n`;
const light = svg('light', { bg: '#fff', fill: '#eee', text: '#000', stop: 'hsl(0, 0%, 83%)' });
const dark = svg('dark', { bg: '#1a1d21', fill: '#1f2020', text: '#ccc', stop: '#ccc' });

describe('mergeThemes', () => {
  const m = mergeThemes(light, dark, h)!;

  it('drops the theme from every id and reference', () => {
    expect(m).not.toMatch(/-(light|dark)/);
    expect(m).toContain(`<svg id="d${h}"`);
    expect(m).toContain(`<marker id="d${h}_pointEnd"/>`);
    expect(m).toContain(`url(#d${h}-gradient)`);
  });

  it('turns differing colors into variables, in style attributes', () => {
    expect(m).toContain(`style="max-width:300px;background-color:var(--d${h}-0)"`);
    // fill="..." can't hold var(), so it moves into the element's (single) style attribute.
    expect(m).toContain(`<path style="fill:var(--d${h}-1);opacity:1" d="M0 0"/>`);
    expect(m).toContain(`<stop style="stop-color:var(--d${h}-2)"/>`);
    // Colors that are the same in both themes stay as they are.
    expect(m).toContain('<path stroke="#666" d="M1 1"/>');
  });

  it("scopes each theme's style to the page theme and sets the variables there", () => {
    const L = ':root:not([data-theme=dark])';
    const D = '[data-theme=dark]';
    expect(m).toContain(`${L} #d${h}{--d${h}-0:#fff;--d${h}-1:#eee;--d${h}-2:hsl(0, 0%, 83%)}`);
    expect(m).toContain(`${D} #d${h}{--d${h}-0:#1a1d21;--d${h}-1:#1f2020;--d${h}-2:#ccc}`);
    expect(m).toContain(`${L} #d${h} .a,${L} #d${h} .b{`);
    expect(m).toContain(`${D} #d${h}{fill:#ccc}`);
    // @keyframes steps aren't selectors.
    expect(m).toContain('@keyframes dash{to{stroke-dashoffset:0}}');
    expect(m.match(/<svg/g)).toHaveLength(1);
  });

  it("keeps an element's own style ahead of a moved attribute, as before the merge", () => {
    const pair = (t: string, fill: string) =>
      `<svg id="d${h}-${t}"><style>#d${h}-${t}{fill:#000}</style><path fill="${fill}" style="fill:none"/></svg>`;
    const merged = mergeThemes(pair('light', '#eee'), pair('dark', '#111'), h)!;
    expect(merged).toContain(`<path style="fill:var(--d${h}-0);fill:none"/>`);
  });

  it('scopes CDATA styles, @media blocks and selectors with combinators or spaces', () => {
    const css = (t: string, c: string) =>
      `<![CDATA[#d${h}-${t}>g{fill:${c}}@media (min-width:1px){#d${h}-${t} .x{fill:${c}}}#d${h}-${t} .a, #d${h}-${t}~g{stroke:${c}}text.actor>tspan{fill:${c}}]]>`;
    const pair = (t: string, c: string) => `<svg id="d${h}-${t}"><style>${css(t, c)}</style><g/></svg>`;
    const merged = mergeThemes(pair('light', '#000'), pair('dark', '#fff'), h)!;
    const D = '[data-theme=dark]';
    expect(merged).not.toContain('CDATA');
    expect(merged).toContain(`${D} #d${h}&gt;g{fill:#fff}`);
    expect(merged).toContain(`@media (min-width:1px){${D} #d${h} .x{fill:#fff}}`);
    expect(merged).toContain(`${D} #d${h} .a, ${D} #d${h}~g{stroke:#fff}`);
    // A rule that isn't Mermaid's #id rule is left alone.
    expect(merged).toContain('text.actor&gt;tspan{fill:#fff}');
  });

  it('keeps $ patterns in the CSS as they are', () => {
    const pair = (t: string, c: string) =>
      `<svg id="d${h}-${t}"><style>#d${h}-${t} .a::after{content:"$&$1";fill:${c}}</style><g/></svg>`;
    expect(mergeThemes(pair('light', '#000'), pair('dark', '#fff'), h)).toContain('content:"$&$1"');
  });

  it('gives up when the shapes differ, so the caller inlines both', () => {
    expect(mergeThemes(light, dark.replace('d="M1 1"', 'd="M2 2"'), h)).toBeNull();
    expect(mergeThemes(light, dark.replace(/<style>.*<\/style>/, ''), h)).toBeNull();
    // A differing color that isn't a whole presentation attribute or inside style="...".
    const multi = (t: string, c: string) =>
      `<svg id="d${h}-${t}"><style>#d${h}-${t}{}</style><path fill="url(#g) ${c}"/></svg>`;
    expect(mergeThemes(multi('light', '#eee'), multi('dark', '#111'), h)).toBeNull();
    const text = (t: string, c: string) => `<svg id="d${h}-${t}"><style>#d${h}-${t}{}</style><text>${c}</text></svg>`;
    expect(mergeThemes(text('light', '#eee'), text('dark', '#111'), h)).toBeNull();
  });
});

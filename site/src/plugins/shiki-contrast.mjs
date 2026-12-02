// Shiki transformer: swaps the few github-light / github-dark token colours that
// fall under WCAG AA (4.5:1) on our code backgrounds (--code-bg, and --surface
// inside callouts) for the nearest same-hue shade that passes.
// Used by Markdown (astro.config.mjs) and every <Code> component, so code looks
// the same everywhere.

/** @type {Record<string, string>} github-light colour -> replacement */
const LIGHT = {
  '#D73A49': '#CB3745', // keywords      4.19 -> 4.61 on #f6f5f1
  '#6A737D': '#67707A', // comments      4.41 -> 4.61
  '#E36209': '#B84F07', // variables     3.20 -> 4.63
  '#22863A': '#207F37', // tags/strings  4.24 -> 4.64
};
/** @type {Record<string, string>} github-dark colour -> replacement */
const DARK = {
  '#6A737D': '#7F878F', // comments      3.51 -> 4.64 on #1a1d21
};

const pick = (map, hex) => map[hex.toUpperCase()] ?? hex;

/** @type {import('shiki').ShikiTransformer} */
export const shikiContrast = {
  name: 'cs505:contrast',
  span(node) {
    const style = node.properties.style;
    if (typeof style !== 'string') return;
    // Token spans look like "color:#D73A49;--shiki-dark:#F97583".
    node.properties.style = style
      .replace(/(^|;)color:(#[0-9a-f]{6})/gi, (_, sep, hex) => `${sep}color:${pick(LIGHT, hex)}`)
      .replace(/--shiki-dark:(#[0-9a-f]{6})/gi, (_, hex) => `--shiki-dark:${pick(DARK, hex)}`);
  },
};

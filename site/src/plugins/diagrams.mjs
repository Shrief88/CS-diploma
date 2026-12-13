// @ts-check
// Mermaid diagrams are rendered ahead of time (`npm run diagrams`, scripts/render-diagrams.mjs) to a light
// and a dark SVG in public/diagrams/, named by a hash of the diagram code, the Mermaid version and the
// render settings below. remark-mermaid.mjs merges each pair into one inline SVG (mergeThemes below) at
// build time; readers never download Mermaid.
// Changing a diagram, these settings or the Mermaid version changes the hash, and the build then fails
// until the diagrams are rendered again.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** The site/ folder. */
export const siteDir = fileURLToPath(new URL('../../', import.meta.url));

/** Where the rendered SVGs live, also served at /diagrams/ for the download links. */
export const diagramsDir = join(siteDir, 'public/diagrams');

export const mermaidVersion = /** @type {string} */ (
  JSON.parse(readFileSync(join(siteDir, 'node_modules/mermaid/package.json'), 'utf8')).version
);

// Same stack as --font-sans in src/styles/global.css. Mermaid measures the labels with it when
// rendering, and the SVG keeps it, so a downloaded diagram looks the same outside the site.
const font = "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";

/** The diagram box's background (--surface in global.css), baked into each SVG so downloads are readable. */
export const backgrounds = { light: '#ffffff', dark: '#1a1d21' };

/** @typedef {'light' | 'dark'} Theme */
/** @type {Theme[]} */
export const themes = ['light', 'dark'];

/** Mermaid's `initialize()` settings for each theme. */
export const mermaidConfig = {
  light: {
    startOnLoad: false,
    theme: 'neutral',
    fontFamily: font,
    // Mermaid 12 defaults to the ELK layout; dagre (the default up to v11) suits our small flowcharts.
    layout: 'dagre',
    look: 'classic',
    // Labels stay HTML in <foreignObject> (Mermaid's default, as the site had before pre-rendering). With
    // htmlLabels: false, Mermaid 12 drops `>` from labels (`p->next` became `p- next`) and breaks long
    // words across lines.
    htmlLabels: true,
    // Mermaid draws shapes with rough.js; a fixed seed makes re-rendering give the same file.
    handDrawnSeed: 1,
  },
  dark: {
    startOnLoad: false,
    theme: 'dark',
    fontFamily: font,
    layout: 'dagre',
    look: 'classic',
    htmlLabels: true,
    handDrawnSeed: 1,
    // The dark theme's #585858 edge-label box gives its #ccc text only 4.4:1.
    themeVariables: { edgeLabelBackground: '#2e3339' },
  },
};

const renderKey = JSON.stringify({ mermaidVersion, mermaidConfig, backgrounds });

/** The first 12 hex chars of SHA-256 over the diagram code (line endings normalized) and the render settings. */
/** @param {string} code */
export function diagramHash(code) {
  return createHash('sha256')
    .update(renderKey)
    .update('\n')
    .update(code.replace(/\r\n?/g, '\n').trimEnd())
    .digest('hex')
    .slice(0, 12);
}

/** File name of a rendered diagram in public/diagrams/. */
export const diagramFile = (/** @type {string} */ hash, /** @type {Theme} */ theme) => `${hash}-${theme}.svg`;

// A color as Mermaid writes it, in an attribute or in CSS: #hex, rgb()/hsl(), or a name in fill="..." etc.
const colorRe = /#[0-9a-fA-F]{3,8}\b|(?:rgb|hsl)a?\([^)]*\)|(?<=(?:fill|stroke|stop-color|flood-color)=")[a-z]+(?=")/g;

/**
 * Merges a diagram's light and dark SVG into one, so the page carries the diagram once. The two renders
 * have the same shapes and differ only in colors: Mermaid's <style>, and a few attributes (node fill and
 * stroke, gradient stops, shadows, background). Each theme's <style> is kept, scoped to the page's
 * `data-theme`, and every attribute color that differs becomes a CSS variable set in those styles.
 * Returns null when the two don't line up (a future Mermaid laying out the themes differently); the
 * caller then inlines both.
 * @param {string} light @param {string} dark @param {string} hash
 * @returns {string | null}
 */
export function mergeThemes(light, dark, hash) {
  const id = `d${hash}`;
  const split = (/** @type {string} */ svg, /** @type {Theme} */ theme) => {
    const s = svg.trim().replaceAll(`${id}-${theme}`, id);
    const m = s.match(/<style>([\s\S]*?)<\/style>/);
    if (!m) return null;
    // SVGO writes CSS that contains `>` or `<` as CDATA, otherwise with entities (&quot;). Use entities
    // throughout, so the two themes' CSS can be joined in one <style>.
    const cdata = m[1].match(/^\s*<!\[CDATA\[([\s\S]*)\]\]>\s*$/);
    const css = cdata ? cdata[1].replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') : m[1];
    return { css, body: s.replace(m[0], '<style></style>') };
  };
  const l = split(light, 'light');
  const d = split(dark, 'dark');
  if (!l || !d) return null;
  const lc = [...l.body.matchAll(colorRe)];
  const dc = [...d.body.matchAll(colorRe)];
  if (lc.length !== dc.length || l.body.replace(colorRe, '') !== d.body.replace(colorRe, '')) return null;

  /** "light|dark" -> variable name, so a pair used many times gets one variable. */
  const vars = new Map();
  let body = '';
  let at = 0;
  for (let i = 0; i < lc.length; i++) {
    const a = lc[i][0];
    const b = dc[i][0];
    const start = /** @type {number} */ (lc[i].index);
    if (a === b) continue;
    const key = `${a}|${b}`;
    if (!vars.has(key)) vars.set(key, `--${id}-${vars.size}`);
    const v = `var(${vars.get(key)})`;
    const before = l.body.slice(at, start);
    // Which attribute of which tag the color sits in.
    const attr = l.body.slice(l.body.lastIndexOf('<', start), start).match(/ ([a-z-]+)="([^"]*)$/);
    if (attr?.[1] === 'style') {
      body += before + v;
      at = start + a.length;
    } else if (attr && attr[2] === '' && l.body[start + a.length] === '"') {
      // A presentation attribute (fill="#eee") can't hold var(): move it into the style attribute. It is
      // parked in data-moved-style for now, so the join below can put it before the element's own style,
      // which outranked the attribute.
      body += before.slice(0, -` ${attr[1]}="`.length) + ` data-moved-style="${attr[1]}:${v}"`;
      at = start + a.length + 1; // past the closing quote
    } else {
      // A color that differs in label text or inside a longer presentation attribute
      // (fill="url(#g) #eee"): not something Mermaid writes today, so don't guess.
      return null;
    }
  }
  body += l.body.slice(at);
  // Join the moved declarations, then the element's own style (which wins, as it did over the attribute).
  body = body.replace(/<[^>]+>/g, (tag) => {
    if (!tag.includes(' data-moved-style="')) return tag;
    const take = (/** @type {string} */ name) =>
      [...tag.matchAll(new RegExp(` ${name}="([^"]*)"`, 'g'))].map((m) => m[1].replace(/;$/, '')).filter(Boolean);
    const styles = [...take('data-moved-style'), ...take('style')];
    const rest = tag.replace(/ (?:data-moved-style|style)="[^"]*"/g, '');
    return rest.replace(/^<[^\s/>]+/, (name) => `${name} style="${styles.join(';')}"`);
  });

  const scope = (/** @type {string} */ css, /** @type {string} */ sel, /** @type {number} */ k) => {
    const decls = [...vars.keys()].map((key) => `${vars.get(key)}:${key.split('|')[k]}`).join(';');
    // Mermaid's rules all start with #id; scope each one (also inside @media, but not @keyframes steps,
    // which never start with #) to the theme.
    const scoped = css.replace(
      new RegExp(`(^|[{},]\\s*)#${id}(?=[\\s{.,:\\[>+~]|&gt;)`, 'g'),
      (_, lead) => `${lead}${sel} #${id}`,
    );
    return (decls ? `${sel} #${id}{${decls}}` : '') + scoped;
  };
  const css = scope(l.css, `:root:not([data-theme=dark])`, 0) + scope(d.css, `[data-theme=dark]`, 1);
  return body.replace('<style></style>', () => `<style>${css}</style>`);
}

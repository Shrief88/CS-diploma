// @ts-check
// Replaces each ```mermaid fence with its pre-rendered SVG (see diagrams.mjs), inlined so the labels are
// real text (Ctrl+F, copy, screen readers), with a download link in the top-right corner. The light and
// dark renders are merged into one SVG that follows the page's theme (mergeThemes); if they ever can't
// be, both are inlined. The download links point at the separate files. CSS in global.css shows only the
// current theme's link (and copy, in the fallback). No Mermaid runs in the reader's browser.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { visit } from 'unist-util-visit';
import { diagramFile, diagramHash, diagramsDir, mergeThemes, themes } from './diagrams.mjs';

const icon =
  '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg>';

const labels = {
  en: { download: 'Download diagram (SVG)', diagram: 'Diagram' },
  ar: { download: 'نزّل الرسمة (SVG)', diagram: 'رسمة' },
};

/**
 * Mermaid sizes the SVG to the box (width 100%, up to its natural width), which shrinks a wide diagram to
 * unreadable on a phone. A minimum width keeps it legible; the box scrolls sideways instead.
 * @param {string} svg
 */
function minWidth(svg) {
  return svg.replace(/^<svg([^>]*?) style="([^"]*?)max-width:\s*([\d.]+)px/, (_, attrs, before, w) => {
    return `<svg${attrs} style="${before}max-width:${w}px;min-width:${Math.min(Math.round(Number(w)), 560)}px`;
  });
}

/**
 * @param {{ dir?: string }} [options] `dir`: where the rendered SVGs are (default public/diagrams/; tests use another).
 */
export default function remarkMermaid({ dir = diagramsDir } = {}) {
  /** @param {any} tree @param {any} file */
  return (tree, file) => {
    // Arabic pages live in an ar/ folder (CS505/Notes/ar/...).
    const ar = /[\\/]ar[\\/][^\\/]*$/.test(file?.path ?? '');
    const label = labels[ar ? 'ar' : 'en'];
    /** How often each diagram has appeared on this page so far. */
    const seen = new Map();
    visit(tree, 'code', (node, index, parent) => {
      if (node.lang !== 'mermaid' || !parent || index === undefined) return;
      const hash = diagramHash(node.value);
      const n = (seen.get(hash) ?? 0) + 1;
      seen.set(hash, n);
      const links = [];
      /** @type {Record<string, string>} */
      const svgs = {};
      for (const theme of themes) {
        const name = diagramFile(hash, theme);
        const path = join(dir, name);
        if (!existsSync(path)) {
          const where = file?.path ? `${file.path}:${node.position?.start.line}` : 'a Markdown file';
          throw new Error(
            `${where}: Mermaid diagram ${hash} isn't rendered. Run \`npm run diagrams\` in site/ and commit site/public/diagrams/.`,
          );
        }
        links.push(
          `<a class="diagram-download diagram-${theme}" href="/diagrams/${name}" download aria-label="${label.download}" title="${label.download}">${icon}</a>`,
        );
        svgs[theme] = readFileSync(path, 'utf8');
      }
      const merged = mergeThemes(svgs.light, svgs.dark, hash);
      let views = merged
        ? minWidth(merged)
        : themes.map((t) => `<div class="diagram-${t}">${minWidth(svgs[t].trim())}</div>`).join('');
      // Every id in the SVG starts with d<hash>. A second copy of the same diagram on the page gets its own,
      // or its url(#...) references (arrowheads) would point into the first copy.
      if (n > 1) views = views.replaceAll(`d${hash}`, `d${hash}-${n}`);
      parent.children[index] = {
        type: 'html',
        // tabindex: keyboard users can scroll a wide diagram on a narrow screen (like tables); role and label
        // tell screen readers what that tab stop is.
        value: `<figure class="diagram" dir="ltr">${links.join('')}<div class="diagram-scroll" tabindex="0" role="group" aria-label="${label.diagram}">${views}</div></figure>`,
      };
    });
  };
}

// @ts-check
// The site's Markdown pipeline, shared by astro.config.mjs and the plugin tests
// (src/plugins/markdown.test.ts) so the tests render notes exactly as the site does.
import remarkCallouts from './remark-callouts.mjs';
import remarkWikilinks from './remark-wikilinks.mjs';
import remarkMermaid from './remark-mermaid.mjs';
import { shikiContrast } from './shiki-contrast.mjs';
import rehypeScrollableTables from './rehype-scrollable-tables.mjs';

/** @satisfies {import('@astrojs/markdown-remark').AstroMarkdownOptions} */
export const markdownConfig = {
  // Mermaid must run before Shiki sees the code block.
  remarkPlugins: [remarkMermaid, remarkCallouts, remarkWikilinks],
  rehypePlugins: [rehypeScrollableTables],
  shikiConfig: {
    themes: { light: 'github-light', dark: 'github-dark' },
    transformers: [shikiContrast],
  },
};

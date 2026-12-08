// @ts-check
import { defineConfig } from 'astro/config';
import remarkCallouts from './src/plugins/remark-callouts.mjs';
import remarkWikilinks from './src/plugins/remark-wikilinks.mjs';
import remarkMermaid from './src/plugins/remark-mermaid.mjs';
import { shikiContrast } from './src/plugins/shiki-contrast.mjs';
import rehypeScrollableTables from './src/plugins/rehype-scrollable-tables.mjs';

export default defineConfig({
  // The CSS is small (~13 KB raw), so inlining it beats a render-blocking request.
  build: { inlineStylesheets: 'always' },
  vite: {
    build: { sourcemap: true },
  },
  markdown: {
    // Mermaid must run before Shiki sees the code block.
    remarkPlugins: [remarkMermaid, remarkCallouts, remarkWikilinks],
    rehypePlugins: [rehypeScrollableTables],
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      transformers: [shikiContrast],
    },
  },
});

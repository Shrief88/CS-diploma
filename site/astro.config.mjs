// @ts-check
import { defineConfig } from 'astro/config';
import remarkCallouts from './src/plugins/remark-callouts.mjs';
import remarkWikilinks from './src/plugins/remark-wikilinks.mjs';
import remarkMermaid from './src/plugins/remark-mermaid.mjs';

export default defineConfig({
  markdown: {
    // Mermaid must run before Shiki sees the code block.
    remarkPlugins: [remarkMermaid, remarkCallouts, remarkWikilinks],
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
    },
  },
});

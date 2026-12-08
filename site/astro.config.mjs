// @ts-check
import { defineConfig } from 'astro/config';
import { markdownConfig } from './src/plugins/markdown.mjs';

export default defineConfig({
  // The CSS is small (~13 KB raw), so inlining it beats a render-blocking request.
  build: { inlineStylesheets: 'always' },
  vite: {
    build: { sourcemap: true },
  },
  markdown: markdownConfig,
});

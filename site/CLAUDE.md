# site/

- `remark-mermaid` must stay **first** in `remarkPlugins` (`src/plugins/markdown.mjs`, used by `astro.config.mjs` and the tests) so Shiki never highlights mermaid blocks.

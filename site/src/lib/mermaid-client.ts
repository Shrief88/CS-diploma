// Renders <pre class="mermaid"> blocks, re-rendering when the theme changes.
let mermaidPromise: Promise<typeof import('mermaid').default> | null = null;

export async function renderMermaid() {
  const blocks = Array.from(document.querySelectorAll<HTMLElement>('pre.mermaid'));
  if (blocks.length === 0) return;
  mermaidPromise ??= import('mermaid').then((m) => m.default);
  const mermaid = await mermaidPromise;
  const dark = document.documentElement.dataset.theme === 'dark';
  mermaid.initialize({
    startOnLoad: false,
    theme: dark ? 'dark' : 'neutral',
    fontFamily: 'inherit',
    // Mermaid 12 defaults to the ELK layout, a 460 KB (gzipped) download that our
    // small flowcharts don't need. dagre was the default up to v11.
    layout: 'dagre',
    // The dark theme's #585858 edge-label box gives its #ccc text only 4.4:1.
    themeVariables: dark ? { edgeLabelBackground: '#2e3339' } : {},
  });
  for (const el of blocks) {
    el.dataset.source ??= el.textContent ?? '';
    el.removeAttribute('data-processed');
    el.textContent = el.dataset.source;
  }
  await mermaid.run({ nodes: blocks });
}

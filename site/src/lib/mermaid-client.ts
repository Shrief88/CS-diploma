// Renders <pre class="mermaid"> blocks, re-rendering when the theme changes.
let mermaidPromise: Promise<typeof import('mermaid').default> | null = null;

export async function renderMermaid() {
  const blocks = Array.from(document.querySelectorAll<HTMLElement>('pre.mermaid'));
  if (blocks.length === 0) return;
  mermaidPromise ??= import('mermaid').then((m) => m.default);
  const mermaid = await mermaidPromise;
  const dark = document.documentElement.dataset.theme === 'dark';
  mermaid.initialize({ startOnLoad: false, theme: dark ? 'dark' : 'neutral', fontFamily: 'inherit' });
  for (const el of blocks) {
    el.dataset.source ??= el.textContent ?? '';
    el.removeAttribute('data-processed');
    el.textContent = el.dataset.source;
  }
  await mermaid.run({ nodes: blocks });
}

// Turns ```mermaid fences into <pre class="mermaid"> so the client renders them as diagrams.
import { visit } from 'unist-util-visit';

const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export default function remarkMermaid() {
  return (tree) => {
    visit(tree, 'code', (node, index, parent) => {
      if (node.lang !== 'mermaid' || !parent) return;
      parent.children[index] = {
        type: 'html',
        value: `<pre class="mermaid">${escape(node.value)}</pre>`,
      };
    });
  };
}

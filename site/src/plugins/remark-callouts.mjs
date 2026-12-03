// Obsidian callouts:  > [!type]  Title      (static)
//                     > [!type]- Title      (folded <details>)
//                     > [!type]+ Title      (open <details>)
import { visit } from 'unist-util-visit';

const MARKER = /^\[!(\w+)\]([+-]?)[ \t]*/;

const ALIASES = {
  note: 'note',
  info: 'info',
  todo: 'info',
  summary: 'summary',
  abstract: 'summary',
  tldr: 'summary',
  tip: 'tip',
  hint: 'tip',
  important: 'tip',
  question: 'question',
  help: 'question',
  faq: 'question',
  warning: 'warning',
  caution: 'warning',
  attention: 'warning',
  danger: 'danger',
  error: 'danger',
  bug: 'danger',
  example: 'example',
  quote: 'quote',
  cite: 'quote',
  success: 'success',
  check: 'success',
  done: 'success',
  failure: 'danger',
  fail: 'danger',
  missing: 'danger',
};

/** Split the first paragraph into [title nodes, body nodes] at the first newline. */
function splitTitle(children) {
  const title = [];
  for (let i = 0; i < children.length; i++) {
    const child = children[i];
    if (child.type === 'text' && child.value.includes('\n')) {
      const at = child.value.indexOf('\n');
      const before = child.value.slice(0, at);
      const after = child.value.slice(at + 1);
      if (before) title.push({ ...child, value: before });
      const body = [];
      if (after) body.push({ ...child, value: after });
      body.push(...children.slice(i + 1));
      return [title, body];
    }
    title.push(child);
  }
  return [title, []];
}

export default function remarkCallouts() {
  return (tree) => {
    visit(tree, 'blockquote', (node) => {
      const first = node.children[0];
      if (!first || first.type !== 'paragraph') return;
      const lead = first.children[0];
      if (!lead || lead.type !== 'text') return;
      const m = lead.value.match(MARKER);
      if (!m) return;

      const rawType = m[1].toLowerCase();
      const type = ALIASES[rawType] ?? 'note';
      const fold = m[2]; // '', '+', '-'
      const rest = [{ ...lead, value: lead.value.slice(m[0].length) }, ...first.children.slice(1)];
      let [titleNodes, bodyInline] = splitTitle(rest);
      titleNodes = titleNodes.filter((n) => !(n.type === 'text' && n.value === ''));
      if (titleNodes.length === 0) {
        titleNodes = [{ type: 'text', value: rawType[0].toUpperCase() + rawType.slice(1) }];
      }

      const body = [];
      if (bodyInline.length) body.push({ type: 'paragraph', children: bodyInline });
      body.push(...node.children.slice(1));

      const foldable = fold === '-' || fold === '+';
      const titleNode = {
        type: 'paragraph',
        data: { hName: foldable ? 'summary' : 'div', hProperties: { className: ['callout-title'] } },
        // One inline wrapper so the title flows as a sentence; otherwise the
        // flex container turns each text run and <code> into its own column.
        children: [
          {
            type: 'emphasis',
            data: { hName: 'span', hProperties: { className: ['callout-title-text'] } },
            children: titleNodes,
          },
        ],
      };
      const bodyNode = {
        type: 'blockquote',
        data: { hName: 'div', hProperties: { className: ['callout-body'] } },
        children: body,
      };

      node.data = {
        hName: foldable ? 'details' : 'div',
        hProperties: {
          className: ['callout', `callout-${type}`],
          'data-callout': type,
          ...(fold === '+' ? { open: true } : {}),
        },
      };
      node.children = body.length ? [titleNode, bodyNode] : [titleNode];
    });
  };
}

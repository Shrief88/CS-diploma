// [[Lecture 2 - Object Oriented Data Types]]  ->  link to /lectures/2/
// [[Lecture 3 - Problem Solving]]  ->  link to /lectures/3/problem-solving/
// [[Target|Label]] is supported. Non-lecture targets render as plain text.
import { visit, SKIP } from 'unist-util-visit';

const WIKI = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g;

export default function remarkWikilinks() {
  return (tree) => {
    visit(tree, 'text', (node, index, parent) => {
      if (!parent || !WIKI.test(node.value)) return;
      WIKI.lastIndex = 0;
      const out = [];
      let last = 0;
      for (const m of node.value.matchAll(WIKI)) {
        if (m.index > last) out.push({ type: 'text', value: node.value.slice(last, m.index) });
        const target = m[1].trim();
        const label = (m[2] ?? target).trim();
        const lecture = target.match(/^Lecture\s*(\d+)/i);
        const url =
          lecture &&
          (/problem\s*solving/i.test(target) ? `/lectures/${lecture[1]}/problem-solving/` : `/lectures/${lecture[1]}/`);
        out.push(
          lecture
            ? {
                type: 'link',
                url,
                data: { hProperties: { className: ['wikilink'] } },
                children: [{ type: 'text', value: label }],
              }
            : { type: 'text', value: label },
        );
        last = m.index + m[0].length;
      }
      if (last < node.value.length) out.push({ type: 'text', value: node.value.slice(last) });
      parent.children.splice(index, 1, ...out);
      return [SKIP, index + out.length];
    });
  };
}

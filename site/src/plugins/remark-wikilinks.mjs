// Links resolve within the course the file belongs to (its folder: <CODE>/Notes/... or <CODE>/ProblemSolving/...).
// In CS505/Notes/...:
//   [[Lecture 2 - Object Oriented Data Types]]  ->  link to /cs505/lectures/2/
//   [[Lecture 3 - Problem Solving]]  ->  link to /cs505/lectures/3/problem-solving/
// [[Target|Label]] is supported. Non-lecture targets (or files outside a course) render as plain text.
// Arabic files (<CODE>/Notes/ar/..., <CODE>/ProblemSolving/ar/...) use the same English targets and get
// English URLs; the saved-language redirect (src/layouts/Base.astro) takes Arabic readers on from there.
import { visit, SKIP } from 'unist-util-visit';

const WIKI = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g;
const COURSE_DIR = /([^/\\]+)[/\\](?:Notes|ProblemSolving)[/\\](?:ar[/\\])?[^/\\]+$/;

export default function remarkWikilinks() {
  return (tree, file) => {
    const course = (file?.path ?? '').match(COURSE_DIR)?.[1]?.toLowerCase();
    visit(tree, 'text', (node, index, parent) => {
      if (!parent || !WIKI.test(node.value)) return;
      WIKI.lastIndex = 0;
      const out = [];
      let last = 0;
      for (const m of node.value.matchAll(WIKI)) {
        if (m.index > last) out.push({ type: 'text', value: node.value.slice(last, m.index) });
        const target = m[1].trim();
        const label = (m[2] ?? target).trim();
        const lecture = course && target.match(/^Lecture\s*(\d+)/i);
        const url =
          lecture && `/${course}/lectures/${lecture[1]}/${/problem\s*solving/i.test(target) ? 'problem-solving/' : ''}`;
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

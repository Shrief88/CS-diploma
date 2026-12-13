// Table accessibility enhancements for rendered Markdown:
// 1. Tables scroll sideways on narrow screens (`.prose table { overflow-x: auto }`), so make them
//    focusable for keyboard scrolling (Safari doesn't do this automatically).
// 2. When a table's top-left header cell is empty (e.g. `| | Col A | Col B |`), Markdown has no
//    syntax for row headers: turn that empty corner into a `<td>` and promote the first cell of
//    each body row to `<th scope="row">`.
import { visit } from 'unist-util-visit';

const elements = (node) => (node?.children ?? []).filter((c) => c.type === 'element');

function isEmptyCell(node) {
  for (const child of node.children ?? []) {
    if (child.type === 'text' && child.value.trim() !== '') return false;
    if (child.type === 'element' && !isEmptyCell(child)) return false;
  }
  return true;
}

export default function rehypeScrollableTables() {
  return (tree) => {
    visit(tree, 'element', (node) => {
      if (node.tagName !== 'table') return;
      node.properties.tabIndex = 0;

      const sections = elements(node);
      const thead = sections.find((c) => c.tagName === 'thead');
      const tbody = sections.find((c) => c.tagName === 'tbody');
      const headRow = elements(thead)[0];
      const headCells = elements(headRow);
      if (headCells.length < 2 || !isEmptyCell(headCells[0]) || headCells.slice(1).every(isEmptyCell)) return;

      headCells[0].tagName = 'td';
      for (const row of elements(tbody)) {
        const first = elements(row)[0];
        if (first?.tagName === 'td' && !isEmptyCell(first)) {
          first.tagName = 'th';
          first.properties = { ...first.properties, scope: 'row' };
        }
      }
    });
  };
}

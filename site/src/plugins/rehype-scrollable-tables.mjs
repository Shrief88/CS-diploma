// Tables scroll sideways on narrow screens (`.prose table { overflow-x: auto }`).
// Make them focusable so keyboard users can scroll them too, as Shiki does for
// code blocks. Chrome and Firefox do this for scrollers on their own; Safari doesn't.
import { visit } from 'unist-util-visit';

export default function rehypeScrollableTables() {
  return (tree) => {
    visit(tree, 'element', (node) => {
      if (node.tagName === 'table') node.properties.tabIndex = 0;
    });
  };
}

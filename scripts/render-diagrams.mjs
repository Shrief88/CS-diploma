#!/usr/bin/env node
// Renders every ```mermaid block in the course notes and problem solving pages (English and ar/) to a light
// and a dark SVG in site/public/diagrams/, with the real Mermaid in Playwright's Chromium. The site build
// inlines those files (site/src/plugins/remark-mermaid.mjs) and fails if one is missing, so run this after
// adding or editing a diagram and commit the SVGs:
//   npm run diagrams              render missing diagrams, delete ones no page uses
//   npm run diagrams -- --force   render every diagram again
//   npm run check:diagrams        render nothing; fail if a diagram is missing or a file is unused (CI)
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const site = join(here, "../site");
const { backgrounds, diagramFile, diagramHash, mermaidConfig, themes } =
  await import(pathToFileURL(join(site, "src/plugins/diagrams.mjs")).href);
const require = createRequire(join(site, "package.json"));
const load = (/** @type {string} */ name) =>
  import(pathToFileURL(require.resolve(name)).href);
const { fromMarkdown } = await load("mdast-util-from-markdown");
const { visit } = await load("unist-util-visit");
const { optimize } = await load("svgo");

// CHECK_ROOT points the script at another repo (the tests in site/tests/scripts use sample repos).
const root = process.env.CHECK_ROOT
  ? resolve(process.env.CHECK_ROOT)
  : join(here, "..");
const outDir = join(root, "site/public/diagrams");
const args = process.argv.slice(2);
const unknown = args.filter((a) => a !== "--force" && a !== "--check");
if (unknown.length || args.length > 1) {
  console.error(
    `Unknown or conflicting arguments: ${args.join(" ")}. Usage: render-diagrams.mjs [--force | --check]`,
  );
  process.exit(2);
}
const force = args.includes("--force");
const checkOnly = args.includes("--check");

// The folders the site reads Markdown from (site/src/content.config.ts).
const folders = ["Notes", "Notes/ar", "ProblemSolving", "ProblemSolving/ar"];
const courseDirs = readdirSync(root, { withFileTypes: true })
  .filter(
    (e) =>
      e.isDirectory() &&
      !e.name.startsWith(".") &&
      e.name !== "site" &&
      e.name !== "node_modules",
  )
  .map((e) => e.name);

/** hash -> { code, where } for every diagram, in the order found. */
const diagrams = new Map();
for (const course of courseDirs) {
  for (const folder of folders) {
    const dir = join(root, course, folder);
    if (!existsSync(dir)) continue;
    for (const name of readdirSync(dir)
      .filter((f) => f.endsWith(".md"))
      .sort()) {
      const file = join(dir, name);
      visit(fromMarkdown(readFileSync(file, "utf8")), "code", (node) => {
        if (node.lang !== "mermaid") return;
        const hash = diagramHash(node.value);
        if (!diagrams.has(hash))
          diagrams.set(hash, {
            code: node.value,
            where: `${relative(root, file)}:${node.position?.start.line}`,
          });
      });
    }
  }
}

const wanted = new Set(
  [...diagrams.keys()].flatMap((h) => themes.map((t) => diagramFile(h, t))),
);
const existing = existsSync(outDir)
  ? readdirSync(outDir).filter((f) => f.endsWith(".svg"))
  : [];
const unused = existing.filter((f) => !wanted.has(f));
const missing = [...diagrams].filter(([h]) =>
  themes.some((t) => !existing.includes(diagramFile(h, t))),
);

if (checkOnly) {
  for (const [, d] of missing)
    console.error(`${d.where}: diagram not rendered`);
  for (const f of unused)
    console.error(`site/public/diagrams/${f}: no page uses this diagram`);
  if (missing.length || unused.length) {
    console.error(
      "Run `npm run diagrams` in site/ and commit site/public/diagrams/.",
    );
    process.exit(1);
  }
  console.log(`${diagrams.size} diagrams rendered, none unused.`);
  process.exit(0);
}

mkdirSync(outDir, { recursive: true });
for (const f of unused) unlinkSync(join(outDir, f));
const todo = force ? [...diagrams] : missing;

if (todo.length) {
  const { chromium } = require("@playwright/test");
  const browser = await chromium.launch().catch((e) => {
    console.error(
      `Couldn't start Chromium (${e.message.split("\n")[0]}). Run \`npx playwright install chromium\` in site/.`,
    );
    process.exit(2);
  });
  // A fresh page for every render: Mermaid keeps counters between renders (sequence actors, class
  // nodes), which would make the light and dark files differ and the result depend on render order.
  const mermaidJs = require.resolve("mermaid/dist/mermaid.min.js");
  const freshPage = async () => {
    const page = await browser.newPage();
    await page.setContent("<!doctype html><html><body></body></html>");
    await page.addScriptTag({ path: mermaidJs });
    return page;
  };
  let failed = 0;
  for (const [hash, d] of todo) {
    for (const theme of themes) {
      const page = await freshPage();
      try {
        const svg = await page.evaluate(
          async ({ id, code, config }) => {
            // @ts-ignore: the global the script tag adds
            const mermaid = window.mermaid;
            mermaid.initialize(config);
            const { svg } = await mermaid.render(id, code);
            // HTML labels hold HTML (<br>); re-serialize as XML so SVGO and SVG viewers can read the file.
            const box = document.createElement("div");
            box.innerHTML = svg;
            return new XMLSerializer().serializeToString(box.firstElementChild);
          },
          // Ids are unique per diagram and theme, so several inlined SVGs on one page never clash.
          {
            id: `d${hash}-${theme}`,
            code: d.code,
            config: mermaidConfig[theme],
          },
        );
        writeFileSync(
          join(outDir, diagramFile(hash, theme)),
          finish(svg, theme),
        );
      } catch (e) {
        failed++;
        console.error(`${d.where}: ${String(e?.message ?? e).split("\n")[0]}`);
        break;
      } finally {
        await page.close();
      }
    }
  }
  await browser.close();
  if (failed) process.exit(1);
}

console.log(
  `${diagrams.size} diagrams: ${todo.length} rendered, ${diagrams.size - todo.length} unchanged, ${unused.length} unused deleted.`,
);

/**
 * Paints the box's background into the SVG, so a downloaded dark diagram stays readable, then shrinks it with
 * SVGO: Mermaid draws every shape as rough.js paths with long decimals, about 100 KB a diagram before this.
 * Ids, element names and groups stay, because the SVG's <style> selects on them (`.edgeLabel rect`, ...).
 */
function finish(svg, theme) {
  const painted = svg.replace(
    /^<svg([^>]*?) style="([^"]*)"/,
    (_, attrs, style) => {
      return `<svg${attrs} style="${style.replace(/;?\s*$/, ";")} background-color: ${backgrounds[theme]};"`;
    },
  );
  const { data } = optimize(painted, {
    multipass: true,
    floatPrecision: 2,
    plugins: [
      {
        name: "preset-default",
        params: {
          overrides: {
            cleanupIds: false,
            convertShapeToPath: false,
            convertEllipseToCircle: false,
            collapseGroups: false,
            moveElemsAttrsToGroup: false,
            moveGroupAttrsToElems: false,
            removeEmptyContainers: false,
            inlineStyles: false,
            // csso's restructuring crashes on some diagrams' CSS (erDiagram) and can reorder rules.
            minifyStyles: { restructure: false },
            removeUnknownsAndDefaults: {
              keepRoleAttr: true,
              keepAriaAttrs: true,
            },
          },
        },
      },
    ],
  });
  return data + "\n";
}

// bin/lib/dev-config.mjs: the editor's configuration in the dev page, the JSON of its <script type="application/json" id="editor-config"> element, which
// page/main.js reads (the lighting plan, Task 5, ruling P-F21; its mode is "backend" or "local-file" since plan 6, Task 7). bin/dev-serve calls it to register the committed Poly Haven catalogue, assets/polyhaven
// (the lighting design, section 10; the assets-in-repo brief, ruling AR-1): the configuration gains "furnitureCatalogs", the paths of furniture catalogues (from the page's folder) that page/main.js
// appends to the catalogues it loads. The element stays data: a path that holds "<" is refused, so it cannot close the element.
//
// Usage: node bin/lib/dev-config.mjs <page.html> <catalogue path>...   rewrites the page in place (exit 1 when it cannot be read or written, 2 on bad arguments)
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const OPEN = '<script type="application/json" id="editor-config">';
const CLOSE = '</script>';

/** The element's text in <html>: its start and end offsets (exactly one element, else an error). */
function elementOf(html) {
  const start = html.indexOf(OPEN);
  if (start < 0 || html.indexOf(OPEN, start + OPEN.length) >= 0) {
    throw new Error('the page must hold exactly one editor-config element');
  }
  const end = html.indexOf(CLOSE, start);
  return { start: start + OPEN.length, end };
}

/** Returns the configuration of the page <html> (a JSON object). */
export function editorConfigOf(html) {
  const { start, end } = elementOf(html);
  const config = JSON.parse(html.slice(start, end));
  if (config === null || typeof config !== 'object' || Array.isArray(config)) {
    throw new Error('the editor-config element must hold a JSON object');
  }
  return config;
}

/** Returns <html> whose configuration lists <catalogues> after its own furniture catalogues, each path once; <html> itself when <catalogues> is empty. */
export function withFurnitureCatalogs(html, catalogues) {
  if (catalogues.length === 0) {
    return html;
  }
  for (const catalogue of catalogues) {
    if (catalogue.includes('<')) {
      throw new Error(`the catalogue path ${catalogue} holds "<"`);
    }
  }
  const config = editorConfigOf(html);
  config.furnitureCatalogs = [...new Set([...(config.furnitureCatalogs ?? []), ...catalogues])];
  const { start, end } = elementOf(html);
  return `${html.slice(0, start)}\n${JSON.stringify(config)}\n${html.slice(end)}`;
}

function main() {
  const [page, ...catalogues] = process.argv.slice(2);
  if (page === undefined || catalogues.length === 0) {
    console.error('usage: node bin/lib/dev-config.mjs <page.html> <catalogue path>...');
    process.exit(2);
  }
  try {
    fs.writeFileSync(page, withFurnitureCatalogs(fs.readFileSync(page, 'utf8'), catalogues));
  } catch (error) {
    console.error(`dev-config: ${error.message}`);
    process.exit(1);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();

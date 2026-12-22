// bin/lib/vegetation-catalog.mjs: writes the committed Poly Haven catalogue, assets/polyhaven/ (the assets-in-repo brief, ruling AR-1; the lighting design,
// docs/superpowers/specs/2026-12-21-lighting-design.md, section 10, ruling L-Q), from the output of the converter that makes the Poly Haven models (not part of this
// repository) and the committed list sh3djs/resources/vegetation-list.json. The folder is ONE catalogue: the 24 listed pieces carry the list's category ("Trees",
// "Shrubs and hedges", "Plants"), every other piece its own, and no id is twice in it (two catalogues with the same id load only the first, which hid the trees once).
// bin/dev-serve serves the folder as assets/polyhaven (docs/INSTALL.md, "Garden models").
//
// Usage: node bin/lib/vegetation-catalog.mjs --catalogue <dir> --out <dir> [--list <file>]
//   --catalogue <dir>  the converter's output: <dir>/PolyHavenCatalog.json (a furniture catalogue whose pieces have the ids polyhaven#<id>), <dir>/models/<id>.zip,
//                      <dir>/icons/<id>.png (anything else in <dir> is ignored)
//   --out <dir>        the folder written (assets/polyhaven): PolyHavenCatalog.json, models/ and icons/ are written again; nothing else of <dir> is touched
//   --list <file>      the list of ids by category (default: sh3djs/resources/vegetation-list.json)
// PolyHavenCatalog.json holds every piece in the converter's order, numbered from 1: every key of the piece as the converter has it and its id kept; the category is
// the list's for a listed piece; the model is assets/polyhaven/models/<id>.zip!/<entry> and the icon assets/polyhaven/icons/<id>.png (paths read from the page's own folder).
// Exit 1 naming every problem of the data (an id twice in the catalogue or in the list, a listed id that is not in the catalogue, a model or icon file that is missing,
// a category other than the three, a name that is not a plain id, a model entry that is not a plain file name); nothing is written then. Exit 2 on bad arguments.
// The converter's files are data: they are read and copied, never run; only plain ids ([A-Za-z0-9_]) name files.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const DEFAULT_LIST = path.join(ROOT, 'sh3djs', 'resources', 'vegetation-list.json');
export const CATEGORIES = ['Trees', 'Shrubs and hedges', 'Plants'];
const PLAIN_ID = /^[A-Za-z0-9_]+$/;
const PREFIX = 'polyhaven#';
/** Where the page serves the folder, from the page's own folder. */
const SERVED = 'assets/polyhaven';

function usage(message) {
  console.error(`vegetation-catalog: ${message}\nusage: node bin/lib/vegetation-catalog.mjs --catalogue <dir> --out <dir> [--list <file>]`);
  process.exit(2);
}

function parseArguments(args) {
  const options = {};
  for (let i = 0; i < args.length; i += 2) {
    const name = args[i];
    if (!['--catalogue', '--out', '--list'].includes(name)) usage(`unknown argument ${name}`);
    if (i + 1 >= args.length) usage(`${name} needs a value`);
    options[name.slice(2)] = args[i + 1];
  }
  if (options.catalogue === undefined || options.out === undefined) usage('--catalogue and --out are needed');
  return { catalogue: options.catalogue, out: options.out, list: options.list ?? DEFAULT_LIST };
}

/** The pieces of a furniture catalogue's JSON, in the order of their numbers: [{key: value}] of the keys ending with #<number>. */
function piecesOf(document) {
  const pieces = new Map();
  for (const [key, value] of Object.entries(document)) {
    const match = /^(.+)#(\d+)$/.exec(key);
    if (match !== null) {
      if (!pieces.has(match[2])) pieces.set(match[2], {});
      pieces.get(match[2])[match[1]] = value;
    }
  }
  return [...pieces.entries()].sort((a, b) => Number(a[0]) - Number(b[0])).map(([, piece]) => piece);
}

/** The real path of <target>, which may not exist yet: its nearest existing ancestor made real, the rest appended. */
function realPathOf(target) {
  const absolute = path.resolve(target);
  const rest = [];
  let existing = absolute;
  while (!fs.existsSync(existing)) {
    rest.unshift(path.basename(existing));
    existing = path.dirname(existing);
  }
  return path.join(fs.realpathSync(existing), ...rest);
}

function main() {
  const { catalogue, out, list } = parseArguments(process.argv.slice(2));
  // the tool deletes <out>/models and <out>/icons before copying: never when they could be the converter's own files
  const [from, to] = [realPathOf(catalogue), realPathOf(out)];
  const overlap = (a, b) => a === b || a.startsWith(b + path.sep) || b.startsWith(a + path.sep);
  // the two folders that are emptied are compared too: <out>/models or <out>/icons may be a link into the catalogue
  const emptied = ['models', 'icons'].flatMap((name) => ['models', 'icons'].map((other) => [realPathOf(path.join(catalogue, name)), realPathOf(path.join(out, other))]));
  if (overlap(from, to) || emptied.some(([source, target]) => overlap(source, target))) {
    usage(`--out ${out} and --catalogue ${catalogue} must be two separate folders (neither inside the other)`);
  }
  const listed = JSON.parse(fs.readFileSync(list, 'utf8')).categories;
  const source = JSON.parse(fs.readFileSync(path.join(catalogue, 'PolyHavenCatalog.json'), 'utf8'));
  const problems = [];
  const categoryOf = new Map();
  for (const [category, ids] of Object.entries(listed)) {
    if (!CATEGORIES.includes(category)) problems.push(`category ${category} is not one of ${CATEGORIES.join(', ')}`);
    for (const id of ids) {
      if (!PLAIN_ID.test(id)) problems.push(`${id} is not a plain id`);
      else if (categoryOf.has(id)) problems.push(`${id} is listed twice`);
      else categoryOf.set(id, category);
    }
  }
  const chosen = [];
  const seen = new Set();
  for (const piece of piecesOf(source)) {
    const full = String(piece.id);
    const id = full.startsWith(PREFIX) ? full.slice(PREFIX.length) : full;
    if (!full.startsWith(PREFIX) || !PLAIN_ID.test(id)) {
      problems.push(`${full} is not ${PREFIX} and a plain id`);
      continue;
    }
    if (seen.has(id)) {
      problems.push(`${id} is twice in the catalogue`);
      continue;
    }
    seen.add(id);
    const model = path.join(catalogue, 'models', `${id}.zip`);
    const icon = path.join(catalogue, 'icons', `${id}.png`);
    // the entry of the model in its zip (model.obj in the converted catalogue)
    const entry = String(piece.model).split('!/').pop();
    if (!fs.existsSync(model) || !fs.existsSync(icon)) {
      problems.push(`${id}: ${!fs.existsSync(model) ? model : icon} is missing`);
    } else if (!/^[A-Za-z0-9_.-]+$/.test(entry) || entry.startsWith('.')) {
      problems.push(`${id}: its model entry ${entry} is not a plain file name`);
    } else {
      chosen.push({ id, piece, model, icon, entry });
    }
  }
  for (const id of categoryOf.keys()) {
    if (!seen.has(id)) problems.push(`${id} is not in ${path.join(catalogue, 'PolyHavenCatalog.json')}`);
  }
  if (problems.length > 0) {
    console.error(`vegetation-catalog: ${problems.join('\n')}`);
    process.exit(1);
  }
  const document = {};
  for (const [key, value] of Object.entries(source)) {
    if (!/#\d+$/.test(key)) document[key] = value;
  }
  fs.mkdirSync(out, { recursive: true });
  fs.rmSync(path.join(out, 'models'), { recursive: true, force: true });
  fs.rmSync(path.join(out, 'icons'), { recursive: true, force: true });
  fs.mkdirSync(path.join(out, 'models'));
  fs.mkdirSync(path.join(out, 'icons'));
  chosen.forEach(({ id, piece, model, icon, entry }, i) => {
    const index = i + 1;
    for (const key of Object.keys(piece)) {
      document[`${key}#${index}`] = piece[key];
    }
    document[`category#${index}`] = categoryOf.get(id) ?? piece.category;
    document[`model#${index}`] = `${SERVED}/models/${id}.zip!/${entry}`;
    document[`icon#${index}`] = `${SERVED}/icons/${id}.png`;
    fs.copyFileSync(model, path.join(out, 'models', `${id}.zip`));
    fs.copyFileSync(icon, path.join(out, 'icons', `${id}.png`));
  });
  fs.writeFileSync(path.join(out, 'PolyHavenCatalog.json'), `${JSON.stringify(document, null, 2)}\n`);
  console.log(`vegetation-catalog: ${chosen.length} pieces into ${out}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();

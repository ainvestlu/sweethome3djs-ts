// bin/lib/vegetation-catalog.mjs: builds the vegetation catalogue (the lighting design, docs/superpowers/specs/2026-12-21-lighting-design.md, section 10, ruling
// L-Q) into an asset folder, from the converted Poly Haven catalogue and the committed list sh3djs/resources/vegetation-list.json. The models stay outside the
// repository: bin/dev-serve --assets <out> serves what this writes (docs/INSTALL.md).
//
// Usage: node bin/lib/vegetation-catalog.mjs --catalogue <dir> --out <dir> [--list <file>]
//   --catalogue <dir>  the converted catalogue: <dir>/PolyHavenCatalog.json (a furniture catalogue whose pieces have the ids polyhaven#<id>), <dir>/models/<id>.zip,
//                      <dir>/icons/<id>.png
//   --out <dir>        the asset folder: <dir>/vegetation/ is written again (VegetationCatalog.json, models/, icons/); nothing else of <dir> is touched
//   --list <file>      the list of ids by category (default: sh3djs/resources/vegetation-list.json)
// VegetationCatalog.json holds the listed pieces only, in the order of the list, numbered from 1: every key of the piece as the catalogue has it, its id kept, its
// category the list's, its model assets/vegetation/models/<id>.zip!/<entry> and its icon assets/vegetation/icons/<id>.png (paths read from the page's own folder).
// Exit 1 naming every listed id that is missing (from the catalogue, or its model or icon file), an id listed twice, a category other than the three, or a name that
// is not a plain id; nothing is written then. Exit 2 on bad arguments.
// The catalogue's files are downloaded data: they are read as data and copied, never run; only plain ids ([a-z0-9_]) name files.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const DEFAULT_LIST = path.join(ROOT, 'sh3djs', 'resources', 'vegetation-list.json');
export const CATEGORIES = ['Trees', 'Shrubs and hedges', 'Plants'];
const PLAIN_ID = /^[a-z0-9_]+$/;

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

/** The pieces of a furniture catalogue's JSON: index -> {key: value} of its keys ending with #<index>. */
function piecesOf(document) {
  const pieces = new Map();
  for (const [key, value] of Object.entries(document)) {
    const match = /^(.+)#(\d+)$/.exec(key);
    if (match !== null) {
      if (!pieces.has(match[2])) pieces.set(match[2], {});
      pieces.get(match[2])[match[1]] = value;
    }
  }
  return pieces;
}

function main() {
  const { catalogue, out, list } = parseArguments(process.argv.slice(2));
  const listed = JSON.parse(fs.readFileSync(list, 'utf8')).categories;
  const source = JSON.parse(fs.readFileSync(path.join(catalogue, 'PolyHavenCatalog.json'), 'utf8'));
  const byId = new Map([...piecesOf(source).values()].map((piece) => [piece.id, piece]));
  const problems = [];
  const chosen = [];
  const seen = new Set();
  for (const [category, ids] of Object.entries(listed)) {
    if (!CATEGORIES.includes(category)) problems.push(`category ${category} is not one of ${CATEGORIES.join(', ')}`);
    for (const id of ids) {
      if (!PLAIN_ID.test(id)) {
        problems.push(`${id} is not a plain id`);
        continue;
      }
      if (seen.has(id)) problems.push(`${id} is listed twice`);
      seen.add(id);
      const piece = byId.get(`polyhaven#${id}`);
      const model = path.join(catalogue, 'models', `${id}.zip`);
      const icon = path.join(catalogue, 'icons', `${id}.png`);
      if (piece === undefined) {
        problems.push(`${id} is not in ${path.join(catalogue, 'PolyHavenCatalog.json')}`);
      } else if (!fs.existsSync(model) || !fs.existsSync(icon)) {
        problems.push(`${id}: ${!fs.existsSync(model) ? model : icon} is missing`);
      } else {
        // the entry of the model in its zip (model.obj in the converted catalogue)
        const entry = String(piece.model).split('!/').pop();
        if (!/^[A-Za-z0-9_.-]+$/.test(entry)) {
          problems.push(`${id}: its model entry ${entry} is not a plain file name`);
        } else {
          chosen.push({ id, category, piece, model, icon, entry });
        }
      }
    }
  }
  if (problems.length > 0) {
    console.error(`vegetation-catalog: ${problems.join('\n')}`);
    process.exit(1);
  }
  const document = {
    provider: source.provider,
    version: source.version,
    name: 'Poly Haven vegetation',
    description: 'Trees, shrubs and plants from Poly Haven (CC0), chosen in sh3djs/resources/vegetation-list.json',
    id: 'PolyHaven#Vegetation',
    license: source.license,
  };
  const vegetation = path.join(out, 'vegetation');
  fs.rmSync(vegetation, { recursive: true, force: true });
  fs.mkdirSync(path.join(vegetation, 'models'), { recursive: true });
  fs.mkdirSync(path.join(vegetation, 'icons'), { recursive: true });
  chosen.forEach(({ id, category, piece, model, icon, entry }, i) => {
    const index = i + 1;
    for (const key of Object.keys(piece)) {
      document[`${key}#${index}`] = piece[key];
    }
    document[`category#${index}`] = category;
    document[`model#${index}`] = `assets/vegetation/models/${id}.zip!/${entry}`;
    document[`icon#${index}`] = `assets/vegetation/icons/${id}.png`;
    fs.copyFileSync(model, path.join(vegetation, 'models', `${id}.zip`));
    fs.copyFileSync(icon, path.join(vegetation, 'icons', `${id}.png`));
  });
  fs.writeFileSync(path.join(vegetation, 'VegetationCatalog.json'), `${JSON.stringify(document, null, 2)}\n`);
  console.log(`vegetation-catalog: ${chosen.length} pieces into ${vegetation}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();

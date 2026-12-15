// What Java's ModelManager (bb90e71) answers for a set of models (page-code wave, plan 5, Task 5): the models, the values the page's ModelManager
// is asked, and the comparison with the Java program's output (tests/unit/fixtures/page/models/modelmanager-java-output.txt, whose `#` lines are the program).
//
//   MODEL_NAMES                the models of the fixture: catalogue archives (sh3djs/resources/models/<name>) and corpus folders (`corpus/<folder>`)
//   modelArchive(name)         the bytes of a model's archive
//   writeCases(dir)            writes the archives and `<dir>/cases.txt` (name TAB archive path), the program's input (`node tests/unit/support/modelmanager-cases.mjs <dir>`)
//   loadedModel(name)          `{ page, mm, node }`: the model loaded through ModelManager.loadModel on a fresh page
//   valuesOf(page, mm, node)   the page's answers, `Map` of `what` to text, as the program prints them
//   parseFixture(text)         the program's output: `Map` of model name to `Map` of `what` to text
//   sameValue(what, java, js)  whether the page's text agrees with Java's (the page holds floats where Java holds doubles: Java's text is rounded to a float first)
import fs from 'node:fs';
import path from 'node:path';
import { archiveOf, catalogueModels, corpusFolders } from './model-corpus.mjs';
import { loadCore } from './core.mjs';

export const MODEL_NAMES = [
  'aquarium.zip', 'armchair.zip', 'bath.zip', 'chest.zip', 'clothesWasher.zip', 'cooker.zip', 'door.zip', 'doubleOutwardOpeningWindow.zip',
  'doubleWindow126x163.zip', 'fridge.zip', 'glassDoorCabinet.zip', 'hotWaterRadiator.zip', 'kitchenCabinet.zip', 'laptop.zip', 'mannequin.zip',
  'oven.zip', 'plant.zip', 'sink.zip', 'sliderWindow126x200.zip', 'sofa.zip', 'spotlight.zip', 'toiletUnit.zip', 'wardrobe.zip', 'washbasin.zip',
  'window85x123.zip', 'corpus/3ds-box', 'corpus/dae-triangle', 'corpus/obj-groups', 'corpus/obj-missing-texture'];

const MODEL_URL = 'http://models.test/model.zip';
const ROTATIONS = {
  none: null,
  id: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
  x30: rotationX(0.5235987755982988),
  x90: rotationX(Math.PI / 2),
  z45: rotationZ(Math.PI / 4),
  xz: rotationX(0.3),
};
/** x, y, elevation, angle, pitch, roll, mirrored, width, depth, height of the pieces whose transformation is asked. */
export const PIECES = [
  [30, 40, 10, 0.5, 0, 0, 0, 100, 50, 80],
  [-12.5, 7.25, 5.5, -1.2, 0, 0, 1, 60.5, 33.3, 21.7],
  [5, 6, 0, 0.7, 0.4, 0.2, 0, 90, 45, 70],
  [-3, 9, 12.5, 2.2, 0, 1.0, 1, 40, 80, 120],
];

// A rotation matrix as the Java program builds it: its elements are floats
function rotationX(angle) {
  const c = Math.fround(Math.cos(angle));
  const s = Math.fround(Math.sin(angle));
  return [[1, 0, 0], [0, c, -s], [0, s, c]];
}

function rotationZ(angle) {
  const c = Math.fround(Math.cos(angle));
  const s = Math.fround(Math.sin(angle));
  return [[c, -s, 0], [s, c, 0], [0, 0, 1]];
}

export function modelArchive(name) {
  if (name.startsWith('corpus/')) {
    const folder = corpusFolders().find((entry) => entry.name === name.slice(7));
    return archiveOf(folder.files);
  }
  return catalogueModels().find((entry) => entry.name === name).bytes;
}

export function writeCases(dir) {
  fs.mkdirSync(path.join(dir, 'archives'), { recursive: true });
  const lines = MODEL_NAMES.map((name) => {
    const file = path.join(dir, 'archives', `${name.replace('/', '-').replace(/\.zip$/, '')}.zip`);
    fs.writeFileSync(file, modelArchive(name));
    return `${name}\t${file}`;
  });
  fs.writeFileSync(path.join(dir, 'cases.txt'), `${lines.join('\n')}\n`);
}

/** The page of a model's loading: the loaders, the manager and the stubs they read. */
export function modelPage(application = []) {
  return loadCore({ application, stubs: ['asyncXMLHttpRequest', 'document', 'canvas', 'getComputedStyle', 'blob', 'setTimeout'] });
}

/** Runs what the page scheduled until nothing is left. */
export function settle(page) {
  page.xhr.flush();
  while (page.timers.length > 0) {
    const [callback] = page.timers.shift();
    callback();
    page.xhr.flush();
  }
}

export function loadedModel(name) {
  const page = modelPage();
  page.xhr.files.set(MODEL_URL, modelArchive(name));
  const mm = page.ModelManager.getInstance();
  let node = null;
  let error = null;
  mm.loadModel(new page.URLContent(MODEL_URL), false, { modelUpdated: (model) => { node = model; }, modelError: (e) => { error = e; } });
  settle(page);
  if (node === null) {
    throw new Error(`modelmanager-cases: ${name} did not load: ${error}`);
  }
  return { page, mm, node };
}

// The bounds of the flattened outline of an area, its signed area and its point count, as the Java program's `outline`
export function outline(area) {
  let minx = Infinity; let miny = Infinity; let maxx = -Infinity; let maxy = -Infinity;
  let sum = 0; let sx = 0; let sy = 0; let px = 0; let py = 0; let count = 0;
  for (const it = area.getPathIterator(null); !it.isDone(); it.next()) {
    const c = new Float32Array(6);
    const type = it.currentSegment(c);
    if (type === 0 || type === 1) {
      if (type === 0) {
        sx = c[0];
        sy = c[1];
      } else {
        sum += px * c[1] - c[0] * py;
      }
      px = c[0];
      py = c[1];
      count++;
      minx = Math.min(minx, c[0]);
      miny = Math.min(miny, c[1]);
      maxx = Math.max(maxx, c[0]);
      maxy = Math.max(maxy, c[1]);
    } else if (type === 4) {
      sum += px * sy - sx * py;
    }
  }
  return [minx, miny, maxx, maxy, sum / 2, count].join(',');
}

// The kinds and names of the nodes, depth first, as the Java program's `tree`
function tree(page, node, depth, out) {
  const kind = node instanceof page.TransformGroup3D ? 'T' : node instanceof page.Group3D ? 'C' : node instanceof page.Link3D ? 'L' : 'S';
  out.push(`${depth}${kind} ${node.getName() === null ? '-' : node.getName()};`);
  if (node instanceof page.Group3D) {
    node.getChildren().forEach((child) => tree(page, child, depth + 1, out));
  } else if (node instanceof page.Link3D) {
    tree(page, node.getSharedGroup(), depth + 1, out);
  }
  return out.join('');
}

export function valuesOf(page, mm, node) {
  const values = new Map();
  values.set('tree', tree(page, node, 0, []));
  values.set('vcount', String(mm.getVertexCount(node)));
  values.set('min', String(mm.getMinimumSize()));
  const bounds = mm.getBounds(node);
  const lower = new Float32Array(3);
  const upper = new Float32Array(3);
  bounds.getLower(lower);
  bounds.getUpper(upper);
  values.set('bounds', `${Array.from(lower)}|${Array.from(upper)}`);
  values.set('size', String(Array.from(mm.getSize(node))));
  values.set('center', String(Array.from(mm.getCenter(node))));
  values.set('deformed', String(mm.containsDeformableNode(node)));
  for (const [key, rotation] of Object.entries(ROTATIONS)) {
    for (const centered of [true, false]) {
      values.set(`norm ${key} ${centered}`, String(Array.from(mm.getNormalizedTransform(node, rotation, 1.7, centered))));
    }
  }
  values.set('rotation', String(Array.from(mm.getRotationTransformation(ROTATIONS.xz))));
  values.set('floor', outline(mm.getAreaOnFloor(node)));
  values.set('front', outline(mm.getFrontArea(null, node)));
  values.set('materials', mm.getMaterials(node, false, 'me').map((m) => [m.getName(), m.getColor(), m.getShininess(), m.getTexture() === null ? '' : m.getTexture().getName()].join('/')).join(';'));
  PIECES.forEach((v, index) => {
    const piece = new page.HomePieceOfFurniture(new page.CatalogPieceOfFurniture(null, 'p', null, null, new page.URLContent('http://x.test/model'), v[7], v[8], v[9], 0, true, false,
      [[1, 0, 0], [0, 1, 0], [0, 0, 1]], null, true, null, null));
    piece.setX(v[0]);
    piece.setY(v[1]);
    piece.setElevation(v[2]);
    piece.setAngle(v[3]);
    piece.setPitch(v[4]);
    piece.setRoll(v[5]);
    piece.setModelMirrored(v[6] !== 0);
    values.set(`norm piece ${index}`, String(Array.from(mm.getPieceOfFurnitureNormalizedModelTransformation(piece, node))));
  });
  values.set('size t', String(Array.from(mm.getSize(node, Float32Array.from([0.75, 0.5, 0, 0, -0.5, 0.75, 0, 0, 0, 0, 1, 0, 3, 4, 5, 1])))));
  return values;
}

export function parseFixture(text) {
  const models = new Map();
  let values = null;
  for (const line of text.split('\n')) {
    if (line.startsWith('case ')) {
      values = new Map();
      models.set(line.slice(5), values);
    } else if (line.startsWith('= ')) {
      const [what, value] = line.slice(2).split('\t');
      values.set(what, value);
    }
  }
  return models;
}

const numbers = (text, split) => text.split(split).map(Number);
const rounded = (text, split) => numbers(text, split).map(Math.fround);
// Java prints a 4 x 4 matrix row by row and the page holds it column by column
const columnMajor = (list) => [0, 1, 2, 3].flatMap((column) => [0, 1, 2, 3].map((row) => list[row * 4 + column]));

/** Whether the page's text `js` is what Java printed for `what`, the page's floats against Java's doubles rounded to a float. */
export function sameValue(what, java, js) {
  const kind = what.split(' ')[0];
  switch (kind) {
    case 'norm':
    case 'rotation':
      return columnMajor(rounded(java, ',')).every((x, i) => x === numbers(js, ',')[i]);
    case 'bounds':
      return rounded(java.replace('|', ','), ',').every((x, i) => x === numbers(js.replace('|', ','), ',')[i]);
    case 'size':
    case 'center':
      return rounded(java, ',').every((x, i) => x === numbers(js, ',')[i]);
    case 'floor':
    case 'front': {
      // outlines: Java's Area and the page's agree to what a float holds
      const a = numbers(java, ',');
      const b = numbers(js, ',');
      return a.every((x, i) => x === b[i] || Math.abs(x - b[i]) <= 1e-5 * (1 + Math.abs(x)));
    }
    case 'materials':
      return java.replace(/\.0(?=[/;]|$)/g, '') === js;
    default:
      return java === js;
  }
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  if (process.argv[2] === undefined) {
    console.error('usage: node tests/unit/support/modelmanager-cases.mjs <scratch dir>   (writes the archives and cases.txt)');
    process.exit(1);
  }
  writeCases(process.argv[2]);
}

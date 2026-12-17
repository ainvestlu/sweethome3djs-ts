// The OBJ models the OBJLoader tests load besides the corpus of tests/unit/fixtures/page/models/ (page-code wave, plan 5, Task 3): each is a few lines of OBJ and MTL
// that the Java OBJLoader of bb90e71 (Java3D 1.6.2) and the page's loader both read, so that tests/unit/page/OBJLoader.test.mjs can compare the scenes. The Java side
// reads them as archives: `node tests/unit/support/obj-cases.mjs <dir>` writes `<dir>/<name>.zip` for the corpus' OBJ models and for these, and a case list (name TAB archive path)
// to `<dir>/cases.txt`, the input of the Java program in tests/unit/fixtures/page/models/obj-java-output.txt.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { zipOf } from './zip-builder.mjs';
import { archiveOf, catalogueModels, corpusFolders, modelPage } from './model-corpus.mjs';
import { canonicalCase, dumpScene, parseAppearance, parseDump } from './scene-dump.mjs';

const MODEL_URL = 'http://models.test/model.zip';

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
const SQUARE = 'v 0 0 0\nv 10 0 0\nv 10 10 0\nv 0 10 0\n';

/** The extra cases: name to the files of the archive (strings are UTF-8 text). */
export const OBJ_CASES = {
  // quads, a pentagon, a triangle and two lines, with and without texture coordinates and normals; smoothing on and off
  'obj-shapes': {
    'm.obj': `mtllib m.mtl\n${SQUARE}v 5 15 0\nv 0 0 5\nv 10 0 5\nvt 0 0\nvt 1 0\nvt 1 1\nvt 0 1\nvt 0.5 2\nvn 0 0 1\n`
      + 'usemtl a\nf 1 2 3 4\nf 1/1 2/2 3/3 4/4\nf 1/1/1 2/2/1 3/3/1 4/4/1 5/5/1\ng smooth\ns 1\nusemtl b\nf 1 2 6\nf 2 7 6\nf 1 4 7\ns off\nl 1 2 3\nl 1/1 3/3\n',
    'm.mtl': 'newmtl a\nKd 0.5 0.25 0.125\nnewmtl b\nKd 0 1 0\nd 0.5\n',
  },
  // relative indices of the three kinds, valid ones (the corpus' obj-negative-indices makes the base's triangulator throw)
  'obj-relative': {
    'm.obj': `${SQUARE}vt 0 0\nvt 1 0\nvt 1 1\nvt 0 1\nvn 0 0 1\nf -4/-4/-1 -3/-3/-1 -2/-2/-1 -1/-1/-1\nf -4 -3 -2\nf 4/4 3/3 2/2\n`,
  },
  // the illumination model: 0 and 1 have no specular light, 2 and above have it; Ks and Ns come before and after illum
  'obj-illum': {
    'm.obj': `mtllib m.mtl\n${SQUARE}usemtl i0\nf 1 2 3\nusemtl i1\nf 1 3 4\nusemtl i2\nf 1 2 4\nusemtl i3\nf 2 3 4\nusemtl late\nf 1 2 3\n`,
    'm.mtl': 'newmtl i0\nillum 0\nKs 0.5 0.5 0.5\nNs 50\nnewmtl i1\nKs 0.5 0.5 0.5\nNs 50\nillum 1\nnewmtl i2\nillum 2\nKs 0.5 0.5 0.5\nNs 50\n'
      + 'newmtl i3\nillum 3\nKs 0.25 0.25 0.25\nNs 500\nnewmtl late\nKs 0.5 0.5 0.5\nNs 50\n',
  },
  // groups named as JavaScript object keys and by numbers, in the order of their first line
  'obj-group-names': {
    'm.obj': `${SQUARE}g constructor\nf 1 2 3\ng 10\nf 1 3 4\ng 2\nf 1 2 4\ng toString\nf 2 3 4\ng 10\nf 1 2 3\n`,
  },
  // one library and its textured material in a subfolder of the archive, the texture beside it
  'obj-subfolder': {
    'parts/model/m.obj': `mtllib m.mtl\n${SQUARE}vt 0 0\nvt 1 0\nvt 1 1\nvt 0 1\nusemtl t\nf 1/1 2/2 3/3 4/4\n`,
    'parts/model/m.mtl': 'newmtl t\nKd 1 1 1\nmap_Kd tex.png\n',
    'parts/model/tex.png': PNG,
  },
  // two libraries, one of them with a space in its name, in a folder, with textures in the folder, the folder's other files and a missing one
  'obj-folder': {
    'model/m.obj': `mtllib a.mtl b b.mtl\n${SQUARE}vt 0 0\nvt 1 0\nvt 1 1\nvt 0 1\nusemtl one\nf 1/1 2/2 3/3\nusemtl two\nf 1/1 3/3 4/4\nusemtl three\nf 1/1 2/2 4/4\n`,
    'model/a.mtl': 'newmtl one\nKd 1 0 0\nmap_Kd tex.png\n',
    'model/b b.mtl': 'newmtl two\nKd 0 1 0\nmap_Kd my tex.png\nnewmtl three\nKd 0 0 1\nmap_Kd missing.png\n',
    'model/tex.png': PNG,
    'model/my tex.png': PNG,
  },
  // an index of a face or a line that is zero or past what the file has: Java3D's arrays throw ArrayIndexOutOfBoundsException (obj-java-output.txt), the page drops the face of a bad vertex index, and these files have no other, so it builds no shape; it keeps the face of a bad texture coordinate or normal index without that attribute (P5-T5b-7)
  'obj-index-vertex': { 'm.obj': `${SQUARE}f 1 2 9\n` },
  'obj-index-zero': { 'm.obj': `${SQUARE}f 0 1 2\n` },
  'obj-index-texture': { 'm.obj': `${SQUARE}vt 0 0\nf 1/5 2/1 3/1\n` },
  'obj-index-normal': { 'm.obj': `${SQUARE}vn 0 0 1\nf 1//3 2//3 3//3\n` },
  'obj-index-line': { 'm.obj': `${SQUARE}l 1 7\n` },
  // Windows and old Mac line ends, "d -halo" and a comment
  'obj-lines': {
    'm.obj': `# a comment\r\nmtllib m.mtl\r\nv 0 0 0\rv 10 0 0\r\nv 10 10 0\nv 0 10 0\nusemtl a\r\nf 1 2 3 4\r\n`,
    'm.mtl': 'newmtl a\r\nd -halo 0.25\r\nKd 0.1 0.2 0.3\r\n',
  },
};

/** The archive of a case: the files are text unless they are bytes. */
export const archiveOfCase = (files) => archiveOf(Object.fromEntries(Object.entries(files).map(([name, data]) => [name, Buffer.from(data)])));

/** Every case: `{ name, bytes }`. */
export const objCases = () => Object.entries(OBJ_CASES).map(([name, files]) => ({ name, bytes: archiveOfCase(files) }));

/**
 * Loads the archive `bytes` with the page's loader `loaderName` itself (`OBJLoader`, `Max3DSLoader` or `DAELoader`; not through ModelManager, which tries the other loaders after an
 * empty scene), asynchronously as the editor does, on a page of model-corpus.mjs. Returns `{ scene }` (the dump), `{ error }` (what modelError got) or `{ hung: true }`; `thrown` holds
 * what escaped a timer.
 */
export function loadWith(page, loaderName, bytes, synchronous = false) {
  page.xhr.files.set(MODEL_URL, bytes);
  const outcome = { thrown: [], calls: [] };
  const run = (action) => {
    try {
      action();
    } catch (e) {
      outcome.thrown.push(`${e.constructor.name}: ${e.message}`);
    }
  };
  run(() => new page[loaderName]().load(MODEL_URL, synchronous, {
    modelLoaded: (model) => { outcome.calls.push('modelLoaded'); outcome.model = model; outcome.scene = dumpScene(page, model); },
    modelError: (error) => { outcome.calls.push('modelError'); outcome.error = typeof error === 'string' ? error : `${error.constructor.name}: ${error.message}`; },
    progression() {},
  }));
  run(() => page.xhr.flush());
  while (page.timers.length > 0) {
    const [callback] = page.timers.shift();
    run(callback);
    run(() => page.xhr.flush());
  }
  return outcome;
}

/** The same for the OBJ loader. */
export const loadObj = (page, bytes, synchronous = false) => loadWith(page, 'OBJLoader', bytes, synchronous);

/** The shapes of a dump (the page's or Java's) with the texture's size and the specular colour's text dropped, as `canonicalCase` reads them. */
const shapesOf = (lines) => canonicalCase(lines.map((line) => line.replace(/texture=\d+x\d+/, 'texture=image'))).shapes;

/**
 * What Java and the page must agree on, whatever the normals (the page's GeometryInfo3D differs from Java3D's NormalGenerator there: carry item 99): for each shape, in the
 * order of the scene, the sorted list of its triangles' and segments' positions, each with the shape's ambient, diffuse and specular colours, shininess, transparency (`-` is 0)
 * and whether it has a texture. A colour the page leaves unset counts as Java3D's default material's; a triangle of two equal points does not count (Java3D's triangulator
 * drops what the page's keeps). `sameShapes` of scene-dump.mjs compares the same shapes with their normals; this is it without them.
 */
export function shapeKeys(lines) {
  return shapesOf(lines).map((shape) => {
    const a = parseAppearance(shape.appearance);
    const number = (text) => (text === undefined || text === '-' ? 0 : Number(text));
    const attribute = (text, fallback) => (text === '-' ? fallback : text);
    const appearance = [attribute(a.ambient, '0.2 0.2 0.2'), attribute(a.diffuse, '1.0 1.0 1.0'), attribute(a.specular, '1.0 1.0 1.0'), attribute(a.shininess, '64.0'),
      number(a.transparency), a.texture === 'none' ? 'none' : 'texture'].join('|');
    const keys = [];
    for (const text of [...shape.triangles, ...shape.segments]) {
      const positions = text.split(' ;; ').map((corner) => corner.split(' | ')[0]);
      if (positions.length === 3 && new Set(positions).size < 3) {
        continue;
      }
      keys.push(`${appearance}#${positions.join(';')}`);
    }
    return keys.sort();
  });
}

/** `<digest> <shapes> <triangles>` of shapeKeys: a model of the catalogue in one line. */
export const positionDigest = (lines) => {
  const shapes = shapeKeys(lines);
  const count = shapes.reduce((sum, keys) => sum + keys.length, 0);
  return `${createHash('sha256').update(shapes.map((keys) => keys.join('\n')).join('\n--\n')).digest('hex').slice(0, 16)} ${shapes.length} ${count}`;
};

/** The shapes' appearance lines of a dump, as canonicalCase gives them (what the tests compare one by one). */
export const appearancesOf = (lines) => shapesOf(lines).map((shape) => shape.appearance);

/** The catalogue's lines, `<name> TAB <digest> <count>`, from the page (`js`) or from a Java dump of the catalogue's archives (`java <file>`). */
function digestLines(source, file) {
  const cases = source === 'java' ? parseDump(fs.readFileSync(file, 'utf8')) : null;
  return catalogueModels().map(({ name, bytes }) => `${name}\t${positionDigest(cases === null ? loadObj(modelPage(), bytes).scene.split('\n') : cases.get(name))}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url) && (process.argv[2] === 'java' || process.argv[2] === 'js')) {
  process.stdout.write(`${digestLines(process.argv[2], process.argv[3]).join('\n')}\n`);
} else if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = path.resolve(process.argv[2]);
  fs.mkdirSync(dir, { recursive: true });
  const lines = [];
  const all = [...corpusFolders().map(({ name, files }) => ({ name, bytes: archiveOf(files) })), ...objCases()];
  for (const { name, bytes } of all) {
    fs.writeFileSync(path.join(dir, `${name}.zip`), bytes);
    lines.push(`${name}\t${path.join(dir, `${name}.zip`)}`);
  }
  fs.writeFileSync(path.join(dir, 'cases.txt'), `${lines.join('\n')}\n`);
}

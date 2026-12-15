// The 3DS models that the Max3DSLoader tests load besides the corpus of tests/unit/fixtures/page/models/ (page-code wave, plan 5, Task 4): each is a file written by hand from the
// chunk layout (tests/unit/support/make-3ds.mjs), read by the Java Max3DSLoader of bb90e71 (Java3D 1.6.2) and by the page's loader, so that tests/unit/page/Max3DSLoader.test.mjs can compare
// the scenes. The Java side reads them as archives: `node tests/unit/support/max3ds-cases.mjs <dir>` writes `<dir>/<name>.zip` for the corpus' 3DS models and for these, and a case list
// (name TAB archive path TAB 3ds) to `<dir>/cases-3ds.txt`, the input of the Java program of tests/unit/fixtures/page/models/3ds-dae-java-output.txt.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { archiveOf, corpusFolders } from './model-corpus.mjs';
import { box3ds, chunk, f32, text, u16, u32 } from './make-3ds.mjs';

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');

const i16 = (value) => { const b = Buffer.alloc(2); b.writeInt16LE(value); return b; };
const i32 = (value) => { const b = Buffer.alloc(4); b.writeInt32LE(value); return b; };

/** The chunk ids of the format that the loader reads. */
export const ID = {
  MAGIC: 0x4D4D, VERSION: 0x0002, EDITOR: 0x3D3D, MESH_VERSION: 0x3D3E, MASTER_SCALE: 0x0100, MATERIAL: 0xAFFF, NAME: 0xA000, AMBIENT: 0xA010, DIFFUSE: 0xA020, SPECULAR: 0xA030,
  SHININESS: 0xA040, TRANSPARENCY: 0xA050, TWO_SIDED: 0xA081, TEXMAP: 0xA200, MAPNAME: 0xA300, COLOR_FLOAT: 0x0010, COLOR_24: 0x0011, LINEAR_24: 0x0012, LINEAR_FLOAT: 0x0013,
  PERCENT_INT: 0x0030, PERCENT_FLOAT: 0x0031, OBJECT: 0x4000, MESH: 0x4100, POINTS: 0x4110, FACES: 0x4120, MATERIAL_GROUP: 0x4130, SMOOTHING: 0x4150, TEXCOORDS: 0x4140, MATRIX: 0x4160,
  COLOR: 0x4165, KEYFRAMER: 0xB000, NODE_TAG: 0xB002, NODE_ID: 0xB030, HIERARCHY: 0xB010, PIVOT: 0xB013, POSITION: 0xB020, ROTATION: 0xB021, SCALE: 0xB022,
};

/** A colour sub-chunk: `kind` is a chunk id of the colour kinds, `values` its three bytes or floats. */
export const colour = (id, kind, values) => chunk(id, chunk(kind, kind === ID.COLOR_24 || kind === ID.LINEAR_24 ? Buffer.from(values) : f32(...values)));
/** A percentage sub-chunk: an integer (0 to 100) or a float. */
export const percentage = (id, value, asFloat = false) => chunk(id, asFloat ? chunk(ID.PERCENT_FLOAT, f32(value)) : chunk(ID.PERCENT_INT, i16(value)));

/** A material: `parts` are the sub-chunks after its name. */
export const material = (name, ...parts) => chunk(ID.MATERIAL, chunk(ID.NAME, text(name)), ...parts);
export const textureMap = (name) => chunk(ID.TEXMAP, chunk(ID.MAPNAME, text(name)));

/**
 * A named object holding a mesh. `vertices` and `uvs` are lists of floats triples and pairs, `faces` lists of three indices, `groups` lists `[material name, face indices]`, `smoothing`
 * one unsigned integer per face, `matrix` twelve floats; a field left out leaves its chunk out.
 */
export function mesh(name, { vertices, faces, groups = [], smoothing, uvs, matrix, color, extra = [] }) {
  const faceChunk = faces === undefined ? [] : [chunk(ID.FACES, u16(faces.length), ...faces.map(([a, b, c]) => Buffer.concat([u16(a), u16(b), u16(c), u16(0)])),
    ...groups.map(([materialName, indices]) => chunk(ID.MATERIAL_GROUP, text(materialName), u16(indices.length), ...indices.map(u16))),
    ...(smoothing === undefined ? [] : [chunk(ID.SMOOTHING, ...smoothing.map(u32))]), chunk(0x4190, Buffer.from([1, 2, 3, 4])))];
  return chunk(ID.OBJECT, text(name), chunk(ID.MESH,
    ...(vertices === undefined ? [] : [chunk(ID.POINTS, u16(vertices.length), f32(...vertices.flat()))]),
    ...faceChunk,
    ...(uvs === undefined ? [] : [chunk(ID.TEXCOORDS, u16(uvs.length), f32(...uvs.flat()))]),
    ...(matrix === undefined ? [] : [chunk(ID.MATRIX, f32(...matrix))]),
    ...(color === undefined ? [] : [chunk(ID.COLOR, Buffer.from([color]))]),
    ...extra));
}

/** The editor data chunk of a file. */
export const editor = (...parts) => chunk(ID.EDITOR, chunk(ID.MESH_VERSION, u32(3)), ...parts);
/** A file: the magic chunk, its version, the editor data and the other parts. */
export const file = (...parts) => chunk(ID.MAGIC, chunk(ID.VERSION, u32(3)), ...parts);

const track = (id, ...values) => chunk(id, u16(0), u32(0), u32(0), i32(1), i32(0), u16(0), f32(...values), Buffer.from([9, 9, 9, 9]));
/** A key framer object node. `rotation` is `[angle, x, y, z]`. */
export const node = ({ id, name, parent, pivot, position, rotation, scale, flagsTrack, extra = [] }) => chunk(ID.NODE_TAG, chunk(ID.NODE_ID, i16(id)),
  ...(name === undefined ? [] : [chunk(ID.HIERARCHY, text(name), u16(0), u16(0), i16(parent))]),
  ...(pivot === undefined ? [] : [chunk(ID.PIVOT, f32(...pivot))]),
  ...(position === undefined ? [] : [flagsTrack ? flagged(ID.POSITION, flagsTrack, position) : track(ID.POSITION, ...position)]),
  ...(rotation === undefined ? [] : [track(ID.ROTATION, ...rotation)]),
  ...(scale === undefined ? [] : [track(ID.SCALE, ...scale)]), ...extra);
/** A track whose key has the flags `flags`: one float for each of the five bits that are set (tension, continuity, bias, ease to, ease from). */
const flagged = (id, flags, values) => chunk(id, u16(0), u32(0), u32(0), i32(1), i32(0), u16(flags), f32(...[1, 2, 4, 8, 16].filter((bit) => flags & bit).map(() => 0.5)), f32(...values));
export const keyframer = (...nodes) => chunk(ID.KEYFRAMER, ...nodes);

const TRIANGLES = [[0, 0, 0], [10, 0, 0], [0, 10, 0], [10, 10, 5], [0, 0, 10], [-10, 5, 3]];
const FOUR = { vertices: TRIANGLES, faces: [[0, 1, 2], [1, 3, 2], [0, 2, 4], [2, 3, 5]] };
const BOX = { vertices: [[0, 0, 0], [10, 0, 0], [10, 10, 0], [0, 10, 0], [0, 0, 10], [10, 0, 10], [10, 10, 10], [0, 10, 10]],
  faces: [[0, 2, 1], [0, 3, 2], [4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4], [1, 2, 6], [1, 6, 5], [2, 3, 7], [2, 7, 6], [3, 0, 4], [3, 4, 7]] };
const UVS = BOX.vertices.map(([x, y]) => [x / 10, y / 10]);
const PAINT = material('paint', chunk(ID.DIFFUSE, chunk(ID.COLOR_24, Buffer.from([200, 120, 40]))));

/** The extra cases: name to the files of the archive (`model.3ds` and its textures). */
export const MAX3DS_CASES = {
  // the master scale of the editor data, in the file (the base ignored it) and as the top chunk
  'master-scale': { 'model.3ds': file(editor(chunk(ID.MASTER_SCALE, f32(2.5)), PAINT, mesh('box', { ...BOX, groups: [['paint', [0, 1, 2, 3]]] }))) },
  'master-scale-top': { 'model.3ds': editor(chunk(ID.MASTER_SCALE, f32(0.25)), PAINT, mesh('box', { ...BOX, groups: [['paint', [0, 1, 2, 3]]] })) },
  // every colour and percentage form, a two-sided material, a transparent one, a textured one (the image beside the model, then in another case)
  'materials': {
    'model.3ds': file(editor(
      material('m1', colour(ID.AMBIENT, ID.COLOR_24, [10, 20, 30]), colour(ID.DIFFUSE, ID.LINEAR_FLOAT, [0.5, 0.25, 0.125]), colour(ID.SPECULAR, ID.COLOR_FLOAT, [0.9, 0.8, 0.7]),
        percentage(ID.SHININESS, 50)),
      material('m2', colour(ID.DIFFUSE, ID.COLOR_24, [1, 2, 3]), percentage(ID.SHININESS, 0.25, true), percentage(ID.TRANSPARENCY, 30), chunk(ID.TWO_SIDED), chunk(0xA084, Buffer.from([1, 0]))),
      material('m3', colour(ID.SPECULAR, ID.LINEAR_24, [100, 150, 200]), percentage(ID.TRANSPARENCY, 1.5, true), textureMap('tex.png')),
      material('m4', textureMap('TEX2.PNG'), colour(ID.DIFFUSE, ID.COLOR_24, [255, 255, 255])),
      material('m5', textureMap('missing.png'), percentage(ID.TRANSPARENCY, 0, true)),
      material('m6', percentage(ID.TRANSPARENCY, -50)),
      mesh('box', { ...BOX, uvs: UVS, groups: [['m1', [0, 1, 2, 3]], ['m2', [4, 5]], ['m3', [6]], ['m4', [7]], ['m5', [8]], ['m6', [9]]] }))),
    'tex.png': PNG,
    'tex2.png': PNG,
  },
  // faces of a material the file does not define (Java gives them the default material)
  'materials-unknown': { 'model.3ds': file(editor(PAINT, mesh('quad', { ...FOUR, groups: [['paint', [0]], ['unknown', [1, 2]]] }))) },
  // a texture map chunk without a name
  'materials-texmap-no-name': { 'model.3ds': file(editor(material('m', chunk(ID.TEXMAP)), mesh('quad', { ...FOUR, groups: [['m', [0, 1, 2, 3]]] }))) },
  // faces whose materials alternate, so that a shape holds the faces of one material only
  'materials-interleaved': {
    'model.3ds': file(editor(PAINT, material('other', colour(ID.DIFFUSE, ID.COLOR_24, [0, 255, 0])),
      mesh('quad', { ...FOUR, groups: [['paint', [0, 2]], ['other', [1, 3]]] }))),
  },
  // a material with no name, a name that is a property of Object, and two materials of one name (a mesh between them refers to the first)
  'materials-names': {
    'model.3ds': file(editor(chunk(ID.MATERIAL, colour(ID.DIFFUSE, ID.COLOR_24, [9, 9, 9])), material('constructor', colour(ID.DIFFUSE, ID.COLOR_24, [255, 0, 0])),
      mesh('first', { ...FOUR, groups: [['constructor', [0, 1]], ['__proto__', [2]], ['toString', [3]]] }),
      material('constructor', colour(ID.DIFFUSE, ID.COLOR_24, [0, 0, 255])),
      mesh('second', { ...FOUR, groups: [['constructor', [0, 1, 2, 3]]] }))),
  },
  // two materials of one name with a mesh between them: the faces of the mesh get the last definition's appearance (the base's, kept by the owner's decision; Java gives them the default appearance)
  'materials-redefined': {
    'model.3ds': file(editor(material('A', colour(ID.DIFFUSE, ID.COLOR_24, [255, 0, 0])), mesh('quad', { ...FOUR, groups: [['A', [0, 1]]] }), material('A', colour(ID.DIFFUSE, ID.COLOR_24, [0, 0, 255])))),
  },
  // smoothing groups: none, equal ones, overlapping ones, 0
  'smoothing': { 'model.3ds': file(editor(PAINT, mesh('quad', { ...FOUR, groups: [['paint', [0, 1, 2, 3]]], smoothing: [1, 1, 3, 4] }))) },
  'smoothing-none': { 'model.3ds': file(editor(mesh('quad', FOUR))) },
  'smoothing-mixed': { 'model.3ds': file(editor(mesh('quad', { ...BOX, smoothing: [0, 0, 6, 6, 1, 1, 4, 4, 2, 2, 8, 8] }))) },
  'smoothing-degenerate': { 'model.3ds': file(editor(mesh('flat', { vertices: [[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 0, 0]], faces: [[0, 1, 2], [0, 0, 1], [3, 3, 3]], smoothing: [1, 1, 1] }))) },
  // the mesh's matrix (inverted): a translation, the identity, a singular one, and the key framer's
  'matrix': { 'model.3ds': file(editor(mesh('moved', { ...FOUR, matrix: [0, 1, 0, -1, 0, 0, 0, 0, 1, 5, -2, 3] }))) },
  'matrix-identity': { 'model.3ds': file(editor(mesh('still', { ...FOUR, matrix: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0] }))) },
  'matrix-singular': { 'model.3ds': file(editor(mesh('flat', { ...FOUR, matrix: [1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0] }))) },
  // a mesh with a colour, no faces, no vertices (an empty file part), faces and no texture coordinates
  'mesh-colour': { 'model.3ds': file(editor(mesh('painted', { ...FOUR, color: 7 }))) },
  'mesh-no-faces': { 'model.3ds': file(editor(mesh('points', { vertices: TRIANGLES }), mesh('real', FOUR))) },
  'mesh-no-vertices': { 'model.3ds': file(editor(mesh('faces', { faces: [[0, 1, 2]] }))) },
  'mesh-vertex-out-of-range': { 'model.3ds': file(editor(mesh('bad', { vertices: TRIANGLES, faces: [[0, 1, 9]] }))) },
  'mesh-material-index-out-of-range': { 'model.3ds': file(editor(PAINT, mesh('quad', { ...FOUR, groups: [['paint', [0, 77]]] }))) },
  // the key framer: a hierarchy of nodes, a dummy, a pivot, the three tracks (with and without the optional key values), a mesh used by two nodes
  'keyframer': {
    'model.3ds': file(editor(PAINT, mesh('a', { ...FOUR, groups: [['paint', [0, 1]]] }), mesh('b', BOX), mesh('c', FOUR)),
      keyframer(
        node({ id: 0, name: '$$$DUMMY', parent: -1, position: [10, 0, 0], pivot: [1, 1, 1] }),
        node({ id: 1, name: 'a', parent: 0, pivot: [2, 3, 4], position: [0, 5, 0], rotation: [0.5, 0, 0, 1], scale: [2, 2, 2] }),
        node({ id: 2, name: 'b', parent: 0, flagsTrack: 31, position: [1, 2, 3], rotation: [0, 0, 1, 0] }),
        node({ id: 3, name: 'a', parent: 2, rotation: [1, 0, 0, 0], extra: [chunk(0xB999, Buffer.from([1, 2, 3]))] }),
        node({ id: 4, name: 'c', parent: -1, scale: [1, 2, 3], rotation: [1.5, 0, 0, 0] }),
        chunk(0xB008, Buffer.from([1, 2, 3, 4])))),
  },
  'keyframer-flags': {
    'model.3ds': file(editor(mesh('a', FOUR)), keyframer(
      node({ id: 7, name: 'a', parent: -1, flagsTrack: 1, position: [1, 0, 0] }), node({ id: 8, name: 'a', parent: 7, flagsTrack: 2, position: [0, 1, 0] }),
      node({ id: 9, name: 'a', parent: 8, flagsTrack: 4, position: [0, 0, 1] }), node({ id: 10, name: 'a', parent: 9, flagsTrack: 8, position: [1, 1, 0] }),
      node({ id: 11, name: 'a', parent: 10, flagsTrack: 16, position: [0, 1, 1] }))),
  },
  // two nodes of one id, a node that refers to it (Java keeps the last)
  'keyframer-duplicate-ids': {
    'model.3ds': file(editor(mesh('a', FOUR), mesh('b', FOUR), mesh('c', FOUR)), keyframer(
      node({ id: 5, name: 'a', parent: -1, position: [10, 0, 0] }), node({ id: 5, name: 'b', parent: -1, position: [0, 20, 0] }), node({ id: 6, name: 'c', parent: 5, position: [0, 0, 30] }))),
  },
  // a node that has no hierarchy chunk
  'keyframer-no-hierarchy': { 'model.3ds': file(editor(mesh('a', FOUR)), keyframer(node({ id: 1, position: [1, 2, 3] }))) },
  // a file with no mesh, and a version chunk that holds more than the number
  'no-mesh': { 'model.3ds': file(editor(PAINT)) },
  'version-long': { 'model.3ds': chunk(ID.MAGIC, chunk(ID.VERSION, u32(3), Buffer.from([1, 2])), editor(PAINT, mesh('box', BOX))) },
  'keyframer-unknown-parent': { 'model.3ds': file(editor(mesh('a', FOUR)), keyframer(node({ id: 1, name: 'a', parent: 4 }))) },
  // the key framer data after nothing in the editor data (no mesh gets a group), and a node with no mesh
  'keyframer-no-mesh': { 'model.3ds': file(editor(mesh('a', FOUR)), keyframer(node({ id: 1, name: 'other', parent: -1, position: [3, 3, 3] }))) },
  // chunks the loader does not know, at every level; a file whose version chunk is skipped by the top loop
  'unknown-chunks': {
    'model.3ds': file(chunk(0x1234, Buffer.from('abc')), editor(chunk(0x7777, Buffer.from([1, 2])), PAINT, chunk(0x4000, text('skipped'), chunk(0x4600, Buffer.from([1]))),
      mesh('box', { ...BOX, groups: [['paint', [0, 1, 2]]], extra: [chunk(0x4111, Buffer.from([5, 6]))] }),
      material('ignored', chunk(0xA041, Buffer.from([5, 5])), colour(ID.AMBIENT, ID.COLOR_24, [1, 2, 3]), chunk(0xA200, chunk(0xA354, f32(1)), chunk(ID.MAPNAME, text('none.png')))),
      mesh('last', FOUR))),
  },
  // the editor data alone, a library file and a project file: three kinds of magic number
  'magic-library': { 'model.3ds': chunk(0x3DAA, chunk(ID.VERSION, u32(3)), editor(PAINT, mesh('box', BOX))) },
  'magic-project': { 'model.3ds': chunk(0xC23D, chunk(ID.VERSION, u32(3)), editor(PAINT, mesh('box', BOX))) },
  'magic-bad': { 'model.3ds': chunk(0x1234, editor(PAINT, mesh('box', BOX))) },
  // files that break the format: a chunk shorter than its header, a chunk that stops past the end of its parent, one past the end of the file, a colour or a percentage with no value,
  // a name that never ends
  'chunk-too-short': { 'model.3ds': file(editor(PAINT, Buffer.concat([u16(0x7777), u32(4)]), mesh('box', BOX))) },
  'chunk-past-parent': { 'model.3ds': file(editor(PAINT, Buffer.concat([u16(0x7777), u32(400000), Buffer.from([1])]), mesh('box', BOX))) },
  'chunk-past-end': { 'model.3ds': file(editor(PAINT, mesh('box', BOX)), Buffer.concat([u16(0x7777), u32(200), Buffer.from([1, 2, 3])])) },
  'chunk-length-huge': { 'model.3ds': file(editor(PAINT, mesh('box', BOX)), Buffer.concat([u16(0x7777), u32(0xFFFFFFF0), Buffer.from([1, 2, 3])])) },
  'chunk-too-long-for-content': { 'model.3ds': file(editor(PAINT, chunk(ID.OBJECT, text('x'), Buffer.concat([u16(ID.MESH), u32(7), Buffer.from([1])])))) },
  'colour-missing': { 'model.3ds': file(editor(material('bad', chunk(ID.AMBIENT, chunk(0x7777, Buffer.from([1])))), mesh('box', BOX))) },
  'percentage-missing': { 'model.3ds': file(editor(material('bad', chunk(ID.SHININESS, chunk(0x7777, Buffer.from([1])))), mesh('box', BOX))) },
  'name-unterminated': { 'model.3ds': file(editor(chunk(ID.OBJECT, Buffer.from('abc')))) },
  'empty-file': { 'model.3ds': Buffer.alloc(0) },
  'header-only': { 'model.3ds': Buffer.from([0x4D, 0x4D]) },
  'texture-in-folder': {
    'parts/model.3ds': file(editor(material('t', textureMap('skin.PNG')), mesh('box', { ...BOX, uvs: UVS, groups: [['t', [0, 1, 2, 3, 4, 5]]] }))),
    'parts/skin.png': PNG,
  },
};

/** The archive of a case. */
export const archiveOfCase = (files) => archiveOf(Object.fromEntries(Object.entries(files).map(([name, data]) => [name, Buffer.from(data)])));

/** Every case: `{ name, bytes }`. */
export const max3dsCases = () => Object.entries(MAX3DS_CASES).map(([name, files]) => ({ name: `3ds-${name}`, bytes: archiveOfCase(files) }));

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = path.resolve(process.argv[2]);
  fs.mkdirSync(dir, { recursive: true });
  const lines = [];
  const all = [...corpusFolders().filter(({ name }) => name.startsWith('3ds-')).map(({ name, files }) => ({ name, bytes: archiveOf(files) })), ...max3dsCases()];
  for (const { name, bytes } of all) {
    fs.writeFileSync(path.join(dir, `${name}.zip`), bytes);
    lines.push(`${name}\t${path.join(dir, `${name}.zip`)}\t3ds`);
  }
  fs.writeFileSync(path.join(dir, 'cases-3ds.txt'), `${lines.join('\n')}\n`);
}

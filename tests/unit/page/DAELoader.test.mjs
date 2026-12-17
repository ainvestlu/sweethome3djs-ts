// The DAE (COLLADA) loader, as strict TypeScript in the view project (page-code wave, plan 5, Task 4, rulings P5-T4-n of docs/REFACTOR.md; defects 761-775 and 797-801 of docs/FORK.md).
//
// The oracle is the Java DAELoader of bb90e71 on Java3D 1.6.2 (tests/unit/fixtures/page/models/3ds-dae-java-output.txt holds the program and the scene it builds for the corpus' DAE models and for
// tests/unit/support/dae-cases.mjs). The page's scene must be the node tree of Java's (the same transforms, in the same order) with the same shapes, each with the same appearance and the same
// triangles and segments, with the same positions, normals and texture coordinates: the normals are left out only for the five cases where the page's GeometryInfo3D and Java3D's NormalGenerator
// differ (carry item 99). A file Java refuses gives the empty scene (P5-T4-3), a DOCTYPE does too (P5-T4-4), and a polygon's hole is a polygon of its own (P5-T4-5).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { CORPUS_DIR, corpusFolders, archiveOf, modelPage } from '../support/model-corpus.mjs';
import { parseDump } from '../support/scene-dump.mjs';
import { loadWith } from '../support/obj-cases.mjs';
import { DAE_CASES, archiveOfCase, daeCases, collada, geometry, instance, library, scene, source } from '../support/dae-cases.mjs';
import { shapeCount, skeleton, unmatchedShapes } from '../support/model-java.mjs';

const JAVA = parseDump(fs.readFileSync(path.join(CORPUS_DIR, '3ds-dae-java-output.txt'), 'utf8'));
const CASES = [...corpusFolders().filter(({ name }) => name.startsWith('dae-')).map(({ name, files }) => ({ name, bytes: archiveOf(files) })), ...daeCases()];
// the cases whose normals are generated, and not as Java3D generates them (carry item 99): compared without them
const GENERATED_NORMALS = ['dae-no-normals', 'dae-strips-fans', 'dae-polygons', 'dae-effects', 'dae-float-garbage'];
// the cases the page does not read as Java does, each ruled
const RULED = ['dae-doctype', 'dae-polygons-hole', 'dae-undeclared-latin1'];
// the cases where Java refuses the file or builds another scene and the page, by the owner's decision, does not (P5-T5b), each pinned by its own test below
const OWNER_RULED = ['dae-empty-triangles', 'dae-instance-geometry-external', 'dae-external-reference', 'dae-inputs-missing-after-vertices'];

/** The outcome of the page's loader on a case of dae-cases.mjs. */
const loadCase = (name) => loadWith(modelPage(), 'DAELoader', CASES.find((one) => one.name === `dae-${name}`).bytes);
const lines = (outcome) => outcome.scene.split('\n');
const javaLines = (name) => JAVA.get(`dae-${name}`);
const APPEARANCE = { materialAgainstColour: true };

// the files of the owner-ruled tests (no Java oracle: the page's values are pinned)
const POINTS = [0, 0, 0, 10, 0, 0, 10, 10, 0, 0, 10, 0, 5, 15, 2];
/** A geometry `id` with one primitive element of the tag, with the given index text (`<p>` and `<vcount>` as the tag needs them). */
const primitiveGeometry = (id, tag, indices) => geometry(id, `${source(`${id}-pos`, POINTS)}<vertices id="${id}-vert"><input semantic="POSITION" source="#${id}-pos"/></vertices>`
  + `<${tag} count="1"><input semantic="VERTEX" source="#${id}-vert" offset="0"/>${indices}</${tag}>`);
const triangle = (id) => primitiveGeometry(id, 'triangles', '<p>0 1 2</p>');
const inline = (geometries, nodes) => loadWith(modelPage(), 'DAELoader', archiveOfCase({ 'model.dae': collada(`${library('geometries', geometries)}${scene(nodes)}`) }));
const shapesOf = (node) => (node.getChildren === undefined ? [node] : [...node.getChildren()].flatMap(shapesOf));
const place = (id) => `<instance_geometry url="#${id}"/>`;

test('the corpus and the cases: the page builds the scene Java builds (nodes, shapes, appearances, triangles, segments, positions and texture coordinates), or the empty scene where Java refuses the file', () => {
  assert.equal(CASES.length, [...JAVA.keys()].filter((name) => name.startsWith('dae-')).length);
  let compared = 0;
  for (const { name, bytes } of CASES) {
    const java = JAVA.get(name);
    const outcome = loadWith(modelPage(), 'DAELoader', bytes);
    assert.deepEqual(outcome.thrown, [], name);
    assert.equal(outcome.calls.join(), 'modelLoaded', name);
    if (java.some((line) => line.trim().startsWith('!')) && !RULED.includes(name) && !OWNER_RULED.includes(name)) {
      // Java's loader throws (SAXException, IncorrectFormat3DException, an exception of its own for a number or a missing attribute): the page's gives the empty scene, which ModelManager turns
      // into "Unsupported 3D format"
      assert.equal(shapeCount(lines(outcome)), 0, name);
    } else if (!RULED.includes(name) && !OWNER_RULED.includes(name)) {
      assert.deepEqual(skeleton(lines(outcome)), skeleton(java), name);
      const unmatched = (normals) => unmatchedShapes(lines(outcome), java, { appearance: APPEARANCE, normals, ordered: true });
      assert.deepEqual(unmatched(!GENERATED_NORMALS.includes(name)), [], name);
      assert.equal(unmatched(true).length > 0, GENERATED_NORMALS.includes(name), `${name}: its normals are Java's, compare them`);
      compared++;
    }
  }
  assert.ok(compared >= 30, `${compared} scenes compared`);
});

test('a DOCTYPE gives the empty scene where Java reads the model (P5-T4-4), and a polygon with a hole gives the polygon and the hole as two polygons (P5-T4-5)', () => {
  // XmlReader refuses any DOCTYPE (defect 565, ruling L1-D): the page's effect is that a COLLADA file with a DOCTYPE is "Unsupported 3D format"
  const doctype = loadCase('doctype');
  assert.equal(shapeCount(lines(doctype)), 0);
  assert.equal(shapeCount(javaLines('doctype')), 1);
  // Java3D's triangulator cuts the hole out of the polygon (contourCounts); the page's GeometryInfo3D has no contour counts (P5-T2-7), so the hole is triangulated as a polygon of its own
  const hole = loadCase('polygons-hole');
  assert.equal(shapeCount(lines(hole)), 1);
  assert.deepEqual(skeleton(lines(hole)), skeleton(javaLines('polygons-hole')));
  assert.notEqual(unmatchedShapes(lines(hole), javaLines('polygons-hole'), { appearance: APPEARANCE, normals: false }).length, 0);
});

test('the first primitive of a document reads the normals and the texture coordinates of its <vertices> and gets the normals Java3D generates when it has none (defect 761)', () => {
  // base DAELoader.js:104-106 started geometryVertices, geometryNormals and geometryTextureCoordinates as [] instead of null: the test of :255 and :259 (`=== null`) never read the <vertices>
  // inputs of the first primitive, :869 (`!this.geometryNormals`) never asked for generated normals, and :756 (`!== null`) never ignored a first primitive without vertices (a TypeError in the bounds)
  const inVertices = loadCase('normals-in-vertices');
  assert.deepEqual(unmatchedShapes(lines(inVertices), javaLines('normals-in-vertices'), { appearance: APPEARANCE }), []);
  assert.match(lines(inVertices).join('\n'), /textureCoordinates 2: 0\.0 0\.0 1\.0 0\.0 1\.0 1\.0 0\.0 1\.0 0\.5 2\.0/);
  assert.doesNotMatch(lines(loadCase('no-normals')).join('\n'), /normals -/);
  const noVertices = loadCase('no-vertices');
  assert.equal(shapeCount(lines(noVertices)), 1);
  assert.deepEqual(unmatchedShapes(lines(noVertices), javaLines('no-vertices'), { appearance: APPEARANCE, normals: false }), []);
});

test('the first effect of a document without <transparent> has the default colours, not NaN (defect 762)', () => {
  // base DAELoader.js:108 started transparentColor as []: the test of :636 (`!= null`) read three undefined values for the first effect
  const outcome = loadCase('texture');
  assert.doesNotMatch(lines(outcome).join('\n'), /NaN/);
  assert.deepEqual(unmatchedShapes(lines(outcome), javaLines('texture'), { appearance: APPEARANCE, normals: false }), []);
});

test('an effect that sets only the emission or only the shininess keeps the default material for the rest, as Java does (defect 763)', () => {
  // base DAELoader.js:636-650 set the default colour (black) whenever the effect had no ambient, diffuse or specular colour; Java's material() calls count: an emission or a shininess is a material
  const outcome = loadCase('effect-emission-only');
  assert.match(lines(outcome).join('\n'), /ambient=- diffuse=- emissive=0\.1 0\.2 0\.3 specular=- shininess=- /);
  assert.match(lines(outcome).join('\n'), /ambient=- diffuse=- emissive=- specular=- shininess=30\.0 /);
  assert.deepEqual(unmatchedShapes(lines(outcome), javaLines('effect-emission-only'), { appearance: APPEARANCE, normals: false }), []);
});

test('a transparency is computed in float as Java computes it (defect 764)', () => {
  // base DAELoader.js:612-633 computed it in doubles: 1 - 0.7 * 0.5 is 0.35, Java's floats give 0.35000002
  assert.match(lines(loadCase('sketchup-6')).join('\n'), /transparency=0\.35000002 /);
  assert.match(lines(loadCase('sketchup-7-1')).join('\n'), /transparency=0\.65 /);
});

test('line strips load (defect 765)', () => {
  // base DAELoader.js:894-896 read `textureCoordinateIndices` (undefined) instead of `textureCoordinatesIndices`: a ReferenceError that ended the whole file
  const outcome = loadCase('linestrips');
  assert.equal(shapeCount(lines(outcome)), 3);
  assert.deepEqual(unmatchedShapes(lines(outcome), javaLines('linestrips'), { appearance: APPEARANCE }), []);
});

test('texture coordinates of three values (u v w) read the u and v of each (defect 766)', () => {
  // base DAELoader.js:274-276 read the TEXCOORD source of a primitive two by two whatever its accessor's stride: 15 values gave `new Array(7.5)`, a RangeError that ended the whole file
  const outcome = loadCase('texcoord-stride-3');
  assert.equal(shapeCount(lines(outcome)), 1);
  assert.deepEqual(unmatchedShapes(lines(outcome), javaLines('texcoord-stride-3'), { appearance: APPEARANCE, normals: false }), []);
  assert.match(lines(outcome).join('\n'), /textureCoordinates 2: 0\.0 0\.0 1\.0 0\.0 1\.0 1\.0 0\.0 1\.0 2\.0 2\.0/);
});

test('the <subject> of the asset is read and ignored (defect 767)', () => {
  // base DAELoader.js:527-528 called `this.scene.setName(...)` on an object the handler never had: a TypeError that ended the whole file; Java's DAELoader reads the subject and keeps it for nothing the page shows
  const outcome = loadCase('subject');
  assert.equal(shapeCount(lines(outcome)), 1);
  assert.deepEqual(skeleton(lines(outcome)), skeleton(javaLines('subject')));
});

test('a transformation with fewer numbers than it needs refuses the file, as Java does (defect 768)', () => {
  // base DAELoader.js:488-505 read the missing numbers as undefined: a transform of NaN, the file loaded (one shape) and nothing was drawn
  for (const name of ['matrix-short', 'rotate-short', 'scale-short', 'translate-short']) {
    const outcome = loadCase(name);
    assert.equal(outcome.calls.join(), 'modelLoaded', name);
    assert.equal(shapeCount(lines(outcome)), 0, name);
    assert.ok(javaLines(name).some((line) => line.trim().startsWith('!')), name);
  }
});

test('the transforms of the nodes are multiplied in doubles as Java3D does, then stored in floats (defect 769)', () => {
  // base DAELoader.js:968-1010 multiplied mat4 (float): the rotation of 90 degrees gave 6.123234E-15 where Java3D's double gives 6.1232338E-15 once rounded, and a translation of 548.5281 where Java's is 548.5282
  for (const name of ['nested-transforms', 'nodes', 'axis-x', 'axis-z']) {
    assert.deepEqual(skeleton(lines(loadCase(name))), skeleton(javaLines(name)), name);
  }
});

test('a number that is not one reads as 0, as Java does, where the page read the digits before the letters (defect 770)', () => {
  // base DAELoader.js:446 used parseFloat: "1x" was 1 and "2e" was 2; Java's Float.parseFloat throws on both and the loader makes them 0 (bad DAE files)
  const outcome = loadCase('float-garbage');
  assert.deepEqual(skeleton(lines(outcome)), skeleton(javaLines('float-garbage')));
  assert.deepEqual(unmatchedShapes(lines(outcome), javaLines('float-garbage'), { appearance: APPEARANCE, normals: false }), []);
});

test('a primitive with no index is left out and the rest of the file loads, where Java refuses the file (owner-ruled, P5-T5b-2, defects 771 and 797)', () => {
  // base DAELoader.js:790-870 built the geometry of an empty <triangles>: a shape with no triangle; Java3D's TriangleArray refuses a vertex count of 0 and the file with it (the `!` line of the case)
  const outcome = loadCase('empty-triangles');
  assert.equal(outcome.calls.join(), 'modelLoaded');
  assert.ok(javaLines('empty-triangles').some((line) => line.trim().startsWith('!')));
  // the cube of the second geometry is there, and the empty primitive made no shape
  assert.equal(shapeCount(lines(outcome)), 1);
  // a polylist and polygons with no index are left out too, whatever comes after them
  const nodes = `<node id="a" name="a">${place('h')}</node><node id="b" name="b">${place('i')}</node>`;
  for (const [tag, indices] of [['polylist', '<vcount></vcount><p></p>'], ['polygons', ''], ['triangles', '<p></p>'], ['trifans', '<p></p>'], ['tristrips', '<p></p>']]) {
    const mixed = inline(primitiveGeometry('h', tag, indices) + triangle('i'), nodes);
    assert.deepEqual(mixed.thrown, [], tag);
    assert.equal(mixed.calls.join(), 'modelLoaded', tag);
    assert.equal(shapeCount(lines(mixed)), 1, tag);
  }
});

test('the synchronous parse of a content gives the scene, or the empty scene when the content is wrong', () => {
  const page = modelPage();
  const loader = new page.DAELoader();
  const progress = [];
  const parse = (content) => loader.parseEntryScene(content, 'a/m.dae', null, { appearances: new Map() }, null, (step, name, value) => progress.push(`${step} ${value}`));
  assert.equal(parse(DAE_CASES.triangles['model.dae'].toString()).children.length, 1);
  assert.deepEqual(progress, [`${page.ModelLoader.PARSING_MODEL} 0`, `${page.ModelLoader.PARSING_MODEL} 1`]);
  assert.equal(parse('<COLLADA version="1.4.1"').children.length, 0);
});

/** The names of the nodes, the shapes and the appearances of a scene. */
function names(scene) {
  const found = [];
  const walk = (node) => {
    found.push(node.getName());
    if (node.getAppearance !== undefined && node.getAppearance() != null) {
      found.push(`appearance ${node.getAppearance().getName() ?? null}`);
    }
    (node.getChildren === undefined ? [] : node.getChildren()).forEach(walk);
  };
  walk(scene);
  return found.filter((name) => name !== null);
}

test('the names are read as UTF-8 when the document declares UTF-8 or nothing, as Java reads it (defect 772)', () => {
  // base DAELoader.js handed the binary string of the entry to the parser as it was: each byte of "é" was a character (the name read "cafÃ©"); Java's parser decodes a UTF-8 document
  assert.deepEqual(names(loadCase('unicode-names').model), ['café à l’eau', 'pièce']);
  const undeclared = DAE_CASES['unicode-names']['model.dae'].replace('<?xml version="1.0" encoding="utf-8"?>\n', '');
  assert.deepEqual(names(loadWith(modelPage(), 'DAELoader', archiveOfCase({ 'model.dae': undeclared })).model), ['café à l’eau', 'pièce']);
});

test('bytes that are not UTF-8 in a document read as UTF-8 are read as the binary string, as the base reads them, where Java refuses the file (restored, P5-T4-12)', () => {
  // base DAELoader.js read the binary string whatever its bytes: a Latin-1 file with no XML declaration loaded with `café`; Java's parser reads it as UTF-8 and fails (`Can't parse XML stream`, the case of the fixture)
  assert.ok(javaLines('undeclared-latin1').some((line) => line.trim().startsWith('!')));
  assert.equal(shapeCount(lines(loadCase('undeclared-latin1'))), 1);
  assert.deepEqual(names(loadCase('undeclared-latin1').model), ['café', 'pièce']);
});

test('the SketchUp version is read by its leading digits as the base reads it: "6 Pro" is 6 and reverses the transparency (restored, P5-T4-11)', () => {
  // base DAELoader.js:538 used parseInt, so the text before the first dot of "Google SketchUp 6 Pro" read 6
  const sixPro = DAE_CASES['sketchup-6']['model.dae'].replace('6.4.112', '6 Pro');
  assert.notEqual(sixPro, DAE_CASES['sketchup-6']['model.dae']);
  assert.match(lines(loadWith(modelPage(), 'DAELoader', archiveOfCase({ 'model.dae': sixPro }))).join('\n'), /transparency=0\.35000002 /);
});

test('a document that declares another encoding is read in that encoding: ISO-8859-1 reads café, as the base and Java read it', () => {
  // base DAELoader.js read the binary string as it was, which is ISO-8859-1 text; defect 772 decodes UTF-8 only when the document says so or says nothing
  assert.deepEqual(names(loadCase('declared-latin1').model), ['café à l\'eau', 'pièce']);
});

/** A geometry `id` of the tag with the given indices, whose inputs are the vertices, then (offset 1) two normals and (offset 2) three texture coordinates when `extra` is true. */
const inputGeometry = (id, tag, indices, { normals = false, texture = false, head = '' } = {}) => geometry(id, `${source(`${id}-pos`, POINTS)}${normals ? source(`${id}-nor`, [0, 0, 1, 0, 1, 0]) : ''}${texture ? source(`${id}-uv`, [0, 0, 1, 0, 1, 1], 2) : ''}`
  + `<vertices id="${id}-vert"><input semantic="POSITION" source="#${id}-pos"/></vertices><${tag} count="1">${head}<input semantic="VERTEX" source="#${id}-vert" offset="0"/>`
  + `${normals ? `<input semantic="NORMAL" source="#${id}-nor" offset="1"/>` : ''}${texture ? `<input semantic="TEXCOORD" source="#${id}-uv" offset="${normals ? 2 : 1}"/>` : ''}${indices}</${tag}>`);
const oneGeometry = (geometries) => inline(geometries + triangle('z'), `<node id="a" name="a">${place('g')}</node><node id="b" name="b">${place('z')}</node>`);
const countOf = (outcome, kind) => [...outcome.scene.matchAll(new RegExp(`${kind} (\\d+)\\n`, 'g'))].map((match) => Number(match[1]));

test('a face or a segment with a vertex index past its source is dropped, one with a bad normal or texture coordinate index goes without them, and the rest of the file loads, where the renderer would break on it (P5-T5b-10, defect 801)', () => {
  // base DAELoader.js and the page before this defect passed the indices through: a vertex index past the vertices threw a TypeError that the catch of the parse turned into the empty scene for the whole file, and a normal or a
  // texture coordinate one gave a geometry whose index reached nothing (the dump shows `?`), which HTMLCanvas3D.prepareBuffer cannot draw; Java3D refuses the file
  const cases = {
    'a vertex': ['<p>0 1 2 0 1 9</p>', {}, [1, 1]],
    'a vertex and a normal': ['<p>0 0 1 0 2 1  0 0 1 0 9 7</p>', { normals: true }, [1, 1]],
    'a normal': ['<p>0 0 1 0 2 1  0 0 1 0 2 7</p>', { normals: true }, [1, 1, 1]],
    'a texture coordinate': ['<p>0 0 1 0 2 1  0 0 1 0 2 9</p>', { texture: true }, [1, 1, 1]],
    'a negative one': ['<p>0 0 1 0 2 1  0 0 1 0 2 -1</p>', { normals: true }, [1, 1, 1]],
  };
  for (const [kind, [indices, options, triangles]] of Object.entries(cases)) {
    // two triangles, the second with the bad index, then a good triangle in the geometry of another node
    const outcome = oneGeometry(inputGeometry('g', 'triangles', indices, options));
    assert.deepEqual(outcome.thrown, [], kind);
    assert.equal(outcome.calls.join(), 'modelLoaded', kind);
    assert.equal(shapeCount(lines(outcome)), triangles.length, kind);
    assert.deepEqual(countOf(outcome, 'triangles'), triangles, kind);
    assert.doesNotMatch(outcome.scene, /\?/, kind);
  }
  // a primitive left with nothing is skipped (797) and the other geometries load
  const none = oneGeometry(inputGeometry('g', 'triangles', '<p>0 1 9</p>'));
  assert.equal(shapeCount(lines(none)), 1);
  assert.equal(shapeCount(lines(oneGeometry(inputGeometry('g', 'lines', '<p>0 9</p>')))), 1);
  // every kind of primitive drops its own units: a polylist's face, a strip, a fan, a polygon, a line and the segment of a line strip
  const kinds = {
    polylist: [inputGeometry('g', 'polylist', '<vcount>3 3</vcount><p>0 1 2 0 1 8</p>'), 1],
    tristrips: [inputGeometry('g', 'tristrips', '<p>0 1 2</p><p>0 1 8</p>'), 1],
    trifans: [inputGeometry('g', 'trifans', '<p>0 1 2</p><p>0 1 8</p>'), 1],
    polygons: [inputGeometry('g', 'polygons', '<p>0 1 2</p><p>0 1 8</p>'), 1],
  };
  for (const [kind, [geometries, expected]] of Object.entries(kinds)) {
    const outcome = oneGeometry(geometries);
    assert.equal(outcome.calls.join(), 'modelLoaded', kind);
    assert.deepEqual(countOf(outcome, 'triangles'), [expected, 1], kind);
  }
  const lineKinds = {
    lines: [inputGeometry('g', 'lines', '<p>0 1 1 2 2 9</p>'), 2],
    linestrips: [inputGeometry('g', 'linestrips', '<p>0 1 2 9</p>'), 2],
  };
  for (const [kind, [geometries, expected]] of Object.entries(lineKinds)) {
    const outcome = oneGeometry(geometries);
    assert.equal(outcome.calls.join(), 'modelLoaded', kind);
    assert.deepEqual(countOf(outcome, 'segments'), [expected], kind);
    assert.doesNotMatch(outcome.scene, /\?/, kind);
  }
  // a file whose indices are all good is untouched: the cases compared with Java above
  assert.deepEqual(countOf(oneGeometry(inputGeometry('g', 'triangles', '<p>0 1 2</p>')), 'triangles'), [1, 1]);
});

// the index lines of a shape of a dump (the first one by default), as `name -> numbers`
const indexLines = (outcome, shape = 0) => Object.fromEntries(['coordinateIndices', 'normalIndices', 'textureCoordinateIndices'].map((name) => [name, [...outcome.scene.matchAll(new RegExp(`${name} (.*)\\n`, 'g'))].map((match) => match[1])[shape]]));

test('a triangle with a bad normal index gets generated normals and the others keep their own vertex and normal (P5-T5b-10, defect 801)', () => {
  // corners are written vertex, normal; the second triangle has a normal past the two there are
  const outcome = oneGeometry(inputGeometry('g', 'triangles', '<p>0 0  1 1  2 0   3 5  4 1  0 0   4 1  3 0  2 1</p>', { normals: true }));
  assert.deepEqual(countOf(outcome, 'triangles'), [2, 1, 1]);
  assert.deepEqual(indexLines(outcome), { coordinateIndices: '0 1 2 4 3 2', normalIndices: '0 1 0 1 0 1', textureCoordinateIndices: '-' });
  assert.deepEqual(indexLines(outcome, 1), { coordinateIndices: '3 4 0', normalIndices: '0 1 2', textureCoordinateIndices: '-' });
});

test('a triangle with a bad texture coordinate index keeps its vertices and normals, and the others their texture coordinates too (P5-T5b-10, defect 801)', () => {
  // corners are written vertex, normal, texture coordinate; the second triangle has a texture coordinate past the three there are
  const outcome = oneGeometry(inputGeometry('g', 'triangles', '<p>0 0 0  1 1 1  2 0 2   3 0 9  4 1 1  0 0 2   4 1 2  3 0 0  2 1 1</p>', { normals: true, texture: true }));
  assert.deepEqual(countOf(outcome, 'triangles'), [2, 1, 1]);
  assert.deepEqual(indexLines(outcome), { coordinateIndices: '0 1 2 4 3 2', normalIndices: '0 1 0 1 0 1', textureCoordinateIndices: '0 1 2 2 0 1' });
  assert.deepEqual(indexLines(outcome, 1), { coordinateIndices: '3 4 0', normalIndices: '0 1 0', textureCoordinateIndices: '-' });
  // a polygon of another size than its neighbours, a triangle of a strip and a segment keep theirs the same way
  assert.deepEqual(countOf(oneGeometry(inputGeometry('g', 'polylist', '<vcount>4 3</vcount><p>0 0 1 1 2 2 3 9  0 0 1 1 2 2</p>', { texture: true })), 'triangles'), [2, 1, 1]);
  const strip = oneGeometry(inputGeometry('g', 'tristrips', '<p>0 0 1 1 2 2 3 9</p>', { texture: true }));
  assert.deepEqual([indexLines(strip).coordinateIndices, indexLines(strip).textureCoordinateIndices], ['0 1 2', '0 1 2']);
  assert.deepEqual([indexLines(strip, 1).coordinateIndices, indexLines(strip, 1).textureCoordinateIndices], ['1 3 2', '-']);
  assert.deepEqual(countOf(oneGeometry(inputGeometry('g', 'lines', '<p>0 0 1 1  1 1 2 9</p>', { texture: true })), 'segments'), [1, 1]);
});

test('a primitive whose normal or texture coordinate source holds no value is drawn without them, or with generated normals, as if it did not name the source (P5-T5b-10, defect 801)', () => {
  // the first form of 801 dropped every face, so the file was refused, where the base drew it (6 corners in both cases)
  for (const [kind, semantic, size] of [['texture coordinates', 'TEXCOORD', 2], ['normals', 'NORMAL', 3]]) {
    const square = (sources, input, indices) => oneGeometry(geometry('g', `${source('g-pos', POINTS)}${sources}<vertices id="g-vert"><input semantic="POSITION" source="#g-pos"/></vertices>`
      + `<triangles count="2"><input semantic="VERTEX" source="#g-vert" offset="0"/>${input}<p>${indices}</p></triangles>`));
    const outcome = square(source('g-none', [], size), `<input semantic="${semantic}" source="#g-none" offset="1"/>`, '0 0 1 1 2 2  0 0 2 2 3 3');
    assert.equal(outcome.calls.join(), 'modelLoaded', kind);
    assert.deepEqual(countOf(outcome, 'triangles'), [2, 1], kind);
    assert.doesNotMatch(outcome.scene, /\?/, kind);
    assert.equal(outcome.scene, square('', '', '0 1 2  0 2 3').scene, kind);
  }
});

test('a strip or a fan loses only the triangles that use a bad index, and the kept triangles of a strip keep their winding (P5-T5b-10, defect 801)', () => {
  // the strip 0 1 2 3 9 4 0 1 has the triangles (0 1 2), (1 3 2), (2 3 9) x, (3 9 4) x, (9 4 0) x, (4 0 1): the last one stands at an odd place of the strip, so it is written 4 1 0
  const strip = oneGeometry(inputGeometry('g', 'tristrips', '<p>0 1 2 3 9 4 0 1</p>'));
  assert.deepEqual(countOf(strip, 'triangles'), [3, 1]);
  assert.equal(indexLines(strip).coordinateIndices, '0 1 2 1 3 2 4 1 0');
  // a strip starting with a bad vertex keeps the triangles after it, the one at an odd place of the strip with its last two corners swapped
  assert.equal(indexLines(oneGeometry(inputGeometry('g', 'tristrips', '<p>9 0 1 2 3 4</p>'))).coordinateIndices, '0 2 1 1 2 3 2 4 3');
  // a fan loses the triangles of its bad vertex and keeps the others; a bad centre drops the whole fan
  const fan = oneGeometry(inputGeometry('g', 'trifans', '<p>0 1 2 3 9 4</p>'));
  assert.deepEqual(countOf(fan, 'triangles'), [2, 1]);
  assert.equal(indexLines(fan).coordinateIndices, '0 1 2 0 2 3');
  assert.equal(shapeCount(lines(oneGeometry(inputGeometry('g', 'trifans', '<p>9 1 2 3</p>')))), 1);
  // a polygon or a polylist face with a bad index is one face: all of it goes
  assert.deepEqual(countOf(oneGeometry(inputGeometry('g', 'polylist', '<vcount>4 3</vcount><p>0 1 2 3 0 1 9</p>')), 'triangles'), [2, 1]);
});

test('a strip of 200 000 indices loads, with the triangles that use its one bad index left out (P5-T5b-10, defect 801)', () => {
  // the filter copied a slice into a spread call per unit: a unit of about 125 000 indices threw, and the catch of the parse gave the empty scene
  // 100 000 corners of a vertex and a normal each; the normals are given, as generating them for 5 vertices shared by every face is slow
  const indices = Array.from({ length: 100000 }, (_, index) => `${index === 50000 ? 9 : index % 5} 0`).join(' ');
  const outcome = oneGeometry(inputGeometry('g', 'tristrips', `<p>${indices}</p>`, { normals: true }));
  assert.deepEqual(outcome.thrown, []);
  assert.deepEqual(countOf(outcome, 'triangles'), [99995, 1]);
});

test('an <instance_geometry> of another document is skipped, with no group pushed and none popped, and the rest of the file loads, where Java refuses it (owner-ruled, P5-T5b-3, defects 773 and 798)', () => {
  // base DAELoader.js:321-335 pushed a group only for a url starting with "#" and :485 popped one at every "</instance_geometry>": the pop of the emptied stack gave undefined with no error and the file loaded with
  // the shapes of its other nodes; Java's pop throws an EmptyStackException (the `!` line of the case). Neither is kept: the pushes and the pops are balanced
  const outcome = loadCase('instance-geometry-external');
  assert.ok(javaLines('instance-geometry-external').some((line) => line.includes('EmptyStackException')));
  assert.equal(outcome.calls.join(), 'modelLoaded');
  assert.equal(shapeCount(lines(outcome)), 1);
  // every nesting: the external instance in a node under a node, with a node above it, a sibling after it and a local instance after it, gives the groups and the shapes of the same file without it
  const around = (external, other) => `<node id="a" name="a">${place('g')}<node id="b" name="b">${external}<node id="c" name="c">${place('h')}</node>${external}</node>${other}${external}</node>`
    + `<node id="d" name="d">${external}${place('g')}</node>`;
  const external = '<instance_geometry url="other.dae#x"/>';
  const nested = inline(triangle('g') + triangle('h'), around(external, '<translate>1 2 3</translate>'));
  const without = inline(triangle('g') + triangle('h'), around('', '<translate>1 2 3</translate>'));
  assert.equal(nested.calls.join(), 'modelLoaded');
  assert.equal(shapeCount(lines(nested)), 3);
  assert.deepEqual(skeleton(lines(nested)), skeleton(lines(without)));
  assert.deepEqual(unmatchedShapes(lines(nested), lines(without), { appearance: APPEARANCE, ordered: true }), []);
});

test('the numbers outside the float arrays read their leading digits as the base reads them, so a bad lone value does not refuse the file (restored, P5-T4-11)', () => {
  // base DAELoader.js:157 (unit meter), :218 (stride), :245 (offset), :462 (<float>) and :727 (<p>, <h>, <vcount>) used parseFloat and parseInt, which read "1.#QNAN0" as 1 (3ds Max writes it) and "0.01x" as 0.01;
  // Java's Float.parseFloat refuses them, but a file that loads beats one that is refused for a malformed lone value
  const triangles = DAE_CASES.triangles['model.dae'];
  const effects = DAE_CASES.effects['model.dae'];
  const shapes = (text) => shapeCount(lines(loadWith(modelPage(), 'DAELoader', archiveOfCase({ 'model.dae': text }))));
  assert.equal(shapes(triangles.replace('<asset>', '<asset><unit meter="0.01x"/>')), 1);
  assert.equal(shapes(triangles.replace(/<p>0 0 0 1/, '<p>0 0 0 1x')), 1);
  assert.equal(shapes(triangles.replace('stride="2"', 'stride="2x"')), 1);
  assert.equal(shapes(triangles.replace('offset="1"', 'offset="1x"')), 1);
  const bad = effects.replace(/<float>[^<]*<\/float>/, '<float>1.#QNAN0</float>');
  assert.notEqual(bad, effects);
  assert.equal(shapes(bad), shapes(effects));
  assert.ok(shapes(effects) > 1);
});

test('an input that names a missing source after a <vertices> that gives normals and texture coordinates keeps the ones of the <vertices>, as the base does (restored, owner\'s decision, defect 774 withdrawn)', () => {
  // base DAELoader.js:264-279 changed the normals and the texture coordinates of the primitive only for an input whose source exists (`source !== undefined`), so the ones of the <vertices> stayed;
  // Java (DAELoader.java:378-383) takes what the input names, none here: generated normals, no texture coordinates. The owner: use what the file provides
  const outcome = loadCase('inputs-missing-after-vertices');
  const page = lines(outcome).join('\n');
  assert.doesNotMatch(page, /textureCoordinates -/);
  assert.notEqual(unmatchedShapes(lines(outcome), javaLines('inputs-missing-after-vertices'), { appearance: APPEARANCE }).length, 0);
  // the texture coordinates of the <vertices> are the ones the shape has (0 0, 1 0, ... of UV), and the normals are those of the file
  assert.match(page, /\| 0\.0 0\.0/);
  assert.match(page, /0\.0 0\.0 1\.0 \|/);
  const javaPage = javaLines('inputs-missing-after-vertices').join('\n');
  assert.match(javaPage, /textureCoordinates -/);
});

test('a position source whose length is not a multiple of 3 gives its whole vectors, as Java does (defect 775)', () => {
  // base DAELoader.js:227 made `new Array(source.length / 3)` (10 / 3 is not an array length: a RangeError that refuses the file); Java builds the vectors that are whole
  const outcome = loadCase('positions-partial');
  assert.equal(shapeCount(lines(outcome)), 1);
  assert.deepEqual(unmatchedShapes(lines(outcome), javaLines('positions-partial'), { appearance: APPEARANCE }), []);
});

test('a material without a name sets the name of its appearance to null, as the base and Java do (restored, P5-T4-10)', () => {
  // base DAELoader.js:408 called appearance.setName(handler.materialNames [...]) whatever the name was: the appearance two materials share ends with the name of the last
  const appearanceNames = names(loadCase('material-no-name').model).filter((name) => typeof name === 'string' && name.startsWith('appearance '));
  assert.deepEqual(appearanceNames, ['appearance null', 'appearance null']);
});

test('a material is drawn on both faces for the double_sided of the three profiles Java knows, and of no other', () => {
  const effects = DAE_CASES.effects['model.dae'];
  const other = '<technique profile="OTHER"><double_sided>1';
  assert.equal(effects.split(other).length, 2);
  const culled = (profile) => {
    const outcome = loadWith(modelPage(), 'DAELoader', archiveOfCase({ 'model.dae': effects.replace(other, other.replace('OTHER', profile)) }));
    // the case draws one shape per effect, this one is the tenth
    return shapesOf(outcome.model)[9].getAppearance().getCullFace();
  };
  assert.deepEqual(['GOOGLEEARTH', 'MAX3D', 'MAYA', 'OTHER'].map(culled), [0, 0, 0, undefined]);
});

test('the shapes of one named instance of a geometry are told apart by a suffix', () => {
  const primitive = '<triangles count="1"><input semantic="VERTEX" source="#g-vert" offset="0"/><p>0 1 2</p></triangles>';
  const body = `${source('g-pos', POINTS)}<vertices id="g-vert"><input semantic="POSITION" source="#g-pos"/></vertices>${primitive.repeat(3)}`;
  const outcome = inline(geometry('g', body), instance('g', 'desk'));
  assert.deepEqual(shapesOf(outcome.model).map((shape) => shape.getName()), ['desk', 'desk_1', 'desk_2']);
});

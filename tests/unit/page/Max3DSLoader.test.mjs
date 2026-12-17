// The 3DS loader, as strict TypeScript in the view project (page-code wave, plan 5, Task 4, rulings P5-T4-n of docs/REFACTOR.md; defects 753-760, 776 and 799 of docs/FORK.md).
//
// The oracle is the Java Max3DSLoader of bb90e71 on Java3D 1.6.2 (tests/unit/fixtures/page/models/3ds-dae-java-output.txt holds the program and the scene it builds for the corpus' 3DS models and for
// tests/unit/support/max3ds-cases.mjs). The page's scene must be the node tree of Java's (the same transforms, in the same order) with the same shapes, each with the same appearance and the same
// triangles, normals included (the loader computes them itself, as Java's does), whatever the order of the shapes: Java orders the shapes of a mesh by its materials' identity hash (carry item 67),
// the page by the first face of each material (P5-T4-1). A file Java refuses gives the empty scene (P5-T4-3). The asynchronous API (the queue, the observer) is the base's, tested on the page's stubs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { CORPUS_DIR, corpusFolders, archiveOf, modelPage } from '../support/model-corpus.mjs';
import { parseDump } from '../support/scene-dump.mjs';
import { loadWith } from '../support/obj-cases.mjs';
import { ID, MAX3DS_CASES, archiveOfCase, editor, file, material, max3dsCases, mesh } from '../support/max3ds-cases.mjs';
import { chunk, f32 } from '../support/make-3ds.mjs';
import { shapeCount, skeleton, unmatchedShapes } from '../support/model-java.mjs';

// the cases where Java builds another scene than the page, by the owner's decision (P5-T5b-4: a material defined twice gives its faces the last definition), pinned by the test of defect 776
const OWNER_RULED = ['3ds-materials-names', '3ds-materials-redefined'];
const JAVA = parseDump(fs.readFileSync(path.join(CORPUS_DIR, '3ds-dae-java-output.txt'), 'utf8'));
const CASES = [...corpusFolders().filter(({ name }) => name.startsWith('3ds-')).map(({ name, files }) => ({ name, bytes: archiveOf(files) })), ...max3dsCases()];

/** The outcome of the page's loader on a case of max3ds-cases.mjs. */
const loadCase = (name) => loadWith(modelPage(), 'Max3DSLoader', CASES.find((one) => one.name === `3ds-${name}`).bytes);
const lines = (outcome) => outcome.scene.split('\n');
const javaLines = (name) => JAVA.get(`3ds-${name}`);

test('the corpus and the cases: the page builds the scene Java builds (nodes, shapes, appearances, triangles with their normals), or the empty scene where Java refuses the file', () => {
  assert.equal(CASES.length, [...JAVA.keys()].filter((name) => name.startsWith('3ds-')).length);
  let compared = 0;
  for (const { name, bytes } of CASES) {
    const java = JAVA.get(name);
    const outcome = loadWith(modelPage(), 'Max3DSLoader', bytes);
    assert.deepEqual(outcome.thrown, [], name);
    assert.equal(outcome.calls.join(), 'modelLoaded', name);
    if (java.some((line) => line.trim().startsWith('!'))) {
      // Java's loader throws (IncorrectFormat3DException, an exception of its own for a number): the page's gives the empty scene, which ModelManager turns into "Unsupported 3D format"
      assert.equal(shapeCount(lines(outcome)), 0, name);
    } else if (OWNER_RULED.includes(name)) {
      assert.deepEqual(skeleton(lines(outcome)), skeleton(java), name);
    } else {
      assert.deepEqual(skeleton(lines(outcome)), skeleton(java), name);
      assert.deepEqual(unmatchedShapes(lines(outcome), java, { appearance: { materialAgainstColour: true } }), [], name);
      compared++;
    }
  }
  assert.ok(compared >= 20, `${compared} scenes compared`);
});

test('the master scale of the editor data scales the model, in a file that starts with the magic number and in one that starts with the editor data (defect 753)', () => {
  // Java: Max3DSLoader.java reads the master scale in parseEditorData and applies it whatever the top chunk; base Max3DSLoader.js:466-468 dropped the value of parseEditorData in the M3DMAGIC branch
  // (only :481, a file that starts with the editor data, kept it)
  const scale = (name) => lines(loadCase(name)).find((line) => line.includes('TransformGroup')).trim();
  assert.equal(scale('master-scale'), 'TransformGroup 2.5 0.0 0.0 0.0 0.0 1.5308085E-16 2.5 0.0 0.0 -2.5 1.5308085E-16 0.0 0.0 0.0 0.0 1.0');
  assert.equal(scale('master-scale-top'), 'TransformGroup 0.25 0.0 0.0 0.0 0.0 1.5308086E-17 0.25 0.0 0.0 -0.25 1.5308086E-17 0.0 0.0 0.0 0.0 1.0');
});

test('faces of a material the file does not define take the default material, as Java gives them (defect 754)', () => {
  // base Max3DSLoader.js:595 stored `undefined` for the unknown name and :379 read `firstMaterial.name` of it: a TypeError in a timer, the observer never told (the queue hung)
  const outcome = loadCase('materials-unknown');
  assert.deepEqual(outcome.thrown, []);
  assert.equal(outcome.calls.join(), 'modelLoaded');
  assert.equal(shapeCount(lines(outcome)), 2);
  assert.match(lines(outcome).join('\n'), /appearance ambient=0\.4 0\.4 0\.4 diffuse=0\.7102 0\.702 0\.6531 emissive=\S+ specular=0\.3 0\.3 0\.3 shininess=128\.0/);
});

test('a material named as a property of Object is a material like another (defect 755)', () => {
  // base Max3DSLoader.js:123, :524 and :595 kept the materials in a plain object: a face group named "constructor" or "toString" found Object's function, whose `appearance.clone` (:382) is not one:
  // a TypeError in a timer, the queue hung
  const outcome = loadCase('materials-names');
  assert.deepEqual(outcome.thrown, []);
  assert.equal(outcome.calls.join(), 'modelLoaded');
  assert.equal(shapeCount(lines(outcome)), 3);
});

test('the faces of one material make one shape, whatever their order in the file (defect 756)', () => {
  // base Max3DSLoader.js:375 started a shape at each change of material, so faces that alternate between two materials gave four shapes; Java groups them by material (two shapes)
  const outcome = loadCase('materials-interleaved');
  assert.equal(shapeCount(lines(outcome)), 2);
  assert.deepEqual(unmatchedShapes(lines(outcome), javaLines('materials-interleaved')), []);
});

test('the faces of a mesh between two definitions of a material get the last definition, as the base gives them (restored, owner\'s decision, defect 776 withdrawn)', () => {
  // base Max3DSLoader.js:524 kept the last definition of a name in `materials` and :379-380 gave the faces `appearances [firstMaterial.name]`: the second definition's blue; Java gives the default material
  // (the case's Java scene). The owner: use what the file provides
  const outcome = loadCase('materials-redefined');
  assert.deepEqual(outcome.thrown, []);
  assert.equal(shapeCount(lines(outcome)), shapeCount(javaLines('materials-redefined')));
  assert.notDeepEqual(unmatchedShapes(lines(outcome), javaLines('materials-redefined')), []);
  assert.match(lines(outcome).join('\n'), /diffuse=0\.0 0\.0 1\.0/);
  assert.doesNotMatch(javaLines('materials-redefined').join('\n'), /diffuse=0\.0 0\.0 1\.0/);
  // the same for the faces of the first mesh of materials-names, which refer to the first of its two "constructor" materials (red): they are blue, the last one's, and the others are as Java's
  const names = lines(loadCase('materials-names')).join('\n');
  assert.match(names, /diffuse=0\.0 0\.0 1\.0/);
  assert.doesNotMatch(names, /diffuse=1\.0 0\.0 0\.0/);
});

test('the normals of a mesh are computed in float as Java computes them (defect 757)', () => {
  // Java: Vector3f arithmetic, base Max3DSLoader.js computed them in doubles: -0.22704612 0.9470481 where Java's floats are -0.2270461 0.94704807
  const triangle = '0.0 0.0 0.0 | 0.0 0.0 1.0 | - ;; 10.0 0.0 0.0 | -0.2270461 -0.2270461 0.94704807 | - ;; 0.0 10.0 0.0 | -0.2270461 -0.2270461 0.94704807 | -';
  assert.ok(lines(loadCase('smoothing-none')).some((line) => line.trim() === triangle));
});

test('of two nodes with the same id of the key framer, the last one is the parent of the nodes that name it, as in Java (defect 758)', () => {
  // base Max3DSLoader.js:640-700 searched the ids from the first: the node "c" (parent 5) hung under the first of the two nodes of id 5
  const outcome = loadCase('keyframer-duplicate-ids');
  assert.deepEqual(skeleton(lines(outcome)), skeleton(javaLines('keyframer-duplicate-ids')));
  const indent = (translation) => {
    const line = lines(outcome).find((one) => one.includes(translation));
    return line.length - line.trimStart().length;
  };
  // the node c (translated by 30 in z) hangs under the node b (translated by 20 in y), which is the last of the two nodes of id 5
  assert.ok(indent('0.0 0.0 1.0 30.0') > indent('0.0 1.0 0.0 20.0'));
});

test('the transforms of the nodes are multiplied in doubles as Java3D does, then stored in floats (defect 759)', () => {
  // Java3D's Transform3D is double: the key framer's chain of rotation, scale and translation gives -6.3868833 where base Max3DSLoader.js (mat4 in float) gave -6.3868837
  const outcome = loadCase('keyframer');
  assert.ok(lines(outcome).some((line) => line.trim().startsWith('TransformGroup 1.7551651 0.9588511 0.0 -6.3868833 -0.9588511 1.7551651 0.0 1.6522068 ')));
});

test('a face with a vertex index past the vertices is dropped, a mesh left with no face or no vertex builds nothing, and the rest of the file loads, where Java refuses the file (owner-ruled, P5-T5b-7, defects 760 and 799)', () => {
  // base Max3DSLoader.js created the shapes in a timer: a mesh without vertices (TypeError on null) or with a face index past them (TypeError on undefined) escaped it, and the loader's queue
  // stayed busy (a hang, defect 760, fixed); Java throws IncorrectFormat3DException and the whole file is refused (the `!` lines of the cases)
  for (const name of ['mesh-no-vertices', 'mesh-vertex-out-of-range']) {
    const outcome = loadCase(name);
    assert.deepEqual(outcome.thrown, [], name);
    assert.equal(outcome.calls.join(), 'modelLoaded', name);
    assert.equal(shapeCount(lines(outcome)), 0, name);
    assert.ok(javaLines(name).some((line) => line.trim().startsWith('!')), name);
  }
  const triangle = [[0, 0, 0], [10, 0, 0], [0, 10, 0]];
  const outcome = loadWith(modelPage(), 'Max3DSLoader', archiveOfCase({
    'model.3ds': file(editor(mesh('part', { vertices: triangle, faces: [[0, 1, 2], [0, 1, 9]] }), mesh('novertices', { faces: [[0, 1, 2]] }), mesh('allbad', { vertices: triangle, faces: [[0, 1, 7]] }),
      mesh('good', { vertices: triangle, faces: [[0, 1, 2]] }))),
  }));
  assert.equal(outcome.calls.join(), 'modelLoaded');
  // "part" keeps its good face, "good" is built, the others give no shape
  assert.equal(shapeCount(lines(outcome)), 2);
  const clean = loadWith(modelPage(), 'Max3DSLoader', archiveOfCase({ 'model.3ds': file(editor(mesh('part', { vertices: triangle, faces: [[0, 1, 2]] }), mesh('good', { vertices: triangle, faces: [[0, 1, 2]] }))) }));
  assert.deepEqual(unmatchedShapes(lines(outcome), lines(clean)), []);
});

test('a face with an index past the texture coordinates of its mesh, read with the vertex indices, keeps its shape without them (owner-ruled, P5-T5b-10, defect 801)', () => {
  const square = [[0, 0, 0], [10, 0, 0], [0, 10, 0], [10, 10, 0]];
  const uvs = [[0, 0], [1, 0], [0, 1]];
  const short = loadWith(modelPage(), 'Max3DSLoader', archiveOfCase({ 'model.3ds': file(editor(mesh('m', { vertices: square, faces: [[0, 1, 2], [1, 2, 3]], uvs }))) }));
  assert.equal(short.calls.join(), 'modelLoaded');
  assert.doesNotMatch(short.scene, /\?/);
  // two shapes of the mesh, the first with its texture coordinates, whatever the order of the faces in the file
  const uvLines = (outcome) => [...outcome.scene.matchAll(/textureCoordinateIndices (.*)\n/g)].map((match) => match[1]);
  assert.deepEqual([...short.scene.matchAll(/triangles (\d+)\n/g)].map((match) => match[1]), ['1', '1']);
  assert.deepEqual(uvLines(short), ['0 1 2', '-']);
  const reversed = loadWith(modelPage(), 'Max3DSLoader', archiveOfCase({ 'model.3ds': file(editor(mesh('m', { vertices: square, faces: [[1, 2, 3], [0, 1, 2], [2, 1, 3]], uvs }))) }));
  assert.deepEqual([...reversed.scene.matchAll(/triangles (\d+)\n/g)].map((match) => match[1]), ['1', '2']);
  assert.deepEqual(uvLines(reversed), ['0 1 2', '-']);
  // a mapping chunk with no coordinate is no mapping: the mesh is the one of a file without the chunk (the first form of 801 dropped every face, where the base drew them)
  const faces = [[0, 1, 2], [1, 2, 3]];
  const empty = loadWith(modelPage(), 'Max3DSLoader', archiveOfCase({ 'model.3ds': file(editor(mesh('m', { vertices: square, faces, uvs: [] }))) }));
  const none = loadWith(modelPage(), 'Max3DSLoader', archiveOfCase({ 'model.3ds': file(editor(mesh('m', { vertices: square, faces }))) }));
  assert.match(empty.scene, /triangles 2\n/);
  assert.equal(empty.scene, none.scene);
});

test('the synchronous parse of a content gives the scene, or the empty scene when the content is wrong', () => {
  const page = modelPage();
  const loader = new page.Max3DSLoader();
  const progress = [];
  const parse = (content) => loader.parseEntryScene(content, 'm.3ds', null, { appearances: new Map() }, null, (step, name, value) => progress.push(`${step} ${value}`));
  const content = (name) => MAX3DS_CASES[name]['model.3ds'].toString('binary');
  assert.equal(parse(content('keyframer')).children.length, 1);
  assert.deepEqual(progress.slice(0, 4), ['PARSING_MODEL 0', 'PARSING_MODEL 1', 'BUILDING_MODEL 0', 'BUILDING_MODEL 1'].map((text) => text.replace('PARSING_MODEL', String(page.ModelLoader.PARSING_MODEL)).replace('BUILDING_MODEL', String(page.ModelLoader.BUILDING_MODEL))));
  assert.equal(parse('MM').children.length, 0);
});

test('an observer of the progression that throws while the shapes are built gives the empty scene, never a hang (P5-T5b)', () => {
  const page = modelPage();
  const loader = new page.Max3DSLoader();
  let thrown = false;
  const scenes = [];
  loader.parseEntryScene(MAX3DS_CASES.keyframer['model.3ds'].toString('binary'), 'm.3ds', null, { appearances: new Map() }, (scene) => scenes.push(scene), (step) => {
    if (step === page.ModelLoader.BUILDING_MODEL && !thrown) {
      thrown = true;
      throw new Error('the observer refuses');
    }
  });
  while (page.timers.length > 0) {
    page.timers.shift()[0]();
  }
  assert.equal(scenes.length, 1);
  assert.equal(scenes[0].children.length, 0);
});

test('a model with many meshes is built in steps of about ten milliseconds (the clock of the page jumps 20 ms at each reading)', () => {
  const page = modelPage();
  let now = 0;
  page.__tick = () => (now += 20);
  vm.runInContext('Date.now = __tick', page);
  const outcome = loadWith(page, 'Max3DSLoader', CASES.find((one) => one.name === '3ds-keyframer').bytes);
  assert.deepEqual(outcome.thrown, []);
  assert.equal(outcome.calls.join(), 'modelLoaded');
  assert.equal(shapeCount(lines(outcome)), shapeCount(javaLines('keyframer')));
  assert.deepEqual(unmatchedShapes(lines(outcome), javaLines('keyframer')), []);
});

test('a file cut anywhere gives a scene or the empty one, never an exception', () => {
  for (const name of ['materials', 'keyframer']) {
    const bytes = MAX3DS_CASES[name]['model.3ds'];
    for (let length = 0; length < bytes.length; length += 7) {
      const outcome = loadWith(modelPage(), 'Max3DSLoader', archiveOfCase({ 'model.3ds': bytes.subarray(0, length), 'tex.png': MAX3DS_CASES[name]['tex.png'] ?? '' }));
      assert.deepEqual(outcome.thrown, [], `${name} cut at ${length}`);
      assert.equal(outcome.calls.join(), 'modelLoaded', `${name} cut at ${length}`);
    }
  }
});

test('of the two forms of a colour, the linear one wins over the plain one, whatever their order, in bytes and in floats', () => {
  const bytes = (...values) => Buffer.from(values);
  const plain = [chunk(ID.COLOR_24, bytes(255, 0, 0)), chunk(ID.COLOR_FLOAT, f32(1, 0, 0))];
  const linear = [chunk(ID.LINEAR_24, bytes(0, 0, 255)), chunk(ID.LINEAR_FLOAT, f32(0, 0, 1))];
  const diffuseOf = (...forms) => {
    const model = file(editor(material('m', chunk(ID.DIFFUSE, ...forms)),
      mesh('one', { vertices: [[0, 0, 0], [10, 0, 0], [0, 10, 0]], faces: [[0, 1, 2]], groups: [['m', [0]]] })));
    const outcome = loadWith(modelPage(), 'Max3DSLoader', archiveOfCase({ 'model.3ds': model }));
    return / diffuse=(\S+ \S+ \S+) /.exec(outcome.scene)[1];
  };
  for (const one of plain) {
    assert.equal(diffuseOf(one), '1.0 0.0 0.0');
    for (const other of linear) {
      assert.equal(diffuseOf(one, other), '0.0 0.0 1.0');
      assert.equal(diffuseOf(other, one), '0.0 0.0 1.0');
    }
  }
});

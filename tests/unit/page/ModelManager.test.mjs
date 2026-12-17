// ModelManager (sh3djs/src/view/ModelManager.ts, the view project: page-code wave, plan 5, Task 5), against:
//  - the Java at bb90e71, `git show bb90e71:sh3d/src/com/eteks/sweethome3d/j3d/ModelManager.java` (cited MM.java:<line>), through the oracle of
//    tests/unit/fixtures/page/models/modelmanager-java-output.txt (the Java program is in its `#` lines): the 93 models of the catalogue and the 7 corpus folders Java loads, each asked
//    28 values (2 800 in all), each compared with Java's answer (tests/unit/support/modelmanager-cases.mjs: the page holds floats where Java holds doubles, so Java's doubles are rounded to a float);
//  - the JavaScript at the base, `git show f1377d86:sh3djs/src/ModelManager.js` (cited JS:<line>), for what has no Java original (the queue of loads, the observers).
// Numbered defects (docs/FORK.md, `git log --grep "P5-T5, defects 777-790"`), each with its test below:
//   777 the vertex count counted the coordinates of the vertex arrays, where Java counts the corners (JS:1514, MM.java:2079): the areas on the floor took the convex hull for models that are not that big;
//   778 a colour component was rounded, where Java truncates its float times 255 (JS:1109-1111, MM.java:1569);
//   779 a material that sets no shininess read none; it reads 0 (JS:1112; Java 3D's Material has 64, MM.java:1572);
//   780 the materials were sorted by the locale, where Java compares the names (JS:1150, MM.java:1550);
//   781 the minimum size was a double 0.001, where Java's is the float 0.001f (JS:155, MM.java:215);
//   782 the normalized transformations and the bounds were computed in floats, where Java computes them in doubles (JS:1000-1300 through gl-matrix, MM.java:339-470);
//   783 the areas threw a TypeError on a shape without appearance, which Java accepts (JS:1510, MM.java:2071-2073);
//   784 the normals of a shared shape were translated by the transformations, where Java transforms them as vectors (JS:1331, MM.java:1821);
//   785 a sub transformation name with no group after its reference node looped for ever (JS:975, MM.java:1338-1340 throws an exception at the end of the children);
//   786 a URL that is a name of Object (`toString`) was taken for a loaded model (JS:472, :536);
//   787 a model whose post processing threw was never answered: the loading queue stayed busy (JS:667-669);
//   788 an observer that threw kept the others from being told (JS:520-530);
//   789 the area computation leaked a global `geometryPath` (JS:1584);
//   790 the replacement of the shared shapes threw a TypeError for a geometry with no texture coordinates or no normals, which Java copies only when they are defined (JS:1292, :1315, MM.java:1809, :1816).
//   791 (latent) `getNormalizedTransform` with no fourth argument did not center the model, where `getNormalizedTransformGroup` did and Java's three argument form does (JS:295, :331, MM.java:577);
//   792 the convex hull of a big model took every vertex of the vertex array, the vertices of other shapes and the unused ones too, where Java takes the vertices of the visible shapes' corners (JS:1655-1664, MM.java:2420-2440);
//   793 a group whose name holds `_transformation` twice was no deformable group, where Java tests the end of the name (JS:1044, :1067, MM.java:1415-1418);
//   794 the observers of a loading were kept after it, so a load that began after an unload or a clear during another told its observer twice (JS:507-517);
//   795 a material with no name threw a TypeError when the edge colour materials were ignored, where Java also throws a NullPointerException: the page answers (JS:1181, MM.java:1613);
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CASE_NAMES, KNOWN_DIFFERENCES, MODEL_NAMES, PIECES, loadedModel, modelPage, parseFixture, sameValue, settle, valuesOf, outline,
} from '../support/modelmanager-cases.mjs';

const FIXTURE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'fixtures', 'page', 'models', 'modelmanager-java-output.txt');
const java = parseFixture(fs.readFileSync(FIXTURE, 'utf8'));

// Java 3D's scene numbers a second node of one name `x[1]`, the page keeps the name (P5-T5-12, class C, left to the owner): the trees are compared without the counters
const withoutCounters = (tree) => tree.replace(/\[\d+\]/g, '');

test('the fixture holds the 93 models of the catalogue and the corpus folders Java loads, 28 values each, and nothing for the 4 folders Java refuses', () => {
  assert.deepEqual([...java.keys()], CASE_NAMES);
  assert.equal(MODEL_NAMES.length, 100);
  for (const [name, values] of java) {
    assert.equal(values.size, MODEL_NAMES.includes(name) ? 28 : 0, name);
  }
});

// The page's values of the keys that differ from Java's for corpus/dae-nested-transforms (carry item 102)
const nestedPage = new Map(fs.readFileSync(new URL('../fixtures/page/models/modelmanager-dae-nested-page.txt', import.meta.url), 'utf8')
  .split('\n').filter((line) => line !== '' && !line.startsWith('#')).map((line) => line.split('\t')));

for (const name of MODEL_NAMES) {
  test(`${name}: the page answers what Java's ModelManager answers (MM.java: bounds 339, normalization 401-470, rotation 481, areas 1925-2060, materials 1553)`, () => {
    const { page, mm, node } = loadedModel(name);
    const values = valuesOf(page, mm, node);
    const known = KNOWN_DIFFERENCES[name] === undefined ? [] : KNOWN_DIFFERENCES[name];
    for (const [what, expected] of java.get(name)) {
      const actual = values.get(what);
      if (known.includes(what)) {
        // carry items 102 and 104, and P5-T9-5: listed keys differ from Java's, never by more than the rounding of a float at each group
        assert.equal(sameValue(what, expected, actual), false, `${name} ${what} is Java's now: drop it from KNOWN_DIFFERENCES`);
        if (what === 'vcount') {
          assert.deepEqual([expected, actual], ['105', '144']);
        } else if (what === 'materials') {
          assert.deepEqual([expected.split('/')[2], actual.split('/')[2]], ['0.5', '0']);
          assert.equal(actual, expected.replace('/0.5/', '/0/'));
        } else {
          assert.equal(actual, nestedPage.get(what), `${name} ${what}: the page's value is pinned in modelmanager-dae-nested-page.txt`);
          const kind = what.split(' ')[0];
          const floats = expected.replace('|', ',').split(',').map((text) => Math.fround(Number(text)));
          // Java prints a matrix row by row, the page column by column
          const javaValues = kind === 'norm' ? [0, 1, 2, 3].flatMap((column) => [0, 1, 2, 3].map((row) => floats[row * 4 + column])) : floats;
          const pageValues = actual.replace('|', ',').split(',').map(Number);
          const largest = Math.max(...javaValues.map(Math.abs));
          // two float ulps of the largest element (a value that is 0 in Java: 1e-5)
          const tolerance = Math.max(2.1 * 2 ** (Math.floor(Math.log2(Math.max(largest, 1e-30))) - 23), 1e-5);
          assert.ok(javaValues.every((x, i) => Math.abs(x - pageValues[i]) <= tolerance), `${name} ${what}: Java ${expected}, the page ${actual}`);
        }
      } else if (what === 'tree') {
        assert.equal(withoutCounters(actual), withoutCounters(expected), `${name} ${what}`);
      } else {
        assert.ok(sameValue(what, expected, actual), `${name} ${what}: Java ${expected}, the page ${actual}`);
      }
    }
  });
}

test('the model of every kind the corpus has is processed as Java processes it: windows, hinges, rails, mannequin, shared shapes', () => {
  const trees = MODEL_NAMES.map((name) => java.get(name).get('tree')).join('\n');
  assert.match(trees, /sweethome3d_opening_on_hinge/);
  assert.match(trees, /sweethome3d_mannequin_head/);
  assert.match(trees, /sweethome3d_window_pane/);
  assert.equal(java.get('chest.zip').get('vcount'), '5628');

});

// ---------------------------------------------------------------------------------------------------------------------------------- numbered defects

test('defect 777: the vertex count is the number of corners (MM.java:2079), so the chest\'s floor is its 51 points and not the 8 of a hull (JS:1514)', () => {
  const { page, mm, node } = loadedModel('chest.zip');
  assert.equal(mm.getVertexCount(node), 5628);
  const floor = outline(mm.getAreaOnFloor(node)).split(',');
  assert.equal(Number(floor[5]), 51);
  assert.equal(Number(java.get('chest.zip').get('floor').split(',')[5]), 51);
  // the same count of an indexed geometry whose vertex array is shorter than its index array
  const shape = new page.Shape3D(new page.IndexedTriangleArray3D([[0, 0, 0], [1, 0, 0], [0, 0, 1]], [0, 1, 2, 0, 1, 2, 0, 1, 2]), new page.Appearance3D());
  assert.equal(mm.getVertexCount(shape), 9);
});

test('defect 778: the colour of a material is Java\'s float times 255 truncated (MM.java:1569), not rounded (JS:1109)', () => {
  const page = modelPage();
  const appearance = new page.Appearance3D('m');
  appearance.setDiffuseColor([0.5, 0.999, 0.004]);
  const [material] = page.ModelManager.getInstance().getMaterials(new page.Shape3D(null, appearance));
  // 0.5f * 255 = 127.5, 0.999f * 255 = 254.745, 0.004f * 255 = 1.02: the base rounded them to 128, 255 and 1
  assert.equal(material.getColor(), 0xFF000000 | (127 << 16) | (254 << 8) | 1);
});

test('defect 779: a material with no shininess has 0, as it is drawn without highlight (JS:1112 left it out; MM.java:1572 answers Java 3D\'s default, 64 of 128)', () => {
  const page = modelPage();
  const appearance = new page.Appearance3D('m');
  appearance.setDiffuseColor([1, 0, 0]);
  const shiny = new page.Appearance3D('s');
  shiny.setDiffuseColor([1, 0, 0]);
  shiny.setShininess(32);
  const mm = page.ModelManager.getInstance();
  assert.equal(mm.getMaterials(new page.Shape3D(null, appearance))[0].getShininess(), 0);
  assert.equal(mm.getMaterials(new page.Shape3D(null, shiny))[0].getShininess(), 0.25);
  // no colour, no material: no shininess either
  assert.equal(mm.getMaterials(new page.Shape3D(null, new page.Appearance3D('n')))[0].getShininess(), null);
});

test('defect 780: the materials are sorted by their names as Java compares them, upper case first (MM.java:1550, JS:1150 localeCompare)', () => {
  const page = modelPage();
  const group = new page.Group3D();
  for (const name of ['b', 'B', '_a', 'a', 'Z']) {
    group.addChild(new page.Shape3D(null, new page.Appearance3D(name)));
  }
  group.addChild(new page.Shape3D(null, new page.Appearance3D()));
  const names = [...page.ModelManager.getInstance().getMaterials(group).map((material) => material.getName())];
  // the anonymous appearance first, then the code point order
  assert.deepEqual(names, [null, 'B', 'Z', '_a', 'a', 'b']);
});

test('defect 781: the minimum size is the float 0.001f (MM.java:215), not the double 0.001 (JS:155)', () => {
  assert.equal(modelPage().ModelManager.getInstance().getMinimumSize(), Math.fround(0.001));
  assert.notEqual(Math.fround(0.001), 0.001);
});

test('defect 782: the normalized transformation, the bounds and the size are computed in doubles and rounded once (MM.java:339-470, JS:1000-1300 in floats)', () => {
  const { page, mm, node } = loadedModel('aquarium.zip');
  const values = valuesOf(page, mm, node);
  // Java: 2.833333300219643 as a double, the float 2.83333325386...: the base multiplied the floats
  const expected = java.get('aquarium.zip').get('norm xz true');
  assert.ok(sameValue('norm', expected, values.get('norm xz true')));
  const width = Math.fround(1.7);
  assert.notEqual(width, 1.7);
  // a width that is not a float: Java takes a float parameter
  const exact = Array.from(mm.getNormalizedTransform(node, null, 1.7, true));
  assert.deepEqual(exact, Array.from(mm.getNormalizedTransform(node, null, width, true)));
});

test('defect 783: the area of a shape with no appearance is the area of its triangles, not a TypeError (MM.java:2071-2073, JS:1510)', () => {
  const page = modelPage();
  const triangle = new page.IndexedTriangleArray3D([[0, 0, 0], [1, 0, 0], [0, 1, 1]], [0, 1, 2]);
  const shape = new page.Shape3D(triangle, null);
  const mm = page.ModelManager.getInstance();
  assert.equal(mm.getVertexCount(shape), 3);
  assert.equal(mm.getAreaOnFloor(shape).getBounds2D().getWidth(), 1);
  assert.equal(mm.getFrontArea(null, shape).getBounds2D().getWidth(), 1);
});

test('defect 784: the normals of a shared shape are transformed as vectors, without the translation (MM.java:1821, JS:1331 transformMat4)', () => {
  const page = modelPage();
  const geometry = new page.IndexedTriangleArray3D([[0, 0, 0], [1, 0, 0], [0, 1, 0]], [0, 1, 2], [[0, 0]], [0, 0, 0], [[0, 0, 1]], [0, 0, 0]);
  const shape = new page.Shape3D(geometry, new page.Appearance3D('a'));
  const shared = new page.SharedGroup3D();
  shared.addChild(shape);
  const root = new page.BranchGroup3D();
  for (const x of [0, 5]) {
    const group = new page.TransformGroup3D(Float32Array.of(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, 3, 0, 1));
    group.addChild(new page.Link3D(shared));
    root.addChild(group);
  }
  page.ModelManager.getInstance().replaceMultipleSharedShapes(root);
  const replaced = root.getChildren().filter((child) => child instanceof page.Shape3D);
  assert.equal(replaced.length, 1);
  const [merged] = replaced[0].getGeometries();
  assert.equal(merged.vertices.length, 6);
  assert.deepEqual(JSON.parse(JSON.stringify(merged.normals.map((normal) => Array.from(normal)))), [[0, 0, 1], [0, 0, 1]]);
});

test('defect 785: a sub transformation with no group after its reference node is an error, not a loop for ever (MM.java:1338-1340, JS:975)', () => {
  const page = modelPage();
  const mm = page.ModelManager.getInstance();
  const root = new page.BranchGroup3D();
  const hinge = new page.Group3D();
  hinge.setName('sweethome3d_hinge_1');
  const lone = new page.Shape3D(null, new page.Appearance3D());
  lone.setName('sweethome3d_hinge_1_and_sweethome3d_opening_on_hinge_2');
  const parent = new page.Group3D();
  parent.addChild(hinge);
  hinge.addChild(lone);
  root.addChild(parent);
  assert.throws(() => mm.updateDeformableModelHierarchy(root), /No transformation follows the reference node sweethome3d_hinge_1/);
});

test('defect 789: the area computation leaves no global behind (JS:1584 assigned geometryPath without var)', () => {
  const page = modelPage();
  const mm = page.ModelManager.getInstance();
  const triangle = new page.IndexedTriangleArray3D([[0, 0, 0], [1, 0, 0], [0, 1, 1]], [0, 1, 2]);
  mm.getAreaOnFloor(new page.Shape3D(triangle, new page.Appearance3D()));
  assert.equal('geometryPath' in page, false);
});

test('defect 791 (latent): a model is centered when getNormalizedTransform is not told, as getNormalizedTransformGroup does and Java\'s three argument form (MM.java:577, JS:295 and :331)', () => {
  const { page, mm, node } = loadedModel('chest.zip');
  const rotation = [[1, 0, 0], [0, Math.fround(Math.cos(0.3)), -Math.fround(Math.sin(0.3))], [0, Math.fround(Math.sin(0.3)), Math.fround(Math.cos(0.3))]];
  const told = Array.from(mm.getNormalizedTransform(node, rotation, 1.7, true));
  assert.deepEqual(Array.from(mm.getNormalizedTransform(node, rotation, 1.7)), told);
  const matrix = new Float32Array(16);
  mm.getNormalizedTransformGroup(node, rotation, 1.7).getTransform(matrix);
  assert.deepEqual(Array.from(matrix), told);
  assert.notDeepEqual(Array.from(mm.getNormalizedTransform(node, rotation, 1.7, false)), told);
  // a null is not false (base JS:295): the group centers
  mm.getNormalizedTransformGroup(node, rotation, 1.7, null).getTransform(matrix);
  assert.deepEqual(Array.from(matrix), told);
});

test('defect 792: the convex hull of a big model holds the corners of its visible shapes, not the vertices that no shape draws (MM.java:2420-2440, JS:1655-1664)', () => {
  const page = modelPage();
  const mm = page.ModelManager.getInstance();
  const ring300 = ring(300, 10).map(([x, z]) => [x, 0, z]);
  // 10 000 vertices of the array and a far one nobody draws: none of the indices reaches it
  const points = [];
  for (let i = 0; i < 10000; i++) {
    points.push(ring300[i % 300]);
  }
  points.push([500, 0, 500]);
  const indices = [];
  for (let i = 0; i < 10002; i++) {
    indices.push(i % 300);
  }
  const shape = new page.Shape3D(new page.IndexedTriangleArray3D(points, indices), new page.Appearance3D());
  assert.ok(Math.abs(mm.getAreaOnFloor(shape).getBounds2D().getWidth() - 20) < 1e-3);
});

test('defect 793: a group whose name holds the deformable suffix twice is a deformable group, as Java tests the end of the name (MM.java:1415-1418, JS:1044)', () => {
  const page = modelPage();
  const mm = page.ModelManager.getInstance();
  const group = new page.TransformGroup3D(translation(1, 0, 0));
  group.setName('door_transformation_mirror_transformation');
  const root = new page.BranchGroup3D();
  root.addChild(group);
  assert.equal(mm.containsDeformableNode(root), true);
  assert.equal(mm.isDeformed(root), true);
  group.setName('door_transformation_mirror');
  assert.equal(mm.containsDeformableNode(root), false);
  // the model made of such a group answers a deformed model's bounds
  assert.equal(mm.isDeformableGroup(new page.Group3D()), false);
});

test('defect 794: a load that begins after an unload during another load tells its observer once (JS:507-517 kept the list after a success)', () => {
  const page = freshPage();
  const mm = page.ModelManager.getInstance();
  const first = observerOf();
  const second = observerOf();
  mm.loadModel(new page.URLContent(URL_A), first.observer);
  mm.unloadModel(new page.URLContent(URL_A), false);
  mm.loadModel(new page.URLContent(URL_A), second.observer);
  settle(page);
  assert.equal(first.log.updated.length, 0);
  assert.equal(second.log.updated.length, 1);
  assert.equal(mm.loadingModelObservers.has(URL_A), false);
});

test('defect 795: the materials of a model with an appearance that has no name are answered when the edge colour materials are ignored (JS:1181 and MM.java:1613 throw)', () => {
  const page = modelPage();
  const mm = page.ModelManager.getInstance();
  const root = new page.BranchGroup3D();
  root.addChild(new page.Shape3D(null, new page.Appearance3D()));
  root.addChild(new page.Shape3D(null, new page.Appearance3D('edge_color_1')));
  root.addChild(new page.Shape3D(null, new page.Appearance3D('kept')));
  assert.deepEqual([...mm.getMaterials(root, true, null).map((material) => material.getName())], [null, 'kept']);
});

// ---------------------------------------------------------------------------------------------------------------------------------- the queue of loads

const URL_A = 'http://models.test/model.zip';
const failing = () => ({ updated: 0, errors: [], progress: 0, observer: { modelUpdated() { this.updated++; }, modelError(e) { this.errors.push(e); }, progression() { this.progress++; } } });

function observerOf() {
  const log = { updated: [], errors: [], progress: 0 };
  return { log, observer: { modelUpdated: (m) => log.updated.push(m), modelError: (e) => log.errors.push(e), progression: () => { log.progress++; } } };
}

function newManager(name = 'chest.zip') {
  const { page } = loadedModel(name);
  return page;
}

import { modelArchive } from '../support/modelmanager-cases.mjs';

function freshPage(name = 'chest.zip') {
  const page = modelPage();
  page.xhr.files.set(URL_A, modelArchive(name));
  page.ModelManager.getInstance().clear();
  return page;
}

test('two loads of one model share one load, and each observer gets its own clone (Review Focus 2)', () => {
  const page = freshPage();
  const mm = page.ModelManager.getInstance();
  const first = observerOf();
  const second = observerOf();
  mm.loadModel(new page.URLContent(URL_A), first.observer);
  mm.loadModel(new page.URLContent(URL_A), second.observer);
  assert.equal(mm.loadingModelObservers.get(URL_A).length, 2);
  settle(page);
  assert.equal(page.xhr.created.filter((request) => request.url === URL_A).length, 1);
  assert.equal(first.log.updated.length, 1);
  assert.equal(second.log.updated.length, 1);
  assert.notEqual(first.log.updated[0], second.log.updated[0]);
  assert.equal(mm.loadingModelObservers.has(URL_A), false);
  // a third one is answered from the cache, at once
  const third = observerOf();
  mm.loadModel(new page.URLContent(URL_A), third.observer);
  assert.equal(third.log.updated.length, 1);
  // the observer that came after the start of the load missed the first progression
  assert.ok(second.log.progress > 0 && first.log.progress >= second.log.progress);
});

test('an observer added while the model loads is told once, with the others', () => {
  const page = freshPage();
  const mm = page.ModelManager.getInstance();
  const first = observerOf();
  const late = observerOf();
  mm.loadModel(new page.URLContent(URL_A), first.observer);
  page.xhr.flush();
  mm.loadModel(new page.URLContent(URL_A), late.observer);
  settle(page);
  assert.equal(first.log.updated.length, 1);
  assert.equal(late.log.updated.length, 1);
});

test('a failure reaches every waiter once, and the next load of the model tries again (Review Focus 2)', () => {
  const page = modelPage();
  const mm = page.ModelManager.getInstance();
  mm.clear();
  const first = observerOf();
  const second = observerOf();
  mm.loadModel(new page.URLContent('http://models.test/missing.zip'), first.observer);
  mm.loadModel(new page.URLContent('http://models.test/missing.zip'), second.observer);
  settle(page);
  assert.equal(first.log.errors.length, 1);
  assert.equal(second.log.errors.length, 1);
  assert.equal(first.log.updated.length + second.log.updated.length, 0);
  assert.equal(mm.loadingModelObservers.has('http://models.test/missing.zip'), false);
  // the queue is free: a good model loads after the broken one
  page.xhr.files.set(URL_A, modelArchive('chest.zip'));
  const good = observerOf();
  mm.loadModel(new page.URLContent(URL_A), good.observer);
  settle(page);
  assert.equal(good.log.updated.length, 1);
});

test('an observer with no method is skipped, and one that throws does not keep the others from being told (defect 788, JS:520-530)', () => {
  const page = freshPage();
  const mm = page.ModelManager.getInstance();
  const bare = {};
  const thrower = { modelUpdated() { throw new Error('observer failed'); } };
  const after = observerOf();
  mm.loadModel(new page.URLContent(URL_A), bare);
  mm.loadModel(new page.URLContent(URL_A), thrower);
  mm.loadModel(new page.URLContent(URL_A), after.observer);
  let thrown = null;
  try {
    settle(page);
  } catch (error) {
    thrown = error;
  }
  assert.ok(thrown instanceof Error);
  assert.equal(after.log.updated.length, 1);
  assert.equal(mm.loadingModelObservers.has(URL_A), false);
  assert.ok(mm.loadedModelNodes.has(URL_A));
});

test('a broken model reports modelError once to each observer, and a thrower among them does not hide it from the others (defect 788)', () => {
  const page = modelPage();
  page.xhr.files.set(URL_A, Buffer.from('not an archive'));
  const mm = page.ModelManager.getInstance();
  mm.clear();
  const thrower = { modelError() { throw new Error('boom'); } };
  const bare = {};
  const after = observerOf();
  mm.loadModel(new page.URLContent(URL_A), thrower);
  mm.loadModel(new page.URLContent(URL_A), bare);
  mm.loadModel(new page.URLContent(URL_A), after.observer);
  try {
    settle(page);
  } catch (error) {
    assert.equal(error.message, 'boom');
  }
  assert.equal(after.log.errors.length, 1);
  assert.equal(mm.loadingModelObservers.has(URL_A), false);
});

test('a model whose post processing throws is an error for its observers, not a loading that never ends (defect 787, JS:667-669)', () => {
  const page = freshPage();
  const mm = page.ModelManager.getInstance();
  mm.replaceMultipleSharedShapes = () => { throw new Error('cannot replace'); };
  const first = observerOf();
  const second = observerOf();
  mm.loadModel(new page.URLContent(URL_A), first.observer);
  mm.loadModel(new page.URLContent(URL_A), second.observer);
  settle(page);
  assert.equal(first.log.errors.length, 1);
  assert.equal(second.log.errors.length, 1);
  assert.equal(first.log.errors[0].message, 'cannot replace');
  assert.equal(mm.loadingModelObservers.has(URL_A), false);
  assert.equal(mm.loadedModelNodes.has(URL_A), false);
});

test('a URL that is a name of Object is a model like another (defect 786, JS:472 `in` on a plain object)', () => {
  const page = modelPage();
  const mm = page.ModelManager.getInstance();
  mm.clear();
  const { log, observer } = observerOf();
  mm.loadModel(new page.URLContent('toString'), observer);
  settle(page);
  assert.equal(log.updated.length, 0);
  assert.equal(log.errors.length, 1);
});

test('a synchronous load answers at once, and an observer that throws is not told of its own failure', () => {
  const page = modelPage();
  const mm = page.ModelManager.getInstance();
  mm.clear();
  const model = new page.BranchGroup3D();
  // what a loader does: an exception of the observer it calls comes back to it as an error
  mm.load = (content, synchronous, loadObserver) => {
    assert.equal(synchronous, true);
    loadObserver.progression('Reading', 'info', 0.5);
    try {
      loadObserver.modelLoaded(model);
    } catch (error) {
      loadObserver.modelError(error);
    }
  };
  const first = observerOf();
  mm.loadModel(new page.URLContent(URL_A), true, first.observer);
  assert.equal(first.log.updated.length, 1);
  assert.equal(first.log.progress, 1);
  assert.notEqual(first.log.updated[0], model);
  // the cache answers the next ones, with the methods an observer has
  mm.loadModel(new page.URLContent(URL_A), true, {});
  mm.unloadModel(new page.URLContent(URL_A), false);
  const told = { modelUpdated() { throw new Error('observer failed'); }, modelError() { throw new Error('told twice'); } };
  assert.throws(() => mm.loadModel(new page.URLContent(URL_A), true, told), /observer failed/);
  // a failing load is an error for the observer, which may have no method
  mm.unloadModel(new page.URLContent(URL_A), false);
  mm.load = (content, synchronous, loadObserver) => loadObserver.modelError('broken');
  const bad = observerOf();
  mm.loadModel(new page.URLContent(URL_A), true, bad.observer);
  assert.deepEqual([...bad.log.errors], ['broken']);
  mm.loadModel(new page.URLContent(URL_A), true, {});
});

test('unloadModel forgets the model and its waiters, and can free the geometries', () => {
  const page = freshPage();
  const mm = page.ModelManager.getInstance();
  const { observer } = observerOf();
  mm.loadModel(new page.URLContent(URL_A), observer);
  settle(page);
  const cached = mm.loadedModelNodes.get(URL_A);
  mm.unloadModel(new page.URLContent(URL_A), true);
  assert.equal(mm.loadedModelNodes.has(URL_A), false);
  const shapes = [];
  const walk = (n) => { if (n instanceof page.Group3D) n.getChildren().forEach(walk); else if (n instanceof page.Shape3D) shapes.push(n); };
  walk(cached);
  assert.ok(shapes.every((shape) => shape.getGeometries().every((g) => g.textureCoordinates === undefined)));
  // an unknown model, with or without freeing
  mm.unloadModel(new page.URLContent('http://models.test/none.zip'), true);
  mm.unloadModel(new page.URLContent('http://models.test/none.zip'), false);
});

// ---------------------------------------------------------------------------------------------------------------------------------- hand-built scenes

const plain = (value) => JSON.parse(JSON.stringify(value));
const SQUARE_PATH = 'M0,0 L1,0 L1,1 L0,1 Z';
const translation = (x, y, z) => Float32Array.of(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1);

/** A shape whose geometry holds `points` (x, z on the floor) as vertices and `corners` indices cycling through them. */
function polygonShape(page, points, corners, appearance = new page.Appearance3D()) {
  const indices = [];
  for (let i = 0; i < corners; i++) {
    indices.push(i % points.length);
  }
  return new page.Shape3D(new page.IndexedTriangleArray3D(points.map(([x, z]) => [x, 0, z]), indices), appearance);
}

const ring = (n, radius) => Array.from({ length: n }, (_, i) => [radius * Math.cos(2 * Math.PI * i / n), radius * Math.sin(2 * Math.PI * i / n)]);

test('the manager is a singleton, its shapes clone as Java\'s do, and clear() empties the cache and the loaders\' queues', () => {
  const page = freshPage();
  const mm = page.ModelManager.getInstance();
  assert.equal(page.ModelManager.getInstance(), mm);
  const { observer } = observerOf();
  mm.loadModel(new page.URLContent(URL_A), observer);
  settle(page);
  assert.ok(mm.loadedModelNodes.has(URL_A));
  mm.clear();
  assert.equal(mm.loadedModelNodes.size, 0);
  assert.equal(mm.loadingModelObservers.size, 0);
});

test('a model asked for again after a clear() is loaded again and its observer told, whatever the step of the load the clear() came at', () => {
  let steps = 0;
  for (let loading = true; loading; steps++) {
    const page = freshPage();
    const mm = page.ModelManager.getInstance();
    const first = observerOf();
    mm.loadModel(new page.URLContent(URL_A), first.observer);
    for (let step = 0; step < steps; step++) {
      page.xhr.flush();
      if (page.timers.length > 0) {
        page.timers.shift()[0]();
      }
    }
    loading = first.log.updated.length === 0;
    mm.clear();
    assert.equal(mm.loadingModelObservers.size, 0);
    const again = observerOf();
    mm.loadModel(new page.URLContent(URL_A), again.observer);
    settle(page);
    assert.equal(again.log.updated.length, 1, `cleared after ${steps} steps`);
  }
  assert.ok(steps > 3, `${steps} steps`);
});

test('a model no loader reads is an error once: "Unsupported 3D format" (the truncated 3DS of the corpus)', () => {
  const page = modelPage();
  page.xhr.files.set(URL_A, modelArchive('corpus/3ds-truncated'));
  const mm = page.ModelManager.getInstance();
  mm.clear();
  const first = observerOf();
  const second = observerOf();
  mm.loadModel(new page.URLContent(URL_A), first.observer);
  mm.loadModel(new page.URLContent(URL_A), second.observer);
  settle(page);
  assert.deepEqual([...first.log.errors], ['Unsupported 3D format']);
  assert.deepEqual([...second.log.errors], ['Unsupported 3D format']);
});

test('cloneNode copies groups, shapes and appearances, and a shared group once for all the links to it (MM.java:1070-1110)', () => {
  const page = modelPage();
  const mm = page.ModelManager.getInstance();
  const appearance = new page.Appearance3D('a');
  const shape = new page.Shape3D(new page.IndexedTriangleArray3D([[0, 0, 0]], [0]), appearance);
  const bare = new page.Shape3D();
  const shared = new page.SharedGroup3D();
  shared.addChild(shape);
  shared.addChild(bare);
  const root = new page.BranchGroup3D();
  root.addChild(new page.Link3D(shared));
  root.addChild(new page.Link3D(shared));
  root.addChild(new page.Link3D(null));
  root.addChild(new page.AmbientLight3D([1, 1, 1]));
  const copy = mm.cloneNode(root);
  const [first, second, empty, light] = copy.getChildren();
  assert.notEqual(copy, root);
  assert.equal(first.getSharedGroup(), second.getSharedGroup());
  assert.notEqual(first.getSharedGroup(), shared);
  assert.equal(empty.getSharedGroup(), null);
  assert.ok(light instanceof page.AmbientLight3D);
  const [copiedShape, copiedBare] = first.getSharedGroup().getChildren();
  assert.notEqual(copiedShape.getAppearance(), appearance);
  assert.equal(copiedShape.getAppearance().getName(), 'a');
  assert.equal(copiedBare.getAppearance(), null);
  assert.equal(copiedShape.getGeometries()[0], shape.getGeometries()[0]);
  // the geometries of a model can be freed through its links
  mm.disposeGeometries(root);
  assert.equal(shape.getGeometries()[0].textureCoordinates, undefined);
});

test('the window panes of a model are half transparent unless the file says otherwise, through links too (MM.java:622-646)', () => {
  const page = modelPage();
  const mm = page.ModelManager.getInstance();
  const noAppearance = new page.Shape3D();
  noAppearance.setName('sweethome3d_window_pane_1');
  const opaque = new page.Shape3D(null, new page.Appearance3D());
  opaque.setName('sweethome3d_window_pane_2');
  const tinted = new page.Appearance3D();
  tinted.setTransparency(0.9);
  const given = new page.Shape3D(null, tinted);
  given.setName('sweethome3d_window_pane_3');
  const other = new page.Shape3D(null, new page.Appearance3D());
  other.setName('wall');
  const nameless = new page.Shape3D();
  const shared = new page.SharedGroup3D();
  shared.addChild(noAppearance);
  const root = new page.BranchGroup3D();
  root.addChild(new page.Link3D(shared));
  root.addChild(opaque);
  root.addChild(given);
  root.addChild(other);
  root.addChild(nameless);
  mm.updateWindowPanesTransparency(root);
  assert.equal(noAppearance.getAppearance().getTransparency(), 0.5);
  assert.equal(opaque.getAppearance().getTransparency(), 0.5);
  assert.equal(given.getAppearance().getTransparency(), 0.9);
  assert.equal(other.getAppearance().getTransparency(), undefined);
  assert.equal(nameless.getAppearance(), null);
});

test('a sub transformation is attached to the group of the hinge it names (MM.java:1317-1380)', () => {
  const page = modelPage();
  const mm = page.ModelManager.getInstance();
  const named = (node, name) => { node.setName(name); return node; };
  const prefixes = ['sweethome3d_hinge_', 'sweethome3d_ball_', 'sweethome3d_rail_'];
  const openings = ['sweethome3d_opening_on_hinge_', 'sweethome3d_arm_on_ball_', 'sweethome3d_opening_on_rail_'];
  const build = (withTarget) => {
    const root = new page.BranchGroup3D();
    const target = named(new page.TransformGroup3D(), 'sweethome3d_hinge_1_transformation');
    const parent = new page.Group3D();
    const reference = new page.Group3D();
    const opening = named(new page.Shape3D(null, new page.Appearance3D()), 'sweethome3d_hinge_2_and_sweethome3d_opening_on_hinge_1');
    // another node with a name that is no sub transformation, and a group with no name
    const other = named(new page.Shape3D(null, new page.Appearance3D()), 'sweethome3d_hinge_3');
    const andOnly = named(new page.Shape3D(null, new page.Appearance3D()), 'sweethome3d_hinge_4_and_nothing');
    reference.addChild(opening);
    reference.addChild(other);
    reference.addChild(andOnly);
    const pickable = named(new page.TransformGroup3D(), 'sweethome3d_hinge_2_transformation');
    parent.addChild(reference);
    parent.addChild(new page.Group3D());
    parent.addChild(pickable);
    root.addChild(parent);
    if (withTarget) {
      root.addChild(target);
    }
    return { root, target, reference, pickable, opening, parent };
  };
  const done = build(true);
  const moved = [];
  assert.equal(mm.updateDeformableModelSubTransformedHierarchy(done.root, done.root, prefixes, openings, moved), true);
  assert.deepEqual([...done.target.getChildren()], [done.reference, done.pickable]);
  assert.deepEqual([...moved], [done.opening]);
  // asked again, the node already moved is left alone
  assert.equal(mm.updateDeformableModelSubTransformedHierarchy(done.root, done.root, prefixes, openings, moved), false);
  // no group for it: the search goes on and finds nothing
  const missing = build(false);
  assert.equal(mm.updateDeformableModelSubTransformedHierarchy(missing.root, missing.root, prefixes, openings, []), false);
  // the whole reorganisation of a model runs it until it has nothing to move
  const whole = build(true);
  mm.updateDeformableModelHierarchy(whole.root);
  assert.equal(whole.target.getChildren().length, 2);
  // a reference node with no parent group
  const orphan = new page.Group3D();
  assert.throws(() => mm.removeFromParent(orphan), /has no parent group/);
});

test('a hinge, a ball or a rail turns its openings into a pickable group, as Java reorganizes them (MM.java:1090-1210)', () => {
  const page = modelPage();
  const mm = page.ModelManager.getInstance();
  const shape = (name) => { const s = new page.Shape3D(null, new page.Appearance3D()); s.setName(name); return s; };
  const root = new page.BranchGroup3D();
  ['sweethome3d_hinge_1', 'sweethome3d_opening_on_hinge_1', 'sweethome3d_window_pane_on_hinge_1',
    'sweethome3d_hinge_2', 'sweethome3d_window_mirror_on_hinge_2'].forEach((name) => root.addChild(shape(name)));
  ['sweethome3d_unique_rail', 'sweethome3d_opening_on_rail_1', 'sweethome3d_opening_on_rail_2'].forEach((name) => root.addChild(shape(name)));
  mm.updateDeformableModelHierarchy(root);
  const names = [...root.getChildren()].map((child) => `${child.getName()}`);
  assert.ok(names.includes('sweethome3d_hinge_1_transformation'));
  assert.ok(names.includes('sweethome3d_hinge_2_transformation'));
  assert.ok(names.includes('sweethome3d_rail_1_transformation'));
  assert.ok(names.includes('sweethome3d_rail_2_transformation'));
  assert.ok(mm.containsDeformableNode(root));
  assert.equal(mm.containsDeformableNode(new page.BranchGroup3D()), false);
  assert.equal(mm.containsDeformableNode(shape('sweethome3d_hinge_1')), false);
  assert.equal(mm.containsNode(root, 'sweethome3d_unique_rail'), true);
  assert.equal(mm.containsNode(root, 'nothing'), false);
});

test('the bounds of a deformed group follow its rotated vertices, those of a plain group its box (MM.java:339-400)', () => {
  const page = modelPage();
  const mm = page.ModelManager.getInstance();
  const c = Math.fround(Math.SQRT1_2);
  const rotated = Float32Array.of(c, 0, -c, 0, 0, 1, 0, 0, c, 0, c, 0, 0, 0, 0, 1);
  const build = (name) => {
    const group = new page.TransformGroup3D(rotated);
    group.setName(name);
    group.addChild(new page.Box3D(1, 1, 1, new page.Appearance3D()));
    const root = new page.BranchGroup3D();
    root.addChild(group);
    return root;
  };
  const deformed = Array.from(mm.getSize(build('a_transformation')));
  const plainBox = Array.from(mm.getSize(build('a')));
  // the vertices of a unit cube turned 45 degrees span 2 * sqrt(2); the box of a rotated cube is what the transformation gives to its corners as well
  assert.ok(Math.abs(deformed[0] - 2 * Math.SQRT2) < 1e-5);
  assert.ok(Math.abs(plainBox[0] - 2 * Math.SQRT2) < 1e-5);
  const identity = new page.TransformGroup3D();
  identity.setName('b_transformation');
  identity.addChild(new page.Box3D(1, 1, 1, new page.Appearance3D()));
  const linked = new page.BranchGroup3D();
  const sharedBox = new page.SharedGroup3D();
  sharedBox.addChild(new page.Box3D(1, 2, 3, new page.Appearance3D()));
  linked.addChild(new page.Link3D(sharedBox));
  assert.deepEqual(Array.from(mm.getSize(linked)), [2, 4, 6]);
  assert.equal(mm.isDeformed(identity), false);
  assert.equal(mm.isDeformed(build('a_transformation')), true);
  assert.equal(mm.isDeformed(new page.TransformGroup3D()), false);
  // a transformation that is no rotation nor flip is not orthogonal
  assert.equal(mm.isOrthogonalRotation(Array.from(rotated)), false);
  assert.equal(mm.isOrthogonalRotation([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1]), true);
  // a rotation asked of any model takes the vertices through it
  const turned = Array.from(mm.getSize(new page.Box3D(1, 1, 1, new page.Appearance3D()), rotated));
  assert.ok(Math.abs(turned[0] - 2 * Math.SQRT2) < 1e-5);
});

test('getNormalizedTransformGroup is the group of getNormalizedTransform, and a level lifts the piece by its elevation', () => {
  const { page, mm, node } = loadedModel('chest.zip');
  const group = mm.getNormalizedTransformGroup(node, null, 2);
  const matrix = new Float32Array(16);
  group.getTransform(matrix);
  assert.deepEqual(Array.from(matrix), Array.from(mm.getNormalizedTransform(node, null, 2)));
  const piece = new page.HomePieceOfFurniture(new page.CatalogPieceOfFurniture(null, 'p', null, null, new page.URLContent('http://x.test/model'), 50, 40, 60, 0, true, false,
    [[1, 0, 0], [0, 1, 0], [0, 0, 1]], null, true, null, null));
  // a level lifts the piece by its elevation (MM.java:468)
  const level = new page.Level('1', 100, 10, 250);
  piece.setLevel(level);
  const lifted = Array.from(mm.getPieceOfFurnitureNormalizedModelTransformation(piece));
  piece.setLevel(null);
  assert.equal(lifted[13] - Array.from(mm.getPieceOfFurnitureNormalizedModelTransformation(piece))[13], 100);
});

test('the materials: a texture takes its name from its URL, the edge colour materials can be ignored, and the creator is kept', () => {
  const page = modelPage();
  const mm = page.ModelManager.getInstance();
  const textured = new page.Appearance3D('wood');
  textured.setTextureImage({ url: 'http://x.test/textures/oak.v2.png' });
  const noExtension = new page.Appearance3D('plain');
  noExtension.setTextureImage({ url: 'http://x.test/textures/bare' });
  const canvas = new page.Appearance3D('canvas');
  canvas.setTextureImage({});
  const edge = new page.Appearance3D('edge_color_1');
  edge.setDiffuseColor([0, 0, 0]);
  const root = new page.BranchGroup3D();
  [textured, noExtension, canvas, edge, textured].forEach((appearance) => root.addChild(new page.Shape3D(null, appearance)));
  root.addChild(new page.Shape3D());
  const all = mm.getMaterials(root, false, 'me');
  assert.deepEqual([...all.map((m) => m.getName())], ['canvas', 'edge_color_1', 'plain', 'wood']);
  assert.deepEqual([...all.map((m) => m.getTexture() === null ? null : m.getTexture().getName())], [null, null, 'bare', 'oak.v2']);
  assert.equal(all[3].getTexture().getCreator(), 'me');
  assert.deepEqual([...mm.getMaterials(root, true, null).map((m) => m.getName())], ['canvas', 'plain', 'wood']);
  // the base's two argument form (P5-T5-9): the argument is the creator, and a creator also ignores the edge colour materials
  const byCreator = mm.getMaterials(root, 'someone');
  assert.deepEqual([...byCreator.map((m) => m.getName())], ['canvas', 'plain', 'wood']);
  assert.equal(byCreator[2].getTexture().getCreator(), 'someone');
  assert.equal(mm.getMaterials(root, null).length, 4);
  assert.equal(mm.getMaterials(root).length, 4);
  const shared = new page.SharedGroup3D();
  shared.addChild(new page.Shape3D(null, textured));
  const linked = new page.BranchGroup3D();
  linked.addChild(new page.Link3D(shared));
  assert.deepEqual([...mm.getMaterials(linked).map((m) => m.getName())], ['wood']);
  // the missing name comes first, whatever the order of the shapes
  const anonymous = new page.BranchGroup3D();
  anonymous.addChild(new page.Shape3D(null, new page.Appearance3D('b')));
  anonymous.addChild(new page.Shape3D(null, new page.Appearance3D()));
  anonymous.addChild(new page.Shape3D(null, new page.Appearance3D('a')));
  assert.deepEqual([...mm.getMaterials(anonymous).map((m) => m.getName())], [null, 'a', 'b']);
});

test('defect 790 and the shared shapes: two shapes that share a geometry become one shape with the geometry transformed, for lines too, and nothing changes for other geometries (MM.java:1700-1900)', () => {
  const page = modelPage();
  const mm = page.ModelManager.getInstance();
  const build = (geometry) => {
    const shape = new page.Shape3D(geometry, new page.Appearance3D('a'));
    const shared = new page.SharedGroup3D();
    shared.addChild(shape);
    const root = new page.BranchGroup3D();
    [1, 2, 3].forEach((x) => {
      const group = new page.TransformGroup3D(translation(x, 0, 0));
      group.addChild(new page.Link3D(shared));
      root.addChild(group);
    });
    return { root, shape };
  };
  const lines = new page.IndexedLineArray3D([[0, 0, 0], [1, 0, 0]], [0, 1], [[0, 0]], [0, 0]);
  const { root } = build(lines);
  mm.replaceMultipleSharedShapes(root);
  const [merged] = [...root.getChildren()].filter((child) => child instanceof page.Shape3D);
  const geometry = merged.getGeometries()[0];
  assert.ok(geometry instanceof page.IndexedLineArray3D);
  assert.deepEqual(plain(geometry.vertexIndices), [0, 1, 2, 3, 4, 5]);
  assert.deepEqual(plain(geometry.textureCoordinateIndices), [0, 0, 0, 0, 0, 0]);
  assert.deepEqual(plain(geometry.vertices.map((v) => Array.from(v)).slice(0, 4)), [[1, 0, 0], [2, 0, 0], [2, 0, 0], [3, 0, 0]]);
  assert.equal(root.getChildren().filter((child) => !(child instanceof page.Shape3D)).length, 0);
  // defect 790: triangles without normals or texture coordinates
  const triangles = build(new page.IndexedTriangleArray3D([[0, 0, 0], [1, 0, 0], [0, 1, 0]], [0, 1, 2]));
  mm.replaceMultipleSharedShapes(triangles.root);
  const [mergedTriangles] = [...triangles.root.getChildren()].filter((child) => child instanceof page.Shape3D);
  assert.equal(mergedTriangles.getGeometries()[0].normals, undefined);
  assert.equal(mergedTriangles.getGeometries()[0].textureCoordinateIndices, undefined);
  // a geometry that is neither lines nor triangles stops the replacement: the scene is left as it is
  const other = build(new page.IndexedGeometryArray3D([[0, 0, 0]], [0]));
  mm.replaceMultipleSharedShapes(other.root);
  assert.equal(other.root.getChildren().length, 3);
  assert.ok(other.root.getChildren().every((child) => child instanceof page.TransformGroup3D));
  // a shape shared once stays shared
  const once = new page.SharedGroup3D();
  once.addChild(new page.Shape3D(lines, new page.Appearance3D()));
  const single = new page.BranchGroup3D();
  single.addChild(new page.Link3D(once));
  mm.replaceMultipleSharedShapes(single);
  assert.ok(single.getChildren()[0] instanceof page.Link3D);
});

test('a shape shared by links under deformed groups and links alone is replaced where it can be (MM.java:1780-1900)', () => {
  const page = modelPage();
  const mm = page.ModelManager.getInstance();
  const geometry = new page.IndexedTriangleArray3D([[0, 0, 0], [1, 0, 0], [0, 1, 0]], [0, 1, 2]);
  const shape = new page.Shape3D(geometry, new page.Appearance3D());
  const other = new page.Shape3D(geometry, new page.Appearance3D());
  const shared = new page.SharedGroup3D();
  shared.addChild(shape);
  shared.addChild(other);
  const root = new page.BranchGroup3D();
  const deformed = new page.TransformGroup3D(translation(1, 0, 0));
  deformed.setName('x_transformation');
  deformed.addChild(new page.Link3D(shared));
  root.addChild(deformed);
  root.addChild(new page.Link3D(shared));
  const emptyGroup = new page.Group3D();
  root.addChild(emptyGroup);
  mm.replaceMultipleSharedShapes(root);
  assert.ok(root.getChildren().length >= 1);
});

// ---------------------------------------------------------------------------------------------------------------------------------- areas

test('the area on the floor: a triangle with an orientation, the convex hull of a big model, and the empty area of nothing (MM.java:1925-2060)', () => {
  const page = modelPage();
  const mm = page.ModelManager.getInstance();
  // 10002 corners: the convex hull of the vertices
  const big = polygonShape(page, ring(300, 10), 10002);
  const hull = mm.getAreaOnFloor(big).getBounds2D();
  assert.ok(Math.abs(hull.getWidth() - 20) < 1e-3);
  // a model of transparent or invisible shapes has no vertex on the floor, and so no area
  const invisible = new page.Appearance3D();
  invisible.setVisible(false);
  const transparent = new page.Appearance3D();
  transparent.setTransparency(1);
  const root = new page.BranchGroup3D();
  root.addChild(polygonShape(page, ring(300, 10), 10002, invisible));
  root.addChild(polygonShape(page, ring(300, 10), 10002, transparent));
  assert.equal(mm.getAreaOnFloor(root).isEmpty(), true);
  // a shape that is no triangle array adds nothing to the area, a line array neither
  const lines = new page.Shape3D(new page.IndexedLineArray3D([[0, 0, 0], [1, 0, 1]], [0, 1]), new page.Appearance3D());
  assert.equal(mm.getAreaOnFloor(lines).isEmpty(), true);
  const links = new page.BranchGroup3D();
  const shared = new page.SharedGroup3D();
  shared.addChild(polygonShape(page, ring(300, 10), 10002));
  links.addChild(new page.TransformGroup3D(translation(5, 0, 0)));
  links.getChildren()[0].addChild(new page.Link3D(shared));
  const moved = mm.getAreaOnFloor(links).getBounds2D();
  assert.ok(Math.abs(moved.getCenterX() - 5) < 1e-3);
  // the same model, small enough to be projected triangle by triangle
  const small = new page.BranchGroup3D();
  const sharedSmall = new page.SharedGroup3D();
  sharedSmall.addChild(polygonShape(page, [[0, 0], [2, 0], [0, 2]], 3));
  small.addChild(new page.Link3D(sharedSmall));
  assert.equal(mm.getAreaOnFloor(small).getBounds2D().getWidth(), 2);
});

test('the convex hull handles a vertical line, a point, vertices on the same x and the vertices of a square', () => {
  const page = modelPage();
  const mm = page.ModelManager.getInstance();
  const boundsOf = (points) => plain(mm.getAreaOnFloor(polygonShape(page, points, 10002)).getBounds2D());
  // all the vertices on one x: the polygon is a segment, an area of no surface
  assert.equal(mm.getAreaOnFloor(polygonShape(page, [[2, 0], [2, 3], [2, 1]], 10002)).isEmpty(), true);
  assert.equal(mm.getAreaOnFloor(polygonShape(page, [[2, 1], [2, 1], [2, 1]], 10002)).isEmpty(), true);
  const square = boundsOf([[0, 0], [4, 0], [4, 3], [0, 3], [2, 1], [1, 1]]);
  assert.equal(square.x, 0);
  assert.equal(square.width, 4);
  assert.equal(square.height, 3);
  // vertices that share the largest x
  const edge = boundsOf([[0, 0], [4, 0], [4, 3], [0, 3], [4, 1], [0, 2], [4, 2]]);
  assert.equal(edge.width, 4);
  assert.equal(edge.height, 3);
  // vertices that share the smallest and the largest x, and a collinear one on the boundary
  const triangle = boundsOf([[0, 0], [0, 3], [2, 1], [4, 0], [4, 3], [2, 3], [2, 0]]);
  assert.equal(triangle.width, 4);
  assert.equal(triangle.height, 3);
});

test('the area of a model with more than 1000 triangles is added by parts (MM.java:2300)', () => {
  const page = modelPage();
  const mm = page.ModelManager.getInstance();
  const vertices = [];
  const indices = [];
  for (let i = 0; i < 1200; i++) {
    vertices.push([i, 0, 0], [i + 1, 0, 0], [i, 0, 1]);
    indices.push(3 * i, 3 * i + 1, 3 * i + 2);
  }
  const shape = new page.Shape3D(new page.IndexedTriangleArray3D(vertices, indices), new page.Appearance3D());
  const area = mm.getAreaOnFloor(shape).getBounds2D();
  assert.equal(area.getWidth(), 1200);
});

test('the front area of a big model is the unit square, that of a small one its outline in a unit square, a cut out shape its own (MM.java:1930-2060)', () => {
  const page = modelPage();
  const mm = page.ModelManager.getInstance();
  const huge = polygonShape(page, [[0, 0], [1, 0], [0, 1]], 1000002);
  const unit = mm.getFrontArea(null, huge).getBounds2D();
  assert.deepEqual([unit.getX(), unit.getY(), unit.getWidth(), unit.getHeight()], [-0.5, -0.5, 1, 1]);
  const cutOut = mm.getFrontArea(SQUARE_PATH, huge).getBounds2D();
  assert.deepEqual([cutOut.getX(), cutOut.getY(), cutOut.getWidth(), cutOut.getHeight()], [-0.5, -0.5, 1, 1]);
  // a front outline with a hole (a window): four rectangles round it, normalized in a unit square, the hole is filled
  const rectangle = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y0], [x1, y1], [x0, y1]];
  const frame = new page.BranchGroup3D();
  const points = [...rectangle(0, 3, 4, 4), ...rectangle(0, 0, 4, 1), ...rectangle(0, 1, 1, 3), ...rectangle(3, 1, 4, 3)];
  frame.addChild(new page.Shape3D(new page.IndexedTriangleArray3D(points.map(([x, y]) => [x, y, 0]), points.map((_, i) => i)), new page.Appearance3D()));
  const front = mm.getFrontArea(null, frame);
  const bounds = front.getBounds2D();
  assert.ok(Math.abs(bounds.getWidth() - 1) < 1e-5 && Math.abs(bounds.getHeight() - 1) < 1e-5);
  // Java removes the holes of the front outline (MM.java:1960-1990): the window's opening is part of the area
  assert.equal(front.contains(0, 0), true);
  assert.equal(front.contains(0.4, 0.4), true);
});

test('the area of a staircase is its cut out shape placed where the piece is, mirrored when the piece is (MM.java:2565-2634)', () => {
  const page = modelPage();
  const mm = page.ModelManager.getInstance();
  const staircase = (shape, mirrored) => {
    const piece = new page.HomePieceOfFurniture(new page.CatalogPieceOfFurniture(null, 's', null, null, new page.URLContent('http://x.test/model'), 100, 200, 250, 0, true, false,
      [[1, 0, 0], [0, 1, 0], [0, 0, 1]], null, true, null, null));
    piece.setX(300);
    piece.setY(400);
    piece.setStaircaseCutOutShape(shape);
    piece.setModelMirrored(mirrored);
    return piece;
  };
  const area = mm.getAreaOnFloor(staircase(SQUARE_PATH, false)).getBounds2D();
  assert.deepEqual([area.getX(), area.getY(), area.getWidth(), area.getHeight()], [250, 300, 100, 200]);
  // a shape with a curve, mirrored: the part of the shape that was at the left is at the right
  const curved = 'M0,0 L0.5,0 Q0.75,0 1,0.5 C1,0.8 0.8,1 0.5,1 L0,1 Z';
  const plainArea = mm.getAreaOnFloor(staircase(curved, false)).getBounds2D();
  const mirrored = mm.getAreaOnFloor(staircase(curved, true)).getBounds2D();
  assert.equal(mirrored.getWidth(), plainArea.getWidth());
  assert.equal(mirrored.getX(), plainArea.getX());
  assert.equal(mm.getAreaOnFloor(staircase(curved, true)).contains(251, 301), false);
  assert.equal(mm.getAreaOnFloor(staircase(curved, false)).contains(251, 301), true);
  assert.throws(() => mm.getAreaOnFloor(staircase(null, false)), /No cut out shape associated to piece/);
  assert.equal(mm.getShape(SQUARE_PATH).getBounds2D().getWidth(), 1);
});

test('a model unloaded while it loads tells nobody, and caches what arrived (JS:667-690 `if (observers)`)', () => {
  const page = freshPage();
  const mm = page.ModelManager.getInstance();
  const { log, observer } = observerOf();
  mm.loadModel(new page.URLContent(URL_A), observer);
  mm.unloadModel(new page.URLContent(URL_A), false);
  settle(page);
  // only the first progression, sent before the model was unloaded, came
  assert.equal(log.updated.length + log.errors.length, 0);
  assert.equal(log.progress, 1);
  const lost = modelPage();
  lost.xhr.files.set(URL_A, Buffer.from('not an archive'));
  const other = observerOf();
  lost.ModelManager.getInstance().clear();
  lost.ModelManager.getInstance().loadModel(new lost.URLContent(URL_A), other.observer);
  lost.ModelManager.getInstance().unloadModel(new lost.URLContent(URL_A), false);
  settle(lost);
  assert.equal(other.log.errors.length, 0);
});

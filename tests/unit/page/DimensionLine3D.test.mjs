// DimensionLine3D (page-code wave, plan 5, Task 6, rulings P5-T6-n of docs/REFACTOR.md): the 3D dimension line, a strict TypeScript class since this task.
// Java is the oracle (DimensionLine3D.java of bb90e71 on Java3D 1.6.2, the cases dm1 to dm5 of scene-cases.txt, staged: moved, turned, raised, recoloured,
// seen from another camera, deleted). The text's own transform and size cannot agree with Java's (the font's metrics, P5-T6-1) and the page hides the lines while
// the line is selected (P5-T6-3); everything else is compared (`compareBuilderCase`).
import test from 'node:test';
import assert from 'node:assert/strict';
import { casesOf, differences, pageCases } from '../support/builder-oracle.mjs';
import { dumpScene, loadScenePage } from '../support/scene-dump.mjs';
import { APPLICATION } from '../support/scene-cases.mjs';
import { placementsOf } from '../support/builder-compare.mjs';
import { javaDefaultPreferences } from '../support/test-preferences.mjs';

const diffs = await differences('dimension');
const scenes = await pageCases('dimension');

test('every dimension line case is built by Java and by the page, stage by stage', () => {
  assert.deepEqual(casesOf('dimension').map((c) => c.id), ['dm1', 'dm2', 'dm3', 'dm4', 'dm5', 'dm6']);
  assert.equal(diffs.size, 29);
  assert.deepEqual([...diffs.keys()], [...scenes.keys()]);
});

for (const id of ['dm1', 'dm2', 'dm3', 'dm4', 'dm5', 'dm6']) {
  test(`${id}: the page's scene is Java's after every stage but for the text's metrics: the nodes, the transforms, the lines, the selection shape, the colours`, () => {
    for (const [key, differences] of diffs) {
      if (key.startsWith(`${id}.`)) {
        assert.deepEqual(differences, [], key);
      }
    }
  });
}

test('defect 806: the selection shape\'s appearance is the one the update switches: a dimension line that is not selected hides its selection shape when it is built', () => {
  // base: DimensionLine3D.js:108. At the base the first update made two selection appearances, gave the shape the second and switched the first: the selection shape was drawn at once
  const hidden = (id) => scenes.get(id).filter((line) => line.trim() === 'visible false').length;
  assert.equal(hidden('dm1.0'), 2, 'the label\'s selection shape and the dimension line\'s');
  assert.equal(hidden('dm3.0'), 2, 'the label\'s selection shape and, the line being selected, its lines (P5-T6-3)');
  assert.equal(hidden('dm3.1'), 2, 'the label\'s selection shape and the dimension line\'s');
});

test('defect 808: the transforms are computed in double precision as Java 3D\'s Transform3D does: a diagonal dimension line\'s rotation is Java\'s to the last digit of a float', () => {
  // base: DimensionLine3D.js:151 and :155. At the base the 4x4 was multiplied in floats: 0.5068915 and 15.344572 where Java gives 0.5068914 and 15.344573
  const row = scenes.get('dm1.4').find((line) => line.trim().startsWith('TransformGroup ')).trim();
  assert.equal(row, 'TransformGroup 0.5068914 0.6758553 -0.53505206 16.051561 0.32103124 0.42804164 0.84481907 -15.344573 0.8 -0.6 -2.6226834E-8 7.86805E-7 0.0 0.0 0.0 1.0');
  assert.deepEqual(diffs.get('dm1.4'), []);
});

test('defect 810: building dimension lines leaves no global behind: the transform group of the length label is a local', () => {
  const page = loadScenePage(APPLICATION);
  const home = new page.Home();
  const line = new page.DimensionLine(0, 0, 100, 0, 20);
  line.setVisibleIn3D(true);
  home.addDimensionLine(line);
  new page.DimensionLine3D(line, home, javaDefaultPreferences(page), true);
  // a boolean, so the file reports its results at the base too (the base leaves the global: DimensionLine3D.js:88)
  assert.ok(!('labelTransformGroup' in page));
});

test('the length text sits a font ascent above a line with a positive offset and a descent below one with a negative offset, the page\'s metrics being the canvas\'s (an ascent of 0.9, a descent of 0.2 of the size)', () => {
  // Serif 18: a font height of 18, a descent of 0.23 * 18 = 4.14 and an ascent of 13.86; the text's own baseline moves it by the same distance
  const up = placementsOf(scenes.get('dm1.0'))[0];
  assert.ok(Math.abs(up[11] - (13.86 + 1)) < 1e-4);
  const down = placementsOf(scenes.get('dm1.1'))[0];
  assert.ok(Math.abs(down[11] - (-4.14 - 1)) < 1e-4);
});

test('the label turns to face the camera: from below the line the text is turned by pi around its axis, from above it is not, and the new camera of the home is followed', () => {
  const group = (id) => scenes.get(id).filter((line) => line.trim().startsWith('TransformGroup '))[1].trim().split(' ').slice(1).map(Number);
  assert.equal(group('dm6.0')[0], 1);
  assert.equal(group('dm6.1')[0], -1);
  assert.equal(group('dm6.2')[0], 1);
  assert.equal(group('dm6.3')[0], -1);
});

test('a dimension line shown in 3D needs its home and the user preferences', () => {
  const page = loadScenePage(APPLICATION);
  const home = new page.Home();
  const line = new page.DimensionLine(0, 0, 100, 0, 20);
  line.setVisibleIn3D(true);
  assert.throws(() => new page.DimensionLine3D(line, null, null, true), { name: 'RangeError', message: 'A dimension line needs its home and the user preferences' });
  assert.doesNotThrow(() => new page.DimensionLine3D(line, home, javaDefaultPreferences(page), true));
});

test('a dimension line on a level follows the camera while its level is viewable and visible, and does not once the level is hidden', () => {
  const page = loadScenePage(APPLICATION);
  const home = new page.Home();
  const level = new page.Level('Ground', 0, 12, 250);
  home.addLevel(level);
  const line = new page.DimensionLine(0, 0, 500, 0, 20);
  line.setVisibleIn3D(true);
  home.addDimensionLine(line);
  line.setLevel(level);
  const line3D = new page.DimensionLine3D(line, home, javaDefaultPreferences(page), true);
  const textTransform = () => dumpScene(page, line3D);
  const camera = home.getCamera();
  camera.setX(300);
  camera.setY(900);
  camera.setZ(170);
  const before = textTransform();
  camera.setZ(-100);
  const after = textTransform();
  assert.notDeepEqual(after, before);
  level.setVisible(false);
  const hidden = textTransform();
  camera.setZ(-100);
  camera.setZ(170);
  assert.deepEqual(textTransform(), hidden);
});

/** Records the listeners a model object holds from now on: `add` and `remove` are the method names, the listener is the last argument. Returns the live list. */
function spyOn(target, add, remove) {
  const held = [];
  const addMethod = target[add].bind(target);
  const removeMethod = target[remove].bind(target);
  target[add] = (...args) => {
    held.push(args.at(-1));
    return addMethod(...args);
  };
  target[remove] = (...args) => {
    const index = held.indexOf(args.at(-1));
    if (index >= 0) held.splice(index, 1);
    return removeMethod(...args);
  };
  return held;
}

function visibleLine(page) {
  const home = new page.Home();
  const line = new page.DimensionLine(0, 0, 500, 0, 20);
  line.setVisibleIn3D(true);
  home.addDimensionLine(line);
  const held = {
    camera: spyOn(home.getCamera(), 'addPropertyChangeListener', 'removePropertyChangeListener'),
    homeCamera: spyOn(home, 'addPropertyChangeListener', 'removePropertyChangeListener'),
    lines: spyOn(home, 'addDimensionLinesListener', 'removeDimensionLinesListener'),
  };
  const line3D = new page.DimensionLine3D(line, home, javaDefaultPreferences(page), true);
  return { home, line, line3D, held };
}

test('a dimension line keeps one listener on the camera, on the home\'s camera and on its dimension lines while it is shown', () => {
  const { held } = visibleLine(loadScenePage(APPLICATION));
  assert.deepEqual([held.camera.length, held.homeCamera.length, held.lines.length], [1, 1, 1]);
});

test('every listener is removed when the dimension line is deleted from the home', () => {
  const page = loadScenePage(APPLICATION);
  const { home, line, held } = visibleLine(page);
  home.deleteDimensionLine(line);
  assert.deepEqual([held.camera.length, held.homeCamera.length, held.lines.length], [0, 0, 0]);
});

test('every listener is removed when the dimension line stops being shown in 3D, and added again when it is shown again', () => {
  const page = loadScenePage(APPLICATION);
  const { line, line3D, held } = visibleLine(page);
  line.setVisibleIn3D(false);
  line3D.update();
  assert.deepEqual([held.camera.length, held.homeCamera.length, held.lines.length], [0, 0, 0]);
  line.setVisibleIn3D(true);
  line3D.update();
  assert.deepEqual([held.camera.length, held.homeCamera.length, held.lines.length], [1, 1, 1]);
});

test('the camera the home replaces loses the listener, and the new camera gets it', () => {
  const page = loadScenePage(APPLICATION);
  const { home, held } = visibleLine(page);
  const old = home.getCamera();
  const oldHeld = held.camera.slice();
  const fresh = new page.Camera(300, -800, 100, 0, 0, 1);
  const freshHeld = spyOn(fresh, 'addPropertyChangeListener', 'removePropertyChangeListener');
  home.setCamera(fresh);
  assert.equal(oldHeld.length, 1);
  assert.equal(held.camera.length, 0);
  assert.equal(freshHeld.length, 1);
  assert.equal(freshHeld[0], oldHeld[0]);
  assert.notEqual(old, fresh);
});

/** Counts the TRANSFORM events of every transform group under `node`, now and for the groups the node adds later (`watch` again after an update). */
function transformEvents(page, node, counter = { count: 0, seen: new Set() }) {
  if (node instanceof page.TransformGroup3D && !counter.seen.has(node)) {
    counter.seen.add(node);
    node.addPropertyChangeListener('TRANSFORM', () => { counter.count++; });
  }
  if (typeof node.getChildren === 'function') node.getChildren().forEach((child) => transformEvents(page, child, counter));
  return counter;
}

test('defect 808 must not make an unchanged matrix look changed: 100 camera moves with the length text turned and 10 updates with nothing changed fire no TRANSFORM event, and a real change fires its event', () => {
  const page = loadScenePage(APPLICATION);
  const { home, line, line3D } = visibleLine(page);
  const camera = home.getCamera();
  camera.setX(300);
  camera.setY(900);
  camera.setZ(-100);
  const counter = transformEvents(page, line3D);
  for (let i = 0; i < 100; i++) {
    camera.setZ(-100 - (i % 2) * 5);
  }
  for (let i = 0; i < 10; i++) {
    line3D.update();
  }
  assert.equal(counter.count, 0);
  camera.setZ(100);
  assert.ok(counter.count > 0, 'turning the text back is a change');
  const before = counter.count;
  line.setOffset(50);
  line3D.update();
  assert.ok(counter.count > before, 'a moved line is a change');
});

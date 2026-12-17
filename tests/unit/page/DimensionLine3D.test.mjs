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
  assert.equal(diffs.size, 26);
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
  // at the base the first update made two selection appearances, gave the shape the second and switched the first: the selection shape was drawn at once
  const hidden = (id) => scenes.get(id).filter((line) => line.trim() === 'visible false').length;
  assert.equal(hidden('dm1.0'), 2, 'the label\'s selection shape and the dimension line\'s');
  assert.equal(hidden('dm3.0'), 2, 'the label\'s selection shape and, the line being selected, its lines (P5-T6-3)');
  assert.equal(hidden('dm3.1'), 2, 'the label\'s selection shape and the dimension line\'s');
});

test('defect 808: the transforms are computed in double precision as Java 3D\'s Transform3D does: a diagonal dimension line\'s rotation is Java\'s to the last digit of a float', () => {
  // at the base the 4x4 was multiplied in floats: 0.5068915 and 15.344572 where Java gives 0.5068914 and 15.344573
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
  assert.equal(page.labelTransformGroup, undefined);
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

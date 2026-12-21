// Polyline3D (page-code wave, plan 5, Task 6, rulings P5-T6-n of docs/REFACTOR.md): the 3D polyline, a strict TypeScript class since this task.
// Java is the oracle (Polyline3D.java of bb90e71 on Java3D 1.6.2, the program in the `#` lines of tests/unit/fixtures/page/scene3d/java-output.txt): the cases
// pl1 to pl8 of scene-cases.txt are staged (a polyline built, then changed and updated), and the page's scene after each stage must be Java's.
import test from 'node:test';
import assert from 'node:assert/strict';
import { casesOf, differences, pageCases } from '../support/builder-oracle.mjs';

const diffs = await differences('polyline');
const scenes = await pageCases('polyline');

test('every polyline case is built by Java and by the page, stage by stage', () => {
  assert.deepEqual(casesOf('polyline').map((c) => c.id), ['pl1', 'pl2', 'pl3', 'pl4', 'pl5', 'pl6', 'pl7', 'pl8']);
  assert.equal(diffs.size, 22);
  assert.deepEqual([...diffs.keys()], [...scenes.keys()]);
});

for (const id of ['pl1', 'pl3', 'pl4', 'pl5', 'pl6', 'pl7', 'pl8']) {
  test(`${id}: the page's scene is Java's after every stage: the nodes, the outline's triangles, the selection segments, the colours and the elevation`, () => {
    for (const [key, differences] of diffs) {
      if (key.startsWith(`${id}.`)) {
        assert.deepEqual(differences, [], key);
      }
    }
  });
}

test('pl2: a curved join, a dash and round caps: the nodes, the appearances and the elevation are Java\'s, the outline of the curved stage is Pisces\'s (ruling L2-C: Java 21 strokes with Marlin)', () => {
  assert.deepEqual(diffs.get('pl2.0'), []);
  assert.deepEqual(diffs.get('pl2.1'), []);
  assert.deepEqual(diffs.get('pl2.2'), []);
});

test('defect 802: the arrows of a polyline are Java\'s size and shape: the scale is thickness to the power of the float 0.66, the angles and the points are floats', () => {
  // base: Polyline3D.js:201. pl4 has an OPEN arrow at each end, a thickness of 4: at the base the arrow came out of Math.pow(4, 0.66) and double points, 2.8E-6 off Java's points on pl4 (4E-5 on pl2 stage 1)
  assert.deepEqual(diffs.get('pl4.0'), []);
});

test('a polyline that is not visible in 3D, or whose level is not visible, has no children; a visible one has one group with the outline and the selection shape', () => {
  assert.equal(scenes.get('pl1.3').filter((line) => line.trim() === 'Shape').length, 0);
  assert.equal(scenes.get('pl1.4').filter((line) => line.trim() === 'Shape').length, 2);
  assert.equal(scenes.get('pl6.2').filter((line) => line.trim() === 'Shape').length, 0);
  assert.equal(scenes.get('pl8.0').filter((line) => line.trim() === 'Shape').length, 0);
});

test('the selection shape is drawn only while the 3D view allows editing and the polyline is selected', () => {
  const hidden = (id) => scenes.get(id).some((line) => line.trim() === 'visible false');
  assert.equal(hidden('pl1.0'), true);
  assert.equal(hidden('pl5.0'), false);
  assert.equal(hidden('pl5.1'), true);
  assert.equal(hidden('pl5.2'), false);
});

test('defect 841: a polyline of fewer than two points draws nothing, where the base throws, and is drawn again with a second point', async () => {
  // base: Polyline3D.js:87 `Math.atan2(firstPoint[1] - secondPoint[1], ...)` with secondPoint null: a TypeError; HomeComponent3D.updateObjects clears its queue after the last update, so
  // one that throws left every 3D update that followed undone
  const { loadScenePage } = await import('../support/scene-dump.mjs');
  const { APPLICATION } = await import('../support/scene-cases.mjs');
  const { javaDefaultPreferences } = await import('../support/test-preferences.mjs');
  const page = loadScenePage(APPLICATION);
  const home = new page.Home();
  const build = (points, setup = () => {}) => {
    const polyline = new page.Polyline(points);
    polyline.setVisibleIn3D(true);
    setup(polyline);
    return { polyline, branch: new page.Polyline3D(polyline, home, javaDefaultPreferences(page), true) };
  };
  for (const points of [[], [[0, 0]]]) {
    assert.equal(build(points).branch.getChildren().length, 0);
    assert.equal(build(points, (polyline) => polyline.setClosedPath(true)).branch.getChildren().length, 0);
    assert.equal(build(points, (polyline) => polyline.setJoinStyle(page.Polyline.JoinStyle.CURVED)).branch.getChildren().length, 0);
  }
  const { polyline, branch } = build([[0, 0], [100, 0]]);
  assert.equal(branch.getChildren().length, 1);
  polyline.setPoints([[0, 0]]);
  branch.update();
  assert.equal(branch.getChildren().length, 0);
  polyline.setPoints([[0, 0], [100, 0]]);
  branch.update();
  assert.equal(branch.getChildren().length, 1);
});

test('Task 6 fix round 1 (I1): a polyline is drawn in the colour the user chose, so its branch says its shapes are not tone mapped', async () => {
  const { loadScenePage } = await import('../support/scene-dump.mjs');
  const { APPLICATION } = await import('../support/scene-cases.mjs');
  const { javaDefaultPreferences } = await import('../support/test-preferences.mjs');
  const page = loadScenePage(APPLICATION);
  const polyline = new page.Polyline([[0, 0], [100, 0]]);
  assert.equal(new page.Polyline3D(polyline, new page.Home(), javaDefaultPreferences(page), true).isToneMapped(), false);
});

// Room3D (page-code wave, plan 5, Task 7, rulings P5-T7-n of docs/REFACTOR.md): the 3D room, a strict TypeScript class since this task.
// Java is the oracle (Room3D.java of bb90e71 on Java3D 1.6.2, the cases rm1 to rm21 of scene-cases.txt, staged: colours and shininess, rooms among walls, on
// levels, overlapping rooms, a singular room, no ceiling, a subpart size under the light, textures with and without fitting, a staircase cutting the floor).
import test from 'node:test';
import assert from 'node:assert/strict';
import { casesOf, differences } from '../support/builder-oracle.mjs';
import { loadScenePage } from '../support/scene-dump.mjs';
import { APPLICATION, readCases } from '../support/scene-cases.mjs';
import { runHomeCase } from '../support/home-cases.mjs';
import { settle } from '../support/builder-cases.mjs';

const IDS = ['rm1', 'rm2', 'rm3', 'rm4', 'rm5', 'rm6', 'rm7', 'rm8', 'rm9', 'rm10', 'rm11', 'rm12', 'rm13', 'rm14', 'rm15', 'rm16', 'rm17', 'rm18', 'rm19', 'rm20', 'rm21'];
const diffs = await differences('rooms');

test('every room case is built by Java and by the page, stage by stage', () => {
  assert.deepEqual(casesOf('rooms').map((c) => c.id), IDS);
  assert.equal(diffs.size, 93);
});

// The stages where a level is hidden from the view: Java builds no geometry for its rooms, the page builds it (floor-shadow fix, the owner's decision of
// 2026-12-23: a hidden level still shades the levels under it, HomeLighting draws its meshes for the shadow maps only). The page's extra shapes are what differs.
const HIDDEN_LEVEL = { 'rm3.6': ['shape 6: triangles', 'shape 7: triangles'], 'rm9.0': ['shape 0: triangles', 'shape 1: triangles'] };

for (const id of IDS) {
  test(`${id}: the page's room is Java's after every stage: the floor and the ceiling shapes, the triangles with their texture coordinates, the colours`, () => {
    for (const [key, found] of diffs) {
      if (key.startsWith(`${id}.`)) {
        assert.deepEqual(found, HIDDEN_LEVEL[key] ?? [], key);
      }
    }
  });
}

/** The first stage of a one room home built with the given subpart size: `{ text, triangles }`, the dump and the number of triangles of its shapes. */
async function built(subpart) {
  const [{ text }] = await runHomeCase(loadScenePage(APPLICATION), { id: 'x', args: [`subpart=${subpart}`, 'room=0,0;400,0;400,300;0,300', 'build=room:0'] });
  const counts = text.split('\n').map((line) => /triangles (\d+)$/.exec(line)).filter((m) => m !== null).map((m) => Number(m[1]));
  return { text, triangles: counts.reduce((sum, n) => sum + n, 0), shapes: counts.length };
}

test('defect 812: a room is built when the home subdivides the surfaces under the light', async () => {
  // base: Room3D.js:294 `roomPointElevations[i][0]` took the index of the loop over the points, which the subparts' loop above it had left at the last point, where
  // Java takes the index of the room part: a TypeError on the first room, so that no floor and no ceiling was built at all (the room's 3D view stayed empty).
  // Measured at the base: the room's dump is `!TypeError: Cannot read properties of undefined (reading '0')`; at the head the floor and the ceiling are 96 shapes of 192 triangles in all, against 2 shapes of 4 triangles without the subdivision.
  const plain = await built(0);
  const subdivided = await built(50);
  assert.ok(!subdivided.text.startsWith('!'));
  assert.deepEqual([plain.shapes, plain.triangles], [2, 4]);
  assert.deepEqual([subdivided.shapes, subdivided.triangles], [96, 192]);
});

test('defect 818: a room built without its ceiling part can be updated', () => {
  // base: Room3D.js `updateRoomGeometry` updated the part at index 1 as the ceiling and the child 2 as the selection shape: with the ceiling part removed (`ignoreCeilingPart`,
  // Java's constructor argument) the selection shape was updated as a ceiling, then `getChild(2)` was undefined and the update threw a TypeError (Java throws the same
  // IndexOutOfBoundsException); no caller passes true today, so no page showed it. Measured at the base: `update()` throws `Cannot read properties of undefined (reading 'addGeometry')`.
  const page = loadScenePage(APPLICATION);
  const home = new page.Home();
  const room = new page.Room([[0, 0], [400, 0], [400, 300], [0, 300]]);
  home.addRoom(room);
  const room3D = new page.Room3D(room, home, null, true, true);
  assert.equal(room3D.getChildren().length, 2);
  room.setFloorColor(0xFF0000);
  room3D.update();
  const [floor, selection] = Array.from(room3D.getChildren());
  assert.equal(room3D.getChildren().length, 2);
  assert.equal(floor.getGeometries().length, 1);
  assert.equal(selection.getGeometries().length, 1);
  assert.equal(selection.getAppearance().isVisible(), false);
});

test('defect 817: the border of a floor with a hole has the sides of the hole once, not the points that join the hole to the outline', async () => {
  // base: Object3DBranch.getAreaPoints returned the points of the outline in the very array it then joined the holes into (Java returns a copy, `toArray`): the border of the floor
  // of an upper level cut by a staircase got, besides the 4 sides of the outline and the 4 of the hole, 6 more vertical quads along the joining edges (shapes
  // drawn twice, a z-fight on the edge of the hole in the floor's thickness). Measured at the base on rm12: the border has 28 triangles, Java's and the head's 16.
  const [{ text }] = await runHomeCase(loadScenePage(APPLICATION), readCases().find((c) => c.id === 'rm12'));
  const geometries = text.split('\n').slice(0, 60).filter((line) => /^ {10}triangles \d+$/.test(line)).map((line) => Number(line.trim().split(' ')[1]));
  assert.deepEqual(geometries.slice(0, 3), [8, 16, 8]);
});

test('a room floor whose texture content is not an URL shows the error image, as its wall side counterpart does', async () => {
  const page = loadScenePage(APPLICATION);
  const home = new page.Home();
  const room = new page.Room([[0, 0], [400, 0], [400, 300], [0, 300]]);
  room.setFloorTexture(new page.HomeTexture(new page.CatalogTexture('t', { getURL: () => 'http://textures.test/floor.png' }, 10, 10), 0, 0, 0, 1, false, true));
  home.addRoom(room);
  const room3D = new page.Room3D(room, home, null, false, false);
  await settle(page);
  assert.equal(room3D.getChild(0).getAppearance().getTextureImage() === page.TextureManager.getInstance().getErrorImage(), true);
});

test('the ceiling part and the selection shape of a room are pickable, as its floor is (ruling P5-T7-8: Java makes both unpickable)', () => {
  const page = loadScenePage(APPLICATION);
  const home = new page.Home();
  const room = new page.Room([[0, 0], [400, 0], [400, 300], [0, 300]]);
  home.addRoom(room);
  const room3D = new page.Room3D(room, home, null, false, false);
  assert.deepEqual(Array.from(room3D.getChildren(), (child) => child.isPickable()), [true, true, true]);
  home.getEnvironment().setWallsAlpha(0.5);
  const upper = new page.Level('upper', 250, 12, 250);
  home.addLevel(upper);
  room.setLevel(upper);
  room3D.update();
  assert.deepEqual(Array.from(room3D.getChildren(), (child) => child.isPickable()), [false, false, false]);
});

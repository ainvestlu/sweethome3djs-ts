// Wall3D (page-code wave, plan 5, Task 7, rulings P5-T7-n of docs/REFACTOR.md): the 3D wall, a strict TypeScript class since this task.
// Java is the oracle (Wall3D.java of bb90e71 on Java3D 1.6.2, the cases wl1 to wl18 of scene-cases.txt, staged: straight, curved and sloping walls, joined
// walls whose neighbours change, baseboards, textures, doors and windows at the wall's end, across two walls, rotated, moved out of the wall, reaching the
// floor or with a sill, on a level whose height or elevation changes, the subdivision under a light). The doors and windows whose model gives their cut out
// (the non rectangular ones) need a model to load: the tests below make one (wall-doors.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { casesOf, differences } from '../support/builder-oracle.mjs';
import { pngOf, settle as settleImages } from '../support/builder-cases.mjs';
import { DEFAULT_CUT_OUT, doorWithModel, geometryCounts, MODEL_URL, brokenModel, settle, triangleModel, verticesOf, wallHome, wallPage } from '../support/wall-doors.mjs';

const IDS = ['wl1', 'wl2', 'wl3', 'wl4', 'wl5', 'wl6', 'wl7', 'wl8', 'wl9', 'wl10', 'wl11', 'wl12', 'wl13', 'wl14', 'wl15', 'wl16', 'wl17', 'wl18'];
const diffs = await differences('walls');

test('every wall case is built by Java and by the page, stage by stage', () => {
  assert.deepEqual(casesOf('walls').map((c) => c.id), IDS);
  assert.equal(diffs.size, 90);
});

for (const id of IDS) {
  test(`${id}: the page's wall is Java's after every stage: the shapes, the triangles with their texture coordinates, the colours, the baseboards, the selection`, () => {
    for (const [key, found] of diffs) {
      if (key.startsWith(`${id}.`)) {
        assert.deepEqual(found, [], key);
      }
    }
  });
}

/** A wall with the pieces `x` positions give, each a door or window of the model `n`; the models given are made available. */
function scenario(models, positions, { baseboard = false } = {}) {
  const page = wallPage();
  models.forEach(([n, bytes]) => page.xhr.files.set(MODEL_URL(n), bytes));
  const pieces = positions.map(([n, x]) => doorWithModel(page, n, { x }));
  const { home, wall, preferences } = wallHome(page, pieces);
  if (baseboard) {
    wall.setLeftSideBaseboard(page.Baseboard.getInstance(2, 10, null, null));
  }
  return { page, home, wall, preferences };
}

/** Loads the model `n` into the model manager's cache, so that a wall that asks for it is told at once. */
function cacheModel(page, n) {
  page.ModelManager.getInstance().loadModel(new page.URLContent(MODEL_URL(n)), false, { modelUpdated() {} });
  settle(page);
}

test('a window with a non rectangular model is surrounded by geometry once its model is loaded, and the wall is rebuilt once for it', () => {
  const { page, home, wall, preferences } = scenario([[1, triangleModel()]], [[1, 150]]);
  const wall3d = new page.Wall3D(wall, home, preferences, false);
  assert.deepEqual(geometryCounts(wall3d), [2, 2, 0, 0, 4, 4, 3, 3]);
  assert.equal(page.timers.length, 0);
  settle(page);
  assert.deepEqual(geometryCounts(wall3d), [2, 2, 0, 0, 6, 6, 3, 3]);
});

test('defect 813: a baseboard side is rebuilt once, not twice, when the models of its windows are loaded', () => {
  // base: Wall3D.js:477 `this.baseboard == null`: `this` was the model observer, which has no baseboard, so the observer of the baseboard's pass asked for a rebuild too
  // (Java tests the baseboard of the call, Wall3D.java: `baseboard == null`). Measured at the base on a wall with one such window and a left baseboard: 5 calls of
  // updateWallSideGeometry where Java's rule gives 4 (the two of the construction and one for each side with a window).
  const { page, home, wall, preferences } = scenario([[1, triangleModel()]], [[1, 150]], { baseboard: true });
  let calls = 0;
  const original = page.Wall3D.prototype.updateWallSideGeometry;
  page.Wall3D.prototype.updateWallSideGeometry = function (...args) {
    calls++;
    return original.apply(this, args);
  };
  const wall3d = new page.Wall3D(wall, home, preferences, false);
  assert.equal(calls, 2);
  settle(page);
  assert.equal(calls, 4);
  assert.deepEqual(geometryCounts(wall3d), [2, 2, 9, 0, 6, 6, 3, 3]);
});

test('defect 814: two windows whose model is cached are both surrounded, and the wall is rebuilt, when the walls do not wait for the models', () => {
  // base: Wall3D.js:449 `missingModels = missingModels.slice(0)` replaced the array the observers empty by the copy being walked: a cached model tells its observer at once,
  // which removed the first window from the list the loop walked, so the second was never asked for; the list never emptied and the wall was never rebuilt (Java walks a clone
  // and empties the original). Measured at the base: the left side keeps 7 side geometries and no timer is scheduled, where the head builds 11.
  const { page, home, wall, preferences } = scenario([[1, triangleModel()]], [[1, 150], [1, 350]]);
  cacheModel(page, 1);
  const wall3d = new page.Wall3D(wall, home, preferences, false);
  assert.deepEqual(geometryCounts(wall3d), [3, 3, 0, 0, 7, 11, 5, 5]);
  assert.equal(page.timers.length, 1);
  settle(page);
  assert.deepEqual(geometryCounts(wall3d), [3, 3, 0, 0, 11, 11, 5, 5]);
});

test('defect 815: two windows of the same model are both surrounded when the wall waits for the models', () => {
  // base: Wall3D.js:456 `var frontArea;` stayed undefined when the front area of the model was already computed (by the window before it), and was passed on to
  // createGeometriesSurroundingDoorOrWindow, whose `Area.subtract` read `curves` of undefined: a TypeError that stopped the whole wall (Java reads the cached area).
  const { page, home, wall, preferences } = scenario([[1, triangleModel()]], [[1, 150], [1, 350]]);
  cacheModel(page, 1);
  const wall3d = new page.Wall3D(wall, home, preferences, true);
  assert.deepEqual(geometryCounts(wall3d), [3, 3, 0, 0, 11, 11, 5, 5]);
  assert.equal(page.timers.length, 0);
});

test('defect 816: the windows that were read are surrounded when the last model asked for cannot be read', () => {
  // base: Wall3D.js:484 `modelError` took the window off the list of missing models but, unlike `modelUpdated`, never asked for the rebuild when the list was empty
  // (Java has the same hole): the window whose model had been read before the broken one was never cut around. Measured at the base: 7 side geometries, no rebuild.
  const { page, home, wall, preferences } = scenario([[1, triangleModel()], [2, brokenModel()]], [[1, 150], [2, 350]]);
  const wall3d = new page.Wall3D(wall, home, preferences, false);
  settle(page);
  assert.deepEqual(geometryCounts(wall3d), [3, 3, 0, 0, 9, 9, 5, 5]);
});

// The surroundings of a window whose cut out shape is not the default one. Java cannot be run on them (its model loader needs a display), so they are checked
// against the geometry itself: the cut out of the test windows is the upper left half of the box of the window, `M0,0 L1,0 L0,1 z`, so the wall around it is the
// lower right half, a triangle of the box: (105, 0), (195, 0), (195, 200) on the wall 0 to 600 along x with the window at x 150, 90 wide, 200 high.
const LOWER_RIGHT = '105,0,-5 195,0,-5 195,200,-5';
const LOWER_LEFT = '105,0,-5 105,200,-5 195,0,-5';
const TEXTURE_URL = 'http://textures.test/wall.png';

/** The page's wall 0 to 600 along x with the windows `pieces` (`doorWithModel` options), its models loaded; the left side surroundings are the child 4's geometries. */
function builtWall(pieces, { texture = null, wait = false } = {}) {
  const page = wallPage();
  page.xhr.files.set(MODEL_URL(1), triangleModel());
  page.imageFiles.set(TEXTURE_URL, { width: 16, height: 8 });
  const windows = pieces.map((options) => doorWithModel(page, 1, options));
  const { home, wall, preferences } = wallHome(page, windows);
  if (texture !== null) {
    const homeTexture = new page.HomeTexture(new page.CatalogTexture('t', new page.URLContent(TEXTURE_URL), 100, 100), 0, 0, 0, 1, false, texture === 'leftToRight');
    wall.setLeftSideTexture(homeTexture);
    wall.setRightSideTexture(homeTexture);
  }
  const wall3d = new page.Wall3D(wall, home, preferences, wait);
  settle(page);
  return { page, wall3d };
}

/** The surrounding polygon of the window, in the geometries of a wall side: the fifth (the sill's strip and the lintel's come before). */
const polygonOf = (wall3d, side) => verticesOf(wall3d, side)[4];

test('a window with a triangular cut out is surrounded by the half of its box the cut out leaves, on both sides of the wall', () => {
  const { wall3d } = builtWall([{ x: 150 }]);
  assert.equal(polygonOf(wall3d, 4), LOWER_RIGHT);
  assert.equal(polygonOf(wall3d, 5), '105,0,5 195,0,5 195,200,5');
});

test('a window turned half a turn, or whose model is mirrored, is surrounded by the other half of its box', () => {
  assert.equal(polygonOf(builtWall([{ x: 150, angle: Math.PI }]).wall3d, 4), LOWER_LEFT);
  assert.equal(polygonOf(builtWall([{ x: 150, mirrored: true }]).wall3d, 4), LOWER_LEFT);
});

test('a window that is neither parallel to the wall nor turned half a turn is cut as a rectangle', () => {
  const { wall3d } = builtWall([{ x: 150, angle: Math.PI / 4 }]);
  assert.deepEqual(geometryCounts(wall3d), [2, 2, 0, 0, 4, 4, 3, 3]);
});

test('a window with the default cut out but a part of its box for the wall is cut as the whole box, as when the box is the whole window', () => {
  const plain = geometryCounts(builtWall([{ x: 150, cutOutShape: DEFAULT_CUT_OUT }]).wall3d);
  for (const box of [{ wallWidth: 0.5 }, { wallLeft: 0.2 }, { wallHeight: 0.5 }, { wallTop: 0.2 }]) {
    const { page, wall3d } = builtWall([{ x: 150, cutOutShape: DEFAULT_CUT_OUT, ...box }]);
    assert.deepEqual(geometryCounts(wall3d), plain, JSON.stringify(box));
    assert.equal(page.timers.length, 0);
  }
});

test('with model transformations the cut out is placed in the part of the box that is for the wall', () => {
  const identity = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]];
  const page = wallPage();
  const transformations = [new page.Transformation('t', identity)];
  assert.equal(polygonOf(builtWall([{ x: 150, transformations }]).wall3d, 4), LOWER_RIGHT);
  // the box: half the width from a quarter of it, half the height from a quarter of it: the half triangle of the box's quarter, in the middle of the window
  const boxed = builtWall([{ x: 150, transformations, wallWidth: 0.5, wallLeft: 0.25, wallHeight: 0.5, wallTop: 0.25 }]).wall3d;
  assert.equal(polygonOf(boxed, 4), '105,0,-5 105,200,-5 127.5,150,-5 127.5,50,-5 172.5,150,-5 195,0,-5 195,200,-5');
});

test('the surroundings of a window carry the wall side texture: the distance along the wall, from the wall start, negated on the left side when it is oriented left to right', () => {
  const textureOf = (wall3d, side) => Array.from(wall3d.getChildren()[side].getChild(0).getGeometries()[4].textureCoordinates, (c) => Array.from(c, Math.round).join(','));
  const leftToRight = builtWall([{ x: 150 }], { texture: 'leftToRight' }).wall3d;
  assert.deepEqual(textureOf(leftToRight, 4), ['-105,0', '-195,200', '-195,0', '-105,0']);
  assert.deepEqual(textureOf(leftToRight, 5), ['195,0', '195,200', '105,0', '195,0']);
  const rightToLeft = builtWall([{ x: 150 }], { texture: 'rightToLeft' }).wall3d;
  assert.deepEqual(textureOf(rightToLeft, 4), ['105,0', '195,200', '195,0', '105,0']);
  assert.equal(builtWall([{ x: 150 }]).wall3d.getChildren()[4].getChild(0).getGeometries()[4].textureCoordinates, undefined);
});

test('a piece made from a catalog door that is not a door or window object is cut as a rectangle, with no model asked for', () => {
  const { page, wall3d } = builtWall([{ x: 150, plainPiece: true }]);
  assert.deepEqual(geometryCounts(wall3d), [2, 2, 0, 0, 4, 4, 3, 3]);
  assert.equal(page.xhr.created.length, 0);
});

test('a window whose front area is known is surrounded at once, while another window still waits for its model', () => {
  const page = wallPage();
  [1, 2].forEach((n) => page.xhr.files.set(MODEL_URL(n), triangleModel()));
  const warm = wallHome(page, [doorWithModel(page, 1, { x: 150 })]);
  new page.Wall3D(warm.wall, warm.home, warm.preferences, false);
  settle(page);
  const { home, wall, preferences } = wallHome(page, [doorWithModel(page, 2, { x: 150 }), doorWithModel(page, 1, { x: 350 })]);
  const wall3d = new page.Wall3D(wall, home, preferences, false);
  assert.deepEqual(geometryCounts(wall3d), [3, 3, 0, 0, 9, 9, 5, 5]);
  settle(page);
  assert.deepEqual(geometryCounts(wall3d), [3, 3, 0, 0, 11, 11, 5, 5]);
});

test('a wall side shows the texture image once it is read, and the error image when it cannot be read or is not an URL content', async () => {
  const url = 'http://textures.test/side.png';
  const leftSideImage = async (mode) => {
    const page = wallPage();
    const { home, wall, preferences } = wallHome(page, []);
    if (mode === 'readable') {
      page.imageFiles.set(url, { width: 16, height: 8 });
      page.xhr.files.set(url, await pngOf(16, 8));
    }
    const image = mode === 'notUrl' ? { getURL: () => url } : new page.URLContent(url);
    wall.setLeftSideTexture(new page.HomeTexture(new page.CatalogTexture('t', image, 10, 10), 0, 0, 0, 1, false, true));
    const wall3d = new page.Wall3D(wall, home, preferences, false);
    await settleImages(page);
    const textureImage = wall3d.getChildren()[0].getChild(0).getAppearance().getTextureImage();
    return { textureImage, error: page.TextureManager.getInstance().getErrorImage() };
  };
  for (const mode of ['unreadable', 'notUrl']) {
    const { textureImage, error } = await leftSideImage(mode);
    assert.equal(textureImage === error, true, mode);
  }
  const { textureImage, error } = await leftSideImage('readable');
  assert.equal(textureImage !== undefined && textureImage !== null && textureImage !== error, true);
});

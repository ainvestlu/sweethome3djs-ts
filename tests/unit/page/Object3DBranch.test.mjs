// Object3DBranch (page-code wave, plan 5, Task 6, rulings P5-T6-n of docs/REFACTOR.md): the base of the 3D builders, a strict TypeScript class since this task.
// Java is the oracle for what the builders print (Polyline3D.test.mjs, Label3D.test.mjs, DimensionLine3D.test.mjs, Ground3D.test.mjs); the members that no case
// of the light builders reaches are tested here from Object3DBranch.java of bb90e71: getAreaPoints (the polygons of an area, the holes joined to the area that holds
// them) and the texture transform of an area.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadScenePage } from '../support/scene-dump.mjs';

const page = loadScenePage();

/** The area of a polygon with a square hole of `hole` sides in its middle, as an Area. */
function squareWithHole(x, y, side, hole) {
  const area = new page.Area(new page.Rectangle2D.Float(x, y, side, side));
  area.subtract(new page.Area(new page.Rectangle2D.Float(x + (side - hole) / 2, y + (side - hole) / 2, hole, hole)));
  return area;
}

/** A branch whose protected getAreaPoints is called. */
const branch = () => new page.Object3DBranch();

test('getAreaPoints: a square with a hole is one polygon that goes around the hole and comes back along the joining edge (Java\'s 4 + 4 + 2 points)', () => {
  const polygons = branch().getAreaPoints(squareWithHole(0, 0, 100, 20), 1, false);
  assert.equal(polygons.length, 1);
  assert.equal(polygons[0].length, 10);
});

test('defect 805 (base: Object3DBranch.js:357): with two squares that each have a hole, each polygon gets its own hole whichever hole is listed first (the base removed the first hole listed, not the one joined)', () => {
  for (const [left, right] of [[[0, 0], [300, 0]], [[300, 0], [0, 0]], [[0, 0], [0, 300]], [[0, 300], [0, 0]], [[0, 0], [300, 300]], [[300, 300], [0, 0]]]) {
    const area = squareWithHole(left[0], left[1], 100, 20);
    area.add(squareWithHole(right[0], right[1], 100, 20));
    const polygons = branch().getAreaPoints(area, 1, false);
    assert.deepEqual(Array.from(polygons, (points) => points.length), [10, 10], `${left} ${right}`);
  }
});

test('defect 805: squares with one hole each and a square with two holes are joined to their own holes', () => {
  const area = squareWithHole(0, 0, 100, 20);
  area.add(squareWithHole(0, 300, 100, 20));
  const twoHoles = new page.Area(new page.Rectangle2D.Float(300, 0, 200, 100));
  twoHoles.subtract(new page.Area(new page.Rectangle2D.Float(320, 20, 20, 20)));
  twoHoles.subtract(new page.Area(new page.Rectangle2D.Float(440, 60, 20, 20)));
  area.add(twoHoles);
  const polygons = branch().getAreaPoints(area, 1, false);
  assert.deepEqual(Array.from(polygons, (points) => points.length).sort((x, y) => x - y), [10, 10, 16]);
});


test('defect 803 (base: Object3DBranch.js:201): the points of a polygon are floats, as Java\'s float [] of PathIterator.currentSegment(float []): 0.1 comes back as the float nearest to it', () => {
  const path = new page.GeomPath2D.Double();
  path.moveTo(0.1, 0.1);
  path.lineTo(100.3, 0.1);
  path.lineTo(100.3, 50.7);
  path.lineTo(0.1, 50.7);
  path.closePath();
  const polygons = branch().getAreaPoints(new page.Area(path), 1, false);
  assert.equal(polygons.length, 1);
  assert.equal(polygons[0].length, 4);
  assert.ok(polygons[0].every((point) => point.every((value) => Math.fround(value) === value)));
  assert.equal(polygons[0][0][0], Math.fround(0.1));
});

test('getAreaPoints: the detailed form fills the polygons and the holes of the area, reversed when asked', () => {
  const points = [];
  const holes = [];
  const polygons = branch().getAreaPoints(squareWithHole(0, 0, 100, 20), points, holes, 1, false);
  assert.equal(points.length, 1);
  assert.equal(holes.length, 1);
  assert.equal(polygons.length, 1);
  const reversedPoints = [];
  branch().getAreaPoints(squareWithHole(0, 0, 100, 20), reversedPoints, [], 1, true);
  assert.equal(reversedPoints.length, 1);
  assert.ok(reversedPoints[0].length >= 4);
});

test('defect 804 (base: Object3DBranch.js:151): a texture fitted to an area of no width or no height gets the transform of the texture as is (scaled), not an infinite scale', () => {
  const texture = new page.HomeTexture(new page.CatalogTexture('t', new page.URLContent('http://scene.test/t.png'), 40, 20));
  const object = branch();
  const degenerate = new page.Appearance3D();
  object.updateTextureTransformFittingArea(degenerate, texture, [[5, 0], [5, 10], [5, 20]], false);
  const scaled = new page.Appearance3D();
  object.updateTextureTransform(scaled, texture, true);
  assert.deepEqual([...degenerate.getTextureTransform()], [...scaled.getTextureTransform()]);
  assert.ok([...degenerate.getTextureTransform()].every(Number.isFinite));
});

test('a texture fitted to an area is scaled to the area\'s bounds, from its lowest corner, the y inverted when asked', () => {
  const texture = new page.HomeTexture(new page.CatalogTexture('t', new page.URLContent('http://scene.test/t.png'), 40, 20));
  const object = branch();
  const appearance = new page.Appearance3D();
  object.updateTextureTransformFittingArea(appearance, texture, [[10, 20], [110, 20], [110, 70], [10, 70]], false);
  // x: (x - 10) / 100, y: (y - 20) / 50
  const [m0, m1, , m3, m4, , m6, m7] = [...appearance.getTextureTransform()];
  assert.ok(Math.abs(m0 - 0.01) < 1e-9 && Math.abs(m4 - 0.02) < 1e-9);
  assert.ok(Math.abs(m6 - -0.1) < 1e-6 && Math.abs(m7 - -0.4) < 1e-6);
  assert.equal(m1, 0);
  assert.equal(m3, 0);
  const inverted = new page.Appearance3D();
  object.updateTextureTransformFittingArea(inverted, texture, [[10, 20], [110, 20], [110, 70], [10, 70]], true);
  assert.ok(Math.abs([...inverted.getTextureTransform()][7] - 0.4) < 1e-6);
});

test('the material of an appearance: the ambient, diffuse, specular colours and the shininess, the defaults for a missing colour', () => {
  const appearance = new page.Appearance3D();
  const object = branch();
  object.updateAppearanceMaterial(appearance, 0xFF8000, 0x102030, 0.5);
  assert.deepEqual([...appearance.getDiffuseColor()], [1, Math.fround(128 / 255), 0]);
  assert.deepEqual([...appearance.getAmbientColor()], [Math.fround(16 / 255), Math.fround(32 / 255), Math.fround(48 / 255)]);
  assert.deepEqual([...appearance.getSpecularColor()], [0.5, 0.5, 0.5]);
  assert.equal(appearance.getShininess(), 64);
  object.updateAppearanceMaterial(appearance, null, null, 0);
  assert.deepEqual([...appearance.getDiffuseColor()], [1, 1, 1]);
  assert.deepEqual([...appearance.getAmbientColor()], [Math.fround(0.2), Math.fround(0.2), Math.fround(0.2)]);
  assert.equal(appearance.getShininess(), 1);
});

test('the material of an appearance that has the colours already fires no event, and one that changes fires only for the values that change (P5-T8, defect 834; the base fired the four events on every call)', () => {
  const appearance = new page.Appearance3D();
  const object = branch();
  object.updateAppearanceMaterial(appearance, 0xFF8000, 0x102030, 0.5);
  const events = [];
  appearance.addPropertyChangeListener({ propertyChange: (event) => events.push(event.getPropertyName()) });
  object.updateAppearanceMaterial(appearance, 0xFF8000, 0x102030, 0.5);
  assert.deepEqual(events, []);
  object.updateAppearanceMaterial(appearance, 0xFF8000, 0x102030, 0.25);
  assert.deepEqual(events, ['SPECULAR_COLOR', 'SHININESS']);
  events.length = 0;
  object.updateAppearanceMaterial(appearance, 0x0000FF, 0x102030, 0.25);
  assert.deepEqual(events, ['DIFFUSE_COLOR']);
  events.length = 0;
  object.updateAppearanceMaterial(appearance, 0x0000FF, 0x000000, 0.25);
  assert.deepEqual(events, ['AMBIENT_COLOR']);
});

test('areModelRotationsEqual: the same array, equal values, a null', () => {
  const rotation = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  assert.equal(page.Object3DBranch.areModelRotationsEqual(rotation, rotation), true);
  assert.equal(page.Object3DBranch.areModelRotationsEqual(rotation, rotation.map((row) => [...row])), true);
  assert.equal(page.Object3DBranch.areModelRotationsEqual(rotation, [[1, 0, 0], [0, 1, 0], [0, 1, 1]]), false);
  assert.equal(page.Object3DBranch.areModelRotationsEqual(rotation, null), false);
  assert.equal(page.Object3DBranch.areModelRotationsEqual(null, null), true);
});

test('the branch knows its item, home and preferences, or none', () => {
  const object = new page.Object3DBranch();
  assert.equal(object.getHome(), null);
  assert.equal(object.getUserPreferences(), null);
  const home = new page.Home();
  const item = new page.Label('x', 0, 0);
  const withItem = new page.Object3DBranch(item, home, null);
  assert.equal(withItem.getUserData(), item);
  assert.equal(withItem.getHome(), home);
});

test('the selection appearance is a diffuse blue, not illuminated and drawn on both sides', () => {
  const appearance = branch().getSelectionAppearance();
  assert.deepEqual([...appearance.getDiffuseColor()], [0, 0, Math.fround(0.7102)]);
  assert.equal(appearance.getIllumination(), 0);
  assert.equal(appearance.getCullFace(), page.Appearance3D.CULL_NONE);
});

const textureOf = (width, height) => new page.HomeTexture(new page.CatalogTexture('t', new page.URLContent('http://scene.test/t.png'), width, height));

test('a texture of an unknown size (-1) is a texture of one metre, and an unscaled texture keeps the 1 x 1 unit transform of Java (offsets and scale of the texture only)', () => {
  const object = branch();
  const unknown = new page.Appearance3D();
  object.updateTextureTransform(unknown, textureOf(-1, -1), true);
  const metre = new page.Appearance3D();
  object.updateTextureTransform(metre, textureOf(100, 100), true);
  assert.deepEqual([...unknown.getTextureTransform()], [...metre.getTextureTransform()]);
  const half = new page.Appearance3D();
  object.updateTextureTransform(half, textureOf(-1, 20), true);
  assert.deepEqual([...half.getTextureTransform()], [...metre.getTextureTransform()]);
  const plain = new page.Appearance3D();
  object.updateTextureTransform(plain, textureOf(40, 20));
  assert.deepEqual([...plain.getTextureTransform()], [1, 0, 0, 0, 1, 0, 0, 0, 1]);
});

test('getAreaPoints of an area with no hole gives its polygons in the detailed form, reversed, the same polygon comes back turned the other way', () => {
  const rectangle = new page.Area(new page.Rectangle2D.Float(0, 0, 100, 50));
  const points = [];
  const holes = [];
  assert.equal(branch().getAreaPoints(rectangle, points, holes, 1, false).length, 1);
  assert.equal(points.length, 1);
  assert.equal(holes.length, 0);
  assert.equal(branch().getAreaPoints(rectangle, [], [], 1, true).length, 1);
});

test('an island in the hole of an area is a polygon of its own, whatever the order the outlines come in: three nested squares give three polygons', () => {
  const area = squareWithHole(0, 0, 400, 300);
  area.add(squareWithHole(100, 100, 200, 100));
  area.add(new page.Area(new page.Rectangle2D.Float(180, 180, 40, 40)));
  const polygons = branch().getAreaPoints(area, 1, false);
  assert.equal(polygons.length, 3);
  const separate = new page.Area(new page.Rectangle2D.Float(1000, 1000, 40, 40));
  separate.add(area);
  assert.equal(branch().getAreaPoints(separate, 1, false).length, 4);
  const far = new page.Area(new page.Rectangle2D.Float(-500, -500, 40, 40));
  far.add(separate);
  assert.equal(branch().getAreaPoints(far, 1, false).length, 5);
});

test('a diffuse colour with no ambient colour makes the ambient colour black, as the base did (Java unboxes the null and throws; no caller does it)', () => {
  const appearance = new page.Appearance3D();
  branch().updateAppearanceMaterial(appearance, 0x336699, null, 0);
  assert.deepEqual([...appearance.getAmbientColor()], [0, 0, 0]);
  assert.deepEqual([...appearance.getDiffuseColor()], [Math.fround(0x33 / 255), Math.fround(0x66 / 255), Math.fround(0x99 / 255)]);
});

test('realistic materials 3: the image of a texture keeps the catalogue id it was asked with; one asked without an id, or that fails, keeps what it had', () => {
  const { Object3DBranch, TextureManager, Appearance3D, URLContent } = page;
  const saved = TextureManager.getInstance;
  const observers = [];
  const error = { url: 'error' };
  TextureManager.getInstance = () => ({ loadTexture: (content, wait, observer) => { observers.push(observer); }, getErrorImage: () => error });
  try {
    const given = [];
    const ask = (id) => Object3DBranch.requestTexture(new Appearance3D(), new URLContent('http://x/oak.jpg'), false, (image) => given.push(image), id);
    const oak = { url: 'http://x/oak.jpg' };
    ask('polyhaven#oak');
    observers[0].textureUpdated(oak);
    assert.equal(oak.catalogId, 'polyhaven#oak');
    ask(null);
    observers[1].textureUpdated(oak);
    assert.equal(oak.catalogId, 'polyhaven#oak');
    ask('polyhaven#oak');
    observers[2].textureError('404');
    assert.ok(given[2] === error && !('catalogId' in error));
  } finally {
    TextureManager.getInstance = saved;
  }
});

test('Task 6 fix round 1 (I1): a branch has its shapes tone mapped unless it says otherwise (walls, rooms, pieces, the ground, dimension lines)', () => {
  assert.equal(branch().isToneMapped(), true);
});

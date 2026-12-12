// Unit tests of the core's HomeFurnitureGroup constructors and its location and size listener
// (sh3djs/src/core/model/HomeFurnitureGroup.ts). Expected values: HomeFurnitureGroup.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/HomeFurnitureGroup.java`), cited HG:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import { loadCore, pageArray, plain } from '../../support/core.mjs';

const page = loadCore();
const { HomeFurnitureGroup, HomePieceOfFurniture, CatalogPieceOfFurniture, PropertyChangeEvent } = page;

// A piece 100 wide, 80 deep and 75 high, centered at (50, 40) (HomePieceOfFurniture.java: x = width / 2, y = depth / 2)
const piece = (name) => new HomePieceOfFurniture(
  new CatalogPieceOfFurniture(name, null, null, 100, 80, 75, 0, true, null, null, null, 0, null, null, 0, 0, 1, false));

/** Two pieces side by side: the first spans x 0..100, the second x 200..300, both y 0..80, 75 high. */
function twoPieces() {
  const first = piece('Table');
  const second = piece('Chair');
  second.setX(250);
  return [first, second];
}

/** HG:240-257, an unrotated group of those two pieces: the box around them, centered. */
function assertBox(group) {
  assert.equal(group.getWidth(), 300); // HG:241-243
  assert.equal(group.getDepth(), 80); // HG:244-246
  assert.equal(group.getHeight(), 75); // HG:206-215, 247-248
  assert.equal(group.getX(), 150); // HG:255
  assert.equal(group.getY(), 40); // HG:256
  assert.equal(group.getElevation(), 0); // HG:257
}

/** What the constructor sets whatever its arguments (HG:105-137). */
function assertGroupDefaults(group, pieces, name) {
  assert.deepEqual(plain(group.getFurniture()), pieces); // HG:106
  assert.equal(group.getName(), name); // HG:118
  assert.equal(group.getCatalogId(), null); // HG:119
  assert.equal(group.getDescription(), null); // HG:120
  assert.equal(group.getInformation(), null); // HG:121
  assert.equal(group.getCreator(), null); // HG:122
  assert.equal(group.isNameVisible(), false); // HG:123
  assert.equal(group.getIcon(), null); // HG:128
  assert.equal(group.getPlanIcon(), null); // HG:129
  assert.equal(group.getModel(), null); // HG:130
  assert.equal(group.isMovable(), true); // HG:111, 114, 131: every piece is movable
  assert.equal(group.isVisible(), true); // HG:112, 115, 134: one visible piece is enough
  assert.equal(group.isResizable(), true); // HG:107, 166
  assert.equal(group.isDeformable(), true); // HG:108, 167
  assert.equal(group.isTexturable(), true); // HG:109, 168
}

test('HomeFurnitureGroup(List, String) takes the angle of the first piece, not mirrored', () => {
  // HG:65-68: this(furniture, furniture.get(0), name) -> HG:77-81: this(furniture, leadingPiece.getAngle(), false, name)
  const pieces = twoPieces();
  const group = new HomeFurnitureGroup(pageArray(page, pieces), 'Dining');
  assertGroupDefaults(group, pieces, 'Dining');
  assert.equal(group.getAngle(), 0);
  assert.equal(group.isModelMirrored(), false);
  assert.match(group.getId(), /^furnitureGroup-/); // HG:92
  assertBox(group);
  // the angle of the first piece (HG:67)
  const turned = twoPieces();
  turned[0].setAngle(Math.PI / 2);
  // the angle stored as Java's float (HomePieceOfFurniture.java:1374, defect 263)
  assert.equal(new HomeFurnitureGroup(pageArray(page, turned), 'Turned').getAngle(), Math.fround(Math.PI / 2));
});

test('HomeFurnitureGroup(List, HomePieceOfFurniture, String) takes the angle of the leading piece', () => {
  // HG:77-81: this(furniture, leadingPiece.getAngle(), false, name)
  const pieces = twoPieces();
  pieces[1].setAngle(Math.PI / 2);
  const group = new HomeFurnitureGroup(pageArray(page, pieces), pieces[1], 'Led by the chair');
  assert.equal(group.getAngle(), Math.fround(Math.PI / 2)); // Java's float (HomePieceOfFurniture.java:1374, defect 263)
  assert.equal(group.isModelMirrored(), false);
  assert.equal(group.getName(), 'Led by the chair');
  assert.match(group.getId(), /^furnitureGroup-/);
  const flat = twoPieces();
  const unrotated = new HomeFurnitureGroup(pageArray(page, flat), flat[0], 'Flat');
  assert.equal(unrotated.getAngle(), 0);
  assertGroupDefaults(unrotated, flat, 'Flat');
  assertBox(unrotated);
});

test('HomeFurnitureGroup(List, float, boolean, String) keeps the angle and the mirror flag', () => {
  // HG:89-93: this(createId("furnitureGroup"), furniture, angle, modelMirrored, name); HG:132-133 setAngle, setModelMirrored
  const pieces = twoPieces();
  const group = new HomeFurnitureGroup(pageArray(page, pieces), 0, true, 'Mirrored');
  assertGroupDefaults(group, pieces, 'Mirrored');
  assert.equal(group.getAngle(), 0);
  assert.equal(group.isModelMirrored(), true);
  assert.match(group.getId(), /^furnitureGroup-/);
  assertBox(group);
  const turned = new HomeFurnitureGroup(pageArray(page, twoPieces()), Math.PI, false, 'Turned');
  assert.equal(turned.getAngle(), Math.fround(Math.PI)); // Java's float (HomePieceOfFurniture.java:1374, defect 263)
  assert.equal(turned.isModelMirrored(), false);
});

test('HomeFurnitureGroup(String, List, float, boolean, String) keeps the id', () => {
  // HG:101-139
  const pieces = twoPieces();
  const group = new HomeFurnitureGroup('group-1', pageArray(page, pieces), 0, false, 'Dining');
  assert.equal(group.getId(), 'group-1');
  assertGroupDefaults(group, pieces, 'Dining');
  assert.equal(group.getAngle(), 0);
  assert.equal(group.isModelMirrored(), false);
  assertBox(group);
});

test('the group follows a piece that moves, through its own LocationAndSizeChangeListener', () => {
  // HG:138, 264-269: addFurnitureListener adds a LocationAndSizeChangeListener to every piece; HG:283-296 updates on X
  const pieces = twoPieces();
  const group = new HomeFurnitureGroup(pageArray(page, pieces), 0, false, 'Dining');
  pieces[1].setX(450);
  assert.equal(group.getWidth(), 500); // pieces span x 0..100 and 400..500
  assert.equal(group.getX(), 250);
});

test('LocationAndSizeChangeListener(HomeFurnitureGroup) updates the group for the position, elevation, angle and plan size properties', () => {
  // HG:279-281 keeps the group; HG:283-296: X, Y, ELEVATION, ANGLE, WIDTH_IN_PLAN, DEPTH_IN_PLAN and HEIGHT_IN_PLAN call
  // group.updateLocationAndSize(group.getFurniture(), group.getAngle(), false), any other property does nothing
  const pieces = twoPieces();
  const group = new HomeFurnitureGroup(pageArray(page, pieces), 0, false, 'Dining');
  // the group's own listener is taken off, so that only the listener built here is at work
  pieces.forEach((p) => p.removePropertyChangeListener(group.furnitureListener));
  const listener = new HomeFurnitureGroup.LocationAndSizeChangeListener(group);
  pieces[1].setX(450);
  assert.equal(group.getWidth(), 300); // nothing told the group
  listener.propertyChange(new PropertyChangeEvent(pieces[1], 'NAME', null, null)); // HG:288-294: not one of the seven
  assert.equal(group.getWidth(), 300);
  listener.propertyChange(new PropertyChangeEvent(pieces[1], 'X', 250, 450));
  assert.equal(group.getWidth(), 500);
  pieces[1].setElevation(10);
  listener.propertyChange(new PropertyChangeEvent(pieces[1], 'ELEVATION', 0, 10));
  assert.equal(group.getHeight(), 85); // HG:209: the highest top 10 + 75 above the lowest elevation 0
  for (const name of ['Y', 'ANGLE', 'WIDTH_IN_PLAN', 'DEPTH_IN_PLAN', 'HEIGHT_IN_PLAN']) {
    pieces[1].setElevation(20);
    listener.propertyChange(new PropertyChangeEvent(pieces[1], name, null, null));
    assert.equal(group.getHeight(), 95, name);
    pieces[1].setElevation(10);
    listener.propertyChange(new PropertyChangeEvent(pieces[1], name, null, null));
    assert.equal(group.getHeight(), 85, name);
  }
});

test('a LocationAndSizeChangeListener without its group removes itself from the piece that fired', () => {
  // HG:285-287: group == null (garbage collected in Java): ev.getSource().removePropertyChangeListener(this)
  const lone = piece('Lone');
  const listener = new HomeFurnitureGroup.LocationAndSizeChangeListener(null);
  lone.addPropertyChangeListener(listener);
  let heard = 0;
  const original = listener.propertyChange.bind(listener);
  listener.propertyChange = (event) => { heard += 1; original(event); };
  lone.setX(10);
  assert.equal(heard, 1);
  lone.setX(20);
  assert.equal(heard, 1, 'removed after the first event');
});

// Stage 1 (plan 4, Task 5): the constructors' every path, the group operations on a nested group holding a door or window (Review
// Focus 3), the overridden getters and setters, prices, the copies. Values printed by OpenJDK 21 running HomeFurnitureGroup.java of
// bb90e71 on the same pieces (a probe building them as below) are Java floats; the core computes in doubles, so they are compared
// within 1E-5 relatively (ruling P3-C; closeTo). Java's NullPointerException is the page's own TypeError (docs/TESTING.md).
const PageTypeError = vm.runInContext('TypeError', page);
const { HomeDoorOrWindow, CatalogDoorOrWindow, Level, HomeTexture, CatalogTexture, HomeMaterial, Transformation, URLContent,
  IllegalStateException, UnsupportedOperationException } = page;
const { BigDecimal } = page.java.math;

/** Asserts <code>actual</code> is within 1E-5 of the Java float <code>expected</code>, relatively (P3-C). */
function closeTo(actual, expected, message) {
  assert.ok(Math.abs(actual - expected) <= 1E-5 * Math.abs(expected), `${message}: ${actual} is not ${expected}`);
}

/** Asserts that <code>call</code> throws the bridge <code>Exception</code> with <code>message</code>. */
function assertThrowsBridge(call, Exception, message) {
  assert.throws(call, (error) => error instanceof Exception && error.message === message);
}

// A home piece of the 31-argument catalog constructor (CatalogPieceOfFurniture.java:612-628), as the probe made it
const catalogPiece = (name, width, depth, height, elevation, { resizable = true, deformable = true, texturable = true, price = null,
  percentage = null, currency = null } = {}) => new CatalogPieceOfFurniture(`id-${name}`, name, null, null, null, pageArray(page, []),
  null, null, null, null, null, width, depth, height, elevation, 0.5, true, null, null, 0, null, null, resizable, deformable, texturable,
  true, price, percentage, currency, null, null);
const homePiece = (name, width, depth, height, elevation, options) =>
  new HomePieceOfFurniture(catalogPiece(name, width, depth, height, elevation, options));

/** x, y, angle, width, depth, height, elevation and mirror flag of a piece, as the probe printed them. */
const state = (p) => [p.getX(), p.getY(), p.getAngle(), p.getWidth(), p.getDepth(), p.getHeight(), p.getElevation(), p.isModelMirrored()];

/** Asserts each number of <code>actual</code> is closeTo the Java value and each flag equal. */
function assertStates(actual, expected, message) {
  assert.equal(actual.length, expected.length, message);
  actual.forEach((row, i) => row.forEach((value, j) => {
    if (typeof value === 'boolean') {
      assert.equal(value, expected[i][j], `${message}, row ${i} column ${j}`);
    } else {
      closeTo(value, expected[i][j], `${message}, row ${i} column ${j}`);
    }
  }));
}

test('each HomeFurnitureGroup constructor of a null list or a null leading piece throws Java\'s NullPointerException (HG:65-105)', () => {
  const pieces = () => pageArray(page, twoPieces());
  assert.throws(() => new HomeFurnitureGroup('group-1', null, 0, false, 'name'), PageTypeError); // HG:105: furniture.get(0)
  assert.throws(() => new HomeFurnitureGroup(null, 0, false, 'name'), PageTypeError); // HG:92 -> HG:105
  assert.throws(() => new HomeFurnitureGroup(null, null, 'name'), PageTypeError); // HG:80: leadingPiece.getAngle()
  assert.throws(() => new HomeFurnitureGroup(pieces(), null, 'name'), PageTypeError);
  assert.throws(() => new HomeFurnitureGroup(null, 'name'), PageTypeError); // HG:67: furniture.get(0)
});

test('each HomeFurnitureGroup constructor accepts a null name, and the group is visible if one piece is, movable if all are (HG:65-134)', () => {
  const make = [(list) => new HomeFurnitureGroup('group-1', list, 0, false, null), (list) => new HomeFurnitureGroup(list, 0, false, null),
    (list) => new HomeFurnitureGroup(list, list[0], null), (list) => new HomeFurnitureGroup(list, null)];
  for (const build of make) {
    const pieces = twoPieces();
    pieces[0].setVisible(false);
    pieces[1].setMovable(false);
    const group = build(pageArray(page, pieces));
    assert.equal(group.getName(), null); // HG:118
    assert.equal(group.isVisible(), true); // HG:115: visible |= piece.isVisible()
    assert.equal(group.isMovable(), false); // HG:114: movable &= piece.isMovable()
    const hidden = twoPieces();
    hidden.forEach((p) => p.setVisible(false));
    assert.equal(build(pageArray(page, hidden)).isVisible(), false);
  }
});

/** The probe's nested group: a turned piece and a group of a turned piece and a door or window (HG:65-67 for both groups). */
function nestedGroup() {
  const a = homePiece('a', 45, 50, 90, 2);
  a.setX(100);
  a.setY(50);
  a.setAngle(Math.fround(0.3));
  const b = homePiece('b', 30, 40, 60, 10);
  b.setX(150);
  b.setY(150);
  b.setAngle(1);
  const door = new HomeDoorOrWindow(new CatalogDoorOrWindow('Window', null, null, 120, 15, 100, 90, true, 0.75, 0.125,
    pageArray(page, []), null, null, false, 2048, 'AInvest', 0.5, true));
  door.setX(200);
  door.setY(80);
  const inner = new HomeFurnitureGroup(pageArray(page, [b, door]), 'inner');
  return new HomeFurnitureGroup(pageArray(page, [a, inner]), 'outer');
}
/** The outer group, its piece, the inner group and the inner group's two pieces. */
function nestedStates(outer) {
  const [a, inner] = plain(outer.getFurniture());
  return [outer, a, inner, ...plain(inner.getFurniture())].map(state);
}

// Printed by OpenJDK 21 after each operation of the probe, in order (x, y, angle, width, depth, height, elevation, mirrored)
const NESTED = {
  made: [[155.74901, 109.0784, 0.3, 186.43585, 131.50592, 188.0, 2.0, false], [100.0, 50.0, 0.3, 45.0, 50.0, 90.0, 2.0, false],
    [183.12196, 95.68514, 1.0, 85.617035, 154.43524, 180.0, 10.0, false], [150.0, 150.0, 1.0, 30.0, 40.0, 60.0, 10.0, false],
    [200.0, 80.0, 0.0, 120.0, 15.0, 100.0, 90.0, false]],
  moved: [[165.74901, 114.0784, 0.3, 186.43585, 131.50592, 188.0, 2.0, false], [110.0, 55.0, 0.3, 45.0, 50.0, 90.0, 2.0, false],
    [193.12196, 100.68514, 1.0, 85.617035, 154.43524, 180.0, 10.0, false], [160.0, 155.0, 1.0, 30.0, 40.0, 60.0, 10.0, false],
    [210.0, 85.0, 0.0, 120.0, 15.0, 100.0, 90.0, false]],
  rotated: [[165.74901, 114.0784, 0.8, 186.43585, 131.50592, 188.0, 2.0, false], [145.14835, 35.50473, 0.8, 45.0, 50.0, 90.0, 2.0, false],
    [196.19211, 115.448006, 1.5, 85.617035, 154.43524, 180.0, 10.0, false], [141.08492, 147.23427, 1.5, 30.0, 40.0, 60.0, 10.0, false],
    [218.52383, 109.77476, 0.5, 120.0, 15.0, 100.0, 90.0, false]],
  widened: [[165.74901, 114.0784, 0.8, 279.65378, 131.50592, 188.0, 2.0, false], [120.51353, 10.1397705, 0.8, 67.5, 50.0, 90.0, 2.0, false],
    [203.92291, 123.40794, 1.5, 118.358795, 204.1802, 180.0, 10.0, false], [131.18385, 167.1058, 1.5, 41.472633, 52.884354, 60.0, 10.0, false],
    [233.43048, 115.66188, 0.5, 184.04071, 23.27755, 100.0, 90.0, false]],
  shallower: [[165.74901, 114.0784, 0.8, 279.65378, 105.204735, 188.0, 2.0, false],
    [114.779724, 15.708519, 0.8, 67.5, 40.0, 90.0, 2.0, false], [200.9266, 126.31799, 1.5, 103.10903, 172.94708, 180.0, 10.0, false],
    [139.37994, 164.25658, 1.5, 36.12915, 44.79472, 60.0, 10.0, false], [225.91083, 119.621124, 0.5, 149.1885, 19.038553, 100.0, 90.0, false]],
  higher: [[165.74901, 114.0784, 0.8, 279.65378, 105.204735, 376.0, 2.0, false],
    [114.779724, 15.708519, 0.8, 67.5, 40.0, 180.0, 2.0, false], [200.9266, 126.31799, 1.5, 103.10903, 172.94708, 360.0, 18.0, false],
    [139.37994, 164.25658, 1.5, 36.12915, 44.79472, 120.0, 18.0, false], [225.91083, 119.621124, 0.5, 149.1885, 19.038553, 200.0, 178.0, false]],
  raised: [[165.74901, 114.0784, 0.8, 279.65378, 105.204735, 376.0, 12.0, false],
    [114.779724, 15.708519, 0.8, 67.5, 40.0, 180.0, 12.0, false], [200.9266, 126.31799, 1.5, 103.10903, 172.94708, 360.0, 28.0, false],
    [139.37994, 164.25658, 1.5, 36.12915, 44.79472, 120.0, 28.0, false], [225.91083, 119.621124, 0.5, 149.1885, 19.038553, 200.0, 188.0, false]],
  mirrored: [[165.74901, 114.0784, 0.8, 279.65378, 105.204735, 376.0, 12.0, true],
    [262.58865, 167.89828, 0.8, 67.5, 40.0, 180.0, 12.0, true], [154.5418, 78.55841, 0.100000024, 103.10903, 172.94708, 360.0, 28.0, true],
    [114.822266, 138.97105, 0.100000024, 36.12915, 44.79472, 120.0, 28.0, true], [161.96535, 53.78038, 1.1, 149.1885, 19.038553, 200.0, 188.0, true]],
  scaled: [[165.74901, 114.0784, 0.8, 139.82689, 52.602367, 188.0, 12.0, true], [214.16884, 140.98836, 0.8, 33.75, 20.0, 90.0, 12.0, true],
    [160.14542, 96.318405, 0.100000024, 51.554516, 86.47354, 180.0, 20.0, true],
    [140.28564, 126.52473, 0.100000024, 18.064575, 22.39736, 60.0, 20.0, true], [163.85721, 83.9294, 1.1, 63.073254, 8.049035, 100.0, 100.0, true]],
  childMoved: [[165.83852, 109.15164, 0.8, 158.02063, 82.09489, 188.0, 12.0, true], [214.16884, 140.98836, 0.8, 33.75, 20.0, 90.0, 12.0, true],
    [163.44797, 88.0082, 0.100000024, 77.45836, 117.27962, 180.0, 20.0, true],
    [160.28564, 126.52473, 0.100000024, 18.064575, 22.39736, 60.0, 20.0, true], [163.85721, 83.9294, 1.1, 63.073254, 8.049035, 100.0, 100.0, true]],
};

test('a nested HomeFurnitureGroup holding a door or window keeps its pieces in step when moved, turned, resized, raised, mirrored and scaled (Review Focus 3, printed by OpenJDK 21)', () => {
  const outer = nestedGroup();
  const inner = outer.getFurniture()[1];
  assertStates(nestedStates(outer), NESTED.made, 'made'); // HG:156-258 for both groups
  assert.deepEqual([outer.getDropOnTopElevation(), inner.getDropOnTopElevation(), outer.isDoorOrWindow(), inner.isDoorOrWindow()],
    [1, 1, false, false]); // HG:169, 207-216, 254
  outer.move(10, 5); // HPF:1828-1831 -> HG:946-972
  assertStates(nestedStates(outer), NESTED.moved, 'moved');
  outer.setAngle(outer.getAngle() + 0.5); // HG:924-940
  assertStates(nestedStates(outer), NESTED.rotated, 'rotated');
  outer.setWidth(outer.getWidth() * 1.5); // HG:979-1004
  assertStates(nestedStates(outer), NESTED.widened, 'widened');
  outer.setDepth(outer.getDepth() * 0.8); // HG:1011-1036
  assertStates(nestedStates(outer), NESTED.shallower, 'shallower');
  outer.setHeight(outer.getHeight() * 2); // HG:1043-1055
  assertStates(nestedStates(outer), NESTED.higher, 'higher');
  outer.setElevation(outer.getElevation() + 10); // HG:1092-1102
  assertStates(nestedStates(outer), NESTED.raised, 'raised');
  outer.setModelMirrored(true); // HG:1108-1129
  assertStates(nestedStates(outer), NESTED.mirrored, 'mirrored');
  outer.scale(0.5); // HG:1062-1086
  assertStates(nestedStates(outer), NESTED.scaled, 'scaled');
  inner.getFurniture()[0].setX(inner.getFurniture()[0].getX() + 20); // HG:283-296: both groups follow
  assertStates(nestedStates(outer), NESTED.childMoved, 'childMoved');
});

test('HomeFurnitureGroup\'s setters of an unchanged value change nothing (HG:925, 947, 963, 980, 1012, 1044, 1093, 1109)', () => {
  const outer = nestedGroup();
  outer.setAngle(outer.getAngle());
  outer.setX(outer.getX());
  outer.setY(outer.getY());
  outer.setWidth(outer.getWidth());
  outer.setDepth(outer.getDepth());
  outer.setHeight(outer.getHeight());
  outer.setElevation(outer.getElevation());
  outer.setModelMirrored(false);
  assertStates(nestedStates(outer), NESTED.made, 'unchanged');
});

test('a HomeFurnitureGroup of pieces on several levels lies on the lowest level, its pieces raised from it and taken off their level (HG:178-199, printed by OpenJDK 21)', () => {
  const ground = new Level('ground', 0, 12, 250);
  const upper = new Level('upper', 250, 12, 250);
  const a = homePiece('a', 40, 20, 80, 5);
  a.setLevel(upper);
  a.setX(0);
  a.setY(0);
  const b = homePiece('b', 20, 40, 60, 30);
  b.setLevel(ground);
  b.setX(100);
  b.setY(0);
  const c = homePiece('c', 10, 10, 10, 20);
  c.setX(50);
  c.setY(50);
  const group = new HomeFurnitureGroup(pageArray(page, [a, b, c]), 'levels');
  assertStates([group, a, b, c].map(state), [[45.0, 17.5, 0.0, 130.0, 75.0, 315.0, 20.0, false],
    [0.0, 0.0, 0.0, 40.0, 20.0, 80.0, 255.0, false], [100.0, 0.0, 0.0, 20.0, 40.0, 60.0, 30.0, false],
    [50.0, 50.0, 0.0, 10.0, 10.0, 10.0, 20.0, false]], 'levels');
  assert.deepEqual([a.getLevel(), b.getLevel(), c.getLevel()], [null, null, null]); // HG:195
  closeTo(group.getDropOnTopElevation(), 0.8730159, 'drop on top'); // HG:254
});

test('a HomeFurnitureGroup of a piece that is not resizable keeps its own size, and resizing it throws as that piece does (HG:240-253, 448-509, printed by OpenJDK 21)', () => {
  const fixed = homePiece('fixed', 40, 20, 80, 0, { resizable: false, deformable: false, texturable: false });
  fixed.setX(20);
  fixed.setY(10);
  const other = homePiece('other', 20, 20, 100, 0);
  other.setX(70);
  other.setY(10);
  const group = new HomeFurnitureGroup(pageArray(page, [fixed, other]), 'fixed');
  assert.deepEqual([group.isResizable(), group.isDeformable(), group.isTexturable()], [false, false, false]); // HG:166-168
  assert.deepEqual([group.getX(), group.getY(), group.getWidth(), group.getDepth(), group.getHeight()], [40, 10, 80, 20, 100]);
  assert.deepEqual([group.getWidthInPlan(), group.getDepthInPlan(), group.getHeightInPlan()], [80, 20, 100]); // HG:463-508
  assert.throws(() => group.setWidth(200), (error) => error instanceof IllegalStateException && error.message === "Piece isn't resizable");
  assert.deepEqual([state(fixed), state(other)], [[20, 10, 0, 40, 20, 80, 0, false], [70, 10, 0, 20, 20, 100, 0, false]]);
  // not texturable: the colors, textures, materials and shininess of its pieces stay (HG:850-918); not deformable: nor do the
  // transformations (HG:679-685)
  group.setColor(0xFF0000);
  group.setTexture(new HomeTexture(new CatalogTexture('t', 'Wood', new URLContent('test://wood.png'), 30, 40, null)));
  group.setModelMaterials(pageArray(page, [new HomeMaterial('Wood', 0xFF8800, null, null)]));
  group.setShininess(0.5);
  group.setModelTransformations(pageArray(page, []));
  assert.deepEqual([other.getColor(), other.getTexture(), other.getModelMaterials(), other.getShininess(), other.getModelTransformations()],
    [null, null, null, null, null]);
});

test('a HomeFurnitureGroup passes colors, textures, materials, shininess, transformations, visibility and level to its pieces (HG:679-685, 850-918, 1135-1151)', () => {
  const outer = nestedGroup();
  const [a, inner] = plain(outer.getFurniture());
  const [b, door] = plain(inner.getFurniture());
  const texture = new HomeTexture(new CatalogTexture('t', 'Wood', new URLContent('test://wood.png'), 30, 40, null));
  const materials = pageArray(page, [new HomeMaterial('Wood', 0xFF8800, null, null)]);
  const transformations = pageArray(page, [new Transformation('t', pageArray(page, [[1, 0, 0, 2], [0, 1, 0, 0], [0, 0, 1, 0]]))]);
  const level = new Level('level', 0, 12, 250);
  outer.setColor(0x336699);
  outer.setTexture(texture);
  outer.setModelMaterials(materials);
  outer.setShininess(0.25);
  outer.setModelTransformations(transformations);
  outer.setVisible(false);
  outer.setLevel(level);
  for (const piece of [a, b, door]) {
    assert.deepEqual([piece.getColor(), piece.getTexture(), piece.getModelMaterials().length, piece.getShininess(),
      piece.getModelTransformations().length, piece.isVisible(), piece.getLevel()], [0x336699, texture, 1, 0.25, 1, false, level]);
  }
  // a group's own: none (HG:842-905, 669-672), invisible (HPF:1314-1318), at the level (HPF:1621-1627)
  for (const group of [outer, inner]) {
    assert.deepEqual([group.getColor(), group.getTexture(), group.getModelMaterials(), group.getShininess(), group.getModelTransformations(),
      group.isVisible(), group.getLevel()], [null, null, null, null, null, false, level]);
  }
});

test('a HomeFurnitureGroup refuses what only a model piece has, and answers it as a model at its origin (HG:533-721)', () => {
  const group = nestedGroup();
  const refused = [['setIcon', "Can't set icon of a group"], ['setPlanIcon', "Can't set plan icon of a group"],
    ['setModel', "Can't set model of a group"], ['setModelSize', "Can't set model size of a group"],
    ['setModelRotation', "Can't set model rotation of a group"], ['setModelFlags', "Can't set model flags attribute of a group"],
    ['setBackFaceShown', "Can't set back face shown attribute of a group"],
    ['setStaircaseCutOutShape', "Can't set staircase cut out shape of a group"]];
  for (const [setter, message] of refused) {
    assertThrowsBridge(() => group[setter](null), IllegalStateException, message); // HG:550, 566, 582, 600, 617, 644, 662, 720
  }
  assert.deepEqual([group.getIcon(), group.getPlanIcon(), group.getModel(), group.getModelSize(), group.isModelCenteredAtOrigin(),
    group.getModelFlags(), group.isBackFaceShown(), group.getPitch(), group.getRoll(), group.getStaircaseCutOutShape(),
    group.isHorizontallyRotatable()], [null, null, null, null, true, 0, false, 0, 0, null, false]);
  assert.equal(group.getModelRotation(), page.PieceOfFurniture.IDENTITY_ROTATION); // HG:607-609: the constant itself
  assert.deepEqual([group.getCatalogId(), group.getInformation(), group.getCreator(), group.isMovable()], [null, null, null, true]);
  group.setMovable(false); // HG:398-400
  assert.equal(group.isMovable(), false);
});

test('a HomeFurnitureGroup is turned horizontally when one of its pieces is (HG:516-527)', () => {
  const outer = nestedGroup();
  assert.equal(outer.isHorizontallyRotated(), false);
  const b = outer.getFurniture()[1].getFurniture()[0];
  b.setPitch(0.5);
  assert.equal(outer.getFurniture()[1].isHorizontallyRotated(), true);
  assert.equal(outer.isHorizontallyRotated(), true);
  // a group made with a turned first piece took its pitch (HPF:453, through HG:105), which its own fields keep: HG:517-518 reads
  // them (HPF:1444) even though its getPitch answers 0 (HG:692-694)
  const pitched = homePiece('pitched', 10, 10, 10, 0);
  pitched.setPitch(0.5);
  const group = new HomeFurnitureGroup(pageArray(page, [pitched, homePiece('flat', 10, 10, 10, 0)]), 'pitched first');
  pitched.setPitch(0);
  assert.deepEqual([group.isHorizontallyRotated(), group.getPitch()], [true, 0]);
});

test('a HomeFurnitureGroup\'s prices are the sums of its pieces\', its own price only for pieces without one (HG:735-835)', () => {
  const a = homePiece('a', 10, 10, 10, 0, { price: new BigDecimal('10'), percentage: new BigDecimal('0.2'), currency: 'EUR' });
  const b = homePiece('b', 10, 10, 10, 0, { price: new BigDecimal('20'), percentage: new BigDecimal('0.2'), currency: 'EUR' });
  const c = homePiece('c', 10, 10, 10, 0);
  const priced = new HomeFurnitureGroup(pageArray(page, [a, b, c]), 'priced');
  assert.deepEqual([priced.getPrice().toString(), priced.getValueAddedTax().toString(), priced.getPriceValueAddedTaxIncluded().toString()],
    ['30', '6', '36']); // HG:737-751, 805-816, 824-834
  assert.equal(priced.getValueAddedTaxPercentage(), null); // HG:780-782: c has none
  assert.equal(priced.getCurrency(), null); // HG:170-174: c has none
  assertThrowsBridge(() => priced.setPrice(new BigDecimal('1')), UnsupportedOperationException,
    "Can't change the price of a group containing pieces with a price"); // HG:761-765
  const same = new HomeFurnitureGroup(pageArray(page, [homePiece('d', 10, 10, 10, 0, { price: new BigDecimal('5'), percentage: new BigDecimal('0.1'), currency: 'EUR' }),
    homePiece('e', 10, 10, 10, 0, { price: new BigDecimal('5'), percentage: new BigDecimal('0.10'), currency: 'EUR' })]), 'same');
  assert.equal(same.getValueAddedTaxPercentage(), null); // HG:781: BigDecimal.equals is scale sensitive, 0.1 and 0.10 differ (defect 579)
  assert.equal(same.getCurrency(), 'EUR'); // HG:164-176
  const mixed = new HomeFurnitureGroup(pageArray(page, [homePiece('f', 10, 10, 10, 0, { percentage: new BigDecimal('0.1'), currency: 'EUR' }),
    homePiece('g', 10, 10, 10, 0, { percentage: new BigDecimal('0.2'), currency: 'USD' })]), 'mixed');
  assert.equal(mixed.getValueAddedTaxPercentage(), null); // HG:781: another percentage
  assert.equal(mixed.getCurrency(), null); // HG:172: another currency
  const free = new HomeFurnitureGroup(pageArray(page, [homePiece('h', 10, 10, 10, 0), homePiece('i', 10, 10, 10, 0)]), 'free');
  assert.deepEqual([free.getPrice(), free.getValueAddedTax(), free.getPriceValueAddedTaxIncluded(), free.getValueAddedTaxPercentage()],
    [null, null, null, null]);
  free.setPrice(new BigDecimal('99')); // HG:766: super.setPrice
  assert.equal(free.getPrice().toString(), '99'); // HG:747-748: super.getPrice()
});

test('a HomeFurnitureGroup intersects a rectangle or contains a point when one of its pieces does (HG:1160-1184)', () => {
  const pieces = twoPieces(); // x 0..100 and 200..300, y 0..80
  const group = new HomeFurnitureGroup(pageArray(page, pieces), 'two');
  assert.deepEqual([group.intersectsRectangle(250, 40, 260, 50), group.intersectsRectangle(120, 10, 180, 20),
    group.containsPoint(250, 40, 0), group.containsPoint(150, 40, 0), group.containsPoint(50, 40, 0)], [true, false, true, false, true]);
});

test('HomeFurnitureGroup.addPieceOfFurniture and deletePieceOfFurniture change the pieces, their level and the group (HG:339-366, printed by OpenJDK 21)', () => {
  const ground = new Level('ground', 0, 12, 250);
  const d = homePiece('d', 10, 10, 10, 0);
  d.setX(-50);
  d.setY(-50);
  const e = homePiece('e', 10, 10, 10, 0);
  e.setX(-20);
  e.setY(-20);
  const group = new HomeFurnitureGroup(pageArray(page, [d, e]), 'g');
  const listed = group.getFurniture();
  assertStates([state(group)], [[-35.0, -35.0, 0.0, 40.0, 40.0, 10.0, 0.0, false]], 'made');
  const h = homePiece('h', 10, 10, 30, 0);
  h.setX(30);
  h.setY(-20);
  group.setLevel(ground);
  group.addPieceOfFurniture(h, 1); // HG:341-345
  assertStates([state(group)], [[-10.0, -35.0, 0.0, 90.0, 40.0, 30.0, 0.0, false]], 'added');
  assert.deepEqual([plain(group.getFurniture()).indexOf(h), h.getLevel(), listed.length], [1, ground, 2]); // a new list (HG:341)
  group.deletePieceOfFurniture(d); // HG:353-361
  assertStates([state(group)], [[5.0, -20.0, 0.0, 60.0, 10.0, 30.0, 0.0, false]], 'deleted');
  assert.deepEqual([group.getFurniture().length, d.getLevel()], [2, null]);
  e.setX(0);
  assertStates([state(group)], [[15.0, -20.0, 0.0, 40.0, 10.0, 30.0, 0.0, false]], 'child moved');
  d.setX(-100); // no longer listened to (HG:357)
  assertStates([state(group)], [[15.0, -20.0, 0.0, 40.0, 10.0, 30.0, 0.0, false]], 'deleted piece moved');
  group.deletePieceOfFurniture(d); // HG:354: not in the group, nothing
  assert.equal(group.getFurniture().length, 2);
  group.deletePieceOfFurniture(e);
  assertThrowsBridge(() => group.deletePieceOfFurniture(h), IllegalStateException, "Group can't be empty"); // HG:355, 363
  assert.deepEqual(plain(group.getFurniture()), [h]);
});

test('HomeFurnitureGroup.getAllFurniture lists the pieces then those of its groups, deep (HG:319-327)', () => {
  const outer = nestedGroup();
  const [a, inner] = plain(outer.getFurniture());
  assert.deepEqual(plain(outer.getAllFurniture()), [a, inner, ...plain(inner.getFurniture())]);
});

test('HomeFurnitureGroup.clone deep-clones its pieces, which move the clone and not the original (HG:1209-1219, printed by OpenJDK 21)', () => {
  const d = homePiece('d', 10, 10, 10, 0);
  d.setX(-20);
  d.setY(-20);
  const e = homePiece('e', 10, 10, 30, 0);
  e.setX(15);
  e.setY(-20);
  const group = new HomeFurnitureGroup(pageArray(page, [d, e]), 'g');
  group.setLevel(new Level('ground', 0, 12, 250));
  const clone = group.clone();
  assert.ok(clone instanceof HomeFurnitureGroup);
  assert.equal(clone.getId(), group.getId());
  assert.equal(clone.getLevel(), null); // HPF:1839
  const [d2, e2] = plain(clone.getFurniture());
  assert.notEqual(d2, d);
  assert.equal(d2.getId(), d.getId()); // HG:1214: piece.clone()
  d2.setX(-200);
  assertStates([state(clone), state(group)], [[-92.5, -20.0, 0.0, 225.0, 10.0, 30.0, 0.0, false],
    [-2.5, -20.0, 0.0, 45.0, 10.0, 30.0, 0.0, false]], 'clone');
  assert.equal(d.getX(), -20);
  assert.equal(e2.getX(), 15);
});

test('HomeFurnitureGroup.duplicate duplicates its pieces, with new ids, which move the copy and not the original (HG:1191-1203, printed by OpenJDK 21)', () => {
  const d = homePiece('d', 10, 10, 10, 0);
  d.setX(-20);
  d.setY(-20);
  const e = homePiece('e', 10, 10, 30, 0);
  e.setX(15);
  e.setY(-20);
  const group = new HomeFurnitureGroup(pageArray(page, [d, e]), 'g');
  const copy = group.duplicate();
  assert.ok(copy instanceof HomeFurnitureGroup);
  assert.notEqual(copy.getId(), group.getId());
  const [d2, e2] = plain(copy.getFurniture());
  assert.notEqual(d2.getId(), d.getId()); // HG:1197: piece.duplicate()
  e2.setY(100);
  assertStates([state(copy), state(group)], [[-2.5, 40.0, 0.0, 45.0, 130.0, 30.0, 0.0, false],
    [-2.5, -20.0, 0.0, 45.0, 10.0, 30.0, 0.0, false]], 'copy');
  assert.equal(e.getY(), -20);
});

test('each HomeFurnitureGroup constructor of an empty list throws Java\'s IndexOutOfBoundsException (defect 167)', () => {
  // HG:67 and HG:105: furniture.get(0) of an empty ArrayList. Printed by OpenJDK 21, for each of the four shapes:
  // java.lang.IndexOutOfBoundsException: Index 0 out of bounds for length 0
  const outOfBounds = (error) => error instanceof page.IndexOutOfBoundsException && error.message === 'Index 0 out of bounds for length 0'
    && error.__classes[1] === 'java.lang.IndexOutOfBoundsException';
  const empty = () => pageArray(page, []);
  assert.throws(() => new HomeFurnitureGroup(empty(), 'g'), outOfBounds);
  assert.throws(() => new HomeFurnitureGroup(empty(), homePiece('leading', 10, 10, 10, 0), 'g'), outOfBounds);
  assert.throws(() => new HomeFurnitureGroup(empty(), 0, false, 'g'), outOfBounds);
  assert.throws(() => new HomeFurnitureGroup('group-1', empty(), 0, false, 'g'), outOfBounds);
});

test('a resizable HomeFurnitureGroup of a piece that is not deformable resizes and scales its pieces all the same (HG:166-167, 979-1004, 1062-1086, printed by OpenJDK 21)', () => {
  // the group is resizable (every piece is) and not deformable (one piece is not); its setWidth (HG:979-1004) and scale
  // (HG:1062-1086) do not read the flag: keeping a piece's proportions is the controller's job
  const a = homePiece('a', 40, 20, 80, 0, { deformable: false });
  a.setX(20);
  a.setY(10);
  a.setAngle(0.5);
  const b = homePiece('b', 30, 30, 60, 0);
  b.setX(90);
  b.setY(40);
  const group = new HomeFurnitureGroup(pageArray(page, [a, b]), 'g');
  assert.deepEqual([group.isResizable(), group.isDeformable(), group.isTexturable()], [true, false, true]);
  assertStates([group, a, b].map(state), [[56.889503, 21.911652, 0.5, 116.16866, 40.710243, 80.0, 0.0, false],
    [20.0, 10.0, 0.5, 40.0, 20.0, 80.0, 0.0, false], [90.0, 40.0, 0.0, 30.0, 30.0, 60.0, 0.0, false]], 'made');
  group.setWidth(group.getWidth() * 1.5);
  assertStates([group, a, b].map(state), [[56.889503, 21.911652, 0.5, 174.25299, 40.710243, 80.0, 0.0, false],
    [3.2889252, 0.870697, 0.5, 60.0, 20.0, 80.0, 0.0, false], [106.55525, 49.044174, 0.0, 43.16374, 37.191383, 60.0, 0.0, false]], 'widened');
  group.scale(0.5);
  assertStates([group, a, b].map(state), [[56.889503, 21.911652, 0.5, 87.126495, 20.355122, 40.0, 0.0, false],
    [30.089214, 11.391174, 0.5, 30.0, 10.0, 40.0, 0.0, false], [81.72238, 35.477913, 0.0, 21.58187, 18.595692, 30.0, 0.0, false]], 'scaled');
});

test('a door bound to its wall is unbound when its group moves, turns or deepens it, not when the group is made or raised (HDW:384-425, HG:924-1036, printed by OpenJDK 21)', () => {
  const door = new HomeDoorOrWindow(new CatalogDoorOrWindow('Window', null, null, 120, 15, 100, 90, true, 0.75, 0.125,
    pageArray(page, []), null, null, false, 2048, 'AInvest', 0.5, true));
  door.setX(200);
  door.setY(80);
  door.setBoundToWall(true);
  const other = homePiece('c', 30, 30, 60, 0);
  other.setX(100);
  other.setY(80);
  const group = new HomeFurnitureGroup(pageArray(page, [other, door]), 'h');
  assert.equal(door.isBoundToWall(), true); // the group's creation moves no piece
  assertStates([group, door].map(state), [[172.5, 80.0, 0.0, 175.0, 30.0, 190.0, 0.0, false],
    [200.0, 80.0, 0.0, 120.0, 15.0, 100.0, 90.0, false]], 'made');
  group.setElevation(10);
  group.move(0, 0);
  assert.equal(door.isBoundToWall(), true); // HDW overrides setX, setY, setAngle and setDepth only, and the same x and y keep it
  group.move(10, 0);
  assert.equal(door.isBoundToWall(), false); // HG:946-956 -> HDW:384-389
  assertStates([group, door].map(state), [[182.5, 80.0, 0.0, 175.0, 30.0, 190.0, 10.0, false],
    [210.0, 80.0, 0.0, 120.0, 15.0, 100.0, 100.0, false]], 'moved');
  door.setBoundToWall(true);
  group.setAngle(0.5);
  assert.equal(door.isBoundToWall(), false); // HG:924-940 -> HDW:408-413
  assertStates([group, door].map(state), [[182.5, 80.0, 0.5, 175.0, 30.0, 190.0, 10.0, false],
    [206.63351, 93.184204, 0.5, 120.0, 15.0, 100.0, 100.0, false]], 'turned');
  door.setBoundToWall(true);
  group.setDepth(group.getDepth() * 2);
  assert.equal(door.isBoundToWall(), false); // HG:1011-1036 -> HDW:420-425
  assertStates([group, door].map(state), [[182.5, 80.0, 0.5, 175.0, 60.0, 190.0, 10.0, false],
    [206.63351, 93.18422, 0.5, 120.0, 30.0, 100.0, 100.0, false]], 'deepened');
});

// Plan 4, Task 7: the defects 176-178, and Java's NullPointerExceptions of updateLocationAndSize (stage 3). The values were printed by
// OpenJDK 21 running a probe of HomeFurnitureGroup.java of bb90e71, in the model package (for the package-private
// addPieceOfFurniture), on the same groups: a subclass of HomeFurnitureGroup whose getFurniture returns a new empty ArrayList, a
// subclass of HomePieceOfFurniture whose getLevel returns null at its first call and a level after.

/** Asserts that <code>call</code> throws Java's NullPointerException with <code>message</code>, the page's own TypeError. */
function assertThrowsNullPointer(call, message) {
  assert.throws(call, (error) => error instanceof PageTypeError && error.message === message);
}

/** Asserts that <code>call</code> throws the bridge IndexOutOfBoundsException with <code>message</code>. */
function assertThrowsOutOfBounds(call, message) {
  assert.throws(call, (error) => error instanceof page.IndexOutOfBoundsException && error.message === message
    && error.__classes[1] === 'java.lang.IndexOutOfBoundsException');
}

test('the price with tax of a group throws Java\'s NullPointerException after a priced piece, for a child group priced by its own price (defect 176)', () => {
  // HG:824-834: priceValueAddedTaxIncluded.add(piece.getPriceValueAddedTaxIncluded()), which is null for a child group without a
  // priced piece (HG:824-834) whose own price makes getPrice() not null (HG:747-748). Printed: price 15, the child group's price
  // with tax null, then java.lang.NullPointerException: Cannot read field "intCompact" because "augend" is null; the child group first,
  // 12 (its null, then the piece's 10 + 2)
  const inner = new HomeFurnitureGroup(pageArray(page, [homePiece('a', 10, 10, 10, 0)]), 'inner');
  inner.setPrice(new BigDecimal('5'));
  const outer = new HomeFurnitureGroup(pageArray(page, [homePiece('b', 10, 10, 10, 0, { price: new BigDecimal('10'), percentage: new BigDecimal('0.2') }),
    inner]), 'outer');
  assert.equal(outer.getPrice().toString(), '15');
  assert.equal(inner.getPriceValueAddedTaxIncluded(), null);
  assertThrowsNullPointer(() => outer.getPriceValueAddedTaxIncluded(), 'Cannot read field "intCompact" because "augend" is null');
  const reversed = new HomeFurnitureGroup(pageArray(page, [inner.clone(),
    homePiece('c', 10, 10, 10, 0, { price: new BigDecimal('10'), percentage: new BigDecimal('0.2') })]), 'reversed');
  assert.equal(reversed.getPriceValueAddedTaxIncluded().toString(), '12');
});

test('HomeFurnitureGroup.addPieceOfFurniture at an index out of the list throws Java\'s IndexOutOfBoundsException (defect 177)', () => {
  // HG:341-344: ArrayList.add(index, piece) checks the index in [0, size]. Printed for a group of two pieces, the group keeping them:
  // java.lang.IndexOutOfBoundsException: Index: 3, Size: 2, and Index: -1, Size: 2
  const group = new HomeFurnitureGroup(pageArray(page, twoPieces()), 'two');
  for (const index of [3, -1]) {
    assertThrowsOutOfBounds(() => group.addPieceOfFurniture(piece('extra'), index), `Index: ${index}, Size: 2`);
    assert.equal(group.getFurniture().length, 2);
  }
});

// A group whose getFurniture is empty: a subclass may return any list, and the listener (HG:294) and getFurnitureWithoutGroups
// (HG:307) call it
class EmptyFurnitureGroup extends HomeFurnitureGroup {
  getFurniture() { return pageArray(page, []); }
}

test('a piece moved in a group whose getFurniture is empty throws Java\'s IndexOutOfBoundsException (defect 178)', () => {
  // HG:283-296: the listener calls updateLocationAndSize(group.getFurniture(), ...), whose HG:164 reads furniture.get(0). Printed:
  // java.lang.IndexOutOfBoundsException: Index 0 out of bounds for length 0
  const child = piece('child');
  new EmptyFurnitureGroup(pageArray(page, [child]), 'empty');
  assertThrowsOutOfBounds(() => child.setX(100), 'Index 0 out of bounds for length 0');
});

test('updateLocationAndSize throws Java\'s NullPointerException for no piece once the groups are opened, or a level found late (HG:180-232)', () => {
  // HG:226-232: a group of a group whose getFurniture is empty finds no piece, and reads the center of a null rectangle. Printed
  // (compiled with -g; "<local8>" without it, docs/TESTING.md): java.lang.NullPointerException: Cannot invoke
  // "java.awt.geom.Rectangle2D.getCenterX()" because "unrotatedBoundingRectangle" is null
  const empty = new EmptyFurnitureGroup(pageArray(page, [piece('other')]), 'empty');
  assertThrowsNullPointer(() => new HomeFurnitureGroup(pageArray(page, [empty]), 'group'),
    'Cannot invoke "java.awt.geom.Rectangle2D.getCenterX()" because "unrotatedBoundingRectangle" is null');
  // HG:180-197: a piece without a level in the first loop and with one in the second leaves minLevel null. Printed (compiled with
  // -g; "<local5>" without it): java.lang.NullPointerException: Cannot invoke "com.eteks.sweethome3d.model.Level.getElevation()"
  // because "minLevel" is null
  const level = new Level('level', 0, 12, 250);
  class LateLevelPiece extends HomePieceOfFurniture {
    getLevel() {
      this.levelCalls = (this.levelCalls || 0) + 1;
      return this.levelCalls > 1 ? level : null;
    }
  }
  const late = new LateLevelPiece(catalogPiece('late', 10, 10, 10, 0));
  assertThrowsNullPointer(() => new HomeFurnitureGroup(pageArray(page, [late]), 'group'),
    'Cannot invoke "com.eteks.sweethome3d.model.Level.getElevation()" because "minLevel" is null');
});

test('a HomeFurnitureGroup reads each piece\'s price twice, and throws Java\'s NullPointerException when the second read is null (defect 207)', () => {
  // HG:739-745: piece.getPrice() for the test, then again for the value: price = piece.getPrice(), or price.add(piece.getPrice()).
  // Printed by OpenJDK 21 (a probe subclass of HomePieceOfFurniture whose getPrice, once armed, gives 5 then null, in a group after
  // a piece of price 10, then before it): java.lang.NullPointerException: Cannot read field "intCompact" because "augend" is null,
  // after 2 calls; first, the price 10 (the null of the second read stored, then the piece's 10), after 2 calls
  class FlipPricePiece extends HomePieceOfFurniture {
    getPrice() {
      if (!this.armed) {
        return super.getPrice();
      }
      this.calls = (this.calls || 0) + 1;
      return this.calls === 1 ? new BigDecimal('5') : null;
    }
  }
  const flip = new FlipPricePiece(catalogPiece('flip', 10, 10, 10, 0));
  const after = new HomeFurnitureGroup(pageArray(page, [homePiece('a', 10, 10, 10, 0, { price: new BigDecimal('10') }), flip]), 'after');
  flip.armed = true;
  assertThrowsNullPointer(() => after.getPrice(), 'Cannot read field "intCompact" because "augend" is null');
  assert.equal(flip.calls, 2);
  const first = new FlipPricePiece(catalogPiece('first', 10, 10, 10, 0));
  const before = new HomeFurnitureGroup(pageArray(page, [first, homePiece('b', 10, 10, 10, 0, { price: new BigDecimal('10') })]), 'first');
  first.armed = true;
  assert.equal(before.getPrice().toString(), '10');
  assert.equal(first.calls, 2);
});

// ---- Java's floats (the io wave's Task 5, ruling P5-C) ---------------------------------------------------------------------------
// tests/unit/fixtures/home-furniture-group/java-output.txt is what OpenJDK 21 printed running HomeFurnitureGroup.java of bb90e71 (its "#"
// lines are the program): three groups of two pieces, then each operation below, each followed by the group's location, sizes,
// elevations and angle and each piece's. The page runs the same calls with the same float inputs and prints the same line, a value
// that is not a float as its double: every line must be Java's. Before defects 268-277 every computed value was a double.
const GROUP_FIXTURE = fs.readFileSync(new URL('../../fixtures/home-furniture-group/java-output.txt', import.meta.url), 'utf8')
  .split('\n').filter((line) => line !== '' && !line.startsWith('#'));

/** Java's Float.toString of a float, or "<double> (not a float)". */
const javaFloat = (value) => (Math.fround(value) === value || value !== value ? page.Float.toString(value) : `${value} (not a float)`);

/** The line GroupProbe prints for a group. */
function groupState(group) {
  return [group.getX(), group.getY(), group.getWidth(), group.getDepth(), group.getHeight(), group.getWidthInPlan(), group.getDepthInPlan(),
    group.getHeightInPlan(), group.getElevation(), group.getDropOnTopElevation(), group.getAngle()].map(javaFloat).join(' ')
    + plain(group.getFurniture()).map((p) => ' | ' + [p.getX(), p.getY(), p.getWidth(), p.getDepth(), p.getHeight(), p.getElevation(),
      p.getAngle()].map(javaFloat).join(' ')).join('');
}

/**
 * GroupProbe's group(title, resizable, levels): its lines. <code>arg</code> makes the argument of each of the group's setters from
 * GroupProbe's (the float of it by default; Java's float parameter takes the float of a double, defect 287), and <code>scaleArg</code>
 * the argument of its scale (defect 290).
 */
function groupLines(title, resizable, levels, arg = Math.fround, scaleArg = Math.fround) {
  const f = Math.fround;
  const floatPiece = (name, w, d, h, elevation, dropOnTop, pieceResizable) => new HomePieceOfFurniture(new CatalogPieceOfFurniture(null,
    name, null, null, null, null, null, null, null, null, f(w), f(d), f(h), f(elevation), f(dropOnTop), true, null, null, false, null,
    null, pieceResizable, true, true, false, null, null, null));
  const p1 = floatPiece('p1', 30.7, 40.9, 50.3, 1.1, 0.7, resizable);
  p1.setX(f(10.1));
  p1.setY(f(20.3));
  p1.setAngle(f(0.3));
  const p2 = floatPiece('p2', 12.3, 8.1, 70.7, 2.3, 0.45, true);
  p2.setX(f(-15.7));
  p2.setY(f(5.9));
  p2.setAngle(f(1.7));
  if (levels) {
    p1.setLevel(new page.Level('L1', f(10.3), 12, 250));
    p2.setLevel(new page.Level('L2', f(25.7), 12, 250));
  }
  const group = new HomeFurnitureGroup(pageArray(page, [p1, p2]), f(0.4), false, 'G');
  const lines = [`${title} new: ${groupState(group)}`];
  const step = (name, call) => {
    call();
    lines.push(`${title} ${name}: ${groupState(group)}`);
  };
  step('setAngle(1.1)', () => group.setAngle(arg(1.1)));
  step('setX(33.3)', () => group.setX(arg(33.3)));
  step('setY(-7.7)', () => group.setY(arg(-7.7)));
  if (resizable) {
    step('setWidth(55.5)', () => group.setWidth(arg(55.5)));
    step('setDepth(44.4)', () => group.setDepth(arg(44.4)));
    step('setHeight(66.6)', () => group.setHeight(arg(66.6)));
    step('scale(1.3)', () => group.scale(scaleArg(1.3)));
  }
  step('setElevation(4.4)', () => group.setElevation(arg(4.4)));
  if (resizable) {
    step('setModelMirrored(true)', () => group.setModelMirrored(true));
  }
  step('p1.setX(12.7)', () => p1.setX(f(12.7)));
  step('p2.setElevation(3.9)', () => p2.setElevation(f(3.9)));
  return lines;
}

test('HomeFurnitureGroup computes its location and size and moves, turns, resizes and mirrors its pieces in Java\'s floats (HG:156-258, 924-1129, defects 268-277)', () => {
  // the fixture's lines, in order: "new" is updateLocationAndSize from the constructor (defect 268), then setAngle (269), setX (270),
  // setY (271), setWidth (272), setDepth (273), setHeight (274), scale (275), setElevation (276), setModelMirrored (277), and two
  // changes of a piece, which the group's listener answers with updateLocationAndSize (268)
  assert.deepEqual([...groupLines('group', true, false), ...groupLines('fixed', false, false), ...groupLines('levels', true, true)],
    GROUP_FIXTURE);
});

test('HomeFurnitureGroup\'s setters given a double take its float, as Java\'s float parameter does: the same lines as Java\'s (HG:924-1102, defect 287)', () => {
  // Java's setAngle, setX, setY, setWidth, setDepth, setHeight and setElevation take a float (HG:924, 946, 962, 979, 1011, 1043,
  // 1092): a caller's double reaches them as its float, the value GroupProbe passes, so the fixture's lines hold for the doubles too.
  // Before defect 287 they compared the double with the float they hold and moved the pieces by the double's difference (27 of these
  // 31 lines differed). scale(1.3) keeps its float argument here; its double is the test of defect 290 below.
  const double = (value) => value;
  assert.deepEqual([...groupLines('group', true, false, double), ...groupLines('fixed', false, false, double),
    ...groupLines('levels', true, true, double)], GROUP_FIXTURE);
});

test('HomeFurnitureGroup\'s setters given a double whose float the group holds change nothing and fire nothing, as Java\'s (HG:925, 947, 963, 980, 1012, 1044, 1093, defect 287)', () => {
  // Printed by OpenJDK 21 (GroupProbe's resizable group, a listener on the group and on both pieces, each setter given the float the
  // group holds, (float)0.4 for the angle): "setAngle((float)0.4) events 0 unchanged true", then "events 0 unchanged true" for setX,
  // setY, setWidth, setDepth, setHeight and setElevation. Before defect 287 setAngle(0.4) turned the pieces and fired 2 events here.
  const f = Math.fround;
  const floatPiece = (name, w, d, h, elevation, dropOnTop) => new HomePieceOfFurniture(new CatalogPieceOfFurniture(null, name, null,
    null, null, null, null, null, null, null, f(w), f(d), f(h), f(elevation), f(dropOnTop), true, null, null, false, null, null, true,
    true, true, false, null, null, null));
  const p1 = floatPiece('p1', 30.7, 40.9, 50.3, 1.1, 0.7);
  p1.setX(f(10.1));
  p1.setY(f(20.3));
  p1.setAngle(f(0.3));
  const p2 = floatPiece('p2', 12.3, 8.1, 70.7, 2.3, 0.45);
  p2.setX(f(-15.7));
  p2.setY(f(5.9));
  p2.setAngle(f(1.7));
  const group = new HomeFurnitureGroup(pageArray(page, [p1, p2]), f(0.4), false, 'G');
  let events = 0;
  const counter = { propertyChange() { events++; } };
  for (const object of [group, p1, p2]) {
    object.addPropertyChangeListener(counter);
  }
  const before = groupState(group);
  /** A double that is not a float, whose float is <code>value</code>. */
  const near = (value) => {
    const double = value * (1 + 2 ** -30);
    assert.ok(double !== value && f(double) === value);
    return double;
  };
  const calls = [['setAngle', 0.4], ['setX', near(group.getX())], ['setY', near(group.getY())], ['setWidth', near(group.getWidth())],
    ['setDepth', near(group.getDepth())], ['setHeight', near(group.getHeight())], ['setElevation', near(group.getElevation())]];
  for (const [setter, value] of calls) {
    group[setter](value);
    assert.equal(events, 0, setter);
    assert.equal(groupState(group), before, setter);
  }
  assert.equal(before, '1.9929965 16.872414 52.233437 43.76056 71.9 52.233437 43.76056 71.9 1.1 0.48970792 0.4 | 10.1 20.3 30.7 40.9 50.3 1.1 0.3'
    + ' | -15.7 5.9 12.3 8.1 70.7 2.3 1.7'); // printed by OpenJDK 21 (the probe's last line)
});

test('HomeFurnitureGroup.scale given a double takes its float, as Java\'s float parameter does: the same lines as Java\'s (HG:1062-1086, defect 290)', () => {
  // HomeFurnitureController.ts:2020-2024 and PlanController.ts:10313 give scale a double; Java's scale(float) takes its float, the
  // value GroupProbe passes. Before defect 290 the scale products used the double: 10 of these 31 lines differed.
  const double = (value) => value;
  assert.deepEqual([...groupLines('group', true, false, double, double), ...groupLines('fixed', false, false, double, double),
    ...groupLines('levels', true, true, double, double)], GROUP_FIXTURE);
});

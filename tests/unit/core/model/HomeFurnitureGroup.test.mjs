// Unit tests of the core's HomeFurnitureGroup constructors and its location and size listener
// (sh3djs/src/core/model/HomeFurnitureGroup.ts). Expected values: HomeFurnitureGroup.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/HomeFurnitureGroup.java`), cited HG:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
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
  assert.equal(new HomeFurnitureGroup(pageArray(page, turned), 'Turned').getAngle(), Math.PI / 2);
});

test('HomeFurnitureGroup(List, HomePieceOfFurniture, String) takes the angle of the leading piece', () => {
  // HG:77-81: this(furniture, leadingPiece.getAngle(), false, name)
  const pieces = twoPieces();
  pieces[1].setAngle(Math.PI / 2);
  const group = new HomeFurnitureGroup(pageArray(page, pieces), pieces[1], 'Led by the chair');
  assert.equal(group.getAngle(), Math.PI / 2);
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
  assert.equal(turned.getAngle(), Math.PI);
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

// Unit tests of the Selectable interface (sh3djs/src/core/model/Selectable.ts) through the classes that implement it: the three
// methods the signature audit lists for wave 1 (getPoints(), containsPoint(float, float, float), clone()) have no body of their own.
// Expected values: Selectable.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/Selectable.java`), cited S:<line>, and
// the implementations Room.java, Label.java, Compass.java and Wall.java, cited R:, L:, C: and W:.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray, plain } from '../../support/core.mjs';

const page = loadCore();
const { Room, Label, Compass, Wall } = page;

const RECTANGLE = [[0, 0], [500, 0], [500, 400], [0, 400]];
const room = () => new Room(pageArray(page, RECTANGLE));

test('Selectable.getPoints() returns the points of the shape surrounding the object', () => {
  // S:31 "the points of the shape surrounding this object"
  assert.deepEqual(plain(room().getPoints()), RECTANGLE); // Room.java:getPoints returns a copy of the room's points
  assert.deepEqual(plain(new Label('Kitchen', 10, 20).getPoints()), [[10, 20]]); // L:321-323
  // C:259-277: the square around the center, corners in Rectangle2D order, unrotated for a north direction of 0
  assert.deepEqual(plain(new Compass(100, 200, 50).getPoints()), [[75, 175], [125, 175], [125, 225], [75, 225]]);
  assert.deepEqual(plain(new Wall(0, 0, 500, 0, 10, 250).getPoints()), [[0, -5], [500, -5], [500, 5], [0, 5]]); // W:766-788
});

test('Selectable.containsPoint(float, float, float) tells whether the point is in the shape, within a margin', () => {
  // S:45-46
  const floor = room();
  assert.equal(floor.containsPoint(250, 200, 0), true);
  assert.equal(floor.containsPoint(600, 200, 0), false);
  // with a margin the shape must meet the square of side 2 * margin around the point (Room.java containsShapeAtWithMargin)
  assert.equal(floor.containsPoint(505, 200, 10), true);
  assert.equal(floor.containsPoint(520, 200, 10), false);
  // L:341-343: the point is within margin of the label's position on both axes
  const label = new Label('Kitchen', 10, 20);
  assert.equal(label.containsPoint(12, 21, 3), true);
  assert.equal(label.containsPoint(14, 20, 3), false);
  assert.equal(label.containsPoint(10, 20, 0), true);
  // C:296-303: the compass is a disk of its diameter
  const compass = new Compass(100, 200, 50);
  assert.equal(compass.containsPoint(100, 200, 0), true);
  assert.equal(compass.containsPoint(120, 220, 0), false); // inside the square, outside the disk (distance 28.3 > 25)
  assert.equal(compass.containsPoint(124, 200, 0), true);
  assert.equal(compass.containsPoint(130, 200, 6), true);
  assert.equal(compass.containsPoint(140, 200, 6), false);
  assert.equal(new Wall(0, 0, 500, 0, 10, 250).containsPoint(250, 4, 0), true);
});

test('Selectable.clone() returns a copy that does not share its changes with the original', () => {
  // S:53-56 "a clone of this object"; L:357-361, C:317-319
  const floor = room();
  floor.setName('Hall');
  const floorClone = floor.clone();
  assert.notEqual(floorClone, floor);
  assert.equal(floorClone.getName(), 'Hall');
  assert.deepEqual(plain(floorClone.getPoints()), RECTANGLE);
  floorClone.setName('Other');
  assert.equal(floor.getName(), 'Hall');
  const label = new Label('Kitchen', 10, 20);
  const labelClone = label.clone();
  assert.notEqual(labelClone, label);
  assert.equal(labelClone.getText(), 'Kitchen');
  labelClone.setX(99);
  assert.equal(label.getX(), 10);
  const compass = new Compass(100, 200, 50);
  const compassClone = compass.clone();
  assert.notEqual(compassClone, compass);
  assert.equal(compassClone.getDiameter(), 50);
  compassClone.setDiameter(80);
  assert.equal(compass.getDiameter(), 50);
  const wallClone = new Wall(0, 0, 500, 0, 10, 250).clone();
  assert.equal(wallClone.getXEnd(), 500);
});

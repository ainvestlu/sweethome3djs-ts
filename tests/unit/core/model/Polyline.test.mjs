// Unit tests of the core's Polyline constructors and addPoint (sh3djs/src/core/model/Polyline.ts).
// Expected values: Polyline.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/Polyline.java`), cited PL:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray, plain } from '../../support/core.mjs';

const page = loadCore();
const { Polyline } = page;
const { CapStyle, JoinStyle, DashStyle, ArrowStyle } = Polyline;
const POINTS = [[0, 0], [10, 0], [10, 10]];

function points() {
  return pageArray(page, POINTS.map((p) => [...p]));
}

test('Polyline(float[][]) is a thin black butt/miter solid line, open, with no arrows', () => {
  // PL:95-97: this(points, 1, BUTT, MITER, SOLID, NONE, NONE, false, 0xFF000000) -> PL:121-127 (dashOffset 0f) -> PL:133-148
  const line = new Polyline(points());
  assert.deepEqual(plain(line.getPoints()), POINTS); // PL:202, deepCopy PL:138
  assert.equal(line.getPointCount(), 3); // PL:209
  assert.equal(line.getThickness(), 1); // PL:313
  assert.equal(line.getCapStyle(), CapStyle.BUTT); // PL:332
  assert.equal(line.getJoinStyle(), JoinStyle.MITER); // PL:352
  assert.equal(line.getDashStyle(), DashStyle.SOLID); // PL:375
  assert.equal(line.getDashOffset(), 0); // PL:443
  assert.equal(line.getStartArrowStyle(), ArrowStyle.NONE); // PL:464
  assert.equal(line.getEndArrowStyle(), ArrowStyle.NONE); // PL:484
  assert.equal(line.isClosedPath(), false); // PL:504
  assert.equal(line.getColor(), 0xFF000000 | 0); // PL:522, the int 0xFF000000 is -16777216
  assert.match(line.getId(), /^polyline-/);
});

test('Polyline(String, float[][]) keeps the id and has the same defaults', () => {
  // PL:103-105: this(id, points, 1, BUTT, MITER, SOLID, 0f, NONE, NONE, false, 0xFF000000)
  const line = new Polyline('pl-1', points());
  assert.equal(line.getId(), 'pl-1');
  assert.deepEqual(plain(line.getPoints()), POINTS);
  assert.equal(line.getThickness(), 1);
  assert.equal(line.getCapStyle(), CapStyle.BUTT);
  assert.equal(line.getJoinStyle(), JoinStyle.MITER);
  assert.equal(line.getDashStyle(), DashStyle.SOLID);
  assert.equal(line.getDashOffset(), 0);
  assert.equal(line.getStartArrowStyle(), ArrowStyle.NONE);
  assert.equal(line.getEndArrowStyle(), ArrowStyle.NONE);
  assert.equal(line.isClosedPath(), false);
  assert.equal(line.getColor(), 0xFF000000 | 0);
});

test('Polyline(float[][], float, 3 styles, 2 arrow styles, boolean, int) keeps every value and a dash offset of 0', () => {
  // PL:110-115: this(points, thickness, capStyle, joinStyle, dashStyle, 0f, startArrowStyle, endArrowStyle, closedPath, color)
  const line = new Polyline(points(), 3, CapStyle.ROUND, JoinStyle.BEVEL, DashStyle.DOT, ArrowStyle.DELTA, ArrowStyle.OPEN, true, 0xFF112233 | 0);
  assert.deepEqual(plain(line.getPoints()), POINTS);
  assert.equal(line.getThickness(), 3);
  assert.equal(line.getCapStyle(), CapStyle.ROUND);
  assert.equal(line.getJoinStyle(), JoinStyle.BEVEL);
  assert.equal(line.getDashStyle(), DashStyle.DOT);
  assert.equal(line.getDashOffset(), 0);
  assert.equal(line.getStartArrowStyle(), ArrowStyle.DELTA);
  assert.equal(line.getEndArrowStyle(), ArrowStyle.OPEN);
  assert.equal(line.isClosedPath(), true);
  assert.equal(line.getColor(), 0xFF112233 | 0);
  assert.match(line.getId(), /^polyline-/);
});

test('Polyline(float[][], float, 3 styles, float, 2 arrow styles, boolean, int) keeps the dash offset', () => {
  // PL:121-127: this(createId("polyline"), points, thickness, ..., dashOffset, ...)
  const line = new Polyline(points(), 2, CapStyle.SQUARE, JoinStyle.ROUND, DashStyle.DASH, 1.5, ArrowStyle.DISC, ArrowStyle.NONE, false, 0xFF445566 | 0);
  assert.equal(line.getThickness(), 2);
  assert.equal(line.getCapStyle(), CapStyle.SQUARE);
  assert.equal(line.getJoinStyle(), JoinStyle.ROUND);
  assert.equal(line.getDashStyle(), DashStyle.DASH);
  assert.equal(line.getDashOffset(), 1.5);
  assert.equal(line.getStartArrowStyle(), ArrowStyle.DISC);
  assert.equal(line.getEndArrowStyle(), ArrowStyle.NONE);
  assert.equal(line.isClosedPath(), false);
  assert.equal(line.getColor(), 0xFF445566 | 0);
  assert.match(line.getId(), /^polyline-/);
});

test('Polyline(String, float[][], float, 3 styles, float, 2 arrow styles, boolean, int) keeps the id and every value', () => {
  // PL:133-148
  const line = new Polyline('pl-2', points(), 4, CapStyle.ROUND, JoinStyle.CURVED, DashStyle.DASH_DOT, 2.5, ArrowStyle.OPEN, ArrowStyle.DISC, true, 0xFF778899 | 0);
  assert.equal(line.getId(), 'pl-2');
  assert.deepEqual(plain(line.getPoints()), POINTS);
  assert.equal(line.getThickness(), 4);
  assert.equal(line.getCapStyle(), CapStyle.ROUND);
  assert.equal(line.getJoinStyle(), JoinStyle.CURVED);
  assert.equal(line.getDashStyle(), DashStyle.DASH_DOT);
  assert.equal(line.getDashOffset(), 2.5);
  assert.equal(line.getStartArrowStyle(), ArrowStyle.OPEN);
  assert.equal(line.getEndArrowStyle(), ArrowStyle.DISC);
  assert.equal(line.isClosedPath(), true);
  assert.equal(line.getColor(), 0xFF778899 | 0);
});

test('Polyline.addPoint(float, float) appends the point at the end', () => {
  // PL:245-247: addPoint(x, y, this.points.length); PL:258-261 inserts {x, y} at that index
  const line = new Polyline(points());
  line.addPoint(20, 30);
  assert.deepEqual(plain(line.getPoints()), [...POINTS, [20, 30]]);
  assert.equal(line.getPointCount(), 4);
});

test('Polyline.addPoint(float, float, int) inserts the point at the index and shifts the others', () => {
  // PL:253-268: new array of length + 1, the points before index, {x, y}, then the points from index
  const line = new Polyline(points());
  line.addPoint(5, 6, 1);
  assert.deepEqual(plain(line.getPoints()), [[0, 0], [5, 6], [10, 0], [10, 10]]);
  line.addPoint(7, 8, 0);
  assert.deepEqual(plain(line.getPoints())[0], [7, 8]);
  line.addPoint(9, 9, 5); // index == length is allowed (PL:254)
  assert.deepEqual(plain(line.getPoints())[5], [9, 9]);
  // PL:254-256: an index below 0 or above the length throws
  assert.throws(() => line.addPoint(1, 1, -1), /Invalid index -1/);
  assert.throws(() => line.addPoint(1, 1, 7), /Invalid index 7/);
});

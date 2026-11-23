// Unit tests of the core's Room (sh3djs/src/core/model/Room.ts) against the Java it was converted from.
// Expected values: Room.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/Room.java`).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray, plain } from '../../support/core.mjs';

const page = loadCore();
const { Room, IllegalStateException } = page;

const RECTANGLE = [[0, 0], [500, 0], [500, 400], [0, 400]];
const room = (points) => new Room(pageArray(page, points));

test('the constructor sets the Java defaults', () => {
  // Room.java:80-82 -> 87-98
  const rectangle = room(RECTANGLE);
  assert.match(rectangle.getId(), /^room-/); // Room.java:81 createId("room")
  assert.equal(rectangle.getName(), null);
  assert.equal(rectangle.getPointCount(), 4); // Room.java:223-225
  assert.equal(rectangle.isAreaVisible(), true); // Room.java:93
  assert.equal(rectangle.getNameYOffset(), -40); // Room.java:94
  assert.equal(rectangle.isFloorVisible(), true); // Room.java:95
  assert.equal(rectangle.isCeilingVisible(), true); // Room.java:96
  assert.equal(rectangle.isCeilingFlat(), true); // Room.java:97
  assert.equal(rectangle.getLevel(), null);
});

test('a room needs at least two points', () => {
  // Room.java:89-91: IllegalStateException
  assert.throws(() => room([[0, 0]]), (error) => error instanceof IllegalStateException
    && error.message === 'Room points must containt at least two points');
  assert.equal(room([[0, 0], [100, 0]]).getPointCount(), 2);
});

test('getArea of a rectangle and of an L-shaped room', () => {
  // Room.java:698-702: a singular area is |getSignedArea(points)| (Room.java:731-741, the shoelace formula)
  assert.equal(room(RECTANGLE).getArea(), 200000);
  // 400 x 400 minus the 200 x 200 corner
  assert.equal(room([[0, 0], [400, 0], [400, 200], [200, 200], [200, 400], [0, 400]]).getArea(), 120000);
  // The order of the points does not change the area (the absolute value, Room.java:702)
  assert.equal(room([...RECTANGLE].reverse()).getArea(), 200000);
});

test('isClockwise follows the sign of the shoelace sum', () => {
  // Room.java:747-749: getSignedArea(points) < 0. For (0,0) (500,0) (500,400) (0,400), Room.java:735-740 sums
  // 0 - 200000 - 200000 + 0 = -400000, halved to -200000: clockwise (y points down in the plan)
  assert.equal(room(RECTANGLE).isClockwise(), true);
  assert.equal(room([...RECTANGLE].reverse()).isClockwise(), false);
});

test('isSingular: one polygon, or two lobes of a crossed outline', () => {
  // Room.java:754-756: new Area(getShape()).isSingular()
  assert.equal(room(RECTANGLE).isSingular(), true);
  // (0,0) (200,200) (200,0) (0,200) crosses itself at (100,100): two triangles
  assert.equal(room([[0, 0], [200, 200], [200, 0], [0, 200]]).isSingular(), false);
});

test('containsPoint: inside, outside, and within a margin', () => {
  // Room.java:773-775 -> 816-822: margin 0 is shape.contains(x, y), otherwise the 2*margin square around the point must
  // intersect the shape; the shape is the closed path of the points (Room.java:827-840)
  const rectangle = room(RECTANGLE);
  assert.equal(rectangle.containsPoint(250, 200, 0), true);
  assert.equal(rectangle.containsPoint(600, 200, 0), false);
  assert.equal(rectangle.containsPoint(250, -1, 0), false);
  assert.equal(rectangle.containsPoint(503, 200, 5), true); // the square 498..508 overlaps the room
  assert.equal(rectangle.containsPoint(510, 200, 5), false); // the square 505..515 does not
});

test('the points are copied in and out', () => {
  // Room.java:92 copies the given points (deepCopy, Room.java:227-233); getPoints returns a copy (Room.java:215-217)
  const points = pageArray(page, RECTANGLE);
  const rectangle = new Room(points);
  points[1][0] = 9999;
  points[2] = pageArray(page, [1, 1]);
  assert.deepEqual(plain(rectangle.getPoints()), RECTANGLE);
  const copy = rectangle.getPoints();
  copy[0][0] = -1;
  copy.pop();
  assert.deepEqual(plain(rectangle.getPoints()), RECTANGLE);
  assert.equal(rectangle.getArea(), 200000);
});

test('addPoint appends or inserts, and refuses an index out of range', () => {
  // Room.java:261-263 adds at the end; Room.java:270-286 inserts at index, IndexOutOfBoundsException when
  // index < 0 or index > getPointCount()
  const triangle = room([[0, 0], [100, 0], [100, 100]]);
  triangle.addPoint(0, 100);
  assert.deepEqual(plain(triangle.getPoints()), [[0, 0], [100, 0], [100, 100], [0, 100]]);
  triangle.addPoint(50, -10, 1);
  assert.deepEqual(plain(triangle.getPoints()), [[0, 0], [50, -10], [100, 0], [100, 100], [0, 100]]);
  assert.throws(() => triangle.addPoint(0, 0, 6), (error) => error.message === 'Invalid index 6'
    && error.__classes.includes('java.lang.IndexOutOfBoundsException'));
  assert.throws(() => triangle.addPoint(0, 0, -1), (error) => error.message === 'Invalid index -1');
  assert.equal(triangle.getPointCount(), 5);
});

test('Room(String, float[][]) keeps the id and has the same defaults', () => {
  // Room.java:87-98: super(id), the points copied, the defaults of Room.java:93-97
  const rectangle = new Room('room-fixed', pageArray(page, RECTANGLE));
  assert.equal(rectangle.getId(), 'room-fixed');
  assert.deepEqual(plain(rectangle.getPoints()), RECTANGLE);
  assert.equal(rectangle.isAreaVisible(), true);
  assert.equal(rectangle.getNameYOffset(), -40);
  assert.equal(rectangle.isFloorVisible(), true);
  assert.equal(rectangle.isCeilingVisible(), true);
  assert.equal(rectangle.isCeilingFlat(), true);
  // Room.java:89-91 applies to this shape too
  assert.throws(() => new Room('room-short', pageArray(page, [[0, 0]])), (error) => error instanceof IllegalStateException);
});

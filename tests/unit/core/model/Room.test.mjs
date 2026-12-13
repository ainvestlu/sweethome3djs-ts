// Unit tests of the core's Room (sh3djs/src/core/model/Room.ts) against the Java it was converted from: its constructors, the points
// and their copies, the setters and their events, the area, the geometry and its caches, clone, and the round trip of its attributes.
// Expected values: Room.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/Room.java`), cited Room.java:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore, pageArray, plain } from '../../support/core.mjs';
import { exportHomeXml, loadGoldenPage, readHomeXml } from '../golden/homes.mjs';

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

// The tests below cover the rest of Room.java at bb90e71 (cited Room.java:<line> as above), HomeObject.java at bb90e71 (cited
// HomeObject.java:<line>) and, for the round trip, HomeXMLExporter.java and HomeXMLHandler.java at bb90e71. The values marked
// "printed by OpenJDK 21" were checked by running Room.java, HomeObject.java, Level.java, TextStyle.java and HomeTexture.java of
// bb90e71 (Ruling L). Areas, centers and angles are Java floats computed here in doubles: compared within 1E-5 relative (P3-C).
const TypeErrorOfPage = vm.runInContext('TypeError', page);
const { IllegalArgumentException, Level, TextStyle, HomeTexture, CatalogTexture } = page;

/** The events the room fires, as [property, old value, new value], arrays copied into this realm. */
function events(target) {
  const heard = [];
  target.addPropertyChangeListener((event) => heard.push([event.getPropertyName(), plain(event.getOldValue()), plain(event.getNewValue())]));
  return heard;
}

/** Asserts that actual is within 1E-5 relative of the Java float expected (P3-C). */
function assertCloseTo(actual, expected, message) {
  assert.ok(Math.abs(actual - expected) <= 1E-5 * Math.abs(expected), `${message}: ${actual} is not ${expected}`);
}

/** Java's IndexOutOfBoundsException with the given message (docs/TESTING.md, "Java exceptions in the core"). */
const indexOutOfBounds = (message) => (e) => e.message === message && e.__classes.includes('java.lang.IndexOutOfBoundsException');

test('Room(String, float[][]) refuses a null id, and both constructors throw a NullPointerException for null points (Room.java:80-92)', () => {
  // HomeObject.java:69-72: IllegalArgumentException("ID must exist"); deepCopy (Room.java:227-228) and Room.java:89 read the length of
  // null points. Printed by OpenJDK 21: 'ID must exist'; NullPointerException 'Cannot read the array length because "points" is null'
  // for Room(null) and Room("r", null); IllegalStateException for an empty array
  assert.throws(() => new Room(null, pageArray(page, RECTANGLE)), (e) => e instanceof IllegalArgumentException && e.message === 'ID must exist');
  assert.throws(() => new Room('r', null), TypeErrorOfPage);
  assert.throws(() => new Room(null), TypeErrorOfPage);
  assert.throws(() => room([]), (e) => e instanceof IllegalStateException && e.message === 'Room points must containt at least two points');
});

test('Room\'s other fields start at the Java defaults (Room.java:51-75, 87-98)', () => {
  // Printed by OpenJDK 21: name null, nameXOffset 0, nameYOffset -40, no styles, angles 0, areaVisible true, area offsets 0, floor and
  // ceiling visible, no colors or textures, shininess 0, ceilingFlat true, no level
  const rectangle = new Room('d', pageArray(page, RECTANGLE));
  assert.equal(rectangle.getNameXOffset(), 0);
  assert.equal(rectangle.getNameStyle(), null);
  assert.equal(rectangle.getNameAngle(), 0);
  assert.equal(rectangle.getAreaXOffset(), 0);
  assert.equal(rectangle.getAreaYOffset(), 0);
  assert.equal(rectangle.getAreaStyle(), null);
  assert.equal(rectangle.getAreaAngle(), 0);
  assert.equal(rectangle.getFloorColor(), null);
  assert.equal(rectangle.getFloorTexture(), null);
  assert.equal(rectangle.getFloorShininess(), 0);
  assert.equal(rectangle.getCeilingColor(), null);
  assert.equal(rectangle.getCeilingTexture(), null);
  assert.equal(rectangle.getCeilingShininess(), 0);
});

test('Room copies the points given to setPoints and those of each POINTS event (Review Focus 3)', () => {
  // Room.java:250 keeps deepCopy(points); the events of addPoint, setPoint, removePoint and move carry deepCopy(this.points)
  // (Room.java:285, 306, 331) or a copy made by getPoints (Room.java:846): changing them never changes the room. Printed by OpenJDK
  // 21: the points unchanged after each change below
  const rectangle = room(RECTANGLE);
  const set = pageArray(page, [[1, 1], [2, 2], [3, 1]]);
  rectangle.setPoints(set);
  set[0][0] = 42;
  set[1] = pageArray(page, [9, 9]);
  set.push(pageArray(page, [3, 3]));
  assert.deepEqual(plain(rectangle.getPoints()), [[1, 1], [2, 2], [3, 1]]);
  const values = [];
  rectangle.addPropertyChangeListener((event) => values.push(event.getNewValue()));
  rectangle.addPoint(4, 4);
  values[0][0][0] = 66;
  values[0].pop();
  rectangle.setPoint(5, 6, 1);
  values[1][1][0] = 66;
  rectangle.removePoint(0);
  values[2][0][0] = 66;
  rectangle.move(1, -1);
  values[3][0][0] = 66;
  values[3][1] = pageArray(page, [0, 0]);
  assert.deepEqual(plain(rectangle.getPoints()), [[6, 5], [4, 0], [5, 3]]);
});

test('Room.setPoints fires POINTS with the old points and the array given, and nothing for equal points (Room.java:239-255)', () => {
  // Arrays.deepEquals (Room.java:240) skips equal points; updatePoints fires (oldPoints, points), points the caller's array
  // (Room.java:254). Printed by OpenJDK 21: the new value is the given array
  const line = room([[0, 0], [1, 1]]);
  const given = [];
  line.addPropertyChangeListener((event) => given.push(event.getNewValue()));
  const heard = events(line);
  line.setPoints(pageArray(page, [[0, 0], [1, 1]]));
  assert.deepEqual(heard, []);
  const newPoints = pageArray(page, [[1, 1], [2, 2], [5, 0]]);
  line.setPoints(newPoints);
  assert.deepEqual(heard, [['POINTS', [[0, 0], [1, 1]], [[1, 1], [2, 2], [5, 0]]]]);
  assert.equal(given[0], newPoints);
  assert.equal(line.getPointCount(), 3);
});

test('Room.setPoints(null) throws a NullPointerException and changes nothing (Room.java:239-255)', () => {
  // Arrays.deepEquals(points, null) is false, then deepCopy(null) reads its length; printed by OpenJDK 21: NullPointerException
  // 'Cannot read the array length because "points" is null', the points unchanged, no event. The parameter is typed non-null, so the
  // runtime's TypeError stands for it (docs/TESTING.md, "Java exceptions in the core"); its message is the runtime's
  const rectangle = room(RECTANGLE);
  const heard = events(rectangle);
  assert.throws(() => rectangle.setPoints(null), TypeErrorOfPage);
  assert.deepEqual(plain(rectangle.getPoints()), RECTANGLE);
  assert.deepEqual(heard, []);
});

test('Room.addPoint, setPoint, removePoint and move fire POINTS with the new points (Room.java:261-332, 844-853)', () => {
  // Printed by OpenJDK 21 from [[1,1],[2,2]]: addPoint(3, 3) -> [[1,1],[2,2],[3,3]]; addPoint(0, 5, 0) -> [[0,5],[1,1],[2,2],[3,3]];
  // setPoint(5, 6, 1) -> [[0,5],[5,6],[2,2],[3,3]], the same point again silent (Room.java:297-298); removePoint(0) ->
  // [[5,6],[2,2],[3,3]]; move(1, -1) -> [[6,5],[3,1],[4,2]]; move(0, 0) silent (Room.java:845)
  const moved = room([[1, 1], [2, 2]]);
  const heard = events(moved);
  moved.addPoint(3, 3);
  moved.addPoint(0, 5, 0);
  moved.setPoint(5, 6, 1);
  moved.setPoint(5, 6, 1);
  moved.removePoint(0);
  moved.move(1, -1);
  moved.move(0, 0);
  assert.deepEqual(heard, [
    ['POINTS', [[1, 1], [2, 2]], [[1, 1], [2, 2], [3, 3]]],
    ['POINTS', [[1, 1], [2, 2], [3, 3]], [[0, 5], [1, 1], [2, 2], [3, 3]]],
    ['POINTS', [[0, 5], [1, 1], [2, 2], [3, 3]], [[0, 5], [5, 6], [2, 2], [3, 3]]],
    ['POINTS', [[0, 5], [5, 6], [2, 2], [3, 3]], [[5, 6], [2, 2], [3, 3]]],
    ['POINTS', [[5, 6], [2, 2], [3, 3]], [[6, 5], [3, 1], [4, 2]]],
  ]);
});

test('Room.setPoint and removePoint throw IndexOutOfBoundsException out of range, and removePoint keeps one point (Room.java:293-320)', () => {
  // Printed by OpenJDK 21: java.lang.IndexOutOfBoundsException 'Invalid index <index>'; removePoint(0) of a room of one point throws
  // IllegalStateException 'Room points must containt at least one point', removePoint(1) of it 'Invalid index 1', removePoint(0) of a
  // room without points 'Invalid index 0'; nothing changed
  const triangle = room([[6, 5], [3, 1], [4, 2]]);
  assert.throws(() => triangle.setPoint(0, 0, -1), indexOutOfBounds('Invalid index -1'));
  assert.throws(() => triangle.setPoint(0, 0, 3), indexOutOfBounds('Invalid index 3'));
  assert.throws(() => triangle.removePoint(-1), indexOutOfBounds('Invalid index -1'));
  assert.throws(() => triangle.removePoint(3), indexOutOfBounds('Invalid index 3'));
  assert.deepEqual(plain(triangle.getPoints()), [[6, 5], [3, 1], [4, 2]]);
  const single = room(RECTANGLE);
  single.setPoints(pageArray(page, [[5, 5]]));
  assert.throws(() => single.removePoint(0), (e) => e instanceof IllegalStateException
    && e.message === 'Room points must containt at least one point');
  assert.throws(() => single.removePoint(1), indexOutOfBounds('Invalid index 1'));
  assert.deepEqual(plain(single.getPoints()), [[5, 5]]);
  single.setPoints(pageArray(page, []));
  assert.throws(() => single.removePoint(0), indexOutOfBounds('Invalid index 0'));
});

test('Room\'s bounds follow its points (Room.java:338-354, 827-839)', () => {
  // Printed by OpenJDK 21: min [-10, -7.5] max [30, 40]; after setPoint(100, 200, 0) min [12.25, -7.5] max [100, 200]; after
  // addPoint(-50, -60) min [-50, -60]; after removePoint(3) max [100, 200]; after move(1, 2) min [13.25, -5.5] max [101, 202]; after
  // setPoints of the rectangle min [0, 0] max [500, 400]
  const bounded = room([[-10, 5], [30, -7.5], [12.25, 40]]);
  assert.deepEqual(plain(bounded.getBoundsMinimumCoordinates()), [-10, -7.5]);
  assert.deepEqual(plain(bounded.getBoundsMaximumCoordinates()), [30, 40]);
  bounded.setPoint(100, 200, 0);
  assert.deepEqual(plain(bounded.getBoundsMinimumCoordinates()), [12.25, -7.5]);
  assert.deepEqual(plain(bounded.getBoundsMaximumCoordinates()), [100, 200]);
  bounded.addPoint(-50, -60);
  assert.deepEqual(plain(bounded.getBoundsMinimumCoordinates()), [-50, -60]);
  assert.deepEqual(plain(bounded.getBoundsMaximumCoordinates()), [100, 200]);
  bounded.removePoint(3);
  assert.deepEqual(plain(bounded.getBoundsMaximumCoordinates()), [100, 200]);
  bounded.move(1, 2);
  assert.deepEqual(plain(bounded.getBoundsMinimumCoordinates()), [13.25, -5.5]);
  assert.deepEqual(plain(bounded.getBoundsMaximumCoordinates()), [101, 202]);
  bounded.setPoints(pageArray(page, RECTANGLE));
  assert.deepEqual(plain(bounded.getBoundsMinimumCoordinates()), [0, 0]);
  assert.deepEqual(plain(bounded.getBoundsMaximumCoordinates()), [500, 400]);
});

test('Room\'s area follows every change of its points (Room.java:251-253, 282-284, 303-305, 328-330, 698-729)', () => {
  // The shape, bounds and area caches are dropped with each change of the points, and nothing else changes them. Printed by OpenJDK
  // 21 from the rectangle: 200000; setPoint(1000, 0, 1) 300000; addPoint(-500, 200, 0) 400000; removePoint(0) 300000; move(5, 5)
  // 300000, containsPoint(1000, 6, 0) true and (1004, 6, 0) false; setPoints of [[0,0],[10,0],[10,10]] 50, containsPoint(1000, 6, 0)
  // false
  const changed = room(RECTANGLE);
  assert.equal(changed.getArea(), 200000);
  changed.setName('cached');
  changed.setPoint(1000, 0, 1);
  assert.equal(changed.getArea(), 300000);
  changed.addPoint(-500, 200, 0);
  assert.equal(changed.getArea(), 400000);
  changed.removePoint(0);
  assert.equal(changed.getArea(), 300000);
  changed.move(5, 5);
  assert.equal(changed.getArea(), 300000);
  assert.equal(changed.containsPoint(1000, 6, 0), true);
  assert.equal(changed.containsPoint(1004, 6, 0), false);
  changed.setPoints(pageArray(page, [[0, 0], [10, 0], [10, 10]]));
  assert.equal(changed.getArea(), 50);
  assert.equal(changed.containsPoint(1000, 6, 0), false);
});

test('Room.getArea sums the outlines of a room that is not one polygon (Room.java:698-729)', () => {
  // Room.java:703-725 adds the signed areas of the outlines of new Area(getShape()). Printed by OpenJDK 21: the crossed square
  // [[0,0],[200,200],[200,0],[0,200]] 20000.0; [[0,0],[300,300],[300,0],[0,200]] 39000.0; the bow tie [[0,0],[100,0],[100,100],
  // [50,100],[50,-50],[0,-50]] 7500.0 and not singular; a segment 0.0 and not clockwise; the triangle of floats
  // [[0.1,0.2],[10.3,0.2],[10.3,7.7]] 38.25
  assert.equal(room([[0, 0], [200, 200], [200, 0], [0, 200]]).getArea(), 20000);
  assert.equal(room([[0, 0], [300, 300], [300, 0], [0, 200]]).getArea(), 39000);
  const bow = room([[0, 0], [100, 0], [100, 100], [50, 100], [50, -50], [0, -50]]);
  assert.equal(bow.getArea(), 7500);
  assert.equal(bow.isSingular(), false);
  const segment = room([[0, 0], [10, 0]]);
  assert.equal(segment.getArea(), 0);
  assert.equal(segment.isClockwise(), false);
  assertCloseTo(room([[0.1, 0.2], [10.3, 0.2], [10.3, 7.7]]).getArea(), 38.25, 'triangle');
});

test('Each Room setter stores its value and fires its property once, with the old and the new value (Room.java:120-681)', () => {
  // Each fires when the value differs (!=, or equals for the name, the colors and the textures). Printed by OpenJDK 21 with the same
  // calls: NAME null->Kitchen, Kitchen->null; NAME_X_OFFSET 0->1.5; NAME_Y_OFFSET -40->2.5; NAME_STYLE; AREA_VISIBLE true->false;
  // AREA_X_OFFSET 0->3.5; AREA_Y_OFFSET 0->4.5; AREA_STYLE; FLOOR_COLOR null->1193046, back to null; FLOOR_TEXTURE (an equal texture
  // silent), back to null; FLOOR_VISIBLE true->false; FLOOR_SHININESS 0->0.25; CEILING_COLOR null->6636321, back to null;
  // CEILING_TEXTURE, back to null; CEILING_VISIBLE true->false; CEILING_SHININESS 0->0.75; CEILING_FLAT true->false; LEVEL null->l1,
  // back to null
  const styled = new Room('st', pageArray(page, RECTANGLE));
  const heard = [];
  styled.addPropertyChangeListener((event) => heard.push([event.getPropertyName(), event.getOldValue(), event.getNewValue()]));
  const style = new TextStyle(12);
  const level = new Level('l1', 'L1', 100, 12, 250);
  const texture = new HomeTexture(new CatalogTexture('t', null, 10, 20));
  const calls = [
    ['setName', 'getName', 'Kitchen', 'NAME', null],
    ['setNameXOffset', 'getNameXOffset', 1.5, 'NAME_X_OFFSET', 0],
    ['setNameYOffset', 'getNameYOffset', 2.5, 'NAME_Y_OFFSET', -40],
    ['setNameStyle', 'getNameStyle', style, 'NAME_STYLE', null],
    ['setAreaVisible', 'isAreaVisible', false, 'AREA_VISIBLE', true],
    ['setAreaXOffset', 'getAreaXOffset', 3.5, 'AREA_X_OFFSET', 0],
    ['setAreaYOffset', 'getAreaYOffset', 4.5, 'AREA_Y_OFFSET', 0],
    ['setAreaStyle', 'getAreaStyle', style, 'AREA_STYLE', null],
    ['setFloorColor', 'getFloorColor', 0x123456, 'FLOOR_COLOR', null],
    ['setFloorTexture', 'getFloorTexture', texture, 'FLOOR_TEXTURE', null],
    ['setFloorVisible', 'isFloorVisible', false, 'FLOOR_VISIBLE', true],
    ['setFloorShininess', 'getFloorShininess', 0.25, 'FLOOR_SHININESS', 0],
    ['setCeilingColor', 'getCeilingColor', 0x654321, 'CEILING_COLOR', null],
    ['setCeilingTexture', 'getCeilingTexture', texture, 'CEILING_TEXTURE', null],
    ['setCeilingVisible', 'isCeilingVisible', false, 'CEILING_VISIBLE', true],
    ['setCeilingShininess', 'getCeilingShininess', 0.75, 'CEILING_SHININESS', 0],
    ['setCeilingFlat', 'isCeilingFlat', false, 'CEILING_FLAT', true],
    ['setLevel', 'getLevel', level, 'LEVEL', null],
  ];
  for (const [setter, getter, value, property, oldValue] of calls) {
    styled[setter](value);
    styled[setter](value);
    assert.equal(styled[getter](), value, getter);
    assert.deepEqual(heard.splice(0), [[property, oldValue, value]], setter);
  }
  // an equal texture is not set again (Room.java:514-515, 594-595), null comes back, and null again is silent
  for (const [setter, getter, property] of [['setFloorTexture', 'getFloorTexture', 'FLOOR_TEXTURE'],
    ['setCeilingTexture', 'getCeilingTexture', 'CEILING_TEXTURE']]) {
    styled[setter](new HomeTexture(new CatalogTexture('t', null, 10, 20)));
    assert.equal(styled[getter](), texture, getter);
    styled[setter](null);
    styled[setter](null);
    assert.deepEqual(heard.splice(0), [[property, texture, null]], setter);
  }
  for (const [setter, property, oldValue] of [['setName', 'NAME', 'Kitchen'], ['setFloorColor', 'FLOOR_COLOR', 0x123456],
    ['setCeilingColor', 'CEILING_COLOR', 0x654321], ['setLevel', 'LEVEL', level]]) {
    styled[setter](null);
    styled[setter](null);
    assert.deepEqual(heard.splice(0), [[property, oldValue, null]], setter);
  }
});

test('Room.setNameAngle and setAreaAngle keep the angle between 0 and 2 PI (Room.java:201-209, 446-454)', () => {
  // (angle % TWICE_PI + TWICE_PI) % TWICE_PI, the same angle again silent. Printed by OpenJDK 21: setNameAngle(-1) 5.2831855,
  // setNameAngle((float)(3 * Math.PI)) 3.1415927, setNameAngle(0.25f) twice 0.25 (one event); setAreaAngle(-1) 5.2831855,
  // setAreaAngle(0.5f) twice 0.5 (one event), setAreaAngle((float)(4 * Math.PI + 0.5)) 0.50000036. The arguments below are those
  // floats (Math.fround), as the Java calls pass floats
  const turned = room(RECTANGLE);
  const heard = events(turned);
  turned.setNameAngle(-1);
  assertCloseTo(turned.getNameAngle(), 5.2831855, 'nameAngle(-1)');
  turned.setNameAngle(Math.fround(3 * Math.PI));
  assertCloseTo(turned.getNameAngle(), 3.1415927, 'nameAngle(3 PI)');
  turned.setNameAngle(0.25);
  turned.setNameAngle(0.25);
  assert.equal(turned.getNameAngle(), 0.25);
  turned.setAreaAngle(-1);
  assertCloseTo(turned.getAreaAngle(), 5.2831855, 'areaAngle(-1)');
  turned.setAreaAngle(0.5);
  turned.setAreaAngle(0.5);
  assert.equal(turned.getAreaAngle(), 0.5);
  turned.setAreaAngle(Math.fround(4 * Math.PI + 0.5));
  assertCloseTo(turned.getAreaAngle(), 0.50000036, 'areaAngle(4 PI + 0.5)');
  assert.deepEqual(heard.map(([property]) => property),
    ['NAME_ANGLE', 'NAME_ANGLE', 'NAME_ANGLE', 'AREA_ANGLE', 'AREA_ANGLE', 'AREA_ANGLE']);
});

test('Room.setNameAngle and setAreaAngle store the float Java casts the angle to (Room.java:203, 448, defects 258 and 259)', () => {
  // Room.java:203, 448: (float)((angle % TWICE_PI + TWICE_PI) % TWICE_PI). Printed by OpenJDK 21: setNameAngle(-1.5f) then
  // setNameAngle(4.7831855f), setAreaAngle(7.5f) then setAreaAngle(1.2168146f): nameAngle 4.7831855, areaAngle 1.2168146, the events
  // [NAME_ANGLE 0.0 -> 4.7831855, AREA_ANGLE 0.0 -> 1.2168146] (the same float again is silent)
  const turned = room(RECTANGLE);
  const heard = events(turned);
  turned.setNameAngle(-1.5);
  turned.setNameAngle(Math.fround(4.7831855));
  turned.setAreaAngle(7.5);
  turned.setAreaAngle(Math.fround(1.2168146));
  assert.equal(turned.getNameAngle(), Math.fround(4.7831855));
  assert.equal(turned.getAreaAngle(), Math.fround(1.2168146));
  assert.deepEqual(heard.map(([property, oldValue, newValue]) => [property, oldValue, newValue]),
    [['NAME_ANGLE', 0, Math.fround(4.7831855)], ['AREA_ANGLE', 0, Math.fround(1.2168146)]]);
});

test('Room.isAtLevel is true at its level, or at a level of the same elevation and a higher elevation index (Room.java:688-693)', () => {
  // Printed by OpenJDK 21: no level at null true, at a1 false; at a1: a1 true, null false, a2 (same elevation, index 1) true, a3 (other
  // elevation) false; at a2: a1 false
  const a1 = new Level('a1', 'A1', 100, 12, 250);
  const a2 = new Level('a2', 'A2', 100, 12, 250);
  a2.setElevationIndex(1);
  const a3 = new Level('a3', 'A3', 200, 12, 250);
  const leveled = room(RECTANGLE);
  assert.equal(leveled.isAtLevel(null), true);
  assert.equal(leveled.isAtLevel(a1), false);
  leveled.setLevel(a1);
  assert.equal(leveled.isAtLevel(a1), true);
  assert.equal(leveled.isAtLevel(null), false);
  assert.equal(leveled.isAtLevel(a2), true);
  assert.equal(leveled.isAtLevel(a3), false);
  leveled.setLevel(a2);
  assert.equal(leveled.isAtLevel(a1), false);
});

test('Room.intersectsRectangle and getPointIndexAt read the shape and the points (Room.java:763-789)', () => {
  // Printed by OpenJDK 21 for the rectangle: intersectsRectangle(10, 10, 20, 20) true, (20, 20, 10, 10) true, (-10, -10, 10, 10) true,
  // (600, 0, 700, 100) false, (500, 100, 600, 200) false (touching the edge), (-1, -1, 501, 401) true; getPointIndexAt(0, 0, 0) 0,
  // (498, 3, 2) -1, (498, 3, 3) 1, (250, 200, 10) -1, (-2, 401, 2) 3
  const rectangle = room(RECTANGLE);
  assert.equal(rectangle.intersectsRectangle(10, 10, 20, 20), true);
  assert.equal(rectangle.intersectsRectangle(20, 20, 10, 10), true);
  assert.equal(rectangle.intersectsRectangle(-10, -10, 10, 10), true);
  assert.equal(rectangle.intersectsRectangle(600, 0, 700, 100), false);
  assert.equal(rectangle.intersectsRectangle(500, 100, 600, 200), false);
  assert.equal(rectangle.intersectsRectangle(-1, -1, 501, 401), true);
  assert.equal(rectangle.getPointIndexAt(0, 0, 0), 0);
  assert.equal(rectangle.getPointIndexAt(498, 3, 2), -1);
  assert.equal(rectangle.getPointIndexAt(498, 3, 3), 1);
  assert.equal(rectangle.getPointIndexAt(250, 200, 10), -1);
  assert.equal(rectangle.getPointIndexAt(-2, 401, 2), 3);
});

test('Room\'s center and the points where its name and area are shown (Room.java:459-480, 796-809)', () => {
  // Printed by OpenJDK 21 for [[-10,5],[30,-7.5],[12.25,40]]: xCenter 10.0, yCenter 16.25; with name offsets (5, -10) and area offsets
  // (-5, 10): isNameCenterPointAt(15, 6.25, 0) true, (16, 6.25, 0) false, (16, 7.25, 1) true, (16, 8.25, 1) false;
  // isAreaCenterPointAt(5, 26.25, 0) true, (5, 28.25, 1) false, (3, 26.25, 2) true, (2, 26.25, 2) false
  const centered = room([[-10, 5], [30, -7.5], [12.25, 40]]);
  assert.equal(centered.getXCenter(), 10);
  assert.equal(centered.getYCenter(), 16.25);
  centered.setNameXOffset(5);
  centered.setNameYOffset(-10);
  centered.setAreaXOffset(-5);
  centered.setAreaYOffset(10);
  assert.equal(centered.isNameCenterPointAt(15, 6.25, 0), true);
  assert.equal(centered.isNameCenterPointAt(16, 6.25, 0), false);
  assert.equal(centered.isNameCenterPointAt(16, 7.25, 1), true);
  assert.equal(centered.isNameCenterPointAt(16, 8.25, 1), false);
  assert.equal(centered.isAreaCenterPointAt(5, 26.25, 0), true);
  assert.equal(centered.isAreaCenterPointAt(5, 28.25, 1), false);
  assert.equal(centered.isAreaCenterPointAt(3, 26.25, 2), true);
  assert.equal(centered.isAreaCenterPointAt(2, 26.25, 2), false);
});

test('Room.clone has the same id, points and properties, no level, no listeners, and changes apart (Room.java:858-863, HomeObject.java:313-326)', () => {
  // Printed by OpenJDK 21: clone k null b N, the rectangle, area 200000.0; setPoint(4, 4, 0), setName("M") and move(1, 1) of the clone
  // leave the original's points and name, fire none of its listeners, and the clone's points are [[5,5],[501,1],[501,401],[1,401]]
  const original = new Room('k', pageArray(page, RECTANGLE));
  original.setLevel(new Level('l1', 'L1', 100, 12, 250));
  original.setProperty('a', 'b');
  original.setName('N');
  const heard = events(original);
  const clone = original.clone();
  assert.ok(clone instanceof Room);
  assert.equal(clone.getId(), 'k');
  assert.equal(clone.getLevel(), null);
  assert.equal(clone.getProperty('a'), 'b');
  assert.equal(clone.getName(), 'N');
  assert.deepEqual(plain(clone.getPoints()), RECTANGLE);
  assert.equal(clone.getArea(), 200000);
  clone.setPoint(4, 4, 0);
  clone.setName('M');
  clone.move(1, 1);
  assert.deepEqual(plain(original.getPoints()), RECTANGLE);
  assert.equal(original.getName(), 'N');
  assert.deepEqual(heard, []);
  assert.deepEqual(plain(clone.getPoints()), [[5, 5], [501, 1], [501, 401], [1, 401]]);
});

test('The room attributes the golden homes leave at their defaults round trip through HomeXMLExporter and HomeXMLHandler (Review Focus 5)', () => {
  // The golden structure home (tests/unit/core/golden/homes.mjs) writes a name, both angles and offsets, areaVisible true, floor and
  // ceiling hidden with colors, shininess and textures, ceilingFlat true, both text styles, a level and a property; its landing and the
  // fixture's room keep the other defaults. The rest is here: areaVisible false and ceilingFlat false (HomeXMLExporter.java:645, 655
  // write them only when true; HomeXMLHandler.java:1551, 1578 read an absent attribute as false), a name offset of 0 (written, its
  // default being -40, HomeXMLExporter.java:644), negative offsets, an angle normalised from a negative one, floor and ceiling visible
  // with a color, and a room of two points with fractional coordinates. Each reads back with the same values
  // (HomeXMLHandler.java:1519-1578).
  const golden = loadGoldenPage();
  const home = new golden.Home(250);
  const R = golden.Room;
  const hidden = new R('room-hidden-area', pageArray(golden, [[1.5, -2.25], [10, 20]]));
  hidden.setAreaVisible(false);
  hidden.setCeilingFlat(false);
  hidden.setNameYOffset(0);
  hidden.setNameXOffset(-12.5);
  hidden.setAreaXOffset(-0.5);
  hidden.setAreaYOffset(-7.75);
  hidden.setAreaAngle(-1.5);
  const colored = new R('room-colored', pageArray(golden, [[0, 0], [100, 0], [100, 50]]));
  colored.setName('Salón & <comedor>');
  colored.setFloorColor(0x00112233);
  colored.setCeilingColor(0x00445566);
  colored.setFloorShininess(0.5);
  const rooms = [hidden, colored];
  for (const each of rooms) {
    home.addRoom(each);
  }
  const xml = exportHomeXml(golden, home);
  // areaAngle: Java stores (float) of the normalised angle (Room.java:448) and writes '4.7831855' (HomeXMLExporter.java:646, printed
  // by OpenJDK 21), as the exporter now does (Float.toString, docs/FORK.md, defect 251); before, the shortest text of the core's double
  assert.match(xml, /<room id='room-hidden-area' nameXOffset='-12.5' nameYOffset='0.0' areaAngle='4.7831855' areaXOffset='-0.5' areaYOffset='-7.75'>/);
  assert.match(xml, /<room id='room-colored' name='Salón &amp; &lt;comedor>' areaVisible='true' floorColor='00112233' floorShininess='0.5' ceilingColor='00445566' ceilingFlat='true'>/);
  const reread = Array.from(readHomeXml(golden, xml).getRooms());
  const state = (each) => [each.getId(), plain(each.getPoints()), each.getName(), each.getNameXOffset(), each.getNameYOffset(),
    each.getNameAngle(), each.isAreaVisible(), each.getAreaXOffset(), each.getAreaYOffset(), each.getAreaAngle(), each.isFloorVisible(),
    each.getFloorColor(), each.getFloorShininess(), each.isCeilingVisible(), each.getCeilingColor(), each.getCeilingShininess(),
    each.isCeilingFlat(), each.getNameStyle(), each.getAreaStyle(), each.getFloorTexture(), each.getCeilingTexture()];
  assert.deepEqual(reread.map(state), rooms.map(state));
});

test('Room.setPoints compares the points as Arrays.deepEquals does: -0 is not 0, Infinity is not NaN (defect 78)', () => {
  // Room.java:240: Arrays.deepEquals compares the rows as Arrays.equals(float[], float[]), the bits (Float.equals): printed by OpenJDK 21
  // from [[0,0],[1,1]]: [[-0,0],[1,1]] fires POINTS and is stored (1 / x is -Infinity), [[NaN,0],[1,1]] fires, the same again is
  // silent, [[Infinity,0],[1,1]] fires
  const line = room([[0, 0], [1, 1]]);
  const heard = events(line);
  line.setPoints(pageArray(page, [[-0, 0], [1, 1]]));
  assert.ok(Object.is(line.getPoints()[0][0], -0));
  line.setPoints(pageArray(page, [[NaN, 0], [1, 1]]));
  line.setPoints(pageArray(page, [[NaN, 0], [1, 1]]));
  line.setPoints(pageArray(page, [[Infinity, 0], [1, 1]]));
  assert.deepEqual(heard, [
    ['POINTS', [[0, 0], [1, 1]], [[-0, 0], [1, 1]]],
    ['POINTS', [[-0, 0], [1, 1]], [[NaN, 0], [1, 1]]],
    ['POINTS', [[NaN, 0], [1, 1]], [[Infinity, 0], [1, 1]]],
  ]);
});

// Ruling PR-7: a point of a Room is a Java float[] that may hold fewer than two coordinates (the constructor and setPoints copy it as
// given, Room.java:92, 250, and setPoints accepts any number of points), and each read of index 0 or 1 of a point, or of index 0 of
// the points, throws an ArrayIndexOutOfBoundsException. The values below were printed by OpenJDK 21 running Room.java of bb90e71.
/** Java's ArrayIndexOutOfBoundsException for an index of an array of the given length. */
const shortRow = (index, length) => (e) => e.message === `Index ${index} out of bounds for length ${length}`
  && e.__classes.includes('java.lang.ArrayIndexOutOfBoundsException') && e.__classes.includes('java.lang.IndexOutOfBoundsException');

/** A room holding the given points, set after its construction as setPoints accepts any (Room.java:239-243). */
function holding(points) {
  const held = room([[0, 0], [1, 1]]);
  held.setPoints(pageArray(page, points));
  return held;
}

test('Room.setPoint reads and writes a short point as Java does, throwing ArrayIndexOutOfBoundsException (defect 79)', () => {
  // Room.java:297-298 reads points[index][0], then [1] only when [0] equals x; Room.java:300-302 replaces the points by a copy, writes
  // [0], then [1], which throws for a point of one coordinate before the caches are dropped and POINTS is fired. Printed by OpenJDK 21
  // on [[1], [2, 2], [5, 0]]: setPoint(1, 9, 0) throws 'Index 1 out of bounds for length 1' with the points unchanged; setPoint(77, 9,
  // 0) throws the same with the points [[77], [2, 2], [5, 0]] (the copy, x written); no event; on [[], [1, 1], [5, 0]] setPoint(0, 9,
  // 0) throws 'Index 0 out of bounds for length 0'; on [[0, 0], [1], [5, 0]] setPoint(0, 9, 0) gives [[0, 9], [1], [5, 0]]
  const short = holding([[1], [2, 2], [5, 0]]);
  const heard = events(short);
  assert.throws(() => short.setPoint(1, 9, 0), shortRow(1, 1));
  assert.deepEqual(plain(short.getPoints()), [[1], [2, 2], [5, 0]]);
  assert.throws(() => short.setPoint(77, 9, 0), shortRow(1, 1));
  assert.deepEqual(plain(short.getPoints()), [[77], [2, 2], [5, 0]]);
  assert.deepEqual(heard, []);
  assert.throws(() => holding([[], [1, 1], [5, 0]]).setPoint(0, 9, 0), shortRow(0, 0));
  const other = holding([[0, 0], [1], [5, 0]]);
  other.setPoint(0, 9, 0);
  assert.deepEqual(plain(other.getPoints()), [[0, 9], [1], [5, 0]]);
});

test('Room.getXCenter reads the abscissas as Java does, throwing ArrayIndexOutOfBoundsException (defect 80)', () => {
  // Room.java:460-465 reads points[0][0], then points[i][0]. Printed by OpenJDK 21: [[1], [2, 2], [5, 0]] 3.0; [[], [1, 1], [5, 0]]
  // and [[0, 0], [], [5, 0]] throw 'Index 0 out of bounds for length 0', as no points do; isNameCenterPointAt and isAreaCenterPointAt
  // (Room.java:796-809) read it first: they throw the same for [[], [1, 1], [5, 0]], and give false for [[1], [2, 2], [5, 0]] at (0, 0)
  // with a margin of 1, before the ordinate is read
  assert.equal(holding([[1], [2, 2], [5, 0]]).getXCenter(), 3);
  assert.throws(() => holding([[], [1, 1], [5, 0]]).getXCenter(), shortRow(0, 0));
  assert.throws(() => holding([[0, 0], [], [5, 0]]).getXCenter(), shortRow(0, 0));
  assert.throws(() => holding([]).getXCenter(), shortRow(0, 0));
  assert.throws(() => holding([[], [1, 1], [5, 0]]).isNameCenterPointAt(0, 0, 1), shortRow(0, 0));
  assert.throws(() => holding([[], [1, 1], [5, 0]]).isAreaCenterPointAt(0, 0, 1), shortRow(0, 0));
  assert.equal(holding([[1], [2, 2], [5, 0]]).isNameCenterPointAt(0, 0, 1), false);
  assert.equal(holding([[1], [2, 2], [5, 0]]).isAreaCenterPointAt(0, 0, 1), false);
});

test('Room.getYCenter reads the ordinates as Java does, throwing ArrayIndexOutOfBoundsException (defect 81)', () => {
  // Room.java:473-478 reads points[0][1], then points[i][1]. Printed by OpenJDK 21: [[1], [2, 2], [5, 0]] and [[0, 0], [1], [5, 0]]
  // throw 'Index 1 out of bounds for length 1', [[], [1, 1], [5, 0]] 'Index 1 out of bounds for length 0', no points 'Index 0 out of
  // bounds for length 0'
  assert.throws(() => holding([[1], [2, 2], [5, 0]]).getYCenter(), shortRow(1, 1));
  assert.throws(() => holding([[0, 0], [1], [5, 0]]).getYCenter(), shortRow(1, 1));
  assert.throws(() => holding([[], [1, 1], [5, 0]]).getYCenter(), shortRow(1, 0));
  assert.throws(() => holding([]).getYCenter(), shortRow(0, 0));
});

test('Room.isClockwise reads the points in Java\'s order, throwing ArrayIndexOutOfBoundsException (defect 82)', () => {
  // getSignedArea (Room.java:731-742) reads [i][0] then [i - 1][1], [i][1] then [i - 1][0], then [0][0], [n - 1][1], [0][1] and
  // [n - 1][0]. Printed by OpenJDK 21: [[1], [2, 2], [5, 0]] 'Index 1 out of bounds for length 1' (the first point's ordinate);
  // [[], [1, 1], [5, 0]] 'Index 1 out of bounds for length 0' (its ordinate before its abscissa); [[0, 0], [], [5, 0]] 'Index 0 out of
  // bounds for length 0'; [[0, 0], [2, 2], [3]] 'Index 1 out of bounds for length 1'; no points 'Index 0 out of bounds for length 0'
  assert.throws(() => holding([[1], [2, 2], [5, 0]]).isClockwise(), shortRow(1, 1));
  assert.throws(() => holding([[], [1, 1], [5, 0]]).isClockwise(), shortRow(1, 0));
  assert.throws(() => holding([[0, 0], [], [5, 0]]).isClockwise(), shortRow(0, 0));
  assert.throws(() => holding([[0, 0], [2, 2], [3]]).isClockwise(), shortRow(1, 1));
  assert.throws(() => holding([]).isClockwise(), shortRow(0, 0));
});

test('Room.getPointIndexAt reads a short point as Java does, throwing ArrayIndexOutOfBoundsException (defect 83)', () => {
  // Room.java:784 reads points[i][0], then [1] only when x is within the margin. Printed by OpenJDK 21 on [[1], [2, 2], [5, 0]]:
  // getPointIndexAt(1, 0, 5) throws 'Index 1 out of bounds for length 1', (0, 0, 0) is -1; on [[], [1, 1], [5, 0]]: (1, 0, 5) throws
  // 'Index 0 out of bounds for length 0'; on [[0, 0], [], [5, 0]]: (1, 0, 5) is 0 and (100, 100, 0) throws 'Index 0 out of bounds for
  // length 0'
  assert.throws(() => holding([[1], [2, 2], [5, 0]]).getPointIndexAt(1, 0, 5), shortRow(1, 1));
  assert.equal(holding([[1], [2, 2], [5, 0]]).getPointIndexAt(0, 0, 0), -1);
  assert.throws(() => holding([[], [1, 1], [5, 0]]).getPointIndexAt(1, 0, 5), shortRow(0, 0));
  assert.equal(holding([[0, 0], [], [5, 0]]).getPointIndexAt(1, 0, 5), 0);
  assert.throws(() => holding([[0, 0], [], [5, 0]]).getPointIndexAt(100, 100, 0), shortRow(0, 0));
});

test('The shape of a Room reads its points as Java does, throwing ArrayIndexOutOfBoundsException (defect 84)', () => {
  // getShape (Room.java:827-839) moves to points[0][0], points[0][1], then draws to points[i][0], points[i][1]; getArea, isSingular,
  // the bounds, containsPoint and intersectsRectangle use it. Printed by OpenJDK 21 from each of the six: [[1], [2, 2], [5, 0]],
  // [[0, 0], [1], [5, 0]] and [[0, 0], [5, 5], [1]] 'Index 1 out of bounds for length 1'; [[], [1, 1], [5, 0]], [[0, 0], [5, 5], []]
  // and no points 'Index 0 out of bounds for length 0'
  const readers = [(r) => r.getArea(), (r) => r.isSingular(), (r) => r.getBoundsMinimumCoordinates(), (r) => r.getBoundsMaximumCoordinates(),
    (r) => r.containsPoint(0, 0, 1), (r) => r.intersectsRectangle(0, 0, 1, 1)];
  for (const read of readers) {
    assert.throws(() => read(holding([[1], [2, 2], [5, 0]])), shortRow(1, 1));
    assert.throws(() => read(holding([[0, 0], [1], [5, 0]])), shortRow(1, 1));
    assert.throws(() => read(holding([[0, 0], [5, 5], [1]])), shortRow(1, 1));
    assert.throws(() => read(holding([[], [1, 1], [5, 0]])), shortRow(0, 0));
    assert.throws(() => read(holding([[0, 0], [5, 5], []])), shortRow(0, 0));
    assert.throws(() => read(holding([])), shortRow(0, 0));
  }
});

test('Room.move moves a short point as Java does, throwing ArrayIndexOutOfBoundsException before any change (defect 85)', () => {
  // Room.java:846-851 adds to points[i][0] then [1] of a copy, before updatePoints. Printed by OpenJDK 21: [[1], [2, 2], [5, 0]].move(1,
  // 1) throws 'Index 1 out of bounds for length 1', [[], [1, 1], [5, 0]].move(1, 1) 'Index 0 out of bounds for length 0'; the points
  // unchanged, no event; a room without points moves without an exception and fires POINTS
  const short = holding([[1], [2, 2], [5, 0]]);
  const heard = events(short);
  assert.throws(() => short.move(1, 1), shortRow(1, 1));
  assert.deepEqual(plain(short.getPoints()), [[1], [2, 2], [5, 0]]);
  const empty = holding([[], [1, 1], [5, 0]]);
  empty.addPropertyChangeListener(() => heard.push('empty'));
  assert.throws(() => empty.move(1, 1), shortRow(0, 0));
  assert.deepEqual(plain(empty.getPoints()), [[], [1, 1], [5, 0]]);
  assert.deepEqual(heard, []);
  const none = holding([]);
  const noneHeard = events(none);
  none.move(1, 1);
  assert.deepEqual(noneHeard, [['POINTS', [], []]]);
});

test('Room rounds its signed area to a float as Java does: the area of a tiny or a huge room, and its clockwise order (defect 86)', () => {
  // getSignedArea (Room.java:731-742) sums in a double, then returns (float)area / 2; getArea of a room that is not one polygon sums the
  // signed areas of its outlines in a float (Room.java:705, 719). Printed by OpenJDK 21 for the float coordinates below: the clockwise
  // square of side 1e-23f is not clockwise and has an area of 0.0 (the float of its signed area is -0); the square of side 2e19f has an
  // area of Infinity and is clockwise; the crossed square of side 3e19f an area of Infinity; [[0,0],[1,0],[1,1/3f]] 0.16666667 and the
  // crossed [[0,0],[10,10/3f],[10,0],[0,10/3f]] 16.666666 (floats, compared exactly, except the last: its outlines come from the Area iterator of the time (j4ts's, before the switch)
  // which did not round their points to floats as Java's currentSegment(float[]) does, so it is compared within
  // 1E-5 relative, P3-C)
  const floats = (points) => room(points.map((point) => point.map(Math.fround)));
  const tiny = floats([[0, 0], [1e-23, 0], [1e-23, 1e-23], [0, 1e-23]]);
  assert.equal(tiny.isClockwise(), false);
  assert.equal(tiny.getArea(), 0);
  const big = floats([[0, 0], [2e19, 0], [2e19, 2e19], [0, 2e19]]);
  assert.equal(big.getArea(), Infinity);
  assert.equal(big.isClockwise(), true);
  const crossed = floats([[0, 0], [3e19, 3e19], [3e19, 0], [0, 3e19]]);
  assert.equal(crossed.isSingular(), false);
  assert.equal(crossed.getArea(), Infinity);
  assert.equal(floats([[0, 0], [1, 0], [1, 1 / 3]]).getArea(), Math.fround(0.16666667));
  assertCloseTo(floats([[0, 0], [10, 10 / 3], [10, 0], [0, 10 / 3]]).getArea(), 16.666666, 'crossed area');
});

test('Room looks around a point within the margin square Java computes in floats (defect 100)', () => {
  // Room.java:773-775 and :816-822: shape.intersects(x - margin, y - margin, 2 * margin, 2 * margin) with float arguments (the corner and
  // the side of the square are float operations, as Wall.java:1157-1163, defect 97). Printed by OpenJDK 21: the room
  // {{0,-5},{100,-5},{100,100},{0,100}} does not contain (52, -7.2227254f) with a margin of 2.2227259f (the float square stops short of
  // its side at -5)
  const room = new Room(vm.runInContext('[[0, -5], [100, -5], [100, 100], [0, 100]]', page));
  assert.equal(room.containsPoint(52, Math.fround(-7.2227254), Math.fround(2.2227259)), false);
});

/** A room of the float points <code>points</code>, its name and area drawn at its center (offsets 0). */
function centredRoom(points) {
  const centred = room(points.map((point) => point.map(Math.fround)));
  centred.setNameXOffset(0);
  centred.setNameYOffset(0);
  centred.setAreaXOffset(0);
  centred.setAreaYOffset(0);
  return centred;
}

test('Room.getXCenter is the float Java computes, which places the name and the area (defect 116)', () => {
  // Room.java:459-467: (xMin + xMax) / 2, a float sum halved in floats; isNameCenterPointAt and isAreaCenterPointAt (:796-809) test
  // the point against it. Printed by OpenJDK 21: the room [[-141.24475, -29.28538], [478.58887, 465.7498], [-159.2972, 402.6448]],
  // offsets 0, has its center at (159.64584, 218.23221), and its name and area at (164.37085f, 218.23221f) with a margin of 4.7250075f
  const centred = centredRoom([[-141.24475, -29.28538], [478.58887, 465.7498], [-159.2972, 402.6448]]);
  assert.equal(centred.getXCenter(), Math.fround(159.64584));
  assert.equal(centred.isNameCenterPointAt(Math.fround(164.37085), Math.fround(218.23221), Math.fround(4.7250075)), true);
  assert.equal(centred.isAreaCenterPointAt(Math.fround(164.37085), Math.fround(218.23221), Math.fround(4.7250075)), true);
});

test('Room.getYCenter is the float Java computes, which places the name and the area (defect 117)', () => {
  // Room.java:472-480, the same in y. Printed by OpenJDK 21: the room [[358.58276, -197.5941], [171.80739, 202.8899],
  // [193.85165, 466.71375]], offsets 0, has its center at (265.19507, 134.55981), and its name and area at (265.195f, 126.772316f) with a
  // margin of 7.7875004f
  const centred = centredRoom([[358.58276, -197.5941], [171.80739, 202.8899], [193.85165, 466.71375]]);
  assert.equal(centred.getYCenter(), Math.fround(134.55981));
  assert.equal(centred.isNameCenterPointAt(Math.fround(265.195), Math.fround(126.772316), Math.fround(7.7875004)), true);
  assert.equal(centred.isAreaCenterPointAt(Math.fround(265.195), Math.fround(126.772316), Math.fround(7.7875004)), true);
});

test('Room.isNameCenterPointAt subtracts in floats as Java does (defect 118)', () => {
  // Room.java:796-799: Math.abs(x - getXCenter() - getNameXOffset()) <= margin, float differences. Printed by OpenJDK 21: the room
  // [[492.41556, 488.1371], [-346.69232, 1.4346797], [317.90005, -467.40918]], offsets 0 (center (72.86162, 10.363953)), has its name at
  // (72.86162f, 1.1650339f) with a margin of 9.198918f: y - getYCenter() is the float -9.198918
  const centred = centredRoom([[492.41556, 488.1371], [-346.69232, 1.4346797], [317.90005, -467.40918]]);
  assert.equal(centred.isNameCenterPointAt(Math.fround(72.86162), Math.fround(1.1650339), Math.fround(9.198918)), true);
});

test('Room.isAreaCenterPointAt subtracts in floats as Java does (defect 119)', () => {
  // Room.java:806-809, the same for the area: the room and the point of the defect 118 test, printed by OpenJDK 21: true
  const centred = centredRoom([[492.41556, 488.1371], [-346.69232, 1.4346797], [317.90005, -467.40918]]);
  assert.equal(centred.isAreaCenterPointAt(Math.fround(72.86162), Math.fround(1.1650339), Math.fround(9.198918)), true);
});

test('Room.getPointIndexAt subtracts in floats as Java does (defect 120)', () => {
  // Room.java:782-789: Math.abs(x - points[i][0]) <= margin, float differences. Printed by OpenJDK 21: the room [[267.53818, -12.740788],
  // [291.5222, -280.3512], [216.91638, 6.526262]] finds its point 2 at (216.91638f, 1.4462159f) with a margin of 5.0800457f
  // (y - points[2][1] is the float -5.0800457)
  const indexed = room([[267.53818, -12.740788], [291.5222, -280.3512], [216.91638, 6.526262]].map((point) => point.map(Math.fround)));
  assert.equal(indexed.getPointIndexAt(Math.fround(216.91638), Math.fround(1.4462159), Math.fround(5.0800457)), 2);
});

test('Room.getArea reads the outlines of a room that is not one polygon as floats (defect 121)', () => {
  // Room.java:698-729: each point of the outlines of new Area(getShape()) is read with currentSegment(float[]), so the crossing points
  // are rounded to floats before the signed areas. Printed by OpenJDK 21: the crossed room [[-145.44786, -26.160477],
  // [-145.32863, -26.090225], [-145.32863, -26.160477], [-145.44786, -26.155685]] (not singular) has an area of 0.003938906
  const crossed = room([[-145.44786, -26.160477], [-145.32863, -26.090225], [-145.32863, -26.160477], [-145.44786, -26.155685]]
    .map((point) => point.map(Math.fround)));
  assert.equal(crossed.isSingular(), false);
  assert.equal(crossed.getArea(), Math.fround(0.003938906));
});

test('Room.intersectsRectangle tests the rectangle Java stores in floats (defect 211)', () => {
  // Room.java:763-767: new Rectangle2D.Float(x0, y0, 0, 0) then add(x1, y1), which stores (float) of the corner, the width and the
  // height. Printed by OpenJDK 21: Rectangle2D.Float(-1000, 2, 0, 0).add(1.0E-5f, 3) stores the width (float)(1.0E-5 + 1000) = 1000.0,
  // so its right side is at 0.0, left of the room, whose left side is at 5.0E-6. The corner 1.0E-4f gives the width 1000.0001 and a
  // right side past it
  const square = room([[Math.fround(5.0E-6), 0], [10, 0], [10, 10], [Math.fround(5.0E-6), 10]]);
  assert.deepEqual([square.intersectsRectangle(-1000, 2, Math.fround(1.0E-5), 3),
    square.intersectsRectangle(Math.fround(1.0E-5), 3, -1000, 2),
    square.intersectsRectangle(-1000, 2, Math.fround(1.0E-4), 3)], [false, false, true]);
});

test('Room.move stores the float sums Java\'s += stores (Room.java:844-853, defect 282)', () => {
  // Room.java:848-849: points [i][0] += dx; points [i][1] += dy, float sums. Printed by OpenJDK 21: new Room({{0.1f, 0.2f}, {1.3f, 2.7f},
  // {0.7f, 3.1f}}) moved by (0.2f, 0.7f) holds [[0.3, 0.9], [1.5, 3.4], [0.9, 3.8]]
  const f = Math.fround;
  const moved = new Room(pageArray(page, [[f(0.1), f(0.2)], [f(1.3), f(2.7)], [f(0.7), f(3.1)]]));
  moved.move(f(0.2), f(0.7));
  assert.deepEqual(plain(moved.getPoints()), [[f(0.3), f(0.9)], [f(1.5), f(3.4)], [f(0.9), f(3.8)]]);
});

test('the float parameters of the constructors, the setters, the points and move take the float of a double (Room.java:87-98, defect 326)', () => {
  // Room.java:80-98 float [][] points of the constructors (deepCopy, :98), :141 :161 :386 :406 setNameXOffset, setNameYOffset,
  // setAreaXOffset, setAreaYOffset (float), :201 :446 setNameAngle, setAreaAngle (the float is turned to a double there, then
  // cast back), :554 :634 the shininesses, :239 setPoints (float [][]), :261 :270 addPoint, :293 setPoint (float x, y), :844 move.
  // 94.4 as a float is 94.4000015258789 (OpenJDK 21)
  const f = Math.fround;
  const D = [94.4, 0.3, 1 / 3, 1e-7];
  const rounded = [f(94.4), f(0.3), f(1 / 3), f(1e-7)];
  const one = room([[D[0], D[1]], [D[2], D[3]]]);
  assert.deepEqual(plain(one.getPoints()), [[rounded[0], rounded[1]], [rounded[2], rounded[3]]]);
  const withId = new Room('r', pageArray(page, [[D[0], D[1]], [D[2], D[3]]]));
  assert.deepEqual(plain(withId.getPoints()), [[rounded[0], rounded[1]], [rounded[2], rounded[3]]]);

  const target = room([[0, 0], [1, 1]]);
  const heard = events(target);
  const given = [];
  target.addPropertyChangeListener((event) => given.push(event.getNewValue()));
  // setPoints given doubles: Java's argument would hold floats, so the points held (and sent) are the floats
  target.setPoints(pageArray(page, [[D[0], D[1]], [D[2], D[3]]]));
  assert.deepEqual(plain(target.getPoints()), [[rounded[0], rounded[1]], [rounded[2], rounded[3]]]);
  assert.deepEqual(plain(given[0]), [[rounded[0], rounded[1]], [rounded[2], rounded[3]]]);
  // the same floats given again, as doubles or as floats: no change (Arrays.deepEquals on float arrays, Room.java:240)
  const count = heard.length;
  target.setPoints(pageArray(page, [[D[0], D[1]], [D[2], D[3]]]));
  target.setPoints(pageArray(page, [[rounded[0], rounded[1]], [rounded[2], rounded[3]]]));
  assert.equal(heard.length, count);
  // an array of floats is the very array sent (Java sends the caller's reference), a double one a rounded copy
  const floats = pageArray(page, [[f(0.7), f(0.9)], [f(2.5), f(4)]]);
  target.setPoints(floats);
  assert.equal(given[1], floats);

  // addPoint and setPoint
  target.addPoint(D[0], D[1]);
  target.addPoint(D[2], D[3], 0);
  assert.deepEqual(plain(target.getPoints())[0], [rounded[2], rounded[3]]);
  assert.deepEqual(plain(target.getPoints())[3], [rounded[0], rounded[1]]);
  target.setPoint(D[1], D[2], 1);
  assert.deepEqual(plain(target.getPoints())[1], [rounded[1], rounded[2]]);
  const before = heard.length;
  target.setPoint(D[1], D[2], 1);
  target.setPoint(rounded[1], rounded[2], 1);
  assert.equal(heard.length, before); // the float held, as a double or a float: no change

  // move: dx and dy are floats, then added as floats (a double that rounds to 0 moves nothing, Room.java:845)
  const moved = room([[f(0.1), f(0.2)], [f(1.3), f(2.7)]]);
  moved.move(0.2, 0.7);
  assert.deepEqual(plain(moved.getPoints()), [[f(f(0.1) + f(0.2)), f(f(0.2) + f(0.7))], [f(f(1.3) + f(0.2)), f(f(2.7) + f(0.7))]]);
  const still = events(moved);
  moved.move(1e-50, 1e-50);
  assert.deepEqual(still, []);

  // the float setters: the stored float, and nothing fired for the float held
  const numbers = room(RECTANGLE);
  const fired = events(numbers);
  for (const [setter, getter, value, name] of [['setNameXOffset', 'getNameXOffset', 94.4, 'NAME_X_OFFSET'],
    ['setNameYOffset', 'getNameYOffset', 0.3, 'NAME_Y_OFFSET'], ['setAreaXOffset', 'getAreaXOffset', 1 / 3, 'AREA_X_OFFSET'],
    ['setAreaYOffset', 'getAreaYOffset', 1e-7, 'AREA_Y_OFFSET'], ['setFloorShininess', 'getFloorShininess', 0.3, 'FLOOR_SHININESS'],
    ['setCeilingShininess', 'getCeilingShininess', 1 / 3, 'CEILING_SHININESS']]) {
    fired.length = 0;
    numbers[setter](value);
    assert.equal(numbers[getter](), f(value), setter);
    assert.deepEqual(fired.map((event) => event[0]), [name], setter);
    numbers[setter](value);
    numbers[setter](f(value));
    assert.equal(fired.length, 1, setter);
  }
  // the angles: Java casts (float)((angle % 2PI + 2PI) % 2PI) of the float given, a double of its own is not that float's remainder
  const TWO_PI = 2 * Math.PI;
  for (const [setter, getter] of [['setNameAngle', 'getNameAngle'], ['setAreaAngle', 'getAreaAngle']]) {
    // -4.504452426494288 is a double whose own remainder rounds to 1.7787328958511353 and its float's to 1.7787331342697144
    numbers[setter](-4.504452426494288);
    assert.equal(numbers[getter](), f((f(-4.504452426494288) % TWO_PI + TWO_PI) % TWO_PI), setter);
    assert.equal(numbers[getter](), 1.7787331342697144, setter);
    fired.length = 0;
    numbers[setter](f(-4.504452426494288)); // the float itself: the same angle, no change
    assert.deepEqual(fired, [], setter);
  }
});

test('move takes the float of dx and dy before it adds: a double that is not a float moves as its float (Room.java:844, defect 326)', () => {
  // Room.java:844: float dx, dy added to float coordinates. Double-rounding witness: x = 1 + 2^-23, dx = 2^-24 - 2^-50, whose float is
  // 2^-24: Java's float sum x + 2^-24 is a tie that rounds to even, 1.000000238418579; the double sum x + dx rounds to 1.0000001192092896
  const x = 1 + 2 ** -23;
  const d = 2 ** -24 - 2 ** -50;
  assert.equal(Math.fround(x + Math.fround(d)), 1.000000238418579);
  assert.equal(Math.fround(x + d), 1.0000001192092896);
  const rectangle = room([[x, x], [x, x]]);
  rectangle.move(d, 0);
  assert.deepEqual(plain(rectangle.getPoints()), [[1.000000238418579, x], [1.000000238418579, x]]);
  rectangle.move(0, d);
  assert.deepEqual(plain(rectangle.getPoints()), [[1.000000238418579, 1.000000238418579], [1.000000238418579, 1.000000238418579]]);
});

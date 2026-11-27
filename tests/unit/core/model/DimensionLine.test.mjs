// Unit tests of the core's DimensionLine (sh3djs/src/core/model/DimensionLine.ts): its four constructors, the setters and their
// events, the length, the level methods, the points, the hit tests on its shape and its end points, move and clone.
// Expected values: DimensionLine.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/DimensionLine.java`), cited DL:<line>,
// and its superclass HomeObject.java at bb90e71, cited HO:<line>. The values marked "printed by OpenJDK 21" were checked by running
// DimensionLine.java of bb90e71 (Ruling L). Java computes the coordinates and the length in floats where the JS edition computes in
// doubles: they are compared within 1E-5 of the Java value, relatively (ruling P3-C; closeTo below).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, plain } from '../../support/core.mjs';

const page = loadCore();
const { DimensionLine, Level, TextStyle, IllegalArgumentException } = page;

/** The events a listener added to <code>line</code> hears, as [name, old value, new value]. */
function events(line) {
  const heard = [];
  line.addPropertyChangeListener((event) => heard.push([event.getPropertyName(), event.getOldValue(), event.getNewValue()]));
  return heard;
}

/**
 * Asserts <code>actual</code> is within 1E-5 of the Java float <code>expected</code>, relatively (P3-C), and at least within 1E-6
 * absolutely, so that an expected 0 does not ask for exact equality (no expected value below 8 today: the floor loosens none).
 */
function closeTo(actual, expected, message) {
  assert.ok(Math.abs(actual - expected) <= Math.max(1E-5 * Math.abs(expected), 1E-6), `${message}: ${actual} is not ${expected}`);
}

/** Asserts the points <code>actual</code> are the Java <code>expected</code> ones, each coordinate as closeTo does. */
function pointsCloseTo(actual, expected, message) {
  const points = plain(actual);
  assert.equal(points.length, expected.length, message);
  points.forEach((point, i) => {
    assert.equal(point.length, 2, message);
    closeTo(point[0], expected[i][0], `${message}, point ${i} x`);
    closeTo(point[1], expected[i][1], `${message}, point ${i} y`);
  });
}

test('DimensionLine(5 floats) sits at elevation 0 and makes the id', () => {
  // DL:65-67: this(xStart, yStart, 0, xEnd, yEnd, 0, offset); DL:74-76 createId("dimensionLine")
  const line = new DimensionLine(1, 2, 3, 4, 5);
  assert.deepEqual([line.getXStart(), line.getYStart(), line.getElevationStart()], [1, 2, 0]); // DL:118, 138, 158
  assert.deepEqual([line.getXEnd(), line.getYEnd(), line.getElevationEnd()], [3, 4, 0]);
  assert.equal(line.getOffset(), 5); // DL:252
  assert.equal(line.getEndMarkSize(), 10); // DL:103
  assert.match(line.getId(), /^dimensionLine-/);
});

test('DimensionLine(7 floats) keeps the elevations and makes the id', () => {
  // DL:74-76, 93-104
  const line = new DimensionLine(1, 2, 3, 4, 5, 6, 7);
  assert.deepEqual([line.getXStart(), line.getYStart(), line.getElevationStart()], [1, 2, 3]);
  assert.deepEqual([line.getXEnd(), line.getYEnd(), line.getElevationEnd()], [4, 5, 6]);
  assert.equal(line.getOffset(), 7);
  assert.match(line.getId(), /^dimensionLine-/);
});

test('DimensionLine(String, 5 floats) keeps the id and sits at elevation 0', () => {
  // DL:84-86: this(id, xStart, yStart, 0, xEnd, yEnd, 0, offset)
  const line = new DimensionLine('d-1', 1, 2, 3, 4, 5);
  assert.equal(line.getId(), 'd-1');
  assert.deepEqual([line.getXStart(), line.getYStart(), line.getElevationStart()], [1, 2, 0]);
  assert.deepEqual([line.getXEnd(), line.getYEnd(), line.getElevationEnd()], [3, 4, 0]);
  assert.equal(line.getOffset(), 5);
});

test('DimensionLine(String, 7 floats) keeps the id and the elevations', () => {
  // DL:93-104
  const line = new DimensionLine('d-2', 1, 2, 3, 4, 5, 6, 7);
  assert.equal(line.getId(), 'd-2');
  assert.deepEqual([line.getXStart(), line.getYStart(), line.getElevationStart()], [1, 2, 3]);
  assert.deepEqual([line.getXEnd(), line.getYEnd(), line.getElevationEnd()], [4, 5, 6]);
  assert.equal(line.getOffset(), 7);
});

test('DimensionLine refuses a null id', () => {
  // DL:84-86, DL:93-95 super(id); HO:70-72 throws IllegalArgumentException("ID must exist"); printed by OpenJDK 21
  const refused = (e) => e instanceof IllegalArgumentException && e.message === 'ID must exist';
  assert.throws(() => new DimensionLine(null, 1, 2, 3, 4, 5), refused);
  assert.throws(() => new DimensionLine(null, 1, 2, 3, 4, 5, 6, 7), refused);
});

test('DimensionLine leaves the other fields at their Java defaults', () => {
  // DL:93-104 sets the coordinates, the offset and endMarkSize = 10; pitch 0, lengthStyle, color and level null, visibleIn3D false
  // (DL:52-56); printed by OpenJDK 21
  const line = new DimensionLine('d', 1, 2, 3, 4, 5, 6, 7);
  assert.equal(line.getPitch(), 0); // DL:273
  assert.equal(line.getLengthStyle(), null); // DL:304
  assert.equal(line.getColor(), null); // DL:324
  assert.equal(line.isVisibleIn3D(), false); // DL:367
  assert.equal(line.getLevel(), null); // DL:388
  assert.equal(line.getEndMarkSize(), 10); // DL:346
});

test('DimensionLine\'s float setters fire their property when the value changes, and nothing for the same value', () => {
  // DL:126-133 X_START, DL:146-153 Y_START, DL:168-175 ELEVATION_START, DL:188-195 X_END, DL:208-215 Y_END, DL:230-237 ELEVATION_END,
  // DL:260-267 OFFSET, DL:282-289 PITCH, DL:354-361 END_MARK_SIZE; printed by OpenJDK 21
  const line = new DimensionLine('d', 1, 2, 3, 4, 5, 6, 7);
  const heard = events(line);
  line.setXStart(1);
  line.setYStart(2);
  line.setElevationStart(3);
  line.setXEnd(4);
  line.setYEnd(5);
  line.setElevationEnd(6);
  line.setOffset(7);
  line.setPitch(0);
  line.setEndMarkSize(10);
  assert.deepEqual(heard, []);
  line.setXStart(11);
  line.setYStart(12);
  line.setElevationStart(13);
  line.setXEnd(14);
  line.setYEnd(15);
  line.setElevationEnd(16);
  line.setOffset(-17);
  line.setPitch(0.5);
  line.setEndMarkSize(8);
  assert.deepEqual(heard, [['X_START', 1, 11], ['Y_START', 2, 12], ['ELEVATION_START', 3, 13], ['X_END', 4, 14], ['Y_END', 5, 15],
    ['ELEVATION_END', 6, 16], ['OFFSET', 7, -17], ['PITCH', 0, 0.5], ['END_MARK_SIZE', 10, 8]]);
  assert.deepEqual([line.getXStart(), line.getYStart(), line.getElevationStart(), line.getXEnd(), line.getYEnd(), line.getElevationEnd(),
    line.getOffset(), line.getPitch(), line.getEndMarkSize()], [11, 12, 13, 14, 15, 16, -17, 0.5, 8]);
});

test('DimensionLine.setXStart(NaN) stores NaN each time and fires once', () => {
  // DL:127: NaN != NaN, so the field is set each time; java.beans.PropertyChangeSupport fires nothing for two equal Floats, and
  // Float.equals holds for NaN; printed by OpenJDK 21
  const line = new DimensionLine('d', 11, 2, 3, 4, 5, 6, 7);
  const heard = events(line);
  line.setXStart(NaN);
  line.setXStart(NaN);
  assert.equal(heard.length, 1);
  assert.deepEqual(heard[0].slice(0, 2), ['X_START', 11]);
  assert.ok(Number.isNaN(heard[0][2]));
  assert.ok(Number.isNaN(line.getXStart()));
});

test('DimensionLine.setLengthStyle, setColor, setLevel and setVisibleIn3D fire their property when the value is another one, null included', () => {
  // DL:312-318 LENGTH_STYLE, DL:334-340 COLOR, DL:397-403 LEVEL, DL:377-382 VISIBLE_IN_3D (old value !visibleIn3D); a second equal
  // TextStyle is stored (DL:313 compares references) but java.beans fires nothing for an equal value; printed by OpenJDK 21
  const line = new DimensionLine('d', 1, 2, 3, 4, 5, 6, 7);
  const style = new TextStyle(18);
  const equalStyle = new TextStyle(18);
  const level = new Level('lv', 'Ground', 0, 12, 250);
  const heard = events(line);
  line.setLengthStyle(null);
  line.setColor(null);
  line.setLevel(null);
  line.setVisibleIn3D(false);
  assert.deepEqual(heard, []);
  line.setLengthStyle(style);
  line.setLengthStyle(equalStyle);
  assert.equal(line.getLengthStyle(), equalStyle);
  line.setColor(0xFF8800);
  line.setColor(0xFF8800);
  line.setLevel(level);
  line.setLevel(level);
  line.setVisibleIn3D(true);
  line.setVisibleIn3D(true);
  assert.equal(line.getColor(), 0xFF8800);
  assert.equal(line.getLevel(), level);
  assert.equal(line.isVisibleIn3D(), true);
  line.setLengthStyle(null);
  line.setColor(null);
  line.setLevel(null);
  line.setVisibleIn3D(false);
  assert.deepEqual(heard, [
    ['LENGTH_STYLE', null, style], ['COLOR', null, 0xFF8800], ['LEVEL', null, level], ['VISIBLE_IN_3D', false, true],
    ['LENGTH_STYLE', equalStyle, null], ['COLOR', 0xFF8800, null], ['LEVEL', level, null], ['VISIBLE_IN_3D', true, false]]);
});

test('DimensionLine.isElevationDimensionLine is true for one point in plan with two elevations', () => {
  // DL:243-247; printed by OpenJDK 21
  assert.equal(new DimensionLine('e', 5, 6, 0, 5, 6, 10, 0).isElevationDimensionLine(), true);
  assert.equal(new DimensionLine('e', 5, 6, 0, 5, 6, 0, 0).isElevationDimensionLine(), false);
  assert.equal(new DimensionLine('e', 5, 6, 0, 5, 7, 10, 0).isElevationDimensionLine(), false);
  assert.equal(new DimensionLine('e', 5, 6, 0, 4, 6, 10, 0).isElevationDimensionLine(), false);
});

test('DimensionLine.getLength is the distance between its ends in 3D', () => {
  // DL:294-299: (float)Math.sqrt of the float squares; printed by OpenJDK 21 (8.635392 from the floats 1.1f, 2.2f, ...)
  const f = Math.fround;
  closeTo(new DimensionLine('l', f(1.1), f(2.2), f(0.3), f(4.7), f(-3.3), f(5.9), 0).getLength(), 8.635392, 'length');
  assert.equal(new DimensionLine('l', 0, 0, 0, 3, 4, 12, 0).getLength(), 13);
  assert.equal(new DimensionLine('l', 100, 200, 400, 600, 20).getLength(), 500);
  assert.equal(new DimensionLine('v', 50, 60, 0, 50, 60, 250, 30).getLength(), 250);
});

test('DimensionLine.isAtLevel is true at its own level, at a level of the same elevation with a greater index, or one its highest end reaches', () => {
  // DL:411-424: dimensionLineLevelElevation + Math.max(elevationStart, elevationEnd) > levelElevation; printed by OpenJDK 21
  const ground = new Level('g', 'Ground', 0, 12, 250);
  ground.setElevationIndex(0);
  const ground2 = new Level('g2', 'Ground 2', 0, 12, 250);
  ground2.setElevationIndex(1);
  const up = new Level('up', 'Up', 250, 12, 250);
  const line = new DimensionLine('l', 0, 0, 100, 0, 0, 200, 10);
  assert.equal(line.isAtLevel(null), true); // this.level == level, both null
  assert.equal(line.isAtLevel(ground), false); // no level: false
  line.setLevel(ground);
  assert.equal(line.isAtLevel(ground), true);
  assert.equal(line.isAtLevel(ground2), true); // same elevation, 0 < 1
  assert.equal(line.isAtLevel(up), false); // 0 + max(100, 200) > 250 is false
  assert.equal(line.isAtLevel(null), false);
  line.setElevationEnd(250);
  assert.equal(line.isAtLevel(up), false); // 0 + 250 > 250 is false
  line.setElevationStart(251);
  assert.equal(line.isAtLevel(up), true); // the start is the highest end
  line.setElevationStart(0);
  line.setElevationEnd(251);
  assert.equal(line.isAtLevel(up), true); // the end is the highest end
  line.setLevel(ground2);
  assert.equal(line.isAtLevel(ground), false); // same elevation, 1 < 0 is false
  line.setLevel(up);
  assert.equal(line.isAtLevel(ground), false); // 250 < 0 is false
});

test('DimensionLine.getPoints returns the rectangle of the line and its extension lines, turned by the pitch for an elevation line', () => {
  // DL:431-442: the angle is the pitch for an elevation dimension line, else the angle of the line in plan; dx = -sin(angle) * offset,
  // dy = cos(angle) * offset; printed by OpenJDK 21
  pointsCloseTo(new DimensionLine('h', 100, 200, 400, 600, 20).getPoints(), [[100, 200], [84, 212], [384, 612], [400, 600]], 'horizontal');
  pointsCloseTo(new DimensionLine('b', 100, 200, 0, 400, 600, 250, -20).getPoints(), [[100, 200], [116, 188], [416, 588], [400, 600]],
    'sloped, negative offset');
  pointsCloseTo(new DimensionLine('b', 100, 200, 0, 400, 600, 250, 0).getPoints(), [[100, 200], [100, 200], [400, 600], [400, 600]],
    'no offset');
  const vertical = new DimensionLine('v', 50, 60, 0, 50, 60, 250, 30);
  pointsCloseTo(vertical.getPoints(), [[50, 60], [50, 90], [50, 90], [50, 60]], 'elevation line, pitch 0');
  vertical.setPitch(Math.fround(Math.PI / 2));
  pointsCloseTo(vertical.getPoints(), [[50, 60], [20, 60], [20, 60], [50, 60]], 'elevation line, pitch PI / 2');
  // One point in plan at one elevation is no elevation line: the angle is atan2(0, 0) = 0 whatever the pitch
  const point = new DimensionLine('d', 50, 60, 0, 50, 60, 0, 30);
  point.setPitch(Math.fround(Math.PI / 2));
  pointsCloseTo(point.getPoints(), [[50, 60], [50, 90], [50, 90], [50, 60]], 'one point');
});

test('DimensionLine.getPoints returns new arrays: changing them leaves the dimension line as it was', () => {
  // DL:438-441 builds a new float[][] at each call; printed by OpenJDK 21 (the points read again after the change are the same)
  const line = new DimensionLine('m', 100, 200, 400, 600, 20);
  const points = line.getPoints();
  assert.notEqual(line.getPoints(), points);
  points[0][0] = -1;
  points[1] = points[3];
  points[2].length = 0;
  assert.equal(line.getXStart(), 100);
  pointsCloseTo(line.getPoints(), [[100, 200], [84, 212], [384, 612], [400, 600]], 'after the change');
  assert.equal(line.containsPoint(100, 200, 0.5), true);
});

test('DimensionLine.intersectsRectangle tests the line and its extension lines, or the end mark of a line between elevations', () => {
  // DL:449-453, DL:612-637 (the shape: the line and the end extension line, or the circle of the end mark, then the start extension
  // line); printed by OpenJDK 21
  const line = new DimensionLine('h', 100, 200, 400, 600, 20);
  assert.equal(line.intersectsRectangle(230, 400, 240, 420), true);
  assert.equal(line.intersectsRectangle(240, 420, 230, 400), true); // corners given the other way
  assert.equal(line.intersectsRectangle(0, 0, 50, 50), false);
  assert.equal(line.intersectsRectangle(390, 605, 395, 610), true); // the end extension line
  assert.equal(line.intersectsRectangle(300, 400, 320, 420), false);
  const sloped = new DimensionLine('b', 100, 200, 0, 400, 600, 250, 20);
  assert.equal(sloped.intersectsRectangle(80, 210, 82, 214), true); // the end mark around (84, 212)
  assert.equal(sloped.intersectsRectangle(200, 300, 300, 500), false); // no line between the extension lines
  assert.equal(sloped.intersectsRectangle(0, 0, 1000, 1000), true);
});

test('DimensionLine.containsPoint tests its shape, inside it with no margin, within the margin otherwise', () => {
  // DL:460-462, DL:601-607 (margin 0: shape.contains, else shape.intersects of the margin's square), DL:612-637; printed by OpenJDK 21
  const line = new DimensionLine('h', 100, 200, 400, 600, 20);
  assert.equal(line.containsPoint(234, 412, 1), true);
  assert.equal(line.containsPoint(234, 412, 0), false); // a line holds no point
  assert.equal(line.containsPoint(234, 300, 2), false);
  assert.equal(line.containsPoint(100, 200, 0.5), true);
  assert.equal(line.containsPoint(392, 606, 1), true);
  assert.equal(line.containsPoint(250, 400, 0), false);
  const sloped = new DimensionLine('b', 100, 200, 0, 400, 600, 250, 20);
  assert.equal(sloped.containsPoint(84, 212, 0), true); // the centre of the end mark
  assert.equal(sloped.containsPoint(84, 218, 0), false);
  assert.equal(sloped.containsPoint(84, 218, 1.5), true);
  assert.equal(sloped.containsPoint(92, 206, 1), true); // the start extension line
  assert.equal(sloped.containsPoint(92, 206, 0), false);
  assert.equal(sloped.containsPoint(250, 400, 5), false);
  // An elevation line and one point in plan turn their shape by the pitch (DL:615-617)
  const vertical = new DimensionLine('v', 50, 60, 0, 50, 60, 250, 30);
  assert.equal(vertical.containsPoint(50, 90, 0), true);
  assert.equal(vertical.containsPoint(20, 60, 0), false);
  assert.equal(vertical.containsPoint(50, 75, 0.5), true);
  vertical.setPitch(Math.fround(Math.PI / 2));
  assert.equal(vertical.containsPoint(50, 90, 0), false);
  assert.equal(vertical.containsPoint(20, 60, 0), true);
  assert.equal(vertical.containsPoint(35, 60, 0.5), true);
  const point = new DimensionLine('d', 50, 60, 0, 50, 60, 0, 30);
  assert.equal(point.containsPoint(50, 75, 0.5), true);
  assert.equal(point.containsPoint(35, 60, 0.5), false);
  point.setPitch(Math.fround(Math.PI / 2));
  assert.equal(point.containsPoint(50, 75, 0.5), false);
  assert.equal(point.containsPoint(35, 60, 0.5), true);
});

test('DimensionLine forgets its shape when a coordinate, the offset, the pitch or the end mark size changes, or when it moves', () => {
  // DL:130, 150, 172, 192, 212, 234, 264, 286, 358 (shapeCache = null), DL:642-647 move; printed by OpenJDK 21: each probe answers
  // the first value before the change and the second after it
  const changes = [
    [(line) => line.setXStart(50), [20, 10, 1]],
    [(line) => line.setYStart(-50), [0, 5, 1]],
    [(line) => line.setElevationStart(100), [50, 10, 1]],
    [(line) => line.setXEnd(50), [80, 10, 1]],
    [(line) => line.setYEnd(50), [100, 5, 1]],
    [(line) => line.setElevationEnd(100), [50, 10, 1]],
    [(line) => line.setOffset(30), [50, 10, 1]],
    [(line) => line.move(0, 30), [50, 10, 1]],
  ];
  for (const [change, probe] of changes) {
    const line = new DimensionLine('c', 0, 0, 0, 100, 0, 0, 10);
    assert.equal(line.containsPoint(...probe), true, String(change));
    change(line);
    assert.equal(line.containsPoint(...probe), false, String(change));
  }
  const moved = new DimensionLine('c', 0, 0, 0, 100, 0, 0, 10);
  moved.containsPoint(50, 10, 1);
  moved.move(0, 30);
  assert.equal(moved.containsPoint(50, 40, 1), true);
  const pitched = new DimensionLine('c', 0, 0, 0, 0, 0, 100, 10);
  assert.equal(pitched.containsPoint(0, 10, 0), true);
  pitched.setPitch(Math.fround(Math.PI / 2));
  assert.equal(pitched.containsPoint(0, 10, 0), false);
  const marked = new DimensionLine('c', 0, 0, 0, 0, 0, 100, 10);
  assert.equal(marked.containsPoint(0, 16, 0), false);
  marked.setEndMarkSize(20);
  assert.equal(marked.containsPoint(0, 16, 0), true);
});

test('DimensionLine.isMiddlePointAt is true within the margin of the middle of the line, and false for a line between elevations', () => {
  // DL:469-480; printed by OpenJDK 21: the middle of the line below is (234, 412)
  const line = new DimensionLine('h', 100, 200, 400, 600, 20);
  assert.equal(line.isMiddlePointAt(234, 412, 0), true);
  assert.equal(line.isMiddlePointAt(236, 412, 1), false);
  assert.equal(line.isMiddlePointAt(235, 413, 1), true);
  assert.equal(line.isMiddlePointAt(234, 414, 2), true);
  assert.equal(line.isMiddlePointAt(234, 414.5, 2), false);
  // One point in plan: atan2(0, 0) = 0, so the middle is offset along y
  assert.equal(new DimensionLine('d', 50, 60, 0, 50, 60, 0, 30).isMiddlePointAt(50, 90, 0), true);
  assert.equal(new DimensionLine('b', 100, 200, 0, 400, 600, 250, 20).isMiddlePointAt(250, 400, 1000), false);
  assert.equal(new DimensionLine('v', 50, 60, 0, 50, 60, 250, 30).isMiddlePointAt(50, 60, 1000), false);
});

test('DimensionLine.containsStartExtensionLinetAt and containsEndExtensionLineAt test the extension lines, never for a line between elevations', () => {
  // DL:487-497, DL:504-514, DL:601-607 (a Line2D contains no point: margin 0 is always false); printed by OpenJDK 21
  const line = new DimensionLine('h', 100, 200, 400, 600, 20);
  assert.equal(line.containsStartExtensionLinetAt(92, 206, 0), false);
  assert.equal(line.containsStartExtensionLinetAt(92, 206, 1), true);
  assert.equal(line.containsStartExtensionLinetAt(110, 200, 1), false);
  assert.equal(line.containsEndExtensionLineAt(392, 606, 0), false);
  assert.equal(line.containsEndExtensionLineAt(392, 606, 1), true);
  assert.equal(line.containsEndExtensionLineAt(410, 600, 1), false);
  const sloped = new DimensionLine('b', 100, 200, 0, 400, 600, 250, 20);
  assert.equal(sloped.containsStartExtensionLinetAt(100, 200, 1000), false);
  assert.equal(sloped.containsEndExtensionLineAt(400, 600, 1000), false);
});

test('DimensionLine.isTopPointAt, isRightPointAt, isBottomPointAt and isLeftPointAt find the end mark\'s points of a line between elevations', () => {
  // DL:521-533 top, DL:540-554 right, DL:561-573 bottom, DL:580-594 left: around the start of the line moved by the offset, half the
  // end mark size away, on the side of the offset's sign (-1 for an offset 0); printed by OpenJDK 21 (each probe is true for the one
  // method named and false for the three others)
  const cases = [
    [20, { top: [88, 209], right: [87, 216], bottom: [80, 215], left: [81, 208] }],
    [-20, { top: [112, 191], right: [119, 192], bottom: [120, 185], left: [113, 184] }],
    [0, { top: [96, 203], right: [103, 204], bottom: [104, 197], left: [97, 196] }],
  ];
  for (const [offset, probes] of cases) {
    const line = new DimensionLine('b', 100, 200, 0, 400, 600, 250, offset);
    for (const [name, [x, y]] of Object.entries(probes)) {
      assert.deepEqual([line.isTopPointAt(x, y, 0.5), line.isRightPointAt(x, y, 0.5), line.isBottomPointAt(x, y, 0.5),
        line.isLeftPointAt(x, y, 0.5)], ['top', 'right', 'bottom', 'left'].map((method) => method === name), `offset ${offset}, ${name}`);
    }
  }
  // An elevation line takes the pitch as its angle
  const vertical = new DimensionLine('v', 50, 60, 0, 50, 60, 250, 30);
  assert.deepEqual([vertical.isTopPointAt(50, 85, 0.1), vertical.isRightPointAt(55, 90, 0.1), vertical.isBottomPointAt(50, 95, 0.1),
    vertical.isLeftPointAt(45, 90, 0.1)], [true, true, true, true]);
  vertical.setPitch(Math.fround(Math.PI / 2));
  assert.deepEqual([vertical.isTopPointAt(25, 60, 0.1), vertical.isRightPointAt(20, 65, 0.1), vertical.isBottomPointAt(15, 60, 0.1),
    vertical.isLeftPointAt(20, 55, 0.1)], [true, true, true, true]);
  // A line at one elevation has none of these points
  const line = new DimensionLine('h', 100, 200, 400, 600, 20);
  assert.deepEqual([line.isTopPointAt(100, 200, 1000), line.isRightPointAt(100, 200, 1000), line.isBottomPointAt(100, 200, 1000),
    line.isLeftPointAt(100, 200, 1000)], [false, false, false, false]);
});

test('DimensionLine.move moves both ends and fires X_START, Y_START, X_END then Y_END', () => {
  // DL:642-647; printed by OpenJDK 21
  const line = new DimensionLine('m', 10, 20, 30, 40, 5);
  const heard = events(line);
  line.move(5, -5);
  line.move(0, 0);
  assert.deepEqual(heard, [['X_START', 10, 15], ['Y_START', 20, 15], ['X_END', 30, 35], ['Y_END', 40, 35]]);
  assert.deepEqual([line.getXStart(), line.getYStart(), line.getXEnd(), line.getYEnd()], [15, 15, 35, 35]);
});

test('DimensionLine.clone keeps the id and every field but the level, and tells none of the original\'s listeners', () => {
  // DL:653-657: (DimensionLine)super.clone(), then clone.level = null; HO:313-326: a field copy whose propertyChangeSupport is null;
  // printed by OpenJDK 21
  const line = new DimensionLine('c', 1, 2, 3, 4, 5, 6, 7);
  const style = new TextStyle(18);
  const level = new Level('lv', 'Ground', 0, 12, 250);
  line.setLevel(level);
  line.setPitch(0.25);
  line.setColor(0x123456);
  line.setVisibleIn3D(true);
  line.setLengthStyle(style);
  line.setEndMarkSize(12);
  line.containsPoint(0, 0, 1);
  const heard = events(line);
  const clone = line.clone();
  assert.notEqual(clone, line);
  assert.ok(clone instanceof DimensionLine);
  assert.equal(clone.getId(), 'c');
  assert.deepEqual([clone.getXStart(), clone.getYStart(), clone.getElevationStart(), clone.getXEnd(), clone.getYEnd(),
    clone.getElevationEnd(), clone.getOffset()], [1, 2, 3, 4, 5, 6, 7]);
  assert.equal(clone.getPitch(), 0.25);
  assert.equal(clone.getColor(), 0x123456);
  assert.equal(clone.isVisibleIn3D(), true);
  assert.equal(clone.getLengthStyle(), style);
  assert.equal(clone.getEndMarkSize(), 12);
  assert.equal(clone.getLevel(), null);
  assert.equal(line.getLevel(), level);
  clone.setXStart(100);
  assert.equal(line.getXStart(), 1);
  assert.deepEqual(heard, []);
});

test('DimensionLine looks around a point within the margin square Java computes in floats (defect 98)', () => {
  // DL:601-607: shape.intersects(x - margin, y - margin, 2 * margin, 2 * margin) with float arguments (the corner and the side of the
  // square are float operations, as Wall.java:1157-1163, defect 97). Printed by OpenJDK 21: the line (0,-5)-(100,-5), offset 0, does
  // not contain (52, -7.2227254f) with a margin of 2.2227259f (the float square stops short of the line at -5)
  const [y, margin] = [Math.fround(-7.2227254), Math.fround(2.2227259)];
  assert.equal(new DimensionLine(0, -5, 100, -5, 0).containsPoint(52, y, margin), false);
});

test('DimensionLine.isAtLevel adds its level elevation and its highest end in floats as Java does (defect 99)', () => {
  // DL:411-424: dimensionLineLevelElevation + Math.max(elevationStart, elevationEnd) > levelElevation, a float sum (as Wall.java:723,
  // defect 91). Printed by OpenJDK 21: a line whose end is at 250.3f on a level at 10.1f is not at a level at 10.1f + 250.3f (260.4f, the
  // float sum; in doubles 260.40000343...), and is at a level at 260.39f
  const lower = new Level('a', Math.fround(10.1), 12, 250);
  const upper = new Level('b', Math.fround(Math.fround(10.1) + Math.fround(250.3)), 12, 250);
  const line = new DimensionLine(0, 0, 0, 100, 0, Math.fround(250.3), 20);
  line.setLevel(lower);
  assert.equal(line.isAtLevel(upper), false);
  assert.equal(line.isAtLevel(new Level('c', Math.fround(260.39), 12, 250)), true);
});

// Unit tests of the core's Polyline (sh3djs/src/core/model/Polyline.ts): its constructors, the points and their copies, the
// setters and their events, the dash styles, the geometry and its cache, clone, and the round trip of its styles.
// Expected values: Polyline.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/Polyline.java`), cited PL:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore, pageArray, plain } from '../../support/core.mjs';
import { exportHomeXml, loadGoldenPage, readHomeXml } from '../golden/homes.mjs';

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

// The tests below cover the rest of Polyline.java at bb90e71 (cited PL:<line> as above) and HomeObject.java at bb90e71 (cited
// HO:<line>). The values marked "printed by OpenJDK 21" were checked by running Polyline.java, HomeObject.java and Level.java of
// bb90e71 (Ruling L). Lengths are Java floats computed here in doubles: compared within 1E-5 relative (P3-C).
const TypeErrorOfPage = vm.runInContext('TypeError', page);
const { IllegalArgumentException, Level } = page;

/** The events the polyline fires, as [property, old value, new value], arrays copied into this realm. */
function events(line) {
  const heard = [];
  line.addPropertyChangeListener((event) => heard.push([event.getPropertyName(), plain(event.getOldValue()), plain(event.getNewValue())]));
  return heard;
}

/** Asserts that actual is within 1E-5 relative of the Java float expected (P3-C). */
function assertCloseTo(actual, expected, message) {
  assert.ok(Math.abs(actual - expected) <= 1E-5 * Math.abs(expected), `${message}: ${actual} is not ${expected}`);
}

/** Java's IndexOutOfBoundsException with the given message (docs/TESTING.md, "Java exceptions in the core"). */
const indexOutOfBounds = (message) => (e) => e.message === message && e.__classes.includes('java.lang.IndexOutOfBoundsException');

test('Polyline constructors keep null styles as Java stores them, and set no style name (PL:110-148)', () => {
  // PL:133-148 stores each style as given; the names (PL:73-83) are set only by the setters. Printed by OpenJDK 21: every getter null
  const nine = new Polyline(points(), 1, null, null, null, null, null, false, 0);
  const ten = new Polyline(points(), 1, null, null, null, 0, null, null, false, 0);
  const eleven = new Polyline('pl-null', points(), 1, null, null, null, 0, null, null, false, 0);
  for (const line of [nine, ten, eleven]) {
    assert.equal(line.getCapStyle(), null);
    assert.equal(line.getJoinStyle(), null);
    assert.equal(line.getDashStyle(), null);
    assert.equal(line.getStartArrowStyle(), null);
    assert.equal(line.getEndArrowStyle(), null);
    assert.equal(line.capStyleName, null);
    assert.equal(line.joinStyleName, null);
    assert.equal(line.dashStyleName, null);
    assert.equal(line.startArrowStyleName, null);
    assert.equal(line.endArrowStyleName, null);
  }
});

test('Polyline(String, ...) refuses a null id (HO:69-72)', () => {
  // PL:103-105 and PL:133-137 call HomeObject(id), which throws IllegalArgumentException("ID must exist"); printed by OpenJDK 21
  const refused = (e) => e instanceof IllegalArgumentException && e.message === 'ID must exist';
  assert.throws(() => new Polyline(null, points()), refused);
  assert.throws(() => new Polyline(null, points(), 1, CapStyle.BUTT, JoinStyle.MITER, DashStyle.SOLID, 0, ArrowStyle.NONE,
    ArrowStyle.NONE, false, 0), refused);
});

test('Every Polyline constructor throws a NullPointerException for null points (PL:138, 213-214)', () => {
  // deepCopy reads points.length; printed by OpenJDK 21: 'Cannot read the array length because "points" is null'
  assert.throws(() => new Polyline(null), TypeErrorOfPage);
  assert.throws(() => new Polyline('pl-x', null), TypeErrorOfPage);
  assert.throws(() => new Polyline(null, 1, CapStyle.BUTT, JoinStyle.MITER, DashStyle.SOLID, ArrowStyle.NONE, ArrowStyle.NONE,
    false, 0), TypeErrorOfPage);
  assert.throws(() => new Polyline(null, 1, CapStyle.BUTT, JoinStyle.MITER, DashStyle.SOLID, 0, ArrowStyle.NONE, ArrowStyle.NONE,
    false, 0), TypeErrorOfPage);
  assert.throws(() => new Polyline('pl-x', null, 1, CapStyle.BUTT, JoinStyle.MITER, DashStyle.SOLID, 0, ArrowStyle.NONE,
    ArrowStyle.NONE, false, 0), TypeErrorOfPage);
});

test('Polyline copies the points it is given and those it returns (Review Focus 3)', () => {
  // PL:138 and PL:236 keep deepCopy(points), PL:202-204 returns deepCopy(this.points): changing the given or the returned arrays
  // never changes the polyline. Printed by OpenJDK 21: the points unchanged after each change below
  const given = points();
  const line = new Polyline(given);
  given[0][0] = 99;
  given[1] = pageArray(page, [7, 7]);
  assert.deepEqual(plain(line.getPoints()), POINTS);
  const returned = line.getPoints();
  returned[0][0] = 55;
  returned.pop();
  assert.deepEqual(plain(line.getPoints()), POINTS);
  const set = pageArray(page, [[1, 1], [2, 2]]);
  line.setPoints(set);
  set[0][0] = 42;
  set.push(pageArray(page, [3, 3]));
  assert.deepEqual(plain(line.getPoints()), [[1, 1], [2, 2]]);
});

test('Polyline.setPoints fires POINTS with the old points and the array given, and nothing for equal points (PL:225-240)', () => {
  // Arrays.deepEquals (PL:226) skips equal points; updatePoints fires (oldPoints, points), points the caller's array (PL:239).
  // Printed by OpenJDK 21: the new value is the given array
  const line = new Polyline(points());
  const given = [];
  line.addPropertyChangeListener((event) => given.push(event.getNewValue()));
  const heard = events(line);
  line.setPoints(points());
  assert.deepEqual(heard, []);
  const newPoints = pageArray(page, [[1, 1], [2, 2]]);
  line.setPoints(newPoints);
  assert.deepEqual(heard, [['POINTS', POINTS, [[1, 1], [2, 2]]]]);
  assert.equal(given[0], newPoints);
  assert.equal(line.getPointCount(), 2);
});

test('Polyline.addPoint, setPoint, removePoint and move fire POINTS with a copy of the new points (PL:245-308, 746-755)', () => {
  // Printed by OpenJDK 21: addPoint old [[1,1],[2,2]] new [[1,1],[2,2],[3,3]]; setPoint(5, 6, 1) new [[1,1],[5,6],[3,3]], the same
  // point again silent (PL:278-279); removePoint(0) new [[5,6],[3,3]]; move(1, -1) new [[6,5],[4,2]], move(0, 0) silent (PL:747).
  // The new value is deepCopy(this.points) (PL:267, 286, 307), so changing it leaves the polyline as it is
  const line = new Polyline(pageArray(page, [[1, 1], [2, 2]]));
  const given = [];
  line.addPropertyChangeListener((event) => given.push(event.getNewValue()));
  const heard = events(line);
  line.addPoint(3, 3);
  given[0][0][0] = 66;
  assert.deepEqual(plain(line.getPoints()), [[1, 1], [2, 2], [3, 3]]);
  line.setPoint(5, 6, 1);
  line.setPoint(5, 6, 1);
  given[1][1][0] = 66;
  line.removePoint(0);
  given[2][0][0] = 66;
  line.move(1, -1);
  line.move(0, 0);
  assert.deepEqual(heard, [
    ['POINTS', [[1, 1], [2, 2]], [[1, 1], [2, 2], [3, 3]]],
    ['POINTS', [[1, 1], [2, 2], [3, 3]], [[1, 1], [5, 6], [3, 3]]],
    ['POINTS', [[1, 1], [5, 6], [3, 3]], [[5, 6], [3, 3]]],
    ['POINTS', [[5, 6], [3, 3]], [[6, 5], [4, 2]]],
  ]);
  assert.deepEqual(plain(line.getPoints()), [[6, 5], [4, 2]]);
  assert.equal(line.getPointCount(), 2);
});

test('Polyline.addPoint, setPoint and removePoint throw IndexOutOfBoundsException out of range (PL:254-256, 275-277, 295-297)', () => {
  // Printed by OpenJDK 21: java.lang.IndexOutOfBoundsException 'Invalid index <index>'; nothing changed
  const line = new Polyline(points());
  assert.throws(() => line.addPoint(1, 1, -1), indexOutOfBounds('Invalid index -1'));
  assert.throws(() => line.addPoint(1, 1, 4), indexOutOfBounds('Invalid index 4'));
  assert.throws(() => line.setPoint(0, 0, -1), indexOutOfBounds('Invalid index -1'));
  assert.throws(() => line.setPoint(0, 0, 3), indexOutOfBounds('Invalid index 3'));
  assert.throws(() => line.removePoint(-1), indexOutOfBounds('Invalid index -1'));
  assert.throws(() => line.removePoint(3), indexOutOfBounds('Invalid index 3'));
  assert.deepEqual(plain(line.getPoints()), POINTS);
});

test('Each Polyline setter stores its value and fires its property once, with the old and the new value', () => {
  // PL:321-327, 340-347, 360-369, 453-459, 472-479, 492-499, 512-517, 530-536: each fires when the value differs (!=), so the same
  // value again is silent; printed by OpenJDK 21 with the same calls: THICKNESS 1.0->2.0, CAP_STYLE BUTT->ROUND, JOIN_STYLE
  // MITER->CURVED, DASH_OFFSET 0.0->0.5, START_ARROW_STYLE NONE->DELTA, END_ARROW_STYLE NONE->DISC, CLOSED_PATH false->true,
  // COLOR -16777216->1193046
  const line = new Polyline('pl-set', points());
  const heard = events(line);
  const calls = [
    ['setThickness', 'getThickness', 2, 'THICKNESS', 1],
    ['setCapStyle', 'getCapStyle', CapStyle.ROUND, 'CAP_STYLE', CapStyle.BUTT],
    ['setJoinStyle', 'getJoinStyle', JoinStyle.CURVED, 'JOIN_STYLE', JoinStyle.MITER],
    ['setDashOffset', 'getDashOffset', 0.5, 'DASH_OFFSET', 0],
    ['setStartArrowStyle', 'getStartArrowStyle', ArrowStyle.DELTA, 'START_ARROW_STYLE', ArrowStyle.NONE],
    ['setEndArrowStyle', 'getEndArrowStyle', ArrowStyle.DISC, 'END_ARROW_STYLE', ArrowStyle.NONE],
    ['setClosedPath', 'isClosedPath', true, 'CLOSED_PATH', false],
    ['setColor', 'getColor', 0x123456, 'COLOR', 0xFF000000 | 0],
  ];
  for (const [setter, getter, value, property, oldValue] of calls) {
    line[setter](value);
    line[setter](value);
    assert.equal(line[getter](), value, getter);
    assert.deepEqual(heard.splice(0), [[property, oldValue, value]], setter);
  }
});

test('The style setters keep the name of the style, what a saved home reads back (PL:153-196, 344, 364, 388, 476, 496)', () => {
  const line = new Polyline(points());
  line.setCapStyle(CapStyle.SQUARE);
  line.setJoinStyle(JoinStyle.BEVEL);
  line.setDashStyle(DashStyle.DASH_DOT);
  line.setStartArrowStyle(ArrowStyle.OPEN);
  line.setEndArrowStyle(ArrowStyle.DELTA);
  assert.equal(line.capStyleName, 'SQUARE');
  assert.equal(line.joinStyleName, 'BEVEL');
  assert.equal(line.dashStyleName, 'DASH_DOT');
  assert.equal(line.startArrowStyleName, 'OPEN');
  assert.equal(line.endArrowStyleName, 'DELTA');
});

test('Polyline.setThickness(NaN) twice fires once, as Float.equals takes NaN as NaN', () => {
  // PL:321-327: NaN != NaN, so the second call stores and fires again, and java.beans stays silent (Float.equals); printed by
  // OpenJDK 21: THICKNESS 1.0->NaN, THICKNESS NaN->2.0
  const line = new Polyline(points());
  const heard = events(line);
  line.setThickness(NaN);
  line.setThickness(NaN);
  line.setThickness(2);
  assert.deepEqual(heard, [['THICKNESS', 1, NaN], ['THICKNESS', NaN, 2]]);
});

test('Polyline elevation is set only while visible in 3D, and setVisibleIn3D sets it to 0 or none (PL:556-590)', () => {
  // Printed by OpenJDK 21: setElevation(5) while not visible is silent and keeps 0; then VISIBLE_IN_3D false->true, ELEVATION
  // 0.0->5.0, the same values again silent; VISIBLE_IN_3D true->false brings the elevation back to 0
  const line = new Polyline(points());
  const heard = events(line);
  line.setElevation(5);
  assert.equal(line.getElevation(), 0);
  assert.equal(line.isVisibleIn3D(), false);
  line.setVisibleIn3D(true);
  line.setVisibleIn3D(true);
  line.setElevation(5);
  line.setElevation(5);
  assert.equal(line.getElevation(), 5);
  assert.equal(line.isVisibleIn3D(), true);
  line.setVisibleIn3D(false);
  assert.equal(line.getElevation(), 0);
  assert.equal(line.isVisibleIn3D(), false);
  assert.deepEqual(heard, [['VISIBLE_IN_3D', false, true], ['ELEVATION', 0, 5], ['VISIBLE_IN_3D', true, false]]);
});

test('Polyline.setLevel fires LEVEL, and the ground elevation adds the level elevation (PL:543-550, 603-609)', () => {
  // Printed by OpenJDK 21: elevation 10.5 at a level of elevation 100 is 110.5; LEVEL null->l1, the same level silent, l1->null
  const line = new Polyline(points());
  line.setVisibleIn3D(true);
  line.setElevation(10.5);
  assert.equal(line.getGroundElevation(), 10.5);
  const level = new Level('l1', 'L1', 100, 12, 250);
  const heard = events(line);
  line.setLevel(level);
  line.setLevel(level);
  assert.equal(line.getLevel(), level);
  assert.equal(line.getGroundElevation(), 110.5);
  line.setLevel(null);
  assert.deepEqual(heard, [['LEVEL', null, level], ['LEVEL', level, null]]);
});

test('Polyline.isAtLevel is true at its level, or at a level of the same elevation and a higher elevation index (PL:615-621)', () => {
  // Printed by OpenJDK 21: at l1: l1 true, l2 (same elevation, index 1) true, l0 false, null false; at no level: null true,
  // l1 false; at l2: l1 false
  const l1 = new Level('l1', 'L1', 100, 12, 250);
  const l2 = new Level('l2', 'L2', 100, 12, 250);
  l2.setElevationIndex(1);
  const l0 = new Level('l0', 'L0', 0, 12, 250);
  const line = new Polyline(points());
  assert.equal(line.isAtLevel(null), true);
  assert.equal(line.isAtLevel(l1), false);
  line.setLevel(l1);
  assert.equal(line.isAtLevel(l1), true);
  assert.equal(line.isAtLevel(l2), true);
  assert.equal(line.isAtLevel(l0), false);
  assert.equal(line.isAtLevel(null), false);
  line.setLevel(l2);
  assert.equal(line.isAtLevel(l1), false);
});

test('Polyline.setDashStyle and setDashPattern fire DASH_PATTERN then DASH_STYLE as Java does (PL:383-436)', () => {
  // Printed by OpenJDK 21, each line one call:
  //   setDashStyle(DASH)          DASH_PATTERN [1,0]->[4,2], DASH_STYLE SOLID->DASH
  //   setDashStyle(CUSTOMIZED)    DASH_PATTERN [4,2]->null, DASH_STYLE DASH->CUSTOMIZED (no pattern yet: getDashPattern() null)
  //   setDashPattern({3, 1})      DASH_PATTERN null->[3,1] (DASH_STYLE CUSTOMIZED->CUSTOMIZED silent), the same again silent
  //   setDashPattern({1, 1})      DASH_PATTERN [3,1]->[1,1]: while CUSTOMIZED, a default pattern stays customized (PL:418)
  //   setDashStyle(DOT)           DASH_PATTERN [1,1]->[1,1] (two arrays: java.beans compares arrays by identity), DASH_STYLE
  //   setDashPattern({4, 2})      DASH_PATTERN [1,1]->[4,2], DASH_STYLE DOT->DASH: a default pattern sets its style (PL:420-423),
  //                               the same again silent
  //   setDashPattern(null)        DASH_PATTERN [4,2]->null, DASH_STYLE DASH->CUSTOMIZED: null is CUSTOMIZED's pattern (PL:65)
  //   setDashPattern(null)        silent (Arrays.equals(null, null))
  const line = new Polyline(points());
  const heard = events(line);
  line.setDashStyle(DashStyle.DASH);
  assert.deepEqual(heard.splice(0), [['DASH_PATTERN', [1, 0], [4, 2]], ['DASH_STYLE', DashStyle.SOLID, DashStyle.DASH]]);
  line.setDashStyle(DashStyle.CUSTOMIZED);
  assert.deepEqual(heard.splice(0), [['DASH_PATTERN', [4, 2], null], ['DASH_STYLE', DashStyle.DASH, DashStyle.CUSTOMIZED]]);
  assert.equal(line.getDashPattern(), null);
  line.setDashPattern(pageArray(page, [3, 1]));
  line.setDashPattern(pageArray(page, [3, 1]));
  assert.deepEqual(heard.splice(0), [['DASH_PATTERN', null, [3, 1]]]);
  line.setDashPattern(pageArray(page, [1, 1]));
  assert.deepEqual(heard.splice(0), [['DASH_PATTERN', [3, 1], [1, 1]]]);
  assert.equal(line.getDashStyle(), DashStyle.CUSTOMIZED);
  line.setDashStyle(DashStyle.DOT);
  assert.deepEqual(heard.splice(0), [['DASH_PATTERN', [1, 1], [1, 1]], ['DASH_STYLE', DashStyle.CUSTOMIZED, DashStyle.DOT]]);
  line.setDashPattern(pageArray(page, [4, 2]));
  line.setDashPattern(pageArray(page, [4, 2]));
  assert.deepEqual(heard.splice(0), [['DASH_PATTERN', [1, 1], [4, 2]], ['DASH_STYLE', DashStyle.DOT, DashStyle.DASH]]);
  assert.equal(line.getDashStyle(), DashStyle.DASH);
  line.setDashPattern(null);
  assert.deepEqual(heard.splice(0), [['DASH_PATTERN', [4, 2], null], ['DASH_STYLE', DashStyle.DASH, DashStyle.CUSTOMIZED]]);
  assert.equal(line.getDashPattern(), null);
  line.setDashPattern(null);
  assert.deepEqual(heard, []);
  assert.equal(line.dashStyleName, 'CUSTOMIZED');
});

test('Polyline.setDashPattern copies the pattern it is given and getDashPattern returns a copy (PL:406, 428)', () => {
  // Printed by OpenJDK 21: [3.0, 1.0] after changing the given and the returned arrays; then a longer pattern is another one
  // (Arrays.equals, PL:426): DASH_PATTERN [3.0, 1.0] -> [3.0, 1.0, 2.0]
  const line = new Polyline(points());
  const given = pageArray(page, [3, 1]);
  line.setDashPattern(given);
  given[0] = 9;
  const returned = line.getDashPattern();
  returned[0] = 8;
  assert.deepEqual(plain(line.getDashPattern()), [3, 1]);
  const heard = events(line);
  line.setDashPattern(pageArray(page, [3, 1, 2]));
  assert.deepEqual(heard, [['DASH_PATTERN', [3, 1], [3, 1, 2]]]);
});

test('Polyline.setDashPattern(null) on a customized pattern throws a NullPointerException and changes nothing (PL:426-428)', () => {
  // Arrays.equals(null, {5, 5}) is false, then dashPattern.clone() throws; printed by OpenJDK 21: NullPointerException
  // 'Cannot invoke "[F.clone()" because "dashPattern" is null', no event, the pattern still [5.0, 5.0]
  const line = new Polyline(points());
  line.setDashPattern(pageArray(page, [5, 5]));
  const heard = events(line);
  assert.throws(() => line.setDashPattern(null), TypeErrorOfPage);
  assert.deepEqual(heard, []);
  assert.deepEqual(plain(line.getDashPattern()), [5, 5]);
  assert.equal(line.getDashStyle(), DashStyle.CUSTOMIZED);
});

test('Polyline.getDashPattern throws a NullPointerException without a dash style (PL:403-404)', () => {
  // printed by OpenJDK 21: 'Cannot invoke "com.eteks.sweethome3d.model.Polyline$DashStyle.getDashPattern()" because
  // "this.dashStyle" is null'
  const line = new Polyline(points(), 1, CapStyle.BUTT, JoinStyle.MITER, null, ArrowStyle.NONE, ArrowStyle.NONE, false, 0);
  assert.throws(() => line.getDashPattern(), TypeErrorOfPage);
});

test('Polyline.DashStyle constants have the dash patterns, names and ordinals of PL:53-68 (java.lang.Enum)', () => {
  // getDashPattern returns a new array each call (PL:60-65); compareTo is the difference of the ordinals (java.lang.Enum),
  // printed by OpenJDK 21: DOT.compareTo(DASH_DOT) -2, CUSTOMIZED.compareTo(SOLID) 5
  const wrapper = (constant) => DashStyle._$wrappers[constant];
  const expected = [['SOLID', [1, 0]], ['DOT', [1, 1]], ['DASH', [4, 2]], ['DASH_DOT', [8, 2, 2, 2]],
    ['DASH_DOT_DOT', [8, 2, 2, 2, 2, 2]], ['CUSTOMIZED', null]];
  expected.forEach(([name, pattern], ordinal) => {
    assert.equal(DashStyle[name], ordinal, name);
    assert.equal(wrapper(ordinal).name(), name);
    assert.equal(wrapper(ordinal).ordinal(), ordinal);
    assert.deepEqual(plain(wrapper(ordinal).getDashPattern()), pattern, name);
  });
  assert.notEqual(wrapper(DashStyle.DOT).getDashPattern(), wrapper(DashStyle.DOT).getDashPattern());
  assert.equal(wrapper(DashStyle.DOT).compareTo(DashStyle.DASH_DOT), -2);
  assert.equal(wrapper(DashStyle.CUSTOMIZED).compareTo(wrapper(DashStyle.SOLID)), 5);
});

test('Polyline.getLength follows the segments, the closing one and the curves (PL:626-647, 698-731)', () => {
  // Printed by OpenJDK 21 (floats; within 1E-5 relative, P3-C): open 20.0, closed 34.142136, curved open 20.86674, curved closed
  // 37.49065, the square curved open 31.95592, two points curved 10.0, one point 0.0 (curved open, curved closed, straight)
  const lengthOf = (pointArray, joinStyle, closedPath) => new Polyline(pageArray(page, pointArray), 1, CapStyle.BUTT, joinStyle,
    DashStyle.SOLID, ArrowStyle.NONE, ArrowStyle.NONE, closedPath, 0).getLength();
  assert.equal(lengthOf(POINTS, JoinStyle.MITER, false), 20);
  assertCloseTo(lengthOf(POINTS, JoinStyle.BEVEL, true), 34.142136, 'closed');
  assertCloseTo(lengthOf(POINTS, JoinStyle.CURVED, false), 20.86674, 'curved open');
  assertCloseTo(lengthOf(POINTS, JoinStyle.CURVED, true), 37.49065, 'curved closed');
  assertCloseTo(lengthOf([[0, 0], [10, 0], [10, 10], [0, 10]], JoinStyle.CURVED, false), 31.95592, 'square curved open');
  assertCloseTo(lengthOf([[0, 0], [10, 0]], JoinStyle.CURVED, false), 10, 'two points curved');
  assert.equal(lengthOf([[3, 4]], JoinStyle.CURVED, false), 0);
  assert.equal(lengthOf([[3, 4]], JoinStyle.CURVED, true), 0);
  assert.equal(lengthOf([[3, 4]], JoinStyle.ROUND, false), 0);
});

test('A curved Polyline without points has a length of 0, open or closed (PL:701-717)', () => {
  // the loop runs to points.length - 1 or points.length (PL:702): no curve; printed by OpenJDK 21: 0.0 and 0.0
  const open = new Polyline(pageArray(page, []), 1, CapStyle.BUTT, JoinStyle.CURVED, DashStyle.SOLID, ArrowStyle.NONE,
    ArrowStyle.NONE, false, 0);
  const closed = new Polyline(pageArray(page, []), 1, CapStyle.BUTT, JoinStyle.CURVED, DashStyle.SOLID, ArrowStyle.NONE,
    ArrowStyle.NONE, true, 0);
  assert.equal(open.getLength(), 0);
  assert.equal(closed.getLength(), 0);
});

test('Polyline.containsPoint, intersectsRectangle and getPointIndexAt read the stroked shape and the points (PL:654-693)', () => {
  // The shape is the path stroked at the thickness, 1 (PL:736-741). Printed by OpenJDK 21: containsPoint (5,0,0) true, (5,0.4,0)
  // true, (5,0.6,0) false, (5,2,1) false, (5,1.4,1) true, (5,3,0) false; intersectsRectangle (4,-1,6,1) true, (1,1,8,8) false,
  // (6,1,4,-1) true, (20,20,30,30) false; getPointIndexAt (10,0,0) 1, (9.5,0.5,0.5) 1, (9.4,0,0.5) -1, (5,5,6) 0
  const line = new Polyline(points());
  assert.deepEqual([line.containsPoint(5, 0, 0), line.containsPoint(5, 0.4, 0), line.containsPoint(5, 0.6, 0),
    line.containsPoint(5, 2, 1), line.containsPoint(5, 1.4, 1), line.containsPoint(5, 3, 0)], [true, true, false, false, true, false]);
  assert.deepEqual([line.intersectsRectangle(4, -1, 6, 1), line.intersectsRectangle(1, 1, 8, 8), line.intersectsRectangle(6, 1, 4, -1),
    line.intersectsRectangle(20, 20, 30, 30)], [true, false, true, false]);
  assert.deepEqual([line.getPointIndexAt(10, 0, 0), line.getPointIndexAt(9.5, 0.5, 0.5), line.getPointIndexAt(9.4, 0, 0.5),
    line.getPointIndexAt(5, 5, 6)], [1, 1, -1, 0]);
});

test('Polyline keeps its shape until its points or its join style change, as Java does (PL:236-238, 264-266, 283-285, 304-306, 365-366)', () => {
  // Java resets polylinePathCache and shapeCache only when the points or the join style change: the thickness, the cap style and
  // the closed path change keep the shape computed before. Printed by OpenJDK 21, containsPoint(5, 3, 0) of a polyline whose shape
  // was computed at thickness 1, then setThickness(10): false; after setCapStyle false; after setPoint to the same point false;
  // after setPoint true; after setJoinStyle, addPoint, removePoint, setPoints with other points, move: true; after setPoints with
  // equal points or move(0, 0): false. getLength after setClosedPath(true) on a polyline measured open: 20.0
  const thickened = () => {
    const line = new Polyline(points());
    line.containsPoint(0, 0, 0);
    line.setThickness(10);
    return line;
  };
  const line = thickened();
  assert.equal(line.containsPoint(5, 3, 0), false);
  line.setCapStyle(CapStyle.ROUND);
  assert.equal(line.containsPoint(5, 3, 0), false);
  line.setPoint(10, 10, 2);
  assert.equal(line.containsPoint(5, 3, 0), false);
  line.setPoint(10, 11, 2);
  assert.equal(line.containsPoint(5, 3, 0), true);
  const joined = thickened();
  joined.setJoinStyle(JoinStyle.BEVEL);
  assert.equal(joined.containsPoint(5, 3, 0), true);
  const added = thickened();
  added.addPoint(20, 20);
  assert.equal(added.containsPoint(5, 3, 0), true);
  const removed = thickened();
  removed.removePoint(2);
  assert.equal(removed.containsPoint(5, 3, 0), true);
  const reset = thickened();
  reset.setPoints(points());
  assert.equal(reset.containsPoint(5, 3, 0), false);
  reset.setPoints(pageArray(page, [[0, 0], [10, 0]]));
  assert.equal(reset.containsPoint(5, 3, 0), true);
  const moved = thickened();
  moved.move(0, 0);
  assert.equal(moved.containsPoint(5, 3, 0), false);
  moved.move(1, 0);
  assert.equal(moved.containsPoint(6, 3, 0), true);
  const closed = new Polyline(points());
  assert.equal(closed.getLength(), 20);
  closed.setClosedPath(true);
  assert.equal(closed.getLength(), 20);
});

test('Polyline.clone has the same id, points and properties, no level, no listeners, and changes apart (PL:761-765, HO:313-326)', () => {
  // Printed by OpenJDK 21: clone k null b [[0,0],[10,0],[10,10]]; a change of the clone's point and color leaves the original
  // [[0,0],[1,1]] and -16777216 and fires none of its listeners
  const line = new Polyline('k', points());
  line.setLevel(new Level('l1', 'L1', 100, 12, 250));
  line.setProperty('a', 'b');
  const heard = events(line);
  const clone = line.clone();
  assert.ok(clone instanceof Polyline);
  assert.equal(clone.getId(), 'k');
  assert.equal(clone.getLevel(), null);
  assert.equal(clone.getProperty('a'), 'b');
  assert.deepEqual(plain(clone.getPoints()), POINTS);
  clone.setPoint(4, 4, 0);
  clone.setColor(5);
  assert.deepEqual(plain(line.getPoints()), POINTS);
  assert.equal(line.getColor(), 0xFF000000 | 0);
  assert.deepEqual(heard, []);
  assert.deepEqual(plain(clone.getPoints())[0], [4, 4]);
});

test('The styles the golden homes leave at their defaults round trip through HomeXMLExporter and HomeXMLHandler (Review Focus 5)', () => {
  // The golden annotations home (tests/unit/core/golden/homes.mjs) writes thickness, the cap styles ROUND and SQUARE, the join
  // styles BEVEL and ROUND, the dash styles CUSTOMIZED (pattern and offset) and DOT, the arrow styles DELTA, OPEN and DISC, an
  // elevation, a color, a closed path, a level and a property. The rest is here: the join style CURVED, the dash styles DASH,
  // DASH_DOT and DASH_DOT_DOT, a polyline visible in 3D at elevation 0 (HXE:702-704 writes the elevation whenever it is visible),
  // a negative dash offset, and a polyline with every default (only id, color and points written, HXE:678-720). The exporter
  // writes them as Java's (HomeXMLExporter.java at bb90e71, cited HXE:<line>) and the handler sets them back
  // (HomeXMLHandler.java:1597-1660): each reads back with the same values.
  const golden = loadGoldenPage();
  const home = new golden.Home(250);
  const P = golden.Polyline;
  const styled = [
    new P('pl-curved', pageArray(golden, [[0, 0], [50, 25], [100, 0]]), 3, P.CapStyle.BUTT, P.JoinStyle.CURVED, P.DashStyle.DASH,
      -2.5, P.ArrowStyle.NONE, P.ArrowStyle.NONE, false, 0xFF102030 | 0),
    new P('pl-dash-dot', pageArray(golden, [[1, 1], [2, 2]]), 1, P.CapStyle.BUTT, P.JoinStyle.MITER, P.DashStyle.DASH_DOT, 0,
      P.ArrowStyle.NONE, P.ArrowStyle.NONE, false, 0xFF000000 | 0),
    new P('pl-dash-dot-dot', pageArray(golden, [[1, 1], [2, 2], [3, 1]]), 1, P.CapStyle.BUTT, P.JoinStyle.MITER,
      P.DashStyle.DASH_DOT_DOT, 0, P.ArrowStyle.NONE, P.ArrowStyle.NONE, true, 0xFF000000 | 0),
    new P('pl-default', pageArray(golden, [[5, 5], [6, 6]])),
  ];
  styled[0].setVisibleIn3D(true);
  for (const line of styled) {
    home.addPolyline(line);
  }
  const xml = exportHomeXml(golden, home);
  // each float as Java's Float.toString writes it (docs/FORK.md, defect 251)
  assert.match(xml, /<polyline id='pl-curved' thickness='3.0' joinStyle='CURVED' dashStyle='DASH' dashOffset='-2.5' elevation='0.0' color='FF102030'>/);
  assert.match(xml, /<polyline id='pl-dash-dot' dashStyle='DASH_DOT' color='FF000000'>/);
  assert.match(xml, /<polyline id='pl-dash-dot-dot' dashStyle='DASH_DOT_DOT' color='FF000000' closedPath='true'>/);
  assert.match(xml, /<polyline id='pl-default' color='FF000000'>/);
  const reread = Array.from(readHomeXml(golden, xml).getPolylines());
  const state = (line) => [line.getId(), plain(line.getPoints()), line.getThickness(), line.getCapStyle(), line.getJoinStyle(),
    line.getDashStyle(), plain(line.getDashPattern()), line.getDashOffset(), line.getStartArrowStyle(), line.getEndArrowStyle(),
    line.isVisibleIn3D(), line.getElevation(), line.getColor(), line.isClosedPath()];
  assert.deepEqual(reread.map(state), styled.map(state));
});

test('Polyline.setPoints compares the points as Arrays.deepEquals does: -0 is not 0, Infinity is not NaN (defect 65)', () => {
  // PL:226: Arrays.deepEquals compares the rows as Arrays.equals(float[], float[]), the bits (Float.equals): printed by OpenJDK 21
  // from [[0,0],[1,1]]: [[-0,0],[1,1]] fires POINTS and is stored (1 / x is -Infinity), [[NaN,0],[1,1]] fires, the same again is
  // silent, [[Infinity,0],[1,1]] fires
  const line = new Polyline(pageArray(page, [[0, 0], [1, 1]]));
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

test('Polyline.setDashPattern compares the patterns as Arrays.equals(float[], float[]) does: -0 is not 0, NaN is NaN (defect 66)', () => {
  // PL:420, 426: Arrays.equals compares the bits (Float.equals). Printed by OpenJDK 21 on a SOLID polyline: {1, -0f} is not
  // SOLID's {1, 0}: DASH_PATTERN [1,0]->[1,-0], DASH_STYLE SOLID->CUSTOMIZED; {NaN, 1}: DASH_PATTERN [1,-0]->[NaN,1]; the same
  // again: silent
  const line = new Polyline(points());
  const heard = events(line);
  line.setDashPattern(pageArray(page, [1, -0]));
  assert.equal(line.getDashStyle(), DashStyle.CUSTOMIZED);
  line.setDashPattern(pageArray(page, [NaN, 1]));
  line.setDashPattern(pageArray(page, [NaN, 1]));
  assert.deepEqual(heard, [
    ['DASH_PATTERN', [1, 0], [1, -0]],
    ['DASH_STYLE', DashStyle.SOLID, DashStyle.CUSTOMIZED],
    ['DASH_PATTERN', [1, -0], [NaN, 1]],
  ]);
});

/**
 * Sets the style with setter to value, then to null, and asserts that Java's order holds (PL:340-347, 360-369, 472-479, 492-499):
 * the null style is stored, then the style's name() throws Java's NullPointerException (message), so the name keeps the one of
 * value and no event is fired; a second null is silent (null != null is false).
 */
function assertNullStyleStoredThenRefused(setter, getter, nameField, value, name, message) {
  const line = new Polyline(points());
  line[setter](value);
  const heard = events(line);
  assert.throws(() => line[setter](null), (e) => e instanceof TypeErrorOfPage && e.message === message, setter);
  assert.equal(line[getter](), null, getter);
  assert.equal(line[nameField], name, nameField);
  line[setter](null);
  assert.deepEqual(heard, [], setter);
}

test('Polyline.setCapStyle(null) stores null, then throws a NullPointerException before the name and the event (defect 67)', () => {
  // PL:340-347: this.capStyle = capStyle, then this.capStyle.name() throws; printed by OpenJDK 21: NullPointerException 'Cannot
  // invoke "com.eteks.sweethome3d.model.Polyline$CapStyle.name()" because "this.capStyle" is null', the style null afterwards,
  // the name the old one, no event; a second null is silent
  assertNullStyleStoredThenRefused('setCapStyle', 'getCapStyle', 'capStyleName', CapStyle.ROUND, 'ROUND',
    'Cannot invoke "com.eteks.sweethome3d.model.Polyline$CapStyle.name()" because "this.capStyle" is null');
});

test('Polyline.setJoinStyle(null) stores null, then throws a NullPointerException before the name and the event (defect 68)', () => {
  // PL:360-369: this.joinStyle = joinStyle, then this.joinStyle.name() throws; printed by OpenJDK 21: NullPointerException 'Cannot
  // invoke "com.eteks.sweethome3d.model.Polyline$JoinStyle.name()" because "this.joinStyle" is null', no event
  assertNullStyleStoredThenRefused('setJoinStyle', 'getJoinStyle', 'joinStyleName', JoinStyle.BEVEL, 'BEVEL',
    'Cannot invoke "com.eteks.sweethome3d.model.Polyline$JoinStyle.name()" because "this.joinStyle" is null');
});

test('Polyline.setDashStyle(null) stores null, then throws a NullPointerException before the name, the pattern and the events (defect 69)', () => {
  // PL:383-395: getDashPattern() of the old style first, this.dashStyle = null, then this.dashStyle.name() throws, before the
  // pattern is cleared and the events fired; printed by OpenJDK 21 from a CUSTOMIZED {3, 1}: NullPointerException 'Cannot invoke
  // "com.eteks.sweethome3d.model.Polyline$DashStyle.name()" because "this.dashStyle" is null', the style null, its name still
  // CUSTOMIZED, the customized pattern kept, no event; a second null is silent
  const line = new Polyline(points());
  line.setDashPattern(pageArray(page, [3, 1]));
  const heard = events(line);
  assert.throws(() => line.setDashStyle(null), (e) => e instanceof TypeErrorOfPage
    && e.message === 'Cannot invoke "com.eteks.sweethome3d.model.Polyline$DashStyle.name()" because "this.dashStyle" is null');
  assert.equal(line.getDashStyle(), null);
  assert.equal(line.dashStyleName, 'CUSTOMIZED');
  assert.deepEqual(plain(line.dashPattern), [3, 1]);
  line.setDashStyle(null);
  assert.deepEqual(heard, []);
});

test('Polyline.setStartArrowStyle(null) stores null, then throws a NullPointerException before the name and the event (defect 70)', () => {
  // PL:472-479; printed by OpenJDK 21: NullPointerException 'Cannot invoke "com.eteks.sweethome3d.model.Polyline$ArrowStyle.name()"
  // because "this.startArrowStyle" is null', no event
  assertNullStyleStoredThenRefused('setStartArrowStyle', 'getStartArrowStyle', 'startArrowStyleName', ArrowStyle.DELTA, 'DELTA',
    'Cannot invoke "com.eteks.sweethome3d.model.Polyline$ArrowStyle.name()" because "this.startArrowStyle" is null');
});

test('Polyline.setEndArrowStyle(null) stores null, then throws a NullPointerException before the name and the event (defect 71)', () => {
  // PL:492-499; printed by OpenJDK 21: NullPointerException 'Cannot invoke "com.eteks.sweethome3d.model.Polyline$ArrowStyle.name()"
  // because "this.endArrowStyle" is null', no event
  assertNullStyleStoredThenRefused('setEndArrowStyle', 'getEndArrowStyle', 'endArrowStyleName', ArrowStyle.DISC, 'DISC',
    'Cannot invoke "com.eteks.sweethome3d.model.Polyline$ArrowStyle.name()" because "this.endArrowStyle" is null');
});

test('A straight Polyline without points throws an ArrayIndexOutOfBoundsException for its path (defect 72)', () => {
  // PL:719 reads this.points[0]: printed by OpenJDK 21, getLength, containsPoint and intersectsRectangle of a polyline made with no
  // points, or emptied by removePoint, throw java.lang.ArrayIndexOutOfBoundsException 'Index 0 out of bounds for length 0'
  const arrayOutOfBounds = (e) => e.message === 'Index 0 out of bounds for length 0'
    && e.__classes.includes('java.lang.ArrayIndexOutOfBoundsException') && e.__classes.includes('java.lang.IndexOutOfBoundsException');
  const empty = new Polyline(pageArray(page, []));
  assert.throws(() => empty.getLength(), arrayOutOfBounds);
  assert.throws(() => empty.containsPoint(0, 0, 1), arrayOutOfBounds);
  assert.throws(() => empty.intersectsRectangle(0, 0, 1, 1), arrayOutOfBounds);
  const emptied = new Polyline(pageArray(page, [[1, 1]]));
  emptied.removePoint(0);
  assert.throws(() => emptied.getLength(), arrayOutOfBounds);
});


test('Polyline.DashStyle\'s compareTo(null) throws a NullPointerException (defect 73)', () => {
  // java.lang.Enum.compareTo(E o) reads o's class; printed by OpenJDK 21: DOT.compareTo(null) throws NullPointerException 'Cannot
  // invoke "Object.getClass()" because "other" is null' (as AspectRatio's, defect 21)
  assert.throws(() => DashStyle._$wrappers[DashStyle.DOT].compareTo(null), TypeErrorOfPage);
});

// A point is a Java float[] of any length: the constructor and setPoints copy a shorter one as given, and each read of its
// index 0 or 1 throws Java's ArrayIndexOutOfBoundsException (ruling PR-7). Values printed by OpenJDK 21 running Polyline.java of
// bb90e71 with the same calls.
const shortRow = (index, length) => (e) => e.message === `Index ${index} out of bounds for length ${length}`
  && e.__classes.includes('java.lang.ArrayIndexOutOfBoundsException') && e.__classes.includes('java.lang.IndexOutOfBoundsException');

test('Polyline.setPoint reads and writes a short point as Java does, throwing ArrayIndexOutOfBoundsException (defect 74)', () => {
  // PL:278-279 reads points[index][0], then [1] only when [0] equals x; PL:281-283 replaces the points by a copy, writes [0], then
  // [1], which throws for a point of one coordinate before the caches are dropped and POINTS is fired. Printed by OpenJDK 21 on
  // [[1], [2, 2]]: setPoint(1, 5, 0) throws 'Index 1 out of bounds for length 1' with the points unchanged; setPoint(3, 5, 0) throws
  // the same with the points [[3], [2, 2]] (the copy, x written); no event; setPoint(7, 7, 1) works and fires POINTS; on [[], [2, 2]]
  // setPoint(0, 0, 0) throws 'Index 0 out of bounds for length 0'
  const line = new Polyline(pageArray(page, [[1], [2, 2]]));
  const heard = events(line);
  assert.throws(() => line.setPoint(1, 5, 0), shortRow(1, 1));
  assert.deepEqual(plain(line.getPoints()), [[1], [2, 2]]);
  assert.throws(() => line.setPoint(3, 5, 0), shortRow(1, 1));
  assert.deepEqual(plain(line.getPoints()), [[3], [2, 2]]);
  assert.deepEqual(heard, []);
  line.setPoint(7, 7, 1);
  assert.deepEqual(heard, [['POINTS', [[3], [2, 2]], [[3], [7, 7]]]]);
  const empty = new Polyline(pageArray(page, [[], [2, 2]]));
  assert.throws(() => empty.setPoint(0, 0, 0), shortRow(0, 0));
});

test('Polyline.getPointIndexAt reads a short point as Java does, throwing ArrayIndexOutOfBoundsException (defect 75)', () => {
  // PL:675 reads points[i][0], then [1] only when x is within the margin. Printed by OpenJDK 21 on [[1], [2, 2]]:
  // getPointIndexAt(1, 0, 5) throws 'Index 1 out of bounds for length 1', getPointIndexAt(100, 0, 0) is -1; on [[]]:
  // getPointIndexAt(1, 0, 5) throws 'Index 0 out of bounds for length 0'
  const line = new Polyline(pageArray(page, [[1], [2, 2]]));
  assert.throws(() => line.getPointIndexAt(1, 0, 5), shortRow(1, 1));
  assert.equal(line.getPointIndexAt(100, 0, 0), -1);
  assert.throws(() => new Polyline(pageArray(page, [[]])).getPointIndexAt(1, 0, 5), shortRow(0, 0));
});

test('The path of a Polyline reads its short points as Java does, throwing ArrayIndexOutOfBoundsException (defect 76)', () => {
  // PL:698-731, through getLength, containsPoint and intersectsRectangle. Printed by OpenJDK 21: straight [[1], [2, 2]] and
  // [[0, 0], [1]]: 'Index 1 out of bounds for length 1' (all three methods), [[0, 0], []]: 'Index 0 out of bounds for length 0';
  // curved, open: [[0, 0], [5, 5], [1]] (the previous point of the first curve) and [[0, 0], [1], [5, 5]] (the next point):
  // 'Index 1 ...length 1', [[], [1, 1], [5, 5]]: 'Index 0 ...length 0'; curved, closed: [[0, 0], [5, 5], [9, 0], [3]] (the point after
  // next) and [[3]]: 'Index 1 ...length 1'
  const line = (pointArray, joinStyle, closedPath) => new Polyline(pageArray(page, pointArray), 1, CapStyle.BUTT, joinStyle,
    DashStyle.SOLID, ArrowStyle.NONE, ArrowStyle.NONE, closedPath, 0);
  assert.throws(() => line([[1], [2, 2]], JoinStyle.MITER, false).getLength(), shortRow(1, 1));
  assert.throws(() => line([[0, 0], [1]], JoinStyle.MITER, false).getLength(), shortRow(1, 1));
  assert.throws(() => line([[0, 0], []], JoinStyle.MITER, false).getLength(), shortRow(0, 0));
  assert.throws(() => line([[0, 0], [1]], JoinStyle.MITER, false).containsPoint(0, 0, 1), shortRow(1, 1));
  assert.throws(() => line([[0, 0], [1]], JoinStyle.MITER, false).intersectsRectangle(0, 0, 1, 1), shortRow(1, 1));
  assert.throws(() => line([[0, 0], [5, 5], [1]], JoinStyle.CURVED, false).getLength(), shortRow(1, 1));
  assert.throws(() => line([[0, 0], [1], [5, 5]], JoinStyle.CURVED, false).getLength(), shortRow(1, 1));
  assert.throws(() => line([[], [1, 1], [5, 5]], JoinStyle.CURVED, false).getLength(), shortRow(0, 0));
  assert.throws(() => line([[0, 0], [5, 5], [9, 0], [3]], JoinStyle.CURVED, true).getLength(), shortRow(1, 1));
  assert.throws(() => line([[3]], JoinStyle.CURVED, true).getLength(), shortRow(1, 1));
  assert.throws(() => line([[0, 0], [1], [5, 5]], JoinStyle.CURVED, false).containsPoint(0, 0, 1), shortRow(1, 1));
});

test('Polyline.move moves a short point as Java does, throwing ArrayIndexOutOfBoundsException before any change (defect 77)', () => {
  // PL:748-753 adds to points[i][0] then [1] of a copy, before updatePoints. Printed by OpenJDK 21: [[1], [2, 2]].move(1, 1) throws
  // 'Index 1 out of bounds for length 1', [[2, 2], []].move(1, 1) 'Index 0 out of bounds for length 0'; the points unchanged, no event
  const line = new Polyline(pageArray(page, [[1], [2, 2]]));
  const heard = events(line);
  assert.throws(() => line.move(1, 1), shortRow(1, 1));
  assert.deepEqual(plain(line.getPoints()), [[1], [2, 2]]);
  const emptied = new Polyline(pageArray(page, [[2, 2], []]));
  emptied.addPropertyChangeListener(() => heard.push('emptied'));
  assert.throws(() => emptied.move(1, 1), shortRow(0, 0));
  assert.deepEqual(plain(emptied.getPoints()), [[2, 2], []]);
  assert.deepEqual(heard, []);
});

test('Polyline.setDashPattern(null) and getDashPattern() without a dash style throw Java\'s NullPointerException messages', () => {
  // PL:426-428 and PL:403-404; printed by OpenJDK 21 (with the parameter names of a -g build): 'Cannot invoke "[F.clone()" because
  // "dashPattern" is null' and 'Cannot invoke "com.eteks.sweethome3d.model.Polyline$DashStyle.getDashPattern()" because
  // "this.dashStyle" is null'
  const customized = new Polyline(points());
  customized.setDashPattern(pageArray(page, [5, 5]));
  assert.throws(() => customized.setDashPattern(null),
    (e) => e instanceof TypeErrorOfPage && e.message === 'Cannot invoke "[F.clone()" because "dashPattern" is null');
  const styleless = new Polyline(points(), 1, CapStyle.BUTT, JoinStyle.MITER, null, ArrowStyle.NONE, ArrowStyle.NONE, false, 0);
  assert.throws(() => styleless.getDashPattern(), (e) => e instanceof TypeErrorOfPage
    && e.message === 'Cannot invoke "com.eteks.sweethome3d.model.Polyline$DashStyle.getDashPattern()" because "this.dashStyle" is null');
});

test('Polyline.setPoints(null) throws a NullPointerException and changes nothing (PL:225-240)', () => {
  // Arrays.deepEquals(points, null) is false, then deepCopy(null) reads its length; printed by OpenJDK 21: NullPointerException
  // 'Cannot read the array length because "points" is null', the points unchanged, no event. The parameter is typed non-null, so the
  // runtime's TypeError stands for it (docs/TESTING.md, "Java exceptions in the core"); its message is the runtime's
  const line = new Polyline(points());
  const heard = events(line);
  assert.throws(() => line.setPoints(null), TypeErrorOfPage);
  assert.deepEqual(plain(line.getPoints()), POINTS);
  assert.deepEqual(heard, []);
});

test('Polyline looks around a point within the margin square Java computes in floats (defect 101)', () => {
  // Polyline.java:664-666 and :687-693: shape.intersects(x - margin, y - margin, 2 * margin, 2 * margin) with float arguments (the corner
  // and the side of the square are float operations, as Wall.java:1157-1163, defect 97). Printed by OpenJDK 21: the polyline
  // {{0,-5},{100,-5},{100,50}}, 1 thick (its stroke's edge at -5.5), does not contain (52, -10.847468f) with a margin of 5.3474693f (the
  // float square stops short of the edge)
  const line = new Polyline(vm.runInContext('[[0, -5], [100, -5], [100, 50]]', page));
  assert.equal(line.containsPoint(52, Math.fround(-10.847468), Math.fround(5.3474693)), false);
});

/** A polyline of the float points <code>coordinates</code>. */
function floatPolyline(coordinates) {
  return new Polyline(pageArray(page, coordinates.map((point) => point.map(Math.fround))));
}

test('Polyline.getLength reads the flattened points as floats and sums them in a float, as Java (defect 138)', () => {
  // PL:626-647: each point read with currentSegment(float[]), and length += Point2D.distance(...) on a float length (a float sum).
  // Printed by OpenJDK 21: the zigzag of 5000 points (0 or 1.3f, i * 0.01f) is 6498.49 long (the double sum is 6498.892...: each float sum
  // rounds the same way)
  const zigzag = [];
  for (let i = 0; i < 5000; i++) {
    zigzag.push([i % 2 === 0 ? 0 : 1.3, Math.fround(i * Math.fround(0.01))]);
  }
  assert.equal(floatPolyline(zigzag).getLength(), Math.fround(6498.49));
});

test('Polyline computes the control points of its curves in floats, as Java (defect 139)', () => {
  // PL:698-731: the vectors nextPoint - previousPoint and point - nextNextPoint, their quotients by 3.625f and the control points are
  // float operations. Printed by OpenJDK 21: the curved polyline [[-1e38f, 0], [0, 1e37f], [3e38f, 0]] is NaN long (-1e38f - 3e38f is
  // -Infinity in floats, and so is a control point)
  const curved = floatPolyline([[-1e38, 0], [0, 1e37], [3e38, 0]]);
  curved.setJoinStyle(JoinStyle.CURVED);
  assert.ok(Number.isNaN(curved.getLength()));
});

test('Polyline.getPointIndexAt subtracts in floats, as Java (defect 140)', () => {
  // PL:673-680: Math.abs(x - points[i][0]) <= margin, float differences. Printed by OpenJDK 21: the polyline [[25.79854, 15.851497],
  // [-0.69792145, 21.213947], [28.401527, 19.61113]] finds its point 1 at (-2.300339f, 21.213951f) with a margin of 1.6024175f
  // (x - points[1][0] is the float -1.6024175)
  const polyline = floatPolyline([[25.79854, 15.851497], [-0.69792145, 21.213947], [28.401527, 19.61113]]);
  assert.equal(polyline.getPointIndexAt(Math.fround(-2.300339), Math.fround(21.213951), Math.fround(1.6024175)), 1);
});

test('Polyline.intersectsRectangle tests the rectangle Java stores in floats (defect 213)', () => {
  // PL:654-658: new Rectangle2D.Float(x0, y0, 0, 0) then add(x1, y1), which stores (float) of the corner, the width and the height.
  // Printed by OpenJDK 21: Rectangle2D.Float(-1000, 2, 0, 0).add(1.0E-5f, 3) stores the width (float)(1.0E-5 + 1000) = 1000.0, so its
  // right side is at 0.0, left of the polyline from (5.000005f, 0) to (5.000005f, 10), 10 thick, whose left side is near 5.0E-6; the
  // corner 1.0E-4f gives the width 1000.0001 and a right side past it
  const polyline = floatPolyline([[5.000005, 0], [5.000005, 10]]);
  polyline.setThickness(10);
  assert.deepEqual([polyline.intersectsRectangle(-1000, 2, Math.fround(1.0E-5), 3),
    polyline.intersectsRectangle(-1000, 2, Math.fround(1.0E-4), 3)], [false, true]);
});

test('Polyline.getGroundElevation adds the level\'s elevation in floats, as Java does (defect 219)', () => {
  // PL:543-550: elevation + this.level.getElevation(), a float sum (an overflow, as defect 166 of HomePieceOfFurniture). Printed by
  // OpenJDK 21: a polyline visible in 3D, 3.0E38 above a level at 3.0E38, has a ground elevation of Infinity
  const polyline = floatPolyline([[0, 0], [1, 1]]);
  polyline.setVisibleIn3D(true);
  polyline.setElevation(Math.fround(3.0E38));
  polyline.setLevel(new Level('l', Math.fround(3.0E38), 12, 250));
  assert.equal(polyline.getGroundElevation(), Infinity);
});

test('Polyline.move stores the float sums Java\'s += stores (PL:746-755, defect 279)', () => {
  // PL:750-751: points [i][0] += dx; points [i][1] += dy, float sums. Printed by OpenJDK 21: new Polyline({{0.1f, 0.2f}, {1.3f, 2.7f}})
  // moved by (0.2f, 0.7f) holds [[0.3, 0.9], [1.5, 3.4]] (the double sums: 0.30000000447034836, ...)
  const f = Math.fround;
  const line = new Polyline(pageArray(page, [[f(0.1), f(0.2)], [f(1.3), f(2.7)]]));
  line.move(f(0.2), f(0.7));
  assert.deepEqual(plain(line.getPoints()), [[f(0.3), f(0.9)], [f(1.5), f(3.4)]]);
});

test('the float parameters of the constructors, the setters, the points, the dash pattern and move take the float of a double (Polyline.java:95-150, defect 328)', () => {
  // Polyline.java:95-148 float [][] points, thickness and dashOffset of the constructors (deepCopy, :138), :225 setPoints (float [][]),
  // :245 :253 addPoint, :274 setPoint (float x, y), :321 setThickness, :416 setDashPattern (float []), :453 setDashOffset,
  // :565 setElevation, :746 move(float, float). 94.4 as a float is 94.4000015258789 (OpenJDK 21)
  const f = Math.fround;
  assert.equal(f(94.4), 94.4000015258789);
  const D = [94.4, 0.3, 1 / 3, 1e-7];
  const R = D.map(f);
  const doubles = () => pageArray(page, [[D[0], D[1]], [D[2], D[3]]]);
  const floats = [[R[0], R[1]], [R[2], R[3]]];
  const lines = [new Polyline(doubles()), new Polyline('a', doubles()),
    new Polyline(doubles(), 94.4, null, null, null, null, null, false, 0),
    new Polyline(doubles(), 94.4, null, null, null, 1 / 3, null, null, false, 0),
    new Polyline('b', doubles(), 94.4, null, null, null, 1 / 3, null, null, false, 0)];
  for (const line of lines) {
    assert.deepEqual(plain(line.getPoints()), floats);
  }
  assert.deepEqual(lines.slice(2).map((line) => line.getThickness()), [R[0], R[0], R[0]]);
  assert.deepEqual(lines.slice(3).map((line) => line.getDashOffset()), [R[2], R[2]]);

  const line = new Polyline(pageArray(page, [[0, 0], [1, 1]]));
  const heard = events(line);
  const given = [];
  line.addPropertyChangeListener((event) => given.push(event.getNewValue()));
  line.setPoints(doubles());
  assert.deepEqual(plain(line.getPoints()), floats);
  assert.deepEqual(plain(given[0]), floats); // Java's argument held the floats
  let count = heard.length;
  line.setPoints(doubles()); // the same floats: Arrays.deepEquals, no change
  line.setPoints(pageArray(page, floats.map((point) => [...point])));
  assert.equal(heard.length, count);
  const exact = pageArray(page, [[f(0.7), f(0.9)], [f(2.5), f(4)]]);
  line.setPoints(exact);
  assert.equal(given[1], exact); // already floats: Java sends the caller's own array

  line.addPoint(D[0], D[1]);
  line.addPoint(D[2], D[3], 0);
  assert.deepEqual([plain(line.getPoints())[0], plain(line.getPoints())[3]], [[R[2], R[3]], [R[0], R[1]]]);
  line.setPoint(D[1], D[2], 1);
  assert.deepEqual(plain(line.getPoints())[1], [R[1], R[2]]);
  count = heard.length;
  line.setPoint(D[1], D[2], 1);
  line.setPoint(R[1], R[2], 1);
  assert.equal(heard.length, count);

  const moved = new Polyline(pageArray(page, [[f(0.1), f(0.2)], [f(1.3), f(2.7)]]));
  moved.move(0.2, 0.7);
  assert.deepEqual(plain(moved.getPoints()),
    [[f(f(0.1) + f(0.2)), f(f(0.2) + f(0.7))], [f(f(1.3) + f(0.2)), f(f(2.7) + f(0.7))]]);
  const still = events(moved);
  moved.move(1e-50, 1e-50); // dx and dy are 0 as floats (Polyline.java:747)
  assert.deepEqual(still, []);

  const numbers = new Polyline(points());
  const fired = events(numbers);
  numbers.setVisibleIn3D(true);
  fired.length = 0;
  for (const [setter, getter, value, name] of [['setThickness', 'getThickness', 94.4, 'THICKNESS'],
    ['setDashOffset', 'getDashOffset', 0.3, 'DASH_OFFSET'], ['setElevation', 'getElevation', 1 / 3, 'ELEVATION']]) {
    fired.length = 0;
    numbers[setter](value);
    assert.equal(numbers[getter](), f(value), setter);
    assert.deepEqual(fired.map((event) => event[0]), [name], setter);
    numbers[setter](value);
    numbers[setter](f(value));
    assert.equal(fired.length, 1, setter);
  }

  // setDashPattern: the pattern held holds the floats; given a double that rounds to the float held, nothing changes
  const dashed = new Polyline(points());
  const dashHeard = events(dashed);
  const dashGiven = [];
  dashed.addPropertyChangeListener((event) => dashGiven.push([event.getPropertyName(), event.getNewValue()]));
  dashed.setDashPattern(pageArray(page, [D[0], D[1]]));
  assert.deepEqual(plain(dashed.getDashPattern()), [R[0], R[1]]);
  assert.deepEqual(plain(dashGiven[0][1]), [R[0], R[1]]);
  count = dashHeard.length;
  dashed.setDashPattern(pageArray(page, [D[0], D[1]]));
  dashed.setDashPattern(pageArray(page, [R[0], R[1]]));
  assert.equal(dashHeard.length, count);
  const exactPattern = pageArray(page, [f(2.5), f(4)]);
  dashed.setDashPattern(exactPattern);
  assert.equal(dashGiven.find((entry) => entry[0] === 'DASH_PATTERN' && entry[1] === exactPattern)[1], exactPattern);
});

test('move takes the float of dx and dy before it adds: a double that is not a float moves as its float (Polyline.java:746, defect 328)', () => {
  // Polyline.java:746: float dx, dy added to float coordinates. Double-rounding witness: x = 1 + 2^-23, dx = 2^-24 - 2^-50, whose float is
  // 2^-24: Java's float sum x + 2^-24 is a tie that rounds to even, 1.000000238418579; the double sum x + dx rounds to 1.0000001192092896
  const x = 1 + 2 ** -23;
  const d = 2 ** -24 - 2 ** -50;
  assert.equal(Math.fround(x + Math.fround(d)), 1.000000238418579);
  assert.equal(Math.fround(x + d), 1.0000001192092896);
  const line = new Polyline(pageArray(page, [[x, x], [x, x]]));
  line.move(d, 0);
  assert.deepEqual(plain(line.getPoints()), [[1.000000238418579, x], [1.000000238418579, x]]);
  line.move(0, d);
  assert.deepEqual(plain(line.getPoints()), [[1.000000238418579, 1.000000238418579], [1.000000238418579, 1.000000238418579]]);
});

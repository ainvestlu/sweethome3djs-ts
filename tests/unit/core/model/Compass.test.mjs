// Unit tests of the core's Compass (sh3djs/src/core/model/Compass.ts): its constructors and default point, the setters and their
// events, the time zone, the points, the hit tests on its disc, move and clone.
// Expected values: Compass.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/Compass.java`), cited CO:<line>,
// and its superclass HomeObject.java at bb90e71, cited HO:<line>. The values marked "printed by OpenJDK 21" were checked by running
// Compass.java and HomeObject.java of bb90e71 (Ruling L). Java computes the corner points in floats where the JS edition computes in
// doubles: they are compared within 1E-5 of the Java value, relatively (ruling P3-C; closeTo below). Since defects 114 and 115 (plan 4)
// the corner and the points are floats too; before the switch geom.js's rectangle iterator added the side to the corner in doubles, where Java's adds
// floats, which the 1E-5 covers. Since defect 172 (plan 4, Task 5's fix round) the points are Java's to the bit, and the 1E-5 is kept.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, plain } from '../../support/core.mjs';
import { testInZones } from '../../support/process-zone.mjs';

const page = loadCore();
const { Compass, IllegalArgumentException } = page;

// Greenwich (CO:673-674, key "Etc/GMT"): CO:1024 maps "UTC", the default zone's ID under TZ=UTC, straight to it
// (timeZoneGeographicPoints.put("UTC", greenwich)); the "Etc/GMT" fallback of CO:1066-1069 is not reached. CO:1070-1071: latitude and
// longitude = (float)Math.toRadians(degrees)
const GREENWICH_LATITUDE = 51.466667 * Math.PI / 180;

test('Compass(float, float, float) is visible, in the default time zone, at the geographic point of that zone', () => {
  // CO:71-73: this(createId("compass"), x, y, diameter); CO:82-90
  const compass = new Compass(100, 200, 50);
  assert.equal(compass.getX(), 100); // CO:95
  assert.equal(compass.getY(), 200); // CO:115
  assert.equal(compass.getDiameter(), 50); // CO:135
  assert.equal(compass.isVisible(), true); // CO:87
  assert.equal(compass.getNorthDirection(), 0); // CO:173, never set
  assert.equal(compass.getTimeZone(), 'UTC'); // CO:88 TimeZone.getDefault(), CO:234 getID(); TZ=UTC
  assert.ok(Math.abs(compass.getLatitude() - GREENWICH_LATITUDE) < 1e-6); // CO:1070
  assert.equal(compass.getLongitude(), 0); // CO:1071 of Greenwich's 0f
  assert.match(compass.getId(), /^compass-/);
});

test('Compass(String, float, float, float) keeps the id', () => {
  // CO:82-90
  const compass = new Compass('c-1', 100, 200, 50);
  assert.equal(compass.getId(), 'c-1');
  assert.equal(compass.getX(), 100);
  assert.equal(compass.getY(), 200);
  assert.equal(compass.getDiameter(), 50);
  assert.equal(compass.isVisible(), true);
  assert.equal(compass.getTimeZone(), 'UTC');
});

test('Compass.GeographicPoint(float, float) keeps the latitude then the longitude in degrees', () => {
  // CO:1081-1084 stores latitudeInDegrees then longitudeInDegrees, two floats (CO:1078-1079, defect 559: 30.05 is a double that is not a
  // float); getters CO:1086, 1090
  const point = new Compass.GeographicPoint(30.05, 31.25);
  assert.equal(point.getLatitudeInDegrees(), Math.fround(30.05));
  assert.equal(point.getLongitudeInDegrees(), 31.25);
});

/** The events a listener added to <code>compass</code> hears, as [name, old value, new value]. */
function events(compass) {
  const heard = [];
  compass.addPropertyChangeListener((event) => heard.push([event.getPropertyName(), event.getOldValue(), event.getNewValue()]));
  return heard;
}

/** Asserts <code>actual</code> is within 1E-5 of the Java float <code>expected</code>, relatively (P3-C). */
function closeTo(actual, expected, message) {
  assert.ok(Math.abs(actual - expected) <= 1E-5 * Math.abs(expected), `${message}: ${actual} is not ${expected}`);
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

testInZones('Compass(float, float, float) takes the time zone UTC and Greenwich, whatever the browser\'s zone (U-2)', page, () => {
  // CO:88 TimeZone.getDefault() is the machine's zone in Java; the JS edition's default is "UTC" whatever the browser's zone
  // (docs/REFACTOR.md, U-2), so CO:1065 finds Greenwich (CO:1024 put("UTC", greenwich))
  for (const compass of [new Compass(0, 0, 10), new Compass('c-zone', 0, 0, 10)]) {
    assert.equal(compass.getTimeZone(), 'UTC');
    assert.ok(Math.abs(compass.getLatitude() - GREENWICH_LATITUDE) < 1e-6);
    assert.equal(compass.getLongitude(), 0);
  }
});

test('Compass setters store the value and tell the listeners once; an equal value changes nothing', () => {
  // CO:103-110, 123-130, 143-150, 181-188, 201-208, 221-228: if (value != this.value) { ...; firePropertyChange(name, old, value) };
  // printed by OpenJDK 21
  const compass = new Compass('c-set', 100, 200, 50);
  const heard = events(compass);
  compass.setX(10);
  compass.setX(10);
  compass.setY(20);
  compass.setY(20);
  compass.setDiameter(40);
  compass.setDiameter(40);
  compass.setNorthDirection(1.5);
  compass.setNorthDirection(1.5);
  compass.setLatitude(0.7);
  compass.setLatitude(0.7);
  compass.setLongitude(-0.06);
  compass.setLongitude(-0.06);
  assert.deepEqual([compass.getX(), compass.getY(), compass.getDiameter(), compass.getNorthDirection()], [10, 20, 40, 1.5]);
  // the float parameters of CO:201 and CO:221 hold the floats of 0.7 and -0.06 (defect 330)
  assert.deepEqual([compass.getLatitude(), compass.getLongitude()], [Math.fround(0.7), Math.fround(-0.06)]);
  assert.equal(heard.length, 6);
  assert.deepEqual(heard.slice(0, 4), [['X', 100, 10], ['Y', 200, 20], ['DIAMETER', 50, 40], ['NORTH_DIRECTION', 0, 1.5]]);
  assert.equal(heard[4][0], 'LATITUDE');
  closeTo(heard[4][1], 0.8982628, 'old latitude'); // Greenwich, a Java float
  assert.equal(heard[4][2], Math.fround(0.7));
  assert.deepEqual(heard[5], ['LONGITUDE', 0, Math.fround(-0.06)]);
});

test('Compass.setVisible stores the flag and tells the listeners the opposite as old value', () => {
  // CO:163-168: firePropertyChange(VISIBLE, !visible, visible) when it changes; printed by OpenJDK 21
  const compass = new Compass('c-visible', 0, 0, 10);
  const heard = events(compass);
  compass.setVisible(false);
  compass.setVisible(false);
  assert.equal(compass.isVisible(), false);
  compass.setVisible(true);
  assert.equal(compass.isVisible(), true);
  assert.deepEqual(heard, [['VISIBLE', true, false], ['VISIBLE', false, true]]);
});

test('Compass.setTimeZone stores a known zone and tells the listeners; the same id changes nothing', () => {
  // CO:244-253, CO:234 getID(); printed by OpenJDK 21
  const compass = new Compass('c-tz', 0, 0, 10);
  const heard = events(compass);
  compass.setTimeZone('Europe/Madrid');
  compass.setTimeZone('Europe/Madrid');
  assert.equal(compass.getTimeZone(), 'Europe/Madrid');
  assert.deepEqual(heard, [['TIME_ZONE', 'UTC', 'Europe/Madrid']]);
});

test('Compass.setTimeZone(null) throws IllegalArgumentException and keeps the zone', () => {
  // CO:245-248: "UTC".equals(null) is false, then throw new IllegalArgumentException("Time zone ID can't be null"); printed by
  // OpenJDK 21
  const compass = new Compass('c-null', 0, 0, 10);
  const heard = events(compass);
  assert.throws(() => compass.setTimeZone(null),
    (e) => e instanceof IllegalArgumentException && e.message === 'Time zone ID can\'t be null');
  compass.setTimeZone('Europe/Madrid');
  assert.throws(() => compass.setTimeZone(null),
    (e) => e instanceof IllegalArgumentException && e.message === 'Time zone ID can\'t be null');
  assert.equal(compass.getTimeZone(), 'Europe/Madrid');
  assert.equal(heard.length, 1);
});

test('Compass.getPoints gives the corners of the square around the disc, turned by the North direction', () => {
  // CO:259-276: Rectangle2D.Float(x - d/2, y - d/2, d, d) through getRotateInstance(northDirection, x, y), corners in path order;
  // printed by OpenJDK 21
  const compass = new Compass('c-points', 100, 200, 50);
  assert.deepEqual(plain(compass.getPoints()), [[75, 175], [125, 175], [125, 225], [75, 225]]);
  compass.setNorthDirection(Math.PI / 6);
  pointsCloseTo(compass.getPoints(),
    [[90.849365, 165.84937], [134.15063, 190.84937], [109.150635, 234.15063], [65.849365, 209.15063]], 'North at PI/6');
});

test('Compass.getPoints follows setX, setY, setDiameter, and not the latitude', () => {
  // CO:107, 127, 147, 185 pointsCache = null; CO:205 setLatitude clears only the date cache; printed by OpenJDK 21
  const compass = new Compass('c-cache', 100, 200, 50);
  compass.setNorthDirection(Math.PI / 6);
  compass.getPoints();
  compass.setX(-30);
  pointsCloseTo(compass.getPoints(),
    [[-39.150635, 165.84937], [4.1506352, 190.84937], [-20.849365, 234.15063], [-64.150635, 209.15063]], 'x -30');
  compass.setY(12.5);
  pointsCloseTo(compass.getPoints(),
    [[-39.150635, -21.650635], [4.1506352, 3.3493655], [-20.849365, 46.650635], [-64.150635, 21.650635]], 'y 12.5');
  compass.setDiameter(10);
  const afterDiameter = [[-31.830128, 5.6698728], [-23.169872, 10.669873], [-28.169872, 19.330128], [-36.830128, 14.330127]];
  pointsCloseTo(compass.getPoints(), afterDiameter, 'diameter 10');
  compass.setLatitude(0.5);
  compass.setLongitude(0.5);
  pointsCloseTo(compass.getPoints(), afterDiameter, 'latitude and longitude');
});

test('Compass.getPoints returns new arrays: changing them leaves the compass as it was', () => {
  // CO:274-275 returns a new float[4][] of clones of the cached points; printed by OpenJDK 21 (distinct arrays, points unchanged)
  const compass = new Compass('c-copy', 0, 0, 10);
  const points = compass.getPoints();
  const again = compass.getPoints();
  assert.notEqual(points, again);
  assert.notEqual(points[0], again[0]);
  points[0][0] = 999;
  points[1] = [1, 2];
  points[2].length = 0;
  points.length = 1;
  assert.deepEqual(plain(compass.getPoints()), [[-5, -5], [5, -5], [5, 5], [-5, 5]]);
  assert.equal(compass.containsPoint(0, 0, 0), true);
});

test('Compass.intersectsRectangle tests the disc against the rectangle of the two corners, given in any order', () => {
  // CO:284-289: Rectangle2D.Float(x0, y0, 0, 0).add(x1, y1); Ellipse2D.Float(...).intersects(rectangle); printed by OpenJDK 21
  const compass = new Compass('c-hit', 0, 0, 100);
  const cases = [[[40, 40, 60, 60], false], [[30, 30, 60, 60], true], [[60, 60, 30, 30], true], [[-10, -200, 10, 200], true],
    [[49, 0, 60, 1], true], [[36, 36, 40, 40], false], [[-60, -60, 60, 60], true], [[51, 51, 52, 52], false]];
  for (const [rectangle, expected] of cases) {
    assert.equal(compass.intersectsRectangle(...rectangle), expected, String(rectangle));
  }
});

test('Compass.containsPoint tests the point with no margin, or a square of twice the margin around it', () => {
  // CO:296-303: margin == 0 ? shape.contains(x, y) : shape.intersects(x - margin, y - margin, 2 * margin, 2 * margin); printed by
  // OpenJDK 21
  const compass = new Compass('c-contains', 0, 0, 100);
  const cases = [[[0, 0, 0], true], [[49, 0, 0], true], [[50, 0, 0], false], [[51, 0, 0], false], [[36, 36, 0], false],
    [[35, 35, 0], true], [[51, 0, 2], true], [[53, 0, 2], false], [[37, 37, 1], false], [[40, 40, 5], true], [[40, 40, 1], false]];
  for (const [point, expected] of cases) {
    assert.equal(compass.containsPoint(...point), expected, String(point));
  }
});

test('Compass.move adds to x then y, through the setters', () => {
  // CO:308-311; printed by OpenJDK 21
  const compass = new Compass('c-move', 10, 20, 50);
  const heard = events(compass);
  compass.move(5, -7);
  compass.move(0, 0);
  assert.deepEqual([compass.getX(), compass.getY()], [15, 13]);
  assert.deepEqual(heard, [['X', 10, 15], ['Y', 20, 13]]);
});

test('Compass.clone copies every value and the properties, and keeps none of the listeners', () => {
  // CO:317-319 super.clone(); HO:313-326 copies the properties and drops the listeners; printed by OpenJDK 21
  const original = new Compass('c-original', 100, 200, 50);
  original.setTimeZone('Asia/Tokyo');
  original.setVisible(false);
  original.setNorthDirection(0.25);
  original.setProperty('k', 'v');
  const heard = events(original);
  const clone = original.clone();
  assert.ok(clone instanceof Compass);
  assert.equal(clone.getId(), 'c-original');
  assert.deepEqual([clone.getX(), clone.getY(), clone.getDiameter(), clone.isVisible(), clone.getNorthDirection()],
    [100, 200, 50, false, 0.25]);
  assert.deepEqual([clone.getLatitude(), clone.getLongitude()], [original.getLatitude(), 0]);
  assert.equal(clone.getTimeZone(), 'Asia/Tokyo');
  assert.equal(clone.getProperty('k'), 'v');
  clone.setX(1);
  clone.setTimeZone('UTC');
  assert.deepEqual([original.getX(), original.getTimeZone()], [100, 'Asia/Tokyo']);
  assert.deepEqual(heard, []);
  pointsCloseTo(clone.getPoints(),
    [[-17.037712, 169.59209], [31.40791, 181.9623], [19.037712, 230.40791], [-29.40791, 218.0377]], 'clone moved');
});

test('Compass.setTimeZone keeps the zone Java resolves: an unknown id is GMT, a custom id is normalised (defect 58)', () => {
  // CO:250 this.timeZone = TimeZone.getTimeZone(timeZone): an id Java does not know (or in another case) gives GMT, "GMT+2" the
  // fixed zone "GMT+02:00"; CO:234 and CO:245 read getID() of that zone, while the event carries the id given (CO:252); printed by
  // OpenJDK 21
  const compass = new Compass('c-resolved', 0, 0, 10);
  const heard = events(compass);
  const zones = [];
  for (const id of ['Nowhere', 'Nowhere', 'GMT', 'GMT+2', 'GMT+02:00', 'Europe/Madrid', 'europe/madrid', '', 'GMT-5:30', 'UTC']) {
    compass.setTimeZone(id);
    zones.push(compass.getTimeZone());
  }
  assert.deepEqual(zones, ['GMT', 'GMT', 'GMT', 'GMT+02:00', 'GMT+02:00', 'Europe/Madrid', 'GMT', 'GMT', 'GMT-05:30', 'UTC']);
  assert.deepEqual(heard, [['TIME_ZONE', 'UTC', 'Nowhere'], ['TIME_ZONE', 'GMT', 'Nowhere'], ['TIME_ZONE', 'GMT', 'GMT+2'],
    ['TIME_ZONE', 'GMT+02:00', 'Europe/Madrid'], ['TIME_ZONE', 'Europe/Madrid', 'europe/madrid'], ['TIME_ZONE', 'GMT', ''],
    ['TIME_ZONE', 'GMT', 'GMT-5:30'], ['TIME_ZONE', 'GMT-05:30', 'UTC']]);
});

test('Compass(String, float, float, float) refuses a null id', () => {
  // CO:83 super(id); HO:70-72 throws IllegalArgumentException("ID must exist"); printed by OpenJDK 21
  assert.throws(() => new Compass(null, 0, 0, 10), (e) => e instanceof IllegalArgumentException && e.message === 'ID must exist');
});

test('Compass looks around a point within the margin square Java computes in floats (defect 102)', () => {
  // CO:296-303: shape.intersects(x - margin, y - margin, 2 * margin, 2 * margin) with float arguments (the corner and the side of the
  // square are float operations, as Wall.java:1157-1163, defect 97). Printed by OpenJDK 21: the compass at (0,0), 10 wide (its disc's
  // top at -5), does not contain (0, -7.2227254f) with a margin of 2.2227259f (the float square stops short of the disc)
  assert.equal(new Compass(0, 0, 10).containsPoint(0, Math.fround(-7.2227254), Math.fround(2.2227259)), false);
});

test('Compass\'s disc starts at the float corner Java computes (defect 114)', () => {
  // CO:288 and CO:297: Ellipse2D.Float(getX() - getDiameter() / 2, getY() - getDiameter() / 2, ...), float differences. Printed by
  // OpenJDK 21: the compass at (479.98434f, -129.70135f), 262.53812f wide (its disc's top at -260.9704), contains (479.98434f, 10.282029f)
  // with a margin of 8.714312f
  const compass = new Compass(Math.fround(479.98434), Math.fround(-129.70135), Math.fround(262.53812));
  assert.equal(compass.containsPoint(Math.fround(479.98434), Math.fround(10.282029), Math.fround(8.714312)), true);
});

test('Compass.getPoints starts at the float corner Java computes and rounds each point to a float (defect 115)', () => {
  // CO:259-277: Rectangle2D.Float(getX() - getDiameter() / 2, getY() - getDiameter() / 2, ...), float differences, and each point
  // read with currentSegment(float[]), a float. Printed by OpenJDK 21 (the 1E-5 of closeTo covers java.awt.geom.RectIterator's float
  // sums x + w and y + h, which geom.js computed in doubles before the switch): the compass at (-310.21677f, 99.42419f), 147.54494f wide, north 4.240327f:
  // [[-342.37482, 198.67444], [-409.46704, 67.26612], [-278.05872, 0.17392308], [-210.9665, 131.58224]]; the compass at
  // (-408.98062f, -55.12949f), 133.33665f wide, north 1.429755f: [[-352.34613, -130.50766], [-333.60245, 1.5049604],
  // [-465.61508, 20.248655], [-484.3588, -111.76397]]
  const F = Math.fround;
  const first = new Compass(F(-310.21677), F(99.42419), F(147.54494));
  first.setNorthDirection(F(4.240327));
  pointsCloseTo(first.getPoints(), [[-342.37482, 198.67444], [-409.46704, 67.26612], [-278.05872, 0.17392308], [-210.9665, 131.58224]],
    'first');
  const second = new Compass(F(-408.98062), F(-55.12949), F(133.33665));
  second.setNorthDirection(F(1.429755));
  pointsCloseTo(second.getPoints(), [[-352.34613, -130.50766], [-333.60245, 1.5049604], [-465.61508, 20.248655], [-484.3588, -111.76397]],
    'second');
});

test('Compass.getPoints adds the side to the corner in floats and rounds each rotated point, as Java\'s RectIterator (defect 172)', () => {
  // CO:259-277: the points of Rectangle2D.Float(...).getPathIterator(rotation), read with currentSegment(float[]): RectIterator adds
  // the side to the float corner in floats before the rotation (ruling PF4-6). Printed by OpenJDK 21: the compass at
  // (136.87184f, -26.260185f), 273.1792f wide, north 3.1449945f has its points at [[272.996, 110.79329], [-0.18160817, 109.863976],
  // [0.74770296, -163.31364], [273.9253, -162.38434]]: the second one's abscissa, a difference of large coordinates, is 8E-5 relatively
  // off with the side added in doubles
  const F = Math.fround;
  const compass = new Compass(F(136.87184), F(-26.260185), F(273.1792));
  compass.setNorthDirection(F(3.1449945));
  assert.deepEqual(plain(compass.getPoints()).map(plain), [[272.996, 110.79329], [-0.18160817, 109.863976], [0.74770296, -163.31364],
    [273.9253, -162.38434]].map((point) => point.map(F)));
});

test('Compass.getPoints of a negative diameter throws Java\'s NoSuchElementException (defect 174)', () => {
  // CO:259-277 read the RectIterator of Rectangle2D.Float(...) directly; for a negative size it is done at once, and its
  // currentSegment throws. Printed by OpenJDK 21: java.util.NoSuchElementException: rect iterator out of bounds
  assert.throws(() => new Compass(0, 0, -50).getPoints(),
    (error) => error instanceof page.NoSuchElementException && error.__classes[1] === 'java.util.NoSuchElementException'
      && error.message === 'rect iterator out of bounds');
});

test('Compass.intersectsRectangle tests the rectangle Java stores in floats (defect 216)', () => {
  // CO:284-289: new Rectangle2D.Float(x0, y0, 0, 0) then add(x1, y1), which stores (float) of the corner, the width and the height.
  // Printed by OpenJDK 21: Rectangle2D.Float(-1000, 2, 0, 0).add(1.0E-5f, 3) stores the width (float)(1.0E-5 + 1000) = 1000.0, so its
  // right side is at 0.0, left of the disc of the compass at (5.000005f, 2.5), 10 wide, whose left side is near 5.0E-6; the corner
  // 1.0E-4f gives the width 1000.0001 and a right side past it
  const compass = new Compass(Math.fround(5.000005), 2.5, 10);
  assert.deepEqual([compass.intersectsRectangle(-1000, 2, Math.fround(1.0E-5), 3),
    compass.intersectsRectangle(-1000, 2, Math.fround(1.0E-4), 3)], [false, true]);
});

test('Compass.move stores the float sums Java stores (CO:308-311, defect 285)', () => {
  // CO:309-310: setX(getX() + dx), setY(getY() + dy), float sums. Printed by OpenJDK 21: new Compass(0.1f, 0.7f, 100) moved by
  // (0.2f, 0.1f) is at (0.3, 0.8)
  const f = Math.fround;
  const compass = new Compass(f(0.1), f(0.7), 100);
  compass.move(f(0.2), f(0.1));
  assert.deepEqual([compass.getX(), compass.getY()], [f(0.3), f(0.8)]);
});

test('the float parameters of the constructors, the setters and move take the float of a double (Compass.java:71-88, defect 330)', () => {
  // Compass.java:71 :82 float x, y, diameter of the constructors, :103 :123 :143 :181 :201 :221 setX, setY, setDiameter, setNorthDirection,
  // setLatitude, setLongitude (float), :308 move(float, float). 94.4 as a float is 94.4000015258789 (OpenJDK 21)
  const f = Math.fround;
  assert.equal(f(94.4), 94.4000015258789);
  for (const compass of [new Compass(94.4, 0.3, 1 / 3), new Compass('c', 94.4, 0.3, 1 / 3)]) {
    assert.deepEqual([compass.getX(), compass.getY(), compass.getDiameter()], [f(94.4), f(0.3), f(1 / 3)]);
  }
  const compass = new Compass(1, 2, 3);
  const heard = [];
  compass.addPropertyChangeListener((event) => heard.push(event.getPropertyName()));
  for (const [setter, getter, value, name] of [['setX', 'getX', 94.4, 'X'], ['setY', 'getY', 0.3, 'Y'],
    ['setDiameter', 'getDiameter', 1 / 3, 'DIAMETER'], ['setNorthDirection', 'getNorthDirection', 0.9, 'NORTH_DIRECTION'],
    ['setLatitude', 'getLatitude', 0.3, 'LATITUDE'], ['setLongitude', 'getLongitude', 1e-7, 'LONGITUDE']]) {
    heard.length = 0;
    compass[setter](value);
    assert.equal(compass[getter](), f(value), setter);
    assert.deepEqual(heard, [name], setter);
    compass[setter](value); // the double rounds to the float held: no change
    compass[setter](f(value));
    assert.equal(heard.length, 1, setter);
  }
  const moved = new Compass(f(0.1), f(0.2), 3);
  moved.move(0.2, 0.7);
  assert.deepEqual([moved.getX(), moved.getY()], [f(f(0.1) + f(0.2)), f(f(0.2) + f(0.7))]);
});

test('the default latitude and longitude are the floats Java casts, so writing them back fires nothing (Compass.java:1070-1071, defect 337)', () => {
  // Compass.java:1070-1071: this.latitude = (float)Math.toRadians(point.getLatitudeInDegrees()), the longitude likewise. A default
  // (Greenwich: 51.466667 degrees north, 0.0 east) held as a double read back through setLatitude(getLatitude()) fired LATITUDE
  const f = Math.fround;
  const compass = new Compass(0, 0, 10);
  assert.equal(compass.getLatitude(), f(compass.getLatitude()));
  assert.equal(compass.getLongitude(), f(compass.getLongitude()));
  assert.equal(compass.getLatitude(), f((f(51.466667) * Math.PI) / 180));
  const heard = [];
  compass.addPropertyChangeListener((event) => heard.push(event.getPropertyName()));
  compass.setLatitude(compass.getLatitude());
  compass.setLongitude(compass.getLongitude());
  assert.deepEqual(heard, []);
});

test('move takes the float of dx and dy before it adds: a double that is not a float moves as its float (Compass.java:308, defect 330)', () => {
  // Compass.java:308: float dx, dy added to float coordinates. Double-rounding witness: x = 1 + 2^-23, dx = 2^-24 - 2^-50, whose float is
  // 2^-24: Java's float sum x + 2^-24 is a tie that rounds to even, 1.000000238418579; the double sum x + dx rounds to 1.0000001192092896
  const x = 1 + 2 ** -23;
  const d = 2 ** -24 - 2 ** -50;
  assert.equal(Math.fround(x + Math.fround(d)), 1.000000238418579);
  assert.equal(Math.fround(x + d), 1.0000001192092896);
  const compass = new Compass(x, x, 3);
  compass.move(d, 0);
  assert.deepEqual([compass.getX(), compass.getY()], [1.000000238418579, x]);
  compass.move(0, d);
  assert.equal(compass.getY(), 1.000000238418579);
});

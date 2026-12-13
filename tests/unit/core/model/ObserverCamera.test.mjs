// Unit tests of the core's ObserverCamera (sh3djs/src/core/model/ObserverCamera.ts): the fields its constructors leave, its size by
// elevation, scale and fixed size and the events of their changes, its points, shape tests, move and clone (its two constructors' values:
// Camera.test.mjs).
// Expected values: ObserverCamera.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/ObserverCamera.java`), cited
// OC:<line>, its superclass Camera.java, cited CA:<line>, and HomeObject.java, cited HO:<line>. The shapes are those of java.awt.geom
// (Ellipse2D.Float, Rectangle2D.Float, GeneralPath, AffineTransform.getRotateInstance). The values marked "printed by OpenJDK 21" were
// checked by running ObserverCamera.java, Camera.java and HomeObject.java of bb90e71 (Ruling L). The sizes and the points are Java
// floats: the JS edition computes in doubles, so the sizes are compared rounded to a float (Math.fround), and the points, which Java
// computes through float sums (OC:281-283) before the rotation, with a delta of 1E-5: Java's sums round each step to a float, so a
// point may land one float step away from the JS edition's (a step is 7.6e-6 from 64 to 128, 3.8e-6 from 32 to 64); the largest
// difference over the 112 coordinates below, against the printed decimals, is 8.0e-6 (measured 2026-11-25). 1E-5 accepts that one step
// and nothing wider. Since defects 110-113 (plan 4) the sizes and the corner of the shapes are Java's floats; the comparisons above
// are kept, and the points may still differ from Java's: java.awt.geom.RectIterator adds the width and the depth to the corner in
// floats before the rotation, where geom.js's iterator added in doubles before the switch (docs/FORK.md, "Findings left unfixed"; rounding each point to a
// float, Java's currentSegment(float[]), changes none of those differences). Since defects 170 and 171 (plan 4, Task 5's fix round) the
// outlines are built from Java's float values: the points are Java's to the bit, and the delta above is kept.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, plain } from '../../support/core.mjs';

const { ObserverCamera, IllegalArgumentException } = loadCore();

/** The events a listener added to <code>camera</code> hears, as [name, old value, new value], numbers rounded to a float. */
function events(camera) {
  const heard = [];
  const float = (value) => (typeof value === 'number' ? Math.fround(value) : value);
  camera.addPropertyChangeListener((event) => heard.push([event.getPropertyName(), float(event.getOldValue()),
    float(event.getNewValue())]));
  return heard;
}

/** The width, depth and height of <code>camera</code>, rounded to floats. */
function size(camera) {
  return [camera.getWidth(), camera.getDepth(), camera.getHeight()].map(Math.fround);
}

/** Checks that the points of <code>camera</code> are the <code>expected</code> Java floats, to 1E-5 (header). */
function assertPoints(camera, expected) {
  const actual = plain(camera.getPoints()).map(plain);
  assert.equal(actual.length, expected.length);
  actual.forEach((point, i) => {
    assert.equal(point.length, 2);
    for (const k of [0, 1]) {
      assert.ok(Math.abs(point[k] - expected[i][k]) <= 1E-5, `point ${i}: ${point} is not ${expected[i]}`);
    }
  });
}

/** Java float values, as Math.fround makes them. */
function floats(values) {
  return values.map((value) => (Array.isArray(value) ? floats(value) : Math.fround(value)));
}

test('ObserverCamera constructors leave the size free and the plan scale at 1', () => {
  // OC:45, 47: fixedSize false, planScale 1, never set by the constructors (OC:54-64); getters OC:98, 125; the size of an elevation of
  // 170 (OC:175-210): printed by OpenJDK 21, w 48.57143 d 19.428572 h 182.14285
  for (const camera of [new ObserverCamera(50, 50, 170, 0, 0, 1), new ObserverCamera('obs-1', 50, 50, 170, 0, 0, 1)]) {
    assert.equal(camera.isFixedSize(), false);
    assert.equal(camera.getPlanScale(), 1);
    assert.deepEqual(size(camera), floats([48.57143, 19.428572, 182.14285]));
  }
});

test('ObserverCamera refuses a null id', () => {
  // OC:63 super(id), CA:74 and CA:93 super(id); HO:70-72 throws IllegalArgumentException("ID must exist"); printed by OpenJDK 21
  assert.throws(() => new ObserverCamera(null, 1, 2, 3, 4, 5, 6),
    (e) => e instanceof IllegalArgumentException && e.message === 'ID must exist');
});

test('ObserverCamera\'s width and depth stay between their bounds, the height follows the elevation', () => {
  // OC:175-210: width z * 4 / 14 within [20, 62.5], depth z * 8 / 70 within [8, 25], height z * 15 / 14; printed by OpenJDK 21:
  // z 10: w 20.0 d 8.0 h 10.714286; z 300: w 62.5 d 25.0 h 321.42856
  assert.deepEqual(size(new ObserverCamera(0, 0, 10, 0, 0, 1)), floats([20, 8, 10.714286]));
  assert.deepEqual(size(new ObserverCamera(0, 0, 300, 0, 0, 1)), floats([62.5, 25, 321.42856]));
});

test('ObserverCamera.getPoints returns the corners of its rotated rectangle', () => {
  // OC:216-224 and OC:278-293: the rectangle of the width and depth centred on (x, y), rotated by yaw around (x, y); the home's
  // observer camera (Home.java: 50, 50, 170, 7 PI / 4); printed by OpenJDK 21
  const camera = new ObserverCamera('o', 50, 50, 170, Math.fround(7 * Math.PI / 4), Math.fround(Math.PI / 16),
    Math.fround(Math.PI * 63 / 180));
  assertPoints(camera, [[25.95837, 60.30356], [60.30355, 25.958368], [74.041626, 39.69644], [39.69645, 74.04163]]);
  assert.notEqual(camera.getPoints(), camera.getPoints());
});

test('ObserverCamera.setFixedSize fires the three sizes when it changes, nothing for the same value', () => {
  // OC:80-92: WIDTH, DEPTH, HEIGHT from the sizes before to those after; fixed: 46.6, 18.6, 175 (OC:176-177, 190-191, 204-205);
  // printed by OpenJDK 21
  const camera = new ObserverCamera('o', 50, 50, 170, Math.fround(7 * Math.PI / 4), 0, 1);
  const heard = events(camera);
  camera.setFixedSize(false);
  assert.deepEqual(heard, []);
  camera.setFixedSize(true);
  assert.equal(camera.isFixedSize(), true);
  assert.deepEqual(size(camera), floats([46.6, 18.6, 175]));
  assertPoints(camera, [[26.948322, 59.899498], [59.899494, 26.948317], [73.05168, 40.100502],
    [40.10051, 73.05168]]);
  assert.deepEqual(heard, [['WIDTH', ...floats([48.57143, 46.6])], ['DEPTH', ...floats([19.428572, 18.6])],
    ['HEIGHT', ...floats([182.14285, 175])]]);
});

test('ObserverCamera.setZ fires Z, then the sizes that changed', () => {
  // OC:159-169: the sizes before, setZ (CA:257-262), then WIDTH, DEPTH, HEIGHT; java.beans.PropertyChangeSupport fires nothing for
  // equal old and new values; printed by OpenJDK 21: fixed [Z:170.0->100.0], then free [Z:100.0->170.0, WIDTH:28.571428->48.57143,
  // DEPTH:11.428572->19.428572, HEIGHT:107.14286->182.14285], and nothing for the same elevation
  const camera = new ObserverCamera('o', 50, 50, 170, 0, 0, 1);
  camera.setFixedSize(true);
  const heard = events(camera);
  camera.setZ(100);
  assert.deepEqual(heard, [['Z', 170, 100]]);
  camera.setFixedSize(false);
  heard.length = 0;
  camera.setZ(100);
  assert.deepEqual(heard, []);
  camera.setZ(170);
  assert.deepEqual(heard, [['Z', 100, 170], ['WIDTH', ...floats([28.571428, 48.57143])], ['DEPTH', ...floats([11.428572, 19.428572])],
    ['HEIGHT', ...floats([107.14286, 182.14285])]]);
});

test('ObserverCamera.setPlanScale fires the three sizes when it changes; above 1 the size is the fixed one times the scale', () => {
  // OC:107-127, OC:175-210; printed by OpenJDK 21: scale 2 [WIDTH:48.57143->93.2, DEPTH:19.428572->37.2, HEIGHT:182.14285->350.0],
  // scale 0.5 [WIDTH:93.2->24.285715, DEPTH:37.2->9.714286, HEIGHT:350.0->91.07143], with their points
  const camera = new ObserverCamera('o', 50, 50, 170, Math.fround(7 * Math.PI / 4), 0, 1);
  const heard = events(camera);
  camera.setPlanScale(1);
  assert.deepEqual(heard, []);
  camera.setPlanScale(2);
  assert.equal(camera.getPlanScale(), 2);
  assert.deepEqual(size(camera), floats([93.2, 37.2, 350]));
  assertPoints(camera, [[3.8966415, 69.798996], [69.79898, 3.8966358], [96.103355, 30.201004],
    [30.201017, 96.10336]]);
  camera.setPlanScale(0.5);
  assert.equal(camera.getPlanScale(), 0.5);
  assert.deepEqual(size(camera), floats([24.285715, 9.714286, 91.07143]));
  assertPoints(camera, [[37.979187, 55.15178], [55.15178, 37.97918], [62.020817, 44.848217],
    [44.848225, 62.020817]]);
  assert.deepEqual(heard, [
    ['WIDTH', ...floats([48.57143, 93.2])], ['DEPTH', ...floats([19.428572, 37.2])], ['HEIGHT', ...floats([182.14285, 350])],
    ['WIDTH', ...floats([93.2, 24.285715])], ['DEPTH', ...floats([37.2, 9.714286])], ['HEIGHT', ...floats([350, 91.07143])]]);
});

test('ObserverCamera.containsPoint and intersectsRectangle test its ellipse, or its rectangle above a plan scale of 1', () => {
  // OC:231-249 and OC:254-273: an ellipse in the camera's rectangle at a plan scale up to 1, the rectangle above; containsPoint with
  // a margin tests the square of side 2 * margin around the point; the rectangle of intersectsRectangle is made of two opposite
  // corners in any order (Rectangle2D.add); printed by OpenJDK 21
  const camera = new ObserverCamera(0, 0, 170, 0, 0, 1);
  assertPoints(camera, [[-24.285715, -9.714286], [24.285715, -9.714286], [24.285715, 9.714286],
    [-24.285715, 9.714286]]);
  assert.deepEqual([camera.containsPoint(0, 0, 0), camera.containsPoint(22, 8, 0), camera.containsPoint(22, 8, 1),
    camera.containsPoint(22, 8, 5), camera.containsPoint(100, 100, 0)], [true, false, false, true, false]);
  assert.deepEqual([camera.intersectsRectangle(20, 7, 30, 30), camera.intersectsRectangle(30, 30, 20, 7),
    camera.intersectsRectangle(-100, -100, 100, 100), camera.intersectsRectangle(40, 40, 50, 50), camera.intersectsRectangle(-1, -1, 1, 1)],
  [false, false, true, false, true]);
  camera.setPlanScale(2);
  assert.deepEqual([camera.containsPoint(44, 17, 0), camera.containsPoint(40, 15, 0), camera.intersectsRectangle(44, 17, 50, 50)],
    [true, true, true]);
  camera.setPlanScale(1);
  assert.deepEqual([camera.containsPoint(44, 17, 0), camera.containsPoint(22, 8, 0)], [false, false]);
});

test('ObserverCamera\'s shapes follow each change of its location, angle, elevation, fixed size and plan scale', () => {
  // OC:132-169 (setYaw, setX, setY, setZ), OC:80-92 (setFixedSize) and OC:107-119 (setPlanScale) set shapeCache and
  // rectangleShapeCache to null, so getShape and getRectangleShape (OC:254-293) build new shapes; printed by OpenJDK 21
  const camera = new ObserverCamera(0, 0, 170, 0, 0, 1);
  assertPoints(camera, [[-24.285715, -9.714286], [24.285715, -9.714286], [24.285715, 9.714286],
    [-24.285715, 9.714286]]);
  assert.equal(camera.containsPoint(0, 0, 0), true);
  camera.setX(100);
  assertPoints(camera, [[75.71429, -9.714286], [124.28572, -9.714286], [124.28572, 9.714286], [75.71429, 9.714286]]);
  assert.deepEqual([camera.containsPoint(0, 0, 0), camera.containsPoint(100, 0, 0)], [false, true]);
  camera.setY(100);
  assertPoints(camera, [[75.71429, 90.28571], [124.28572, 90.28571], [124.28572, 109.71429], [75.71429, 109.71429]]);
  assert.deepEqual([camera.containsPoint(100, 0, 0), camera.containsPoint(100, 100, 0)], [false, true]);
  camera.setYaw(Math.fround(Math.PI / 2));
  assertPoints(camera, [[109.71429, 75.71429], [109.71429, 124.28572], [90.28571, 124.28572], [90.28571, 75.71429]]);
  assert.deepEqual([camera.containsPoint(100, 120, 0), camera.containsPoint(120, 100, 0)], [true, false]);
  camera.setZ(300);
  assertPoints(camera, [[112.5, 68.75], [112.5, 131.25], [87.5, 131.25], [87.5, 68.75]]);
  assert.equal(camera.containsPoint(100, 129, 0), true);
  camera.setFixedSize(true);
  assertPoints(camera, [[109.3, 76.7], [109.3, 123.299995], [90.700005, 123.299995], [90.700005, 76.7]]);
  assert.deepEqual([camera.containsPoint(100, 129, 0), camera.containsPoint(100, 122, 0)], [false, true]);
  camera.setPlanScale(2);
  assertPoints(camera, [[118.6, 53.4], [118.6, 146.6], [81.399994, 146.6], [81.399994, 53.4]]);
});

test('ObserverCamera.move moves its location, X then Y', () => {
  // OC:298-301: setX(getX() + dx), setY(getY() + dy); printed by OpenJDK 21: [X:100.0->105.0, Y:100.0->95.0]
  const camera = new ObserverCamera(100, 100, 300, Math.fround(Math.PI / 2), 0, 1);
  camera.setFixedSize(true);
  camera.setPlanScale(2);
  const heard = events(camera);
  camera.move(5, -5);
  assert.deepEqual(heard, [['X', 100, 105], ['Y', 100, 95]]);
  assertPoints(camera, [[123.6, 48.4], [123.6, 141.6], [86.399994, 141.6], [86.399994, 48.4]]);
});

test('ObserverCamera.clone keeps the id, the fixed size, the plan scale and the shape, and tells none of the original\'s listeners', () => {
  // OC:307-309: (ObserverCamera)super.clone(), CA:365-367; HO:313-322: a field copy whose propertyChangeSupport is null; printed by
  // OpenJDK 21: fixed true scale 2.0, the points of the original
  const camera = new ObserverCamera(105, 95, 300, Math.fround(Math.PI / 2), 0, 1);
  camera.setFixedSize(true);
  camera.setPlanScale(2);
  const heard = events(camera);
  const clone = camera.clone();
  assert.notEqual(clone, camera);
  assert.ok(clone instanceof ObserverCamera);
  assert.equal(clone.getId(), camera.getId());
  assert.equal(clone.isFixedSize(), true);
  assert.equal(clone.getPlanScale(), 2);
  assertPoints(clone, [[123.6, 48.4], [123.6, 141.6], [86.399994, 141.6], [86.399994, 48.4]]);
  clone.setX(0);
  assert.deepEqual(heard, []);
  assert.equal(camera.getX(), 105);
});

test('ObserverCamera looks around a point within the margin square Java computes in floats (defect 103)', () => {
  // OC:243-249: getShape().intersects(x - margin, y - margin, 2 * margin, 2 * margin) with float arguments (the corner and the side of
  // the square are float operations, as Wall.java:1157-1163, defect 97). Printed by OpenJDK 21: the camera at (50,20), 170 high, yaw 0,
  // pitch 0, field of view 1 (its ellipse's top at 10.285714), does not contain (50, -0.18423334f) with a margin of 10.469948f (the float
  // square stops short of the ellipse)
  const camera = new ObserverCamera(50, 20, 170, 0, 0, 1);
  assert.equal(camera.containsPoint(50, Math.fround(-0.18423334), Math.fround(10.469948)), false);
});

test('ObserverCamera\'s depth is the float Java computes, and so the top of its ellipse (defect 110)', () => {
  // OC:189-197: depth = getZ() * 8 / 70, a float, within [8, 25], times the plan scale, a float product; the ellipse's top is
  // getY() - getDepth() / 2 (OC:258-260). Printed by OpenJDK 21: the camera at (50,20), 170 high, yaw 0, pitch 0, field of view 1
  // contains (50, 9.460422f) with a margin of 0.82529265f, its float square ending on the ellipse's float top 10.285714 (the carried
  // witness, docs/REFACTOR.md, batch 4's item 38); the camera 121.09593f high (depth 13.839535, top 13.080233) does not contain
  // (50, 27.433165f) with a margin of 0.5133978f, the float square starting just below the ellipse's bottom
  assert.equal(new ObserverCamera(50, 20, 170, 0, 0, 1).containsPoint(50, Math.fround(9.460422), Math.fround(0.82529265)), true);
  const camera = new ObserverCamera(50, 20, Math.fround(121.09593), 0, 0, 1);
  assert.equal(camera.getDepth(), Math.fround(13.839535));
  assert.equal(camera.containsPoint(50, Math.fround(27.433165), Math.fround(0.5133978)), false);
});

test('ObserverCamera\'s width is the float Java computes, and so the right side of its ellipse (defect 111)', () => {
  // OC:175-183: width = getZ() * 4 / 14, a float, within [20, 62.5], times the plan scale, a float product. Printed by OpenJDK 21: the
  // camera at (50,20), 90.24587f high, yaw 0 (width 25.784534, left 37.107735) does not contain (66.16394f, 20) with a margin of
  // 3.2716706f
  const camera = new ObserverCamera(50, 20, Math.fround(90.24587), 0, 0, 1);
  assert.equal(camera.getWidth(), Math.fround(25.784534));
  assert.equal(camera.containsPoint(Math.fround(66.16394), 20, Math.fround(3.2716706)), false);
});

test('ObserverCamera\'s height is the float Java computes, so setZ fires no HEIGHT for the same float (defect 112)', () => {
  // OC:203-210: height = getZ() * 15 / 14 * planScale, float operations; OC:159-169 fires each size through
  // java.beans.PropertyChangeSupport, which fires nothing for equal old and new values. Printed by OpenJDK 21: setZ from 183.01598f to
  // 183.01599f fires [Z:183.01598->183.01599, WIDTH:52.29028->52.290283, DEPTH:20.916111->20.916113], the height staying 196.08856
  const camera = new ObserverCamera(50, 20, Math.fround(183.01598), 0, 0, 1);
  const heard = events(camera);
  camera.setZ(Math.fround(183.01599));
  assert.deepEqual(heard, [['Z', ...floats([183.01598, 183.01599])], ['WIDTH', ...floats([52.29028, 52.290283])],
    ['DEPTH', ...floats([20.916111, 20.916113])]]);
});

test('ObserverCamera\'s shapes start at the float corner Java computes (defect 113)', () => {
  // OC:258-260 and OC:281-283: Ellipse2D.Float and Rectangle2D.Float at (getX() - getWidth() / 2, getY() - getDepth() / 2), float
  // differences. Printed by OpenJDK 21: the camera at (-197.1756f, 371.7679f), 181.09576f high, yaw 0 (width 51.741646, left
  // -223.04642) does not contain (-223.47041f, 371.7679f) with a margin of 0.42399478f, its float square stopping short of the left
  const camera = new ObserverCamera(Math.fround(-197.1756), Math.fround(371.7679), Math.fround(181.09576), 0, 0, 1);
  assert.equal(camera.containsPoint(Math.fround(-223.47041), Math.fround(371.7679), Math.fround(0.42399478)), false);
});

const f = Math.fround;

test('ObserverCamera\'s rectangle is Java\'s float path: the size added in floats, each rotated point a float (defect 170)', () => {
  // OC:281-288: Rectangle2D.Float(...).getPathIterator(rotation) appended to a GeneralPath: RectIterator.currentSegment(float[]) adds
  // the size to the corner in floats before the rotation, and the GeneralPath (a Path2D.Float) stores each rotated point as a float
  // (ruling PF4-6, as HomePieceOfFurniture's defect 168). Printed by OpenJDK 21, at a plan scale of 2 (the rectangle is the shape): the
  // camera at (680.3011f, -131.4123f), 272.29968f high, yaw 0, has its points at [[633.7011, -150.0123], [726.9011, -150.0123],
  // [726.9011, -112.8123], [633.7011, -112.8123]] and does not contain (712.7135f, -111.917725f) with a margin of 0.8945757f; the camera at
  // (725.9534f, -591.47815f), 143.04497f high, yaw 3.1415927f, has its points at [[772.5534, -572.8782], [679.3534, -572.8782],
  // [679.3534, -610.0782], [772.5534, -610.0782]] and does not intersect the rectangle from (745.7229f, -572.8782f) to
  // (748.9792f, -572.71765f), which only touches its side
  const camera = new ObserverCamera(f(680.3011), f(-131.4123), f(272.29968), 0, 0, 1);
  camera.setPlanScale(2);
  assert.deepEqual(plain(camera.getPoints()).map(plain), [[633.7011, -150.0123], [726.9011, -150.0123], [726.9011, -112.8123],
    [633.7011, -112.8123]].map((point) => point.map(f)));
  assert.equal(camera.containsPoint(f(712.7135), f(-111.917725), f(0.8945757)), false);
  const turned = new ObserverCamera(f(725.9534), f(-591.47815), f(143.04497), f(3.1415927), 0, 1);
  turned.setPlanScale(2);
  assert.deepEqual(plain(turned.getPoints()).map(plain), [[772.5534, -572.8782], [679.3534, -572.8782], [679.3534, -610.0782],
    [772.5534, -610.0782]].map((point) => point.map(f)));
  assert.equal(turned.intersectsRectangle(f(745.7229), f(-572.8782), f(748.9792), f(-572.71765)), false);
});

test('ObserverCamera\'s ellipse is Java\'s float path: each point of its curves and each rotated point a float (defect 171)', () => {
  // OC:258-265: Ellipse2D.Float(...).getPathIterator(rotation) appended to a GeneralPath: EllipseIterator.currentSegment(float[])
  // computes each point of its four curves as a float before the rotation, and the GeneralPath stores each rotated point as a float.
  // Printed by OpenJDK 21: the camera at (50, 20), 170 high, yaw 0 (48.57143 wide) does not contain (82.16118f, 20) with a margin of
  // 7.8754635f, nor the camera at (276.7463f, -297.55814f), 172.18608f high (19.67841 deep), (276.7463f, -281.53995f) with a margin of
  // 6.1789827f: each float square stops short of the right or bottom of the float ellipse
  assert.equal(new ObserverCamera(50, 20, 170, 0, 0, 1).containsPoint(f(82.16118), 20, f(7.8754635)), false);
  assert.equal(new ObserverCamera(f(276.7463), f(-297.55814), f(172.18608), 0, 0, 1)
    .containsPoint(f(276.7463), f(-281.53995), f(6.1789827)), false);
});

test('ObserverCamera.intersectsRectangle tests the rectangle Java stores in floats (defect 217)', () => {
  // OC:231-236: new Rectangle2D.Float(x0, y0, 0, 0) then add(x1, y1), which stores (float) of the corner, the width and the height.
  // Printed by OpenJDK 21: Rectangle2D.Float(-1000, 2, 0, 0).add(1.0E-5f, 3) stores the width (float)(1.0E-5 + 1000) = 1000.0, so its
  // right side is at 0.0, left of the camera's ellipse, whose left point is near 5.0E-6 (below).
  // The corner 1.0E-4f gives the width 1000.0001 and a right side past it. Printed by OpenJDK 21: the camera at x = 24.28572f is 48.57143 wide, its ellipse's left point at
  // 5.722046E-6
  const camera = new ObserverCamera(Math.fround(24.28572), 2.5, 170, 0, 0, 1);
  assert.deepEqual([camera.intersectsRectangle(-1000, 2, Math.fround(1.0E-5), 3),
    camera.intersectsRectangle(-1000, 2, Math.fround(1.0E-4), 3)],
    [false, true]);
});

test('ObserverCamera.move stores the float sums Java stores (OC:298-301, defect 286)', () => {
  // OC:299-300: setX(getX() + dx), setY(getY() + dy), float sums. Printed by OpenJDK 21: new ObserverCamera(0.1f,
  // 0.7f, 170, 0, 0, 1) moved by (0.2f, 0.1f) is at (0.3, 0.8)
  const f = Math.fround;
  const camera = new ObserverCamera(f(0.1), f(0.7), 170, 0, 0, 1);
  camera.move(f(0.2), f(0.1));
  assert.deepEqual([camera.getX(), camera.getY()], [f(0.3), f(0.8)]);
});

test('the float parameters of the constructors, setPlanScale, the setters and move take the float of a double (ObserverCamera.java:54-298, defect 332)', () => {
  // OC:54 :62 float x, y, z, yaw, pitch, fieldOfView of the constructors (through Camera's), :107 setPlanScale(float), :132 :141 :150 :159
  // setYaw, setX, setY, setZ (float, then Camera's), :298 move(float, float). 94.4 as a float is 94.4000015258789 (OpenJDK 21)
  assert.equal(f(94.4), 94.4000015258789);
  const D = [94.4, 0.3, 1 / 3, 1e-7, 7.1, 250.7];
  const held = (camera) => [camera.getX(), camera.getY(), camera.getZ(), camera.getYaw(), camera.getPitch(), camera.getFieldOfView()];
  assert.deepEqual(held(new ObserverCamera(...D)), D.map(f));
  assert.deepEqual(held(new ObserverCamera('o', ...D)), D.map(f));

  const camera = new ObserverCamera(1, 2, 170, 4, 5, 6);
  const heard = events(camera);
  camera.setPlanScale(1.3);
  assert.equal(camera.getPlanScale(), f(1.3));
  assert.deepEqual(size(camera), [f(f(46.6) * f(1.3)), f(f(18.6) * f(1.3)), f(f(175) * f(1.3))]); // OC:175-210: above 1, the fixed size
  assert.deepEqual(heard.map((event) => event[0]), ['WIDTH', 'DEPTH', 'HEIGHT']);
  heard.length = 0;
  camera.setPlanScale(1.3); // the double rounds to the scale held: no change
  camera.setPlanScale(f(1.3));
  assert.deepEqual(heard, []);

  for (const [setter, getter, value, name] of [['setYaw', 'getYaw', 94.4, 'YAW'], ['setX', 'getX', 0.3, 'X'], ['setY', 'getY', 1 / 3, 'Y']]) {
    heard.length = 0;
    camera[setter](value);
    assert.equal(camera[getter](), f(value), setter);
    assert.deepEqual(heard.map((event) => event[0]), [name], setter);
    camera[setter](value);
    camera[setter](f(value));
    assert.equal(heard.length, 1, setter);
  }
  heard.length = 0;
  camera.setZ(250.7);
  assert.equal(camera.getZ(), f(250.7));
  assert.equal(heard[0][0], 'Z');
  heard.length = 0;
  camera.setZ(250.7);
  camera.setZ(f(250.7));
  assert.deepEqual(heard.filter((event) => event[0] === 'Z'), []);

  const moved = new ObserverCamera(f(0.1), f(0.2), 170, 0, 0, 1);
  moved.move(0.2, 0.7);
  assert.deepEqual([moved.getX(), moved.getY()], [f(f(0.1) + f(0.2)), f(f(0.2) + f(0.7))]);
});

test('move takes the float of dx and dy before it adds: a double that is not a float moves as its float (ObserverCamera.java:298, defect 332)', () => {
  // ObserverCamera.java:298: float dx, dy added to float coordinates. Double-rounding witness: x = 1 + 2^-23, dx = 2^-24 - 2^-50, whose float is
  // 2^-24: Java's float sum x + 2^-24 is a tie that rounds to even, 1.000000238418579; the double sum x + dx rounds to 1.0000001192092896
  const x = 1 + 2 ** -23;
  const d = 2 ** -24 - 2 ** -50;
  assert.equal(Math.fround(x + Math.fround(d)), 1.000000238418579);
  assert.equal(Math.fround(x + d), 1.0000001192092896);
  const camera = new ObserverCamera(x, x, 170, 0, 0, 1);
  camera.move(d, 0);
  assert.deepEqual([camera.getX(), camera.getY()], [1.000000238418579, x]);
  camera.move(0, d);
  assert.equal(camera.getY(), 1.000000238418579);
});

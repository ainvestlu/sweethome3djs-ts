// Unit tests of the Path2DFloat bridge of the page, sh3djs/src/core.js: the GeneralPath Java builds by appending a
// Rectangle2D.Float or an Ellipse2D.Float through its path iterator, transformed or not (ruling PF4-6 of plan 4, Task 5's fix round).
// Expected values: java.awt.geom of OpenJDK 21, printed by it (a probe appending `new Rectangle2D.Float(...)` and
// `new Ellipse2D.Float(...)` through `getPathIterator(transform)` to a `new GeneralPath()` and reading each segment back with
// `currentSegment(float[])`): RectIterator adds the size to the corner in floats, EllipseIterator computes each point of its curves
// as a float, the transform's results are floats again, and a GeneralPath (a Path2D.Float) stores floats. The floats are written as
// Float.toString prints them and read back with Math.fround: each point must be Java's to the bit.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray, plain } from '../support/core.mjs';

const page = loadCore();
const { Path2DFloat } = page;
const { AffineTransform } = page.java.awt.geom;
const F = Math.fround;

/** The segments of <code>path</code>: [type, coordinates...] as its path iterator's currentSegment gives them. */
function segments(path) {
  const result = [];
  for (const it = path.getPathIterator(null); !it.isDone(); it.next()) {
    const coordinates = pageArray(page, [0, 0, 0, 0, 0, 0]);
    const type = it.currentSegment(coordinates);
    result.push([type, ...plain(coordinates).slice(0, type === 0 || type === 1 ? 2 : type === 3 ? 6 : 0)]);
  }
  return result;
}
/** Java's printed segments, each coordinate rounded to its float. */
const floats = (expected) => expected.map(([type, ...coordinates]) => [type, ...coordinates.map(F)]);

test('Path2DFloat.rectangle is Java\'s path of a Rectangle2D.Float: a move, four lines back to the corner and a close, in floats', () => {
  // printed by OpenJDK 21; 49.411682 is the float sum -196.40128f + 245.81296f
  assert.deepEqual(segments(Path2DFloat.rectangle(F(-196.40128), F(-48.38211), F(245.81296), F(127.41138), null)), floats([
    [0, -196.40128, -48.38211], [1, 49.411682, -48.38211], [1, 49.411682, 79.02927], [1, -196.40128, 79.02927], [1, -196.40128, -48.38211],
    [4]]));
  const rotation = AffineTransform.getRotateInstance(F(2.7320533), F(-73.4948), F(15.323579));
  assert.deepEqual(segments(Path2DFloat.rectangle(F(-196.40128), F(-48.38211), F(245.81296), F(127.41138), rotation)), floats([
    [0, 64.61462, 24.821342], [1, -160.87068, 122.70083], [1, -211.6042, 5.8258176], [1, 13.8810835, -92.053665], [1, 64.61462, 24.821342],
    [4]]));
});

test('Path2DFloat.ellipse is Java\'s path of an Ellipse2D.Float: a move to its right end, four cubic curves and a close, in floats', () => {
  // printed by OpenJDK 21: EllipseIterator's control points (CtrlVal 0.5522847498307933), each a float
  assert.deepEqual(segments(Path2DFloat.ellipse(12.25, -7.5, F(31.4), F(9.7), null)), floats([
    [0, 43.65, -2.65], [3, 43.65, 0.02858089, 36.62087, 2.1999998, 27.95, 2.1999998], [3, 19.279129, 2.1999998, 12.25, 0.02858089, 12.25, -2.65],
    [3, 12.25, -5.328581, 19.279129, -7.5, 27.95, -7.5], [3, 36.62087, -7.5, 43.65, -5.328581, 43.65, -2.65], [4]]));
  const rotation = AffineTransform.getRotateInstance(F(0.8340125), F(336.47363), F(-18.006725));
  assert.deepEqual(segments(Path2DFloat.ellipse(F(312.1879), F(-27.84593), F(48.57143), F(19.67841), rotation)), floats([
    [0, 352.7914, -0.019921402], [3, 348.76678, 3.631263, 338.19843, -1.461854, 329.18637, -11.395694],
    [3, 320.1743, -21.329535, 316.1312, -32.34237, 320.15582, -35.993553], [3, 324.18045, -39.644737, 334.74878, -34.551643, 343.76086, -24.617802],
    [3, 352.77292, -14.683962, 356.81607, -3.6711051, 352.7914, -0.019921402], [4]]));
});

test('Path2DFloat.rectangle and ellipse are empty for a negative width or height, as Java\'s iterators are done at once (defect 174)', () => {
  // RectIterator and EllipseIterator set index = 6 when w < 0 || h < 0: appending them adds no segment. Printed by OpenJDK 21: the
  // paths of Rectangle2D.Float(0, 0, -1, 5) and Ellipse2D.Float(0, 0, 5, -1) appended to a GeneralPath are empty (isDone() at once)
  assert.deepEqual(segments(Path2DFloat.rectangle(0, 0, -1, 5, null)), []);
  assert.deepEqual(segments(Path2DFloat.ellipse(0, 0, 5, -1, AffineTransform.getRotateInstance(1, 2, 3))), []);
  assert.deepEqual(segments(Path2DFloat.rectangle(0, 0, -0, 5, null)).length, 6); // -0 is not below 0
});

test('Path2DFloat.ellipse of a zero size is a path of coinciding points, and of a -0 width a flat path, as Java\'s iterator gives', () => {
  // EllipseIterator is done at once only for w < 0 || h < 0: 0 and -0 pass. Printed by OpenJDK 21: Ellipse2D.Float(3, 4, 0, 0) appended
  // to a GeneralPath is a move to (3, 4), four curves through (3, 4) and a close; Ellipse2D.Float(3, 4, -0f, 5) keeps x = 3 throughout
  assert.deepEqual(segments(Path2DFloat.ellipse(3, 4, 0, 0, null)), [
    [0, 3, 4], [3, 3, 4, 3, 4, 3, 4], [3, 3, 4, 3, 4, 3, 4], [3, 3, 4, 3, 4, 3, 4], [3, 3, 4, 3, 4, 3, 4], [4]]);
  assert.deepEqual(segments(Path2DFloat.ellipse(3, 4, -0, 5, null)), floats([
    [0, 3, 6.5], [3, 3, 7.880712, 3, 9, 3, 9], [3, 3, 9, 3, 7.880712, 3, 6.5], [3, 3, 5.119288, 3, 4, 3, 4],
    [3, 3, 4, 3, 5.119288, 3, 6.5], [4]]));
});

/** The corner, the width and the height <code>rectangle</code> stores, and its far sides. */
const stored = (rectangle) => [rectangle.getX(), rectangle.getY(), rectangle.getWidth(), rectangle.getHeight(), rectangle.getMaxX(),
  rectangle.getMaxY()];

test('Path2DFloat.spanningRectangle is Java\'s Rectangle2D.Float(x0, y0, 0, 0) after add(x1, y1): its four fields floats', () => {
  // Rectangle2D.add(double, double) calls setRect(x1, y1, x2 - x1, y2 - y1) with the least and greatest coordinates, and
  // Rectangle2D.Float.setRect(double...) stores (float) of each. Printed by OpenJDK 21 (x, y, width, height, getMaxX(), getMaxY()):
  // (-1000, 2)-(1.0E-5f, 3) and the corners the other way: -1000.0 2.0 1000.0 1.0, maxX 0.0, maxY 3.0
  assert.deepEqual(stored(Path2DFloat.spanningRectangle(-1000, 2, F(1.0E-5), 3)), [-1000, 2, 1000, 1, 0, 3]);
  assert.deepEqual(stored(Path2DFloat.spanningRectangle(F(1.0E-5), 3, -1000, 2)), [-1000, 2, 1000, 1, 0, 3]);
  // (0.1f, 0.2f)-(1234.567f, -9876.543f): 0.1 -9876.543 1234.467 9876.743, maxX 1234.5670410171151, maxY 0.2001953125
  assert.deepEqual(stored(Path2DFloat.spanningRectangle(0.1, 0.2, 1234.567, -9876.543)),
    [F(0.1), F(-9876.543), F(1234.467), F(9876.743), 1234.5670410171151, 0.2001953125]);
  // (10, 20)-(10, 20): 10.0 20.0 0.0 0.0; (-0f, -0f)-(-0f, -0f) and (0f, -0f)-(-0f, 0f): -0.0 -0.0 0.0 0.0, maxX 0.0, maxY 0.0
  assert.deepEqual(stored(Path2DFloat.spanningRectangle(10, 20, 10, 20)), [10, 20, 0, 0, 10, 20]);
  assert.deepEqual(stored(Path2DFloat.spanningRectangle(-0, -0, -0, -0)), [-0, -0, 0, 0, 0, 0]);
  assert.deepEqual(stored(Path2DFloat.spanningRectangle(0, -0, -0, 0)), [-0, -0, 0, 0, 0, 0]);
  // (NaN, 1)-(2, 3): NaN 1.0 NaN 2.0; (1, 2)-(NaN, 3): NaN 2.0 NaN 1.0; (-3.0E38f, -3.0E38f)-(3.0E38f, 3.0E38f): the size overflows
  // to Infinity
  assert.deepEqual(stored(Path2DFloat.spanningRectangle(NaN, 1, 2, 3)), [NaN, 1, NaN, 2, NaN, 3]);
  assert.deepEqual(stored(Path2DFloat.spanningRectangle(1, 2, NaN, 3)), [NaN, 2, NaN, 1, NaN, 3]);
  assert.deepEqual(stored(Path2DFloat.spanningRectangle(F(-3.0E38), F(-3.0E38), F(3.0E38), F(3.0E38))),
    [F(-3.0E38), F(-3.0E38), Infinity, Infinity, Infinity, Infinity]);
});

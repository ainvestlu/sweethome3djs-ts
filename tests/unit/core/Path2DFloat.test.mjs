// Unit tests of the Path2DFloat bridge of the page, sh3djs/src/core.js: the GeneralPath Java builds by appending a
// Rectangle2D.Float or an Ellipse2D.Float through its path iterator, transformed or not (ruling PF4-6 of plan 4, Task 5's fix round).
// Expected values: java.awt.geom of OpenJDK 21, printed by it (a probe appending `new Rectangle2D.Float(...)` and
// `new Ellipse2D.Float(...)` through `getPathIterator(transform)` to a `new GeneralPath()` and reading each segment back with
// `currentSegment(float[])`): RectIterator adds the size to the corner in floats, EllipseIterator computes each point of its curves
// as a float, the transform's results are floats again, and a GeneralPath (a Path2D.Float) stores floats. The floats are written as
// Float.toString prints them and read back with Math.fround: each point must be Java's to the bit. createTransformedShape (ruling
// P5-D of the io wave): a probe calling `createTransformedShape(transform)` of a GeneralPath and reading the result the same way.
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
    result.push([type, ...plain(coordinates).slice(0, [2, 2, 4, 6, 0][type])]);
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

/** The path HomeFurnitureGroup.updateLocationAndSize builds of a piece's points (HG:220-226): a move, lines and a close. */
function outline(points) {
  const path = new page.java.awt.geom.GeneralPath();
  path.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) path.lineTo(points[i][0], points[i][1]);
  path.closePath();
  return path;
}
const PIECE = [[-196.40128, -48.38211], [49.411682, -48.38211], [49.411682, 79.02927], [-196.40128, 79.02927]].map((p) => p.map(F));

test('Path2DFloat.createTransformedShape turns a float path as Path2D.Float.createTransformedShape: each turned point a float (P5-D)', () => {
  // Java clones the path and transforms its float coordinates with AffineTransform.transform(float[], ...), which stores (float) of
  // each double result: the segments keep their order and types. Printed by OpenJDK 21: the outline of PIECE turned by
  // AffineTransform.getRotateInstance(-angle) as HomeFurnitureGroup does (HG:218-230), for the angles 2.7320533f, (float) (Math.PI / 4),
  // (float) (Math.PI / 2) and 0
  const turned = (angle) => segments(Path2DFloat.createTransformedShape(outline(PIECE), AffineTransform.getRotateInstance(-F(angle))));
  assert.deepEqual(turned(2.7320533), floats([
    [0, 160.89462, 122.585526], [1, -64.59067, 24.706038], [1, -13.857137, -92.16897], [1, 211.62816, 5.7105136], [4]]));
  assert.deepEqual(turned(Math.PI / 4), floats([
    [0, -173.088, 104.66536], [1, 0.7280155, -69.15066], [1, 90.821465, 20.942793], [1, -82.99454, 194.7588], [4]]));
  assert.deepEqual(turned(Math.PI / 2), floats([
    [0, -48.382103, 196.40128], [1, -48.382114, -49.41168], [1, 79.02927, -49.411686], [1, 79.029274, 196.40128], [4]]));
  assert.deepEqual(turned(0), floats([
    [0, -196.40128, -48.38211], [1, 49.411682, -48.38211], [1, 49.411682, 79.02927], [1, -196.40128, 79.02927], [4]]));
  // geom.js's own createTransformedShape keeps the doubles: its first turned point is not Java's float
  const doubles = segments(outline(PIECE).createTransformedShape(AffineTransform.getRotateInstance(-F(2.7320533))));
  assert.notDeepEqual(doubles[0], [0, F(160.89462), F(122.585526)]);
  assert.deepEqual(doubles[0].map(F), [0, F(160.89462), F(122.585526)]);
});

test('Path2DFloat.createTransformedShape turns an ellipse\'s curves as Java does, and as the ellipse\'s own transformed iterator gives', () => {
  // printed by OpenJDK 21: new GeneralPath(new Ellipse2D.Float(312.1879f, -27.84593f, 48.57143f, 19.67841f)).createTransformedShape(
  // AffineTransform.getRotateInstance(0.8340125f, 336.47363f, -18.006725f)): the same floats as the path appended through the
  // ellipse's getPathIterator(transform) (the test of Path2DFloat.ellipse above)
  const rotation = () => AffineTransform.getRotateInstance(F(0.8340125), F(336.47363), F(-18.006725));
  const ellipse = Path2DFloat.ellipse(F(312.1879), F(-27.84593), F(48.57143), F(19.67841), null);
  const expected = floats([
    [0, 352.7914, -0.019921402], [3, 348.76678, 3.631263, 338.19843, -1.461854, 329.18637, -11.395694],
    [3, 320.1743, -21.329535, 316.1312, -32.34237, 320.15582, -35.993553], [3, 324.18045, -39.644737, 334.74878, -34.551643, 343.76086, -24.617802],
    [3, 352.77292, -14.683962, 356.81607, -3.6711051, 352.7914, -0.019921402], [4]]);
  assert.deepEqual(segments(Path2DFloat.createTransformedShape(ellipse, rotation())), expected);
  assert.deepEqual(segments(Path2DFloat.ellipse(F(312.1879), F(-27.84593), F(48.57143), F(19.67841), rotation())), expected);
});

test('Path2DFloat.createTransformedShape keeps the winding rule, every segment type and subpath, and leaves the path given unchanged', () => {
  // printed by OpenJDK 21: a GeneralPath(Path2D.WIND_EVEN_ODD) moveTo(1.1f, 2.2f), quadTo(3.3f, 4.4f, 5.5f, 6.6f), lineTo(7.7f, -8.8f),
  // closePath(), moveTo(10, 10), lineTo(20, 10), through new AffineTransform(1.1, 0.3, -0.7, 0.9, 12.345, -6.789) (every term),
  // through null (a copy) and through new AffineTransform(0.1, 0, 0, 0.3, 0.7, 1.9) (a scale and a translation): winding rule 0
  const path = new page.java.awt.geom.GeneralPath(0);
  path.moveTo(F(1.1), F(2.2));
  path.quadTo(F(3.3), F(4.4), F(5.5), F(6.6));
  path.lineTo(F(7.7), F(-8.8));
  path.closePath();
  path.moveTo(10, 10);
  path.lineTo(20, 10);
  const source = floats([[0, 1.1, 2.2], [2, 3.3, 4.4, 5.5, 6.6], [1, 7.7, -8.8], [4], [0, 10, 10], [1, 20, 10]]);
  const general = Path2DFloat.createTransformedShape(path, new AffineTransform(1.1, 0.3, -0.7, 0.9, 12.345, -6.789));
  assert.equal(general.getWindingRule(), 0);
  assert.deepEqual(segments(general), floats([[0, 12.015, -4.479], [2, 12.8949995, -1.839, 13.775, 0.80099994], [1, 26.975, -12.399], [4],
    [0, 16.345, 5.211], [1, 27.345, 8.211]]));
  const copy = Path2DFloat.createTransformedShape(path, null);
  assert.notEqual(copy, path);
  assert.deepEqual(segments(copy), source);
  assert.deepEqual(segments(Path2DFloat.createTransformedShape(path, new AffineTransform(0.1, 0, 0, 0.3, 0.7, 1.9))), floats([
    [0, 0.81, 2.56], [2, 1.03, 3.22, 1.25, 3.8799999], [1, 1.47, -0.74000007], [4], [0, 1.7, 4.9], [1, 2.7, 4.9]]));
  assert.deepEqual(segments(path), source);
  // a path of the default winding rule keeps it (1, WIND_NON_ZERO)
  assert.equal(Path2DFloat.createTransformedShape(outline(PIECE), null).getWindingRule(), 1);
});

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

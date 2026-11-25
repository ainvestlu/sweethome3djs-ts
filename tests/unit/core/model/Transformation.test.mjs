// Unit tests of the core's Transformation constructor (sh3djs/src/core/model/Transformation.ts).
// Expected values: Transformation.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/Transformation.java`), cited TR:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray, plain } from '../../support/core.mjs';

const page = loadCore();
const { Transformation } = page;

test('Transformation(String, float[][]) keeps the name and gives back the first 3 rows of 4 values of the matrix', () => {
  // TR:40-43 stores name and matrix; TR:50 getName; TR:59-63 getMatrix copies rows 0-2, columns 0-3
  const matrix = pageArray(page, [[1, 0, 0, 5], [0, 1, 0, 6], [0, 0, 1, 7]]);
  const transformation = new Transformation('Move', matrix);
  assert.equal(transformation.getName(), 'Move');
  assert.deepEqual(plain(transformation.getMatrix()), [[1, 0, 0, 5], [0, 1, 0, 6], [0, 0, 1, 7]]);
  // getMatrix builds a new array each time (TR:60-62)
  assert.notEqual(transformation.getMatrix(), transformation.getMatrix());
  // a 4th row is not part of the result (TR:60-62 stops at row 2)
  const larger = new Transformation('Big', pageArray(page, [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [0, 0, 0, 1]]));
  assert.deepEqual(plain(larger.getMatrix()), [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]);
  // equal name and matrix (TR:70-85)
  assert.equal(transformation.equals(new Transformation('Move', pageArray(page, [[1, 0, 0, 5], [0, 1, 0, 6], [0, 0, 1, 7]]))), true);
  assert.equal(transformation.equals(new Transformation('Move', pageArray(page, [[1, 0, 0, 5], [0, 1, 0, 6], [0, 0, 1, 8]]))), false);
});

test('hashCode() is the int of TR:93: name.hashCode() + Arrays.deepHashCode(matrix) (defect 20)', () => {
  // TR:93: this.name.hashCode() + Arrays.deepHashCode(this.matrix). java.lang.String.hashCode is s[0]*31^(n-1) + ... + s[n-1] over
  // the UTF-16 chars; java.util.Arrays.deepHashCode of a float[][] is 31 * result + Arrays.hashCode(row) from 1 (a null array or
  // row hashes to 0), and Arrays.hashCode(float[]) is 31 * result + Float.floatToIntBits(e) from 1; every sum wraps at 32 bits.
  // Expected values: printed by Transformation.java at bb90e71, compiled and run with OpenJDK 21.
  const move = (matrix) => new Transformation('Move', matrix == null ? null : pageArray(page, matrix));
  assert.equal(move([[1, 0, 0, 5], [0, 1, 0, 6], [0, 0, 1, 7]]).hashCode(), -1727115343);
  assert.equal(new Transformation('Rotate', pageArray(page, [[0.5, -0.25, 0, 0], [0, 1, 0, 0], [0, 0, 1, -12.5]])).hashCode(), 1790011707);
  assert.equal(new Transformation('', pageArray(page, [])).hashCode(), 1);
  assert.equal(new Transformation('Casa ñ', pageArray(page, [[1]])).hashCode(), -1218358949);
  assert.equal(move([[NaN, -0, 0, 1e30]]).hashCode(), 1505540699);
  // a null matrix or row hashes to 0 (Arrays.deepHashCode, Arrays.hashCode(float[]))
  assert.equal(move(null).hashCode(), 2404337); // "Move".hashCode()
  assert.equal(new Transformation('Move', pageArray(page, [null, [1, 2]])).hashCode(), -257640589);
});

test('equals(Object) is false for another kind of object, null or another name (TR:70-85)', () => {
  const matrix = [[1, 0, 0, 5], [0, 1, 0, 6], [0, 0, 1, 7]];
  const transformation = new Transformation('Move', pageArray(page, matrix));
  // TR:71: an object that is not a Transformation, null included (instanceof is false for null)
  assert.equal(transformation.equals(null), false);
  assert.equal(transformation.equals('Move'), false);
  // TR:73: the names must be equal
  assert.equal(transformation.equals(new Transformation('Other', pageArray(page, matrix))), false);
  assert.equal(transformation.equals(transformation), true);
});

test('a null name and a null matrix are kept (TR:40-43)', () => {
  // TR:40-43 stores whatever it is given; TR:50 returns the name
  const unnamed = new Transformation(null, pageArray(page, [[1]]));
  assert.equal(unnamed.getName(), null);
  // TR:73 `transformation.name.equals(this.name)`: "Move".equals(null) is false (Java prints false)
  assert.equal(new Transformation('Move', pageArray(page, [[1]])).equals(unnamed), false);
  // TR:60 reads this.matrix[0][0]: Java throws a NullPointerException for a null matrix
  const noMatrix = new Transformation('Move', null);
  assert.equal(noMatrix.getName(), 'Move');
  assert.throws(() => noMatrix.getMatrix());
});

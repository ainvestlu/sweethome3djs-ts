// Unit tests of the core's Transformation (sh3djs/src/core/model/Transformation.ts): its constructor, getName, getMatrix, equals and hashCode.
// Expected values: Transformation.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/Transformation.java`), cited TR:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore, pageArray, plain } from '../../support/core.mjs';
import { javaValues } from '../../support/wizard-trace.mjs';

const page = loadCore();
const { Transformation } = page;
const PageTypeError = vm.runInContext('TypeError', page); // the page's TypeError (its own realm): Java's NullPointerException
// Java's ArrayIndexOutOfBoundsException, with OpenJDK 21's message (printed by Transformation.java at bb90e71 run with OpenJDK 21)
const outOfBounds = (message) => (e) => e.message === message && e.__classes.includes('java.lang.ArrayIndexOutOfBoundsException')
  && e.__classes.includes('java.lang.IndexOutOfBoundsException');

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
  // TR:73 `transformation.name.equals(this.name)` with an argument named "Move": "Move".equals(null) is false
  assert.equal(unnamed.equals(new Transformation('Move', pageArray(page, [[1]]))), false);
  // TR:60 reads this.matrix[0][0]: Java throws a NullPointerException for a null matrix
  const noMatrix = new Transformation('Move', null);
  assert.equal(noMatrix.getName(), 'Move');
  assert.throws(() => noMatrix.getMatrix(), (e) => e instanceof PageTypeError);
});

test('equals(Object) throws where Java does: an argument without a name, a shorter row, a null matrix (TR:70-85) (defect 22)', () => {
  const move = new Transformation('Move', pageArray(page, [[1]]));
  const unnamed = new Transformation(null, pageArray(page, [[1]]));
  // TR:73 `transformation.name.equals(this.name)` reads the argument's name: Java throws a NullPointerException when it is null
  assert.throws(() => move.equals(unnamed), (e) => e instanceof PageTypeError);
  assert.throws(() => unnamed.equals(new Transformation(null, pageArray(page, [[1]]))), (e) => e instanceof PageTypeError);
  // TR:74-76 walks this matrix and reads transformation.matrix[i][j]: past the end of a shorter row, or of fewer rows, Java
  // throws an ArrayIndexOutOfBoundsException
  const longer = (matrix) => new Transformation('M', pageArray(page, matrix));
  assert.throws(() => longer([[1, 2]]).equals(longer([[1]])), outOfBounds('Index 1 out of bounds for length 1'));
  assert.throws(() => longer([[1], [2]]).equals(longer([[1]])), outOfBounds('Index 1 out of bounds for length 1'));
  // the walk stops at the first difference (TR:76-77), before the end of the shorter row, and ignores what this matrix lacks
  assert.equal(longer([[1, 2]]).equals(longer([[9]])), false);
  assert.equal(longer([[1]]).equals(longer([[1, 2], [3]])), true);
  assert.equal(longer([[]]).equals(longer([])), true); // an empty row reads nothing of the argument
  // a null matrix: TR:74 reads this.matrix.length, TR:76 transformation.matrix[i]: Java throws a NullPointerException, unless the
  // names differ (TR:73) or this matrix has no row
  assert.throws(() => new Transformation('M', null).equals(longer([[1]])), (e) => e instanceof PageTypeError);
  assert.throws(() => longer([[1]]).equals(new Transformation('M', null)), (e) => e instanceof PageTypeError);
  assert.equal(new Transformation('M', null).equals(new Transformation('N', pageArray(page, [[1]]))), false);
  assert.equal(longer([]).equals(new Transformation('M', null)), true);
});

test('hashCode() of a transformation without a name throws, as Java (TR:93 this.name.hashCode(): a NullPointerException)', () => {
  assert.throws(() => new Transformation(null, pageArray(page, [[1]])).hashCode(), (e) => e instanceof PageTypeError);
});

test('getMatrix() throws Java\'s ArrayIndexOutOfBoundsException for fewer than 3 rows or a row shorter than 4 (TR:59-63) (defect 108)', () => {
  // TR:60-62 reads this.matrix[r][c] for rows 0-2 and columns 0-3, in that order; printed by OpenJDK 21 running Transformation.java of
  // bb90e71 (`java TrProbe`), the first cell out of bounds throws
  const matrix = (rows) => new Transformation('t', pageArray(page, rows));
  assert.throws(() => matrix([[1, 2, 3], [5, 6, 7, 8], [9, 10, 11, 12]]).getMatrix(), outOfBounds('Index 3 out of bounds for length 3'));
  assert.throws(() => matrix([[1, 2, 3, 4], [5, 6], [9, 10, 11, 12]]).getMatrix(), outOfBounds('Index 2 out of bounds for length 2'));
  assert.throws(() => matrix([[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11]]).getMatrix(), outOfBounds('Index 3 out of bounds for length 3'));
  assert.throws(() => matrix([[1, 2, 3, 4], [5, 6, 7, 8]]).getMatrix(), outOfBounds('Index 2 out of bounds for length 2'));
  assert.throws(() => matrix([]).getMatrix(), outOfBounds('Index 0 out of bounds for length 0'));
  assert.throws(() => matrix([[], [5, 6, 7, 8], [9, 10, 11, 12]]).getMatrix(), outOfBounds('Index 0 out of bounds for length 0'));
  // a null row: Java's NullPointerException (`Cannot load from float array because "this.matrix[1]" is null`), the runtime's TypeError
  // here (the rows are typed non-null: docs/TESTING.md, "Java exceptions in the core")
  assert.throws(() => matrix([[1, 2, 3, 4], null, [9, 10, 11, 12]]).getMatrix(), (e) => e instanceof PageTypeError);
});

test('the matrix is the floats of the doubles given, and a matrix of floats is kept as given (TR:34-43, defect 397)', () => {
  // TR:34 `float [][] matrix`, TR:40-43 stores it: a double that is not a float (0.3, 94.4, 1/3, 1e-7) is its float, where the core held it
  const f = Math.fround;
  const doubles = pageArray(page, [[0.3, 1 / 3, 1e-7, 94.4], [-0.3, 0, -0, 1], [2.54, 5, 6, 7.7]]);
  const rounded = new Transformation('Move', doubles);
  const floats = pageArray(page, [[f(0.3), f(1 / 3), f(1e-7), f(94.4)], [f(-0.3), 0, -0, 1], [f(2.54), 5, 6, f(7.7)]]);
  assert.deepEqual(plain(rounded.getMatrix()), plain(floats));
  assert.equal(Object.is(rounded.getMatrix()[1][2], -0), true);
  assert.equal(doubles[0][0], 0.3, 'the caller\'s array is not changed: a rounded copy is held');
  // the float twin of a double matrix is the same transformation (TR:76 compares with !=, TR:93 hashes the float bits)
  const twin = new Transformation('Move', floats);
  assert.equal(rounded.equals(twin), true);
  assert.equal(twin.equals(rounded), true);
  assert.equal(rounded.hashCode(), twin.hashCode());
  // the hash Java prints for the float literals (OpenJDK 21, tests/unit/fixtures/model-float/java-output.txt), and for the matrix with a null row
  const [javaHash, javaHoledHash] = javaValues('Transformation hash of the floats of the matrix of defect 397', 'model-float');
  assert.equal(rounded.hashCode(), javaHash);
  assert.equal(twin.hashCode(), javaHash);
  // a matrix that holds only floats is kept (Java stores the caller's array): a later change of it shows in getMatrix
  assert.equal(twin.getMatrix()[2][3], f(7.7));
  floats[2][3] = 1;
  assert.equal(twin.getMatrix()[2][3], 1);
  // a null row stays null, the other rows are rounded; a matrix of floats with a null row is kept
  const holed = pageArray(page, [[0.3, 1, 2, 3], null]);
  assert.equal(new Transformation('H', holed).hashCode(), new Transformation('H', pageArray(page, [[f(0.3), 1, 2, 3], null])).hashCode());
  assert.equal(new Transformation('H', holed).hashCode(), javaHoledHash);
  const keptHoles = pageArray(page, [[1, 2, 3, 4], null, [9, 10, 11, 12]]);
  const kept = new Transformation('K', keptHoles);
  keptHoles[1] = pageArray(page, [5, 6, 7, 8]);
  assert.deepEqual(plain(kept.getMatrix()), [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]);
});

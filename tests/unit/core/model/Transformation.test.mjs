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

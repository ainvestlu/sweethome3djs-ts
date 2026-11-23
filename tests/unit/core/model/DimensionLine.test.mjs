// Unit tests of the core's DimensionLine constructors (sh3djs/src/core/model/DimensionLine.ts).
// Expected values: DimensionLine.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/DimensionLine.java`), cited DL:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';

const { DimensionLine } = loadCore();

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

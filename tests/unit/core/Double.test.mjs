// Unit tests of the core.js bridge Double (viewcontroller wave, plan 3, Task 5, defect 419): java.lang.Double.compare.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const { Double } = loadCore();

test('Double.compare orders doubles as Java: -1, 0 or 1, -0 before 0, NaN after everything and equal to itself (java.lang.Double.compare)', () => {
  // printed by OpenJDK 21: Double.compare of each pair
  assert.deepEqual([Double.compare(1, 2), Double.compare(2, 1), Double.compare(1, 1), Double.compare(45, 10)], [-1, 1, 0, 1]);
  assert.deepEqual([Double.compare(0, -0), Double.compare(-0, 0), Double.compare(0, 0), Double.compare(-0, -0)], [1, -1, 0, 0]);
  assert.deepEqual([Double.compare(NaN, 1), Double.compare(1, NaN), Double.compare(NaN, NaN), Double.compare(Infinity, NaN), Double.compare(NaN, -Infinity)], [1, -1, 0, -1, 1]);
  assert.equal(Double.compare(-Infinity, -1.7976931348623157e308), -1);
  // doubles are not rounded: (double) 0.1 and 0.1000000001 differ, where Float.compare says they are one float
  assert.equal(Double.compare(0.1, 0.1000000001), -1);
});

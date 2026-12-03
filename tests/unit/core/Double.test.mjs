// Unit tests of the core.js bridge Double (viewcontroller wave, plan 3, Task 5, defect 419): java.lang.Double.compare. Every expected value is
// printed by OpenJDK 21 for each pair of 14 doubles (zeros, the signed ones, NaN, the infinities, the extremes, two close values), by the program
// in the "#" lines of tests/unit/fixtures/float/double-compare.txt.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadCore } from '../support/core.mjs';

const { Double } = loadCore();

const view = new DataView(new ArrayBuffer(8));
const doubleOfBits = (hex) => {
  view.setBigUint64(0, BigInt(`0x${hex}`));
  return view.getFloat64(0);
};
const PAIRS = fs.readFileSync(new URL('../fixtures/float/double-compare.txt', import.meta.url), 'utf8').split('\n')
  .filter((line) => line !== '' && !line.startsWith('#')).map((line) => line.split(' '));

test('Double.compare orders doubles as Java for the 196 pairs OpenJDK 21 printed: -0 before 0, NaN after everything and equal to itself', () => {
  assert.equal(PAIRS.length, 196);
  const differing = PAIRS.filter(([a, b, java]) => Double.compare(doubleOfBits(a), doubleOfBits(b)) !== Number(java)).map(([a, b, java]) => `${a} ${b}: ${java}`);
  assert.deepEqual(differing, []);
  // doubles are not rounded: 0.1 and 0.1000000001 differ, where Float.compare says they are one float
  assert.equal(Double.compare(0.1, 0.1000000001), -1);
});

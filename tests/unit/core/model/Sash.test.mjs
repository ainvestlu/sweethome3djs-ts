// Unit tests of the core's Sash (sh3djs/src/core/model/Sash.ts).
// Expected values: Sash.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/Sash.java`), cited SA:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';

const { Sash } = loadCore();

test('Sash(5 floats) keeps the axis, the width and the two angles in that order', () => {
  // SA:41-50 stores (xAxis, yAxis, width, startAngle, endAngle); the values are exact floats but -PI / 2 (defect 336)
  const sash = new Sash(0.25, 0.5, 0.75, 0, Math.fround(-Math.PI / 2));
  assert.equal(sash.getXAxis(), 0.25); // SA:57
  assert.equal(sash.getYAxis(), 0.5); // SA:66
  assert.equal(sash.getWidth(), 0.75); // SA:74
  assert.equal(sash.getStartAngle(), 0); // SA:82
  assert.equal(sash.getEndAngle(), Math.fround(-Math.PI / 2)); // SA:90
});

test('Sash takes the float of each double given (Sash.java:41-50, defect 336)', () => {
  // SA:41-50 stores float xAxis, yAxis, width, startAngle and endAngle (SA:57-90 return them). 0.3 as a float is 0.30000001192092896
  // (OpenJDK 21)
  const f = Math.fround;
  assert.equal(f(0.3), 0.30000001192092896);
  const sash = new Sash(0.3, 1 / 3, 94.4, Math.PI / 2, -Math.PI / 3);
  assert.deepEqual([sash.getXAxis(), sash.getYAxis(), sash.getWidth(), sash.getStartAngle(), sash.getEndAngle()],
    [f(0.3), f(1 / 3), f(94.4), f(Math.PI / 2), f(-Math.PI / 3)]);
});

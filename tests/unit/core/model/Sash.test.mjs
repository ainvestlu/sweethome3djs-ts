// Unit tests of the core's Sash (sh3djs/src/core/model/Sash.ts).
// Expected values: Sash.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/Sash.java`), cited SA:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';

const { Sash } = loadCore();

test('Sash(5 floats) keeps the axis, the width and the two angles in that order', () => {
  // SA:41-50 stores (xAxis, yAxis, width, startAngle, endAngle) as given
  const sash = new Sash(0.25, 0.5, 0.75, 0, -Math.PI / 2);
  assert.equal(sash.getXAxis(), 0.25); // SA:57
  assert.equal(sash.getYAxis(), 0.5); // SA:66
  assert.equal(sash.getWidth(), 0.75); // SA:74
  assert.equal(sash.getStartAngle(), 0); // SA:82
  assert.equal(sash.getEndAngle(), -Math.PI / 2); // SA:90
});

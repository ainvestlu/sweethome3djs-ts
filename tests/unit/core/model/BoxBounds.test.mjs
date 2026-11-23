// Unit tests of the core's BoxBounds constructor (sh3djs/src/core/model/BoxBounds.ts).
// Expected values: BoxBounds.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/BoxBounds.java`), cited BX:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';

const { BoxBounds } = loadCore();

test('BoxBounds(6 floats) keeps the lower and upper corners in the order x, y, z', () => {
  // BX:42-50 stores (xLower, yLower, zLower, xUpper, yUpper, zUpper) as given
  const bounds = new BoxBounds(1, 2, 3, 4, 5, 6);
  assert.equal(bounds.getXLower(), 1); // BX:55
  assert.equal(bounds.getYLower(), 2); // BX:62
  assert.equal(bounds.getZLower(), 3); // BX:69
  assert.equal(bounds.getXUpper(), 4); // BX:76
  assert.equal(bounds.getYUpper(), 5); // BX:83
  assert.equal(bounds.getZUpper(), 6); // BX:90
  // equal bounds have the same values (BX:98)
  assert.equal(bounds.equals(new BoxBounds(1, 2, 3, 4, 5, 6)), true);
  assert.equal(bounds.equals(new BoxBounds(1, 2, 3, 4, 5, 7)), false);
});

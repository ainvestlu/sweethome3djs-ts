// Unit tests of the java.util.Objects bridge of the page, sh3djs/src/core.js ("Various classes of OpenJDK 8 translated to Javascript").
// Expected values: java.util.Objects.checkIndex(int, int) (JDK 9 and later; java.util.ArrayList.get checks its index with it):
// "Returns: index if it is within bounds of the range; Throws: IndexOutOfBoundsException - if the index is out of bounds", with the
// message "Index <index> out of bounds for length <length>" (printed by OpenJDK 21: `Objects.checkIndex(2, 2)`, `(-1, 2)`, `(0, 0)`).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const { Objects } = loadCore();
const outOfBounds = (message) => (e) => e.message === message && e.__classes.includes('java.lang.IndexOutOfBoundsException');

test('Objects.checkIndex returns an index within [0, length) and throws IndexOutOfBoundsException otherwise (java.util.Objects.checkIndex) (defect 29)', () => {
  assert.equal(Objects.checkIndex(1, 2), 1);
  assert.equal(Objects.checkIndex(0, 1), 0);
  assert.throws(() => Objects.checkIndex(2, 2), outOfBounds('Index 2 out of bounds for length 2'));
  assert.throws(() => Objects.checkIndex(-1, 2), outOfBounds('Index -1 out of bounds for length 2'));
  assert.throws(() => Objects.checkIndex(0, 0), outOfBounds('Index 0 out of bounds for length 0'));
});

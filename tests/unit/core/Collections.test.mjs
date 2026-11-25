// Unit tests of the java.util.Collections bridge of the page, sh3djs/src/core.js ("Various classes of OpenJDK 8 translated to Javascript").
// Expected values: java.util.Collections.binarySearch(List<? extends Comparable<? super T>>, T key): "the index of the search key, if
// it is contained in the list; otherwise, (-(insertion point) - 1)"; for a random-access list it runs indexedBinarySearch, which
// compares `list.get(mid).compareTo(key)` with mid = (low + high) >>> 1. The values were printed by OpenJDK 21 for a List<Integer>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const { Collections } = loadCore();
// a java.lang.Integer: compareTo gives -1, 0 or 1
const integer = (value) => ({ value, compareTo(other) { return this.value < other.value ? -1 : (this.value > other.value ? 1 : 0); } });
const list = (...values) => values.map(integer);

test('Collections.binarySearch finds a key or returns -(insertion point) - 1 (java.util.Collections.binarySearch)', () => {
  const tens = list(10, 20, 30);
  for (const [key, index] of [[10, 0], [20, 1], [30, 2], [5, -1], [15, -2], [25, -3], [35, -4]]) {
    assert.equal(Collections.binarySearch(tens, integer(key)), index, `key ${key}`);
  }
  assert.equal(Collections.binarySearch([], integer(7)), -1);
  // equal elements: the one the halving meets first
  assert.equal(Collections.binarySearch(list(10, 20, 20, 20, 30), integer(20)), 2);
  assert.equal(Collections.binarySearch(list(10, 20, 20, 20, 30), integer(25)), -5);
});

test('Collections.binarySearch calls compareTo on the list\'s elements with the key (java.util.Collections.indexedBinarySearch)', () => {
  // the key needs no compareTo of its own: `midVal.compareTo(key)`
  assert.equal(Collections.binarySearch(list(10, 20, 30), { value: 30 }), 2);
  assert.equal(Collections.binarySearch(list(10, 20, 30), { value: 0 }), -1);
});

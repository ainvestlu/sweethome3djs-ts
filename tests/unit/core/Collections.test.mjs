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

// Collections.binarySearch(List<? extends T> list, T key, Comparator<? super T> c) (item 14 of docs/REFACTOR.md's batch-4 list): for a
// random-access list, indexedBinarySearch(list, key, c), which compares `c.compare(list.get(mid), key)`; a null comparator searches by
// the natural order, binarySearch(list, key). Printed by OpenJDK 21 (`java Jdk.java`) for List<Integer>s, each line
// `Collections.binarySearch(List.of(...), key, comparator)`: Comparator.naturalOrder() on [10, 20, 30]: 10 0, 20 1, 30 2, 5 -1, 15 -2, 25 -3, 35 -4;
// on [] 7 -1; on [10, 20, 20, 20, 30]: 20 2, 25 -5; on [20, 20, 20, 20]: 20 1; Comparator.reverseOrder() on [30, 20, 10]: 30 0, 20 1,
// 10 2, 35 -1, 25 -2, 5 -4; a null comparator on [10, 20, 30]: 20 1, 25 -3; the calls of a comparator searching 30 in [10, 20, 30]:
// [20:30, 30:30].
const natural = { compare: (a, b) => (a.value < b.value ? -1 : (a.value > b.value ? 1 : 0)) };
const reverse = { compare: (a, b) => natural.compare(b, a) };

test('Collections.binarySearch with a comparator finds a key or returns -(insertion point) - 1 (java.util.Collections.binarySearch(List, Object, Comparator))', () => {
  const tens = list(10, 20, 30);
  for (const [key, index] of [[10, 0], [20, 1], [30, 2], [5, -1], [15, -2], [25, -3], [35, -4]]) {
    assert.equal(Collections.binarySearch(tens, integer(key), natural), index, `key ${key}`);
  }
  assert.equal(Collections.binarySearch([], integer(7), natural), -1);
  // equal elements: the one the halving meets first
  assert.equal(Collections.binarySearch(list(10, 20, 20, 20, 30), integer(20), natural), 2);
  assert.equal(Collections.binarySearch(list(10, 20, 20, 20, 30), integer(25), natural), -5);
  assert.equal(Collections.binarySearch(list(20, 20, 20, 20), integer(20), natural), 1);
  // the comparator's order, not the elements' own
  const descending = list(30, 20, 10);
  for (const [key, index] of [[30, 0], [20, 1], [10, 2], [35, -1], [25, -2], [5, -4]]) {
    assert.equal(Collections.binarySearch(descending, integer(key), reverse), index, `key ${key}`);
  }
});

test('Collections.binarySearch asks the comparator compare(list element, key), or calls the function it is (java.util.Collections.indexedBinarySearch)', () => {
  const calls = [];
  const recording = { compare: (a, b) => { calls.push(`${a.value}:${b.value}`); return natural.compare(a, b); } };
  assert.equal(Collections.binarySearch(list(10, 20, 30), integer(30), recording), 2);
  assert.deepEqual(calls, ['20:30', '30:30']);
  // a comparator of the core may be a function (a converted lambda), called the same way
  const functionCalls = [];
  const comparator = (a, b) => { functionCalls.push(`${a.value}:${b.value}`); return natural.compare(a, b); };
  assert.equal(Collections.binarySearch(list(10, 20, 30), integer(30), comparator), 2);
  assert.deepEqual(functionCalls, ['20:30', '30:30']);
});

test('Collections.binarySearch with a null comparator searches by the elements\' compareTo (java.util.Collections.binarySearch: c == null)', () => {
  assert.equal(Collections.binarySearch(list(10, 20, 30), integer(20), null), 1);
  assert.equal(Collections.binarySearch(list(10, 20, 30), integer(25), null), -3);
});

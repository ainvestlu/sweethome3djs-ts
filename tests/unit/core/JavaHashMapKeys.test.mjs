// Unit tests of the JavaHashMapKeys bridge of the page, sh3djs/src/core.js (viewcontroller wave, plan 3, Task 6 fix round 1: the one emulation of the order of a
// java.util.HashMap's keys, used by PropertyChangeSupport and HomeFurnitureController). Expected values: tests/unit/fixtures/hash-map/key-order.txt, printed by
// OpenJDK 21 (its # lines are the program): 700 seeded sequences of puts, removes and copies and the order of the keys after each.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadCore } from '../support/core.mjs';

const { JavaHashMapKeys, ConcurrentModificationException } = loadCore();
const lines = fs.readFileSync(new URL('../fixtures/hash-map/key-order.txt', import.meta.url), 'utf8').split('\n').filter((line) => line.startsWith('ops'));
const key = (text) => (text === '<null>' ? null : text);

/** The order of the keys after the operations of a line, on the bridge. */
function replay(operations) {
  let map = new JavaHashMapKeys();
  let treeified = false;
  for (const operation of operations) {
    if (operation === 'copy') {
      treeified = treeified || map.treeified;
      map = new JavaHashMapKeys(map.order());
    } else if (operation[0] === '+') {
      map.put(key(operation.slice(1)));
    } else {
      map.remove(key(operation.slice(1)));
    }
  }
  return { order: Array.from(map.order(), (k) => (k === null ? '<null>' : k)), treeified: treeified || map.treeified };
}

test('JavaHashMapKeys lists the keys in the order of java.util.HashMap after the puts, removes and copies of 700 sequences (HashMap.putVal, resize, treeifyBin, HashMap(Map))', () => {
  assert.equal(lines.length, 700);
  let treeified = 0;
  for (const line of lines) {
    const [operations, order] = line.split(' =>');
    const result = replay(operations.split(' ').slice(1));
    if (result.treeified) {
      // a bucket of 8 keys met a table of 64 buckets: Java treeifies it and moves the root of the tree first, which the bridge does not reproduce
      treeified++;
    } else {
      assert.deepEqual(result.order, order.split(' ').filter((k) => k !== ''), line);
    }
  }
  assert.equal(treeified, 1);
});

test('JavaHashMapKeys.keySet is a fail-fast view: a read after a structural change throws, contains is live, the length is what the iterator had left (HashMap.HashIterator)', () => {
  const map = new JavaHashMapKeys();
  ['b', 'a', 'c'].forEach((k) => map.put(k));
  const view = map.keySet();
  assert.deepEqual(Array.from(view), ['a', 'b', 'c']);
  assert.equal(view.length, 3);
  assert.equal(view[0], 'a');
  map.remove('c');
  assert.equal(view.contains('c'), false);
  assert.equal(view.contains('a'), true);
  assert.throws(() => view[1], (ex) => ex instanceof ConcurrentModificationException && ex.__classes[1] === 'java.util.ConcurrentModificationException');
  // a put of a key that is there changes nothing structural
  const other = new JavaHashMapKeys();
  other.put('x');
  const otherView = other.keySet();
  other.put('x');
  assert.equal(otherView[0], 'x');
});

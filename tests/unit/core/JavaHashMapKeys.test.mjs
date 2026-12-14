// Unit tests of the HashMapKeys bridge of the page, sh3djs/src/bridges/HashMapKeys.ts (viewcontroller wave, plan 3, Task 6 fix round 1: the one emulation of the order of a
// java.util.HashMap's keys, used by PropertyChangeSupport and HomeFurnitureController). Expected values: tests/unit/fixtures/hash-map/key-order.txt, printed by
// OpenJDK 21 (its # lines are the program): 700 seeded sequences of puts, removes and copies and the order of the keys after each.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadCore, plain } from '../support/core.mjs';

const { HashMapKeys, HashMapKeySet, ConcurrentModificationError, NoSuchElementError } = loadCore();
const lines = fs.readFileSync(new URL('../fixtures/hash-map/key-order.txt', import.meta.url), 'utf8').split('\n').filter((line) => line.startsWith('ops'));
// null is <null>, the empty string <empty>, N NUL characters <nulN> (the keys that all hash to 0)
const key = (text) => (text === '<null>' ? null : text === '<empty>' ? '' : /^<nul\d+>$/.test(text) ? '\0'.repeat(Number(text.slice(4, -1))) : text);
const text = (k) => (k === null ? '<null>' : k === '' ? '<empty>' : k[0] === '\0' ? `<nul${k.length}>` : k);

/** The order of the keys after the operations of a line, on the bridge. */
function replay(operations) {
  let map = new HashMapKeys();
  for (const operation of operations) {
    if (operation === 'copy') {
      map = new HashMapKeys(map.order());
    } else if (operation[0] === '+') {
      map.put(key(operation.slice(1)));
    } else {
      map.remove(key(operation.slice(1)));
    }
  }
  return Array.from(map.order(), text);
}

test('HashMapKeys lists the keys in the order of java.util.HashMap after the puts, removes and copies of 2300 sequences, trees included (HashMap.putVal, resize, treeifyBin, TreeNode, HashMap(Map))', () => {
  assert.equal(lines.length, 2300);
  for (const line of lines) {
    const [operations, order] = line.split(' =>');
    assert.deepEqual(replay(operations.split(' ').slice(1)), order.split(' ').filter((k) => k !== ''), line);
  }
});

test('HashMapKeys.orderOf lists the keys put one by one in a new HashMap, as the sequences of the fixture that only put (HashMap.putVal)', () => {
  const putOnly = lines.map((line) => line.split(' =>')).filter(([operations]) => operations.split(' ').slice(1).every((operation) => operation[0] === '+'));
  assert.ok(putOnly.length >= 50, `${putOnly.length} sequences that only put`);
  for (const [operations, order] of putOnly) {
    assert.deepEqual(Array.from(HashMapKeys.orderOf(operations.split(' ').slice(1).map((operation) => key(operation.slice(1)))), text), order.split(' ').filter((k) => k !== ''), operations);
  }
});

test('HashMapKeys.keySet is a fail-fast live set: next after a structural change throws, contains, size and toArray read the map as it is, hasNext does not look again (HashMap.KeySet, HashIterator)', () => {
  const map = new HashMapKeys();
  ['b', 'a', 'c'].forEach((k) => map.put(k));
  const set = map.keySet();
  assert.deepEqual(plain(set.toArray()), ['a', 'b', 'c']);
  assert.equal(set.size(), 3);
  const iterator = set.iterator();
  assert.equal(iterator.next(), 'a');
  map.remove('c');
  assert.equal(set.contains('c'), false);
  assert.equal(set.contains('a'), true);
  assert.equal(set.size(), 2);
  assert.equal(set.isEmpty(), false);
  assert.deepEqual(plain(set.toArray()), ['a', 'b']);
  assert.equal(iterator.hasNext(), true);
  assert.throws(() => iterator.next(), (ex) => ex instanceof ConcurrentModificationError && ex.__classes[1] === 'java.util.ConcurrentModificationException');
  // a put of a key that is there changes nothing structural
  const other = new HashMapKeys();
  other.put('x');
  const otherIterator = other.keySet().iterator();
  other.put('x');
  assert.equal(otherIterator.next(), 'x');
  assert.throws(() => otherIterator.next(), (ex) => ex instanceof NoSuchElementError && ex.__classes[1] === 'java.util.NoSuchElementException' && ex.message === '');
  // a set of fixed keys never changes
  const fixed = HashMapKeySet.of(['p', null]);
  assert.deepEqual(plain(fixed.toArray()), ['p', null]);
  assert.equal(fixed.contains(null), true);
  assert.equal(fixed.contains('q'), false);
  assert.equal(fixed.size(), 2);
  assert.equal(HashMapKeySet.of([]).isEmpty(), true);
});

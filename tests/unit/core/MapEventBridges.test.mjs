// The map, event, time and collation bridges are plain globals of the page (page-code wave, plan 3, ruling P3-A, Task 5): HashMapKeys, HashMapKeySet, EventObject,
// PropertyChangeEvent, PropertyChangeListenerProxy, PropertyChangeSupport, TimeZone and Collator, made by sh3djs/src/bridges/*.ts. JavaHashMapKeys, JavaKeySet and
// JavaKeyIterator, the names they had in src/core.js, are gone, and so is whatever a bridge keeps private.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const page = loadCore();
const read = (name) => Reflect.get(page, name);

test('the map, event, time and collation bridges are globals of the page', () => {
  for (const name of ['HashMapKeys', 'HashMapKeySet', 'EventObject', 'PropertyChangeEvent', 'PropertyChangeListenerProxy', 'PropertyChangeSupport', 'TimeZone']) {
    assert.equal(typeof read(name), 'function', name);
  }
  assert.equal(typeof read('Collator'), 'object');
  assert.deepEqual(['of'].filter((member) => typeof read('HashMapKeySet')[member] !== 'function'), []);
  assert.deepEqual(['orderOf'].filter((member) => typeof read('HashMapKeys')[member] !== 'function'), []);
  assert.deepEqual(['getTimeZone'].filter((member) => typeof read('TimeZone')[member] !== 'function'), []);
  assert.deepEqual(['getInstance'].filter((member) => typeof read('Collator')[member] !== 'function'), []);
});

test('JavaHashMapKeys, JavaKeySet and JavaKeyIterator no longer exist, and nothing private of a bridge is a global', () => {
  for (const name of ['JavaHashMapKeys', 'JavaKeySet', 'JavaKeyIterator', 'HashMapKeyIterator', 'JAVA_IDS', 'javaIds', 'getZoneFormat', 'parseCustomTimeZone', 'getUTCTime',
    'intlCollators', 'compareAt', 'IDENTICAL', 'SENSITIVITIES', 'StringCollationKey', 'hash', 'node', 'direction', 'rotateLeft', 'rotateRight', 'balanceInsertion',
    'balanceDeletion', 'untreeify', 'extract']) {
    assert.equal(read(name), undefined, name);
  }
  for (const [holder, name] of [['Collator', 'intlCollators'], ['Collator', 'compareAt'], ['Collator', 'CollationKey'], ['Collator', 'StringCollationKey'],
    ['Collator', 'SENSITIVITIES']]) {
    assert.equal(Reflect.get(read(holder), name), undefined, `${holder}.${name}`);
  }
  assert.equal(typeof read('Collator').PRIMARY, 'number');
});

// Unit tests of the core's CollectionEvent constructors (sh3djs/src/core/model/CollectionEvent.ts).
// Expected values: CollectionEvent.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/CollectionEvent.java`), cited CE:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';

const { CollectionEvent } = loadCore();
const { Type } = CollectionEvent;

test('CollectionEvent(Object, item, Type) has the index -1', () => {
  // CE:45-47: this(source, item, -1, type); CE:56-61 stores item, index and type; getters CE:66, 73, 80
  const source = {};
  const item = { name: 'item' };
  const event = new CollectionEvent(source, item, Type.ADD);
  assert.equal(event.getSource(), source);
  assert.equal(event.getItem(), item);
  assert.equal(event.getIndex(), -1);
  assert.equal(event.getType(), Type.ADD);
});

test('CollectionEvent(Object, item, int, Type) keeps the index', () => {
  // CE:56-61
  const source = {};
  const item = { name: 'item' };
  const event = new CollectionEvent(source, item, 3, Type.DELETE);
  assert.equal(event.getSource(), source);
  assert.equal(event.getItem(), item);
  assert.equal(event.getIndex(), 3);
  assert.equal(event.getType(), Type.DELETE);
  // an index of 0 is an index, not a missing argument
  assert.equal(new CollectionEvent(source, item, 0, Type.ADD).getIndex(), 0);
});

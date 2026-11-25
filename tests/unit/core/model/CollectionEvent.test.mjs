// Unit tests of the core's CollectionEvent constructors (sh3djs/src/core/model/CollectionEvent.ts).
// Expected values: CollectionEvent.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/CollectionEvent.java`), cited CE:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';

const page = loadCore();
const { CollectionEvent } = page;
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

// Defect 18 (docs/FORK.md): java.util.EventObject(Object) (OpenJDK 8, the superclass of CE:29) begins
// `if (source == null) throw new IllegalArgumentException("null source");`, so both shapes refuse a null source at super(source)
// (CE:57; CE:46 delegates to it).
test('CollectionEvent(Object, item, Type) and CollectionEvent(Object, item, int, Type) refuse a null source (CE:57 super(source), java.util.EventObject: IllegalArgumentException "null source") (defect 18)', () => {
  const refused = (e) => e instanceof page.IllegalArgumentException && e.message === 'null source';
  assert.throws(() => new CollectionEvent(null, { name: 'item' }, Type.ADD), refused);
  assert.throws(() => new CollectionEvent(null, { name: 'item' }, 2, Type.DELETE), refused);
});

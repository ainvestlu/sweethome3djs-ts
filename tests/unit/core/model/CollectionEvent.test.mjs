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

// Review Focus 4: null where Java takes an object (the item T, the Type enum), each shape (CE:45, 56: stored as given, CE:58-60)
test('CollectionEvent(Object, item, Type) keeps a null item and a null type (CE:45-47, CE:58-60)', () => {
  const source = {};
  const noItem = new CollectionEvent(source, null, Type.ADD);
  assert.equal(noItem.getItem(), null);
  assert.equal(noItem.getIndex(), -1);
  assert.equal(noItem.getType(), Type.ADD);
  const item = { name: 'item' };
  const noType = new CollectionEvent(source, item, null);
  assert.equal(noType.getSource(), source);
  assert.equal(noType.getItem(), item);
  assert.equal(noType.getIndex(), -1);
  assert.equal(noType.getType(), null);
});

test('CollectionEvent(Object, item, int, Type) keeps a null item and a null type (CE:56-61)', () => {
  const source = {};
  const noItem = new CollectionEvent(source, null, 4, Type.DELETE);
  assert.equal(noItem.getItem(), null);
  assert.equal(noItem.getIndex(), 4);
  assert.equal(noItem.getType(), Type.DELETE);
  const item = { name: 'item' };
  const noType = new CollectionEvent(source, item, 4, null);
  assert.equal(noType.getItem(), item);
  assert.equal(noType.getIndex(), 4);
  assert.equal(noType.getType(), null);
});

test('CollectionEvent.Type lists ADD and DELETE in the Java order (CE:33)', () => {
  assert.deepEqual([Type.ADD, Type.DELETE], [0, 1]);
  assert.deepEqual([Type[0], Type[1]], ['ADD', 'DELETE']);
});

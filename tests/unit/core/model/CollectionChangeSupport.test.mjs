// Unit tests of the core's CollectionChangeSupport (sh3djs/src/core/model/CollectionChangeSupport.ts) against the Java it was
// converted from. Expected values: CollectionChangeSupport.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/CollectionChangeSupport.java`), cited CCS:<line>.
//
// These tests settle two calls the signature audit could not decide from the types (docs/AUDIT.md, "Unverified calls"): the
// item is of the generic type T (any in the TS), so the audit cannot tell which branch of fireCollectionChanged's dispatcher,
// or of CollectionEvent's constructor, the two calls inside the class reach.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';

const page = loadCore();
const { CollectionChangeSupport, CollectionEvent } = page;

function recorder(support) {
  const events = [];
  support.addCollectionListener((event) => events.push(event));
  return events;
}

test('fireCollectionChanged(item, type) fires the event of index -1 (CCS:64-66, fireCollectionChanged(item, -1, type))', () => {
  // CCS:65 calls the 3-argument shape with -1; CCS:75-87 builds the event (source, item, index, type) for each listener
  const source = { name: 'the source' };
  const support = new CollectionChangeSupport(source);
  const events = recorder(support);
  const item = { name: 'an item' };
  support.fireCollectionChanged(item, CollectionEvent.Type.ADD);
  support.fireCollectionChanged(item, CollectionEvent.Type.DELETE);
  assert.equal(events.length, 2);
  assert.equal(events[0].getSource(), source);
  assert.equal(events[0].getItem(), item);
  assert.equal(events[0].getIndex(), -1);
  assert.equal(events[0].getType(), CollectionEvent.Type.ADD);
  assert.equal(events[1].getIndex(), -1);
  assert.equal(events[1].getType(), CollectionEvent.Type.DELETE);
});

test('fireCollectionChanged(item, index, type) builds CollectionEvent(source, item, index, type) (CCS:75-87)', () => {
  // CCS:78: new CollectionEvent<T>(this.source, item, index, eventType), whatever the item: an object, a string or a number
  const source = { name: 'the source' };
  const support = new CollectionChangeSupport(source);
  const events = recorder(support);
  const object = { name: 'an item' };
  for (const item of [object, 'a name', 7]) {
    support.fireCollectionChanged(item, 3, CollectionEvent.Type.ADD);
  }
  assert.deepEqual(events.map((e) => [e.getSource(), e.getItem(), e.getIndex(), e.getType()]), [
    [source, object, 3, CollectionEvent.Type.ADD],
    [source, 'a name', 3, CollectionEvent.Type.ADD],
    [source, 7, 3, CollectionEvent.Type.ADD],
  ]);
});

// Defect 18 (docs/FORK.md): CCS:38-41 keeps any source, null included, but CCS:78 builds a CollectionEvent with it, and
// java.util.EventObject(Object) (OpenJDK 8, CollectionEvent's superclass) begins
// `if (source == null) throw new IllegalArgumentException("null source");`. With no listener no event is built (CCS:77).
test('a support of null source fires nothing without listener and refuses to build the event with one (CCS:77-78, java.util.EventObject: IllegalArgumentException "null source") (defect 18)', () => {
  const support = new CollectionChangeSupport(null);
  support.fireCollectionChanged({ name: 'an item' }, CollectionEvent.Type.ADD);
  support.fireCollectionChanged({ name: 'an item' }, 0, CollectionEvent.Type.ADD);
  const events = recorder(support);
  const refused = (e) => e instanceof page.IllegalArgumentException && e.message === 'null source';
  assert.throws(() => support.fireCollectionChanged({ name: 'an item' }, CollectionEvent.Type.ADD), refused);
  assert.throws(() => support.fireCollectionChanged({ name: 'an item' }, 0, CollectionEvent.Type.DELETE), refused);
  assert.equal(events.length, 0);
});

// Review Focus 4: null where Java takes an object (the item T, the Type enum), each fireCollectionChanged shape
test('fireCollectionChanged(item, type) passes a null item or a null type on (CCS:64-66, CCS:78)', () => {
  const source = { name: 'the source' };
  const support = new CollectionChangeSupport(source);
  const events = recorder(support);
  const item = { name: 'an item' };
  support.fireCollectionChanged(null, CollectionEvent.Type.ADD);
  support.fireCollectionChanged(item, null);
  assert.deepEqual(events.map((e) => [e.getSource(), e.getItem(), e.getIndex(), e.getType()]), [
    [source, null, -1, CollectionEvent.Type.ADD],
    [source, item, -1, null],
  ]);
});

test('fireCollectionChanged(item, index, type) passes a null item or a null type on (CCS:75-78)', () => {
  const source = { name: 'the source' };
  const support = new CollectionChangeSupport(source);
  const events = recorder(support);
  const item = { name: 'an item' };
  support.fireCollectionChanged(null, 2, CollectionEvent.Type.DELETE);
  support.fireCollectionChanged(item, 2, null);
  assert.deepEqual(events.map((e) => [e.getSource(), e.getItem(), e.getIndex(), e.getType()]), [
    [source, null, 2, CollectionEvent.Type.DELETE],
    [source, item, 2, null],
  ]);
});

test('each listener added is notified, in the order added, with the same event (CCS:47-49, 81-85)', () => {
  const support = new CollectionChangeSupport({});
  const calls = [];
  const first = (event) => calls.push(['first', event]);
  const second = (event) => calls.push(['second', event]);
  support.addCollectionListener(first);
  support.addCollectionListener(second);
  // a List keeps duplicates (CCS:48, ArrayList.add): a listener added twice is notified twice
  support.addCollectionListener(first);
  support.fireCollectionChanged('x', CollectionEvent.Type.ADD);
  assert.deepEqual(calls.map(([name]) => name), ['first', 'second', 'first']);
  assert.equal(calls[0][1], calls[1][1]);
  assert.equal(calls[1][1], calls[2][1]);
});

test('removeCollectionListener removes the first occurrence and ignores a listener not added (CCS:51-57, ArrayList.remove(Object))', () => {
  const support = new CollectionChangeSupport({});
  const calls = [];
  const first = () => calls.push('first');
  const second = () => calls.push('second');
  support.addCollectionListener(first);
  support.addCollectionListener(second);
  support.addCollectionListener(first);
  support.removeCollectionListener(() => calls.push('never added'));
  support.fireCollectionChanged('x', CollectionEvent.Type.ADD);
  assert.deepEqual(calls, ['first', 'second', 'first']);
  calls.length = 0;
  support.removeCollectionListener(first);
  support.fireCollectionChanged('x', CollectionEvent.Type.ADD);
  assert.deepEqual(calls, ['second', 'first']);
  calls.length = 0;
  support.removeCollectionListener(first);
  support.removeCollectionListener(second);
  support.removeCollectionListener(second);
  support.fireCollectionChanged('x', CollectionEvent.Type.ADD);
  assert.deepEqual(calls, []);
});

test('a listener that changes the listeners during a fire does not change who this fire notifies (CCS:79-85, a copy)', () => {
  const support = new CollectionChangeSupport({});
  const calls = [];
  const late = () => calls.push('late');
  const second = () => calls.push('second');
  const first = () => {
    calls.push('first');
    support.removeCollectionListener(second);
    support.addCollectionListener(late);
  };
  support.addCollectionListener(first);
  support.addCollectionListener(second);
  support.fireCollectionChanged('x', CollectionEvent.Type.ADD);
  assert.deepEqual(calls, ['first', 'second']);
  calls.length = 0;
  support.removeCollectionListener(first);
  support.fireCollectionChanged('x', 0, CollectionEvent.Type.DELETE);
  assert.deepEqual(calls, ['late']);
});

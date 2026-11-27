// Unit tests of the core's CollectionChangeSupport (sh3djs/src/core/model/CollectionChangeSupport.ts) against the Java it was
// converted from. Expected values: CollectionChangeSupport.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/CollectionChangeSupport.java`), cited CCS:<line>.
//
// These tests settle two calls the signature audit could not decide from the types (docs/AUDIT.md, "Unverified calls"): the
// item is of the generic type T (any in the TS), so the audit cannot tell which branch of fireCollectionChanged's dispatcher,
// or of CollectionEvent's constructor, the two calls inside the class reach.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore } from '../../support/core.mjs';

const page = loadCore();
const { CollectionChangeSupport, CollectionEvent } = page;
const PageTypeError = vm.runInContext('TypeError', page); // the page's TypeError (its own realm): Java's NullPointerException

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

// Review Focus 4: a null listener. CCS:47-49 adds it as given (ArrayList.add keeps null); CCS:83-84 then calls
// listener.collectionChanged(event) on it: a NullPointerException, after the listeners before it ran (OpenJDK 21, with
// CollectionChangeSupport.java at bb90e71: "Cannot invoke "com.eteks.sweethome3d.model.CollectionListener.collectionChanged(
// com.eteks.sweethome3d.model.CollectionEvent)" because "listener" is null", the local's name as javac -g keeps it).
// CCS:55-57 ArrayList.remove(Object) removes the first null, and ignores null when none was added.
const nullListener = (e) => e instanceof PageTypeError && e.message === 'Cannot invoke '
  + '"com.eteks.sweethome3d.model.CollectionListener.collectionChanged(com.eteks.sweethome3d.model.CollectionEvent)" because "listener" is null';

test('addCollectionListener(null) keeps the null, and a fire then throws a NullPointerException after the listeners before it (CCS:47-49, 83-84)', () => {
  const support = new CollectionChangeSupport({});
  const calls = [];
  support.addCollectionListener(() => calls.push('before'));
  support.addCollectionListener(null);
  support.addCollectionListener(() => calls.push('after'));
  assert.throws(() => support.fireCollectionChanged('x', CollectionEvent.Type.ADD), nullListener);
  assert.deepEqual(calls, ['before']);
  assert.throws(() => support.fireCollectionChanged('x', 2, CollectionEvent.Type.DELETE), nullListener);
  assert.deepEqual(calls, ['before', 'before']);
});

test('removeCollectionListener(null) removes the first null added and ignores null when none is left (CCS:55-57, ArrayList.remove(Object))', () => {
  const support = new CollectionChangeSupport({});
  const calls = [];
  support.removeCollectionListener(null); // none added: ignored
  support.addCollectionListener(null);
  support.addCollectionListener(() => calls.push('listener'));
  support.addCollectionListener(null);
  support.removeCollectionListener(null);
  // the first null is gone: the listener runs, then the second null throws
  assert.throws(() => support.fireCollectionChanged('x', CollectionEvent.Type.ADD), nullListener);
  assert.deepEqual(calls, ['listener']);
  support.removeCollectionListener(null);
  support.removeCollectionListener(null);
  support.fireCollectionChanged('x', CollectionEvent.Type.ADD);
  assert.deepEqual(calls, ['listener', 'listener']);
});

test('an undefined listener is added and removed as a null one: a JS undefined has no Java counterpart (CCS:47-49, 55-57) (item 24)', () => {
  // No Java call passes undefined; the core reads it as Java's null (`== null`), so it is kept as a null listener (the next fire
  // throws a NullPointerException) and removeCollectionListener(undefined) takes out the first null. No behaviour change: pinned.
  const support = new CollectionChangeSupport({});
  const calls = [];
  support.addCollectionListener(undefined);
  support.addCollectionListener(() => calls.push('listener'));
  assert.throws(() => support.fireCollectionChanged('x', CollectionEvent.Type.ADD), nullListener);
  assert.deepEqual(calls, []);
  support.addCollectionListener(null);
  support.removeCollectionListener(undefined);
  // the first null went (the one added as undefined): the listener runs, then the null added after it throws
  assert.throws(() => support.fireCollectionChanged('x', CollectionEvent.Type.ADD), nullListener);
  assert.deepEqual(calls, ['listener']);
  support.removeCollectionListener(undefined);
  support.fireCollectionChanged('x', CollectionEvent.Type.ADD);
  assert.deepEqual(calls, ['listener', 'listener']);
});

// Review Focus 3: a listener given as an object, Java's CollectionListener implemented by a class (page code passes one, the
// core's subclasses hand theirs on). CCS:47-49 adds the object itself to the list and CCS:55-57 ArrayList.remove(Object) takes out
// its first occurrence, or nothing when the list does not hold it; CCS:83-84 calls listener.collectionChanged(event) on each
// occurrence, in the list's order. The support keeps one function per object while it is added, counted per addition (the
// registry TexturesCatalog held until plan 2, docs/FORK.md defect 28).
test('a listener object is told through its collectionChanged method, with itself as this (CCS:47-49, 83-84)', () => {
  const support = new CollectionChangeSupport({});
  const calls = [];
  const listener = { collectionChanged(event) { calls.push([this, event.getItem(), event.getIndex()]); } };
  support.addCollectionListener(listener);
  support.fireCollectionChanged('x', 4, CollectionEvent.Type.ADD);
  assert.deepEqual(calls, [[listener, 'x', 4]]);
});

test('a listener object added twice and removed once is still told once of each event (CCS:47-49, 55-57, ArrayList.remove(Object))', () => {
  const support = new CollectionChangeSupport({});
  let count = 0;
  const listener = { collectionChanged() { count++; } };
  support.addCollectionListener(listener);
  support.addCollectionListener(listener);
  support.fireCollectionChanged('x', CollectionEvent.Type.ADD);
  assert.equal(count, 2); // the list holds it twice
  support.removeCollectionListener(listener); // its first occurrence
  support.fireCollectionChanged('x', CollectionEvent.Type.ADD);
  assert.equal(count, 3);
});

test('a listener object added twice and removed twice is told nothing more, and a third removal is ignored (CCS:55-57)', () => {
  const support = new CollectionChangeSupport({});
  let count = 0;
  const listener = { collectionChanged() { count++; } };
  support.addCollectionListener(listener);
  support.addCollectionListener(listener);
  support.removeCollectionListener(listener);
  support.removeCollectionListener(listener);
  support.removeCollectionListener(listener); // no longer held: ignored
  support.fireCollectionChanged('x', CollectionEvent.Type.ADD);
  assert.equal(count, 0);
  // added again after its last removal, it is told again, once
  support.addCollectionListener(listener);
  support.fireCollectionChanged('x', CollectionEvent.Type.ADD);
  assert.equal(count, 1);
});

test('removing a listener object never added is ignored, and leaves the others, a null one included, in place (CCS:55-57)', () => {
  const support = new CollectionChangeSupport({});
  const calls = [];
  support.addCollectionListener({ collectionChanged() { calls.push('object'); } });
  support.addCollectionListener(() => calls.push('function'));
  support.removeCollectionListener({ collectionChanged() { calls.push('never added'); } });
  support.fireCollectionChanged('x', CollectionEvent.Type.ADD);
  assert.deepEqual(calls, ['object', 'function']);
  support.addCollectionListener(null);
  support.removeCollectionListener({ collectionChanged() {} });
  assert.throws(() => support.fireCollectionChanged('x', CollectionEvent.Type.ADD), nullListener);
});

test('functions and listener objects mixed are told in the order added, and removing one keeps the others\' order (CCS:47-49, 55-57, 81-85)', () => {
  const support = new CollectionChangeSupport({});
  const calls = [];
  const first = { collectionChanged() { calls.push('first object'); } };
  const second = () => calls.push('second function');
  const third = { collectionChanged() { calls.push('third object'); } };
  support.addCollectionListener(first);
  support.addCollectionListener(second);
  support.addCollectionListener(third);
  support.addCollectionListener(first);
  support.fireCollectionChanged('x', CollectionEvent.Type.ADD);
  assert.deepEqual(calls, ['first object', 'second function', 'third object', 'first object']);
  calls.length = 0;
  support.removeCollectionListener(first); // its first occurrence, at the head
  support.fireCollectionChanged('x', CollectionEvent.Type.ADD);
  assert.deepEqual(calls, ['second function', 'third object', 'first object']);
  calls.length = 0;
  support.removeCollectionListener(third);
  support.removeCollectionListener(second);
  support.fireCollectionChanged('x', CollectionEvent.Type.ADD);
  assert.deepEqual(calls, ['first object']);
});

test('a null listener among listener objects throws at the next event, after the listeners before it (CCS:47-49, 83-84)', () => {
  const support = new CollectionChangeSupport({});
  const calls = [];
  support.addCollectionListener({ collectionChanged() { calls.push('before'); } });
  support.addCollectionListener(null);
  support.addCollectionListener({ collectionChanged() { calls.push('after'); } });
  assert.throws(() => support.fireCollectionChanged('x', 1, CollectionEvent.Type.ADD), nullListener);
  assert.deepEqual(calls, ['before']);
  support.removeCollectionListener(null);
  support.fireCollectionChanged('x', 1, CollectionEvent.Type.ADD);
  assert.deepEqual(calls, ['before', 'before', 'after']);
});

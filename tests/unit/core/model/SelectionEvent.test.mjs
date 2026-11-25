// Unit tests of the core's SelectionEvent constructors (sh3djs/src/core/model/SelectionEvent.ts).
// Expected values: SelectionEvent.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/SelectionEvent.java`), cited SE:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray, plain } from '../../support/core.mjs';

const page = loadCore();
const { SelectionEvent } = page;

test('SelectionEvent(Object, List) has no old selection', () => {
  // SE:36-38: this(source, null, selectedItems); SE:44-48 stores both lists; getters SE:54, 61
  const source = {};
  const selected = pageArray(page, ['a', 'b']);
  const event = new SelectionEvent(source, selected);
  assert.equal(event.getSource(), source);
  assert.equal(event.getOldSelectedItems(), null);
  assert.deepEqual(plain(event.getSelectedItems()), ['a', 'b']);
});

test('SelectionEvent(Object, List, List) keeps the old and the new selection', () => {
  // SE:44-48
  const source = {};
  const event = new SelectionEvent(source, pageArray(page, ['a']), pageArray(page, ['b', 'c']));
  assert.equal(event.getSource(), source);
  assert.deepEqual(plain(event.getOldSelectedItems()), ['a']);
  assert.deepEqual(plain(event.getSelectedItems()), ['b', 'c']);
});

// Defect 18 (docs/FORK.md): java.util.EventObject(Object) (OpenJDK 8, the superclass of SE:29) begins
// `if (source == null) throw new IllegalArgumentException("null source");`, so both shapes refuse a null source at super(source)
// (SE:45; SE:37 delegates to it).
test('SelectionEvent(Object, List) and SelectionEvent(Object, List, List) refuse a null source (SE:45 super(source), java.util.EventObject: IllegalArgumentException "null source") (defect 18)', () => {
  const refused = (e) => e instanceof page.IllegalArgumentException && e.message === 'null source';
  assert.throws(() => new SelectionEvent(null, pageArray(page, ['a'])), refused);
  assert.throws(() => new SelectionEvent(null, pageArray(page, ['a']), pageArray(page, ['b'])), refused);
});

// Review Focus 4: null where Java takes a List (SE:36, 44: both lists are plain object parameters, stored as given, SE:46-47)
test('SelectionEvent(Object, List) keeps a null selection (SE:36-38, SE:46-47)', () => {
  const source = {};
  const event = new SelectionEvent(source, null);
  assert.equal(event.getSource(), source);
  assert.equal(event.getOldSelectedItems(), null);
  assert.equal(event.getSelectedItems(), null);
});

test('SelectionEvent(Object, List, List) keeps a null old selection, a null selection, or both (SE:44-48)', () => {
  const source = {};
  const noOld = new SelectionEvent(source, null, pageArray(page, ['b']));
  assert.equal(noOld.getOldSelectedItems(), null);
  assert.deepEqual(plain(noOld.getSelectedItems()), ['b']);
  const noNew = new SelectionEvent(source, pageArray(page, ['a']), null);
  assert.deepEqual(plain(noNew.getOldSelectedItems()), ['a']);
  assert.equal(noNew.getSelectedItems(), null);
  const neither = new SelectionEvent(source, null, null);
  assert.equal(neither.getOldSelectedItems(), null);
  assert.equal(neither.getSelectedItems(), null);
});

test('SelectionEvent keeps the lists themselves, not copies (SE:46-47, getters SE:54-56, 61-63)', () => {
  const old = pageArray(page, ['a']);
  const selected = pageArray(page, ['b']);
  const event = new SelectionEvent({}, old, selected);
  assert.equal(event.getOldSelectedItems(), old);
  assert.equal(event.getSelectedItems(), selected);
  assert.equal(new SelectionEvent({}, selected).getSelectedItems(), selected);
});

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

// ComboBoxModel (sh3djs/src/ui/ComboBoxModel.ts: which value a combo box selects; the page-code wave, plan 6, Task 9, ruling P6-B), against the base's toolkit.js
// (git show 78d70cf7:sh3djs/src/toolkit.js): `JSComboBox.areValuesEqual` (:1615, equal JSON text) and `setSelectedItem` (:1522: a value that is not available is none, and a combo box
// that is not nullable takes its first value instead of none).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const { ComboBoxModel } = loadCore({ stubs: ['blob'] });

test('two values are equal when their JSON text is: records by their content, a number is not its text', () => {
  assert.equal(ComboBoxModel.areEqual({ a: 1, b: [2] }, { a: 1, b: [2] }), true);
  assert.equal(ComboBoxModel.areEqual({ a: 1 }, { a: 2 }), false);
  assert.equal(ComboBoxModel.areEqual(1, '1'), false);
  assert.equal(ComboBoxModel.areEqual(null, null), true);
  // JSON has no text for undefined: it equals only itself
  assert.equal(ComboBoxModel.areEqual(undefined, undefined), true);
  assert.equal(ComboBoxModel.areEqual(undefined, null), false);
});

test('a requested value selects the available value equal to it; else none, or the first value when the combo box is not nullable', () => {
  const values = [{ start: 0 }, { start: 1 }, 'x'];
  // the available value is the one selected, not the value equal to it
  const requested = { start: 1 };
  assert.equal(ComboBoxModel.select(values, false, requested), values[1]);
  assert.equal(ComboBoxModel.select(values, true, 'x'), 'x');
  // not available: none, or the first value
  assert.equal(ComboBoxModel.select(values, true, 'y'), null);
  assert.equal(ComboBoxModel.select(values, false, 'y'), values[0]);
  // no value asked
  assert.equal(ComboBoxModel.select(values, true, undefined), null);
  assert.equal(ComboBoxModel.select(values, false, undefined), values[0]);
  assert.equal(ComboBoxModel.select(values, false, null), values[0]);
  // a null that is available in a nullable combo box is selected
  assert.equal(ComboBoxModel.select([null, 'x'], true, null), null);
  // a combo box that is not nullable never selects none, even when none is available: its first value
  assert.equal(ComboBoxModel.select(['x', null], false, null), 'x');
});

test('a selection panel opens at the click, pushed up against the window\'s bottom edge when it would go below it', () => {
  assert.equal(ComboBoxModel.panelTop(50, 100, 700), 50);
  // it just fits
  assert.equal(ComboBoxModel.panelTop(600, 100, 700), 600);
  assert.equal(ComboBoxModel.panelTop(650, 100, 700), 600);
});

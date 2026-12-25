// JSComboBox and ComboBoxModel (sh3djs/src/ui/JSComboBox.ts: a combo box that shows any content; the page-code wave, plan 6, Task 9), against the base's toolkit.js
// (git show 78d70cf7:sh3djs/src/toolkit.js, JSComboBox :1438-1660): a button with the preview of the selected value, a panel of one cell per value opened by a click where it was made, a
// click on a cell selects it and tells `selectionChanged`, Escape and a click elsewhere close the panel; and defect 864 (the focusout listener named a variable that does not exist).
// The DOM is the 'template' stub with tests/unit/support/ui-dom.mjs; the e2e suites (ui-dialogs-edit-5.spec.ts, combo-box.spec.ts) run it in Chromium.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';
import { installUiDom } from '../support/ui-dom.mjs';

const page = loadCore({ stubs: ['document', 'blob', 'template', 'navigator', 'setTimeout'] });
installUiDom(page);
const { JSComboBox, UserPreferences } = page;
const preferences = new UserPreferences();

const box = () => page.document.createElement('span');
const parts = (element) => ({ button: element.childNodes[0], preview: element.childNodes[0].childNodes[0], panel: element.childNodes[1] });
const previewText = (element) => parts(element).preview.textContent;

test('a combo box shows the first value, one cell per value, and refuses an empty list', () => {
  const element = box();
  const combo = new JSComboBox(preferences, element, { availableValues: ['a', 'b', 'c'] });
  const { button, panel } = parts(element);
  assert.equal(element.className, 'combo-box');
  assert.equal(button.tagName, 'BUTTON');
  assert.equal(panel.className, 'selection-panel');
  assert.deepEqual(panel.childNodes.map((cell) => cell.textContent), ['a', 'b', 'c']);
  assert.equal(combo.getSelectedItem(), 'a');
  assert.equal(previewText(element), 'a');
  assert.throws(() => new JSComboBox(preferences, box(), { availableValues: [] }), /No available values provided/);
});

test('a nullable combo box selects nothing until asked; a value that is not available is none (the first value when not nullable); setSelectedItem draws the preview once per change', () => {
  const element = box();
  const drawn = [];
  const combo = new JSComboBox(preferences, element, { nullable: true, availableValues: [1, 2], renderCell: (value, cell) => { drawn.push(value); cell.textContent = value === null ? 'none' : `#${value}`; } });
  assert.equal(combo.getSelectedItem(), null);
  assert.equal(previewText(element), 'none');
  combo.setSelectedItem(2);
  assert.equal(previewText(element), '#2');
  const count = drawn.length;
  combo.setSelectedItem({ not: 'available' });
  assert.equal(combo.getSelectedItem(), null);
  combo.setSelectedItem(null);
  assert.equal(drawn.length, count + 1);
  combo.updateUI();
  assert.equal(drawn.length, count + 2);
  // the default rendering writes the text of a value, and nothing for none
  const plain = box();
  new JSComboBox(preferences, plain, { nullable: true, availableValues: [7], value: 7 });
  assert.equal(previewText(plain), '7');
  const other = box();
  new JSComboBox(preferences, other, { nullable: true, availableValues: [7] });
  assert.equal(previewText(other), '');
  // an initial value is selected
  const second = new JSComboBox(preferences, box(), { availableValues: ['x', 'y'], value: 'y' });
  assert.equal(second.getSelectedItem(), 'y');
});

test('a click on the button opens the panel where it was made (kept inside the window at the bottom); a click on a cell selects it and tells the page; Escape and a click elsewhere close it', () => {
  const element = box();
  const told = [];
  const combo = new JSComboBox(preferences, element, { availableValues: ['a', 'b'], selectionChanged: (value) => told.push(value) });
  const { button, panel } = parts(element);
  page.measure(panel, { clientHeight: 100 });
  const click = page.fire(button, 'click', { pageX: 40, pageY: 50 });
  assert.equal(click.stoppedNow, true);
  assert.deepEqual([panel.style.display, panel.style.opacity, panel.style.left, panel.style.top], ['block', '1', '40px', '50px']);
  assert.equal(page.windowListeners('click').length, 1);
  // low in the window the panel is pushed up
  page.fire(button, 'click', { pageX: 10, pageY: 650 });
  assert.equal(panel.style.top, '600px');
  assert.equal(page.windowListeners('click').length, 1, 'opened again: one listener');
  // a choice
  page.fire(panel.childNodes[1], 'click');
  assert.deepEqual(told, ['b']);
  assert.equal(combo.getSelectedItem(), 'b');
  assert.equal(previewText(element), 'b');
  // a click elsewhere closes it
  page.windowListeners('click')[0]();
  assert.deepEqual([panel.style.display, panel.style.opacity], ['none', '0']);
  assert.equal(page.windowListeners('click').length, 0);
  // Escape's way: the open panel closes, and the answer says one was open
  assert.equal(JSComboBox.closeOpenedSelectionPanel(), false);
  page.fire(button, 'click', { pageX: 1, pageY: 1 });
  assert.equal(JSComboBox.closeOpenedSelectionPanel(), true);
  assert.equal(panel.style.display, 'none');
  // an event that is no mouse event (a synthetic `new Event('click')`; a keyboard activation of a button is a MouseEvent in Chromium, and opens the panel) opens nothing
  page.fire(button, 'click', {}, '');
  assert.equal(panel.style.display, 'none');
  // a choice with no listener is fine
  const quiet = box();
  new JSComboBox(preferences, quiet, { availableValues: [1, 2] });
  page.fire(parts(quiet).panel.childNodes[1], 'click');
  assert.equal(previewText(quiet), '2');
});

test('opening a second combo box closes the first; a focusout closes a panel and throws nothing (defect 864); disabling disables the button', () => {
  const first = box();
  const second = box();
  new JSComboBox(preferences, first, { availableValues: [1] });
  const other = new JSComboBox(preferences, second, { availableValues: [1] });
  page.fire(parts(first).button, 'click', { pageX: 1, pageY: 1 });
  page.fire(parts(second).button, 'click', { pageX: 1, pageY: 1 });
  assert.equal(parts(first).panel.style.display, 'none');
  assert.equal(parts(second).panel.style.display, 'block');
  page.fire(parts(second).panel, 'focusout', {}, '');
  assert.equal(parts(second).panel.style.display, 'none');
  assert.equal(JSComboBox.closeOpenedSelectionPanel(), false);
  // a focusout of a panel that was never opened
  page.fire(parts(first).panel, 'focusout', {}, '');
  other.setEnabled(false);
  assert.equal(parts(second).button.disabled, true);
  other.setEnabled(true);
  assert.equal(parts(second).button.disabled, false);
  other.dispose();
});

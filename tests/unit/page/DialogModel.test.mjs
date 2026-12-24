// DialogModel (sh3djs/src/ui/DialogModel.ts: the keys and the stacking order of the page's dialogs, with no DOM; the page-code wave, plan 6, Task 3, ruling P6-B), against
//  - the base's toolkit.js: the document's Enter handler (the toolkit's global initializations: `ev.keyCode == 13`, a button target is `preventDefault`ed, a dialog with the class
//    `closing` is not clicked, otherwise the `.default-capable` button is clicked) and `JSDialog.getTopMostDialog` (the dialog with the greatest `displayIndex`, the later one on a tie);
//  - Java: javax.swing.JTextArea keeps Enter for a new line (OpenJDK 21, DefaultEditorKit insertBreakAction), which the base's handler did not (defect 860).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const { DialogModel } = loadCore({ stubs: ['blob'] });
const answer = (target, closing) => JSON.parse(JSON.stringify(DialogModel.enterAnswer(target, closing)));

test('Enter applies from a text field and from a button, not from a text area: a text area keeps it for a new line, a button is cancelled and the default button answers', () => {
  // a text field (any other element): the default button is clicked, the browser does nothing more
  assert.deepEqual(answer('other', false), { preventDefault: false, clickDefaultButton: true });
  // a text area: Enter makes a new line, the dialog does not apply (defect 860: the base clicked the default button)
  assert.deepEqual(answer('text-area', false), { preventDefault: false, clickDefaultButton: false });
  assert.deepEqual(answer('text-area', true), { preventDefault: false, clickDefaultButton: false });
  // a button: the browser's own activation of the focused button is cancelled so that the default button is clicked once (defect 855)
  assert.deepEqual(answer('button', false), { preventDefault: true, clickDefaultButton: true });
});

test('a dialog that is closing is answered already: Enter clicks nothing, and still cancels a button activation', () => {
  assert.deepEqual(answer('other', true), { preventDefault: false, clickDefaultButton: false });
  assert.deepEqual(answer('button', true), { preventDefault: true, clickDefaultButton: false });
});

test('Escape cancels the top dialog only: the topmost is the one shown last, and none when no dialog is shown', () => {
  assert.equal(DialogModel.topmost([]), -1);
  assert.equal(DialogModel.topmost([4]), 0);
  // the DOM order is not the display order: the dialog shown last is on top whatever its place in the document
  assert.equal(DialogModel.topmost([2, 7, 5]), 1);
  assert.equal(DialogModel.topmost([9, 3, 5]), 0);
  // on a tie the later one in the document is on top, as the base's `<=`
  assert.equal(DialogModel.topmost([3, 3]), 1);
});

test('the last opened dialog is on top, and closing it gives the top back to the one before', () => {
  const next = DialogModel.createDisplayCounter();
  assert.deepEqual([next(), next(), next()], [0, 1, 2]);
  const shown = [next(), next(), next()];
  assert.deepEqual(shown, [3, 4, 5]);
  assert.equal(shown[DialogModel.topmost(shown)], 5);
  shown.splice(DialogModel.topmost(shown), 1);
  assert.equal(shown[DialogModel.topmost(shown)], 4);
  shown.splice(DialogModel.topmost(shown), 1);
  assert.equal(shown[DialogModel.topmost(shown)], 3);
  shown.splice(DialogModel.topmost(shown), 1);
  assert.equal(DialogModel.topmost(shown), -1);
  // a counter of its own numbers from 0 again
  assert.equal(DialogModel.createDisplayCounter()(), 0);
});

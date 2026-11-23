// Unit tests of the core's LocalizedUndoableEdit (sh3djs/src/core/viewcontroller/LocalizedUndoableEdit.ts).
// Expected values: LocalizedUndoableEdit.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/LocalizedUndoableEdit.java`), cited LUE:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';
import { testPreferences } from '../../support/controller-doubles.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
const { LocalizedUndoableEdit, LabelController } = page;

test('LocalizedUndoableEdit(UserPreferences, Class, String) names itself with the localized string of the controller class and the key (LUE:36-47)', () => {
  const asked = [];
  const preferences = testPreferences(page);
  const localized = preferences.getLocalizedString;
  preferences.getLocalizedString = (resourceClass, key, ...args) => {
    asked.push([resourceClass, key]);
    return localized.call(preferences, resourceClass, key, ...args);
  };
  const edit = new LocalizedUndoableEdit(preferences, LabelController, 'undoCreateLabelName');
  assert.deepEqual(asked, []); // LUE:39-41: nothing is asked at construction
  assert.equal(edit.getPresentationName(), 'undoCreateLabelName'); // LUE:44-47: the test preferences answer the key
  assert.deepEqual(asked, [[LabelController, 'undoCreateLabelName']]);
  // it is an AbstractUndoableEdit (LUE:31): undo, then redo, then no more undo
  assert.equal(edit.canUndo(), true);
  edit.undo();
  assert.equal(edit.canUndo(), false);
  assert.equal(edit.canRedo(), true);
  edit.redo();
  assert.equal(edit.canRedo(), false);
});

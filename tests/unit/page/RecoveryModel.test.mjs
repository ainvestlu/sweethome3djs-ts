// RecoveryModel (sh3djs/src/ui/RecoveryModel.ts, written for this fork, no Java original; page-code wave, plan 6, Task 8, ruling P6-B): what the recovery of unsaved work decides with no DOM.
// The values are the plan's: the recovery key is `design-<id>` (Task 8's brief), the file a recovered home started from is kept as the home property
// `sweethome3djs-ts.backend.startedFrom` and a recovered home saves from it (the spec, section 5: every save names the file it started from, a 409 keeps the unsaved work); the name
// comparison is the base page's `homeNamesEqual` (SweetHome3DJSApplication.js at 711f481, in the AutoRecoveryManager's constructor).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const { RecoveryModel } = loadCore();

test('the work of a design is kept under design-<id>, whatever the design is called', () => {
  assert.equal(RecoveryModel.keyOf(7), 'design-7');
  const keys = RecoveryModel.designKeys(7);
  assert.equal(keys.keyOf('Casa'), 'design-7');
  assert.equal(keys.keyOf(null), 'design-7');
  assert.equal(keys.keyOf('another name'), 'design-7');
});

// a record is the design's own only when its key is exactly design-<id> (design-3 is not design-30)
test('the recovery of another design is not offered', () => {
  const keys = RecoveryModel.designKeys(3);
  assert.equal(keys.same('design-3', 'design-3'), true);
  assert.equal(keys.same('design-3', 'design-30'), false);
  assert.equal(keys.same('design-3', 'design-13'), false);
  assert.equal(keys.same('design-3', 'Casa'), false);
  assert.equal(RecoveryModel.find(['design-12', 'design-30', 'Casa'], keys, 'Casa'), null);
  assert.equal(RecoveryModel.find(['design-12', 'design-3', 'design-30'], keys, 'Casa'), 'design-3');
  assert.equal(RecoveryModel.find([], keys, 'Casa'), null);
});

// the property says the file's id, none for a design with no file, and a value that names no file reads as none
test('a recovered home keeps the file it started from', () => {
  assert.equal(RecoveryModel.STARTED_FROM, 'sweethome3djs-ts.backend.startedFrom');
  assert.equal(RecoveryModel.startedFromValue(12), '12');
  assert.equal(RecoveryModel.startedFromValue(null), 'none');
  assert.equal(RecoveryModel.startedFromOf('12'), 12);
  assert.equal(RecoveryModel.startedFromOf('987654321'), 987654321);
  for (const value of [null, 'none', '', '0', '-3', '1.5', '12a', '1234567890', ' 7', '0x1f', '<b>']) {
    assert.equal(RecoveryModel.startedFromOf(value), null, String(value));
  }
  for (const file of [1, 12, 999999999, null]) {
    assert.equal(RecoveryModel.startedFromOf(RecoveryModel.startedFromValue(file)), file);
  }
});

test('the time the work was kept is a property that reads back as the same number, and a value that is no time reads as none', () => {
  assert.equal(RecoveryModel.SAVED_AT, 'sweethome3djs-ts.backend.savedAt');
  const time = new Date(2026, 11, 25, 9, 5).getTime();
  assert.equal(RecoveryModel.savedAtOf(RecoveryModel.savedAtValue(time)), time);
  for (const value of [null, '', '0', '-1', 'yesterday', '1e9', '1.5', '1234567890123456']) {
    assert.equal(RecoveryModel.savedAtOf(value), null, String(value));
  }
});

// older when the design has a file and the work started from none or from an earlier one
test('an older recovery than the stored file is offered with its time', () => {
  const time = new Date(2026, 11, 25, 9, 5).getTime();
  assert.deepEqual({ ...RecoveryModel.offer(3, 5, time) }, { time: '2026-12-25 09:05', older: true });
  assert.deepEqual({ ...RecoveryModel.offer(null, 5, time) }, { time: '2026-12-25 09:05', older: true });
  assert.deepEqual({ ...RecoveryModel.offer(5, 5, time) }, { time: '2026-12-25 09:05', older: false });
  assert.deepEqual({ ...RecoveryModel.offer(6, 5, time) }, { time: '2026-12-25 09:05', older: false });
  // a design with no file has nothing newer; work whose time is not known has no time to show
  assert.deepEqual({ ...RecoveryModel.offer(null, null, time) }, { time: '2026-12-25 09:05', older: false });
  assert.deepEqual({ ...RecoveryModel.offer(2, null, null) }, { time: '', older: false });
});

test('without a backend a home is kept under its name, and two names are one home when they are equal or differ only by the home extension (the base page\'s homeNamesEqual)', () => {
  const keys = RecoveryModel.nameKeys('.sh3d', '.sh3x');
  assert.equal(keys.keyOf('Casa'), 'Casa');
  assert.equal(keys.keyOf(null), null);
  assert.equal(keys.same('Casa', 'Casa'), true);
  assert.equal(keys.same('Casa', 'Otra'), false);
  assert.equal(keys.same('Casa.sh3d', 'Casa.sh3x'), true);
  assert.equal(keys.same('Casa.sh3x', 'Casa.sh3d'), true);
  assert.equal(keys.same('Casa.sh3d', 'Otra.sh3x'), false);
  // only when both names end with a home extension
  assert.equal(keys.same('Casa.sh3d', 'Casa'), false);
  assert.equal(keys.same('Casa', 'Casa.sh3x'), false);
  // an extension alone is not a name with an extension
  assert.equal(keys.same('.sh3d', '.sh3x'), false);
  assert.equal(keys.same('.sh3d', '.sh3d'), true);
  assert.equal(RecoveryModel.find(['Otra.sh3x', 'Casa.sh3x'], keys, 'Casa.sh3d'), 'Casa.sh3x');
  assert.equal(RecoveryModel.find(['Casa.sh3x'], keys, null), null);
});

// defect 869: a tab that is closed is hidden first, and only a home with unsaved changes is written
test('the work is kept when the page is hidden and a home has unsaved changes, and never for a saved home or a visible page', () => {
  const modified = { isModified: () => true };
  const saved = { isModified: () => false };
  assert.equal(RecoveryModel.keepWhenHidden('hidden', [saved, modified]), true);
  assert.equal(RecoveryModel.keepWhenHidden('hidden', [null, modified]), true);
  assert.equal(RecoveryModel.keepWhenHidden('hidden', [saved]), false);
  assert.equal(RecoveryModel.keepWhenHidden('hidden', [null]), false);
  assert.equal(RecoveryModel.keepWhenHidden('hidden', []), false);
  assert.equal(RecoveryModel.keepWhenHidden('visible', [modified]), false);
  assert.equal(RecoveryModel.keepWhenHidden('prerender', [modified]), false);
});

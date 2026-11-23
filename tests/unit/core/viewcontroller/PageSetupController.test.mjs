// Unit tests of the core's PageSetupController (sh3djs/src/core/viewcontroller/PageSetupController.ts).
// Expected values: PageSetupController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/PageSetupController.java`), cited PSC:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, plain } from '../../support/core.mjs';
import { recorder, recordingViewFactory, testPreferences, undoRecorder } from '../../support/controller-doubles.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
const { PageSetupController, Home, HomePrint, Level } = page;
const { PaperOrientation } = HomePrint;
const preferences = testPreferences(page);
const printOf = (orientation) => new HomePrint(orientation, 595, 842, 10, 10, 10, 10, true, true, true, null, null, null);

test('PageSetupController(Home, UserPreferences, ViewFactory, UndoableEditSupport) starts from the print of the home (PSC:58-69)', () => {
  const home = new Home();
  const noPrint = new PageSetupController(home, preferences, recordingViewFactory(), undoRecorder(page));
  assert.equal(noPrint.getPrint(), null); // PSC:68: home.getPrint() is null by default
  const print = printOf(PaperOrientation.PORTRAIT);
  home.setPrint(print);
  const controller = new PageSetupController(home, preferences, recordingViewFactory(), undoRecorder(page));
  assert.equal(controller.getPrint(), print);
  const levels = [new Level('A', 0, 12, 250)];
  home.addLevel(levels[0]);
  assert.deepEqual(plain(controller.getPrintableLevels()), levels); // PSC:124-126
  const factory = recordingViewFactory();
  const withView = new PageSetupController(home, preferences, factory, null);
  withView.getView();
  withView.getView();
  assert.deepEqual(factory.calls, [['createPageSetupView', preferences, withView]]); // PSC:74-80: once
});

test('PageSetupController.setPrint(HomePrint) fires PRINT only on a change, and modifyPageSetup stores it in the home with an undoable edit (PSC:92-138)', () => {
  const home = new Home();
  const undo = undoRecorder(page);
  const controller = new PageSetupController(home, preferences, recordingViewFactory(), undo);
  const listener = recorder();
  controller.addPropertyChangeListener('PRINT', listener); // PSC:92-94
  const landscape = printOf(PaperOrientation.LANDSCAPE);
  controller.setPrint(landscape); // PSC:106-112
  controller.setPrint(landscape);
  assert.deepEqual(listener.events, [['PRINT', null, landscape]]);
  assert.equal(home.getPrint(), null); // nothing is stored before modifyPageSetup
  controller.modifyPageSetup(); // PSC:131-138
  assert.equal(home.getPrint(), landscape);
  assert.equal(undo.edits.length, 1);
  assert.equal(undo.edits[0].getPresentationName(), 'undoPageSetupName'); // PSC:153
  undo.edits[0].undo(); // PSC:159-163
  assert.equal(home.getPrint(), null);
  undo.edits[0].redo(); // PSC:165-169
  assert.equal(home.getPrint(), landscape);
  controller.removePropertyChangeListener('PRINT', listener); // PSC:99-101
  controller.setPrint(printOf(PaperOrientation.PORTRAIT));
  assert.equal(listener.events.length, 1);
});

// Unit tests of the core's PageSetupController (sh3djs/src/core/viewcontroller/PageSetupController.ts).
// Expected values: PageSetupController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/PageSetupController.java`), cited PSC:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, plain } from '../../support/core.mjs';
import { recorder, recordingViewFactory, testPreferences, undoRecorder } from '../../support/controller-doubles.mjs';
import { javaActLines, javaSection, tracer, withoutRuntimeNpeMessages } from '../../support/wizard-trace.mjs';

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

// The traces below are what the bb90e71 controller prints under OpenJDK 21 (tests/unit/fixtures/choice/java-output.txt, '@ PSC ...'):
// E = the controller's PRINT event, H = the home's PRINT event, U = an edit posted, S = a snapshot, X = an exception.

test('PageSetupController\'s edit, undone and redone, restores the home\'s print and fires its PRINT events in Java\'s order (PSC:131-138, 159-169; Review Focus 1)', () => {
  const t = tracer(page);
  const home = new Home();
  const p1 = t.label(printOf(PaperOrientation.PORTRAIT), 'p1');
  const p2 = t.label(printOf(PaperOrientation.LANDSCAPE), 'p2');
  home.setPrint(p1);
  const undo = t.undoSupport();
  const controller = new PageSetupController(home, preferences, recordingViewFactory(), undo);
  home.addPropertyChangeListener('PRINT', (ev) => t.line(`H ${ev.getPropertyName()} ${t.value(ev.getOldValue())} ${t.value(ev.getNewValue())}`));
  t.listenAll(controller, { PRINT: 'value' });
  const snapshot = () => t.line(`S home ${t.value(home.getPrint())} controller ${t.value(controller.getPrint())}`);
  t.line(`S print ${t.value(controller.getPrint())}`);
  t.act('modify with the home\'s own print', () => controller.modifyPageSetup());
  t.act('set p2', () => controller.setPrint(p2));
  t.act('set p2 again', () => controller.setPrint(p2));
  t.act('modify', () => controller.modifyPageSetup());
  snapshot();
  t.act('undo', () => undo.edits[1].undo());
  snapshot();
  t.act('undo again', () => undo.edits[1].undo());
  t.act('redo', () => undo.edits[1].redo());
  snapshot();
  t.act('redo again', () => undo.edits[1].redo());
  t.act('set null', () => controller.setPrint(null));
  t.act('modify to null', () => controller.modifyPageSetup());
  t.act('undo to p2', () => undo.edits[2].undo());
  t.act('redo to null', () => undo.edits[2].redo());
  snapshot();
  // a second undo or redo throws Java's CannotUndoException / CannotRedoException (AbstractUndoableEdit, which LocalizedUndoableEdit
  // extends, LUE:31): the vendored swingundo.js throws a bare Error for both (swingundo.js:88, its `_super.call(this) || this`),
  // so the two lines are told apart by their place
  const lines = t.lines.map((line, i) => (line === 'X Error: '
    ? `X javax.swing.undo.${t.lines[i - 1] === 'A undo again' ? 'CannotUndoException' : 'CannotRedoException'}: null` : line));
  assert.deepEqual(lines, javaSection('PSC history', 'choice'));
});

test('PageSetupController\'s view is made once, displayView shows it, and a home without levels has none printable (PSC:74-87, 124-126)', () => {
  const t = tracer(page);
  const controller = new PageSetupController(new Home(), preferences, t.factory(), null);
  t.act('getView twice', () => {
    controller.getView();
    controller.getView();
  });
  t.act('displayView', () => controller.displayView(null));
  t.act('levels none', () => t.line(`S levels ${controller.getPrintableLevels().length}`));
  assert.deepEqual(t.lines, javaSection('PSC view and levels', 'choice'));
});

test('PageSetupController reads its home, undo support, preferences and view factory where Java does: a null of each ends in a NullPointerException (PSC:58-69, 74-80, 131-138)', () => {
  // Java's messages name the null (Home.getPrint() because "home" is null ...); a JS caller's null meets the runtime's TypeError, so the
  // class is compared (docs/TESTING.md, "Java exceptions in the core"), and what was changed before the throw
  const t = tracer(page);
  const p1 = t.label(printOf(PaperOrientation.PORTRAIT), 'p1');
  const p2 = t.label(printOf(PaperOrientation.LANDSCAPE), 'p2');
  t.act('null home', () => new PageSetupController(null, preferences, recordingViewFactory(), null));
  const home = new Home();
  home.setPrint(p1);
  const noSupport = new PageSetupController(home, preferences, recordingViewFactory(), null);
  noSupport.setPrint(p2);
  t.act('modify with no undo support', () => noSupport.modifyPageSetup());
  t.line(`S home ${t.value(home.getPrint())}`);
  const edits = t.undoSupport();
  const noPreferences = new PageSetupController(home, null, recordingViewFactory(), edits);
  t.act('modify with no preferences', () => noPreferences.modifyPageSetup());
  t.act('edit name without preferences', () => edits.edits[0].getPresentationName());
  const noFactory = new PageSetupController(home, preferences, null, null);
  t.act('getView with no factory', () => noFactory.getView());
  t.act('displayView with no factory', () => noFactory.displayView(null));
  // the edit made without preferences fails in its listener, on its name, before a U line is printed (in Java too)
  assert.deepEqual(...withoutRuntimeNpeMessages(t.lines, javaSection('PSC nulls', 'choice')));
});

test('PageSetupController.addPropertyChangeListener and removePropertyChangeListener throw Java\'s NullPointerException for a null property (PSC:92-101; defect 319)', () => {
  // printed by OpenJDK 21 on bb90e71 (tests/unit/fixtures/choice/java-output.txt, '@ NPL controllers'): `property.name()` of a null enum
  const t = tracer(page);
  const controller = new PageSetupController(new Home(), preferences, t.factory(), null);
  const listener = () => {};
  t.act('PageSetupController add', () => controller.addPropertyChangeListener(null, listener));
  t.act('PageSetupController remove', () => controller.removePropertyChangeListener(null, listener));
  assert.deepEqual(t.lines, javaActLines('NPL controllers', 'choice', (name) => name.startsWith('PageSetupController ')));
});

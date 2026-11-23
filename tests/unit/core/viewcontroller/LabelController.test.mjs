// Unit tests of the core's LabelController (sh3djs/src/core/viewcontroller/LabelController.ts).
// Expected values: LabelController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/LabelController.java`), cited LC:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray, plain } from '../../support/core.mjs';
import { recordingViewFactory, testPreferences, undoRecorder } from '../../support/controller-doubles.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
const { LabelController, Home, Label, TextStyle } = page;
const preferences = testPreferences(page);
const CENTER = TextStyle.Alignment.CENTER;

test('LabelController(Home, UserPreferences, ViewFactory, UndoableEditSupport) edits the selected labels, and nothing when none is selected (LC:70-83, 110-220)', () => {
  const home = new Home();
  const empty = new LabelController(home, preferences, recordingViewFactory(), null);
  // LC:112-121: no selected label
  assert.deepEqual([empty.getText(), empty.getFontName(), empty.getFontSize(), empty.getAlignment(), empty.getColor(), empty.getPitch(),
    empty.getElevation()], [null, null, null, null, null, null, null]);
  assert.equal(empty.isFontNameSet(), false);
  assert.equal(empty.isPitchEnabled(), false);
  // two labels sharing the text and the colour, differing in the elevation (LC:125-218)
  const a = new Label('Hall', 0, 0);
  const b = new Label('Hall', 10, 10);
  a.setColor(0xFF0000);
  b.setColor(0xFF0000);
  a.setPitch(0.5);
  b.setPitch(0.5);
  a.setElevation(10);
  b.setElevation(20);
  home.addLabel(a);
  home.addLabel(b);
  home.setSelectedItems(pageArray(page, [a, b]));
  const both = new LabelController(home, preferences, recordingViewFactory(), null);
  assert.equal(both.getText(), 'Hall');
  assert.equal(both.getColor(), 0xFF0000);
  assert.equal(both.getPitch(), 0.5);
  assert.equal(both.isPitchEnabled(), true); // LC:202-209
  assert.equal(both.getElevation(), null); // LC:211-218: differing elevations
  assert.equal(both.getAlignment(), CENTER); // LC:136-148: no style: CENTER
  assert.equal(both.getFontSize(), preferences.getDefaultTextStyle(Label).getFontSize()); // LC:165-178
  assert.equal(both.getFontName(), null);
  assert.equal(both.isFontNameSet(), true); // LC:153-163: every label has no font name
  b.setText('Other');
  const differing = new LabelController(home, preferences, recordingViewFactory(), null);
  assert.equal(differing.getText(), null); // LC:126-133
  // the view is made for a modification: no x (LC:228)
  differing.getView();
});

test('LabelController(Home, float, float, UserPreferences, ViewFactory, UndoableEditSupport) starts a label at (x, y) with the default style (LC:88-105)', () => {
  const home = new Home();
  const factory = recordingViewFactory();
  const controller = new LabelController(home, 120, 80, preferences, factory, null);
  assert.equal(controller.getAlignment(), CENTER); // LC:99
  assert.equal(controller.getFontName(), preferences.getDefaultFontName()); // LC:100
  assert.equal(controller.isFontNameSet(), true); // LC:101
  assert.equal(controller.getFontSize(), preferences.getDefaultTextStyle(Label).getFontSize()); // LC:102
  assert.equal(controller.isPitchEnabled(), false); // LC:103
  assert.equal(controller.getElevation(), 0); // LC:104
  assert.equal(controller.getText(), null);
  controller.getView();
  // LC:228: createLabelView(this.x == null, ...): false, as x is set
  assert.deepEqual(factory.calls, [['createLabelView', false, preferences, controller]]);
});

test('LabelController.createLabel(String, float, float) makes the label and adds it to the home (LC:401-405)', () => {
  const home = new Home();
  const controller = new LabelController(home, 1, 2, preferences, recordingViewFactory(), null);
  const label = controller.createLabel('Kitchen', 30, 40);
  assert.equal(label.getText(), 'Kitchen'); // LC:402
  assert.deepEqual([label.getX(), label.getY()], [30, 40]);
  assert.deepEqual(plain(home.getLabels()), [label]); // LC:403
});

test('LabelController.createLabel() adds the typed label with its style, selects it and posts one undoable edit (LC:410-457)', () => {
  const home = new Home();
  const undo = undoRecorder(page);
  const completionPreferences = testPreferences(page); // the real UserPreferences.js keeps the strings
  const controller = new LabelController(home, 120, 80, completionPreferences, recordingViewFactory(), undo);
  controller.createLabel(); // LC:413: no text yet: nothing
  assert.equal(home.getLabels().length, 0);
  assert.equal(undo.edits.length, 0);
  controller.setText('  ');
  controller.createLabel(); // LC:413: a blank text is nothing either
  assert.equal(home.getLabels().length, 0);
  controller.setText('Garden');
  controller.setFontName('Serif');
  controller.setFontSize(30);
  controller.setColor(0x00FF00);
  controller.setPitch(0.125);
  controller.setElevation(15);
  controller.createLabel();
  const [label] = plain(home.getLabels());
  assert.equal(label.getText(), 'Garden'); // LC:418
  assert.deepEqual([label.getX(), label.getY()], [120, 80]);
  // LC:422-436: the default style with the font name, the size and the alignment
  assert.equal(label.getStyle().getFontName(), 'Serif');
  assert.equal(label.getStyle().getFontSize(), 30);
  assert.equal(label.getStyle().getAlignment(), CENTER);
  assert.equal(label.getColor(), 0x00FF00); // LC:437-441
  assert.equal(label.getPitch(), 0.125); // LC:442
  assert.equal(label.getElevation(), 15); // LC:443
  assert.deepEqual(plain(home.getSelectedItems()), [label]); // LC:446: doAddAndSelectLabel
  assert.equal(undo.edits.length, 1); // LC:447-452
  assert.equal(undo.edits[0].getPresentationName(), 'undoCreateLabelName');
  assert.deepEqual(plain(completionPreferences.getAutoCompletionStrings('LabelText')), ['Garden']); // LC:453-455: a text of one line
  undo.edits[0].undo();
  assert.equal(home.getLabels().length, 0);
  undo.edits[0].redo();
  assert.deepEqual(plain(home.getLabels()), [label]);
  // a text with a line break is not kept for auto-completion (LC:453)
  controller.setText('Two\nlines');
  controller.createLabel();
  assert.deepEqual(plain(completionPreferences.getAutoCompletionStrings('LabelText')), ['Garden']);
});

test('LabelController.ModifiedLabel(Label) keeps the label values and puts them back on reset (LC:691-718)', () => {
  const label = new Label('Before', 1, 2);
  label.setColor(0x112233);
  label.setPitch(0.125);
  label.setElevation(7);
  const modified = new LabelController.ModifiedLabel(label);
  assert.equal(modified.getLabel(), label); // LC:708-710
  label.setText('After');
  label.setStyle(new TextStyle(40));
  label.setColor(null);
  label.setPitch(null);
  label.setElevation(99);
  modified.reset(); // LC:712-718
  assert.equal(label.getText(), 'Before');
  assert.equal(label.getStyle(), null);
  assert.equal(label.getColor(), 0x112233);
  assert.equal(label.getPitch(), 0.125);
  assert.equal(label.getElevation(), 7);
});

test('UserPreferences.getAutoCompletionStrings(String) answers the strings of the property, newest first, and an empty list for another property (UserPreferences.java:1185-1215; UserPreferences.js, loaded as application source)', () => {
  // the hand-written UserPreferences.js called .get on a plain object (defect 15)
  const preferences = testPreferences(page);
  assert.deepEqual(plain(preferences.getAutoCompletionStrings('LabelText')), []); // UP:1187-1191: nothing yet
  preferences.addAutoCompletionString('LabelText', 'one'); // UP:1197-1208: added in front
  preferences.addAutoCompletionString('LabelText', 'two');
  preferences.addAutoCompletionString('LabelText', 'one'); // already there: unchanged
  preferences.addAutoCompletionString('LabelText', '');
  assert.deepEqual(plain(preferences.getAutoCompletionStrings('LabelText')), ['two', 'one']);
  assert.deepEqual(plain(preferences.getAutoCompletionStrings('Other')), []);
  assert.deepEqual(plain(preferences.getAutoCompletedProperties()), ['LabelText']); // UP:1230-1236
});

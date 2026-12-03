// Unit tests of the core's LabelController (sh3djs/src/core/viewcontroller/LabelController.ts).
// Expected values: LabelController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/LabelController.java`), cited LC:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray, plain } from '../../support/core.mjs';
import { recordingViewFactory, testPreferences, undoRecorder } from '../../support/controller-doubles.mjs';
import { shapeTrace } from '../../support/shape-controller-trace.mjs';
import { tracePreferences } from '../../support/preferences-double.mjs';
import { javaSection, tracer, withoutRuntimeNpeMessages, withUndoExceptions } from '../../support/wizard-trace.mjs';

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

// The traces below are what the bb90e71 controller prints under OpenJDK 21 (tests/unit/fixtures/shape-controllers/java-output.txt, '@ LBC ...'):
// E = a property event of the controller, A = an action, X = an exception, U = an edit posted, F = a view factory call, P = a call on the
// preferences, S = a state of the controller, H = the labels of a home and its selection. A float prints as Float.toString, and
// "double(...)" where the core holds a double.
const FIXTURE = 'shape-controllers';
const { Alignment } = TextStyle;
const KINDS = { TEXT: 'value', ALIGNMENT: Alignment, FONT_NAME: 'value', FONT_SIZE: 'float', COLOR: 'value', PITCH: 'float', ELEVATION: 'float' };
const FLOATS = [7.62, 7.62, 0, -0, 0, NaN, NaN, 1e-45, 3.4028235e38, -1.5, 16777217, 0.1];
const C1 = 0xFF112233 | 0;
const C2 = 0xFF445566 | 0;
const MODEL_KINDS = { TEXT: 'value', STYLE: 'style', COLOR: 'value', PITCH: 'float', ELEVATION: 'float' };
const compare = (t, section) => assert.deepEqual(...withoutRuntimeNpeMessages(withUndoExceptions(t.lines.join('\n').split('\n')), javaSection(section, FIXTURE)));

function printers(t) {
  const S = shapeTrace(page, t);
  const e = (v) => (v == null ? 'null' : v);
  return {
    S,
    state: (c) => `text=${t.value(c.getText())} align=${S.enumName(Alignment, c.getAlignment())} font=${t.value(c.getFontName())} fontSet=${c.isFontNameSet()}`
      + ` size=${t.float(c.getFontSize())} color=${e(c.getColor())} pitch=${t.float(c.getPitch())} pitchEnabled=${e(c.isPitchEnabled())} elev=${t.float(c.getElevation())}`,
    label: (l) => `text=${t.value(l.getText())} x=${t.float(l.getX())} y=${t.float(l.getY())} elev=${t.float(l.getElevation())} pitch=${t.float(l.getPitch())}`
      + ` color=${e(l.getColor())} style=${S.ts(l.getStyle())} level=${t.value(l.getLevel())}`,
  };
}
const homeLine = (t, P, home, ...labels) => `${labels.map((l) => `[${t.value(l)} ${P.label(l)}] `).join('')}labels=${home.getLabels().length} ${P.S.sel(home)}`;
const nth = (list, i) => (i < list.length ? list[i] : null);

function threeLabels(t, home) {
  const a = t.label(new Label('one', 1, 2), 'la');
  const b = t.label(new Label('one', 3, 4), 'lb');
  const c = t.label(new Label('two', 5, 6), 'lc');
  a.setStyle(new TextStyle('Serif', 24, true, false, Alignment.LEFT));
  b.setStyle(new TextStyle('Serif', 24, false, true, Alignment.LEFT));
  a.setColor(C1);
  b.setColor(C1);
  a.setPitch(0.5);
  b.setPitch(0.5);
  a.setElevation(10);
  b.setElevation(10);
  c.setElevation(10.5);
  for (const l of [a, b, c]) {
    home.addLabel(l);
  }
  return [a, b, c];
}

test('LabelController(Home, ...) takes the properties the selected labels share, styles and numbers that differ from themselves included (LC:110-220; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const P = printers(t);
  const make = (home) => new LabelController(home, tracePreferences(page, t), t.viewFactory(), null);
  const h0 = new Home();
  t.line(`S empty ${P.state(make(h0))}`);
  const ls = threeLabels(t, h0);
  for (const [name, selection] of [['one', [0]], ['a+b', [0, 1]], ['a+c', [0, 2]], ['c alone', [2]], ['b+c', [1, 2]]]) {
    h0.setSelectedItems(selection.map((i) => ls[i]));
    t.line(`S ${name} ${P.state(make(h0))}`);
  }
  const hn = new Home();
  const [m1, m2] = [t.label(new Label('m', 0, 0), 'm1'), t.label(new Label('m', 0, 0), 'm2')];
  m1.setStyle(new TextStyle(null, 30, false, false, Alignment.RIGHT));
  m2.setStyle(new TextStyle('Serif', 30, false, false, Alignment.RIGHT));
  hn.addLabel(m1);
  hn.addLabel(m2);
  hn.setSelectedItems([m1, m2]);
  t.line(`S font names null and set ${P.state(make(hn))}`);
  hn.setSelectedItems([m2, m1]);
  t.line(`S font names set and null ${P.state(make(hn))}`);
  m2.setStyle(null);
  t.line(`S one label without a style ${P.state(make(hn))}`);
  const v = make(h0);
  t.act('getView', () => {
    v.getView();
    v.getView();
    v.displayView(null);
  });
  t.act('null home', () => new LabelController(null, tracePreferences(page, t), t.viewFactory(), null));
  t.act('null view factory, in each shape, then its view', () => {
    new LabelController(new Home(), tracePreferences(page, t), null, null);
    new LabelController(new Home(), 1, 2, tracePreferences(page, t), null, null).getView();
  });
  compare(t, 'LBC construct');
});

test('LabelController(Home, ...) compares font sizes and pitches as Float.equals does and elevations as floats (LC:165-218; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const P = printers(t);
  const make = (home) => new LabelController(home, tracePreferences(page, t), t.viewFactory(), null);
  const h1 = new Home();
  const [n1, n2, n3] = [t.label(new Label('n', 0, 0), 'n1'), t.label(new Label('n', 0, 0), 'n2'), t.label(new Label(null, 0, 0), 'n3')];
  n1.setPitch(NaN);
  n2.setPitch(NaN);
  n1.setStyle(new TextStyle(NaN));
  n2.setStyle(new TextStyle(NaN));
  n1.setElevation(NaN);
  n2.setElevation(NaN);
  for (const l of [n1, n2, n3]) {
    h1.addLabel(l);
  }
  h1.setSelectedItems([n1, n2]);
  t.line(`S NaN pitch, font size and elevation ${P.state(make(h1))}`);
  n2.setPitch(0);
  n1.setPitch(-0);
  t.line(`S zero pitches ${P.state(make(h1))}`);
  n1.setStyle(new TextStyle(-0));
  n2.setStyle(new TextStyle(0));
  n1.setElevation(-0);
  n2.setElevation(0);
  t.line(`S zero signs of the font size and the elevation ${P.state(make(h1))}`);
  h1.setSelectedItems([n1, n3]);
  t.line(`S a null text ${P.state(make(h1))}`);
  h1.setSelectedItems([n3, n1]);
  t.line(`S a null text first ${P.state(make(h1))}`);
  compare(t, 'LBC equals');
});

test('LabelController setText, setAlignment, setFontName and setColor fire Java\'s events (LC:254-350; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const P = printers(t);
  const controller = new LabelController(new Home(), tracePreferences(page, t), t.viewFactory(), null);
  P.S.listen(controller, KINDS);
  t.line(`S ${P.state(controller)}`);
  for (const text of ['a', 'a', null, null, '', 'b']) {
    t.act(`setText ${t.value(text)}`, () => controller.setText(text));
  }
  for (const a of [Alignment.LEFT, Alignment.LEFT, null, Alignment.RIGHT]) {
    t.act(`setAlignment ${P.S.enumName(Alignment, a)}`, () => controller.setAlignment(a));
  }
  for (const name of ['Serif', 'Serif', null, null, 'Mono']) {
    t.act(`setFontName ${t.value(name)}`, () => controller.setFontName(name));
    t.line(`S fontSet=${controller.isFontNameSet()}`);
  }
  for (const c of [C1, C1, C2, null, null, 0]) {
    t.act(`setColor ${c}`, () => controller.setColor(c));
  }
  t.line(`S ${P.state(controller)}`);
  compare(t, 'LBC setters');
});

test('LabelController setFontSize, setPitch and setElevation hold the floats they are given and fire Java\'s events (LC:309-395; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const P = printers(t);
  const controller = new LabelController(new Home(), tracePreferences(page, t), t.viewFactory(), null);
  P.S.listen(controller, KINDS);
  for (const f of FLOATS) {
    t.act(`setFontSize ${P.S.name(f)}`, () => controller.setFontSize(f));
  }
  for (const f of FLOATS) {
    t.act(`setPitch ${P.S.name(f)}`, () => controller.setPitch(f));
    t.line(`S pitchEnabled=${controller.isPitchEnabled()}`);
  }
  t.act('setPitch null', () => controller.setPitch(null));
  t.line(`S pitchEnabled=${controller.isPitchEnabled()}`);
  for (const f of FLOATS) {
    t.act(`setElevation ${P.S.name(f)}`, () => controller.setElevation(f));
  }
  t.act('setElevation null', () => controller.setElevation(null));
  t.line(`S ${P.state(controller)}`);
  compare(t, 'LBC float setters');
});

test('LabelController.addPropertyChangeListener and removePropertyChangeListener throw Java\'s NullPointerException for a null property (LC:243-252; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const controller = new LabelController(new Home(), tracePreferences(page, t), t.viewFactory(), null);
  const listener = () => {};
  t.act('add null property', () => controller.addPropertyChangeListener(null, listener));
  t.act('remove null property', () => controller.removePropertyChangeListener(null, listener));
  compare(t, 'LBC null property');
});

test('LabelController.createLabel makes a label at (x, y) with the edited values, posts one edit, and undo and redo restore the home (LC:88-105, 401-526; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const P = printers(t);
  const h3 = new Home();
  const pre = t.label(new Label('pre', 0, 0), 'pre');
  h3.addLabel(pre);
  h3.setSelectedItems([pre]);
  h3.setBasePlanLocked(true);
  const s3 = t.undoSupport();
  const c3 = new LabelController(h3, 0.1, 0.7, tracePreferences(page, t, { font: 'Dialog' }), t.viewFactory(), s3);
  t.line(`S ${P.state(c3)}`);
  t.act('getView', () => c3.getView());
  t.act('create without a text', () => c3.createLabel());
  t.act('create with a blank text', () => {
    c3.setText('  \t');
    c3.createLabel();
  });
  t.line(`H ${homeLine(t, P, h3, pre)}`);
  t.act('create with a text', () => {
    c3.setText('Kitchen');
    c3.createLabel();
  });
  const made = t.label(nth(h3.getLabels(), 1), 'made');
  t.line(`H ${homeLine(t, P, h3, pre, made)}`);
  t.act('undo', () => s3.edits[0].undo());
  t.line(`H ${homeLine(t, P, h3, pre)}`);
  t.act('redo', () => s3.edits[0].redo());
  t.line(`H ${homeLine(t, P, h3, pre, made)}`);
  t.act('undo again', () => s3.edits[0].undo());
  const h4 = new Home();
  const s4 = t.undoSupport();
  const c4 = new LabelController(h4, 12.3, -45.67, tracePreferences(page, t), t.viewFactory(), s4);
  t.act('create with every value', () => {
    c4.setText('two\nlines');
    c4.setAlignment(Alignment.RIGHT);
    c4.setFontName('Serif');
    c4.setFontSize(0.1);
    c4.setColor(0xFF0A0B0C | 0);
    c4.setPitch(1.2);
    c4.setElevation(33.3);
    c4.createLabel();
  });
  const m4 = t.label(nth(h4.getLabels(), 0), 'm4');
  t.line(`H ${homeLine(t, P, h4, m4)}`);
  t.act('undo', () => s4.edits[0].undo());
  t.line(`H ${homeLine(t, P, h4)}`);
  t.act('redo', () => s4.edits[0].redo());
  t.line(`H ${homeLine(t, P, h4, m4)}`);
  const h5 = new Home();
  const c5 = new LabelController(h5, 1, 2, tracePreferences(page, t), t.viewFactory(), null);
  t.act('create with the default font and size and no pitch', () => {
    c5.setText('plain');
    c5.setFontSize(null);
    c5.setFontName(null);
    c5.createLabel();
  });
  const m5 = t.label(nth(h5.getLabels(), 0), 'm5');
  t.line(`H ${homeLine(t, P, h5, m5)}`);
  t.act('create with a pitch only', () => {
    c5.setText('pitched');
    c5.setPitch(0.25);
    c5.createLabel();
  });
  const m6 = t.label(nth(h5.getLabels(), 1), 'm6');
  t.line(`H ${homeLine(t, P, h5, m6)}`);
  t.act('create with a font size and no alignment', () => {
    c5.setText('sized');
    c5.setAlignment(null);
    c5.setFontSize(20);
    c5.setPitch(null);
    c5.createLabel();
  });
  const m7 = t.label(nth(h5.getLabels(), 2), 'm7');
  t.line(`H ${homeLine(t, P, h5, m7)}`);
  t.act('null home in the creation constructor', () => new LabelController(null, 1, 2, tracePreferences(page, t), t.viewFactory(), null));
  t.act('null preferences in the creation constructor', () => new LabelController(new Home(), 1, 2, null, t.viewFactory(), null));
  const h11 = new Home();
  const c11 = new LabelController(h11, 16777217, 0.3, tracePreferences(page, t), t.viewFactory(), null);
  t.act('create at a point between two floats', () => {
    c11.setText('f');
    c11.createLabel();
  });
  t.line(`H ${homeLine(t, P, h11, t.label(nth(h11.getLabels(), 0), 'm11'))}`);
  compare(t, 'LBC create');
});

test('LabelController removes a listener it was given once, and the same one twice has no effect (LC:243-252; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const sl = new LabelController(new Home(), tracePreferences(page, t), t.viewFactory(), null);
  const once = (ev) => t.line(`E1 ${ev.getPropertyName()} ${t.value(ev.getOldValue())} ${t.value(ev.getNewValue())}`);
  t.act('add twice, remove once', () => {
    sl.addPropertyChangeListener('TEXT', once);
    sl.addPropertyChangeListener('TEXT', once);
    sl.removePropertyChangeListener('TEXT', once);
    sl.setText('x');
    sl.removePropertyChangeListener('TEXT', once);
    sl.removePropertyChangeListener('TEXT', once);
    sl.setText('y');
  });
  compare(t, 'LBC listeners');
});

test('LabelController.modifyLabels gives a label that has no style the default one, from the alignment, the font name or the font size (LC:646-659; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const P = printers(t);
  const hs = new Home();
  const [ls1, ls2, ls3] = [t.label(new Label('s1', 0, 0), 's1'), t.label(new Label('s2', 0, 0), 's2'), t.label(new Label('s3', 0, 0), 's3')];
  for (const l of [ls1, ls2, ls3]) {
    hs.addLabel(l);
  }
  hs.setSelectedItems([ls1]);
  const cs1 = new LabelController(hs, tracePreferences(page, t), t.viewFactory(), null);
  t.act('set the font name only and modify', () => {
    cs1.setAlignment(null);
    cs1.setFontName('Serif');
    cs1.modifyLabels();
  });
  t.line(`H ${homeLine(t, P, hs, ls1, ls2, ls3)}`);
  const he = new Home();
  const le = t.label(new Label('e', 0, 0), 'le');
  he.addLabel(le);
  const ce = new LabelController(he, tracePreferences(page, t), t.viewFactory(), null);
  he.setSelectedItems([le]);
  t.act('set the font size on a controller made without a selection, then modify', () => {
    ce.setFontSize(20);
    ce.modifyLabels();
  });
  t.line(`H ${homeLine(t, P, he, le)}`);
  compare(t, 'LBC modify without a style');
});

test('LabelController.createLabel unboxes the null x and y of a controller of selected labels and the null elevation of a creation controller (LC:49-50, 75-76, 418, 443; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const P = printers(t);
  const hv = new Home();
  const lv = t.label(new Label('v', 3, 4), 'lv');
  hv.addLabel(lv);
  hv.setSelectedItems([lv]);
  const cv = new LabelController(hv, tracePreferences(page, t), t.viewFactory(), null);
  t.act('createLabel of a controller that has no point', () => {
    cv.setText('t');
    cv.createLabel();
  });
  t.line(`H ${homeLine(t, P, hv, lv)}`);
  // a creation controller whose elevation was emptied: the label is made and added, then Java unboxes the elevation
  const hw = new Home();
  const cw = new LabelController(hw, 1, 2, tracePreferences(page, t), t.viewFactory(), t.undoSupport());
  t.act('createLabel with no elevation', () => {
    cw.setText('w');
    cw.setElevation(null);
    cw.createLabel();
  });
  t.line(`H ${homeLine(t, P, hw, t.label(nth(hw.getLabels(), 0), 'lw'))}`);
  compare(t, 'LBC unboxed null');
});

test('LabelController.createLabel and modifyLabels trim the text as String.trim does: the characters up to U+0020 and no other (LC:413, 540; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const P = printers(t);
  const codes = (text) => (text == null ? 'null' : [...text].map((c) => `${c.charCodeAt(0)},`).join(''));
  const ht = new Home();
  const ct = new LabelController(ht, 1, 2, tracePreferences(page, t), t.viewFactory(), null);
  for (const text of ['\u00a0', '\u0001\u0002', ' \u0001 x \u0001 ', '\u2003', '\u0085', '\t\n']) {
    t.act(`create with the text ${text.length}:${text.charCodeAt(0)}`, () => {
      ct.setText(text);
      ct.createLabel();
    });
    t.line(`S labels=${ht.getLabels().length}`);
  }
  const hu = new Home();
  const lu = t.label(new Label('before', 0, 0), 'lu');
  hu.addLabel(lu);
  hu.setSelectedItems([lu]);
  const cu = new LabelController(hu, tracePreferences(page, t), t.viewFactory(), null);
  for (const text of ['\u00a0', '\u0001\u0002', '\u2003', '\t\n', 'kept']) {
    t.act(`modify with the text ${text.length}:${text.charCodeAt(0)}`, () => {
      cu.setText(text);
      cu.modifyLabels();
    });
    t.line(`S text=${codes(lu.getText())}`);
  }
  compare(t, 'LBC trim');
});

test('LabelController.modifyLabels applies the edited values, posts one edit, and undo and redo restore the labels and the selection (LC:535-718; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const P = printers(t);
  const h6 = new Home();
  const m = threeLabels(t, h6);
  const plain8 = t.label(new Label('plain', 7, 8), 'plain');
  h6.addLabel(plain8);
  const z = t.label(new Label('z', 0, 0), 'z');
  h6.addLabel(z);
  h6.setSelectedItems([m[0], m[1], plain8]);
  const s6 = t.undoSupport();
  const c6 = new LabelController(h6, tracePreferences(page, t), t.viewFactory(), s6);
  P.S.listenModel('M', m[0], MODEL_KINDS);
  P.S.listenModel('M8', plain8, MODEL_KINDS);
  const all = [m[0], m[1], plain8, z];
  t.line(`S ${P.state(c6)}`);
  t.line(`H ${homeLine(t, P, h6, ...all)}`);
  t.act('modify unchanged', () => c6.modifyLabels());
  t.line(`H ${homeLine(t, P, h6, ...all)}`);
  t.act('set a text with a line feed, an alignment, a size and an elevation', () => {
    c6.setText('multi\nline');
    c6.setAlignment(Alignment.RIGHT);
    c6.setFontSize(0.1);
    c6.setElevation(16777217);
    c6.modifyLabels();
  });
  t.line(`H ${homeLine(t, P, h6, ...all)}`);
  t.act('undo', () => s6.edits[1].undo());
  t.line(`H ${homeLine(t, P, h6, ...all)}`);
  t.act('redo', () => s6.edits[1].redo());
  t.line(`H ${homeLine(t, P, h6, ...all)}`);
  t.act('set a font name, a colour, a pitch and a one line text', () => {
    c6.setText('  padded ');
    c6.setFontName('Mono');
    c6.setColor(0xFF010203 | 0);
    c6.setPitch(0.75);
    c6.modifyLabels();
  });
  t.line(`H ${homeLine(t, P, h6, ...all)}`);
  t.act('undo', () => s6.edits[2].undo());
  t.line(`H ${homeLine(t, P, h6, ...all)}`);
  t.act('set a blank text and no pitch', () => {
    c6.setText('   ');
    c6.setPitch(null);
    c6.modifyLabels();
  });
  t.line(`S ${P.state(c6)}`);
  t.line(`H ${homeLine(t, P, h6, ...all)}`);
  t.act('undo', () => s6.edits[3].undo());
  t.act('redo', () => s6.edits[3].redo());
  t.line(`H ${homeLine(t, P, h6, ...all)}`);
  t.act('undo again', () => {
    s6.edits[3].undo();
    s6.edits[3].undo();
  });
  const h7 = new Home();
  const m9 = threeLabels(t, h7);
  h7.setSelectedItems([m9[0], m9[2]]);
  const s7 = t.undoSupport();
  const c7 = new LabelController(h7, tracePreferences(page, t), t.viewFactory(), s7);
  t.line(`S ${P.state(c7)}`);
  t.act('set the alignment only and modify', () => {
    c7.setAlignment(Alignment.CENTER);
    c7.modifyLabels();
  });
  t.line(`H ${homeLine(t, P, h7, ...m9)}`);
  t.act('untouched pitch of a selection with different pitches', () => {
    h7.setSelectedItems([m9[0], m9[1], m9[2]]);
    c7.modifyLabels();
  });
  t.line(`H ${homeLine(t, P, h7, ...m9)}`);
  const h8 = new Home();
  const c8 = new LabelController(h8, tracePreferences(page, t), t.viewFactory(), null);
  t.act('modify without selection', () => {
    c8.setText('x');
    c8.modifyLabels();
  });
  h8.addLabel(t.label(new Label('q', 0, 0), 'q'));
  h8.setSelectedItems([h8.getLabels()[0]]);
  t.act('modify without undo support', () => {
    c8.setText('changed');
    c8.setPitch(2);
    c8.modifyLabels();
  });
  t.line(`H ${homeLine(t, P, h8, h8.getLabels()[0])}`);
  t.act('construct with a null preferences', () => new LabelController(h8, null, t.viewFactory(), null));
  const h9 = new Home();
  const inch = t.label(new Label('i', 0, 0), 'inch');
  h9.addLabel(inch);
  h9.setSelectedItems([inch]);
  const c9 = new LabelController(h9, tracePreferences(page, t), t.viewFactory(), null);
  const unit = page.LengthUnit.INCH;
  t.act('set 10.5 inches and 4 inches and modify', () => {
    c9.setElevation(unit.unitToCentimeter(10.5));
    c9.setFontSize(unit.unitToCentimeter(4));
    c9.modifyLabels();
  });
  t.line(`H ${homeLine(t, P, h9, inch)}`);
  compare(t, 'LBC modify');
});

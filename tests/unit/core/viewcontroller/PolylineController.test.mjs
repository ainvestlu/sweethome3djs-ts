// Unit tests of the core's PolylineController (sh3djs/src/core/viewcontroller/PolylineController.ts).
// Expected values: PolylineController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/PolylineController.java`), cited PLC:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray } from '../../support/core.mjs';
import { recordingViewFactory, testPreferences } from '../../support/controller-doubles.mjs';
import { shapeTrace } from '../../support/shape-controller-trace.mjs';
import { tracePreferences } from '../../support/preferences-double.mjs';
import { javaSection, tracer, withoutRuntimeNpeMessages, withUndoExceptions } from '../../support/wizard-trace.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
const { PolylineController, Home, Polyline, Label } = page;
const { CapStyle, JoinStyle, DashStyle, ArrowStyle } = Polyline;
const preferences = testPreferences(page);
const points = (...pairs) => pageArray(page, pairs.map((p) => [...p]));
const newController = (home) => new PolylineController(home, preferences, recordingViewFactory(), null, null);

test('PolylineController(Home, UserPreferences, ViewFactory, ContentManager, UndoableEditSupport) edits nothing when no polyline is selected (PLC:73-85, 124-137)', () => {
  const controller = newController(new Home());
  assert.deepEqual([controller.getThickness(), controller.getCapStyle(), controller.getJoinStyle(), controller.getDashStyle(),
    controller.getDashOffset(), controller.getStartArrowStyle(), controller.getEndArrowStyle(), controller.getColor()],
  [null, null, null, null, null, null, null, null]);
  assert.deepEqual([controller.isCapStyleEditable(), controller.isJoinStyleEditable(), controller.isArrowsStyleEditable()], [false, false, false]);
  assert.equal(controller.isElevationEnabled(), false); // PLC:137
});

test('PolylineController(...) takes the properties the selected polylines have in common (PLC:138-293)', () => {
  const home = new Home();
  const a = new Polyline(points([0, 0], [10, 0], [10, 10]), 3, CapStyle.ROUND, JoinStyle.BEVEL, DashStyle.DOT, ArrowStyle.DELTA, ArrowStyle.OPEN, false, 0xFF112233 | 0);
  const b = new Polyline(points([0, 0], [10, 0]), 3, CapStyle.ROUND, JoinStyle.MITER, DashStyle.DOT, ArrowStyle.DELTA, ArrowStyle.DISC, false, 0xFF112233 | 0);
  home.addPolyline(a);
  home.addPolyline(b);
  home.setSelectedItems(pageArray(page, [a, b]));
  const both = newController(home);
  assert.equal(both.getThickness(), 3); // PLC:143-150
  assert.equal(both.getCapStyle(), CapStyle.ROUND); // PLC:152-170: one of them is open
  assert.equal(both.isCapStyleEditable(), true);
  assert.equal(both.isJoinStyleEditable(), true); // PLC:175-181: a polyline with more than two points
  assert.equal(both.getJoinStyle(), null); // PLC:183-193: BEVEL against MITER
  assert.equal(both.getDashStyle(), DashStyle.DOT); // PLC:198-221
  assert.equal(both.getStartArrowStyle(), ArrowStyle.DELTA); // PLC:236-247
  assert.equal(both.getEndArrowStyle(), null); // PLC:249-258: OPEN against DISC
  assert.equal(both.isArrowsStyleEditable(), true);
  assert.equal(both.getColor(), 0xFF112233 | 0); // PLC:264-274
  assert.equal(both.getElevation(), 0); // PLC:276-283
  assert.equal(both.isElevationEnabled(), false); // PLC:285-292 (Polyline.isVisibleIn3D is false by default)
  // a closed polyline alone: no cap style, no arrows (PLC:152-158, 171-173, 259-262)
  const closed = new Polyline(points([0, 0], [10, 0], [10, 10]), 1, CapStyle.BUTT, JoinStyle.MITER, DashStyle.SOLID, ArrowStyle.NONE, ArrowStyle.NONE, true, 0xFF000000 | 0);
  home.addPolyline(closed);
  home.setSelectedItems(pageArray(page, [closed]));
  const alone = newController(home);
  assert.equal(alone.isCapStyleEditable(), false);
  assert.equal(alone.getCapStyle(), null);
  assert.equal(alone.isArrowsStyleEditable(), false);
  assert.equal(alone.getStartArrowStyle(), null);
  assert.equal(alone.getEndArrowStyle(), null);
  assert.equal(alone.getDashStyle(), DashStyle.SOLID);
});

test('PolylineController.ModifiedPolyline(Polyline) keeps the polyline values and puts them back on reset (PLC:673-715)', () => {
  const polyline = new Polyline(points([0, 0], [10, 0], [10, 10]), 3, CapStyle.ROUND, JoinStyle.BEVEL, DashStyle.DOT, 2, ArrowStyle.DELTA, ArrowStyle.OPEN, false, 0xFF112233 | 0);
  polyline.setVisibleIn3D(true);
  polyline.setElevation(40);
  const modified = new PolylineController.ModifiedPolyline(polyline);
  assert.equal(modified.getPolyline(), polyline); // PLC:700-702
  polyline.setThickness(9);
  polyline.setCapStyle(CapStyle.SQUARE);
  polyline.setJoinStyle(JoinStyle.CURVED);
  polyline.setDashStyle(DashStyle.DASH);
  polyline.setDashOffset(0.5);
  polyline.setStartArrowStyle(ArrowStyle.NONE);
  polyline.setEndArrowStyle(ArrowStyle.DISC);
  polyline.setColor(0xFFAABBCC | 0);
  polyline.setVisibleIn3D(false);
  polyline.setElevation(0);
  modified.reset(); // PLC:704-715
  assert.deepEqual([polyline.getThickness(), polyline.getCapStyle(), polyline.getJoinStyle(), polyline.getDashStyle(),
    polyline.getDashOffset(), polyline.getStartArrowStyle(), polyline.getEndArrowStyle(), polyline.getColor(), polyline.isVisibleIn3D(),
    polyline.getElevation()],
  [3, CapStyle.ROUND, JoinStyle.BEVEL, DashStyle.DOT, 2, ArrowStyle.DELTA, ArrowStyle.OPEN, 0xFF112233 | 0, true, 40]);
});

// The traces below are what the bb90e71 controller prints under OpenJDK 21 (tests/unit/fixtures/shape-controllers/java-output.txt, '@ PC ...'):
// E = a property event of the controller, A = an action, X = an exception, U = an edit posted, F = a view factory call, V = a call of a view,
// P = a call on the preferences, S = a state of the controller, H = the polylines of a home and its selection. A float prints as
// Float.toString, and "double(...)" where the core holds a double.
const FIXTURE = 'shape-controllers';
const KINDS = { THICKNESS: 'float', CAP_STYLE: CapStyle, JOIN_STYLE: JoinStyle, DASH_STYLE: DashStyle, DASH_PATTERN: 'floats', DASH_OFFSET: 'float',
  START_ARROW_STYLE: ArrowStyle, END_ARROW_STYLE: ArrowStyle, COLOR: 'value', ELEVATION: 'float' };
const FLOATS = [7.62, 7.62, 0, -0, 0, NaN, NaN, 1e-45, 3.4028235e38, -1.5, 16777217, 0.1];
const C1 = 0xFF112233 | 0;
const C2 = 0xFF445566 | 0;
const MODEL_KINDS = { THICKNESS: 'float', CAP_STYLE: CapStyle, JOIN_STYLE: JoinStyle, DASH_STYLE: DashStyle, DASH_PATTERN: 'floats', DASH_OFFSET: 'float', START_ARROW_STYLE: ArrowStyle,
  END_ARROW_STYLE: ArrowStyle, COLOR: 'value', ELEVATION: 'float' };
const compare = (t, section) => assert.deepEqual(...withoutRuntimeNpeMessages(withUndoExceptions(t.lines), javaSection(section, FIXTURE)));

/** The state line of a controller and of a polyline, as the Java program prints them. */
function printers(t) {
  const S = shapeTrace(page, t);
  const e = (v) => (v == null ? 'null' : v);
  return {
    S,
    state: (c) => `th=${t.float(c.getThickness())} capEd=${c.isCapStyleEditable()} cap=${S.enumName(CapStyle, c.getCapStyle())} joinEd=${c.isJoinStyleEditable()}`
      + ` join=${S.enumName(JoinStyle, c.getJoinStyle())} dash=${S.enumName(DashStyle, c.getDashStyle())} pat=${S.arr(c.getDashPattern())} off=${t.float(c.getDashOffset())}`
      + ` arrowsEd=${c.isArrowsStyleEditable()} sa=${S.enumName(ArrowStyle, c.getStartArrowStyle())} ea=${S.enumName(ArrowStyle, c.getEndArrowStyle())}`
      + ` col=${e(c.getColor())} elev=${t.float(c.getElevation())} elevEnabled=${e(c.isElevationEnabled())}`,
    polyline: (p) => `th=${t.float(p.getThickness())} cap=${CapStyle[p.getCapStyle()]} join=${JoinStyle[p.getJoinStyle()]} dash=${DashStyle[p.getDashStyle()]}`
      + ` pat=${S.arr(p.getDashPattern())} off=${t.float(p.getDashOffset())} sa=${ArrowStyle[p.getStartArrowStyle()]} ea=${ArrowStyle[p.getEndArrowStyle()]}`
      + ` col=${p.getColor()} v3d=${p.isVisibleIn3D()} elev=${t.float(p.getElevation())} closed=${p.isClosedPath()}`,
  };
}

const polyline = (pairs, thickness, cap, join, dash, offset, start, end, closed, color) => new Polyline(pairs, thickness, cap, join, dash, offset, start, end, closed, color);

function threePolylines(t, home) {
  const a = t.label(polyline([[0, 0], [10, 0], [10, 10]], 3, CapStyle.ROUND, JoinStyle.BEVEL, DashStyle.DOT, 0.5, ArrowStyle.DELTA, ArrowStyle.OPEN, false, C1), 'pa');
  const b = t.label(polyline([[0, 0], [10, 0]], 3, CapStyle.ROUND, JoinStyle.MITER, DashStyle.DOT, 0.5, ArrowStyle.DELTA, ArrowStyle.DISC, false, C1), 'pb');
  const c = t.label(polyline([[0, 0], [10, 0], [20, 5]], 1.5, CapStyle.BUTT, JoinStyle.CURVED, DashStyle.SOLID, 0, ArrowStyle.NONE, ArrowStyle.NONE, true, 0xFFAABBCC | 0), 'pc');
  c.setVisibleIn3D(true);
  c.setElevation(30);
  for (const p of [a, b, c]) {
    home.addPolyline(p);
  }
  return [a, b, c];
}

const homeLine = (t, P, home, ...polylines) => `${polylines.map((p) => `[${t.value(p)} ${P.polyline(p)}] `).join('')}${P.S.sel(home)}`;

test('PolylineController(...) takes the properties the selected polylines share, numbers that differ from themselves included (PLC:122-293; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const P = printers(t);
  const make = (home, undoSupport = null) => new PolylineController(home, tracePreferences(page, t), t.viewFactory(), null, undoSupport);
  const h0 = new Home();
  t.line(`S empty ${P.state(make(h0))}`);
  const ps = threePolylines(t, h0);
  for (const [name, selection] of [['one', [0]], ['a+b', [0, 1]], ['a+c', [0, 2]], ['closed', [2]], ['b+c', [1, 2]]]) {
    h0.setSelectedItems(selection.map((i) => ps[i]));
    t.line(`S ${name} ${P.state(make(h0))}`);
  }
  const h1 = new Home();
  const n1 = polyline([[0, 0], [10, 0]], NaN, CapStyle.BUTT, JoinStyle.MITER, DashStyle.SOLID, NaN, ArrowStyle.NONE, ArrowStyle.NONE, false, 0xFF000000 | 0);
  const n2 = polyline([[0, 0], [10, 0]], NaN, CapStyle.BUTT, JoinStyle.MITER, DashStyle.SOLID, NaN, ArrowStyle.NONE, ArrowStyle.NONE, false, 0xFF000000 | 0);
  n1.setElevation(-0);
  n2.setElevation(0);
  h1.addPolyline(n1);
  h1.addPolyline(n2);
  h1.setSelectedItems([n1, n2]);
  t.line(`S NaN ${P.state(make(h1))}`);
  const v = make(h0);
  t.act('getView', () => {
    v.getView();
    v.getView();
    v.displayView(null);
  });
  t.act('null home', () => new PolylineController(null, tracePreferences(page, t), t.viewFactory(), null, null));
  compare(t, 'PC construct');
});

test('PolylineController(...) and setDashPattern compare dash patterns as Arrays.equals does and hold the floats of the pattern they are given (PLC:198-207, 386-392; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const P = printers(t);
  const make = (home) => new PolylineController(home, tracePreferences(page, t), t.viewFactory(), null, null);
  const hp = new Home();
  const t1 = polyline([[0, 0], [10, 0]], 0.1, CapStyle.BUTT, JoinStyle.MITER, DashStyle.SOLID, 0.1, ArrowStyle.NONE, ArrowStyle.NONE, false, 0xFF000000 | 0);
  const t2 = polyline([[0, 0], [10, 0]], 0.1, CapStyle.BUTT, JoinStyle.MITER, DashStyle.SOLID, 0.1, ArrowStyle.NONE, ArrowStyle.NONE, false, 0xFF000000 | 0);
  t1.setElevation(0.3);
  t2.setElevation(0.3);
  t1.setDashPattern([1.5, NaN, -0]);
  t2.setDashPattern([1.5, NaN, -0]);
  hp.addPolyline(t1);
  hp.addPolyline(t2);
  hp.setSelectedItems([t1, t2]);
  t.line(`S equal customized patterns ${P.state(make(hp))}`);
  t2.setDashPattern([1.5, NaN, 0]);
  t.line(`S patterns differing by a zero sign ${P.state(make(hp))}`);
  t2.setDashPattern([1.5, NaN]);
  t.line(`S patterns of two lengths ${P.state(make(hp))}`);
  t2.setDashPattern([0.1, 0.3]);
  t1.setDashPattern([0.1, 0.3]);
  t.line(`S equal customized float patterns ${P.state(make(hp))}`);
  // the same pattern under two dash styles: DOT and a customized pattern that equals it
  const u1 = polyline([[0, 0], [10, 0]], 1, CapStyle.BUTT, JoinStyle.MITER, DashStyle.DOT, 0, ArrowStyle.NONE, ArrowStyle.NONE, false, 0xFF000000 | 0);
  const u2 = polyline([[0, 0], [10, 0]], 1, CapStyle.BUTT, JoinStyle.MITER, DashStyle.CUSTOMIZED, 0, ArrowStyle.NONE, ArrowStyle.NONE, false, 0xFF000000 | 0);
  u2.setDashPattern([1, 1]);
  const hu = new Home();
  hu.addPolyline(u1);
  hu.addPolyline(u2);
  hu.setSelectedItems([u1, u2]);
  t.line(`S a dot and a customized pattern equal to it ${P.state(make(hu))}`);
  hu.setSelectedItems([u2, u1]);
  t.line(`S a customized pattern and a dot equal to it ${P.state(make(hu))}`);
  const controller = make(new Home());
  P.S.listen(controller, KINDS);
  const [p1, p2, p3, p4, p5, p6, p7] = [[1.5, 2.5], [1.5, 2.5], [0.1, NaN], [0.1, NaN], [-0], [0], []];
  for (const p of [p1, p2, p3, p4, null, null, p5, p6, p7, p7]) {
    t.act(`setDashPattern ${P.S.names(p)}`, () => controller.setDashPattern(p));
  }
  t.line(`S ${P.state(controller)}`);
  const given = [Math.fround(0.1), Math.fround(0.2)];
  t.act('the pattern given is the pattern held', () => {
    controller.setDashPattern(given);
    t.line(`S same=${controller.getDashPattern() === given}`);
  });
  compare(t, 'PC patterns');
});

test('PolylineController setThickness, setDashOffset and setElevation hold the floats they are given, fire Java\'s events and set elevationEnabled (PLC:299-305, 404-410, 483-490; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const P = printers(t);
  const controller = new PolylineController(new Home(), tracePreferences(page, t), t.viewFactory(), null, null);
  P.S.listen(controller, KINDS);
  t.line(`S ${P.state(controller)}`);
  for (const f of FLOATS) {
    t.act(`setThickness ${P.S.name(f)}`, () => controller.setThickness(f));
  }
  for (const f of FLOATS) {
    t.act(`setDashOffset ${P.S.name(f)}`, () => controller.setDashOffset(f));
  }
  for (const f of FLOATS) {
    t.act(`setElevation ${P.S.name(f)}`, () => controller.setElevation(f));
    t.line(`S elevEnabled=${controller.isElevationEnabled()}`);
  }
  t.act('setElevation null', () => controller.setElevation(null));
  t.line(`S elevEnabled=${controller.isElevationEnabled()}`);
  compare(t, 'PC float setters');
});

test('PolylineController setColor and the style setters fire Java\'s events, and a listener added twice is removed once (PLC:108-117, 317-330, 342-362, 367-380, 422-453, 465-471; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const P = printers(t);
  const controller = new PolylineController(new Home(), tracePreferences(page, t), t.viewFactory(), null, null);
  P.S.listen(controller, KINDS);
  for (const c of [C1, C1, C2, null, null, 0]) {
    t.act(`setColor ${c}`, () => controller.setColor(c));
  }
  for (const c of [CapStyle.ROUND, CapStyle.ROUND, null, CapStyle.BUTT]) {
    t.act(`setCapStyle ${P.S.enumName(CapStyle, c)}`, () => controller.setCapStyle(c));
  }
  for (const c of [JoinStyle.CURVED, JoinStyle.CURVED, null]) {
    t.act(`setJoinStyle ${P.S.enumName(JoinStyle, c)}`, () => controller.setJoinStyle(c));
  }
  for (const c of [DashStyle.DASH, DashStyle.DASH, null, DashStyle.CUSTOMIZED]) {
    t.act(`setDashStyle ${P.S.enumName(DashStyle, c)}`, () => controller.setDashStyle(c));
  }
  for (const c of [ArrowStyle.OPEN, ArrowStyle.OPEN, null]) {
    t.act(`setStartArrowStyle ${P.S.enumName(ArrowStyle, c)}`, () => controller.setStartArrowStyle(c));
    t.act(`setEndArrowStyle ${P.S.enumName(ArrowStyle, c)}`, () => controller.setEndArrowStyle(c));
  }
  t.line(`S ${P.state(controller)}`);
  const one = (ev) => t.line(`E1 ${ev.getPropertyName()} ${t.value(ev.getOldValue())} ${t.value(ev.getNewValue())}`);
  t.act('add listener twice, remove once', () => {
    controller.addPropertyChangeListener('COLOR', one);
    controller.addPropertyChangeListener('COLOR', one);
    controller.removePropertyChangeListener('COLOR', one);
    controller.setColor(0xFF010203 | 0);
  });
  compare(t, 'PC setters');
});

test('PolylineController.addPropertyChangeListener and removePropertyChangeListener throw Java\'s NullPointerException for a null property (PLC:108-117; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const controller = new PolylineController(new Home(), tracePreferences(page, t), t.viewFactory(), null, null);
  const listener = () => {};
  t.act('add null property', () => controller.addPropertyChangeListener(null, listener));
  t.act('remove null property', () => controller.removePropertyChangeListener(null, listener));
  compare(t, 'PC null property');
});

test('PolylineController keeps as floats the lengths typed in inches, converted by the preferences\' unit (PLC:299-305, 404-410, 483-490, 616-659; printed by OpenJDK 21)', () => {
  // OpenJDK 21 on bb90e71 prints LengthUnit.INCH.unitToCentimeter of 0.5f, 1.25f, 3.5f, 10.5f and 96f; the page's unit answers doubles
  // (LengthUnit.js, docs/REFACTOR.md item 43): the controller rounds what it is given, so the values that agree reach the polyline as Java's.
  const t = tracer(page);
  const P = printers(t);
  const unit = page.LengthUnit.INCH;
  const java = javaSection('PC units', FIXTURE);
  const inches = java.filter((line) => line.startsWith('S inch ')).map((line) => /^S inch (\S+) = (\S+)$/.exec(line));
  assert.deepEqual(inches.map((m) => Number(m[1])), [0.5, 1.25, 3.5, 10.5, 96]);
  const printed = new Map(inches.map((m) => [Number(m[1]), Math.fround(Number(m[2]))]));
  // the page's double rounds to Java's float for these three (3.5 inches does not: item 43)
  for (const x of [0.5, 1.25, 10.5, 96]) {
    assert.equal(Math.fround(unit.unitToCentimeter(x)), printed.get(x), `${x} inches`);
  }
  const home = new Home();
  const ps = threePolylines(t, home);
  home.setSelectedItems([ps[0]]);
  const support = t.undoSupport();
  const controller = new PolylineController(home, tracePreferences(page, t), t.viewFactory(), null, support);
  for (const line of java.filter((l) => l.startsWith('S inch '))) {
    t.line(line);
  }
  t.act('set 0.5 inch, 1.25 inch and 10.5 inch and modify', () => {
    controller.setThickness(unit.unitToCentimeter(0.5));
    controller.setDashOffset(unit.unitToCentimeter(1.25));
    controller.setElevation(unit.unitToCentimeter(10.5));
    controller.modifyPolylines();
  });
  t.line(`H ${homeLine(t, P, home, ...ps)}`);
  t.act('undo', () => support.edits[0].undo());
  t.line(`H ${homeLine(t, P, home, ...ps)}`);
  t.act('redo', () => support.edits[0].redo());
  t.line(`H ${homeLine(t, P, home, ...ps)}`);
  compare(t, 'PC units');
});

test('PolylineController.modifyPolylines applies the edited values, posts one edit, and undo and redo restore the polylines and the selection (PLC:510-716; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const P = printers(t);
  const home = new Home();
  const ps = threePolylines(t, home);
  const other = t.label(new Label('t', 1, 2), 'label');
  home.addLabel(other);
  home.setSelectedItems([ps[0], other]);
  const support = t.undoSupport();
  const controller = new PolylineController(home, tracePreferences(page, t), t.viewFactory(), null, support);
  P.S.listenModel('M', ps[0], MODEL_KINDS);
  t.line(`H ${homeLine(t, P, home, ...ps)}`);
  t.act('modify unchanged', () => controller.modifyPolylines());
  t.line(`H ${homeLine(t, P, home, ...ps)}`);
  t.act('set values', () => {
    controller.setThickness(0.1);
    controller.setCapStyle(CapStyle.SQUARE);
    controller.setJoinStyle(JoinStyle.ROUND);
    controller.setDashStyle(DashStyle.CUSTOMIZED);
    controller.setDashPattern([3.3, 1.1]);
    controller.setDashOffset(0.3);
    controller.setStartArrowStyle(ArrowStyle.NONE);
    controller.setEndArrowStyle(ArrowStyle.DISC);
    controller.setColor(0xFFABCDEF | 0);
    controller.setElevation(40.1);
  });
  t.line(`S ${P.state(controller)}`);
  t.act('modify', () => controller.modifyPolylines());
  t.line(`H ${homeLine(t, P, home, ...ps)}`);
  home.setSelectedItems([]);
  t.act('undo', () => support.edits[1].undo());
  t.line(`H ${homeLine(t, P, home, ...ps)}`);
  t.act('undo again', () => support.edits[1].undo());
  t.act('redo', () => support.edits[1].redo());
  t.line(`H ${homeLine(t, P, home, ...ps)}`);
  t.act('redo again', () => support.edits[1].redo());
  t.act('undo the unchanged edit and redo it', () => {
    support.edits[0].undo();
    support.edits[0].redo();
  });
  t.line(`H ${homeLine(t, P, home, ...ps)}`);
  compare(t, 'PC modify');
});

test('PolylineController.modifyPolylines keeps the solid style\'s offset at 0, hides in 3D, and leaves what a mixed selection does not share (PLC:632-657; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const P = printers(t);
  const make = (home, support) => new PolylineController(home, tracePreferences(page, t), t.viewFactory(), null, support);
  const h5 = new Home();
  const m5 = threePolylines(t, h5);
  h5.setSelectedItems([m5[2]]);
  const s5 = t.undoSupport();
  const c5 = make(h5, s5);
  t.line(`S ${P.state(c5)}`);
  t.act('solid with an offset, and the 3D view off', () => {
    c5.setDashOffset(0.1);
    c5.setElevation(null);
    c5.modifyPolylines();
  });
  t.line(`S ${P.state(c5)}`);
  t.line(`H ${homeLine(t, P, h5, ...m5)}`);
  t.act('undo', () => s5.edits[0].undo());
  t.line(`H ${homeLine(t, P, h5, ...m5)}`);
  t.act('redo', () => s5.edits[0].redo());
  t.line(`H ${homeLine(t, P, h5, ...m5)}`);
  const h6 = new Home();
  const m6 = threePolylines(t, h6);
  h6.setSelectedItems([m6[0], m6[2]]);
  const s6 = t.undoSupport();
  const c6 = make(h6, s6);
  t.line(`S ${P.state(c6)}`);
  t.act('set the cap style only and modify', () => {
    c6.setCapStyle(CapStyle.SQUARE);
    c6.modifyPolylines();
  });
  t.line(`H ${homeLine(t, P, h6, ...m6)}`);
  t.act('set an elevation and modify', () => {
    c6.setElevation(12.5);
    c6.modifyPolylines();
  });
  t.line(`H ${homeLine(t, P, h6, ...m6)}`);
  t.act('undo twice', () => {
    s6.edits[1].undo();
    s6.edits[0].undo();
  });
  t.line(`H ${homeLine(t, P, h6, ...m6)}`);
  t.act('redo twice', () => {
    s6.edits[0].redo();
    s6.edits[1].redo();
  });
  t.line(`H ${homeLine(t, P, h6, ...m6)}`);
  const h7 = new Home();
  const m7 = threePolylines(t, h7);
  h7.setSelectedItems([m7[0]]);
  const c7 = make(h7, null);
  t.act('customized pattern with a solid style', () => {
    c7.setDashStyle(DashStyle.SOLID);
    c7.setDashPattern([9, 9]);
    c7.modifyPolylines();
  });
  t.line(`H ${homeLine(t, P, h7, ...m7)}`);
  t.act('modify without undo support nor selection', () => {
    h7.setSelectedItems([]);
    c7.modifyPolylines();
  });
  t.line(`H ${homeLine(t, P, h7, ...m7)}`);
  t.act('modify with a selected label only', () => {
    h7.setSelectedItems([t.label(new Label('x', 0, 0), 'label2')]);
    c7.modifyPolylines();
  });
  compare(t, 'PC modify solid, hidden and mixed');
});

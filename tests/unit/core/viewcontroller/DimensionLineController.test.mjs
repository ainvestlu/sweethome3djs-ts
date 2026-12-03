// Unit tests of the core's DimensionLineController (sh3djs/src/core/viewcontroller/DimensionLineController.ts).
// Expected values: DimensionLineController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/DimensionLineController.java`), cited DLC:<line>.
// Java's Float setters are public setX(Float) calling the private setX(Float, boolean) with true: the core has one method with the
// boolean defaulting to true, which these tests call with one argument. Java's (float) casts round to a float: the computed lengths
// and coordinates are compared within 1e-4.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray, plain } from '../../support/core.mjs';
import { recorder, recordingViewFactory, testPreferences, undoRecorder } from '../../support/controller-doubles.mjs';
import { shapeTrace } from '../../support/shape-controller-trace.mjs';
import { tracePreferences } from '../../support/preferences-double.mjs';
import { javaSection, tracer, withoutRuntimeNpeMessages, withUndoExceptions } from '../../support/wizard-trace.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
const { DimensionLineController, Home, DimensionLine, TextStyle } = page;
const { DimensionLineOrientation } = DimensionLineController;
const preferences = testPreferences(page);

const near = (actual, expected, message) => assert.ok(Math.abs(actual - expected) < 1e-4, `${message ?? ''} ${actual} is not ${expected}`);

/** The controller of a new dimension line at (100, 200): ELEVATION, wall height 250 (DLC:97-117). */
function creationController(home = new Home(), undo = undoRecorder(page)) {
  const factory = recordingViewFactory();
  return { controller: new DimensionLineController(home, 100, 200, preferences, factory, undo), home, factory, undo };
}

/** The six end points of the controller, as [xStart, yStart, elevationStart, xEnd, yEnd, elevationEnd]. */
const points = (c) => [c.getXStart(), c.getYStart(), c.getElevationStart(), c.getXEnd(), c.getYEnd(), c.getElevationEnd()];

test('DimensionLineController(Home, UserPreferences, ViewFactory, UndoableEditSupport) edits the selected dimension lines (DLC:80-90, 158-318)', () => {
  const home = new Home();
  const line = new DimensionLine(10, 20, 0, 110, 20, 0, 15);
  line.setColor(0xFF0000);
  line.setVisibleIn3D(false);
  line.setPitch(0);
  home.addDimensionLine(line);
  home.setSelectedItems(pageArray(page, [line]));
  const factory = recordingViewFactory();
  const controller = new DimensionLineController(home, preferences, factory, undoRecorder(page));
  // DLC:172-236: one dimension line: its values; DLC:244-261: PLAN as its elevations are equal
  assert.deepEqual(points(controller), [10, 20, 0, 110, 20, 0]);
  assert.equal(controller.isEditableDistance(), true);
  assert.equal(controller.getOrientation(), DimensionLineOrientation.PLAN);
  assert.equal(controller.getOffset(), 15);
  assert.equal(controller.getLengthFontSize(), 18); // DLC:274-277: no length style, the default text style's size
  assert.equal(controller.getColor(), 0xFF0000);
  assert.equal(controller.isVisibleIn3D(), false);
  assert.equal(controller.getPitch(), 0);
  near(controller.getDistanceToEndPoint(), 100); // DLC:493-503 through the end point setters
  // DLC:126-132: the view of an existing dimension line says it is a modification
  controller.getView();
  assert.deepEqual(factory.calls, [['createDimensionLineView', true, preferences, controller]]);
});

test('DimensionLineController(Home, UserPreferences, ViewFactory, UndoableEditSupport) leaves empty what the selection does not share (DLC:158-318)', () => {
  const home = new Home();
  const first = new DimensionLine(10, 20, 0, 110, 20, 0, 15);
  const second = new DimensionLine(10, 50, 0, 10, 50, 30, 15); // a vertical one
  second.setColor(0x00FF00);
  for (const line of [first, second]) {
    home.addDimensionLine(line);
  }
  home.setSelectedItems(pageArray(page, [first, second]));
  const controller = new DimensionLineController(home, preferences, recordingViewFactory(), undoRecorder(page));
  assert.deepEqual(points(controller), [10, null, 0, null, null, null]); // same xStart and elevationStart only
  assert.equal(controller.isEditableDistance(), false); // DLC:238-244: needs the six values
  assert.equal(controller.getOrientation(), null); // DLC:246-261: a plan line and an elevation one: PLAN is kept only while no line says otherwise
  assert.equal(controller.getOffset(), 15);
  assert.equal(controller.getColor(), null); // first has none, second has one (DLC:279-289)
  // nothing selected: nothing to edit (DLC:156-168)
  home.setSelectedItems(pageArray(page, []));
  const none = new DimensionLineController(home, preferences, recordingViewFactory(), undoRecorder(page));
  assert.deepEqual(points(none), [null, null, null, null, null, null]);
  assert.equal(none.isEditableDistance(), false);
  assert.equal(none.getOrientation(), null);
  assert.equal(none.getOffset(), null);
  assert.equal(none.getLengthFontSize(), null);
  assert.equal(none.getPitch(), null);
});

test('DimensionLineController(Home, float, float, UserPreferences, ViewFactory, UndoableEditSupport) starts a vertical dimension line at the point (DLC:97-117)', () => {
  const { controller, factory } = creationController();
  assert.deepEqual(points(controller), [100, 200, 0, 100, 200, 250]); // DLC:107-111: the wall height of the home (250)
  assert.equal(controller.getDistanceToEndPoint(), 250); // DLC:111
  assert.equal(controller.isEditableDistance(), true); // DLC:109
  assert.equal(controller.getOffset(), 20); // DLC:112
  assert.equal(controller.getOrientation(), DimensionLineOrientation.ELEVATION); // DLC:113
  assert.equal(controller.getLengthFontSize(), 18); // DLC:114: the default text style of a dimension line
  assert.equal(controller.isVisibleIn3D(), true); // DLC:115
  near(controller.getPitch(), -Math.PI / 2); // DLC:116
  assert.equal(controller.getColor(), null);
  controller.getView();
  assert.deepEqual(factory.calls, [['createDimensionLineView', false, preferences, controller]]); // DLC:126-132: a creation
});

// The six point setters (DLC:325-491): [setter, property, other end, orientation that moves the other end with it, new value]
const POINT_SETTERS = [
  ['setXStart', 'X_START', 'xStart', 'xEnd', DimensionLineOrientation.ELEVATION, 130],
  ['setYStart', 'Y_START', 'yStart', 'yEnd', DimensionLineOrientation.ELEVATION, 230],
  ['setElevationStart', 'ELEVATION_START', 'elevationStart', 'elevationEnd', DimensionLineOrientation.PLAN, 40],
  ['setXEnd', 'X_END', 'xEnd', 'xStart', DimensionLineOrientation.ELEVATION, 130],
  ['setYEnd', 'Y_END', 'yEnd', 'yStart', DimensionLineOrientation.ELEVATION, 230],
  ['setElevationEnd', 'ELEVATION_END', 'elevationEnd', 'elevationStart', DimensionLineOrientation.PLAN, 40],
];
const GETTER = { xStart: 'getXStart', yStart: 'getYStart', elevationStart: 'getElevationStart', xEnd: 'getXEnd', yEnd: 'getYEnd', elevationEnd: 'getElevationEnd' };
const lengthOf = (c) => new DimensionLine(...points(c), 0).getLength();

for (const [setter, property, key, other, linkingOrientation, value] of POINT_SETTERS) {
  test(`${setter}(Float) sets the point, and moves ${other} with it only for ${linkingOrientation === DimensionLineOrientation.PLAN ? 'PLAN' : 'ELEVATION'}, else updates the distance (DLC:325-491)`, () => {
    // The orientation that links the two points: the end moves along (DLC:333-335 and the five alike)
    const { controller } = creationController();
    controller.setOrientation(linkingOrientation);
    const listener = recorder();
    controller.addPropertyChangeListener(property, listener);
    controller[setter](value);
    assert.equal(listener.events.length, 1);
    assert.equal(listener.events[0][2], value);
    assert.equal(controller[GETTER[key]](), value);
    assert.equal(controller[GETTER[other]](), value); // linked
    near(controller.getDistanceToEndPoint(), lengthOf(controller));
    // DIAGONAL links nothing: the other end stays and the distance follows the six values (DLC:336-338)
    const { controller: diagonal } = creationController();
    diagonal.setOrientation(DimensionLineOrientation.DIAGONAL);
    const before = points(diagonal);
    diagonal[setter](value);
    const otherIndex = ['xStart', 'yStart', 'elevationStart', 'xEnd', 'yEnd', 'elevationEnd'].indexOf(other);
    assert.equal(diagonal[GETTER[other]](), before[otherIndex]);
    assert.equal(diagonal[GETTER[key]](), value);
    near(diagonal.getDistanceToEndPoint(), lengthOf(diagonal));
  });
}

test('setDistanceToEndPoint(Float) moves the end point along the line (DLC:512-557)', () => {
  const { controller } = creationController();
  controller.setOrientation(DimensionLineOrientation.DIAGONAL);
  controller.setXEnd(100 + 30);
  controller.setYEnd(200 - 40); // the plan angle: atan2(yStart - yEnd, xEnd - xStart) = atan2(40, 30)
  controller.setElevationEnd(0); // flat: the vertical angle is 0
  near(controller.getDistanceToEndPoint(), 50);
  const listener = recorder();
  controller.addPropertyChangeListener('DISTANCE_TO_END_POINT', listener);
  controller.setDistanceToEndPoint(100);
  // DLC:533-538: xEnd = xStart + d cos(plan) cos(vertical), yEnd = yStart - d sin(plan) cos(vertical), elevation = d sin(vertical)
  near(controller.getXEnd(), 100 + 60);
  near(controller.getYEnd(), 200 - 80);
  near(controller.getElevationEnd(), 0);
  assert.equal(controller.getDistanceToEndPoint(), 100);
  assert.deepEqual(listener.events.slice(0, 1), [['DISTANCE_TO_END_POINT', listener.events[0][1], 100]]);
  // DLC:540-546: a null distance clears the end point; a null start point does as well
  controller.setDistanceToEndPoint(null);
  assert.deepEqual([controller.getXEnd(), controller.getYEnd(), controller.getElevationEnd()], [null, null, null]);
});

test('setOrientation(DimensionLineOrientation) sets the pitch of a plan line and rebuilds the end point (DLC:559-605)', () => {
  const { controller } = creationController();
  const listener = recorder();
  controller.addPropertyChangeListener('ORIENTATION', listener);
  controller.setOrientation(DimensionLineOrientation.PLAN);
  // DLC:565-569: a pitch that is neither 0 nor PI / 2 becomes 0; DLC:575-579: the end is the start moved along x by the distance
  assert.equal(controller.getPitch(), 0);
  assert.deepEqual(points(controller), [100, 200, 0, 350, 200, 0]);
  controller.setOrientation(DimensionLineOrientation.ELEVATION);
  // DLC:580-584: the end is above the start by the distance
  assert.deepEqual(points(controller), [100, 200, 0, 100, 200, 250]);
  assert.equal(controller.getPitch(), 0); // only PLAN changes it
  assert.deepEqual(listener.events.map((e) => e[2]), [DimensionLineOrientation.PLAN, DimensionLineOrientation.ELEVATION]);
  controller.setOrientation(DimensionLineOrientation.DIAGONAL); // DLC:585: nothing else for a diagonal line
  assert.deepEqual(points(controller), [100, 200, 0, 100, 200, 250]);
  // a pitch of (float)(PI / 2) is kept for PLAN (DLC:573-577: a float compared with a float, defect 372)
  controller.setPitch(Math.fround(Math.PI / 2));
  controller.setOrientation(DimensionLineOrientation.PLAN);
  assert.equal(controller.getPitch(), Math.fround(Math.PI / 2));
});

test('createDimensionLine(float x7) adds a dimension line made from the edited values, whatever its arguments (DLC:715-723)', () => {
  const { controller, home } = creationController();
  // DLC:717-718: the arguments are not used, the controller's values are
  const line = controller.createDimensionLine(1, 2, 3, 4, 5, 6, 7);
  assert.deepEqual([line.getXStart(), line.getYStart(), line.getElevationStart(), line.getXEnd(), line.getYEnd(), line.getElevationEnd(),
    line.getOffset()], [100, 200, 0, 100, 200, 250, 20]);
  assert.deepEqual(plain(home.getDimensionLines()), [line]); // DLC:719
});

test('createDimensionLine() adds the line, sets its style, color, visibility and pitch, selects it and posts an undoable edit (DLC:726-754)', () => {
  const { controller, home, undo } = creationController();
  controller.setLengthFontSize(24);
  controller.setColor(0x336699);
  controller.setVisibleIn3D(false);
  controller.setPitch(0.5);
  home.setBasePlanLocked(true);
  controller.createDimensionLine();
  const line = home.getDimensionLines()[0];
  assert.equal(line.getLengthStyle().getFontSize(), 24); // DLC:735-738
  assert.equal(line.getColor(), 0x336699);
  assert.equal(line.isVisibleIn3D(), false);
  assert.equal(line.getPitch(), 0.5);
  assert.deepEqual(plain(home.getSelectedItems()), [line]); // DLC:742: doAddAndSelectDimensionLine
  assert.equal(home.isBasePlanLocked(), false);
  assert.equal(undo.edits.length, 1);
  assert.equal(undo.edits[0].getPresentationName(), 'undoCreateDimensionLineName');
  undo.edits[0].undo();
  assert.deepEqual(plain(home.getDimensionLines()), []);
  assert.equal(home.isBasePlanLocked(), true);
  undo.edits[0].redo();
  assert.deepEqual(plain(home.getDimensionLines()), [line]);
});

test('DimensionLineController.ModifiedDimensionLine(DimensionLine) remembers the values of the line and resets them (DLC:995-1034)', () => {
  const line = new DimensionLine(1, 2, 3, 4, 5, 6, 7);
  const style = new TextStyle(20);
  line.setLengthStyle(style);
  line.setColor(0x123456);
  line.setVisibleIn3D(false);
  line.setPitch(0.25);
  const modified = new DimensionLineController.ModifiedDimensionLine(line);
  assert.equal(modified.getDimensionLine(), line);
  line.setXStart(11);
  line.setYEnd(15);
  line.setElevationEnd(16);
  line.setOffset(17);
  line.setLengthStyle(null);
  line.setColor(null);
  line.setVisibleIn3D(true);
  line.setPitch(0);
  modified.reset();
  assert.deepEqual([line.getXStart(), line.getYStart(), line.getElevationStart(), line.getXEnd(), line.getYEnd(), line.getElevationEnd(),
    line.getOffset(), line.getColor(), line.isVisibleIn3D(), line.getPitch()], [1, 2, 3, 4, 5, 6, 7, 0x123456, false, 0.25]);
  assert.equal(line.getLengthStyle(), style);
});

// The traces below are what the bb90e71 controller prints under OpenJDK 21 (tests/unit/fixtures/shape-controllers/java-output.txt, '@ DLC ...'):
// E = a property event of the controller, A = an action, X = an exception, U = an edit posted, F = a view factory call, S = a state of the
// controller, H = the dimension lines of a home and its selection. A float prints as Float.toString, and "double(...)" where the core holds a double.
const FIXTURE = 'shape-controllers';
const KINDS = { X_START: 'float', Y_START: 'float', ELEVATION_START: 'float', X_END: 'float', Y_END: 'float', ELEVATION_END: 'float', DISTANCE_TO_END_POINT: 'float',
  ORIENTATION: DimensionLineOrientation, EDITABLE_DISTANCE: 'value', OFFSET: 'float', LENGTH_FONT_SIZE: 'float', COLOR: 'value', VISIBLE_IN_3D: 'value', PITCH: 'float' };
const FLOATS = [7.62, 7.62, 0, -0, 0, NaN, NaN, 1e-45, 3.4028235e38, -1.5, 16777217, 0.1];
const C1 = 0xFF112233 | 0;
const C2 = 0xFF445566 | 0;
const compare = (t, section) => assert.deepEqual(...withoutRuntimeNpeMessages(withUndoExceptions(t.lines.join('\n').split('\n')), javaSection(section, FIXTURE)));

function printers(t) {
  const S = shapeTrace(page, t);
  const e = (v) => (v == null ? 'null' : v);
  return {
    S,
    state: (c) => `xs=${t.float(c.getXStart())} ys=${t.float(c.getYStart())} es=${t.float(c.getElevationStart())} xe=${t.float(c.getXEnd())} ye=${t.float(c.getYEnd())}`
      + ` ee=${t.float(c.getElevationEnd())} dist=${t.float(c.getDistanceToEndPoint())} editable=${c.isEditableDistance()} orient=${S.enumName(DimensionLineOrientation, c.getOrientation())}`
      + ` off=${t.float(c.getOffset())} size=${t.float(c.getLengthFontSize())} color=${e(c.getColor())} v3d=${e(c.isVisibleIn3D())} pitch=${t.float(c.getPitch())}`,
    line: (d) => `xs=${t.float(d.getXStart())} ys=${t.float(d.getYStart())} es=${t.float(d.getElevationStart())} xe=${t.float(d.getXEnd())} ye=${t.float(d.getYEnd())}`
      + ` ee=${t.float(d.getElevationEnd())} off=${t.float(d.getOffset())} pitch=${t.float(d.getPitch())} color=${e(d.getColor())} v3d=${d.isVisibleIn3D()} style=${S.ts(d.getLengthStyle())}`,
  };
}
const homeLine = (t, P, home, ...lines) => `${lines.map((d) => `[${t.value(d)} ${P.line(d)}] `).join('')}lines=${home.getDimensionLines().length} ${P.S.sel(home)}`;
const nth = (list, i) => (i < list.length ? list[i] : null);
const dline = (t, name, ...v) => t.label(new DimensionLine(...v), name);
const { PLAN, ELEVATION, DIAGONAL } = DimensionLineOrientation;

test('DimensionLineController(Home, ...) takes the properties the selected dimension lines share and their orientation (DLC:158-318; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const P = printers(t);
  const make = (home) => new DimensionLineController(home, tracePreferences(page, t), t.viewFactory(), null);
  const h0 = new Home();
  t.line(`S empty ${P.state(make(h0))}`);
  const plan = dline(t, 'plan', 10, 20, 0, 110, 20, 0, 15);
  const elev = dline(t, 'elev', 5, 5, 0, 5, 5, 250, 10);
  const diag = dline(t, 'diag', 0, 0, 0, 10, 10, 100, 5);
  const plan2 = dline(t, 'plan2', 10, 20, 0, 110, 20, 0, 15);
  plan.setColor(C1);
  plan2.setColor(C1);
  plan.setPitch(1.5);
  plan.setVisibleIn3D(true);
  plan2.setPitch(1.5);
  plan2.setVisibleIn3D(true);
  plan.setLengthStyle(new TextStyle(30));
  plan2.setLengthStyle(new TextStyle(30));
  for (const d of [plan, elev, diag, plan2]) {
    h0.addDimensionLine(d);
  }
  for (const [name, selection] of [['plan', [plan]], ['elevation', [elev]], ['diagonal', [diag]], ['plan+plan2', [plan, plan2]], ['plan+elevation', [plan, elev]],
    ['elevation+plan', [elev, plan]], ['plan+diagonal', [plan, diag]], ['diagonal+plan', [diag, plan]], ['diagonal+elevation', [diag, elev]]]) {
    h0.setSelectedItems(selection);
    t.line(`S ${name} ${P.state(make(h0))}`);
  }
  const v = make(h0);
  t.act('getView', () => {
    v.getView();
    v.getView();
    v.displayView(null);
  });
  t.act('null home', () => new DimensionLineController(null, tracePreferences(page, t), t.viewFactory(), null));
  compare(t, 'DLC construct');
});

test('DimensionLineController(Home, ...) compares coordinates, offsets, pitches and font sizes as Float.equals does (DLC:176-318; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const P = printers(t);
  const make = (home) => new DimensionLineController(home, tracePreferences(page, t), t.viewFactory(), null);
  const h1 = new Home();
  const n1 = dline(t, 'n1', NaN, 0, 0, 10, 0, 0, 0);
  const n2 = dline(t, 'n2', NaN, -0, 0, 10, 0, 0, 0);
  n1.setPitch(NaN);
  n2.setPitch(NaN);
  h1.addDimensionLine(n1);
  h1.addDimensionLine(n2);
  h1.setSelectedItems([n1, n2]);
  t.line(`S NaN and zero signs ${P.state(make(h1))}`);
  n1.setLengthStyle(new TextStyle(NaN));
  n2.setLengthStyle(new TextStyle(NaN));
  n1.setOffset(-0);
  n2.setOffset(0);
  t.line(`S NaN font size and zero offsets ${P.state(make(h1))}`);
  // each of the six coordinates and the offset, two NaN and then 0 against -0
  const fields = ['xStart', 'yStart', 'elevationStart', 'xEnd', 'yEnd', 'elevationEnd', 'offset'];
  fields.forEach((field, k) => {
    for (const pair of [[NaN, NaN], [0, -0]]) {
      const va = [1, 2, 3, 4, 5, 6, 7];
      const vb = [1, 2, 3, 4, 5, 6, 7];
      va[k] = pair[0];
      vb[k] = pair[1];
      const hf = new Home();
      const fa = dline(t, 'fa', ...va);
      const fb = dline(t, 'fb', ...vb);
      hf.addDimensionLine(fa);
      hf.addDimensionLine(fb);
      hf.setSelectedItems([fa, fb]);
      t.line(`S ${field} ${P.S.name(pair[0])},${P.S.name(pair[1])} ${P.state(make(hf))}`);
    }
  });
  compare(t, 'DLC equals');
});

test('DimensionLineController setXStart, setYEnd, setElevationStart, setElevationEnd, setOffset, setLengthFontSize and setPitch hold the floats they are given (DLC:325-488, 624-710; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const P = printers(t);
  const h2 = new Home();
  const only = dline(t, 'only', 10, 20, 0, 110, 20, 0, 15);
  h2.addDimensionLine(only);
  h2.setSelectedItems([only]);
  const s = new DimensionLineController(h2, tracePreferences(page, t), t.viewFactory(), null);
  P.S.listen(s, KINDS);
  t.line(`S ${P.state(s)}`);
  for (const f of FLOATS) {
    t.act(`setXStart ${P.S.name(f)}`, () => s.setXStart(f));
    t.line(`S ${P.state(s)}`);
  }
  for (const f of FLOATS) {
    t.act(`setYEnd ${P.S.name(f)}`, () => s.setYEnd(f));
    t.line(`S ${P.state(s)}`);
  }
  t.act('setXStart 10', () => s.setXStart(10));
  t.act('setYStart 20', () => s.setYStart(20));
  t.act('setXEnd 110', () => s.setXEnd(110));
  t.act('setYEnd 20', () => s.setYEnd(20));
  t.line(`S ${P.state(s)}`);
  for (const f of [7.62, 0, -0, 0, -1.5, 0.1, 16777217]) {
    t.act(`setElevationStart ${P.S.name(f)}`, () => s.setElevationStart(f));
    t.line(`S ${P.state(s)}`);
  }
  for (const f of [7.62, 0.1, -0, 0]) {
    t.act(`setElevationEnd ${P.S.name(f)}`, () => s.setElevationEnd(f));
    t.line(`S ${P.state(s)}`);
  }
  // the start ordinate and the end abscissa, and the distance of a line whose angles are exact, whose end point is then the distance itself
  for (const f of [0.1, 0, -0, 16777217, -1.5]) {
    t.act(`setYStart ${P.S.name(f)}`, () => s.setYStart(f));
    t.line(`S ${P.state(s)}`);
  }
  for (const f of [7.62, 0, -0, 0.1, 16777217]) {
    t.act(`setXEnd ${P.S.name(f)}`, () => s.setXEnd(f));
    t.line(`S ${P.state(s)}`);
  }
  const hd = new Home();
  const dd = dline(t, 'dd', 0, 0, 0, 100, 0, 0, 15);
  hd.addDimensionLine(dd);
  hd.setSelectedItems([dd]);
  const sd = new DimensionLineController(hd, tracePreferences(page, t), t.viewFactory(), null);
  P.S.listen(sd, KINDS);
  for (const f of [7.62, 7.62, 0.1, 16777217, 0]) {
    t.act(`setDistanceToEndPoint ${P.S.name(f)}`, () => sd.setDistanceToEndPoint(f));
    t.line(`S ${P.state(sd)}`);
  }
  for (const f of FLOATS) {
    t.act(`setOffset ${P.S.name(f)}`, () => s.setOffset(f));
  }
  for (const f of FLOATS) {
    t.act(`setLengthFontSize ${P.S.name(f)}`, () => s.setLengthFontSize(f));
  }
  for (const f of FLOATS) {
    t.act(`setPitch ${P.S.name(f)}`, () => s.setPitch(f));
  }
  compare(t, 'DLC float setters');
});

test('DimensionLineController setColor, setVisibleIn3D and setEditableDistance fire Java\'s events (DLC:603-692; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const P = printers(t);
  const s = new DimensionLineController(new Home(), tracePreferences(page, t), t.viewFactory(), null);
  P.S.listen(s, KINDS);
  for (const c of [C1, C1, C2, null, null, 0]) {
    t.act(`setColor ${c}`, () => s.setColor(c));
  }
  for (const b of [true, true, false, null, null, true]) {
    t.act(`setVisibleIn3D ${b}`, () => s.setVisibleIn3D(b));
  }
  for (const b of [true, true, false, false, true]) {
    t.act(`setEditableDistance ${b}`, () => s.setEditableDistance(b));
  }
  compare(t, 'DLC setters');
});

test('DimensionLineController.addPropertyChangeListener and removePropertyChangeListener throw Java\'s NullPointerException for a null property (DLC:144-153; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const s = new DimensionLineController(new Home(), tracePreferences(page, t), t.viewFactory(), null);
  const listener = () => {};
  t.act('add null property', () => s.addPropertyChangeListener(null, listener));
  t.act('remove null property', () => s.removePropertyChangeListener(null, listener));
  compare(t, 'DLC null property');
});

test('DimensionLineController starts a line at the pitch (float)(-Math.PI / 2) and keeps the pitch of a PLAN line at 0 or (float)(Math.PI / 2) (DLC:120, 573-577; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const P = printers(t);
  const cp0 = new DimensionLineController(new Home(), 1, 2, tracePreferences(page, t), t.viewFactory(), null);
  t.line(`S ${P.state(cp0)}`);
  const hq = new Home();
  const dq = dline(t, 'dq', 0, 0, 0, 100, 0, 0, 15);
  hq.addDimensionLine(dq);
  hq.setSelectedItems([dq]);
  const cq = new DimensionLineController(hq, tracePreferences(page, t), t.viewFactory(), null);
  P.S.listen(cq, KINDS);
  for (const pitch of [0, Math.fround(Math.PI / 2), 0.5, Math.fround(-Math.PI / 2), NaN]) {
    t.act(`PLAN with a pitch of ${P.S.name(pitch)}`, () => {
      cq.setOrientation(DIAGONAL);
      cq.setPitch(pitch);
      cq.setOrientation(PLAN);
    });
    t.line(`S ${P.state(cq)}`);
  }
  compare(t, 'DLC pitch');
});

test('DimensionLineController(Home, float, float, ...) holds the floats of its point (DLC:97-117; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const P = printers(t);
  const c9 = new DimensionLineController(new Home(), 16777217, 0.3, tracePreferences(page, t), t.viewFactory(), null);
  t.line(`S x of a float ${t.float(c9.getXStart())} ${t.float(c9.getYEnd())}`);
  const c9b = new DimensionLineController(new Home(), 0.1, 20.7, tracePreferences(page, t), t.viewFactory(), null);
  t.line(`S ${P.state(c9b)}`);
  compare(t, 'DLC creation floats');
});


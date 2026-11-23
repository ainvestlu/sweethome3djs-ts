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
    const listener = recorder(page);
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
  const listener = recorder(page);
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
  const listener = recorder(page);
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
  // a pitch of PI / 2 is kept for PLAN (DLC:566-567)
  controller.setPitch(Math.PI / 2);
  controller.setOrientation(DimensionLineOrientation.PLAN);
  near(controller.getPitch(), Math.PI / 2);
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

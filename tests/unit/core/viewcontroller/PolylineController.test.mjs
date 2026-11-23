// Unit tests of the core's PolylineController (sh3djs/src/core/viewcontroller/PolylineController.ts).
// Expected values: PolylineController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/PolylineController.java`), cited PLC:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray } from '../../support/core.mjs';
import { recordingViewFactory, testPreferences } from '../../support/controller-doubles.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
const { PolylineController, Home, Polyline } = page;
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

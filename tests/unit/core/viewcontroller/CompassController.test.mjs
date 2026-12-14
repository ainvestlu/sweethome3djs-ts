// Unit tests of the core's CompassController (sh3djs/src/core/viewcontroller/CompassController.ts).
// Expected values: CompassController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/CompassController.java`), cited CC:<line>.
// Java's (float)Math.toDegrees/toRadians round to a float: the angles below are compared within 1e-5 degrees or radians.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';
import { recordingViewFactory, testPreferences, undoRecorder } from '../../support/controller-doubles.mjs';
import { javaActLines, javaSection, tracer, withoutRuntimeNpeMessages } from '../../support/wizard-trace.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
const { CompassController, Home } = page;
const preferences = testPreferences(page);

const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-5, `${actual} is not ${expected}`);
const toRadians = (degrees) => degrees * Math.PI / 180;

test('CompassController(Home, UserPreferences, ViewFactory, UndoableEditSupport) edits the values of the home compass (CC:61-70, 102-112)', () => {
  const home = new Home();
  const compass = home.getCompass();
  compass.setX(120);
  compass.setY(-30);
  compass.setDiameter(80);
  compass.setVisible(false);
  compass.setNorthDirection(toRadians(90));
  compass.setLatitude(toRadians(45));
  compass.setLongitude(toRadians(-10));
  compass.setTimeZone('Europe/Madrid');
  const controller = new CompassController(home, preferences, recordingViewFactory(), undoRecorder(page));
  assert.equal(controller.getX(), 120); // CC:104
  assert.equal(controller.getY(), -30); // CC:105
  assert.equal(controller.getDiameter(), 80); // CC:106
  assert.equal(controller.isVisible(), false); // CC:107
  near(controller.getNorthDirectionInDegrees(), 90); // CC:108
  near(controller.getLatitudeInDegrees(), 45); // CC:109
  near(controller.getLongitudeInDegrees(), -10); // CC:110
  assert.equal(controller.getTimeZone(), 'Europe/Madrid'); // CC:111
});

test('CompassController.CompassUndoableEdit(Compass, UserPreferences, float x9, String) undoes and redoes a compass change (CC:308-344)', () => {
  const compass = new Home().getCompass();
  compass.setX(10);
  compass.setY(20);
  compass.setDiameter(100);
  compass.setVisible(true);
  compass.setNorthDirection(0.5);
  compass.setLatitude(0.25);
  compass.setLongitude(0.125);
  compass.setTimeZone('Europe/Paris');
  // CC:313-328: the old values are the compass's at construction, the new ones the arguments
  const edit = new CompassController.CompassUndoableEdit(compass, preferences, 11, 21, 55, false, 1.5, 0.75, 0.375, 'Asia/Tokyo');
  assert.equal(edit.getPresentationName(), 'undoModifyCompassName'); // CC:311
  // the edit changes nothing by itself: the controller applies the change (CC:281)
  assert.deepEqual([compass.getX(), compass.getTimeZone()], [10, 'Europe/Paris']);
  edit.undo(); // CC:332-335
  assert.deepEqual([compass.getX(), compass.getY(), compass.getDiameter(), compass.isVisible(), compass.getNorthDirection(),
    compass.getLatitude(), compass.getLongitude(), compass.getTimeZone()], [10, 20, 100, true, 0.5, 0.25, 0.125, 'Europe/Paris']);
  edit.redo(); // CC:339-342
  assert.deepEqual([compass.getX(), compass.getY(), compass.getDiameter(), compass.isVisible(), compass.getNorthDirection(),
    compass.getLatitude(), compass.getLongitude(), compass.getTimeZone()], [11, 21, 55, false, 1.5, 0.75, 0.375, 'Asia/Tokyo']);
});

// The traces below are what the bb90e71 controller prints under OpenJDK 21 (tests/unit/fixtures/environment-controllers/java-output.txt,
// '@ CC ...'): E = a property event of the controller, H = one of the home's compass, A = an action, X = an exception, U = an edit posted,
// F = a view factory call, V = a call of a view, S = a snapshot. Floats print as Float.toString, and "double(...)" where the core holds
// a double: Java's float fields and parameters are floats (defect 346).
const FS = [7.62, 7.62, 0, -0, 0, NaN, NaN, 1e-45, 3.4028235e38, -1.5, 16777217];
const DEGREES = [0, 45, 90, 33.3, 51.466667, -10, 180, 360, 1e-30, 123456.79, 1e30, NaN, 359.99997];
const RADIANS = [0, 0.5, 1, Math.fround(Math.PI), -2.5, 1e-30, 123456.79, 1e30, NaN, 6.2831855];
const kinds = { X: 'float', Y: 'float', DIAMETER: 'float', VISIBLE: 'value', NORTH_DIRECTION_IN_DEGREES: 'float', LATITUDE_IN_DEGREES: 'float',
  LONGITUDE_IN_DEGREES: 'float', TIME_ZONE: 'value' };
const label = (f) => page.Floats.toString(Math.fround(f));

function controllerState(t, c) {
  return `x=${t.float(c.getX())} y=${t.float(c.getY())} d=${t.float(c.getDiameter())} v=${c.isVisible()} n=${t.float(c.getNorthDirectionInDegrees())}`
    + ` lat=${t.float(c.getLatitudeInDegrees())} long=${t.float(c.getLongitudeInDegrees())} tz=${t.value(c.getTimeZone())}`;
}

function compassState(t, c) {
  return `x=${t.float(c.getX())} y=${t.float(c.getY())} d=${t.float(c.getDiameter())} v=${c.isVisible()} n=${t.float(c.getNorthDirection())}`
    + ` lat=${t.float(c.getLatitude())} long=${t.float(c.getLongitude())} tz=${t.value(c.getTimeZone())}`;
}

test('CompassController\'s float setters take the float of the value, as Java\'s float parameters do, and fire Java\'s events (CC:132-256; defect 346)', () => {
  const t = tracer(page);
  const controller = new CompassController(new Home(), preferences, t.viewFactory(), null);
  t.listenAll(controller, kinds);
  t.line(`S ${controllerState(t, controller)}`);
  for (const f of FS) {
    t.act(`setX ${label(f)}`, () => controller.setX(f));
    t.act(`setY ${label(f)}`, () => controller.setY(f));
    t.act(`setDiameter ${label(f)}`, () => controller.setDiameter(f));
    t.act(`setNorthDirectionInDegrees ${label(f)}`, () => controller.setNorthDirectionInDegrees(f));
    t.act(`setLatitudeInDegrees ${label(f)}`, () => controller.setLatitudeInDegrees(f));
    t.act(`setLongitudeInDegrees ${label(f)}`, () => controller.setLongitudeInDegrees(f));
  }
  t.line(`S ${controllerState(t, controller)}`);
  for (const b of [true, true, false, false, true]) {
    t.act(`setVisible ${b}`, () => controller.setVisible(b));
  }
  t.line(`S ${controllerState(t, controller)}`);
  assert.deepEqual(t.lines, javaSection('CC setters', 'environment-controllers'));
});

test('CompassController.modifyCompass() changes the compass and posts one edit, whose undo and redo restore the floats in Java\'s order (CC:269-344; Review Focus 1; defect 346)', () => {
  const t = tracer(page);
  const home = new Home();
  const compass = home.getCompass();
  t.listenModel('H', compass);
  const undoSupport = t.undoSupport();
  const controller = new CompassController(home, preferences, t.viewFactory(), undoSupport);
  t.line(`S ${controllerState(t, controller)}`);
  t.act('modify unchanged', () => controller.modifyCompass());
  t.line(`S ${compassState(t, compass)}`);
  t.act('set values', () => {
    controller.setX(7.62);
    controller.setY(-3.1);
    controller.setDiameter(81.3);
    controller.setVisible(false);
    controller.setNorthDirectionInDegrees(33.3);
    controller.setLatitudeInDegrees(48.8566);
    controller.setLongitudeInDegrees(2.3522);
    controller.setTimeZone('Europe/Paris');
  });
  t.act('modify', () => controller.modifyCompass());
  // CC:274-276: the edit keeps the (float) of the radians, which the compass's own float setters would hide (it rounds them again)
  for (const field of ['newNorthDirection', 'newLatitude', 'newLongitude']) {
    assert.equal(Math.fround(undoSupport.edits[1][field]), undoSupport.edits[1][field], field);
  }
  t.line(`S ${compassState(t, compass)}`);
  t.act('undo', () => undoSupport.edits[1].undo());
  t.line(`S ${compassState(t, compass)}`);
  t.act('undo again', () => undoSupport.edits[1].undo());
  t.act('redo', () => undoSupport.edits[1].redo());
  t.line(`S ${compassState(t, compass)}`);
  t.act('redo again', () => undoSupport.edits[1].redo());
  t.act('undo the unchanged edit', () => undoSupport.edits[0].undo());
  t.act('redo the unchanged edit', () => undoSupport.edits[0].redo());
  t.line(`S ${compassState(t, compass)}`);
  assert.deepEqual(t.lines, javaSection('CC modify', 'environment-controllers'));
});

test('CompassController converts the angles between degrees and radians as Java\'s (float)Math.toRadians and (float)Math.toDegrees do (CC:110-120, 274-276; Review Focus 4; defect 346)', () => {
  const t = tracer(page);
  for (const d of DEGREES) {
    const home = new Home();
    const controller = new CompassController(home, preferences, t.viewFactory(), new page.UndoableEditSupport());
    controller.setNorthDirectionInDegrees(d);
    controller.setLatitudeInDegrees(d);
    controller.setLongitudeInDegrees(d);
    t.act(`modify degrees ${label(d)}`, () => controller.modifyCompass());
    t.line(`S n=${t.float(home.getCompass().getNorthDirection())} lat=${t.float(home.getCompass().getLatitude())} long=${t.float(home.getCompass().getLongitude())}`);
  }
  for (const r of RADIANS) {
    const home = new Home();
    home.getCompass().setNorthDirection(r);
    home.getCompass().setLatitude(r);
    home.getCompass().setLongitude(r);
    const controller = new CompassController(home, preferences, t.viewFactory(), null);
    t.line(`A read radians ${label(r)}`);
    t.line(`S n=${t.float(controller.getNorthDirectionInDegrees())} lat=${t.float(controller.getLatitudeInDegrees())} long=${t.float(controller.getLongitudeInDegrees())}`);
  }
  assert.deepEqual(t.lines, javaSection('CC angles', 'environment-controllers'));
});

test('CompassController makes its view lazily, once, and reads its home, view factory and undo support where Java does (CC:77-91, 269-282)', () => {
  const t = tracer(page);
  const home = new Home();
  const controller = new CompassController(home, preferences, t.viewFactory(), null);
  t.act('getView twice', () => {
    controller.getView();
    controller.getView();
  });
  t.act('displayView', () => controller.displayView(null));
  t.act('null home', () => new CompassController(null, preferences, t.viewFactory(), null));
  t.act('modify with no undo support', () => {
    controller.setX(55.5);
    controller.modifyCompass();
  });
  t.line(`S ${compassState(t, home.getCompass())}`);
  const edits = t.undoSupport();
  const noPreferences = new CompassController(home, null, t.viewFactory(), edits);
  t.act('modify with no preferences', () => noPreferences.modifyCompass());
  t.act('edit name without preferences', () => edits.edits[0].getPresentationName());
  const noFactory = new CompassController(home, preferences, null, null);
  t.act('getView with no factory', () => noFactory.getView());
  t.act('displayView with no factory', () => noFactory.displayView(null));
  assert.deepEqual(...withoutRuntimeNpeMessages(t.lines, javaSection('CC view and nulls', 'environment-controllers')));
});

test('CompassController.removePropertyChangeListener(Property, PropertyChangeListener) stops the events of that property (CC:103-105)', () => {
  const controller = new CompassController(new Home(), preferences, recordingViewFactory(), null);
  const events = [];
  const listener = (ev) => events.push(ev.getPropertyName());
  controller.addPropertyChangeListener('X', listener);
  controller.setX(1);
  controller.removePropertyChangeListener('X', listener);
  controller.setX(2);
  assert.deepEqual(events, ['X']);
});

test('CompassController.setTimeZone(String) fires when the zone changes and throws Java\'s NullPointerException for null (CC:255-264; defect 347)', () => {
  // printed by OpenJDK 21 on bb90e71: `!timeZone.equals(this.timeZone)` reads the null parameter
  const t = tracer(page);
  const controller = new CompassController(new Home(), preferences, t.viewFactory(), null);
  controller.addPropertyChangeListener('TIME_ZONE', (ev) => t.line(`E ${ev.getPropertyName()} ${t.value(ev.getOldValue())} ${t.value(ev.getNewValue())}`));
  for (const tz of ['UTC', 'Europe/Madrid', 'Europe/Madrid', 'Asia/Tokyo', null, '', '']) {
    t.act(`setTimeZone ${t.value(tz)}`, () => controller.setTimeZone(tz));
  }
  t.line(`S ${controllerState(t, controller)}`);
  assert.deepEqual(t.lines, javaSection('CC time zone', 'environment-controllers'));
});

test('CompassController.addPropertyChangeListener and removePropertyChangeListener throw Java\'s NullPointerException for a null property (CC:96-105; defect 348)', () => {
  // printed by OpenJDK 21 on bb90e71 (tests/unit/fixtures/environment-controllers/java-output.txt, '@ NPL controllers')
  const t = tracer(page);
  const controller = new CompassController(new Home(), preferences, t.viewFactory(), null);
  const listener = () => {};
  t.act('CompassController add', () => controller.addPropertyChangeListener(null, listener));
  t.act('CompassController remove', () => controller.removePropertyChangeListener(null, listener));
  assert.deepEqual(t.lines, javaActLines('NPL controllers', 'environment-controllers', (name) => name.startsWith('CompassController ')));
});

test('an edit a controller makes answers the Java interface name and an UndoManager undoes it (page-code wave, plan 2, P2-T4)', () => {
  const home = new Home();
  const support = new page.UndoableEditSupport();
  const manager = new page.UndoManager();
  support.addUndoableEditListener(manager);
  const edits = [];
  support.addUndoableEditListener({ undoableEditHappened: (ev) => edits.push(ev.getEdit()) });
  const controller = new CompassController(home, preferences, recordingViewFactory(), support);
  const before = home.getCompass().getLatitude();
  controller.setLatitudeInDegrees(12);
  controller.modifyCompass();
  assert.notEqual(home.getCompass().getLatitude(), before);
  assert.equal(edits.length, 1);
  assert.equal(page.Objects.implementsInterface(edits[0], 'javax.swing.undo.UndoableEdit'), true);
  assert.equal(manager.canUndo(), true);
  manager.undo();
  assert.equal(home.getCompass().getLatitude(), before);
});

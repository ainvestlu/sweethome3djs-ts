// Unit tests of the core's ObserverCameraController (sh3djs/src/core/viewcontroller/ObserverCameraController.ts).
// Expected values: ObserverCameraController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/ObserverCameraController.java`), cited OCC:<line>.
// Java's angle fields are floats ((float)Math.toRadians) and the core's are too since defect 349 (each setter rounds with Math.fround): the first tests compare them
// with a double (Math.PI / 2, ...) within 1e-6 (`near`), the floats themselves are pinned exactly further down (`radians`, the OpenJDK 21 fixture).
// Java's public setters call the private two-argument ones with true (OCC:237-239, 263-265, 289-291, 315-317, 341-343, 368-370): the
// core has one method with the boolean defaulting to true, which these tests call with one argument.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';
import { recorder, recordingViewFactory, testPreferences } from '../../support/controller-doubles.mjs';
import { javaActLines, javaSection, tracer, withoutRuntimeNpeMessages } from '../../support/wizard-trace.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
const { ObserverCameraController, Home, Level } = page;
const preferences = testPreferences(page);
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-6, `${actual} is not ${expected}`);

function newController(home = new Home()) {
  const camera = home.getObserverCamera();
  camera.setX(120);
  camera.setY(340);
  camera.setZ(170);
  camera.setYaw(Math.PI / 2);
  camera.setPitch(0.5);
  camera.setFieldOfView(1);
  return { home, controller: new ObserverCameraController(home, preferences, recordingViewFactory()) };
}

test('ObserverCameraController(Home, UserPreferences, ViewFactory) takes the observer camera and the minimum elevation (OCC:65-74, 111-125)', () => {
  const { home, controller } = newController();
  assert.deepEqual([controller.getX(), controller.getY(), controller.getElevation()], [120, 340, 170]); // OCC:113-119
  near(controller.getYaw(), Math.PI / 2); // OCC:120
  near(controller.getPitch(), 0.5);
  near(controller.getFieldOfView(), 1);
  // OCC:268-275, 320-327, 373-380: the angles in degrees follow, rounded
  assert.deepEqual([controller.getYawInDegrees(), controller.getPitchInDegrees(), controller.getFieldOfViewInDegrees()], [90, 29, 57]);
  assert.equal(controller.getMinimumElevation(), 10); // OCC:116-118: no level
  assert.equal(controller.isElevationAdjusted(), true); // OCC:124: the environment's flag (true by default, HomeEnvironment.java:133)
  assert.equal(controller.isObserverCameraElevationAdjustedEditable(), false); // OCC:230-232: less than two levels
  home.addLevel(new Level('Ground', 40, 12, 250));
  home.addLevel(new Level('First', 300, 12, 250));
  const withLevels = new ObserverCameraController(home, preferences, recordingViewFactory());
  assert.equal(withLevels.getMinimumElevation(), 50); // OCC:116-118: 10 + the first level's elevation
  assert.equal(withLevels.isObserverCameraElevationAdjustedEditable(), true);
});

test('ObserverCameraController.setYawInDegrees(int) sets the yaw in radians, and setYaw(float) the degrees (OCC:237-276)', () => {
  const { controller } = newController();
  const listener = recorder();
  controller.addPropertyChangeListener('YAW_IN_DEGREES', listener);
  controller.addPropertyChangeListener('YAW', listener);
  controller.setYawInDegrees(180); // OCC:237-250: YAW_IN_DEGREES, then the yaw (not updating the degrees again)
  assert.deepEqual(listener.events.map((event) => event[0]), ['YAW_IN_DEGREES', 'YAW']);
  near(controller.getYaw(), Math.PI);
  assert.equal(controller.getYawInDegrees(), 180);
  controller.setYawInDegrees(180); // unchanged: nothing (OCC:242)
  assert.equal(listener.events.length, 2);
  controller.setYaw(Math.PI / 4); // OCC:263-276: YAW, then the degrees: round(45)
  assert.deepEqual(listener.events.slice(2).map((event) => event[0]), ['YAW', 'YAW_IN_DEGREES']);
  assert.equal(controller.getYawInDegrees(), 45);
  assert.equal(listener.events[3][2], 45);
});

test('ObserverCameraController.setPitchInDegrees(int) sets the pitch in radians, and setPitch(float) the degrees (OCC:289-328)', () => {
  const { controller } = newController();
  const listener = recorder();
  controller.addPropertyChangeListener('PITCH_IN_DEGREES', listener);
  controller.addPropertyChangeListener('PITCH', listener);
  controller.setPitchInDegrees(60); // OCC:289-302
  assert.deepEqual(listener.events.map((event) => event[0]), ['PITCH_IN_DEGREES', 'PITCH']);
  near(controller.getPitch(), Math.PI / 3);
  assert.equal(controller.getPitchInDegrees(), 60);
  controller.setPitch(-Math.PI / 6); // OCC:315-328
  assert.equal(controller.getPitchInDegrees(), -30);
  assert.deepEqual(listener.events.slice(2).map((event) => event[0]), ['PITCH', 'PITCH_IN_DEGREES']);
});

test('ObserverCameraController.setFieldOfViewInDegrees(int) and setFieldOfViewInDegrees(int, boolean) set the field of view, the second only when asked to (OCC:341-381)', () => {
  const { controller } = newController();
  const listener = recorder();
  controller.addPropertyChangeListener('FIELD_OF_VIEW_IN_DEGREES', listener);
  controller.addPropertyChangeListener('FIELD_OF_VIEW', listener);
  controller.setFieldOfViewInDegrees(90); // OCC:341-343 -> 345-355: true
  assert.deepEqual(listener.events.map((event) => event[0]), ['FIELD_OF_VIEW_IN_DEGREES', 'FIELD_OF_VIEW']);
  near(controller.getFieldOfView(), Math.PI / 2);
  controller.setFieldOfViewInDegrees(60, false); // OCC:345-355: the field of view stays
  assert.equal(controller.getFieldOfViewInDegrees(), 60);
  near(controller.getFieldOfView(), Math.PI / 2);
  assert.equal(listener.events.length, 3);
  controller.setFieldOfViewInDegrees(60, false); // unchanged
  assert.equal(listener.events.length, 3);
  controller.setFieldOfView(Math.PI / 3); // OCC:368-381: FIELD_OF_VIEW, then the degrees: round(60) = 60, already set
  assert.deepEqual(listener.events.slice(3).map((event) => event[0]), ['FIELD_OF_VIEW']);
  controller.setFieldOfView(Math.PI / 4);
  assert.equal(controller.getFieldOfViewInDegrees(), 45);
});

// The traces below are what the bb90e71 controller prints under OpenJDK 21 (tests/unit/fixtures/environment-controllers/java-output.txt,
// '@ OCC ...'): E = a property event of the controller, H = one of the home's observer camera, N = one of its environment, A = an action,
// X = an exception, F = a view factory call, V = a call of a view, S = a snapshot. Floats print as Float.toString, and "double(...)" where
// the core holds a double: Java's x, y, elevation, yaw, pitch and field of view are floats (defect 349).
const FS = [7.62, 7.62, 0, -0, 0, NaN, NaN, 1e-45, 3.4028235e38, -1.5, 16777217];
// (float)Math.toRadians(degrees): OpenJDK 21's Math.toRadians is one multiplication by 0.017453292519943295
const radians = (degrees) => Math.fround(degrees * 0.017453292519943295);
const YAWS = [1.5707964, 1.5707964, 0.5, NaN, NaN, 0.5, radians(0.5), radians(1.5), radians(-0.5), radians(2.5), -0, 0];
const DEGS = [90, 90, 0, -45, 360, -1];
// radians whose degrees leave an int or a long: Math.round(double) saturates at the long, and (int) keeps its low 32 bits (defect 351)
const BIG_YAWS = [1e30, -1e30, Infinity, -Infinity, 3.4028235e38, 1e10, 1e19, -1e19, 1e12];
const BIG_DEGS = [1234567890, 2147483647, -2147483648];
// where the arrows x * Math.PI / 180 and x * 180 / Math.PI differ from Math.toRadians and Math.toDegrees (defect 350): found by an exhaustive search
// of the floats (docs/FORK.md); 1367586143 degrees give the float 23868880 by the arrow and 23868882 by Math.toRadians
const ULP_YAWS = [174196512, 589607680, 2426217472];
const ULP_DEGS = [1367586143, -1367586143];
const kinds = { X: 'float', Y: 'float', ELEVATION: 'float', MINIMUM_ELEVATION: 'float', YAW_IN_DEGREES: 'value', YAW: 'float', PITCH_IN_DEGREES: 'value',
  PITCH: 'float', FIELD_OF_VIEW_IN_DEGREES: 'value', FIELD_OF_VIEW: 'float', OBSERVER_CAMERA_ELEVATION_ADJUSTED: 'value' };
const label = (f) => page.Floats.toString(Math.fround(f));

function controllerState(t, c) {
  return `x=${t.float(c.getX())} y=${t.float(c.getY())} e=${t.float(c.getElevation())} min=${t.float(c.getMinimumElevation())} yawd=${c.getYawInDegrees()}`
    + ` yaw=${t.float(c.getYaw())} pitchd=${c.getPitchInDegrees()} pitch=${t.float(c.getPitch())} fovd=${c.getFieldOfViewInDegrees()}`
    + ` fov=${t.float(c.getFieldOfView())} adj=${c.isElevationAdjusted()} editable=${c.isObserverCameraElevationAdjustedEditable()}`;
}

function cameraState(t, home) {
  const o = home.getObserverCamera();
  return `x=${t.float(o.getX())} y=${t.float(o.getY())} z=${t.float(o.getZ())} yaw=${t.float(o.getYaw())} pitch=${t.float(o.getPitch())}`
    + ` fov=${t.float(o.getFieldOfView())} adj=${home.getEnvironment().isObserverCameraElevationAdjusted()}`;
}

test('ObserverCameraController\'s setters take the float of the value, as Java\'s float parameters do, and fire Java\'s events (OCC:130-195, 237-381; defect 349)', () => {
  const t = tracer(page);
  const controller = new ObserverCameraController(new Home(), preferences, t.viewFactory());
  t.listenAll(controller, kinds);
  t.line(`S ${controllerState(t, controller)}`);
  for (const f of FS) {
    t.act(`setX ${label(f)}`, () => controller.setX(f));
    t.act(`setY ${label(f)}`, () => controller.setY(f));
    t.act(`setElevation ${label(f)}`, () => controller.setElevation(f));
  }
  t.line(`S ${controllerState(t, controller)}`);
  for (const f of YAWS) {
    t.act(`setYaw ${label(f)}`, () => controller.setYaw(f));
    t.act(`setPitch ${label(f)}`, () => controller.setPitch(f));
    t.act(`setFieldOfView ${label(f)}`, () => controller.setFieldOfView(f));
  }
  t.line(`S ${controllerState(t, controller)}`);
  for (const d of DEGS) {
    t.act(`setYawInDegrees ${d}`, () => controller.setYawInDegrees(d));
    t.act(`setPitchInDegrees ${d}`, () => controller.setPitchInDegrees(d));
    t.act(`setFieldOfViewInDegrees ${d}`, () => controller.setFieldOfViewInDegrees(d));
  }
  t.line(`S ${controllerState(t, controller)}`);
  t.act('setFieldOfViewInDegrees 77 false', () => controller.setFieldOfViewInDegrees(77, false));
  t.act('setFieldOfViewInDegrees 77 false again', () => controller.setFieldOfViewInDegrees(77, false));
  t.act('setFieldOfViewInDegrees 78 true', () => controller.setFieldOfViewInDegrees(78, true));
  t.line(`S ${controllerState(t, controller)}`);
  assert.deepEqual(t.lines, javaSection('OCC setters', 'environment-controllers'));
});

function angleScenario(name, yaws, degrees) {
  const t = tracer(page);
  const controller = new ObserverCameraController(new Home(), preferences, t.viewFactory());
  t.listenAll(controller, kinds);
  for (const f of yaws) {
    t.act(`setYaw ${label(f)}`, () => controller.setYaw(f));
    t.act(`setPitch ${label(f)}`, () => controller.setPitch(f));
    t.act(`setFieldOfView ${label(f)}`, () => controller.setFieldOfView(f));
  }
  for (const d of degrees) {
    t.act(`setYawInDegrees ${d}`, () => controller.setYawInDegrees(d));
    t.act(`setPitchInDegrees ${d}`, () => controller.setPitchInDegrees(d));
    t.act(`setFieldOfViewInDegrees ${d}`, () => controller.setFieldOfViewInDegrees(d));
  }
  t.line(`S ${controllerState(t, controller)}`);
  assert.deepEqual(t.lines, javaSection(name, 'environment-controllers'));
}

test('ObserverCameraController turns radians into whole degrees as Java\'s (int)Math.round(Math.toDegrees(...)) does, a long saturating before the int (OCC:267-276, 319-328, 372-381; defect 351)', () => {
  angleScenario('OCC saturation', BIG_YAWS, BIG_DEGS);
});

test('ObserverCameraController converts with Math.toRadians and Math.toDegrees, where the arrows x * Math.PI / 180 and x * 180 / Math.PI are an ulp off (OCC:247, 273, 299, 325, 352, 378; defect 350; Review Focus 4)', () => {
  angleScenario('OCC ulp', ULP_YAWS, ULP_DEGS);
});

test('ObserverCameraController.setElevationAdjusted(boolean) moves the elevation by the selected level, and modifyObserverCamera() writes the camera and the environment (OCC:211-225, 394-421; defect 349)', () => {
  const t = tracer(page);
  const home = new Home();
  home.getObserverCamera().setZ(170);
  const ground = new Level('Ground', 0.3, 12, 250);
  const first = new Level('First', 300.3, 12, 250);
  home.addLevel(ground);
  home.addLevel(first);
  home.setSelectedLevel(first);
  t.listenModel('H', home.getObserverCamera());
  t.listenModel('N', home.getEnvironment(), () => false);
  const controller = new ObserverCameraController(home, preferences, t.viewFactory());
  t.listenAll(controller, kinds);
  t.line(`S ${controllerState(t, controller)}`);
  t.act('setElevationAdjusted false', () => controller.setElevationAdjusted(false));
  t.line(`S ${controllerState(t, controller)}`);
  t.act('setElevationAdjusted false again', () => controller.setElevationAdjusted(false));
  t.act('setElevationAdjusted true', () => controller.setElevationAdjusted(true));
  t.line(`S ${controllerState(t, controller)}`);
  t.act('set values', () => {
    controller.setX(12.34);
    controller.setY(-5.6);
    controller.setElevation(7.77);
    controller.setYaw(0.3);
    controller.setPitch(-0.2);
    controller.setFieldOfView(1.1);
  });
  t.act('modify (adjusted, level 1)', () => controller.modifyObserverCamera());
  t.line(`S ${cameraState(t, home)}`);
  t.act('setElevationAdjusted false', () => controller.setElevationAdjusted(false));
  t.line(`S ${controllerState(t, controller)}`);
  t.act('modify (not adjusted)', () => controller.modifyObserverCamera());
  t.line(`S ${cameraState(t, home)}`);
  t.act('set elevation 0 adjusted', () => {
    controller.setElevationAdjusted(true);
    controller.setElevation(-100);
  });
  t.act('modify (adjusted, below the minimum)', () => controller.modifyObserverCamera());
  t.line(`S ${cameraState(t, home)}`);
  home.setSelectedLevel(null);
  t.act('setElevationAdjusted false without selected level', () => controller.setElevationAdjusted(false));
  t.act('modify without selected level', () => controller.modifyObserverCamera());
  t.line(`S ${cameraState(t, home)}`);
  t.act('setElevationAdjusted true without selected level', () => controller.setElevationAdjusted(true));
  t.act('modify adjusted without selected level', () => controller.modifyObserverCamera());
  t.line(`S ${cameraState(t, home)}`);
  // the camera's events come before the environment's: the modification writes the camera first (OCC:416-421)
  t.act('set the yaw and the field of view and clear the flag', () => {
    controller.setYaw(1.25);
    controller.setFieldOfView(0.9);
    controller.setElevationAdjusted(false);
  });
  t.act('modify the camera and the flag together', () => controller.modifyObserverCamera());
  t.line(`S ${cameraState(t, home)}`);
  const bare = new Home();
  bare.getObserverCamera().setZ(5);
  const bareController = new ObserverCameraController(bare, preferences, t.viewFactory());
  bare.setSelectedLevel(null);
  t.act('modify with no level', () => bareController.modifyObserverCamera());
  t.line(`S ${cameraState(t, bare)} ${controllerState(t, bareController)}`);
  // a selected level the home does not hold: no first level, so the minimum elevation is 10 (OCC:403)
  const stray = new Home();
  stray.getObserverCamera().setZ(5);
  stray.setSelectedLevel(new Level('Stray', 100, 12, 250));
  const strayController = new ObserverCameraController(stray, preferences, t.viewFactory());
  t.act('set elevation -200 with a selected level the home does not hold', () => strayController.setElevation(-200));
  t.act('modify adjusted with that level', () => strayController.modifyObserverCamera());
  t.line(`S ${cameraState(t, stray)} ${controllerState(t, strayController)}`);
  assert.deepEqual(t.lines, javaSection('OCC levels and elevation', 'environment-controllers'));
});

test('ObserverCameraController makes its view lazily, once, and reads its home and view factory where Java does (OCC:79-92, 111-125)', () => {
  const t = tracer(page);
  const home = new Home();
  const controller = new ObserverCameraController(home, preferences, t.viewFactory());
  t.act('getView twice', () => {
    controller.getView();
    controller.getView();
  });
  t.act('displayView', () => controller.displayView(null));
  t.act('null home', () => new ObserverCameraController(null, preferences, t.viewFactory()));
  const noFactory = new ObserverCameraController(home, null, null);
  t.act('getView with no factory', () => noFactory.getView());
  t.act('displayView with no factory', () => noFactory.displayView(null));
  assert.deepEqual(...withoutRuntimeNpeMessages(t.lines, javaSection('OCC view and nulls', 'environment-controllers')));
});

test('ObserverCameraController.addPropertyChangeListener and removePropertyChangeListener throw Java\'s NullPointerException for a null property (OCC:97-106; defect 352)', () => {
  // printed by OpenJDK 21 on bb90e71 (tests/unit/fixtures/environment-controllers/java-output.txt, '@ NPL controllers')
  const t = tracer(page);
  const controller = new ObserverCameraController(new Home(), preferences, t.viewFactory());
  const listener = () => {};
  t.act('ObserverCameraController add', () => controller.addPropertyChangeListener(null, listener));
  t.act('ObserverCameraController remove', () => controller.removePropertyChangeListener(null, listener));
  assert.deepEqual(t.lines, javaActLines('NPL controllers', 'environment-controllers', (name) => name.startsWith('ObserverCameraController ')));
});

test('ObserverCameraController.removePropertyChangeListener(Property, PropertyChangeListener) stops the events of that property (OCC:104-106)', () => {
  const controller = new ObserverCameraController(new Home(), preferences, recordingViewFactory());
  const events = [];
  const listener = (ev) => events.push(ev.getPropertyName());
  controller.addPropertyChangeListener('X', listener);
  controller.setX(1);
  controller.removePropertyChangeListener('X', listener);
  controller.setX(2);
  assert.deepEqual(events, ['X']);
});

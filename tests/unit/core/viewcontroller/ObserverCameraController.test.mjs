// Unit tests of the core's ObserverCameraController (sh3djs/src/core/viewcontroller/ObserverCameraController.ts).
// Expected values: ObserverCameraController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/ObserverCameraController.java`), cited OCC:<line>.
// Java's angle fields are floats ((float)Math.toRadians); the core's are doubles: the radians are compared within 1e-6.
// Java's public setters call the private two-argument ones with true (OCC:237-239, 263-265, 289-291, 315-317, 341-343, 368-370): the
// core has one method with the boolean defaulting to true, which these tests call with one argument.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';
import { recorder, recordingViewFactory, testPreferences } from '../../support/controller-doubles.mjs';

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

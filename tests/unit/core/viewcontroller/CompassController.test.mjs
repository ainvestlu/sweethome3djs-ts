// Unit tests of the core's CompassController (sh3djs/src/core/viewcontroller/CompassController.ts).
// Expected values: CompassController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/CompassController.java`), cited CC:<line>.
// Java's (float)Math.toDegrees/toRadians round to a float: the angles below are compared within 1e-5 degrees or radians.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';
import { recordingViewFactory, testPreferences, undoRecorder } from '../../support/controller-doubles.mjs';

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

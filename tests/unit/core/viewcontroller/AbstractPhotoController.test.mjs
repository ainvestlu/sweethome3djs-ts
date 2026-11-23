// Unit tests of the core's AbstractPhotoController (sh3djs/src/core/viewcontroller/AbstractPhotoController.ts), through a subclass
// as the Java class is abstract. Expected values: AbstractPhotoController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/AbstractPhotoController.java`), cited APC:<line>.
// How PhotoController, PhotosController and VideoController follow the aspect ratio is in AspectRatioControllers.test.mjs. The
// ratios are AspectRatio.java's floats; the sizes below avoid a .5 boundary, so Math.round gives the same integer in both languages.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';
import { recorder, testPreferences } from '../../support/controller-doubles.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
const { AbstractPhotoController, Home, AspectRatio, HomeEnvironment, PropertyChangeEvent } = page;
const preferences = testPreferences(page);

/** The abstract controller: nothing is abstract in the converted class but its Java declaration. */
class TestPhotoController extends AbstractPhotoController {}

const newController = (home = new Home()) => new TestPhotoController(home, preferences, null, null);

test('AbstractPhotoController(Home, UserPreferences, View, ContentManager) edits the environment photo values and follows them (APC:55-72, 132-141)', () => {
  const home = new Home();
  const environment = home.getEnvironment();
  environment.setPhotoAspectRatio(AspectRatio.RATIO_16_9);
  environment.setPhotoWidth(640);
  environment.setPhotoHeight(360);
  environment.setPhotoQuality(2);
  environment.setCeillingLightColor(0x123456);
  const controller = newController(home);
  // APC:132-141 (updateProperties)
  assert.equal(controller.getAspectRatio(), AspectRatio.RATIO_16_9);
  assert.deepEqual([controller.getWidth(), controller.getHeight(), controller.getQuality(), controller.getCeilingLightColor()],
    [640, 360, 2, 0x123456]);
  // APC:65-70: the controller listens to the environment's five properties
  environment.setPhotoWidth(800);
  environment.setPhotoHeight(450);
  environment.setPhotoQuality(3);
  environment.setPhotoAspectRatio(AspectRatio.RATIO_4_3);
  environment.setCeillingLightColor(0x654321);
  assert.deepEqual([controller.getWidth(), controller.getHeight(), controller.getQuality(), controller.getCeilingLightColor()],
    [800, 600, 3, 0x654321]); // APC:155: the new 4:3 ratio sets the height from the width, 800 / (4f/3)
  assert.equal(controller.getAspectRatio(), AspectRatio.RATIO_4_3);
});

test('AbstractPhotoController.EnvironmentChangeListener(AbstractPhotoController) sets the controller from each environment event (APC:78-110)', () => {
  const home = new Home();
  const controller = newController(home);
  const listener = new AbstractPhotoController.EnvironmentChangeListener(controller);
  const event = (name, oldValue, newValue) => new PropertyChangeEvent(home.getEnvironment(), name, oldValue, newValue);
  // APC:90-104 (the width, height, aspect ratio, quality and ceiling light branches), each through the listener alone
  listener.propertyChange(event('PHOTO_QUALITY', 0, 1));
  assert.equal(controller.getQuality(), 1);
  listener.propertyChange(event('CEILING_LIGHT_COLOR', 0, 0xABCDEF));
  assert.equal(controller.getCeilingLightColor(), 0xABCDEF);
  listener.propertyChange(event('PHOTO_ASPECT_RATIO', null, AspectRatio.FREE_RATIO));
  assert.equal(controller.getAspectRatio(), AspectRatio.FREE_RATIO);
  // APC:94-97: setWidth(…, false) and setHeight(…, false) do not touch the other side
  listener.propertyChange(event('PHOTO_WIDTH', 400, 1000));
  assert.deepEqual([controller.getWidth(), controller.getHeight()], [1000, 300]);
  listener.propertyChange(event('PHOTO_HEIGHT', 300, 700));
  assert.deepEqual([controller.getWidth(), controller.getHeight()], [1000, 700]);
  // another property name changes nothing
  listener.propertyChange(event('SKY_COLOR', 0, 1));
  assert.deepEqual([controller.getWidth(), controller.getHeight(), controller.getQuality()], [1000, 700, 1]);
});

test('addPropertyChangeListener(Property, PropertyChangeListener) and removePropertyChangeListener (APC:118-127)', () => {
  const controller = newController();
  const listener = recorder(page);
  controller.addPropertyChangeListener('WIDTH', listener);
  controller.setAspectRatio(AspectRatio.FREE_RATIO);
  controller.setWidth(500);
  controller.setHeight(250); // HEIGHT: not listened
  assert.deepEqual(listener.events, [['WIDTH', 400, 500]]);
  controller.removePropertyChangeListener('WIDTH', listener);
  controller.setWidth(600);
  assert.equal(listener.events.length, 1);
  assert.equal(controller.getWidth(), 600);
});

test('setWidth(int) sets the width, the environment and the height that follows the ratio (APC:170-190)', () => {
  const home = new Home();
  const controller = newController(home);
  const listener = recorder(page);
  controller.addPropertyChangeListener('HEIGHT', listener);
  controller.setAspectRatio(AspectRatio.RATIO_16_9);
  controller.setWidth(1600);
  assert.equal(controller.getHeight(), 900); // APC:185: round(1600 / (16f/9))
  assert.deepEqual([home.getEnvironment().getPhotoWidth(), home.getEnvironment().getPhotoHeight()], [1600, 900]); // APC:188, 220
  assert.deepEqual(listener.events.slice(-1), [['HEIGHT', 225, 900]]);
  controller.setWidth(1600); // APC:175: the same value changes nothing
  assert.equal(listener.events.length, 2);
});

test('setHeight(int) sets the height, the environment and the width that follows the ratio (APC:202-222)', () => {
  const home = new Home();
  const controller = newController(home);
  controller.setAspectRatio(AspectRatio.RATIO_16_9);
  controller.setHeight(500);
  assert.equal(controller.getWidth(), 889); // APC:216-218: round(500 * (16f/9)) = 888.9
  assert.deepEqual([home.getEnvironment().getPhotoWidth(), home.getEnvironment().getPhotoHeight()], [889, 500]);
});

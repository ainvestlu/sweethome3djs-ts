// Unit tests of the core's PhotoController (sh3djs/src/core/viewcontroller/PhotoController.ts).
// Expected values: PhotoController.java and AbstractPhotoController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/PhotoController.java`), cited PHC:<line> and APC:<line>.
// How the photo size follows the aspect ratio is in AspectRatioControllers.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';
import { recorder, recordingViewFactory, testPreferences } from '../../support/controller-doubles.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
const { PhotoController, Home, Camera, AspectRatio } = page;
const { Lens } = Camera;

function setUp(renderer = null) {
  const preferences = testPreferences(page);
  preferences.getPhotoRenderer = () => 'sunflow';
  preferences.setPhotoRenderer = (value) => { preferences.photoRendererSet = value; };
  const home = new Home();
  home.getCamera().setTime(1000);
  home.getCamera().setLens(Lens.FISHEYE);
  if (renderer !== null) {
    home.getCamera().setRenderer(renderer);
  }
  const factory = recordingViewFactory();
  const controller = new PhotoController(home, preferences, null, factory, null);
  return { home, preferences, factory, controller };
}

test('PhotoController(Home, UserPreferences, View, ViewFactory, ContentManager) takes the time, lens and renderer of the camera, and follows the camera (PHC:53-67, 150-162)', () => {
  const { home, controller, preferences } = setUp();
  assert.equal(controller.getTime(), 1000); // PHC:154
  assert.equal(controller.getLens(), Lens.FISHEYE); // PHC:155
  assert.equal(controller.getRenderer(), 'sunflow'); // PHC:156-160: the camera has none: the preferences' renderer
  assert.equal(preferences.photoRendererSet, undefined); // PHC:160: not written back
  // PHC:64: the controller listens to the camera, which updates the properties from it
  home.getCamera().setTime(5000);
  assert.equal(controller.getTime(), 5000);
  // the superclass part: the 400-wide photo of the environment (APC:55-72), made square by the fisheye lens (PHC:155, 196-197)
  assert.deepEqual([controller.getWidth(), controller.getHeight()], [400, 400]);
  assert.equal(controller.getAspectRatio(), AspectRatio.SQUARE_RATIO);
  assert.equal(setUp('sunflow-camera').controller.getRenderer(), 'sunflow-camera'); // PHC:156: the camera's own
});

test('PhotoController.HomeCameraChangeListener(PhotoController) moves the camera listener to the new camera when the home camera changes (PHC:73-91)', () => {
  const { home, controller } = setUp();
  const observer = home.getObserverCamera();
  observer.setTime(7000);
  home.setCamera(observer); // PHC:65, 86-88: Home.CAMERA fires; the listener updates the controller and follows the new camera
  assert.equal(controller.getTime(), 7000);
  observer.setTime(8000);
  assert.equal(controller.getTime(), 8000); // PHC:88: the new camera is listened to
  const top = home.getTopCamera();
  top.setTime(1234);
  assert.equal(controller.getTime(), 8000); // PHC:86: the old camera no longer is (the top camera was the home camera before)
  // the listener class itself: one built over a controller reacts to an event the same way
  const listener = new PhotoController.HomeCameraChangeListener(controller);
  top.setTime(4321);
  home.setCamera(top);
  assert.equal(controller.getTime(), 4321);
  listener.propertyChange({ getSource: () => home, getOldValue: () => top, getNewValue: () => top });
  assert.equal(controller.getTime(), 4321);
});

test('PhotoController.CameraChangeListener(AbstractPhotoController) updates the properties of the controller on each camera change (PHC:97-113)', () => {
  const { home, controller } = setUp();
  const listener = new PhotoController.CameraChangeListener(controller);
  controller.setTime(1000);
  // a camera change that the controller did not hear itself: set the time under its nose, then run the listener
  const camera = home.getCamera();
  camera.removePropertyChangeListener(controller.cameraChangeListener);
  camera.setTime(2500);
  assert.equal(controller.getTime(), 1000);
  listener.propertyChange({ getSource: () => camera });
  assert.equal(controller.getTime(), 2500); // PHC:110: updateProperties
});

test('PhotoController.setRenderer(String) sets the renderer on both cameras and in the preferences (PHC:213-228)', () => {
  const { home, controller, preferences } = setUp();
  const listener = recorder();
  controller.addPropertyChangeListener('RENDERER', listener); // PHC:136-138
  controller.setRenderer('yafaray'); // PHC:213-215: updatePreferences = true
  assert.deepEqual(listener.events, [['RENDERER', 'sunflow', 'yafaray']]);
  assert.equal(home.getTopCamera().getRenderer(), 'yafaray'); // PHC:222-223
  assert.equal(home.getObserverCamera().getRenderer(), 'yafaray');
  assert.equal(preferences.photoRendererSet, 'yafaray'); // PHC:224-226
  controller.setRenderer('yafaray');
  assert.equal(listener.events.length, 1);
  controller.removePropertyChangeListener('RENDERER', listener); // PHC:143-145
  controller.setRenderer('sunflow');
  assert.equal(listener.events.length, 1);
});

test('PhotoController.setLens(Lens) sets the aspect ratio of a spherical or fisheye lens and the lens of the camera (PHC:189-201)', () => {
  const { home, controller } = setUp();
  controller.setLens(Lens.SPHERICAL);
  assert.equal(controller.getAspectRatio(), AspectRatio.RATIO_2_1); // PHC:194-195
  assert.equal(home.getCamera().getLens(), Lens.SPHERICAL); // PHC:199
  controller.setLens(Lens.FISHEYE);
  assert.equal(controller.getAspectRatio(), AspectRatio.SQUARE_RATIO); // PHC:196-197
});

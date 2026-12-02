// Unit tests of the core's PhotoController (sh3djs/src/core/viewcontroller/PhotoController.ts).
// Expected values: PhotoController.java and AbstractPhotoController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/PhotoController.java`), cited PHC:<line> and APC:<line>.
// How the photo size follows the aspect ratio is in AspectRatioControllers.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore } from '../../support/core.mjs';
import { recorder, recordingView, recordingViewFactory, testPreferences } from '../../support/controller-doubles.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
const { PhotoController, Home, Camera, AspectRatio } = page;
const { Lens } = Camera;
const PageTypeError = vm.runInContext('TypeError', page); // the page's TypeError (its own realm): Java's NullPointerException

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

/** Every property change of the controller and of the home environment, in the order they fire: [name, old, new]. */
function trace(controller, environment, names) {
  const log = [];
  const listener = (event) => log.push([`${event.getSource() === environment ? 'ENV ' : ''}${event.getPropertyName()}`,
    event.getOldValue(), event.getNewValue()]);
  for (const name of names) {
    controller.addPropertyChangeListener(name, listener);
  }
  environment.addPropertyChangeListener(listener);
  return log;
}

test('PhotoController.displayView(View) displays the view the factory made (PHC:118-131)', () => {
  const view = recordingView();
  const factory = recordingViewFactory({ createPhotoView: () => view });
  const preferences = testPreferences(page);
  preferences.getPhotoRenderer = () => 'sunflow';
  const controller = new PhotoController(new Home(), preferences, null, factory, null);
  const parent = {};
  controller.displayView(parent);
  assert.deepEqual(view.calls, [['displayView', parent]]); // PHC:130
  assert.equal(controller.getView(), view); // PHC:120-123: made once
  assert.equal(factory.calls.length, 1);
});

test('PhotoController.setLens(Lens) fires LENS, then the aspect ratio it forces, with the environment events in Java order (PHC:189-201)', () => {
  const home = new Home();
  const preferences = testPreferences(page);
  preferences.getPhotoRenderer = () => 'sunflow';
  const controller = new PhotoController(home, preferences, null, recordingViewFactory(), null);
  const log = trace(controller, home.getEnvironment(), ['LENS', 'ASPECT_RATIO', 'HEIGHT']);
  controller.setLens(Lens.SPHERICAL);
  // printed by OpenJDK 21 (the bb90e71 PhotoController on a new Home, width 400): PHC:192-199, APC:146-159
  assert.deepEqual(log, [['LENS', Lens.PINHOLE, Lens.SPHERICAL], ['ASPECT_RATIO', AspectRatio.VIEW_3D_RATIO, AspectRatio.RATIO_2_1],
    ['ENV PHOTO_ASPECT_RATIO', AspectRatio.VIEW_3D_RATIO, AspectRatio.RATIO_2_1], ['HEIGHT', 300, 200], ['ENV PHOTO_HEIGHT', 300, 200]]);
  log.length = 0;
  controller.setLens(Lens.PINHOLE); // PHC:196-197: neither of the two lenses: the ratio stays
  assert.deepEqual(log, [['LENS', Lens.SPHERICAL, Lens.PINHOLE]]);
  assert.equal(home.getCamera().getLens(), Lens.PINHOLE); // PHC:199
});

test('PhotoController.setTime(long) sets the time of the camera without being told back by it (PHC:167-178)', () => {
  const { home, controller } = setUp();
  const listener = recorder();
  controller.addPropertyChangeListener('TIME', listener);
  controller.setTime(12345);
  controller.setTime(12345); // PHC:168: unchanged
  assert.deepEqual(listener.events, [['TIME', 1000, 12345]]); // PHC:171
  assert.equal(home.getCamera().getTime(), 12345); // PHC:174: the camera listener is off while it is set (PHC:173, 175)
  home.getCamera().setTime(999); // and on again afterwards
  assert.deepEqual(listener.events, [['TIME', 1000, 12345], ['TIME', 12345, 999]]);
});

test('PhotoController follows the lens and the renderer of the home camera (PHC:150-162)', () => {
  const { home, controller } = setUp();
  home.getCamera().setLens(Lens.SPHERICAL);
  assert.equal(controller.getLens(), Lens.SPHERICAL); // PHC:155
  assert.equal(controller.getAspectRatio(), AspectRatio.RATIO_2_1); // PHC:194-195
  home.getCamera().setRenderer('yafaray'); // PHC:156-160
  assert.equal(controller.getRenderer(), 'yafaray');
  assert.equal(home.getTopCamera().getRenderer(), 'yafaray'); // PHC:222-223: the renderer goes to both cameras
  assert.equal(home.getObserverCamera().getRenderer(), 'yafaray');
});

test('HomeCameraChangeListener and CameraChangeListener remove themselves when their controller is gone (PHC:80-90, 104-111)', () => {
  const { controller } = setUp();
  const removed = [];
  const source = { removePropertyChangeListener: (...args) => removed.push(args) };
  const homeListener = new PhotoController.HomeCameraChangeListener(controller);
  homeListener.photoController = null; // Java's WeakReference cleared by the garbage collector: PHC:83
  homeListener.propertyChange({ getSource: () => source });
  assert.deepEqual(removed, [['CAMERA', homeListener]]); // PHC:85
  removed.length = 0;
  const cameraListener = new PhotoController.CameraChangeListener(controller);
  cameraListener.photoController = null; // PHC:107
  cameraListener.propertyChange({ getSource: () => source });
  assert.deepEqual(removed, [[cameraListener]]); // PHC:108
});

test('PhotoController.HomeCameraChangeListener throws Java\'s NullPointerException message for a null old or new camera (defect 298)', () => {
  const { home, controller } = setUp();
  const listener = new PhotoController.HomeCameraChangeListener(controller);
  const camera = home.getCamera();
  const event = (oldCamera, newCamera) => ({ getSource: () => home, getOldValue: () => oldCamera, getNewValue: () => newCamera });
  // PHC:86-88, printed by OpenJDK 21 on bb90e71 (the private listener run on a PropertyChangeEvent of the home)
  assert.throws(() => listener.propertyChange(event(null, camera)), (e) => e instanceof PageTypeError && e.message
    === 'Cannot invoke "com.eteks.sweethome3d.model.Camera.removePropertyChangeListener(java.beans.PropertyChangeListener)" because '
    + 'the return value of "java.beans.PropertyChangeEvent.getOldValue()" is null');
  camera.removePropertyChangeListener(controller.cameraChangeListener);
  camera.setTime(2500); // the old camera is left, and the properties are updated before the new camera is read
  assert.throws(() => listener.propertyChange(event(camera, null)), (e) => e instanceof PageTypeError && e.message
    === 'Cannot invoke "com.eteks.sweethome3d.model.Camera.addPropertyChangeListener(java.beans.PropertyChangeListener)" because '
    + 'the return value of "java.beans.PropertyChangeEvent.getNewValue()" is null');
  assert.equal(controller.getTime(), 2500); // PHC:87: updateProperties ran
});

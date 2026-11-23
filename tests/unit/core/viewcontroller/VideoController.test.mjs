// Unit tests of the core's VideoController (sh3djs/src/core/viewcontroller/VideoController.ts).
// Expected values: VideoController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/VideoController.java`), cited VC:<line>.
// How the video size follows the aspect ratio is in AspectRatioControllers.test.mjs. Java's public setWidth(int), setHeight(int) and
// setRenderer(String) call the private two-argument shapes with true (VC:204-206, 230-232, 340-342): the core has one method with the
// boolean defaulting to true, which these tests call with one argument.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray, plain } from '../../support/core.mjs';
import { contentManager, recorder, recordingViewFactory, testPreferences } from '../../support/controller-doubles.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
const { VideoController, Home, AspectRatio } = page;

function setUp() {
  const preferences = testPreferences(page);
  preferences.getPhotoRenderer = () => 'sunflow';
  preferences.setPhotoRenderer = (value) => { preferences.photoRendererSet = value; };
  const home = new Home();
  const manager = contentManager();
  const factory = recordingViewFactory();
  return { home, preferences, manager, factory, controller: new VideoController(home, preferences, factory, manager) };
}

test('VideoController(Home, UserPreferences, ViewFactory, ContentManager) takes the video values of the environment and follows the ceiling light (VC:63-75, 141-160, 81-97)', () => {
  const { home, controller, manager, factory, preferences } = setUp();
  const environment = home.getEnvironment();
  assert.equal(controller.getContentManager(), manager); // VC:120-122
  assert.deepEqual([controller.getFrameRate(), controller.getWidth(), controller.getHeight(), controller.getQuality(), controller.getSpeed()],
    [environment.getVideoFrameRate(), environment.getVideoWidth(), environment.getVideoHeight(), environment.getVideoQuality(),
      environment.getVideoSpeed()]); // VC:143-148
  assert.equal(controller.getAspectRatio(), environment.getVideoAspectRatio());
  assert.equal(controller.getRenderer(), 'sunflow'); // VC:154-158: the camera has none: the preferences'
  assert.equal(controller.getCeilingLightColor(), environment.getCeillingLightColor()); // VC:159
  assert.deepEqual(controller.getCameraPath(), environment.getVideoCameraPath()); // VC:149-150
  // VC:74: a change of the environment's ceiling light updates the controller
  environment.setCeillingLightColor(0x123456);
  assert.equal(controller.getCeilingLightColor(), 0x123456);
  controller.getView();
  assert.deepEqual(factory.calls, [['createVideoView', home, preferences, controller]]);
});

test('VideoController.HomeEnvironmentChangeListener(VideoController) updates the controller from the environment (VC:81-97)', () => {
  const { home, controller } = setUp();
  const listener = new VideoController.HomeEnvironmentChangeListener(controller);
  const environment = home.getEnvironment();
  environment.setVideoWidth(999); // nothing listens to the width: the controller still has the old one
  assert.equal(controller.getWidth(), 320);
  listener.propertyChange({ getSource: () => environment });
  assert.equal(controller.getWidth(), 999); // VC:94: updateProperties
});

test('VideoController.setWidth(int) and setHeight(int) follow the aspect ratio, and store the width in the environment (VC:204-243)', () => {
  const { home, controller } = setUp();
  const listener = recorder();
  controller.addPropertyChangeListener('WIDTH', listener); // VC:127-129
  controller.addPropertyChangeListener('HEIGHT', listener);
  controller.setAspectRatio(AspectRatio.RATIO_16_9);
  listener.events.length = 0;
  controller.setWidth(640); // VC:204-218: HEIGHT follows (360), the environment gets the width
  assert.deepEqual(listener.events, [['WIDTH', 320, 640], ['HEIGHT', 180, 360]]);
  assert.equal(home.getEnvironment().getVideoWidth(), 640);
  controller.setHeight(450); // VC:230-243: WIDTH follows round(450 * 16/9) = 800
  assert.equal(controller.getWidth(), 800);
  assert.equal(home.getEnvironment().getVideoWidth(), 800);
  controller.setWidth(800); // unchanged
  controller.removePropertyChangeListener('WIDTH', listener); // VC:134-136
  controller.setWidth(320);
  assert.equal(listener.events.filter((event) => event[0] === 'WIDTH').length, 2);
});

test('VideoController.setRenderer(String) sets the renderer of the first camera of the path and the preferences (VC:340-359)', () => {
  const { home, controller, preferences } = setUp();
  const listener = recorder();
  controller.addPropertyChangeListener('RENDERER', listener);
  controller.setRenderer('yafaray'); // VC:340-342: updatePreferences = true
  assert.deepEqual(listener.events, [['RENDERER', 'sunflow', 'yafaray']]);
  assert.equal(preferences.photoRendererSet, 'yafaray'); // VC:355-357
  // VC:349-354: with a camera path, its first camera gets the renderer and the path is set again (a copy)
  const first = new page.Camera(0, 0, 100, 0, 0, 1);
  home.getEnvironment().setVideoCameraPath(pageArray(page, [first]));
  controller.setRenderer('sunflow');
  assert.equal(listener.events.length, 2);
  assert.equal(first.getRenderer(), 'sunflow');
  assert.deepEqual(plain(controller.getCameraPath()), [first]); // VC:351-353: setCameraPath of the copy
});

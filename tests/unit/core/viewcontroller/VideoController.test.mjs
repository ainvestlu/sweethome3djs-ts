// Unit tests of the core's VideoController (sh3djs/src/core/viewcontroller/VideoController.ts).
// Expected values: VideoController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/VideoController.java`), cited VC:<line>.
// How the video size follows the aspect ratio is in AspectRatioControllers.test.mjs. Java's public setWidth(int), setHeight(int) and
// setRenderer(String) call the private two-argument shapes with true (VC:204-206, 230-232, 340-342): the core has one method with the
// boolean defaulting to true, which these tests call with one argument.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore, pageArray, plain } from '../../support/core.mjs';
import { javaActLines, tracer } from '../../support/wizard-trace.mjs';
import { ratios } from '../../support/photo-ratio-fixture.mjs';
import { contentManager, recorder, recordingView, recordingViewFactory, testPreferences } from '../../support/controller-doubles.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
const { VideoController, Home, AspectRatio } = page;
const PageTypeError = vm.runInContext('TypeError', page); // the page's TypeError (its own realm): Java's NullPointerException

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

test('VideoController.displayView(View) displays the view the factory made (VC:102-115)', () => {
  const view = recordingView();
  const preferences = testPreferences(page);
  preferences.getPhotoRenderer = () => 'sunflow';
  const controller = new VideoController(new Home(), preferences, recordingViewFactory({ createVideoView: () => view }), null);
  const parent = {};
  controller.displayView(parent);
  assert.deepEqual(view.calls, [['displayView', parent]]); // VC:114
});

test('VideoController takes its time from the first camera of the video path, else from the home camera (VC:149-153)', () => {
  const { home } = setUp();
  const first = new page.Camera(0, 0, 100, 0, 0, 1);
  first.setTime(5000);
  home.getEnvironment().setVideoCameraPath(pageArray(page, [first]));
  const preferences = testPreferences(page);
  preferences.getPhotoRenderer = () => 'sunflow';
  const controller = new VideoController(home, preferences, recordingViewFactory(), null);
  assert.equal(controller.getTime(), 5000); // VC:151-152
  assert.deepEqual(plain(controller.getCameraPath()), [first]); // VC:149-150
});

test('VideoController.setAspectRatio(AspectRatio), setWidth(int) and setHeight(int) fire in Java order (VC:165-246)', () => {
  const { home, controller } = setUp();
  const log = trace(controller, home.getEnvironment(), ['ASPECT_RATIO', 'WIDTH', 'HEIGHT']);
  controller.setAspectRatio(AspectRatio.RATIO_16_9);
  // printed by OpenJDK 21 (the bb90e71 VideoController on a new Home): VC:167-171
  assert.deepEqual(log, [['ASPECT_RATIO', AspectRatio.RATIO_4_3, AspectRatio.RATIO_16_9],
    ['ENV VIDEO_ASPECT_RATIO', AspectRatio.RATIO_4_3, AspectRatio.RATIO_16_9], ['HEIGHT', 240, 180]]);
  log.length = 0;
  controller.setWidth(641); // VC:208-221: WIDTH, the height that follows, then the environment's width
  assert.deepEqual(log, [['WIDTH', 320, 641], ['HEIGHT', 180, 361], ['ENV VIDEO_WIDTH', 320, 641]]);
  log.length = 0;
  controller.setHeight(333); // VC:234-246: HEIGHT, the width that follows, then the environment's width (never its height)
  assert.deepEqual(log, [['HEIGHT', 361, 333], ['WIDTH', 641, 592], ['ENV VIDEO_WIDTH', 641, 592]]);
});

test('VideoController.setAspectRatio(AspectRatio) fires before the environment refuses a ratio without a value (VC:165-172)', () => {
  const { controller } = setUp();
  const listener = recorder();
  controller.addPropertyChangeListener('ASPECT_RATIO', listener);
  assert.throws(() => controller.setAspectRatio(AspectRatio.FREE_RATIO), (e) => /Unsupported aspect ratio FREE_RATIO/.test(e.message));
  // printed by OpenJDK 21: java.lang.IllegalArgumentException "Unsupported aspect ratio FREE_RATIO" from HomeEnvironment, after ASPECT_RATIO
  assert.deepEqual(listener.events, [['ASPECT_RATIO', AspectRatio.RATIO_4_3, AspectRatio.FREE_RATIO]]);
  assert.equal(controller.getAspectRatio(), AspectRatio.FREE_RATIO);
});

test('VideoController.setFrameRate(int) fires the property named QUALITY, as upstream does, and sets the environment (VC:185-194)', () => {
  const { home, controller } = setUp();
  const listener = recorder();
  controller.addPropertyChangeListener('QUALITY', listener);
  controller.addPropertyChangeListener('FRAME_RATE', listener);
  controller.setFrameRate(30);
  controller.setFrameRate(30); // VC:186: unchanged
  assert.deepEqual(listener.events, [['QUALITY', 25, 30]]); // VC:189: Property.QUALITY, not FRAME_RATE
  assert.equal(controller.getFrameRate(), 30);
  assert.equal(home.getEnvironment().getVideoFrameRate(), 30); // VC:191
});

test('VideoController.setQuality(int) keeps the level below getQualityLevelCount() and fires the value it was given (VC:255-264, 295-297)', () => {
  const { home, controller } = setUp();
  const listener = recorder();
  controller.addPropertyChangeListener('QUALITY', listener);
  controller.setQuality(9);
  controller.setQuality(3); // VC:256: unchanged: the held level is 3
  assert.equal(controller.getQuality(), 3); // VC:258: min(9, 4 - 1)
  assert.equal(home.getEnvironment().getVideoQuality(), 3); // VC:260
  assert.deepEqual(listener.events, [['QUALITY', 0, 9]]); // VC:259
  assert.equal(controller.getQualityLevelCount(), 4);
});

test('VideoController.setSpeed(float) fires SPEED and sets the environment (VC:275-284)', () => {
  const { home, controller } = setUp();
  const listener = recorder();
  controller.addPropertyChangeListener('SPEED', listener);
  const old = controller.getSpeed();
  controller.setSpeed(2.5);
  controller.setSpeed(2.5); // VC:276: unchanged
  assert.deepEqual(listener.events, [['SPEED', old, 2.5]]); // VC:279
  assert.equal(home.getEnvironment().getVideoSpeed(), 2.5); // VC:280
});

test('VideoController.setCameraPath(List) and setTime(long) fire their property and set the environment and the camera (VC:309-330)', () => {
  const { home, controller } = setUp();
  const listener = recorder();
  controller.addPropertyChangeListener('CAMERA_PATH', listener);
  controller.addPropertyChangeListener('TIME', listener);
  const first = new page.Camera(0, 0, 100, 0, 0, 1);
  const path = pageArray(page, [first]);
  controller.setCameraPath(path);
  controller.setCameraPath(path); // VC:310: the same list
  assert.equal(listener.events.length, 1);
  assert.deepEqual(listener.events[0].slice(0, 1), ['CAMERA_PATH']);
  assert.deepEqual(plain(home.getEnvironment().getVideoCameraPath()), [first]); // VC:314
  listener.events.length = 0;
  controller.setTime(12345);
  controller.setTime(12345); // VC:322: unchanged
  assert.equal(listener.events.length, 1);
  assert.equal(listener.events[0][2], 12345); // VC:325
  assert.equal(home.getCamera().getTime(), 12345); // VC:326
  assert.equal(controller.getTime(), 12345);
});

test('VideoController.setCeilingLightColor(int) fires the property and sets the environment (VC:371-379)', () => {
  const { home, controller } = setUp();
  const listener = recorder();
  controller.addPropertyChangeListener('CEILING_LIGHT_COLOR', listener);
  const old = controller.getCeilingLightColor();
  controller.setCeilingLightColor(255);
  controller.setCeilingLightColor(255); // VC:372: unchanged
  assert.deepEqual(listener.events, [['CEILING_LIGHT_COLOR', old, 255]]);
  assert.equal(home.getEnvironment().getCeillingLightColor(), 255); // VC:376
});

test('VideoController.setVisualProperty(String, Object) and setHomeProperty(String, String) set the property of the home (VC:392-404)', () => {
  const { home, controller } = setUp();
  controller.setHomeProperty('video.note', 'north');
  assert.equal(home.getProperty('video.note'), 'north'); // VC:403
  controller.setVisualProperty('video.visual', 'blue');
  assert.equal(home.getVisualProperty('video.visual'), 'blue'); // VC:394
});

test('VideoController.HomeEnvironmentChangeListener removes itself from the environment when its controller is gone (VC:88-96)', () => {
  const { controller } = setUp();
  const listener = new VideoController.HomeEnvironmentChangeListener(controller);
  listener.videoController = null; // Java's WeakReference cleared by the garbage collector: VC:90
  const removed = [];
  listener.propertyChange({ getSource: () => ({ removePropertyChangeListener: (...args) => removed.push(args) }) });
  assert.deepEqual(removed, [['CEILING_LIGHT_COLOR', listener]]); // VC:92
});

test('VideoController divides and multiplies by the ratio in floats, as Java does, for every aspect ratio and size 1 to 5000 (defect 291)', () => {
  // VC:172, 212 and 243: Math.round(int / Float) and Math.round(int * Float) are float operations (JLS 5.6.2); the Java values are
  // printed by OpenJDK 21 over every AspectRatio with a value (tests/unit/fixtures/photo-aspect-ratio/java-output.txt: width 18 at
  // RATIO_24_10 gives a height of 7, not the 8 of the double 7.5)
  for (const [name, java] of ratios) {
    const { controller } = setUp();
    controller.setAspectRatio(AspectRatio[name]);
    controller.setWidth(5001);
    const heights = [];
    for (let width = 1; width <= 5000; width++) {
      controller.setWidth(width); // VC:215: the height follows the width
      heights.push(controller.getHeight());
    }
    assert.deepEqual(heights.map((height, index) => [index + 1, height]).filter(([, height], index) => height !== java.width[index]), [],
      `${name}: heights for the widths 1 to 5000`);
    controller.setHeight(5001);
    const widths = [];
    for (let height = 1; height <= 5000; height++) {
      controller.setHeight(height); // VC:240: the width follows the height
      widths.push(controller.getWidth());
    }
    assert.deepEqual(widths.map((width, index) => [index + 1, width]).filter(([, width], index) => width !== java.height[index]), [],
      `${name}: widths for the heights 1 to 5000`);
  }
  const { controller } = setUp();
  controller.setWidth(18);
  controller.setAspectRatio(AspectRatio.RATIO_24_10);
  assert.equal(controller.getHeight(), 7); // VC:172, the ratio itself: round(18 / 2.4f) = round(7.4999995f)
});

test('VideoController gives Java\'s int for a size beyond the int range: Math.round(float) saturates (defect 300)', () => {
  const { home, controller } = setUp();
  controller.setAspectRatio(AspectRatio.SQUARE_RATIO);
  // VC:212 and 243: a width of 2147483647 as a float is 2^31, which Math.round(float) turns to Integer.MAX_VALUE (printed by OpenJDK 21)
  controller.setWidth(2147483647);
  assert.equal(controller.getHeight(), 2147483647);
  controller.setHeight(2147483646);
  controller.setHeight(2147483647);
  assert.equal(controller.getWidth(), 2147483647);
  assert.equal(home.getEnvironment().getVideoWidth(), 2147483647);
});

test('VideoController.setSpeed(float) takes the float of the speed it is given, which it compares, holds and fires (defect 295)', () => {
  const { home, controller } = setUp();
  const listener = recorder();
  controller.addPropertyChangeListener('SPEED', listener);
  const old = controller.getSpeed();
  controller.setSpeed(1.1);
  // VC:275-284, a float parameter. Printed by OpenJDK 21 (the bb90e71 controller, setSpeed(1.1f)): SPEED 0.6666666865348816 ->
  // 1.100000023841858, VIDEO_SPEED of the environment 1.100000023841858, getSpeed() 1.100000023841858
  assert.equal(controller.getSpeed(), Math.fround(1.1)); // VC:277, 288
  assert.deepEqual(listener.events, [['SPEED', old, Math.fround(1.1)]]); // VC:279
  assert.equal(home.getEnvironment().getVideoSpeed(), Math.fround(1.1)); // VC:280
  controller.setSpeed(Math.fround(1.1)); // VC:276: the float held, given as it is: unchanged
  controller.setSpeed(1.1);
  assert.equal(listener.events.length, 1);
});

test('VideoController.setCameraPath(List) fires CAMERA_PATH only for a path that is not equal to the held one, as java.beans does (defect 296)', () => {
  const first = new page.Camera(0, 0, 100, 0, 0, 1);
  const second = new page.Camera(0, 0, 100, 0, 0, 1);
  const preferences = testPreferences(page);
  preferences.getPhotoRenderer = () => 'sunflow';
  preferences.setPhotoRenderer = () => {};
  const home = new Home();
  home.getEnvironment().setVideoCameraPath(pageArray(page, [first, second]));
  const controller = new VideoController(home, preferences, recordingViewFactory(), null);
  const listener = recorder();
  controller.addPropertyChangeListener('CAMERA_PATH', listener);
  controller.addPropertyChangeListener('RENDERER', listener);
  // VC:141-160, 309-318: updateProperties sets the path the environment gives, a new list each time in Java
  // (Collections.unmodifiableList), equal to the held one; PropertyChangeSupport fires nothing for equal lists. Printed by OpenJDK 21:
  // no CAMERA_PATH event for a ceiling light change of the environment, for setRenderer with a path (its copy of the path), nor for
  // an equal path given again with the same cameras
  home.getEnvironment().setCeillingLightColor(0x123456);
  controller.setRenderer('rr'); // VC:349-354: the first camera gets the renderer, the path is set again
  assert.deepEqual(listener.events, [['RENDERER', 'sunflow', 'rr']]);
  assert.equal(first.getRenderer(), 'rr');
  controller.setCameraPath(pageArray(page, [first, second])); // VC:310: another list: it is stored
  assert.equal(listener.events.length, 1); // VC:315: equal to the held list: nothing fired
  assert.deepEqual(plain(home.getEnvironment().getVideoCameraPath()), [first, second]); // VC:317
  controller.setCameraPath(pageArray(page, [second])); // another length
  assert.deepEqual(listener.events.slice(1).map((event) => [event[0], plain(event[1]), plain(event[2])]),
    [['CAMERA_PATH', [first, second], [second]]]);
  controller.setCameraPath(pageArray(page, [first])); // the same length, another camera
  assert.equal(listener.events.length, 3);
  // a null path is not equal to a list (printed by OpenJDK 21: CAMERA_PATH [..] -> null, then null -> []), and two empty ones are
  controller.setCameraPath(null);
  assert.deepEqual([listener.events[3][0], listener.events[3][2]], ['CAMERA_PATH', null]);
  controller.setCameraPath(pageArray(page, []));
  assert.equal(listener.events.length, 5);
  assert.equal(listener.events[4][1], null);
  controller.setCameraPath(pageArray(page, []));
  assert.equal(listener.events.length, 5);
});

test('VideoController.setWidth(int) and setHeight(int) throw Java\'s NullPointerException for a ratio that is null or has no value (defect 301)', () => {
  const { home, controller } = setUp();
  const listener = recorder();
  controller.addPropertyChangeListener('WIDTH', listener);
  controller.addPropertyChangeListener('HEIGHT', listener);
  // VC:165-172: the environment refuses FREE_RATIO (IllegalArgumentException) after the controller holds it; VC:208-221 and 234-246
  // unbox the ratio's null Float. Printed by OpenJDK 21 on bb90e71 compiled with -g: WIDTH 320 -> 500, then the
  // NullPointerException before the environment's width is set; HEIGHT 240 -> 100, then the same
  assert.throws(() => controller.setAspectRatio(AspectRatio.FREE_RATIO), (e) => /Unsupported aspect ratio FREE_RATIO/.test(e.message));
  const unboxing = 'Cannot invoke "java.lang.Float.floatValue()" because the return value of '
    + '"com.eteks.sweethome3d.model.AspectRatio.getValue()" is null';
  assert.throws(() => controller.setWidth(500), (e) => e instanceof PageTypeError && e.message === unboxing);
  assert.deepEqual(listener.events, [['WIDTH', 320, 500]]);
  assert.equal(home.getEnvironment().getVideoWidth(), 320);
  assert.throws(() => controller.setHeight(100), (e) => e instanceof PageTypeError && e.message === unboxing);
  assert.deepEqual(listener.events.slice(1), [['HEIGHT', 240, 100]]);
  controller.setAspectRatio(AspectRatio.RATIO_2_1); // a ratio with a value: the height follows the width (VC:172)
  assert.equal(controller.getHeight(), 250);
  // a null ratio: the environment's TypeError (its own message), then the controller's, which Java's names this.aspectRatio
  assert.throws(() => controller.setAspectRatio(null), (e) => e instanceof PageTypeError);
  const nullRatio = 'Cannot invoke "com.eteks.sweethome3d.model.AspectRatio.getValue()" because "this.aspectRatio" is null';
  assert.throws(() => controller.setWidth(600), (e) => e instanceof PageTypeError && e.message === nullRatio);
  assert.throws(() => controller.setHeight(20), (e) => e instanceof PageTypeError && e.message === nullRatio);
});

test('VideoController.addPropertyChangeListener and removePropertyChangeListener throw Java\'s NullPointerException for a null property (VC:127-140; defect 323)', () => {
  // printed by OpenJDK 21 on bb90e71 (tests/unit/fixtures/choice/java-output.txt, '@ NPL controllers'): `property.name()` of a null enum
  const t = tracer(page);
  const withRenderer = testPreferences(page);
  withRenderer.getPhotoRenderer = () => 'sunflow'; // the page's UserPreferences has none (carry item 26)
  const controller = new VideoController(new Home(), withRenderer, t.factory(), null);
  const listener = () => {};
  t.act('VideoController add', () => controller.addPropertyChangeListener(null, listener));
  t.act('VideoController remove', () => controller.removePropertyChangeListener(null, listener));
  assert.deepEqual(t.lines, javaActLines('NPL controllers', 'choice', (name) => name.startsWith('VideoController ')));
});

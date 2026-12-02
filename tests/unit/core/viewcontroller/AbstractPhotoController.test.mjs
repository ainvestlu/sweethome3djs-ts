// Unit tests of the core's AbstractPhotoController (sh3djs/src/core/viewcontroller/AbstractPhotoController.ts), through a subclass
// as the Java class is abstract. Expected values: AbstractPhotoController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/AbstractPhotoController.java`), cited APC:<line>.
// How PhotoController, PhotosController and VideoController follow the aspect ratio is in AspectRatioControllers.test.mjs. The
// ratios are AspectRatio.java's floats; the sizes below avoid a .5 boundary, so Math.round gives the same integer in both languages.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore } from '../../support/core.mjs';
import { javaActLines, tracer } from '../../support/wizard-trace.mjs';
import { floatOfBits, ratios, views } from '../../support/photo-ratio-fixture.mjs';
import { contentManager, plainView, recorder, testPreferences } from '../../support/controller-doubles.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
const { AbstractPhotoController, Home, AspectRatio, HomeEnvironment, PropertyChangeEvent } = page;
const preferences = testPreferences(page);
const PageTypeError = vm.runInContext('TypeError', page); // the page's TypeError (its own realm): Java's NullPointerException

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
  const listener = recorder();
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
  const listener = recorder();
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

/** Every property change of the controller and of the home environment, in the order they fire: [name, old, new]. */
function trace(controller, environment) {
  const log = [];
  const listener = (event) => log.push([`${event.getSource() === environment ? 'ENV ' : ''}${event.getPropertyName()}`,
    event.getOldValue(), event.getNewValue()]);
  for (const name of ['ASPECT_RATIO', 'WIDTH', 'HEIGHT', 'QUALITY', 'CEILING_LIGHT_COLOR']) {
    controller.addPropertyChangeListener(name, listener);
  }
  environment.addPropertyChangeListener(listener);
  return log;
}

test('getContentManager(), get3DView() and get3DViewAspectRatio() give what the constructor was given and 1 (APC:55-63, 111-113, 294-303)', () => {
  const manager = contentManager();
  const view = plainView('3D');
  const controller = new TestPhotoController(new Home(), preferences, view, manager);
  assert.equal(controller.getContentManager(), manager); // APC:111-113
  assert.equal(controller.get3DView(), view); // APC:301-303
  assert.equal(controller.get3DViewAspectRatio(), 1); // APC:62
  assert.equal(controller.getQualityLevelCount(), 4); // APC:253-255
});

test('setAspectRatio(AspectRatio), setWidth(int) and setHeight(int) fire the controller property then the environment one, in Java order (APC:144-221)', () => {
  const home = new Home();
  const environment = home.getEnvironment();
  const controller = newController(home);
  const log = trace(controller, environment);
  controller.setAspectRatio(AspectRatio.RATIO_16_9);
  // printed by OpenJDK 21 (the bb90e71 AbstractPhotoController on a new Home): APC:146-148 then 155, 188 and 220
  assert.deepEqual(log, [['ASPECT_RATIO', AspectRatio.VIEW_3D_RATIO, AspectRatio.RATIO_16_9],
    ['ENV PHOTO_ASPECT_RATIO', AspectRatio.VIEW_3D_RATIO, AspectRatio.RATIO_16_9], ['HEIGHT', 300, 225], ['ENV PHOTO_HEIGHT', 300, 225]]);
  log.length = 0;
  controller.setWidth(1601);
  // APC:176-189: WIDTH, the height that follows (HEIGHT, then the environment's), and the environment's width last
  assert.deepEqual(log, [['WIDTH', 400, 1601], ['HEIGHT', 225, 901], ['ENV PHOTO_HEIGHT', 225, 901], ['ENV PHOTO_WIDTH', 400, 1601]]);
  log.length = 0;
  controller.setHeight(333); // APC:208-221: HEIGHT, the width that follows, then the environment's height last
  assert.deepEqual(log, [['HEIGHT', 901, 333], ['WIDTH', 1601, 592], ['ENV PHOTO_WIDTH', 1601, 592], ['ENV PHOTO_HEIGHT', 901, 333]]);
});

test('setAspectRatio(AspectRatio) with VIEW_3D_RATIO sets the height from the ratio of the 3D view, unless it is infinite (APC:148-153)', () => {
  const home = new Home();
  const controller = newController(home);
  controller.setAspectRatio(AspectRatio.FREE_RATIO);
  controller.set3DViewAspectRatio(2);
  controller.setWidth(1000);
  assert.equal(controller.getHeight(), 300); // APC:154: FREE_RATIO has no value
  controller.setAspectRatio(AspectRatio.VIEW_3D_RATIO);
  assert.equal(controller.getHeight(), 500); // APC:150-152: round(1000 / 2)
  controller.setAspectRatio(AspectRatio.FREE_RATIO);
  controller.set3DViewAspectRatio(Infinity);
  controller.setAspectRatio(AspectRatio.VIEW_3D_RATIO);
  assert.equal(controller.getHeight(), 500); // APC:151: an infinite ratio leaves the height
});

test('setWidth(int) and setHeight(int) follow the ratio of the 3D view with VIEW_3D_RATIO, unless it is infinite (APC:180-186, 212-218)', () => {
  const controller = newController();
  controller.set3DViewAspectRatio(2);
  controller.setWidth(1000);
  assert.equal(controller.getHeight(), 500); // APC:182: round(1000 / 2)
  controller.setHeight(300);
  assert.equal(controller.getWidth(), 600); // APC:214: round(300 * 2)
  controller.set3DViewAspectRatio(Infinity);
  controller.setWidth(1200);
  assert.equal(controller.getHeight(), 300); // APC:181: nothing follows an infinite ratio
  controller.setHeight(400);
  assert.equal(controller.getWidth(), 1200); // APC:213
});

test('set3DViewAspectRatio(float) fires ASPECT_RATIO and sets the height only with VIEW_3D_RATIO and a finite ratio (APC:279-290)', () => {
  const home = new Home();
  const controller = newController(home);
  const listener = recorder();
  controller.addPropertyChangeListener('ASPECT_RATIO', listener);
  controller.addPropertyChangeListener('HEIGHT', listener);
  controller.set3DViewAspectRatio(2); // APC:280-286
  assert.deepEqual(listener.events, [['ASPECT_RATIO', 1, 2], ['HEIGHT', 300, 200]]); // round(400 / 2)
  controller.set3DViewAspectRatio(2); // APC:280: unchanged
  assert.equal(listener.events.length, 2);
  controller.set3DViewAspectRatio(Infinity); // APC:285: the height stays
  assert.deepEqual(listener.events.slice(2), [['ASPECT_RATIO', 2, Infinity]]);
  controller.setAspectRatio(AspectRatio.RATIO_4_3);
  listener.events.length = 0;
  controller.set3DViewAspectRatio(4); // APC:284: not VIEW_3D_RATIO
  assert.deepEqual(listener.events, [['ASPECT_RATIO', Infinity, 4]]);
  assert.equal(controller.get3DViewAspectRatio(), 4);
});

test('setQuality(int) keeps the level below getQualityLevelCount() and fires the value it was given (APC:234-243)', () => {
  const home = new Home();
  const controller = newController(home);
  const listener = recorder();
  controller.addPropertyChangeListener('QUALITY', listener);
  controller.setQuality(9);
  assert.equal(controller.getQuality(), 3); // APC:237: min(9, 4 - 1)
  assert.equal(home.getEnvironment().getPhotoQuality(), 3); // APC:239
  assert.deepEqual(listener.events, [['QUALITY', 0, 9]]); // APC:238: the old and the given value
  controller.setQuality(2);
  controller.setQuality(2); // APC:235: unchanged
  assert.deepEqual(listener.events, [['QUALITY', 0, 9], ['QUALITY', 3, 2]]);
});

test('setCeilingLightColor(int) fires the property and sets the environment (APC:260-268)', () => {
  const home = new Home();
  const controller = newController(home);
  const listener = recorder();
  controller.addPropertyChangeListener('CEILING_LIGHT_COLOR', listener);
  const old = controller.getCeilingLightColor();
  controller.setCeilingLightColor(255);
  controller.setCeilingLightColor(255); // APC:261: unchanged
  assert.deepEqual(listener.events, [['CEILING_LIGHT_COLOR', old, 255]]);
  assert.equal(home.getEnvironment().getCeillingLightColor(), 255); // APC:265
});

test('setVisualProperty(String, Object) and setHomeProperty(String, String) set the property of the home (APC:310-322)', () => {
  const home = new Home();
  const controller = newController(home);
  controller.setHomeProperty('photo.note', 'north');
  assert.equal(home.getProperty('photo.note'), 'north'); // APC:321
  controller.setVisualProperty('photo.visual', 'blue');
  assert.equal(home.getVisualProperty('photo.visual'), 'blue'); // APC:312
});

test('EnvironmentChangeListener removes itself from the environment when its controller is gone (APC:87-93)', () => {
  const controller = newController();
  const listener = new AbstractPhotoController.EnvironmentChangeListener(controller);
  listener.photoController = null; // Java's WeakReference cleared by the garbage collector: APC:87
  const removed = [];
  const environment = { removePropertyChangeListener: (name, removedListener) => removed.push([name, removedListener]) };
  listener.propertyChange({ getSource: () => environment, getPropertyName: () => 'PHOTO_WIDTH' });
  assert.deepEqual(removed, ['PHOTO_WIDTH', 'PHOTO_HEIGHT', 'PHOTO_ASPECT_RATIO', 'PHOTO_QUALITY', 'CEILING_LIGHT_COLOR']
    .map((name) => [name, listener])); // APC:89-93
});

/** The mismatches of a loop as [size, got, Java's], none when every value is Java's. */
const mismatches = (got, java) => got.map((value, index) => [index + 1, value, java[index]]).filter(([, value, expected]) => !Object.is(value, expected));

test('AbstractPhotoController divides and multiplies by the ratio in floats, as Java does, for every aspect ratio and size 1 to 5000 (defect 292)', () => {
  // APC:155, 185 and 217: Math.round(int / Float) and Math.round(int * Float) are float operations (JLS 5.6.2); the Java values are
  // printed by OpenJDK 21 over every AspectRatio with a value (tests/unit/fixtures/photo-aspect-ratio/java-output.txt: width 18 at
  // RATIO_24_10 gives a height of 7, not the 8 of the double 7.5)
  for (const [name, java] of ratios) {
    const controller = newController();
    controller.setAspectRatio(AspectRatio[name]);
    controller.setWidth(5001);
    const heights = [];
    for (let width = 1; width <= 5000; width++) {
      controller.setWidth(width); // APC:185: the height follows the width
      heights.push(controller.getHeight());
    }
    assert.deepEqual(mismatches(heights, java.width), [], `${name}: heights for the widths 1 to 5000`);
    controller.setHeight(5001);
    const widths = [];
    for (let height = 1; height <= 5000; height++) {
      controller.setHeight(height); // APC:217: the width follows the height
      widths.push(controller.getWidth());
    }
    assert.deepEqual(mismatches(widths, java.height), [], `${name}: widths for the heights 1 to 5000`);
  }
  const controller = newController();
  controller.setWidth(18);
  controller.setAspectRatio(AspectRatio.RATIO_24_10);
  assert.equal(controller.getHeight(), 7); // APC:155, the ratio itself: round(18 / 2.4f) = round(7.4999995f)
});

/** Asserts every size of the fixture's 3D view ratio <code>bits</code> against Java's: APC:152, 182, 214 and 286. */
function assert3DViewRatio(bits, java) {
  const view = floatOfBits(bits);
  const controller = newController(); // VIEW_3D_RATIO
  controller.set3DViewAspectRatio(view);
  controller.setWidth(301);
  const heights = [];
  for (let width = 1; width <= 300; width++) {
    controller.setWidth(width); // APC:182
    heights.push(controller.getHeight());
  }
  assert.deepEqual(mismatches(heights, java.width), [], `${view}: heights for the widths 1 to 300`);
  controller.setHeight(301);
  const widths = [];
  for (let height = 1; height <= 300; height++) {
    controller.setHeight(height); // APC:214
    widths.push(controller.getWidth());
  }
  assert.deepEqual(mismatches(widths, java.height), [], `${view}: widths for the heights 1 to 300`);
  // APC:152 (the ratio of the photo becomes the 3D view's) and APC:286 (the ratio of the 3D view changes), at the width 300
  controller.setWidth(300);
  controller.setAspectRatio(AspectRatio.FREE_RATIO);
  controller.setHeight(1);
  controller.setAspectRatio(AspectRatio.VIEW_3D_RATIO);
  assert.ok(Object.is(controller.getHeight(), java.width[299]), `${view}: setAspectRatio(VIEW_3D_RATIO)`);
  controller.set3DViewAspectRatio(1);
  controller.set3DViewAspectRatio(view);
  assert.ok(Object.is(controller.getHeight(), java.width[299]), `${view}: set3DViewAspectRatio`);
}

/** The ratios of the fixture a controller accepts: Java keeps the height when the ratio of the 3D view is +Infinity, and 1 is the first. */
const viewRatios = () => [...views].filter(([bits]) => floatOfBits(bits) !== Infinity && floatOfBits(bits) !== 1);
const isUsual = (bits) => floatOfBits(bits) > 1e-6 && floatOfBits(bits) < 1e6;

test('AbstractPhotoController divides and multiplies by the ratio of the 3D view in floats, as Java does (defect 292)', () => {
  // APC:152, 182, 214 and 286, the same idiom with the float view3DAspectRatio; the ratios are the floats of the fixture
  for (const [bits, java] of viewRatios().filter(([bits]) => isUsual(bits))) {
    assert3DViewRatio(bits, java);
  }
});

test('AbstractPhotoController gives Java\'s int for a size that is infinite, NaN, huge or negative: Math.round(float) saturates (defect 294)', () => {
  // APC:152, 182, 214 and 286 with the 3D view ratios 0f, -0f, NaN, -Infinity, 1e-30f, 3e38f and -2f of the fixture (printed by
  // OpenJDK 21): Math.round(float) gives Integer.MAX_VALUE for 400 / 0f, 0 for NaN and for -0.5f, Integer.MIN_VALUE for 400 / -0f
  for (const [bits, java] of viewRatios().filter(([bits]) => !isUsual(bits))) {
    assert3DViewRatio(bits, java);
  }
  const controller = newController();
  const listener = recorder();
  controller.addPropertyChangeListener('HEIGHT', listener);
  controller.set3DViewAspectRatio(0);
  assert.deepEqual(listener.events, [['HEIGHT', 300, 2147483647]]); // APC:286: round(400 / 0f)
  assert.equal(controller.get3DViewAspectRatio(), 0);
  // the ratio of an aspect ratio with a value gives the int range too: a width of 2147483647 as a float is 2^31
  controller.setAspectRatio(AspectRatio.FREE_RATIO);
  controller.setWidth(2147483647);
  controller.setAspectRatio(AspectRatio.SQUARE_RATIO); // APC:155: round(2.14748365E9f / 1f), printed by OpenJDK 21: 2147483647
  assert.equal(controller.getHeight(), 2147483647);
  controller.setWidth(5);
  controller.setWidth(2147483647); // APC:185, the same
  assert.equal(controller.getHeight(), 2147483647);
  controller.setHeight(2147483646);
  controller.setHeight(2147483647); // APC:217: round(2.14748365E9f * 1f): 2147483647, not 2^31
  assert.equal(controller.getWidth(), 2147483647);
});

test('set3DViewAspectRatio(float) takes the float of the ratio it is given, which it compares, holds and fires (defect 293)', () => {
  const controller = newController();
  const listener = recorder();
  controller.addPropertyChangeListener('ASPECT_RATIO', listener);
  controller.addPropertyChangeListener('HEIGHT', listener);
  // APC:279-286: a float parameter. Printed by OpenJDK 21 (the bb90e71 controller, set3DViewAspectRatio(1.1f) after a width of 400
  // and the ratio VIEW_3D_RATIO): ASPECT_RATIO 1.0 -> 1.100000023841858, the ratio held 1.100000023841858, the height 364
  controller.set3DViewAspectRatio(1.1);
  assert.equal(controller.get3DViewAspectRatio(), Math.fround(1.1)); // APC:281, 295
  assert.deepEqual(listener.events, [['ASPECT_RATIO', 1, Math.fround(1.1)], ['HEIGHT', 300, 364]]); // APC:282, 286: round(400 / 1.1f)
  controller.set3DViewAspectRatio(Math.fround(1.1)); // APC:280: the float held, given as it is: unchanged
  controller.set3DViewAspectRatio(1.1);
  assert.equal(listener.events.length, 2);
  // 0.3333333333333333 is not a float: Java's caller passes 0.33333334f (0.3333333432674408)
  controller.set3DViewAspectRatio(1 / 3);
  assert.equal(controller.get3DViewAspectRatio(), 0.3333333432674408);
  assert.deepEqual(listener.events.slice(2).map((event) => event[0]), ['ASPECT_RATIO', 'HEIGHT']);
  assert.deepEqual(listener.events[2], ['ASPECT_RATIO', Math.fround(1.1), 0.3333333432674408]);
});

test('setWidth(int) and setHeight(int) throw Java\'s NullPointerException when no aspect ratio is held, after firing their property (defect 299)', () => {
  const home = new Home();
  const controller = newController(home);
  const listener = recorder();
  controller.addPropertyChangeListener('WIDTH', listener);
  controller.addPropertyChangeListener('HEIGHT', listener);
  // the environment refuses a null ratio (defect 61), after the controller holds it
  assert.throws(() => controller.setAspectRatio(null), (e) => e instanceof PageTypeError);
  assert.equal(controller.getAspectRatio(), null);
  const message = 'Cannot invoke "com.eteks.sweethome3d.model.AspectRatio.getValue()" because "this.aspectRatio" is null';
  // APC:174-186 and 206-218, printed by OpenJDK 21 on bb90e71 compiled with -g: WIDTH 400 -> 500, then the NullPointerException
  // before the environment's width is set; the same for the height
  assert.throws(() => controller.setWidth(500), (e) => e instanceof PageTypeError && e.message === message);
  assert.deepEqual(listener.events, [['WIDTH', 400, 500]]);
  assert.equal(home.getEnvironment().getPhotoWidth(), 400); // APC:188 is not reached
  assert.throws(() => controller.setHeight(100), (e) => e instanceof PageTypeError && e.message === message);
  assert.deepEqual(listener.events.slice(1), [['HEIGHT', 300, 100]]);
  assert.equal(home.getEnvironment().getPhotoHeight(), 300);
  controller.setAspectRatio(AspectRatio.RATIO_4_3); // a ratio again: the height follows the width (APC:155)
  assert.equal(controller.getHeight(), 375);
});

test('PhotoController and PhotosController (AbstractPhotoController\'s methods) throw Java\'s NullPointerException for a null property in add and removePropertyChangeListener (APC:118-130; defect 322)', () => {
  // printed by OpenJDK 21 on bb90e71 (tests/unit/fixtures/choice/java-output.txt, '@ NPL controllers'): `property.name()` of a null enum, in the
  // overload of the controller's own class (PhotoController$Property, PhotosController$Property). A Java call of the base overload names
  // AbstractPhotoController$Property; the JS edition has one method and names the instance's class (ruling V1-T6-R1b).
  const t = tracer(page);
  const withRenderer = testPreferences(page);
  withRenderer.getPhotoRenderer = () => 'sunflow'; // the page's UserPreferences has none (carry item 26)
  const photo = new page.PhotoController(new Home(), withRenderer, null, t.factory(), null);
  const photos = new page.PhotosController(new Home(), preferences, null, t.factory(), null);
  const listener = () => {};
  t.act('PhotoController add', () => photo.addPropertyChangeListener(null, listener));
  t.act('PhotoController remove', () => photo.removePropertyChangeListener(null, listener));
  t.act('PhotosController add', () => photos.addPropertyChangeListener(null, listener));
  t.act('PhotosController remove', () => photos.removePropertyChangeListener(null, listener));
  assert.deepEqual(t.lines.filter((line) => !line.startsWith('F ')),
    javaActLines('NPL controllers', 'choice', (name) => /^Photos?Controller (add|remove)$/.test(name)));
});

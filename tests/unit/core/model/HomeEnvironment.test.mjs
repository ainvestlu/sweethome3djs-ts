// Unit tests of the core's HomeEnvironment (sh3djs/src/core/model/HomeEnvironment.ts): its constructors, the setters and their
// events, the textures, the photo and video aspect ratios, the video camera path and clone.
// Expected values: HomeEnvironment.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/HomeEnvironment.java`)
// and AspectRatio.java (the ratio values), cited HE:<line> and AR, and HomeObject.java at bb90e71, cited HO:<line>. The values marked
// "printed by OpenJDK 21" were checked by running HomeEnvironment.java, HomeObject.java and AspectRatio.java of bb90e71 (Ruling L).
// HomeEnvironment's walls alpha, subpart size and video speed are Java floats; the values below are floats already, so they compare
// equal as they are.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { loadCore, plain } from '../../support/core.mjs';

const page = loadCore();
const { HomeEnvironment, AspectRatio } = page;

// AR: FREE_RATIO(null), VIEW_3D_RATIO(null), RATIO_4_3(4f/3), RATIO_3_2(1.5f), RATIO_16_9(16f/9), RATIO_2_1(2f/1f),
// RATIO_24_10(2.4f), SQUARE_RATIO(1f). Height = Math.round(320 / value) with the default video width 320 (HE:538).
const SUPPORTED = [['RATIO_4_3', 240], ['RATIO_3_2', 213], ['RATIO_16_9', 180], ['RATIO_2_1', 160], ['RATIO_24_10', 133],
  ['SQUARE_RATIO', 320]];

test('setVideoAspectRatio takes every ratio that has a value and sets the height from it (HE:554-564, 537-539)', () => {
  for (const [name, height] of SUPPORTED) {
    const environment = new HomeEnvironment();
    environment.setVideoAspectRatio(AspectRatio[name]);
    assert.equal(environment.getVideoAspectRatio(), AspectRatio[name], name);
    assert.equal(environment.getVideoWidth(), 320, name);
    assert.equal(environment.getVideoHeight(), height, name);
  }
});

test('setVideoAspectRatio refuses the ratios without a value and keeps the previous one (HE:556-558)', () => {
  for (const name of ['FREE_RATIO', 'VIEW_3D_RATIO']) {
    const environment = new HomeEnvironment();
    assert.throws(() => environment.setVideoAspectRatio(AspectRatio[name]), (e) => /Unsupported aspect ratio/.test(e.message), name);
    assert.equal(environment.getVideoAspectRatio(), AspectRatio.RATIO_4_3, name);
  }
});

test('setVideoAspectRatio fires VIDEO_ASPECT_RATIO with the old and new ratios (HE:559-562)', () => {
  const environment = new HomeEnvironment();
  const events = [];
  environment.addPropertyChangeListener('VIDEO_ASPECT_RATIO', (e) => events.push([e.getOldValue(), e.getNewValue()]));
  environment.setVideoAspectRatio(AspectRatio.RATIO_16_9);
  environment.setVideoAspectRatio(AspectRatio.RATIO_16_9);
  assert.deepEqual(events, [[AspectRatio.RATIO_4_3, AspectRatio.RATIO_16_9]]);
});

// The constructors. HomeEnvironment.java at bb90e71, cited HEJ:<line> (the same file as above).
const { HomeTexture, CatalogTexture, URLContent } = page;
const groundTexture = new HomeTexture(new CatalogTexture('grass', 'Grass', new URLContent('test://grass.png'), 10, 10, null));
const skyTexture = new HomeTexture(new CatalogTexture('clouds', 'Clouds', new URLContent('test://clouds.png'), 10, 10, null));

/** What every constructor sets whatever its arguments (HEJ:132-149): the defaults of the other fields. */
function assertConstructorDefaults(environment) {
  assert.equal(environment.isObserverCameraElevationAdjusted(), true); // HEJ:133
  assert.equal(environment.getCeillingLightColor(), 0xD0D0D0); // HEJ:139, getter HEJ:337 (spelled getCeillingLightColor in Java)
  assert.equal(environment.getDrawingMode(), HomeEnvironment.DrawingMode.FILL); // HEJ:141
  assert.equal(environment.getPhotoWidth(), 400); // HEJ:142
  assert.equal(environment.getPhotoHeight(), 300); // HEJ:143
  assert.equal(environment.getPhotoAspectRatio(), AspectRatio.VIEW_3D_RATIO); // HEJ:144
  assert.equal(environment.getVideoWidth(), 320); // HEJ:145
  assert.equal(environment.getVideoAspectRatio(), AspectRatio.RATIO_4_3); // HEJ:146
  assert.equal(environment.getVideoSpeed(), Math.fround(2400 / 3600)); // HEJ:147, the float 2400f / 3600 (defect 262)
  assert.equal(environment.getVideoFrameRate(), 25); // HEJ:148
  assert.equal(environment.getVideoCameraPath().length, 0); // HEJ:149
}

test('HomeEnvironment() has the default grey ground, light blue sky and light, opaque walls and an id environment', () => {
  // HEJ:85-87: this(createId("environment")) -> HEJ:93-101: ground 0xA8A8A8, no ground texture, sky 0xCCE4FC, no sky texture,
  // light 0xD0D0D0, walls alpha 0
  const environment = new HomeEnvironment();
  assert.match(environment.getId(), /^environment-/);
  assert.equal(environment.getGroundColor(), 0xA8A8A8);
  assert.equal(environment.getGroundTexture(), null);
  assert.equal(environment.getSkyColor(), 0xCCE4FC);
  assert.equal(environment.getSkyTexture(), null);
  assert.equal(environment.getLightColor(), 0xD0D0D0);
  assert.equal(environment.getWallsAlpha(), 0);
  assertConstructorDefaults(environment);
});

test('HomeEnvironment(String) keeps the id and has the default colors', () => {
  // HEJ:93-101
  const environment = new HomeEnvironment('env-1');
  assert.equal(environment.getId(), 'env-1');
  assert.equal(environment.getGroundColor(), 0xA8A8A8);
  assert.equal(environment.getGroundTexture(), null);
  assert.equal(environment.getSkyColor(), 0xCCE4FC);
  assert.equal(environment.getSkyTexture(), null);
  assert.equal(environment.getLightColor(), 0xD0D0D0);
  assert.equal(environment.getWallsAlpha(), 0);
  assertConstructorDefaults(environment);
});

test('HomeEnvironment(int, HomeTexture, int, int, float) has no sky texture', () => {
  // HEJ:106-111: this(groundColor, groundTexture, skyColor, null, lightColor, wallsAlpha)
  const environment = new HomeEnvironment(0x112233, groundTexture, 0x445566, 0x778899, 0.5);
  assert.match(environment.getId(), /^environment-/);
  assert.equal(environment.getGroundColor(), 0x112233);
  assert.equal(environment.getGroundTexture(), groundTexture);
  assert.equal(environment.getSkyColor(), 0x445566);
  assert.equal(environment.getSkyTexture(), null);
  assert.equal(environment.getLightColor(), 0x778899);
  assert.equal(environment.getWallsAlpha(), 0.5);
  assertConstructorDefaults(environment);
});

test('HomeEnvironment(int, HomeTexture, int, HomeTexture, int, float) keeps both textures', () => {
  // HEJ:117-122: this(createId("environment"), groundColor, groundTexture, skyColor, skyTexture, lightColor, wallsAlpha)
  const environment = new HomeEnvironment(0x112233, groundTexture, 0x445566, skyTexture, 0x778899, 0.25);
  assert.match(environment.getId(), /^environment-/);
  assert.equal(environment.getGroundColor(), 0x112233);
  assert.equal(environment.getGroundTexture(), groundTexture);
  assert.equal(environment.getSkyColor(), 0x445566);
  assert.equal(environment.getSkyTexture(), skyTexture);
  assert.equal(environment.getLightColor(), 0x778899);
  assert.equal(environment.getWallsAlpha(), 0.25);
  assertConstructorDefaults(environment);
});

test('HomeEnvironment(String, int, HomeTexture, int, HomeTexture, int, float) keeps the id and every value', () => {
  // HEJ:128-150
  const environment = new HomeEnvironment('env-2', 0x112233, groundTexture, 0x445566, skyTexture, 0x778899, 0.75);
  assert.equal(environment.getId(), 'env-2');
  assert.equal(environment.getGroundColor(), 0x112233);
  assert.equal(environment.getGroundTexture(), groundTexture);
  assert.equal(environment.getSkyColor(), 0x445566);
  assert.equal(environment.getSkyTexture(), skyTexture);
  assert.equal(environment.getLightColor(), 0x778899);
  assert.equal(environment.getWallsAlpha(), 0.75);
  assertConstructorDefaults(environment);
});

// HomeEnvironment.java at bb90e71 again, cited HE:<line> as in the first tests.
const { Camera, IllegalArgumentException } = page;
const { DrawingMode } = HomeEnvironment;

/** The events a listener added to <code>environment</code> hears, as [name, old value, new value]. */
function events(environment) {
  const heard = [];
  environment.addPropertyChangeListener((event) => heard.push([event.getPropertyName(), event.getOldValue(), event.getNewValue()]));
  return heard;
}

test('HomeEnvironment(String, int, HomeTexture, int, HomeTexture, int, float) keeps null textures', () => {
  // HE:128-150: the textures are stored as given
  const environment = new HomeEnvironment('env-3', 0x112233, null, 0x445566, null, 0x778899, 0.5);
  assert.equal(environment.getGroundTexture(), null);
  assert.equal(environment.getSkyTexture(), null);
  assert.equal(environment.getGroundColor(), 0x112233);
  assertConstructorDefaults(environment);
});

test('HomeEnvironment(int, HomeTexture, int, HomeTexture, int, float) keeps null textures', () => {
  // HE:117-122
  const environment = new HomeEnvironment(0x112233, null, 0x445566, null, 0x778899, 0.5);
  assert.match(environment.getId(), /^environment-/);
  assert.equal(environment.getGroundTexture(), null);
  assert.equal(environment.getSkyTexture(), null);
  assert.equal(environment.getSkyColor(), 0x445566);
  assert.equal(environment.getLightColor(), 0x778899);
  assertConstructorDefaults(environment);
});

test('HomeEnvironment(int, HomeTexture, int, int, float) keeps a null ground texture', () => {
  // HE:106-111
  const environment = new HomeEnvironment(0x112233, null, 0x445566, 0x778899, 0.5);
  assert.match(environment.getId(), /^environment-/);
  assert.equal(environment.getGroundTexture(), null);
  assert.equal(environment.getSkyTexture(), null);
  assert.equal(environment.getLightColor(), 0x778899);
  assert.equal(environment.getWallsAlpha(), 0.5);
  assertConstructorDefaults(environment);
});

test('HomeEnvironment(String) and HomeEnvironment(String, int, HomeTexture, int, HomeTexture, int, float) refuse a null id', () => {
  // HE:94, HE:132 super(id); HO:70-72 throws IllegalArgumentException("ID must exist"); printed by OpenJDK 21
  const refused = (e) => e instanceof IllegalArgumentException && e.message === 'ID must exist';
  assert.throws(() => new HomeEnvironment(null), refused);
  assert.throws(() => new HomeEnvironment(null, 1, null, 2, null, 3, 0), refused);
});

test('Each setter stores its value and fires its property once, with the old and the new value', () => {
  // HE:215-221, 233-239, 272-278, 290-296, 326-332, 344-350, 363-369, 381-387, 402-408, 420-425, 440-446, 461-467, 504-510,
  // 525-531, 579-585, 599-605, 620-626: each fires when the value differs (!=), so the same value again is silent; the events
  // printed by OpenJDK 21 with the same calls
  const environment = new HomeEnvironment('env-set');
  const heard = events(environment);
  const calls = [
    ['setObserverCameraElevationAdjusted', 'isObserverCameraElevationAdjusted', false, 'OBSERVER_CAMERA_ELEVATION_ADJUSTED', true],
    ['setGroundColor', 'getGroundColor', 0x123456, 'GROUND_COLOR', 11053224],
    ['setBackgroundImageVisibleOnGround3D', 'isBackgroundImageVisibleOnGround3D', true, 'BACKGROUND_IMAGE_VISIBLE_ON_GROUND_3D', false],
    ['setSkyColor', 'getSkyColor', 0x654321, 'SKY_COLOR', 13427964],
    ['setLightColor', 'getLightColor', 0x111111, 'LIGHT_COLOR', 13684944],
    ['setCeillingLightColor', 'getCeillingLightColor', 0x222222, 'CEILING_LIGHT_COLOR', 13684944],
    ['setWallsAlpha', 'getWallsAlpha', 0.5, 'WALLS_ALPHA', 0],
    ['setDrawingMode', 'getDrawingMode', DrawingMode.OUTLINE, 'DRAWING_MODE', DrawingMode.FILL],
    ['setSubpartSizeUnderLight', 'getSubpartSizeUnderLight', 12.5, 'SUBPART_SIZE_UNDER_LIGHT', 0],
    ['setAllLevelsVisible', 'isAllLevelsVisible', true, 'ALL_LEVELS_VISIBLE', false],
    ['setPhotoWidth', 'getPhotoWidth', 800, 'PHOTO_WIDTH', 400],
    ['setPhotoHeight', 'getPhotoHeight', 600, 'PHOTO_HEIGHT', 300],
    ['setPhotoQuality', 'getPhotoQuality', 2, 'PHOTO_QUALITY', 0],
    ['setVideoWidth', 'getVideoWidth', 640, 'VIDEO_WIDTH', 320],
    ['setVideoQuality', 'getVideoQuality', 3, 'VIDEO_QUALITY', 0],
    ['setVideoSpeed', 'getVideoSpeed', 1.25, 'VIDEO_SPEED', Math.fround(2400 / 3600)], // HE:147 the float 2400f / 3600 (defect 262)
    ['setVideoFrameRate', 'getVideoFrameRate', 30, 'VIDEO_FRAME_RATE', 25],
  ];
  for (const [setter, getter, value, property, oldValue] of calls) {
    environment[setter](value);
    environment[setter](value);
    assert.equal(environment[getter](), value, getter);
    assert.deepEqual(heard.splice(0), [[property, oldValue, value]], setter);
  }
});

test('HomeEnvironment.setDrawingMode(null) stores null and fires DRAWING_MODE', () => {
  // HE:381-387: null != OUTLINE, stored and fired; printed by OpenJDK 21 (DRAWING_MODE OUTLINE -> null)
  const environment = new HomeEnvironment('env-mode');
  environment.setDrawingMode(DrawingMode.OUTLINE);
  const heard = events(environment);
  environment.setDrawingMode(null);
  environment.setDrawingMode(null);
  assert.equal(environment.getDrawingMode(), null);
  assert.deepEqual(heard, [['DRAWING_MODE', DrawingMode.OUTLINE, null]]);
});

test('HomeEnvironment.setWallsAlpha(NaN) twice fires once, as Float.equals takes NaN as NaN; -0 after it fires', () => {
  // HE:363-369: NaN != NaN, so the second call stores and fires again, and java.beans.PropertyChangeSupport.firePropertyChange
  // stays silent as Float.valueOf(NaN).equals(NaN); -0f != NaN fires. Printed by OpenJDK 21: [WALLS_ALPHA 0.0 -> NaN,
  // WALLS_ALPHA NaN -> -0.0]. setSubpartSizeUnderLight(-0f) on 0f is silent (HE:403: -0f != 0f is false).
  const environment = new HomeEnvironment('env-nan');
  const heard = events(environment);
  environment.setWallsAlpha(NaN);
  environment.setWallsAlpha(NaN);
  environment.setWallsAlpha(-0);
  environment.setSubpartSizeUnderLight(-0);
  assert.deepEqual(heard, [['WALLS_ALPHA', 0, NaN], ['WALLS_ALPHA', NaN, -0]]);
  assert.ok(Object.is(environment.getWallsAlpha(), -0));
  assert.ok(Object.is(environment.getSubpartSizeUnderLight(), 0));
});

test('HomeEnvironment.setGroundTexture fires for another texture, and stores an equal one without an event', () => {
  // HE:251-257: a texture that is not the same object is stored and fired; java.beans.PropertyChangeSupport stays silent when the
  // old texture equals the new one (HomeTexture.equals). Printed by OpenJDK 21 with a texture class whose equals compares a name:
  // [GROUND_TEXTURE null -> a], the equal one stored
  const environment = new HomeEnvironment('env-ground');
  const heard = events(environment);
  const sameAsGround = new HomeTexture(new CatalogTexture('grass', 'Grass', new URLContent('test://grass.png'), 10, 10, null));
  assert.ok(sameAsGround.equals(groundTexture));
  environment.setGroundTexture(groundTexture);
  environment.setGroundTexture(groundTexture);
  environment.setGroundTexture(sameAsGround);
  assert.equal(environment.getGroundTexture(), sameAsGround);
  assert.deepEqual(heard, [['GROUND_TEXTURE', null, groundTexture]]);
});

test('HomeEnvironment.setSkyTexture fires to another texture and back to null', () => {
  // HE:308-314; printed by OpenJDK 21: [SKY_TEXTURE null -> b, SKY_TEXTURE b -> null], the second null silent
  const environment = new HomeEnvironment('env-sky');
  const heard = events(environment);
  environment.setSkyTexture(skyTexture);
  environment.setSkyTexture(null);
  environment.setSkyTexture(null);
  assert.equal(environment.getSkyTexture(), null);
  assert.deepEqual(heard, [['SKY_TEXTURE', null, skyTexture], ['SKY_TEXTURE', skyTexture, null]]);
});

test('HomeEnvironment.setPhotoAspectRatio stores the ratio and its name and fires PHOTO_ASPECT_RATIO', () => {
  // HE:482-489: photoAspectRatioName = photoAspectRatio.name() (what a saved home keeps, HE:68-70); the same ratio again is silent
  const environment = new HomeEnvironment('env-photo');
  const heard = events(environment);
  environment.setPhotoAspectRatio(AspectRatio.RATIO_16_9);
  environment.setPhotoAspectRatio(AspectRatio.RATIO_16_9);
  assert.equal(environment.getPhotoAspectRatio(), AspectRatio.RATIO_16_9);
  assert.equal(environment.photoAspectRatioName, 'RATIO_16_9');
  assert.deepEqual(heard, [['PHOTO_ASPECT_RATIO', AspectRatio.VIEW_3D_RATIO, AspectRatio.RATIO_16_9]]);
});

test('HomeEnvironment.setVideoAspectRatio stores the name of the ratio, and a null ratio throws a NullPointerException', () => {
  // HE:554-564: videoAspectRatioName = videoAspectRatio.name(); a null ratio throws at videoAspectRatio.getValue() (HE:556) before
  // any change. Printed by OpenJDK 21: NullPointerException, the ratio still RATIO_4_3, no event
  const environment = new HomeEnvironment('env-video');
  environment.setVideoAspectRatio(AspectRatio.RATIO_2_1);
  assert.equal(environment.videoAspectRatioName, 'RATIO_2_1');
  const heard = events(environment);
  assert.throws(() => environment.setVideoAspectRatio(null), (e) => e instanceof vm.runInContext('TypeError', page));
  assert.equal(environment.getVideoAspectRatio(), AspectRatio.RATIO_2_1);
  assert.equal(environment.videoAspectRatioName, 'RATIO_2_1');
  assert.deepEqual(heard, []);
});

test('HomeEnvironment.setVideoCameraPath keeps a copy of the given list and returns a copy (Review Focus 3)', () => {
  // HE:641-651: this.cameraPath = new ArrayList<Camera>(cameraPath), and the event carries the list given; HE:632-634 returns an
  // unmodifiable view, so no caller changes the path through it (printed by OpenJDK 21: the given list grown afterwards leaves the
  // path at 2 cameras; add on the returned list throws UnsupportedOperationException, the JS edition returns a copy instead)
  const environment = new HomeEnvironment('env-path');
  const heard = events(environment);
  const first = new Camera('c1', 1, 2, 3, 0, 0, 1, 0, Camera.Lens.NORMAL);
  const second = new Camera('c2', 4, 5, 6, 0, 0, 1, 0, Camera.Lens.NORMAL);
  const path = [first, second];
  environment.setVideoCameraPath(path);
  assert.equal(heard.length, 1);
  assert.equal(heard[0][0], 'VIDEO_CAMERA_PATH');
  assert.deepEqual(plain(heard[0][1]), []);
  assert.equal(heard[0][2], path);
  path.push(new Camera('c3', 7, 8, 9, 0, 0, 1, 0, Camera.Lens.NORMAL));
  path[0] = second;
  const returned = environment.getVideoCameraPath();
  assert.deepEqual(plain(returned), [first, second]);
  returned.length = 0;
  returned.push(second);
  assert.notEqual(environment.getVideoCameraPath(), environment.getVideoCameraPath());
  assert.deepEqual(plain(environment.getVideoCameraPath()), [first, second]);
});

test('HomeEnvironment.setVideoCameraPath(null) empties the path and fires each time', () => {
  // HE:642-649: an empty list is never null, so null != list stores Collections.emptyList() and fires (old list, null) each time;
  // printed by OpenJDK 21: [VIDEO_CAMERA_PATH [] -> null] twice, size 0
  const environment = new HomeEnvironment('env-null-path');
  const heard = events(environment);
  environment.setVideoCameraPath(null);
  environment.setVideoCameraPath(null);
  assert.equal(environment.getVideoCameraPath().length, 0);
  assert.deepEqual(heard.map(([name, oldValue, newValue]) => [name, plain(oldValue), newValue]),
    [['VIDEO_CAMERA_PATH', [], null], ['VIDEO_CAMERA_PATH', [], null]]);
});

test('HomeEnvironment.clone shares the textures, clones each camera of the path, and tells none of the original\'s listeners', () => {
  // HE:658-665: (HomeEnvironment)super.clone(), a field copy (Object.clone: the same HomeTexture objects), then a new list of
  // camera.clone(); HO:313-322: the properties copied, no listener. Printed by OpenJDK 21: the same id, groundSame=true,
  // skySame=true, the cameras not the same, the first one's id kept, the property kept, the original's ground color unchanged
  const environment = new HomeEnvironment('env-clone', 0x112233, groundTexture, 0x445566, skyTexture, 0x778899, 0.5);
  const camera = new Camera('c1', 1, 2, 3, 0, 0, 1, 0, Camera.Lens.NORMAL);
  environment.setVideoCameraPath([camera]);
  environment.setProperty('k', 'v');
  environment.setDrawingMode(DrawingMode.OUTLINE);
  environment.setPhotoAspectRatio(AspectRatio.RATIO_3_2);
  const heard = events(environment);
  const clone = environment.clone();
  assert.notEqual(clone, environment);
  assert.ok(clone instanceof HomeEnvironment);
  assert.equal(clone.getId(), 'env-clone');
  assert.equal(clone.getGroundTexture(), groundTexture);
  assert.equal(clone.getSkyTexture(), skyTexture);
  assert.deepEqual([clone.getGroundColor(), clone.getSkyColor(), clone.getLightColor(), clone.getWallsAlpha(), clone.getDrawingMode(),
    clone.getPhotoAspectRatio(), clone.getProperty('k')], [0x112233, 0x445566, 0x778899, 0.5, DrawingMode.OUTLINE, AspectRatio.RATIO_3_2, 'v']);
  const clonedPath = clone.getVideoCameraPath();
  assert.equal(clonedPath.length, 1);
  assert.notEqual(clonedPath[0], camera);
  assert.ok(clonedPath[0] instanceof Camera);
  assert.equal(clonedPath[0].getId(), 'c1');
  assert.equal(clonedPath[0].getX(), 1);
  clone.setGroundColor(9);
  clone.setVideoCameraPath(null);
  assert.equal(environment.getGroundColor(), 0x112233);
  assert.equal(environment.getVideoCameraPath()[0], camera);
  assert.deepEqual(heard, []);
});

test('HomeEnvironment.clone throws a NullPointerException for a null camera of the path', () => {
  // HE:661-662: camera.clone() of a null element; printed by OpenJDK 21: NullPointerException
  const environment = new HomeEnvironment('env-null-camera');
  environment.setVideoCameraPath([null]);
  assert.throws(() => environment.clone(), (e) => e instanceof vm.runInContext('TypeError', page));
});

test('HomeEnvironment.setPhotoAspectRatio(null) stores null, then throws a NullPointerException before the name and the event (defect 61)', () => {
  // HE:482-489: this.photoAspectRatio = photoAspectRatio, then this.photoAspectRatio.name() throws; printed by OpenJDK 21:
  // NullPointerException 'Cannot invoke "com.eteks.sweethome3d.model.AspectRatio.name()" because "this.photoAspectRatio" is null',
  // the ratio null afterwards, no event; a second null is silent (null != null is false)
  const environment = new HomeEnvironment('env-photo-null');
  environment.setPhotoAspectRatio(AspectRatio.RATIO_16_9);
  const heard = events(environment);
  assert.throws(() => environment.setPhotoAspectRatio(null), (e) => e instanceof vm.runInContext('TypeError', page)
    && e.message === 'Cannot invoke "com.eteks.sweethome3d.model.AspectRatio.name()" because "this.photoAspectRatio" is null');
  assert.equal(environment.getPhotoAspectRatio(), null);
  assert.equal(environment.photoAspectRatioName, 'RATIO_16_9');
  assert.deepEqual(heard, []);
  environment.setPhotoAspectRatio(null);
  assert.deepEqual(heard, []);
});

test('HomeEnvironment.setVideoAspectRatio names the refused ratio by its name (defect 62)', () => {
  // HE:557: new IllegalArgumentException("Unsupported aspect ratio " + videoAspectRatio), the enum's toString, its name (AspectRatio
  // does not override it); printed by OpenJDK 21: 'Unsupported aspect ratio FREE_RATIO', 'Unsupported aspect ratio VIEW_3D_RATIO'
  for (const name of ['FREE_RATIO', 'VIEW_3D_RATIO']) {
    const environment = new HomeEnvironment('env-refused');
    assert.throws(() => environment.setVideoAspectRatio(AspectRatio[name]),
      (e) => e instanceof IllegalArgumentException && e.message === `Unsupported aspect ratio ${name}`, name);
  }
});

test('HomeEnvironment.getVideoHeight divides in floats, as Java does (defect 63)', () => {
  // HE:537-539: Math.round(getVideoWidth() / getVideoAspectRatio().getValue()), an int divided by a Float: a float division
  // (JLS 5.6.2), then Math.round(float). AR: RATIO_24_10 is 2.4f (2.4000000953674316), so 18 / 2.4f is 7.4999995f, rounded to 7,
  // where the double 18 / 2.4 is 7.5, rounded to 8. Printed by OpenJDK 21: RATIO_24_10 6->3 18->7 30->12 42->18 320->133
  // 1230->513, RATIO_16_9 8->5 16->9 1280->720
  const environment = new HomeEnvironment('env-height');
  const cases = [['RATIO_24_10', [[6, 3], [18, 7], [30, 12], [42, 18], [320, 133], [1230, 513]]],
    ['RATIO_16_9', [[8, 5], [16, 9], [1280, 720]]]];
  for (const [name, heights] of cases) {
    environment.setVideoAspectRatio(AspectRatio[name]);
    for (const [width, height] of heights) {
      environment.setVideoWidth(width);
      assert.equal(environment.getVideoHeight(), height, `${name} ${width}`);
    }
  }
});

test('HomeEnvironment.getVideoHeight rounds the width and the ratio to floats before it divides, for a width above 2^24 (defect 63, item 50)', () => {
  // HE:537-539: an int divided by a Float: the int is converted to a float (JLS 5.6.2), so width 16777217 is 16777216f, and the ratio is the
  // Float of AspectRatio.java:29-34 (4f / 3, 16f / 9, 2.4f). Every height below is printed by OpenJDK 21, by the program in the "#" lines of
  // tests/unit/fixtures/home-environment/video-height.txt. A division in doubles, or of the unrounded width, gives another integer for
  // some of them (e.g. RATIO_4_3 at 16777219: Java 12582915, the double quotient rounds to 12582914).
  const lines = readFileSync(new URL('../../fixtures/home-environment/video-height.txt', import.meta.url), 'utf8').split('\n')
    .filter((line) => line !== '' && !line.startsWith('#'));
  assert.equal(lines.length, 65);
  const environment = new HomeEnvironment('env-height-big');
  const heard = [];
  for (const line of lines) {
    const [name, width, height] = line.split(' ');
    environment.setVideoAspectRatio(AspectRatio[name]);
    environment.setVideoWidth(Number(width));
    if (environment.getVideoHeight() !== Number(height)) {
      heard.push(line);
    }
  }
  assert.deepEqual(heard, []);
});

test('HomeEnvironment.getVideoHeight throws Java\'s NullPointerException when the held ratio has no value (item 5)', () => {
  // HE:537-539: unboxing the null Float of FREE_RATIO. setVideoAspectRatio refuses such a ratio, so the field is written, as Java's
  // reflection does in the OpenJDK 21 probe that printed: NullPointerException: Cannot invoke "java.lang.Float.floatValue()" because
  // the return value of "com.eteks.sweethome3d.model.AspectRatio.getValue()" is null
  const environment = new HomeEnvironment('env-no-value');
  environment.videoAspectRatio = AspectRatio.FREE_RATIO;
  assert.throws(() => environment.getVideoHeight(), (e) => e instanceof vm.runInContext('TypeError', page)
    && e.message === 'Cannot invoke "java.lang.Float.floatValue()" because the return value of '
      + '"com.eteks.sweethome3d.model.AspectRatio.getValue()" is null');
});

test('HomeEnvironment.setVideoCameraPath fires no event for a path equal to the current one (defect 64)', () => {
  // HE:642-649: the copy stored is never the list given, so each call stores it and calls firePropertyChange(old list, new list),
  // which java.beans.PropertyChangeSupport skips when oldList.equals(newList): java.util.List.equals, the same size and each pair
  // equal (Camera does not override equals: the same camera). Printed by OpenJDK 21, the events counted after each call: an empty
  // list on a new environment 0, [k1, k2] 1, an equal [k1, k2] 1, [k1, k3] 2, [k1, k3, k2] 3, [k1, k3] 4, [null] 5, [null] again 5
  const environment = new HomeEnvironment('env-equal-path');
  const heard = events(environment);
  const [k1, k2, k3] = ['k1', 'k2', 'k3'].map((id) => new Camera(id, 0, 0, 0, 0, 0, 1, 0, Camera.Lens.NORMAL));
  const counts = [];
  for (const path of [[], [k1, k2], [k1, k2], [k1, k3], [k1, k3, k2], [k1, k3], [null], [null]]) {
    environment.setVideoCameraPath(path);
    counts.push(heard.length);
  }
  assert.deepEqual(counts, [0, 1, 1, 2, 3, 4, 5, 5]);
  assert.equal(environment.getVideoCameraPath().length, 1);
});

test('HomeEnvironment() stores the float 2400f / 3600 as its default video speed (HE:147, defect 262)', () => {
  // HE:147: this.videoSpeed = 2400f / 3600, a float division. Printed by OpenJDK 21: new HomeEnvironment().getVideoSpeed() is
  // 0.6666667 (HomeXMLExporter.java:203 skips that default when it saves a home)
  assert.equal(new HomeEnvironment().getVideoSpeed(), Math.fround(0.6666667));
  assert.equal(new HomeEnvironment().getVideoSpeed(), Math.fround(2400 / 3600));
});

test('the wallsAlpha of the constructors and the float setters take the float of a double (HomeEnvironment.java:106-131, :363, :402, :599, defect 343)', () => {
  // HE:61 :63 :78 float wallsAlpha, subpartSizeUnderLight, videoSpeed; HE:106 :117 :128 the constructors' float wallsAlpha; HE:363
  // setWallsAlpha, HE:402 setSubpartSizeUnderLight, HE:599 setVideoSpeed (float), each compared with != on floats.
  // 0.3 as a float is 0.30000001192092896 and 1.3 is 1.2999999523162842 (OpenJDK 21)
  const f = Math.fround;
  assert.equal(f(0.3), 0.30000001192092896);
  assert.equal(f(1.3), 1.2999999523162842);
  for (const environment of [new HomeEnvironment(1, null, 2, 3, 0.3), new HomeEnvironment(1, null, 2, null, 3, 0.3),
    new HomeEnvironment('id', 1, null, 2, null, 3, 0.3)]) {
    assert.equal(environment.getWallsAlpha(), f(0.3));
  }
  const environment = new HomeEnvironment('env-floats');
  const heard = events(environment);
  for (const [setter, getter, value, name] of [['setWallsAlpha', 'getWallsAlpha', 0.3, 'WALLS_ALPHA'],
    ['setSubpartSizeUnderLight', 'getSubpartSizeUnderLight', 94.4, 'SUBPART_SIZE_UNDER_LIGHT'],
    ['setVideoSpeed', 'getVideoSpeed', 1.3, 'VIDEO_SPEED']]) {
    heard.length = 0;
    environment[setter](value);
    assert.equal(environment[getter](), f(value), setter);
    assert.deepEqual(heard.map((event) => [event[0], event[2]]), [[name, f(value)]], setter);
    environment[setter](value); // the double rounds to the float held: no change
    environment[setter](f(value));
    assert.equal(heard.length, 1, setter);
  }
});

test('getVideoHeight saturates like Java\'s Math.round(float) (HomeEnvironment.java:537-539, defect 344)', () => {
  // HE:538 Math.round(getVideoWidth() / getVideoAspectRatio().getValue()): a float quotient, which round() saturates at Integer.MAX_VALUE.
  // A width of 2147483647 at 1:1 is the float 2147483648 (OpenJDK 21: Math.round(2147483647 / 1.0f) is 2147483647)
  const environment = new HomeEnvironment('env-saturation');
  environment.setVideoAspectRatio(AspectRatio.SQUARE_RATIO);
  environment.setVideoWidth(2147483647);
  assert.equal(environment.getVideoHeight(), 2147483647);
  environment.setVideoWidth(-2147483648);
  assert.equal(environment.getVideoHeight(), -2147483648);
});

test('setVideoAspectRatio(null) throws OpenJDK 21\'s NullPointerException message and changes nothing (HomeEnvironment.java:554-556, defect 345)', () => {
  // HE:555 this.videoAspectRatio != null is true, HE:556 videoAspectRatio.getValue() throws; printed by OpenJDK 21 (compiled with -g):
  // NullPointerException: Cannot invoke "com.eteks.sweethome3d.model.AspectRatio.getValue()" because "videoAspectRatio" is null
  const environment = new HomeEnvironment('env-video-null');
  const heard = events(environment);
  assert.throws(() => environment.setVideoAspectRatio(null), (e) => e instanceof vm.runInContext('TypeError', page)
    && e.message === 'Cannot invoke "com.eteks.sweethome3d.model.AspectRatio.getValue()" because "videoAspectRatio" is null');
  assert.equal(environment.getVideoAspectRatio(), AspectRatio.RATIO_4_3);
  assert.deepEqual(heard, []);
});

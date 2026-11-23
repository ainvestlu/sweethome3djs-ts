// Unit tests of HomeEnvironment's video aspect ratio against the Java it was converted from.
// Expected values: HomeEnvironment.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/HomeEnvironment.java`)
// and AspectRatio.java (the ratio values), cited HE:<line> and AR.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';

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
  assert.equal(environment.getVideoSpeed(), 2400 / 3600); // HEJ:147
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

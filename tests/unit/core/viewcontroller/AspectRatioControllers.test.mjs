// Unit tests of how VideoController, PhotoController and PhotosController follow the aspect ratio, against the Java they were
// converted from. Expected values: VideoController.java and AbstractPhotoController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/<file>`), cited VC:<line> and APC:<line>. The ratios are
// AspectRatio.java's floats; the sizes below avoid a .5 boundary, so Math.round gives the same integer in both languages.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
page.Locales.setDefault('en');
const { Home, AspectRatio, VideoController, PhotoController, PhotosController } = page;

class TestPreferences extends page.UserPreferences {
  getPhotoRenderer() {
    return 'sunflow';
  }
}
const prefs = new TestPreferences();

test('VideoController starts with the environment size: the default 4:3 gives 320x240 (VC:165-172, HomeEnvironment.java:537-539)', () => {
  const home = new Home();
  const controller = new VideoController(home, prefs, {}, null);
  assert.equal(controller.getAspectRatio(), AspectRatio.RATIO_4_3);
  assert.deepEqual([controller.getWidth(), controller.getHeight()], [320, 240]);
});

test('VideoController: the height follows the width and the width the height (VC:165-172, 205-218, 233-244)', () => {
  const controller = new VideoController(new Home(), prefs, {}, null);
  controller.setAspectRatio(AspectRatio.RATIO_16_9);
  assert.equal(controller.getHeight(), 180); // round(320 / (16f/9))
  controller.setWidth(640);
  assert.equal(controller.getHeight(), 360);
  controller.setHeight(300);
  assert.equal(controller.getWidth(), 533); // round(300 * (16f/9)) = 533.33
  assert.equal(controller.home.getEnvironment().getVideoAspectRatio(), AspectRatio.RATIO_16_9);
});

for (const [name, Controller] of [['PhotoController', PhotoController], ['PhotosController', PhotosController]]) {
  test(`${name}: a ratio with a value changes the height from the width and the width from the height (APC:140-225)`, () => {
    const home = new Home();
    const controller = new Controller(home, prefs, {}, null, null);
    assert.deepEqual([controller.getWidth(), controller.getHeight(), controller.getAspectRatio()],
      [400, 300, AspectRatio.VIEW_3D_RATIO]);
    // APC:154-156: setAspectRatio sets the height from the width
    controller.setAspectRatio(AspectRatio.RATIO_16_9);
    assert.equal(controller.getHeight(), 225); // round(400 / (16f/9))
    // APC:184-186: setWidth updates the height
    controller.setWidth(1600);
    assert.equal(controller.getHeight(), 900);
    // APC:216-218: setHeight updates the width
    controller.setHeight(500);
    assert.equal(controller.getWidth(), 889); // round(500 * (16f/9)) = 888.9
  });

  test(`${name}: FREE_RATIO has no value and leaves the other side alone (APC:154, 184, 216)`, () => {
    const controller = new Controller(new Home(), prefs, {}, null, null);
    controller.setAspectRatio(AspectRatio.FREE_RATIO);
    assert.equal(controller.getHeight(), 300);
    controller.setWidth(1000);
    assert.equal(controller.getHeight(), 300);
    controller.setHeight(700);
    assert.equal(controller.getWidth(), 1000);
  });
}

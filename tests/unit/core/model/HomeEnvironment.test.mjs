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

// SkyModel (sh3djs/src/three/SkyModel.ts: the look of the home's 3D view as a function of the sun's elevation; the lighting plan, Task 2, step 1), against the
// lighting design, docs/superpowers/specs/2026-12-21-lighting-design.md: the table of section 5.1 (cited S5.1), the stars of section 4.3 (S4.3: none at -6 degrees,
// all at -12), the moon's light of section 5.1 (0.3 k clamp(sin e / sin 10 degrees, 0, 1)) and the exposure keyed to the light of a horizontal surface (section 5.1 as
// the fix round of Task 2 amended it, the controller's ruling on review Important 1: a sunlit ground #a8a8a8 shows the base's #a4a4a4; from 10 degrees down the
// exposure keeps its value).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const page = loadCore({ three: true });
const { SkyModel } = page;
const RADIANS = Math.PI / 180;

// S5.1, the table, copied here from the design (not from the class)
const KEYS = [-18, -10, -4, 0, 4, 10, 25, 60];
const TABLE = {
  zenith: ['#02040c', '#0a1430', '#1c2d5e', '#34518f', '#4a74b8', '#3f78c8', '#2f6fd0', '#2a66cc'],
  horizon: ['#060a18', '#1a2240', '#6a4a5e', '#e08a52', '#f2b27a', '#cfe0f2', '#bcd6f2', '#b4d0f0'],
  sunColor: ['#ff6a20', '#ff6a20', '#ff6a20', '#ff8a3c', '#ffb070', '#ffe0b8', '#fff1dc', '#fff6ea'],
  sunIntensity: [0, 0, 0, 0.3, 1.2, 2.2, 2.9, 3.1],
  environmentIntensity: [0.5, 0.45, 0.4, 0.35, 0.35, 0.35, 0.35, 0.35],
  groundBrightness: [0.02, 0.03, 0.06, 0.15, 0.3, 0.45, 0.55, 0.6],
  ambientFill: [0.03, 0.03, 0.02, 0.01, 0, 0, 0, 0],
  hazeDensity: [1.5e-5, 1.5e-5, 2.5e-5, 3e-5, 3e-5, 2.5e-5, 2e-5, 2e-5],
};
const COLOURS = ['zenith', 'horizon', 'sunColor'];
const NUMBERS = ['sunIntensity', 'environmentIntensity', 'groundBrightness', 'ambientFill', 'hazeDensity'];
/** The sRGB transfer function (IEC 61966-2-1), linear from a part 0 to 1. */
const toLinear = (v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
const linearOf = (hex) => [1, 3, 5].map((at) => toLinear(parseInt(hex.substr(at, 2), 16) / 255));
const close = (actual, expected, message) => assert.ok(Math.abs(actual - expected) < 1e-7, `${message}: ${actual} != ${expected}`);
const closeAll = (actual, expected, message) => { assert.equal(actual.length, expected.length, message); actual.forEach((v, i) => close(v, expected[i], message)); };
const plain = (state) => JSON.parse(JSON.stringify(state));

test('S5.1: at each key of the table, every value is the table\'s, the colours as the linear values of the sRGB hex', () => {
  KEYS.forEach((key, k) => {
    const state = SkyModel.at(key);
    for (const name of COLOURS) closeAll(state[name], linearOf(TABLE[name][k]), `${name} at ${key}`);
    // the table's sun intensity is faded in over the first 2 degrees of apparent elevation (sun accuracy, 2026-12-24: the horizon), so it is the table's times that fade
    for (const name of NUMBERS) close(state[name], name === 'sunIntensity' ? TABLE[name][k] * SkyModel.horizonFade(key) : TABLE[name][k], `${name} at ${key}`);
  });
});

test('S5.1: between two keys each value is linear in the elevation (at -3 degrees, three quarters of the -4 key and one quarter of the 0 key), the colours interpolated in linear RGB', () => {
  const state = SkyModel.at(-3);
  for (const name of COLOURS) closeAll(state[name], linearOf(TABLE[name][2]).map((v, c) => 0.75 * v + 0.25 * linearOf(TABLE[name][3])[c]), name);
  for (const name of NUMBERS) close(state[name], name === 'sunIntensity' ? 0 : 0.75 * TABLE[name][2] + 0.25 * TABLE[name][3], name);
  // and between the two last keys
  const high = SkyModel.at(42.5);
  close(high.sunIntensity, (2.9 + 3.1) / 2, 'half way from 25 to 60');
});

test('S5.1: clamped outside the keys: -30 degrees is the -18 key, 80 degrees the 60 key (the stars aside, S4.3; the exposure and the white balance follow the sine of the sun\'s elevation)', () => {
  const low = plain(SkyModel.at(-30));
  const first = plain(SkyModel.at(-18));
  assert.deepEqual(low, first);
  const without = (state) => { const copy = plain(state); delete copy.exposure; delete copy.whiteBalance; return copy; };
  assert.deepEqual(without(SkyModel.at(80)), without(SkyModel.at(60)));
  assert.deepEqual(without(SkyModel.at(90)), without(SkyModel.at(60)));
  assert.ok(SkyModel.at(90).exposure < SkyModel.at(60).exposure, 'a higher sun lights the ground more');
});

// S5.1 (amended): the light a horizontal surface facing the sky takes, per unit of albedo, in Three.js's units: the sun's intensity times sin e over PI times the
// luminance of its colour; the sky's, the environment's intensity times the gradient weighted by the cosine over the upper half (the zenith's share 2 / 2.6 with the
// gradient's exponent 0.6); the night floor's, the fill times the luminance of #8090b0.
const Y = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
const mixed = (name, k, f) => linearOf(TABLE[name][k]).map((v, c) => v + (linearOf(TABLE[name][k + 1])[c] - v) * f);
function horizontalRgb(e) {
  const k = KEYS.findIndex((key, i) => i === KEYS.length - 2 || e <= KEYS[i + 1]);
  const f = Math.max(0, Math.min(1, (e - KEYS[k]) / (KEYS[k + 1] - KEYS[k])));
  const value = (name) => TABLE[name][k] + (TABLE[name][k + 1] - TABLE[name][k]) * f;
  const sun = value('sunIntensity') * Math.max(0, Math.sin(e * RADIANS)) / Math.PI;
  return [0, 1, 2].map((c) => sun * mixed('sunColor', k, f)[c] + value('environmentIntensity') * ((2 / 2.6) * mixed('zenith', k, f)[c] + (0.6 / 2.6) * mixed('horizon', k, f)[c])
    + value('ambientFill') * linearOf('#8090b0')[c]);
}
const horizontal = (e) => Y(horizontalRgb(e));
/** The key: the base's ground #a4a4a4 for #a8a8a8, before Neutral's offset of 0.04 (Three.js 0.187, tonemapping_pars_fragment). */
const KEY = (toLinear(0xa4 / 255) + 0.04) / toLinear(0xa8 / 255);
/** What Neutral draws (Three.js 0.187, NeutralToneMapping) of a grey under its compression, in sRGB levels. */
const shown = (v) => { const x = v < 0.08 ? v - 6.25 * v * v : 0.04; const l = v - x; return 255 * (l <= 0.0031308 ? l * 12.92 : 1.055 * Math.pow(l, 1 / 2.4) - 0.055); };

test('S5.1 (amended): the light of a horizontal surface, the sun\'s, the sky\'s and the night floor\'s, at the keys and between them', () => {
  for (const e of [-18, -4, -1, 0, 3, 10, 15.1, 25, 42.5, 60]) close(SkyModel.horizontalLight(e), horizontal(e), `at ${e} degrees`);
  close(SkyModel.horizontalLight(90), horizontal(60) + 3.1 * (1 - Math.sin(60 * RADIANS)) / Math.PI * Y(linearOf('#fff6ea')), 'the sun at the zenith: the 60 key, its sine 1');
  assert.equal(SkyModel.EXPOSURE_FROM, 10);
  assert.equal(SkyModel.GRADIENT_EXPONENT, 0.6);
  close(SkyModel.luminance([1, 1, 1]), 1, 'white');
  for (const e of [-18, 0, 15.1, 60]) {
    const rgb = SkyModel.horizontalColor(e);
    horizontalRgb(e).forEach((v, c) => close(rgb[c], v, `the colour at ${e} degrees, part ${c}`));
  }
});

test('S5.1 (amended): the white balance makes the light of a horizontal surface grey of its own luminance; under 10 degrees it keeps its value there', () => {
  for (const e of [10, 15.1, 24, 57.3]) {
    const balance = SkyModel.whiteBalanceAt(e);
    const light = horizontalRgb(e);
    light.forEach((v, c) => close(v * balance[c], horizontal(e), `balanced at ${e} degrees, part ${c}`));
    assert.deepEqual([...SkyModel.at(e).whiteBalance], [...balance]);
  }
  // the low winter sun's light is bluer than its luminance (the sky's share): its blue lowered
  assert.ok(SkyModel.whiteBalanceAt(15.1)[2] < 0.85, `${SkyModel.whiteBalanceAt(15.1)}`);
  for (const e of [9, 3, -4, -18]) assert.deepEqual([...SkyModel.whiteBalanceAt(e)], [...SkyModel.whiteBalanceAt(10)], `at ${e} degrees`);
});

test('S5.1 (amended): the exposure is the key over the light of a horizontal surface, so that a sunlit ground #a8a8a8 shows #a4a4a4 (164) at every sun height from 10 degrees', () => {
  for (const e of [10, 15.1, 22.4, 25, 57.3, 61.6, 75]) {
    close(SkyModel.exposureAt(e), KEY / horizontal(e), `at ${e} degrees`);
    close(SkyModel.at(e).exposure, SkyModel.exposureAt(e), `at(${e})`);
    // the ground #a8a8a8 under that light, through Neutral: 164
    close(shown(toLinear(0xa8 / 255) * horizontal(e) * SkyModel.exposureAt(e)), 164, `the ground at ${e} degrees`, 1e-6);
  }
  // a low winter sun gets a larger exposure than a high summer one
  assert.ok(SkyModel.exposureAt(15.1) > 3 * SkyModel.exposureAt(60));
});

test('S5.1 (amended): under 10 degrees the exposure keeps its value there, so dusk (the sun at 3 degrees) and the night darken', () => {
  const at10 = SkyModel.exposureAt(10);
  for (const e of [9, 3, 0, -4, -12, -30]) close(SkyModel.exposureAt(e), at10, `at ${e} degrees`);
  const ground = (e) => shown(toLinear(0xa8 / 255) * horizontal(e) * at10);
  assert.ok(ground(3) < 140, `dusk: ${ground(3)}`);
  assert.ok(ground(0) < ground(3) && ground(-4) < ground(0) && ground(-18) < ground(-4), 'darker and darker');
  assert.ok(ground(-18) < 10, `the night: ${ground(-18)}`);
});

test('S4.3 (ruling P-F23): the stars show from a sun elevation of -6 degrees (none) to -12 (all), linear between, clamped', () => {
  assert.equal(SkyModel.at(0).stars, 0);
  assert.equal(SkyModel.at(-6).stars, 0);
  close(SkyModel.at(-9).stars, 0.5, '-9');
  close(SkyModel.at(-7.5).stars, 0.25, '-7.5');
  assert.equal(SkyModel.at(-12).stars, 1);
  assert.equal(SkyModel.at(-30).stars, 1);
  assert.equal(SkyModel.at(60).stars, 0);
});

test('S5.1: the moon\'s light is 0.3 k clamp(sin e / sin 10 degrees, 0, 1): 0.3 at 30 degrees full, 0.15 sin 5 / sin 10 at 5 degrees half lit, 0 below the horizon', () => {
  close(SkyModel.moonLight(30 * RADIANS, 1), 0.3, '30 degrees, full');
  close(SkyModel.moonLight(10 * RADIANS, 1), 0.3, '10 degrees, full');
  close(SkyModel.moonLight(5 * RADIANS, 0.5), 0.15 * Math.sin(5 * RADIANS) / Math.sin(10 * RADIANS), '5 degrees, half');
  assert.equal(SkyModel.moonLight(-2 * RADIANS, 1), 0);
  assert.equal(SkyModel.moonLight(0, 1), 0);
  assert.equal(SkyModel.moonLight(40 * RADIANS, 0), 0);
});

test('S5.1: the constants of the light: interior fill 0.75 (ruling L-I, amended by BI-1), the moon #9fb4e6, the night floor #8090b0', () => {
  // BI-1 (the owner's decision of 2026-12-22): 0.75, was 0.6
  assert.equal(SkyModel.INTERIOR_FILL, 0.75);
  assert.equal(SkyModel.MOON_COLOR, 0x9fb4e6);
  assert.equal(SkyModel.AMBIENT_COLOR, 0x8090b0);
  closeAll(SkyModel.linearColor(0x9fb4e6), linearOf('#9fb4e6'), 'linearColor');
  assert.equal(SkyModel.linear(0), 0);
  close(SkyModel.linear(1), 1, 'white');
  close(SkyModel.linear(0.04), 0.04 / 12.92, 'the linear part of the transfer');
});

// The pre-review fix of the lighting plan's Task 3 (the controller's rulings on the dark noon interiors): inside a room whose ceiling shows, while the sun casts shadows,
// the virtual visitor's eye takes the exposure of 10 degrees at every hour (the lamps' night sizing, the ruling on the lamps' power).
/** The sky's part of the light of a horizontal surface (S5.1 amended, without the sun and the night floor). */
function skyLight(e) {
  const k = KEYS.findIndex((key, i) => i === KEYS.length - 2 || e <= KEYS[i + 1]);
  const f = Math.max(0, Math.min(1, (e - KEYS[k]) / (KEYS[k + 1] - KEYS[k])));
  const value = (name) => TABLE[name][k] + (TABLE[name][k + 1] - TABLE[name][k]) * f;
  return Y([0, 1, 2].map((c) => value('environmentIntensity') * ((2 / 2.6) * mixed('zenith', k, f)[c] + (0.6 / 2.6) * mixed('horizon', k, f)[c])));
}

test('pre-review fix (b): the indoor exposure is the exposure of 10 degrees, the key over the light outdoors there; the light of a room (the sky\'s at the interior fill 0.75, BI-1; was 0.6) is under it at every elevation, so the eye opens no further', () => {
  close(SkyModel.indoorExposure(), KEY / horizontal(10), 'the key over the light at 10 degrees');
  close(SkyModel.indoorExposure(), SkyModel.exposureAt(10), 'exposureAt(10)');
  for (const e of [10, 15.1, 19.1, 26.1, 42.5, 57.3, 72, 90]) {
    // BI-1 (the owner's decision of 2026-12-22): the fill is 0.75, was 0.6
    assert.ok(SkyModel.INTERIOR_FILL * skyLight(e) < horizontal(10), `a room's light at ${e} degrees (${SkyModel.INTERIOR_FILL * skyLight(e)}) under the light outdoors at 10 degrees (${horizontal(10)})`);
    assert.ok(SkyModel.indoorExposure() >= SkyModel.exposureAt(e), `never darker than outdoors at ${e} degrees`);
  }
  // the opening at a winter noon (19.1 degrees, Madrid, 21 December 12:00) and a summer one (72 degrees)
  close(SkyModel.indoorExposure() / SkyModel.exposureAt(19.1), horizontal(19.1) / horizontal(10), 'winter noon');
  assert.ok(SkyModel.indoorExposure() / SkyModel.exposureAt(72) > 4, 'summer noon');
  for (const e of [3, -4, -18]) close(SkyModel.indoorExposure(), SkyModel.exposureAt(e), `the night at ${e} degrees: as outdoors`);
});

test('sun accuracy (the audit\'s defect D9): no direct sun while the apparent elevation is 0 or below (-4 to 0 degrees gave 0 to 0.3); above it a smoothstep over 2 degrees to the table\'s value', () => {
  for (const e of [-18, -10, -4, -3, -2, -1, -0.8, -0.6]) assert.equal(SkyModel.at(e).sunIntensity, 0, `at ${e}`);
  // refraction (Saemundsson, Meeus 16.3, 1010 hPa, 10 C): 34.4 minutes of arc where the centre touches the horizon (true elevation -0.5667), 0.054 degrees at 17, none under -1
  assert.ok(Math.abs(SkyModel.refraction(-0.5667) - 34.4 / 60) < 0.002, String(SkyModel.refraction(-0.5667)));
  assert.ok(Math.abs(SkyModel.apparentElevation(-0.5667)) < 0.01, 'the sun touches the apparent horizon at -0.5667 degrees');
  assert.ok(Math.abs(SkyModel.refraction(17) - 0.054) < 0.002, String(SkyModel.refraction(17)));
  // under -1 degree the refraction is the one of -1 degree: no jump there (the formula has a pole at -5.11)
  assert.equal(SkyModel.refraction(-5), SkyModel.refraction(-1));
  assert.ok(Math.abs(SkyModel.refraction(-1.0001) - SkyModel.refraction(-0.9999)) < 1e-3);
  assert.equal(SkyModel.apparentElevation(-3), -3 + SkyModel.refraction(-1));
  // the refracted direction: the azimuth is kept, the elevation is the apparent one (17 degrees: 0.054 degrees up)
  const flat = Math.cos(17 * Math.PI / 180);
  const raised = SkyModel.refractedDirection([flat, Math.sin(17 * Math.PI / 180), 0]);
  assert.ok(Math.abs(Math.asin(raised[1]) * 180 / Math.PI - SkyModel.apparentElevation(17)) < 1e-9 && raised[2] === 0 && raised[0] > 0);
  assert.deepEqual(SkyModel.refractedDirection([0, 1, 0]), [0, 1, 0]);
  // the intensity rises from the apparent horizon (about -0.57 degrees geometric), never decreasing
  let last = 0;
  for (let e = -1; e <= 6; e += 0.05) {
    const intensity = SkyModel.at(e).sunIntensity;
    assert.ok(intensity >= last - 1e-12, `non-decreasing at ${e}`);
    last = intensity;
  }
  assert.ok(SkyModel.at(0).sunIntensity > 0 && SkyModel.at(0).sunIntensity < 0.3 * 0.5, `at 0 geometric the sun is 0.57 degrees above the horizon: ${SkyModel.at(0).sunIntensity}`);
  // from 2 degrees of apparent elevation on, the table's own value
  close(SkyModel.at(3).sunIntensity, 0.3 + (1.2 - 0.3) * 3 / 4, 'at 3 degrees the table\'s');
  assert.equal(SkyModel.horizonFade(5), 1);
  assert.equal(SkyModel.horizonFade(-5), 0);
});

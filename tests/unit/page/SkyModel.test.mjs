// SkyModel (sh3djs/src/three/SkyModel.ts: the look of the home's 3D view as a function of the sun's elevation; the lighting plan, Task 2, step 1), against the
// lighting design, docs/superpowers/specs/2026-12-21-lighting-design.md: the table of section 5.1 (cited S5.1), the stars of section 4.3 (S4.3: none at -6 degrees,
// all at -12) and the moon's light of section 5.1 (0.3 k clamp(sin e / sin 10 degrees, 0, 1)).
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
  exposure: [1.9, 1.8, 1.6, 1.35, 1.2, 1.1, 1.0, 1.0],
  environmentIntensity: [0.5, 0.45, 0.4, 0.35, 0.35, 0.35, 0.35, 0.35],
  groundBrightness: [0.02, 0.03, 0.06, 0.15, 0.3, 0.45, 0.55, 0.6],
  ambientFill: [0.03, 0.03, 0.02, 0.01, 0, 0, 0, 0],
  hazeDensity: [1.5e-5, 1.5e-5, 2.5e-5, 3e-5, 3e-5, 2.5e-5, 2e-5, 2e-5],
};
const COLOURS = ['zenith', 'horizon', 'sunColor'];
const NUMBERS = ['sunIntensity', 'exposure', 'environmentIntensity', 'groundBrightness', 'ambientFill', 'hazeDensity'];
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
    for (const name of NUMBERS) close(state[name], TABLE[name][k], `${name} at ${key}`);
  });
});

test('S5.1: between two keys each value is linear in the elevation (at -3 degrees, three quarters of the -4 key and one quarter of the 0 key), the colours interpolated in linear RGB', () => {
  const state = SkyModel.at(-3);
  for (const name of COLOURS) closeAll(state[name], linearOf(TABLE[name][2]).map((v, c) => 0.75 * v + 0.25 * linearOf(TABLE[name][3])[c]), name);
  for (const name of NUMBERS) close(state[name], 0.75 * TABLE[name][2] + 0.25 * TABLE[name][3], name);
  // and between the two last keys
  const high = SkyModel.at(42.5);
  close(high.sunIntensity, (2.9 + 3.1) / 2, 'half way from 25 to 60');
});

test('S5.1: clamped outside the keys: -30 degrees is the -18 key, 80 degrees the 60 key (the stars aside, S4.3)', () => {
  const low = plain(SkyModel.at(-30));
  const first = plain(SkyModel.at(-18));
  assert.deepEqual(low, first);
  assert.deepEqual(plain(SkyModel.at(80)), plain(SkyModel.at(60)));
  assert.deepEqual(plain(SkyModel.at(90)), plain(SkyModel.at(60)));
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

test('S5.1: the constants of the light: interior fill 0.6 (ruling L-I), the moon #9fb4e6, the night floor #8090b0', () => {
  assert.equal(SkyModel.INTERIOR_FILL, 0.6);
  assert.equal(SkyModel.MOON_COLOR, 0x9fb4e6);
  assert.equal(SkyModel.AMBIENT_COLOR, 0x8090b0);
  closeAll(SkyModel.linearColor(0x9fb4e6), linearOf('#9fb4e6'), 'linearColor');
  assert.equal(SkyModel.linear(0), 0);
  close(SkyModel.linear(1), 1, 'white');
  close(SkyModel.linear(0.04), 0.04 / 12.92, 'the linear part of the transfer');
});

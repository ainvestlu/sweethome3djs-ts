// LightingSettings (sh3djs/src/three/LightingSettings.ts: the lighting settings kept in local storage, and the level the quality Auto starts at; the lighting plan,
// Task 2, step 1), against the lighting design, docs/superpowers/specs/2026-12-21-lighting-design.md, section 8 (S8): the key `sweethome3d.lighting`, the object
// {"quality": "auto" | "low" | "medium" | "high", "toneMapping": "neutral" | "aces", "sky": "realistic" | "plain"}, defaults auto, neutral, realistic, a missing or wrong
// value is the default; Auto: a software renderer (SwiftShader, llvmpipe, Software or Microsoft Basic Render) starts Low, 8 cores or more and a maximum texture size of
// 16384 or more start High, anything else Medium.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const page = loadCore({ three: true });
const { LightingSettings } = page;
const DEFAULTS = { quality: 'auto', toneMapping: 'neutral', sky: 'realistic' };

/** A storage the test controls: its items, and whether reading or writing throws (a browser that refuses). */
function storage(items = {}, { readThrows = false, writeThrows = false } = {}) {
  return {
    items: { ...items },
    getItem(key) { if (readThrows) throw new Error('SecurityError'); return Object.prototype.hasOwnProperty.call(this.items, key) ? this.items[key] : null; },
    setItem(key, value) { if (writeThrows) throw new Error('QuotaExceededError'); this.items[key] = String(value); },
  };
}
const read = (s) => ({ ...LightingSettings.read(s) });

test('S8: the key is sweethome3d.lighting', () => {
  assert.equal(LightingSettings.KEY, 'sweethome3d.lighting');
});

test('S8: the defaults (auto, neutral, realistic) with no storage, an empty key, a garbled key, a value that is not an object, and a storage that refuses to be read', () => {
  assert.deepEqual(read(null), DEFAULTS);
  assert.deepEqual(read(storage()), DEFAULTS);
  for (const text of ['{', 'not json', '42', '"auto"', 'null', '[]', 'true']) {
    assert.deepEqual(read(storage({ 'sweethome3d.lighting': text })), DEFAULTS, text);
  }
  assert.deepEqual(read(storage({ 'sweethome3d.lighting': JSON.stringify({ quality: 'high' }) }, { readThrows: true })), DEFAULTS);
});

test('S8: each wrong field alone is its default, the others kept', () => {
  const good = { quality: 'low', toneMapping: 'aces', sky: 'plain' };
  for (const [name, bad] of [['quality', 'ultra'], ['quality', 3], ['toneMapping', 'filmic'], ['toneMapping', null], ['sky', 'cloudy'], ['sky', true]]) {
    const values = { ...good, [name]: bad };
    assert.deepEqual(read(storage({ 'sweethome3d.lighting': JSON.stringify(values) })), { ...good, [name]: DEFAULTS[name] }, `${name}: ${bad}`);
  }
  const missing = { ...good };
  delete missing.sky;
  assert.deepEqual(read(storage({ 'sweethome3d.lighting': JSON.stringify(missing) })), { ...good, sky: 'realistic' });
});

test('S8: each value of each field is read back as written', () => {
  for (const quality of ['auto', 'low', 'medium', 'high']) {
    for (const toneMapping of ['neutral', 'aces']) {
      for (const sky of ['realistic', 'plain']) {
        const s = storage();
        LightingSettings.write(s, { quality, toneMapping, sky });
        assert.deepEqual(JSON.parse(s.items['sweethome3d.lighting']), { quality, toneMapping, sky });
        assert.deepEqual(read(s), { quality, toneMapping, sky });
      }
    }
  }
});

test('S8: writing to no storage, or to a storage that refuses, keeps nothing and throws nothing', () => {
  LightingSettings.write(null, DEFAULTS);
  const refusing = storage({}, { writeThrows: true });
  LightingSettings.write(refusing, { quality: 'high', toneMapping: 'aces', sky: 'plain' });
  assert.deepEqual(refusing.items, {});
});

test('S8 (ruling P-F23): Auto starts Medium on a software renderer (each of the four names, in any case: never Low, owner\'s decision 2026-12-23), High with 8 cores and 16384, else Medium', () => {
  assert.equal(LightingSettings.autoLevel('ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)', 16, 16384), 'medium');
  assert.equal(LightingSettings.autoLevel('ANGLE (Google, Vulkan, SwiftShader Device)', 16, 16384), 'medium');
  assert.equal(LightingSettings.autoLevel('llvmpipe (LLVM 15.0.6, 256 bits)', 16, 16384), 'medium');
  assert.equal(LightingSettings.autoLevel('Mesa LLVMPIPE', 16, 16384), 'medium');
  assert.equal(LightingSettings.autoLevel('Google SwiftShader', 16, 16384), 'medium');
  assert.equal(LightingSettings.autoLevel('Software Rasterizer', 16, 16384), 'medium');
  assert.equal(LightingSettings.autoLevel('ANGLE (Microsoft Basic Render Driver Direct3D11)', 16, 16384), 'medium');
  assert.deepEqual(Array.from(LightingSettings.SOFTWARE_RENDERERS), ['SwiftShader', 'llvmpipe', 'Software', 'Microsoft Basic Render']);
  assert.equal(LightingSettings.autoLevel('NVIDIA GeForce', 8, 16384), 'high');
  assert.equal(LightingSettings.autoLevel('NVIDIA GeForce', 8, 32768), 'high');
  assert.equal(LightingSettings.autoLevel('NVIDIA GeForce', 7, 16384), 'medium');
  assert.equal(LightingSettings.autoLevel('NVIDIA GeForce', 8, 8192), 'medium');
  assert.equal(LightingSettings.autoLevel('Intel Iris', 4, 16384), 'medium');
  assert.equal(LightingSettings.autoLevel('Mali', 8, 4096), 'medium');
});

test('Auto never goes below Medium: readAuto reads a kept Low as Medium, Medium and High as kept, anything else as none', () => {
  const kept = (value) => storage({ 'sweethome3d.lighting.auto.GPU': value });
  assert.equal(LightingSettings.readAuto(kept('low'), 'GPU'), 'medium');
  assert.equal(LightingSettings.readAuto(kept('medium'), 'GPU'), 'medium');
  assert.equal(LightingSettings.readAuto(kept('high'), 'GPU'), 'high');
  assert.equal(LightingSettings.readAuto(kept('ultra'), 'GPU'), null);
});

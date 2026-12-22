// VegetationModels (sh3djs/src/three/VegetationModels.ts: the plants made in code; the vegetation plan, Task 1), against the vegetation design,
// docs/superpowers/specs/2026-12-22-vegetation-design.md, section 4.1 (cited S4.1): the table of the six geometries (triangles, half-widths, colours), the grass normals
// (face normal + 2 x up), unit height with the base at the origin, the same for every home (no seed, no Math.random), and the instance tint 0.85 + 0.3 x tint.
// A fact the plan's test list does not state: the flower heads sit on top of the stems in the stems' own frame, so their lowest point is the lowest rim (about 0.6), not 0.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const page = loadCore({ three: true });
const { VegetationModels, SkyModel } = page;
const NAMES = ['tuft', 'flowerStems', 'flowerHeads', 'bush', 'broadleaf', 'conifer'];
const HALF_WIDTH = { tuft: 0.35, flowerStems: 0.35, flowerHeads: 0.35, bush: 0.6, broadleaf: 0.36, conifer: 0.32 };
const arrays = (name) => {
  const geometry = VegetationModels.geometry(name);
  return ['position', 'normal', 'color'].map((a) => Array.from(geometry.getAttribute(a).array));
};

test('S4.1: the triangles of each geometry, and the head colours', () => {
  assert.deepEqual(JSON.parse(JSON.stringify(VegetationModels.TRIANGLES)), { tuft: 35, flowerStems: 15, flowerHeads: 25, bush: 320, broadleaf: 334, conifer: 78 });
  assert.deepEqual([...VegetationModels.HEAD_COLORS], [0xF5F1E6, 0xF2C94C, 0xA77BD8, 0xD9534F]);
  for (const name of NAMES) {
    const [positions] = arrays(name);
    assert.equal(positions.length / 9, VegetationModels.TRIANGLES[name], name);
    assert.equal(VegetationModels.geometry(name).index, null, 'one vertex per corner');
  }
});

test('S4.1: unit height with the base at the origin (y from 0 to 1; the flower heads on top of the stems), within the half-width of the table', () => {
  for (const name of NAMES) {
    const [positions] = arrays(name);
    const ys = positions.filter((v, i) => i % 3 === 1);
    assert.ok(Math.abs(Math.max(...ys) - 1) <= 0.001, `${name} top ${Math.max(...ys)}`);
    if (name === 'flowerHeads') {
      assert.ok(Math.min(...ys) > 0.5 && Math.min(...ys) < 0.7, 'the heads sit on the stems');
    } else {
      assert.equal(Math.min(...ys), 0, `${name} base`);
    }
    let wide = 0;
    for (let i = 0; i < positions.length; i += 3) {
      wide = Math.max(wide, Math.hypot(positions[i], positions[i + 2]));
    }
    assert.ok(wide <= HALF_WIDTH[name] + 1e-6, `${name} half-width ${wide}`);
    assert.ok(wide > HALF_WIDTH[name] * 0.4, `${name} is not a needle: ${wide}`);
  }
});

test('S4.1: unit normals, colours in [0, 1]; the normals of the blades and the stems point up by at least 0.5 (face normal + 2 x up)', () => {
  for (const name of NAMES) {
    const [positions, normals, colors] = arrays(name);
    assert.equal(normals.length, positions.length);
    assert.equal(colors.length, positions.length);
    for (let i = 0; i < normals.length; i += 3) {
      assert.ok(Math.abs(Math.hypot(normals[i], normals[i + 1], normals[i + 2]) - 1) < 1e-5, `${name} ${i}`);
      if (name === 'tuft' || name === 'flowerStems') {
        assert.ok(normals[i + 1] >= 0.5, `${name} normal y ${normals[i + 1]}`);
      }
    }
    assert.ok(colors.every((c) => c >= 0 && c <= 1), name);
  }
});

test('S4.1: the colours of the table: the tuft from #2e4a1b (low) to #86a84e (high), the heads white, the stems #3c5a24, the bush within #355626 to #6a8a3c and green, linear RGB', () => {
  const linear = (rgb) => Array.from(SkyModel.linearColor(rgb));
  const colorAt = (name, wantTop) => {
    const [positions, , colors] = arrays(name);
    let best = 0;
    for (let i = 0; i < positions.length; i += 3) {
      if (wantTop ? positions[i + 1] > positions[best + 1] : positions[i + 1] < positions[best + 1]) { best = i; }
    }
    return colors.slice(best, best + 3);
  };
  const close = (a, b) => a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) < 1e-5, `${a} != ${b}`));
  close(colorAt('tuft', false), linear(0x2E4A1B));
  close(colorAt('tuft', true), linear(0x86A84E));
  close(colorAt('flowerStems', true), linear(0x3C5A24));
  close(colorAt('flowerHeads', true), [1, 1, 1]);
  // the trunks are brown and the crowns green: the conifer's low colour is its trunk's
  close(colorAt('conifer', false), linear(0x5A4633));
  close(colorAt('broadleaf', false), linear(0x5A4633));
  // the bush: every vertex between #355626 and #6a8a3c, the mix's noise at most 8 % either way (VegetationModels.ts, makeBush), and green over red and blue
  const [, , bushColors] = arrays('bush');
  const [low, high] = [linear(0x355626), linear(0x6A8A3C)];
  for (let i = 0; i < bushColors.length; i += 3) {
    const [r, g, b] = bushColors.slice(i, i + 3);
    assert.ok(g > r && g > b, `bush vertex ${i / 3}: green leads (${r}, ${g}, ${b})`);
    [r, g, b].forEach((c, k) => assert.ok(c >= low[k] * 0.92 - 1e-6 && c <= high[k] * 1.08 + 1e-6, `bush vertex ${i / 3}, channel ${k}: ${c}`));
  }
});

test('S4.1: the same geometry object twice; two fresh makings give equal arrays (no seed, no Math.random); dispose frees them and the next call makes them again', () => {
  const realRandom = Math.random;
  Math.random = () => { throw new Error('Math.random'); };
  try {
    VegetationModels.dispose();
    const first = new Map(NAMES.map((name) => [name, VegetationModels.geometry(name)]));
    const snapshot = new Map(NAMES.map((name) => [name, arrays(name)]));
    for (const name of NAMES) {
      assert.equal(VegetationModels.geometry(name), first.get(name));
    }
    let disposed = 0;
    first.get('bush').addEventListener('dispose', () => { disposed++; });
    VegetationModels.dispose();
    assert.equal(disposed, 1);
    for (const name of NAMES) {
      const again = VegetationModels.geometry(name);
      assert.notEqual(again, first.get(name));
      assert.deepEqual(arrays(name), snapshot.get(name), name);
    }
    // only some made: dispose skips the others
    VegetationModels.dispose();
    VegetationModels.geometry('tuft');
    VegetationModels.dispose();
    VegetationModels.dispose();
  } finally {
    Math.random = realRandom;
  }
});

test('S4.1: tintOf is 0.85 + 0.3 x tint', () => {
  assert.equal(VegetationModels.tintOf(0), 0.85);
  assert.ok(Math.abs(VegetationModels.tintOf(1) - 1.15) < 1e-12);
  assert.ok(Math.abs(VegetationModels.tintOf(0.5) - 1) < 1e-12);
});

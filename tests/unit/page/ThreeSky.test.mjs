// ThreeSky (sh3djs/src/three/ThreeSky.ts: the realistic sky of the home's 3D view and the environment map made from it; the lighting plan, Task 2, step 3), against
// the lighting design, docs/superpowers/specs/2026-12-21-lighting-design.md: section 5.1 "Sky" (cited S5.1: the gradient from the horizon to the zenith with an exponent
// 0.6 on the height, a haze band of 3 degrees, the sun disc of 0.5 degrees and radiance 40 / exposure with a halo 12 degrees wide, of strength 0.25 by day and 0.6 below
// 6 degrees, the moon disc of 0.6 degrees lit as a sphere, radiance 1.2, with a faint halo; the sky light: an environment map made by PMREMGenerator.fromScene from the
// gradient and the ground half, no sun disc; as the fix round of Task 2 amended it: the sky's radiance the table's colour with Three.js's Neutral undone, divided by the
// exposure, the sky light's radiance the table's colour as it is) and section 4.3 (S4.3: about 2 500 stars hashed on a cube grid, turned by the sidereal angle around the pole, dimmed within
// 15 degrees of the moon by its illuminated fraction). What the GPU draws with the shader is the e2e suite's (tests/e2e/sky.spec.ts).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const page = loadCore({ three: true });
const { ThreeSky, SkyModel, Astronomy } = page;
const RADIANS = Math.PI / 180;

/** A moon as Astronomy.moon gives it, at an elevation and an azimuth (degrees), illuminated `illuminated`. */
const moonAt = (elevation, azimuth, illuminated) => ({ elevation: elevation * RADIANS, azimuth: azimuth * RADIANS, direction: Astronomy.direction(elevation * RADIANS, azimuth * RADIANS, 0),
  illuminated, waxing: true, elongation: 0, phaseAngle: 0, longitude: 0, latitude: 0, rightAscension: 0, declination: 0, parallax: 0 });
const sunAt = (elevation, azimuth) => Array.from(Astronomy.direction(elevation * RADIANS, azimuth * RADIANS, 0));
const vector = (v) => [v.x, v.y, v.z];
/** The material of the one mesh of the sky's scene. */
const skyMaterial = (sky) => { let material = null; sky.scene.traverse((o) => { if (o.isMesh) material = o.material; }); return material; };
const close = (actual, expected, message) => assert.ok(Math.abs(actual - expected) < 1e-6, `${message}: ${actual} != ${expected}`);
const closeAll = (actual, expected, message) => { assert.equal(actual.length, expected.length, message); actual.forEach((v, i) => close(v, expected[i], message)); };

/** A generator of environment maps that records what it is asked: each `fromScene` gives a new target whose disposal is counted. */
function recordingGenerators() {
  const made = [];
  const create = (renderer) => {
    const generator = { renderer, calls: [], disposed: 0, targets: [],
      fromScene(scene, sigma, near, far, options) {
        const meshes = [];
        scene.traverse((o) => { if (o.isMesh) meshes.push(o); });
        // what the shader of the scene shows at the time of the call: its uniforms' values
        const uniforms = meshes.map((m) => Object.fromEntries(Object.entries(m.material.uniforms).map(([k, u]) => [k, u.value && u.value.isVector3 ? vector(u.value) : u.value])));
        generator.calls.push({ scene, sigma, near, far, options: { ...options }, meshes, uniforms });
        const target = { texture: new page.Three.Texture(), disposed: 0, dispose() { this.disposed++; } };
        generator.targets.push(target);
        return target;
      },
      dispose() { this.disposed++; } };
    made.push(generator);
    return generator;
  };
  return { made, create };
}

test('S5.1: the sky scene holds one mesh, drawn with a ShaderMaterial that is tone mapped and writes no depth, on both of its faces, never culled', () => {
  const sky = new ThreeSky();
  const meshes = [];
  sky.scene.traverse((o) => { if (o.isMesh) meshes.push(o); });
  assert.equal(meshes.length, 1);
  const material = meshes[0].material;
  assert.ok(material instanceof page.Three.ShaderMaterial);
  assert.equal(material.toneMapped, true);
  assert.equal(material.depthWrite, false);
  assert.equal(material.side, page.Three.DoubleSide);
  assert.equal(meshes[0].frustumCulled, false);
  // the shader ends with the tone mapping and the colour space conversion of Three.js, as its own materials do
  assert.ok(material.fragmentShader.includes('#include <tonemapping_fragment>'));
  assert.ok(material.fragmentShader.includes('#include <colorspace_fragment>'));
  // the sphere fits the background pass (its far plane is 1)
  const position = meshes[0].geometry.getAttribute('position');
  for (let i = 0; i < position.count; i++) {
    const r = Math.hypot(position.getX(i), position.getY(i), position.getZ(i));
    assert.ok(r > 0.9 && r < 1, `radius ${r}`);
  }
});

test('S5.1, S4.3: the uniforms follow update: zenith, horizon, sun colour, the sun and the moon directions, the moon\'s illuminated fraction, the stars, the sidereal angle, the latitude, the north and the exposure', () => {
  const sky = new ThreeSky();
  const uniforms = skyMaterial(sky).uniforms;
  const state = SkyModel.at(-15);
  const sun = sunAt(-15, 300);
  const moon = moonAt(22, 120, 0.96);
  sky.update(state, sun, moon, 1.25, 40.4 * RADIANS, 0.3);
  closeAll(vector(uniforms.zenith.value), state.zenith, 'zenith');
  closeAll(vector(uniforms.horizon.value), state.horizon, 'horizon');
  closeAll(vector(uniforms.sunColor.value), state.sunColor, 'sun colour');
  closeAll(vector(uniforms.sunDirection.value), sun, 'sun direction');
  closeAll(vector(uniforms.moonDirection.value), moon.direction, 'moon direction');
  close(uniforms.moonIlluminated.value, 0.96, 'moon illuminated');
  close(uniforms.stars.value, state.stars, 'stars');
  assert.equal(state.stars, 1);
  close(uniforms.siderealAngle.value, 1.25, 'sidereal angle');
  close(uniforms.latitude.value, 40.4 * RADIANS, 'latitude');
  close(uniforms.exposure.value, state.exposure, 'exposure');
  // the north and the east of the scene: the directions of azimuths 0 and 90 degrees on the horizon for the north direction 0.3
  closeAll(vector(uniforms.north.value), Array.from(Astronomy.direction(0, 0, 0.3)), 'north');
  closeAll(vector(uniforms.east.value), Array.from(Astronomy.direction(0, Math.PI / 2, 0.3)), 'east');
  // the sun shows (disc and halo) from -4 degrees on, as its light does (S5.1, the directional light is the sun while e >= -4)
  assert.equal(uniforms.sunVisible.value, 0);
  sky.update(SkyModel.at(30), sunAt(30, 180), moon, 0, 0, 0);
  assert.equal(uniforms.sunVisible.value, 1);
  sky.update(SkyModel.at(-2), sunAt(-2, 180), moon, 0, 0, 0);
  close(uniforms.sunVisible.value, 0.5, 'half way from -4 to 0');
});

test('S5.1 (ruling P-F23): the halos: the sun\'s 12 degrees wide, strength 0.25 by day and 0.6 below 6 degrees (from 0.6 at 6 to 0.25 at 10, linear), the moon\'s faint; the moon dims the stars within 15 degrees; the discs 0.5 and 0.6 degrees', () => {
  close(ThreeSky.SUN_HALO_WIDTH, 12 * RADIANS, 'sun halo width');
  close(ThreeSky.SUN_RADIUS, 0.5 * RADIANS, 'sun radius');
  close(ThreeSky.MOON_RADIUS, 0.6 * RADIANS, 'moon radius');
  close(ThreeSky.MOON_DIMMING, 15 * RADIANS, 'moon dimming');
  close(ThreeSky.HAZE_BAND, 3 * RADIANS, 'haze band');
  assert.equal(ThreeSky.GRADIENT_EXPONENT, 0.6);
  assert.equal(ThreeSky.SUN_RADIANCE, 40);
  assert.equal(ThreeSky.MOON_RADIANCE, 1.2);
  assert.ok(ThreeSky.MOON_HALO_STRENGTH > 0 && ThreeSky.MOON_HALO_STRENGTH < ThreeSky.DAY_HALO, 'the moon\'s halo is fainter than the sun\'s');
  // the moon's halo is shown as the sky is: its strength divided by the exposure (0.15, what 0.08 showed at the night's former exposure 1.9); its disc is not
  assert.equal(ThreeSky.MOON_HALO_STRENGTH, 0.15);
  close(ThreeSky.haloStrength(30), 0.25, 'day');
  close(ThreeSky.haloStrength(10), 0.25, '10 degrees');
  close(ThreeSky.haloStrength(8), (0.25 + 0.6) / 2, '8 degrees');
  close(ThreeSky.haloStrength(6), 0.6, '6 degrees');
  close(ThreeSky.haloStrength(-3), 0.6, 'below');
  const sky = new ThreeSky();
  const moon = moonAt(22, 120, 0.5);
  sky.update(SkyModel.at(30), sunAt(30, 180), moon, 0, 0, 0);
  close(skyMaterial(sky).uniforms.sunHalo.value, 0.25, 'the uniform by day');
  sky.update(SkyModel.at(2), sunAt(2, 300), moon, 0, 0, 0);
  close(skyMaterial(sky).uniforms.sunHalo.value, 0.6, 'the uniform at golden hour');
  // the constants are the shader's own: each is defined in it with its value
  const shader = skyMaterial(sky).fragmentShader;
  for (const [name, value] of [['SUN_HALO_WIDTH', ThreeSky.SUN_HALO_WIDTH], ['SUN_RADIUS', ThreeSky.SUN_RADIUS], ['MOON_RADIUS', ThreeSky.MOON_RADIUS], ['MOON_DIMMING', ThreeSky.MOON_DIMMING],
    ['MOON_HALO_WIDTH', ThreeSky.MOON_HALO_WIDTH], ['MOON_HALO_STRENGTH', ThreeSky.MOON_HALO_STRENGTH], ['SUN_RADIANCE', ThreeSky.SUN_RADIANCE], ['MOON_RADIANCE', ThreeSky.MOON_RADIANCE],
    ['GRADIENT_EXPONENT', ThreeSky.GRADIENT_EXPONENT], ['HAZE_BAND', ThreeSky.HAZE_BAND], ['STAR_GRID', ThreeSky.STAR_GRID], ['STAR_PROBABILITY', ThreeSky.STAR_PROBABILITY]]) {
    const match = new RegExp(`#define ${name} ([0-9.e-]+)`).exec(shader);
    assert.ok(match !== null, `${name} is defined`);
    close(Number(match[1]), value, name);
  }
});

test('S4.3: about 2 500 stars: the cells of the cube grid of the celestial sphere times the part of them that hold a star', () => {
  const stars = 6 * ThreeSky.STAR_GRID * ThreeSky.STAR_GRID * ThreeSky.STAR_PROBABILITY;
  assert.ok(stars > 2400 && stars < 2600, `${stars} stars`);
});

test('S5.1, the sky light: makeEnvironment calls PMREMGenerator.fromScene once on a scene of the gradient and the ground half (no sun disc), returns its texture, and disposes the previous one', () => {
  const generators = recordingGenerators();
  const original = ThreeSky.createGenerator;
  ThreeSky.createGenerator = generators.create;
  try {
    const sky = new ThreeSky();
    const renderer = { name: 'renderer' };
    const state = SkyModel.at(30);
    sky.update(state, sunAt(30, 180), moonAt(-10, 0, 0.5), 0, 0, 0);
    const first = sky.makeEnvironment(renderer, [0.1, 0.2, 0.05], 128);
    assert.equal(generators.made.length, 1);
    const generator = generators.made[0];
    assert.equal(generator.renderer, renderer);
    assert.equal(generator.calls.length, 1);
    const call = generator.calls[0];
    assert.equal(first, generator.targets[0].texture);
    assert.notEqual(call.scene, sky.scene, 'not the sky that is shown');
    assert.equal(call.meshes.length, 1);
    assert.deepEqual(call.options, { size: 128 });
    assert.equal(call.sigma, 0);
    // the shader of the environment: the gradient over the ground, no sun, no moon, no stars
    const material = call.meshes[0].material;
    assert.ok(material instanceof page.Three.ShaderMaterial);
    for (const name of ['sunDirection', 'moonDirection', 'stars', 'sunHalo']) assert.equal(material.uniforms[name], undefined, name);
    assert.ok(!material.fragmentShader.includes('SUN_RADIUS'));
    closeAll(call.uniforms[0].zenith, state.zenith, 'zenith');
    closeAll(call.uniforms[0].horizon, state.horizon, 'horizon');
    closeAll(call.uniforms[0].ground, [0.1, 0.2, 0.05], 'ground');
    // the sky light's radiance is the table's colour as it is: no exposure
    assert.equal(call.uniforms[0].exposure, undefined, 'no exposure');
    assert.equal(material.uniforms.exposure, undefined);
    assert.ok(material.fragmentShader.includes('(d.y >= 0.0 ? gradient(d) : ground) * balance'), 'the gradient as it is over the ground, times the white balance');
    closeAll(call.uniforms[0].balance, state.whiteBalance, 'the white balance (S5.1 amended)');
    // the sphere is inside the cube camera's planes
    const position = call.meshes[0].geometry.getAttribute('position');
    const r = Math.hypot(position.getX(0), position.getY(0), position.getZ(0));
    assert.ok(r > call.near && r < call.far);
    // again: the same generator, a new texture, the previous one disposed
    const second = sky.makeEnvironment(renderer, [0.1, 0.2, 0.05], 256);
    assert.equal(generators.made.length, 1);
    assert.notEqual(second, first);
    assert.equal(generator.targets[0].disposed, 1);
    assert.equal(generator.targets[1].disposed, 0);
    assert.deepEqual(generator.calls[1].options, { size: 256 });
    // another renderer (the view's renderer made again): a new generator, the old one disposed
    const other = { name: 'other' };
    sky.makeEnvironment(other, [0, 0, 0], 256);
    assert.equal(generators.made.length, 2);
    assert.equal(generator.disposed, 1);
    assert.equal(generator.targets[1].disposed, 1);
    // dispose: the last target, the generator, the materials and the geometries
    const disposedMaterials = [];
    sky.scene.traverse((o) => { if (o.isMesh) { o.material.addEventListener('dispose', () => disposedMaterials.push('sky')); o.geometry.addEventListener('dispose', () => disposedMaterials.push('sky geometry')); } });
    material.addEventListener('dispose', () => disposedMaterials.push('environment'));
    call.meshes[0].geometry.addEventListener('dispose', () => disposedMaterials.push('environment geometry'));
    sky.dispose();
    assert.equal(generators.made[1].disposed, 1);
    assert.equal(generators.made[1].targets[0].disposed, 1);
    assert.deepEqual(disposedMaterials.sort(), ['environment', 'environment geometry', 'sky', 'sky geometry']);
    sky.dispose();
    assert.equal(generators.made[1].disposed, 1, 'once');
    // forget(): the environment of a lost context goes (it is made again on the next call), with its generator
    const third = new ThreeSky();
    third.makeEnvironment(renderer, [0, 0, 0], 256);
    third.forget();
    assert.equal(generators.made[2].disposed, 1);
    assert.equal(generators.made[2].targets[0].disposed, 1);
    third.makeEnvironment(renderer, [0, 0, 0], 256);
    assert.equal(generators.made.length, 4);
  } finally {
    ThreeSky.createGenerator = original;
  }
});

test('the generator of a real renderer is Three.js\'s PMREMGenerator; anything else is refused', () => {
  const made = [];
  const saved = page.Three;
  class FakeRenderer {}
  class FakeGenerator { constructor(renderer) { made.push(renderer); } }
  page.Three = Object.assign(Object.create(null), saved, { WebGLRenderer: FakeRenderer, PMREMGenerator: FakeGenerator });
  try {
    const renderer = new FakeRenderer();
    assert.ok(ThreeSky.createGenerator(renderer) instanceof FakeGenerator);
    assert.deepEqual(made, [renderer]);
    assert.throws(() => ThreeSky.createGenerator({}), /WebGLRenderer/);
  } finally {
    page.Three = saved;
  }
});

test('S5.1 (amended): the sky shown with Neutral undone: setNeutral sets the uniform, the shader undoes Three.js 0.187\'s Neutral tone mapping (its offset and its compression) before dividing by the exposure', () => {
  const sky = new ThreeSky();
  const material = skyMaterial(sky);
  assert.equal(material.uniforms.neutral.value, 1, 'Neutral by default');
  sky.setNeutral(false);
  assert.equal(material.uniforms.neutral.value, 0, 'ACES: left as it is');
  sky.setNeutral(true);
  assert.equal(material.uniforms.neutral.value, 1);
  const shader = material.fragmentShader;
  assert.ok(shader.includes('vec3 unNeutral(vec3 t)'));
  // the gradient's colours undone, the sun's halo added after
  assert.ok(shader.includes('vec3 sky = mix(table, unNeutral(table), neutral);'));
  assert.ok(shader.indexOf('vec3 sky = mix(table, unNeutral(table), neutral);') < shader.indexOf('sky += sunColor * (sunHalo'));
  assert.ok(shader.includes('vec3 radiance = sky / exposure;'));
  assert.ok(shader.includes('MOON_HALO_STRENGTH * moonIlluminated * moonUp * exp(-moonAngle / MOON_HALO_WIDTH) / exposure'), 'the moon\'s halo shown as the sky');
  assert.ok(shader.includes('vec3(MOON_RADIANCE * max(dot(normal, sunDirection), 0.0))'), 'the moon\'s disc not divided');
  // the constants are Three.js's own (tonemapping_pars_fragment): the compression from 0.8 - 0.04, the desaturation 0.15, the offset 0.04 or x - 6.25 x x under 0.08
  const neutral = page.Three.ShaderChunk.tonemapping_pars_fragment;
  assert.ok(neutral.includes('const float StartCompression = 0.8 - 0.04;'));
  assert.ok(neutral.includes('const float Desaturation = 0.15;'));
  assert.ok(neutral.includes('float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;'));
  assert.equal(page.Three.REVISION, '187');
  for (const [name, value] of [['NEUTRAL_START', 0.76], ['NEUTRAL_DESATURATION', 0.15], ['NEUTRAL_TOP', 0.99]]) {
    close(ThreeSky[name], value, name);
    const match = new RegExp(`#define ${name} ([0-9.e-]+)`).exec(shader);
    assert.ok(match !== null, `${name} is defined`);
    close(Number(match[1]), value, name);
  }
  assert.ok(shader.includes('float x = m >= 0.04 ? m + 0.04 : sqrt(m / 6.25);'), 'the offset undone');
  assert.ok(shader.includes('float before = d * d / (1.0 - shown) - d + NEUTRAL_START;'), 'the peak before the compression');
});

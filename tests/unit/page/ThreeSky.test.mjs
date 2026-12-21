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

/**
 * A generator of environment maps that records what it is asked: each `fromScene` gives a new PMREM of 256 with 6 levels whose disposal is counted; and the maps made
 * from them (`ThreeSky.createOutput`), each recording its levels drawn with the combining material's uniforms at the time of the draw.
 */
function recordingGenerators() {
  const made = [];
  const outputs = [];
  const uniformsOf = (material) => Object.fromEntries(Object.entries(material.uniforms).map(([k, u]) => [k, u.value && u.value.isVector3 ? vector(u.value) : u.value]));
  const create = (renderer) => {
    const generator = { renderer, calls: [], disposed: 0, targets: [],
      fromScene(scene, sigma, near, far, options) {
        const meshes = [];
        scene.traverse((o) => { if (o.isMesh) meshes.push(o); });
        // what the shader of the scene shows at the time of the call: its uniforms' values
        generator.calls.push({ scene, sigma, near, far, options: { ...options }, meshes, uniforms: meshes.map((m) => uniformsOf(m.material)) });
        const texture = new page.Three.Texture();
        texture.mipmaps = [256, 128, 64, 32, 16, 8].map((size) => ({ width: size, height: size }));
        const target = { texture, width: 256, disposed: 0, dispose() { this.disposed++; } };
        generator.targets.push(target);
        return target;
      },
      dispose() { this.disposed++; } };
    made.push(generator);
    return generator;
  };
  const createOutput = (basis) => {
    const output = { basis, texture: new page.Three.Texture(), levels: basis.texture.mipmaps.length, draws: [], disposed: 0,
      draw(renderer, level, mesh) { output.draws.push({ renderer, level, mesh, uniforms: uniformsOf(mesh.material) }); },
      dispose() { this.disposed++; } };
    outputs.push(output);
    return output;
  };
  return { made, create, outputs, createOutput };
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

test('S5.1, the sky light, made fast (Task 6, the speed bench): the PMREM of the weights of the horizon, the zenith and the ground (the basis, PMREMGenerator.fromScene of the gradient over the ground with those colours) is made once per renderer and size; each map draws every level of one target from it with the sky\'s colours; the previous ones are disposed', () => {
  const generators = recordingGenerators();
  const original = [ThreeSky.createGenerator, ThreeSky.createOutput];
  ThreeSky.createGenerator = generators.create;
  ThreeSky.createOutput = generators.createOutput;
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
    assert.notEqual(call.scene, sky.scene, 'not the sky that is shown');
    assert.equal(call.meshes.length, 1);
    assert.deepEqual(call.options, { size: 128 });
    assert.equal(call.sigma, 0);
    // the shader of the environment: the gradient over the ground, no sun, no moon, no stars
    const material = call.meshes[0].material;
    assert.ok(material instanceof page.Three.ShaderMaterial);
    for (const name of ['sunDirection', 'moonDirection', 'stars', 'sunHalo']) assert.equal(material.uniforms[name], undefined, name);
    assert.ok(!material.fragmentShader.includes('SUN_RADIUS'));
    assert.ok(material.fragmentShader.includes('(d.y >= 0.0 ? gradient(d) : ground) * balance'), 'the gradient as it is over the ground, times the white balance');
    // the basis: that shader with the horizon red, the zenith green, the ground blue and no balance, so each channel is one colour's weight in each direction
    assert.deepEqual(call.uniforms[0], { zenith: [0, 1, 0], horizon: [1, 0, 0], ground: [0, 0, 1], balance: [1, 1, 1] });
    // the sky light's radiance is the table's colour as it is: no exposure
    assert.equal(material.uniforms.exposure, undefined);
    // the sphere is inside the cube camera's planes
    const position = call.meshes[0].geometry.getAttribute('position');
    const r = Math.hypot(position.getX(0), position.getY(0), position.getZ(0));
    assert.ok(r > call.near && r < call.far);
    // the map: made from that basis, every level drawn with the colours of the sky and the ground, the white balance, the basis and the level
    assert.equal(generators.outputs.length, 1);
    const output = generators.outputs[0];
    assert.equal(output.basis, generator.targets[0]);
    assert.equal(first, output.texture);
    assert.deepEqual(output.draws.map((d) => d.level), [0, 1, 2, 3, 4, 5]);
    for (const draw of output.draws) {
      assert.equal(draw.renderer, renderer);
      assert.equal(draw.uniforms.basis, generator.targets[0].texture);
      assert.equal(draw.uniforms.level, draw.level);
      closeAll(draw.uniforms.zenith, state.zenith, 'zenith');
      closeAll(draw.uniforms.horizon, state.horizon, 'horizon');
      closeAll(draw.uniforms.ground, [0.1, 0.2, 0.05], 'ground');
      closeAll(draw.uniforms.balance, state.whiteBalance, 'the white balance (S5.1 amended)');
      assert.equal(draw.mesh.material.depthTest, false);
      assert.equal(draw.mesh.geometry, call.meshes[0].geometry, 'the same sphere');
    }
    // the map's shader: the basis's weights at the texel's level, times the colours
    assert.ok(output.draws[0].mesh.material.fragmentShader.includes('textureLod(basis, normalize(vDirection), level)'));
    assert.ok(output.draws[0].mesh.material.fragmentShader.includes('(horizon * w.r + zenith * w.g + ground * w.b) * balance'));
    // another sky, the same renderer and size: no basis made again, the same map drawn again with the new colours
    const evening = SkyModel.at(3);
    sky.update(evening, sunAt(3, 290), moonAt(-10, 0, 0.5), 0, 0, 0);
    const second = sky.makeEnvironment(renderer, [0.3, 0.2, 0.1], 128);
    assert.equal(second, first);
    assert.equal(generator.calls.length, 1, 'the basis is made once');
    assert.equal(generators.outputs.length, 1);
    assert.equal(output.draws.length, 12);
    closeAll(output.draws[11].uniforms.zenith, evening.zenith, 'the evening zenith');
    closeAll(output.draws[11].uniforms.ground, [0.3, 0.2, 0.1], 'the new ground');
    assert.equal(output.disposed, 0);
    // another size: a new basis and a new map, the old ones disposed
    const third = sky.makeEnvironment(renderer, [0.1, 0.2, 0.05], 256);
    assert.notEqual(third, first);
    assert.equal(generator.calls.length, 2);
    assert.deepEqual(generator.calls[1].options, { size: 256 });
    assert.equal(generator.targets[0].disposed, 1);
    assert.equal(output.disposed, 1);
    assert.equal(generators.outputs[1].basis, generator.targets[1]);
    // another renderer (the view's renderer made again): a new generator, basis and map, the old ones disposed
    const other = { name: 'other' };
    sky.makeEnvironment(other, [0, 0, 0], 256);
    assert.equal(generators.made.length, 2);
    assert.equal(generator.disposed, 1);
    assert.equal(generator.targets[1].disposed, 1);
    assert.equal(generators.outputs[1].disposed, 1);
    assert.equal(generators.outputs[2].draws[0].renderer, other);
    // dispose: the last basis and map, the generator, the materials and the geometries
    const disposed = [];
    sky.scene.traverse((o) => { if (o.isMesh) { o.material.addEventListener('dispose', () => disposed.push('sky')); o.geometry.addEventListener('dispose', () => disposed.push('sky geometry')); } });
    material.addEventListener('dispose', () => disposed.push('environment'));
    output.draws[0].mesh.material.addEventListener('dispose', () => disposed.push('map'));
    call.meshes[0].geometry.addEventListener('dispose', () => disposed.push('environment geometry'));
    sky.dispose();
    assert.equal(generators.made[1].disposed, 1);
    assert.equal(generators.made[1].targets[0].disposed, 1);
    assert.equal(generators.outputs[2].disposed, 1);
    assert.deepEqual(disposed.sort(), ['environment', 'environment geometry', 'map', 'sky', 'sky geometry']);
    sky.dispose();
    assert.equal(generators.made[1].disposed, 1, 'once');
    // forget(): the map and the basis of a lost context go (made again on the next call), with their generator
    const fourth = new ThreeSky();
    fourth.makeEnvironment(renderer, [0, 0, 0], 256);
    fourth.forget();
    assert.equal(generators.made[2].disposed, 1);
    assert.equal(generators.made[2].targets[0].disposed, 1);
    assert.equal(generators.outputs[3].disposed, 1);
    fourth.makeEnvironment(renderer, [0, 0, 0], 256);
    assert.equal(generators.made.length, 4);
    assert.equal(generators.made[3].calls.length, 1);
    assert.equal(generators.outputs.length, 5);
  } finally {
    [ThreeSky.createGenerator, ThreeSky.createOutput] = original;
  }
});

test('Task 6: the map of a basis is a cube render target of the PMREM\'s layout (half floats, linear, its levels as mipmaps, none made), each level drawn by a cube camera into the level\'s own viewport; a renderer that is not Three.js\'s is refused', () => {
  const texture = new page.Three.Texture();
  texture.mipmaps = [256, 128, 64, 32, 16, 8].map((size) => ({ width: size, height: size }));
  const output = ThreeSky.createOutput({ texture, width: 256, dispose() {} });
  const T = page.Three;
  assert.equal(output.levels, 6);
  assert.equal(output.texture.isPMREMTexture, true);
  assert.equal(output.texture.name, 'PMREM');
  assert.deepEqual(Array.from(output.texture.mipmaps, (m) => [m.width, m.height]), [[256, 256], [128, 128], [64, 64], [32, 32], [16, 16], [8, 8]]);
  assert.equal(output.texture.type, T.HalfFloatType);
  assert.equal(output.texture.colorSpace, T.LinearSRGBColorSpace);
  assert.equal(output.texture.minFilter, T.LinearMipmapLinearFilter);
  assert.equal(output.texture.generateMipmaps, false);
  assert.ok(output.texture.isCubeTexture, 'a cube');
  // a renderer as the cube camera asks it, recording each face drawn: its target, face, level and the viewport then
  const saved = page.Three;
  class FakeRenderer {
    constructor() { this.drawn = []; this.target = null; this.face = 0; this.level = 0; this.coordinateSystem = 2000 /* Three.js's WebGLCoordinateSystem */; this.xr = { enabled: false }; this.autoClear = true; this.isWebGLRenderer = true;
      this.state = { buffers: { depth: { getReversed: () => false } } }; }
    getRenderTarget() { return this.target; }
    getActiveCubeFace() { return this.face; }
    getActiveMipmapLevel() { return this.level; }
    setRenderTarget(target, face, level) { this.target = target; this.face = face; this.level = level; }
    render(scene, camera) { this.drawn.push({ scene, face: this.face, level: this.level, viewport: [...this.target.viewport.toArray()], camera }); }
  }
  page.Three = Object.assign(Object.create(null), saved, { WebGLRenderer: FakeRenderer });
  try {
    const renderer = new FakeRenderer();
    const mesh = new T.Mesh(new T.BufferGeometry(), new T.ShaderMaterial());
    output.draw(renderer, 2, mesh);
    assert.deepEqual(renderer.drawn.map((d) => [d.face, d.level, d.scene === mesh]), [0, 1, 2, 3, 4, 5].map((face) => [face, 2, true]));
    assert.deepEqual(renderer.drawn[0].viewport, [0, 0, 64, 64], 'the level\'s size');
    const target = renderer.drawn[0].camera.parent.renderTarget;
    assert.equal(target.texture, output.texture);
    assert.deepEqual([...target.viewport.toArray()], [0, 0, 256, 256], 'given back after');
    assert.deepEqual([renderer.drawn[0].camera.near, renderer.drawn[0].camera.far], [ThreeSky.NEAR, ThreeSky.FAR]);
    assert.equal(renderer.target, null, 'the renderer\'s own target given back');
    assert.throws(() => output.draw({}, 0, mesh), /WebGLRenderer/);
    let disposed = 0;
    target.addEventListener('dispose', () => disposed++);
    output.dispose();
    assert.equal(disposed, 1);
  } finally {
    page.Three = saved;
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

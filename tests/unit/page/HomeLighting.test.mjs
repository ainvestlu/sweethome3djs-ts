// HomeLighting (sh3djs/src/three/HomeLighting.ts: the lighting of one home's 3D view; the lighting plan, Task 2, steps 4 and 5), against the lighting design,
// docs/superpowers/specs/2026-12-21-lighting-design.md: section 5.1 (cited S5.1: the directional light is the sun while its apparent elevation is above 0 degrees (sun accuracy, 2026-12-24: it was -4), else the
// moon while it is up, else off, its colour times the home's light colour / 0xD0; the sky light, an environment map made again at most every 150 ms and once at the end;
// the night floor, an ambient light #8090b0 at PI times the fill; the haze, FogExp2 of the horizon's colour; the tone mapping, Neutral or ACES, at the sky model's
// exposure (amended by the fix round of Task 2: keyed to the light of a horizontal surface, so that a sunlit ground #a8a8a8 shows the base's 164);
// the two sky modes), section 8 (S8: the environment map's size per quality, 128 at Low, 256 at Medium and High; Auto) and section 4.2 (the moon), and the
// controller's rulings P-F5 (the background scene gets a copy of the light and the environment), P-F7 (the interface), P-F9 (a restored context).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray } from '../support/core.mjs';

// the seams' own test runs Node's timers
const page = loadCore({ three: true, prepare: (context) => { context.setTimeout = setTimeout; context.clearTimeout = clearTimeout; } });
const { Three, Home, HomeLighting, ThreeSky, ThreeScene, ThreeMaterials, ThreeTextures, SkyModel, Astronomy, LightingSettings, HomeTexture, CatalogTexture, URLContent,
  BranchGroup3D, Shape3D, Appearance3D, IndexedTriangleArray3D, DirectionalLight3D, AmbientLight3D, Background3D, Group3D } = page;
const DEGREES = 180 / Math.PI;
const RADIANS = Math.PI / 180;
const MADRID = { latitude: 40.4168, longitude: -3.7038, zone: 'Europe/Madrid' };

/** The camera's time of a wall time of the compass's zone (its UTC fields are the wall time, as the cameras of Sweet Home 3D hold it). */
const wall = (year, month, day, hours, minutes = 0) => Date.UTC(year, month - 1, day, hours, minutes);
const close = (actual, expected, message, epsilon = 1e-6) => assert.ok(Math.abs(actual - expected) < epsilon, `${message}: ${actual} != ${expected}`);
const closeAll = (actual, expected, message, epsilon = 1e-6) => { assert.equal(actual.length, expected.length, message); actual.forEach((v, i) => close(v, expected[i], message, epsilon)); };
const rgb = (color) => [color.r, color.g, color.b];
const toward = (light) => { const p = new Three.Vector3().setFromMatrixPosition(light.matrixWorld); const t = new Three.Vector3().setFromMatrixPosition(light.target.matrixWorld); return p.sub(t).normalize().toArray(); };
const objects = (scene, test) => { const found = []; scene.traverse((o) => { if (test(o)) found.push(o); }); return found; };

/** A storage that keeps strings, as localStorage does. */
const storageOf = (values) => {
  const map = new Map(values === undefined ? [] : [[LightingSettings.KEY, JSON.stringify(values)]]);
  return { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => { map.set(k, String(v)); }, removeItem: (k) => { map.delete(k); }, map };
};

/** A renderer as HomeLighting uses it: the tone mapping, the exposure, the shadow map. */
const rendererOf = () => ({ toneMapping: 0, toneMappingExposure: 1, outputColorSpace: 'srgb', capabilities: { maxTextures: 16, maxVaryings: 30 }, shadowMap: { enabled: false, autoUpdate: true, needsUpdate: false } });

/**
 * A home at a place and both of its cameras at a time; the lighting of it with a storage, configured on a scene; environment maps made by a recording generator (its
 * bases) and recording maps (ThreeSky.createOutput), each map made listed in `maps` (the renderer, the ground colour, the size, the texture, the mesh it was drawn with);
 * a clock and timers run by hand.
 */
/** `prepare(home)`: what the home holds before its lighting is made (a home opened from a file). */
function setup({ place = MADRID, time = wall(2026, 6, 21, 12), settings, north = 0, prepare = () => {} } = {}) {
  const home = new Home();
  const compass = home.getCompass();
  compass.setLatitude(Math.fround(place.latitude * RADIANS));
  compass.setLongitude(Math.fround(place.longitude * RADIANS));
  compass.setTimeZone(place.zone);
  compass.setNorthDirection(north);
  home.getTopCamera().setTime(time);
  home.getObserverCamera().setTime(time);
  const generators = [];
  const clock = { now: 1000, timers: [] };
  const saved = { createGenerator: ThreeSky.createGenerator, createOutput: ThreeSky.createOutput, makeEnvironment: ThreeSky.prototype.makeEnvironment, now: HomeLighting.now,
    schedule: HomeLighting.schedule, cancel: HomeLighting.cancel };
  const outputs = [];
  const maps = [];
  ThreeSky.createOutput = (basis) => {
    const output = { basis, texture: new Three.Texture(), levels: 2, disposed: 0, mesh: null, draw(renderer, level, mesh) { output.mesh = mesh; }, dispose() { this.disposed++; } };
    outputs.push(output);
    return output;
  };
  ThreeSky.prototype.makeEnvironment = function (renderer, groundColor, size) {
    const texture = saved.makeEnvironment.call(this, renderer, groundColor, size);
    maps.push({ renderer, groundColor: [...groundColor], size, texture, mesh: outputs[outputs.length - 1].mesh });
    return texture;
  };
  ThreeSky.createGenerator = (renderer) => {
    const generator = { renderer, calls: [], targets: [], disposed: 0,
      fromScene(scene, sigma, near, far, options) { generator.calls.push({ scene, options: { ...options } }); const target = { texture: new Three.Texture(), disposed: 0, dispose() { this.disposed++; } }; generator.targets.push(target); return target; },
      dispose() { generator.disposed++; } };
    generators.push(generator);
    return generator;
  };
  HomeLighting.now = () => clock.now;
  HomeLighting.schedule = (callback, delay) => { clock.timers.push({ callback, delay }); return clock.timers.length; };
  HomeLighting.cancel = (handle) => { clock.timers[handle - 1].cancelled = true; };
  prepare(home);
  const storage = storageOf(settings);
  const lighting = new HomeLighting(home, storage);
  const textures = new ThreeTextures(() => {});
  const materials = new ThreeMaterials(textures);
  const threeScene = new ThreeScene(materials, () => {});
  const renderer = rendererOf();
  const camera = new Three.PerspectiveCamera();
  const told = { count: 0 };
  const listener = () => { told.count++; };
  lighting.addChangeListener(listener);
  const restore = () => Object.assign(ThreeSky, { createGenerator: saved.createGenerator, createOutput: saved.createOutput })
    && Object.assign(ThreeSky.prototype, { makeEnvironment: saved.makeEnvironment }) && Object.assign(HomeLighting, { now: saved.now, schedule: saved.schedule, cancel: saved.cancel });
  const runTimers = () => { const run = clock.timers.filter((t) => !t.cancelled && !t.ran); run.forEach((t) => { t.ran = true; t.callback(); }); return run.length; };
  return { home, compass, lighting, storage, materials, textures, threeScene, renderer, camera, generators, outputs, maps, clock, told, listener, restore, runTimers };
}

/** The look the sky model gives for the sun of a home now. */
function lookOf(home) {
  const time = home.getCamera().getTime();
  const geometric = Astronomy.sunDirection(home.getCompass(), time);
  // the light and the shadows take the apparent sun (refraction)
  const sun = SkyModel.refractedDirection(geometric);
  const elevation = Math.asin(geometric[1]) * DEGREES;
  return { sun, elevation, state: SkyModel.at(elevation), moon: Astronomy.moon(home.getCompass(), time) };
}

const triangles = () => new IndexedTriangleArray3D([[0, 0, 0], [1, 0, 0], [0, 1, 0]], [0, 1, 2], undefined, undefined, [[0, 0, 1]], [0, 0, 0]);
const shapeOf = (appearance = new Appearance3D()) => { const s = new Shape3D(null, appearance); s.addGeometry(triangles()); return s; };
const branch = (...children) => { const g = new BranchGroup3D(); children.forEach((c) => g.addChild(c)); return g; };

test('S5.1, ruling P-F7: configure makes the materials physical, builds none of the graph\'s lights, adds one DirectionalLight and one AmbientLight to the scene and a copy of each to the background (P-F5), the haze to the scene alone, and sets the tone mapping', () => {
  const kit = setup();
  try {
    const { lighting, threeScene, materials, renderer } = kit;
    lighting.configure(renderer, threeScene, materials);
    assert.equal(renderer.toneMapping, Three.NeutralToneMapping);
    const backgroundGroup = new Group3D();
    backgroundGroup.addChild(shapeOf());
    threeScene.setRoot(branch(new DirectionalLight3D([1, 1, 1], [0, -1, 0]), new AmbientLight3D([0.5, 0.5, 0.5]), shapeOf(), new Background3D(backgroundGroup)));
    const directional = objects(threeScene.scene, (o) => o.isDirectionalLight);
    const ambient = objects(threeScene.scene, (o) => o.isAmbientLight);
    assert.equal(directional.length, 1, 'the lighting\'s, not the graph\'s');
    assert.equal(ambient.length, 1);
    assert.equal(objects(threeScene.background, (o) => o.isDirectionalLight).length, 1);
    assert.equal(objects(threeScene.background, (o) => o.isAmbientLight).length, 1);
    assert.notEqual(objects(threeScene.background, (o) => o.isDirectionalLight)[0], directional[0], 'a copy');
    assert.ok(threeScene.scene.fog instanceof Three.FogExp2);
    // the background's own haze, for its ground plane (Task 3, Task 2's minor (b)); the sky has no normals, its material takes no haze
    assert.ok(threeScene.background.fog instanceof Three.FogExp2);
    assert.notEqual(threeScene.background.fog, threeScene.scene.fog);
    const mesh = objects(threeScene.scene, (o) => o.isMesh)[0];
    assert.ok(mesh.material instanceof Three.MeshStandardMaterial, 'physical');
    // the environment: made by the first frame, on both scenes
    lighting.beforeRender(renderer, kit.camera);
    assert.equal(kit.generators.length, 1);
    const texture = kit.maps[0].texture;
    assert.equal(threeScene.scene.environment, texture);
    assert.equal(threeScene.background.environment, texture);
    // ACES from the settings
    const aces = setup({ settings: { quality: 'auto', toneMapping: 'aces', sky: 'realistic' } });
    aces.lighting.configure(aces.renderer, aces.threeScene, aces.materials);
    assert.equal(aces.renderer.toneMapping, Three.ACESFilmicToneMapping);
    assert.equal(aces.lighting.getToneMapping(), 'aces');
    // the sky undoes Neutral only under Neutral (S5.1 amended)
    assert.equal(objects(aces.lighting.getSkyScene(), (o) => o.isMesh)[0].material.uniforms.neutral.value, 0);
    assert.equal(objects(lighting.getSkyScene(), (o) => o.isMesh)[0].material.uniforms.neutral.value, 1);
    aces.lighting.dispose();
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

test('S5.1: beforeRender at noon in Madrid: the light toward the sun with the sun\'s colour and intensity, the exposure, the haze, the night floor and the environment\'s intensity of SkyModel.at, in the scene and in the background', () => {
  const kit = setup();
  try {
    const { lighting, threeScene, renderer, home } = kit;
    lighting.configure(renderer, threeScene, kit.materials);
    lighting.beforeRender(renderer, kit.camera);
    const look = lookOf(home);
    // 12:00 of summer time is two hours before the sun's noon in Madrid
    assert.ok(look.elevation > 50 && look.elevation < 65, `the sun at 12:00 on the solstice: ${look.elevation}`);
    for (const scene of [threeScene.scene, threeScene.background]) {
      const [light] = objects(scene, (o) => o.isDirectionalLight);
      closeAll(toward(light), look.sun, 'toward the sun', 1e-5);
      // the sun's colour times the white balance (S5.1 amended), the light colour 0xD0D0D0 leaving it unchanged
      closeAll(rgb(light.color), look.state.sunColor.map((v, c) => v * look.state.whiteBalance[c]), 'the sun\'s colour (light colour 0xD0D0D0: unchanged)');
      close(light.intensity, look.state.sunIntensity, 'intensity');
      const [fill] = objects(scene, (o) => o.isAmbientLight);
      closeAll(rgb(fill.color), SkyModel.linearColor(SkyModel.AMBIENT_COLOR).map((v, c) => v * look.state.whiteBalance[c]), 'the night floor\'s colour');
      close(fill.intensity, Math.PI * look.state.ambientFill, 'the night floor');
      close(scene.environmentIntensity, look.state.environmentIntensity, 'environment intensity');
    }
    close(renderer.toneMappingExposure, look.state.exposure, 'exposure');
    close(lighting.getExposure(), look.state.exposure, 'getExposure');
    // the haze: the horizon's colour (linear: Three.js converts the fog's colour to the output's, after the tone mapping) and the table's density
    closeAll(rgb(threeScene.scene.fog.color), look.state.horizon, 'haze colour');
    close(threeScene.scene.fog.density, look.state.hazeDensity, 'haze density');
    // the sky follows the same sun
    const sky = objects(lighting.getSkyScene(), (o) => o.isMesh)[0];
    closeAll(sky.material.uniforms.sunDirection.value.toArray(), look.sun, 'the sky\'s sun', 1e-6);
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

test('S4.2, S5.1: at Madrid 2026-06-28 01:00 the light is the moon (elevation 18 to 26 degrees, more than 90 % lit; the sun below -20 degrees): its direction, #9fb4e6 and SkyModel.moonLight', () => {
  const kit = setup({ time: wall(2026, 6, 28, 1) });
  try {
    const { lighting, threeScene, renderer, home } = kit;
    const look = lookOf(home);
    assert.ok(look.moon.elevation * DEGREES > 18 && look.moon.elevation * DEGREES < 26, `moon elevation ${look.moon.elevation * DEGREES}`);
    assert.ok(look.moon.illuminated > 0.9, `illuminated ${look.moon.illuminated}`);
    assert.ok(look.elevation < -20, `sun ${look.elevation}`);
    lighting.configure(renderer, threeScene, kit.materials);
    lighting.beforeRender(renderer, kit.camera);
    const [light] = objects(threeScene.scene, (o) => o.isDirectionalLight);
    closeAll(toward(light), look.moon.direction, 'toward the moon', 1e-5);
    closeAll(rgb(light.color), SkyModel.linearColor(SkyModel.MOON_COLOR).map((v, c) => v * SkyModel.whiteBalanceAt(10)[c]), 'the moon\'s colour, balanced as at 10 degrees');
    close(light.intensity, SkyModel.moonLight(look.moon.elevation, look.moon.illuminated), 'the moon\'s light');
    assert.ok(light.intensity > 0.2);
    close(renderer.toneMappingExposure, SkyModel.exposureAt(10), 'the night\'s exposure: the one at 10 degrees (S5.1 amended)');
    const sky = objects(lighting.getSkyScene(), (o) => o.isMesh)[0];
    close(sky.material.uniforms.stars.value, 1, 'the stars');
    close(sky.material.uniforms.moonIlluminated.value, look.moon.illuminated, 'the moon\'s phase');
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

test('S5.1: with the sun below the horizon and the moon below it too, the light is off (intensity 0); between -4 and 0 degrees the sun gives no direct light (the moon\'s or none); above the horizon it lights again, fading in', () => {
  // a night of June 2026 in Madrid with no moon: found among the hours of the month
  let time = null;
  const probe = new Home();
  probe.getCompass().setLatitude(Math.fround(MADRID.latitude * RADIANS));
  probe.getCompass().setLongitude(Math.fround(MADRID.longitude * RADIANS));
  probe.getCompass().setTimeZone(MADRID.zone);
  for (let day = 1; day <= 30 && time === null; day++) {
    for (const hour of [0, 1, 2, 3]) {
      const t = wall(2026, 6, day, hour);
      probe.getTopCamera().setTime(t);
      const look = lookOf(probe);
      if (look.elevation < -6 && look.moon.elevation < -5 * RADIANS) { time = t; break; }
    }
  }
  assert.notEqual(time, null);
  const kit = setup({ time });
  try {
    kit.lighting.configure(kit.renderer, kit.threeScene, kit.materials);
    kit.lighting.beforeRender(kit.renderer, kit.camera);
    for (const scene of [kit.threeScene.scene, kit.threeScene.background]) assert.equal(objects(scene, (o) => o.isDirectionalLight)[0].intensity, 0);
    // a time whose sun is between -3.5 and -1 degrees (under the horizon, once refracted too): no direct sun, the light is the moon's
    let dawn = null;
    for (let minutes = 0; minutes < 24 * 60 && dawn === null; minutes += 2) {
      probe.getTopCamera().setTime(wall(2026, 6, 21, 0, minutes));
      const e = lookOf(probe).elevation;
      if (e > -3.5 && e < -1) dawn = probe.getTopCamera().getTime();
    }
    kit.home.getTopCamera().setTime(dawn);
    kit.home.getObserverCamera().setTime(dawn);
    kit.lighting.beforeRender(kit.renderer, kit.camera);
    const look = lookOf(kit.home);
    assert.equal(look.state.sunIntensity, 0, 'the sky model gives no sun under the horizon');
    for (const scene of [kit.threeScene.scene, kit.threeScene.background]) {
      const [light] = objects(scene, (o) => o.isDirectionalLight);
      closeAll(toward(light), look.moon.direction, 'the light is the moon\'s, not the sun\'s from under the ground', 1e-5);
      close(light.intensity, SkyModel.moonLight(look.moon.elevation, look.moon.illuminated), 'the moon\'s intensity (none while it is down)');
    }
    // just above the horizon (apparent elevation 0.2 to 1 degree): the sun, faded in
    let rise = null;
    for (let minutes = 0; minutes < 24 * 60 && rise === null; minutes += 1) {
      probe.getTopCamera().setTime(wall(2026, 6, 21, 0, minutes));
      const e = SkyModel.apparentElevation(lookOf(probe).elevation);
      if (e > 0.2 && e < 1 && minutes < 12 * 60) rise = probe.getTopCamera().getTime();
    }
    assert.notEqual(rise, null);
    kit.home.getTopCamera().setTime(rise);
    kit.home.getObserverCamera().setTime(rise);
    kit.lighting.beforeRender(kit.renderer, kit.camera);
    const sunrise = lookOf(kit.home);
    const [light] = objects(kit.threeScene.scene, (o) => o.isDirectionalLight);
    closeAll(toward(light), sunrise.sun, 'the sun above the horizon lights', 1e-5);
    close(light.intensity, sunrise.state.sunIntensity, 'at the faded intensity');
    assert.ok(light.intensity > 0 && light.intensity < 0.5, `faded in: ${light.intensity}`);
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

test('the time is the current camera\'s: the home\'s CAMERA switches it', () => {
  const kit = setup();
  try {
    const { lighting, renderer, home } = kit;
    lighting.configure(renderer, kit.threeScene, kit.materials);
    home.getObserverCamera().setTime(wall(2026, 6, 21, 20));
    home.setCamera(home.getTopCamera());
    lighting.beforeRender(renderer, kit.camera);
    const noon = renderer.toneMappingExposure;
    home.setCamera(home.getObserverCamera());
    lighting.beforeRender(renderer, kit.camera);
    close(renderer.toneMappingExposure, lookOf(home).state.exposure, 'the observer\'s evening');
    assert.notEqual(renderer.toneMappingExposure, noon);
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

test('S5.1: a change of either camera\'s TIME, of the home\'s CAMERA, of the compass\'s place, zone or north, of the light colour, the sky texture or the ground colour tells each change listener once; other changes and a removed listener nothing', () => {
  const kit = setup();
  try {
    const { home, compass, lighting, told } = kit;
    const env = home.getEnvironment();
    const texture = new HomeTexture(new CatalogTexture('sky', new URLContent('file:/sky.png'), 10, 10));
    const changes = [
      () => home.getTopCamera().setTime(wall(2026, 6, 21, 13)),
      () => home.getObserverCamera().setTime(wall(2026, 6, 21, 14)),
      () => home.setCamera(home.getObserverCamera()),
      () => compass.setLatitude(0.5),
      () => compass.setLongitude(0.2),
      () => compass.setTimeZone('Europe/Paris'),
      () => compass.setNorthDirection(1),
      () => env.setLightColor(0x806040),
      () => env.setSkyTexture(texture),
      () => env.setGroundColor(0x123456),
    ];
    for (const change of changes) {
      told.count = 0;
      change();
      assert.equal(told.count, 1, String(change));
    }
    told.count = 0;
    compass.setX(55);
    compass.setDiameter(500);
    env.setSkyColor(0x336699);
    env.setWallsAlpha(0.5);
    home.getTopCamera().setX(10);
    assert.equal(told.count, 0, 'not the lighting\'s');
    lighting.removeChangeListener(kit.listener);
    home.getTopCamera().setTime(wall(2026, 6, 21, 15));
    assert.equal(told.count, 0, 'removed');
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

test('S5.1, S8 (ruling P-F23): the environment map is made at 128 at Low and 256 at Medium and High, again when the sun moves (at most every 150 ms, then once at the end), the ground colour changes or the renderer is another; never for a camera move; made again in the same texture (Task 6), a new one for another size or renderer', () => {
  const kit = setup({ settings: { quality: 'low', toneMapping: 'neutral', sky: 'realistic' } });
  try {
    const { lighting, renderer, home, generators, clock, told, maps } = kit;
    close(HomeLighting.ENVIRONMENT_THROTTLE, 150, 'the throttle');
    assert.deepEqual({ ...HomeLighting.ENVIRONMENT_SIZE }, { low: 128, medium: 256, high: 256 });
    lighting.configure(renderer, kit.threeScene, kit.materials);
    lighting.beforeRender(renderer, kit.camera);
    assert.equal(maps.length, 1);
    assert.equal(maps[0].size, 128);
    assert.equal(lighting.isEnvironmentPending(), false);
    // the camera moves: nothing made
    kit.camera.position.set(100, 200, 300);
    lighting.beforeRender(renderer, kit.camera);
    assert.equal(maps.length, 1);
    assert.equal(lighting.getEnvironmentMaps(), 1);
    // the sun moves 50 ms later: kept, and a timer of the 100 ms left
    clock.now += 50;
    home.getTopCamera().setTime(wall(2026, 6, 21, 12, 30));
    lighting.beforeRender(renderer, kit.camera);
    assert.equal(maps.length, 1);
    assert.equal(clock.timers.length, 1);
    assert.equal(clock.timers[0].delay, 100);
    assert.equal(lighting.isEnvironmentPending(), true);
    // another move meanwhile: the same timer
    home.getTopCamera().setTime(wall(2026, 6, 21, 12, 40));
    lighting.beforeRender(renderer, kit.camera);
    assert.equal(clock.timers.length, 1);
    // the timer: a frame is asked, which makes the map of the last sun
    clock.now += 100;
    told.count = 0;
    assert.equal(kit.runTimers(), 1);
    assert.equal(told.count, 1);
    assert.equal(lighting.isEnvironmentPending(), false);
    lighting.beforeRender(renderer, kit.camera);
    assert.equal(maps.length, 2);
    assert.equal(maps[1].texture, maps[0].texture, 'the same map, drawn again');
    assert.equal(kit.threeScene.scene.environment, maps[1].texture);
    // a move after 150 ms is made at once
    clock.now += 200;
    home.getTopCamera().setTime(wall(2026, 6, 21, 13));
    lighting.beforeRender(renderer, kit.camera);
    assert.equal(maps.length, 3);
    // the ground colour
    clock.now += 200;
    home.getEnvironment().setGroundColor(0x00FF00);
    lighting.beforeRender(renderer, kit.camera);
    assert.equal(maps.length, 4);
    // Medium: 256
    clock.now += 200;
    lighting.applySettings({ quality: 'medium', toneMapping: 'neutral', sky: 'realistic' });
    lighting.beforeRender(renderer, kit.camera);
    assert.equal(maps[4].size, 256);
    assert.notEqual(maps[4].texture, maps[3].texture, 'another size, another map');
    assert.equal(kit.outputs[0].disposed, 1, 'the map of 128 disposed');
    clock.now += 200;
    lighting.applySettings({ quality: 'high', toneMapping: 'neutral', sky: 'realistic' });
    lighting.beforeRender(renderer, kit.camera);
    assert.equal(maps.length, 5, 'High has the same size: nothing made');
    // another renderer (the view's made again after a clear()): made at once on it
    const other = rendererOf();
    lighting.beforeRender(other, kit.camera);
    assert.equal(generators.length, 2);
    assert.equal(generators[1].renderer, other);
    assert.equal(lighting.getEnvironmentMaps(), 6);
    // a timer pending at dispose is cancelled
    clock.now += 10;
    home.getTopCamera().setTime(wall(2026, 6, 21, 14));
    lighting.beforeRender(other, kit.camera);
    const pending = clock.timers[clock.timers.length - 1];
    lighting.dispose();
    assert.equal(pending.cancelled, true);
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

test('S5.1 (ruling T4-C, Review Focus 3): fast frames for 1 s, each moving the sun, make at most ceil(1000 / 150) + 1 environment maps, all in one texture (Task 6), and the last sun is made once at the end', () => {
  const kit = setup({ settings: { quality: 'low', toneMapping: 'neutral', sky: 'realistic' } });
  try {
    const { lighting, renderer, home, clock, maps } = kit;
    // the timers keep when they were asked, so that only those due by the clock run (the kit's runTimers runs every one)
    HomeLighting.schedule = (callback, delay) => { clock.timers.push({ callback, delay, at: clock.now }); return clock.timers.length; };
    const runDue = () => clock.timers.filter((t) => !t.cancelled && !t.ran && t.at + t.delay <= clock.now).forEach((t) => { t.ran = true; t.callback(); });
    lighting.configure(renderer, kit.threeScene, kit.materials);
    lighting.beforeRender(renderer, kit.camera);
    assert.equal(maps.length, 1, 'the first map');
    const start = clock.now;
    const FRAMES = 60;
    let time = wall(2026, 6, 21, 8);
    for (let frame = 1; frame <= FRAMES; frame++) {
      clock.now = start + frame * 1000 / FRAMES;
      runDue();
      time += 5 * 60000;
      home.getTopCamera().setTime(time);
      home.getObserverCamera().setTime(time);
      lighting.beforeRender(renderer, kit.camera);
    }
    const during = maps.length - 1;
    assert.ok(during <= Math.ceil(1000 / HomeLighting.ENVIRONMENT_THROTTLE) + 1, `${during} maps in 1 s of ${FRAMES} frames`);
    assert.ok(during >= Math.floor(1000 / HomeLighting.ENVIRONMENT_THROTTLE), `${during} maps: made again while the sun moves`);
    // the end: the timer asks one more frame, which makes the map of the last sun
    clock.now += HomeLighting.ENVIRONMENT_THROTTLE;
    runDue();
    lighting.beforeRender(renderer, kit.camera);
    assert.equal(lighting.isEnvironmentPending(), false);
    const made = maps.length;
    assert.equal(made, during + 2, 'once more at the end');
    assert.equal(lighting.getEnvironmentMaps(), made);
    lighting.beforeRender(renderer, kit.camera);
    assert.equal(maps.length, made, 'nothing more without a move');
    // every map drawn in the one texture, its basis made once: no texture made or left behind
    assert.equal(new Set(maps.map((map) => map.texture)).size, 1);
    assert.equal(kit.outputs.length, 1);
    assert.equal(kit.outputs[0].disposed, 0);
    assert.equal(kit.generators[0].calls.length, 1, 'one basis');
    assert.equal(kit.threeScene.scene.environment, maps[made - 1].texture);
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

test('the environment map of the ground: the home\'s ground colour, linear, times the table\'s ground brightness', () => {
  const kit = setup();
  try {
    kit.home.getEnvironment().setGroundColor(0x806040);
    kit.lighting.configure(kit.renderer, kit.threeScene, kit.materials);
    kit.lighting.beforeRender(kit.renderer, kit.camera);
    const look = lookOf(kit.home);
    closeAll(kit.maps[0].groundColor, SkyModel.linearColor(0x806040).map((v) => v * look.state.groundBrightness), 'ground');
    closeAll(kit.maps[0].mesh.material.uniforms.ground.value.toArray(), kit.maps[0].groundColor, 'drawn with it');
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

test('ruling P-F9: a restored context makes the environment map again (a new generator: the old one\'s maps went with the context) and marks the shadow maps dirty; a scene change marks them too, a camera move does not', () => {
  const kit = setup();
  try {
    const { lighting, renderer, generators, threeScene } = kit;
    lighting.configure(renderer, threeScene, kit.materials);
    lighting.beforeRender(renderer, kit.camera);
    assert.equal(renderer.shadowMap.enabled, true, 'Medium (Auto until told) has shadow maps (Task 3)');
    assert.equal(renderer.shadowMap.autoUpdate, false, 'drawn when the lighting asks');
    assert.equal(renderer.shadowMap.needsUpdate, true, 'the first frame');
    assert.equal(lighting.getShadowUpdates(), 1);
    renderer.shadowMap.needsUpdate = false;
    kit.camera.position.set(1, 2, 3);
    lighting.beforeRender(renderer, kit.camera);
    assert.equal(renderer.shadowMap.needsUpdate, false, 'a camera move');
    lighting.contextRestored();
    assert.equal(generators[0].disposed, 1);
    assert.equal(generators[0].targets[0].disposed, 1);
    assert.equal(kit.outputs[0].disposed, 1);
    lighting.beforeRender(renderer, kit.camera);
    assert.equal(generators.length, 2, 'made again');
    assert.equal(kit.outputs.length, 2);
    assert.equal(threeScene.scene.environment, kit.maps[1].texture);
    assert.notEqual(kit.maps[1].texture, kit.maps[0].texture);
    assert.equal(renderer.shadowMap.needsUpdate, true);
    assert.equal(lighting.getShadowUpdates(), 2);
    // a mesh made or removed (P-F7's listener)
    renderer.shadowMap.needsUpdate = false;
    const root = branch(shapeOf());
    threeScene.setRoot(root);
    lighting.beforeRender(renderer, kit.camera);
    assert.equal(renderer.shadowMap.needsUpdate, true, 'a mesh made');
    renderer.shadowMap.needsUpdate = false;
    threeScene.setRoot(branch());
    lighting.beforeRender(renderer, kit.camera);
    assert.equal(renderer.shadowMap.needsUpdate, true, 'a mesh removed');
    // the sun moves
    renderer.shadowMap.needsUpdate = false;
    kit.home.getTopCamera().setTime(wall(2026, 6, 21, 16));
    lighting.beforeRender(renderer, kit.camera);
    assert.equal(renderer.shadowMap.needsUpdate, true, 'the light moved');
    // without shadow maps (Low, Task 3) nothing is counted
    lighting.applySettings({ quality: 'low', toneMapping: 'neutral', sky: 'realistic' });
    renderer.shadowMap.needsUpdate = false;
    lighting.contextRestored();
    lighting.beforeRender(renderer, kit.camera);
    assert.equal(renderer.shadowMap.enabled, false);
    assert.equal(renderer.shadowMap.needsUpdate, false);
    assert.equal(lighting.getShadowUpdates(), 5);
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

test('S8, ruling P-F7: the quality is the settings\' unless Auto, then the level setAutoLevel gives (Medium until it is told); a new level tells the change listeners once', () => {
  const kit = setup();
  try {
    const { lighting, told } = kit;
    assert.equal(lighting.getQuality(), 'medium');
    told.count = 0;
    lighting.setAutoLevel('low');
    assert.equal(lighting.getQuality(), 'low');
    assert.equal(told.count, 1);
    lighting.setAutoLevel('low');
    assert.equal(told.count, 1, 'the same level: nothing');
    lighting.applySettings({ quality: 'high', toneMapping: 'neutral', sky: 'realistic' });
    assert.equal(lighting.getQuality(), 'high');
    lighting.setAutoLevel('medium');
    assert.equal(lighting.getQuality(), 'high', 'a manual choice wins');
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

test('ruling P-F7: applySettings keeps the values in the storage, tells the change listeners once when one changed (none when none did), and the next frame takes the tone mapping', () => {
  const kit = setup();
  try {
    const { lighting, told, storage, renderer } = kit;
    lighting.configure(renderer, kit.threeScene, kit.materials);
    const values = { quality: 'low', toneMapping: 'aces', sky: 'plain' };
    told.count = 0;
    lighting.applySettings(values);
    assert.equal(told.count, 1);
    assert.deepEqual({ ...LightingSettings.read(storage) }, values);
    assert.deepEqual({ ...lighting.getSettings() }, values);
    values.quality = 'high';
    assert.equal(lighting.getSettings().quality, 'low', 'a copy is kept');
    lighting.applySettings({ quality: 'low', toneMapping: 'aces', sky: 'plain' });
    assert.equal(told.count, 1, 'nothing changed');
    lighting.beforeRender(renderer, kit.camera);
    assert.equal(renderer.toneMapping, Three.ACESFilmicToneMapping);
    lighting.applySettings({ quality: 'low', toneMapping: 'neutral', sky: 'plain' });
    lighting.beforeRender(renderer, kit.camera);
    assert.equal(renderer.toneMapping, Three.NeutralToneMapping);
    // a lighting made later reads them
    const again = new HomeLighting(kit.home, storage);
    assert.deepEqual({ ...again.getSettings() }, { quality: 'low', toneMapping: 'neutral', sky: 'plain' });
    again.dispose();
    // no storage: kept in the lighting alone
    const bare = new HomeLighting(kit.home, null);
    bare.applySettings({ quality: 'high', toneMapping: 'neutral', sky: 'realistic' });
    assert.equal(bare.getQuality(), 'high');
    bare.dispose();
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

test('S5.1, ruling L-G (Review Focus 1): usesSkyScene is true for the realistic sky of a home without a sky texture, false with one and for the plain sky; a change of the sky setting tells the change listeners once', () => {
  const kit = setup();
  try {
    const { lighting, home, told } = kit;
    assert.equal(lighting.usesSkyScene(), true);
    const texture = new HomeTexture(new CatalogTexture('sky', new URLContent('file:/sky.png'), 10, 10));
    home.getEnvironment().setSkyTexture(texture);
    assert.equal(lighting.usesSkyScene(), false);
    home.getEnvironment().setSkyTexture(null);
    told.count = 0;
    lighting.applySettings({ quality: 'auto', toneMapping: 'neutral', sky: 'plain' });
    assert.equal(told.count, 1);
    assert.equal(lighting.usesSkyScene(), false);
    home.getEnvironment().setSkyTexture(texture);
    assert.equal(lighting.usesSkyScene(), false);
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

test('S5.1 (Review Focus 1): a home with a sky texture still gets the sun, the environment and the exposure from the model, in both sky modes', () => {
  for (const sky of ['realistic', 'plain']) {
    const kit = setup({ settings: { quality: 'auto', toneMapping: 'neutral', sky } });
    try {
      kit.home.getEnvironment().setSkyTexture(new HomeTexture(new CatalogTexture('sky', new URLContent('file:/sky.png'), 10, 10)));
      kit.lighting.configure(kit.renderer, kit.threeScene, kit.materials);
      kit.lighting.beforeRender(kit.renderer, kit.camera);
      const look = lookOf(kit.home);
      const [light] = objects(kit.threeScene.scene, (o) => o.isDirectionalLight);
      closeAll(toward(light), look.sun, 'the sun', 1e-5);
      close(light.intensity, look.state.sunIntensity, 'its intensity');
      assert.equal(kit.threeScene.scene.environment, kit.maps[0].texture);
      close(kit.renderer.toneMappingExposure, look.state.exposure, 'exposure');
    } finally {
      kit.lighting.dispose();
      kit.restore();
    }
  }
});

test('S5.1 (Review Focus 2): Tromsø at 01:00 on 21 June (midnight sun) and 12:00 on 21 December (polar night), latitudes 90 and -90, north directions 0 and 2: every value beforeRender sets is finite', () => {
  const places = [{ latitude: 69.6496, longitude: 18.956, zone: 'Europe/Oslo' }, { latitude: 90, longitude: 0, zone: 'UTC' }, { latitude: -90, longitude: 0, zone: 'UTC' }];
  const times = [wall(2026, 6, 21, 1), wall(2026, 12, 21, 12), wall(2026, 3, 20, 6)];
  for (const place of places) {
    for (const time of times) {
      for (const north of [0, 2]) {
        const kit = setup({ place, time, north });
        try {
          kit.lighting.configure(kit.renderer, kit.threeScene, kit.materials);
          kit.lighting.beforeRender(kit.renderer, kit.camera);
          const label = `${place.latitude} ${new Date(time).toISOString()} ${north}`;
          const values = [kit.renderer.toneMappingExposure, kit.threeScene.scene.fog.density, ...rgb(kit.threeScene.scene.fog.color)];
          for (const scene of [kit.threeScene.scene, kit.threeScene.background]) {
            const [light] = objects(scene, (o) => o.isDirectionalLight);
            const [fill] = objects(scene, (o) => o.isAmbientLight);
            values.push(...light.matrixWorld.elements, ...rgb(light.color), light.intensity, ...rgb(fill.color), fill.intensity, scene.environmentIntensity);
          }
          const sky = objects(kit.lighting.getSkyScene(), (o) => o.isMesh)[0];
          for (const [name, uniform] of Object.entries(sky.material.uniforms)) {
            values.push(...(uniform.value.isVector3 ? uniform.value.toArray() : [uniform.value]));
            assert.ok((uniform.value.isVector3 ? uniform.value.toArray() : [uniform.value]).every(Number.isFinite), `${label}: ${name}`);
          }
          // the colours the map is drawn with (its basis and level are no numbers of the look)
          const environment = kit.maps[0].mesh;
          for (const name of ['zenith', 'horizon', 'ground', 'balance']) values.push(...environment.material.uniforms[name].value.toArray());
          assert.ok(values.every(Number.isFinite), `${label}: ${values}`);
        } finally {
          kit.lighting.dispose();
          kit.restore();
        }
      }
    }
  }
});

test('S5.1, ruling L-N (Review Focus 2): the light colour 0x806040 scales the sun\'s colour by (0x80, 0x60, 0x40) / 0xD0, and the moon\'s alike', () => {
  for (const time of [wall(2026, 6, 21, 12), wall(2026, 6, 28, 1)]) {
    const kit = setup({ time });
    try {
      kit.home.getEnvironment().setLightColor(0x806040);
      kit.lighting.configure(kit.renderer, kit.threeScene, kit.materials);
      kit.lighting.beforeRender(kit.renderer, kit.camera);
      const look = lookOf(kit.home);
      const base = (look.elevation >= -4 ? look.state.sunColor : SkyModel.linearColor(SkyModel.MOON_COLOR)).map((v, c) => v * look.state.whiteBalance[c]);
      for (const scene of [kit.threeScene.scene, kit.threeScene.background]) {
        const [light] = objects(scene, (o) => o.isDirectionalLight);
        closeAll(rgb(light.color), [base[0] * 0x80 / 0xD0, base[1] * 0x60 / 0xD0, base[2] * 0x40 / 0xD0], 'scaled');
      }
    } finally {
      kit.lighting.dispose();
      kit.restore();
    }
  }
});

test('final review A: a lamp\'s new power tells each change listener once (the view draws a frame: without subdivided lights the power changes no mesh), for a lamp of the home, of a group, added later to the home or to a group; a lamp deleted, and every lamp after dispose, tell nothing', () => {
  const kit = setup();
  try {
    const { home, lighting, told } = kit;
    const first = lampAt(100, 100);
    const grouped = lampAt(300, 100);
    home.addPieceOfFurniture(first);
    home.addPieceOfFurniture(new page.HomeFurnitureGroup(pageArray(page, [grouped]), 'lamps'));
    // a lighting made on a home that already holds them listens to them too
    const later = new page.HomeLighting(home, null);
    const toldLater = { count: 0 };
    later.addChangeListener(() => { toldLater.count++; });
    const added = lampAt(500, 100);
    home.addPieceOfFurniture(added);
    const group = home.getFurniture()[1];
    const addedToGroup = lampAt(700, 100);
    home.addPieceOfFurnitureToGroup(addedToGroup, group, 1);
    for (const [name, lamp] of [['the first', first], ['the grouped', grouped], ['the added', added], ['the one added to the group', addedToGroup]]) {
      told.count = 0;
      toldLater.count = 0;
      lamp.setPower(0.8);
      assert.equal(told.count, 1, name);
      assert.equal(toldLater.count, 1, `${name}, the later lighting`);
      lamp.setPower(0.8);
      assert.equal(told.count, 1, `${name}: the same power fires nothing`);
    }
    home.deletePieceOfFurniture(added);
    home.deletePieceOfFurniture(addedToGroup);
    told.count = 0;
    added.setPower(0.1);
    addedToGroup.setPower(0.1);
    assert.equal(told.count, 0, 'deleted lamps');
    // a group deleted takes its lamps
    home.deletePieceOfFurniture(group);
    grouped.setPower(0.2);
    assert.equal(told.count, 0, 'the lamp of a deleted group');
    lighting.dispose();
    later.dispose();
    toldLater.count = 0;
    first.setPower(0.3);
    assert.equal(told.count, 0, 'disposed');
    assert.equal(toldLater.count, 0, 'disposed (the later lighting)');
    home.addPieceOfFurniture(lampAt(900, 100));
    home.getFurniture()[home.getFurniture().length - 1].setPower(0.9);
    assert.equal(told.count, 0, 'a lamp added after dispose');
  } finally {
    kit.restore();
  }
});

test('dispose: every listener on the home removed, the lights, the haze and the environment taken out of the scenes, the mesh listener let go, the sky and its maps disposed; twice is once', () => {
  const kit = setup();
  try {
    const { lighting, threeScene, home, told, generators, renderer } = kit;
    lighting.configure(renderer, threeScene, kit.materials);
    lighting.beforeRender(renderer, kit.camera);
    const sky = objects(lighting.getSkyScene(), (o) => o.isMesh)[0];
    let skyDisposed = 0;
    sky.material.addEventListener('dispose', () => { skyDisposed++; });
    lighting.dispose();
    lighting.dispose();
    assert.equal(skyDisposed, 1);
    assert.equal(generators[0].disposed, 1);
    assert.equal(generators[0].targets[0].disposed, 1);
    assert.equal(kit.outputs[0].disposed, 1);
    for (const scene of [threeScene.scene, threeScene.background]) {
      assert.equal(objects(scene, (o) => o.isLight).length, 0);
      assert.equal(scene.environment, null);
    }
    assert.equal(threeScene.scene.fog, null);
    told.count = 0;
    home.getTopCamera().setTime(wall(2026, 6, 21, 9));
    home.getObserverCamera().setTime(wall(2026, 6, 21, 9));
    home.setCamera(home.getObserverCamera());
    home.getCompass().setLatitude(0.3);
    home.getEnvironment().setLightColor(0x102030);
    home.getEnvironment().setGroundColor(0x102030);
    home.getEnvironment().setSkyTexture(null);
    assert.equal(told.count, 0);
  } finally {
    kit.restore();
  }
});

test('configure on another scene takes the lights, the haze and the environment out of the first one', () => {
  const kit = setup();
  try {
    const { lighting, renderer, materials } = kit;
    lighting.configure(renderer, kit.threeScene, materials);
    lighting.beforeRender(renderer, kit.camera);
    const second = new ThreeScene(materials, () => {});
    lighting.configure(renderer, second, materials);
    assert.equal(objects(kit.threeScene.scene, (o) => o.isLight).length, 0);
    assert.equal(objects(kit.threeScene.background, (o) => o.isLight).length, 0);
    assert.equal(kit.threeScene.scene.fog, null);
    assert.equal(kit.threeScene.scene.environment, null);
    assert.equal(objects(second.scene, (o) => o.isDirectionalLight).length, 1);
    lighting.beforeRender(renderer, kit.camera);
    assert.notEqual(second.scene.environment, null);
    // the same scene again changes nothing
    lighting.configure(renderer, second, materials);
    assert.equal(objects(second.scene, (o) => o.isDirectionalLight).length, 1);
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

test('beforeRender before configure sets the renderer and the sky, and touches no scene', () => {
  const kit = setup();
  try {
    kit.lighting.beforeRender(kit.renderer, kit.camera);
    close(kit.renderer.toneMappingExposure, lookOf(kit.home).state.exposure, 'exposure');
    assert.equal(kit.generators.length, 1, 'the map is made: the sky scene\'s background pass can use it');
    assert.equal(kit.threeScene.scene.environment, null);
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

test('the seams: the clock is Date.now, a timer is setTimeout and cancelled by clearTimeout', () => {
  const before = Date.now();
  const now = HomeLighting.now();
  assert.ok(now >= before && now <= Date.now());
  let ran = 0;
  const handle = HomeLighting.schedule(() => { ran++; }, 1);
  HomeLighting.cancel(handle);
  return new Promise((resolve) => setTimeout(() => { assert.equal(ran, 0); resolve(); }, 20));
});

// The controller's ruling on review Important 1 (the fix round of Task 2): the ground #a8a8a8 of a new home, under the default light colour #d0d0d0, shows within 10
// levels of the base's 164 in daylight. The four cases of the review: Greenwich (the default compass: 51.466667 N, 0, UTC) 2026-12-21 12:00, Madrid 2026-12-21 12:00,
// Madrid 2026-06-21 12:00, London 2026-06-21 13:00 (BST); then dusk (the sun at 3 degrees) and the night, which darken.
const GREENWICH = { latitude: 51.466667, longitude: 0, zone: 'UTC' };
const LONDON = { latitude: 51.5074, longitude: -0.1278, zone: 'Europe/London' };
/** What Neutral (Three.js 0.187) draws of a grey v under its compression, in sRGB levels. */
const neutralLevel = (v) => { const x = v < 0.08 ? v - 6.25 * v * v : 0.04; const l = v - x; return 255 * (l <= 0.0031308 ? l * 12.92 : 1.055 * Math.pow(l, 1 / 2.4) - 0.055); };

test('S5.1 (amended, the ruling on review Important 1): the exposure at the four daylight cases makes the ground #a8a8a8 show 164 within 10 levels; dusk and the night darken', () => {
  const albedo = SkyModel.linear(0xa8 / 255);
  const cases = [[GREENWICH, wall(2026, 12, 21, 12), 14, 16], [MADRID, wall(2026, 12, 21, 12), 20, 27], [MADRID, wall(2026, 6, 21, 12), 55, 62], [LONDON, wall(2026, 6, 21, 13), 58, 64]];
  for (const [place, time, low, high] of cases) {
    const kit = setup({ place, time });
    try {
      kit.lighting.configure(kit.renderer, kit.threeScene, kit.materials);
      kit.lighting.beforeRender(kit.renderer, kit.camera);
      const { elevation } = lookOf(kit.home);
      assert.ok(elevation > low && elevation < high, `${place.zone} sun ${elevation}`);
      close(kit.renderer.toneMappingExposure, SkyModel.exposureAt(elevation), 'the exposure of the sun\'s elevation');
      // each of red, green and blue: the light of a horizontal surface times the white balance of the sun now, the light colour #d0d0d0 leaving it as it is
      const balance = SkyModel.at(elevation).whiteBalance;
      const light = SkyModel.horizontalColor(elevation);
      for (let c = 0; c < 3; c++) {
        const level = neutralLevel(albedo * light[c] * balance[c] * kit.renderer.toneMappingExposure);
        assert.ok(Math.abs(level - 164) <= 10, `${place.zone} ${elevation}, part ${c}: ${level}`);
      }
    } finally {
      kit.lighting.dispose();
      kit.restore();
    }
  }
  // dusk: the sun at 3 degrees (Madrid, 2026-06-21 21:24 CEST); the night: 2026-06-28 01:00. The exposure is the one at 10 degrees, the ground darker
  const atTen = SkyModel.exposureAt(10);
  for (const [time, low, high, darkest] of [[wall(2026, 6, 21, 21, 24), 2, 4, 140], [wall(2026, 6, 28, 1), -40, -20, 10]]) {
    const kit = setup({ time });
    try {
      kit.lighting.configure(kit.renderer, kit.threeScene, kit.materials);
      kit.lighting.beforeRender(kit.renderer, kit.camera);
      const { elevation } = lookOf(kit.home);
      assert.ok(elevation > low && elevation < high, `sun ${elevation}`);
      close(kit.renderer.toneMappingExposure, atTen, 'the exposure kept from 10 degrees');
      const level = neutralLevel(albedo * SkyModel.horizontalLight(elevation) * atTen);
      assert.ok(level < darkest, `the ground at ${elevation}: ${level}`);
    } finally {
      kit.lighting.dispose();
      kit.restore();
    }
  }
});

// --- Task 3 of the lighting plan: the light slots, the lamps' rooms and glow, the shadows, the quality, the background's haze (S6, S7, S8; rulings P-F6, P-F9, P-F23) -----

const { HomeLight, CatalogLight, LightSource, Room, Wall, Object3DBranch, TransformGroup3D, RoomTags, LampBudget, ShadowRegion } = page;
const MEDIUM = { quality: 'medium', toneMapping: 'neutral', sky: 'realistic' };
const HIGH = { quality: 'high', toneMapping: 'neutral', sky: 'realistic' };
const LOW = { quality: 'low', toneMapping: 'neutral', sky: 'realistic' };

/** A lamp 100 × 50 × 80 cm at (x, y), power `power`, one white source at its top centre: its light at (x, 80, y) in the scene. */
function lampAt(x, y, power = 0.5) {
  const light = new HomeLight(new CatalogLight(null, 'Lamp', null, null, null, null, null, null, null, null, 100, 50, 80, 0, false, true, pageArray(page, []), null, null, false, null,
    null, true, true, true, true, null, null, null));
  light.setLightSources(pageArray(page, [new LightSource(0.5, 0.5, 1, 0xFFFFFF)]));
  light.setX(x);
  light.setY(y);
  light.setPower(power);
  return light;
}

/** A shape of one triangle around the scene point (x, y, z), `size` cm wide, of the appearance `appearance`. */
const shapeAround = ([x, y, z], size = 4, appearance = new Appearance3D()) => {
  const shape = new Shape3D(null, appearance);
  shape.addGeometry(new IndexedTriangleArray3D([[x - size, y, z], [x + size, y, z], [x, y + size, z]], [0, 1, 2], undefined, undefined, [[0, 0, 1]], [0, 0, 0]));
  return shape;
};

/** The program Three.js makes of a material: its uniforms after onBeforeCompile (WebGLRenderer.js getProgram). */
const compiled = (material) => {
  const shader = { uniforms: {}, fragmentShader: Three.ShaderChunk.meshphysical_frag, vertexShader: Three.ShaderChunk.meshphysical_vert };
  material.onBeforeCompile(shader, null);
  return shader.uniforms;
};

/**
 * A home of rooms A (0..400 × 0..400) and B (400..800 × 0..400), a wall between them, lamp a in A at (200, 200) and lamp b in B at (600, 200); the scene: A's floor, the
 * lamp a's bulb (at its source, 80 cm up) and its foot (on the floor), the lamp b's bulb, a piece of a group moved by a transform; a camera at (200, 150, 300) looking toward -z.
 */
function lampKit(settings = MEDIUM) {
  const kit = setup({ settings, time: wall(2026, 12, 21, 1) });
  const { home, threeScene } = kit;
  const roomA = new Room(pageArray(page, [[0, 0], [400, 0], [400, 400], [0, 400]].map((p) => pageArray(page, p))));
  const roomB = new Room(pageArray(page, [[400, 0], [800, 0], [800, 400], [400, 400]].map((p) => pageArray(page, p))));
  home.addRoom(roomA);
  home.addRoom(roomB);
  const between = new Wall(400, 0, 400, 400, 10, 250);
  home.addWall(between);
  const a = lampAt(200, 200);
  const b = lampAt(600, 200);
  home.addPieceOfFurniture(a);
  home.addPieceOfFurniture(b);
  const floor = new Object3DBranch(roomA);
  floor.addChild(shapeAround([200, 0, 200], 50));
  const lampA = new Object3DBranch(a);
  const bulbA = shapeAround([200, 78, 200]);
  const footA = shapeAround([200, 2, 200]);
  lampA.addChild(bulbA);
  lampA.addChild(footA);
  const lampB = new Object3DBranch(b);
  const bulbB = shapeAround([600, 78, 200]);
  lampB.addChild(bulbB);
  const moving = new TransformGroup3D();
  moving.setCapability(TransformGroup3D.ALLOW_TRANSFORM_WRITE);
  const movingBranch = new Object3DBranch(roomB);
  movingBranch.addChild(moving);
  moving.addChild(shapeAround([500, 0, 100]));
  kit.lighting.configure(kit.renderer, threeScene, kit.materials);
  threeScene.setRoot(branch(floor, lampA, lampB, movingBranch));
  const camera = kit.camera;
  camera.position.set(200, 150, 300);
  camera.updateMatrixWorld(true);
  const meshOf = (shape) => objects(threeScene.scene, (o) => o.isMesh && threeScene.getNode(o) === shape)[0];
  const slots = () => objects(threeScene.scene, (o) => o.isPointLight);
  const render = () => kit.lighting.beforeRender(kit.renderer, camera);
  return Object.assign(kit, { roomA, roomB, between, a, b, floor, bulbA, footA, bulbB, moving, camera, meshOf, slots, render });
}

test('no shade (2026-12-28): even white light at every quality, hour and tone mapping: no lamp, no shadow map, a white fill and a white light from the viewer that show a white surface as white; off again, the light of the hour is back', () => {
  for (const settings of [LOW, MEDIUM, { quality: 'high', toneMapping: 'aces', sky: 'realistic' }]) {
    const kit = lampKit(settings);
    try {
      const { lighting, told, renderer, camera } = kit;
      const read = () => {
        const [sun] = objects(kit.threeScene.scene, (o) => o.isDirectionalLight);
        const [fill] = objects(kit.threeScene.scene, (o) => o.isAmbientLight);
        return { slots: kit.slots().length, casts: sun.castShadow, sun: rgb(sun.color).concat(sun.intensity), fill: rgb(fill.color).concat(fill.intensity), toward: toward(sun),
          environment: kit.threeScene.scene.environmentIntensity, maps: renderer.shadowMap.enabled, tones: renderer.toneMapping, exposure: renderer.toneMappingExposure };
      };
      kit.home.getEnvironment().setLightColor(0x806040);
      kit.render();
      const before = read();
      assert.equal(lighting.isEvenLight(), false, 'the light of the hour until it is asked');
      told.count = 0;
      lighting.setEvenLight(true);
      lighting.setEvenLight(true);
      assert.equal(told.count, 1, 'one frame asked');
      assert.equal(lighting.isEvenLight(), true);
      kit.render();
      const even = read();
      assert.deepEqual([even.slots, even.casts, even.maps, even.environment, even.tones], [0, false, false, 0, Three.NeutralToneMapping]);
      assert.deepEqual([...even.sun.slice(0, 3), ...even.fill.slice(0, 3)], [1, 1, 1, 1, 1, 1], 'white, whatever the hour and the home\'s light colour');
      closeAll(even.toward, camera.getWorldDirection(new Three.Vector3()).negate().toArray(), 'from the viewer');
      // a surface facing the viewer: its own colour, once exposed
      close((even.sun[3] + even.fill[3]) * even.exposure / Math.PI, 1, 'the light on a surface that faces the viewer');
      assert.ok(even.fill[3] > even.sun[3], 'the most of it is the same on every side');
      const [ground] = objects(kit.threeScene.background, (o) => o.isAmbientLight);
      assert.deepEqual([...rgb(ground.color), ground.intensity], even.fill, 'the ground beyond the scene\'s is lit alike');
      lighting.setEvenLight(false);
      kit.render();
      assert.deepEqual(read(), before);
    } finally {
      kit.lighting.dispose();
      kit.restore();
    }
  }
});

test('no shade, at Low in a covered room: the viewer\'s light reaches the surfaces the sun is kept off', () => {
  const kit = lampKit(LOW);
  try {
    kit.home.setCamera(kit.home.getObserverCamera());
    kit.render();
    const sunOf = () => compiled(kit.meshOf(kit.footA).material).interiorSun.value;
    assert.equal(sunOf(), 0);
    kit.lighting.setEvenLight(true);
    kit.render();
    assert.equal(sunOf(), 1);
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

test('S8: Low has no light slot and no shadow map; Medium 4 slots (decay 2, no cut-off distance, no shadow) and the sun\'s 2048 map, PCF radius 1, bias -0.0005, normal bias half a texel of the map (sun accuracy, defect D4: it was 1.5 cm); High 8 slots, the 2 first casting 512 cube maps (S6, ruling P-F23: near 5, far 3000, bias -0.0007, normal bias 2, radius 2), and the sun\'s 4096 map, radius 3', () => {
  for (const [settings, count] of [[LOW, 0], [MEDIUM, 4], [HIGH, 8]]) {
    const kit = lampKit(settings);
    try {
      kit.render();
      const slots = kit.slots();
      assert.equal(slots.length, count, settings.quality);
      assert.equal(LampBudget.SLOTS[settings.quality], count);
      for (const light of slots) {
        assert.equal(light.decay, 2);
        assert.equal(light.distance, 0);
      }
      const sun = objects(kit.threeScene.scene, (o) => o.isDirectionalLight)[0];
      assert.equal(kit.renderer.shadowMap.enabled, settings !== LOW);
      assert.equal(kit.renderer.shadowMap.autoUpdate, false);
      assert.equal(sun.castShadow, settings !== LOW);
      assert.equal(objects(kit.threeScene.background, (o) => o.isDirectionalLight)[0].castShadow, false, 'the background\'s light casts nothing');
      if (settings === MEDIUM) {
        assert.ok(slots.every((light) => !light.castShadow));
        assert.deepEqual([sun.shadow.mapSize.x, sun.shadow.mapSize.y, sun.shadow.radius], [2048, 2048, 1]);
        // sun accuracy (the audit's defect D4): half a texel of the map, the map's width over its size, not a constant 1.5 cm
        close(sun.shadow.normalBias, HomeLighting.SUN_SHADOW_NORMAL_BIAS_TEXELS * 2 * sun.shadow.camera.right / 2048, 'the normal bias, in texels', 1e-9);
        assert.equal(HomeLighting.SUN_SHADOW_NORMAL_BIAS_TEXELS, 0.5);
        assert.ok(sun.shadow.normalBias < 1, `${sun.shadow.normalBias} cm`);
        // the bias -0.0005 of the unstretched depth 2r + 200 - near, the same length over the stretched one (ruling FW-1)
        const shadowCamera = sun.shadow.camera;
        close(sun.shadow.bias * (shadowCamera.far - 1), -0.0005 * (2 * shadowCamera.right + 200 - 1), 'the bias\'s length in the scene', 1e-9);
      }
      if (settings === HIGH) {
        assert.deepEqual(slots.map((light) => light.castShadow), [true, true, false, false, false, false, false, false]);
        for (const light of slots.slice(0, 2)) {
          const shadow = light.shadow;
          assert.deepEqual([shadow.mapSize.x, shadow.mapSize.y, shadow.camera.near, shadow.camera.far, shadow.bias, shadow.normalBias, shadow.radius], [512, 512, 5, 3000, -0.0007, 2, 2]);
        }
        assert.deepEqual([sun.shadow.mapSize.x, sun.shadow.radius], [4096, 3]);
        close(sun.shadow.normalBias, 0.5 * 2 * sun.shadow.camera.right / 4096, 'the normal bias at High: half a texel of the 4096 map', 1e-9);
      }
    } finally {
      kit.lighting.dispose();
      kit.restore();
    }
  }
});

test('S8: the sun\'s shadow camera is fitted to the home: the sphere around the walls, the rooms and the furniture of the shown levels, its radius plus 100; the light at the centre plus the direction toward the sun times (r + 100); -r..r, near 1, far stretched (ruling FW-1) to the ground the shadows reach past the footprint\'s corners, plus 100, at least 2r + 200', () => {
  const kit = setup({ settings: MEDIUM });
  try {
    const { home, lighting, renderer, threeScene } = kit;
    home.addWall(new Wall(0, 0, 400, 0, 10, 250));
    lighting.configure(renderer, threeScene, kit.materials);
    threeScene.setRoot(branch(shapeOf()));
    lighting.beforeRender(renderer, kit.camera);
    const sun = objects(threeScene.scene, (o) => o.isDirectionalLight)[0];
    // the wall: x 0..400, y 0..250, z -5..5
    const r = Math.sqrt(400 * 400 + 250 * 250 + 10 * 10) / 2 + 100;
    const camera = sun.shadow.camera;
    const sunDirection = lookOf(home).sun;
    // Madrid at noon in June: the sun about 73 degrees high, south; the wall's top 250 cm up casts 250 / tan(e) past its foot, the corners of its footprint
    // (0..400 by -5..5) at y 0, the depth of the farthest such ground point past the centre (200, 125, 0)
    const horizontal = Math.hypot(sunDirection[0], sunDirection[2]);
    const reach = 250 * horizontal / sunDirection[1];
    const depths = [[0, -5], [0, 5], [400, -5], [400, 5]].map(([x, z]) => (200 - x) * sunDirection[0] + 125 * sunDirection[1] + (0 - z) * sunDirection[2] + reach * horizontal);
    const stretched = r + 100 + Math.max(r, ...depths) + 100;
    closeAll([camera.left, camera.right, camera.top, camera.bottom, camera.near, camera.far], [-r, r, r, -r, 1, stretched], 'the shadow camera', 1e-3);
    assert.ok(camera.far >= 2 * r + 200);
    closeAll(sun.target.position.toArray(), [200, 125, 0], 'the target, the centre', 1e-3);
    const expected = [0, 1, 2].map((i) => [200, 125, 0][i] + sunDirection[i] * (r + 100));
    closeAll(sun.position.toArray(), expected, 'the light out of the home toward the sun', 1e-2);
    closeAll(toward(sun), sunDirection, 'its direction is the sun\'s', 1e-5);
    // a wall with no height of its own (the home's, 250 by default) and a higher end, on a level 300 cm up; a room and a piece on a hidden level count for nothing
    const { Level } = page;
    const upper = new Level('2', 300, 12, 250);
    const hidden = new Level('3', 600, 12, 250);
    const levelled = setup({ settings: MEDIUM });
    levelled.home.addLevel(upper);
    levelled.home.addLevel(hidden);
    const sloped = new Wall(0, 0, 400, 0, 10, null);
    levelled.home.addWall(sloped);
    sloped.setLevel(upper);
    sloped.setHeightAtEnd(Math.fround(400));
    const flat = new Wall(0, 0, 400, 0, 10, 250);
    levelled.home.addWall(flat);
    flat.setLevel(upper);
    flat.setHeight(null);
    sloped.setHeight(null);
    assert.equal(flat.getHeight(), null);
    const far = new Room(pageArray(page, [[5000, 5000], [5100, 5000], [5100, 5100]].map((p) => pageArray(page, p))));
    levelled.home.addRoom(far);
    far.setLevel(hidden);
    const farLamp = lampAt(-5000, -5000);
    levelled.home.addPieceOfFurniture(farLamp);
    farLamp.setLevel(hidden);
    hidden.setViewable(false);
    levelled.lighting.configure(levelled.renderer, levelled.threeScene, levelled.materials);
    levelled.lighting.beforeRender(levelled.renderer, levelled.camera);
    const levelledSun = objects(levelled.threeScene.scene, (o) => o.isDirectionalLight)[0];
    // x 0..400, y 300..700 (the higher end), z -5..5
    closeAll(levelledSun.target.position.toArray(), [200, 500, 0], 'the hidden level left out, the upper one\'s elevation and the walls\' heights in', 1e-3);
    levelled.lighting.dispose();
    levelled.restore();
    // an empty home: the sphere of radius 100 around the origin
    const empty = setup({ settings: MEDIUM });
    empty.lighting.configure(empty.renderer, empty.threeScene, empty.materials);
    empty.lighting.beforeRender(empty.renderer, empty.camera);
    const emptySun = objects(empty.threeScene.scene, (o) => o.isDirectionalLight)[0];
    assert.equal(emptySun.shadow.camera.right, 100);
    empty.lighting.dispose();
    empty.restore();
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

test('ruling FW-1 (final review A, I1): the sun\'s shadow reaches the ground as far as the sun\'s height gives, up to 100 m: A\'s 600 x 400 room of 250 cm walls in Luxembourg on 21 December at 12:35 shades the ground 8.2 m north of its north wall; a sun under 1.43 degrees or under the horizon is capped; the map\'s width and its bias\'s length are kept, and a moved sun stretches the camera again', () => {
  const LUXEMBOURG = { latitude: 49.61, longitude: 6.13, zone: 'Europe/Luxembourg' };
  const kit = setup({ settings: MEDIUM, place: LUXEMBOURG, time: wall(2026, 12, 21, 12, 35) });
  try {
    const { home, lighting, renderer, threeScene } = kit;
    const corners = [[0, 0], [600, 0], [600, 400], [0, 400]];
    corners.forEach((p, i) => home.addWall(new Wall(p[0], p[1], corners[(i + 1) % 4][0], corners[(i + 1) % 4][1], 10, 250)));
    lighting.configure(renderer, threeScene, kit.materials);
    threeScene.setRoot(branch(shapeOf()));
    lighting.beforeRender(renderer, kit.camera);
    const sun = objects(threeScene.scene, (o) => o.isDirectionalLight)[0];
    const camera = sun.shadow.camera;
    const look = lookOf(home);
    close(look.elevation, 16.95, 'the sun\'s elevation', 0.05);
    // the shadow's end: 250 / tan(16.95 degrees) = 820 cm past the north wall's outer face (y -5), along the sun's horizontal direction away from it
    const horizontal = Math.hypot(look.sun[0], look.sun[2]);
    const length = 250 / Math.tan(look.elevation * RADIANS);
    close(length, 820, 'the shadow\'s length', 1);
    const end = new Three.Vector3(300 - look.sun[0] / horizontal * length, 0, -5 - look.sun[2] / horizontal * length);
    sun.updateMatrixWorld(true);
    sun.target.updateMatrixWorld(true);
    sun.shadow.updateMatrices(sun);
    const inMap = end.clone().applyMatrix4(sun.shadow.matrix);
    for (const value of [inMap.x, inMap.y, inMap.z]) {
      assert.ok(value > 0 && value < 1, `the shadow's end is in the map: ${inMap.toArray()}`);
    }
    // the base's far plane, 2r + 200, cut it at 3.7 m
    const r = Math.sqrt(610 * 610 + 410 * 410 + 250 * 250) / 2 + 100;
    close(camera.right, r, 'the map\'s width is the sphere\'s', 1e-3);
    const depthOf = (point) => new Three.Vector3().setFromMatrixPosition(sun.matrixWorld).sub(point).dot(new Three.Vector3(...look.sun));
    assert.ok(depthOf(end) > 2 * r + 200 && depthOf(end) < camera.far, `${depthOf(end)} past the base's ${2 * r + 200}, within ${camera.far}`);
    close(sun.shadow.bias * (camera.far - 1), -0.0005 * (2 * r + 200 - 1), 'the bias\'s length', 1e-9);
    // the sun moves: the camera is stretched again (its projection with it), and a sun below the horizon reaches the cap
    const before = camera.far;
    const projection = camera.projectionMatrix.elements.slice();
    const cappedFar = (sunNow) => {
      const flat = Math.hypot(sunNow[0], sunNow[2]);
      const reach = sunNow[1] * HomeLighting.SHADOW_REACH > 250 * flat ? 250 * flat / sunNow[1] : HomeLighting.SHADOW_REACH;
      const depths = [[-5, -5], [-5, 405], [605, -5], [605, 405]].map(([x, z]) => (300 - x) * sunNow[0] + 125 * sunNow[1] + (200 - z) * sunNow[2]
        + reach * flat);
      return r + 100 + Math.max(r, ...depths) + 100;
    };
    assert.equal(HomeLighting.SHADOW_REACH, 10000);
    // 16:25, the sun under 1.43 degrees: a 250 cm wall's shadow is longer than 100 m, capped; 16:45, the sun under the horizon (the light is the moon's from the horizon, sun accuracy 2026-12-24; it was the sun's to -4 degrees): the far plane is the light's: the moon's here, which is high, so its shadow is not capped
    for (const [minutes, low, high] of [[25, 0, 1.43], [45, -4, 0]]) {
      home.getTopCamera().setTime(wall(2026, 12, 21, 16, minutes));
      home.getObserverCamera().setTime(wall(2026, 12, 21, 16, minutes));
      lighting.beforeRender(renderer, kit.camera);
      const now = lookOf(home);
      assert.ok(now.elevation > low && now.elevation < high, `16:${minutes}: ${now.elevation}`);
      close(camera.far, cappedFar(SkyModel.apparentElevation(now.elevation) < 0 ? now.moon.direction : now.sun), `16:${minutes}: the far plane`, 1e-3);
      assert.notDeepEqual(camera.projectionMatrix.elements.slice(), projection);
      if (minutes === 25) assert.ok(camera.far > before, 'the capped shadow reaches farther than the noon\'s');
    }
    // the same frame again changes nothing
    const projected = camera.projectionMatrix.elements.slice();
    const bias = sun.shadow.bias;
    lighting.beforeRender(renderer, kit.camera);
    assert.deepEqual(camera.projectionMatrix.elements.slice(), projected);
    assert.equal(sun.shadow.bias, bias);
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

test('S6, S7, ruling P-F6: each frame the slots take the lamps LampBudget.choose picks (all of them when they fit, wherever the camera is), their places, colours, intensities and rooms; the rooms are the lampRooms uniform of the physical materials, a mesh\'s tags the roomTags uniform after a frame; an unused slot is dark', () => {
  const kit = lampKit();
  try {
    kit.render();
    const slots = kit.slots();
    closeAll(slots[0].position.toArray(), [200, 80, 200], 'a', 1e-3);
    closeAll(slots[1].position.toArray(), [600, 80, 200], 'b', 1e-3);
    close(slots[0].intensity, LampBudget.LAMP_INTENSITY * 0.25 * LampBudget.POWER_SCALE, 'the intensity', 1e-3);
    closeAll(rgb(slots[0].color), [1, 1, 1], 'white at the light colour 0xD0D0D0', 1e-6);
    assert.equal(slots[2].intensity, 0);
    assert.equal(slots[3].intensity, 0);
    // the rooms: a mesh of the floor of A and the lamp a share a tag, b has B's
    const floorUniforms = compiled(kit.meshOf(kit.floor.getChild(0)).material);
    const rooms = floorUniforms.lampRooms.value;
    assert.equal(rooms.length, 4);
    assert.equal(rooms[0], floorUniforms.roomTags.value[0], 'the lamp a lights A\'s floor');
    assert.notEqual(rooms[1], rooms[0]);
    assert.ok(rooms[0] >= 0 && rooms[1] >= 0);
    assert.deepEqual([rooms[2], rooms[3]], [RoomTags.OUTDOORS, RoomTags.OUTDOORS]);
    // the camera moves near b: nothing changes
    kit.camera.position.set(600, 150, 300);
    kit.camera.updateMatrixWorld(true);
    kit.render();
    closeAll(slots[0].position.toArray(), [200, 80, 200], 'a still', 1e-3);
    closeAll(slots[1].position.toArray(), [600, 80, 200], 'b still', 1e-3);
    // more lamps than slots: the nearest ones, the rooms with them
    const others = [0, 1, 2].map((i) => lampAt(600, 260 + 20 * i));
    others.forEach((lamp) => kit.home.addPieceOfFurniture(lamp));
    kit.render();
    assert.ok(slots.every((slot) => slot.position.x === 600), 'b and the others, a too far');
    assert.notEqual(floorUniforms.lampRooms.value[0], floorUniforms.roomTags.value[0], 'the rooms follow the slots');
    others.forEach((lamp) => kit.home.deletePieceOfFurniture(lamp));
    // a lamp switched off leaves its slot dark; the light colour tints the lamps
    kit.b.setPower(0);
    kit.home.getEnvironment().setLightColor(0x6868D0);
    kit.render();
    closeAll(slots[0].position.toArray(), [200, 80, 200], 'a alone', 1e-3);
    closeAll(rgb(slots[0].color), [0.5, 0.5, 1], 'tinted', 1e-6);
    assert.equal(slots[1].intensity, 0);
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

test('at High every lamp casts, 2, 4 or 8 slots as the home has lamps: they light together, and the slots never go down again', () => {
  const kit = lampKit(HIGH);
  try {
    const casting = () => kit.slots().filter((light) => light.castShadow).length;
    kit.render();
    assert.equal(casting(), 2);
    const third = lampAt(100, 100);
    kit.home.addPieceOfFurniture(third);
    kit.render();
    assert.equal(casting(), 4);
    assert.equal(kit.slots().length, 8);
    const rooms = compiled(kit.meshOf(kit.floor.getChild(0)).material).lampRooms.value;
    assert.deepEqual(Array.from(rooms).slice(0, 4), [RoomTags.EVERYWHERE, RoomTags.EVERYWHERE, RoomTags.EVERYWHERE, RoomTags.OUTDOORS]);
    assert.deepEqual(kit.slots().slice(0, 4).map((light) => light.intensity > 0), [true, true, true, false]);
    kit.home.deletePieceOfFurniture(third);
    kit.render();
    assert.equal(casting(), 4);
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

test('at High the cube map of a slot without a lamp is drawn once, to be there, and not again; those of the lamps with each change of the scene', () => {
  const kit = lampKit(HIGH);
  try {
    kit.b.setPower(0);
    kit.render();
    const [lit, dark] = kit.slots();
    assert.deepEqual([lit.shadow.autoUpdate, dark.shadow.autoUpdate], [false, false]);
    assert.deepEqual([lit.shadow.needsUpdate, dark.shadow.needsUpdate], [true, true], 'the first frame');
    const drawn = () => [lit, dark].forEach((light) => { light.shadow.map = light.shadow.map ?? { dispose() {} }; light.shadow.needsUpdate = false; });
    drawn();
    kit.moving.setTransform([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 10, 0, 0, 1]);
    kit.render();
    assert.deepEqual([lit.shadow.needsUpdate, dark.shadow.needsUpdate], [true, false], 'a shape moved');
    drawn();
    kit.lighting.contextRestored();
    kit.render();
    assert.deepEqual([lit.shadow.needsUpdate, dark.shadow.needsUpdate], [true, true], 'the context lost took both');
    lit.shadow.map = null;
    dark.shadow.map = null;
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

test('at High the two lamps that cast shadows light whatever they reach, through the windows too: the walls stop their light, not their room', () => {
  const kit = lampKit(HIGH);
  try {
    kit.render();
    const rooms = compiled(kit.meshOf(kit.floor.getChild(0)).material).lampRooms.value;
    assert.deepEqual(Array.from(rooms).slice(0, 3), [RoomTags.EVERYWHERE, RoomTags.EVERYWHERE, RoomTags.OUTDOORS]);
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

test('S6: a mesh of a lit lamp within 15 cm of its source glows (the source\'s colour, 2 × the power) and casts no shadow; its other meshes do not; a mesh of a named light-source material glows the same; a lamp switched off does not glow', () => {
  const kit = lampKit();
  try {
    kit.render();
    const bulb = kit.meshOf(kit.bulbA);
    const foot = kit.meshOf(kit.footA);
    closeAll(rgb(bulb.material.emissive), [1, 1, 1], 'the bulb', 1e-6);
    assert.equal(bulb.material.emissiveIntensity, 2 * 0.5);
    assert.equal(bulb.castShadow, false);
    assert.equal(foot.material.emissiveIntensity, 1, 'the foot: no glow (Three.js\'s default intensity)');
    closeAll(rgb(foot.material.emissive), [0, 0, 0], 'the foot', 1e-6);
    assert.equal(foot.castShadow, true);
    // the lamp b switched off: its bulb goes dark at the next frame
    assert.equal(kit.meshOf(kit.bulbB).material.emissiveIntensity, 1);
    kit.b.setPower(0);
    kit.render();
    closeAll(rgb(kit.meshOf(kit.bulbB).material.emissive), [0, 0, 0], 'b off', 1e-6);
    // a named light-source material, far from the source
    kit.a.setLightSourceMaterialNames(pageArray(page, ['glass']));
    const named = new Appearance3D();
    named.setName('glass');
    const shade = shapeAround([200, 20, 200], 4, named);
    const extra = new Object3DBranch(kit.a);
    extra.addChild(shade);
    kit.threeScene.setRoot(branch(kit.floor, extra));
    kit.render();
    closeAll(rgb(kit.meshOf(shade).material.emissive), [1, 1, 1], 'the named material', 1e-6);
    // a shape with no appearance far from the source does not glow
    const bare = new Shape3D(null, null);
    bare.addGeometry(new IndexedTriangleArray3D([[150, 0, 150], [154, 0, 150], [150, 4, 150]], [0, 1, 2], undefined, undefined, [[0, 0, 1]], [0, 0, 0]));
    const bareBranch = new Object3DBranch(kit.a);
    bareBranch.addChild(bare);
    kit.threeScene.setRoot(branch(kit.floor, extra, bareBranch));
    kit.render();
    closeAll(rgb(kit.meshOf(bare).material.emissive), [0, 0, 0], 'no appearance, no glow', 1e-6);
    closeAll(rgb(kit.meshOf(shade).material.emissive), [1, 1, 1], 'the named material still', 1e-6);
    // a source-less light of named materials glows white
    kit.a.setLightSources(pageArray(page, []));
    kit.a.setPower(0.4);
    kit.render();
    closeAll(rgb(kit.meshOf(shade).material.emissive), [1, 1, 1], 'white', 1e-6);
    assert.equal(kit.meshOf(shade).material.emissiveIntensity, 2 * Math.fround(0.4));
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

test('S8, ruling P-F9: the shadow maps are drawn again after a change of the scene, a moved shape, a material change or a casting lamp that moves, never after a camera move; after a lost context the slots and the shadows are there again', () => {
  const kit = lampKit(HIGH);
  try {
    const { renderer, lighting } = kit;
    kit.render();
    assert.equal(renderer.shadowMap.needsUpdate, true, 'the first frame');
    const count = lighting.getShadowUpdates();
    renderer.shadowMap.needsUpdate = false;
    kit.render();
    assert.equal(renderer.shadowMap.needsUpdate, false, 'nothing changed');
    // a camera move
    kit.camera.position.set(210, 150, 310);
    kit.camera.updateMatrixWorld(true);
    kit.render();
    assert.equal(renderer.shadowMap.needsUpdate, false, 'a camera move');
    assert.equal(lighting.getShadowUpdates(), count);
    // to the other lamp: the slots stay
    kit.camera.position.set(600, 150, 300);
    kit.camera.updateMatrixWorld(true);
    kit.render();
    assert.equal(renderer.shadowMap.needsUpdate, false, 'nearer the other lamp');
    // a lamp moved
    kit.a.setX(210);
    kit.render();
    assert.equal(renderer.shadowMap.needsUpdate, true, 'a casting lamp changed place');
    renderer.shadowMap.needsUpdate = false;
    // a moved shape
    kit.moving.setTransform([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 10, 0, 0, 1]);
    kit.render();
    assert.equal(renderer.shadowMap.needsUpdate, true, 'a shape moved');
    renderer.shadowMap.needsUpdate = false;
    // a material change (a mesh hidden)
    const appearance = kit.floor.getChild(0).getAppearance();
    appearance.setVisible(false);
    kit.render();
    assert.equal(renderer.shadowMap.needsUpdate, true, 'a mesh hidden');
    renderer.shadowMap.needsUpdate = false;
    // the context lost and given back: the slots, their shadows and the sun's are there, drawn again
    lighting.contextRestored();
    kit.render();
    assert.equal(renderer.shadowMap.needsUpdate, true);
    assert.equal(kit.slots().length, 8);
    assert.equal(kit.slots()[0].castShadow, true);
    closeAll(kit.slots()[0].position.toArray(), [210, 80, 200], 'the lamps lit again', 1e-3);
    assert.ok(kit.slots()[0].intensity > 0);
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

test('Task 6 fix round 1 (the speed bench, an edit at Medium): a moved shape asks the part of the sun\'s map it covered and covers, the same pixels as all of it (ShadowRegion); a lost context asks all of it', () => {
  const kit = lampKit(MEDIUM);
  try {
    const { renderer, lighting } = kit;
    kit.render();
    const sun = objects(kit.threeScene.scene, (o) => o.isDirectionalLight)[0];
    // what Three.js's shadow pass does when it draws the map
    const drawn = () => { if (sun.shadow.map === null) sun.shadow.map = new Three.WebGLRenderTarget(2048, 2048); sun.shadow.needsUpdate = false; renderer.shadowMap.needsUpdate = false; };
    assert.equal(sun.shadow.needsUpdate, true, 'the first frame: all of it');
    drawn();
    kit.moving.setTransform([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 10, 0, 0, 1]);
    kit.render();
    assert.equal(renderer.shadowMap.needsUpdate, true);
    assert.equal(lighting.getShadowParts(), 1, 'a part of the map');
    assert.equal(sun.shadow.map.scissorTest, true);
    const moved = kit.meshOf(kit.moving.getChild(0));
    assert.ok(moved.layers.isEnabled(ShadowRegion.LAYER), 'the moved shape is drawn');
    drawn();
    lighting.contextRestored();
    kit.render();
    assert.equal(lighting.getShadowParts(), 1, 'all of it');
    assert.equal(sun.shadow.map.scissorTest, false);
    assert.ok(!moved.layers.isEnabled(ShadowRegion.LAYER));
    drawn();
    kit.moving.setTransform([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 20, 0, 0, 1]);
    kit.render();
    assert.ok(moved.layers.isEnabled(ShadowRegion.LAYER));
    lighting.release();
    assert.ok(!moved.layers.isEnabled(ShadowRegion.LAYER), 'released: the region lets go of the scene\'s meshes, as the lighting does (a closed home kept them)');
    assert.equal(lighting.shadowRegion.casters, null);
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

test('S7: a moved piece takes the room it is moved into at the next frame (the tags computed again after a change of the scene)', () => {
  const kit = lampKit();
  try {
    kit.render();
    const moved = kit.meshOf(kit.moving.getChild(0));
    // the moving shape's item is the room B
    const before = compiled(moved.material).roomTags.value[0];
    assert.equal(before, compiled(kit.meshOf(kit.bulbB).material).lampRooms.value[1], 'B, b\'s room');
    // the lamp a moved into B: its slot's room is B's after the scene's next change
    kit.a.setX(700);
    kit.moving.setTransform([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 1]);
    kit.render();
    const rooms = compiled(moved.material).lampRooms.value;
    assert.equal(rooms[0], rooms[1], 'both lamps in B');
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

test('S5.1, Task 2\'s minor (b): the background has its own haze, of the horizon\'s colour, its density the scene\'s times the camera\'s height over the 0.01 its ground plane lies under its camera', () => {
  const kit = setup({ settings: MEDIUM });
  try {
    const { lighting, renderer, threeScene, home } = kit;
    lighting.configure(renderer, threeScene, kit.materials);
    home.getCamera().setZ(170);
    lighting.beforeRender(renderer, kit.camera);
    const fog = threeScene.background.fog;
    close(fog.density, threeScene.scene.fog.density * 170 / 0.01, 'the density');
    closeAll(rgb(fog.color), rgb(threeScene.scene.fog.color), 'the colour');
    home.getCamera().setZ(-5);
    lighting.beforeRender(renderer, kit.camera);
    assert.equal(fog.density, 0, 'a camera under the ground: none');
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

test('S8: a quality changed at run time sets the slots again (the old ones disposed) and the shadows; dispose takes the slots and the background\'s haze out', () => {
  const kit = lampKit(MEDIUM);
  try {
    kit.render();
    const medium = kit.slots();
    let disposed = 0;
    medium.forEach((light) => light.addEventListener('dispose', () => { disposed++; }));
    // a sun's map drawn at Medium's size is let go when High asks another size (Three.js makes it again)
    const sun = objects(kit.threeScene.scene, (o) => o.isDirectionalLight)[0];
    let mapDisposed = 0;
    sun.shadow.map = { dispose() { mapDisposed++; } };
    kit.lighting.applySettings(HIGH);
    kit.render();
    assert.equal(disposed, 4);
    assert.equal(mapDisposed, 1);
    assert.equal(sun.shadow.map, null);
    const kept = { dispose() { mapDisposed++; } };
    sun.shadow.map = kept;
    kit.lighting.applySettings({ ...HIGH, toneMapping: 'aces' });
    kit.lighting.applySettings(HIGH);
    kit.render();
    assert.equal(sun.shadow.map, kept, 'the same size keeps it');
    assert.equal(kit.slots().length, 8);
    kit.lighting.applySettings(LOW);
    kit.render();
    assert.equal(kit.slots().length, 0);
    assert.equal(kit.renderer.shadowMap.enabled, false);
    kit.lighting.applySettings(MEDIUM);
    kit.render();
    assert.equal(kit.slots().length, 4);
    kit.lighting.dispose();
    assert.equal(kit.slots().length, 0);
    assert.equal(kit.threeScene.background.fog, null);
  } finally {
    kit.restore();
  }
});

test('S8: the level Auto measured is kept per renderer name under sweethome3d.lighting.auto.<name>; nothing kept reads null; a storage that throws keeps nothing and reads null', () => {
  const kit = setup();
  try {
    assert.equal(kit.lighting.readAutoLevel('GPU X'), null);
    kit.lighting.writeAutoLevel('GPU X', 'low');
    assert.equal(kit.storage.map.get('sweethome3d.lighting.auto.GPU X'), 'low');
    assert.equal(kit.lighting.readAutoLevel('GPU X'), 'medium', 'a kept Low reads as Medium: Auto never goes below it');
    assert.equal(kit.lighting.readAutoLevel('GPU Y'), null);
    kit.storage.map.set('sweethome3d.lighting.auto.GPU Y', 'ultra');
    assert.equal(kit.lighting.readAutoLevel('GPU Y'), null, 'not a level');
    assert.equal(LightingSettings.AUTO_KEY, 'sweethome3d.lighting.auto.');
    const throwing = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('full'); } };
    assert.equal(LightingSettings.readAuto(throwing, 'GPU X'), null);
    LightingSettings.writeAuto(throwing, 'GPU X', 'high');
    assert.equal(LightingSettings.readAuto(null, 'GPU X'), null);
    LightingSettings.writeAuto(null, 'GPU X', 'high');
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

test('ruling T4-A (lighting plan, Task 4): Auto chosen after a manual quality asks the view once to measure Auto again; the level kept for a renderer can be cleared', () => {
  const kit = setup();
  try {
    const { lighting, storage } = kit;
    assert.equal(lighting.takeMeasureRequest(), false, 'Auto from the start: the view measures it by itself');
    lighting.applySettings({ quality: 'auto', toneMapping: 'aces', sky: 'realistic' });
    assert.equal(lighting.takeMeasureRequest(), false, 'Auto kept: nothing to measure again');
    lighting.applySettings({ quality: 'low', toneMapping: 'aces', sky: 'realistic' });
    assert.equal(lighting.takeMeasureRequest(), false);
    lighting.applySettings({ quality: 'auto', toneMapping: 'aces', sky: 'realistic' });
    assert.equal(lighting.takeMeasureRequest(), true, 'Auto chosen again');
    assert.equal(lighting.takeMeasureRequest(), false, 'asked once');
    lighting.writeAutoLevel('GPU X', 'low');
    lighting.writeAutoLevel('GPU Y', 'medium');
    lighting.clearAutoLevel('GPU X');
    assert.equal(storage.map.has('sweethome3d.lighting.auto.GPU X'), false);
    assert.equal(lighting.readAutoLevel('GPU X'), null);
    assert.equal(lighting.readAutoLevel('GPU Y'), 'medium', 'another renderer\'s kept');
    LightingSettings.clearAuto(null, 'GPU Y');
    LightingSettings.clearAuto({ removeItem() { throw new Error('denied'); } }, 'GPU Y');
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

// The pre-review fix of Task 3 (the controller's rulings on the dark noon interiors): (a) in the aerial view the ceilings cast no shadow; (b) while the sun casts shadows,
// the virtual visitor's eye in a room whose ceiling shows takes SkyModel.indoorExposure (the neutral fill, (c), is the shader's: ThreeMaterials.test.mjs).
const { Room3D } = page;

/** The lamp kit with A's Room3D (its floor and ceiling) in the scene, at noon on 21 December in Madrid, the visitor in A at (200, 200), 170 cm. */
function roomKit(settings = MEDIUM) {
  const kit = lampKit(settings);
  const noon = wall(2026, 12, 21, 11);
  kit.home.getTopCamera().setTime(noon);
  kit.home.getObserverCamera().setTime(noon);
  const room3D = new Room3D(kit.roomA, kit.home, null, false, false);
  kit.threeScene.setRoot(branch(kit.floor, room3D));
  const observer = kit.home.getObserverCamera();
  observer.setX(200);
  observer.setY(200);
  observer.setZ(170);
  const meshesOf = (part) => objects(kit.threeScene.scene, (o) => o.isMesh && kit.threeScene.getNode(o) === room3D.getChild(part));
  return Object.assign(kit, { room3D, observer, meshesOf });
}

test('floor-shadow fix (supersedes the pre-review fix (a) of Task 3): a room\'s ceiling casts its shadow in the aerial view too, as its floor does, so a closed room is dark inside from above; the virtual visitor\'s view as well', () => {
  const kit = roomKit();
  try {
    assert.equal(kit.home.getCamera(), kit.home.getTopCamera(), 'the aerial view first');
    kit.render();
    const ceilings = kit.meshesOf(Room3D.CEILING_PART);
    const floors = kit.meshesOf(Room3D.FLOOR_PART);
    assert.ok(ceilings.length > 0 && floors.length > 0);
    assert.ok(ceilings.every((m) => m.castShadow && m.receiveShadow), 'the aerial view\'s ceilings cast and receive');
    assert.ok(floors.every((m) => m.castShadow));
    kit.home.setCamera(kit.home.getObserverCamera());
    kit.render();
    assert.ok(ceilings.every((m) => m.castShadow), 'the visitor\'s ceilings cast');
    kit.home.setCamera(kit.home.getTopCamera());
    kit.render();
    assert.ok(ceilings.every((m) => m.castShadow), 'and the aerial view\'s again');
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

test('floor-shadow fix: a room of a level the view hides is drawn for the shadow maps only (no colour, no depth, casting, receiving nothing, not pickable); shown again it is drawn as before; an unviewable level is not a hidden one', () => {
  const kit = roomKit();
  const { Level } = page;
  try {
    const level = new Level('1', 0, 12, 250);
    kit.home.addLevel(level);
    kit.roomA.setLevel(level);
    kit.render();
    const floors = kit.meshesOf(Room3D.FLOOR_PART);
    assert.ok(floors.length > 0);
    assert.ok(floors.every((m) => m.material.colorWrite && m.castShadow && m.receiveShadow));
    level.setVisible(false);
    kit.render();
    assert.ok(floors.every((m) => !m.material.colorWrite && !m.material.depthWrite && m.visible && m.castShadow && !m.receiveShadow), 'shadow-only');
    // sun accuracy review: on a layer only the sun's shadow camera draws, so the view's main pass does not walk them
    assert.ok(floors.every((m) => !m.layers.isEnabled(0) && m.layers.isEnabled(page.ShadowRegion.SHADOW_ONLY_LAYER)), 'on the shadow-only layer, off layer 0');
    const picked = [];
    kit.threeScene.forEachPickable((object) => picked.push(object));
    assert.ok(floors.every((m) => !picked.includes(m)), 'not pickable');
    level.setViewable(false);
    kit.render();
    assert.ok(floors.every((m) => m.material.colorWrite && m.receiveShadow), 'an unviewable level is not drawn for the shadows either: the view builds nothing for it');
    level.setViewable(true);
    level.setVisible(true);
    kit.render();
    assert.ok(floors.every((m) => m.material.colorWrite && m.castShadow && m.receiveShadow));
    assert.ok(floors.every((m) => m.layers.isEnabled(0) && !m.layers.isEnabled(page.ShadowRegion.SHADOW_ONLY_LAYER)), 'back on layer 0');
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

test('a container seen from above with its roof hidden is not shaded by it, nor by its own ceiling or a level above; the visitor inside is, and so is all once the roof is shown', () => {
  const kit = roomKit();
  const { Level, HomePieceOfFurniture, CatalogPieceOfFurniture, PieceShell } = page;
  try {
    const [ground, above] = [new Level('0', 0, 12, 250), new Level('1', 260, 12, 250)];
    kit.home.addLevel(ground);
    kit.home.addLevel(above);
    const properties = { wallsThickness: '15', wallsCeilingThickness: '12' };
    const container = new HomePieceOfFurniture(new CatalogPieceOfFurniture(null, 'Box', null, null, null, null, null, null, null, null, null, 2000, 2000, 260, 0, 1, true, null, null,
      false, null, null, true, true, true, true, null, null, null, properties, null), pageArray(page, Object.keys(properties)));
    kit.roomA.setLevel(ground);
    kit.home.setSelectedLevel(ground);
    const shades = () => { kit.render(); const ceilings = kit.meshesOf(Room3D.CEILING_PART); return ceilings.length > 0 && ceilings.every((m) => m.castShadow); };
    above.setVisible(false);
    assert.equal(shades(), true, 'an ordinary house');
    kit.home.addPieceOfFurniture(container);
    container.setX(200);
    container.setY(200);
    // drawn, as the view draws every piece that is added: the scene has changed
    const box = new Object3DBranch(container);
    box.addChild(shapeAround([200, 130, 200]));
    kit.threeScene.setRoot(branch(kit.floor, kit.room3D, box));
    assert.equal(shades(), false, 'a container');
    kit.home.setCamera(kit.observer);
    assert.equal(shades(), true, 'the visitor inside');
    kit.home.setCamera(kit.home.getTopCamera());
    assert.equal(shades(), false, 'from above again');
    above.setVisible(true);
    assert.equal(shades(), true, 'the roof is shown');
    // The roof itself, and what stands on the levels above it
    kit.roomA.setLevel(above);
    kit.roomA.setProperty(PieceShell.CEILING_PROPERTY, 'true');
    assert.equal(shades(), true);
    above.setVisible(false);
    assert.equal(shades(), false, 'the hidden roof');
    // What stands on the hidden roof shades nothing either
    const chest = new HomePieceOfFurniture(new CatalogPieceOfFurniture(null, 'Chest', null, null, null, null, null, null, null, null, null, 50, 50, 50, 0, 1, true, null, null,
      false, null, null, true, true, true, true, null, null, null, null, null));
    kit.home.addPieceOfFurniture(chest);
    chest.setLevel(above);
    const node = new Object3DBranch(chest);
    node.addChild(shapeAround([200, 290, 200]));
    kit.threeScene.setRoot(branch(kit.floor, kit.room3D, box, node));
    const chestCasts = () => { kit.render(); return objects(kit.threeScene.scene, (o) => o.isMesh && kit.threeScene.getNode(o) === node.getChild(0)).map((m) => m.castShadow); };
    assert.deepEqual(chestCasts(), [false]);
    above.setVisible(true);
    assert.deepEqual(chestCasts(), [true]);
    // Below the roof only: a hidden level under it still shades
    above.setVisible(true);
    ground.setVisible(false);
    kit.roomA.setLevel(ground);
    assert.equal(shades(), true, 'no roof hidden');
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

test('sun accuracy review: a room with a visible ceiling and no wall (a pergola, a carport) keeps its ceiling inside the sun\'s fit: the fit reaches the home\'s wall height; with the ceiling hidden it stays on the floor', () => {
  for (const [ceiling, y] of [[true, 125], [false, 0]]) {
    const kit = setup({ settings: MEDIUM });
    try {
      const room = new Room(pageArray(page, [[0, 0], [400, 0], [400, 300], [0, 300]].map((p) => pageArray(page, p))));
      room.setCeilingVisible(ceiling);
      kit.home.addRoom(room);
      kit.lighting.configure(kit.renderer, kit.threeScene, kit.materials);
      kit.lighting.beforeRender(kit.renderer, kit.camera);
      const sun = objects(kit.threeScene.scene, (o) => o.isDirectionalLight)[0];
      close(sun.target.position.y, y, `the centre's height, ceiling ${ceiling}`, 1e-3);
    } finally {
      kit.lighting.dispose();
      kit.restore();
    }
  }
});

test('pre-review fix (b) of Task 3, ruling FW-2: at every quality (Low too since FW-2) the virtual visitor in a room whose ceiling shows sees at SkyModel.indoorExposure; outside the room, under a hidden ceiling or from the aerial view at SkyModel.exposureAt', () => {
  for (const settings of [MEDIUM, HIGH, LOW]) {
    const kit = roomKit(settings);
    try {
      kit.home.setCamera(kit.observer);
      kit.render();
      const look = lookOf(kit.home);
      assert.ok(look.elevation > 15 && look.elevation < 30, `a winter noon: ${look.elevation}`);
      close(kit.renderer.toneMappingExposure, SkyModel.indoorExposure(), `in A at ${settings.quality}`);
      close(kit.lighting.getExposure(), SkyModel.indoorExposure(), 'getExposure');
      assert.ok(SkyModel.indoorExposure() > 1.5 * look.state.exposure, 'the eye opens');
      kit.roomA.setCeilingVisible(false);
      kit.render();
      close(kit.renderer.toneMappingExposure, look.state.exposure, 'no ceiling');
      kit.roomA.setCeilingVisible(true);
      kit.observer.setX(1000);
      kit.render();
      close(kit.renderer.toneMappingExposure, look.state.exposure, 'outdoors');
      kit.observer.setX(200);
      kit.render();
      close(kit.renderer.toneMappingExposure, SkyModel.indoorExposure(), 'in A again');
      kit.home.setCamera(kit.home.getTopCamera());
      kit.home.getTopCamera().setX(200);
      kit.home.getTopCamera().setY(200);
      kit.render();
      close(kit.renderer.toneMappingExposure, look.state.exposure, 'the aerial view above A');
    } finally {
      kit.lighting.dispose();
      kit.restore();
    }
  }
});

test('ruling FW-2 (final review A, I2): at Low, which has no shadow map, the sun lights no room seen by the virtual visitor: the physical materials\' shared interiorSun is 0 at Low in the visitor\'s view, 1 in the aerial view (no ceiling drawn: the sun comes in from above) and at Medium and High; set at each frame, a change of quality or of camera included', () => {
  for (const settings of [LOW, MEDIUM, HIGH]) {
    const kit = roomKit(settings);
    try {
      kit.home.setCamera(kit.observer);
      kit.render();
      const floor = kit.meshesOf(Room3D.FLOOR_PART)[0];
      const uniforms = compiled(floor.material);
      assert.ok(uniforms.roomTags.value[0] >= 0, 'the floor is a room\'s');
      assert.equal(uniforms.interiorSun.value, settings === LOW ? 0 : 1, `the visitor at ${settings.quality}`);
      kit.home.setCamera(kit.home.getTopCamera());
      kit.render();
      assert.equal(uniforms.interiorSun.value, 1, `the aerial view at ${settings.quality}`);
      kit.home.setCamera(kit.observer);
      kit.lighting.applySettings({ ...settings, quality: settings === LOW ? 'medium' : 'low' });
      kit.render();
      assert.equal(uniforms.interiorSun.value, settings === LOW ? 1 : 0, 'the quality changed');
    } finally {
      kit.lighting.dispose();
      kit.restore();
    }
  }
});

test('ruling FW-11 (re-review of the fix wave): at Low the visitor\'s sun is kept off only the meshes of a room whose ceiling shows (roomCovered 1): a room with its ceiling hidden (a terrace) keeps it (0); its ceiling hidden, shown again, a room added over it with no ceiling and deleted give the meshes their flag at the next frame', () => {
  const kit = roomKit(LOW);
  try {
    kit.home.setCamera(kit.observer);
    kit.render();
    const floor = () => compiled(kit.meshesOf(Room3D.FLOOR_PART)[0].material);
    assert.equal(floor().interiorSun.value, 0, 'Low, the visitor\'s view');
    assert.equal(floor().roomCovered.value, 1, 'A\'s ceiling shows');
    kit.roomA.setCeilingVisible(false);
    kit.render();
    assert.equal(floor().roomCovered.value, 0, 'A\'s ceiling hidden: a terrace, in the sun');
    kit.roomA.setCeilingVisible(true);
    kit.render();
    assert.equal(floor().roomCovered.value, 1, 'shown again');
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
  const lamps = lampKit(LOW);
  try {
    lamps.render();
    const foot = () => compiled(lamps.meshOf(lamps.footA).material).roomCovered.value;
    assert.equal(foot(), 1, 'the foot of lamp a, in A');
    const terrace = new Room(pageArray(page, [[100, 100], [300, 100], [300, 300], [100, 300]].map((p) => pageArray(page, p))));
    terrace.setCeilingVisible(false);
    lamps.home.addRoom(terrace);
    lamps.render();
    assert.equal(foot(), 0, 'on the terrace added over A');
    lamps.home.deleteRoom(terrace);
    lamps.render();
    assert.equal(foot(), 1, 'the terrace deleted: in A again');
  } finally {
    lamps.lighting.dispose();
    lamps.restore();
  }
});

test('ruling FW-11: a home that holds its rooms before its lighting is made (a home opened from a file) has their ceilings listened to: hidden, the floor is no more covered; another change of the room gives no flag again; dispose lets them go', () => {
  const room = new Room(pageArray(page, [[0, 0], [400, 0], [400, 400], [0, 400]].map((p) => pageArray(page, p))));
  const kit = setup({ settings: LOW, prepare: (home) => home.addRoom(room) });
  try {
    kit.lighting.configure(kit.renderer, kit.threeScene, kit.materials);
    const room3D = new Room3D(room, kit.home, null, false, false);
    kit.threeScene.setRoot(branch(room3D));
    const observer = kit.home.getObserverCamera();
    observer.setX(200);
    observer.setY(200);
    observer.setZ(170);
    kit.home.setCamera(observer);
    const render = () => kit.lighting.beforeRender(kit.renderer, kit.camera);
    const floor = () => compiled(objects(kit.threeScene.scene, (o) => o.isMesh && kit.threeScene.getNode(o) === room3D.getChild(Room3D.FLOOR_PART))[0].material).roomCovered.value;
    render();
    assert.equal(floor(), 1);
    room.setCeilingVisible(false);
    render();
    assert.equal(floor(), 0, 'heard although the room was there first');
    const material = objects(kit.threeScene.scene, (o) => o.isMesh && kit.threeScene.getNode(o) === room3D.getChild(Room3D.FLOOR_PART))[0].material;
    room.setName('Terrace');
    render();
    assert.equal(objects(kit.threeScene.scene, (o) => o.isMesh && kit.threeScene.getNode(o) === room3D.getChild(Room3D.FLOOR_PART))[0].material, material, 'the name changes nothing');
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

test('fix round 1 (review item 3): the sun\'s shadow fit follows the levels with no change of the scene: a level made unviewable or hidden, shown again, added or deleted fits the sun again and draws the shadow maps again; a material change (a piece hidden by the view) too; dispose lets the levels go', () => {
  const kit = setup({ settings: MEDIUM });
  const { Level } = page;
  try {
    const ground = new Level('0', 0, 12, 250);
    const upper = new Level('1', 300, 12, 250);
    kit.home.addLevel(ground);
    kit.home.addLevel(upper);
    const near = new Wall(0, 0, 400, 0, 10, 250);
    kit.home.addWall(near);
    near.setLevel(ground);
    const far = new Wall(0, 0, 2000, 0, 10, 250);
    kit.home.addWall(far);
    far.setLevel(upper);
    kit.lighting.configure(kit.renderer, kit.threeScene, kit.materials);
    const sun = objects(kit.threeScene.scene, (o) => o.isDirectionalLight)[0];
    const centreX = () => { kit.lighting.beforeRender(kit.renderer, kit.camera); return sun.target.position.x; };
    close(centreX(), 1000, 'both levels');
    const updates = kit.lighting.getShadowUpdates();
    upper.setViewable(false);
    close(centreX(), 200, 'the upper level unviewable');
    assert.equal(kit.lighting.getShadowUpdates(), updates + 1, 'the shadows drawn again');
    upper.setViewable(true);
    close(centreX(), 1000, 'viewable again');
    // a level the view hides still casts (shadow-only meshes): it stays in the fit; an unviewable one does not
    upper.setVisible(false);
    close(centreX(), 1000, 'hidden: still casting');
    upper.setVisible(true);
    close(centreX(), 1000, 'shown');
    // a level added and its wall: listened to as well
    const top = new Level('2', 600, 12, 250);
    kit.home.addLevel(top);
    const farther = new Wall(0, 0, 3000, 0, 10, 250);
    kit.home.addWall(farther);
    farther.setLevel(top);
    centreX();
    top.setViewable(false);
    close(centreX(), 1000, 'the added level listened to');
    kit.home.deleteLevel(top);
    upper.setViewable(false);
    close(centreX(), 200, 'after a deletion');
    upper.setViewable(true);
    centreX();
    // a material change: the view hides a piece by its shapes' appearances
    const lamp = lampAt(5000, 0);
    kit.home.addPieceOfFurniture(lamp);
    lamp.setLevel(ground);
    close(centreX(), 1000, 'kept until a change');
    const appearance = new Appearance3D();
    const shape = shapeAround([0, 0, 0], 4, appearance);
    kit.threeScene.setRoot(branch(shape));
    centreX();
    lamp.setVisible(false);
    lamp.setVisible(true);
    const before = centreX();
    lamp.setVisible(false);
    close(centreX(), before, 'the model alone does not tell the lighting');
    // what HomePieceOfFurniture3D does for a hidden piece: its shapes\' appearances hidden, the meshes kept
    appearance.setVisible(false);
    assert.ok(Math.abs(centreX() - before) > 1, `the hidden lamp left out: ${before} -> ${sun.target.position.x}`);
    // a lighting made for a home that has its levels already listens to them
    const laterMaterials = new ThreeMaterials(new ThreeTextures(() => {}));
    const laterScene = new ThreeScene(laterMaterials, () => {});
    const later = new HomeLighting(kit.home, null);
    later.configure(rendererOf(), laterScene, laterMaterials);
    const laterSun = objects(laterScene.scene, (o) => o.isDirectionalLight)[0];
    const laterX = () => { later.beforeRender(kit.renderer, kit.camera); return laterSun.target.position.x; };
    close(laterX(), 1000, 'the later lighting');
    upper.setViewable(false);
    close(laterX(), 200, 'the later lighting listens to the levels it found');
    upper.setViewable(true);
    later.dispose();
    kit.lighting.dispose();
    const disposed = centreX();
    upper.setViewable(false);
    close(centreX(), disposed, 'no longer listened to');
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

test('RM 3: the materials get the relief of the page\'s textures catalogue: once the two maps of a texture are there its surfaces are updated and a frame is asked; before configure and after, a load is told without harm', () => {
  const kit = setup();
  const { SurfaceRelief, TexturesCatalog, TexturesCategory } = page;
  const saved = SurfaceRelief.load;
  const calls = [];
  SurfaceRelief.load = (url, done) => { calls.push({ url, done }); };
  try {
    const catalog = new TexturesCatalog();
    for (const name of ['grass', 'oak']) {
      catalog.add(new TexturesCategory('Ground'), new CatalogTexture(`polyhaven#${name}`, name, new URLContent(`http://x/lib/${name}.jpg`), 200, 200, 'Poly Haven'));
    }
    const lighting = new HomeLighting(kit.home, null, catalog);
    const updated = [];
    const updateRelief = kit.materials.updateRelief.bind(kit.materials);
    kit.materials.updateRelief = (id) => { updated.push(id); updateRelief(id); };
    let relief = null;
    const setRelief = kit.materials.setRelief.bind(kit.materials);
    kit.materials.setRelief = (given) => { relief = given; setRelief(given); };
    lighting.configure(kit.renderer, kit.threeScene, kit.materials);
    assert.ok(relief instanceof SurfaceRelief);
    const load = (id) => {
      calls.length = 0;
      assert.equal(relief.mapsOf(id), null);
      calls.forEach((call) => call.done({ url: call.url, width: 512, height: 512 }));
      return calls.map((call) => call.url);
    };
    assert.deepEqual(load('polyhaven#grass'), ['http://x/lib/grass-normal.jpg', 'http://x/lib/grass-roughness.jpg']);
    assert.deepEqual(updated, ['polyhaven#grass']);
    lighting.dispose();
    load('polyhaven#oak');
    assert.deepEqual(updated, ['polyhaven#grass'], 'disposed: no materials to update');
  } finally {
    SurfaceRelief.load = saved;
    kit.restore();
  }
});

test('the lighting plan, Task 5: a change of the ground texture asks a frame, as the other environment properties the lighting reads', () => {
  const kit = setup();
  try {
    const told = kit.told.count;
    kit.home.getEnvironment().setGroundTexture(new HomeTexture(new CatalogTexture('x', 'X', new URLContent('http://x/x.jpg'), 100, 100, 'X')));
    assert.equal(kit.told.count, told + 1);
    assert.ok(HomeLighting.ENVIRONMENT_PROPERTIES.includes('GROUND_TEXTURE'));
  } finally {
    kit.restore();
  }
});

test('ruling T5-C of the lighting plan: the meshes of a piece of furniture cast from both sides (shadowSide DoubleSide), the room\'s floor keeps Three.js\'s default', () => {
  const kit = lampKit();
  try {
    kit.render();
    assert.equal(kit.meshOf(kit.footA).material.shadowSide, Three.DoubleSide, 'a lamp\'s foot');
    assert.equal(kit.meshOf(kit.floor.getChild(0)).material.shadowSide, null, 'the floor');
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

test('a room off the ground casts from both sides, or a lamp would shine through its floor; one of a level on the ground keeps the default', () => {
  for (const [elevation, side] of [[62, Three.DoubleSide], [0, null]]) {
    const kit = lampKit();
    try {
      const level = new page.Level('raised', elevation, 12, 250);
      kit.home.addLevel(level);
      kit.roomA.setLevel(level);
      kit.render();
      assert.equal(kit.meshOf(kit.floor.getChild(0)).material.shadowSide, side, `at ${elevation} cm`);
    } finally {
      kit.lighting.dispose();
      kit.restore();
    }
  }
});

// ----- the vegetation (the vegetation plan, Task 2; design: docs/superpowers/specs/2026-12-22-vegetation-design.md, section 5)

/** A conifer standing out of the home at (x, y), `height` high: a plan that gives it alone, for the tests of the fit and the shadows. */
const treeAt = (x, y, height = 600) => ({ kind: 'tree', x, y, height, angle: 0, variant: 0.1, tint: 0.5, patch: 0 });
/** Puts `plants` in place of the layout's plan while `run` does, with the home's setting on (the ground does not matter then). */
function withPlants(plants, run) {
  const planned = page.VegetationLayout.plan;
  page.VegetationLayout.plan = () => plants;
  try {
    run();
  } finally {
    page.VegetationLayout.plan = planned;
  }
}
const normalOn = (home) => home.setProperty(page.VegetationLayout.PROPERTY, 'normal 1');

test('vegetation S5: configure adds the plants\' group to the scene and release takes it out; the lighting hands out its vegetation; dispose disposes it', () => {
  const kit = setup();
  try {
    const { lighting, threeScene, renderer } = kit;
    const vegetation = lighting.getVegetation();
    assert.ok(vegetation instanceof page.HomeVegetation);
    assert.equal(threeScene.scene.children.includes(vegetation.group), false);
    lighting.configure(renderer, threeScene, kit.materials);
    assert.equal(threeScene.scene.children.includes(vegetation.group), true);
    // the same scene again adds nothing twice
    lighting.configure(renderer, threeScene, kit.materials);
    assert.equal(threeScene.scene.children.filter((c) => c === vegetation.group).length, 1);
    lighting.release();
    assert.equal(vegetation.group.parent, null);
    assert.equal(threeScene.scene.children.includes(vegetation.group), false);
    // the repaint it was given is the lighting's: a setting changed tells the change listeners
    lighting.configure(renderer, threeScene, kit.materials);
    kit.told.count = 0;
    kit.home.setProperty(page.VegetationLayout.PROPERTY, 'dense 5');
    assert.ok(kit.told.count > 0, 'the frame is asked through the lighting\'s listeners');
    const disposed = { count: 0 };
    const dispose = vegetation.dispose;
    vegetation.dispose = () => { disposed.count++; dispose.call(vegetation); };
    lighting.dispose();
    assert.equal(disposed.count, 1);
    kit.told.count = 0;
    kit.home.setProperty(page.VegetationLayout.PROPERTY, 'sparse 5');
    assert.equal(kit.told.count, 0);
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

test('vegetation S5, ruling V9: beforeRender updates the vegetation with the level and the shadows (every level but Low) after the level is applied; the lighting made with a furniture catalogue gives it to the vegetation', () => {
  for (const [settings, level, shadows] of [[LOW, 'low', false], [MEDIUM, 'medium', true], [HIGH, 'high', true]]) {
    const kit = setup({ settings });
    try {
      const calls = [];
      const vegetation = kit.lighting.getVegetation();
      const update = vegetation.update;
      vegetation.update = (quality, withShadows) => { calls.push([quality, withShadows, kit.renderer.shadowMap.enabled]); return update.call(vegetation, quality, withShadows); };
      kit.lighting.configure(kit.renderer, kit.threeScene, kit.materials);
      kit.lighting.beforeRender(kit.renderer, kit.camera);
      assert.deepEqual(calls.map((c) => c.slice(0, 2)), [[level, shadows]]);
      assert.equal(calls[0][2], shadows, 'the renderer\'s shadow map follows the level, set before');
    } finally {
      kit.lighting.dispose();
      kit.restore();
    }
  }
  const catalog = new page.FurnitureCatalog();
  const home = new page.Home();
  const lighting = new page.HomeLighting(home, null, null, catalog);
  assert.equal(lighting.getVegetation().furnitureCatalog, catalog);
  lighting.dispose();
});

test('vegetation S5, V-I: new meshes (update answers true) forget what the sun\'s map holds, set the shadows dirty and drop the fit: the next frame draws all of the map, not a part', () => {
  const kit = lampKit(MEDIUM);
  try {
    const { renderer, lighting } = kit;
    kit.render();
    const sun = objects(kit.threeScene.scene, (o) => o.isDirectionalLight)[0];
    const drawn = () => { if (sun.shadow.map === null) sun.shadow.map = new Three.WebGLRenderTarget(2048, 2048); sun.shadow.needsUpdate = false; renderer.shadowMap.needsUpdate = false; };
    drawn();
    kit.render();
    assert.equal(renderer.shadowMap.needsUpdate, false, 'nothing changed: no drawing');
    const updates = lighting.getShadowUpdates();
    const parts = lighting.getShadowParts();
    // the vegetation made new meshes
    const vegetation = lighting.getVegetation();
    vegetation.update = () => true;
    kit.render();
    assert.equal(lighting.getShadowUpdates(), updates + 1);
    assert.equal(lighting.getShadowParts(), parts, 'all of the map, not a part');
    assert.equal(renderer.shadowMap.needsUpdate, true);
    assert.equal(sun.shadow.map.scissorTest, false);
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

test('vegetation S5, ruling V9: the sun\'s fit holds the casting plants in depth only (sun accuracy, defect D5): a tree 1 200 cm from a 1 000 x 800 house leaves the map\'s width and centre the house\'s, so its texels stay the house\'s, and moves the light beyond the tree, the footprint and the top of the stretched far plane follow; with the plants off the fit is the lighting\'s alone', () => {
  /** The sun's shadow camera and target after a frame of a 1 000 x 800 house, the tree standing or not, then after the plants are switched off. */
  const run = (tree) => {
    const kit = setup({ settings: MEDIUM });
    try {
      for (const [x0, y0, x1, y1] of [[0, 0, 1000, 0], [1000, 0, 1000, 800], [1000, 800, 0, 800], [0, 800, 0, 0]]) kit.home.addWall(new Wall(x0, y0, x1, y1, 10, 250));
      if (tree) normalOn(kit.home);
      kit.lighting.configure(kit.renderer, kit.threeScene, kit.materials);
      const sun = objects(kit.threeScene.scene, (o) => o.isDirectionalLight)[0];
      const read = () => ({ right: sun.shadow.camera.right, far: sun.shadow.camera.far, target: sun.target.position.toArray(), light: sun.position.distanceTo(sun.target.position), normalBias: sun.shadow.normalBias });
      withPlants(tree ? [treeAt(2200, 400, 600)] : [], () => kit.lighting.beforeRender(kit.renderer, kit.camera));
      const first = read();
      let off = null;
      if (tree) {
        kit.home.setProperty(page.VegetationLayout.PROPERTY, 'off 1');
        kit.lighting.beforeRender(kit.renderer, kit.camera);
        off = read();
      }
      return { first, off };
    } finally {
      kit.lighting.dispose();
      kit.restore();
    }
  };
  const alone = run(false).first;
  const withTree = run(true);
  // the house: x -5..1005, y 0..250 (walls), z -5..805; the tree: its box at 0.32 x 600 = 192 each side: x 2008..2392, z 208..592, y 0..600
  const house = { lower: [-5, 0, -5], upper: [1005, 250, 805] };
  const tree = { lower: [2008, 0, 208], upper: [2392, 600, 592] };
  const radius = (lower, upper) => Math.sqrt([0, 1, 2].reduce((sum, i) => sum + (upper[i] - lower[i]) ** 2, 0)) / 2 + 100;
  close(alone.right, radius(house.lower, house.upper), 'the home alone', 1e-6);
  // the map's width and centre stay the house's: the texel does not grow with the tree (it was 5 times larger)
  close(withTree.first.right, alone.right, 'the width of the map with the tree', 1e-9);
  closeAll(withTree.first.target, alone.target, 'the centre is the house\'s', 1e-9);
  close(withTree.first.normalBias, alone.normalBias, 'so is the texel, and the normal bias', 1e-12);
  // the light sits beyond the tree's farthest corner (x 2392, y 600, z 592 from the centre (500, 125, 400)) and the margin, so that the near plane does not cut it
  const corner = Math.sqrt((2392 - 500) ** 2 + (600 - 125) ** 2 + (592 - 400) ** 2);
  assert.ok(withTree.first.light >= corner + 100 - 1e-6, `${withTree.first.light} beyond ${corner + 100}`);
  assert.ok(alone.light < withTree.first.light);
  // the top of the casters is the tree's 600 cm, not the walls' 250: the far plane reaches as far as that shadow goes
  assert.ok(withTree.first.far > alone.far, 'a longer shadow stretches the far plane');
  // the plants off: the fit is the lighting's again, to the digit
  close(withTree.off.right, alone.right, 'the fit of the lighting alone', 1e-9);
  closeAll(withTree.off.target, alone.target, 'the same centre', 1e-9);
  assert.equal(withTree.off.far, alone.far);
});

test('vegetation S5: a scene change and a level change tell the vegetation its footprint changed', () => {
  const kit = lampKit(MEDIUM);
  try {
    const { lighting, home } = kit;
    const vegetation = lighting.getVegetation();
    let told = 0;
    vegetation.footprintChanged = () => { told++; };
    // a mesh moved (a scene change)
    kit.render();
    told = 0;
    kit.moving.setTransform([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 10, 0, 0, 1]);
    assert.ok(told > 0, 'the scene changed');
    // a level shown, added
    told = 0;
    const level = new page.Level('Up', 250, 12, 250);
    home.addLevel(level);
    assert.ok(told > 0, 'a level added');
    told = 0;
    level.setVisible(false);
    assert.ok(told > 0, 'a level hidden');
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

test('vegetation S5, V-I, ruling V14: the casting trees keep the ShadowRegion layer through the drawings of a part and after the region forgets, so a part drawing draws each tree whole; a new plan forgets the map', () => {
  const kit = lampKit(MEDIUM);
  // the vegetation's clock is the test's: no render lands on the 300 ms throttle of the real time (the garden lays out again only when the test moves it)
  const realNow = page.HomeVegetation.now;
  let clock = 1e6;
  page.HomeVegetation.now = () => clock;
  try {
    const { renderer, lighting } = kit;
    normalOn(kit.home);
    withPlants([treeAt(2200, 400, 600), { kind: 'bush', x: 1500, y: 100, height: 100, angle: 0, variant: 0.5, tint: 0.5, patch: 0 }, { kind: 'tuft', x: 100, y: 900, height: 20, angle: 0, variant: 0.5, tint: 0.5, patch: 0 }], () => kit.render());
    const sun = objects(kit.threeScene.scene, (o) => o.isDirectionalLight)[0];
    const drawn = () => { if (sun.shadow.map === null) sun.shadow.map = new Three.WebGLRenderTarget(2048, 2048); sun.shadow.needsUpdate = false; renderer.shadowMap.needsUpdate = false; };
    drawn();
    const vegetation = lighting.getVegetation();
    const conifer = vegetation.group.children.find((m) => m.castShadow && m.geometry === page.VegetationModels.geometry('conifer'));
    const bush = vegetation.group.children.find((m) => m.geometry === page.VegetationModels.geometry('bush'));
    const tuft = vegetation.group.children.find((m) => m.geometry === page.VegetationModels.geometry('tuft'));
    assert.ok(conifer && bush && tuft);
    // a piece of the house moves: a part of the map is drawn, with the shadow camera on the region's layer alone; the casting plants are on it, the tufts not
    kit.moving.setTransform([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 10, 0, 0, 1]);
    kit.render();
    assert.equal(lighting.getShadowParts(), 1, 'a part of the map');
    assert.equal(sun.shadow.camera.layers.isEnabled(ShadowRegion.LAYER), true);
    assert.equal(conifer.layers.test(sun.shadow.camera.layers), true, 'the whole tree is drawn into the part');
    assert.equal(bush.layers.test(sun.shadow.camera.layers), true);
    assert.equal(tuft.layers.test(sun.shadow.camera.layers), false, 'a tuft never casts');
    drawn();
    // the region forgets (a lost context): every plant keeps its layer, which is its own and not the region's to take
    lighting.contextRestored();
    kit.render();
    assert.equal(conifer.layers.isEnabled(ShadowRegion.LAYER), true);
    assert.equal(conifer.layers.isEnabled(0), true);
    drawn();
    // the camera looks at layer 0 only: the plants are in the view
    assert.equal(conifer.layers.test(kit.camera.layers), true);
    // a new set of plants: all of the map
    const parts = lighting.getShadowParts();
    // (a second layout inside the throttle would wait: the clock moves on)
    clock += 10000;
    withPlants([treeAt(2500, 500, 500)], () => { vegetation.footprintChanged(); kit.render(); });
    assert.equal(lighting.getShadowParts(), parts, 'all of the map, not a part');
    assert.equal(sun.shadow.needsUpdate, true);
    assert.equal(sun.shadow.map.scissorTest, false);
  } finally {
    page.HomeVegetation.now = realNow;
    kit.lighting.dispose();
    kit.restore();
  }
});

test('shadow lines (beta): off by default and nothing built; the home\'s switch makes them, in the scene, drawn in a timer after a frame; a change of the scene or of the materials asks them again; release and dispose take them away', () => {
  const kit = lampKit();
  const { ShadowLinesModel, ShadowLines } = page;
  try {
    const sceneLines = () => objects(kit.threeScene.scene, (o) => o.name === ShadowLines.NAME);
    kit.render();
    assert.equal(kit.lighting.getShadowLines(), null, 'off: nothing built');
    assert.equal(sceneLines().length, 0);
    const told = kit.told.count;
    ShadowLinesModel.setOn(kit.home, true);
    const lines = kit.lighting.getShadowLines();
    assert.notEqual(lines, null);
    assert.equal(sceneLines().length, 1, 'in the scene');
    assert.ok(kit.told.count > told, 'a frame is asked');
    // the switch again: the same lines (not made twice)
    ShadowLinesModel.setOn(kit.home, true);
    assert.equal(kit.lighting.getShadowLines(), lines);
    // the frame after: the computation is set in a timer, not made in the frame
    kit.render();
    assert.equal(lines.isPending(), true);
    assert.ok(kit.clock.timers.some((t) => t.delay === ShadowLines.DELAY && !t.ran));
    const asked = kit.told.count;
    kit.runTimers();
    assert.equal(lines.isPending(), false);
    assert.ok(kit.told.count > asked, 'the lines ask a frame when drawn');
    // the scene changes (a mesh moved) and the materials count a change: the lines are asked again
    kit.render();
    assert.equal(lines.isPending(), false);
    kit.moving.setTransform([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 10, 0, 0, 1]);
    assert.equal(lines.isPending(), true, 'the scene changed');
    lines.compute();
    let counted = 0;
    kit.materials.getChanges = () => counted++;
    kit.render();
    assert.equal(lines.isPending(), true, 'the materials changed');
    // the outside of a window chosen: the lines are asked again, a frame too
    lines.compute();
    assert.equal(lines.isPending(), false);
    const before = kit.told.count;
    ShadowLinesModel.setOutside(kit.home, 'w1', 'front');
    assert.equal(lines.isPending(), true, 'the choice of the outside asks the lines again');
    assert.ok(kit.told.count > before);
    // switched off: freed, out of the scene
    ShadowLinesModel.setOn(kit.home, false);
    ShadowLinesModel.setOutside(kit.home, 'w1', null);
    assert.equal(kit.lighting.getShadowLines(), null);
    assert.equal(sceneLines().length, 0);
    ShadowLinesModel.setOn(kit.home, false);
    // on again, then the scene let go (the lines leave it, and stay for the next scene), then disposed
    ShadowLinesModel.setOn(kit.home, true);
    const second = kit.lighting.getShadowLines();
    kit.lighting.release();
    assert.equal(sceneLines().length, 0);
    assert.equal(kit.lighting.getShadowLines(), second);
    kit.lighting.dispose();
    assert.equal(kit.lighting.getShadowLines(), null);
    // the property is no longer listened to
    ShadowLinesModel.setOn(kit.home, false);
    ShadowLinesModel.setOn(kit.home, true);
    assert.equal(kit.lighting.getShadowLines(), null);
  } finally {
    kit.restore();
  }
});

test('shadow lines (beta): lines made before the scene was configured are put in it by configure', () => {
  const kit = setup({ time: wall(2026, 6, 21, 12) });
  const { ShadowLinesModel, ShadowLines } = page;
  try {
    ShadowLinesModel.setOn(kit.home, true);
    const lines = kit.lighting.getShadowLines();
    assert.notEqual(lines, null);
    assert.equal(objects(kit.threeScene.scene, (o) => o.name === ShadowLines.NAME).length, 0, 'no scene yet');
    kit.lighting.configure(kit.renderer, kit.threeScene, kit.materials);
    assert.equal(objects(kit.threeScene.scene, (o) => o.name === ShadowLines.NAME).length, 1);
    assert.equal(lines.isPending(), true);
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

test('shadow lines (beta): the lighting\'s host gives the lines its meshes with their items, the clock, the timers and the page\'s canvas for the labels', () => {
  const kit = lampKit();
  const { ShadowLinesModel } = page;
  try {
    kit.render();
    ShadowLinesModel.setOn(kit.home, true);
    const host = kit.lighting.getShadowLines().host;
    const entries = host.entries();
    assert.ok(entries.length >= 4, `${entries.length} meshes`);
    assert.ok(entries.every((e) => e.mesh.isMesh));
    assert.ok(entries.some((e) => e.item === kit.a), 'a lamp\'s mesh carries its piece');
    assert.ok(entries.some((e) => e.item === kit.roomA), 'the room\'s floor its room');
    assert.equal(host.now(), kit.clock.now, 'the lighting\'s clock');
    const timers = kit.clock.timers.length;
    const handle = host.schedule(() => {}, 5);
    assert.equal(kit.clock.timers.length, timers + 1);
    host.cancel(handle);
    assert.equal(kit.clock.timers[handle - 1].cancelled, true);
    // no document: no label; with the page's document (a canvas with a 2D context), a texture
    assert.equal(host.label('Winter 15 % shaded', 0x6f8fb8), null);
    const context = { measureText: () => ({ width: 100 }), fillRect() {}, strokeRect() {}, fillText() {} };
    page.document = { createElement: () => ({ width: 0, height: 0, getContext: () => context }) };
    try {
      const label = host.label('Winter 15 % shaded', 0x6f8fb8);
      assert.ok(label !== null && label.texture.isTexture && label.aspect > 1);
    } finally {
      delete page.document;
    }
    // a lighting not configured has no meshes
    const bare = new HomeLighting(kit.home, null);
    ShadowLinesModel.setOn(kit.home, false);
    ShadowLinesModel.setOn(kit.home, true);
    assert.equal(bare.getShadowLines().host.entries().length, 0);
    bare.dispose();
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

// HomeLighting (sh3djs/src/three/HomeLighting.ts: the lighting of one home's 3D view; the lighting plan, Task 2, steps 4 and 5), against the lighting design,
// docs/superpowers/specs/2026-12-21-lighting-design.md: section 5.1 (cited S5.1: the directional light is the sun while its elevation is at least -4 degrees, else the
// moon while it is up, else off, its colour times the home's light colour / 0xD0; the sky light, an environment map made again at most every 150 ms and once at the end;
// the night floor, an ambient light #8090b0 at PI times the fill; the haze, FogExp2 of the horizon's colour; the tone mapping, Neutral or ACES, at the sky model's
// exposure (amended by the fix round of Task 2: keyed to the light of a horizontal surface, so that a sunlit ground #a8a8a8 shows the base's 164);
// the two sky modes), section 8 (S8: the environment map's size per quality, 128 at Low, 256 at Medium and High; Auto) and section 4.2 (the moon), and the
// controller's rulings P-F5 (the background scene gets a copy of the light and the environment), P-F7 (the interface), P-F9 (a restored context).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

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
  return { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => { map.set(k, String(v)); }, map };
};

/** A renderer as HomeLighting uses it: the tone mapping, the exposure, the shadow map. */
const rendererOf = () => ({ toneMapping: 0, toneMappingExposure: 1, outputColorSpace: 'srgb', shadowMap: { enabled: false, autoUpdate: true, needsUpdate: false } });

/** A home at a place and both of its cameras at a time; the lighting of it with a storage, configured on a scene; environment maps made by a recording generator; a clock and timers run by hand. */
function setup({ place = MADRID, time = wall(2026, 6, 21, 12), settings, north = 0 } = {}) {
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
  const saved = { createGenerator: ThreeSky.createGenerator, now: HomeLighting.now, schedule: HomeLighting.schedule, cancel: HomeLighting.cancel };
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
  const restore = () => Object.assign(ThreeSky, { createGenerator: saved.createGenerator }) && Object.assign(HomeLighting, { now: saved.now, schedule: saved.schedule, cancel: saved.cancel });
  const runTimers = () => { const run = clock.timers.filter((t) => !t.cancelled && !t.ran); run.forEach((t) => { t.ran = true; t.callback(); }); return run.length; };
  return { home, compass, lighting, storage, materials, textures, threeScene, renderer, camera, generators, clock, told, listener, restore, runTimers };
}

/** The look the sky model gives for the sun of a home now. */
function lookOf(home) {
  const time = home.getCamera().getTime();
  const sun = Astronomy.sunDirection(home.getCompass(), time);
  const elevation = Math.asin(sun[1]) * DEGREES;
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
    assert.equal(threeScene.background.fog, null, 'no haze on the sky');
    const mesh = objects(threeScene.scene, (o) => o.isMesh)[0];
    assert.ok(mesh.material instanceof Three.MeshStandardMaterial, 'physical');
    // the environment: made by the first frame, on both scenes
    lighting.beforeRender(renderer, kit.camera);
    assert.equal(kit.generators.length, 1);
    const texture = kit.generators[0].targets[0].texture;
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

test('S5.1: with the sun below -4 degrees and the moon below the horizon, the light is off (intensity 0); from -4 degrees the sun lights again', () => {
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
    // a time whose sun is between -4 and 0 degrees: the sun, at the table's intensity
    let dawn = null;
    for (let minutes = 0; minutes < 24 * 60 && dawn === null; minutes += 2) {
      probe.getTopCamera().setTime(wall(2026, 6, 21, 0, minutes));
      const e = lookOf(probe).elevation;
      if (e > -3.5 && e < -0.5) dawn = probe.getTopCamera().getTime();
    }
    kit.home.getTopCamera().setTime(dawn);
    kit.home.getObserverCamera().setTime(dawn);
    kit.lighting.beforeRender(kit.renderer, kit.camera);
    const look = lookOf(kit.home);
    const [light] = objects(kit.threeScene.scene, (o) => o.isDirectionalLight);
    closeAll(toward(light), look.sun, 'the sun below the horizon still lights from -4 degrees', 1e-5);
    close(light.intensity, look.state.sunIntensity, 'at the table\'s intensity');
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

test('S5.1, S8 (ruling P-F23): the environment map is made at 128 at Low and 256 at Medium and High, again when the sun moves (at most every 150 ms, then once at the end), the ground colour changes or the renderer is another; never for a camera move; the previous one is disposed', () => {
  const kit = setup({ settings: { quality: 'low', toneMapping: 'neutral', sky: 'realistic' } });
  try {
    const { lighting, renderer, home, generators, clock, told } = kit;
    close(HomeLighting.ENVIRONMENT_THROTTLE, 150, 'the throttle');
    assert.deepEqual({ ...HomeLighting.ENVIRONMENT_SIZE }, { low: 128, medium: 256, high: 256 });
    lighting.configure(renderer, kit.threeScene, kit.materials);
    lighting.beforeRender(renderer, kit.camera);
    const generator = generators[0];
    assert.equal(generator.calls.length, 1);
    assert.deepEqual(generator.calls[0].options, { size: 128 });
    assert.equal(lighting.isEnvironmentPending(), false);
    // the camera moves: nothing made
    kit.camera.position.set(100, 200, 300);
    lighting.beforeRender(renderer, kit.camera);
    assert.equal(generator.calls.length, 1);
    assert.equal(lighting.getEnvironmentMaps(), 1);
    // the sun moves 50 ms later: kept, and a timer of the 100 ms left
    clock.now += 50;
    home.getTopCamera().setTime(wall(2026, 6, 21, 12, 30));
    lighting.beforeRender(renderer, kit.camera);
    assert.equal(generator.calls.length, 1);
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
    assert.equal(generator.calls.length, 2);
    assert.equal(generator.targets[0].disposed, 1, 'the previous map disposed');
    assert.equal(kit.threeScene.scene.environment, generator.targets[1].texture);
    // a move after 150 ms is made at once
    clock.now += 200;
    home.getTopCamera().setTime(wall(2026, 6, 21, 13));
    lighting.beforeRender(renderer, kit.camera);
    assert.equal(generator.calls.length, 3);
    // the ground colour
    clock.now += 200;
    home.getEnvironment().setGroundColor(0x00FF00);
    lighting.beforeRender(renderer, kit.camera);
    assert.equal(generator.calls.length, 4);
    // Medium: 256
    clock.now += 200;
    lighting.applySettings({ quality: 'medium', toneMapping: 'neutral', sky: 'realistic' });
    lighting.beforeRender(renderer, kit.camera);
    assert.deepEqual(generator.calls[4].options, { size: 256 });
    clock.now += 200;
    lighting.applySettings({ quality: 'high', toneMapping: 'neutral', sky: 'realistic' });
    lighting.beforeRender(renderer, kit.camera);
    assert.equal(generator.calls.length, 5, 'High has the same size: nothing made');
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

test('the environment map of the ground: the home\'s ground colour, linear, times the table\'s ground brightness', () => {
  const kit = setup();
  try {
    kit.home.getEnvironment().setGroundColor(0x806040);
    kit.lighting.configure(kit.renderer, kit.threeScene, kit.materials);
    kit.lighting.beforeRender(kit.renderer, kit.camera);
    const environment = objects(kit.generators[0].calls[0].scene, (o) => o.isMesh)[0];
    const look = lookOf(kit.home);
    closeAll(environment.material.uniforms.ground.value.toArray(), SkyModel.linearColor(0x806040).map((v) => v * look.state.groundBrightness), 'ground');
  } finally {
    kit.lighting.dispose();
    kit.restore();
  }
});

test('ruling P-F9: a restored context makes the environment map again (a new generator: the old one\'s maps went with the context) and marks the shadow maps dirty; a scene change marks them too, a camera move does not', () => {
  const kit = setup();
  try {
    const { lighting, renderer, generators, threeScene } = kit;
    renderer.shadowMap.enabled = true;
    lighting.configure(renderer, threeScene, kit.materials);
    lighting.beforeRender(renderer, kit.camera);
    assert.equal(renderer.shadowMap.needsUpdate, true, 'the first frame');
    assert.equal(lighting.getShadowUpdates(), 1);
    renderer.shadowMap.needsUpdate = false;
    kit.camera.position.set(1, 2, 3);
    lighting.beforeRender(renderer, kit.camera);
    assert.equal(renderer.shadowMap.needsUpdate, false, 'a camera move');
    lighting.contextRestored();
    assert.equal(generators[0].disposed, 1);
    assert.equal(generators[0].targets[0].disposed, 1);
    lighting.beforeRender(renderer, kit.camera);
    assert.equal(generators.length, 2, 'made again');
    assert.equal(threeScene.scene.environment, generators[1].targets[0].texture);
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
    // without shadow maps nothing is counted
    renderer.shadowMap.enabled = false;
    renderer.shadowMap.needsUpdate = false;
    lighting.contextRestored();
    lighting.beforeRender(renderer, kit.camera);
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
      assert.equal(kit.threeScene.scene.environment, kit.generators[0].targets[0].texture);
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
          const environment = objects(kit.generators[0].calls[0].scene, (o) => o.isMesh)[0];
          for (const uniform of Object.values(environment.material.uniforms)) values.push(...(uniform.value.isVector3 ? uniform.value.toArray() : [uniform.value]));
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

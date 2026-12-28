// LampBudget (sh3djs/src/three/LampBudget.ts: the lamp candidates and the slots of a frame; the lighting plan, Task 3, step 2), against the lighting design,
// docs/superpowers/specs/2026-12-21-lighting-design.md, section 6 (cited S6: a HomeLight with power > 0 on a viewable and visible level is a candidate, at the mean of its sources' points
// (x - 0.5, z - 0.5, 0.5 - y) transformed by ModelManager.getPieceOfFurnitureNormalizedModelTransformation(light, null), as PhotoRenderer.java:1420-1449; a light with no source but
// light-source material names at its bounds' centre; the colour the mean of its sources' times the light colour / 0xD0; the intensity 120 000 (BI-1; 80 000 before) × power² × sources; Low 0, Medium 4,
// High 8 slots; the candidates whose 600 cm sphere meets the frustum, nearest first) and section 6 as amended by the controller's ruling after Task 2's review (the intensities
// times 1.9 / SkyModel.exposureAt(SkyModel.EXPOSURE_FROM): the night's exposure the spec's powers were sized for, over the one the adaptive exposure holds at night), and the plan's
// Review Focus 5 (a lamp on a hidden level does not light).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray } from '../support/core.mjs';

const page = loadCore({ three: true });
const { Three, LampBudget, RoomTags, SkyModel, Home, Room, Level, HomeLight, HomeFurnitureGroup, LightSource, CatalogLight } = page;

const close = (actual, expected, message, epsilon = 1e-4) => assert.ok(Math.abs(actual - expected) < epsilon, `${message}: ${actual} != ${expected}`);

/** A lamp 100 × 50 × 80 cm at (x, y), elevation 0, power `power`, with `sources` (LightSource arguments) and light-source material names `names`. */
function lampOf({ x = 0, y = 0, power = 0.5, sources = [[0.5, 0.5, 1, 0xFFFFFF]], names = [] } = {}) {
  const light = new HomeLight(new CatalogLight(null, 'Lamp', null, null, null, null, null, null, null, null, 100, 50, 80, 0, false, true, pageArray(page, []), null, null, false, null,
    null, true, true, true, true, null, null, null));
  light.setLightSources(pageArray(page, sources.map(([sx, sy, sz, color]) => new LightSource(sx, sy, sz, color))));
  light.setLightSourceMaterialNames(pageArray(page, names));
  light.setX(x);
  light.setY(y);
  light.setPower(power);
  return light;
}

/** A camera at `eye` looking toward -z, with a 90 degree field of view, its matrices as HTMLCanvas3D sets them. */
function cameraAt(eye = [0, 0, 0]) {
  const camera = new Three.PerspectiveCamera(90, 1, 1, 10000);
  camera.position.set(eye[0], eye[1], eye[2]);
  camera.updateMatrixWorld(true);
  camera.updateProjectionMatrix();
  return camera;
}

test('S6, S8: the slots (Low 0, Medium 4, High 8), the intensity of a lamp of power 1 (120 000: BI-1, the owner\'s decision of 2026-12-22; was 80 000), the reach (600 cm), and the scale of the ruling: 1.9 / the exposure at 10 degrees', () => {
  assert.deepEqual({ ...LampBudget.SLOTS }, { low: 0, medium: 4, high: 8 });
  // BI-1 (the owner's decision of 2026-12-22): 120000, was 80000
  assert.equal(LampBudget.LAMP_INTENSITY, 120000);
  assert.equal(LampBudget.REACH, 600);
  assert.equal(LampBudget.SIZED_EXPOSURE, 1.9);
  assert.equal(LampBudget.POWER_SCALE, 1.9 / SkyModel.exposureAt(SkyModel.EXPOSURE_FROM));
  assert.ok(LampBudget.POWER_SCALE > 0.3 && LampBudget.POWER_SCALE < 0.45, `${LampBudget.POWER_SCALE}`);
  // the night holds the exposure of 10 degrees: a white surface 150 cm from a lamp of power 0.5 at night is lit as section 6 sized it at exposure 1.9, 0.28 of white before it (0.42 since BI-1, the owner's decision of 2026-12-22: the lamp is 1.5 times brighter)
  const night = SkyModel.at(-20).exposure;
  assert.equal(night, SkyModel.exposureAt(SkyModel.EXPOSURE_FROM));
  const radiance = LampBudget.LAMP_INTENSITY * 0.25 * LampBudget.POWER_SCALE / (150 * 150) / Math.PI;
  // BI-1 (the owner's decision of 2026-12-22): 0.42442 (1.5 x 0.28294), was 0.2829
  close(radiance * night, 0.42442 * 1.9, 'the exposed radiance of a white surface 1.5 m away');
  // Three.js 0.187's Neutral (tonemapping_pars_fragment): minus 0.04 when the smallest channel is at least 0.08, no compression under 0.76; then the sRGB curve: about 227 (186 before BI-1)
  const neutral = radiance * night - 0.04;
  const shown = Math.round(255 * (1.055 * Math.pow(neutral, 1 / 2.4) - 0.055));
  // BI-1 (the owner's decision of 2026-12-22): 227, was 186 (the lamp is 1.5 times brighter; 0.766 is just above 0.76, where the compression is under a thousandth)
  assert.ok(Math.abs(shown - 227) <= 1, `${shown}`);
});

test('S6, Review Focus 5: lampsOf takes the lights of power above 0 on no level or on a viewable and visible one, visible, a group\'s included', () => {
  const home = new Home();
  const level = new Level('1', 0, 12, 250);
  const hidden = new Level('2', 250, 12, 250);
  home.addLevel(level);
  home.addLevel(hidden);
  const on = lampOf({ x: 100 });
  const off = lampOf({ x: 200, power: 0 });
  const upstairs = lampOf({ x: 300 });
  const invisible = lampOf({ x: 400 });
  const grouped = lampOf({ x: 500 });
  const noLevel = lampOf({ x: 600 });
  for (const light of [on, off, upstairs, invisible, noLevel]) {
    home.addPieceOfFurniture(light);
  }
  // after addPieceOfFurniture, which gives a piece the selected level
  on.setLevel(level);
  off.setLevel(level);
  upstairs.setLevel(hidden);
  invisible.setLevel(level);
  invisible.setVisible(false);
  const group = new HomeFurnitureGroup(pageArray(page, [grouped]), 'g');
  home.addPieceOfFurniture(group);
  group.setLevel(level);
  hidden.setViewable(false);
  assert.deepEqual([...LampBudget.lampsOf(home, 0xD0D0D0).map((lamp) => lamp.light)], [on, noLevel, grouped]);
  // the level viewable again but not visible (above the selected level)
  hidden.setViewable(true);
  assert.ok(LampBudget.lampsOf(home, 0xD0D0D0).some((lamp) => lamp.light === upstairs) === hidden.isViewableAndVisible());
  hidden.setVisible(false);
  assert.ok(!LampBudget.lampsOf(home, 0xD0D0D0).some((lamp) => lamp.light === upstairs));
});

test('S6: a lamp of two sources sits at their mean, with intensity 120 000 (BI-1; was 80 000) × power² × 2 (× the scale), the mean of their colours; the light colour 0xD0D0D0 leaves the colours as they are', () => {
  const home = new Home();
  const light = lampOf({ x: 300, y: 200, power: 0.6, sources: [[0.25, 0.5, 1, 0xFF0000], [0.75, 0.5, 1, 0x0000FF]] });
  light.setElevation(100);
  const level = new Level('1', 50, 12, 250);
  home.addLevel(level);
  home.addPieceOfFurniture(light);
  light.setLevel(level);
  const [lamp] = LampBudget.lampsOf(home, 0xD0D0D0);
  // (x - 0.5, z - 0.5, 0.5 - y) of each source: (-0.25, 0.5, 0) and (0.25, 0.5, 0), times (100, 80, 50), at (300, 50 + 100 + 40, 200): the top of the lamp, its middle
  [300, 230, 200].forEach((v, i) => close(lamp.position[i], v, `position ${i}`));
  // BI-1 (the owner's decision of 2026-12-22): 120000, was 80000
  close(lamp.intensity, 120000 * 0.36 * 2 * LampBudget.POWER_SCALE, 'intensity (the power is a float)', 0.01);
  assert.deepEqual([...lamp.color], [0.5, 0, 0.5]);
  assert.equal(lamp.tag, RoomTags.OUTDOORS, 'no tagger');
  // a light colour of 0x6868D0: the red and green halved
  const [tinted] = LampBudget.lampsOf(home, 0x6868D0);
  assert.deepEqual([...tinted.color], [0.25, 0, 0.5]);
  // turned by 90 degrees: the sources along the depth
  light.setAngle(Math.PI / 2);
  const [turned] = LampBudget.lampsOf(home, 0xD0D0D0);
  [300, 230, 200].forEach((v, i) => close(turned.position[i], v, `turned position ${i}`));
  light.setLightSources(pageArray(page, [new LightSource(0.25, 0.5, 1, 0xFFFFFF)]));
  const [one] = LampBudget.lampsOf(home, 0xD0D0D0);
  close(one.position[2], 175, 'the source 25 cm toward the lamp\'s side, turned toward y');
});

test('S6: a light with no source but light-source material names sits at its bounds\' centre, one white source; with neither it is no lamp; with a tagger, the room under it', () => {
  const home = new Home();
  const named = lampOf({ x: 50, y: 60, power: 0.5, sources: [], names: [null, 'bulb'] });
  named.setElevation(20);
  const none = lampOf({ x: 50, y: 60, sources: [], names: [null] });
  home.addPieceOfFurniture(named);
  home.addPieceOfFurniture(none);
  const room = new Room([[0, 0], [100, 0], [100, 100], [0, 100]]);
  home.addRoom(room);
  const lamps = LampBudget.lampsOf(home, 0xD0D0D0, new RoomTags.Tagger(home));
  assert.equal(lamps.length, 1);
  assert.deepEqual([...lamps[0].position], [50, 60, 60]);
  assert.deepEqual([...lamps[0].color], [1, 1, 1]);
  // BI-1 (the owner's decision of 2026-12-22): 120000, was 80000
  close(lamps[0].intensity, 120000 * 0.25 * LampBudget.POWER_SCALE, 'one source');
  assert.equal(lamps[0].tag, 0);
});

/** Lamp records along -z, at the distances `distances`, in that order. */
const row = (distances) => distances.map((d, i) => ({ light: null, position: [0, 0, -d], color: [1, 1, 1], intensity: 1, tag: i }));

test('S6: choose: 10 lamps in a row in view and 4 slots give the 4 nearest; a nearer lamp behind the camera beyond 600 cm is skipped, one within 600 cm is not', () => {
  const lamps = row([1000, 900, 800, 700, 600, 500, 400, 300, 200, 100]);
  assert.deepEqual([...LampBudget.choose(lamps, 4, cameraAt()).map((lamp) => lamp.tag)], [9, 8, 7, 6]);
  // behind the camera (z > 0): 650 cm away, nearer than the 4th lamp in view
  const behind = { light: null, position: [0, 0, 650], color: [1, 1, 1], intensity: 1, tag: 'behind' };
  const far = row([700, 800, 900, 1000, 1100]);
  assert.deepEqual([...LampBudget.choose([behind, ...far], 4, cameraAt()).map((lamp) => lamp.tag)], [0, 1, 2, 3]);
  const near = { ...behind, position: [0, 0, 550], tag: 'near' };
  assert.deepEqual([...LampBudget.choose([near, ...far], 4, cameraAt()).map((lamp) => lamp.tag)], ['near', 0, 1, 2]);
  // a camera elsewhere: the frustum and the distances follow it
  assert.deepEqual([...LampBudget.choose(lamps, 2, cameraAt([0, 0, -650])).map((lamp) => lamp.tag)], [3, 4], 'the lamps at 700 and 600: 50 cm away each, the earlier first');
});

test('choose: lamps that all fit in the slots keep them in the home\'s order wherever the camera is, one behind it included, and leave null in the rest: what they light together never depends on the view', () => {
  const lamps = [...row([300, 100, 200]), { light: null, position: [0, 0, 5000], color: [1, 1, 1], intensity: 1, tag: 'behind' }];
  const tags = (slots, camera) => [...LampBudget.choose(lamps, slots, camera).map((lamp) => (lamp === null ? null : lamp.tag))];
  assert.deepEqual(tags(8, cameraAt()), [0, 1, 2, 'behind', null, null, null, null]);
  assert.deepEqual(tags(8, cameraAt([0, 0, -650])), tags(8, cameraAt()));
  assert.deepEqual(tags(4, cameraAt()), [0, 1, 2, 'behind']);
});

test('castingSlots: 2, 4 or 8 slots that cast, the fewest that hold the lamps, no more than the graphics card has textures and varyings for, 2 at least', () => {
  const roomy = { maxTextures: 32, maxVaryings: 30 };
  assert.deepEqual([0, 1, 2, 3, 4, 5, 8, 20].map((lamps) => LampBudget.castingSlots(lamps, roomy)), [2, 2, 2, 4, 4, 8, 8, 8]);
  assert.equal(LampBudget.castingSlots(8, { maxTextures: 16, maxVaryings: 30 }), 8);
  assert.equal(LampBudget.castingSlots(8, { maxTextures: 15, maxVaryings: 30 }), 4);
  assert.equal(LampBudget.castingSlots(8, { maxTextures: 32, maxVaryings: 14 }), 4);
  assert.equal(LampBudget.castingSlots(8, { maxTextures: 8, maxVaryings: 8 }), 2);
});

test('S6: choose: 0 slots none; the same input gives the same order', () => {
  const lamps = row([300, 100, 200]);
  assert.deepEqual([...LampBudget.choose(lamps, 0, cameraAt())], []);
  const ties = row([300, 300, 300, 300]);
  const first = [...LampBudget.choose(ties, 2, cameraAt()).map((lamp) => lamp.tag)];
  assert.deepEqual(first, [0, 1]);
  assert.deepEqual([...LampBudget.choose(ties, 2, cameraAt()).map((lamp) => lamp.tag)], first);
  assert.deepEqual([...LampBudget.choose([], 4, cameraAt())], [null, null, null, null]);
});

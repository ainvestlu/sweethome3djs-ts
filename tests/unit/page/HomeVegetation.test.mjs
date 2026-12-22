// HomeVegetation (sh3djs/src/three/HomeVegetation.ts: the generated plants of a home's 3D view; the vegetation plan, Task 2), against the vegetation design,
// docs/superpowers/specs/2026-12-22-vegetation-design.md: section 4.1 (the geometries, the instance tints and the flower heads' colours by the patch's hash), section 5
// (S5: one InstancedMesh per geometry, instance matrices T(x, 0, y) . Ry(-angle) . S(height), a MeshStandardMaterial per side with the outdoor room-tag patch, bushes and
// trees cast and every plant receives at Medium and High, the casting meshes keep the ShadowRegion layer, the boxes of the casters for the sun's fit, the updates: a
// change of the setting or the quality at the next frame, the footprint, the ground and the compass at most every 300 ms and once 300 ms after the last change, nothing
// made again for an unchanged layout) and the controller's rulings V10 (the caster widths are VegetationModels.HALF_WIDTH; the bounding sphere of each instanced mesh),
// V11 (the clock and the timer are seams), V21 (the home's walls, rooms and pieces are listened to, a hidden level's too) and T1-F (a flower's patch picks its head colour).
// The drawing runs in Node with Three.js's real classes and no renderer: what the meshes hold is read from them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray } from '../support/core.mjs';

const page = loadCore({ three: true });
const { Three, Home, Wall, Room, Level, HomeTexture, CatalogTexture, URLContent, HomePieceOfFurniture, CatalogPieceOfFurniture, HomeVegetation, VegetationLayout, VegetationModels, ThreeMaterials,
  ThreeTextures, SkyModel, ShadowRegion } = page;
const SEED = 1;
const GREEN = 0x40A040;

/** The plants the layout makes for the home, as the vegetation asks for them. */
const planOf = (home, density = 'normal', quality = 'medium', seed = SEED) => VegetationLayout.plan(JSON.parse(JSON.stringify(VegetationLayout.inputOf(home))), seed, density, quality);
const close = (actual, expected, message, epsilon = 1e-4) => assert.ok(Math.abs(actual - expected) < epsilon, `${message}: ${actual} != ${expected}`);
const pieceOf = (x, y) => {
  const piece = new HomePieceOfFurniture(new CatalogPieceOfFurniture(null, 'Sofa', null, null, null, null, null, null, null, null, 100, 60, 80, 0, false, true, null, null, false, null, null,
    true, true, true, true, null, null, null, null));
  piece.setX(x);
  piece.setY(y);
  return piece;
};

/**
 * A home on a green ground with the setting `property`, its vegetation, materials and a repaint counter; a clock and timers run by hand (the seams of HomeVegetation).
 * `restore` puts the seams back.
 */
function setup({ property = `normal ${SEED}`, prepare = () => {}, catalog = null } = {}) {
  const home = new Home();
  home.getEnvironment().setGroundColor(GREEN);
  if (property !== null) home.setProperty(VegetationLayout.PROPERTY, property);
  prepare(home);
  const clock = { now: 10000, timers: [] };
  const saved = { now: HomeVegetation.now, schedule: HomeVegetation.schedule, cancel: HomeVegetation.cancel };
  HomeVegetation.now = () => clock.now;
  HomeVegetation.schedule = (callback, delay) => { clock.timers.push({ callback, delay }); return clock.timers.length; };
  HomeVegetation.cancel = (handle) => { clock.timers[handle - 1].cancelled = true; };
  const vegetation = new HomeVegetation(home, catalog);
  const materials = new ThreeMaterials(new ThreeTextures(() => {}));
  const repaints = { count: 0 };
  vegetation.setMaterials(materials, () => { repaints.count++; });
  const restore = () => Object.assign(HomeVegetation, saved);
  /** Runs the timers that are due (not cancelled, not run) and returns how many ran. */
  const runTimers = () => { const run = clock.timers.filter((t) => !t.cancelled && !t.ran); run.forEach((t) => { t.ran = true; t.callback(); }); return run.length; };
  return { home, vegetation, materials, clock, repaints, restore, runTimers };
}
const meshesOf = (vegetation) => vegetation.group.children.slice();
/** The instanced mesh drawing the geometry `name`, or undefined. */
const meshOf = (vegetation, name) => meshesOf(vegetation).find((m) => m.geometry === VegetationModels.geometry(name));

test('S5, S3.2: with normal on green ground the group holds one InstancedMesh for each geometry that has instances, each with a count equal to the placements, the conifers the trees of variant below 0.3', () => {
  const kit = setup();
  try {
    const { home, vegetation } = kit;
    assert.equal(vegetation.update('medium', true), true, 'the first frame makes the meshes');
    const plan = planOf(home);
    const of = (kind) => plan.filter((p) => p.kind === kind);
    const conifers = of('tree').filter((p) => p.variant < VegetationLayout.CONIFER_BELOW);
    assert.ok(of('tuft').length > 0 && of('flower').length > 0 && of('bush').length > 0 && conifers.length > 0 && of('tree').length > conifers.length, 'seed 1 holds every kind');
    assert.ok(meshesOf(vegetation).every((m) => m instanceof Three.InstancedMesh));
    assert.equal(meshesOf(vegetation).length, 6);
    assert.equal(meshOf(vegetation, 'tuft').count, of('tuft').length);
    assert.equal(meshOf(vegetation, 'flowerStems').count, of('flower').length);
    assert.equal(meshOf(vegetation, 'flowerHeads').count, of('flower').length);
    assert.equal(meshOf(vegetation, 'bush').count, of('bush').length);
    assert.equal(meshOf(vegetation, 'conifer').count, conifers.length);
    assert.equal(meshOf(vegetation, 'broadleaf').count, of('tree').length - conifers.length);
    const info = vegetation.getInfo();
    assert.deepEqual({ ...info, layoutMs: 0 }, { tufts: of('tuft').length, flowers: of('flower').length, bushes: of('bush').length, trees: of('tree').length, models: 'procedural', layouts: 1, rebuilds: 1, layoutMs: 0 });
    // a few matrices checked exactly: T(x, 0, y) . Ry(-angle) . S(height)
    for (const [name, placement] of [['tuft', of('tuft')[0]], ['bush', of('bush')[0]], ['flowerStems', of('flower')[2]], ['flowerHeads', of('flower')[2]], ['conifer', conifers[0]]]) {
      const mesh = meshOf(vegetation, name);
      const kind = name === 'flowerStems' || name === 'flowerHeads' ? 'flower' : name === 'conifer' ? 'tree' : name;
      const list = kind === 'tree' ? conifers : of(kind);
      const index = list.indexOf(placement);
      const expected = new Three.Matrix4().makeTranslation(placement.x, 0, placement.y)
        .multiply(new Three.Matrix4().makeRotationY(-placement.angle)).multiply(new Three.Matrix4().makeScale(placement.height, placement.height, placement.height));
      const actual = new Three.Matrix4();
      mesh.getMatrixAt(index, actual);
      expected.elements.forEach((v, i) => close(actual.elements[i], v, `${name} element ${i}`, 1e-3));
      // the colour of the instance: the tint's brightness, or a flower head's patch colour
      const color = new Three.Color();
      mesh.getColorAt(index, color);
      const want = name === 'flowerHeads' ? SkyModel.linearColor(VegetationModels.HEAD_COLORS[Math.floor(placement.patch * 4)]) : (() => { const t = VegetationModels.tintOf(placement.tint); return [t, t, t]; })();
      [color.r, color.g, color.b].forEach((v, c) => close(v, want[c], `${name} colour ${c}`, 1e-5));
    }
    // the group's world matrices are made (the scene's are updated by hand), the bounding sphere holds the instances (ruling V10)
    for (const mesh of meshesOf(vegetation)) {
      assert.ok(mesh.boundingSphere !== null && mesh.boundingSphere.radius > 0, 'a bounding sphere');
    }
    const tuft = meshOf(vegetation, 'tuft');
    const first = of('tuft')[0];
    assert.ok(tuft.boundingSphere.distanceToPoint(new Three.Vector3(first.x, first.height / 2, first.y)) <= 0, 'an instance inside the sphere');
    assert.ok(tuft.boundingSphere.radius > 500, 'the sphere of the instances, not of one tuft');
  } finally {
    kit.vegetation.dispose();
    kit.restore();
  }
});

test('T1-F, S4.1: a flower head takes the HEAD_COLORS entry its patch value picks, floor(patch x 4): 0.1 white, 0.3 yellow, 0.6 violet, 0.99 red', () => {
  const kit = setup();
  const plan = VegetationLayout.plan;
  try {
    const flower = (patch) => ({ kind: 'flower', x: patch * 100, y: 0, height: 30, angle: 0, variant: 0, tint: 0.5, patch });
    VegetationLayout.plan = () => [0.1, 0.3, 0.6, 0.99].map(flower);
    kit.vegetation.update('medium', false);
    const heads = meshOf(kit.vegetation, 'flowerHeads');
    assert.equal(heads.count, 4);
    [0, 1, 2, 3].forEach((i) => {
      const color = new Three.Color();
      heads.getColorAt(i, color);
      const want = SkyModel.linearColor(VegetationModels.HEAD_COLORS[i]);
      [color.r, color.g, color.b].forEach((v, c) => close(v, want[c], `head ${i} colour ${c}`, 1e-5));
    });
  } finally {
    VegetationLayout.plan = plan;
    kit.vegetation.dispose();
    kit.restore();
  }
});

test('S5: a MeshStandardMaterial per side with vertex colours, roughness 0.9, metalness 0, the room-tag program, the outdoors tag: tufts and flowers double-sided, the others front-sided', () => {
  const kit = setup();
  try {
    kit.vegetation.update('medium', true);
    const sides = new Map();
    for (const name of ['tuft', 'flowerStems', 'flowerHeads', 'bush', 'broadleaf', 'conifer']) {
      const mesh = meshOf(kit.vegetation, name);
      const material = mesh.material;
      assert.ok(material instanceof Three.MeshStandardMaterial, name);
      assert.equal(material.vertexColors, true, name);
      assert.equal(material.roughness, 0.9, name);
      assert.equal(material.metalness, 0, name);
      assert.equal(material.side, ['tuft', 'flowerStems', 'flowerHeads'].includes(name) ? Three.DoubleSide : Three.FrontSide, name);
      assert.equal(material.customProgramCacheKey(), 'standard-room-tag', name);
      const shader = { uniforms: {}, fragmentShader: '#include <common>\n#include <lights_fragment_maps>\n#include <lights_fragment_begin>' };
      material.onBeforeCompile(shader);
      assert.deepEqual([...shader.uniforms.roomTags.value], [-1, -3, -3, -3], `${name} stands outdoors`);
      assert.equal(shader.uniforms.roomCovered.value, 0, name);
      sides.set(material.side, material);
    }
    assert.equal(sides.size, 2, 'two materials');
    assert.equal(meshOf(kit.vegetation, 'tuft').material, meshOf(kit.vegetation, 'flowerStems').material);
    assert.equal(meshOf(kit.vegetation, 'bush').material, meshOf(kit.vegetation, 'conifer').material);
  } finally {
    kit.vegetation.dispose();
    kit.restore();
  }
});

test('S5, V-I: with shadows the bushes and trees cast and every plant receives, tufts and flowers never cast; without shadows nothing casts or receives; the casting meshes keep layer 0 and the ShadowRegion layer', () => {
  const kit = setup();
  try {
    const { vegetation } = kit;
    vegetation.update('medium', true);
    const casters = ['bush', 'broadleaf', 'conifer'];
    for (const name of ['tuft', 'flowerStems', 'flowerHeads', ...casters]) {
      const mesh = meshOf(vegetation, name);
      assert.equal(mesh.castShadow, casters.includes(name), `${name} casts`);
      assert.equal(mesh.receiveShadow, true, `${name} receives`);
      assert.equal(mesh.layers.isEnabled(0), true, `${name} layer 0`);
      assert.equal(mesh.layers.isEnabled(ShadowRegion.LAYER), casters.includes(name), `${name} layer ${ShadowRegion.LAYER}`);
    }
    assert.equal(vegetation.update('medium', false), false, 'the shadows alone make no mesh again');
    for (const mesh of meshesOf(vegetation)) {
      assert.equal(mesh.castShadow, false);
      assert.equal(mesh.receiveShadow, false);
    }
    vegetation.update('medium', true);
    assert.equal(meshOf(vegetation, 'bush').castShadow, true);
  } finally {
    kit.vegetation.dispose();
    kit.restore();
  }
});

test('V10, S5: getCasterBounds holds every bush and tree at its height and its model\'s width (HALF_WIDTH: 0.6 bush, 0.36 broadleaf, 0.32 conifer); null with the plants off, none or on a hard ground', () => {
  const kit = setup();
  try {
    const { home, vegetation } = kit;
    assert.equal(vegetation.getCasterBounds(), null, 'before the first frame');
    vegetation.update('medium', true);
    const plan = planOf(home).filter((p) => p.kind === 'bush' || p.kind === 'tree');
    const lower = [Infinity, 0, Infinity];
    const upper = [-Infinity, 0, -Infinity];
    for (const p of plan) {
      const half = p.kind === 'bush' ? 0.6 : p.variant < VegetationLayout.CONIFER_BELOW ? 0.32 : 0.36;
      assert.deepEqual({ ...VegetationModels.HALF_WIDTH }, { bush: 0.6, broadleaf: 0.36, conifer: 0.32 });
      lower[0] = Math.min(lower[0], p.x - half * p.height);
      lower[2] = Math.min(lower[2], p.y - half * p.height);
      upper[0] = Math.max(upper[0], p.x + half * p.height);
      upper[1] = Math.max(upper[1], p.height);
      upper[2] = Math.max(upper[2], p.y + half * p.height);
    }
    const bounds = vegetation.getCasterBounds();
    [lower[0], 0, lower[2], upper[0], upper[1], upper[2]].forEach((v, i) => close(bounds[i], v, `bounds ${i}`, 1e-9));
    // None
    home.setProperty(VegetationLayout.PROPERTY, `off ${SEED}`);
    vegetation.update('medium', true);
    assert.equal(vegetation.getCasterBounds(), null);
    // a hard ground
    home.setProperty(VegetationLayout.PROPERTY, `normal ${SEED}`);
    home.getEnvironment().setGroundTexture(new HomeTexture(new CatalogTexture('eTeks#gravel', 'Gravel', new URLContent('http://x/g.jpg'), 200, 200, 'X')));
    kit.clock.now += 1000;
    vegetation.update('medium', true);
    assert.equal(vegetation.getCasterBounds(), null);
    assert.equal(vegetation.getInfo().trees + vegetation.getInfo().tufts, 0);
  } finally {
    kit.vegetation.dispose();
    kit.restore();
  }
});

test('V-K: a change of the property is drawn at the next update, of the quality too; an unchanged layout makes nothing again (the same meshes, rebuilds unchanged) and update says false', () => {
  const kit = setup();
  try {
    const { home, vegetation, repaints } = kit;
    assert.equal(vegetation.update('low', true), true);
    const low = vegetation.getInfo();
    assert.equal(low.tufts, planOf(home, 'normal', 'low').filter((p) => p.kind === 'tuft').length);
    const before = meshesOf(vegetation);
    assert.equal(vegetation.update('low', true), false, 'nothing changed');
    assert.deepEqual(meshesOf(vegetation), before, 'the same mesh objects');
    assert.equal(vegetation.getInfo().rebuilds, 1);
    assert.equal(vegetation.getInfo().layouts, 1, 'no layout either');
    // the quality
    assert.equal(vegetation.update('medium', true), true);
    assert.ok(vegetation.getInfo().tufts > low.tufts);
    // the property: Dense has more tufts; a repaint is asked
    const normal = vegetation.getInfo().tufts;
    const asked = repaints.count;
    home.setProperty(VegetationLayout.PROPERTY, `dense ${SEED}`);
    assert.ok(repaints.count > asked, 'the frame is asked');
    assert.equal(vegetation.update('medium', true), true);
    assert.ok(vegetation.getInfo().tufts > normal);
    // another seed, the same density: other places
    const x = meshOf(vegetation, 'tuft').instanceMatrix.array.slice(12, 13)[0];
    home.setProperty(VegetationLayout.PROPERTY, `dense ${SEED + 1}`);
    vegetation.update('medium', true);
    assert.notEqual(meshOf(vegetation, 'tuft').instanceMatrix.array.slice(12, 13)[0], x);
  } finally {
    kit.vegetation.dispose();
    kit.restore();
  }
});

test('V-K, V11: after footprintChanged the layout is computed at most once per 300 ms of the clock and once 300 ms after the last change, the repaint asked then; a layout that places the same plants makes no mesh again', () => {
  const kit = setup();
  try {
    const { vegetation, clock, repaints, runTimers } = kit;
    assert.equal(HomeVegetation.THROTTLE, 300);
    vegetation.update('medium', true);
    const layouts = () => vegetation.getInfo().layouts;
    const meshes = meshesOf(vegetation);
    assert.equal(layouts(), 1);
    // a change 100 ms after the layout: nothing computed, a timer for the 200 ms left
    clock.now += 100;
    vegetation.footprintChanged();
    assert.equal(vegetation.update('medium', true), false);
    assert.equal(layouts(), 1, 'held back');
    assert.deepEqual(clock.timers.map((t) => t.delay), [200]);
    // more changes meanwhile ask no other timer
    clock.now += 50;
    vegetation.footprintChanged();
    vegetation.update('medium', true);
    assert.equal(clock.timers.length, 1);
    // the timer fires: the frame is asked, and the layout is computed once; the same placements: the same meshes
    clock.now += 150;
    const asked = repaints.count;
    assert.equal(runTimers(), 1);
    assert.equal(repaints.count, asked + 1);
    assert.equal(vegetation.update('medium', true), false, 'an unchanged layout');
    assert.equal(layouts(), 2);
    assert.deepEqual(meshesOf(vegetation), meshes);
    assert.equal(vegetation.getInfo().rebuilds, 1);
    // a change when the throttle is over is laid out at the next frame, with no timer
    clock.now += 400;
    vegetation.footprintChanged();
    assert.equal(clock.timers.length, 1, 'no timer');
    vegetation.update('medium', true);
    assert.equal(layouts(), 3);
    // layoutMs is read from the clock
    assert.equal(vegetation.getInfo().layoutMs, 0);
  } finally {
    kit.vegetation.dispose();
    kit.restore();
  }
});

test('V-K: a change of the ground texture or colour, of the compass\'s north or latitude computes the layout again (throttled); a new piece next to the house makes new meshes when it removes plants; update returns true exactly then', () => {
  const kit = setup();
  try {
    const { home, vegetation, clock } = kit;
    vegetation.update('medium', true);
    let layouts = vegetation.getInfo().layouts;
    const next = (change) => {
      clock.now += 1000;
      change();
      const made = vegetation.update('medium', true);
      assert.equal(vegetation.getInfo().layouts, ++layouts);
      return made;
    };
    // the ground colour: a bare ground has no tufts
    assert.equal(next(() => home.getEnvironment().setGroundColor(0xA8553F)), true);
    assert.equal(vegetation.getInfo().tufts, 0);
    assert.equal(next(() => home.getEnvironment().setGroundColor(GREEN)), true);
    assert.ok(vegetation.getInfo().tufts > 0);
    // a texture: hard
    assert.equal(next(() => home.getEnvironment().setGroundTexture(new HomeTexture(new CatalogTexture('eTeks#gravel', 'Gravel', new URLContent('http://x/g.jpg'), 200, 200, 'X')))), true);
    assert.equal(vegetation.getInfo().trees, 0);
    assert.equal(next(() => home.getEnvironment().setGroundTexture(null)), true);
    // the compass: the equator quarter moves with the north direction, and with the latitude's sign
    const before = vegetation.getInfo().trees;
    next(() => home.getCompass().setNorthDirection(Math.fround(Math.PI)));
    next(() => home.getCompass().setLatitude(Math.fround(-0.7)));
    assert.ok(before > 0);
    // a piece of furniture inside a bush's place: the layout is computed, and the plants it covers go
    const tuft = planOf(home).filter((p) => p.kind === 'tuft')[0];
    const piece = pieceOf(tuft.x, tuft.y);
    clock.now += 1000;
    home.addPieceOfFurniture(piece);
    assert.equal(vegetation.update('medium', true), true);
    assert.equal(vegetation.getInfo().layouts, ++layouts);
  } finally {
    kit.vegetation.dispose();
    kit.restore();
  }
});

test('V21: the home\'s walls, rooms and pieces are listened to, a hidden level\'s too: an added or moved one lays the garden out again, one removed too; the listeners go with dispose', () => {
  let level = null;
  const kit = setup({ prepare: (home) => { level = new Level('Upstairs', 250, 12, 250); home.addLevel(level); } });
  try {
    const { home, vegetation, clock, repaints } = kit;
    level.setVisible(false);
    vegetation.update('medium', true);
    let layouts = vegetation.getInfo().layouts;
    const settle = (what, change) => {
      clock.now += 1000;
      const asked = repaints.count;
      change();
      assert.ok(repaints.count > asked, `${what} asks a frame`);
      vegetation.update('medium', true);
      assert.equal(vegetation.getInfo().layouts, ++layouts, what);
    };
    // a wall on the hidden level, then moved, then removed
    const wall = new Wall(0, 0, 600, 0, 20, 250);
    wall.setLevel(level);
    settle('a wall added on a hidden level', () => home.addWall(wall));
    settle('that wall moved', () => wall.setXEnd(900));
    settle('that wall deleted', () => home.deleteWall(wall));
    // a room
    const room = new Room(pageArray(page, [[0, 0], [400, 0], [400, 400], [0, 400]].map((p) => pageArray(page, p))));
    room.setLevel(level);
    settle('a room added', () => home.addRoom(room));
    settle('that room\'s points moved', () => room.setPoint(300, 300, 2));
    settle('that room deleted', () => home.deleteRoom(room));
    // a piece: hidden too
    const piece = pieceOf(100, 100);
    piece.setLevel(level);
    settle('a piece added', () => home.addPieceOfFurniture(piece));
    piece.setVisible(false);
    clock.now += 1000;
    vegetation.update('medium', true);
    layouts = vegetation.getInfo().layouts;
    settle('a hidden piece moved', () => piece.setX(400));
    settle('that piece deleted', () => home.deletePieceOfFurniture(piece));
    // after dispose, nothing asks a frame any more
    vegetation.dispose();
    const asked = repaints.count;
    home.addWall(new Wall(0, 0, 10, 0, 20, 250));
    home.addRoom(new Room(pageArray(page, [[0, 0], [4, 0], [4, 4]].map((p) => pageArray(page, p)))));
    home.setProperty(VegetationLayout.PROPERTY, 'sparse 5');
    home.getEnvironment().setGroundColor(0x112233);
    home.getCompass().setNorthDirection(Math.fround(1));
    assert.equal(repaints.count, asked, 'every listener removed');
  } finally {
    kit.vegetation.dispose();
    kit.restore();
  }
});

test('V21: a piece in a group is listened to, and a piece added to a group; both stop with dispose', () => {
  const kit = setup();
  try {
    const { home, vegetation, repaints } = kit;
    vegetation.update('medium', true);
    const a = pieceOf(100, 100);
    const b = pieceOf(300, 100);
    home.addPieceOfFurniture(a);
    home.addPieceOfFurniture(b);
    const group = new page.HomeFurnitureGroup(pageArray(page, [a, b]), 'Group');
    home.deletePieceOfFurniture(a);
    home.deletePieceOfFurniture(b);
    home.addPieceOfFurniture(group);
    const asked = repaints.count;
    a.setX(150);
    assert.ok(repaints.count > asked, 'a piece of the group');
    const c = pieceOf(500, 100);
    home.addPieceOfFurniture(c);
    home.deletePieceOfFurniture(c);
    home.addPieceOfFurnitureToGroup(c, group, 0);
    const added = repaints.count;
    c.setX(550);
    assert.ok(repaints.count > added, 'a piece added to the group');
    vegetation.dispose();
    const stopped = repaints.count;
    a.setX(170);
    c.setX(570);
    group.setX(group.getX() + 10);
    assert.equal(repaints.count, stopped);
  } finally {
    kit.vegetation.dispose();
    kit.restore();
  }
});

test('S5: off draws nothing: the group is empty and every instance buffer of the previous meshes is disposed; the seed is kept, so turning on again gives the same garden', () => {
  const kit = setup();
  try {
    const { home, vegetation } = kit;
    vegetation.update('medium', true);
    const first = meshesOf(vegetation);
    const disposed = first.map((mesh) => { const state = { count: 0 }; mesh.addEventListener('dispose', () => { state.count++; }); return state; });
    const matrices = first.map((mesh) => Array.from(mesh.instanceMatrix.array));
    home.setProperty(VegetationLayout.PROPERTY, `off ${SEED}`);
    assert.equal(vegetation.update('medium', true), true);
    assert.equal(meshesOf(vegetation).length, 0);
    assert.deepEqual(disposed.map((d) => d.count), first.map(() => 1), 'each mesh disposed once');
    assert.deepEqual({ ...vegetation.getInfo(), layoutMs: 0 }, { tufts: 0, flowers: 0, bushes: 0, trees: 0, models: 'procedural', layouts: 2, rebuilds: 2, layoutMs: 0 });
    // a home with no property at all, and one with a bad value: nothing
    home.setProperty(VegetationLayout.PROPERTY, null);
    assert.equal(vegetation.update('medium', true), false);
    assert.equal(meshesOf(vegetation).length, 0);
    // on again: the same garden
    home.setProperty(VegetationLayout.PROPERTY, `normal ${SEED}`);
    vegetation.update('medium', true);
    assert.deepEqual(meshesOf(vegetation).map((mesh) => Array.from(mesh.instanceMatrix.array)), matrices);
  } finally {
    kit.vegetation.dispose();
    kit.restore();
  }
});

test('dispose: the meshes, the materials and, with the last vegetation alive, the geometries are freed; the group leaves its scene; dispose twice is harmless; a timer asked is cancelled', () => {
  // the seams are the module's: the one set up last is the one whose clock the vegetations run on
  const two = setup();
  const one = setup();
  try {
    one.vegetation.update('medium', true);
    two.vegetation.update('medium', true);
    const geometry = VegetationModels.geometry('tuft');
    const material = meshOf(one.vegetation, 'tuft').material;
    const state = { geometry: 0, material: 0 };
    geometry.addEventListener('dispose', () => { state.geometry++; });
    material.addEventListener('dispose', () => { state.material++; });
    const scene = new Three.Scene();
    scene.add(one.vegetation.group);
    one.clock.now += 100;
    one.vegetation.footprintChanged();
    assert.equal(one.clock.timers.length, 1);
    one.vegetation.dispose();
    one.vegetation.dispose();
    assert.equal(one.clock.timers[0].cancelled, true);
    assert.equal(one.vegetation.group.parent, null);
    assert.equal(scene.children.length, 0);
    assert.equal(state.material, 1, 'its materials');
    assert.equal(state.geometry, 0, 'the other view still draws the geometries');
    assert.equal(VegetationModels.geometry('tuft'), geometry, 'kept');
    two.vegetation.dispose();
    assert.equal(state.geometry, 1, 'freed with the last view');
    assert.notEqual(VegetationModels.geometry('tuft'), geometry, 'made again on demand');
  } finally {
    one.restore();
    two.restore();
  }
});

test('setMaterials: other materials make the meshes again at the next update; before any materials nothing is drawn', () => {
  const kit = setup();
  try {
    const { vegetation, home } = kit;
    const bare = new HomeVegetation(home, null);
    assert.equal(bare.update('medium', true), false, 'no materials yet');
    assert.equal(bare.group.children.length, 0);
    bare.dispose();
    vegetation.update('medium', true);
    const before = meshesOf(vegetation);
    const materials = new ThreeMaterials(new ThreeTextures(() => {}));
    vegetation.setMaterials(materials, () => {});
    assert.equal(meshesOf(vegetation).length, 0);
    assert.equal(vegetation.update('medium', true), true);
    assert.equal(meshesOf(vegetation).length, before.length);
    assert.notEqual(meshesOf(vegetation)[0], before[0]);
    // the same materials again: nothing
    vegetation.setMaterials(materials, () => {});
    assert.equal(vegetation.update('medium', true), false);
  } finally {
    kit.vegetation.dispose();
    kit.restore();
  }
});

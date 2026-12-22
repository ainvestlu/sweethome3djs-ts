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
  ThreeTextures, SkyModel, ShadowRegion, FurnitureCatalog, FurnitureCategory, BranchGroup3D, Shape3D, Appearance3D, IndexedTriangleArray3D } = page;
const SEED = 1;
const GREEN = 0x40A040;

/** The plants the layout makes for the home, as the vegetation asks for them. */
const planOf = (home, density = 'normal', quality = 'medium', seed = SEED, woody = true) => VegetationLayout.plan(JSON.parse(JSON.stringify(VegetationLayout.inputOf(home))), seed, density, quality, woody);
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
function setup({ property = `normal ${SEED} woody`, prepare = () => {}, catalog = null } = {}) {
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
    home.setProperty(VegetationLayout.PROPERTY, `normal ${SEED} woody`);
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
    // the compass: the equator quarter moves with the north direction, and with the latitude's sign; the noon shadows with the latitude itself (ruling FW-4)
    const before = vegetation.getInfo().trees;
    next(() => home.getCompass().setNorthDirection(Math.fround(Math.PI)));
    next(() => home.getCompass().setLatitude(Math.fround(-0.7)));
    next(() => home.getCompass().setLatitude(Math.fround(-0.9)));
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
    home.setProperty(VegetationLayout.PROPERTY, 'sparse 5 woody');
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
    home.setProperty(VegetationLayout.PROPERTY, `normal ${SEED} woody`);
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

// ---- Task 3: the trees and bushes of the Poly Haven catalogue at High (design section 4.2; rulings V8, V15 and V-S of the vegetation plan) ----------------------------------------------

/** A catalogue piece of the vegetation catalogue: `id`, `category`, and its width x depth x height in centimetres. */
const assetPiece = (id, category, width, depth, height) => ({ id, category, width, depth, height });
const catalogPieceOf = ({ id, width, depth, height }) => new CatalogPieceOfFurniture(id, id, null, null, null, null, null, null, null, null, width, depth, height, 0, false, true, null, null, false, null, null,
  true, true, true, true, null, null, null, null);
/** A furniture catalogue holding `specs` (assetPiece values). */
function catalogOf(specs) {
  const catalog = new FurnitureCatalog();
  addTo(catalog, specs);
  return catalog;
}
function addTo(catalog, specs) {
  for (const spec of specs) catalog.add(new FurnitureCategory(spec.category), catalogPieceOf(spec));
}
const TREES = 'Trees';
const BUSHES = 'Shrubs and hedges';
/** Two trees and two bushes that qualify, and one of each that does not, plus a tree of another provider. */
const SPECS = [
  assetPiece('polyhaven#tree_b', TREES, 100, 100, 500), assetPiece('polyhaven#tree_a', TREES, 100, 100, 500), assetPiece('polyhaven#sapling', TREES, 100, 100, 200),
  assetPiece('eTeks#tree', TREES, 100, 100, 500), assetPiece('polyhaven#bush_b', BUSHES, 120, 80, 120), assetPiece('polyhaven#bush_a', BUSHES, 120, 80, 120),
  assetPiece('polyhaven#row', BUSHES, 400, 80, 120), assetPiece('polyhaven#wide', BUSHES, 200, 90, 120),
];
/** The model of the stubs: one triangle pair, x 0..2, y 0..4, z 0..3, with an appearance whose diffuse colour a test can change. */
function boxModel(transparency = null) {
  const appearance = new Appearance3D();
  appearance.setDiffuseColor([0.2, 0.4, 0.6]);
  if (transparency !== null) appearance.setTransparency(transparency);
  // with a transparency (the fix wave's test), a lit shape: normals, so that physical materials make it a MeshStandardMaterial with the room-tag patch
  const geometry = transparency === null ? new IndexedTriangleArray3D([[0, 0, 0], [2, 0, 0], [0, 4, 0], [2, 4, 3]], [0, 1, 2, 1, 3, 2])
    : new IndexedTriangleArray3D([[0, 0, 0], [2, 0, 0], [0, 4, 0], [2, 4, 3]], [0, 1, 2, 1, 3, 2], undefined, undefined, [[0, 0, 1]], [0, 0, 0, 0, 0, 0]);
  const shape = new Shape3D(geometry, appearance);
  const root = new BranchGroup3D();
  root.addChild(shape);
  return { root, appearance };
}
/**
 * Replaces `HomeVegetation.loadModel` by a stub that records each request and keeps its answer for the test to give: `calls` lists `{id, done}`; `answer(id)` gives the model
 * (or null: it failed). `restore` puts the seam back.
 */
function loaderStub() {
  const saved = HomeVegetation.loadModel;
  const calls = [];
  const models = {};
  HomeVegetation.loadModel = (piece, done) => { calls.push({ id: piece.getId(), done }); };
  return {
    calls, models,
    answer(id, fail = false, transparency = null) {
      const call = calls.find((c) => c.id === id);
      const model = fail ? null : boxModel(transparency);
      models[id] = model;
      call.done(model === null ? null : model.root);
    },
    answerAll() { calls.forEach((c) => { if (models[c.id] === undefined) this.answer(c.id); }); },
    restore() { HomeVegetation.loadModel = saved; },
  };
}
const idsOf = (list) => Array.from(list, (p) => p.getId());
const instancedOf = (vegetation) => meshesOf(vegetation).filter((m) => m.geometry !== VegetationModels.geometry('tuft') && !['flowerStems', 'flowerHeads', 'bush', 'broadleaf', 'conifer'].some((n) => m.geometry === VegetationModels.geometry(n)));

test('S4.2, ruling GL-1: assetPieces keeps the polyhaven# trees of 300 cm or more, whatever their width, and the polyhaven# bushes at most 250 wide and at most twice their depth, sorted by id; others stay out', () => {
  const { trees, bushes } = HomeVegetation.assetPieces(catalogOf(SPECS));
  assert.deepEqual(idsOf(trees), ['polyhaven#tree_a', 'polyhaven#tree_b']);
  assert.deepEqual(idsOf(bushes), ['polyhaven#bush_a', 'polyhaven#bush_b']);
  // the limits: a tree of exactly 300, a bush of exactly 250 and of exactly twice its depth stay; a hair under or over goes
  const edge = HomeVegetation.assetPieces(catalogOf([assetPiece('polyhaven#t300', TREES, 50, 50, 300), assetPiece('polyhaven#t400', TREES, 50, 50, 400), assetPiece('polyhaven#t299', TREES, 50, 50, 299.9), assetPiece('polyhaven#b250', BUSHES, 250, 125, 100),
    assetPiece('polyhaven#b251', BUSHES, 250.5, 125, 100), assetPiece('polyhaven#b2x', BUSHES, 160, 80, 100), assetPiece('polyhaven#b2y', BUSHES, 161, 80, 100),
    assetPiece('polyhaven#shrub_tree', 'Plants', 100, 100, 500), assetPiece('polyhaven#bush_in_trees', TREES, 100, 100, 100)]));
  assert.deepEqual(idsOf(edge.trees), ['polyhaven#t300', 'polyhaven#t400']);
  assert.deepEqual(idsOf(edge.bushes), ['polyhaven#b250', 'polyhaven#b2x']);
  // no width cut-off (ruling GL-1, which replaced FW-3's 0.9 x height): a searsia 2.59 x its height wide stays, as a narrow one does
  const crowns = HomeVegetation.assetPieces(catalogOf([assetPiece('polyhaven#c_wide', TREES, 270, 100, 300), assetPiece('polyhaven#c_deep', TREES, 100, 270, 300),
    assetPiece('polyhaven#searsia', TREES, 832.6, 503.4, 321.3), assetPiece('polyhaven#slim', TREES, 100, 100, 300)]));
  assert.deepEqual(idsOf(crowns.trees), ['polyhaven#c_deep', 'polyhaven#c_wide', 'polyhaven#searsia', 'polyhaven#slim']);
  assert.equal(JSON.stringify(HomeVegetation.assetPieces(new FurnitureCatalog())), '{"trees":[],"bushes":[]}');
});

test('AR-1: assetPieces chooses by category, so a piece with the same id in another category (as two catalogues holding it would load it, the generic one first) does not hide the tree or the bush', () => {
  const both = HomeVegetation.assetPieces(catalogOf([assetPiece('polyhaven#shared_tree', 'Poly Haven - Trees', 100, 100, 500), assetPiece('polyhaven#shared_tree', TREES, 100, 100, 500),
    assetPiece('polyhaven#shared_bush', 'Poly Haven - Plants', 100, 100, 100), assetPiece('polyhaven#shared_bush', BUSHES, 100, 100, 100)]));
  assert.deepEqual(idsOf(both.trees), ['polyhaven#shared_tree']);
  assert.deepEqual(idsOf(both.bushes), ['polyhaven#shared_bush']);
  // the other order: the tree's own category first, the generic one after
  const reversed = HomeVegetation.assetPieces(catalogOf([assetPiece('polyhaven#shared_tree', TREES, 100, 100, 500), assetPiece('polyhaven#shared_tree', 'Poly Haven - Trees', 100, 100, 500)]));
  assert.deepEqual(idsOf(reversed.trees), ['polyhaven#shared_tree']);
  // and the generic category alone is not a tree: the ruling is the list's category, which the committed catalogue carries (tests/unit/vegetation-catalog.test.mjs)
  assert.deepEqual(idsOf(HomeVegetation.assetPieces(catalogOf([assetPiece('polyhaven#generic_tree', 'Poly Haven - Trees', 100, 100, 500)])).trees), []);
});

test('S4.2: nothing is loaded at Low or Medium or with the plants off; at High each chosen model is loaded once', () => {
  const loader = loaderStub();
  const kit = setup({ catalog: catalogOf(SPECS) });
  const off = setup({ property: 'off 1', catalog: catalogOf(SPECS) });
  try {
    kit.vegetation.update('low', false);
    kit.vegetation.update('medium', true);
    off.vegetation.update('high', true);
    assert.equal(loader.calls.length, 0);
    kit.vegetation.update('high', true);
    kit.vegetation.update('high', true);
    assert.deepEqual(loader.calls.map((c) => c.id).sort(), ['polyhaven#bush_a', 'polyhaven#bush_b', 'polyhaven#tree_a', 'polyhaven#tree_b']);
    // back to Medium and High again: the models are kept, none is asked twice
    kit.vegetation.update('medium', true);
    kit.vegetation.update('high', true);
    assert.equal(loader.calls.length, 4);
  } finally {
    kit.vegetation.dispose();
    off.vegetation.dispose();
    kit.restore();
    off.restore();
    loader.restore();
  }
});

test('ruling GW-1: a grass-only setting draws tufts and flowers and no bush or tree, and asks for no model of the Poly Haven catalogue even at High; ticking woody draws them and asks', () => {
  const loader = loaderStub();
  const kit = setup({ property: `normal ${SEED}`, catalog: catalogOf(SPECS) });
  try {
    const { home, vegetation } = kit;
    vegetation.update('high', true);
    vegetation.update('high', true);
    assert.equal(loader.calls.length, 0, 'no model asked for');
    const info = vegetation.getInfo();
    assert.equal(info.bushes + info.trees, 0);
    assert.ok(info.tufts > 0 && info.flowers > 0);
    assert.equal(info.models, 'procedural');
    assert.equal(info.tufts, planOf(home, 'normal', 'high', SEED, false).filter((p) => p.kind === 'tuft').length);
    assert.equal(vegetation.getCasterBounds(), null, 'nothing casts');
    home.setProperty(VegetationLayout.PROPERTY, `normal ${SEED} woody`);
    vegetation.update('high', true);
    vegetation.update('high', true);
    assert.equal(loader.calls.length, 4, 'the models are asked for now');
    assert.ok(vegetation.getInfo().trees > 0 && vegetation.getInfo().bushes > 0);
    assert.equal(vegetation.getInfo().tufts, info.tufts, 'the grass did not move');
  } finally {
    kit.vegetation.dispose();
    kit.restore();
    loader.restore();
  }
});

test('S4.2: a kind is procedural until all its models are loaded, then each mesh of a model is an instanced mesh whose instances are the placements floor(variant x count) = that model, at T(x,0,y).Ry(-angle).S(height / piece height) of the model scaled to the piece', () => {
  const loader = loaderStub();
  const kit = setup({ catalog: catalogOf(SPECS) });
  try {
    const { home, vegetation } = kit;
    vegetation.update('high', true);
    assert.equal(vegetation.getInfo().models, 'procedural');
    loader.answer('polyhaven#tree_a');
    loader.answer('polyhaven#bush_a');
    loader.answer('polyhaven#bush_b');
    vegetation.update('high', true);
    assert.equal(vegetation.getInfo().models, 'assets', 'the bushes are the assets, the trees wait for tree_b');
    assert.ok(meshOf(vegetation, 'broadleaf') !== undefined || meshOf(vegetation, 'conifer') !== undefined, 'the trees are still the procedural ones');
    assert.ok(meshOf(vegetation, 'bush') === undefined, 'the bushes are the assets: every one of the kind is there');
    loader.answer('polyhaven#tree_b');
    assert.equal(vegetation.update('high', true), true, 'the models arrive: the meshes are made again');
    const info = vegetation.getInfo();
    assert.equal(info.models, 'assets');
    const plan = planOf(home, 'normal', 'high');
    const trees = plan.filter((p) => p.kind === 'tree');
    const bushes = plan.filter((p) => p.kind === 'bush');
    assert.ok(trees.length > 5 && bushes.length > 5, 'seed 1 holds trees and bushes at High');
    assert.equal(info.trees, trees.length);
    assert.equal(info.bushes, bushes.length);
    assert.ok(meshOf(vegetation, 'bush') === undefined && meshOf(vegetation, 'broadleaf') === undefined && meshOf(vegetation, 'conifer') === undefined, 'no procedural bush or tree');
    assert.ok(meshOf(vegetation, 'tuft') !== undefined && meshOf(vegetation, 'flowerStems') !== undefined, 'tufts and flowers are always procedural');
    const assetMeshes = instancedOf(vegetation);
    assert.equal(assetMeshes.length, 4, 'one instanced mesh for the mesh of each of the four models');
    const groups = { 'polyhaven#tree_a': [], 'polyhaven#tree_b': [], 'polyhaven#bush_a': [], 'polyhaven#bush_b': [] };
    for (const [list, ids] of [[trees, ['polyhaven#tree_a', 'polyhaven#tree_b']], [bushes, ['polyhaven#bush_a', 'polyhaven#bush_b']]]) {
      for (const placement of list) groups[ids[Math.min(1, Math.floor(placement.variant * 2))]].push(placement);
    }
    const counts = Object.values(groups).map((g) => g.length).sort((a, b) => a - b);
    assert.deepEqual(Array.from(assetMeshes, (m) => m.count).sort((a, b) => a - b), counts.filter((c) => c > 0));
    assert.ok(counts.every((c) => c > 0), 'each model has instances at seed 1');
    // the instance matrices: the model's box is 100 x 100 x height of its piece; a point of the geometry goes where the formula says
    const pointOf = (mesh, i, fx, fy, fz) => {
      const geometry = mesh.geometry;
      geometry.computeBoundingBox();
      const b = geometry.boundingBox;
      const matrix = new Three.Matrix4();
      mesh.getMatrixAt(i, matrix);
      return new Three.Vector3(b.min.x + fx * (b.max.x - b.min.x), b.min.y + fy * (b.max.y - b.min.y), b.min.z + fz * (b.max.z - b.min.z)).applyMatrix4(matrix);
    };
    for (const mesh of assetMeshes) {
      const [id, list] = Object.entries(groups).find(([, l]) => l.length === mesh.count && l.length > 0) ?? [];
      assert.ok(id !== undefined);
      const pieceHeight = id.includes('tree') ? 500 : 120;
      const pieceWidth = id.includes('tree') ? 100 : 120;
      const pieceDepth = id.includes('tree') ? 100 : 80;
      list.slice(0, 3).forEach((p, i) => {
        const k = p.height / pieceHeight;
        const bottom = pointOf(mesh, i, 0.5, 0, 0.5);
        const top = pointOf(mesh, i, 0.5, 1, 0.5);
        close(bottom.x, p.x, `${id} base x`, 1e-2); close(bottom.y, 0, `${id} base y`, 1e-2); close(bottom.z, p.y, `${id} base z`, 1e-2);
        close(top.x, p.x, `${id} top x`, 1e-2); close(top.y, p.height, `${id} top y`, 1e-2); close(top.z, p.y, `${id} top z`, 1e-2);
        // a point half a piece width to the +x side of the axis, at mid height: rotated by -angle about y, scaled by k
        const side = pointOf(mesh, i, 1, 0.5, 0.5);
        close(side.x, p.x + (pieceWidth / 2) * k * Math.cos(p.angle), `${id} side x`, 1e-2);
        close(side.z, p.y + (pieceWidth / 2) * k * Math.sin(p.angle), `${id} side z`, 1e-2);
        close(side.y, p.height / 2, `${id} side y`, 1e-2);
        const front = pointOf(mesh, i, 0.5, 0.5, 1);
        close(front.x, p.x - (pieceDepth / 2) * k * Math.sin(p.angle), `${id} front x`, 1e-2);
        close(front.z, p.y + (pieceDepth / 2) * k * Math.cos(p.angle), `${id} front z`, 1e-2);
      });
      assert.ok(mesh.boundingSphere !== null && mesh.boundingSphere.radius > 0, 'a bounding sphere of the instances');
      assert.ok(mesh.layers.isEnabled(ShadowRegion.LAYER), 'a casting asset mesh keeps the shadow region layer');
    }
    // a texture loaded later swaps the pooled material: the instanced mesh takes the source mesh's current one at the next frame
    const first = assetMeshes[0];
    const material = first.material;
    const owner = Object.entries(loader.models).find(([, m]) => m !== null)[1];
    Object.values(loader.models).forEach((m) => m.appearance.setDiffuseColor([0.9, 0.1, 0.1]));
    vegetation.update('high', true);
    assert.notEqual(first.material, material, 'the pooled material changed');
    assert.ok(owner !== undefined);
    const swapped = first.material;
    vegetation.update('high', true);
    assert.equal(first.material, swapped);
    assert.equal(vegetation.update('high', true), false, 'the same plants: nothing made again');
    // back at Medium: the procedural kinds again, the models kept
    vegetation.update('medium', true);
    assert.equal(vegetation.getInfo().models, 'procedural');
    assert.ok(meshOf(vegetation, 'bush') !== undefined);
    assert.equal(loader.calls.length, 4);
  } finally {
    kit.vegetation.dispose();
    kit.restore();
    loader.restore();
  }
});

test('V15, S5: the asset meshes cast and receive as the procedural kinds do (casting with shadows, receiving with shadows), the casting ones keep the ShadowRegion layer, getCasterBounds uses the models\' box width, a rebuild is told by update', () => {
  const loader = loaderStub();
  const kit = setup({ catalog: catalogOf(SPECS) });
  try {
    const { home, vegetation } = kit;
    vegetation.update('high', true);
    const proceduralBounds = vegetation.getCasterBounds();
    loader.answerAll();
    assert.equal(vegetation.update('high', true), true);
    const assetMeshes = instancedOf(vegetation);
    assert.equal(assetMeshes.length, 4);
    for (const mesh of assetMeshes) {
      assert.equal(mesh.castShadow, true);
      assert.equal(mesh.receiveShadow, true);
      assert.ok(mesh.layers.isEnabled(ShadowRegion.LAYER));
    }
    vegetation.update('high', false);
    for (const mesh of assetMeshes) {
      assert.equal(mesh.castShadow, false);
      assert.equal(mesh.receiveShadow, false);
    }
    vegetation.update('high', true);
    for (const mesh of assetMeshes) assert.equal(mesh.castShadow, true);
    // the box: each placement's square of the model's width (the farthest corner of its box from the axis: 50 sqrt 2 of a 100 x 100 x 500 tree, 72.1 of a 120 x 80 x 120 bush), at its height
    const plan = planOf(home, 'normal', 'high').filter((p) => p.kind === 'tree' || p.kind === 'bush');
    const reachOf = (p) => p.height * (p.kind === 'tree' ? Math.sqrt(50 * 50 * 2) / 500 : Math.sqrt(60 * 60 + 40 * 40) / 120);
    const bounds = vegetation.getCasterBounds();
    close(bounds[0], Math.min(...plan.map((p) => p.x - reachOf(p))), 'min x', 1e-2);
    close(bounds[2], Math.min(...plan.map((p) => p.y - reachOf(p))), 'min z', 1e-2);
    close(bounds[3], Math.max(...plan.map((p) => p.x + reachOf(p))), 'max x', 1e-2);
    close(bounds[5], Math.max(...plan.map((p) => p.y + reachOf(p))), 'max z', 1e-2);
    close(bounds[4], Math.max(...plan.map((p) => p.height)), 'max y', 1e-2);
    assert.equal(bounds[1], 0);
    assert.notDeepEqual(bounds, proceduralBounds);
  } finally {
    kit.vegetation.dispose();
    kit.restore();
    loader.restore();
  }
});

test('vegetation fix wave, C1 (ruling FW-1): an asset mesh draws on a clone of its source mesh\'s material, which keeps the room-tag program; a transparent source (leaves) becomes an alpha-tested cut-out that is not transparent and casts; the source\'s own material is left as it is; the clones are freed with the meshes', () => {
  const loader = loaderStub();
  const kit = setup({ catalog: catalogOf(SPECS) });
  try {
    const { vegetation } = kit;
    // the home's view at Medium and High draws physical materials
    kit.materials.setPhysical(true);
    vegetation.update('high', true);
    // the trees have transparent leaves (the asset tree searsia_burchellii's are), the bushes are opaque (lit too, with a transparency of 0)
    loader.answer('polyhaven#tree_a', false, 0.5);
    loader.answer('polyhaven#tree_b', false, 0.5);
    loader.answer('polyhaven#bush_a', false, 0);
    loader.answer('polyhaven#bush_b', false, 0);
    assert.equal(vegetation.update('high', true), true);
    const parts = vegetation.meshes.filter((entry) => entry.source !== null);
    assert.equal(parts.length, 4);
    const disposed = [];
    for (const { mesh, source } of parts) {
      const leaves = source.material.transparent;
      assert.notEqual(mesh.material, source.material, 'a clone, not the pooled material of the model\'s scene');
      assert.equal(mesh.material.type, 'MeshStandardMaterial');
      assert.equal(source.material.type, 'MeshStandardMaterial');
      assert.equal(source.material.customProgramCacheKey(), 'standard-room-tag');
      assert.equal(mesh.material.onBeforeCompile, source.material.onBeforeCompile, 'the room-tag patch (outdoors) is kept');
      assert.equal(mesh.material.customProgramCacheKey(), source.material.customProgramCacheKey());
      assert.equal(mesh.material.transparent, false, 'never in the transparent list');
      assert.equal(mesh.material.alphaTest, leaves ? page.ThreeMaterials.CUTOUT_ALPHA_TEST : source.material.alphaTest, leaves ? 'a cut-out' : 'an opaque part as it was');
      assert.equal(mesh.material.premultipliedAlpha, false);
      assert.equal(mesh.castShadow, true, leaves ? 'a cut-out casts, as ThreeMaterials\' cut-outs do' : 'an opaque part casts');
      mesh.material.addEventListener('dispose', () => disposed.push(mesh.material));
    }
    assert.equal(parts.filter((p) => p.source.material.transparent).length, 2, 'the trees\' sources stay transparent');
    assert.ok(parts.every((p) => p.source.castShadow === !p.source.material.transparent), 'the sources keep what ThreeMaterials gave them');
    // the next frames keep the same clones; a material swapped in the model's scene (a texture loaded) gives a new clone and frees the old one
    const clones = parts.map((p) => p.mesh.material);
    vegetation.update('high', true);
    assert.deepEqual(parts.map((p) => p.mesh.material), clones);
    Object.values(loader.models).forEach((m) => m.appearance.setDiffuseColor([0.9, 0.1, 0.1]));
    vegetation.update('high', true);
    assert.ok(parts.every((p, i) => p.mesh.material !== clones[i]), 'new clones');
    assert.equal(disposed.length, 4, 'the old clones are freed');
    for (const { mesh } of parts) mesh.material.addEventListener('dispose', () => disposed.push(mesh.material));
    // back to Medium: the meshes go and so do their clones
    vegetation.update('medium', true);
    assert.equal(disposed.length, 8);
  } finally {
    kit.vegetation.dispose();
    kit.restore();
    loader.restore();
  }
});

test('S4.2: a model that fails is left out of its kind; a kind with none left is procedural; a model that loads after the layout asked a new frame', () => {
  const loader = loaderStub();
  const kit = setup({ catalog: catalogOf(SPECS) });
  try {
    const { vegetation, repaints } = kit;
    vegetation.update('high', true);
    loader.answer('polyhaven#tree_a', true);
    loader.answer('polyhaven#tree_b');
    loader.answer('polyhaven#bush_a', true);
    loader.answer('polyhaven#bush_b', true);
    assert.equal(vegetation.update('high', true), true);
    assert.equal(vegetation.getInfo().models, 'assets', 'the trees use their one model');
    assert.equal(instancedOf(vegetation).length, 1, 'tree_b alone');
    assert.equal(instancedOf(vegetation)[0].count, vegetation.getInfo().trees, 'every tree is tree_b');
    assert.ok(meshOf(vegetation, 'bush') !== undefined, 'every bush model failed: the procedural bushes');
    assert.equal(meshOf(vegetation, 'broadleaf'), undefined);
  } finally {
    kit.vegetation.dispose();
    kit.restore();
    loader.restore();
  }
  const again = loaderStub();
  const none = setup({ catalog: catalogOf(SPECS) });
  try {
    none.vegetation.update('high', true);
    // a model with no mesh in it is a model that failed too
    again.calls.forEach((c, i) => { if (i === 0) c.done(new BranchGroup3D()); else again.answer(c.id, true); });
    none.vegetation.update('high', true);
    assert.equal(none.vegetation.getInfo().models, 'procedural');
    assert.equal(instancedOf(none.vegetation).length, 0);
  } finally {
    none.vegetation.dispose();
    none.restore();
    again.restore();
  }
});

test('S4.2: a model whose preparation throws ends as failed (left out, with a console warning; a kind with none left is procedural)', () => {
  const loader = loaderStub();
  const kit = setup({ catalog: catalogOf(SPECS) });
  try {
    const { vegetation } = kit;
    vegetation.update('high', true);
    // a degenerate model: the normalization throws inside the loader's callback
    const manager = page.ModelManager.getInstance();
    const normalize = manager.getNormalizedTransformGroup;
    manager.getNormalizedTransformGroup = () => { throw new Error('degenerate model'); };
    const warnings = [];
    const pageConsole = page.console;
    page.console = { warn: (...args) => { warnings.push(args.map(String).join(' ')); } };
    try {
      loader.calls.forEach((c) => { if (c.id === 'polyhaven#tree_a') c.done(boxModel().root); else loader.answer(c.id, true); });
    } finally {
      manager.getNormalizedTransformGroup = normalize;
      page.console = pageConsole;
    }
    // the reason is told on the console, with the piece's id (the vegetation fix wave's ledger)
    assert.deepEqual(warnings, ['Vegetation model polyhaven#tree_a left out: Error: degenerate model']);
    assert.doesNotThrow(() => vegetation.update('high', true));
    assert.equal(vegetation.getInfo().models, 'procedural', 'every model failed or threw: nothing is loading for ever');
    assert.equal(instancedOf(vegetation).length, 0);
    assert.ok(meshOf(vegetation, 'broadleaf') !== undefined, 'the made-in-code trees');
  } finally {
    kit.vegetation.dispose();
    kit.restore();
    loader.restore();
  }
});

test('S4.2, V8: a catalogue read after the view is used once it holds the pieces (the catalogue\'s furniture listener asks a frame); a model that arrives late and one that arrives after dispose or after other materials are ignored', () => {
  const loader = loaderStub();
  const catalog = new FurnitureCatalog();
  const kit = setup({ catalog });
  try {
    const { vegetation, repaints } = kit;
    vegetation.update('high', true);
    assert.equal(loader.calls.length, 0);
    const asked = repaints.count;
    addTo(catalog, SPECS);
    assert.ok(repaints.count > asked, 'a catalogue change asks a frame');
    vegetation.update('high', true);
    assert.equal(loader.calls.length, 4);
    // a model arriving under other materials is dropped: the new ones ask again
    const stale = loader.calls[0];
    vegetation.setMaterials(new ThreeMaterials(new ThreeTextures(() => {})), () => {});
    vegetation.update('high', true);
    assert.equal(loader.calls.length, 8, 'the models are asked again for the new materials');
    stale.done(boxModel().root);
    loader.calls.slice(4).forEach((c) => c.done(boxModel().root));
    assert.equal(vegetation.update('high', true), true);
    assert.equal(vegetation.getInfo().models, 'assets');
  } finally {
    kit.vegetation.dispose();
    kit.restore();
    loader.restore();
  }
  // dispose frees the model scenes and removes the catalogue listener; a late answer does nothing
  const second = loaderStub();
  const catalog2 = catalogOf(SPECS);
  const kit2 = setup({ catalog: catalog2 });
  try {
    kit2.vegetation.update('high', true);
    second.answerAll();
    kit2.vegetation.update('high', true);
    const geometry = instancedOf(kit2.vegetation)[0].geometry;
    let disposed = 0;
    geometry.addEventListener('dispose', () => { disposed++; });
    const late = second.calls[0];
    kit2.vegetation.dispose();
    assert.ok(disposed > 0, 'the model scene freed its geometry');
    late.done(boxModel().root);
    const asked = kit2.repaints.count;
    addTo(catalog2, [assetPiece('polyhaven#tree_z', TREES, 100, 100, 500)]);
    assert.equal(kit2.repaints.count, asked, 'the catalogue listener is gone');
    assert.equal(kit2.vegetation.group.children.length, 0);
  } finally {
    kit2.restore();
    second.restore();
  }
});

test('S4.2: the default loadModel reads a piece\'s model through ModelManager, answers the model root once, and answers null for a piece with no readable model or a model error', () => {
  const manager = page.ModelManager.getInstance();
  const loadModel = manager.loadModel;
  try {
    const answers = [];
    const root = boxModel().root;
    manager.loadModel = (content, observer) => { observer.modelUpdated(root); observer.modelUpdated(boxModel().root); };
    const withModel = new CatalogPieceOfFurniture('polyhaven#x', 'x', null, null, null, null, null, null, null, new URLContent('http://x/m.obj'), 100, 100, 500, 0, false, true, null, null, false, null, null,
      true, true, true, true, null, null, null, null);
    HomeVegetation.loadModel(withModel, (model) => answers.push(model));
    assert.deepEqual(answers, [root], 'the first model only');
    manager.loadModel = (content, observer) => { observer.modelError(new Error('x')); observer.modelUpdated(root); };
    HomeVegetation.loadModel(withModel, (model) => answers.push(model));
    assert.deepEqual(answers, [root, null], 'an error is the answer, once');
    HomeVegetation.loadModel(catalogPieceOf(assetPiece('polyhaven#y', TREES, 100, 100, 500)), (model) => answers.push(model));
    assert.deepEqual(answers, [root, null, null], 'no model content');
  } finally {
    manager.loadModel = loadModel;
  }
});

test('ruling GL-1: treeModel gives a tree the model its variant picks among those whose crown (half the width, over the height, times the tree\'s height) fits its room; none fits: null', () => {
  // widths 0.5, 1.0 and 2.6 x the height: crown ratios 0.25, 0.5 and 1.3
  const models = [{ id: 'narrow', crown: 0.25 }, { id: 'mid', crown: 0.5 }, { id: 'broad', crown: 1.3 }];
  const tree = (height, room, variant) => ({ kind: 'tree', x: 0, y: 0, height, angle: 0, variant, tint: 0.5, patch: 0, room });
  // a small room (0.3 x 1000 = 300 cm): only the narrow one, whatever the variant
  for (const variant of [0, 0.5, 0.99]) assert.equal(HomeVegetation.treeModel(models, tree(1000, 300, variant)), 'narrow');
  // a room of exactly the mid crown: narrow and mid; a large room: any of the three, the variant's choice
  assert.deepEqual([0, 0.6].map((v) => HomeVegetation.treeModel(models, tree(1000, 500, v))), ['narrow', 'mid']);
  assert.deepEqual([0, 0.4, 0.99].map((v) => HomeVegetation.treeModel(models, tree(1000, 5000, v))), ['narrow', 'mid', 'broad']);
  // a room below the narrowest crown: made in code
  assert.equal(HomeVegetation.treeModel(models, tree(1000, 249, 0.5)), null);
  assert.equal(HomeVegetation.treeModel([], tree(1000, 5000, 0.5)), null);
  // stable across two runs, and never a model whose crown exceeds the room, over many seeds
  for (let i = 0; i < 2000; i++) {
    const t = tree(300 + (i * 37) % 400, ((i * 7919) % 1000) * 2, ((i * 104729) % 1000) / 1000);
    const id = HomeVegetation.treeModel(models, t);
    assert.equal(HomeVegetation.treeModel(models, t), id);
    if (id !== null) assert.ok(models.find((m) => m.id === id).crown * t.height <= t.room, id);
    else assert.ok(models.every((m) => m.crown * t.height > t.room));
  }
});

test('ruling GL-1: at High a tree takes the model its room allows: the broad model stands only where its crown fits, narrow ones elsewhere; the same home draws the same trees twice', () => {
  const loader = loaderStub();
  // crown ratios 0.05 (100 wide) and 1.5 (1500 wide) of the height 500; no bush asset
  const catalog = catalogOf([assetPiece('polyhaven#t_narrow', TREES, 50, 50, 500), assetPiece('polyhaven#t_broad', TREES, 1500, 1500, 500)]);
  const kit = setup({ catalog });
  try {
    const { home, vegetation } = kit;
    vegetation.update('high', true);
    loader.answerAll();
    vegetation.update('high', true);
    const trees = planOf(home, 'normal', 'high').filter((p) => p.kind === 'tree');
    const models = [{ id: 'polyhaven#t_broad', crown: 1.5 }, { id: 'polyhaven#t_narrow', crown: 0.05 }];
    const chosen = trees.map((t) => HomeVegetation.treeModel(models, t));
    assert.ok(chosen.includes('polyhaven#t_narrow') && chosen.includes('polyhaven#t_broad'), 'a mix of broad and narrow trees at seed 1');
    assert.ok(trees.every((t, i) => chosen[i] === null || models.find((m) => m.id === chosen[i]).crown * t.height <= t.room), 'no model wider than the room');
    const counts = Array.from(instancedOf(vegetation), (m) => m.count).sort((a, b) => a - b);
    const expected = ['polyhaven#t_narrow', 'polyhaven#t_broad'].map((id) => chosen.filter((c) => c === id).length).filter((n) => n > 0).sort((a, b) => a - b);
    assert.deepEqual(counts, expected);
    const again = Array.from(instancedOf(vegetation), (m) => m.count);
    vegetation.update('high', true);
    assert.deepEqual(Array.from(instancedOf(vegetation), (m) => m.count), again);
  } finally {
    kit.vegetation.dispose();
    kit.restore();
    loader.restore();
  }
});

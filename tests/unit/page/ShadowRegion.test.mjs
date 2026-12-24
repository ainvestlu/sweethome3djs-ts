// ShadowRegion (sh3djs/src/three/ShadowRegion.ts: the part of the sun's shadow map a change reached, drawn again alone; the lighting plan, Task 6, fix round 1: an edit
// at Medium drew the whole map of the 300-wall home again, and the controller asked for remedies that leave the pictures unchanged). A depth map keeps the nearest
// depth of every caster whatever their order, so clearing a rectangle and drawing there every caster that reaches it gives the pixels a drawing of all of it gives:
// tests/e2e/shadow-region.spec.ts compares the two in a browser. Here, with Three.js's own light and render target and no renderer: what is asked of Three.js's shadow
// pass (the light's needsUpdate, the map's scissor, the layer of the casters drawn, the shadow camera's layers), and the rectangle, in pixels.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const page = loadCore({ three: true });
const { Three, ShadowRegion } = page;

/**
 * A sun looking down the z axis from z = 1000 onto the origin, its shadow camera 1000 wide and high, its map 1000 x 1000 pixels: the point (x, y) is at the pixel
 * (x + 500, y + 500). A scene holds the casters; `drawn` does what Three.js's shadow pass does to the light and the map when it draws.
 */
function sunKit(size = 1000) {
  const light = new Three.DirectionalLight();
  light.position.set(0, 0, 1000);
  light.target.position.set(0, 0, 0);
  Object.assign(light.shadow.camera, { left: -500, right: 500, top: 500, bottom: -500, near: 1, far: 2000 });
  light.shadow.camera.updateProjectionMatrix();
  light.shadow.mapSize.set(size, size);
  light.updateMatrixWorld(true);
  light.target.updateMatrixWorld(true);
  const scene = new Three.Group();
  const meshes = {};
  const region = new ShadowRegion();
  const drawn = () => {
    if (light.shadow.map === null) light.shadow.map = new Three.WebGLRenderTarget(size, size);
    light.shadow.needsUpdate = false;
  };
  return { light, scene, meshes, region, drawn, prepare: () => region.prepare(light, meshes) };
}

/** A square of `side` at (x, y) in the plane z = 0, cast by a mesh of `material` added to the kit's scene and meshes. */
function square(kit, x, y, side = 10, material = new Three.MeshStandardMaterial()) {
  const geometry = new Three.BufferGeometry();
  geometry.setAttribute('position', new Three.BufferAttribute(squarePoints(x, y, side), 3));
  const mesh = new Three.Mesh(geometry, material);
  mesh.castShadow = true;
  kit.scene.add(mesh);
  mesh.updateMatrixWorld(true);
  kit.meshes[mesh.id] = mesh;
  return mesh;
}
const squarePoints = (x, y, side) => new Float32Array([x, y, 0, x + side, y, 0, x + side, y + side, 0, x, y, 0, x + side, y + side, 0, x, y + side, 0]);
const LAYER = 31;
const scissor = (map) => [map.scissor.x, map.scissor.y, map.scissor.z, map.scissor.w];

test('Task 6 fix round 1: the first drawing draws all of the map; the light no longer draws its map by itself, only when asked; a drawing asked and not done is all of it again', () => {
  const kit = sunKit();
  square(kit, 100, 100);
  assert.equal(kit.prepare(), 'all');
  assert.equal(kit.light.shadow.autoUpdate, false);
  assert.equal(kit.light.shadow.needsUpdate, true);
  assert.equal(kit.light.shadow.camera.layers.mask, 1 | (1 << ShadowRegion.SHADOW_ONLY_LAYER), 'the shadow camera sees what the view sees, and the meshes of the levels the view hides');
  assert.equal(kit.prepare(), 'all', 'the first drawing did not happen');
  kit.drawn();
  assert.equal(kit.prepare(), 'none', 'drawn, and nothing changed');
  assert.equal(kit.light.shadow.needsUpdate, false, 'the map is not drawn');
  assert.equal(kit.region.getParts(), 0);
});

test('Task 6 fix round 1: a caster moved draws the rectangle its square covered and covers, from its box (fix round 2), 2 pixels around; only the casters that reach it, seen by the shadow camera alone; the next drawing puts it all back', () => {
  const kit = sunKit();
  const moved = square(kit, 100, 100);
  const near = square(kit, 130, 100);
  const far = square(kit, -300, -300);
  kit.prepare();
  kit.drawn();
  moved.position.x = 20;
  moved.updateMatrixWorld(true);
  assert.equal(kit.prepare(), 'part');
  const map = kit.light.shadow.map;
  // a 10 x 10 square from (100, 100), then from (120, 100): x 600 to 630, y 600 to 610, 2 pixels more
  assert.deepEqual(scissor(map), [598, 598, 34, 14]);
  assert.equal(map.scissorTest, true);
  assert.equal(kit.light.shadow.needsUpdate, true);
  assert.ok(moved.layers.isEnabled(LAYER) && near.layers.isEnabled(LAYER), 'the casters in the rectangle');
  assert.ok(!far.layers.isEnabled(LAYER), 'not one away from it');
  assert.ok(moved.layers.isEnabled(0), 'the view still sees it');
  assert.equal(kit.light.shadow.camera.layers.mask >>> 0, 2 ** LAYER, 'the shadow camera sees the casters drawn alone');
  assert.equal(kit.region.getParts(), 1);
  kit.drawn();
  assert.equal(kit.prepare(), 'none');
  assert.equal(map.scissorTest, false);
  assert.ok(!moved.layers.isEnabled(LAYER) && !near.layers.isEnabled(LAYER));
  assert.equal(kit.light.shadow.camera.layers.mask, 1 | (1 << ShadowRegion.SHADOW_ONLY_LAYER));
});

test('Task 6 fix round 2 (re-review I-1): a caster under a sheared world matrix, a node turned inside a piece resized without its proportions, gets a rectangle that holds every pixel it draws', () => {
  const kit = sunKit();
  // a 20 x 20 x 0.2 panel turned 45 degrees about the light's axis, under a parent scaled 4 times in x (2 times in a second case): its corners reach
  // x = +-56.6 (+-28.3), more than the longest column of its world matrix times the sphere around it gives (+-41.2, +-22.4)
  for (const [scale, reach] of [[4, 4 * 20 * Math.SQRT1_2], [2, 2 * 20 * Math.SQRT1_2]]) {
    const parent = new Three.Group();
    parent.scale.set(scale, 1, 1);
    const panel = square(kit, -10, -10, 20);
    panel.geometry.setAttribute('position', new Three.BufferAttribute(new Float32Array([-10, -10, -0.1, 10, -10, -0.1, 10, 10, 0.1, -10, 10, 0.1]), 3));
    panel.rotation.z = Math.PI / 4;
    parent.add(panel);
    parent.updateMatrixWorld(true);
    kit.prepare();
    kit.drawn();
    panel.material.needsUpdate = true;
    assert.equal(kit.prepare(), 'part', `x ${scale}`);
    const [x, y, w, h] = scissor(kit.light.shadow.map);
    assert.ok(x <= 500 - reach && x + w >= 500 + reach, `x ${scale}: the points span ${(500 - reach).toFixed(1)} to ${(500 + reach).toFixed(1)}, the rectangle ${x} to ${x + w}`);
    assert.ok(y <= 500 - 20 * Math.SQRT1_2 && y + h >= 500 + 20 * Math.SQRT1_2, `x ${scale}: in y, ${y} to ${y + h}`);
    // exact for the panel's box: its half width along x is the sum of the turned and scaled half sizes, 2 pixels more
    assert.equal(x, Math.floor(500 - reach) - 2, `x ${scale}: no wider than the box`);
    delete kit.meshes[panel.id];
    kit.prepare();
    kit.drawn();
  }
});

test('Task 6 fix round 1: what a caster\'s depth depends on: its world matrix, its points, its texture coordinates, its index, its draw range, its material, the material\'s version, sides, cutout and visibility, its textures; hidden, by itself or a parent, or casting no more', () => {
  const kit = sunKit();
  const texture = new Three.Texture();
  const material = new Three.MeshStandardMaterial({ map: texture, alphaMap: new Three.Texture() });
  const mesh = square(kit, 100, 100, 10, material);
  mesh.geometry.setAttribute('uv', new Three.BufferAttribute(new Float32Array(12), 2));
  const parent = new Three.Group();
  parent.add(mesh);
  kit.prepare();
  kit.drawn();
  const changes = [
    ['its points changed in place', () => { mesh.geometry.getAttribute('position').needsUpdate = true; }],
    ['other texture coordinates', () => { mesh.geometry.setAttribute('uv', new Three.BufferAttribute(new Float32Array(12), 2)); }],
    ['texture coordinates changed in place', () => { mesh.geometry.getAttribute('uv').needsUpdate = true; }],
    ['an index', () => { mesh.geometry.setIndex([0, 1, 2]); }],
    ['a draw range', () => { mesh.geometry.setDrawRange(0, 3); }],
    ['another material', () => { mesh.material = new Three.MeshStandardMaterial({ map: texture }); }],
    ['the material updated', () => { mesh.material.needsUpdate = true; }],
    ['its side', () => { mesh.material.side = Three.DoubleSide; }],
    ['its shadow side', () => { mesh.material.shadowSide = Three.FrontSide; }],
    ['a cutout', () => { mesh.material.alphaTest = 0.5; }],
    ['the material hidden', () => { mesh.material.visible = false; }],
    ['wireframe', () => { mesh.material.wireframe = true; }],
    ['its colour map loaded', () => { texture.needsUpdate = true; }],
    ['another alpha map', () => { mesh.material.alphaMap = new Three.Texture(); }],
    ['its alpha map loaded', () => { mesh.material.alphaMap.needsUpdate = true; }],
    ['hidden by its parent', () => { parent.visible = false; }],
    ['shown again', () => { parent.visible = true; }],
    ['hidden', () => { mesh.visible = false; }],
    ['shown', () => { mesh.visible = true; }],
    ['casting no more', () => { mesh.castShadow = false; }],
    ['casting again', () => { mesh.castShadow = true; }],
  ];
  for (const [name, change] of changes) {
    change();
    assert.equal(kit.prepare(), 'part', name);
    kit.drawn();
    assert.equal(kit.prepare(), 'none', `${name}, then nothing`);
  }
});

test('Task 6 fix round 1: a caster made again with the same points (new arrays), texture coordinates, material and world matrix draws nothing again, as a wall\'s neighbours when a wall changes; made with other points it draws its rectangle', () => {
  const kit = sunKit();
  const material = new Three.MeshStandardMaterial();
  const first = square(kit, 100, 100, 10, material);
  first.geometry.setAttribute('uv', new Three.BufferAttribute(new Float32Array(12).fill(0.5), 2));
  square(kit, 300, 300, 10, material);
  kit.prepare();
  kit.drawn();
  delete kit.meshes[first.id];
  const again = square(kit, 100, 100, 10, material);
  again.geometry.setAttribute('uv', new Three.BufferAttribute(new Float32Array(12).fill(0.5), 2));
  assert.equal(kit.prepare(), 'none', 'the same shape again');
  kit.drawn();
  delete kit.meshes[again.id];
  const other = square(kit, 100, 100, 10, material);
  other.geometry.setAttribute('uv', new Three.BufferAttribute(new Float32Array(12).fill(0.25), 2));
  assert.equal(kit.prepare(), 'part', 'other texture coordinates');
  kit.drawn();
  delete kit.meshes[other.id];
  const larger = square(kit, 100, 100, 11, material);
  assert.equal(kit.prepare(), 'part', 'other points');
  // the old square's rectangle, 600 to 610, and the larger one's, 600 to 611, 2 pixels more
  assert.deepEqual(scissor(kit.light.shadow.map), [598, 598, 15, 15]);
  kit.drawn();
  const extra = square(kit, 150, 150, 10, material);
  assert.equal(kit.prepare(), 'part', 'one more');
  kit.drawn();
  delete kit.meshes[extra.id];
  assert.equal(kit.prepare(), 'part', 'one less');
  kit.drawn();
  delete kit.meshes[larger.id];
  const unlike = square(kit, 100, 100, 11, new Three.MeshStandardMaterial());
  const like = square(kit, 100, 100, 11, material);
  assert.equal(kit.prepare(), 'part', 'gone and made again with its material, and another made with another material');
  assert.ok(unlike.layers.isEnabled(LAYER) && like.layers.isEnabled(LAYER));
  kit.drawn();
  delete kit.meshes[unlike.id];
  assert.equal(kit.prepare(), 'part', 'the other one gone');
  kit.drawn();
  delete kit.meshes[like.id];
  const triangle = square(kit, 100, 100, 11, material);
  triangle.geometry.setAttribute('position', new Three.BufferAttribute(squarePoints(100, 100, 11).slice(0, 9), 3));
  assert.equal(kit.prepare(), 'part', 'made again with fewer points');
});

test('Task 6 fix round 1: all of the map is drawn when the light or its shadow camera moved, after another map, another size or a lost context, and for a change over half the map; a change out of the map draws nothing', () => {
  const kit = sunKit();
  const mesh = square(kit, 100, 100);
  kit.prepare();
  kit.drawn();
  kit.light.position.set(10, 0, 1000);
  kit.light.updateMatrixWorld(true);
  assert.equal(kit.prepare(), 'all', 'the light moved');
  kit.drawn();
  kit.light.shadow.map = new Three.WebGLRenderTarget(1000, 1000);
  mesh.position.x = 5;
  mesh.updateMatrixWorld(true);
  assert.equal(kit.prepare(), 'all', 'another map');
  kit.drawn();
  kit.light.shadow.mapSize.set(1000, 500);
  assert.equal(kit.prepare(), 'all', 'another height');
  kit.drawn();
  kit.light.shadow.mapSize.set(500, 500);
  assert.equal(kit.prepare(), 'all', 'another width');
  kit.drawn();
  mesh.position.x = 15;
  mesh.updateMatrixWorld(true);
  assert.equal(kit.prepare(), 'part');
  assert.ok(mesh.layers.isEnabled(LAYER));
  kit.region.forget();
  assert.ok(!mesh.layers.isEnabled(LAYER), 'forgotten: the casters of the last part let go (fix round 1, the 50 openings and closings)');
  assert.equal(kit.region.casters, null, 'and what the map held');
  kit.drawn();
  assert.equal(kit.prepare(), 'all', 'forgotten');
  kit.drawn();
  kit.light.shadow.mapSize.set(1000, 1000);
  kit.prepare();
  kit.drawn();
  const large = square(kit, -400, -400, 800);
  assert.equal(kit.prepare(), 'all', 'a caster over most of the map');
  kit.drawn();
  delete kit.meshes[large.id];
  assert.equal(kit.prepare(), 'all', 'gone');
  kit.drawn();
  mesh.position.set(0, 2000, 0);
  mesh.updateMatrixWorld(true);
  assert.equal(kit.prepare(), 'part', 'out of the map: its old place');
  kit.drawn();
  mesh.position.set(0, 2100, 0);
  mesh.updateMatrixWorld(true);
  assert.equal(kit.prepare(), 'none', 'above the map');
  kit.drawn();
  mesh.position.set(2000, 0, 0);
  mesh.updateMatrixWorld(true);
  assert.equal(kit.prepare(), 'part', 'beside the map: its old place was above it, in its columns');
  kit.drawn();
  mesh.position.set(2100, 0, 0);
  mesh.updateMatrixWorld(true);
  assert.equal(kit.prepare(), 'none', 'beside it');
});

test('Task 6 fix round 1: a caster whose positions are of another kind than Three.js\'s plain attribute, or hold no point, covers all of the map: drawn whenever a part is, all of it when it changes; a line draws as a mesh; a material without textures', () => {
  const kit = sunKit();
  const moved = square(kit, 100, 100);
  const odd = square(kit, -300, -300);
  const oddAttribute = { count: 6, array: new Float32Array(18) };
  odd.geometry.setAttribute('position', oddAttribute);
  const empty = square(kit, 300, 300);
  empty.geometry.setAttribute('position', new Three.BufferAttribute(new Float32Array(0), 3));
  const line = new Three.LineSegments(new Three.BufferGeometry(), new Three.LineBasicMaterial());
  line.geometry.setAttribute('position', new Three.BufferAttribute(squarePoints(-200, 200, 10), 3));
  line.castShadow = true;
  kit.meshes[line.id] = line;
  kit.prepare();
  kit.drawn();
  moved.position.x = 20;
  moved.updateMatrixWorld(true);
  assert.equal(kit.prepare(), 'part');
  assert.ok(odd.layers.isEnabled(LAYER) && empty.layers.isEnabled(LAYER), 'without a rectangle, drawn');
  assert.ok(!line.layers.isEnabled(LAYER));
  kit.drawn();
  line.material = new Three.LineBasicMaterial();
  assert.equal(kit.prepare(), 'part', 'a line\'s material');
  kit.drawn();
  delete kit.meshes[odd.id];
  const again = square(kit, -300, -300, 10, odd.material);
  again.geometry.setAttribute('position', oddAttribute);
  assert.equal(kit.prepare(), 'none', 'the same attribute of another kind');
  kit.drawn();
  again.geometry.setAttribute('position', { count: 6, array: new Float32Array(18) });
  assert.equal(kit.prepare(), 'all', 'another attribute of another kind');
});

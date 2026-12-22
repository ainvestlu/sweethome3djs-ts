// VegetationLayout (sh3djs/src/three/VegetationLayout.ts: the setting of a home's generated vegetation and where its plants grow; the vegetation plan, Task 1), against the
// vegetation design, docs/superpowers/specs/2026-12-22-vegetation-design.md (cited S2 to S3.5): the property and its value (S2), the kinds' table (S3.2), the hash and the
// world grid (S3.3), the ground (S3.4) and the bioclimatic rules (S3.5, with ruling V17: bushes keep out of the equator quarter within 600 cm of a wall too), and the
// controller's pre-flight rulings V1 (the stability, fade and sparse tests run at High; Low's caps are tested apart), V2 (sparse's kept set is a subset of normal's, the
// ratio 0.5 +- 0.1), V3 (no rule about the origin), V4 (a patch node's value is hash(seed, 4, 0, i, j), a flower's colour hash(seed, 4, 1) of the nearest 600 cm node) and
// V12 (the hash test uses a fixed sequence).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray } from '../support/core.mjs';

const page = loadCore({ three: true });
const { VegetationLayout, Home, Wall, Room, Level, HomeTexture, CatalogTexture, URLContent, HomePieceOfFurniture, HomeFurnitureGroup, CatalogPieceOfFurniture, HomeDoorOrWindow, CatalogDoorOrWindow } = page;
const { KINDS, DENSITY } = VegetationLayout;
const KIND_LIST = ['tuft', 'flower', 'bush', 'tree'];

/** What a page value looks like in Node: a plain copy. */
const plain = (value) => JSON.parse(JSON.stringify(value));
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const roomOf = (x0, y0, x1, y1) => new Room(pageArray(page, rect(x0, y0, x1, y1).map((p) => pageArray(page, p))));
const pieceOf = (x, y, width = 100, depth = 60) => {
  const piece = new HomePieceOfFurniture(new CatalogPieceOfFurniture(null, 'Sofa', null, null, null, null, null, null, null, null, width, depth, 80, 0, false, true, null, null, false, null, null,
    true, true, true, true, null, null, null, null));
  piece.setX(x);
  piece.setY(y);
  return piece;
};
const textured = (id) => new HomeTexture(new CatalogTexture(id, 'Ground', id === null ? null : new URLContent('http://x/g.jpg'), 200, 200, 'X'));

/** The home of the exclusion tests: a house of 4 walls (1000 x 800), a room and two pieces inside, a piece 300 cm outside the east wall. */
function houseOf() {
  const home = new Home();
  for (const [x0, y0, x1, y1] of [[0, 0, 1000, 0], [1000, 0, 1000, 800], [1000, 800, 0, 800], [0, 800, 0, 0]]) {
    home.addWall(new Wall(x0, y0, x1, y1, 20, 250));
  }
  home.addRoom(roomOf(10, 10, 990, 790));
  home.addPieceOfFurniture(pieceOf(300, 300));
  home.addPieceOfFurniture(pieceOf(700, 500));
  home.addPieceOfFurniture(pieceOf(1300, 400));
  return home;
}

/** An input of the given polygons on green ground whose equator points to +y or wherever `equator` says, with no noon shadow unless `noonShadows` gives some. */
const inputOf = (built, ground = 'green', equator = [0, 1], noonShadows = []) => ({ built, ground, equator, noonShadows });
/** A tree's margin: twice its height plus the widest crown allowed, 0.45 x its height (the vegetation fix wave, ruling FW-3). */
const treeMargin = (height) => 2 * height + 0.45 * height;
const marginOf = (p) => (p.kind === 'tree' ? treeMargin(p.height) : KINDS[p.kind].margin);
const HOUSE = inputOf([rect(0, 0, 1000, 800)]);

/** The distance from (x, y) to the segment a-b, written again here. */
function toSegment(x, y, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const length2 = dx * dx + dy * dy;
  const t = length2 === 0 ? 0 : Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / length2));
  return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy);
}
function contains(polygon, x, y) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}
const distanceToBuilt = (built, x, y) => Math.min(...built.map((p) => Math.min(...p.map((a, i) => toSegment(x, y, a, p[(i + p.length - 1) % p.length])))));
const boxOf = (built) => {
  const points = built.flat();
  return { minX: Math.min(...points.map((p) => p[0])), maxX: Math.max(...points.map((p) => p[0])), minY: Math.min(...points.map((p) => p[1])), maxY: Math.max(...points.map((p) => p[1])) };
};
const distanceToBox = (box, x, y) => Math.hypot(Math.max(box.minX - x, 0, x - box.maxX), Math.max(box.minY - y, 0, y - box.maxY));
const byKind = (placements, kind) => placements.filter((p) => p.kind === kind);
// the plans of these tests have the trees and bushes the rules are about (ruling GW-1): woody on unless a test says otherwise
const planOf = (input, seed, density, quality, woody = true) => plain(VegetationLayout.plan(input, seed, density, quality, woody));

// ----- the setting (S2)

test('S2: a missing, empty or malformed property reads as off with no seed; a good one reads back', () => {
  const home = new Home();
  assert.deepEqual(plain(VegetationLayout.read(home)), { density: 'off', seed: null, woody: false });
  assert.equal(VegetationLayout.PROPERTY, 'sweethome3djs-ts.vegetation');
  for (const bad of ['', 'normal', 'normal 0', 'normal 012', 'normal 2147483648', 'Normal 5', 'normal 5 ', ' normal 5', 'normal  5', 'wild 5', 'normal 5\n', 'normal 5 wood', 'normal 5 woody ', 'normal 5  woody', 'normal 5 Woody', 'normal woody', 'normal 5 woody woody']) {
    home.setProperty(VegetationLayout.PROPERTY, bad);
    assert.deepEqual(plain(VegetationLayout.read(home)), { density: 'off', seed: null, woody: false }, JSON.stringify(bad));
  }
  home.setProperty(VegetationLayout.PROPERTY, 'dense 2147483647');
  assert.deepEqual(plain(VegetationLayout.read(home)), { density: 'dense', seed: 2147483647, woody: false });
  home.setProperty(VegetationLayout.PROPERTY, 'off 7');
  assert.deepEqual(plain(VegetationLayout.read(home)), { density: 'off', seed: 7, woody: false });
});

test('ruling GW-1: the setting has an optional third word `woody`; a home saved before it (`normal 7`) reads as grass and flowers only', () => {
  const home = new Home();
  home.setProperty(VegetationLayout.PROPERTY, 'normal 7');
  assert.deepEqual(plain(VegetationLayout.read(home)), { density: 'normal', seed: 7, woody: false });
  home.setProperty(VegetationLayout.PROPERTY, 'normal 7 woody');
  assert.deepEqual(plain(VegetationLayout.read(home)), { density: 'normal', seed: 7, woody: true });
  home.setProperty(VegetationLayout.PROPERTY, 'off 9 woody');
  assert.deepEqual(plain(VegetationLayout.read(home)), { density: 'off', seed: 9, woody: true });
  assert.equal(VegetationLayout.format({ density: 'dense', seed: 5, woody: true }), 'dense 5 woody');
  assert.equal(VegetationLayout.format({ density: 'dense', seed: 5, woody: false }), 'dense 5');
  assert.equal(VegetationLayout.format({ density: 'dense', seed: null, woody: true }), null);
  for (const woody of [false, true]) {
    VegetationLayout.write(home, { density: 'sparse', seed: 99, woody });
    assert.deepEqual(plain(VegetationLayout.read(home)), { density: 'sparse', seed: 99, woody });
  }
  assert.equal(home.getProperty(VegetationLayout.PROPERTY), 'sparse 99 woody');
});

test('S2: format is "<density> <seed>", null without a seed; write then read gives the setting back and does not mark the home modified', () => {
  assert.equal(VegetationLayout.format({ density: 'normal', seed: 42, woody: false }), 'normal 42');
  assert.equal(VegetationLayout.format({ density: 'normal', seed: null, woody: true }), null);
  const home = new Home();
  assert.equal(home.isModified(), false);
  VegetationLayout.write(home, { density: 'sparse', seed: 99, woody: false });
  assert.equal(home.getProperty(VegetationLayout.PROPERTY), 'sparse 99');
  assert.deepEqual(plain(VegetationLayout.read(home)), { density: 'sparse', seed: 99, woody: false });
  assert.equal(home.isModified(), false);
  VegetationLayout.write(home, { density: 'off', seed: null, woody: false });
  assert.equal(home.getProperty(VegetationLayout.PROPERTY), null, 'no seed: the property is removed');
});

test('S2: newSeed is 1 + floor(random * 2147483646): 1 for 0, 2147483646 just below 1', () => {
  assert.equal(VegetationLayout.newSeed(() => 0), 1);
  assert.equal(VegetationLayout.newSeed(() => 0.9999999999), 2147483646);
  assert.equal(VegetationLayout.newSeed(() => 0.5), 1073741824);
  for (const random of [0, 0.25, 0.75, 0.9999999999999999]) {
    const seed = VegetationLayout.newSeed(() => random);
    assert.ok(seed >= 1 && seed <= 2147483647 && Number.isInteger(seed));
  }
});

// ----- the hash and the patches (S3.3, ruling V4)

test('S3.3, ruling V12: the hash is in [0, 1), the same for the same arguments and different when any one changes (a fixed sequence of 100 tuples)', () => {
  let state = 12345;
  const next = (modulus) => { state = (Math.imul(state, 1103515245) + 12345) >>> 0; return state % modulus; };
  const seen = new Set();
  for (let k = 0; k < 100; k++) {
    const tuple = [1 + next(2147483646), next(5), next(8), next(2000) - 1000, next(2000) - 1000];
    const value = VegetationLayout.hash(...tuple);
    assert.ok(value >= 0 && value < 1);
    assert.equal(VegetationLayout.hash(...tuple), value);
    seen.add(value);
    for (let position = 0; position < 5; position++) {
      const changed = tuple.slice();
      changed[position] += 1;
      assert.notEqual(VegetationLayout.hash(...changed), value, `argument ${position} of ${tuple}`);
    }
  }
  assert.equal(seen.size, 100);
  // the formula of S3.3 written again: Murmur3's fmix32 over seed xor imul(v, 0x9E3779B1) for kind, n, i, j
  const fmix = (h) => { h ^= h >>> 16; h = Math.imul(h, 0x85EBCA6B); h ^= h >>> 13; h = Math.imul(h, 0xC2B2AE35); h ^= h >>> 16; return h; };
  let h = 77;
  for (const v of [2, 3, -4, 9]) { h = fmix(h ^ Math.imul(v, 0x9E3779B1)); }
  assert.equal(VegetationLayout.hash(77, 2, 3, -4, 9), (h >>> 0) / 4294967296);
});

test('S3.2, ruling V4: patchValue equals the node hash(seed, 4, 0, i, j) at a grid node and stays between the four nodes inside a cell', () => {
  const seed = 31337;
  for (const [i, j] of [[0, 0], [3, -2], [-5, 4]]) {
    assert.equal(VegetationLayout.patchValue(seed, i * 600, j * 600), VegetationLayout.hash(seed, 4, 0, i, j));
  }
  for (const [x, y] of [[100, 200], [4000, -3100], [-250, 599], [301, 301]]) {
    const i = Math.floor(x / 600);
    const j = Math.floor(y / 600);
    const nodes = [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]].map(([a, b]) => VegetationLayout.hash(seed, 4, 0, a, b));
    const value = VegetationLayout.patchValue(seed, x, y);
    assert.ok(value >= Math.min(...nodes) - 1e-12 && value <= Math.max(...nodes) + 1e-12, `${x},${y}`);
  }
  // the smoothstep weight: halfway along a cell edge the value is the mean of its two nodes
  const half = VegetationLayout.patchValue(seed, 300, 0);
  assert.ok(Math.abs(half - (VegetationLayout.hash(seed, 4, 0, 0, 0) + VegetationLayout.hash(seed, 4, 0, 1, 0)) / 2) < 1e-12);
  assert.equal(VegetationLayout.PATCH_CELL, 600);
  assert.equal(VegetationLayout.PATCH_THRESHOLD, 0.6);
});

test('S3.2, ruling V4: a flower\'s patch is hash(seed, 4, 1) of the nearest 600 cm node; the other kinds carry 0', () => {
  const placements = planOf(HOUSE, 5, 'normal', 'high');
  const flowers = byKind(placements, 'flower');
  assert.ok(flowers.length > 20);
  for (const f of flowers) {
    assert.equal(f.patch, VegetationLayout.hash(5, 4, 1, Math.round(f.x / 600), Math.round(f.y / 600)));
    assert.ok(VegetationLayout.patchValue(5, f.x, f.y) > 0.6, 'flowers grow in patches only');
  }
  for (const p of placements) {
    if (p.kind !== 'flower') {
      assert.equal(p.patch, 0);
    }
  }
});

// ----- the table (S3.2)

test('S3.2: the table of the kinds, the density factors and the constants', () => {
  assert.deepEqual(plain(KINDS), {
    tuft: { cell: 50, probability: 0.6, margin: 25, extent: 1800, minHeight: 12, maxHeight: 28, caps: { low: 1500, medium: 3000, high: 12000 } },
    flower: { cell: 120, probability: 0.8, margin: 50, extent: 1800, minHeight: 20, maxHeight: 40, caps: { low: 150, medium: 500, high: 1200 } },
    bush: { cell: 300, probability: 0.35, margin: 150, extent: 1400, minHeight: 60, maxHeight: 160, caps: { low: 30, medium: 60, high: 120 } },
    tree: { cell: 700, probability: 0.6, margin: 0, extent: 1400, minHeight: 400, maxHeight: 650, caps: { low: 8, medium: 16, high: 30 } },
  });
  assert.deepEqual(plain(DENSITY), { off: 0, sparse: 0.5, normal: 1, dense: 1.5 });
  assert.deepEqual([VegetationLayout.FADE, VegetationLayout.CONIFER_BELOW, VegetationLayout.ORDER_JITTER, VegetationLayout.INDEX_CELL], [500, 0.3, 300, 500]);
});

// ----- determinism and exclusions (S3.3)

test('S3.3: plan twice on the same input gives equal arrays; another seed another array; placements are numbers in their ranges', () => {
  const a = planOf(HOUSE, 7, 'normal', 'high');
  assert.deepEqual(planOf(HOUSE, 7, 'normal', 'high'), a);
  assert.notDeepEqual(planOf(HOUSE, 8, 'normal', 'high'), a);
  for (const p of a) {
    const info = KINDS[p.kind];
    assert.ok(p.height >= info.minHeight && p.height <= info.maxHeight);
    assert.ok(p.angle >= 0 && p.angle < 2 * Math.PI);
    for (const v of [p.variant, p.tint]) {
      assert.ok(v >= 0 && v < 1);
    }
    assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y));
  }
  // the kinds come in order: tufts, flowers, bushes, trees
  assert.deepEqual([...new Set(a.map((p) => p.kind))], KIND_LIST);
});

test('S3.3: every plant is outside every built polygon, at least its margin from each (25, 50, 150, 2 x height + 0.45 x height, ruling FW-3) and within 1800 / 1400 of B, on a house with a room and pieces', () => {
  const input = plain(VegetationLayout.inputOf(houseOf()));
  assert.ok(input.built.length >= 4 + 1 + 3, 'the walls, the room, the pieces, and what the walls enclose (ruling T1-B)');
  const box = boxOf(input.built);
  assert.equal(box.maxX >= 1350, true, 'the piece outside is in B');
  for (const seed of [1, 2, 3]) {
    const placements = planOf({ ...input, ground: 'green', equator: [0, 1] }, seed, 'dense', 'high');
    for (const kind of KIND_LIST) {
      assert.ok(byKind(placements, kind).length > 0, kind);
    }
    for (const p of placements) {
      const margin = marginOf(p);
      for (const polygon of input.built) {
        assert.equal(contains(polygon, p.x, p.y), false, `${p.kind} inside`);
      }
      assert.ok(distanceToBuilt(input.built, p.x, p.y) >= margin - 1e-9, `${p.kind} at ${p.x},${p.y}`);
      assert.ok(distanceToBox(box, p.x, p.y) <= KINDS[p.kind].extent + 1e-9);
    }
  }
});

test('S3.3: a polygon of one point (a degenerate wall) keeps the margin around that point', () => {
  const input = inputOf([[[0, 0]], [[400, 0], [400, 0]]]);
  const placements = planOf(input, 11, 'dense', 'high');
  assert.ok(placements.length > 0);
  for (const p of placements) {
    const margin = marginOf(p);
    assert.ok(distanceToBuilt(input.built, p.x, p.y) >= margin - 1e-9);
  }
});

// ----- the ground (S3.4)

test('S3.4: groundOf: green for the leafy grass and eTeks grass textures and for a green colour, bare for dry ground and other colours, hard for any other texture', () => {
  const ground = (setup) => { const home = new Home(); setup(home.getEnvironment()); return VegetationLayout.groundOf(home.getEnvironment()); };
  assert.equal(ground((e) => e.setGroundTexture(textured('polyhaven#leafy_grass'))), 'green');
  assert.equal(ground((e) => e.setGroundTexture(textured('eTeks#grass'))), 'green');
  assert.equal(ground((e) => { e.setGroundTexture(null); e.setGroundColor(0x40A040); }), 'green');
  assert.equal(ground((e) => { e.setGroundTexture(null); e.setGroundColor(0xFF40A040); }), 'green', 'the alpha byte is not read');
  assert.equal(ground((e) => e.setGroundTexture(textured('polyhaven#dry_ground_01'))), 'bare');
  assert.equal(ground((e) => { e.setGroundTexture(null); e.setGroundColor(0xA8553F); }), 'bare');
  assert.equal(ground((e) => { e.setGroundTexture(null); e.setGroundColor(0x808080); }), 'bare', 'a grey is not green');
  assert.equal(ground((e) => { e.setGroundTexture(null); e.setGroundColor(0x40A0A0); }), 'bare', 'green equal to blue is not green');
  assert.equal(ground((e) => e.setGroundTexture(textured('polyhaven#gravel_floor'))), 'hard');
  assert.equal(ground((e) => e.setGroundTexture(textured('polyhaven#square_concrete_pavers'))), 'hard');
  assert.equal(ground((e) => e.setGroundTexture(textured(null))), 'hard', 'a texture with no catalogue id');
});

test('ruling GW-1: without woody the plan has no tree and no bush, and its tufts and flowers are those of the woody plan (same seed: the grass does not move)', () => {
  for (const quality of ['low', 'medium', 'high']) {
    for (const seed of [1, 7, 42]) {
      const woody = planOf(HOUSE, seed, 'dense', quality, true);
      const grass = planOf(HOUSE, seed, 'dense', quality, false);
      assert.ok(woody.some((p) => p.kind === 'tree') && woody.some((p) => p.kind === 'bush'), 'the woody plan has both');
      assert.ok(grass.length > 0 && grass.every((p) => p.kind === 'tuft' || p.kind === 'flower'));
      assert.deepEqual(grass, woody.filter((p) => p.kind === 'tuft' || p.kind === 'flower'));
    }
  }
  assert.deepEqual(planOf({ ...HOUSE, ground: 'bare' }, 3, 'dense', 'high', false), [], 'bare ground: no grass, so nothing');
});

test('S3.4: plan on green has the four kinds, on bare only bushes and trees, on hard nothing', () => {
  const kinds = (ground) => [...new Set(planOf({ ...HOUSE, ground }, 3, 'dense', 'high').map((p) => p.kind))];
  assert.deepEqual(kinds('green'), KIND_LIST);
  assert.deepEqual(kinds('bare'), ['bush', 'tree']);
  assert.deepEqual(kinds('hard'), []);
});

// ----- the equator quarter (S3.5)

/** The angle (degrees) between the direction from the centre of B to the plant and `direction`. */
const angleTo = (p, centre, direction) => (Math.acos(((p.x - centre[0]) * direction[0] + (p.y - centre[1]) * direction[1]) / Math.hypot(p.x - centre[0], p.y - centre[1])) * 180) / Math.PI;

test('S3.5: equatorOf is (-sin n, cos n), opposite below the equator', () => {
  const home = new Home();
  const compass = home.getCompass();
  const check = (actual, expected) => assert.ok(Math.abs(actual[0] - expected[0]) < 1e-6 && Math.abs(actual[1] - expected[1]) < 1e-6, `${actual} != ${expected}`);
  compass.setLatitude(Math.fround(40 * Math.PI / 180));
  compass.setNorthDirection(0);
  check(VegetationLayout.equatorOf(compass), [-0, 1]);
  compass.setNorthDirection(Math.PI / 2);
  check(VegetationLayout.equatorOf(compass), [-1, 0]);
  compass.setLatitude(Math.fround(-33 * Math.PI / 180));
  compass.setNorthDirection(0);
  check(VegetationLayout.equatorOf(compass), [0, -1]);
  compass.setLatitude(0);
  check(VegetationLayout.equatorOf(compass), [0, 1]);
});

/** The point of the built polygons nearest to (x, y), written again here. */
function nearestBuilt(built, x, y) {
  let best = null;
  for (const polygon of built) {
    for (let i = 0; i < polygon.length; i++) {
      const a = polygon[(i + polygon.length - 1) % polygon.length];
      const b = polygon[i];
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const length2 = dx * dx + dy * dy;
      const t = length2 === 0 ? 0 : Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / length2));
      const point = [a[0] + t * dx, a[1] + t * dy];
      const distance = Math.hypot(x - point[0], y - point[1]);
      if (best === null || distance < best.distance) best = { point, distance };
    }
  }
  return best;
}

test('S3.5, ruling FW-4: no tree within 45 degrees of the equator direction from the nearest built point, and trees in the other three quarters (latitude 40, -33, north pi/2)', () => {
  const home = houseOf();
  const centre = (() => { const box = boxOf(plain(VegetationLayout.inputOf(home)).built); return [(box.minX + box.maxX) / 2, (box.minY + box.maxY) / 2]; })();
  for (const [latitude, north, direction] of [[40, 0, [0, 1]], [-33, 0, [0, -1]], [40, Math.PI / 2, [-1, 0]]]) {
    home.getCompass().setLatitude(Math.fround(latitude * Math.PI / 180));
    home.getCompass().setNorthDirection(north);
    const input = plain(VegetationLayout.inputOf(home));
    input.equator.forEach((v, k) => assert.ok(Math.abs(v - direction[k]) < 1e-6, `${input.equator}`));
    const quarters = [0, 0, 0, 0];
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      for (const p of byKind(planOf(input, seed, 'dense', 'high'), 'tree')) {
        const nearest = nearestBuilt(input.built, p.x, p.y).point;
        const angle = angleTo(p, nearest, direction);
        assert.ok(angle >= 45 - 1e-9, `tree ${angle} degrees from the equator, seen from its nearest built point`);
        // the other three quarters, seen from the centre: left, right, away
        const side = (p.x - centre[0]) * -direction[1] + (p.y - centre[1]) * direction[0];
        quarters[angleTo(p, centre, direction) > 135 ? 0 : side > 0 ? 1 : 2]++;
      }
    }
    assert.ok(quarters[0] > 0 && quarters[1] > 0 && quarters[2] > 0, `trees in the other three quarters: ${quarters}`);
  }
});

test('S3.5, ruling FW-4: a long south facade (40 x 10 m) keeps trees out of the band in front of it, which the quarter from the centre let in', () => {
  const facade = inputOf([rect(0, 0, 4000, 1000)], 'bare');
  let inFront = 0;
  for (let seed = 1; seed <= 40; seed++) {
    for (const p of byKind(planOf(facade, seed, 'dense', 'high'), 'tree')) {
      // in front of the facade: between its ends, on the equator side
      if (p.y > 1000 && p.x >= 0 && p.x <= 4000) inFront++;
    }
  }
  assert.equal(inFront, 0, 'no tree in front of the south facade');
});

/** The distance between the segments a-b and c-d (0 when they cross). */
function segmentsDistance(a, b, c, d) {
  const cross = (o, p, q) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]);
  const d1 = cross(c, d, a);
  const d2 = cross(c, d, b);
  const d3 = cross(a, b, c);
  const d4 = cross(a, b, d);
  if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) return 0;
  return Math.min(toSegment(a[0], a[1], c, d), toSegment(b[0], b[1], c, d), toSegment(c[0], c[1], a, b), toSegment(d[0], d[1], a, b));
}
/** The distance from the shadow of a plant (the segment from its foot along `shadow` [dx, dy, length per cm of height]) to the built polygons. */
function shadowGap(built, p, shadow) {
  const foot = [p.x, p.y];
  const end = [p.x + shadow[0] * shadow[2] * p.height, p.y + shadow[1] * shadow[2] * p.height];
  let gap = Infinity;
  for (const polygon of built) {
    if (contains(polygon, end[0], end[1])) return 0;
    for (let i = 0; i < polygon.length; i++) {
      gap = Math.min(gap, segmentsDistance(foot, end, polygon[(i + polygon.length - 1) % polygon.length], polygon[i]));
    }
  }
  return gap;
}
/** A home of one built rectangle (a filled room) at a latitude in degrees, north up, on a bare ground (bushes and trees only: the plans are quick). */
function homeAt(latitude, [x0, y0, x1, y1]) {
  const home = new Home();
  home.getEnvironment().setGroundColor(0xA8553F);
  home.addRoom(roomOf(x0, y0, x1, y1));
  home.getCompass().setLatitude(Math.fround(latitude * Math.PI / 180));
  home.getCompass().setNorthDirection(0);
  return home;
}
/** The solar noon elevation (degrees) at a latitude and a declination: 90 - |latitude - declination|. */
const noonElevation = (latitude, declination) => 90 - Math.abs(latitude - declination);
const SOLSTICE = 23.44;

test('S3.5, ruling FW-4: inputOf gives the noon shadows of the solstices whose noon sun is on the equator side, from Compass: two at 40 N and 33 S, the December one alone at 10 N, the June one alone at 70 N (no December sun)', () => {
  const check = (latitude, expected) => {
    const input = plain(VegetationLayout.inputOf(homeAt(latitude, [0, 0, 100, 100])));
    assert.equal(input.noonShadows.length, expected.length, `${latitude}: ${JSON.stringify(input.noonShadows)}`);
    expected.forEach(([declination, dy], k) => {
      const [x, y, length] = input.noonShadows[k];
      // the shadow points away from the noon sun: north (-y) when the sun is south of the zenith; its length per cm of height is 1 / tan(elevation)
      assert.ok(Math.abs(x) < 0.02 && Math.abs(y - dy) < 1e-3, `${latitude}: direction ${x}, ${y}`);
      const elevation = noonElevation(latitude, declination);
      assert.ok(Math.abs(Math.atan(1 / length) * 180 / Math.PI - elevation) < 0.1, `${latitude}: elevation ${Math.atan(1 / length) * 180 / Math.PI} against ${elevation}`);
    });
  };
  check(40, [[SOLSTICE, -1], [-SOLSTICE, -1]]);
  check(-33, [[SOLSTICE, 1], [-SOLSTICE, 1]]);
  check(10, [[-SOLSTICE, -1]]);
  check(70, [[SOLSTICE, -1]]);
  // the equator: the December noon sun is south, the equator's side of a home at latitude 0 (equatorOf)
  check(0, [[-SOLSTICE, -1]]);
});

test('S3.5, ruling FW-4: the final review\'s case, a 40 x 10 m house facing south at about 50 N, dense, High, seeds 1 to 40: no tree, and no bush within 600 cm, whose noon shadow at a solstice (its crown included) reaches the house; Madrid too', () => {
  for (const latitude of [50, 40.4168]) {
    const home = homeAt(latitude, [0, 0, 4000, 1000]);
    const input = plain(VegetationLayout.inputOf(home));
    // the noon shadows written again: due north, 1 / tan(90 - |latitude -+ 23.44|) per cm of height
    const shadows = [SOLSTICE, -SOLSTICE].map((declination) => [0, -1, 1 / Math.tan(noonElevation(latitude, declination) * Math.PI / 180)]);
    let trees = 0;
    for (let seed = 1; seed <= 40; seed++) {
      for (const p of planOf(input, seed, 'dense', 'high')) {
        if (p.kind === 'tree' || (p.kind === 'bush' && distanceToBuilt(input.built, p.x, p.y) < 600)) {
          const crown = (p.kind === 'tree' ? 0.45 : 0.6) * p.height;
          for (const shadow of shadows) {
            assert.ok(shadowGap(input.built, p, shadow) >= crown - 1e-6, `${latitude}: ${p.kind} at ${p.x},${p.y} (${p.height} cm) shades the house at noon`);
          }
          trees += p.kind === 'tree' ? 1 : 0;
        }
      }
    }
    assert.ok(trees > 40, `${latitude}: trees still grow (${trees})`);
  }
});

test('S3.5, ruling FW-4: a plant whose noon shadow, its crown included, reaches a built polygon is left out: the rule alone (equator east, shadows north)', () => {
  // the equator to the east keeps the quarter off the south side of a 40 x 10 m house; a long shadow to the north (4 x the height) then removes the trees south of
  // its facade that it reaches, and no other
  const north = [0, -1, 4];
  const house = [rect(0, 0, 4000, 1000)];
  let reached = 0;
  for (let seed = 1; seed <= 10; seed++) {
    const free = planOf(inputOf(house, 'bare', [1, 0]), seed, 'dense', 'high');
    const shaded = planOf(inputOf(house, 'bare', [1, 0], [north]), seed, 'dense', 'high');
    const kept = new Set(shaded.map((p) => `${p.kind} ${p.x} ${p.y}`));
    for (const p of free) {
      const near = p.kind === 'tree' || distanceToBuilt(house, p.x, p.y) < 600;
      const crown = (p.kind === 'tree' ? 0.45 : 0.6) * p.height;
      const reaches = near && shadowGap(house, p, north) < crown;
      if (p.kind === 'tree' || p.kind === 'bush') {
        assert.equal(kept.has(`${p.kind} ${p.x} ${p.y}`), !reaches, `${p.kind} at ${p.x},${p.y}`);
        reached += reaches ? 1 : 0;
      }
    }
  }
  assert.ok(reached > 5, `plants removed by the shadow: ${reached}`);
});

test('S3.5, ruling V17: a bush within 600 cm of a built polygon keeps out of the equator quarter too; farther it may stand there', () => {
  const centre = [500, 400];
  let near = 0;
  let far = 0;
  for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
    for (const p of byKind(planOf(HOUSE, seed, 'dense', 'high'), 'bush')) {
      const inQuarter = angleTo(p, centre, [0, 1]) < 45;
      if (distanceToBuilt(HOUSE.built, p.x, p.y) < 600) {
        assert.equal(inQuarter, false, `bush at ${p.x},${p.y}`);
        near++;
      } else if (inQuarter) {
        far++;
      }
    }
  }
  assert.ok(near > 20, `bushes near the walls: ${near}`);
  assert.ok(far > 0, 'a bush farther than 600 cm stands in the quarter');
});

// ----- caps, density and qualities (S3.2, S3.3, ruling V1)

test('S3.2: at each quality the count of each kind is at most its cap times the density factor, rounded down; a home of 60 x 45 m reaches the caps at Low (normal and dense; the 2.45 x height margin of trees leaves few places, so a sparse tree cap of 4 and the 8 of other seeds are not always reached: seed 1 is fixed); off gives none', () => {
  // four thin walls round an open floor: trees need 2.45 x their height from a built polygon (ruling FW-3), and a filled rectangle leaves them a ring too narrow
  // for the cap; inside 40 x 30 m walls no place is that far from them, inside 60 x 45 m there is room
  const big = inputOf([rect(0, 0, 6000, 20), rect(5980, 0, 6000, 4500), rect(0, 4480, 6000, 4500), rect(0, 0, 20, 4500)]);
  for (const density of ['sparse', 'normal', 'dense']) {
    for (const quality of ['low', 'medium', 'high']) {
      const placements = planOf(big, 1, density, quality);
      for (const kind of KIND_LIST) {
        const cap = Math.floor(KINDS[kind].caps[quality] * DENSITY[density]);
        const count = byKind(placements, kind).length;
        assert.ok(count <= cap, `${kind} ${density} ${quality}: ${count} > ${cap}`);
        if (quality === 'low' && density !== 'sparse') {
          assert.equal(count, cap, `${kind} ${density} reaches the cap at Low`);
        }
      }
    }
  }
  assert.deepEqual(planOf(HOUSE, 9, 'off', 'high'), []);
});

test('ruling V1, S3.3: Low\'s placements are the first ones of Medium\'s, Medium\'s the first of High\'s, kind by kind in the same order; the Low cap binds an empty home (known exception of the stable-world claim)', () => {
  for (const input of [HOUSE, inputOf([])]) {
    const low = planOf(input, 21, 'normal', 'low');
    const medium = planOf(input, 21, 'normal', 'medium');
    const high = planOf(input, 21, 'normal', 'high');
    for (const kind of KIND_LIST) {
      const l = byKind(low, kind);
      const m = byKind(medium, kind);
      const h = byKind(high, kind);
      assert.deepEqual(m.slice(0, l.length), l, `${kind}: Low is the start of Medium`);
      assert.deepEqual(h.slice(0, m.length), m, `${kind}: Medium is the start of High`);
    }
  }
  // an empty home has more than 1 500 tufts inside 1 800 cm: Low keeps the nearest 1 500
  const empty = planOf(inputOf([]), 21, 'normal', 'low');
  assert.equal(byKind(empty, 'tuft').length, 1500);
  assert.ok(byKind(planOf(inputOf([]), 21, 'normal', 'high'), 'tuft').length > 1500);
});

test('ruling V2, S3.2: sparse\'s kept set is a subset of normal\'s and its count is 0.5 +- 0.1 of normal\'s (a house that reaches no cap, High)', () => {
  for (const seed of [1, 2, 3]) {
    const sparse = planOf(HOUSE, seed, 'sparse', 'high');
    const normal = planOf(HOUSE, seed, 'normal', 'high');
    const keys = new Set(normal.map((p) => `${p.kind} ${p.x} ${p.y}`));
    assert.ok(sparse.every((p) => keys.has(`${p.kind} ${p.x} ${p.y}`)), 'subset');
    const tufts = [byKind(sparse, 'tuft').length, byKind(normal, 'tuft').length];
    assert.ok(tufts[0] / tufts[1] > 0.4 && tufts[0] / tufts[1] < 0.6, `tufts ${tufts}`);
    assert.ok(normal.length < 12000 + 1200 + 120 + 30, 'no cap reached');
    assert.ok(byKind(normal, 'tuft').length < 12000);
  }
});

// ----- the fade, the stability and the order (S3.2, S3.3)

test('S3.2, ruling V1: no tuft beyond 1800 cm from B, and the tufts per m2 between 1300 and 1800 are under 0.7 times those between 300 and 800 (an empty home at High)', () => {
  const placements = byKind(planOf(inputOf([]), 17, 'normal', 'high'), 'tuft');
  const rings = (from, to) => {
    const count = placements.filter((p) => Math.hypot(p.x, p.y) >= from && Math.hypot(p.x, p.y) < to).length;
    return count / (Math.PI * (to * to - from * from) / 10000);
  };
  assert.ok(placements.every((p) => Math.hypot(p.x, p.y) <= 1800));
  assert.ok(rings(1300, 1800) < 0.7 * rings(300, 800), `${rings(1300, 1800)} vs ${rings(300, 800)}`);
  assert.ok(rings(1300, 1800) > 0, 'it thins out, it does not end on a line');
});

test('Review Focus 2, ruling V1: a wall added inside B\'s corner area removes only the plants within its margins; every other placement is as it was (sparse, High, no cap reached)', () => {
  // the house is four thin walls round an open floor, so that the plants round and inside it are there to be removed
  const house = [rect(0, 0, 1000, 20), rect(980, 0, 1000, 800), rect(0, 780, 1000, 800), rect(0, 0, 20, 800)];
  let removed = 0;
  for (const seed of [4, 5, 6, 7, 8]) {
    const before = planOf(inputOf(house), seed, 'sparse', 'high');
    // a 200 cm wall touching the house's corner, inside B (its points are inside the box of the house)
    const wall = rect(20, 20, 220, 40);
    const after = planOf(inputOf([...house, wall]), seed, 'sparse', 'high');
    assert.ok(before.length > 100);
    const keyOf = (p) => `${p.kind} ${p.x} ${p.y} ${p.height}`;
    const kept = new Set(after.map(keyOf));
    const previous = new Set(before.map(keyOf));
    assert.ok(after.every((p) => previous.has(keyOf(p))), 'nothing appears');
    for (const p of before) {
      const margin = marginOf(p);
      const gap = distanceToBuilt([wall], p.x, p.y);
      if (gap > 1300) {
        assert.ok(kept.has(keyOf(p)), `${p.kind} at ${p.x},${p.y} stays`);
      } else if (!kept.has(keyOf(p))) {
        assert.ok(gap < Math.max(margin, p.kind === 'bush' ? 600 : 0) || contains(wall, p.x, p.y), `${p.kind} removed at ${gap}`);
        removed++;
      }
  }
  }
  assert.ok(removed > 0, 'the wall does remove some');
});

test('S3.1: an empty home has B = the point (0, 0) and a garden around it; a bare empty home has bushes and trees', () => {
  const placements = planOf(inputOf([]), 2, 'normal', 'high');
  for (const kind of ['tuft', 'flower', 'bush', 'tree']) {
    assert.ok(byKind(placements, kind).length > 0, kind);
  }
  assert.ok(placements.every((p) => Math.hypot(p.x, p.y) <= KINDS[p.kind].extent));
});

test('S3.3: within a kind, each placement\'s key (distance to B + 300 x (u7 - 0.5)) is not below the previous one\'s', () => {
  const seed = 6;
  const box = boxOf(HOUSE.built);
  const placements = planOf(HOUSE, seed, 'normal', 'high');
  for (const kind of KIND_LIST) {
    const number = KIND_LIST.indexOf(kind);
    const keys = byKind(placements, kind).map((p) => {
      const i = Math.floor(p.x / KINDS[kind].cell);
      const j = Math.floor(p.y / KINDS[kind].cell);
      return distanceToBox(box, p.x, p.y) + 300 * (VegetationLayout.hash(seed, number, 7, i, j) - 0.5);
    });
    assert.ok(keys.length > 0);
    keys.forEach((key, index) => { if (index > 0) { assert.ok(key >= keys[index - 1] - 1e-9, `${kind} ${index}`); } });
  }
});

// ----- inputOf (S3.1)

test('S3.1: inputOf takes every wall, room and piece (doors, groups) of every level, shown or hidden, a basement included, with the home\'s ground and equator', () => {
  const home = new Home();
  const ground = new Level('0', 0, 12, 250);
  const basement = new Level('-1', -250, 12, 250);
  const hidden = new Level('2', 300, 12, 250);
  for (const level of [basement, ground, hidden]) {
    home.addLevel(level);
  }
  const wall = new Wall(0, 0, 400, 0, 10, 250);
  home.addWall(wall);
  wall.setLevel(hidden);
  const room = roomOf(0, 0, 100, 100);
  home.addRoom(room);
  room.setLevel(basement);
  const upstairs = roomOf(2000, 0, 2100, 100);
  home.addRoom(upstairs);
  upstairs.setLevel(hidden);
  const door = new HomeDoorOrWindow(new CatalogDoorOrWindow('Window', null, null, 100, 20, 120, 0, true, 1, 0, pageArray(page, []), null, null, 0, null, null, 0, 0, 1, false));
  door.setX(2500);
  door.setY(500);
  home.addPieceOfFurniture(door);
  const piece = pieceOf(500, 500);
  home.addPieceOfFurniture(piece);
  piece.setLevel(hidden);
  const invisible = pieceOf(900, 900);
  home.addPieceOfFurniture(invisible);
  invisible.setVisible(false);
  const inGroup = pieceOf(1500, 500);
  home.addPieceOfFurniture(inGroup);
  home.deletePieceOfFurniture(inGroup);
  const group = new HomeFurnitureGroup(pageArray(page, [inGroup, pieceOf(1700, 500)]), 'g');
  home.addPieceOfFurniture(group);
  hidden.setViewable(false);
  const input = plain(VegetationLayout.inputOf(home));
  assert.equal(input.built.length, 7, 'wall, a basement room, a room on a hidden level, door, piece, hidden piece, group');
  assert.deepEqual(input.built[0].map((p) => p.map(Math.round)), plain(wall.getPoints()).map((p) => p.map(Math.round)));
  assert.deepEqual(input.built[1], plain(room.getPoints()));
  assert.deepEqual(input.built[2], plain(upstairs.getPoints()));
  assert.deepEqual(input.built[3], plain(door.getPoints()));
  assert.deepEqual(input.built[4], plain(piece.getPoints()));
  assert.deepEqual(input.built[6], plain(group.getPoints()));
  assert.ok(input.built[6].some((p) => p[0] > 1700), 'the group covers its pieces');
  assert.equal(input.ground, 'bare', 'the default ground colour of a home');
  assert.equal(Math.round(input.equator[1]), 1);
  assert.equal(Math.round(input.equator[0]) === 0, true);
});

// ----- what the walls enclose (ruling T1-B)

/** A home of the walls given as [x0, y0, x1, y1] of 20 cm, nothing else; the ground green. */
function wallsOf(segments) {
  const home = new Home();
  home.getEnvironment().setGroundColor(0x40A040);
  for (const [x0, y0, x1, y1] of segments) {
    home.addWall(new Wall(x0, y0, x1, y1, 20, 250));
  }
  return home;
}
const SQUARE = [[0, 0, 1000, 0], [1000, 0, 1000, 800], [1000, 800, 0, 800], [0, 800, 0, 0]];
/** The plants of the seeds that stand within the rectangle. */
const insideOf = (home, [x0, y0, x1, y1], seeds = [1, 2, 3, 4]) => seeds.flatMap((seed) => planOf(plain(VegetationLayout.inputOf(home)), seed, 'dense', 'high')).filter((p) => p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1);

test('ruling T1-B, S3.1: a home of walls with no room grows nothing inside the walls, and still grows its garden outside', () => {
  const home = wallsOf(SQUARE);
  assert.deepEqual(insideOf(home, [-10, -10, 1010, 810]), []);
  assert.ok(planOf(plain(VegetationLayout.inputOf(home)), 1, 'dense', 'high').length > 1000);
  // walls that do not quite meet (a gap of 20 cm at a corner) still enclose
  const gap = wallsOf([[0, 0, 1000, 0], [1000, 0, 1000, 800], [1000, 800, 0, 800], [0, 780, 0, 0]]);
  assert.deepEqual(insideOf(gap, [-10, -10, 1010, 810]), []);
  // the enclosed area is built polygons: what grows round the walls keeps its margin from it
  const input = plain(VegetationLayout.inputOf(home));
  assert.ok(input.built.length > 4);
  assert.ok(input.built.slice(4).every((polygon) => polygon.length === 4));
});

test('ruling T1-G, S3.1: a walls-only house grows nothing from the walls inner face inward, whatever the grid offset and the size (the strip beside the wall is closed too)', () => {
  // 1000 x 800 (cells of 25 cm), 8000 x 3000 (cells of 31.5 cm) and 15000 x 3000 (cells of 59 cm: the strip beside the wall is the widest)
  for (const [width, depth, seeds] of [[1000, 800, [1, 2, 3]], [8000, 3000, [1]], [15000, 3000, [1]]]) {
    // a short wall away from the house moves the bounds the grid of the enclosed area is laid on: so the walls meet it at another offset each time
    for (const step of [0, 7, 13, 19, 29, 41, 53]) {
      const dx = (step * 3) % 60;
      const dy = (step * 11) % 60;
      const square = [[0, 0, width, 0], [width, 0, width, depth], [width, depth, 0, depth], [0, depth, 0, 0], [-dx - 100, -dy - 100, -dx - 90, -dy - 100]];
      const home = wallsOf(square);
      // the walls are 20 cm thick: the inner faces are at 10 cm from the axes
      const strays = insideOf(home, [10, 10, width - 10, depth - 10], seeds);
      assert.deepEqual(strays, [], width + ' wide, offset ' + dx + ',' + dy);
    }
  }
});

test('ruling T1-B, S3.1: a U of three walls (the courtyard open on a side 400 cm wide) still grows plants inside; a home with a room and no walls is as before', () => {
  const u = wallsOf([[0, 0, 0, 800], [0, 800, 1000, 800], [1000, 800, 1000, 0], [0, 0, 300, 0], [700, 0, 1000, 0]]);
  assert.ok(insideOf(u, [60, 60, 940, 740]).length > 50, 'the courtyard is garden');
  const room = new Home();
  room.getEnvironment().setGroundColor(0x40A040);
  room.addRoom(roomOf(0, 0, 1000, 800));
  const input = plain(VegetationLayout.inputOf(room));
  assert.equal(input.built.length, 1, 'a room alone adds nothing');
  assert.deepEqual(insideOf(room, [0, 0, 1000, 800]), []);
  // a home with no walls at all
  assert.equal(plain(VegetationLayout.inputOf(new Home())).built.length, 0);
});

test('ruling T1-B: a house larger than the grid (150 m wide) is still closed, with a coarser grid', () => {
  const home = wallsOf([[0, 0, 15000, 0], [15000, 0, 15000, 3000], [15000, 3000, 0, 3000], [0, 3000, 0, 0]]);
  const input = plain(VegetationLayout.inputOf(home));
  assert.ok(input.built.length > 4 && input.built.length < 400);
  assert.deepEqual(insideOf(home, [-10, -10, 15010, 3010], [1]), []);
});

test('ruling GL-1: a placed tree reports its room, at least TREE_CROWN x its height; the others report 0; the same layout twice reports the same rooms', () => {
  const input = VegetationLayout.inputOf(houseOf());
  const list = VegetationLayout.plan(input, 777, 'dense', 'high', true);
  const trees = list.filter((p) => p.kind === 'tree');
  assert.ok(trees.length > 0);
  for (const tree of trees) assert.ok(tree.room >= VegetationLayout.TREE_CROWN * tree.height - 1e-9, `${tree.room} < ${VegetationLayout.TREE_CROWN * tree.height}`);
  assert.ok(list.filter((p) => p.kind !== 'tree').every((p) => p.room === 0));
  assert.deepEqual(plain(VegetationLayout.plan(input, 777, 'dense', 'high', true)), plain(list));
  // room is what treeRoom says of the spot
  for (const tree of trees) assert.equal(VegetationLayout.treeRoom(input, tree.x, tree.y, tree.height), tree.room);
});

test('ruling GL-1: the margin case: with no shadows the room is the distance to the house less twice the height, and a crown just inside keeps the margin rule, one just outside breaks it', () => {
  const input = { built: [rect(0, 0, 1000, 800)], ground: 'green', equator: [0, 1], noonShadows: [] };
  const height = 500;
  // 2000 cm east of the house's east edge
  const room = VegetationLayout.treeRoom(input, 3000, 400, height);
  assert.equal(room, 2000 - 2 * height);
  // placement is room >= TREE_CROWN x height: a tree 2.45 x its height away is just kept, one a hair nearer is not
  const kept = (gap) => VegetationLayout.treeRoom(input, 1000 + gap, 400, height) >= VegetationLayout.TREE_CROWN * height;
  assert.ok(kept(2.45 * height));
  assert.ok(!kept(2.45 * height - 0.01));
  // inside the house: no room
  assert.equal(VegetationLayout.treeRoom(input, 500, 400, height), -1);
});

test('ruling GL-1: the shadow case, explicit shadows: the room is the nearest distance of the shadow\'s segment to the house when it is below the margin\'s, a crossing shadow leaves none', () => {
  const house = rect(0, 0, 1000, 800);
  // a tree of 100 cm at (1500, 400); gap 500, so the margin's room is 300; its shadow points west over 4 x 100 cm and ends 100 cm from the east wall
  const west = { built: [house], ground: 'green', equator: [0, 1], noonShadows: [[-1, 0, 4]] };
  assert.equal(VegetationLayout.treeRoom(west, 1500, 400, 100), 100);
  // a shadow pointing aside, ending off the wall's corner: the corner (1000, 800) is the nearest, 100 cm from (1000, 900)
  const aside = { built: [house], ground: 'green', equator: [0, 1], noonShadows: [[-1, 0, 5]] };
  assert.equal(VegetationLayout.treeRoom(aside, 1500, 900, 100), 100);
  // two shadows: the smaller room wins
  const two = { built: [house], ground: 'green', equator: [0, 1], noonShadows: [[-1, 0, 4], [-1, 0, 3.5]] };
  assert.equal(VegetationLayout.treeRoom(two, 1500, 400, 100), 100);
  // a shadow that reaches the wall: no crown passes (-1), as the rule of placing a tree (crown 0.45 x height) refuses it
  const reaching = { built: [house], ground: 'green', equator: [0, 1], noonShadows: [[-1, 0, 6]] };
  assert.equal(VegetationLayout.treeRoom(reaching, 1500, 400, 100), -1);
  // the rule of placement is room >= TREE_CROWN x height: with the first input the room 100 passes 0.45 x 100 and the same tree 250 cm tall (shadow 1000 cm: onto the wall) fails
  assert.ok(VegetationLayout.treeRoom(west, 1500, 400, 100) >= VegetationLayout.TREE_CROWN * 100);
  assert.ok(VegetationLayout.treeRoom(west, 1500, 400, 250) < VegetationLayout.TREE_CROWN * 250);
});

test('ruling GL-1, latitude 50 N: with the real noon shadows the room is the smaller of the margin\'s and the nearest distance of a shadow to the house, found by sampling', () => {
  const home = houseOf();
  home.getCompass().setLatitude(Math.fround(50 * Math.PI / 180));
  const real = VegetationLayout.inputOf(home);
  assert.ok(real.noonShadows.length > 0);
  const input = { built: [rect(0, 0, 1000, 800)], ground: 'green', equator: real.equator, noonShadows: real.noonShadows };
  const distance = (px, py) => Math.hypot(Math.max(0 - px, 0, px - 1000), Math.max(0 - py, 0, py - 800));
  let checked = 0;
  let shadowBound = 0;
  for (const [x, y, height] of [[3000, 400, 500], [1400, -2600, 400], [-2900, 900, 700], [500, 4500, 600], [4200, 4200, 450]]) {
    let nearest = Infinity;
    for (const [dx, dy, length] of input.noonShadows) {
      let one = Infinity;
      for (let t = 0; t <= 1; t += 1 / 8000) one = Math.min(one, distance(x + dx * length * height * t, y + dy * length * height * t));
      nearest = Math.min(nearest, one);
    }
    const bound = Math.min(distance(x, y) - 2 * height, nearest);
    const room = VegetationLayout.treeRoom(input, x, y, height);
    assert.ok(Math.abs(room - bound) < 0.5, `${x},${y}: ${room} vs ${bound}`);
    if (nearest < distance(x, y) - 2 * height) shadowBound++;
    checked++;
  }
  assert.equal(checked, 5);
  assert.ok(shadowBound >= 1, 'at least one spot is bound by the shadow rule');
});

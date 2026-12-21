// RoomTags (sh3djs/src/three/RoomTags.ts: the room tag of a mesh's owner and of a lamp; the lighting plan, Task 3, step 1), against the lighting design,
// docs/superpowers/specs/2026-12-21-lighting-design.md, section 7 (cited S7: a room's floor or ceiling has the room's tag; a wall side the room, at the wall's level, containing
// the points 2, 10, 30 cm out of that side every 25 cm along it, up to 4 rooms (fix round 1, ruling T3-R4), outdoors when none; a door or window "all"; any other piece the room containing its centre at its level; the ground and
// anything else outdoors; a lamp the room containing its (x, y) at its level; outdoors -1, all -2; tags given to rooms the first time they are seen, never reused) and the
// plan's Review Focus 5 (a room on another level does not tag a wall side; a lamp above a room of the level below does not light it).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray } from '../support/core.mjs';

const page = loadCore({ three: true, stubs: ['asyncXMLHttpRequest', 'document', 'canvas', 'getComputedStyle', 'blob'] });
const { RoomTags, Home, Room, Wall, Level, HomePieceOfFurniture, HomeDoorOrWindow, HomeLight, HomeFurnitureGroup, CatalogPieceOfFurniture, CatalogDoorOrWindow, CatalogLight,
  Room3D, Wall3D, Ground3D, ThreeScene, ThreeMaterials, ThreeTextures, Group3D, Label, Label3D } = page;

/** A piece of the kind 'piece', 'door' or 'light', 100 × 60 × 80 cm, at (x, y) on `level`. */
function pieceOf(kind, x, y, level = null) {
  let piece;
  if (kind === 'door') {
    piece = new HomeDoorOrWindow(new CatalogDoorOrWindow('Window', null, null, 100, 20, 120, 0, true, 1, 0, pageArray(page, []), null, null, 0, null, null, 0, 0, 1, false));
  } else if (kind === 'light') {
    piece = new HomeLight(new CatalogLight(null, 'Lamp', null, null, null, null, null, null, null, null, 30, 30, 60, 0, false, true, pageArray(page, []), null, null, false, null, null,
      true, true, true, true, null, null, null));
  } else {
    piece = new HomePieceOfFurniture(new CatalogPieceOfFurniture(null, 'Sofa', null, null, null, null, null, null, null, null, 100, 60, 80, 0, false, true, null, null, false, null, null,
      true, true, true, true, null, null, null, null));
  }
  piece.setX(x);
  piece.setY(y);
  if (level !== null) {
    piece.setLevel(level);
  }
  return piece;
}

/**
 * The home of step 1: on level 1, rooms A (0..400 × 0..400) and B (400..800 × 0..400) sharing the wall W (x = 400, from y = 0 to 400), an outer wall O (x = 0), a window in W, a
 * sofa in A, a chair outside both, a lamp in B, a lamp outside; on level 2, 250 cm up, a room C above A and reaching 100 cm further west, and a lamp above A.
 */
function homeOf() {
  const home = new Home();
  const level1 = new Level('1', 0, 12, 250);
  const level2 = new Level('2', 250, 12, 250);
  home.addLevel(level1);
  home.addLevel(level2);
  // the level after the add, which gives the item the selected level
  const add = (item, level, adder) => { home[adder](item); item.setLevel(level); return item; };
  const a = add(new Room([[0, 0], [400, 0], [400, 400], [0, 400]]), level1, 'addRoom');
  const b = add(new Room([[400, 0], [800, 0], [800, 400], [400, 400]]), level1, 'addRoom');
  const c = add(new Room([[-100, 0], [400, 0], [400, 400], [-100, 400]]), level2, 'addRoom');
  const w = add(new Wall(400, 0, 400, 400, 10, 250), level1, 'addWall');
  const o = add(new Wall(0, 0, 0, 400, 10, 250), level1, 'addWall');
  const window = add(pieceOf('door', 400, 200), level1, 'addPieceOfFurniture');
  const sofa = add(pieceOf('piece', 200, 200), level1, 'addPieceOfFurniture');
  const chair = add(pieceOf('piece', 1000, 1000), level1, 'addPieceOfFurniture');
  const lampB = add(pieceOf('light', 600, 200), level1, 'addPieceOfFurniture');
  const lampOut = add(pieceOf('light', 600, 900), level1, 'addPieceOfFurniture');
  const lampUp = add(pieceOf('light', 200, 200), level2, 'addPieceOfFurniture');
  return { home, level1, level2, a, b, c, w, o, window, sofa, chair, lampB, lampOut, lampUp };
}

test('S7: OUTDOORS is -1 and ALL is -2; rooms are numbered from 0 in the order they are first seen', () => {
  assert.equal(RoomTags.OUTDOORS, -1);
  assert.equal(RoomTags.ALL, -2);
  assert.deepEqual([...RoomTags.WALL_SIDE_OFFSETS], [2, 10, 30], 'the probes outside a wall side, in their order (the pre-review fix of Task 3 amended S7\'s single 2 cm)');
  const h = homeOf();
  const tagger = new RoomTags.Tagger(h.home);
  assert.equal(tagger.tagOfItem(h.b, -1), 0);
  assert.equal(tagger.tagOfItem(h.a, -1), 1);
  assert.equal(tagger.tagOfItem(h.b, 0), 0, 'a room\'s tag whatever the side');
});

test('S7, Review Focus 5: the wall sides, the window, the pieces and the lamps of the home of step 1', () => {
  const h = homeOf();
  const tagger = new RoomTags.Tagger(h.home);
  const A = tagger.tagOfItem(h.a, -1);
  const B = tagger.tagOfItem(h.b, -1);
  const C = tagger.tagOfItem(h.c, -1);
  assert.deepEqual([A, B, C], [0, 1, 2]);
  // W goes from (400, 0) to (400, 400): its left side is at x = 405 (a wall's left side is on the left of its direction in the plan, Wall.getPoints), facing B
  // the points 2 cm out of each side, every 25 cm along it, both ends included (fix round 1, ruling T3-R4)
  const round = (p) => [...p].map((v) => Math.round(v * 1e6) / 1e6 + 0);
  const left = RoomTags.samplesOf(h.w, 0, 2).map(round);
  assert.equal(left.length, 17);
  assert.deepEqual(left[0], [407, 0]);
  assert.deepEqual(left[8], [407, 200]);
  assert.deepEqual(left[16], [407, 400]);
  assert.deepEqual(RoomTags.samplesOf(h.w, 1, 2).map(round)[8], [393, 200]);
  assert.equal(tagger.tagOfItem(h.w, 0), B, 'W\'s side facing B');
  assert.equal(tagger.tagOfItem(h.w, 1), A, 'W\'s side facing A');
  assert.equal(tagger.tagOfItem(h.w, -1), RoomTags.OUTDOORS, 'not a side (the selection outline)');
  // O's left side faces A; its right side, at x = -7, faces nothing on level 1: C above it, on level 2, does not tag it (Review Focus 5)
  assert.equal(tagger.tagOfItem(h.o, 0), A);
  assert.equal(tagger.tagOfItem(h.o, 1), RoomTags.OUTDOORS, 'a wall side facing nothing');
  assert.equal(tagger.tagOfItem(h.window, -1), RoomTags.ALL);
  assert.equal(tagger.tagOfItem(h.sofa, -1), A);
  assert.equal(tagger.tagOfItem(h.chair, -1), RoomTags.OUTDOORS);
  assert.equal(tagger.tagOfItem(h.lampB, -1), B);
  assert.equal(tagger.tagOfItem(h.lampOut, -1), RoomTags.OUTDOORS);
  // a lamp above a room of the level below does not light it: its tag is C's
  assert.equal(tagger.tagOfItem(h.lampUp, -1), C);
  assert.equal(tagger.tagOfItem(h.home, -1), RoomTags.OUTDOORS, 'the ground\'s owner, the home');
  assert.equal(tagger.tagOfItem(null, -1), RoomTags.OUTDOORS);
  assert.equal(tagger.tagOfItem(new Label('a', 0, 0), -1), RoomTags.OUTDOORS);
  // C's tag never appears on level 1: every point of a grid over the home, and every item of level 1
  for (let x = -200; x <= 900; x += 25) {
    for (let y = -100; y <= 500; y += 25) {
      assert.notEqual(tagger.tagOfPoint(x, y, h.level1), C, `(${x}, ${y})`);
    }
  }
  for (const item of [h.a, h.b, h.w, h.o, h.window, h.sofa, h.chair, h.lampB, h.lampOut]) {
    for (const side of [-1, 0, 1]) {
      assert.notEqual(tagger.tagOfItem(item, side), C);
    }
  }
  // a point of two rooms is in the last one
  const inner = new Room([[100, 100], [300, 100], [300, 300], [100, 300]]);
  h.home.addRoom(inner);
  inner.setLevel(h.level1);
  assert.equal(tagger.tagOfPoint(200, 200, h.level1), 3);
  // a point with no level is in the rooms of no level
  const plain = new Home();
  const room = new Room([[0, 0], [100, 0], [100, 100], [0, 100]]);
  plain.addRoom(room);
  const plainTagger = new RoomTags.Tagger(plain);
  assert.equal(plainTagger.tagOfPoint(50, 50, null), 0);
  assert.equal(plainTagger.tagOfPoint(50, 50, h.level1), RoomTags.OUTDOORS);
});

test('S7: the tags are kept until invalidate; they are the same after it when nothing moved, and a moved sofa takes B\'s tag after it; the rooms keep their numbers', () => {
  const h = homeOf();
  const tagger = new RoomTags.Tagger(h.home);
  const A = tagger.tagOfItem(h.a, -1);
  const B = tagger.tagOfItem(h.b, -1);
  const before = [h.w, h.o, h.window, h.sofa, h.chair, h.lampB, h.lampOut].flatMap((item) => [0, 1, -1].map((side) => tagger.tagOfItem(item, side)));
  tagger.invalidate();
  const after = [h.w, h.o, h.window, h.sofa, h.chair, h.lampB, h.lampOut].flatMap((item) => [0, 1, -1].map((side) => tagger.tagOfItem(item, side)));
  assert.deepEqual(after, before);
  h.sofa.setX(600);
  assert.equal(tagger.tagOfItem(h.sofa, -1), A, 'kept until invalidate');
  h.w.setXStart(300);
  h.w.setXEnd(300);
  assert.equal(tagger.tagOfItem(h.w, 1), A, 'kept until invalidate');
  tagger.invalidate();
  assert.equal(tagger.tagOfItem(h.sofa, -1), B);
  assert.equal(tagger.tagOfItem(h.w, 0), A, 'the wall moved into A: both sides face A');
  assert.equal(tagger.tagOfItem(h.w, 1), A);
  // a room removed and another added: the new one takes a new number
  h.home.deleteRoom(h.b);
  const d = new Room([[400, 0], [800, 0], [800, 400], [400, 400]]);
  h.home.addRoom(d);
  d.setLevel(h.level1);
  tagger.invalidate();
  assert.equal(tagger.tagOfItem(h.sofa, -1), 2, 'never B\'s number again');
  assert.equal(tagger.tagOfItem(h.a, -1), A);
  assert.equal(B, 1);
});

test('ruling FW-11: isCovered tells whether tags hold a room whose ceiling shows (RoomTags.isCovered, the visitor\'s indoors of HomeLighting): A\'s tag with its ceiling shown, not hidden; outdoors, all and no tag never; a room of a tag found before a hidden ceiling follows its room', () => {
  const h = homeOf();
  const tagger = new RoomTags.Tagger(h.home);
  const A = tagger.tagOfItem(h.a, -1);
  const B = tagger.tagOfItem(h.b, -1);
  assert.equal(RoomTags.isCovered(h.a), true, 'a new room shows its ceiling');
  assert.equal(tagger.isCovered([A]), true);
  assert.equal(tagger.isCovered([RoomTags.OUTDOORS]), false);
  assert.equal(tagger.isCovered([RoomTags.ALL]), false, 'a door or window is no room: settled by the shader as before (ruling FW-9)');
  assert.equal(tagger.isCovered([]), false);
  assert.equal(tagger.isCovered([99]), false, 'a number no room has');
  h.a.setCeilingVisible(false);
  assert.equal(RoomTags.isCovered(h.a), false);
  assert.equal(tagger.isCovered([A]), false, 'read now, no invalidate needed');
  assert.equal(tagger.isCovered([RoomTags.OUTDOORS, A, B]), true, 'B is covered: a wall side along a terrace and a covered room keeps the covered rule');
  h.b.setCeilingVisible(false);
  assert.equal(tagger.isCovered([RoomTags.OUTDOORS, A, B]), false);
});

test('S7 (fix round 1, ruling T3-R4): the points outside a wall side: a wall of no length gives one finite point; along an arc wall each point is out of its side across the arc\'s outline, the outer side\'s beyond the circle, the inner side\'s within it', () => {
  const wall = new Wall(100, 100, 100, 100, 10, 250);
  const points = RoomTags.samplesOf(wall, 0, 2);
  assert.equal(points.length, 1);
  assert.ok(points[0].every(Number.isFinite), `${points[0]}`);
  // a half circle from (0, 0) to (200, 0) of radius 100 around (100, 0): its sides at 95 and 105 cm from the centre, the points 2 cm out of them at 93 and 107
  const arc = new Wall(0, 0, 200, 0, 10, 250);
  arc.setArcExtent(Math.PI);
  const radii = [0, 1].map((side) => RoomTags.samplesOf(arc, side, 2).map(([x, y]) => Math.hypot(x - 100, y)));
  assert.ok(radii.every((r) => r.length >= 13), `every 25 cm along about 314 cm: ${radii.map((r) => r.length)}`);
  const sorted = radii.map((r) => r.reduce((a, b) => a + b, 0) / r.length).sort((a, b) => a - b);
  assert.ok(Math.abs(sorted[0] - 93) < 1 && Math.abs(sorted[1] - 107) < 1, `${sorted}`);
  for (const r of radii) assert.ok(Math.max(...r) - Math.min(...r) < 1.5, `one side, one radius: ${r}`);
});

test('S7: the meshes of a home in a ThreeScene: A\'s floor and ceiling, W\'s sides, the ground; ownerOf gives the item and the side', () => {
  const h = homeOf();
  const tagger = new RoomTags.Tagger(h.home);
  const textures = new ThreeTextures(() => {});
  const threeScene = new ThreeScene(new ThreeMaterials(textures), () => {});
  const root = new Group3D();
  const room3D = new Room3D(h.a, h.home, null, false, false);
  const wall3D = new Wall3D(h.w, h.home, null, false);
  const ground3D = new Ground3D(h.home, -1000, -1000, 2000, 2000, false);
  const label3D = new Label3D(new Label('text', 0, 0), h.home, null, false);
  [room3D, wall3D, ground3D, label3D].forEach((node) => root.addChild(node));
  threeScene.setRoot(root);
  const tagsOf = (branch) => {
    const tags = [];
    threeScene.scene.traverse((o) => {
      if (o.isMesh || o.isLineSegments) {
        const owner = threeScene.ownerOf(o);
        if (owner.item === branch.getUserData()) tags.push([owner.wallSide, tagger.tagOfItem(owner.item, owner.wallSide)]);
      }
    });
    return tags;
  };
  const A = tagger.tagOfItem(h.a, -1);
  const B = tagger.tagOfItem(h.b, -1);
  const room = tagsOf(room3D);
  assert.ok(room.length >= 2, 'a floor and a ceiling');
  assert.ok(room.every(([side, tag]) => side === -1 && tag === A), JSON.stringify(room));
  const wall = tagsOf(wall3D);
  assert.ok(wall.some(([side]) => side === 0) && wall.some(([side]) => side === 1), JSON.stringify(wall));
  for (const [side, tag] of wall) {
    assert.equal(tag, side === 0 ? B : side === 1 ? A : RoomTags.OUTDOORS, JSON.stringify(wall));
  }
  // the pre-review fix (a): ownerOf tells the room's ceiling (the child Room3D.CEILING_PART of a Room3D that kept it) from its floor; nothing else is a ceiling
  const parts = [];
  threeScene.scene.traverse((o) => {
    if (o.isMesh || o.isLineSegments) {
      const owner = threeScene.ownerOf(o);
      const node = threeScene.getNode(o);
      parts.push([owner.item === h.a ? room3D.getChildren().indexOf(node) : -1, owner.ceiling]);
    }
  });
  assert.equal(Room3D.CEILING_PART, 1);
  assert.ok(parts.some(([index, ceiling]) => index === 1 && ceiling) && parts.some(([index, ceiling]) => index === 0 && !ceiling), JSON.stringify(parts));
  assert.ok(parts.every(([index, ceiling]) => ceiling === (index === 1)), JSON.stringify(parts));
  // a Room3D made without its ceiling part (ignoreCeilingPart, as the plan's icons): its second child is the selection shape, no ceiling
  const roofless = new Room3D(h.a, h.home, null, true, false);
  const other = new ThreeScene(new ThreeMaterials(textures), () => {});
  other.setRoot(roofless);
  other.scene.traverse((o) => { if (o.isMesh || o.isLineSegments) assert.equal(other.ownerOf(o).ceiling, false); });
  other.dispose();
  const ground = tagsOf(ground3D);
  assert.ok(ground.length >= 1 && ground.every(([side, tag]) => side === -1 && tag === RoomTags.OUTDOORS));
  threeScene.dispose();
});

test('pre-review fix (b) of Task 3: roomAt gives the room under (x, y) at the level a height stands on (the last shown level whose elevation is at most the height): the virtual visitor\'s eye at 170 cm in A is in A, at 420 cm in C; outside, below every level, or on a hidden level, none; a home without levels takes its rooms of no level', () => {
  const h = homeOf();
  const tagger = new RoomTags.Tagger(h.home);
  assert.equal(tagger.roomAt(200, 200, 170), h.a);
  assert.equal(tagger.roomAt(600, 200, 0), h.b);
  assert.equal(tagger.roomAt(200, 200, 420), h.c);
  assert.equal(tagger.roomAt(-50, 200, 170), null, 'C is on the level above');
  assert.equal(tagger.roomAt(1000, 1000, 170), null);
  assert.equal(tagger.roomAt(200, 200, -10), null, 'under the first level');
  h.level2.setViewable(false);
  assert.equal(tagger.roomAt(200, 200, 420), h.a, 'a hidden level is not stood on');
  // the tags of tagOfPoint are the rooms of roomAt's level
  assert.equal(tagger.tagOfPoint(200, 200, h.level1), tagger.tagOfItem(h.a, -1));
  const plain = new Home();
  const room = new Room([[0, 0], [100, 0], [100, 100], [0, 100]]);
  plain.addRoom(room);
  const plainTagger = new RoomTags.Tagger(plain);
  assert.equal(plainTagger.roomAt(50, 50, 170), room);
  assert.equal(plainTagger.roomAt(50, 50, -50), room, 'no level: any height');
});

test('pre-review fix of Task 3 (S7 amended): a wall side\'s room is found by the points 2, 10 and 30 cm outside it, in that order, the first inside a room of the wall\'s level winning: a hand-drawn room 5 or 20 cm short of the side still takes it; 40 cm short it is outdoors', () => {
  for (const [gap, inside] of [[0, true], [5, true], [20, true], [29, true], [40, false]]) {
    const home = new Home();
    const level = new Level('1', 0, 12, 250);
    home.addLevel(level);
    const wall = new Wall(0, 0, 0, 400, 10, 250);
    home.addWall(wall);
    wall.setLevel(level);
    // the wall's left side (x = 5) faces x > 0 (a wall from (0, 0) to (0, 400): Wall.getPoints, as W of the home of step 1): the room starts `gap` cm further
    const room = new Room([[5 + gap, 0], [400, 0], [400, 400], [5 + gap, 400]]);
    home.addRoom(room);
    room.setLevel(level);
    const tagger = new RoomTags.Tagger(home);
    assert.equal(tagger.tagOfItem(wall, 0), inside ? tagger.tagOfItem(room, -1) : RoomTags.OUTDOORS, `a room ${gap} cm short`);
    assert.equal(tagger.tagOfItem(wall, 1), RoomTags.OUTDOORS, 'the other side');
  }
  // the nearest probe wins: a room from 10 to 20 cm (the 10 cm point) and another from 25 cm (the 30 cm point): the near one
  const home = new Home();
  const wall = new Wall(0, 0, 0, 400, 10, 250);
  home.addWall(wall);
  const near = new Room([[10, 0], [20, 0], [20, 400], [10, 400]]);
  const far = new Room([[25, 0], [400, 0], [400, 400], [25, 400]]);
  home.addRoom(far);
  home.addRoom(near);
  const tagger = new RoomTags.Tagger(home);
  assert.equal(tagger.tagOfItem(wall, 0), tagger.tagOfItem(near, -1));
  // the points 30 cm outside the left side, at its middle (5, 200)
  assert.deepEqual([...RoomTags.samplesOf(wall, 0, 30)[8]].map((v) => Math.round(v * 1e6) / 1e6 + 0), [35, 200]);
});

test('fix round 1 (ruling T3-R4, S7 amended): a wall side carries up to 4 room tags: at each point every 25 cm along it the first room 2, 10 or 30 cm out wins; the rooms with the most points first; outdoors only when no point is in a room', () => {
  // the home of step 1: an outer wall along A and B (y = 0, from x = 0 to 800); its right side faces y > 0
  const h = homeOf();
  const along = new Wall(0, 0, 800, 0, 10, 250);
  h.home.addWall(along);
  along.setLevel(h.level1);
  const tagger = new RoomTags.Tagger(h.home);
  const A = tagger.tagOfItem(h.a, -1);
  const B = tagger.tagOfItem(h.b, -1);
  assert.deepEqual([...tagger.tagsOfItem(along, 1)].sort(), [A, B].sort(), 'A and B');
  assert.ok([A, B].includes(tagger.tagOfItem(along, 1)), 'tagOfItem: the first of them');
  assert.deepEqual([...tagger.tagsOfItem(along, 0)], [RoomTags.OUTDOORS], 'its outer side');
  assert.deepEqual([...tagger.tagsOfItem(h.sofa, -1)], [A], 'one tag for any other item');
  assert.deepEqual([...tagger.tagsOfItem(h.window, -1)], [RoomTags.ALL]);
  // a wall along a room and empty space: the room's tag
  const home = new Home();
  const room = new Room([[0, 5], [300, 5], [300, 400], [0, 400]]);
  home.addRoom(room);
  const half = new Wall(0, 0, 600, 0, 10, 250);
  home.addWall(half);
  const halfTagger = new RoomTags.Tagger(home);
  assert.deepEqual([...halfTagger.tagsOfItem(half, 1)], [halfTagger.tagOfItem(room, -1)]);
  // a wall along 5 rooms of 4, 8, 10, 12 and 7 points: the 4 with the most points, most first
  const five = new Home();
  const edges = [0, 90, 290, 540, 840, 1000];
  const rooms = edges.slice(0, 5).map((x, i) => { const r = new Room([[x, 5], [edges[i + 1], 5], [edges[i + 1], 300], [x, 300]]); five.addRoom(r); return r; });
  const long = new Wall(0, 0, 1000, 0, 10, 250);
  five.addWall(long);
  const fiveTagger = new RoomTags.Tagger(five);
  const tags = rooms.map((r) => fiveTagger.tagOfItem(r, -1));
  assert.equal(RoomTags.WALL_TAGS, 4);
  assert.equal(RoomTags.WALL_SAMPLE_STEP, 25);
  assert.deepEqual([...fiveTagger.tagsOfItem(long, 1)], [tags[3], tags[2], tags[1], tags[4]]);
  // kept until invalidate
  rooms[4].setPoints([[0, 5], [1000, 5], [1000, 300], [0, 300]]);
  assert.deepEqual([...fiveTagger.tagsOfItem(long, 1)], [tags[3], tags[2], tags[1], tags[4]]);
  fiveTagger.invalidate();
  assert.deepEqual([...fiveTagger.tagsOfItem(long, 1)], [tags[4]], 'the last room, now over the whole wall, is in front of the others');
});

test('Task 6 (the speed bench, a piece drag): invalidate keeps the tags of every wall side and piece whose own place, level and rooms did not change, and finds them again only for what did: a moved piece, a moved wall, a changed room or level', () => {
  const h = homeOf();
  const tagger = new RoomTags.Tagger(h.home);
  const A = tagger.tagOfItem(h.a, -1);
  const B = tagger.tagOfItem(h.b, -1);
  const C = tagger.tagOfItem(h.c, -1);
  // every call of Room.containsPoint is counted: a tag found again asks the rooms, a kept one does not
  let asked = 0;
  const containsPoint = Room.prototype.containsPoint;
  Room.prototype.containsPoint = function (...args) { asked++; return containsPoint.apply(this, args); };
  const items = [h.w, h.o, h.window, h.sofa, h.chair, h.lampB, h.lampOut, h.lampUp];
  const all = () => items.flatMap((item) => [0, 1, -1].flatMap((side) => [...tagger.tagsOfItem(item, side)]));
  try {
    const first = all();
    assert.ok(asked > 100, `the first time every side is sampled (${asked} calls)`);
    tagger.invalidate();
    asked = 0;
    assert.deepEqual(all(), first, 'nothing changed: the same tags');
    assert.equal(asked, 0, 'nothing changed: no room asked');
    // a piece moved: its tag alone is found again (its level's two rooms asked once), the walls' are kept
    h.sofa.setX(600);
    tagger.invalidate();
    asked = 0;
    assert.equal(tagger.tagOfItem(h.sofa, -1), B, 'the moved sofa is in B');
    assert.equal(asked, 2, 'A and B asked for the sofa alone');
    asked = 0;
    all();
    assert.equal(asked, 0, 'the walls and the other pieces kept');
    // a piece taken to another level: its tag found again there
    h.chair.setX(200);
    h.chair.setY(200);
    h.chair.setLevel(h.level2);
    tagger.invalidate();
    assert.equal(tagger.tagOfItem(h.chair, -1), C, 'the chair on level 2 is in C');
    // a wall moved into A: its sides found again, O's kept
    h.w.setXStart(300);
    h.w.setXEnd(300);
    tagger.invalidate();
    asked = 0;
    assert.equal(tagger.tagOfItem(h.w, 0), A);
    assert.equal(tagger.tagOfItem(h.w, 1), A);
    assert.ok(asked > 0, 'the moved wall sampled again');
    asked = 0;
    tagger.tagsOfItem(h.o, 0);
    tagger.tagsOfItem(h.o, 1);
    assert.equal(asked, 0, 'O kept');
    // a room changed: everything found again (B now covers the sofa no more)
    h.b.setPoints([[400, 0], [500, 0], [500, 400], [400, 400]]);
    tagger.invalidate();
    asked = 0;
    assert.equal(tagger.tagOfItem(h.sofa, -1), RoomTags.OUTDOORS, 'B shrunk away from the sofa');
    assert.ok(asked > 0);
    asked = 0;
    tagger.tagsOfItem(h.o, 1);
    assert.ok(asked > 0, 'a changed room samples the walls again');
    // a level changed: level 1 raised to level 2's elevation, level 2 first in its order there; C is then a room of level 1's (Room.isAtLevel), and O's outer side,
    // which C reaches beyond, faces C
    assert.deepEqual([...tagger.tagsOfItem(h.o, 1)], [RoomTags.OUTDOORS]);
    h.level2.setElevationIndex(0);
    h.level1.setElevationIndex(1);
    h.level1.setElevation(250);
    tagger.invalidate();
    assert.deepEqual([...tagger.tagsOfItem(h.o, 1)], [C], 'C now at level 1\'s elevation, before it');
  } finally {
    Room.prototype.containsPoint = containsPoint;
  }
});

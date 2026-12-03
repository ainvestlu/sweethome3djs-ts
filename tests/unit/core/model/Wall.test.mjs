// Unit tests of the core's Wall (sh3djs/src/core/model/Wall.ts) against the Java it was converted from: its constructors, the setters and
// their events, the joins, the corners of straight, round and joined walls and their caches, the level, clone and the copies of a list
// of walls, and the round trip of its attributes.
// Expected values: Wall.java and HomeObject.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/Wall.java`), cited
// Wall.java:<line> (the block of plan 1's tests below cites the same file as WJ:<line>).
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore, pageArray, plain } from '../../support/core.mjs';
import { exportHomeXml, loadGoldenPage, readHomeXml } from '../golden/homes.mjs';

const page = loadCore();
const { Wall, Level } = page;

test('the 6-argument constructor keeps the ends, the thickness and the height', () => {
  // Wall.java:91-93 delegates to the 8-argument constructor (Wall.java:123-133), which stores each value
  const wall = new Wall(0, 0, 500, 0, 10, 250);
  assert.equal(wall.getXStart(), 0); // Wall.java:138
  assert.equal(wall.getYStart(), 0); // Wall.java:159
  assert.equal(wall.getXEnd(), 500); // Wall.java:180
  assert.equal(wall.getYEnd(), 0); // Wall.java:201
  assert.equal(wall.getThickness(), 10); // Wall.java:403
  assert.equal(wall.getHeight(), 250); // Wall.java:425
  assert.equal(wall.getHeightAtEnd(), null); // Wall.java:445, never set by the constructor
  assert.equal(wall.getArcExtent(), null); // Wall.java:262, never set by the constructor
  assert.equal(wall.getPattern(), null); // Wall.java:91-93 passes a null pattern
  assert.equal(wall.getWallAtStart(), null); // Wall.java:316
  assert.equal(wall.getWallAtEnd(), null); // Wall.java:352
  assert.match(wall.getId(), /^wall-/); // Wall.java:113 createId("wall"); HomeObject.java:61-63 prefix + "-" + UUID
});

test('a straight wall is as long as the distance between its ends', () => {
  // Wall.java:222-226: no arc extent, Point2D.distance(xStart, yStart, xEnd, yEnd)
  assert.equal(new Wall(0, 0, 500, 0, 10, 250).getLength(), 500);
  assert.equal(new Wall(0, 0, 300, 400, 10, 250).getLength(), 500);
  assert.equal(new Wall(100, 100, 100, 100, 10, 250).getLength(), 0);
});

test('getPoints gives the 4 corners of the band, left side first', () => {
  // Wall.java:992-1012, straight wall: angle = atan2(0, 500) = 0, sin 0, cos 1, half thickness 5 on each side:
  // {xStart + 0, yStart - 5}, {xEnd + 0, yEnd - 5}, {xEnd - 0, yEnd + 5}, {xStart - 0, yStart + 5}
  const wall = new Wall(0, 0, 500, 0, 10, 250);
  assert.deepEqual(plain(wall.getPoints()), [[0, -5], [500, -5], [500, 5], [0, 5]]);
  // A vertical wall going down (Wall.java:992-1012: angle = atan2(500, 0) = PI/2, sin 1, cos ~6e-17)
  const vertical = plain(new Wall(0, 0, 0, 500, 10, 250).getPoints());
  const expected = [[5, 0], [5, 500], [-5, 500], [-5, 0]];
  for (let i = 0; i < 4; i++) {
    assert.ok(Math.abs(vertical[i][0] - expected[i][0]) < 1e-9, `x of point ${i}`);
    assert.ok(Math.abs(vertical[i][1] - expected[i][1]) < 1e-9, `y of point ${i}`);
  }
});

test('getPoints returns a copy each time', () => {
  // Wall.java:786 returns clonePoints(pointsCache); Wall.java:793-798 clones every point
  const wall = new Wall(0, 0, 500, 0, 10, 250);
  const points = wall.getPoints();
  points[0][0] = 1234;
  points[1] = [9, 9];
  assert.deepEqual(plain(wall.getPoints()), [[0, -5], [500, -5], [500, 5], [0, 5]]);
});

test('getPoints follows a change of thickness', () => {
  // Wall.java:410-416: setThickness clears the points cache
  const wall = new Wall(0, 0, 500, 0, 10, 250);
  wall.getPoints();
  wall.setThickness(20);
  assert.deepEqual(plain(wall.getPoints()), [[0, -10], [500, -10], [500, 10], [0, 10]]);
});

test('containsPoint: inside, outside, and within a margin', () => {
  // Wall.java:1097-1099 -> 1106-1108 -> 1157-1162: margin 0 is shape.contains(x, y), otherwise the shape must intersect the
  // 2*margin square around the point; the shape is the closed path of getPoints() (Wall.java:1168-1180)
  const wall = new Wall(0, 0, 500, 0, 10, 250);
  assert.equal(wall.containsPoint(250, 0, 0), true);
  assert.equal(wall.containsPoint(250, 4, 0), true);
  assert.equal(wall.containsPoint(250, 6, 0), false);
  assert.equal(wall.containsPoint(-1, 0, 0), false);
  assert.equal(wall.containsPoint(501, 0, 0), false);
  assert.equal(wall.containsPoint(250, 7, 3), true); // the square 247..253 x 4..10 overlaps the band
  assert.equal(wall.containsPoint(250, 9, 3), false); // the square 247..253 x 6..12 does not
  // The 4-argument form (Wall.java:1106): with no baseboard, the shape is the same
  assert.equal(wall.containsPoint(250, 4, false, 0), true);
  assert.equal(wall.containsPoint(250, 6, true, 0), false);
});

test('clone is independent of its original and keeps its id', () => {
  // Wall.java:1244-1253: the clone drops the joined walls, the level and the caches; HomeObject.java:309-313 keeps the id
  const wall = new Wall(0, 0, 500, 0, 10, 250);
  const other = new Wall(500, 0, 500, 400, 10, 250);
  wall.setWallAtEnd(other);
  wall.setLevel(new Level('Level 0', 0, 12, 250));
  const clone = wall.clone();
  assert.notEqual(clone, wall);
  assert.equal(clone.getId(), wall.getId());
  assert.equal(clone.getXEnd(), 500);
  assert.equal(clone.getThickness(), 10);
  assert.equal(clone.getHeight(), 250);
  assert.equal(clone.getWallAtEnd(), null);
  assert.equal(clone.getLevel(), null);
  assert.deepEqual(plain(clone.getPoints()), [[0, -5], [500, -5], [500, 5], [0, 5]]);
  clone.setXEnd(800);
  clone.setThickness(20);
  assert.equal(wall.getXEnd(), 500);
  assert.equal(wall.getThickness(), 10);
  assert.equal(wall.getWallAtEnd(), other);
  assert.deepEqual(plain(wall.getPoints()), [[0, -5], [500, -5], [500, 5], [0, 5]]);
});

// More Wall.java lines (the same file as above), cited WJ:<line>.
const { Baseboard, CatalogTexture, URLContent } = page;
const pattern = new CatalogTexture('p1', 'hatchUp', new URLContent('test://hatch.png'), 10, 10, null);

/** WJ:125-131: what the 8-argument constructor stores, which every shorter shape ends in. */
function assertWall(wall, { height, wallPattern }) {
  assert.deepEqual([wall.getXStart(), wall.getYStart(), wall.getXEnd(), wall.getYEnd()], [1, 2, 301, 402]);
  assert.equal(wall.getThickness(), 10);
  assert.equal(wall.getHeight(), height);
  assert.equal(wall.getPattern(), wallPattern);
}

test('Wall(5 floats) has a height of 0 and no pattern', () => {
  // Wall.java:82-84: this(xStart, yStart, xEnd, yEnd, thickness, 0) -> WJ:91-93 (null pattern)
  const wall = new Wall(1, 2, 301, 402, 10);
  assertWall(wall, { height: 0, wallPattern: null });
  assert.match(wall.getId(), /^wall-/);
});

test('Wall(String, 6 floats) keeps the id and has no pattern', () => {
  // Wall.java:101-103: this(id, xStart, yStart, xEnd, yEnd, thickness, height, null)
  const wall = new Wall('wall-fixed', 1, 2, 301, 402, 10, 250);
  assert.equal(wall.getId(), 'wall-fixed');
  assertWall(wall, { height: 250, wallPattern: null });
});

test('Wall(6 floats, TextureImage) keeps the pattern and makes the id', () => {
  // Wall.java:112-114: this(createId("wall"), ..., pattern)
  const wall = new Wall(1, 2, 301, 402, 10, 250, pattern);
  assert.match(wall.getId(), /^wall-/);
  assertWall(wall, { height: 250, wallPattern: pattern });
});

test('Wall(String, 6 floats, TextureImage) keeps the id and the pattern', () => {
  // Wall.java:123-132
  const wall = new Wall('wall-fixed', 1, 2, 301, 402, 10, 250, pattern);
  assert.equal(wall.getId(), 'wall-fixed');
  assertWall(wall, { height: 250, wallPattern: pattern });
});

test('getPoints(boolean) adds the baseboards to the sides only when asked', () => {
  // Wall.java:774-788: includeBaseboards and a baseboard on a side: the points of getShapePoints(true), else those of (false);
  // WJ:996-999 adds the left baseboard's thickness to the left side, and the right one's to the right side. getInstance keeps the
  // thickness and height in the order given (Baseboard.java:65-68; the public constructor crosses them, see Baseboard.test.mjs)
  const wall = new Wall(0, 0, 500, 0, 10, 250);
  wall.setLeftSideBaseboard(Baseboard.getInstance(2, 10, null, null));
  wall.setRightSideBaseboard(Baseboard.getInstance(3, 10, null, null));
  assert.deepEqual(plain(wall.getPoints(false)), [[0, -5], [500, -5], [500, 5], [0, 5]]);
  assert.deepEqual(plain(wall.getPoints(true)), [[0, -7], [500, -7], [500, 8], [0, 8]]);
  assert.deepEqual(plain(wall.getPoints()), [[0, -5], [500, -5], [500, 5], [0, 5]]); // Wall.java:766-768: getPoints(false)
  // a wall without baseboard has the same points either way
  const plainWall = new Wall(0, 0, 500, 0, 10, 250);
  assert.deepEqual(plain(plainWall.getPoints(true)), plain(plainWall.getPoints(false)));
});

test('Wall.duplicate(List) copies the walls with new ids and keeps the joins between the copies', () => {
  // Wall.java:1199-1207: each wall.duplicate(), then updateBoundWalls (WJ:1224-1237) joins the copies as the originals are joined
  const first = new Wall(0, 0, 500, 0, 10, 250);
  const second = new Wall(500, 0, 500, 400, 10, 250);
  first.setWallAtEnd(second);
  second.setWallAtStart(first);
  const copies = Wall.duplicate(pageArray(page, [first, second]));
  assert.equal(copies.length, 2);
  assert.notEqual(copies[0], first);
  assert.notEqual(copies[0].getId(), first.getId());
  assert.match(copies[0].getId(), /^wall-/);
  assert.deepEqual([copies[1].getXStart(), copies[1].getYEnd()], [500, 400]);
  assert.equal(copies[0].getWallAtEnd(), copies[1]);
  assert.equal(copies[1].getWallAtStart(), copies[0]);
  assert.equal(copies[0].getWallAtStart(), null);
  // a wall joined to a wall that is not in the list loses that join
  const alone = Wall.duplicate(pageArray(page, [first]));
  assert.equal(alone[0].getWallAtEnd(), null);
});

test('Wall.clone(List) clones the walls, ids included, and keeps the joins between the clones', () => {
  // Wall.java:1214-1222: each wall.clone() (same id), then updateBoundWalls
  const first = new Wall(0, 0, 500, 0, 10, 250);
  const second = new Wall(500, 0, 500, 400, 10, 250);
  first.setWallAtEnd(second);
  second.setWallAtStart(first);
  const clones = Wall.clone(pageArray(page, [first, second]));
  assert.equal(clones.length, 2);
  assert.notEqual(clones[0], first);
  assert.equal(clones[0].getId(), first.getId());
  assert.equal(clones[1].getId(), second.getId());
  assert.equal(clones[0].getWallAtEnd(), clones[1]);
  assert.equal(clones[1].getWallAtStart(), clones[0]);
  assert.equal(first.getWallAtEnd(), second); // the originals keep theirs
  const alone = Wall.clone(pageArray(page, [first]));
  assert.equal(alone[0].getWallAtEnd(), null);
});

// The tests below cover the rest of Wall.java at bb90e71 (cited Wall.java:<line>), HomeObject.java at bb90e71 (cited
// HomeObject.java:<line>) and, for the round trip, HomeXMLExporter.java and HomeXMLHandler.java at bb90e71. The values marked
// "printed by OpenJDK 21" were checked by running Wall.java, HomeObject.java, Level.java, Baseboard.java, HomeTexture.java and
// CatalogTexture.java of bb90e71 (Ruling L). The corners of a wall are Java floats computed here in doubles: compared within 1E-5
// relative (P3-C), relative to the larger coordinate of the corner and at least 1 cm, as a float near 0 holds the rounding of the
// larger values it was computed from (Java's corner (104.99999, -6.1035156E-5) of a half circle is (105, -1.1E-13) in doubles).
const TypeErrorOfPage = vm.runInContext('TypeError', page);
const { IllegalArgumentException, HomeTexture } = page;

/** The events the wall fires, as [property, old value, new value]. */
function events(target) {
  const heard = [];
  target.addPropertyChangeListener((event) => heard.push([event.getPropertyName(), event.getOldValue(), event.getNewValue()]));
  return heard;
}

/** Asserts that the points are the Java floats expected, within 1E-5 relative to each corner's larger coordinate (P3-C). */
function assertPoints(actual, expected, message) {
  const points = plain(actual);
  assert.equal(points.length, expected.length, `${message}: ${points.length} points, not ${expected.length}`);
  points.forEach((point, i) => point.forEach((value, j) => assert.ok(
    Math.abs(value - expected[i][j]) <= 1E-5 * Math.max(1, Math.abs(expected[i][0]), Math.abs(expected[i][1])),
    `${message}: point ${i} [${j}] is ${value}, not ${expected[i][j]}`)));
}

/** Asserts that actual is within 1E-5 relative of the Java float expected (P3-C). */
function assertCloseTo(actual, expected, message) {
  assert.ok(Math.abs(actual - expected) <= 1E-5 * Math.max(1, Math.abs(expected)), `${message}: ${actual} is not ${expected}`);
}

/** Two walls joined end to start as in Wall.java's examples: first.setWallAtEnd(second), second.setWallAtStart(first). */
function joinEndToStart(first, second) {
  first.setWallAtEnd(second);
  second.setWallAtStart(first);
}

const wall = (xStart, yStart, xEnd, yEnd, thickness) => new Wall(xStart, yStart, xEnd, yEnd, thickness, 250);
const roundWall = (xStart, yStart, xEnd, yEnd, thickness, arcExtent) => {
  const round = wall(xStart, yStart, xEnd, yEnd, thickness);
  round.setArcExtent(Math.fround(arcExtent));
  return round;
};

test('Wall(String, ...) refuses a null id, and the other fields start at the Java defaults (Wall.java:47-73, 123-132)', () => {
  // HomeObject.java:69-72: IllegalArgumentException("ID must exist"). Printed by OpenJDK 21: no arc, no joins, no height at end, no
  // colors, textures or baseboards, shininess 0, no top color, no level, not trapezoidal
  assert.throws(() => new Wall(null, 0, 0, 100, 0, 10, 250, null), (e) => e instanceof IllegalArgumentException && e.message === 'ID must exist');
  assert.throws(() => new Wall(null, 0, 0, 100, 0, 10, 250), (e) => e instanceof IllegalArgumentException && e.message === 'ID must exist');
  const fresh = new Wall('d', 0, 0, 100, 0, 10, 250);
  for (const getter of ['getArcExtent', 'getHeightAtEnd', 'getLeftSideColor', 'getRightSideColor', 'getLeftSideTexture',
    'getRightSideTexture', 'getLeftSideBaseboard', 'getRightSideBaseboard', 'getTopColor', 'getLevel', 'getPattern']) {
    assert.equal(fresh[getter](), null, getter);
  }
  assert.equal(fresh.getLeftSideShininess(), 0);
  assert.equal(fresh.getRightSideShininess(), 0);
  assert.equal(fresh.isTrapezoidal(), false); // Wall.java:465-469: no height at end
});

test('Each Wall setter stores its value and fires its property once, with the old and the new value (Wall.java:145-706)', () => {
  // Each fires when the value differs: != for the floats, the pattern and the level, != then equals for the Float, Integer, texture
  // and baseboard values. Printed by OpenJDK 21 with the same calls: an equal baseboard and an equal texture are silent, each other
  // value fires once (LEFT_SIDE_COLOR null->1193046, ..., THICKNESS 10.0->12.0, HEIGHT 250.0->260.0, HEIGHT_AT_END null->270.0,
  // ARC_EXTENT null->1.0, X_START 0.0->1.0, ...)
  const target = new Wall('w', 0, 0, 500, 0, 10, 250);
  const heard = events(target);
  const baseboard = Baseboard.getInstance(2, 10, null, null);
  const texture = new HomeTexture(new CatalogTexture('t', null, 10, 20));
  const level = new Level('l1', 'L1', 100, 12, 250);
  const calls = [
    ['setXStart', 'getXStart', 1, 'X_START', 0],
    ['setYStart', 'getYStart', 2, 'Y_START', 0],
    ['setXEnd', 'getXEnd', 3, 'X_END', 500],
    ['setYEnd', 'getYEnd', 4, 'Y_END', 0],
    ['setArcExtent', 'getArcExtent', 1, 'ARC_EXTENT', null],
    ['setThickness', 'getThickness', 12, 'THICKNESS', 10],
    ['setHeight', 'getHeight', 260, 'HEIGHT', 250],
    ['setHeightAtEnd', 'getHeightAtEnd', 270, 'HEIGHT_AT_END', null],
    ['setLeftSideColor', 'getLeftSideColor', 0x123456, 'LEFT_SIDE_COLOR', null],
    ['setRightSideColor', 'getRightSideColor', 0x654321, 'RIGHT_SIDE_COLOR', null],
    ['setLeftSideTexture', 'getLeftSideTexture', texture, 'LEFT_SIDE_TEXTURE', null],
    ['setRightSideTexture', 'getRightSideTexture', texture, 'RIGHT_SIDE_TEXTURE', null],
    ['setLeftSideShininess', 'getLeftSideShininess', 0.25, 'LEFT_SIDE_SHININESS', 0],
    ['setRightSideShininess', 'getRightSideShininess', 0.5, 'RIGHT_SIDE_SHININESS', 0],
    ['setLeftSideBaseboard', 'getLeftSideBaseboard', baseboard, 'LEFT_SIDE_BASEBOARD', null],
    ['setRightSideBaseboard', 'getRightSideBaseboard', baseboard, 'RIGHT_SIDE_BASEBOARD', null],
    ['setPattern', 'getPattern', pattern, 'PATTERN', null],
    ['setTopColor', 'getTopColor', 0x112233, 'TOP_COLOR', null],
    ['setLevel', 'getLevel', level, 'LEVEL', null],
  ];
  for (const [setter, getter, value, property, oldValue] of calls) {
    target[setter](value);
    target[setter](value);
    assert.equal(target[getter](), value, getter);
    assert.deepEqual(heard.splice(0), [[property, oldValue, value]], setter);
  }
  // an equal texture or baseboard is not set again (Wall.java:526-527, 546-547, 612-613, 635-636): the public Baseboard constructor
  // crosses its first two arguments (Baseboard.test.mjs), so new Baseboard(10, 2, ...) equals getInstance(2, 10, ...)
  for (const [setter, getter, equal, kept] of [['setLeftSideTexture', 'getLeftSideTexture', new HomeTexture(new CatalogTexture('t', null, 10, 20)), texture],
    ['setRightSideTexture', 'getRightSideTexture', new HomeTexture(new CatalogTexture('t', null, 10, 20)), texture],
    ['setLeftSideBaseboard', 'getLeftSideBaseboard', new Baseboard(10, 2, null, null), baseboard],
    ['setRightSideBaseboard', 'getRightSideBaseboard', new Baseboard(10, 2, null, null), baseboard]]) {
    assert.notEqual(equal, kept);
    target[setter](equal);
    assert.equal(target[getter](), kept, getter);
  }
  assert.deepEqual(heard, []);
  // the pattern is compared by identity (Wall.java:658): another pattern of the same image fires
  const samePattern = new CatalogTexture('p1', 'hatchUp', new URLContent('test://hatch.png'), 10, 10, null);
  target.setPattern(samePattern);
  assert.deepEqual(heard.splice(0), [['PATTERN', pattern, samePattern]]);
  // null comes back for each object value, and null again is silent
  for (const [setter, property, oldValue] of [['setArcExtent', 'ARC_EXTENT', 1], ['setHeight', 'HEIGHT', 260],
    ['setHeightAtEnd', 'HEIGHT_AT_END', 270], ['setLeftSideColor', 'LEFT_SIDE_COLOR', 0x123456],
    ['setRightSideColor', 'RIGHT_SIDE_COLOR', 0x654321], ['setLeftSideTexture', 'LEFT_SIDE_TEXTURE', texture],
    ['setRightSideTexture', 'RIGHT_SIDE_TEXTURE', texture], ['setLeftSideBaseboard', 'LEFT_SIDE_BASEBOARD', baseboard],
    ['setRightSideBaseboard', 'RIGHT_SIDE_BASEBOARD', baseboard], ['setPattern', 'PATTERN', samePattern],
    ['setTopColor', 'TOP_COLOR', 0x112233], ['setLevel', 'LEVEL', level]]) {
    target[setter](null);
    target[setter](null);
    assert.deepEqual(heard.splice(0), [[property, oldValue, null]], setter);
  }
});

test('Wall.setWallAtStart and setWallAtEnd fire once and detach the wall joined before (Wall.java:327-397)', () => {
  // Printed by OpenJDK 21: A.setWallAtEnd(B) fires WALL_AT_END on A, B.setWallAtStart(A) WALL_AT_START on B; A.setWallAtEnd(C) fires
  // on A, and detaches B (B fires WALL_AT_START B->null, C nothing); A.setWallAtEnd(null) fires on A only
  const first = new Wall('A', 0, 0, 100, 0, 10, 250);
  const second = new Wall('B', 100, 0, 100, 100, 10, 250);
  const third = new Wall('C', 0, 0, 0, 100, 10, 250);
  const [heardA, heardB, heardC] = [events(first), events(second), events(third)];
  joinEndToStart(first, second);
  first.setWallAtEnd(second);
  assert.deepEqual(heardA.splice(0), [['WALL_AT_END', null, second]]);
  assert.deepEqual(heardB.splice(0), [['WALL_AT_START', null, first]]);
  first.setWallAtEnd(third);
  assert.deepEqual(heardA.splice(0), [['WALL_AT_END', second, third]]);
  assert.deepEqual(heardB.splice(0), [['WALL_AT_START', first, null]]);
  assert.equal(second.getWallAtStart(), null);
  first.setWallAtEnd(null);
  assert.deepEqual(heardA.splice(0), [['WALL_AT_END', third, null]]);
  assert.deepEqual(heardC, []);
  // a wall joined at both ends to this one is detached at its start only (Wall.java:391-395, the else if); printed by OpenJDK 21:
  // B's start becomes null, its end stays A
  second.setWallAtStart(first);
  second.setWallAtEnd(first);
  first.setWallAtStart(second);
  heardA.splice(0);
  heardB.splice(0);
  first.setWallAtStart(null);
  assert.deepEqual(heardA.splice(0), [['WALL_AT_START', second, null]]);
  assert.deepEqual(heardB.splice(0), [['WALL_AT_START', first, null]]);
  assert.equal(second.getWallAtEnd(), first);
  // a wall that is joined elsewhere is not detached (Wall.java:390-396)
  first.setWallAtStart(third);
  first.setWallAtStart(null);
  assert.deepEqual(heardA.splice(0), [['WALL_AT_START', null, third], ['WALL_AT_START', third, null]]);
  assert.deepEqual(heardC, []);
});

test('Wall.move moves both ends and fires each coordinate that changes (Wall.java:1185-1190)', () => {
  // Printed by OpenJDK 21: X_START 0.0->5.0, Y_START 0.0->-5.0, X_END 100.0->105.0, Y_END 0.0->-5.0, the corners
  // [[5,-10],[105,-10],[105,0],[5,0]]; move(0, 0) fires nothing
  const moved = new Wall('m', 0, 0, 100, 0, 10, 250);
  const heard = events(moved);
  moved.move(5, -5);
  assert.deepEqual(heard.splice(0), [['X_START', 0, 5], ['Y_START', 0, -5], ['X_END', 100, 105], ['Y_END', 0, -5]]);
  assert.deepEqual(plain(moved.getPoints()), [[5, -10], [105, -10], [105, 0], [5, 0]]);
  moved.move(0, 0);
  assert.deepEqual(heard, []);
});

test('Wall.isAtLevel: its level, a level of the same elevation and a higher index, or a level its top reaches (Wall.java:714-741)', () => {
  // Printed by OpenJDK 21: a wall of height 260 at L0 (elevation 0) is at L0, at L0b (elevation 0, index 1) and at L1 (elevation
  // 250), not at L2 (300) nor null; at L0b it is not at L0 (a smaller index); a trapezoidal wall reaches with its highest end (240 and
  // 320: at L1 and L2); without a height its maximum is 0 (not at L1); without a level it is only at null; a height of exactly 250 does
  // not reach L1 (the > of Wall.java:723); equal heights are not trapezoidal
  const l0 = new Level('l0', 'L0', 0, 12, 250);
  const l0b = new Level('l0b', 'L0b', 0, 12, 250);
  l0b.setElevationIndex(1);
  const l1 = new Level('l1', 'L1', 250, 12, 250);
  const l2 = new Level('l2', 'L2', 300, 12, 250);
  const atL0 = new Wall('v', 0, 0, 100, 0, 10, 260);
  atL0.setLevel(l0);
  assert.deepEqual([l0, l0b, l1, l2, null].map((level) => atL0.isAtLevel(level)), [true, true, true, false, false]);
  const atL0b = new Wall('v2', 0, 0, 100, 0, 10, 260);
  atL0b.setLevel(l0b);
  assert.equal(atL0b.isAtLevel(l0), false);
  const sloped = new Wall('v3', 0, 0, 100, 0, 10, 240);
  sloped.setLevel(l0);
  sloped.setHeightAtEnd(320);
  assert.equal(sloped.isTrapezoidal(), true);
  assert.deepEqual([sloped.isAtLevel(l1), sloped.isAtLevel(l2)], [true, true]);
  sloped.setHeight(null);
  assert.equal(sloped.isTrapezoidal(), false);
  assert.equal(sloped.isAtLevel(l1), false); // Wall.java:733-735
  const noLevel = new Wall('v4', 0, 0, 100, 0, 10, 240);
  assert.deepEqual([noLevel.isAtLevel(null), noLevel.isAtLevel(l0)], [true, false]);
  const exact = new Wall('v5', 0, 0, 100, 0, 10, 250);
  exact.setLevel(l0);
  assert.equal(exact.isAtLevel(l1), false);
  const level = new Wall('v6', 0, 0, 100, 0, 10, 240);
  level.setHeightAtEnd(240);
  level.setLevel(l0);
  assert.deepEqual([level.isTrapezoidal(), level.isAtLevel(l1)], [false, false]);
});

test('A round wall: its corners along both arcs, its center, its length (Wall.java:222-310, 940-990, 1019-1034)', () => {
  // Printed by OpenJDK 21: (0,0)-(100,0), thickness 10, arc PI/2: 24 corners, the outer arc first; the center (50, 49.999996), the
  // length 111.072075, the distance between the ends 100
  const quarter = roundWall(0, 0, 100, 0, 10, Math.PI / 2);
  assertPoints(quarter.getPoints(), [[-3.5355341, -3.5355375], [4.6282783, -10.609522], [13.715727, -16.44967], [23.541836, -20.937105],
    [33.90654, -23.980455], [44.59886, -25.51778], [55.401142, -25.51778], [66.09347, -23.980453], [76.458176, -20.937101],
    [86.28426, -16.449675], [95.37173, -10.60952], [103.535545, -3.5355294], [96.46447, 3.5355375], [89.378944, -2.604108],
    [81.491776, -7.672885], [72.96353, -11.567604], [63.967815, -14.208985], [54.687748, -15.543259], [45.312252, -15.543259],
    [36.032192, -14.208987], [27.036476, -11.567608], [18.508219, -7.672882], [10.621056, -2.6041093], [3.5355337, 3.5355303]], 'PI/2');
  assertCloseTo(quarter.getXArcCircleCenter(), 50, 'x center');
  assertCloseTo(quarter.getYArcCircleCenter(), 49.999996, 'y center');
  assertCloseTo(quarter.getLength(), 111.072075, 'length');
  assert.equal(quarter.getStartPointToEndPointDistance(), 100);
  assert.equal(new Wall(0, 0, 300, 400, 1, 1).getStartPointToEndPointDistance(), 500);
  // an arc above PI takes the other angle (Wall.java:297-299): printed by OpenJDK 21, 3 PI/2 gives the center (50, -50), the length
  // 333.21622 and 40 corners
  const large = roundWall(0, 0, 100, 0, 10, 3 * Math.PI / 2);
  assertCloseTo(large.getXArcCircleCenter(), 50, 'x center above PI');
  assertCloseTo(large.getYArcCircleCenter(), -50, 'y center above PI');
  assertCloseTo(large.getLength(), 333.21622, 'length above PI');
  assertPoints(large.getPoints(), [[-3.5355377, 3.53553], [-15.039557, -11.244836], [-22.563198, -28.397015], [-25.646004, -46.87127],
    [-24.099316, -65.536995], [-18.01779, -83.25187], [-7.7736154, -98.93175], [6.006287, -111.61704], [22.478569, -120.531395],
    [40.635147, -125.129265], [59.36485, -125.129265], [77.52144, -120.53139], [93.99372, -111.617035], [107.77361, -98.931755],
    [118.01779, -83.25186], [124.09932, -65.53699], [125.646, -46.871258], [122.56319, -28.396986], [115.03956, -11.244842],
    [103.53553, 3.5355382], [96.46446, -3.53553], [106.44902, -16.363691], [112.97891, -31.25035], [115.65455, -47.284508],
    [114.31215, -63.484833], [109.03388, -78.85989], [100.14277, -92.468765], [88.18295, -103.478546], [73.88636, -111.21548],
    [58.127922, -115.20606], [41.872074, -115.206055], [26.113647, -111.215485], [11.817055, -103.47855], [-0.14277431, -92.46876],
    [-9.03388, -78.85991], [-14.312147, -63.484844], [-15.654546, -47.284515], [-12.978923, -31.250374], [-6.449018, -16.363688],
    [3.5355308, -3.5355372]], '3 PI/2');
  // without an arc the center is the middle of the wall (Wall.java:271-272, 284-285)
  const straight = new Wall('s', 0, 10, 100, 30, 10, 250);
  assert.deepEqual([straight.getXArcCircleCenter(), straight.getYArcCircleCenter()], [50, 20]);
  // an arc of 0 is a straight wall (Wall.java:223-225, 941-942) but has a center: printed by OpenJDK 21, its length 100, its corners
  // those of the straight wall, its x center -1.968883E-6 (tan(PI/2) is finite)
  const flat = roundWall(0, 0, 100, 0, 10, 0);
  assert.equal(flat.getLength(), 100);
  assert.deepEqual(plain(flat.getPoints()), [[0, -5], [100, -5], [100, 5], [0, 5]]);
  assertCloseTo(flat.getXArcCircleCenter(), -1.968883E-6, 'x center of a flat arc');
  // a round wall whose ends are one point is drawn straight (Wall.java:943): printed by OpenJDK 21, [[5,0],[5,0],[5,10],[5,10]]
  assert.deepEqual(plain(roundWall(5, 5, 5, 5, 10, 1).getPoints()), [[5, 0], [5, 0], [5, 10], [5, 10]]);
});

test('A round wall\'s baseboards widen the arc on their side, whichever way it turns (Wall.java:953-969)', () => {
  // Printed by OpenJDK 21, (0,0)-(100,0), thickness 10, a left baseboard 2 thick and a right one 3 thick: getPoints(true) of the arc
  // -PI/2, of the arc PI/2, and of each with one baseboard
  const left = Baseboard.getInstance(2, 10, null, null);
  const right = Baseboard.getInstance(3, 10, null, null);
  const negative = roundWall(0, 0, 100, 0, 10, -Math.PI / 2);
  negative.setLeftSideBaseboard(left);
  negative.setRightSideBaseboard(right);
  assertPoints(negative.getPoints(), [[3.5355337, -3.5355303], [10.621056, 2.6041093], [18.508219, 7.672882], [27.036476, 11.567608],
    [36.032192, 14.208987], [45.312252, 15.543259], [54.687748, 15.543259], [63.967815, 14.208985], [72.96353, 11.567604],
    [81.491776, 7.672885], [89.378944, 2.604108], [96.46447, -3.5355375], [103.535545, 3.5355294], [95.37173, 10.60952],
    [86.28426, 16.449675], [76.458176, 20.937101], [66.09347, 23.980453], [55.401142, 25.51778], [44.59886, 25.51778],
    [33.90654, 23.980455], [23.541836, 20.937105], [13.715727, 16.44967], [4.6282783, 10.609522], [-3.5355341, 3.5355375]], '-PI/2');
  assertPoints(negative.getPoints(true), [[4.949747, -4.9497437], [11.819611, 1.003027], [19.466717, 5.9175243], [27.735405, 9.693708],
    [36.457325, 12.254694], [45.45493, 13.548354], [54.54507, 13.548354], [63.542686, 12.254692], [72.2646, 9.693705],
    [80.53328, 5.9175267], [88.18039, 1.0030258], [95.05026, -4.949751], [105.65686, 5.6568494], [97.169556, 13.011144],
    [87.722015, 19.082712], [77.50657, 23.74795], [66.73117, 26.911894], [55.615158, 28.510136], [44.384842, 28.510136],
    [33.268845, 26.911898], [22.493443, 23.747953], [12.27798, 19.082708], [2.830445, 13.011145], [-5.6568546, 5.6568575]], '-PI/2 baseboards');
  const positive = roundWall(0, 0, 100, 0, 10, Math.PI / 2);
  positive.setLeftSideBaseboard(left);
  positive.setRightSideBaseboard(right);
  assertPoints(positive.getPoints(true), [[-4.9497476, -4.949751], [3.4297228, -12.210604], [12.757229, -18.205029], [22.842907, -22.811005],
    [33.48141, -25.93475], [44.45618, -27.512684], [55.54382, -27.512684], [66.5186, -25.934748], [77.157104, -22.811],
    [87.24277, -18.205032], [96.57028, -12.210603], [104.94975, -4.949743], [94.343155, 5.6568575], [87.581116, -0.20248458],
    [80.05403, -5.039848], [71.91514, -8.756755], [63.33012, -11.277545], [54.473732, -12.550902], [45.52627, -12.550902],
    [36.669888, -11.277547], [28.08487, -8.756758], [19.945965, -5.039845], [12.418888, -0.20248577], [5.656854, 5.656851]], 'PI/2 baseboards');
  const rightOnly = roundWall(0, 0, 100, 0, 10, Math.PI / 2);
  rightOnly.setRightSideBaseboard(right);
  assertPoints(rightOnly.getPoints(true), [[-3.5355341, -3.5355375], [4.6282783, -10.609522], [13.715727, -16.44967], [23.541836, -20.937105],
    [33.90654, -23.980455], [44.59886, -25.51778], [55.401142, -25.51778], [66.09347, -23.980453], [76.458176, -20.937101],
    [86.28426, -16.449675], [95.37173, -10.60952], [103.535545, -3.5355294], [94.343155, 5.6568575], [87.581116, -0.20248458],
    [80.05403, -5.039848], [71.91514, -8.756755], [63.33012, -11.277545], [54.473732, -12.550902], [45.52627, -12.550902],
    [36.669888, -11.277547], [28.08487, -8.756758], [19.945965, -5.039845], [12.418888, -0.20248577], [5.656854, 5.656851]], 'PI/2 right baseboard');
  const leftOnly = roundWall(0, 0, 100, 0, 10, -Math.PI / 2);
  leftOnly.setLeftSideBaseboard(left);
  assertPoints(leftOnly.getPoints(true), [[4.949747, -4.9497437], [11.819611, 1.003027], [19.466717, 5.9175243], [27.735405, 9.693708],
    [36.457325, 12.254694], [45.45493, 13.548354], [54.54507, 13.548354], [63.542686, 12.254692], [72.2646, 9.693705],
    [80.53328, 5.9175267], [88.18039, 1.0030258], [95.05026, -4.949751], [103.535545, 3.5355294], [95.37173, 10.60952],
    [86.28426, 16.449675], [76.458176, 20.937101], [66.09347, 23.980453], [55.401142, 25.51778], [44.59886, 25.51778],
    [33.90654, 23.980455], [23.541836, 20.937105], [13.715727, 16.44967], [4.6282783, 10.609522], [-3.5355341, 3.5355375]], '-PI/2 left baseboard');
});

test('Joined walls meet at the intersection of their sides, whichever ends are joined (Wall.java:804-934, 1041-1080)', () => {
  // Printed by OpenJDK 21: a wall (0,0)-(500,0) 10 thick and a wall 20 thick going down from (500,0), joined end to start, end to end,
  // start to start and start to end: the outer corner at (510,-5), the inner one at (490,5), in each wall's own order
  const cases = [
    ['end to start', [0, 0, 500, 0], [500, 0, 500, 400], (a, b) => { a.setWallAtEnd(b); b.setWallAtStart(a); },
      [[0, -5], [510, -5], [490, 5], [0, 5]], [[510, -5], [510, 400], [490, 400], [490, 5]]],
    ['end to end', [0, 0, 500, 0], [500, 400, 500, 0], (a, b) => { a.setWallAtEnd(b); b.setWallAtEnd(a); },
      [[0, -5], [510, -5], [490, 5], [0, 5]], [[490, 400], [490, 5], [510, -5], [510, 400]]],
    ['start to start', [500, 0, 0, 0], [500, 0, 500, 400], (a, b) => { a.setWallAtStart(b); b.setWallAtStart(a); },
      [[490, 5], [6.123234E-16, 5], [-6.123234E-16, -5], [510, -5]], [[510, -5], [510, 400], [490, 400], [490, 5]]],
    ['start to end', [500, 0, 0, 0], [500, 400, 500, 0], (a, b) => { a.setWallAtStart(b); b.setWallAtEnd(a); },
      [[490, 5], [6.123234E-16, 5], [-6.123234E-16, -5], [510, -5]], [[490, 400], [490, 5], [510, -5], [510, 400]]],
  ];
  for (const [name, [x0, y0, x1, y1], [x2, y2, x3, y3], join, expectedA, expectedB] of cases) {
    const a = wall(x0, y0, x1, y1, 10);
    const b = wall(x2, y2, x3, y3, 20);
    join(a, b);
    // a first, then b, which then shares the points of a's cache (Wall.java:841-850, 903-912)
    assertPoints(a.getPoints(), expectedA, `${name}, a`);
    assertPoints(b.getPoints(), expectedB, `${name}, b`);
    // b first, then a: the same corners
    const a2 = wall(x0, y0, x1, y1, 10);
    const b2 = wall(x2, y2, x3, y3, 20);
    join(a2, b2);
    assertPoints(b2.getPoints(), expectedB, `${name}, b alone`);
    assertPoints(a2.getPoints(), expectedA, `${name}, a after b`);
  }
});

test('Joined walls: vertical sides, parallel and nearly parallel sides, and a corner too far (Wall.java:1041-1080)', () => {
  // Printed by OpenJDK 21 for each pair joined end to start. A vertical wall then a horizontal one (the first line vertical, then the
  // second line vertical, Wall.java:1051-1063); two vertical walls (both steeper than 4000, Wall.java:1051-1052: unchanged); a vertical
  // wall then a steep one (alpha 499); a wall going back on itself (both vertical, opposite: unchanged)
  const pairs = [
    ['vertical then horizontal', [0, 0, 0, 500], [0, 500, 500, 500],
      [[5, -3.061617E-16], [5, 495], [-5, 505], [-5, 3.061617E-16]], [[5, 495], [500, 495], [500, 505], [-5, 505]]],
    ['vertical then steep', [0, 0, 0, 500], [0, 500, 1, 1000],
      [[5, -3.061617E-16], [5, 499.99512], [-5, 500.00488], [-5, 3.061617E-16]], [[5, 499.99512], [5.99999, 999.99], [-3.99999, 1000.01], [-5, 500.00488]]],
    ['vertical then nearly vertical', [0, 0, 0, 500], [0, 500, 1, 999],
      [[5, -3.061617E-16], [5, 499.99487], [-5, 500.00488], [-5, 3.061617E-16]], [[5, 499.99487], [5.99999, 998.99], [-3.99999, 999.01], [-5, 500.00488]]],
    ['vertical and back', [0, 0, 0, 500], [0, 500, 0, 0],
      [[5, -3.061617E-16], [5, 500], [-5, 500], [-5, 3.061617E-16]], [[-5, 500], [-5, -3.061617E-16], [5, 3.061617E-16], [5, 500]]],
    // collinear: the same slope (Wall.java:1046), nothing moves
    ['collinear', [0, 0, 500, 0], [500, 0, 1000, 0], [[0, -5], [500, -5], [500, 5], [0, 5]], [[500, -5], [1000, -5], [1000, 5], [500, 5]]],
    // slopes 0 and 0.002: not the same sign (signum 0 and 1), the intersection is taken (Wall.java:1065-1072)
    ['nearly collinear', [0, 0, 500, 0], [500, 0, 1000, 1],
      [[0, -5], [500.00497, -5], [499.99496, 5], [0, 5]], [[500.00497, -5], [1000.01, -3.99999], [999.99, 5.99999], [499.99496, 5]]],
    // slopes 0.5 and 1: the same sign, a ratio of 2 (Wall.java:1067)
    ['same sign', [0, 0, 500, 250], [500, 250, 1000, 750],
      [[2.236068, -4.472136], [502.96176, 245.89072], [497.03824, 254.10928], [-2.236068, 4.472136]],
      [[502.96176, 245.89072], [1003.5355, 746.4645], [996.4645, 753.5355], [497.03824, 254.10928]]],
    // slopes 0.2 and 0.2004: the same sign, a ratio below 1.004 (Wall.java:1067): the corners stay those of each wall
    ['ratio below 1.004', [0, 0, 500, 100], [500, 100, 1000, 200.2],
      [[0.9805807, -4.9029036], [500.9806, 95.0971], [499.0194, 104.9029], [-0.9805807, 4.9029036]],
      [[500.9806, 95.0971], [1000.9825, 195.29747], [999.0175, 205.10252], [499.0194, 104.9029]]],
    // a sharp turn back: the intersection lies further than twice the thickness (Wall.java:832, 1075), only one side moves
    ['sharp turn', [0, 0, 500, 0], [500, 0, 0, 10],
      [[0, -5], [500, -5], [500, 5], [0, 5]], [[500.09998, 4.9990005], [0.099980004, 14.999001], [-0.099980004, 5.0009995], [499.90002, -4.9990005]]],
  ];
  for (const [name, [x0, y0, x1, y1], [x2, y2, x3, y3], expectedA, expectedB] of pairs) {
    const a = wall(x0, y0, x1, y1, 10);
    const b = wall(x2, y2, Math.fround(x3), Math.fround(y3), 10);
    joinEndToStart(a, b);
    assertPoints(a.getPoints(), expectedA, `${name}, a`);
    assertPoints(b.getPoints(), expectedB, `${name}, b`);
  }
});

test('Joined walls with baseboards meet at the intersection of their widened sides (Wall.java:804-934)', () => {
  // getPoints(true) joins the sides widened by the baseboards of both walls (Wall.java:814, 829-831, 876, 891-893). Printed by OpenJDK
  // 21 for (0,0)-(500,0), 10 thick, baseboards 2 left and 3 right, joined end to start to (500,0)-(500,400), 20 thick, a left baseboard
  // of 1: [[0,-7],[511,-7],[490,8],[0,8]] and [[511,-7],[511,400],[490,400],[490,8]], whichever is asked first
  for (const firstAsked of [true, false]) {
    const a = wall(0, 0, 500, 0, 10);
    const b = wall(500, 0, 500, 400, 20);
    a.setLeftSideBaseboard(Baseboard.getInstance(2, 10, null, null));
    a.setRightSideBaseboard(Baseboard.getInstance(3, 10, null, null));
    b.setLeftSideBaseboard(Baseboard.getInstance(1, 10, null, null));
    joinEndToStart(a, b);
    const [pointsA, pointsB] = firstAsked ? [a.getPoints(true), b.getPoints(true)] : [b.getPoints(true), a.getPoints(true)].reverse();
    assert.deepEqual(plain(pointsA), [[0, -7], [511, -7], [490, 8], [0, 8]]);
    assert.deepEqual(plain(pointsB), [[511, -7], [511, 400], [490, 400], [490, 8]]);
  }
});

test('A wall joined at both ends to the same wall, or to itself (Wall.java:819-828, 881-890)', () => {
  // Two half circles closing a circle: each joined at both ends to the other, end to start and start to end; then start to start and
  // end to end (the coordinates choose which ends meet). Printed by OpenJDK 21
  const c1 = roundWall(0, 0, 100, 0, 10, Math.PI);
  const c2 = roundWall(100, 0, 0, 0, 10, Math.PI);
  c1.setWallAtStart(c2);
  c1.setWallAtEnd(c2);
  c2.setWallAtStart(c1);
  c2.setWallAtEnd(c1);
  assertPoints(c1.getPoints(), [[-5, 0], [-3.621035, -12.238654], [0.44670886, -23.863602], [6.9992666, -34.29194], [15.708062, -43.000736],
    [26.136389, -49.553288], [37.76135, -53.621037], [49.999996, -55.000004], [62.238647, -53.621037], [73.86361, -49.55329],
    [84.29193, -43.000736], [93.00073, -34.291943], [99.55329, -23.863605], [103.62103, -12.238659], [104.99999, -6.1035156E-5],
    [95, 0], [93.87176, -10.013448], [90.5436, -19.524769], [85.18242, -28.057045], [78.05704, -35.182423], [69.52477, -40.543602],
    [60.01344, -43.871758], [49.999996, -45.000004], [39.986557, -43.871758], [30.475227, -40.5436], [21.94296, -35.18242],
    [14.817582, -28.057041], [9.456398, -19.524765], [6.128244, -10.013444], [5, 3.8146973E-6]], 'circle, c1');
  assertPoints(c2.getPoints(), [[104.99999, -6.1035156E-5], [103.62104, 12.23864], [99.55329, 23.8636], [93.00073, 34.29194],
    [84.29194, 43.000732], [73.86365, 49.55327], [62.238693, 53.62103], [50.00004, 55.000004], [37.76138, 53.621044],
    [26.136417, 49.553303], [15.708077, 43.000748], [6.9992785, 34.291954], [0.4467172, 23.863619], [-3.6210337, 12.23866], [-5, 0],
    [5, 3.8146973E-6], [6.128245, 10.01345], [9.456405, 19.524778], [14.817592, 28.057055], [21.942972, 35.18243], [30.475252, 40.54361],
    [39.986584, 43.871765], [50.00003, 45.000004], [60.013474, 43.87175], [69.5248, 40.543583], [78.05704, 35.18242],
    [85.18242, 28.057041], [90.5436, 19.524763], [93.87176, 10.0134325], [95, 0]], 'circle, c2');
  const c3 = roundWall(0, 0, 100, 0, 10, Math.PI);
  const c4 = roundWall(0, 0, 100, 0, 10, -Math.PI);
  c3.setWallAtStart(c4);
  c3.setWallAtEnd(c4);
  c4.setWallAtStart(c3);
  c4.setWallAtEnd(c3);
  assertPoints(c3.getPoints(), [[-5, 0], [-3.621035, -12.238654], [0.44670886, -23.863602], [6.9992666, -34.29194], [15.708062, -43.000736],
    [26.136389, -49.553288], [37.76135, -53.621037], [49.999996, -55.000004], [62.238647, -53.621037], [73.86361, -49.55329],
    [84.29193, -43.000736], [93.00073, -34.291943], [99.55329, -23.863605], [103.62103, -12.238659], [105, 0], [95, 0],
    [93.87176, -10.013448], [90.5436, -19.524769], [85.18242, -28.057045], [78.05704, -35.182423], [69.52477, -40.543602],
    [60.01344, -43.871758], [49.999996, -45.000004], [39.986557, -43.871758], [30.475227, -40.5436], [21.94296, -35.18242],
    [14.817582, -28.057041], [9.456398, -19.524765], [6.128244, -10.013444], [5.0000005, 0]], 'circle by the starts, c3');
  assertPoints(c4.getPoints(), [[5.0000005, 0], [6.128244, 10.013444], [9.456398, 19.524765], [14.817582, 28.057041], [21.94296, 35.18242],
    [30.475227, 40.5436], [39.986557, 43.871758], [49.999996, 45.000004], [60.01344, 43.871758], [69.52477, 40.543602],
    [78.05704, 35.182423], [85.18242, 28.057045], [90.5436, 19.524769], [93.87176, 10.013448], [95, 0], [105, 0], [103.62103, 12.238659],
    [99.55329, 23.863605], [93.00073, 34.291943], [84.29193, 43.000736], [73.86361, 49.55329], [62.238647, 53.621037],
    [49.999996, 55.000004], [37.76135, 53.621037], [26.136389, 49.553288], [15.708062, 43.000736], [6.9992666, 34.29194],
    [0.44670886, 23.863602], [-3.621035, 12.238654], [-5, 0]], 'circle by the starts, c4');
  // a wall joined to itself at both ends keeps its own corners (Wall.java:819-828: its ends are not at the same point)
  const self = wall(0, 0, 100, 0, 10);
  self.setWallAtStart(self);
  self.setWallAtEnd(self);
  assert.equal(self.getWallAtStart(), self);
  assert.deepEqual(plain(self.getPoints()), [[0, -5], [100, -5], [100, 5], [0, 5]]);
});

test('A joined wall\'s points follow every change of its own and of the wall joined to it (Wall.java:145-216, 246-255, 327-383, 410-417, 611-642, 746-758)', () => {
  // Wall.java:746-758: each change clears this wall's points and those of the walls joined to it. Printed by OpenJDK 21: after
  // first.setXStart(-100), setThickness(20) of the second, a left baseboard on the first, setArcExtent(0) and detaching, the corners below
  const first = wall(0, 0, 500, 0, 10);
  const second = wall(500, 0, 500, 400, 20);
  joinEndToStart(first, second);
  first.getPoints();
  second.getPoints();
  first.setXStart(-100);
  assertPoints(first.getPoints(), [[-100, -5], [510, -5], [490, 5], [-100, 5]], 'xStart');
  second.setThickness(10);
  assertPoints(first.getPoints(), [[-100, -5], [505, -5], [495, 5], [-100, 5]], 'thickness of the joined wall');
  assertPoints(second.getPoints(), [[505, -5], [505, 400], [495, 400], [495, 5]], 'thickness');
  first.setLeftSideBaseboard(Baseboard.getInstance(2, 10, null, null));
  assertPoints(first.getPoints(true), [[-100, -7], [505, -7], [495, 5], [-100, 5]], 'baseboard');
  second.setYEnd(-400);
  assertPoints(first.getPoints(), [[-100, -5], [495, -5], [505, 5], [-100, 5]], 'yEnd of the joined wall');
  first.setWallAtEnd(null);
  assertPoints(first.getPoints(), [[-100, -5], [500, -5], [500, 5], [-100, 5]], 'detached');
  for (const setter of ['setYStart', 'setXEnd', 'setYEnd']) {
    const moved = wall(0, 0, 500, 0, 10);
    moved.getPoints();
    moved[setter](setter === 'setYStart' ? -10 : 600);
    assert.notDeepEqual(plain(moved.getPoints()), [[0, -5], [500, -5], [500, 5], [0, 5]], setter);
  }
  const round = roundWall(0, 0, 100, 0, 10, Math.PI / 2);
  round.getPoints();
  round.setArcExtent(null);
  assert.deepEqual(plain(round.getPoints()), [[0, -5], [100, -5], [100, 5], [0, 5]]);
  round.setRightSideBaseboard(Baseboard.getInstance(3, 10, null, null));
  assert.deepEqual(plain(round.getPoints(true)), [[0, -5], [100, -5], [100, 8], [0, 8]]);
});

test('Wall.isMiddlePointAt, containsWallStartAt and containsWallEndAt look around the middle and end lines (Wall.java:1114-1163)', () => {
  // Printed by OpenJDK 21 for (0,0)-(500,0), thickness 10: a line contains no point (margin 0); the middle line x = 250 is within 1
  // of (250, 3), not of (240, 0); the start line x = 0 is within 1 of (0, 4) and (1, 0), not of (2, 0); the end line within 1 of
  // (500, 4), not of (502, 0) nor (0, 0)
  const straight = wall(0, 0, 500, 0, 10);
  assert.deepEqual([straight.isMiddlePointAt(250, 0, 0), straight.isMiddlePointAt(250, 3, 1), straight.isMiddlePointAt(250, 3, 2),
    straight.isMiddlePointAt(240, 0, 1)], [false, true, true, false]);
  assert.deepEqual([straight.containsWallStartAt(0, 4, 0), straight.containsWallStartAt(0, 4, 1), straight.containsWallStartAt(2, 0, 1),
    straight.containsWallStartAt(1, 0, 1)], [false, true, false, true]);
  assert.deepEqual([straight.containsWallEndAt(500, 4, 1), straight.containsWallEndAt(502, 0, 1), straight.containsWallEndAt(0, 0, 1)],
    [true, false, false]);
  // 24 corners (a multiple of 4): the middle line joins the middles of two sides (Wall.java:1118-1122); printed by OpenJDK 21, its
  // middle (50, -20.53052) is within 0.1, (51, -20.53052) is not; the ends of the arcs are on the start and end lines
  const quarter = roundWall(0, 0, 100, 0, 10, Math.PI / 2);
  assert.deepEqual([quarter.isMiddlePointAt(50, -20.53052, 0.1), quarter.isMiddlePointAt(51, -20.53052, 0.1)], [true, false]);
  const corners = plain(quarter.getPoints());
  assert.equal(quarter.containsWallStartAt(corners[0][0], corners[0][1], 0.5), true);
  assert.equal(quarter.containsWallEndAt(corners[11][0], corners[11][1], 0.5), true);
  // 26 corners: the middle line joins two corners (Wall.java:1123-1124); printed by OpenJDK 21 for (0,0)-(120,0), arc 0.3: corners 6
  // (59.99998, -9.508453) and 19 (59.99998, 0.49154663), the middle (59.99998, -4.5084534) and corner 6 within 0.1, (60.99998, ...) not
  const odd = roundWall(0, 0, 120, 0, 10, 0.3);
  assert.equal(odd.getPoints().length, 26);
  assert.deepEqual([odd.isMiddlePointAt(59.99998, -4.5084534, 0.1), odd.isMiddlePointAt(60.99998, -4.5084534, 0.1),
    odd.isMiddlePointAt(59.99998, -9.508453, 0.1)], [true, false, true]);
});

test('Wall.intersectsRectangle takes the rectangle of the two corners given, in any order (Wall.java:1087-1091)', () => {
  // Printed by OpenJDK 21 for (0,0)-(500,0), thickness 10: (100,-10)-(200,10) true, (100,6)-(200,10) false, (200,10)-(100,4) true
  const straight = wall(0, 0, 500, 0, 10);
  assert.deepEqual([straight.intersectsRectangle(100, -10, 200, 10), straight.intersectsRectangle(100, 6, 200, 10),
    straight.intersectsRectangle(200, 10, 100, 4)], [true, false, true]);
});

test('Wall.getPoints returns copies, also of the corners it shares with a joined wall (Review Focus 3)', () => {
  // Wall.java:778-786 returns clonePoints of the cache (Wall.java:793-798), and Wall.java:844-848 lets joined walls share the rows of
  // their caches: a returned row changed never changes either wall. Printed by OpenJDK 21: the corners unchanged
  const first = wall(0, 0, 500, 0, 10);
  const second = wall(500, 0, 500, 400, 20);
  joinEndToStart(first, second);
  first.getPoints();
  const returned = second.getPoints();
  returned[0][0] = 1234;
  returned[3][1] = 1234;
  returned.pop();
  assert.deepEqual(plain(first.getPoints()), [[0, -5], [510, -5], [490, 5], [0, 5]]);
  assert.deepEqual(plain(second.getPoints()), [[510, -5], [510, 400], [490, 400], [490, 5]]);
  const withBaseboards = wall(0, 0, 500, 0, 10);
  withBaseboards.setLeftSideBaseboard(Baseboard.getInstance(2, 10, null, null));
  const included = withBaseboards.getPoints(true);
  included[0][1] = 99;
  included[1] = pageArray(page, [0, 0]);
  assert.deepEqual(plain(withBaseboards.getPoints(true)), [[0, -7], [500, -7], [500, 5], [0, 5]]);
});

test('Wall.clone keeps every value and drops the joins, the level and the listeners (Wall.java:1244-1253, HomeObject.java:313-326)', () => {
  // Printed by OpenJDK 21: a wall joined to itself clones with no joins (null, null), the original keeps its join; the clone keeps the
  // arc, the heights, the colors, the textures, the baseboards, the pattern and the properties; changing the clone changes nothing of
  // the original and fires none of its listeners
  const original = new Wall('o', 0, 0, 100, 0, 10, 250, pattern);
  original.setWallAtStart(original);
  original.setWallAtEnd(wall(100, 0, 100, 100, 10));
  original.setLevel(new Level('l1', 'L1', 100, 12, 250));
  original.setArcExtent(1);
  original.setHeightAtEnd(300);
  original.setLeftSideColor(1);
  original.setRightSideColor(2);
  original.setTopColor(3);
  original.setLeftSideShininess(0.25);
  original.setRightSideShininess(0.5);
  const texture = new HomeTexture(new CatalogTexture('t', null, 10, 20));
  original.setLeftSideTexture(texture);
  original.setRightSideTexture(texture);
  const baseboard = Baseboard.getInstance(2, 10, null, null);
  original.setLeftSideBaseboard(baseboard);
  original.setProperty('a', 'b');
  const points = plain(original.getPoints());
  const heard = events(original);
  const clone = original.clone();
  assert.ok(clone instanceof Wall);
  assert.deepEqual([clone.getId(), clone.getWallAtStart(), clone.getWallAtEnd(), clone.getLevel()], ['o', null, null, null]);
  assert.equal(original.getWallAtStart(), original);
  assert.deepEqual([clone.getArcExtent(), clone.getHeight(), clone.getHeightAtEnd(), clone.getLeftSideColor(), clone.getRightSideColor(),
    clone.getTopColor(), clone.getLeftSideShininess(), clone.getRightSideShininess(), clone.getProperty('a')], [1, 250, 300, 1, 2, 3, 0.25, 0.5, 'b']);
  assert.equal(clone.getLeftSideTexture(), texture);
  assert.equal(clone.getLeftSideBaseboard(), baseboard);
  assert.equal(clone.getRightSideBaseboard(), null);
  assert.equal(clone.getPattern(), pattern);
  // the clone's corners are those of the wall without its joins
  const alone = roundWall(0, 0, 100, 0, 10, 1);
  assertPoints(clone.getPoints(), plain(alone.getPoints()), 'clone');
  clone.setXStart(-50);
  clone.setThickness(20);
  clone.setArcExtent(null);
  clone.setProperty('a', 'c');
  assert.deepEqual(plain(original.getPoints()), points);
  assert.equal(original.getProperty('a'), 'b');
  assert.deepEqual(heard, []);
});

test('Wall.clone(List) and duplicate(List) keep the joins between the walls of the list, and drop the others (Review Focus 4)', () => {
  // Wall.java:1199-1237: each wall copied (clone keeps the id, duplicate makes a new one), then each copy joined to the copies of the
  // walls its original is joined to, when they are in the list (List.indexOf, identity for walls: Wall does not override equals).
  // Printed by OpenJDK 21: two round walls joined at both ends to each other keep the four joins between their copies and their arcs; a
  // wall joined to itself keeps that join; its join to a wall outside the list is dropped, and the walls outside keep theirs to the
  // originals; an asymmetric join (p2 at start to q2, q2 joined to nothing) stays asymmetric; the originals fire nothing
  const p = new Wall('p', 0, 0, 100, 0, 10, 250);
  const q = new Wall('q', 100, 0, 0, 0, 10, 250);
  const s = new Wall('s', 0, 0, 0, 100, 10, 250);
  const outside = new Wall('o', 9, 9, 9, 9, 10, 250);
  p.setArcExtent(1);
  q.setArcExtent(1);
  p.setWallAtStart(q);
  p.setWallAtEnd(q);
  q.setWallAtStart(p);
  q.setWallAtEnd(p);
  s.setWallAtStart(s);
  s.setWallAtEnd(outside);
  outside.setWallAtStart(s);
  const heard = [p, q, s, outside].map(events);
  for (const [copy, sameIds] of [[Wall.clone, true], [Wall.duplicate, false]]) {
    const copies = copy(pageArray(page, [p, q, s]));
    assert.equal(copies.length, 3);
    const [P, Q, S] = copies;
    assert.ok(P !== p && Q !== q && S !== s);
    assert.equal(P.getId() === 'p', sameIds);
    assert.deepEqual([P.getWallAtStart() === Q, P.getWallAtEnd() === Q, Q.getWallAtStart() === P, Q.getWallAtEnd() === P], [true, true, true, true]);
    assert.deepEqual([P.getArcExtent(), Q.getArcExtent()], [1, 1]);
    assert.equal(S.getWallAtStart(), S);
    assert.equal(S.getWallAtEnd(), null);
    // the originals are unchanged
    assert.deepEqual([p.getWallAtStart(), p.getWallAtEnd(), s.getWallAtStart(), s.getWallAtEnd(), outside.getWallAtStart()], [q, q, s, outside, s]);
    // the copies are joined as the originals: the same corners
    assertPoints(P.getPoints(), plain(p.getPoints()), 'copy of p');
    assertPoints(S.getPoints(), plain(wall(0, 0, 0, 100, 10).getPoints()), 'copy of s');
  }
  assert.deepEqual(heard.flat(), []);
  const p2 = new Wall('p2', 0, 0, 100, 0, 10, 250);
  const q2 = new Wall('q2', 100, 0, 200, 0, 10, 250);
  p2.setWallAtStart(q2);
  const [Q2, P2] = Wall.clone(pageArray(page, [q2, p2]));
  assert.deepEqual([P2.getWallAtStart() === Q2, Q2.getWallAtStart(), Q2.getWallAtEnd()], [true, null, null]);
  // an empty list gives an empty list
  assert.deepEqual(plain(Wall.clone(pageArray(page, []))), []);
  assert.deepEqual(plain(Wall.duplicate(pageArray(page, []))), []);
});

test('The wall attributes the golden homes leave at their defaults round trip through HomeXMLExporter and HomeXMLHandler (Review Focus 5)', () => {
  // The golden structure home (tests/unit/core/golden/homes.mjs) writes a wall with a level, a join at its end, a height at end, an arc,
  // a pattern, a top color, both sides' colors, shininess, textures and baseboards, and a property; its other walls keep the defaults.
  // The rest is here: a negative arc, no height (HomeXMLExporter.java:605, XMLWriter writes no attribute for a null Float;
  // HomeXMLHandler.java:1489 reads it back as null), a height at end equal to the height, two walls joined at both ends to each other
  // (HomeXMLExporter.java:587-599; HomeXMLHandler.java:868-883 rebinds them), a wall joined to itself (written, then not read back:
  // HomeXMLHandler.java:870-871, 877-878, "bug in version 6.4"), a join to a wall outside the home (getId is null, no attribute:
  // HomeXMLExporter.java:588-591), and fractional coordinates and thickness
  const golden = loadGoldenPage();
  const home = new golden.Home(250);
  const W = golden.Wall;
  const a = new W('wall-a', 0.5, -1.25, 100.75, 0, 7.25, 240);
  const b = new W('wall-b', 100.75, 0, 0.5, -1.25, 7.25, 240);
  a.setArcExtent(-1.5);
  b.setArcExtent(1.5);
  a.setWallAtStart(b);
  a.setWallAtEnd(b);
  b.setWallAtStart(a);
  b.setWallAtEnd(a);
  a.setHeight(null);
  b.setHeightAtEnd(240);
  const self = new W('wall-self', 0, 0, 10, 10, 5, 100);
  self.setWallAtStart(self);
  self.setWallAtEnd(new W('wall-out', 10, 10, 20, 10, 5, 100));
  const walls = [a, b, self];
  for (const each of walls) {
    home.addWall(each);
  }
  const xml = exportHomeXml(golden, home);
  // each float as Java's Float.toString writes it (docs/FORK.md, defect 251)
  assert.match(xml, /<wall id='wall-a' wallAtStart='wall-b' wallAtEnd='wall-b' xStart='0.5' yStart='-1.25' xEnd='100.75' yEnd='0.0' thickness='7.25' arcExtent='-1.5'\/>/);
  assert.match(xml, /<wall id='wall-b' wallAtStart='wall-a' wallAtEnd='wall-a' xStart='100.75' yStart='0.0' xEnd='0.5' yEnd='-1.25' height='240.0' heightAtEnd='240.0' thickness='7.25' arcExtent='1.5'\/>/);
  assert.match(xml, /<wall id='wall-self' wallAtStart='wall-self' xStart='0.0' yStart='0.0' xEnd='10.0' yEnd='10.0' height='100.0' thickness='5.0'\/>/);
  const reread = Array.from(readHomeXml(golden, xml).getWalls());
  const ids = (each) => (each === null ? null : each.getId());
  const state = (each) => [each.getId(), each.getXStart(), each.getYStart(), each.getXEnd(), each.getYEnd(), each.getThickness(),
    each.getHeight(), each.getHeightAtEnd(), each.getArcExtent(), each.isTrapezoidal(), ids(each.getWallAtStart()), ids(each.getWallAtEnd()),
    each.getPattern(), each.getTopColor(), each.getLeftSideColor(), each.getRightSideColor(), each.getLeftSideShininess(),
    each.getRightSideShininess(), each.getLeftSideTexture(), each.getRightSideTexture(), each.getLeftSideBaseboard(), each.getRightSideBaseboard()];
  const expected = walls.map(state);
  expected[2][10] = null; // the join to itself is not read back
  expected[2][11] = null; // nor the one to a wall outside the home
  assert.deepEqual(reread.map(state), expected);
});

test('Wall keeps one shape for getShape(false) and getShape(true), and the shape of a joined wall, as Java does (Wall.java:746-758, 1168-1180)', () => {
  // An upstream behaviour kept (docs/FORK.md, "Findings left unfixed"): Wall.java:1169 caches one shape whichever includeBaseboards
  // asks first, and clearPointsCache (Wall.java:746-758) clears the points of the joined walls but not their shapes. Printed by OpenJDK
  // 21: (250, -6) of a wall with a 2 cm left baseboard is inside with the baseboards when asked first, and still inside without them
  // after; asked first without them, it is outside both ways; the wall joined to a moved wall still contains (504, -4) through its old
  // shape, while its points have changed and a new wall with the same points does not
  const asked = () => {
    const target = wall(0, 0, 500, 0, 10);
    target.setLeftSideBaseboard(Baseboard.getInstance(2, 10, null, null));
    return target;
  };
  const withFirst = asked();
  assert.deepEqual([withFirst.containsPoint(250, -6, true, 0), withFirst.containsPoint(250, -6, false, 0),
    withFirst.intersectsRectangle(250, -6.5, 251, -6.2)], [true, true, true]);
  const withoutFirst = asked();
  assert.deepEqual([withoutFirst.containsPoint(250, -6, false, 0), withoutFirst.containsPoint(250, -6, true, 0)], [false, false]);
  const moved = wall(0, 0, 500, 0, 10);
  const joined = wall(500, 0, 500, 400, 10);
  joinEndToStart(moved, joined);
  assert.equal(joined.containsPoint(504, -4, 0), true);
  moved.setYEnd(-100);
  moved.setYStart(-100);
  assertPoints(joined.getPoints(), [[505, -3.061617E-16], [505, 400], [495, 400], [495, 3.061617E-16]], 'joined after the move');
  assert.equal(joined.containsPoint(504, -4, 0), true);
  const fresh = wall(500, 0, 500, 400, 10);
  joinEndToStart(wall(0, -100, 500, -100, 10), fresh);
  assert.equal(fresh.containsPoint(504, -4, 0), false);
});

/** An event as [property, old value, new value], each value as text, -0 as '-0'. */
const shown = (event) => event.map((value) => (Object.is(value, -0) ? '-0' : String(value)));

test('Wall.setArcExtent compares the arcs as Float.equals does: -0 is not 0, NaN is NaN (defect 87)', () => {
  // Wall.java:246-255: `arcExtent != this.arcExtent && (arcExtent == null || !arcExtent.equals(this.arcExtent))` on Float objects:
  // Float.equals compares the bits. Printed by OpenJDK 21 for 0, -0, NaN, NaN, null: ARC_EXTENT null->0.0, 0.0->-0.0, -0.0->NaN,
  // NaN->null, -0 stored
  const target = wall(0, 0, 100, 0, 10);
  const heard = events(target);
  target.setArcExtent(0);
  target.setArcExtent(-0);
  assert.ok(Object.is(target.getArcExtent(), -0));
  target.setArcExtent(NaN);
  target.setArcExtent(NaN);
  target.setArcExtent(null);
  assert.deepEqual(heard.map(shown),
    [['ARC_EXTENT', 'null', '0'], ['ARC_EXTENT', '0', '-0'], ['ARC_EXTENT', '-0', 'NaN'], ['ARC_EXTENT', 'NaN', 'null']]);
});

test('Wall.setHeight compares the heights as Float.equals does: -0 is not 0, NaN is NaN (defect 88)', () => {
  // Wall.java:432-439, as setArcExtent. Printed by OpenJDK 21 from a height of 0 for -0, -0, 0, NaN, NaN, null, null: HEIGHT
  // 0.0->-0.0, -0.0->0.0, 0.0->NaN, NaN->null
  const target = new Wall(0, 0, 100, 0, 10, 0);
  const heard = events(target);
  target.setHeight(-0);
  assert.ok(Object.is(target.getHeight(), -0));
  target.setHeight(-0);
  target.setHeight(0);
  target.setHeight(NaN);
  target.setHeight(NaN);
  target.setHeight(null);
  target.setHeight(null);
  assert.deepEqual(heard.map(shown),
    [['HEIGHT', '0', '-0'], ['HEIGHT', '-0', '0'], ['HEIGHT', '0', 'NaN'], ['HEIGHT', 'NaN', 'null']]);
});

test('Wall.setHeightAtEnd compares the heights as Float.equals does: -0 is not 0, NaN is NaN (defect 89)', () => {
  // Wall.java:452-459, as setArcExtent. Printed by OpenJDK 21 for 0, -0, NaN, NaN: HEIGHT_AT_END null->0.0, 0.0->-0.0, -0.0->NaN
  const target = new Wall(0, 0, 100, 0, 10, 0);
  const heard = events(target);
  target.setHeightAtEnd(0);
  target.setHeightAtEnd(-0);
  assert.ok(Object.is(target.getHeightAtEnd(), -0));
  target.setHeightAtEnd(NaN);
  target.setHeightAtEnd(NaN);
  assert.deepEqual(heard.map(shown),
    [['HEIGHT_AT_END', 'null', '0'], ['HEIGHT_AT_END', '0', '-0'], ['HEIGHT_AT_END', '-0', 'NaN']]);
});

test('Wall.isTrapezoidal compares the heights as Float.equals does: 0 and -0 differ, NaN and NaN do not (defect 90)', () => {
  // Wall.java:465-469: `!this.height.equals(this.heightAtEnd)`. Printed by OpenJDK 21: heights 0 and -0 are trapezoidal, NaN and NaN not
  const target = new Wall(0, 0, 100, 0, 10, 0);
  target.setHeightAtEnd(-0);
  assert.equal(target.isTrapezoidal(), true);
  target.setHeight(NaN);
  target.setHeightAtEnd(NaN);
  assert.equal(target.isTrapezoidal(), false);
});

test('Wall.isAtLevel adds its level\'s elevation and its height as floats (defect 91)', () => {
  // Wall.java:718-723: `wallLevelElevation + getWallMaximumHeight() > levelElevation` adds two floats, a float. Printed by OpenJDK 21:
  // a wall of height 1.2014061E-7 (2^-23 + 2^-30, a float) at elevation 1 is not at a level of elevation 1.0000001 (the next float after
  // 1, 1 + 2^-23): the float sum is 1 + 2^-23, not above it, where the double sum is
  const target = new Wall(0, 0, 100, 0, 10, 2 ** -23 + 2 ** -30);
  target.setLevel(new Level('a', 1, 0, 0));
  assert.equal(target.isAtLevel(new Level('b', 1 + 2 ** -23, 0, 0)), false);
});

// Defects 92-95: Wall.java computes the corners in floats, with explicit (float) casts and float operations; the core computed them in
// doubles. Each case below was printed by OpenJDK 21 running Wall.java of bb90e71, and differs beyond P3-C's tolerance (or in its number
// of corners) when only the method of its defect computes in doubles: the corners are now Java's floats exactly.

test('The center of a round wall is computed in floats as Java does (defect 92)', () => {
  // Wall.java:294-310 casts the distance to the circle and the center to floats, and halves float sums. A wall (0,0)-(250,0), 10 thick,
  // of an arc of 0.1 degree has its center 143 m away: the float rounding of the center moves the corners by 0.008 cm
  const flat = roundWall(0, 0, 250, 0, 10, 0.001745329238474369);
  assert.deepEqual(plain(flat.getPoints()), [[-0.0030742089729756117, -4.992332458496094], [15.6215238571167, -5.005115509033203],
    [31.246124267578125, -5.016193866729736], [46.870723724365234, -5.025568008422852], [62.49532699584961, -5.033237934112549],
    [78.11992645263672, -5.039203643798828], [93.7445297241211, -5.0434651374816895], [109.36913299560547, -5.046022415161133],
    [124.99373626708984, -5.046875], [140.61834716796875, -5.046023368835449], [156.26002502441406, -5.043464183807373],
    [171.88462829589844, -5.0392022132873535], [187.5092315673828, -5.033236026763916], [203.1338348388672, -5.0255656242370605],
    [218.7584228515625, -5.016191005706787], [234.38302612304688, -5.005112171173096], [250.00762939453125, -4.992328643798828],
    [249.9989013671875, 5.007667541503906], [234.37539672851562, 4.994884967803955], [218.7518768310547, 4.98380708694458],
    [203.1283721923828, 4.974432945251465], [187.50486755371094, 4.966763019561768], [171.88134765625, 4.960797309875488],
    [156.25784301757812, 4.956535816192627], [140.61724853515625, 4.953976631164551], [124.99373626708984, 4.953125],
    [109.37022399902344, 4.953977584838867], [93.74671173095703, 4.9565348625183105], [78.12319946289062, 4.960795879364014],
    [62.499691009521484, 4.966761112213135], [46.87617874145508, 4.974430561065674], [31.252668380737305, 4.983803749084473],
    [15.629159927368164, 4.994881629943848], [0.0056523471139371395, 5.007663726806641]]);
});

test('The corners of a wall before its joins are computed in floats as Java does: the steps of an arc, the sides of a straight wall (defect 93)', () => {
  // Wall.java:940-1014: the radius, the length of the outer arc, the angle step and their number are floats, and (int) of a float
  // quotient gives the number of steps. A wall (0,0)-(732,45), 10 thick, of an arc of 2.1101031 has 62 corners, not 64
  const round = roundWall(0, 0, 732, 45, 10, 2.110103130340576);
  const corners = plain(round.getPoints());
  assert.equal(corners.length, 62);
  assert.deepEqual([corners[0], corners[30], corners[31], corners[61]], [[-4.190145015716553, -2.728135585784912],
    [736.4925537109375, 42.80525588989258], [727.507080078125, 47.19401550292969], [4.190104961395264, 2.728182554244995]]);
  // a straight wall's sides are float sums of float products (Wall.java:992-1012); two nearly collinear walls joined end to start
  // magnify their rounding: (0,0)-(-404.5,330.5) and (-404.5,330.5)-(-807,660.75), 10 thick
  const first = wall(0, 0, -404.5, 330.5, 10);
  const second = wall(-404.5, 330.5, -807, 660.75, 10);
  joinEndToStart(first, second);
  assert.deepEqual(plain(first.getPoints()), [[3.1635820865631104, 3.871917963027954], [-401.32861328125, 334.36553955078125],
    [-407.65179443359375, 326.6184387207031], [-3.1635820865631104, -3.871917963027954]]);
  assert.deepEqual(plain(second.getPoints()), [[-401.32861328125, 334.36553955078125], [-803.8284301757812, 664.6154174804688],
    [-810.1715698242188, 656.8845825195312], [-407.65179443359375, 326.6184387207031]]);
});

test('The corners along the arcs of a round wall are rounded to floats as Java does (defect 94)', () => {
  // Wall.java:1023-1026 casts each corner of the arcs to a float. A round wall (0,0)-(271.5,-422.5), 12.5 thick, of an arc of 1.1926225,
  // joined start to start to (0,0)-(-327.75,212.5), 7.5 thick: the rounding decides their common corner
  const round = roundWall(0, 0, 271.5, -422.5, 12.5, 1.1926225423812866);
  const straight = new Wall(0, 0, -327.75, 212.5, 7.5, 250);
  round.setWallAtStart(straight);
  straight.setWallAtStart(round);
  const corners = plain(round.getPoints());
  assert.equal(corners.length, 50);
  assert.deepEqual([corners[0], corners[1], corners[48], corners[49]], [[-6.248208045959473, -0.416015625],
    [-6.254946708679199, -22.370243072509766], [6.2412896156311035, -22.06353187561035], [6.248189926147461, 0.41796875]]);
  assert.deepEqual(plain(straight.getPoints()), [[6.248189926147461, 0.41796875], [-325.7099304199219, 215.64651489257812],
    [-329.7900695800781, 209.35348510742188], [-6.248208045959473, -0.416015625]]);
});

test('Joined walls intersect their sides in floats as Java does, which decides whether a corner moves (defect 95)', () => {
  // Wall.java:1041-1080 computes the slopes, the intersection and the limit in floats; the distance to the intersection is compared
  // with the float square of the limit (Wall.java:1075). (0,0)-(170.75,-476), 20 thick, joined end to start to (170.75,-476)-(171,83.25),
  // 7.5 thick, which turns back: Java moves the second wall's first corner to the intersection, 40 cm away (the double distance was
  // not below the limit)
  const first = wall(0, 0, 170.75, -476, 20);
  const second = new Wall(170.75, -476, 171, 83.25, 7.5, 250);
  joinEndToStart(first, second);
  assert.deepEqual(plain(first.getPoints()), [[-9.412712097167969, -3.376513957977295], [174.48211669921875, -516.0203857421875],
    [167.0178985595703, -435.9797058105469], [9.412712097167969, 3.376513957977295]]);
  assert.deepEqual(plain(second.getPoints()), [[174.48211669921875, -516], [174.75, 83.24832153320312], [167.25, 83.25167846679688],
    [167, -475.9983215332031]]);
});

test('Joined walls share a corner only when it is closer than the float 0.01f, compared in floats as Java does (defect 96)', () => {
  // Wall.java:805: `final float epsilon = 0.01f` (0.009999999776482582); Wall.java:842-848 compare float differences with it. Printed
  // by OpenJDK 21: (-100,0)-(0,0) joined end to start to (0.01f,0)-(100,0), both 10 thick: the corners 0.01f apart are not shared,
  // whichever wall is asked first: a [[-100,-5],[0,-5],[0,5],[-100,5]], b [[0.01,-5],[100,-5],[100,5],[0.01,5]]
  const x = Math.fround(0.01);
  for (const firstAsked of [true, false]) {
    const a = wall(-100, 0, 0, 0, 10);
    const b = wall(x, 0, 100, 0, 10);
    joinEndToStart(a, b);
    const [pointsA, pointsB] = firstAsked ? [a.getPoints(), b.getPoints()] : [b.getPoints(), a.getPoints()].reverse();
    assert.deepEqual(plain(pointsA), [[-100, -5], [0, -5], [0, 5], [-100, 5]], `a, ${firstAsked ? 'asked first' : 'asked second'}`);
    assert.deepEqual(plain(pointsB), [[x, -5], [100, -5], [100, 5], [x, 5]], `b, ${firstAsked ? 'asked second' : 'asked first'}`);
  }
});

test('Wall looks around a point within the margin square Java computes in floats (defect 97)', () => {
  // Wall.java:1157-1163: shape.intersects(x - margin, y - margin, 2 * margin, 2 * margin) with float arguments, x - margin and 2 * margin
  // being float operations. Printed by OpenJDK 21 for (0,0)-(100,0), 10 thick: with y -10.66532f and a margin of 5.6653194f the float
  // square ends at -5, on the corners of the start and end lines (containsWallStartAt(0, y, m) and containsWallEndAt(100, y, m) true);
  // with y -7.2227254f and a margin of 2.2227259f it stops short of the side at -5 (containsPoint(52, y, m) false, with or without the
  // baseboards)
  const target = wall(0, 0, 100, 0, 10);
  const [y, margin] = [Math.fround(-10.66532), Math.fround(5.6653194)];
  assert.deepEqual([target.containsWallStartAt(0, y, margin), target.containsWallEndAt(100, y, margin)], [true, true]);
  const [y2, margin2] = [Math.fround(-7.2227254), Math.fround(2.2227259)];
  assert.deepEqual([target.containsPoint(52, y2, margin2), target.containsPoint(52, y2, true, margin2)], [false, false]);
  // isMiddlePointAt (Wall.java:1114-1126) goes through the same square: printed by OpenJDK 21, its middle line (50,-5)-(50,5) is within
  // the margin 5.6653194f of (50, -10.66532f), the float square ending at -5 on the line's end
  assert.equal(target.isMiddlePointAt(50, y, margin), true);
});

// The relational assertions of the stage-1 tests above (a clone's corners equal the unjoined wall's, a list copy's equal its
// original's, a moved end changes the corners) compare two results of the core. Their Java ground: Wall.java:1246-1251 (a clone has
// no joins and no caches, so its corners are those of the wall alone), Wall.java:1224-1237 (the copies are joined as the originals,
// so getShapePoints, Wall.java:804-934, sees the same joints), Wall.java:145-216 (each end setter clears the corners). The test below
// pins the corners themselves, as OpenJDK 21 prints them for the same walls (the review of plan 3, Task 10, M1).
test('The corners compared by the clone, list copy and end setter tests above, as OpenJDK 21 prints them', () => {
  // the clone of the round wall (0,0)-(100,0), 10 thick, arc 1, joined to itself at its start and to another wall at its end: 24
  // corners, the first (-2.397143, -4.3879056), the last (2.397114, 4.387919)
  const original = new Wall('o', 0, 0, 100, 0, 10, 250);
  original.setWallAtStart(original);
  original.setWallAtEnd(wall(100, 0, 100, 100, 10));
  original.setArcExtent(1);
  const corners = plain(original.clone().getPoints());
  assert.equal(corners.length, 24);
  assert.deepEqual([corners[0], corners[23]], [[Math.fround(-2.397143), Math.fround(-4.3879056)], [Math.fround(2.397114), Math.fround(4.387919)]]);
  // the copies by clone(List) and duplicate(List) of two round walls joined at both ends to each other (arc 1 each), and of a wall
  // joined to itself: the first copy's corners 0 and 11 at (-11.376358, 1.4305115E-6) and (111.376366, 0), the third copy's the corners
  // of the wall alone
  const p = new Wall('p', 0, 0, 100, 0, 10, 250);
  const q = new Wall('q', 100, 0, 0, 0, 10, 250);
  const s = new Wall('s', 0, 0, 0, 100, 10, 250);
  p.setArcExtent(1);
  q.setArcExtent(1);
  p.setWallAtStart(q);
  p.setWallAtEnd(q);
  q.setWallAtStart(p);
  q.setWallAtEnd(p);
  s.setWallAtStart(s);
  for (const copy of [Wall.clone, Wall.duplicate]) {
    const [P, , S] = copy(pageArray(page, [p, q, s]));
    const copied = plain(P.getPoints());
    assert.equal(copied.length, 24);
    assert.deepEqual([copied[0], copied[11]], [[Math.fround(-11.376358), Math.fround(1.4305115E-6)], [Math.fround(111.376366), 0]]);
    assert.deepEqual(plain(S.getPoints()), [[5, -3.0616169991140216E-16], [5, 100], [-5, 100], [-5, 3.0616169991140216E-16]]);
  }
  // (0,0)-(500,0), 10 thick, after setYStart(-10), setXEnd(600) or setYEnd(600)
  const moved = (setter, value) => {
    const target = wall(0, 0, 500, 0, 10);
    target.getPoints();
    target[setter](value);
    return plain(target.getPoints());
  };
  assert.deepEqual(moved('setYStart', -10), [[0.09998000413179398, -14.999000549316406], [500.0999755859375, -4.999000549316406],
    [499.9000244140625, 4.999000549316406], [-0.09998000413179398, -5.000999450683594]]);
  assert.deepEqual(moved('setXEnd', 600), [[0, -5], [600, -5], [600, 5], [0, 5]]);
  assert.deepEqual(moved('setYEnd', 600), [[3.841106414794922, -3.2009220123291016], [503.8410949707031, 596.799072265625],
    [496.1589050292969, 603.200927734375], [-3.841106414794922, 3.2009220123291016]]);
});

test('Wall.getLength is the float Java computes (defect 133)', () => {
  // Wall.java:222-232: (float)Point2D.distance(...) for a straight wall, Math.abs(arcExtent) * (float)radius, a float product, for a
  // round one. Printed by OpenJDK 21: the wall (-3e38f, 0) - (3e38f, 0) is Infinity long (6e38 is above the largest float); the wall
  // (0,0) - (1,1) is 1.4142135 long, not longer than half its thickness 2.828427f (RoomController.java compares them, floats); the round
  // wall (0,0) - (100,0) of an arc of 1.5707964f is 111.072075 long
  assert.equal(new Wall(Math.fround(-3e38), 0, Math.fround(3e38), 0, 10, 250).getLength(), Infinity);
  const diagonal = new Wall(0, 0, 1, 1, Math.fround(2.828427), 250);
  assert.equal(diagonal.getLength(), Math.fround(1.4142135));
  assert.equal(diagonal.getLength() > diagonal.getThickness() / 2, false);
  const round = new Wall(0, 0, 100, 0, 10, 250);
  round.setArcExtent(Math.fround(Math.PI / 2));
  assert.equal(round.getLength(), Math.fround(111.072075));
});

test('Wall.getStartPointToEndPointDistance is the float Java computes (defect 134)', () => {
  // Wall.java:238-240: (float)Point2D.distance(...). Printed by OpenJDK 21: the wall (-3e38f, 0) - (3e38f, 0), Infinity; (0,0) - (1,1),
  // 1.4142135
  assert.equal(new Wall(Math.fround(-3e38), 0, Math.fround(3e38), 0, 10, 250).getStartPointToEndPointDistance(), Infinity);
  assert.equal(new Wall(0, 0, 1, 1, 10, 250).getStartPointToEndPointDistance(), Math.fround(1.4142135));
});

test('Wall.getXArcCircleCenter of a straight wall is the float half of the float sum Java computes (defect 135)', () => {
  // Wall.java:270-276: (this.xStart + this.xEnd) / 2, float operations. Printed by OpenJDK 21: the wall (3e38f, 3e38f) - (3e38f, 3e38f)
  // has its center at (Infinity, Infinity), the float sum being above the largest float
  assert.equal(new Wall(Math.fround(3e38), Math.fround(3e38), Math.fround(3e38), Math.fround(3e38), 10, 250).getXArcCircleCenter(), Infinity);
});

test('Wall.getYArcCircleCenter of a straight wall is the float half of the float sum Java computes (defect 136)', () => {
  // Wall.java:283-289, the same in y; the wall of the defect 135 test, printed by OpenJDK 21: Infinity
  assert.equal(new Wall(Math.fround(3e38), Math.fround(3e38), Math.fround(3e38), Math.fround(3e38), 10, 250).getYArcCircleCenter(), Infinity);
});

test('Wall.isMiddlePointAt ends its middle line at float halves of float sums, as Java (defect 137)', () => {
  // Wall.java:1114-1126: Line2D.Float((points[i - 1][0] + points[i][0]) / 2, ...), float operations. Printed by OpenJDK 21: the wall
  // (-443.12994f, 59.841095f) - (-132.00363f, 382.2352f), 27.399317f thick, has its middle line from (-277.70892, 211.52481) to
  // (-297.42462, 230.55148), and its middle point at (-277.70886f, 211.165f) with a margin of 0.3598276f
  const F = Math.fround;
  const wall = new Wall(F(-443.12994), F(59.841095), F(-132.00363), F(382.2352), F(27.399317), 250);
  assert.equal(wall.isMiddlePointAt(F(-277.70886), F(211.165), F(0.3598276)), true);
});

test('Wall.intersectsRectangle tests the rectangle Java stores in floats (defect 212)', () => {
  // Wall.java:1087-1091: new Rectangle2D.Float(x0, y0, 0, 0) then add(x1, y1), which stores (float) of the corner, the width and the
  // height. Printed by OpenJDK 21: Rectangle2D.Float(-1000, 2, 0, 0).add(1.0E-5f, 3) stores the width (float)(1.0E-5 + 1000) = 1000.0,
  // so its right side is at 0.0, left of the wall, 1.0E-6 thick, around x = 5.0E-6. The corner 1.0E-4f gives the width 1000.0001 and a
  // right side past it
  const wall = new Wall(Math.fround(5.0E-6), 0, Math.fround(5.0E-6), 100, Math.fround(1.0E-6), 100);
  assert.deepEqual([wall.intersectsRectangle(-1000, 2, Math.fround(1.0E-5), 3),
    wall.intersectsRectangle(-1000, 2, Math.fround(1.0E-4), 3)],
    [false, true]);
});

test('Wall.move stores the float sums Java stores (Wall.java:1185-1190, defect 283)', () => {
  // Wall.java:1186-1189: setXStart(getXStart() + dx), ..., float sums. Printed by OpenJDK 21: new Wall(0.1f, 0.2f, 1.3f, 2.7f, 5, 250)
  // moved by (0.2f, 0.7f) runs from (0.3, 0.9) to (1.5, 3.4)
  const f = Math.fround;
  const wall = new Wall(f(0.1), f(0.2), f(1.3), f(2.7), 5, 250);
  wall.move(f(0.2), f(0.7));
  assert.deepEqual([wall.getXStart(), wall.getYStart(), wall.getXEnd(), wall.getYEnd()], [f(0.3), f(0.9), f(1.5), f(3.4)]);
});

test('the float parameters of the constructors, the setters and move take the float of a double (Wall.java:123-132, defect 325)', () => {
  // Wall.java:82-133: the constructors' float xStart, yStart, xEnd, yEnd, thickness and height are stored as floats; :145-208 setXStart,
  // setYStart, setXEnd, setYEnd (float), :246 setArcExtent (Float), :410 setThickness (float), :432 setHeight and :452 setHeightAtEnd
  // (Float), :568 and :590 the shininesses (float), :1185 move(float, float). 94.4 as a float is 94.4000015258789 (OpenJDK 21)
  const f = Math.fround;
  assert.equal(f(94.4), 94.4000015258789);
  const doubles = [94.4, 0.3, 1 / 3, 1e-7, 7.1, 250.7];
  const wall = new Wall(doubles[0], doubles[1], doubles[2], doubles[3], doubles[4], doubles[5]);
  assert.deepEqual([wall.getXStart(), wall.getYStart(), wall.getXEnd(), wall.getYEnd(), wall.getThickness(), wall.getHeight()],
    doubles.map(f));
  const five = new Wall(94.4, 0.3, 1 / 3, 1e-7, 7.1);
  assert.deepEqual([five.getXStart(), five.getYStart(), five.getXEnd(), five.getYEnd(), five.getThickness()],
    doubles.slice(0, 5).map(f));
  const patterned = new Wall(94.4, 0.3, 1 / 3, 1e-7, 7.1, 250.7, null);
  assert.deepEqual([patterned.getXStart(), patterned.getThickness(), patterned.getHeight()], [f(94.4), f(7.1), f(250.7)]);
  const withId = new Wall('w', 94.4, 0.3, 1 / 3, 1e-7, 7.1, 250.7, null);
  assert.deepEqual([withId.getYStart(), withId.getYEnd(), withId.getHeight()], [f(0.3), f(1e-7), f(250.7)]);
  const withIdNoPattern = new Wall('w', 94.4, 0.3, 1 / 3, 1e-7, 7.1, 250.7);
  assert.deepEqual([withIdNoPattern.getXEnd(), withIdNoPattern.getHeight()], [f(1 / 3), f(250.7)]);

  const events = [];
  wall.addPropertyChangeListener((event) => events.push(event.getPropertyName()));
  const setters = [['setXStart', 'getXStart', 94.4, 'X_START'], ['setYStart', 'getYStart', 0.3, 'Y_START'],
    ['setXEnd', 'getXEnd', 1 / 3, 'X_END'], ['setYEnd', 'getYEnd', 1e-7, 'Y_END'],
    ['setThickness', 'getThickness', 7.1, 'THICKNESS'],
    ['setLeftSideShininess', 'getLeftSideShininess', 0.3, 'LEFT_SIDE_SHININESS'],
    ['setRightSideShininess', 'getRightSideShininess', 1 / 3, 'RIGHT_SIDE_SHININESS'],
    ['setArcExtent', 'getArcExtent', 0.3, 'ARC_EXTENT'], ['setHeight', 'getHeight', 94.4, 'HEIGHT'],
    ['setHeightAtEnd', 'getHeightAtEnd', 1e-7, 'HEIGHT_AT_END']];
  for (const [setter, getter, value, name] of setters) {
    const value2 = value * 3 + 0.1; // not the value held, and not a float itself: the first call fires, its twins do not
    assert.notEqual(f(value2), value2, setter);
    events.length = 0;
    wall[setter](value2);
    assert.equal(wall[getter](), f(value2), setter);
    assert.deepEqual(events, [name], setter);
    const before = events.length;
    wall[setter](f(value2)); // Java compares the float with the float held: no change
    wall[setter](value2); // the double rounds to the same float
    assert.equal(events.length, before, setter);
  }
  wall.setArcExtent(null);
  wall.setHeight(null);
  assert.deepEqual([wall.getArcExtent(), wall.getHeight()], [null, null]); // a null Float stays null

  const moved = new Wall(f(0.1), f(0.2), f(1.3), f(2.7), 5, 250);
  moved.move(0.2, 0.7); // doubles: Wall.java:1185 takes floats, so f(0.1) + f(0.2) as in the earlier test
  assert.deepEqual([moved.getXStart(), moved.getYStart(), moved.getXEnd(), moved.getYEnd()], [f(0.3), f(0.9), f(1.5), f(3.4)]);
});

test('move takes the float of dx and dy before it adds: a double that is not a float moves as its float (Wall.java:1185, defect 325)', () => {
  // Wall.java:1185: float dx, dy added to float coordinates. Double-rounding witness: x = 1 + 2^-23, dx = 2^-24 - 2^-50, whose float is
  // 2^-24: Java's float sum x + 2^-24 is a tie that rounds to even, 1.000000238418579; the double sum x + dx rounds to 1.0000001192092896
  const x = 1 + 2 ** -23;
  const d = 2 ** -24 - 2 ** -50;
  assert.equal(Math.fround(x + Math.fround(d)), 1.000000238418579);
  assert.equal(Math.fround(x + d), 1.0000001192092896);
  const wall = new Wall(x, x, x, x, 5, 250);
  wall.move(d, 0);
  assert.deepEqual([wall.getXStart(), wall.getXEnd(), wall.getYStart(), wall.getYEnd()], [1.000000238418579, 1.000000238418579, x, x]);
  wall.move(0, d);
  assert.deepEqual([wall.getYStart(), wall.getYEnd()], [1.000000238418579, 1.000000238418579]);
});

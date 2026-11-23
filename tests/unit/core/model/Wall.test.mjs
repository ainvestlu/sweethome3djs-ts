// Unit tests of the core's Wall (sh3djs/src/core/model/Wall.ts) against the Java it was converted from.
// Expected values: Wall.java and HomeObject.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/Wall.java`).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray, plain } from '../../support/core.mjs';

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

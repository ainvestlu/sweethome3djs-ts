// Unit tests of the core's RoomController (sh3djs/src/core/viewcontroller/RoomController.ts).
// Expected values: RoomController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/RoomController.java`), cited RMC:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadCore, pageArray } from '../../support/core.mjs';
import { contentManager, recordingViewFactory, testPreferences } from '../../support/controller-doubles.mjs';
import { tracePreferences } from '../../support/preferences-double.mjs';
import { playScenario, readScenarios } from '../../support/room-scenarios.mjs';
import { javaSection, withoutRuntimeNpeMessages, withUndoExceptions } from '../../support/wizard-trace.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
const { RoomController, Home, Room, Wall, TextureChoiceController, HomeTexture, CatalogTexture, URLContent, Level } = page;
const { RoomPaint, WallSide, ModifiedRoom, ModifiedWall, ModifiedWallSide } = RoomController;
const preferences = testPreferences(page);
const square = () => new Room(pageArray(page, [[0, 0], [100, 0], [100, 100], [0, 100]]));
const oak = () => new HomeTexture(new CatalogTexture('Oak', new URLContent('test://oak.png'), 10, 10));

function newController(...rooms) {
  const home = new Home();
  for (const room of rooms) {
    home.addRoom(room);
  }
  home.setSelectedItems(pageArray(page, rooms));
  return new RoomController(home, preferences, recordingViewFactory(), contentManager(), null);
}

test('RoomController(Home, UserPreferences, ViewFactory, ContentManager, UndoableEditSupport) edits nothing when no room is selected (RMC:99-112, 240-250)', () => {
  const controller = newController();
  assert.deepEqual([controller.getName(), controller.getAreaVisible(), controller.getFloorColor(), controller.getFloorPaint(),
    controller.getCeilingColor(), controller.getCeilingPaint(), controller.getCeilingFlat()], [null, null, null, null, null, null, null]);
  // RMC:117-131: the floor texture sub controller, made once and titled "floorTextureTitle"
  assert.ok(controller.getFloorTextureController() instanceof TextureChoiceController);
  assert.equal(controller.getFloorTextureController(), controller.getFloorTextureController());
  assert.equal(controller.getFloorTextureController().getDialogTitle(), 'floorTextureTitle');
});

test('RoomController(...) takes the properties the selected rooms have in common (RMC:252-330)', () => {
  const a = square();
  a.setName('Kitchen');
  a.setAreaVisible(true);
  a.setFloorColor(0xFF0000);
  const b = square();
  b.setName('Kitchen');
  b.setAreaVisible(false);
  b.setFloorColor(0xFF0000);
  const both = newController(a, b);
  assert.equal(both.getName(), 'Kitchen'); // RMC:255-264
  assert.equal(both.getAreaVisible(), null); // RMC:267-274: they differ
  assert.equal(both.getFloorColor(), 0xFF0000); // RMC:287-296
  assert.equal(both.getFloorPaint(), RoomPaint.COLORED); // RMC:320-321
  b.setFloorColor(null);
  assert.equal(newController(a, b).getFloorColor(), null);
  assert.equal(newController(a, b).getFloorPaint(), null); // RMC:326-327: neither all default nor common
  const plain = newController(square());
  assert.equal(plain.getFloorPaint(), RoomPaint.DEFAULT); // RMC:324-325
  const textured = square();
  textured.setFloorTexture(oak());
  const withTexture = newController(textured);
  assert.equal(withTexture.getFloorPaint(), RoomPaint.TEXTURED); // RMC:322-323
  assert.equal(withTexture.getFloorTextureController().getTexture(), textured.getFloorTexture());
});

test('RoomController.ModifiedRoom(Room) keeps the room values and puts them back on reset (RMC:1687-1732)', () => {
  const room = square();
  room.setName('Hall');
  room.setAreaVisible(true);
  room.setFloorVisible(false);
  room.setFloorColor(0x112233);
  room.setFloorShininess(0.25);
  room.setCeilingVisible(false);
  room.setCeilingColor(0x445566);
  room.setCeilingShininess(0.75);
  room.setCeilingFlat(true);
  room.setCeilingTexture(oak());
  const modified = new ModifiedRoom(room);
  assert.equal(modified.getRoom(), room); // RMC:1716-1718
  room.setName('Other');
  room.setAreaVisible(false);
  room.setFloorVisible(true);
  room.setFloorColor(null);
  room.setFloorTexture(oak());
  room.setFloorShininess(0);
  room.setCeilingVisible(true);
  room.setCeilingColor(null);
  room.setCeilingTexture(null);
  room.setCeilingShininess(0);
  room.setCeilingFlat(false);
  modified.reset(); // RMC:1720-1732
  assert.deepEqual([room.getName(), room.isAreaVisible(), room.isFloorVisible(), room.getFloorColor(), room.getFloorTexture(),
    room.getFloorShininess(), room.isCeilingVisible(), room.getCeilingColor(), room.getCeilingShininess(), room.isCeilingFlat()],
  ['Hall', true, false, 0x112233, null, 0.25, false, 0x445566, 0.75, true]);
  assert.notEqual(room.getCeilingTexture(), null);
});

/** Three joined walls A - B - C, the level of B being given. */
function threeWalls(level = null) {
  const a = new Wall(0, 0, 100, 0, 7.5, 250);
  const b = new Wall(100, 0, 100, 100, 7.5, 250);
  const c = new Wall(100, 100, 0, 100, 7.5, 250);
  a.setWallAtEnd(b);
  b.setWallAtStart(a);
  b.setWallAtEnd(c);
  c.setWallAtStart(b);
  if (level !== null) {
    b.setLevel(level);
  }
  return { a, b, c };
}

test('RoomController.WallSide(Wall, int) records the wall, its side and how its neighbours are joined (RMC:1738-1785)', () => {
  const { a, b, c } = threeWalls();
  const side = new WallSide(b, WallSide.RIGHT_SIDE);
  assert.equal(WallSide.LEFT_SIDE, 0); // RMC:1739-1740
  assert.equal(WallSide.RIGHT_SIDE, 1);
  assert.equal(side.getWall(), b); // RMC:1762-1768
  assert.equal(side.getSide(), 1);
  assert.equal(side.getWallAtStart(), a); // RMC:1752, 1770-1776
  assert.equal(side.getWallAtEnd(), c);
  assert.equal(side.isJoinedAtEndOfWallAtStart(), true); // RMC:1753-1755: a's end is b
  assert.equal(side.isJoinedAtStartOfWallAtEnd(), true); // RMC:1757-1759: c's start is b
  // joined the other way round: c's end is b, not its start (a wall drawn in the opposite direction)
  const reversed = new Wall(100, 0, 100, 100, 7.5, 250);
  const other = new Wall(0, 100, 100, 100, 7.5, 250);
  reversed.setWallAtEnd(other);
  other.setWallAtEnd(reversed);
  const sideOfReversed = new WallSide(reversed, WallSide.LEFT_SIDE);
  assert.equal(sideOfReversed.isJoinedAtStartOfWallAtEnd(), false);
  assert.equal(sideOfReversed.isJoinedAtEndOfWallAtStart(), false); // no wall at start
  assert.equal(sideOfReversed.getWallAtStart(), null);
});

test('RoomController.ModifiedWall(Wall) records the level and the joined walls, and resetJoinedWalls joins them back (RMC:1790-1837)', () => {
  const level = new Level('Ground', 0, 12, 250);
  const { a, b, c } = threeWalls(level);
  const modified = new ModifiedWall(b);
  assert.equal(modified.getWall(), b); // RMC:1811-1813
  assert.equal(modified.getLevel(), level); // RMC:1800, 1815-1817
  // the walls are split away (as when the surrounding walls are split), then joined back
  b.setWallAtStart(null);
  b.setWallAtEnd(null);
  a.setWallAtEnd(null);
  c.setWallAtStart(null);
  modified.resetJoinedWalls(); // RMC:1819-1836
  assert.equal(b.getWallAtStart(), a);
  assert.equal(b.getWallAtEnd(), c);
  assert.equal(a.getWallAtEnd(), b); // joinedAtEndOfWallAtStart
  assert.equal(c.getWallAtStart(), b); // joinedAtStartOfWallAtEnd
});

test('RoomController.ModifiedWallSide(WallSide) keeps one side of the wall and puts it and the joins back on reset (RMC:1842-1900)', () => {
  const { a, b, c } = threeWalls();
  b.setLeftSideColor(0xAA0000);
  b.setRightSideColor(0x00AA00);
  b.setLeftSideShininess(0.25);
  b.setRightSideShininess(0.5);
  b.setRightSideTexture(oak());
  const left = new ModifiedWallSide(new WallSide(b, WallSide.LEFT_SIDE));
  const right = new ModifiedWallSide(new WallSide(b, WallSide.RIGHT_SIDE));
  assert.equal(left.getWallSide().getSide(), 0); // RMC:1865-1867
  b.setLeftSideColor(0x111111);
  b.setRightSideColor(0x222222);
  b.setLeftSideShininess(0);
  b.setRightSideShininess(0);
  b.setRightSideTexture(null);
  b.setWallAtStart(null);
  a.setWallAtEnd(null);
  left.reset(); // RMC:1869-1881: only the left side, and the joins (RMC:1882-1899)
  assert.equal(b.getLeftSideColor(), 0xAA0000);
  assert.equal(b.getLeftSideShininess(), 0.25);
  assert.equal(b.getRightSideColor(), 0x222222);
  assert.equal(b.getWallAtStart(), a);
  assert.equal(a.getWallAtEnd(), b);
  right.reset();
  assert.equal(b.getRightSideColor(), 0x00AA00);
  assert.equal(b.getRightSideShininess(), 0.5);
  assert.notEqual(b.getRightSideTexture(), null);
  assert.equal(b.getWallAtEnd(), c);
});

// The scenarios of tests/unit/fixtures/room-controller/scenarios.txt, played on the core and compared line by line with what the bb90e71
// RoomController prints under OpenJDK 21 (java-output.txt; tests/unit/support/room-scenarios.mjs describes the commands).
const scenarios = readScenarios(fs.readFileSync(new URL('../../fixtures/room-controller/scenarios.txt', import.meta.url), 'utf8'));
for (const { name, commands } of scenarios) {
  test(`${name} (printed by OpenJDK 21)`, () => {
    const core = withUndoExceptions(playScenario(page, commands, (t) => tracePreferences(page, t)));
    assert.deepEqual(...withoutRuntimeNpeMessages(core, javaSection(name, 'room-controller')));
  });
}

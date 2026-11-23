/*
 * RoomTest.java 25 nov. 2008
 *
 * Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com>
 *
 * This program is free software; you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation; either version 2 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program; if not, write to the Free Software
 * Foundation, Inc., 59 Temple Place, Suite 330, Boston, MA  02111-1307  USA
 */

// Port of two scenarios of upstream's test/com/eteks/sweethome3d/junit/RoomTest.java (Sweet Home 3D 7.5; the original is committed
// under tests/unit/upstream-junit/): testRoomWallsSplit and testRoomArea, in upstream's order, with upstream's expected values; the
// GPL notice above is the one of the Java file. testRoomCreation is not ported (it clicks pixels of a Swing PlanComponent and
// fills a RoomPanel: docs/FORK.md, "Upstream JUnit tests").
//
// What differs: the preferences are tests/unit/support/test-preferences.mjs (Java's DefaultUserPreferences values); upstream's
// SwingViewFactory makes real views, here the plan view is a double answering a scale (0.5, PlanComponent.java:271), the pixel
// length (1 / scale, PlanComponent.java:5862-5864) and the size of a piece in the plan; Java's float results are compared after
// rounding to a float where upstream's assertEquals(float, float) is exact (Math.fround), as the JS edition computes in doubles.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray, plain } from '../../support/core.mjs';
import { recordingView, recordingViewFactory } from '../../support/controller-doubles.mjs';
import { javaDefaultPreferences } from '../../support/test-preferences.mjs';

const page = loadCore({ application: ['CoreTools.js', 'LengthUnit.js', 'UserPreferences.js'] });
const { Home, Wall, Room, PlanController, RoomController, CollectionEvent } = page;
const { UndoManager, UndoableEditSupport } = page.javax.swing.undo;

const planView = recordingView({
  getScale: () => 0.5,
  getPixelLength: () => 2,
});
const viewFactory = recordingViewFactory({ createPlanView: () => planView });

// RoomTest.java:339-346. upstream's assertEquals(float, float) is exact; `delta` is the one place where that cannot hold in the JS
// edition: the corner (795.8579, 990) of the second room is the result of float arithmetic in Java, and Java's result is the float
// next to the exact value's nearest float (795.85791015625 against 795.85784912109375: one float step, 2^-14 = 6.1e-5, at this
// magnitude); the JS edition computes in doubles (JSweet maps float to number), so it gives the exact value rounded. A delta of
// 1e-4 accepts that one step and nothing wider; only the second room's points get it, the first room's are compared exactly.
function assertRoomCoordinates(room, points, delta = 0) {
  const roomPoints = plain(room.getPoints()).map(plain);
  assert.equal(roomPoints.length, points.length, 'Not same points count');
  for (let i = 0; i < roomPoints.length; i++) {
    assert.ok(Math.abs(Math.fround(roomPoints[i][0]) - Math.fround(points[i][0])) <= delta, `Not same abscissa ${roomPoints[i][0]} ${points[i][0]}`);
    assert.ok(Math.abs(Math.fround(roomPoints[i][1]) - Math.fround(points[i][1])) <= delta, `Not same ordinate ${roomPoints[i][1]} ${points[i][1]}`);
  }
}

// RoomTest.java:246-334 (testRoomWallsSplit)
test('testRoomWallsSplit', () => {
  const home = new Home();
  const preferences = javaDefaultPreferences(page);
  const undoSupport = new UndoableEditSupport();
  const undoManager = new UndoManager();
  undoSupport.addUndoableEditListener(undoManager);

  // 1. Create a home drawing walls as follows
  // --------------------
  // |        |         |
  // |   0    |    1    |
  // |--------|         |
  // |        |         |
  // |        |         |
  // |        |        /
  // -----------------/
  const walls = [new Wall(0, 0, 1000, 0, 20, 250),
                 new Wall(1000, 0, 1000, 800, 20, 250),
                 new Wall(1000, 800, 800, 1000, 20, 250),
                 new Wall(800, 1000, 0, 1000, 20, 250),
                 new Wall(0, 1000, 0, 0, 20, 250),
                 new Wall(500, 0, 500, 1000, 10, 250),
                 new Wall(0, 400, 500, 400, 10, 250)];
  // Join the first 4 walls
  for (let i = 0; i < 4; i++) {
    walls[i].setWallAtStart(walls[(i + 3) % 4]);
    walls[i].setWallAtEnd(walls[(i + 1) % 4]);
  }
  for (const wall of walls) {
    home.addWall(wall);
  }

  // 2. Create automatically 2 rooms by simulating double clicks
  const planController = new PlanController(home, preferences, viewFactory, null, undoSupport);
  planController.setMode(PlanController.Mode.ROOM_CREATION);
  planController.pressMouse(50, 50, 1, false, false);
  planController.pressMouse(50, 50, 2, false, false);
  assert.equal(plain(home.getRooms()).length, 1, "Room wasn't created");
  assertRoomCoordinates(plain(home.getRooms())[0],
    [[495.0, 10.0], [495.0, 395.0], [10.0, 395.0], [10.0, 10.0]]);
  planController.pressMouse(700, 700, 1, false, false);
  planController.pressMouse(700, 700, 2, false, false);
  const room = plain(home.getRooms())[1];
  assertRoomCoordinates(room,
    [[990.0, 10.0], [990.0, 795.8579], [795.8579, 990.0], [505.0, 990.0], [505.0, 10.0]], 1E-4);
  assert.ok(plain(home.getSelectedItems()).includes(room), "Second room isn't selected");

  // 3. Split walls automatically
  let roomController = new RoomController(home, preferences, viewFactory, null, undoSupport);
  assert.ok(roomController.isSplitSurroundingWallsNeeded(), 'Walls around second room have to be splitted');
  roomController.setSplitSurroundingWalls(true);
  const newWalls = [];
  const deletedWalls = [];
  home.addWallsListener((ev) => {
    if (ev.getType() === CollectionEvent.Type.ADD) {
      newWalls.push(ev.getItem());
    } else {
      deletedWalls.push(ev.getItem());
    }
  });
  roomController.modifyRooms();
  // Check two walls were split
  assert.equal(plain(home.getWalls()).length, walls.length + 2, 'No wall was split');
  // Check walls have a new id
  assert.notEqual(deletedWalls[0].getId(), newWalls[0].getId(), 'Walls have same id');
  assert.notEqual(deletedWalls[0].getId(), newWalls[1].getId(), 'Walls have same id');
  assert.notEqual(newWalls[0].getId(), newWalls[1].getId(), 'Walls have same id');
  undoManager.undo();
  assert.equal(plain(home.getWalls()).length, walls.length, 'Incorrect wall count');

  home.setSelectedItems(pageArray(page, [plain(home.getRooms())[0], walls[0]]));
  roomController = new RoomController(home, preferences, viewFactory, null, undoSupport);
  roomController.setSplitSurroundingWalls(true);
  roomController.modifyRooms();
  // Check 3 walls were split
  assert.equal(plain(home.getWalls()).length, walls.length + 3, 'No wall was split');
  // Check selection contains 1 more item
  assert.equal(plain(home.getSelectedItems()).length, 3, "Selection doesn't contain split walls");
  undoManager.undo();
  assert.equal(plain(home.getSelectedItems()).length, 2, "Selection wasn't restored");
  undoManager.redo();
  assert.equal(plain(home.getWalls()).length, walls.length + 3, 'No wall was split');
  assert.equal(plain(home.getSelectedItems()).length, 3, "Selection doesn't contain split walls");

  roomController = new RoomController(home, preferences, viewFactory, null, undoSupport);
  assert.ok(!roomController.isSplitSurroundingWallsNeeded(), "Walls around first room don't need to be splitted");
});

// RoomTest.java:351-380 (testRoomArea)
test('testRoomArea', () => {
  // Flat empty surface
  const room0 = new Room(pageArray(page, [[0, 0], [1, 0], [0.5, 0]].map((p) => pageArray(page, p))));
  assert.ok(room0.isSingular(), 'Should be singular');
  assert.equal(room0.getArea(), 0, 'Wrong area');
  // Square
  const points = (list) => pageArray(page, list.map((p) => pageArray(page, p)));
  const room1 = new Room(points([[0, 0], [1, 0], [1, 1], [0, 1]]));
  assert.ok(room1.isSingular(), 'Should be singular');
  assert.equal(room1.getArea(), 1, 'Wrong area');
  // Same points in reverse order
  const room2 = new Room(points([[0, 0], [0, 1], [1, 1], [1, 0]]));
  assert.ok(room2.isSingular(), 'Should be singular');
  assert.equal(room2.getArea(), 1, 'Wrong area');
  // Room made of two squares
  const room3 = new Room(points([[0, 0], [1, 0], [1, 2], [2, 2], [2, 1], [0, 1]]));
  assert.ok(!room3.isSingular(), "Shouldn't be singular");
  assert.equal(room3.getArea(), 2, 'Wrong area');
  // Same points in reverse order
  const room4 = new Room(points([[0, 0], [0, 1], [2, 1], [2, 2], [1, 2], [1, 0]]));
  assert.ok(!room4.isSingular(), "Shouldn't be singular");
  assert.equal(room4.getArea(), 2, 'Wrong area');
  // Room with a hole
  const room5 = new Room(points([[0, 0], [3, 0], [3, 3], [0, 3], [0, 1], [1, 1], [1, 2], [2, 2], [2, 1], [0, 1]]));
  assert.ok(!room5.isSingular(), "Shouldn't be singular");
  assert.equal(room5.getArea(), 8, 'Wrong area');
  // Room with a hole and a part that overlap
  const room6 = new Room(points([[0, 0], [0, 3], [3, 3], [3, 0], [0.5, 0], [0.5, 1], [2, 1], [2, 2], [1, 2], [1, 0]]));
  assert.ok(!room6.isSingular(), "Shouldn't be singular");
  assert.equal(room6.getArea(), 8, 'Wrong area');
});

/*
 * PlanControllerTest.java 31 mai 2006
 *
 * Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com>
 *
 * This program is free software; you can redistribute it and/or modify it under
 * the terms of the GNU General Public License as published by the Free Software
 * Foundation; either version 2 of the License, or (at your option) any later
 * version.
 *
 * This program is distributed in the hope that it will be useful, but WITHOUT
 * ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS
 * FOR A PARTICULAR PURPOSE. See the GNU General Public License for more
 * details.
 *
 * You should have received a copy of the GNU General Public License along with
 * this program; if not, write to the Free Software Foundation, Inc., 59 Temple
 * Place, Suite 330, Boston, MA 02111-1307 USA
 */

// Port of upstream's test/com/eteks/sweethome3d/junit/PlanControllerTest.java (Sweet Home 3D 7.5; the original is committed under
// tests/unit/upstream-junit/). The scenarios and expected values are upstream's, in upstream's order; the GPL notice above is the
// one of the Java file.
//
// What differs, and why:
//  - the preferences are tests/unit/support/test-preferences.mjs (Java's DefaultUserPreferences values and catalogue, with the
//    pieces upstream looks up: "Box" of "Miscellaneous");
//  - upstream's SwingViewFactory makes a real PlanComponent; here the view is a double that does nothing but answer what the
//    controller asks of it: a scale (0.5 at first, PlanComponent.java:271, kept by setScale), the pixel length 1 / scale
//    (PlanComponent.java:5862-5864) and the size of a piece in the plan, width x depth x height for a piece without roll or pitch
//    (PlanComponent.java:6263-6265, getPieceOfFurnitureSizeInPlan);
//  - the EventQueue.invokeAndWait wrapper (the Swing view acts on the Event Dispatch Thread) has no counterpart: the calls run directly.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray, plain } from '../../support/core.mjs';
import { recordingView, recordingViewFactory } from '../../support/controller-doubles.mjs';
import { javaDefaultPreferences, javaCatalogPiece } from '../../support/test-preferences.mjs';

const page = loadCore({ application: ['CoreTools.js', 'LengthUnit.js', 'UserPreferences.js'] });
const { Home, Wall, PlanController, HomePieceOfFurniture, HomeFurnitureGroup, CollectionEvent } = page;
const { UndoManager, UndoableEditSupport } = page.javax.swing.undo;

/** The controller of a home with the undo manager upstream puts on its undo support (PlanControllerTest.java:78-83, 241-245, 303-308). */
function planController(home, preferences) {
  const undoSupport = new UndoableEditSupport();
  const undoManager = new UndoManager();
  undoSupport.addUndoableEditListener(undoManager);
  let scale = 0.5; // PlanComponent.java:271, private float scale = 0.5f
  const planView = recordingView({
    getScale: () => scale,
    setScale: (newScale) => { scale = newScale; },
    getPixelLength: () => 1 / scale, // PlanComponent.java:5862-5864 (resolutionScale is 1 off screen)
    getPieceOfFurnitureSizeInPlan: (piece) => [piece.getWidth(), piece.getDepth(), piece.getHeight()],
  });
  const factory = recordingViewFactory({ createPlanView: () => planView });
  const controller = new PlanController(home, preferences, factory, null, undoSupport);
  return { controller, undoManager };
}

// PlanControllerTest.java:383-392
function assertCoordinatesEqualWallPoints(xStart, yStart, xEnd, yEnd, wall) {
  assert.ok(Math.abs(xStart - wall.getXStart()) < 1E-10, `Incorrect X start ${xStart} ${wall.getXStart()}`);
  assert.ok(Math.abs(yStart - wall.getYStart()) < 1E-10, `Incorrect Y start ${yStart} ${wall.getYStart()}`);
  assert.ok(Math.abs(xEnd - wall.getXEnd()) < 1E-10, `Incorrect X end ${xEnd} ${wall.getXEnd()}`);
  assert.ok(Math.abs(yEnd - wall.getYEnd()) < 1E-10, `Incorrect Y end ${yEnd} ${wall.getYEnd()}`);
}

// PlanControllerTest.java:398-401
function assertWallsAreJoined(wallAtStart, wall, wallAtEnd) {
  assert.equal(wall.getWallAtStart(), wallAtStart, 'Incorrect wall at start');
  assert.equal(wall.getWallAtEnd(), wallAtEnd, 'Incorrect wall at end');
}

// PlanControllerTest.java:406-413
function assertHomeContains(home, ...walls) {
  const planWalls = plain(home.getWalls());
  assert.equal(planWalls.length, walls.length, 'Home walls incorrect count');
  for (const wall of walls) {
    assert.ok(planWalls.includes(wall), "Wall doesn't belong to plan");
  }
}

// PlanControllerTest.java:418-425
function assertSelectionContains(home, ...walls) {
  const selectedItems = plain(home.getSelectedItems());
  assert.equal(selectedItems.length, walls.length);
  for (const wall of walls) {
    assert.ok(selectedItems.includes(wall), 'Wall not selected');
  }
}

// PlanControllerTest.java:60-221 (testPlanContoller and runPlanContollerTest: upstream's Locale.FRANCE changes no value of the
// default preferences, DefaultUserPreferences_fr.properties holds only strings)
test('testPlanContoller', () => {
  // 1. Create a PlanController on a home
  const home = new Home();
  const preferences = javaDefaultPreferences(page);
  const { controller: planCtl, undoManager } = planController(home, preferences);

  // Build an ordered list of walls added to home
  const orderedWalls = [];
  home.addWallsListener((ev) => {
    if (ev.getType() === CollectionEvent.Type.ADD) {
      orderedWalls.push(ev.getItem());
    }
  });

  // 2. Use WALL_CREATION mode
  planCtl.setMode(PlanController.Mode.WALL_CREATION);
  // Click at (20, 20), (500, 22), (498, 300), then double click at (20, 302) in home coordinates space
  planCtl.moveMouse(20, 20);
  planCtl.pressMouse(20, 20, 1, false, false);
  planCtl.toggleMagnetism(false);
  planCtl.releaseMouse(20, 20);
  planCtl.moveMouse(500, 22);
  planCtl.pressMouse(500, 22, 1, false, false);
  planCtl.releaseMouse(500, 22);
  planCtl.moveMouse(498, 300);
  planCtl.pressMouse(498, 300, 1, false, false);
  planCtl.releaseMouse(498, 300);
  planCtl.moveMouse(20, 302);
  planCtl.pressMouse(20, 302, 1, false, false);
  planCtl.releaseMouse(20, 302);
  planCtl.pressMouse(20, 302, 2, false, false);
  planCtl.releaseMouse(20, 302);
  // Check 3 walls were created at (20, 20), (500, 20), (500, 300) and (20, 300) coordinates
  const wall1 = orderedWalls[0];
  assertCoordinatesEqualWallPoints(20, 20, 500, 20, wall1);
  const wall2 = orderedWalls[1];
  assertCoordinatesEqualWallPoints(500, 20, 500, 300, wall2);
  const wall3 = orderedWalls[2];
  assertCoordinatesEqualWallPoints(500, 300, 20, 300, wall3);
  // Check they are joined to each other end point
  assertWallsAreJoined(null, wall1, wall2);
  assertWallsAreJoined(wall1, wall2, wall3);
  assertWallsAreJoined(wall2, wall3, null);
  // Check they are selected
  assertSelectionContains(home, wall1, wall2, wall3);

  // 3. Click at (20, 300), then double click at (60, 60) with Alt key depressed
  planCtl.moveMouse(20, 300);
  planCtl.pressMouse(20, 300, 1, false, false);
  planCtl.releaseMouse(20, 300);
  planCtl.toggleMagnetism(true);
  planCtl.moveMouse(60, 60);
  planCtl.pressMouse(60, 60, 1, false, false);
  planCtl.releaseMouse(60, 60);
  planCtl.pressMouse(60, 60, 2, false, false);
  planCtl.releaseMouse(60, 60);
  planCtl.toggleMagnetism(false);
  // Check a forth wall was created at (20, 300), (60, 60) coordinates
  let wall4 = orderedWalls[orderedWalls.length - 1];
  assertCoordinatesEqualWallPoints(20, 300, 60, 60, wall4);
  assertSelectionContains(home, wall4);
  assertWallsAreJoined(wall3, wall4, null);

  // 4. Use SELECTION mode
  planCtl.setMode(PlanController.Mode.SELECTION);
  // Check current mode is SELECTION
  assert.equal(planCtl.getMode(), PlanController.Mode.SELECTION, `Current mode isn't ${PlanController.Mode.SELECTION}`);
  // Press the delete key
  planCtl.deleteSelection();
  // Check plan contains only the first three walls
  assertHomeContains(home, wall1, wall2, wall3);

  // 5. Use WALL_CREATION mode
  planCtl.setMode(PlanController.Mode.WALL_CREATION);
  //  Click at (22, 18), then double click at (20, 300)
  planCtl.moveMouse(22, 18);
  planCtl.pressMouse(22, 18, 1, false, false);
  planCtl.releaseMouse(22, 18);
  planCtl.moveMouse(20, 300);
  planCtl.pressMouse(20, 300, 1, false, false);
  planCtl.releaseMouse(20, 300);
  planCtl.pressMouse(20, 300, 2, false, false);
  planCtl.releaseMouse(20, 300);
  // Check a new forth wall was created at (20, 20), (20, 300) coordinates
  wall4 = orderedWalls[orderedWalls.length - 1];
  assertCoordinatesEqualWallPoints(20, 20, 20, 300, wall4);
  // Check its end points are joined to the first and third wall
  assertWallsAreJoined(wall1, wall4, wall3);

  // 6. Use SELECTION mode
  planCtl.setMode(PlanController.Mode.SELECTION);
  // Drag and drop cursor from (360, 160) to (560, 320)
  planCtl.moveMouse(360, 160);
  planCtl.pressMouse(360, 160, 1, false, false);
  planCtl.moveMouse(560, 320);
  planCtl.releaseMouse(560, 320);
  // Check the selected walls are the second and third ones
  assertSelectionContains(home, wall2, wall3);

  // 7. Press twice right arrow key
  planCtl.moveSelection(2, 0);
  planCtl.moveSelection(2, 0);
  // Check the 4 walls coordinates are (20, 20), (504, 20), (504, 300), (24, 300)
  assertCoordinatesEqualWallPoints(20, 20, 504, 20, wall1);
  assertCoordinatesEqualWallPoints(504, 20, 504, 300, wall2);
  assertCoordinatesEqualWallPoints(504, 300, 24, 300, wall3);
  assertCoordinatesEqualWallPoints(20, 20, 24, 300, wall4);

  // 8. Click at (504, 40)
  planCtl.moveMouse(504, 40);
  planCtl.pressMouse(504, 40, 1, true, false);
  planCtl.releaseMouse(504, 40);
  // Check the second wall was removed from selection
  assertSelectionContains(home, wall3);

  // 9. Drag cursor from (60, 20) to (60, 60)
  planCtl.moveMouse(60, 20);
  planCtl.pressMouse(60, 20, 1, false, false);
  planCtl.moveMouse(60, 60);
  // Check first wall is selected and that it moved
  assertSelectionContains(home, wall1);
  assertCoordinatesEqualWallPoints(20, 60, 504, 60, wall1);
  // Lose focus
  planCtl.escape();
  // Check the wall didn't move at end
  assertCoordinatesEqualWallPoints(20, 20, 504, 20, wall1);

  // 10. Undo 8 times
  for (let i = 0; i < 6; i++) {
    undoManager.undo();
  }
  // Check home doesn't contain any wall
  assertHomeContains(home);

  // 11. Redo 8 times
  for (let i = 0; i < 6; i++) {
    undoManager.redo();
  }
  // Check plan contains the four wall
  assertHomeContains(home, wall1, wall2, wall3, wall4);
  // Check the second and the third wall are selected
  assertSelectionContains(home, wall2, wall3);
});

// PlanControllerTest.java:226-293 (testRoundWallsSplitting and runRoundWallsSplittingTest)
test('testRoundWallsSplitting', () => {
  const home = new Home();
  const { controller: planCtl } = planController(home, javaDefaultPreferences(page));

  // Use WALL_CREATION mode to draw two round walls
  planCtl.setMode(PlanController.Mode.WALL_CREATION);
  // Click at (0, 0), (500, 0) then double click at (0, 0) in home coordinates space
  planCtl.setDuplicationActivated(true);
  planCtl.moveMouse(0, 0);
  planCtl.pressMouse(0, 0, 1, false, true);
  planCtl.releaseMouse(0, 0);
  planCtl.moveMouse(500, 0);
  planCtl.pressMouse(500, 0, 1, false, true);
  planCtl.releaseMouse(500, 0);
  planCtl.pressMouse(500, 0, 1, false, true);
  planCtl.releaseMouse(500, 0);
  planCtl.moveMouse(0, 0);
  planCtl.pressMouse(0, 0, 1, false, true);
  planCtl.releaseMouse(0, 0);
  planCtl.pressMouse(0, 0, 1, false, true);
  planCtl.releaseMouse(0, 0);
  planCtl.pressMouse(0, 0, 2, false, true);
  planCtl.releaseMouse(0, 0);
  planCtl.setDuplicationActivated(false);

  // Check walls are connected and round
  let walls = plain(home.getWalls());
  assert.equal(walls.length, 2, 'Invalid walls count');
  const roundWall1 = walls[0];
  let roundWall2 = walls[1];
  assertWallsAreJoined(roundWall2, roundWall1, roundWall2);
  assertWallsAreJoined(roundWall1, roundWall2, roundWall1);
  assert.ok(Math.abs(Math.PI - roundWall1.getArcExtent()) <= 1E-5, 'Wrong arc extent');
  assert.ok(Math.abs(Math.PI - roundWall2.getArcExtent()) <= 1E-5, 'Wrong arc extent');

  // Select a wall and split it
  planCtl.setMode(PlanController.Mode.SELECTION);
  planCtl.pressMouse(0, 0, 1, false, false);
  planCtl.releaseMouse(0, 0);
  assert.equal(plain(home.getSelectedItems()).length, 1, 'Invalid selection');
  planCtl.splitSelectedWall();

  // Check walls are connected to each other
  walls = plain(home.getWalls());
  assert.equal(walls.length, 3, 'Invalid walls count');
  roundWall2 = walls[0];
  const splitWall1 = walls[1];
  const splitWall2 = walls[2];
  assertWallsAreJoined(roundWall2, splitWall1, splitWall2);
  assertWallsAreJoined(splitWall1, splitWall2, roundWall2);
  assertWallsAreJoined(splitWall2, roundWall2, splitWall1);
});

// PlanControllerTest.java:298-377 (testFurnitureGroupResizing)
test('testFurnitureGroupResizing', () => {
  const home = new Home();
  const preferences = javaDefaultPreferences(page);
  const { controller: planCtl } = planController(home, preferences);

  // The box of the "Miscellaneous" category (PlanControllerTest.java:311-322)
  const box = javaCatalogPiece(page, preferences.getFurnitureCatalog(), 'Box');
  assert.notEqual(box, null, "Couldn't find box");
  // 1. Add two boxes to plan
  const box1 = new HomePieceOfFurniture(box);
  home.addPieceOfFurniture(box1);
  box1.setX(50);
  box1.setY(50);
  const box2 = new HomePieceOfFurniture(box);
  home.addPieceOfFurniture(box2);
  box2.setX(200);
  box2.setY(50);
  box2.setWidth(200);
  // Check plan controller updates box size in plan
  assert.equal(box2.getWidthInPlan(), 200, 'Box width in plan incorrect');

  // 2. Group them
  home.setSelectedItems(pageArray(page, [box1, box2]));
  planCtl.groupSelectedFurniture();
  let furniture = plain(home.getFurniture());
  assert.equal(furniture.length, 1, 'Wrong count of pieces');
  const group1 = furniture[0];
  assert.ok(group1 instanceof HomeFurnitureGroup, 'Group not created');
  assert.equal(group1.getX(), 150, 'Wrong X');

  // 3. Group the subgroup with an other box
  const box3 = new HomePieceOfFurniture(box);
  home.addPieceOfFurniture(box3);
  box3.setX(150);
  box3.setWidth(300);
  box3.setY(250);
  home.setSelectedItems(pageArray(page, [group1, box3]));
  planCtl.groupSelectedFurniture();
  furniture = plain(home.getFurniture());
  const mainGroup = furniture[0];
  assert.ok(mainGroup instanceof HomeFurnitureGroup, 'Group not created');
  assert.equal(mainGroup.getX(), 150, 'Wrong X');
  assert.equal(mainGroup.getY(), 150, 'Wrong Y');

  // 4. Resize group with mouse
  planCtl.moveMouse(300, 300);
  planCtl.pressMouse(300, 300, 1, false, false);
  planCtl.moveMouse(600, 600);
  planCtl.releaseMouse(600, 600);
  assert.equal(mainGroup.getX(), 300, 'Wrong X');
  assert.equal(mainGroup.getY(), 300, 'Wrong Y');
  assert.equal(group1.getWidthInPlan(), 600, 'Wrong width in plan');
  assert.equal(group1.getDepthInPlan(), 200, 'Wrong depth in plan');
  assert.equal(box2.getWidth(), 400, 'Wrong width');
  assert.equal(box2.getWidthInPlan(), 400, 'Wrong width in plan');
  assert.equal(box2.getDepthInPlan(), 200, 'Wrong depth in plan');

  // 5. Resize group directly
  mainGroup.setWidth(150);
  assert.equal(mainGroup.getWidthInPlan(), 150, 'Wrong width in plan');
  assert.equal(group1.getWidth(), 150, 'Wrong width');
  assert.equal(group1.getWidthInPlan(), 150, 'Wrong width in plan');
  assert.equal(box2.getWidth(), 100, 'Wrong width');
  assert.equal(box2.getWidthInPlan(), 100, 'Wrong width in plan');
});

/*
 * HomeControllerTest.java 15 mai 2006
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

// Port of upstream's test/com/eteks/sweethome3d/junit/HomeControllerTest.java (Sweet Home 3D 7.5; the original is committed under
// tests/unit/upstream-junit/): testHomeFurniture, testHomeFurnitureUndoableActions, testZoomAndAligment,
// testFurnitureVisibleProperties and testFurnitureGroup, in upstream's order, with upstream's expected values; the GPL notice above is
// the one of the Java file. testDamagedFile is not ported (open() is an empty body in the JS edition, HomeFileRecorder is Java
// desktop I/O: docs/FORK.md, "Upstream JUnit tests").
//
// What differs, and why:
//  - the preferences are tests/unit/support/test-preferences.mjs (Java's DefaultUserPreferences values and the pieces upstream takes
//    from the default catalogue: the first two of its first category, "Bath" and "Fitted bath", in the Java order);
//  - upstream's SwingViewFactory gives a HomePane, a FurnitureTable and a FurnitureCatalogTree; here the views are doubles. What a
//    Swing interaction triggers in upstream's own code is called directly: HomePane.createActions makes each action call a controller
//    method (HomePane.java:317-359, 421-459, 526-539), so `runAction` calls that method; the table's selection listener calls
//    FurnitureController.setSelectedFurniture(list, !selectionToggling) (FurnitureTable.java:270) and the catalogue tree's calls
//    FurnitureCatalogController.setSelectedFurniture(list) (FurnitureCatalogTree.java:177); an action's enabled state is the state the
//    controller gives the home view (HomeView.setEnabled), recorded by the home view double (a Swing action starts disabled);
//  - no table: a table row count is the home's furniture count, its selected row count the home's selected items; the first row's
//    cell texts (the Swing renderers' output) are not reproduced, the columns are: the visible property names, in the order the
//    table shows them, that the values upstream expects identify;
//  - java.awt.geom.Rectangle2D (surrounding rectangles) is a bounds record computed from the points; Java's float arithmetic is
//    exact where the JS edition computes in doubles, so the rectangle comparisons that upstream makes exact (assertEquals of two
//    Rectangle2D, of floats from a rotation) compare the two sides rounded to a float (Math.fround), as Java holds them; the
//    alignments use upstream's own delta of 10E-4f.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray, plain } from '../../support/core.mjs';
import { plainView, recordingView, recordingViewFactory } from '../../support/controller-doubles.mjs';
import { javaDefaultPreferences } from '../../support/test-preferences.mjs';

const page = loadCore({ application: ['CoreTools.js', 'LengthUnit.js', 'UserPreferences.js'] });
const { Home, Wall, HomeController, HomePieceOfFurniture, HomeFurnitureGroup, HomeView } = page;
const { ActionType } = HomeView;

// HomeControllerTest.java:86-105 (setUp)
function setUp() {
  const preferences = javaDefaultPreferences(page);
  preferences.setFurnitureCatalogViewedInTree(true);
  const home = new Home();
  const enabled = new Map();
  const homeView = recordingView({ setEnabled: (action, value) => enabled.set(action, value) });
  const furnitureView = plainView('furniture view');
  let scale = 0.5; // PlanComponent.java:271
  const planView = recordingView({
    getScale: () => scale,
    setScale: (newScale) => { scale = newScale; },
    getPixelLength: () => 1 / scale, // PlanComponent.java:5862-5864
    getPieceOfFurnitureSizeInPlan: (piece) => [piece.getWidth(), piece.getDepth(), piece.getHeight()], // PlanComponent.java:6263-6265
  });
  const viewFactory = recordingViewFactory({
    createHomeView: () => homeView,
    createFurnitureView: () => furnitureView,
    createPlanView: () => planView,
  });
  const homeController = new HomeController(home, preferences, viewFactory);
  const furnitureController = homeController.getFurnitureController();
  const catalogController = homeController.getFurnitureCatalogController();
  const catalog = plain(preferences.getFurnitureCatalog().getCategories());

  // HomeControllerTest.java:517-523 (getAction(...).isEnabled()): a Swing action is enabled unless the controller disabled it
  // A HomePane action starts disabled (HomePane.createAction makes ControllerActions, "Creates a disabled action",
  // ControllerAction.java:38-56, ResourceAction.java:55-63), so an action the controller never set is disabled.
  // (getAction asks the controller for its view first, which creates it and gives the actions their first states: HomeControllerTest.java:518)
  const isEnabled = (action) => {
    homeController.getView();
    return enabled.get(ActionType[action]) ?? false;
  };
  // HomePane.java:335-359, 421-459, 526-539: the controller method each action calls
  const run = {
    UNDO: () => homeController.undo(),
    REDO: () => homeController.redo(),
    SELECT_ALL: () => homeController.selectAll(),
    ADD_HOME_FURNITURE: () => homeController.addHomeFurniture(),
    ADD_FURNITURE_TO_GROUP: () => homeController.addFurnitureToGroup(),
    DELETE_HOME_FURNITURE: () => furnitureController.deleteSelection(),
    GROUP_FURNITURE: () => furnitureController.groupSelectedFurniture(),
    UNGROUP_FURNITURE: () => furnitureController.ungroupSelectedFurniture(),
    ALIGN_FURNITURE_ON_TOP: () => furnitureController.alignSelectedFurnitureOnTop(),
    ALIGN_FURNITURE_ON_BOTTOM: () => furnitureController.alignSelectedFurnitureOnBottom(),
    ALIGN_FURNITURE_ON_LEFT: () => furnitureController.alignSelectedFurnitureOnLeft(),
    ALIGN_FURNITURE_ON_RIGHT: () => furnitureController.alignSelectedFurnitureOnRight(),
    DISPLAY_HOME_FURNITURE_NAME: () => furnitureController.toggleFurnitureVisibleProperty('NAME'),
    DISPLAY_HOME_FURNITURE_Y: () => furnitureController.toggleFurnitureVisibleProperty('Y'),
    DISPLAY_HOME_FURNITURE_VISIBLE: () => furnitureController.toggleFurnitureVisibleProperty('VISIBLE'),
    ZOOM_IN: () => homeController.zoomIn(),
    ZOOM_OUT: () => homeController.zoomOut(),
    VIEW_FROM_OBSERVER: () => homeController.getHomeController3D().viewFromObserver(),
  };
  // HomeControllerTest.java:508-511 (runAction)
  const runAction = (action) => {
    homeController.getView(); // as getAction does (HomeControllerTest.java:518)
    run[action]();
  };
  return { preferences, home, homeController, furnitureController, catalogController, categories: catalog, isEnabled, runAction };
}

// HomeControllerTest.java:524-540 (assertActionsEnabled)
function assertActionsEnabled(c, addActionEnabled, deleteActionEnabled, undoActionEnabled, redoActionEnabled) {
  assert.equal(c.isEnabled('ADD_HOME_FURNITURE'), addActionEnabled, 'Add action invalid state');
  assert.equal(c.isEnabled('DELETE_HOME_FURNITURE'), deleteActionEnabled, 'Delete action invalid state');
  assert.equal(c.isEnabled('UNDO'), undoActionEnabled, 'Undo action invalid state');
  assert.equal(c.isEnabled('REDO'), redoActionEnabled, 'Redo action invalid state');
}

// HomeControllerTest.java:545-552 (assertGroupActionsEnabled)
function assertGroupActionsEnabled(c, groupActionEnabled, ungroupActionEnabled) {
  assert.equal(c.isEnabled('GROUP_FURNITURE'), groupActionEnabled, 'Group action invalid state');
  assert.equal(c.isEnabled('UNGROUP_FURNITURE'), ungroupActionEnabled, 'Ungroup action invalid state');
}

// HomeControllerTest.java:557-596 (getMinX, getMaxX, getMinY, getMaxY)
const xs = (piece) => plain(piece.getPoints()).map((point) => point[0]);
const ys = (piece) => plain(piece.getPoints()).map((point) => point[1]);
const getMinX = (piece) => Math.min(...xs(piece));
const getMaxX = (piece) => Math.max(...xs(piece));
const getMinY = (piece) => Math.min(...ys(piece));
const getMaxY = (piece) => Math.max(...ys(piece));

// HomeControllerTest.java:625-633 (getSurroundingRectangle: a Rectangle2D grown to every vertex), as {x, y, width, height}
function getSurroundingRectangle(piece) {
  const minX = getMinX(piece);
  const minY = getMinY(piece);
  return { x: minX, y: minY, width: getMaxX(piece) - minX, height: getMaxY(piece) - minY };
}
// Rectangle2D.add(Rectangle2D): the union
function addRectangle(a, b) {
  const x = Math.min(a.x, b.x);
  const y = Math.min(a.y, b.y);
  return { x, y, width: Math.max(a.x + a.width, b.x + b.width) - x, height: Math.max(a.y + a.height, b.y + b.height) - y };
}
const near = (actual, expected, delta, message) => assert.ok(Math.abs(actual - expected) <= delta, `${message}: ${actual} against ${expected}`);

// HomeControllerTest.java:107-132 (testHomeFurniture)
test('testHomeFurniture', () => {
  const c = setUp();
  // 2. Select the two first pieces of furniture in catalog and add them to the table (the tree's rows 1 and 2 after the first
  // category's row 0 is expanded: the first category's first two pieces)
  const firstCategory = c.categories[0];
  c.catalogController.setSelectedFurniture(pageArray(page, plain(firstCategory.getFurniture()).slice(0, 2)));
  c.homeController.addHomeFurniture();

  // Check the table contains two pieces
  assert.equal(plain(c.home.getFurniture()).length, 2, "Table doesn't contain 2 pieces");
  //  Check the two pieces in table are selected
  assert.equal(plain(c.home.getSelectedItems()).length, 2, "Table doesn't display 2 selected pieces");

  // 3. Select the first piece in table, delete it
  c.furnitureController.setSelectedFurniture(pageArray(page, [plain(c.home.getFurniture())[0]]), true);
  c.homeController.getFurnitureController().deleteSelection();
  // Check the table contains only one piece
  assert.equal(plain(c.home.getFurniture()).length, 1, "Table doesn't contain 1 piece");
  // Check the table doesn't display any selection
  assert.equal(plain(c.home.getSelectedItems()).length, 0, "Table selection isn't empty");
});

// HomeControllerTest.java:134-199 (testHomeFurnitureUndoableActions)
test('testHomeFurnitureUndoableActions', () => {
  const c = setUp();
  // Check all actions are disabled
  assertActionsEnabled(c, false, false, false, false);

  // 2. Select the two first pieces of furniture in catalog
  c.catalogController.setSelectedFurniture(pageArray(page, plain(c.categories[0].getFurniture()).slice(0, 2)));
  // Check only Add action is enabled
  assertActionsEnabled(c, true, false, false, false);

  // 3. Add the selected furniture to the table
  c.runAction('ADD_HOME_FURNITURE');
  const furniture = plain(c.home.getFurniture());
  //  Check Add, Delete and Undo actions are enabled
  assertActionsEnabled(c, true, true, true, false);

  // 4. Select the first piece in table and delete it
  c.furnitureController.setSelectedFurniture(pageArray(page, [furniture[0]]), true);
  c.runAction('DELETE_HOME_FURNITURE');
  //  Check Add and Undo actions are enabled
  assertActionsEnabled(c, true, false, true, false);

  // 5. Undo last operation
  c.runAction('UNDO');
  // Check home contains the deleted piece
  const firstPiece = furniture[0];
  assert.equal(plain(c.home.getFurniture())[0], firstPiece, "Deleted piece isn't undeleted");
  assert.equal(plain(c.home.getSelectedItems())[0], firstPiece, "Deleted piece isn't selected");
  //  Check all actions are enabled
  assertActionsEnabled(c, true, true, true, true);

  // 6. Undo first operation
  c.runAction('UNDO');
  // Check home is empty
  assert.ok(plain(c.home.getFurniture()).length === 0, "Home furniture isn't empty");
  //  Check Add and Redo actions are enabled
  assertActionsEnabled(c, true, false, false, true);

  // 7. Redo first operation
  c.runAction('REDO');
  // Check home contains the two previously added pieces
  assert.deepEqual(plain(c.home.getFurniture()), furniture, "Home doesn't contain the two previously added pieces");
  // Check they are selected
  assert.deepEqual(plain(c.home.getSelectedItems()), furniture, 'Added pieces are selected');
  //  Check all actions are enabled
  assertActionsEnabled(c, true, true, true, true);

  // 8. Redo second operation
  c.runAction('REDO');
  // Check home contains only the second piece
  assert.equal(plain(c.home.getFurniture())[0], furniture[1], "Home doesn't contain the second piece");
  // Check selection is empty
  assert.ok(plain(c.home.getSelectedItems()).length === 0, "Selection isn't empty");
  //  Check Add and Undo actions are enabled
  assertActionsEnabled(c, true, false, true, false);
});

// HomeControllerTest.java:201-293 (testZoomAndAligment)
test('testZoomAndAligment', () => {
  const c = setUp();
  // Add the first two pieces of catalog first category to home
  const firstCategory = c.categories[0];
  const firstPiece = new HomePieceOfFurniture(plain(firstCategory.getFurniture())[0]);
  c.home.addPieceOfFurniture(firstPiece);
  const secondPiece = new HomePieceOfFurniture(plain(firstCategory.getFurniture())[1]);
  secondPiece.setAngle(15);
  c.home.addPieceOfFurniture(secondPiece);
  // Add a wall to home
  c.home.addWall(new Wall(0, 0, 100, 0, 7, c.home.getWallHeight()));

  const planController = c.homeController.getPlanController();
  const scale = planController.getScale();

  // 1. Zoom in
  c.runAction('ZOOM_IN');
  // Check scale changed
  assert.equal(planController.getScale(), scale * 1.5, 'Scale is incorrect');

  // 2. Zoom out
  c.runAction('ZOOM_OUT');
  // Check scale is back to its previous value
  assert.equal(planController.getScale(), scale, 'Scale is incorrect');

  // 3. Select all while table has focus
  c.homeController.focusedViewChanged(c.homeController.getFurnitureController().getView());
  c.runAction('SELECT_ALL');
  // Check selection contains the two pieces
  assert.deepEqual(plain(c.home.getSelectedItems()), plain(c.home.getFurniture()), "Selection doesn't contain home furniture");

  // 4. Select all while plan has focus
  c.homeController.focusedViewChanged(planController.getView());
  c.runAction('SELECT_ALL');
  // Check selection contains the two pieces, the wall and the compass
  assert.equal(plain(c.home.getSelectedItems()).length, 4, "Selection doesn't contain home objects");

  // 5. Select the first two pieces
  c.home.setSelectedItems(pageArray(page, [firstPiece, secondPiece]));
  const secondPieceX = secondPiece.getX();
  const secondPieceY = secondPiece.getY();
  // Align on bottom
  c.runAction('ALIGN_FURNITURE_ON_BOTTOM');
  // Check bottom of second piece equals bottom of first piece
  near(getMaxY(secondPiece), getMaxY(firstPiece), 10E-4, "Second piece isn't aligned on bottom of first piece");

  // 6. Align on top
  c.runAction('ALIGN_FURNITURE_ON_TOP');
  // Check bottom of second piece equals bottom of first piece
  near(getMinY(secondPiece), getMinY(firstPiece), 10E-4, "Second piece isn't aligned on top of first piece");

  // 7. Align on left
  c.runAction('ALIGN_FURNITURE_ON_LEFT');
  // Check bottom of second piece equals bottom of first piece
  near(getMinX(secondPiece), getMinX(firstPiece), 10E-4, "Second piece isn't aligned on left of first piece");

  // 8. Align on right
  c.runAction('ALIGN_FURNITURE_ON_RIGHT');
  // Check bottom of second piece equals bottom of first piece
  near(getMaxX(secondPiece), getMaxX(firstPiece), 10E-4, "Second piece isn't aligned on right of first piece");
  const alignedPieceX = secondPiece.getX();
  const alignedPieceY = secondPiece.getY();

  // 9. Undo alignments
  for (let i = 0; i < 4; i++) {
    c.runAction('UNDO');
  }
  // Check second piece is back to its place
  near(secondPiece.getX(), secondPieceX, 10E-4, 'Second piece abcissa is incorrect');
  near(secondPiece.getY(), secondPieceY, 10E-4, 'Second piece ordinate is incorrect');

  // 10. Redo alignments
  for (let i = 0; i < 4; i++) {
    c.runAction('REDO');
  }
  // Check second piece is back to its place
  near(secondPiece.getX(), alignedPieceX, 10E-4, 'Second piece abcissa is incorrect');
  near(secondPiece.getY(), alignedPieceY, 10E-4, 'Second piece ordinate is incorrect');
});

// HomeControllerTest.java:295-340 (testFurnitureVisibleProperties). Each assertFurnitureFirstRowEquals(table, values...) checks the
// first row of the table; here the column count and kinds are checked as the visible property names whose values upstream lists
// (a piece's name, its width, depth, height, y, its movable and visible flags), in the order of upstream's list.
test('testFurnitureVisibleProperties', () => {
  const c = setUp();
  // 1. Add the first piece of catalog first category to home
  const piece = new HomePieceOfFurniture(plain(c.categories[0].getFurniture())[0]);
  c.home.addPieceOfFurniture(piece);
  // Use centimeter as unit
  c.preferences.setUnit(page.LengthUnit.CENTIMETER);
  // Check displayed values in table: name, width, depth, height, visible
  assert.deepEqual(plain(c.home.getFurnitureVisiblePropertyNames()), ['NAME', 'WIDTH', 'DEPTH', 'HEIGHT', 'VISIBLE']);

  // 2. Make name property invisible
  c.runAction('DISPLAY_HOME_FURNITURE_NAME');
  // Check displayed values in table doesn't contain piece name
  assert.deepEqual(plain(c.home.getFurnitureVisiblePropertyNames()), ['WIDTH', 'DEPTH', 'HEIGHT', 'VISIBLE']);

  // 3. Make y property visible
  c.runAction('DISPLAY_HOME_FURNITURE_Y');
  // Check displayed values in table contains piece ordinate after piece depth (width, depth, height, y, visible)
  assert.deepEqual(plain(c.home.getFurnitureVisiblePropertyNames()), ['WIDTH', 'DEPTH', 'HEIGHT', 'Y', 'VISIBLE']);

  // 4. Make name property visible again
  c.runAction('DISPLAY_HOME_FURNITURE_NAME');
  // Check displayed values in table contains piece name in first position
  assert.deepEqual(plain(c.home.getFurnitureVisiblePropertyNames()), ['NAME', 'WIDTH', 'DEPTH', 'HEIGHT', 'Y', 'VISIBLE']);

  // 5. Change visible properties order and list
  c.furnitureController.setFurnitureVisiblePropertyNames(pageArray(page, ['MOVABLE', 'NAME']));
  // Check displayed values in table contains piece name and visible properties (movable, name)
  assert.deepEqual(plain(c.home.getFurnitureVisiblePropertyNames()), ['MOVABLE', 'NAME']);

  // 6. Make visible property visible
  c.runAction('DISPLAY_HOME_FURNITURE_VISIBLE');
  // Check displayed values in table contains piece visible property after movable property (movable, visible, name)
  assert.deepEqual(plain(c.home.getFurnitureVisiblePropertyNames()), ['MOVABLE', 'VISIBLE', 'NAME']);
});

// HomeControllerTest.java:342-478 (testFurnitureGroup)
test('testFurnitureGroup', () => {
  const c = setUp();
  assertGroupActionsEnabled(c, false, false);

  // 1. Add the first two pieces of catalog first category to home
  const firstCategory = c.categories[0];
  let catalogPieces = plain(firstCategory.getFurniture()).slice(0, 2);
  c.homeController.getFurnitureCatalogController().setSelectedFurniture(pageArray(page, catalogPieces));
  c.runAction('ADD_HOME_FURNITURE');
  let pieces = plain(c.home.getFurniture());
  // Check home contains two selected pieces
  assert.equal(pieces.length, 2, "Home doesn't contain 2 pieces");
  assert.equal(plain(c.home.getSelectedItems()).length, 2, "Home doesn't contain 2 selected items");
  assertGroupActionsEnabled(c, true, false);
  const piece1 = pieces[0];
  const piece2 = pieces[1];
  piece2.move(100, 100);
  piece2.setElevation(100);

  // 2. Group selected furniture
  c.runAction('GROUP_FURNITURE');
  // Check home contains one selected piece that replaced added pieces
  pieces = plain(c.home.getFurniture());
  assert.equal(pieces.length, 1, "Home doesn't contain 1 piece");
  assert.equal(plain(c.home.getSelectedItems()).length, 1, "Home doesn't contain 1 selected item");
  assert.ok(!pieces.includes(piece1), 'Home still contains first added piece');
  assert.ok(!pieces.includes(piece2), 'Home still contains scond added piece');
  assertGroupActionsEnabled(c, false, true);
  const group = pieces[0];
  assert.ok(group instanceof HomeFurnitureGroup);
  // Compare surrounding rectangles
  const piecesRectangle = addRectangle(getSurroundingRectangle(piece1), getSurroundingRectangle(piece2));
  let groupRectangle = getSurroundingRectangle(group);
  near(groupRectangle.x, piecesRectangle.x, 0.0001, 'Surrounding rectangle x is incorrect');
  near(groupRectangle.y, piecesRectangle.y, 0.0001, 'Surrounding rectangle y is incorrect');
  near(groupRectangle.width, piecesRectangle.width, 0.0001, 'Surrounding rectangle width is incorrect');
  near(groupRectangle.height, piecesRectangle.height, 0.0001, 'Surrounding rectangle height is incorrect');
  // Compare elevation and height
  assert.equal(group.getElevation(), Math.min(piece1.getElevation(), piece2.getElevation()), 'Wrong elevation');
  assert.equal(group.getHeight(),
    Math.max(piece1.getElevation() + piece1.getHeight(), piece2.getElevation() + piece2.getHeight())
    - Math.min(piece1.getElevation(), piece2.getElevation()), 'Wrong height');

  // 3. Rotate group
  const angle = Math.fround(Math.PI / 2);
  group.setAngle(angle);
  // Check pieces rotation
  assert.equal(piece1.getAngle(), angle, 'Piece angle is wrong');
  assert.equal(piece2.getAngle(), angle, 'Piece angle is wrong');
  assert.equal(group.getAngle(), angle, 'Group angle is wrong');
  // Check surrounding rectangles: the bounds of the group's rectangle turned by the angle around its center
  // (new GeneralPath(groupRectangle).createTransformedShape(AffineTransform.getRotateInstance(angle, centerX, centerY)).getBounds2D()):
  // a GeneralPath is a Path2D.Float, which stores each turned corner as a float (Math.fround below; the port computed them in doubles
  // until the pieces' points became floats, defect 156 of docs/FORK.md, and the two rectangles then differed by a float)
  const centerX = groupRectangle.x + groupRectangle.width / 2;
  const centerY = groupRectangle.y + groupRectangle.height / 2;
  const corners = [[groupRectangle.x, groupRectangle.y], [groupRectangle.x + groupRectangle.width, groupRectangle.y],
    [groupRectangle.x + groupRectangle.width, groupRectangle.y + groupRectangle.height], [groupRectangle.x, groupRectangle.y + groupRectangle.height]]
    .map(([x, y]) => [centerX + (x - centerX) * Math.cos(angle) - (y - centerY) * Math.sin(angle),
      centerY + (x - centerX) * Math.sin(angle) + (y - centerY) * Math.cos(angle)].map(Math.fround));
  const rotatedGroupRectangle = { x: Math.min(...corners.map((p) => p[0])), y: Math.min(...corners.map((p) => p[1])) };
  rotatedGroupRectangle.width = Math.max(...corners.map((p) => p[0])) - rotatedGroupRectangle.x;
  rotatedGroupRectangle.height = Math.max(...corners.map((p) => p[1])) - rotatedGroupRectangle.y;
  groupRectangle = getSurroundingRectangle(group);
  for (const key of ['x', 'y', 'width', 'height']) {
    assert.equal(Math.fround(groupRectangle[key]), Math.fround(rotatedGroupRectangle[key]), `Surrounding group rectangle is incorrect (${key})`);
  }

  const rotatedPiecesRectangle = addRectangle(getSurroundingRectangle(piece1), getSurroundingRectangle(piece2));
  near(groupRectangle.width, rotatedPiecesRectangle.width, 0.0001, 'Surrounding rectangle width for pieces is incorrect');
  near(groupRectangle.height, rotatedPiecesRectangle.height, 0.0001, 'Surrounding rectangle height for pieces is incorrect');

  // 4. Undo / Redo
  assertActionsEnabled(c, true, true, true, false);
  c.runAction('UNDO');
  pieces = plain(c.home.getFurniture());
  assert.equal(pieces.length, 2, "Home doesn't contain 2 pieces");
  assert.equal(plain(c.home.getSelectedItems()).length, 2, "Home doesn't contain 2 selected items");
  assert.ok(!pieces.includes(group), 'Home contains group');
  assertGroupActionsEnabled(c, true, false);

  assertActionsEnabled(c, true, true, true, true);
  c.runAction('REDO');
  pieces = plain(c.home.getFurniture());
  assert.equal(pieces.length, 1, "Home doesn't contain 1 piece");
  assert.equal(plain(c.home.getSelectedItems()).length, 1, "Home doesn't contain 1 selected item");
  assert.ok(pieces.includes(group), "Home doesn't contain group");
  assertGroupActionsEnabled(c, false, true);

  // 5. Add one more piece to home
  catalogPieces = [plain(firstCategory.getFurniture())[0]];
  c.homeController.getFurnitureCatalogController().setSelectedFurniture(pageArray(page, catalogPieces));
  c.runAction('ADD_HOME_FURNITURE');
  pieces = plain(c.home.getFurniture());
  // Check home contains two pieces with one selected
  assert.equal(pieces.length, 2, "Home doesn't contain 2 pieces");
  assert.equal(plain(c.home.getSelectedItems()).length, 1, "Home doesn't contain 1 selected item");
  assertGroupActionsEnabled(c, false, false);

  // 6. Group it with the other group
  const piece3 = pieces[1];
  c.home.setSelectedItems(pageArray(page, [group, piece3]));
  assert.equal(plain(c.home.getSelectedItems()).length, 2, "Home doesn't contain 2 selected items");
  assertGroupActionsEnabled(c, true, true);
  c.runAction('GROUP_FURNITURE');
  pieces = plain(c.home.getFurniture());
  assert.equal(pieces.length, 1, "Home doesn't contain 1 piece");
  assert.equal(plain(c.home.getSelectedItems()).length, 1, "Home doesn't contain 1 selected item");
  const group2 = pieces[0];
  assert.ok(group !== group2, "Home doesn't contain a different group");
  assert.deepEqual(plain(c.home.getSelectedItems()), [group2], "New group isn't selected");
  assertGroupActionsEnabled(c, false, true);

  // 7. Add a piece directly to the group
  assert.ok(c.isEnabled('ADD_FURNITURE_TO_GROUP'), 'Add to Group action invalid state');
  assert.ok(c.home.getCamera() === c.home.getTopCamera(), 'Expected top camera as default');
  c.runAction('ADD_FURNITURE_TO_GROUP');
  assert.equal(plain(group2.getFurniture()).length, 3, "Group doesn't contain 3 items");
  assert.equal(plain(c.home.getSelectedItems()).length, 1, "Selection doesn't contain one piece");
  const piece = plain(c.home.getSelectedItems())[0];
  const x = piece.getX();
  assert.ok(plain(group2.getFurniture()).includes(piece), "Selected piece isn't a child of a group");
  // Check that when exiting HomeController3D top camera state, listeners set on group children are removed
  c.runAction('VIEW_FROM_OBSERVER');
  piece.setX(x + 1);
  assert.equal(piece.getX(), x + 1, "Piece didn't move 1 unit");
  c.home.setSelectedItems(pageArray(page, [group2]));

  // 8. Ungroup furniture
  c.runAction('UNGROUP_FURNITURE');
  assertGroupActionsEnabled(c, true, true);
  pieces = plain(c.home.getFurniture());
  assert.equal(pieces.length, 3, "Home doesn't contain 3 piece");
  assert.equal(plain(c.home.getSelectedItems()).length, 3, "Home doesn't contain 3 selected item");
  assert.ok(!pieces.includes(group2), 'Home contains second group');
  assert.ok(pieces.includes(group), "Home doesn't contain group");
  c.runAction('UNGROUP_FURNITURE');
  assertGroupActionsEnabled(c, true, false);
  pieces = plain(c.home.getFurniture());
  assert.equal(pieces.length, 4, "Home doesn't contain 3 piece");
  assert.equal(plain(c.home.getSelectedItems()).length, 2, "Home doesn't contain 2 selected item");
  assert.ok(!pieces.includes(group), 'Home contains group');
});

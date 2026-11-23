/*
 * HomeFurniturePanelTest.java 16 mai 07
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

// Port of upstream's test/com/eteks/sweethome3d/junit/HomeFurniturePanelTest.java (Sweet Home 3D 7.5; the original is committed under
// tests/unit/upstream-junit/): testHomePieceOfFurniturePanel, in upstream's order, with upstream's expected values; the GPL notice
// above is the one of the Java file.
//
// What differs, and why: steps 1 to 3 read the values the HomeFurnitureController holds, which is the controller of the port as
// of upstream. Step 4 drives the Swing HomeFurniturePanel in a dialog with a robot (focus, tab keys, key strings, the spinner's
// text parsing and caret); those assertions concern Swing components and are not reproduced. What the panel does for the values,
// in upstream's own code, is called directly: the name field and the X and Y spinners show controller.getName(), getX() and getY()
// (HomeFurniturePanel.java:385-389, "ySpinnerModel.setLength(controller.getY())", and the same for the other fields), a value
// typed in the Y spinner is controller.setY(...) (HomeFurniturePanel.java:397-401) and the OK option of the dialog is
// controller.modifyFurniture() (HomeFurniturePanel.java:1542-1543). The values typed are the ones upstream types: 10020, then 12345.
// The preferences and the catalogue piece ("Bath", the first of the first category) are tests/unit/support/test-preferences.mjs;
// the Swing file content manager is the content manager double.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray, plain } from '../../support/core.mjs';
import { contentManager, recordingViewFactory } from '../../support/controller-doubles.mjs';
import { javaDefaultPreferences } from '../../support/test-preferences.mjs';

const page = loadCore({ application: ['CoreTools.js', 'LengthUnit.js', 'UserPreferences.js'] });
const { Home, HomePieceOfFurniture, HomeFurnitureController } = page;

// (int)Math.toDegrees(angle), HomeFurniturePanelTest.java:73-74
const degrees = (angle) => Math.trunc(angle * 180 / Math.PI);

// HomeFurniturePanelTest.java:160-174 (assertFurnitureControllerEquals)
function assertFurnitureControllerEquals(name, x, y, elevation, angle, width, depth, height, color, visible, modelMirrored, controller) {
  assert.equal(controller.getName(), name, 'Wrong name');
  assert.equal(controller.getX(), x, 'Wrong X');
  assert.equal(controller.getY(), y, 'Wrong Y');
  assert.equal(controller.getElevation(), elevation, 'Wrong elevation');
  assert.equal(controller.getAngleInDegrees(), angle, 'Wrong angle');
  assert.equal(controller.getWidth(), width, 'Wrong width');
  assert.equal(controller.getDepth(), depth, 'Wrong depth');
  assert.equal(controller.getHeight(), height, 'Wrong height');
  assert.equal(controller.getColor(), color, 'Wrong color');
  assert.equal(controller.getVisible(), visible, 'Wrong visibility');
  assert.equal(controller.getModelMirrored(), modelMirrored, 'Wrong model mirrored');
}

// HomeFurniturePanelTest.java:56-154 (testHomePieceOfFurniturePanel)
test('testHomePieceOfFurniturePanel', () => {
  // 1. Create default preferences for a user that uses centimeter (Locale.FRANCE: the unit is the centimeter whatever the language)
  const preferences = javaDefaultPreferences(page);
  const viewFactory = recordingViewFactory();
  const manager = contentManager();
  // Create a home and add a selected piece of furniture to it
  const home = new Home();
  const firstPiece = plain(plain(preferences.getFurnitureCatalog().getCategories())[0].getFurniture())[0];
  const piece1 = new HomePieceOfFurniture(firstPiece);
  home.addPieceOfFurniture(piece1);
  home.setSelectedItems(pageArray(page, [piece1]));

  // 2. Create a home piece of furniture panel to edit piece
  let controller = new HomeFurnitureController(home, preferences, viewFactory, manager, null);
  // Check values stored by furniture panel components are equal to the ones set
  assertFurnitureControllerEquals(piece1.getName(), piece1.getX(),
    piece1.getY(), piece1.getElevation(), degrees(piece1.getAngle()), piece1.getWidth(),
    piece1.getDepth(), piece1.getHeight(), piece1.getColor(),
    piece1.isVisible(), piece1.isModelMirrored(), controller);

  // 3. Add a second selected piece to home
  const piece2 = new HomePieceOfFurniture(firstPiece);
  home.addPieceOfFurniture(piece2);
  piece2.setX(piece1.getX());
  piece2.setY(piece1.getY() + 10);
  piece2.setElevation(piece1.getElevation() + 10);
  piece2.setWidth(piece1.getWidth());
  piece2.setDepth(piece1.getDepth() + 10);
  piece2.setHeight(piece1.getHeight() + 10);
  piece2.setColor(0xFF00FF);
  piece2.setVisible(!piece1.isVisible());
  piece2.setModelMirrored(!piece1.isModelMirrored());
  home.setSelectedItems(pageArray(page, [piece1, piece2]));
  // Check if furniture panel edits null values
  // if some furniture properties are the same
  controller = new HomeFurnitureController(home, preferences, viewFactory, manager, null);
  // Check values stored by furniture panel components are equal to the ones set
  assertFurnitureControllerEquals(piece1.getName(), piece1.getX(), null, null, degrees(piece1.getAngle()),
    piece1.getWidth(), null, null, null, null, null, controller);

  // 4. Display furniture dialog: the panel shows the controller's values
  assert.equal(controller.getName(), piece1.getName(), 'Wrong name');
  assert.equal(controller.getX(), piece1.getX(), 'Wrong X');
  assert.equal(controller.getY(), null, 'Wrong Y');
  // Test if numbers greater than 10000 are correctly handled: 10020 typed in the Y spinner (HomeFurniturePanelTest.java:125)
  controller.setY(10020);
  assert.equal(controller.getY(), 10020, 'Wrong Y');
  // 12345 typed in the Y spinner (HomeFurniturePanelTest.java:135)
  controller.setY(12345);
  assert.equal(controller.getY(), 12345, 'Y has wrong value');
  // Test auto commit fields: OK in the dialog
  controller.modifyFurniture();
  assert.equal(piece1.getY(), 12345, 'Wrong Y');
  assert.equal(piece2.getY(), 12345, 'Wrong Y');
});

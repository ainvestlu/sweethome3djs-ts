/*
 * WallPanelTest.java 29 mai 07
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

// Port of upstream's test/com/eteks/sweethome3d/junit/WallPanelTest.java (Sweet Home 3D 7.5; the original is committed under
// tests/unit/upstream-junit/): testHomePieceOfFurniturePanel (upstream's name for this wall panel test), in upstream's order, with
// upstream's expected values; the GPL notice above is the one of the Java file.
//
// What differs: step 4 reads the private field distanceToEndPointSpinner of the Swing WallPanel by reflection and sets its value.
// The spinner shows controller.getDistanceToEndPoint() (WallPanel.java:248-253) and a value set in it is
// controller.setDistanceToEndPoint(value) (WallPanel.java:261-266): that call is made directly with the value upstream sets (the
// distance shown plus 20). The preferences and the first texture of the first category ("Beige tiles") are
// tests/unit/support/test-preferences.mjs; Java's floats are doubles in the JS edition, and the distance and the cosine
// of the test are compared with upstream's own delta of 1E-5.
// The 0.1f literals of the Java are Math.fround(0.1) (a Wall now stores the float of its parameters, defect 325).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray, plain } from '../../support/core.mjs';
import { recordingViewFactory } from '../../support/controller-doubles.mjs';
import { javaDefaultPreferences } from '../../support/test-preferences.mjs';

const page = loadCore({ application: ['CoreTools.js', 'LengthUnit.js', 'UserPreferences.js'] });
const { Home, Wall, HomeTexture, WallController } = page;

// WallPanelTest.java:111-142 (assertWallControllerEquals)
function assertWallControllerEquals(xStart, yStart, xEnd, yEnd, length, thickness, height, heightAtEnd, leftColor, leftTexture, rightColor, rightTexture, wallController) {
  const distance = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1); // Point2D.distance
  assert.equal(wallController.getXStart(), xStart, 'Wrong X start');
  assert.equal(wallController.getYStart(), yStart, 'Wrong Y start');
  assert.equal(wallController.getXEnd(), xEnd, 'Wrong X end');
  assert.equal(wallController.getYEnd(), yEnd, 'Wrong Y end');
  if (wallController.getXStart() !== null && wallController.getYStart() !== null
      && wallController.getXEnd() !== null && wallController.getYEnd() !== null) {
    assert.equal(Math.fround(distance(wallController.getXStart(), wallController.getYStart(), wallController.getXEnd(), wallController.getYEnd())),
      Math.fround(length), 'Wrong length');
  } else {
    assert.equal(length, null, 'Wrong length');
  }
  assert.equal(wallController.getThickness(), thickness, 'Wrong thickness');
  assert.equal(wallController.getRectangularWallHeight(), height, 'Wrong height');
  assert.equal(wallController.getSlopingWallHeightAtEnd(), height, 'Wrong heightAtEnd');
  assert.equal(wallController.getLeftSideColor(), leftColor, 'Wrong left side color');
  if (leftTexture === null) {
    assert.equal(wallController.getLeftSideTextureController().getTexture(), leftTexture, 'Wrong left side texture');
  } else {
    assert.equal(wallController.getLeftSideTextureController().getTexture().getName(), leftTexture.getName(), 'Wrong left side texture');
  }
  assert.equal(wallController.getRightSideColor(), rightColor, 'Wrong right side color');
  if (leftTexture === null) {
    assert.equal(wallController.getRightSideTextureController().getTexture(), rightTexture, 'Wrong right side texture');
  } else {
    assert.equal(wallController.getRightSideTextureController().getTexture().getName(), rightTexture.getName(), 'Wrong right side texture');
  }
}

// WallPanelTest.java:47-105
test('testHomePieceOfFurniturePanel', () => {
  // 1. Create default preferences for a user that uses centimeter
  const preferences = javaDefaultPreferences(page);
  const viewFactory = recordingViewFactory();
  // Create a home and add a selected wall to it
  const home = new Home();
  const wall1 = new Wall(Math.fround(0.1), Math.fround(0.2), Math.fround(100.1), Math.fround(100.2), 7.5, home.getWallHeight());
  home.addWall(wall1);
  wall1.setLeftSideColor(10);
  wall1.setRightSideColor(20);
  home.setSelectedItems(pageArray(page, [wall1]));

  // 2. Create a wall panel to edit the selected wall
  let wallController = new WallController(home, preferences, viewFactory, null, null);
  // Check values stored by wall panel components are equal to the ones set
  assertWallControllerEquals(wall1.getXStart(), wall1.getYStart(),
    wall1.getXEnd(), wall1.getYEnd(),
    Math.hypot(wall1.getXEnd() - wall1.getXStart(), wall1.getYEnd() - wall1.getYStart()),
    wall1.getThickness(), home.getWallHeight(), wall1.getHeightAtEnd(),
    wall1.getLeftSideColor(), wall1.getLeftSideTexture(),
    wall1.getRightSideColor(), wall1.getRightSideTexture(), wallController);

  // 3. Modify wall right side texture with first available texture
  const firstTexture = plain(plain(preferences.getTexturesCatalog().getCategories())[0].getTextures())[0];
  wall1.setRightSideColor(null);
  wall1.setRightSideTexture(new HomeTexture(firstTexture));
  wallController = new WallController(home, preferences, viewFactory, null, null);
  assertWallControllerEquals(wall1.getXStart(), wall1.getYStart(),
    wall1.getXEnd(), wall1.getYEnd(),
    Math.hypot(wall1.getXEnd() - wall1.getXStart(), wall1.getYEnd() - wall1.getYStart()),
    wall1.getThickness(), home.getWallHeight(), wall1.getHeightAtEnd(),
    wall1.getLeftSideColor(), wall1.getLeftSideTexture(),
    null, wall1.getRightSideTexture(), wallController);

  // 4. Increase length in dialog: the distance spinner's value plus 20, as the spinner's change listener sends it
  wallController.setDistanceToEndPoint(wallController.getDistanceToEndPoint() + 20);
  // Check wall end coordinates changed accordingly
  assert.ok(Math.abs(wall1.getXEnd() + 20 * Math.fround(Math.cos(Math.PI / 4)) - wallController.getXEnd()) < 1E-5, 'Wrong X end');
  assert.ok(Math.abs(wall1.getYEnd() + 20 * Math.fround(Math.sin(Math.PI / 4)) - wallController.getYEnd()) < 1E-5, 'Wrong Y end');

  // 5. Add a second selected wall to home
  const wall2 = new Wall(Math.fround(0.1), Math.fround(0.3), Math.fround(200.1), Math.fround(200.2), 5, home.getWallHeight());
  home.addWall(wall2);
  wall2.setHeight(300);
  wall2.setLeftSideColor(10);
  wall2.setRightSideColor(50);
  home.setSelectedItems(pageArray(page, [wall1, wall2]));
  // Check if wall panel edits null values if walls thickness or colors are the same
  wallController = new WallController(home, preferences, viewFactory, null, null);
  // Check values stored by furniture panel components are equal to the ones set
  assertWallControllerEquals(Math.fround(0.1), null, null,
    null, null, null, null, null, 10, null, null, null, wallController);
});

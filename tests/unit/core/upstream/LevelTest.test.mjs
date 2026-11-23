/*
 * UserPreferences.java 20 nov. 2010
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

// Port of one scenario of upstream's test/com/eteks/sweethome3d/junit/LevelTest.java (Sweet Home 3D 7.5; the original is committed
// under tests/unit/upstream-junit/): testLevelsOrder, with upstream's expected values; the GPL notice above is the one of the Java
// file. testLevels is not ported (it drives a HomePane, a PlanComponent with robot clicks, a LevelPanel and a WallPanel, and a
// HomeFileRecorder: docs/FORK.md, "Upstream JUnit tests").
//
// What differs: upstream reads the Swing furniture table's rows. The table's rows are the home's furniture sorted with
// HomePieceOfFurniture.getFurnitureComparator(sorted property), reversed by Collections.reverseOrder when the home says descending
// (FurnitureTable.java:2840-2843, 2859-2866, 2950-2952), and its columns are
// the home's visible property names; the test reads those instead. The catalogue piece is the first of the first category of
// tests/unit/support/test-preferences.mjs' catalogue (upstream's default catalogue: "Bath").
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray, plain } from '../../support/core.mjs';
import { javaDefaultPreferences } from '../../support/test-preferences.mjs';

const page = loadCore({ application: ['CoreTools.js', 'LengthUnit.js', 'UserPreferences.js'] });
const { Home, Level, HomePieceOfFurniture } = page;

// LevelTest.java:310-345 (testLevelsOrder); the table rows (LevelTest.java:347-351, assertFurnitableTableContentEquals)
test('testLevelsOrder', () => {
  const preferences = javaDefaultPreferences(page);
  const home = new Home();
  // The furniture table (HomeController, FurnitureTable): one visible column, the level
  home.setFurnitureVisiblePropertyNames(pageArray(page, ['LEVEL']));
  assert.equal(plain(home.getFurnitureVisiblePropertyNames()).length, 1, 'Wrong number of columns');
  // Check levels order in home
  const level10 = new Level('Level 1 - 0', 0, 12, 250);
  level10.setElevationIndex(0);
  const level11 = new Level('Level 1 - 1', 0, 12, 250);
  level11.setElevationIndex(1);
  const level2 = new Level('Level 2', 262, 12, 250);
  home.addLevel(level2);
  home.addLevel(level10);
  home.addLevel(level11);
  assert.deepEqual(plain(home.getLevels()), [level10, level11, level2], 'Levels in wrong order');
  // Check levels order in furniture table
  const catalogPiece = plain(plain(preferences.getFurnitureCatalog().getCategories())[0].getFurniture())[0];
  const piece10 = new HomePieceOfFurniture(catalogPiece);
  home.setSelectedLevel(level10);
  home.addPieceOfFurniture(piece10);
  const piece11 = new HomePieceOfFurniture(catalogPiece);
  home.setSelectedLevel(level11);
  home.addPieceOfFurniture(piece11);
  const piece2 = new HomePieceOfFurniture(catalogPiece);
  home.setSelectedLevel(level2);
  home.addPieceOfFurniture(piece2);
  // The table's rows: the furniture sorted on the home's sorted property (none: the home's order), reversed if descending
  const tableRows = () => {
    const rows = plain(home.getFurniture()).slice();
    const name = home.getFurnitureSortedPropertyName();
    if (name !== null) {
      let comparator = HomePieceOfFurniture.getFurnitureComparator(name);
      if (home.isFurnitureDescendingSorted()) {
        const ascending = comparator;
        comparator = (a, b) => ascending(b, a); // Collections.reverseOrder
      }
      rows.sort(comparator);
    }
    return rows;
  };
  const assertFurnitableTableContentEquals = (...furniture) => {
    const rows = tableRows();
    for (let i = 0; i < rows.length; i++) {
      assert.equal(rows[i], furniture[i], `Wrong piece at index ${i}`);
    }
  };
  assertFurnitableTableContentEquals(piece10, piece11, piece2);
  home.setFurnitureSortedPropertyName('LEVEL');
  assertFurnitableTableContentEquals(piece10, piece11, piece2);
  home.setFurnitureDescendingSorted(true);
  assertFurnitableTableContentEquals(piece2, piece11, piece10);
});

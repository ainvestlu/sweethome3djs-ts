// Unit tests of the core's LevelController (sh3djs/src/core/viewcontroller/LevelController.ts).
// Expected values: LevelController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/LevelController.java`), cited LVC:<line>.
// Java's Float/Integer setters are public setX(value) calling the private setX(value, true): the core has one method with the boolean
// defaulting to true (LVC:204-206, 263-265), which these tests call with one argument.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, plain } from '../../support/core.mjs';
import { recorder, recordingViewFactory, testPreferences } from '../../support/controller-doubles.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
const { LevelController, Home, Level } = page;
const preferences = testPreferences(page);

/** A home with three levels: A at 0 (index 0), B at 0 (index 1), C at 250; the second one is selected. */
function setUp(selectedIndex = 1) {
  const home = new Home();
  const levels = [new Level('A', 0, 12, 250), new Level('B', 0, 12, 250), new Level('C', 250, 12, 250)];
  levels[0].setElevationIndex(0);
  levels[1].setElevationIndex(1);
  levels[2].setElevationIndex(0);
  for (const level of levels) {
    home.addLevel(level);
  }
  if (selectedIndex !== null) {
    home.setSelectedLevel(levels[selectedIndex]);
  }
  const controller = new LevelController(home, preferences, recordingViewFactory(), null);
  return { home, levels, controller };
}

test('LevelController(Home, UserPreferences, ViewFactory, UndoableEditSupport) edits the selected level and a clone of the levels (LVC:68-79, 116-143)', () => {
  const { home, levels, controller } = setUp();
  // LVC:128-134: the values of the selected level
  assert.equal(controller.getName(), 'B');
  assert.equal(controller.getViewable(), true);
  assert.equal(controller.getElevation(), 0);
  assert.equal(controller.getFloorThickness(), 12);
  assert.equal(controller.getHeight(), 250);
  assert.equal(controller.getElevationIndex(), 1);
  assert.equal(controller.getSelectedLevelIndex(), 1); // LVC:128: its index in the home's levels
  // LVC:118, 138-143: the levels are clones
  assert.deepEqual(plain(controller.getLevels()).map((level) => level.getName()), ['A', 'B', 'C']);
  assert.notEqual(controller.getLevels()[1], levels[1]);
  controller.getLevels()[1].setName('changed');
  assert.equal(levels[1].getName(), 'B');
  // LVC:119-126: no selected level
  home.setSelectedLevel(null);
  const none = new LevelController(home, preferences, recordingViewFactory(), null);
  assert.deepEqual([none.getName(), none.getElevation(), none.getFloorThickness(), none.getHeight(), none.getElevationIndex(),
    none.getSelectedLevelIndex()], [null, null, null, null, null, null]);
  assert.equal(none.getViewable(), true);
});

test('LevelController.setElevation(Float) moves the selected level to the elevation and numbers it after the levels already there (LVC:204-250)', () => {
  const { levels, controller } = setUp(0); // A: elevation 0, index 0; B: elevation 0, index 1
  const listener = recorder();
  for (const name of ['ELEVATION', 'ELEVATION_INDEX', 'LEVELS']) {
    controller.addPropertyChangeListener(name, listener);
  }
  controller.setElevation(250); // LVC:204-206 -> LVC:208-222
  const copies = controller.getLevels();
  assert.equal(controller.getElevation(), 250);
  // LVC:232-249: A leaves its place (B drops from index 1 to 0, LVC:241-244), then follows C at the new elevation: C's index 0 + 1
  assert.deepEqual(plain(copies).map((level) => [level.getName(), level.getElevation(), level.getElevationIndex()]),
    [['B', 0, 0], ['C', 250, 0], ['A', 250, 1]]); // LVC:302-312: updateLevels sorts them by elevation, then index
  assert.equal(controller.getElevationIndex(), 1); // LVC:219
  assert.deepEqual(listener.events.map((event) => event[0]), ['ELEVATION', 'ELEVATION_INDEX', 'LEVELS']);
  controller.setElevation(250); // unchanged: nothing (LVC:209)
  assert.equal(listener.events.length, 3);
  // the home's levels are untouched until the levels are modified
  assert.deepEqual(levels.map((level) => [level.getElevation(), level.getElevationIndex()]), [[0, 0], [0, 1], [250, 0]]);
});

test('LevelController.setElevationIndex(Integer) moves the selected level among those at its elevation (LVC:263-300)', () => {
  const { controller } = setUp(0); // A: index 0, B: index 1, both at elevation 0
  const listener = recorder();
  controller.addPropertyChangeListener('ELEVATION_INDEX', listener);
  controller.setElevationIndex(1); // LVC:263-265 -> LVC:267-280
  // LVC:288-299: B (signum of its index - A's: 1, and its index - the new index: 0) goes down to 0; A takes index 1
  assert.deepEqual(plain(controller.getLevels()).map((level) => [level.getName(), level.getElevationIndex()]),
    [['B', 0], ['A', 1], ['C', 0]]); // LVC:302-312: sorted again
  assert.deepEqual(listener.events, [['ELEVATION_INDEX', 0, 1]]);
  controller.setElevationIndex(1);
  assert.equal(listener.events.length, 1);
});

test('LevelController.ModifiedLevel(Level) keeps the level values and puts the name, visibility, thickness and height back on reset (LVC:560-595)', () => {
  const level = new Level('Ground', 40, 15, 260);
  level.setElevationIndex(3);
  level.setViewable(false);
  const modified = new LevelController.ModifiedLevel(level);
  assert.equal(modified.getLevel(), level); // LVC:577-579
  assert.equal(modified.getElevation(), 40); // LVC:581-583
  assert.equal(modified.getElevationIndex(), 3); // LVC:585-587
  level.setName('Other');
  level.setViewable(true);
  level.setFloorThickness(30);
  level.setHeight(300);
  level.setElevation(100);
  level.setElevationIndex(0);
  modified.reset(); // LVC:589-594: the elevation and its index are not part of the reset
  assert.deepEqual([level.getName(), level.isViewable(), level.getFloorThickness(), level.getHeight()], ['Ground', false, 15, 260]);
  assert.deepEqual([level.getElevation(), level.getElevationIndex()], [100, 0]);
  assert.deepEqual([modified.getElevation(), modified.getElevationIndex()], [40, 3]);
});

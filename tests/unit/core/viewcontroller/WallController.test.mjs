// Unit tests of the core's WallController (sh3djs/src/core/viewcontroller/WallController.ts).
// Expected values: WallController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/WallController.java`), cited WLC:<line>.
// Java's computed end points are (float) casts, which the Float setters apply (defect 381); these older tests compare within 1e-3 all the same. Java's public setLength(Float) and
// setDistanceToEndPoint(Float) call the private two-argument shapes with true (WLC:821-823, 882-884): the core has one method with
// the boolean defaulting to true, called here with one argument.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadCore, pageArray } from '../../support/core.mjs';
import { contentManager, recorder, recordingViewFactory, testPreferences } from '../../support/controller-doubles.mjs';
import { tracePreferences } from '../../support/preferences-double.mjs';
import { playScenario, readScenarios } from '../../support/wall-scenarios.mjs';
import { javaSection, withoutRuntimeNpeMessages, withUndoExceptions } from '../../support/wizard-trace.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
const { WallController, Home, Wall, BaseboardChoiceController, TextureChoiceController, HomeTexture, CatalogTexture, URLContent } = page;
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-3, `${actual} is not ${expected}`);

function preferencesWithUnit() {
  const preferences = testPreferences(page);
  preferences.setUnit(page.LengthUnit.CENTIMETER);
  // the preferences of the application always have a wall pattern: without one, two walls without a pattern throw (defect 387)
  preferences.setWallPattern(new HomeTexture(new CatalogTexture('pattern', new URLContent('test://pattern.png'), 10, 10)));
  return preferences;
}

function setUp(...walls) {
  const home = new Home();
  for (const wall of walls) {
    home.addWall(wall);
  }
  home.setSelectedItems(pageArray(page, walls));
  const factory = recordingViewFactory();
  return { home, factory, controller: new WallController(home, preferencesWithUnit(), factory, contentManager(), null) };
}

test('WallController(Home, UserPreferences, ViewFactory, ContentManager, UndoableEditSupport) edits nothing when no wall is selected (WLC:103-116, 219-253)', () => {
  const { controller } = setUp();
  assert.deepEqual([controller.getXStart(), controller.getYStart(), controller.getXEnd(), controller.getYEnd(), controller.getLength(),
    controller.getDistanceToEndPoint(), controller.getThickness(), controller.getArcExtentInDegrees()], [null, null, null, null, null, null, null, null]);
  assert.equal(controller.isEditablePoints(), false); // WLC:224
  // the lazily made sub controllers (WLC:121-180)
  assert.ok(controller.getLeftSideTextureController() instanceof TextureChoiceController);
  assert.equal(controller.getLeftSideTextureController(), controller.getLeftSideTextureController());
  assert.equal(controller.getLeftSideTextureController().getDialogTitle(), 'leftSideTextureTitle');
  assert.equal(controller.getRightSideTextureController().getDialogTitle(), 'rightSideTextureTitle');
  assert.ok(controller.getLeftSideBaseboardController() instanceof BaseboardChoiceController);
  assert.ok(controller.getRightSideBaseboardController() instanceof BaseboardChoiceController);
});

test('WallController(...) takes the points and sizes the selected walls have in common (WLC:255-299, 701-713)', () => {
  const a = new Wall(0, 0, 300, 400, 7.5, 250);
  const b = new Wall(0, 0, 100, 0, 7.5, 250);
  const single = setUp(a).controller;
  assert.deepEqual([single.getXStart(), single.getYStart(), single.getXEnd(), single.getYEnd()], [0, 0, 300, 400]);
  assert.equal(single.isEditablePoints(), true); // WLC:259
  assert.equal(single.getLength(), 500); // WLC:801-816, 867-877
  assert.equal(single.getDistanceToEndPoint(), 500);
  assert.equal(single.getArcExtentInDegrees(), 0); // WLC:713: a single straight wall
  const both = setUp(a, b).controller;
  assert.deepEqual([both.getXStart(), both.getYStart(), both.getXEnd(), both.getYEnd()], [0, 0, null, null]); // WLC:262-299
  assert.equal(both.isEditablePoints(), false);
  assert.equal(both.getLength(), null); // WLC:813-814: a null end point
  assert.equal(both.getArcExtentInDegrees(), null); // WLC:713: several walls
});

test('WallController.setLength(Float) moves the end point along the wall, and refuses a round wall (WLC:821-862)', () => {
  const { controller } = setUp(new Wall(0, 0, 300, 400, 7.5, 250));
  const listener = recorder();
  for (const name of ['LENGTH', 'X_END', 'Y_END', 'DISTANCE_TO_END_POINT']) {
    controller.addPropertyChangeListener(name, listener);
  }
  controller.setLength(1000); // WLC:849-851: the same angle: cos = 0.6, sin = 0.8 (y goes up)
  near(controller.getXEnd(), 600);
  near(controller.getYEnd(), 800);
  near(controller.getLength(), 1000);
  near(controller.getDistanceToEndPoint(), 1000); // WLC:866-877
  assert.equal(listener.events[0][0], 'LENGTH'); // WLC:840 before the end point moves
  assert.deepEqual(listener.events.map((event) => event[0]).filter((name) => name !== 'LENGTH' && name !== 'DISTANCE_TO_END_POINT'), ['X_END', 'Y_END']);
  controller.setLength(null); // WLC:856-859: no length: the end point is cleared
  assert.equal(controller.getXEnd(), null);
  assert.equal(controller.getYEnd(), null);
  // a round wall: its end point cannot be computed from the length (WLC:852-855)
  const round = setUp(new Wall(0, 0, 300, 400, 7.5, 250)).controller;
  round.setArcExtentInDegrees(45);
  assert.throws(() => round.setLength(1000), (error) => /Computing end point of a round wall from its length not supported/.test(String(error.message)));
});

test('WallController.setDistanceToEndPoint(Float) moves the end point along the straight line from the start, even for a round wall (WLC:882-911)', () => {
  const { controller } = setUp(new Wall(0, 0, 300, 400, 7.5, 250));
  controller.setDistanceToEndPoint(250); // WLC:902-904
  near(controller.getXEnd(), 150);
  near(controller.getYEnd(), 200);
  near(controller.getDistanceToEndPoint(), 250);
  near(controller.getLength(), 250); // WLC:766: the length follows the end point
  controller.setDistanceToEndPoint(null); // WLC:905-908
  assert.equal(controller.getXEnd(), null);
  assert.equal(controller.getYEnd(), null);
  const round = setUp(new Wall(0, 0, 300, 400, 7.5, 250)).controller;
  round.setArcExtentInDegrees(45);
  round.setDistanceToEndPoint(1000); // no refusal here: the Java has no such branch
  near(round.getDistanceToEndPoint(), 1000);
  near(round.getXEnd(), 600);
});

test('WallController.ModifiedWall(Wall) keeps the wall values for the modification and its undo (WLC:1810-1906)', () => {
  const wall = new Wall(1, 2, 301, 402, 7.5, 250);
  wall.setLeftSideColor(0xFF0000);
  wall.setRightSideColor(0x00FF00);
  wall.setTopColor(0x0000FF);
  wall.setHeightAtEnd(300);
  wall.setArcExtent(0.5);
  wall.setLeftSideShininess(0.25);
  wall.setRightSideShininess(0.75);
  wall.setLeftSideTexture(new HomeTexture(new CatalogTexture('Oak', new URLContent('test://oak.png'), 10, 10)));
  const modified = new WallController.ModifiedWall(wall);
  assert.equal(modified.getWall(), wall); // WLC:1832-1834
  assert.deepEqual([modified.getXStart(), modified.getYStart(), modified.getXEnd(), modified.getYEnd()], [1, 2, 301, 402]); // WLC:1812-1815
  assert.deepEqual([modified.getHeight(), modified.getHeightAtEnd(), modified.getThickness(), modified.getArcExtent()], [250, 300, 7.5, 0.5]);
  assert.deepEqual([modified.getLeftSideColor(), modified.getRightSideColor(), modified.getTopColor()], [0xFF0000, 0x00FF00, 0x0000FF]);
  assert.deepEqual([modified.getLeftSideShininess(), modified.getRightSideShininess()], [0.25, 0.75]);
  assert.equal(modified.getLeftSideTexture(), wall.getLeftSideTexture());
  assert.equal(modified.getRightSideTexture(), null);
  assert.equal(modified.getLeftSideBaseboard(), null);
  assert.equal(modified.getRightSideBaseboard(), null);
  assert.equal(modified.getPattern(), wall.getPattern());
  wall.setLeftSideColor(0x123456); // the kept values are a snapshot
  wall.setThickness(20);
  assert.equal(modified.getLeftSideColor(), 0xFF0000);
  assert.equal(modified.getThickness(), 7.5);
});

// The scenarios of tests/unit/fixtures/wall-controller/scenarios.txt, played on the core and compared line by line with what the bb90e71
// WallController prints under OpenJDK 21 (java-output.txt; tests/unit/support/wall-scenarios.mjs describes the commands).
const scenarios = readScenarios(fs.readFileSync(new URL('../../fixtures/wall-controller/scenarios.txt', import.meta.url), 'utf8'));
for (const { name, commands } of scenarios) {
  test(`${name} (printed by OpenJDK 21)`, () => {
    // the core's UnsupportedOperationException is a bridge without __classes: the tracer names it by its constructor
    const core = withUndoExceptions(playScenario(page, commands, (t) => tracePreferences(page, t)))
      .map((line) => line.replace(/^X UnsupportedOperationException: /, 'X java.lang.UnsupportedOperationException: '));
    assert.deepEqual(...withoutRuntimeNpeMessages(core, javaSection(name, 'wall-controller')));
  });
}

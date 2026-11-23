// Unit tests of the core's Level constructor with an id (sh3djs/src/core/model/Level.ts).
// Expected values: Level.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/Level.java`), cited LV:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';

const { Level } = loadCore();

test('Level(String, String, float, float, float) keeps the id, the name and the three sizes, visible and viewable', () => {
  // LV:68-77 stores name, elevation, floorThickness, height; visible and viewable true, elevationIndex -1
  const level = new Level('lv-1', 'Ground floor', 0, 12, 250);
  assert.equal(level.getId(), 'lv-1');
  assert.equal(level.getName(), 'Ground floor'); // LV:93
  assert.equal(level.getElevation(), 0); // LV:113
  assert.equal(level.getFloorThickness(), 12); // LV:132
  assert.equal(level.getHeight(), 250); // LV:151
  assert.equal(level.isVisible(), true); // LV:188
  assert.equal(level.isViewable(), true); // LV:207
  assert.equal(level.isViewableAndVisible(), true); // LV:227
  assert.equal(level.getElevationIndex(), -1); // LV:235
  assert.equal(level.getBackgroundImage(), null); // LV:170, never set
  const upper = new Level('lv-2', 'First floor', 262, 10, 240);
  assert.equal(upper.getElevation(), 262);
  assert.equal(upper.getFloorThickness(), 10);
  assert.equal(upper.getHeight(), 240);
});

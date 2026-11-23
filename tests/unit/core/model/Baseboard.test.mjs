// Unit tests of the core's Baseboard constructor (sh3djs/src/core/model/Baseboard.ts).
// Expected values: Baseboard.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/Baseboard.java`), cited BB:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';

const { Baseboard } = loadCore();

test('Baseboard(float, float, Integer, HomeTexture) stores what the Java public constructor passes on, thickness and height crossed', () => {
  // BB:47-49: the public constructor is (thickness, height, ...) but calls this(height, thickness, color, texture, true), and the
  // private constructor (BB:51-59) is (thickness, height, ...): upstream's own argument order, so the first argument ends as the
  // height and the second as the thickness. The conversion keeps it (BB:51-55: height = height, thickness = thickness of the private signature)
  const baseboard = new Baseboard(1, 2, 0xFF00FF00, null);
  assert.equal(baseboard.getThickness(), 2); // BB:76-78, the second argument
  assert.equal(baseboard.getHeight(), 1); // BB:83-85, the first argument
  assert.equal(baseboard.getColor(), 0xFF00FF00); // BB:90-92
  assert.equal(baseboard.getTexture(), null); // BB:97-99
  const noColor = new Baseboard(3, 4, null, null);
  assert.equal(noColor.getColor(), null);
  assert.equal(noColor.getThickness(), 4);
  assert.equal(noColor.getHeight(), 3);
});

test('Baseboard.getInstance keeps the thickness and the height in the order it is given', () => {
  // BB:65-68 builds with the private constructor (thickness, height) directly: no crossing there
  const baseboard = Baseboard.getInstance(1, 2, null, null);
  assert.equal(baseboard.getThickness(), 1);
  assert.equal(baseboard.getHeight(), 2);
});

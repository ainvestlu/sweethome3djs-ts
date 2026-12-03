// Unit tests of the core's LightSource constructors (sh3djs/src/core/model/LightSource.ts).
// Expected values: LightSource.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/LightSource.java`), cited LS:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';

const { LightSource } = loadCore();

test('LightSource(3 floats, int) has no diameter', () => {
  // LS:40-42: this(x, y, z, color, null); LS:48-54 stores the values
  const source = new LightSource(0.25, 0.5, 0.75, 0xFFFFFF);
  assert.equal(source.getX(), 0.25); // LS:59
  assert.equal(source.getY(), 0.5); // LS:66
  assert.equal(source.getZ(), 0.75); // LS:73
  assert.equal(source.getColor(), 0xFFFFFF); // LS:80
  assert.equal(source.getDiameter(), null); // LS:88
});

test('LightSource(3 floats, int, Float) keeps the diameter', () => {
  // LS:48-54
  const source = new LightSource(0.25, 0.5, 0.75, 0xFF8800, 12.5);
  assert.deepEqual([source.getX(), source.getY(), source.getZ()], [0.25, 0.5, 0.75]);
  assert.equal(source.getColor(), 0xFF8800);
  assert.equal(source.getDiameter(), 12.5);
});

test('LightSource(3 floats, int, Float) keeps a null diameter', () => {
  // LS:48-54: the Float diameter may be null, as LS:41 passes it
  const source = new LightSource(0.25, 0.5, 0.75, 0xFF8800, null);
  assert.deepEqual([source.getX(), source.getY(), source.getZ(), source.getColor()], [0.25, 0.5, 0.75, 0xFF8800]);
  assert.equal(source.getDiameter(), null); // LS:88
});

test('both constructors take the floats of the doubles given as position and diameter (LS:40-54, defect 404)', () => {
  // LS:40 and :48 `float x, y, z`, LS:48 `Float diameter`: a double that is not a float (0.3, 94.4, 1/3, 1e-7) is its float (LS:49-53 store it)
  const f = Math.fround;
  const four = new LightSource(0.3, 94.4, 1 / 3, 0xFFFFFF);
  assert.deepEqual([four.getX(), four.getY(), four.getZ(), four.getDiameter()], [f(0.3), f(94.4), f(1 / 3), null]);
  const five = new LightSource(1e-7, -0.7, 94.4, 0xFF0000, 0.3);
  assert.deepEqual([five.getX(), five.getY(), five.getZ(), five.getDiameter()], [f(1e-7), f(-0.7), f(94.4), f(0.3)]);
  assert.equal(new LightSource(0, 0, 0, 0, null).getDiameter(), null);
});

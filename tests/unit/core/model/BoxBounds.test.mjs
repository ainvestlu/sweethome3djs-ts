// Unit tests of the core's BoxBounds (sh3djs/src/core/model/BoxBounds.ts): its constructor and getters, equals and hashCode.
// Expected values: BoxBounds.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/BoxBounds.java`), cited BX:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';
import { javaValues } from '../../support/wizard-trace.mjs';

const { BoxBounds } = loadCore();

test('BoxBounds(6 floats) keeps the lower and upper corners in the order x, y, z', () => {
  // BX:42-50 stores (xLower, yLower, zLower, xUpper, yUpper, zUpper) as given
  const bounds = new BoxBounds(1, 2, 3, 4, 5, 6);
  assert.equal(bounds.getXLower(), 1); // BX:55
  assert.equal(bounds.getYLower(), 2); // BX:62
  assert.equal(bounds.getZLower(), 3); // BX:69
  assert.equal(bounds.getXUpper(), 4); // BX:76
  assert.equal(bounds.getYUpper(), 5); // BX:83
  assert.equal(bounds.getZUpper(), 6); // BX:90
  // equal bounds have the same values (BX:98)
  assert.equal(bounds.equals(new BoxBounds(1, 2, 3, 4, 5, 6)), true);
  assert.equal(bounds.equals(new BoxBounds(1, 2, 3, 4, 5, 7)), false);
});

test('hashCode() is the int of BX:116-122: Float.floatToIntBits of each coordinate, summed in int arithmetic (defect 19)', () => {
  // BX:116-122: hashCode = floatToIntBits(xLower) + floatToIntBits(yLower) + floatToIntBits(zLower);
  //             hashCode += 31 * (floatToIntBits(xUpper) + floatToIntBits(yUpper) + floatToIntBits(zUpper)).
  // java.lang.Float.floatToIntBits returns the IEEE 754 single bits as a signed int (NaN collapsed to 0x7fc00000), and Java's
  // int + and * wrap at 32 bits. Expected values: printed by BoxBounds.java at bb90e71, compiled and run with OpenJDK 21.
  assert.equal(new BoxBounds(1, 2, 3, 4, 5, 6).hashCode(), 970981376);
  assert.equal(new BoxBounds(-1, -2.5, 0, 0.1, 100, -0).hashCode(), -1851470637);
  assert.equal(new BoxBounds(0, 0, 0, 0, 0, 0).hashCode(), 0);
  assert.equal(new BoxBounds(NaN, 0, 0, 0, 0, 0).hashCode(), 2143289344); // 0x7fc00000
  assert.equal(new BoxBounds(-0, 0, 0, 0, 0, 0).hashCode(), -2147483648); // 0x80000000
  assert.equal(new BoxBounds(-1e30, 3e38, -0.5, 1e-40, Infinity, -Infinity).hashCode(), -1865587154);
});

test('equals(Object) is true only for bounds with the same six coordinates (BX:98-109)', () => {
  const bounds = new BoxBounds(1, 2, 3, 4, 5, 6);
  // BX:99: an object that is not a BoxBounds, null included (instanceof is false for null)
  assert.equal(bounds.equals(null), false);
  assert.equal(bounds.equals('bounds'), false);
  assert.equal(bounds.equals(bounds), true);
  // BX:101-106: each coordinate counts
  assert.equal(bounds.equals(new BoxBounds(9, 2, 3, 4, 5, 6)), false);
  assert.equal(bounds.equals(new BoxBounds(1, 9, 3, 4, 5, 6)), false);
  assert.equal(bounds.equals(new BoxBounds(1, 2, 9, 4, 5, 6)), false);
  assert.equal(bounds.equals(new BoxBounds(1, 2, 3, 9, 5, 6)), false);
  assert.equal(bounds.equals(new BoxBounds(1, 2, 3, 4, 9, 6)), false);
  assert.equal(bounds.equals(new BoxBounds(1, 2, 3, 4, 5, 9)), false);
  // float == : -0 equals 0, NaN equals nothing (Java prints true and false for these two)
  assert.equal(new BoxBounds(0, 0, 0, 0, 0, 0).equals(new BoxBounds(-0, 0, 0, 0, 0, 0)), true);
  assert.equal(new BoxBounds(NaN, 0, 0, 0, 0, 0).equals(new BoxBounds(NaN, 0, 0, 0, 0, 0)), false);
});

test('the constructor takes the floats of the doubles given (BX:42-49, defect 405)', () => {
  // BX:42-43 `float xLower ... zUpper`: a double that is not a float (0.3, 94.4, 1/3, 1e-7) is its float (BX:44-49 store it)
  const f = Math.fround;
  const doubles = new BoxBounds(0.3, 94.4, 1 / 3, 1e-7, -0.7, 123.4);
  assert.deepEqual([doubles.getXLower(), doubles.getYLower(), doubles.getZLower(), doubles.getXUpper(), doubles.getYUpper(), doubles.getZUpper()],
    [f(0.3), f(94.4), f(1 / 3), f(1e-7), f(-0.7), f(123.4)]);
  // the bounds of the float twin are equal (BX:98-107 compares with ==) and hash alike (BX:115-122)
  const floats = new BoxBounds(f(0.3), f(94.4), f(1 / 3), f(1e-7), f(-0.7), f(123.4));
  assert.equal(doubles.equals(floats), true);
  assert.equal(doubles.hashCode(), floats.hashCode());
  // ... and as the bb90e71 class prints it for the float literals (printed by OpenJDK 21, tests/unit/fixtures/model-float/java-output.txt)
  const [javaHash] = javaValues('BoxBounds hash of the floats of 0.3 94.4 1/3 1e-7 -0.7 123.4', 'model-float');
  assert.equal(doubles.hashCode(), javaHash);
  assert.equal(floats.hashCode(), javaHash);
});

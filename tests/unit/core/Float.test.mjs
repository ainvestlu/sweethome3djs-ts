// Unit tests of the java.lang.Float bridge of the page, sh3djs/src/core.js ("Various classes of OpenJDK 8 translated to Javascript").
// Expected values: java.lang.Float.floatToIntBits(float), as core.js:26 says it translates it: "Returns a representation of the
// specified floating-point value according to the IEEE 754 floating-point "single format" bit layout": bit 31 the sign, bits 30-23
// the exponent, bits 22-0 the significand, read as a Java int (signed); "If the argument is NaN, the result is 0x7fc00000". The
// argument is a Java float: a JavaScript number is rounded to the nearest float first, as Java's (float) cast does.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const { Float } = loadCore();

test('Float.floatToIntBits gives the single-format bits as a signed int (java.lang.Float.floatToIntBits)', () => {
  assert.equal(Float.floatToIntBits(0), 0);
  assert.equal(Float.floatToIntBits(1), 0x3f800000); // sign 0, exponent 127, significand 0
  assert.equal(Float.floatToIntBits(-1), 0xbf800000 | 0); // the sign bit makes a negative int: -1082130432
  assert.equal(Float.floatToIntBits(-0), 0x80000000 | 0); // -0 keeps its sign bit: -2147483648
  assert.equal(Float.floatToIntBits(0.1), 0x3dcccccd); // 0.1 rounded to the nearest float
  assert.equal(Float.floatToIntBits(Infinity), 0x7f800000);
  assert.equal(Float.floatToIntBits(-Infinity), 0xff800000 | 0);
  assert.equal(Float.floatToIntBits(1.4e-45), 1); // Float.MIN_VALUE, the smallest subnormal
  assert.equal(Float.floatToIntBits(3.4028235e38), 0x7f7fffff); // Float.MAX_VALUE
  // beyond the float range: (float) 1e39 is Infinity, (float) 1e-46 is 0
  assert.equal(Float.floatToIntBits(1e39), 0x7f800000);
  assert.equal(Float.floatToIntBits(1e-46), 0);
});

test('Float.floatToIntBits collapses every NaN to 0x7fc00000 (java.lang.Float.floatToIntBits)', () => {
  assert.equal(Float.floatToIntBits(NaN), 0x7fc00000);
  // a NaN carrying another payload (the float of bits 0x7f800001, Float.intBitsToFloat in Java)
  const otherNaN = new Float32Array(new Int32Array([0x7f800001]).buffer)[0];
  assert.ok(Number.isNaN(otherNaN));
  assert.equal(Float.floatToIntBits(otherNaN), 0x7fc00000);
  assert.equal(Float.floatToIntBits(-NaN), 0x7fc00000);
});

test('Float.compare orders floats as Java: -1, 0 or 1, -0 before 0, NaN after everything and equal to itself (java.lang.Float.compare)', () => {
  // printed by OpenJDK 21: Float.compare of each pair
  assert.deepEqual([Float.compare(1, 2), Float.compare(2, 1), Float.compare(1, 1), Float.compare(45, 10)], [-1, 1, 0, 1]);
  assert.deepEqual([Float.compare(0, -0), Float.compare(-0, 0)], [1, -1]);
  assert.deepEqual([Float.compare(NaN, 1), Float.compare(1, NaN), Float.compare(NaN, NaN), Float.compare(Infinity, NaN)], [1, -1, 0, -1]);
  assert.equal(Float.compare(-Infinity, -3.4028235e38), -1);
  // the arguments are Java floats: two numbers of the same float are equal, (float) 0.1 and (float) 0.1000000001
  assert.equal(Float.compare(0.1, 0.1000000001), 0);
});

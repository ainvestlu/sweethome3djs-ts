// Unit tests of the java.lang.Math bridges of the page, sh3djs/src/bridges/: Angles.toRadians and Angles.toDegrees, the Rounding functions,
// and the browser's own Math.sign, which stands for java.lang.Math.signum (the same results, below). Expected values: java.lang.Math.signum(float) and signum(double), whose
// Javadoc reads "Returns the signum function of the argument; zero if the argument is zero, 1.0f if the argument is greater than
// zero, -1.0f if the argument is less than zero. If the argument is NaN, then the result is NaN. If the argument is positive zero or
// negative zero, then the result is the same as the argument"; printed by OpenJDK 21 (Math.signum of 2.5f, -0.1f, 0f, -0f, Float.NaN,
// the infinities, Float.MIN_VALUE, -Float.MIN_VALUE, Float.MAX_VALUE: 1.0 -1.0 0.0 -0.0 NaN 1.0 -1.0 1.0 -1.0 1.0; of 1e300, -1e-300,
// Double.MIN_VALUE: 1.0 -1.0 1.0). java.lang.Math.toRadians(double) and toDegrees(double) of OpenJDK 21 multiply by the constants
// DEGREES_TO_RADIANS = 0.017453292519943295 and RADIANS_TO_DEGREES = 57.29577951308232; their values below are printed by OpenJDK 21
// (System.out.println(Math.toRadians(x)), the shortest decimal that reads back as the same double).
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { loadCore } from '../support/core.mjs';

const page = loadCore();
// The page's own Math (a builtin of its realm, not a property of the context object)
const PageMath = vm.runInContext('Math', page);
const { Angles, Rounding } = page;

/** The double of 16 hex digits (Double.longBitsToDouble). */
function doubleOfBits(hex) {
  const view = new DataView(new ArrayBuffer(8));
  view.setBigUint64(0, BigInt(`0x${hex}`));
  return view.getFloat64(0);
}

test('Math.sign gives what java.lang.Math.signum gives, for 24 values and the bits of its answer (signum.txt, printed by OpenJDK 21)', () => {
  // -0, 0, NaN, the infinities, +-Float.MIN_VALUE, +-Float.MAX_VALUE, +-Double.MIN_VALUE, +-Double.MAX_VALUE and others, as bits: Object.is would miss neither the zero's sign nor a NaN
  const lines = readFileSync(new URL('../fixtures/math/signum.txt', import.meta.url), 'utf8').split('\n').filter((line) => line !== '' && !line.startsWith('#'));
  assert.equal(lines.length, 24);
  const differing = lines.map((line) => line.split(' ')).filter(([value, java]) => !Object.is(PageMath.sign(doubleOfBits(value)), doubleOfBits(java)));
  assert.deepEqual(differing, []);
});

test('Math.sign is 1 above zero and -1 below, whatever the magnitude (Math.sign for java.lang.Math.signum)', () => {
  const signum = PageMath.sign;
  assert.equal(signum(2.5), 1);
  assert.equal(signum(-0.1), -1);
  assert.equal(signum(Infinity), 1);
  assert.equal(signum(-Infinity), -1);
  assert.equal(signum(1.4e-45), 1); // Float.MIN_VALUE
  assert.equal(signum(-1.4e-45), -1);
  assert.equal(signum(3.4028235e38), 1); // Float.MAX_VALUE
  assert.equal(signum(1e300), 1);
  assert.equal(signum(-1e-300), -1);
  assert.equal(signum(5e-324), 1); // Double.MIN_VALUE
});

test('Math.sign returns zero, negative zero and NaN as they are (Math.sign for java.lang.Math.signum)', () => {
  const signum = PageMath.sign;
  assert.ok(Object.is(signum(0), 0));
  assert.ok(Object.is(signum(-0), -0));
  assert.ok(Number.isNaN(signum(NaN)));
});

test('Angles.toRadians multiplies by Java\'s DEGREES_TO_RADIANS (java.lang.Math.toRadians, defect 59)', () => {
  const { toRadians } = Angles;
  const cases = [[51.46666717529297, 0.8982627972369519], [1, 0.017453292519943295], [10, 0.17453292519943295],
    [30, 0.5235987755982988], [45, 0.7853981633974483], [90, 1.5707963267948966], [180, 3.141592653589793],
    [-171.73333740234375, -2.9973121731092243], [0.5, 0.008726646259971648], [33.3, 0.5811946409141117],
    [123.456, 2.1547136813421197], [1e-300, 1.7453292519943295e-302], [7, 0.12217304763960307]];
  for (const [degrees, radians] of cases) {
    assert.equal(toRadians(degrees), radians, String(degrees));
  }
});

test('Angles.toDegrees multiplies by Java\'s RADIANS_TO_DEGREES (java.lang.Math.toDegrees, defect 60)', () => {
  const { toDegrees } = Angles;
  const cases = [[0.8982627972369519, 51.46666717529297], [1, 57.29577951308232], [0.5, 28.64788975654116],
    [Math.PI, 180], [Math.PI / 6, 29.999999999999996], [2.5, 143.2394487827058], [1e300, 5.729577951308233e301],
    [0.1, 5.729577951308233], [3, 171.88733853924697]];
  for (const [radians, degrees] of cases) {
    assert.equal(toDegrees(radians), degrees, String(radians));
  }
});

test('Rounding.roundToInt rounds ties up, saturates at the int range and gives 0 for NaN (java.lang.Math.round(float), defect 294)', () => {
  const { roundToInt } = Rounding;
  // printed by OpenJDK 21: Math.round(float) of 0.5f, -0.5f, 1.5f, 2.5f, -1.5f, -2.5f, 0.49999997f, -0.49999997f, 8388609f, 16777216f,
  // 2147483520f, 2147483648f, -2147483648f, -2147483904f, 3e9f, -3e9f, Float.MAX_VALUE, -Float.MAX_VALUE, NaN, the infinities, -0f, 1e-30f
  const cases = [[0.5, 1], [-0.5, 0], [1.5, 2], [2.5, 3], [-1.5, -1], [-2.5, -2], [Math.fround(0.49999997), 0], [Math.fround(-0.49999997), 0],
    [8388609, 8388609], [16777216, 16777216], [2147483520, 2147483520], [2147483648, 2147483647], [-2147483648, -2147483648],
    [-2147483904, -2147483648], [3e9, 2147483647], [-3e9, -2147483648], [3.4028234663852886e38, 2147483647],
    [-3.4028234663852886e38, -2147483648], [NaN, 0], [Infinity, 2147483647], [-Infinity, -2147483648], [-0, 0], [1e-30, 0]];
  for (const [value, expected] of cases) {
    assert.ok(Object.is(roundToInt(value), expected), `${value}: ${roundToInt(value)}, Java ${expected}`);
  }
});

test('Rounding.roundToLong rounds ties up, saturates at the long range and gives 0 for NaN, as an exact BigInt (java.lang.Math.round(double), defect 500)', () => {
  const { roundToLong } = Rounding;
  // printed by OpenJDK 21 (System.out.println(Math.round(d)) of each double, then (Long.MAX_VALUE + 360) % 360, (Long.MIN_VALUE + 360) % 360 and Long.MIN_VALUE % 360):
  // 1 0 2 3 -1 -2 0 0 4503599627370496 4503599627370497 9007199254740992 9223372036854774784 9223372036854775807 -9223372036854775808 -9223372036854775808 9223372036854775807
  // -9223372036854775808 0 9223372036854775807 -9223372036854775808 0 0, and -9 -8 -8
  const cases = [[0.5, '1'], [-0.5, '0'], [1.5, '2'], [2.5, '3'], [-1.5, '-1'], [-2.5, '-2'], [0.49999999999999994, '0'], [-0.49999999999999994, '0'], [4503599627370495.5, '4503599627370496'],
    [4503599627370497, '4503599627370497'], [9007199254740992, '9007199254740992'], [9.223372036854775e18, '9223372036854774784'], [9.223372036854776e18, '9223372036854775807'],
    [-9.223372036854776e18, '-9223372036854775808'], [-9.223372036854778e18, '-9223372036854775808'], [1e300, '9223372036854775807'], [-1e300, '-9223372036854775808'], [NaN, '0'],
    [Infinity, '9223372036854775807'], [-Infinity, '-9223372036854775808'], [-0, '0'], [1e-300, '0']];
  for (const [value, expected] of cases) {
    assert.equal(String(roundToLong(value)), expected, String(value));
  }
  // Java's long sum wraps (BigInt.asIntN(64, ...)) and its remainder truncates (%), as the callers use them
  const { BigInt } = vm.runInContext('({ BigInt })', loadCore());
  assert.equal(String(BigInt.asIntN(64, roundToLong(1e300) + BigInt(360)) % BigInt(360)), '-9');
  assert.equal(String(BigInt.asIntN(64, roundToLong(-1e300) + BigInt(360)) % BigInt(360)), '-8');
  assert.equal(String(roundToLong(-1e300) % BigInt(360)), '-8');
});

test('Rounding.roundToLongAsInt keeps the low 32 bits of the long Math.round(double), as (int)Math.round(d) does (defect 500)', () => {
  const { roundToLongAsInt } = Rounding;
  // printed by OpenJDK 21 (System.out.println((int)Math.round(d)) of each double): 1 0 3 -2 2147483647 -2147483648 0 1 -1 -1024 -1 0 0 -1 0 0 -1 0 180 -179
  const cases = [[0.5, 1], [-0.5, 0], [2.5, 3], [-2.5, -2], [2147483647, 2147483647], [2147483648, -2147483648], [4294967296, 0], [4294967297, 1],
    [-4294967297, -1], [9.223372036854775e18, -1024], [9.223372036854776e18, -1], [-9.223372036854776e18, 0], [-9.223372036854778e18, 0],
    [1e300, -1], [-1e300, 0], [NaN, 0], [Infinity, -1], [-Infinity, 0], [180, 180], [-179.5, -179]];
  for (const [value, expected] of cases) {
    assert.ok(Object.is(roundToLongAsInt(value), expected), `${value}: ${roundToLongAsInt(value)}, Java ${expected}`);
  }
});

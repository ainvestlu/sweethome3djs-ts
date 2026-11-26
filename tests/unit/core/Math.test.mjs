// Unit tests of the java.lang.Math bridge of the page, sh3djs/src/core.js: Math.signum, which the browser's Math lacks under the
// core's ES5 target. Expected values: java.lang.Math.signum(float) and signum(double), whose Javadoc reads "Returns the signum
// function of the argument; zero if the argument is zero, 1.0f if the argument is greater than zero, -1.0f if the argument is less
// than zero. If the argument is NaN, then the result is NaN. If the argument is positive zero or negative zero, then the result is
// the same as the argument"; printed by OpenJDK 21 (Math.signum of 2.5f, -0.1f, 0f, -0f, Float.NaN, the infinities,
// Float.MIN_VALUE, -Float.MIN_VALUE, Float.MAX_VALUE: 1.0 -1.0 0.0 -0.0 NaN 1.0 -1.0 1.0 -1.0 1.0; of 1e300, -1e-300,
// Double.MIN_VALUE: 1.0 -1.0 1.0).
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore } from '../support/core.mjs';

// The page's own Math (a builtin of its realm, not a property of the context object)
const PageMath = vm.runInContext('Math', loadCore());

test('Math.signum is 1 above zero and -1 below, whatever the magnitude (java.lang.Math.signum)', () => {
  const { signum } = PageMath;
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

test('Math.signum returns zero, negative zero and NaN as they are (java.lang.Math.signum)', () => {
  const { signum } = PageMath;
  assert.ok(Object.is(signum(0), 0));
  assert.ok(Object.is(signum(-0), -0));
  assert.ok(Number.isNaN(signum(NaN)));
});

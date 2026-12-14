// The number bridges are plain globals of the page (page-code wave, plan 3, ruling P3-A, Task 4): Floats, Doubles, Ints, Longs, Currency, Rounding and Angles, made by
// sh3djs/src/bridges/*.ts, and FloatPaths, made by sh3djs/src/core/lib/geom/FloatPaths.ts. The Java-style names they had in src/core.js are gone, so are the patches of
// the browser's Math, and so is whatever a bridge keeps private.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore } from '../support/core.mjs';

const page = loadCore();
const read = (name) => Reflect.get(page, name);

test('the number bridges are globals of the page', () => {
  for (const name of ['Floats', 'Doubles', 'Ints', 'Longs', 'Currency', 'Rounding', 'Angles', 'FloatPaths']) {
    assert.equal(typeof read(name), 'object', name);
  }
  assert.deepEqual(['floatToIntBits', 'compare', 'equals', 'toString', 'parseFloat', 'copyOf', 'copyOf2D', 'toFloatArray', 'toFloatArray2D', 'unbox']
    .filter((member) => typeof read('Floats')[member] !== 'function'), []);
  assert.deepEqual(['compare', 'parseDouble'].filter((member) => typeof read('Doubles')[member] !== 'function'), []);
  assert.deepEqual(['parseInRange', 'parseInt', 'unbox'].filter((member) => typeof read('Ints')[member] !== 'function'), []);
  assert.deepEqual(['parseLong', 'parseLongToInt'].filter((member) => typeof read('Longs')[member] !== 'function'), []);
  assert.deepEqual(['roundToInt', 'roundToLong', 'roundToLongAsInt'].filter((member) => typeof read('Rounding')[member] !== 'function'), []);
  assert.deepEqual(['toDegrees', 'toRadians'].filter((member) => typeof read('Angles')[member] !== 'function'), []);
  assert.deepEqual(['transformed', 'rectangle', 'ellipse', 'spanningRectangle', 'createTransformedShape'].filter((member) => typeof read('FloatPaths')[member] !== 'function'), []);
  assert.equal(typeof read('Currency').getInstance, 'function');
});

test('Float, Double, Integer, Long, parseJavaInteger, Path2DFloat and the patches of Math no longer exist, and nothing private of a bridge is a global', () => {
  for (const name of ['Float', 'Double', 'Integer', 'Long', 'parseJavaInteger', 'Path2DFloat']) {
    assert.equal(read(name), undefined, name);
  }
  const pageMath = vm.runInContext('Math', page);
  for (const name of ['signum', 'toDegrees', 'toRadians', 'roundToInt', 'roundToLong', 'roundToLongAsInt']) {
    assert.equal(Reflect.get(pageMath, name), undefined, `Math.${name}`);
  }
  assert.equal(typeof pageMath.sign, 'function');
  for (const name of ['exact', 'exactArithmetic', 'exactDecimal', 'fastDecimal', 'exponentialDigits', 'zeros', 'cachedArithmetic', 'fractionDigits', 'parse', 'ELLIPSE_CONTROL_POINTS', 'CONTROL', 'PCV', 'NCV']) {
    assert.equal(read(name), undefined, name);
  }
  for (const [holder, name] of [['Floats', 'exact'], ['Floats', 'exactArithmetic'], ['Floats', 'exactDecimal'], ['Floats', 'fastDecimal'], ['Floats', 'cachedArithmetic'],
    ['Currency', 'fractionDigits'], ['Longs', 'parse'], ['FloatPaths', 'ELLIPSE_CONTROL_POINTS', 'CONTROL', 'PCV', 'NCV']]) {
    assert.equal(Reflect.get(read(holder), name), undefined, `${holder}.${name}`);
  }
});

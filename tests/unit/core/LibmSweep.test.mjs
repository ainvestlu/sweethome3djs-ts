// The sweep of ruling V4-E (viewcontroller wave, plan 4, Task 1): does V8's Math (what the core runs) give the bits Java's give? Item 49 of docs/REFACTOR.md
// said Math.cos and Math.sin of V8 and of Java differ in their last bit near pi/2. Expected values: printed by OpenJDK 21 (JVM and architecture on the first line of
// the fixture) by the program the "#" lines of tests/unit/fixtures/libm/sweep.txt hold: for each input the bits of StrictMath (fdlibm) and of Math (the platform's
// intrinsics, on this machine's CPU), "=" when the same. Java's source at bb90e71 calls Math.sin, Math.cos, Math.atan2, Math.atan, Math.tan, Math.acos, Math.sqrt and
// Math.pow, never Math.hypot (the core, neither).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const view = new DataView(new ArrayBuffer(8));
const double = (hex) => {
  view.setBigUint64(0, BigInt(`0x${hex}`));
  return view.getFloat64(0);
};
const floatBits = (value) => {
  view.setFloat32(0, value);
  return view.getUint32(0).toString(16).padStart(8, '0');
};
const floatOf = (hex) => {
  view.setUint32(0, parseInt(hex, 16));
  return view.getFloat32(0);
};
const same = (a, b) => (Number.isNaN(a) && Number.isNaN(b)) || Object.is(a, b);

const lines = readFileSync(new URL('../fixtures/libm/sweep.txt', import.meta.url), 'utf8').split('\n').filter((line) => line !== '' && !line.startsWith('#'));
const UNARY = ['sin', 'cos', 'tan', 'atan', 'asin', 'acos', 'sqrt'];
const BINARY = ['atan2', 'hypot', 'pow'];

/** Per function: the number of inputs, and how many V8 gives another double than StrictMath and than Math, and how many StrictMath and Math differ on. */
function measure() {
  const counts = {};
  const record = (name, v8, strict, math) => {
    const c = (counts[name] ??= { inputs: 0, v8Strict: 0, v8Math: 0, strictMath: 0 });
    c.inputs += 1;
    c.v8Strict += same(v8, strict) ? 0 : 1;
    c.v8Math += same(v8, math) ? 0 : 1;
    c.strictMath += same(strict, math) ? 0 : 1;
  };
  const results = (words, from) => {
    const out = [];
    for (let i = from; i < words.length; i += 2) {
      out.push([double(words[i]), words[i + 1] === '=' ? double(words[i]) : double(words[i + 1])]);
    }
    return out;
  };
  for (const line of lines) {
    const words = line.split(' ');
    if (words[0] === 'u') {
      const x = double(words[1]);
      results(words, 2).forEach(([strict, math], i) => record(UNARY[i], Math[UNARY[i]](x), strict, math));
    } else if (words[0] === 'b') {
      const [x, y] = [double(words[1]), double(words[2])];
      results(words, 3).forEach(([strict, math], i) => record(BINARY[i], Math[BINARY[i]](x, y), strict, math));
    }
  }
  return counts;
}
const counts = measure();

test('V8 gives the bits of StrictMath for sin, cos, tan, atan, asin, acos, atan2 and sqrt (printed by OpenJDK 21)', () => {
  for (const name of ['sin', 'cos', 'tan', 'atan', 'asin', 'acos', 'atan2', 'sqrt']) {
    assert.equal(counts[name].v8Strict, 0, name);
  }
  assert.deepEqual(Object.fromEntries(Object.entries(counts).map(([name, c]) => [name, c.inputs])),
    { sin: 1098, cos: 1098, tan: 1098, atan: 1098, asin: 1098, acos: 1098, sqrt: 1098, atan2: 951, hypot: 951, pow: 951 });
});

test('Java\'s Math (the platform intrinsics) gives another double than StrictMath for sin, cos and tan on some inputs, and so than V8; asin, acos, atan, atan2, sqrt, hypot never (printed by OpenJDK 21)', () => {
  // the sweep finds Math.sin, cos and tan (the JVM's intrinsics on this CPU) apart from StrictMath on some inputs, and the other functions equal to it
  assert.deepEqual({ sin: counts.sin.strictMath, cos: counts.cos.strictMath, tan: counts.tan.strictMath }, { sin: 32, cos: 25, tan: 34 });
  assert.deepEqual({ sin: counts.sin.v8Math, cos: counts.cos.v8Math, tan: counts.tan.v8Math }, { sin: 32, cos: 25, tan: 34 });
  for (const name of ['atan', 'asin', 'acos', 'atan2', 'sqrt', 'hypot']) {
    assert.equal(counts[name].strictMath, 0, name);
  }
});

test('Math.pow of V8 gives the bits of Java\'s Math.pow and StrictMath.pow on the 951 inputs (powers of 2, squares, square roots, the magnitudes of a plan) (printed by OpenJDK 21)', () => {
  assert.deepEqual(counts.pow, { inputs: 951, v8Strict: 0, v8Math: 0, strictMath: 0 });
});

test('Math.hypot of V8 differs from Java\'s (Math and StrictMath agree) on 371 of 951 inputs; neither Java at bb90e71 nor the core calls hypot (printed by OpenJDK 21)', () => {
  assert.deepEqual(counts.hypot, { inputs: 951, v8Strict: 371, v8Math: 371, strictMath: 0 });
});

test('within 3 ulps of the multiples of pi/2 (the first 238 unary inputs: doubles, and floats as a controller holds them) Java\'s Math, StrictMath and V8 give the same bits', () => {
  const near = lines.filter((line) => line.startsWith('u ')).slice(0, 238);
  assert.equal(near.length, 238);
  for (const line of near) {
    const words = line.split(' ');
    const x = double(words[1]);
    ['sin', 'cos', 'tan'].forEach((name, i) => {
      assert.equal(words[3 + 2 * i], '=', `${name}(${words[1]}) differs between Math and StrictMath`);
      assert.ok(same(Math[name](x), double(words[2 + 2 * i])), `${name}(${words[1]}) differs from V8`);
    });
  }
});

test('the end point of DimensionLineController.setDistanceToEndPoint (item 49\'s formula, floats, 800 cases: start at the origin, a vertical line, an end a float away) is the same float from V8, Math and StrictMath (printed by OpenJDK 21)', () => {
  // DimensionLineController.java:535-539: the differences are float operations (defect 377), the angles doubles, the result cast to a float
  const cases = lines.filter((line) => line.startsWith('f '));
  assert.equal(cases.length, 800);
  let differs = 0;
  for (const line of cases) {
    const words = line.split(' ');
    const [xs, ys, es, xe, ye, ee, d] = words.slice(1, 8).map(floatOf);
    const plan = Math.atan2(Math.fround(ys - ye), Math.fround(xe - xs));
    const vertical = Math.atan2(Math.fround(ee - es), Math.fround(xe - xs));
    const core = [Math.fround(xs + d * Math.cos(plan) * Math.cos(vertical)), Math.fround(ys - d * Math.sin(plan) * Math.cos(vertical)),
      Math.fround(es + d * Math.sin(vertical))].map(floatBits);
    const math = words.slice(8, 11);
    const strict = words.slice(11, 14).map((bits, i) => (bits === '=' ? math[i] : bits));
    assert.deepEqual(strict, math);
    differs += core.filter((bits, i) => bits !== math[i]).length;
  }
  assert.equal(differs, 0);
});

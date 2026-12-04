// The sweep of ruling V4-E (viewcontroller wave, plan 4, Task 1): does V8's Math (what the core runs) give the bits Java's give? Item 49 of docs/REFACTOR.md
// said Math.cos and Math.sin of V8 and of Java differ in their last bit near pi/2. Expected values: printed by OpenJDK 21 (JVM, architecture and CPU on the first line of
// the fixture) by the program the "#" lines of tests/unit/fixtures/libm/sweep.txt hold: for each input the bits of StrictMath (fdlibm) and of Math (the platform's
// intrinsics), "=" when the same. Java's source at bb90e71 calls Math.sin, Math.cos, Math.atan2, Math.atan, Math.tan, Math.acos, Math.sqrt and Math.pow, never Math.hypot
// (the core, neither). The exact counts of inputs on which Java's Math differs from StrictMath belong to that JVM and CPU, not to V8 or the core: they are in docs/REFACTOR.md
// (item 49), and the tests here assert only what holds whatever they are. The last two tests drive the core's controllers, which item 49 is about.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadCore, pageArray } from '../support/core.mjs';
import { contentManager, recordingViewFactory, testPreferences } from '../support/controller-doubles.mjs';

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

test('V8 gives the bits of StrictMath for sin, cos, tan, atan, asin, acos, atan2, sqrt and pow (printed by OpenJDK 21)', () => {
  for (const name of ['sin', 'cos', 'tan', 'atan', 'asin', 'acos', 'atan2', 'sqrt', 'pow']) {
    assert.equal(counts[name].v8Strict, 0, name);
  }
  assert.deepEqual(Object.fromEntries(Object.entries(counts).map(([name, c]) => [name, c.inputs])),
    { sin: 1098, cos: 1098, tan: 1098, atan: 1098, asin: 1098, acos: 1098, sqrt: 1098, atan2: 951, hypot: 951, pow: 951 });
});

test('Java\'s Math (the JVM\'s intrinsics) gives another double than StrictMath for sin, cos and tan on some inputs, and for no input of atan, asin, acos, atan2, sqrt, hypot or pow (printed by OpenJDK 21)', () => {
  for (const name of ['sin', 'cos', 'tan']) {
    assert.ok(counts[name].strictMath > 0, name);
    assert.equal(counts[name].v8Math, counts[name].strictMath, name); // V8 equals StrictMath, so it differs from Math on those inputs
  }
  for (const name of ['atan', 'asin', 'acos', 'atan2', 'sqrt', 'hypot', 'pow']) {
    assert.equal(counts[name].strictMath, 0, name);
  }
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

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
const preferences = testPreferences(page);
preferences.setUnit(page.LengthUnit.CENTIMETER);

/** The cases of kind <code>kind</code> ("f" or "w") of the fixture: their inputs as floats and the bits Java's Math gave, after checking that StrictMath gave the same. */
function endPointCases(kind, inputs, outputs) {
  return lines.filter((line) => line.startsWith(`${kind} `)).map((line) => {
    const words = line.split(' ');
    const math = words.slice(1 + inputs, 1 + inputs + outputs);
    const strict = words.slice(1 + inputs + outputs).map((bits, i) => (bits === '=' ? math[i] : bits));
    assert.deepEqual(strict, math, line);
    return { values: words.slice(1, 1 + inputs).map(floatOf), math };
  });
}

test('DimensionLineController.setDistanceToEndPoint (item 49: DimensionLineController.java:535-539) gives the float end point Java\'s Math and StrictMath give, on 800 lines (starts at the origin, vertical lines, ends one float away, ordinary lines; printed by OpenJDK 21)', () => {
  const cases = endPointCases('f', 7, 3);
  assert.equal(cases.length, 800);
  let skipped = 0;
  for (const { values: [xs, ys, es, xe, ye, ee, distance], math } of cases) {
    const home = new page.Home();
    const line = new page.DimensionLine(xs, ys, es, xe, ye, ee, 0);
    home.addDimensionLine(line);
    home.setSelectedItems(pageArray(page, [line]));
    const controller = new page.DimensionLineController(home, preferences, recordingViewFactory(), null);
    if (Math.fround(controller.getDistanceToEndPoint()) === distance) {
      skipped += 1; // the controller would not move the end point: Java compares the two Float boxes by identity, the core by value
      continue;
    }
    controller.setDistanceToEndPoint(distance);
    assert.deepEqual([controller.getXEnd(), controller.getYEnd(), controller.getElevationEnd()].map(floatBits), math, `${xs} ${ys} ${es} ${xe} ${ye} ${ee} ${distance}`);
  }
  assert.equal(skipped, 0);
});

test('WallController.setLength and setDistanceToEndPoint (item 49: WallController.java:850-851, :903-904) give the float end point Java\'s Math and StrictMath give, on 800 walls (printed by OpenJDK 21)', () => {
  const cases = endPointCases('w', 5, 2);
  assert.equal(cases.length, 800);
  let skipped = 0;
  for (const { values: [xs, ys, xe, ye, length], math } of cases) {
    for (const setter of ['setLength', 'setDistanceToEndPoint']) {
      const home = new page.Home();
      const wall = new page.Wall(xs, ys, xe, ye, 7.5, 250);
      home.addWall(wall);
      home.setSelectedItems(pageArray(page, [wall]));
      const controller = new page.WallController(home, preferences, recordingViewFactory(), contentManager(), null);
      if (Math.fround(controller.getLength()) === length) {
        skipped += 1;
        continue;
      }
      controller[setter](length);
      assert.deepEqual([controller.getXEnd(), controller.getYEnd()].map(floatBits), math, `${setter} ${xs} ${ys} ${xe} ${ye} ${length}`);
    }
  }
  assert.equal(skipped, 0);
});

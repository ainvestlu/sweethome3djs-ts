// Float.parseFloat's fast path (page-code wave, plan 5, Task 3 fix round 1, ruling P5-T3-8): the browser's own double of a decimal, rounded to a float, is the
// answer unless the decimal and its double lie on two sides of a midpoint of two floats (double rounding) or on it. Floats.parseNumber takes that answer only when the
// double is farther than two of its units from both midpoints of its float, and rounds exactly (BigInt) otherwise. The reference here is that exact path alone:
// Floats.parseNumber called with a copy of Floats.formats.float, which is not the object the fast path is keyed on. The Java answers of float-parse.txt (Float.test.mjs)
// pin the exact path itself.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const { Floats } = loadCore();
const exactFormat = { ...Floats.formats.float };
const exact = (text) => Floats.parseNumber(text, exactFormat);
const same = (text) => {
  const fast = Floats.parseFloat(text);
  const reference = exact(text);
  assert.ok(Object.is(fast, reference), `${text}: ${fast} against ${reference}`);
};

/** A seeded generator (mulberry32). */
function random(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const view = new DataView(new ArrayBuffer(4));
const floatOf = (bits) => { view.setUint32(0, bits >>> 0); return view.getFloat32(0); };

/** The exact decimal text of a positive double (its binary expansion is finite). */
function decimalOf(value) {
  const bits = new DataView(new ArrayBuffer(8));
  bits.setFloat64(0, value);
  const high = bits.getUint32(0);
  const exponent = (high >>> 20) & 0x7ff;
  let mantissa = (BigInt(high & 0xfffff) << 32n) | BigInt(bits.getUint32(4));
  let power = exponent === 0 ? -1074 : exponent - 1075;
  if (exponent !== 0) {
    mantissa |= 1n << 52n;
  }
  if (power >= 0) {
    return String(mantissa << BigInt(power));
  }
  // mantissa / 2^-power = mantissa * 5^-power / 10^-power
  const digits = String(mantissa * 5n ** BigInt(-power)).padStart(-power + 1, '0');
  return `${digits.slice(0, digits.length + power)}.${digits.slice(digits.length + power)}`;
}

test('a seeded corpus of 300000 random texts: the fast path and the exact one give the same float', () => {
  const next = random(20261215);
  for (let i = 0; i < 300000; i++) {
    const kind = i % 4;
    let text;
    if (kind === 0) {
      // short decimals, as OBJ files hold them
      text = (next() * 2000 - 1000).toFixed(Math.floor(next() * 8));
    } else if (kind === 1) {
      // the shortest text of a random float, and of its double neighbours' digits
      text = String(floatOf(Math.floor(next() * 0x7f800000)));
    } else if (kind === 2) {
      // long digit strings, with exponents over the whole range
      let digits = '';
      for (let d = 1 + Math.floor(next() * 30); d > 0; d--) {
        digits += Math.floor(next() * 10);
      }
      text = `${digits.slice(0, 1)}.${digits.slice(1)}e${Math.floor(next() * 100) - 50}`;
    } else {
      text = `${Math.floor(next() * 1e9)}${next() < 0.5 ? 'f' : ''}`;
    }
    same(text);
  }
});

test('the midpoints of two floats and the decimals beside them, in the double-rounding zone: the exact answer', () => {
  const next = random(7);
  let checked = 0;
  for (let i = 0; i < 4000; i++) {
    // a float with its next one up: the midpoint is a double, its decimal expansion exact
    const bits = 0x00800000 + Math.floor(next() * (0x7f000000 - 0x00800000));
    const midpoint = (floatOf(bits) + floatOf(bits + 1)) / 2;
    const text = decimalOf(midpoint);
    same(text);
    // one digit more or less at the last place of the exact decimal, and a tiny amount beyond it: just above and just below the tie
    for (const tail of ['1', '0000000000000000000001', '9999999999999999999999']) {
      same(`${text}${tail}`);
    }
    const last = text.length - 1;
    if (text[last] !== '.' && Number(text[last]) > 0) {
      same(`${text.slice(0, last)}${Number(text[last]) - 1}9999999999`);
    }
    same(`${text}e0`);
    checked++;
  }
  assert.equal(checked, 4000);
});

test('the edges: the smallest normal float, subnormals, the largest float, overflow, zero and the special texts', () => {
  const texts = ['1.17549435E-38', '1.1754943508222875e-38', '1.1754942E-38', '1.17549421e-38', '1e-45', '1.4e-45', '7e-46', '2.8e-45', '1e-46', '1e-50',
    '3.4028235E38', '3.4028234663852886e38', '3.4028235677973366e38', '3.4028236e38', '3.40282357e38', '1e39', '1e400', '1e-400', '0', '0.0', '.0', '0e5',
    '00000000000000000000001', '1.', '.5', '5.f', '1d', '2D', '123456789012345678901234567890', '0.1', '16777217', '16777216.5', '33554433', '8388608.5',
    'NaN', 'Infinity', '+Infinity', '-Infinity', '-0', '0x1p0', '0x1.8p1', '0x1.fffffep127', '1e', '1e+', '--1', '', ' ', '1 2', 'abc'];
  for (const text of texts) {
    let fast;
    let reference;
    try {
      fast = Floats.parseFloat(text);
    } catch (e) {
      fast = `${e.constructor.name}: ${e.message}`;
    }
    try {
      reference = exact(text);
    } catch (e) {
      reference = `${e.constructor.name}: ${e.message}`;
    }
    assert.ok(Object.is(fast, reference), `${JSON.stringify(text)}: ${fast} against ${reference}`);
  }
  // the exact tie of 16777216 + 1 (halfway between two floats) goes to the even one
  assert.equal(Floats.parseFloat('16777217'), 16777216);
  assert.equal(Floats.parseFloat('16777219'), 16777220);
});

test('the double-rounding case: a decimal just above a midpoint whose double is the midpoint rounds up, as Java does', () => {
  // 1 + 2^-24 is the midpoint of 1 and the next float; 1 + 2^-24 + 10^-30 is above it, but its double is the midpoint (ties to even would give 1)
  const text = `${decimalOf(1 + 2 ** -24)}000000000000000000000000000001`;
  assert.equal(Number(text), 1 + 2 ** -24);
  assert.equal(Math.fround(Number(text)), 1);
  assert.equal(Floats.parseFloat(text), 1 + 2 ** -23);
});

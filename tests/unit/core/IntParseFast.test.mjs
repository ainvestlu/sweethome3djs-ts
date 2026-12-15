// Integer.parseInt's fast path (page-code wave, plan 5, Task 5c, ruling P5-T5c-1): a radix-10 text of an optional sign and one to nine ASCII digits is read with
// plain number arithmetic, every other text takes the exact path (Ints.parseInRange, BigInt). The reference here is that exact path alone, called with the int
// bounds; the Java answers of integer-parse.txt (Integer.test.mjs) pin the exact path itself.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const { Ints } = loadCore();
const MIN = BigInt(-2147483648);
const MAX = BigInt(2147483647);

/** What Ints.parseInt gives for `text` or the message of its error, the exact path alone for the reference. */
const outcome = (read) => {
  try {
    return { value: read() };
  } catch (e) {
    return { error: `${e.constructor.name}: ${e.message}` };
  }
};
const same = (text) => {
  const fast = outcome(() => Ints.parseInt(text));
  const reference = outcome(() => Number(Ints.parseInRange(text, 10, MIN, MAX)));
  assert.deepStrictEqual(fast.error, reference.error, JSON.stringify(text));
  assert.ok(Object.is(fast.value, reference.value), `${JSON.stringify(text)}: ${fast.value} against ${reference.value}`);
};
const sameWithRadix = (text) => {
  const fast = outcome(() => Ints.parseInt(text, 10));
  const reference = outcome(() => Number(Ints.parseInRange(text, 10, MIN, MAX)));
  assert.deepStrictEqual(fast, reference, JSON.stringify(text));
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

test('a seeded corpus of 300000 random texts: the fast path and the exact one give the same int or the same error', () => {
  const next = random(20261215);
  const alphabet = '0123456789';
  const strangers = ['-', '+', ' ', 'a', '.', 'e', '٣', '１', '\u0000', 'x', '\n'];
  for (let i = 0; i < 300000; i++) {
    let text = next() < 0.3 ? '-' : next() < 0.15 ? '+' : '';
    const length = 1 + Math.floor(next() * 12);
    for (let d = 0; d < length; d++) {
      text += alphabet[Math.floor(next() * 10)];
    }
    if (i % 5 === 0) {
      // a stranger at a random place
      const at = Math.floor(next() * (text.length + 1));
      text = text.slice(0, at) + strangers[Math.floor(next() * strangers.length)] + text.slice(at);
    }
    same(text);
  }
});

test('every length from 1 to 10 digits, with every sign, leading zeros included, at the smallest and the largest value of the length', () => {
  for (let length = 1; length <= 10; length++) {
    for (const sign of ['', '-', '+']) {
      same(`${sign}${'9'.repeat(length)}`);
      same(`${sign}1${'0'.repeat(length - 1)}`);
      same(`${sign}${'0'.repeat(length)}`);
      same(`${sign}${'0'.repeat(length - 1)}1`);
      same(`${sign}${'0'.repeat(length)}7`);
      same(`${sign}${'1234567890'.slice(0, length)}`);
    }
  }
});

test('the int bounds, one beyond them, and the neighbours of 10^9', () => {
  for (const value of [-2147483649, -2147483648, -2147483647, 2147483646, 2147483647, 2147483648, 999999999, 1000000000, 1000000001, -999999999, -1000000000, 0, 1, -1]) {
    same(String(value));
    same(`+${Math.abs(value)}`);
    same(`-${Math.abs(value)}`);
  }
  // 0 is +0 whatever its sign
  assert.ok(Object.is(Ints.parseInt('-0'), 0));
  assert.ok(Object.is(Ints.parseInt('-000000000'), 0));
  assert.ok(Object.is(Ints.parseInt('+0'), 0));
});

test('what is not a plain text goes the exact way: nothing, a sign alone, spaces, other digits, other characters, null', () => {
  for (const text of ['', '-', '+', '--1', '+-1', '1-', '1 ', ' 1', '1.5', '1e3', '0x10', '٣', '-٣٣', '１２', '1_000', '-', '9999999999999999999999', '12a', 'a12', '\u00001']) {
    same(text);
  }
  assert.throws(() => Ints.parseInt(null), (e) => e.message === 'Cannot parse null string: null');
  assert.throws(() => Ints.parseInt(undefined), (e) => e.message === 'Cannot parse null string: null');
});

test('radix 10 given, and another radix: the exact path', () => {
  for (const text of ['0', '12', '-12', '+7', '2147483647', '2147483648', 'ff', '12a']) {
    sameWithRadix(text);
  }
  assert.strictEqual(Ints.parseInt('ff', 16), 255);
  assert.strictEqual(Ints.parseInt('-101', 2), -5);
  assert.strictEqual(Ints.parseInt('12', 8), 10);
  assert.strictEqual(Ints.parseInt('12', 10), 12);
});

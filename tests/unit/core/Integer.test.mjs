// Unit tests of the java.lang.Integer.parseInt and java.lang.Long.parseLong bridges of the page, sh3djs/src/core.js (the io wave,
// Task 4: HomeXMLHandler reads its integer, long and color attributes with them). Every expected value is printed by OpenJDK 21, by the
// program each fixture of tests/unit/fixtures/java-parse/ holds in its "#" lines (run with the source launcher; docs/TESTING.md, "The
// OpenJDK 21 harness"): integer-parse.txt holds 453 texts, each with what Integer.parseInt, Long.parseLong and (int) Long.parseLong
// give in radix 10 and 16 (the number, or the NumberFormatException's message); digit-ranges.txt the chars Character.digit(c, 36)
// reads as a digit (the digits of every script, the Latin and fullwidth Latin letters), which both parse with.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { loadCore } from '../support/core.mjs';

const page = loadCore();
const { Integer, Long, NumberFormatException } = page;
const PageError = vm.runInContext('Error', page);

const fixture = (name) => readFileSync(new URL(`../fixtures/java-parse/${name}`, import.meta.url), 'utf8').split('\n')
  .filter((line) => line !== '' && !line.startsWith('#'));
/** [text, radix, Integer.parseInt, Long.parseLong, (int) Long.parseLong] of integer-parse.txt, each answer a number string or "!" and
 *  the message as a JSON string. */
const PARSE = fixture('integer-parse.txt').map((line) => line.split('\t'));

/** The answer of a parse: its number, or the NumberFormatException's message after "!" (any other error fails the test). */
function answer(parse) {
  try {
    return parse();
  } catch (ex) {
    assert.ok(ex instanceof NumberFormatException && ex instanceof PageError, String(ex));
    assert.deepEqual(Array.from(ex.__classes).slice(0, 3), ['java.lang.Throwable', 'java.lang.NumberFormatException',
      'java.lang.IllegalArgumentException']);
    return '!' + ex.message;
  }
}
const expected = (text) => text.startsWith('!') ? '!' + JSON.parse(text.slice(1)) : text;

test('Integer.parseInt(text, radix) is Java\'s, its NumberFormatException\'s message included (integer-parse.txt, OpenJDK 21)', () => {
  assert.equal(PARSE.length, 906);
  for (const [text, radix, parseInt] of PARSE) {
    const value = answer(() => Integer.parseInt(JSON.parse(text), Number(radix)));
    assert.equal(typeof value === 'number' ? String(value) : value, expected(parseInt), `${text} ${radix}`);
  }
  // radix 10 when none is given, as Integer.parseInt(String)
  assert.equal(Integer.parseInt('-7400'), -7400);
  assert.equal(answer(() => Integer.parseInt('ff')), '!For input string: "ff"');
});

test('Long.parseLong(text, radix) is Java\'s, as a number: exact up to 2^53, the nearest double beyond (integer-parse.txt)', () => {
  for (const [text, radix, , parseLong] of PARSE) {
    const value = answer(() => Long.parseLong(JSON.parse(text), Number(radix)));
    if (typeof value === 'number') {
      // a Java long beyond 2^53 is held as the nearest double, as every long of the core (JSweet maps long to number)
      assert.equal(value, Number(parseLong), `${text} ${radix}`);
      assert.ok(!Number.isSafeInteger(Number(parseLong)) || String(value) === parseLong, `${text} ${radix}`);
    } else {
      assert.equal(value, expected(parseLong), `${text} ${radix}`);
    }
  }
  assert.equal(Long.parseLong('1795348800000'), 1795348800000);
});

test('Long.parseLongToInt(text, radix) is (int) Long.parseLong(text, radix), exact for every long (integer-parse.txt)', () => {
  for (const [text, radix, , , toInt] of PARSE) {
    const value = answer(() => Long.parseLongToInt(JSON.parse(text), Number(radix)));
    assert.equal(typeof value === 'number' ? String(value) : value, expected(toInt), `${text} ${radix}`);
  }
  // the low 32 bits of a long beyond 2^53 (a double would have lost them): 0x9ABCDEF0 as an int
  assert.equal(Long.parseLongToInt('123456789ABCDEF0', 16), 0x9ABCDEF0 - 2 ** 32);
  assert.equal(Long.parseLongToInt('FF112233', 16), 0xFF112233 - 2 ** 32);
});

test('the parses read a digit as Character.digit(c, radix) does, the digits of every script included (digit-ranges.txt)', () => {
  // each line: the first and last char of a run of digits (4 hex digits) and the digit of the first
  const digits = new Map();
  for (const line of fixture('digit-ranges.txt')) {
    const [first, last, digit] = line.split(' ');
    for (let c = parseInt(first, 16); c <= parseInt(last, 16); c++) {
      digits.set(c, Number(digit) + c - parseInt(first, 16));
    }
  }
  assert.equal(digits.size, 474); // 370 decimal digits (Unicode 15.0's Nd in the BMP), the 52 Latin and 52 fullwidth Latin letters
  for (let c = 0; c < 0x10000; c++) {
    const text = String.fromCharCode(c);
    const digit = digits.has(c) ? digits.get(c) : -1;
    assert.equal(answer(() => Integer.parseInt(text, 36)), digit >= 0 ? digit : `!For input string: "${text}" under radix 36`, c.toString(16));
    // below the radix only: an 'a' is no digit in radix 10
    assert.equal(answer(() => Integer.parseInt(text, 10)), digit >= 0 && digit < 10 ? digit : `!For input string: "${text}"`, c.toString(16));
  }
});

test('Integer.parseInt and Long.parseLong of null throw Java\'s NumberFormatException "Cannot parse null string: null"', () => {
  assert.equal(answer(() => Integer.parseInt(null)), '!Cannot parse null string: null');
  assert.equal(answer(() => Long.parseLong(null, 16)), '!Cannot parse null string: null');
  assert.equal(answer(() => Long.parseLongToInt(null, 16)), '!Cannot parse null string: null');
});

// Unit tests of the Doubles bridge (sh3djs/src/bridges/Doubles.ts) (viewcontroller wave, plan 3, Task 5, defect 419): java.lang.Double.compare. Every expected value is
// printed by OpenJDK 21 for each pair of 14 doubles (zeros, the signed ones, NaN, the infinities, the extremes, two close values), by the program
// in the "#" lines of tests/unit/fixtures/float/double-compare.txt. Double.parseDouble (the audit pass, Task 5 fix wave, ruling AP-T5-3) is checked against
// double-parse.txt, 809 texts OpenJDK 21 parsed.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { loadCore } from '../support/core.mjs';

const page = loadCore();
const { Doubles, Floats } = page;

const view = new DataView(new ArrayBuffer(8));
const doubleOfBits = (hex) => {
  view.setBigUint64(0, BigInt(`0x${hex}`));
  return view.getFloat64(0);
};
const PAIRS = fs.readFileSync(new URL('../fixtures/float/double-compare.txt', import.meta.url), 'utf8').split('\n')
  .filter((line) => line !== '' && !line.startsWith('#')).map((line) => line.split(' '));

test('Double.compare orders doubles as Java for the 196 pairs OpenJDK 21 printed: -0 before 0, NaN after everything and equal to itself', () => {
  assert.equal(PAIRS.length, 196);
  const differing = PAIRS.filter(([a, b, java]) => Doubles.compare(doubleOfBits(a), doubleOfBits(b)) !== Number(java)).map(([a, b, java]) => `${a} ${b}: ${java}`);
  assert.deepEqual(differing, []);
  // doubles are not rounded: 0.1 and 0.1000000001 differ, where Float.compare says they are one float
  assert.equal(Doubles.compare(0.1, 0.1000000001), -1);
});

/** [text (null for Java's null), Java's answer: 16 hex digits, or [exception class, message]] of double-parse.txt. */
const PARSE = fs.readFileSync(new URL('../fixtures/float/double-parse.txt', import.meta.url), 'utf8').split('\n')
  .filter((line) => line !== '' && !line.startsWith('#')).map((line) => {
    const tab = line.indexOf('\t');
    const answer = line.slice(tab + 1);
    const colon = answer.indexOf(': ');
    return [JSON.parse(line.slice(0, tab)), colon < 0 ? answer : [answer.slice(0, colon), JSON.parse(answer.slice(colon + 2))]];
  });
const bitsOf = (value) => {
  view.setFloat64(0, value);
  return view.getBigUint64(0).toString(16).padStart(16, '0');
};

test('Double.parseDouble gives what OpenJDK 21 gives for 809 texts: Java\'s grammar, its rounding to the nearest double, its exceptions', () => {
  // double-parse.txt: the grammar texts of float-parse.txt, the bounds of the double (MAX_VALUE, MIN_VALUE and their half units, the
  // first subnormal), hexadecimal texts beyond 53 bits, refused texts, 200 doubles' exact midpoints and a 1e-40 relative step above and below
  assert.equal(PARSE.length, 809);
  const pageTypeError = vm.runInContext('TypeError', page);
  const differing = [];
  for (const [text, java] of PARSE) {
    let answer;
    try {
      const value = Doubles.parseDouble(text);
      // Java's Double.doubleToRawLongBits of its NaN: 7ff8000000000000
      answer = Number.isNaN(value) ? '7ff8000000000000' : bitsOf(value);
    } catch (exception) {
      const javaClass = exception instanceof pageTypeError ? 'java.lang.NullPointerException'
        : exception instanceof page.NumberFormatError ? exception.__classes[1] : String(exception);
      answer = [javaClass, exception.message];
    }
    if (JSON.stringify(answer) !== JSON.stringify(java)) differing.push(`${JSON.stringify(text)}: ${JSON.stringify(answer)} instead of ${JSON.stringify(java)}`);
  }
  assert.deepEqual(differing, []);
});

test('Double.parseDouble rounds the decimal once to the nearest double and a float parse stays a float', () => {
  // 9007199254740993 is 2^53 + 1, the midpoint of two doubles: Java takes the even one
  assert.equal(Doubles.parseDouble('9007199254740993'), 9007199254740992);
  assert.equal(Doubles.parseDouble('0.1'), 0.1);
  assert.equal(Floats.parseFloat('0.1'), Math.fround(0.1));
});

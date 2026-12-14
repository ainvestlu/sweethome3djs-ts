// Unit tests of the java.util.Arrays bridge of the page, sh3djs/src/bridges/Arrays.ts (Arrays, with arraycopy, which stands for java.lang.System.arraycopy).
// Expected values: java.util.Arrays (the JDK). equals(float[], float[]): "Two arrays are considered equal if they contain the same
// elements in the same order ... Two floats f1 and f2 are considered equal if: new Float(f1).equals(new Float(f2)) (Unlike the ==
// operator, this method considers NaN equal to itself, and 0.0f unequal to -0.0f.)", two null arrays equal; equals(Object[], Object[])
// compares the elements with Objects.equals; deepEquals compares two elements that are both arrays deeply, and is true for the same
// object. Every value below printed by OpenJDK 21 (`Arrays.equals(new float[] {1, -0f}, new float[] {1, 0f})` and so on), except
// the elements with a hand-made equals method, which follow Objects.equals's documented contract (`a == b || a != null &&
// a.equals(b)`).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadCore, pageArray } from '../support/core.mjs';

const page = loadCore();
const { Arrays } = page;
const A = (value) => pageArray(page, value);

test('Arrays.equals compares numbers as Float.equals: NaN equals NaN, 0 and -0 differ (java.util.Arrays.equals(float[], float[]))', () => {
  assert.equal(Arrays.equals(A([1, 2]), A([1, 2])), true);
  assert.equal(Arrays.equals(A([1, -0]), A([1, 0])), false);
  assert.equal(Arrays.equals(A([NaN, 1]), A([NaN, 1])), true);
  assert.equal(Arrays.equals(A([Infinity]), A([NaN])), false);
  assert.equal(Arrays.equals(A([1]), A([1, 2])), false);
  assert.equal(Arrays.equals(A([]), A([])), true);
});

test('Arrays.equals is true for two null arrays and false for one (java.util.Arrays.equals)', () => {
  assert.equal(Arrays.equals(null, null), true);
  assert.equal(Arrays.equals(null, A([])), false);
  assert.equal(Arrays.equals(A([]), null), false);
});

test('Arrays.equals compares other elements as Objects.equals (java.util.Arrays.equals(Object[], Object[]))', () => {
  assert.equal(Arrays.equals(A(['a', null, true]), A(['a', null, true])), true);
  assert.equal(Arrays.equals(A(['a', null]), A(['a', 'b'])), false);
  assert.equal(Arrays.equals(A([null]), A(['b'])), false);
  assert.equal(Arrays.equals(A(['b']), A([null])), false);
  // An element with an equals method is asked (Objects.equals); the same object is equal without asking
  const asked = [];
  const always = { equals: (other) => { asked.push(other); return true; } };
  const never = { equals: () => false };
  assert.equal(Arrays.equals(A([always]), A(['x'])), true);
  assert.deepEqual(asked, ['x']);
  assert.equal(Arrays.equals(A([never]), A([never])), true);
  assert.equal(Arrays.equals(A([never]), A(['x'])), false);
  // An object without equals is equal only to itself
  const plainObject = {};
  assert.equal(Arrays.equals(A([plainObject]), A([plainObject])), true);
  assert.equal(Arrays.equals(A([plainObject]), A([{}])), false);
});

test('Arrays.equals does not compare nested arrays deeply (java.util.Arrays.equals(Object[], Object[]): arrays by identity)', () => {
  const row = A([1]);
  const [outer1, outer2] = [A([null]), A([null])]; // pageArray would copy the row
  outer1[0] = row;
  outer2[0] = row;
  assert.equal(Arrays.equals(outer1, outer2), true);
  assert.equal(Arrays.equals(A([[1]]), A([[1]])), false);
});

test('Arrays.deepEquals compares the rows of a float[][] as Arrays.equals(float[], float[]) (java.util.Arrays.deepEquals)', () => {
  assert.equal(Arrays.deepEquals(A([[0, 1], [2, 3]]), A([[0, 1], [2, 3]])), true);
  assert.equal(Arrays.deepEquals(A([[-0, 1]]), A([[0, 1]])), false);
  assert.equal(Arrays.deepEquals(A([[NaN, 1]]), A([[NaN, 1]])), true);
  assert.equal(Arrays.deepEquals(A([[Infinity]]), A([[NaN]])), false);
  assert.equal(Arrays.deepEquals(A([[1]]), A([[1], [2]])), false);
  assert.equal(Arrays.deepEquals(A([[1]]), A([[1, 2]])), false);
});

test('Arrays.deepEquals takes null arrays and null rows as Java does (java.util.Arrays.deepEquals)', () => {
  assert.equal(Arrays.deepEquals(null, null), true);
  assert.equal(Arrays.deepEquals(null, A([])), false);
  assert.equal(Arrays.deepEquals(A([]), null), false);
  assert.equal(Arrays.deepEquals(A([null]), A([null])), true);
  assert.equal(Arrays.deepEquals(A([null]), A([[1]])), false);
  assert.equal(Arrays.deepEquals(A([[1]]), A([null])), false);
});

test('Arrays.deepEquals compares other elements as Objects.equals and the same array without looking in it', () => {
  assert.equal(Arrays.deepEquals(A([['a'], 'b']), A([['a'], 'b'])), true);
  assert.equal(Arrays.deepEquals(A([['a'], 'b']), A([['a'], 'c'])), false);
  assert.equal(Arrays.deepEquals(A([[1], 'b']), A(['b', [1]])), false);
  // OpenJDK 21: an array holding itself, in two arrays, is deep equal (the same object: no recursion)
  const self = A([null]);
  self[0] = self;
  const [outer1, outer2] = [A([null]), A([null])];
  outer1[0] = self;
  outer2[0] = self;
  assert.equal(Arrays.deepEquals(outer1, outer2), true);
});

test('Arrays.deepCopy copies a two-dimensional array and each of its rows, the elements as they are (the deepCopy of Room.java:227, Polyline.java:213 and CatalogPieceOfFurniture.java:1019)', () => {
  // a float [][] copied with clone() on every row: new arrays at both levels, the values untouched (a double stays a double: nothing is rounded)
  const source = A([A([1, 0.1]), A([-0, NaN]), A([])]);
  const copy = Arrays.deepCopy(source);
  assert.notEqual(copy, source);
  assert.equal(copy.length, 3);
  for (let i = 0; i < 3; i++) {
    assert.notEqual(copy[i], source[i]);
    assert.equal(copy[i].length, source[i].length);
  }
  assert.deepEqual([copy[0][1], Object.is(copy[1][0], -0), Number.isNaN(copy[1][1])], [0.1, true, true]);
  // changing the copy leaves the source alone
  copy[0][0] = 5;
  assert.equal(source[0][0], 1);
  assert.equal(Arrays.deepCopy(A([])).length, 0);
  // a null array is Java's NullPointerException, a TypeError
  assert.throws(() => Arrays.deepCopy(null), (e) => e.name === 'TypeError');
});

// Arrays.arraycopy (page-code wave, plan 3, Task 3; was System.arraycopy): java.lang.System.arraycopy, onto the same array (overlapping ranges are copied as
// through a temporary array) and onto another one; the eight elements each case leaves are printed by OpenJDK 21, by the program in the "#" lines of
// tests/unit/fixtures/arraycopy/arraycopy.txt.
test('Arrays.arraycopy leaves what java.lang.System.arraycopy leaves, onto the same array and onto another, in number arrays and Float32Arrays', () => {
  const cases = readFileSync(new URL('../fixtures/arraycopy/arraycopy.txt', import.meta.url), 'utf8').split('\n').filter((line) => line !== '' && !line.startsWith('#'));
  assert.equal(cases.length, 22);
  const eight = (first) => Array.from({ length: 8 }, (_, i) => first + i);
  for (const line of cases) {
    const [kind, srcOff, dstOff, size, , ...expected] = line.replace(/[\[\],]/g, '').split(' ');
    const wanted = expected.map(Number);
    for (const make of [(values) => values.slice(), (values) => Float32Array.from(values)]) {
      const source = make(eight(0));
      const destination = kind === 'same' ? source : make(eight(100));
      Arrays.arraycopy(source, Number(srcOff), destination, Number(dstOff), Number(size));
      assert.deepEqual(Array.from(destination), wanted, line);
    }
  }
});

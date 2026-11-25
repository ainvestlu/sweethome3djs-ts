// Unit tests of the core's AspectRatio enum and its wrapper (sh3djs/src/core/model/AspectRatio.ts). A Java enum is a TypeScript enum
// (each constant a number, its ordinal) plus one wrapper object per constant in AspectRatio["_$wrappers"], indexed by that number,
// which carries the constant's value and Java's enum methods; HomeEnvironment, VideoController and AbstractPhotoController read it.
// Expected values: AspectRatio.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/AspectRatio.java`), cited
// AR:<line>, and java.lang.Enum (the JDK): name() is the constant's name as declared, ordinal() its position in the declaration
// from 0, and compareTo(E o) is `self.ordinal - other.ordinal` (values checked with AspectRatio.java at bb90e71 compiled and run
// with OpenJDK 21: RATIO_4_3.compareTo(RATIO_16_9) is -2, SQUARE_RATIO.compareTo(FREE_RATIO) is 7). AR:38-40 keeps a Float: the JS
// edition holds the double, so a value is compared rounded to a float (Math.fround), as Java holds it.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore } from '../../support/core.mjs';

const page = loadCore();
const { AspectRatio } = page;
const PageTypeError = vm.runInContext('TypeError', page); // the page's TypeError (its own realm): Java's NullPointerException
const wrapper = (constant) => AspectRatio._$wrappers[constant];

// AR:27-34, in declaration order, with the value each constant is built with
const CONSTANTS = [
  ['FREE_RATIO', null], ['VIEW_3D_RATIO', null], ['RATIO_4_3', 4 / 3], ['RATIO_3_2', 1.5], ['RATIO_16_9', 16 / 9],
  ['RATIO_2_1', 2 / 1], ['RATIO_24_10', 2.4], ['SQUARE_RATIO', 1],
];

test('each constant has its value, or null when not known (AR:27-34, getValue AR:45-47)', () => {
  for (const [name, value] of CONSTANTS) {
    const ratio = wrapper(AspectRatio[name]).getValue();
    if (value === null) {
      assert.equal(ratio, null, name);
    } else {
      assert.equal(Math.fround(ratio), Math.fround(value), name);
    }
  }
});

test('name() and ordinal() are the name and the position of the constant in AR:27-34 (java.lang.Enum)', () => {
  CONSTANTS.forEach(([name], ordinal) => {
    assert.equal(AspectRatio[name], ordinal, name);
    assert.equal(wrapper(AspectRatio[name]).name(), name);
    assert.equal(wrapper(AspectRatio[name]).ordinal(), ordinal);
  });
  assert.equal(Object.keys(AspectRatio._$wrappers).length, 8);
});

test('compareTo(AspectRatio) is the difference of the ordinals (java.lang.Enum), given a wrapper or a constant', () => {
  const ratio4x3 = wrapper(AspectRatio.RATIO_4_3);
  assert.equal(ratio4x3.compareTo(wrapper(AspectRatio.RATIO_16_9)), -2);
  assert.equal(wrapper(AspectRatio.SQUARE_RATIO).compareTo(wrapper(AspectRatio.FREE_RATIO)), 7);
  assert.equal(ratio4x3.compareTo(ratio4x3), 0);
  // a Java enum value is a number in the JS edition, so the wrapper also takes a constant (nothing calls compareTo today)
  assert.equal(ratio4x3.compareTo(AspectRatio.RATIO_16_9), -2);
  assert.equal(wrapper(AspectRatio.SQUARE_RATIO).compareTo(AspectRatio.FREE_RATIO), 7);
  assert.equal(ratio4x3.compareTo(AspectRatio.RATIO_4_3), 0);
});

test('compareTo(null) throws, as java.lang.Enum.compareTo does (a NullPointerException) (defect 21)', () => {
  // java.lang.Enum.compareTo(E o) reads o's class and ordinal: a null o throws (java.lang.Comparable: "NullPointerException - if
  // the specified object is null"; RATIO_4_3.compareTo(null) throws java.lang.NullPointerException with AspectRatio.java at bb90e71
  // compiled and run with OpenJDK 21)
  assert.throws(() => wrapper(AspectRatio.RATIO_4_3).compareTo(null), (e) => e instanceof PageTypeError);
  assert.throws(() => wrapper(AspectRatio.FREE_RATIO).compareTo(null), (e) => e instanceof PageTypeError);
});

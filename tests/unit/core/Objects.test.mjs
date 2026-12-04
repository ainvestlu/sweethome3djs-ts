// Unit tests of the java.util.Objects bridge of the page, sh3djs/src/core.js ("Various classes of OpenJDK 8 translated to Javascript").
// Expected values: java.util.Objects.checkIndex(int, int) (JDK 9 and later; java.util.ArrayList.get checks its index with it):
// "Returns: index if it is within bounds of the range; Throws: IndexOutOfBoundsException - if the index is out of bounds", with the
// message "Index <index> out of bounds for length <length>" (printed by OpenJDK 21: `Objects.checkIndex(2, 2)`, `(-1, 2)`, `(0, 0)`).
// Objects.checkArrayIndex, not a method of java.util.Objects, is the bounds check of a Java array access: an
// ArrayIndexOutOfBoundsException (a subclass of IndexOutOfBoundsException) with the same message (printed by OpenJDK 21 reading
// index 2 and -1 of a `float[2]` and index 0 of a `float[0][]`).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const { Objects } = loadCore();
const outOfBounds = (message) => (e) => e.message === message && e.__classes.includes('java.lang.IndexOutOfBoundsException');

test('Objects.checkIndex returns an index within [0, length) and throws IndexOutOfBoundsException otherwise (java.util.Objects.checkIndex) (defect 29)', () => {
  assert.equal(Objects.checkIndex(1, 2), 1);
  assert.equal(Objects.checkIndex(0, 1), 0);
  assert.throws(() => Objects.checkIndex(2, 2), outOfBounds('Index 2 out of bounds for length 2'));
  assert.throws(() => Objects.checkIndex(-1, 2), outOfBounds('Index -1 out of bounds for length 2'));
  assert.throws(() => Objects.checkIndex(0, 0), outOfBounds('Index 0 out of bounds for length 0'));
});

test('Objects.checkArrayIndex returns an index within [0, length) and throws an array access\'s ArrayIndexOutOfBoundsException otherwise', () => {
  const arrayOutOfBounds = (message) => (e) => outOfBounds(message)(e) && e.__classes.includes('java.lang.ArrayIndexOutOfBoundsException');
  assert.equal(Objects.checkArrayIndex(1, 2), 1);
  assert.equal(Objects.checkArrayIndex(0, 1), 0);
  assert.throws(() => Objects.checkArrayIndex(2, 2), arrayOutOfBounds('Index 2 out of bounds for length 2'));
  assert.throws(() => Objects.checkArrayIndex(-1, 2), arrayOutOfBounds('Index -1 out of bounds for length 2'));
  assert.throws(() => Objects.checkArrayIndex(0, 0), arrayOutOfBounds('Index 0 out of bounds for length 0'));
});

test('Objects.checkIndex and checkArrayIndex list the Java classes of their exceptions, each its own list', () => {
  // docs/TESTING.md, "Java exceptions in the core": the class and its superclasses, ArrayIndexOutOfBoundsException after Throwable
  const classesOf = (f) => { try { f(); } catch (e) { return e.__classes; } return null; };
  const base = ['java.lang.Throwable', 'java.lang.IndexOutOfBoundsException', 'java.lang.Object', 'java.lang.RuntimeException',
    'java.lang.Exception'];
  const first = classesOf(() => Objects.checkArrayIndex(1, 1));
  assert.deepEqual(Array.from(first), ['java.lang.Throwable', 'java.lang.ArrayIndexOutOfBoundsException', ...base.slice(1)]);
  assert.deepEqual(Array.from(classesOf(() => Objects.checkIndex(1, 1))), base);
  first.pop();
  assert.equal(classesOf(() => Objects.checkArrayIndex(1, 1)).length, 6);
});

test('Objects.implementsInterface is true when the value\'s class lists the interface: a null value, a class without a list and another interface are false', () => {
  // Java's `value instanceof Interface` (JLS 15.20.2: false for null); the list is JSweet's __interfaces marker of the class
  function WithList() {}
  WithList.__interfaces = ['a.B', 'a.C'];
  function WithoutList() {}
  assert.equal(Objects.implementsInterface(new WithList(), 'a.B'), true);
  assert.equal(Objects.implementsInterface(new WithList(), 'a.C'), true);
  assert.equal(Objects.implementsInterface(new WithList(), 'a.D'), false);
  assert.equal(Objects.implementsInterface(new WithoutList(), 'a.B'), false);
  assert.equal(Objects.implementsInterface('text', 'a.B'), false);
  assert.equal(Objects.implementsInterface(null, 'a.B'), false);
  assert.equal(Objects.implementsInterface(undefined, 'a.B'), false);
  // an object with no constructor
  assert.equal(Objects.implementsInterface(Object.create(null), 'a.B'), false);
});

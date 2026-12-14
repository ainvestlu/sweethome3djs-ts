// Unit tests of the java.util.Objects bridge of the page, sh3djs/src/bridges/Objects.ts (Objects, with identityHashCode, which stands for java.lang.System.identityHashCode).
// Expected values: java.util.Objects.checkIndex(int, int) (JDK 9 and later; java.util.ArrayList.get checks its index with it):
// "Returns: index if it is within bounds of the range; Throws: IndexOutOfBoundsException - if the index is out of bounds", with the
// message "Index <index> out of bounds for length <length>" (printed by OpenJDK 21: `Objects.checkIndex(2, 2)`, `(-1, 2)`, `(0, 0)`).
// Objects.checkArrayIndex, not a method of java.util.Objects, is the bounds check of a Java array access: an
// ArrayIndexOutOfBoundsException (a subclass of IndexOutOfBoundsException) with the same message (printed by OpenJDK 21 reading
// index 2 and -1 of a `float[2]` and index 0 of a `float[0][]`).
// Objects.equals (audit pass, Task 5 fix wave): java.util.Objects.equals; the values of numbers, strings, booleans and nulls are printed by OpenJDK 21,
// by the program in the "#" lines of tests/unit/fixtures/float/equals.txt (its F, D and O lines).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { loadCore } from '../support/core.mjs';

const page = loadCore();
const { Objects, Arrays, PropertyChangeSupport, URLContent } = page;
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

const lines = (kind) => readFileSync(new URL('../fixtures/float/equals.txt', import.meta.url), 'utf8').split('\n')
  .filter((line) => line.startsWith(`${kind} `)).map((line) => line.split(' ').slice(1));
const view = new DataView(new ArrayBuffer(8));
const floatOfBits = (hex) => {
  view.setUint32(0, parseInt(hex, 16));
  return view.getFloat32(0);
};
const doubleOfBits = (hex) => {
  view.setBigUint64(0, BigInt(`0x${hex}`));
  return view.getFloat64(0);
};
const OBJECTS = { null: null, a: 'a', b: 'b', true: true, false: false, 5: 5, 0: 0 };

test('Objects.equals gives what java.util.Objects.equals gives OpenJDK 21 for 100 floats, 121 doubles and 49 pairs of null, strings, booleans and integers', () => {
  const floats = lines('F');
  const doubles = lines('D');
  const objects = lines('O');
  assert.deepEqual([floats.length, doubles.length, objects.length], [100, 121, 49]);
  const differing = [
    ...floats.filter(([a, b, , java]) => Objects.equals(floatOfBits(a), floatOfBits(b)) !== (java === '1')),
    ...doubles.filter(([a, b, , java]) => Objects.equals(doubleOfBits(a), doubleOfBits(b)) !== (java === '1')),
    ...objects.filter(([a, b, java]) => Objects.equals(OBJECTS[a], OBJECTS[b]) !== (java === '1'))
  ];
  assert.deepEqual(differing, []);
});

test('Objects.equals asks the first object\'s own equals: two contents of one URL are equal, two other objects only when they are one', () => {
  // Content.equals (URLContent compares the URLs) and Object.equals, the identity, for an object with no equals method (java.util.Objects.equals)
  const one = new URLContent('test://a.png');
  assert.equal(Objects.equals(one, new URLContent('test://a.png')), true);
  assert.equal(Objects.equals(one, new URLContent('test://b.png')), false);
  assert.equal(Objects.equals(one, null), false);
  assert.equal(Objects.equals(null, one), false);
  const plain = {};
  assert.equal(Objects.equals(plain, plain), true);
  assert.equal(Objects.equals(plain, {}), false);
  // an array has no equals either: the identity
  const array = [1];
  assert.equal(Objects.equals(array, array), true);
  assert.equal(Objects.equals(array, [1]), false);
});

test('Objects.equals asks the first object\'s equals even for the same object, as PropertyChangeSupport does; Arrays.equals and deepEquals answer true for it first (printed by OpenJDK 21: the N line)', () => {
  const [arraysEquals, arraysDeepEquals, selfEquals, fired] = lines('N')[0];
  assert.deepEqual([arraysEquals, arraysDeepEquals, selfEquals, fired], ['1', '1', '0', '1']);
  // an object whose equals denies itself
  const never = { equals: () => false };
  assert.equal(Objects.equals(never, never), selfEquals === '1');
  assert.equal(Arrays.equals([never], [never]), arraysEquals === '1');
  assert.equal(Arrays.deepEquals([never], [never]), arraysDeepEquals === '1');
  const events = [];
  const support = new PropertyChangeSupport({});
  support.addPropertyChangeListener((event) => events.push(event.getPropertyName()));
  support.firePropertyChange('p', never, never);
  assert.equal(events.length, Number(fired));
});

test('Objects.requireTarget throws Java\'s NullPointerException message for a null target and returns for any other (not a method of java.util.Objects)', () => {
  // OpenJDK 21's helpful message for `property.name()` on a null local: Cannot invoke "X$Property.name()" because "property" is null
  const pageTypeError = vm.runInContext('TypeError', page);
  for (const missing of [null, undefined]) {
    assert.throws(() => Objects.requireTarget(missing, 'a.B$Property.name()', 'property'),
      (e) => e instanceof pageTypeError && e.message === 'Cannot invoke "a.B$Property.name()" because "property" is null');
  }
  for (const present of [0, '', false, 'NAME', {}]) {
    assert.equal(Objects.requireTarget(present, 'a.B.c()', 'x'), undefined);
  }
});

test('Objects.getClassName gives getClass().getName(): the Java name of a core class, else the constructor\'s name, java.lang.Object with none', () => {
  assert.equal(Objects.getClassName(new page.Wall(0, 0, 1, 1, 1, 1)), 'com.eteks.sweethome3d.model.Wall');
  class Local {}
  assert.equal(Objects.getClassName(new Local()), 'Local');
  assert.equal(Objects.getClassName(Object.create(null)), 'java.lang.Object');
});

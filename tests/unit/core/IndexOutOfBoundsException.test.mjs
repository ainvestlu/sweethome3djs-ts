// Unit tests of the java.lang.IndexOutOfBoundsException bridge of the page, sh3djs/src/core.js ("Various classes of OpenJDK 8
// translated to Javascript"). Expected values: java.lang.IndexOutOfBoundsException(String) (the JDK): getMessage() is the message
// given (printed by OpenJDK 21: `new IndexOutOfBoundsException("Invalid index 3").getMessage()` is "Invalid index 3"), and the
// class extends RuntimeException, Exception and Throwable. The core's form of such an exception is an Error listing those classes
// in __classes (docs/TESTING.md, "Java exceptions in the core").
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageErrorClass } from '../support/core.mjs';

const page = loadCore();
const { IndexOutOfBoundsException } = page;

test('new IndexOutOfBoundsException(String) is an Error with the message and the Java classes (java.lang.IndexOutOfBoundsException)', () => {
  const exception = new IndexOutOfBoundsException('Invalid index 3');
  assert.ok(exception instanceof pageErrorClass(page));
  assert.equal(exception.message, 'Invalid index 3');
  assert.deepEqual(Array.from(exception.__classes), ['java.lang.Throwable', 'java.lang.IndexOutOfBoundsException', 'java.lang.Object',
    'java.lang.RuntimeException', 'java.lang.Exception']);
  // the classes are listed on each exception, not shared: changing one list leaves the next exception's as it is
  exception.__classes.push('x');
  assert.equal(new IndexOutOfBoundsException('y').__classes.length, 5);
});

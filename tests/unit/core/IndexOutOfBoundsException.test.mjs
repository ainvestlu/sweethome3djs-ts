// Unit tests of the java.lang.IndexOutOfBoundsException bridge of the page, sh3djs/src/bridges/Errors.ts (IndexOutOfBoundsError; "Various classes of OpenJDK 8
// translated to Javascript"). Expected values: java.lang.IndexOutOfBoundsException(String) (the JDK): getMessage() is the message
// given (printed by OpenJDK 21: `new IndexOutOfBoundsException("Invalid index 3").getMessage()` is "Invalid index 3"), and the
// class extends RuntimeException, Exception and Throwable. The core's form of such an exception is an Error listing those classes
// in __classes, and an instance of the bridge (docs/TESTING.md, "Java exceptions in the core").
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageErrorClass } from '../support/core.mjs';

const page = loadCore();
const { IndexOutOfBoundsError } = page;

test('new IndexOutOfBoundsException(String) is an Error with the message and the Java classes (java.lang.IndexOutOfBoundsException)', () => {
  const exception = new IndexOutOfBoundsError('Invalid index 3');
  assert.ok(exception instanceof pageErrorClass(page));
  assert.equal(exception.message, 'Invalid index 3');
  assert.deepEqual(Array.from(exception.__classes), ['java.lang.Throwable', 'java.lang.IndexOutOfBoundsException', 'java.lang.Object',
    'java.lang.RuntimeException', 'java.lang.Exception']);
  // the classes are listed on each exception, not shared: changing one list leaves the next exception's as it is
  exception.__classes.push('x');
  assert.equal(new IndexOutOfBoundsError('y').__classes.length, 5);
});

test('an IndexOutOfBoundsException of the bridge answers instanceof, as the other exception bridges do', () => {
  // The other exception bridges of Errors.ts (IllegalArgumentError, IllegalStateError, ...) are made by the same function,
  // so their instances answer instanceof too; a Java catch (IndexOutOfBoundsException e) catches its subclasses
  // ArrayIndexOutOfBoundsException and StringIndexOutOfBoundsException (the JDK's class hierarchy), which the core makes from this
  // bridge (Objects.checkArrayIndex; ObjectProperty, java.lang.String.charAt's)
  assert.ok(new page.IllegalArgumentError('x') instanceof page.IllegalArgumentError);
  const exception = new IndexOutOfBoundsError('Invalid index 3');
  assert.ok(exception instanceof IndexOutOfBoundsError);
  assert.ok(exception instanceof pageErrorClass(page));
  assert.equal(exception.constructor, IndexOutOfBoundsError);
  // still an Error made by Error: its name, its toString and its stack are an Error's
  assert.equal(exception.name, 'Error');
  assert.equal(String(exception), 'Error: Invalid index 3');
  assert.equal(typeof exception.stack, 'string');
  assert.throws(() => page.Objects.checkArrayIndex(2, 2), (e) => e instanceof IndexOutOfBoundsError
    && e.__classes[1] === 'java.lang.ArrayIndexOutOfBoundsException');
  assert.throws(() => new page.ObjectProperty('').getDisplayedName(), (e) => e instanceof IndexOutOfBoundsError
    && e.__classes[1] === 'java.lang.StringIndexOutOfBoundsException');
});

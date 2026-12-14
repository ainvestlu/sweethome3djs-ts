// Unit tests of the java.lang.NumberFormatException bridge of the page, sh3djs/src/bridges/Errors.ts (NumberFormatError; "Various classes of OpenJDK 8 translated
// to Javascript"), which Float.parseFloat throws. Expected values: java.lang.NumberFormatException(String) (the JDK): getMessage() is
// the message given (printed by OpenJDK 21: `new NumberFormatException("multiple points").getMessage()` is "multiple points"), and the
// class extends IllegalArgumentException, RuntimeException, Exception and Throwable. The core's form of such an exception is an Error
// listing those classes in __classes, and an instance of the bridge, as IndexOutOfBoundsException is (docs/TESTING.md, "Java
// exceptions in the core").
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageErrorClass } from '../support/core.mjs';

const page = loadCore();
const { NumberFormatError } = page;

test('new NumberFormatException(String) is an Error with the message and the Java classes (java.lang.NumberFormatException)', () => {
  const exception = new NumberFormatError('multiple points');
  assert.ok(exception instanceof pageErrorClass(page));
  assert.ok(exception instanceof NumberFormatError);
  assert.equal(exception.constructor, NumberFormatError);
  assert.equal(exception.message, 'multiple points');
  // IllegalArgumentException's classes with NumberFormatException added after Throwable, as a subclass of a bridged exception is
  assert.deepEqual(Array.from(exception.__classes), ['java.lang.Throwable', 'java.lang.NumberFormatException',
    'java.lang.IllegalArgumentException', 'java.lang.Object', 'java.lang.RuntimeException', 'java.lang.Exception']);
  // the classes are listed on each exception, not shared
  exception.__classes.push('x');
  assert.equal(new NumberFormatError('y').__classes.length, 6);
  // an Error made by Error: its name, its toString and its stack are an Error's; not an instance of the IllegalArgumentException
  // bridge (a plain object), which only __classes names
  assert.equal(String(exception), 'Error: multiple points');
  assert.equal(typeof exception.stack, 'string');
  assert.ok(!(exception instanceof page.IllegalArgumentError));
});

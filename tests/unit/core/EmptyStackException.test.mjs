// Unit tests of the java.util.EmptyStackException bridge of the page, sh3djs/src/bridges/Errors.ts (EmptyStackError; "Various classes of OpenJDK 8 translated to
// Javascript"), which XMLWriter.writeEndElement throws when no element is open (java.util.Stack.pop). Expected values:
// java.util.EmptyStackException() (the JDK): getMessage() is null (printed by OpenJDK 21: `new Stack<String>().pop()` throws
// "java.util.EmptyStackException", whose getMessage() is null), and the class extends RuntimeException, Exception and Throwable. The
// core's form of such an exception is an Error listing those classes in __classes, and an instance of the bridge, as
// IndexOutOfBoundsException is (docs/TESTING.md, "Java exceptions in the core").
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageErrorClass } from '../support/core.mjs';

const page = loadCore();
const { EmptyStackError } = page;

test('new EmptyStackException() is an Error with no message and the Java classes (java.util.EmptyStackException)', () => {
  const exception = new EmptyStackError();
  assert.ok(exception instanceof pageErrorClass(page));
  assert.ok(exception instanceof EmptyStackError);
  assert.equal(exception.constructor, EmptyStackError);
  // Java's message is null: the Error has no message of its own, so it reads Error's empty one
  assert.ok(!Object.prototype.hasOwnProperty.call(exception, 'message'));
  assert.equal(exception.message, '');
  assert.deepEqual(Array.from(exception.__classes), ['java.lang.Throwable', 'java.util.EmptyStackException', 'java.lang.Object',
    'java.lang.RuntimeException', 'java.lang.Exception']);
  // the classes are listed on each exception, not shared
  exception.__classes.push('x');
  assert.equal(new EmptyStackError().__classes.length, 5);
  // an Error made by Error: its name, its toString and its stack are an Error's
  assert.equal(String(exception), 'Error');
  assert.equal(typeof exception.stack, 'string');
});

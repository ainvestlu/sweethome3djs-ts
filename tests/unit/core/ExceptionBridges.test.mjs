// Unit tests of the exception bridges of src/bridges/Errors.ts that the core throws for java.lang.IllegalArgumentException,
// IllegalStateException and UnsupportedOperationException, and java.text.ParseException (item 57 of docs/REFACTOR.md): each is
// made by the one function that makes every bridge, errorClass (an Error, an instance of the bridge, the Java classes in __classes;
// docs/TESTING.md, "Java exceptions in the core"). The bridges are named after the Java class with JavaScript's Error suffix (page-code wave, plan 3, P3-A). Expected values: the JDK's class hierarchy, printed by OpenJDK 21 (the program in
// tests/unit/fixtures/exceptions/classes.txt).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadCore, pageErrorClass } from '../support/core.mjs';

const page = loadCore();
const PageError = pageErrorClass(page);

// "<class> <superclass> <superclass> ..." per line, up to Object: what OpenJDK 21 prints for each class
const hierarchy = Object.fromEntries(fs.readFileSync(new URL('../fixtures/exceptions/classes.txt', import.meta.url), 'utf8')
  .split('\n').filter((line) => line !== '' && !line.startsWith('#')).map((line) => {
    const [javaClass, ...superclasses] = line.split(' ');
    return [javaClass, superclasses];
  }));

for (const [name, javaClass] of [['IllegalArgumentError', 'java.lang.IllegalArgumentException'],
  ['IllegalStateError', 'java.lang.IllegalStateException'], ['UnsupportedOperationError', 'java.lang.UnsupportedOperationException'],
  ['ParseError', 'java.text.ParseException']]) {
  test(`${name} is an Error of the bridge that lists its Java classes (${javaClass})`, () => {
    const Bridge = page[name];
    const exception = new Bridge('m');
    assert.ok(exception instanceof Bridge);
    assert.ok(exception instanceof PageError);
    assert.equal(exception.constructor, Bridge);
    assert.equal(Bridge.name, name);
    assert.equal(exception.message, 'm');
    assert.equal(typeof exception.stack, 'string');
    // Throwable first, then the class, then the JDK's superclasses (JSweet lists Object before them, and Throwable only first)
    assert.deepEqual(Array.from(exception.__classes).slice(0, 2), ['java.lang.Throwable', javaClass]);
    assert.deepEqual(Array.from(exception.__classes).slice(2).sort(),
      hierarchy[javaClass].filter((c) => c !== 'java.lang.Throwable').sort());
    // each exception has its own list: a subclass splices its class in without changing the others
    exception.__classes.splice(1, 0, 'x');
    assert.deepEqual(Array.from(new Bridge('n').__classes).slice(0, 2), ['java.lang.Throwable', javaClass]);
  });

  test(`${name} without a message has Error's empty one, and a null message stays null (Throwable.getMessage: null)`, () => {
    const Bridge = page[name];
    assert.equal(new Bridge().message, '');
    assert.equal(Object.hasOwn(new Bridge(), 'message'), false);
    assert.equal(new Bridge(null).message, null);
  });
}

test('the bridges are distinct classes: an IllegalStateError is no IllegalArgumentError', () => {
  assert.equal(new page.IllegalStateError('x') instanceof page.IllegalArgumentError, false);
  assert.equal(new page.UnsupportedOperationError('x') instanceof page.IllegalStateError, false);
});

test('ParseError keeps its error offset (java.text.ParseException.getErrorOffset)', () => {
  const exception = new page.ParseError('12x', 2);
  assert.equal(exception.message, '12x');
  assert.equal(exception.errorOffset, 2);
});

test('IllegalHomonymException, an IllegalArgumentError (IHE:26), lists its own Java class after Throwable', () => {
  const exception = new page.IllegalHomonymException('Homonym');
  assert.ok(exception instanceof page.IllegalHomonymException);
  assert.ok(exception instanceof page.IllegalArgumentError);
  assert.ok(exception instanceof PageError);
  assert.equal(exception.message, 'Homonym');
  assert.deepEqual(Array.from(exception.__classes).slice(0, 3),
    ['java.lang.Throwable', 'com.eteks.sweethome3d.model.IllegalHomonymException', 'java.lang.IllegalArgumentException']);
});

const ERRORS = ['IllegalArgument', 'IllegalState', 'UnsupportedOperation', 'NoSuchElement', 'IndexOutOfBounds', 'Arithmetic', 'NumberFormat',
  'EmptyStack', 'ConcurrentModification', 'ClassCast', 'Parse'];

test('errorClass and the eleven *Error bridges are globals of the page, usable with instanceof; the Java-style names and the helper\'s internals are not (P3-A)', () => {
  assert.equal(typeof page.errorClass, 'function');
  for (const stem of ERRORS) {
    const Bridge = page[`${stem}Error`];
    assert.equal(typeof Bridge, 'function', `${stem}Error`);
    assert.equal(Bridge.name, `${stem}Error`);
    const error = stem === 'Parse' ? new Bridge('m', 3) : new Bridge('m');
    assert.ok(error instanceof Bridge);
    assert.ok(error instanceof PageError);
    // the Java class is the first of __classes after Throwable, and the rest of the list ends at Object's superclass chain
    assert.equal(error.__classes[0], 'java.lang.Throwable');
    assert.match(error.__classes[1], new RegExp(`^java\\.(lang|util|text)\\.${stem}Exception$`));
    // the Java-style name is gone: the page has no such global
    assert.equal(Reflect.get(page, `${stem}Exception`), undefined, `${stem}Exception`);
  }
  assert.equal(Reflect.get(page, 'javaException'), undefined);
  // what is private to the errors section stays private: the list of the common superclasses, the constructor and its internals, the types (which have no value)
  for (const leaked of ['RUNTIME_EXCEPTION', 'Bridge', 'BridgedError', 'BridgedErrorConstructor', 'ClassCastErrorConstructor', '__spreadArray']) {
    assert.equal(Reflect.get(page, leaked), undefined, leaked);
  }
});

test('errorClass names the class, lists Throwable, the Java class and its superclasses, and hands the arguments to init (a null message stays null)', () => {
  const Custom = page.errorClass('CustomError', 'com.example.Custom', ['java.lang.Object', 'java.lang.Exception'], function (error, args) {
    error.args = Array.from(args);
  });
  assert.equal(Custom.name, 'CustomError');
  const error = new Custom('text', 7);
  assert.deepEqual(error.args, ['text', 7]);
  assert.deepEqual(Array.from(error.__classes), ['java.lang.Throwable', 'com.example.Custom', 'java.lang.Object', 'java.lang.Exception']);
  assert.equal(error.message, 'text');
  assert.equal(new Custom(null).message, null);
  assert.equal(new Custom().message, '');
  assert.equal(Object.getPrototypeOf(Object.getPrototypeOf(error)), PageError.prototype);
});

// Unit tests of the exception bridges of src/core.js that the core throws for java.lang.IllegalArgumentException,
// IllegalStateException and UnsupportedOperationException, and java.text.ParseException (item 57 of docs/REFACTOR.md): each is
// made by the one function that makes every bridge (an Error, an instance of the bridge, the Java classes in __classes;
// docs/TESTING.md, "Java exceptions in the core"). Expected values: the JDK's class hierarchy, printed by OpenJDK 21 (the program in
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

for (const [name, javaClass] of [['IllegalArgumentException', 'java.lang.IllegalArgumentException'],
  ['IllegalStateException', 'java.lang.IllegalStateException'], ['UnsupportedOperationException', 'java.lang.UnsupportedOperationException'],
  ['ParseException', 'java.text.ParseException']]) {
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

test('the bridges are distinct classes: an IllegalStateException is no IllegalArgumentException', () => {
  assert.equal(new page.IllegalStateException('x') instanceof page.IllegalArgumentException, false);
  assert.equal(new page.UnsupportedOperationException('x') instanceof page.IllegalStateException, false);
});

test('ParseException keeps its error offset (java.text.ParseException.getErrorOffset)', () => {
  const exception = new page.ParseException('12x', 2);
  assert.equal(exception.message, '12x');
  assert.equal(exception.errorOffset, 2);
});

test('IllegalHomonymException, an IllegalArgumentException (IHE:26), lists its own Java class after Throwable', () => {
  const exception = new page.IllegalHomonymException('Homonym');
  assert.ok(exception instanceof page.IllegalHomonymException);
  assert.ok(exception instanceof page.IllegalArgumentException);
  assert.ok(exception instanceof PageError);
  assert.equal(exception.message, 'Homonym');
  assert.deepEqual(Array.from(exception.__classes).slice(0, 3),
    ['java.lang.Throwable', 'com.eteks.sweethome3d.model.IllegalHomonymException', 'java.lang.IllegalArgumentException']);
});

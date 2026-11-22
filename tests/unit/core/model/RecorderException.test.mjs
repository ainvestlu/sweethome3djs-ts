// Unit tests of the core's recorder exceptions' constructors (sh3djs/src/core/model/*RecorderException.ts).
// Expected values: RecorderException.java, DamagedHomeRecorderException.java, InterruptedRecorderException.java and
// NotEnoughSpaceRecorderException.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/RecorderException.java`),
// cited RE:<line>, DE:<line>, IE:<line>, NE:<line>.
// A Java exception without a message answers getMessage() with null; the JavaScript Error has the empty string instead, which is
// what the tests below read as "no message".
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore, pageArray, plain } from '../../support/core.mjs';

const page = loadCore();
// the page's own Error (the test's Error is another realm's, which `instanceof` and the constructor's cause check tell apart)
const PageError = vm.runInContext('Error', page);
const { RecorderException, DamagedHomeRecorderException, InterruptedRecorderException, NotEnoughSpaceRecorderException, Home, URLContent } = page;

test('RecorderException() has no message', () => {
  // RE:32-34: super()
  const error = new RecorderException();
  assert.ok(error instanceof PageError);
  assert.ok(error instanceof RecorderException);
  assert.equal(error.message, '');
});

test('RecorderException(String) keeps the message', () => {
  // RE:39-41: super(message)
  const error = new RecorderException('disk full');
  assert.ok(error instanceof PageError);
  assert.ok(error instanceof RecorderException);
  assert.equal(error.message, 'disk full');
});

test('RecorderException(String, Throwable) keeps the message', () => {
  // RE:47-49: super(message, cause); the message is the first argument
  const cause = new PageError('low level');
  const error = new RecorderException('cannot write', cause);
  assert.ok(error instanceof PageError);
  assert.ok(error instanceof RecorderException);
  assert.equal(error.message, 'cannot write');
  // RE:47-49 super(message, cause): Throwable keeps the cause (getCause(), the standard `cause` of a JavaScript Error)
  assert.equal(error.cause, cause);
});

test('InterruptedRecorderException() has no message and is a RecorderException', () => {
  // IE:32-34: super()
  const error = new InterruptedRecorderException();
  assert.ok(error instanceof RecorderException);
  assert.equal(error.message, '');
});

test('InterruptedRecorderException(String) keeps the message', () => {
  // IE:39-41: super(message)
  const error = new InterruptedRecorderException('cancelled');
  assert.ok(error instanceof RecorderException);
  assert.equal(error.message, 'cancelled');
});

test('NotEnoughSpaceRecorderException(String, long) keeps the message and the missing space', () => {
  // NE:30-33: super(message); missingSpace = missingSpace; getter NE:38
  const error = new NotEnoughSpaceRecorderException('no room', 123456789);
  assert.ok(error instanceof RecorderException);
  assert.equal(error.message, 'no room');
  assert.equal(error.getMissingSpace(), 123456789);
});

test('DamagedHomeRecorderException(Home, List) keeps the home and the invalid content and has no message', () => {
  // DE:38-43: super(); damagedHome and invalidContent stored; getters DE:60, 67
  const home = new Home();
  const content = new URLContent('test://missing.obj');
  const error = new DamagedHomeRecorderException(home, pageArray(page, [content]));
  assert.ok(error instanceof RecorderException);
  assert.equal(error.getDamagedHome(), home);
  assert.deepEqual(plain(error.getInvalidContent()), [content]);
  assert.equal(error.message, '');
});

test('DamagedHomeRecorderException(Home, List, String) keeps the message too', () => {
  // DE:48-54: super(message)
  const home = new Home();
  const content = new URLContent('test://missing.obj');
  const error = new DamagedHomeRecorderException(home, pageArray(page, [content]), 'damaged');
  assert.ok(error instanceof RecorderException);
  assert.equal(error.getDamagedHome(), home);
  assert.deepEqual(plain(error.getInvalidContent()), [content]);
  assert.equal(error.message, 'damaged');
});

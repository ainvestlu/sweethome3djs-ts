// Unit tests of the core's recorder exceptions' constructors (sh3djs/src/core/model/*RecorderException.ts).
// Expected values: RecorderException.java, DamagedHomeRecorderException.java, InterruptedRecorderException.java and
// NotEnoughSpaceRecorderException.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/RecorderException.java`),
// cited RE:<line>, DE:<line>, IE:<line>, NE:<line>; Room.java at bb90e71, cited Room:<line>.
// A Java exception without a message answers getMessage() with null; the JavaScript Error has the empty string instead, which is
// what the tests below read as "no message".
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray, pageError, pageErrorClass, plain } from '../../support/core.mjs';

const page = loadCore();
// the page's own Error constructor (the test's Error is another realm's)
const PageError = pageErrorClass(page);
const { RecorderException, DamagedHomeRecorderException, InterruptedRecorderException, NotEnoughSpaceRecorderException, Home, Room, URLContent,
  IllegalArgumentException } = page;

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
  const cause = pageError(page, 'low level');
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

test('RecorderException(String, Throwable) keeps a cause the core threw as a Java exception (an Error carrying __classes)', () => {
  // Room:315-317: removePoint throws an IndexOutOfBoundsException, a Throwable; RE:47-49 super(message, cause) keeps it
  const room = new Room(pageArray(page, [[0, 0], [100, 0], [100, 100]]));
  let cause = null;
  try {
    room.removePoint(3);
  } catch (e) {
    cause = e;
  }
  assert.notEqual(cause, null);
  const error = new RecorderException('cannot write', cause);
  assert.ok(error instanceof RecorderException);
  assert.equal(error.message, 'cannot write');
  assert.equal(error.cause, cause);
});

// Review Focus 4: null where Java takes an object (a String, a Throwable, a Home, a List)
test('RecorderException with a null message or a null cause: getMessage() and getCause() are null', () => {
  // RE:39-41 super(null): Throwable's message is null
  assert.equal(new RecorderException(null).message, null);
  // RE:47-49 super(message, null): getCause() null
  const withNullCause = new RecorderException('cannot write', null);
  assert.equal(withNullCause.message, 'cannot write');
  assert.equal(withNullCause.cause, null);
  const allNull = new RecorderException(null, null);
  assert.ok(allNull instanceof RecorderException);
  assert.equal(allNull.message, null);
  assert.equal(allNull.cause, null);
});

test('InterruptedRecorderException(null) and NotEnoughSpaceRecorderException(null, long) have a null message', () => {
  // IE:39-41 super(null); NE:30-33 super(null)
  const interrupted = new InterruptedRecorderException(null);
  assert.ok(interrupted instanceof InterruptedRecorderException);
  assert.equal(interrupted.message, null);
  const space = new NotEnoughSpaceRecorderException(null, 0);
  assert.ok(space instanceof NotEnoughSpaceRecorderException);
  assert.equal(space.message, null);
  assert.equal(space.getMissingSpace(), 0);
});

test('DamagedHomeRecorderException with a null home, a null list or a null message keeps the nulls', () => {
  // DE:38-43 and DE:48-54: the fields take the arguments as they are; super(null) leaves the message null
  const noMessage = new DamagedHomeRecorderException(null, null);
  assert.ok(noMessage instanceof DamagedHomeRecorderException);
  assert.equal(noMessage.getDamagedHome(), null);
  assert.equal(noMessage.getInvalidContent(), null);
  assert.equal(noMessage.message, '');
  const withMessage = new DamagedHomeRecorderException(null, null, 'damaged');
  assert.equal(withMessage.getDamagedHome(), null);
  assert.equal(withMessage.getInvalidContent(), null);
  assert.equal(withMessage.message, 'damaged');
  const home = new Home();
  const nullMessage = new DamagedHomeRecorderException(home, null, null);
  assert.equal(nullMessage.getDamagedHome(), home);
  assert.equal(nullMessage.getInvalidContent(), null);
  assert.equal(nullMessage.message, null);
});

// Review Focus 2: each subclass constructed, the fields its guards defaulted hold what the Java constructor stores
test('the subclasses\' fields hold the constructor\'s arguments, and each is a RecorderException and an Error of the page', () => {
  // NE:30-33: missingSpace = missingSpace (a long: 0 and a large value kept)
  for (const missing of [0, 1, 2 ** 40]) {
    const error = new NotEnoughSpaceRecorderException('no room', missing);
    assert.equal(error.getMissingSpace(), missing);
    assert.equal(Object.getPrototypeOf(error), NotEnoughSpaceRecorderException.prototype);
  }
  // DE:38-43: damagedHome and invalidContent stored, whichever constructor
  const home = new Home();
  const content = pageArray(page, []);
  for (const error of [new DamagedHomeRecorderException(home, content), new DamagedHomeRecorderException(home, content, 'm')]) {
    assert.equal(error.getDamagedHome(), home);
    assert.equal(error.getInvalidContent(), content);
    assert.equal(Object.getPrototypeOf(error), DamagedHomeRecorderException.prototype);
    assert.ok(error instanceof RecorderException);
    assert.ok(error instanceof PageError);
  }
  for (const error of [new InterruptedRecorderException(), new InterruptedRecorderException('m')]) {
    assert.equal(Object.getPrototypeOf(error), InterruptedRecorderException.prototype);
    assert.ok(error instanceof PageError);
  }
});

test('RecorderException(String, Throwable) keeps a cause made by a bridge of src/core.js (an IllegalArgumentException, not a JS Error) (defect 17)', () => {
  // RE:47-49: super(message, cause) takes any Throwable; java.lang.IllegalArgumentException is one (the JS edition's bridge is a
  // plain function of src/core.js, not an Error)
  const cause = new IllegalArgumentException('bad argument');
  const error = new RecorderException('cannot write', cause);
  assert.ok(error instanceof RecorderException);
  assert.equal(error.message, 'cannot write');
  assert.equal(error.cause, cause);
});

test('a cause is a Throwable as the core holds one: an Error, or a bridged exception of src/core.js, which is no Error (item 15)', () => {
  // RE:47-49 takes any Throwable. sweethome3djs.d.ts types the cause `Throwable | null`: an Error, or one of the bridged exceptions,
  // declared (since item 15) as what they are, objects with a message that are not Errors, as this pins
  const { NullPointerException, IllegalStateException, UnsupportedOperationException, InternalError, NoSuchElementException } = page;
  for (const Bridge of [IllegalArgumentException, NullPointerException, IllegalStateException, UnsupportedOperationException,
    InternalError, NoSuchElementException]) {
    const cause = new Bridge('m');
    assert.equal(cause instanceof PageError, false, Bridge.name);
    assert.equal(cause.message, 'm', Bridge.name);
    assert.equal(new RecorderException('cannot write', cause).cause, cause, Bridge.name);
  }
  const error = pageError(page, 'low level');
  assert.equal(new RecorderException('cannot write', error).cause, error);
});

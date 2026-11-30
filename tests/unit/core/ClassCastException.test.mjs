// Unit tests of the java.lang.ClassCastException bridge of the page, sh3djs/src/core.js (the io wave, Task 4: HomeXMLHandler casts a
// camera read as the observer camera, HomeXMLHandler.java:642). Expected values: java.lang.ClassCastException(String) extends
// RuntimeException, Exception and Throwable; the message of a failed cast is printed by OpenJDK 21 (`(ObserverCamera)new Camera(...)`
// in a program of the application's class path): "class com.eteks.sweethome3d.model.Camera cannot be cast to class
// com.eteks.sweethome3d.model.ObserverCamera (com.eteks.sweethome3d.model.Camera and com.eteks.sweethome3d.model.ObserverCamera are
// in unnamed module of loader 'app')". The core's form of such an exception is an Error listing those classes in __classes, and an
// instance of the bridge, as IndexOutOfBoundsException is (docs/TESTING.md, "Java exceptions in the core").
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageErrorClass } from '../support/core.mjs';

const page = loadCore();
const { ClassCastException } = page;

test('new ClassCastException(message) is an Error with the message and the Java classes (java.lang.ClassCastException)', () => {
  const exception = new ClassCastException('cannot cast');
  assert.ok(exception instanceof pageErrorClass(page));
  assert.ok(exception instanceof ClassCastException);
  assert.equal(exception.constructor, ClassCastException);
  assert.equal(exception.message, 'cannot cast');
  assert.deepEqual(Array.from(exception.__classes), ['java.lang.Throwable', 'java.lang.ClassCastException', 'java.lang.Object',
    'java.lang.RuntimeException', 'java.lang.Exception']);
  // the classes are listed on each exception, not shared
  exception.__classes.push('x');
  assert.equal(new ClassCastException('m').__classes.length, 5);
  assert.equal(String(exception), 'Error: cannot cast');
  assert.equal(typeof exception.stack, 'string');
});

test('ClassCastException.cannotCast(fromClass, toClass) has OpenJDK 21\'s message for two classes of the application', () => {
  const exception = ClassCastException.cannotCast('com.eteks.sweethome3d.model.Camera', 'com.eteks.sweethome3d.model.ObserverCamera');
  assert.ok(exception instanceof ClassCastException);
  assert.equal(exception.message, 'class com.eteks.sweethome3d.model.Camera cannot be cast to class '
    + 'com.eteks.sweethome3d.model.ObserverCamera (com.eteks.sweethome3d.model.Camera and '
    + 'com.eteks.sweethome3d.model.ObserverCamera are in unnamed module of loader \'app\')');
});

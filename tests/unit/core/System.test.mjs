// Unit tests of the java.lang.System.identityHashCode bridge of the page, Objects.identityHashCode of sh3djs/src/bridges/Objects.ts.
// Expected values: java.lang.System.identityHashCode(Object) (JDK 21 API): "Returns the same hash code for the given object as would be
// returned by the default method hashCode(), whether or not the given object's class overrides hashCode(). The hash code for the
// null reference is zero." The value itself is unspecified (it differs from run to run); java.lang.Object.hashCode() adds that it
// is an int and the same at every call on the same object.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const { Objects } = loadCore();

test('System.identityHashCode is 0 for null, an int, and the same at every call on the same object (java.lang.System.identityHashCode) (defect 25)', () => {
  assert.equal(Objects.identityHashCode(null), 0);
  assert.equal(Objects.identityHashCode(undefined), 0); // JavaScript's missing argument is Java's null
  const object = {};
  const hash = Objects.identityHashCode(object);
  assert.equal(hash, hash | 0);
  assert.equal(Objects.identityHashCode(object), hash);
  assert.equal(Objects.identityHashCode(object), hash);
});

test('System.identityHashCode ignores the object\'s own hashCode() (java.lang.System.identityHashCode) (defect 25)', () => {
  const object = { hashCode() { throw new Error('never called'); } };
  const hash = Objects.identityHashCode(object);
  assert.equal(hash, hash | 0);
  assert.equal(Objects.identityHashCode(object), hash);
});

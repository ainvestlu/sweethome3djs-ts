// Unit tests of the core's IllegalHomonymException (sh3djs/src/core/model/IllegalHomonymException.ts), the signature audit's
// defect 4 (docs/AUDIT.md). Expected values: IllegalHomonymException.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/IllegalHomonymException.java`), cited IHE:<line>.
//
// The JS edition's java.lang.IllegalArgumentException is the bridge of src/core.js (`function IllegalArgumentException(message)`,
// declared `class IllegalArgumentException extends Error` in sh3djs/src/core/types/sweethome3djs.d.ts): the core throws it
// wherever the Java throws an IllegalArgumentException (HomeObject, FurnitureCatalog, PatternsCatalog, ...).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';

const page = loadCore();
const { IllegalHomonymException, IllegalArgumentException } = page;

test('the exception is an IllegalArgumentException (IHE:26, extends IllegalArgumentException)', () => {
  assert.equal(new IllegalHomonymException('Homonym') instanceof IllegalArgumentException, true);
  assert.equal(new IllegalHomonymException() instanceof IllegalArgumentException, true);
  assert.equal(new IllegalHomonymException('Homonym') instanceof IllegalHomonymException, true);
});

test('the constructor with a message keeps it (IHE:38-40, super(s))', () => {
  assert.equal(new IllegalHomonymException('Homonym "Chair"').message, 'Homonym "Chair"');
});

test('the default constructor has no message (IHE:32-33: the implicit super() leaves Throwable\'s message null)', () => {
  assert.equal(new IllegalHomonymException().message, null);
});

// Review Focus 4: null where Java takes a String
test('the constructor with a null message keeps it null (IHE:38-40, super(s) with s null: Throwable\'s message null)', () => {
  const error = new IllegalHomonymException(null);
  assert.equal(error instanceof IllegalHomonymException, true);
  assert.equal(error.message, null);
});

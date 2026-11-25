// Unit tests of the java.lang.StringBuilder bridge of the page, sh3djs/src/core.js ("Various classes of OpenJDK 8 translated to
// Javascript"). Expected values: java.lang.StringBuilder (JDK 21 API): a new builder is empty; append(String) adds the string, "If str
// is null, then the four characters "null" are appended", and returns the builder; toString() returns the characters appended
// (printed by OpenJDK 21: "", "a|null", "xy").
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const { StringBuilder } = loadCore();

test('StringBuilder appends strings, "null" for null, and returns itself (java.lang.StringBuilder)', () => {
  const builder = new StringBuilder();
  assert.equal(builder.toString(), '');
  assert.equal(builder.append('a'), builder);
  builder.append('|');
  builder.append(null);
  assert.equal(builder.toString(), 'a|null');
  assert.equal(new StringBuilder().append('x').append('y').toString(), 'xy');
});

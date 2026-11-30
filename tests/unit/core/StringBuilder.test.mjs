// Unit tests of the java.lang.StringBuilder bridge of the page, sh3djs/src/core.js ("Various classes of OpenJDK 8 translated to
// Javascript"). Expected values: java.lang.StringBuilder (JDK 21 API): a new builder is empty; append(String) adds the string, "If str
// is null, then the four characters "null" are appended", and returns the builder; toString() returns the characters appended
// (printed by OpenJDK 21: "", "a|null", "xy"); length() and setLength(int) (the last test).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const page = loadCore();
const { StringBuilder } = page;

test('StringBuilder appends strings, "null" for null, and returns itself (java.lang.StringBuilder)', () => {
  const builder = new StringBuilder();
  assert.equal(builder.toString(), '');
  assert.equal(builder.append('a'), builder);
  builder.append('|');
  builder.append(null);
  assert.equal(builder.toString(), 'a|null');
  assert.equal(new StringBuilder().append('x').append('y').toString(), 'xy');
});

test('StringBuilder.length and setLength count UTF-16 units, cut, pad with \\0 and refuse a negative length as Java does (defect 228)', () => {
  // java.lang.StringBuilder.length() and setLength(int) (AbstractStringBuilder.setLength: newLength < 0 throws
  // StringIndexOutOfBoundsException(newLength), a longer length appends '\0'); printed by OpenJDK 21: "ab" 2, "" 0, "a" + U+1F600 3;
  // "ab" set to 1 is "a", to 4 "ab\u0000\u0000" (length 4), to 0 ""; "a" + U+1F600 set to 2 "a\uD83D"; -1 and -5 throw
  // "String index out of range: -1" / "-5", the builder unchanged
  const { IndexOutOfBoundsException } = page;
  const of = (text) => new StringBuilder().append(text);
  assert.equal(of('ab').length(), 2);
  assert.equal(new StringBuilder().length(), 0);
  assert.equal(of('a😀').length(), 3);
  const cut = of('ab');
  cut.setLength(1);
  assert.equal(cut.toString(), 'a');
  const padded = of('ab');
  padded.setLength(4);
  assert.equal(padded.toString(), 'ab\u0000\u0000');
  assert.equal(padded.length(), 4);
  const emptied = of('ab');
  emptied.setLength(0);
  assert.equal(emptied.toString(), '');
  const split = of('a😀');
  split.setLength(2);
  assert.equal(split.toString(), 'a\uD83D');
  for (const length of [-1, -5]) {
    const builder = of('ab');
    assert.throws(() => builder.setLength(length), (e) => e instanceof IndexOutOfBoundsException
      && e.message === `String index out of range: ${length}`
      && JSON.stringify(Array.from(e.__classes)) === JSON.stringify(['java.lang.Throwable', 'java.lang.StringIndexOutOfBoundsException',
        'java.lang.IndexOutOfBoundsException', 'java.lang.Object', 'java.lang.RuntimeException', 'java.lang.Exception']));
    assert.equal(builder.toString(), 'ab');
  }
});

// Unit tests of the java.io.StringWriter bridge of the page, sh3djs/src/bridges/StringWriter.ts (page-code wave, plan 3, Task 3). Expected values:
// java.io.StringWriter (JDK 21 API): a new writer is empty; write(String) appends the string and returns nothing (Writer.write is void); toString()
// returns the buffer.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const { StringWriter } = loadCore();

test('a StringWriter is empty, appends what write gives it in order and returns nothing from write', () => {
  const writer = new StringWriter();
  assert.equal(writer.toString(), '');
  assert.equal(writer.write('<a>'), undefined);
  writer.write('');
  writer.write('xé</a>');
  assert.equal(writer.toString(), '<a>xé</a>');
  assert.equal(new StringWriter().toString(), '');
});

// The text and runtime bridges are plain globals of the page (page-code wave, plan 3, ruling P3-A, Task 3): Objects, Arrays, Collections, Enums, Strings, Chars,
// Booleans, StringBuilder, StringWriter, Locales, Uuids and KeyStrokes, made by sh3djs/src/bridges/*.ts. The Java-style names they had in src/core.js are gone, and
// so is whatever a bridge keeps private.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore } from '../support/core.mjs';

const page = loadCore();
const read = (name) => Reflect.get(page, name);

test('the text and runtime bridges are globals of the page', () => {
  for (const name of ['Objects', 'Arrays', 'Collections', 'Enums', 'Strings', 'Chars', 'Booleans', 'Locales', 'Uuids', 'KeyStrokes']) {
    assert.equal(typeof read(name), 'object', name);
  }
  for (const name of ['StringBuilder', 'StringWriter']) {
    assert.equal(typeof read(name), 'function', name);
  }
  assert.equal(typeof read('Objects').identityHashCode, 'function');
  assert.equal(typeof read('Arrays').arraycopy, 'function');
  assert.equal(typeof read('Chars').digit, 'function');
  assert.equal(typeof read('Chars').isDecimal, 'function');
  assert.equal(typeof read('Booleans').unbox, 'function');
});

test('System, JavaString, Enum, characterDigit, Locale, UUID, KeyStroke and Boolean.unbox no longer exist, and nothing private of a bridge is a global', () => {
  for (const name of ['System', 'JavaString', 'Enum', 'characterDigit', 'Locale', 'UUID', 'KeyStroke']) {
    assert.equal(read(name), undefined, name);
  }
  assert.equal(vm.runInContext('Boolean.unbox', page), undefined);
  for (const name of ['KEY_CODE_TEXTS', 'decimal', 'identityHashes', 'lastIdentityHash', 'equalArrays', 'digit', 'isDecimal', 'indexOutOfBounds']) {
    assert.equal(read(name), undefined, name);
  }
  assert.equal(read('Arrays').equalArrays, undefined);
  assert.equal(read('Objects').identityHashes, undefined);
  assert.equal(read('KeyStrokes').KEY_CODE_TEXTS, undefined);
  assert.equal(read('Chars').decimal, undefined);
});

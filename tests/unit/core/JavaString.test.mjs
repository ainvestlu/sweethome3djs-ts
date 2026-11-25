// Unit tests of the java.lang.String bridge of the page, sh3djs/src/core.js ("Various classes of OpenJDK 8 translated to Javascript"),
// named JavaString so that it never shadows JavaScript's String. Expected values: java.lang.String.hashCode(): "s[0]*31^(n-1) + s[1]*31^(n-2)
// + ... + s[n-1], using int arithmetic, where s[i] is the ith character" (UTF-16 code units), "the hash value of the empty string is
// zero"; printed by OpenJDK 21.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore } from '../support/core.mjs';

const page = loadCore();
const { JavaString } = page;
const PageTypeError = vm.runInContext('TypeError', page); // the page's TypeError (its own realm)

test('JavaString.hashCode is java.lang.String.hashCode over the UTF-16 code units, in int arithmetic', () => {
  assert.equal(JavaString.hashCode(''), 0);
  assert.equal(JavaString.hashCode('a'), 97);
  assert.equal(JavaString.hashCode('Floors'), 2107197959);
  assert.equal(JavaString.hashCode('Revestimientos ñandú'), 550149921);
  assert.equal(JavaString.hashCode('\uD83D\uDE00'), 1772899); // one emoji, two code units
  assert.equal(JavaString.hashCode('polygenelubricants'), -2147483648); // wraps to Integer.MIN_VALUE
  assert.equal(JavaString.hashCode('Aa'), JavaString.hashCode('BB')); // 2112 both
  assert.equal(JavaString.hashCode('Aa'), 2112);
});

test('JavaString.hashCode of null throws, as a call on a null String does (a NullPointerException)', () => {
  assert.throws(() => JavaString.hashCode(null), (e) => e instanceof PageTypeError);
});

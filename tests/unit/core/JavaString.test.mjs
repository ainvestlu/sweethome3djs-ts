// Unit tests of the java.lang.String bridge of the page, sh3djs/src/bridges/Strings.ts,
// named Strings so that it never shadows JavaScript's String. Expected values: java.lang.String.hashCode(): "s[0]*31^(n-1) + s[1]*31^(n-2)
// + ... + s[n-1], using int arithmetic, where s[i] is the ith character" (UTF-16 code units), "the hash value of the empty string is
// zero"; printed by OpenJDK 21.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { loadCore } from '../support/core.mjs';

const page = loadCore();
const { Strings, IndexOutOfBoundsError } = page;
const PageTypeError = vm.runInContext('TypeError', page); // the page's TypeError (its own realm)

test('JavaString.hashCode is java.lang.String.hashCode over the UTF-16 code units, in int arithmetic', () => {
  assert.equal(Strings.hashCode(''), 0);
  assert.equal(Strings.hashCode('a'), 97);
  assert.equal(Strings.hashCode('Floors'), 2107197959);
  assert.equal(Strings.hashCode('Revestimientos ñandú'), 550149921);
  assert.equal(Strings.hashCode('\uD83D\uDE00'), 1772899); // one emoji, two code units
  assert.equal(Strings.hashCode('polygenelubricants'), -2147483648); // wraps to Integer.MIN_VALUE
  assert.equal(Strings.hashCode('Aa'), Strings.hashCode('BB')); // 2112 both
  assert.equal(Strings.hashCode('Aa'), 2112);
});

test('JavaString.hashCode of null throws, as a call on a null String does (a NullPointerException)', () => {
  assert.throws(() => Strings.hashCode(null), (e) => e instanceof PageTypeError);
});

// java.lang.String's range checks (JDK 21: Preconditions.checkFromToIndex, checkIndex and checkFromIndexSize with the
// StringIndexOutOfBoundsException formatter). Every value below printed by OpenJDK 21 (`"hello world".substring(6, 16)`, ...,
// `new String(new char[] {'a', '&', 'c', 'd'}, 1, 5)`).
/** Java's StringIndexOutOfBoundsException of the given message, as the core makes it (docs/TESTING.md, "Java exceptions in the core"). */
const outOfBounds = (message) => (e) => e instanceof IndexOutOfBoundsError && e.message === message
  && JSON.stringify(Array.from(e.__classes)) === JSON.stringify(['java.lang.Throwable', 'java.lang.StringIndexOutOfBoundsException',
    'java.lang.IndexOutOfBoundsException', 'java.lang.Object', 'java.lang.RuntimeException', 'java.lang.Exception']);

test('JavaString.substring is java.lang.String.substring(int, int) and substring(int): the range checked first', () => {
  const s = 'hello world';
  assert.equal(Strings.substring(s, 0, 11), 'hello world');
  assert.equal(Strings.substring(s, 6, 11), 'world');
  assert.equal(Strings.substring(s, 11, 11), '');
  assert.equal(Strings.substring(s, 0, 0), '');
  assert.equal(Strings.substring(s, 3, 5), 'lo');
  assert.equal(Strings.substring(s, 0), 'hello world');
  assert.equal(Strings.substring(s, 6), 'world');
  assert.equal(Strings.substring(s, 11), '');
  assert.throws(() => Strings.substring(s, 6, 16), outOfBounds('Range [6, 16) out of bounds for length 11'));
  assert.throws(() => Strings.substring(s, -1, 1), outOfBounds('Range [-1, 1) out of bounds for length 11'));
  assert.throws(() => Strings.substring(s, 12, 12), outOfBounds('Range [12, 12) out of bounds for length 11'));
  assert.throws(() => Strings.substring(s, 2, 1), outOfBounds('Range [2, 1) out of bounds for length 11'));
  assert.throws(() => Strings.substring(s, 1, -2147483648), outOfBounds('Range [1, -2147483648) out of bounds for length 11'));
  assert.throws(() => Strings.substring(s, 12), outOfBounds('Range [12, 11) out of bounds for length 11'));
  assert.throws(() => Strings.substring(s, -1), outOfBounds('Range [-1, 11) out of bounds for length 11'));
  // a null string: Java's NullPointerException
  assert.throws(() => Strings.substring(null, 0, 0), (e) => e instanceof PageTypeError);
});

test('JavaString.charAt is java.lang.String.charAt: the index checked first', () => {
  assert.equal(Strings.charAt('hello world', 0), 'h');
  assert.equal(Strings.charAt('hello world', 10), 'd');
  assert.throws(() => Strings.charAt('hello world', 11), outOfBounds('Index 11 out of bounds for length 11'));
  assert.throws(() => Strings.charAt('hello world', -1), outOfBounds('Index -1 out of bounds for length 11'));
  assert.throws(() => Strings.charAt('', 0), outOfBounds('Index 0 out of bounds for length 0'));
  assert.throws(() => Strings.charAt(null, 0), (e) => e instanceof PageTypeError);
});

test('JavaString.valueOf is java.lang.String.valueOf(char[], int, int): the range checked first', () => {
  const chars = () => vm.runInContext("['a', '&', 'c', 'd']", page); // a char[] of the page's realm
  assert.equal(Strings.valueOf(chars(), 0, 4), 'a&cd');
  assert.equal(Strings.valueOf(chars(), 1, 2), '&c');
  assert.equal(Strings.valueOf(chars(), 4, 0), '');
  assert.equal(Strings.valueOf(chars(), 0, 0), '');
  assert.throws(() => Strings.valueOf(chars(), 1, 5), outOfBounds('Range [1, 1 + 5) out of bounds for length 4'));
  assert.throws(() => Strings.valueOf(chars(), -1, 2), outOfBounds('Range [-1, -1 + 2) out of bounds for length 4'));
  assert.throws(() => Strings.valueOf(chars(), 5, 0), outOfBounds('Range [5, 5 + 0) out of bounds for length 4'));
  assert.throws(() => Strings.valueOf(chars(), 2, -1), outOfBounds('Range [2, 2 + -1) out of bounds for length 4'));
  assert.throws(() => Strings.valueOf(null, 0, 0), (e) => e instanceof PageTypeError);
});

// JavaString.split (the io wave, Task 4): every expected value printed by OpenJDK 21, by the program tests/unit/fixtures/java-parse/
// string-split.txt holds in its "#" lines (run with the source launcher; docs/TESTING.md, "The OpenJDK 21 harness"): 185 texts split
// by " " with the limits 0, -1, 1, 2, 9 and 12, as HomeXMLHandler.java splits its lists of values (split(" "), split(" ", 9),
// split(" ", 12)).
const SPLIT = readFileSync(new URL('../fixtures/java-parse/string-split.txt', import.meta.url), 'utf8').split('\n')
  .filter((line) => line !== '' && !line.startsWith('#')).map((line) => line.split('\t'));

test('JavaString.split is java.lang.String.split(String, int) with a one-character regex (string-split.txt, OpenJDK 21)', () => {
  assert.equal(SPLIT.length, 1110);
  for (const [text, limit, parts] of SPLIT) {
    assert.deepEqual(Array.from(Strings.split(JSON.parse(text), ' ', Number(limit))), JSON.parse(parts), `${text} ${limit}`);
  }
  // String.split(regex) is split(regex, 0): the empty parts at the end left out (" ".split(" ") has none)
  assert.deepEqual(Array.from(Strings.split('a b  ', ' ')), ['a', 'b']);
  assert.deepEqual(Array.from(Strings.split(' ', ' ')), []);
  // another one-character regex that is no metacharacter splits the same way
  assert.deepEqual(Array.from(Strings.split('a,b,', ',')), ['a', 'b']);
});

test('JavaString.split refuses a regex outside its one case, and a null value throws (a NullPointerException)', () => {
  for (const regex of ['.', '|', '\\', 'ab', '']) {
    assert.throws(() => Strings.split('a.b', regex), /only a one-character regex that is not a metacharacter is supported/);
  }
  assert.throws(() => Strings.split(null, ' '), (e) => e instanceof PageTypeError);
});

// JavaString.trim (viewcontroller plan 3, ruling V3-C, item 46): java.lang.String.trim removes the chars <= U+0020 at both ends
// (OpenJDK 21 StringLatin1.trim / StringUTF16.trim), where JavaScript's trim removes the Unicode spaces and keeps the controls.
test('JavaString.trim removes U+0000 to U+0020 at both ends and no other character (java.lang.String.trim)', () => {
  assert.equal(Strings.trim('  a b  '), 'a b');
  assert.equal(Strings.trim('\u0000\u0001\t\n\r\u001f x \u0000'), 'x');
  for (const kept of [' ', ' ', '﻿', ' ', '\u0085', ' ']) {
    assert.equal(Strings.trim(kept + 'x' + kept), kept + 'x' + kept); // JavaScript's trim would remove each of them
  }
  assert.equal(Strings.trim('\u0000  x  \u0000'), '  x  ');
  assert.equal(Strings.trim('   \u0000 \n'), '');
  assert.equal(Strings.trim(''), '');
  assert.equal(Strings.trim('abc'), 'abc');
  assert.throws(() => Strings.trim(null), (e) => e instanceof PageTypeError);
});

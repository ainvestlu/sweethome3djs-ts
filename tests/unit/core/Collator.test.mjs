// Unit tests of the java.text.Collator bridge of the page, sh3djs/src/core.js (the default collator only).
// Expected values: java.text.Collator.getInstance() of the locale en_US at its default strength, TERTIARY, and its
// compare(String, String) and equals(String, String), printed by OpenJDK 21.0.13 (`java -Duser.language=en -Duser.country=US`):
// letters first, then accents, then case (lowercase before uppercase); RuleBasedCollator.compare throws a NullPointerException
// (no message) for a null string.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore } from '../support/core.mjs';

const page = loadCore();
const { Collator } = page;
const PageTypeError = vm.runInContext('TypeError', page); // the page's TypeError (its own realm)

test('Collator.getInstance() compares strings at the TERTIARY strength (java.text.Collator.compare)', () => {
  const collator = Collator.getInstance();
  // printed by OpenJDK 21: compare(...) for each pair
  const expected = [
    ['Bedroom', 'Kitchen', -1], ['Kitchen', 'Bedroom', 1], ['Kitchen', 'kitchen', 1], ['kitchen', 'Kitchen', -1],
    ['Kitchen', 'Kitchen', 0], ['Salón', 'Salon', 1], ['Salon', 'Salón', -1], ['', 'a', -1], ['a', '', 1], ['', '', 0],
    ['Floors', 'floors', 1], ['Café', 'Cafe', 1],
  ];
  for (const [source, target, result] of expected) {
    assert.equal(collator.compare(source, target), result, `${source} / ${target}`);
    assert.equal(collator.equals(source, target), result === 0, `${source} / ${target}`); // Collator.equals: compare(...) == EQUAL
  }
});

test('Collator.getInstance() throws a NullPointerException for a null string (RuleBasedCollator.compare)', () => {
  // printed by OpenJDK 21: java.lang.NullPointerException for compare(null, "a"), compare("a", null) and equals(null, "a")
  const collator = Collator.getInstance();
  assert.throws(() => collator.compare(null, 'a'), (e) => e instanceof PageTypeError);
  assert.throws(() => collator.compare('a', null), (e) => e instanceof PageTypeError);
  assert.throws(() => collator.equals(null, 'a'), (e) => e instanceof PageTypeError);
  assert.throws(() => collator.equals('a', null), (e) => e instanceof PageTypeError);
});

test('Collator.getInstance() returns a new collator at each call (java.text.Collator.getInstance)', () => {
  // printed by OpenJDK 21: Collator.getInstance() == Collator.getInstance() is false (a clone of the cached collator)
  assert.notEqual(Collator.getInstance(), Collator.getInstance());
});

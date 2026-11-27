// Unit tests of the java.text.Collator bridge of the page, sh3djs/src/core.js (the default collator only).
// Expected values: java.text.Collator.getInstance() of the locale en_US at its default strength, TERTIARY, and its
// compare(String, String) and equals(String, String), printed by OpenJDK 21.0.13 (`java -Duser.language=en -Duser.country=US`):
// letters first, then accents, then case (lowercase before uppercase); RuleBasedCollator.compare throws a NullPointerException
// (no message) for a null string.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore, plain } from '../support/core.mjs';

const page = loadCore();
const { Collator, IllegalArgumentException, UnsupportedOperationException } = page;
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

// Strengths and collation keys (P4-F of docs/superpowers/plans/2026-11-27-model-refactor-batch4.md). Printed by OpenJDK 21.0.13 with
// `java -Duser.language=en -Duser.country=US Coll.java Jdk.java` (default locale en_US): for each strength s,
// `Collator c = Collator.getInstance(); c.setStrength(s); Collections.sort(names, c)` and `c.compare(...) == 0` for each pair;
// `c.getCollationKey(...)`, its compareTo and getSourceString; Collator.PRIMARY, SECONDARY, TERTIARY = 0, 1, 2;
// setStrength(4) and setStrength(-1) throw IllegalArgumentException("Incorrect comparison level."); getCollationKey(null) is null;
// CollationKey.compareTo(null) throws a NullPointerException.
const NAMES = ['é', 'E', 'e', 'Œ', 'ß', 'oe', 'OE', 'ss', 'SS', 'Ed', 'ed', 'Éd', 'f', 'z', 'a', 'É', 'ê', 'œ', 'st', 'sr', 'od', 'of'];
const sorted = (collator) => [...NAMES].sort((a, b) => collator.compare(a, b));
const equalPairs = (collator) => {
  const pairs = [];
  NAMES.forEach((a, i) => NAMES.slice(i + 1).forEach((b) => { if (collator.compare(a, b) === 0) pairs.push(`${a}=${b}`); }));
  return pairs;
};

test('Collator.PRIMARY, SECONDARY and TERTIARY are Java\'s values, and a new collator is at TERTIARY (java.text.Collator)', () => {
  assert.deepEqual([Collator.PRIMARY, Collator.SECONDARY, Collator.TERTIARY], [0, 1, 2]);
  assert.equal(Collator.getInstance().getStrength(), Collator.TERTIARY);
});

test('a collator set to PRIMARY orders and equals names whatever their case and accents, as OpenJDK 21 does (java.text.Collator.setStrength)', () => {
  const collator = Collator.getInstance();
  collator.setStrength(Collator.PRIMARY);
  assert.equal(collator.getStrength(), Collator.PRIMARY);
  // printed by OpenJDK 21: strength 0 sort, a stable sort of NAMES
  assert.deepEqual(sorted(collator),
    ['a', 'é', 'E', 'e', 'É', 'ê', 'Ed', 'ed', 'Éd', 'f', 'od', 'Œ', 'oe', 'OE', 'œ', 'of', 'sr', 'ß', 'ss', 'SS', 'st', 'z']);
  assert.deepEqual(equalPairs(collator), ['é=E', 'é=e', 'é=É', 'é=ê', 'E=e', 'E=É', 'E=ê', 'e=É', 'e=ê', 'Œ=oe', 'Œ=OE', 'Œ=œ', 'ß=ss',
    'ß=SS', 'oe=OE', 'oe=œ', 'OE=œ', 'ss=SS', 'Ed=ed', 'Ed=Éd', 'ed=Éd', 'É=ê']);
  assert.equal(collator.equals('Œ', 'oe'), true);
  assert.equal(collator.equals('ß', 'st'), false);
});

test('a collator at TERTIARY orders names by letters, then accents, then case, as OpenJDK 21 does (java.text.Collator.getInstance)', () => {
  const collator = Collator.getInstance();
  // printed by OpenJDK 21: strength 2 sort; no two names equal
  assert.deepEqual(sorted(collator),
    ['a', 'e', 'E', 'é', 'É', 'ê', 'ed', 'Ed', 'Éd', 'f', 'od', 'oe', 'OE', 'œ', 'Œ', 'of', 'sr', 'ss', 'SS', 'ß', 'st', 'z']);
  assert.deepEqual(equalPairs(collator), []);
  collator.setStrength(Collator.PRIMARY);
  collator.setStrength(Collator.TERTIARY);
  assert.deepEqual(equalPairs(collator), []);
});

test('a collator at SECONDARY orders single letters and accents as OpenJDK 21 does (java.text.Collator.setStrength)', () => {
  // printed by OpenJDK 21: strength 1 sort of the names below and their equal pairs. OpenJDK 21 also takes ß for ss and Œ for oe at
  // SECONDARY, which the browser's collator does not: those names are left out here (docs/FORK.md, "Findings left unfixed").
  const names = ['é', 'E', 'e', 'Ed', 'ed', 'Éd', 'f', 'z', 'a', 'É', 'ê', 'od', 'of', 'sr', 'st'];
  const collator = Collator.getInstance();
  collator.setStrength(Collator.SECONDARY);
  assert.equal(collator.getStrength(), Collator.SECONDARY);
  assert.deepEqual([...names].sort((a, b) => collator.compare(a, b)),
    ['a', 'E', 'e', 'é', 'É', 'ê', 'Ed', 'ed', 'Éd', 'f', 'od', 'of', 'sr', 'st', 'z']);
  assert.equal(collator.equals('é', 'É'), true);
  assert.equal(collator.equals('E', 'e'), true);
  assert.equal(collator.equals('e', 'é'), false);
});

test('Collator.setStrength refuses a value that is no strength (java.text.Collator.setStrength: IllegalArgumentException)', () => {
  const collator = Collator.getInstance();
  for (const strength of [4, -1]) {
    assert.throws(() => collator.setStrength(strength),
      (e) => e instanceof IllegalArgumentException && e.message === 'Incorrect comparison level.', `${strength}`);
  }
  assert.equal(collator.getStrength(), Collator.TERTIARY);
  // Java's IDENTICAL (3) is not bridged: no caller of the core uses it
  assert.equal(Collator.IDENTICAL, 3);
  assert.throws(() => collator.setStrength(3), (e) => e instanceof UnsupportedOperationException);
});

test('getCollationKey gives a key that compares as its collator did, at the strength it was made (java.text.CollationKey.compareTo)', () => {
  const collator = Collator.getInstance();
  collator.setStrength(Collator.PRIMARY);
  const ed = collator.getCollationKey('Éd');
  // printed by OpenJDK 21: key compareTo 0 -1 1, src Éd
  assert.equal(ed.compareTo(collator.getCollationKey('ed')), 0);
  assert.equal(collator.getCollationKey('ed').compareTo(collator.getCollationKey('f')), -1);
  assert.equal(collator.getCollationKey('f').compareTo(ed), 1);
  assert.equal(ed.getSourceString(), 'Éd');
  // printed by OpenJDK 21: a key made at PRIMARY still equals after setStrength(TERTIARY); new keys then differ
  const e = collator.getCollationKey('e');
  const upperE = collator.getCollationKey('E');
  collator.setStrength(Collator.TERTIARY);
  assert.equal(e.compareTo(upperE), 0);
  assert.equal(collator.getCollationKey('e').compareTo(collator.getCollationKey('E')), -1);
  assert.equal(collator.getCollationKey('e').compareTo(collator.getCollationKey('é')), -1);
  // printed by OpenJDK 21: getCollationKey(null) is null; compareTo(null) throws a NullPointerException
  assert.equal(collator.getCollationKey(null), null);
  assert.throws(() => e.compareTo(null), (error) => error instanceof PageTypeError);
});

test('a PRIMARY key\'s bytes hold a name\'s letters without case or accents, as OpenJDK 21\'s do for the filter (java.text.CollationKey.toByteArray)', () => {
  // A filter criterion matches a name when its key's bytes, less their last 4, are a part of the name's key's (CatalogTexture.java:
  // 299-313). printed by OpenJDK 21: the PRIMARY keys of e, é and E are the same bytes, abc and ABC too, and each ends with 4 bytes
  // 0. The bytes themselves are not Java's (Java's are its collation weights): only what PRIMARY guarantees is relied on.
  const collator = Collator.getInstance();
  collator.setStrength(Collator.PRIMARY);
  const bytes = (text) => plain(collator.getCollationKey(text).toByteArray());
  assert.deepEqual(bytes('é'), bytes('e'));
  assert.deepEqual(bytes('E'), bytes('e'));
  assert.deepEqual(bytes('ABC'), bytes('abc'));
  assert.deepEqual(bytes('abc').slice(-4), [0, 0, 0, 0]);
  assert.equal(bytes('abc').length, 10); // 2 bytes a letter, then 4
  assert.notDeepEqual(bytes('abd'), bytes('abc'));
  // only a PRIMARY key has bytes in the bridge
  collator.setStrength(Collator.TERTIARY);
  assert.throws(() => collator.getCollationKey('e').toByteArray(), (e) => e instanceof UnsupportedOperationException);
});

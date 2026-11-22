// Unit tests of the core's CatalogTexture search filter (sh3djs/src/core/model/CatalogTexture.ts).
// Expected values: CatalogTexture.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/CatalogTexture.java`).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';

const page = loadCore();
const { CatalogTexture } = page;

// The constructor (id, name, image, width, height, creator) with only the name set: matching then looks at the name alone
// (CatalogTexture.java getTextureCollationKey, ~278)
function texture(name) {
  return new CatalogTexture('t', name, null, 10, 10, null);
}

test('a filter is split on whitespace and ASCII punctuation, as filter.split("\\\\s|\\\\p{Punct}|\\\\|") does', () => {
  // CatalogTexture.java:258 splits on \s, \p{Punct} and "|"; each non-empty piece must match (java:232-245, matchesFilter)
  for (const filter of ['chair,red', 'chair-red', 'chair red', 'chair|red', 'red;chair', 'red.chair', 'red/chair', 'red_chair']) {
    assert.equal(texture('Red chair').matchesFilter(filter), true, filter);
    assert.equal(texture('Blue chair').matchesFilter(filter), false, filter);
  }
});

test('every one of the 32 ASCII characters of \\p{Punct} separates criteria', () => {
  // Java's \p{Punct} without UNICODE_CHARACTER_CLASS is exactly these 32 characters (java.util.regex.Pattern, POSIX class Punct)
  for (const c of '!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~') {
    assert.equal(texture('Red chair').matchesFilter(`chair${c}red`), true, c);
    assert.equal(texture('Blue chair').matchesFilter(`chair${c}red`), false, c);
  }
});

test('a criterion is not split into single letters', () => {
  // java:258 keeps "zq" whole: it must be found as such, and "zebra quilt" has no "zq" (Z and Q are in different words)
  assert.equal(texture('Zebra Quilt').matchesFilter('zq'), false);
  assert.equal(texture('Zebra Quilt').matchesFilter('zebra'), true);
  assert.equal(texture('Cabinet').matchesFilter('c'), true);
});

test('empty criteria are skipped, leading, inner and trailing', () => {
  // java:261: `if (criterion.length() > 0)`, so "chair,,red", ",chair" and "chair," are one or two real criteria
  assert.equal(texture('Red chair').matchesFilter('chair,,red'), true);
  assert.equal(texture('Blue chair').matchesFilter('chair,,red'), false);
  assert.equal(texture('Red chair').matchesFilter(',chair'), true);
  assert.equal(texture('Red chair').matchesFilter('chair,'), true);
  assert.equal(texture('Red table').matchesFilter('chair,'), false);
});

test('a filter made only of separators matches everything', () => {
  // java:265-266: no criterion left, EMPTY_CRITERIA, and matchesFilter compares 0 with 0
  assert.equal(texture('Red chair').matchesFilter(', ;'), true);
});

test('accented letters stay inside their words', () => {
  // ñ, í, ú are not in \p{Punct} (ASCII only), so java:258 does not split on them
  assert.equal(texture('Silla ñandú').matchesFilter('silla ñandú'), true);
  assert.equal(texture('Silla ñandú').matchesFilter('ñandú'), true);
  // were ñandú cut into letters, a name holding each letter would match
  assert.equal(texture('Silla ú dnañ').matchesFilter('ñandú'), false);
  assert.equal(texture('Casa Árbol').matchesFilter('casa-Árbol'), true);
  assert.equal(texture('Casa Abrol í').matchesFilter('casa-Árbol'), false);
});

test('matchesFilter runs: the comparator has a collation key (Collator PRIMARY strength)', () => {
  // CatalogTexture.java:52-53: COMPARATOR = Collator.getInstance() with setStrength(PRIMARY), whose getCollationKey the filter code calls;
  // PRIMARY ignores case and accents
  assert.doesNotThrow(() => texture('Red chair').matchesFilter('chair'));
  assert.equal(texture('Red chair').matchesFilter('chair'), true);
  assert.equal(texture('Red chair').matchesFilter('CHAIR'), true);
  assert.equal(texture('Casa Árbol').matchesFilter('arbol'), true);
  assert.equal(texture('Casa Arbol').matchesFilter('ÁRBOL'), true);
  assert.equal(texture('Red chair').matchesFilter('table'), false);
});

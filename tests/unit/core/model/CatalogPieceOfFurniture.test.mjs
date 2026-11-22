// Unit tests of the core's CatalogPieceOfFurniture search filter (sh3djs/src/core/model/CatalogPieceOfFurniture.ts).
// Expected values: CatalogPieceOfFurniture.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/CatalogPieceOfFurniture.java`).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray } from '../../support/core.mjs';

const page = loadCore();
const { CatalogPieceOfFurniture } = page;

// The 38-argument constructor with only the name and no tags set: the other values are null, as the Java's matching code
// (getFilterCriteria, CatalogPieceOfFurniture.java:1317-1336) then looks at the name alone
function piece(name) {
  const args = new Array(38).fill(null);
  args[1] = name;
  args[5] = pageArray(page, []);
  return new CatalogPieceOfFurniture(...args);
}

test('a filter is split on whitespace and ASCII punctuation, as filter.split("\\\\s|\\\\p{Punct}|\\\\|") does', () => {
  // CatalogPieceOfFurniture.java:1277 splits on \s, \p{Punct} and "|"; each non-empty piece must match (java:1251-1264, matchesFilter)
  for (const filter of ['chair,red', 'chair-red', 'chair red', 'chair|red', 'red;chair', 'red.chair', 'red/chair', 'red_chair']) {
    assert.equal(piece('Red chair').matchesFilter(filter), true, filter);
    assert.equal(piece('Blue chair').matchesFilter(filter), false, filter);
  }
});

test('every one of the 32 ASCII characters of \\p{Punct} separates criteria', () => {
  // Java's \p{Punct} without UNICODE_CHARACTER_CLASS is exactly these 32 characters (java.util.regex.Pattern, POSIX class Punct)
  for (const c of '!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~') {
    assert.equal(piece('Red chair').matchesFilter(`chair${c}red`), true, c);
    assert.equal(piece('Blue chair').matchesFilter(`chair${c}red`), false, c);
  }
});

test('a criterion is not split into single letters', () => {
  // java:1277 keeps "zq" whole: it must be found as such, and "zebra quilt" has no "zq" (Z and Q are in different words)
  assert.equal(piece('Zebra Quilt').matchesFilter('zq'), false);
  assert.equal(piece('Zebra Quilt').matchesFilter('zebra'), true);
  assert.equal(piece('Cabinet').matchesFilter('c'), true);
});

test('empty criteria are skipped, leading, inner and trailing', () => {
  // java:1280: `if (criterion.length() > 0)`, so "chair,,red", ",chair" and "chair," are one or two real criteria
  assert.equal(piece('Red chair').matchesFilter('chair,,red'), true);
  assert.equal(piece('Blue chair').matchesFilter('chair,,red'), false);
  assert.equal(piece('Red chair').matchesFilter(',chair'), true);
  assert.equal(piece('Red chair').matchesFilter('chair,'), true);
  assert.equal(piece('Red table').matchesFilter('chair,'), false);
});

test('a filter made only of separators matches everything', () => {
  // java:1284-1285: no criterion left, EMPTY_CRITERIA, and matchesFilter's 0 == 0 (java:1255-1265)
  assert.equal(piece('Red chair').matchesFilter(', ;'), true);
});

test('accented letters stay inside their words', () => {
  // ñ, í, ú are not in \p{Punct} (ASCII only), so java:1277 does not split on them
  assert.equal(piece('Silla ñandú').matchesFilter('silla ñandú'), true);
  assert.equal(piece('Silla ñandú').matchesFilter('ñandú'), true);
  // were ñandú cut into letters, a name holding each letter would match
  assert.equal(piece('Silla ú dnañ').matchesFilter('ñandú'), false);
  assert.equal(piece('Casa Árbol').matchesFilter('casa-Árbol'), true);
  assert.equal(piece('Casa Abrol í').matchesFilter('casa-Árbol'), false);
});

test('matchesFilter runs: the comparator has a collation key (Collator PRIMARY strength)', () => {
  // CatalogPieceOfFurniture.java:84-85: COMPARATOR = Collator.getInstance() with setStrength(PRIMARY), whose getCollationKey the filter code calls;
  // PRIMARY ignores case and accents
  assert.doesNotThrow(() => piece('Red chair').matchesFilter('chair'));
  assert.equal(piece('Red chair').matchesFilter('chair'), true);
  assert.equal(piece('Red chair').matchesFilter('CHAIR'), true);
  assert.equal(piece('Casa Árbol').matchesFilter('arbol'), true);
  assert.equal(piece('Casa Arbol').matchesFilter('ÁRBOL'), true);
  assert.equal(piece('Red chair').matchesFilter('table'), false);
});

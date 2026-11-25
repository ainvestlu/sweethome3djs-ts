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

// The constructors. CatalogTexture.java at bb90e71, cited CT:<line> (the same file as above).
const { URLContent } = page;
const image = new URLContent('test://wood.png');

test('CatalogTexture(String, Content, float, float) is an unmodifiable texture without id nor creator', () => {
  // CT:64-66: this(null, name, image, width, height, null) -> CT:77-82: this(..., creator, false) -> CT:107-119
  const wood = new CatalogTexture('Wood', image, 30, 40);
  assert.equal(wood.getId(), null); // CT:125
  assert.equal(wood.getName(), 'Wood'); // CT:132
  assert.equal(wood.getImage(), image); // CT:139
  assert.equal(wood.getIcon(), image); // CT:148-149: the image is the icon
  assert.equal(wood.getWidth(), 30); // CT:155
  assert.equal(wood.getHeight(), 40); // CT:162
  assert.equal(wood.getCreator(), null); // CT:170
  assert.equal(wood.isModifiable(), false); // CT:177
  assert.equal(wood.getCategory(), null); // CT:184
});

test('CatalogTexture(String, Content, float, float, boolean) keeps the modifiable flag', () => {
  // CT:92-96: this(null, name, image, width, height, null, modifiable)
  const modifiable = new CatalogTexture('Wood', image, 30, 40, true);
  assert.equal(modifiable.getId(), null);
  assert.equal(modifiable.getName(), 'Wood');
  assert.equal(modifiable.getImage(), image);
  assert.deepEqual([modifiable.getWidth(), modifiable.getHeight()], [30, 40]);
  assert.equal(modifiable.getCreator(), null);
  assert.equal(modifiable.isModifiable(), true);
  assert.equal(new CatalogTexture('Wood', image, 30, 40, false).isModifiable(), false);
});

test('CatalogTexture(String, String, Content, float, float, String, boolean) keeps every value', () => {
  // CT:107-119
  const texture = new CatalogTexture('wood-1', 'Wood', image, 30, 40, 'Someone', true);
  assert.equal(texture.getId(), 'wood-1');
  assert.equal(texture.getName(), 'Wood');
  assert.equal(texture.getImage(), image);
  assert.deepEqual([texture.getWidth(), texture.getHeight()], [30, 40]);
  assert.equal(texture.getCreator(), 'Someone');
  assert.equal(texture.isModifiable(), true);
  // the 6-argument shape (CT:77-82) is unmodifiable
  assert.equal(new CatalogTexture('wood-2', 'Wood', image, 30, 40, 'Someone').isModifiable(), false);
});

test('equals(Object) is Object.equals, the identity, and hashCode() the identity hash (CT:199-210) (defect 25)', () => {
  // CT:200-202 return super.equals(obj): Object.equals is `this == obj`; CT:207-210 return super.hashCode(): Object.hashCode, the
  // value of System.identityHashCode(this) (java.lang.System.identityHashCode), an int the same at every call
  const wood = new CatalogTexture('wood-1', 'Wood', image, 30, 40, 'Someone');
  const twin = new CatalogTexture('wood-1', 'Wood', image, 30, 40, 'Someone');
  assert.equal(wood.equals(wood), true);
  assert.equal(wood.equals(twin), false); // the same values, another object
  assert.equal(wood.equals(null), false);
  assert.equal(wood.equals('Wood'), false);
  const hash = wood.hashCode();
  assert.equal(hash, hash | 0);
  assert.equal(wood.hashCode(), hash);
  assert.equal(hash, page.System.identityHashCode(wood));
});

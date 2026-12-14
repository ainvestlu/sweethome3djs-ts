// Unit tests of the core's CatalogTexture search filter (sh3djs/src/core/model/CatalogTexture.ts).
// Expected values: CatalogTexture.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/CatalogTexture.java`).
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore } from '../../support/core.mjs';

const page = loadCore();
const { CatalogTexture } = page;

// The constructor (id, name, image, width, height, creator) with only the name set: matching then looks at the name alone
// (CatalogTexture.java:278-296, getTextureCollationKey)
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
  assert.equal(hash, page.Objects.identityHashCode(wood));
});

test('compareTo compares the names at the PRIMARY strength of CT:52-53, then puts the unmodifiable texture first (CT:215-224) (defect 26)', () => {
  // CT:52-53 COMPARATOR = Collator.getInstance() with setStrength(Collator.PRIMARY): case and accents ignored; values printed by
  // CatalogTexture.java at bb90e71 run on OpenJDK 21 (locale en_US)
  const named = (name, modifiable) => new CatalogTexture(name, image, 30, 40, modifiable);
  assert.equal(named('Wood', false).compareTo(named('wood', false)), 0);
  assert.equal(named('Wood', false).compareTo(named('wood', true)), -1); // CT:220-222, same name: unmodifiable first
  assert.equal(named('wood', true).compareTo(named('Wood', false)), 1);
  assert.equal(named('Bois', false).compareTo(named('Böis', false)), 0);
  assert.equal(named('a', false).compareTo(named('b', false)), -1);
  assert.equal(named('b', false).compareTo(named('a', false)), 1);
  assert.equal(named('Wood', false).compareTo(named('Woods', false)), -1);
  // java.text.Collator at PRIMARY strength: compare and equals ignore case and accents
  const collator = CatalogTexture.COMPARATOR;
  assert.equal(collator.compare('Wood', 'wood'), 0);
  assert.equal(collator.equals('Wood', 'wood'), true);
  assert.equal(collator.equals('Pin', 'pïn'), true);
  assert.equal(collator.equals('a', 'b'), false);
});

test('a category sorts its textures with compareTo: names at PRIMARY strength, then unmodifiable first (TG:87-94, CT:215-224) (defect 26)', () => {
  // TexturesCatalog.add (TC:78-92) -> TexturesCategory.add: binary search of the texture's position; the order printed by Java
  const { TexturesCatalog, TexturesCategory } = page;
  const catalog = new TexturesCatalog();
  const modifiableWood = new CatalogTexture('wood', image, 1, 1, true);
  const wood = new CatalogTexture('Wood', image, 1, 1);
  const modifiableBois = new CatalogTexture('Bois', image, 1, 1, true);
  const bois = new CatalogTexture('Böis', image, 1, 1);
  for (const texture of [modifiableWood, wood, modifiableBois, bois]) {
    catalog.add(new TexturesCategory('Floors'), texture);
  }
  const order = [...catalog.getCategory(0).getTextures()];
  assert.equal(order.length, 4);
  [bois, modifiableBois, wood, modifiableWood].forEach((texture, i) => assert.equal(order[i], texture, `position ${i}`));
});

// Review Focus 4: every object parameter Java lets be null. CT:64-119: the constructors keep the values they are given.
test('every constructor keeps a null id, name, image and creator (CT:64-119)', () => {
  const all = new CatalogTexture(null, null, null, 30, 40, null, true); // CT:107-119
  assert.deepEqual([all.getId(), all.getName(), all.getImage(), all.getIcon(), all.getCreator()], [null, null, null, null, null]);
  assert.deepEqual([all.getWidth(), all.getHeight(), all.isModifiable()], [30, 40, true]);
  const six = new CatalogTexture(null, null, null, 30, 40, null); // CT:77-82
  assert.deepEqual([six.getId(), six.getName(), six.getImage(), six.getCreator(), six.isModifiable()], [null, null, null, null, false]);
  const noName = new CatalogTexture('wood-1', null, image, 30, 40, 'Someone'); // the second argument null: still the (String id, String name, ...) shape
  assert.deepEqual([noName.getId(), noName.getName(), noName.getImage(), noName.getCreator()], ['wood-1', null, image, 'Someone']);
  const noImage = new CatalogTexture('Wood', null, 30, 40); // CT:64-66: the second argument null, the (String name, Content image, ...) shape
  assert.deepEqual([noImage.getId(), noImage.getName(), noImage.getImage(), noImage.getWidth(), noImage.getHeight()], [null, 'Wood', null, 30, 40]);
  const five = new CatalogTexture(null, null, 30, 40, true); // CT:92-96
  assert.deepEqual([five.getId(), five.getName(), five.getImage(), five.isModifiable()], [null, null, null, true]);
  const fiveNoImage = new CatalogTexture('Wood', null, 30, 40, false);
  assert.deepEqual([fiveNoImage.getName(), fiveNoImage.getImage(), fiveNoImage.isModifiable()], ['Wood', null, false]);
  const sevenNoName = new CatalogTexture('wood-1', null, image, 30, 40, null, false);
  assert.deepEqual([sevenNoName.getId(), sevenNoName.getName(), sevenNoName.getImage(), sevenNoName.getCreator()], ['wood-1', null, image, null]);
});

test('matchesFilter looks at the name, the category name and the creator (CT:232-246, 278-296)', () => {
  // CT:282-292: name|category|creator|, the category and the creator only when not null (OpenJDK 21 prints the same results)
  const { TexturesCatalog, TexturesCategory } = page;
  const oak = new CatalogTexture('oak-1', 'Oak', image, 30, 40, 'Ana');
  new TexturesCatalog().add(new TexturesCategory('Floors'), oak);
  assert.equal(oak.matchesFilter('floors'), true);
  assert.equal(oak.matchesFilter('ana'), true);
  assert.equal(oak.matchesFilter('oak floors ana'), true);
  assert.equal(oak.matchesFilter('oak walls'), false); // CT:240-242: the first criterion that fails stops the loop
  assert.equal(oak.matchesFilter('walls oak'), false);
  const noCreator = new CatalogTexture('Elm', image, 30, 40);
  assert.equal(noCreator.matchesFilter('elm'), true);
  assert.equal(noCreator.matchesFilter('ana'), false);
  // CT:252-254: an empty filter is no criterion, so it matches (0 == 0)
  assert.equal(noCreator.matchesFilter(''), true);
  // the same filter twice: CT:255 reads the criteria kept by the first call (recentFilters)
  assert.equal(oak.matchesFilter('floors'), true);
  // CT:252 filter.length(): a null filter throws a NullPointerException in Java, a TypeError here
  assert.throws(() => oak.matchesFilter(null), (e) => e instanceof vm.runInContext('TypeError', page));
});

test('a criterion found only past a partial match is still found (CT:301-314, isSubCollationKey)', () => {
  // CT:306-307: a first key unit equal but a later one different restarts the search one unit further (OpenJDK 21 prints the same)
  assert.equal(new CatalogTexture('aab', image, 1, 1).matchesFilter('ab'), true);
  assert.equal(new CatalogTexture('abab', image, 1, 1).matchesFilter('abb'), false);
  // a criterion longer than the text can never match (CT:303: i < n - m + 1)
  assert.equal(new CatalogTexture('ab', image, 1, 1).matchesFilter('abc'), false);
});

test('compareTo(null) throws, as Java reads texture.name (CT:216)', () => {
  // Java: NullPointerException ("Cannot read field "name" because "<parameter1>" is null", OpenJDK 21); a TypeError here
  assert.throws(() => new CatalogTexture('Wood', image, 1, 1).compareTo(null), (e) => e instanceof vm.runInContext('TypeError', page));
  // a null name of either side: Collator.compare(null, …) throws a NullPointerException (RuleBasedCollator.compare)
  assert.throws(() => new CatalogTexture(null, image, 1, 1).compareTo(new CatalogTexture('a', image, 1, 1)), (e) => e instanceof vm.runInContext('TypeError', page));
});

test('a texture without a name is searched as the text "null" (CT:282-284)', () => {
  // CT:283 search.append(getName()): StringBuilder.append((String) null) appends "null" (OpenJDK 21: matchesFilter("null") is true)
  assert.equal(new CatalogTexture(null, image, 1, 1).matchesFilter('null'), true);
  assert.equal(new CatalogTexture(null, image, 1, 1).matchesFilter('oak'), false);
});

test('a filter named like a member of Object.prototype is a filter like any other (CT:49, 255-270) (defect 107)', () => {
  // CT:49-55 keeps the filters met in a map (a WeakHashMap); printed by OpenJDK 21 running CatalogTexture.java of bb90e71: for each
  // filter f below, a texture named f matches f, one named oak does not, and asking again gives the same answers; __proto__ splits
  // on "_" (\p{Punct}) into the criterion proto, matched by a texture named proto.
  for (const filter of ['constructor', 'toString', '__proto__', 'hasOwnProperty', 'valueOf']) {
    assert.equal(texture(filter).matchesFilter(filter), true, filter);
    assert.equal(texture('oak').matchesFilter(filter), false, filter);
    assert.equal(texture(filter).matchesFilter(filter), true, `${filter}, again`);
    assert.equal(texture('oak').matchesFilter('oak'), true, `oak after ${filter}`);
  }
  assert.equal(texture('proto').matchesFilter('__proto__'), true);
});

test('all four constructors take the floats of the doubles given as width and height (CT:64-119, defect 407)', () => {
  // CT:64, :79, :93, :109 `float width, float height`: a double that is not a float (0.3, 94.4, 1/3, 1e-7) is its float (CT:115-116 store it)
  const f = Math.fround;
  const size = (t) => [t.getWidth(), t.getHeight()];
  assert.deepEqual(size(new CatalogTexture('n', null, 0.3, 94.4)), [f(0.3), f(94.4)]);
  assert.deepEqual(size(new CatalogTexture('n', null, 1 / 3, 1e-7, true)), [f(1 / 3), f(1e-7)]);
  assert.deepEqual(size(new CatalogTexture('i', 'n', null, 0.3, 123.4, 'c')), [f(0.3), f(123.4)]);
  assert.deepEqual(size(new CatalogTexture('i', 'n', null, 94.4, 1 / 3, 'c', true)), [f(94.4), f(1 / 3)]);
});

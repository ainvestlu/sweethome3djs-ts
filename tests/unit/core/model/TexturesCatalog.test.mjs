// Unit tests of the core's TexturesCatalog and TexturesCategory constructors (sh3djs/src/core/model/TexturesCatalog.ts, TexturesCategory.ts).
// Expected values: TexturesCatalog.java and TexturesCategory.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/TexturesCatalog.java`), cited TC:<line> and TG:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore, plain } from '../../support/core.mjs';

const page = loadCore();
const { TexturesCatalog, TexturesCategory, CatalogTexture, URLContent } = page;
const wood = new CatalogTexture('t1', 'Wood', new URLContent('test://wood.png'), 30, 40, null);
const brick = new CatalogTexture('t2', 'Brick', new URLContent('test://brick.png'), 30, 40, null);

test('TexturesCatalog() starts without a category and keeps the categories sorted by name', () => {
  // TC:31 categories = new ArrayList; getCategoriesCount TC:46; add TC:78-92 inserts a category at its binary-search position
  const catalog = new TexturesCatalog();
  assert.equal(catalog.getCategoriesCount(), 0);
  assert.deepEqual(plain(catalog.getCategories()), []);
  catalog.add(new TexturesCategory('Floors'), wood);
  catalog.add(new TexturesCategory('Bricks'), brick);
  assert.equal(catalog.getCategoriesCount(), 2);
  assert.equal(catalog.getCategory(0).getName(), 'Bricks'); // TC:53, "Bricks" < "Floors"
  assert.equal(catalog.getCategory(1).getName(), 'Floors');
});

test('TexturesCategory(String) has the name and no texture', () => {
  // TG:41-44: name stored, textures = new ArrayList; getters TG:49, 64
  const category = new TexturesCategory('Floors');
  assert.equal(category.getName(), 'Floors');
  assert.equal(category.getTexturesCount(), 0);
  assert.deepEqual(plain(category.getTextures()), []);
});

// The texture listeners (TC:60-69): CollectionChangeSupport keeps them in a list (CollectionChangeSupport.java: add appends,
// remove(listener) removes its first occurrence and ignores a listener it does not hold, fireCollectionChanged calls each
// listener's collectionChanged). A Java listener is an object implementing CollectionListener; page code may also pass a function.
test('a listener object added to the catalog is told of each added texture, and removing the same object stops it (TC:60-69) (defect 28)', () => {
  const catalog = new TexturesCatalog();
  const events = [];
  const listener = { collectionChanged(ev) { events.push([this, ev.getSource(), ev.getItem(), ev.getIndex(), ev.getType()]); } };
  catalog.addTexturesListener(listener);
  catalog.add(new TexturesCategory('Floors'), wood);
  // TC:90-91: fireCollectionChanged(texture, category.getIndexOfTexture(texture), ADD)
  assert.equal(events.length, 1);
  assert.deepEqual(events[0], [listener, catalog, wood, 0, page.CollectionEvent.Type.ADD]);
  catalog.removeTexturesListener(listener);
  catalog.add(new TexturesCategory('Floors'), brick);
  assert.equal(events.length, 1); // Java's remove(listener) took it out of the list
});

test('a listener object added twice and removed once is still told once of each change (TC:60-69) (defect 28)', () => {
  const catalog = new TexturesCatalog();
  let count = 0;
  const listener = { collectionChanged() { count++; } };
  catalog.addTexturesListener(listener);
  catalog.addTexturesListener(listener);
  catalog.add(new TexturesCategory('Floors'), new CatalogTexture('Wood', null, 1, 1));
  assert.equal(count, 2); // twice in the list
  catalog.removeTexturesListener(listener); // its first occurrence
  catalog.add(new TexturesCategory('Floors'), new CatalogTexture('Oak', null, 1, 1));
  assert.equal(count, 3);
  catalog.removeTexturesListener(listener);
  catalog.removeTexturesListener(listener); // no longer held: ignored
  catalog.removeTexturesListener({ collectionChanged() {} }); // never added: ignored
  catalog.add(new TexturesCategory('Floors'), new CatalogTexture('Pine', null, 1, 1));
  assert.equal(count, 3);
});

test('a listener function is added and removed as it is (TC:60-69)', () => {
  const catalog = new TexturesCatalog();
  const types = [];
  const listener = (ev) => types.push(ev.getType());
  catalog.addTexturesListener(listener);
  const oak = new CatalogTexture('Oak', null, 1, 1);
  catalog.add(new TexturesCategory('Floors'), oak);
  catalog.delete(oak); // TC:115 fires DELETE
  assert.deepEqual(types, [page.CollectionEvent.Type.ADD, page.CollectionEvent.Type.DELETE]);
  catalog.removeTexturesListener(listener);
  catalog.add(new TexturesCategory('Floors'), new CatalogTexture('Elm', null, 1, 1));
  assert.equal(types.length, 2);
});

test('getCategory(int) and getTexture(int) throw IndexOutOfBoundsException for an index out of range (TC:53-55, TG:71-73) (defect 29)', () => {
  // TC:54 this.categories.get(index), TG:72 this.textures.get(index): java.util.ArrayList.get (messages printed by OpenJDK 21)
  const outOfBounds = (message) => (e) => e.message === message && e.__classes.includes('java.lang.IndexOutOfBoundsException');
  const catalog = new TexturesCatalog();
  assert.throws(() => catalog.getCategory(0), outOfBounds('Index 0 out of bounds for length 0'));
  catalog.add(new TexturesCategory('Floors'), new CatalogTexture('Wood', null, 30, 40));
  assert.throws(() => catalog.getCategory(1), outOfBounds('Index 1 out of bounds for length 1'));
  assert.throws(() => catalog.getCategory(-1), outOfBounds('Index -1 out of bounds for length 1'));
  const category = catalog.getCategory(0);
  assert.equal(category.getTexture(0).getName(), 'Wood');
  assert.throws(() => category.getTexture(5), outOfBounds('Index 5 out of bounds for length 1'));
  assert.throws(() => category.getTexture(-1), outOfBounds('Index -1 out of bounds for length 1'));
});

test('TexturesCatalog.add puts a new category at its sorted place as a copy, and adds to the category it already has (TC:78-92)', () => {
  // TC:79 Collections.binarySearch(categories, category) with TexturesCategory.compareTo (TG:129-131, the names through the default
  // Collator); TC:81-83 a new TexturesCategory(category.getName()) inserted at -index - 1; TC:85 else the catalog's own category
  const catalog = new TexturesCatalog();
  const floors = new TexturesCategory('Floors');
  catalog.add(floors, wood);
  catalog.add(new TexturesCategory('Walls'), new CatalogTexture('Plaster', null, 1, 1));
  catalog.add(new TexturesCategory('Bricks'), brick);
  catalog.add(new TexturesCategory('Doors'), new CatalogTexture('Oak', null, 1, 1));
  assert.deepEqual([0, 1, 2, 3].map((i) => catalog.getCategory(i).getName()), ['Bricks', 'Doors', 'Floors', 'Walls']);
  const kept = catalog.getCategory(2);
  assert.notEqual(kept, floors); // TC:82: a copy of the category given, never the given object
  assert.equal(floors.getTexturesCount(), 0);
  assert.equal(wood.getCategory(), kept); // TG:88: the texture belongs to the catalog's category
  const pine = new CatalogTexture('Pine', null, 1, 1);
  catalog.add(new TexturesCategory('Floors'), pine); // TC:85: the category already there
  assert.equal(catalog.getCategoriesCount(), 4);
  assert.equal(pine.getCategory(), kept);
  assert.deepEqual([...kept.getTextures()].map((t) => t.getName()), ['Pine', 'Wood']);
});

test('TexturesCategory.hashCode() is its name\'s String.hashCode (TG:121-124)', () => {
  // java.lang.String.hashCode, printed by OpenJDK 21; a null name throws (TG:123 this.name.hashCode(): NullPointerException)
  assert.equal(new TexturesCategory('Floors').hashCode(), 2107197959);
  assert.equal(new TexturesCategory('').hashCode(), 0);
  assert.equal(new TexturesCategory('Revestimientos ñandú').hashCode(), 550149921);
  assert.throws(() => new TexturesCategory(null).hashCode(), (e) => e instanceof vm.runInContext('TypeError', page));
});

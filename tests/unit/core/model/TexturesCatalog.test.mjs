// Unit tests of the core's TexturesCatalog and TexturesCategory constructors (sh3djs/src/core/model/TexturesCatalog.ts, TexturesCategory.ts).
// Expected values: TexturesCatalog.java and TexturesCategory.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/TexturesCatalog.java`), cited TC:<line> and TG:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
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

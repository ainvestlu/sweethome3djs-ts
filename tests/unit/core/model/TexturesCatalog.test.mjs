// Unit tests of the core's TexturesCatalog and TexturesCategory constructors (sh3djs/src/core/model/TexturesCatalog.ts, TexturesCategory.ts).
// Expected values: TexturesCatalog.java and TexturesCategory.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/TexturesCatalog.java`), cited TC:<line> and TG:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, plain } from '../../support/core.mjs';

const { TexturesCatalog, TexturesCategory, CatalogTexture, URLContent } = loadCore();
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

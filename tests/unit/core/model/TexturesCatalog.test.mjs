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

const PageTypeError = vm.runInContext('TypeError', page); // the page's TypeError (its own realm)

test('TexturesCatalog.delete removes the texture, then its emptied category, and tells the listeners (TC:101-121)', () => {
  const catalog = new TexturesCatalog();
  const events = [];
  catalog.addTexturesListener((ev) => events.push([ev.getItem().getName(), ev.getIndex(), ev.getType()]));
  const oak = new CatalogTexture('Oak', null, 1, 1);
  const pine = new CatalogTexture('Pine', null, 1, 1);
  catalog.add(new TexturesCategory('Floors'), oak);
  catalog.add(new TexturesCategory('Floors'), pine);
  const before = catalog.getCategories();
  catalog.delete(pine); // TC:105-107: its index in its category, then TG:101-110
  assert.deepEqual(events.pop(), ['Pine', 1, page.CollectionEvent.Type.DELETE]); // TC:115
  assert.equal(catalog.getCategoriesCount(), 1); // the category keeps oak
  catalog.delete(oak); // TC:109-113: the emptied category goes, from a copy of the list
  assert.deepEqual(events.pop(), ['Oak', 0, page.CollectionEvent.Type.DELETE]);
  assert.equal(catalog.getCategoriesCount(), 0);
  assert.equal(before.length, 1); // a list read before is not changed by the delete
  assert.equal(oak.getCategory().getName(), 'Floors'); // TC:101-121 never clears the texture's category
});

test('TexturesCatalog.delete throws IllegalArgumentException for a texture it does not hold (TC:120)', () => {
  const catalog = new TexturesCatalog();
  const refused = (name) => (e) => e instanceof page.IllegalArgumentException && e.message === `catalog doesn't contain texture ${name}`;
  // TC:104: a texture without category
  assert.throws(() => catalog.delete(new CatalogTexture('Ash', null, 1, 1)), refused('Ash'));
  // TC:106: a texture whose category no longer holds it (deleted twice)
  const oak = new CatalogTexture('Oak', null, 1, 1);
  catalog.add(new TexturesCategory('Floors'), oak);
  catalog.delete(oak);
  assert.throws(() => catalog.delete(oak), refused('Oak'));
  // TC:101 texture.getCategory(): a null texture throws a NullPointerException in Java, a TypeError here
  assert.throws(() => catalog.delete(null), (e) => e instanceof PageTypeError);
});

test('TexturesCatalog.delete of a texture of another catalog empties that catalog\'s category and still tells its own listeners (TC:101-121)', () => {
  // TC:105-107 work on the texture's category, wherever it is; TC:112 categories.remove(category) finds nothing here; TC:115 fires
  const owner = new TexturesCatalog();
  const other = new TexturesCatalog();
  const events = [];
  other.addTexturesListener((ev) => events.push(ev.getType()));
  const oak = new CatalogTexture('Oak', null, 1, 1);
  owner.add(new TexturesCategory('Floors'), oak);
  other.delete(oak);
  assert.deepEqual(events, [page.CollectionEvent.Type.DELETE]);
  assert.equal(owner.getCategory(0).getTexturesCount(), 0);
  assert.equal(owner.getCategoriesCount(), 1);
  assert.equal(other.getCategoriesCount(), 0);
});

test('TexturesCatalog.add with a null category or texture throws as Java does (TC:78-92)', () => {
  const catalog = new TexturesCatalog();
  // TC:79-82: an empty list: binarySearch compares nothing, then category.getName() throws (NullPointerException in Java)
  assert.throws(() => catalog.add(null, new CatalogTexture('Oak', null, 1, 1)), (e) => e instanceof PageTypeError);
  catalog.add(new TexturesCategory('Floors'), new CatalogTexture('Oak', null, 1, 1));
  // TC:79 with categories: TexturesCategory.compareTo reads the null category's name (TG:130)
  assert.throws(() => catalog.add(null, new CatalogTexture('Elm', null, 1, 1)), (e) => e instanceof PageTypeError);
  // a null texture: the new category is inserted first (TC:81-83), then TG:88 texture.setCategory throws; Java leaves the empty
  // category in the catalog (OpenJDK 21)
  assert.throws(() => catalog.add(new TexturesCategory('Walls'), null), (e) => e instanceof PageTypeError);
  assert.equal(catalog.getCategoriesCount(), 2);
  assert.equal(catalog.getCategory(1).getName(), 'Walls');
  assert.equal(catalog.getCategory(1).getTexturesCount(), 0);
});

test('a null texture listener is kept and removed like any listener (TC:60-69, CollectionChangeSupport)', () => {
  // Java: the list holds null; an event then calls null.collectionChanged: NullPointerException (a TypeError here)
  const catalog = new TexturesCatalog();
  catalog.addTexturesListener(null);
  // printed by OpenJDK 21 (TexturesCatalog and CatalogTexture of bb90e71 compiled with -g): the CollectionChangeSupport's message, with the package names
  assert.throws(() => catalog.add(new TexturesCategory('Floors'), new CatalogTexture('Oak', null, 1, 1)), (e) => e instanceof PageTypeError
    && e.message === 'Cannot invoke "com.eteks.sweethome3d.model.CollectionListener.collectionChanged(com.eteks.sweethome3d.model.CollectionEvent)" because "listener" is null');
  catalog.removeTexturesListener(null);
  catalog.add(new TexturesCategory('Floors'), new CatalogTexture('Elm', null, 1, 1)); // no listener left
  assert.equal(catalog.getCategory(0).getTexturesCount(), 2);
});

test('two listener objects are told and removed each on its own (TC:60-69) (defect 28)', () => {
  const catalog = new TexturesCatalog();
  const told = [];
  const first = { collectionChanged() { told.push('first'); } };
  const second = { collectionChanged() { told.push('second'); } };
  catalog.addTexturesListener(first);
  catalog.addTexturesListener(second);
  catalog.add(new TexturesCategory('Floors'), new CatalogTexture('Oak', null, 1, 1));
  assert.deepEqual(told, ['first', 'second']);
  catalog.removeTexturesListener(second);
  catalog.add(new TexturesCategory('Floors'), new CatalogTexture('Elm', null, 1, 1));
  assert.deepEqual(told, ['first', 'second', 'first']);
});

test('TexturesCategory.equals compares the names with the default Collator, TERTIARY (TG:115-119)', () => {
  // TG:35 COMPARATOR = Collator.getInstance(): case and accents count; values printed by OpenJDK 21 (en_US)
  const floors = new TexturesCategory('Floors');
  assert.equal(floors.equals(floors), true);
  assert.equal(floors.equals(new TexturesCategory('Floors')), true);
  assert.equal(floors.equals(new TexturesCategory('floors')), false);
  assert.equal(new TexturesCategory('Café').equals(new TexturesCategory('Cafe')), false);
  assert.equal(floors.equals(null), false);
  assert.equal(floors.equals('Floors'), false);
  // a null name on either side: Collator.equals(String, String) throws a NullPointerException (RuleBasedCollator.compare)
  assert.throws(() => new TexturesCategory(null).equals(floors), (e) => e instanceof PageTypeError);
  assert.throws(() => floors.equals(new TexturesCategory(null)), (e) => e instanceof PageTypeError);
});

test('TexturesCategory.compareTo compares the names with the default Collator (TG:129-131)', () => {
  // values printed by OpenJDK 21 (en_US): lowercase before uppercase at TERTIARY strength
  const compare = (a, b) => new TexturesCategory(a).compareTo(new TexturesCategory(b));
  assert.equal(compare('Bricks', 'Floors'), -1);
  assert.equal(compare('Floors', 'Bricks'), 1);
  assert.equal(compare('Floors', 'floors'), 1);
  assert.equal(compare('floors', 'Floors'), -1);
  assert.equal(compare('Floors', 'Floors'), 0);
  // TG:130 category.name: a null category throws a NullPointerException in Java, a TypeError here
  assert.throws(() => new TexturesCategory('Floors').compareTo(null), (e) => e instanceof PageTypeError);
  assert.throws(() => compare('Floors', null), (e) => e instanceof PageTypeError);
});

test('TexturesCategory finds its textures by identity and refuses to delete one it does not hold (TG:79-110)', () => {
  const category = new TexturesCategory('Floors');
  const oak = new CatalogTexture('Oak', null, 1, 1);
  category.add(oak); // TG:87-94 (package-private in Java, called by TexturesCatalog.add)
  assert.equal(oak.getCategory(), category); // TG:88
  assert.equal(category.getIndexOfTexture(oak), 0); // TG:79-81, List.indexOf with CatalogTexture.equals, the identity
  assert.equal(category.getIndexOfTexture(new CatalogTexture('Oak', null, 1, 1)), -1);
  assert.equal(category.getIndexOfTexture(null), -1);
  const before = category.getTextures();
  // TG:101-106: IllegalArgumentException(name + " doesn't contain texture " + texture.getName())
  assert.throws(() => category.delete(new CatalogTexture('Elm', null, 1, 1)),
    (e) => e instanceof page.IllegalArgumentException && e.message === "Floors doesn't contain texture Elm");
  // TG:103-105 with a null texture: texture.getName() throws a NullPointerException in Java, a TypeError here
  assert.throws(() => category.delete(null), (e) => e instanceof PageTypeError);
  category.delete(oak); // TG:107-109: from a copy of the list
  assert.equal(category.getTexturesCount(), 0);
  assert.equal(before.length, 1);
});

// Review Focus 3: the page subclasses TexturesCatalog as sh3djs/src/DefaultTexturesCatalog.js:29-53 does,
// `TexturesCatalog.call(this)` then `DefaultTexturesCatalog.prototype = Object.create(TexturesCatalog.prototype)`.
test('a JS subclass made with TexturesCatalog.call(this) gets the catalog\'s state and methods (DefaultTexturesCatalog.js:29-53)', () => {
  const Subclass = vm.runInContext(`(function () {
    function Subclass() {
      TexturesCatalog.call(this);
    }
    Subclass.prototype = Object.create(TexturesCatalog.prototype);
    Subclass.prototype.constructor = Subclass;
    return Subclass;
  })()`, page);
  const catalog = new Subclass();
  const other = new Subclass();
  assert.ok(catalog instanceof TexturesCatalog);
  assert.equal(catalog.getCategoriesCount(), 0); // TC:31
  const sources = [];
  const listener = { collectionChanged(ev) { sources.push(ev.getSource()); } };
  catalog.addTexturesListener(listener); // TC:32-33: the change support has the subclass instance as its source
  const oak = new CatalogTexture('Oak', null, 1, 1);
  catalog.add(new TexturesCategory('Floors'), oak);
  assert.equal(sources.length, 1);
  assert.equal(sources[0], catalog);
  assert.equal(catalog.getCategory(0).getTexture(0), oak);
  assert.equal(other.getCategoriesCount(), 0); // each instance has its own lists
  catalog.removeTexturesListener(listener);
  catalog.delete(oak);
  assert.equal(sources.length, 1);
  assert.equal(catalog.getCategoriesCount(), 0);
});

test('removing a listener object never added leaves a null listener in place (TC:67-69, CollectionChangeSupport remove) (defect 28)', () => {
  // Java's remove(listener) takes out only an occurrence of that object: the null added before stays, and the next event
  // calls it (NullPointerException in Java, a TypeError here)
  const catalog = new TexturesCatalog();
  catalog.addTexturesListener(null);
  catalog.removeTexturesListener({ collectionChanged() {} });
  assert.throws(() => catalog.add(new TexturesCategory('Floors'), new CatalogTexture('Oak', null, 1, 1)), (e) => e instanceof PageTypeError);
});

test('TexturesCatalog.delete removes the first category equal to the emptied one, by name (TC:109-113) (defect 30)', () => {
  // TC:112 this.categories.remove(category): java.util.ArrayList.remove(Object) takes out the first element o.equals(element), and
  // TexturesCategory.equals (TG:115-119) compares the names. Deleting through another catalog a texture whose emptied category has
  // the name of one of its categories removes that category (OpenJDK 21: other ends with 0 categories, elm still says Floors)
  const owner = new TexturesCatalog();
  const other = new TexturesCatalog();
  const oak = new CatalogTexture('Oak', null, 1, 1);
  const elm = new CatalogTexture('Elm', null, 1, 1);
  owner.add(new TexturesCategory('Floors'), oak);
  other.add(new TexturesCategory('Floors'), elm);
  other.delete(oak);
  assert.equal(other.getCategoriesCount(), 0);
  assert.equal(elm.getCategory().getName(), 'Floors');
  assert.equal(owner.getCategoriesCount(), 1);
});

// Unit tests of the core's FurnitureCatalog and FurnitureCategory (sh3djs/src/core/model/FurnitureCatalog.ts, FurnitureCategory.ts).
// Expected values: FurnitureCatalog.java and FurnitureCategory.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/FurnitureCatalog.java`), cited FC:<line> and FG:<line>;
// CollectionChangeSupport.java at bb90e71, cited CS:<line>. Values marked "printed by OpenJDK 21" come from those two classes and
// CollectionChangeSupport.java of bb90e71 run verbatim with OpenJDK 21.0.13 (locale en_US), with a stand-in CatalogPieceOfFurniture
// holding an id, a name, a category and CatalogPieceOfFurniture.java:1234-1243's compareTo.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore, pageArray, plain } from '../../support/core.mjs';

const page = loadCore();
const { FurnitureCatalog, FurnitureCategory, CatalogPieceOfFurniture, IllegalArgumentException } = page;
const { ADD, DELETE } = page.CollectionEvent.Type;
const PageTypeError = vm.runInContext('TypeError', page); // the page's TypeError (its own realm)

const IDENTITY = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
// The 18-argument catalog constructor (CatalogPieceOfFurniture.java:224-233) with an id and a name; the other values do not matter here
function piece(id, name) {
  return new CatalogPieceOfFurniture(id, name, null, null, null, null, 40, 40, 90, 0, true, pageArray(page, IDENTITY), null,
    true, true, true, null, null);
}
const names = (list) => Array.from(list, (item) => item.getName());

test('FurnitureCatalog() starts without a category and keeps the categories sorted by name (FC:31, FC:39-55, FC:79-93)', () => {
  // FC:31 categories = new ArrayList; FC:80-84 a category is inserted at its binary-search place (FurnitureCategory.compareTo, FG:129-131)
  const catalog = new FurnitureCatalog();
  assert.equal(catalog.getCategoriesCount(), 0);
  assert.deepEqual(plain(catalog.getCategories()), []);
  catalog.add(new FurnitureCategory('Kitchen'), piece('t', 'Table'));
  catalog.add(new FurnitureCategory('Living room'), piece('s', 'Sofa'));
  catalog.add(new FurnitureCategory('Bedroom'), piece('b', 'Bed'));
  assert.equal(catalog.getCategoriesCount(), 3);
  assert.deepEqual(names(catalog.getCategories()), ['Bedroom', 'Kitchen', 'Living room']);
  assert.equal(catalog.getCategory(0).getName(), 'Bedroom'); // FC:53-55
  assert.equal(catalog.getCategory(2).getName(), 'Living room');
});

test('FurnitureCatalog.add tells the listeners of each piece at its index in its category (FC:79-93)', () => {
  // FC:91-92 fireCollectionChanged(piece, category.getIndexOfPieceOfFurniture(piece), ADD), the catalog as source (FC:32-33);
  // printed by OpenJDK 21: Table 0, Chair 0, Bed 0, Stool 1, categories [Bedroom, Kitchen], Kitchen [Chair, Stool, Table]
  const catalog = new FurnitureCatalog();
  const events = [];
  catalog.addFurnitureListener((ev) => events.push([ev.getSource(), ev.getItem().getName(), ev.getIndex(), ev.getType()]));
  catalog.add(new FurnitureCategory('Kitchen'), piece('t', 'Table'));
  catalog.add(new FurnitureCategory('Kitchen'), piece('c', 'Chair'));
  catalog.add(new FurnitureCategory('Bedroom'), piece('b', 'Bed'));
  catalog.add(new FurnitureCategory('Kitchen'), piece('s', 'Stool'));
  assert.deepEqual(events, [[catalog, 'Table', 0, ADD], [catalog, 'Chair', 0, ADD], [catalog, 'Bed', 0, ADD], [catalog, 'Stool', 1, ADD]]);
  assert.deepEqual(names(catalog.getCategories()), ['Bedroom', 'Kitchen']);
  assert.deepEqual(names(catalog.getCategory(1).getFurniture()), ['Chair', 'Stool', 'Table']);
});

test('FurnitureCatalog.add puts a new category at its sorted place as a copy, and adds to the category it already has (FC:79-93)', () => {
  // FC:82-84 a new FurnitureCategory(category.getName()) inserted at -index - 1; FC:86 else the catalog's own category
  const catalog = new FurnitureCatalog();
  const kitchen = new FurnitureCategory('Kitchen');
  const table = piece('t', 'Table');
  catalog.add(kitchen, table);
  const kept = catalog.getCategory(0);
  assert.notEqual(kept, kitchen); // FC:83: a copy of the category given, never the given object
  assert.equal(kitchen.getFurnitureCount(), 0);
  assert.equal(table.getCategory(), kept); // FG:88: the piece belongs to the catalog's category
  const chair = piece('c', 'Chair');
  catalog.add(new FurnitureCategory('Kitchen'), chair); // FC:86: the category already there
  assert.equal(catalog.getCategoriesCount(), 1);
  assert.equal(chair.getCategory(), kept);
  assert.deepEqual(names(kept.getFurniture()), ['Chair', 'Table']);
});

test('FurnitureCatalog.add with a null category or piece throws as Java does (FC:79-93)', () => {
  // printed by OpenJDK 21: a NullPointerException each time, and the category made for a null piece stays (Kitchen, Walls)
  const catalog = new FurnitureCatalog();
  // FC:80-83: an empty list: binarySearch compares nothing, then category.getName() throws
  assert.throws(() => catalog.add(null, piece('x', 'X')), (e) => e instanceof PageTypeError);
  catalog.add(new FurnitureCategory('Kitchen'), piece('t', 'Table'));
  // FC:80 with a category: FurnitureCategory.compareTo reads the null category's name (FG:130)
  assert.throws(() => catalog.add(null, piece('y', 'Y')), (e) => e instanceof PageTypeError);
  // a null piece: the new category is inserted first (FC:82-84), then FG:88 piece.setCategory throws
  assert.throws(() => catalog.add(new FurnitureCategory('Walls'), null), (e) => e instanceof PageTypeError);
  assert.deepEqual(names(catalog.getCategories()), ['Kitchen', 'Walls']);
  assert.equal(catalog.getCategory(1).getFurnitureCount(), 0);
});

// The furniture listeners (FC:60-69): CollectionChangeSupport keeps them in a list (CS:47-57: add appends, remove(listener) removes its
// first occurrence and ignores a listener it does not hold; CS:75-87 calls each listener's collectionChanged). A Java listener is an
// object implementing CollectionListener; page code passes functions (FurnitureCatalogListPanel.js:206, HomePane.js:1924).
test('a listener function added twice is told twice, removed once is told once, and one never added is ignored (FC:60-69)', () => {
  // printed by OpenJDK 21: 2 after one add, 3 after the next add once removed, still 3 once removed again and after removing others
  const catalog = new FurnitureCatalog();
  let count = 0;
  const listener = () => count++;
  catalog.addFurnitureListener(listener);
  catalog.addFurnitureListener(listener);
  catalog.add(new FurnitureCategory('Kitchen'), piece('t', 'Table'));
  assert.equal(count, 2);
  catalog.removeFurnitureListener(listener);
  catalog.add(new FurnitureCategory('Kitchen'), piece('c', 'Chair'));
  assert.equal(count, 3);
  catalog.removeFurnitureListener(listener);
  catalog.removeFurnitureListener(listener); // no longer held: ignored
  catalog.removeFurnitureListener(() => {}); // never added: ignored
  catalog.add(new FurnitureCategory('Kitchen'), piece('s', 'Stool'));
  assert.equal(count, 3);
});

test('a listener object added to the catalog is told through its collectionChanged method (FC:60-62, CS:83-85)', () => {
  const catalog = new FurnitureCatalog();
  const events = [];
  const listener = { collectionChanged(ev) { events.push([this, ev.getItem().getName(), ev.getType()]); } };
  catalog.addFurnitureListener(listener);
  const table = piece('t', 'Table');
  catalog.add(new FurnitureCategory('Kitchen'), table);
  catalog.delete(table);
  assert.deepEqual(events, [[listener, 'Table', ADD], [listener, 'Table', DELETE]]);
});

test('removing a listener object never added is ignored (FC:67-69, CS:55-57)', () => {
  // CS:56 remove(listener) takes out only an occurrence of that object: a listener function added before stays and is told
  const catalog = new FurnitureCatalog();
  let count = 0;
  catalog.addFurnitureListener(() => count++);
  catalog.removeFurnitureListener({ collectionChanged() {} });
  catalog.add(new FurnitureCategory('Kitchen'), piece('t', 'Table'));
  assert.equal(count, 1);
});

test('a null furniture listener is kept and removed like any listener (FC:60-69, CS:47-57)', () => {
  // Java: the list holds null; an event then calls null.collectionChanged: NullPointerException (a TypeError here)
  const catalog = new FurnitureCatalog();
  catalog.addFurnitureListener(null);
  assert.throws(() => catalog.add(new FurnitureCategory('Kitchen'), piece('t', 'Table')), (e) => e instanceof PageTypeError);
  catalog.removeFurnitureListener(null);
  catalog.add(new FurnitureCategory('Kitchen'), piece('c', 'Chair')); // no listener left
  assert.equal(catalog.getCategory(0).getFurnitureCount(), 2);
});

test('FurnitureCatalog.delete removes the piece, then its emptied category, and tells the listeners (FC:103-123)', () => {
  const catalog = new FurnitureCatalog();
  const events = [];
  catalog.addFurnitureListener((ev) => events.push([ev.getItem().getName(), ev.getIndex(), ev.getType()]));
  const oak = piece('o', 'Oak table');
  const pine = piece('p', 'Pine table');
  catalog.add(new FurnitureCategory('Kitchen'), oak);
  catalog.add(new FurnitureCategory('Kitchen'), pine);
  const before = catalog.getCategories();
  const furnitureBefore = catalog.getCategory(0).getFurniture();
  catalog.delete(pine); // FC:107-109: its index in its category, then FG:101-110
  assert.deepEqual(events.pop(), ['Pine table', 1, DELETE]); // FC:117
  assert.equal(catalog.getCategoriesCount(), 1); // the category keeps oak
  assert.equal(furnitureBefore.length, 2); // FG:107-109: a list read before is not changed
  catalog.delete(oak); // FC:111-115: the emptied category goes, from a copy of the list
  assert.deepEqual(events.pop(), ['Oak table', 0, DELETE]);
  assert.equal(catalog.getCategoriesCount(), 0);
  assert.equal(before.length, 1); // a list read before is not changed by the delete
  assert.equal(oak.getCategory().getName(), 'Kitchen'); // FC:103-123 never clears the piece's category
});

test('FurnitureCatalog.delete removes an emptied category between others and keeps the others in order (FC:111-117)', () => {
  // FC:114 categories.remove(category) takes out the emptied category wherever it is; printed by OpenJDK 21: Kitchen emptied in
  // [Bedroom, Kitchen, Living room] leaves [Bedroom, Living room] (Table 0 DELETE), then Living room emptied leaves [Bedroom]
  // (Sofa 0 DELETE)
  const catalog = new FurnitureCatalog();
  const events = [];
  catalog.addFurnitureListener((ev) => events.push([ev.getItem().getName(), ev.getIndex(), ev.getType()]));
  catalog.add(new FurnitureCategory('Kitchen'), piece('t', 'Table'));
  catalog.add(new FurnitureCategory('Bedroom'), piece('b', 'Bed'));
  catalog.add(new FurnitureCategory('Living room'), piece('s', 'Sofa'));
  events.length = 0;
  catalog.delete(catalog.getCategory(1).getPieceOfFurniture(0));
  assert.deepEqual(names(catalog.getCategories()), ['Bedroom', 'Living room']);
  catalog.delete(catalog.getCategory(1).getPieceOfFurniture(0));
  assert.deepEqual(names(catalog.getCategories()), ['Bedroom']);
  assert.deepEqual(events, [['Table', 0, DELETE], ['Sofa', 0, DELETE]]);
});

test('FurnitureCatalog.delete throws IllegalArgumentException for a piece it does not hold (FC:122)', () => {
  // printed by OpenJDK 21: "catalog doesn't contain piece Ash", then "... Pine"; a null piece: NullPointerException (FC:104)
  const catalog = new FurnitureCatalog();
  const refused = (name) => (e) => e instanceof IllegalArgumentException && e.message === `catalog doesn't contain piece ${name}`;
  assert.throws(() => catalog.delete(piece('a', 'Ash')), refused('Ash')); // FC:106: a piece without category
  const pine = piece('p', 'Pine');
  catalog.add(new FurnitureCategory('Kitchen'), pine);
  catalog.delete(pine);
  assert.throws(() => catalog.delete(pine), refused('Pine')); // FC:108: its category no longer holds it (deleted twice)
  assert.equal(pine.getCategory().getName(), 'Kitchen');
  assert.throws(() => catalog.delete(null), (e) => e instanceof PageTypeError);
});

test('FurnitureCatalog.delete of a piece of another catalog empties that catalog\'s category and still tells its own listeners (FC:103-123)', () => {
  // FC:107-109 work on the piece's category, wherever it is; FC:114 categories.remove(category) finds nothing here; FC:117 fires
  const owner = new FurnitureCatalog();
  const other = new FurnitureCatalog();
  const events = [];
  other.addFurnitureListener((ev) => events.push(ev.getType()));
  const oak = piece('o', 'Oak table');
  owner.add(new FurnitureCategory('Kitchen'), oak);
  other.delete(oak);
  assert.deepEqual(events, [DELETE]);
  assert.equal(owner.getCategory(0).getFurnitureCount(), 0);
  assert.equal(owner.getCategoriesCount(), 1);
  assert.equal(other.getCategoriesCount(), 0);
});

test('FurnitureCatalog.getPieceOfFurnitureWithId returns the piece of that id, else null (FC:129-138)', () => {
  // FC:132 id.equals(piece.getId()), in category order then piece order; printed by OpenJDK 21: Bed, null, and null for a null id
  // in an empty catalog (no piece is compared)
  const catalog = new FurnitureCatalog();
  assert.equal(catalog.getPieceOfFurnitureWithId(null), null);
  assert.equal(catalog.getPieceOfFurnitureWithId('bed-1'), null);
  const table = piece(null, 'Table');
  const bed = piece('bed-1', 'Bed');
  const sofa = piece('sofa-1', 'Sofa');
  catalog.add(new FurnitureCategory('Kitchen'), table);
  catalog.add(new FurnitureCategory('Bedroom'), bed);
  catalog.add(new FurnitureCategory('Living room'), sofa);
  assert.equal(catalog.getPieceOfFurnitureWithId('bed-1'), bed);
  assert.equal(catalog.getPieceOfFurnitureWithId('sofa-1'), sofa);
  assert.equal(catalog.getPieceOfFurnitureWithId('missing'), null);
});

test('FurnitureCategory(String) has the name and no furniture (FG:41-73)', () => {
  // FG:41-44: name stored, furniture = new ArrayList; getters FG:49, 57, 64, 71
  const category = new FurnitureCategory('Kitchen');
  assert.equal(category.getName(), 'Kitchen');
  assert.equal(category.getFurnitureCount(), 0);
  assert.deepEqual(plain(category.getFurniture()), []);
  assert.equal(new FurnitureCategory(null).getName(), null);
});

test('FurnitureCategory.add keeps the furniture sorted by name and sets the piece\'s category (FG:87-94)', () => {
  // FG:88-93: piece.setCategory(this), then the binary-search place (CatalogPieceOfFurniture.compareTo); the names differ in their
  // letters, so their order does not depend on the collator's strength
  const category = new FurnitureCategory('Living room');
  const pieces = ['Table', 'Chair', 'Armchair', 'Sofa', 'Bench'].map((name) => piece(null, name));
  for (const item of pieces) {
    category.add(item);
    assert.equal(item.getCategory(), category);
  }
  assert.deepEqual(names(category.getFurniture()), ['Armchair', 'Bench', 'Chair', 'Sofa', 'Table']);
  assert.equal(category.getPieceOfFurniture(0), pieces[2]); // FG:71-73
  assert.equal(category.getPieceOfFurniture(4), pieces[0]);
});

test('FurnitureCategory finds its pieces by identity and refuses to delete one it does not hold (FG:79-110)', () => {
  const category = new FurnitureCategory('Kitchen');
  const oak = piece('o', 'Oak');
  category.add(oak); // FG:87-94 (package-private in Java, called by FurnitureCatalog.add)
  assert.equal(category.getIndexOfPieceOfFurniture(oak), 0); // FG:79-81, List.indexOf with CatalogPieceOfFurniture.equals, the identity
  assert.equal(category.getIndexOfPieceOfFurniture(piece('o', 'Oak')), -1);
  assert.equal(category.getIndexOfPieceOfFurniture(null), -1); // printed by OpenJDK 21
  const before = category.getFurniture();
  // FG:102-106: IllegalArgumentException(name + " doesn't contain piece " + piece.getName()), printed by OpenJDK 21
  assert.throws(() => category.delete(piece('e', 'Elm')),
    (e) => e instanceof IllegalArgumentException && e.message === "Kitchen doesn't contain piece Elm");
  // FG:105 with a null piece: piece.getName() throws a NullPointerException in Java, a TypeError here
  assert.throws(() => category.delete(null), (e) => e instanceof PageTypeError);
  category.delete(oak); // FG:107-109: from a copy of the list
  assert.equal(category.getFurnitureCount(), 0);
  assert.equal(before.length, 1);
});

test('FurnitureCategory.equals compares the names with the default Collator, TERTIARY (FG:115-119)', () => {
  // FG:35 COMPARATOR = Collator.getInstance(): case and accents count; printed by OpenJDK 21 (en_US)
  const kitchen = new FurnitureCategory('Kitchen');
  assert.equal(kitchen.equals(kitchen), true);
  assert.equal(kitchen.equals(new FurnitureCategory('Kitchen')), true);
  assert.equal(kitchen.equals(new FurnitureCategory('kitchen')), false);
  assert.equal(kitchen.equals(new FurnitureCategory('Bedroom')), false);
  assert.equal(new FurnitureCategory('Salón').equals(new FurnitureCategory('Salon')), false);
  assert.equal(kitchen.equals(null), false);
  assert.equal(kitchen.equals('Kitchen'), false);
  // a null name on either side: Collator.equals(String, String) throws a NullPointerException (RuleBasedCollator.compare)
  assert.throws(() => new FurnitureCategory(null).equals(kitchen), (e) => e instanceof PageTypeError);
  assert.throws(() => kitchen.equals(new FurnitureCategory(null)), (e) => e instanceof PageTypeError);
});

test('FurnitureCategory.compareTo compares the names with the default Collator (FG:129-131)', () => {
  // printed by OpenJDK 21 (en_US): lowercase before uppercase, an unaccented letter before its accented one at TERTIARY strength
  const compare = (a, b) => new FurnitureCategory(a).compareTo(new FurnitureCategory(b));
  assert.equal(compare('Bedroom', 'Kitchen'), -1);
  assert.equal(compare('Kitchen', 'Bedroom'), 1);
  assert.equal(compare('Kitchen', 'kitchen'), 1);
  assert.equal(compare('kitchen', 'Kitchen'), -1);
  assert.equal(compare('Kitchen', 'Kitchen'), 0);
  assert.equal(compare('Salón', 'Salon'), 1);
  assert.equal(compare('Salon', 'Salón'), -1);
  // FG:130 category.name: a null category throws a NullPointerException in Java, a TypeError here; a null name too
  assert.throws(() => new FurnitureCategory('Kitchen').compareTo(null), (e) => e instanceof PageTypeError);
  assert.throws(() => compare('Kitchen', null), (e) => e instanceof PageTypeError);
});

test('FurnitureCategory.hashCode() is its name\'s String.hashCode (FG:121-124)', () => {
  // java.lang.String.hashCode, printed by OpenJDK 21; a null name throws (FG:123 this.name.hashCode(): NullPointerException)
  assert.equal(new FurnitureCategory('Kitchen').hashCode(), 959541124);
  assert.equal(new FurnitureCategory('').hashCode(), 0);
  assert.equal(new FurnitureCategory('Salle de séjour').hashCode(), 829034446);
  assert.equal(new FurnitureCategory('Living room').hashCode(), -980150318);
  assert.throws(() => new FurnitureCategory(null).hashCode(), (e) => e instanceof PageTypeError);
});

// Review Focus 2: the page subclasses FurnitureCatalog as sh3djs/src/DefaultFurnitureCatalog.js:29-50 does,
// `FurnitureCatalog.call(this)` then `DefaultFurnitureCatalog.prototype = Object.create(FurnitureCatalog.prototype)`. The page file
// is loaded read-only (its two-argument form with no catalog URL reads nothing).
const pageWithCatalog = loadCore({ application: ['DefaultFurnitureCatalog.js'] });

function defaultCatalog() {
  return new pageWithCatalog.DefaultFurnitureCatalog(pageArray(pageWithCatalog, []), 'test://furniture/');
}
function pagePiece(id, name) {
  return new pageWithCatalog.CatalogPieceOfFurniture(id, name, null, null, null, null, 40, 40, 90, 0, true,
    pageArray(pageWithCatalog, IDENTITY), null, true, true, true, null, null);
}

test('DefaultFurnitureCatalog, made with FurnitureCatalog.call(this), gets the catalog\'s state and methods (DefaultFurnitureCatalog.js:29-50)', () => {
  const catalog = defaultCatalog();
  const other = defaultCatalog();
  assert.ok(catalog instanceof pageWithCatalog.FurnitureCatalog);
  assert.equal(catalog.getCategoriesCount(), 0); // FC:31
  assert.deepEqual(plain(catalog.getLibraries()), []); // its own state, set after FurnitureCatalog.call(this)
  const sources = [];
  catalog.addFurnitureListener((ev) => sources.push(ev.getSource())); // FC:32-33: the change support's source is the subclass instance
  const table = pagePiece('t', 'Table');
  catalog.add(new pageWithCatalog.FurnitureCategory('Kitchen'), table);
  assert.deepEqual(sources, [catalog]);
  assert.equal(catalog.getCategory(0).getPieceOfFurniture(0), table);
  assert.equal(catalog.getPieceOfFurnitureWithId('t'), table);
  assert.equal(other.getCategoriesCount(), 0); // each instance has its own lists
  catalog.delete(table);
  assert.equal(catalog.getCategoriesCount(), 0);
  assert.equal(sources.length, 2);
});

test('DefaultFurnitureCatalog keeps its furniture listener functions as FurnitureCatalog does: added twice, removed once, never added (FC:60-69)', () => {
  const catalog = defaultCatalog();
  const other = defaultCatalog();
  let count = 0;
  const listener = () => count++;
  catalog.addFurnitureListener(listener);
  catalog.addFurnitureListener(listener);
  catalog.add(new pageWithCatalog.FurnitureCategory('Kitchen'), pagePiece('t', 'Table'));
  assert.equal(count, 2);
  catalog.removeFurnitureListener(listener);
  catalog.add(new pageWithCatalog.FurnitureCategory('Kitchen'), pagePiece('c', 'Chair'));
  assert.equal(count, 3);
  catalog.removeFurnitureListener(() => {}); // never added: ignored
  catalog.add(new pageWithCatalog.FurnitureCategory('Kitchen'), pagePiece('s', 'Stool'));
  assert.equal(count, 4);
  other.add(new pageWithCatalog.FurnitureCategory('Kitchen'), pagePiece('b', 'Bench')); // another instance's listeners
  assert.equal(count, 4);
});

// Defects found by the stage-1 tests (docs/FORK.md, "Defects fixed after the conversion"), values printed by OpenJDK 21
test('a furniture listener object added twice and removed once is still told once of each change, and removing it stops it (FC:60-69) (defect 48)', () => {
  // CS:48 add appends the object, CS:56 remove(listener) takes out its first occurrence (printed by OpenJDK 21: 2, 3, 3)
  const catalog = new FurnitureCatalog();
  let count = 0;
  const listener = { collectionChanged() { count++; } };
  catalog.addFurnitureListener(listener);
  catalog.addFurnitureListener(listener);
  catalog.add(new FurnitureCategory('Kitchen'), piece('t', 'Table'));
  assert.equal(count, 2); // twice in the list
  catalog.removeFurnitureListener(listener); // its first occurrence
  catalog.add(new FurnitureCategory('Kitchen'), piece('c', 'Chair'));
  assert.equal(count, 3);
  catalog.removeFurnitureListener(listener);
  catalog.removeFurnitureListener(listener); // no longer held: ignored
  catalog.add(new FurnitureCategory('Kitchen'), piece('s', 'Stool'));
  assert.equal(count, 3);
});

test('two furniture listener objects are told and removed each on its own (FC:60-69) (defect 48)', () => {
  const catalog = new FurnitureCatalog();
  const told = [];
  const first = { collectionChanged() { told.push('first'); } };
  const second = { collectionChanged() { told.push('second'); } };
  catalog.addFurnitureListener(first);
  catalog.addFurnitureListener(second);
  catalog.add(new FurnitureCategory('Kitchen'), piece('t', 'Table'));
  assert.deepEqual(told, ['first', 'second']);
  catalog.removeFurnitureListener(second);
  catalog.add(new FurnitureCategory('Kitchen'), piece('c', 'Chair'));
  assert.deepEqual(told, ['first', 'second', 'first']);
});

test('DefaultFurnitureCatalog keeps its furniture listener objects as FurnitureCatalog does: added twice, removed once, never added (FC:60-69) (defect 48)', () => {
  // Review Focus 2 with listener objects (DefaultFurnitureCatalog.js:29-50, FurnitureCatalog.call(this))
  const catalog = defaultCatalog();
  const other = defaultCatalog();
  let count = 0;
  const listener = { collectionChanged() { count++; } };
  catalog.addFurnitureListener(listener);
  catalog.addFurnitureListener(listener);
  catalog.add(new pageWithCatalog.FurnitureCategory('Kitchen'), pagePiece('t', 'Table'));
  assert.equal(count, 2);
  catalog.removeFurnitureListener(listener);
  catalog.removeFurnitureListener({ collectionChanged() {} }); // never added: ignored
  catalog.add(new pageWithCatalog.FurnitureCategory('Kitchen'), pagePiece('c', 'Chair'));
  assert.equal(count, 3);
  other.removeFurnitureListener(listener); // never added to the other instance: ignored there, kept here
  catalog.add(new pageWithCatalog.FurnitureCategory('Kitchen'), pagePiece('s', 'Stool'));
  assert.equal(count, 4);
  catalog.removeFurnitureListener(listener);
  catalog.add(new pageWithCatalog.FurnitureCategory('Kitchen'), pagePiece('b', 'Bench'));
  assert.equal(count, 4);
});

const outOfBounds = (message) => (e) => e.message === message && e.__classes.includes('java.lang.IndexOutOfBoundsException');

test('FurnitureCatalog.getCategory(int) throws IndexOutOfBoundsException for an index out of range (FC:53-55) (defect 50)', () => {
  // FC:54 this.categories.get(index): java.util.ArrayList.get (messages printed by OpenJDK 21)
  const catalog = new FurnitureCatalog();
  assert.throws(() => catalog.getCategory(0), outOfBounds('Index 0 out of bounds for length 0'));
  catalog.add(new FurnitureCategory('Kitchen'), piece('t', 'Table'));
  assert.throws(() => catalog.getCategory(1), outOfBounds('Index 1 out of bounds for length 1'));
  assert.throws(() => catalog.getCategory(-1), outOfBounds('Index -1 out of bounds for length 1'));
});

test('FurnitureCategory.getPieceOfFurniture(int) throws IndexOutOfBoundsException for an index out of range (FG:71-73) (defect 51)', () => {
  // FG:72 this.furniture.get(index): java.util.ArrayList.get (messages printed by OpenJDK 21)
  const category = new FurnitureCategory('Kitchen');
  assert.throws(() => category.getPieceOfFurniture(0), outOfBounds('Index 0 out of bounds for length 0'));
  category.add(piece('t', 'Table'));
  assert.throws(() => category.getPieceOfFurniture(5), outOfBounds('Index 5 out of bounds for length 1'));
  assert.throws(() => category.getPieceOfFurniture(1), outOfBounds('Index 1 out of bounds for length 1'));
  assert.throws(() => category.getPieceOfFurniture(-1), outOfBounds('Index -1 out of bounds for length 1'));
});

test('FurnitureCatalog.delete removes the first category equal to the emptied one, by name (FC:111-115) (defect 52)', () => {
  // FC:114 this.categories.remove(category): java.util.ArrayList.remove(Object) takes out the first element o.equals(element), and
  // FurnitureCategory.equals (FG:115-119) compares the names. Deleting through another catalog a piece whose emptied category has
  // the name of one of its categories removes that category (printed by OpenJDK 21: other ends with 0 categories, owner with 1,
  // elm's category still Kitchen)
  const owner = new FurnitureCatalog();
  const other = new FurnitureCatalog();
  const oak = piece('o', 'Oak table');
  const elm = piece('e', 'Elm table');
  owner.add(new FurnitureCategory('Kitchen'), oak);
  other.add(new FurnitureCategory('Kitchen'), elm);
  other.delete(oak);
  assert.equal(other.getCategoriesCount(), 0);
  assert.equal(owner.getCategoriesCount(), 1);
  assert.equal(elm.getCategory().getName(), 'Kitchen');
});

test('FurnitureCatalog.getPieceOfFurnitureWithId(null) throws a NullPointerException once a piece is reached (FC:129-138) (defect 53)', () => {
  // FC:132 id.equals(piece.getId()) dereferences the null id at the first piece, whatever its id: printed by OpenJDK 21,
  // NullPointerException (a TypeError here); an empty catalog compares nothing and returns null
  const catalog = new FurnitureCatalog();
  assert.equal(catalog.getPieceOfFurnitureWithId(null), null);
  catalog.add(new FurnitureCategory('Kitchen'), piece(null, 'Table'));
  catalog.add(new FurnitureCategory('Bedroom'), piece('bed-1', 'Bed'));
  assert.throws(() => catalog.getPieceOfFurnitureWithId(null),
    (e) => e instanceof PageTypeError && e.message === 'Cannot invoke "String.equals(Object)" because "id" is null');
});

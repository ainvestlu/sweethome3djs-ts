// Unit tests of the core's HomeShelfUnit constructors (sh3djs/src/core/model/HomeShelfUnit.ts).
// Expected values: HomeShelfUnit.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/HomeShelfUnit.java`), cited HS:<line>,
// and HomePieceOfFurniture.java, cited HPF:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore, pageArray, plain } from '../../support/core.mjs';

const page = loadCore();
const { HomeShelfUnit, CatalogShelfUnit, BoxBounds, URLContent } = page;

const icon = new URLContent('test://icon.png');
const model = new URLContent('test://shelf.obj');
const box = new BoxBounds(0, 0, 0, 80, 30, 2);

// the 34-argument catalog shelf unit (CatalogShelfUnit.java:78-100) with two shelf elevations and one box
const catalogShelf = () => new CatalogShelfUnit('shelf-1', 'Shelf', null, null, null, pageArray(page, []), null, null, icon, null, model,
  80, 30, 180, 0, 1, pageArray(page, [30, 70]), pageArray(page, [box]), true, null, null, 0, null, null, true, true, true, true,
  null, null, null, null, null);

function homeShelfWithProperties() {
  const unit = new HomeShelfUnit(catalogShelf());
  unit.setProperty('a', '1');
  unit.setProperty('b', '2');
  return unit;
}

/** HS:81-82: the shelf elevations and boxes of the unit. */
function assertShelf(unit) {
  assert.equal(unit.getName(), 'Shelf'); // HPF:411
  assert.deepEqual([unit.getWidth(), unit.getDepth(), unit.getHeight()], [80, 30, 180]);
  assert.deepEqual(plain(unit.getShelfElevations()), [30, 70]); // HS:81, getter HS:88
  assert.equal(unit.getShelfBoxes().length, 1); // HS:82, getter HS:114
  assert.equal(unit.getShelfBoxes()[0].equals(box), true);
}

test('HomeShelfUnit(ShelfUnit) copies the unit and no property', () => {
  // HS:46-48: this(shelfUnit, EMPTY_PROPERTY_ARRAY) -> HS:57-59 createId("shelfUnit") -> HS:79-83
  const unit = new HomeShelfUnit(homeShelfWithProperties());
  assert.match(unit.getId(), /^shelfUnit-/);
  assert.deepEqual(plain(unit.getPropertyNames().toArray()), []);
  assertShelf(new HomeShelfUnit(catalogShelf()));
});

test('HomeShelfUnit(ShelfUnit, String[]) copies the named properties', () => {
  // HS:57-59 -> HS:79-83
  const unit = new HomeShelfUnit(homeShelfWithProperties(), pageArray(page, ['a']));
  assert.match(unit.getId(), /^shelfUnit-/);
  assertShelf(unit);
  assert.deepEqual(plain(unit.getPropertyNames().toArray()), ['a']);
});

test('HomeShelfUnit(String, ShelfUnit) keeps the id and copies no property', () => {
  // HS:67-69: this(id, shelfUnit, EMPTY_PROPERTY_ARRAY)
  const unit = new HomeShelfUnit('shelf-1', homeShelfWithProperties());
  assert.equal(unit.getId(), 'shelf-1');
  assert.deepEqual(plain(unit.getPropertyNames().toArray()), []);
  assertShelf(new HomeShelfUnit('shelf-2', catalogShelf()));
});

test('HomeShelfUnit(String, ShelfUnit, String[]) keeps the id and copies the named properties', () => {
  // HS:79-83
  const unit = new HomeShelfUnit('shelf-1', homeShelfWithProperties(), pageArray(page, ['b']));
  assert.equal(unit.getId(), 'shelf-1');
  assertShelf(unit);
  assert.deepEqual(plain(unit.getPropertyNames().toArray()), ['b']);
});

test('HomeShelfUnit.setShelfBoxes(BoxBounds[]) fires SHELF_BOXES once for an equal array of other BoxBounds objects (HS:123-133)', () => {
  const unit = new HomeShelfUnit(catalogShelf());
  const events = [];
  unit.addPropertyChangeListener('SHELF_BOXES', (event) => events.push(event));
  unit.setShelfBoxes(pageArray(page, [new BoxBounds(0, 0, 0, 90, 30, 2)]));
  unit.setShelfBoxes(pageArray(page, [new BoxBounds(0, 0, 0, 90, 30, 2)])); // HS:124: Arrays.equals -> BoxBounds.equals
  assert.equal(events.length, 1);
  unit.setShelfBoxes(pageArray(page, [new BoxBounds(0, 0, 0, 95, 30, 2)]));
  assert.equal(events.length, 2);
});

// Stage 1 (plan 4, Task 5): the setters, the copies and the clone. The page's own TypeError for Java's NullPointerException
// (docs/TESTING.md, "Java exceptions in the core").
const PageTypeError = vm.runInContext('TypeError', page);

/** The [name, oldValue, newValue] of each event a piece fires. */
function eventsOf(piece) {
  const events = [];
  piece.addPropertyChangeListener((event) => events.push([event.getPropertyName(), event.getOldValue(), event.getNewValue()]));
  return events;
}

// A ShelfUnit whose arrays are null: a subclass of CatalogShelfUnit is a Java-legal ShelfUnit (HS:81-82 read them through the interface)
class NullArraysShelf extends CatalogShelfUnit {
  getShelfElevations() { return null; }
  getShelfBoxes() { return null; }
}
const nullArraysShelf = () => new NullArraysShelf('shelf-1', 'Shelf', null, null, null, pageArray(page, []), null, null, icon, null,
  model, 80, 30, 180, 0, 1, pageArray(page, [30, 70]), pageArray(page, [box]), true, null, null, 0, null, null, true, true, true,
  true, null, null, null, null, null);

test('each HomeShelfUnit constructor of a null shelf unit throws the NullPointerException of HPF:411', () => {
  // HS:79-80 -> HPF:411: piece.getName() on a null piece, whichever shape was called (HS:46-48, 57-59, 67-69)
  assert.throws(() => new HomeShelfUnit('shelf-1', null, pageArray(page, [])), PageTypeError);
  assert.throws(() => new HomeShelfUnit('shelf-1', null), PageTypeError);
  assert.throws(() => new HomeShelfUnit(null), PageTypeError);
  assert.throws(() => new HomeShelfUnit(null, pageArray(page, [])), PageTypeError);
});

test('HomeShelfUnit.getShelfElevations returns a copy, or null for null elevations (HS:88-92)', () => {
  const unit = new HomeShelfUnit(catalogShelf());
  const elevations = unit.getShelfElevations();
  elevations[0] = 0;
  assert.deepEqual(plain(unit.getShelfElevations()), [30, 70]);
  assert.equal(new HomeShelfUnit(nullArraysShelf()).getShelfElevations(), null);
});

test('HomeShelfUnit.setShelfElevations fires SHELF_ELEVATIONS with the old copy and the new array, once per different array (HS:99-109)', () => {
  const unit = new HomeShelfUnit(catalogShelf());
  const events = eventsOf(unit);
  unit.setShelfElevations(pageArray(page, [30, 70])); // HS:100: Arrays.equals(float[], float[])
  assert.deepEqual(events, []);
  const elevations = pageArray(page, [30, 80]);
  unit.setShelfElevations(elevations);
  assert.deepEqual(events.map(([name, oldValue, newValue]) => [name, plain(oldValue), newValue]),
    [['SHELF_ELEVATIONS', [30, 70], elevations]]); // HS:101-103: a clone of the old array; HS:107: the array given
  elevations[1] = 90;
  assert.deepEqual(plain(unit.getShelfElevations()), [30, 80]); // HS:106: the unit keeps a clone
  unit.setShelfElevations(pageArray(page, [30])); // another length
  const empty = pageArray(page, []);
  unit.setShelfElevations(empty);
  assert.equal(events.length, 3);
  assert.deepEqual(plain(unit.getShelfElevations()), []);
  unit.setShelfElevations(pageArray(page, [10]));
  assert.equal(events[3][1], empty); // HS:101-102: the old empty array as it was
});

test('HomeShelfUnit.setShelfElevations: null to null is no change, a null array throws Java\'s NullPointerException (HS:99-109)', () => {
  const unit = new HomeShelfUnit(nullArraysShelf());
  const events = eventsOf(unit);
  unit.setShelfElevations(null); // HS:100: Arrays.equals(null, null)
  assert.throws(() => unit.setShelfElevations(pageArray(page, [10])), PageTypeError); // HS:101: this.shelfElevations.length
  assert.throws(() => new HomeShelfUnit(catalogShelf()).setShelfElevations(null), PageTypeError); // HS:104: shelfElevations.length
  assert.deepEqual(events, []);
});

test('HomeShelfUnit.setShelfBoxes keeps a copy, an empty array as it is, and fires with the old copy (HS:114-133)', () => {
  const unit = new HomeShelfUnit(catalogShelf());
  const events = eventsOf(unit);
  const boxes = unit.getShelfBoxes();
  boxes[0] = null;
  assert.equal(unit.getShelfBoxes()[0].equals(box), true); // HS:115: a clone
  const empty = pageArray(page, []);
  unit.setShelfBoxes(empty);
  assert.equal(events.length, 1);
  assert.deepEqual(plain(events[0][1]).map((b) => b.equals(box)), [true]); // HS:125-127: a clone of the old array
  assert.equal(events[0][2], empty);
  assert.deepEqual(plain(unit.getShelfBoxes()), []); // HS:128-129: the empty array kept
  const other = new BoxBounds(1, 2, 3, 4, 5, 6);
  unit.setShelfBoxes(pageArray(page, [other]));
  assert.equal(events[1][1], empty); // HS:125-126
  unit.setShelfBoxes(pageArray(page, [other, box])); // another length
  assert.equal(events.length, 3);
});

test('HomeShelfUnit.setShelfBoxes: null to null is no change, a null array throws Java\'s NullPointerException (HS:114-133)', () => {
  const unit = new HomeShelfUnit(nullArraysShelf());
  const events = eventsOf(unit);
  assert.throws(() => unit.getShelfBoxes(), PageTypeError); // HS:115: this.shelfBoxes.clone()
  unit.setShelfBoxes(null); // HS:124: Arrays.equals(null, null)
  assert.throws(() => unit.setShelfBoxes(pageArray(page, [box])), PageTypeError); // HS:125: this.shelfBoxes.length
  assert.throws(() => new HomeShelfUnit(catalogShelf()).setShelfBoxes(null), PageTypeError); // HS:128: shelfBoxes.length
  assert.deepEqual(events, []);
});

test('HomeShelfUnit.clone is a HomeShelfUnit with the same shelves, outside any level (HS:138-141, HPF clone)', () => {
  const unit = new HomeShelfUnit(catalogShelf());
  unit.setLevel(new page.Level('level', 0, 12, 250));
  const clone = unit.clone();
  assert.ok(clone instanceof HomeShelfUnit);
  assertShelf(clone);
  assert.equal(clone.getLevel(), null);
  clone.setShelfElevations(pageArray(page, [10]));
  assert.deepEqual(plain(unit.getShelfElevations()), [30, 70]);
});

test('HomeShelfUnit.setShelfElevations compares the elevations with Arrays.equals(float[], float[]): -0 differs from 0, NaN equals NaN (defect 154)', () => {
  // HS:100: Arrays.equals of two float arrays, by their bits. Printed by OpenJDK 21: a unit whose shelf is at 0 fires SHELF_ELEVATIONS
  // for [-0], then once for [NaN] set twice: 2 events
  const unit = new HomeShelfUnit(new CatalogShelfUnit('shelf-1', 'Shelf', null, null, null, pageArray(page, []), null, null, icon, null,
    model, 80, 30, 180, 0, 1, pageArray(page, [0]), pageArray(page, []), true, null, null, 0, null, null, true, true, true, true, null,
    null, null, null, null));
  const events = eventsOf(unit);
  unit.setShelfElevations(pageArray(page, [-0]));
  assert.equal(events.length, 1);
  assert.ok(Object.is(unit.getShelfElevations()[0], -0));
  unit.setShelfElevations(pageArray(page, [NaN]));
  unit.setShelfElevations(pageArray(page, [NaN]));
  assert.equal(events.length, 2);
});

test('HomeShelfUnit.setShelfElevations throws Java\'s NullPointerException messages for a null array (HS:101, 104)', () => {
  // Printed by OpenJDK 21 (a probe of HomeShelfUnit.java of bb90e71, compiled with -g, for a shelf unit whose ShelfUnit gave null
  // elevations, then for null elevations given): Cannot read the array length because "this.shelfElevations" is null, and Cannot
  // read the array length because "shelfElevations" is null (the parameter's name; "<parameter1>" without -g, docs/TESTING.md)
  const nullPointer = (message) => (error) => error instanceof PageTypeError && error.message === message;
  assert.throws(() => new HomeShelfUnit(nullArraysShelf()).setShelfElevations(pageArray(page, [10])),
    nullPointer('Cannot read the array length because "this.shelfElevations" is null'));
  assert.throws(() => new HomeShelfUnit(catalogShelf()).setShelfElevations(null),
    nullPointer('Cannot read the array length because "shelfElevations" is null'));
});

test('setShelfElevations takes the floats of the doubles given: it stores, fires and compares them (HS:99-109, defect 398)', () => {
  // HS:99 `float [] shelfElevations`: a double that is not a float (0.3, 94.4, 1/3) is its float; HS:100 compares floats, HS:104-107 stores
  // a clone and fires the array itself
  const f = Math.fround;
  const unit = new HomeShelfUnit(catalogShelf());
  const events = eventsOf(unit);
  const doubles = pageArray(page, [0.3, 94.4, 1 / 3]);
  unit.setShelfElevations(doubles);
  assert.deepEqual(plain(unit.getShelfElevations()), [f(0.3), f(94.4), f(1 / 3)]);
  assert.equal(events.length, 1);
  assert.deepEqual(plain(events[0][1]), [30, 70]);
  assert.deepEqual(plain(events[0][2]), [f(0.3), f(94.4), f(1 / 3)]);
  assert.equal(doubles[0], 0.3, 'the caller\'s array is not changed');
  // the double twin of the stored floats, and the floats themselves, change nothing
  unit.setShelfElevations(pageArray(page, [0.3, 94.4, 1 / 3]));
  unit.setShelfElevations(pageArray(page, [f(0.3), f(94.4), f(1 / 3)]));
  assert.equal(events.length, 1);
  // a float array is the array fired, as in Java (HS:107)
  const floats = pageArray(page, [f(0.7), 2]);
  unit.setShelfElevations(floats);
  assert.equal(events[1][2], floats);
});

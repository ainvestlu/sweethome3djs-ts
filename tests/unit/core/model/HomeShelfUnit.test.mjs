// Unit tests of the core's HomeShelfUnit constructors (sh3djs/src/core/model/HomeShelfUnit.ts).
// Expected values: HomeShelfUnit.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/HomeShelfUnit.java`), cited HS:<line>,
// and HomePieceOfFurniture.java, cited HPF:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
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
  assert.deepEqual(plain(unit.getPropertyNames()), []);
  assertShelf(new HomeShelfUnit(catalogShelf()));
});

test('HomeShelfUnit(ShelfUnit, String[]) copies the named properties', () => {
  // HS:57-59 -> HS:79-83
  const unit = new HomeShelfUnit(homeShelfWithProperties(), pageArray(page, ['a']));
  assert.match(unit.getId(), /^shelfUnit-/);
  assertShelf(unit);
  assert.deepEqual(plain(unit.getPropertyNames()), ['a']);
});

test('HomeShelfUnit(String, ShelfUnit) keeps the id and copies no property', () => {
  // HS:67-69: this(id, shelfUnit, EMPTY_PROPERTY_ARRAY)
  const unit = new HomeShelfUnit('shelf-1', homeShelfWithProperties());
  assert.equal(unit.getId(), 'shelf-1');
  assert.deepEqual(plain(unit.getPropertyNames()), []);
  assertShelf(new HomeShelfUnit('shelf-2', catalogShelf()));
});

test('HomeShelfUnit(String, ShelfUnit, String[]) keeps the id and copies the named properties', () => {
  // HS:79-83
  const unit = new HomeShelfUnit('shelf-1', homeShelfWithProperties(), pageArray(page, ['b']));
  assert.equal(unit.getId(), 'shelf-1');
  assertShelf(unit);
  assert.deepEqual(plain(unit.getPropertyNames()), ['b']);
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

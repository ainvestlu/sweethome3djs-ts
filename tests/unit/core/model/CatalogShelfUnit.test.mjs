// Unit tests of the core's CatalogShelfUnit constructor (sh3djs/src/core/model/CatalogShelfUnit.ts).
// Expected values: CatalogShelfUnit.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/CatalogShelfUnit.java`),
// cited CS:<line>, and CatalogPieceOfFurniture.java, cited CPF:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray, pageObject, plain } from '../../support/core.mjs';

const page = loadCore();
const { CatalogShelfUnit, BoxBounds, URLContent } = page;
const { BigDecimal } = page.java.math;

const icon = new URLContent('test://icon.png');
const planIcon = new URLContent('test://plan-icon.png');
const model = new URLContent('test://shelf.obj');
const extra = new URLContent('test://extra.bin');
const ROTATION = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
const price = new BigDecimal('120');
const vat = new BigDecimal('0.21');

function shelf(shelfElevations, shelfBoxes) {
  // CS:78-89: the 34 arguments of the constructor, in the order of the Java signature
  return new CatalogShelfUnit('shelf-1', 'Shelf', 'A shelf', 'info', 'CC-BY', pageArray(page, ['shelf']), 1234567890123, 4.5,
    icon, planIcon, model, 80, 30, 180, 0, 1, shelfElevations, shelfBoxes, true, null, pageArray(page, ROTATION), 0, 4096, 'eTeks',
    true, true, true, false, price, vat, 'EUR', pageObject(page, { brand: 'Acme' }), pageObject(page, { extra }));
}

test('CatalogShelfUnit(34 arguments) passes the piece values on and keeps copies of the shelf elevations and boxes', () => {
  // CS:78-93 super(id, ..., contents) is the CatalogPieceOfFurniture constructor of CPF:612-628
  const elevations = pageArray(page, [30, 70, 110]);
  const boxes = pageArray(page, [new BoxBounds(0, 0, 0, 80, 30, 2), new BoxBounds(0, 0, 40, 80, 30, 42)]);
  const unit = shelf(elevations, boxes);
  assert.equal(unit.getId(), 'shelf-1');
  assert.equal(unit.getName(), 'Shelf');
  assert.equal(unit.getDescription(), 'A shelf');
  assert.equal(unit.getInformation(), 'info');
  assert.equal(unit.getLicense(), 'CC-BY');
  assert.deepEqual(plain(unit.getTags()), ['shelf']);
  assert.equal(unit.getCreationDate(), 1234567890123);
  assert.equal(unit.getGrade(), 4.5);
  assert.equal(unit.getIcon(), icon);
  assert.equal(unit.getPlanIcon(), planIcon);
  assert.equal(unit.getModel(), model);
  assert.deepEqual([unit.getWidth(), unit.getDepth(), unit.getHeight(), unit.getElevation(), unit.getDropOnTopElevation()], [80, 30, 180, 0, 1]);
  assert.equal(unit.isMovable(), true);
  assert.equal(unit.getModelSize(), 4096);
  assert.equal(unit.getCreator(), 'eTeks');
  assert.equal(unit.isHorizontallyRotatable(), false);
  assert.equal(unit.getPrice(), price);
  assert.equal(unit.getCurrency(), 'EUR');
  assert.equal(unit.getProperty('brand'), 'Acme');
  assert.equal(unit.getContentProperty('extra'), extra);
  // CS:94-99: the elevations and the boxes
  assert.deepEqual(plain(unit.getShelfElevations()), [30, 70, 110]); // CS:105-109
  assert.equal(unit.getShelfBoxes().length, 2); // CS:114-116
  assert.equal(unit.getShelfBoxes()[1].equals(new BoxBounds(0, 0, 40, 80, 30, 42)), true);
  // a copy: later changes of the arrays given do not reach the piece, nor those of the array got
  elevations[0] = 999;
  assert.deepEqual(plain(unit.getShelfElevations()), [30, 70, 110]);
  unit.getShelfElevations()[1] = 888;
  assert.deepEqual(plain(unit.getShelfElevations()), [30, 70, 110]);
});

test('CatalogShelfUnit with null or empty shelf arrays gives empty ones', () => {
  // CS:94-99: shelfElevations != null && length > 0 ? clone : EMPTY_SHELF_ELEVATIONS (and the same for the boxes)
  const none = shelf(null, null);
  assert.deepEqual(plain(none.getShelfElevations()), []);
  assert.deepEqual(plain(none.getShelfBoxes()), []);
  const empty = shelf(pageArray(page, []), pageArray(page, []));
  assert.deepEqual(plain(empty.getShelfElevations()), []);
  assert.deepEqual(plain(empty.getShelfBoxes()), []);
});

// Review of plan 4, Task 3 (minor 3): several booleans of one call above share a value, so a swap between two of them would pass.
// Here each boolean argument of a shape gets its own code and three calls give it the bits of its code: any two differ in one call.
function eachBooleanInItsPlace(build, getters, fixed = {}) {
  const names = Object.keys(getters);
  for (let bit = 0; bit < 3; bit++) {
    const values = Object.fromEntries(names.map((name, code) => [name, ((code >> bit) & 1) === 1]));
    const piece = build(values);
    for (const name of names) {
      assert.equal(piece[getters[name]](), values[name], `${name}, call ${bit}`);
    }
    for (const [getter, value] of Object.entries(fixed)) {
      assert.equal(piece[getter](), value, `${getter}, call ${bit}`);
    }
  }
}

test('each boolean of the CatalogShelfUnit constructor lands in its own field (CS:78-99)', () => {
  eachBooleanInItsPlace((b) => new CatalogShelfUnit('id', 'n', null, null, null, null, null, null, icon, null, model, 1, 2, 3, 0, 1,
    null, null, b.movable, null, null, 0, null, null, b.resizable, b.deformable, b.texturable, b.horizontallyRotatable, null, null,
    null, null, null), { movable: 'isMovable', resizable: 'isResizable', deformable: 'isDeformable', texturable: 'isTexturable',
    horizontallyRotatable: 'isHorizontallyRotatable' }, { isModifiable: false });
});

test('the shelf elevations take the float of each double given (CatalogShelfUnit.java:78-99, defect 335)', () => {
  // CS:84 float [] shelfElevations, kept as a clone (CS:94-96): a copy, so it holds the floats. The sizes go to CatalogPieceOfFurniture's
  // (defect 333). 50.1 as a float is 50.099998474121094 (OpenJDK 21)
  const f = Math.fround;
  assert.equal(f(50.1), 50.099998474121094);
  const given = pageArray(page, [50.1, 128.1, 1 / 3]);
  const piece = shelf(given, null);
  assert.deepEqual(plain(piece.getShelfElevations()), [f(50.1), f(128.1), f(1 / 3)]);
  given[0] = 9; // the array given is not kept
  assert.deepEqual(plain(piece.getShelfElevations()), [f(50.1), f(128.1), f(1 / 3)]);
  assert.deepEqual(plain(shelf(pageArray(page, []), null).getShelfElevations()), []); // an empty array stays empty
  assert.deepEqual(plain(shelf(null, null).getShelfElevations()), []);
});

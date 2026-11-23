// Unit tests of the core's HomePieceOfFurniture constructors that copy an existing piece (sh3djs/src/core/model/HomePieceOfFurniture.ts).
// Expected values: HomePieceOfFurniture.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/HomePieceOfFurniture.java`), cited HPF:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore, pageArray, plain } from '../../support/core.mjs';

const page = loadCore();
const { HomePieceOfFurniture, CatalogPieceOfFurniture, URLContent, Big } = page;
const PageObject = vm.runInContext('Object', page);
const pageMap = (entries) => Object.assign(new PageObject(), entries);

const icon = new URLContent('test://icon.png');
const model = new URLContent('test://chair.obj');
const extra = new URLContent('test://extra.bin');

// A catalog piece with two text properties and a content one (the 31-argument constructor, CatalogPieceOfFurniture.java:612-628)
const catalogPiece = () => new CatalogPieceOfFurniture('chair-1', 'Chair', 'A chair', 'info', 'CC-BY', pageArray(page, ['chair']),
  1234567890123, 4.5, icon, null, model, 45, 50, 90, 2, 0.5, true, null, null, 0, 4096, 'eTeks', true, true, true, true,
  new Big('99.9'), new Big('0.21'), 'EUR', pageMap({ a: '1', b: '2' }), pageMap({ c: extra }));

/** HPF:411-437 and 470-489 for a catalog piece: the values copied, the position at the center of the footprint. */
function assertCopiedFromCatalog(piece) {
  assert.equal(piece.getName(), 'Chair'); // HPF:411
  assert.equal(piece.getDescription(), 'A chair'); // HPF:412
  assert.equal(piece.getInformation(), 'info'); // HPF:413
  assert.equal(piece.getCreator(), 'eTeks'); // HPF:414
  assert.equal(piece.getLicense(), 'CC-BY'); // HPF:415
  assert.equal(piece.getIcon(), icon); // HPF:416
  assert.equal(piece.getModel(), model); // HPF:418
  assert.equal(piece.getModelSize(), 4096); // HPF:419
  assert.deepEqual([piece.getWidth(), piece.getDepth(), piece.getHeight(), piece.getElevation()], [45, 50, 90, 2]); // HPF:420-423
  assert.equal(piece.getDropOnTopElevation(), 0.5); // HPF:424
  assert.equal(piece.isMovable(), true); // HPF:425
  assert.equal(piece.getCurrency(), 'EUR'); // HPF:437
  assert.equal(piece.getCatalogId(), 'chair-1'); // HPF:472
  assert.equal(piece.isVisible(), true); // HPF:482
  assert.deepEqual([piece.getWidthInPlan(), piece.getDepthInPlan(), piece.getHeightInPlan()], [45, 50, 90]); // HPF:483-485
  assert.deepEqual([piece.getX(), piece.getY()], [22.5, 25]); // HPF:487-488: width / 2, depth / 2
}

test('HomePieceOfFurniture(PieceOfFurniture, String[]) copies the piece and only the named properties', () => {
  // HPF:386-388: this(createId("pieceOfFurniture"), piece, copiedProperties); HPF:473-480: for each name of copiedProperties,
  // the content or the text of the catalog piece (a null value is skipped)
  const piece = new HomePieceOfFurniture(catalogPiece(), pageArray(page, ['a', 'c']));
  assert.match(piece.getId(), /^pieceOfFurniture-/);
  assertCopiedFromCatalog(piece);
  assert.deepEqual(plain(piece.getPropertyNames()).sort(), ['a', 'c']);
  assert.equal(piece.getProperty('a'), '1');
  assert.equal(piece.getContentProperty('c'), extra);
  assert.equal(piece.getProperty('b'), null);
});

test('HomePieceOfFurniture(String, PieceOfFurniture) keeps the id and copies no property', () => {
  // HPF:397-399: this(id, piece, EMPTY_PROPERTY_ARRAY): an empty list of names to copy
  const piece = new HomePieceOfFurniture('my-chair', catalogPiece());
  assert.equal(piece.getId(), 'my-chair');
  assertCopiedFromCatalog(piece);
  assert.deepEqual(plain(piece.getPropertyNames()), []);
});

test('HomePieceOfFurniture(String, PieceOfFurniture, String[]) keeps the id and copies the named properties', () => {
  // HPF:409-489
  const piece = new HomePieceOfFurniture('my-chair', catalogPiece(), pageArray(page, ['b']));
  assert.equal(piece.getId(), 'my-chair');
  assertCopiedFromCatalog(piece);
  assert.deepEqual(plain(piece.getPropertyNames()), ['b']);
  assert.equal(piece.getProperty('b'), '2');
  // a name the piece does not have is skipped (HPF:477: value != null)
  const missing = new HomePieceOfFurniture('my-chair', catalogPiece(), pageArray(page, ['b', 'unknown']));
  assert.deepEqual(plain(missing.getPropertyNames()), ['b']);
  // a null list copies every property (HPF:473: copiedProperties != null ? ... : catalogPiece.getPropertyNames())
  const all = new HomePieceOfFurniture('my-chair', catalogPiece(), null);
  assert.deepEqual(plain(all.getPropertyNames()).sort(), ['a', 'b', 'c']);
});

test('a HomePieceOfFurniture copied from a HomePieceOfFurniture keeps its place and name display', () => {
  // HPF:438-466: a Home piece source gives its own position, angle, name display, texture... and its properties as named
  const source = new HomePieceOfFurniture(catalogPiece(), pageArray(page, ['a', 'b']));
  source.setX(300);
  source.setY(200);
  source.setAngle(1);
  source.setNameVisible(true);
  const copy = new HomePieceOfFurniture('copy', source, pageArray(page, ['a']));
  assert.deepEqual([copy.getX(), copy.getY(), copy.getAngle(), copy.isNameVisible()], [300, 200, 1, true]);
  assert.deepEqual(plain(copy.getPropertyNames()), ['a']);
  assert.equal(copy.getCatalogId(), 'chair-1'); // HPF:440, 472
});

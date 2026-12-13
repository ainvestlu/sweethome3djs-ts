// Unit tests of the core's HomePieceOfFurniture constructors that copy an existing piece (sh3djs/src/core/model/HomePieceOfFurniture.ts).
// Expected values: HomePieceOfFurniture.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/HomePieceOfFurniture.java`), cited HPF:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore, pageArray, pageObject, plain } from '../../support/core.mjs';

const page = loadCore();
const { HomePieceOfFurniture, CatalogPieceOfFurniture, URLContent } = page;
const { BigDecimal } = page.java.math;

const icon = new URLContent('test://icon.png');
const model = new URLContent('test://chair.obj');
const extra = new URLContent('test://extra.bin');

// A catalog piece with two text properties and a content one (the 31-argument constructor, CatalogPieceOfFurniture.java:612-628)
const catalogPiece = () => new CatalogPieceOfFurniture('chair-1', 'Chair', 'A chair', 'info', 'CC-BY', pageArray(page, ['chair']),
  1234567890123, 4.5, icon, null, model, 45, 50, 90, 2, 0.5, true, null, null, 0, 4096, 'eTeks', true, true, true, true,
  new BigDecimal('99.9'), new BigDecimal('0.21'), 'EUR', pageObject(page, { a: '1', b: '2' }), pageObject(page, { c: extra }));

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
  assert.deepEqual(plain(piece.getPropertyNames().toArray()).sort(), ['a', 'c']);
  assert.equal(piece.getProperty('a'), '1');
  assert.equal(piece.getContentProperty('c'), extra);
  assert.equal(piece.getProperty('b'), null);
});

test('HomePieceOfFurniture(String, PieceOfFurniture) keeps the id and copies no property', () => {
  // HPF:397-399: this(id, piece, EMPTY_PROPERTY_ARRAY): an empty list of names to copy
  const piece = new HomePieceOfFurniture('my-chair', catalogPiece());
  assert.equal(piece.getId(), 'my-chair');
  assertCopiedFromCatalog(piece);
  assert.deepEqual(plain(piece.getPropertyNames().toArray()), []);
});

test('HomePieceOfFurniture(String, PieceOfFurniture, String[]) keeps the id and copies the named properties', () => {
  // HPF:409-489
  const piece = new HomePieceOfFurniture('my-chair', catalogPiece(), pageArray(page, ['b']));
  assert.equal(piece.getId(), 'my-chair');
  assertCopiedFromCatalog(piece);
  assert.deepEqual(plain(piece.getPropertyNames().toArray()), ['b']);
  assert.equal(piece.getProperty('b'), '2');
  // a name the piece does not have is skipped (HPF:477: value != null)
  const missing = new HomePieceOfFurniture('my-chair', catalogPiece(), pageArray(page, ['b', 'unknown']));
  assert.deepEqual(plain(missing.getPropertyNames().toArray()), ['b']);
  // a null list copies every property (HPF:473: copiedProperties != null ? ... : catalogPiece.getPropertyNames())
  const all = new HomePieceOfFurniture('my-chair', catalogPiece(), null);
  assert.deepEqual(plain(all.getPropertyNames().toArray()).sort(), ['a', 'b', 'c']);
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
  assert.deepEqual(plain(copy.getPropertyNames().toArray()), ['a']);
  assert.equal(copy.getCatalogId(), 'chair-1'); // HPF:440, 472
});

// Arrays.equals compares the elements with their equals() (defect 14: the converted template compared them with !=, so two equal
// arrays of distinct elements fired the event again)
const eventsOf = (target, name) => {
  const events = [];
  target.addPropertyChangeListener(name, (event) => events.push([event.getOldValue(), event.getNewValue()]));
  return events;
};

test('HomePieceOfFurniture.setModelMaterials(HomeMaterial[]) fires MODEL_MATERIALS once for an equal array of other HomeMaterial objects (HPF:1078-1090)', () => {
  const piece = new HomePieceOfFurniture(catalogPiece());
  const events = eventsOf(piece, 'MODEL_MATERIALS');
  piece.setModelMaterials(pageArray(page, [new page.HomeMaterial('Wood', 0xFF8800, null, null)]));
  piece.setModelMaterials(pageArray(page, [new page.HomeMaterial('Wood', 0xFF8800, null, null)])); // HPF:1080: Arrays.equals -> HomeMaterial.equals
  assert.equal(events.length, 1);
  piece.setModelMaterials(pageArray(page, [new page.HomeMaterial('Wood', 0x00FF00, null, null)]));
  assert.equal(events.length, 2);
});

test('HomePieceOfFurniture.setModelTransformations(Transformation[]) fires once for equal transformations, under the name MODEL_MATERIALS as in Java (HPF:1574-1582)', () => {
  const piece = new HomePieceOfFurniture(catalogPiece());
  const events = eventsOf(piece, 'MODEL_MATERIALS'); // HPF:1580: upstream fires it under that name
  const matrix = () => pageArray(page, [[1, 0, 0, 5], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]]);
  piece.setModelTransformations(pageArray(page, [new page.Transformation('Move', matrix())]));
  piece.setModelTransformations(pageArray(page, [new page.Transformation('Move', matrix())])); // HPF:1575
  assert.equal(events.length, 1);
});

// Stage 1 (plan 4, Task 5): every constructor shape from each kind of piece, the setters, the geometry, the comparators and the
// clone. Java's NullPointerException is the page's own TypeError (docs/TESTING.md, "Java exceptions in the core"). Geometry: the
// values printed by OpenJDK 21 running HomePieceOfFurniture.java of bb90e71 (a probe building the same pieces) are Java floats; the
// core computes in doubles, so they are compared within 1E-5 relatively (ruling P3-C; closeTo).
const PageTypeError = vm.runInContext('TypeError', page);
const { IllegalStateException, Level, HomeMaterial, HomeTexture, CatalogTexture, Transformation, TextStyle, Wall, HomeFurnitureGroup } = page;

/** Asserts <code>actual</code> is within 1E-5 of the Java float <code>expected</code>, relatively (P3-C). */
function closeTo(actual, expected, message) {
  assert.ok(Math.abs(actual - expected) <= 1E-5 * Math.abs(expected), `${message}: ${actual} is not ${expected}`);
}

/** The [name, oldValue, newValue] of each event a piece fires. */
function allEventsOf(piece) {
  const events = [];
  piece.addPropertyChangeListener((event) => events.push([event.getPropertyName(), event.getOldValue(), event.getNewValue()]));
  return events;
}

/** Asserts that <code>call</code> throws Java's IllegalStateException with <code>message</code>. */
function assertIllegalState(call, message) {
  assert.throws(call, (error) => error instanceof IllegalStateException && error.message === message);
}

// A catalog piece fixed in size, texture and horizontal rotation: the 31-argument constructor with resizable, deformable, texturable
// and horizontallyRotatable false (CatalogPieceOfFurniture.java:612-628)
const fixedCatalogPiece = () => new CatalogPieceOfFurniture('fixed-1', 'Fixed', null, null, null, pageArray(page, []), null, null,
  icon, null, model, 30, 40, 50, 0, 1, false, null, null, 0, null, null, false, false, false, false, null, null, null, null, null);

// A PieceOfFurniture that is neither a catalog piece nor a home piece: a Java-legal implementation of the interface, its getters
// fixed (the class names the interface as the core's interface test reads it, PieceOfFurniture.__interfaces of its constructor)
class OtherPiece {
  getName() { return 'Other'; }
  getDescription() { return 'other piece'; }
  getInformation() { return null; }
  getCreator() { return 'someone'; }
  getLicense() { return null; }
  getIcon() { return icon; }
  getPlanIcon() { return null; }
  getModel() { return model; }
  getModelSize() { return 12; }
  getWidth() { return 10; }
  getDepth() { return 20; }
  getHeight() { return 30; }
  getElevation() { return 4; }
  getDropOnTopElevation() { return 1; }
  isMovable() { return false; }
  isDoorOrWindow() { return false; }
  getColor() { return 0x123456; }
  getModelRotation() { return pageArray(page, [[0, 1, 0], [1, 0, 0], [0, 0, 1]]); }
  getStaircaseCutOutShape() { return 'M0,0 h1 v1 z'; }
  getModelFlags() { return 2; }
  isResizable() { return true; }
  isDeformable() { return false; }
  isTexturable() { return true; }
  isHorizontallyRotatable() { return false; }
  getPrice() { return new BigDecimal('5'); }
  getValueAddedTaxPercentage() { return new BigDecimal('0.1'); }
  getCurrency() { return 'USD'; }
}
OtherPiece.__interfaces = ['com.eteks.sweethome3d.model.PieceOfFurniture'];

/** HPF:411-437 and 482-488 for the other piece: its getters copied, no catalog id, no property, centered at its half size. */
function assertCopiedFromOther(piece) {
  assert.deepEqual([piece.getName(), piece.getDescription(), piece.getInformation(), piece.getCreator(), piece.getLicense()],
    ['Other', 'other piece', null, 'someone', null]); // HPF:411-415
  assert.deepEqual([piece.getIcon(), piece.getPlanIcon(), piece.getModel(), piece.getModelSize()], [icon, null, model, 12]); // HPF:416-419
  assert.deepEqual([piece.getWidth(), piece.getDepth(), piece.getHeight(), piece.getElevation(), piece.getDropOnTopElevation()],
    [10, 20, 30, 4, 1]); // HPF:420-424
  assert.deepEqual([piece.isMovable(), piece.isDoorOrWindow(), piece.getColor()], [false, false, 0x123456]); // HPF:425-427
  assert.deepEqual(plain(piece.getModelRotation()), [[0, 1, 0], [1, 0, 0], [0, 0, 1]]); // HPF:428
  assert.deepEqual([piece.getStaircaseCutOutShape(), piece.getModelFlags(), piece.isResizable(), piece.isDeformable(),
    piece.isTexturable(), piece.isHorizontallyRotatable()], ['M0,0 h1 v1 z', 2, true, false, true, false]); // HPF:429-434
  assert.deepEqual([piece.getPrice().toString(), piece.getValueAddedTaxPercentage().toString(), piece.getCurrency()],
    ['5', '0.1', 'USD']); // HPF:435-437
  assert.equal(piece.getCatalogId(), null); // HPF:470: not a catalog piece, no catalog id
  assert.deepEqual(plain(piece.getPropertyNames().toArray()), []); // nor property
  assert.deepEqual([piece.isVisible(), piece.getWidthInPlan(), piece.getDepthInPlan(), piece.getHeightInPlan(),
    piece.isModelCenteredAtOrigin(), piece.getX(), piece.getY()], [true, 10, 20, 30, true, 5, 10]); // HPF:482-488
}

test('each HomePieceOfFurniture constructor shape copies a PieceOfFurniture that is neither a catalog nor a home piece (HPF:375-489)', () => {
  // HPF:375-377, 386-388, 397-399 lead to HPF:409-489, whose HPF:470 test fails for such a piece: only HPF:482-488 apply
  const pieces = [new HomePieceOfFurniture(new OtherPiece()), new HomePieceOfFurniture(new OtherPiece(), pageArray(page, ['a'])),
    new HomePieceOfFurniture(new OtherPiece(), null), new HomePieceOfFurniture('other-1', new OtherPiece()),
    new HomePieceOfFurniture('other-2', new OtherPiece(), pageArray(page, [])), new HomePieceOfFurniture('other-3', new OtherPiece(), null)];
  pieces.forEach(assertCopiedFromOther);
  assert.deepEqual(pieces.slice(3).map((piece) => piece.getId()), ['other-1', 'other-2', 'other-3']);
});

test('each HomePieceOfFurniture constructor shape of a null piece throws the NullPointerException of HPF:411', () => {
  // HPF:411: piece.getName(), whichever shape was called (HPF:375-377, 386-388, 397-399, 409)
  assert.throws(() => new HomePieceOfFurniture(null), PageTypeError);
  assert.throws(() => new HomePieceOfFurniture(null, pageArray(page, [])), PageTypeError);
  assert.throws(() => new HomePieceOfFurniture('piece-1', null), PageTypeError);
  assert.throws(() => new HomePieceOfFurniture('piece-1', null, pageArray(page, [])), PageTypeError);
});

test('each HomePieceOfFurniture constructor shape copies a catalog piece, every property for a null list (HPF:386-389, 409-489)', () => {
  // HPF:375-377: no property; HPF:386-388 with null: every property (HPF:473: copiedProperties != null ? ... : getPropertyNames())
  const none = new HomePieceOfFurniture(catalogPiece());
  assertCopiedFromCatalog(none);
  assert.deepEqual(plain(none.getPropertyNames().toArray()), []);
  const all = new HomePieceOfFurniture(catalogPiece(), null);
  assertCopiedFromCatalog(all);
  assert.deepEqual(plain(all.getPropertyNames().toArray()).sort(), ['a', 'b', 'c']);
  assert.equal(all.getContentProperty('c'), extra); // HPF:474-475: a content property copied as content
  assert.equal(all.isContentProperty('c'), true);
});

/** A home piece with every field Java copies from a home piece (HPF:438-468) set away from its default. */
function fullHomePiece() {
  const source = new HomePieceOfFurniture(catalogPiece(), null);
  source.setNameVisible(true);
  source.setNameXOffset(3);
  source.setNameYOffset(-4);
  source.setNameAngle(0.5);
  source.setNameStyle(new TextStyle(18));
  source.setVisible(false);
  source.setWidthInPlan(46);
  source.setDepthInPlan(51);
  source.setHeightInPlan(91);
  source.setModelCenteredAtOrigin(false);
  source.setModelTransformations(pageArray(page, [new Transformation('t', pageArray(page, [[1, 0, 0, 2], [0, 1, 0, 0], [0, 0, 1, 0]]))]));
  source.setAngle(0.25);
  source.setPitch(0.125);
  source.setRoll(0.0625);
  source.setX(300);
  source.setY(200);
  source.setModelMirrored(true);
  source.setTexture(new HomeTexture(new CatalogTexture('t', 'Wood', new URLContent('test://wood.png'), 30, 40, null)));
  source.setShininess(0.5);
  source.setModelMaterials(pageArray(page, [new HomeMaterial('Wood', 0xFF8800, null, null)]));
  source.setCatalogId('other-catalog-id');
  return source;
}

/** HPF:438-468: what a copy of fullHomePiece() takes from it. */
function assertCopiedFromHome(copy, source) {
  assert.deepEqual([copy.getCatalogId(), copy.isNameVisible(), copy.getNameXOffset(), copy.getNameYOffset(), copy.getNameAngle()],
    ['other-catalog-id', true, 3, -4, 0.5]); // HPF:440-444
  assert.equal(copy.getNameStyle(), source.getNameStyle()); // HPF:445
  assert.deepEqual([copy.isVisible(), copy.getWidthInPlan(), copy.getDepthInPlan(), copy.getHeightInPlan(),
    copy.isModelCenteredAtOrigin()], [false, 46, 51, 91, false]); // HPF:446-450
  assert.deepEqual(plain(copy.getModelTransformations()), plain(source.getModelTransformations())); // HPF:451
  assert.deepEqual([copy.getAngle(), copy.getPitch(), copy.getRoll(), copy.getX(), copy.getY(), copy.isModelMirrored()],
    [0.25, 0.125, 0.0625, 300, 200, true]); // HPF:452-457
  assert.equal(copy.getTexture(), source.getTexture()); // HPF:458
  assert.equal(copy.getShininess(), 0.5); // HPF:459
  assert.deepEqual(plain(copy.getModelMaterials()), plain(source.getModelMaterials())); // HPF:460
  assert.equal(copy.getName(), 'Chair'); // HPF:411
}

test('each HomePieceOfFurniture constructor shape copies a home piece, every property for a null list (HPF:375-399, 438-468)', () => {
  const source = fullHomePiece();
  const copies = [[new HomePieceOfFurniture(source), []], [new HomePieceOfFurniture(source, pageArray(page, ['b', 'z'])), ['b']],
    [new HomePieceOfFurniture(source, null), ['a', 'b', 'c']], [new HomePieceOfFurniture('copy-1', source), []],
    [new HomePieceOfFurniture('copy-2', source, null), ['a', 'b', 'c']]];
  for (const [copy, properties] of copies) {
    assertCopiedFromHome(copy, source);
    assert.deepEqual(plain(copy.getPropertyNames().toArray()).sort(), properties); // HPF:461-467: a missing name ('z') is skipped
  }
  assert.equal(copies[2][0].getContentProperty('c'), extra); // HPF:462-463: a content property copied as content
  assert.equal(copies[3][0].getId(), 'copy-1');
});

test('a HomePieceOfFurniture copied from a home piece keeps its arrays\' values when the source\'s getter copies change or its arrays are replaced, and its own getters return copies (HPF:428, 451, 460)', () => {
  const source = fullHomePiece();
  const copy = new HomePieceOfFurniture(source);
  source.getModelRotation()[0][0] = 9; // HPF:1453: a deep copy each time
  source.setModelRotation(pageArray(page, [[0, 1, 0], [1, 0, 0], [0, 0, 1]]));
  source.setModelMaterials(null);
  source.setModelTransformations(null);
  assert.deepEqual(plain(copy.getModelRotation()), [[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
  assert.equal(copy.getModelMaterials().length, 1);
  assert.equal(copy.getModelTransformations().length, 1);
  const rows = copy.getModelRotation();
  rows[1][1] = 7;
  assert.deepEqual(plain(copy.getModelRotation()), [[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
});

test('HomePieceOfFurniture\'s string setters fire their property once per new value, null included (HPF:541-752, 1294-1300, 1599-1605)', () => {
  const piece = new HomePieceOfFurniture(catalogPiece());
  const events = allEventsOf(piece);
  const setters = [['setCatalogId', 'getCatalogId', 'CATALOG_ID'], ['setName', 'getName', 'NAME'],
    ['setDescription', 'getDescription', 'DESCRIPTION'], ['setInformation', 'getInformation', 'INFORMATION'],
    ['setCreator', 'getCreator', 'CREATOR'], ['setLicense', 'getLicense', 'LICENSE'], ['setCurrency', 'getCurrency', 'CURRENCY'],
    ['setStaircaseCutOutShape', 'getStaircaseCutOutShape', 'STAIRCASE_CUT_OUT_SHAPE']];
  for (const [setter, getter, property] of setters) {
    events.length = 0;
    const initial = piece[getter]();
    piece[setter](initial === null ? null : String(initial)); // HPF:542-543: equals, no event
    piece[setter]('new value');
    piece[setter]('new value');
    piece[setter](null); // HPF:543: catalogId == null
    piece[setter](null);
    piece[setter]('again');
    const expected = initial === null
      ? [[property, null, 'new value'], [property, 'new value', null], [property, null, 'again']]
      : [[property, initial, 'new value'], [property, 'new value', null], [property, null, 'again']];
    assert.deepEqual(events, expected, setter);
    assert.equal(piece[getter](), 'again');
  }
});

test('HomePieceOfFurniture\'s float and boolean setters fire their property once per new value (HPF:581-1500)', () => {
  const piece = new HomePieceOfFurniture(catalogPiece());
  const events = allEventsOf(piece);
  const setters = [['setNameVisible', 'isNameVisible', 'NAME_VISIBLE', true], ['setNameXOffset', 'getNameXOffset', 'NAME_X_OFFSET', 5],
    ['setNameYOffset', 'getNameYOffset', 'NAME_Y_OFFSET', -5], ['setWidth', 'getWidth', 'WIDTH', 60],
    ['setWidthInPlan', 'getWidthInPlan', 'WIDTH_IN_PLAN', 61], ['setDepth', 'getDepth', 'DEPTH', 70],
    ['setDepthInPlan', 'getDepthInPlan', 'DEPTH_IN_PLAN', 71], ['setHeight', 'getHeight', 'HEIGHT', 80],
    ['setHeightInPlan', 'getHeightInPlan', 'HEIGHT_IN_PLAN', 81], ['setElevation', 'getElevation', 'ELEVATION', 12],
    ['setMovable', 'isMovable', 'MOVABLE', false], ['setVisible', 'isVisible', 'VISIBLE', false], ['setX', 'getX', 'X', 7],
    ['setY', 'getY', 'Y', 8], ['setModelMirrored', 'isModelMirrored', 'MODEL_MIRRORED', true]];
  for (const [setter, getter, property, value] of setters) {
    events.length = 0;
    const initial = piece[getter]();
    piece[setter](initial);
    piece[setter](value);
    piece[setter](value);
    assert.deepEqual(events, [[property, initial, value]], setter);
  }
});

test('HomePieceOfFurniture\'s angle setters keep the angle within [0, 2π) and fire their property once per new angle (HPF:659-666, 1372-1436)', () => {
  const piece = new HomePieceOfFurniture(catalogPiece());
  const events = allEventsOf(piece);
  // HPF:661, 1374, 1399, 1427: (float)((angle % TWICE_PI + TWICE_PI) % TWICE_PI): -1 is stored as 2π - 1, 5.2831855 as a float
  // (Java's float, the core's too since defects 263-266, pinned exactly by the test after the scale's), and setting the angle it holds
  // again fires nothing
  for (const [setter, getter, property] of [['setNameAngle', 'getNameAngle', 'NAME_ANGLE'], ['setAngle', 'getAngle', 'ANGLE'],
    ['setPitch', 'getPitch', 'PITCH'], ['setRoll', 'getRoll', 'ROLL']]) {
    events.length = 0;
    piece[setter](0);
    piece[setter](-1);
    closeTo(piece[getter](), 5.2831855, setter);
    piece[setter](piece[getter]());
    assert.equal(events.length, 1, setter);
    assert.deepEqual(events[0].slice(0, 2), [property, 0]);
    closeTo(events[0][2], 5.2831855, setter);
  }
  assert.equal(piece.isHorizontallyRotated(), true); // HPF:1444
  piece.setPitch(0);
  assert.equal(piece.isHorizontallyRotated(), true); // the roll is not 0
  piece.setRoll(0);
  assert.equal(piece.isHorizontallyRotated(), false);
});

test('HomePieceOfFurniture\'s size, texture and rotation setters throw Java\'s IllegalStateException for a piece that does not allow them (HPF:768-870, 1078-1172, 1396-1436, 1480-1489)', () => {
  const piece = new HomePieceOfFurniture(fixedCatalogPiece());
  assert.deepEqual([piece.isResizable(), piece.isDeformable(), piece.isWidthDepthDeformable(), piece.isTexturable(),
    piece.isHorizontallyRotatable()], [false, false, false, false, false]); // HPF:431-434, 1195-1197
  const events = allEventsOf(piece);
  for (const call of [() => piece.setWidth(1), () => piece.setDepth(1), () => piece.setHeight(1), () => piece.setModelMirrored(true),
    () => piece.scale(2)]) {
    assertIllegalState(call, "Piece isn't resizable"); // HPF:777, 823, 869, 1488; scale: HPF:901
  }
  for (const call of [() => piece.setModelMaterials(null), () => piece.setColor(1), () => piece.setTexture(null),
    () => piece.setShininess(1)]) {
    assertIllegalState(call, "Piece isn't texturable"); // HPF:1088, 1115, 1144, 1172
  }
  for (const call of [() => piece.setPitch(1), () => piece.setRoll(1)]) {
    assertIllegalState(call, "Piece can't be rotated around an horizontal axis"); // HPF:1407, 1435
  }
  assert.deepEqual(events, []);
});

test('HomePieceOfFurniture.scale multiplies the width, the depth and the height (HPF:900-904)', () => {
  const piece = new HomePieceOfFurniture(catalogPiece());
  const events = allEventsOf(piece);
  piece.scale(2);
  assert.deepEqual(events, [['WIDTH', 45, 90], ['DEPTH', 50, 100], ['HEIGHT', 90, 180]]);
  assert.deepEqual([piece.getWidthInPlan(), piece.getDepthInPlan(), piece.getHeightInPlan()], [45, 50, 90]); // the sizes in plan stay
});

/** A piece of the catalogue constructor of 28 arguments (resizable, horizontally rotatable), sized w x d x h in floats. */
const rotatablePiece = (w, d, h) => new HomePieceOfFurniture(new CatalogPieceOfFurniture(null, 'r', null, null, null, null, null, null, null,
  null, Math.fround(w), Math.fround(d), Math.fround(h), 0, 1, true, null, null, false, null, null, true, true, true, true, null, null,
  null));

test('HomePieceOfFurniture\'s angle setters store the float Java casts the angle to (HPF:661, 1374, 1399, 1427, defects 263-266)', () => {
  // (float)((angle % TWICE_PI + TWICE_PI) % TWICE_PI). Printed by OpenJDK 21 (a piece of the 28-argument catalogue constructor, horizontally
  // rotatable): setAngle(-1.5f) 4.7831855, setNameAngle(7.5f) 1.2168146, setPitch(-0.3f) 5.9831853, setRoll(6.9f) 0.6168148
  const piece = rotatablePiece(30.7, 40.9, 50.3);
  piece.setAngle(-1.5);
  piece.setNameAngle(7.5);
  piece.setPitch(Math.fround(-0.3));
  piece.setRoll(Math.fround(6.9));
  assert.deepEqual([piece.getAngle(), piece.getNameAngle(), piece.getPitch(), piece.getRoll()],
    [Math.fround(4.7831855), Math.fround(1.2168146), Math.fround(5.9831853), Math.fround(0.6168148)]);
  // the float it holds, set again, fires nothing (the double of the old core fired)
  const events = allEventsOf(piece);
  piece.setAngle(Math.fround(4.7831855));
  piece.setNameAngle(Math.fround(1.2168146));
  assert.deepEqual(events, []);
});

test('HomePieceOfFurniture.scale stores the float products of its sizes (HPF:900-904, defect 267)', () => {
  // HPF:901-903: setWidth(getWidth() * scale), ... in floats. Printed by OpenJDK 21: 30.7f x 40.9f x 50.3f scaled by 1.3f is
  // 39.91 x 53.17 x 65.39
  const piece = rotatablePiece(30.7, 40.9, 50.3);
  piece.scale(Math.fround(1.3));
  assert.deepEqual([piece.getWidth(), piece.getDepth(), piece.getHeight()],
    [Math.fround(39.91), Math.fround(53.17), Math.fround(65.39)]);
});

test('HomePieceOfFurniture\'s content setters compare with equals and fire once per other content (HPF:988-1037)', () => {
  const piece = new HomePieceOfFurniture(catalogPiece());
  const events = allEventsOf(piece);
  for (const [setter, getter, property] of [['setIcon', 'getIcon', 'ICON'], ['setPlanIcon', 'getPlanIcon', 'PLAN_ICON'],
    ['setModel', 'getModel', 'MODEL']]) {
    events.length = 0;
    const initial = piece[getter]();
    const content = new URLContent('test://other.png');
    piece[setter](content);
    piece[setter](new URLContent('test://other.png')); // HPF:990: URLContent.equals, an equal URL
    piece[setter](null);
    piece[setter](null);
    assert.deepEqual(events, [[property, initial, content], [property, content, null]], setter);
  }
});

test('HomePieceOfFurniture.setModelSize stores the size without an event (HPF:1053-1055)', () => {
  const piece = new HomePieceOfFurniture(catalogPiece());
  const events = allEventsOf(piece);
  piece.setModelSize(8192);
  piece.setModelSize(null);
  assert.equal(piece.getModelSize(), null);
  assert.deepEqual(events, []);
});

test('HomePieceOfFurniture.setModelMaterials keeps a copy and fires once per different array, null included (HPF:1063-1090)', () => {
  const piece = new HomePieceOfFurniture(catalogPiece());
  const events = allEventsOf(piece);
  assert.equal(piece.getModelMaterials(), null); // HPF:1064-1067
  piece.setModelMaterials(null); // HPF:1080: Arrays.equals(null, null)
  const materials = pageArray(page, [new HomeMaterial('Wood', 0xFF8800, null, null)]);
  piece.setModelMaterials(materials);
  materials[0] = null;
  assert.equal(piece.getModelMaterials()[0].getName(), 'Wood'); // HPF:1083: a clone kept
  assert.notEqual(piece.getModelMaterials(), piece.getModelMaterials()); // HPF:1065: a clone each time
  piece.setModelMaterials(pageArray(page, [new HomeMaterial('Wood', 0xFF8800, null, null), null])); // another length
  piece.setModelMaterials(pageArray(page, [null, null]));
  piece.setModelMaterials(pageArray(page, [null, null])); // HPF:1080: null elements equal
  piece.setModelMaterials(null);
  assert.deepEqual(events.map(([name, oldValue, newValue]) => [name, oldValue === null ? null : oldValue.length,
    newValue === null ? null : newValue.length]),
  [['MODEL_MATERIALS', null, 1], ['MODEL_MATERIALS', 1, 2], ['MODEL_MATERIALS', 2, 2], ['MODEL_MATERIALS', 2, null]]);
});

test('HomePieceOfFurniture\'s color, texture and shininess setters fire once per new value, null included (HPF:1106-1173)', () => {
  const piece = new HomePieceOfFurniture(catalogPiece());
  const events = allEventsOf(piece);
  const texture = new HomeTexture(new CatalogTexture('t', 'Wood', new URLContent('test://wood.png'), 30, 40, null));
  piece.setColor(null);
  piece.setColor(0x336699);
  piece.setColor(0x336699);
  piece.setColor(null);
  piece.setTexture(null);
  piece.setTexture(texture);
  piece.setTexture(new HomeTexture(new CatalogTexture('t', 'Wood', new URLContent('test://wood.png'), 30, 40, null))); // HPF:1138: equals
  piece.setTexture(null);
  piece.setShininess(null);
  piece.setShininess(0.25);
  piece.setShininess(0.25);
  piece.setShininess(null);
  assert.deepEqual(events, [['COLOR', null, 0x336699], ['COLOR', 0x336699, null], ['TEXTURE', null, texture], ['TEXTURE', texture, null],
    ['SHININESS', null, 0.25], ['SHININESS', 0.25, null]]);
});

test('HomePieceOfFurniture.setShininess tells -0 from 0 and takes two NaNs for one value, as Float.equals does (HPF:1163-1166, defect 562, printed by OpenJDK 21)', () => {
  // Printed by OpenJDK 21 (HomePieceOfFurniture of bb90e71, a texturable catalog piece, a listener adding "<name> <old> <new>"): setShininess(0f), (-0f), (-0f),
  // (0f), (NaN), (NaN) gives [SHININESS null 0.0, SHININESS 0.0 -0.0, SHININESS -0.0 0.0, SHININESS 0.0 NaN]
  const piece = new HomePieceOfFurniture(catalogPiece());
  const events = allEventsOf(piece);
  for (const shininess of [0, -0, -0, 0, NaN, NaN]) {
    piece.setShininess(shininess);
  }
  assert.deepEqual(events, [['SHININESS', null, 0], ['SHININESS', 0, -0], ['SHININESS', -0, 0], ['SHININESS', 0, NaN]]);
  assert.ok(Number.isNaN(piece.getShininess()));
  // HomeFurnitureGroup.setShininess (HFG:912-918) hands the value to each piece: the second call leaves -0 in both (1 / shininess is -Infinity in Java)
  const first = new HomePieceOfFurniture(catalogPiece());
  const second = new HomePieceOfFurniture(catalogPiece());
  const group = new HomeFurnitureGroup(pageArray(page, [first, second]), 'group');
  group.setShininess(0);
  group.setShininess(-0);
  assert.deepEqual([Object.is(first.getShininess(), -0), Object.is(second.getShininess(), -0)], [true, true]);
});

test('HomePieceOfFurniture\'s price setters compare the values and fire once per other value, null included (HPF:1227-1300)', () => {
  const piece = new HomePieceOfFurniture(catalogPiece());
  const events = allEventsOf(piece);
  const price = piece.getPrice();
  piece.setPrice(new BigDecimal('99.9')); // HPF:1229: equals (BigDecimal.equals)
  piece.setPrice(null);
  piece.setPrice(null);
  piece.setPrice(new BigDecimal('5'));
  const percentage = piece.getValueAddedTaxPercentage();
  piece.setValueAddedTaxPercentage(new BigDecimal('0.21'));
  piece.setValueAddedTaxPercentage(null);
  piece.setValueAddedTaxPercentage(null);
  piece.setValueAddedTaxPercentage(new BigDecimal('0.1'));
  assert.deepEqual(events.map(([name, oldValue, newValue]) => [name, oldValue === null ? null : oldValue.toString(),
    newValue === null ? null : newValue.toString()]),
  [['PRICE', '99.9', null], ['PRICE', null, '5'], ['VALUE_ADDED_TAX_PERCENTAGE', '0.21', null], ['VALUE_ADDED_TAX_PERCENTAGE', null, '0.1']]);
  assert.equal(events[0][1], price);
  assert.equal(events[2][1], percentage);
});

test('HomePieceOfFurniture.getValueAddedTax rounds the tax half up to the price\'s scale (HPF:1260-1278, defect 578)', () => {
  // HPF:1262-1263: price.multiply(percentage).setScale(price.scale(), HALF_UP), with our own java.math.BigDecimal, as Java's: the scale
  // is the price's. OpenJDK 21 prints 1.96 and 11.96 for the price 10.00 (scale 2) and 0.196, and 2 and 12 for the price 10
  // (decimal-vat.txt, V rows: 100 * 0.196 = 20, 100.00 * 0.196 = 19.60)
  const piece = new HomePieceOfFurniture(catalogPiece());
  piece.setPrice(new BigDecimal('10.00'));
  piece.setValueAddedTaxPercentage(new BigDecimal('0.196'));
  assert.equal(piece.getValueAddedTax().toString(), '1.96');
  assert.equal(piece.getPriceValueAddedTaxIncluded().toString(), '11.96'); // HPF:1274: price.add(getValueAddedTax())
  piece.setValueAddedTaxPercentage(null);
  assert.equal(piece.getValueAddedTax(), null); // HPF:1261, 1265
  assert.equal(piece.getPriceValueAddedTaxIncluded().toString(), '10.00'); // HPF:1276: the price, its scale kept
  piece.setValueAddedTaxPercentage(new BigDecimal('0.196'));
  piece.setPrice(new BigDecimal('10'));
  assert.equal(piece.getValueAddedTax().toString(), '2'); // price 10, scale 0: 1.960 rounded to 2
  assert.equal(piece.getPriceValueAddedTaxIncluded().toString(), '12');
  piece.setPrice(null);
  assert.equal(piece.getValueAddedTax(), null);
  assert.equal(piece.getPriceValueAddedTaxIncluded(), null);
});

test('HomePieceOfFurniture.setModelRotation keeps a deep copy and fires with the old copy (HPF:1451-1466)', () => {
  const piece = new HomePieceOfFurniture(catalogPiece());
  const events = allEventsOf(piece);
  piece.setModelRotation(pageArray(page, [[1, 0, 0], [0, 1, 0], [0, 0, 1]])); // HPF:1461: Arrays.deepEquals
  assert.deepEqual(events, []);
  const rotation = pageArray(page, [[0, 1, 0], [1, 0, 0], [0, 0, 1]]);
  piece.setModelRotation(rotation);
  rotation[0][0] = 5;
  assert.deepEqual(plain(piece.getModelRotation()), [[0, 1, 0], [1, 0, 0], [0, 0, 1]]); // HPF:1463: a deep clone kept
  assert.equal(events.length, 1);
  assert.deepEqual(plain(events[0][1]), [[1, 0, 0], [0, 1, 0], [0, 0, 1]]); // HPF:1462
  assert.equal(events[0][2], rotation);
});

test('HomePieceOfFurniture\'s model flags carry the back face flag (HPF:1517-1552)', () => {
  const piece = new HomePieceOfFurniture(catalogPiece());
  const events = allEventsOf(piece);
  assert.equal(piece.isBackFaceShown(), false);
  piece.setBackFaceShown(true); // HPF:1528-1529: the flag SHOW_BACK_FACE (1) added to the others
  piece.setModelFlags(piece.getModelFlags() | 4);
  piece.setModelFlags(piece.getModelFlags());
  assert.equal(piece.isBackFaceShown(), true); // HPF:1518
  piece.setBackFaceShown(false);
  assert.equal(piece.isBackFaceShown(), false);
  assert.deepEqual(events, [['MODEL_FLAGS', 0, 1], ['MODEL_FLAGS', 1, 5], ['MODEL_FLAGS', 5, 4]]);
});

test('HomePieceOfFurniture.setModelTransformations keeps a copy, an empty array as null, and fires under MODEL_MATERIALS (HPF:1560-1582)', () => {
  const piece = new HomePieceOfFurniture(catalogPiece());
  const events = allEventsOf(piece);
  assert.equal(piece.getModelTransformations(), null);
  piece.setModelTransformations(null); // HPF:1575: Arrays.equals(null, null)
  const empty = pageArray(page, []);
  piece.setModelTransformations(empty); // not equal to null
  assert.equal(piece.getModelTransformations(), null); // HPF:1577-1579: an empty array is stored as null
  const transformations = pageArray(page, [new Transformation('t', pageArray(page, [[1, 0, 0, 2], [0, 1, 0, 0], [0, 0, 1, 0]]))]);
  piece.setModelTransformations(transformations);
  transformations[0] = null;
  assert.equal(piece.getModelTransformations()[0].getName(), 't'); // a clone kept
  assert.notEqual(piece.getModelTransformations(), piece.getModelTransformations()); // HPF:1562
  piece.setModelTransformations(pageArray(page, [null]));
  assert.deepEqual(events.map(([name, oldValue, newValue]) => [name, oldValue === null ? null : oldValue.length,
    newValue === null ? null : newValue.length]),
  [['MODEL_MATERIALS', null, 0], ['MODEL_MATERIALS', null, 1], ['MODEL_MATERIALS', 1, 1]]); // HPF:1580: under that name
});

test('HomePieceOfFurniture.setLevel and setNameStyle fire for another object, and the ground elevation adds the level\'s (HPF:638-645, 928-934, 1621-1627)', () => {
  const piece = new HomePieceOfFurniture(catalogPiece());
  const events = allEventsOf(piece);
  const level = new Level('level', 100, 12, 250);
  assert.equal(piece.getGroundElevation(), 2); // HPF:932
  piece.setLevel(level);
  piece.setLevel(level);
  assert.equal(piece.getGroundElevation(), 102); // HPF:930
  const style = new TextStyle(12);
  piece.setNameStyle(style);
  piece.setNameStyle(style);
  assert.deepEqual(events, [['LEVEL', null, level], ['NAME_STYLE', null, style]]);
});

/** The piece of the geometry probe: at (100, 50), 40 × 20 in plan, turned by 0.5 radian. */
function turnedPiece() {
  const piece = new HomePieceOfFurniture(catalogPiece());
  piece.setX(100);
  piece.setY(50);
  piece.setWidthInPlan(40);
  piece.setDepthInPlan(20);
  piece.setAngle(0.5);
  return piece;
}
// Printed by OpenJDK 21: getPoints() of that piece (HPF:1667-1675, the rectangle HPF:1810-1813 turned around its center HPF:1815)
const TURNED_POINTS = [[87.24261, 31.635664], [122.34591, 50.812687], [112.75739, 68.364334], [77.65409, 49.187313]];

test('HomePieceOfFurniture.getPoints gives the corners of its rectangle in plan turned around its center (HPF:1667-1675, 1807-1823)', () => {
  const points = turnedPiece().getPoints();
  assert.equal(points.length, 4);
  points.forEach((point, i) => {
    closeTo(point[0], TURNED_POINTS[i][0], `point ${i} x`);
    closeTo(point[1], TURNED_POINTS[i][1], `point ${i} y`);
  });
});

test('HomePieceOfFurniture.intersectsRectangle and containsPoint test the turned rectangle (HPF:1682-1700, printed by OpenJDK 21)', () => {
  const piece = turnedPiece();
  // HPF:1684-1686: the rectangle of the two corners, in either order
  assert.deepEqual([piece.intersectsRectangle(110, 60, 130, 80), piece.intersectsRectangle(130, 80, 110, 60),
    piece.intersectsRectangle(0, 0, 10, 10)], [true, true, false]);
  // HPF:1695-1699: the shape contains the point, or intersects the square of the margin around it
  assert.deepEqual([piece.containsPoint(100, 50, 0), piece.containsPoint(125, 50, 0), piece.containsPoint(125, 50, 8),
    piece.containsPoint(125, 50, 2)], [true, false, true, false]);
});

test('HomePieceOfFurniture.isPointAt and the four corner indicators find a corner within the margin (HPF:1706-1765, printed by OpenJDK 21)', () => {
  const piece = turnedPiece();
  const points = piece.getPoints();
  // HPF:1707-1712: a corner within the margin along both axes
  assert.deepEqual([piece.isPointAt(points[2][0] + 1, points[2][1] - 1, 2), piece.isPointAt(points[2][0] + 3, points[2][1], 2),
    piece.isPointAt(100, 50, 2)], [true, false, false]);
  // HPF:1720-1765: a point half a unit from each corner is that corner's only
  const corners = plain(points).map(([x, y]) => [x + 0.5, y - 0.5].map(Math.fround));
  assert.deepEqual(corners.map(([x, y]) => [piece.isTopLeftPointAt(x, y, 2), piece.isTopRightPointAt(x, y, 2),
    piece.isBottomRightPointAt(x, y, 2), piece.isBottomLeftPointAt(x, y, 2)]),
  [[true, false, false, false], [false, true, false, false], [false, false, true, false], [false, false, false, true]]);
  // 3 units right of each corner, beyond the margin
  assert.deepEqual([piece.isTopLeftPointAt(points[0][0] + 3, points[0][1], 2), piece.isTopRightPointAt(points[1][0] + 3, points[1][1], 2),
    piece.isBottomRightPointAt(points[2][0] + 3, points[2][1], 2), piece.isBottomLeftPointAt(points[3][0] + 3, points[3][1], 2)],
  [false, false, false, false]);
});

test('a HomePieceOfFurniture corner indicator is false at a point as close to a neighbour corner (HPF:1723-1725, printed by OpenJDK 21)', () => {
  // a 2 × 2 piece at (0, 0): (0, -1) is as far from the top left corner as from the top right one, (-1, 0) as from the bottom left one
  const piece = new HomePieceOfFurniture(catalogPiece());
  piece.setX(0);
  piece.setY(0);
  piece.setWidthInPlan(2);
  piece.setDepthInPlan(2);
  assert.deepEqual([piece.isTopLeftPointAt(0, -1, 5), piece.isTopRightPointAt(0, -1, 5), piece.isBottomRightPointAt(0, 1, 5),
    piece.isBottomLeftPointAt(0, 1, 5), piece.isTopLeftPointAt(-1, 0, 5), piece.isTopRightPointAt(1, 0, 5),
    piece.isBottomRightPointAt(1, 0, 5), piece.isBottomLeftPointAt(-1, 0, 5)], [false, false, false, false, false, false, false, false]);
});

test('HomePieceOfFurniture.isNameCenterPointAt tests the name center, the piece center moved by the name offsets (HPF:1772-1775)', () => {
  const piece = turnedPiece();
  piece.setNameXOffset(5);
  piece.setNameYOffset(-10);
  // the name center (105, 40)
  assert.deepEqual([piece.isNameCenterPointAt(106, 41, 1), piece.isNameCenterPointAt(107, 40, 1), piece.isNameCenterPointAt(105, 38, 1)],
    [true, false, false]);
});

test('HomePieceOfFurniture.isParallelToWall allows 1° along a straight wall and 10° along a round one (HPF:1782-1802, printed by OpenJDK 21)', () => {
  const wall = new Wall(0, 0, 100, 0, 10, 250);
  const piece = new HomePieceOfFurniture(catalogPiece());
  piece.setX(50);
  piece.setY(20);
  const parallel = (testedWall, angle) => {
    piece.setAngle(angle);
    return piece.isParallelToWall(testedWall);
  };
  assert.deepEqual([0, 0.01, 0.02, Math.PI - 0.01, Math.PI, Math.PI / 2, 3.15].map((angle) => parallel(wall, angle)),
    [true, true, false, true, true, false, true]);
  assert.equal(piece.isParallelToWall(new Wall(5, 5, 5, 5, 10, 250)), false); // HPF:1786-1787: a wall of no length
  const round = new Wall(0, 0, 100, 0, 10, 250);
  round.setArcExtent(Math.PI / 2); // its circle's center (50.0, 49.999996), printed by OpenJDK 21
  assert.deepEqual([0, 0.1, 0.2, Math.PI / 2, 3.1].map((angle) => parallel(round, angle)), [true, true, false, false, true]);
});

test('HomePieceOfFurniture.isAtLevel: its own level, a level of the same elevation and higher index, a level its top reaches (HPF:1635-1661)', () => {
  const ground = new Level('ground', 0, 12, 250);
  const sameElevation = new Level('same', 0, 12, 250);
  sameElevation.setElevationIndex(5);
  const upper = new Level('upper', 250, 12, 250);
  const piece = new HomePieceOfFurniture(catalogPiece());
  assert.equal(piece.isAtLevel(null), true); // HPF:1636: this.level == level, both null
  assert.equal(piece.isAtLevel(ground), false); // HPF:1646
  piece.setLevel(ground);
  assert.equal(piece.isAtLevel(ground), true);
  assert.equal(piece.isAtLevel(null), false);
  assert.equal(piece.isAtLevel(sameElevation), true); // HPF:1641-1642: same elevation, a lower index (-1 < 5)
  piece.setLevel(sameElevation);
  assert.equal(piece.isAtLevel(ground), false); // 5 < -1 is false, and 0 < 0 too
  piece.setLevel(ground);
  piece.setElevation(100);
  piece.setHeightInPlan(200);
  assert.equal(piece.isAtLevel(upper), true); // HPF:1654, 1659: 0 + 100 + 200 > 250
  piece.setHeightInPlan(150);
  assert.equal(piece.isAtLevel(upper), false); // 250 > 250 is false
  piece.setStaircaseCutOutShape('M0,0 h1 v1 z');
  assert.equal(piece.isAtLevel(upper), true); // HPF:1655-1657: a staircase reaches a level at its top, 250 >= 250
  piece.setLevel(upper);
  assert.equal(piece.isAtLevel(ground), false); // HPF:1643: 250 < 0 is false
});

test('HomePieceOfFurniture.clone copies the piece outside any level, with arrays the original does not share (HPF:1837-1841)', () => {
  const source = fullHomePiece();
  source.setLevel(new Level('level', 0, 12, 250));
  const clone = source.clone();
  assert.ok(clone instanceof HomePieceOfFurniture);
  assert.equal(clone.getLevel(), null); // HPF:1839
  assert.equal(source.getLevel().getName(), 'level');
  assert.equal(clone.getId(), source.getId()); // HomeObject.clone keeps the id
  assertCopiedFromHome(clone, source);
  assert.deepEqual(plain(clone.getPropertyNames().toArray()).sort(), ['a', 'b', 'c']);
  clone.getModelRotation()[0][0] = 3;
  clone.getModelMaterials()[0] = null;
  clone.getModelTransformations()[0] = null;
  clone.setX(1);
  assert.deepEqual(plain(source.getModelRotation()), [[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
  assert.equal(source.getModelMaterials()[0].getName(), 'Wood');
  assert.equal(source.getModelTransformations()[0].getName(), 't');
  assert.equal(source.getX(), 300);
});

// The comparators (HPF:71-258): piece1 against piece2, then piece2 against piece1. Stage 1 compares values whose Java result is the
// core's too: floats one unit apart (Float.compare's -1 or 1, HPF:260-262) and levels one unit apart in elevation
/** A home piece of the 31-argument catalog constructor named <code>name</code>, with its id, description, license and creator. */
function namedPiece(name) {
  return new HomePieceOfFurniture(new CatalogPieceOfFurniture(`id-${name}`, name, `d-${name}`, null, `lic-${name}`, pageArray(page, []),
    null, null, null, null, null, 45, 50, 90, 2, 0.5, true, null, null, 0, null, `cr-${name}`, true, true, true, true, null, null, null,
    null, null));
}
const comparator = (property) => HomePieceOfFurniture.getFurnitureComparator(property);
const both = (property, piece1, piece2) => [comparator(property)(piece1, piece2), comparator(property)(piece2, piece1)];

test('HomePieceOfFurniture.getFurnitureComparator compares the strings with the collator, a null first (HPF:75-139, printed by OpenJDK 21)', () => {
  const a = namedPiece('a');
  const b = namedPiece('b');
  for (const property of ['CATALOG_ID', 'NAME', 'DESCRIPTION', 'CREATOR', 'LICENSE']) {
    assert.deepEqual([...both(property, a, b), comparator(property)(a, a)], [-1, 1, 0], property);
  }
  for (const setter of ['setCatalogId', 'setName', 'setDescription', 'setCreator', 'setLicense']) {
    b[setter](null);
  }
  for (const property of ['CATALOG_ID', 'NAME', 'DESCRIPTION', 'CREATOR', 'LICENSE']) {
    assert.deepEqual(both(property, a, b), [1, -1], property); // HPF:79-82: a null first
  }
  assert.equal(comparator('UNKNOWN'), null); // HPF:1847: HashMap.get of a key it has not
});

test('HomePieceOfFurniture.getFurnitureComparator compares the floats with Float.compare (HPF:140-215, 260-262)', () => {
  const a = namedPiece('a');
  const b = namedPiece('b');
  for (const property of ['WIDTH', 'DEPTH', 'HEIGHT', 'X', 'Y', 'ELEVATION', 'ANGLE']) {
    assert.deepEqual([...both(property, a, b), comparator(property)(a, a)], [0, 0, 0], property);
  }
  b.setWidth(44);
  b.setDepth(51);
  b.setHeight(89);
  b.setX(a.getX() + 1);
  b.setY(a.getY() - 1);
  b.setElevation(3);
  a.setAngle(2);
  b.setAngle(1);
  assert.deepEqual(['WIDTH', 'DEPTH', 'HEIGHT', 'X', 'Y', 'ELEVATION', 'ANGLE'].map((property) => both(property, a, b)),
    [[1, -1], [-1, 1], [1, -1], [-1, 1], [1, -1], [-1, 1], [1, -1]]);
});

test('HomePieceOfFurniture.getFurnitureComparator puts true before false (HPF:155-164, 191-195, 264-268)', () => {
  const a = namedPiece('a');
  const b = namedPiece('b');
  for (const property of ['MOVABLE', 'VISIBLE', 'DOOR_OR_WINDOW']) {
    assert.deepEqual(both(property, a, b), [0, 0], property);
  }
  b.setMovable(false);
  b.setVisible(false);
  assert.deepEqual([both('MOVABLE', a, b), both('VISIBLE', a, b)], [[-1, 1], [-1, 1]]);
  const window = new HomePieceOfFurniture(new page.CatalogDoorOrWindow('Window', icon, model, 120, 15, 100, 90, true, 0.75, 0.125,
    pageArray(page, []), null, null, false, 0, null, 0.5, true));
  assert.deepEqual(both('DOOR_OR_WINDOW', window, a), [-1, 1]); // HPF:426: a door or window copied
});

test('HomePieceOfFurniture.getFurnitureComparator compares colors by difference, textures by name, a null first (HPF:165-190, printed by OpenJDK 21)', () => {
  const a = namedPiece('a');
  const b = namedPiece('b');
  assert.deepEqual(both('COLOR', a, b), [0, 0]);
  assert.deepEqual(both('TEXTURE', a, b), [0, 0]);
  a.setColor(0x336699);
  assert.deepEqual(both('COLOR', a, b), [1, -1]);
  b.setColor(0x336689);
  assert.deepEqual(both('COLOR', a, b), [16, -16]); // HPF:174: piece1.color - piece2.color
  const texture = (name) => new HomeTexture(new CatalogTexture('t', name, new URLContent('test://wood.png'), 30, 40, null));
  a.setTexture(texture('Wood'));
  assert.deepEqual(both('TEXTURE', a, b), [1, -1]);
  b.setTexture(texture('Brick'));
  assert.deepEqual(both('TEXTURE', a, b), [1, -1]); // HPF:187: collator.compare of the names
});

test('HomePieceOfFurniture.getFurnitureComparator compares model sizes, a group by its biggest piece\'s, a null first (HPF:216-232, 299-314)', () => {
  const a = namedPiece('a');
  const b = namedPiece('b');
  assert.deepEqual(both('MODEL_SIZE', a, b), [0, 0]); // two null sizes
  a.setModelSize(100);
  assert.deepEqual(both('MODEL_SIZE', a, b), [1, -1]);
  b.setModelSize(200);
  assert.deepEqual([...both('MODEL_SIZE', a, b), comparator('MODEL_SIZE')(a, namedPiece('c'))], [-1, 1, 1]);
  b.setModelSize(100);
  assert.deepEqual(both('MODEL_SIZE', a, b), [0, 0]); // HPF:229: equal long values
  const c = namedPiece('c');
  const d = namedPiece('d');
  c.setModelSize(300);
  d.setModelSize(250);
  const group = new HomeFurnitureGroup(pageArray(page, [namedPiece('e'), c, d]), 'group'); // HPF:300-310: the biggest of its pieces
  assert.deepEqual(both('MODEL_SIZE', group, a), [1, -1]);
  const emptySizes = new HomeFurnitureGroup(pageArray(page, [namedPiece('f'), namedPiece('g')]), 'no size');
  assert.deepEqual(both('MODEL_SIZE', emptySizes, a), [-1, 1]); // no size in the group: null
});

test('HomePieceOfFurniture.getFurnitureComparator compares levels by elevation then index, a null first (HPF:233-237, 282-297)', () => {
  const a = namedPiece('a');
  const b = namedPiece('b');
  assert.deepEqual(both('LEVEL', a, b), [0, 0]);
  const ground = new Level('ground', 0, 12, 250);
  a.setLevel(ground);
  assert.deepEqual(both('LEVEL', a, b), [1, -1]);
  b.setLevel(new Level('upper', 1, 12, 250));
  assert.deepEqual(both('LEVEL', a, b), [-1, 1]); // Float.compare(0, 1)
  const same = new Level('same', 0, 12, 250);
  same.setElevationIndex(3);
  b.setLevel(same);
  assert.deepEqual(both('LEVEL', a, b), [-4, 4]); // HPF:294: -1 - 3, printed by OpenJDK 21
  b.setLevel(ground);
  assert.deepEqual(both('LEVEL', a, b), [0, 0]);
});

test('HomePieceOfFurniture.getFurnitureComparator returns the int difference of the elevation indexes, which wraps (HPF:294, defect 558)', () => {
  // printed by OpenJDK 21 (the private compare(Level, Level) by reflection, levels at elevation 0 of index Integer.MIN_VALUE, Integer.MAX_VALUE and
  // -1, the default): compare(lo, hi) 1, compare(hi, lo) -1, compare(hi, none) -2147483648, compare(none, hi) -2147483648
  const [a, b] = [namedPiece('a'), namedPiece('b')];
  const level = (index) => {
    const l = new Level('l', 0, 12, 250);
    if (index !== null) {
      l.setElevationIndex(index);
    }
    return l;
  };
  const [lo, hi, none] = [level(-2147483648), level(2147483647), level(null)];
  const compared = (first, second) => {
    a.setLevel(first);
    b.setLevel(second);
    return both('LEVEL', a, b);
  };
  assert.deepEqual(compared(lo, hi), [1, -1]);
  assert.deepEqual(compared(hi, none), [-2147483648, -2147483648]);
});

test('HomePieceOfFurniture.getFurnitureComparator compares prices and taxes with compareTo, a null first (HPF:238-257, 270-280)', () => {
  const a = namedPiece('a');
  const b = namedPiece('b');
  const properties = ['PRICE', 'VALUE_ADDED_TAX_PERCENTAGE', 'VALUE_ADDED_TAX', 'PRICE_VALUE_ADDED_TAX_INCLUDED'];
  assert.deepEqual(properties.map((property) => both(property, a, b)), [[0, 0], [0, 0], [0, 0], [0, 0]]);
  a.setPrice(new page.java.math.BigDecimal('10'));
  a.setValueAddedTaxPercentage(new page.java.math.BigDecimal('0.2'));
  assert.deepEqual(properties.map((property) => both(property, a, b)), [[1, -1], [1, -1], [1, -1], [1, -1]]);
  b.setPrice(new page.java.math.BigDecimal('20'));
  b.setValueAddedTaxPercentage(new page.java.math.BigDecimal('0.1'));
  // 10 < 20; 0.2 > 0.1; tax 2 = 2; 12 < 22
  assert.deepEqual(properties.map((property) => both(property, a, b)), [[-1, 1], [1, -1], [0, 0], [-1, 1]]);
});

test('HomePieceOfFurniture.compare tells its Java shapes apart by the arguments\' kind (HPF:260-297, private compare methods)', () => {
  const big = (value) => new page.java.math.BigDecimal(value);
  // compare(BigDecimal, BigDecimal), HPF:270-280
  assert.deepEqual([HomePieceOfFurniture.compare(big('1'), big('2')), HomePieceOfFurniture.compare(null, big('2')),
    HomePieceOfFurniture.compare(big('1'), null), HomePieceOfFurniture.compare(null, null)], [-1, -1, 1, 0]);
  // compare(Level, Level), HPF:282-297
  const level = new Level('level', 0, 12, 250);
  assert.deepEqual([HomePieceOfFurniture.compare(level, level), HomePieceOfFurniture.compare(null, level),
    HomePieceOfFurniture.compare(level, null), HomePieceOfFurniture.compare(level, new Level('upper', 1, 12, 250))], [0, -1, 1, -1]);
  // compare(float, float), HPF:260-262; compare(boolean, boolean), HPF:264-268
  assert.deepEqual([HomePieceOfFurniture.compare(2, 1), HomePieceOfFurniture.compare(1, 1), HomePieceOfFurniture.compare(true, false),
    HomePieceOfFurniture.compare(false, true), HomePieceOfFurniture.compare(true, true)], [1, 0, -1, 1, 0]);
});

// A Content that keeps Object.equals (identity): a Java-legal implementation of the interface without an equals of its own
class IdentityContent {
  openStream() { return null; }
}
IdentityContent.__interfaces = ['com.eteks.sweethome3d.model.Content'];

test('HomePieceOfFurniture\'s content setters compare a content without equals of its own by identity (HPF:988-1037, Object.equals)', () => {
  const piece = new HomePieceOfFurniture(catalogPiece());
  const events = allEventsOf(piece);
  for (const [setter, property] of [['setIcon', 'ICON'], ['setPlanIcon', 'PLAN_ICON'], ['setModel', 'MODEL']]) {
    events.length = 0;
    const content = new IdentityContent();
    piece[setter](content); // HPF:990: content.equals(this.icon) is Object.equals, false
    piece[setter](content); // the same object
    const other = new IdentityContent();
    piece[setter](other);
    assert.deepEqual(events.map(([name, , newValue]) => [name, newValue]), [[property, content], [property, other]], setter);
  }
});

// A Content whose equals denies itself: Java's setters test `icon != this.icon` first (HPF:989, 1011, 1032), so the same object is no change
class SelfDenyingContent {
  openStream() { return null; }

  equals() { return false; }
}
SelfDenyingContent.__interfaces = ['com.eteks.sweethome3d.model.Content'];

test('HomePieceOfFurniture\'s content setters take the same object as no change before asking equals (HPF:989, 1011, 1032: icon != this.icon &&)', () => {
  const piece = new HomePieceOfFurniture(catalogPiece());
  const events = allEventsOf(piece);
  for (const [setter, property] of [['setIcon', 'ICON'], ['setPlanIcon', 'PLAN_ICON'], ['setModel', 'MODEL']]) {
    events.length = 0;
    const content = new SelfDenyingContent();
    piece[setter](content);
    piece[setter](content); // the same object: no event, though equals says false
    assert.deepEqual(events.map(([name, , newValue]) => [name, newValue]), [[property, content]], setter);
    piece[setter](new SelfDenyingContent()); // another object: equals is asked, false, so it fires
    assert.equal(events.length, 2, setter);
  }
});

test('HomePieceOfFurniture.setModelTransformations fires for an array of another length (HPF:1575, Arrays.equals)', () => {
  const piece = new HomePieceOfFurniture(catalogPiece());
  const transformation = new Transformation('t', pageArray(page, [[1, 0, 0, 2], [0, 1, 0, 0], [0, 0, 1, 0]]));
  piece.setModelTransformations(pageArray(page, [transformation]));
  const events = allEventsOf(piece);
  piece.setModelTransformations(pageArray(page, [transformation, transformation]));
  assert.equal(events.length, 1);
  assert.equal(piece.getModelTransformations().length, 2);
});

test('HomePieceOfFurniture.move adds the offsets to its location, firing X then Y (HPF:1828-1831)', () => {
  const piece = new HomePieceOfFurniture(catalogPiece()); // at (22.5, 25)
  const events = allEventsOf(piece);
  piece.move(10, -5);
  assert.deepEqual(events, [['X', 22.5, 32.5], ['Y', 25, 20]]);
  piece.move(0, 0);
  assert.equal(events.length, 2);
});

test('HomePieceOfFurniture.getFurnitureComparator(null) is null (HPF:1846-1848, HashMap.get(null))', () => {
  assert.equal(HomePieceOfFurniture.getFurnitureComparator(null), null);
});

test('HomePieceOfFurniture\'s float comparators return Float.compare\'s -1, 0 or 1, -0 before 0 and NaN last (defect 150)', () => {
  // HPF:140-215 call compare(float, float), HPF:260-262: Float.compare. Printed by OpenJDK 21 (the comparators of two pieces 45 and
  // 10 wide, at x 0 and -0, at y 25 and NaN): WIDTH 1 and -1, X 1 and -1, Y -1 and 1
  const a = namedPiece('a');
  const b = namedPiece('b');
  b.setWidth(10);
  a.setX(0);
  b.setX(-0);
  b.setY(NaN);
  assert.deepEqual([both('WIDTH', a, b), both('X', a, b), both('Y', a, b)], [[1, -1], [1, -1], [-1, 1]]);
  assert.equal(HomePieceOfFurniture.compare(45, 10), 1); // the private compare(float, float)
});

test('HomePieceOfFurniture\'s level comparator compares the elevations with Float.compare (defect 151)', () => {
  // HPF:290: Float.compare(level1.getElevation(), level2.getElevation()). Printed by OpenJDK 21: pieces on levels at 0 and 250.5
  // compare -1 and 1
  const a = namedPiece('a');
  const b = namedPiece('b');
  a.setLevel(new Level('l1', 0, 12, 250));
  b.setLevel(new Level('l2', 250.5, 12, 250));
  assert.deepEqual(both('LEVEL', a, b), [-1, 1]);
});

test('HomePieceOfFurniture\'s color comparator subtracts the colors in Java\'s int arithmetic (defect 152)', () => {
  // HPF:174: piece1.color - piece2.color, an int subtraction that wraps. Printed by OpenJDK 21: the colors 0x7FFFFFFF and -1 compare
  // -2147483648 both ways (0x7FFFFFFF - -1 overflows to Integer.MIN_VALUE, and -1 - 0x7FFFFFFF is it)
  const a = namedPiece('a');
  const b = namedPiece('b');
  a.setColor(0x7FFFFFFF);
  b.setColor(-1);
  assert.deepEqual(both('COLOR', a, b), [-2147483648, -2147483648]);
});

test('HomePieceOfFurniture.setModelRotation compares the rotations with Arrays.deepEquals: -0 differs from 0, NaN equals NaN (defect 153)', () => {
  // HPF:1461: Arrays.deepEquals(modelRotation, this.modelRotation), its float rows compared by their bits. Printed by OpenJDK 21: from
  // the identity, a rotation with -0 for 0 fires MODEL_ROTATION; then one ending in Infinity and one ending in -Infinity fire each,
  // and the same rotation ending in NaN set twice fires once: 4 events
  const piece = new HomePieceOfFurniture(catalogPiece());
  const events = allEventsOf(piece);
  const rotation = (last) => pageArray(page, [[1, -0, 0], [0, 1, 0], [0, 0, last]]);
  piece.setModelRotation(rotation(1));
  assert.equal(events.length, 1);
  assert.ok(Object.is(piece.getModelRotation()[0][1], -0));
  piece.setModelRotation(rotation(Infinity));
  piece.setModelRotation(rotation(-Infinity));
  assert.equal(events.length, 3);
  piece.setModelRotation(rotation(NaN));
  piece.setModelRotation(rotation(NaN));
  assert.equal(events.length, 4);
});

// The float sites of HomePieceOfFurniture (ruling PR-5; docs/REFACTOR.md, batch 4's items 36 and 37): each witness was found by a
// search of 300 000 queries near the decision edges (docs/FORK.md, "The HomePieceOfFurniture float search") and printed by OpenJDK 21
// running HomePieceOfFurniture.java of bb90e71; the floats are written as Float.toString prints them and read back with Math.fround.
/** A home piece at (x, y), widthInPlan × depthInPlan in plan, turned by angle, its name offset by (nameX, nameY), all Java floats. */
function floatPiece(x, y, width, depth, angle, nameX = 0, nameY = 0) {
  const piece = new HomePieceOfFurniture(catalogPiece());
  piece.setX(Math.fround(x));
  piece.setY(Math.fround(y));
  piece.setWidthInPlan(Math.fround(width));
  piece.setDepthInPlan(Math.fround(depth));
  piece.setAngle(Math.fround(angle));
  piece.setNameXOffset(Math.fround(nameX));
  piece.setNameYOffset(Math.fround(nameY));
  return piece;
}
const f = Math.fround;

test('HomePieceOfFurniture\'s rectangle in plan starts at a float corner, as Java\'s (defect 155)', () => {
  // HPF:1810-1813: Rectangle2D.Float(getX() - getWidthInPlan() / 2, getY() - getDepthInPlan() / 2, ...), float differences. Printed by
  // OpenJDK 21: the piece at (739.5358f, -801.19073f), 460.72565f × 220.35321f, turned by 1.5707964f, has its points at
  // [[849.7124, -1031.5536], [849.7124, -570.8279], [629.3592, -570.8279], [629.3592, -1031.5536]] and does not intersect the
  // rectangle from (849.7124f, -615.9683f) to (855.3217f, -609.4052f), whose left side is its right side
  const piece = floatPiece(739.5358, -801.19073, 460.72565, 220.35321, 1.5707964);
  assert.equal(piece.intersectsRectangle(f(849.7124), f(-615.9683), f(855.3217), f(-609.4052)), false);
});

test('HomePieceOfFurniture.getPoints reads its points as floats, as Java\'s (defect 156)', () => {
  // HPF:1667-1675: float [][] points filled by currentSegment(float []). Printed by OpenJDK 21: the piece at (461.75638f, -179.83838f),
  // 104.35742f × 166.85852f, turned by 4.4657087f, has its third point at (529.9188, -250.80978): no corner within 6.4256887f of
  // (529.9188f, -257.2355f). The core's point is a float now, within a float of Java's (before the switch geom.js's iterator added the size to the
  // corner in doubles: docs/FORK.md, "Findings left unfixed")
  const piece = floatPiece(461.75638, -179.83838, 104.35742, 166.85852, 4.4657087);
  const point = piece.getPoints()[2];
  assert.deepEqual([point[0], point[1]], [Math.fround(point[0]), Math.fround(point[1])]);
  closeTo(point[0], 529.9188, 'x');
  closeTo(point[1], -250.80978, 'y');
  assert.equal(piece.isPointAt(f(529.9188), f(-257.2355), f(6.4256887)), false);
});

test('HomePieceOfFurniture.containsPoint tests the square of the margin Java computes in floats (defect 157)', () => {
  // HPF:1698: getShape().intersects(x - margin, y - margin, 2 * margin, 2 * margin), float arguments (batch 4's item 36, defect 97's
  // kind). Printed by OpenJDK 21: the piece at (-293.32162f, -690.05f), 183.88565f × 282.23868f, turned by 1.5707964f, does not contain
  // (-434.44095f, -578.7376f) with a margin of 19.369587f
  const piece = floatPiece(-293.32162, -690.05, 183.88565, 282.23868, 1.5707964);
  assert.equal(piece.containsPoint(f(-434.44095), f(-578.7376), f(19.369587)), false);
});

test('HomePieceOfFurniture.isPointAt subtracts in floats, as Java does (defect 158)', () => {
  // HPF:1708: Math.abs(x - point[0]) <= margin, float differences. Printed by OpenJDK 21: the piece at (-137.47563f, -574.7751f),
  // 246.3352f × 404.59192f, turned by 5.156893f (its fourth point (-7.801255, -376.5871)) has a corner within 19.05236f of
  // (-26.853617f, -376.5871f)
  const piece = floatPiece(-137.47563, -574.7751, 246.3352, 404.59192, 5.156893);
  assert.equal(piece.isPointAt(f(-26.853617), f(-376.5871), f(19.05236)), true);
});

test('HomePieceOfFurniture.isTopLeftPointAt compares with the float square of the margin (defect 159)', () => {
  // HPF:1723: distanceSquareToTopLeftPoint <= margin * margin, a float product. Printed by OpenJDK 21: the piece at
  // (-259.7801f, 605.61926f), 327.5582f × 29.204733f, turned by 0.6287923f, has its top left point within 5.09564f of
  // (-386.68576f, 501.56967f) (5.09564f * 5.09564f is the float 25.96555)
  const piece = floatPiece(-259.7801, 605.61926, 327.5582, 29.204733, 0.6287923);
  assert.equal(piece.isTopLeftPointAt(f(-386.68576), f(501.56967), f(5.09564)), true);
});

test('HomePieceOfFurniture.isTopRightPointAt compares with the float square of the margin (defect 160)', () => {
  // HPF:1736. Printed by OpenJDK 21: the piece at (135.45743f, -135.43077f), 159.67851f × 9.600183f, turned by 1.9941305f, has its
  // top right point within 4.570707f of (108.22293f, -56.253685f)
  const piece = floatPiece(135.45743, -135.43077, 159.67851, 9.600183, 1.9941305);
  assert.equal(piece.isTopRightPointAt(f(108.22293), f(-56.253685), f(4.570707)), true);
});

test('HomePieceOfFurniture.isBottomRightPointAt compares with the float square of the margin (defect 161)', () => {
  // HPF:1762. Printed by OpenJDK 21: the piece at (-16.15778f, 644.8392f), 285.17648f × 11.496133f, turned by 3.4704251f, has its
  // bottom right point within 19.56846f of (-129.8943f, 590.47327f)
  const piece = floatPiece(-16.15778, 644.8392, 285.17648, 11.496133, 3.4704251);
  assert.equal(piece.isBottomRightPointAt(f(-129.8943), f(590.47327), f(19.56846)), true);
});

test('HomePieceOfFurniture.isBottomLeftPointAt compares with the float square of the margin (defect 162)', () => {
  // HPF:1749. Printed by OpenJDK 21: the piece at (-310.86566f, -169.3458f), 468.4821f × 413.57312f, turned by 2.1925473f, has its
  // bottom left point (-342.51828, -480.19568) within 12.229047f of (-350.53958f, -489.4265f)
  const piece = floatPiece(-310.86566, -169.3458, 468.4821, 413.57312, 2.1925473);
  assert.equal(piece.isBottomLeftPointAt(f(-350.53958), f(-489.4265), f(12.229047)), true);
});

test('HomePieceOfFurniture.isNameCenterPointAt subtracts in floats, as Java does (defect 163)', () => {
  // HPF:1773-1774: Math.abs(x - getX() - getNameXOffset()) <= margin, float differences. Printed by OpenJDK 21: the piece at
  // (709.7207f, -20.804121f), its name offset by (6.1572714f, -46.981415f), has not its name within 10.807035f of (714.7552f, -56.9785f):
  // y - getY() - getNameYOffset() is the float 10.807037
  const piece = floatPiece(709.7207, -20.804121, 479.52664, 405.22644, 1.5707964, 6.1572714, -46.981415);
  assert.equal(piece.isNameCenterPointAt(f(714.7552), f(-56.9785), f(10.807035)), false);
});

test('HomePieceOfFurniture.isAtLevel adds the top of the piece in floats, as Java does (defect 164)', () => {
  // HPF:1654: float topElevation = this.level.getElevation() + this.elevation + this.heightInPlan (batch 4's item 37). Printed by
  // OpenJDK 21: a staircase on a level at 254.90945f, 52.31133f high above it and 209.87747f high, reaches the level at 517.09827f,
  // the float sum (the double sum 517.0982551574707 is below it)
  const piece = new HomePieceOfFurniture(catalogPiece());
  piece.setLevel(new Level('l1', f(254.90945), 12, 250));
  piece.setElevation(f(52.31133));
  piece.setHeightInPlan(f(209.87747));
  piece.setStaircaseCutOutShape('M0,0 v1 h1 v-1 z');
  assert.equal(piece.isAtLevel(new Level('l2', f(517.09827), 12, 250)), true);
});

test('HomePieceOfFurniture.isParallelToWall reads the wall\'s direction as a float difference, as Java does (defect 165)', () => {
  // HPF:1784-1785: float deltaY = wall.getYEnd() - wall.getYStart(), float deltaX. Printed by OpenJDK 21: a piece turned by 0.25830668f
  // is parallel to the wall from (677.5398f, 279.94037f) to (-777.26605f, -131.72498f), within 1° of its opposite direction
  const piece = new HomePieceOfFurniture(catalogPiece());
  piece.setAngle(f(0.25830668));
  assert.equal(piece.isParallelToWall(new Wall(f(677.5398), f(279.94037), f(-777.26605), f(-131.72498), 10, 250)), true);
});

test('HomePieceOfFurniture.getGroundElevation adds the level\'s elevation in floats, as Java does (defect 166)', () => {
  // HPF:930: this.elevation + this.level.getElevation(), a float sum (an overflow, as defects 123 and 134-136). Printed by OpenJDK 21:
  // a piece 3.0E38 above a level at 3.0E38 has a ground elevation of Infinity
  const piece = new HomePieceOfFurniture(catalogPiece());
  piece.setLevel(new Level('high', f(3.0E38), 12, 250));
  piece.setElevation(f(3.0E38));
  assert.equal(piece.getGroundElevation(), Infinity);
});

test('HomePieceOfFurniture\'s outline is Java\'s float path: the size added in floats, each turned point a float (defect 168)', () => {
  // HPF:1810-1818: Rectangle2D.Float(...).getPathIterator(rotation) appended to a GeneralPath: RectIterator.currentSegment(float[])
  // adds the size to the corner in floats before the rotation, and the GeneralPath (a Path2D.Float) stores each turned point as a
  // float (ruling PF4-6). Printed by OpenJDK 21: the piece of the defect 156 test has its points at [[393.59396, -108.866936],
  // [368.11136, -210.06526], [529.9188, -250.80978], [555.4014, -149.61147]] and does not contain (529.9188f, -257.2355f) with a margin of
  // 6.4256887f; the piece at (158.72438f, 42.79346f), 204.28748f × 168.3289f, turned by 4.712389f, has its points at [[74.55993,
  // 144.9372], [74.55993, -59.35026], [242.88884, -59.35026], [242.88884, 144.9372]] and does not intersect the rectangle from
  // (141.2451f, 144.9372f) to (146.87881f, 154.27223f), which only touches its side
  const piece = floatPiece(461.75638, -179.83838, 104.35742, 166.85852, 4.4657087);
  assert.deepEqual(plain(piece.getPoints()), [[393.59396, -108.866936], [368.11136, -210.06526], [529.9188, -250.80978],
    [555.4014, -149.61147]].map((point) => point.map(f)));
  assert.equal(piece.containsPoint(f(529.9188), f(-257.2355), f(6.4256887)), false);
  const turned = floatPiece(158.72438, 42.79346, 204.28748, 168.3289, 4.712389);
  assert.deepEqual(plain(turned.getPoints()), [[74.55993, 144.9372], [74.55993, -59.35026], [242.88884, -59.35026],
    [242.88884, 144.9372]].map((point) => point.map(f)));
  assert.equal(turned.intersectsRectangle(f(141.2451), f(144.9372), f(146.87881), f(154.27223)), false);
});

test('HomePieceOfFurniture.isParallelToWall subtracts the round wall\'s center in floats, as Java does (defect 169)', () => {
  // HPF:1796-1797: Math.atan2(wall.getYArcCircleCenter() - getY(), wall.getXArcCircleCenter() - getX()), float differences.
  // Printed by OpenJDK 21: the wall from (-692.4491f, -718.8886f) to (-802.8259f, 488.41406f), 10 thick, 250 high, with an arc extent of
  // -0.40092418f (its circle's center (2223.2168, 156.37106)), is not parallel to a piece at (2700.121f, 739.9989f) turned by 5.7726145f
  const wall = new Wall(f(-692.4491), f(-718.8886), f(-802.8259), f(488.41406), 10, 250);
  wall.setArcExtent(f(-0.40092418));
  const piece = new HomePieceOfFurniture(catalogPiece());
  piece.setX(f(2700.121));
  piece.setY(f(739.9989));
  piece.setAngle(f(5.7726145));
  assert.equal(piece.isParallelToWall(wall), false);
});

// White box (Review Focus 2, the task's review M1): sharing an array cannot be seen through Java's API (each getter copies, each setter
// replaces), so these tests read the fields themselves, under the names the core and the recorder give them
// (tests/unit/core/recorder-keys.test.mjs).
test('white box: a home piece, door or window, light or shelf unit made from a catalogue piece holds arrays of its own (HPF:428, HDW:102, HL:87-88, HS:81-82)', () => {
  // each constructor stores what the catalogue piece's getter returns: a deep copy of the rotation (CPF getModelRotation), a clone of a
  // non-empty sashes, sources, names, elevations or boxes array (CDW, CL, CS getters)
  const catalog = catalogPiece();
  const piece = new HomePieceOfFurniture(catalog);
  assert.notEqual(piece.modelRotation, catalog.modelRotation);
  piece.modelRotation.forEach((row, i) => assert.notEqual(row, catalog.modelRotation[i]));
  const catalogDoor = new page.CatalogDoorOrWindow('Window', icon, model, 120, 15, 100, 90, true, 0.75, 0.125,
    pageArray(page, [new page.Sash(0.25, 0.5, 0.75, 0, Math.PI / 2)]), null, null, false, 2048, 'AInvest', 0.5, true);
  const door = new page.HomeDoorOrWindow(catalogDoor);
  assert.notEqual(door.sashes, catalogDoor.sashes);
  assert.equal(door.sashes[0], catalogDoor.sashes[0]); // the same Sash, immutable
  const catalogLight = new page.CatalogLight('lamp-1', 'Lamp', 'A lamp', null, pageArray(page, []), null, null, icon, null, model,
    20, 21, 60, 5, 1, true, pageArray(page, [new page.LightSource(0.25, 0.5, 0.75, 0xFFFFFF, 10)]), null, null, false, null, 'eTeks', true,
    true, true, true, null, null, null);
  const light = new page.HomeLight(catalogLight);
  assert.notEqual(light.lightSources, catalogLight.lightSources);
  const catalogShelf = new page.CatalogShelfUnit('shelf-1', 'Shelf', null, null, null, pageArray(page, []), null, null, icon, null, model,
    80, 30, 180, 0, 1, pageArray(page, [30, 70]), pageArray(page, [new page.BoxBounds(0, 0, 0, 80, 30, 2)]), true, null, null, 0, null,
    null, true, true, true, true, null, null, null, null, null);
  const shelf = new page.HomeShelfUnit(catalogShelf);
  assert.notEqual(shelf.shelfElevations, catalogShelf.shelfElevations);
  assert.notEqual(shelf.shelfBoxes, catalogShelf.shelfBoxes);
});

test('white box: a home piece, door or window, light or shelf unit copied from a home piece holds arrays of its own (HPF:428, 451, 460, HDW:102, HL:87-88, HS:81-82)', () => {
  // the copy constructors store what the home piece's getters return: copies of a non-empty array
  const source = fullHomePiece();
  const copy = new HomePieceOfFurniture(source);
  for (const field of ['modelRotation', 'modelMaterials', 'modelTransformations']) {
    assert.notEqual(copy[field], source[field], field);
  }
  const door = new page.HomeDoorOrWindow(new page.CatalogDoorOrWindow('Window', icon, model, 120, 15, 100, 90, true, 0.75, 0.125,
    pageArray(page, [new page.Sash(0.25, 0.5, 0.75, 0, Math.PI / 2)]), null, null, false, 2048, 'AInvest', 0.5, true));
  assert.notEqual(new page.HomeDoorOrWindow(door).sashes, door.sashes);
  const light = new page.HomeLight(new page.CatalogLight('lamp-1', 'Lamp', 'A lamp', null, pageArray(page, []), null, null, icon, null,
    model, 20, 21, 60, 5, 1, true, pageArray(page, [new page.LightSource(0.25, 0.5, 0.75, 0xFFFFFF, 10)]), null, null, false, null,
    'eTeks', true, true, true, true, null, null, null));
  light.setLightSourceMaterialNames(pageArray(page, ['bulb']));
  const lightCopy = new page.HomeLight(light);
  assert.notEqual(lightCopy.lightSources, light.lightSources);
  assert.notEqual(lightCopy.lightSourceMaterialNames, light.lightSourceMaterialNames);
  const shelf = new page.HomeShelfUnit(new page.CatalogShelfUnit('shelf-1', 'Shelf', null, null, null, pageArray(page, []), null, null,
    icon, null, model, 80, 30, 180, 0, 1, pageArray(page, [30, 70]), pageArray(page, [new page.BoxBounds(0, 0, 0, 80, 30, 2)]), true, null,
    null, 0, null, null, true, true, true, true, null, null, null, null, null));
  const shelfCopy = new page.HomeShelfUnit(shelf);
  assert.notEqual(shelfCopy.shelfElevations, shelf.shelfElevations);
  assert.notEqual(shelfCopy.shelfBoxes, shelf.shelfBoxes);
});

test('white box: a clone shares the arrays of its original, as Java\'s Object.clone does, and a group\'s clone holds pieces of its own (HPF:1837-1841, HG:1209-1219)', () => {
  // HomeObject.clone is Object.clone (HomeObject.java:313-322): a field copy, so a clone's array fields are the original's arrays; none
  // can change through the API (each getter copies, each setter replaces the array), which the clone tests above check. A group's clone
  // clones its pieces (HG:1212-1215)
  const source = fullHomePiece();
  const clone = source.clone();
  for (const field of ['modelRotation', 'modelMaterials', 'modelTransformations']) {
    assert.equal(clone[field], source[field], field);
  }
  clone.setModelRotation(pageArray(page, [[0, 1, 0], [1, 0, 0], [0, 0, 1]]));
  assert.notEqual(clone.modelRotation, source.modelRotation); // a setter replaces the clone's own field
  assert.deepEqual(plain(source.getModelRotation()), [[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
  const group = new HomeFurnitureGroup(pageArray(page, [namedPiece('a'), namedPiece('b')]), 'group');
  const groupClone = group.clone();
  assert.notEqual(groupClone.furniture, group.furniture);
  plain(groupClone.getFurniture()).forEach((piece, i) => assert.notEqual(piece, group.getFurniture()[i]));
});

test('a HomePieceOfFurniture of a negative width in plan has no outline, as Java\'s RectIterator gives none (defect 174)', () => {
  // HPF:1810-1818: the Rectangle2D.Float of a negative size has a path iterator done at once, so the GeneralPath is empty. Printed by
  // OpenJDK 21: the piece at (100, 50), -60 × 40 in plan, does not contain (100, 50), does not intersect the rectangle from (95, 45) to
  // (105, 55), and its points are four (0, 0) (HPF:1667-1675 reading an empty Path2D.Float)
  const piece = new HomePieceOfFurniture(catalogPiece());
  piece.setX(100);
  piece.setY(50);
  piece.setWidthInPlan(-60);
  piece.setDepthInPlan(40);
  assert.deepEqual([piece.containsPoint(100, 50, 0), piece.intersectsRectangle(95, 45, 105, 55)], [false, false]);
  assert.deepEqual(plain(piece.getPoints()).map(plain), [[0, 0], [0, 0], [0, 0], [0, 0]]);
});

test('getPriceValueAddedTaxIncluded throws Java\'s NullPointerException for a subclass whose tax is null (defect 175)', () => {
  // HPF:1273-1274: price.add(getValueAddedTax()), with the null tax a subclass may return. Printed by OpenJDK 21 (a probe subclass of
  // HomePieceOfFurniture.java of bb90e71 whose getValueAddedTax returns null, made from a catalogue piece of price 10 and percentage 0.2):
  // java.lang.NullPointerException: Cannot read field "intCompact" because "augend" is null
  class NoTaxPiece extends HomePieceOfFurniture {
    getValueAddedTax() { return null; }
  }
  const piece = new NoTaxPiece(catalogPiece());
  assert.throws(() => piece.getPriceValueAddedTaxIncluded(),
    (error) => error instanceof PageTypeError && error.message === 'Cannot read field "intCompact" because "augend" is null');
});

test('HomePieceOfFurniture.isSortableProperty is true for the 23 names of SortableProperty only (HPF:66-68)', () => {
  // HPF:66-68: the constants of the enum, case-sensitive (Enum.valueOf); the JS edition has strings for them (plan 4, Task 8)
  const names = ['CATALOG_ID', 'NAME', 'DESCRIPTION', 'CREATOR', 'LICENSE', 'WIDTH', 'DEPTH', 'HEIGHT', 'MOVABLE', 'DOOR_OR_WINDOW',
    'COLOR', 'TEXTURE', 'VISIBLE', 'X', 'Y', 'ELEVATION', 'ANGLE', 'MODEL_SIZE', 'PRICE', 'VALUE_ADDED_TAX', 'VALUE_ADDED_TAX_PERCENTAGE',
    'PRICE_VALUE_ADDED_TAX_INCLUDED', 'LEVEL'];
  assert.deepEqual(names.filter((name) => HomePieceOfFurniture.isSortableProperty(name)), names);
  assert.deepEqual(['custom', 'name', 'Width', '', 'toString'].map((name) => HomePieceOfFurniture.isSortableProperty(name)),
    [false, false, false, false, false]);
});

test('HomePieceOfFurniture.intersectsRectangle tests the rectangle Java stores in floats (defect 210)', () => {
  // HPF:1682-1687: new Rectangle2D.Float(x0, y0, 0, 0) then add(x1, y1), which stores (float) of the corner, the width and the height.
  // Printed by OpenJDK 21: Rectangle2D.Float(-1000, 2, 0, 0).add(1.0E-5f, 3) stores the width (float)(1.0E-5 + 1000) = 1000.0, so its
  // right side is at 0.0, left of the piece, whose left side is at 4.7683716E-6. The corner 1.0E-4f gives the width 1000.0001 and a
  // right side past it
  const piece = new HomePieceOfFurniture(new CatalogPieceOfFurniture('n', null, null, 10, 10, 10, true, false));
  piece.setX(Math.fround(5.000005));
  piece.setY(5);
  piece.setWidthInPlan(10);
  piece.setDepthInPlan(10);
  // printed by OpenJDK 21: its points are [[4.7683716E-6, 0.0], [10.000005, 0.0], [10.000005, 10.0], [4.7683716E-6, 10.0]]
  assert.deepEqual([piece.intersectsRectangle(-1000, 2, Math.fround(1.0E-5), 3),
    piece.intersectsRectangle(-1000, 2, Math.fround(1.0E-4), 3)],
    [false, true]);
});

test('HomePieceOfFurniture.move stores the float sums Java stores (HPF:1828-1831, defect 284)', () => {
  // HPF:1829-1830: setX(getX() + dx), setY(getY() + dy), float sums. Printed by OpenJDK 21: a piece at (0.1f, 0.7f) moved by
  // (0.2f, 0.1f) is at (0.3, 0.8)
  const f = Math.fround;
  const piece = new HomePieceOfFurniture(catalogPiece());
  piece.setX(f(0.1));
  piece.setY(f(0.7));
  piece.move(f(0.2), f(0.1));
  assert.deepEqual([piece.getX(), piece.getY()], [f(0.3), f(0.8)]);
});

test('the float-parameter methods the furniture controllers call take the float of a double, as Java\'s parameters do (defect 290, printed by OpenJDK 21)', () => {
  // HomeFurnitureController and PlanController give these methods doubles (HomeFurnitureController.ts:2020-2024 and PlanController.ts:10313
  // the scale, the others their sizes, positions and angles); Java's parameters are floats, which take the float of a caller's double.
  // Printed by OpenJDK 21 (SetterProbe, of the classes of bb90e71): each method given (float) of the double, then what the object holds
  // (Float.toString) and the property change events so far. The page gives the doubles; a stored value that is not a float prints as
  // "<double> (not a float)", as every line but the scale's and the move's did before defect 290.
  const { CatalogDoorOrWindow, HomeDoorOrWindow, CatalogLight, HomeLight } = page;
  const javaFloat = (value) => value == null ? 'null'
    : Math.fround(value) === value || value !== value ? page.Float.toString(value) : value + ' (not a float)';
  let events = 0;
  const counter = { propertyChange() { events++; } };
  const lines = [];
  const p = new HomePieceOfFurniture(new CatalogPieceOfFurniture(null, 'p', null, null, null, null, null, null, null, null,
    30.5, 40.5, 50.5, 0, 1, true, null, null, false, null, null, true, true, true, true, null, null, null));
  p.addPropertyChangeListener(counter);
  const piece = () => [p.getX(), p.getY(), p.getElevation(), p.getWidth(), p.getDepth(), p.getHeight(), p.getWidthInPlan(),
    p.getDepthInPlan(), p.getHeightInPlan(), p.getAngle(), p.getPitch(), p.getRoll(), p.getNameXOffset(), p.getNameYOffset(),
    p.getNameAngle(), p.getShininess()].map(javaFloat).join(' ') + ' | events ' + events;
  for (const [setter, value] of [['setX', 10.1], ['setY', 20.3], ['setElevation', 1.1], ['setWidth', 30.7], ['setDepth', 40.9],
    ['setHeight', 50.3], ['setWidthInPlan', 31.7], ['setDepthInPlan', 41.9], ['setHeightInPlan', 51.3], ['setAngle', 0.3],
    ['setPitch', 0.2], ['setRoll', 0.1], ['setNameXOffset', 2.3], ['setNameYOffset', 3.4], ['setNameAngle', 0.7], ['setShininess', 0.45]]) {
    p[setter](value);
    lines.push(`piece ${setter}(${value}): ${piece()}`);
  }
  p.scale(1.3);
  lines.push(`piece scale(1.3): ${piece()}`);
  p.move(0.1, 0.7);
  lines.push(`piece move(0.1, 0.7): ${piece()}`);
  p.setX(p.getX());
  p.setAngle(0.3);
  lines.push(`piece setX(same), setAngle(0.3): ${piece()}`);

  events = 0;
  const identity = pageArray(page, [[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
  const d = new HomeDoorOrWindow(new CatalogDoorOrWindow('cat#window', 'Window', null, null, null, pageArray(page, []), null, null, null,
    null, null, 120.5, 15.25, 100.5, 90.5, 1, true, 'M0,0 v1 h1 v-1 z', 0.75, 0.125, true, false, pageArray(page, []), identity, 0, null,
    'AInvest', true, true, false, null, null, null, null, null));
  d.setBoundToWall(true);
  d.addPropertyChangeListener(counter);
  const door = () => [d.getWallThickness(), d.getWallDistance(), d.getWallWidth(), d.getWallLeft(), d.getWallHeight(), d.getWallTop(),
    d.getX(), d.getY(), d.getAngle(), d.getDepth()].map(javaFloat).join(' ') + ' ' + d.isBoundToWall() + ' | events ' + events;
  d.setWallThickness(0.8);
  d.setWallDistance(0.1);
  d.setWallWidth(0.9);
  d.setWallLeft(0.05);
  d.setWallHeight(0.7);
  d.setWallTop(0.15);
  lines.push(`door walls(0.8, 0.1, 0.9, 0.05, 0.7, 0.15): ${door()}`);
  d.setX(200.3);
  d.setY(0.7);
  d.setAngle(1.3);
  d.setDepth(16.1);
  lines.push(`door setX(200.3), setY(0.7), setAngle(1.3), setDepth(16.1): ${door()}`);
  d.setBoundToWall(true);
  d.setX(200.3);
  lines.push(`door bound, setX(200.3) again: ${door()}`);

  events = 0;
  const l = new HomeLight(new CatalogLight('cat#lamp', 'Lamp', null, null, null, pageArray(page, []), null, null, null, null, null,
    20.5, 21.5, 60.5, 150.5, 1, true, pageArray(page, []), pageArray(page, []), null, identity, 0, null, 'AInvest', true, true, true,
    false, null, null, null, null, null));
  l.addPropertyChangeListener(counter);
  l.setPower(0.3);
  l.setPower(0.3);
  lines.push(`light setPower(0.3) twice: ${javaFloat(l.getPower())} | events ${events}`);

  assert.deepEqual(lines, [
    'piece setX(10.1): 10.1 20.25 0.0 30.5 40.5 50.5 30.5 40.5 50.5 0.0 0.0 0.0 0.0 0.0 0.0 null | events 1',
    'piece setY(20.3): 10.1 20.3 0.0 30.5 40.5 50.5 30.5 40.5 50.5 0.0 0.0 0.0 0.0 0.0 0.0 null | events 2',
    'piece setElevation(1.1): 10.1 20.3 1.1 30.5 40.5 50.5 30.5 40.5 50.5 0.0 0.0 0.0 0.0 0.0 0.0 null | events 3',
    'piece setWidth(30.7): 10.1 20.3 1.1 30.7 40.5 50.5 30.5 40.5 50.5 0.0 0.0 0.0 0.0 0.0 0.0 null | events 4',
    'piece setDepth(40.9): 10.1 20.3 1.1 30.7 40.9 50.5 30.5 40.5 50.5 0.0 0.0 0.0 0.0 0.0 0.0 null | events 5',
    'piece setHeight(50.3): 10.1 20.3 1.1 30.7 40.9 50.3 30.5 40.5 50.5 0.0 0.0 0.0 0.0 0.0 0.0 null | events 6',
    'piece setWidthInPlan(31.7): 10.1 20.3 1.1 30.7 40.9 50.3 31.7 40.5 50.5 0.0 0.0 0.0 0.0 0.0 0.0 null | events 7',
    'piece setDepthInPlan(41.9): 10.1 20.3 1.1 30.7 40.9 50.3 31.7 41.9 50.5 0.0 0.0 0.0 0.0 0.0 0.0 null | events 8',
    'piece setHeightInPlan(51.3): 10.1 20.3 1.1 30.7 40.9 50.3 31.7 41.9 51.3 0.0 0.0 0.0 0.0 0.0 0.0 null | events 9',
    'piece setAngle(0.3): 10.1 20.3 1.1 30.7 40.9 50.3 31.7 41.9 51.3 0.3 0.0 0.0 0.0 0.0 0.0 null | events 10',
    'piece setPitch(0.2): 10.1 20.3 1.1 30.7 40.9 50.3 31.7 41.9 51.3 0.3 0.2 0.0 0.0 0.0 0.0 null | events 11',
    'piece setRoll(0.1): 10.1 20.3 1.1 30.7 40.9 50.3 31.7 41.9 51.3 0.3 0.2 0.1 0.0 0.0 0.0 null | events 12',
    'piece setNameXOffset(2.3): 10.1 20.3 1.1 30.7 40.9 50.3 31.7 41.9 51.3 0.3 0.2 0.1 2.3 0.0 0.0 null | events 13',
    'piece setNameYOffset(3.4): 10.1 20.3 1.1 30.7 40.9 50.3 31.7 41.9 51.3 0.3 0.2 0.1 2.3 3.4 0.0 null | events 14',
    'piece setNameAngle(0.7): 10.1 20.3 1.1 30.7 40.9 50.3 31.7 41.9 51.3 0.3 0.2 0.1 2.3 3.4 0.7 null | events 15',
    'piece setShininess(0.45): 10.1 20.3 1.1 30.7 40.9 50.3 31.7 41.9 51.3 0.3 0.2 0.1 2.3 3.4 0.7 0.45 | events 16',
    'piece scale(1.3): 10.1 20.3 1.1 39.91 53.17 65.39 31.7 41.9 51.3 0.3 0.2 0.1 2.3 3.4 0.7 0.45 | events 19',
    'piece move(0.1, 0.7): 10.200001 21.0 1.1 39.91 53.17 65.39 31.7 41.9 51.3 0.3 0.2 0.1 2.3 3.4 0.7 0.45 | events 21',
    'piece setX(same), setAngle(0.3): 10.200001 21.0 1.1 39.91 53.17 65.39 31.7 41.9 51.3 0.3 0.2 0.1 2.3 3.4 0.7 0.45 | events 21',
    'door walls(0.8, 0.1, 0.9, 0.05, 0.7, 0.15): 0.8 0.1 0.9 0.05 0.7 0.15 60.25 7.625 0.0 15.25 true | events 6',
    'door setX(200.3), setY(0.7), setAngle(1.3), setDepth(16.1): 0.8 0.1 0.9 0.05 0.7 0.15 200.3 0.7 1.3 16.1 false | events 10',
    'door bound, setX(200.3) again: 0.8 0.1 0.9 0.05 0.7 0.15 200.3 0.7 1.3 16.1 true | events 11',
    'light setPower(0.3) twice: 0.3 | events 1'
  ]);
});

test('setModelRotation takes the floats of the doubles given: it stores, fires and compares them (HPF:1460-1466, defect 399)', () => {
  // HPF:1460 `float [][] modelRotation`: a double that is not a float (0.3, 94.4, 1/3, 1e-7) is its float; HPF:1461 compares floats,
  // HPF:1463 stores a deep clone, HPF:1464 fires the array given
  const f = Math.fround;
  const piece = new HomePieceOfFurniture(catalogPiece());
  const events = allEventsOf(piece);
  const doubles = pageArray(page, [[0.3, 1 / 3, 0], [1e-7, 1, 94.4], [0, 0, 1]]);
  piece.setModelRotation(doubles);
  const floats = [[f(0.3), f(1 / 3), 0], [f(1e-7), 1, f(94.4)], [0, 0, 1]];
  assert.deepEqual(plain(piece.getModelRotation()), floats);
  assert.equal(events.length, 1);
  assert.deepEqual(plain(events[0][2]), floats);
  assert.equal(doubles[0][0], 0.3, 'the caller\'s array is not changed');
  // the double twin of the stored floats, and the floats, change nothing
  piece.setModelRotation(pageArray(page, [[0.3, 1 / 3, 0], [1e-7, 1, 94.4], [0, 0, 1]]));
  piece.setModelRotation(pageArray(page, floats));
  assert.equal(events.length, 1);
  // an array of floats is the array fired (HPF:1464)
  const given = pageArray(page, [[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
  piece.setModelRotation(given);
  assert.equal(events[1][2], given);
});

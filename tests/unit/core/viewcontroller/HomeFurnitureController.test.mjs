// Unit tests of the core's HomeFurnitureController (sh3djs/src/core/viewcontroller/HomeFurnitureController.ts).
// Expected values: HomeFurnitureController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/HomeFurnitureController.java`), cited HFC:<line>.
// The public Float setters of Java call a private overload with extra booleans; the core has one dispatcher per name, called here with
// the Java public shape (one argument) or the two-argument setAngle. Java's (float) casts round to a float: angles are compared within
// 1e-6. Doubles (tests/unit/support/controller-doubles.mjs): the preferences are a UserPreferences subclass (with a currency and a
// value added tax), the view factory records its calls.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { loadCore, pageArray, plain } from '../../support/core.mjs';
import { contentManager, recorder, recordingViewFactory, testPreferences, undoRecorder } from '../../support/controller-doubles.mjs';
import { playScenario, readScenarios } from '../../support/hfc-scenarios.mjs';
import { javaSection, withoutRuntimeNpeMessages } from '../../support/wizard-trace.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
const { HomeFurnitureController, Home, HomePieceOfFurniture, HomeDoorOrWindow, HomeLight, HomeFurnitureGroup, CatalogPieceOfFurniture,
  CatalogDoorOrWindow, CatalogLight, Sash, LightSource, Transformation, URLContent, ObjectProperty } = page;
const { BigDecimal } = page.java.math;

const manager = contentManager();
const preferences = testPreferences(page);
preferences.setCurrency('EUR');
preferences.setValueAddedTaxEnabled(true);
preferences.setDefaultValueAddedTaxPercentage(new BigDecimal('0.2'));

const icon = new URLContent('test://icon.png');
const model = new URLContent('test://model.obj');
const near = (actual, expected, message) => assert.ok(Math.abs(actual - expected) < 1e-6, `${message ?? ''} ${actual} is not ${expected}`);

// the 18-argument catalog piece: 40 x 50 x 90, at the center of its footprint (20, 25)
const chair = () => new HomePieceOfFurniture(new CatalogPieceOfFurniture('Chair', icon, model, 40, 50, 90, 0, true, null, null, null, 0, null, null, 0, 0, 1, false));
// the 18-argument door or window: 120 x 15 x 100 at elevation 90, wall thickness 0.75 and distance 0.125 of its depth, one sash
const sash = new Sash(0.25, 0.5, 0.75, 0, Math.PI / 2);
const windowPiece = () => new HomeDoorOrWindow(new CatalogDoorOrWindow('Window', icon, model, 120, 15, 100, 90, true, 0.75, 0.125,
  pageArray(page, [sash]), 0x336699, null, false, 2048, 'AInvest', 0.5, true));
const lamp = () => new HomeLight(new CatalogLight('lamp-1', 'Lamp', 'A lamp', null, pageArray(page, []), null, null, icon, null, model,
  20, 21, 60, 5, 1, true, pageArray(page, [new LightSource(0.25, 0.5, 0.75, 0xFFFFFF, 10)]), null, null, false, null, 'eTeks', true, true, true, true,
  null, null, null));

/** A home with the pieces, all selected, and a controller over it. */
function setUp(pieces = [chair()], shape = 4) {
  const home = new Home();
  for (const piece of pieces) {
    home.addPieceOfFurniture(piece);
  }
  home.setSelectedItems(pageArray(page, pieces));
  const factory = recordingViewFactory();
  const undo = undoRecorder(page);
  const controller = shape === 4
    ? new HomeFurnitureController(home, preferences, factory, undo)
    : new HomeFurnitureController(home, preferences, factory, manager, undo);
  return { controller, home, factory, undo, pieces };
}

for (const [shape, line, expectedManager] of [[4, 'HFC:151-156', null], [5, 'HFC:161-170', manager]]) {
  test(`HomeFurnitureController(${shape === 4 ? 'Home, UserPreferences, ViewFactory, UndoableEditSupport' : 'Home, UserPreferences, ViewFactory, ContentManager, UndoableEditSupport'}) edits the selected furniture (${line})`, () => {
    // the 4-argument constructor is this(home, preferences, viewFactory, null, undoSupport) (HFC:155)
    const { controller, home, factory } = setUp([chair()], shape);
    assert.equal(controller.getContentManager(), expectedManager);
    // HFC:279-: the values of the selected piece
    assert.equal(controller.getName(), 'Chair');
    assert.deepEqual([controller.getX(), controller.getY(), controller.getElevation()], [20, 25, 0]);
    assert.deepEqual([controller.getWidth(), controller.getDepth(), controller.getHeight()], [40, 50, 90]);
    assert.equal(controller.getAngleInDegrees(), 0);
    assert.equal(controller.getVisible(), true);
    assert.equal(controller.getNameVisible(), false);
    assert.equal(controller.isResizable(), true);
    assert.equal(controller.isDeformable(), true);
    assert.equal(controller.isProportional(), false);
    controller.getView();
    assert.deepEqual(factory.calls, [['createHomeFurnitureView', preferences, controller]]); // HFC:237-243
    // nothing selected: nothing to edit (HFC:280-345)
    home.setSelectedItems(pageArray(page, []));
    const none = new HomeFurnitureController(home, preferences, recordingViewFactory(), undoRecorder(page));
    assert.equal(none.getName(), null);
    assert.equal(none.getX(), null);
    assert.equal(none.getWidth(), null);
    assert.equal(none.getVisible(), null);
    assert.equal(none.getPaint(), null);
    assert.equal(none.isPriceEditable(), false);
  });
}

test('setPrice(BigDecimal) sets the price, and the default value added tax of a single piece that has none (HFC:961-980)', () => {
  const { controller } = setUp();
  assert.equal(controller.isPriceEditable(), true); // HFC:396-405: the preferences have a currency
  assert.equal(controller.isValueAddedTaxPercentageEditable(), true);
  const listener = recorder();
  controller.addPropertyChangeListener('PRICE', listener);
  assert.equal(controller.getPrice(), null);
  assert.equal(controller.getValueAddedTaxPercentage(), null);
  controller.setPrice(new BigDecimal('99.9'));
  assert.equal(String(controller.getPrice()), '99.9');
  assert.deepEqual(listener.events.map((e) => [e[0], e[1], String(e[2])]), [['PRICE', null, '99.9']]);
  // HFC:971-976: price != null, VAT editable and unset, one piece: the preferences' default VAT
  assert.equal(String(controller.getValueAddedTaxPercentage()), '0.2');
  controller.setPrice(new BigDecimal('99.9')); // an equal price changes nothing (HFC:964-965)
  assert.equal(listener.events.length, 1);
  controller.setPrice(null);
  assert.equal(controller.getPrice(), null);
  assert.equal(String(controller.getValueAddedTaxPercentage()), '0.2'); // kept
});

test('setAngleInDegrees(Integer) sets the angle in radians (HFC:1085-1104)', () => {
  const { controller } = setUp();
  const degrees = recorder();
  const radians = recorder();
  controller.addPropertyChangeListener('ANGLE_IN_DEGREES', degrees);
  controller.addPropertyChangeListener('ANGLE', radians);
  controller.setAngleInDegrees(90);
  assert.equal(controller.getAngleInDegrees(), 90);
  near(controller.getAngle(), Math.PI / 2); // HFC:1098: Math.toRadians
  assert.deepEqual([degrees.events.length, radians.events.length], [1, 1]);
  controller.setAngleInDegrees(null); // HFC:1095-1096: no angle either
  assert.equal(controller.getAngle(), null);
});

test('setAngle(Float) sets the angle in degrees, rounded and in 0-359 (HFC:1115-1139)', () => {
  const { controller } = setUp();
  controller.setAngle(Math.PI);
  assert.equal(controller.getAngleInDegrees(), 180); // HFC:1131: (int)(Math.round(Math.toDegrees(angle)) + 360) % 360
  controller.setAngle(-Math.PI / 2);
  assert.equal(controller.getAngleInDegrees(), 270);
  controller.setAngle(Math.PI * 2 + 0.01);
  assert.equal(controller.getAngleInDegrees(), 1);
  controller.setAngle(null);
  assert.equal(controller.getAngleInDegrees(), null); // HFC:1128-1129
});

test('setAngle(Float, boolean) leaves the angle in degrees alone when asked (HFC:1119-1139)', () => {
  const { controller } = setUp();
  const degrees = recorder();
  controller.addPropertyChangeListener('ANGLE_IN_DEGREES', degrees);
  controller.setAngle(Math.PI, false);
  near(controller.getAngle(), Math.PI);
  assert.equal(controller.getAngleInDegrees(), 0);
  assert.deepEqual(degrees.events, []);
  controller.setAngle(Math.PI / 2, true);
  assert.equal(controller.getAngleInDegrees(), 90);
});

// The three size setters (HFC:1247-1421): [setter, property, own, others that follow when proportional]
const SIZES = [
  ['setWidth', 'getWidth', [['getDepth', 100], ['getHeight', 180]], 80],
  ['setDepth', 'getDepth', [['getWidth', 80], ['getHeight', 180]], 100],
  ['setHeight', 'getHeight', [['getWidth', 80], ['getDepth', 100]], 180],
];
for (const [setter, getter, others, value] of SIZES) {
  test(`${setter}(Float) sets the size, and the two others in the same ratio when proportional (HFC:1247-1421)`, () => {
    const { controller } = setUp();
    const name = setter.slice(3).toUpperCase(); // WIDTH, DEPTH, HEIGHT
    const listener = recorder();
    controller.addPropertyChangeListener(name, listener);
    controller.setProportional(true);
    controller[setter](value);
    assert.equal(controller[getter](), value);
    for (const [otherGetter, expected] of others) {
      assert.equal(controller[otherGetter](), expected, otherGetter);
    }
    assert.equal(listener.events.at(-1)[2], value);
    // not proportional: only this size changes (the piece is deformable in width and depth, HFC:1247-1249)
    const free = setUp().controller;
    free[setter](value);
    assert.equal(free[getter](), value);
    assert.deepEqual([free.getWidth(), free.getDepth(), free.getHeight()].filter((v) => v === value).length, 1);
    // HFC:1252-1253, 1300-1301, 1348-1349: never under Math.max(width, 0.001f), a float (defect 425)
    free[setter](0);
    assert.equal(free[getter](), Math.fround(0.001));
    free[setter](null);
    assert.equal(free[getter](), null);
  });
}

test('setModelTransformations(Transformation[]) sets the transformations; a transformed model is proportional and not deformable (HFC:1444-1456)', () => {
  const { controller } = setUp();
  const listener = recorder();
  controller.addPropertyChangeListener('MODEL_TRANSFORMATIONS', listener);
  const matrix = [[1, 0, 0, 5], [0, 1, 0, 0], [0, 0, 1, 0]];
  const transformations = [new Transformation('Move', pageArray(page, matrix))];
  assert.equal(controller.isDeformable(), true);
  assert.equal(controller.isProportional(), false);
  controller.setModelTransformations(pageArray(page, transformations));
  assert.deepEqual(plain(controller.getModelTransformations()), transformations);
  assert.equal(listener.events.length, 1);
  assert.equal(controller.isDeformable(), false); // HFC:1451
  assert.equal(controller.isProportional(), true); // HFC:1452
  controller.setModelTransformations(pageArray(page, []));
  assert.equal(controller.isDeformable(), true);
  assert.equal(controller.isProportional(), false);
});

test('setModelTransformations(Transformation[], float x6) sets them with the location and size, and moves the wall cut-out of a door (HFC:1458-1529)', () => {
  const door = windowPiece();
  const { controller } = setUp([door]);
  const transformations = [new Transformation('Stretch', pageArray(page, [[2, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0]]))];
  // the window is 120 x 15 x 100 at (60, 7.5), elevation 90; the new size is 240 x 15 x 100 at the same place
  controller.setModelTransformations(pageArray(page, transformations), 60, 7.5, 90, 240, 15, 100);
  assert.deepEqual([controller.getX(), controller.getY(), controller.getWidth(), controller.getDepth(), controller.getHeight()],
    [60, 7.5, 240, 15, 100]); // HFC:1522-1526
  assert.deepEqual(plain(controller.getModelTransformations()), transformations); // HFC:1521
  controller.modifyFurniture();
  // HFC:1463-1520 for an angle of 0: xWallLeft = 0 + 60 - 60, newWallLeft = 0 - 60 + 240 / 2 = 60, wallWidth = 120, wallDistance =
  // 1.875 (the back of the piece stays where it is), wallThickness = 11.25, wallHeight = 100, newWallTop = 0 + 90 + 100 - (90 + 100)
  near(door.getWallWidth(), 120 / 240);
  near(door.getWallLeft(), 60 / 240);
  near(door.getWallThickness(), 11.25 / 15);
  near(door.getWallDistance(), 1.875 / 15);
  near(door.getWallHeight(), 1);
  near(door.getWallTop(), 0);
  // HFC:1507-1517: the sash follows: xAxis = (0.25 * 120 + 60 - 0) / 240, yAxis = 0.5 * 15 / 15, width = 0.75 * 120 / 240
  const [moved] = door.getSashes();
  near(moved.getXAxis(), 90 / 240);
  near(moved.getYAxis(), 0.5);
  near(moved.getWidth(), 90 / 240);
});

test('HomeFurnitureController.ModifiedPieceOfFurniture(HomePieceOfFurniture) remembers the values of the piece and resets them (HFC:2135-2260)', () => {
  const piece = chair();
  piece.setProperty('finish', 'oak');
  piece.setPrice(new BigDecimal('10'));
  piece.setDescription('first');
  const modified = new HomeFurnitureController.ModifiedPieceOfFurniture(piece);
  assert.equal(modified.getPieceOfFurniture(), piece);
  piece.setName('Other');
  piece.setNameVisible(true);
  piece.setDescription('second');
  piece.setProperty('finish', 'pine');
  piece.setPrice(new BigDecimal('20'));
  piece.setX(100);
  piece.setY(110);
  piece.setElevation(5);
  piece.setAngle(1);
  piece.setWidth(80);
  piece.setDepth(90);
  piece.setHeight(100);
  piece.setVisible(false);
  piece.setMovable(false);
  modified.reset();
  assert.equal(piece.getName(), 'Chair'); // HFC:2232
  assert.equal(piece.isNameVisible(), false);
  assert.equal(piece.getDescription(), 'first');
  assert.equal(piece.getProperty('finish'), 'oak'); // HFC:2234-2246
  assert.equal(String(piece.getPrice()), '10');
  assert.deepEqual([piece.getX(), piece.getY(), piece.getElevation(), piece.getAngle()], [20, 25, 0, 0]);
  assert.deepEqual([piece.getWidth(), piece.getDepth(), piece.getHeight()], [40, 50, 90]);
  assert.equal(piece.isVisible(), true);
  assert.equal(piece.isMovable(), true);
});

test('HomeFurnitureController.ModifiedPieceOfFurniture.reset stops with a ConcurrentModificationException when it removes a property that is not the last of the key set (HFC:2216-2219, defect 438)', () => {
  // the names finish and added are in this order in a HashMap (OpenJDK 21: added, finish): removing the first while iterating the live key set makes the next read fail
  const piece = chair();
  piece.setProperty('finish', 'oak');
  const modified = new HomeFurnitureController.ModifiedPieceOfFurniture(piece);
  piece.setX(100);
  piece.setProperty('added', 'x');
  assert.deepEqual(plain(piece.getPropertyNames().toArray()), ['added', 'finish']);
  assert.throws(() => modified.reset(), (ex) => ex.__classes[1] === 'java.util.ConcurrentModificationException');
  assert.equal(piece.getProperty('added'), null);
  assert.equal(piece.getX(), 100); // the undo stopped before the location
});

test('HomeFurnitureController.ModifiedDoorOrWindow(HomeDoorOrWindow) also remembers the wall cut-out and the sashes (HFC:2263-2300)', () => {
  const door = windowPiece();
  door.setBoundToWall(true);
  const modified = new HomeFurnitureController.ModifiedDoorOrWindow(door);
  door.setBoundToWall(false);
  door.setWallThickness(0.5);
  door.setWallDistance(0.25);
  door.setWallWidth(0.5);
  door.setWallLeft(0.25);
  door.setWallHeight(0.5);
  door.setWallTop(0.25);
  door.setSashes(pageArray(page, []));
  door.setWidth(200);
  modified.reset();
  assert.equal(door.isBoundToWall(), true);
  assert.deepEqual([door.getWallThickness(), door.getWallDistance(), door.getWallWidth(), door.getWallLeft(), door.getWallHeight(), door.getWallTop()],
    [0.75, 0.125, 1, 0, 1, 0]);
  assert.deepEqual(plain(door.getSashes()), [sash]);
  assert.equal(door.getWidth(), 120); // the piece part of the reset (HFC:2292)
});

test('HomeFurnitureController.ModifiedLight(HomeLight) also remembers the power (HFC:2302-2317)', () => {
  const light = lamp();
  light.setPower(0.25);
  const modified = new HomeFurnitureController.ModifiedLight(light);
  light.setPower(0.75);
  light.setName('Changed');
  modified.reset();
  assert.equal(light.getPower(), 0.25);
  assert.equal(light.getName(), 'Lamp');
});

test('HomeFurnitureController.ModifiedFurnitureGroup(HomeFurnitureGroup) remembers the location, size and paint of the furniture of the group (HFC:2319-2395)', () => {
  const first = chair();
  const second = chair();
  second.setX(200);
  const group = new HomeFurnitureGroup(pageArray(page, [first, second]), 'Pair');
  first.setColor(0x112233);
  const before = [first.getX(), first.getY(), first.getWidth(), first.getDepth(), second.getX(), second.getWidth()];
  const modified = new HomeFurnitureController.ModifiedFurnitureGroup(group);
  group.setWidth(group.getWidth() * 2); // resizing a group resizes and moves its pieces
  first.setColor(null);
  assert.notDeepEqual([first.getX(), first.getWidth(), second.getX(), second.getWidth()], [before[0], before[2], before[4], before[5]]);
  modified.reset();
  assert.deepEqual([first.getX(), first.getY(), first.getWidth(), first.getDepth(), second.getX(), second.getWidth()], before);
  assert.equal(first.getColor(), 0x112233); // HFC:2380-2385: the color of the group's pieces
});

test('HomeFurnitureController(...) keeps the model, the materials and the paint of selected pieces whose materials are equal HomeMaterial objects (HFC:586-630)', () => {
  // the XML handler makes new HomeMaterial objects for each piece: equal, not identical (defect 14)
  const wood = () => pageArray(page, [new page.HomeMaterial('Wood', 0xFF8800, null, null)]);
  const [a, b] = [chair(), chair()];
  a.setModelMaterials(wood());
  b.setModelMaterials(wood());
  const { controller } = setUp([a, b]);
  const materials = controller.getModelMaterialsController();
  assert.notEqual(materials.getModel(), null); // HFC:592-598: equal materials and the same model: kept
  assert.equal(materials.getMaterials().length, 1);
  assert.equal(controller.getPaint(), HomeFurnitureController.FurniturePaint.MODEL_MATERIALS); // HFC:628-629
  // different materials: neither (HFC:594-596) and no paint
  const other = chair();
  other.setModelMaterials(pageArray(page, [new page.HomeMaterial('Wood', 0x00FF00, null, null)]));
  const differing = setUp([a, other]).controller;
  assert.equal(differing.getModelMaterialsController().getModel(), null);
  assert.equal(differing.getPaint(), null); // HFC:632-633
});

test('HomeFurnitureController.setModelTransformations(Transformation[]) fires MODEL_TRANSFORMATIONS once for equal transformations (HFC:1444-1452)', () => {
  const { controller } = setUp();
  const events = [];
  controller.addPropertyChangeListener('MODEL_TRANSFORMATIONS', (event) => events.push(event));
  const matrix = () => pageArray(page, [[1, 0, 0, 5], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]]);
  controller.setModelTransformations(pageArray(page, [new Transformation('Move', matrix())]));
  controller.setModelTransformations(pageArray(page, [new Transformation('Move', matrix())])); // HFC:1445: Arrays.equals -> Transformation.equals
  assert.equal(events.length, 1);
});

test('HomeFurnitureController shows the icon of selected pieces whose content has no equals only when it is the same object (HFC:339-347)', () => {
  // Java's Object.equals, which a content without its own equals keeps, is the identity; every content of the application (URLContent) has its own
  const withIcon = (icon) => new HomePieceOfFurniture(new CatalogPieceOfFurniture('Chair', icon, model, 40, 50, 90, 0, true, null, null, null, 0, null, null, 0, 0, 1, false));
  const shared = {};
  const [a, b, c] = [withIcon(shared), withIcon(shared), withIcon({})];
  assert.equal(setUp([a, b]).controller.getIcon(), shared);
  assert.equal(setUp([a, c]).controller.getIcon(), null);
});

test('HomeFurnitureController catches only a NumberFormatException when it reads the presets: any other exception goes on (HFC:690-694)', () => {
  // a page whose engine has no BigInt: Float.parseFloat fails with a TypeError, which Java's catch would not take
  const other = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
  other.BigInt = undefined;
  const otherPreferences = testPreferences(other);
  otherPreferences.setFurnitureCatalog(new other.FurnitureCatalog());
  otherPreferences.getFurnitureCatalog().add(new other.FurnitureCategory('c'), new other.CatalogPieceOfFurniture('k1', 'Chair', null, null, null, null, null, null, null, null,
    40, 50, 90, 0, 1, true, null, null, false, null, null, true, true, true, true, null, null, null,
    { modelPresetTransformationsName_1: 'One', modelPresetTransformations_1: 'x 1 0 0 0 0 1 0 0 0 0 1 0' }));
  const home = new other.Home();
  const piece = new other.HomePieceOfFurniture(otherPreferences.getFurnitureCatalog().getPieceOfFurnitureWithId('k1'), null);
  home.addPieceOfFurniture(piece);
  home.setSelectedItems(pageArray(other, [piece]));
  assert.throws(() => new other.HomeFurnitureController(home, otherPreferences, recordingViewFactory(), undoRecorder(other)), (ex) => ex.message === 'BigInt is not a function');
});

test('HomeFurnitureController.setAdditionalProperties keeps one entry for two keys that are equal, as new LinkedHashMap(map) does (HFC:938-946)', () => {
  const { controller } = setUp();
  const map = new Map();
  map.set(new ObjectProperty('color'), 'red');
  map.set(new ObjectProperty('weight'), 'heavy');
  map.set(new ObjectProperty('color'), 'blue');
  controller.setAdditionalProperties(map);
  const entries = [];
  controller.getAdditionalProperties().forEach((value, key) => entries.push([key.getName(), value]));
  assert.deepEqual(entries, [['color', 'blue'], ['weight', 'heavy']]);
});

// The scenarios of tests/unit/fixtures/home-furniture-controller/scenarios.txt, played by OpenJDK 21 on the bb90e71 controller (java-output.txt) and here on the core.
// The scenarios of the null paths the core throws on itself are compared with OpenJDK's message too, not only its class (V3-T6-F, docs/TESTING.md:160-162).
const exactMessages = new Set([
  'the property change listeners can be removed and a null property fails',
  'a price without a currency fails where Java reads the currency',
  'a door transformed while the edited x is null fails unboxing it',
  'a door transformed while the edited y is null fails unboxing it',
  'a door transformed while the edited elevation is null fails unboxing it',
  'a door transformed while the edited width is null fails unboxing it',
  'a door transformed while the edited depth is null fails unboxing it',
  'a door transformed while the edited height is null fails unboxing it',
  'a door transformed while the edited angle is null fails unboxing it',
  'a door transformed while the edited mirrored state is null fails unboxing it',
]);
const scenarios = readScenarios(fs.readFileSync(new URL('../../fixtures/home-furniture-controller/scenarios.txt', import.meta.url), 'utf8'));
for (const { name, commands } of scenarios) {
  test(`${name} (printed by OpenJDK 21)`, () => {
    const core = playScenario(page, commands)
      .map((line) => line.replace(/^(X java.util.ConcurrentModificationException): $/, '$1: null'));
    if (exactMessages.has(name)) {
      assert.deepEqual(core, javaSection(name, 'home-furniture-controller'));
    } else {
      assert.deepEqual(...withoutRuntimeNpeMessages(core, javaSection(name, 'home-furniture-controller')));
    }
  });
}

// The divergences: scenarios whose Java behaviour the core cannot have (docs/REFACTOR.md, V3-T6-2; V3-T6-3 is gone with big.js, L1-T6). java-divergences.txt is what OpenJDK 21 prints for divergences.txt; the
// core's lines are the same but for the one line each scenario names, which is asserted here, so that neither side can move unnoticed.
const divergences = readScenarios(fs.readFileSync(new URL('../../fixtures/home-furniture-controller/divergences.txt', import.meta.url), 'utf8'));
const javaDivergences = fs.readFileSync(new URL('../../fixtures/home-furniture-controller/java-divergences.txt', import.meta.url), 'utf8').split('\n');
const javaDivergence = (title) => {
  const start = javaDivergences.indexOf(`@ ${title}`);
  const end = javaDivergences.findIndex((line, i) => i > start && line.startsWith('@ '));
  return javaDivergences.slice(start + 1, end < 0 ? undefined : end).filter((line) => line !== '');
};
const DIVERGENCES = {
  // HFC:708 compares the two Float boxes with != first: two boxes of 0.5 are two objects (Java: unknown shininess), a number has no identity (the core: SHINY)
  'two pieces with equal shininess held in two boxes show an unknown shininess in Java': (java) => java.map((line) => (line === 'R null' ? "R 'SHINY'" : line)),
  // HFC:1089-1100: the Integer 200 of the view is another box than the one setAngle made (above 127 there is no cache): Java sets the radian angle from the degrees again
  'an angle in degrees above 127 typed again is another Integer box in Java, which sets the radian angle again': (java) => java.filter((line) => line !== 'M c ANGLE 3.49 3.4906585')
};
const SCALE_SCENARIO = 'a price of another scale is not the price in Java';
for (const { name, commands } of divergences.filter((scenario) => scenario.name !== SCALE_SCENARIO)) {
  test(`the divergence "${name}": the core prints Java's lines but one (printed by OpenJDK 21)`, () => {
    const core = playScenario(page, commands);
    const java = javaDivergence(name);
    assert.notDeepEqual(core, java);
    assert.deepEqual(core, DIVERGENCES[name](java));
  });
}

// HFC:966-967: BigDecimal.equals compares the scale, 12.5 and 12.50 differ. java.math.BigDecimal is our own, as Java's, so this scenario
// is no divergence any more: the core prints exactly the lines OpenJDK 21 printed (big.js kept no scale; L1-T6, defect 579)
test('a price of another scale is not the price, as in Java (HFC:966-967, printed by OpenJDK 21)', () => {
  const { commands } = divergences.find((scenario) => scenario.name === SCALE_SCENARIO);
  assert.deepEqual(playScenario(page, commands), javaDivergence(SCALE_SCENARIO));
});

// Item 6 (V3-T6-1): the sweeps of degrees-sweeps.txt (printed by OpenJDK 21) found the arrows no different from Math.toRadians and Math.toDegrees, and the core's bridges and degreesOf compute
// the values Java computes (the checksums are over every value).
test('the core computes the radians of 800001 whole degrees and the whole degrees of 4808601 floats near half degrees as Java does (HFC:1098, 1128; V3-T6-1)', () => {
  const lines = fs.readFileSync(new URL('../../fixtures/home-furniture-controller/degrees-sweeps.txt', import.meta.url), 'utf8').split('\n').filter((line) => !line.startsWith('#') && line !== '');
  const [radians, degrees, doubles] = lines;
  const pageMath = vm.runInContext('Math', page);
  const float = new Float32Array(1);
  const bits = new Int32Array(float.buffer);
  assert.match(radians, /^toRadians whole degrees from -400000 to 400000: 800001 values, differing from the arrow 0, checksum (-?\d+)$/);
  assert.match(degrees, /^toDegrees floats near half degrees, k from -4000 to 4000, 300 ulps either side: 4808601 values, differing from the arrow 0, checksum (-?\d+)$/);
  assert.match(doubles, /differing 528361$/);
  let radiansChecksum = 0;
  for (let n = -400000; n <= 400000; n++) {
    float[0] = Math.fround(pageMath.toRadians(n));
    radiansChecksum = (Math.imul(31, radiansChecksum) + bits[0]) | 0;
  }
  assert.equal(String(radiansChecksum), /checksum (-?\d+)$/.exec(radians)[1]);
  let degreesChecksum = 0;
  for (let k = -4000; k <= 4000; k++) {
    float[0] = Math.fround((k + 0.5) * Math.PI / 180);
    const first = float[0];
    const firstBits = bits[0];
    for (let d = -300; d <= 300; d++) {
      bits[0] = firstBits + (first < 0 ? -d : d);
      degreesChecksum = (Math.imul(31, degreesChecksum) + HomeFurnitureController.degreesOf(float[0])) | 0;
    }
  }
  assert.equal(String(degreesChecksum), /checksum (-?\d+)$/.exec(degrees)[1]);
});

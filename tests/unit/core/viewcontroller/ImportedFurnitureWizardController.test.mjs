// Unit tests of the core's furniture import wizard (sh3djs/src/core/viewcontroller/ImportedFurnitureWizardController.ts): importing a
// door or window builds the catalog piece the Java built.
// Expected values: the Java at bb90e71, `git show bb90e71:sh3d/src/com/eteks/sweethome3d/<path>`:
//   IFWC = viewcontroller/ImportedFurnitureWizardController.java, CDW = model/CatalogDoorOrWindow.java,
//   CPF = model/CatalogPieceOfFurniture.java.
// The Java chain of the piece finish() builds for a door or window (IFWC:196-201): the 20-argument CatalogDoorOrWindow constructor
// (CDW:706-722), whose super call (CDW:712-713) is the 18-argument modifiable CatalogPieceOfFurniture constructor (CPF:768-776),
// which calls the private all-values constructor (CPF:778-849).
//
// Loads LengthUnit.js and UserPreferences.js after the core (loadCore's application option; UserPreferences.js needs LengthUnit.js,
// which the page loads before it): the controller's preferences must be an instance of
// UserPreferences (the constructor's overload test). TestPreferences is a subclass, as the application's own preferences are; it answers
// every localized string with its key (the resource bundles are loaded over the network by the application's subclasses). No
// browser stub is used: Locales.setDefault, the bridge of sh3djs/src/bridges/Locales.ts, gives the preferences their language without navigator.
// The view factory and the steps view are test doubles: finish() takes the icon from the steps view (IFWC:726-728).
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore, pageArray, plain } from '../../support/core.mjs';
import { contentManager, recordingViewFactory, testPreferences, undoRecorder } from '../../support/controller-doubles.mjs';
import { javaSection, tracer, withoutRuntimeNpeMessages } from '../../support/wizard-trace.mjs';

const page = loadCore({ application: ['UserPreferences.js'] });
const { ImportedFurnitureWizardController, CatalogDoorOrWindow, FurnitureCatalog, FurnitureCategory, PieceOfFurniture, URLContent } = page;
const { CatalogPieceOfFurniture, FurnitureController, Home, HomePieceOfFurniture } = page;
page.Locales.setDefault('en');
const PageTypeError = vm.runInContext('TypeError', page); // the page's TypeError (its own realm): Java's NullPointerException

class TestPreferences extends page.UserPreferences {
  getLocalizedString(_resourceClass, resourceKey) {
    return resourceKey;
  }
}

const icon = new URLContent('test://door-icon.png');
const model = new URLContent('test://door.obj');

class TestViewFactory {
  createImportedFurnitureWizardStepsView(piece, modelName, importHomePiece, preferences, controller) {
    this.stepsViewArguments = { piece, modelName, importHomePiece, preferences, controller };
    return { getIcon: () => icon };
  }
}
// The controller's overload test looks for the ViewFactory interface on the constructor, as JSweet marks implementations
TestViewFactory.__interfaces = ['com.eteks.sweethome3d.viewcontroller.ViewFactory'];

// A rotation that is not the identity, so that the piece's copy of it can be told from the default
const ROTATION = [[0, 0, 1], [0, 1, 0], [-1, 0, 0]];

/** Runs the wizard through its four steps for a door or window, as the user does, and finishes it. */
function importDoorOrWindow() {
  const preferences = new TestPreferences();
  const catalog = new FurnitureCatalog();
  preferences.setFurnitureCatalog(catalog);
  const viewFactory = new TestViewFactory();
  const controller = new ImportedFurnitureWizardController(null, null, null, preferences, null, viewFactory, null, null);
  // Step MODEL
  controller.setModel(model);
  controller.setModelSize(123456);
  controller.goToNextStep();
  // Step ROTATION
  controller.setModelRotation(pageArray(page, ROTATION));
  controller.setBackFaceShown(true);
  controller.setEdgeColorMaterialHidden(true);
  controller.goToNextStep();
  // Step ATTRIBUTES
  const category = new FurnitureCategory('Doors and windows');
  controller.setName('Garden door');
  controller.setCreator('AInvest');
  controller.setCategory(category);
  controller.setDoorOrWindow(true);
  controller.setWidth(91.5);
  controller.setDepth(12.5);
  controller.setHeight(208);
  controller.setElevation(2);
  controller.setColor(0x804020);
  controller.setProportional(false);
  controller.goToNextStep();
  // Step ICON
  controller.setIconYaw(0.75);
  controller.setIconPitch(-0.25);
  controller.setIconScale(1.5);
  const before = Date.now();
  controller.finish();
  const after = Date.now();
  return { controller, catalog, category, viewFactory, before, after };
}

test('finishing the import of a door or window does not throw (it called an erased 20-argument constructor)', () => {
  assert.doesNotThrow(importDoorOrWindow);
});

test('the wizard went through its four steps to the icon step', () => {
  const { controller, viewFactory } = importDoorOrWindow();
  // IFWC: ICON is the last of Step's values, and the steps view was asked for with no edited piece and no home (IFWC:347-353)
  assert.equal(controller.getStep(), ImportedFurnitureWizardController.Step.ICON);
  assert.equal(viewFactory.stepsViewArguments.piece, null);
  assert.equal(viewFactory.stepsViewArguments.importHomePiece, false);
  assert.equal(viewFactory.stepsViewArguments.controller, controller);
});

test('the door or window is added to the chosen category of the catalog', () => {
  const { catalog, category } = importDoorOrWindow();
  // IFWC:219-222: catalog.add(this.category, newPiece)
  assert.equal(catalog.getCategories().length, 1);
  const pieces = catalog.getCategories()[0].getFurniture();
  assert.equal(pieces.length, 1);
  assert.equal(pieces[0] instanceof CatalogDoorOrWindow, true);
  assert.equal(pieces[0].getCategory(), catalog.getCategories()[0]);
  assert.equal(catalog.getCategories()[0].getName(), category.getName());
});

test('the piece holds the values the wizard passed (IFWC:197-201)', () => {
  const { catalog } = importDoorOrWindow();
  const piece = catalog.getCategories()[0].getFurniture()[0];
  // CPF:792-816, private constructor: name, icon, model, size, elevation, movable, color and creator stored as given
  assert.equal(piece.getName(), 'Garden door');
  assert.equal(piece.getIcon(), icon);
  assert.equal(piece.getModel(), model);
  assert.equal(piece.getWidth(), 91.5);
  assert.equal(piece.getDepth(), 12.5);
  assert.equal(piece.getHeight(), 208);
  assert.equal(piece.getElevation(), 2);
  // IFWC:652-661: setDoorOrWindow(true) made the piece not movable
  assert.equal(piece.isMovable(), false);
  assert.equal(piece.getColor(), 0x804020);
  assert.equal(piece.getCreator(), 'AInvest');
  // CPF:834-838: a copy of the rotation
  assert.deepEqual(plain(piece.getModelRotation()), ROTATION);
  // IFWC:194-195: SHOW_BACK_FACE | HIDE_EDGE_COLOR_MATERIAL; CPF:839-840, 1047-1049
  assert.equal(piece.getModelFlags(), PieceOfFurniture.SHOW_BACK_FACE | PieceOfFurniture.HIDE_EDGE_COLOR_MATERIAL);
  assert.equal(piece.isBackFaceShown(), true);
  assert.equal(piece.getModelSize(), 123456);
  // CPF:844-847
  assert.equal(piece.getIconYaw(), 0.75);
  assert.equal(piece.getIconPitch(), -0.25);
  assert.equal(piece.getIconScale(), 1.5);
  assert.equal(piece.isProportional(), false);
});

test('the door or window values are the 20-argument constructor\'s (CDW:714-721)', () => {
  const { catalog } = importDoorOrWindow();
  const piece = catalog.getCategories()[0].getFurniture()[0];
  // IFWC:199: wallThickness 1, wallDistance 0, new Sash [0]
  assert.equal(piece.getWallThickness(), 1);
  assert.equal(piece.getWallDistance(), 0);
  assert.deepEqual(plain(piece.getSashes()), []);
  // CDW:716-717, 721
  assert.equal(piece.isWallCutOutOnBothSides(), true);
  assert.equal(piece.isWidthDepthDeformable(), true);
  assert.equal(piece.getCutOutShape(), null);
  // CDW:781-783 and 789-791: always a door or window, never horizontally rotatable
  assert.equal(piece.isDoorOrWindow(), true);
  assert.equal(piece.isHorizontallyRotatable(), false);
});

test('the defaults of the modifiable piece constructor (CPF:773-775) are kept', () => {
  const { catalog, before, after } = importDoorOrWindow();
  const piece = catalog.getCategories()[0].getFurniture()[0];
  // CPF:773: id, description, information and license null, no tags, created now, no grade, no plan icon
  assert.equal(piece.getId(), null);
  assert.equal(piece.getDescription(), null);
  assert.equal(piece.getInformation(), null);
  assert.equal(piece.getLicense(), null);
  assert.deepEqual(plain(piece.getTags()), []);
  assert.equal(piece.getCreationDate() >= before && piece.getCreationDate() <= after, true);
  assert.equal(piece.getGrade(), null);
  assert.equal(piece.getPlanIcon(), null);
  // CPF:773: dropOnTopElevation 1f
  assert.equal(piece.getDropOnTopElevation(), 1);
  // CPF:774: staircaseCutOutShape null (CDW:712), resizable, deformable and texturable true, no price, VAT or currency
  assert.equal(piece.getStaircaseCutOutShape(), null);
  assert.equal(piece.isResizable(), true);
  assert.equal(piece.isDeformable(), true);
  assert.equal(piece.isTexturable(), true);
  assert.equal(piece.getPrice(), null);
  assert.equal(piece.getValueAddedTaxPercentage(), null);
  assert.equal(piece.getCurrency(), null);
  // CPF:775, 818-820: no properties nor contents, an empty map
  assert.deepEqual(plain(piece.getPropertyNames().toArray()), []);
  // CPF:775, 848: modifiable, so that the imported piece can be modified and deleted from the catalog
  assert.equal(piece.isModifiable(), true);
});

// The public constructors (IFWC:102-153), each reaching the private one (IFWC:158-186) with the others null. IFWC = the Java file
// ImportedFurnitureWizardController.java at bb90e71; the steps view receives piece, model name, home != null (IFWC:350-351).
const constructorShapes = [
  ['ImportedFurnitureWizardController(UserPreferences, ViewFactory, ContentManager)', 'IFWC:102-106',
    (c) => new ImportedFurnitureWizardController(c.preferences, c.factory, c.manager), { piece: null, modelName: null, withHome: false }],
  ['ImportedFurnitureWizardController(String, UserPreferences, ViewFactory, ContentManager)', 'IFWC:112-117',
    (c) => new ImportedFurnitureWizardController('door.obj', c.preferences, c.factory, c.manager), { piece: null, modelName: 'door.obj', withHome: false }],
  ['ImportedFurnitureWizardController(CatalogPieceOfFurniture, UserPreferences, ViewFactory, ContentManager)', 'IFWC:122-127',
    (c) => new ImportedFurnitureWizardController(c.piece, c.preferences, c.factory, c.manager), { piece: 'piece', modelName: null, withHome: false }],
  ['ImportedFurnitureWizardController(Home, UserPreferences, FurnitureController, ViewFactory, ContentManager, UndoableEditSupport)', 'IFWC:132-139',
    (c) => new ImportedFurnitureWizardController(c.home, c.preferences, c.furnitureController, c.factory, c.manager, c.undo), { piece: null, modelName: null, withHome: true }],
  ['ImportedFurnitureWizardController(Home, String, UserPreferences, FurnitureController, ViewFactory, ContentManager, UndoableEditSupport)', 'IFWC:145-153',
    (c) => new ImportedFurnitureWizardController(c.home, 'door.obj', c.preferences, c.furnitureController, c.factory, c.manager, c.undo),
    { piece: null, modelName: 'door.obj', withHome: true }],
];
for (const [name, cite, make, expected] of constructorShapes) {
  test(`${name} keeps what it is given, titles the wizard and enters the model step (${cite}, 158-186)`, () => {
    const preferences = testPreferences(page);
    preferences.setUnit(page.LengthUnit.CENTIMETER);
    const factory = recordingViewFactory({ createImportedFurnitureWizardStepsView: () => ({ getIcon: () => icon }) }); // finish() reads the icon (IFWC:726-728)
    const home = new page.Home();
    const undo = undoRecorder(page);
    const manager = contentManager();
    const piece = new page.CatalogPieceOfFurniture('Chair', null, null, 40, 40, 90, 0, true, null, null, null, 0, null, null, 0, 0, 1, false);
    const furnitureController = new page.FurnitureController(home, preferences, factory, manager, undo);
    const controller = make({ preferences, factory, manager, piece, home, undo, furnitureController });
    // IFWC:176-179: "modify" only with a piece to modify
    assert.equal(controller.getTitle(), expected.piece === 'piece' ? 'modifyFurnitureWizard.title' : 'importFurnitureWizard.title');
    assert.equal(controller.getStep(), page.ImportedFurnitureWizardController.Step.MODEL); // IFWC:185 and the model step's enter
    assert.deepEqual([controller.isBackStepEnabled(), controller.isNextStepEnabled(), controller.isLastStep()], [false, false, false]);
    const stepsViews = factory.calls.filter((call) => call[0] === 'createImportedFurnitureWizardStepsView');
    assert.equal(stepsViews.length, 1);
    assert.equal(stepsViews[0][1], expected.piece === 'piece' ? piece : null);
    assert.equal(stepsViews[0][2], expected.modelName);
    assert.equal(stepsViews[0][3], expected.withHome); // IFWC:351: this.home != null
    assert.equal(stepsViews[0][4], preferences);
    assert.equal(stepsViews[0][5], controller);
    // the home, when there is one, receives the finished piece (IFWC:210-213): the home, the controller and the undo support were kept
    if (expected.withHome) {
      controller.setName('Chair');
      controller.setModel(new URLContent('test://chair.obj'));
      controller.finish();
      assert.equal(home.getFurniture().length, 1);
      assert.equal(undo.edits.length, 1);
    } else {
      assert.equal(controller.home, null);
    }
  });
}

test('ImportedFurnitureWizardController.ImportedFurnitureWizardStepState() enters its step, shows the steps view and the wizard icon (IFWC:817-836)', () => {
  const preferences = testPreferences(page);
  const factory = recordingViewFactory();
  const controller = new ImportedFurnitureWizardController(preferences, factory, contentManager());
  const { Step, ImportedFurnitureWizardStepState } = ImportedFurnitureWizardController;
  class IconLike extends ImportedFurnitureWizardStepState {
    getStep() { return Step.ICON; }
  }
  const state = new IconLike(controller);
  state.enter(); // IFWC:823-825
  assert.equal(controller.getStep(), Step.ICON);
  assert.equal(state.getView(), controller.getStepsView()); // IFWC:828-830
  assert.equal(state.getIcon(), 'resources/importedFurnitureWizard.png'); // IFWC:818, 833-835
});

/** A controller of the catalogue (no home) on its attributes step, its model set, for the defect tests below. */
function attributesStep() {
  const preferences = testPreferences(page);
  preferences.setFurnitureCatalog(new FurnitureCatalog());
  const controller = new ImportedFurnitureWizardController(preferences, new TestViewFactory(), null);
  controller.setModel(model);
  controller.goToNextStep();
  controller.goToNextStep();
  return controller;
}

test('ImportedFurnitureWizardController\'s float setters take the float of the numbers they are given (IFWC:530-786; defect 308)', () => {
  const controller = attributesStep();
  const events = [];
  for (const name of ['WIDTH', 'DEPTH', 'HEIGHT', 'ELEVATION', 'ICON_YAW', 'ICON_PITCH', 'ICON_SCALE']) {
    controller.addPropertyChangeListener(name, (ev) => events.push([ev.getPropertyName(), ev.getNewValue()]));
  }
  // Printed by OpenJDK 21 on bb90e71 (tests/unit/fixtures/wizard/java-output.txt, "@ IFWC drive" and "@ IFWC floats"): each setter holds
  // and fires the float, 50.3, 40.1, 90.7, 0.1, 3.1415927, -0.2 and 2.2, read back here with Math.fround
  controller.setWidth(50.3);
  controller.setDepth(40.1);
  controller.setHeight(90.7);
  controller.setElevation(0.1);
  controller.setIconYaw(3.14159265);
  controller.setIconPitch(-0.2);
  controller.setIconScale(2.2);
  const f = Math.fround;
  assert.deepEqual([controller.getWidth(), controller.getDepth(), controller.getHeight(), controller.getElevation(), controller.getIconYaw(),
    controller.getIconPitch(), controller.getIconScale()], [f(50.3), f(40.1), f(90.7), f(0.1), f(3.14159265), f(-0.2), f(2.2)]);
  assert.deepEqual(events, [['WIDTH', f(50.3)], ['DEPTH', f(40.1)], ['HEIGHT', f(90.7)], ['ELEVATION', f(0.1)], ['ICON_YAW', f(3.14159265)],
    ['ICON_PITCH', f(-0.2)], ['ICON_SCALE', f(2.2)]]);
  assert.equal(page.Floats.toString(controller.getIconYaw()), '3.1415927');
});

test('ImportedFurnitureWizardController.setModelRotation(float [][]) holds and fires the floats of a double array, and keeps an array of floats by reference (IFWC:90, 451-456; ruling V1-FR-2; defect 339)', () => {
  const controller = new ImportedFurnitureWizardController(null, null, null, new TestPreferences(), null, new TestViewFactory(), null, null);
  const events = [];
  controller.addPropertyChangeListener('MODEL_ROTATION', (ev) => events.push([ev.getOldValue(), ev.getNewValue()]));
  const start = controller.getModelRotation();
  // IFWC:90 `private float [][] modelRotation`: Java's field cannot hold the double 0.1, its caller's array holds 0.1f
  const doubles = [[0.1, 0, 0], [0, 1, 0], [0, 0, 94.4]];
  controller.setModelRotation(doubles);
  const held = controller.getModelRotation();
  assert.deepEqual(held, [[Math.fround(0.1), 0, 0], [0, 1, 0], [0, 0, Math.fround(94.4)]]);
  assert.notEqual(held, doubles); // a rounded copy (ruling V1-T7-1): the caller's array is left as it is
  assert.deepEqual(doubles, [[0.1, 0, 0], [0, 1, 0], [0, 0, 94.4]]);
  // IFWC:452 compares the arrays by reference: the held array again fires nothing; an array of floats is kept (IFWC:454) and fired
  controller.setModelRotation(held);
  const floats = [[Math.fround(0.1), 0, -0], [0, 1, 0], [0, 0, Math.fround(94.4)]];
  controller.setModelRotation(floats);
  assert.equal(controller.getModelRotation(), floats);
  controller.setModelRotation(null);
  assert.equal(controller.getModelRotation(), null);
  assert.equal(events.length, 3);
  assert.deepEqual(events.map(([oldValue, newValue]) => [oldValue === start, newValue]), [[true, held], [false, floats], [false, null]]);
  assert.ok(events[0][1] === held && events[1][0] === held && events[1][1] === floats && events[2][0] === floats);
});

test('ImportedFurnitureWizardController\'s sizes are at least Java\'s float 0.001 (IFWC:538, 567, 596; defect 309)', () => {
  const controller = attributesStep();
  // Printed by OpenJDK 21 on bb90e71 ("@ IFWC floats"): setWidth(0.0005f) holds Math.max(0.0005f, 0.001f), the float 0.001
  controller.setWidth(0.0005);
  controller.setDepth(0);
  controller.setHeight(-3);
  assert.deepEqual([controller.getWidth(), controller.getDepth(), controller.getHeight()], [Math.fround(0.001), Math.fround(0.001), Math.fround(0.001)]);
});

test('ImportedFurnitureWizardController\'s attributes step keeps the proportions with a float quotient and float products (IFWC:904-951; defect 310)', () => {
  const controller = attributesStep();
  controller.setWidth(7);
  controller.setDepth(3);
  controller.setHeight(11);
  controller.setProportional(true);
  // Printed by OpenJDK 21 on bb90e71 ("@ IFWC ratio"): the ratio 0.13f / 7f is a float, and so are the products 3f and 11f times it:
  // DEPTH 3.0 -> 0.05571428 and HEIGHT 11.0 -> 0.2042857 (a double quotient gives 0.055714283 and 0.20428571)
  controller.setWidth(0.13);
  assert.deepEqual([controller.getDepth(), controller.getHeight()].map(page.Floats.toString), ['0.05571428', '0.2042857']);
  assert.deepEqual([controller.getDepth(), controller.getHeight()], [Math.fround(0.05571428), Math.fround(0.2042857)]);
});

// The scenarios of the Java program of tests/unit/fixtures/wizard/java-output.txt ("@ IFWC ..." sections), played on the core: the
// same calls, the same trace (tests/unit/support/wizard-trace.mjs), compared line by line with what OpenJDK 21 printed on bb90e71.
const { Step } = ImportedFurnitureWizardController;
const FU_KINDS = {
  BACK_STEP_ENABLED: 'value', NEXT_STEP_ENABLED: 'value', LAST_STEP: 'value', STEP_VIEW: 'value', STEP_ICON: 'value', TITLE: 'value',
  RESIZABLE: 'value', STEP: Step, NAME: 'value', CREATOR: 'value', MODEL: 'value', WIDTH: 'float', DEPTH: 'float', HEIGHT: 'float',
  ELEVATION: 'float', MOVABLE: 'value', DOOR_OR_WINDOW: 'value', COLOR: 'value', CATEGORY: 'value', BACK_FACE_SHOWN: 'value',
  EDGE_COLOR_MATERIAL_HIDDEN: 'value', MODEL_SIZE: 'value', MODEL_ROTATION: 'floats', STAIRCASE_CUT_OUT_SHAPE: 'value',
  ICON_YAW: 'float', ICON_PITCH: 'float', ICON_SCALE: 'float', PROPORTIONAL: 'value',
};

function fuState(t, c) {
  return `S step=${Step[c.getStep()]} ${t.buttons(c)} model=${t.value(c.getModel())} name=${t.value(c.getName())}`
    + ` creator=${t.value(c.getCreator())} size=${[c.getWidth(), c.getDepth(), c.getHeight()].map(t.float).join(',')}`
    + ` elevation=${t.float(c.getElevation())} movable=${c.isMovable()} door=${c.isDoorOrWindow()}`
    + ` staircase=${t.value(c.getStaircaseCutOutShape())} color=${t.value(c.getColor())} category=${t.value(c.getCategory())}`
    + ` modelSize=${c.getModelSize()} rotation=${t.floats(c.getModelRotation())} edgeHidden=${c.isEdgeColorMaterialHidden()}`
    + ` backFace=${c.isBackFaceShown()} icon=${[c.getIconYaw(), c.getIconPitch(), c.getIconScale()].map(t.float).join(',')}`
    + ` proportional=${c.isProportional()} valid=${c.isPieceOfFurnitureNameValid()}`;
}

function piece(t, p) {
  let s = `${p.constructor.name}(${t.value(p.getName())} icon=${t.value(p.getIcon())} model=${t.value(p.getModel())}`
    + ` size=${[p.getWidth(), p.getDepth(), p.getHeight()].map(t.float).join(',')} elevation=${t.float(p.getElevation())}`
    + ` movable=${p.isMovable()} door=${p.isDoorOrWindow()} staircase=${t.value(p.getStaircaseCutOutShape())}`
    + ` color=${t.value(p.getColor())} rotation=${t.floats(p.getModelRotation())} flags=${p.getModelFlags()}`
    + ` modelSize=${t.value(p.getModelSize())} creator=${t.value(p.getCreator())}`;
  if (p instanceof CatalogPieceOfFurniture) {
    s += ` iconAngles=${[p.getIconYaw(), p.getIconPitch(), p.getIconScale()].map(t.float).join(',')} proportional=${p.isProportional()}`
      + ` modifiable=${p.isModifiable()}`;
  }
  if (typeof p.getWallThickness === 'function') {
    s += ` wallThickness=${t.float(p.getWallThickness())} wallDistance=${t.float(p.getWallDistance())} sashes=${p.getSashes().length}`;
  }
  return `${s})`;
}

function fuHome(t, home) {
  return `H locked=${home.isBasePlanLocked()} allLevels=${home.isAllLevelsSelection()} selected=[`
    + `${home.getSelectedItems().map((item) => `${typeof item.getName === 'function' ? t.value(item.getName()) : t.value(item)};`).join('')}]`
    + ` furniture=${home.getFurniture().map((p) => ` ${piece(t, p)}`).join('')}`;
}

function fuCatalog(t, catalog) {
  return ['C', ...catalog.getCategories().map((category) => [`${category.getName()}:`,
    ...category.getFurniture().map((p) => piece(t, p))].join(' '))].join(' ');
}

function listenFurniture(t, c) {
  t.listenAll(c, FU_KINDS);
  return c;
}

/** The objects of the Java program's furniture scenarios: its contents, factory, preferences, home and controllers. */
function furnitureSetUp(t) {
  const m = t.label(new URLContent('file:/m.obj'), 'm.obj');
  const m2 = t.label(new URLContent('file:/m2.obj'), 'm2.obj');
  const icon = t.label(new URLContent('file:/icon.png'), 'icon.png');
  const factory = t.factory(icon);
  const preferences = testPreferences(page);
  preferences.setFurnitureCatalog(new FurnitureCatalog());
  const chair = t.label(new CatalogPieceOfFurniture('Chair', icon, m, 40, 45, 90, 0, true, null, null,
    pageArray(page, [[1, 0, 0], [0, 1, 0], [0, 0, 1]]), false, null, null, 0, true), 'chair');
  const home = new Home();
  const furnitureController = new FurnitureController(home, preferences, factory);
  const support = t.undoSupport();
  return { m, m2, icon, factory, preferences, chair, home, furnitureController, support };
}

test('ImportedFurnitureWizardController\'s five constructors, given a home, a piece, a name or null, title the wizard and make the steps view as Java does (IFWC:99-186; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const { factory, preferences, chair, home, furnitureController, support } = furnitureSetUp(t);
  t.line(fuState(t, new ImportedFurnitureWizardController(preferences, factory, null)));
  t.line(fuState(t, new ImportedFurnitureWizardController('chair.obj', preferences, factory, null)));
  t.line(fuState(t, new ImportedFurnitureWizardController(chair, preferences, factory, null)));
  // a null String and a null CatalogPieceOfFurniture: both give the private constructor nulls (IFWC:116, 126)
  t.line(fuState(t, new ImportedFurnitureWizardController(null, preferences, factory, null)));
  t.line(fuState(t, new ImportedFurnitureWizardController(null, preferences, factory, null)));
  t.line(fuState(t, new ImportedFurnitureWizardController(home, preferences, furnitureController, factory, null, support)));
  t.line(fuState(t, new ImportedFurnitureWizardController(home, 'table.obj', preferences, furnitureController, factory, null, support)));
  t.line(fuState(t, new ImportedFurnitureWizardController(null, preferences, furnitureController, factory, null, support)));
  t.line(fuState(t, new ImportedFurnitureWizardController(home, null, preferences, null, factory, null, null)));
  assert.deepEqual(t.lines, javaSection('IFWC constructors'));
});

test('ImportedFurnitureWizardController driven back and forth keeps Java\'s steps, buttons and floats, and finish() adds one piece to the home and the catalogue with one undoable edit (IFWC:158-1020, WC:245-260; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const { m, m2, factory, preferences, chair, home, furnitureController, support } = furnitureSetUp(t);
  const existing = new HomePieceOfFurniture(chair);
  home.addPieceOfFurniture(existing);
  home.setSelectedItems([existing]);
  home.setBasePlanLocked(true);
  home.setAllLevelsSelection(true);
  const seats = t.label(new FurnitureCategory('Seats'), 'seats');
  const catalog = preferences.getFurnitureCatalog();
  const c = listenFurniture(t, new ImportedFurnitureWizardController(home, preferences, furnitureController, factory, null, support));
  t.line(fuState(t, c));
  t.act('setModel m', () => c.setModel(m)); t.line(fuState(t, c));
  t.act('setModel null', () => c.setModel(null)); t.line(fuState(t, c));
  t.act('setModel m', () => c.setModel(m));
  t.act('goToNextStep', () => c.goToNextStep()); t.line(fuState(t, c));
  t.act('setModel null', () => c.setModel(null)); t.line(fuState(t, c));
  t.act('goBackToPreviousStep', () => c.goBackToPreviousStep()); t.line(fuState(t, c));
  t.act('setModel m2', () => c.setModel(m2)); t.line(fuState(t, c));
  t.act('goToNextStep', () => c.goToNextStep());
  t.act('goToNextStep', () => c.goToNextStep()); t.line(fuState(t, c));
  t.act('setName Chair', () => c.setName('Chair')); t.line(fuState(t, c));
  t.act('setWidth 50.3', () => c.setWidth(50.3));
  t.act('setDepth 40.1', () => c.setDepth(40.1));
  t.act('setHeight 90.7', () => c.setHeight(90.7)); t.line(fuState(t, c));
  t.act('setProportional true', () => c.setProportional(true));
  t.act('setWidth 100.6', () => c.setWidth(100.6)); t.line(fuState(t, c));
  t.act('setDepth 0', () => c.setDepth(0)); t.line(fuState(t, c));
  t.act('setHeight -3', () => c.setHeight(-3)); t.line(fuState(t, c));
  t.act('setWidth 33.3', () => c.setWidth(33.3)); t.line(fuState(t, c));
  t.act('setDepth 12.345', () => c.setDepth(12.345)); t.line(fuState(t, c));
  t.act('setProportional false', () => c.setProportional(false));
  t.act('setWidth 60', () => c.setWidth(60)); t.line(fuState(t, c));
  t.act('setElevation 10.5', () => c.setElevation(10.5));
  t.act('setMovable true', () => c.setMovable(true));
  t.act('setDoorOrWindow true', () => c.setDoorOrWindow(true)); t.line(fuState(t, c));
  t.act('setStaircaseCutOutShape M0,0 L1,1', () => c.setStaircaseCutOutShape('M0,0 L1,1')); t.line(fuState(t, c));
  t.act('setStaircaseCutOutShape null', () => c.setStaircaseCutOutShape(null));
  t.act('setMovable true', () => c.setMovable(true));
  t.act('setColor 16711680', () => c.setColor(16711680));
  t.act('setColor 16711680 again', () => c.setColor(16711680));
  t.act('setCategory seats', () => c.setCategory(seats));
  t.act('setCreator me', () => c.setCreator('me'));
  t.act('setModelSize 123456789012', () => c.setModelSize(123456789012));
  t.act('setModelRotation', () => c.setModelRotation(pageArray(page, [[1, 0, 0], [0, 0, 1], [0, -1, 0]])));
  t.act('setEdgeColorMaterialHidden true', () => c.setEdgeColorMaterialHidden(true));
  t.act('setBackFaceShown true', () => c.setBackFaceShown(true)); t.line(fuState(t, c));
  t.act('goToNextStep', () => c.goToNextStep()); t.line(fuState(t, c));
  t.act('setIconYaw 0.3', () => c.setIconYaw(0.3));
  t.act('setIconPitch -0.2', () => c.setIconPitch(-0.2));
  t.act('setIconScale 1.1', () => c.setIconScale(1.1));
  t.act('goBackToPreviousStep', () => c.goBackToPreviousStep()); t.line(fuState(t, c));
  t.act('setName empty', () => c.setName('')); t.line(fuState(t, c));
  t.act('setName Chair', () => c.setName('Chair'));
  t.act('goToNextStep', () => c.goToNextStep()); t.line(fuState(t, c));
  t.line(fuHome(t, home));
  t.act('finish', () => c.finish()); t.line(fuHome(t, home)); t.line(fuCatalog(t, catalog));
  t.act('undo', () => support.edits[0].undo()); t.line(fuHome(t, home));
  t.act('redo', () => support.edits[0].redo()); t.line(fuHome(t, home));
  t.act('undo again', () => support.edits[0].undo()); t.line(fuHome(t, home));
  assert.deepEqual(t.lines, javaSection('IFWC drive'));

  // "@ IFWC catalog": a door or window, without then with a category, then modified; a home piece without undo support
  t.lines.length = 0;
  const d = listenFurniture(t, new ImportedFurnitureWizardController(preferences, factory, null));
  t.act('setModel m', () => d.setModel(m));
  t.act('setName Door', () => d.setName('Door'));
  t.act('setDoorOrWindow true', () => d.setDoorOrWindow(true));
  t.act('setWidth 91.5', () => d.setWidth(91.5));
  t.act('finish without category', () => d.finish()); t.line(fuCatalog(t, catalog));
  const doors = t.label(new FurnitureCategory('Doors'), 'doors');
  t.act('setCategory doors', () => d.setCategory(doors));
  t.act('finish', () => d.finish()); t.line(fuCatalog(t, catalog));
  const door = t.label(catalog.getCategories().find((category) => category.getName() === 'Doors').getFurniture()[0], 'door');
  const e = listenFurniture(t, new ImportedFurnitureWizardController(door, preferences, factory, null));
  t.line(fuState(t, e));
  t.act('setName Door 2', () => e.setName('Door 2'));
  t.act('setModel m2', () => e.setModel(m2));
  t.act('setCategory seats', () => e.setCategory(seats));
  t.act('finish', () => e.finish()); t.line(fuCatalog(t, catalog));
  const g = listenFurniture(t, new ImportedFurnitureWizardController(home, preferences, furnitureController, factory, null, null));
  t.act('setName Lamp', () => g.setName('Lamp'));
  t.act('finish without undo support', () => g.finish()); t.line(fuHome(t, home));
  assert.deepEqual(t.lines, javaSection('IFWC catalog'));
});

test('ImportedFurnitureWizardController holds its sizes, elevation and icon angles as Java\'s floats, at least 0.001 and in proportion in floats (IFWC:520-803, 903-951; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const { m, factory, preferences } = furnitureSetUp(t);
  const f = listenFurniture(t, new ImportedFurnitureWizardController(preferences, factory, null));
  t.act('setWidth 0', () => f.setWidth(0));
  t.act('setWidth -0', () => f.setWidth(-0));
  t.act('setWidth 0.0005', () => f.setWidth(0.0005));
  t.act('setWidth NaN', () => f.setWidth(NaN));
  t.act('setWidth NaN again', () => f.setWidth(NaN));
  t.act('setDepth 1e-40', () => f.setDepth(1e-40));
  t.act('setHeight Infinity', () => f.setHeight(Infinity));
  t.act('setElevation -0', () => f.setElevation(-0));
  t.act('setElevation 0.1', () => f.setElevation(0.1));
  t.act('setIconYaw 3.14159265', () => f.setIconYaw(3.14159265));
  t.act('setIconPitch NaN', () => f.setIconPitch(NaN));
  t.act('setIconScale 2.2', () => f.setIconScale(2.2));
  t.line(fuState(t, f));
  t.act('setModel m', () => f.setModel(m));
  t.act('goToNextStep', () => f.goToNextStep());
  t.act('goToNextStep', () => f.goToNextStep());
  t.act('setWidth 7', () => f.setWidth(7));
  t.act('setDepth 3', () => f.setDepth(3));
  t.act('setHeight 11', () => f.setHeight(11));
  t.act('setProportional true', () => f.setProportional(true));
  t.act('setWidth 9.9', () => f.setWidth(9.9)); t.line(fuState(t, f));
  t.act('setHeight 0.0001', () => f.setHeight(0.0001)); t.line(fuState(t, f));
  t.act('setDepth 0.4', () => f.setDepth(0.4)); t.line(fuState(t, f));
  t.act('setWidth NaN', () => f.setWidth(NaN)); t.line(fuState(t, f));
  t.act('setWidth 5', () => f.setWidth(5)); t.line(fuState(t, f));
  t.act('goToNextStep', () => f.goToNextStep());
  t.act('setWidth 10', () => f.setWidth(10)); t.line(fuState(t, f));
  assert.deepEqual(t.lines, javaSection('IFWC floats'));
});

test('ImportedFurnitureWizardController\'s constructors given null arguments: Java\'s NullPointerException for a null preferences or view factory, a wizard for the others (IFWC:99-186; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const { factory, preferences, chair, home, furnitureController, support } = furnitureSetUp(t);
  const manager = t.label(contentManager(), 'manager');
  t.act('3: null preferences', () => new ImportedFurnitureWizardController(null, factory, manager));
  t.act('3: null view factory', () => new ImportedFurnitureWizardController(preferences, null, manager));
  t.act('4 String: null preferences', () => new ImportedFurnitureWizardController('x', null, factory, manager));
  t.act('4 String: null view factory', () => new ImportedFurnitureWizardController('x', preferences, null, manager));
  t.act('4 String: null content manager', () => t.line(fuState(t, new ImportedFurnitureWizardController('x', preferences, factory, null))));
  t.act('4 piece: null preferences', () => new ImportedFurnitureWizardController(chair, null, factory, manager));
  t.act('4 piece: null view factory', () => new ImportedFurnitureWizardController(chair, preferences, null, manager));
  t.act('4 piece: all null', () => new ImportedFurnitureWizardController(chair, null, null, null));
  t.act('4 piece: a content manager only', () => new ImportedFurnitureWizardController(chair, null, null, manager));
  t.act('6: null preferences', () => new ImportedFurnitureWizardController(home, null, furnitureController, factory, manager, support));
  t.act('6: null furniture controller', () => t.line(fuState(t, new ImportedFurnitureWizardController(home, preferences, null, factory, manager, support))));
  t.act('6: null view factory', () => new ImportedFurnitureWizardController(home, preferences, furnitureController, null, manager, support));
  t.act('6: all null', () => new ImportedFurnitureWizardController(null, null, null, null, null, null));
  t.act('6: a support only', () => new ImportedFurnitureWizardController(null, null, null, null, null, support));
  t.act('7: null name and preferences', () => new ImportedFurnitureWizardController(home, null, null, furnitureController, factory, manager, support));
  t.act('7: null view factory', () => new ImportedFurnitureWizardController(home, 'x', preferences, furnitureController, null, manager, support));
  t.act('7: all null', () => new ImportedFurnitureWizardController(null, null, null, null, null, null, null));
  t.act('7: a support only', () => new ImportedFurnitureWizardController(null, null, null, null, null, null, support));
  // the parameters are typed non-null: the runtime's TypeError stands for Java's NullPointerException (docs/TESTING.md)
  assert.deepEqual(...withoutRuntimeNpeMessages(t.lines, javaSection('IFWC nulls')));
});

test('ImportedFurnitureWizardController\'s edit of a piece that cannot move unlocks the base plan, and undo and redo lock and unlock it again (IFWC:231-299; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const { m, factory, preferences, support } = furnitureSetUp(t);
  const manager = t.label(contentManager(), 'manager');
  const lockedHome = new Home();
  lockedHome.setBasePlanLocked(true);
  const lockedController = new FurnitureController(lockedHome, preferences, factory);
  const u = listenFurniture(t, new ImportedFurnitureWizardController(lockedHome, 'lamp.obj', preferences, lockedController, factory, manager, support));
  t.act('setModel m', () => u.setModel(m));
  t.act('goToNextStep', () => u.goToNextStep());
  t.act('goToNextStep', () => u.goToNextStep()); t.line(fuState(t, u));
  t.act('goBackToPreviousStep', () => u.goBackToPreviousStep()); t.line(fuState(t, u));
  t.act('goToNextStep', () => u.goToNextStep());
  t.act('setName Lamp', () => u.setName('Lamp'));
  t.act('goToNextStep', () => u.goToNextStep()); t.line(fuState(t, u));
  t.act('finish', () => u.finish()); t.line(fuHome(t, lockedHome));
  t.act('undo', () => support.edits[0].undo()); t.line(fuHome(t, lockedHome));
  t.act('redo', () => support.edits[0].redo()); t.line(fuHome(t, lockedHome));
  assert.deepEqual(t.lines, javaSection('IFWC unlock'));
});

test('ImportedFurnitureWizardController.getContentManager() answers its content manager, and getStepState() the current one of its four step states (IFWC:301-342)', () => {
  const manager = contentManager();
  const preferences = testPreferences(page);
  const controller = new ImportedFurnitureWizardController(preferences, new TestViewFactory(), manager);
  assert.equal(controller.getContentManager(), manager);
  const states = [controller.getFurnitureModelStepState(), controller.getFurnitureOrientationStepState(),
    controller.getFurnitureAttributesStepState(), controller.getFurnitureIconStepState()];
  assert.equal(new Set(states).size, 4);
  for (const state of states) {
    assert.equal(controller.getStepState(), state);
    controller.goToNextStep();
  }
});

test('ImportedFurnitureWizardController\'s private constructor, which the public ones call (JSweet inlines them), keeps the furniture controller, content manager and undo support it is given (IFWC:158-186)', () => {
  const preferences = testPreferences(page);
  preferences.setFurnitureCatalog(new FurnitureCatalog());
  const home = new Home();
  const factory = new TestViewFactory();
  const manager = contentManager();
  const support = undoRecorder(page);
  const furnitureController = new FurnitureController(home, preferences, factory);
  const controller = new ImportedFurnitureWizardController(home, null, 'lamp.obj', preferences, furnitureController, factory, manager, support);
  assert.equal(controller.getContentManager(), manager);
  assert.equal(factory.stepsViewArguments.modelName, 'lamp.obj');
  assert.equal(factory.stepsViewArguments.importHomePiece, true);
  controller.setName('Lamp');
  controller.finish(); // IFWC:210-213, 244-249: through the furniture controller, into the home, one edit posted
  assert.equal(home.getFurniture().length, 1);
  assert.equal(support.edits.length, 1);
  // with a piece to modify, the title is the modification's (IFWC:176-179)
  const piece = new CatalogPieceOfFurniture('Lamp', null, null, 40, 40, 90, 0, true, null, null, null, 0, null, null, 0, 0, 1, false);
  const modify = new ImportedFurnitureWizardController(null, piece, null, preferences, null, new TestViewFactory(), null, null);
  assert.equal(modify.getTitle(), 'modifyFurnitureWizard.title');
});

test('ImportedFurnitureWizardController.finish() with a home and no furniture controller, and addPieceOfFurniture(HomePieceOfFurniture) with no home, throw Java\'s NullPointerException (IFWC:210-213, 225-226; defect 314)', () => {
  // printed by OpenJDK 21 on bb90e71 (compiled with -g): the public constructors with a home take a null furniture controller, and
  // finish() calls it once the piece is made, before anything changes (IFWC:210-213); a wizard of the catalogue has no home, which
  // addPieceOfFurniture reads first (IFWC:225-226)
  const message = 'Cannot invoke "com.eteks.sweethome3d.viewcontroller.FurnitureController.createHomePieceOfFurniture(com.eteks.sweethome3d.model.PieceOfFurniture)" because "this.furnitureController" is null';
  const preferences = new TestPreferences();
  const catalog = new FurnitureCatalog();
  preferences.setFurnitureCatalog(catalog);
  const home = new Home();
  for (const make of [() => new ImportedFurnitureWizardController(home, preferences, null, new TestViewFactory(), null, null),
    () => new ImportedFurnitureWizardController(home, 'lamp.obj', preferences, null, new TestViewFactory(), null, null)]) {
    const controller = make();
    controller.setName('Lamp');
    controller.setCategory(new FurnitureCategory('Lights'));
    assert.throws(() => controller.finish(), (e) => e instanceof PageTypeError && e.message === message);
    assert.equal(home.getFurniture().length, 0);
    assert.equal(catalog.getCategoriesCount(), 0);
  }
  const catalogWizard = new ImportedFurnitureWizardController(preferences, new TestViewFactory(), null);
  const piece = new HomePieceOfFurniture(new CatalogPieceOfFurniture('Lamp', null, null, 40, 40, 90, 0, true, null, null, null, 0, null, null, 0, 0, 1, false));
  assert.throws(() => catalogWizard.addPieceOfFurniture(piece), (e) => e instanceof PageTypeError
    && e.message === 'Cannot invoke "com.eteks.sweethome3d.model.Home.isBasePlanLocked()" because "this.home" is null');
});

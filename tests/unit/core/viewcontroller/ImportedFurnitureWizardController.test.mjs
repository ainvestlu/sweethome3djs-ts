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
// browser stub is used: Locale.setDefault, core.js's own function, gives the preferences their language without navigator.
// The view factory and the steps view are test doubles: finish() takes the icon from the steps view (IFWC:726-728).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray, plain } from '../../support/core.mjs';
import { contentManager, recordingViewFactory, testPreferences, undoRecorder } from '../../support/controller-doubles.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
const { ImportedFurnitureWizardController, CatalogDoorOrWindow, FurnitureCatalog, FurnitureCategory, PieceOfFurniture, URLContent } = page;
page.Locale.setDefault('en');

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
  assert.deepEqual(plain(piece.getPropertyNames()), []);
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
  assert.equal(page.Float.toString(controller.getIconYaw()), '3.1415927');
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
  assert.deepEqual([controller.getDepth(), controller.getHeight()].map(page.Float.toString), ['0.05571428', '0.2042857']);
  assert.deepEqual([controller.getDepth(), controller.getHeight()], [Math.fround(0.05571428), Math.fround(0.2042857)]);
});

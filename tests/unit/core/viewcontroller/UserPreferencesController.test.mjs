// Unit tests of the core's UserPreferencesController (sh3djs/src/core/viewcontroller/UserPreferencesController.ts).
// Expected values: UserPreferencesController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/UserPreferencesController.java`), cited UPC:<line>.
// The three-argument constructor is replaced by upstream's JS edition (@Replace of the adapter,
// `git show bb90e71:sh3djs/tools/JSweet/src/com/eteks/sweethome3d/jsweet/SweetHome3DJSweetAdapter.java`, lines 303-308: preferences, view
// factory, property change support and updateProperties, and no home controller); it is tested as written there.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';
import { contentManager, recordingViewFactory, testPreferences } from '../../support/controller-doubles.mjs';
import { tracePreferences } from '../../support/preferences-double.mjs';
import { javaSection, tracer, withoutRuntimeNpeMessages } from '../../support/wizard-trace.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
const { UserPreferencesController, HomeController } = page;
const manager = contentManager();

/** The test preferences with a unit (UserPreferences.js leaves it to the application's subclass, UPC:136). */
function preferencesWithUnit() {
  const preferences = testPreferences(page);
  preferences.setUnit(page.LengthUnit.CENTIMETER);
  return preferences;
}

/** A HomeController the test makes without running its constructor (which wants a whole application): the constructor's overload
 *  test only looks at its class. */
function recordingHomeController() {
  const home = Object.create(HomeController.prototype);
  home.calls = [];
  return home;
}

function checkEditedValues(controller, preferences) {
  // UPC:135-160
  assert.equal(controller.getLanguage(), preferences.getLanguage());
  assert.equal(controller.getUnit(), preferences.getLengthUnit());
  assert.equal(controller.getCurrency(), preferences.getCurrency());
  assert.equal(controller.isMagnetismEnabled(), preferences.isMagnetismEnabled());
  assert.equal(controller.isRulersVisible(), preferences.isRulersVisible());
  assert.equal(controller.isGridVisible(), preferences.isGridVisible());
  assert.equal(controller.getDefaultFontName(), preferences.getDefaultFontName());
  assert.equal(controller.isFurnitureViewedFromTop(), preferences.isFurnitureViewedFromTop());
  assert.equal(controller.getFurnitureModelIconSize(), preferences.getFurnitureModelIconSize());
  assert.equal(controller.isCheckUpdatesEnabled(), preferences.isCheckUpdatesEnabled());
  assert.equal(controller.getAutoSaveDelayForRecovery(), preferences.getAutoSaveDelayForRecovery());
  assert.equal(controller.isAutoSaveForRecoveryEnabled(), preferences.getAutoSaveDelayForRecovery() > 0); // UPC:160
}

test('UserPreferencesController(UserPreferences, ViewFactory, ContentManager) edits the preferences and has no home controller (UPC:78-97, 134-161; adapter @Replace)', () => {
  const preferences = preferencesWithUnit();
  preferences.setMagnetismEnabled(false);
  preferences.setNewWallThickness(7.5);
  const factory = recordingViewFactory();
  const controller = new UserPreferencesController(preferences, factory, manager);
  checkEditedValues(controller, preferences);
  assert.equal(controller.isMagnetismEnabled(), false);
  assert.equal(controller.getNewWallThickness(), 7.5); // UPC:155: between the unit's minimum length and its maximum / 10
  // UPC:155-157: out-of-range values are clamped (the thickness and floor thickness to maximum / 10, the height to the maximum)
  const unit = controller.getUnit();
  preferences.setNewWallThickness(unit.getMaximumLength() * 5);
  preferences.setNewWallHeight(unit.getMaximumLength() * 5);
  preferences.setNewFloorThickness(unit.getMaximumLength() * 5);
  const clamped = new UserPreferencesController(preferences, factory, manager);
  assert.equal(clamped.getNewWallThickness(), unit.getMaximumLength() / 10);
  assert.equal(clamped.getNewWallHeight(), unit.getMaximumLength());
  assert.equal(clamped.getNewFloorThickness(), unit.getMaximumLength() / 10);
  assert.equal(controller.homeController, null); // the replaced body leaves the field at its default (internal: see below)
  controller.getView();
  assert.deepEqual(factory.calls, [['createUserPreferencesView', preferences, controller]]); // UPC:104-106
});

test('UserPreferencesController(UserPreferences, ViewFactory, ContentManager, HomeController) keeps the home controller it is given (UPC:87-97)', () => {
  const preferences = preferencesWithUnit();
  const homeController = recordingHomeController();
  const controller = new UserPreferencesController(preferences, recordingViewFactory(), manager, homeController);
  checkEditedValues(controller, preferences);
  // The home controller is read only by checkUpdates, mayImportLanguageLibrary and importLanguageLibrary (UPC:638-659), which the
  // adapter erases (SweetHome3DJSweetAdapter.java:180-182): the field is the only thing to look at, so the test reads it (internal state)
  assert.equal(controller.homeController, homeController);
  assert.deepEqual(homeController.calls, []);
});

// The traces below are what the bb90e71 controller prints under OpenJDK 21 (tests/unit/fixtures/level-preferences-controllers/java-output.txt,
// '@ UPC ...'): E = a property event of the controller, A = an action, X = an exception, P = a call on the preferences double
// (tests/unit/support/preferences-double.mjs), F = a view factory call, V = a call of a view, S = a snapshot of the controller. A float
// prints as Float.toString, and "double(...)" where the core holds a double.
const FIXTURE = 'level-preferences-controllers';
/** What OpenJDK 21 prints for LengthUnit.INCH.unitToCentimeter(<inches>f): the "unit conversions" section of the fixture, as floats. */
const INCH_CENTIMETERS = new Map(javaSection('unit conversions', FIXTURE).filter((line) => line.startsWith('S INCH '))
  .map((line) => [Number(line.split(' ')[2]), Math.fround(Number(line.split(' ')[4]))]));
const { LengthUnit } = page;
const UNITS = [LengthUnit.CENTIMETER, LengthUnit.MILLIMETER, LengthUnit.METER, LengthUnit.INCH, LengthUnit.INCH_FRACTION, LengthUnit.INCH_DECIMALS,
  LengthUnit.FOOT_DECIMALS];
const LENGTHS = [0.01, 0.1, 7.62, 0.3, 99974.4, 9997.44, 250, 100000, 1e9, -4, NaN].map(Math.fround);
const PROPERTIES = ['LANGUAGE', 'UNIT', 'CURRENCY', 'VALUE_ADDED_TAX_ENABLED', 'MAGNETISM_ENABLED', 'RULERS_VISIBLE', 'GRID_VISIBLE', 'DEFAULT_FONT_NAME',
  'FURNITURE_VIEWED_FROM_TOP', 'FURNITURE_MODEL_ICON_SIZE', 'ROOM_FLOOR_COLORED_OR_TEXTURED', 'WALL_PATTERN', 'NEW_WALL_PATTERN', 'NEW_WALL_THICKNESS',
  'NEW_WALL_HEIGHT', 'NEW_FLOOR_THICKNESS', 'FURNITURE_CATALOG_VIEWED_IN_TREE', 'NAVIGATION_PANEL_VISIBLE', 'EDITING_IN_3D_VIEW_ENABLED',
  'AERIAL_VIEW_CENTERED_ON_SELECTION_ENABLED', 'OBSERVER_CAMERA_SELECTED_AT_CHANGE', 'CHECK_UPDATES_ENABLED', 'AUTO_SAVE_DELAY_FOR_RECOVERY',
  'AUTO_SAVE_FOR_RECOVERY_ENABLED'];
const unitName = (u) => (u == null ? 'null' : u.name());

const state = (t, c) => `language=${t.value(c.getLanguage())} unit=${unitName(c.getUnit())} currency=${t.value(c.getCurrency())} vat=${c.isValueAddedTaxEnabled()}`
  + ` tree=${c.isFurnitureCatalogViewedInTree()} navigation=${c.isNavigationPanelVisible()} editing3D=${c.isEditingIn3DViewEnabled()}`
  + ` aerial=${c.isAerialViewCenteredOnSelectionEnabled()} observer=${c.isObserverCameraSelectedAtChange()} magnetism=${c.isMagnetismEnabled()}`
  + ` rulers=${c.isRulersVisible()} grid=${c.isGridVisible()} font=${t.value(c.getDefaultFontName())} fromTop=${c.isFurnitureViewedFromTop()}`
  + ` iconSize=${c.getFurnitureModelIconSize()} floorColored=${c.isRoomFloorColoredOrTextured()} wallPattern=${t.value(c.getWallPattern())}`
  + ` newWallPattern=${t.value(c.getNewWallPattern())} thickness=${t.float(c.getNewWallThickness())} height=${t.float(c.getNewWallHeight())}`
  + ` floor=${t.float(c.getNewFloorThickness())} updates=${c.isCheckUpdatesEnabled()} autoSave=${c.getAutoSaveDelayForRecovery()}`
  + ` autoSaveEnabled=${c.isAutoSaveForRecoveryEnabled()}`;

/** A listener of every property, which prints Java's events: a unit by its name, a float as Float.toString, and the old value of the auto save
 *  delay as the raw value the core fires: Java fires the float `float oldAutoSaveDelayForRecovery = this.autoSaveDelayForRecovery` makes of the
 *  int (UPC:603), so a value that is not a float is printed as `<n> (not a float)` and never equals the fixture's line (defect 396; the test
 *  used to round it itself, which hid the old value of 2147483647). */
function listen(t, controller) {
  const show = (name, v, old) => (v == null ? 'null' : name === 'UNIT' ? unitName(v) : name.startsWith('NEW_') && name.endsWith('NESS') || name === 'NEW_WALL_HEIGHT'
    ? t.float(v) : name === 'AUTO_SAVE_DELAY_FOR_RECOVERY' && old ? (Math.fround(v) === v ? page.Float.toString(v) : `${v} (not a float)`) : t.value(v));
  for (const name of PROPERTIES) {
    controller.addPropertyChangeListener(name, (ev) => t.line(`E ${name} ${show(name, ev.getOldValue(), true)} ${show(name, ev.getNewValue(), false)}`));
  }
}

const compare = (t, section) => assert.deepEqual(...withoutRuntimeNpeMessages(t.lines, javaSection(section, FIXTURE)));
const pattern = (t, name) => t.label({ getName: () => name }, name);

test('UserPreferencesController(...) edits every value of the preferences and has all its properties editable but the language of a fixed language (UPC:134-176; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const prefs = tracePreferences(page, t, { language: 'fr', unit: LengthUnit.INCH, currency: 'EUR', vat: true, tree: false, navigation: false, editing3D: true,
    aerial: true, observer: false, magnetism: false, rulers: false, grid: false, font: 'Arial', fromTop: false, iconSize: 64, floorColored: false,
    wallPattern: pattern(t, 'hatch'), newWallPattern: pattern(t, 'cross'), thickness: 10, height: 300, floor: 15, updates: true, autoSave: 600 });
  const controller = new UserPreferencesController(prefs, t.viewFactory(), null);
  t.line(`S ${state(t, controller)}`);
  t.line(`S ${state(t, new UserPreferencesController(tracePreferences(page, t), t.viewFactory(), null))}`);
  t.line(`S ${state(t, new UserPreferencesController(tracePreferences(page, t, { autoSave: 0, language: null, unit: LengthUnit.MILLIMETER }), t.viewFactory(), null))}`);
  t.act('null preferences', () => new UserPreferencesController(null, t.viewFactory(), null));
  t.act('null unit', () => new UserPreferencesController(tracePreferences(page, t, { unit: null }), t.viewFactory(), null));
  for (const property of PROPERTIES) {
    t.line(`S editable ${property} ${controller.isPropertyEditable(property)}`);
  }
  prefs.v.languageEditable = false;
  t.line(`S editable LANGUAGE ${controller.isPropertyEditable('LANGUAGE')} UNIT ${controller.isPropertyEditable('UNIT')}`);
  compare(t, 'UPC construct');
});

test('UserPreferencesController\'s setters fire Java\'s events, the currency taking the tax off, and compare strings, units and patterns as Java does (UPC:178-633; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const controller = new UserPreferencesController(tracePreferences(page, t), t.viewFactory(), null);
  listen(t, controller);
  t.line(`S ${state(t, controller)}`);
  for (const v of ['fr', 'fr', 'fr', 'es', null, null, 'en']) {
    t.act(`setLanguage ${t.value(v)}`, () => controller.setLanguage(v));
  }
  for (const v of [LengthUnit.CENTIMETER, LengthUnit.INCH, LengthUnit.INCH, null, LengthUnit.MILLIMETER]) {
    t.act(`setUnit ${unitName(v)}`, () => controller.setUnit(v));
  }
  t.act('setValueAddedTaxEnabled true', () => controller.setValueAddedTaxEnabled(true));
  for (const v of ['EUR', 'EUR', 'EUR', null, null, 'USD']) {
    t.act(`setCurrency ${t.value(v)}`, () => controller.setCurrency(v));
  }
  t.act('setValueAddedTaxEnabled true again', () => controller.setValueAddedTaxEnabled(true));
  t.act('setCurrency null with the tax off', () => {
    controller.setValueAddedTaxEnabled(false);
    controller.setCurrency(null);
  });
  for (const v of [false, false, true, true, false]) {
    t.act(`setValueAddedTaxEnabled ${v}`, () => controller.setValueAddedTaxEnabled(v));
    t.act(`setFurnitureCatalogViewedInTree ${v}`, () => controller.setFurnitureCatalogViewedInTree(v));
    t.act(`setNavigationPanelVisible ${v}`, () => controller.setNavigationPanelVisible(v));
    t.act(`setEditingIn3DViewEnabled ${v}`, () => controller.setEditingIn3DViewEnabled(v));
    t.act(`setAerialViewCenteredOnSelectionEnabled ${v}`, () => controller.setAerialViewCenteredOnSelectionEnabled(v));
    t.act(`setObserverCameraSelectedAtChange ${v}`, () => controller.setObserverCameraSelectedAtChange(v));
    t.act(`setMagnetismEnabled ${v}`, () => controller.setMagnetismEnabled(v));
    t.act(`setRulersVisible ${v}`, () => controller.setRulersVisible(v));
    t.act(`setGridVisible ${v}`, () => controller.setGridVisible(v));
    t.act(`setFurnitureViewedFromTop ${v}`, () => controller.setFurnitureViewedFromTop(v));
    t.act(`setRoomFloorColoredOrTextured ${v}`, () => controller.setRoomFloorColoredOrTextured(v));
    t.act(`setCheckUpdatesEnabled ${v}`, () => controller.setCheckUpdatesEnabled(v));
    t.act(`setAutoSaveForRecoveryEnabled ${v}`, () => controller.setAutoSaveForRecoveryEnabled(v));
  }
  for (const v of ['Arial', 'Arial', 'Arial', 'Courier', null, null, 'Arial']) {
    t.act(`setDefaultFontName ${t.value(v)}`, () => controller.setDefaultFontName(v));
  }
  for (const v of [128, 128, 0, -5, 2147483647, -2147483648, 64]) {
    t.act(`setFurnitureModelIconSize ${v}`, () => controller.setFurnitureModelIconSize(v));
  }
  for (const v of [0, 0, 300, 300, -1, 2147483647, 0]) {
    t.act(`setAutoSaveDelayForRecovery ${v}`, () => controller.setAutoSaveDelayForRecovery(v));
  }
  const w1 = pattern(t, 'w1');
  const w2 = pattern(t, 'w2');
  for (const v of [w1, w1, w2, null, null, w1]) {
    t.act(`setWallPattern ${t.value(v)}`, () => controller.setWallPattern(v));
    t.act(`setNewWallPattern ${t.value(v)}`, () => controller.setNewWallPattern(v));
  }
  for (const v of [7.62, 7.62, 0, -0, 0, NaN, NaN, 1e-45, 3.4028235e38, -1.5, 16777217].map(Math.fround)) {
    t.act(`setNewWallThickness ${page.Float.toString(v)}`, () => controller.setNewWallThickness(v));
    t.act(`setNewWallHeight ${page.Float.toString(v)}`, () => controller.setNewWallHeight(v));
    t.act(`setNewFloorThickness ${page.Float.toString(v)}`, () => controller.setNewFloorThickness(v));
  }
  t.line(`S ${state(t, controller)}`);
  compare(t, 'UPC setters');
});

test('UserPreferencesController.modifyUserPreferences writes every edited value back, in Java\'s order, with the auto save delay at 0 unless it is enabled (UPC:669-696; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const controller = new UserPreferencesController(tracePreferences(page, t), t.viewFactory(), null);
  t.act('modify unchanged', () => controller.modifyUserPreferences());
  t.act('set values', () => {
    controller.setLanguage('de');
    controller.setUnit(LengthUnit.INCH);
    controller.setCurrency('EUR');
    controller.setValueAddedTaxEnabled(true);
    controller.setFurnitureCatalogViewedInTree(false);
    controller.setNavigationPanelVisible(false);
    controller.setEditingIn3DViewEnabled(true);
    controller.setAerialViewCenteredOnSelectionEnabled(true);
    controller.setObserverCameraSelectedAtChange(false);
    controller.setMagnetismEnabled(false);
    controller.setRulersVisible(false);
    controller.setGridVisible(false);
    controller.setDefaultFontName('Arial');
    controller.setFurnitureViewedFromTop(false);
    controller.setFurnitureModelIconSize(64);
    controller.setRoomFloorColoredOrTextured(false);
    controller.setWallPattern(pattern(t, 'hatch'));
    controller.setNewWallPattern(pattern(t, 'cross'));
    controller.setNewWallThickness(10.5);
    controller.setNewWallHeight(304.75);
    controller.setNewFloorThickness(15.25);
    controller.setCheckUpdatesEnabled(true);
    controller.setAutoSaveDelayForRecovery(900);
    controller.setAutoSaveForRecoveryEnabled(true);
  });
  t.act('modify', () => controller.modifyUserPreferences());
  t.act('modify with the auto save off', () => {
    controller.setAutoSaveForRecoveryEnabled(false);
    controller.modifyUserPreferences();
  });
  t.act('modify with the auto save on and no delay', () => {
    controller.setAutoSaveForRecoveryEnabled(true);
    controller.setAutoSaveDelayForRecovery(0);
    controller.modifyUserPreferences();
  });
  t.act('modify with null values', () => {
    controller.setLanguage(null);
    controller.setUnit(null);
    controller.setCurrency(null);
    controller.setDefaultFontName(null);
    controller.setWallPattern(null);
    controller.setNewWallPattern(null);
    controller.modifyUserPreferences();
  });
  compare(t, 'UPC modify');
});

test('UserPreferencesController.getView makes the view once, displayView shows it, resetDisplayedActionTips resets the tips, and the view needs a factory (UPC:102-115, 664-666; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const controller = new UserPreferencesController(tracePreferences(page, t), t.viewFactory(), null);
  t.act('getView twice', () => {
    controller.getView();
    controller.getView();
  });
  t.act('displayView', () => controller.displayView(null));
  t.act('resetDisplayedActionTips', () => controller.resetDisplayedActionTips());
  const withoutFactory = new UserPreferencesController(tracePreferences(page, t), null, null);
  t.act('getView with no factory', () => withoutFactory.getView());
  t.act('displayView with no factory', () => withoutFactory.displayView(null));
  compare(t, 'UPC view and actions');
});

test('UserPreferencesController.removePropertyChangeListener stops the events of its property (UPC:120-129; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const controller = new UserPreferencesController(tracePreferences(page, t), t.viewFactory(), null);
  const listener = (ev) => t.line(`E ${ev.getPropertyName()} ${t.value(ev.getOldValue())} ${t.value(ev.getNewValue())}`);
  t.act('add, set, remove, set', () => {
    controller.addPropertyChangeListener('GRID_VISIBLE', listener);
    controller.setGridVisible(false);
    controller.removePropertyChangeListener('GRID_VISIBLE', listener);
    controller.setGridVisible(true);
  });
  compare(t, 'UPC listeners');
});
test('UserPreferencesController.setNewWallThickness, setNewWallHeight and setNewFloorThickness hold, fire and write back the floats of the lengths they are given (UPC:524-576, 690-692; defect 359; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const controller = new UserPreferencesController(tracePreferences(page, t), t.viewFactory(), null);
  listen(t, controller);
  t.act('set the lengths of 4 inches, 120 inches and 6 inches', () => {
    controller.setNewWallThickness(10.16);
    controller.setNewWallHeight(304.8);
    controller.setNewFloorThickness(15.24);
  });
  t.line(`S ${state(t, controller)}`);
  t.act('modify', () => controller.modifyUserPreferences());
  const low = { thickness: 0.01, height: 0.01, floor: 0.01 };
  t.line(`S ${state(t, new UserPreferencesController(tracePreferences(page, t, low), t.viewFactory(), null))}`);
  compare(t, 'UPC float setters');
});

test('UserPreferencesController(...) clamps the new wall thickness, height and floor thickness to the unit\'s limits under every unit, in floats (UPC:153-157; defect 359; printed by OpenJDK 21)', () => {
  // The unit is a double that answers the limits OpenJDK 21 printed for it ("S unit <name> min= max="): LengthUnit.js (page code) computes
  // them in doubles (docs/REFACTOR.md, item 43), and this test is about the controller's arithmetic.
  const limits = new Map(javaSection('UPC clamps', FIXTURE).filter((line) => line.startsWith('S unit '))
    .map((line) => line.match(/^S unit (\S+) min=(\S+) max=(\S+)$/).slice(1)).map(([name, min, max]) => [name, [Math.fround(Number(min)), Math.fround(Number(max))]]));
  const t = tracer(page);
  for (const unit of UNITS) {
    const [min, max] = limits.get(unit.name());
    const javaUnit = { name: () => unit.name(), getMinimumLength: () => min, getMaximumLength: () => max };
    t.line(`S unit ${unit.name()} min=${t.float(min)} max=${t.float(max)}`);
    for (const value of LENGTHS) {
      const c = new UserPreferencesController(tracePreferences(page, t, { unit: javaUnit, thickness: value, height: value, floor: value }), recordingViewFactory(), null);
      t.line(`S ${unit.name()} ${page.Float.toString(value)} thickness=${t.float(c.getNewWallThickness())} height=${t.float(c.getNewWallHeight())}`
        + ` floor=${t.float(c.getNewFloorThickness())}`);
    }
  }
  compare(t, 'UPC clamps');
});

test('UserPreferencesController.addPropertyChangeListener and removePropertyChangeListener throw Java\'s NullPointerException for a null property (UPC:120-129; defect 360)', () => {
  const t = tracer(page);
  const controller = new UserPreferencesController(tracePreferences(page, t), t.viewFactory(), null);
  const listener = () => {};
  t.act('UserPreferencesController add null', () => controller.addPropertyChangeListener(null, listener));
  t.act('UserPreferencesController remove null', () => controller.removePropertyChangeListener(null, listener));
  compare(t, 'UPC null property');
});


test('UserPreferencesController keeps as floats the lengths typed in inches, converted by the preferences\' unit, and writes them back (UPC:524-576, 690-692; printed by OpenJDK 21)', () => {
  // OpenJDK 21 on bb90e71 (INCH_CENTIMETERS, the fixture's "unit conversions"): LengthUnit.INCH.unitToCentimeter(4f) is 10.16, (120f) 304.8 and (6f) 15.24;
  // the page's unit answers doubles (LengthUnit.js, item 43)
  const t = tracer(page);
  const prefs = tracePreferences(page, t, { unit: LengthUnit.INCH });
  const controller = new UserPreferencesController(prefs, t.viewFactory(), null);
  const unit = controller.getUnit();
  controller.setNewWallThickness(unit.unitToCentimeter(4));
  controller.setNewWallHeight(unit.unitToCentimeter(120));
  controller.setNewFloorThickness(unit.unitToCentimeter(6));
  assert.deepEqual([controller.getNewWallThickness(), controller.getNewWallHeight(), controller.getNewFloorThickness()],
    [INCH_CENTIMETERS.get(4), INCH_CENTIMETERS.get(120), INCH_CENTIMETERS.get(6)]);
  t.act('modify', () => controller.modifyUserPreferences());
  assert.deepEqual(t.lines.filter((line) => /^P setNew(Wall(Thickness|Height)|FloorThickness) /.test(line)),
    ['P setNewWallThickness 10.16', 'P setNewWallHeight 304.8', 'P setNewFloorThickness 15.24']);
});

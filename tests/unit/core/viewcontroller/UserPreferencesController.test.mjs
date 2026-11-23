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

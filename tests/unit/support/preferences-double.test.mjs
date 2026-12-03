// Unit test of tests/unit/support/preferences-double.mjs: the double answers its fields and prints one P line per setter.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from './core.mjs';
import { tracePreferences } from './preferences-double.mjs';
import { tracer } from './wizard-trace.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });

test('tracePreferences answers its values (the overrides first) and prints a P line per setter', () => {
  const t = tracer(page);
  const pattern = t.label({}, 'hatch');
  const preferences = tracePreferences(page, t, { language: 'fr', thickness: 10, autoSave: 600 });
  assert.deepEqual([preferences.getLanguage(), preferences.getLengthUnit(), preferences.getNewWallThickness(), preferences.getAutoSaveDelayForRecovery(),
    preferences.isLanguageEditable(), preferences.getLocalizedString('x', 'key', 1, 2), preferences.getLocalizedString('x', 'key')],
  ['fr', page.LengthUnit.CENTIMETER, 10, 600, true, 'key:1,2', 'key']);
  const getters = ['getCurrency', 'isValueAddedTaxEnabled', 'isFurnitureCatalogViewedInTree', 'isNavigationPanelVisible', 'isEditingIn3DViewEnabled',
    'isAerialViewCenteredOnSelectionEnabled', 'isObserverCameraSelectedAtChange', 'isMagnetismEnabled', 'isRulersVisible', 'isGridVisible',
    'getDefaultFontName', 'isFurnitureViewedFromTop', 'getFurnitureModelIconSize', 'isRoomFloorColoredOrTextured', 'getWallPattern',
    'getNewWallPattern', 'getNewWallHeight', 'getNewFloorThickness', 'isCheckUpdatesEnabled'];
  assert.deepEqual(getters.map((name) => preferences[name]()),
    [null, false, true, true, false, false, true, true, true, true, null, true, 128, true, null, null, 250, 12, false]);
  preferences.setLanguage('de');
  preferences.setUnit(page.LengthUnit.INCH);
  preferences.setCurrency(null);
  preferences.setWallPattern(pattern);
  preferences.setNewWallThickness(7.62);
  preferences.setNewWallHeight(Math.fround(7.62));
  preferences.setNewFloorThickness(12);
  preferences.setFurnitureModelIconSize(64);
  preferences.setAutoSaveDelayForRecovery(0);
  for (const name of ['setValueAddedTaxEnabled', 'setFurnitureCatalogViewedInTree', 'setNavigationPanelVisible', 'setEditingIn3DViewEnabled',
    'setAerialViewCenteredOnSelectionEnabled', 'setObserverCameraSelectedAtChange', 'setMagnetismEnabled', 'setRulersVisible', 'setGridVisible',
    'setFurnitureViewedFromTop', 'setFloorColoredOrTextured', 'setCheckUpdatesEnabled']) {
    preferences[name](true);
  }
  preferences.setDefaultFontName('Arial');
  preferences.setNewWallPattern(null);
  preferences.resetIgnoredActionTips();
  preferences.addAutoCompletionString('LevelName', 'B');
  assert.deepEqual(t.lines, ["P setLanguage 'de'", 'P setUnit INCH', 'P setCurrency null', 'P setWallPattern hatch', 'P setNewWallThickness double(7.62)',
    'P setNewWallHeight 7.62', 'P setNewFloorThickness 12.0', 'P setFurnitureModelIconSize 64', 'P setAutoSaveDelayForRecovery 0',
    'P setValueAddedTaxEnabled true', 'P setFurnitureCatalogViewedInTree true', 'P setNavigationPanelVisible true', 'P setEditingIn3DViewEnabled true',
    'P setAerialViewCenteredOnSelectionEnabled true', 'P setObserverCameraSelectedAtChange true', 'P setMagnetismEnabled true',
    'P setRulersVisible true', 'P setGridVisible true', 'P setFurnitureViewedFromTop true', 'P setFloorColoredOrTextured true',
    'P setCheckUpdatesEnabled true', "P setDefaultFontName 'Arial'", 'P setNewWallPattern null', 'P resetIgnoredActionTips',
    "P addAutoCompletionString 'LevelName' 'B'"]);
});

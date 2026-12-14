// Unit tests of UserPreferences and DefaultUserPreferences (sh3djs/src/UserPreferences.ts, DefaultUserPreferences.ts, DefaultPatternTexture.ts),
// page-code wave plan 4, Task 4. Expected values: Java's UserPreferences.java and DefaultUserPreferences.java at bb90e71, printed by OpenJDK 21
// (the program is in the "#" lines of tests/unit/fixtures/page/user-preferences/java-output.txt; its lines are `supported`, `lang`, `defaults`,
// `op` with its `ev` events, `get` and `str`). The web edition's own defaults (DefaultUserPreferences.ts, which does not read the .properties
// file) are asserted apart, as rulings P4-T4-1 and P4-T4-2 of docs/REFACTOR.md.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadCore, plain } from '../support/core.mjs';

const lines = readFileSync(new URL('../fixtures/page/user-preferences/java-output.txt', import.meta.url), 'utf8').split('\n')
  .filter((line) => line !== '' && !line.startsWith('#')).map((line) => line.split('\t'));
const section = (kind) => lines.filter((line) => line[0] === kind);
const STUBS = ['XMLHttpRequest', 'localStorage', 'setTimeout'];

/** A page whose browser language is `tag` (no default locale set yet). */
function pageOf(tag, stubs = []) {
  const page = loadCore({ stubs });
  page.navigator = { language: tag };
  page.window.defaultLocaleLanguageAndCountry = undefined;
  return page;
}

/** What a Java `ev` value stands for, as a string the page's value is encoded to. */
function encode(value) {
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'boolean') return `b:${value}`;
  if (typeof value === 'string') return `s:${value}`;
  if (Array.isArray(value)) return `l:[${value.map((item) => (typeof item === 'object' ? item.getName() : item)).join(',')}]`;
  if (typeof value.getName === 'function' && typeof value.getImage === 'function') return `p:${value.getName()}`;
  if (typeof value.name === 'function') return `e:${value.name()}`;
  if (typeof value.scale === 'function') return `o:${value.toString()}`;
  return `n:${value}`;
}

/** The Java event text compared as numbers when it is a float or an int (Java prints floats shortest-round-trip: `f:7.62` is the float 7.62). */
function sameEvent(actual, expected) {
  const [name, oldValue, newValue] = expected;
  assert.equal(actual[0], name);
  for (const [index, java] of [[1, oldValue], [2, newValue]]) {
    const value = actual[index];
    if (java.startsWith('f:')) {
      assert.equal(value, Math.fround(Number(java.slice(2))), `${name} ${index}`);
    } else if (java.startsWith('i:')) {
      assert.equal(value, Number(java.slice(2)), `${name} ${index}`);
    } else {
      assert.equal(encode(value), java, `${name} ${index}`);
    }
  }
}

test('the supported languages by default are Java\'s (UserPreferences.java DEFAULT_SUPPORTED_LANGUAGES, fixture `supported`)', () => {
  const page = pageOf('en');
  const preferences = new page.DefaultUserPreferences(false, 'en');
  assert.deepEqual(plain(preferences.getSupportedLanguages()), section('supported')[0][1].split(' '));
  assert.deepEqual(plain(preferences.getDefaultSupportedLanguages()), section('supported')[0][1].split(' '));
});

test('the language and the default locale chosen for a browser language are Java\'s (UserPreferences.java:452-483, fixture `lang`; defect 676)', () => {
  const rows = section('lang');
  assert.equal(rows.length, 26);
  for (const [, tag, language, locale] of rows) {
    const page = pageOf(tag);
    const preferences = new page.DefaultUserPreferences(false, 'en');
    assert.equal(preferences.getLanguage(), language, tag);
    assert.equal(page.Locales.getDefault(), locale, tag);
  }
});

test('the defaults of DefaultUserPreferences that the web edition shares with Java\'s (fixture `defaults`; the others: the next test)', () => {
  for (const row of section('defaults')) {
    const tag = row[1];
    const java = Object.fromEntries(row.slice(3).map((field) => field.split('=')));
    const page = pageOf(tag);
    const preferences = new page.DefaultUserPreferences(false);
    assert.equal(preferences.getLanguage(), row[2], tag);
    assert.equal(preferences.getLengthUnit().name(), java.unit, tag);
    const floats = ['newWallThickness', 'newWallHeight', 'newWallBaseboardThickness', 'newWallBaseboardHeight'];
    const actual = [preferences.getNewWallThickness(), preferences.getNewWallHeight(), preferences.getNewWallBaseboardThickness(),
      preferences.getNewWallBaseboardHeight()];
    floats.forEach((name, index) => {
      if (tag === 'zh-TW' && name === 'newWallThickness') return; // 14 cm in Java's .properties: ruling P4-T4-2
      const bits = Number(java[name].split('/')[1]);
      const view = new DataView(new ArrayBuffer(4));
      view.setUint32(0, bits >>> 0);
      assert.equal(actual[index], view.getFloat32(0), `${tag} ${name}`);
    });
    assert.equal(preferences.getNewFloorThickness(), Number(java.newFloorThickness), tag);
    assert.equal(preferences.getWallPattern().getName(), java.wallPattern, tag);
    assert.equal(preferences.getNewWallPattern().getName(), java.newWallPattern, tag);
    assert.equal(preferences.getPatternsCatalog().getPatterns().length, Number(java.patterns), tag);
    const bool = (name) => java[name] === 'true';
    assert.deepEqual([preferences.isObserverCameraSelectedAtChange(), preferences.isEditingIn3DViewEnabled(), preferences.isRulersVisible(),
      preferences.isGridVisible(), preferences.isFurnitureViewedFromTop(), preferences.getFurnitureModelIconSize(),
      preferences.isRoomFloorColoredOrTextured(), preferences.isValueAddedTaxEnabled(), preferences.isMagnetismEnabled(),
      preferences.getRecentHomesMaxCount(), preferences.getStoredCamerasMaxCount(), preferences.getDefaultTextStyle(page.Room).getFontSize(),
      preferences.getDefaultTextStyle(page.Wall).getFontSize()],
    [bool('observerCameraSelectedAtChange'), bool('editingIn3DViewEnabled'), bool('rulersVisible'), bool('gridVisible'),
      bool('furnitureViewedFromTop'), Number(java.furnitureModelIconSize), bool('roomFloorColoredOrTextured'), bool('valueAddedTaxEnabled'),
      bool('magnetismEnabled'), Number(java.recentHomesMaxCount), Number(java.storedCamerasMaxCount), Number(java.roomTextStyle),
      Number(java.wallTextStyle)], tag);
    // Java's null: the currency, the new room floor color and the photo renderer
    assert.deepEqual([preferences.getCurrency(), preferences.getNewRoomFloorColor(), preferences.getPhotoRenderer()], [null, null, null], tag);
    assert.deepEqual([java.currency, java.newRoomFloorColor, java.photoRenderer], ['null', 'null', 'null'], tag);
  }
});

test('the defaults the web edition sets apart from Java\'s .properties (rulings P4-T4-1 and P4-T4-2)', () => {
  const java = Object.fromEntries(section('defaults')[0].slice(3).map((field) => field.split('=')));
  assert.deepEqual([java.navigationPanelVisible, java.furnitureCatalogViewedInTree, java.aerialViewCenteredOnSelectionEnabled,
    java.autoSaveDelayForRecovery, java.checkUpdatesEnabled, java.defaultValueAddedTaxPercentage],
  ['true', 'true', 'false', '600000', 'true', '0.2']);
  const page = pageOf('en');
  const preferences = new page.DefaultUserPreferences(false);
  assert.deepEqual([preferences.isNavigationPanelVisible(), preferences.isFurnitureCatalogViewedInTree(), preferences.isAerialViewCenteredOnSelectionEnabled(),
    preferences.getAutoSaveDelayForRecovery(), preferences.isCheckUpdatesEnabled(), preferences.getDefaultValueAddedTaxPercentage()],
  [false, false, true, 60000, false, null]);
  // zh_TW: Java's .properties makes the walls 14 cm thick, the web edition keeps 7.5
  const zh = section('defaults').find((row) => row[1] === 'zh-TW');
  assert.equal(zh[4], 'newWallThickness=14.0/1096810496');
  const zhPage = pageOf('zh-TW');
  assert.equal(new zhPage.DefaultUserPreferences(false).getNewWallThickness(), 7.5);
});

test('every setter fires its property change only when the value changes, as Java\'s do (fixture `op`)', () => {
  const page = pageOf('en');
  const preferences = new page.DefaultUserPreferences(false, 'en');
  const patterns = preferences.getPatternsCatalog();
  // The values Java's test preferences started from
  preferences.setAutoSaveDelayForRecovery(100);
  preferences.setCheckUpdatesEnabled(false);
  preferences.setDefaultValueAddedTaxPercentage(null);
  const events = [];
  preferences.addPropertyChangeListener((event) => events.push([event.getPropertyName(), event.getOldValue(), event.getNewValue()]));
  const ints = (text) => (text === '' ? [] : text.split(',').map(Number));
  const names = (text) => (text === '' ? [] : text.split(','));
  const textures = (text) => names(text).map((name) => patterns.getPattern(name));
  const ops = section('op');
  assert.equal(ops.length, 87);
  for (const [, id, call] of ops) {
    const [name, ...args] = call.split(' ');
    const arg = args[0];
    events.length = 0;
    const apply = {
      recentHomes: () => preferences.setRecentHomes(names(arg)),
      recentColors: () => preferences.setRecentColors(ints(arg)),
      recentTextures: () => preferences.setRecentTextures(textures(arg)),
      unit: () => preferences.setUnit(page.LengthUnit[arg]),
      language: () => preferences.setLanguage(arg),
      supportedLanguages: () => preferences.setSupportedLanguages(names(arg)),
      newWallThickness: () => preferences.setNewWallThickness(Number(arg)),
      newWallHeight: () => preferences.setNewWallHeight(Number(arg)),
      newWallBaseboardThickness: () => preferences.setNewWallBaseboardThickness(Number(arg)),
      newWallBaseboardHeight: () => preferences.setNewWallBaseboardHeight(Number(arg)),
      newFloorThickness: () => preferences.setNewFloorThickness(Number(arg)),
      newRoomFloorColor: () => preferences.setNewRoomFloorColor(arg === 'null' ? null : Number(arg)),
      magnetismEnabled: () => preferences.setMagnetismEnabled(arg === 'true'),
      rulersVisible: () => preferences.setRulersVisible(arg === 'true'),
      gridVisible: () => preferences.setGridVisible(arg === 'true'),
      editingIn3DViewEnabled: () => preferences.setEditingIn3DViewEnabled(arg === 'true'),
      furnitureModelIconSize: () => preferences.setFurnitureModelIconSize(Number(arg)),
      autoSaveDelayForRecovery: () => preferences.setAutoSaveDelayForRecovery(Number(arg)),
      currency: () => preferences.setCurrency(arg === 'null' ? null : arg),
      defaultValueAddedTaxPercentage: () => preferences.setDefaultValueAddedTaxPercentage(arg === 'null' ? null : new page.BigDecimal(arg)),
      valueAddedTaxEnabled: () => preferences.setValueAddedTaxEnabled(arg === 'true'),
      defaultFontName: () => preferences.setDefaultFontName(arg === 'null' ? null : arg),
      checkUpdatesEnabled: () => preferences.setCheckUpdatesEnabled(arg === 'true'),
      photoRenderer: () => preferences.setPhotoRenderer(arg === 'null' ? null : arg),
      wallPattern: () => preferences.setWallPattern(patterns.getPattern(arg)),
      newWallPattern: () => preferences.setNewWallPattern(patterns.getPattern(arg)),
      setActionTipIgnored: () => preferences.setActionTipIgnored(arg),
      resetIgnoredActionTips: () => preferences.resetIgnoredActionTips(),
      addAutoCompletionString: () => preferences.addAutoCompletionString(arg, args[1]),
      setAutoCompletionStrings: () => preferences.setAutoCompletionStrings(arg, names(args[1])),
    }[name];
    assert.ok(apply, name);
    apply();
    const expected = lines.filter((line) => line[0] === 'ev' && line[1] === id);
    assert.equal(events.length, expected.length, `op ${id} ${call}`);
    expected.forEach((line, index) => sameEvent(events[index], line.slice(2)));
  }
  assert.deepEqual(plain(preferences.getAutoCompletedProperties()), ['TestA', 'TestB', 'TestC']);
  assert.deepEqual(plain(preferences.getAutoCompletionStrings('TestA')), []);
  assert.deepEqual(plain(preferences.getAutoCompletionStrings('TestZ')), []);
  assert.equal(preferences.isActionTipIgnored('tip'), true);
});

test('the recent lists hold copies: a list changed after it was given changes nothing (UserPreferences.java:593-607)', () => {
  const page = pageOf('en');
  const preferences = new page.DefaultUserPreferences(false, 'en');
  const homes = ['a'];
  preferences.setRecentHomes(homes);
  homes.push('b');
  assert.deepEqual(plain(preferences.getRecentHomes()), ['a']);
  preferences.getRecentHomes().push('c');
  assert.deepEqual(plain(preferences.getRecentHomes()), ['a']);
});

test('getLocalizedString finds the string of the language, then of its parents, as Java\'s bundle lookup does (fixture `str`)', () => {
  const rows = section('str');
  assert.equal(rows.length, 35);
  for (const [, locale, resource, ...rest] of rows) {
    const [className, key, ...words] = resource.split(' ');
    const parameters = words.length === 0 ? [] : [words.join(' ')];
    const expected = rest[rest.length - 1];
    const page = pageOf(locale.replace('_', '-'), STUBS);
    page.Locales.setDefault(locale);
    const preferences = new page.DefaultUserPreferences(false, locale);
    const call = () => preferences.getLocalizedString(className, key, ...parameters);
    if (expected === '!IAE') {
      assert.throws(call, (error) => error instanceof page.IllegalArgumentError, `${locale} ${key}`);
    } else {
      assert.equal(call(), expected, `${locale} ${key}`);
    }
  }
});

test('DefaultUserPreferences: write and the furniture and textures libraries do nothing, the language libraries and getLibraries throw (ruling P4-T4-8)', () => {
  const page = pageOf('en');
  const preferences = new page.DefaultUserPreferences(false, 'en');
  preferences.write();
  preferences.addFurnitureLibrary('x');
  preferences.addTexturesLibrary('x');
  assert.deepEqual([preferences.furnitureLibraryExists('x'), preferences.texturesLibraryExists('x')], [false, false]);
  const unsupported = (call, message) => assert.throws(call, (error) => error instanceof page.UnsupportedOperationError && error.message === message, message);
  for (const method of ['addLanguageLibrary', 'languageLibraryExists']) {
    unsupported(() => preferences[method]('x'), 'Default user preferences can\'t manage language libraries');
  }
  assert.throws(() => preferences.getLibraries(), (error) => error instanceof page.UnsupportedOperationError);
});

test('a preference change on the live DefaultUserPreferences of the page, written later by a HomeController-style writer, raises nothing (ruling P4-T4-8)', () => {
  const page = pageOf('en', STUBS);
  const preferences = new page.DefaultUserPreferences();
  const writes = [];
  preferences.addPropertyChangeListener((event) => { preferences.write(); writes.push(event.getPropertyName()); });
  preferences.setRecentColors([1]);
  preferences.setGridVisible(false);
  preferences.setUnit(page.LengthUnit.INCH);
  assert.deepEqual(writes, ['RECENT_COLORS', 'GRID_VISIBLE', 'UNIT']);
});

test('new DefaultUserPreferences() reads the default locale once the base has set it: ko-US, fil-US and ar-US give inches (DefaultUserPreferences.java:63-66)', () => {
  for (const tag of ['ko-US', 'fil-US', 'ar-US', 'en-US']) {
    const page = pageOf(tag, STUBS);
    assert.equal(new page.DefaultUserPreferences().getLengthUnit(), page.LengthUnit.INCH, tag);
  }
  const page = pageOf('fr-FR', STUBS);
  assert.equal(new page.DefaultUserPreferences().getLengthUnit(), page.LengthUnit.CENTIMETER);
});

test('new DefaultUserPreferences(false) with no language follows the default locale: en-US gives inches (defect 683; the base read an undefined language)', () => {
  const page = pageOf('en-US');
  assert.equal(new page.DefaultUserPreferences(false).getLengthUnit(), page.LengthUnit.INCH);
  assert.equal(new page.DefaultUserPreferences(false, null).getLengthUnit(), page.LengthUnit.CENTIMETER);
});

test('setSupportedLanguages keeps the language whatever the new list holds (UserPreferences.java:365-372; fr, pt_BR, zh_TW)', () => {
  for (const [tag, language, list] of [['fr-FR', 'fr', ['en', 'de']], ['pt-BR', 'pt_BR', ['en', 'pt']], ['zh-TW', 'zh_TW', ['zh_CN', 'en']]]) {
    const page = pageOf(tag);
    const preferences = new page.DefaultUserPreferences(false, 'en');
    assert.equal(preferences.getLanguage(), language, tag);
    const heard = [];
    preferences.addPropertyChangeListener((event) => heard.push(event.getPropertyName()));
    preferences.setSupportedLanguages(list);
    assert.equal(preferences.getLanguage(), language, tag);
    assert.deepEqual(heard, ['SUPPORTED_LANGUAGES'], tag);
  }
});

test('the recent colors and textures are handed out as copies (defect 679)', () => {
  const page = pageOf('en');
  const preferences = new page.DefaultUserPreferences(false, 'en');
  preferences.setRecentColors([1, 2]);
  preferences.getRecentColors().push(3);
  assert.deepEqual(plain(preferences.getRecentColors()), [1, 2]);
  preferences.setRecentTextures([preferences.getPatternsCatalog().getPattern('hatchUp')]);
  preferences.getRecentTextures().pop();
  assert.equal(preferences.getRecentTextures().length, 1);
});

test('DefaultPatternTexture is a texture image of 10 by 10 named after its pattern, equal by name (DefaultPatternTexture.java)', () => {
  const page = pageOf('en');
  const pattern = new page.DefaultPatternTexture('hatchUp');
  assert.deepEqual([pattern.getName(), pattern.getCreator(), pattern.getWidth(), pattern.getHeight()], ['hatchUp', null, 10, 10]);
  assert.match(pattern.getImage().getURL(), /resources\/patterns\/hatchUp\.png$/);
  assert.equal(pattern.equals(new page.DefaultPatternTexture('hatchUp')), true);
  assert.equal(pattern.equals(new page.DefaultPatternTexture('hatchDown')), false);
  assert.equal(pattern.equals(pattern), true);
  assert.equal(pattern.equals('hatchUp'), false);
  assert.deepEqual(plain(page.DefaultPatternTexture.__transients), ['image']);
});

test('listeners are added and removed with or without a property name (UserPreferences.java:260-286)', () => {
  const page = pageOf('en');
  const preferences = new page.DefaultUserPreferences(false, 'en');
  const heard = [];
  const all = (event) => heard.push(['all', event.getPropertyName()]);
  const one = (event) => heard.push(['one', event.getPropertyName()]);
  preferences.addPropertyChangeListener(all);
  preferences.addPropertyChangeListener('GRID_VISIBLE', one);
  preferences.setGridVisible(false);
  preferences.setRulersVisible(false);
  preferences.removePropertyChangeListener(all);
  preferences.removePropertyChangeListener('GRID_VISIBLE', one);
  preferences.setGridVisible(true);
  assert.deepEqual(heard, [['all', 'GRID_VISIBLE'], ['one', 'GRID_VISIBLE'], ['all', 'RULERS_VISIBLE']]);
});

test('the plan and room flags fire only on a change, and an imported image is resized without asking (UserPreferences.java:660-690)', () => {
  const page = pageOf('en');
  const preferences = new page.DefaultUserPreferences(false, 'en');
  const heard = [];
  preferences.addPropertyChangeListener((event) => heard.push([event.getPropertyName(), event.getOldValue(), event.getNewValue()]));
  preferences.setFurnitureViewedFromTop(true);
  preferences.setFurnitureViewedFromTop(false);
  preferences.setFloorColoredOrTextured(true);
  preferences.setFloorColoredOrTextured(false);
  assert.deepEqual(heard, [['FURNITURE_VIEWED_FROM_TOP', true, false], ['ROOM_FLOOR_COLORED_OR_TEXTURED', true, false]]);
  assert.equal(preferences.isImportedImageResizedWithoutPrompting(), true);
});

test('getLocalizedString reads the strings of the two catalogues without a class prefix, and the last segment of the __class of a constructor', () => {
  const page = pageOf('en', STUBS);
  const preferences = new page.DefaultUserPreferences(false, 'en');
  assert.equal(preferences.getLocalizedString('DefaultFurnitureCatalog', 'name#41'), 'Box');
  assert.equal(preferences.getLocalizedString(page.PlanController, 'diameterToolTipFeedback', 12), 'Diameter: 12');
  assert.throws(() => preferences.getLocalizedString(function Nameless() {}, 'x'), (error) => error instanceof page.IllegalArgumentError);
});

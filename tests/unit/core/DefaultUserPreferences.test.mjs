// Unit tests of the JS preferences of the page, sh3djs/src/UserPreferences.js: UserPreferences, DefaultUserPreferences and the
// RecordedUserPreferences that stores them in the browser's localStorage. This is JS-only code of upstream's JS edition (no Java
// counterpart, no conversion), so the expected values are what the file says and what the JSON resources it reads hold
// (sh3djs/resources/, read by the test itself with fs, never through the code under test), cited by UP:<line> of UserPreferences.js.
//
// The page code reads its resources with a synchronous XMLHttpRequest, writes with localStorage and schedules with setTimeout: the
// minimal stubs of tests/unit/support/browser-stubs.mjs ('XMLHttpRequest', 'localStorage', 'setTimeout') stand in for them; the
// scripts are loaded in their page order, with the sources they need (CoreTools.js reads JSON, LengthUnit.js gives the units,
// DefaultFurnitureCatalog.js and DefaultTexturesCatalog.js read the catalogues).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCore, plain } from '../support/core.mjs';

const RESOURCES = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..', 'sh3djs', 'resources');
const json = (name) => JSON.parse(fs.readFileSync(path.join(RESOURCES, name), 'utf8'));
const APPLICATION = ['CoreTools.js', 'LengthUnit.js', 'UserPreferences.js', 'DefaultFurnitureCatalog.js', 'DefaultTexturesCatalog.js'];
const STUBS = ['XMLHttpRequest', 'localStorage', 'setTimeout'];

/** A page of the harness with the stubs, and a recorder of the property changes of `preferences`. */
function fresh(locale) {
  const page = loadCore({ application: APPLICATION, stubs: STUBS });
  page.Locales.setDefault(locale);
  return page;
}
function recorder(preferences, ...properties) {
  const events = [];
  for (const property of properties) {
    preferences.addPropertyChangeListener(property, (ev) => events.push([ev.getPropertyName(), ev.getOldValue(), ev.getNewValue()]));
  }
  return events;
}

test('UserPreferences() starts with the defaults of UP:30-79 and no catalogue, unit or language beyond the locale', () => {
  const page = fresh('en');
  const preferences = new page.UserPreferences();
  // UP:35-79: each field's initial value
  assert.deepEqual([preferences.isMagnetismEnabled(), preferences.isRulersVisible(), preferences.isGridVisible()], [true, true, true]);
  assert.deepEqual([preferences.isNavigationPanelVisible(), preferences.isEditingIn3DViewEnabled(),
    preferences.isAerialViewCenteredOnSelectionEnabled(), preferences.isObserverCameraSelectedAtChange()], [true, false, false, true]);
  assert.deepEqual([preferences.isFurnitureViewedFromTop(), preferences.getFurnitureModelIconSize(),
    preferences.isRoomFloorColoredOrTextured(), preferences.isFurnitureCatalogViewedInTree()], [true, 128, true, false]);
  assert.deepEqual([preferences.getNewWallThickness(), preferences.getNewWallHeight(), preferences.getNewWallBaseboardThickness(),
    preferences.getNewWallBaseboardHeight(), preferences.getNewFloorThickness(), preferences.getAutoSaveDelayForRecovery()],
  [7.5, 250, 1, 7, 12, 0]);
  assert.deepEqual([preferences.getLengthUnit(), preferences.getCurrency(), preferences.isValueAddedTaxEnabled(),
    preferences.getDefaultValueAddedTaxPercentage(), preferences.getDefaultFontName(), preferences.getWallPattern(),
    preferences.getNewWallPattern(), preferences.getFurnitureCatalog(), preferences.getTexturesCatalog()],
  [null, null, false, null, null, null, null, null, null]);
  assert.deepEqual(plain(preferences.getRecentHomes()), []);
  assert.equal(preferences.getRecentHomesMaxCount(), 10); // UP:925-927
  assert.equal(preferences.getStoredCamerasMaxCount(), 50); // UP:933-935
  // UP:84-85, 972-978: the default text styles, 24 for a Room and 18 for anything else
  assert.equal(preferences.getDefaultTextStyle(page.Room).getFontSize(), 24);
  assert.equal(preferences.getDefaultTextStyle(page.Wall).getFontSize(), 18);
});

test('a property change is notified once, only when the value changes (magnetism, UP:573-579; unit, UP:240-246)', () => {
  const page = fresh('en');
  const preferences = new page.UserPreferences();
  const events = recorder(preferences, 'MAGNETISM_ENABLED', 'UNIT');
  preferences.setMagnetismEnabled(true); // already true: no event
  assert.deepEqual(events, []);
  preferences.setMagnetismEnabled(false);
  assert.deepEqual(events, [['MAGNETISM_ENABLED', true, false]]);
  assert.equal(preferences.isMagnetismEnabled(), false);
  preferences.setMagnetismEnabled(false);
  assert.equal(events.length, 1);
  preferences.setUnit(page.LengthUnit.INCH);
  preferences.setUnit(page.LengthUnit.INCH);
  assert.deepEqual(events.slice(1), [['UNIT', null, page.LengthUnit.INCH]]);
  assert.equal(preferences.getLengthUnit(), page.LengthUnit.INCH);
});

test('the language follows the default locale among the supported languages (UP:91-127)', () => {
  // UP:110-124: the exact "language_COUNTRY" if supported, else the first supported language starting with the language, else "en";
  // UP:133-140: the default locale then takes the language and, for a language without country, the locale's country
  // (so an unsupported "xx_YY" gives language "en" and locale "en_YY")
  const cases = [['fr_FR', 'fr', 'fr_FR'], ['pt_BR', 'pt_BR', 'pt_BR'], ['pt_PT', 'pt', 'pt_PT'], ['zh_TW', 'zh_TW', 'zh_TW'],
    ['de', 'de', 'de'], ['en_US', 'en', 'en_US'], ['xx_YY', 'en', 'en_YY'], ['xx', 'en', 'en']];
  for (const [locale, language, resultingLocale] of cases) {
    const page = fresh(locale);
    const preferences = new page.UserPreferences();
    assert.equal(preferences.getLanguage(), language, locale);
    assert.equal(page.Locales.getDefault(), resultingLocale, locale);
  }
});

test('the supported languages are the ones the resources localize (UP:82, 288-297)', () => {
  const page = fresh('en');
  const preferences = new page.UserPreferences();
  const supported = plain(preferences.getSupportedLanguages());
  assert.deepEqual(plain(preferences.getDefaultSupportedLanguages()), supported);
  // Each supported language has its localization_<language>.json, but English, whose strings are localization.json, and the
  // 19 files are exactly the supported languages besides the three English variants (en_AU, en_CA, en_US) kept as regional files
  for (const language of supported) {
    if (language !== 'en') {
      assert.ok(fs.existsSync(path.join(RESOURCES, `localization_${language}.json`)), language);
    }
  }
  const files = fs.readdirSync(RESOURCES).filter((name) => /^localization_.+\.json$/.test(name))
    .map((name) => name.slice('localization_'.length, -'.json'.length));
  assert.deepEqual(files.filter((language) => !supported.includes(language)).sort(), ['en_AU', 'en_CA', 'en_US']);
  // A copy: changing the array changes nothing
  supported.push('xx');
  assert.equal(preferences.getSupportedLanguages().includes('xx'), false);
});

test('setLanguage changes the language, the default locale and the localized strings, and notifies (UP:262-273, 326-345)', () => {
  const page = fresh('en');
  const preferences = new page.UserPreferences();
  const events = recorder(preferences, 'LANGUAGE');
  const english = json('localization.json');
  const french = json('localization_fr.json');
  assert.equal(preferences.getLocalizedString('HomePane', 'SELECT_ALL.Name'), english['HomePane.SELECT_ALL.Name']);
  preferences.setLanguage('fr');
  assert.deepEqual(events, [['LANGUAGE', 'en', 'fr']]);
  assert.equal(page.Locales.getDefault(), 'fr');
  // UP:326-345: the key is "<resourceClass>.<resourceKey>" in the bundles from the most specific language to the default
  assert.equal(preferences.getLocalizedString('HomePane', 'SELECT_ALL.Name'), french['HomePane.SELECT_ALL.Name']);
  assert.notEqual(french['HomePane.SELECT_ALL.Name'], english['HomePane.SELECT_ALL.Name']);
  preferences.setLanguage('fr'); // unchanged: no event
  assert.equal(events.length, 1);
});

test('getLocalizedString formats %s with the parameters, takes a class name from __class, and throws for an unknown key (UP:326-345, CoreTools.js)', () => {
  const page = fresh('en');
  const preferences = new page.UserPreferences();
  const english = json('localization.json');
  assert.equal(english['PlanController.diameterToolTipFeedback'], 'Diameter: %s');
  assert.equal(preferences.getLocalizedString('PlanController', 'diameterToolTipFeedback', '12 cm'), 'Diameter: 12 cm');
  // UP:333-337: a constructor with __class "com.eteks...PlanController" is read as "PlanController"
  assert.equal(preferences.getLocalizedString({ __class: 'com.eteks.sweethome3d.viewcontroller.PlanController' }, 'diameterToolTipFeedback', '3'), 'Diameter: 3');
  assert.throws(() => preferences.getLocalizedString('PlanController', 'noSuchKey'), (error) => error instanceof page.IllegalArgumentError);
  // Bundles are loaded from the base file and, for a language with a country, its two files: localization_pt_BR, localization_pt, localization
  preferences.setLanguage('pt_BR');
  preferences.getLocalizedString('HomePane', 'SELECT_ALL.Name');
  const urls = page.XMLHttpRequest.requests.slice(-3).map((url) => path.basename(url));
  assert.deepEqual(urls, ['localization_pt_BR.json', 'localization_pt.json', 'localization.json']);
});

test('DefaultUserPreferences(false, language) has the defaults of UP:1142-1207 with empty catalogues and the 8 patterns', () => {
  const page = fresh('en');
  const preferences = new page.DefaultUserPreferences(false, 'en');
  assert.equal(preferences.getLengthUnit(), page.LengthUnit.CENTIMETER); // UP:1188-1200
  assert.deepEqual([preferences.getNewWallThickness(), preferences.getNewWallHeight(), preferences.getNewWallBaseboardThickness(),
    preferences.getNewWallBaseboardHeight()], [7.5, 250, 1, 7]);
  assert.equal(preferences.getNewFloorThickness(), 12); // UP:1202
  assert.equal(preferences.isNavigationPanelVisible(), false); // UP:1203
  assert.equal(preferences.isAerialViewCenteredOnSelectionEnabled(), true); // UP:1206
  assert.equal(preferences.getAutoSaveDelayForRecovery(), 60000); // UP:1207
  // UP:1166-1175 the patterns in that order; UP:1204-1205 wall and new wall pattern: hatchUp
  const names = plain(preferences.getPatternsCatalog().getPatterns()).map((pattern) => pattern.getName());
  assert.deepEqual(names, ['foreground', 'reversedHatchUp', 'reversedHatchDown', 'reversedCrossHatch', 'background', 'hatchUp', 'hatchDown', 'crossHatch']);
  assert.equal(preferences.getWallPattern().getName(), 'hatchUp');
  assert.equal(preferences.getNewWallPattern(), preferences.getWallPattern());
  // UP:1177-1186: no catalogue read
  assert.equal(plain(preferences.getFurnitureCatalog().getCategories()).length, 0);
  assert.equal(plain(preferences.getTexturesCatalog().getCategories()).length, 0);
  assert.deepEqual(page.XMLHttpRequest.requests, []);
});

test('DefaultUserPreferences uses inches and their metric equivalents for en_US (UP:1188-1200)', () => {
  const page = fresh('en_US');
  const preferences = new page.DefaultUserPreferences(false, 'en_US');
  assert.equal(preferences.getLengthUnit(), page.LengthUnit.INCH);
  assert.deepEqual([preferences.getNewWallThickness(), preferences.getNewWallHeight(), preferences.getNewWallBaseboardThickness(),
    preferences.getNewWallBaseboardHeight()], [7.62, 243.84, 0.9525, 6.35]);
  // Without a language argument, the default locale decides (UP:1150-1151)
  const other = new page.DefaultUserPreferences(false);
  assert.equal(other.getLengthUnit(), page.LengthUnit.CENTIMETER); // userLanguage = the second argument, undefined: not en_US
});

test('DefaultUserPreferences() reads the furniture and textures catalogues from the JSON resources (UP:1157-1186)', () => {
  const page = fresh('en');
  const preferences = new page.DefaultUserPreferences();
  const furnitureJson = json('DefaultFurnitureCatalog.json');
  const texturesJson = json('DefaultTexturesCatalog.json');
  // The resources, counted by the test: one piece per name#N, in the category category#N
  const pieceKeys = Object.keys(furnitureJson).filter((key) => /^name#\d+$/.test(key));
  const categoryNames = new Set(pieceKeys.map((key) => furnitureJson[`category#${key.slice(5)}`]));
  const catalog = preferences.getFurnitureCatalog();
  const categories = plain(catalog.getCategories());
  assert.deepEqual(categories.map((category) => category.getName()).sort(), [...categoryNames].sort());
  assert.equal(categories.reduce((count, category) => count + plain(category.getFurniture()).length, 0), pieceKeys.length);
  for (const category of categories) {
    const expected = pieceKeys.filter((key) => furnitureJson[`category#${key.slice(5)}`] === category.getName())
      .map((key) => furnitureJson[key]).sort();
    assert.deepEqual(plain(category.getFurniture()).map((piece) => piece.getName()).sort(), expected, category.getName());
  }
  const textureKeys = Object.keys(texturesJson).filter((key) => /^name#\d+$/.test(key));
  const textures = plain(preferences.getTexturesCatalog().getCategories())
    .flatMap((category) => plain(category.getTextures()).map((texture) => [category.getName(), texture.getName()]));
  assert.deepEqual(textures.sort(), textureKeys.map((key) => [texturesJson[`category#${key.slice(5)}`], texturesJson[key]]).sort());
  // CoreTools.loadResourceBundles: the language's file, then the base one (the stub 404s the files that do not exist)
  assert.deepEqual(page.XMLHttpRequest.requests.map((url) => path.basename(url)),
    ['DefaultFurnitureCatalog_en.json', 'DefaultFurnitureCatalog.json', 'DefaultTexturesCatalog_en.json', 'DefaultTexturesCatalog.json']);
});

test('the bundled catalogue\'s sizes hold their floats, and setWidth of a home copy with the size read changes nothing (CPF:778-870, defect 333)', () => {
  // DefaultFurnitureCatalog.js:294-296 reads width, depth and height with parseFloat, doubles; Java's reader parses floats
  // (DefaultFurnitureCatalog.java:762-764), which CatalogPieceOfFurniture stores (CPF:808-810) and HomePieceOfFurniture compares
  // (HPF setWidth: `width != this.width`). Counted from the JSON file: 35 of the sizes are not floats.
  const page = fresh('en');
  const preferences = new page.DefaultUserPreferences();
  const furnitureJson = json('DefaultFurnitureCatalog.json');
  const f = Math.fround;
  const sizeKeys = Object.keys(furnitureJson).filter((key) => /^(width|depth|height)#\d+$/.test(key));
  const notFloats = sizeKeys.filter((key) => f(parseFloat(furnitureJson[key])) !== parseFloat(furnitureJson[key]));
  assert.equal(notFloats.length, 35); // the 35 non-float sizes of the file (6 widths, 14 depths and 15 heights)
  const pieceKeys = Object.keys(furnitureJson).filter((key) => /^name#\d+$/.test(key));
  const expected = pieceKeys.map((key) => {
    const index = key.slice(5);
    return [furnitureJson[key], ...['width', 'depth', 'height'].map((size) => f(parseFloat(furnitureJson[`${size}#${index}`])))];
  });
  const pieces = plain(preferences.getFurnitureCatalog().getCategories()).flatMap((category) => plain(category.getFurniture()));
  const actual = pieces.map((piece) => [piece.getName(), piece.getWidth(), piece.getDepth(), piece.getHeight()]);
  const order = (a, b) => (a.join('|') < b.join('|') ? -1 : 1);
  assert.deepEqual(actual.sort(order), expected.sort(order));
  // the copy put in a home: the same size set again is no change, so no event and no resize of the piece
  for (const piece of pieces) {
    const copy = new page.HomePieceOfFurniture(piece);
    const heard = [];
    copy.addPropertyChangeListener((event) => heard.push(event.getPropertyName()));
    copy.setWidth(piece.getWidth());
    copy.setDepth(piece.getDepth());
    copy.setHeight(piece.getHeight());
    assert.deepEqual(heard, [], piece.getName());
    assert.deepEqual([copy.getWidth(), copy.getDepth(), copy.getHeight()], [piece.getWidth(), piece.getDepth(), piece.getHeight()], piece.getName());
  }
});

test('a catalogue read in French takes the names of DefaultFurnitureCatalog_fr.json over the base ones (CoreTools.js getStringFromKey)', () => {
  const page = fresh('fr_FR');
  const preferences = new page.DefaultUserPreferences();
  const base = json('DefaultFurnitureCatalog.json');
  const french = json('DefaultFurnitureCatalog_fr.json');
  assert.equal(preferences.getLanguage(), 'fr');
  const names = plain(preferences.getFurnitureCatalog().getCategories())
    .flatMap((category) => plain(category.getFurniture()).map((piece) => [category.getName(), piece.getName()]));
  const keys = Object.keys(base).filter((key) => /^name#\d+$/.test(key));
  const expected = keys.map((key) => {
    const index = key.slice(5);
    return [french[`category#${index}`] ?? base[`category#${index}`], french[key] ?? base[key]];
  });
  assert.deepEqual(names.sort(), expected.sort());
  assert.ok(names.some(([category, name]) => category === 'Divers' && name === 'Boîte')); // base: Miscellaneous, Box
  assert.deepEqual(page.XMLHttpRequest.requests.slice(0, 3).map((url) => path.basename(url)),
    ['DefaultFurnitureCatalog_fr_FR.json', 'DefaultFurnitureCatalog_fr.json', 'DefaultFurnitureCatalog.json']);
});

test('DefaultUserPreferences.write() does nothing (UP:1215-1217, UP:145-147)', () => {
  const page = fresh('en');
  const preferences = new page.DefaultUserPreferences(false, 'en');
  preferences.setMagnetismEnabled(false);
  preferences.write();
  assert.deepEqual(page.localStorage.writes, []);
  assert.deepEqual(page.timers, []);
});

test('RecordedUserPreferences writes its preferences as JSON to localStorage and reads them back (UP:1319-1355, 1446-1565, 1790-1915)', () => {
  const page = fresh('en');
  const key = 'localstorage://preferences'; // LocalStorageURLContent.LOCAL_STORAGE_PREFIX, URLContent.js:560
  const configuration = { writePreferencesURL: key, readPreferencesURL: key, defaultUserLanguage: 'en' };
  // Nothing stored: the preferences are the default ones (UP:1351-1353, updatePreferencesFromProperties with the default values)
  const first = new page.RecordedUserPreferences(configuration);
  assert.equal(first.getLengthUnit(), page.LengthUnit.CENTIMETER);
  assert.equal(first.isMagnetismEnabled(), true);
  assert.equal(first.getNewWallThickness(), 7.5);
  assert.deepEqual(page.localStorage.writes, []);
  // A change of a written property marks the preferences to write (UP:1569-1590); write() stores one JSON document
  first.write();
  assert.deepEqual(page.localStorage.writes, []); // nothing changed since the constructor: nothing to write
  first.setUnit(page.LengthUnit.INCH);
  first.setMagnetismEnabled(false);
  first.setNewWallThickness(9);
  first.setLanguage('fr');
  first.write();
  assert.equal(page.localStorage.writes.length, 1);
  const [writtenKey, writtenValue] = page.localStorage.writes[0];
  assert.equal(writtenKey, 'preferences'); // the URL without its prefix (UP:1908)
  const stored = JSON.parse(writtenValue);
  assert.equal(stored.unit, 'INCH'); // UP:1800
  assert.equal(stored.magnetismEnabled, 'false'); // UP:1819: every boolean and number is written as a string
  assert.equal(stored.newWallThickness, '9'); // UP:1836
  assert.equal(stored.language, 'fr'); // UP:1799
  assert.equal(stored.wallPattern, 'hatchUp'); // UP:1831
  // A second instance reads the document back (UP:1596-1612)
  const second = new page.RecordedUserPreferences(configuration);
  assert.equal(second.getLengthUnit(), page.LengthUnit.INCH);
  assert.equal(second.isMagnetismEnabled(), false);
  assert.equal(second.getNewWallThickness(), 9);
  assert.equal(second.getLanguage(), 'fr');
  assert.equal(second.getWallPattern().getName(), 'hatchUp');
  // The 500 ms bookkeeping after a write (UP:1888-1892) was scheduled, never run
  assert.equal(page.timers.length, 1);
  assert.equal(page.timers[0][1], 500);
});

test('UserPreferences.setSupportedLanguages fires LANGUAGE with the new language when the supported languages change the language (UserPreferences.java:316-327, 365-372; defect 361)', () => {
  const page = fresh('en');
  const preferences = new page.UserPreferences();
  const events = recorder(preferences, 'SUPPORTED_LANGUAGES', 'LANGUAGE');
  assert.equal(preferences.getLanguage(), 'en');
  // the default locale is German and 'en' is no longer supported: initSupportedLanguages (UP:91-127) takes the locale's language
  page.Locales.setDefault('de');
  preferences.setSupportedLanguages(['de', 'fr']);
  assert.equal(preferences.getLanguage(), 'de');
  // UserPreferences.java:324-325: firePropertyChange(LANGUAGE.name(), oldLanguage, language), the new language
  assert.deepEqual(events.map(([name]) => name), ['SUPPORTED_LANGUAGES', 'LANGUAGE']);
  assert.deepEqual(plain(events[0][2]), ['de', 'fr']);
  assert.deepEqual(events[1], ['LANGUAGE', 'en', 'de']);
});

test('UserPreferences.setAutoCompletionStrings fires only when the list differs, comparing the lists element by element as List.equals does (UserPreferences.java:1219-1226; defect 362)', () => {
  const page = fresh('en');
  const preferences = new page.UserPreferences();
  const events = recorder(preferences, 'AUTO_COMPLETION_STRINGS');
  preferences.setAutoCompletionStrings('LevelName', ['A', 'B']); // nothing held: List.equals(null) is false, so it fires (:1221)
  preferences.setAutoCompletionStrings('LevelName', ['A', 'B']); // another list, equal: nothing
  preferences.setAutoCompletionStrings('LevelName', ['A', 'C']); // an element differs
  preferences.setAutoCompletionStrings('LevelName', ['A']); // a shorter list
  preferences.setAutoCompletionStrings('LevelName', []);
  preferences.setAutoCompletionStrings('LevelName', []); // equal: nothing
  preferences.setAutoCompletionStrings('Other', []); // nothing held under that property: fires, as an empty list is not null
  assert.deepEqual(events, [['AUTO_COMPLETION_STRINGS', null, 'LevelName'], ['AUTO_COMPLETION_STRINGS', null, 'LevelName'],
    ['AUTO_COMPLETION_STRINGS', null, 'LevelName'], ['AUTO_COMPLETION_STRINGS', null, 'LevelName'], ['AUTO_COMPLETION_STRINGS', null, 'Other']]);
  assert.deepEqual(plain(preferences.getAutoCompletionStrings('LevelName')), []);
  // addAutoCompletionString (UserPreferences.java:1199-1213): the first 'Z' goes through setAutoCompletionStrings' comparison (a new list differs from the
  // empty one held, so it fires); the second returns at `contains` (:1205-1208) and fires nothing
  preferences.addAutoCompletionString('LevelName', 'Z');
  preferences.addAutoCompletionString('LevelName', 'Z');
  assert.equal(events.length, 6);
  assert.deepEqual(plain(preferences.getAutoCompletionStrings('LevelName')), ['Z']);
});

test('RecordedUserPreferences takes the rulersVisible default from the default preferences\' isRulersVisible (FileUserPreferences.java:318; defect 363)', () => {
  const page = fresh('en');
  // both defaults are true in the page's DefaultUserPreferences: give it a default that tells them apart (the page's class, not the core)
  page.DefaultUserPreferences.prototype.isRulersVisible = () => false;
  const key = 'localstorage://preferences';
  const preferences = new page.RecordedUserPreferences({ writePreferencesURL: key, readPreferencesURL: key, defaultUserLanguage: 'en' });
  assert.equal(preferences.isMagnetismEnabled(), true);
  assert.equal(preferences.isRulersVisible(), false);
});

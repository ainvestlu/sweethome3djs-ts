// ResourceAction (sh3djs/src/view/ResourceAction.ts, the view project: page-code wave, plan 3b, Task 6), against the references of ruling P3b-E:
//  - the Java at bb90e71, `git show bb90e71:sh3d/src/com/eteks/sweethome3d/swing/ResourceAction.java` (cited RA:<line>) for the properties an action reads and the order it puts them
//    (readActionProperties, RA:117-156), the properties' keys and getOptionalString (RA:162-178), and `SwingTools.java` (cited ST:<line>) for getLocalizedLabelText (ST:382-407): the
//    label rule is OpenJDK 21's, the rows of tests/unit/fixtures/page/resource-action/java-output.txt (its "#" lines are the program and the command that regenerates it);
//  - the JavaScript at the base, `git show 9915b72:sh3djs/src/ResourceAction.js` (cited JS:<line>), for what has no Java original: the values of an icon (a URL text) and of an accelerator and a
//    mnemonic (their text) where Java stores an ImageIcon, a KeyStroke and an Integer (JS:89-113), getURL (JS:160-166), actionPerformed with a controller (JS:188-195).
// Numbered defects (docs/FORK.md): with no default language (navigator.language of three letters, `Locales.getDefault()` null) the base threw a TypeError from getLocalizedLabelText, which
// getOptionalString swallowed, so every name of every action was null (JS:149-155: defect 639); a language of three letters that begins with zh, ja, ko or uk (kok_IN) lost a bracketed
// letter, where Java compares the whole language (ST:388-393: defect 640).
// Ours, not the base's (rulings P3b-T6-n, docs/REFACTOR.md): the unreachable shift of the arguments when `enabled` is omitted and the listener's `resourceAction == null` branch are gone.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { javaClassOf, loadCore, plain } from '../support/core.mjs';
import { SCRIPT_FOLDER } from '../support/browser-stubs.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const RESOURCES = path.join(ROOT, 'sh3djs', 'resources');
const json = (name) => JSON.parse(fs.readFileSync(path.join(RESOURCES, name), 'utf8'));
const unescape = (text) => text.replace(/\\(\\|u[0-9a-f]{4})/g, (m, e) => (e === '\\' ? '\\' : String.fromCharCode(parseInt(e.slice(1), 16))));
const LABEL_ROWS = fs.readFileSync(path.join(ROOT, 'tests', 'unit', 'fixtures', 'page', 'resource-action', 'java-output.txt'), 'utf8')
  .split('\n').filter((line) => line.startsWith('L\t')).map((line) => line.split('\t').slice(1).map(unescape));

const page = loadCore({ application: ['UserPreferences.js', 'DefaultFurnitureCatalog.js', 'DefaultTexturesCatalog.js'], stubs: ['XMLHttpRequest', 'localStorage', 'setTimeout', 'navigator'] });
const { ResourceAction, AbstractAction } = page;

/** Preferences whose localized strings are the given ones; `asked` lists the (family, key, arguments) of every getLocalizedString. A key that is not given is Java's IllegalArgumentException. */
function preferencesOf(strings) {
  const asked = [];
  class Strings extends page.UserPreferences {
    getLocalizedString(resourceClass, key, ...args) {
      asked.push([resourceClass, key, args]);
      if (typeof strings[key] === 'function') return strings[key]();
      if (!Object.hasOwn(strings, key)) throw new page.IllegalArgumentError(`Can't find resource bundle for ${key}`);
      return strings[key];
    }
  }
  const preferences = new Strings();
  preferences.asked = asked;
  return preferences;
}
const setLinux = () => { page.navigator.platform = 'Linux x86_64'; };

const SAVE = {
  'SAVE.Name': 'Save', 'SAVE.Popup': 'Save home', 'SAVE.ShortDescription': 'Save the home', 'SAVE.LongDescription': 'Save the home in its file',
  'SAVE.SmallIcon': 'resources/actions/save.svg', 'SAVE.ToolBarIcon': 'resources/actions/save-big.svg',
  'SAVE.AcceleratorKey.Linux': 'ctrl L', 'SAVE.AcceleratorKey.Mac OS X': 'meta S', 'SAVE.AcceleratorKey': 'control S', 'SAVE.MnemonicKey': 'S',
};

test('the property keys are the Strings of ResourceAction.java (RA:45-52), and the JS edition\'s ToggleButtonGroup stands for ToggleButtonModel, and UnlocalizedName, which no code reads, is not carried', () => {
  assert.deepEqual([ResourceAction.RESOURCE_CLASS, ResourceAction.RESOURCE_PREFIX, ResourceAction.VISIBLE, ResourceAction.POPUP, ResourceAction.TOOL_BAR_ICON],
    ['ResourceClass', 'ResourcePrefix', 'Visible', 'Popup', 'ToolBarIcon']);
  assert.equal(ResourceAction.TOGGLE_BUTTON_GROUP, 'ToggleButtonGroup');
  assert.equal(ResourceAction.UNLOCALIZED_NAME, undefined);
});

test('an action reads the class, the prefix, the visibility and the nine properties in the order of RA:79-81 and RA:121-154, asking the keys in that order, the operating system\'s accelerator first (RA:141-148)', () => {
  setLinux();
  const preferences = preferencesOf(SAVE);
  const action = new ResourceAction(preferences, 'HomePane', 'SAVE', true);
  assert.deepEqual(plain(action.getKeys()), ['ResourceClass', 'ResourcePrefix', 'Visible', 'Name', 'Default', 'Popup', 'ShortDescription', 'LongDescription', 'SmallIcon', 'ToolBarIcon', 'AcceleratorKey', 'MnemonicKey']);
  const values = Object.fromEntries(plain(action.getKeys()).map((key) => [key, action.getValue(key)]));
  assert.deepEqual(values, {
    ResourceClass: 'HomePane', ResourcePrefix: 'SAVE', Visible: true, Name: 'Save', Default: 'Save', Popup: 'Save home', ShortDescription: 'Save the home',
    LongDescription: 'Save the home in its file', SmallIcon: 'resources/actions/save.svg', ToolBarIcon: 'resources/actions/save-big.svg', AcceleratorKey: 'ctrl L', MnemonicKey: 'S',
  });
  // the keys are the prefix and a dot, then the property name; Linux's accelerator was found, so the default one was never asked
  assert.deepEqual(preferences.asked.map(([family, key]) => `${family} ${key}`), ['Name', 'Popup', 'ShortDescription', 'LongDescription', 'SmallIcon', 'ToolBarIcon', 'AcceleratorKey.Linux', 'MnemonicKey']
    .map((key) => `HomePane SAVE.${key}`));
});

test('the accelerator of the system is read first, then the default one (RA:141-148: System.getProperty("os.name") here OperatingSystem.getName()); neither leaves the property unset', () => {
  page.navigator.platform = 'MacIntel';
  assert.equal(new ResourceAction(preferencesOf(SAVE), 'HomePane', 'SAVE').getValue('AcceleratorKey'), 'meta S');
  setLinux();
  const { 'SAVE.AcceleratorKey.Linux': ignored, ...withoutLinux } = SAVE;
  const preferences = preferencesOf(withoutLinux);
  assert.equal(new ResourceAction(preferences, 'HomePane', 'SAVE').getValue('AcceleratorKey'), 'control S');
  assert.deepEqual(preferences.asked.slice(6, 8).map(([, key]) => key), ['SAVE.AcceleratorKey.Linux', 'SAVE.AcceleratorKey']);
  const { 'SAVE.AcceleratorKey': ignoredToo, ...withoutAny } = withoutLinux;
  const action = new ResourceAction(preferencesOf(withoutAny), 'HomePane', 'SAVE');
  assert.equal(action.getValue('AcceleratorKey'), null);
  assert.equal(plain(action.getKeys()).includes('AcceleratorKey'), false);
});

test('a missing, empty or failing text leaves the property null and the key unset (RA:162-178: a missing key is an IllegalArgumentException, an empty text is null); the base swallowed every error, kept (ruling P3b-T6-3)', () => {
  const action = new ResourceAction(preferencesOf({ 'X.Name': '', 'X.Popup': () => { throw new TypeError('not a bundle'); }, 'X.ShortDescription': 'Short' }), 'HomePane', 'X');
  assert.deepEqual(plain(action.getKeys()), ['ResourceClass', 'ResourcePrefix', 'Visible', 'ShortDescription']);
  assert.deepEqual([action.getValue('Name'), action.getValue('Default'), action.getValue('Popup'), action.getValue('ShortDescription'), action.getValue('LongDescription')], [null, null, null, 'Short', null]);
});

test('icons, accelerator and mnemonic are the texts of the resource, not Java\'s ImageIcon, KeyStroke and Integer (JS:89-113, kept: the JS edition has none of those classes)', () => {
  setLinux();
  const action = new ResourceAction(preferencesOf(SAVE), 'HomePane', 'SAVE');
  assert.deepEqual([typeof action.getValue('SmallIcon'), typeof action.getValue('ToolBarIcon'), typeof action.getValue('AcceleratorKey'), typeof action.getValue('MnemonicKey')], ['string', 'string', 'string', 'string']);
});

test('an action is disabled unless it is created enabled (RA:55-88: the three-argument constructor gives false); the controller arguments follow', () => {
  const preferences = preferencesOf(SAVE);
  assert.equal(new ResourceAction(preferences, 'HomePane', 'SAVE').isEnabled(), false);
  assert.equal(new ResourceAction(preferences, 'HomePane', 'SAVE', true).isEnabled(), true);
  assert.equal(new ResourceAction(preferences, 'HomePane', 'SAVE', false, {}, 'save', []).isEnabled(), false);
  assert.equal(new ResourceAction(preferences, 'HomePane', 'SAVE', true) instanceof AbstractAction, true);
  assert.equal(new ResourceAction(preferences, 'HomePane', 'SAVE', true) instanceof ResourceAction, true);
});

test('the class is a subclass of AbstractAction that keeps its name and its constants', () => {
  assert.equal(ResourceAction.name, 'ResourceAction');
  assert.equal(Object.getPrototypeOf(ResourceAction.prototype), AbstractAction.prototype);
  assert.equal(AbstractAction.NAME, 'Name');
});

test('a change of the LANGUAGE reads the properties again, from the class and the prefix the action holds, and tells the changes in the order of RA:121-154 (RA:94-112); another property does not', () => {
  setLinux();
  const strings = { ...SAVE };
  const preferences = preferencesOf(new Proxy(strings, {}));
  const action = new ResourceAction(preferences, 'HomePane', 'SAVE', true);
  const events = [];
  action.addPropertyChangeListener((ev) => events.push([ev.getPropertyName(), ev.getOldValue(), ev.getNewValue()]));
  preferences.asked.length = 0;
  preferences.propertyChangeSupport.firePropertyChange('LENGTH_UNIT', 'a', 'b');
  assert.deepEqual([events, preferences.asked], [[], []]);
  Object.assign(strings, { 'SAVE.Name': 'Guardar', 'SAVE.ShortDescription': 'Guardar la casa', 'SAVE.LongDescription': undefined, 'SAVE.MnemonicKey': 'G' });
  delete strings['SAVE.LongDescription'];
  preferences.propertyChangeSupport.firePropertyChange('LANGUAGE', 'en', 'es');
  assert.deepEqual(events, [['Name', 'Save', 'Guardar'], ['Default', 'Save', 'Guardar'], ['ShortDescription', 'Save the home', 'Guardar la casa'], ['LongDescription', 'Save the home in its file', null], ['MnemonicKey', 'S', 'G']]);
  assert.equal(preferences.asked.length, 8);
  // a class and a prefix put again are read in place of the first ones (RA:108-109: getValue(RESOURCE_CLASS), getValue(RESOURCE_PREFIX))
  action.putValue('ResourcePrefix', 'OPEN');
  preferences.asked.length = 0;
  preferences.propertyChangeSupport.firePropertyChange('LANGUAGE', 'es', 'en');
  assert.equal(preferences.asked[0][1], 'OPEN.Name');
});

test('with the real preferences and resources the action has the English texts and, after setLanguage, the French ones (localization.json, localization_fr.json)', () => {
  const english = json('localization.json');
  const french = json('localization_fr.json');
  page.Locales.setDefault('en');
  const preferences = new page.DefaultUserPreferences(false, 'en');
  // HomePane is a JS function whose __class names its Java class (UserPreferences.js:333-337)
  const HomePane = Object.assign(function HomePane() {}, { __class: 'com.eteks.sweethome3d.swing.HomePane' });
  setLinux();
  const action = new ResourceAction(preferences, HomePane, 'SAVE', true);
  assert.equal(action.getValue('ResourceClass'), HomePane);
  assert.deepEqual([action.getValue('Name'), action.getValue('ShortDescription'), action.getValue('SmallIcon'), action.getValue('MnemonicKey'), action.getValue('LongDescription')],
    [english['HomePane.SAVE.Name'], english['HomePane.SAVE.ShortDescription'], english['HomePane.SAVE.SmallIcon'], english['HomePane.SAVE.MnemonicKey'], null]);
  assert.equal(Object.hasOwn(english, 'HomePane.SAVE.AcceleratorKey'), false);
  assert.equal(action.getValue('AcceleratorKey'), null);
  const events = [];
  action.addPropertyChangeListener((ev) => events.push(ev.getPropertyName()));
  preferences.setLanguage('fr');
  assert.equal(action.getValue('Name'), french['HomePane.SAVE.Name']);
  assert.notEqual(french['HomePane.SAVE.Name'], english['HomePane.SAVE.Name']);
  assert.equal(action.getValue('Default'), french['HomePane.SAVE.Name']);
  assert.equal(events[0], 'Name');
  assert.equal(events[1], 'Default');
  page.Locales.setDefault('en');
});

test('getLocalizedLabelText gives what SwingTools.getLocalizedLabelText gives for the language (the rows of OpenJDK 21, the Mac OS X condition aside: ruling P3b-T6-2)', () => {
  assert.equal(LABEL_ROWS.length, 200);
  for (const [language, text, expected] of LABEL_ROWS) {
    // the constructor of UserPreferences sets the default locale to its own language: the preferences come first
    const preferences = preferencesOf({ key: text });
    page.Locales.setDefault(language);
    assert.equal(ResourceAction.getLocalizedLabelText(preferences, 'Family', 'key'), expected, `${language} ${JSON.stringify(text)}`);
  }
  page.Locales.setDefault('en');
});

test('a language with a country is the language of the rule: zh_CN, ja_JP, ko_KR and uk_UA strip a bracketed capital, en_US and kok_IN do not (defect 640: kok_IN began with ko)', () => {
  const label = (language) => {
    const preferences = preferencesOf({ k: 'Save(S)' });
    page.Locales.setDefault(language);
    return ResourceAction.getLocalizedLabelText(preferences, 'F', 'k');
  };
  assert.deepEqual(['zh_CN', 'ja_JP', 'ko_KR', 'uk_UA'].map(label), ['Save', 'Save', 'Save', 'Save']);
  assert.deepEqual(['en_US', 'kok_IN', 'ukr_UA'].map(label), ['Save(S)', 'Save(S)', 'Save(S)']);
  page.Locales.setDefault('en');
});

const withoutDefaultLanguage = (body) => {
  page.window.defaultLocaleLanguageAndCountry = undefined;
  page.navigator.language = 'fil';
  try {
    assert.equal(page.Locales.getDefault(), null);
    body();
  } finally {
    delete page.navigator.language;
    page.Locales.setDefault('en');
  }
};

test('with no default language (a browser language of three letters) the text stays as it is (defect 639; ST:388-393: Locale "fil" has the language fil, and the rule is not applied to it)', () => {
  const preferences = preferencesOf({ k: 'Save(S)' });
  withoutDefaultLanguage(() => assert.equal(ResourceAction.getLocalizedLabelText(preferences, 'F', 'k'), 'Save(S)'));
});

test('with no default language the actions keep their names (defect 639; the base\'s TypeError was swallowed by getOptionalString, JS:129-141, so every Name was null)', () => {
  const preferences = preferencesOf(SAVE);
  withoutDefaultLanguage(() => {
    const action = new ResourceAction(preferences, 'HomePane', 'SAVE');
    assert.deepEqual([action.getValue('Name'), action.getValue('Default'), action.getValue('Popup')], ['Save', 'Save', 'Save home']);
  });
});

test('the parameters of a label go to the preferences as one array, and none as one undefined (JS:146, UserPreferences.js:324-337)', () => {
  const preferences = preferencesOf({ key: 'x' });
  ResourceAction.getLocalizedLabelText(preferences, 'Family', 'key', ['a', 'b']);
  ResourceAction.getLocalizedLabelText(preferences, 'Family', 'key');
  assert.deepEqual(plain(preferences.asked.map(([family, key, args]) => [family, key, args.length, Array.isArray(args[0]) ? plain(args[0]) : args[0]])), [['Family', 'key', 1, ['a', 'b']], ['Family', 'key', 1, undefined]]);
  assert.throws(() => ResourceAction.getLocalizedLabelText(preferencesOf({}), 'Family', 'missing'), (error) => error instanceof page.IllegalArgumentError);
});

test('getURL gives the script folder before a relative URL, an absolute one as it is, and null for no value (JS:160-166); a value that is not a text is a TypeError, as the base\'s indexOf', () => {
  setLinux();
  const action = new ResourceAction(preferencesOf({ ...SAVE, 'SAVE.ToolBarIcon': 'https://example.test/big.svg' }), 'HomePane', 'SAVE');
  assert.equal(action.getURL('SmallIcon'), `${SCRIPT_FOLDER}resources/actions/save.svg`);
  assert.equal(action.getURL('ToolBarIcon'), 'https://example.test/big.svg');
  assert.equal(action.getURL('Nothing'), null);
  assert.throws(() => action.getURL('Visible'), (error) => error.name === 'TypeError');
});

test('actionPerformed calls the method of the controller named by controllerMethod, on the controller, with the parameters, and gives its result (JS:188-195)', () => {
  const calls = [];
  const controller = { open(...args) { calls.push([this === controller, args]); return 'done'; }, close() { calls.push(['close', arguments.length]); } };
  const preferences = preferencesOf(SAVE);
  assert.equal(new ResourceAction(preferences, 'HomePane', 'SAVE', true, controller, 'open', [1, 'two']).actionPerformed({ type: 'click' }), 'done');
  new ResourceAction(preferences, 'HomePane', 'SAVE', true, controller, 'close').actionPerformed();
  assert.deepEqual(calls, [[true, [1, 'two']], ['close', 0]]);
});

test('actionPerformed with no controller or no method throws an UnsupportedOperationError (RA:184-186), and a controller without that method a TypeError (JS:189)', () => {
  const preferences = preferencesOf(SAVE);
  const unsupported = (error) => javaClassOf(error) === 'java.lang.UnsupportedOperationException';
  assert.throws(() => new ResourceAction(preferences, 'HomePane', 'SAVE').actionPerformed(), unsupported);
  assert.throws(() => new ResourceAction(preferences, 'HomePane', 'SAVE', true, {}, undefined).actionPerformed(), unsupported);
  assert.throws(() => new ResourceAction(preferences, 'HomePane', 'SAVE', true, undefined, 'open').actionPerformed({ type: 'click' }), unsupported);
  assert.throws(() => new ResourceAction(preferences, 'HomePane', 'SAVE', true, { open: 1 }, 'open').actionPerformed(), (error) => error.name === 'TypeError');
  assert.throws(() => new ResourceAction(preferences, 'HomePane', 'SAVE', true, {}, 'open').actionPerformed(), (error) => error.name === 'TypeError');
});

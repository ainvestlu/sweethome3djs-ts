// Unit tests of the core's ImportedTextureWizardController (sh3djs/src/core/viewcontroller/ImportedTextureWizardController.ts).
// Expected values: ImportedTextureWizardController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/ImportedTextureWizardController.java`), cited ITWC:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore } from '../../support/core.mjs';
import { contentManager, recorder, recordingViewFactory, testPreferences } from '../../support/controller-doubles.mjs';
import { javaSection, tracer, withoutRuntimeNpeMessages } from '../../support/wizard-trace.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
const { ImportedTextureWizardController, CatalogTexture, URLContent, TexturesCatalog, TexturesCategory } = page;
const { Step, TextureImageStepState, TextureAttributesStepState, ImportedTextureWizardStepState } = ImportedTextureWizardController;
const image = new URLContent('test://texture.png');
const PageTypeError = vm.runInContext('TypeError', page); // the page's TypeError (its own realm): Java's NullPointerException

function setUp() {
  const preferences = testPreferences(page);
  const catalog = new TexturesCatalog();
  preferences.setTexturesCatalog(catalog);
  const factory = recordingViewFactory();
  return { preferences, catalog, factory, manager: contentManager() };
}

const constructors = [
  ['ImportedTextureWizardController(UserPreferences, ViewFactory, ContentManager)', 'ITWC:65-69',
    (c, texture) => new ImportedTextureWizardController(c.preferences, c.factory, c.manager), null, null, 'importTextureWizard.title'],
  ['ImportedTextureWizardController(String, UserPreferences, ViewFactory, ContentManager)', 'ITWC:75-80',
    (c) => new ImportedTextureWizardController('wood', c.preferences, c.factory, c.manager), null, 'wood', 'importTextureWizard.title'],
  ['ImportedTextureWizardController(CatalogTexture, UserPreferences, ViewFactory, ContentManager)', 'ITWC:85-90',
    (c, texture) => new ImportedTextureWizardController(texture, c.preferences, c.factory, c.manager), 'texture', null, 'modifyTextureWizard.title'],
];
for (const [name, cite, make, expectedTexture, expectedName, title] of constructors) {
  test(`${name} goes to the private constructor with the other argument null, titles the wizard and enters the image step (${cite}, 92-112)`, () => {
    const c = setUp();
    const texture = new CatalogTexture('Oak', image, 10, 20);
    const controller = make(c, texture);
    assert.equal(controller.getTitle(), title); // ITWC:104-107
    assert.equal(controller.getContentManager(), c.manager); // ITWC:102, 132-134
    // ITWC:109-111: the image step is the first state
    assert.equal(controller.getStep(), Step.IMAGE);
    assert.deepEqual([controller.isBackStepEnabled(), controller.isNextStepEnabled(), controller.isLastStep()], [false, false, false]);
    // ITWC:164-165: the steps view receives the texture and the name the constructor kept
    const stepsViews = c.factory.calls.filter((call) => call[0] === 'createImportedTextureWizardStepsView');
    assert.equal(stepsViews.length, 1);
    assert.equal(stepsViews[0][1], expectedTexture === 'texture' ? texture : null);
    assert.equal(stepsViews[0][2], expectedName);
    assert.equal(stepsViews[0][3], c.preferences);
    assert.equal(stepsViews[0][4], controller);
  });
}

test('ImportedTextureWizardController.ImportedTextureWizardStepState() enters its step, shows the steps view and the wizard icon (ITWC:329-348)', () => {
  const c = setUp();
  const controller = new ImportedTextureWizardController(c.preferences, c.factory, c.manager);
  class AttributesLike extends ImportedTextureWizardStepState {
    getStep() { return Step.ATTRIBUTES; }
  }
  const state = new AttributesLike(controller);
  state.enter(); // ITWC:335-337
  assert.equal(controller.getStep(), Step.ATTRIBUTES);
  assert.equal(state.getView(), controller.getStepsView()); // ITWC:340-342
  assert.equal(state.getIcon(), 'resources/importedTextureWizard.png'); // ITWC:330, 345-347
});

test('ImportedTextureWizardController.TextureImageStepState() enables the next step with an image and goes to the attributes step (ITWC:353-379)', () => {
  const c = setUp();
  const controller = new ImportedTextureWizardController(c.preferences, c.factory, c.manager);
  const state = new TextureImageStepState(controller);
  state.enter(); // ITWC:364-368: first step, next enabled iff there is an image
  assert.equal(state.getStep(), Step.IMAGE); // ITWC:370-373
  assert.equal(state.isFirstStep(), true);
  assert.equal(state.isNextStepEnabled(), false);
  controller.setImage(image); // ITWC:355-360: the constructor's IMAGE listener
  assert.equal(state.isNextStepEnabled(), true);
  controller.setImage(null);
  assert.equal(state.isNextStepEnabled(), false);
  controller.setImage(image);
  controller.goToNextStep(); // ITWC:375-378 (through the controller's current state, the one it built)
  assert.equal(controller.getStep(), Step.ATTRIBUTES);
  assert.equal(controller.isLastStep(), true);
  assert.equal(controller.isBackStepEnabled(), true);
});

test('ImportedTextureWizardController.TextureAttributesStepState() follows the name and category, keeps the ratio between width and height, and stops on exit (ITWC:384-444)', () => {
  const c = setUp();
  const controller = new ImportedTextureWizardController(c.preferences, c.factory, c.manager);
  controller.setImage(image);
  controller.setWidth(100);
  controller.setHeight(50);
  controller.goToNextStep(); // enters the attributes step (ITWC:413-425)
  assert.equal(controller.isNextStepEnabled(), false); // ITWC:424: no name, no category
  controller.setName('Oak');
  assert.equal(controller.isNextStepEnabled(), false);
  controller.setCategory(new TexturesCategory('Wood'));
  assert.equal(controller.isNextStepEnabled(), true); // ITWC:406-411, 319-323
  // ITWC:390-405: a new width scales the height by the same ratio, and the other way round
  controller.setWidth(200);
  assert.equal(controller.getHeight(), 100);
  controller.setHeight(25);
  assert.equal(controller.getWidth(), 50);
  controller.goBackToPreviousStep(); // ITWC:432-435
  assert.equal(controller.getStep(), Step.IMAGE);
  // ITWC:437-443: the attributes step's listeners are gone
  controller.setWidth(500);
  assert.equal(controller.getHeight(), 25);
  controller.setName('');
  assert.equal(controller.isNextStepEnabled(), true); // the image step: an image is set
  const state = new TextureAttributesStepState(controller);
  assert.equal(state.getStep(), Step.ATTRIBUTES); // ITWC:427-430
});

test('ImportedTextureWizardController.setWidth(float) and setHeight(float) take the float of the numbers they are given (ITWC:290-314; defect 306)', () => {
  const c = setUp();
  const controller = new ImportedTextureWizardController(c.preferences, c.factory, c.manager);
  const events = recorder();
  controller.addPropertyChangeListener('WIDTH', events);
  controller.addPropertyChangeListener('HEIGHT', events);
  // Printed by OpenJDK 21 on bb90e71 (tests/unit/fixtures/wizard/java-output.txt, "@ ITWC drive"): WIDTH 0.0 -> 10.1 and HEIGHT 0.0 ->
  // 20.3, the floats, read back here with Math.fround
  controller.setWidth(10.1);
  controller.setHeight(20.3);
  controller.setWidth(10.1); // the same float: nothing fired (ITWC:291)
  assert.deepEqual([controller.getWidth(), controller.getHeight()], [Math.fround(10.1), Math.fround(20.3)]);
  assert.deepEqual(events.events, [['WIDTH', 0, Math.fround(10.1)], ['HEIGHT', 0, Math.fround(20.3)]]);
});

test('ImportedTextureWizardController\'s attributes step keeps the ratio with a float quotient and a float product (ITWC:390-405; defect 307)', () => {
  const c = setUp();
  const controller = new ImportedTextureWizardController(c.preferences, c.factory, c.manager);
  controller.setImage(image);
  controller.setWidth(1234.567);
  controller.setHeight(2880.6562);
  controller.goToNextStep();
  // Printed by OpenJDK 21 on bb90e71 ("@ ITWC ratios", setHeight -0.1): the width becomes 1234.567f * (-0.1f / 2880.6562f) computed in
  // floats, -0.042857148; the quotient taken as a double gives -0.042857144
  controller.setHeight(-0.1);
  assert.equal(controller.getWidth(), Math.fround(-0.042857148));
  assert.equal(page.Floats.toString(controller.getWidth()), '-0.042857148');
});

// The scenarios of the Java program of tests/unit/fixtures/wizard/java-output.txt ("@ ITWC ..." sections), played on the core: the
// same calls, the same trace (tests/unit/support/wizard-trace.mjs), compared line by line with what OpenJDK 21 printed on bb90e71.
const TX_KINDS = {
  BACK_STEP_ENABLED: 'value', NEXT_STEP_ENABLED: 'value', LAST_STEP: 'value', STEP_VIEW: 'value', STEP_ICON: 'value', TITLE: 'value',
  RESIZABLE: 'value', STEP: Step, IMAGE: 'value', NAME: 'value', CATEGORY: 'value', CREATOR: 'value', WIDTH: 'float', HEIGHT: 'float',
};

function txState(t, c) {
  return `S step=${Step[c.getStep()]} ${t.buttons(c)} image=${t.value(c.getImage())} name=${t.value(c.getName())}`
    + ` category=${t.value(c.getCategory())} creator=${t.value(c.getCreator())} width=${t.float(c.getWidth())} height=${t.float(c.getHeight())}`
    + ` valid=${c.isTextureNameValid()}`;
}

function txCatalog(t, catalog) {
  return ['C', ...catalog.getCategories().map((category) => [`${category.getName()}:`, ...category.getTextures().map((texture) =>
    `[${t.value(texture.getId())} ${t.value(texture.getName())} ${t.value(texture.getImage())} ${t.float(texture.getWidth())}`
    + ` ${t.float(texture.getHeight())} ${t.value(texture.getCreator())} ${texture.isModifiable()}]`)].join(' '))].join(' ');
}

function listenTexture(t, c) {
  t.listenAll(c, TX_KINDS);
  return c;
}

test('ImportedTextureWizardController\'s three constructors, given a texture, a name or null, title the wizard and make the steps view as Java does (ITWC:62-112; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const a = t.label(new URLContent('file:/a.png'), 'a.png');
  const c = setUp();
  const factory = t.factory();
  const oak = t.label(new CatalogTexture('Oak', a, 10, 20), 'oak');
  t.line(txState(t, new ImportedTextureWizardController(c.preferences, factory, null)));
  t.line(txState(t, new ImportedTextureWizardController('wood', c.preferences, factory, null)));
  t.line(txState(t, new ImportedTextureWizardController(oak, c.preferences, factory, null)));
  // a null String and a null CatalogTexture: both give the private constructor two nulls (ITWC:79, 89)
  t.line(txState(t, new ImportedTextureWizardController(null, c.preferences, factory, null)));
  t.line(txState(t, new ImportedTextureWizardController(null, c.preferences, factory, null)));
  assert.deepEqual(t.lines, javaSection('ITWC constructors'));
});

test('ImportedTextureWizardController driven back and forth keeps Java\'s steps, buttons, floats and ratios, and finish() adds the texture to the catalogue (ITWC:92-445, WC:245-260; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const a = t.label(new URLContent('file:/a.png'), 'a.png');
  const b = t.label(new URLContent('file:/b.png'), 'b.png');
  const { preferences, catalog } = setUp();
  const factory = t.factory();
  const wood = t.label(new TexturesCategory('Wood'), 'wood');
  const c = listenTexture(t, new ImportedTextureWizardController(preferences, factory, null));
  t.line(txState(t, c));
  t.act('setWidth 10.1', () => c.setWidth(10.1));
  t.act('setHeight 20.3', () => c.setHeight(20.3)); t.line(txState(t, c));
  t.act('goToNextStep', () => c.goToNextStep()); t.line(txState(t, c));
  t.act('setImage a', () => c.setImage(a)); t.line(txState(t, c));
  t.act('goToNextStep', () => c.goToNextStep()); t.line(txState(t, c));
  t.act('setName Oak', () => c.setName('Oak')); t.line(txState(t, c));
  t.act('setCategory wood', () => c.setCategory(wood)); t.line(txState(t, c));
  t.act('setWidth 15.7', () => c.setWidth(15.7)); t.line(txState(t, c));
  t.act('setHeight 7.3', () => c.setHeight(7.3)); t.line(txState(t, c));
  t.act('setCreator me', () => c.setCreator('me')); t.line(txState(t, c));
  t.act('goBackToPreviousStep', () => c.goBackToPreviousStep()); t.line(txState(t, c));
  t.act('setWidth 3', () => c.setWidth(3)); t.line(txState(t, c));
  t.act('setName empty', () => c.setName('')); t.line(txState(t, c));
  t.act('goToNextStep', () => c.goToNextStep()); t.line(txState(t, c));
  t.act('setName Pine', () => c.setName('Pine')); t.line(txState(t, c));
  t.act('setCategory null', () => c.setCategory(null)); t.line(txState(t, c));
  t.act('setCategory wood', () => c.setCategory(wood)); t.line(txState(t, c));
  t.act('finish', () => c.finish()); t.line(txState(t, c)); t.line(txCatalog(t, catalog));
  assert.deepEqual(t.lines, javaSection('ITWC drive'));

  // "@ ITWC modify": the edited texture leaves the catalogue for the new one; without a category, finish() throws in the catalogue
  t.lines.length = 0;
  const pine = t.label(catalog.getCategories()[0].getTextures()[0], 'pine');
  const m = listenTexture(t, new ImportedTextureWizardController(pine, preferences, factory, null));
  t.line(txState(t, m));
  t.act('setImage b', () => m.setImage(b));
  t.act('setName Pine 2', () => m.setName('Pine 2'));
  t.act('setCategory other', () => m.setCategory(t.label(new TexturesCategory('Other'), 'other')));
  t.act('setWidth 1e-3', () => m.setWidth(1e-3));
  t.act('finish', () => m.finish()); t.line(txState(t, m)); t.line(txCatalog(t, catalog));
  const none = listenTexture(t, new ImportedTextureWizardController(preferences, factory, null));
  t.act('finish without category', () => none.finish()); t.line(txCatalog(t, catalog));
  assert.deepEqual(...withoutRuntimeNpeMessages(t.lines, javaSection('ITWC modify')));
});

test('ImportedTextureWizardController keeps the width and height ratio in floats, through zero, NaN and negative sizes (ITWC:389-411; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const a = t.label(new URLContent('file:/a.png'), 'a.png');
  const { preferences } = setUp();
  const r = listenTexture(t, new ImportedTextureWizardController(preferences, t.factory(), null));
  t.act('setImage a', () => r.setImage(a));
  t.act('goToNextStep', () => r.goToNextStep());
  t.act('setWidth 5', () => r.setWidth(5)); t.line(txState(t, r));
  t.act('setHeight 2', () => r.setHeight(2)); t.line(txState(t, r));
  t.act('setWidth -0', () => r.setWidth(-0)); t.line(txState(t, r));
  t.act('goBackToPreviousStep', () => r.goBackToPreviousStep());
  t.act('setWidth 3', () => r.setWidth(3));
  t.act('setHeight 7', () => r.setHeight(7));
  t.act('goToNextStep', () => r.goToNextStep());
  t.act('setWidth 11.3', () => r.setWidth(11.3)); t.line(txState(t, r));
  t.act('setHeight 0.7', () => r.setHeight(0.7)); t.line(txState(t, r));
  t.act('setWidth 1234.567', () => r.setWidth(1234.567)); t.line(txState(t, r));
  t.act('setHeight -0.1', () => r.setHeight(-0.1)); t.line(txState(t, r));
  t.act('setWidth 0', () => r.setWidth(0)); t.line(txState(t, r));
  assert.deepEqual(t.lines, javaSection('ITWC ratios'));
});

test('ImportedTextureWizardController\'s constructors given a null preferences or view factory throw a NullPointerException, as Java does (ITWC:65-112; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const { preferences } = setUp();
  const factory = t.factory();
  const oak = new CatalogTexture('Oak', image, 10, 20);
  t.act('String, null preferences', () => new ImportedTextureWizardController('x', null, factory, null));
  t.act('String, null view factory', () => new ImportedTextureWizardController('x', preferences, null, null));
  t.act('CatalogTexture, null preferences', () => new ImportedTextureWizardController(oak, null, factory, null));
  t.act('CatalogTexture, null view factory', () => new ImportedTextureWizardController(oak, preferences, null, null));
  t.act('CatalogTexture, all null', () => new ImportedTextureWizardController(oak, null, null, null));
  t.act('CatalogTexture, a content manager only', () => new ImportedTextureWizardController(oak, null, null, contentManager()));
  t.act('null preferences', () => new ImportedTextureWizardController(null, factory, null));
  t.act('null view factory', () => new ImportedTextureWizardController(preferences, null, null));
  // the parameters are typed non-null: the runtime's TypeError stands for Java's NullPointerException (docs/TESTING.md)
  assert.deepEqual(...withoutRuntimeNpeMessages(t.lines, javaSection('ITWC nulls')));
});

test('ImportedTextureWizardController.getStepState() answers the current step state, the image step then the attributes step (ITWC:139-156)', () => {
  const c = setUp();
  const controller = new ImportedTextureWizardController(c.preferences, c.factory, c.manager);
  assert.equal(controller.getStepState(), controller.getTextureImageStepState());
  controller.goToNextStep();
  assert.equal(controller.getStepState(), controller.getTextureAttributesStepState());
  assert.notEqual(controller.getTextureImageStepState(), controller.getTextureAttributesStepState());
});

test('ImportedTextureWizardController.finish() without a category throws Java\'s NullPointerException of TexturesCatalog.add, after the edited texture left the catalogue (ITWC:118-127, TexturesCatalog.java:78-82; defect 313)', () => {
  // printed by OpenJDK 21 on bb90e71 (the controller and TexturesCatalog compiled with -g): add(null, texture) reads the category's
  // name to make a new category in a catalogue without any (TexturesCatalog.java:82), or compares it with a category first
  // (TexturesCategory.compareTo, TexturesCategory.java:130; the "@ ITWC modify" section of the fixture prints the same)
  const empty = setUp();
  const first = new ImportedTextureWizardController(empty.preferences, empty.factory, null);
  first.setName('wood');
  assert.throws(() => first.finish(), (e) => e instanceof PageTypeError
    && e.message === 'Cannot invoke "com.eteks.sweethome3d.model.TexturesCategory.getName()" because "category" is null');
  assert.equal(empty.catalog.getCategoriesCount(), 0);
  const one = setUp();
  one.catalog.add(new TexturesCategory('Floor'), new CatalogTexture('oak', null, 10, 10));
  const second = new ImportedTextureWizardController(one.preferences, one.factory, null);
  second.setName('wood');
  assert.throws(() => second.finish(), (e) => e instanceof PageTypeError && e.message === 'Cannot read field "name" because "category" is null');
  // the edited texture is deleted first (ITWC:123-125): its category, the only one, goes with it
  const own = setUp();
  const oak = new CatalogTexture('oak', null, 10, 10);
  own.catalog.add(new TexturesCategory('Floor'), oak);
  const modify = new ImportedTextureWizardController(oak, own.preferences, own.factory, null);
  assert.throws(() => modify.finish(), (e) => e instanceof PageTypeError
    && e.message === 'Cannot invoke "com.eteks.sweethome3d.model.TexturesCategory.getName()" because "category" is null');
  assert.equal(own.catalog.getCategoriesCount(), 0);
});

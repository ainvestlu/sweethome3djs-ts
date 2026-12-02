// Unit tests of the core's ImportedTextureWizardController (sh3djs/src/core/viewcontroller/ImportedTextureWizardController.ts).
// Expected values: ImportedTextureWizardController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/ImportedTextureWizardController.java`), cited ITWC:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';
import { contentManager, recorder, recordingViewFactory, testPreferences } from '../../support/controller-doubles.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
const { ImportedTextureWizardController, CatalogTexture, URLContent, TexturesCatalog, TexturesCategory } = page;
const { Step, TextureImageStepState, TextureAttributesStepState, ImportedTextureWizardStepState } = ImportedTextureWizardController;
const image = new URLContent('test://texture.png');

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
  assert.equal(page.Float.toString(controller.getWidth()), '-0.042857148');
});

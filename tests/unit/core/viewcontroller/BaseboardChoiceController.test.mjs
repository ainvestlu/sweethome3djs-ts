// Unit tests of the core's BaseboardChoiceController (sh3djs/src/core/viewcontroller/BaseboardChoiceController.ts).
// Expected values: BaseboardChoiceController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/BaseboardChoiceController.java`), cited BCC:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';
import { recordingViewFactory, testPreferences } from '../../support/controller-doubles.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
const { BaseboardChoiceController, HomeTexture, CatalogTexture, URLContent } = page;
const preferences = testPreferences(page);

test('BaseboardChoiceController(UserPreferences, ViewFactory, ContentManager) starts with no edited value (BCC:62-69)', () => {
  const factory = recordingViewFactory();
  const controller = new BaseboardChoiceController(preferences, factory, null);
  // BCC:51-56: Boolean, Float and Integer fields, null until set
  for (const getter of ['getVisible', 'getThickness', 'getHeight', 'getMaxHeight', 'getColor', 'getPaint']) {
    assert.equal(controller[getter](), null, getter);
  }
  assert.deepEqual(factory.calls, []); // nothing is created before it is asked for
});

test('BaseboardChoiceController creates its texture controller and its view lazily, once (BCC:72-86, 90-96)', () => {
  const factory = recordingViewFactory();
  const controller = new BaseboardChoiceController(preferences, factory, null);
  const textureController = controller.getTextureController();
  assert.equal(controller.getTextureController(), textureController);
  // BCC:75: the title is the preferences' "baseboardTextureTitle"
  assert.equal(textureController.getDialogTitle(), 'baseboardTextureTitle');
  // BCC:78-83: choosing a texture sets the TEXTURED paint
  assert.equal(controller.getPaint(), null);
  textureController.setTexture(new HomeTexture(new CatalogTexture('oak', 'Oak', new URLContent('test://oak.png'), 10, 10, null)));
  assert.equal(controller.getPaint(), BaseboardChoiceController.BaseboardPaint.TEXTURED);
  const view = controller.getView();
  assert.equal(controller.getView(), view);
  assert.deepEqual(factory.calls.map((c) => c[0]), ['createBaseboardChoiceView']);
  assert.equal(factory.calls[0][1], preferences);
  assert.equal(factory.calls[0][2], controller);
});

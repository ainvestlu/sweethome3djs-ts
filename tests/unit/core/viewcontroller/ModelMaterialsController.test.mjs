// Unit tests of the core's ModelMaterialsController (sh3djs/src/core/viewcontroller/ModelMaterialsController.ts).
// Expected values: ModelMaterialsController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/ModelMaterialsController.java`), cited MMC:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray } from '../../support/core.mjs';
import { contentManager, recorder, recordingViewFactory, testPreferences } from '../../support/controller-doubles.mjs';
import { javaSection, tracer } from '../../support/wizard-trace.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
const { ModelMaterialsController, HomeMaterial, URLContent, TextureChoiceController, PieceOfFurniture } = page;
const preferences = testPreferences(page);
const manager = contentManager();

test('ModelMaterialsController(String, UserPreferences, ViewFactory, ContentManager) keeps its title and makes its view and texture controller once (MMC:59-68, 73-79, 239-254)', () => {
  const factory = recordingViewFactory();
  const controller = new ModelMaterialsController('Materials', preferences, factory, manager);
  assert.equal(controller.getDialogTitle(), 'Materials'); // MMC:239-241
  assert.deepEqual([controller.getModel(), controller.getMaterials(), controller.getModelCreator(), controller.getModelRotation(),
    controller.getModelTransformations()], [null, null, null, null, null]);
  assert.deepEqual([controller.getModelWidth(), controller.getModelDepth(), controller.getModelHeight(), controller.getModelFlags()], [0, 0, 0, 0]);
  controller.getView();
  controller.getView();
  assert.deepEqual(factory.calls, [['createModelMaterialsView', preferences, controller]]); // MMC:75-77: once
  // MMC:246-253: the texture sub controller is titled with the "textureTitle" string (the test preferences answer the key)
  const textures = controller.getTextureController();
  assert.ok(textures instanceof TextureChoiceController);
  assert.equal(controller.getTextureController(), textures);
  assert.equal(textures.getDialogTitle(), 'textureTitle');
});

test('ModelMaterialsController.setModel(Content) and setMaterials(HomeMaterial[]) fire MODEL and MATERIALS on a change (MMC:84-105, 221-227)', () => {
  const controller = new ModelMaterialsController('Materials', preferences, recordingViewFactory(), manager);
  const listener = recorder();
  controller.addPropertyChangeListener('MODEL', listener); // MMC:84-86
  controller.addPropertyChangeListener('MATERIALS', listener);
  const model = new URLContent('test://model.obj');
  controller.setModel(model);
  controller.setModel(model);
  const materials = pageArray(page, [new HomeMaterial('Wood', 0xFF8800, null, null)]);
  controller.setMaterials(materials);
  assert.equal(listener.events.length, 2);
  assert.deepEqual(listener.events[0], ['MODEL', null, model]);
  assert.equal(listener.events[1][0], 'MATERIALS');
  assert.equal(controller.getMaterials(), materials);
  controller.removePropertyChangeListener('MODEL', listener); // MMC:91-93
  controller.setModel(null);
  assert.equal(listener.events.length, 2);
  // the back face flag is the SHOW_BACK_FACE bit of the model flags (MMC:190-199)
  controller.setModelFlags(4);
  controller.setBackFaceShown(true);
  assert.equal(controller.getModelFlags(), 4 | PieceOfFurniture.SHOW_BACK_FACE);
  assert.equal(controller.isBackFaceShown(), true);
  controller.setBackFaceShown(false);
  assert.equal(controller.getModelFlags(), 4);
});

test('ModelMaterialsController.setMaterials(HomeMaterial[]) fires MATERIALS once for an equal array of other HomeMaterial objects (MMC:221-227)', () => {
  const controller = new ModelMaterialsController('Materials', preferences, recordingViewFactory(), manager);
  const listener = recorder();
  controller.addPropertyChangeListener('MATERIALS', listener);
  controller.setMaterials(pageArray(page, [new HomeMaterial('Wood', 0xFF8800, null, null)]));
  controller.setMaterials(pageArray(page, [new HomeMaterial('Wood', 0xFF8800, null, null)])); // MMC:222: Arrays.equals -> HomeMaterial.equals
  assert.equal(listener.events.length, 1);
});

// The traces below are what the bb90e71 controller prints under OpenJDK 21 (tests/unit/fixtures/choice/java-output.txt, '@ MMC ...'):
// E = a property event, A = an action, X = an exception, S = a snapshot.
test('ModelMaterialsController.setModelSize(float, float, float) holds the floats of the numbers it is given (MMC:156-160; defect 315)', () => {
  const t = tracer(page);
  const controller = new ModelMaterialsController('Materials', preferences, recordingViewFactory(), manager);
  const size = () => t.line(`S size ${t.float(controller.getModelWidth())} ${t.float(controller.getModelDepth())} ${t.float(controller.getModelHeight())}`);
  // the bb90e71 section passes 94.4f, 0.1f + 0.2f and 0.001f: the JS page passes the doubles, which Java's parameters round
  t.act('setModelSize 94.4f 0.1f+0.2f 1e-3f', () => controller.setModelSize(94.4, 0.1 + 0.2, 0.001));
  size();
  t.act('setModelSize -0f NaN Infinity', () => controller.setModelSize(-0, NaN, Infinity));
  size();
  const java = javaSection('MMC flags, size, rotation and transformations', 'choice');
  const from = java.indexOf('A setModelSize 94.4f 0.1f+0.2f 1e-3f');
  assert.deepEqual(t.lines, java.slice(from, from + 4));
});

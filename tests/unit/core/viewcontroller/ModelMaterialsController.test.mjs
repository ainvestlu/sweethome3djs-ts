// Unit tests of the core's ModelMaterialsController (sh3djs/src/core/viewcontroller/ModelMaterialsController.ts).
// Expected values: ModelMaterialsController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/ModelMaterialsController.java`), cited MMC:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray } from '../../support/core.mjs';
import { contentManager, recorder, recordingViewFactory, testPreferences } from '../../support/controller-doubles.mjs';
import { javaActLines, javaSection, tracer, withoutRuntimeNpeMessages } from '../../support/wizard-trace.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
const { ModelMaterialsController, HomeMaterial, URLContent, TextureChoiceController, PieceOfFurniture, Transformation } = page;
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

test('ModelMaterialsController.setModelRotation(float [][]) holds the floats of a double array and keeps an array of floats by reference (MMC:54, 131-133; ruling V1-FR-2; defect 338)', () => {
  const controller = new ModelMaterialsController('Materials', preferences, recordingViewFactory(), manager);
  // MMC:54 `private float [][] modelRotation`: Java's field cannot hold the double 0.1, its caller's array holds 0.1f
  const doubles = [[0.1, 0, 0], [0, 1, 0], [0, 0, 94.4]];
  controller.setModelRotation(doubles);
  const held = controller.getModelRotation();
  assert.deepEqual(held, [[Math.fround(0.1), 0, 0], [0, 1, 0], [0, 0, Math.fround(94.4)]]);
  assert.notEqual(held, doubles); // a rounded copy (ruling V1-T7-1): the caller's array is left as it is
  assert.deepEqual(doubles, [[0.1, 0, 0], [0, 1, 0], [0, 0, 94.4]]);
  // MMC:132 `this.modelRotation = modelRotation`: an array Java's float [][] can hold is kept by reference
  const floats = [[Math.fround(0.1), 0, -0], [0, 1, 0], [0, 0, Math.fround(94.4)]];
  controller.setModelRotation(floats);
  assert.equal(controller.getModelRotation(), floats);
  controller.setModelRotation(null);
  assert.equal(controller.getModelRotation(), null);
});

const showMaterials = (t, materials) => (materials == null ? 'null' : `[${materials.map((m) => t.value(m)).join(', ')}]`);

test('ModelMaterialsController\'s MODEL and MATERIALS events carry Java\'s old and new values, for equal arrays, null elements and empty arrays (MMC:84-105, 221-227)', () => {
  const t = tracer(page);
  const controller = new ModelMaterialsController('Materials', preferences, recordingViewFactory(), manager);
  t.line(`S ${controller.getDialogTitle()} ${t.value(controller.getModel())} ${showMaterials(t, controller.getMaterials())} ${t.value(controller.getModelCreator())}`
    + ` ${controller.getModelRotation()} ${controller.getModelTransformations()} ${t.float(controller.getModelWidth())} ${t.float(controller.getModelDepth())}`
    + ` ${t.float(controller.getModelHeight())} ${controller.getModelFlags()} ${controller.isBackFaceShown()}`);
  t.listenAll(controller, { MODEL: 'value', MATERIALS: 'value' });
  const m1 = t.label(new URLContent('test://m1.obj'), 'm1');
  t.act('setModel m1', () => controller.setModel(m1));
  t.act('setModel m1 again', () => controller.setModel(m1));
  t.act('setModel null', () => controller.setModel(null));
  t.act('setModel null again', () => controller.setModel(null));
  const wood = new HomeMaterial('Wood', 0xFF8800, null, null);
  const wood2 = new HomeMaterial('Wood', 0xFF8800, null, null);
  const steel = new HomeMaterial('Steel', 0x888888, null, 0.5);
  const arrays = { a1: [wood], a2: [wood2], a3: [wood, steel], a4: [null], a5: [null], a6: [steel], empty: [], empty2: [], null: null };
  for (const [name, array] of Object.entries(arrays)) {
    arrays[name] = array === null ? null : t.label(pageArray(page, array), name);
  }
  const set = (note, name) => t.act(`setMaterials ${name}${note}`, () => controller.setMaterials(arrays[name]));
  set(' (still null)', 'null');
  set('', 'a1');
  set(' again', 'a1');
  set(' (equal elements)', 'a2');
  set('', 'a3');
  set('', 'a6');
  set(' (a null element)', 'a4');
  set(' (another null element)', 'a5');
  set('', 'a1');
  set('', 'a4');
  set('', 'empty');
  set('', 'empty2');
  set('', 'null');
  set('', 'empty');
  t.line(`S materials ${showMaterials(t, controller.getMaterials())}`);
  const java = javaSection('MMC defaults and events', 'choice');
  assert.deepEqual(t.lines, java);
});

test('ModelMaterialsController\'s flags, rotation, transformations and creator are held as given, and the back face is the SHOW_BACK_FACE bit (MMC:116-216)', () => {
  const t = tracer(page);
  const controller = new ModelMaterialsController('Materials', preferences, recordingViewFactory(), manager);
  const flags = () => t.line(`S flags ${controller.getModelFlags()} ${controller.isBackFaceShown()}`);
  t.act('setModelFlags 4', () => controller.setModelFlags(4));
  t.act('setBackFaceShown true', () => controller.setBackFaceShown(true));
  flags();
  t.act('setModelFlags -1', () => controller.setModelFlags(-1));
  t.act('setBackFaceShown false', () => controller.setBackFaceShown(false));
  flags();
  const rotation = [[0, 1, 0], [-1, 0, 0], [0, 0, 1]];
  const transformations = pageArray(page, [new Transformation('t', [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]])]);
  t.act('setModelRotation', () => controller.setModelRotation(rotation));
  t.act('setModelTransformations', () => controller.setModelTransformations(transformations));
  t.line(`S same rotation ${controller.getModelRotation() === rotation} same transformations ${controller.getModelTransformations() === transformations}`);
  t.act('setModelRotation null', () => controller.setModelRotation(null));
  t.act('setModelTransformations null', () => controller.setModelTransformations(null));
  t.line(`S rotation ${controller.getModelRotation()} transformations ${controller.getModelTransformations()}`);
  t.act('setModelCreator', () => controller.setModelCreator('Ana'));
  t.line(`S creator ${t.value(controller.getModelCreator())}`);
  const java = javaSection('MMC flags, size, rotation and transformations', 'choice');
  // the size lines are the defect-315 test's: they are left out here
  const sizeLines = (line) => /^(A setModelSize|S size)/.test(line);
  assert.deepEqual(t.lines, java.filter((line, i) => !sizeLines(line)));
});

test('ModelMaterialsController makes its texture controller from the preferences and reads its preferences, view factory and property where Java does (MMC:73-79, 246-254)', () => {
  const t = tracer(page);
  const manager = t.label(contentManager(), 'manager');
  const controller = new ModelMaterialsController('T', preferences, recordingViewFactory(), manager);
  t.act('getTextureController twice', () => {
    const textures = controller.getTextureController();
    t.line(`S title ${t.value(textures.getDialogTitle())} same ${textures === controller.getTextureController()}`);
  });
  const noPreferences = new ModelMaterialsController('T', null, t.factory(), null);
  t.act('getTextureController without preferences', () => noPreferences.getTextureController());
  t.act('getView without preferences', () => noPreferences.getView());
  const noFactory = new ModelMaterialsController('T', preferences, null, null);
  t.act('getView without view factory', () => noFactory.getView());
  t.act('getTextureController without view factory', () => t.line(`S title ${noFactory.getTextureController().getDialogTitle()}`));
  assert.deepEqual(...withoutRuntimeNpeMessages(t.lines, javaSection('MMC texture controller and nulls', 'choice')));
});

test('ModelMaterialsController.addPropertyChangeListener and removePropertyChangeListener throw Java\'s NullPointerException for a null property (MMC:84-93; defect 321)', () => {
  // printed by OpenJDK 21 on bb90e71 (tests/unit/fixtures/choice/java-output.txt, '@ NPL controllers'): `property.name()` of a null enum
  const t = tracer(page);
  const controller = new ModelMaterialsController('T', preferences, t.factory(), null);
  const listener = () => {};
  t.act('ModelMaterialsController add', () => controller.addPropertyChangeListener(null, listener));
  t.act('ModelMaterialsController remove', () => controller.removePropertyChangeListener(null, listener));
  assert.deepEqual(t.lines, javaActLines('NPL controllers', 'choice', (name) => name.startsWith('ModelMaterialsController ')));
});

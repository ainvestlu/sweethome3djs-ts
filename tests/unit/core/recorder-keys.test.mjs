// The keys the page's incremental recorder sends for a new model object, pinned per class (plan 4, Review Focus 5; ruling PF4-2:
// this file, extended by each task of plan 4 for its classes). The recorder is the hand-written sh3djs/src/IncrementalHomeRecorder.js
// (shipped in sweethome3d.min.js, used by SweetHome3DJSApplication.js:624), loaded read-only after the core (ruling PF-7), cited
// IHR:<line>. Its substituteIdentifiableObjects (IHR:655-741) copies every own property of an object but its class's __transients
// (IHR:722-734), in the order Object.getOwnPropertyNames gives them, under the property's own name: a field a refactor removes or
// renames, and a change of the order the constructor sets its fields in, changes what the recorder sends (docs/REFACTOR.md, carry
// item 12). Each list below was recorded before the class's stage-1 commit and must stay as it is; a change is either undone, or
// kept and listed in docs/FORK.md for Step 2 (which reads these records).
//
// No expected value here comes from the Java: the keys are the JS edition's own field names, which is what Step 2's server reads.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray } from '../support/core.mjs';

// HomePane.js and FurnitureTablePanel.js only for the constants of DEFAULT_TRACKED_HOME_PROPERTIES, read when the file loads (IHR:70-76)
const page = loadCore({ application: ['HomePane.js', 'FurnitureTablePanel.js', 'IncrementalHomeRecorder.js'] });
const { IncrementalHomeRecorder, CatalogPieceOfFurniture, CatalogDoorOrWindow, CatalogLight, CatalogShelfUnit, URLContent } = page;

/** The keys of the JSON the recorder makes of a new object (IHR:707-713: an object with an `id` field is a new object). */
function recordedKeys(object) {
  // the recorder's own method with only the state it reads (its constructor needs the application and its configuration)
  const recorder = Object.create(IncrementalHomeRecorder.prototype);
  recorder.homeData = { edition: { existingHomeObjects: {} } };
  const newObjectList = [];
  recorder.substituteIdentifiableObjects({ editionId: 'edition' }, object, undefined, {}, newObjectList, [], [], []);
  assert.equal(newObjectList.length, 1);
  return Object.keys(JSON.parse(JSON.stringify(newObjectList[0])));
}

const content = new URLContent('test://piece.obj');
const tags = () => pageArray(page, ['tag']);

// The fields of every catalogue piece, in the order the converted constructor set them at stage 0 (its field-default guards, which
// follow the order of the field declarations, CatalogPieceOfFurniture.java:39-78)
const CATALOG_PIECE_KEYS = ['_type', 'id', 'name', 'description', 'information', 'license', 'tags', 'creationDate', 'grade', 'icon',
  'planIcon', 'model', 'width', 'depth', 'height', 'proportional', 'elevation', 'dropOnTopElevation', 'movable', 'doorOrWindow',
  'staircaseCutOutShape', 'modelRotation', 'modelFlags', 'modelSize', 'creator', 'color', 'iconYaw', 'iconPitch', 'iconScale',
  'modifiable', 'resizable', 'deformable', 'texturable', 'horizontallyRotatable', 'price', 'valueAddedTaxPercentage', 'currency',
  'properties', 'category', 'filterCollationKey'];

test('the recorder sends the same keys, in the same order, for a CatalogPieceOfFurniture made as the page makes one', () => {
  // DefaultFurnitureCatalog.js:372 (and io/HomeXMLHandler.ts:1284): the 31-argument constructor
  const piece = new CatalogPieceOfFurniture('id', 'name', 'description', 'information', 'license', tags(), 1, 2, content, content,
    content, 1, 2, 3, 4, 0.5, true, null, null, 0, null, 'creator', true, true, true, true, null, null, null, null, null);
  assert.deepEqual(recordedKeys(piece), CATALOG_PIECE_KEYS);
  // ModelPreviewComponent.js:569-571 (and viewcontroller/ImportedFurnitureWizardController.ts:691): the 18-argument constructor
  const preview = new CatalogPieceOfFurniture(null, null, content, 1, 2, 3, 0, false, null, null, null, 0, null, null, 0, 0, 1, false);
  assert.deepEqual(recordedKeys(preview), CATALOG_PIECE_KEYS);
});

test('the recorder sends the same keys, in the same order, for a CatalogDoorOrWindow made as the page makes one', () => {
  const doorOrWindowKeys = [...CATALOG_PIECE_KEYS, 'wallThickness', 'wallDistance', 'wallCutOutOnBothSides', 'widthDepthDeformable',
    'sashes', 'cutOutShape'];
  // DefaultFurnitureCatalog.js:346 (and io/HomeXMLHandler.ts:1268): the 35-argument constructor
  const doorOrWindow = new CatalogDoorOrWindow('id', 'name', 'description', 'information', 'license', tags(), 1, 2, content, content,
    content, 1, 2, 3, 4, 0.5, true, null, 1, 0, true, true, pageArray(page, []), null, 0, null, 'creator', true, true, true, null, null,
    null, null, null);
  assert.deepEqual(recordedKeys(doorOrWindow), doorOrWindowKeys);
  // viewcontroller/ImportedFurnitureWizardController.ts:689: the 20-argument constructor
  const imported = new CatalogDoorOrWindow('name', content, content, 1, 2, 3, 0, true, 1, 0, pageArray(page, []), null, null, 0, null,
    null, 0, 0, 1, true);
  assert.deepEqual(recordedKeys(imported), doorOrWindowKeys);
});

test('the recorder sends the same keys, in the same order, for a CatalogLight made as the page makes one', () => {
  // DefaultFurnitureCatalog.js:357 (and io/HomeXMLHandler.ts:1274): the 33-argument constructor
  const light = new CatalogLight('id', 'name', 'description', 'information', 'license', tags(), 1, 2, content, content, content, 1, 2,
    3, 4, 0.5, true, pageArray(page, []), null, null, null, 0, null, 'creator', true, true, true, true, null, null, null, null, null);
  assert.deepEqual(recordedKeys(light), [...CATALOG_PIECE_KEYS, 'lightSources', 'lightSourceMaterialNames']);
});

test('the recorder sends the same keys, in the same order, for a CatalogShelfUnit made as the page makes one', () => {
  // DefaultFurnitureCatalog.js:366 (and io/HomeXMLHandler.ts:1281): the 33-argument constructor
  const shelfUnit = new CatalogShelfUnit('id', 'name', 'description', 'information', 'license', tags(), 1, 2, content, content,
    content, 1, 2, 3, 4, 0.5, null, null, true, null, null, 0, null, 'creator', true, true, true, true, null, null, null, null, null);
  assert.deepEqual(recordedKeys(shelfUnit), [...CATALOG_PIECE_KEYS, 'shelfElevations', 'shelfBoxes']);
});

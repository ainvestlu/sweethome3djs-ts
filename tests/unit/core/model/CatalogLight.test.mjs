// Unit tests of the core's CatalogLight constructors (sh3djs/src/core/model/CatalogLight.ts), one per shape.
// Expected values: CatalogLight.java and CatalogPieceOfFurniture.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/CatalogLight.java`), cited CL:<line> and CPF:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray, pageObject, plain } from '../../support/core.mjs';

const page = loadCore();
const { CatalogLight, LightSource, URLContent } = page;
const { BigDecimal } = page.java.math;


const icon = new URLContent('test://icon.png');
const planIcon = new URLContent('test://plan-icon.png');
const model = new URLContent('test://lamp.obj');
const extra = new URLContent('test://extra.bin');
const ROTATION = [[0, 0, 1], [0, 1, 0], [-1, 0, 0]];
const TAGS = ['lamp', 'oak'];
const price = new BigDecimal('49.5');
const vat = new BigDecimal('0.21');
const source = new LightSource(0.25, 0.5, 0.75, 0xFFFFFF, 10);
const sources = () => pageArray(page, [source]);

/** The values of a light, through its getters. */
function fields(light) {
  return {
    id: light.getId(), name: light.getName(), description: light.getDescription(), information: light.getInformation(),
    license: light.getLicense(), tags: plain(light.getTags()), creationDate: light.getCreationDate(), grade: light.getGrade(),
    icon: light.getIcon(), planIcon: light.getPlanIcon(), model: light.getModel(),
    size: [light.getWidth(), light.getDepth(), light.getHeight()], elevation: light.getElevation(),
    dropOnTopElevation: light.getDropOnTopElevation(), movable: light.isMovable(), doorOrWindow: light.isDoorOrWindow(),
    staircaseCutOutShape: light.getStaircaseCutOutShape(), color: light.getColor(), modelRotation: plain(light.getModelRotation()),
    modelFlags: light.getModelFlags(), modelSize: light.getModelSize(), creator: light.getCreator(),
    resizable: light.isResizable(), deformable: light.isDeformable(), texturable: light.isTexturable(),
    horizontallyRotatable: light.isHorizontallyRotatable(), price: light.getPrice(), valueAddedTaxPercentage: light.getValueAddedTaxPercentage(),
    currency: light.getCurrency(), propertyNames: plain(light.getPropertyNames().toArray()).sort(),
    lightSources: plain(light.getLightSources()), lightSourceMaterialNames: plain(light.getLightSourceMaterialNames()),
  };
}

// What every shape below has once its chain reaches the 33-argument constructor (CL:522-545, which calls CPF:612): no license
// unless given, not a door or window, no color, the values of the arguments for the rest
const BASE = {
  id: 'lamp-1', name: 'Lamp', description: 'A lamp', information: 'info', license: null, tags: TAGS, creationDate: 1234567890123, grade: 4.5,
  icon, planIcon, model, size: [20, 21, 60], elevation: 5, dropOnTopElevation: 0.5, movable: true, doorOrWindow: false,
  staircaseCutOutShape: 'M0,0 L1,0 L1,1 Z', color: null, modelRotation: ROTATION, modelFlags: 1, modelSize: 2048, creator: 'eTeks',
  resizable: true, deformable: false, texturable: true, horizontallyRotatable: false, price, valueAddedTaxPercentage: vat, currency: 'EUR',
  propertyNames: [], lightSources: [source], lightSourceMaterialNames: [],
};

test('29 arguments with backFaceShown and model size (CL:355-367): the properties are null', () => {
  // CL:363-366: this(..., backFaceShown, modelSize, creator, ..., currency, null) -> CL:408; CL:417-421 backFaceShown ? SHOW_BACK_FACE : 0 -> CL:464
  const light = new CatalogLight('lamp-1', 'Lamp', 'A lamp', 'info', pageArray(page, TAGS), 1234567890123, 4.5, icon, planIcon, model,
    20, 21, 60, 5, 0.5, true, sources(), 'M0,0 L1,0 L1,1 Z', pageArray(page, ROTATION), true, 2048, 'eTeks', true, false, true, false,
    price, vat, 'EUR');
  assert.deepEqual(fields(light), BASE);
  assert.equal(light.isBackFaceShown(), true);
});

test('30 arguments with properties (CL:408-422): the properties are kept', () => {
  // CL:417-421: modelFlags = backFaceShown ? SHOW_BACK_FACE : 0, the properties passed on
  const light = new CatalogLight('lamp-1', 'Lamp', 'A lamp', 'info', pageArray(page, TAGS), 1234567890123, 4.5, icon, planIcon, model,
    20, 21, 60, 5, 0.5, true, sources(), 'M0,0 L1,0 L1,1 Z', pageArray(page, ROTATION), true, 2048, 'eTeks', true, false, true, false,
    price, vat, 'EUR', pageObject(page, { brand: 'Acme' }));
  assert.deepEqual(fields(light), { ...BASE, propertyNames: ['brand'] });
  assert.equal(light.getProperty('brand'), 'Acme');
  const hidden = new CatalogLight('lamp-1', 'Lamp', 'A lamp', 'info', pageArray(page, TAGS), 1234567890123, 4.5, icon, planIcon, model,
    20, 21, 60, 5, 0.5, true, sources(), 'M0,0 L1,0 L1,1 Z', null, false, 2048, 'eTeks', true, false, true, false,
    price, vat, 'EUR', pageObject(page, { brand: 'Acme' }));
  assert.equal(hidden.getModelFlags(), 0);
});

test('31 arguments with the light source material names and model flags (CL:464-478): no license, no content', () => {
  // CL:473-477: this(id, name, description, information, null /* license */, tags, ..., properties, null /* contents */) -> CL:522
  const light = new CatalogLight('lamp-1', 'Lamp', 'A lamp', 'info', pageArray(page, TAGS), 1234567890123, 4.5, icon, planIcon, model,
    20, 21, 60, 5, 0.5, true, sources(), pageArray(page, ['bulb', 'shade']), 'M0,0 L1,0 L1,1 Z', pageArray(page, ROTATION), 1, 2048,
    'eTeks', true, false, true, false, price, vat, 'EUR', pageObject(page, { brand: 'Acme' }));
  assert.deepEqual(fields(light), { ...BASE, propertyNames: ['brand'], lightSourceMaterialNames: ['bulb', 'shade'] });
});

test('33 arguments with the license, the properties and the contents (CL:522-545)', () => {
  // CL:522-545: the light sources and the material names are copied (an empty or null array gives the shared empty one),
  // the rest goes to the CatalogPieceOfFurniture constructor of CPF:612-628
  const content = extra;
  const light = new CatalogLight('lamp-1', 'Lamp', 'A lamp', 'info', 'CC-BY', pageArray(page, TAGS), 1234567890123, 4.5, icon, planIcon,
    model, 20, 21, 60, 5, 0.5, true, sources(), pageArray(page, ['bulb']), 'M0,0 L1,0 L1,1 Z', pageArray(page, ROTATION), 1, 2048,
    'eTeks', true, false, true, false, price, vat, 'EUR', pageObject(page, { brand: 'Acme' }), pageObject(page, { extra: content }));
  assert.deepEqual(fields(light), { ...BASE, license: 'CC-BY', propertyNames: ['brand', 'extra'], lightSourceMaterialNames: ['bulb'] });
  assert.equal(light.getContentProperty('extra'), content);
  const bare = new CatalogLight('lamp-2', 'Lamp', null, null, null, pageArray(page, []), null, null, icon, null, model,
    20, 21, 60, 5, 1, true, null, null, null, null, 0, null, null, true, true, true, true, null, null, null, null, null);
  assert.deepEqual(plain(bare.getLightSources()), []);
  assert.deepEqual(plain(bare.getLightSourceMaterialNames()), []);
});

// Stage 1 of the model refactor (plan 4, Task 3): each shape with null for every object argument Java lets a caller pass as null
// (a String, a Content, an array, a boxed Long or Float, a BigDecimal, a Map): CL:538-543 give a null or empty array of light
// sources or material names the shared empty array
const DEFAULT_ICON_YAW = Math.fround(Math.fround(Math.PI) / 8);
const NULLS = {
  id: null, name: null, description: null, information: null, license: null, tags: null, creationDate: null, grade: null,
  icon: null, planIcon: null, model: null, size: [1, 2, 3], elevation: 4, dropOnTopElevation: 0.5, movable: true,
  doorOrWindow: false, staircaseCutOutShape: null, color: null, modelRotation: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], modelSize: null,
  creator: null, resizable: true, deformable: false, texturable: true, horizontallyRotatable: false, price: null,
  valueAddedTaxPercentage: null, currency: null, propertyNames: [], lightSources: [], lightSourceMaterialNames: [],
};

test('33 arguments (CL:522-545) with null for every object argument', () => {
  const light = new CatalogLight(null, null, null, null, null, null, null, null, null, null, null, 1, 2, 3, 4, 0.5, true, null, null,
    null, null, 2, null, null, true, false, true, false, null, null, null, null, null);
  assert.deepEqual(fields(light), { ...NULLS, modelFlags: 2 });
  // CPF:623-627 through CL:534-537: the default catalog's icon angles, not modifiable
  assert.equal(Math.fround(light.getIconYaw()), DEFAULT_ICON_YAW);
  assert.equal(light.isModifiable(), false);
});

test('31 arguments (CL:464-478) with null for every object argument, and with empty arrays', () => {
  const light = new CatalogLight(null, null, null, null, null, null, null, null, null, null, 1, 2, 3, 4, 0.5, true, null, null, null,
    null, 2, null, null, true, false, true, false, null, null, null, null);
  assert.deepEqual(fields(light), { ...NULLS, modelFlags: 2 });
  const empty = new CatalogLight(null, null, null, null, null, null, null, null, null, null, 1, 2, 3, 4, 0.5, true,
    pageArray(page, []), pageArray(page, []), null, null, 2, null, null, true, false, true, false, null, null, null, null);
  assert.deepEqual(fields(empty), { ...NULLS, modelFlags: 2 });
});

test('30 arguments (CL:408-422) with null for every object argument, and with no light source', () => {
  const light = new CatalogLight(null, null, null, null, null, null, null, null, null, null, 1, 2, 3, 4, 0.5, true, null, null, null,
    true, null, null, true, false, true, false, null, null, null, null);
  assert.deepEqual(fields(light), { ...NULLS, modelFlags: 1 });
  const empty = new CatalogLight(null, null, null, null, null, null, null, null, null, null, 1, 2, 3, 4, 0.5, true,
    pageArray(page, []), null, null, false, null, null, true, false, true, false, null, null, null, null);
  assert.deepEqual(fields(empty), { ...NULLS, modelFlags: 0 });
});

test('29 arguments (CL:355-367) with null for every object argument, and with no light source', () => {
  const light = new CatalogLight(null, null, null, null, null, null, null, null, null, null, 1, 2, 3, 4, 0.5, true, null, null, null,
    false, null, null, true, false, true, false, null, null, null);
  assert.deepEqual(fields(light), { ...NULLS, modelFlags: 0 });
  const empty = new CatalogLight(null, null, null, null, null, null, null, null, null, null, 1, 2, 3, 4, 0.5, true,
    pageArray(page, []), null, null, true, null, null, true, false, true, false, null, null, null);
  assert.deepEqual(fields(empty), { ...NULLS, modelFlags: 1 });
});

test('getLightSources() and getLightSourceMaterialNames() return copies, the empty array itself (CL:553-571)', () => {
  const names = pageArray(page, ['bulb']);
  const light = new CatalogLight('lamp-3', 'Lamp', null, null, null, pageArray(page, []), null, null, icon, null, model,
    20, 21, 60, 5, 1, true, sources(), names, null, null, 0, null, null, true, true, true, true, null, null, null, null, null);
  names[0] = 'shade';
  assert.deepEqual(plain(light.getLightSourceMaterialNames()), ['bulb']);
  light.getLightSources()[0] = null;
  light.getLightSourceMaterialNames()[0] = null;
  assert.deepEqual(plain(light.getLightSources()), [source]);
  assert.deepEqual(plain(light.getLightSourceMaterialNames()), ['bulb']);
  const bare = new CatalogLight('lamp-4', 'Lamp', null, null, null, pageArray(page, []), null, null, icon, null, model,
    20, 21, 60, 5, 1, true, null, null, null, null, 0, null, null, true, true, true, true, null, null, null, null, null);
  // CL:554-555 and CL:567-568: the shared empty array, the same one each time
  assert.equal(bare.getLightSources(), bare.getLightSources());
  assert.equal(bare.getLightSourceMaterialNames(), bare.getLightSourceMaterialNames());
});

// Review of plan 4, Task 3 (minor 3): several booleans of one call above share a value, so a swap between two of them would pass.
// Here each boolean argument of a shape gets its own code and three calls give it the bits of its code: any two differ in one call.
function eachBooleanInItsPlace(build, getters, fixed = {}) {
  const names = Object.keys(getters);
  for (let bit = 0; bit < 3; bit++) {
    const values = Object.fromEntries(names.map((name, code) => [name, ((code >> bit) & 1) === 1]));
    const piece = build(values);
    for (const name of names) {
      assert.equal(piece[getters[name]](), values[name], `${name}, call ${bit}`);
    }
    for (const [getter, value] of Object.entries(fixed)) {
      assert.equal(piece[getter](), value, `${getter}, call ${bit}`);
    }
  }
}

test('each boolean of each CatalogLight constructor lands in its own field (CL:355-545)', () => {
  const getters = { movable: 'isMovable', backFaceShown: 'isBackFaceShown', resizable: 'isResizable', deformable: 'isDeformable',
    texturable: 'isTexturable', horizontallyRotatable: 'isHorizontallyRotatable' };
  // 29 and 30 (CL:355-422)
  for (const properties of [[], [null]]) {
    eachBooleanInItsPlace((b) => new CatalogLight('id', 'n', null, null, null, null, null, icon, null, model, 1, 2, 3, 0, 1, b.movable,
      sources(), null, null, b.backFaceShown, null, null, b.resizable, b.deformable, b.texturable, b.horizontallyRotatable, null, null,
      null, ...properties), getters);
  }
  // 31 and 33 (CL:464-545)
  const { backFaceShown, ...withoutBackFace } = getters;
  for (const license of [[], [null]]) {
    eachBooleanInItsPlace((b) => new CatalogLight('id', 'n', null, null, ...license, null, null, null, icon, null, model, 1, 2, 3, 0, 1,
      b.movable, sources(), null, null, null, 0, null, null, b.resizable, b.deformable, b.texturable, b.horizontallyRotatable, null,
      null, null, null, ...license), withoutBackFace, { isDoorOrWindow: false, isModifiable: false });
  }
});

test('the float parameters of the constructors take the float of a double, through CatalogPieceOfFurniture (CL:355-545, defect 333)', () => {
  // CatalogLight declares no float parameter of its own: every constructor passes its float width, depth, height, elevation,
  // dropOnTopElevation, Float grade and float [][] modelRotation to CatalogPieceOfFurniture's (CL:355-367, 522-545 -> CPF:612), which
  // stores their floats (defect 333). 94.4 as a float is 94.4000015258789 (OpenJDK 21)
  const f = Math.fround;
  assert.equal(f(94.4), 94.4000015258789);
  const light = new CatalogLight('lamp-1', 'Lamp', 'A lamp', 'info', pageArray(page, TAGS), 1234567890123, 4.4, icon, planIcon, model,
    94.4, 0.3, 1 / 3, 1e-7, 7.1, true, sources(), 'M0,0 L1,0 L1,1 Z', pageArray(page, [[0.1, 0.2, 0.3], [0.4, 0.5, 0.6], [0.7, 0.8, 0.9]]),
    true, 2048, 'eTeks', true, false, true, false, price, vat, 'EUR');
  assert.deepEqual([light.getWidth(), light.getDepth(), light.getHeight(), light.getElevation(), light.getDropOnTopElevation(), light.getGrade()],
    [f(94.4), f(0.3), f(1 / 3), f(1e-7), f(7.1), f(4.4)]);
  assert.deepEqual(plain(light.getModelRotation()), [[0.1, 0.2, 0.3], [0.4, 0.5, 0.6], [0.7, 0.8, 0.9]].map((row) => row.map(f)));
});

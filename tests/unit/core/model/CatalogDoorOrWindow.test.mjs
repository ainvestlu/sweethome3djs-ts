// Unit tests of the core's CatalogDoorOrWindow constructors (sh3djs/src/core/model/CatalogDoorOrWindow.ts): one test per
// constructor shape the JS edition has, each against the Java delegation chain it stands for.
// Expected values: the Java at bb90e71, `git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/<file>`:
//   CDW = CatalogDoorOrWindow.java, CPF = CatalogPieceOfFurniture.java.
// Shapes: upstream's adapter kept the 18-, 32-, 33- and 35-argument constructors only (`git show
// bb90e71:sh3djs/tools/JSweet/src/com/eteks/sweethome3d/jsweet/SweetHome3DJSweetAdapter.java`, lines 251-258). There are two of
// 18 arguments (CDW:60, CDW:670) and two of 33 (CDW:474, CDW:533); the 20-argument one (CDW:706) was restored for the furniture
// import wizard (docs/FORK.md, "Defects fixed after the conversion").
//
// Java's floats are doubles in the JS edition (JSweet maps float to number): a float default such as (float)Math.PI / 8 is
// compared after rounding both sides to a float (Math.fround). The other inputs are exact in a float.
import test from 'node:test';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { loadCore, pageArray, pageObject, plain } from '../../support/core.mjs';

const page = loadCore();
const { CatalogDoorOrWindow, PieceOfFurniture, Sash, URLContent } = page;
const { BigDecimal } = page.java.math;

const icon = new URLContent('test://icon.png');
const planIcon = new URLContent('test://plan-icon.png');
const model = new URLContent('test://window.obj');
const ROTATION = [[0, 0, 1], [0, 1, 0], [-1, 0, 0]];
const IDENTITY = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
const price = new BigDecimal('250.5');
const vat = new BigDecimal('0.21');
const sash = new Sash(0.25, 0.5, 0.75, 0, Math.PI / 2);
const SHOW_BACK_FACE = PieceOfFurniture.SHOW_BACK_FACE;
// CPF:627: (float)Math.PI / 8, the icon yaw of a piece of the default catalog, as a float
const DEFAULT_ICON_YAW = Math.fround(Math.fround(Math.PI) / 8);

/** Every value a CatalogDoorOrWindow exposes, read through its getters (arrays copied into this realm). */
function fields(piece) {
  return {
    id: piece.getId(),
    name: piece.getName(),
    description: piece.getDescription(),
    information: piece.getInformation(),
    license: piece.getLicense(),
    tags: plain(piece.getTags()),
    creationDate: piece.getCreationDate(),
    grade: piece.getGrade(),
    icon: piece.getIcon(),
    planIcon: piece.getPlanIcon(),
    model: piece.getModel(),
    width: piece.getWidth(),
    depth: piece.getDepth(),
    height: piece.getHeight(),
    elevation: piece.getElevation(),
    dropOnTopElevation: piece.getDropOnTopElevation(),
    movable: piece.isMovable(),
    doorOrWindow: piece.isDoorOrWindow(),
    staircaseCutOutShape: piece.getStaircaseCutOutShape(),
    color: piece.getColor(),
    modelRotation: plain(piece.getModelRotation()),
    modelFlags: piece.getModelFlags(),
    backFaceShown: piece.isBackFaceShown(),
    modelSize: piece.getModelSize(),
    creator: piece.getCreator(),
    resizable: piece.isResizable(),
    deformable: piece.isDeformable(),
    texturable: piece.isTexturable(),
    horizontallyRotatable: piece.isHorizontallyRotatable(),
    price: piece.getPrice(),
    valueAddedTaxPercentage: piece.getValueAddedTaxPercentage(),
    currency: piece.getCurrency(),
    propertyNames: plain(piece.getPropertyNames().toArray()).sort(),
    iconYaw: Math.fround(piece.getIconYaw()),
    iconPitch: Math.fround(piece.getIconPitch()),
    iconScale: Math.fround(piece.getIconScale()),
    proportional: piece.isProportional(),
    modifiable: piece.isModifiable(),
    wallThickness: piece.getWallThickness(),
    wallDistance: piece.getWallDistance(),
    wallCutOutOnBothSides: piece.isWallCutOutOnBothSides(),
    widthDepthDeformable: piece.isWidthDepthDeformable(),
    sashes: plain(piece.getSashes()),
    cutOutShape: piece.getCutOutShape(),
  };
}

// What the 35-argument constructor (CDW:594-615) stores, for the shapes that end there: the CDW fields as given (CDW:609-614),
// the super call's null staircase cut-out shape and false horizontal rotation (CDW:605-607), and the 31-argument piece
// constructor's defaults (CPF:623-627): not a door or window field (isDoorOrWindow is overridden, CDW:780-783), no color, the
// default catalog's icon angles and scale, proportional, not modifiable. CDW:788-791: never horizontally rotatable.
const UNMODIFIABLE = {
  staircaseCutOutShape: null,
  doorOrWindow: true,
  horizontallyRotatable: false,
  color: null,
  iconYaw: DEFAULT_ICON_YAW,
  iconPitch: 0,
  iconScale: 1,
  proportional: true,
  modifiable: false,
};

test('18 arguments, default catalog (CDW:60-67): the chain down to the 35-argument constructor', () => {
  const sashes = pageArray(page, [sash]);
  const piece = new CatalogDoorOrWindow('door-1', 'Door', 'A door', icon, model, 92, 10, 210, 0, false,
    0.5, 0.25, sashes, pageArray(page, ROTATION), 'eTeks', true, price, vat);
  assert.deepEqual(fields(piece), {
    ...UNMODIFIABLE,
    id: 'door-1',
    name: 'Door',
    description: 'A door',
    // CDW:178: no information, tags, creation date nor grade; CDW:543: no license
    information: null,
    license: null,
    tags: null,
    creationDate: null,
    grade: null,
    icon,
    // CDW:65: no plan icon
    planIcon: null,
    model,
    width: 92,
    depth: 10,
    height: 210,
    elevation: 0,
    // CDW:270-272: 1f
    dropOnTopElevation: 1,
    movable: false,
    modelRotation: ROTATION,
    // CDW:319-321: backFaceShown false; CDW:484-487: no flag
    modelFlags: 0,
    backFaceShown: false,
    // CDW:369-371: no model size
    modelSize: null,
    creator: 'eTeks',
    resizable: true,
    // CDW:99-101: deformable and texturable
    deformable: true,
    texturable: true,
    price,
    valueAddedTaxPercentage: vat,
    // CDW:138-140: no currency; CDW:429 and 543-547: no properties nor contents
    currency: null,
    propertyNames: [],
    wallThickness: 0.5,
    wallDistance: 0.25,
    // CDW:369-371: true, true
    wallCutOutOnBothSides: true,
    widthDepthDeformable: true,
    sashes: [sash],
    // CDW:223-226: no cut-out shape
    cutOutShape: null,
  });
});

test('18 arguments, modifiable (CDW:670-679): the 20-argument constructor with back face flag, pitch 0 and scale 1', () => {
  const sashes = pageArray(page, [sash]);
  const before = Date.now();
  const piece = new CatalogDoorOrWindow('Window', icon, model, 120, 15, 100, 90, true, 0.75, 0.125, sashes,
    0x336699, pageArray(page, ROTATION), true, 2048, 'AInvest', 0.5, false);
  const after = Date.now();
  const values = fields(piece);
  // CPF:773: created now (System.currentTimeMillis())
  assert.equal(values.creationDate >= before && values.creationDate <= after, true);
  assert.deepEqual({ ...values, creationDate: 'now' }, {
    // CPF:773-775, the modifiable piece constructor the 20-argument one calls (CDW:712-713)
    id: null,
    name: 'Window',
    description: null,
    information: null,
    license: null,
    tags: [],
    creationDate: 'now',
    grade: null,
    icon,
    planIcon: null,
    model,
    width: 120,
    depth: 15,
    height: 100,
    elevation: 90,
    dropOnTopElevation: 1,
    movable: true,
    doorOrWindow: true,
    staircaseCutOutShape: null,
    color: 0x336699,
    modelRotation: ROTATION,
    // CDW:677: backFaceShown ? SHOW_BACK_FACE : 0
    modelFlags: SHOW_BACK_FACE,
    backFaceShown: true,
    modelSize: 2048,
    creator: 'AInvest',
    resizable: true,
    deformable: true,
    texturable: true,
    horizontallyRotatable: false,
    price: null,
    valueAddedTaxPercentage: null,
    currency: null,
    propertyNames: [],
    // CDW:678: iconYaw, 0, 1
    iconYaw: 0.5,
    iconPitch: 0,
    iconScale: 1,
    proportional: false,
    modifiable: true,
    // CDW:714-721
    wallThickness: 0.75,
    wallDistance: 0.125,
    wallCutOutOnBothSides: true,
    widthDepthDeformable: true,
    sashes: [sash],
    cutOutShape: null,
  });
  // CDW:718-720 through the 20-argument constructor: the sashes are copied
  sashes.push(new Sash(0, 0, 1, 0, 1));
  assert.deepEqual(plain(piece.getSashes()), [sash]);
});

test('20 arguments (CDW:706-722), restored for the import wizard: the modifiable piece, sashes copied', () => {
  const sashes = pageArray(page, [sash]);
  const before = Date.now();
  const piece = new CatalogDoorOrWindow('Window', icon, model, 120, 15, 100, 90, false, 0.75, 0.125, sashes,
    null, null, PieceOfFurniture.HIDE_EDGE_COLOR_MATERIAL, null, null, 0.5, -0.25, 1.5, true);
  const after = Date.now();
  const values = fields(piece);
  assert.equal(values.creationDate >= before && values.creationDate <= after, true);
  assert.deepEqual({ ...values, creationDate: 'now' }, {
    id: null,
    name: 'Window',
    description: null,
    information: null,
    license: null,
    tags: [],
    creationDate: 'now',
    grade: null,
    icon,
    planIcon: null,
    model,
    width: 120,
    depth: 15,
    height: 100,
    elevation: 90,
    dropOnTopElevation: 1,
    movable: false,
    doorOrWindow: true,
    staircaseCutOutShape: null,
    color: null,
    // CPF:834-835: no rotation, the identity
    modelRotation: IDENTITY,
    modelFlags: PieceOfFurniture.HIDE_EDGE_COLOR_MATERIAL,
    backFaceShown: false,
    modelSize: null,
    creator: null,
    resizable: true,
    deformable: true,
    texturable: true,
    horizontallyRotatable: false,
    price: null,
    valueAddedTaxPercentage: null,
    currency: null,
    propertyNames: [],
    iconYaw: 0.5,
    iconPitch: -0.25,
    iconScale: 1.5,
    proportional: true,
    modifiable: true,
    wallThickness: 0.75,
    wallDistance: 0.125,
    wallCutOutOnBothSides: true,
    widthDepthDeformable: true,
    sashes: [sash],
    cutOutShape: null,
  });
  // CDW:718-720: a non-empty array of sashes is copied, so changing the caller's array leaves the piece unchanged
  sashes.push(new Sash(0, 0, 1, 0, 1));
  assert.deepEqual(plain(piece.getSashes()), [sash]);
});

// The arguments of the shapes of 32 to 35 arguments up to the model, which they share (CDW:416-420, 474-478, 533-537, 594-599)
function head(withLicense) {
  const tags = pageArray(page, ['door', 'garden']);
  return withLicense
    ? ['door-2', 'Garden door', 'A garden door', 'Some information', 'CC-BY', tags, 1700000000000, 4.5, icon, planIcon, model]
    : ['door-2', 'Garden door', 'A garden door', 'Some information', tags, 1700000000000, 4.5, icon, planIcon, model];
}
// What those shapes store from these arguments
const HEAD = {
  id: 'door-2',
  name: 'Garden door',
  description: 'A garden door',
  information: 'Some information',
  tags: ['door', 'garden'],
  creationDate: 1700000000000,
  grade: 4.5,
  icon,
  planIcon,
  model,
  width: 91.5,
  depth: 12.5,
  height: 208,
  elevation: 2,
  dropOnTopElevation: 0.5,
  movable: false,
  modelRotation: ROTATION,
  modelSize: 4096,
  creator: 'AInvest',
  resizable: true,
  deformable: false,
  texturable: true,
  price,
  valueAddedTaxPercentage: vat,
  currency: 'EUR',
  cutOutShape: 'M0,0 L1,0 L1,1 L0,1 z',
  wallThickness: 0.5,
  wallDistance: 0.25,
  wallCutOutOnBothSides: false,
  widthDepthDeformable: false,
  sashes: [sash],
};
// Width to wall distance, then the two wall flags and the sashes (CDW:417-419, 475-477, 534-536, 596-598)
function middle() {
  return [91.5, 12.5, 208, 2, 0.5, false, 'M0,0 L1,0 L1,1 L0,1 z', 0.5, 0.25, false, false, pageArray(page, [sash])];
}

test('32 arguments (CDW:416-430): no properties, the back face boolean turned into flags', () => {
  const piece = new CatalogDoorOrWindow(...head(false), ...middle(),
    pageArray(page, ROTATION), true, 4096, 'AInvest', true, false, true, price, vat, 'EUR');
  assert.deepEqual(fields(piece), {
    ...UNMODIFIABLE,
    ...HEAD,
    // CDW:543: no license
    license: null,
    // CDW:484-487: backFaceShown ? SHOW_BACK_FACE : 0
    modelFlags: SHOW_BACK_FACE,
    backFaceShown: true,
    // CDW:429: no properties; CDW:543-547: no contents
    propertyNames: [],
  });
});

test('33 arguments with the back face boolean (CDW:474-489)', () => {
  const properties = pageObject(page, { supplier: 'AInvest' });
  const piece = new CatalogDoorOrWindow(...head(false), ...middle(),
    pageArray(page, ROTATION), false, 4096, 'AInvest', true, false, true, price, vat, 'EUR', properties);
  assert.deepEqual(fields(piece), {
    ...UNMODIFIABLE,
    ...HEAD,
    license: null,
    // CDW:484-487: backFaceShown false, no flag
    modelFlags: 0,
    backFaceShown: false,
    // CPF:826-827: the one property
    propertyNames: ['supplier'],
  });
  assert.equal(piece.getProperty('supplier'), 'AInvest');
});

test('33 arguments with model flags (CDW:533-548)', () => {
  const properties = pageObject(page, { supplier: 'AInvest', finish: 'oak' });
  const flags = SHOW_BACK_FACE | PieceOfFurniture.HIDE_EDGE_COLOR_MATERIAL;
  const piece = new CatalogDoorOrWindow(...head(false), ...middle(),
    pageArray(page, ROTATION), flags, 4096, 'AInvest', true, false, true, price, vat, 'EUR', properties);
  assert.deepEqual(fields(piece), {
    ...UNMODIFIABLE,
    ...HEAD,
    // CDW:543: no license
    license: null,
    modelFlags: flags,
    backFaceShown: true,
    // CPF:828-833: both properties; CDW:547: no contents
    propertyNames: ['finish', 'supplier'],
  });
  assert.equal(piece.getProperty('finish'), 'oak');
});

test('35 arguments (CDW:594-615): every value as given, properties and contents merged', () => {
  const properties = pageObject(page, { supplier: 'AInvest' });
  const contents = pageObject(page, { handleModel: planIcon });
  const piece = new CatalogDoorOrWindow(...head(true), ...middle(),
    pageArray(page, ROTATION), SHOW_BACK_FACE, 4096, 'AInvest', true, false, true, price, vat, 'EUR', properties, contents);
  assert.deepEqual(fields(piece), {
    ...UNMODIFIABLE,
    ...HEAD,
    license: 'CC-BY',
    modelFlags: SHOW_BACK_FACE,
    backFaceShown: true,
    // CPF:828-833: the properties, then the contents, in one map
    propertyNames: ['handleModel', 'supplier'],
  });
  // CPF:1161-1168, 1183-1190, 1196-1198
  assert.equal(piece.getProperty('supplier'), 'AInvest');
  assert.equal(piece.getContentProperty('handleModel'), planIcon);
  assert.equal(piece.isContentProperty('handleModel'), true);
  assert.equal(piece.isContentProperty('supplier'), false);
});

// Stage 1 of the model refactor (plan 4, Task 3): each shape with null for every object argument Java lets a caller pass as null
// (a String, a Content, an array, a boxed Long or Integer, a BigDecimal, a Map). A null sashes array is kept by the 35-argument
// constructor (CDW:614, no copy), whose getSashes then reads its length: a NullPointerException in Java, the page's TypeError here.
const PageTypeError = vm.runInContext('TypeError', page);
/**
 * fields() of a piece whose sashes are null: getSashes throws, the other getters are read through a view whose getSashes gives null (and whose names are the piece's:
 * its key set is kept in a side table by the piece itself).
 */
function fieldsWithNullSashes(piece) {
  assert.throws(() => piece.getSashes(), PageTypeError); // CDW:762-764: this.sashes.length on a null array
  const { sashes, ...rest } = fields(Object.assign(Object.create(piece), { getSashes: () => null, getPropertyNames: () => piece.getPropertyNames() }));
  assert.equal(sashes, null);
  return rest;
}
// The values of a piece made with null for every object argument, besides what each test sets
const NULLS = {
  ...UNMODIFIABLE,
  id: null, name: null, description: null, information: null, license: null, tags: null, creationDate: null, grade: null,
  icon: null, planIcon: null, model: null, modelRotation: IDENTITY, modelSize: null, creator: null, price: null,
  valueAddedTaxPercentage: null, currency: null, propertyNames: [], cutOutShape: null,
  width: 1, depth: 2, height: 3, elevation: 4, dropOnTopElevation: 0.5, movable: true, wallThickness: 0.5, wallDistance: 0.25,
  resizable: true, deformable: false, texturable: true,
};

test('35 arguments (CDW:594-615) with null for every object argument', () => {
  const piece = new CatalogDoorOrWindow(null, null, null, null, null, null, null, null, null, null, null, 1, 2, 3, 4, 0.5, true, null,
    0.5, 0.25, true, false, null, null, 0, null, null, true, false, true, null, null, null, null, null);
  assert.deepEqual(fieldsWithNullSashes(piece), {
    ...NULLS, wallCutOutOnBothSides: true, widthDepthDeformable: false, modelFlags: 0, backFaceShown: false,
  });
});

test('getSashes() of a door or window made with null sashes throws Java\'s NullPointerException (CDW:762-764)', () => {
  // the 35-argument constructor keeps a null sashes array as given (CDW:614); getSashes then reads its length. The message is
  // Java's, printed by OpenJDK 21 (getSashes() of a CatalogDoorOrWindow made so, the bb90e71 classes): docs/TESTING.md, "Java
  // exceptions in the core"
  const piece = new CatalogDoorOrWindow(null, null, null, null, null, null, null, null, null, null, null, 1, 2, 3, 4, 0.5, true, null,
    0.5, 0.25, true, false, null, null, 0, null, null, true, false, true, null, null, null, null, null);
  assert.throws(() => piece.getSashes(),
    (e) => e instanceof PageTypeError && e.message === 'Cannot read the array length because "this.sashes" is null');
});

test('33 arguments with model flags (CDW:533-548) with null for every object argument', () => {
  const piece = new CatalogDoorOrWindow(null, null, null, null, null, null, null, null, null, null, 1, 2, 3, 4, 0.5, true, null,
    0.5, 0.25, false, true, null, null, 2, null, null, true, false, true, null, null, null, null);
  assert.deepEqual(fieldsWithNullSashes(piece), {
    ...NULLS, wallCutOutOnBothSides: false, widthDepthDeformable: true, modelFlags: 2, backFaceShown: false,
  });
});

test('33 arguments with the back face boolean (CDW:474-489) with null for every object argument', () => {
  const piece = new CatalogDoorOrWindow(null, null, null, null, null, null, null, null, null, null, 1, 2, 3, 4, 0.5, true, null,
    0.5, 0.25, false, true, null, null, true, null, null, true, false, true, null, null, null, null);
  // CDW:484-487: backFaceShown ? SHOW_BACK_FACE : 0
  assert.deepEqual(fieldsWithNullSashes(piece), {
    ...NULLS, wallCutOutOnBothSides: false, widthDepthDeformable: true, modelFlags: SHOW_BACK_FACE, backFaceShown: true,
  });
});

test('32 arguments (CDW:416-430) with null for every object argument', () => {
  const piece = new CatalogDoorOrWindow(null, null, null, null, null, null, null, null, null, null, 1, 2, 3, 4, 0.5, true, null,
    0.5, 0.25, true, true, null, null, false, null, null, true, false, true, null, null, null);
  // CDW:484-487: a false backFaceShown gives no flag
  assert.deepEqual(fieldsWithNullSashes(piece), {
    ...NULLS, wallCutOutOnBothSides: true, widthDepthDeformable: true, modelFlags: 0, backFaceShown: false,
  });
});

test('18 arguments, default catalog (CDW:60-67) with null for every object argument', () => {
  const piece = new CatalogDoorOrWindow(null, null, null, null, null, 1, 2, 3, 4, true, 0.5, 0.25, null, null, null, true, null, null);
  // CDW:178: no information, tags, creation date nor grade; CDW:270-272: drop on top elevation 1f; CDW:99-101: deformable and
  // texturable; CDW:369-371: both wall flags true
  assert.deepEqual(fieldsWithNullSashes(piece), {
    ...NULLS, dropOnTopElevation: 1, deformable: true, wallCutOutOnBothSides: true, widthDepthDeformable: true, modelFlags: 0,
    backFaceShown: false,
  });
});

/** The values of a modifiable door or window (CPF:773-775 through CDW:712-713) made with null for every object argument. */
const MODIFIABLE_NULLS = {
  id: null, name: null, description: null, information: null, license: null, tags: [], creationDate: 'now', grade: null,
  icon: null, planIcon: null, model: null, width: 1, depth: 2, height: 3, elevation: 4, dropOnTopElevation: 1, movable: true,
  doorOrWindow: true, staircaseCutOutShape: null, color: null, modelRotation: IDENTITY, modelSize: null, creator: null,
  resizable: true, deformable: true, texturable: true, horizontallyRotatable: false, price: null, valueAddedTaxPercentage: null,
  currency: null, propertyNames: [], modifiable: true, wallThickness: 0.5, wallDistance: 0.25, wallCutOutOnBothSides: true,
  widthDepthDeformable: true, sashes: [], cutOutShape: null,
};

test('18 arguments, modifiable (CDW:670-679) with null for every object argument and no sash: the empty array kept', () => {
  const sashes = pageArray(page, []);
  const piece = new CatalogDoorOrWindow(null, null, null, 1, 2, 3, 4, true, 0.5, 0.25, sashes, null, null, false, null, null, 0.75,
    true);
  // CDW:719-720: an empty sashes array is kept as it is, and returned as it is (CDW:762-764)
  assert.equal(piece.getSashes(), sashes);
  assert.deepEqual({ ...fields(piece), creationDate: 'now' }, {
    ...MODIFIABLE_NULLS, modelFlags: 0, backFaceShown: false, iconYaw: 0.75, iconPitch: 0, iconScale: 1, proportional: true,
  });
});

test('20 arguments (CDW:706-722) with null for every object argument', () => {
  const piece = new CatalogDoorOrWindow(null, null, null, 1, 2, 3, 4, true, 0.5, 0.25, pageArray(page, []), null, null, 4, null, null,
    0.75, 0.5, 2, false);
  assert.deepEqual({ ...fields(piece), creationDate: 'now' }, {
    ...MODIFIABLE_NULLS, modelFlags: 4, backFaceShown: false, iconYaw: 0.75, iconPitch: 0.5, iconScale: 2, proportional: false,
  });
});

test('a null sashes array throws in the modifiable constructors, as Java does (CDW:719)', () => {
  // CDW:719: sashes.length on a null array, a NullPointerException
  assert.throws(() => new CatalogDoorOrWindow('Window', icon, model, 1, 2, 3, 4, true, 0.5, 0.25, null, null, null, false, null, null,
    0.75, true), PageTypeError);
  assert.throws(() => new CatalogDoorOrWindow('Window', icon, model, 1, 2, 3, 4, true, 0.5, 0.25, null, null, null, 0, null, null,
    0.75, 0, 1, true), PageTypeError);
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

test('each boolean of each CatalogDoorOrWindow constructor lands in its own field (CDW:60-722)', () => {
  const sashes = () => pageArray(page, [sash]);
  // 18, default catalog (CDW:60-67): both wall flags true (CDW:369-371), deformable and texturable (CDW:99-101)
  eachBooleanInItsPlace((b) => new CatalogDoorOrWindow('id', 'n', null, icon, model, 1, 2, 3, 0, b.movable, 0.5, 0, sashes(), null,
    null, b.resizable, null, null), { movable: 'isMovable', resizable: 'isResizable' },
  { isWallCutOutOnBothSides: true, isWidthDepthDeformable: true, isDeformable: true, isTexturable: true, isHorizontallyRotatable: false });
  // 32 and 33 with backFaceShown (CDW:416-489)
  const flags = { movable: 'isMovable', wallCutOutOnBothSides: 'isWallCutOutOnBothSides', widthDepthDeformable: 'isWidthDepthDeformable',
    backFaceShown: 'isBackFaceShown', resizable: 'isResizable', deformable: 'isDeformable', texturable: 'isTexturable' };
  for (const properties of [[], [null]]) {
    eachBooleanInItsPlace((b) => new CatalogDoorOrWindow('id', 'n', null, null, null, null, null, icon, null, model, 1, 2, 3, 0, 1,
      b.movable, null, 0.5, 0, b.wallCutOutOnBothSides, b.widthDepthDeformable, sashes(), null, b.backFaceShown, null, null, b.resizable,
      b.deformable, b.texturable, null, null, null, ...properties), flags, { isHorizontallyRotatable: false });
  }
  // 33 with model flags and 35 (CDW:533-615)
  const { backFaceShown, ...withoutBackFace } = flags;
  for (const license of [[], [null]]) {
    eachBooleanInItsPlace((b) => new CatalogDoorOrWindow('id', 'n', null, null, ...license, null, null, null, icon, null, model, 1, 2,
      3, 0, 1, b.movable, null, 0.5, 0, b.wallCutOutOnBothSides, b.widthDepthDeformable, sashes(), null, 0, null, null, b.resizable,
      b.deformable, b.texturable, null, null, null, null, ...license), withoutBackFace, { isHorizontallyRotatable: false });
  }
  // 18 and 20, modifiable (CDW:670-722)
  eachBooleanInItsPlace((b) => new CatalogDoorOrWindow('n', icon, model, 1, 2, 3, 0, b.movable, 0.5, 0, sashes(), null, null,
    b.backFaceShown, null, null, 0, b.proportional), { movable: 'isMovable', backFaceShown: 'isBackFaceShown', proportional: 'isProportional' },
  { isModifiable: true, isWallCutOutOnBothSides: true });
  eachBooleanInItsPlace((b) => new CatalogDoorOrWindow('n', icon, model, 1, 2, 3, 0, b.movable, 0.5, 0, sashes(), null, null, 0, null,
    null, 0, 0, 1, b.proportional), { movable: 'isMovable', proportional: 'isProportional' }, { isWidthDepthDeformable: true });
});

test('the wall thickness and distance take the float of a double, in every shape (CatalogDoorOrWindow.java:61-62, defect 334)', () => {
  // CDW:31-32 float wallThickness, wallDistance, parameters of every constructor (CDW:61-62, 95-97, ..., 640-641, 673, 709): stored as
  // floats (CDW:611-614), as are the sizes of CatalogPieceOfFurniture's (defect 333). 0.3 as a float is 0.30000001192092896 (OpenJDK 21)
  const f = Math.fround;
  assert.equal(f(0.3), 0.30000001192092896);
  const sashes = () => pageArray(page, [sash]);
  const walls = (piece) => [piece.getWallThickness(), piece.getWallDistance()];
  const eighteen = new CatalogDoorOrWindow('door-1', 'Door', 'A door', icon, model, 92, 10, 210, 0, false, 0.3, 1 / 3, sashes(),
    pageArray(page, ROTATION), 'eTeks', true, price, vat);
  const modifiable = new CatalogDoorOrWindow('Window', icon, model, 120, 15, 100, 90, true, 0.3, 1 / 3, sashes(), 0x336699,
    pageArray(page, ROTATION), true, 2048, 'AInvest', 0.5, false);
  const twenty = new CatalogDoorOrWindow('Window', icon, model, 120, 15, 100, 90, true, 0.3, 1 / 3, sashes(), 0x336699,
    pageArray(page, ROTATION), 0, 2048, 'AInvest', 0.5, 0, 1, false);
  const thirtyFive = new CatalogDoorOrWindow(null, null, null, null, null, null, null, null, null, null, null, 1, 2, 3, 4, 0.5, true, null,
    0.3, 1 / 3, true, false, null, null, 0, null, null, true, false, true, null, null, null, null, null);
  for (const piece of [eighteen, modifiable, twenty, thirtyFive]) {
    assert.deepEqual(walls(piece), [f(0.3), f(1 / 3)]);
  }
});

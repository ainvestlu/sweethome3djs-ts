// Unit tests of the core's CatalogPieceOfFurniture (sh3djs/src/core/model/CatalogPieceOfFurniture.ts): the search filter, and
// the kept constructors that the signature audit found hollow (docs/AUDIT.md, defects 1-3).
// Expected values: CatalogPieceOfFurniture.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/CatalogPieceOfFurniture.java`),
// cited CPF:<line>.
//
// Java's floats are doubles in the JS edition (JSweet maps float to number): a float default such as (float)Math.PI / 8 is
// compared after rounding both sides to a float (Math.fround). The other inputs are exact in a float.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore, pageArray, plain } from '../../support/core.mjs';

const page = loadCore();
const { CatalogPieceOfFurniture, URLContent, Big } = page;

// The 38-argument constructor with only the name and no tags set: the other values are null, as the Java's matching code
// (getFilterCriteria, CatalogPieceOfFurniture.java:1317-1336) then looks at the name alone
function piece(name) {
  const args = new Array(38).fill(null);
  args[1] = name;
  args[5] = pageArray(page, []);
  return new CatalogPieceOfFurniture(...args);
}

test('a filter is split on whitespace and ASCII punctuation, as filter.split("\\\\s|\\\\p{Punct}|\\\\|") does', () => {
  // CatalogPieceOfFurniture.java:1277 splits on \s, \p{Punct} and "|"; each non-empty piece must match (java:1251-1264, matchesFilter)
  for (const filter of ['chair,red', 'chair-red', 'chair red', 'chair|red', 'red;chair', 'red.chair', 'red/chair', 'red_chair']) {
    assert.equal(piece('Red chair').matchesFilter(filter), true, filter);
    assert.equal(piece('Blue chair').matchesFilter(filter), false, filter);
  }
});

test('every one of the 32 ASCII characters of \\p{Punct} separates criteria', () => {
  // Java's \p{Punct} without UNICODE_CHARACTER_CLASS is exactly these 32 characters (java.util.regex.Pattern, POSIX class Punct)
  for (const c of '!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~') {
    assert.equal(piece('Red chair').matchesFilter(`chair${c}red`), true, c);
    assert.equal(piece('Blue chair').matchesFilter(`chair${c}red`), false, c);
  }
});

test('a criterion is not split into single letters', () => {
  // java:1277 keeps "zq" whole: it must be found as such, and "zebra quilt" has no "zq" (Z and Q are in different words)
  assert.equal(piece('Zebra Quilt').matchesFilter('zq'), false);
  assert.equal(piece('Zebra Quilt').matchesFilter('zebra'), true);
  assert.equal(piece('Cabinet').matchesFilter('c'), true);
});

test('empty criteria are skipped, leading, inner and trailing', () => {
  // java:1280: `if (criterion.length() > 0)`, so "chair,,red", ",chair" and "chair," are one or two real criteria
  assert.equal(piece('Red chair').matchesFilter('chair,,red'), true);
  assert.equal(piece('Blue chair').matchesFilter('chair,,red'), false);
  assert.equal(piece('Red chair').matchesFilter(',chair'), true);
  assert.equal(piece('Red chair').matchesFilter('chair,'), true);
  assert.equal(piece('Red table').matchesFilter('chair,'), false);
});

test('a filter made only of separators matches everything', () => {
  // java:1284-1285: no criterion left, EMPTY_CRITERIA, and matchesFilter's 0 == 0 (java:1255-1265)
  assert.equal(piece('Red chair').matchesFilter(', ;'), true);
});

test('accented letters stay inside their words', () => {
  // ñ, í, ú are not in \p{Punct} (ASCII only), so java:1277 does not split on them
  assert.equal(piece('Silla ñandú').matchesFilter('silla ñandú'), true);
  assert.equal(piece('Silla ñandú').matchesFilter('ñandú'), true);
  // were ñandú cut into letters, a name holding each letter would match
  assert.equal(piece('Silla ú dnañ').matchesFilter('ñandú'), false);
  assert.equal(piece('Casa Árbol').matchesFilter('casa-Árbol'), true);
  assert.equal(piece('Casa Abrol í').matchesFilter('casa-Árbol'), false);
});

test('matchesFilter runs: the comparator has a collation key (Collator PRIMARY strength)', () => {
  // CatalogPieceOfFurniture.java:84-85: COMPARATOR = Collator.getInstance() with setStrength(PRIMARY), whose getCollationKey the filter code calls;
  // PRIMARY ignores case and accents
  assert.doesNotThrow(() => piece('Red chair').matchesFilter('chair'));
  assert.equal(piece('Red chair').matchesFilter('chair'), true);
  assert.equal(piece('Red chair').matchesFilter('CHAIR'), true);
  assert.equal(piece('Casa Árbol').matchesFilter('arbol'), true);
  assert.equal(piece('Casa Arbol').matchesFilter('ÁRBOL'), true);
  assert.equal(piece('Red chair').matchesFilter('table'), false);
});

// The constructors of the default catalog that the adapter keeps with 16 and 18 arguments (`git show
// bb90e71:sh3djs/tools/JSweet/src/com/eteks/sweethome3d/jsweet/SweetHome3DJSweetAdapter.java`, lines 226-241) delegate through
// erased ones (CPF:162, 262, 305) to the private 38-argument one (CPF:778-849): CPF:305-315, the 24-argument constructor,
// calls the private one directly.

const icon = new URLContent('test://icon.png');
const planIcon = new URLContent('test://plan-icon.png');
const model = new URLContent('test://chair.obj');
const ROTATION = [[0, 0, 1], [0, 1, 0], [-1, 0, 0]];
const price = new Big('99.9');
const vat = new Big('0.21');
// CPF:315: (float)Math.PI / 8, the icon yaw of a piece of the default catalog, as a float
const DEFAULT_ICON_YAW = Math.fround(Math.fround(Math.PI) / 8);

/** Every value a CatalogPieceOfFurniture exposes, read through its getters (arrays copied into this realm). */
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
    propertyNames: plain(piece.getPropertyNames()).sort(),
    iconYaw: Math.fround(piece.getIconYaw()),
    iconPitch: Math.fround(piece.getIconPitch()),
    iconScale: Math.fround(piece.getIconScale()),
    proportional: piece.isProportional(),
    modifiable: piece.isModifiable(),
  };
}

// What the chain from the 18-argument constructor (CPF:224-233) stores besides its arguments: no staircase cut-out shape and no
// currency (CPF:231-232); no information, empty tags, no creation date nor grade (CPF:269); no license, drop on top elevation 1f,
// not a door or window, no color, no model flag, no model size, horizontally rotatable, no properties nor contents, the default
// catalog's icon yaw, pitch 0, scale 1, proportional, not modifiable (CPF:313-315)
const DEFAULT_CATALOG = {
  information: null,
  license: null,
  tags: [],
  creationDate: null,
  grade: null,
  dropOnTopElevation: 1,
  doorOrWindow: false,
  staircaseCutOutShape: null,
  color: null,
  modelFlags: 0,
  backFaceShown: false,
  modelSize: null,
  horizontallyRotatable: true,
  currency: null,
  propertyNames: [],
  iconYaw: DEFAULT_ICON_YAW,
  iconPitch: 0,
  iconScale: 1,
  proportional: true,
  modifiable: false,
};

test('18 arguments, default catalog (CPF:224-233): the chain down to the private constructor', () => {
  const piece = new CatalogPieceOfFurniture('chair-1', 'Chair', 'A chair', icon, planIcon, model, 45, 50, 90, 2, true,
    pageArray(page, ROTATION), 'eTeks', true, false, true, price, vat);
  assert.deepEqual(fields(piece), {
    ...DEFAULT_CATALOG,
    id: 'chair-1',
    name: 'Chair',
    description: 'A chair',
    icon,
    planIcon,
    model,
    width: 45,
    depth: 50,
    height: 90,
    elevation: 2,
    movable: true,
    modelRotation: ROTATION,
    creator: 'eTeks',
    resizable: true,
    deformable: false,
    texturable: true,
    price,
    valueAddedTaxPercentage: vat,
  });
});

test('16 arguments with a plan icon (CPF:191-197): the 18-argument constructor, deformable and texturable', () => {
  const piece = new CatalogPieceOfFurniture('table-1', 'Table', 'A table', icon, planIcon, model, 120, 80, 75, 0, false,
    pageArray(page, ROTATION), 'AInvest', false, price, vat);
  assert.deepEqual(fields(piece), {
    ...DEFAULT_CATALOG,
    id: 'table-1',
    name: 'Table',
    description: 'A table',
    icon,
    planIcon,
    model,
    width: 120,
    depth: 80,
    height: 75,
    elevation: 0,
    movable: false,
    modelRotation: ROTATION,
    creator: 'AInvest',
    resizable: false,
    // CPF:197: true, true
    deformable: true,
    texturable: true,
    price,
    valueAddedTaxPercentage: vat,
  });
});

test('16 arguments with doorOrWindow (CPF:133-139): the 15-argument constructor, which drops doorOrWindow, and no plan icon', () => {
  const piece = new CatalogPieceOfFurniture('door-1', 'Door', 'A door', icon, model, 92, 10, 210, 0, false, true,
    pageArray(page, ROTATION), 'eTeks', true, null, null);
  assert.deepEqual(fields(piece), {
    ...DEFAULT_CATALOG,
    id: 'door-1',
    name: 'Door',
    description: 'A door',
    icon,
    // CPF:166: null plan icon
    planIcon: null,
    model,
    width: 92,
    depth: 10,
    height: 210,
    elevation: 0,
    movable: false,
    // CPF:138-139 does not pass doorOrWindow on: the piece is not a door or window (DEFAULT_CATALOG, CPF:314)
    modelRotation: ROTATION,
    creator: 'eTeks',
    resizable: true,
    // CPF:197 via CPF:166: true, true
    deformable: true,
    texturable: true,
    price: null,
    valueAddedTaxPercentage: null,
  });
});

test('a null model rotation becomes the identity, and a given one is copied (CPF:834-838)', () => {
  const rotation = pageArray(page, ROTATION);
  const piece = new CatalogPieceOfFurniture('chair-2', 'Chair', null, icon, null, model, 45, 50, 90, 0, true,
    rotation, null, true, price, vat);
  rotation[0][0] = 7;
  assert.deepEqual(plain(piece.getModelRotation()), ROTATION);
  const identity = new CatalogPieceOfFurniture('chair-3', 'Chair', null, icon, null, model, 45, 50, 90, 0, true,
    null, null, true, price, vat);
  assert.deepEqual(plain(identity.getModelRotation()), [[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
});

// The constructors with the id, information, tags, creation date and grade (CPF:262-628), one test per shape. The Java chain of each
// ends in the private constructor (CPF:778-849) and its defaults are cited: CPF:313-315 (license, doorOrWindow, color, content,
// icon yaw/pitch/scale, proportional, modifiable), CPF:459-461, 512-515, 566-569, 623-627 (the chain between them).
// A Java Map is an Object of the page in the JS edition: the dispatcher tests `instanceof Object` of the page's realm, which a
// literal of the test's realm does not satisfy
const PageObject = vm.runInContext('Object', page);
const pageMap = (entries) => Object.assign(new PageObject(), entries);
const TAGS = ['oak', 'chair'];
const CREATION_DATE = 1234567890123;
const GRADE = 4.5;
/** The values a long constructor gives, shared by the shapes below. */
function longPiece(overrides = {}) {
  return {
    id: 'chair-9',
    name: 'Chair',
    description: 'A chair',
    information: 'info',
    license: null,
    tags: TAGS,
    creationDate: CREATION_DATE,
    grade: GRADE,
    icon,
    planIcon,
    model,
    width: 45,
    depth: 50,
    height: 90,
    elevation: 2,
    dropOnTopElevation: 0.5,
    movable: true,
    doorOrWindow: false,
    staircaseCutOutShape: 'M0,0 L1,0 L1,1 Z',
    color: null,
    modelRotation: ROTATION,
    modelFlags: 1,
    backFaceShown: true,
    modelSize: null,
    creator: 'eTeks',
    resizable: true,
    deformable: false,
    texturable: true,
    horizontallyRotatable: true,
    price,
    valueAddedTaxPercentage: vat,
    currency: 'EUR',
    propertyNames: [],
    iconYaw: DEFAULT_ICON_YAW,
    iconPitch: 0,
    iconScale: 1,
    proportional: true,
    modifiable: false,
    ...overrides,
  };
}

test('26 arguments with drop on top elevation and back face (CPF:399-411): no model size, horizontally rotatable, no property', () => {
  // CPF:408-410 passes null for the model size and true for horizontallyRotatable down to CPF:450; CPF:512-513 turns backFaceShown
  // into the model flag SHOW_BACK_FACE (0x01); CPF:623-627 gives no license, no contents and the default icon values
  const piece = new CatalogPieceOfFurniture('chair-9', 'Chair', 'A chair', 'info', pageArray(page, TAGS), CREATION_DATE, GRADE,
    icon, planIcon, model, 45, 50, 90, 2, 0.5, true, 'M0,0 L1,0 L1,1 Z', pageArray(page, ROTATION), true, 'eTeks',
    true, false, true, price, vat, 'EUR');
  assert.deepEqual(fields(piece), longPiece());
  // a false backFaceShown gives the model flags 0
  const hidden = new CatalogPieceOfFurniture('chair-9', 'Chair', 'A chair', 'info', pageArray(page, TAGS), CREATION_DATE, GRADE,
    icon, planIcon, model, 45, 50, 90, 2, 0.5, true, null, null, false, 'eTeks', true, false, true, price, vat, 'EUR');
  assert.equal(hidden.getModelFlags(), 0);
  assert.equal(hidden.isBackFaceShown(), false);
});

test('28 arguments with model size and horizontallyRotatable (CPF:450-462): no property', () => {
  // CPF:459-461 passes everything on, with properties null (CPF:502)
  const piece = new CatalogPieceOfFurniture('chair-9', 'Chair', 'A chair', 'info', pageArray(page, TAGS), CREATION_DATE, GRADE,
    icon, planIcon, model, 45, 50, 90, 2, 0.5, true, 'M0,0 L1,0 L1,1 Z', pageArray(page, ROTATION), true, 4096, 'eTeks',
    true, false, true, false, price, vat, 'EUR');
  assert.deepEqual(fields(piece), longPiece({ modelSize: 4096, horizontallyRotatable: false }));
});

test('29 arguments with backFaceShown and properties (CPF:502-516): the properties are kept', () => {
  // CPF:512-515 modelFlags = backFaceShown ? SHOW_BACK_FACE : 0, then the properties go to CPF:556
  const piece = new CatalogPieceOfFurniture('chair-9', 'Chair', 'A chair', 'info', pageArray(page, TAGS), CREATION_DATE, GRADE,
    icon, planIcon, model, 45, 50, 90, 2, 0.5, true, 'M0,0 L1,0 L1,1 Z', pageArray(page, ROTATION), true, 4096, 'eTeks',
    true, false, true, false, price, vat, 'EUR', pageMap({ brand: 'Acme' }));
  assert.deepEqual(fields(piece), longPiece({ modelSize: 4096, horizontallyRotatable: false, propertyNames: ['brand'] }));
  assert.equal(piece.getProperty('brand'), 'Acme');
});

test('29 arguments with model flags and properties (CPF:556-570): no license and no content', () => {
  // CPF:566-569: this(id, ..., information, null /* license */, tags, ..., modelFlags, ..., properties, null /* contents */) -> CPF:612
  const piece = new CatalogPieceOfFurniture('chair-9', 'Chair', 'A chair', 'info', pageArray(page, TAGS), CREATION_DATE, GRADE,
    icon, planIcon, model, 45, 50, 90, 2, 0.5, true, 'M0,0 L1,0 L1,1 Z', pageArray(page, ROTATION), 5, 4096, 'eTeks',
    true, false, true, false, price, vat, 'EUR', pageMap({ brand: 'Acme' }));
  assert.deepEqual(fields(piece), longPiece({ modelFlags: 5, backFaceShown: true, modelSize: 4096, horizontallyRotatable: false,
    propertyNames: ['brand'] }));
  const noBackFace = new CatalogPieceOfFurniture('chair-9', 'Chair', 'A chair', 'info', pageArray(page, TAGS), CREATION_DATE, GRADE,
    icon, planIcon, model, 45, 50, 90, 2, 0.5, true, null, null, 4, null, 'eTeks', true, false, true, true, price, vat, 'EUR', null);
  assert.equal(noBackFace.getModelFlags(), 4);
  assert.equal(noBackFace.isBackFaceShown(), false); // CPF:1047-1048: (modelFlags & 0x01) == 0x01
});

test('31 arguments with license, properties and contents (CPF:612-628): the license and both maps are kept', () => {
  // CPF:623-627: doorOrWindow false, no color, default icon values; CPF:803-830 merges properties and contents in one map
  const content = new URLContent('test://extra.bin');
  const piece = new CatalogPieceOfFurniture('chair-9', 'Chair', 'A chair', 'info', 'CC-BY', pageArray(page, TAGS), CREATION_DATE, GRADE,
    icon, planIcon, model, 45, 50, 90, 2, 0.5, true, 'M0,0 L1,0 L1,1 Z', pageArray(page, ROTATION), 1, 4096, 'eTeks',
    true, false, true, false, price, vat, 'EUR', pageMap({ brand: 'Acme' }), pageMap({ extra: content }));
  assert.deepEqual(fields(piece), longPiece({ license: 'CC-BY', modelSize: 4096, horizontallyRotatable: false,
    propertyNames: ['brand', 'extra'] }));
  assert.equal(piece.getProperty('brand'), 'Acme');
  assert.equal(piece.getContentProperty('extra'), content);
});

test('16 arguments with a name, an icon and a model (CPF:734-743): a piece of the 3D importer, made now, with an icon pitch of -PI/16', () => {
  // CPF:739-742: id, description, information and license null, no tag, creationDate = now, no grade, no plan icon, drop on top
  // elevation 1f, not a door or window, resizable, deformable, texturable, horizontally rotatable, no price nor currency,
  // no property, icon pitch (float)(-Math.PI / 16), icon scale 1, modifiable
  const before = Date.now();
  const piece = new CatalogPieceOfFurniture('Chair', icon, model, 45, 50, 90, 2, true, 'M0,0 L1,0 L1,1 Z', 0xFF112233 | 0,
    pageArray(page, ROTATION), true, 4096, 'eTeks', 0.75, false);
  const after = Date.now();
  assert.ok(piece.getCreationDate() >= before && piece.getCreationDate() <= after, 'creation date is the time of the call');
  assert.deepEqual({ ...fields(piece), creationDate: null }, {
    ...DEFAULT_CATALOG,
    id: null,
    name: 'Chair',
    description: null,
    information: null,
    license: null,
    tags: [],
    creationDate: null,
    grade: null,
    icon,
    planIcon: null,
    model,
    width: 45,
    depth: 50,
    height: 90,
    elevation: 2,
    dropOnTopElevation: 1,
    movable: true,
    doorOrWindow: false,
    staircaseCutOutShape: 'M0,0 L1,0 L1,1 Z',
    color: 0xFF112233 | 0,
    modelRotation: ROTATION,
    modelFlags: 1,
    backFaceShown: true,
    modelSize: 4096,
    creator: 'eTeks',
    resizable: true,
    deformable: true,
    texturable: true,
    horizontallyRotatable: true,
    price: null,
    valueAddedTaxPercentage: null,
    currency: null,
    propertyNames: [],
    iconYaw: 0.75,
    iconPitch: Math.fround(-Math.PI / 16),
    iconScale: 1,
    proportional: false,
    modifiable: true,
  });
});

// Unit tests of the core's CatalogPieceOfFurniture (sh3djs/src/core/model/CatalogPieceOfFurniture.ts): the search filter, and
// the kept constructors that the signature audit found hollow (docs/AUDIT.md, defects 1-3).
// Expected values: CatalogPieceOfFurniture.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/CatalogPieceOfFurniture.java`),
// cited CPF:<line>.
//
// Java's floats are doubles in the JS edition (JSweet maps float to number): a float default such as (float)Math.PI / 8 is
// compared after rounding both sides to a float (Math.fround). The other inputs are exact in a float.
import test from 'node:test';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { loadCore, pageArray, pageObject, plain } from '../../support/core.mjs';

const page = loadCore();
const { CatalogPieceOfFurniture, URLContent } = page;
const { BigDecimal } = page.java.math;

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
const price = new BigDecimal('99.9');
const vat = new BigDecimal('0.21');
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
    propertyNames: plain(piece.getPropertyNames().toArray()).sort(),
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
    true, false, true, false, price, vat, 'EUR', pageObject(page, { brand: 'Acme' }));
  assert.deepEqual(fields(piece), longPiece({ modelSize: 4096, horizontallyRotatable: false, propertyNames: ['brand'] }));
  assert.equal(piece.getProperty('brand'), 'Acme');
});

test('29 arguments with model flags and properties (CPF:556-570): no license and no content', () => {
  // CPF:566-569: this(id, ..., information, null /* license */, tags, ..., modelFlags, ..., properties, null /* contents */) -> CPF:612
  const piece = new CatalogPieceOfFurniture('chair-9', 'Chair', 'A chair', 'info', pageArray(page, TAGS), CREATION_DATE, GRADE,
    icon, planIcon, model, 45, 50, 90, 2, 0.5, true, 'M0,0 L1,0 L1,1 Z', pageArray(page, ROTATION), 5, 4096, 'eTeks',
    true, false, true, false, price, vat, 'EUR', pageObject(page, { brand: 'Acme' }));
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
    true, false, true, false, price, vat, 'EUR', pageObject(page, { brand: 'Acme' }), pageObject(page, { extra: content }));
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

// Stage 1 of the model refactor (plan 4, Task 3): every kept constructor with the values Java lets a caller pass, null for each object
// argument above all (a String, a Content, an array, a boxed Long, Float or Integer, a BigDecimal, a Map), then the methods. The
// kept shapes are those of upstream's adapter (`git show bb90e71:sh3djs/tools/JSweet/src/com/eteks/sweethome3d/jsweet/SweetHome3DJSweetAdapter.java`,
// lines 226-241: the constructors of 16, 26, 28, 29, 31 and 18 arguments) and the private one of 38 (CPF:778), which this file's
// filter tests call.
const FurnitureCatalog = page.FurnitureCatalog;
const FurnitureCategory = page.FurnitureCategory;
const IDENTITY = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
// CPF:742 and CPF:774: (float)(-Math.PI / 16), the icon pitch of a piece of the 3D importer
const IMPORTER_ICON_PITCH = Math.fround(-Math.PI / 16);
/** What a piece made with null for each object argument gives back: null, except a null model rotation, the identity (CPF:834-835). */
const NULLS = {
  id: null, name: null, description: null, information: null, license: null, tags: null, creationDate: null, grade: null,
  icon: null, planIcon: null, model: null, staircaseCutOutShape: null, color: null, modelRotation: IDENTITY, modelSize: null,
  creator: null, price: null, valueAddedTaxPercentage: null, currency: null, propertyNames: [],
};

test('38 arguments (CPF:778-849, private) with null for every object argument: each field as given, the identity rotation', () => {
  const piece = new CatalogPieceOfFurniture(null, null, null, null, null, null, null, null, null, null, null, 1, 2, 3, 4, 0.5,
    true, true, null, null, null, 1, null, null, false, true, false, true, null, null, null, null, null, 0.5, 0.25, 2, false, true);
  assert.deepEqual(fields(piece), {
    ...NULLS,
    width: 1, depth: 2, height: 3, elevation: 4, dropOnTopElevation: 0.5, movable: true, doorOrWindow: true, modelFlags: 1,
    backFaceShown: true, resizable: false, deformable: true, texturable: false, horizontallyRotatable: true,
    iconYaw: 0.5, iconPitch: 0.25, iconScale: 2, proportional: false, modifiable: true,
  });
});

test('38 arguments with an empty model rotation, prices and both maps (CPF:778-849): an empty rotation is kept as given', () => {
  // CPF:836-837: a rotation that is not null is deep cloned, even an empty one (new float [0][])
  const piece = new CatalogPieceOfFurniture('id', 'Name', null, null, null, pageArray(page, []), null, null, icon, null, model, 1, 2, 3,
    0, 1, false, false, null, null, pageArray(page, []), 0, null, null, true, true, true, true, price, vat, 'EUR',
    pageObject(page, { a: 'b' }), pageObject(page, { c: icon }), 0, 0, 1, true, false);
  assert.deepEqual(plain(piece.getModelRotation()), []);
  assert.equal(piece.getPrice(), price);
  assert.equal(piece.getValueAddedTaxPercentage(), vat);
  assert.deepEqual(plain(piece.getPropertyNames().toArray()).sort(), ['a', 'c']);
});

/** A 38-argument piece with the given properties and contents. */
function withMaps(properties, contents) {
  return new CatalogPieceOfFurniture('id', 'Name', null, null, null, pageArray(page, []), null, null, icon, null, model, 1, 2, 3,
    0, 1, false, false, null, null, null, 0, null, null, true, true, true, true, null, null, null, properties, contents, 0, 0, 1, true, false);
}

test('the properties and the contents are merged in one map, whatever their sizes (CPF:803-830)', () => {
  // CPF:804-806: no property and no content, an empty map
  assert.deepEqual(plain(withMaps(pageObject(page), pageObject(page)).getPropertyNames().toArray()), []);
  // CPF:807-808: no property and one content, a singleton map of the content
  const one = withMaps(pageObject(page), pageObject(page, { image: icon }));
  assert.deepEqual(plain(one.getPropertyNames().toArray()), ['image']);
  assert.equal(one.getContentProperty('image'), icon);
  assert.equal(one.isContentProperty('image'), true);
  assert.equal(one.getProperty('image'), null); // CPF:1161-1167: a content is not a String
  // CPF:809-810: no property and several contents, a copy of the contents
  const two = withMaps(null, pageObject(page, { image: icon, model }));
  assert.deepEqual(plain(two.getPropertyNames().toArray()).sort(), ['image', 'model']);
  assert.equal(two.getContentProperty('model'), model);
  // CPF:812-813: one property and no content, a singleton map of the property
  const single = withMaps(pageObject(page, { brand: 'Acme' }), null);
  assert.deepEqual(plain(single.getPropertyNames().toArray()), ['brand']);
  assert.equal(single.getProperty('brand'), 'Acme');
  assert.equal(single.isContentProperty('brand'), false);
  assert.equal(single.getContentProperty('brand'), null); // CPF:1183-1189: a String is not a content
  // CPF:812: one property and an empty content map, the same singleton map
  assert.deepEqual(plain(withMaps(pageObject(page, { brand: 'Acme' }), pageObject(page)).getPropertyNames().toArray()), ['brand']);
  // CPF:814-819: one property and one content, a map of both
  const both = withMaps(pageObject(page, { brand: 'Acme' }), pageObject(page, { image: icon }));
  assert.deepEqual(plain(both.getPropertyNames().toArray()).sort(), ['brand', 'image']);
  assert.equal(both.getProperty('brand'), 'Acme');
  assert.equal(both.getContentProperty('image'), icon);
  // CPF:815-818: several properties and no content map
  const many = withMaps(pageObject(page, { brand: 'Acme', size: 'L' }), null);
  assert.deepEqual(plain(many.getPropertyNames().toArray()).sort(), ['brand', 'size']);
  // a name that is not a property reads null (Map.get), and is not a content
  assert.equal(many.getProperty('missing'), null);
  assert.equal(many.getContentProperty('missing'), null);
  assert.equal(many.isContentProperty('missing'), false);
});

test('31 arguments (CPF:612-628) with null for every object argument', () => {
  const piece = new CatalogPieceOfFurniture(null, null, null, null, null, null, null, null, null, null, null, 1, 2, 3, 4, 0.5, true,
    null, null, 0, null, null, true, false, true, false, null, null, null, null, null);
  assert.deepEqual(fields(piece), {
    ...DEFAULT_CATALOG, ...NULLS,
    width: 1, depth: 2, height: 3, elevation: 4, dropOnTopElevation: 0.5, movable: true, resizable: true, deformable: false,
    texturable: true, horizontallyRotatable: false,
  });
});

test('29 arguments with backFaceShown (CPF:502-516) with null for every object argument', () => {
  const piece = new CatalogPieceOfFurniture(null, null, null, null, null, null, null, null, null, null, 1, 2, 3, 4, 0.5, true,
    null, null, true, null, null, true, false, true, false, null, null, null, null);
  assert.deepEqual(fields(piece), {
    ...DEFAULT_CATALOG, ...NULLS,
    width: 1, depth: 2, height: 3, elevation: 4, dropOnTopElevation: 0.5, movable: true, modelFlags: 1, backFaceShown: true,
    resizable: true, deformable: false, texturable: true, horizontallyRotatable: false,
  });
});

test('29 arguments with model flags (CPF:556-570) with null for every object argument, and one property', () => {
  const piece = new CatalogPieceOfFurniture(null, null, null, null, null, null, null, null, null, null, 1, 2, 3, 4, 0.5, true,
    null, null, 2, null, null, true, false, true, false, null, null, null, null);
  assert.deepEqual(fields(piece), {
    ...DEFAULT_CATALOG, ...NULLS,
    width: 1, depth: 2, height: 3, elevation: 4, dropOnTopElevation: 0.5, movable: true, modelFlags: 2,
    resizable: true, deformable: false, texturable: true, horizontallyRotatable: false,
  });
  // CPF:812-813 through CPF:612: one property, a singleton map
  const single = new CatalogPieceOfFurniture('id', 'Name', null, null, pageArray(page, []), null, null, icon, null, model, 1, 2, 3, 0,
    1, true, null, null, 0, null, null, true, true, true, true, null, null, null, pageObject(page, { brand: 'Acme' }));
  assert.equal(single.getProperty('brand'), 'Acme');
  // CPF:815-818 through CPF:612: several properties, a copy
  const many = new CatalogPieceOfFurniture('id', 'Name', null, null, pageArray(page, []), null, null, icon, null, model, 1, 2, 3, 0,
    1, true, null, null, 0, null, null, true, true, true, true, null, null, null, pageObject(page, { brand: 'Acme', size: 'L' }));
  assert.deepEqual(plain(many.getPropertyNames().toArray()).sort(), ['brand', 'size']);
});

test('29 arguments with backFaceShown and several properties (CPF:502-516)', () => {
  const many = new CatalogPieceOfFurniture('id', 'Name', null, null, pageArray(page, []), null, null, icon, null, model, 1, 2, 3, 0,
    1, true, null, null, false, null, null, true, true, true, true, null, null, null, pageObject(page, { brand: 'Acme', size: 'L' }));
  assert.deepEqual(plain(many.getPropertyNames().toArray()).sort(), ['brand', 'size']);
  assert.equal(many.getModelFlags(), 0);
  const single = new CatalogPieceOfFurniture('id', 'Name', null, null, pageArray(page, []), null, null, icon, null, model, 1, 2, 3, 0,
    1, true, null, null, false, null, null, true, true, true, true, null, null, null, pageObject(page, { brand: 'Acme' }));
  assert.deepEqual(plain(single.getPropertyNames().toArray()), ['brand']);
});

test('31 arguments with the properties and the contents in each combination (CPF:612-628, CPF:803-830)', () => {
  /** A 31-argument piece with the given maps. */
  const piece31 = (properties, contents) => new CatalogPieceOfFurniture('id', 'Name', null, null, null, pageArray(page, []), null,
    null, icon, null, model, 1, 2, 3, 0, 1, true, null, null, 0, null, null, true, true, true, true, null, null, null, properties, contents);
  assert.deepEqual(plain(piece31(null, pageObject(page, { image: icon })).getPropertyNames().toArray()), ['image']);
  assert.deepEqual(plain(piece31(null, pageObject(page, { image: icon, model })).getPropertyNames().toArray()).sort(), ['image', 'model']);
  assert.deepEqual(plain(piece31(pageObject(page, { brand: 'Acme' }), null).getPropertyNames().toArray()), ['brand']);
  assert.deepEqual(plain(piece31(pageObject(page, { brand: 'Acme', size: 'L' }), pageObject(page, { image: icon })).getPropertyNames().toArray())
    .sort(), ['brand', 'image', 'size']);
  assert.deepEqual(plain(piece31(pageObject(page, { brand: 'Acme', size: 'L' }), null).getPropertyNames().toArray()).sort(), ['brand', 'size']);
});

test('28 arguments (CPF:450-462) with null for every object argument', () => {
  const piece = new CatalogPieceOfFurniture(null, null, null, null, null, null, null, null, null, null, 1, 2, 3, 4, 0.5, true,
    null, null, false, null, null, true, false, true, false, null, null, null);
  assert.deepEqual(fields(piece), {
    ...DEFAULT_CATALOG, ...NULLS,
    width: 1, depth: 2, height: 3, elevation: 4, dropOnTopElevation: 0.5, movable: true,
    resizable: true, deformable: false, texturable: true, horizontallyRotatable: false,
  });
});

test('26 arguments (CPF:399-411) with null for every object argument', () => {
  const piece = new CatalogPieceOfFurniture(null, null, null, null, null, null, null, null, null, null, 1, 2, 3, 4, 0.5, true,
    null, null, false, null, true, false, true, null, null, null);
  assert.deepEqual(fields(piece), {
    ...DEFAULT_CATALOG, ...NULLS,
    width: 1, depth: 2, height: 3, elevation: 4, dropOnTopElevation: 0.5, movable: true,
    resizable: true, deformable: false, texturable: true,
  });
});

test('18 arguments, modifiable (CPF:768-776), as ModelPreviewComponent.js:569-571 calls it, then with null for every object argument', () => {
  // ModelPreviewComponent.js:569-571: new CatalogPieceOfFurniture(null, null, model, size[0], size[2], size[1], 0, false, null, null,
  // modelRotation, modelFlags, null, null, 0, 0, 1, false); CPF:773-775: id, description, information, license null, no tag, made
  // now, no grade nor plan icon, drop on top elevation 1f, not a door or window, resizable, deformable, texturable, horizontally
  // rotatable, no price, no property, modifiable
  const before = Date.now();
  const preview = new CatalogPieceOfFurniture(null, null, model, 40, 50, 60, 0, false, null, null, pageArray(page, ROTATION), 1, null,
    null, 0, 0, 1, false);
  const after = Date.now();
  assert.ok(preview.getCreationDate() >= before && preview.getCreationDate() <= after, 'creation date is the time of the call');
  const modifiable = {
    ...NULLS, tags: [], creationDate: null, dropOnTopElevation: 1, doorOrWindow: false, resizable: true, deformable: true,
    texturable: true, horizontallyRotatable: true, modifiable: true,
  };
  assert.deepEqual({ ...fields(preview), creationDate: null }, {
    ...modifiable, model, width: 40, depth: 50, height: 60, elevation: 0, movable: false, modelRotation: ROTATION, modelFlags: 1,
    backFaceShown: true, iconYaw: 0, iconPitch: 0, iconScale: 1, proportional: false,
  });
  // the importer's call (viewcontroller/ImportedFurnitureWizardController.ts:691) with values in every place
  const imported = new CatalogPieceOfFurniture('Chair', icon, model, 45, 50, 90, 2, true, 'M0,0 L1,0 L1,1 Z', 0xFF112233 | 0,
    pageArray(page, ROTATION), 0, 4096, 'eTeks', 0.75, 0.5, 2, true);
  assert.deepEqual({ ...fields(imported), creationDate: null }, {
    ...modifiable, name: 'Chair', icon, model, width: 45, depth: 50, height: 90, elevation: 2, movable: true,
    staircaseCutOutShape: 'M0,0 L1,0 L1,1 Z', color: 0xFF112233 | 0, modelRotation: ROTATION, modelFlags: 0, backFaceShown: false,
    modelSize: 4096, creator: 'eTeks', iconYaw: 0.75, iconPitch: 0.5, iconScale: 2, proportional: true,
  });
});

test('18 arguments, default catalog (CPF:224-233), with null for every object argument', () => {
  const piece = new CatalogPieceOfFurniture(null, null, null, null, null, null, 45, 50, 90, 2, true, null, null, true, false, true,
    null, null);
  assert.deepEqual(fields(piece), {
    ...DEFAULT_CATALOG, ...NULLS, tags: [],
    width: 45, depth: 50, height: 90, elevation: 2, movable: true, resizable: true, deformable: false, texturable: true,
  });
});

test('16 arguments, 3D importer (CPF:734-743), with null for every object argument', () => {
  // CPF:739-742; a false backFaceShown gives the model flags 0 (CPF:740)
  const piece = new CatalogPieceOfFurniture(null, null, null, 45, 50, 90, 2, true, null, null, null, false, null, null, 0.75, true);
  assert.deepEqual({ ...fields(piece), creationDate: null }, {
    ...DEFAULT_CATALOG, ...NULLS, tags: [], resizable: true, deformable: true, texturable: true, modifiable: true,
    width: 45, depth: 50, height: 90, elevation: 2, movable: true, iconYaw: 0.75, iconPitch: IMPORTER_ICON_PITCH,
  });
});

test('16 arguments with a plan icon (CPF:191-197), with null for every object argument', () => {
  const piece = new CatalogPieceOfFurniture(null, null, null, null, null, null, 120, 80, 75, 0, false, null, null, false, null, null);
  assert.deepEqual(fields(piece), {
    ...DEFAULT_CATALOG, ...NULLS, tags: [],
    width: 120, depth: 80, height: 75, elevation: 0, movable: false, resizable: false, deformable: true, texturable: true,
  });
});

test('16 arguments with doorOrWindow (CPF:133-139), with null for every object argument', () => {
  const piece = new CatalogPieceOfFurniture(null, null, null, null, null, 92, 10, 210, 0, false, true, null, null, true, null, null);
  assert.deepEqual(fields(piece), {
    ...DEFAULT_CATALOG, ...NULLS, tags: [],
    width: 92, depth: 10, height: 210, elevation: 0, movable: false, resizable: true, deformable: true, texturable: true,
  });
});

test('isWidthDepthDeformable() is isDeformable() (CPF:1114-1116)', () => {
  assert.equal(new CatalogPieceOfFurniture(null, null, null, null, null, null, 45, 50, 90, 2, true, null, null, true, false, true,
    null, null).isWidthDepthDeformable(), false);
  assert.equal(new CatalogPieceOfFurniture(null, null, null, null, null, null, 45, 50, 90, 2, true, null, null, true, true, true,
    null, null).isWidthDepthDeformable(), true);
});

/** An unmodifiable piece (the 31-argument constructor, CPF:623-627) or a modifiable one (the 18-argument one, CPF:773-775). */
function named(name, modifiable) {
  return modifiable
    ? new CatalogPieceOfFurniture(name, null, null, 1, 2, 3, 0, true, null, null, null, 0, null, null, 0, 0, 1, true)
    : new CatalogPieceOfFurniture(null, name, null, null, null, pageArray(page, []), null, null, null, null, null, 1, 2, 3, 0, 1, true,
      null, null, 0, null, null, true, true, true, true, null, null, null, null, null);
}

test('compareTo compares the names, then puts the unmodifiable piece first (CPF:1234-1243)', () => {
  // Printed by OpenJDK 21 (Probe: named(...).compareTo(named(...)) of the bb90e71 classes): Chair/Table -1, Table/Chair 1, the same
  // name 0 when both are unmodifiable, 1 for a modifiable piece against an unmodifiable one, -1 the other way round
  assert.equal(named('Chair', false).compareTo(named('Table', false)), -1);
  assert.equal(named('Table', false).compareTo(named('Chair', false)), 1);
  assert.equal(named('Chair', false).compareTo(named('Chair', false)), 0);
  assert.equal(named('Chair', true).compareTo(named('Chair', true)), 0);
  assert.equal(named('Chair', true).compareTo(named('Chair', false)), 1);
  assert.equal(named('Chair', false).compareTo(named('Chair', true)), -1);
});

test('a piece matches the words of its name, category, creator, description, license and tags (CPF:1251-1336)', () => {
  // CPF:1317-1336: the criteria are the name, then the category's name, the creator, the description, the license and the tags,
  // each when not null; CPF:1297-1310 joins them with '|'
  const catalog = new FurnitureCatalog();
  const piece = new CatalogPieceOfFurniture('id', 'Stool', 'Three legs', 'info', 'CC-BY', pageArray(page, ['oak', 'kitchen']), null, null,
    icon, null, model, 1, 2, 3, 0, 1, true, null, null, 0, null, 'eTeks', true, true, true, true, null, null, null, null, null);
  catalog.add(new FurnitureCategory('Seats'), piece);
  for (const filter of ['stool', 'seats', 'eteks', 'legs', 'cc', 'oak', 'kitchen', 'stool seats eteks three cc oak kitchen']) {
    assert.equal(piece.matchesFilter(filter), true, filter);
  }
  assert.equal(piece.matchesFilter('table'), false);
  assert.equal(piece.matchesFilter('stool table'), false);
  // CPF:1271-1272: an empty filter has no criterion, and matches (CPF:1265)
  assert.equal(piece.matchesFilter(''), true);
  // a piece without category, creator, description nor license looks at its name and tags only
  const bare = named('Bench', false);
  assert.equal(bare.matchesFilter('bench'), true);
  assert.equal(bare.matchesFilter('seats'), false);
});

test('a piece without tags throws when it is matched with a filter, as Java\'s for loop over a null array (CPF:1317-1336)', () => {
  // CPF:1332, for (String tag : getTags()): a NullPointerException once the other criteria are read; its message printed by OpenJDK 21
  // (matchesFilter("a") of a piece made by the 31-argument constructor with null tags, the bb90e71 classes compiled without -g)
  // Also "<local2>" with -g (final review of plan 4, M1): the for-each's array is a synthetic local, which javac never names
  const untagged = new CatalogPieceOfFurniture(null, 'Stool', null, null, null, null, null, null, null, null, null, 1, 2, 3, 0, 1, true,
    null, null, 0, null, null, true, true, true, true, null, null, null, null, null);
  assert.equal(untagged.getTags(), null);
  assert.throws(() => untagged.matchesFilter('a'),
    (e) => e instanceof vm.runInContext('TypeError', page) && e.message === 'Cannot read the array length because "<local2>" is null');
  // an empty filter reads no criterion (CPF:1271-1272): it matches without reading the tags
  assert.equal(untagged.matchesFilter(''), true);
});

test('clone() copies the piece without its category (CPF:1361-1368)', () => {
  const catalog = new FurnitureCatalog();
  const piece = new CatalogPieceOfFurniture('id', 'Stool', 'Three legs', 'info', 'CC-BY', pageArray(page, ['oak']), CREATION_DATE, GRADE,
    icon, planIcon, model, 1, 2, 3, 4, 0.5, true, 'M0,0 L1,0 L1,1 Z', pageArray(page, ROTATION), 1, 4096, 'eTeks', true, false, true,
    false, price, vat, 'EUR', pageObject(page, { brand: 'Acme' }), pageObject(page, { image: icon }));
  catalog.add(new FurnitureCategory('Seats'), piece);
  // FurnitureCatalog.java:79-89 adds a new category of that name to the catalog, then the piece to it
  assert.equal(piece.getCategory().getName(), 'Seats');
  const clone = piece.clone();
  assert.notEqual(clone, piece);
  assert.ok(clone instanceof CatalogPieceOfFurniture);
  assert.equal(clone.getCategory(), null);
  assert.deepEqual(fields(clone), fields(piece));
  assert.equal(clone.getProperty('brand'), 'Acme');
  assert.equal(clone.getContentProperty('image'), icon);
  // Printed by OpenJDK 21: a clone made before its original computed its filter key computes its own, without the category
  // (clone(): clone.category = null; the original then matches "seats", the clone does not)
  assert.equal(piece.matchesFilter('seats'), true);
  assert.equal(clone.matchesFilter('seats'), false);
});

test('38 arguments with a model rotation: a deep copy (CPF:836-837, CPF:1019-1025)', () => {
  const rotation = pageArray(page, ROTATION);
  const piece = new CatalogPieceOfFurniture('id', 'Name', null, null, null, pageArray(page, []), null, null, icon, null, model, 1, 2, 3,
    0, 1, false, false, null, null, rotation, 0, null, null, true, true, true, true, null, null, null, null, null, 0, 0, 1, true, false);
  rotation[1][1] = 9;
  assert.deepEqual(plain(piece.getModelRotation()), ROTATION);
  // CPF:1011-1013: the getter returns a deep copy too
  piece.getModelRotation()[0][0] = 9;
  assert.deepEqual(plain(piece.getModelRotation()), ROTATION);
});

test('16 arguments with doorOrWindow (CPF:133-139) keeps the prices', () => {
  // CPF:138-139 -> CPF:166-167 -> CPF:196-197 -> CPF:231-232: the price and the value added tax percentage go down unchanged
  const piece = new CatalogPieceOfFurniture('door-2', 'Door', null, icon, model, 92, 10, 210, 0, false, true, null, null, true, price, vat);
  assert.equal(piece.getPrice(), price);
  assert.equal(piece.getValueAddedTaxPercentage(), vat);
  assert.deepEqual(plain(piece.getModelRotation()), IDENTITY);
});

// Review Focus 1 of plan 4: the page builds every piece of its furniture catalog in DefaultFurnitureCatalog.js:254-386
// (readPieceOfFurniture), with the 31-argument CatalogPieceOfFurniture constructor and the 35-, 33- and 33-argument ones of its
// subclasses (DefaultFurnitureCatalog.js:346, 357, 366, 372). The page file is loaded read-only (ruling PF-7) and runs on a resource
// bundle as the page reads it (CoreTools.getStringFromKey: a key `<property>#<index>`); each getter is checked against the Java
// constructor the page calls, which stores each argument as given (CPF:612-628 for the piece, CDW:594-615, CL:522-545, CS:78-99).
// The creation date is left out: the page reads "yyyy-MM-dd" with JavaScript's 0-based months (DefaultFurnitureCatalog.js:276),
// a month later than Java's SimpleDateFormat (DefaultFurnitureCatalog.java:789), page code listed under docs/FORK.md "Findings
// left unfixed". So are the model flags: the page's PropertyKey has no MODEL_FLAGS (DefaultFurnitureCatalog.js:303 reads the key
// "undefined#<index>", Java's is "modelFlags#<index>", DefaultFurnitureCatalog.java:320, 815), so a piece of the page's catalog
// never has flags and a "modelFlags" entry becomes an additional property; the entries below give none.
const catalogPage = loadCore({ application: ['CoreTools.js', 'DefaultFurnitureCatalog.js'] });

/** The piece the page's reader makes of the given entries of one piece (index 1). */
function readByPage(entries) {
  const catalog = new catalogPage.DefaultFurnitureCatalog(pageArray(catalogPage, []), 'test://furniture/');
  // a key without '#' is a property of the piece 1; the others are given whole
  const resource = pageArray(catalogPage, [Object.fromEntries(Object.entries(entries).map(([key, value]) => [key.includes('#') ? key : `${key}#1`, value]))]);
  return catalog.readPieceOfFurniture(resource, 1, 'test://furniture/catalog.json', 'test://furniture/');
}

// The entries every family below shares, and what the piece gives back for them
const PAGE_ENTRIES = {
  id: 'eTeks#chair', name: 'Chair', description: 'A chair', information: 'info', license: 'CC-BY', tags: 'oak, kitchen', grade: '4.5',
  icon: 'chair.png', planIcon: 'chair-plan.png', model: 'chair.obj', width: '45', depth: '50', height: '90', elevation: '2',
  dropOnTopElevation: '45', movable: 'true', doorOrWindow: 'false', modelRotation: '0 0 1 0 1 0 -1 0 0', modelSize: '4096', creator: 'eTeks', resizable: 'true', deformable: 'false', texturable: 'true', price: '99.9',
  valueAddedTaxPercentage: '0.21', currency: 'EUR',
};
function pageValues(piece) {
  return {
    id: piece.getId(), name: piece.getName(), description: piece.getDescription(), information: piece.getInformation(),
    license: piece.getLicense(), tags: plain(piece.getTags()), creationDate: piece.getCreationDate(), grade: piece.getGrade(),
    icon: piece.getIcon().getURL(), planIcon: piece.getPlanIcon().getURL(), model: piece.getModel().getURL(),
    width: piece.getWidth(), depth: piece.getDepth(), height: piece.getHeight(), elevation: piece.getElevation(),
    dropOnTopElevation: piece.getDropOnTopElevation(), movable: piece.isMovable(), doorOrWindow: piece.isDoorOrWindow(),
    staircaseCutOutShape: piece.getStaircaseCutOutShape(), color: piece.getColor(), modelRotation: plain(piece.getModelRotation()),
    modelFlags: piece.getModelFlags(), modelSize: piece.getModelSize(), creator: piece.getCreator(), resizable: piece.isResizable(),
    deformable: piece.isDeformable(), texturable: piece.isTexturable(), horizontallyRotatable: piece.isHorizontallyRotatable(),
    price: piece.getPrice().toString(), valueAddedTaxPercentage: piece.getValueAddedTaxPercentage().toString(),
    currency: piece.getCurrency(), propertyNames: plain(piece.getPropertyNames().toArray()).sort(), iconYaw: Math.fround(piece.getIconYaw()),
    iconPitch: piece.getIconPitch(), iconScale: piece.getIconScale(), proportional: piece.isProportional(),
    modifiable: piece.isModifiable(),
  };
}
const PAGE_VALUES = {
  id: 'eTeks#chair', name: 'Chair', description: 'A chair', information: 'info', license: 'CC-BY', tags: ['oak', 'kitchen'],
  creationDate: null, grade: 4.5, icon: 'test://furniture/chair.png', planIcon: 'test://furniture/chair-plan.png',
  model: 'test://furniture/chair.obj', width: 45, depth: 50, height: 90, elevation: 2, dropOnTopElevation: 0.5, movable: true,
  doorOrWindow: false, staircaseCutOutShape: null, color: null, modelRotation: ROTATION, modelFlags: 0, modelSize: 4096,
  creator: 'eTeks', resizable: true, deformable: false, texturable: true, horizontallyRotatable: true, price: '99.9',
  valueAddedTaxPercentage: '0.21', currency: 'EUR', propertyNames: ['brand', 'manual'],
  // CPF:623-627: the default catalog's icon yaw, pitch 0, scale 1, proportional, not modifiable
  iconYaw: DEFAULT_ICON_YAW, iconPitch: 0, iconScale: 1, proportional: true, modifiable: false,
};
// An additional property and an additional content (DefaultFurnitureCatalog.js:138-232: a key of no known property, and one whose
// type, after the index, is CONTENT)
const ADDITIONAL = { 'brand#1': 'Acme', 'manual#1:CONTENT': 'manual.pdf' };

test('the page\'s catalog reader builds a piece with the 31-argument constructor, each value in its field (DefaultFurnitureCatalog.js:372)', () => {
  const piece = readByPage({ ...PAGE_ENTRIES, staircaseCutOutShape: 'M0,0 L1,0 L1,1 Z', horizontallyRotatable: 'false', ...ADDITIONAL });
  assert.equal(piece.constructor, catalogPage.CatalogPieceOfFurniture);
  assert.deepEqual(pageValues(piece), { ...PAGE_VALUES, staircaseCutOutShape: 'M0,0 L1,0 L1,1 Z', horizontallyRotatable: false });
  assert.equal(piece.getProperty('brand'), 'Acme');
  assert.equal(piece.getContentProperty('manual').getURL(), 'test://furniture/manual.pdf');
});

test('the page\'s catalog reader builds a door or window with the 35-argument constructor (DefaultFurnitureCatalog.js:346)', () => {
  const piece = readByPage({ ...PAGE_ENTRIES, doorOrWindow: 'true', doorOrWindowCutOutShape: 'M0,0 L1,0 L1,1 z',
    doorOrWindowWallThickness: '25', doorOrWindowWallDistance: '10', doorOrWindowWallCutOutOnBothSides: 'false',
    doorOrWindowWidthDepthDeformable: 'false', doorOrWindowSashXAxis: '9', doorOrWindowSashYAxis: '25', doorOrWindowSashWidth: '36',
    doorOrWindowSashStartAngle: '0', doorOrWindowSashEndAngle: '90', ...ADDITIONAL });
  assert.equal(piece.constructor, catalogPage.CatalogDoorOrWindow);
  // CDW:605-607: no staircase cut-out shape, not horizontally rotatable (CDW:788-791); CDW:780-783: a door or window
  assert.deepEqual(pageValues(piece), { ...PAGE_VALUES, doorOrWindow: true, horizontallyRotatable: false });
  // CDW:609-614: the door or window values, the wall ones as a part of the depth (DefaultFurnitureCatalog.js:336-339); the page
  // divides in doubles where Java's reader divides floats (0.2f), within P3-C's tolerance, and so do the sashes, light sources and
  // shelves below
  assert.equal(piece.getCutOutShape(), 'M0,0 L1,0 L1,1 z');
  assert.equal(piece.getWallThickness(), 0.5);
  assert.equal(piece.getWallDistance(), Math.fround(0.2)); // the float of the page's double 10 / 50 (carried page arithmetic, docs/REFACTOR.md item 39; defect 334)
  assert.equal(piece.isWallCutOutOnBothSides(), false);
  assert.equal(piece.isWidthDepthDeformable(), false);
  const [sash] = piece.getSashes();
  assert.deepEqual([sash.getXAxis(), sash.getYAxis(), sash.getWidth(), sash.getStartAngle(), sash.getEndAngle()],
    [0.2, 0.5, 0.8, 0, Math.PI / 2].map(Math.fround)); // the floats of the page's double arithmetic (carried, docs/REFACTOR.md item 39; defect 336)
});

test('the page\'s catalog reader builds a light with the 33-argument constructor (DefaultFurnitureCatalog.js:357)', () => {
  const piece = readByPage({ ...PAGE_ENTRIES, staircaseCutOutShape: 'M0,0 L1,0 L1,1 Z', lightSourceX: '22.5', lightSourceY: '25',
    lightSourceZ: '45', lightSourceColor: '#FFEECC', lightSourceDiameter: '9', lightSourceMaterialName: 'bulb glass', ...ADDITIONAL });
  assert.equal(piece.constructor, catalogPage.CatalogLight);
  assert.deepEqual(pageValues(piece), { ...PAGE_VALUES, staircaseCutOutShape: 'M0,0 L1,0 L1,1 Z' });
  const [source] = piece.getLightSources();
  assert.deepEqual([source.getX(), source.getY(), source.getZ(), source.getColor(), source.getDiameter()], [0.5, 0.5, 0.5, 0xFFEECC, Math.fround(0.2)]);
  // LS:48-53: the Float diameter 0.2 the reader gives is the float 0.20000000298023224 (defect 404)
  assert.deepEqual(plain(piece.getLightSourceMaterialNames()), ['bulb', 'glass']);
});

test('the page\'s catalog reader builds a shelf unit with the 33-argument constructor (DefaultFurnitureCatalog.js:366)', () => {
  const piece = readByPage({ ...PAGE_ENTRIES, shelfElevations: '45 90', shelfBoxes: '0 0 0 45 50 9', ...ADDITIONAL });
  assert.equal(piece.constructor, catalogPage.CatalogShelfUnit);
  assert.deepEqual(pageValues(piece), PAGE_VALUES);
  assert.deepEqual(plain(piece.getShelfElevations()), [0.5, 1]);
  assert.equal(piece.getShelfBoxes()[0].equals(new catalogPage.BoxBounds(0, 0, 0, 1, 1, 0.1)), true);
});

// Defects found by the model refactor's stage 1 (plan 4, Task 3; docs/FORK.md, "Defects fixed after the conversion")

test('compareTo compares the names at the PRIMARY strength of CPF:84-85, then puts the unmodifiable piece first (defect 142)', () => {
  // CPF:84-85: COMPARATOR = Collator.getInstance() with setStrength(Collator.PRIMARY), case and accents ignored; printed by OpenJDK 21
  // (Probe2: CatalogPieceOfFurniture.java of bb90e71, locale en_US): "chair" against "Chair" and "chaise" against "Chaisé" 0, a
  // modifiable "CHAIR" against an unmodifiable "chair" 1. The names are ones ICU and Java's RuleBasedCollator order alike: the
  // Collator bridge is ICU's (ruling PF4-5; docs/FORK.md, "Findings left unfixed", lists where they differ).
  assert.equal(named('chair', false).compareTo(named('Chair', false)), 0);
  assert.equal(named('chaise', false).compareTo(named('Chaisé', false)), 0);
  assert.equal(named('CHAIR', true).compareTo(named('chair', false)), 1);
  assert.equal(named('chair', false).compareTo(named('CHAIR', true)), -1);
});

test('a category sorts its pieces with compareTo, names at the PRIMARY strength (FurnitureCategory.java:87-94) (defect 142)', () => {
  // FurnitureCatalog.add (FurnitureCatalog.java:79-89) -> FurnitureCategory.add: a binary search with compareTo, the piece inserted
  // at the place found, before an equal one; the orders printed by OpenJDK 21 (Probe2)
  const catalog = new FurnitureCatalog();
  for (const name of ['Table', 'Chair', 'armchair', 'Armchair', 'Sofa', 'chair']) {
    catalog.add(new FurnitureCategory('C'), named(name, false));
  }
  assert.deepEqual(plain(catalog.getCategory(0).getFurniture()).map((piece) => piece.getName()),
    ['Armchair', 'armchair', 'chair', 'Chair', 'Sofa', 'Table']);
  const mixed = new FurnitureCatalog();
  for (const [name, modifiable] of [['chaise', true], ['Chaise', false], ['Chaisé', true], ['CHAISE', false]]) {
    mixed.add(new FurnitureCategory('C'), named(name, modifiable));
  }
  assert.deepEqual(plain(mixed.getCategory(0).getFurniture()).map((piece) => piece.getName() + (piece.isModifiable() ? '(m)' : '')),
    ['CHAISE', 'Chaise', 'Chaisé(m)', 'chaise(m)']);
});

test('a filter named like a member of Object.prototype is a filter like any other (CPF:1270-1295) (defect 143)', () => {
  // CPF:81, 86: recentFilters is a Map of the filters met; printed by OpenJDK 21 (Probe2): "Constructor kit" matches "constructor",
  // "toString" matches "toString", "Proto x" matches "__proto__" (split into "proto"), "Lamp" does not match "hasOwnProperty"
  assert.equal(named('Constructor kit', false).matchesFilter('constructor'), true);
  assert.equal(named('toString', false).matchesFilter('toString'), true);
  assert.equal(named('Proto x', false).matchesFilter('__proto__'), true);
  assert.equal(named('Lamp', false).matchesFilter('hasOwnProperty'), false);
});

/** A 31-argument piece with the given properties and contents. */
function withMapsOf(properties, contents) {
  return new CatalogPieceOfFurniture('id', 'Name', null, null, null, pageArray(page, []), null, null, icon, null, model, 1, 2, 3, 0,
    1, true, null, null, 0, null, null, true, true, true, true, null, null, null, properties, contents);
}

test('getProperty(null) reads null, as HashMap.get(null) does, even beside a property named "null" (CPF:1161-1168) (defect 144)', () => {
  // printed by OpenJDK 21 (Probe: a HashMap of "null" -> "n" and "a" -> "b", and a singleton map of "null" -> "n"): getProperty(null)
  // null; the property named "null" is a property like the others
  const piece = withMapsOf(pageObject(page, { null: 'n', a: 'b' }), null);
  assert.equal(piece.getProperty(null), null);
  assert.equal(piece.getProperty('null'), 'n');
  assert.equal(withMapsOf(pageObject(page, { null: 'n' }), null).getProperty(null), null);
  assert.equal(withMapsOf(null, null).getProperty(null), null);
});

test('getContentProperty(null) reads null beside a content named "null" (CPF:1183-1190) (defect 145)', () => {
  const piece = withMapsOf(pageObject(page, { a: 'b' }), pageObject(page, { null: icon }));
  assert.equal(piece.getContentProperty(null), null);
  assert.equal(piece.getContentProperty('null'), icon);
});

test('isContentProperty(null) is false beside a content named "null" (CPF:1196-1198) (defect 146)', () => {
  const piece = withMapsOf(pageObject(page, { a: 'b' }), pageObject(page, { null: icon }));
  assert.equal(piece.isContentProperty(null), false);
  assert.equal(piece.isContentProperty('null'), true);
});

/** A map of the page holding the entry "__proto__" as its own key, as a Java Map holds any String key. */
function withProto(value, entries = {}) {
  const map = pageObject(page);
  Object.defineProperty(map, '__proto__', { value, enumerable: true, writable: true, configurable: true });
  return Object.assign(map, entries);
}

test('a property or a content named "__proto__" is kept as any other (CPF:803-830) (defect 147)', () => {
  // printed by OpenJDK 21 (Probe: a HashMap of "__proto__" -> "p" and "a" -> "b"): getProperty("__proto__") "p", the names
  // [__proto__, a]
  const piece = withMapsOf(withProto('p', { a: 'b' }), null);
  assert.equal(piece.getProperty('__proto__'), 'p');
  assert.deepEqual(plain(piece.getPropertyNames().toArray()).sort(), ['__proto__', 'a']);
  // a singleton map (CPF:812-813) and a content (CPF:807-808, CPF:818)
  assert.equal(withMapsOf(withProto('p'), null).getProperty('__proto__'), 'p');
  assert.equal(withMapsOf(null, withProto(icon)).getContentProperty('__proto__'), icon);
  const both = withMapsOf(pageObject(page, { a: 'b' }), withProto(icon));
  assert.equal(both.getContentProperty('__proto__'), icon);
  assert.equal(both.isContentProperty('__proto__'), true);
  // a name that is not a property but a member of Object.prototype is no property (Map.get gives null)
  assert.equal(piece.getProperty('toString'), null);
  assert.equal(piece.isContentProperty('constructor'), false);
});

test('equals(Object) is Object.equals, the identity (CPF:1219-1222) (defect 148)', () => {
  // CPF:1221 return super.equals(obj): Object.equals is `this == obj`; printed by OpenJDK 21 (Probe): a piece equals itself and not
  // its clone
  const piece = named('Chair', false);
  assert.equal(piece.equals(piece), true);
  assert.equal(piece.equals(piece.clone()), false);
  assert.equal(piece.equals(named('Chair', false)), false);
  assert.equal(piece.equals(null), false);
});

test('hashCode() is Object.hashCode, the identity hash (CPF:1226-1229) (defect 149)', () => {
  // CPF:1228 return super.hashCode(): the value of System.identityHashCode(this) (java.lang.System.identityHashCode), an int the same
  // at every call
  const piece = named('Chair', false);
  const hash = piece.hashCode();
  assert.equal(hash, hash | 0);
  assert.equal(piece.hashCode(), hash);
  assert.equal(hash, page.System.identityHashCode(piece));
});

// Review of plan 4, Task 3 (minor 3): in the tests above several booleans of one call share a value, so two of them swapped by a
// constructor would pass. Here each boolean argument of a shape gets its own code (0 to 7) and three calls give it the bits of its
// code: any two booleans differ in at least one call, so a swap between any two fails. The getters are the Java's (CPF:955-1131).
const BOOLEAN_GETTERS = {
  movable: 'isMovable', doorOrWindow: 'isDoorOrWindow', resizable: 'isResizable', deformable: 'isDeformable',
  texturable: 'isTexturable', horizontallyRotatable: 'isHorizontallyRotatable', backFaceShown: 'isBackFaceShown',
  proportional: 'isProportional', modifiable: 'isModifiable',
};
/**
 * Builds a piece three times with the booleans `names` set to the bits of their codes, and checks each getter of `names` gives its
 * own value back; `fixed` maps the getters a shape does not take from its arguments to the value its Java chain gives.
 */
function eachBooleanInItsPlace(build, names, fixed = {}) {
  assert.ok(names.length <= 8);
  for (let bit = 0; bit < 3; bit++) {
    const values = Object.fromEntries(names.map((name, code) => [name, ((code >> bit) & 1) === 1]));
    const piece = build(values);
    for (const name of names) {
      assert.equal(piece[BOOLEAN_GETTERS[name]](), values[name], `${name}, call ${bit}`);
    }
    for (const [getter, value] of Object.entries(fixed)) {
      assert.equal(piece[getter](), value, `${getter}, call ${bit}`);
    }
  }
}

test('each boolean of each CatalogPieceOfFurniture constructor lands in its own field (CPF:103-849)', () => {
  // 16, deprecated (CPF:133-139): doorOrWindow is dropped, deformable and texturable true (CPF:196-197), horizontally rotatable
  eachBooleanInItsPlace((b) => new CatalogPieceOfFurniture('id', 'n', null, icon, model, 1, 2, 3, 0, b.movable, true, null, null,
    b.resizable, null, null), ['movable', 'resizable'],
  { isDoorOrWindow: false, isDeformable: true, isTexturable: true, isHorizontallyRotatable: true, isModifiable: false });
  // 16 with a plan icon (CPF:191-197)
  eachBooleanInItsPlace((b) => new CatalogPieceOfFurniture('id', 'n', null, icon, null, model, 1, 2, 3, 0, b.movable, null, null,
    b.resizable, null, null), ['movable', 'resizable'], { isDeformable: true, isTexturable: true });
  // 18 (CPF:224-233)
  eachBooleanInItsPlace((b) => new CatalogPieceOfFurniture('id', 'n', null, icon, null, model, 1, 2, 3, 0, b.movable, null, null,
    b.resizable, b.deformable, b.texturable, null, null), ['movable', 'resizable', 'deformable', 'texturable'],
  { isHorizontallyRotatable: true, isProportional: true, isModifiable: false });
  // 26 (CPF:399-411)
  eachBooleanInItsPlace((b) => new CatalogPieceOfFurniture('id', 'n', null, null, null, null, null, icon, null, model, 1, 2, 3, 0, 1,
    b.movable, null, null, b.backFaceShown, null, b.resizable, b.deformable, b.texturable, null, null, null),
  ['movable', 'backFaceShown', 'resizable', 'deformable', 'texturable'], { isHorizontallyRotatable: true });
  // 28 and 29 with backFaceShown (CPF:450-516)
  for (const properties of [[], [null]]) {
    eachBooleanInItsPlace((b) => new CatalogPieceOfFurniture('id', 'n', null, null, null, null, null, icon, null, model, 1, 2, 3, 0, 1,
      b.movable, null, null, b.backFaceShown, null, null, b.resizable, b.deformable, b.texturable, b.horizontallyRotatable, null, null,
      null, ...properties), ['movable', 'backFaceShown', 'resizable', 'deformable', 'texturable', 'horizontallyRotatable']);
  }
  // 29 with model flags (CPF:556-570) and 31 (CPF:612-628)
  for (const license of [[], [null]]) {
    eachBooleanInItsPlace((b) => new CatalogPieceOfFurniture('id', 'n', null, null, ...license, null, null, null, icon, null, model, 1,
      2, 3, 0, 1, b.movable, null, null, 0, null, null, b.resizable, b.deformable, b.texturable, b.horizontallyRotatable, null, null,
      null, null, ...license), ['movable', 'resizable', 'deformable', 'texturable', 'horizontallyRotatable'],
    { isDoorOrWindow: false, isProportional: true, isModifiable: false });
  }
  // 16 and 18 of the 3D importer (CPF:734-776): resizable, deformable, texturable, horizontally rotatable and modifiable all true
  eachBooleanInItsPlace((b) => new CatalogPieceOfFurniture('n', icon, model, 1, 2, 3, 0, b.movable, null, null, null, b.backFaceShown,
    null, null, 0, b.proportional), ['movable', 'backFaceShown', 'proportional'], { isModifiable: true, isResizable: true });
  eachBooleanInItsPlace((b) => new CatalogPieceOfFurniture('n', icon, model, 1, 2, 3, 0, b.movable, null, null, null, 0, null, null, 0,
    0, 1, b.proportional), ['movable', 'proportional'], { isModifiable: true, isTexturable: true });
  // 38, private (CPF:778-849): eight booleans, codes 0 to 7
  eachBooleanInItsPlace((b) => new CatalogPieceOfFurniture(null, 'n', null, null, null, null, null, null, null, null, null, 1, 2, 3, 0,
    1, b.movable, b.doorOrWindow, null, null, null, 0, null, null, b.resizable, b.deformable, b.texturable, b.horizontallyRotatable,
    null, null, null, null, null, 0, 0, 1, b.proportional, b.modifiable),
  ['movable', 'doorOrWindow', 'resizable', 'deformable', 'texturable', 'horizontallyRotatable', 'proportional', 'modifiable']);
});

test('the page\'s catalog reader puts each boolean entry in its own field (DefaultFurnitureCatalog.js:254-386)', () => {
  // the entries movable, resizable, deformable, texturable, horizontallyRotatable, read as Java does ("true"/"false"), with their
  // own codes; a door or window adds its two wall flags (CDW:609-614) and is never horizontally rotatable (CDW:788-791)
  const text = (value) => String(value);
  eachBooleanInItsPlace((b) => readByPage({ ...PAGE_ENTRIES, movable: text(b.movable), resizable: text(b.resizable),
    deformable: text(b.deformable), texturable: text(b.texturable), horizontallyRotatable: text(b.horizontallyRotatable) }),
  ['movable', 'resizable', 'deformable', 'texturable', 'horizontallyRotatable'], { isDoorOrWindow: false });
  const doorGetters = { wallCutOutOnBothSides: 'isWallCutOutOnBothSides', widthDepthDeformable: 'isWidthDepthDeformable' };
  for (let bit = 0; bit < 3; bit++) {
    const names = ['movable', 'resizable', 'deformable', 'texturable', 'wallCutOutOnBothSides', 'widthDepthDeformable'];
    const values = Object.fromEntries(names.map((name, code) => [name, ((code >> bit) & 1) === 1]));
    const door = readByPage({ ...PAGE_ENTRIES, doorOrWindow: 'true', movable: text(values.movable), resizable: text(values.resizable),
      deformable: text(values.deformable), texturable: text(values.texturable),
      doorOrWindowWallCutOutOnBothSides: text(values.wallCutOutOnBothSides),
      doorOrWindowWidthDepthDeformable: text(values.widthDepthDeformable) });
    for (const name of names) {
      assert.equal(door[doorGetters[name] || BOOLEAN_GETTERS[name]](), values[name], `${name}, call ${bit}`);
    }
    assert.equal(door.isHorizontallyRotatable(), false);
  }
});

test('the float parameters of the constructors take the float of a double (CatalogPieceOfFurniture.java:778-870, defect 333)', () => {
  // CPF:778-870 (the constructor every other ends in) stores float width, depth, height, elevation, dropOnTopElevation, iconYaw, iconPitch
  // and iconScale, the Float grade and, deep-cloned (:834-837, 1019-1025), the float [][] modelRotation; the shorter constructors pass
  // theirs on (:104-775). 94.4 as a float is 94.4000015258789 (OpenJDK 21)
  const f = Math.fround;
  assert.equal(f(94.4), 94.4000015258789);
  const D = { width: 94.4, depth: 0.3, height: 1 / 3, elevation: 1e-7, dropOnTopElevation: 7.1, iconYaw: 0.9, iconPitch: 1.1, iconScale: 2.3,
    grade: 4.4 };
  const rotation = [[0.1, 0.2, 0.3], [0.4, 0.5, 0.6], [0.7, 0.8, 0.9]];
  const values = (p) => ({ width: p.getWidth(), depth: p.getDepth(), height: p.getHeight(), elevation: p.getElevation(),
    dropOnTopElevation: p.getDropOnTopElevation(), iconYaw: p.getIconYaw(), iconPitch: p.getIconPitch(), iconScale: p.getIconScale() });
  const rounded = Object.fromEntries(Object.entries(D).map(([key, value]) => [key, f(value)]));
  const { grade, ...sizes } = rounded;
  const full = new CatalogPieceOfFurniture('id', 'Name', null, null, null, pageArray(page, []), null, D.grade, icon, null, model, D.width, D.depth,
    D.height, D.elevation, D.dropOnTopElevation, false, false, null, null, pageArray(page, rotation), 0, null, null, true, true, true, true,
    null, null, null, null, null, D.iconYaw, D.iconPitch, D.iconScale, true, false);
  assert.deepEqual(values(full), sizes);
  assert.equal(full.getGrade(), grade);
  assert.deepEqual(plain(full.getModelRotation()), rotation.map((row) => row.map(f)));
  const noGrade = new CatalogPieceOfFurniture('id', 'Name', null, null, null, pageArray(page, []), null, null, icon, null, model, 1, 2, 3, 0,
    1, false, false, null, null, null, 0, null, null, true, true, true, true, null, null, null, null, null, 0, 0, 1, true, false);
  assert.equal(noGrade.getGrade(), null); // a null Float stays null
  // the shorter constructors end in the same one: the 31-argument one of the page, and the 3D importer's 16-argument one
  const thirtyOne = new CatalogPieceOfFurniture('id', 'Name', null, null, null, pageArray(page, []), null, D.grade, icon, null, model, D.width, D.depth,
    D.height, D.elevation, D.dropOnTopElevation, false, null, pageArray(page, rotation), 0, null, null, true, true, true, true, null, null, null,
    null, null);
  assert.deepEqual([values(thirtyOne).width, values(thirtyOne).dropOnTopElevation, thirtyOne.getGrade()], [rounded.width, rounded.dropOnTopElevation, grade]);
  assert.deepEqual(plain(thirtyOne.getModelRotation()), rotation.map((row) => row.map(f)));
  const imported = new CatalogPieceOfFurniture('Chair', icon, model, D.width, D.depth, D.height, D.elevation, true, null, null,
    pageArray(page, rotation), false, null, null, D.iconYaw, false);
  assert.deepEqual([imported.getWidth(), imported.getDepth(), imported.getHeight(), imported.getElevation(), imported.getIconYaw()],
    [rounded.width, rounded.depth, rounded.height, rounded.elevation, rounded.iconYaw]);
  assert.deepEqual(plain(imported.getModelRotation()), rotation.map((row) => row.map(f)));
  // the identity (no rotation) is the one of PieceOfFurniture, whose entries are floats already
  assert.deepEqual(plain(noGrade.getModelRotation()), IDENTITY);
});

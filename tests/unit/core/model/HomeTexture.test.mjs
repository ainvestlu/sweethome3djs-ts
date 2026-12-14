// Unit tests of the core's HomeTexture (sh3djs/src/core/model/HomeTexture.ts): its constructors, setFittingArea, equals and hashCode.
// Expected values: HomeTexture.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/HomeTexture.java`), cited HT:<line>.
// The values marked "printed by OpenJDK 21" were checked by running HomeTexture.java and CatalogTexture.java of bb90e71 (Ruling L).
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore } from '../../support/core.mjs';
import { javaValues } from '../../support/wizard-trace.mjs';

const page = loadCore();
const { HomeTexture, CatalogTexture, URLContent } = page;
const image = new URLContent('test://wood.png');
// a CatalogTexture is a TextureImage with an id (CatalogTexture.java:125)
const catalogTexture = new CatalogTexture('catalog-wood', 'Wood', image, 30, 40, 'Someone');

/** HT:114-133: the image data copied from the texture, then the placement values. */
function assertTexture(texture, { xOffset, yOffset, angle, scale, fittingArea, leftToRightOriented }) {
  assert.equal(texture.getName(), 'Wood'); // HT:115, 155
  assert.equal(texture.getCreator(), 'Someone'); // HT:116, 163
  assert.equal(texture.getImage(), image); // HT:117, 170
  assert.equal(texture.getWidth(), 30); // HT:118, 177
  assert.equal(texture.getHeight(), 40); // HT:119, 184
  assert.equal(texture.getCatalogId(), 'catalog-wood'); // HT:128-129 from a CatalogTexture, getter HT:148
  assert.equal(texture.getXOffset(), xOffset); // HT:120, 192
  assert.equal(texture.getYOffset(), yOffset); // HT:121, 200
  assert.equal(texture.getAngle(), angle); // HT:122, 208
  assert.equal(texture.getScale(), scale); // HT:123, 216
  assert.equal(texture.isFittingArea(), fittingArea); // HT:124, 224
  assert.equal(texture.isLeftToRightOriented(), leftToRightOriented); // HT:125, 241
}

test('HomeTexture(TextureImage) is not turned, at scale 1, left to right, not fitting the area', () => {
  // HT:50-52: this(texture, 0) -> HT:60-64: this(texture, angle, true) -> HT:73-75: this(texture, angle, 1, ltr) -> HT:85-87 (0, 0 offsets)
  // -> HT:99-101 (fittingArea false)
  assertTexture(new HomeTexture(catalogTexture),
    { xOffset: 0, yOffset: 0, angle: 0, scale: 1, fittingArea: false, leftToRightOriented: true });
});

test('HomeTexture(TextureImage, float) keeps the angle and is left to right', () => {
  // HT:60-64: this(texture, angle, true)
  assertTexture(new HomeTexture(catalogTexture, 1.5),
    { xOffset: 0, yOffset: 0, angle: 1.5, scale: 1, fittingArea: false, leftToRightOriented: true });
});

test('HomeTexture(TextureImage, float, boolean) keeps the angle and the orientation', () => {
  // HT:73-75: this(texture, angle, 1, leftToRightOriented)
  assertTexture(new HomeTexture(catalogTexture, 1.5, false),
    { xOffset: 0, yOffset: 0, angle: 1.5, scale: 1, fittingArea: false, leftToRightOriented: false });
});

test('HomeTexture(TextureImage, float, float, boolean) keeps the angle, the scale and the orientation', () => {
  // HT:85-87: this(texture, 0, 0, angle, scale, leftToRightOriented)
  assertTexture(new HomeTexture(catalogTexture, 0.5, 2, false),
    { xOffset: 0, yOffset: 0, angle: 0.5, scale: 2, fittingArea: false, leftToRightOriented: false });
});

test('HomeTexture(TextureImage, 5 values) keeps the offsets, the angle, the scale and the orientation', () => {
  // HT:99-101: this(texture, xOffset, yOffset, angle, scale, false, leftToRightOriented)
  assertTexture(new HomeTexture(catalogTexture, 0.25, 0.75, 0.5, 2, true),
    { xOffset: 0.25, yOffset: 0.75, angle: 0.5, scale: 2, fittingArea: false, leftToRightOriented: true });
});

test('HomeTexture(TextureImage, 5 values, boolean, boolean) keeps every value', () => {
  // HT:114-133
  assertTexture(new HomeTexture(catalogTexture, 0.25, 0.75, 0.5, 2, true, false),
    { xOffset: 0.25, yOffset: 0.75, angle: 0.5, scale: 2, fittingArea: true, leftToRightOriented: false });
});

test('HomeTexture of a HomeTexture keeps the catalog id', () => {
  // HT:126-127: a HomeTexture source gives its own catalogId; a texture that is neither (HT:130-131) has none
  const copy = new HomeTexture(new HomeTexture(catalogTexture, 0.25, 0.75, 0.5, 2, true, false));
  assert.equal(copy.getCatalogId(), 'catalog-wood');
  assert.equal(copy.getName(), 'Wood');
});

// The six Java constructors (HT:50-133), each as a call of the TextureImage it copies, and the values HT:114-133 then stores.
const SHAPES = [
  { shape: '(TextureImage)', make: (t) => new HomeTexture(t), // HT:50-52
    values: { xOffset: 0, yOffset: 0, angle: 0, scale: 1, fittingArea: false, leftToRightOriented: true } },
  { shape: '(TextureImage, float)', make: (t) => new HomeTexture(t, 1.5), // HT:60-64
    values: { xOffset: 0, yOffset: 0, angle: 1.5, scale: 1, fittingArea: false, leftToRightOriented: true } },
  { shape: '(TextureImage, float, boolean)', make: (t) => new HomeTexture(t, 1.5, false), // HT:73-75
    values: { xOffset: 0, yOffset: 0, angle: 1.5, scale: 1, fittingArea: false, leftToRightOriented: false } },
  { shape: '(TextureImage, float, float, boolean)', make: (t) => new HomeTexture(t, 0.5, 2, false), // HT:85-87
    values: { xOffset: 0, yOffset: 0, angle: 0.5, scale: 2, fittingArea: false, leftToRightOriented: false } },
  { shape: '(TextureImage, float, float, float, float, boolean)', make: (t) => new HomeTexture(t, 0.25, 0.75, 0.5, 2, false), // HT:99-101
    values: { xOffset: 0.25, yOffset: 0.75, angle: 0.5, scale: 2, fittingArea: false, leftToRightOriented: false } },
  { shape: '(TextureImage, float, float, float, float, boolean, boolean)', make: (t) => new HomeTexture(t, 0.25, 0.75, 0.5, 2, true, true), // HT:114
    values: { xOffset: 0.25, yOffset: 0.75, angle: 0.5, scale: 2, fittingArea: true, leftToRightOriented: true } },
];

/**
 * A TextureImage that is neither a HomeTexture nor a CatalogTexture (a Java class of its own implementing TextureImage,
 * TextureImage.java). The JS edition tells a TextureImage by its constructor's __interfaces, as JSweet writes them.
 */
class OtherTexture {
  getName() { return 'Wood'; }
  getCreator() { return 'Someone'; }
  getImage() { return image; }
  getWidth() { return 30; }
  getHeight() { return 40; }
}
OtherTexture.__interfaces = ['com.eteks.sweethome3d.model.TextureImage'];

test('every constructor takes the catalog id of a HomeTexture, the id of a CatalogTexture and none of another TextureImage', () => {
  // HT:126-132: the catalog id of a HomeTexture (getCatalogId, HT:148), the id of a CatalogTexture (CatalogTexture.java:125),
  // null for any other TextureImage; HT:115-125 copy the image data and store the placement values the same way for each
  const homeTexture = new HomeTexture(catalogTexture);
  for (const { shape, make, values } of SHAPES) {
    const fromHome = make(homeTexture);
    assertTexture(fromHome, values);
    assert.equal(fromHome.getCatalogId(), 'catalog-wood', shape);
    const fromCatalog = make(catalogTexture);
    assertTexture(fromCatalog, values);
    assert.equal(fromCatalog.getCatalogId(), 'catalog-wood', shape);
    const fromOther = make(new OtherTexture());
    assert.equal(fromOther.getCatalogId(), null, shape);
    assert.equal(fromOther.getName(), 'Wood', shape);
    assert.equal(fromOther.getCreator(), 'Someone', shape);
    assert.equal(fromOther.getImage(), image, shape);
    assert.equal(fromOther.getWidth(), 30, shape);
    assert.equal(fromOther.getHeight(), 40, shape);
    // a HomeTexture copied from a HomeTexture without catalog id has none (HT:127 copies null)
    assert.equal(make(fromOther).getCatalogId(), null, shape);
  }
});

test('every constructor throws a NullPointerException for a null texture', () => {
  // HT:115: texture.getName() on a null TextureImage, a Java-legal argument of every shape (OpenJDK 21: NullPointerException,
  // "Cannot invoke \"com.eteks.sweethome3d.model.TextureImage.getName()\" because \"<parameter1>\" is null"); the JS edition's
  // NullPointerException is a TypeError (docs/TESTING.md, "Java exceptions in the core")
  const TypeError = vm.runInContext('TypeError', page);
  for (const { shape, make } of SHAPES) {
    assert.throws(() => make(null), (e) => e instanceof TypeError, shape);
  }
});

test('setFittingArea changes isFittingArea', () => {
  // HT:224-234
  const texture = new HomeTexture(catalogTexture);
  assert.equal(texture.isFittingArea(), false);
  texture.setFittingArea(true);
  assert.equal(texture.isFittingArea(), true);
  texture.setFittingArea(false);
  assert.equal(texture.isFittingArea(), false);
});

/** A Content equal to any content of the same number, whose hashCode() is that number (an implementation of Content.java). */
class NumberedContent {
  constructor(number) {
    this.number = number;
  }

  equals(object) {
    return object instanceof NumberedContent && object.number === this.number;
  }

  hashCode() {
    return this.number;
  }
}

/** Java: new CatalogTexture("wood-id", name, image, width, height, "Someone"), the TextureImage the textures below copy. */
const catalog = (name, content, width, height) => new CatalogTexture('wood-id', name, content, width, height, 'Someone');

test('equals(Object) compares the name, the image, the sizes and the placement values, not the catalog id nor the creator', () => {
  // HT:249-269
  const wood = catalog('Wood', new NumberedContent(5), 30, 40);
  const texture = new HomeTexture(wood, 0.25, 0.75, 0.5, 2, true, false);
  assert.equal(texture.equals(texture), true); // HT:250
  // equal values in another instance, an equal image of another instance (HT:257 calls the image's equals)
  assert.equal(texture.equals(new HomeTexture(catalog('Wood', new NumberedContent(5), 30, 40), 0.25, 0.75, 0.5, 2, true, false)), true);
  // the catalog id and the creator are not compared (printed by OpenJDK 21: true)
  assert.equal(new HomeTexture(wood).equals(new HomeTexture(new CatalogTexture('other-id', 'Wood', new NumberedContent(5), 30, 40, 'Another'))), true);
  assert.equal(new HomeTexture(wood).equals(new HomeTexture(new OtherTexture())), false); // another image
  // each compared value differs
  assert.equal(texture.equals(new HomeTexture(catalog('Oak', new NumberedContent(5), 30, 40), 0.25, 0.75, 0.5, 2, true, false)), false); // HT:254-255
  assert.equal(texture.equals(new HomeTexture(catalog('Wood', new NumberedContent(6), 30, 40), 0.25, 0.75, 0.5, 2, true, false)), false); // HT:256-257
  assert.equal(texture.equals(new HomeTexture(catalog('Wood', new NumberedContent(5), 31, 40), 0.25, 0.75, 0.5, 2, true, false)), false); // HT:258
  assert.equal(texture.equals(new HomeTexture(catalog('Wood', new NumberedContent(5), 30, 41), 0.25, 0.75, 0.5, 2, true, false)), false); // HT:259
  assert.equal(texture.equals(new HomeTexture(wood, 0.5, 0.75, 0.5, 2, true, false)), false); // HT:260
  assert.equal(texture.equals(new HomeTexture(wood, 0.25, 0.5, 0.5, 2, true, false)), false); // HT:261
  assert.equal(texture.equals(new HomeTexture(wood, 0.25, 0.75, 0.5, 2, false, false)), false); // HT:262
  assert.equal(texture.equals(new HomeTexture(wood, 0.25, 0.75, 0.5, 2, true, true)), false); // HT:263
  assert.equal(texture.equals(new HomeTexture(wood, 0.25, 0.75, 1, 2, true, false)), false); // HT:264
  assert.equal(texture.equals(new HomeTexture(wood, 0.25, 0.75, 0.5, 3, true, false)), false); // HT:265
  // setFittingArea changes what equals compares (HT:232-234, 262)
  const fitting = new HomeTexture(wood, 0.25, 0.75, 0.5, 2, false, false);
  fitting.setFittingArea(true);
  assert.equal(texture.equals(fitting), true);
  // HT:254-257: a null name or a null image on either side, and on both
  const noName = new HomeTexture(catalog(null, new NumberedContent(5), 30, 40));
  const noImage = new HomeTexture(catalog('Wood', null, 30, 40));
  assert.equal(noName.equals(new HomeTexture(wood)), false);
  assert.equal(new HomeTexture(wood).equals(noName), false);
  assert.equal(noName.equals(new HomeTexture(catalog(null, new NumberedContent(5), 30, 40))), true);
  assert.equal(noImage.equals(new HomeTexture(wood)), false);
  assert.equal(new HomeTexture(wood).equals(noImage), false);
  assert.equal(noImage.equals(new HomeTexture(catalog('Wood', null, 30, 40))), true);
  // HT:256-257: an image without an equals method of its own is compared as Object.equals does, by identity
  const plainImage = {};
  assert.equal(new HomeTexture(catalog('Wood', plainImage, 30, 40)).equals(new HomeTexture(catalog('Wood', plainImage, 30, 40))), true);
  assert.equal(new HomeTexture(catalog('Wood', {}, 30, 40)).equals(new HomeTexture(catalog('Wood', {}, 30, 40))), false);
  // HT:258-265 compare floats with ==: NaN equals nothing, not even itself in another instance; -0 equals 0 (printed by OpenJDK 21:
  // false, true)
  assert.equal(new HomeTexture(wood, NaN).equals(new HomeTexture(wood, NaN)), false);
  assert.equal(new HomeTexture(wood, -0).equals(new HomeTexture(wood, 0)), true);
  // HT:252, 266-267: null and an object of another class are not equal
  assert.equal(texture.equals(null), false);
  assert.equal(new HomeTexture(wood).equals(wood), false);
  assert.equal(texture.equals('texture'), false);
});

test('hashCode() is the same for equal textures and ignores the catalog id, the creator, fittingArea and leftToRightOriented', () => {
  // HT:275-284: the name, the image and the six floats, nothing else (Object.hashCode's contract with equals, HT:249-269)
  const wood = catalog('Wood', new NumberedContent(5), 30, 40);
  const texture = new HomeTexture(wood, 0.25, 0.75, 0.5, 2, true, false);
  assert.equal(texture.hashCode(), new HomeTexture(catalog('Wood', new NumberedContent(5), 30, 40), 0.25, 0.75, 0.5, 2, true, false).hashCode());
  assert.equal(texture.hashCode(), new HomeTexture(wood, 0.25, 0.75, 0.5, 2, false, true).hashCode());
  assert.equal(new HomeTexture(wood).hashCode(),
    new HomeTexture(new CatalogTexture('other-id', 'Wood', new NumberedContent(5), 30, 40, 'Another')).hashCode());
  // a null name and a null image add nothing (HT:276-277): only the six floats' bits remain
  assert.equal(new HomeTexture(new CatalogTexture(null, null, null, 0, 0, null)).hashCode(), 1065353216); // Float.floatToIntBits(1f), the scale
  // an image is hashed by its own hashCode(), the same at each call (HT:277)
  const plain = new HomeTexture(catalog('Wood', {}, 30, 40));
  assert.equal(plain.hashCode(), plain.hashCode());
});

test('an image without its own hashCode() is hashed as Java\'s Object.hashCode(), its identity (HT:277) (defect 109)', () => {
  // HT:277 this.image.hashCode(): a Content that does not override hashCode() answers Object.hashCode(), an identity hash (the
  // bridge Objects.identityHashCode, as CatalogTexture.hashCode, defect 25), so two such images, even alike, hash apart
  const { Objects } = page;
  const image = {};
  const withImage = new HomeTexture(catalog('Wood', image, 30, 40));
  const withoutImage = new HomeTexture(catalog('Wood', null, 30, 40));
  assert.equal(withImage.hashCode(), (withoutImage.hashCode() + Objects.identityHashCode(image)) | 0);
  assert.notEqual(withImage.hashCode(), new HomeTexture(catalog('Wood', {}, 30, 40)).hashCode());
});

test('hashCode() is the int of HT:275-284 (defect 40)', () => {
  // HT:276-283: name.hashCode() when there is a name, plus image.hashCode() when there is an image, plus Float.floatToIntBits of
  // the width, the height, the two offsets, the angle and the scale, in Java's int arithmetic (every sum wraps at 32 bits).
  // Expected values: printed by HomeTexture.java at bb90e71 compiled and run with OpenJDK 21, the textures copied from
  // new CatalogTexture("wood-id", name, image, width, height, "Someone") with an image of a given hashCode() (NumberedContent).
  const isInt = (value) => Number.isInteger(value) && value >= -(2 ** 31) && value < 2 ** 31;
  const hashCode = (texture) => {
    const value = texture.hashCode();
    assert.ok(isInt(value), `${value} is not a Java int`);
    return value;
  };
  const wood = catalog('Wood', new NumberedContent(5), 30, 40);
  assert.equal(hashCode(new HomeTexture(wood)), -1011270958);
  assert.equal(hashCode(new HomeTexture(wood, 0.25, 0.75, 0.5, 2, true, false)), -2131150126);
  assert.equal(hashCode(new HomeTexture(wood, 0, 0, 0, 1, true, false)), -1011270958); // fittingArea and orientation not hashed
  assert.equal(hashCode(new HomeTexture(wood, 1.5)), 58276562);
  assert.equal(hashCode(new HomeTexture(wood, 1.5, 3, true)), 70859474);
  assert.equal(hashCode(new HomeTexture(wood, 0.1, 0.2, 0.3, 0.4, true)), 2109291219); // values that are not floats: their float bits
  assert.equal(hashCode(new HomeTexture(new CatalogTexture(null, null, null, 0, 0, null))), 1065353216); // no name, no image
  // an accented name, an image hash of Integer.MAX_VALUE, sizes of 1e30 and a negative angle and scale: the sum wraps
  assert.equal(hashCode(new HomeTexture(catalog('Bois clair \u00e9', new NumberedContent(2147483647), 1e30, 1e30), -1, -1, true)), 1751746964);
  // an empty name, -0 (its sign bit) and NaN (0x7fc00000)
  assert.equal(hashCode(new HomeTexture(catalog('', new NumberedContent(-7), -1, -1), -0, NaN, 0, 1, false, true)), -1103101959);
});

test('every constructor takes the floats of the doubles given as offsets, angle and scale (HT:60-114, defect 400)', () => {
  // HT:60, :73, :85, :99, :114 `float xOffset, yOffset, angle, scale`: a double that is not a float is its float (HT:120-123 store it)
  const f = Math.fround;
  const placed = (texture) => [texture.getXOffset(), texture.getYOffset(), texture.getAngle(), texture.getScale()];
  assert.deepEqual(placed(new HomeTexture(catalogTexture, 0.3)), [0, 0, f(0.3), 1]);
  assert.deepEqual(placed(new HomeTexture(catalogTexture, 94.4, false)), [0, 0, f(94.4), 1]);
  assert.deepEqual(placed(new HomeTexture(catalogTexture, 1 / 3, 1e-7, true)), [0, 0, f(1 / 3), f(1e-7)]);
  assert.deepEqual(placed(new HomeTexture(catalogTexture, 0.3, 94.4, 1 / 3, 1e-7, true)), [f(0.3), f(94.4), f(1 / 3), f(1e-7)]);
  assert.deepEqual(placed(new HomeTexture(catalogTexture, 0.3, 94.4, 1 / 3, 1e-7, true, false)), [f(0.3), f(94.4), f(1 / 3), f(1e-7)]);
  // a texture of doubles and the one of their floats are equal (HT:255-265 compares with ==) and hash alike (HT:278-283)
  const doubles = new HomeTexture(catalogTexture, 0.3, 94.4, 1 / 3, 1e-7, true);
  const floats = new HomeTexture(catalogTexture, f(0.3), f(94.4), f(1 / 3), f(1e-7), true);
  assert.equal(doubles.equals(floats), true);
  assert.equal(doubles.hashCode(), floats.hashCode());
  // the hash Java prints for the float literals, with an image whose hash is 5 (OpenJDK 21, tests/unit/fixtures/model-float/java-output.txt)
  const [javaHash, javaHashFitting] = javaValues('HomeTexture hash of the floats of defect 400 (image hash 5)', 'model-float');
  const numbered = (...args) => new HomeTexture(catalog('Wood', new NumberedContent(5), 30, 40), ...args);
  assert.equal(numbered(0.3, 94.4, 1 / 3, 1e-7, true).hashCode(), javaHash);
  assert.equal(numbered(0.3, 94.4, 1 / 3, 1e-7, true, false).hashCode(), javaHashFitting);
});

/** A Content whose equals denies itself: Java tests the identity of the images before asking it (HT:256-257). */
class SelfDenyingContent {
  openStream() { return null; }

  equals() { return false; }
}
SelfDenyingContent.__interfaces = ['com.eteks.sweethome3d.model.Content'];

test('equals(Object) of two textures made from one catalog texture is true whatever the image\'s equals says (HT:256-257: texture.image == this.image ||)', () => {
  const wood = catalog('Wood', new SelfDenyingContent(), 30, 40);
  assert.equal(new HomeTexture(wood).equals(new HomeTexture(wood)), true);
  // another image object: equals is asked and denies
  assert.equal(new HomeTexture(wood).equals(new HomeTexture(catalog('Wood', new SelfDenyingContent(), 30, 40))), false);
});

// Unit tests of the core's HomeMaterial (sh3djs/src/core/model/HomeMaterial.ts): its constructors, equals and hashCode.
// Expected values: HomeMaterial.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/HomeMaterial.java`), cited HM:<line>.
// The values marked "printed by OpenJDK 21" were checked by running HomeMaterial.java and HomeTexture.java of bb90e71 (Ruling L).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';
import { javaValues } from '../../support/wizard-trace.mjs';

const { HomeMaterial, HomeTexture, CatalogTexture, URLContent } = loadCore();
const texture = new HomeTexture(new CatalogTexture('t', 'Wood', new URLContent('test://wood.png'), 30, 40, null));

test('HomeMaterial(String, Integer, HomeTexture, Float) has no key', () => {
  // HM:42-44: this(name, null, color, texture, shininess); HM:50-56 stores them; getters HM:63, 74, 83, 92, 101
  const material = new HomeMaterial('Frame', 0xFF112233, texture, 0.5);
  assert.equal(material.getName(), 'Frame');
  assert.equal(material.getKey(), null);
  assert.equal(material.getColor(), 0xFF112233);
  assert.equal(material.getTexture(), texture);
  assert.equal(material.getShininess(), 0.5);
  const empty = new HomeMaterial('Bare', null, null, null);
  assert.equal(empty.getColor(), null);
  assert.equal(empty.getTexture(), null);
  assert.equal(empty.getShininess(), null);
});

test('HomeMaterial(String, String, Integer, HomeTexture, Float) keeps the key', () => {
  // HM:50-56
  const material = new HomeMaterial('Frame', 'frame-key', 0xFF112233, texture, 0.5);
  assert.equal(material.getName(), 'Frame');
  assert.equal(material.getKey(), 'frame-key');
  assert.equal(material.getColor(), 0xFF112233);
  assert.equal(material.getTexture(), texture);
  assert.equal(material.getShininess(), 0.5);
});

test('null name, key, color, texture and shininess are kept by both constructors', () => {
  // HM:42-56: each parameter is an object (String, Integer, HomeTexture, Float), null a legal argument, stored as it is
  for (const material of [new HomeMaterial(null, null, null, null), new HomeMaterial(null, null, null, null, null)]) {
    assert.equal(material.getName(), null);
    assert.equal(material.getKey(), null);
    assert.equal(material.getColor(), null);
    assert.equal(material.getTexture(), null);
    assert.equal(material.getShininess(), null);
  }
  const keyOnly = new HomeMaterial(null, 'frame-key', null, null, null);
  assert.equal(keyOnly.getName(), null);
  assert.equal(keyOnly.getKey(), 'frame-key');
});

test('equals(Object) compares the name, the key with the other key or this name, the color, the texture and the shininess', () => {
  // HM:110-125
  const material = new HomeMaterial('Frame', 'frame-key', 0x112233, texture, 0.5);
  assert.equal(material.equals(material), true);
  // equal values in another instance, an equal texture of another instance (HM:119-120, HomeTexture.equals)
  const otherTexture = new HomeTexture(new CatalogTexture('t', 'Wood', new URLContent('test://wood.png'), 30, 40, null));
  assert.equal(material.equals(new HomeMaterial('Frame', 'frame-key', 0x112233, otherTexture, 0.5)), true);
  // each compared value differs
  assert.equal(material.equals(new HomeMaterial('Door', 'frame-key', 0x112233, texture, 0.5)), false); // HM:113-114
  assert.equal(material.equals(new HomeMaterial('Frame', 'door-key', 0x112233, texture, 0.5)), false); // HM:115-116
  assert.equal(material.equals(new HomeMaterial('Frame', 'frame-key', 0x332211, texture, 0.5)), false); // HM:117-118
  assert.equal(material.equals(new HomeMaterial('Frame', 'frame-key', 0x112233, new HomeTexture(otherTexture, 1.5), 0.5)), false); // HM:119-120
  assert.equal(material.equals(new HomeMaterial('Frame', 'frame-key', 0x112233, texture, 0.25)), false); // HM:121-122
  // HM:113-122: a null value on either side, and on both
  const bare = new HomeMaterial(null, null, null, null, null);
  assert.equal(bare.equals(new HomeMaterial(null, null, null, null, null)), true);
  assert.equal(material.equals(new HomeMaterial(null, 'frame-key', 0x112233, texture, 0.5)), false);
  assert.equal(new HomeMaterial(null, 'frame-key', 0x112233, texture, 0.5).equals(material), false);
  assert.equal(material.equals(new HomeMaterial('Frame', 'frame-key', null, texture, 0.5)), false);
  assert.equal(new HomeMaterial('Frame', 'frame-key', null, texture, 0.5).equals(material), false);
  assert.equal(material.equals(new HomeMaterial('Frame', 'frame-key', 0x112233, null, 0.5)), false);
  assert.equal(new HomeMaterial('Frame', 'frame-key', 0x112233, null, 0.5).equals(material), false);
  assert.equal(material.equals(new HomeMaterial('Frame', 'frame-key', 0x112233, texture, null)), false);
  assert.equal(new HomeMaterial('Frame', 'frame-key', 0x112233, texture, null).equals(material), false);
  // HM:115-116: the other key is compared with this key by identity (==), then with this NAME (upstream's own test), so equals is
  // not symmetric. Printed by OpenJDK 21: ("k2", "k1").equals(("k2", "k2")) true, the other way false. A JavaScript string has no
  // identity: two equal keys pass the == test, as two Java string literals do (one interned object; OpenJDK 21: true), where two
  // equal keys made apart (new String("k")) are not == in Java (OpenJDK 21: false)
  const k1 = new HomeMaterial('k2', 'k1', null, null, null);
  const k2 = new HomeMaterial('k2', 'k2', null, null, null);
  assert.equal(k1.equals(k2), true);
  assert.equal(k2.equals(k1), false);
  assert.equal(new HomeMaterial('a', 'k', null, null, null).equals(new HomeMaterial('a', 'k', null, null, null)), true);
  // the other key against this name when this key is null
  assert.equal(new HomeMaterial('a', null, null, null, null).equals(new HomeMaterial('a', 'a', null, null, null)), true);
  assert.equal(new HomeMaterial('a', 'a', null, null, null).equals(new HomeMaterial('a', null, null, null, null)), false);
  // HM:111, 124: null and an object of another class are not equal
  assert.equal(material.equals(null), false);
  assert.equal(material.equals(texture), false);
  assert.equal(material.equals('Frame'), false);
});

test('hashCode() is the same for equal materials, and 0 without any value', () => {
  // HM:132-150: each value that is not null adds its hash code (Object.hashCode's contract with equals, HM:110-125)
  assert.equal(new HomeMaterial(null, null, null, null, null).hashCode(), 0); // HM:133, 149 (printed by OpenJDK 21: 0)
  assert.equal(new HomeMaterial(null, null, null, null).hashCode(), 0);
  const otherTexture = new HomeTexture(new CatalogTexture('t', 'Wood', new URLContent('test://wood.png'), 30, 40, null));
  assert.equal(new HomeMaterial('Frame', 'frame-key', 0x112233, texture, 0.5).hashCode(),
    new HomeMaterial('Frame', 'frame-key', 0x112233, otherTexture, 0.5).hashCode());
});

test('hashCode() is the int of HM:132-150 (defect 41)', () => {
  // HM:133-149: the hash codes of the values that are not null, summed in Java's int arithmetic (every sum wraps at 32 bits):
  // String.hashCode() of the name and the key, Integer.hashCode() of the color (its value), HomeTexture.hashCode() of the texture,
  // Float.hashCode() of the shininess (Float.floatToIntBits). Expected values: printed by HomeMaterial.java and HomeTexture.java at
  // bb90e71 compiled and run with OpenJDK 21; colors given as Java ints (HomeXMLHandler.parseOptionalColor returns them so,
  // `parseInt(color, 16) | 0`), the textures copied from new CatalogTexture("wood-id", name, image, width, height, "Someone") with an
  // image of a given hashCode()
  const isInt = (value) => Number.isInteger(value) && value >= -(2 ** 31) && value < 2 ** 31;
  const hashCode = (material) => {
    const value = material.hashCode();
    assert.ok(isInt(value), `${value} is not a Java int`);
    return value;
  };
  const numbered = (number) => ({ hashCode: () => number }); // a Content of the given hashCode()
  const wood = new CatalogTexture('wood-id', 'Wood', numbered(5), 30, 40, 'Someone');
  const plain = new HomeTexture(wood); // hashCode -1011270958 (HomeTexture.test.mjs, defect 40)
  const placed = new HomeTexture(wood, 0.25, 0.75, 0.5, 2, true, false); // -2131150126
  const large = new HomeTexture(new CatalogTexture('wood-id', 'Bois clair \u00e9', numbered(2147483647), 1e30, 1e30, 'Someone'), -1, -1, true); // 1751746964
  assert.equal(hashCode(new HomeMaterial('Frame', 0xFF112233 | 0, plain, 0.5)), 98178642);
  assert.equal(hashCode(new HomeMaterial('Frame', 'frame-key', 0xFF112233 | 0, placed, 0.25)), -486124463);
  assert.equal(hashCode(new HomeMaterial('Frame', 'frame-key', -1, null, NaN)), -1539573941); // NaN: 0x7fc00000
  assert.equal(hashCode(new HomeMaterial(null, null, 2147483647, null, -0)), -1); // -0: its sign bit; the sum wraps
  assert.equal(hashCode(new HomeMaterial('\u00e9', 'k', 0x7FFFFFFF, large, 1e30)), 1504935345);
  assert.equal(hashCode(new HomeMaterial('Bare', null, null, 0)), 2063058); // HM:42-44, no key
  assert.equal(hashCode(new HomeMaterial(null, 'frame-key', null, null, null)), 543964671); // the key alone
  assert.equal(hashCode(new HomeMaterial(null, null, null, null, null)), 0);
});

test('equals(Object) compares the shininess as Float.equals does (defect 42)', () => {
  // HM:121-122: material.shininess == this.shininess (the same Float object) || material.shininess.equals(this.shininess), and
  // Float.equals compares Float.floatToIntBits: NaN equals NaN, 0 and -0 differ. Printed by HomeMaterial.java at bb90e71 compiled
  // and run with OpenJDK 21: NaN and NaN true, 0 and -0 false both ways, 0.5 and 0.5 true
  assert.equal(new HomeMaterial('m', 1, null, NaN).equals(new HomeMaterial('m', 1, null, NaN)), true);
  assert.equal(new HomeMaterial('m', 1, null, 0).equals(new HomeMaterial('m', 1, null, -0)), false);
  assert.equal(new HomeMaterial('m', 1, null, -0).equals(new HomeMaterial('m', 1, null, 0)), false);
  assert.equal(new HomeMaterial('m', 1, null, 0.5).equals(new HomeMaterial('m', 1, null, 0.5)), true);
  assert.equal(new HomeMaterial('m', 1, null, NaN).equals(new HomeMaterial('m', 1, null, null)), false);
  assert.equal(new HomeMaterial('m', 1, null, null).equals(new HomeMaterial('m', 1, null, NaN)), false);
  // two JavaScript numbers that round to the same float are one Java Float value: (float) 0.1 and (float) (0.1 + 1e-12) have the
  // same bits (printed by OpenJDK 21: equals true)
  assert.equal(new HomeMaterial('m', 1, null, 0.1).equals(new HomeMaterial('m', 1, null, 0.1 + 1e-12)), true);
});

test('both constructors take the float of a double shininess (HM:42-56, defect 401)', () => {
  // HM:42 and :50 `Float shininess`: a double that is not a float (0.3, 94.4, 1/3, 1e-7) is its float (HM:55 stores it)
  const f = Math.fround;
  for (const value of [0.3, 94.4, 1 / 3, 1e-7]) {
    assert.equal(new HomeMaterial('Frame', 1, texture, value).getShininess(), f(value));
    assert.equal(new HomeMaterial('Frame', 'key', 1, texture, value).getShininess(), f(value));
  }
  assert.equal(new HomeMaterial('Frame', null, null, null).getShininess(), null);
  assert.equal(new HomeMaterial('Frame', 'key', null, null, null).getShininess(), null);
  // a material of a double and the one of its float are equal (HM:121-122 Float.equals) and hash alike (HM:146-147)
  const doubles = new HomeMaterial('Frame', 1, texture, 0.3);
  const floats = new HomeMaterial('Frame', 1, texture, f(0.3));
  assert.equal(doubles.equals(floats), true);
  assert.equal(doubles.hashCode(), floats.hashCode());
  // the hash Java prints for each float literal, without a texture (OpenJDK 21, tests/unit/fixtures/model-float/java-output.txt)
  const hashes = javaValues('HomeMaterial hash of the floats of defect 401 (no texture)', 'model-float');
  assert.deepEqual([0.3, 94.4, 1 / 3, 1e-7].map((value) => new HomeMaterial('Frame', 1, null, value).hashCode()), hashes);
});

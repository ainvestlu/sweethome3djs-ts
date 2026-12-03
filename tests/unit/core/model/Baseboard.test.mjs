// Unit tests of the core's Baseboard (sh3djs/src/core/model/Baseboard.ts): its two constructors, getInstance and the cache of
// baseboards, the getters, equals and hashCode.
// Expected values: Baseboard.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/Baseboard.java`), cited BB:<line>,
// and HomeTexture.java at bb90e71, cited HT:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';

const page = loadCore();
const { Baseboard, HomeTexture, CatalogTexture, URLContent } = page;
// a CatalogTexture is a TextureImage (CatalogTexture.java:125), the argument of HomeTexture(TextureImage) (HomeTexture.java:50-52)
const catalogTexture = new CatalogTexture('baseboard-wood', 'Wood', new URLContent('test://wood.png'), 30, 40, 'Someone');

test('Baseboard(float, float, Integer, HomeTexture) stores what the Java public constructor passes on, thickness and height crossed', () => {
  // BB:47-49: the public constructor is (thickness, height, ...) but calls this(height, thickness, color, texture, true), and the
  // private constructor (BB:51-60) is (thickness, height, ...): upstream's own argument order, so the first argument ends as the
  // height and the second as the thickness. The conversion keeps it (BB:51-55: height = height, thickness = thickness of the private signature)
  const baseboard = new Baseboard(1, 2, 0xFF00FF00, null);
  assert.equal(baseboard.getThickness(), 2); // BB:92-94, the second argument
  assert.equal(baseboard.getHeight(), 1); // BB:99-101, the first argument
  assert.equal(baseboard.getColor(), 0xFF00FF00); // BB:106-108
  assert.equal(baseboard.getTexture(), null); // BB:113-115
  const noColor = new Baseboard(3, 4, null, null);
  assert.equal(noColor.getColor(), null);
  assert.equal(noColor.getThickness(), 4);
  assert.equal(noColor.getHeight(), 3);
});

test('Baseboard.getInstance keeps the thickness and the height in the order it is given', () => {
  // BB:76 (getInstance, BB:74-87) builds with the private constructor (thickness, height) directly: no crossing there
  const baseboard = Baseboard.getInstance(1, 2, null, null);
  assert.equal(baseboard.getThickness(), 1);
  assert.equal(baseboard.getHeight(), 2);
});

test('hashCode() is the int of BB:138-148 (defect 24)', () => {
  // BB:139-147: Float.floatToIntBits(thickness) + Float.floatToIntBits(height), plus color.hashCode() (java.lang.Integer's: the
  // value) when there is a color, plus texture.hashCode() when there is a texture, in Java's int arithmetic (every sum wraps at
  // 32 bits). Expected values: printed by Baseboard.java at bb90e71 compiled and run with OpenJDK 21. The public constructor crosses
  // thickness and height (BB:47-49), which a sum does not see. Colors are given as Java ints (HomeXMLHandler.parseOptionalColor
  // returns them so, `parseInt(color, 16) | 0`).
  const isInt = (value) => Number.isInteger(value) && value >= -(2 ** 31) && value < 2 ** 31;
  const hashCode = (baseboard) => {
    const value = baseboard.hashCode();
    assert.ok(isInt(value), `${value} is not a Java int`);
    return value;
  };
  assert.equal(hashCode(new Baseboard(0, 0, null, null)), 0);
  assert.equal(hashCode(new Baseboard(1, 2, null, null)), 2139095040);
  assert.equal(hashCode(new Baseboard(1, 2, -16711936, null)), 2122383104); // 0xFF00FF00 as a Java int
  assert.equal(hashCode(new Baseboard(0.5, 10, 0x123456, null)), -2144193450); // the sum wraps past 2^31 - 1
  assert.equal(hashCode(new Baseboard(-1, -1, null, null)), 2130706432); // two negative float bits wrap below -2^31
  assert.equal(hashCode(new Baseboard(1e30, 1e30, null, null)), -493623916);
  assert.equal(hashCode(new Baseboard(1e30, 1e30, 0x7FFFFFFF, null)), 1653859731);
  assert.equal(hashCode(new Baseboard(-1, -1, -2147483648, null)), -16777216);
  assert.equal(hashCode(new Baseboard(NaN, 0, null, null)), 2143289344); // 0x7fc00000
  assert.equal(hashCode(new Baseboard(-0, 0, null, null)), -2147483648); // -0 keeps its sign bit
  assert.equal(hashCode(new Baseboard(0, 0, -1, null)), -1);
  assert.equal(hashCode(Baseboard.getInstance(1, 2, null, null)), 2139095040);
  // BB:144-146 adds texture.hashCode(): a HomeTexture subclass (HomeTexture.java:30 is not final) of a given hash code, as the
  // HomeTexture of the Java run did
  class HashedTexture extends HomeTexture {
    constructor(hash) {
      super(catalogTexture);
      this.hash = hash;
    }

    hashCode() {
      return this.hash;
    }
  }
  assert.equal(hashCode(new Baseboard(0, 0, null, new HashedTexture(5))), 5);
  assert.equal(hashCode(new Baseboard(1e30, 1e30, null, new HashedTexture(2147483647))), 1653859731);
  assert.equal(hashCode(new Baseboard(1, 2, 7, new HashedTexture(-9))), 2139095038);
  // equal baseboards hash equal (Object.hashCode's contract, BB:120-132 and BB:137-148)
  assert.equal(new Baseboard(3, 4, 0x123456, null).hashCode(), Baseboard.getInstance(4, 3, 0x123456, null).hashCode());
});

// The cache of baseboards (BB:42, a list of WeakReference<Baseboard>; in the JS edition the baseboards themselves, held strongly):
// Baseboard.baseboardsCache, read by these tests. Each test uses its own sizes so that the baseboards of other tests never match.

test('Baseboard(float, float, Integer, HomeTexture) keeps its color and texture and adds the baseboard to the cache (BB:47-60)', () => {
  const cache = Baseboard.baseboardsCache;
  const texture = new HomeTexture(catalogTexture);
  const before = cache.length;
  const baseboard = new Baseboard(11, 12, 0x00FF00, texture);
  // BB:48: this(height, thickness, color, texture, true), BB:57-58 adds it
  assert.equal(cache.length, before + 1);
  assert.equal(cache[before], baseboard);
  assert.equal(baseboard.getThickness(), 12); // crossed, BB:48
  assert.equal(baseboard.getHeight(), 11);
  assert.equal(baseboard.getColor(), 0x00FF00); // BB:54, 106-108
  assert.equal(baseboard.getTexture(), texture); // BB:55, 113-115
});

test('the private Baseboard(float, float, Integer, HomeTexture, boolean) keeps the order and adds to the cache only when asked (BB:51-60)', () => {
  const cache = Baseboard.baseboardsCache;
  const texture = new HomeTexture(catalogTexture);
  let before = cache.length;
  const cached = new Baseboard(13, 14, null, texture, true);
  // BB:52-53: no crossing in the private constructor
  assert.equal(cached.getThickness(), 13);
  assert.equal(cached.getHeight(), 14);
  assert.equal(cached.getColor(), null);
  assert.equal(cached.getTexture(), texture);
  // BB:57-58: cached is true
  assert.equal(cache.length, before + 1);
  assert.equal(cache[before], cached);
  before = cache.length;
  const uncached = new Baseboard(15, 16, 0x123, null, false);
  assert.equal(cache.length, before);
  assert.equal(uncached.getThickness(), 15);
  assert.equal(uncached.getHeight(), 16);
  assert.equal(uncached.getColor(), 0x123);
  assert.equal(uncached.getTexture(), null);
});

test('null color and null texture are kept by every constructor and by getInstance (BB:47-60, 74-87)', () => {
  // Integer color and HomeTexture texture are objects in Java: null is a legal argument of each shape
  for (const baseboard of [new Baseboard(17, 18, null, null), new Baseboard(17, 18, null, null, true),
    new Baseboard(17, 18, null, null, false), Baseboard.getInstance(17, 18, null, null)]) {
    assert.equal(baseboard.getColor(), null);
    assert.equal(baseboard.getTexture(), null);
  }
});

test('getInstance returns a new baseboard, added to the cache only when no equal baseboard is there (BB:74-87)', () => {
  const cache = Baseboard.baseboardsCache;
  // no equal baseboard in the cache: BB:85 adds the new one
  let before = cache.length;
  const first = Baseboard.getInstance(19, 20, 0x456, null);
  assert.equal(cache.length, before + 1);
  assert.equal(cache[before], first);
  // an equal baseboard in the cache: BB:81-82 returns the new instance (not the cached one) and adds nothing
  before = cache.length;
  const again = Baseboard.getInstance(19, 20, 0x456, null);
  assert.equal(cache.length, before);
  assert.notEqual(again, first);
  assert.equal(again.equals(first), true);
  // a baseboard equal to one made by the public constructor (thickness and height crossed, BB:48) is found too
  const made = new Baseboard(22, 21, null, null);
  before = cache.length;
  const found = Baseboard.getInstance(21, 22, null, null);
  assert.equal(cache.length, before);
  assert.notEqual(found, made);
  assert.equal(found.equals(made), true);
});

test('equals(Object) compares the thickness, the height, the color and the texture (BB:120-132)', () => {
  const texture = new HomeTexture(catalogTexture);
  const baseboard = Baseboard.getInstance(1, 2, 0x123456, texture);
  // BB:124-129: equal values, an equal texture of another instance (HomeTexture.equals)
  assert.equal(baseboard.equals(Baseboard.getInstance(1, 2, 0x123456, new HomeTexture(catalogTexture))), true);
  assert.equal(baseboard.equals(baseboard), true);
  // each value differs
  assert.equal(baseboard.equals(Baseboard.getInstance(3, 2, 0x123456, texture)), false); // BB:124
  assert.equal(baseboard.equals(Baseboard.getInstance(1, 3, 0x123456, texture)), false); // BB:125
  assert.equal(baseboard.equals(Baseboard.getInstance(1, 2, 0x654321, texture)), false); // BB:126-127
  assert.equal(baseboard.equals(Baseboard.getInstance(1, 2, 0x123456, new HomeTexture(catalogTexture, 1.5))), false); // BB:128-129
  // BB:126-127: a null color on either side
  assert.equal(baseboard.equals(Baseboard.getInstance(1, 2, null, texture)), false);
  assert.equal(Baseboard.getInstance(1, 2, null, texture).equals(baseboard), false);
  assert.equal(Baseboard.getInstance(1, 2, null, texture).equals(Baseboard.getInstance(1, 2, null, texture)), true);
  // BB:128-129: a null texture on either side
  assert.equal(baseboard.equals(Baseboard.getInstance(1, 2, 0x123456, null)), false);
  assert.equal(Baseboard.getInstance(1, 2, 0x123456, null).equals(baseboard), false);
  assert.equal(Baseboard.getInstance(1, 2, 0x123456, null).equals(Baseboard.getInstance(1, 2, 0x123456, null)), true);
  // BB:124-125 compare floats with ==: NaN equals nothing, not even itself; -0 equals 0
  const nan = Baseboard.getInstance(NaN, 2, null, null);
  assert.equal(nan.equals(nan), false);
  assert.equal(Baseboard.getInstance(-0, 2, null, null).equals(Baseboard.getInstance(0, 2, null, null)), true);
  // BB:122, 131: null and an object of another class are not equal
  assert.equal(baseboard.equals(null), false);
  assert.equal(baseboard.equals(texture), false);
  assert.equal(baseboard.equals('baseboard'), false);
});

test('hashCode() with a real HomeTexture is Java\'s (defect 40)', () => {
  // BB:139-147 adds texture.hashCode(), HomeTexture's own (HT:275-284): with a real texture, the baseboard's hash is Java's once the
  // texture's is. Expected values: printed by Baseboard.java, HomeTexture.java and CatalogTexture.java at bb90e71 compiled and run
  // with OpenJDK 21, the textures copied from new CatalogTexture("wood-id", name, image, width, height, "Someone") whose image has a
  // given hashCode() (an implementation of Content.java)
  const numbered = (number) => ({ hashCode: () => number }); // a Content of the given hashCode()
  const plain = new HomeTexture(new CatalogTexture('wood-id', 'Wood', numbered(5), 30, 40, 'Someone')); // HT: -1011270958
  const placed = new HomeTexture(new CatalogTexture('wood-id', 'Wood', numbered(5), 30, 40, 'Someone'), 0.25, 0.75, 0.5, 2, true, false);
  const large = new HomeTexture(new CatalogTexture('wood-id', 'Bois clair \u00e9', numbered(2147483647), 1e30, 1e30, 'Someone'), -1, -1, true);
  const odd = new HomeTexture(new CatalogTexture('wood-id', '', numbered(-7), -1, -1, 'Someone'), -0, NaN, 0, 1, false, true);
  assert.equal(plain.hashCode(), -1011270958);
  assert.equal(new Baseboard(0, 0, null, plain).hashCode(), -1011270958);
  assert.equal(new Baseboard(1, 2, 7, plain).hashCode(), 1127824089);
  assert.equal(new Baseboard(1e30, 1e30, 2147483647, large).hashCode(), -889360601);
  assert.equal(new Baseboard(-1, -1, -16711936, odd).hashCode(), 1010892537);
  assert.equal(Baseboard.getInstance(1, 2, null, placed).hashCode(), 7944914);
});

test('the thickness and the height are the floats of the doubles given, by the constructor and by getInstance (Baseboard.java:47-76, defect 342)', () => {
  // BB:47 public Baseboard(float thickness, float height, ...), BB:74 getInstance(float, float, ...): the fields are floats.
  // 7.62 as a float is 7.619999885559082 and 10.1 is 10.100000381469727 (OpenJDK 21). The public constructor still crosses the two (BB:48)
  const f = Math.fround;
  assert.equal(f(7.62), 7.619999885559082);
  assert.equal(f(10.1), 10.100000381469727);
  const crossed = new Baseboard(7.62, 10.1, null, null);
  assert.deepEqual([crossed.getThickness(), crossed.getHeight()], [f(10.1), f(7.62)]);
  const instance = Baseboard.getInstance(7.62, 10.1, null, null);
  assert.deepEqual([instance.getThickness(), instance.getHeight()], [f(7.62), f(10.1)]);
  // the float twin of a double is the same baseboard
  assert.ok(Baseboard.getInstance(f(7.62), f(10.1), null, null).equals(instance));
  assert.equal(new Baseboard(0.3, 1 / 3, 5, null).hashCode(), new Baseboard(f(0.3), f(1 / 3), 5, null).hashCode());
});

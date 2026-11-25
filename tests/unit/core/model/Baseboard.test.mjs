// Unit tests of the core's Baseboard constructor (sh3djs/src/core/model/Baseboard.ts).
// Expected values: Baseboard.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/Baseboard.java`), cited BB:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';

const page = loadCore();
const { Baseboard, HomeTexture, CatalogTexture, URLContent } = page;
// a CatalogTexture is a TextureImage (CatalogTexture.java:125), the argument of HomeTexture(TextureImage) (HomeTexture.java:50-52)
const catalogTexture = new CatalogTexture('baseboard-wood', 'Wood', new URLContent('test://wood.png'), 30, 40, 'Someone');

test('Baseboard(float, float, Integer, HomeTexture) stores what the Java public constructor passes on, thickness and height crossed', () => {
  // BB:47-49: the public constructor is (thickness, height, ...) but calls this(height, thickness, color, texture, true), and the
  // private constructor (BB:51-59) is (thickness, height, ...): upstream's own argument order, so the first argument ends as the
  // height and the second as the thickness. The conversion keeps it (BB:51-55: height = height, thickness = thickness of the private signature)
  const baseboard = new Baseboard(1, 2, 0xFF00FF00, null);
  assert.equal(baseboard.getThickness(), 2); // BB:76-78, the second argument
  assert.equal(baseboard.getHeight(), 1); // BB:83-85, the first argument
  assert.equal(baseboard.getColor(), 0xFF00FF00); // BB:90-92
  assert.equal(baseboard.getTexture(), null); // BB:97-99
  const noColor = new Baseboard(3, 4, null, null);
  assert.equal(noColor.getColor(), null);
  assert.equal(noColor.getThickness(), 4);
  assert.equal(noColor.getHeight(), 3);
});

test('Baseboard.getInstance keeps the thickness and the height in the order it is given', () => {
  // BB:65-68 builds with the private constructor (thickness, height) directly: no crossing there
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

// Unit tests of the core's HomeTexture constructors (sh3djs/src/core/model/HomeTexture.ts).
// Expected values: HomeTexture.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/HomeTexture.java`), cited HT:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';

const { HomeTexture, CatalogTexture, URLContent } = loadCore();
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

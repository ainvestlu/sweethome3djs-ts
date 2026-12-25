// TextureChoiceModel (sh3djs/src/ui/TextureChoiceModel.ts: what the page's texture button and chooser decide with no DOM; the page-code wave, plan 6, Task 11, ruling P6-B), against the
// base's TextureChoiceComponent.js (git show 78d70cf7:sh3djs/src/TextureChoiceComponent.js): `createTextureListItem` :54-67 (the item reads `category - name`), `initCatalogTextureSearch`
// :390-413 (the text trimmed, accents removed, a RegExp that ignores the case, tested on `name|category` and `|creator`), `updateTextureTransform` :342-351 (percent to fractions, degrees to
// radians, the preview turns by ` rotate(<degrees>deg)`), `setSelectedTexture` :262-294, `getSelectedTexture` :246-260 and the scroll of `selectTexture` :296-340. The values are worked out from those
// lines by hand; the angle's radians are Java's `Math.toRadians(90)` (OpenJDK 21: 90 * 0.017453292519943295 = 1.5707963267948966).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const page = loadCore();
const { TextureChoiceModel, CatalogTexture, HomeTexture, URLContent } = page;

/** A catalogue texture as the search reads it. */
const searchable = (name, category, creator = null) => ({ getName: () => name, getCreator: () => creator, getCategory: () => (category === null ? null : { getName: () => category }) });
const kept = (textures, search) => [...TextureChoiceModel.filterCatalogue(textures, search)];
const home = (id, xOffset = 0) => new HomeTexture(new CatalogTexture(id, id, new URLContent(`http://x.test/${id}.png`), 20, 20, null, false), xOffset, 0, 0, 1, false, true);
const ids = (list) => [...list].map((texture) => texture.getName());

test('the catalogue filter', () => {
  const textures = [searchable('Oak', 'Wood'), searchable('Pine', 'Wood', 'Mario Rossi'), searchable('Madère', 'Bois'), searchable('Brick', 'Walls')];
  // nothing typed, or only spaces: every texture is kept
  assert.deepEqual(kept(textures, ''), [true, true, true, true]);
  assert.deepEqual(kept(textures, '   '), [true, true, true, true]);
  // the name, the category, whatever the case
  assert.deepEqual(kept(textures, 'oak'), [true, false, false, false]);
  assert.deepEqual(kept(textures, 'WOOD'), [true, true, false, false]);
  // the text is trimmed
  assert.deepEqual(kept(textures, '  brick '), [false, false, false, true]);
  // the creator counts when there is one, and a texture without one is not found by the word `null`
  assert.deepEqual(kept(textures, 'rossi'), [false, true, false, false]);
  assert.deepEqual(kept(textures, 'null'), [false, false, false, false]);
  // the accents of the text and of the texture are ignored
  assert.deepEqual(kept(textures, 'madere'), [false, false, true, false]);
  assert.deepEqual(kept(textures, 'MADÈRE'), [false, false, true, false]);
  // the text is a regular expression
  assert.deepEqual(kept(textures, 'oak|brick'), [true, false, false, true]);
  assert.deepEqual(kept(textures, '^pine'), [false, true, false, false]);
  // the name and the category are joined by `|`, so a text that crosses them is a regular expression's alternative
  assert.deepEqual(kept(textures, 'oak\\|wood'), [true, false, false, false]);
  // no texture: nothing to test, so nothing is thrown
  assert.deepEqual(kept([], '('), []);
  // a text that is not a regular expression throws, as the base's listener did (the list stays as it was)
  assert.throws(() => kept(textures, '('), { name: 'SyntaxError' });
  // a texture of no category cannot be searched (the base read the category's name)
  assert.throws(() => kept([searchable('Lost', null)], 'a'), { name: 'TypeError' });
});

test('recent textures likewise', () => {
  const [a, b, c] = [home('a'), home('b'), home('c')];
  // the first texture
  assert.deepEqual(ids(TextureChoiceModel.addRecent([], a, 10)), ['a']);
  // a new texture enters at the front, the others keep their order
  assert.deepEqual(ids(TextureChoiceModel.addRecent([a, b], c, 10)), ['c', 'a', 'b']);
  // an equal texture (HomeTexture.equals: the image and the transform) moves to the front: no duplicate
  assert.deepEqual(ids(TextureChoiceModel.addRecent([a, b, c], home('c'), 10)), ['c', 'a', 'b']);
  assert.deepEqual(ids(TextureChoiceModel.addRecent([a, b, c], home('b'), 10)), ['b', 'a', 'c']);
  // the same image with another offset is another texture
  assert.deepEqual(ids(TextureChoiceModel.addRecent([a, b], home('a', 0.5), 10)), ['a', 'a', 'b']);
  // the front texture again: the same list comes back (nothing to store)
  const front = [a, b];
  assert.equal(TextureChoiceModel.addRecent(front, home('a'), 10), front);
  // up to the max: the oldest leave
  assert.deepEqual(ids(TextureChoiceModel.addRecent([a, b, c], home('d'), 3)), ['d', 'a', 'b']);
  assert.deepEqual(ids(TextureChoiceModel.addRecent([a, b, c], home('c'), 3)), ['c', 'a', 'b']);
  assert.deepEqual(ids(TextureChoiceModel.addRecent([a, b, c], home('d'), 2)), ['d', 'a']);
  // the list given is not changed
  const given = [a, b, c];
  TextureChoiceModel.addRecent(given, home('d'), 3);
  assert.deepEqual(ids(given), ['a', 'b', 'c']);
});

test('an item reads its category and its name, and its image is an URL content', () => {
  assert.equal(TextureChoiceModel.itemLabel(searchable('Oak', 'Wood')), 'Wood - Oak');
  // the base concatenated the names, so a name that is missing reads `null`
  assert.equal(TextureChoiceModel.itemLabel(searchable(null, 'Wood')), 'Wood - null');
  assert.throws(() => TextureChoiceModel.itemLabel(searchable('Oak', null)), { name: 'TypeError' });
  // the markup of a name stays in the text
  assert.equal(TextureChoiceModel.itemLabel(searchable('<b>x</b>', '<i>y</i>')), '<i>y</i> - <b>x</b>');
  // the image: an URL content, or the base's TypeError
  const content = new URLContent('http://x.test/a.png');
  assert.equal(TextureChoiceModel.imageOf(new CatalogTexture('a', content, 20, 20)), content);
  assert.throws(() => TextureChoiceModel.imageOf(new CatalogTexture('a', null, 20, 20)), { name: 'TypeError' });
  assert.throws(() => TextureChoiceModel.imageOf(new CatalogTexture('a', {}, 20, 20)), { name: 'TypeError' });
});

test('the catalogue texture of an image is found by the contents\' equality, in the first category that has it', () => {
  const first = new CatalogTexture('one', new URLContent('http://x.test/one.png'), 20, 20);
  const second = new CatalogTexture('two', new URLContent('http://x.test/two.png'), 20, 20);
  const twin = new CatalogTexture('twin', new URLContent('http://x.test/two.png'), 20, 20);
  const categories = [{ getTextures: () => [first] }, { getTextures: () => [second, twin] }];
  assert.equal(TextureChoiceModel.findInCatalogue(categories, new URLContent('http://x.test/two.png')), second);
  assert.equal(TextureChoiceModel.findInCatalogue(categories, new URLContent('http://x.test/one.png')), first);
  assert.equal(TextureChoiceModel.findInCatalogue(categories, new URLContent('http://x.test/none.png')), null);
  assert.equal(TextureChoiceModel.findInCatalogue([], new URLContent('http://x.test/one.png')), null);
});

test('the transform fields hold percents and degrees, and mean fractions and radians', () => {
  // what the fields show for a texture: offsets and scale as percents, the angle in degrees
  const fields = TextureChoiceModel.fieldsOf(0.25, 0.5, 1.5707963267948966, 1.5);
  assert.deepEqual({ ...fields }, { xOffset: 25, yOffset: 50, angle: 90, scale: 150 });
  assert.deepEqual({ ...TextureChoiceModel.fieldsOf(0, 0, 0, 1) }, { xOffset: 0, yOffset: 0, angle: 0, scale: 100 });
  // what the fields mean: the other way, and the preview turns by the angle in degrees (the offset and the scale are not drawn: the base left them out of the CSS)
  const transform = TextureChoiceModel.transformOf(25, 50, 90, 150);
  assert.deepEqual({ ...transform }, { xOffset: 0.25, yOffset: 0.5, angleInRadians: 1.5707963267948966, scale: 1.5, rotation: ' rotate(90deg)' });
  assert.equal(TextureChoiceModel.transformOf(0, 0, 0, 100).rotation, ' rotate(0deg)');
  assert.equal(TextureChoiceModel.transformOf(0, 0, 45, 100).angleInRadians, 0.7853981633974483);
  // a field with no number counts as 0 (the spinners are not nullable, so none shows)
  assert.deepEqual({ ...TextureChoiceModel.transformOf(null, undefined, null, undefined) }, { xOffset: 0, yOffset: 0, angleInRadians: 0, scale: 0, rotation: ' rotate(0deg)' });
});

test('the texture the dialog hands over keeps its transform and the fitting of the controller\'s texture', () => {
  const image = new CatalogTexture('wood', new URLContent('http://x.test/wood.png'), 20, 20);
  const selection = { texture: image, xOffset: 0.25, yOffset: 0.5, angleInRadians: 1.5, scale: 2 };
  // nothing selected: no texture
  assert.equal(TextureChoiceModel.toHomeTexture({ ...selection, texture: null }, null), null);
  // the controller has no texture: not fitting the area
  const fresh = TextureChoiceModel.toHomeTexture(selection, null);
  assert.deepEqual([fresh.getXOffset(), fresh.getYOffset(), fresh.getAngle(), fresh.getScale(), fresh.isFittingArea(), fresh.isLeftToRightOriented()], [0.25, 0.5, 1.5, 2, false, true]);
  assert.equal(fresh.getImage(), image.getImage());
  // the controller's texture fits the area: so does the new one
  const fitting = new HomeTexture(image, 0, 0, 0, 1, true, true);
  assert.equal(TextureChoiceModel.toHomeTexture(selection, fitting).isFittingArea(), true);
  assert.equal(TextureChoiceModel.toHomeTexture(selection, new HomeTexture(image, 0, 0, 0, 1, false, true)).isFittingArea(), false);
});

test('the list scrolls to an item that is not in view, by the base\'s arithmetic', () => {
  // item at 300 (height 40) in a list at 100 (150 high, not scrolled): top 200, bottom 240, beyond 0 + 150: the list goes to 200 - 100
  assert.equal(TextureChoiceModel.scrollPosition(300, 40, 100, 0, 150), 100);
  // in view: top 20, bottom 60, within 0..150
  assert.equal(TextureChoiceModel.scrollPosition(120, 40, 100, 0, 150), null);
  // above the visible part (scrolled to 50, top 20): 20 - 100
  assert.equal(TextureChoiceModel.scrollPosition(120, 40, 100, 50, 150), -80);
  // exactly at the limits: top equal to scrollTop and bottom equal to its end are in view
  assert.equal(TextureChoiceModel.scrollPosition(150, 100, 100, 50, 100), null);
  // one pixel below: not
  assert.equal(TextureChoiceModel.scrollPosition(150, 101, 100, 50, 100), -50);
});

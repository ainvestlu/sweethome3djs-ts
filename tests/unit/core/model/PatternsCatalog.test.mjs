// Unit tests of the core's PatternsCatalog constructor and getPattern overloads (sh3djs/src/core/model/PatternsCatalog.ts).
// Expected values: PatternsCatalog.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/PatternsCatalog.java`), cited PC:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray, plain } from '../../support/core.mjs';

const page = loadCore();
const { PatternsCatalog, CatalogTexture, URLContent, IllegalArgumentException } = page;

// a CatalogTexture is a TextureImage (it has a name)
const hatchs = new CatalogTexture('p1', 'hatchUp', new URLContent('test://hatch-up.png'), 10, 10, null);
const crossHatch = new CatalogTexture('p2', 'crossHatch', new URLContent('test://cross.png'), 10, 10, null);

test('PatternsCatalog(List) keeps the patterns in order', () => {
  // PC:37-39: patterns = new ArrayList(patterns); getPatterns PC:45, getPatternsCount PC:52
  const catalog = new PatternsCatalog(pageArray(page, [hatchs, crossHatch]));
  assert.equal(catalog.getPatternsCount(), 2);
  assert.deepEqual(plain(catalog.getPatterns()), [hatchs, crossHatch]);
});

test('PatternsCatalog.getPattern(int) returns the pattern at that index', () => {
  // PC:59-61: this.patterns.get(index)
  const catalog = new PatternsCatalog(pageArray(page, [hatchs, crossHatch]));
  assert.equal(catalog.getPattern(0), hatchs);
  assert.equal(catalog.getPattern(1), crossHatch);
});

test('PatternsCatalog.getPattern(String) returns the pattern with that name and throws for an unknown one', () => {
  // PC:67-74: the first pattern whose name equals name, else IllegalArgumentException("No pattern with name " + name)
  const catalog = new PatternsCatalog(pageArray(page, [hatchs, crossHatch]));
  assert.equal(catalog.getPattern('crossHatch'), crossHatch);
  assert.equal(catalog.getPattern('hatchUp'), hatchs);
  assert.throws(() => catalog.getPattern('unknown'),
    (e) => e instanceof IllegalArgumentException && e.message === 'No pattern with name unknown');
});

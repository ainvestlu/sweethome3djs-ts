// Unit tests of the core's PatternsCatalog constructor and getPattern overloads (sh3djs/src/core/model/PatternsCatalog.ts).
// Expected values: PatternsCatalog.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/PatternsCatalog.java`), cited PC:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore, pageArray, plain } from '../../support/core.mjs';

const page = loadCore();
const { PatternsCatalog, CatalogTexture, URLContent, IllegalArgumentException } = page;
const PageTypeError = vm.runInContext('TypeError', page); // the page's TypeError (its own realm)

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

test('PatternsCatalog.getPattern((String) null) throws as Java does: a NullPointerException once a pattern is reached (PC:67-74) (defect 27)', () => {
  // PC:69 name.equals(pattern.getName()) dereferences the null name at the first pattern: NullPointerException, a TypeError here;
  // without any pattern the loop never runs and PC:73 throws IllegalArgumentException("No pattern with name null") (OpenJDK 21)
  const catalog = new PatternsCatalog(pageArray(page, [hatchs, crossHatch]));
  assert.throws(() => catalog.getPattern(null), (e) => e instanceof PageTypeError);
  const empty = new PatternsCatalog(pageArray(page, []));
  assert.throws(() => empty.getPattern(null),
    (e) => e instanceof IllegalArgumentException && e.message === 'No pattern with name null');
});

test('PatternsCatalog.getPattern(int) throws IndexOutOfBoundsException for an index out of range (PC:59-61) (defect 29)', () => {
  // PC:60 this.patterns.get(index): java.util.ArrayList.get, "Index 2 out of bounds for length 2" (OpenJDK 21)
  const catalog = new PatternsCatalog(pageArray(page, [hatchs, crossHatch]));
  const outOfBounds = (message) => (e) => e.message === message && e.__classes.includes('java.lang.IndexOutOfBoundsException');
  assert.throws(() => catalog.getPattern(2), outOfBounds('Index 2 out of bounds for length 2'));
  assert.throws(() => catalog.getPattern(-1), outOfBounds('Index -1 out of bounds for length 2'));
});

test('PatternsCatalog(null) throws, as Java copies the list (PC:37-39)', () => {
  // PC:38 new ArrayList<TextureImage>(patterns): a null list throws a NullPointerException in Java (OpenJDK 21), a TypeError here
  assert.throws(() => new PatternsCatalog(null), (e) => e instanceof PageTypeError);
});

test('PatternsCatalog keeps its own copy of the list it is given (PC:38)', () => {
  const patterns = pageArray(page, [hatchs]);
  const catalog = new PatternsCatalog(patterns);
  patterns.push(crossHatch);
  assert.equal(catalog.getPatternsCount(), 1);
  assert.equal(catalog.getPattern('hatchUp'), hatchs);
});

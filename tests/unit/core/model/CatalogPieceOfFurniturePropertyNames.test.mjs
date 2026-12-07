// Unit test of CatalogPieceOfFurniture.getPropertyNames (viewcontroller wave, plan 3, Task 6 fix round 3): the names in the order of Java's map, which is an empty map, a
// singleton map, or new HashMap(properties) then putAll(contents) (CPF:817-832), not the order of the puts.
// Expected values: tests/unit/fixtures/catalog-piece/property-names.txt, printed by OpenJDK 21 on the bb90e71 piece (its # lines are the program): 600 seeded pairs of maps, then 80 pairs for which putAll's doubling decides the order.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadCore, pageArray, pageObject, plain } from '../../support/core.mjs';

const page = loadCore();
const { CatalogPieceOfFurniture, URLContent } = page;
const lines = fs.readFileSync(new URL('../../fixtures/catalog-piece/property-names.txt', import.meta.url), 'utf8').split('\n').filter((line) => line.startsWith('p'));
const content = new URLContent('file:/x');
const key = (text) => (text === '<empty>' ? '' : text);
const words = (text) => text.split(' ').filter((word) => word !== '').map(key);

const piece = (n, properties, contents) => new CatalogPieceOfFurniture('id', 'Name', null, null, null, pageArray(page, []), null, null, content, null, content, 1, 1, 1,
  0, 1, true, false, null, null, null, 0, null, null, true, true, true, true, null, null, null,
  properties == null ? null : pageObject(page, Object.fromEntries(properties.map((name) => [name, 'v']))),
  contents == null ? null : pageObject(page, Object.fromEntries(contents.map((name) => [name, content]))), 0, 0, 1, true, false);

/** The pairs of a line: the properties and contents it gave, and the names Java listed. */
const parse = (line) => {
  const [maps, names] = line.split(' =>');
  const [properties, contents] = maps.split(' | ');
  return { properties: words(properties.slice(1)), contents: words(contents.slice(1)), names: words(names) };
};

test('getPropertyNames lists the names in the order of Java\'s map for 600 pairs of properties and contents (CPF:817-832, HashMap(Map), putAll)', () => {
  assert.equal(lines.length, 680);
  lines.slice(0, 600).forEach((line, n) => {
    const { properties, contents, names } = parse(line);
    // a map that is null in the program (the pairs 4 mod 5 for the properties, 6 mod 7 for the contents) is given as null
    assert.deepEqual(plain(piece(n, n % 5 === 4 ? null : properties, n % 7 === 6 ? null : contents).getPropertyNames().toArray()), names, line);
  });
});

test('getPropertyNames lists the names of 80 pairs for which putAll doubles the table before the puts, which decides the order (CPF:817-832, HashMap.putAll; item 68 (c))', () => {
  const { JavaHashMapKeys } = page;
  lines.slice(600).forEach((line) => {
    const { properties, contents, names } = parse(line);
    assert.deepEqual(plain(piece(0, properties, contents).getPropertyNames().toArray()), names, line);
    // the pair is a witness: the keys put one at a time into the copy of the properties, with no doubling first, come out in another order
    const oneByOne = new JavaHashMapKeys(properties);
    contents.forEach((name) => oneByOne.put(name));
    assert.notDeepEqual(plain(oneByOne.order()), names, line);
  });
});

test('a clone lists the names of its original, as Object.clone shares the map (CPF:1361-1368)', () => {
  const piece = new CatalogPieceOfFurniture('id', 'Name', null, null, null, pageArray(page, []), null, null, content, null, content, 1, 1, 1,
    0, 1, true, false, null, null, null, 0, null, null, true, true, true, true, null, null, null, pageObject(page, { b: 'v', a: 'v' }), null, 0, 0, 1, true, false);
  const clone = piece.clone();
  assert.deepEqual(plain(clone.getPropertyNames().toArray()), ['a', 'b']);
  assert.equal(clone.getPropertyNames(), piece.getPropertyNames());
});

// Unit tests of the core's HomeLight constructors (sh3djs/src/core/model/HomeLight.ts).
// Expected values: HomeLight.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/HomeLight.java`), cited HL:<line>,
// and HomePieceOfFurniture.java, cited HPF:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray, plain } from '../../support/core.mjs';

const page = loadCore();
const { HomeLight, CatalogLight, LightSource, URLContent } = page;

const icon = new URLContent('test://icon.png');
const model = new URLContent('test://lamp.obj');
const source = new LightSource(0.25, 0.5, 0.75, 0xFFFFFF, 10);

// the 29-argument catalog light (CatalogLight.java:355-367), with light sources and no property
const catalogLight = () => new CatalogLight('lamp-1', 'Lamp', 'A lamp', null, pageArray(page, []), null, null, icon, null, model,
  20, 21, 60, 5, 1, true, pageArray(page, [source]), null, null, false, null, 'eTeks', true, true, true, true, null, null, null);

function homeLightWithProperties() {
  const light = new HomeLight(catalogLight());
  light.setProperty('a', '1');
  light.setProperty('b', '2');
  return light;
}

/** HL:87-89: the light sources and the material names of the light, a power of 0.5. */
function assertLight(light) {
  assert.equal(light.getName(), 'Lamp'); // HPF:411
  assert.deepEqual([light.getWidth(), light.getDepth(), light.getHeight(), light.getElevation()], [20, 21, 60, 5]);
  assert.deepEqual(plain(light.getLightSources()), [source]); // HL:87
  assert.deepEqual(plain(light.getLightSourceMaterialNames()), []); // HL:88
  assert.equal(light.getPower(), 0.5); // HL:89
}

test('HomeLight(Light) copies the light and no property', () => {
  // HL:49-51: this(light, EMPTY_PROPERTY_ARRAY) -> HL:61-63 createId("light") -> HL:85-90
  const light = new HomeLight(homeLightWithProperties());
  assert.match(light.getId(), /^light-/);
  assert.deepEqual(plain(light.getPropertyNames()), []);
  assertLight(new HomeLight(catalogLight()));
});

test('HomeLight(Light, String[]) copies the named properties', () => {
  // HL:61-63 -> HL:85-90
  const light = new HomeLight(homeLightWithProperties(), pageArray(page, ['a']));
  assert.match(light.getId(), /^light-/);
  assertLight(light);
  assert.deepEqual(plain(light.getPropertyNames()), ['a']);
  assert.equal(light.getProperty('a'), '1');
});

test('HomeLight(String, Light) keeps the id and copies no property', () => {
  // HL:72-74: this(id, light, EMPTY_PROPERTY_ARRAY)
  const light = new HomeLight('light-1', homeLightWithProperties());
  assert.equal(light.getId(), 'light-1');
  assert.deepEqual(plain(light.getPropertyNames()), []);
  assertLight(new HomeLight('light-2', catalogLight()));
});

test('HomeLight(String, Light, String[]) keeps the id and copies the named properties', () => {
  // HL:85-90
  const light = new HomeLight('light-1', homeLightWithProperties(), pageArray(page, ['b']));
  assert.equal(light.getId(), 'light-1');
  assertLight(light);
  assert.deepEqual(plain(light.getPropertyNames()), ['b']);
});

// Unit tests of the core's HomeLight constructors (sh3djs/src/core/model/HomeLight.ts).
// Expected values: HomeLight.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/HomeLight.java`), cited HL:<line>,
// and HomePieceOfFurniture.java, cited HPF:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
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
  assert.deepEqual(plain(light.getPropertyNames().toArray()), []);
  assertLight(new HomeLight(catalogLight()));
});

test('HomeLight(Light, String[]) copies the named properties', () => {
  // HL:61-63 -> HL:85-90
  const light = new HomeLight(homeLightWithProperties(), pageArray(page, ['a']));
  assert.match(light.getId(), /^light-/);
  assertLight(light);
  assert.deepEqual(plain(light.getPropertyNames().toArray()), ['a']);
  assert.equal(light.getProperty('a'), '1');
});

test('HomeLight(String, Light) keeps the id and copies no property', () => {
  // HL:72-74: this(id, light, EMPTY_PROPERTY_ARRAY)
  const light = new HomeLight('light-1', homeLightWithProperties());
  assert.equal(light.getId(), 'light-1');
  assert.deepEqual(plain(light.getPropertyNames().toArray()), []);
  assertLight(new HomeLight('light-2', catalogLight()));
});

test('HomeLight(String, Light, String[]) keeps the id and copies the named properties', () => {
  // HL:85-90
  const light = new HomeLight('light-1', homeLightWithProperties(), pageArray(page, ['b']));
  assert.equal(light.getId(), 'light-1');
  assertLight(light);
  assert.deepEqual(plain(light.getPropertyNames().toArray()), ['b']);
});

// Stage 1 (plan 4, Task 5): the setters, the copies and the clone. The page's own TypeError for Java's NullPointerException
// (docs/TESTING.md, "Java exceptions in the core").
const PageTypeError = vm.runInContext('TypeError', page);

/** The [name, oldValue, newValue] of each event a piece fires. */
function eventsOf(piece) {
  const events = [];
  piece.addPropertyChangeListener((event) => events.push([event.getPropertyName(), event.getOldValue(), event.getNewValue()]));
  return events;
}

test('each HomeLight constructor of a null light throws the NullPointerException of HPF:411', () => {
  // HL:85-86 -> HPF:411: piece.getName() on a null piece, whichever shape was called (HL:49-51, 61-63, 72-74)
  assert.throws(() => new HomeLight('light-1', null, pageArray(page, [])), PageTypeError);
  assert.throws(() => new HomeLight('light-1', null), PageTypeError);
  assert.throws(() => new HomeLight(null), PageTypeError);
  assert.throws(() => new HomeLight(null, pageArray(page, [])), PageTypeError);
});

test('HomeLight.getLightSources returns a copy of a non-empty array and the empty array itself (HL:110-116)', () => {
  const light = new HomeLight(catalogLight());
  const sources = light.getLightSources();
  assert.notEqual(sources, light.getLightSources()); // HL:114: clone()
  sources[0] = null;
  assert.equal(light.getLightSources()[0], source); // the copy changed, not the light
  const empty = pageArray(page, []);
  light.setLightSources(empty);
  assert.equal(light.getLightSources(), empty); // HL:111-112 and HL:129-130: the empty array is kept and returned as it is
});

test('HomeLight.setLightSources fires LIGHT_SOURCES with the old copy and the new array, once per different array (HL:124-134)', () => {
  const light = new HomeLight(catalogLight());
  const events = eventsOf(light);
  light.setLightSources(pageArray(page, [source])); // HL:125: Arrays.equals, the same LightSource (no equals of its own: identity)
  assert.deepEqual(events, []);
  const other = new LightSource(0.5, 0.5, 0.5, 0xFF0000, 5);
  const sources = pageArray(page, [other]);
  light.setLightSources(sources);
  assert.equal(events.length, 1);
  assert.equal(events[0][0], 'LIGHT_SOURCES');
  assert.deepEqual(plain(events[0][1]), [source]); // HL:126-128: a clone of the old array
  assert.equal(events[0][2], sources); // HL:132: the array given
  sources[0] = source;
  assert.equal(light.getLightSources()[0], other); // HL:131: the light keeps a clone of it
  // an equal array of the same source is no change; from an empty array, the old value is that array (HL:126-127)
  light.setLightSources(pageArray(page, [other]));
  assert.equal(events.length, 1);
  const empty = pageArray(page, []);
  light.setLightSources(empty);
  light.setLightSources(pageArray(page, [other]));
  assert.equal(events.length, 3);
  assert.equal(events[2][1], empty);
});

test('HomeLight.setLightSourceMaterialNames fires LIGHT_SOURCE_MATERIAL_NAMES once per different array, keeping a copy (HL:141-165)', () => {
  const light = new HomeLight(catalogLight());
  const events = eventsOf(light);
  const initial = light.getLightSourceMaterialNames(); // HL:142-143: the empty array of the catalog light itself
  light.setLightSourceMaterialNames(pageArray(page, [])); // HL:156: Arrays.equals of two empty arrays
  assert.deepEqual(events, []);
  const names = pageArray(page, ['bulb', 'shade']);
  light.setLightSourceMaterialNames(names);
  assert.deepEqual(events.map(([name, oldValue, newValue]) => [name, plain(oldValue), newValue]),
    [['LIGHT_SOURCE_MATERIAL_NAMES', [], names]]);
  assert.equal(events[0][1], initial); // HL:157-158: the old empty array as it was
  names[0] = 'changed';
  assert.deepEqual(plain(light.getLightSourceMaterialNames()), ['bulb', 'shade']); // HL:162: a clone was kept
  assert.notEqual(light.getLightSourceMaterialNames(), light.getLightSourceMaterialNames()); // HL:145: a copy each time
  light.setLightSourceMaterialNames(pageArray(page, ['bulb', 'shade'])); // equal strings: no event
  assert.equal(events.length, 1);
  light.setLightSourceMaterialNames(pageArray(page, ['bulb']));
  assert.equal(events.length, 2);
  assert.deepEqual(plain(events[1][1]), ['bulb', 'shade']); // HL:159: a clone of the old non-empty array
});

test('HomeLight.setPower fires POWER only for a new power (HL:181-187)', () => {
  const light = new HomeLight(catalogLight());
  const events = eventsOf(light);
  light.setPower(0.5);
  assert.deepEqual(events, []);
  light.setPower(0.75);
  assert.deepEqual(events, [['POWER', 0.5, 0.75]]);
  assert.equal(light.getPower(), 0.75);
});

test('HomeLight.clone is a HomeLight with the same light fields, outside any level (HL:193-195, HPF clone)', () => {
  const light = new HomeLight(catalogLight());
  light.setPower(0.25);
  light.setLightSourceMaterialNames(pageArray(page, ['bulb']));
  light.setLevel(new page.Level('level', 0, 12, 250));
  const clone = light.clone();
  assert.ok(clone instanceof HomeLight);
  assert.equal(clone.getPower(), 0.25);
  assert.deepEqual(plain(clone.getLightSources()), [source]);
  assert.deepEqual(plain(clone.getLightSourceMaterialNames()), ['bulb']);
  assert.equal(clone.getLevel(), null); // HPF clone: clone.level = null
  assert.equal(clone.getId(), light.getId()); // HomeObject.clone keeps the id
  clone.setPower(1);
  assert.equal(light.getPower(), 0.25);
});

// A Light whose arrays are null: a subclass of CatalogLight is a Java-legal Light (HL:85-88 read them through the interface)
class NullArraysLight extends CatalogLight {
  getLightSources() { return null; }
  getLightSourceMaterialNames() { return null; }
}
const nullArraysLight = () => new NullArraysLight('lamp-1', 'Lamp', 'A lamp', null, pageArray(page, []), null, null, icon, null, model,
  20, 21, 60, 5, 1, true, pageArray(page, [source]), null, null, false, null, 'eTeks', true, true, true, true, null, null, null);

test('HomeLight.setLightSources compares with Arrays.equals: null to null is no change, a null array throws Java\'s NullPointerException (HL:124-134)', () => {
  const light = new HomeLight(nullArraysLight());
  const events = eventsOf(light);
  light.setLightSources(null); // HL:125: Arrays.equals(null, null) is true
  assert.deepEqual(events, []);
  assert.throws(() => light.getLightSources(), PageTypeError); // HL:111: this.lightSources.length
  assert.throws(() => light.setLightSources(pageArray(page, [source])), PageTypeError); // HL:126: this.lightSources.length
  assert.throws(() => new HomeLight(catalogLight()).setLightSources(null), PageTypeError); // HL:129: lightSources.length
  assert.deepEqual(events, []);
});

test('HomeLight.setLightSourceMaterialNames compares with Arrays.equals: null to null is no change, a null array throws Java\'s NullPointerException (HL:155-165)', () => {
  const light = new HomeLight(nullArraysLight());
  const events = eventsOf(light);
  light.setLightSourceMaterialNames(null); // HL:156
  assert.deepEqual(events, []);
  assert.throws(() => light.getLightSourceMaterialNames(), PageTypeError); // HL:142
  assert.throws(() => light.setLightSourceMaterialNames(pageArray(page, ['bulb'])), PageTypeError); // HL:157
  assert.throws(() => new HomeLight(catalogLight()).setLightSourceMaterialNames(null), PageTypeError); // HL:160
  assert.deepEqual(events, []);
});

test('HomeLight.setLightSourceMaterialNames fires for an array of other names, and keeps an empty array as it is (HL:155-165)', () => {
  const light = new HomeLight(catalogLight());
  light.setLightSourceMaterialNames(pageArray(page, ['bulb']));
  const events = eventsOf(light);
  light.setLightSourceMaterialNames(pageArray(page, ['lamp'])); // HL:156: String.equals of the elements
  assert.deepEqual(events.map(([name, oldValue, newValue]) => [name, plain(oldValue), plain(newValue)]),
    [['LIGHT_SOURCE_MATERIAL_NAMES', ['bulb'], ['lamp']]]);
  const empty = pageArray(page, []);
  light.setLightSourceMaterialNames(empty);
  assert.equal(light.getLightSourceMaterialNames(), empty); // HL:160-161: an empty array is kept as it is
});

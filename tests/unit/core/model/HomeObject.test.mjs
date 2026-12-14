// Unit tests of the core's HomeObject (sh3djs/src/core/model/HomeObject.ts): constructors, property change listeners, properties,
// duplicate and clone. Expected values: HomeObject.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/HomeObject.java`), cited HO:<line>. HomeObject is abstract: the tests use a
// subclass written here for the constructors and Label (Label.java: text, x, y) for everything else.
// The two listener methods are upstream's replacements (@Replace) in its JS edition, tested as written, citing the adapter
// (`git show bb90e71:sh3djs/tools/JSweet/src/com/eteks/sweethome3d/jsweet/SweetHome3DJSweetAdapter.java`), AD:<line>; they hand the
// listener to the page's PropertyChangeSupport (sh3djs/src/bridges/PropertyChangeSupport.ts), the bridge of java.beans.PropertyChangeSupport (OpenJDK).
// The values marked "printed by OpenJDK 21" were checked by running HomeObject.java of bb90e71 (Ruling L).
// Review Focus 1 builds each subclass with its shortest Java constructor, citing its createId line: Wall.java WL:, Room.java RM:,
// Polyline.java PL:, DimensionLine.java DL:, Label.java LB:, Compass.java CP:, Camera.java CM:, ObserverCamera.java OC:, Level.java LV:,
// HomeEnvironment.java HE:, HomePieceOfFurniture.java HPF:, HomeDoorOrWindow.java HDW:, HomeLight.java HL:,
// HomeFurnitureGroup.java HG:, HomeShelfUnit.java HSU:.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray, plain } from '../../support/core.mjs';

const page = loadCore();
const { HomeObject, Label, URLContent, IllegalArgumentError } = page;
const UUID_SUFFIX = /-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

class TestObject extends HomeObject {
  constructor(id) {
    if (id === undefined) { super(); } else { super(id); }
  }
}

const label = () => new Label('l-1', 'text', 1, 2);

test('HomeObject() makes an id with the prefix "object"', () => {
  // HO:53-55: this(createId("object")); HO:61-63: prefix + "-" + UUID
  const object = new TestObject();
  assert.match(object.getId(), /^object-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
  assert.notEqual(new TestObject().getId(), object.getId());
});

test('HomeObject(String) keeps the id and refuses a null one', () => {
  // HO:69-74: id == null throws IllegalArgumentException("ID must exist"), else this.id = id; HO:171 getId
  assert.equal(new TestObject('my-id').getId(), 'my-id');
  assert.throws(() => new TestObject(null), (e) => e instanceof IllegalArgumentError && e.message === 'ID must exist');
});

test('addPropertyChangeListener(listener) hears every property and removePropertyChangeListener(listener) stops it', () => {
  // HO:111-117 adds to the lazily made support; HO:123-130 removes (and drops the support when no listener is left); HO:160-164 fires
  const object = label();
  const events = [];
  const listener = (event) => events.push([event.getPropertyName(), event.getOldValue(), event.getNewValue()]);
  object.addPropertyChangeListener(listener);
  object.setX(5);
  object.setText('other');
  assert.deepEqual(events, [['X', 1, 5], ['TEXT', 'text', 'other']]);
  object.removePropertyChangeListener(listener);
  object.setX(6);
  assert.equal(events.length, 2);
});

test('addPropertyChangeListener(name, listener) hears only that property and removePropertyChangeListener(name, listener) stops it', () => {
  // HO:138-144 adds for one name; HO:150-154 removes it
  const object = label();
  const events = [];
  const listener = (event) => events.push([event.getPropertyName(), event.getNewValue()]);
  object.addPropertyChangeListener('X', listener);
  object.setX(5);
  object.setY(7);
  assert.deepEqual(events, [['X', 5]]);
  object.removePropertyChangeListener('X', listener);
  object.setX(8);
  assert.deepEqual(events, [['X', 5]]);
});

test('setProperty(String, String) stores a text, which getProperty returns', () => {
  // HO:221-223 -> HO:235-273; getProperty HO:179-187 returns a String value only
  const object = label();
  assert.equal(object.getProperty('color'), null);
  object.setProperty('color', 'red');
  assert.equal(object.getProperty('color'), 'red');
  assert.equal(object.isContentProperty('color'), false); // HO:208-211
  assert.deepEqual(plain(object.getPropertyNames().toArray()), ['color']); // HO:279-285
  // a second name and a replaced value
  object.setProperty('size', 'big');
  object.setProperty('color', 'blue');
  assert.equal(object.getProperty('color'), 'blue');
  assert.deepEqual(plain(object.getPropertyNames().toArray()).sort(), ['color', 'size']);
  // HO:244-256: null removes it
  object.setProperty('size', null);
  assert.equal(object.getProperty('size'), null);
  assert.deepEqual(plain(object.getPropertyNames().toArray()), ['color']);
});

test('setProperty(String, String) fires a change with the old and new values', () => {
  // HO:255, 271: firePropertyChange(name, oldValue, value)
  const object = label();
  const events = [];
  object.addPropertyChangeListener('color', (event) => events.push([event.getOldValue(), event.getNewValue()]));
  object.setProperty('color', 'red');
  object.setProperty('color', 'blue');
  object.setProperty('color', null);
  assert.deepEqual(events, [[null, 'red'], ['red', 'blue'], ['blue', null]]);
});

test('setProperty(String, Object) takes a Content, which getContentProperty returns', () => {
  // HO:235-273: a String or a Content is accepted; HO:194-201 getContentProperty returns a Content value only
  const object = label();
  const content = new URLContent('test://data.bin');
  object.setProperty('data', content);
  assert.equal(object.getContentProperty('data'), content);
  assert.equal(object.isContentProperty('data'), true);
  assert.equal(object.getProperty('data'), null); // not a String
  object.setProperty('text', 'a text');
  assert.equal(object.getContentProperty('text'), null); // not a Content
  // the Object shape also takes a text when called directly
  object.setProperty('direct', 'value');
  assert.equal(object.getProperty('direct'), 'value');
});

test('setProperty(String, Object) refuses a value that is neither a String nor a Content', () => {
  // HO:236-240: IllegalArgumentException("Property value can be only a string or a content, not an instance of " + class)
  const object = label();
  assert.throws(() => object.setProperty('number', 42), (e) => e instanceof IllegalArgumentError);
  assert.throws(() => object.setProperty('object', {}), (e) => e instanceof IllegalArgumentError);
  assert.equal(object.getProperty('number'), null);
});

test('duplicate() is a copy with a new id with the same prefix', () => {
  // HO:291-306: clone, then id = createId(letters at the start of the id)
  const original = new Label('label-fixed', 'text', 1, 2);
  original.setProperty('k', 'v');
  const copy = original.duplicate();
  assert.notEqual(copy, original);
  assert.match(copy.getId(), /^label-[0-9a-f]{8}-/);
  assert.notEqual(copy.getId(), original.getId());
  assert.equal(copy.getText(), 'text');
  assert.equal(copy.getProperty('k'), 'v');
});

test('clone() is a copy with the same id, its own properties and no listeners', () => {
  // HO:313-326: super.clone(), the properties copied, propertyChangeSupport = null
  const original = new Label('label-fixed', 'text', 1, 2);
  original.setProperty('k', 'v');
  const events = [];
  original.addPropertyChangeListener('X', (event) => events.push(event.getNewValue()));
  const copy = original.clone();
  assert.notEqual(copy, original);
  assert.equal(copy.getId(), 'label-fixed');
  assert.equal(copy.getProperty('k'), 'v');
  copy.setX(9); // the copy has no listener (HO:321)
  assert.deepEqual(events, []);
  copy.setProperty('k', 'changed');
  assert.equal(original.getProperty('k'), 'v'); // HO:316-320: its own copy of the properties
  original.setX(3);
  assert.deepEqual(events, [3]);
});

test('clone() shares nothing with the original afterwards: a field the original gets later is not read by the clone (P4-D) (defect 105)', () => {
  // HO:313-326: super.clone(), Object.clone, copies the fields into a new object of the same class, which shares nothing with
  // the original afterwards
  const original = label();
  const copy = original.clone();
  assert.equal(Object.getPrototypeOf(copy), Label.prototype); // an object of the original's class, not one made from the original
  assert.ok(copy instanceof Label);
  original.laterField = 'set after the clone';
  assert.equal(copy.laterField, undefined);
  assert.equal('laterField' in copy, false);
  // the copied fields and the methods are the copy's own and its class's
  assert.deepEqual(Object.keys(copy).sort(), Object.keys(original).filter((key) => key !== 'laterField').sort());
  assert.equal(copy.getText(), 'text');
});

test('getProperty, getContentProperty and isContentProperty of a name not set, while another one is, answer null and false', () => {
  // HO:180-186, 195-201, 209-210: properties.get(name) is null for a missing name
  const object = label();
  object.setProperty('color', 'red');
  assert.equal(object.getProperty('size'), null);
  assert.equal(object.getContentProperty('size'), null);
  assert.equal(object.isContentProperty('size'), false);
  object.setProperty('data', new URLContent('test://data.bin'));
  assert.equal(object.getContentProperty('missing'), null);
  assert.equal(object.isContentProperty('missing'), false);
});

test('getProperty, getContentProperty, isContentProperty and getPropertyNames of an object without properties', () => {
  // HO:180, 195, 209: properties is null; HO:283: an empty set
  const object = label();
  assert.equal(object.getProperty('color'), null);
  assert.equal(object.getContentProperty('color'), null);
  assert.equal(object.isContentProperty('color'), false);
  assert.deepEqual(plain(object.getPropertyNames().toArray()), []);
});

test('a property may be named null, as a HashMap key may be (setProperty(String, String) and (String, Object))', () => {
  // HO:235-273 with name null: HashMap and singletonMap take a null key; HO:179-211 read it back (printed by OpenJDK 21)
  const object = label();
  object.setProperty(null, 'n');
  assert.equal(object.getProperty(null), 'n');
  assert.equal(object.isContentProperty(null), false);
  assert.equal(object.getContentProperty(null), null);
  const content = new URLContent('test://data.bin');
  object.setProperty(null, content);
  assert.equal(object.getContentProperty(null), content);
  assert.equal(object.isContentProperty(null), true);
  assert.equal(object.getProperty(null), null);
  object.setProperty(null, null); // HO:244-256: removed
  assert.equal(object.getContentProperty(null), null);
  assert.deepEqual(plain(object.getPropertyNames().toArray()), []);
});

test('setProperty keeps every property through the singleton map, the HashMap and back to none', () => {
  // HO:258-262: a first property, or the replaced value of the only one, makes a singleton map; HO:264-268: a second one a HashMap;
  // HO:247-250: removing the last one leaves no map
  const object = label();
  object.setProperty('a', '1');
  object.setProperty('a', '2'); // the only property replaced
  assert.equal(object.getProperty('a'), '2');
  object.setProperty('b', '3'); // a second property: HashMap
  object.setProperty('c', '4');
  object.setProperty('b', '5'); // replaced in the HashMap
  assert.deepEqual(plain(object.getPropertyNames().toArray()).sort(), ['a', 'b', 'c']);
  assert.deepEqual([object.getProperty('a'), object.getProperty('b'), object.getProperty('c')], ['2', '5', '4']);
  object.setProperty('a', null);
  object.setProperty('c', null);
  assert.deepEqual(plain(object.getPropertyNames().toArray()), ['b']);
  object.setProperty('b', null);
  assert.deepEqual(plain(object.getPropertyNames().toArray()), []);
  object.setProperty('d', '6'); // a new map after the last one went
  assert.deepEqual(plain(object.getPropertyNames().toArray()), ['d']);
});

test('setProperty(name, null) of a property not set changes nothing and fires nothing', () => {
  // HO:245: only an existing value is removed and notified
  const object = label();
  const events = [];
  object.addPropertyChangeListener((event) => events.push(event.getPropertyName()));
  object.setProperty('missing', null);
  object.setProperty('a', '1');
  object.setProperty('missing', null);
  assert.deepEqual(events, ['a']);
  assert.deepEqual(plain(object.getPropertyNames().toArray()), ['a']);
});

test('a listener object (propertyChange method) is told like a function, with or without a property name (Review Focus 3)', () => {
  // AD:705-713: the listener goes to PropertyChangeSupport, which calls a function or the propertyChange method of an object
  // (java.beans.PropertyChangeListener); AD:720-729 removes it
  const object = label();
  const all = [];
  const named = [];
  const listener = { propertyChange: (event) => all.push(event.getPropertyName()) };
  const xListener = { propertyChange: (event) => named.push(event.getNewValue()) };
  object.addPropertyChangeListener(listener);
  object.addPropertyChangeListener('X', xListener);
  object.setX(5);
  object.setProperty('k', 'v');
  assert.deepEqual(all, ['X', 'k']);
  assert.deepEqual(named, [5]);
  object.removePropertyChangeListener(listener);
  object.removePropertyChangeListener('X', xListener);
  object.setX(6);
  assert.deepEqual(all, ['X', 'k']);
  assert.deepEqual(named, [5]);
});

test('a listener added twice is told twice; removing a listener never added changes nothing (Review Focus 3)', () => {
  // java.beans.PropertyChangeSupport keeps each addition and ignores the removal of an unknown listener (printed by OpenJDK 21)
  const object = label();
  const events = [];
  const listener = (event) => events.push(event.getPropertyName());
  const other = (event) => events.push(`other ${event.getPropertyName()}`);
  object.removePropertyChangeListener(listener); // no support yet (AD:720)
  object.removePropertyChangeListener('X', listener);
  object.addPropertyChangeListener(listener);
  object.addPropertyChangeListener(listener);
  object.addPropertyChangeListener('X', other);
  object.addPropertyChangeListener('X', other);
  object.removePropertyChangeListener(other); // added with a name only: still told
  object.removePropertyChangeListener('Y', other);
  object.removePropertyChangeListener('X', listener); // added without a name only: still told
  object.setX(5);
  assert.deepEqual(events, ['X', 'X', 'other X', 'other X']);
});

test('a listener object added twice is told twice, and the support made again after the last listener went (Review Focus 3)', () => {
  // AD:705-713 makes the support on the fly; AD:726-728 drops it when no listener is left
  const object = label();
  const events = [];
  const listener = { propertyChange: (event) => events.push(event.getNewValue()) };
  object.addPropertyChangeListener('X', listener);
  object.removePropertyChangeListener('X', listener);
  object.setX(5);
  assert.deepEqual(events, []);
  object.addPropertyChangeListener('X', listener);
  object.addPropertyChangeListener('X', listener);
  object.setX(6);
  assert.deepEqual(events, [6, 6]);
});

test('a null listener is ignored, with or without a property name (Review Focus 4)', () => {
  // java.beans.PropertyChangeSupport.addPropertyChangeListener / removePropertyChangeListener return at once for a null listener
  const object = label();
  const events = [];
  object.addPropertyChangeListener(null);
  object.addPropertyChangeListener('X', null);
  object.setX(5); // nothing to tell, nothing thrown
  object.addPropertyChangeListener((event) => events.push(event.getNewValue()));
  object.removePropertyChangeListener(null);
  object.removePropertyChangeListener('X', null);
  object.setX(6);
  assert.deepEqual(events, [6]);
});

test('duplicate() keeps the letters a to z, in any case, at the start of the id as the prefix of the new id', () => {
  // HO:294-304: the prefix is the letters before the first character out of a-z (Character.toLowerCase); printed by OpenJDK 21:
  // label-fixed -> label-<uuid>, pieceOfFurniture-1 -> pieceOfFurniture-<uuid>, Wall2-x -> Wall-<uuid>, abc -> abc-<uuid>,
  // 123 -> -<uuid>, -x -> -<uuid>, élan-1 -> -<uuid>
  const prefixes = [['label-fixed', 'label'], ['pieceOfFurniture-1', 'pieceOfFurniture'], ['Wall2-x', 'Wall'], ['abc', 'abc'],
    ['123', ''], ['-x', ''], ['élan-1', '']];
  for (const [id, prefix] of prefixes) {
    const copy = new TestObject(id).duplicate();
    assert.ok(UUID_SUFFIX.test(copy.getId()), copy.getId());
    assert.equal(copy.getId().replace(UUID_SUFFIX, ''), prefix, id);
  }
});

test('clone() copies a map of several properties, which the original then changes alone', () => {
  // HO:316-320: a HashMap copy when there is more than one property (printed by OpenJDK 21: the clone keeps a=1, [a, b])
  const original = label();
  original.setProperty('a', '1');
  original.setProperty('b', '2');
  const copy = original.clone();
  original.setProperty('a', '3');
  original.setProperty('c', '4');
  assert.equal(copy.getProperty('a'), '1');
  assert.deepEqual(plain(copy.getPropertyNames().toArray()).sort(), ['a', 'b']);
  const empty = label().clone(); // HO:316: no properties, none copied
  assert.deepEqual(plain(empty.getPropertyNames().toArray()), []);
});

// Review Focus 1: each subclass of HomeObject, built with its shortest Java constructor, has an id made by HomeObject.createId with
// its own prefix (HO:61-63, prefix + "-" + UUID); duplicate() gives a new id with the same prefix and the same properties
// (HO:291-306), clone() the same id (HO:313-326). Each piece of furniture is made from a catalog piece of its kind.
const icon = new URLContent('test://icon.png');
const model = new URLContent('test://model.obj');
const {
  Wall, Room, Polyline, DimensionLine, Compass, Camera, ObserverCamera, Level, HomeEnvironment, HomePieceOfFurniture,
  HomeDoorOrWindow, HomeLight, HomeFurnitureGroup, HomeShelfUnit, CatalogPieceOfFurniture, CatalogDoorOrWindow, CatalogLight,
  CatalogShelfUnit, LightSource, BoxBounds, Sash,
} = page;
const catalogPiece = () => new CatalogPieceOfFurniture('Table', icon, model, 100, 80, 75, 0, true, null, null, null, 0, null, null,
  0, 0, 1, false);
const catalogWindow = () => new CatalogDoorOrWindow('Window', icon, model, 120, 15, 100, 90, true, 0.75, 0.125,
  pageArray(page, [new Sash(0.25, 0.5, 0.75, 0, Math.PI / 2)]), 0x336699, null, false, 2048, 'AInvest', 0.5, true);
const catalogLight = () => new CatalogLight('lamp-1', 'Lamp', 'A lamp', null, pageArray(page, []), null, null, icon, null, model,
  20, 21, 60, 5, 1, true, pageArray(page, [new LightSource(0.25, 0.5, 0.75, 0xFFFFFF, 10)]), null, null, false, null, 'eTeks', true,
  true, true, true, null, null, null);
const catalogShelf = () => new CatalogShelfUnit('shelf-1', 'Shelf', null, null, null, pageArray(page, []), null, null, icon, null,
  model, 80, 30, 180, 0, 1, pageArray(page, [30, 70]), pageArray(page, [new BoxBounds(0, 0, 0, 80, 30, 2)]), true, null, null, 0,
  null, null, true, true, true, true, null, null, null, null, null);
const points = () => pageArray(page, [[0, 0], [100, 0], [100, 100]]);

const SUBCLASSES = [
  ['Wall', 'wall', () => new Wall(0, 0, 100, 0, 10)], // WL:82-84 -> WL:91-93 -> WL:112-113
  ['Room', 'room', () => new Room(points())], // RM:80-81
  ['Polyline', 'polyline', () => new Polyline(points())], // PL:95-97 -> PL:121-126
  ['DimensionLine', 'dimensionLine', () => new DimensionLine(0, 0, 100, 0, 10)], // DL:65-67 -> DL:74-76
  ['Label', 'label', () => new Label('text', 1, 2)], // LB:54-55
  ['Compass', 'compass', () => new Compass(0, 0, 100)], // CP:71-72
  ['Camera', 'camera', () => new Camera(1, 2, 3, 0.5, 0.25, 1)], // CM:65-67 -> CM:81-83
  ['ObserverCamera', 'observerCamera', () => new ObserverCamera(1, 2, 3, 0.5, 0.25, 1)], // OC:54-55
  ['Level', 'level', () => new Level('Ground floor', 0, 12, 250)], // LV:55-56
  ['HomeEnvironment', 'environment', () => new HomeEnvironment()], // HE:85-86
  ['HomePieceOfFurniture', 'pieceOfFurniture', () => new HomePieceOfFurniture(catalogPiece())], // HPF:375-377 -> HPF:386-387
  ['HomeDoorOrWindow', 'doorOrWindow', () => new HomeDoorOrWindow(catalogWindow())], // HDW:58-60 -> HDW:69-70
  ['HomeLight', 'light', () => new HomeLight(catalogLight())], // HL:49-51 -> HL:61-62
  ['HomeFurnitureGroup', 'furnitureGroup',
    () => new HomeFurnitureGroup(pageArray(page, [new HomePieceOfFurniture(catalogPiece())]), 'Group')], // HG:65-68 -> HG:77-80 -> HG:89-92
  ['HomeShelfUnit', 'shelfUnit', () => new HomeShelfUnit(catalogShelf())], // HSU:46-48 -> HSU:57-58
];

for (const [name, prefix, build] of SUBCLASSES) {
  test(`${name}: its id has the prefix "${prefix}", duplicate() a new id with that prefix and clone() the same id (Review Focus 1)`, () => {
    const object = build();
    assert.ok(object instanceof page[name]);
    assert.equal(object.getId().replace(UUID_SUFFIX, ''), prefix);
    assert.ok(UUID_SUFFIX.test(object.getId()), object.getId());
    object.setProperty('k', 'v');
    object.setProperty('data', icon);
    const copy = object.duplicate();
    assert.ok(copy instanceof page[name]);
    assert.notEqual(copy, object);
    assert.notEqual(copy.getId(), object.getId());
    assert.equal(copy.getId().replace(UUID_SUFFIX, ''), prefix);
    assert.equal(copy.getProperty('k'), 'v');
    assert.equal(copy.getContentProperty('data'), icon);
    const clone = object.clone();
    assert.ok(clone instanceof page[name]);
    assert.notEqual(clone, object);
    assert.equal(clone.getId(), object.getId());
    assert.deepEqual(plain(clone.getPropertyNames().toArray()).sort(), ['data', 'k']);
    // each copy has its own properties (HO:316-320)
    object.setProperty('k', 'changed');
    assert.equal(copy.getProperty('k'), 'v');
    assert.equal(clone.getProperty('k'), 'v');
  });
}

test('a property named "null" is not the property named null, which a HashMap keeps apart (defect 32)', () => {
  // HO:179-187, 235-285 on a HashMap / singletonMap: get(null) reads the null key only. Printed by OpenJDK 21: after
  // setProperty("null", "v"), getProperty(null) is null; after setProperty(null, "n"), the names are ["null", null] (both in bucket 0, "null" put first: tests/unit/fixtures/home-object/property-names.txt agrees; this test said [null, "null"] before defect 438); removing "null"
  // leaves the property named null; the events are "null": null -> v, null: null -> n, "null": v -> null, null: n -> null
  const object = label();
  const events = [];
  object.addPropertyChangeListener((event) => events.push([event.getPropertyName(), event.getOldValue(), event.getNewValue()]));
  object.setProperty('null', 'v');
  assert.equal(object.getProperty(null), null);
  assert.equal(object.getProperty('null'), 'v');
  assert.deepEqual(plain(object.getPropertyNames().toArray()), ['null']);
  object.setProperty(null, 'n');
  assert.equal(object.getProperty(null), 'n');
  assert.equal(object.getProperty('null'), 'v');
  assert.deepEqual(plain(object.getPropertyNames().toArray()), ['null', null]); // HashMap: both in bucket 0, in the order of the puts
  object.setProperty('null', null);
  assert.equal(object.getProperty(null), 'n');
  assert.deepEqual(plain(object.getPropertyNames().toArray()), [null]);
  const clone = object.clone(); // HO:316-320: the null key copied
  object.setProperty(null, null);
  assert.deepEqual(plain(object.getPropertyNames().toArray()), []);
  assert.deepEqual(events, [['null', null, 'v'], [null, null, 'n'], ['null', 'v', null], [null, 'n', null]]);
  assert.equal(clone.getProperty(null), 'n');
  assert.deepEqual(plain(clone.getPropertyNames().toArray()), [null]);
});

test('a property may be named like a member of Object.prototype (defect 32)', () => {
  // HO:179-285 on a HashMap: every String is a key like any other. Printed by OpenJDK 21: nothing is set for toString, constructor,
  // hasOwnProperty, __proto__ or valueOf; after a = 1, toString = t, __proto__ = x the names are [__proto__, a, toString] with
  // those values, each event from null; removing constructor fires nothing, removing toString fires t -> null
  const object = label();
  const events = [];
  object.addPropertyChangeListener((event) => events.push([event.getPropertyName(), event.getOldValue(), event.getNewValue()]));
  for (const name of ['toString', 'constructor', 'hasOwnProperty', '__proto__', 'valueOf']) {
    assert.equal(object.getProperty(name), null, name);
    assert.equal(object.getContentProperty(name), null, name);
    assert.equal(object.isContentProperty(name), false, name);
  }
  object.setProperty('a', '1');
  object.setProperty('toString', 't');
  object.setProperty('__proto__', 'x');
  assert.deepEqual(plain(object.getPropertyNames().toArray()).sort(), ['__proto__', 'a', 'toString']);
  assert.deepEqual([object.getProperty('a'), object.getProperty('toString'), object.getProperty('__proto__')], ['1', 't', 'x']);
  assert.deepEqual(events, [['a', null, '1'], ['toString', null, 't'], ['__proto__', null, 'x']]);
  const clone = object.clone();
  assert.equal(clone.getProperty('__proto__'), 'x');
  assert.deepEqual(plain(clone.getPropertyNames().toArray()).sort(), ['__proto__', 'a', 'toString']);
  events.length = 0;
  object.setProperty('constructor', null);
  object.setProperty('toString', null);
  assert.deepEqual(events, [['toString', 't', null]]);
  assert.deepEqual(plain(object.getPropertyNames().toArray()).sort(), ['__proto__', 'a']);
  const content = new URLContent('test://data.bin');
  object.setProperty('constructor', content);
  assert.equal(object.getContentProperty('constructor'), content);
  assert.equal(object.isContentProperty('constructor'), true);
});

test('setProperty(String, Object) names the class of a refused value in its message (defect 34)', () => {
  // HO:236-240: "... not an instance of " + value.getClass(), Class.toString being "class " and the class name; printed by OpenJDK 21
  // for a HomeObject subclass: "... not an instance of class com.eteks.sweethome3d.model.Check$Obj". A class of the core is named by
  // its Java name (its __class), a number by its constructor, Number (java.lang.Number's simple name; Java would name the boxed
  // class). A plain object or one without a constructor has no Java class: only the exception and the "class " prefix are checked
  const message = 'Property value can be only a string or a content, not an instance of class ';
  const refused = (value, className) => assert.throws(() => label().setProperty('k', value),
    (e) => e instanceof IllegalArgumentError && e.message === message + className);
  refused(label(), 'com.eteks.sweethome3d.model.Label');
  refused(42, 'Number');
  for (const value of [{}, Object.create(null)]) {
    assert.throws(() => label().setProperty('k', value),
      (e) => e instanceof IllegalArgumentError && e.message.startsWith(message));
  }
});

test('a listener added twice and removed once is still told once, with or without a property name (Review Focus 3) (defect 33)', () => {
  // AD:705-729 hands the listener to PropertyChangeSupport, which removes one registration (OpenJDK); printed by OpenJDK 21: [X, other X]
  const object = label();
  const events = [];
  const listener = (event) => events.push(event.getPropertyName());
  const other = { propertyChange: (event) => events.push(`other ${event.getPropertyName()}`) };
  object.addPropertyChangeListener(listener);
  object.addPropertyChangeListener(listener);
  object.removePropertyChangeListener(listener);
  object.addPropertyChangeListener('X', other);
  object.addPropertyChangeListener('X', other);
  object.removePropertyChangeListener('X', other);
  object.setX(5);
  assert.deepEqual(events, ['X', 'other X']);
});

test('a null property name adds and removes no listener, and the empty name is a name (Review Focus 4) (defect 33)', () => {
  // AD:705-729 -> java.beans.PropertyChangeSupport, which ignores a null property name; printed by OpenJDK 21 with setProperty:
  // nothing for the null-named addition, the listener for every property kept after a null-named removal, "" told only for ""
  const object = label();
  const events = [];
  const listener = (event) => events.push(event.getPropertyName());
  const other = (event) => events.push(`other ${event.getPropertyName()}`);
  object.addPropertyChangeListener(null, listener);
  object.setProperty('k', '1');
  object.addPropertyChangeListener(listener);
  object.removePropertyChangeListener(null, listener);
  object.setProperty('k', '2');
  object.addPropertyChangeListener('', other);
  object.setProperty('k', '3');
  object.setProperty('', 'e');
  assert.deepEqual(events, ['k', 'k', '', 'other ']);
});

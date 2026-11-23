// Unit tests of the core's HomeObject (sh3djs/src/core/model/HomeObject.ts): constructors, property change listeners, properties,
// duplicate and clone. Expected values: HomeObject.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/HomeObject.java`), cited HO:<line>. HomeObject is abstract: the tests use a
// subclass written here for the constructors and Label (Label.java: text, x, y) for everything else.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, plain } from '../../support/core.mjs';

const page = loadCore();
const { HomeObject, Label, URLContent, IllegalArgumentException } = page;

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
  assert.throws(() => new TestObject(null), (e) => e instanceof IllegalArgumentException && e.message === 'ID must exist');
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
  assert.deepEqual(plain(object.getPropertyNames()), ['color']); // HO:279-285
  // a second name and a replaced value
  object.setProperty('size', 'big');
  object.setProperty('color', 'blue');
  assert.equal(object.getProperty('color'), 'blue');
  assert.deepEqual(plain(object.getPropertyNames()).sort(), ['color', 'size']);
  // HO:244-256: null removes it
  object.setProperty('size', null);
  assert.equal(object.getProperty('size'), null);
  assert.deepEqual(plain(object.getPropertyNames()), ['color']);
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
  object.setProperty$java_lang_String$java_lang_Object('direct', 'value');
  assert.equal(object.getProperty('direct'), 'value');
});

test('setProperty(String, Object) refuses a value that is neither a String nor a Content', () => {
  // HO:236-240: IllegalArgumentException("Property value can be only a string or a content, not an instance of " + class)
  const object = label();
  assert.throws(() => object.setProperty('number', 42), (e) => e instanceof IllegalArgumentException);
  assert.throws(() => object.setProperty$java_lang_String$java_lang_Object('object', {}), (e) => e instanceof IllegalArgumentException);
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

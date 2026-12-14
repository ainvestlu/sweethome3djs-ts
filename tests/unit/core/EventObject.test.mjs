// Unit tests of the java.util.EventObject and java.beans.PropertyChangeEvent bridges of the page, sh3djs/src/bridges/EventObject.ts and PropertyChangeEvent.ts ("Various
// classes of OpenJDK 8 translated to Javascript", hand-written, upstream's). Expected values: the OpenJDK 8 classes they adapt,
// java.util.EventObject(Object) (`if (source == null) throw new IllegalArgumentException("null source"); this.source = source;`)
// and java.beans.PropertyChangeEvent(Object, String, Object, Object) (`super(source); ...`), as upstream's core.js:26 said it translates them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const page = loadCore();
const { EventObject, PropertyChangeEvent, IllegalArgumentError } = page;
const refused = (e) => e instanceof IllegalArgumentError && e.message === 'null source';

test('EventObject keeps its source and refuses a null one (java.util.EventObject(Object): IllegalArgumentException "null source") (defect 18)', () => {
  const source = {};
  assert.equal(new EventObject(source).getSource(), source);
  assert.throws(() => new EventObject(null), refused);
  // JavaScript's missing argument is Java's null: `source == null`
  assert.throws(() => new EventObject(), refused);
});

test('EventObject refuses an undefined source as a null one: a JS undefined has no Java counterpart, and the core treats it as null (item 16)', () => {
  // java.util.EventObject(Object): `if (source == null) throw new IllegalArgumentException("null source")`, printed by OpenJDK 21 for
  // new EventObject(null). The core reads undefined as Java's null everywhere (`== null`), the bridge too: kept, not a defect.
  assert.throws(() => new EventObject(undefined), refused);
  assert.throws(() => new PropertyChangeEvent(undefined, 'name', 1, 2), refused);
});

test('PropertyChangeEvent refuses a null source (java.beans.PropertyChangeEvent: super(source)) (defect 18)', () => {
  const source = {};
  const event = new PropertyChangeEvent(source, 'name', 1, 2);
  assert.deepEqual([event.getSource(), event.getPropertyName(), event.getOldValue(), event.getNewValue()], [source, 'name', 1, 2]);
  assert.throws(() => new PropertyChangeEvent(null, 'name', 1, 2), refused);
});

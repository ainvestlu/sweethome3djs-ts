// Unit tests of the java.beans.PropertyChangeSupport bridge of the page, sh3djs/src/core.js ("Various classes of OpenJDK 8 translated
// to Javascript", hand-written, upstream's): its listener registry. Expected values: the OpenJDK class it adapts,
// java.beans.PropertyChangeSupport: addPropertyChangeListener(String, listener) and removePropertyChangeListener(String, listener)
// return at once when the property name or the listener is null (`if (listener == null || propertyName == null) return;`), a name
// is any other string, the empty one included, and a removal takes away one registration of the listener (ChangeListenerMap.remove
// removes the first equal element of the name's array, then breaks), so a listener added twice is told once after one removal.
// Each scenario below was printed by OpenJDK 21 (Ruling L).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const page = loadCore();
const { PropertyChangeSupport } = page;

function recorder() {
  const events = [];
  return { events, listener: (event) => events.push(event.getPropertyName()) };
}

test('a listener added twice and removed once is still told once, with or without a property name (defect 33)', () => {
  const support = new PropertyChangeSupport({});
  const all = recorder();
  const named = recorder();
  support.addPropertyChangeListener(all.listener);
  support.addPropertyChangeListener(all.listener);
  support.addPropertyChangeListener('X', named.listener);
  support.addPropertyChangeListener('X', named.listener);
  support.removePropertyChangeListener(all.listener);
  support.removePropertyChangeListener('X', named.listener);
  support.firePropertyChange('X', 1, 2);
  assert.deepEqual(all.events, ['X']);
  assert.deepEqual(named.events, ['X']);
  assert.equal(support.getPropertyChangeListeners().length, 2);
  support.removePropertyChangeListener(all.listener);
  support.removePropertyChangeListener('X', named.listener);
  assert.equal(support.getPropertyChangeListeners().length, 0);
});

test('a listener object added twice and removed once is still told once (defect 33)', () => {
  const support = new PropertyChangeSupport({});
  const events = [];
  const listener = { propertyChange: (event) => events.push(event.getNewValue()) };
  support.addPropertyChangeListener('X', listener);
  support.addPropertyChangeListener('X', listener);
  support.removePropertyChangeListener('X', listener);
  support.firePropertyChange('X', 1, 2);
  assert.deepEqual(events, [2]);
});

test('a null property name adds no listener and removes none (defect 33)', () => {
  const support = new PropertyChangeSupport({});
  const { events, listener } = recorder();
  support.addPropertyChangeListener(null, listener);
  support.firePropertyChange('X', 1, 2);
  assert.deepEqual(events, []);
  assert.equal(support.getPropertyChangeListeners().length, 0);
  support.addPropertyChangeListener(listener);
  support.removePropertyChangeListener(null, listener); // ignored: the listener added for every property stays
  support.firePropertyChange('X', 2, 3);
  assert.deepEqual(events, ['X']);
});

test('the empty property name is a name like any other (defect 33)', () => {
  const support = new PropertyChangeSupport({});
  const { events, listener } = recorder();
  support.addPropertyChangeListener('', listener);
  support.firePropertyChange('X', 1, 2);
  assert.deepEqual(events, []);
  support.firePropertyChange('', 1, 2);
  assert.deepEqual(events, ['']);
  support.removePropertyChangeListener(listener); // added with a name: the removal without one leaves it
  support.firePropertyChange('', 2, 3);
  assert.deepEqual(events, ['', '']);
  support.removePropertyChangeListener('', listener);
  support.firePropertyChange('', 3, 4);
  assert.deepEqual(events, ['', '']);
});

// Defects 35, 36 and 37: java.beans.PropertyChangeSupport.firePropertyChange(String, Object, Object) and
// firePropertyChange(PropertyChangeEvent) (OpenJDK 21) fire `if (oldValue == null || newValue == null ||
// !oldValue.equals(newValue))`, read the listeners added with no property name (`common = this.map.get(null)`) and those added
// for the event's name (`named = name != null ? this.map.get(name) : null`) before telling any, then tell `common`, then `named`
// (`fire(common, event); fire(named, event);`). The int and boolean overloads box their values and call the Object one; in
// JavaScript they are the same call. The arrays `ChangeListenerMap.get` returns are the stored ones, never changed in place:
// `add` and `remove` store a new array, so the lists read before the event are the listeners told, whatever a listener adds or
// removes meanwhile (defect 37). Each value below was printed by OpenJDK 21 (Ruling L) running the same scenario.
function fires(oldValue, newValue) {
  const support = new PropertyChangeSupport({});
  const events = [];
  support.addPropertyChangeListener((event) => events.push([event.getOldValue(), event.getNewValue()]));
  support.firePropertyChange('X', oldValue, newValue);
  return events.length === 1;
}

test('two nulls fire, and a null with a value fires, as Java does (defect 35)', () => {
  assert.equal(fires(null, null), true); // OpenJDK 21: null,null fires
  assert.equal(fires(null, 'a'), true); // OpenJDK 21: null,a fires
  assert.equal(fires('a', null), true); // OpenJDK 21: a,null fires
  // undefined is JavaScript's other form of Java's null
  assert.equal(fires(undefined, null), true); // OpenJDK 21: null,null fires
  assert.equal(fires(undefined, undefined), true); // OpenJDK 21: null,null fires
});

test('objects compare with their equals method, else by identity (defect 35)', () => {
  const { URLContent } = page;
  // OpenJDK 21: two equal URLs (URLContent.equals compares them) are silent, two distinct Objects fire, the same Object is silent
  assert.equal(fires(new URLContent('http://x/a.png'), new URLContent('http://x/a.png')), false);
  assert.equal(fires(new URLContent('http://x/a.png'), new URLContent('http://x/b.png')), true);
  assert.equal(fires({}, {}), true);
  const same = {};
  assert.equal(fires(same, same), false);
  // OpenJDK 21: an object whose equals says true for another one is silent, false fires
  const equalTo = (value) => ({ value, equals: (other) => other != null && other.value === value });
  assert.equal(fires(equalTo('a'), equalTo('a')), false);
  assert.equal(fires(equalTo('a'), equalTo('b')), true);
  // OpenJDK 21: the old value's equals is asked (oldValue.equals(newValue)): Yes(old),No(new) silent, No(old),Yes(new) fires
  const yes = { equals: () => true };
  const no = { equals: () => false };
  assert.equal(fires(yes, no), false);
  assert.equal(fires(no, yes), true);
});

test('numbers compare as Float.equals and Double.equals, strings and booleans by value (defect 35)', () => {
  assert.equal(fires(NaN, NaN), false); // OpenJDK 21: Float NaN,NaN and Double NaN,NaN silent
  assert.equal(fires(0, -0), true); // OpenJDK 21: Float 0,-0 and Double 0,-0 fire
  assert.equal(fires(1.5, 1.5), false); // OpenJDK 21: Float 1.5,1.5 silent
  assert.equal(fires(1000, 1000), false); // OpenJDK 21: Integer 1000,1000 silent; firePropertyChange("X", 1, 1) silent
  assert.equal(fires(1, 2), true); // OpenJDK 21: firePropertyChange("X", 1, 2) fires
  assert.equal(fires(1, '1'), true); // OpenJDK 21: Integer 1,String "1" fires
  assert.equal(fires('a', 'a'), false); // OpenJDK 21: new String("a"),new String("a") silent
  assert.equal(fires(true, true), false); // OpenJDK 21: TRUE,TRUE silent; firePropertyChange("X", true, true) silent
  assert.equal(fires(true, false), true); // OpenJDK 21: TRUE,FALSE fires
});

test('the listeners added with no property name are told before those added for the name (defect 36)', () => {
  const support = new PropertyChangeSupport({});
  const order = [];
  support.addPropertyChangeListener('X', () => order.push('named'));
  support.addPropertyChangeListener(() => order.push('unnamed'));
  support.addPropertyChangeListener('X', () => order.push('named2'));
  support.addPropertyChangeListener(() => order.push('unnamed2'));
  support.firePropertyChange('X', 1, 2);
  assert.deepEqual(order, ['unnamed', 'unnamed2', 'named', 'named2']); // OpenJDK 21
  order.length = 0;
  support.firePropertyChange('Y', 1, 2);
  assert.deepEqual(order, ['unnamed', 'unnamed2']); // OpenJDK 21
  order.length = 0;
  support.firePropertyChange(null, 1, 2);
  assert.deepEqual(order, ['unnamed', 'unnamed2']); // OpenJDK 21
});

test('the listeners told are those registered when the event is fired (defect 37)', () => {
  const support = new PropertyChangeSupport({});
  const told = [];
  const second = () => told.push('second');
  const late = () => told.push('late');
  const first = () => {
    told.push('first');
    support.removePropertyChangeListener(first);
    support.removePropertyChangeListener(second);
    support.addPropertyChangeListener('X', late);
  };
  support.addPropertyChangeListener(first);
  support.addPropertyChangeListener(second);
  support.firePropertyChange('X', 1, 2);
  assert.deepEqual(told, ['first', 'second']); // OpenJDK 21: second removed and late added during the event, after both lists were read
  told.length = 0;
  support.firePropertyChange('X', 2, 3);
  assert.deepEqual(told, ['late']); // OpenJDK 21
});

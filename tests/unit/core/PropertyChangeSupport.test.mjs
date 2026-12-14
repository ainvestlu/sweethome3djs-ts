// Unit tests of the java.beans.PropertyChangeSupport bridge of the page, sh3djs/src/bridges/PropertyChangeSupport.ts ("Various classes of OpenJDK 8 translated
// to Javascript", hand-written, upstream's): its listener registry. Expected values: the OpenJDK class it adapts,
// java.beans.PropertyChangeSupport: addPropertyChangeListener(String, listener) and removePropertyChangeListener(String, listener)
// return at once when the property name or the listener is null (`if (listener == null || propertyName == null) return;`), a name
// is any other string, the empty one included, and a removal takes away one registration of the listener (ChangeListenerMap.remove
// removes the first equal element of the name's array, then breaks), so a listener added twice is told once after one removal.
// Each scenario below was printed by OpenJDK 21 (Ruling L).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadCore } from '../support/core.mjs';

const page = loadCore();
const { PropertyChangeSupport, PropertyChangeEvent } = page;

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

// Defect 106: java.beans.PropertyChangeSupport.getPropertyChangeListeners() returns the listeners added for every property, then a
// PropertyChangeListenerProxy (getPropertyName, getListener) of each listener added for a name, the names in the order of the HashMap
// of ChangeListenerMap, each name's listeners in the order added; getPropertyChangeListeners(String) returns the listeners added for
// that name in the order added, none for null; a proxy given back to add or remove adds or removes its listener for its name, and a
// named add unwraps a proxy (ChangeListenerMap.extract). Printed by OpenJDK 21 (`java Jdk.java`): after add("X", l3), add(l1),
// add("X", l2), add(l2), add("X", l4), add("X", l3): all = l1 l2 proxy(X,l3) proxy(X,l2) proxy(X,l4) proxy(X,l3); "X" = l3 l2 l4 l3;
// "Y" and null = none; add(proxy("Z", l1)): Z 1, all 1; remove(proxy("Z", l1)): all 0; add("W", proxy("V", l1)): W 1 (l1 itself), V 0.
test('getPropertyChangeListeners returns the listeners, and proxies of the named ones, as Java orders them (defect 106)', () => {
  const { PropertyChangeListenerProxy } = page;
  const support = new PropertyChangeSupport({});
  const [l1, l2, l3, l4] = [1, 2, 3, 4].map((n) => ({ n, propertyChange() {} }));
  support.addPropertyChangeListener('X', l3);
  support.addPropertyChangeListener(l1);
  support.addPropertyChangeListener('X', l2);
  support.addPropertyChangeListener(l2);
  support.addPropertyChangeListener('X', l4);
  support.addPropertyChangeListener('X', l3);
  const describe = (listener) => (listener instanceof PropertyChangeListenerProxy
    ? `proxy(${listener.getPropertyName()},l${listener.getListener().n})` : `l${listener.n}`);
  assert.deepEqual([...support.getPropertyChangeListeners()].map(describe), ['l1', 'l2', 'proxy(X,l3)', 'proxy(X,l2)', 'proxy(X,l4)', 'proxy(X,l3)']);
  assert.deepEqual([...support.getPropertyChangeListeners('X')].map(describe), ['l3', 'l2', 'l4', 'l3']);
  assert.equal(support.getPropertyChangeListeners('Y').length, 0);
  assert.equal(support.getPropertyChangeListeners(null).length, 0);
  // a new array at each call
  assert.notEqual(support.getPropertyChangeListeners('X'), support.getPropertyChangeListeners('X'));
});

test('a proxy of getPropertyChangeListeners() adds and removes its listener for its name, and passes events to it (defect 106)', () => {
  const { PropertyChangeListenerProxy } = page;
  const support = new PropertyChangeSupport({});
  const { events, listener } = recorder();
  support.addPropertyChangeListener(new PropertyChangeListenerProxy('Z', listener));
  assert.equal(support.getPropertyChangeListeners('Z').length, 1);
  assert.equal(support.getPropertyChangeListeners().length, 1);
  support.firePropertyChange('Z', 1, 2);
  assert.deepEqual(events, ['Z']);
  // the proxy listed passes an event to its listener (PropertyChangeListenerProxy.propertyChange)
  const [proxy] = support.getPropertyChangeListeners();
  proxy.propertyChange(new PropertyChangeEvent({}, 'Z', 3, 4));
  assert.deepEqual(events, ['Z', 'Z']);
  support.removePropertyChangeListener(new PropertyChangeListenerProxy('Z', listener));
  assert.equal(support.getPropertyChangeListeners().length, 0);
  support.addPropertyChangeListener('W', new PropertyChangeListenerProxy('V', listener));
  assert.equal(support.getPropertyChangeListeners('W')[0], listener);
  assert.equal(support.getPropertyChangeListeners('V').length, 0);
  support.removePropertyChangeListener('W', new PropertyChangeListenerProxy('V', listener));
  assert.equal(support.getPropertyChangeListeners().length, 0);
});

test('a proxy of a listener object passes an event to its propertyChange method, as java.beans.PropertyChangeListenerProxy.propertyChange does', () => {
  const { PropertyChangeListenerProxy } = page;
  const events = [];
  const proxy = new PropertyChangeListenerProxy('N', { propertyChange: (event) => events.push(`${event.getPropertyName()}:${event.getOldValue()}>${event.getNewValue()}`) });
  assert.equal(proxy.getPropertyName(), 'N');
  proxy.propertyChange(new PropertyChangeEvent({}, 'N', 1, 2));
  assert.deepEqual(events, ['N:1>2']);
});

test('getPropertyChangeListeners() lists the names in the order of Java\'s HashMap, which grows with them (defect 106)', () => {
  // ChangeListenerMap.map is a java.util.HashMap: its keys iterate by bucket ((capacity - 1) & (h ^ h >>> 16), h the String hash
  // code), then in the order they came into the bucket; its table of 16 doubles past 12 keys. Printed by OpenJDK 21 (`java
  // Order.java`): one listener added for X, Y, NAME, COLOR, Aa, BB ("Aa" and "BB" share a hash code): Aa BB COLOR X Y NAME; then for
  // n0 to n13: Aa BB n0 n1 n2 n3 n4 n5 n6 n7 n8 n9 n10 n12 NAME n11 n13 COLOR X Y; BB and Aa removed and added back in that order: BB
  // first; a listener of every property: first of all.
  const support = new PropertyChangeSupport({});
  const listener = () => {};
  const names = () => support.getPropertyChangeListeners().map((proxy) => (proxy === listener ? '-' : proxy.getPropertyName())).join(' ');
  for (const name of ['X', 'Y', 'NAME', 'COLOR', 'Aa', 'BB']) {
    support.addPropertyChangeListener(name, listener);
  }
  assert.equal(names(), 'Aa BB COLOR X Y NAME');
  for (let i = 0; i < 14; i++) {
    support.addPropertyChangeListener(`n${i}`, listener);
  }
  assert.equal(names(), 'Aa BB n0 n1 n2 n3 n4 n5 n6 n7 n8 n9 n10 n12 NAME n11 n13 COLOR X Y');
  support.removePropertyChangeListener('BB', listener);
  support.removePropertyChangeListener('Aa', listener);
  support.addPropertyChangeListener('BB', listener);
  support.addPropertyChangeListener('Aa', listener);
  assert.equal(names(), 'BB Aa n0 n1 n2 n3 n4 n5 n6 n7 n8 n9 n10 n12 NAME n11 n13 COLOR X Y');
  support.addPropertyChangeListener(listener);
  assert.equal(names(), '- BB Aa n0 n1 n2 n3 n4 n5 n6 n7 n8 n9 n10 n12 NAME n11 n13 COLOR X Y');
});

test('a proxy of a null listener adds and removes nothing, as in OpenJDK 21 (tests/unit/fixtures/events/proxy-of-null.txt)', () => {
  const lines = fs.readFileSync(new URL('../fixtures/events/proxy-of-null.txt', import.meta.url), 'utf8').split('\n').filter((line) => !line.startsWith('#') && line !== '');
  const { PropertyChangeListenerProxy } = page;
  const scenarios = {
    'add-proxy-of-null': (s) => s.addPropertyChangeListener('a', new PropertyChangeListenerProxy('b', null)),
    'add-proxy-of-proxy-of-null': (s) => s.addPropertyChangeListener('a', new PropertyChangeListenerProxy('b', new PropertyChangeListenerProxy('c', null))),
    'remove-proxy-of-null': (s) => {
      s.addPropertyChangeListener('a', () => {});
      s.removePropertyChangeListener('a', new PropertyChangeListenerProxy('b', null));
    },
  };
  assert.equal(lines.length, 3);
  for (const line of lines) {
    const [name, all, named, fired] = line.split(' ');
    const support = new PropertyChangeSupport({});
    scenarios[name](support);
    let count = 0;
    support.addPropertyChangeListener('a', () => count++);
    support.firePropertyChange('a', 1, 2);
    assert.equal(`${name} ${support.getPropertyChangeListeners().length} ${support.getPropertyChangeListeners('a').length} fired=${count}`, `${name} ${all} ${named} ${fired}`);
  }
});

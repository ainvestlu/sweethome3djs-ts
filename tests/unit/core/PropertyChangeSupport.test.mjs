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

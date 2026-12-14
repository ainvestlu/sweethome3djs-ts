// AbstractAction (sh3djs/src/graphics2d/AbstractAction.ts, the graphics2d project: page-code wave, plan 3b, Task 5), adapted from javax.swing.AbstractAction. The reference is OpenJDK 21's
// class (ruling P3b-E (2)), played with recording PropertyChangeListeners: tests/unit/fixtures/page/graphics2d/java-output.txt holds, in its "A" lines, what each call of eight sequences
// gave (the result and the events the listeners L1 and L2 received) and, in its "K" lines, the key constants; the calls are replayed from the fixture's own text ("#" lines: the
// program and the command that regenerates it). A value is s:<string>, i:<Integer>, b:<Boolean> or null; the JS edition has one kind of number, so an Integer is a number.
// Numbered defects (docs/FORK.md): putValue("enabled", ...) (a ReferenceError for `enabled`, graphics2d.js:738: defect 633), putValue(key, null) kept the key (`delete this.arrayTable.key`, :749), getKeys() (a call of a
// method objects do not have, :790), getPropertyChangeListeners() with no listener (`new PropertyChangeListener[0]`, :846), a change from true to 1, which
// OpenJDK 21's equals tells apart and the base's `==` did not (graphics2d.js:799-805, defect 637); getValue of a key never put, once another was put, gave undefined, and of a name of Object.prototype its function (graphics2d.js:717-725, `this.arrayTable[key]`, defect 638: Java's ArrayTable.get gives null; the fixture's sequence 7).
// Kept on purpose, asserted as ours with Java's value cited (ruling P3b-T5-4): getKeys lists the keys in the order they were put; Java does the same up to 8 keys, then keeps them in a
// Hashtable and lists them in its own order (the fixture's sequence 6). actionPerformed has no Java original to compare with (the class is abstract there): it throws an
// UnsupportedOperationError, as the base did (graphics2d.js:705-707), which ResourceAction.js:196 calls through AbstractAction.prototype.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { javaClassOf, loadCore } from '../support/core.mjs';

const ROWS = { A: [], K: [] };
for (const line of readFileSync(new URL('../fixtures/page/graphics2d/java-output.txt', import.meta.url), 'utf8').split('\n')) {
  if (line !== '' && !line.startsWith('#') && (line.startsWith('A\t') || line.startsWith('K\t'))) {
    const columns = line.split('\t');
    ROWS[columns[0]].push(columns.slice(1));
  }
}

const page = loadCore();
const { AbstractAction } = page;

const show = (value) => (value === null ? 'null' : typeof value === 'string' ? `s:${value}` : typeof value === 'number' ? `i:${value}` : `b:${value}`);
const parse = (text) => (text === 'null' ? null : text.startsWith('s:') ? text.slice(2) : text.startsWith('i:') ? Number(text.slice(2)) : text.slice(2) === 'true');

test('the fixture of OpenJDK 21 holds 8 sequences of actions and 11 key constants', () => {
  assert.equal(new Set(ROWS.A.map((row) => row[0])).size, 8);
  assert.equal(ROWS.K.length, 11);
});

// Three of the eleven constants of javax.swing.Action have no use in the page and are not kept (P3b-H, ruling P3b-T8-4): nothing reads them, in sh3djs/src, dev/ or the tests.
const UNUSED_KEYS = ['ACTION_COMMAND_KEY', 'DISPLAYED_MNEMONIC_INDEX_KEY', 'LARGE_ICON_KEY'];

test('the key constants are the strings of javax.swing.Action, but for the three nothing uses (ruling P3b-T8-4)', () => {
  for (const [name, value] of ROWS.K) {
    if (UNUSED_KEYS.includes(name)) {
      assert.equal(name in AbstractAction, false, name);
    } else {
      assert.equal(AbstractAction[name], value, name);
    }
  }
});

test('every call of every sequence gives the result and the events of OpenJDK 21 (ours where ruling P3b-T5-4 says: the order of more than 8 keys)', () => {
  let current = null;
  let action = null;
  let events = [];
  let listeners = null;
  for (const [sequence, step, call, expected, expectedEvents] of ROWS.A) {
    if (sequence !== current) {
      current = sequence;
      action = new AbstractAction();
      events = [];
      const record = (name) => (event) => events.push([name, event.getPropertyName(), show(event.getOldValue()), show(event.getNewValue()), event.getSource() === action ? 'action' : 'other'].join(':'));
      // L1 is an object with propertyChange, L2 a function: the support takes both
      const first = { propertyChange: record('L1') };
      listeners = { L1: first, L2: record('L2') };
    }
    events.length = 0;
    const [name, ...args] = call.split(' ');
    let result = '';
    if (name === 'keys') {
      const keys = action.getKeys();
      result = keys === null ? 'null' : `[${keys.join(', ')}]`;
    } else if (name === 'get') {
      result = show(action.getValue(args[0]));
    } else if (name === 'put') {
      action.putValue(args[0], parse(args[1]));
    } else if (name === 'isEnabled') {
      result = String(action.isEnabled());
    } else if (name === 'setEnabled') {
      action.setEnabled(parse(args[0]));
    } else if (name === 'add') {
      action.addPropertyChangeListener(listeners[args[0]]);
    } else if (name === 'remove') {
      action.removePropertyChangeListener(listeners[args[0]]);
    } else {
      const added = action.getPropertyChangeListeners();
      result = `${added.length} [${added.map((listener) => Object.keys(listeners).find((key) => listeners[key] === listener)).join(', ')}]`;
    }
    const where = `sequence ${sequence} step ${step}: ${call}`;
    if (name === 'keys' && expected.split(',').length > 8) {
      // Java's Hashtable order beyond 8 keys; ours is the order they were put (the keys a..j in the fixture)
      assert.deepEqual(result.slice(1, -1).split(', ').sort(), expected.slice(1, -1).split(', ').sort(), where);
      assert.equal(result, `[${'abcdefghij'.slice(0, expected.split(',').length).split('').join(', ')}]`, where);
    } else {
      assert.equal(result, expected, where);
    }
    assert.equal(events.join(';'), expectedEvents, where);
  }
});

test('the order of the keys beyond 8 is the order they were put; OpenJDK 21 gives another (ruling P3b-T5-4)', () => {
  const java = ROWS.A.filter((row) => row[0] === '6' && row[2] === 'keys').map((row) => row[3]);
  assert.deepEqual(java, ['[a, b, c, d, e, f, g, h]', '[f, g, h, i, a, b, c, d, e]', '[f, g, h, i, j, a, b, c, d, e]']);
  const action = new AbstractAction();
  for (const key of 'abcdefghij') {
    action.putValue(key, key);
  }
  assert.deepEqual(Array.from(action.getKeys()), 'abcdefghij'.split(''));
});

test('actionPerformed throws an UnsupportedOperationError, with or without an event, and a subclass of the JS edition\'s kind (ResourceAction.js:40, :68, :196) inherits the whole class', () => {
  const action = new AbstractAction();
  assert.throws(() => action.actionPerformed(), (error) => javaClassOf(error) === 'java.lang.UnsupportedOperationException');
  assert.throws(() => action.actionPerformed({ type: 'click' }), (error) => javaClassOf(error) === 'java.lang.UnsupportedOperationException');
  // ResourceAction.js builds its actions as `AbstractAction.call(this)` and `Object.create(AbstractAction.prototype)`
  const Sub = vm.runInContext('(function () { function Sub() { AbstractAction.call(this); } Sub.prototype = Object.create(AbstractAction.prototype); Sub.prototype.actionPerformed = function (ev) { AbstractAction.prototype.actionPerformed.call(this, ev); }; return Sub; })()', page);
  const sub = new Sub();
  assert.equal(sub instanceof AbstractAction, true);
  assert.equal(sub.isEnabled(), true);
  sub.putValue(AbstractAction.NAME, 'Open');
  assert.equal(sub.getValue('Name'), 'Open');
  assert.deepEqual(Array.from(sub.getKeys()), ['Name']);
  assert.throws(() => sub.actionPerformed(), (error) => javaClassOf(error) === 'java.lang.UnsupportedOperationException');
});

test('removing a listener from an action that never had one, and listing none, is no error (OpenJDK 21: an empty array)', () => {
  const action = new AbstractAction();
  action.removePropertyChangeListener(() => {});
  assert.deepEqual(Array.from(action.getPropertyChangeListeners()), []);
});

test('getValue of a key never put gives null once another key was put, and of a name of Object.prototype too (defect 638; OpenJDK 21: ArrayTable.get gives null)', () => {
  const action = new AbstractAction();
  action.putValue('a', '1');
  assert.equal(action.getValue('b'), null);
  assert.equal(action.getValue('toString'), null);
  assert.equal(action.getValue('constructor'), null);
});

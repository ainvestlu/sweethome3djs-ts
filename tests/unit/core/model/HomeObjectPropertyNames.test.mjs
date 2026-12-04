// Unit tests of HomeObject's getPropertyNames (viewcontroller wave, plan 3, Task 6 fix round 1, defect 438): the key set of the map Java keeps the properties in, live and fail-fast.
// Expected values: tests/unit/fixtures/home-object/property-names.txt, printed by OpenJDK 21 on the bb90e71 Label (its # lines are the program): 500 seeded sequences of setProperty and
// clone and, for each, the names in order and what removing every property while iterating the key set does.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadCore, plain } from '../../support/core.mjs';

const { Label, Home, NoSuchElementException } = loadCore();
const lines = fs.readFileSync(new URL('../../fixtures/home-object/property-names.txt', import.meta.url), 'utf8').split('\n').filter((line) => !line.startsWith('#') && line !== '');
const key = (text) => (text === '<null>' ? null : text);
const show = (name) => (name === null ? '<null>' : name);
const names = (label) => plain(label.getPropertyNames().toArray()).map((name) => ` ${show(name)}`).join('');

/** The text a line of the fixture prints for the operations of the line, played on a Label of the core. */
function play(operations, home = false) {
  let label = home ? new Home() : new Label('t', 0, 0);
  operations.forEach((operation, i) => {
    if (operation === 'clone') {
      label = label.clone();
    } else if (operation[0] === '+') {
      label.setProperty(key(operation.slice(1)), `v${i}`);
    } else {
      label.setProperty(key(operation.slice(1)), null);
    }
  });
  const order = names(label);
  // removing every property while iterating the key set, as a for-each over it does
  let removed = 0;
  let removal;
  try {
    for (const iterator = label.getPropertyNames().iterator(); iterator.hasNext();) {
      label.setProperty(iterator.next(), null);
      removed++;
    }
    removal = `removed ${removed}`;
  } catch (ex) {
    assert.equal(ex.__classes[1], 'java.util.ConcurrentModificationException');
    removal = `ConcurrentModificationException after ${removed} left${names(label)}`;
  }
  return `${order} | ${removal}`;
}

test('getPropertyNames lists the names in Java\'s order and its key set is fail-fast: 500 sequences of setProperty and clone (HomeObject.java:235-262, 280-286, HashMap.HashIterator)', () => {
  const sequences = lines.filter((line) => line.startsWith('ops'));
  assert.equal(sequences.length, 500);
  for (const line of sequences) {
    const [operations, rest] = line.split(' =>');
    assert.equal(play(operations.split(' ').slice(1)), rest.slice(0), line);
  }
});

test('Home.getPropertyNames is the same key set: 200 sequences of setProperty and clone on a Home (Home.java:1878-1897, 2107)', () => {
  const sequences = lines.filter((line) => line.startsWith('home'));
  assert.equal(sequences.length, 200);
  for (const line of sequences) {
    const [operations, rest] = line.split(' =>');
    assert.equal(play(operations.split(' ').slice(1), true), rest, line);
  }
});

test('getPropertyNames: a name added while iterating throws, a name set again does not, and contains is live (OpenJDK 21)', () => {
  const [added] = lines.filter((line) => line.startsWith('add while iterating'));
  const [replaced] = lines.filter((line) => line.startsWith('replace while iterating'));
  assert.equal(added, 'add while iterating a b => ConcurrentModificationException a b z');
  assert.equal(replaced, 'replace while iterating a b => ok a b again again');
  const label = new Label('t', 0, 0);
  label.setProperty('a', '1');
  label.setProperty('b', '2');
  const view = label.getPropertyNames();
  const iterator = view.iterator();
  assert.equal(iterator.next(), 'a');
  label.setProperty('z', '3');
  assert.equal(iterator.hasNext(), true);
  assert.throws(() => iterator.next(), (ex) => ex.__classes[1] === 'java.util.ConcurrentModificationException');
  assert.equal(view.contains('z'), true);
  const again = new Label('t', 0, 0);
  again.setProperty('a', '1');
  again.setProperty('b', '2');
  for (const names2 = again.getPropertyNames().iterator(); names2.hasNext();) {
    again.setProperty(names2.next(), 'again');
  }
  assert.equal(`ok${names(again)} ${again.getProperty('a')} ${again.getProperty('b')}`, replaced.slice(replaced.indexOf('ok')));
});

test('getPropertyNames is a live Set as Java\'s keySet() is: size, isEmpty, contains and toArray read the properties as they are, a new iterator lists the new ones (HashMap.KeySet)', () => {
  const label = new Label('t', 0, 0);
  label.setProperty('a', '1');
  label.setProperty('b', '2');
  const view = label.getPropertyNames();
  assert.equal(view.size(), 2);
  assert.equal(view.isEmpty(), false);
  assert.deepEqual(plain(view.toArray()), ['a', 'b']);
  label.setProperty('z', '3');
  label.setProperty('a', null);
  // the view of a HashMap follows it (the map of two properties stays the HashMap while it is edited)
  assert.equal(view.size(), 2);
  assert.equal(view.contains('a'), false);
  assert.equal(view.contains('z'), true);
  assert.deepEqual(plain(view.toArray()), ['b', 'z']);
  // an array it gave is a copy
  view.toArray().length = 0;
  assert.equal(view.size(), 2);
  const fresh = view.iterator();
  assert.equal(fresh.next(), 'b');
  assert.equal(fresh.next(), 'z');
  assert.equal(fresh.hasNext(), false);
  assert.throws(() => fresh.next(), (ex) => ex instanceof NoSuchElementException && ex.__classes[1] === 'java.util.NoSuchElementException' && ex.message === '');
  // the empty map and the singleton map list what they have and cannot change
  const none = new Label('t', 0, 0).getPropertyNames();
  assert.equal(none.isEmpty(), true);
  assert.equal(none.size(), 0);
  assert.equal(none.iterator().hasNext(), false);
  const single = new Label('t', 0, 0);
  single.setProperty('only', 'v');
  const set = single.getPropertyNames();
  assert.deepEqual(plain(set.toArray()), ['only']);
  assert.equal(set.contains('only'), true);
  assert.equal(set.contains('other'), false);
  assert.equal(set.size(), 1);
});

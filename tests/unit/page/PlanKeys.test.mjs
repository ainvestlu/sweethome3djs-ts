// PlanKeys (sh3djs/src/ui/PlanKeys.ts: the keys of the plan by system; the page-code wave, plan 7, step 2), against the base's PlanComponent.js (git show edcffadb:sh3djs/src/PlanComponent.js,
// installDefaultKeyboardActions and installEditionKeyboardActions): each group's keys, which system has them, and which group counts where two name one key.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const { PlanKeys } = loadCore({ stubs: ['document', 'canvas'] });
const actions = (map, action) => Object.keys(map).filter((key) => map[key] === action).sort();

test('every system moves, deletes, escapes and edits with the same keys', () => {
  for (const system of ['windows', 'mac', 'other']) {
    const keys = PlanKeys.defaultKeys(system);
    assert.deepEqual(actions(keys, 'DELETE_SELECTION'), ['pressed BACK_SPACE', 'pressed DELETE']);
    for (const way of ['LEFT', 'RIGHT', 'UP', 'DOWN']) {
      assert.equal(keys[`pressed ${way}`], `MOVE_SELECTION_${way}`);
      assert.equal(keys[`shift pressed ${way}`], `MOVE_SELECTION_FAST_${way}`);
    }
    assert.equal(keys['pressed ESCAPE'], 'ESCAPE');
    assert.equal(keys['pressed ENTER'], 'ACTIVATE_EDITIION');
    assert.equal(keys['shift pressed SHIFT'], 'ACTIVATE_ALIGNMENT');
    assert.equal(keys['released SHIFT'], 'DEACTIVATE_ALIGNMENT');
  }
});

test('Windows duplicates with Control and switches the magnetism with Alt', () => {
  const keys = PlanKeys.defaultKeys('windows');
  assert.equal(Object.keys(keys).length, 40);
  assert.deepEqual(actions(keys, 'ACTIVATE_DUPLICATION'), ['control pressed CONTROL', 'meta control pressed CONTROL', 'shift control pressed CONTROL', 'shift meta control pressed CONTROL']);
  assert.deepEqual(actions(keys, 'TOGGLE_MAGNETISM_ON'), ['alt pressed ALT', 'control alt pressed ALT', 'shift alt pressed ALT', 'shift control alt pressed ALT']);
  assert.deepEqual(actions(keys, 'ACTIVATE_ALIGNMENT'), ['alt shift pressed SHIFT', 'control shift pressed SHIFT', 'shift pressed SHIFT']);
});

test('a Mac duplicates with Alt and switches the magnetism with Command', () => {
  const keys = PlanKeys.defaultKeys('mac');
  assert.equal(Object.keys(keys).length, 40);
  assert.deepEqual(actions(keys, 'ACTIVATE_DUPLICATION'), ['alt pressed ALT', 'meta alt pressed ALT', 'shift alt pressed ALT', 'shift meta alt pressed ALT']);
  assert.deepEqual(actions(keys, 'TOGGLE_MAGNETISM_ON'), ['alt meta pressed META', 'meta pressed META', 'shift alt meta pressed META', 'shift meta pressed META']);
  assert.deepEqual(actions(keys, 'ACTIVATE_ALIGNMENT'), ['alt shift pressed SHIFT', 'meta shift pressed SHIFT', 'shift pressed SHIFT']);
  assert.equal(keys['control pressed CONTROL'], undefined);
});

test('elsewhere the magnetism is switched with Alt and Shift together, and letting Alt go under Shift aligns again', () => {
  const keys = PlanKeys.defaultKeys('other');
  assert.deepEqual(actions(keys, 'TOGGLE_MAGNETISM_ON'), ['alt shift pressed SHIFT', 'control alt shift pressed SHIFT', 'control shift alt pressed ALT', 'shift alt pressed ALT']);
  // both groups name these two: the alignment's counts
  assert.equal(keys['shift released ALT'], 'ACTIVATE_ALIGNMENT');
  assert.equal(keys['control shift released ALT'], 'ACTIVATE_ALIGNMENT');
  assert.deepEqual(actions(keys, 'TOGGLE_MAGNETISM_OFF'), ['alt released SHIFT', 'control alt released SHIFT']);
  // the base's own spelling, with two spaces, which no key stroke has
  assert.equal(keys['alt shift  pressed ENTER'], 'ACTIVATE_EDITIION');
});

test('while an object is edited Enter ends the edition, and the duplication key is the system\'s', () => {
  const mac = PlanKeys.editionKeys('mac');
  assert.deepEqual(actions(mac, 'DEACTIVATE_EDITIION'), ['ENTER', 'alt ENTER', 'alt shift ENTER', 'shift ENTER']);
  assert.deepEqual(actions(mac, 'ACTIVATE_DUPLICATION'), ['alt pressed ALT', 'shift alt pressed ALT']);
  for (const system of ['windows', 'other']) {
    const keys = PlanKeys.editionKeys(system);
    assert.deepEqual(actions(keys, 'DEACTIVATE_EDITIION'), ['ENTER', 'control ENTER', 'control shift ENTER', 'shift ENTER']);
    assert.deepEqual(actions(keys, 'ESCAPE'), ['ESCAPE', 'control ESCAPE', 'shift ESCAPE']);
    assert.deepEqual(actions(keys, 'DEACTIVATE_DUPLICATION'), ['released CONTROL', 'shift released CONTROL']);
  }
});

// Unit test of the shared trace helper of tests/unit/support/controller-doubles.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from './core.mjs';
import { trace } from './controller-doubles.mjs';

const page = loadCore();

test('trace logs the listed properties of the controller and every property of the environment, in firing order', () => {
  const environment = new page.Home().getEnvironment();
  const listeners = new Map();
  const controller = { addPropertyChangeListener: (name, listener) => listeners.set(name, listener) };
  const log = trace(controller, environment, ['WIDTH', 'HEIGHT']);
  assert.deepEqual([...listeners.keys()], ['WIDTH', 'HEIGHT']);
  const event = { getSource: () => controller, getPropertyName: () => 'WIDTH', getOldValue: () => 1, getNewValue: () => 2 };
  listeners.get('WIDTH')(event);
  environment.setPhotoWidth(1234);
  assert.deepEqual(log, [['WIDTH', 1, 2], ['ENV PHOTO_WIDTH', 400, 1234]]);
});

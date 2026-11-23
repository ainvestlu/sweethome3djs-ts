// Unit tests of the core's Camera and ObserverCamera constructors (sh3djs/src/core/model/Camera.ts, ObserverCamera.ts).
// Expected values: Camera.java and ObserverCamera.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/Camera.java`),
// cited CA:<line> and OC:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';

const { Camera, ObserverCamera } = loadCore();
const { Lens } = Camera;
const DAY = 24 * 3600 * 1000;

/** CA:107-113 midday(): today, 12:00:00.000 UTC. */
function assertMidday(time) {
  assert.equal(time % DAY, 12 * 3600 * 1000, 'noon UTC');
  assert.ok(Math.abs(time - Date.now()) < DAY, 'today');
}

/** CA:93-101 stores the six values (getters CA:214, 232, 250, 158, 177, 196). */
function assertValues(camera) {
  assert.deepEqual(
    [camera.getX(), camera.getY(), camera.getZ(), camera.getYaw(), camera.getPitch(), camera.getFieldOfView()],
    [1, 2, 3, 4, 5, 6]);
}

test('Camera(6 floats) takes the time at midday and a pinhole lens', () => {
  // CA:65-67: this(x, y, z, yaw, pitch, fieldOfView, midday(), Lens.PINHOLE); CA:81-84 makes the id createId("camera")
  const camera = new Camera(1, 2, 3, 4, 5, 6);
  assertValues(camera);
  assertMidday(camera.getTime()); // CA:270
  assert.equal(camera.getLens(), Lens.PINHOLE);
  assert.match(camera.getId(), /^camera-/);
});

test('Camera(String, 6 floats) keeps the id and takes the time at midday and a pinhole lens', () => {
  // CA:73-75: this(id, x, y, z, yaw, pitch, fieldOfView, midday(), Lens.PINHOLE)
  const camera = new Camera('cam-1', 1, 2, 3, 4, 5, 6);
  assert.equal(camera.getId(), 'cam-1');
  assertValues(camera);
  assertMidday(camera.getTime());
  assert.equal(camera.getLens(), Lens.PINHOLE);
});

test('Camera(6 floats, long, Lens) keeps the time and the lens and makes the id', () => {
  // CA:81-84: this(createId("camera"), x, y, z, yaw, pitch, fieldOfView, time, lens); CA:91-102 stores time and lens
  const camera = new Camera(1, 2, 3, 4, 5, 6, 123456789, Lens.FISHEYE);
  assertValues(camera);
  assert.equal(camera.getTime(), 123456789);
  assert.equal(camera.getLens(), Lens.FISHEYE);
  assert.match(camera.getId(), /^camera-/);
});

test('Camera(String, 6 floats, long, Lens) keeps the id, the time and the lens', () => {
  // CA:91-102
  const camera = new Camera('cam-2', 1, 2, 3, 4, 5, 6, 987654321, Lens.SPHERICAL);
  assert.equal(camera.getId(), 'cam-2');
  assertValues(camera);
  assert.equal(camera.getTime(), 987654321);
  assert.equal(camera.getLens(), Lens.SPHERICAL);
});

test('ObserverCamera(6 floats) keeps the values and makes the id observerCamera', () => {
  // OC:54-56: this(createId("observerCamera"), x, y, z, yaw, pitch, fieldOfView); OC:62-64 super(id, ...) = Camera(String, 6 floats)
  const camera = new ObserverCamera(1, 2, 3, 4, 5, 6);
  assertValues(camera);
  assert.match(camera.getId(), /^observerCamera-/);
  assertMidday(camera.getTime()); // Camera(String, 6 floats), CA:73-75
  assert.equal(camera.getLens(), Lens.PINHOLE);
  assert.equal(camera.isFixedSize(), false); // OC:98, never set by the constructors
});

test('ObserverCamera(String, 6 floats) keeps the id and the values', () => {
  // OC:62-64
  const camera = new ObserverCamera('obs-1', 1, 2, 3, 4, 5, 6);
  assert.equal(camera.getId(), 'obs-1');
  assertValues(camera);
  assert.equal(camera.getLens(), Lens.PINHOLE);
});

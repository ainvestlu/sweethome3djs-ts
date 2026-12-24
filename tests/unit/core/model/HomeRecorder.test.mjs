// Unit tests of the core's HomeRecorder (sh3djs/src/core/model/HomeRecorder.ts): the Type enum and the subclassing. Expected values:
// HomeRecorder.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/HomeRecorder.java`), cited HR:<line>.
//
// HomeRecorder is a TypeScript class (page-code wave, plan 4, Task 6) with the Type enum merged into it; DirectHomeRecorder.js / IncrementalHomeRecorder.js
// subclass it with `HomeRecorder.call(this, configuration)` and `Object.create(HomeRecorder.prototype)`.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore } from '../../support/core.mjs';

const page = loadCore();
const { HomeRecorder } = page;

test('HomeRecorder.Type: DEFAULT then COMPRESSED, in Java order (HR:31-39)', () => {
  assert.equal(HomeRecorder.Type.DEFAULT, 0);
  assert.equal(HomeRecorder.Type.COMPRESSED, 1);
  assert.equal(HomeRecorder.Type[0], 'DEFAULT');
  assert.equal(HomeRecorder.Type[1], 'COMPRESSED');
  assert.deepEqual(Object.keys(HomeRecorder.Type).filter((k) => Number.isNaN(Number(k))), ['DEFAULT', 'COMPRESSED']);
});

// Review Focus 3: a subclass built the way the page builds DirectHomeRecorder and IncrementalHomeRecorder
test('a JS subclass made with HomeRecorder.call(this, configuration) gets the recorder\'s state and methods, and Type stays on HomeRecorder', () => {
  // the namespace merged Type onto the page's constructor, not onto a new object
  assert.equal(typeof HomeRecorder, 'function');
  assert.equal(typeof HomeRecorder.prototype.readHome, 'function');
  assert.equal(typeof HomeRecorder.prototype.writeHome, 'function');
  const Subclass = vm.runInContext(`(function () {
    function Subclass(configuration) {
      HomeRecorder.call(this, configuration);
    }
    Subclass.prototype = Object.create(HomeRecorder.prototype);
    Subclass.prototype.constructor = Subclass;
    return Subclass;
  })()`, page);
  // the constructor: this.configuration = configuration !== undefined ? configuration : {}
  const configuration = { compressionLevel: 5 };
  const recorder = new Subclass(configuration);
  assert.ok(recorder instanceof HomeRecorder);
  assert.equal(recorder.configuration, configuration);
  assert.equal(recorder.readHome, HomeRecorder.prototype.readHome);
  assert.equal(recorder.writeHome, HomeRecorder.prototype.writeHome);
  // the state of the saves in flight (the worker's request ids, defect 861) is the recorder's too
  assert.deepEqual(Object.keys(new Subclass()), ['writesInFlight', 'lastWriteRequestId', 'configuration']);
  assert.deepEqual({ ...new Subclass().configuration }, {});
  assert.equal(HomeRecorder.Type.COMPRESSED, 1);
});

// Unit tests of the core's HomeRecorder (sh3djs/src/core/model/HomeRecorder.ts): the interface and its Type enum. Expected values:
// HomeRecorder.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/HomeRecorder.java`), cited HR:<line>.
//
// In the page, HomeRecorder is the constructor of the hand-written sh3djs/src/HomeRecorder.js (in lib/recorderworker.min.js, run
// before the core): the core's namespace adds Type to that function, and DirectHomeRecorder.js / IncrementalHomeRecorder.js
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
  // sh3djs/src/HomeRecorder.js:40: this.configuration = configuration !== undefined ? configuration : {}
  const configuration = { compressionLevel: 5 };
  const recorder = new Subclass(configuration);
  assert.ok(recorder instanceof HomeRecorder);
  assert.equal(recorder.configuration, configuration);
  assert.equal(recorder.readHome, HomeRecorder.prototype.readHome);
  assert.equal(recorder.writeHome, HomeRecorder.prototype.writeHome);
  assert.deepEqual(Object.keys(new Subclass()), ['configuration']);
  assert.deepEqual({ ...new Subclass().configuration }, {});
  assert.equal(HomeRecorder.Type.COMPRESSED, 1);
});

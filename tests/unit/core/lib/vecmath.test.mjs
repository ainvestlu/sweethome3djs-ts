// Unit tests of the core's own vector and matrix functions (libraries wave, plan 1, Task 7): mat3, mat4, quat, vec2, vec3 and vec4, the
// 56 functions the page calls, which replace gl-matrix 2.3.2. Every expected value is what gl-matrix 2.3.2 returned, printed as float32 and
// double bit patterns by the program in the "#" lines of tests/unit/fixtures/vecmath/values.txt (ruling L1-C); the comparison is bit for bit
// (so -0, NaN payload-free NaN and every rounding to float32 count), on the returned value and on the result array, also when the result
// array is one of the operands.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { loadCore } from '../../support/core.mjs';

const page = loadCore();
const PageFloat32Array = vm.runInContext('Float32Array', page);

const f32 = new Float32Array(1);
const u32 = new Uint32Array(f32.buffer);
const f64 = new Float64Array(1);
const u64 = new BigUint64Array(f64.buffer);
const hex32 = (x) => { f32[0] = x; return u32[0].toString(16).padStart(8, '0'); };
const hex64 = (x) => { f64[0] = x; return u64[0].toString(16).padStart(16, '0'); };
const bitsOf32 = (hex) => { u32[0] = parseInt(hex, 16); return f32[0]; };
const bitsOf64 = (hex) => { u64[0] = BigInt(`0x${hex}`); return f64[0]; };
/** gl-matrix's text of a value, the fixture's: "[8 hex,...]" for an array, d and 16 hex for a number. */
const show = (x) => (typeof x === 'number' ? `d${hex64(x)}` : `[${Array.from(x, hex32).join(',')}]`);
const read = (token) => (token.startsWith('d') ? bitsOf64(token.slice(1)) : Float32Array.from(token.slice(1, -1).split(','), bitsOf32));

const CASES = fs.readFileSync(new URL('../../fixtures/vecmath/values.txt', import.meta.url), 'utf8').split('\n')
  .filter((line) => line !== '' && !line.startsWith('#')).map((line) => line.split('\t'));

test('the fixture holds 3191 calls of the 56 functions the page calls, none missing', () => {
  const names = new Set(CASES.map(([name]) => name));
  assert.equal(CASES.length, 3191);
  assert.deepEqual([...names].sort(), [
    'mat3.copy', 'mat3.create', 'mat3.exactEquals', 'mat3.fromMat4', 'mat3.fromTranslation', 'mat3.mul', 'mat3.multiplyScalar', 'mat3.rotate', 'mat3.scale',
    'mat4.clone', 'mat4.copy', 'mat4.create', 'mat4.exactEquals', 'mat4.fromQuat', 'mat4.fromRotation', 'mat4.fromTranslation', 'mat4.fromValues',
    'mat4.fromXRotation', 'mat4.fromYRotation', 'mat4.fromZRotation', 'mat4.identity', 'mat4.invert', 'mat4.mul', 'mat4.ortho', 'mat4.perspective',
    'mat4.rotateX', 'mat4.rotateY', 'mat4.scale', 'mat4.set', 'mat4.translate', 'quat.fromValues', 'vec2.fromValues',
    'vec3.add', 'vec3.clone', 'vec3.copy', 'vec3.create', 'vec3.cross', 'vec3.dot', 'vec3.exactEquals', 'vec3.fromValues', 'vec3.length', 'vec3.max',
    'vec3.min', 'vec3.mul', 'vec3.negate', 'vec3.normalize', 'vec3.scale', 'vec3.set', 'vec3.squaredDistance', 'vec3.squaredLength', 'vec3.sub',
    'vec3.subtract', 'vec3.transformMat3', 'vec3.transformMat4', 'vec4.equals', 'vec4.fromValues',
  ].sort());
  assert.equal(names.size, 56);
});

test('the page global objects are the core\'s own functions, not gl-matrix\'s (which minified code reads r.ARRAY_TYPE)', () => {
  for (const name of ['mat3', 'mat4', 'quat', 'vec2', 'vec3', 'vec4']) {
    assert.doesNotMatch(String(page[name].create ?? page[name].fromValues), /ARRAY_TYPE/, name);
  }
});

test('every function returns what gl-matrix 2.3.2 returned, bit for bit, in the returned value and in the result array (3191 calls)', () => {
  const differing = [];
  for (const [name, mode, argText, , expected, expectedOut] of CASES) {
    const [object, fn] = name.split('.');
    const args = argText === '' ? [] : argText.split(' ').map((token) => (token.startsWith('=') ? token : read(token)));
    const call = args.map((arg) => (typeof arg === 'number' || typeof arg === 'string' ? arg : new PageFloat32Array(arg)));
    if (mode === 'a') call[0] = call[1];
    if (mode === 'b') call[0] = call[2];
    const out = expectedOut === '-' ? null : call[0];
    const returned = page[object][fn](...call);
    const text = returned === out && out !== null ? 'same' : returned === null ? 'null' : typeof returned === 'boolean' ? String(returned) : show(returned);
    const outText = out === null ? '-' : show(out);
    if (text !== expected || outText !== expectedOut) {
      differing.push(`${name} ${mode} ${argText}: ${text} ${outText}, gl-matrix ${expected} ${expectedOut}`);
    }
  }
  assert.deepEqual(differing, []);
});

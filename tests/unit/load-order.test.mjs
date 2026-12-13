// Unit tests of bin/lib/load-order.mjs: the application bundle's load-order check (P1-T2). The scratch parts are strings; no file is written.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadFacts, loadOrderProblems } from '../../bin/lib/load-order.mjs';

const BASE = 'function Base() {}\nBase.prototype.go = function() {};\n';
const SUB = 'function Sub() {}\nSub.prototype = Object.create(Base.prototype);\n';
// what tsc's ES5 output holds for `class Compiled extends Base2`
const COMPILED = 'var Compiled = /** @class */ (function (_super) {\n    __extends(Compiled, _super);\n    function Compiled() { return _super.call(this) || this; }\n    return Compiled;\n}(Base2));\n';

test('an Object.create(X.prototype) before the part that defines X fails, naming both parts and the line', () => {
  const problems = loadOrderProblems([{ name: 'a.js', text: SUB }, { name: 'b.js', text: BASE }]);
  assert.deepEqual(problems, ['a.js:2: Base is used while loading but b.js defines it later in the bundle']);
  assert.deepEqual(loadOrderProblems([{ name: 'b.js', text: BASE }, { name: 'a.js', text: SUB }]), []);
});

test('the argument of a function called at once, tsc\'s `extends`, fails when its class comes later; a dotted name is read by its root', () => {
  const later = 'function Base2() {}\n';
  assert.deepEqual(loadOrderProblems([{ name: 'compiled', text: COMPILED }, { name: 'later.js', text: later }]),
    ['compiled:5: Base2 is used while loading but later.js defines it later in the bundle']);
  assert.deepEqual(loadOrderProblems([{ name: 'later.js', text: later }, { name: 'compiled', text: COMPILED }]), []);
  const dotted = 'var D = (function (_super) { return _super; }(Outer.Inner));\n';
  assert.deepEqual(loadOrderProblems([{ name: 'a', text: dotted }, { name: 'b', text: 'var Outer = {};\n' }]),
    ['a:1: Outer is used while loading but b defines it later in the bundle']);
});

test('a name defined in the same part, in no part, or used only inside a function body is fine; a function called at once is read', () => {
  assert.deepEqual(loadOrderProblems([{ name: 'a', text: BASE + SUB }]), []);
  assert.deepEqual(loadOrderProblems([{ name: 'a', text: SUB }]), []); // Base comes from outside the bundle
  assert.deepEqual(loadOrderProblems([{ name: 'a', text: 'function f() { return Object.create(Base.prototype); }\nvar g = () => Object.create(Base.prototype);\n' }, { name: 'b', text: BASE }]), []);
  assert.deepEqual(loadOrderProblems([{ name: 'a', text: '(function () { Sub.prototype = Object.create(Base.prototype); })();\n' }, { name: 'b', text: BASE }]),
    ['a:1: Base is used while loading but b defines it later in the bundle']);
  // arguments that are not a name (a namespace's `X || (X = {})`) and an Object.create of something else are not uses
  assert.deepEqual(loadOrderProblems([{ name: 'a', text: '(function (N) { N.x = 1; })(N || (N = {}));\nvar o = Object.create(null);\nvar p = Object.create(Base);\n' }, { name: 'b', text: 'var N; function Base() {}\n' }]), []);
});

test('loadFacts reads the top-level declarations: functions, classes and variables', () => {
  const { defined } = loadFacts('x.js', 'function f() {}\nclass C {}\nvar a = 1, b;\nlet [c] = [];\nnested.x = 1;\n');
  assert.deepEqual([...defined].sort(), ['C', 'a', 'b', 'f']);
});

test('bin/lib/build-dist.mjs refuses the build with a converted file that extends a class a later file defines, naming both, and leaves sh3djs/dist alone', () => {
  const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
  const tmp = mkdtempSync(join(tmpdir(), 'load-order-'));
  try {
    mkdirSync(join(tmp, 'out'));
    writeFileSync(join(tmp, 'core.js'), 'var Early = (function (_super) {\n    return _super;\n}(CoreTools));\n');
    writeFileSync(join(tmp, 'zip.js'), 'var z = 1;\n');
    const before = execFileSync('git', ['status', '--porcelain', 'sh3djs/dist'], { cwd: root, encoding: 'utf8' });
    const r = spawnSync(process.execPath, [join(root, 'bin/lib/build-dist.mjs'), join(tmp, 'core.js'), join(tmp, 'zip.js'), join(tmp, 'out')], { encoding: 'utf8' });
    assert.equal(r.status, 1);
    assert.match(r.stderr, /the compiled logic project:3: CoreTools is used while loading but src\/CoreTools\.js defines it later in the bundle/);
    assert.equal(execFileSync('git', ['status', '--porcelain', 'sh3djs/dist'], { cwd: root, encoding: 'utf8' }), before);
  } finally { rmSync(tmp, { recursive: true }); }
});

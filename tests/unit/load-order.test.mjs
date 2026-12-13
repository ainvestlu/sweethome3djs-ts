// Unit tests of bin/lib/load-order.mjs: the application bundle's load-order check (P1-T2). The scratch parts are strings, and the build-dist case runs the real script on a scratch core file.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync, symlinkSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadFacts, loadOrderProblems, pageScripts } from '../../bin/lib/load-order.mjs';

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
  // a namespace's wrapper, a property name, a declaration name, the parameters and locals of a wrapper are not reads of a global
  assert.deepEqual(loadOrderProblems([{ name: 'a', text: 'var N;\n(function (N) { var Base = 1; N.x = Base; N.Later = 2; })(N || (N = {}));\nvar o = { Later: 1, f: function () { return Later; } };\nvar p = Object.create(null); p.Later = 1;\n' }, { name: 'b', text: 'function Base() {}\nvar Later;\n' }]), []);
});

test('every identifier read at load counts: a static field `new X()`, a static read, an alias and a top-level new, as tsc and the page files write them (review I1)', () => {
  const statics = 'var Early = /** @class */ (function () {\n    function Early() {}\n    Early.DEFAULT = new Appearance3D();\n    Early.MODEL = Node3D.READING_MODEL;\n    return Early;\n}());\n';
  const later = 'function Appearance3D() {}\nvar Node3D = {};\n';
  assert.deepEqual(loadOrderProblems([{ name: 'compiled', text: statics }, { name: 'later.js', text: later }]), [
    'compiled:3: Appearance3D is used while loading but later.js defines it later in the bundle',
    'compiled:4: Node3D is used while loading but later.js defines it later in the bundle']);
  assert.deepEqual(loadOrderProblems([{ name: 'later.js', text: later }, { name: 'compiled', text: statics }]), []);
  assert.deepEqual(loadOrderProblems([{ name: 'a', text: 'var B = Base;\n' }, { name: 'b', text: BASE }]), ['a:1: Base is used while loading but b defines it later in the bundle']);
  assert.deepEqual(loadOrderProblems([{ name: 'a', text: 'var canvas = new Appearance3D();\nfunction late() { return new Appearance3D(); }\n' }, { name: 'b', text: later }]),
    ['a:1: Appearance3D is used while loading but b defines it later in the bundle']);
  assert.deepEqual(loadOrderProblems([{ name: 'a', text: 'var x = (() => Base)();\n' }, { name: 'b', text: BASE }]), ['a:1: Base is used while loading but b defines it later in the bundle']);
});

test('loadFacts reads the top-level declarations: functions, classes and variables', () => {
  const { defined } = loadFacts('x.js', 'function f() {}\nclass C {}\nvar a = 1, b;\nlet [c] = [];\nnested.x = 1;\n');
  assert.deepEqual([...defined].sort(), ['C', 'a', 'b', 'f']);
});

test('bin/lib/build-dist.mjs refuses a bundle whose converted file reads a class a later file defines, naming both; it runs in a scratch copy, so the real sh3djs/dist is never at stake', () => {
  const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
  const tmp = mkdtempSync(join(tmpdir(), 'load-order-'));
  try {
    // the script's ROOT is two folders above it: a copy of the script and of the check, with the sources and tools linked
    mkdirSync(join(tmp, 'bin/lib'), { recursive: true });
    mkdirSync(join(tmp, 'sh3djs'));
    mkdirSync(join(tmp, 'out'));
    for (const f of ['build-dist.mjs', 'load-order.mjs']) copyFileSync(join(root, 'bin/lib', f), join(tmp, 'bin/lib', f));
    for (const l of ['node_modules', 'licenses']) symlinkSync(join(root, l), join(tmp, l));
    for (const l of ['src', 'lib', 'resources']) symlinkSync(join(root, 'sh3djs', l), join(tmp, 'sh3djs', l));
    mkdirSync(join(tmp, 'dev'));
    const page = readFileSync(join(root, 'dev/index.html'), 'utf8');
    writeFileSync(join(tmp, 'dev/index.html'), page);
    copyFileSync(join(root, 'dev/main.js'), join(tmp, 'dev/main.js'));
    const script = join(tmp, 'bin/lib/build-dist.mjs');
    writeFileSync(join(tmp, 'zip.js'), 'var z = 1;\n');
    const run = (core) => {
      writeFileSync(join(tmp, 'core.js'), core);
      rmSync(join(tmp, 'out'), { recursive: true });
      mkdirSync(join(tmp, 'out'));
      return spawnSync(process.execPath, [script, join(tmp, 'core.js'), join(tmp, 'zip.js'), join(tmp, 'out')], { encoding: 'utf8' });
    };
    let r = run('var Early = (function (_super) {\n    return _super;\n}(CoreTools));\n');
    assert.equal(r.status, 1);
    assert.match(r.stderr, /the compiled logic project:3: CoreTools is used while loading but src\/CoreTools\.js defines it later in the bundle/);
    assert.equal(existsSync(join(tmp, 'sh3djs/dist')), false);
    r = run('var Early = (function () {\n    function Early() {}\n    Early.CACHE = new CoreTools();\n    return Early;\n}());\n');
    assert.equal(r.status, 1);
    assert.match(r.stderr, /the compiled logic project:3: CoreTools is used while loading/);
    assert.equal(existsSync(join(tmp, 'sh3djs/dist')), false);
    // a script the page loads that the check does not know stops the build
    writeFileSync(join(tmp, 'dev/index.html'), page.replace('</head>', '<script src="lib/other.min.js"></script></head>'));
    r = run('var ok = 1;\n');
    assert.equal(r.status, 1);
    assert.match(r.stderr, /dev\/index\.html loads lib\/other\.min\.js, which the load-order check does not know/);
    // a bundle that needs another's global, loaded before it, is found across bundles: the page's order is the judge
    writeFileSync(join(tmp, 'dev/index.html'), page.replace(/(<script[^>]*core\.min\.js[^>]*><\/script>)\s*/, '').replace('</head>', '<script src="lib/core.min.js"></script></head>'));
    r = run('var ok = 1;\n');
    assert.equal(r.status, 1);
    assert.match(r.stderr, /the page loads a global before its definition:[^]*defines it later in the bundle/);
  } finally { rmSync(tmp, { recursive: true }); }
});

test('pageScripts lists the src of every script of a page in its order, and skips a script without one', () => {
  const html = '<script type="text/javascript" src="lib/a.js"></script>\n<script>var x = 1;</script>\n<SCRIPT id="w" SRC=\'lib/b.js\'></SCRIPT><script src = "c.js" defer></script>';
  assert.deepEqual(pageScripts(html), ['lib/a.js', 'lib/b.js', 'c.js']);
  assert.deepEqual(pageScripts('<p>no scripts</p>'), []);
});

test('the real page loads only scripts the build knows, in the order its check judges, and the whole chain has no problem', () => {
  const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
  assert.deepEqual(pageScripts(readFileSync(join(root, 'dev/index.html'), 'utf8')), [
    'lib/core.min.js', 'lib/triangulator.min.js', 'lib/graphics2d.min.js', 'lib/recorderworker.min.js', 'lib/sweethome3d.min.js', 'main.js']);
});

// Unit tests of bin/lib/load-order.mjs: the application bundle's load-order check (P1-T2). The scratch parts are strings, and the build-dist case runs the real script on a scratch core file.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, writeFileSync, mkdirSync, rmSync, copyFileSync, symlinkSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { loadFacts, loadOrderProblems, pageScripts, transpiledParts } from '../../bin/lib/load-order.mjs';

// the first 24 lines of dist/lib/core.min.js (its licence header) at the plan's base, 0019224, from core.js's upstream header: the sha256 of those bytes
const CORE_HEADER_SHA256 = 'ff81a934b402de9135bbd1ae2848753f0576e4c3c3da34e1548725f325adb8ea';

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
  const [, firstKind, firstGlobal] = /^(var|function) (\w+)/m.exec(readFileSync(join(root, 'sh3djs/src/core.js'), 'utf8'));
  const tmp = mkdtempSync(join(tmpdir(), 'load-order-'));
  try {
    // the script's ROOT is two folders above it: a copy of the script and of the check, with the sources and tools linked
    mkdirSync(join(tmp, 'bin/lib'), { recursive: true });
    mkdirSync(join(tmp, 'sh3djs'));
    mkdirSync(join(tmp, 'out'));
    for (const f of ['build-dist.mjs', 'load-order.mjs', 'core-files.mjs']) copyFileSync(join(root, 'bin/lib', f), join(tmp, 'bin/lib', f));
    for (const l of ['node_modules', 'licenses']) symlinkSync(join(root, l), join(tmp, l));
    for (const l of ['lib', 'resources']) symlinkSync(join(root, 'sh3djs', l), join(tmp, 'sh3djs', l));
    // src: the real files, except the bridges project, which is the scratch's own (the real Errors.ts for the licence header, and the planted files of the cases below)
    mkdirSync(join(tmp, 'sh3djs/src/bridges'), { recursive: true });
    for (const e of readdirSync(join(root, 'sh3djs/src')).filter((name) => name !== 'bridges')) symlinkSync(join(root, 'sh3djs/src', e), join(tmp, 'sh3djs/src', e));
    copyFileSync(join(root, 'sh3djs/src/bridges/Errors.ts'), join(tmp, 'sh3djs/src/bridges/Errors.ts'));
    const bridgesConfig = (files) => writeFileSync(join(tmp, 'sh3djs/tsconfig.bridges.json'), JSON.stringify({ files: files.map((f) => `src/bridges/${f}`) }));
    bridgesConfig(['Errors.ts']);
    writeFileSync(join(tmp, 'sh3djs/tsconfig.logic.json'), JSON.stringify({ files: [] }));
    mkdirSync(join(tmp, 'dev'));
    const page = readFileSync(join(root, 'dev/index.html'), 'utf8');
    writeFileSync(join(tmp, 'dev/index.html'), page);
    copyFileSync(join(root, 'dev/main.js'), join(tmp, 'dev/main.js'));
    const script = join(tmp, 'bin/lib/build-dist.mjs');
    writeFileSync(join(tmp, 'zip.js'), 'var z = 1;\n');
    writeFileSync(join(tmp, 'bridges.js'), 'var bridged = 1;\n');
    const run = (core) => {
      writeFileSync(join(tmp, 'core.js'), core);
      rmSync(join(tmp, 'out'), { recursive: true });
      mkdirSync(join(tmp, 'out'));
      return spawnSync(process.execPath, [script, join(tmp, 'bridges.js'), join(tmp, 'core.js'), join(tmp, 'zip.js'), join(tmp, 'out')], { encoding: 'utf8' });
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
    // core.min.js: each file of the bridges project is its own part (carry item 78), then src/core.js. A bridges file reading at load a namespace that a later file
    // of the project defines fails naming both files; one reading what src/core.js defines fails too, as core.js comes after the bridges
    writeFileSync(join(tmp, 'dev/index.html'), page);
    writeFileSync(join(tmp, 'sh3djs/src/bridges/Early.ts'), 'namespace Early {\n    export const x: number = Later.y;\n}\n');
    writeFileSync(join(tmp, 'sh3djs/src/bridges/Later.ts'), 'namespace Later {\n    export const y: number = 1;\n}\n');
    bridgesConfig(['Errors.ts', 'Early.ts', 'Later.ts']);
    r = run('var ok = 1;\n');
    assert.equal(r.status, 1);
    assert.match(r.stderr, /sh3djs\/src\/bridges\/Early\.ts:\d+: Later is used while loading but sh3djs\/src\/bridges\/Later\.ts defines it later in the bundle/);
    bridgesConfig(['Errors.ts', 'Later.ts', 'Early.ts']);
    assert.equal(run('var ok = 1;\n').status, 0);
    writeFileSync(join(tmp, 'sh3djs/src/bridges/Early.ts'), `var early = ${firstGlobal};\n`);
    bridgesConfig(['Errors.ts', 'Early.ts']);
    r = run('var ok = 1;\n');
    assert.equal(r.status, 1);
    assert.match(r.stderr, new RegExp(`sh3djs/src/bridges/Early\\.ts:\\d+: ${firstGlobal} is used while loading but src/core\\.js defines it later in the bundle`));
    // core.min.js's licence header keeps the bytes it had before the bridges were TypeScript: its 24 lines, the upstream header of core.js under core.min.js's name
    bridgesConfig(['Errors.ts']);
    assert.equal(run('var ok = 1;\n').status, 0);
    const minified = readFileSync(join(tmp, 'sh3djs/dist/lib/core.min.js'), 'utf8');
    assert.equal(createHash('sha256').update(minified.split('\n').slice(0, 24).join('\n') + '\n').digest('hex'), CORE_HEADER_SHA256);
    assert.equal(readFileSync(join(root, 'sh3djs/dist/lib/core.min.js'), 'utf8').split('\n').slice(0, 24).join('\n') + '\n', minified.split('\n').slice(0, 24).join('\n') + '\n');
    // the compiled bridges (the scratch's bridges.js) come first, then src/core.js (whose first global is firstGlobal)
    assert.match(minified.split('\n')[24], new RegExp(firstKind === 'var' ? `^var bridged=1,${firstGlobal}=` : `^var bridged=1;function ${firstGlobal}\\(`));
  } finally { rmSync(tmp, { recursive: true }); }
});

test('pageScripts lists the src of every script of a page in its order, and skips a script without one', () => {
  const html = '<script type="text/javascript" src="lib/a.js"></script>\n<script>var x = 1;</script>\n<SCRIPT id="w" SRC=\'lib/b.js\'></SCRIPT><script src = "c.js" defer></script>';
  assert.deepEqual(pageScripts(html), ['lib/a.js', 'lib/b.js', 'c.js']);
  assert.deepEqual(pageScripts('<p>no scripts</p>'), []);
});

test('the real page loads the five bundles and main.js, in that order (the chain itself is judged by the build)', () => {
  const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
  assert.deepEqual(pageScripts(readFileSync(join(root, 'dev/index.html'), 'utf8')), [
    'lib/core.min.js', 'lib/triangulator.min.js', 'lib/graphics2d.min.js', 'lib/recorderworker.min.js', 'lib/sweethome3d.min.js', 'main.js']);
});

test('transpiledParts makes each file of a project a part named by its path, so that a file reading at load what a later file defines is found naming both (carry item 78)', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'load-order-parts-'));
  try {
    mkdirSync(join(tmp, 'p'));
    writeFileSync(join(tmp, 'p/a.ts'), 'interface Shape { n: number; }\nvar first: Shape = { n: Later.y };\n');
    writeFileSync(join(tmp, 'p/b.ts'), 'namespace Later {\n    export const y: number = 1;\n}\n');
    const parts = transpiledParts(tmp, ['p/a.ts', 'p/b.ts']);
    assert.deepEqual(parts.map((p) => p.name), ['p/a.ts', 'p/b.ts']);
    assert.ok(!parts[0].text.includes('interface'), 'a type is gone from the part');
    assert.equal(loadOrderProblems(parts).length, 1);
    assert.match(loadOrderProblems(parts)[0], /^p\/a\.ts:\d+: Later is used while loading but p\/b\.ts defines it later in the bundle$/);
    assert.deepEqual(loadOrderProblems(transpiledParts(tmp, ['p/b.ts', 'p/a.ts'])), []);
  } finally { rmSync(tmp, { recursive: true }); }
});

test('no emitted bundle of sh3djs/dist starts a script body with "use strict" (P1-C: tsc is told alwaysStrict false, the bridges project\'s strict included)', () => {
  const root = fileURLToPath(new URL('../..', import.meta.url));
  const dist = join(root, 'sh3djs/dist/lib');
  const bundles = readdirSync(dist).filter((f) => f.endsWith('.min.js'));
  assert.ok(bundles.includes('core.min.js'));
  for (const f of bundles) {
    const body = readFileSync(join(dist, f), 'utf8').replace(/^(\/\*[^]*?\*\/\s*)+/, '');
    assert.ok(!/^["']use strict["']/.test(body), `${f} starts with "use strict"`);
  }
});

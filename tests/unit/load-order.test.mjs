// Unit tests of bin/lib/load-order.mjs: the application bundle's load-order check (P1-T2). The scratch parts are strings, and the build-dist case runs the real script on a scratch core file.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, writeFileSync, mkdirSync, rmSync, copyFileSync, symlinkSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { PROJECTS, projectFiles } from '../../bin/lib/core-files.mjs';
import { chainProblems, listedOrderProblems, loadFacts, loadOrderProblems, pageScripts, transpiledParts } from '../../bin/lib/load-order.mjs';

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
  const tmp = mkdtempSync(join(tmpdir(), 'load-order-'));
  try {
    // the script's ROOT is two folders above it: a copy of the script and of the check, with the sources and tools linked
    mkdirSync(join(tmp, 'bin/lib'), { recursive: true });
    mkdirSync(join(tmp, 'sh3djs'));
    mkdirSync(join(tmp, 'out'));
    for (const f of ['build-dist.mjs', 'load-order.mjs', 'core-files.mjs', 'global-names.mjs', 'build-three.mjs']) copyFileSync(join(root, 'bin/lib', f), join(tmp, 'bin/lib', f));
    for (const l of ['node_modules', 'licenses']) symlinkSync(join(root, l), join(tmp, l));
    for (const l of ['lib', 'resources']) symlinkSync(join(root, 'sh3djs', l), join(tmp, 'sh3djs', l));
    // src: the real files, except the bridges project, which is the scratch's own (the real Errors.ts for the licence header, and the planted files of the cases below)
    mkdirSync(join(tmp, 'sh3djs/src/bridges'), { recursive: true });
    for (const e of readdirSync(join(root, 'sh3djs/src')).filter((name) => name !== 'bridges' && name !== 'recorder' && name !== 'graphics2d' && name !== 'view' && name !== 'ui')) symlinkSync(join(root, 'sh3djs/src', e), join(tmp, 'sh3djs/src', e));
    copyFileSync(join(root, 'sh3djs/src/bridges/Errors.ts'), join(tmp, 'sh3djs/src/bridges/Errors.ts'));
    const bridgesConfig = (files) => writeFileSync(join(tmp, 'sh3djs/tsconfig.bridges.json'), JSON.stringify({ files: files.map((f) => `src/bridges/${f}`) }));
    bridgesConfig(['Errors.ts']);
    // the logic project: its files, planted by the cases below
    mkdirSync(join(tmp, 'sh3djs/src/logic'), { recursive: true });
    const logicConfig = (files) => writeFileSync(join(tmp, 'sh3djs/tsconfig.logic.json'), JSON.stringify({ files: files.map((f) => `src/logic/${f}`) }));
    logicConfig([]);
    // the ui project: its files, planted by the cases below
    mkdirSync(join(tmp, 'sh3djs/src/ui'), { recursive: true });
    const uiConfig = (files) => writeFileSync(join(tmp, 'sh3djs/tsconfig.ui.json'), JSON.stringify({ files: files.map((f) => `src/ui/${f}`) }));
    // the application's file is the real one: the scripts' licence header is made from its own
    copyFileSync(join(root, 'sh3djs/src/ui/SweetHome3DJSApplication.ts'), join(tmp, 'sh3djs/src/ui/SweetHome3DJSApplication.ts'));
    uiConfig(['SweetHome3DJSApplication.ts']);
    // the zip project: its files, planted by the cases below
    mkdirSync(join(tmp, 'sh3djs/src/zip'), { recursive: true });
    const zipConfig = (files) => writeFileSync(join(tmp, 'sh3djs/tsconfig.zip.json'), JSON.stringify({ files: files.map((f) => `src/zip/${f}`) }));
    zipConfig([]);
    // the recorder project: its files, planted by the cases below
    mkdirSync(join(tmp, 'sh3djs/src/recorder'), { recursive: true });
    const recorderConfig = (files) => writeFileSync(join(tmp, 'sh3djs/tsconfig.recorder.json'), JSON.stringify({ files: files.map((f) => `src/recorder/${f}`) }));
    recorderConfig([]);
    // the graphics2d project: no file
    mkdirSync(join(tmp, 'sh3djs/src/graphics2d'), { recursive: true });
    writeFileSync(join(tmp, 'sh3djs/src/graphics2d/Graphics2D.ts'), '/*\n * h\n *\n * x\n */\n');
    writeFileSync(join(tmp, 'sh3djs/tsconfig.graphics2d.json'), JSON.stringify({ files: ['src/graphics2d/Graphics2D.ts'] }));
    // the triangulator project: the real file and config (the symlinked src/triangulator holds the real header the minified file's is made from)
    copyFileSync(join(root, 'sh3djs/tsconfig.triangulator.json'), join(tmp, 'sh3djs/tsconfig.triangulator.json'));
    // the view project: no file (its config is absent, as a commit before the project has none)
    mkdirSync(join(tmp, 'page'));
    const page = readFileSync(join(root, 'page/index.html'), 'utf8');
    writeFileSync(join(tmp, 'page/index.html'), page);
    copyFileSync(join(root, 'page/main.js'), join(tmp, 'page/main.js'));
    const script = join(tmp, 'bin/lib/build-dist.mjs');
    // what bin/lib/compile-projects.mjs writes: one script per project
    mkdirSync(join(tmp, 'compiled'));
    writeFileSync(join(tmp, 'compiled/Zip.js'), 'var z = 1;\n');
    writeFileSync(join(tmp, 'compiled/Recorder.js'), 'var rec = 1;\n');
    writeFileSync(join(tmp, 'compiled/Bridges.js'), 'var bridged = 1;\n');
    writeFileSync(join(tmp, 'compiled/Graphics2D.js'), 'var g2d = 1;\n');
    writeFileSync(join(tmp, 'compiled/Triangulator.js'), 'var tri = 1;\n');
    writeFileSync(join(tmp, 'compiled/View.js'), 'var viewed = 1;\n');
    writeFileSync(join(tmp, 'compiled/Three.js'), 'var threed = 1;\n');
    writeFileSync(join(tmp, 'compiled/UI.js'), 'var uied = 1;\n');
    const run = (core) => {
      writeFileSync(join(tmp, 'compiled/SweetHome3D.js'), core);
      rmSync(join(tmp, 'out'), { recursive: true });
      mkdirSync(join(tmp, 'out'));
      return spawnSync(process.execPath, [script, join(tmp, 'compiled'), join(tmp, 'out')], { encoding: 'utf8' });
    };
    // the logic project: each file is its own part (carry item 78, P3c-G), the compiled script's text is not what the check reads. A logic file
    // whose `extends` or static field reads a page file's class that comes later fails naming both files
    writeFileSync(join(tmp, 'sh3djs/src/logic/Early.ts'), 'class Early extends SweetHome3DJSApplication {\n}\n');
    logicConfig(['Early.ts']);
    let r = run('var ok = 1;\n');
    assert.equal(r.status, 1);
    assert.match(r.stderr, /sh3djs\/src\/logic\/Early\.ts:\d+: SweetHome3DJSApplication is used while loading but sh3djs\/src\/ui\/SweetHome3DJSApplication\.ts defines it later in the bundle/);
    assert.equal(existsSync(join(tmp, 'sh3djs/dist')), false);
    writeFileSync(join(tmp, 'sh3djs/src/logic/Early.ts'), 'class Early {\n    static CACHE: unknown = new SweetHome3DJSApplication();\n}\n');
    r = run('var ok = 1;\n');
    assert.equal(r.status, 1);
    assert.match(r.stderr, /sh3djs\/src\/logic\/Early\.ts:\d+: SweetHome3DJSApplication is used while loading/);
    assert.equal(existsSync(join(tmp, 'sh3djs/dist')), false);
    // a logic file reading at load a namespace that a later file of the logic project defines: both names in the message; the other order passes
    writeFileSync(join(tmp, 'sh3djs/src/logic/Early.ts'), 'namespace LogicEarly {\n    export const x: number = LogicLater.y;\n}\n');
    writeFileSync(join(tmp, 'sh3djs/src/logic/Later.ts'), 'namespace LogicLater {\n    export const y: number = 1;\n}\n');
    logicConfig(['Early.ts', 'Later.ts']);
    r = run('var ok = 1;\n');
    assert.equal(r.status, 1);
    assert.match(r.stderr, /sh3djs\/src\/logic\/Early\.ts:\d+: LogicLater is used while loading but sh3djs\/src\/logic\/Later\.ts defines it later in the bundle/);
    logicConfig(['Later.ts', 'Early.ts']);
    assert.equal(run('var ok = 1;\n').status, 0);
    // the ui project (P6-A): each file is its own part, after the logic, view and three projects the application last. A ui file that reads at load the application's class
    // (which comes later) fails naming both; one that reads a namespace of a later file of its own project fails naming both, and passes in the other order
    writeFileSync(join(tmp, 'sh3djs/src/ui/Early.ts'), 'class UiEarly extends SweetHome3DJSApplication {\n}\n');
    uiConfig(['Early.ts', 'SweetHome3DJSApplication.ts']);
    r = run('var ok = 1;\n');
    assert.equal(r.status, 1);
    assert.match(r.stderr, /sh3djs\/src\/ui\/Early\.ts:\d+: SweetHome3DJSApplication is used while loading but sh3djs\/src\/ui\/SweetHome3DJSApplication\.ts defines it later in the bundle/);
    writeFileSync(join(tmp, 'sh3djs/src/ui/Early.ts'), 'namespace UiEarly {\n    export const x: number = UiLater.y;\n}\n');
    writeFileSync(join(tmp, 'sh3djs/src/ui/Later.ts'), 'namespace UiLater {\n    export const y: number = 1;\n}\n');
    uiConfig(['Early.ts', 'Later.ts']);
    r = run('var ok = 1;\n');
    assert.equal(r.status, 1);
    assert.match(r.stderr, /sh3djs\/src\/ui\/Early\.ts:\d+: UiLater is used while loading but sh3djs\/src\/ui\/Later\.ts defines it later in the bundle/);
    uiConfig(['Later.ts', 'Early.ts']);
    assert.equal(run('var ok = 1;\n').status, 0);
    uiConfig([]);
    // a file tsc would write elsewhere than the list puts it (a reference directive) stops the build: the parts would not be the script's order
    writeFileSync(join(tmp, 'sh3djs/src/logic/Early.ts'), '/// <reference path="Later.ts" />\nnamespace LogicEarly {\n    export const x: number = 1;\n}\n');
    logicConfig(['Early.ts', 'Later.ts']);
    r = run('var ok = 1;\n');
    assert.equal(r.status, 1);
    assert.match(r.stderr, /the logic project's files are not written in the order it lists them:\nsh3djs\/src\/logic\/Early\.ts: Later\.ts would make tsc write it in another place/);
    logicConfig([]);
    // a script the page loads that the check does not know stops the build
    writeFileSync(join(tmp, 'page/index.html'), page.replace('</head>', '<script src="lib/other.min.js"></script></head>'));
    r = run('var ok = 1;\n');
    assert.equal(r.status, 1);
    assert.match(r.stderr, /page\/index\.html loads lib\/other\.min\.js, which the load-order check does not know/);
    // a bundle that needs another's global, loaded before it, is found across bundles: the page's order is the judge
    writeFileSync(join(tmp, 'page/index.html'), page.replace(/(<script[^>]*core\.min\.js[^>]*><\/script>)\s*/, '').replace('</head>', '<script src="lib/core.min.js"></script></head>'));
    const names = ['Floats', 'Locales', 'Ints', 'Objects', 'Arrays', 'Collections', 'Enums', 'Strings', 'Chars', 'Doubles', 'Longs', 'Booleans', 'Angles', 'Currency', 'TimeZone', 'Collator', 'NumberFormat', 'DecimalFormat', 'EventObject'];
    for (const n of names) writeFileSync(join(tmp, `sh3djs/src/bridges/${n}.ts`), `namespace ${n} {\n    export const y: number = 1;\n}\n`);
    bridgesConfig(['Errors.ts', ...names.map((n) => `${n}.ts`)]);
    writeFileSync(join(tmp, 'sh3djs/src/logic/Reads.ts'), 'var ok: number = Locales.y;\n');
    logicConfig(['Reads.ts']);
    r = run('var ok = 1;\n');
    assert.equal(r.status, 1);
    assert.match(r.stderr, /the page loads a global before its definition:[^]*sh3djs\/src\/logic\/Reads\.ts:\d+: Locales is used while loading but sh3djs\/src\/bridges\/Locales\.ts defines it later in the bundle/);
    logicConfig([]);
    // core.min.js: each file of the bridges project is its own part (carry item 78). A bridges file reading at load a namespace that a later file
    // of the project defines fails naming both files
    writeFileSync(join(tmp, 'page/index.html'), page);
    writeFileSync(join(tmp, 'sh3djs/src/bridges/Early.ts'), 'namespace Early {\n    export const x: number = Later.y;\n}\n');
    writeFileSync(join(tmp, 'sh3djs/src/bridges/Later.ts'), 'namespace Later {\n    export const y: number = 1;\n}\n');
    bridgesConfig(['Errors.ts', 'Early.ts', 'Later.ts']);
    r = run('var ok = 1;\n');
    assert.equal(r.status, 1);
    assert.match(r.stderr, /sh3djs\/src\/bridges\/Early\.ts:\d+: Later is used while loading but sh3djs\/src\/bridges\/Later\.ts defines it later in the bundle/);
    bridgesConfig(['Errors.ts', 'Later.ts', 'Early.ts']);
    assert.equal(run('var ok = 1;\n').status, 0);
    // zip.min.js: each file of the zip project is its own part (P3b-G). A zip file reading at load a global that a later file of the project defines fails naming both files
    writeFileSync(join(tmp, 'sh3djs/src/zip/Early.ts'), 'namespace ZipEarly {\n    export const x: number = ZipLater.y;\n}\n');
    writeFileSync(join(tmp, 'sh3djs/src/zip/Later.ts'), 'namespace ZipLater {\n    export const y: number = 1;\n}\n');
    bridgesConfig(['Errors.ts']);
    zipConfig(['Early.ts', 'Later.ts']);
    r = run('var ok = 1;\n');
    assert.equal(r.status, 1);
    assert.match(r.stderr, /sh3djs\/src\/zip\/Early\.ts:\d+: ZipLater is used while loading but sh3djs\/src\/zip\/Later\.ts defines it later in the bundle/);
    zipConfig(['Later.ts', 'Early.ts']);
    assert.equal(run('var ok = 1;\n').status, 0);
    // the page's chain lists lib/zip.min.js and the check knows it: the zip script is part of the page's order, after core.min.js, so a zip file may read a bridge...
    assert.match(page, /lib\/core\.min\.js[^]*lib\/zip\.min\.js[^]*lib\/sweethome3d\.min\.js/);
    writeFileSync(join(tmp, 'sh3djs/src/bridges/Locales.ts'), 'namespace Locales {\n    export const y: number = 1;\n}\n');
    bridgesConfig(['Errors.ts', 'Locales.ts']);
    writeFileSync(join(tmp, 'sh3djs/src/zip/Reads.ts'), 'namespace ZipReads {\n    export const x: number = Locales.y;\n}\n');
    zipConfig(['Reads.ts']);
    rmSync(join(tmp, 'sh3djs/dist'), { recursive: true });
    // ... on the page, where core.min.js loads first, and is refused in the worker, whose chain has no core.min.js: it names the worker's chain
    r = run('var ok = 1;\n');
    assert.equal(r.status, 1);
    assert.match(r.stderr, /the recorder's worker reads a global it does not load:/);
    assert.match(r.stderr, /sh3djs\/src\/zip\/Reads\.ts:\d+: Locales is used while loading but sh3djs\/src\/bridges\/Locales\.ts defines it and the worker's chain \(lib\/zip\.min\.js, lib\/recorderworker\.min\.js\) does not load it/);
    assert.doesNotMatch(r.stderr, /the page loads a global before its definition/);
    assert.equal(existsSync(join(tmp, 'sh3djs/dist')), false);
    // a zip.min.js the page does not load is not the check's to judge; one the check does not know stops the build, as any script
    zipConfig([]);
    bridgesConfig(['Errors.ts']);
    assert.equal(run('var ok = 1;\n').status, 0);
    // recorderworker.min.js: each file of the recorder project is its own part (P3b-G), and the worker's chain refuses one that reads a bridge at load
    writeFileSync(join(tmp, 'sh3djs/src/recorder/Early.ts'), 'namespace RecEarly {\n    export const x: number = RecLater.y;\n}\n');
    writeFileSync(join(tmp, 'sh3djs/src/recorder/Later.ts'), 'namespace RecLater {\n    export const y: number = 1;\n}\n');
    recorderConfig(['Early.ts', 'Later.ts']);
    r = run('var ok = 1;\n');
    assert.equal(r.status, 1);
    assert.match(r.stderr, /sh3djs\/src\/recorder\/Early\.ts:\d+: RecLater is used while loading but sh3djs\/src\/recorder\/Later\.ts defines it later in the bundle/);
    recorderConfig(['Later.ts', 'Early.ts']);
    assert.equal(run('var ok = 1;\n').status, 0);
    // recorderworker.min.js is the compiled recorder project alone, under the licence header
    const worker = readFileSync(join(tmp, 'sh3djs/dist/lib/recorderworker.min.js'), 'utf8');
    assert.match(worker.split('\n').slice(0, 19).join('\n'), /recorderworker\.min\.js {2}version 7\.5\.2/);
    assert.ok(worker.indexOf('var rec=1;') > 0);
    writeFileSync(join(tmp, 'sh3djs/src/bridges/Locales.ts'), 'namespace Locales {\n    export const y: number = 1;\n}\n');
    bridgesConfig(['Errors.ts', 'Locales.ts']);
    writeFileSync(join(tmp, 'sh3djs/src/recorder/Reads.ts'), 'namespace RecReads {\n    export const x: number = Locales.y;\n}\n');
    recorderConfig(['Reads.ts']);
    r = run('var ok = 1;\n');
    assert.equal(r.status, 1);
    assert.match(r.stderr, /sh3djs\/src\/recorder\/Reads\.ts:\d+: Locales is used while loading but sh3djs\/src\/bridges\/Locales\.ts defines it and the worker's chain/);
    recorderConfig([]);
    bridgesConfig(['Errors.ts']);
    assert.equal(run('var ok = 1;\n').status, 0);
    // zip.min.js is the compiled zip project alone, minified, under the licence header the application's bundles have
    const zipMin = readFileSync(join(tmp, 'sh3djs/dist/lib/zip.min.js'), 'utf8');
    assert.match(zipMin.split('\n').slice(0, 19).join('\n'), /zip\.min\.js {2}version 7\.5\.2/);
    assert.equal(zipMin.split('\n').slice(19).join('\n'), 'var z=1;\n');
    // core.min.js's licence header keeps the bytes it had before the bridges were TypeScript: its 24 lines, the upstream header of core.js under core.min.js's name
    bridgesConfig(['Errors.ts']);
    assert.equal(run('var ok = 1;\n').status, 0);
    const minified = readFileSync(join(tmp, 'sh3djs/dist/lib/core.min.js'), 'utf8');
    assert.equal(createHash('sha256').update(minified.split('\n').slice(0, 24).join('\n') + '\n').digest('hex'), CORE_HEADER_SHA256);
    assert.equal(readFileSync(join(root, 'sh3djs/dist/lib/core.min.js'), 'utf8').split('\n').slice(0, 24).join('\n') + '\n', minified.split('\n').slice(0, 24).join('\n') + '\n');
    // core.min.js is the compiled bridges (the scratch's bridges.js) alone, minified
    assert.equal(minified.split('\n').slice(24).join('\n'), 'var bridged=1;\n');
  } finally { rmSync(tmp, { recursive: true }); }
});

test('chainProblems: a global read at load that no earlier part of the chain defines and another script of the page does is missing in the chain (the recorder worker, P3b-G); one the chain defines, or no script does, is fine', () => {
  const chain = 'the worker\'s chain';
  const other = [{ name: 'core.js', text: 'function Locales() {}\nvar Floats = {};\n' }];
  const reads = (text) => chainProblems([{ name: 'a.js', text }], other, chain);
  assert.deepEqual(reads('var l = Locales;\n'), ['a.js:1: Locales is used while loading but core.js defines it and the worker\'s chain does not load it']);
  assert.deepEqual(reads('var x = 1;\nSub.prototype = Object.create(Floats.prototype);\n'), ['a.js:2: Floats is used while loading but core.js defines it and the worker\'s chain does not load it']);
  // read inside a function that does not run at load, defined by the chain itself, or defined by no script (the browser's): none
  assert.deepEqual(reads('function f() { return Locales; }\n'), []);
  assert.deepEqual(reads('function Locales() {}\nvar l = Locales;\n'), []);
  assert.deepEqual(reads('var d = document;\n'), []);
  // an earlier part of the chain defines it
  assert.deepEqual(chainProblems([{ name: 'first.js', text: 'function Locales() {}\n' }, { name: 'a.js', text: 'var l = Locales;\n' }], other, chain), []);
  // a later part of the chain defining it is loadOrderProblems's to report, not this check's
  assert.deepEqual(chainProblems([{ name: 'a.js', text: 'var l = Locales;\n' }, { name: 'later.js', text: 'function Locales() {}\n' }], other, chain), []);
  assert.deepEqual(chainProblems([], other, chain), []);
});

test('pageScripts lists the src of every script of a page in its order, and skips a script without one', () => {
  const html = '<script type="text/javascript" src="lib/a.js"></script>\n<script>var x = 1;</script>\n<SCRIPT id="w" SRC=\'lib/b.js\'></SCRIPT><script src = "c.js" defer></script>';
  assert.deepEqual(pageScripts(html), ['lib/a.js', 'lib/b.js', 'c.js']);
  assert.deepEqual(pageScripts('<p>no scripts</p>'), []);
});

test('the real page loads the six bundles, three.min.js and main.js, in that order, the zip library right after core.min.js (the chain itself is judged by the build)', () => {
  const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
  assert.deepEqual(pageScripts(readFileSync(join(root, 'page/index.html'), 'utf8')), [
    'lib/core.min.js', 'lib/zip.min.js', 'lib/triangulator.min.js', 'lib/graphics2d.min.js', 'lib/recorderworker.min.js', 'lib/three.min.js', 'lib/sweethome3d.min.js', 'main.js']);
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

test('listedOrderProblems: a file with a reference directive or an import is written by tsc elsewhere than the list puts it; the real logic project has none', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'load-order-listed-'));
  try {
    mkdirSync(join(tmp, 'p'));
    writeFileSync(join(tmp, 'p/plain.ts'), 'namespace A {\n    export const y: number = 1;\n}\n');
    writeFileSync(join(tmp, 'p/ref.ts'), '/// <reference path="plain.ts" />\nnamespace B {}\n');
    writeFileSync(join(tmp, 'p/imp.ts'), "import { y } from './plain';\nexport const z = y;\n");
    assert.deepEqual(listedOrderProblems(tmp, ['p/plain.ts']), []);
    assert.deepEqual(listedOrderProblems(tmp, ['p/plain.ts', 'p/ref.ts', 'p/imp.ts']), [
      "p/ref.ts: plain.ts would make tsc write it in another place than the project's list, which the load-order check follows",
      "p/imp.ts: ./plain would make tsc write it in another place than the project's list, which the load-order check follows"]);
  } finally { rmSync(tmp, { recursive: true }); }
  const root = fileURLToPath(new URL('../..', import.meta.url));
  for (const project of PROJECTS) assert.deepEqual(listedOrderProblems(root, projectFiles(root).filter((f) => f.project === project.name).map((f) => f.path)), [], project.name);
});

test('every emitted bundle of sh3djs/dist starts its script body with "use strict": no page file is JavaScript any more (P1-C, page-code wave plan 7, step 6)', () => {
  const root = fileURLToPath(new URL('../..', import.meta.url));
  const dist = join(root, 'sh3djs/dist/lib');
  // three.min.js is not ours: esbuild bundles the library's own modules into one IIFE, under a directive of its own
  const bundles = readdirSync(dist).filter((f) => f.endsWith('.min.js') && f !== 'three.min.js');
  assert.ok(bundles.includes('core.min.js'));
  for (const f of bundles) {
    const body = readFileSync(join(dist, f), 'utf8').replace(/^(\/\*[^]*?\*\/\s*)+/, '');
    assert.ok(/^["']use strict["']/.test(body), `${f} starts with "use strict"`);
  }
});

// Unit tests of bin/lib/bridge-names.mjs, the table and the scanner of the bridge names core.js held (page-code wave, plan 3, P3-T1).
// The sources are small snippets written to a scratch folder; the collision case runs on the real tree.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BRIDGE_NAMES, FAMILIES, COLLISION_LIBS, bridgeNameReferences, bridgeNameFiles, bridgeNameCollisions, bridgeStringMentions } from '../../bin/lib/bridge-names.mjs';

const SCRIPT = fileURLToPath(new URL('../../bin/lib/bridge-names.mjs', import.meta.url));

function scratch(files) {
  const dir = mkdtempSync(join(tmpdir(), 'bridge-names-'));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
  return dir;
}
const scan = (files, family) => {
  const dir = scratch(files);
  try { return bridgeNameReferences(dir, Object.keys(files), family).map(({ line, old, kind, path }) => ({ path, line, old, kind })); } finally { rmSync(dir, { recursive: true }); }
};

test('the table: each family is named, every plain name differs from its old name, a moved member has its object and member', () => {
  assert.equal(BRIDGE_NAMES.length, 37);
  const olds = BRIDGE_NAMES.map((e) => e.old);
  assert.equal(new Set(olds).size, olds.length);
  for (const e of BRIDGE_NAMES) {
    assert.ok(FAMILIES.includes(e.family), e.old);
    assert.notEqual(e.name, e.old);
    if (e.member) assert.ok(e.old.endsWith(`.${e.member}`) && e.old.includes('.'), e.old);
  }
  const named = (old) => BRIDGE_NAMES.find((e) => e.old === old);
  assert.equal(named('System.arraycopy').name, 'Arrays.arraycopy');
  assert.equal(named('Math.signum').name, 'Math.sign');
  assert.equal(named('NumberFormatException').name, 'NumberFormatError');
  assert.equal(named('parseJavaInteger').name, 'Ints.parseInRange');
});

test('a global is found with its line; a member, a property name, a lookalike, a shadow, a comment, a string and a template are not', () => {
  const refs = scan({
    'sh3djs/src/a.js': [
      'var s = Float.toString(x);',
      'throw new IllegalArgumentException("m");',
      'var a = GeomPath2D.Float;',
      'var b = new Point2D.Float();',
      'var c = new Float32Array(2);',
      '// Float in a line comment',
      '/* Float',
      '   in a block comment */',
      'var d = "Float", e = `Float ${1}`;',
      'var o = { Float: 1 }; o.Float = 2;',
    ].join('\n'),
  });
  assert.deepEqual(refs, [
    { path: 'sh3djs/src/a.js', line: 1, old: 'Float', kind: 'use' },
    { path: 'sh3djs/src/a.js', line: 2, old: 'IllegalArgumentException', kind: 'use' },
  ]);
});

test('a local of the same name is not the global: a var, a parameter, a binding, an import', () => {
  const refs = scan({
    'sh3djs/src/local.js': 'var Float = 1;\nvar r = Float + 1;\nfunction f(Double) { return Double * 2; }\nfunction g() { const { Long } = o; return Long; }\n',
    'tests/unit/mod.test.mjs': "import { Integer } from './x.mjs';\nconst v = Integer.parseInt('1');\nlet Locale = 2;\nconst w = Locale + 1;\n",
  });
  assert.deepEqual(refs, []);
});

test('the harness: page.Float, page["Float"], a binding initialised from loadCore, a destructuring; a plain global use too', () => {
  const refs = scan({
    'tests/unit/h.test.mjs': [
      'const page = loadCore();',
      'const a = page.Float.toString(1);',
      'const b = page["Integer"].parseInt("1");',
      'const { Float, Long: L, notABridge } = loadCore({ stubs: [] });',
      'function t(page) { return new page.IllegalStateException("m"); }',
      'const core = await loadCore();',
      'const c = core.JavaString.trim(" ");',
      'const other = { Float: 1 }; const d = other.Float;',
      'const { Double } = other;',
    ].join('\n'),
    'sh3djs/src/g.js': 'var x = Float.toString(1);\n',
  });
  assert.deepEqual(refs, [
    { path: 'tests/unit/h.test.mjs', line: 2, old: 'Float', kind: 'harness' },
    { path: 'tests/unit/h.test.mjs', line: 3, old: 'Integer', kind: 'harness' },
    { path: 'tests/unit/h.test.mjs', line: 4, old: 'Float', kind: 'harness' },
    { path: 'tests/unit/h.test.mjs', line: 4, old: 'Long', kind: 'harness' },
    { path: 'tests/unit/h.test.mjs', line: 5, old: 'IllegalStateException', kind: 'harness' },
    { path: 'tests/unit/h.test.mjs', line: 7, old: 'JavaString', kind: 'harness' },
    { path: 'sh3djs/src/g.js', line: 1, old: 'Float', kind: 'use' },
  ]);
});

test('a local taken from the harness names the bridge at each use: const { Float } = page; const F = page.Long', () => {
  const refs = scan({
    'tests/unit/a.test.mjs': [
      'const page = loadCore();',
      'const { Float, Integer: I } = page;',
      'const L = page.Long;',
      'const x = Float.toString(1) + I.parseInt("1") + L.parseLong("1");',
      'const Double = 1; const y = Double + 1;',
    ].join('\n'),
  });
  assert.deepEqual(refs.map((r) => [r.line, r.old, r.kind]), [
    [2, 'Float', 'harness'], [2, 'Integer', 'harness'], [3, 'Long', 'harness'], [4, 'Float', 'harness'], [4, 'Integer', 'harness'], [4, 'Long', 'harness'],
  ]);
});

test('a moved member reached through a harness holder is found in every form', () => {
  const refs = scan({
    'tests/unit/holders.test.mjs': [
      "import vm from 'node:vm';",
      'const page = loadCore();',
      'const { System } = page;',
      'const a = System.identityHashCode(1);',
      'const S = page.System;',
      'const b = S.arraycopy(1);',
      "const PageMath = vm.runInContext('Math', page);",
      'const c = PageMath.signum(1);',
      'const { toRadians, roundToInt: ri } = PageMath;',
      'const d = toRadians(1) + ri(2);',
      "const PageBoolean = vm.runInContext('Boolean', loadCore());",
      "const e = PageBoolean.unbox(true, 'x');",
      "const f = vm.runInContext('Math', page).toDegrees(1);",
      'const { arraycopy } = page.System; arraycopy(1);',
      "const g = vm.runInContext('Date', page).now(); const h = S.length;",
      'function other(Math) { return Math.signum(1); }',
    ].join('\n'),
  });
  assert.deepEqual(refs.map((r) => [r.line, r.old, r.kind]), [
    [4, 'System.identityHashCode', 'harness'], [6, 'System.arraycopy', 'harness'], [8, 'Math.signum', 'harness'],
    [9, 'Math.toRadians', 'harness'], [9, 'Math.roundToInt', 'harness'], [10, 'Math.toRadians', 'harness'], [10, 'Math.roundToInt', 'harness'],
    [12, 'Boolean.unbox', 'harness'], [13, 'Math.toDegrees', 'harness'], [14, 'System.arraycopy', 'harness'], [14, 'System.arraycopy', 'harness'],
  ]);
});

test('a moved member is found as Object.member (the object alone is not a bridge); characterDigit.isDecimal is one reference, not two', () => {
  const refs = scan({
    'sh3djs/src/m.js': [
      'System.arraycopy(a, 0, b, 0, 1);',
      'var h = System.identityHashCode(o);',
      'var s = Math.signum(x) + Math.floor(x) + Math.PI;',
      'var u = Boolean.unbox(v, "b");',
      'var d = characterDigit("1", 10), e = characterDigit.isDecimal("1");',
      'var t = page.Math.toDegrees(1), z = page.System.arraycopy;',
      'var m = Math;',
    ].join('\n'),
  });
  assert.deepEqual(refs.map((r) => [r.line, r.old, r.kind]), [
    [1, 'System.arraycopy', 'use'], [2, 'System.identityHashCode', 'use'], [3, 'Math.signum', 'use'], [4, 'Boolean.unbox', 'use'],
    [5, 'characterDigit', 'use'], [5, 'characterDigit.isDecimal', 'use'], [6, 'Math.toDegrees', 'harness'], [6, 'System.arraycopy', 'harness'],
  ]);
});

test('a declaration in a declaring file is a declaration; a member declared in a d.ts interface or namespace too', () => {
  const refs = scan({
    'sh3djs/src/bridges/B.js': 'var Float = {};\nfunction characterDigit() {}\nMath.signum = function(v) {};\nFloat.toString = function() {};\n',
    'sh3djs/src/core/types/x.d.ts': 'declare namespace System { function arraycopy(a: number): void; }\ninterface Math { signum(v: number): number; }\ndeclare class IllegalArgumentException extends Error {}\n',
  });
  assert.deepEqual(refs.map((r) => [r.path.split('/').pop(), r.line, r.old, r.kind]), [
    ['B.js', 1, 'Float', 'declaration'], ['B.js', 2, 'characterDigit', 'declaration'], ['B.js', 3, 'Math.signum', 'declaration'], ['B.js', 4, 'Float', 'use'],
    ['x.d.ts', 1, 'System.arraycopy', 'declaration'], ['x.d.ts', 2, 'Math.signum', 'declaration'], ['x.d.ts', 3, 'IllegalArgumentException', 'declaration'],
  ]);
});

test('the file set is the java-names set; --family keeps one family', () => {
  const dir = scratch({ 'sh3djs/src/bridges/B.ts': 'export const a = 1;', 'sh3djs/src/p.js': 'var a = Float.x, b = new IllegalStateException();', 'tests/unit/fixtures/f.js': 'var a = Float.x;' });
  try {
    assert.deepEqual(bridgeNameFiles(dir), ['sh3djs/src/bridges/B.ts', 'sh3djs/src/p.js']);
    assert.deepEqual(bridgeNameReferences(dir, ['sh3djs/src/p.js'], 'errors').map((r) => r.old), ['IllegalStateException']);
    assert.deepEqual(bridgeNameReferences(dir, ['sh3djs/src/p.js'], 'numbers').map((r) => r.old), ['Float']);
  } finally { rmSync(dir, { recursive: true }); }
});

test('--family numbers --check exits 1, then 0 once fixed; an unknown family exits 2', () => {
  const dir = scratch({ 'sh3djs/src/p.js': 'var a = Float.toString(1);\n' });
  const run = (...args) => spawnSync(process.execPath, [SCRIPT, '--root', dir, ...args], { encoding: 'utf8' });
  try {
    assert.equal(run('--family', 'numbers', '--check').status, 1);
    assert.match(run('--family', 'numbers', '--check').stdout, /^sh3djs\/src\/p\.js:1: Float$/m);
    assert.equal(run('--family', 'errors', '--check').status, 0);
    assert.equal(run('--family', 'nope').status, 2);
    writeFileSync(join(dir, 'sh3djs/src/p.js'), 'var a = Floats.toString(1);\n');
    assert.equal(run('--family', 'numbers', '--check').status, 0);
    assert.equal(run('--check').status, 0);
  } finally { rmSync(dir, { recursive: true }); }
});

test('--strings lists code held in a string of a test, not a title or a Java identity', () => {
  const dir = scratch({
    'tests/unit/s.test.mjs': [
      "run('new IllegalArgumentException(\"m\")');",
      "run('x = Float.toString(1);');",
      "test('Float.toString prints the shortest digits', () => {});",
      "const n = ex.constructor.name === 'IllegalStateException';",
      "const j = 'java.lang.Float';",
    ].join('\n'),
  });
  try {
    assert.deepEqual(bridgeStringMentions(dir, ['tests/unit/s.test.mjs']).map((m) => m.line), [1, 2, 4]);
  } finally { rmSync(dir, { recursive: true }); }
});

test('the collision scope is the core and page declarations and lib.es5, lib.dom and lib.webworker: none collides on today\'s tree, a planted one is found', () => {
  assert.deepEqual(COLLISION_LIBS, ['lib.dom.d.ts', 'lib.webworker.d.ts', 'lib.es5.d.ts']);
  assert.deepEqual(bridgeNameCollisions(), []);
  // a file of the bridges project declares plain names (that is what a converted family is), so it never collides; nor does FloatPaths.ts, the logic project's file of the numbers family (P3-E)
  const dir = scratch({ 'sh3djs/src/p.js': 'function Strings() {}\nvar Floats = 1;\nvar Notes = 2;\n', 'page/main.js': 'var Chars = 1;\n', 'tests/unit/t.mjs': 'var Ints = 1;\n',
    'sh3djs/src/bridges/Errors.ts': 'var IllegalArgumentError = 1;\n', 'sh3djs/src/core/lib/geom/FloatPaths.ts': 'namespace FloatPaths {}\n' });
  try {
    assert.deepEqual(bridgeNameCollisions(dir), [
      { name: 'Chars', where: ['page/main.js'] }, { name: 'Floats', where: ['sh3djs/src/p.js'] }, { name: 'Strings', where: ['sh3djs/src/p.js'] },
    ]);
  } finally { rmSync(dir, { recursive: true }); }
});

test('the real tree holds no old bridge name in code, the gate of bin/check-build (P3-T6); a scratch copy with JavaString.trim(s) in a page file fails it and names the line', () => {
  assert.deepEqual(bridgeNameReferences(fileURLToPath(new URL('../..', import.meta.url)), bridgeNameFiles()), []);
  const dir = scratch({ 'sh3djs/src/Page.js': 'var a = 1;\nvar b = JavaString.trim(a);\n', 'sh3djs/src/bridges/Strings.ts': 'namespace Strings {}\n' });
  try {
    const run = spawnSync(process.execPath, [SCRIPT, '--root', dir, '--check', '--family', 'all'], { encoding: 'utf8' });
    assert.equal(run.status, 1);
    assert.match(run.stdout, /^sh3djs\/src\/Page\.js:2: JavaString$/m);
    assert.match(run.stdout, /^total: 1$/m);
    writeFileSync(join(dir, 'sh3djs/src/Page.js'), 'var a = 1;\nvar b = Strings.trim(a);\n');
    assert.equal(spawnSync(process.execPath, [SCRIPT, '--root', dir, '--check', '--family', 'all'], { encoding: 'utf8' }).status, 0);
  } finally { rmSync(dir, { recursive: true }); }
});

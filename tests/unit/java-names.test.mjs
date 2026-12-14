// Unit tests of bin/lib/java-names.mjs, the scanner of the java.*, javax.* and sun.* names the code still holds (page-code wave, plan 2, P2-T1).
// The sources are small snippets written to a scratch folder; the collision case runs on the real tree.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync, readFileSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { javaNameReferences, javaNameFiles, flattenedNameCollisions, referencesIn, areaOf, familyOf, refFamily, javaStringMentions, libraryDeclarations, RULED_NAMES } from '../../bin/lib/java-names.mjs';
import { TS_NAMES } from '../../bin/lib/java-signatures.mjs';

const SCRIPT = fileURLToPath(new URL('../../bin/lib/java-names.mjs', import.meta.url));

function scratch(files) {
  const dir = mkdtempSync(join(tmpdir(), 'java-names-'));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
  return dir;
}

test('a qualified name in code is found once with its line, cut at the declaration; comments, strings and templates are not code', () => {
  const dir = scratch({
    'sh3djs/src/core/a.ts': [
      'const a = new java.awt.geom.Area();',
      '// java.awt.geom.Area in a line comment',
      '/* java.awt.geom.Area',
      '   in a block comment */',
      'const s = "java.awt.geom.Area";',
      "const t = 'java.awt.geom.Area';",
      'const u = `java.awt.geom.Area`;',
      'const w = java.awt.geom.Rectangle2D.Double;',
    ].join('\n'),
  });
  try {
    assert.deepEqual(javaNameReferences(dir, ['sh3djs/src/core/a.ts']), [
      { path: 'sh3djs/src/core/a.ts', line: 1, name: 'java.awt.geom.Area', kind: 'use' },
      { path: 'sh3djs/src/core/a.ts', line: 8, name: 'java.awt.geom.Rectangle2D', kind: 'use' },
    ]);
  } finally { rmSync(dir, { recursive: true }); }
});

test('type names and import aliases are found, through an object too (`page.java.awt.geom.Area`); a variable named java is not', () => {
  const refs = referencesIn('x.ts', [
    'import Area = java.awt.geom.Area;',
    'let p: java.awt.geom.Path2D;',
    'const q = foo.java.awt.geom.Area;',
    'const java = { map: 1 }; const r = java.map;',
    'const t = `${sun.awt.geom.Curve}`;',
    'const { Area } = lib.java.awt.geom; const m = getLib().java.math.BigDecimal;',
    'const e = obj.sun.misc; const n = java.awt;',
  ].join('\n'));
  assert.deepEqual(refs, [
    { line: 1, name: 'java.awt.geom.Area', kind: 'use' },
    { line: 2, name: 'java.awt.geom.Path2D', kind: 'use' },
    { line: 3, name: 'java.awt.geom.Area', kind: 'use' },
    { line: 5, name: 'sun.awt.geom.Curve', kind: 'use' },
    { line: 6, name: 'java.awt.geom', kind: 'use' },
    { line: 6, name: 'java.math.BigDecimal', kind: 'use' },
    { line: 7, name: 'sun.misc', kind: 'use' },
    { line: 7, name: 'java.awt', kind: 'use' },
  ]);
});

test('a root used alone in page or core code is a bare reference (typeof java, java["awt"], window.java, a local); a member or a key named java, a chain and a test are not (P2-T1-3)', () => {
  const page = referencesIn('sh3djs/src/p.js', [
    'if (typeof java === "undefined") {}',               // 1
    'const a = java["awt"];',                            // 2
    'const b = window.java;',                            // 3
    'const c = globalThis.sun, d = self.javax;',         // 4 (twice)
    'const e = obj.java, f = { java: 1 }, g = { javax() {} };',  // none: members and keys
    'const h = java.awt.geom.Area, i = window.java.awt.Shape;',  // 6: chains, not bare
    'function j(sun) { return sun; }',                   // 7 (twice: the parameter and its use)
    'const k = java;',                                   // 8
    'const l = window["java"], m = globalThis["javax"].swing, n = window["Area"];',  // 9 (twice)
  ].join('\n'));
  assert.deepEqual(page.map((r) => [r.line, r.name, r.kind]), [
    [1, 'java', 'bare'], [2, 'java', 'bare'], [3, 'java', 'bare'], [4, 'sun', 'bare'], [4, 'javax', 'bare'],
    [6, 'java.awt.geom.Area', 'use'], [6, 'java.awt.Shape', 'use'], [7, 'sun', 'bare'], [7, 'sun', 'bare'], [8, 'java', 'bare'], [9, 'java', 'bare'], [9, 'javax', 'bare'],
  ]);
  const core = referencesIn('sh3djs/src/core/c.ts', 'let x: java; const y = java;\n');
  assert.deepEqual(core.map((r) => r.kind), ['bare', 'bare']);
  // a test or a tool may keep a local named java (the Java value it compares with): never bare there
  assert.deepEqual(referencesIn('tests/unit/t.test.mjs', 'const java = 1; typeof java;\n'), []);
  assert.deepEqual(referencesIn('bin/lib/t.mjs', 'const sun = 1;\n'), []);
  // a comment and a string are not code
  assert.deepEqual(referencesIn('sh3djs/src/p.js', '// typeof java\nconst s = "window.java";\n'), []);
  const dir = scratch({ 'sh3djs/src/p.js': 'if (typeof java !== "undefined") {}\n' });
  const run = (...args) => spawnSync(process.execPath, [SCRIPT, '--root', dir, ...args], { encoding: 'utf8' });
  try {
    assert.equal(run('--check').status, 1);
    assert.match(run('--check').stdout, /^sh3djs\/src\/p\.js:1: java$/m);
    writeFileSync(join(dir, 'sh3djs/src/p.js'), 'if (typeof window.Area === "undefined") {}\n');
    assert.equal(run('--check').status, 0);
  } finally { rmSync(dir, { recursive: true }); }
});

test('a .ts and a .js file both parse; the scanned set skips the fixtures, the Java originals and dist', () => {
  const dir = scratch({
    'sh3djs/src/a.js': 'var x = new javax.swing.undo.UndoManager();\n',
    'sh3djs/src/core/b.ts': 'let y: java.math.BigDecimal;\n',
    'tests/unit/t.test.mjs': 'const z = java.awt.Shape;\n',
    'tests/unit/fixtures/f.mjs': 'java.awt.geom.Area\n',
    'tests/e2e/fixtures/f.ts': 'java.awt.geom.Area\n',
    'tests/unit/upstream-junit/J.js': 'java.awt.geom.Area\n',
    'sh3djs/dist/d.js': 'java.awt.geom.Area\n',
    'bin/lib/k.mjs': 'const k = sun.java2d.pisces.Dasher;\n',
  });
  try {
    const files = javaNameFiles(dir);
    assert.deepEqual(files, ['bin/lib/k.mjs', 'sh3djs/src/a.js', 'sh3djs/src/core/b.ts', 'tests/unit/t.test.mjs']);
    assert.deepEqual(javaNameReferences(dir, files).map((r) => r.name), ['sun.java2d.pisces.Dasher', 'javax.swing.undo.UndoManager', 'java.math.BigDecimal', 'java.awt.Shape']);
    assert.deepEqual(files.map(areaOf), ['tools', 'page JS', 'core TS', 'tests']);
    assert.equal(areaOf('sh3djs/src/core/types/sweethome3djs.d.ts'), 'd.ts');
    assert.equal(areaOf('sh3djs/src/core.js'), 'core.js');
  } finally { rmSync(dir, { recursive: true }); }
});

test('the families: geom, stroke, undo; --family stroke keeps only the stroke names; --check exits 1 then 0 once fixed', () => {
  assert.deepEqual(['java.awt.Shape', 'java.awt.geom.Area', 'sun.awt.geom.Curve', 'java.lang.InternalError', 'java.awt.Stroke', 'java.awt.BasicStroke',
    'sun.java2d.pisces.Dasher', 'java.math.BigDecimal', 'javax.swing.undo.UndoManager', 'java.awt', 'sun.awt', 'sun.awt.geom.PathConsumer2D', 'java', 'java.util.List'].map(familyOf),
  ['geom', 'geom', 'geom', 'geom', 'stroke', 'stroke', 'stroke', 'undo', 'undo', 'stroke', 'stroke', 'stroke', 'other', 'other']);
  const dir = scratch({ 'sh3djs/src/m.js': 'new java.awt.BasicStroke(); new sun.java2d.pisces.Dasher(); new java.awt.geom.Area();\n' });
  const run = (...args) => spawnSync(process.execPath, [SCRIPT, '--root', dir, ...args], { encoding: 'utf8' });
  try {
    const stroke = run('--family', 'stroke');
    assert.equal(stroke.status, 0);
    assert.match(stroke.stdout, /^sh3djs\/src\/m\.js:1: java\.awt\.BasicStroke$/m);
    assert.match(stroke.stdout, /^sh3djs\/src\/m\.js:1: sun\.java2d\.pisces\.Dasher$/m);
    assert.doesNotMatch(stroke.stdout, /Area/);
    assert.match(stroke.stdout, /by area: page JS: 2/);
    assert.equal(run('--family', 'stroke', '--check').status, 1);
    assert.equal(run('--family', 'geom', '--check').status, 1);
    assert.equal(run('--family', 'undo', '--check').status, 0);
    writeFileSync(join(dir, 'sh3djs/src/m.js'), 'new BasicStroke(); new Dasher(); new Area();\n');
    const clean = run('--check');
    assert.equal(clean.status, 0);
    assert.match(clean.stdout, /total: 0/);
    assert.equal(run('--family', 'nonsense').status, 2);
  } finally { rmSync(dir, { recursive: true }); }
});

test('every TS_NAMES key is declared by the lib/ folder of its family or is a bridge of sh3djs/src/bridges/, and a namespace declaration takes its file\'s family', () => {
  const root = fileURLToPath(new URL('../..', import.meta.url));
  const declared = new Map(libraryDeclarations(root, TS_NAMES).map((d) => [d.qualified, d.file]));
  const folderFamily = { geom: 'geom', stroke: 'stroke', undo: 'undo', decimal: 'undo' };
  // the bridges the audit names by their TS name (the superclass of IllegalHomonymException): declared by the bridges project, not by lib/
  const bridges = { 'java.lang.IllegalArgumentException': 'sh3djs/src/bridges/Errors.ts' };
  for (const [key, file] of Object.entries(bridges)) {
    assert.match(readFileSync(join(root, file), 'utf8'), new RegExp(`^var ${TS_NAMES[key]} = errorClass`, 'm'), `${key} is declared by ${file}`);
  }
  for (const key of Object.keys(TS_NAMES).filter((k) => !Object.hasOwn(bridges, k))) {
    const file = declared.get(key);
    assert.ok(file, `${key} is declared by no library file`);
    assert.equal(familyOf(key), folderFamily[/lib\/(\w+)\//.exec(file)[1]], `${key} (${file})`);
  }
  // PathConsumer2D is a sun.awt.geom name in a stroke file
  assert.equal(refFamily({ path: 'sh3djs/src/core/lib/stroke/PathConsumer2D.ts', name: 'sun.awt.geom', kind: 'namespace' }), 'stroke');
  assert.equal(refFamily({ path: 'sh3djs/src/core/lib/geom/Edge.ts', name: 'sun.awt.geom', kind: 'namespace' }), 'geom');
  assert.equal(refFamily({ path: 'sh3djs/src/core/lib/decimal/BigDecimal.ts', name: 'java.math', kind: 'namespace' }), 'undo');
});

test('a namespace declaration is its own kind: the outermost one, its dotted name, a lone nested namespace added; one inside a namespace is not another', () => {
  const refs = referencesIn('n.ts', [
    'namespace java.awt.geom {', '  export class A {}', '}',
    'namespace java {', '  export namespace math {', '    export class B {}', '  }', '}',
    'namespace sun.java2d.pisces.Helpers {', '  export function f() {}', '}',
    'namespace com.eteks { }',
  ].join('\n'));
  assert.deepEqual(refs, [
    { line: 1, name: 'java.awt.geom', kind: 'namespace' },
    { line: 4, name: 'java.math', kind: 'namespace' },
    { line: 9, name: 'sun.java2d.pisces.Helpers', kind: 'namespace' },
  ]);
});

test('string mentions: Java code held in a string is listed (not checked), a lone qualified class name and prose are not', () => {
  const dir = scratch({
    'tests/unit/s.test.mjs': [
      "const a = 'javax.swing.undo.UndoableEdit';",
      "const b = `const { java } = loadCore(); new java.awt.BasicStroke(1)`;",
      "test('Arrays.equals is true (java.util.Arrays.equals)', () => {});",
      'const c = `x ${1} ; new sun.java2d.pisces.Dasher()`;',
    ].join('\n'),
    'sh3djs/src/p.js': "var s = 'new java.awt.Area()';\n",
  });
  try {
    assert.deepEqual(javaStringMentions(dir, javaNameFiles(dir)).map((m) => [m.path, m.line]), [['tests/unit/s.test.mjs', 2], ['tests/unit/s.test.mjs', 4]]);
  } finally { rmSync(dir, { recursive: true }); }
});

test('the scanned set includes dev/*.js', () => {
  const dir = scratch({ 'dev/main.js': 'new java.awt.geom.Area();\n', 'dev/x.php': '<?php' });
  try {
    assert.deepEqual(javaNameFiles(dir), ['dev/main.js']);
    assert.equal(areaOf('dev/main.js'), 'page JS');
  } finally { rmSync(dir, { recursive: true }); }
});

test('after the geometry family\'s rename no flattened name collides; the check still finds a browser name and a DOM class', () => {
  const names = flattenedNameCollisions().map((c) => c.name);
  // the geom classes are plain globals now (GeomPath2D, AreaCurve, GeomInternalError): nothing is left to find with the table as it is
  assert.deepEqual(names, []);
  assert.deepEqual(flattenedNameCollisions(undefined, { ...TS_NAMES, ...RULED_NAMES }), []);
  assert.deepEqual(Object.values(RULED_NAMES).sort(), ['AreaCurve', 'GeomInternalError', 'GeomPath2D', 'StrokeCurve', 'StrokeHelpers']);
  // a stroke class given the DOM's name or a browser global's name is found (a scratch tree: the real classes have their own names)
  const dir = scratch({ 'sh3djs/src/core/lib/stroke/X.ts': 'class Path2D {}\nclass InternalError {}\n' });
  symlinkSync(fileURLToPath(new URL('../../node_modules', import.meta.url)), join(dir, 'node_modules'));
  let clashes;
  try {
    clashes = flattenedNameCollisions(dir);
    assert.deepEqual(clashes.map((c) => c.name), ['InternalError', 'Path2D']);
    // two classes of two families that end with one name are two declarations
    for (const name of ['Area', 'AreaCurve']) {
      const both = scratch({ 'sh3djs/src/core/lib/geom/A.ts': `class ${name} {}\n`, 'sh3djs/src/core/lib/stroke/B.ts': `class ${name} {}\n` });
      try {
        symlinkSync(fileURLToPath(new URL('../../node_modules', import.meta.url)), join(both, 'node_modules'));
        assert.deepEqual(flattenedNameCollisions(both).map((c) => [c.name, c.where]), [[name, ['another flattened name']]]);
      } finally {
        rmSync(both, { recursive: true });
      }
    }
    assert.deepEqual(clashes.find((c) => c.name === 'Path2D').where, ['lib.dom.d.ts', 'lib.webworker.d.ts']);
    assert.deepEqual(clashes.find((c) => c.name === 'InternalError').where, ['a browser global']);
  } finally {
    rmSync(dir, { recursive: true });
  }
  const cli = spawnSync(process.execPath, [SCRIPT, '--collisions'], { encoding: 'utf8' });
  assert.equal(cli.status, 0);
  assert.deepEqual(cli.stdout.trim().split('\n').filter(Boolean).map((l) => l.split(':')[0]), names);
});

test('the real tree holds no java.*, javax.* or sun.* code reference (the gate of bin/check-build, read by npm test too)', () => {
  assert.deepEqual(javaNameReferences(fileURLToPath(new URL('../..', import.meta.url)), javaNameFiles()), []);
});

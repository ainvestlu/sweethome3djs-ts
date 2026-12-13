// Unit tests of bin/lib/java-names.mjs, the scanner of the java.*, javax.* and sun.* names the code still holds (page-code wave, plan 2, P2-T1).
// The sources are small snippets written to a scratch folder; the collision case runs on the real tree.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { javaNameReferences, javaNameFiles, flattenedNameCollisions, referencesIn, areaOf, familyOf } from '../../bin/lib/java-names.mjs';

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
      { path: 'sh3djs/src/core/a.ts', line: 1, name: 'java.awt.geom.Area' },
      { path: 'sh3djs/src/core/a.ts', line: 8, name: 'java.awt.geom.Rectangle2D' },
    ]);
  } finally { rmSync(dir, { recursive: true }); }
});

test('type names and import aliases are found; a name that is not leftmost, or a variable named java, is not', () => {
  const refs = referencesIn('x.ts', [
    'import Area = java.awt.geom.Area;',
    'let p: java.awt.geom.Path2D;',
    'const q = foo.java.awt.geom.Area;',
    'const java = { map: 1 }; const r = java.map;',
    'const t = `${sun.awt.geom.Curve}`;',
  ].join('\n'));
  assert.deepEqual(refs, [
    { line: 1, name: 'java.awt.geom.Area' },
    { line: 2, name: 'java.awt.geom.Path2D' },
    { line: 5, name: 'sun.awt.geom.Curve' },
  ]);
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
    'sun.java2d.pisces.Dasher', 'java.math.BigDecimal', 'javax.swing.undo.UndoManager', 'java.awt'].map(familyOf),
  ['geom', 'geom', 'geom', 'geom', 'stroke', 'stroke', 'stroke', 'undo', 'undo', 'other']);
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

test('the flattened names that something already declares, on today\'s tree, are Path2D (the DOM), Curve (two classes) and InternalError (Firefox)', () => {
  const found = flattenedNameCollisions();
  assert.deepEqual(found.map((c) => c.name), ['Curve', 'InternalError', 'Path2D']);
  assert.deepEqual(found.find((c) => c.name === 'Path2D').where, ['lib.dom.d.ts', 'lib.webworker.d.ts']);
  const cli = spawnSync(process.execPath, [SCRIPT, '--collisions'], { encoding: 'utf8' });
  assert.equal(cli.status, 0);
  assert.deepEqual(cli.stdout.trim().split('\n').map((l) => l.split(':')[0]), ['Curve', 'InternalError', 'Path2D']);
});

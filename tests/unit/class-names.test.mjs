// Unit test of the BUILT bundles (sh3djs/dist/lib, not the harness's .test-build, which is not minified): every class a compiled project declares
// keeps its name in the minified script (defect 628). Minifying renames the constructor inside a compiled class, and the page reads
// `constructor.name`: the host's code and the tests name classes by it (the save worker no longer does: it is sent plain data records).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { PROJECTS, projectFiles } from '../../bin/lib/core-files.mjs';

const ts = createRequire(import.meta.url)('typescript');
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const DIST = join(ROOT, 'sh3djs/dist/lib');

/** The names of the classes a TypeScript source declares at its top level (not ambient). */
function topLevelClasses(text) {
  const sf = ts.createSourceFile('x.ts', text, ts.ScriptTarget.ES5, true, ts.ScriptKind.TS);
  const out = [];
  for (const s of sf.statements) {
    if (ts.isClassDeclaration(s) && s.name && (ts.getCombinedModifierFlags(s) & ts.ModifierFlags.Ambient) === 0) out.push(s.name.text);
  }
  return out;
}

const classesOf = (project) => projectFiles(ROOT).filter((f) => f.project === project.name).flatMap((f) => topLevelClasses(readFileSync(join(ROOT, f.path), 'utf8')));

test('topLevelClasses finds the classes, abstract ones included, and not interfaces, nested classes or declarations', () => {
  assert.deepEqual(topLevelClasses('class A {}\nabstract class B {}\ninterface I {}\ndeclare class D {}\nnamespace N { export class C {} }\n'), ['A', 'B']);
});

test('the classes of the bridges, zip and recorder projects keep their names in the built scripts: the class and its prototype\'s constructor (defect 628)', () => {
  const context = vm.createContext({});
  for (const script of ['core.min.js', 'zip.min.js', 'recorderworker.min.js']) {
    vm.runInContext(readFileSync(join(DIST, script), 'utf8'), context, { filename: script });
  }
  let count = 0;
  for (const name of ['bridges', 'zip', 'recorder']) {
    for (const cls of classesOf(PROJECTS.find((p) => p.name === name))) {
      const found = vm.runInContext(`typeof ${cls} === 'function' ? [${cls}.name, ${cls}.prototype.constructor.name] : null`, context);
      assert.equal(JSON.stringify(found), JSON.stringify([cls, cls]), `${name}: ${cls}`);
      count++;
    }
  }
  // the classes a reader dispatches on are among them
  for (const cls of ['URLContent', 'HomeURLContent', 'SimpleURLContent', 'BlobURLContent', 'LocalStorageURLContent', 'IndexedDBURLContent']) {
    assert.ok(classesOf(PROJECTS.find((p) => p.name === 'recorder')).includes(cls), cls);
  }
  assert.ok(count >= 12, `${count} classes checked`);
});

test('sweethome3d.min.js is built keeping names: each class of the logic, view and ui projects is named by the keep-names helper of esbuild, a call x(constructor, name) (the script needs the page to run, so it is read)', () => {
  const script = readFileSync(join(DIST, 'sweethome3d.min.js'), 'utf8');
  const classes = ['logic', 'view', 'ui'].flatMap((name) => classesOf(PROJECTS.find((p) => p.name === name)));
  assert.ok(classes.includes('ResourceAction'));
  assert.ok(classes.length > 100, `${classes.length} classes`);
  for (const cls of classes) {
    assert.match(script, new RegExp(`[A-Za-z_$][\\w$]*\\([\\w$]+,"${cls.replace(/[$]/g, "\\$&")}"\\)`), cls);
  }
});

test('triangulator.min.js keeps the name of Triangulator and of its six nested classes: the class and its prototype\'s constructor (defect 628)', () => {
  const context = vm.createContext({});
  vm.runInContext(readFileSync(join(DIST, 'triangulator.min.js'), 'utf8'), context, { filename: 'triangulator.min.js' });
  for (const cls of ['Triangulator', 'Triangulator.ListNode', 'Triangulator.Triangle', 'Triangulator.BoundingBox', 'Triangulator.HeapNode', 'Triangulator.Distance',
    'Triangulator.PointNode']) {
    const name = cls.replace('Triangulator.', '');
    const found = vm.runInContext(`[${cls}.name, ${cls}.prototype.constructor.name]`, context);
    assert.equal(JSON.stringify(found), JSON.stringify([name, name]), cls);
  }
});

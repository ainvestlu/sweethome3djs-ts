// Unit tests of bin/lib/compile-projects.mjs: one script per project of the table PROJECTS (page-code wave, plan 3b, ruling P3b-B).
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compileProjects } from '../../bin/lib/compile-projects.mjs';
import { PROJECTS } from '../../bin/lib/core-files.mjs';
import { compiledOf } from './support/core.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');

// The sha256 of the zip project's compiled script: what the worker's own build (the former tsconfig.worker.json) wrote at the base of plan 3b,
// 9114070, but for one comment line that item 82 removed from ZipException.ts ("Object.setPrototypeOf is ES2015: ...", with the cast it explained):
// the base's own was 726da8e93e99a6d99cf77b1786c2691810d0c94709e714be9485dbb4afc2c8d7. Its minified form, dist/lib/zip.min.js, was the base's byte for byte until defect 628: the build then keeps the names of the compiled classes (esbuild --keep-names, +382 bytes), so the pin is the sha256 of that file with the names kept.
// Both pins change whenever a zip source changes (any edit of a file of tsconfig.zip.json, a comment included): update them in that commit, after checking the diff of Zip.js is the intended one.
const ZIP_JS_SHA256 = 'cfdcba8c59e70ebae4db3e0b5532d906a4126689b459bae0b724a39de196f794';
const ZIP_MIN_JS_SHA256 = '0b228914afdd0cac9750763bf6ae0f3ff2b120405f8d70bec348204f9c5f9297';
// both pins are of the script after its first line, "use strict" (alwaysStrict since page-code wave plan 7, step 6): the rest is what it was before
const afterDirective = (text) => { assert.match(text, /^(\/\*[^]*?\*\/\s*)?"use strict";/); return text.replace(/"use strict";\n?/, ''); };
const sha256 = (file) => createHash('sha256').update(afterDirective(readFileSync(file, 'utf8'))).digest('hex');
// the harness's scripts carry a source map comment at their end: the script without it is what bin/build compiles
const withoutSourceMap = (file) => createHash('sha256').update(afterDirective(readFileSync(file, 'utf8')).replace(/\n?\/\/# sourceMappingURL=[^\n]*\n?$/, '\n')).digest('hex');

test('compileProjects writes one script per project, in build order, each from its own config; a project reads the declarations of the projects it references', () => {
  const root = mkdtempSync(join(tmpdir(), 'compile-projects-'));
  try {
    const put = (rel, text) => { mkdirSync(dirname(join(root, rel)), { recursive: true }); writeFileSync(join(root, rel), text); };
    symlinkSync(join(ROOT, 'node_modules'), join(root, 'node_modules'));
    const options = { target: 'ES5', outFile: '.tsc-out/x.js', types: [], composite: true, declaration: true, strict: true, alwaysStrict: true, newLine: 'LF' };
    put('sh3djs/src/bridges/B.ts', 'class Bridge {\n    public static readonly N: number = 1;\n}\n');
    put('sh3djs/src/core/lib/zip/Z.ts', 'class ZipThing {\n    public static readonly N: number = 2;\n}\n');
    put('sh3djs/src/recorder/R.ts', 'var recorded: number = Bridge.N + ZipThing.N;\n');
    put('sh3djs/src/core/model/L.ts', 'var sum: number = Bridge.N + ZipThing.N + recorded;\nclass Local extends Bridge {}\n');
    put('sh3djs/tsconfig.bridges.json', JSON.stringify({ compilerOptions: options, files: ['src/bridges/B.ts'] }));
    put('sh3djs/tsconfig.zip.json', JSON.stringify({ compilerOptions: options, files: ['src/core/lib/zip/Z.ts'] }));
    put('sh3djs/tsconfig.recorder.json', JSON.stringify({ compilerOptions: options, references: [{ path: 'tsconfig.bridges.json' }, { path: 'tsconfig.zip.json' }], files: ['src/recorder/R.ts'] }));
    put('sh3djs/tsconfig.logic.json', JSON.stringify({ compilerOptions: { target: 'ES5', types: [], newLine: 'LF', composite: true, declaration: true }, references: [{ path: 'tsconfig.bridges.json' }, { path: 'tsconfig.zip.json' }, { path: 'tsconfig.recorder.json' }],
      files: ['src/core/model/L.ts'] }));
    put('sh3djs/src/graphics2d/G.ts', 'var drawn: number = sum + Bridge.N;\n');
    put('sh3djs/tsconfig.graphics2d.json', JSON.stringify({ compilerOptions: options, references: [{ path: 'tsconfig.bridges.json' }, { path: 'tsconfig.logic.json' }], files: ['src/graphics2d/G.ts'] }));
    put('sh3djs/src/triangulator/T.ts', 'var triangulated: number = 3;\n');
    put('sh3djs/tsconfig.triangulator.json', JSON.stringify({ compilerOptions: options, files: ['src/triangulator/T.ts'] }));
    put('sh3djs/src/view/V.ts', 'var shown: number = drawn + sum;\n');
    put('sh3djs/tsconfig.view.json', JSON.stringify({ compilerOptions: options, references: [{ path: 'tsconfig.bridges.json' }, { path: 'tsconfig.zip.json' }, { path: 'tsconfig.recorder.json' }, { path: 'tsconfig.logic.json' }, { path: 'tsconfig.graphics2d.json' }], files: ['src/view/V.ts'] }));
    put('sh3djs/src/three/W.ts', 'var drawn2: number = shown + 1;\n');
    put('sh3djs/tsconfig.three.json', JSON.stringify({ compilerOptions: options, references: [{ path: 'tsconfig.bridges.json' }, { path: 'tsconfig.zip.json' }, { path: 'tsconfig.recorder.json' }, { path: 'tsconfig.logic.json' }, { path: 'tsconfig.graphics2d.json' }, { path: 'tsconfig.view.json' }], files: ['src/three/W.ts'] }));
    put('sh3djs/src/ui/U.ts', 'var built: number = drawn2 + 1;\n');
    put('sh3djs/tsconfig.ui.json', JSON.stringify({ compilerOptions: options, references: [{ path: 'tsconfig.bridges.json' }, { path: 'tsconfig.zip.json' }, { path: 'tsconfig.recorder.json' }, { path: 'tsconfig.logic.json' }, { path: 'tsconfig.graphics2d.json' }, { path: 'tsconfig.view.json' }, { path: 'tsconfig.three.json' }], files: ['src/ui/U.ts'] }));
    const out = join(root, 'out');
    const compiled = compileProjects(out, { root });
    assert.deepEqual(Object.keys(compiled), ['bridges', 'zip', 'recorder', 'logic', 'graphics2d', 'triangulator', 'view', 'three', 'ui']);
    assert.deepEqual(Object.values(compiled), [join(out, 'Bridges.js'), join(out, 'Zip.js'), join(out, 'Recorder.js'), join(out, 'SweetHome3D.js'), join(out, 'Graphics2D.js'), join(out, 'Triangulator.js'), join(out, 'View.js'), join(out, 'Three.js'), join(out, 'UI.js')]);
    const text = (name) => readFileSync(compiled[name], 'utf8');
    assert.match(text('bridges'), /var Bridge = /);
    assert.match(text('zip'), /var ZipThing = /);
    assert.match(text('recorder'), /var recorded = Bridge\.N \+ ZipThing\.N;/);
    assert.doesNotMatch(text('logic'), /var (Bridge|ZipThing|recorded) = /);
    assert.match(text('logic'), /var sum = Bridge\.N \+ ZipThing\.N \+ recorded;/);
    // a source map beside each script when asked for
    const mapped = compileProjects(join(root, 'mapped'), { root, sourceMap: true });
    for (const file of Object.values(mapped)) assert.match(readFileSync(file, 'utf8'), /\/\/# sourceMappingURL=/);
    // a project that does not compile stops the build, naming its config
    put('sh3djs/src/core/model/L.ts', 'var sum: number = Missing.N;\n');
    assert.throws(() => compileProjects(join(root, 'broken'), { root, strict: true }), /tsc failed on .*tsconfig\.logic\.json/);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('the zip project compiles to what the zip files were in the worker\'s own build and in the core before it: Zip.js and zip.min.js', () => {
  assert.equal(withoutSourceMap(compiledOf('zip')), ZIP_JS_SHA256);
  assert.equal(sha256(join(ROOT, 'sh3djs/dist/lib/zip.min.js')), ZIP_MIN_JS_SHA256);
  // the core's script no longer holds it, and the helper tsc emits for `extends` is in both scripts, once each
  assert.doesNotMatch(readFileSync(compiledOf('logic'), 'utf8'), /var (ZipArchive|ZipWriter|ZipException|Inflater|Deflater) = /);
  for (const name of ['zip', 'recorder', 'logic']) assert.equal(readFileSync(compiledOf(name), 'utf8').match(/^var __extends = /gm).length, 1, name);
  // every project's script starts with "use strict" (alwaysStrict, since no page file is JavaScript: page-code wave plan 7, step 6)
  for (const { name } of PROJECTS) assert.match(readFileSync(compiledOf(name), 'utf8'), /^"use strict";\n/, name);
});

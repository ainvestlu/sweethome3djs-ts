// Three.js as a page script: dist/lib/three.min.js is the entry sh3djs/src/three/three-entry.mjs bundled by esbuild into one IIFE that defines the page
// global `Three` (the classes the 3D drawing uses, no addon), under the MIT notice; licenses/three/LICENSE is the package's, byte for byte; the dev page
// loads it before sweethome3d.min.js; the build is deterministic.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { pageScripts } from '../../bin/lib/load-order.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const dist = (file) => readFileSync(join(ROOT, 'sh3djs/dist', file));
const entryNames = () => [...readFileSync(join(ROOT, 'sh3djs/src/three/three-entry.mjs'), 'utf8').matchAll(/export\s*\{([^}]*)\}\s*from\s*'three'/g)]
  .flatMap((m) => m[1].split(',').map((s) => s.trim()).filter(Boolean));

test('three.min.js run alone in a bare context defines the global Three at revision 187 with every name of the entry', () => {
  const names = entryNames();
  assert.ok(names.length >= 20, `${names.length} names`);
  const context = vm.createContext({});
  vm.runInContext(dist('lib/three.min.js').toString('utf8'), context, { filename: 'three.min.js' });
  assert.equal(vm.runInContext('Three.REVISION', context), '187');
  assert.equal(vm.runInContext(`${JSON.stringify(names)}.filter((n) => !(n in Three)).join()`, context), '');
  assert.equal(vm.runInContext('Object.keys(Three).length', context), new Set([...names, 'REVISION']).size);
});

test('the header of three.min.js holds the MIT notice, and licenses/three/LICENSE (shipped as dist/licenses/three/LICENSE) is the package\'s', () => {
  const header = dist('lib/three.min.js').toString('utf8').split('\n').slice(0, 30).join('\n');
  assert.match(header, /MIT License/);
  assert.match(header, /Copyright \(c\) 2010-2026 three\.js authors/);
  assert.match(header, /Permission is hereby granted, free of charge/);
  const upstream = readFileSync(join(ROOT, 'node_modules/three/LICENSE'));
  assert.ok(readFileSync(join(ROOT, 'licenses/three/LICENSE')).equals(upstream));
  assert.ok(dist('licenses/three/LICENSE').equals(upstream));
  assert.equal(JSON.parse(readFileSync(join(ROOT, 'node_modules/three/package.json'), 'utf8')).version, '0.187.0');
  assert.equal(JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).devDependencies.three, '0.187.0');
});

test('the dev page loads three.min.js before sweethome3d.min.js, and the entry names no addon', () => {
  const scripts = pageScripts(readFileSync(join(ROOT, 'page/index.html'), 'utf8'));
  assert.ok(scripts.includes('lib/three.min.js'));
  assert.ok(scripts.indexOf('lib/three.min.js') < scripts.indexOf('lib/sweethome3d.min.js'));
  assert.doesNotMatch(readFileSync(join(ROOT, 'sh3djs/src/three/three-entry.mjs'), 'utf8'), /addons/);
});

test('two builds of three.min.js give the same bytes, equal to the committed one', () => {
  const dir = mkdtempSync(join(tmpdir(), 'three-build-'));
  try {
    const outputs = [1, 2].map((n) => {
      const out = join(dir, `${n}.js`);
      const run = spawnSync(process.execPath, [join(ROOT, 'bin/lib/build-three.mjs'), out], { encoding: 'utf8' });
      assert.equal(run.status, 0, run.stderr);
      return readFileSync(out);
    });
    assert.ok(outputs[0].equals(outputs[1]));
    assert.ok(outputs[0].equals(dist('lib/three.min.js')));
  } finally { rmSync(dir, { recursive: true }); }
});

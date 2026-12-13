// tests/unit/support/geom.mjs: the harness of the staged java.awt.geom classes (sh3djs/src/core/lib/geom/, libraries wave, plan 2).
//
// Until the switch (Task 6) the new classes carry the global names of the vendored sh3djs/lib/vendor/geom.js, so they cannot join the
// core's compile (sh3djs/tsconfig.core.json): sh3djs/tsconfig.geom.json compiles them alone, and this file loads that build, without
// geom.js, in a fresh Node vm context (ruling L2-A). It is compiled as core.mjs compiles the core: by tsc with --sourceMap into
// .test-build/ (git-ignored), and run under its absolute path so that c8 maps its coverage back to each .ts file; .c8rc.json includes
// the compiled file, and the coverage record, the strict list and the strict check treat the staged files as core files.
//
//   node tests/unit/support/geom.mjs     compiles the staged build into .test-build/geom.js (`npm test` does it, after the core)
//   loadGeom()                           a fresh global object with src/core.js (the bridges: javaException, NoSuchElementException,
//                                        System) and the staged classes loaded, as the page loads them, without geom.js
//   loadOldGeom()                        a fresh global object with src/core.js, lib/vendor/geom.js and lib/stroke.min.js loaded as the
//                                        page loads them today: the old library, which ruling L2-E records against the new one
//
// loadGeom() refuses to run a compiled build older than its sources (a digest of tsconfig.geom.json and of every file it lists).
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const SH3DJS = path.join(ROOT, 'sh3djs');
const TSCONFIG = path.join(SH3DJS, 'tsconfig.geom.json');
const TSC = path.join(ROOT, 'node_modules', '.bin', 'tsc');
const TEST_BUILD = path.join(ROOT, '.test-build');
export const COMPILED_GEOM = path.join(TEST_BUILD, 'geom.js');
const DIGEST = path.join(TEST_BUILD, 'geom-inputs.sha256');

function fail(message) {
  throw new Error(`geom harness: ${message}`);
}

/** The files tsc reads for the staged build, in tsconfig order, absolute. */
function inputs() {
  const config = JSON.parse(fs.readFileSync(TSCONFIG, 'utf8'));
  if (!Array.isArray(config.files) || config.files.length === 0) {
    fail(`${path.relative(ROOT, TSCONFIG)} has no "files" list`);
  }
  return [TSCONFIG, ...config.files.map((file) => path.join(SH3DJS, file))];
}

function inputsDigest() {
  const hash = createHash('sha256');
  for (const file of inputs()) {
    hash.update(path.relative(ROOT, file)).update('\0').update(fs.readFileSync(file)).update('\0');
  }
  return hash.digest('hex');
}

/** Compiles the staged build with source maps into .test-build/ (the core's compile, core.mjs, has made the directory). */
export function compileGeom() {
  if (!fs.existsSync(TSC)) {
    fail(`${path.relative(ROOT, TSC)} is missing: run npm ci first`);
  }
  fs.mkdirSync(TEST_BUILD, { recursive: true });
  const digest = inputsDigest();
  const tsc = spawnSync(TSC, ['-p', TSCONFIG, '--outFile', COMPILED_GEOM, '--sourceMap'], { stdio: 'inherit' });
  if (tsc.error || tsc.status !== 0) {
    fail(`tsc failed (${tsc.error ? tsc.error.message : `exit ${tsc.status}`})`);
  }
  fs.writeFileSync(DIGEST, `${digest}\n`);
}

function run(context, file) {
  new vm.Script(fs.readFileSync(file, 'utf8'), { filename: file }).runInContext(context);
}

/** Returns a new global object (a vm context) in which src/core.js and the staged classes have run. Each call starts from scratch. */
export function loadGeom() {
  if (!fs.existsSync(COMPILED_GEOM) || !fs.existsSync(DIGEST)) {
    fail('the staged build is not compiled: run `npm test` (or `node tests/unit/support/geom.mjs`)');
  }
  if (fs.readFileSync(DIGEST, 'utf8').trim() !== inputsDigest()) {
    fail('the staged build is older than its sources: run `npm test` (or `node tests/unit/support/geom.mjs`)');
  }
  const context = vm.createContext({});
  run(context, path.join(SH3DJS, 'src', 'core.js'));
  run(context, COMPILED_GEOM);
  return context;
}

/** Returns a new global object in which src/core.js, lib/vendor/geom.js and lib/stroke.min.js have run, in the page's order. */
export function loadOldGeom() {
  const context = vm.createContext({});
  run(context, path.join(SH3DJS, 'src', 'core.js'));
  run(context, path.join(SH3DJS, 'lib', 'vendor', 'geom.js'));
  run(context, path.join(SH3DJS, 'lib', 'stroke.min.js'));
  return context;
}

const GENERIC_BASES = ['java.lang.Throwable', 'java.lang.Object', 'java.lang.Exception', 'java.lang.RuntimeException', 'java.lang.Error',
  'java.lang.VirtualMachineError'];

/**
 * The Java class name of a thrown exception made by core.js's javaException, whichever library made it: the `__classes` list names the class
 * and its superclasses, and the library's own order differs (ours puts the class second; geom.js's JSweet lists put it elsewhere), so the
 * class is the first entry that is not one of the generic bases. A plain JavaScript error gives its own name.
 */
export function javaClassOf(ex) {
  if (!ex.__classes) {
    return ex.constructor.name;
  }
  return Array.from(ex.__classes).find((c) => !GENERIC_BASES.includes(c)) ?? ex.__classes[0];
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  compileGeom();
  console.log(`geom harness: the staged build compiled into ${path.relative(ROOT, COMPILED_GEOM)} (with its source map)`);
}

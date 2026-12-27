// tests/unit/support/core.mjs: the unit-test harness of the editor core (sh3djs/src/core, TypeScript compiled to global scripts, one per
// project of the table PROJECTS of bin/lib/core-files.mjs). It runs, in a Node vm context, what the page page/index.html runs before its own inline script: the <script src>
// tags of its <head>, in their order, up to and including lib/sweethome3d.min.js, each mapped back to the sources
// bin/build makes it from (see SOURCES; core.min.js is the compiled bridges alone, zip.min.js the compiled zip library alone).
// sweethome3d.min.js is the compiled core followed by the hand-written view sources
// (bin/lib/build-dist.mjs, APPLICATION_SOURCES); the harness runs the compiled core, the first part of that file, and stops
// there: the view code is not under unit test (it needs the DOM and WebGL; the e2e suite covers it). A test whose core class
// needs one of the hand-written sources that follow (SweetHome3DJSApplication.js, say) asks
// for it by name (loadCore's application option), and the harness runs those files after the core, in their page order.
//
// The projects (the bridges, the zip library, the core) are compiled by tsc from their sh3djs/tsconfig.<project>.json, exactly as bin/build
// compiles them (bin/lib/compile-projects.mjs), plus --sourceMap, into .test-build/ (git-ignored): the JavaScript is the same, with a
// sourceMappingURL comment at its end, and each file is run under its absolute path so that c8 maps its coverage back to each .ts
// file. .c8rc.json includes only those compiled files (.test-build/*.js): c8 then reports every .ts file of their source maps (the bridges,
// sh3djs/src/bridges/*.ts, the zip library, the core, sh3djs/src/core/**/*.ts, and the page .ts files of the logic project) and nothing else. (Including the .ts files
// with --exclude-after-remap instead reports every one at 100 %: c8 12.0.0 tests the source map's relative paths,
// "../sh3djs/...", against the include list, finds them outside the repo and drops all their counts.) The report goes to
// .coverage/ (git-ignored): the text table and coverage-summary.json.
//
//   node tests/unit/support/core.mjs     compiles the projects into .test-build/ (`npm test` does it first)
//   loadWorker()                         a fresh bare global object that has run the recorder worker's scripts alone (zip.min.js, then
//                                        recorderworker.min.js), as the worker's importScripts runs them
//   loadCore()                           a fresh global object of the page with the libraries and the core loaded
//   loadCore({ stubs: [...] })           the same with the named optional browser stubs of browser-stubs.mjs ('XMLHttpRequest',
//                                        'localStorage', 'setTimeout', 'crypto', 'worker', 'clock'), for the test that names them
//   loadCore({ application: [...] })     the same, then the named hand-written sources of sh3djs/src/ that follow the core in
//                                        sweethome3d.min.js, in their page order (for a core class that needs one, such as
//                                        SweetHome3DJSApplication.js); not measured by c8, which reports the core only
//   loadCore({ three: true })            the same, also running lib/three.min.js (the committed build, the global `Three`)
//   loadCore({ prepare })                the same, after prepare(context) has run on the new global object, before any script of the
//                                        page (the test of the runtime floor removes a built-in there, as an older browser lacks it)
//   plain(value), pageArray(page, value) move arrays between the test's realm and the page's (see each)
//   pageObject(page, entries), pageError(page, message), pageErrorClass(page) an Object (a Java Map) and an Error made in the page's realm
//
// loadCore() refuses to run a compiled core older than its sources (it compares a digest of every project's config and of every
// file it lists with the one written at compile time).
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { PROJECTS, programFiles } from '../../../bin/lib/core-files.mjs';
import { compileProjects } from '../../../bin/lib/compile-projects.mjs';
import { installBrowserStubs } from './browser-stubs.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const SH3DJS = path.join(ROOT, 'sh3djs');
const TSCONFIGS = PROJECTS.map((project) => path.join(ROOT, project.config));
const PAGE = path.join(ROOT, 'page', 'index.html');
const TSC = path.join(ROOT, 'node_modules', '.bin', 'tsc');
export const TEST_BUILD = path.join(ROOT, '.test-build');
// The compiled scripts of each page script (`lib/<table's script>`), in build order: the table PROJECTS of bin/lib/core-files.mjs (sweethome3d.min.js is
// two projects, the logic project and the view project after it)
const COMPILED = new Map();
for (const project of PROJECTS) {
  const script = `lib/${project.script}`;
  COMPILED.set(script, [...(COMPILED.get(script) ?? []), path.join(TEST_BUILD, project.outFile)]);
}
/** The path of the compiled script of a project of the table (`bridges`, `zip`, `logic`), in .test-build/. */
export const compiledOf = (name) => path.join(TEST_BUILD, PROJECTS.find((project) => project.name === name).outFile);
export const COMPILED_CORE = compiledOf('logic');
const DIGEST = path.join(TEST_BUILD, 'inputs.sha256');

// The last script of the page the harness runs: the compiled core and view projects (with the hand-written view sources, not run, after them)
const CORE_SCRIPT = 'lib/sweethome3d.min.js';
const THREE_SCRIPT = 'lib/three.min.js';
// Each script of the page (its src, relative to sh3djs/dist/) and the files of sh3djs/ it is made from, concatenated in this
// order (bin/lib/build-dist.mjs: the files at the top of sh3djs/lib/ are copied as they are, the others are minified from
// these sources; minifying does not change what the code does)
export const SOURCES = {
  // Three.js, built by bin/lib/build-three.mjs: the committed dist file, run only by a suite that asks for it (loadCore's `three` option)
  'lib/three.min.js': [],
  // the compiled projects alone (the bridges, the zip library), which loadCore() runs; the logic project's script is CORE_SCRIPT
  ...Object.fromEntries(PROJECTS.filter((project) => `lib/${project.script}` !== CORE_SCRIPT).map((project) => [`lib/${project.script}`, []])),
};

// The hand-written sources that follow the compiled core in sweethome3d.min.js, in their order: APPLICATION_SOURCES of
// bin/lib/build-dist.mjs, read from its text (importing it would run the build)
const BUILD_DIST = path.join(ROOT, 'bin', 'lib', 'build-dist.mjs');
function applicationSources() {
  const list = fs.readFileSync(BUILD_DIST, 'utf8').match(/const APPLICATION_SOURCES = \[([^\]]*)\];/);
  if (!list) {
    return fail(`${path.relative(ROOT, BUILD_DIST)} has no APPLICATION_SOURCES list`);
  }
  return Array.from(list[1].matchAll(/'([^']+)'/g), (match) => match[1]);
}

// Each page returned by loadCore() and its Array constructor (pageArray)
const PAGE_ARRAYS = new WeakMap();

function fail(message) {
  throw new Error(`unit-test harness: ${message}`);
}

// The files tsc reads for the projects, absolute: the configs, then each project's program, every file once (the projects' order)
function coreInputs() {
  const files = [...new Set(PROJECTS.flatMap((project) => programFiles(ROOT, project.name)))];
  if (files.length === 0) {
    fail('the projects\' configs list no files');
  }
  return [...TSCONFIGS, ...files.map((file) => path.join(ROOT, file))];
}

function inputsDigest() {
  const hash = createHash('sha256');
  for (const file of coreInputs()) {
    hash.update(path.relative(ROOT, file)).update('\0').update(fs.readFileSync(file)).update('\0');
  }
  return hash.digest('hex');
}

/** Compiles the projects of the table with source maps into .test-build/ (tsc as bin/build runs it, plus --sourceMap). */
export function compileCore() {
  if (!fs.existsSync(TSC)) {
    fail(`${path.relative(ROOT, TSC)} is missing: run npm ci first`);
  }
  fs.rmSync(TEST_BUILD, { recursive: true, force: true });
  fs.mkdirSync(TEST_BUILD);
  const digest = inputsDigest();
  try {
    compileProjects(TEST_BUILD, { sourceMap: true });
  } catch (e) {
    fail(e.message);
  }
  fs.writeFileSync(DIGEST, `${digest}\n`);
}

/**
 * The <script src> of an HTML text in document order, up to and including the compiled core's script; a tag inside an
 * HTML comment is not a script of the page and is ignored.
 */
export function scriptSources(html) {
  const scripts = [];
  for (const match of html.replace(/<!--[\s\S]*?-->/g, '').matchAll(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/g)) {
    scripts.push(match[1]);
    if (match[1] === CORE_SCRIPT) {
      return scripts;
    }
  }
  return fail(`page/index.html has no <script src="${CORE_SCRIPT}">`);
}

/** The <script src> of page/index.html in page order, up to and including the compiled core's script. */
export function pageScripts() {
  return scriptSources(fs.readFileSync(PAGE, 'utf8'));
}

function run(context, code, filename) {
  new vm.Script(code, { filename }).runInContext(context);
}

// Runs one script of the page in the context: its compiled projects (when it has any), then its hand-written sources (the core's follow in
// `application`)
function runScript(context, script) {
  if (!COMPILED.has(script) && !Object.hasOwn(SOURCES, script)) {
    fail(`page/index.html loads ${script}, which has no known source: add it to SOURCES in tests/unit/support/core.mjs`);
  }
  for (const compiled of COMPILED.get(script) ?? []) {
    run(context, fs.readFileSync(compiled, 'utf8'), compiled);
  }
  if (Object.hasOwn(SOURCES, script) && SOURCES[script].length > 0) {
    const files = SOURCES[script].map((file) => path.join(SH3DJS, file));
    const code = files.map((file) => fs.readFileSync(file, 'utf8')).join('');
    // One file: its own path (stack traces point at it). Several: the concatenation, as the page runs it, under a relative
    // name that c8 leaves out of the report (only absolute paths are reported)
    run(context, code, files.length === 1 ? files[0] : `${script} (${SOURCES[script].join(' + ')})`);
  }
}

// The scripts the recorder's worker imports (WORKER_SCRIPTS of bin/lib/build-dist.mjs, read from its text), in order
function workerScripts() {
  const list = fs.readFileSync(BUILD_DIST, 'utf8').match(/const WORKER_SCRIPTS = \[([^\]]*)\];/);
  if (!list) {
    return fail(`${path.relative(ROOT, BUILD_DIST)} has no WORKER_SCRIPTS list`);
  }
  return Array.from(list[1].matchAll(/'([^']+)'/g), (match) => match[1]);
}

function requireCompiled() {
  if (![...COMPILED.values()].flat().concat(DIGEST).every((file) => fs.existsSync(file))) {
    fail('the core is not compiled: run `npm test` (or `node tests/unit/support/core.mjs`)');
  }
  if (fs.readFileSync(DIGEST, 'utf8').trim() !== inputsDigest()) {
    fail('the compiled core is older than its sources: run `npm test` (or `node tests/unit/support/core.mjs`)');
  }
}

/**
 * Returns a fresh bare global object (a vm context) in which the recorder worker's scripts have run, as the worker's `importScripts` runs
 * them: the zip library, then recorderworker.min.js, and nothing else (no core.min.js, no browser stub). A global these scripts read
 * while loading that only another script of the page defines is then missing, as it is in the worker.
 * @returns {import('node:vm').Context}
 */
export function loadWorker() {
  requireCompiled();
  const context = vm.createContext({});
  for (const script of workerScripts()) {
    runScript(context, script);
  }
  return context;
}

/**
 * Returns a new global object of the page (a vm context) in which the page's libraries and the core have run, in the page's
 * order. Each call starts from scratch.
 * @param {{ application?: string[], stubs?: string[], prepare?: (context: import('node:vm').Context) => void, three?: boolean }} [options]
 *   application: hand-written sources of sh3djs/src/ to run after the core, a subset of the ones sweethome3d.min.js appends to it, in
 *   that order (a test needing one names it); stubs: optional browser stubs of browser-stubs.mjs to install before the page's scripts
 *   run (a test needing one names it); prepare: run on the new global object after the stubs, before the page's scripts;
 *   three: also run lib/three.min.js (the global `Three`; sh3djs/dist, as built), which the core's own tests do not need
 * @returns {import('node:vm').Context}
 */
export function loadCore({ application = [], stubs = [], prepare = () => {}, three = false } = {}) {
  const order = applicationSources();
  let previous = -1;
  for (const file of application) {
    const index = order.indexOf(file);
    if (index < 0) {
      fail(`${file} is not one of the sources sweethome3d.min.js appends to the core (APPLICATION_SOURCES)`);
    }
    if (index <= previous) {
      fail(`${file} comes before ${order[previous]} in the page: list the application sources in page order`);
    }
    previous = index;
  }
  requireCompiled();
  const context = vm.createContext({});
  installBrowserStubs(context, stubs);
  prepare(context);
  for (const script of pageScripts()) {
    if (script === THREE_SCRIPT) {
      if (three) {
        run(context, fs.readFileSync(path.join(SH3DJS, 'dist', script), 'utf8'), path.join(SH3DJS, 'dist', script));
      }
      continue;
    }
    runScript(context, script);
  }
  for (const file of application) {
    const source = path.join(SH3DJS, 'src', file);
    run(context, fs.readFileSync(source, 'utf8'), source);
  }
  // The page's own Array (its built-ins are not properties that can be read from outside the context)
  PAGE_ARRAYS.set(context, vm.runInContext('Array', context));
  return context;
}

const GENERIC_BASES = ['java.lang.Throwable', 'java.lang.Object', 'java.lang.Exception', 'java.lang.RuntimeException', 'java.lang.Error',
  'java.lang.VirtualMachineError'];

/**
 * The Java class name of a thrown exception made by errorClass (src/bridges/Errors.ts): the `__classes` list names the class and its superclasses,
 * and the class is the first entry that is not one of the generic bases. A plain JavaScript error gives its own name.
 */
export function javaClassOf(ex) {
  if (!ex.__classes) {
    return ex.constructor.name;
  }
  return Array.from(ex.__classes).find((c) => !GENERIC_BASES.includes(c)) ?? ex.__classes[0];
}

/**
 * Copies arrays (nested) made in the vm context into arrays of this realm, so that a strict deep comparison (assert/strict's
 * deepEqual) compares their values: it compares prototypes too, and the vm context has its own Array. Other values are
 * returned as they are.
 */
export function plain(value) {
  return Array.isArray(value) ? Array.from(value, plain) : value;
}

/**
 * The reverse of plain(): copies arrays (nested) of this realm into arrays of the given page (a loadCore() result). The core
 * tells its overloads apart with `instanceof Array`, which is false for an array of another realm, so an array literal of a
 * test must go through this before it is given to the core (new Room(points) would otherwise throw 'invalid overload').
 * Other values are returned as they are.
 * @param {import('node:vm').Context} page
 * @param {unknown} value
 */
export function pageArray(page, value) {
  const PageArray = PAGE_ARRAYS.get(page);
  if (!PageArray) {
    return fail('pageArray needs a page returned by loadCore()');
  }
  return Array.isArray(value) ? PageArray.from(value, (item) => pageArray(page, item)) : value;
}

/**
 * A plain Object of the given page holding the entries: what a Java Map is in the JS edition. The core's dispatchers tell a Map
 * from other arguments with `instanceof Object` of the page's realm, which an object literal of the test does not satisfy.
 * @param {import('node:vm').Context} page a loadCore() result
 * @param {Record<string, unknown>} [entries]
 */
export function pageObject(page, entries = {}) {
  const PageObject = vm.runInContext('Object', page);
  return Object.assign(new PageObject(), entries);
}

/** The page's own Error class (what `instanceof` of the page's errors tests). */
export function pageErrorClass(page) {
  return vm.runInContext('Error', page);
}

/**
 * An Error of the given page's realm (the test's Error is another realm's: `instanceof Error` inside the core, and a cause check
 * of a constructor, tell them apart). Without a message the Error has none, as `new Error()` of the page.
 * @param {import('node:vm').Context} page a loadCore() result
 * @param {string} [message]
 */
export function pageError(page, message) {
  const PageError = pageErrorClass(page);
  return message === undefined ? new PageError() : new PageError(message);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  compileCore();
  console.log(`unit-test harness: core compiled into ${path.relative(ROOT, COMPILED_CORE)} (with its source map)`);
}

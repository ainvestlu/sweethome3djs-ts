// bin/lib/build-dist.mjs: writes sh3djs/dist/ (committed) from the compiled core and the committed sources. Run by bin/build.
//
// Usage: node bin/lib/build-dist.mjs <compiled dir> <scratch dir>
//   <compiled dir>    what bin/lib/compile-projects.mjs wrote (a build intermediate outside the repo), one script per project of the table
//                     PROJECTS of core-files.mjs: Bridges.js (sh3djs/tsconfig.bridges.json: dist/lib/core.min.js is these, minified), Zip.js
//                     (tsconfig.zip.json: dist/lib/zip.min.js), Recorder.js (tsconfig.recorder.json: the first part of dist/lib/recorderworker.min.js)
//                     SweetHome3D.js (tsconfig.logic.json, which references the other projects: the first part of dist/lib/sweethome3d.min.js), Graphics2D.js
//                     (tsconfig.graphics2d.json: dist/lib/graphics2d.min.js) and View.js (tsconfig.view.json: the second part of dist/lib/sweethome3d.min.js)
//   <scratch dir>     an empty directory outside the repo; dist/ is assembled there, then replaces sh3djs/dist/
//
// It does what upstream's Ant target applicationDist did (sh3djs/build.xml until 2026-11-22: applicationConcat,
// recorderWorkerConcat, commonLibrariesDistribution, applicationDistribution, applicationDist), with the same file lists, the
// same esbuild 0.25.12 minification and the same licence headers, so dist/lib/ keeps the same bytes:
// - dist/lib/<name>.min.js: the licence header of its sources (the first lines of a source file, its own name replaced by
//   "<name>.min.js  version 7.5.2", as Ant's headfilter + replacestring did), then the esbuild output;
// - dist/lib/: the files at the top of sh3djs/lib/, and resources/ = sh3djs/resources/;
// - dist/licenses/: a copy of licenses/ (the upstream licence files).
// Every file is read and written as bytes (Buffer), never re-decoded. Ant's <concat encoding="UTF-8"> decoded and re-encoded
// each input, which leaves valid UTF-8 unchanged: every input that is concatenated is checked to be valid UTF-8, so these
// bytes are what Ant wrote.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PROJECTS, projectFiles } from './core-files.mjs';
import { SHARED_HELPERS, implicitGlobalProblems, sharedNameProblems } from './global-names.mjs';
import { chainProblems, listedOrderProblems, loadOrderProblems, pageScripts, transpiledParts } from './load-order.mjs';

const VERSION = '7.5.2';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SH3DJS = path.join(ROOT, 'sh3djs');
const ESBUILD = path.join(ROOT, 'node_modules', '.bin', 'esbuild');

// The application, in order (applicationConcat): the compiled logic project (the core, then the converted page files), the compiled view project
// (the converted view files), then these files of sh3djs/src
const APPLICATION_SOURCES = [
  'scene3d.js', 'HTMLCanvas3D.js', 'ModelLoader.js', 'OBJLoader.js', 'DAELoader.js', 'Max3DSLoader.js',
  'ModelManager.js', 'ModelPreviewComponent.js', 'HomeComponent3D.js', 'Object3DBranch.js',
  'HomePieceOfFurniture3D.js', 'Room3D.js', 'Wall3D.js', 'Ground3D.js', 'Polyline3D.js', 'DimensionLine3D.js', 'Label3D.js',
  'UserPreferences.js', 'PlanComponent.js', 'HomePane.js',
  'ContentDigestManager.js', 'DefaultFurnitureCatalog.js', 'DefaultTexturesCatalog.js', 'FurnitureCatalogListPanel.js',
  'FurnitureTablePanel.js', 'toolkit.js', 'ColorButton.js', 'TextureChoiceComponent.js', 'ModelMaterialsComponent.js',
  'JSViewFactory.js', 'DirectHomeRecorder.js', 'IncrementalHomeRecorder.js', 'SweetHome3DJSApplication.js',
];
// The home recorder's web worker, in order (recorderWorkerConcat): the compiled recorder project, then these files of sh3djs/src
const RECORDER_WORKER_SOURCES = ['HomeRecorder.js'];
// The scripts the worker imports, in order (HomeRecorder.js builds its `importScripts`): a context of its own, without core.min.js
const WORKER_SCRIPTS = ['lib/zip.min.js', 'lib/recorderworker.min.js'];

function fail(message) {
  console.error(`build-dist: ${message}`);
  process.exit(1);
}

const [compiledDir, scratch] = process.argv.slice(2);
if (!compiledDir || !scratch || process.argv.length !== 4) {
  fail('usage: node bin/lib/build-dist.mjs <compiled dir> <scratch dir>');
}
const compiledPath = (name) => path.join(compiledDir, PROJECTS.find((p) => p.name === name).outFile);
const bridgesPath = compiledPath('bridges');
const zipPath = compiledPath('zip');
const recorderPath = compiledPath('recorder');
const corePath = compiledPath('logic');
const graphics2dPath = compiledPath('graphics2d');
const triangulatorPath = compiledPath('triangulator');
const viewPath = compiledPath('view');

const utf8 = new TextDecoder('utf-8', { fatal: true });
function read(file) {
  const bytes = fs.readFileSync(file);
  try {
    utf8.decode(bytes);
  } catch {
    fail(`${path.relative(ROOT, file)} is not valid UTF-8 (Ant's UTF-8 concatenation would have changed its bytes)`);
  }
  return bytes;
}
const src = (name) => read(path.join(SH3DJS, 'src', name));
const licence = (name) => read(path.join(ROOT, 'licenses', 'sweethome3djs', name));

// The lines of a file, each with its terminator: \r\n, \n or a lone \r, as Ant's line-based filters read them
function lines(bytes) {
  const result = [];
  let start = 0;
  for (let i = 0; i < bytes.length; i++) {
    if (bytes[i] === 0x0a || bytes[i] === 0x0d) {
      if (bytes[i] === 0x0d && bytes[i + 1] === 0x0a) {
        i++;
      }
      result.push(bytes.subarray(start, i + 1));
      start = i + 1;
    }
  }
  if (start < bytes.length) {
    result.push(bytes.subarray(start));
  }
  return result;
}

// Ant's <headfilter lines="count" skip="skip">: the count lines after the first skip lines
function headLines(bytes, count, skip = 0) {
  return Buffer.concat(lines(bytes).slice(skip, skip + count));
}

// Ant's <replacestring from to> (inside a line-tokenized <tokenfilter>; the names replaced hold no line break)
function replaceAll(bytes, from, to) {
  const fromBytes = Buffer.from(from, 'latin1');
  const toBytes = Buffer.from(to, 'latin1');
  const parts = [];
  let start = 0;
  for (let at = bytes.indexOf(fromBytes, start); at >= 0; at = bytes.indexOf(fromBytes, start)) {
    parts.push(bytes.subarray(start, at), toBytes);
    start = at + fromBytes.length;
  }
  parts.push(bytes.subarray(start));
  return Buffer.concat(parts);
}

// The licence header of a minified file whose first source is a converted file, which keeps its upstream header under one added line:
// its first line, then the upstream lines (the added line and its separator skipped), 24 lines in all, with the upstream file's name replaced
// (core.min.js's from the first file of the bridges project, graphics2d.min.js's from the first file of the graphics2d project).
// `trailingSpace`: the upstream header has one doc line with a trailing space (` * `, between the two copyright lines), which the style gate
// refuses in a TypeScript file, so the converted file has it without the space and the minified file gets it back.
// `count`: the lines of the header (24 by default); `spaceLines`: when `trailingSpace` is false, the 1-based lines of the minified header
// that upstream wrote with a trailing space (the triangulator's lines 3 and 5)
function convertedLicenceHeader(sourceName, upstreamName, minifiedName, trailingSpace, count = 24, spaceLines = []) {
  const file = lines(src(sourceName));
  let header = Buffer.concat([file[0], ...file.slice(3, 2 + count)]).toString('latin1');
  if (trailingSpace) header = header.replace(/(Space Mushrooms <info@sweethome3d\.com>\n) \*\n/, '$1 * \n');
  if (spaceLines.length > 0) {
    header = header.split('\n').map((line, at) => (spaceLines.includes(at + 1) && line === ' *' ? ' * ' : line)).join('\n');
  }
  return replaceAll(Buffer.from(header, 'latin1'), upstreamName, `${minifiedName}  version ${VERSION}`);
}

// The licence header of a minified file: the first count lines of a source, its name replaced by the minified file's
function licenceHeader(sourceName, count, minifiedName) {
  return replaceAll(headLines(src(sourceName), count), sourceName, `${minifiedName}  version ${VERSION}`);
}

// esbuild <file> --minify --log-level=warning (Ant's minify macro), given the bytes on stdin: the esbuild CLI then uses its
// transform API, which reads no file, so no tsconfig.json or package.json around the input can change the output (Ant's run
// read any tsconfig.json above the input's folder). --sourcefile only names the input in esbuild's warnings
//
// keepNames is for the compiled projects' scripts: minifying renames the constructor inside each compiled class (an IIFE), so its
// `constructor.name` would read `n`, and the page reads it (HomeRecorder.js sends the worker each content's `constructor.name`, which the worker
// dispatches on). --keep-names makes each class's constructor.name its declared name (P3b-X7, defect 628)
function minify(bytes, what, keepNames = false) {
  const run = spawnSync(ESBUILD, ['--minify', ...(keepNames ? ['--keep-names'] : []), '--log-level=warning', `--sourcefile=${what}`], {
    input: bytes,
    stdio: ['pipe', 'pipe', 'inherit'],
    maxBuffer: 256 * 1024 * 1024,
  });
  if (run.error) {
    fail(`esbuild could not run on ${what}: ${run.error.message}`);
  }
  if (run.status !== 0) {
    fail(`esbuild failed on ${what} (exit ${run.status})`);
  }
  try {
    utf8.decode(run.stdout);
  } catch {
    fail(`esbuild's output for ${what} is not valid UTF-8`);
  }
  return run.stdout;
}

// Copies a directory as bytes, entries in name order (files only; a link or another kind of entry stops the build)
function copyTree(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    const source = path.join(from, entry.name);
    if (entry.isDirectory()) {
      copyTree(source, path.join(to, entry.name));
    } else if (entry.isFile()) {
      fs.writeFileSync(path.join(to, entry.name), fs.readFileSync(source));
    } else {
      fail(`${path.relative(ROOT, source)} is neither a file nor a directory`);
    }
  }
}

if (!fs.existsSync(scratch) || fs.readdirSync(scratch).length !== 0) {
  fail(`${scratch} must be an existing empty directory`);
}
const stage = path.join(scratch, 'dist');
const stageLib = path.join(stage, 'lib');
fs.mkdirSync(stageLib, { recursive: true });
const write = (name, ...parts) => fs.writeFileSync(path.join(stageLib, name), Buffer.concat(parts));

// commonLibrariesDistribution
write('core.min.js', convertedLicenceHeader('bridges/Errors.ts', 'core.js', 'core.min.js', true), minify(read(bridgesPath), 'Bridges.js (the compiled bridges project)', true));
write('triangulator.min.js',
  convertedLicenceHeader('triangulator/Triangulator.ts', 'Triangulator.js', 'triangulator.min.js', false, 41, [3, 5]),
  minify(read(triangulatorPath), 'Triangulator.js (the triangulator project)', true));

// applicationDistribution
write('graphics2d.min.js',
  convertedLicenceHeader('graphics2d/Graphics2D.ts', 'graphics2d.js', 'graphics2d.min.js', false),
  minify(read(graphics2dPath), 'Graphics2D.js (the graphics2d project)', true));
// The zip library alone (sh3djs/tsconfig.zip.json), which the page loads after core.min.js and the recorder's worker imports before recorderworker.min.js
write('zip.min.js',
  licenceHeader('SweetHome3DJSApplication.js', 19, 'zip.min.js'),
  minify(read(zipPath), 'Zip.js (the zip project)', true));
write('recorderworker.min.js',
  licenceHeader('SweetHome3DJSApplication.js', 19, 'recorderworker.min.js'),
  minify(Buffer.concat([read(recorderPath), ...RECORDER_WORKER_SOURCES.map(src)]),
    'recorderworker.js (Recorder.js + HomeRecorder.js)', true));
// The page's order: every script dev/index.html loads, in the page's order, each as the parts it is built from; what a part uses
// while the script loads (an `extends`, an `Object.create(X.prototype)`) is defined earlier (P1-T2, P1-F). A script the page loads
// that is not listed here stops the build: its sources must be added, so the check never skips a bundle.
// a project's own files (not those of the projects it references: those are parts of their own scripts)
// the files are the parts' order, so each must be written by tsc where the project lists it (no reference or import that moves it)
const sourceFiles = (project) => {
  const files = projectFiles(ROOT).filter((f) => f.project === project).map((f) => f.path);
  const moved = listedOrderProblems(ROOT, files);
  if (moved.length > 0) fail(`the ${project} project's files are not written in the order it lists them:\n${moved.join('\n')}`);
  return files;
};
const sourcePart = (name) => ({ name: `src/${name}`, text: src(name).toString('utf8') });
const PART_BUILDERS = {
  // each file of the bridges, zip, recorder, logic, graphics2d, triangulator and view projects is a part (carry item 78, P3b-G, P3c-G)
  'lib/core.min.js': () => transpiledParts(ROOT, sourceFiles('bridges')),
  'lib/zip.min.js': () => transpiledParts(ROOT, sourceFiles('zip')),
  'lib/triangulator.min.js': () => transpiledParts(ROOT, sourceFiles('triangulator')),
  'lib/graphics2d.min.js': () => transpiledParts(ROOT, sourceFiles('graphics2d')),
  'lib/recorderworker.min.js': () => [...transpiledParts(ROOT, sourceFiles('recorder')), ...RECORDER_WORKER_SOURCES.map(sourcePart)],
  'lib/sweethome3d.min.js': () => [
    ...transpiledParts(ROOT, sourceFiles('logic')),
    ...transpiledParts(ROOT, sourceFiles('view')),
    ...APPLICATION_SOURCES.map(sourcePart),
  ],
  'main.js': () => [{ name: 'dev/main.js', text: read(path.join(ROOT, 'dev', 'main.js')).toString('utf8') }],
};
// each script's parts are made once: the page's check and the worker's chain both read them
const BUNDLE_PARTS = Object.fromEntries(Object.entries(PART_BUILDERS).map(([script, build]) => {
  let parts;
  return [script, () => (parts ??= build())];
}));
const pageParts = [];
for (const script of pageScripts(read(path.join(ROOT, 'dev', 'index.html')).toString('utf8'))) {
  const parts = BUNDLE_PARTS[script];
  if (!parts) fail(`dev/index.html loads ${script}, which the load-order check does not know: add its sources to BUNDLE_PARTS in bin/lib/build-dist.mjs`);
  pageParts.push(...parts());
}
const loadOrder = loadOrderProblems(pageParts);
if (loadOrder.length > 0) fail(`the page loads a global before its definition:\n${loadOrder.join('\n')}`);
// The worker's chain is a page of its own: it loads the zip library and recorderworker.min.js and nothing else (HomeRecorder.js builds its importScripts)
const workerParts = WORKER_SCRIPTS.flatMap((script) => BUNDLE_PARTS[script]());
const workerLoad = [...loadOrderProblems(workerParts), ...chainProblems(workerParts, Object.keys(BUNDLE_PARTS).filter((s) => !WORKER_SCRIPTS.includes(s)).flatMap((s) => BUNDLE_PARTS[s]()),
  `the worker's chain (${WORKER_SCRIPTS.join(', ')})`)];
if (workerLoad.length > 0) fail(`the recorder's worker reads a global it does not load:\n${workerLoad.join('\n')}`);
write('sweethome3d.min.js',
  licenceHeader('SweetHome3DJSApplication.js', 19, 'sweethome3d.min.js'),
  minify(Buffer.concat([read(corePath), read(viewPath), ...APPLICATION_SOURCES.map(src)]),
    'sweethome3d.js (SweetHome3D.js + View.js + the application sources)', true));

// The scripts that share the page's global scope (and the worker's) declare no top-level name twice (esbuild --keep-names adds one-letter helpers to each
// compiled script, picked for that script alone), and none reads or writes such a helper's name as an undeclared global (ruling P3b-T8-2). HomeRecorder is
// declared twice on purpose: recorderworker.min.js defines the class (HomeRecorder.js is part of it, and is all the worker loads), and on the page
// sweethome3d.min.js declares the namespace `var HomeRecorder` and an IIFE adds `Type` to the function the worker script defined: the two only work in
// that order, which the page's script order gives.
const SHARED_NAMES = [...SHARED_HELPERS, 'HomeRecorder'];
const shipped = (script) => ({ name: script, text: fs.readFileSync(path.join(stageLib, script), 'utf8') });
const pageShipped = pageScripts(read(path.join(ROOT, 'dev', 'index.html')).toString('utf8'))
  .map((script) => (script.startsWith('lib/') ? shipped(script.slice(4)) : { name: script, text: fs.readFileSync(path.join(ROOT, 'dev', script), 'utf8') }));
const workerShipped = WORKER_SCRIPTS.map((script) => shipped(path.basename(script)));
const nameProblems = [
  ...sharedNameProblems(pageShipped, 'the page', SHARED_NAMES),
  ...sharedNameProblems(workerShipped, "the worker's chain", SHARED_NAMES),
  ...implicitGlobalProblems(pageShipped, 'the page'),
  ...implicitGlobalProblems(workerShipped, "the worker's chain"),
];
if (nameProblems.length > 0) fail(`the minified scripts share names:\n${nameProblems.join('\n')}`);

// applicationDist: the files of sh3djs/lib, and the resources
const libDir = path.join(SH3DJS, 'lib');
for (const entry of fs.readdirSync(libDir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
  if (entry.isFile()) {
    fs.writeFileSync(path.join(stageLib, entry.name), fs.readFileSync(path.join(libDir, entry.name)));
  } else {
    fail(`sh3djs/lib/${entry.name} is unexpected: sh3djs/lib holds files only`);
  }
}
copyTree(path.join(SH3DJS, 'resources'), path.join(stageLib, 'resources'));
copyTree(path.join(ROOT, 'licenses'), path.join(stage, 'licenses'));

// Replace sh3djs/dist only once everything was built
const dist = path.join(SH3DJS, 'dist');
fs.rmSync(dist, { recursive: true, force: true });
copyTree(stage, dist);
console.log('build-dist: sh3djs/dist ready');

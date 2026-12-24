// bin/lib/build-dist.mjs: writes sh3djs/dist/ (committed) from the compiled core and the committed sources. Run by bin/build.
//
// Usage: node bin/lib/build-dist.mjs <compiled dir> <scratch dir>
//   <compiled dir>    what bin/lib/compile-projects.mjs wrote (a build intermediate outside the repo), one script per project of the table
//                     PROJECTS of core-files.mjs: Bridges.js (sh3djs/tsconfig.bridges.json: dist/lib/core.min.js is these, minified), Zip.js
//                     (tsconfig.zip.json: dist/lib/zip.min.js), Recorder.js (tsconfig.recorder.json: dist/lib/recorderworker.min.js, the save worker's script)
//                     SweetHome3D.js (tsconfig.logic.json, which references the other projects: the first part of dist/lib/sweethome3d.min.js), Graphics2D.js
//                     (tsconfig.graphics2d.json: dist/lib/graphics2d.min.js), View.js (tsconfig.view.json: the second part of dist/lib/sweethome3d.min.js), Three.js
//                     (tsconfig.three.json: the third part) and UI.js (tsconfig.ui.json: the fourth part, before the application sources: the converted DOM code of the page)
//   <scratch dir>     an empty directory outside the repo; dist/ is assembled there, then replaces sh3djs/dist/
//
// It does what upstream's Ant target applicationDist did (sh3djs/build.xml until 2026-11-22: applicationConcat,
// recorderWorkerConcat, commonLibrariesDistribution, applicationDistribution, applicationDist), with the same file lists, the
// same esbuild 0.25.12 minification and the same licence headers, so dist/lib/ keeps the same bytes:
// - dist/lib/<name>.min.js: the licence header of its sources (the first lines of a source file, its own name replaced by
//   "<name>.min.js  version 7.5.2", as Ant's headfilter + replacestring did), then the esbuild output;
// - dist/lib/: the files at the top of sh3djs/lib/, and resources/ = sh3djs/resources/, except that each model of resources/garden/ (an OBJ file, the
//   material library it names and the images that library names) is shipped as one zip archive, <name>.zip, as the catalogues load a model
//   (`<name>.zip!/<name>.obj`; the lighting plan, Task 5);
// - dist/licenses/: a copy of licenses/ (the upstream licence files).
// Every file is read and written as bytes (Buffer), never re-decoded. Ant's <concat encoding="UTF-8"> decoded and re-encoded
// each input, which leaves valid UTF-8 unchanged: every input that is concatenated is checked to be valid UTF-8, so these
// bytes are what Ant wrote.
import { spawnSync } from 'node:child_process';
import { crc32 } from 'node:zlib';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PROJECTS, projectFiles } from './core-files.mjs';
import { SHARED_HELPERS, implicitGlobalProblems, sharedNameProblems } from './global-names.mjs';
import { threeScript } from './build-three.mjs';
import { chainProblems, listedOrderProblems, loadOrderProblems, pageScripts, transpiledParts } from './load-order.mjs';

const VERSION = '7.5.2';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SH3DJS = path.join(ROOT, 'sh3djs');
const ESBUILD = path.join(ROOT, 'node_modules', '.bin', 'esbuild');

// The application, in order (applicationConcat): the compiled logic project (the core, then the converted page files), the compiled view project
// (the converted view files), the three project, the ui project (the converted DOM code), then these files of sh3djs/src
const APPLICATION_SOURCES = [
  'ModelPreviewComponent.js', 'HomeComponent3D.js',
  'PlanComponent.js', 'HomePane.js',
  'FurnitureCatalogListPanel.js',
  'FurnitureTablePanel.js', 'toolkit.js', 'ColorButton.js', 'TextureChoiceComponent.js', 'ModelMaterialsComponent.js',
  'JSViewFactory.js', 'IncrementalHomeRecorder.js', 'SweetHome3DJSApplication.js',
];
// The scripts the home recorder's web worker runs, in order: recorderworker.min.js is its script (`new Worker(url)`, HomeZipWorker.ts), which imports the zip library
// before anything else: a context of its own, without core.min.js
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
const threePath = compiledPath('three');
const uiPath = compiledPath('ui');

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
// `constructor.name` would read `n`, and the page reads it (a class name is read by the host's code and by the tests that name the classes).
// --keep-names makes each class's constructor.name its declared name (P3b-X7, defect 628)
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

// A zip archive of <entries> ({name, data}), each stored (no compression: the bytes of a run are the same on every machine), dated 1980-01-01 00:00
function storedZip(entries) {
  const locals = [];
  const central = [];
  let offset = 0;
  for (const { name, data } of entries) {
    const fileName = Buffer.from(name, 'utf8');
    const header = Buffer.alloc(30);
    header.writeUInt32LE(0x04034b50, 0);
    header.writeUInt16LE(10, 4);
    header.writeUInt16LE(0x0800, 6);
    header.writeUInt16LE(0, 8);
    header.writeUInt16LE(0, 10);
    header.writeUInt16LE(0x21, 12);
    header.writeUInt32LE(crc32(data), 14);
    header.writeUInt32LE(data.length, 18);
    header.writeUInt32LE(data.length, 22);
    header.writeUInt16LE(fileName.length, 26);
    const entry = Buffer.alloc(46);
    entry.writeUInt32LE(0x02014b50, 0);
    entry.writeUInt16LE(20, 4);
    entry.writeUInt16LE(10, 6);
    header.copy(entry, 8, 6, 30);
    entry.writeUInt32LE(offset, 42);
    locals.push(header, fileName, data);
    central.push(entry, fileName);
    offset += header.length + fileName.length + data.length;
  }
  const directory = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(directory.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, directory, end]);
}

// Each OBJ file of <from> (the models made in the repository, resources/garden/) becomes <to>/<name>.zip: the OBJ, the material libraries its `mtllib` lines name
// and the images those name (`map_*` lines), in that order; those files are not shipped apart. Any file it names that is missing stops the build.
function zipModels(from, to) {
  const objs = fs.readdirSync(from).filter((name) => name.endsWith('.obj')).sort();
  for (const obj of objs) {
    const names = [obj];
    const named = (file, keyword) => fs.readFileSync(path.join(from, file), 'utf8').split(/\r?\n/)
      .filter((line) => line.trim().split(/\s+/)[0].startsWith(keyword)).map((line) => line.trim().split(/\s+/).slice(1).join(' '));
    for (const library of named(obj, 'mtllib')) {
      names.push(library);
      names.push(...named(library, 'map_').filter((image) => !names.includes(image)));
    }
    const entries = names.map((name) => {
      if (!fs.existsSync(path.join(from, name))) fail(`${path.relative(ROOT, path.join(from, obj))} names ${name}, which is missing`);
      return { name, data: fs.readFileSync(path.join(from, name)) };
    });
    for (const name of names) fs.rmSync(path.join(to, name));
    fs.writeFileSync(path.join(to, obj.replace(/\.obj$/, '.zip')), storedZip(entries));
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
  minify(read(recorderPath), 'Recorder.js (the recorder project)', true));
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
const three = threeScript();
const PART_BUILDERS = {
  // each file of the bridges, zip, recorder, logic, graphics2d, triangulator and view projects is a part (carry item 78, P3b-G, P3c-G)
  'lib/core.min.js': () => transpiledParts(ROOT, sourceFiles('bridges')),
  'lib/zip.min.js': () => transpiledParts(ROOT, sourceFiles('zip')),
  'lib/triangulator.min.js': () => transpiledParts(ROOT, sourceFiles('triangulator')),
  'lib/graphics2d.min.js': () => transpiledParts(ROOT, sourceFiles('graphics2d')),
  'lib/recorderworker.min.js': () => transpiledParts(ROOT, sourceFiles('recorder')),
  'lib/sweethome3d.min.js': () => [
    ...transpiledParts(ROOT, sourceFiles('logic')),
    ...transpiledParts(ROOT, sourceFiles('view')),
    ...transpiledParts(ROOT, sourceFiles('three')),
    ...transpiledParts(ROOT, sourceFiles('ui')),
    ...APPLICATION_SOURCES.map(sourcePart),
  ],
  // Three.js: a library of its own (bin/lib/build-three.mjs), no part of ours reads a global of it while loading
  'lib/three.min.js': () => [{ name: 'lib/three.min.js', text: three.toString('latin1') }],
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
// The worker's chain is a page of its own: it loads the zip library and recorderworker.min.js and nothing else (HomeZipWorker.ts imports the zip library)
const workerParts = WORKER_SCRIPTS.flatMap((script) => BUNDLE_PARTS[script]());
const workerLoad = [...loadOrderProblems(workerParts), ...chainProblems(workerParts, Object.keys(BUNDLE_PARTS).filter((s) => !WORKER_SCRIPTS.includes(s)).flatMap((s) => BUNDLE_PARTS[s]()),
  `the worker's chain (${WORKER_SCRIPTS.join(', ')})`)];
if (workerLoad.length > 0) fail(`the recorder's worker reads a global it does not load:\n${workerLoad.join('\n')}`);
// Three.js (the global `Three`, loaded before the application)
write('three.min.js', three);
write('sweethome3d.min.js',
  licenceHeader('SweetHome3DJSApplication.js', 19, 'sweethome3d.min.js'),
  minify(Buffer.concat([read(corePath), read(viewPath), read(threePath), read(uiPath), ...APPLICATION_SOURCES.map(src)]),
    'sweethome3d.js (SweetHome3D.js + View.js + Three.js + UI.js + the application sources)', true));

// The scripts that share the page's global scope (and the worker's) declare no top-level name twice (esbuild --keep-names adds one-letter helpers to each
// compiled script, picked for that script alone), and none reads or writes such a helper's name as an undeclared global (ruling P3b-T8-2).
const SHARED_NAMES = SHARED_HELPERS;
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
zipModels(path.join(SH3DJS, 'resources', 'garden'), path.join(stageLib, 'resources', 'garden'));
copyTree(path.join(ROOT, 'licenses'), path.join(stage, 'licenses'));

// Replace sh3djs/dist only once everything was built
const dist = path.join(SH3DJS, 'dist');
fs.rmSync(dist, { recursive: true, force: true });
copyTree(stage, dist);
console.log('build-dist: sh3djs/dist ready');

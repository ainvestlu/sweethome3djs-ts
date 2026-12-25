// Unit tests of bin/lib/core-files.mjs: the table of projects that every tool reads (page-code wave, plan 3b, ruling P3b-B).
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PROJECTS, coreFilesOnDisk, programFiles, projectFiles } from '../../bin/lib/core-files.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');

function scratch(configs, sources = []) {
  const root = mkdtempSync(join(tmpdir(), 'core-files-'));
  for (const [name, files] of Object.entries(configs)) {
    mkdirSync(join(root, 'sh3djs'), { recursive: true });
    writeFileSync(join(root, `sh3djs/tsconfig.${name}.json`), JSON.stringify({ files }));
  }
  for (const f of sources) {
    mkdirSync(dirname(join(root, f)), { recursive: true });
    writeFileSync(join(root, f), '');
  }
  return root;
}

test('the table holds the projects in build order, each with its config, references, script and compiled file; the configs and the dist scripts exist', () => {
  assert.deepEqual(PROJECTS.map((p) => [p.name, p.config, p.references, p.script, p.outFile]), [
    ['bridges', 'sh3djs/tsconfig.bridges.json', [], 'core.min.js', 'Bridges.js'],
    ['zip', 'sh3djs/tsconfig.zip.json', [], 'zip.min.js', 'Zip.js'],
    ['recorder', 'sh3djs/tsconfig.recorder.json', ['bridges', 'zip'], 'recorderworker.min.js', 'Recorder.js'],
    ['logic', 'sh3djs/tsconfig.logic.json', ['bridges', 'zip', 'recorder'], 'sweethome3d.min.js', 'SweetHome3D.js'],
    ['graphics2d', 'sh3djs/tsconfig.graphics2d.json', ['bridges', 'zip', 'recorder', 'logic'], 'graphics2d.min.js', 'Graphics2D.js'],
    ['triangulator', 'sh3djs/tsconfig.triangulator.json', [], 'triangulator.min.js', 'Triangulator.js'],
    ['view', 'sh3djs/tsconfig.view.json', ['bridges', 'zip', 'recorder', 'logic', 'graphics2d', 'triangulator'], 'sweethome3d.min.js', 'View.js'],
    ['three', 'sh3djs/tsconfig.three.json', ['bridges', 'zip', 'recorder', 'logic', 'graphics2d', 'triangulator', 'view'], 'sweethome3d.min.js', 'Three.js'],
    ['ui', 'sh3djs/tsconfig.ui.json', ['bridges', 'zip', 'recorder', 'logic', 'graphics2d', 'triangulator', 'view', 'three'], 'sweethome3d.min.js', 'UI.js']]);
  for (const p of PROJECTS) {
    assert.ok(existsSync(join(ROOT, p.config)), p.config);
    assert.ok(existsSync(join(ROOT, 'sh3djs/dist/lib', p.script)), p.script);
    // each config says what the table says: the same references, in the same order
    const config = JSON.parse(readFileSync(join(ROOT, p.config), 'utf8'));
    const referenced = (config.references ?? []).map((r) => PROJECTS.find((q) => q.config.endsWith(`/${r.path}`)).name);
    assert.deepEqual(referenced, p.references, `${p.config} references`);
    // a project lists the ES floor declarations first
    assert.equal(config.files[0], 'src/types/es-floor.d.ts', p.config);
    // a project that is built before the projects it references would read declarations that do not exist yet
    for (const name of p.references) assert.ok(PROJECTS.findIndex((q) => q.name === name) < PROJECTS.indexOf(p), `${p.name} is built before ${name}`);
  }
});

test('projectFiles labels each file with the project whose config lists it (the zip files are `zip`, not `logic`), in build order and config order; a file a config does not list is in no project', () => {
  const root = scratch({
    logic: ['src/types/es-floor.d.ts', 'src/core/model/Wall.ts', 'src/Page.ts'],
    zip: ['src/types/es-floor.d.ts', 'src/core/lib/zip/Crc32.ts', 'src/core/lib/zip/ZipArchive.ts'],
    bridges: ['src/types/es-floor.d.ts', 'src/bridges/Errors.ts', 'src/bridges/Alpha.ts'],
  }, ['sh3djs/src/core/lib/zip/Unlisted.ts', 'sh3djs/src/core/model/Wall.ts', 'sh3djs/src/bridges/Beta.ts']);
  try {
    assert.deepEqual(projectFiles(root), [
      { project: 'bridges', path: 'sh3djs/src/bridges/Errors.ts' }, { project: 'bridges', path: 'sh3djs/src/bridges/Alpha.ts' },
      { project: 'zip', path: 'sh3djs/src/core/lib/zip/Crc32.ts' }, { project: 'zip', path: 'sh3djs/src/core/lib/zip/ZipArchive.ts' },
      { project: 'logic', path: 'sh3djs/src/core/model/Wall.ts' }, { project: 'logic', path: 'sh3djs/src/Page.ts' }]);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('projectFiles has no file of a project without a config (a scratch tree), and refuses a config that is not JSON', () => {
  const root = scratch({ logic: ['src/core/model/Wall.ts'] });
  try {
    assert.deepEqual(projectFiles(root), [{ project: 'logic', path: 'sh3djs/src/core/model/Wall.ts' }]);
    writeFileSync(join(root, 'sh3djs/tsconfig.logic.json'), '{');
    assert.throws(() => projectFiles(root), SyntaxError);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('programFiles reads the referenced projects first, in build order, then the project\'s own, each file once (the floor declarations); an unknown project is refused', () => {
  const root = scratch({
    bridges: ['src/types/es-floor.d.ts', 'src/bridges/Errors.ts'],
    zip: ['src/types/es-floor.d.ts', 'src/core/lib/zip/Crc32.ts'],
    logic: ['src/types/es-floor.d.ts', 'src/core/model/Wall.ts'],
  });
  try {
    assert.deepEqual(programFiles(root, 'bridges'), ['sh3djs/src/types/es-floor.d.ts', 'sh3djs/src/bridges/Errors.ts']);
    assert.deepEqual(programFiles(root, 'zip'), ['sh3djs/src/types/es-floor.d.ts', 'sh3djs/src/core/lib/zip/Crc32.ts']);
    assert.deepEqual(programFiles(root, 'logic'), ['sh3djs/src/types/es-floor.d.ts', 'sh3djs/src/bridges/Errors.ts', 'sh3djs/src/core/lib/zip/Crc32.ts', 'sh3djs/src/core/model/Wall.ts']);
    assert.throws(() => programFiles(root, 'nope'), /unknown project nope/);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('the repository: the zip files are the zip project\'s alone, and the logic program holds them once, after the bridges and before the core', () => {
  const zip = projectFiles(ROOT).filter((f) => f.path.startsWith('sh3djs/src/core/lib/zip/'));
  assert.equal(zip.length, 14);
  assert.ok(zip.every((f) => f.project === 'zip'));
  const program = programFiles(ROOT, 'logic');
  const at = (path) => program.indexOf(path);
  for (const f of zip) assert.equal(program.filter((p) => p === f.path).length, 1, f.path);
  assert.ok(at('sh3djs/src/bridges/CurrencyFormat.ts') < at('sh3djs/src/core/lib/zip/ZipException.ts'));
  assert.ok(at('sh3djs/src/core/lib/zip/ZipWriter.ts') < at('sh3djs/src/core/model/Wall.ts'));
  // the zip program is the floor declarations and the zip files alone
  assert.deepEqual(programFiles(ROOT, 'zip').filter((p) => !p.startsWith('sh3djs/src/core/lib/zip/')), ['sh3djs/src/types/es-floor.d.ts']);
  // every file is in one project
  const paths = projectFiles(ROOT).map((f) => f.path);
  assert.equal(new Set(paths).size, paths.length);
});

test('the repository: the recorder project holds the sixteen recorder files, reads the bridges and the zip library, and the logic program holds it once, after the zip files and before the core', () => {
  const recorder = projectFiles(ROOT).filter((f) => f.project === 'recorder').map((f) => f.path);
  assert.deepEqual(recorder, ['HomeZipWorker', 'URLContent', 'StorageURLs', 'IndexedDBStore', 'LocalURLContent', 'BlobURLContent', 'LocalStorageURLContent', 'IndexedDBURLContent', 'HomeURLContent', 'SimpleURLContent', 'OperatingSystem', 'ZIPTools', 'CoreTools', 'ColorTools', 'ImageTools', 'HomeZipWriter'].map((n) => `sh3djs/src/recorder/${n}.ts`));
  assert.deepEqual(programFiles(ROOT, 'recorder').filter((p) => p.endsWith('.d.ts')), ['sh3djs/src/types/es-floor.d.ts']);
  const program = programFiles(ROOT, 'recorder');
  assert.ok(program.indexOf('sh3djs/src/bridges/CurrencyFormat.ts') < program.indexOf('sh3djs/src/core/lib/zip/ZipException.ts'));
  assert.ok(program.indexOf('sh3djs/src/core/lib/zip/ZipWriter.ts') < program.indexOf('sh3djs/src/recorder/URLContent.ts'));
  const logic = programFiles(ROOT, 'logic');
  for (const f of recorder) assert.equal(logic.filter((p) => p === f).length, 1, f);
  assert.ok(logic.indexOf('sh3djs/src/core/lib/zip/ZipWriter.ts') < logic.indexOf('sh3djs/src/recorder/URLContent.ts'));
  assert.ok(logic.indexOf('sh3djs/src/recorder/ZIPTools.ts') < logic.indexOf('sh3djs/src/core/model/Wall.ts'));
});

test('coreFilesOnDisk lists the .ts files under sh3djs/src/core, types/ and declaration files excluded, sorted, whatever a config lists; none without the folder', () => {
  const root = scratch({}, ['sh3djs/src/core/model/Wall.ts', 'sh3djs/src/core/io/Zed.ts', 'sh3djs/src/core/io/Alpha.ts', 'sh3djs/src/core/zz.ts', 'sh3djs/src/core/model/Wall.d.ts',
    'sh3djs/src/core/model/notes.txt', 'sh3djs/src/core/types/x.ts', 'sh3djs/src/Page.ts']);
  try {
    assert.deepEqual(coreFilesOnDisk(root), ['sh3djs/src/core/io/Alpha.ts', 'sh3djs/src/core/io/Zed.ts', 'sh3djs/src/core/model/Wall.ts', 'sh3djs/src/core/zz.ts']);
  } finally { rmSync(root, { recursive: true, force: true }); }
  const bare = scratch({});
  try {
    assert.deepEqual(coreFilesOnDisk(bare), []);
  } finally { rmSync(bare, { recursive: true, force: true }); }
});

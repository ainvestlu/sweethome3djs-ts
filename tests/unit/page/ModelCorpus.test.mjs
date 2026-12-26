// The loader corpus of plan 5 (page-code wave, plan 5, Task 1, ruling P5-E): what the model loaders of the base (75b6238: ModelManager.js, ModelLoader.js, OBJLoader.js, DAELoader.js, Max3DSLoader.js)
// do with the hand-written files of tests/unit/fixtures/page/models/ and with the 93 models of the default catalogue (sh3djs/resources/models/*.zip), played on the harness (tests/unit/support/model-corpus.mjs:
// ModelManager.load on the stub's asynchronous request and timers, the scene printed in the format of scene-dump.mjs).
//
// The two fixture files `corpus-base.txt` and `catalogue-base.txt` are a SNAPSHOT of the loaders as they stand (the base's, changed only by the numbered defects below), not an oracle: one line per model, `<name> TAB <outcome> TAB <digest>`, the outcome the scene's
// shape and triangle counts (or the error, or a hang) and the digest the first 16 hex digits of the sha256 of the scene's dump. They exist so that each loader task of plan 5 can show that the
// converted loaders give the same scene as the base for every model, "but for numbered defects" (P5-E): where a task fixes a defect it updates the line of the model it changes, in the same commit
// and with the defect's test (`node tests/unit/support/model-corpus.mjs corpus|catalogue > <file>` rewrites a file). The Java oracle for the loaders' scenes (OBJLoader, Max3DSLoader and DAELoader of bb90e71 through
// Java3D) is built on Task 1's harness by the tasks that convert them.
//
// Task 5b (the owner's decisions, defects 796-800) changed one line of the snapshots: obj-bad-numbers loads (its number reads 0 and its two bad faces are dropped: 1 shape, 1 triangle); dae-external-reference still ends with no shape, so "Unsupported 3D format".
// Task 5 (ModelManager.ts, defects 777-790) changed no line of the two snapshots: every model loads the same scene (the manager changes only what it answers about a scene, not the scene). Its Java oracle is ModelManager.test.mjs.
// Task 4 (Max3DSLoader.ts and DAELoader.ts, defects 753-776) changed the digest of dae-triangle (defect 761: the first primitive of a document gets the normals Java3D generates; the base's had none)
// and of dae-nested-transforms (defect 769: the transforms are multiplied in doubles), and no outcome; 3ds-box is as before. The Java oracle of the two loaders is Max3DSLoader.test.mjs and DAELoader.test.mjs.
// Task 3 (OBJLoader.ts and ModelLoader.ts, defects 744-752) changed obj-negative-indices (it loads: a relative index counts back, defect 746) and the digest of 49 catalogue lines, the models whose
// materials have an illumination model below 2 (defect 749: no specular colour, a shininess of 1); no outcome of the catalogue changed. The Java oracle of the OBJ loader is OBJLoader.test.mjs.
// Task 2 (scene3d.ts, defect 737: the flat normals GeometryInfo3D generates are computed in float, as Java3D's NormalGenerator does) changed the digest of 82 of the catalogue's 93 lines
// (the 11 models whose normals the files give are as before) and no outcome: every model still loads the same shapes and triangles.
// What the base does with the hand-written files (the reason of each is the file's own content):
//  - obj-groups (two groups and an object, smoothing, two materials, a texture), 3ds-box, dae-triangle, dae-nested-transforms, obj-missing-material and obj-missing-texture load;
//  - 3ds-truncated, dae-external-reference and obj-empty are refused (obj-bad-numbers was, until Task 5b: it loads 1 shape and 1 triangle) with "Unsupported 3D format" (every loader gave an empty scene);
//  - obj-negative-indices (a polygon of five vertices with relative indices and normals but no texture coordinates) made the base's Triangulator throw a TypeError inside a timer callback (the
//    observer was never told and the loader's queue stayed busy: a hang); with defect 746 it loads, 2 shapes and 4 triangles.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CORPUS_DIR, archiveOf, catalogueModels, corpusLines, corpusFolders, digestOf, loadModel, modelPage, summaryOf } from '../support/model-corpus.mjs';
import { CATALOGUE_SHARDS } from '../support/catalogue-shards.mjs';
import { box3ds, truncated3ds } from '../support/make-3ds.mjs';

const read = (name) => fs.readFileSync(path.join(CORPUS_DIR, name), 'utf8').trimEnd().split('\n');

test('the 3DS files of the corpus are the bytes tests/unit/support/make-3ds.mjs writes', () => {
  assert.ok(fs.readFileSync(path.join(CORPUS_DIR, '3ds-box', 'model.3ds')).equals(box3ds()));
  assert.ok(fs.readFileSync(path.join(CORPUS_DIR, '3ds-truncated', 'model.3ds')).equals(truncated3ds()));
  // the truncated file is a prefix of the box file, cut inside a chunk whose header promises more
  assert.ok(box3ds().subarray(0, truncated3ds().length).equals(truncated3ds()));
  assert.ok(box3ds().length > truncated3ds().length);
});

test('the corpus: 11 models, each a few KB, and the base\'s outcome for each as the snapshot records it', () => {
  const folders = corpusFolders();
  assert.equal(folders.length, 11);
  for (const { name, files } of folders) {
    const size = Object.values(files).reduce((sum, bytes) => sum + bytes.length, 0);
    assert.ok(size < 4096, `${name} holds ${size} bytes`);
  }
  const lines = corpusLines();
  assert.deepEqual(lines, read('corpus-base.txt'));
  const outcome = new Map(lines.map((line) => line.split('\t')).map(([name, summary]) => [name, summary]));
  assert.match(outcome.get('obj-groups'), /^loaded: 3 shapes, 6 triangles$/);
  assert.match(outcome.get('3ds-truncated'), /^error: Unsupported 3D format$/);
  assert.match(outcome.get('obj-negative-indices'), /^loaded: 2 shapes, 4 triangles$/);
});

// The 93 catalogue models are loaded by ModelCorpusCatalogue0..3.test.mjs, a quarter each (tests/unit/support/catalogue-shards.mjs), so that the suites run on several cores
test('the catalogue: 93 models, 93 lines in the snapshot, and every shard file that loads a quarter of them is there', () => {
  assert.equal(catalogueModels().length, 93);
  assert.equal(read('catalogue-base.txt').length, 93);
  for (let part = 0; part < CATALOGUE_SHARDS; part++) {
    const file = path.join(path.dirname(fileURLToPath(import.meta.url)), `ModelCorpusCatalogue${part}.test.mjs`);
    assert.match(fs.readFileSync(file, 'utf8'), new RegExp(`registerSnapshotShard\\(${part}\\);`), file);
  }
});

test('a model that is one file and no archive (a stored resources/<sha256>.obj, .dae or .3ds) loads the scene its archive gives (defect 870)', () => {
  // Java's ModelManager gives each loader the URL of a content that is not an entry (ModelManager.java, loadModel) and the loader reads the file itself: no archive is needed
  const single = corpusFolders().filter(({ files }) => Object.keys(files).length === 1);
  assert.ok(new Set(single.map(({ files }) => path.extname(Object.keys(files)[0]))).size === 3, 'the corpus has a model alone of each kind');
  for (const { name, files } of single) {
    const [bytes] = Object.values(files);
    const alone = loadModel(modelPage(), bytes);
    const archived = loadModel(modelPage(), archiveOf(files));
    if (bytes.length > 0) {
      assert.deepEqual([summaryOf(alone), digestOf(alone)], [summaryOf(archived), digestOf(archived)], name);
    }
  }
});

test('data that starts as an archive and is damaged is still reported as one, and so is an empty file (defect 870)', () => {
  const [{ files }] = corpusFolders().filter(({ name }) => name === 'dae-triangle');
  assert.match(loadModel(modelPage(), archiveOf(files).subarray(0, 60)).error, /zip: not a zip archive/);
  assert.match(loadModel(modelPage(), Buffer.alloc(0)).error, /zip: not a zip archive/);
});

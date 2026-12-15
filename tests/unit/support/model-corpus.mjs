// The model loaders played on the harness (page-code wave, plan 5, Task 1, ruling P5-E): a model, as its archive of entries, goes through
// ModelManager.load (the asynchronous path the editor uses: ZIPTools.getZIP on the stub's asynchronous request, ModelLoader's parse queue on the
// stub's timers), and the scene it gives, or the error it reports, is printed in scene-dump.mjs's format.
//
//   corpusFolders()      the hand-written files of tests/unit/fixtures/page/models/: one folder per model, its files the entries of the archive
//   catalogueModels()    the models of the default furniture catalogue (sh3djs/resources/models/*.zip), name and bytes
//   corpusLines() / catalogueLines()  the base's snapshot, `node tests/unit/support/model-corpus.mjs corpus|catalogue`
//   loadModel(page, bytes)  the outcome: { scene } with the scene's dump, or { error } with the loader's text, or { hung } when the observer never answered,
//                        and `thrown`, the exceptions that escaped a callback (an uncaught exception in a timer, in the browser)
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { zipOf } from './zip-builder.mjs';
import { dumpScene } from './scene-dump.mjs';
import { loadCore } from './core.mjs';
import { APPLICATION } from './scene-cases.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
export const CORPUS_DIR = path.join(ROOT, 'tests', 'unit', 'fixtures', 'page', 'models');
const CATALOGUE_DIR = path.join(ROOT, 'sh3djs', 'resources', 'models');
const MODEL_URL = 'http://models.test/model.zip';

/** The hand-written models: `{ name, files }` with `files` the entries of the archive (name to bytes), in name order. */
export function corpusFolders() {
  return fs.readdirSync(CORPUS_DIR, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort().map((name) => ({
    name,
    files: Object.fromEntries(fs.readdirSync(path.join(CORPUS_DIR, name)).sort().map((file) => [file, fs.readFileSync(path.join(CORPUS_DIR, name, file))])),
  }));
}

/** The archive of a corpus folder. */
export const archiveOf = (files) => zipOf(Object.entries(files).map(([name, data]) => ({ name, data })));

/** The catalogue's model archives: `{ name, bytes }`, in name order. */
export function catalogueModels() {
  return fs.readdirSync(CATALOGUE_DIR).filter((file) => file.endsWith('.zip')).sort().map((file) => ({ name: file, bytes: fs.readFileSync(path.join(CATALOGUE_DIR, file)) }));
}

/**
 * Runs what the page scheduled (its stub timers) until nothing is left, delivering the archive's request first. A callback that throws is what an
 * uncaught exception in a timer is in the browser (it is reported, the page goes on): the messages are returned.
 */
function settle(page) {
  const thrown = [];
  const run = (action) => {
    try {
      action();
    } catch (e) {
      thrown.push(`${e.constructor.name}: ${e.message}`);
    }
  };
  run(() => page.xhr.flush());
  for (let rounds = 0; page.timers.length > 0; rounds++) {
    if (rounds > 100000) {
      throw new Error('model-corpus: the loader keeps scheduling work');
    }
    const [callback] = page.timers.shift();
    run(callback);
    run(() => page.xhr.flush());
  }
  return thrown;
}

/**
 * Loads the model archive `bytes` through ModelManager.load on `page` (a page of loadScenePage with the stubs `setTimeout` and `asyncXMLHttpRequest`,
 * which also holds ModelManager and the loaders). Returns `{ scene }` (the dump of the loaded scene), `{ error }` (the text the loader reported) or
 * `{ hung: true }` when neither observer method ran once everything scheduled had run. The manager's caches are the page's: use a page per model.
 */
export function loadModel(page, bytes) {
  page.xhr.files.set(MODEL_URL, bytes);
  const outcome = {};
  const progress = [];
  const content = new page.URLContent(MODEL_URL);
  page.ModelManager.getInstance().load(content, false, {
    modelLoaded: (model) => { outcome.scene = model; },
    modelError: (error) => { outcome.error = typeof error === 'string' ? error : `${error.constructor.name}: ${error.message}`; },
    progression: (part, info, percentage) => { progress.push([part, info, percentage]); },
  });
  const thrown = settle(page);
  if (outcome.scene !== undefined) {
    return { scene: dumpScene(page, outcome.scene), thrown, progress };
  }
  return outcome.error !== undefined ? { error: outcome.error, thrown, progress } : { hung: true, thrown, progress };
}

/** A model's outcome in one line: what the base's snapshot files hold. */
export function summaryOf(result) {
  const thrown = result.thrown.length > 0 ? ` thrown: ${result.thrown.join('; ')}` : '';
  if (result.scene !== undefined) {
    const lines = result.scene.split('\n');
    const shapes = lines.filter((line) => line.trim() === 'Shape').length;
    const triangles = lines.filter((line) => /^\s*triangles \d+$/.test(line)).reduce((sum, line) => sum + Number(line.trim().split(' ')[1]), 0);
    return `loaded: ${shapes} shapes, ${triangles} triangles${thrown}`;
  }
  return result.error !== undefined ? `error: ${result.error}${thrown}` : `hung: the observer was never told${thrown}`;
}

/** The first 16 hex digits of the sha256 of the scene's dump (`-` when there is no scene). */
export const digestOf = (result) => (result.scene === undefined ? '-' : createHash('sha256').update(result.scene).digest('hex').slice(0, 16));

/** A page for one model: the loaders, the manager and the stubs they read (a page per model: the manager caches what it loaded). */
export const modelPage = () => loadCore({ application: APPLICATION, stubs: ['asyncXMLHttpRequest', 'document', 'canvas', 'getComputedStyle', 'blob', 'setTimeout'] });

/** The snapshot lines (`name<TAB>summary<TAB>digest`) of the hand-written corpus and of the catalogue, as the base loads them. */
export const corpusLines = () => corpusFolders().map(({ name, files }) => {
  const result = loadModel(modelPage(), archiveOf(files));
  return `${name}\t${summaryOf(result)}\t${digestOf(result)}`;
});
export const catalogueLines = () => catalogueModels().map(({ name, bytes }) => {
  const result = loadModel(modelPage(), bytes);
  return `${name}\t${summaryOf(result)}\t${digestOf(result)}`;
});

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [command] = process.argv.slice(2);
  if (command === 'corpus' || command === 'catalogue') {
    process.stdout.write(`${(command === 'corpus' ? corpusLines() : catalogueLines()).join('\n')}\n`);
  } else {
    console.error('usage: model-corpus.mjs corpus|catalogue   (prints the snapshot lines of tests/unit/fixtures/page/models/{corpus,catalogue}-base.txt)');
    process.exit(1);
  }
}

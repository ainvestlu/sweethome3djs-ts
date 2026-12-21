// The two catalogue tests that load the 93 models of the default catalogue one by one (page/ModelCorpus.test.mjs: the scene snapshot; page/OBJLoader.test.mjs: the Java digests), each cut
// into CATALOGUE_SHARDS test files (page/ModelCorpusCatalogue<n>.test.mjs, page/OBJLoaderCatalogue<n>.test.mjs) so that `node --test` runs them side by side on several cores: shard <n>
// holds the models whose position in name order, from 0, leaves <n> when divided by CATALOGUE_SHARDS. Together the shards check the same 93 lines against the same fixtures; the guards in
// ModelCorpus.test.mjs and OBJLoader.test.mjs check that the 93 are there and that no shard file is missing.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { CORPUS_DIR, catalogueModels, digestOf, loadModel, modelPage, summaryOf } from './model-corpus.mjs';
import { loadObj, positionDigest } from './obj-cases.mjs';

export const CATALOGUE_SHARDS = 4;

/** The catalogue's models of shard <part>, each with its position in name order. */
export const catalogueShard = (part) => catalogueModels().map((entry, index) => ({ ...entry, index })).filter(({ index }) => index % CATALOGUE_SHARDS === part);

const fixtureLines = (name) => fs.readFileSync(path.join(CORPUS_DIR, name), 'utf8').trimEnd().split('\n');
const nameOfShard = (part) => `models ${catalogueShard(part).map(({ index }) => index).slice(0, 3).join(', ')}, ... (shard ${part + 1} of ${CATALOGUE_SHARDS})`;

/** ModelCorpus.test.mjs's catalogue test for shard <part>: every model of it loads, to the scene catalogue-base.txt records. */
export function registerSnapshotShard(part) {
  test(`the catalogue, ${nameOfShard(part)}: every model loads, to the scene the snapshot records`, () => {
    const snapshot = fixtureLines('catalogue-base.txt');
    const shard = catalogueShard(part);
    assert.ok(shard.length > 0);
    const lines = shard.map(({ name, bytes }) => {
      const result = loadModel(modelPage(), bytes);
      return `${name}\t${summaryOf(result)}\t${digestOf(result)}`;
    });
    assert.deepEqual(lines, shard.map(({ index }) => snapshot[index]));
    assert.equal(lines.filter((line) => line.split('\t')[1].startsWith('loaded: ')).length, shard.length);
  });
}

/** OBJLoader.test.mjs's catalogue test for shard <part>: the triangles, colours and textures of each model are the ones Java gives (obj-java-catalogue.txt). */
export function registerObjDigestShard(part) {
  test(`the catalogue, ${nameOfShard(part)}: the models give the triangles, colours and textures Java gives (obj-java-catalogue.txt)`, () => {
    const expected = fs.readFileSync(path.join(CORPUS_DIR, 'obj-java-catalogue.txt'), 'utf8').split('\n').filter((line) => line !== '' && !line.startsWith('#'));
    const shard = catalogueShard(part);
    assert.ok(shard.length > 0);
    const actual = shard.map(({ name, bytes }) => `${name}\t${positionDigest(loadObj(modelPage(), bytes).scene.split('\n'))}`);
    assert.deepEqual(actual, shard.map(({ index }) => expected[index]));
  });
}

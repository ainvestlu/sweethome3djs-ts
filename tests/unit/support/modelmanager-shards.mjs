// The 100 per-model tests of ModelManager.test.mjs (the 93 catalogue models and the 7 corpus folders Java loads: each asked 28 values, each compared with Java's answer), cut into MODEL_MANAGER_SHARDS test files
// (page/ModelManagerModels<n>.test.mjs) so that `node --test` runs them side by side on several cores: shard <n> holds the models whose position in MODEL_NAMES leaves <n> when divided by it. The guard in
// ModelManager.test.mjs checks that every shard file is there.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { KNOWN_DIFFERENCES, MODEL_NAMES, loadedModel, parseFixture, sameValue, valuesOf } from './modelmanager-cases.mjs';

export const MODEL_MANAGER_SHARDS = 3;

const FIXTURES = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'fixtures', 'page', 'models');
const java = parseFixture(fs.readFileSync(path.join(FIXTURES, 'modelmanager-java-output.txt'), 'utf8'));

// Java 3D's scene numbers a second node of one name `x[1]`, the page keeps the name (P5-T5-12, class C, left to the owner): the trees are compared without the counters
const withoutCounters = (tree) => tree.replace(/\[\d+\]/g, '');

// The page's values of the keys that differ from Java's for corpus/dae-nested-transforms (carry item 102)
const nestedPage = new Map(fs.readFileSync(new URL('../fixtures/page/models/modelmanager-dae-nested-page.txt', import.meta.url), 'utf8')
  .split('\n').filter((line) => line !== '' && !line.startsWith('#')).map((line) => line.split('\t')));

/** The per-model tests of shard <part>. */
export function registerModelShard(part) {
  MODEL_NAMES.forEach((name, position) => {
    if (position % MODEL_MANAGER_SHARDS !== part) {
      return;
    }
    test(`${name}: the page answers what Java's ModelManager answers (MM.java: bounds 339, normalization 401-470, rotation 481, areas 1925-2060, materials 1553)`, () => {
      const { page, mm, node } = loadedModel(name);
      const values = valuesOf(page, mm, node);
      const known = KNOWN_DIFFERENCES[name] === undefined ? [] : KNOWN_DIFFERENCES[name];
      for (const [what, expected] of java.get(name)) {
        const actual = values.get(what);
        if (known.includes(what)) {
          // carry items 102 and 104, and P5-T9-5: listed keys differ from Java's, never by more than the rounding of a float at each group
          assert.equal(sameValue(what, expected, actual), false, `${name} ${what} is Java's now: drop it from KNOWN_DIFFERENCES`);
          if (what === 'vcount') {
            assert.deepEqual([expected, actual], ['105', '144']);
          } else if (what === 'materials') {
            assert.deepEqual([expected.split('/')[2], actual.split('/')[2]], ['0.5', '0']);
            assert.equal(actual, expected.replace('/0.5/', '/0/'));
          } else {
            assert.equal(actual, nestedPage.get(what), `${name} ${what}: the page's value is pinned in modelmanager-dae-nested-page.txt`);
            const kind = what.split(' ')[0];
            const floats = expected.replace('|', ',').split(',').map((text) => Math.fround(Number(text)));
            // Java prints a matrix row by row, the page column by column
            const javaValues = kind === 'norm' ? [0, 1, 2, 3].flatMap((column) => [0, 1, 2, 3].map((row) => floats[row * 4 + column])) : floats;
            const pageValues = actual.replace('|', ',').split(',').map(Number);
            const largest = Math.max(...javaValues.map(Math.abs));
            // two float ulps of the largest element (a value that is 0 in Java: 1e-5)
            const tolerance = Math.max(2.1 * 2 ** (Math.floor(Math.log2(Math.max(largest, 1e-30))) - 23), 1e-5);
            assert.ok(javaValues.every((x, i) => Math.abs(x - pageValues[i]) <= tolerance), `${name} ${what}: Java ${expected}, the page ${actual}`);
          }
        } else if (what === 'tree') {
          assert.equal(withoutCounters(actual), withoutCounters(expected), `${name} ${what}`);
        } else {
          assert.ok(sameValue(what, expected, actual), `${name} ${what}: Java ${expected}, the page ${actual}`);
        }
      }
    });
  });
}

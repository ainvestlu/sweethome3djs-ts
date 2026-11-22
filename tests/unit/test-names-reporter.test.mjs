// Unit tests of tests/unit/support/test-names-reporter.mjs, the node:test reporter that writes the titles of the passed tests
// per file for the record check of the signature inventory (docs/AUDIT.md, "The record check"), on synthetic events.
import test from 'node:test';
import assert from 'node:assert/strict';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import testNamesReporter from './support/test-names-reporter.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const A = join(ROOT, 'tests/unit/core/model/A.test.mjs');
const B = join(ROOT, 'tests/unit/core/model/B.test.mjs');

async function report(events) {
  let out = '';
  for await (const chunk of testNamesReporter((async function* () { yield* events; })())) {
    out += chunk;
  }
  return JSON.parse(out);
}

const start = (file, nesting, name) => ({ type: 'test:start', data: { file, nesting, name } });
const pass = (file, nesting, name, extra = {}) => ({ type: 'test:pass', data: { file, nesting, name, details: { type: 'test' }, ...extra } });

test('the reporter lists the passed tests per repo-relative file, sorted, a subtest as "parent > child"', async () => {
  const names = await report([
    start(B, 0, 'second'), pass(B, 0, 'second'),
    start(A, 0, 'parent'), start(A, 1, 'child'), pass(A, 1, 'child'),
    start(A, 1, 'other child'), pass(A, 1, 'other child'), pass(A, 0, 'parent'),
    start(A, 0, 'alone'), pass(A, 0, 'alone'),
  ]);
  assert.deepEqual(names, {
    'tests/unit/core/model/A.test.mjs': ['alone', 'parent', 'parent > child', 'parent > other child'],
    'tests/unit/core/model/B.test.mjs': ['second'],
  });
});

test('the reporter leaves out failed, skipped and todo tests, suites, and events without a file', async () => {
  const names = await report([
    start(A, 0, 'failing'), { type: 'test:fail', data: { file: A, nesting: 0, name: 'failing' } },
    start(A, 0, 'skipped'), pass(A, 0, 'skipped', { skip: true }),
    start(A, 0, 'todo'), pass(A, 0, 'todo', { todo: true }),
    start(A, 0, 'a suite'), pass(A, 0, 'a suite', { details: { type: 'suite' } }),
    { type: 'test:diagnostic', data: { message: 'tests 4' } },
    start(A, 0, 'kept'), pass(A, 0, 'kept'),
  ]);
  assert.deepEqual(names, { 'tests/unit/core/model/A.test.mjs': ['kept'] });
});

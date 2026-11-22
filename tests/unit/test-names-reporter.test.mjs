// Unit tests of tests/unit/support/test-names-reporter.mjs, the node:test reporter that writes the titles of the passed tests
// per file, and the digests of the test files of the run, for the record check of the signature inventory (docs/AUDIT.md,
// "The record check"), on synthetic events and a temporary tree.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createTestNamesReporter } from './support/test-names-reporter.mjs';

function tree() {
  const root = mkdtempSync(join(tmpdir(), 'reporter-'));
  mkdirSync(join(root, 'tests/unit/core/model'), { recursive: true });
  writeFileSync(join(root, 'tests/unit/core/model/A.test.mjs'), "test('alone', () => {});\n");
  writeFileSync(join(root, 'tests/unit/core/model/B.test.mjs'), "test('second', () => {});\n");
  return root;
}
const sha = (text) => createHash('sha256').update(text).digest('hex');

async function report(root, events) {
  let out = '';
  for await (const chunk of createTestNamesReporter(root)((async function* () { yield* events; })())) {
    out += chunk;
  }
  return JSON.parse(out);
}

const start = (file, nesting, name) => ({ type: 'test:start', data: { file, nesting, name } });
const pass = (file, nesting, name, extra = {}) => ({ type: 'test:pass', data: { file, nesting, name, details: { type: 'test' }, ...extra } });

test('the reporter lists the passed tests per repo-relative file, sorted, a subtest as "parent > child", and digests every test file', async () => {
  const root = tree();
  try {
    const A = join(root, 'tests/unit/core/model/A.test.mjs');
    const B = join(root, 'tests/unit/core/model/B.test.mjs');
    const names = await report(root, [
      start(B, 0, 'second'), pass(B, 0, 'second'),
      start(A, 0, 'parent'), start(A, 1, 'child'), pass(A, 1, 'child'),
      start(A, 1, 'other child'), pass(A, 1, 'other child'), pass(A, 0, 'parent'),
      start(A, 0, 'alone'), pass(A, 0, 'alone'),
    ]);
    assert.deepEqual(names, {
      testFiles: {
        'tests/unit/core/model/A.test.mjs': sha("test('alone', () => {});\n"),
        'tests/unit/core/model/B.test.mjs': sha("test('second', () => {});\n"),
      },
      passed: {
        'tests/unit/core/model/A.test.mjs': ['alone', 'parent', 'parent > child', 'parent > other child'],
        'tests/unit/core/model/B.test.mjs': ['second'],
      },
    });
  } finally {
    rmSync(root, { recursive: true });
  }
});

test('the reporter leaves out failed, skipped and todo tests, suites, and events without a file', async () => {
  const root = tree();
  try {
    const A = join(root, 'tests/unit/core/model/A.test.mjs');
    const names = await report(root, [
      start(A, 0, 'failing'), { type: 'test:fail', data: { file: A, nesting: 0, name: 'failing' } },
      start(A, 0, 'skipped'), pass(A, 0, 'skipped', { skip: true }),
      start(A, 0, 'todo'), pass(A, 0, 'todo', { todo: true }),
      start(A, 0, 'a suite'), pass(A, 0, 'a suite', { details: { type: 'suite' } }),
      { type: 'test:diagnostic', data: { message: 'tests 4' } },
      start(A, 0, 'kept'), pass(A, 0, 'kept'),
    ]);
    assert.deepEqual(names.passed, { 'tests/unit/core/model/A.test.mjs': ['kept'] });
  } finally {
    rmSync(root, { recursive: true });
  }
});

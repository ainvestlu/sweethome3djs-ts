// Unit tests of bin/lib/coverage-record.mjs: the validation of the coverage record and its exact comparison.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { coreFiles, recordFromSummary, recordProblems, compareProblems, checkProblems } from '../../bin/lib/coverage-record.mjs';

const count = (covered, total) => ({ covered, total });
const entry = (l = [3, 4], b = [1, 2], f = [2, 2]) => ({ lines: count(...l), branches: count(...b), functions: count(...f) });
const A = 'sh3djs/src/core/model/A.ts';
const B = 'sh3djs/src/core/model/B.ts';
const record = () => ({ [A]: entry(), [B]: entry([0, 5], [0, 0], [0, 1]) });
const files = [A, B];

test('a valid record has no problems', () => {
  assert.deepEqual(recordProblems(record(), files), []);
});

test('a file missing from the record, or an extra key, is refused', () => {
  const r = record();
  delete r[B];
  assert.deepEqual(recordProblems(r, files), [`tests/unit/core/coverage.json: missing ${B}`]);
  const extra = { ...record(), 'sh3djs/src/core/model/C.ts': entry() };
  assert.deepEqual(recordProblems(extra, files), ['tests/unit/core/coverage.json: sh3djs/src/core/model/C.ts is not a core file']);
});

test('unsorted keys are refused', () => {
  const r = record();
  assert.match(recordProblems({ [B]: r[B], [A]: r[A] }, files).join('\n'), /keys must be sorted/);
});

test('non-integers, negatives and covered above total are refused', () => {
  for (const bad of [count(1.5, 2), count(-1, 2), count(1, -2), count('1', 2), count(null, 2)]) {
    const r = record();
    r[A].lines = bad;
    assert.match(recordProblems(r, files).join('\n'), /lines must be non-negative integers/, JSON.stringify(bad));
  }
  const r = record();
  r[A].branches = count(3, 2);
  assert.deepEqual(recordProblems(r, files), [`tests/unit/core/coverage.json: ${A} branches covered 3 is above total 2`]);
});

test('missing or extra metrics and counts are refused', () => {
  let r = record();
  delete r[A].functions;
  assert.match(recordProblems(r, files).join('\n'), /exactly the keys lines, branches, functions/);
  r = record();
  r[A].statements = count(1, 1);
  assert.match(recordProblems(r, files).join('\n'), /exactly the keys lines, branches, functions/);
  r = record();
  r[A].lines = { covered: 1 };
  assert.match(recordProblems(r, files).join('\n'), /lines must have exactly the keys covered, total/);
  r = record();
  r[A].lines = { covered: 1, total: 2, skipped: 0 };
  assert.match(recordProblems(r, files).join('\n'), /lines must have exactly the keys covered, total/);
});

test('a record that is not an object, or an entry that is not, is refused', () => {
  assert.equal(recordProblems([], files).length, 1);
  assert.equal(recordProblems(null, files).length, 1);
  assert.match(recordProblems({ [A]: 3, [B]: entry() }, files).join('\n'), /must be an object with exactly/);
});

test('an identical measurement has no problems', () => {
  assert.deepEqual(compareProblems(record(), record()), []);
  assert.deepEqual(checkProblems(record(), record(), files), []);
});

test('the comparison reports files above and below the record with found against recorded', () => {
  const found = record();
  found[A].lines = count(4, 4);
  found[B].functions = count(0, 1);
  found[B].branches = count(0, 0);
  const recorded = record();
  recorded[B].lines = count(2, 5);
  assert.deepEqual(compareProblems(found, recorded), [
    `${A} lines: found 4/4, above the record 3/4`,
    `${B} lines: found 0/5, below the record 2/5`,
  ]);
  const total = record();
  total[A].branches = count(1, 3);
  assert.deepEqual(compareProblems(total, record()), [`${A} branches: found 1/3, different total than the record 1/2`]);
});

test('the comparison reports files measured but not recorded and recorded but not measured', () => {
  const found = record();
  delete found[B];
  assert.deepEqual(compareProblems(found, record()), [`${B}: in the record but not measured`]);
  assert.deepEqual(compareProblems(record(), found), [`${B}: measured but not in the record`]);
});

test('checkProblems reports an invalid record before comparing', () => {
  const r = record();
  r[A].lines = count(9, 4);
  assert.match(checkProblems(record(), r, files)[0], /above total/);
});

test('recordFromSummary makes repo-relative sorted keys with lines, branches and functions only', () => {
  const root = '/r';
  const metric = (c, t) => ({ total: t, covered: c, skipped: 0, pct: 0 });
  const summary = {
    total: { lines: metric(1, 1), branches: metric(0, 0), functions: metric(0, 0) },
    '/r/sh3djs/src/core/model/B.ts': { lines: metric(0, 5), statements: metric(0, 5), branches: metric(0, 0), functions: metric(0, 1) },
    '/r/sh3djs/src/core/model/A.ts': { lines: metric(3, 4), statements: metric(3, 4), branches: metric(1, 2), functions: metric(2, 2) },
  };
  const out = recordFromSummary(summary, root);
  assert.deepEqual(Object.keys(out), [A, B]);
  assert.deepEqual(out, record());
  assert.throws(() => recordFromSummary({ '/elsewhere/X.ts': summary['/r/sh3djs/src/core/model/A.ts'] }, root), /outside/);
  assert.throws(() => recordFromSummary({ '/r/sh3djs/src/core/model/A.ts': { lines: metric(1, 1) } }, root), /no "branches"/);
});

test('coreFiles lists the .ts files under sh3djs/src/core, types/ and declaration files excluded, sorted', () => {
  const root = mkdtempSync(join(tmpdir(), 'cov-record-'));
  try {
    for (const d of ['model', 'io', 'types']) mkdirSync(join(root, 'sh3djs/src/core', d), { recursive: true });
    for (const f of ['model/Wall.ts', 'io/Zed.ts', 'io/Alpha.ts', 'zz.ts', 'model/Wall.d.ts', 'model/notes.txt', 'types/x.ts']) {
      writeFileSync(join(root, 'sh3djs/src/core', f), '');
    }
    assert.deepEqual(coreFiles(root), ['sh3djs/src/core/io/Alpha.ts', 'sh3djs/src/core/io/Zed.ts', 'sh3djs/src/core/model/Wall.ts', 'sh3djs/src/core/zz.ts']);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

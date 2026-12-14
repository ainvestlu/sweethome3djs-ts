// Unit tests of bin/lib/coverage-record.mjs: the validation of the coverage record (set-aside, emitted and leftover counts
// included), its exact comparison and the refactoring stage of an entry.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { pageFilesOnDisk } from '../../bin/lib/core-files.mjs';
import { fileURLToPath } from 'node:url';
import { projectFiles, programFiles } from '../../bin/lib/core-files.mjs';
import { coreFiles, logicFiles, recordFromSummary, recordProblems, compareProblems, checkProblems, dropProblems, stageOf, strictStageProblems } from '../../bin/lib/coverage-record.mjs';

const count = (covered, total) => ({ covered, total });
const aside = (branches = {}, lines = 0, functions = 0) => ({
  branches: { fieldDefault: 0, dispatch: 0, lazyStatic: 0, overloadThrow: 0, ...branches }, lines, functions,
});
const emit = (kinds = {}) => ({ superReturn: 0, namespaceMerge: 0, ...kinds });
const left = (kinds = {}) => ({ dispatchChain: 0, lazyStatic: 0, fieldDefault: 0, ...kinds });
const entry = (l = [3, 4], b = [1, 2], f = [2, 2], a = aside(), e = emit(), o = left()) => ({
  lines: count(...l), branches: count(...b), functions: count(...f), setAside: a, emitted: e, leftovers: o,
});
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
  assert.deepEqual(recordProblems(extra, files), ['tests/unit/core/coverage.json: sh3djs/src/core/model/C.ts is not a file of a project']);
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
  assert.match(recordProblems(r, files).join('\n'), /exactly the keys lines, branches, functions, setAside, emitted, leftovers/);
  r = record();
  r[A].lines = { covered: 1 };
  assert.match(recordProblems(r, files).join('\n'), /lines must have exactly the keys covered, total/);
  r = record();
  r[A].lines = { covered: 1, total: 2, skipped: 0 };
  assert.match(recordProblems(r, files).join('\n'), /lines must have exactly the keys covered, total/);
});

test('a missing or malformed setAside is refused: keys, kinds, non-negative integers', () => {
  let r = record();
  delete r[A].setAside;
  assert.deepEqual(recordProblems(r, files), [`tests/unit/core/coverage.json: ${A} must have exactly the keys lines, branches, functions, setAside, emitted, leftovers`]);
  for (const bad of [null, 3, [], { branches: aside().branches, lines: 0 }, { ...aside(), statements: 0 }]) {
    r = record();
    r[A].setAside = bad;
    assert.match(recordProblems(r, files).join('\n'), /setAside must have exactly the keys branches, lines, functions/, JSON.stringify(bad));
  }
  for (const branches of [null, { fieldDefault: 0, dispatch: 0, lazyStatic: 0 }, { ...aside().branches, other: 0 }]) {
    r = record();
    r[A].setAside = { ...aside(), branches };
    assert.match(recordProblems(r, files).join('\n'),
      /setAside\.branches must have exactly the keys fieldDefault, dispatch, lazyStatic, overloadThrow/, JSON.stringify(branches));
  }
  for (const bad of [-1, 1.5, '1', null]) {
    r = record();
    r[A].setAside = aside({ dispatch: bad });
    assert.match(recordProblems(r, files).join('\n'), /setAside\.branches\.dispatch must be a non-negative integer/, JSON.stringify(bad));
    r = record();
    r[A].setAside = aside({}, bad);
    assert.match(recordProblems(r, files).join('\n'), /setAside\.lines must be a non-negative integer/, JSON.stringify(bad));
    r = record();
    r[A].setAside = aside({}, 0, bad);
    assert.match(recordProblems(r, files).join('\n'), /setAside\.functions must be a non-negative integer/, JSON.stringify(bad));
  }
});

test('covered + set aside above total is refused for each metric', () => {
  let r = record();
  r[A].setAside = aside({ fieldDefault: 1, overloadThrow: 1 }); // branches 1/2 covered, 2 set aside
  assert.deepEqual(recordProblems(r, files), [`tests/unit/core/coverage.json: ${A} setAside: branches covered 1 + set aside 2 is above total 2`]);
  r = record();
  r[A].setAside = aside({ dispatch: 1 }, 2, 1); // lines 3/4 + 2, functions 2/2 + 1
  assert.deepEqual(recordProblems(r, files), [
    `tests/unit/core/coverage.json: ${A} setAside: lines covered 3 + set aside 2 is above total 4`,
    `tests/unit/core/coverage.json: ${A} setAside: functions covered 2 + set aside 1 is above total 2`,
  ]);
  r = record();
  r[A].setAside = aside({ lazyStatic: 1 }, 1);
  assert.deepEqual(recordProblems(r, files), []);
});

test('a missing or malformed emitted is refused: keys, non-negative integers, covered + set aside + emitted above total', () => {
  const r = record();
  delete r[A].emitted;
  assert.deepEqual(recordProblems(r, files), [`tests/unit/core/coverage.json: ${A} must have exactly the keys lines, branches, functions, setAside, emitted, leftovers`]);
  for (const bad of [null, [], {}, { superReturn: 0 }, { ...emit(), extra: 0 }]) {
    r[A].emitted = bad;
    assert.deepEqual(recordProblems(r, files),
      [`tests/unit/core/coverage.json: ${A} emitted must have exactly the keys superReturn, namespaceMerge`], JSON.stringify(bad));
  }
  for (const bad of [-1, 1.5, '1', null]) {
    r[A].emitted = emit({ namespaceMerge: bad });
    assert.match(recordProblems(r, files).join('\n'), /emitted\.namespaceMerge must be a non-negative integer/, JSON.stringify(bad));
  }
  r[A].emitted = emit({ superReturn: 1 }); // branches 1/2 covered, 1 emitted: valid
  assert.deepEqual(recordProblems(r, files), []);
  r[A].setAside = aside({ dispatch: 1 });
  assert.deepEqual(recordProblems(r, files),
    [`tests/unit/core/coverage.json: ${A} emitted: branches covered 1 + set aside 1 + emitted 1 is above total 2`]);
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

test('the comparison reports every set-aside count that differs from the record', () => {
  const found = record();
  found[A].setAside = aside({ fieldDefault: 1, overloadThrow: 0 }, 1);
  const recorded = record();
  recorded[A].setAside = aside({ overloadThrow: 1 }, 0, 0);
  assert.deepEqual(compareProblems(found, recorded), [
    `${A} setAside.branches.fieldDefault: found 1, the record 0`,
    `${A} setAside.branches.overloadThrow: found 0, the record 1`,
    `${A} setAside.lines: found 1, the record 0`,
  ]);
  assert.deepEqual(dropProblems(found, recorded), []); // drops compare covered counts only
});

test('the comparison reports every emitted count that differs from the record', () => {
  const found = record();
  found[A].emitted = emit({ superReturn: 1 });
  const recorded = record();
  recorded[A].emitted = emit({ namespaceMerge: 1 });
  assert.deepEqual(compareProblems(found, recorded), [
    `${A} emitted.superReturn: found 1, the record 0`,
    `${A} emitted.namespaceMerge: found 0, the record 1`,
  ]);
});

test('stageOf: 0 below stage 1, 1 when covered + set aside = total with something set aside, 2 at 100 % with nothing set aside', () => {
  assert.equal(stageOf(entry()), 0);
  assert.equal(stageOf(entry([4, 4], [1, 2], [2, 2], aside({ dispatch: 1 }))), 1);
  assert.equal(stageOf(entry([3, 4], [0, 2], [1, 2], aside({ fieldDefault: 1, lazyStatic: 1 }, 1, 1))), 1);
  assert.equal(stageOf(entry([3, 4], [2, 2], [2, 2], aside())), 0); // a real line uncovered
  assert.equal(stageOf(entry([4, 4], [1, 2], [1, 2], aside({ dispatch: 1 }))), 0); // a real function uncovered
  assert.equal(stageOf(entry([4, 4], [2, 2], [2, 2])), 2);
  assert.equal(stageOf(entry([0, 0], [0, 0], [0, 0])), 2); // an interface-only file
});

test('stageOf: emitted branches count toward stage 1 and stage 2 but are not set aside', () => {
  assert.equal(stageOf(entry([4, 4], [1, 2], [2, 2], aside(), emit({ superReturn: 1 }))), 2);
  assert.equal(stageOf(entry([4, 4], [0, 2], [2, 2], aside({ overloadThrow: 1 }), emit({ namespaceMerge: 1 }))), 1);
  assert.equal(stageOf(entry([4, 4], [0, 3], [2, 2], aside({ overloadThrow: 1 }), emit({ namespaceMerge: 1 }))), 0); // a real branch
  assert.equal(stageOf(entry([4, 4], [0, 2], [2, 2], aside(), emit({ superReturn: 1 }))), 0); // a real branch
});

test('stageOf: a leftover still in the source keeps a file at stage 1 though covered with nothing set aside (Ruling U)', () => {
  // PieceOfFurniture.ts's IDENTITY_ROTATION_$LI$ (gone since plan 2, Task 3) was covered on both sides and read stage 2 before the
  // leftovers were counted
  assert.equal(stageOf(entry([4, 4], [2, 2], [2, 2], aside(), emit(), left({ lazyStatic: 1 }))), 1);
  assert.equal(stageOf(entry([4, 4], [2, 2], [2, 2], aside(), emit(), left({ dispatchChain: 1 }))), 1);
  assert.equal(stageOf(entry([4, 4], [2, 2], [2, 2], aside(), emit(), left({ fieldDefault: 2 }))), 1);
  assert.equal(stageOf(entry([3, 4], [2, 2], [2, 2], aside(), emit(), left({ lazyStatic: 1 }))), 0); // a real line uncovered
  assert.equal(stageOf(entry([4, 4], [2, 2], [2, 2], aside(), emit(), left())), 2);
});

test('a missing or malformed leftovers is refused: keys, non-negative integers', () => {
  const r = record();
  delete r[A].leftovers;
  assert.deepEqual(recordProblems(r, files), [`tests/unit/core/coverage.json: ${A} must have exactly the keys lines, branches, functions, setAside, emitted, leftovers`]);
  for (const bad of [null, [], {}, { ...left(), extra: 0 }]) {
    r[A].leftovers = bad;
    assert.deepEqual(recordProblems(r, files),
      [`tests/unit/core/coverage.json: ${A} leftovers must have exactly the keys dispatchChain, lazyStatic, fieldDefault`], JSON.stringify(bad));
  }
  for (const bad of [-1, 1.5, '1', null]) {
    r[A].leftovers = left({ lazyStatic: bad });
    assert.match(recordProblems(r, files).join('\n'), /leftovers\.lazyStatic must be a non-negative integer/, JSON.stringify(bad));
  }
});

test('the comparison reports every leftover count that differs from the record', () => {
  const found = record();
  found[A].leftovers = left({ lazyStatic: 1 });
  const recorded = record();
  recorded[A].leftovers = left({ fieldDefault: 2 });
  assert.deepEqual(compareProblems(found, recorded), [
    `${A} leftovers.lazyStatic: found 1, the record 0`,
    `${A} leftovers.fieldDefault: found 0, the record 2`,
  ]);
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

test('checkProblems reports a file on the strict list whose entry is below stage 2 (the strict list gates the stage)', () => {
  // A at stage 0 (a line uncovered), B at stage 2 (an interface-only file): only A is reported
  const found = record();
  found[B] = entry([0, 0], [0, 0], [0, 0]);
  assert.equal(stageOf(found[A]), 0);
  assert.equal(stageOf(found[B]), 2);
  assert.deepEqual(checkProblems(found, found, files, [A, B]), [`${A}: on the strict list but at stage 0`]);
  // stage 1: a leftover still in the source
  found[A] = entry([4, 4], [2, 2], [2, 2], aside(), emit(), left({ fieldDefault: 1 }));
  assert.deepEqual(checkProblems(found, found, files, [A, B]), [`${A}: on the strict list but at stage 1`]);
  assert.deepEqual(strictStageProblems(found, [A, B]), [`${A}: on the strict list but at stage 1`]);
  // off the list, or at stage 2, nothing; without a list, nothing
  assert.deepEqual(checkProblems(found, found, files, [B]), []);
  assert.deepEqual(checkProblems(found, found, files), []);
});

test('coverage-record --check reads sh3djs/strict-files.json and fails a listed file below stage 2', () => {
  const root = mkdtempSync(join(tmpdir(), 'cov-check-'));
  const script = fileURLToPath(new URL('../../bin/lib/coverage-record.mjs', import.meta.url));
  try {
    mkdirSync(join(root, 'sh3djs/src/core/model'), { recursive: true });
    mkdirSync(join(root, '.coverage'), { recursive: true });
    mkdirSync(join(root, 'tests/unit/core'), { recursive: true });
    writeFileSync(join(root, 'sh3djs/src/core/model/A.ts'), '');
    const metric = (c, t) => ({ total: t, covered: c, skipped: 0, pct: 0 });
    writeFileSync(join(root, '.coverage/coverage-summary.json'), JSON.stringify({
      [join(root, A)]: { lines: metric(3, 4), branches: metric(1, 2), functions: metric(2, 2) },
    }));
    writeFileSync(join(root, '.coverage/coverage-final.json'), JSON.stringify({ [join(root, A)]: emptyCoverage() }));
    writeFileSync(join(root, 'tests/unit/core/coverage.json'), `${JSON.stringify({ [A]: entry() }, null, 2)}\n`);
    writeFileSync(join(root, 'sh3djs/strict-files.json'), '[]\n');
    const unlisted = spawnSync(process.execPath, [script, '--check', root], { encoding: 'utf8' });
    assert.equal(unlisted.status, 0, unlisted.stderr);
    writeFileSync(join(root, 'sh3djs/strict-files.json'), `${JSON.stringify([A])}\n`);
    const listed = spawnSync(process.execPath, [script, '--check', root], { encoding: 'utf8' });
    assert.equal(listed.status, 1);
    assert.match(listed.stderr, /coverage record: sh3djs\/src\/core\/model\/A\.ts: on the strict list but at stage 0/);
    // the list missing: a plain message naming the file, exit 1, not a bare ENOENT stack
    rmSync(join(root, 'sh3djs/strict-files.json'));
    const missing = spawnSync(process.execPath, [script, '--check', root], { encoding: 'utf8' });
    assert.equal(missing.status, 1);
    assert.match(missing.stderr, /^coverage record: sh3djs\/strict-files\.json is missing under /);
    assert.doesNotMatch(missing.stderr, /ENOENT|\n\s+at /);
    // the list malformed: a plain message naming the file, exit 1, not a bare SyntaxError stack (item 32)
    writeFileSync(join(root, 'sh3djs/strict-files.json'), '["a",\n');
    const malformed = spawnSync(process.execPath, [script, '--check', root], { encoding: 'utf8' });
    assert.equal(malformed.status, 1);
    assert.match(malformed.stderr, /^coverage record: sh3djs\/strict-files\.json under .* is not valid JSON: /);
    assert.doesNotMatch(malformed.stderr, /\n\s+at /);
    // the record missing: a plain message naming the file, exit 1, not a bare ENOENT stack (item 31)
    writeFileSync(join(root, 'sh3djs/strict-files.json'), '[]\n');
    rmSync(join(root, 'tests/unit/core/coverage.json'));
    const noRecord = spawnSync(process.execPath, [script, '--check', root], { encoding: 'utf8' });
    assert.equal(noRecord.status, 1);
    assert.match(noRecord.stderr, /^coverage record: tests\/unit\/core\/coverage\.json is missing under /);
    assert.doesNotMatch(noRecord.stderr, /ENOENT|\n\s+at /);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

const emptyCoverage = () => ({ statementMap: {}, s: {}, fnMap: {}, f: {}, branchMap: {}, b: {} });

test('recordFromSummary makes repo-relative sorted keys with lines, branches, functions and the set-aside counts', () => {
  const root = '/r';
  const metric = (c, t) => ({ total: t, covered: c, skipped: 0, pct: 0 });
  const summary = {
    total: { lines: metric(1, 1), branches: metric(0, 0), functions: metric(0, 0) },
    '/r/sh3djs/src/core/model/B.ts': { lines: metric(0, 5), statements: metric(0, 5), branches: metric(0, 0), functions: metric(0, 1) },
    '/r/sh3djs/src/core/model/A.ts': { lines: metric(3, 4), statements: metric(3, 4), branches: metric(1, 2), functions: metric(2, 2) },
  };
  const srcA = 'class A {\n    x: number;\n    constructor() {\n        if (this.x === undefined) { this.x = 0; } \n    }\n}\n';
  const guard = { start: { line: 4, column: 34 }, end: { line: 4, column: 49 } }; // { this.x = 0; }
  const final = {
    '/r/sh3djs/src/core/model/A.ts': { ...emptyCoverage(), branchMap: { 0: { loc: guard, locations: [guard] } }, b: { 0: [0] } },
    '/r/sh3djs/src/core/model/B.ts': emptyCoverage(),
  };
  const sources = { '/r/sh3djs/src/core/model/A.ts': srcA, '/r/sh3djs/src/core/model/B.ts': '' };
  const read = (file) => sources[file];
  const out = recordFromSummary(summary, root, final, read);
  assert.deepEqual(Object.keys(out), [A, B]);
  const expected = record();
  expected[A].setAside = aside({ fieldDefault: 1 });
  expected[A].leftovers = left({ fieldDefault: 1 });
  assert.deepEqual(out, expected);
  assert.throws(() => recordFromSummary({ '/elsewhere/X.ts': summary['/r/sh3djs/src/core/model/A.ts'] }, root, final, read), /outside/);
  assert.throws(() => recordFromSummary({ '/r/sh3djs/src/core/model/A.ts': { lines: metric(1, 1) } }, root, final, read), /no "branches"/);
  assert.throws(() => recordFromSummary(summary, root, { '/r/sh3djs/src/core/model/A.ts': final['/r/sh3djs/src/core/model/A.ts'] }, read),
    /coverage-final\.json has no entry for sh3djs\/src\/core\/model\/B\.ts/);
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

test('dropProblems lists every file whose covered count fell (lines, branches or functions); a rise or an unchanged total is no drop', () => {
  const was = record();
  const now = { [A]: entry([2, 4], [1, 2], [1, 2]), [B]: entry([1, 5], [0, 0], [0, 1]) };
  assert.deepEqual(dropProblems(now, was), [
    `${A} lines: covered 2 of 4, was 3 of 4`,
    `${A} functions: covered 1 of 2, was 2 of 2`,
  ]);
  assert.deepEqual(dropProblems(was, was), []);
  assert.deepEqual(dropProblems(record(), { ...was, [A]: entry([1, 4], [0, 2], [0, 2]) }), []);
  assert.deepEqual(dropProblems({ ...was, 'sh3djs/src/core/model/C.ts': entry() }, was), []); // a new file is no drop
});

test('coverage-record --write refuses a drop (exit 1, record untouched) unless --allow-drop is passed', () => {
  const root = mkdtempSync(join(tmpdir(), 'cov-write-'));
  const script = fileURLToPath(new URL('../../bin/lib/coverage-record.mjs', import.meta.url));
  try {
    mkdirSync(join(root, 'sh3djs/src/core/model'), { recursive: true });
    mkdirSync(join(root, '.coverage'), { recursive: true });
    mkdirSync(join(root, 'tests/unit/core'), { recursive: true });
    writeFileSync(join(root, 'sh3djs/src/core/model/A.ts'), '');
    const metric = (c, t) => ({ total: t, covered: c, skipped: 0, pct: 0 });
    writeFileSync(join(root, '.coverage/coverage-summary.json'), JSON.stringify({
      [join(root, A)]: { lines: metric(2, 4), branches: metric(1, 2), functions: metric(2, 2) },
    }));
    writeFileSync(join(root, '.coverage/coverage-final.json'), JSON.stringify({ [join(root, A)]: emptyCoverage() }));
    const recordFile = join(root, 'tests/unit/core/coverage.json');
    const before = `${JSON.stringify({ [A]: entry() }, null, 2)}\n`;
    writeFileSync(recordFile, before);
    const refused = spawnSync(process.execPath, [script, '--write', root], { encoding: 'utf8' });
    assert.equal(refused.status, 1);
    assert.match(refused.stderr, /sh3djs\/src\/core\/model\/A\.ts lines: covered 2 of 4, was 3 of 4/);
    assert.equal(readFileSync(recordFile, 'utf8'), before);
    const allowed = spawnSync(process.execPath, [script, '--write', root, '--allow-drop'], { encoding: 'utf8' });
    assert.equal(allowed.status, 0);
    const written = JSON.parse(readFileSync(recordFile, 'utf8'))[A];
    assert.equal(written.lines.covered, 2);
    assert.deepEqual(written.setAside, aside());
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('recordFromSummary passes the Java shapes of each file\'s dispatchers to the checker, asked only for a dispatch item', () => {
  const root = '/r';
  const metric = (c, t) => ({ total: t, covered: c, skipped: 0, pct: 0 });
  const src = "class A {\n    constructor(a?: any) {\n        if (((typeof a === 'number') || a === null)) {\n        } else throw new Error('invalid overload');\n    }\n}\n";
  const operand = { start: { line: 3, column: 36 }, end: { line: 3, column: 50 } }; //  || a === null
  const summary = { '/r/sh3djs/src/core/model/A.ts': { lines: metric(4, 4), branches: metric(0, 1), functions: metric(1, 1) } };
  const final = { '/r/sh3djs/src/core/model/A.ts': { ...emptyCoverage(), branchMap: { 0: { loc: operand, locations: [operand] } }, b: { 0: [0] } } };
  const asked = [];
  const shapesOf = (types) => (rel) => {
    asked.push(rel);
    return new Map([['A#constructor', { branches: new Map([[1, [types]]]), ambiguous: new Set() }]]);
  };
  const primitive = recordFromSummary(summary, root, final, () => src, shapesOf(['float']));
  assert.deepEqual(primitive[A].setAside, aside({ dispatch: 1 }));
  assert.deepEqual(asked, [A]);
  const boxed = recordFromSummary(summary, root, final, () => src, shapesOf(['java.lang.Float']));
  assert.deepEqual(boxed[A].setAside, aside());
  asked.length = 0;
  recordFromSummary(summary, root, { '/r/sh3djs/src/core/model/A.ts': emptyCoverage() }, () => src, shapesOf(['float']));
  assert.deepEqual(asked, []); // nothing uncovered in a dispatch condition: the audit is not run
});

test('recordFromSummary records the emitted branches apart from the set-aside ones', () => {
  const root = '/r';
  const metric = (c, t) => ({ total: t, covered: c, skipped: 0, pct: 0 });
  const src = 'class A extends Error {\n    constructor() {\n        super();\n    }\n}\nnamespace A {\n    export const x = 1;\n}\n';
  const afterSuper = { start: { line: 3, column: 15 }, end: { line: 3, column: 16 } }; // the `;` of super();
  const brace = { start: { line: 8, column: 0 }, end: { line: 8, column: 1 } }; // the namespace's }
  const summary = { '/r/sh3djs/src/core/model/A.ts': { lines: metric(4, 4), branches: metric(0, 2), functions: metric(1, 1) } };
  const final = { '/r/sh3djs/src/core/model/A.ts': { ...emptyCoverage(),
    branchMap: { 0: { loc: afterSuper, locations: [afterSuper] }, 1: { loc: brace, locations: [brace] } }, b: { 0: [0], 1: [0] } } };
  const out = recordFromSummary(summary, root, final, () => src);
  assert.deepEqual(out[A].setAside, aside());
  assert.deepEqual(out[A].emitted, emit({ superReturn: 1, namespaceMerge: 1 }));
  assert.equal(stageOf(out[A]), 2);
});

test('recordFromSummary records the leftovers still in the source: a covered lazy static in a namespace keeps the file at stage 1', () => {
  const root = '/r';
  const metric = (c, t) => ({ total: t, covered: c, skipped: 0, pct: 0 });
  const src = 'interface P {}\nnamespace P {\n    export let R: number; export function R_$LI$(): number { if (P.R == null) { P.R = 1; }  return P.R; };\n}\n';
  const summary = { '/r/sh3djs/src/core/model/A.ts': { lines: metric(3, 3), branches: metric(2, 2), functions: metric(1, 1) } };
  const out = recordFromSummary(summary, root, { '/r/sh3djs/src/core/model/A.ts': emptyCoverage() }, () => src);
  assert.deepEqual(out[A].setAside, aside());
  assert.deepEqual(out[A].leftovers, left({ lazyStatic: 1 }));
  assert.equal(stageOf(out[A]), 1);
});

test('logicFiles adds the page .ts files that sh3djs/tsconfig.logic.json lists, and only those, to the core files; without a config it is coreFiles', () => {
  const root = mkdtempSync(join(tmpdir(), 'cov-record-'));
  try {
    mkdirSync(join(root, 'sh3djs/src/core/model'), { recursive: true });
    writeFileSync(join(root, 'sh3djs/src/core/model/Wall.ts'), '');
    for (const f of ['Zed.ts', 'Alpha.ts', 'Unlisted.ts', 'core.js']) writeFileSync(join(root, 'sh3djs/src', f), '');
    assert.deepEqual(logicFiles(root), ['sh3djs/src/core/model/Wall.ts']);
    const files = ['src/core/types/x.d.ts', 'src/core/model/Wall.ts', 'src/Zed.ts', 'src/Alpha.ts', 'src/page.d.ts'];
    writeFileSync(join(root, 'sh3djs/tsconfig.logic.json'), JSON.stringify({ files }));
    assert.deepEqual(logicFiles(root), ['sh3djs/src/Alpha.ts', 'sh3djs/src/Zed.ts', 'sh3djs/src/core/model/Wall.ts']);
    writeFileSync(join(root, 'sh3djs/tsconfig.logic.json'), '{');
    assert.throws(() => logicFiles(root), SyntaxError);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('projectFiles lists the bridges project first, then the logic project; programFiles reads the referenced project first and lists a shared declaration once; without a bridges config there are no bridges (P3-T2)', () => {
  const root = mkdtempSync(join(tmpdir(), 'cov-record-'));
  try {
    mkdirSync(join(root, 'sh3djs/src/core/model'), { recursive: true });
    writeFileSync(join(root, 'sh3djs/src/core/model/Wall.ts'), '');
    writeFileSync(join(root, 'sh3djs/tsconfig.logic.json'), JSON.stringify({ files: ['src/types/es-floor.d.ts', 'src/core/model/Wall.ts'] }));
    assert.deepEqual(projectFiles(root), [{ project: 'logic', path: 'sh3djs/src/core/model/Wall.ts' }]);
    writeFileSync(join(root, 'sh3djs/tsconfig.bridges.json'), JSON.stringify({ files: ['src/types/es-floor.d.ts', 'src/bridges/Errors.ts', 'src/bridges/Alpha.ts'] }));
    assert.deepEqual(projectFiles(root), [{ project: 'bridges', path: 'sh3djs/src/bridges/Alpha.ts' }, { project: 'bridges', path: 'sh3djs/src/bridges/Errors.ts' },
      { project: 'logic', path: 'sh3djs/src/core/model/Wall.ts' }]);
    assert.deepEqual(programFiles(root, 'bridges'), ['sh3djs/src/types/es-floor.d.ts', 'sh3djs/src/bridges/Errors.ts', 'sh3djs/src/bridges/Alpha.ts']);
    assert.deepEqual(programFiles(root, 'logic'), ['sh3djs/src/types/es-floor.d.ts', 'sh3djs/src/bridges/Errors.ts', 'sh3djs/src/bridges/Alpha.ts', 'sh3djs/src/core/model/Wall.ts']);
    assert.throws(() => programFiles(root, 'nope'), /unknown project nope/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('the committed record holds the bridges project\'s Errors.ts at 100 %, on the strict list', () => {
  const root = fileURLToPath(new URL('../..', import.meta.url));
  const record = JSON.parse(readFileSync(join(root, 'tests/unit/core/coverage.json'), 'utf8'));
  const entry = record['sh3djs/src/bridges/Errors.ts'];
  assert.ok(entry);
  for (const metric of ['lines', 'branches', 'functions']) assert.equal(entry[metric].covered, entry[metric].total, metric);
  assert.ok(JSON.parse(readFileSync(join(root, 'sh3djs/strict-files.json'), 'utf8')).includes('sh3djs/src/bridges/Errors.ts'));
});

test('pageFilesOnDisk lists the .ts files in sh3djs/src and its subfolders, listed in a project or not, without declaration files, scripts or the core', () => {
  const root = mkdtempSync(join(tmpdir(), 'cov-record-'));
  try {
    mkdirSync(join(root, 'sh3djs/src/core'), { recursive: true });
    mkdirSync(join(root, 'sh3djs/src/view'));
    for (const f of ['Zed.ts', 'Alpha.ts', 'page.d.ts', 'core.js', 'core/Wall.ts', 'view/Pane.ts', 'view/pane.d.ts']) writeFileSync(join(root, 'sh3djs/src', f), '');
    assert.deepEqual(pageFilesOnDisk(root), ['sh3djs/src/Alpha.ts', 'sh3djs/src/Zed.ts', 'sh3djs/src/view/Pane.ts']);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

// Unit tests of bin/lib/count-any.mjs: the `any` counter and the TypeScript directive counter of the typing ratchet.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { countAny, countDirectives, ratchetProblems, measure } from '../../bin/lib/count-any.mjs';

test('countAny counts each way of writing the any type once', () => {
  assert.equal(countAny('const a: any = 1;'), 1);
  assert.equal(countAny('const a = <any>x;'), 1);
  assert.equal(countAny('const a = x as any;'), 1);
  assert.equal(countAny('let a: Array<any>;'), 1);
  assert.equal(countAny('let a: any[];'), 1);
  assert.equal(countAny('let a: Map<string, any>;'), 1);
  assert.equal(countAny('function f(a: any): any { return a; }'), 2);
});

test('countAny ignores comments, strings and identifiers containing any', () => {
  assert.equal(countAny('// any\nconst a = 1;'), 0);
  assert.equal(countAny('/* any */ const a = 1;'), 0);
  assert.equal(countAny('const a = "any";'), 0);
  assert.equal(countAny("const a = 'any';"), 0);
  assert.equal(countAny('const a = `any ${1}`;'), 0);
  assert.equal(countAny('const company = 1; const anyway = 2; function any2() {}'), 0);
  assert.equal(countAny('const any = 1; x.any = any;'), 0);
});

test('countDirectives counts directives in comments only', () => {
  assert.deepEqual(countDirectives('// @ts-expect-error\nconst a: number = "x";'), { tsExpectError: 1, tsIgnore: 0, tsNoCheck: 0 });
  assert.deepEqual(countDirectives('// @ts-ignore\nx();'), { tsExpectError: 0, tsIgnore: 1, tsNoCheck: 0 });
  assert.deepEqual(countDirectives('// @ts-nocheck\nx();'), { tsExpectError: 0, tsIgnore: 0, tsNoCheck: 1 });
  assert.deepEqual(countDirectives('/* @ts-expect-error */\nx();'), { tsExpectError: 1, tsIgnore: 0, tsNoCheck: 0 });
  assert.deepEqual(countDirectives('f(1);\n    // @ts-expect-error: why\nx();\n// @ts-expect-error\ny();'), { tsExpectError: 2, tsIgnore: 0, tsNoCheck: 0 });
});

test('countDirectives does not count the text inside strings or ordinary comments', () => {
  const zero = { tsExpectError: 0, tsIgnore: 0, tsNoCheck: 0 };
  assert.deepEqual(countDirectives('const a = "// @ts-expect-error";'), zero);
  assert.deepEqual(countDirectives('const a = `\n// @ts-ignore\n`;'), zero);
  assert.deepEqual(countDirectives('const r = /@ts-ignore/;'), zero);
  assert.deepEqual(countDirectives('// we never write @ts-ignore here\nx();'), zero);
});

const rec = { any: 10, tsExpectError: 2 };
const at = { any: 10, tsExpectError: 2, tsIgnore: 0, tsNoCheck: 0 };

test('ratchetProblems: equal to the record is fine', () => {
  assert.deepEqual(ratchetProblems(at, rec), []);
});

test('ratchetProblems: above the record fails for each counter', () => {
  assert.equal(ratchetProblems({ ...at, any: 11 }, rec).length, 1);
  assert.match(ratchetProblems({ ...at, any: 11 }, rec)[0], /found 11, allowed 10/);
  assert.match(ratchetProblems({ ...at, tsExpectError: 3 }, rec)[0], /found 3, allowed 2/);
});

test('ratchetProblems: below the record fails and says to lower the record', () => {
  const a = ratchetProblems({ ...at, any: 7 }, rec);
  assert.equal(a.length, 1);
  assert.match(a[0], /lower sh3djs\/typing-debt\.json to 7/);
  const b = ratchetProblems({ ...at, tsExpectError: 1 }, rec);
  assert.equal(b.length, 1);
  assert.match(b[0], /lower sh3djs\/typing-debt\.json to 1/);
});

test('ratchetProblems: any @ts-ignore or @ts-nocheck fails', () => {
  assert.match(ratchetProblems({ ...at, tsIgnore: 1 }, rec, ['a.ts'])[0], /@ts-ignore: found 1, allowed 0 \(a\.ts\)/);
  assert.match(ratchetProblems({ ...at, tsNoCheck: 1 }, rec, ['b.ts'])[0], /@ts-nocheck: found 1, allowed 0 \(b\.ts\)/);
});

test('ratchetProblems refuses a record that is not exactly {any, tsExpectError} with non-negative integers', () => {
  const refused = (r, re) => {
    const p = ratchetProblems(at, r);
    assert.ok(p.length >= 1, JSON.stringify(r));
    assert.match(p.join('\n'), re);
  };
  refused({}, /exactly the keys/);
  refused({ any: 10 }, /exactly the keys/);
  refused({ tsExpectError: 2 }, /exactly the keys/);
  refused({ anys: 10, tsExpectError: 2 }, /exactly the keys/);
  refused({ any: 10, tsExpectError: 2, extra: 1 }, /exactly the keys/);
  refused({ any: '10', tsExpectError: 2 }, /"any" must be a non-negative integer/);
  refused({ any: 10, tsExpectError: '2' }, /"tsExpectError" must be a non-negative integer/);
  refused({ any: -1, tsExpectError: 2 }, /non-negative integer/);
  refused({ any: 1.5, tsExpectError: 2 }, /non-negative integer/);
  refused({ any: null, tsExpectError: 2 }, /non-negative integer/);
  refused(null, /must be an object/);
  refused([10, 2], /must be an object/);
});

test('--check refuses a bad record file', () => {
  const script = fileURLToPath(new URL('../../bin/lib/count-any.mjs', import.meta.url));
  const root = mkdtempSync(join(tmpdir(), 'count-any-test-'));
  try {
    mkdirSync(join(root, 'sh3djs/src/core/model'), { recursive: true });
    writeFileSync(join(root, 'sh3djs/src/core/model/A.ts'), 'const a = 1;\n');
    for (const rec of ['{}', '{"anys":0,"tsExpectError":0}', '{"any":"0","tsExpectError":0}']) {
      writeFileSync(join(root, 'sh3djs/typing-debt.json'), rec);
      const r = spawnSync(process.execPath, [script, '--check', root], { encoding: 'utf8' });
      assert.notEqual(r.status, 0, rec);
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('--check exits 0 at the record and non-zero otherwise', () => {
  const script = fileURLToPath(new URL('../../bin/lib/count-any.mjs', import.meta.url));
  const root = mkdtempSync(join(tmpdir(), 'count-any-test-'));
  try {
    mkdirSync(join(root, 'sh3djs/src/core/model'), { recursive: true });
    mkdirSync(join(root, 'sh3djs/src/core/types'), { recursive: true });
    writeFileSync(join(root, 'sh3djs/src/core/model/A.ts'), 'const a: any = 1;\n// @ts-expect-error\nconst b: number = "x";\n');
    writeFileSync(join(root, 'sh3djs/src/core/types/t.d.ts'), 'declare const z: any;\n');
    // a project's files are its config's: the one project lists the model file, and not the declaration file
    writeFileSync(join(root, 'sh3djs/tsconfig.logic.json'), JSON.stringify({ files: ['src/core/model/A.ts'] }));
    const run = (record) => {
      writeFileSync(join(root, 'sh3djs/typing-debt.json'), JSON.stringify(record));
      return spawnSync(process.execPath, [script, '--check', root], { encoding: 'utf8' });
    };
    assert.equal(run({ any: 1, tsExpectError: 1 }).status, 0);
    assert.notEqual(run({ any: 0, tsExpectError: 1 }).status, 0);
    assert.notEqual(run({ any: 2, tsExpectError: 1 }).status, 0);
    assert.notEqual(run({ any: 1, tsExpectError: 2 }).status, 0);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('measure counts the page .ts files the logic project lists, and not one it does not (P1-T2)', () => {
  const root = mkdtempSync(join(tmpdir(), 'count-any-page-'));
  try {
    mkdirSync(join(root, 'sh3djs/src/core/model'), { recursive: true });
    writeFileSync(join(root, 'sh3djs/src/core/model/Wall.ts'), 'var a: any = 1;\n');
    writeFileSync(join(root, 'sh3djs/src/Page.ts'), 'var b: any = 1;\nvar c: any = 2;\n// @ts-ignore\nvar d = 1;\n');
    writeFileSync(join(root, 'sh3djs/src/Unlisted.ts'), 'var e: any = 1;\n');
    writeFileSync(join(root, 'sh3djs/tsconfig.logic.json'), JSON.stringify({ files: ['src/core/model/Wall.ts', 'src/Page.ts'] }));
    const { total, where } = measure(root);
    assert.equal(total.any, 3);
    assert.equal(total.tsIgnore, 1);
    assert.deepEqual(where, ['sh3djs/src/Page.ts']);
  } finally { rmSync(root, { recursive: true }); }
});

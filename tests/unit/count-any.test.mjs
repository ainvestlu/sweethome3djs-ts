// Unit tests of bin/lib/count-any.mjs: the `any` counter and the TypeScript directive counter of the typing ratchet.
import test from 'node:test';
import assert from 'node:assert/strict';
import { countAny, countDirectives } from '../../bin/lib/count-any.mjs';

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

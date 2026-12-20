// The parsing helpers of bin/lib/measure-page.mjs (the tool that measures the page files for the page-code wave): HTML tags of a
// localised string, placeholders, function and branch counts of a source, part offsets and the functions a V8 coverage entry reached.
import test from 'node:test';
import assert from 'node:assert/strict';
import { htmlTags, taggedKeys, entities, placeholders, functionNodes, branchPoints, partOffsets, reachedStarts, table } from '../../bin/lib/measure-page.mjs';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

test('htmlTags counts opening tags and their attributes, not closing tags', () => {
  assert.deepEqual(htmlTags('<html>a<br>b<br/><font size="2" face=x>c</font></html>'), {
    html: { count: 1, attributes: [] }, br: { count: 2, attributes: [] }, font: { count: 1, attributes: ['face', 'size'] },
  });
  assert.deepEqual(htmlTags('1 < 2 and 3 > 2, a<b'), {});
});

test('taggedKeys lists the keys whose string holds a tag', () => {
  assert.deepEqual(taggedKeys({ a: 'plain', b: '<b>x</b>', c: 3 }), [{ key: 'b', tags: { b: { count: 1, attributes: [] } } }]);
});

test('entities and placeholders', () => {
  assert.deepEqual(entities('a &amp; b &amp; &#169; &lt'), { '&amp;': 2, '&#169;': 1 });
  assert.deepEqual(placeholders('@{A.b.c} x @{D.e} @{A.b.c} @{ no }'), ['A.b.c', 'D.e', 'A.b.c']);
});

test('functionNodes finds every kind of function, by start offset', () => {
  const source = 'function f() {}\nvar o = { m() {}, get g() { return 1; }, k: function () {} };\nvar a = (x) => x;\nclass C { constructor() {} }';
  const found = functionNodes(source);
  assert.deepEqual(found.map((fn) => fn.name), ['f', 'm', 'g', 'k', 'a', 'constructor']);
  assert.equal(found.length, 6);
  assert.equal(found[0].start, 0);
  assert.equal(source.slice(found[1].start, found[1].start + 1), 'm');
  assert.equal(source.slice(found[3].start, found[3].start + 8), 'function');
});

test('branchPoints counts if, ?:, logical operators, cases, catch and loops', () => {
  assert.equal(branchPoints('if (a) { b(); } else { c(); }'), 2);
  assert.equal(branchPoints('x = a ? b : c; y = a && b || c ?? d;'), 2 + 3);
  assert.equal(branchPoints('switch (a) { case 1: break; default: break; }'), 2);
  assert.equal(branchPoints('try { f(); } catch (e) { g(); } for (;;) {} while (a) {} do {} while (b); for (var k in o) {}'), 1 + 4);
  assert.equal(branchPoints('var a = 1;'), 0);
});

test('partOffsets gives each part its span in the concatenation', () => {
  assert.deepEqual(partOffsets([{ name: 'a', text: 'abc' }, { name: 'b', text: '' }, { name: 'c', text: 'de' }]), [
    { name: 'a', start: 0, end: 3 }, { name: 'b', start: 3, end: 3 }, { name: 'c', start: 3, end: 5 },
  ]);
});

test('reachedStarts merges loads, keeps run functions and leaves the script top level out', () => {
  const fn = (startOffset, endOffset, count) => ({ functionName: '', isBlockCoverage: true, ranges: [{ startOffset, endOffset, count }] });
  const entries = [
    { functions: [fn(0, 100, 1), fn(10, 20, 1), fn(30, 40, 0)] },
    { functions: [fn(0, 100, 1), fn(30, 40, 2), { functionName: 'x', isBlockCoverage: false, ranges: [] }] },
  ];
  assert.deepEqual([...reachedStarts(entries, 100)].sort((a, b) => a - b), [10, 30]);
});

test('table prints a Markdown table', () => {
  assert.equal(table(['a', 'b'], [[1, 'x']]), '| a | b |\n| --- | --- |\n| 1 | x |');
});

test('the e2e section gives the specs their port as RENDER_E2E_PORT and never edits the support files (constants.ts no longer holds a port to swap), and skips no test', () => {
  const source = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../../bin/lib/measure-page.mjs'), 'utf8');
  assert.match(source, /RENDER_E2E_PORT: String\(port\)/);
  assert.doesNotMatch(source, /replaceAll\('8295'/);
  assert.doesNotMatch(source, /grep-invert/);
  assert.match(readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../e2e/support/constants.ts'), 'utf8'), /process\.env\.RENDER_E2E_PORT/);
});

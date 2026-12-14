// The shipped scripts share one global scope (the page's, and the worker's chain): no top-level name is declared by two of them, bar the helpers of tsc and
// HomeRecorder (defect 628: esbuild --keep-names adds one-letter helpers to each compiled script, which the script calls after it has loaded).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SHARED_HELPERS, sharedNameProblems, topLevelNames } from '../../bin/lib/global-names.mjs';
import { pageScripts } from '../../bin/lib/load-order.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const SHARED = [...SHARED_HELPERS, 'HomeRecorder'];
const shipped = (script) => ({ name: script, text: readFileSync(join(ROOT, 'sh3djs/dist/lib', script), 'utf8') });

test('topLevelNames lists var chains, functions and classes of the top level, and nothing nested', () => {
  assert.deepEqual(topLevelNames('var a=1,b=function(){var inner=1};function f(){var g=2}class C{}let l=1;const k=2;(function(){var hidden=1})();x=3;'), ['a', 'b', 'f', 'C', 'l', 'k']);
});

test('sharedNameProblems refuses a name two scripts declare, naming both, and lets the helpers of tsc through (a planted collision)', () => {
  const planted = sharedNameProblems([{ name: 'a.js', text: 'var c=1,__extends=1;' }, { name: 'b.js', text: 'var c=2,__extends=2;' }], 'the page');
  assert.equal(planted.length, 1);
  assert.match(planted[0], /the page: b\.js declares the top-level name `c`, which a\.js declares too/);
  assert.deepEqual(sharedNameProblems([{ name: 'a.js', text: 'var c=1;' }, { name: 'b.js', text: 'var d=2;' }], 'the page'), []);
  // one script declaring a name twice is not a collision
  assert.deepEqual(sharedNameProblems([{ name: 'a.js', text: 'var c=1;var c=2;' }], 'the page'), []);
});

test('the shipped page scripts declare no top-level name twice, nor do the worker\'s two (the one-letter helpers of --keep-names included)', () => {
  const page = pageScripts(readFileSync(join(ROOT, 'dev/index.html'), 'utf8')).filter((script) => script.startsWith('lib/')).map((script) => shipped(script.slice(4)));
  assert.ok(page.length >= 6, `${page.length} scripts`);
  assert.deepEqual(sharedNameProblems(page, 'the page', SHARED), []);
  assert.deepEqual(sharedNameProblems(['zip.min.js', 'recorderworker.min.js'].map(shipped), "the worker's chain", SHARED), []);
  // the helpers exist: each compiled script starts with its pair
  for (const script of ['core.min.js', 'zip.min.js', 'recorderworker.min.js', 'sweethome3d.min.js']) {
    assert.match(shipped(script).text, /\nvar [\w$]+=Object\.defineProperty;var [\w$]+=\(/, script);
  }
});

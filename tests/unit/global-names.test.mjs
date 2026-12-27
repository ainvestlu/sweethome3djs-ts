// The shipped scripts share one global scope (the page's, and the worker's chain): no top-level name is declared by two of them, bar the helper of tsc and
// HomeRecorder (defect 628: esbuild --keep-names adds one-letter helpers to each compiled script, which the script calls after it has loaded), and none
// reads or writes another script's helper as an undeclared global (ruling P3b-T8-2). HomeRecorder is declared twice on purpose: the worker script defines the
// class, and on the page sweethome3d.min.js declares the namespace `var HomeRecorder` and an IIFE adds `Type` to that function (same at 9114070).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SHARED_HELPERS, freeIdentifiers, implicitGlobalProblems, keepNamesHelpers, sharedNameProblems, topLevelNames } from '../../bin/lib/global-names.mjs';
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
  const page = pageScripts(readFileSync(join(ROOT, 'page/index.html'), 'utf8'))
    .map((script) => (script.startsWith('lib/') ? shipped(script.slice(4)) : { name: script, text: readFileSync(join(ROOT, 'page', script), 'utf8') }));
  assert.ok(page.length >= 7, `${page.length} scripts`);
  assert.ok(page.some((script) => script.name === 'main.js'), 'the dev page\'s own main.js is checked too');
  assert.deepEqual(sharedNameProblems(page, 'the page', SHARED), []);
  // a top-level function of main.js named like a keep-names helper of a shipped script is refused
  const helper = keepNamesHelpers(shipped('core.min.js').text)[1];
  const planted = sharedNameProblems([...page, { name: 'main.js', text: `function ${helper}(){}` }], 'the page', SHARED);
  assert.equal(planted.length, 1);
  assert.match(planted[0], new RegExp(`main\\.js declares the top-level name \`${helper}\`, which core\\.min\\.js declares too`));
  assert.deepEqual(sharedNameProblems(['zip.min.js', 'recorderworker.min.js'].map(shipped), "the worker's chain", SHARED), []);
  // the helpers exist: each compiled script starts with its pair
  for (const script of ['core.min.js', 'zip.min.js', 'recorderworker.min.js', 'sweethome3d.min.js']) {
    assert.match(shipped(script).text, /\n"use strict";var [\w$]+=Object\.defineProperty;var [\w$]+=\(/, script);
  }
});

const HELPERS = (a, b) => `\nvar ${a}=Object.defineProperty;var ${b}=(t,n)=>${a}(t,"name",{value:n,configurable:!0});`;

test('keepNamesHelpers reads the pair at the top of a script, and nothing from one without', () => {
  assert.deepEqual(keepNamesHelpers(`// licence${HELPERS('i', 'o')}var x=1;`), ['i', 'o']);
  // after the directive of a strict script
  assert.deepEqual(keepNamesHelpers(`// licence${HELPERS('i', 'o').replace('\n', '\n"use strict";')}var x=1;`), ['i', 'o']);
  assert.deepEqual(keepNamesHelpers('var x=Object.defineProperty;var y=2;'), []);
});

test('freeIdentifiers lists the names no scope around the use declares, and not declarations, properties or labels', () => {
  const free = freeIdentifiers([
    'var top=1;function f(p,{q,r:s},[t]){var v=p;let w=q;try{}catch(e){e;}for(let k=0;;){k}for(var m in {}){}',
    'return function named(){named;v;w;s;t;m;k2=1;arguments;undefinedName}}',
    'x.prop;({key:1,short});a:for(;;){break a}class C{method(){}field=1}new.target;f(top);const g=()=>h;{let blocked=1}blocked;switch(1){case 1:let c1=1;c1}',
  ].join(''));
  assert.deepEqual([...free].sort(), ['blocked', 'h', 'k2', 'short', 'undefinedName', 'x']);
});

test('implicitGlobalProblems refuses a script that writes or reads another script\'s helper name without declaring it (a planted implicit global)', () => {
  const owner = { name: 'zip.js', text: `${HELPERS('i', 'o')}var Zip=1;` };
  const writer = { name: 'page.js', text: 'var Page=function(){i=0};' };
  const planted = implicitGlobalProblems([owner, writer], 'the page');
  assert.equal(planted.length, 1);
  assert.match(planted[0], /the page: page\.js reads or writes `i` without declaring it, which is a helper of zip\.js/);
  assert.equal(implicitGlobalProblems([owner, { name: 'reader.js', text: 'var R=function(){return o};' }], 'the page').length, 1);
  // a script's own declaration of the name, a property of that name, another helper pair and a project global are all fine
  assert.deepEqual(implicitGlobalProblems([owner, { name: 'own.js', text: `${HELPERS('b', 'F')}var A=function(i){return i};var B=x.i;function g(){var o=1;return o}` }], 'the page'), []);
  assert.deepEqual(implicitGlobalProblems([owner, { name: 'uses.js', text: 'var U=Zip;' }], 'the page'), []);
});

test('no shipped page script, nor the worker\'s chain, reads or writes another script\'s keep-names helper as an undeclared global', () => {
  const page = pageScripts(readFileSync(join(ROOT, 'page/index.html'), 'utf8'))
    .map((script) => (script.startsWith('lib/') ? shipped(script.slice(4)) : { name: script, text: readFileSync(join(ROOT, 'page', script), 'utf8') }));
  assert.equal(page.filter((script) => keepNamesHelpers(script.text).length === 2).length, 6);
  assert.deepEqual(implicitGlobalProblems(page, 'the page'), []);
  assert.deepEqual(implicitGlobalProblems(['zip.min.js', 'recorderworker.min.js'].map(shipped), "the worker's chain"), []);
});

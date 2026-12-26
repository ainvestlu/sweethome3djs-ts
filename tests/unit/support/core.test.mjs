// Unit tests of the harness itself (tests/unit/support/core.mjs): the page's script list and the SOURCES mapping.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { PROJECTS } from '../../../bin/lib/core-files.mjs';
import { SOURCES, loadCore, loadWorker, pageError, pageObject, pageScripts, scriptSources } from './core.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

test('scriptSources lists the script tags in order, up to the core, and ignores HTML comments', () => {
  const html = `<head><script src="a.js"></script>
    <!-- <script src="old.js"></script>
         <script src="older.js"></script> -->
    <script type="text/javascript" src='lib/b.js'></script><script src="lib/sweethome3d.min.js"></script>
    <script src="after.js"></script></head>`;
  assert.deepEqual(scriptSources(html), ['a.js', 'lib/b.js', 'lib/sweethome3d.min.js']);
  assert.throws(() => scriptSources('<script src="a.js"></script>'), /no <script src="lib\/sweethome3d.min.js">/);
});

test('every pre-core script of page/index.html has a SOURCES entry', () => {
  const scripts = pageScripts().filter((s) => s !== 'lib/sweethome3d.min.js');
  for (const s of scripts) assert.ok(Object.hasOwn(SOURCES, s), `${s} has no SOURCES entry`);
});

// SOURCES maps each page script (dist/lib/<name>) to its sources: the same mapping bin/lib/build-dist.mjs makes. It cannot be
// imported (build-dist.mjs runs when loaded), so the two are checked against each other: a minified file is written from
// its sources in build-dist.mjs, a plain library is copied from the top of sh3djs/lib.
test('SOURCES agrees with bin/lib/build-dist.mjs and the committed dist', () => {
  const build = fs.readFileSync(path.join(ROOT, 'bin/lib/build-dist.mjs'), 'utf8');
  for (const [script, files] of Object.entries(SOURCES)) {
    assert.match(script, /^lib\/[^/]+\.js$/);
    assert.ok(fs.existsSync(path.join(ROOT, 'sh3djs/dist', script)), `${script} is not in sh3djs/dist`);
    for (const file of files) assert.ok(fs.existsSync(path.join(ROOT, 'sh3djs', file)), `${file} does not exist`);
    const name = script.slice('lib/'.length);
    if (files.length === 1 && files[0] === script) {
      // copied as it is: a file at the top of sh3djs/lib
      assert.ok(fs.existsSync(path.join(ROOT, 'sh3djs/lib', name)), `${name} is not at the top of sh3djs/lib`);
      continue;
    }
    if (script === 'lib/three.min.js') {
      // bundled from sh3djs/src/three/three-entry.mjs by bin/lib/build-three.mjs, no hand-written file here
      assert.deepEqual(files, []);
      assert.ok(build.includes(`write('${name}'`), `build-dist.mjs does not write ${name}`);
      continue;
    }
    const project = PROJECTS.find((p) => `lib/${p.script}` === script);
    if (project) {
      // a compiled project alone (tsconfig.<project>.json), which loadCore() runs from its compiled script
      assert.deepEqual(files, [], `${script} has hand-written files after its project`);
      assert.ok(build.includes(`minify(read(${project.name}Path)`), `build-dist.mjs does not minify the compiled ${project.name} project alone into ${name}`);
      assert.ok(build.includes(`write('${name}'`), `build-dist.mjs does not write ${name}`);
      continue;
    }
    assert.equal(files.length, 1, `${script} is made from ${files.length} files`);
    const [dir, base] = files[0].startsWith('src/') ? ['src', files[0].slice(4)] : ['vendor', files[0].slice('lib/vendor/'.length)];
    assert.ok(build.includes(`minify(${dir}('${base}')`), `build-dist.mjs does not minify ${files[0]} into ${name}`);
    assert.ok(build.includes(`write('${name}'`), `build-dist.mjs does not write ${name}`);
  }
});

test('loadCore runs lib/three.min.js only when asked: without the option the page has no Three, with it the global Three of revision 187', () => {
  assert.equal(vm.runInContext('typeof Three', loadCore()), 'undefined');
  assert.equal(vm.runInContext('Three.REVISION', loadCore({ three: true })), '187');
});

test('pageObject makes an Object of the page realm holding the entries; pageError an Error of that realm', () => {
  const page = loadCore();
  const object = pageObject(page, { a: 1 });
  assert.ok(vm.runInContext('(o) => o instanceof Object && o.a === 1', page)(object));
  assert.ok(!(object instanceof Object)); // another realm's
  assert.deepEqual(Object.keys(pageObject(page)), []);
  const error = pageError(page, 'boom');
  assert.ok(vm.runInContext('(e) => e instanceof Error', page)(error));
  assert.ok(!(error instanceof Error));
  assert.equal(error.message, 'boom');
  assert.equal(pageError(page).message, '');
});

test('loadCore installs only the browser stubs a test names, and refuses an unknown one', () => {
  const bare = loadCore();
  assert.equal(vm.runInContext('typeof XMLHttpRequest + typeof localStorage + typeof setTimeout', bare), 'undefinedundefinedundefined');
  assert.throws(() => loadCore({ stubs: ['fetch'] }), /no browser stub named fetch/);
  const page = loadCore({ stubs: ['XMLHttpRequest', 'localStorage', 'setTimeout'] });
  // XMLHttpRequest: a synchronous GET answered from sh3djs/, 404 elsewhere, asynchronous refused, requests recorded
  const get = (url) => {
    const request = new page.XMLHttpRequest();
    request.open('GET', url, false);
    request.send();
    return request;
  };
  const found = get('https://www.sweethome3d.com/libjs/resources/localization.json');
  assert.deepEqual([found.status, found.readyState, found.responseText.startsWith('{')], [200, page.XMLHttpRequest.DONE, true]);
  assert.equal(get('https://www.sweethome3d.com/libjs/resources/nothing.json').status, 404);
  assert.equal(get('https://www.sweethome3d.com/libjs/../package.json').status, 404);
  assert.equal(get('https://www.sweethome3d.com/libjs/resources/../src/core.js').status, 404);
  assert.equal(get('https://www.sweethome3d.com/libjs/src/core.js').status, 404);
  assert.equal(get('https://elsewhere.test/a.json').status, 404);
  assert.throws(() => new page.XMLHttpRequest().open('GET', 'https://www.sweethome3d.com/libjs/a.json', true), /synchronous/);
  assert.equal(page.XMLHttpRequest.requests.length, 6);
  // localStorage: a string map recording the writes
  assert.equal(page.localStorage.getItem('k'), null);
  page.localStorage.setItem('k', 5);
  assert.equal(page.localStorage.getItem('k'), '5');
  page.localStorage.removeItem('k');
  assert.equal(page.localStorage.getItem('k'), null);
  assert.deepEqual(page.localStorage.writes, [['k', '5']]);
  // setTimeout: recorded, never run
  let ran = false;
  page.setTimeout(() => { ran = true; }, 500);
  page.clearTimeout(1);
  assert.deepEqual([page.timers.length, page.timers[0][1], ran], [1, 500, false]);
});

test('loadWorker is a bare context that has run the worker\'s scripts alone: the zip library and the recorder, and nothing of the core or the bridges', () => {
  const worker = loadWorker();
  const typeOf = (name) => vm.runInContext(`typeof ${name}`, worker);
  assert.deepEqual(['ZipArchive', 'ZipWriter', 'URLContent', 'HomeURLContent', 'SimpleURLContent', 'OperatingSystem', 'ZIPTools', 'CoreTools', 'ColorTools', 'ImageTools', 'HomeZipWriter', 'HomeZipWorker', 'HomeRecorder'].map(typeOf),
    ['function', 'function', 'function', 'function', 'function', 'object', 'object', 'object', 'object', 'object', 'function', 'object', 'undefined']);
  // the bridges and the core are not loaded in a worker: IllegalStateError and Floats come from core.min.js, Home from sweethome3d.min.js
  assert.deepEqual(['IllegalStateError', 'Floats', 'Home', 'Wall', 'Uuids', 'setTimeout', 'XMLHttpRequest'].map(typeOf), ['undefined', 'undefined', 'undefined', 'undefined', 'undefined', 'undefined', 'undefined']);
  // each call is a context of its own
  assert.notEqual(loadWorker(), worker);
  assert.notEqual(vm.runInContext('ZipArchive', loadWorker()), vm.runInContext('ZipArchive', worker));
  // the page's context holds what the worker's lacks
  assert.equal(vm.runInContext('typeof IllegalStateError + typeof ZipArchive', loadCore()), 'functionfunction');
});

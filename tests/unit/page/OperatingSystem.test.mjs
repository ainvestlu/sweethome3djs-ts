// OperatingSystem (sh3djs/src/recorder/OperatingSystem.ts, page-code wave, plan 3b, Task 2). It has no Java original; its reference is the JavaScript at the base (45e411d,
// sh3djs/src/URLContent.js, cited URLContent.js:<line>), played on the harness's `navigator` stub (tests/unit/support/browser-stubs.mjs, fidelity case in
// tests/e2e/stub-fidelity.spec.ts): isLinux (URLContent.js:798-806, now local: nothing else reads it), isWindows (:809-817: "Windows" or "Win"), isMacOSX (:820-828),
// getName (:831-843: Mac first, then Linux, then Windows, else "Other") and the two Internet Explorer tests (:846-858: a document.documentMode, or "Edge/" in the user agent).
// Ours, not the base's (ruling P3b-T2-2): the base tested `navigator && navigator.platform` before each indexOf; `navigator` exists in every page and worker the code runs in
// and navigator.platform is a string there (HTML Standard, NavigatorID), so the tests are plain indexOf calls (an empty platform gives false as before, asserted below);
// isWindows tests "Win" alone ("Windows" contains it); the two Internet Explorer functions return a boolean, where the base returned the documentMode itself.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, loadWorker } from '../support/core.mjs';

const page = loadCore({ stubs: ['navigator', 'document'] });
const { OperatingSystem } = page;

/** The answers of OperatingSystem for a platform (and a user agent), in the order getName, isWindows, isMacOSX, isInternetExplorer, isInternetExplorerOrLegacyEdge. */
function answers(platform, userAgent = 'Mozilla/5.0 Chrome/120.0') {
  page.navigator.platform = platform;
  page.navigator.userAgent = userAgent;
  return [OperatingSystem.getName(), OperatingSystem.isWindows(), OperatingSystem.isMacOSX(), OperatingSystem.isInternetExplorer(), OperatingSystem.isInternetExplorerOrLegacyEdge()];
}

test('the platform of the browser: Win32, MacIntel and Linux x86_64 are Windows, Mac OS X and Linux; an empty or unknown platform is Other, as the base answered', () => {
  assert.deepEqual(answers('Win32'), ['Windows', true, false, false, false]);
  assert.deepEqual(answers('Windows'), ['Windows', true, false, false, false]);
  assert.deepEqual(answers('MacIntel'), ['Mac OS X', false, true, false, false]);
  assert.deepEqual(answers('MacPPC'), ['Mac OS X', false, true, false, false]);
  assert.deepEqual(answers('Linux x86_64'), ['Linux', false, false, false, false]);
  assert.deepEqual(answers('Linux armv8l'), ['Linux', false, false, false, false]);
  assert.deepEqual(answers(''), ['Other', false, false, false, false]);
  assert.deepEqual(answers('FreeBSD amd64'), ['Other', false, false, false, false]);
  // the first of Mac, Linux and Windows that matches names the system (URLContent.js:831-843)
  assert.equal(answers('Linux Mac Win')[0], 'Mac OS X');
  assert.equal(answers('Linux Win')[0], 'Linux');
});

test('Internet Explorer is a document with a documentMode; legacy Edge is "Edge/" in the user agent (URLContent.js:846-858)', () => {
  assert.equal(OperatingSystem.isInternetExplorer(), false);
  page.document.documentMode = 11;
  try {
    assert.deepEqual([OperatingSystem.isInternetExplorer(), OperatingSystem.isInternetExplorerOrLegacyEdge()], [true, true]);
  } finally {
    delete page.document.documentMode;
  }
  assert.deepEqual(answers('Win32', 'Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 Chrome/70.0 Safari/537.36 Edge/18.19041').slice(3), [false, true]);
  // the Chromium-based Edge says "Edg/": not the legacy one
  assert.deepEqual(answers('Win32', 'Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 Chrome/120.0 Safari/537.36 Edg/120.0').slice(3), [false, false]);
});

test('the worker has OperatingSystem and no document: the platform tests answer, the Internet Explorer tests need the page\'s document (a ReferenceError in a worker, as in the base)', () => {
  const worker = loadWorker();
  worker.navigator = { platform: 'Win32', userAgent: 'x' };
  assert.deepEqual([worker.OperatingSystem.getName(), worker.OperatingSystem.isWindows()], ['Windows', true]);
  assert.throws(() => worker.OperatingSystem.isInternetExplorer(), (ex) => ex.name === 'ReferenceError' && ex.message === 'document is not defined');
});

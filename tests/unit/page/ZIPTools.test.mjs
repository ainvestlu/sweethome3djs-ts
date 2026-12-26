// ZIPTools (sh3djs/src/recorder/ZIPTools.ts, page-code wave, plan 3b, Task 2). No Java original: the reference is the JavaScript at the base (45e411d, sh3djs/src/URLContent.js, cited
// URLContent.js:<line>), played on the harness's asynchronous XMLHttpRequest, document and navigator stubs (tests/unit/support/browser-stubs.mjs; their fidelity to Chromium is checked by
// tests/e2e/stub-fidelity.spec.ts), and for the image signatures the formats' own (GIF89a/GIF87a, BM, FF D8 FF, the PNG signature and its IHDR colour type at byte 25) with the length
// limits of the base (URLContent.js:974-1106).
// Defect 644 (P3b-T8): an observer with no zipError no longer makes the request's callback throw a TypeError: the error is not reported, as the base already did
// for an URL that cannot be made (URLContent.js:937-941); ruling P3b-T2-3 narrowed. The synchronous path (carry item 90) is
// the page's: a document cannot set the responseType of a synchronous request, so the request fails before send and the error goes to zipError (the fidelity case of
// stub-fidelity-cases.cjs measures the browser's answer); the base's list bookkeeping for a synchronous request that completes (URLContent.js:904-933) can only be reached in a worker.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { javaClassOf, loadCore, loadWorker, pageError } from '../support/core.mjs';
import { SCRIPTS_ORIGIN } from '../support/browser-stubs.mjs';
import { zipOf } from '../support/zip-builder.mjs';

const ZIP_URL = 'http://zip.test/a.zip';

/** A page with the asynchronous request, document and navigator stubs; the archive of `entries` served at ZIP_URL. */
function newPage() {
  const page = loadCore({ stubs: ['asyncXMLHttpRequest', 'document', 'navigator'] });
  const writer = new page.ZipWriter();
  writer.add('a.txt', 'hello', 8);
  writer.add('dir/b.txt', 'world', 0);
  page.xhr.files.set(ZIP_URL, Buffer.from(writer.toBytes(new (vm.runInContext('Date', page))(0))));
  return page;
}

/** An observer that records what it is told, with the text of the entry `a.txt` of an archive it is given. */
function recorder(events, { progression = true } = {}) {
  const observer = {
    zipReady: (zip) => events.push(['ready', Buffer.from(zip.entry('a.txt').bytes()).toString(), zip.entry('dir/b.txt').text()]),
    // the page's Errors are of the page's realm: an error is told from the text a content gives (a string) by its message
    zipError: (error) => events.push(['error', typeof error === 'string' ? error : error.message]),
  };
  if (progression) {
    observer.progression = (part, info, percentage) => events.push(['progress', part, info, percentage]);
  }
  return observer;
}

test('getZIP asks for the archive with a GET of responseType arraybuffer, with credentials, and hands over the archive, a progress of 1 first (URLContent.js:881-947)', () => {
  const page = newPage();
  const events = [];
  page.ZIPTools.getZIP(ZIP_URL, recorder(events));
  assert.equal(page.xhr.created.length, 1);
  const [request] = page.xhr.created;
  assert.deepEqual([request.method, request.url, request.async, request.responseType, request.withCredentials, request.mime],
    ['GET', ZIP_URL, true, 'arraybuffer', true, 'application/octet-stream']);
  assert.deepEqual(events, []);
  page.xhr.flush();
  assert.deepEqual(events, [['progress', 'Reading', ZIP_URL, 1], ['ready', 'hello', 'world']]);
  assert.equal(page.ZIPTools.READING, 'Reading');
});

test('getZIP with the three arguments, the second one false or undefined (what ModelLoader and TextureManager pass), is the same asynchronous request', () => {
  for (const synchronous of [false, undefined]) {
    const page = newPage();
    const events = [];
    page.ZIPTools.getZIP(ZIP_URL, synchronous, recorder(events));
    assert.equal(page.xhr.created[0].async, true);
    page.xhr.flush();
    assert.deepEqual(events.map((e) => e[0]), ['progress', 'ready']);
  }
});

test('the archive is kept: a second getZIP of the URL answers at once with the same archive and sends nothing; disposeZIP and clear make the next one ask again', () => {
  const page = newPage();
  const archives = [];
  const keep = { zipReady: (zip) => archives.push(zip) };
  page.ZIPTools.getZIP(ZIP_URL, keep);
  page.xhr.flush();
  page.ZIPTools.getZIP(ZIP_URL, keep);
  assert.equal(page.xhr.created.length, 1);
  assert.equal(archives.length, 2);
  assert.equal(archives[0], archives[1]);
  page.ZIPTools.disposeZIP(ZIP_URL);
  page.ZIPTools.getZIP(ZIP_URL, keep);
  assert.equal(page.xhr.created.length, 2);
  page.xhr.flush();
  assert.equal(archives.length, 3);
  assert.notEqual(archives[2], archives[0]);
  page.ZIPTools.clear();
  page.ZIPTools.getZIP(ZIP_URL, keep);
  assert.equal(page.xhr.created.length, 3);
  // disposing an URL that is not kept is harmless
  page.ZIPTools.disposeZIP('http://zip.test/other.zip');
});

test('clear aborts the running requests, the last one first, and what they report is no error (an aborted request is not reported: URLContent.js:915-925)', () => {
  const page = newPage();
  const events = [];
  const aborted = [];
  page.ZIPTools.getZIP(ZIP_URL, recorder(events));
  page.ZIPTools.getZIP('http://zip.test/b.zip', recorder(events));
  for (const request of page.xhr.created) {
    const abort = request.abort;
    request.abort = function () { aborted.push(this.url); abort.call(this); };
  }
  page.ZIPTools.clear();
  assert.deepEqual(aborted, ['http://zip.test/b.zip', ZIP_URL]);
  assert.deepEqual(events, []);
  // nothing is left to abort, and a delivery of what was aborted is nothing
  page.ZIPTools.clear();
  page.xhr.flush();
  assert.deepEqual([aborted.length, events], [2, []]);
});

test('a request that answers 404 reports the Error "404 while requesting <url>" (the body is an ArrayBuffer, not null, as in the browser); a 404 is not cached', () => {
  const page = newPage();
  const events = [];
  const missing = 'http://zip.test/missing.zip';
  page.ZIPTools.getZIP(missing, recorder(events));
  page.xhr.flush();
  assert.deepEqual(events, [['error', `404 while requesting ${missing}`]]);
  page.ZIPTools.getZIP(missing, recorder(events));
  assert.equal(page.xhr.created.length, 2);
});

test('a request that fails with no answer (status 0 and no response) reports "0 while requesting <url>"; a status 0 with a response is an answer, as for a local file (URLContent.js:903-922)', () => {
  const page = newPage();
  const events = [];
  const lost = 'http://zip.test/lost.zip';
  page.ZIPTools.getZIP(lost, recorder(events));
  // the browser's pair for a request that got nothing (the abort case of the fidelity spec shows it: status 0, response null, readystatechange 4)
  const [failed] = page.xhr.pending.splice(0);
  failed.response = null;
  failed.setState(4);
  assert.deepEqual(events, [['error', `0 while requesting ${lost}`]]);
  // file:// answers with status 0 and a response
  const local = 'file:///a.zip';
  page.xhr.files.set(local, page.xhr.files.get(ZIP_URL));
  page.ZIPTools.getZIP(local, recorder(events));
  const [file] = page.xhr.pending.splice(0);
  file.deliver();
  assert.equal(events.length, 3);
  file.status = 0;
  file.setState(4);
  assert.deepEqual(events.at(-1), ['ready', 'hello', 'world']);
});

test('data that is no archive, and an observer that throws, are reported to zipError, and the request is no longer running (URLContent.js:906-913)', () => {
  const page = newPage();
  const events = [];
  const notZip = 'http://zip.test/notzip.zip';
  page.xhr.files.set(notZip, Buffer.from('this is not a zip archive at all'));
  page.ZIPTools.getZIP(notZip, recorder(events));
  page.ZIPTools.getZIP(ZIP_URL, { zipReady() { throw pageError(page, 'the observer fails'); }, zipError: (error) => events.push(['error', error.message]) });
  page.xhr.flush();
  const errors = events.filter((event) => event[0] === 'error');
  assert.equal(errors.length, 2);
  assert.match(errors[0][1], /^zip: /);
  assert.deepEqual(errors[1], ['error', 'the observer fails']);
  // both left the running list: clear aborts nothing
  const abort = [];
  for (const request of page.xhr.created) {
    request.abort = () => abort.push(request.url);
  }
  page.ZIPTools.clear();
  assert.deepEqual(abort, []);
});

test('progress: a computable one is reported as loaded / total, an incomputable one is not, and an observer with no progression is fine (URLContent.js:927-932)', () => {
  const page = newPage();
  const events = [];
  page.ZIPTools.getZIP(ZIP_URL, recorder(events));
  const [request] = page.xhr.created;
  request.fire('progress', { lengthComputable: true, loaded: 1, total: 4 });
  request.fire('progress', { lengthComputable: false, loaded: 3, total: 0 });
  assert.deepEqual(events, [['progress', 'Reading', ZIP_URL, 0.25]]);
  page.ZIPTools.getZIP('http://zip.test/b.zip', recorder(events, { progression: false }));
  page.xhr.created[1].fire('progress', { lengthComputable: true, loaded: 1, total: 4 });
  assert.equal(events.length, 1);
});

test('the URL the content gives is the one requested, the archive is kept under the URL asked for; an URL that cannot be made is reported to zipError (URLContent.js:889-896, 937-941)', () => {
  const page = newPage();
  const events = [];
  page.xhr.files.set('blob:made', page.xhr.files.get(ZIP_URL));
  page.URLContent.urlContents['fake://made'] = { isStreamURLReady: () => true, getStreamURL: (observer) => observer.urlReady('blob:made') };
  page.URLContent.urlContents['fake://broken'] = { isStreamURLReady: () => true, getStreamURL: (observer) => observer.urlError(7, 'no URL for this content') };
  page.ZIPTools.getZIP('fake://made', recorder(events));
  assert.equal(page.xhr.created[0].url, 'blob:made');
  page.xhr.flush();
  assert.equal(events.at(-1)[0], 'ready');
  page.ZIPTools.getZIP('fake://made', recorder(events));
  assert.equal(page.xhr.created.length, 1);
  page.ZIPTools.getZIP('fake://broken', recorder(events));
  assert.deepEqual(events.at(-1), ['error', 'no URL for this content']);
  // no zipError: nothing is reported, nothing is thrown
  assert.doesNotThrow(() => page.ZIPTools.getZIP('fake://broken', { zipReady: () => assert.fail('no archive') }));
});

test('an exception of the request itself (open refuses) is reported to zipError (URLContent.js:934-936)', () => {
  const page = newPage();
  const events = [];
  page.XMLHttpRequest = class { open() { throw pageError(page, 'open refused'); } };
  page.ZIPTools.getZIP(ZIP_URL, recorder(events));
  assert.deepEqual(events, [['error', 'open refused']]);
});

test('defect 644 (P3b-T8): an observer with no zipError is not told of a failure of any kind, where the base threw a TypeError (URLContent.js:913, :920, :935); an observer is required', () => {
  // an answer that is no archive (URLContent.js:911-913), an answer of 404 (:917-920) and a request that cannot be opened (:934-936): the base called zipObserver.zipError unguarded
  // in each (measured on 9114070: "TypeError: zipObserver.zipError is not a function" for all three)
  const page = newPage();
  const ready = [];
  const observer = { zipReady: (zip) => ready.push(zip) };
  const notZip = 'http://zip.test/notzip.zip';
  page.xhr.files.set(notZip, Buffer.from('this is not a zip archive at all'));
  page.ZIPTools.getZIP(notZip, observer);
  page.ZIPTools.getZIP('http://zip.test/missing.zip', observer);
  assert.doesNotThrow(() => page.xhr.flush());
  assert.deepEqual(ready, []);
  page.XMLHttpRequest = class { open() { throw pageError(page, 'open refused'); } };
  assert.doesNotThrow(() => page.ZIPTools.getZIP('http://zip.test/other.zip', observer));
  assert.deepEqual(ready, []);
  // the observer of a cache hit is called at once: zipReady is the one a caller must have
  assert.throws(() => page.ZIPTools.getZIP(ZIP_URL, true), (ex) => ex instanceof vm.runInContext('TypeError', page) && ex.message === 'getZIP needs an observer');
});

test('zipReady is the one notification a caller must give: it is called without a test, from the cache at once and from the request\'s callback (a missing one is the request\'s TypeError, told to zipError)', () => {
  const page = newPage();
  const errors = [];
  const observer = { zipError: (error) => errors.push(error.message) };
  page.ZIPTools.getZIP(ZIP_URL, observer);
  page.xhr.flush();
  assert.deepEqual(errors, ['zipObserver.zipReady is not a function']);
  const kept = [];
  page.ZIPTools.getZIP(ZIP_URL, { zipReady: (zip) => kept.push(zip) });
  page.xhr.flush();
  assert.equal(kept.length, 1);
  assert.throws(() => page.ZIPTools.getZIP(ZIP_URL, observer), /zipReady is not a function/);
});

test('synchronous: a URL that is not ready throws Java\'s IllegalStateException before any request (URLContent.js:889-893)', () => {
  const page = newPage();
  assert.throws(() => page.ZIPTools.getZIP('indexeddb://db/store/field?id=1', true, { zipReady: () => assert.fail('no archive') }),
    (ex) => javaClassOf(ex) === 'java.lang.IllegalStateException' && ex.message === "Can't run synchronously with unavailable URL");
  assert.equal(page.xhr.created.length, 0);
  // the same URL asynchronously is asked for (the content makes its URL by itself: here it has none, the test reads nothing from it)
});

test('synchronous, on the page: the request is opened synchronously and the browser refuses its responseType (InvalidAccessError), which is reported to zipError; nothing is left running; the archive in the cache is still served synchronously (carry item 90)', () => {
  const page = newPage();
  const events = [];
  page.ZIPTools.getZIP('http://zip.test/s.zip', true, recorder(events));
  const [request] = page.xhr.created;
  assert.deepEqual([request.method, request.url, request.async, request.readyState, request.responseType], ['GET', 'http://zip.test/s.zip', false, 1, '']);
  assert.equal(events.length, 1);
  assert.equal(events[0][0], 'error');
  assert.match(events[0][1], /^Failed to set the 'responseType' property on 'XMLHttpRequest': The response type cannot be changed for synchronous requests made from a document/);
  // the page's error, named as the browser names it
  let reported = null;
  page.ZIPTools.getZIP('http://zip.test/t.zip', true, { zipReady: () => assert.fail('no archive'), zipError: (error) => { reported = error; } });
  assert.equal(reported.name, 'InvalidAccessError');
  assert.ok(reported instanceof vm.runInContext('Error', page));
  // the request was never sent and is not in the running list: clear aborts nothing
  const aborted = [];
  for (const created of page.xhr.created) {
    created.abort = () => aborted.push(created.url);
  }
  page.ZIPTools.clear();
  assert.deepEqual([aborted, page.xhr.pending.length], [[], 0]);
  // an archive read before is served synchronously, with no request
  const cached = newPage();
  const archives = [];
  cached.ZIPTools.getZIP(ZIP_URL, { zipReady: (zip) => archives.push(zip) });
  cached.xhr.flush();
  cached.ZIPTools.getZIP(ZIP_URL, true, { zipReady: (zip) => archives.push(zip), zipError: () => assert.fail('no error') });
  assert.equal(archives.length, 2);
  assert.equal(archives[0], archives[1]);
  assert.equal(cached.xhr.created.length, 1);
});

/** The data of an image of `signature` bytes followed by `extra` more, as a string of one char per byte and as a Uint8Array. */
const forms = (bytes) => [String.fromCharCode(...bytes), new Uint8Array(bytes)];
const SIGNATURES = {
  isGIFImage: [0x47, 0x49, 0x46, 0x38, 0x39, 0x61],
  isBMPImage: [0x42, 0x4d],
  isJPEGImage: [0xff, 0xd8, 0xff],
  isPNGImage: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
};

test('image signatures: the signature alone is not enough, one byte more is, any wrong byte is not (URLContent.js:974-1066), in a string and in a Uint8Array', () => {
  const { ZIPTools } = loadCore();
  for (const [name, signature] of Object.entries(SIGNATURES)) {
    for (const [index, form] of [0, 1].entries()) {
      const is = (bytes) => ZIPTools[name](forms(bytes)[form]);
      const kind = index === 0 ? 'string' : 'Uint8Array';
      assert.equal(is(signature), false, `${name} ${kind}: the signature alone`);
      assert.equal(is([...signature, 0]), true, `${name} ${kind}: one byte more`);
      assert.equal(is([...signature, 0, 1, 2, 3]), true, `${name} ${kind}: more bytes`);
      assert.equal(is([]), false, `${name} ${kind}: no data`);
      for (let i = 0; i < signature.length; i++) {
        const wrong = [...signature, 0];
        wrong[i] = (wrong[i] + 1) & 0xff;
        assert.equal(is(wrong), false, `${name} ${kind}: byte ${i} wrong`);
      }
    }
  }
  // the variants: GIF87a, and a JPEG 2000 codestream (FF 4F FF)
  for (const form of [0, 1]) {
    assert.equal(ZIPTools.isGIFImage(forms([0x47, 0x49, 0x46, 0x38, 0x37, 0x61, 0])[form]), true);
    assert.equal(ZIPTools.isGIFImage(forms([0x47, 0x49, 0x46, 0x38, 0x38, 0x61, 0])[form]), false);
    assert.equal(ZIPTools.isJPEGImage(forms([0xff, 0x4f, 0xff, 0])[form]), true);
    assert.equal(ZIPTools.isJPEGImage(forms([0xff, 0x4e, 0xff, 0])[form]), false);
  }
  // each format only answers for its own signature
  for (const [name, signature] of Object.entries(SIGNATURES)) {
    for (const [other] of Object.entries(SIGNATURES).filter(([n]) => n !== name)) {
      assert.equal(ZIPTools[other]([...signature, 0].map((b) => String.fromCharCode(b)).join('')), false, `${other} of a ${name} image`);
    }
  }
});

test('isTransparentImage: an image over 26 bytes whose colour type (byte 25) is 4 or 6, or that holds the chunks PLTE and tRNS; a shorter one never (URLContent.js:1068-1105)', () => {
  const { ZIPTools } = loadCore();
  const text = (s) => [...s].map((c) => c.charCodeAt(0));
  const image = (length, { colour = 2, chunks = [] } = {}) => {
    const bytes = new Array(length).fill(0x20);
    bytes[25] = colour;
    let at = 26;
    for (const chunk of chunks) {
      text(chunk).forEach((b, i) => { bytes[at + i] = b; });
      at += 8;
    }
    return bytes;
  };
  for (const form of [0, 1]) {
    const is = (bytes) => ZIPTools.isTransparentImage(forms(bytes)[form]);
    assert.equal(is(image(27, { colour: 6 })), true);
    assert.equal(is(image(27, { colour: 4 })), true);
    assert.equal(is(image(26, { colour: 6 })), false, 'at the limit');
    assert.equal(is(image(27, { colour: 3 })), false);
    assert.equal(is(image(27, { colour: 2 })), false);
    assert.equal(is(image(60, { colour: 3, chunks: ['PLTE', 'tRNS'] })), true);
    assert.equal(is(image(60, { colour: 3, chunks: ['tRNS', 'PLTE'] })), true);
    assert.equal(is(image(60, { colour: 3, chunks: ['PLTE'] })), false);
    assert.equal(is(image(60, { colour: 3, chunks: ['tRNS'] })), false);
    assert.equal(is(image(60, { colour: 3, chunks: ['PLTE', 'PLTE', 'tRNS'] })), true);
    assert.equal(is(image(60, { colour: 3, chunks: ['PLTE', 'PLTR', 'tRNX', 'tRNS'] })), true);
    assert.equal(is(image(60, { colour: 3, chunks: ['PLTE', 'PLTR', 'tRNX'] })), false);
    assert.equal(is([]), false);
  }
  // a chunk cut short by the end of the data is not one
  assert.equal(ZIPTools.isTransparentImage(new Uint8Array([...image(40, { colour: 3, chunks: ['PLTE'] }).slice(0, 36), 0x74, 0x52, 0x4e])), false);
});

test('getScriptFolder: the folder of the first script whose src holds the text (recorderworker.min.js without an argument) or matches the regular expression, else the first script\'s folder, else sweethome3d.com\'s (URLContent.js:1107-1128)', () => {
  const page = newPage();
  const { ZIPTools } = page;
  assert.equal(ZIPTools.getScriptFolder(), `${SCRIPTS_ORIGIN}/lib/`);
  assert.equal(ZIPTools.getScriptFolder('zip.min.js'), `${SCRIPTS_ORIGIN}/lib/`);
  assert.equal(ZIPTools.getScriptFolder('main.js'), `${SCRIPTS_ORIGIN}/`);
  assert.equal(ZIPTools.getScriptFolder(vm.runInContext('/\\/main\\.js$/', page)), `${SCRIPTS_ORIGIN}/`);
  assert.equal(ZIPTools.getScriptFolder(vm.runInContext('/sweethome3d\\.min\\.js$/', page)), `${SCRIPTS_ORIGIN}/lib/`);
  // nothing matches: the first script's folder
  assert.equal(ZIPTools.getScriptFolder('no-such-script.js'), `${SCRIPTS_ORIGIN}/lib/`);
  assert.equal(ZIPTools.getScriptFolder(vm.runInContext('/nothing/', page)), `${SCRIPTS_ORIGIN}/lib/`);
  // another page's first script and recorderworker.min.js
  page.document = { getElementsByTagName: () => [{ src: 'https://cdn.test/a/first.js' }, { src: 'https://cdn.test/b/recorderworker.min.js' }, { src: '' }] };
  assert.equal(ZIPTools.getScriptFolder(), 'https://cdn.test/b/');
  assert.equal(ZIPTools.getScriptFolder('nothing'), 'https://cdn.test/a/');
  // no script at all, or no document (a worker)
  page.document = { getElementsByTagName: () => [] };
  assert.equal(ZIPTools.getScriptFolder(), 'https://www.sweethome3d.com/libjs/');
  assert.equal(loadCore().ZIPTools.getScriptFolder(), 'https://www.sweethome3d.com/libjs/');
  assert.equal(loadWorker().ZIPTools.getScriptFolder('x.js'), 'https://www.sweethome3d.com/libjs/');
});

test('an asynchronous getZIP gives its request the limit of the backend transport, 120 s (Review Focus 4 of plan 6), and a request that times out (status 0) is reported, never a hang; a synchronous one has no timeout to set', () => {
  const page = newPage();
  const events = [];
  page.ZIPTools.getZIP(ZIP_URL, recorder(events));
  const [request] = page.xhr.created;
  assert.equal(request.timeout, 120000);
  assert.equal(page.ZIPTools.REQUEST_TIMEOUT, 120000);
  // the browser ends a request that took too long with readystatechange 4, status 0 and a timeout event
  request.status = 0;
  page.xhr.pending.splice(0);
  request.setState(4);
  request.fire('timeout');
  assert.equal(events.filter((e) => e[0] === 'error').length, 1);
  assert.match(events.find((e) => e[0] === 'error')[1], /0 while requesting/);
  // the synchronous form is the page's failing path (a document cannot set the responseType of a synchronous request): no timeout was set either
  const synchronous = newPage();
  synchronous.ZIPTools.getZIP(ZIP_URL, true, recorder([]));
  assert.equal(synchronous.xhr.created[0].timeout, undefined);
});

test('getZIP with the name of a lone file hands over data that is no archive as an archive of that one file; the others keep refusing it (defect 870)', () => {
  const page = newPage();
  const url = 'http://zip.test/stored.obj';
  page.xhr.files.set(url, Buffer.from('v 0 0 0\n'));
  const lone = [];
  const observer = { loneFileName: 'model', zipReady: (zip) => lone.push(zip.entries(/.*/).map((entry) => [entry.name, entry.text()])), zipError: (error) => lone.push(error.message) };
  page.ZIPTools.getZIP(url, observer);
  page.xhr.flush();
  assert.deepEqual(JSON.parse(JSON.stringify(lone)), [[['model', 'v 0 0 0\n']]]);
  // kept: the next loader asks for the same file without a request
  page.ZIPTools.getZIP(url, observer);
  assert.equal(lone.length, 2);
  assert.equal(page.xhr.created.length, 1);
  // an observer that wants an archive is told that it is not one, whoever asked before
  const events = [];
  page.ZIPTools.getZIP(url, recorder(events));
  page.xhr.flush();
  assert.match(events.find((event) => event[0] === 'error')[1], /^zip: not a zip archive/);
  // a disposed URL and a cleared cache are read again
  page.ZIPTools.disposeZIP(url);
  page.ZIPTools.getZIP(url, observer);
  page.xhr.flush();
  page.ZIPTools.clear();
  page.ZIPTools.getZIP(url, observer);
  page.xhr.flush();
  assert.equal(page.xhr.created.length, 4);
  assert.equal(lone.length, 4);
  // an archive is an archive for it too
  const archived = [];
  page.ZIPTools.getZIP(ZIP_URL, { loneFileName: 'model', zipReady: (zip) => archived.push(zip.entry('a.txt').text()) });
  page.xhr.flush();
  assert.deepEqual(archived, ['hello']);
});

// HomeRecorder and the zip writing of a save (page-code wave, plan 4, Task 6), against two references:
//  - the Java at bb90e71, `git show bb90e71:sh3d/src/com/eteks/sweethome3d/io/HomeFileRecorder.java` (cited HFR:<line>): what a saved home holds, the entries and the names the
//    contents are saved under (tests/unit/core/ZipCallSites.test.mjs and tests/unit/core/golden pin them against the Java-written archives);
//  - the JavaScript at the base, `git show 9966dba:sh3djs/src/HomeRecorder.js` (cited JS:<line>), for what has no Java original: the cache of the contents, the worker, the asynchronous
//    observers; played on the harness's stubs (tests/unit/support/browser-stubs.mjs, their fidelity to Chromium checked by tests/e2e/stub-fidelity.spec.ts).
// Numbered defects (docs/FORK.md), each test names its own.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, compiledOf, pageError } from '../support/core.mjs';
import { zipOf } from '../support/zip-builder.mjs';
import fs from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { catalogPiece } from '../core/golden/homes.mjs';
import { serveObjectUrls } from '../support/home-recorder-archives.mjs';

const STUBS = ['asyncXMLHttpRequest', 'crypto', 'blob', 'document', 'localStorage', 'indexedDB'];

/** A page of the editor with the stubs a recorder meets. */
function newPage(stubs = STUBS) {
  const page = loadCore({ stubs });
  page.Locales.setDefault('en');
  return page;
}

/** Lets the pending promises settle and answers the requests, `rounds` times. */
async function settle(page, rounds = 12) {
  for (let round = 0; round < rounds; round++) {
    await new Promise((resolve) => setImmediate(resolve));
    page.xhr.flush();
    page.indexedDB?.flush();
  }
}

const HOME_XML = Buffer.from('<?xml version="1.0"?><home version="7400" name="a home"/>');
let counter = 0;
/** Serves a home file (a Home.xml and the given entries) at a new URL of the page; returns the URL. */
function serveHome(page, entries = []) {
  const url = `https://recorder.test/${counter++}.sh3x`;
  page.xhr.files.set(url, zipOf([{ name: 'Home.xml', data: HOME_XML }, ...entries]));
  return url;
}

/** What readHome of `url` told: { home, error, progressions (the arguments of each call) }, once the requests are answered. */
async function readHome(page, url, configuration = undefined) {
  const result = { home: null, error: null, progressions: [] };
  new page.HomeRecorder(configuration).readHome(url, {
    homeLoaded: (home) => { result.home = home; },
    homeError: (error) => { result.error = error; },
    progression: (...args) => { result.progressions.push(args); },
  });
  await settle(page);
  return result;
}

/** A home holding one piece whose three contents are the given ones. */
function homeWith(page, contents) {
  const home = new page.Home(250);
  const piece = new page.HomePieceOfFurniture('piece-1', catalogPiece(page, { id: 'x#stool', name: 'Stool', width: 35, depth: 35, height: 65 }));
  piece.setIcon(contents[0]);
  piece.setPlanIcon(contents[1]);
  piece.setModel(contents[2]);
  home.addPieceOfFurniture(piece);
  return home;
}

/** A blob content of the page (its object URL is the key of what a save names it) */
function blobContent(page, text) {
  return new page.BlobURLContent(new page.Blob([text], { type: 'application/octet-stream' }));
}

/** writeHome of `home`: 'saved' with the data, or 'error' with the text, or 'hung' when nothing was told. */
async function writeHome(page, home, configuration) {
  let told = ['hung'];
  new page.HomeRecorder(configuration).writeHome(home, 'saved.sh3x', {
    homeSaved: (savedHome, data) => { told = ['saved', data]; },
    homeError: (status, error) => { told = ['error', status, error]; },
  });
  await settle(page);
  return told;
}

// ---------------------------------------------------------------------------------------------------------------------------------
// Defect 704

test('readHome tells the progression of the parsing as the observer is told the reading, (part, info, percentage), not the percentage alone (JS:62-64, defect 704)', async () => {
  const page = newPage();
  const { home, progressions } = await readHome(page, serveHome(page));
  assert.notEqual(home, null);
  assert.ok(progressions.length >= 4, 'the reading and the parsing are followed');
  for (const args of progressions) {
    assert.equal(args.length, 3, JSON.stringify(args));
    assert.ok(['Reading home', 'Parsing home'].includes(args[0]), JSON.stringify(args));
    assert.equal(typeof args[1], 'string');
    assert.equal(typeof args[2], 'number');
  }
  assert.deepEqual(progressions.filter((args) => args[0] === 'Parsing home').map((args) => args[2]), [0, 1]);
});

// ---------------------------------------------------------------------------------------------------------------------------------
// Defects 705 and 706: a content that cannot be fetched when the home is written

test('a save whose content cannot be fetched ends with homeError, where the base left it unfinished (JS:949-956, defect 705)', async () => {
  const page = newPage();
  const contents = ['a', 'b', 'c'].map((text) => blobContent(page, text));
  contents.forEach((content, index) => page.ContentDigestManager.getInstance().setContentDigest(content, `digest-${index}`));
  page.xhr.failures.add(contents[2].getURL());
  contents.slice(0, 2).forEach((content) => page.xhr.files.set(content.getURL(), Buffer.from('ok')));
  const told = await writeHome(page, homeWith(page, contents), { writeDataType: 'uint8array' });
  assert.equal(told[0], 'error');
  assert.match(told[2], /Error while requesting blob:/);
});

test('a save whose content is answered with an error page ends with homeError, where the base zipped the page as the model (JS:949-956, defect 706)', async () => {
  const page = newPage();
  const contents = ['a', 'b', 'c'].map((text) => blobContent(page, text));
  contents.forEach((content, index) => page.ContentDigestManager.getInstance().setContentDigest(content, `digest-${index}`));
  contents.slice(0, 2).forEach((content) => page.xhr.files.set(content.getURL(), Buffer.from('ok')));
  // the third has no file: the request is answered with a 404 and the body of an error page
  const told = await writeHome(page, homeWith(page, contents), { writeDataType: 'uint8array' });
  assert.equal(told[0], 'error');
  assert.match(told[2], /404 while requesting blob:/);
});

// ---------------------------------------------------------------------------------------------------------------------------------
// Defect 707 to 709: the cache of a home's contents, listed in local storage

const LOCAL_CACHE = { listCacheResourcesURL: 'localstorage://(cache-.*)', readCacheResourceURL: 'localstorage://%s' };

test('a cached content whose digest cannot be made does not keep the home from opening (JS:171-212, defect 707)', async () => {
  const page = newPage();
  page.localStorage.setItem('cache-1', 'data:application/octet-stream;base64,AAEC');
  Object.defineProperty(page.crypto, 'subtle', { value: { digest: () => Promise.reject(new Error('refused')) } });
  const { home, error } = await readHome(page, serveHome(page), LOCAL_CACHE);
  assert.equal(error, null);
  assert.notEqual(home, null, 'the home opened');
});

test('a cache in IndexedDB of a browser without it does not keep the home from opening, whether the observer listens to errors or not (JS:301-305, defect 708)', async () => {
  const page = newPage();
  page.indexedDB = null;
  const configuration = { listCacheResourcesURL: 'indexeddb://cache/files?name=(.*)', readCacheResourceURL: 'indexeddb://cache/files?name=%s' };
  const opened = [];
  new page.HomeRecorder(configuration).readHome(serveHome(page), { homeLoaded: (home) => opened.push(home) });
  await settle(page);
  assert.equal(opened.length, 1, 'an observer with no homeError');
  const withError = await readHome(page, serveHome(page), configuration);
  assert.notEqual(withError.home, null, 'an observer with homeError');
});

/** The bytes of a home file saved with a piece whose icon holds `iconText`, its plan icon and its model other bytes. */
async function savedHomeBytes(page, iconText) {
  const contents = [iconText, 'plan icon', 'model'].map((text) => blobContent(page, text));
  contents.forEach((content, index) => {
    page.xhr.files.set(content.getURL(), Buffer.from(index === 0 ? iconText : index === 1 ? 'plan icon' : 'model'));
  });
  const told = await writeHome(page, homeWith(page, contents), { writeDataType: 'uint8array', includeAllContent: true });
  assert.equal(told[0], 'saved');
  return Buffer.from(told[1]);
}

/** Reads `count` copies of a home whose icon is `iconText` at once, with the recorder of `configuration`; the homes read. */
async function readCopies(page, configuration, iconText, count) {
  serveObjectUrls(page);
  const bytes = await savedHomeBytes(page, iconText);
  const recorder = new page.HomeRecorder(configuration);
  const homes = [];
  for (let i = 0; i < count; i++) {
    const url = `https://recorder.test/copy-${counter++}.sh3x`;
    page.xhr.files.set(url, bytes);
    recorder.readHome(url, { homeLoaded: (home) => homes.push(home), homeError: (error) => assert.fail(String(error)) });
  }
  await settle(page, 30);
  return homes;
}

test('a home opened while the first listing of the cache is still being digested reads the cache too (JS:171-320, defect 709)', async () => {
  const page = newPage();
  page.localStorage.setItem('cache-1', 'data:application/octet-stream;base64,' + Buffer.from('cached icon').toString('base64'));
  const homes = await readCopies(page, LOCAL_CACHE, 'cached icon', 2);
  assert.equal(homes.length, 2);
  assert.deepEqual(homes.map((home) => home.getFurniture()[0].getIcon().getURL()), ['localstorage://cache-1', 'localstorage://cache-1']);
});

// ---------------------------------------------------------------------------------------------------------------------------------
// Defect 710: a data type nobody knows

test('a data type that is unknown is told by homeError, not thrown from writeHome nor from a request listener (JS:818-836, defect 710)', async () => {
  const page = newPage();
  assert.deepEqual((await writeHome(page, new page.Home(250), { writeDataType: 'text' })).slice(0, 1), ['error']);
  const contents = ['a', 'b', 'c'].map((text) => blobContent(page, text));
  contents.forEach((content, index) => {
    page.ContentDigestManager.getInstance().setContentDigest(content, `digest-${index}`);
    page.xhr.files.set(content.getURL(), Buffer.from('ok'));
  });
  const told = await writeHome(page, homeWith(page, contents), { writeDataType: 'text' });
  assert.equal(told[0], 'error');
  assert.match(told[2], /Unknown data type text/);
});

// ---------------------------------------------------------------------------------------------------------------------------------
// What the base did and the rewrite keeps: the cache of contents, the extraction of a home file's contents, the zip writing

const JAVA_HOME = fs.readFileSync(fileURLToPath(new URL('../fixtures/zip/home-file-recorder/home.sh3d', import.meta.url)));
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10, 0, 0, 0, 13, 1, 2, 3, 4, 5]);
const STORAGE_CACHE = { listCacheResourcesURL: 'localstorage://(.*)', readCacheResourceURL: 'localstorage://%s', writeCacheResourceURL: 'localstorage://%s' };
const SERVER_CACHE = { listCacheResourcesURL: 'https://cache.test/list', readCacheResourceURL: 'https://cache.test/files/%s' };

/** The archive of zip data a page can read, and the names of its entries. */
function archiveOf(page, bytes) {
  const copy = new (vm.runInContext('Uint8Array', page))(bytes.length);
  copy.set(bytes);
  return page.ZipArchive.read(copy);
}
const namesOf = (archive) => Array.from(archive.entries(/.*/), (entry) => entry.name);

/** The digest the page makes of the bytes of a blob content. */
async function digestOf(page, text) {
  const content = blobContent(page, text);
  page.xhr.files.set(content.getURL(), Buffer.from(text));
  let digest = null;
  page.ContentDigestManager.getInstance().getContentDigest(content, { digestReady: (ready, made) => { digest = made; }, digestError: (status, error) => assert.fail(error) });
  await settle(page);
  return digest;
}

/** Collects what the page logs with console.warn. */
function warnings(page) {
  const logged = [];
  page.console = { warn: (...values) => logged.push(values.join(' ')) };
  return logged;
}

/** Reads a home file served at a new URL with the recorder of `configuration`: the home, once read (null when it is not). */
async function openHome(page, bytes, configuration) {
  const url = `https://recorder.test/open-${counter++}.sh3x`;
  page.xhr.files.set(url, bytes);
  const result = { url, home: null, error: null };
  new page.HomeRecorder(configuration).readHome(url, { homeLoaded: (home) => { result.home = home; }, homeError: (error) => { result.error = error; } });
  await settle(page, 30);
  return result;
}

/** The URLs of the icon and of the model of the first piece of a home. */
const urlsOf = (home) => {
  const piece = home.getFurniture()[0];
  return [piece.getIcon().getURL(), piece.getModel().getURL()];
};

test('a home is read from another entry than Home.xml when the URL says so, and an entry that is not there is told by homeError (JS:75-77, JS:99-101)', async () => {
  const page = newPage();
  const url = serveHome(page, [{ name: 'Other.xml', data: Buffer.from('<?xml version="1.0"?><home version="7400" name="other"/>') }]);
  const other = await readHome(page, `jar:${url}!/Other.xml`);
  assert.equal(other.home.getName(), 'other');
  const missing = await readHome(page, `jar:${url}!/Nope.xml`);
  assert.equal(missing.home, null);
  assert.equal(missing.error.message, `No Nope.xml entry in ${url}`);
});

test('a Home.xml with no home in it is told by homeError with a message that says so, where the base told a TypeError about null (JS:122-133, defect 720, latent: only a subclass handler reads no home)', async () => {
  const page = newPage();
  const url = `https://recorder.test/${counter++}.sh3x`;
  page.xhr.files.set(url, zipOf([{ name: 'Home.xml', data: HOME_XML }]));
  // a handler that read nothing (a subclass of the recorder makes its own)
  const recorder = new page.HomeRecorder();
  recorder.getHomeXMLHandler = () => Object.assign(new page.DefaultHandler(), { getHome: () => null });
  const result = { home: null, error: null };
  recorder.readHome(url, { homeLoaded: (home) => { result.home = home; }, homeError: (error) => { result.error = error; } });
  await settle(page);
  const { home, error } = result;
  assert.equal(home, null);
  assert.match(error.message, /^No home in Home.xml of /);
});

test('a home file that cannot be read is told by homeError, and an observer with no homeError is not called (JS:99-117)', async () => {
  const page = newPage();
  const missing = await readHome(page, 'https://recorder.test/nothing.sh3x');
  assert.equal(missing.home, null);
  assert.notEqual(missing.error, null);
  new page.HomeRecorder().readHome('https://recorder.test/nothing-either.sh3x', { homeLoaded: () => assert.fail('no home') });
  await settle(page);
});

test('the digests a server lists make its contents the permanent ones, and a list that cannot be used is told in the log, and the home opens (JS:289-298, defect 716)', async () => {
  const page = newPage();
  // the list is asked with a request id of its own, which the stub's files name
  page.Uuids.randomUUID = () => 'id';
  const LIST = 'https://cache.test/list?requestId=id';
  const digest = await digestOf(page, 'cached icon');
  page.xhr.files.set(LIST, Buffer.from(JSON.stringify([{ name: 'icon one.png', digest }])));
  const homes = await readCopies(page, SERVER_CACHE, 'cached icon', 1);
  assert.equal(homes[0].getFurniture()[0].getIcon().getURL(), 'https://cache.test/files/icon%20one.png');
  // an answer that is no list, a list with something that is no entry, an error page and a refused request
  const logged = warnings(page);
  for (const body of ['not json', '{}', '[1]', 'null', '[{"name": "a"}]', '[{"digest": "d"}]']) {
    page.xhr.files.set(LIST, Buffer.from(body));
    const opened = await openHome(page, serveBytes(page), SERVER_CACHE);
    assert.notEqual(opened.home, null, body);
  }
  assert.equal(logged.length, 6);
  assert.ok(logged.every((line) => line.startsWith("Can't read the list of cache contents of https://cache.test/list")), logged.join('\n'));
  page.xhr.files.delete(LIST);
  assert.notEqual((await openHome(page, serveBytes(page), SERVER_CACHE)).home, null);
  page.xhr.failures.add(LIST);
  assert.notEqual((await openHome(page, serveBytes(page), SERVER_CACHE)).home, null);
  assert.deepEqual(logged.slice(6), ['Error while requesting https://cache.test/list', 'Error while requesting https://cache.test/list']);
});

/** The bytes of a home file with no content. */
function serveBytes(page) {
  return zipOf([{ name: 'Home.xml', data: HOME_XML }]);
}

test('the contents a cache of IndexedDB holds are the permanent ones, and a cache that is not an IndexedDB url is told in the log (JS:214-285)', async () => {
  const page = newPage();
  const digest = await digestOf(page, 'cached icon');
  const location = { databaseName: 'cache', objectStore: 'files', keyPathField: 'name' };
  for (const record of [{ name: 'a.png', digest }, { name: 'other', digest }, { name: 'b.png', content: 'no digest' }]) {
    page.IndexedDBStore.put(location, () => record, { done: () => {}, error: (status, message) => assert.fail(message) });
    page.indexedDB.flush();
  }
  const configuration = { listCacheResourcesURL: 'indexeddb://cache/files?name=(.*\\.png)', readCacheResourceURL: 'indexeddb://cache/files?name=%s' };
  const homes = await readCopies(page, configuration, 'cached icon', 1);
  assert.equal(homes[0].getFurniture()[0].getIcon().getURL(), 'indexeddb://cache/files?name=a.png');
  // a pattern with no group names the whole key
  const whole = newPage();
  whole.IndexedDBStore.put(location, () => ({ name: 'whole.png', digest }), { done: () => {}, error: (status, message) => assert.fail(message) });
  whole.indexedDB.flush();
  const wholeHomes = await readCopies(whole, { listCacheResourcesURL: 'indexeddb://cache/files?name=.*png', readCacheResourceURL: 'indexeddb://cache/files?name=%s' }, 'cached icon', 1);
  assert.equal(wholeHomes[0].getFurniture()[0].getIcon().getURL(), 'indexeddb://cache/files?name=whole.png');
  // a store that fails
  const failing = newPage();
  const logged = warnings(failing);
  failing.indexedDB.failNext('open');
  assert.notEqual((await openHome(failing, serveBytes(failing), configuration)).home, null);
  assert.equal(logged.length, 1);
  const recorder = new page.HomeRecorder();
  const told = [];
  recorder.listIndexedDBCache('indexeddb://', (complete) => told.push(complete));
  assert.deepEqual(told, [false]);
});

test('a pattern with no group names the cached content by the whole key (JS:171-212)', async () => {
  const page = newPage();
  page.localStorage.setItem('cache-1', 'data:application/octet-stream;base64,' + Buffer.from('cached icon').toString('base64'));
  const logged = warnings(page);
  const homes = await readCopies(page, { listCacheResourcesURL: 'localstorage://cache-.*', readCacheResourceURL: 'localstorage://%s' }, 'cached icon', 1);
  assert.equal(homes[0].getFurniture()[0].getIcon().getURL(), 'localstorage://cache-1');
  const none = newPage();
  assert.notEqual((await openHome(none, serveBytes(none), LOCAL_CACHE)).home, null, 'a cache with nothing in it');
  assert.deepEqual(logged, []);
});

test('a key of local storage that another tab removed between the listing and the read ends the reading with an error that says so, once, and the home does not open (JS:195-199, defect 717)', async () => {
  const page = newPage();
  page.localStorage.setItem('cache-1', 'data:application/octet-stream;base64,AAEC');
  page.localStorage.setItem('cache-2', 'data:application/octet-stream;base64,AAEC');
  const getItem = page.localStorage.getItem;
  page.localStorage.getItem = (key) => (key === 'cache-2' ? null : getItem(key));
  const errors = [];
  const opened = [];
  new page.HomeRecorder(LOCAL_CACHE).readHome(serveHome(page), { homeLoaded: (home) => opened.push(home), homeError: (error) => errors.push(error) });
  await settle(page, 30);
  // the base threw a TypeError (null.substring) that the parsing's try caught and told: the same ending, with a message that names the key
  assert.deepEqual(opened, []);
  assert.equal(errors.length, 1);
  assert.equal(errors[0].name, 'Error');
  assert.equal(errors[0].message, 'The item cache-2 of the local storage is gone');
  // an observer with no homeError is not called
  const quiet = [];
  new page.HomeRecorder(LOCAL_CACHE).readHome(serveHome(page), { homeLoaded: (home) => quiet.push(home) });
  await settle(page, 30);
  assert.deepEqual(quiet, []);
});

test('the contents of a home file are stored in the cache and replace the ones of the file: an image as it is, a directory and a model as zips (JS:321-540)', async () => {
  const page = newPage();
  const { url, home } = await openHome(page, JAVA_HOME, STORAGE_CACHE);
  const [icon, model] = urlsOf(home);
  assert.match(icon, /^localstorage:\/\/[0-9a-f-]{36}$/);
  assert.match(model, /^jar:localstorage:\/\/[0-9a-f-]{36}!\/chair\.obj$/);
  assert.equal(page.localStorage.length, 2);
  assert.equal(page.ZIPTools.getZIP.length >= 0, true);
  assert.notEqual(url, '');
  // the same file read again finds the cache the first one made: the same contents
  const again = await openHome(page, JAVA_HOME, STORAGE_CACHE);
  assert.deepEqual(urlsOf(again.home), [icon, model]);
  assert.equal(page.localStorage.length, 2, 'nothing is stored twice');
});

test('a content that is not an image is stored in a zip of one entry, and found again by the next file that holds it (JS:321-540)', async () => {
  const page = newPage();
  serveObjectUrls(page);
  const bytes = await savedHomeBytes(page, 'a model, not an image');
  const first = await openHome(page, bytes, STORAGE_CACHE);
  const [icon] = urlsOf(first.home);
  assert.match(icon, /^jar:localstorage:\/\/[0-9a-f-]{36}\.extract!\/data$/);
  const second = await openHome(page, bytes, STORAGE_CACHE);
  assert.equal(urlsOf(second.home)[0], icon);
  // the zip of one entry holds the content
  const key = page.localStorage.key(0);
  const stored = page.localStorage.getItem(key);
  assert.match(stored, /^data:/);
});

test('a cache that cannot be written leaves the contents of the home file, which stays open (JS:437-460)', async () => {
  const page = newPage();
  const logged = warnings(page);
  serveObjectUrls(page);
  const bytes = await savedHomeBytes(page, 'unsaved icon');
  page.localStorage.setItem = () => { throw new Error('quota'); };
  const { home, url } = await openHome(page, bytes, STORAGE_CACHE);
  assert.equal(urlsOf(home)[0], `jar:${url}!/2`);
  assert.ok(logged.some((line) => line.startsWith("Can't saved all home extracted data")), logged.join('\n'));
});

test('a digest that cannot be made while a content is stored is told in the log and leaves the content (JS:437-445, defect 712)', async () => {
  const page = newPage();
  const logged = warnings(page);
  serveObjectUrls(page);
  const bytes = await savedHomeBytes(page, 'icon of a refused digest');
  const manager = page.ContentDigestManager.getInstance();
  const getContentDigest = manager.getContentDigest.bind(manager);
  let calls = 0;
  manager.getContentDigest = (content, observer) => {
    calls++;
    if (calls > 3) {
      observer.digestError(0, 'refused');
    } else {
      getContentDigest(content, observer);
    }
  };
  const { home, url } = await openHome(page, bytes, STORAGE_CACHE);
  assert.equal(urlsOf(home)[0], `jar:${url}!/2`);
  assert.ok(logged.includes("Can't retrieve home content digest: refused"), logged.join('\n'));
});

test('a content the home file cannot give is told in the log and left as it is: a zip that is gone, an entry that is not there, a content that is no entry (JS:464-540)', async () => {
  const page = newPage();
  const logged = warnings(page);
  const recorder = new page.HomeRecorder(STORAGE_CACHE);
  const url = serveHome(page, [{ name: '0', data: Buffer.from('x') }]);
  const contents = [`jar:${url}!/gone`, 'jar:https://recorder.test/unreachable.sh3x!/0', 'https://recorder.test/plain.png'].map((text) => new page.HomeURLContent(text));
  const home = new page.Home(250);
  const piece = new page.HomePieceOfFurniture('piece-1', catalogPiece(page, { id: 'x#stool', name: 'Stool', width: 35, depth: 35, height: 65 }));
  piece.setIcon(contents[0]);
  piece.setPlanIcon(contents[1]);
  piece.setModel(contents[2]);
  home.addPieceOfFurniture(piece);
  let loaded = false;
  recorder.replaceContentsAndExtractOthers(home, url, contents, { homeLoaded: () => { loaded = true; } });
  await settle(page, 20);
  assert.equal(loaded, true);
  assert.equal(logged.length, 2);
  assert.match(logged[0], /^Can't extract all home data: No gone entry in /);
  assert.match(logged[1], /^Can't extract all home data: /);
});

test('a content of a directory the home file lost is told in the log (JS:372-419)', async () => {
  const page = newPage();
  const logged = warnings(page);
  const recorder = new page.HomeRecorder(STORAGE_CACHE);
  const url = serveHome(page, [{ name: '1/a.obj', data: Buffer.from('v') }]);
  const lost = new page.HomeURLContent(`jar:${url}!/2/b.obj`);
  const unreachable = new page.HomeURLContent('jar:https://recorder.test/unreachable-too.sh3x!/3/c.obj');
  const home = new page.Home(250);
  const piece = new page.HomePieceOfFurniture('piece-1', catalogPiece(page, { id: 'x#stool', name: 'Stool', width: 35, depth: 35, height: 65 }));
  piece.setModel(lost);
  piece.setIcon(unreachable);
  home.addPieceOfFurniture(piece);
  let loaded = false;
  recorder.replaceContentsAndExtractOthers(home, url, [lost, unreachable], { homeLoaded: () => { loaded = true; } });
  await settle(page, 20);
  assert.equal(loaded, true);
  assert.equal(logged.length, 2);
  assert.ok(logged.every((line) => line.startsWith("Can't extract all home data: ")), logged.join('\n'));
});

test('a content with a digest nobody can make leaves the file contents when the digests of a home are read (JS:276-292)', async () => {
  const page = newPage();
  const logged = warnings(page);
  const bytes = JAVA_HOME;
  const manager = page.ContentDigestManager.getInstance();
  manager.getContentDigest = (content, observer) => observer.digestError(0, 'no digest');
  const { home, url } = await openHome(page, bytes, STORAGE_CACHE);
  assert.equal(urlsOf(home)[0], `jar:${url}!/0`);
  assert.equal(logged.length, 2);
  assert.equal(logged[0], "Can't retrieve home content digest: no digest");
});

// ---------------------------------------------------------------------------------------------------------------------------------
// The save worker (HomeZipWorker), played on the worker stub: its script is the compiled recorder project, run as the page loads it for `new Worker(url)`

const RECORDER_SCRIPT = compiledOf('recorder');

/** A page that starts the save worker from the recorder script its element names; the worker's scope has what a worker has. */
function workerPage() {
  const page = newPage([...STUBS, 'worker']);
  serveObjectUrls(page);
  page.workers.scripts.set('zip.min.js', fs.readFileSync(compiledOf('zip'), 'utf8'));
  page.workers.scripts.set(RECORDER_SCRIPT, fs.readFileSync(RECORDER_SCRIPT, 'utf8'));
  page.workers.setup = (scope) => {
    scope.URL = page.URL;
    scope.XMLHttpRequest = page.XMLHttpRequest;
    scope.btoa = page.btoa;
    // a browser whose workers have no IndexedDB
    scope.indexedDB = null;
  };
  page.document.getElementById = (id) => (id === 'recorder-worker' ? { src: RECORDER_SCRIPT } : null);
  return page;
}

/** Three blob contents served with their bytes, a home holding them, and the names and texts of its saved entries. */
async function savedEntries(page, configuration) {
  const contents = ['first', 'second', 'third'].map((text) => blobContent(page, text));
  contents.forEach((content, index) => {
    page.ContentDigestManager.getInstance().setContentDigest(content, `digest-${index}`);
    page.xhr.files.set(content.getURL(), Buffer.from(['first', 'second', 'third'][index]));
  });
  const told = await writeHome(page, homeWith(page, contents), { writeDataType: 'uint8array', ...configuration });
  assert.equal(told[0], 'saved', String(told[2]));
  const archive = archiveOf(page, told[1]);
  return Array.from(archive.entries(/.*/), (entry) => `${entry.name}=${entry.name === 'Home.xml' ? 'xml' : entry.text()}`);
}

test('a home saved with a worker holds the entries of the same home saved without, and the worker is kept for the next save (JS:660-710)', async () => {
  const page = workerPage();
  const without = await savedEntries(page, {});
  const withWorker = await savedEntries(page, { writeHomeWithWorker: true });
  assert.deepEqual(withWorker, without);
  assert.equal(page.workers.created.length, 1);
  const recorder = new page.HomeRecorder({ writeHomeWithWorker: true, writeDataType: 'uint8array' });
  const homes = [new page.Home(250), new page.Home(250)];
  const saved = [];
  for (const home of homes) {
    recorder.writeHome(home, 'kept.sh3x', { homeSaved: (savedHome) => saved.push(savedHome), homeError: (status, error) => assert.fail(error) });
    await settle(page, 20);
  }
  assert.equal(saved.length, 2);
  assert.equal(page.workers.created.length, 2, 'one worker for this recorder, kept for its second save');
});

test('the data a worker writes comes in the type asked for (JS:818-836)', async () => {
  const page = workerPage();
  for (const [dataType, check] of [['array', (data) => Array.isArray(data)], ['base64', (data) => typeof data === 'string'], ['arraybuffer', (data) => data.byteLength > 0 && data.constructor.name === 'ArrayBuffer'],
    ['blob', (data) => data.size > 0 && data.constructor.name === 'Blob']]) {
    const told = await writeHome(page, new page.Home(250), { writeHomeWithWorker: true, writeDataType: dataType });
    assert.equal(told[0], 'saved', `${dataType} ${told[2]}`);
    assert.ok(check(told[1]), dataType);
  }
  const unknown = await writeHome(page, new page.Home(250), { writeHomeWithWorker: true, writeDataType: 'text' });
  assert.equal(unknown[0], 'error');
  assert.match(unknown[2], /Unknown data type text/);
});

test('the worker is started from the script folder when no element of the page names its script (JS:661-664)', async () => {
  const page = workerPage();
  page.document.getElementById = () => null;
  page.workers.scripts.set(`${page.ZIPTools.getScriptFolder('recorderworker.min.js')}recorderworker.min.js`, fs.readFileSync(RECORDER_SCRIPT, 'utf8'));
  const told = await writeHome(page, new page.Home(250), { writeHomeWithWorker: true, writeDataType: 'uint8array' });
  assert.equal(told[0], 'saved');
});

test('a content the worker cannot fetch is told by homeError with the worker\'s status and text (JS:925-933)', async () => {
  const page = workerPage();
  const contents = ['a', 'b', 'c'].map((text) => new page.BlobURLContent(new page.Blob([text], { type: text === 'b' ? 'text/failing' : 'application/octet-stream' })));
  contents.forEach((content, index) => {
    page.ContentDigestManager.getInstance().setContentDigest(content, `digest-${index}`);
    page.xhr.files.set(content.getURL(), Buffer.from('ok'));
  });
  const told = await writeHome(page, homeWith(page, contents), { writeHomeWithWorker: true, writeDataType: 'uint8array' });
  assert.equal(told[0], 'error');
  assert.match(told[2], /^Error while requesting blob:/);
});

test('a content of IndexedDB, which a worker cannot read here, is saved without the worker (JS:683-690)', async () => {
  const page = workerPage();
  const logged = warnings(page);
  const location = { databaseName: 'cache', objectStore: 'files', keyPathField: 'name' };
  page.IndexedDBStore.put(location, () => ({ name: 'k', content: new page.Blob(['from the store']) }), { done: () => {}, error: (status, message) => assert.fail(message) });
  page.indexedDB.flush();
  const stored = page.URLContent.fromURL('indexeddb://cache/files/content?name=k');
  page.ContentDigestManager.getInstance().setContentDigest(stored, 'digest-store');
  const contents = [stored, blobContent(page, 'b'), blobContent(page, 'c')];
  contents.slice(1).forEach((content, index) => {
    page.ContentDigestManager.getInstance().setContentDigest(content, `digest-${index}`);
    page.xhr.files.set(content.getURL(), Buffer.from('ok'));
  });
  // the scope of this worker has no IndexedDB, as some browsers' have not
  const told = await writeHome(page, homeWith(page, contents), { writeHomeWithWorker: true, writeDataType: 'uint8array' });
  assert.equal(told[0], 'saved', String(told[2]));
  assert.deepEqual(logged, ["Can't use worker to save home"]);
  assert.ok(Array.from(archiveOf(page, told[1]).entries(/.*/), (entry) => entry.name === 'Home.xml' ? '' : entry.text()).includes('from the store'));
});

test('a home with a content of local storage is saved without the worker, which cannot read it (JS:716-720, defect 715)', async () => {
  const page = workerPage();
  page.localStorage.setItem('key', 'data:application/octet-stream;base64,' + Buffer.from('stored text').toString('base64'));
  const stored = page.URLContent.fromURL('localstorage://key');
  const contents = [stored, blobContent(page, 'b'), blobContent(page, 'c')];
  contents.forEach((content, index) => {
    page.ContentDigestManager.getInstance().setContentDigest(content, `digest-${index}`);
    if (index > 0) page.xhr.files.set(content.getURL(), Buffer.from('ok'));
  });
  const told = await writeHome(page, homeWith(page, contents), { writeHomeWithWorker: true, writeDataType: 'uint8array' });
  assert.equal(told[0], 'saved', String(told[2]));
  assert.equal(page.workers.created.length, 0);
  // the worker script itself refuses such a content, whatever sends it
  const replies = [];
  page.HomeZipWorker.handle({ homeXmlEntry: 'x', homeContents: [{ kind: 'url', url: 'localstorage://key' }], savedContentNames: {}, dataType: 'blob', compressionLevel: 1 }, (message) => replies.push(message));
  assert.deepEqual(JSON.parse(JSON.stringify(replies)), [{ status: 0, error: 'Data from localstorage not supported in workers' }]);
});

test('aborting a save with a worker stops the worker, and the next save starts another (JS:711-720)', async () => {
  const page = workerPage();
  const recorder = new page.HomeRecorder({ writeHomeWithWorker: true, writeDataType: 'uint8array' });
  const told = [];
  const observer = { homeSaved: () => told.push('saved'), homeError: () => told.push('error') };
  const abortable = recorder.writeHome(new page.Home(250), 'aborted.sh3x', observer);
  abortable.abort();
  await settle(page, 10);
  assert.deepEqual(told, []);
  recorder.writeHome(new page.Home(250), 'next.sh3x', observer);
  await settle(page, 20);
  assert.deepEqual(told, ['saved']);
  assert.equal(page.workers.created.length, 2);
  // aborting a save that waits for the digests of its contents, and one that has not started its zip
  const waiting = new page.HomeRecorder({ writeDataType: 'uint8array' });
  const contents = ['a', 'b', 'c'].map((text) => blobContent(page, text));
  contents.forEach((content) => page.xhr.files.set(content.getURL(), Buffer.from('ok')));
  waiting.writeHome(homeWith(page, contents), 'waiting.sh3x', observer).abort();
  await settle(page, 20);
  assert.deepEqual(told, ['saved']);
  const direct = new page.HomeRecorder({ writeDataType: 'uint8array' });
  const noContent = direct.writeHome(new page.Home(250), 'direct.sh3x', observer);
  noContent.abort();
  assert.deepEqual(told, ['saved', 'saved']);
});

// Defect 861 (carry item 97)

test('two saves in flight on one recorder each get their own reply from the worker, and one that is aborted leaves the other\'s worker alone (item 97, defect 861)', async () => {
  const page = workerPage();
  const recorder = new page.HomeRecorder({ writeHomeWithWorker: true, writeDataType: 'uint8array' });
  const told = [];
  const observer = (label) => ({
    homeSaved: (home, data) => told.push([label, archiveOf(page, data).entry('Home.xml').text().match(/name='([^']*)'/)[1]]),
    homeError: (status, error) => told.push([label, 'error', error]),
  });
  recorder.writeHome(new page.Home(250), 'first.sh3x', observer('first'));
  recorder.writeHome(new page.Home(250), 'second.sh3x', observer('second'));
  await settle(page, 20);
  // each save is told once, with the zip it asked for (a reply taken by both would give the second save the first's zip, and tell it twice)
  assert.deepEqual(told.slice().sort(), [['first', 'first.sh3x'], ['second', 'second.sh3x']]);
  assert.equal(page.workers.created.length, 1);
  // a save aborted while another waits for the same worker does not stop it
  told.length = 0;
  const aborted = recorder.writeHome(new page.Home(250), 'aborted.sh3x', observer('aborted'));
  recorder.writeHome(new page.Home(250), 'kept.sh3x', observer('kept'));
  aborted.abort();
  await settle(page, 20);
  assert.deepEqual(told, [['kept', 'kept.sh3x']]);
  assert.equal(page.workers.created.length, 1, 'the worker was not stopped');
  // a save that is answered has nothing to abort: the worker is kept for the next one
  const answered = recorder.writeHome(new page.Home(250), 'answered.sh3x', observer('answered'));
  await settle(page, 20);
  answered.abort();
  recorder.writeHome(new page.Home(250), 'next.sh3x', observer('next'));
  await settle(page, 20);
  assert.deepEqual(told.slice(1), [['answered', 'answered.sh3x'], ['next', 'next.sh3x']]);
  assert.equal(page.workers.created.length, 1);
});

// ---------------------------------------------------------------------------------------------------------------------------------
// The zip writing (HomeZipWriter), played through writeHome and directly

/** A home saved with `contents` (their digests preset, their bytes served), once its data is told: the told array of writeHome. */
async function saveContents(page, contents, configuration = {}) {
  contents.forEach((content, index) => page.ContentDigestManager.getInstance().setContentDigest(content, `digest-${index}`));
  return writeHome(page, homeWith(page, contents), { writeDataType: 'uint8array', ...configuration });
}

test('a content whose URL is __proto__ or toString is saved as any other: the names of the entries are an ordinary record (item 13, defect 711)', async () => {
  const page = newPage();
  const contents = ['__proto__', 'toString', 'constructor'].map((url) => new page.URLContent(url));
  contents.forEach((content, index) => page.xhr.files.set(content.getURL(), Buffer.from(`content ${index}`)));
  const told = await saveContents(page, contents);
  assert.equal(told[0], 'saved', String(told[2]));
  const archive = archiveOf(page, told[1]);
  assert.deepEqual(namesOf(archive).filter((name) => name !== 'Home.xml').sort(), ['0', '1', '2']);
  assert.deepEqual(['0', '1', '2'].map((name) => archive.entry(name).text()).sort(), ['content 0', 'content 1', 'content 2']);
});

test('a content in a zip of its own is saved with every entry of that zip, under a directory (JS:895-925)', async () => {
  const page = newPage();
  page.xhr.files.set('https://files.test/model.zip', zipOf([{ name: 'model.obj', data: Buffer.from('v 0 0 0') }, { name: 'model.mtl', data: Buffer.from('newmtl') }]));
  const model = page.URLContent.fromURL('jar:https://files.test/model.zip!/model.obj');
  const contents = [blobContent(page, 'icon'), blobContent(page, 'plan icon'), model];
  contents.slice(0, 2).forEach((content, index) => page.xhr.files.set(content.getURL(), Buffer.from(`blob ${index}`)));
  const told = await saveContents(page, contents);
  assert.equal(told[0], 'saved', String(told[2]));
  const archive = archiveOf(page, told[1]);
  const directory = namesOf(archive).find((name) => name.endsWith('/model.obj')).split('/')[0];
  assert.deepEqual(namesOf(archive).filter((name) => name.includes('/')).sort(), [`${directory}/model.mtl`, `${directory}/model.obj`]);
  assert.equal(archive.entry(`${directory}/model.mtl`).text(), 'newmtl');
});

test('a home file read and saved again keeps the entries of its directories and of its files (JS:870-925)', async () => {
  const page = newPage();
  const url = 'https://recorder.test/java-home.sh3d';
  page.xhr.files.set(url, JAVA_HOME);
  const { home } = await openHome(page, JAVA_HOME, {});
  const read = urlsOf(home);
  assert.equal(read[1].endsWith('/chair.obj'), true);
  const told = await writeHome(page, home, { writeDataType: 'uint8array' });
  assert.equal(told[0], 'saved', String(told[2]));
  const archive = archiveOf(page, told[1]);
  assert.deepEqual(namesOf(archive).filter((name) => name.includes('/')).map((name) => name.replace(/^\d+\//, '')).sort(), ['chair.mtl', 'chair.obj', 'wood.png']);
  assert.equal(Array.from(archive.entries(/^\d+$/)).length >= 1, true);
});

test('a content that fails to be written ends the save once, whatever the other contents do (JS:905-935, defect 714)', async () => {
  const page = newPage();
  const writer = new page.HomeZipWriter(1);
  const contents = ['https://files.test/a', 'https://files.test/b', 'https://files.test/c'].map((url) => page.URLContent.fromURL(url));
  const told = [];
  const names = Object.create(null);
  names[contents[0].getURL()] = 'a';
  names[contents[1].getURL()] = 'b';
  page.xhr.failures.add(contents[0].getURL());
  page.xhr.failures.add(contents[1].getURL());
  writer.generateHomeZip('<home/>', contents, names, 'uint8array', { homeSaved: () => told.push('saved'), homeError: (status, error) => told.push(error) });
  await settle(page);
  assert.deepEqual(told, ['Error while requesting https://files.test/a']);
});

test('a content that cannot be requested is told by contentError, with the status of an answer that is no success (JS:983-995, defect 706)', async () => {
  const page = newPage();
  const writer = new page.HomeZipWriter(1);
  const told = [];
  const observer = { contentSaved: (content) => told.push(['saved', content.getURL()]), contentError: (status, error) => told.push([status, error]) };
  const zipOut = new page.ZipWriter();
  page.xhr.files.set('https://files.test/ok', Buffer.from('ok'));
  writer.writeZipEntry(zipOut, 'ok', page.URLContent.fromURL('https://files.test/ok'), observer);
  writer.writeZipEntry(zipOut, 'missing', page.URLContent.fromURL('https://files.test/missing'), observer);
  page.xhr.failures.add('https://files.test/refused');
  writer.writeZipEntry(zipOut, 'refused', page.URLContent.fromURL('https://files.test/refused'), observer);
  await settle(page);
  assert.deepEqual(told.map((entry) => entry[0]), ['saved', 404, 0]);
  assert.equal(told[1][1], '404 while requesting https://files.test/missing');
  assert.equal(told[2][1], 'Error while requesting https://files.test/refused');
});

test('a zip entry that cannot be written, an entry that is not in its zip and a zip that cannot be read are told by contentError (JS:925-990)', async () => {
  const page = newPage();
  const writer = new page.HomeZipWriter(1);
  const told = [];
  const observer = { contentSaved: () => told.push('saved'), contentError: (status, error) => told.push(error) };
  const zipOut = new page.ZipWriter();
  page.xhr.files.set('https://files.test/zip.zip', zipOf([{ name: 'a', data: Buffer.from('a') }]));
  writer.writeZipEntry(zipOut, 'x', page.URLContent.fromURL('jar:https://files.test/zip.zip!/b'), observer);
  writer.writeZipEntry(zipOut, 'x', page.URLContent.fromURL('jar:https://files.test/nothing.zip!/b'), observer);
  const add = page.ZipWriter.prototype.add;
  page.ZipWriter.prototype.add = () => { throw new page.ZipException('refused entry'); };
  writer.writeZipEntry(zipOut, 'x', page.URLContent.fromURL('jar:https://files.test/zip.zip!/a'), observer);
  page.xhr.files.set('https://files.test/plain', Buffer.from('plain'));
  writer.writeZipEntry(zipOut, 'x', page.URLContent.fromURL('https://files.test/plain'), observer);
  await settle(page);
  page.ZipWriter.prototype.add = add;
  assert.equal(told.length, 4);
  assert.equal(told.filter((line) => line === 'refused entry').length, 2);
  assert.ok(told.some((line) => line.startsWith('No b entry in https://files.test/zip.zip')), told.join('|'));
  assert.ok(told.some((line) => /nothing\.zip|404/.test(line)), told.join('|'));
});

test('a request that cannot be made is told by contentError, not thrown (defect 713)', async () => {
  const page = newPage();
  const writer = new page.HomeZipWriter(1);
  const told = [];
  const open = page.XMLHttpRequest.prototype.open;
  page.XMLHttpRequest.prototype.open = () => { throw pageError(page, 'open refused'); };
  writer.writeZipEntry(new page.ZipWriter(), 'x', page.URLContent.fromURL('https://files.test/never'), { contentSaved: () => told.push('saved'), contentError: (status, error) => told.push(error) });
  page.XMLHttpRequest.prototype.open = open;
  assert.deepEqual(told, ['open refused']);
});

test('the entries of a zip are written under a directory, an empty zip or one that cannot be read is an error, and a refused entry is told once (JS:895-925, defect 714)', async () => {
  const page = newPage();
  const writer = new page.HomeZipWriter(1);
  const told = [];
  const observer = { contentSaved: (content) => told.push(['saved', content.getURL()]), contentError: (status, error) => told.push(['error', error]) };
  page.xhr.files.set('https://files.test/two.zip', zipOf([{ name: 'a', data: Buffer.from('a') }, { name: 'b', data: Buffer.from('b') }]));
  page.xhr.files.set('https://files.test/empty.zip', zipOf([]));
  const zipOut = new page.ZipWriter();
  writer.writeZipEntries(zipOut, 'dir', page.URLContent.fromURL('jar:https://files.test/two.zip!/a'), observer);
  writer.writeZipEntries(zipOut, 'dir', page.URLContent.fromURL('jar:https://files.test/empty.zip!/a'), observer);
  writer.writeZipEntries(zipOut, 'dir', page.URLContent.fromURL('jar:https://files.test/gone.zip!/a'), observer);
  await settle(page);
  assert.equal(told.filter((entry) => entry[0] === 'saved').length, 1);
  assert.equal(told.filter((entry) => entry[0] === 'error').length, 2);
  assert.ok(told.some((entry) => /^No entry of /.test(entry[1])), JSON.stringify(told));
  assert.deepEqual(namesOf(archiveOf(page, zipOut.toBytes(new Date()))).sort(), ['dir/a', 'dir/b']);
  // an entry the zip writer refuses, and one that is not served
  const add = page.ZipWriter.prototype.add;
  page.ZipWriter.prototype.add = () => { throw new page.ZipException('refused entry'); };
  told.length = 0;
  writer.writeZipEntries(new page.ZipWriter(), 'dir', page.URLContent.fromURL('jar:https://files.test/two.zip!/a'), observer);
  await settle(page);
  page.ZipWriter.prototype.add = add;
  assert.deepEqual(told, [['error', 'refused entry'], ['error', 'refused entry']]);
  // a zip whose entry cannot be handed to the writer
  const entries = page.ZipArchive.prototype.entries;
  page.ZipArchive.prototype.entries = () => [{ get name() { throw pageError(page, 'unreadable name'); } }];
  told.length = 0;
  writer.writeZipEntries(new page.ZipWriter(), 'dir', page.URLContent.fromURL('jar:https://files.test/two.zip!/a'), observer);
  await settle(page);
  page.ZipArchive.prototype.entries = entries;
  assert.deepEqual(told, [['error', 'unreadable name']]);
});

test('the entries of a directory of a home file are written under the name the content is saved as, or as they are named in the file (JS:870-895)', async () => {
  const page = newPage();
  const writer = new page.HomeZipWriter(1);
  const told = [];
  const observer = { contentSaved: () => told.push('saved'), contentError: (status, error) => told.push(error) };
  page.xhr.files.set('https://files.test/home.sh3d', zipOf([{ name: '1/a.obj', data: Buffer.from('a') }, { name: '1/b.mtl', data: Buffer.from('b') }, { name: '2/c', data: Buffer.from('c') }]));
  const inDirectory = new page.HomeURLContent('jar:https://files.test/home.sh3d!/1/a.obj');
  const named = new page.ZipWriter();
  writer.writeHomeZipEntries(named, '7', inDirectory, observer);
  const asIs = new page.ZipWriter();
  writer.writeHomeZipEntries(asIs, '', inDirectory, observer);
  const single = new page.ZipWriter();
  writer.writeHomeZipEntries(single, '8', new page.HomeURLContent('jar:https://files.test/home.sh3d!/2'), observer);
  await settle(page);
  assert.deepEqual(told, ['saved', 'saved', 'No 2 entry in https://files.test/home.sh3d']);
  assert.deepEqual(namesOf(archiveOf(page, named.toBytes(new Date()))).sort(), ['7/a.obj', '7/b.mtl']);
  assert.deepEqual(namesOf(archiveOf(page, asIs.toBytes(new Date()))).sort(), ['a.obj', 'b.mtl']);
});

test('the data of a zip comes in the type asked for, and an unknown type is an error (JS:818-836)', () => {
  const page = newPage();
  const writer = new page.HomeZipWriter(1);
  const zip = new page.ZipWriter();
  zip.add('big', Buffer.alloc(20000, 7), 0);
  const bytes = writer.generateZip(zip, 'uint8array');
  assert.ok(bytes.length > 20000);
  assert.equal(writer.generateZip(zip, 'arraybuffer').byteLength, bytes.length);
  assert.equal(writer.generateZip(zip, 'array').length, bytes.length);
  assert.equal(Buffer.from(writer.generateZip(zip, 'base64'), 'base64').length, bytes.length);
  assert.equal(writer.generateZip(zip, 'blob').size, bytes.length);
  assert.throws(() => writer.generateZip(zip, 'text'), /Unknown data type text/);
});

test('a content is told to the worker as plain data and comes back as the same kind of content (JS:703-709)', () => {
  const page = newPage();
  const blob = new page.Blob(['x']);
  const contents = [new page.BlobURLContent(blob), new page.HomeURLContent('jar:https://files.test/h.sh3d!/0'), new page.SimpleURLContent('jar:https://files.test/s.zip!/e'), page.URLContent.fromURL('https://files.test/p.png')];
  const records = contents.map((content) => page.HomeZipWriter.recordOf(content));
  assert.deepEqual(records.map((record) => Object.getPrototypeOf(record) === Object.prototype || record.constructor.name === 'Object'), [true, true, true, true]);
  assert.deepEqual(records.map((record) => record.kind), ['blob', 'home', 'simple', 'url']);
  assert.equal(records[0].blob, blob);
  const again = records.map((record) => page.HomeZipWriter.contentOf(record));
  assert.deepEqual(again.map((content) => content.constructor.name), ['BlobURLContent', 'HomeURLContent', 'SimpleURLContent', 'URLContent']);
  assert.deepEqual(again.slice(1).map((content) => content.getURL()), contents.slice(1).map((content) => content.getURL()));
  assert.equal(page.HomeZipWriter.messageOf(pageError(page, 'text')), 'text');
  assert.equal(page.HomeZipWriter.messageOf('plain'), 'plain');
});

// ---------------------------------------------------------------------------------------------------------------------------------
// The rest of the branches: what takes the place of a content, the places a cache is written, the contents a save leaves, the search of the contents

test('a content of the home file is replaced by the permanent content that holds its data: a zip of one entry, a directory of a zip, or the content itself (JS:321-362)', () => {
  const page = newPage();
  const recorder = new page.HomeRecorder();
  const replacement = (contentUrl, permanentUrl) => recorder.permanentReplacement(new page.HomeURLContent(contentUrl), new page.URLContent(permanentUrl)).getURL();
  assert.equal(replacement('jar:https://f.test/h.sh3d!/0', 'localstorage://u.extract'), 'jar:localstorage://u.extract!/data');
  assert.equal(replacement('jar:https://f.test/h.sh3d!/1/chair.obj', 'localstorage://u'), 'jar:localstorage://u!/chair.obj');
  assert.equal(replacement('jar:https://f.test/h.sh3d!/0', 'localstorage://u'), 'localstorage://u');
  assert.equal(replacement('jar:https://f.test/h.sh3d!/1/chair.obj', 'jar:localstorage://u!/chair.obj'), 'jar:localstorage://u!/chair.obj');
  assert.equal(recorder.permanentReplacement(new page.HomeURLContent('https://f.test/plain'), new page.URLContent('localstorage://u')).getURL(), 'localstorage://u');
});

test('a key the storage lists as null is skipped, and a list of a server asked with a query keeps the query (JS:171-212, JS:214-240)', async () => {
  const page = newPage();
  page.localStorage.setItem('cache-1', 'data:application/octet-stream;base64,AAEC');
  const key = page.localStorage.key.bind(page.localStorage);
  page.localStorage.key = (index) => (index === 0 ? null : key(index));
  assert.notEqual((await openHome(page, serveBytes(page), LOCAL_CACHE)).home, null);
  const server = newPage();
  server.Uuids.randomUUID = () => 'id';
  server.xhr.files.set('https://cache.test/list?kind=files&requestId=id', Buffer.from('[]'));
  const logged = warnings(server);
  assert.notEqual((await openHome(server, serveBytes(server), { listCacheResourcesURL: 'https://cache.test/list?kind=files', readCacheResourceURL: 'https://cache.test/%s' })).home, null);
  assert.deepEqual(logged, []);
});

test('the zip of an extracted content is written with the level of the place it goes to: none for the browser\'s storage, 5 for a server (JS:358-362)', async () => {
  for (const write of ['indexeddb://cache/files/content?name=%s', 'https://cache.test/put/%s']) {
    const page = newPage();
    warnings(page);
    serveObjectUrls(page);
    const levels = [];
    const ZipWriter = page.ZipWriter;
    const add = ZipWriter.prototype.add;
    ZipWriter.prototype.add = function (name, data, level) {
      levels.push(level);
      return add.call(this, name, data, level);
    };
    const bytes = await savedHomeBytes(page, 'a model, not an image');
    levels.length = 0;
    const { home } = await openHome(page, bytes, { listCacheResourcesURL: 'localstorage://nothing', readCacheResourceURL: 'localstorage://%s', writeCacheResourceURL: write });
    assert.notEqual(home, null);
    ZipWriter.prototype.add = add;
    assert.ok(levels.length > 0, write);
    assert.ok(levels.every((level) => level === (write.startsWith('indexeddb') ? 0 : 5)), `${write} ${levels}`);
  }
});

test('a content of the home file that cannot be put in a zip of one entry is told in the log and left (JS:490-500)', async () => {
  const page = newPage();
  const logged = warnings(page);
  serveObjectUrls(page);
  const bytes = await savedHomeBytes(page, 'a model, not an image');
  const add = page.ZipWriter.prototype.add;
  page.ZipWriter.prototype.add = function (name, data, level) {
    if (name === 'data') {
      throw new page.ZipException('refused data');
    }
    return add.call(this, name, data, level);
  };
  const { home, url } = await openHome(page, bytes, STORAGE_CACHE);
  page.ZipWriter.prototype.add = add;
  assert.equal(urlsOf(home)[0], `jar:${url}!/2`);
  assert.ok(logged.includes("Can't extract all home data: refused data"), logged.join('\n'));
});

test('a content that is not local is left out of a save that is not asked to include all content, and a digest that cannot be made ends the save with one error (JS:540-600)', async () => {
  const page = newPage();
  const remote = ['https://files.test/a', 'https://files.test/b'].map((url) => page.URLContent.fromURL(url));
  const local = blobContent(page, 'local');
  page.xhr.files.set(local.getURL(), Buffer.from('local'));
  const included = await saveContents(page, [local, remote[0], remote[1]], { includeAllContent: false });
  assert.equal(included[0], 'saved', String(included[2]));
  assert.deepEqual(namesOf(archiveOf(page, included[1])).sort(), ['0', 'Home.xml']);
  // nothing left to save: only the home
  const none = await writeHome(page, homeWith(page, [remote[0], remote[1], page.URLContent.fromURL('https://files.test/z')]), { writeDataType: 'uint8array', includeAllContent: false });
  assert.deepEqual([none[0], namesOf(archiveOf(page, none[1]))], ['saved', ['Home.xml']]);
  // no digest to make: two contents fail, the save tells one error
  const failing = ['https://files.test/c', 'https://files.test/d', 'https://files.test/e'].map((url) => page.URLContent.fromURL(url));
  failing.forEach((content) => page.xhr.failures.add(content.getURL()));
  const told = await writeHome(page, homeWith(page, failing), { writeDataType: 'uint8array' });
  assert.equal(told[0], 'error');
  assert.match(told[2], /^Error while requesting https:\/\/files.test\//);
  // an observer with no homeError is not called
  new page.HomeRecorder({ writeDataType: 'uint8array' }).writeHome(homeWith(page, failing), 'twice.sh3x', { homeSaved: () => assert.fail('saved') });
  await settle(page);
});

test('the search of the contents of an object finds those in arrays, those of an object with no constructor and each content once (JS:770-830)', () => {
  const page = newPage();
  const recorder = new page.HomeRecorder();
  const first = new page.URLContent('https://f.test/1');
  const same = new page.URLContent('https://f.test/1');
  const other = new page.URLContent('https://f.test/2');
  const bare = Object.create(null);
  bare.content = other;
  const holder = { list: [first, same, other], bare, transients: first };
  const found = [];
  recorder.searchContents(holder, [], found);
  assert.deepEqual(found.map((content) => content.getURL()), ['https://f.test/1', 'https://f.test/2']);
  // the contents an array holds are replaced where they are
  const replacement = new page.URLContent('https://f.test/replacement');
  const replaced = { list: [first, other] };
  recorder.searchContents(replaced, [], [], undefined, (content) => (content === first ? replacement : null));
  assert.deepEqual(replaced.list.map((content) => content.getURL()), ['https://f.test/replacement', 'https://f.test/2']);
  // an array that holds a content is searched as the root too
  const root = [first, other];
  recorder.searchContents(root, [], [], undefined, () => replacement);
  assert.deepEqual(root.map((content) => content.getURL()), ['https://f.test/replacement', 'https://f.test/replacement']);
});

test('the entries of a zip whose URL no content can give are told by contentError (JS:895-925)', async () => {
  const page = newPage();
  const writer = new page.HomeZipWriter(1);
  const told = [];
  writer.writeZipEntries(new page.ZipWriter(), 'dir', page.URLContent.fromURL('jar:localstorage://missing-zip!/a'), { contentSaved: () => told.push('saved'), contentError: (status, error) => told.push(error) });
  await settle(page);
  assert.equal(told.length, 1);
  assert.notEqual(told[0], 'saved');
  writer.writeZipEntry(new page.ZipWriter(), 'x', page.URLContent.fromURL('localstorage://missing-entry'), { contentSaved: () => told.push('saved'), contentError: (status, error) => told.push(error) });
  await settle(page);
  assert.equal(told.length, 2);
});

// ---------------------------------------------------------------------------------------------------------------------------------
// Fix round 1 (review I-2): each behaviour that differs from the base is a numbered defect

test('the entries of a server\'s list that are good are recorded whatever the bad ones around them are (JS:289-298, defect 716)', async () => {
  const page = newPage();
  page.Uuids.randomUUID = () => 'id';
  const digest = await digestOf(page, 'cached icon');
  page.xhr.files.set('https://cache.test/list?requestId=id', Buffer.from(JSON.stringify([null, { name: 'icon one.png', digest }, 7, { name: 'no digest' }])));
  const logged = warnings(page);
  const homes = await readCopies(page, SERVER_CACHE, 'cached icon', 1);
  assert.equal(homes[0].getFurniture()[0].getIcon().getURL(), 'https://cache.test/files/icon%20one.png');
  assert.equal(logged.length, 3);
});

test('a content whose URL the page rewrites is saved by the worker as it is without it: the base\'s worker looked its name up by the URL it was sent and skipped it (JS:703-709, JS:845-851, defect 718)', async () => {
  const names = [];
  for (const withWorker of [false, true]) {
    const page = workerPage();
    // the page's scripts are served over http: the https content is rewritten to the same server over http (URLContent.getURL)
    const content = page.URLContent.fromURL('https://127.0.0.1:8295/model.obj');
    assert.equal(content.getURL(), 'http://127.0.0.1:8295/model.obj');
    page.xhr.files.set(content.getURL(), Buffer.from('rewritten'));
    const contents = [content, blobContent(page, 'b'), blobContent(page, 'c')];
    contents.slice(1).forEach((other) => page.xhr.files.set(other.getURL(), Buffer.from('ok')));
    const told = await saveContents(page, contents, { includeAllContent: true, writeHomeWithWorker: withWorker });
    assert.equal(told[0], 'saved', String(told[2]));
    assert.equal(page.workers.created.length, withWorker ? 1 : 0);
    const archive = archiveOf(page, told[1]);
    names.push(Array.from(archive.entries(/.*/), (entry) => entry.name === 'Home.xml' ? entry.name : `${entry.name}=${entry.text()}`));
  }
  assert.equal(names[0].length, 4);
  assert.ok(names[0].some((line) => line.endsWith('=rewritten')));
  assert.deepEqual(names[1], names[0]);
});

test('a worker that fired an error is stopped and replaced by the next save, where the base kept it (JS:675-683, defect 719)', async () => {
  const page = workerPage();
  const good = fs.readFileSync(RECORDER_SCRIPT, 'utf8');
  page.workers.scripts.set(RECORDER_SCRIPT, 'throw new Error("boom");');
  const recorder = new page.HomeRecorder({ writeHomeWithWorker: true, writeDataType: 'uint8array' });
  const told = [];
  const observer = { homeSaved: () => told.push('saved'), homeError: (status, error) => told.push([status, error]) };
  recorder.writeHome(new page.Home(250), 'first.sh3x', observer);
  await settle(page, 20);
  assert.equal(told.length, 1);
  assert.equal(told[0][0], 'worker');
  page.workers.scripts.set(RECORDER_SCRIPT, good);
  recorder.writeHome(new page.Home(250), 'second.sh3x', observer);
  await settle(page, 20);
  assert.equal(told[1], 'saved');
  assert.equal(page.workers.created.length, 2, 'the second save started a worker of its own');
});

test('a home file with a content that is no entry of a zip is read and left as it is while the cache stores the contents, where the base threw or never answered (JS:464-500, defect 721, latent: a home file names only entries)', async () => {
  const page = newPage();
  const url = 'https://recorder.test/no-entry.sh3x';
  page.xhr.files.set('https://files.test/plain.png', PNG);
  const home = new page.Home(250);
  const piece = new page.HomePieceOfFurniture('piece-1', catalogPiece(page, { id: 'x#stool', name: 'Stool', width: 35, depth: 35, height: 65 }));
  piece.setIcon(new page.HomeURLContent('https://files.test/plain.png'));
  home.addPieceOfFurniture(piece);
  const logged = warnings(page);
  let opened = null;
  new page.HomeRecorder(STORAGE_CACHE).replaceOrExtractHomeContents(home, url, { homeLoaded: (loaded) => { opened = loaded; }, homeError: (error) => assert.fail(String(error)) });
  await settle(page, 30);
  assert.equal(opened, home);
  assert.equal(home.getFurniture()[0].getIcon().getURL(), 'https://files.test/plain.png');
  assert.deepEqual(logged, []);
});

test('the list of a server whose request fails does not keep a home from opening when the observer has no homeError, where the base waited for ever (JS:301-310, defect 722, latent: the page always passes homeError)', async () => {
  const page = newPage();
  page.Uuids.randomUUID = () => 'id';
  page.xhr.failures.add('https://cache.test/list?requestId=id');
  const logged = warnings(page);
  const opened = [];
  new page.HomeRecorder(SERVER_CACHE).readHome(serveHome(page), { homeLoaded: (home) => opened.push(home) });
  await settle(page, 30);
  assert.equal(opened.length, 1);
  assert.deepEqual(logged, ['Error while requesting https://cache.test/list']);
});

test('the blob url an extracted content was written from is revoked when the write is over, where the base kept it for the life of the page (JS:437-445, defect 723)', async () => {
  const page = newPage();
  serveObjectUrls(page);
  const bytes = await savedHomeBytes(page, 'a model, not an image');
  const made = new Set();
  const revoked = new Set();
  const urls = page.URL;
  page.URL = { createObjectURL: (blob) => { const made1 = urls.createObjectURL(blob); made.add(made1); return made1; }, revokeObjectURL: (blobUrl) => { revoked.add(blobUrl); urls.revokeObjectURL(blobUrl); } };
  const { home } = await openHome(page, bytes, STORAGE_CACHE);
  assert.notEqual(home, null);
  assert.ok(made.size > 0);
  assert.deepEqual([...made].filter((blobUrl) => !revoked.has(blobUrl)), []);
});

test('a save with several contents that cannot be fetched tells homeError once (JS:805-815, defect 714)', async () => {
  const page = newPage();
  const counted = [];
  const failing = ['p', 'q'].map((name) => {
    page.xhr.failures.add(`https://files.test/${name}.png`);
    return page.URLContent.fromURL(`https://files.test/${name}.png`);
  });
  const contents = [...failing, blobContent(page, 'd')];
  page.xhr.files.set(contents[2].getURL(), Buffer.from('d'));
  contents.forEach((content, index) => page.ContentDigestManager.getInstance().setContentDigest(content, `many-${index}`));
  new page.HomeRecorder({ writeDataType: 'uint8array', includeAllContent: true }).writeHome(homeWith(page, contents), 'many.sh3x', { homeSaved: () => counted.push('saved'), homeError: () => counted.push('error') });
  await settle(page);
  assert.deepEqual(counted, ['error']);
});

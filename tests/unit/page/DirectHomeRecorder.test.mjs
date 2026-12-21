// DirectHomeRecorder (sh3djs/src/DirectHomeRecorder.ts, the logic project: page-code wave, plan 4, Task 7). It is page code with no Java original (HomeFileRecorder.java writes
// a file, not a server), so the reference is the JavaScript at the base (711f481), kept as the class BaseDirectHomeRecorder (tests/unit/fixtures/BaseDirectHomeRecorder.js, cited
// DHR:<line> of the original file), played on the harness's stubs (tests/unit/support/browser-stubs.mjs: the asynchronous XMLHttpRequest, IndexedDB, localStorage and Blob).
//  - the round trips: a home saved, listed, read and deleted by the base and by the new class, on a server, in localStorage and in IndexedDB, leaves the same requests, bodies and
//    stored items (saved homes stay compatible);
//  - the subclassing the page does (SweetHome3DJSApplication.js, AutoRecoveryRecorder: `HomeRecorder.call(this, ...)` and `Object.create(DirectHomeRecorder.prototype)`);
//  - the defects 724 to 736 (docs/FORK.md): each test fails on the base class. `DHR_BASE=1 node --test tests/unit/page/DirectHomeRecorder.test.mjs` runs the defect tests against
//    BaseDirectHomeRecorder, which is how that was measured.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { loadCore } from '../support/core.mjs';
import { zipOf } from '../support/zip-builder.mjs';
import { catalogPiece } from '../core/golden/homes.mjs';
import { STUBS, FROZEN_TIME, serveObjectUrls } from '../support/home-recorder-archives.mjs';

const FIXTURE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'fixtures', 'BaseDirectHomeRecorder.js');
const UNDER_TEST = process.env.DHR_BASE === '1' ? 'BaseDirectHomeRecorder' : 'DirectHomeRecorder';
const SERVER = 'https://s.test/';
const HOME_XML = Buffer.from('<?xml version="1.0"?><home version="7400" name="a home"/>');

/** A page with the stubs (the clock frozen), the base class and the object URLs a browser serves. */
function newPage() {
  const page = loadCore({ stubs: STUBS });
  page.Locales.setDefault('en');
  page.clock.now = FROZEN_TIME;
  serveObjectUrls(page);
  vm.runInContext(fs.readFileSync(FIXTURE, 'utf8'), page, { filename: FIXTURE });
  // a request is answered from the file named by the start of its URL (the id of a request is random)
  class Files extends Map {
    get(url) {
      const exact = super.get(url);
      if (exact !== undefined) {
        return exact;
      }
      for (const [key, bytes] of this) {
        if (String(url).startsWith(key)) {
          return bytes;
        }
      }
      return undefined;
    }
  }
  page.xhr.files = new Files(page.xhr.files);
  return page;
}

/** Lets the pending promises settle and answers the requests of the stubs, `rounds` times. */
async function settle(page, rounds = 16) {
  for (let round = 0; round < rounds; round++) {
    await new Promise((resolve) => setImmediate(resolve));
    page.xhr.flush();
    page.indexedDB.flush();
  }
}

const blobOf = (page, text, type = 'text/plain') => new page.BlobURLContent(new page.Blob([text], { type }));

/** A home with one piece whose icon, plan icon and model are the given contents. */
function homeWith(page, contents, name = 'a home') {
  const home = new page.Home(250);
  const piece = new page.HomePieceOfFurniture('piece-1', catalogPiece(page, { id: 'x#stool', name: 'Stool', width: 35, depth: 35, height: 65 }));
  piece.setIcon(contents[0]);
  piece.setPlanIcon(contents[1]);
  piece.setModel(contents[2]);
  home.addPieceOfFurniture(piece);
  home.setName(name);
  return home;
}

/** Puts the records in the object store of the page's IndexedDB. */
function seed(page, location, records) {
  for (const record of records) {
    page.IndexedDBStore.put(location, () => record, { done: () => {}, error: (status, message) => assert.fail(message) });
    page.indexedDB.flush();
  }
}

const idbContent = (page, name, database = 'src', store = 'files') => new page.IndexedDBURLContent(`indexeddb://${database}/${store}/content?name=${name}`);

/** What an observer of a recorder is told, as plain data (a home as its name, a blob as its text). */
function recording() {
  const calls = [];
  return {
    calls,
    observer: {
      homeSaved: (home, ...rest) => calls.push(['saved', home.getName(), rest.length]),
      homeError: (status, error) => calls.push(['error', status, error]),
      availableHomes: (homes) => calls.push(['homes', homes]),
      homesError: (status, error) => calls.push(['homesError', status, error]),
      homeDeleted: (name) => calls.push(['deleted', name]),
      homeLoaded: (home) => calls.push(['loaded', home.getName()]),
    },
  };
}

const plainOf = (value) => JSON.parse(JSON.stringify(value));
/** A trace as plain data, with the object URLs (which Node makes at random) numbered in the order they come. */
function stable(value) {
  const urls = [];
  return JSON.parse(JSON.stringify(value).replace(/blob:nodedata:[0-9a-f-]+/g, (url) => {
    if (!urls.includes(url)) {
      urls.push(url);
    }
    return `blob:#${urls.indexOf(url)}`;
  }));
}
const textOf = async (body) => (typeof body === 'string' ? body : Buffer.from(await body.arrayBuffer()).toString('utf8'));
const sha = async (body) => createHash('sha1').update(body instanceof Uint8Array ? body : Buffer.from(await body.arrayBuffer())).digest('hex');

/** The requests the stub made, with the digest of each body. */
async function requestsOf(page) {
  const requests = [];
  for (const request of page.xhr.created) {
    requests.push([request.method, request.url, request.body === undefined || request.body === null ? null : await sha(request.body)]);
  }
  return requests;
}

/** What the page stored: localStorage, and each record of each object store (a blob as its digest). */
async function storesOf(page) {
  const stored = { localStorage: Object.fromEntries(Object.keys(page.localStorage).sort().map((key) => [key, page.localStorage.getItem(key)])), indexedDB: {} };
  for (const [name, database] of page.indexedDB.databases) {
    for (const [store, { records }] of database.stores) {
      const entries = {};
      for (const [key, record] of records) {
        entries[key] = Object.fromEntries(await Promise.all(Object.entries(record).map(async ([field, value]) => [field, value instanceof page.Blob ? await sha(value) : value])));
      }
      stored.indexedDB[`${name}/${store}`] = entries;
    }
  }
  return stored;
}

// ---------------------------------------------------------------------------------------------------------------------------------
// The round trips: the base and the new class leave the same traces

const IDB_BASE = 'indexeddb://Rec/Recovery';
const SCENARIOS = {
  server: {
    configuration: {
      readHomeURL: `${SERVER}read?name=%s`, writeHomeURL: `${SERVER}write?name=%s`, writeResourceURL: `${SERVER}res?name=%s`,
      readResourceURL: `${SERVER}readres?name=%s`, listHomesURL: `${SERVER}list`, deleteHomeURL: `${SERVER}delete?name=%s`,
    },
    prepare: (page) => {
      page.xhr.files.set(`${SERVER}list`, Buffer.from(JSON.stringify(['house', 'other home'])));
      page.xhr.files.set(`${SERVER}read`, zipOf([{ name: 'Home.xml', data: HOME_XML }]));
      page.xhr.files.set(`${SERVER}delete`, Buffer.from(''));
    },
  },
  localStorage: {
    configuration: { writeHomeURL: 'localstorage://%s', listHomesURL: 'localstorage://^(h.*)', deleteHomeURL: 'localstorage://%s' },
    prepare: (page) => page.localStorage.setItem('old.sh3x', 'data:text/plain;base64,AA=='),
  },
  indexedDB: {
    configuration: {
      writeHomeURL: `${IDB_BASE}?keyPathField=name&contentField=content&dateField=date&name=%s.recovered`,
      writeResourceURL: `${IDB_BASE}?keyPathField=name&contentField=content&dateField=date&name=%s`,
      readResourceURL: `${IDB_BASE}/content?name=%s`, listHomesURL: `${IDB_BASE}?name=(.*).recovered`, deleteHomeURL: `${IDB_BASE}?name=%s.recovered`,
    },
    prepare: () => {},
  },
};

/** Saves, lists, deletes and (on a server) reads a home with the class, and returns everything the page did. */
async function runScenario(className, scenario) {
  const page = newPage();
  scenario.prepare(page);
  const recorder = new page[className](scenario.configuration);
  const { calls, observer } = recording();
  const contents = [blobOf(page, 'an icon', 'image/png'), blobOf(page, 'a plan icon', 'image/jpeg'), blobOf(page, 'a model')];
  recorder.writeHome(homeWith(page, contents, 'house'), 'house', observer);
  await settle(page);
  recorder.getAvailableHomes(observer);
  await settle(page);
  if (scenario.configuration.readHomeURL !== undefined) {
    recorder.readHome('house', observer);
    await settle(page);
  }
  recorder.deleteHome('house', observer);
  await settle(page);
  recorder.getAvailableHomes(observer);
  await settle(page);
  return stable({ calls, requests: await requestsOf(page), stored: await storesOf(page) });
}

for (const [name, scenario] of Object.entries(SCENARIOS)) {
  test(`a home saved, listed, read and deleted ${name === 'server' ? 'on a server' : 'in ' + name} leaves what the base left: the same requests, bodies and stored items (DHR:66-523)`, async () => {
    const base = await runScenario('BaseDirectHomeRecorder', scenario);
    const now = await runScenario('DirectHomeRecorder', scenario);
    // the base told homeSaved the home alone (defect 734: the data of the zip comes second)
    base.calls.forEach((call) => call[0] === 'saved' && (call[2] = 1));
    now.calls.forEach((call) => call[0] === 'saved' && (call[2] = 1));
    assert.deepEqual(now, base);
    assert.ok(now.calls.some((call) => call[0] === 'saved'), JSON.stringify(now.calls));
  });
}

test('the three scenarios do what a server, a storage and a database are expected to: the contents are written under their names, the home last, then listed and deleted (DHR:66-160, :279-523)', async () => {
  const server = await runScenario('DirectHomeRecorder', SCENARIOS.server);
  const methods = server.requests.map(([method, url]) => `${method} ${url.replace(/[?&](requestId|editionId)=.*/, '').replace(/name=[0-9a-f-]+\./, 'name=<uuid>.')}`);
  assert.deepEqual(methods, [
    `POST ${SERVER}res?name=<uuid>.dat`, `POST ${SERVER}res?name=<uuid>.jpg`, `POST ${SERVER}res?name=<uuid>.png`,
    `POST ${SERVER}write?name=house`, `GET ${SERVER}list`, `GET ${SERVER}read?name=house`, `GET ${SERVER}delete?name=house`, `GET ${SERVER}list`,
  ]);
  assert.deepEqual(server.calls, [['saved', 'house', 1], ['homes', ['house', 'other home']], ['loaded', 'a home'], ['deleted', 'house'], ['homes', ['house', 'other home']]]);

  const local = await runScenario('DirectHomeRecorder', SCENARIOS.localStorage);
  assert.deepEqual(Object.keys(local.stored.localStorage), ['old.sh3x']);
  assert.deepEqual(local.calls, [['saved', 'house', 1], ['homes', ['house']], ['deleted', 'house'], ['homes', []]]);

  const database = await runScenario('DirectHomeRecorder', SCENARIOS.indexedDB);
  assert.deepEqual(database.calls, [['saved', 'house', 1], ['homes', ['house']], ['deleted', 'house'], ['homes', []]]);
  assert.equal(Object.keys(database.stored.indexedDB['Rec/Recovery']).length, 3, 'the three contents and not the home are left');
});

// ---------------------------------------------------------------------------------------------------------------------------------
// The page's subclassing (SweetHome3DJSApplication.js:700-720, :917-925)

test('AutoRecoveryRecorder, built as the page builds it, keeps working: HomeRecorder.call and Object.create(DirectHomeRecorder.prototype), with its own XML handler (SweetHome3DJSApplication.js:703-716)', async () => {
  const page = newPage();
  const recorder = vm.runInContext(`(function() {
    function AutoRecoveryRecorder() {
      HomeRecorder.call(this, {
        readHomeURL: "${IDB_BASE}/content?name=%s.recovered",
        writeHomeURL: "${IDB_BASE}?keyPathField=name&contentField=content&dateField=date&name=%s.recovered",
        readResourceURL: "${IDB_BASE}/content?name=%s",
        writeResourceURL: "${IDB_BASE}?keyPathField=name&contentField=content&dateField=date&name=%s",
        listHomesURL: "${IDB_BASE}?name=(.*).recovered",
        deleteHomeURL: "${IDB_BASE}?name=%s.recovered",
        writeHomeWithWorker: false
      });
    }
    AutoRecoveryRecorder.prototype = Object.create(DirectHomeRecorder.prototype);
    AutoRecoveryRecorder.prototype.constructor = DirectHomeRecorder;
    AutoRecoveryRecorder.prototype.getHomeXMLHandler = function() { return new HomeXMLHandler(); };
    AutoRecoveryRecorder.prototype.getHomeXMLExporter = function() { return new HomeXMLExporter(); };
    return new AutoRecoveryRecorder();
  })()`, page);
  assert.ok(recorder instanceof page.DirectHomeRecorder && recorder instanceof page.HomeRecorder);
  for (const method of ['readHome', 'writeHome', 'getAvailableHomes', 'deleteHome']) {
    assert.equal(recorder[method], page.DirectHomeRecorder.prototype[method], method);
  }
  const { calls, observer } = recording();
  recorder.writeHome(homeWith(page, [blobOf(page, 'a'), blobOf(page, 'b'), blobOf(page, 'c')], 'recovered'), 'recovered', observer);
  await settle(page);
  recorder.getAvailableHomes(observer);
  await settle(page);
  // the recovery read: the home is read from the database with an edition id, by the page's own XML handler
  recorder.readHome('recovered', observer);
  await settle(page);
  recorder.deleteHome('recovered', observer);
  await settle(page);
  assert.deepEqual(plainOf(calls), [['saved', 'recovered', 1], ['homes', ['recovered']], ['loaded', 'recovered'], ['deleted', 'recovered']]);
});

test('the recorder that cleans the recovery store, new DirectHomeRecorder({ listHomesURL, deleteHomeURL }), lists and deletes everything in it (SweetHome3DJSApplication.js:917-925)', async () => {
  const page = newPage();
  seed(page, { databaseName: 'Rec', objectStore: 'Recovery', keyPathField: 'name' }, [{ name: 'a.recovered' }, { name: 'data-1' }, { name: 'data-2' }]);
  const recorder = new page.DirectHomeRecorder({ listHomesURL: `${IDB_BASE}?name=.*`, deleteHomeURL: `${IDB_BASE}?name=%s` });
  const names = [];
  recorder.getAvailableHomes({ availableHomes: (homes) => names.push(...homes) });
  await settle(page);
  assert.deepEqual(names, ['a.recovered', 'data-1', 'data-2']);
  for (const name of names) {
    recorder.deleteHome(name, { homeDeleted: () => {} });
  }
  await settle(page);
  assert.equal(page.indexedDB.databases.get('Rec').stores.get('Recovery').records.size, 0);
});

test('a recorder with no configuration lists and deletes nothing, and a save with nothing to write to says so (DHR:280, :421)', () => {
  const page = newPage();
  const recorder = new page.DirectHomeRecorder();
  assert.deepEqual(plainOf(recorder.configuration), {});
  assert.equal(recorder.getAvailableHomes({ availableHomes: () => assert.fail('nothing to list') }), null);
  assert.equal(recorder.deleteHome('a', { homeDeleted: () => assert.fail('nothing to delete') }), null);
});


// ---------------------------------------------------------------------------------------------------------------------------------
// The defects 724 to 734

const SERVER_WRITE = { writeHomeURL: `${SERVER}write?name=%s`, writeResourceURL: `${SERVER}res?name=%s`, readResourceURL: `${SERVER}readres?name=%s` };
const recorderOf = (page, configuration) => new page[UNDER_TEST](configuration);
/** The POSTs of the stub whose URL starts with `prefix`, the text of each body. */
const postsTo = async (page, prefix) => Promise.all(page.xhr.created.filter((r) => r.method === 'POST' && r.url.startsWith(prefix)).map((r) => textOf(r.body)));

test('the resources of a home that are in IndexedDB are written each as itself, where the base wrote the first one as many times as there are resources: the contents are read later than the loop (DHR:180-248, defect 724)', async () => {
  const page = newPage();
  seed(page, { databaseName: 'src', objectStore: 'files', keyPathField: 'name' },
    ['a', 'b', 'c'].map((name) => ({ name, content: new page.Blob([`text ${name}`], { type: 'text/plain' }) })));
  const { calls, observer } = recording();
  recorderOf(page, SERVER_WRITE).writeHome(homeWith(page, ['a', 'b', 'c'].map((name) => idbContent(page, name))), 'house', observer);
  await settle(page);
  assert.deepEqual((await postsTo(page, `${SERVER}res`)).sort(), ['text a', 'text b', 'text c']);
  assert.deepEqual(plainOf(calls).map((call) => call[0]), ['saved']);
});

test('a save whose resources cannot be written tells homeError once, where the base told it for each resource: the first error ends the save (DHR:139-144, :245-247, defect 725)', async () => {
  const page = newPage();
  page.xhr.failures = { has: (url) => url.startsWith(`${SERVER}res`) };
  const { calls, observer } = recording();
  recorderOf(page, SERVER_WRITE).writeHome(homeWith(page, [blobOf(page, 'a'), blobOf(page, 'b'), blobOf(page, 'c')]), 'house', observer);
  await settle(page);
  assert.deepEqual(plainOf(calls), [['error', 0, "Can't post " + page.xhr.created[0].url]]);
  assert.equal(page.xhr.created.filter((r) => r.url.startsWith(`${SERVER}res`)).length, 3, 'every resource was tried');
});

test('an empty URL of the configuration is a URL that is not given, as the cache URLs of HomeRecorder are: nothing is requested at "" (DHR:49, :147-148, :280, :421, defect 726)', async () => {
  const page = newPage();
  const recorder = recorderOf(page, { readHomeURL: '', writeHomeURL: '', writeResourceURL: '', readResourceURL: '', listHomesURL: '', deleteHomeURL: '' });
  assert.equal(recorder.getAvailableHomes({ availableHomes: () => {} }), null);
  assert.equal(recorder.deleteHome('a', { homeDeleted: () => {} }), null);
  page.xhr.files.set(`${SERVER}a.sh3x`, zipOf([{ name: 'Home.xml', data: HOME_XML }]));
  const { calls, observer } = recording();
  recorder.readHome(`${SERVER}a.sh3x`, observer);
  await settle(page);
  assert.deepEqual(plainOf(calls), [['loaded', 'a home']]);
  assert.deepEqual(page.xhr.created.map((r) => r.url), [`${SERVER}a.sh3x`]);
});

test('a server whose list is not a JSON array of names is told by homesError, where the base threw in the request\'s listener (DHR:393, defect 727)', async () => {
  for (const answer of ['not json', '{"a": 1}', '[1, 2]']) {
    const page = newPage();
    page.xhr.files.set(`${SERVER}list`, Buffer.from(answer));
    const { calls, observer } = recording();
    recorderOf(page, { listHomesURL: `${SERVER}list` }).getAvailableHomes(observer);
    await settle(page);
    assert.equal(calls.length, 1, answer);
    assert.equal(calls[0][0], 'homesError', answer);
    assert.equal(typeof calls[0][2], 'string', answer);
  }
});

test('a request that fails is told with a text, "Can\'t get <url>", where the base told the Event: the application logs it (DHR:399-403, :510-516, SweetHome3DJSApplication.js:351, :362, defect 728)', async () => {
  const page = newPage();
  page.xhr.failures = { has: () => true };
  const { calls, observer } = recording();
  const recorder = recorderOf(page, { listHomesURL: `${SERVER}list`, deleteHomeURL: `${SERVER}delete?name=%s` });
  recorder.getAvailableHomes(observer);
  recorder.deleteHome('a', observer);
  await settle(page);
  assert.deepEqual(plainOf(calls).map(([kind, status, text]) => [kind, status, typeof text === 'string' && text.startsWith("Can't get " + SERVER)]), [['homesError', 0, true], ['error', 0, true]]);
});

test('a list or delete URL that cannot be read is told by homesError or homeError, where the base threw to the caller: a bad regular expression, a key that is not well encoded (DHR:285, :306, :426, :440, defect 729)', () => {
  const page = newPage();
  for (const [listHomesURL, deleteHomeURL] of [['localstorage://(', 'localstorage://%E0%A4'], [`${IDB_BASE}?name=(`, `${IDB_BASE}?name=%E0%A4`]]) {
    const { calls, observer } = recording();
    const recorder = recorderOf(page, { listHomesURL, deleteHomeURL });
    recorder.getAvailableHomes(observer);
    recorder.deleteHome('a', observer);
    assert.deepEqual(plainOf(calls).map((call) => [call[0], typeof call[2]]), [['homesError', 'string'], ['error', 'string']], listHomesURL);
  }
  assert.equal(page.indexedDB.databases.size, 0);
});

test('an indexeddb:// URL with no object store or no query is told as an error and opens no database, where the base opened one named by the pieces of the failed parse (DHR:297-306, :432-440, defect 730)', async () => {
  const page = newPage();
  const { calls, observer } = recording();
  const recorder = recorderOf(page, { listHomesURL: 'indexeddb://db', deleteHomeURL: 'indexeddb://db/store' });
  recorder.getAvailableHomes(observer);
  recorder.deleteHome('a', observer);
  await settle(page);
  assert.deepEqual(plainOf(calls), [['homesError', 1, 'indexeddb://db not an indexedDB url'], ['error', 1, 'indexeddb://db/store not an indexedDB url']]);
  assert.equal(page.indexedDB.databases.size, 0);
});

test('the homes of an object store whose keys are numbers are listed as their texts, where the base called match on a number in the request\'s listener (DHR:338, defect 731)', async () => {
  const page = newPage();
  seed(page, { databaseName: 'db', objectStore: 'numbers', keyPathField: 'id' }, [{ id: 7 }, { id: 12 }]);
  const { calls, observer } = recording();
  recorderOf(page, { listHomesURL: 'indexeddb://db/numbers?id=(.*)' }).getAvailableHomes(observer);
  await settle(page);
  assert.deepEqual(plainOf(calls), [['homes', ['7', '12']]]);
});

test('a resource whose URL is __proto__ is written like any other, where the base found Object.prototype saved at it (DHR:173, :200-203, defect 732)', async () => {
  const page = newPage();
  const content = blobOf(page, 'a');
  content.getURL = () => '__proto__';
  const { calls, observer } = recording();
  recorderOf(page, SERVER_WRITE).writeHome(homeWith(page, [content, blobOf(page, 'b'), blobOf(page, 'c')]), 'house', observer);
  await settle(page);
  assert.deepEqual((await postsTo(page, `${SERVER}res`)).sort(), ['a', 'b', 'c']);
  assert.deepEqual(plainOf(calls).map((call) => call[0]), ['saved']);
});

test('a recorder with no writeHomeURL tells homeError at once and writes nothing, where the base wrote the resources then threw a TypeError in a callback (DHR:112, defect 733)', async () => {
  for (const writeHomeURL of [undefined, '']) {
    const page = newPage();
    const { calls, observer } = recording();
    const operation = recorderOf(page, { writeHomeURL, writeResourceURL: SERVER_WRITE.writeResourceURL, readResourceURL: SERVER_WRITE.readResourceURL })
      .writeHome(homeWith(page, [blobOf(page, 'a'), blobOf(page, 'b'), blobOf(page, 'c')]), 'house', observer);
    await settle(page);
    assert.deepEqual(plainOf(calls), [['error', 1, 'No writeHomeURL in the configuration']]);
    assert.equal(page.xhr.created.length, 0);
    operation.abort();
  }
});

test('writeHome tells homeSaved the saved home and the data of its zip, as HomeRecorder.writeHome does, where the base told the home alone (DHR:116-118, defect 734)', async () => {
  const page = newPage();
  const told = [];
  recorderOf(page, { writeHomeURL: `${SERVER}write?name=%s` }).writeHome(homeWith(page, [blobOf(page, 'a'), blobOf(page, 'b'), blobOf(page, 'c')]), 'house',
    { homeSaved: (home, ...rest) => told.push([home.getName(), rest.length, rest[0] instanceof page.Blob]) });
  await settle(page);
  assert.deepEqual(told, [['a home', 1, true]]);
});

// ---------------------------------------------------------------------------------------------------------------------------------
// Which resources a save writes, and the names it gives the others: the base and the new class agree (DHR:66-271)

const DST = 'indexeddb://dst/files';
const IDB_WRITE = { writeHomeURL: `${DST}?keyPathField=name&contentField=content&name=%s.h`, writeResourceURL: `${DST}?keyPathField=name&contentField=content&name=%s`, readResourceURL: `${DST}/content?name=%s` };
const LS_WRITE = { writeHomeURL: 'localstorage://%s.h', writeResourceURL: 'localstorage://r-%s', readResourceURL: 'localstorage://r-%s' };
const dataUrl = (text) => `data:text/plain;base64,${Buffer.from(text).toString('base64')}`;
/** A content of local storage holding `text` */
function lsContent(page, key, text) {
  page.localStorage.setItem(key, dataUrl(text));
  return new page.LocalStorageURLContent(`localstorage://${key}`);
}
const seedFiles = (page, store, names) => seed(page, { databaseName: 'src', objectStore: store, keyPathField: 'name' },
  names.map((name) => ({ name, content: new page.Blob([`text ${name}`], { type: 'text/plain' }) })));
/** A content of IndexedDB whose record is `text <name>` */
function idbStored(page, name, store = 'files') {
  seedFiles(page, store, [name]);
  return idbContent(page, name, 'src', store);
}
const jarOf = (page, blob, entry) => new page.SimpleURLContent(`jar:${blob.getURL()}!/${entry}`);

/** The cases: the configuration, and the contents of the home (the three of its piece) made in the page. */
const WRITE_CASES = {
  'a local storage content is written to a server, and left where it is when the resources go to local storage': [
    [SERVER_WRITE, (page) => [lsContent(page, 'a', 'text a'), blobOf(page, 'b'), blobOf(page, 'c')]],
    [LS_WRITE, (page) => [lsContent(page, 'a', 'text a'), blobOf(page, 'b'), lsContent(page, 'c', 'text c')]],
  ],
  'an IndexedDB content is written to a server, and left where it is when the resources go to IndexedDB': [
    [SERVER_WRITE, (page) => [idbStored(page, 'a'), blobOf(page, 'b'), blobOf(page, 'c')]],
    [IDB_WRITE, (page) => [idbStored(page, 'a'), idbStored(page, 'b'), blobOf(page, 'c')]],
  ],
  'an IndexedDB content of the recovery store is written again to another store, and left in its own': [
    [IDB_WRITE, (page) => [idbStored(page, 'a', 'Recovery'), blobOf(page, 'b'), blobOf(page, 'c')]],
    [{ ...IDB_WRITE, writeResourceURL: 'indexeddb://dst/Recovery?keyPathField=name&contentField=content&name=%s', readResourceURL: 'indexeddb://dst/Recovery/content?name=%s' },
      (page) => [idbStored(page, 'a', 'Recovery'), idbStored(page, 'b', 'Recovery'), idbStored(page, 'c')]],
    [{ ...IDB_WRITE, autoRecoveryObjectstore: 'Other' }, (page) => [idbStored(page, 'a', 'Other'), blobOf(page, 'b'), blobOf(page, 'c')]],
  ],
  'a content saved already is not written again unless its copy is in a place the resources are not written to': [
    [SERVER_WRITE, (page) => {
      const saved = blobOf(page, 'a');
      saved.setSavedContent(page.URLContent.fromURL(`${SERVER}readres?name=old.dat`));
      const local = lsContent(page, 'b', 'text b');
      local.setSavedContent(page.URLContent.fromURL('localstorage://r-b'));
      const inDatabase = blobOf(page, 'c');
      inDatabase.setSavedContent(page.URLContent.fromURL('indexeddb://dst/files/content?name=c'));
      return [saved, local, inDatabase];
    }],
    [LS_WRITE, (page) => {
      const local = blobOf(page, 'a');
      local.setSavedContent(page.URLContent.fromURL('localstorage://r-a'));
      const inDatabase = blobOf(page, 'b');
      inDatabase.setSavedContent(page.URLContent.fromURL('indexeddb://dst/files/content?name=b'));
      return [local, inDatabase, blobOf(page, 'c')];
    }],
    [IDB_WRITE, (page) => {
      const kept = blobOf(page, 'a');
      kept.setSavedContent(page.URLContent.fromURL('indexeddb://dst/files/content?name=a'));
      const recovered = blobOf(page, 'b');
      recovered.setSavedContent(page.URLContent.fromURL('indexeddb://dst/Recovery/content?name=b'));
      return [kept, recovered, blobOf(page, 'c')];
    }],
    [{ ...IDB_WRITE, writeResourceURL: 'indexeddb://dst/Recovery?keyPathField=name&contentField=content&name=%s' }, (page) => {
      const recovered = blobOf(page, 'a');
      recovered.setSavedContent(page.URLContent.fromURL('indexeddb://dst/Recovery/content?name=a'));
      return [recovered, blobOf(page, 'b'), blobOf(page, 'c')];
    }],
  ],
  'the entries of a local content are each written and named as entries of its copy, and a content of a home file is named by its number': [
    [SERVER_WRITE, (page) => {
      const archive = page.BlobURLContent.fromBlob(new page.Blob([zipOf([{ name: 'plan.png', data: Buffer.from('plan') }, { name: 'models/model.obj', data: Buffer.from('model') }])], { type: 'application/zip' }));
      return [jarOf(page, archive, 'plan.png'), jarOf(page, archive, 'models/model.obj'), blobOf(page, 'c')];
    }],
    // one content object reached by two properties is written once (DHR:65-72: the base collects each content once)
    [SERVER_WRITE, (page) => {
      const shared = blobOf(page, 'shared');
      return [shared, shared, blobOf(page, 'c')];
    }],
    // the base keeps the first local content of a URL: a simple content of the same URL does not hide the blob (DHR:69-72), and two local contents of one URL are written once
    [SERVER_WRITE, (page) => {
      const blob = blobOf(page, 'shared');
      return [new page.SimpleURLContent(blob.getURL()), blob, blobOf(page, 'c')];
    }],
    [SERVER_WRITE, (page) => {
      const first = lsContent(page, 'a', 'text a');
      return [first, new page.LocalStorageURLContent('localstorage://a'), blobOf(page, 'c')];
    }],
    // two entries of one blob saved while the copies are read from local storage: the second reuses the copy of the first (DHR:219-223)
    [{ ...SERVER_WRITE, readResourceURL: 'localstorage://r-%s' }, (page) => {
      const archive = page.BlobURLContent.fromBlob(new page.Blob([zipOf([{ name: 'plan.png', data: Buffer.from('plan') }, { name: 'model.obj', data: Buffer.from('model') }])], { type: 'application/zip' }));
      return [jarOf(page, archive, 'plan.png'), jarOf(page, archive, 'model.obj'), blobOf(page, 'c')];
    }],
    [SERVER_WRITE, (page) => {
      page.xhr.files.set(`${SERVER}old.sh3x`, zipOf([{ name: '5', data: Buffer.from('icon') }, { name: '6/model.obj', data: Buffer.from('model') }]));
      return [new page.HomeURLContent(`jar:${SERVER}old.sh3x!/5`), new page.HomeURLContent(`jar:${SERVER}old.sh3x!/6/model.obj`), blobOf(page, 'c')];
    }],
  ],
};

/** What a save of a home with the case's contents does with the class. */
async function runWrite(className, [configuration, build]) {
  const page = newPage();
  const { calls, observer } = recording();
  new page[className](configuration).writeHome(homeWith(page, build(page), 'house'), 'house', observer);
  await settle(page);
  return stable({ calls, requests: await requestsOf(page), stored: await storesOf(page) });
}

for (const [name, cases] of Object.entries(WRITE_CASES)) {
  test(`${name}: what the base wrote, in the same order, with the same names (DHR:66-271)`, async () => {
    for (const [index, writeCase] of cases.entries()) {
      const base = await runWrite('BaseDirectHomeRecorder', writeCase);
      const now = await runWrite('DirectHomeRecorder', writeCase);
      base.calls.forEach((call) => call[0] === 'saved' && (call[2] = 1));
      now.calls.forEach((call) => call[0] === 'saved' && (call[2] = 1));
      assert.deepEqual(now, base, `case ${index}`);
      assert.ok(now.calls.some((call) => call[0] === 'saved'), `case ${index}: ${JSON.stringify(now.calls)}`);
    }
  });
}

test('the resources are written where they are left unwritten: counted by the requests and records of each case (DHR:185-192, :250-258)', async () => {
  const written = async (name, index) => {
    const result = await runWrite('DirectHomeRecorder', WRITE_CASES[name][index]);
    return [result.requests.filter(([method, url]) => method === 'POST' && url.startsWith(`${SERVER}res`)).length,
      Object.entries(result.stored.indexedDB).filter(([store]) => store.startsWith('dst/')).flatMap(([, records]) => Object.keys(records)).filter((key) => !key.endsWith('.h')).length,
      Object.keys(result.stored.localStorage).filter((key) => key.startsWith('r-')).length];
  };
  const [local, database, recovery, saved, entries] = Object.keys(WRITE_CASES);
  assert.deepEqual([await written(local, 0), await written(local, 1)], [[3, 0, 0], [0, 0, 1]]);
  assert.deepEqual([await written(database, 0), await written(database, 1)], [[3, 0, 0], [0, 1, 0]]);
  assert.deepEqual([await written(recovery, 0), await written(recovery, 1), await written(recovery, 2)], [[0, 3, 0], [0, 0, 0], [0, 3, 0]]);
  assert.deepEqual([await written(saved, 0), await written(saved, 1), await written(saved, 2), await written(saved, 3)], [[2, 0, 0], [0, 0, 2], [0, 2, 0], [0, 2, 0]]);
  assert.deepEqual([await written(entries, 0), await written(entries, 1), await written(entries, 2), await written(entries, 3), await written(entries, 4), await written(entries, 5)], [[3, 0, 0], [2, 0, 0], [2, 0, 0], [2, 0, 0], [3, 0, 0], [1, 0, 0]]);
});

test('a save whose home cannot be written, or whose resource cannot be read, tells homeError and can be aborted (DHR:121-128, :245-247, :153-160)', async () => {
  let page = newPage();
  page.xhr.failures = { has: (url) => url.startsWith(`${SERVER}write`) };
  let { calls, observer } = recording();
  let operation = recorderOf(page, SERVER_WRITE).writeHome(homeWith(page, [blobOf(page, 'a'), blobOf(page, 'b'), blobOf(page, 'c')]), 'house', observer);
  await settle(page);
  assert.deepEqual(plainOf(calls), [['error', 0, "Can't post " + page.xhr.created.at(-1).url]]);
  operation.abort();

  page = newPage();
  seedFiles(page, 'files', ['a']);
  ({ calls, observer } = recording());
  operation = recorderOf(page, SERVER_WRITE).writeHome(homeWith(page, [idbContent(page, 'missing'), idbContent(page, 'a'), blobOf(page, 'c')]), 'house', observer);
  await settle(page);
  assert.equal(calls.length, 1);
  assert.equal(calls[0][0], 'error');
  operation.abort();

  // aborted with the resources being written: the requests are aborted and nothing more is told
  page = newPage();
  ({ calls, observer } = recording());
  operation = recorderOf(page, SERVER_WRITE).writeHome(homeWith(page, [blobOf(page, 'a'), blobOf(page, 'b'), blobOf(page, 'c')]), 'house', observer);
  operation.abort();
  await settle(page);
  assert.deepEqual(calls, []);
});

test('a save with no observer, and one with an observer that has no homeError, write all the same (DHR:116-135)', async () => {
  const page = newPage();
  const recorder = recorderOf(page, { writeHomeURL: `${SERVER}write?name=%s` });
  recorder.writeHome(homeWith(page, [blobOf(page, 'a'), blobOf(page, 'b'), blobOf(page, 'c')]), 'one');
  recorder.writeHome(homeWith(page, [blobOf(page, 'a'), blobOf(page, 'b'), blobOf(page, 'c')]), 'two', {});
  page.xhr.failures = { has: () => true };
  recorder.writeHome(homeWith(page, [blobOf(page, 'a'), blobOf(page, 'b'), blobOf(page, 'c')]), 'three', {});
  recorderOf(page, {}).writeHome(homeWith(page, [blobOf(page, 'a'), blobOf(page, 'b'), blobOf(page, 'c')]), 'four');
  await settle(page);
  assert.equal(page.xhr.created.length, 3);
});

test('readHome asks the URL of the configuration with an edition id, after a ? or a & (DHR:48-57)', async () => {
  const page = newPage();
  page.xhr.files.set(`${SERVER}home/a%20b`, zipOf([{ name: 'Home.xml', data: HOME_XML }]));
  const { calls, observer } = recording();
  recorderOf(page, { readHomeURL: `${SERVER}home/%s` }).readHome('a b', observer);
  await settle(page);
  assert.deepEqual(plainOf(calls), [['loaded', 'a home']]);
  assert.match(page.xhr.created[0].url, new RegExp(`^${SERVER}home/a%20b\\?editionId=home-[0-9a-f-]+$`));
});

test('a server that answers its list or a deletion with an error is told by homesError and homeError, with its status and text (DHR:394-396, :506-508)', async () => {
  const page = newPage();
  page.xhr.files.set(`${SERVER}list?x=1`, Buffer.from('[]'));
  const { calls, observer } = recording();
  const recorder = recorderOf(page, { listHomesURL: `${SERVER}nothing?x=1`, deleteHomeURL: `${SERVER}nothing?name=%s` });
  const requests = [recorder.getAvailableHomes(observer), recorder.deleteHome('a', observer)];
  await settle(page);
  assert.deepEqual(plainOf(calls), [['homesError', 404, 'Not Found'], ['error', 404, 'Not Found']]);
  assert.deepEqual(requests.map((request) => typeof request.abort), ['function', 'function']);
  assert.match(page.xhr.created[0].url, /nothing\?x=1&requestId=/);
  assert.match(page.xhr.created[1].url, /nothing\?name=a&requestId=/);
  // with no observer of errors
  recorderOf(page, { listHomesURL: `${SERVER}nothing`, deleteHomeURL: `${SERVER}nothing/%s` }).getAvailableHomes({ availableHomes: () => assert.fail('no list') });
  recorderOf(page, { deleteHomeURL: `${SERVER}nothing/%s` }).deleteHome('a', { homeDeleted: () => assert.fail('no deletion') });
  page.xhr.failures = { has: () => true };
  recorderOf(page, { listHomesURL: `${SERVER}nothing`, deleteHomeURL: `${SERVER}nothing/%s` }).getAvailableHomes({ availableHomes: () => assert.fail('no list') });
  recorderOf(page, { deleteHomeURL: `${SERVER}nothing/%s` }).deleteHome('a', { homeDeleted: () => assert.fail('no deletion') });
  await settle(page);
});

test('a list or delete in storage with no observer of errors fails silently, and the places that cannot be aborted answer an operation that does nothing (DHR:292-295, :427-429)', async () => {
  const page = newPage();
  const recorder = recorderOf(page, { listHomesURL: 'localstorage://(', deleteHomeURL: 'indexeddb://db' });
  assert.equal(recorder.getAvailableHomes({ availableHomes: () => assert.fail('no list') }).abort(), undefined);
  assert.equal(recorder.deleteHome('a', { homeDeleted: () => assert.fail('no deletion') }).abort(), undefined);
  const storage = recorderOf(page, { listHomesURL: 'localstorage://^(k.*)', deleteHomeURL: 'localstorage://%s' });
  page.localStorage.setItem('k1', 'x');
  const names = [];
  storage.getAvailableHomes({ availableHomes: (homes) => names.push(...homes) });
  storage.deleteHome('k1', { homeDeleted: (name) => names.push('deleted ' + name) });
  assert.deepEqual(names, ['k1', 'deleted k1']);
  assert.equal(page.localStorage.getItem('k1'), null);
});

test('the homes of an object store are listed with the browser that has getAllKeys and with the one that has not (DHR:333-360)', async () => {
  for (const withGetAllKeys of [true, false]) {
    const page = newPage();
    seed(page, { databaseName: 'db', objectStore: 'files', keyPathField: 'name' }, [{ name: 'a.recovered' }, { name: 'b.recovered' }, { name: 'c' }]);
    if (!withGetAllKeys) {
      delete page.IDBObjectStore.prototype.getAllKeys;
    }
    const { calls, observer } = recording();
    recorderOf(page, { listHomesURL: 'indexeddb://db/files?name=(.*)\\.recovered&x=1' }).getAvailableHomes(observer);
    await settle(page);
    assert.deepEqual(plainOf(calls), [['homes', ['a', 'b']]], String(withGetAllKeys));
  }
});

test('a browser without IndexedDB, or whose requests fail, tells homesError and homeError (DHR:315-318, :382-384, :449-451, :491-493)', async () => {
  let page = newPage();
  page.indexedDB = null;
  let { calls, observer } = recording();
  const configuration = { listHomesURL: `${IDB_BASE}?name=(.*)`, deleteHomeURL: `${IDB_BASE}?name=%s` };
  recorderOf(page, configuration).getAvailableHomes(observer);
  recorderOf(page, configuration).deleteHome('a', observer);
  assert.deepEqual(plainOf(calls).map((call) => call.slice(0, 1).concat(call.slice(2))), [['homesError', 'indexedDB unavailable'], ['error', 'indexedDB unavailable']]);

  page = newPage();
  ({ calls, observer } = recording());
  page.indexedDB.failNext('open');
  recorderOf(page, configuration).getAvailableHomes(observer);
  await settle(page);
  page.indexedDB.failNext('delete');
  seed(page, { databaseName: 'Rec', objectStore: 'Recovery', keyPathField: 'name' }, [{ name: 'a' }]);
  recorderOf(page, configuration).deleteHome('a', observer);
  await settle(page);
  assert.deepEqual(plainOf(calls).map((call) => call.slice(0, 1).concat(call.slice(2))), [['homesError', "Can't connect to database Rec"], ['error', "Can't delete in Recovery"]]);
});

test('an indexeddb:// list or delete URL with a second slash names the object store before it, as the content URLs do, where the base took "store/content" as the store (DHR:297-306, :431-440, defect 735)', async () => {
  const page = newPage();
  seed(page, { databaseName: 'db', objectStore: 'store', keyPathField: 'name' }, [{ name: 'a' }]);
  const { calls, observer } = recording();
  const recorder = recorderOf(page, { listHomesURL: 'indexeddb://db/store/content?name=(.*)', deleteHomeURL: 'indexeddb://db/store/content?name=%s' });
  recorder.getAvailableHomes(observer);
  await settle(page);
  recorder.deleteHome('a', observer);
  await settle(page);
  assert.deepEqual(plainOf(calls), [['homes', ['a']], ['deleted', 'a']]);
  assert.equal(page.indexedDB.databases.get('db').stores.get('store').records.size, 0);
  assert.deepEqual([...page.indexedDB.databases.get('db').stores.keys()], ['store']);
});

test('an indexeddb:// list or delete URL with no database name is told as an error, where the base opened the database named "" (DHR:298-303, :432-437, defect 736)', async () => {
  const page = newPage();
  const { calls, observer } = recording();
  const recorder = recorderOf(page, { listHomesURL: 'indexeddb:///store?name=(.*)', deleteHomeURL: 'indexeddb:///store?name=%s' });
  recorder.getAvailableHomes(observer);
  recorder.deleteHome('a', observer);
  await settle(page);
  assert.deepEqual(plainOf(calls), [['homesError', 1, 'indexeddb:///store?name=(.*) not an indexedDB url'], ['error', 1, 'indexeddb:///store?name=a not an indexedDB url']]);
  assert.equal(page.indexedDB.databases.size, 0);
});

test('a deletion on a server is a GET that carries the header the dev router asks for (X-Delete-Home: 1), so that no image or texture load can make it', async () => {
  const page = newPage();
  const recorder = new page.DirectHomeRecorder(SCENARIOS.server.configuration);
  recorder.deleteHome('house', { homeDeleted: () => {} });
  const request = page.xhr.created.at(-1);
  assert.equal(request.method, 'GET');
  assert.match(request.url, /^https:\/\/s\.test\/delete\?name=house/);
  assert.deepEqual(request.headers, { 'X-Delete-Home': '1' });
});

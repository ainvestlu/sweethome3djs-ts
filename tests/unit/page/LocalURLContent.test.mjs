// LocalURLContent, BlobURLContent, LocalStorageURLContent and IndexedDBURLContent (sh3djs/src/recorder/, the recorder project: page-code wave, plan 3b, Task 4), against the
// references of ruling P3b-E (3): there is no Java original (Sweet Home 3D has no such class), so the reference is the JavaScript at the base (ddc4554, sh3djs/src/URLContent.js,
// cited URLContent.js:<line>), played on the harness's stubs (tests/unit/support/browser-stubs.mjs: the asynchronous XMLHttpRequest, Blob and FileReader, IndexedDB, localStorage
// and canvas stubs, each checked against Chromium by the cases of tests/unit/support/stub-fidelity-cases.cjs).
// A divergence from the base is a numbered defect of docs/FORK.md (625-627) or a ruling of docs/REFACTOR.md (P3b-T4-n), named in the test that asserts it.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore, loadWorker, plain } from '../support/core.mjs';

const STUBS = ['asyncXMLHttpRequest', 'document', 'canvas', 'blob', 'indexedDB', 'localStorage'];
const ORIGIN = 'http://h';

// A page with the stubs, and what a test needs of it
function setup() {
  const page = loadCore({ stubs: STUBS });
  const { BlobURLContent, LocalStorageURLContent, IndexedDBURLContent, LocalURLContent, URLContent } = page;
  const blob = (text = 'abc', type = 'text/plain') => new Blob([text], { type });
  // the events and requests the stubs hold are delivered until none is left, as the browser's come by themselves
  const settle = async () => {
    for (let i = 0; i < 12; i++) {
      page.xhr.flush();
      page.indexedDB?.flush();
      await new Promise((resolve) => setImmediate(resolve));
    }
  };
  // what an observer of writeBlob is told
  const writing = () => {
    const calls = [];
    return { calls, observer: { blobSaved: (content, name) => calls.push(['saved', content, name]), blobError: (status, error) => calls.push(['error', status, error]) } };
  };
  const pageError = (name, message) => {
    const error = new (vm.runInContext('Error', page))(message);
    error.name = name;
    return error;
  };
  // a database made by hand, as another tab of the browser would have
  const makeDatabase = async (name, stores) => {
    const request = page.indexedDB.open(name);
    request.addEventListener('upgradeneeded', () => {
      for (const [store, keyPath] of stores) {
        request.result.createObjectStore(store, { keyPath });
      }
    });
    await settle();
  };
  return { page, BlobURLContent, LocalStorageURLContent, IndexedDBURLContent, LocalURLContent, URLContent, blob, settle, writing, pageError, makeDatabase };
}

const readBack = (content) => new Promise((resolve) => content.getBlob({ blobReady: (blob) => resolve(['ready', blob]), blobError: (status, error) => resolve(['error', status, error]), urlError: (status, error) => resolve(['url', status, error]) }));

test('the four classes keep the Java names and interface of the base, a content is an URLContent, and the three that read a place are local contents (URLContent.js:282-285, :365-368, :455-458)', () => {
  const { BlobURLContent, LocalStorageURLContent, IndexedDBURLContent, LocalURLContent, URLContent } = setup();
  assert.deepEqual([BlobURLContent, LocalStorageURLContent, IndexedDBURLContent].map((c) => c.__class), [
    'com.eteks.sweethome3d.tools.BlobURLContent', 'com.eteks.sweethome3d.tools.LocalStorageURLContent', 'com.eteks.sweethome3d.tools.IndexedDBURLContent']);
  for (const c of [BlobURLContent, LocalStorageURLContent, IndexedDBURLContent]) {
    assert.deepEqual(plain(c.__interfaces), ['com.eteks.sweethome3d.model.Content']);
    assert.ok(c.prototype instanceof LocalURLContent);
  }
  assert.ok(LocalURLContent.prototype instanceof URLContent);
  assert.deepEqual([BlobURLContent.BLOB_PREFIX, LocalStorageURLContent.LOCAL_STORAGE_PREFIX, IndexedDBURLContent.INDEXED_DB_PREFIX], ['blob:', 'localstorage://', 'indexeddb://']);
});

test('getSavedContent is the content set by setSavedContent, null before (URLContent.js:38-48)', () => {
  const { BlobURLContent, URLContent, blob } = setup();
  const content = new BlobURLContent(blob());
  assert.equal(content.getSavedContent(), null);
  const saved = new URLContent('http://h/saved.png');
  content.setSavedContent(saved);
  assert.equal(content.getSavedContent(), saved);
  content.setSavedContent(null);
  assert.equal(content.getSavedContent(), null);
});

test('LocalURLContent is abstract as TypeScript says: it has no getBlob nor getStreamURL of its own, where the base threw UnsupportedOperationError("LocalURLContent abstract class") (URLContent.js:55-67; ruling P3b-T4-1: nothing makes one)', () => {
  const { LocalURLContent } = setup();
  assert.equal(Object.hasOwn(LocalURLContent.prototype, 'getBlob'), false);
  assert.equal(Object.hasOwn(LocalURLContent.prototype, 'getStreamURL'), false);
  assert.equal(Object.hasOwn(LocalURLContent.prototype, 'writeBlob'), true);
});

test('BlobURLContent: its URL is the object URL of the blob, getBlob gives the blob (to the observer too), getStreamURL gives the URL (URLContent.js:275-346)', () => {
  const { BlobURLContent, blob } = setup();
  const data = blob();
  const content = new BlobURLContent(data);
  assert.match(content.getURL(), /^blob:/);
  assert.notEqual(new BlobURLContent(data).getURL(), content.getURL());
  assert.equal(content.getBlob(), data);
  const ready = [];
  assert.equal(content.getBlob({ blobReady: (b) => ready.push(b) }), data);
  assert.deepEqual(ready, [data]);
  const urls = [];
  content.getStreamURL({ urlReady: (url) => urls.push(url) });
  assert.deepEqual(urls, [content.getURL()]);
  assert.equal(content.isStreamURLReady(), true);
  // an observer with no blobReady is the base's TypeError (URLContent.js:343)
  assert.throws(() => content.getBlob({}), (ex) => ex.name === 'TypeError');
});

test('BlobURLContent.fromBlob makes one content per blob and keeps it in the cache of URLContent.fromURL, among the contents of other kinds and other blobs (URLContent.js:292-304)', () => {
  const { BlobURLContent, URLContent, blob } = setup();
  URLContent.fromURL('http://h/other.png');
  const first = blob('first');
  const second = blob('second');
  const content = BlobURLContent.fromBlob(first);
  assert.equal(BlobURLContent.fromBlob(first), content);
  assert.ok(content instanceof BlobURLContent && content.getBlob() === first);
  assert.equal(URLContent.urlContents[content.getURL()], content);
  assert.equal(URLContent.fromURL(content.getURL()), content);
  const other = BlobURLContent.fromBlob(second);
  assert.notEqual(other, content);
  assert.equal(BlobURLContent.fromBlob(second), other);
  assert.equal(BlobURLContent.fromBlob(first), content);
  // an instance made with new is not in the cache
  assert.notEqual(BlobURLContent.fromBlob(first), new BlobURLContent(first));
});

test('BlobURLContent.fromImage draws the image on a canvas of its size and gives the content of the canvas blob in the type asked, with the quality 0.7 (URLContent.js:311-325)', async () => {
  const { page, BlobURLContent, settle } = setup();
  const canvas = page.document.createElement('canvas');
  canvas.width = 3;
  canvas.height = 2;
  canvas.getContext('2d').fillStyle = '#336699';
  canvas.getContext('2d').fillRect(0, 0, 3, 2);
  const image = new page.Image();
  image.src = canvas.toDataURL('image/png');
  await settle();
  assert.deepEqual([image.width, image.height], [3, 2]);
  const made = [];
  const qualities = [];
  const created = page.document.createElement;
  page.document.createElement = (name) => {
    const drawn = created(name);
    const toBlob = drawn.toBlob.bind(drawn);
    drawn.toBlob = (callback, type, quality) => {
      qualities.push([drawn.width, drawn.height, type, quality]);
      toBlob(callback, type);
    };
    return drawn;
  };
  BlobURLContent.fromImage(image, 'image/jpeg', (content) => made.push(content));
  await settle();
  assert.equal(made.length, 1);
  assert.ok(made[0] instanceof BlobURLContent);
  assert.equal(made[0].getBlob().type, 'image/jpeg');
  assert.deepEqual(qualities, [[3, 2, 'image/jpeg', 0.7]]);
  assert.equal(BlobURLContent.fromBlob(made[0].getBlob()), made[0]);
});

test('BlobURLContent.fromImage refuses a canvas with no 2D context or no blob with a TypeError, as the base did by calling null (URLContent.js:313-321; ruling P3b-T4-2); the msToBlob branch of Internet Explorer is gone (ruling P3b-T4-3)', async () => {
  const { page, BlobURLContent, settle } = setup();
  const image = { width: 0, height: 0 };
  const created = page.document.createElement;
  page.document.createElement = (name) => {
    const drawn = created(name);
    drawn.getContext = () => null;
    return drawn;
  };
  assert.throws(() => BlobURLContent.fromImage(image, 'image/png', () => assert.fail('no content')), (ex) => ex.name === 'TypeError' && ex.message === 'The canvas has no 2D context');
  // a canvas with no pixel has no blob (Chromium: the fidelity case of the canvas); the callback of toBlob throws in the browser's task, which the test catches
  let thrown = null;
  page.document.createElement = (name) => {
    const drawn = created(name);
    const toBlob = drawn.toBlob.bind(drawn);
    drawn.toBlob = (callback, type) => toBlob((blob) => {
      try {
        callback(blob);
      } catch (ex) {
        thrown = ex;
      }
    }, type);
    return drawn;
  };
  BlobURLContent.fromImage(image, 'image/png', () => assert.fail('no content'));
  await settle();
  assert.ok(thrown.name === 'TypeError' && thrown.message === 'The canvas has no blob');
});

test('LocalStorageURLContent.getBlob decodes the data URL kept under the key of the URL, once: the key is the URL after the prefix up to a ?, decoded (URLContent.js:399-440)', () => {
  const { page, LocalStorageURLContent } = setup();
  page.localStorage.setItem('a b', 'data:text/plain;base64,aGk=');
  const content = new LocalStorageURLContent('localstorage://a%20b?x=1');
  assert.equal(content.isStreamURLReady(), true);
  const blob = content.getBlob();
  assert.ok(blob instanceof Blob);
  assert.deepEqual([blob.size, blob.type], [2, 'text/plain']);
  // the second call gives the blob already read, not a new one, and no new object URL
  assert.equal(content.getBlob(), blob);
  const ready = [];
  assert.equal(content.getBlob({ blobReady: (b) => ready.push(b) }), blob);
  assert.deepEqual(ready, [blob]);
  // an observer with no blobReady is told nothing
  assert.equal(content.getBlob({}), blob);
  const urls = [];
  content.getStreamURL({ urlReady: (url) => urls.push(url) });
  assert.equal(urls.length, 1);
  assert.match(urls[0], /^blob:/);
  // an URL with no ? is the key whole
  page.localStorage.setItem('plain', 'data:application/octet-stream;base64,AAEC');
  assert.equal(new LocalStorageURLContent('localstorage://plain').getBlob().size, 3);
});

test('LocalStorageURLContent.getBlob tells urlError, status 1, when the key is not in local storage or the URL is not a local storage one, and gives null (URLContent.js:420-431)', () => {
  const { LocalStorageURLContent } = setup();
  const errors = [];
  const observer = { blobReady: () => assert.fail('no blob'), urlError: (status, error) => errors.push([status, error]) };
  assert.equal(new LocalStorageURLContent('localstorage://missing%20key').getBlob(observer), null);
  assert.equal(new LocalStorageURLContent('http://h/a').getBlob(observer), null);
  assert.deepEqual(errors, [[1, "No key 'missing key' in localStorage"], [1, 'http://h/a not a local storage url']]);
  // an observer with no urlError is not an error
  assert.equal(new LocalStorageURLContent('localstorage://missing').getBlob({ blobReady: () => assert.fail('no blob') }), null);
  assert.equal(new LocalStorageURLContent('http://h/a').getBlob({}), null);
});

test('LocalStorageURLContent.getBlob with no observer gives null for a missing key or another URL, where the base threw a TypeError reading urlError of undefined (URLContent.js:420-431, defect 626)', () => {
  const { LocalStorageURLContent } = setup();
  assert.equal(new LocalStorageURLContent('localstorage://missing').getBlob(), null);
  assert.equal(new LocalStorageURLContent('http://h/a').getBlob(), null);
});

test('LocalStorageURLContent.getStreamURL tells urlError when the blob cannot be read (the key is not in local storage), as getBlob reports it; the base never did, its inner observer had no urlError (URLContent.js:375-396, defect 627)', () => {
  const { page, LocalStorageURLContent } = setup();
  const errors = [];
  new LocalStorageURLContent('localstorage://missing').getStreamURL({ urlReady: () => assert.fail('no URL'), urlError: (status, error) => errors.push([status, error]) });
  new LocalStorageURLContent('http://h/a').getStreamURL({ urlReady: () => assert.fail('no URL'), urlError: (status, error) => errors.push([status, error]) });
  assert.deepEqual(errors, [[1, "No key 'missing' in localStorage"], [1, 'http://h/a not a local storage url']]);
  // an observer with no urlError is not an error
  new LocalStorageURLContent('localstorage://missing').getStreamURL({ urlReady: () => assert.fail('no URL') });
  page.localStorage.setItem('there', 'data:text/plain;base64,aGk=');
  const urls = [];
  const content = new LocalStorageURLContent('localstorage://there');
  content.getStreamURL({ urlReady: (url) => urls.push(url) });
  // read already: the URL is made once
  content.getStreamURL({ urlReady: (url) => urls.push(url) });
  assert.equal(urls.length, 2);
  assert.equal(urls[0], urls[1]);
});

test('writeBlob to a server posts the blob to the URL with the name encoded in the place holder and tells blobSaved on a 200 (URLContent.js:79-90, :95, :211-232)', async () => {
  const { page, BlobURLContent, blob, settle, writing } = setup();
  const data = blob();
  const content = new BlobURLContent(data);
  const { calls, observer } = writing();
  page.xhr.answers.set(`${ORIGIN}/save?name=a%20b%2Fc%26d`, { status: 200, text: 'ok' });
  content.writeBlob(`${ORIGIN}/save?name=%s`, 'a b/c&d', observer);
  await settle();
  assert.equal(page.xhr.created.length, 1);
  assert.deepEqual([page.xhr.created[0].method, page.xhr.created[0].url, page.xhr.created[0].async, page.xhr.created[0].body], ['POST', `${ORIGIN}/save?name=a%20b%2Fc%26d`, true, data]);
  assert.deepEqual(calls, [['saved', content, 'a b/c&d']]);
});

test('writeBlob fills numbered place holders from an array of names and tells the first as the name saved; a percent sign that is no place holder stays, as does an escape (URLContent.js:84-95; format: Task 3)', async () => {
  const { page, BlobURLContent, blob, settle, writing } = setup();
  const content = new BlobURLContent(blob());
  const { calls, observer } = writing();
  content.writeBlob(`${ORIGIN}/%1$s/save?name=%2$s`, ['x y', 'z'], observer);
  content.writeBlob(`${ORIGIN}/100%/a%25b?name=%s`, 'n', observer);
  await settle();
  assert.deepEqual(page.xhr.created.map((request) => request.url), [`${ORIGIN}/x%20y/save?name=z`, `${ORIGIN}/100%/a%25b?name=n`]);
  assert.deepEqual(calls.map((call) => call[2]), ['x y', 'n']);
});

test('writeBlob tells blobError with the status and the text of an answer that is not 200, and 0 with "Can\'t post <url>" for a network error (URLContent.js:216-231)', async () => {
  const { page, BlobURLContent, blob, settle, writing } = setup();
  const content = new BlobURLContent(blob());
  const { calls, observer } = writing();
  page.xhr.answers.set(`${ORIGIN}/refused`, { status: 403, text: 'no way' });
  page.xhr.failures.add(`${ORIGIN}/down`);
  content.writeBlob(`${ORIGIN}/refused`, 'a', observer);
  content.writeBlob(`${ORIGIN}/down`, 'a', observer);
  await settle();
  assert.deepEqual(calls, [['error', 403, 'no way'], ['error', 0, `Can't post ${ORIGIN}/down`]]);
  // an observer with no blobError is told nothing of them, and a 200 still reaches blobSaved
  const saved = [];
  const quiet = { blobSaved: (c, name) => saved.push(name) };
  content.writeBlob(`${ORIGIN}/refused`, 'a', quiet);
  content.writeBlob(`${ORIGIN}/down`, 'a', quiet);
  content.writeBlob(`${ORIGIN}/fine`, 'b', quiet);
  await settle();
  assert.deepEqual(saved, ['b']);
});

test('writeBlob returns an object whose abort aborts the requests it made, which then tell nothing (URLContent.js:90-92, :235-241)', async () => {
  const { page, BlobURLContent, blob, settle, writing } = setup();
  const content = new BlobURLContent(blob());
  const { calls, observer } = writing();
  const operation = content.writeBlob(`${ORIGIN}/save`, 'a', observer);
  assert.equal(page.xhr.pending.length, 1);
  operation.abort();
  assert.equal(page.xhr.pending.length, 0);
  await settle();
  assert.deepEqual(calls, []);
  // nothing to abort is fine
  new page.LocalStorageURLContent('localstorage://nothing').writeBlob(`${ORIGIN}/save`, 'a', observer).abort();
});

test('writeBlob forwards the error of reading the blob (blobError of the content read) to blobError of its observer, if it has one (URLContent.js:233-239)', async () => {
  const { IndexedDBURLContent, settle, writing, makeDatabase } = setup();
  await makeDatabase('db', [['files', 'name']]);
  const content = new IndexedDBURLContent('indexeddb://db/files/content?name=nope');
  const { calls, observer } = writing();
  content.writeBlob(`${ORIGIN}/save`, 'a', observer);
  content.writeBlob(`${ORIGIN}/save`, 'a', { blobSaved: () => assert.fail('no blob') });
  await settle();
  assert.deepEqual(calls, [['error', -1, 'Blob with key nope not found']]);
});

test('writeBlob to localstorage:// writes the blob as a data URL in base 64 under the key of the URL (the part before a ?, decoded), then tells blobSaved (URLContent.js:96-108)', async () => {
  const { page, BlobURLContent, blob, settle, writing } = setup();
  const content = new BlobURLContent(blob('hi'));
  const { calls, observer } = writing();
  content.writeBlob('localstorage://key-%s?other=1', 'a b', observer);
  content.writeBlob('localstorage://plain', 'c', observer);
  await settle();
  assert.deepEqual(page.localStorage.writes, [['key-a b', 'data:text/plain;base64,aGk='], ['plain', 'data:text/plain;base64,aGk=']]);
  assert.deepEqual(calls, [['saved', content, 'a b'], ['saved', content, 'c']]);
  // and what is written is what LocalStorageURLContent reads
  const read = await readBack(new page.LocalStorageURLContent('localstorage://key-a%20b'));
  assert.equal(await read[1].text(), 'hi');
});

test('writeBlob to localstorage:// tells blobError with the exception and its message when local storage refuses (a full quota), the text of a thrown value that is no error, and nothing without blobError (URLContent.js:103-107; ruling P3b-T4-4)', async () => {
  const { page, BlobURLContent, blob, settle, writing, pageError } = setup();
  const content = new BlobURLContent(blob());
  const { calls, observer } = writing();
  const quota = pageError('QuotaExceededError', 'The quota has been exceeded.');
  page.localStorage.setItem = () => {
    throw quota;
  };
  content.writeBlob('localstorage://k', 'a', observer);
  await settle();
  page.localStorage.setItem = () => {
    throw 'full';
  };
  content.writeBlob('localstorage://k', 'a', observer);
  content.writeBlob('localstorage://k', 'a', { blobSaved: () => assert.fail('refused') });
  await settle();
  assert.deepEqual(calls, [['error', quota, 'The quota has been exceeded.'], ['error', 'full', 'full']]);
});

const STORE_URL = 'indexeddb://db/files?keyPathField=name&contentField=content&dateField=date&other=v&name=%s';

test('writeBlob to indexeddb:// creates the database and the object store when they are missing, stores the record (key, content, date, the other parameters) and tells blobSaved (URLContent.js:109-203)', async () => {
  const { page, BlobURLContent, blob, settle, writing } = setup();
  const data = blob('hi');
  const content = new BlobURLContent(data);
  const { calls, observer } = writing();
  const before = Date.now();
  content.writeBlob(STORE_URL, 'k 1', observer);
  await settle();
  assert.deepEqual(calls, [['saved', content, 'k 1']]);
  const database = page.indexedDB.databases.get('db');
  assert.equal(database.version, 1);
  const store = database.stores.get('files');
  assert.equal(store.keyPath, 'name');
  const record = store.records.get('k 1');
  assert.deepEqual(Object.keys(record).sort(), ['content', 'date', 'name', 'other']);
  assert.ok(record.date >= before && record.date <= Date.now());
  assert.deepEqual([record.name, record.other, record.content.size, record.content.type], ['k 1', 'v', 2, 'text/plain']);
  // the database exists with the store: written again, no upgrade; the record of the same key is replaced
  content.writeBlob(STORE_URL, 'k 1', observer);
  content.writeBlob(STORE_URL, 'k 2', observer);
  await settle();
  assert.equal(database.version, 1);
  assert.deepEqual([...store.records.keys()], ['k 1', 'k 2']);
  assert.equal(calls.length, 3);
  // and no date without a dateField
  content.writeBlob('indexeddb://db/files?keyPathField=name&contentField=content&name=%s', 'k 3', observer);
  await settle();
  assert.deepEqual(Object.keys(store.records.get('k 3')).sort(), ['content', 'name']);
});

test('writeBlob to indexeddb:// adds a missing object store to an existing database by opening it again with the next version (URLContent.js:161-170)', async () => {
  const { page, BlobURLContent, blob, settle, writing, makeDatabase } = setup();
  await makeDatabase('db', [['other', 'id']]);
  const content = new BlobURLContent(blob());
  const { calls, observer } = writing();
  content.writeBlob(STORE_URL, 'k', observer);
  await settle();
  const database = page.indexedDB.databases.get('db');
  assert.equal(database.version, 2);
  assert.deepEqual([...database.stores.keys()], ['other', 'files']);
  assert.deepEqual(calls, [['saved', content, 'k']]);
});

test('writeBlob to indexeddb:// tells blobError when the database cannot be opened ("Can\'t connect to database <name>", the status undefined as an IDBRequest has no errorCode) or the item cannot be stored ("Can\'t store item in <store>") (URLContent.js:156-160, :183-187)', async () => {
  const { page, BlobURLContent, blob, settle, writing } = setup();
  const content = new BlobURLContent(blob());
  const { calls, observer } = writing();
  page.indexedDB.failNext('open');
  content.writeBlob(STORE_URL, 'k', observer);
  await settle();
  page.indexedDB.failNext('put');
  content.writeBlob(STORE_URL, 'k', observer);
  await settle();
  assert.deepEqual(calls, [['error', undefined, "Can't connect to database db"], ['error', undefined, "Can't store item in files"]]);
  // an observer with no blobError is told nothing
  const quiet = { blobSaved: () => assert.fail('refused') };
  page.indexedDB.failNext('open');
  content.writeBlob(STORE_URL, 'k', quiet);
  await settle();
  page.indexedDB.failNext('put');
  content.writeBlob(STORE_URL, 'k', quiet);
  await settle();
  assert.equal(calls.length, 2);
});

test('writeBlob to indexeddb:// tells blobError with the exception and its message when the browser refuses synchronously: a key that is no key (no parameter of the key path) or an open that throws (URLContent.js:197-201)', async () => {
  const { page, BlobURLContent, blob, settle, writing, makeDatabase } = setup();
  const content = new BlobURLContent(blob());
  const { calls, observer } = writing();
  content.writeBlob('indexeddb://db/files?keyPathField=name&contentField=content', 'k', observer);
  await settle();
  assert.equal(calls.length, 1);
  assert.deepEqual([calls[0][0], calls[0][1].name, calls[0][2]], ['error', 'DataError', "Failed to execute 'put' on 'IDBObjectStore': Evaluating the object store's key path yielded a value that is not a valid key."]);
  // no keyPathField at all: the store has no key path, so the browser wants a key argument
  content.writeBlob('indexeddb://db2/files?contentField=content&name=%s', 'k', observer);
  await settle();
  assert.equal(calls[1][1].name, 'DataError');
  assert.match(calls[1][2], /out-of-line keys/);
  // the reopening to add the store is refused (a storage the browser denies)
  await makeDatabase('db3', [['other', 'id']]);
  await makeDatabase('db4', [['other', 'id']]);
  const denied = new (vm.runInContext('Error', page))('denied');
  const open = page.indexedDB.open;
  let opened = 0;
  page.indexedDB.open = (...args) => {
    if (++opened % 2 === 0) {
      throw denied;
    }
    return open(...args);
  };
  content.writeBlob('indexeddb://db3/files?keyPathField=name&contentField=content&name=%s', 'k', observer);
  await settle();
  content.writeBlob('indexeddb://db4/files?keyPathField=name&contentField=content&name=%s', 'k', { blobSaved: () => assert.fail('refused') });
  await settle();
  assert.equal(calls.length, 3);
  assert.deepEqual(calls[2], ['error', denied, 'denied']);
});

test('writeBlob to indexeddb:// tells blobError "indexedDB unavailable" when the browser has no indexedDB, and nothing when its observer has no blobError, where the base threw a TypeError (URLContent.js:204-209, defect 626)', async () => {
  const { page, BlobURLContent, blob, settle, writing } = setup();
  const content = new BlobURLContent(blob());
  const { calls, observer } = writing();
  page.indexedDB = null;
  content.writeBlob(STORE_URL, 'k', observer);
  content.writeBlob(STORE_URL, 'k', { blobSaved: () => assert.fail('no database') });
  await settle();
  assert.equal(calls.length, 1);
  assert.deepEqual([calls[0][0], calls[0][1].message, calls[0][2]], ['error', 'indexedDB', 'indexedDB unavailable']);
});

test('abort of writeBlob to indexeddb:// aborts the transaction: the item is not stored and blobError tells "Can\'t store item in <store>" (URLContent.js:188-192, :241)', async () => {
  const { page, BlobURLContent, blob, settle, writing } = setup();
  const content = new BlobURLContent(blob());
  const { calls, observer } = writing();
  const operation = content.writeBlob(STORE_URL, 'k', observer);
  // the database is opened (the store made, the transaction begun, the item put) but nothing of the transaction is delivered yet
  page.indexedDB.flush(1);
  operation.abort();
  await settle();
  assert.deepEqual(calls, [['error', undefined, "Can't store item in files"]]);
  assert.equal(page.indexedDB.databases.get('db').stores.get('files').records.size, 0);
  // an abort with nothing begun is fine
  content.writeBlob(STORE_URL, 'k', observer).abort();
  await settle();
  // and a transaction that is complete is not aborted again
  const done = content.writeBlob(STORE_URL, 'k', observer);
  await settle();
  done.abort();
  assert.equal(calls.length, 3);
  assert.equal(calls[2][0], 'saved');
});

test('IndexedDBURLContent.getBlob reads the blob of the record of the key in the object store, once, and keeps the other properties of the record on it (URLContent.js:489-563; defect 625: by name, the base copied by value)', async () => {
  const { page, BlobURLContent, IndexedDBURLContent, blob, settle } = setup();
  const content = new BlobURLContent(blob('hi'));
  content.writeBlob(STORE_URL, 'k 1', { blobSaved: () => {} });
  await settle();
  const stored = new IndexedDBURLContent('indexeddb://db/files/content?name=k%201&other=1');
  assert.equal(stored.isStreamURLReady(), false);
  const reading = readBack(stored);
  assert.equal(stored.getBlob(), null);
  await settle();
  const [, read] = await reading;
  assert.ok(read instanceof Blob);
  assert.deepEqual([read.size, read.type], [2, 'text/plain']);
  // the record's other properties (not the key path, not the content, not what the blob already has) are on the blob
  assert.deepEqual([typeof read.date, read.other, read.name], ['number', 'v', undefined]);
  assert.equal(stored.isStreamURLReady(), true);
  assert.equal(stored.getBlob(), read);
  // the blob is kept: no new read
  const second = readBack(stored);
  assert.equal((await second)[1], read);
  const urls = [];
  stored.getStreamURL({ urlReady: (url) => urls.push(url) });
  assert.equal(urls.length, 1);
  assert.match(urls[0], /^blob:/);
  assert.equal(page.indexedDB.databases.get('db').version, 1);
});

test('IndexedDBURLContent.getBlob does not overwrite a property the blob has (size, type), nor take the key path and content fields as properties (URLContent.js:543-552, defect 625)', async () => {
  const { page, IndexedDBURLContent, blob, settle, makeDatabase } = setup();
  await makeDatabase('db', [['files', 'id']]);
  const request = page.indexedDB.open('db');
  request.addEventListener('success', () => {
    const put = request.result.transaction('files', 'readwrite').objectStore('files').put({ id: 'a', data: blob('abc'), size: 99, type: 'other/type', note: 'mine', date: 7 });
    put.addEventListener('success', () => {});
  });
  await settle();
  const read = (await (async () => {
    const reading = readBack(new IndexedDBURLContent('indexeddb://db/files/data?id=a'));
    await settle();
    return reading;
  })())[1];
  assert.deepEqual([read.size, read.type, read.note, read.date, read.id, read.data], [3, 'text/plain', 'mine', 7, undefined, undefined]);
});

test('IndexedDBURLContent.getBlob reads the key up to the first & of the URL and tells blobError(-1, "Blob with key <k> not found") for a key with no record, also in a store that is created for it (URLContent.js:497-507, :554-560)', async () => {
  const { page, IndexedDBURLContent, settle, makeDatabase } = setup();
  await makeDatabase('db', [['files', 'name']]);
  const missing = readBack(new IndexedDBURLContent('indexeddb://db/files/content?name=a%20b&x=1'));
  const created = readBack(new IndexedDBURLContent('indexeddb://db/new/content?name=z'));
  await settle();
  assert.deepEqual(await missing, ['error', -1, 'Blob with key a b not found']);
  assert.deepEqual(await created, ['error', -1, 'Blob with key z not found']);
  assert.deepEqual([...page.indexedDB.databases.get('db').stores.keys()], ['files', 'new']);
  assert.equal(page.indexedDB.databases.get('db').version, 2);
  // an observer with no blobError is told nothing
  new IndexedDBURLContent('indexeddb://db/files/content?name=zzz').getBlob({ blobReady: () => assert.fail('no blob') });
  await settle();
});

test('IndexedDBURLContent.getBlob tells blobError when the database cannot be opened or queried, with the status undefined, and with the exception when the browser refuses synchronously (URLContent.js:516-519, :531-535, :564-567)', async () => {
  const { page, IndexedDBURLContent, settle, makeDatabase } = setup();
  await makeDatabase('db', [['files', 'name']]);
  const url = 'indexeddb://db/files/content?name=k';
  const errors = [];
  const observer = { blobReady: () => assert.fail('no blob'), blobError: (status, error) => errors.push([status, error]) };
  page.indexedDB.failNext('open');
  new IndexedDBURLContent(url).getBlob(observer);
  await settle();
  page.indexedDB.failNext('get');
  new IndexedDBURLContent(url).getBlob(observer);
  await settle();
  assert.deepEqual(errors, [[undefined, "Can't connect to database db"], [undefined, "Can't query in files"]]);
  // an observer with no blobError is told nothing
  const quiet = { blobReady: () => assert.fail('no blob') };
  page.indexedDB.failNext('open');
  new IndexedDBURLContent(url).getBlob(quiet);
  await settle();
  page.indexedDB.failNext('get');
  new IndexedDBURLContent(url).getBlob(quiet);
  await settle();
  assert.equal(errors.length, 2);
  // the reopening to add the missing store is refused
  const denied = new (vm.runInContext('Error', page))('denied');
  const open = page.indexedDB.open;
  let opened = 0;
  page.indexedDB.open = (...args) => {
    if (++opened === 2) {
      throw denied;
    }
    return open(...args);
  };
  new IndexedDBURLContent('indexeddb://db/new/content?name=k').getBlob(observer);
  await settle();
  assert.deepEqual(errors[2], [denied, 'denied']);
  opened = 0;
  new IndexedDBURLContent('indexeddb://db/new2/content?name=k').getBlob(quiet);
  await settle();
  assert.equal(errors.length, 3);
});

test('IndexedDBURLContent.getBlob tells urlError(1, "<url> not an indexedDB url") for another URL, "indexedDB unavailable" without indexedDB, and nothing for an observer without the callback, where the base threw a TypeError (URLContent.js:572-585, defect 626)', async () => {
  const { page, IndexedDBURLContent, settle } = setup();
  const errors = [];
  const observer = { blobReady: () => assert.fail('no blob'), urlError: (status, error) => errors.push(['url', status, error]), blobError: (status, error) => errors.push(['blob', status.message, error]) };
  assert.equal(new IndexedDBURLContent('http://h/a').getBlob(observer), null);
  assert.equal(new IndexedDBURLContent('http://h/a').getBlob({ blobReady: () => assert.fail('no blob') }), null);
  page.indexedDB = null;
  new IndexedDBURLContent('indexeddb://db/files/content?name=k').getBlob(observer);
  new IndexedDBURLContent('indexeddb://db/files/content?name=k').getBlob({ blobReady: () => assert.fail('no blob') });
  await settle();
  assert.deepEqual(errors, [['url', 1, 'http://h/a not an indexedDB url'], ['blob', 'indexedDB', 'indexedDB unavailable']]);
});

test('IndexedDBURLContent.getStreamURL tells urlError with what blobError tells, and urlReady with the object URL once the blob is read (URLContent.js:465-486)', async () => {
  const { page, IndexedDBURLContent, settle, makeDatabase } = setup();
  await makeDatabase('db', [['files', 'name']]);
  const errors = [];
  new IndexedDBURLContent('indexeddb://db/files/content?name=missing').getStreamURL({ urlReady: () => assert.fail('no URL'), urlError: (status, error) => errors.push([status, error]) });
  new IndexedDBURLContent('indexeddb://db/files/content?name=missing').getStreamURL({ urlReady: () => assert.fail('no URL') });
  await settle();
  assert.deepEqual(errors, [[-1, 'Blob with key missing not found']]);
  assert.equal(page.indexedDB.databases.size, 1);
  // a record that is there: the blob is read, then its object URL is given (once, and the same afterwards)
  const request = page.indexedDB.open('db');
  request.addEventListener('success', () => {
    request.result.transaction('files', 'readwrite').objectStore('files').put({ name: 'there', content: new Blob(['hi']) });
  });
  await settle();
  const content = new IndexedDBURLContent('indexeddb://db/files/content?name=there');
  const urls = [];
  content.getStreamURL({ urlReady: (url) => urls.push(url) });
  await settle();
  content.getStreamURL({ urlReady: (url) => urls.push(url) });
  assert.equal(urls.length, 2);
  assert.match(urls[0], /^blob:/);
  assert.equal(urls[0], urls[1]);
});

test('the four classes are in the worker, whose scripts load no bridge, no core and no page (ruling P3b-G; Review Focus 1)', () => {
  const worker = loadWorker();
  const typeOf = (name) => vm.runInContext(`typeof ${name}`, worker);
  assert.deepEqual(['LocalURLContent', 'BlobURLContent', 'LocalStorageURLContent', 'IndexedDBURLContent'].map(typeOf), ['function', 'function', 'function', 'function']);
  // the worker has no localStorage, so LocalStorage contents read nothing there; the classes load without it
  assert.equal(vm.runInContext('URLContent.fromURL("indexeddb://db/s/f?k=1") instanceof IndexedDBURLContent', worker), true);
  assert.equal(vm.runInContext('BlobURLContent.BLOB_PREFIX + LocalStorageURLContent.LOCAL_STORAGE_PREFIX + IndexedDBURLContent.INDEXED_DB_PREFIX', worker), 'blob:localstorage://indexeddb://');
});

test('getStreamURL of the stored contents refuses a blob that is read with no URL, which getBlob never gives (P3b-T4 fix round: no type assertion)', () => {
  const { page } = setup();
  for (const Content of [page.LocalStorageURLContent, page.IndexedDBURLContent]) {
    const content = new Content('x://k');
    content.getBlob = (observer) => observer.blobReady(new Blob(['a']));
    assert.throws(() => content.getStreamURL({ urlReady() {} }), (ex) => ex.name === 'TypeError' && /no URL/.test(ex.message));
  }
});

// plan 4, Task 5 (P4-T5): the storage module (StorageURLs, IndexedDBStore) parses the URLs once, and a URL that has not the shape is reported, as the cases below say

test('IndexedDBURLContent.getBlob tells urlError(1, "<url> not an indexedDB url") for an indexeddb:// URL with no object store, no query or no key, and opens no database, where the base opened a database named by the pieces of the failed parse (P4-T5, defect 684)', async () => {
  const { page, IndexedDBURLContent, settle } = setup();
  const told = [];
  const observer = { blobReady: () => assert.fail('no blob'), urlError: (status, error) => told.push(['url', status, error]), blobError: (status, error) => told.push(['blob', status, error]) };
  const urls = ['indexeddb://db', 'indexeddb://db/files', 'indexeddb://db/files/content', 'indexeddb://db/files/content?name', 'indexeddb:///files/content?name=k', 'indexeddb://db//content?name=k'];
  for (const url of urls) {
    new IndexedDBURLContent(url).getBlob(observer);
  }
  await settle();
  assert.deepEqual(told, urls.map((url) => ['url', 1, `${url} not an indexedDB url`]));
  assert.equal(page.indexedDB.databases.size, 0);
});

test('IndexedDBURLContent.getBlob needs the field of the content in the path: the URL of the writing or listing form has none (P4-T5, defect 684)', async () => {
  const { page, IndexedDBURLContent, settle } = setup();
  const told = [];
  new IndexedDBURLContent('indexeddb://db/files?name=k').getBlob({ blobReady: () => assert.fail('no blob'), urlError: (status, error) => told.push([status, error]) });
  await settle();
  assert.deepEqual(told, [[1, 'indexeddb://db/files?name=k not an indexedDB url']]);
  assert.equal(page.indexedDB.databases.size, 0);
});

test('writeBlob to indexeddb:// tells blobError(1, "<url> not an indexedDB url") for a URL with no object store or query and "<url> has no contentField" for one that does not name the field of the content, and opens no database (P4-T5, defect 684)', async () => {
  const { page, BlobURLContent, blob, settle, writing } = setup();
  const content = new BlobURLContent(blob());
  const { calls, observer } = writing();
  const urls = ['indexeddb://db', 'indexeddb://db/files', 'indexeddb://db/files?keyPathField=name&name=k', 'indexeddb://db/files?name=%s'];
  for (const url of urls) {
    content.writeBlob(url, 'k', observer);
  }
  await settle();
  assert.deepEqual(calls, [
    ['error', 1, 'indexeddb://db not an indexedDB url'], ['error', 1, 'indexeddb://db/files not an indexedDB url'],
    ['error', 1, 'indexeddb://db/files?keyPathField=name&name=k has no contentField'], ['error', 1, 'indexeddb://db/files?name=k has no contentField']]);
  assert.equal(page.indexedDB.databases.size, 0);
});

test('IndexedDBURLContent.getStreamURL tells urlError for a URL that is not an indexeddb:// one or has not the shape; the base never did, its inner observer had no urlError, so the caller waited for ever (P4-T5, defect 685)', async () => {
  const { IndexedDBURLContent, settle } = setup();
  const told = [];
  for (const url of ['http://h/a', 'indexeddb://db/files']) {
    new IndexedDBURLContent(url).getStreamURL({ urlReady: () => assert.fail('no URL'), urlError: (status, error) => told.push([status, error]) });
  }
  new IndexedDBURLContent('http://h/a').getStreamURL({ urlReady: () => assert.fail('no URL') });
  await settle();
  assert.deepEqual(told, [[1, 'http://h/a not an indexedDB url'], [1, 'indexeddb://db/files not an indexedDB url']]);
});

test('IndexedDBURLContent.getBlob tells blobError for a record that holds no blob in the content field, and keeps no blob; the base threw a TypeError in the request\'s listener and never told the observer (P4-T5, defect 686)', async () => {
  const { page, IndexedDBURLContent, settle, makeDatabase } = setup();
  await makeDatabase('db', [['files', 'name']]);
  const request = page.indexedDB.open('db');
  request.addEventListener('success', () => {
    const store = request.result.transaction('files', 'readwrite').objectStore('files');
    store.put({ name: 'text', content: 'not a blob' });
    store.put({ name: 'empty' });
  });
  await settle();
  const told = [];
  for (const name of ['text', 'empty']) {
    const content = new IndexedDBURLContent(`indexeddb://db/files/content?name=${name}`);
    content.getBlob({ blobReady: () => assert.fail('no blob'), blobError: (status, error) => told.push([name, status, error]) });
    await settle();
    assert.equal(content.isStreamURLReady(), false);
  }
  assert.deepEqual(told, [['text', undefined, 'Record with key text has no blob in content'], ['empty', undefined, 'Record with key empty has no blob in content']]);
});

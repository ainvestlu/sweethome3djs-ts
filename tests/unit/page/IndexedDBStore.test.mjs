// IndexedDBStore (sh3djs/src/recorder/IndexedDBStore.ts, the recorder project: page-code wave, plan 4, Task 5, ruling P4-F): the open, upgrade, get, put, remove and
// list operations the contents and the home recorders each wrote out in full. There is no Java original, so the reference is the JavaScript at the base (ed99785),
// cited by file and line (HomeRecorder.js:212-285, DirectHomeRecorder.js:296-388 and :430-495, UserPreferences.js:344-361 and the contents, URLContent.js of ddc4554:109-203
// and :489-567), played on the harness's IndexedDB stub (tests/unit/support/browser-stubs.mjs, checked against Chromium by stub-fidelity-cases.cjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore } from '../support/core.mjs';

const plain = (value) => JSON.parse(JSON.stringify(value));
const LOCATION = { databaseName: 'db', objectStore: 'files', keyPathField: 'name' };

function setup() {
  const page = loadCore({ stubs: ['indexedDB'] });
  const { IndexedDBStore } = page;
  const settle = () => page.indexedDB.flush();
  // the databases the store opens, to see them closed once their transaction completed
  const opened = [];
  const open = page.indexedDB.open;
  page.indexedDB.open = (...args) => {
    const request = open(...args);
    request.addEventListener('success', () => opened.push(request.result));
    return request;
  };
  const told = [];
  const observer = (extra = {}) => ({ error: (status, message) => told.push(['error', status, message]), ...extra });
  const fill = (records, location = LOCATION) => {
    let saved = false;
    IndexedDBStore.put(location, () => records[0], observer({ done: () => { saved = true; } }));
    settle();
    for (const record of records.slice(1)) {
      IndexedDBStore.put(location, () => record, observer({ done: () => {} }));
      settle();
    }
    assert.equal(saved, true);
  };
  return { page, IndexedDBStore, settle, opened, told, observer, fill };
}

test('get tells found with the record the key names, and missing for a key with no record; the database is closed when the transaction completes (HomeRecorder.js:249-251, URLContent.js:489-563)', () => {
  const { IndexedDBStore, settle, opened, told, observer, fill } = setup();
  fill([{ name: 'a', content: 'x', digest: 'd' }]);
  const events = [];
  IndexedDBStore.get(LOCATION, 'a', observer({ found: (record) => events.push(['found', plain(record)]), missing: () => events.push(['missing']) }));
  IndexedDBStore.get(LOCATION, 'b', observer({ found: (record) => events.push(['found', plain(record)]), missing: () => events.push(['missing']) }));
  settle();
  assert.deepEqual(events, [['found', { name: 'a', content: 'x', digest: 'd' }], ['missing']]);
  assert.deepEqual(told, []);
  assert.equal(opened.length, 3);
  assert.ok(opened.every((database) => database.closed));
});

test('an object store that does not exist is created with the key field, in a new database and in one that has other stores, which is opened again with the next version (HomeRecorder.js:233-241, URLContent.js:161-170)', () => {
  const { page, IndexedDBStore, settle, told, observer } = setup();
  IndexedDBStore.get(LOCATION, 'a', observer({ found: () => assert.fail('no record'), missing: () => told.push(['missing', 'new database']) }));
  settle();
  assert.deepEqual([page.indexedDB.databases.get('db').version, plain([...page.indexedDB.databases.get('db').stores])], [1, [['files', { keyPath: 'name', records: {} }]]]);
  // a database with another store only
  const request = page.indexedDB.open('other');
  request.addEventListener('upgradeneeded', () => request.result.createObjectStore('first', { keyPath: 'id' }));
  settle();
  IndexedDBStore.get({ databaseName: 'other', objectStore: 'files', keyPathField: 'name' }, 'a', observer({ found: () => assert.fail('no record'), missing: () => told.push(['missing', 'other database']) }));
  settle();
  assert.deepEqual([page.indexedDB.databases.get('other').version, [...page.indexedDB.databases.get('other').stores.keys()]], [2, ['first', 'files']]);
  assert.deepEqual(told, [['missing', 'new database'], ['missing', 'other database']]);
});

test('an object store with no key field is created with out-of-line keys, as the base did with a null key path (URLContent.js:109-155)', () => {
  const { page, IndexedDBStore, settle, observer } = setup();
  IndexedDBStore.get({ databaseName: 'db', objectStore: 'files', keyPathField: null }, 'a', observer({ found: () => {}, missing: () => {} }));
  settle();
  assert.equal(page.indexedDB.databases.get('db').stores.get('files').keyPath, null);
});

test('every operation tells error for a database that cannot be opened, with the status undefined (an IDBRequest has no errorCode) and the name of the database (HomeRecorder.js:228-231, DirectHomeRecorder.js:312-316)', () => {
  const { page, IndexedDBStore, settle, told, observer } = setup();
  const nothing = observer({ found: () => {}, missing: () => {}, done: () => {}, keysReady: () => {}, entry: () => {}, end: () => {} });
  const calls = [
    () => IndexedDBStore.get(LOCATION, 'a', nothing), () => IndexedDBStore.put(LOCATION, () => ({ name: 'a' }), nothing), () => IndexedDBStore.remove(LOCATION, 'a', nothing),
    () => IndexedDBStore.keys(LOCATION, nothing), () => IndexedDBStore.entries(LOCATION, nothing)];
  for (const call of calls) {
    page.indexedDB.failNext('open');
    call();
    settle();
  }
  assert.deepEqual(told, calls.map(() => ['error', undefined, "Can't connect to database db"]));
});

test('get, put, remove and the listings tell the error of their request, with the text of the base ("Can\'t query in", "Can\'t store item in", "Can\'t delete in"), and put leaves the record unwritten (HomeRecorder.js:262-265, DirectHomeRecorder.js:366-370, :470-474, URLContent.js:183-187)', () => {
  const { page, IndexedDBStore, settle, told, observer, fill } = setup();
  fill([{ name: 'a' }]);
  const nothing = observer({ found: () => assert.fail('failed'), missing: () => assert.fail('failed'), done: () => assert.fail('failed'), keysReady: () => assert.fail('failed'), entry: () => assert.fail('failed'), end: () => assert.fail('failed') });
  page.indexedDB.failNext('get');
  IndexedDBStore.get(LOCATION, 'a', nothing);
  settle();
  page.indexedDB.failNext('put');
  IndexedDBStore.put(LOCATION, () => ({ name: 'b' }), nothing);
  settle();
  page.indexedDB.failNext('delete');
  IndexedDBStore.remove(LOCATION, 'a', nothing);
  settle();
  page.indexedDB.failNext('get'); // getAllKeys is a get
  IndexedDBStore.keys(LOCATION, nothing);
  settle();
  delete page.IDBObjectStore.prototype.getAllKeys;
  page.indexedDB.failNext('get'); // the cursor of keys, then of entries
  IndexedDBStore.keys(LOCATION, nothing);
  settle();
  page.indexedDB.failNext('get');
  IndexedDBStore.entries(LOCATION, nothing);
  settle();
  assert.deepEqual(told, [['error', undefined, "Can't query in files"], ['error', undefined, "Can't store item in files"], ['error', undefined, "Can't delete in files"],
    ['error', undefined, "Can't query in files"], ['error', undefined, "Can't query in files"], ['error', undefined, "Can't query in files"]]);
  assert.deepEqual(plain([...page.indexedDB.databases.get('db').stores.get('files').records.keys()]), ['a']);
});

test('without indexedDB every operation tells error with an Error named "indexedDB" and "indexedDB unavailable" (HomeRecorder.js:283-285, DirectHomeRecorder.js:383-384)', () => {
  const { page, IndexedDBStore, told, observer } = setup();
  page.indexedDB = null;
  const nothing = observer({ found: () => {}, missing: () => {}, done: () => {}, keysReady: () => {}, entry: () => {}, end: () => {} });
  IndexedDBStore.get(LOCATION, 'a', nothing);
  IndexedDBStore.put(LOCATION, () => ({ name: 'a' }), nothing);
  IndexedDBStore.remove(LOCATION, 'a', nothing);
  IndexedDBStore.keys(LOCATION, nothing);
  IndexedDBStore.entries(LOCATION, nothing);
  assert.equal(told.length, 5);
  for (const [kind, status, message] of told) {
    assert.deepEqual([kind, status.message, message], ['error', 'indexedDB', 'indexedDB unavailable']);
  }
});

test('an exception of the browser is told as the status, with its message: the reopening of a database refused, a record the store refuses (a missing key) or one that cannot be made, a text thrown (HomeRecorder.js:274-277, URLContent.js:197-201)', () => {
  const { page, IndexedDBStore, settle, told, observer } = setup();
  const request = page.indexedDB.open('db');
  request.addEventListener('upgradeneeded', () => request.result.createObjectStore('other', { keyPath: 'id' }));
  settle();
  const denied = new (vm.runInContext('Error', page))('denied');
  const open = page.indexedDB.open;
  let opened = 0;
  page.indexedDB.open = (...args) => {
    if (++opened === 2) {
      throw denied;
    }
    return open(...args);
  };
  const nothing = observer({ found: () => {}, missing: () => {}, done: () => assert.fail('refused') });
  IndexedDBStore.get(LOCATION, 'a', nothing); // the store is missing: the reopening throws
  settle();
  page.indexedDB.open = open;
  IndexedDBStore.put(LOCATION, () => ({ other: 'no key' }), nothing); // the key path yields nothing
  settle();
  IndexedDBStore.put(LOCATION, () => { throw 'plain text'; }, nothing); // eslint-disable-line no-throw-literal
  settle();
  assert.equal(told.length, 3);
  assert.deepEqual([told[0][1], told[0][2]], [denied, 'denied']);
  assert.deepEqual([told[1][1].name, told[1][2]], ['DataError', "Failed to execute 'put' on 'IDBObjectStore': Evaluating the object store's key path did not yield a value."]);
  assert.deepEqual([told[2][1], told[2][2]], ['plain text', 'plain text']);
});

test('put makes the record once the transaction is open, so that its time is the time of the write, stores it and tells done; abort aborts the transaction, which tells "Can\'t store item in <store>" (URLContent.js:174-192, :241)', () => {
  const { page, IndexedDBStore, settle, told, observer } = setup();
  let made = 0;
  const done = [];
  IndexedDBStore.put(LOCATION, () => { made++; return { name: 'a', date: made }; }, observer({ done: () => done.push('a') }));
  assert.equal(made, 0); // nothing before the database is open
  settle();
  assert.deepEqual([made, done, plain([...page.indexedDB.databases.get('db').stores.get('files').records])], [1, ['a'], [['a', { name: 'a', date: 1 }]]]);
  // abort, once the transaction exists
  const operation = IndexedDBStore.put(LOCATION, () => ({ name: 'b' }), observer({ done: () => assert.fail('aborted') }));
  page.indexedDB.flush(2); // the open request, then the transaction's work is made at once: the put request is pending
  operation.abort();
  settle();
  assert.deepEqual(told, [['error', undefined, "Can't store item in files"]]);
  assert.deepEqual([...page.indexedDB.databases.get('db').stores.get('files').records.keys()], ['a']);
  // abort before the database is open does nothing: the record is stored
  const early = IndexedDBStore.put(LOCATION, () => ({ name: 'c' }), observer({ done: () => done.push('c') }));
  early.abort();
  settle();
  assert.deepEqual(done, ['a', 'c']);
});

test('remove deletes the record of the key, and tells done also for a key with no record (DirectHomeRecorder.js:455-481)', () => {
  const { page, IndexedDBStore, settle, told, observer, fill } = setup();
  fill([{ name: 'a' }, { name: 'b' }]);
  const done = [];
  IndexedDBStore.remove(LOCATION, 'a', observer({ done: () => done.push('a') }));
  IndexedDBStore.remove(LOCATION, 'nobody', observer({ done: () => done.push('nobody') }));
  settle();
  assert.deepEqual(done, ['a', 'nobody']);
  assert.deepEqual([...page.indexedDB.databases.get('db').stores.get('files').records.keys()], ['b']);
  assert.deepEqual(told, []);
});

test('keys lists the keys in the order of the browser, with getAllKeys when it has it and a cursor when it has not, and tells an empty list for an empty store (DirectHomeRecorder.js:345-376)', () => {
  const { page, IndexedDBStore, settle, observer, fill } = setup();
  fill([{ name: 'b' }, { name: 'a' }, { name: 'c' }]);
  const lists = [];
  const empty = { databaseName: 'db', objectStore: 'empty', keyPathField: 'name' };
  const listing = (label) => observer({ keysReady: (keys) => lists.push([label, plain(keys)]) });
  IndexedDBStore.keys(LOCATION, listing('getAllKeys'));
  IndexedDBStore.keys(empty, listing('getAllKeys, empty'));
  settle();
  delete page.IDBObjectStore.prototype.getAllKeys;
  IndexedDBStore.keys(LOCATION, listing('cursor'));
  IndexedDBStore.keys(empty, listing('cursor, empty'));
  settle();
  assert.deepEqual(lists.sort(([a], [b]) => (a < b ? -1 : 1)), [['cursor', ['a', 'b', 'c']], ['cursor, empty', []], ['getAllKeys', ['a', 'b', 'c']], ['getAllKeys, empty', []]]);
});

test('entries tells each record with its key in key order, then end, also for an empty store (HomeRecorder.js:246-262)', () => {
  const { IndexedDBStore, settle, told, observer, fill } = setup();
  fill([{ name: 'b', digest: 'D-b' }, { name: 'a', digest: 'D-a' }]);
  const events = [];
  const watching = observer({ entry: (key, record) => events.push(['entry', key, plain(record)]), end: () => events.push(['end']) });
  IndexedDBStore.entries(LOCATION, watching);
  IndexedDBStore.entries({ databaseName: 'db', objectStore: 'empty', keyPathField: 'name' }, watching);
  settle();
  assert.deepEqual(events, [['entry', 'a', { name: 'a', digest: 'D-a' }], ['entry', 'b', { name: 'b', digest: 'D-b' }], ['end'], ['end']]);
  assert.deepEqual(told, []);
});

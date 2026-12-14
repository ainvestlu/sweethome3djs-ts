// StorageURLs (sh3djs/src/recorder/StorageURLs.ts, the recorder project: page-code wave, plan 4, Task 5, ruling P4-F): the one parser of the
// localstorage:// and indexeddb:// URLs the contents, the preferences and the home recorders read. There is no Java original, so the reference is the
// JavaScript at the base (ed99785), whose five copies of the parsing the cases cite: URLContent.js lines of the contents (the base file of the recorder
// project, 'sh3djs/src/URLContent.js' at ddc4554), HomeRecorder.js:164-168 and :214-221, DirectHomeRecorder.js:282-310, :423-440 and UserPreferences.js:341-344.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, loadWorker } from '../support/core.mjs';
import vm from 'node:vm';

const { StorageURLs } = loadCore();
// the page's objects are made in its realm: compared as JSON
const plain = (value) => JSON.parse(JSON.stringify(value));
const URL_PARAMETERS = (parameters) => parameters.map(([name, value]) => ({ name, value }));

test('the prefixes are the ones of the contents, and a URL is of a kind only when it starts with its prefix', () => {
  const page = loadCore();
  assert.deepEqual([StorageURLs.LOCAL_STORAGE_PREFIX, StorageURLs.INDEXED_DB_PREFIX], ['localstorage://', 'indexeddb://']);
  assert.deepEqual([page.LocalStorageURLContent.LOCAL_STORAGE_PREFIX, page.IndexedDBURLContent.INDEXED_DB_PREFIX], ['localstorage://', 'indexeddb://']);
  assert.deepEqual(['localstorage://k', 'localstorage://', 'x localstorage://k', 'indexeddb://db', 'http://h/'].map((url) => [StorageURLs.isLocalStorage(url), StorageURLs.isIndexedDB(url)]),
    [[true, false], [true, false], [false, false], [false, true], [false, false]]);
});

test('localStorageKey is the URL after the prefix up to a ? that is not its first character, decoded (HomeRecorder.js:166, DirectHomeRecorder.js:284-285, UserPreferences.js:342)', () => {
  assert.equal(StorageURLs.localStorageKey('localstorage://preferences'), 'preferences');
  assert.equal(StorageURLs.localStorageKey('localstorage://my%20home%2Fa?x=1&y=2'), 'my home/a');
  assert.equal(StorageURLs.localStorageKey('localstorage://?x'), '?x'); // a leading ? is part of the key, as `indexOf('?') > 0` says
  assert.equal(StorageURLs.localStorageKey('localstorage://'), '');
  assert.throws(() => StorageURLs.localStorageKey('localstorage://100%'), (ex) => ex.name === 'URIError');
});

test('localStoragePattern is the regular expression of the path, not decoded (HomeRecorder.js:166-167, DirectHomeRecorder.js:284-286)', () => {
  const pattern = StorageURLs.localStoragePattern('localstorage://^home-(.*)\\.sh3x$?ignored');
  assert.equal(Object.prototype.toString.call(pattern), '[object RegExp]');
  assert.equal(pattern.source, '^home-(.*)\\.sh3x$');
  assert.deepEqual(Array.from('home-a b.sh3x'.match(pattern)), ['home-a b.sh3x', 'a b']);
  assert.equal(StorageURLs.localStoragePattern('localstorage://a%20b').source, 'a%20b');
  assert.throws(() => StorageURLs.localStoragePattern('localstorage://(unclosed'), (ex) => ex.name === 'SyntaxError');
});

test('indexedDBTarget reads the three forms: the reading form with a content field, the listing and deleting form, and the writing form (URLContent.js:489-563, HomeRecorder.js:214-221, DirectHomeRecorder.js:296-307, :430-441)', () => {
  assert.deepEqual(plain(StorageURLs.indexedDBTarget('indexeddb://db/files/content?name=k%201&other=2')), {
    databaseName: 'db', objectStore: 'files', contentField: 'content', parameters: URL_PARAMETERS([['name', 'k%201'], ['other', '2']])
  });
  assert.deepEqual(plain(StorageURLs.indexedDBTarget('indexeddb://db/files?name=(.*)\\.recovered')), {
    databaseName: 'db', objectStore: 'files', contentField: null, parameters: URL_PARAMETERS([['name', '(.*)\\.recovered']])
  });
  assert.deepEqual(plain(StorageURLs.indexedDBTarget('indexeddb://db/files?keyPathField=name&contentField=content&dateField=date&name=a%20b')), {
    databaseName: 'db', objectStore: 'files', contentField: null,
    parameters: URL_PARAMETERS([['keyPathField', 'name'], ['contentField', 'content'], ['dateField', 'date'], ['name', 'a%20b']])
  });
  // a value keeps its own = and a parameter with no = after the first is ignored
  assert.deepEqual(plain(StorageURLs.indexedDBTarget('indexeddb://db/s?k=a=b&lone&z=')).parameters, URL_PARAMETERS([['k', 'a=b'], ['z', '']]));
  // the path after the object store is the content field whatever it holds
  assert.equal(StorageURLs.indexedDBTarget('indexeddb://db/s/a/b?k=1').contentField, 'a/b');
});

test('indexedDBTarget is null for a URL that is not indexeddb:// or has no database, no object store, no query or a first parameter with no =', () => {
  for (const url of ['http://h/a', 'localstorage://k', 'x indexeddb://db/s?k=1', 'indexeddb://', 'indexeddb://db', 'indexeddb://db/s', 'indexeddb://db/s/f', 'indexeddb://db/s?k',
    'indexeddb:///s?k=1', 'indexeddb://db//f?k=1', 'indexeddb://db/?k=1', 'indexeddb://db/s/f?', 'indexeddb://db/s?lone&k=1']) {
    assert.equal(StorageURLs.indexedDBTarget(url), null, url);
  }
});

test('indexedDBLocation names the first parameter as the key field; indexedDBKey decodes its value and indexedDBPattern keeps it as the expression of the keys (URLContent.js:497-507, DirectHomeRecorder.js:307-308, :437-441)', () => {
  const target = StorageURLs.indexedDBTarget('indexeddb://db/files/content?name=k%201&other=2');
  assert.deepEqual(plain(StorageURLs.indexedDBLocation(target)), { databaseName: 'db', objectStore: 'files', keyPathField: 'name' });
  assert.equal(StorageURLs.indexedDBKey(target), 'k 1');
  const listing = StorageURLs.indexedDBTarget('indexeddb://db/files?name=^(.*)%20x$&other=2');
  assert.equal(StorageURLs.indexedDBPattern(listing).source, '^(.*)%20x$');
  assert.throws(() => StorageURLs.indexedDBKey(StorageURLs.indexedDBTarget('indexeddb://db/s/f?k=%')), (ex) => ex.name === 'URIError');
  assert.throws(() => StorageURLs.indexedDBPattern(StorageURLs.indexedDBTarget('indexeddb://db/s?k=(')), (ex) => ex.name === 'SyntaxError');
});

test('indexedDBWrite reads the writing form: the fields by name, the key under the key field, the other parameters decoded unless their name ends with Field (URLContent.js:109-155)', () => {
  const target = StorageURLs.indexedDBTarget('indexeddb://db/files?keyPathField=name&contentField=content&dateField=date&name=a%20b&kind=house%2Fplan&extraField=x');
  assert.deepEqual(plain(StorageURLs.indexedDBWrite(target)), {
    location: { databaseName: 'db', objectStore: 'files', keyPathField: 'name' }, contentField: 'content', dateField: 'date', key: 'a b', otherFields: { kind: 'house/plan' }
  });
  // no date field, no key parameter: the record has no key (the browser refuses it), and no key field: the store has out-of-line keys
  assert.deepEqual(plain(StorageURLs.indexedDBWrite(StorageURLs.indexedDBTarget('indexeddb://db/files?keyPathField=name&contentField=content&other=1'))), {
    location: { databaseName: 'db', objectStore: 'files', keyPathField: 'name' }, contentField: 'content', dateField: null, key: null, otherFields: { other: '1' }
  });
  assert.deepEqual(plain(StorageURLs.indexedDBWrite(StorageURLs.indexedDBTarget('indexeddb://db/files?contentField=content&name=k'))), {
    location: { databaseName: 'db', objectStore: 'files', keyPathField: null }, contentField: 'content', dateField: null, key: null, otherFields: { name: 'k' }
  });
  assert.equal(StorageURLs.indexedDBWrite(StorageURLs.indexedDBTarget('indexeddb://db/files?keyPathField=name&name=k')), null); // no content field
  assert.throws(() => StorageURLs.indexedDBWrite(StorageURLs.indexedDBTarget('indexeddb://db/files?keyPathField=name&contentField=c&name=%')), (ex) => ex.name === 'URIError');
});

test('StorageURLs is in the worker, whose scripts load no bridge, no core and no page (ruling P3b-G)', () => {
  const worker = loadWorker();
  assert.equal(vm.runInContext('typeof StorageURLs + typeof IndexedDBStore', worker), 'objectobject');
  assert.equal(vm.runInContext('StorageURLs.localStorageKey("localstorage://a%20b")', worker), 'a b');
});

test('localStorageItem is the URL after the prefix, whole: not decoded, not cut at a ? (UserPreferences.js:342 at ed99785, the key the preferences keep their document under; P4-T5-4)', () => {
  assert.equal(StorageURLs.localStorageItem('localstorage://preferences'), 'preferences');
  assert.equal(StorageURLs.localStorageItem('localstorage://my%20home?x=1'), 'my%20home?x=1');
  assert.equal(StorageURLs.localStorageItem('localstorage://'), '');
});

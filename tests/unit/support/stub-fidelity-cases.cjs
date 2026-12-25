'use strict';
const fs = require('node:fs');
const path = require('node:path');
// The fidelity cases of the unit-test stubs (tests/unit/support/browser-stubs.mjs; page-code wave, plan 3b, ruling P3b-F): each case is a sequence of
// calls of the editor's own code on the browser APIs a stub stands for, and the answers Chromium gives to it (`expected`). Two suites import this module and
// run the same `run` function: tests/unit/support/stub-fidelity.test.mjs in the harness's page, where the stubs answer, and tests/e2e/stub-fidelity.spec.ts
// in the started editor, where Chromium does. Both must give `expected`: a stub that drifts from the browser, or a browser that changes, fails one of them.
//
// A case is { name, stubs, serve, run, expected }:
//   stubs     the optional stubs the unit run installs (loadCore's `stubs`)
//   serve     the unit run only: the files the asynchronous XMLHttpRequest stub serves, by path under ORIGIN (Chromium serves its own, dev/ and lib/)
//   images    the unit run only: the images { width, height } the Image stub loads from a URL under ORIGIN (Chromium loads the file its server has: 30x63 here)
//   failures  the unit run only: the URLs the asynchronous XMLHttpRequest stub fails with a network error (Chromium cannot reach them)
//   cspBlocked the e2e run only: a URL the editor's Content-Security-Policy refuses (connect-src), so Chromium reports a violation the guard of the suite would fail on; a refused request ends
//             as an unreachable server's does (the case's answer), and the suite takes that URL's reports out of the guard's list, after checking they are there
//   answers   the unit run only: the answers { status, text } the stub gives to a POST, by path under ORIGIN (Chromium's server answers by itself)
//   run       a self-contained function (it is sent to Chromium as text: no closure, no import) taking the page's origin and returning plain data, or a promise of it
//   expected  what Chromium returns, as JSON
// The e2e suite runs on Linux (the installed Chromium 1243): the `navigator` case expects its platform.

// The page of the e2e suite: tests/e2e/support/constants.ts DEV_PORT
const ORIGIN = 'http://127.0.0.1:8295';

const CASES = [
  {
    name: 'navigator.platform and userAgent, and the document, as OperatingSystem reads them',
    stubs: ['navigator', 'document'],
    serve: {},
    run: function () {
      return {
        platform: typeof navigator.platform,
        userAgent: typeof navigator.userAgent,
        documentMode: 'documentMode' in document,
        name: OperatingSystem.getName(),
        windows: OperatingSystem.isWindows(),
        macOSX: OperatingSystem.isMacOSX(),
        internetExplorer: OperatingSystem.isInternetExplorer(),
        internetExplorerOrLegacyEdge: OperatingSystem.isInternetExplorerOrLegacyEdge(),
      };
    },
    expected: {
      platform: 'string', userAgent: 'string', documentMode: false, name: 'Linux',
      windows: false, macOSX: false, internetExplorer: false, internetExplorerOrLegacyEdge: false,
    },
  },
  {
    name: 'document.getElementsByTagName("script"), as URLContent.getURL and ZIPTools.getScriptFolder read it',
    stubs: ['document'],
    serve: {},
    run: function (origin) {
      const scripts = document.getElementsByTagName('script');
      const sources = [];
      for (let i = 0; i < scripts.length; i++) {
        sources.push(scripts[i].src.split(origin).join(''));
      }
      const secure = origin.replace('http://', 'https://');
      return {
        sources: sources,
        folder: ZIPTools.getScriptFolder().split(origin).join(''),
        zipFolder: ZIPTools.getScriptFolder('zip.min.js').split(origin).join(''),
        mainFolder: ZIPTools.getScriptFolder('main.js').split(origin).join(''),
        regExpFolder: ZIPTools.getScriptFolder(/sweethome3d\.min\.js$/).split(origin).join(''),
        noScriptFolder: ZIPTools.getScriptFolder('no-such-script.js').split(origin).join(''),
        sameHostOtherScheme: new URLContent(secure + '/lib/a.png').getURL().split(origin).join('<origin>'),
        otherHost: new URLContent('https://elsewhere.test/a.png').getURL(),
        sameScheme: new URLContent(origin + '/b.png').getURL().split(origin).join('<origin>'),
      };
    },
    expected: {
      sources: ['/lib/core.min.js', '/lib/zip.min.js', '/lib/triangulator.min.js', '/lib/graphics2d.min.js', '/lib/recorderworker.min.js', '/lib/three.min.js', '/lib/sweethome3d.min.js', '', '/main.js'],
      folder: '/lib/', zipFolder: '/lib/', mainFolder: '/', regExpFolder: '/lib/', noScriptFolder: '/lib/',
      sameHostOtherScheme: '<origin>/lib/a.png', otherHost: 'https://elsewhere.test/a.png', sameScheme: '<origin>/b.png',
    },
  },
  {
    name: 'an asynchronous XMLHttpRequest with responseType arraybuffer, as ZIPTools.getZIP sends it',
    stubs: ['asyncXMLHttpRequest'],
    serve: { '/lib/zip.min.js': 'a file of the server' },
    run: async function (origin) {
      const kindOf = function (response) {
        if (response === null) {
          return 'null';
        }
        return Object.prototype.toString.call(response) === '[object ArrayBuffer]' ? (response.byteLength > 0 ? 'ArrayBuffer' : 'empty ArrayBuffer') : typeof response;
      };
      const request = function (url, abort) {
        return new Promise(function (resolve) {
          const xhr = new XMLHttpRequest();
          const events = [];
          xhr.open('GET', url, true);
          xhr.responseType = 'arraybuffer';
          xhr.withCredentials = true;
          xhr.overrideMimeType('application/octet-stream');
          xhr.addEventListener('readystatechange', function () {
            events.push('readystatechange ' + xhr.readyState + ' ' + xhr.status + ' ' + kindOf(xhr.response));
          });
          xhr.addEventListener('progress', function (ev) {
            events.push('progress ' + ev.lengthComputable + ' ' + (ev.loaded === ev.total));
          });
          ['load', 'abort', 'loadend'].forEach(function (type) {
            xhr.addEventListener(type, function () {
              events.push(type);
            });
          });
          xhr.addEventListener('loadend', function () {
            resolve({ xhr: xhr, events: events });
          });
          xhr.send();
          if (abort) {
            xhr.abort();
          }
        });
      };
      const settle = function (done) {
        // readystatechange 1 to 3 and the progress events come in a number and an order that depend on the network (Chromium fires the last progress event of a file
        // before readystatechange 4, and none for the body of a 404): only the end of the request is compared, and whether a progress event reported the whole body
        const events = done.events.filter(function (event) {
          return !/^readystatechange [123] /.test(event) && !/^progress /.test(event);
        });
        // the whole body of a file is reported (progress, loaded = total) before the state becomes DONE (XMLHttpRequest Standard, "handle response end-of-body")
        const progressAt = done.events.indexOf('progress true true');
        return { events: events, progress: progressAt >= 0, progressBeforeDone: progressAt >= 0 && progressAt < done.events.indexOf('readystatechange 4 ' + done.xhr.status + ' ArrayBuffer'), after: [done.xhr.readyState, done.xhr.status, kindOf(done.xhr.response)] };
      };
      const done = await Promise.all([request(origin + '/lib/zip.min.js', false), request(origin + '/lib/no-such-file.js', false), request(origin + '/lib/zip.min.js', true)]);
      const answer = { DONE: XMLHttpRequest.DONE, found: settle(done[0]), missing: settle(done[1]), aborted: settle(done[2]) };
      // a 404 may or may not report progress: not compared
      delete answer.missing.progress;
      delete answer.missing.progressBeforeDone;
      return answer;
    },
    expected: {
      DONE: 4,
      found: { events: ['readystatechange 4 200 ArrayBuffer', 'load', 'loadend'], progress: true, progressBeforeDone: true, after: [4, 200, 'ArrayBuffer'] },
      missing: { events: ['readystatechange 4 404 ArrayBuffer', 'load', 'loadend'], after: [4, 404, 'ArrayBuffer'] },
      aborted: { events: ['readystatechange 4 0 null', 'abort', 'loadend'], progress: false, progressBeforeDone: false, after: [0, 0, 'null'] },
    },
  },
  {
    name: 'a synchronous XMLHttpRequest: a document cannot set its responseType (what ZIPTools.getZIP(url, true, ...) meets on the page)',
    stubs: ['asyncXMLHttpRequest'],
    serve: {},
    run: function (origin) {
      const xhr = new XMLHttpRequest();
      xhr.open('GET', origin + '/lib/zip.min.js', false);
      let thrown = null;
      try {
        xhr.responseType = 'arraybuffer';
      } catch (ex) {
        thrown = ex.name;
      }
      // an asynchronous request takes it
      const other = new XMLHttpRequest();
      other.open('GET', origin + '/lib/zip.min.js', true);
      other.responseType = 'arraybuffer';
      return { thrown: thrown, responseTypeAfter: xhr.responseType, asynchronous: other.responseType, readyState: xhr.readyState };
    },
    expected: { thrown: 'InvalidAccessError', responseTypeAfter: '', asynchronous: 'arraybuffer', readyState: 1 },
  },
  {
    name: 'document.fonts, as CoreTools.loadAvailableFontNames reads it',
    stubs: ['navigator', 'document'],
    serve: {},
    run: function () {
      const fonts = document.fonts;
      const names = [];
      CoreTools.loadAvailableFontNames(function (list) {
        list.forEach(function (name) {
          names.push(name);
        });
      });
      return {
        ready: typeof fonts.ready.then,
        // Chromium says true for a family that cannot exist (CSS Font Loading: no font of the list needs loading), so the editor's test of a browser that tells fonts apart
        // (CoreTools.js:379-380 of the base: check of an impossible family is false) fails here and the list of the system is used
        impossibleFamily: fonts.check("12px '@$#%#$@"),
        unknownFamily: fonts.check("12px 'No Such Family Of The Editor'"),
        // handed over at once, not after fonts.ready, and the list of a system that is neither Windows nor Mac OS X
        synchronous: names.length > 0,
        names: names,
      };
    },
    expected: {
      ready: 'function', impossibleFamily: true, unknownFamily: true, synchronous: true,
      names: ['Arial', 'Brush Script MT', 'Courier New', 'Garamond', 'Georgia', 'Helvetica', 'Tahoma', 'Times New Roman', 'Trebuchet MS', 'Verdana'],
    },
  },
  {
    name: 'a canvas and an Image, as ImageTools reads them',
    stubs: ['document', 'canvas'],
    serve: {},
    run: async function () {
      const load = function (url) {
        return new Promise(function (resolve) {
          const image = new Image();
          image.addEventListener('load', function () {
            resolve(image);
          });
          image.src = url;
        });
      };
      const draw = function (color, type) {
        const canvas = document.createElement('canvas');
        canvas.width = 4;
        canvas.height = 4;
        const context = canvas.getContext('2d');
        context.fillStyle = color;
        context.fillRect(0, 0, 4, 4);
        return { canvas: canvas, context: context, url: canvas.toDataURL(type) };
      };
      const resize = function (image, width, height, type) {
        return new Promise(function (resolve) {
          ImageTools.resize(image, width, height, resolve, type);
        });
      };
      const fresh = document.createElement('canvas');
      const translucent = draw('rgba(255, 0, 0, 0.5)');
      const data = translucent.context.getImageData(1, 1, 1, 1).data;
      const opaque = await load(draw('#ff0000').url);
      const half = await load(translucent.url);
      const clear = await load(draw('rgba(0, 0, 0, 0)').url);
      const png = await resize(half, 2, 3);
      const jpeg = await resize(half, 2, 2, 'image/jpeg');
      const other = await resize(half, 2, 2, 'image/bogus');
      const webp = await resize(half, 2, 2, 'image/webp');
      return {
        fresh: [fresh.width, fresh.height],
        sameContext: fresh.getContext('2d') === fresh.getContext('2d'),
        otherContext: fresh.getContext('bogus'),
        pixel: Array.from(data),
        pixels: Object.prototype.toString.call(data),
        sizes: [opaque, half, clear].map(function (image) {
          return [image.width, image.height];
        }),
        withAlpha: [opaque, half, clear].map(function (image) {
          return ImageTools.isImageWithAlpha(image);
        }),
        urls: [draw('#ff0000').url, draw('#ff0000', 'image/jpeg').url, draw('#ff0000', 'image/webp').url, draw('#ff0000', 'image/bogus').url].map(function (url) {
          return url.slice(0, url.indexOf(';'));
        }),
        resized: [png, jpeg, other, webp].map(function (image) {
          return [image.width, image.height, image.src.slice(0, image.src.indexOf(';'))];
        }),
        resizedWithAlpha: [png, jpeg].map(function (image) {
          return ImageTools.isImageWithAlpha(image);
        }),
      };
    },
    expected: {
      fresh: [300, 150], sameContext: true, otherContext: null, pixel: [255, 0, 0, 128], pixels: '[object Uint8ClampedArray]',
      sizes: [[4, 4], [4, 4], [4, 4]], withAlpha: [false, true, true],
      urls: ['data:image/png', 'data:image/jpeg', 'data:image/webp', 'data:image/png'],
      resized: [[2, 3, 'data:image/png'], [2, 2, 'data:image/jpeg'], [2, 2, 'data:image/png'], [2, 2, 'data:image/webp']],
      resizedWithAlpha: [true, false],
    },
  },
  {
    name: 'a Blob, URL.createObjectURL and FileReader, as LocalURLContent reads them',
    stubs: ['blob'],
    serve: {},
    run: async function () {
      const read = function (blob) {
        return new Promise(function (resolve) {
          const reader = new FileReader();
          reader.onload = function () {
            resolve(reader.result);
          };
          reader.readAsDataURL(blob);
        });
      };
      const readText = function (blob) {
        return new Promise(function (resolve) {
          const reader = new FileReader();
          reader.onload = function () {
            resolve(reader.result);
          };
          reader.readAsText(blob);
        });
      };
      const blob = new Blob([new Uint8Array([104, 105])], { type: 'text/plain' });
      const first = URL.createObjectURL(blob);
      return {
        size: blob.size,
        type: blob.type,
        untyped: new Blob(['a']).type,
        urlPrefix: first.slice(0, 5),
        distinctUrls: first !== URL.createObjectURL(blob),
        typed: await read(blob),
        untypedRead: await read(new Blob(['a'])),
        emptyRead: await read(new Blob([])),
        text: await readText(new Blob(['{"a":"\u00f1"}'], { type: 'application/json' })),
        emptyText: await readText(new Blob([])),
        isBlob: blob instanceof Blob,
      };
    },
    expected: {
      distinctUrls: true, emptyRead: 'data:application/octet-stream;base64,', emptyText: '', isBlob: true, size: 2, type: 'text/plain', text: '{"a":"\u00f1"}', typed: 'data:text/plain;base64,aGk=', untyped: '',
      untypedRead: 'data:application/octet-stream;base64,YQ==', urlPrefix: 'blob:',
    },
  },
  {
    name: 'an indexedDB: versions, upgrades, object stores, transactions, put and get, as the local contents use it',
    stubs: ['blob', 'indexedDB'],
    serve: {},
    run: async function () {
      const NAME = 'fidelity-indexed-db';
      const open = function (version) {
        return new Promise(function (resolve) {
          const request = version === undefined ? indexedDB.open(NAME) : indexedDB.open(NAME, version);
          const events = [];
          request.addEventListener('upgradeneeded', function () {
            events.push('upgradeneeded');
            if (version === 2) {
              request.result.createObjectStore('files', { keyPath: 'name' });
              request.result.createObjectStore('outOfLine', { keyPath: null });
            }
          });
          request.addEventListener('error', function () {
            events.push('error ' + request.error.name);
            resolve({ events: events, database: null });
          });
          request.addEventListener('success', function () {
            events.push('success');
            resolve({ events: events, database: request.result });
          });
        });
      };
      const errorName = function (action) {
        try {
          action();
          return 'none';
        } catch (ex) {
          return ex.name;
        }
      };
      const errorText = function (action) {
        try {
          action();
          return 'none';
        } catch (ex) {
          return ex.message;
        }
      };
      const settle = function (transaction, requests) {
        return new Promise(function (resolve) {
          const events = [];
          requests.forEach(function (request, index) {
            request.addEventListener('success', function () {
              events.push('success ' + index);
            });
          });
          transaction.addEventListener('complete', function () {
            events.push('complete');
            resolve(events);
          });
        });
      };
      const answer = {};
      const created = await open();
      answer.created = [created.events, created.database.version, created.database.objectStoreNames.contains('files'), errorName(function () {
        created.database.createObjectStore('late', { keyPath: 'name' });
      })];
      created.database.close();
      answer.afterClose = errorName(function () {
        created.database.transaction('files', 'readonly');
      });
      const upgraded = await open(2);
      const database = upgraded.database;
      answer.upgraded = [upgraded.events, database.version, database.objectStoreNames.contains('files'), database.objectStoreNames.contains('other')];
      const blob = new Blob([new Uint8Array([1, 2, 3])], { type: 'application/octet-stream' });
      const writing = database.transaction('files', 'readwrite');
      const store = writing.objectStore('files');
      const put = store.put({ name: 'k', content: blob, date: 5, other: 'v' });
      const second = store.put({ name: 'k2', content: blob });
      answer.writeEvents = await settle(writing, [put, second]);
      answer.putKey = put.result;
      const reading = database.transaction('files', 'readonly');
      const get = reading.objectStore('files').get('k');
      const missing = reading.objectStore('files').get('nope');
      answer.readEvents = await settle(reading, [get, missing]);
      const record = get.result;
      answer.record = [Object.keys(record).sort(), record.date, record.other, record.content instanceof Blob, record.content === blob, record.content.size, record.content.type, missing.result === undefined];
      answer.errors = {
        noKey: errorName(function () {
          database.transaction('files', 'readwrite').objectStore('files').put({ content: blob });
        }),
        nullKey: errorName(function () {
          database.transaction('files', 'readwrite').objectStore('files').put({ name: null });
        }),
        readOnly: errorName(function () {
          database.transaction('files', 'readonly').objectStore('files').put({ name: 'x' });
        }),
        badGet: errorName(function () {
          database.transaction('files', 'readonly').objectStore('files').get(undefined);
        }),
        outOfLine: errorName(function () {
          database.transaction('outOfLine', 'readwrite').objectStore('outOfLine').put({ name: 'x' });
        }),
        noStore: errorName(function () {
          database.transaction('nope', 'readonly');
        }),
        otherStore: errorName(function () {
          database.transaction('files', 'readonly').objectStore('outOfLine');
        }),
      };
      answer.messages = {
        noKey: errorText(function () {
          database.transaction('files', 'readwrite').objectStore('files').put({ content: blob });
        }),
        nullKey: errorText(function () {
          database.transaction('files', 'readwrite').objectStore('files').put({ name: null });
        }),
      };
      const aborting = database.transaction('files', 'readwrite');
      const aborted = aborting.objectStore('files').put({ name: 'aborted' });
      // an IDBRequest has no errorCode, which the editor's error handlers read (they pass undefined)
      answer.errorCode = 'errorCode' in aborted;
      answer.abortEvents = await new Promise(function (resolve) {
        const events = [];
        aborted.addEventListener('success', function () {
          events.push('success');
        });
        aborted.addEventListener('error', function () {
          events.push('error ' + aborted.error.name);
        });
        aborting.addEventListener('complete', function () {
          events.push('complete');
        });
        aborting.addEventListener('abort', function () {
          events.push('abort');
          resolve(events);
        });
        aborting.abort();
      });
      database.close();
      const lower = await open(1);
      answer.lower = lower.events;
      const reopened = await open();
      answer.reopened = [reopened.events, reopened.database.version];
      reopened.database.close();
      await new Promise(function (resolve) {
        const request = indexedDB.deleteDatabase(NAME);
        request.addEventListener('success', resolve);
      });
      const recreated = await open();
      answer.recreated = [recreated.events, recreated.database.version, recreated.database.objectStoreNames.contains('files')];
      recreated.database.close();
      await new Promise(function (resolve) {
        const request = indexedDB.deleteDatabase(NAME);
        request.addEventListener('success', resolve);
      });
      return answer;
    },
    expected: {
      abortEvents: ['error AbortError', 'abort'],
      afterClose: 'InvalidStateError',
      created: [['upgradeneeded', 'success'], 1, false, 'InvalidStateError'],
      errorCode: false,
      errors: { badGet: 'DataError', noKey: 'DataError', noStore: 'NotFoundError', nullKey: 'DataError', otherStore: 'NotFoundError', outOfLine: 'DataError', readOnly: 'ReadOnlyError' },
      lower: ['error VersionError'],
      messages: {
        noKey: "Failed to execute 'put' on 'IDBObjectStore': Evaluating the object store's key path did not yield a value.",
        nullKey: "Failed to execute 'put' on 'IDBObjectStore': Evaluating the object store's key path yielded a value that is not a valid key.",
      },
      putKey: 'k',
      readEvents: ['success 0', 'success 1', 'complete'],
      record: [['content', 'date', 'name', 'other'], 5, 'v', true, false, 3, 'application/octet-stream', true],
      recreated: [['upgradeneeded', 'success'], 1, false],
      reopened: [['success'], 2],
      upgraded: [['upgradeneeded', 'success'], 2, true, false],
      writeEvents: ['success 0', 'success 1', 'complete'],
    },
  },
  {
    name: 'the local contents on localStorage and IndexedDB, with Blob and FileReader (BlobURLContent, LocalStorageURLContent, IndexedDBURLContent)',
    stubs: ['blob', 'indexedDB', 'localStorage'],
    serve: {},
    run: async function () {
      const NAME = 'fidelity-local-contents';
      const blob = new Blob([new Uint8Array([1, 2, 3, 4])], { type: 'application/octet-stream' });
      const content = new BlobURLContent(blob);
      const write = function (url, name) {
        return new Promise(function (resolve) {
          content.writeBlob(url, name, {
            blobSaved: function (saved, savedName) {
              resolve(['saved', savedName, saved === content]);
            },
            blobError: function (status, error) {
              resolve(['error', typeof status, error]);
            },
          });
        });
      };
      const read = function (stored) {
        return new Promise(function (resolve) {
          stored.getBlob({
            blobReady: function (read) {
              resolve(['ready', read.size, read.type, typeof read.date, read.other === undefined ? 'none' : read.other, typeof read.name]);
            },
            blobError: function (status, error) {
              resolve(['error', status, error]);
            },
            urlError: function (status, error) {
              resolve(['url error', status, error]);
            },
          });
        });
      };
      const answer = {};
      answer.blobContent = [content.getURL().slice(0, 5), content.getBlob() === blob, BlobURLContent.fromBlob(blob) === content, content.getSavedContent()];
      answer.localStorageWrite = await write('localstorage://fidelity-key-%s', 'a b');
      const stored = localStorage.getItem('fidelity-key-a b');
      answer.localStorageData = stored.slice(0, stored.indexOf(',') + 1);
      const fromStorage = new LocalStorageURLContent('localstorage://fidelity-key-a%20b');
      answer.localStorageRead = [await read(fromStorage), fromStorage.isStreamURLReady()];
      answer.localStorageMissing = await read(new LocalStorageURLContent('localstorage://fidelity-no-such-key'));
      answer.notLocalStorage = await read(new LocalStorageURLContent('http://h/a'));
      localStorage.removeItem('fidelity-key-a b');
      const url = 'indexeddb://' + NAME + '/files?keyPathField=name&contentField=content&dateField=date&other=v&name=%s';
      answer.indexedDBWrite = await write(url, 'k 1');
      const fromDatabase = new IndexedDBURLContent('indexeddb://' + NAME + '/files/content?name=k%201');
      answer.beforeRead = fromDatabase.isStreamURLReady();
      answer.indexedDBRead = [await read(fromDatabase), fromDatabase.isStreamURLReady()];
      answer.indexedDBMissing = await read(new IndexedDBURLContent('indexeddb://' + NAME + '/files/content?name=nope'));
      answer.newStore = await read(new IndexedDBURLContent('indexeddb://' + NAME + '/other/content?name=nope'));
      answer.noKey = await write('indexeddb://' + NAME + '/files?keyPathField=name&contentField=content', 'k 2');
      answer.notIndexedDB = await read(new IndexedDBURLContent('http://h/a'));
      await new Promise(function (resolve) {
        const request = indexedDB.deleteDatabase(NAME);
        request.addEventListener('success', resolve);
      });
      return answer;
    },
    expected: {
      beforeRead: false,
      blobContent: ['blob:', true, false, null],
      indexedDBMissing: ['error', -1, 'Blob with key nope not found'],
      indexedDBRead: [['ready', 4, 'application/octet-stream', 'number', 'v', 'undefined'], true],
      indexedDBWrite: ['saved', 'k 1', true],
      localStorageData: 'data:application/octet-stream;base64,',
      localStorageMissing: ['url error', 1, "No key 'fidelity-no-such-key' in localStorage"],
      localStorageRead: [['ready', 4, 'application/octet-stream', 'undefined', 'none', 'undefined'], true],
      localStorageWrite: ['saved', 'a b', true],
      newStore: ['error', -1, 'Blob with key nope not found'],
      noKey: ['error', 'object', "Failed to execute 'put' on 'IDBObjectStore': Evaluating the object store's key path yielded a value that is not a valid key."],
      notIndexedDB: ['url error', 1, 'http://h/a not an indexedDB url'],
      notLocalStorage: ['url error', 1, 'http://h/a not a local storage url'],
    },
  },
  {
    name: 'the keys of localStorage, as HomeRecorder lists its cache of contents with length and key(index); the stored keys are its own properties',
    stubs: ['localStorage'],
    serve: {},
    run: function () {
      localStorage.setItem('fidelity-keys-b', '1');
      localStorage.setItem('fidelity-keys-a', '2');
      const keys = [];
      for (let i = 0; i < localStorage.length; i++) {
        keys.push(localStorage.key(i));
      }
      const answer = {
        listed: keys.filter(function (key) {
          return key.indexOf('fidelity-keys-') === 0;
        }).sort(),
        pastTheEnd: localStorage.key(localStorage.length),
        counted: keys.length === localStorage.length,
        ownKeys: Object.keys(localStorage).filter(function (key) {
          return key.indexOf('fidelity-keys-') === 0;
        }).sort(),
        ownProperty: Object.prototype.hasOwnProperty.call(localStorage, 'fidelity-keys-a'),
        notOwnMethod: Object.prototype.hasOwnProperty.call(localStorage, 'getItem'),
        asProperty: localStorage['fidelity-keys-b'],
      };
      localStorage.removeItem('fidelity-keys-a');
      localStorage.removeItem('fidelity-keys-b');
      return answer;
    },
    expected: {
      counted: true, listed: ['fidelity-keys-a', 'fidelity-keys-b'], pastTheEnd: null,
      ownKeys: ['fidelity-keys-a', 'fidelity-keys-b'], ownProperty: true, notOwnMethod: false, asProperty: '1',
    },
  },
  {
    name: 'an asynchronous GET that cannot be made, as ContentDigestManager.getURLContentDigest sends it',
    stubs: ['asyncXMLHttpRequest'],
    serve: {},
    failures: ['http://127.0.0.1:1/unreachable'],
    cspBlocked: 'http://127.0.0.1:1/unreachable',
    run: function () {
      return new Promise(function (resolve) {
        const request = new XMLHttpRequest();
        const events = [];
        request.open('GET', 'http://127.0.0.1:1/unreachable', true);
        request.responseType = 'arraybuffer';
        ['readystatechange', 'load', 'error', 'abort', 'timeout'].forEach(function (type) {
          request.addEventListener(type, function () {
            events.push(type + ' ' + request.readyState);
          });
        });
        request.addEventListener('loadend', function () {
          events.push('loadend');
          resolve({ events: events, status: request.status, response: request.response });
        });
        request.send();
      });
    },
    expected: { events: ['readystatechange 4', 'error 4', 'loadend'], status: 0, response: null },
  },
  {
    name: 'an asynchronous POST, as LocalURLContent.writeBlob sends it',
    stubs: ['asyncXMLHttpRequest', 'blob'],
    serve: {},
    answers: { '/lib/no-such-file.js': { status: 404, text: 'Not Found' }, '/__csp-report': { status: 204, text: '' } },
    run: async function (origin) {
      const content = new BlobURLContent(new Blob([]));
      const post = function (path) {
        return new Promise(function (resolve) {
          content.writeBlob(origin + path, 'a b', {
            blobSaved: function (saved, name) {
              resolve(['saved', name]);
            },
            blobError: function (status, error) {
              resolve(['error', status, typeof error]);
            },
          });
        });
      };
      return { missing: await post('/lib/no-such-file.js'), noContent: await post('/__csp-report') };
    },
    expected: { missing: ['error', 404, 'string'], noContent: ['error', 204, 'string'] },
  },
  {
    name: 'canvas.toBlob and BlobURLContent.fromImage',
    stubs: ['document', 'canvas', 'blob'],
    serve: {},
    run: async function () {
      const canvas = function (width, height) {
        const made = document.createElement('canvas');
        made.width = width;
        made.height = height;
        made.getContext('2d').fillRect(0, 0, width, height);
        return made;
      };
      const toBlob = function (made, type) {
        return new Promise(function (resolve) {
          made.toBlob(function (blob) {
            resolve(blob === null ? null : [blob.type, blob.size > 0]);
          }, type, 0.7);
        });
      };
      const image = await new Promise(function (resolve) {
        const loaded = new Image();
        loaded.addEventListener('load', function () {
          resolve(loaded);
        });
        loaded.src = canvas(4, 4).toDataURL();
      });
      const fromImage = function (type) {
        return new Promise(function (resolve) {
          BlobURLContent.fromImage(image, type, resolve);
        });
      };
      const jpeg = await fromImage('image/jpeg');
      return {
        types: [await toBlob(canvas(4, 4)), await toBlob(canvas(4, 4), 'image/png'), await toBlob(canvas(4, 4), 'image/jpeg'), await toBlob(canvas(4, 4), 'image/webp'), await toBlob(canvas(4, 4), 'image/bogus')],
        empty: await toBlob(canvas(0, 0)),
        content: [jpeg instanceof BlobURLContent, jpeg.getBlob().type, jpeg.getURL().slice(0, 5), BlobURLContent.fromBlob(jpeg.getBlob()) === jpeg, URLContent.fromURL(jpeg.getURL()) === jpeg],
      };
    },
    expected: {
      content: [true, 'image/jpeg', 'blob:', true, true],
      empty: null,
      types: [['image/png', true], ['image/png', true], ['image/jpeg', true], ['image/webp', true], ['image/png', true]],
    },
  },
  {
    name: 'a 2D canvas context: the matrix, the saved state, the properties and the text metrics, as Graphics2D and FontMetrics drive them',
    stubs: ['document', 'canvas'],
    serve: {},
    run: function () {
      // the browser's trigonometry is not the stub's to the last digit: the matrices are compared to nine places, and -0 is 0
      const round = function (value) {
        return Math.round(value * 1e9) / 1e9 + 0;
      };
      const context = document.createElement('canvas').getContext('2d');
      const matrix = function () {
        const m = context.getTransform();
        return [m.a, m.b, m.c, m.d, m.e, m.f].map(round);
      };
      const steps = [];
      const after = function (call) {
        context.setTransform(1, 0, 0, 1, 0, 0);
        call();
        steps.push(matrix());
      };
      after(function () {
        context.translate(3, 4);
        context.scale(2, 0.5);
        context.translate(-1.5, 2);
      });
      after(function () {
        context.rotate(0.5);
      });
      after(function () {
        context.rotate(Math.PI / 2);
      });
      after(function () {
        context.translate(10, 20);
        context.rotate(-0.3);
        context.scale(0.5, 2);
        context.transform(1, 0.5, 0.25, 1, 3, 4);
      });
      after(function () {
        context.transform(1, 2, 3, 4, 5, 6);
        context.transform(0, 1, -1, 0, 7, 8);
      });
      after(function () {
        context.setTransform(1, 2, 3, 4, 5, 6);
      });
      // an argument that is not a finite number leaves the matrix as it was
      after(function () {
        context.setTransform(2, 0, 0, 2, 1, 1);
        context.translate(NaN, 1);
        context.scale(Infinity, 1);
        context.rotate(NaN);
        context.transform(1, 0, 0, 1, Infinity, 0);
        context.setTransform(1, 0, 0, 1, NaN, 0);
      });
      after(function () {
        context.translate(1, 1);
        context.save();
        context.translate(5, 5);
        context.scale(3, 3);
        context.restore();
        context.restore();
      });
      const state = function () {
        return [context.fillStyle, context.strokeStyle, context.lineWidth, context.lineJoin, context.lineCap, context.miterLimit, context.globalAlpha, context.lineDashOffset, context.imageSmoothingEnabled, context.font, context.getLineDash()];
      };
      const initial = state();
      context.fillStyle = '#336699';
      context.strokeStyle = 'rgba(255, 0, 0, 0.5)';
      context.lineWidth = 3;
      context.lineJoin = 'round';
      context.globalAlpha = 0.5;
      context.setLineDash([1, 2, 3]);
      context.font = 'italic 700 12px Arial';
      const set = state();
      context.save();
      context.fillStyle = '#ff0000';
      context.lineCap = 'square';
      context.lineDashOffset = 4;
      context.setLineDash([]);
      context.font = '10px "Times New Roman"';
      const changed = state();
      // a value the browser does not accept leaves the property as it was
      context.lineWidth = 0;
      context.lineJoin = 'bogus';
      context.lineCap = 'bogus';
      context.miterLimit = -1;
      context.globalAlpha = 2;
      context.fillStyle = 'not a colour';
      context.strokeStyle = 'not a colour';
      context.lineDashOffset = Infinity;
      context.setLineDash([-1]);
      context.font = 'nonsense';
      const ignored = state();
      context.restore();
      const restored = state();
      context.font = '10px monospace';
      const four = context.measureText('abcd');
      const one = context.measureText('a');
      context.font = '0px monospace';
      return {
        steps,
        initial: initial.slice(0, 9),
        set,
        changed,
        ignored,
        restored,
        metrics: {
          ratio: Math.round(four.width / one.width),
          empty: context.measureText('').width,
          ascent: four.fontBoundingBoxAscent > 0,
          descent: four.fontBoundingBoxDescent > 0,
          sameAscent: four.fontBoundingBoxAscent === one.fontBoundingBoxAscent,
          noSize: context.measureText('a').fontBoundingBoxAscent,
        },
      };
    },
    expected: {
      steps: [
        [2, 0, 0, 0.5, 0, 5],
        [0.877582562, 0.479425539, -0.479425539, 0.877582562, 0, 0],
        [0, 1, -1, 0, 0, 0],
        [0.773188451, 0.807576386, 0.710457474, 1.873732952, 13.797166387, 27.199411603],
        [3, 4, -1, -2, 36, 52],
        [1, 2, 3, 4, 5, 6],
        [2, 0, 0, 2, 1, 1],
        [1, 0, 0, 1, 1, 1],
      ],
      initial: ['#000000', '#000000', 1, 'miter', 'butt', 10, 1, 0, true],
      set: ['#336699', 'rgba(255, 0, 0, 0.5)', 3, 'round', 'butt', 10, 0.5, 0, true, 'italic bold 12px Arial', [1, 2, 3, 1, 2, 3]],
      changed: ['#ff0000', 'rgba(255, 0, 0, 0.5)', 3, 'round', 'square', 10, 0.5, 4, true, '10px "Times New Roman"', []],
      ignored: ['#ff0000', 'rgba(255, 0, 0, 0.5)', 3, 'round', 'square', 10, 0.5, 4, true, '10px "Times New Roman"', []],
      restored: ['#336699', 'rgba(255, 0, 0, 0.5)', 3, 'round', 'butt', 10, 0.5, 0, true, 'italic bold 12px Arial', [1, 2, 3, 1, 2, 3]],
      metrics: { ratio: 4, empty: 0, ascent: true, descent: true, sameAscent: true, noSize: 0 },
    },
  },
  {
    name: 'getComputedStyle of a hidden span and of a canvas, and the style that sets them, as Font and Graphics2D read them',
    stubs: ['document', 'getComputedStyle', 'canvas'],
    serve: {},
    run: function () {
      const read = function (element) {
        const computed = getComputedStyle(element);
        return [computed.font, computed.fontStyle, computed.fontWeight, computed.fontSize, computed.fontFamily, computed.color, computed.background];
      };
      const span = document.createElement('span');
      span.style.display = 'none';
      span.style.color = 'rgb(1, 2, 3)';
      span.style.font = 'bold 12px Arial';
      const detached = read(span);
      document.body.appendChild(span);
      const bold = read(span);
      span.style.font = 'italic bold 10px Times New Roman, serif';
      const family = read(span);
      // a font the browser does not accept leaves the style as it was
      span.style.font = 'nonsense';
      const invalid = read(span);
      span.style.fontStyle = 'bogus';
      span.style.fontWeight = 'bogus';
      span.style.fontSize = 'big';
      span.style.color = 'not a colour';
      const invalidParts = read(span);
      span.style.font = '10px sans-serif';
      span.style.fontStyle = 'italic';
      span.style.fontSize = '14px';
      span.style.fontFamily = 'Verdana';
      span.style.fontWeight = '600';
      const parts = read(span);
      span.style.font = 'oblique 700 12.5px "Helvetica Neue", Arial';
      const quoted = read(span);
      const canvas = document.createElement('canvas');
      canvas.style.font = 'italic 700 12px Arial';
      canvas.style.color = '#0a0b0c';
      const canvasDetached = read(canvas);
      document.body.appendChild(canvas);
      return { detached, bold, family, invalid, invalidParts, parts, quoted, canvasDetached, canvas: read(canvas) };
    },
    expected: {
      detached: ['', '', '', '', '', '', ''],
      bold: ['700 12px Arial', 'normal', '700', '12px', 'Arial', 'rgb(1, 2, 3)', 'rgba(0, 0, 0, 0) none repeat scroll 0% 0% / auto padding-box border-box'],
      family: ['italic 700 10px "Times New Roman", serif', 'italic', '700', '10px', '"Times New Roman", serif', 'rgb(1, 2, 3)', 'rgba(0, 0, 0, 0) none repeat scroll 0% 0% / auto padding-box border-box'],
      invalid: ['italic 700 10px "Times New Roman", serif', 'italic', '700', '10px', '"Times New Roman", serif', 'rgb(1, 2, 3)', 'rgba(0, 0, 0, 0) none repeat scroll 0% 0% / auto padding-box border-box'],
      invalidParts: ['italic 700 10px "Times New Roman", serif', 'italic', '700', '10px', '"Times New Roman", serif', 'rgb(1, 2, 3)', 'rgba(0, 0, 0, 0) none repeat scroll 0% 0% / auto padding-box border-box'],
      parts: ['italic 600 14px Verdana', 'italic', '600', '14px', 'Verdana', 'rgb(1, 2, 3)', 'rgba(0, 0, 0, 0) none repeat scroll 0% 0% / auto padding-box border-box'],
      quoted: ['oblique 700 12.5px "Helvetica Neue", Arial', 'oblique', '700', '12.5px', '"Helvetica Neue", Arial', 'rgb(1, 2, 3)', 'rgba(0, 0, 0, 0) none repeat scroll 0% 0% / auto padding-box border-box'],
      canvasDetached: ['', '', '', '', '', '', ''],
      canvas: ['italic 700 12px Arial', 'italic', '700', '12px', 'Arial', 'rgb(10, 11, 12)', 'rgba(0, 0, 0, 0) none repeat scroll 0% 0% / auto padding-box border-box'],
    },
  },
  {
    name: 'a text XMLHttpRequest, asynchronous and synchronous, as TextureManager probes an image\'s transparency',
    stubs: ['asyncXMLHttpRequest'],
    serve: { '/lib/zip.min.js': 'a file of the server' },
    run: async function (origin) {
      const answerOf = function (xhr) {
        return { readyState: xhr.readyState, status: xhr.status, kind: typeof xhr.response, same: xhr.response === xhr.responseText, notEmpty: xhr.response.length > 0, responseType: xhr.responseType };
      };
      const synchronous = function (url) {
        const xhr = new XMLHttpRequest();
        const events = [];
        xhr.open('GET', url, false);
        ['readystatechange', 'load', 'loadend', 'loadstart', 'progress'].forEach(function (type) {
          xhr.addEventListener(type, function () {
            events.push(type + ' ' + xhr.readyState + ' ' + xhr.status);
          });
        });
        xhr.send();
        // everything has happened when send() returns
        return { events: events, answer: answerOf(xhr) };
      };
      const asynchronous = function (url) {
        return new Promise(function (resolve) {
          const xhr = new XMLHttpRequest();
          const events = [];
          xhr.open('GET', url, true);
          ['readystatechange', 'load', 'loadend'].forEach(function (type) {
            xhr.addEventListener(type, function () {
              events.push(type + ' ' + xhr.readyState + ' ' + xhr.status);
            });
          });
          xhr.addEventListener('loadend', function () {
            // readystatechange 1 to 3 depend on the network
            resolve({ events: events.filter(function (event) {
              return !/^readystatechange [123] /.test(event);
            }), answer: answerOf(xhr) });
          });
          xhr.send();
          events.push('sent');
        });
      };
      return {
        syncFound: synchronous(origin + '/lib/zip.min.js'),
        syncMissing: synchronous(origin + '/lib/no-such-file.js'),
        asyncFound: await asynchronous(origin + '/lib/zip.min.js'),
      };
    },
    expected: {
      syncFound: {
        events: ['readystatechange 4 200', 'load 4 200', 'loadend 4 200'],
        answer: { readyState: 4, status: 200, kind: 'string', same: true, notEmpty: true, responseType: '' },
      },
      syncMissing: {
        events: ['readystatechange 4 404', 'load 4 404', 'loadend 4 404'],
        answer: { readyState: 4, status: 404, kind: 'string', same: true, notEmpty: true, responseType: '' },
      },
      asyncFound: {
        events: ['sent', 'readystatechange 4 200', 'load 4 200', 'loadend 4 200'],
        answer: { readyState: 4, status: 200, kind: 'string', same: true, notEmpty: true, responseType: '' },
      },
    },
  },
  {
    name: 'an Image: the list of available images, data URLs of PNG bytes with or without a type, a refused image, removeEventListener, as TextureManager loads textures',
    stubs: ['document', 'canvas'],
    serve: {},
    images: { '/lib/resources/wallOrientation.png': { width: 30, height: 63 } },
    run: async function (origin) {
      // a PNG of 3x2 pixels with an alpha channel, and one with none (the colour type of the IHDR is 6 and 2)
      const RGBA = 'iVBORw0KGgoAAAANSUhEUgAAAAMAAAACCAYAAACddGYaAAAAIklEQVR4nGM4IafRcMJGo+FElEYDwwm5gIYTNgENJ6ICGgCGNgqBPj8JFwAAAABJRU5ErkJggg==';
      const RGB = 'iVBORw0KGgoAAAANSUhEUgAAAAMAAAACCAIAAAASFvFNAAAAHElEQVR4nGM4IadxwkbjRJQGwwm5gBM2ASeiAgBKnAeBHhzJjAAAAABJRU5ErkJggg==';
      const size = function (image) {
        return image.width + 'x' + image.height;
      };
      // the size when src is set, then the first event and the size it finds
      const attempt = function (url, anonymous) {
        return new Promise(function (resolve) {
          const image = new Image();
          if (anonymous) {
            image.crossOrigin = 'anonymous';
          }
          const events = [];
          const listener = function (ev) {
            events.push(ev.type + ' ' + size(image));
            resolve(events);
          };
          image.addEventListener('load', listener);
          image.addEventListener('error', listener);
          image.src = url;
          events.push('src ' + size(image));
        });
      };
      const removed = await new Promise(function (resolve) {
        const image = new Image();
        const calls = [];
        const removedListener = function () {
          calls.push('removed');
        };
        image.addEventListener('load', removedListener);
        image.addEventListener('load', function () {
          calls.push('kept');
          resolve(calls);
        });
        image.removeEventListener('load', removedListener);
        image.removeEventListener('load', removedListener);
        image.src = 'data:image/png;base64,' + RGB;
      });
      const fresh = new Image();
      const before = [size(fresh), fresh.crossOrigin];
      fresh.crossOrigin = 'anonymous';
      return {
        fresh: before,
        crossOrigin: fresh.crossOrigin,
        first: await attempt('data:image/png;base64,' + RGBA),
        available: await attempt('data:image/png;base64,' + RGBA),
        noSlash: await attempt('data:image;base64,' + RGB),
        noSlashAvailable: await attempt('data:image;base64,' + RGB),
        refused: await attempt('data:image;base64,AAAA'),
        refusedAgain: await attempt('data:image;base64,AAAA'),
        served: await attempt(origin + '/lib/resources/wallOrientation.png', true),
        servedAvailable: await attempt(origin + '/lib/resources/wallOrientation.png', true),
        removed: removed,
      };
    },
    expected: {
      fresh: ['0x0', null],
      crossOrigin: 'anonymous',
      first: ['src 0x0', 'load 3x2'],
      available: ['src 3x2', 'load 3x2'],
      noSlash: ['src 0x0', 'load 3x2'],
      noSlashAvailable: ['src 3x2', 'load 3x2'],
      refused: ['src 0x0', 'error 0x0'],
      refusedAgain: ['src 0x0', 'error 0x0'],
      served: ['src 0x0', 'load 30x63'],
      servedAvailable: ['src 30x63', 'load 30x63'],
      removed: ['kept'],
    },
  },
  {
    name: 'crypto.subtle.digest, as ContentDigestManager.computeContentDigest asks for SHA-1 and SHA-256',
    stubs: ['crypto', 'blob'],
    serve: {},
    run: async function () {
      const hex = function (buffer) {
        return Array.from(new Uint8Array(buffer)).map(function (byte) {
          return ('0' + byte.toString(16)).slice(-2);
        }).join('');
      };
      // the digest, or the name of the error the promise was rejected with; `typeof promise.then` and a throw before the promise exists are told apart in `kinds`
      const kinds = [];
      const outcome = async function (algorithm, data) {
        let promise;
        try {
          promise = crypto.subtle.digest(algorithm, data);
        } catch (ex) {
          kinds.push('throws ' + ex.name);
          return 'throws';
        }
        kinds.push(typeof promise.then);
        try {
          return hex(await promise);
        } catch (ex) {
          return ex.name;
        }
      };
      const bytes = new Uint8Array([97, 98, 99]);
      const padded = new Uint8Array([0, 97, 98, 99, 0]);
      const buffer = await crypto.subtle.digest('SHA-1', bytes);
      const answer = {
        shape: [buffer instanceof ArrayBuffer, buffer.byteLength, typeof window.msCrypto, window.crypto === crypto, typeof crypto.subtle.digest],
        base64: btoa(String.fromCharCode.apply(null, new Uint8Array(buffer))),
        sha1: await outcome('SHA-1', bytes),
        sha256Empty: await outcome('SHA-256', new Uint8Array(0)),
        lowerCase: await outcome('sha-1', bytes),
        arrayBuffer: await outcome('SHA-1', bytes.buffer),
        view: await outcome('SHA-1', padded.subarray(1, 4)),
        unsupported: await outcome('MD5', bytes),
        text: await outcome('SHA-1', 'abc'),
      };
      answer.kinds = kinds;
      return answer;
    },
    expected: {
      shape: [true, 20, 'undefined', true, 'function'],
      base64: 'qZk+NkcGgWq6PiVxeFDCbJzQ2J0=',
      sha1: 'a9993e364706816aba3e25717850c26c9cd0d89d',
      sha256Empty: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      lowerCase: 'a9993e364706816aba3e25717850c26c9cd0d89d',
      arrayBuffer: 'a9993e364706816aba3e25717850c26c9cd0d89d',
      view: 'a9993e364706816aba3e25717850c26c9cd0d89d',
      unsupported: 'NotSupportedError',
      text: 'TypeError',
      kinds: ['function', 'function', 'function', 'function', 'function', 'function', 'function'],
    },
  },
  {
    name: 'IndexedDB cursors and getAllKeys, as HomeRecorder and DirectHomeRecorder list the cached contents',
    stubs: ['indexedDB'],
    serve: {},
    run: async function () {
      const name = 'fidelity-cursor';
      const errorName = function (action) {
        try {
          action();
          return 'none';
        } catch (ex) {
          return ex.name;
        }
      };
      await new Promise(function (resolve) {
        indexedDB.deleteDatabase(name).addEventListener('success', resolve);
      });
      const opening = indexedDB.open(name, 1);
      opening.addEventListener('upgradeneeded', function () {
        opening.result.createObjectStore('files', { keyPath: 'name' });
        opening.result.createObjectStore('empty', { keyPath: 'name' });
      });
      const database = await new Promise(function (resolve) {
        opening.addEventListener('success', function () {
          resolve(opening.result);
        });
      });
      const finished = function (transaction) {
        return new Promise(function (resolve) {
          transaction.addEventListener('complete', resolve);
        });
      };
      // keys written out of order, strings and numbers: numbers come first, then the strings
      const writing = database.transaction('files', 'readwrite');
      ['b', 'a', 2, 'c', 1].forEach(function (key) {
        writing.objectStore('files').put({ name: key, digest: 'digest ' + key });
      });
      await finished(writing);
      const events = [];
      const reading = database.transaction('files', 'readonly');
      const keysRequest = reading.objectStore('files').getAllKeys();
      let keys = null;
      keysRequest.addEventListener('success', function () {
        keys = [Array.isArray(keysRequest.result), keysRequest.result.slice()];
      });
      const records = [];
      let continueTwice = null;
      const query = reading.objectStore('files').openCursor();
      query.addEventListener('success', function () {
        const cursor = query.result;
        if (cursor !== null) {
          records.push([cursor.key, cursor.primaryKey, cursor.value.digest, Object.keys(cursor.value).sort()]);
          events.push('record ' + cursor.primaryKey);
          cursor['continue']();
          if (continueTwice === null) {
            continueTwice = errorName(function () {
              cursor['continue']();
            });
          }
        } else {
          events.push('end');
        }
      });
      reading.addEventListener('complete', function () {
        events.push('complete');
      });
      await finished(reading);
      const emptying = database.transaction('empty', 'readonly');
      const emptyQuery = emptying.objectStore('empty').openCursor();
      const emptyEvents = [];
      emptyQuery.addEventListener('success', function () {
        emptyEvents.push(emptyQuery.result);
      });
      const emptyKeys = emptying.objectStore('empty').getAllKeys();
      emptyKeys.addEventListener('success', function () {
        emptyEvents.push(emptyKeys.result.length);
      });
      await finished(emptying);
      database.close();
      return {
        feature: [typeof IDBObjectStore, typeof IDBObjectStore.prototype.getAllKeys, typeof IDBObjectStore.prototype.openCursor],
        keys: keys,
        records: records,
        events: events,
        continueTwice: continueTwice,
        emptyEvents: emptyEvents,
      };
    },
    expected: {
      feature: ['function', 'function', 'function'],
      keys: [true, [1, 2, 'a', 'b', 'c']],
      records: [[1, 1, 'digest 1', ['digest', 'name']], [2, 2, 'digest 2', ['digest', 'name']], ['a', 'a', 'digest a', ['digest', 'name']],
        ['b', 'b', 'digest b', ['digest', 'name']], ['c', 'c', 'digest c', ['digest', 'name']]],
      events: ['record 1', 'record 2', 'record a', 'record b', 'record c', 'end', 'complete'],
      continueTwice: 'InvalidStateError',
      emptyEvents: [null, 0],
    },
  },
  {
    name: 'IndexedDB delete of a record, as DirectHomeRecorder deletes a home and the storage module deletes a record',
    stubs: ['indexedDB'],
    serve: {},
    run: async function () {
      const name = 'fidelity-delete';
      const thrown = function (action) {
        try {
          action();
          return 'none';
        } catch (ex) {
          return [ex.name, ex.message];
        }
      };
      await new Promise(function (resolve) {
        indexedDB.deleteDatabase(name).addEventListener('success', resolve);
      });
      const opening = indexedDB.open(name, 1);
      opening.addEventListener('upgradeneeded', function () {
        opening.result.createObjectStore('files', { keyPath: 'name' });
      });
      const database = await new Promise(function (resolve) {
        opening.addEventListener('success', function () {
          resolve(opening.result);
        });
      });
      const finished = function (transaction) {
        return new Promise(function (resolve) {
          transaction.addEventListener('complete', resolve);
        });
      };
      const writing = database.transaction('files', 'readwrite');
      ['a', 'b'].forEach(function (key) {
        writing.objectStore('files').put({ name: key });
      });
      await finished(writing);
      const deleting = database.transaction('files', 'readwrite');
      const events = [];
      const store = deleting.objectStore('files');
      const present = store['delete']('a');
      present.addEventListener('success', function () {
        events.push(['present', 'success', present.result === undefined]);
      });
      const missing = store['delete']('nobody');
      missing.addEventListener('success', function () {
        events.push(['missing', 'success', missing.result === undefined]);
      });
      const badKey = thrown(function () {
        store['delete']({});
      });
      deleting.addEventListener('complete', function () {
        events.push('complete');
      });
      await finished(deleting);
      const reading = database.transaction('files', 'readonly');
      const readOnly = thrown(function () {
        reading.objectStore('files')['delete']('b');
      });
      let keys = null;
      const keysRequest = reading.objectStore('files').getAllKeys();
      keysRequest.addEventListener('success', function () {
        keys = keysRequest.result;
      });
      await finished(reading);
      database.close();
      return { events: events, badKey: badKey, readOnly: readOnly, keys: keys };
    },
    expected: {
      events: [['present', 'success', true], ['missing', 'success', true], 'complete'],
      badKey: ['DataError', "Failed to execute 'delete' on 'IDBObjectStore': The parameter is not a valid key."],
      readOnly: ['ReadOnlyError', "Failed to execute 'delete' on 'IDBObjectStore': The transaction is read-only."],
      keys: ['b'],
    },
  },
  {
    name: 'a Worker made from a URL: messages both ways, structured clones, terminate and errors, as HomeRecorder saves a home',
    stubs: ['worker', 'blob'],
    serve: { '/lib/zip.min.js': ';', '/fidelity-worker.js': fs.readFileSync(path.join(__dirname, '..', '..', '..', 'dev', 'fidelity-worker.js'), 'utf8') },
    run: async function (origin) {
      // the worker's script is dev/fidelity-worker.js (the page's policy allows the workers of its own origin only, as the recorder's)
      const url = origin + '/fidelity-worker.js';
      const errorName = function (action) {
        try {
          action();
          return 'none';
        } catch (ex) {
          return ex.name;
        }
      };
      const mailbox = function (worker) {
        const box = { messages: [], errors: [], received: 0, wake: null };
        const wake = function () {
          if (box.wake !== null) {
            const resume = box.wake;
            box.wake = null;
            resume();
          }
        };
        box.listener = function (ev) {
          box.received++;
          box.messages.push(ev.data);
          wake();
        };
        worker.addEventListener('message', box.listener);
        worker.addEventListener('error', function (ev) {
          // the error is the test's to read: it must not reach the console
          ev.preventDefault();
          box.errors.push([ev.type, 'message' in ev ? ev.message : 'no message']);
          wake();
        });
        box.take = async function (list) {
          while (list.length === 0) {
            await new Promise(function (resolve) {
              box.wake = resolve;
            });
          }
          return list.shift();
        };
        return box;
      };
      class Greeter {
        constructor() {
          this.name = 'x';
          this.count = 2;
        }

        hello() {
          return 'hello';
        }
      }
      const answer = {};
      const worker = new Worker(url);
      const box = mailbox(worker);
      // posted before the script ran: they wait for it
      worker.postMessage({ kind: 'echo', value: new Greeter(), list: [1, [2]], bytes: new Uint8Array([1, 2, 3]), buffer: new ArrayBuffer(4), blob: new Blob(['abc']), view: new DataView(new ArrayBuffer(6), 1, 3) });
      worker.postMessage({ kind: 'both' });
      answer.ready = (await box.take(box.messages)).scope;
      answer.echo = await box.take(box.messages);
      answer.both = [await box.take(box.messages), await box.take(box.messages)];
      worker.postMessage({ kind: 'back' });
      const back = await box.take(box.messages);
      answer.back = {
        plain: Object.getPrototypeOf(back) === Object.prototype,
        bytes: [back.bytes instanceof Uint8Array, Array.from(back.bytes)],
        buffer: [back.buffer instanceof ArrayBuffer, back.buffer.byteLength],
        blob: [back.blob instanceof Blob, back.blob.size],
        nested: [Object.getPrototypeOf(back.nested) === Object.prototype, Array.isArray(back.nested.list)],
      };
      answer.cloneError = errorName(function () {
        worker.postMessage({ kind: 'echo', value: { run: function () {} } });
      });
      // an error in the worker: the page gets an error event with the exception's message, the worker lives on
      worker.postMessage({ kind: 'throw' });
      answer.thrown = await box.take(box.errors);
      worker.postMessage({ kind: 'import', url: origin + '/lib/zip.min.js', missing: origin + '/lib/no-such-file.js' });
      answer.imports = await box.take(box.messages);
      // the property handler, and a listener that was removed
      worker.removeEventListener('message', box.listener);
      const viaProperty = new Promise(function (resolve) {
        worker.onmessage = function (ev) {
          resolve(ev.data);
        };
      });
      worker.postMessage({ kind: 'other' });
      answer.property = await viaProperty;
      answer.removedListener = box.received;
      // terminate: nothing posted before or after it comes back, and posting to a terminated worker is not an error
      const stopped = new Worker(url);
      const stoppedBox = mailbox(stopped);
      stopped.postMessage({ kind: 'both' });
      stopped.terminate();
      stopped.postMessage({ kind: 'both' });
      const control = new Worker(url);
      const controlBox = mailbox(control);
      control.postMessage({ kind: 'both' });
      await controlBox.take(controlBox.messages);
      await controlBox.take(controlBox.messages);
      await controlBox.take(controlBox.messages);
      answer.terminated = [stoppedBox.messages.length, stoppedBox.errors.length];
      // a script that cannot be fetched: a plain error event
      const missing = new Worker(origin + '/lib/no-such-file.js');
      const missingBox = mailbox(missing);
      answer.missingScript = await missingBox.take(missingBox.errors);
      worker.terminate();
      control.terminate();
      missing.terminate();
      return answer;
    },
    expected: {
      ready: ['object', 'function', 'undefined', 'undefined'],
      echo: {
        kind: 'echo', plain: true, keys: ['name', 'count'], hello: 'undefined', constructorName: 'Object', list: [true, 2, true],
        bytes: [true, [1, 2, 3]], buffer: [true, 4], blob: [true, 3], view: [true, 3, 1],
      },
      both: [{ kind: 'both', via: 'handler' }, { kind: 'both', via: 'listener' }],
      back: { plain: true, bytes: [true, [4, 5]], buffer: [true, 3], blob: [true, 2], nested: [true, true] },
      cloneError: 'DataCloneError',
      thrown: ['error', 'Uncaught Error: boom'],
      imports: { kind: 'import', loaded: 'loaded', missing: 'NetworkError' },
      property: { kind: 'other', via: 'handler' },
      removedListener: 6,
      terminated: [0, 0],
      missingScript: ['error', 'no message'],
    },
  },
  {
    name: 'a template and the nodes Templates and Dom build and read: the content, importNode, the attributes, the text nodes, textContent and the page\'s base URI',
    stubs: ['document', 'blob', 'template'],
    serve: {},
    run: function () {
      const types = (parent) => {
        const found = [];
        for (let child = parent.firstChild; child !== null; child = child.nextSibling) {
          found.push(child.nodeType);
        }
        return found;
      };
      const template = document.createElement('TEMPLATE');
      const div = document.createElement('div');
      div.setAttribute('Title', 'a<b');
      div.setAttribute('data-name', 5);
      div.appendChild(document.createTextNode('x '));
      const bold = document.createElement('b');
      bold.textContent = 'bold';
      div.appendChild(bold);
      const inner = document.createElement('template');
      inner.content.appendChild(document.createTextNode('inner'));
      div.appendChild(inner);
      template.content.appendChild(div);
      const fragment = document.importNode(template.content, true);
      const copy = fragment.firstChild;
      const answer = {
        tagName: template.tagName,
        template: [template.ownerDocument === document, template.content.ownerDocument === document, template.content.nodeType],
        fragment: [fragment.nodeType, fragment.ownerDocument === document, copy.parentNode === fragment, copy.ownerDocument === document, types(fragment)],
        attributes: [div.getAttribute('title'), div.getAttribute('data-name'), div.getAttribute('missing'), div.hasAttribute('TITLE'), div.hasAttribute('missing')],
        text: [copy.firstChild.nodeValue, copy.nodeValue, fragment.nodeValue, types(copy)],
        textContent: [copy.textContent, fragment.textContent, copy.getAttribute('title')],
      };
      copy.setAttribute('title', 'changed');
      copy.firstChild.nodeValue = 'y ';
      answer.independent = [div.getAttribute('title'), div.firstChild.nodeValue, copy.getAttribute('title'), copy.textContent];
      const clone = copy.lastChild;
      answer.nested = [clone.content.firstChild.nodeValue, clone.content.ownerDocument === document, clone.content === inner.content, clone.childNodes.length];
      const holder = document.createElement('div');
      holder.appendChild(fragment);
      answer.moved = [fragment.firstChild === null, holder.firstChild === copy, copy.parentNode === holder];
      holder.appendChild(bold);
      answer.reparented = [bold.parentNode === holder, div.childNodes.length, holder.lastChild === bold];
      holder.removeChild(copy);
      answer.removed = [copy.parentNode === null, holder.firstChild === bold];
      holder.textContent = 'z';
      answer.written = [types(holder), holder.textContent];
      holder.textContent = '';
      answer.emptied = [holder.firstChild === null, holder.textContent];
      const reflected = document.createElement('div');
      const before = reflected.tabIndex;
      reflected.className = 'a b';
      reflected.id = 'i';
      reflected.title = 't';
      reflected.tabIndex = 3;
      answer.reflected = [before, reflected.getAttribute('class'), reflected.getAttribute('id'), reflected.getAttribute('title'), reflected.getAttribute('tabindex'), reflected.tabIndex];
      answer.baseURI = [new URL('lib/a.png', document.baseURI).origin === new URL(document.baseURI).origin, new URL('https://elsewhere.test/a.png', document.baseURI).origin === new URL(document.baseURI).origin];
      return answer;
    },
    expected: {
      tagName: 'TEMPLATE',
      template: [true, false, 11],
      fragment: [11, true, true, true, [1]],
      attributes: ['a<b', '5', null, true, false],
      text: ['x ', null, null, [3, 1, 1]],
      textContent: ['x bold', 'x bold', 'a<b'],
      independent: ['a<b', 'x ', 'changed', 'y bold'],
      nested: ['inner', false, false, 0],
      moved: [true, true, true],
      reparented: [true, 2, true],
      removed: [true, true],
      written: [[3], 'z'],
      emptied: [true, ''],
      reflected: [-1, 'a b', 'i', 't', '3', 3],
      baseURI: [true, false],
    },
  },
];

module.exports = { ORIGIN, CASES };

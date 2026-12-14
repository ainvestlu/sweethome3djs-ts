'use strict';
// The fidelity cases of the unit-test stubs (tests/unit/support/browser-stubs.mjs; page-code wave, plan 3b, ruling P3b-F): each case is a sequence of
// calls of the editor's own code on the browser APIs a stub stands for, and the answers Chromium gives to it (`expected`). Two suites import this module and
// run the same `run` function: tests/unit/support/stub-fidelity.test.mjs in the harness's page, where the stubs answer, and tests/e2e/stub-fidelity.spec.ts
// in the started editor, where Chromium does. Both must give `expected`: a stub that drifts from the browser, or a browser that changes, fails one of them.
//
// A case is { name, stubs, serve, run, expected }:
//   stubs     the optional stubs the unit run installs (loadCore's `stubs`)
//   serve     the unit run only: the files the asynchronous XMLHttpRequest stub serves, by path under ORIGIN (Chromium serves its own, dev/ and lib/)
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
      sources: ['/lib/core.min.js', '/lib/zip.min.js', '/lib/triangulator.min.js', '/lib/graphics2d.min.js', '/lib/recorderworker.min.js', '/lib/sweethome3d.min.js', '', '/main.js'],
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
];

module.exports = { ORIGIN, CASES };

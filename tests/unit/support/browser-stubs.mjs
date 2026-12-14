// tests/unit/support/browser-stubs.mjs: the browser APIs the unit-test harness (core.mjs) puts in the page's global object
// before it runs the page's scripts, because Node's vm context does not have them.
//
// Measured 2026-11-22: every script the page loads before sweethome3d.min.js, and the compiled core, run in a bare vm
// context (only JavaScript's own built-ins, with window and self pointing at the context), so those two names are the only
// ones installed for every test. The others are installed only for the test that names them (loadCore's `stubs` option), each
// with a comment naming the test that needs it and what the browser does that the stub imitates. A stub never stands in for
// code of the page itself.
//
//   always:         window, self
//   'XMLHttpRequest' tests/unit/core/DefaultUserPreferences.test.mjs: the synchronous GET that CoreTools.loadJSON sends for
//                   the JSON resources (localization, furniture and textures catalogues). The stub answers from the files of
//                   sh3djs/resources/ the request names under the folder ZIPTools.getScriptFolder() gives when the page has no
//                   <script> tag (https://www.sweethome3d.com/libjs/, URLContent.js), 404 for any other URL, and records each
//                   URL in `requests`. No asynchronous request: it throws, so a test cannot depend on one by mistake.
//   'localStorage'  the same test: the Web Storage API as a map, with `writes` recording each setItem as [key, value]
//   'setTimeout'    the same test: RecordedUserPreferences.write schedules callbacks to run later (setTimeout and
//                   clearTimeout); the stub only records [callback, delay] in `timers` and never runs them, so no test depends on
//                   the clock
//   'crypto'        tests/unit/core/golden/roundtrip.test.mjs and bin/lib/golden.mjs (through tests/unit/core/golden/homes.mjs):
//                   crypto.randomUUID, which Uuids.randomUUID (sh3djs/src/bridges/Uuids.ts) calls for every id the model makes
//                   itself (HomeObject.createId). The browser returns a random version-4 UUID; the stub returns a seeded
//                   sequence of version-4 UUIDs (the seed 1, then 2, ... in the last group), so that two runs build the
//                   same homes with the same ids. Without it the core falls back to Math.random
//   'clock'         tests/unit/core/model/Camera.test.mjs: the time `new Date()` and `Date.now()` read, which Camera.midday
//                   starts from (Camera.convertTimeToTimeZone started from it before defect 47, and its defect 39 test still
//                   runs it on a stubbed day). The browser reads the system clock; the stub's Date is a subclass of
//                   the page's own Date that takes `clock.now` (milliseconds since the Epoch, set by the test on the page's
//                   `clock`) when it is given no argument, so that a test picks the day the code runs on. Any other use of Date is
//                   the page's own
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const SH3DJS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..', 'sh3djs');
// The folder of the scripts when there is no document (ZIPTools.getScriptFolder, sh3djs/src/URLContent.js:1107-1128)
export const SCRIPT_FOLDER = 'https://www.sweethome3d.com/libjs/';
// The folder the request's path (after SCRIPT_FOLDER + 'resources/') is read from: sh3djs/resources/, what
// bin/build copies into the page's lib/resources/
const FILES_ROOT = path.join(SH3DJS, 'resources');

// A fresh XMLHttpRequest class whose instances answer from files and record the requested URLs in `requests`
function resourceRequestClass(requests) {
  return class ResourceXMLHttpRequest {
    static DONE = 4;
    static requests = requests;

    open(method, url, async) {
      if (async) {
        throw new Error('stub XMLHttpRequest: only synchronous requests are supported');
      }
      this.method = method;
      this.url = url;
    }

    send() {
      requests.push(this.url);
      const file = this.url.startsWith(SCRIPT_FOLDER + 'resources/') ? path.join(FILES_ROOT, this.url.slice((SCRIPT_FOLDER + 'resources/').length)) : null;
      this.readyState = ResourceXMLHttpRequest.DONE;
      if (file !== null && file.startsWith(FILES_ROOT + path.sep) && fs.existsSync(file)) {
        this.status = 200;
        this.statusText = 'OK';
        this.responseText = fs.readFileSync(file, 'utf8');
      } else {
        this.status = 404;
        this.statusText = 'Not Found';
        this.responseText = '';
      }
    }
  };
}

function storage() {
  const values = new Map();
  return {
    writes: [],
    getItem: (key) => (values.has(key) ? values.get(key) : null),
    setItem(key, value) {
      values.set(key, String(value));
      this.writes.push([key, String(value)]);
    },
    removeItem: (key) => values.delete(key),
  };
}

// Version-4 UUIDs (variant 10xx) numbered from 1: 00000000-0000-4000-8000-000000000001, ...
function seededRandomUUID() {
  let next = 1;
  return () => `00000000-0000-4000-8000-${(next++).toString(16).padStart(12, '0')}`;
}

const STUBS = {
  XMLHttpRequest(context) {
    context.XMLHttpRequest = resourceRequestClass([]);
  },
  localStorage(context) {
    context.localStorage = storage();
  },
  crypto(context) {
    context.crypto = { randomUUID: seededRandomUUID() };
  },
  setTimeout(context) {
    context.timers = [];
    context.setTimeout = (callback, delay) => context.timers.push([callback, delay]);
    context.clearTimeout = () => {};
  },
  clock(context) {
    context.clock = { now: 0 };
    // Made in the page's realm, so that its instances are the page's Dates
    context.Date = vm.runInContext(`(function (clock) {
      return class Date extends globalThis.Date {
        constructor(...args) {
          if (args.length === 0) {
            super(clock.now);
          } else {
            super(...args);
          }
        }
        static now() {
          return clock.now;
        }
      };
    })`, context)(context.clock);
  },
};

/**
 * Adds the browser API stubs to a vm context's global object.
 * @param {object} context the contextified global object
 * @param {string[]} [names] the optional stubs to install: 'XMLHttpRequest', 'localStorage', 'setTimeout', 'crypto', 'clock'
 */
export function installBrowserStubs(context, names = []) {
  // The page's scripts read the global object as `window` (and `self`, as in a worker); in a browser both are the global
  context.window = context;
  context.self = context;
  for (const name of names) {
    if (!Object.hasOwn(STUBS, name)) {
      throw new Error(`unit-test harness: no browser stub named ${name} (${Object.keys(STUBS).join(', ')})`);
    }
    STUBS[name](context);
  }
}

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
//                   <script> tag (https://www.sweethome3d.com/libjs/, ZIPTools.ts), 404 for any other URL, and records each
//                   URL in `requests`. No asynchronous request: it throws, so a test cannot depend on one by mistake.
//   'asyncXMLHttpRequest' tests/unit/page/ZIPTools.test.mjs and the fidelity case of tests/unit/support/stub-fidelity-cases.cjs: the asynchronous GET of
//                   ZIPTools.getZIP with responseType "arraybuffer". The stub answers from `xhr.files` (a Map of URL to bytes; 200 and an ArrayBuffer of the
//                   page, any other URL 404 and the ArrayBuffer of a short text, as the browser gives the body of an error page) and delivers each request when
//                   the test calls `xhr.flush()`, with the events the browser fires (readystatechange 2 and 3, progress for a file, readystatechange 4, load, loadend); `abort()` fires
//                   readystatechange 4, abort and loadend at once with status 0 and a null response, then goes back to state 0. `xhr.created` holds every
//                   request made. A synchronous request only opens: it refuses a responseType with InvalidAccessError, as a document's does (the fidelity
//                   case of Chromium's answer), and is never sent, which is all ZIPTools.getZIP(url, true, ...) meets on the page
//   'navigator'     tests/unit/page/OperatingSystem.test.mjs: `navigator.platform` and `navigator.userAgent`, which OperatingSystem reads; a test sets them
//                   on the page's navigator. The browser has both always, as strings (HTML Standard, NavigatorID)
//   'document'      tests/unit/page/URLContent.test.mjs and ZIPTools.test.mjs: `document.getElementsByTagName("script")` (the one call URLContent.getURL and
//                   ZIPTools.getScriptFolder make) answering the scripts of dev/index.html under SCRIPTS_ORIGIN, each with its `src` as the browser gives it (an
//                   absolute URL, "" for a script without a src); `documentMode` is absent, as in every browser but Internet Explorer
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
// The folder of the scripts when there is no document (ZIPTools.getScriptFolder, sh3djs/src/recorder/ZIPTools.ts)
export const SCRIPT_FOLDER = 'https://www.sweethome3d.com/libjs/';
// The origin the page of the e2e suite is served from (tests/e2e/support/constants.ts DEV_PORT): the scripts of the 'document' stub, and what the fidelity cases compare
export const SCRIPTS_ORIGIN = 'http://127.0.0.1:8295';
// What Chromium answers for navigator.userAgent, in the form of its headless build: only a string whose shape matters to OperatingSystem (it looks for "Edge/")
const USER_AGENT = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/0.0.0.0 Safari/537.36';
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

// The src of every <script> tag of an HTML text, in order, outside comments, as the browser's `script.src` gives it: the absolute URL under `origin`, "" for a tag with no src
function scriptSources(html, origin) {
  return Array.from(html.replace(/<!--[\s\S]*?-->/g, '').matchAll(/<script\b([^>]*)>/gi), (match) => {
    const src = /\bsrc\s*=\s*["']([^"']*)["']/i.exec(match[1]);
    return { src: src === null ? '' : new URL(src[1], `${origin}/`).href };
  });
}

// A fresh asynchronous XMLHttpRequest class and the `xhr` control object of a page (see the 'asyncXMLHttpRequest' stub)
function asyncRequestClass(context) {
  const toPage = (bytes) => {
    const copy = new (vm.runInContext('Uint8Array', context))(bytes.length);
    copy.set(bytes);
    return copy.buffer;
  };
  const xhr = {
    files: new Map(),
    created: [],
    pending: [],
    flush() {
      for (const request of xhr.pending.splice(0)) {
        request.deliver();
      }
    },
  };
  class AsyncXMLHttpRequest {
    static DONE = 4;

    constructor() {
      this.readyState = 0;
      this.status = 0;
      this.response = null;
      this.responseTypeValue = '';
      this.withCredentials = false;
      this.listeners = {};
      xhr.created.push(this);
    }

    // As the browser's: a document cannot change the response type of a synchronous request (InvalidAccessError, the page's own DOMException-like Error),
    // which is what ZIPTools.getZIP(url, true, ...) meets on the page. A synchronous request is not sent by this stub (nothing can send one faithfully: the
    // fidelity case holds what the browser does before send).
    get responseType() {
      return this.responseTypeValue;
    }

    set responseType(type) {
      if (this.async === false && this.readyState >= 1) {
        const error = new (vm.runInContext('Error', context))("Failed to set the 'responseType' property on 'XMLHttpRequest': The response type cannot be changed for synchronous requests made from a document.");
        error.name = 'InvalidAccessError';
        throw error;
      }
      this.responseTypeValue = type;
    }

    open(method, url, async) {
      this.method = method;
      this.url = url;
      this.async = async !== false;
      this.setState(1);
    }

    overrideMimeType(mime) {
      this.mime = mime;
    }

    addEventListener(type, listener) {
      (this.listeners[type] ??= []).push(listener);
    }

    send() {
      xhr.pending.push(this);
    }

    abort() {
      const index = xhr.pending.indexOf(this);
      if (index >= 0) {
        xhr.pending.splice(index, 1);
        this.response = null;
        this.status = 0;
        this.setState(4);
        this.fire('abort');
        this.fire('loadend');
      }
      this.readyState = 0;
    }

    // The browser's answer to the request: the file, or a 404 whose body is a short text
    deliver() {
      const bytes = xhr.files.get(this.url);
      const body = bytes === undefined ? Buffer.from('Not Found') : bytes;
      this.status = bytes === undefined ? 404 : 200;
      this.setState(2);
      this.setState(3);
      this.response = toPage(body);
      // Chromium reports the whole body of a file in a last progress event before readystatechange 4, and none for the body of a 404 (measured by the fidelity case)
      if (bytes !== undefined) {
        this.fire('progress', { lengthComputable: true, loaded: body.length, total: body.length });
      }
      this.setState(4);
      this.fire('load');
      this.fire('loadend');
    }

    setState(state) {
      this.readyState = state;
      this.fire('readystatechange');
    }

    fire(type, fields = {}) {
      for (const listener of this.listeners[type] ?? []) {
        listener({ type, target: this, ...fields });
      }
    }
  }
  context.xhr = xhr;
  return AsyncXMLHttpRequest;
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
  asyncXMLHttpRequest(context) {
    context.XMLHttpRequest = asyncRequestClass(context);
  },
  navigator(context) {
    context.navigator = { platform: 'Linux x86_64', userAgent: USER_AGENT };
  },
  document(context) {
    const scripts = scriptSources(fs.readFileSync(path.join(SH3DJS, '..', 'dev', 'index.html'), 'utf8'), SCRIPTS_ORIGIN);
    context.document = { getElementsByTagName: (name) => (name === 'script' ? scripts : []) };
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
 * @param {string[]} [names] the optional stubs to install: 'XMLHttpRequest', 'asyncXMLHttpRequest', 'navigator', 'document', 'localStorage', 'setTimeout', 'crypto', 'clock'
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

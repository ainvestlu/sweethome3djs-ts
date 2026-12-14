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
//                   request made. A POST (what LocalURLContent.writeBlob sends) keeps its `body`, is answered from `xhr.answers` (a Map of URL to { status, text }; 200 and an empty text when the URL has none)
//                   or, for a URL in `xhr.failures`, with a network error (readystatechange 4, status 0, `error`, `loadend`), and reports its `responseText`. A synchronous request only opens: it refuses a responseType with InvalidAccessError, as a document's does (the fidelity
//                   case of Chromium's answer), and is never sent, which is all ZIPTools.getZIP(url, true, ...) meets on the page
//   'navigator'     tests/unit/page/OperatingSystem.test.mjs: `navigator.platform` and `navigator.userAgent`, which OperatingSystem reads; a test sets them
//                   on the page's navigator. The browser has both always, as strings (HTML Standard, NavigatorID)
//   'document'      tests/unit/page/URLContent.test.mjs and ZIPTools.test.mjs: `document.getElementsByTagName("script")` (the one call URLContent.getURL and
//                   ZIPTools.getScriptFolder make) answering the scripts of dev/index.html under SCRIPTS_ORIGIN, each with its `src` as the browser gives it (an
//                   absolute URL, "" for a script without a src); `documentMode` is absent, as in every browser but Internet Explorer. tests/unit/page/CoreTools.test.mjs:
//                   `document.fonts`, the FontFaceSet CoreTools.loadAvailableFontNames asks: `check(font)` answers true for any
//                   font, as Chromium does (even for a family that cannot exist: measured by the fidelity case), `fonts.checked` records every font it was asked, `ready` is a resolved
//                   promise. A test that needs a browser which tells fonts apart (the one the code was written for) replaces `check` itself, or deletes `fonts` to be a browser without one
//   'canvas'        tests/unit/page/ImageTools.test.mjs and the fidelity case of tests/unit/support/stub-fidelity-cases.cjs (needs 'document'): `document.createElement("canvas")`
//                   and `Image`, which ImageTools reads. A canvas is 300x150 until its width and height are set (setting one clears it); its 2D context (the same object at each
//                   getContext("2d"), null for any other type) has fillStyle (an "#rrggbb", "rgb(r, g, b)" or "rgba(r, g, b, a)" colour), fillRect, drawImage (the image's pixels, nearest
//                   neighbour, replace the canvas's: the canvases ImageTools draws on are new) and getImageData (the Uint8ClampedArray of RGBA pixels the browser gives, alpha rounded to 255);
//                   toDataURL(type) answers "data:<image/png, image/jpeg or image/webp; any other type is png>;base64,<n>" and keeps the pixels of that URL (jpeg has no alpha: it flattens
//                   the pixels on black). An Image loads asynchronously (a microtask) the URLs toDataURL made: `width`, `height` and the "load" event, "error" for any other URL
//   'blob'          tests/unit/page/LocalURLContent.test.mjs and the fidelity case of tests/unit/support/stub-fidelity-cases.cjs: `Blob`, `URL.createObjectURL` and `atob`, which are Node's own
//                   (a Blob is cloneable and has size, type and arrayBuffer() as the browser's; Node's object URLs read `blob:nodedata:<uuid>` where Chromium's read
//                   `blob:<origin>/<uuid>`, so a test compares the `blob:` prefix and that each call gives a new URL), and `FileReader` (a stub: `readAsDataURL(blob)` sets `result` to
//                   `data:<the blob's type, application/octet-stream when it has none>;base64,<bytes>` and calls `onload` after the blob is read, asynchronously, as the browser does)
//   'indexedDB'     the same test and fidelity case: `indexedDB.open(name[, version])`, `deleteDatabase(name)`, databases with versions, object stores with a key path, transactions, `put` and `get` of
//                   structured clones. An open request fires `upgradeneeded` (a new database or a higher version) then `success`, or `error` (a lower version: VersionError); a
//                   transaction's requests fire in order and then its `complete`; `abort()` before they fire answers each with an AbortError `error`, then the transaction fires `abort` and never `complete`. Nothing runs by itself: the test calls `indexedDB.flush()`, which delivers the pending events until there are none (`flush(n)`: the first n only).
//                   `indexedDB.failNext(kind)` ('open', 'put' or 'get') makes the next such request fire `error` (the browser has no call of the editor's that fails otherwise); `indexedDB.databases`
//                   holds what is stored (name -> { version, stores: name -> { keyPath, records } }); the page's `indexedDB` can be set to null, as in a browser without it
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
    answers: new Map(),
    failures: new Set(),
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
      this.responseText = '';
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

    send(body) {
      this.body = body;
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
      if (this.method === 'POST') {
        this.deliverPost();
        return;
      }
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

    // The answer to a POST: a status and a text, or a network error (status 0, no load event)
    deliverPost() {
      if (xhr.failures.has(this.url)) {
        this.status = 0;
        this.setState(4);
        this.fire('error');
        this.fire('loadend');
        return;
      }
      const answer = xhr.answers.get(this.url) ?? { status: 200, text: '' };
      this.status = answer.status;
      this.setState(2);
      this.setState(3);
      this.responseText = answer.text;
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

// An "#rgb", "#rrggbb", "rgb(r, g, b)" or "rgba(r, g, b, a)" colour as [r, g, b, a] (alpha rounded to 0-255 as the browser stores it), null for any other text
function parseColor(text) {
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(text);
  if (hex !== null) {
    const digits = hex[1].length === 3 ? [...hex[1]].map((digit) => digit + digit) : hex[1].match(/../g);
    return [...digits.map((digit) => parseInt(digit, 16)), 255];
  }
  const rgb = /^rgba?\((\d+), *(\d+), *(\d+)(?:, *([\d.]+))?\)$/.exec(text);
  return rgb === null ? null : [Number(rgb[1]), Number(rgb[2]), Number(rgb[3]), rgb[4] === undefined ? 255 : Math.round(Number(rgb[4]) * 255)];
}

// The `document.createElement("canvas")` and `Image` of the 'canvas' stub (see the header)
function canvasStubs(context) {
  const decoded = new Map();
  const bytes = (length) => new (vm.runInContext('Uint8ClampedArray', context))(length);
  class Context2D {
    constructor(canvas) {
      this.canvas = canvas;
      this.fillStyle = '#000000';
    }

    fillRect(x, y, width, height) {
      const color = parseColor(this.fillStyle);
      if (color === null) {
        throw new Error(`stub canvas: no colour in fillStyle ${this.fillStyle}`);
      }
      const { canvas } = this;
      for (let row = Math.max(0, y); row < Math.min(canvas.height, y + height); row++) {
        for (let column = Math.max(0, x); column < Math.min(canvas.width, x + width); column++) {
          canvas.pixels.set(color, (row * canvas.width + column) * 4);
        }
      }
    }

    drawImage(image, x, y, width, height) {
      const source = image.decoded;
      if (source === undefined) {
        return;
      }
      const { canvas } = this;
      for (let row = Math.max(0, y); row < Math.min(canvas.height, y + height); row++) {
        for (let column = Math.max(0, x); column < Math.min(canvas.width, x + width); column++) {
          const sourceRow = Math.floor(((row - y) * source.height) / height);
          const sourceColumn = Math.floor(((column - x) * source.width) / width);
          canvas.pixels.set(source.pixels.subarray((sourceRow * source.width + sourceColumn) * 4, (sourceRow * source.width + sourceColumn) * 4 + 4), (row * canvas.width + column) * 4);
        }
      }
    }

    getImageData(x, y, width, height) {
      const { canvas } = this;
      const data = bytes(width * height * 4);
      for (let row = 0; row < height; row++) {
        for (let column = 0; column < width; column++) {
          if (x + column >= 0 && x + column < canvas.width && y + row >= 0 && y + row < canvas.height) {
            const from = ((y + row) * canvas.width + x + column) * 4;
            data.set(canvas.pixels.subarray(from, from + 4), (row * width + column) * 4);
          }
        }
      }
      return { width, height, data };
    }
  }
  class Canvas {
    constructor() {
      this.widthValue = 300;
      this.heightValue = 150;
      this.clear();
    }

    clear() {
      this.pixels = bytes(this.widthValue * this.heightValue * 4);
    }

    get width() {
      return this.widthValue;
    }

    set width(width) {
      this.widthValue = width;
      this.clear();
    }

    get height() {
      return this.heightValue;
    }

    set height(height) {
      this.heightValue = height;
      this.clear();
    }

    getContext(type) {
      this.context ??= new Context2D(this);
      return type === '2d' ? this.context : null;
    }

    // The blob of the canvas's image: the type is the one toDataURL gives; a canvas with no pixel gives null, as Chromium does (the fidelity case). The bytes are a placeholder
    toBlob(callback, type) {
      const mime = ['image/png', 'image/jpeg', 'image/webp'].includes(type) ? type : 'image/png';
      queueMicrotask(() => callback(this.widthValue === 0 || this.heightValue === 0 ? null : new context.Blob([`stub ${mime} ${this.widthValue}x${this.heightValue}`], { type: mime })));
    }

    toDataURL(type) {
      const mime = ['image/png', 'image/jpeg', 'image/webp'].includes(type) ? type : 'image/png';
      const pixels = bytes(this.pixels.length);
      for (let i = 0; i < pixels.length; i += 4) {
        // a JPEG has no alpha: the pixels are flattened on black
        const alpha = mime === 'image/jpeg' ? this.pixels[i + 3] / 255 : 1;
        pixels.set([this.pixels[i] * alpha, this.pixels[i + 1] * alpha, this.pixels[i + 2] * alpha, mime === 'image/jpeg' ? 255 : this.pixels[i + 3]], i);
      }
      const url = `data:${mime};base64,${decoded.size}`;
      decoded.set(url, { width: this.widthValue, height: this.heightValue, pixels });
      return url;
    }
  }
  class StubImage {
    constructor() {
      this.width = 0;
      this.height = 0;
      this.listeners = {};
    }

    addEventListener(type, listener) {
      (this.listeners[type] ??= []).push(listener);
    }

    get src() {
      return this.srcValue ?? '';
    }

    set src(url) {
      this.srcValue = url;
      queueMicrotask(() => {
        this.decoded = decoded.get(url);
        if (this.decoded !== undefined) {
          this.width = this.decoded.width;
          this.height = this.decoded.height;
        }
        for (const listener of this.listeners[this.decoded === undefined ? 'error' : 'load'] ?? []) {
          listener({ type: this.decoded === undefined ? 'error' : 'load', target: this });
        }
      });
    }
  }
  context.Image = StubImage;
  context.document.createElement = (name) => {
    if (name !== 'canvas') {
      throw new Error(`stub document: createElement(${name}): only "canvas" is stubbed`);
    }
    return new Canvas();
  };
}

// The 'blob' stub: Node's Blob and URL.createObjectURL, and a FileReader (see the header)
function blobStubs(context) {
  context.Blob = Blob;
  context.URL = URL;
  context.atob = atob;
  context.FileReader = class FileReader {
    readAsDataURL(blob) {
      blob.arrayBuffer().then((bytes) => {
        this.result = `data:${blob.type === '' ? 'application/octet-stream' : blob.type};base64,${Buffer.from(bytes).toString('base64')}`;
        this.onload();
      });
    }
  };
}

// The 'indexedDB' stub (see the header)
function indexedDBStub(context) {
  const databases = new Map();
  const pending = [];
  const failures = [];
  const PageError = vm.runInContext('Error', context);
  const pageError = (name, message) => {
    const error = new PageError(message);
    error.name = name;
    return error;
  };
  const isKey = (key) => typeof key === 'string' || typeof key === 'number';
  class Request {
    constructor() {
      this.listeners = {};
    }

    addEventListener(type, listener) {
      (this.listeners[type] ??= []).push(listener);
    }

    fire(type) {
      for (const listener of this.listeners[type] ?? []) {
        listener({ type, target: this });
      }
    }
  }
  // A request answered later, in order: the delivery function runs at the next flush
  const deliver = (request, work) => {
    pending.push(() => work(request));
    return request;
  };
  const failed = (kind, request) => {
    if (failures[0] === kind) {
      failures.shift();
      request.error = pageError('UnknownError', `the ${kind} request failed`);
      request.fire('error');
      return true;
    }
    return false;
  };
  class Transaction extends Request {
    constructor(database, name, mode) {
      super();
      this.database = database;
      this.storeName = name;
      this.mode = mode;
      this.finished = false;
      this.aborted = false;
      // a transaction completes after the requests made in the call that made it, which the flush runs first
      pending.push(() => pending.push(() => {
        if (!this.finished) {
          this.finished = true;
          this.fire('complete');
        } else if (this.aborted) {
          this.fire('abort');
        }
      }));
    }

    // A request of this transaction is answered with its work, or with an AbortError once the transaction was aborted (the browser fires error on each pending request)
    request(kind, work) {
      return deliver(new Request(), (request) => {
        if (this.aborted) {
          request.error = pageError('AbortError', 'The transaction was aborted, so the request cannot be fulfilled.');
          request.fire('error');
        } else if (!failed(kind, request)) {
          work(request);
        }
      });
    }

    objectStore(name) {
      if (name !== this.storeName) {
        throw pageError('NotFoundError', `The specified object store '${name}' is not part of this transaction.`);
      }
      const data = this.database.data.stores.get(name);
      const transaction = this;
      return {
        put(value) {
          if (transaction.mode === 'readonly') {
            throw pageError('ReadOnlyError', 'The transaction is read-only.');
          }
          const key = data.keyPath === null ? undefined : value[data.keyPath];
          if (!isKey(key)) {
            // the browser's texts (the fidelity case compares the two of a key path); an object store with no key path asks for the key as a second argument
            throw pageError('DataError', data.keyPath === null
              ? "Failed to execute 'put' on 'IDBObjectStore': The object store uses out-of-line keys and has no key generator and the key parameter was not provided."
              : `Failed to execute 'put' on 'IDBObjectStore': Evaluating the object store's key path ${key === undefined ? 'did not yield a value' : 'yielded a value that is not a valid key'}.`);
          }
          return transaction.request('put', (request) => {
            data.records.set(key, structuredClone(value));
            request.result = key;
            request.fire('success');
          });
        },
        get(key) {
          if (!isKey(key)) {
            throw pageError('DataError', 'The parameter is not a valid key.');
          }
          return transaction.request('get', (request) => {
            request.result = data.records.has(key) ? structuredClone(data.records.get(key)) : undefined;
            request.fire('success');
          });
        },
      };
    }

    abort() {
      if (!this.finished) {
        this.finished = true;
        this.aborted = true;
      }
    }
  }
  class Database {
    constructor(data, upgrading) {
      this.data = data;
      this.upgrading = upgrading;
      this.closed = false;
      this.objectStoreNames = { contains: (name) => data.stores.has(name) };
    }

    get version() {
      return this.data.version;
    }

    createObjectStore(name, options) {
      if (!this.upgrading) {
        throw pageError('InvalidStateError', 'The database is not running a version change transaction.');
      }
      this.data.stores.set(name, { keyPath: options?.keyPath ?? null, records: new Map() });
    }

    transaction(name, mode) {
      if (this.closed) {
        throw pageError('InvalidStateError', 'The database connection is closing.');
      }
      if (!this.data.stores.has(name)) {
        throw pageError('NotFoundError', `One of the specified object stores was not found.`);
      }
      return new Transaction(this, name, mode);
    }

    close() {
      this.closed = true;
    }
  }
  context.indexedDB = {
    databases,
    // Delivers the pending events, the first `count` of them when given (one open request or one request of a transaction each), else until none is left
    flush(count = Infinity) {
      for (let delivered = 0; delivered < count && pending.length > 0; delivered++) {
        pending.shift()();
      }
    },
    failNext(kind) {
      failures.push(kind);
    },
    open(name, version) {
      return deliver(new Request(), (request) => {
        if (failed('open', request)) {
          return;
        }
        let data = databases.get(name);
        if (data !== undefined && version !== undefined && version < data.version) {
          request.error = pageError('VersionError', `The requested version (${version}) is less than the existing version (${data.version}).`);
          request.fire('error');
          return;
        }
        if (data === undefined || (version !== undefined && version > data.version)) {
          data ??= { version: 0, stores: new Map() };
          databases.set(name, data);
          data.version = version ?? 1;
          request.result = new Database(data, true);
          request.fire('upgradeneeded');
        }
        request.result = new Database(data, false);
        request.fire('success');
      });
    },
    deleteDatabase(name) {
      return deliver(new Request(), (request) => {
        databases.delete(name);
        request.fire('success');
      });
    },
  };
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
    // Chromium 1243's FontFaceSet answers true for any family, one that cannot exist included (CSS Font Loading: no font of the list needs loading; the fidelity case measures it)
    const fonts = {
      checked: [],
      check(font) {
        fonts.checked.push(font);
        return true;
      },
      ready: vm.runInContext('Promise.resolve()', context),
    };
    context.document = { getElementsByTagName: (name) => (name === 'script' ? scripts : []), fonts };
  },
  canvas(context) {
    if (context.document === undefined) {
      throw new Error("unit-test harness: the 'canvas' stub needs the 'document' stub before it");
    }
    canvasStubs(context);
  },
  blob(context) {
    blobStubs(context);
  },
  indexedDB(context) {
    indexedDBStub(context);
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
 * @param {string[]} [names] the optional stubs to install: 'XMLHttpRequest', 'asyncXMLHttpRequest', 'navigator', 'document', 'canvas', 'blob', 'indexedDB', 'localStorage', 'setTimeout', 'crypto', 'clock'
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

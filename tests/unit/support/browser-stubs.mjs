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
//                   or, for a URL in `xhr.failures` (a GET too), with a network error (readystatechange 4, status 0, `error`, `loadend`), and reports its `responseText`. A synchronous request refuses a responseType with InvalidAccessError, as a document's does (the fidelity
//                   case of Chromium's answer), which is all ZIPTools.getZIP(url, true, ...) meets on the page; one with no type is answered inside send(), with readystatechange 4, load and loadend and no
//                   other event, as the browser does (the fidelity case), the text of the file as `response` and `responseText` (UTF-8, as the browser decodes a body; an asynchronous request with no
//                   responseType too)
//   'navigator'     tests/unit/page/OperatingSystem.test.mjs: `navigator.platform` and `navigator.userAgent`, which OperatingSystem reads; a test sets them
//                   on the page's navigator. The browser has both always, as strings (HTML Standard, NavigatorID)
//   'document'      tests/unit/page/URLContent.test.mjs and ZIPTools.test.mjs: `document.getElementsByTagName("script")` (the one call URLContent.getURL and
//                   ZIPTools.getScriptFolder make) answering the scripts of page/index.html under SCRIPTS_ORIGIN, each with its `src` as the browser gives it (an
//                   absolute URL, "" for a script without a src); `documentMode` is absent, as in every browser but Internet Explorer. tests/unit/page/CoreTools.test.mjs:
//                   `document.fonts`, the FontFaceSet CoreTools.loadAvailableFontNames asks: `check(font)` answers true for any
//                   font, as Chromium does (even for a family that cannot exist: measured by the fidelity case), `fonts.checked` records every font it was asked, `ready` is a resolved
//                   promise. A test that needs a browser which tells fonts apart (the one the code was written for) replaces `check` itself, or deletes `fonts` to be a browser without one
//   'canvas'        tests/unit/page/ImageTools.test.mjs and the fidelity case of tests/unit/support/stub-fidelity-cases.cjs (needs 'document'): `document.createElement("canvas")`
//                   and `Image`, which ImageTools reads. A canvas is 300x150 until its width and height are set (setting one clears it); its 2D context (the same object at each
//                   getContext("2d"), null for any other type) has fillStyle (an "#rrggbb", "rgb(r, g, b)" or "rgba(r, g, b, a)" colour), fillRect, drawImage (the image's pixels, nearest
//                   neighbour, replace the canvas's: the canvases ImageTools draws on are new) and getImageData (the Uint8ClampedArray of RGBA pixels the browser gives, alpha rounded to 255);
//                   toDataURL(type) answers "data:<image/png, image/jpeg or image/webp; any other type is png>;base64,<n>" and keeps the pixels of that URL (jpeg has no alpha: it flattens
//                   the pixels on black). An Image loads asynchronously (a microtask) the URLs toDataURL made, a data URL of PNG bytes (the size of its IHDR) and the URLs in `imageFiles` (a Map of URL to
//                   { width, height }): `width`, `height` and the "load" event, "error" for any other URL; `crossOrigin` (null), `removeEventListener`, and the list of available images: an image whose
//                   URL was loaded before has its size at once when its src is set, the load event still comes later (the fidelity case)
//                   `document.body` (appendChild: an element appended is attached), and `document.createElement("span")`, an element with a `style` (see 'getComputedStyle')
//   'getComputedStyle' tests/unit/page/Font.test.mjs and Graphics2D.test.mjs and the fidelity cases of tests/unit/support/stub-fidelity-cases.cjs (needs 'document'): `window.getComputedStyle(element)` and the `style`
//                   of an element (a span, or a canvas of the 'canvas' stub). The style takes the font shorthand and fontStyle, fontWeight, fontSize, fontFamily, color and display; the forms of the
//                   editor's own fonts are understood (normal, italic and oblique, normal, bold and 100 to 900, a size in px, a family list), anything else is ignored as an invalid value is (the browser
//                   accepts more: em sizes, small-caps, a line height). A detached element computes to empty texts, as Chromium's does; an attached one computes fontStyle, fontWeight (400 for normal,
//                   700 for bold), fontSize, fontFamily (a name with a space quoted), the font shorthand ("italic 700 12px Arial": the style and the weight left out when normal), color as "rgb(r, g, b)"
//                   and the default background. The defaults of an element with no font (16px, Times New Roman) are the browser's default font, which the editor's own style sheet changes, so they are not stubbed
//   'canvas' (continued) the 2D context records its calls and state changes in `calls` (a method as [name, ...arguments], a property as ["set <name>", value]; measureText and getTransform are not recorded),
//                   keeps the matrix of the canvas specification (translate, scale, rotate, transform and setTransform, arguments that are not finite ignoring the call; `getTransform()` gives { a, b, c, d, e, f }),
//                   saves and restores its state (the matrix and the properties), keeps the properties as the browser does (font, fillStyle, strokeStyle, lineWidth, lineDashOffset, lineJoin, lineCap, miterLimit,
//                   globalAlpha, imageSmoothingEnabled: an invalid value is ignored; a colour is kept as written, where the browser writes "#rrggbb"), and measures text (`measureText`: a width of 0.6 of the size per
//                   character and a font ascent and descent of 0.9 and 0.2 of the size, rounded up: the browser's depend on its fonts, only their relations are the same). The 2D context's `canvas` is its canvas
//   'blob'          tests/unit/page/LocalURLContent.test.mjs and the fidelity case of tests/unit/support/stub-fidelity-cases.cjs: `Blob`, `URL.createObjectURL`, `atob` and `btoa` (TextureManager.test.mjs), which are Node's own
//                   (a Blob is cloneable and has size, type and arrayBuffer() as the browser's; Node's object URLs read `blob:nodedata:<uuid>` where Chromium's read
//                   `blob:<origin>/<uuid>`, so a test compares the `blob:` prefix and that each call gives a new URL), and `FileReader` (a stub: `readAsText(blob)` sets `result` to the blob's UTF-8 text and calls `onload`, asynchronously; `readAsDataURL(blob)` sets `result` to
//                   `data:<the blob's type, application/octet-stream when it has none>;base64,<bytes>` and calls `onload` after the blob is read, asynchronously, as the browser does)
//   'indexedDB'     the same test and fidelity case: `indexedDB.open(name[, version])`, `deleteDatabase(name)`, databases with versions, object stores with a key path, transactions, `put` and `get` of
//                   structured clones. An open request fires `upgradeneeded` (a new database or a higher version) then `success`, or `error` (a lower version: VersionError); a
//                   transaction's requests fire in order and then its `complete`; `abort()` before they fire answers each with an AbortError `error`, then the transaction fires `abort` and never `complete`. Nothing runs by itself: the test calls `indexedDB.flush()`, which delivers the pending events until there are none (`flush(n)`: the first n only).
//                   `indexedDB.failNext(kind)` ('open', 'put', 'get' or 'delete'; getAllKeys and openCursor are 'get') makes the next such request fire `error` (the browser has no call of the editor's that fails otherwise); `indexedDB.databases`
//                   holds what is stored (name -> { version, stores: name -> { keyPath, records } }); the page's `indexedDB` can be set to null, as in a browser without it
//                   `openCursor()` and `getAllKeys()` of an object store (plan 4: HomeRecorder.ts, DirectHomeRecorder.js): the keys in the browser's order (numbers, then strings), a cursor request fires `success` once
//                   per record with { key, primaryKey, value, continue() } and once with a null result (a second continue() before the next `success` throws InvalidStateError), and a transaction completes
//                   only when none of its requests is outstanding; the global `IDBObjectStore` is the class of the stores (its prototype has the methods)
//   'localStorage'  the same test: the Web Storage API as a map, with `writes` recording each setItem as [key, value]; plan 4 (HomeRecorder.listCache): `length` and `key(index)` (null past the end); a Proxy, as a browser's Storage is: the stored keys are its own properties
//   'setTimeout'    the same test: RecordedUserPreferences.write schedules callbacks to run later (setTimeout and
//                   clearTimeout); the stub only records [callback, delay] in `timers` and never runs them, so no test depends on
//                   the clock
//   'crypto'        tests/unit/core/golden/roundtrip.test.mjs and bin/lib/golden.mjs (through tests/unit/core/golden/homes.mjs):
//                   crypto.randomUUID, which Uuids.randomUUID (sh3djs/src/bridges/Uuids.ts) calls for every id the model makes
//                   itself (HomeObject.createId). The browser returns a random version-4 UUID; the stub returns a seeded
//                   sequence of version-4 UUIDs (the seed 1, then 2, ... in the last group), so that two runs build the
//                   same homes with the same ids. Without it the core falls back to Math.random
//                   plan 4 (ContentDigestManager.js): `crypto.subtle.digest(algorithm, data)`, a promise of an ArrayBuffer (SHA-1 and SHA-256, the two names the editor asks for, in any case; a promise that
//                   rejects with NotSupportedError for an unknown algorithm and TypeError for data that is no buffer, as the browser's does); `window.msCrypto` stays absent
//   'worker'        plan 4 (HomeZipWorker, the save worker of Task 6): `Worker(url)` and the control object `workers`. The script (its text from `workers.scripts`, a Map of URL to text, or from a
//                   blob: URL of Node's Blobs) runs asynchronously, in a vm context of its own, whose global has `self`, `onmessage`, `postMessage`, `addEventListener`, `importScripts` (reads `workers.scripts`,
//                   NetworkError for another URL) and `Blob`; `workers.setup(scope)` runs on that global before the script (a test installs stubs there), `workers.created` lists the workers. A message posted before the
//                   script ran waits for it. postMessage in both directions is a structured clone received in the receiver's realm (DataCloneError at once for a function; a class instance arrives plain), delivered
//                   in order, asynchronously (setImmediate). The page's Worker has onmessage, onerror, addEventListener, removeEventListener and terminate (nothing is delivered afterwards, posting is no error).
//                   An exception of the script or of a handler is an `error` event with `message` "Uncaught <name>: <message>" and the worker lives on; a script that cannot be fetched is an `error` event with no message
//   'template'      tests/unit/page/Templates.test.mjs and Dom.test.mjs (plan 6, Task 2; needs 'document', and 'blob' for the `URL` Dom.swingLabel reads) and the fidelity case of tests/unit/support/stub-fidelity-cases.cjs: a
//                   small DOM tree under `document`: `createElement` of any tag (a canvas of the 'canvas' stub stays what it is; a span is a tree element, not the 'document' stub's), `createTextNode`, `createDocumentFragment`,
//                   `importNode(node, deep)` and `baseURI`. Nodes have nodeType (1, 3, 11), ownerDocument, parentNode, firstChild, lastChild, nextSibling, appendChild (a fragment gives up its
//                   children; a node leaves its old parent), removeChild, cloneNode(deep) and textContent (read: the text of the descendants; write: one text node, none for ""); a text node has
//                   `data` and `nodeValue`; an element has tagName (upper case), getAttribute (null when absent), setAttribute (the name in lower case, the value as a string), hasAttribute,
//                   removeAttribute, className, id, title and tabIndex (-1 when no tabindex attribute: the attributes class, id, title and tabindex are what they read and write). A `<template>`
//                   keeps its children in `content`, a fragment of an inert document of its own (its ownerDocument is not `document`), and cloning it clones the content too. No parser: a test builds
//                   a template's content with these calls, as the editor's own code does (the page never parses HTML text, ruling P6-C)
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
import { createHash } from 'node:crypto';
import { types } from 'node:util';
import { resolveObjectURL } from 'node:buffer';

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

    setRequestHeader(name, value) {
      (this.headers ??= {})[name] = value;
    }

    addEventListener(type, listener) {
      (this.listeners[type] ??= []).push(listener);
    }

    send(body) {
      this.body = body;
      if (this.async === false) {
        this.deliverSynchronously();
      } else {
        xhr.pending.push(this);
      }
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
      if (xhr.failures.has(this.url)) {
        // a network error (plan 4, ContentDigestManager.js): readystatechange 4 with status 0 and a null response, `error`, `loadend`, and no `load`
        this.status = 0;
        this.setState(4);
        this.fire('error');
        this.fire('loadend');
        return;
      }
      const bytes = xhr.files.get(this.url);
      const body = bytes === undefined ? Buffer.from('Not Found') : bytes;
      this.status = bytes === undefined ? 404 : 200;
      this.setState(2);
      this.setState(3);
      this.setBody(body);
      // Chromium reports the whole body of a file in a last progress event before readystatechange 4, and none for the body of a 404 (measured by the fidelity case)
      if (bytes !== undefined) {
        this.fire('progress', { lengthComputable: true, loaded: body.length, total: body.length });
      }
      this.setState(4);
      this.fire('load');
      this.fire('loadend');
    }

    // The body as the response type asks: the text (UTF-8, as the browser decodes a body) for no type or "text", the ArrayBuffer otherwise
    setBody(body) {
      if (this.responseTypeValue === '' || this.responseTypeValue === 'text') {
        this.response = body.toString('utf8');
        this.responseText = this.response;
      } else {
        this.response = toPage(body);
      }
    }

    // A synchronous request is answered inside send(): the browser fires readystatechange 4, load and loadend, and none of the other events (measured by the fidelity case)
    deliverSynchronously() {
      const bytes = xhr.files.get(this.url);
      this.status = bytes === undefined ? 404 : 200;
      this.setBody(bytes === undefined ? Buffer.from('Not Found') : bytes);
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

// The Web Storage API: a Proxy, as a browser's Storage is, whose own properties are the stored keys (Object.keys lists them, a key is read as a property)
// and whose methods are not own. A function assigned to it replaces a method (a test's override), any other value stores an item.
function storage() {
  const values = new Map();
  const api = {
    writes: [],
    getItem: (key) => (values.has(key) ? values.get(key) : null),
    // the keys in the order they were first stored, as Chromium numbers them; a key past the end is null
    key: (index) => [...values.keys()][index] ?? null,
    setItem(key, value) {
      values.set(key, String(value));
      this.writes.push([key, String(value)]);
    },
    removeItem: (key) => values.delete(key),
  };
  return new Proxy(api, {
    get: (target, key) => {
      if (key === 'length') {
        return values.size;
      }
      return typeof key === 'string' && values.has(key) && !(key in target) ? values.get(key) : target[key];
    },
    set: (target, key, value, receiver) => {
      if (typeof value === 'function') {
        target[key] = value;
      } else {
        target.setItem.call(receiver, key, value);
      }
      return true;
    },
    has: (target, key) => values.has(key) || key in target,
    ownKeys: () => [...values.keys()],
    getOwnPropertyDescriptor: (target, key) => (typeof key === 'string' && values.has(key)
      ? { value: values.get(key), writable: true, enumerable: true, configurable: true }
      : undefined),
  });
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

// The font of a CSS `font` shorthand or of a canvas's `font`, in the forms the editor writes: `[style] [weight] <size>px <family list>` with a style of normal, italic or oblique and a weight of
// normal, bold or 100 to 900 (anything else is an invalid font, which the browser ignores, and so does this); { style, weight, size, family } with the weight as the computed style gives it
// (400 and 700), or null
function parseFont(text) {
  const match = /^\s*((?:(?:normal|italic|oblique|bold|[1-9]00)\s+)*)(\d+(?:\.\d+)?px)\s+(\S.*?)\s*$/.exec(text);
  if (match === null) {
    return null;
  }
  const font = { style: 'normal', weight: '400', size: match[2], family: normalizeFamily(match[3]) };
  for (const token of match[1].split(/\s+/).filter((part) => part !== '')) {
    if (token === 'italic' || token === 'oblique') {
      font.style = token;
    } else if (token !== 'normal') {
      font.weight = token === 'bold' ? '700' : token;
    }
  }
  return font;
}

// A font family list as the computed style writes it: the names separated by ", ", a name with a space in quotes
function normalizeFamily(text) {
  return text.split(',').map((name) => name.trim().replace(/^(["'])(.*)\1$/, '$2')).map((name) => (/\s/.test(name) ? `"${name}"` : name)).join(', ');
}

// What a CSS colour of the forms the editor writes ("#rrggbb", "rgb(r, g, b)") computes to, or null
function computedColor(text) {
  const color = parseColor(text);
  return color === null || color[3] !== 255 ? null : `rgb(${color[0]}, ${color[1]}, ${color[2]})`;
}

// The default background of a computed style (Chromium: the shorthand's initial values, as the `background` of every element that sets none)
const DEFAULT_BACKGROUND = 'rgba(0, 0, 0, 0) none repeat scroll 0% 0% / auto padding-box border-box';

// The `style` of an element of the 'getComputedStyle' stub: the longhands the editor writes (a value the browser would not accept is ignored)
class StyleDeclaration {
  constructor() {
    this.values = { fontStyle: '', fontWeight: '', fontSize: '', fontFamily: '', color: '', display: '' };
  }

  get font() {
    const { fontStyle, fontWeight, fontSize, fontFamily } = this.values;
    return fontSize === '' ? '' : [fontStyle !== '' ? fontStyle : null, fontWeight !== '' ? fontWeight : null, fontSize, fontFamily].filter((part) => part !== null).join(' ');
  }

  set font(text) {
    if (text === '') {
      Object.assign(this.values, { fontStyle: '', fontWeight: '', fontSize: '', fontFamily: '' });
      return;
    }
    const font = parseFont(text);
    if (font !== null) {
      Object.assign(this.values, { fontStyle: font.style, fontWeight: font.weight, fontSize: font.size, fontFamily: font.family });
    }
  }

  set(name, text, valid) {
    if (text === '' || valid(text)) {
      this.values[name] = text;
    }
  }

  get fontStyle() { return this.values.fontStyle; }
  set fontStyle(text) { this.set('fontStyle', text, (value) => ['normal', 'italic', 'oblique'].includes(value)); }
  get fontWeight() { return this.values.fontWeight; }
  set fontWeight(text) { this.set('fontWeight', text, (value) => value === 'normal' || value === 'bold' || /^[1-9]00$/.test(value)); }
  get fontSize() { return this.values.fontSize; }
  set fontSize(text) { this.set('fontSize', text, (value) => /^\d+(?:\.\d+)?px$/.test(value)); }
  get fontFamily() { return this.values.fontFamily; }
  set fontFamily(text) { this.set('fontFamily', text, (value) => value.trim() !== ''); }
  get color() { return this.values.color; }
  set color(text) { this.set('color', text, (value) => computedColor(value) !== null); }
  get display() { return this.values.display; }
  set display(text) { this.set('display', text, (value) => ['none', 'block', 'inline'].includes(value)); }
}

// The computed style of an element of the 'getComputedStyle' stub: empty texts for a detached element, as Chromium gives
function computedStyleOf(element) {
  if (element.attached !== true) {
    return { font: '', color: '', background: '', fontSize: '', fontFamily: '', fontStyle: '', fontWeight: '' };
  }
  const { values } = element.style;
  const fontStyle = values.fontStyle === '' ? 'normal' : values.fontStyle;
  const fontWeight = values.fontWeight === '' || values.fontWeight === 'normal' ? '400' : values.fontWeight === 'bold' ? '700' : values.fontWeight;
  if (values.fontSize === '' || values.fontFamily === '') {
    throw new Error('stub getComputedStyle: the font of the element is the default font of the page, which is not stubbed: give it a size and a family');
  }
  const { fontSize } = values;
  const fontFamily = normalizeFamily(values.fontFamily);
  const font = [fontStyle !== 'normal' ? fontStyle : null, fontWeight !== '400' ? fontWeight : null, fontSize, fontFamily].filter((part) => part !== null).join(' ');
  return { font, color: values.color === '' ? 'rgb(0, 0, 0)' : computedColor(values.color), background: DEFAULT_BACKGROUND, fontSize, fontFamily, fontStyle, fontWeight };
}

// The font of a canvas's context as the browser writes it back ("italic bold 12px Arial": a weight of 400 left out, 700 as bold)
function canvasFontOf(font) {
  const weight = font.weight === '400' ? null : font.weight === '700' ? 'bold' : font.weight;
  return [font.style !== 'normal' ? font.style : null, weight, font.size, font.family].filter((part) => part !== null).join(' ');
}

// The 2D context of a canvas of the 'canvas' stub: pixels for fillRect, drawImage and getImageData, and the state, the matrix and the recorded calls of Graphics2D (see the header)
function context2DClass(context) {
  const bytes = (length) => new (vm.runInContext('Uint8ClampedArray', context))(length);
  const finite = (...values) => values.every((value) => Number.isFinite(value));
  // the properties of the state and how the browser keeps each: the value it accepts, or undefined for one it ignores
  const PROPERTIES = {
    font: (value) => {
      const font = parseFont(String(value));
      return font === null ? undefined : canvasFontOf(font);
    },
    fillStyle: (value) => (typeof value !== 'string' ? value : parseColor(value) === null ? undefined : value),
    strokeStyle: (value) => (typeof value !== 'string' ? value : parseColor(value) === null ? undefined : value),
    lineWidth: (value) => (Number.isFinite(value) && value > 0 ? value : undefined),
    lineDashOffset: (value) => (Number.isFinite(value) ? value : undefined),
    lineJoin: (value) => (['bevel', 'round', 'miter'].includes(value) ? value : undefined),
    lineCap: (value) => (['butt', 'round', 'square'].includes(value) ? value : undefined),
    miterLimit: (value) => (Number.isFinite(value) && value > 0 ? value : undefined),
    globalAlpha: (value) => (Number.isFinite(value) && value >= 0 && value <= 1 ? value : undefined),
    imageSmoothingEnabled: (value) => Boolean(value),
  };
  class Context2D {
    constructor(canvas) {
      this.canvas = canvas;
      this.calls = [];
      this.state = { font: '10px sans-serif', fillStyle: '#000000', strokeStyle: '#000000', lineWidth: 1, lineDashOffset: 0, lineJoin: 'miter', lineCap: 'butt', miterLimit: 10, globalAlpha: 1, imageSmoothingEnabled: true,
        matrix: [1, 0, 0, 1, 0, 0], lineDash: [] };
      this.saved = [];
    }

    record(...call) {
      this.calls.push(call);
    }

    save() {
      this.record('save');
      this.saved.push({ ...this.state, matrix: [...this.state.matrix], lineDash: [...this.state.lineDash] });
    }

    restore() {
      this.record('restore');
      const state = this.saved.pop();
      if (state !== undefined) {
        this.state = state;
      }
    }

    getTransform() {
      const [a, b, c, d, e, f] = this.state.matrix;
      return { a, b, c, d, e, f };
    }

    setTransform(a, b, c, d, e, f) {
      this.record('setTransform', a, b, c, d, e, f);
      if (finite(a, b, c, d, e, f)) {
        this.state.matrix = [a, b, c, d, e, f];
      }
    }

    transform(a2, b2, c2, d2, e2, f2) {
      this.record('transform', a2, b2, c2, d2, e2, f2);
      if (finite(a2, b2, c2, d2, e2, f2)) {
        const [a, b, c, d, e, f] = this.state.matrix;
        this.state.matrix = [a * a2 + c * b2, b * a2 + d * b2, a * c2 + c * d2, b * c2 + d * d2, a * e2 + c * f2 + e, b * e2 + d * f2 + f];
      }
    }

    translate(x, y) {
      this.record('translate', x, y);
      if (finite(x, y)) {
        const [a, b, c, d, e, f] = this.state.matrix;
        this.state.matrix = [a, b, c, d, a * x + c * y + e, b * x + d * y + f];
      }
    }

    scale(x, y) {
      this.record('scale', x, y);
      if (finite(x, y)) {
        const [a, b, c, d, e, f] = this.state.matrix;
        this.state.matrix = [a * x, b * x, c * y, d * y, e, f];
      }
    }

    rotate(angle) {
      this.record('rotate', angle);
      if (finite(angle)) {
        const [a, b, c, d, e, f] = this.state.matrix;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        this.state.matrix = [a * cos + c * sin, b * cos + d * sin, c * cos - a * sin, d * cos - b * sin, e, f];
      }
    }

    setLineDash(segments) {
      this.record('setLineDash', [...segments]);
      if (finite(...segments) && segments.every((segment) => segment >= 0)) {
        this.state.lineDash = segments.length % 2 === 0 ? [...segments] : [...segments, ...segments];
      }
    }

    getLineDash() {
      return [...this.state.lineDash];
    }

    beginPath() { this.record('beginPath'); }
    closePath() { this.record('closePath'); }
    moveTo(x, y) { this.record('moveTo', x, y); }
    lineTo(x, y) { this.record('lineTo', x, y); }
    quadraticCurveTo(x1, y1, x2, y2) { this.record('quadraticCurveTo', x1, y1, x2, y2); }
    bezierCurveTo(x1, y1, x2, y2, x3, y3) { this.record('bezierCurveTo', x1, y1, x2, y2, x3, y3); }
    stroke() { this.record('stroke'); }
    fill() { this.record('fill'); }
    clip() { this.record('clip'); }
    clearRect(x, y, width, height) { this.record('clearRect', x, y, width, height); }
    strokeText(text, x, y) { this.record('strokeText', text, x, y); }
    fillText(text, x, y) { this.record('fillText', text, x, y); }

    createPattern(image, repetition) {
      this.record('createPattern', image, repetition);
      return { pattern: true, image, repetition };
    }

    measureText(text) {
      const size = Number.parseFloat(parseFont(this.state.font).size);
      return { width: text.length * size * 0.6, fontBoundingBoxAscent: Math.ceil(size * 0.9), fontBoundingBoxDescent: Math.ceil(size * 0.2) };
    }

    fillRect(x, y, width, height) {
      this.record('fillRect', x, y, width, height);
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
      this.record('drawImage', image, ...[x, y, width, height].filter((value) => value !== undefined));
      const source = image.decoded;
      if (source === undefined) {
        return;
      }
      const { canvas } = this;
      const targetWidth = width ?? source.width;
      const targetHeight = height ?? source.height;
      for (let row = Math.max(0, y); row < Math.min(canvas.height, y + targetHeight); row++) {
        for (let column = Math.max(0, x); column < Math.min(canvas.width, x + targetWidth); column++) {
          const sourceRow = Math.floor(((row - y) * source.height) / targetHeight);
          const sourceColumn = Math.floor(((column - x) * source.width) / targetWidth);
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
  for (const [name, accept] of Object.entries(PROPERTIES)) {
    Object.defineProperty(Context2D.prototype, name, {
      get() {
        return this.state[name];
      },
      set(value) {
        this.record(`set ${name}`, value);
        const accepted = accept(value);
        if (accepted !== undefined) {
          this.state[name] = accepted;
        }
      },
    });
  }
  return Context2D;
}

// The `document.createElement("canvas")` and `Image` of the 'canvas' stub (see the header)
function canvasStubs(context) {
  const decoded = new Map();
  const bytes = (length) => new (vm.runInContext('Uint8ClampedArray', context))(length);
  const Context2D = context2DClass(context);
  class Canvas {
    constructor() {
      this.widthValue = 300;
      this.heightValue = 150;
      this.style = new StyleDeclaration();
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
  // The images the stub's Image loads besides those of toDataURL: a data URL whose bytes are a PNG (the size is the IHDR's: the stub does not decode the pixels, so a truncated PNG
  // that the browser refuses loads here), and the URLs a test puts in `context.imageFiles` (URL to { width, height }, as the files a server would serve)
  context.imageFiles = new Map();
  const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  const decodePng = (url) => {
    const match = /^data:[^,;]*;base64,(.*)$/.exec(url);
    const data = match === null ? Buffer.alloc(0) : Buffer.from(match[1], 'base64');
    return data.length >= 24 && PNG_SIGNATURE.every((byte, i) => data[i] === byte) ? { width: data.readUInt32BE(16), height: data.readUInt32BE(20) } : undefined;
  };
  // The list of available images of the HTML Standard: an image whose URL was loaded before has its size at once when its src is set (its load event still comes later)
  const available = new Map();
  class StubImage {
    constructor() {
      this.width = 0;
      this.height = 0;
      this.crossOrigin = null;
      this.listeners = {};
    }

    addEventListener(type, listener) {
      (this.listeners[type] ??= []).push(listener);
    }

    removeEventListener(type, listener) {
      this.listeners[type] = (this.listeners[type] ?? []).filter((registered) => registered !== listener);
    }

    get src() {
      return this.srcValue ?? '';
    }

    set src(url) {
      this.srcValue = url;
      if (available.has(url)) {
        this.width = available.get(url).width;
        this.height = available.get(url).height;
      }
      queueMicrotask(() => {
        this.decoded = decoded.get(url) ?? context.imageFiles.get(url) ?? decodePng(url);
        if (this.decoded !== undefined) {
          this.width = this.decoded.width;
          this.height = this.decoded.height;
          available.set(url, { width: this.width, height: this.height });
        }
        const type = this.decoded === undefined ? 'error' : 'load';
        for (const listener of [...(this.listeners[type] ?? [])]) {
          listener({ type, target: this });
        }
      });
    }
  }
  context.Image = StubImage;
  context.document.elements.canvas = () => new Canvas();
}

// The 'template' stub: a small DOM tree (see the header)
function templateStubs(context) {
  if (context.document === undefined) {
    throw new Error("unit-test harness: the 'template' stub needs the 'document' stub before it");
  }
  const ELEMENT_NODE = 1;
  const TEXT_NODE = 3;
  const FRAGMENT_NODE = 11;
  const mainDocument = context.document;
  const mainCreateElement = mainDocument.createElement;
  const inertDocuments = new WeakMap();
  /** The document that owns a template's content: an inert one of its own, as the HTML Standard's "appropriate template contents owner document" (its own when it already is one). */
  const contentsOwner = (document) => {
    if (document.inert) {
      return document;
    }
    if (!inertDocuments.has(document)) {
      const inert = { inert: true };
      installTree(inert);
      inertDocuments.set(document, inert);
    }
    return inertDocuments.get(document);
  };
  class StubNode {
    constructor(document, nodeType) {
      this.ownerDocument = document;
      this.nodeType = nodeType;
      this.parentNode = null;
      this.childNodes = [];
    }

    get firstChild() {
      return this.childNodes[0] ?? null;
    }

    get lastChild() {
      return this.childNodes[this.childNodes.length - 1] ?? null;
    }

    get nextSibling() {
      return this.parentNode?.childNodes[this.parentNode.childNodes.indexOf(this) + 1] ?? null;
    }

    get nodeValue() {
      return null;
    }

    appendChild(child) {
      for (const moved of child.nodeType === FRAGMENT_NODE ? [...child.childNodes] : [child]) {
        moved.parentNode?.removeChild(moved);
        moved.parentNode = this;
        this.childNodes.push(moved);
      }
      return child;
    }

    removeChild(child) {
      const index = this.childNodes.indexOf(child);
      if (index < 0) {
        throw new Error('stub DOM: removeChild of a node that is not a child');
      }
      this.childNodes.splice(index, 1);
      child.parentNode = null;
      return child;
    }

    get textContent() {
      return this.childNodes.map((child) => child.textContent).join('');
    }

    set textContent(text) {
      for (const child of [...this.childNodes]) {
        this.removeChild(child);
      }
      if (String(text) !== '') {
        this.appendChild(new StubText(this.ownerDocument, String(text)));
      }
    }

    /** A copy owned by `document` (the node's own when omitted); its children too when `deep`. */
    cloneNode(deep, document = this.ownerDocument) {
      const copy = this.shallowCopy(document);
      if (deep) {
        for (const child of this.childNodes) {
          copy.appendChild(child.cloneNode(true, document));
        }
      }
      return copy;
    }
  }
  class StubText extends StubNode {
    constructor(document, data) {
      super(document, TEXT_NODE);
      this.data = data;
    }

    get nodeValue() {
      return this.data;
    }

    set nodeValue(text) {
      this.data = String(text);
    }

    get textContent() {
      return this.data;
    }

    set textContent(text) {
      this.data = String(text);
    }

    shallowCopy(document) {
      return new StubText(document, this.data);
    }
  }
  class StubFragment extends StubNode {
    constructor(document) {
      super(document, FRAGMENT_NODE);
    }

    shallowCopy(document) {
      return new StubFragment(document);
    }
  }
  class StubElement extends StubNode {
    constructor(document, name) {
      super(document, ELEMENT_NODE);
      this.tagName = name.toUpperCase();
      this.attributeValues = new Map();
    }

    getAttribute(name) {
      return this.attributeValues.get(name.toLowerCase()) ?? null;
    }

    setAttribute(name, value) {
      this.attributeValues.set(name.toLowerCase(), String(value));
    }

    hasAttribute(name) {
      return this.attributeValues.has(name.toLowerCase());
    }

    removeAttribute(name) {
      this.attributeValues.delete(name.toLowerCase());
    }

    get className() {
      return this.getAttribute('class') ?? '';
    }

    set className(text) {
      this.setAttribute('class', text);
    }

    get id() {
      return this.getAttribute('id') ?? '';
    }

    set id(text) {
      this.setAttribute('id', text);
    }

    get title() {
      return this.getAttribute('title') ?? '';
    }

    set title(text) {
      this.setAttribute('title', text);
    }

    get tabIndex() {
      return this.hasAttribute('tabindex') ? Number(this.getAttribute('tabindex')) : -1;
    }

    set tabIndex(index) {
      this.setAttribute('tabindex', Math.trunc(Number(index)));
    }

    shallowCopy(document) {
      const copy = new StubElement(document, this.tagName);
      copy.attributeValues = new Map(this.attributeValues);
      return copy;
    }
  }
  class StubTemplate extends StubElement {
    constructor(document) {
      super(document, 'template');
      this.content = new StubFragment(contentsOwner(document));
    }

    shallowCopy(document) {
      const copy = new StubTemplate(document);
      copy.attributeValues = new Map(this.attributeValues);
      return copy;
    }

    // a template's children are its content: cloning it clones the content (into the copy's own inert document)
    cloneNode(deep, document = this.ownerDocument) {
      const copy = this.shallowCopy(document);
      if (deep) {
        for (const child of this.content.childNodes) {
          copy.content.appendChild(child.cloneNode(true, copy.content.ownerDocument));
        }
      }
      return copy;
    }
  }
  function installTree(document, createElement = null) {
    document.createElement = (name) => {
      const lower = String(name).toLowerCase();
      if (createElement !== null && Object.hasOwn(document.elements ?? {}, lower)) {
        return createElement.call(document, lower);
      }
      return lower === 'template' ? new StubTemplate(document) : new StubElement(document, lower);
    };
    document.createTextNode = (text) => new StubText(document, String(text));
    document.createDocumentFragment = () => new StubFragment(document);
    document.importNode = (node, deep) => node.cloneNode(deep === true, document);
  }
  // a span is a tree element like any other here (the 'document' stub's span only holds a style: the fonts' tests)
  delete mainDocument.elements.span;
  installTree(mainDocument, mainCreateElement);
  mainDocument.baseURI = `${SCRIPTS_ORIGIN}/`;
}

// The 'blob' stub: Node's Blob and URL.createObjectURL, and a FileReader (see the header)
function blobStubs(context) {
  context.Blob = Blob;
  context.URL = URL;
  context.atob = atob;
  context.btoa = btoa;
  context.FileReader = class FileReader {
    readAsDataURL(blob) {
      blob.arrayBuffer().then((bytes) => {
        this.result = `data:${blob.type === '' ? 'application/octet-stream' : blob.type};base64,${Buffer.from(bytes).toString('base64')}`;
        this.onload();
      });
    }

    readAsText(blob) {
      blob.arrayBuffer().then((bytes) => {
        this.result = Buffer.from(bytes).toString('utf8');
        this.onload();
      });
    }
  };
}

// The 'worker' stub (see the header): a Worker that runs its script in a vm context of its own, and the control object `workers`
function workerStub(context) {
  const scripts = new Map();
  const pageGlobal = vm.runInContext('globalThis', context);
  const PageError = pageGlobal.Error;
  const workers = {
    // URL -> the text of the script, for `new Worker(url)` (a blob: URL of the page's Blobs is read too) and for importScripts
    scripts,
    // every worker made, the page's side of it
    created: [],
    // called with the global object of each worker before its script runs: a test installs there what the script reads (the stubs of installBrowserStubs, ...)
    setup: () => {},
  };
  context.workers = workers;
  // The structured clone of a message, in the receiver's realm: the browser gives the receiver the objects of its own realm, plain ones (a class instance arrives without its prototype), and throws DataCloneError for a function
  const intoRealm = (value, realm, seen = new Map()) => {
    if (value === null || typeof value !== 'object') {
      return value;
    }
    if (seen.has(value)) {
      return seen.get(value);
    }
    let copy;
    if (value instanceof ArrayBuffer) {
      copy = new realm.Uint8Array(value.byteLength);
      copy.set(new Uint8Array(value));
      copy = copy.buffer;
    } else if (ArrayBuffer.isView(value)) {
      copy = new realm[value.constructor.name](intoRealm(value.buffer, realm, seen), value.byteOffset, value instanceof DataView ? value.byteLength : value.length);
    } else if (Array.isArray(value)) {
      copy = new realm.Array();
      seen.set(value, copy);
      value.forEach((item) => copy.push(intoRealm(item, realm, seen)));
    } else if (Object.getPrototypeOf(value) === Object.prototype) {
      copy = new realm.Object();
      seen.set(value, copy);
      for (const [key, item] of Object.entries(value)) {
        copy[key] = intoRealm(item, realm, seen);
      }
    } else {
      // a Blob stays Node's own
      copy = value;
    }
    seen.set(value, copy);
    return copy;
  };
  const clone = (value, realm) => intoRealm(structuredClone(value), realm);
  // The listeners of a target by event type; the `on<type>` property of the target is called first
  const dispatcher = (target) => {
    const listeners = {};
    return {
      add: (type, listener) => (listeners[type] ??= []).push(listener),
      remove: (type, listener) => {
        const list = listeners[type] ?? [];
        const index = list.indexOf(listener);
        if (index >= 0) {
          list.splice(index, 1);
        }
      },
      // returns the first exception a handler threw (the others still run)
      fire: (type, properties) => {
        const event = { type, target, preventDefault() {}, ...properties };
        let failure;
        for (const listener of [target[`on${type}`], ...(listeners[type] ?? [])]) {
          if (typeof listener === 'function') {
            try {
              listener.call(target, event);
            } catch (error) {
              failure ??= error;
            }
          }
        }
        return failure;
      },
    };
  };
  const scriptText = async (url) => {
    if (scripts.has(url)) {
      return scripts.get(url);
    }
    const blob = resolveObjectURL(url);
    return blob === undefined ? undefined : await blob.text();
  };
  // the message of the error event of a worker that threw, as Chromium words it
  const uncaught = (error) => `Uncaught ${error.name}: ${error.message}`;
  context.Worker = class Worker {
    #terminated = false;
    #loaded = false;
    #inbox = [];
    #scope;
    #scopeGlobal;
    #inside;
    #outside;

    constructor(url) {
      this.#outside = dispatcher(this);
      this.onmessage = null;
      this.onerror = null;
      workers.created.push(this);
      const sandbox = {};
      this.#scope = vm.createContext(sandbox);
      this.#scopeGlobal = vm.runInContext('globalThis', this.#scope);
      this.#inside = dispatcher(sandbox);
      const outside = this.#outside;
      const later = (work) => setImmediate(() => {
        if (!this.#terminated) {
          work();
        }
      });
      sandbox.self = sandbox;
      sandbox.onmessage = null;
      sandbox.Blob = Blob;
      sandbox.postMessage = (data) => {
        const message = clone(data, pageGlobal);
        later(() => outside.fire('message', { data: message }));
      };
      sandbox.addEventListener = this.#inside.add;
      sandbox.removeEventListener = this.#inside.remove;
      sandbox.importScripts = (...urls) => {
        for (const script of urls) {
          if (!scripts.has(script)) {
            const error = new PageError(`Failed to execute 'importScripts' on 'WorkerGlobalScope': The script at '${script}' failed to load.`);
            error.name = 'NetworkError';
            throw error;
          }
          vm.runInContext(scripts.get(script), this.#scope, { filename: script });
        }
      };
      later(async () => {
        const text = await scriptText(String(url));
        if (this.#terminated) {
          return;
        }
        if (text === undefined) {
          // a script that cannot be fetched is a plain error event, with no message
          outside.fire('error', {});
          return;
        }
        workers.setup(sandbox);
        try {
          vm.runInContext(text, this.#scope, { filename: String(url) });
        } catch (error) {
          // an error inside the worker reaches the page as an error event with the exception's message; the worker lives on
          outside.fire('error', { message: uncaught(error) });
        }
        this.#loaded = true;
        this.#drain();
      });
    }

    // the messages posted before the script ran wait for it, then arrive one by one
    #drain() {
      while (this.#loaded && this.#inbox.length > 0) {
        const data = this.#inbox.shift();
        setImmediate(() => {
          if (!this.#terminated) {
            const failure = this.#inside.fire('message', { data });
            if (failure !== undefined) {
              this.#outside.fire('error', { message: uncaught(failure) });
            }
          }
        });
      }
    }

    postMessage(data) {
      // the clone is made at once, so that a message the browser cannot clone throws here
      const message = clone(data, this.#scopeGlobal);
      if (!this.#terminated) {
        this.#inbox.push(message);
        this.#drain();
      }
    }

    addEventListener(type, listener) {
      this.#outside.add(type, listener);
    }

    removeEventListener(type, listener) {
      this.#outside.remove(type, listener);
    }

    terminate() {
      this.#terminated = true;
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
      // the requests made and not yet answered: a transaction completes only when none is left (a cursor's success handler asks for the next record)
      this.outstanding = 0;
      // a transaction completes after the requests made in the call that made it, which the flush runs first
      const settle = () => {
        if (!this.finished && this.outstanding > 0) {
          pending.push(settle);
        } else if (!this.finished) {
          this.finished = true;
          this.fire('complete');
        } else if (this.aborted) {
          this.fire('abort');
        }
      };
      pending.push(() => pending.push(settle));
    }

    // A request of this transaction is answered with its work, or with an AbortError once the transaction was aborted (the browser fires error on each pending request)
    request(kind, work, request = new Request()) {
      this.outstanding++;
      return deliver(request, (answered) => {
        this.outstanding--;
        if (this.aborted) {
          answered.error = pageError('AbortError', 'The transaction was aborted, so the request cannot be fulfilled.');
          answered.fire('error');
        } else if (!failed(kind, answered)) {
          work(answered);
        }
      });
    }

    objectStore(name) {
      if (name !== this.storeName) {
        throw pageError('NotFoundError', `The specified object store '${name}' is not part of this transaction.`);
      }
      return new IDBObjectStore(this, this.database.data.stores.get(name));
    }

    abort() {
      if (!this.finished) {
        this.finished = true;
        this.aborted = true;
      }
    }
  }
  // The keys of a store in the order the browser gives them: numbers first, ascending, then strings by UTF-16 code units
  const orderedKeys = (records) => [...records.keys()].sort((a, b) => {
    if (typeof a !== typeof b) {
      return typeof a === 'number' ? -1 : 1;
    }
    return a < b ? -1 : a > b ? 1 : 0;
  });
  // The object store of a transaction, exposed as the global IDBObjectStore (DirectHomeRecorder tests `IDBObjectStore.prototype.getAllKeys`; its constructor is illegal in the browser: only the stub makes one)
  class IDBObjectStore {
    constructor(transaction, data) {
      this.transaction = transaction;
      this.data = data;
    }

    put(value) {
      const { transaction, data } = this;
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
    }

    get(key) {
      const { transaction, data } = this;
      if (!isKey(key)) {
        throw pageError('DataError', 'The parameter is not a valid key.');
      }
      return transaction.request('get', (request) => {
        request.result = data.records.has(key) ? structuredClone(data.records.get(key)) : undefined;
        request.fire('success');
      });
    }

    // Deletes the record with the key (a key with no record is no error: the request succeeds)
    delete(key) {
      const { transaction, data } = this;
      if (transaction.mode === 'readonly') {
        throw pageError('ReadOnlyError', "Failed to execute 'delete' on 'IDBObjectStore': The transaction is read-only.");
      }
      if (!isKey(key)) {
        throw pageError('DataError', "Failed to execute 'delete' on 'IDBObjectStore': The parameter is not a valid key.");
      }
      return transaction.request('delete', (request) => {
        data.records.delete(key);
        request.result = undefined;
        request.fire('success');
      });
    }

    getAllKeys() {
      const { transaction, data } = this;
      return transaction.request('get', (request) => {
        request.result = orderedKeys(data.records);
        request.fire('success');
      });
    }

    // A request that fires `success` once per record, in key order, with a cursor as its result (key, primaryKey, value, continue()), then once with a null result
    openCursor() {
      const { transaction, data } = this;
      const keys = orderedKeys(data.records);
      const request = new Request();
      let position = 0;
      const next = () => transaction.request('get', (answered) => {
        if (position < keys.length) {
          const key = keys[position++];
          let active = true;
          answered.result = {
            key,
            primaryKey: key,
            value: structuredClone(data.records.get(key)),
            continue() {
              if (!active) {
                throw pageError('InvalidStateError', "Failed to execute 'continue' on 'IDBCursor': The cursor is being iterated or has iterated past its end.");
              }
              active = false;
              next();
            },
          };
        } else {
          answered.result = null;
        }
        answered.fire('success');
      }, request);
      return next();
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
  context.IDBObjectStore = IDBObjectStore;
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
    const scripts = scriptSources(fs.readFileSync(path.join(SH3DJS, '..', 'page', 'index.html'), 'utf8'), SCRIPTS_ORIGIN);
    // Chromium 1243's FontFaceSet answers true for any family, one that cannot exist included (CSS Font Loading: no font of the list needs loading; the fidelity case measures it)
    const fonts = {
      checked: [],
      check(font) {
        fonts.checked.push(font);
        return true;
      },
      ready: vm.runInContext('Promise.resolve()', context),
    };
    // the elements document.createElement makes: a span here, a canvas with the 'canvas' stub (an element has a `style`; one appended to the body is attached)
    const elements = { span: () => ({ style: new StyleDeclaration(), attached: false }) };
    const body = {
      appendChild(node) {
        node.attached = true;
        return node;
      },
    };
    context.document = {
      getElementsByTagName: (name) => (name === 'script' ? scripts : []),
      fonts,
      body,
      elements,
      createElement(name) {
        if (!Object.hasOwn(elements, name)) {
          throw new Error(`stub document: createElement(${name}): only ${Object.keys(elements).map((known) => `"${known}"`).join(' and ')} are stubbed`);
        }
        return elements[name]();
      },
    };
  },
  getComputedStyle(context) {
    if (context.document === undefined) {
      throw new Error("unit-test harness: the 'getComputedStyle' stub needs the 'document' stub before it");
    }
    context.getComputedStyle = computedStyleOf;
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
  template(context) {
    templateStubs(context);
  },
  indexedDB(context) {
    indexedDBStub(context);
  },
  localStorage(context) {
    context.localStorage = storage();
  },
  crypto(context) {
    const PageUint8Array = vm.runInContext('Uint8Array', context);
    const PageError = vm.runInContext('Error', context);
    const PageTypeError = vm.runInContext('TypeError', context);
    context.crypto = {
      randomUUID: seededRandomUUID(),
      subtle: {
        // Node's own hash gives the bytes, at once (a promise already settled, so that no test waits for a thread pool); the answer is an ArrayBuffer of the page's realm, in a promise that
        // rejects (NotSupportedError, TypeError) as the browser's does and never throws
        async digest(algorithm, data) {
          const name = { 'SHA-1': 'sha1', 'SHA-256': 'sha256' }[String(algorithm).toUpperCase()];
          if (name === undefined) {
            const error = new PageError(`Unrecognized name.`);
            error.name = 'NotSupportedError';
            throw error;
          }
          if (!types.isAnyArrayBuffer(data) && !ArrayBuffer.isView(data)) {
            throw new PageTypeError("Failed to execute 'digest' on 'SubtleCrypto': 2nd argument is not instance of ArrayBuffer, Buffer, TypedArray, or DataView.");
          }
          const bytes = types.isAnyArrayBuffer(data) ? new Uint8Array(data) : new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
          const hash = createHash(name).update(bytes).digest();
          const copy = new PageUint8Array(hash.length);
          copy.set(hash);
          return copy.buffer;
        },
      },
    };
  },
  worker(context) {
    workerStub(context);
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
 * @param {string[]} [names] the optional stubs to install: 'XMLHttpRequest', 'asyncXMLHttpRequest', 'navigator', 'document', 'getComputedStyle', 'canvas', 'blob', 'template', 'indexedDB', 'localStorage', 'setTimeout', 'crypto', 'worker', 'clock'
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

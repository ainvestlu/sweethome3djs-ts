// TextureManager (sh3djs/src/view/TextureManager.ts, the view project: page-code wave, plan 3b, Task 7), against the references of ruling P3b-E:
//  - the Java at bb90e71, `git show bb90e71:sh3d/src/com/eteks/sweethome3d/j3d/TextureManager.java` (cited TM.java:<line>), for the contract of the singleton: a texture in the cache is
//    notified at once (TM.java:226-229), an observer that asks while the texture loads joins the list of the loading and is notified once with the others (TM.java:195-219), the three shapes of loadTexture (TM.java:147-151: the 3-argument one is the 4-argument one with an angle of 0), the error and
//    wait images red and white (TM.java:73-74, 108-120: 1x1 there, 2x2 in the JavaScript edition);
//  - the JavaScript at the base, `git show b491f0e:sh3djs/src/TextureManager.js` (cited JS:<line>), for what has no Java original: the image loading (JS:184-256), the transparency probe
//    (JS:199-212), the `jar:` URLs (JS:214-245), the notification order, the error text (JS:192, 240) and the 2x2 coloured images (JS:324-336); played on the harness's stubs (asynchronous
//    XMLHttpRequest, document, canvas and Image: tests/unit/support/browser-stubs.mjs; their fidelity to Chromium is checked by tests/e2e/stub-fidelity.spec.ts).
// Numbered defects (docs/FORK.md): the 3-argument shape (content, synchronous, observer) dropped its flag, where Java's passes it on (JS:79-83, TM.java:147-151: defect 641); a failing stream URL
// called textureError of an observer that has none, which every other notification tests (JS:165-167, against JS:93, :106-108: defect 642); a call with an angle and an observer but an
// undefined flag lost its observer (JS:74-78: defect 643).
// Ours, not the base's (rulings P3b-T7-n, docs/REFACTOR.md): an observer that is not an object is refused with a TypeError; getRotatedTextureWidth and getRotatedTextureHeight, and clear(), the statics
// `instance`, `errorImage` and `waitImage`, are gone.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import zlib from 'node:zlib';
import { javaClassOf, loadCore } from '../support/core.mjs';
import { zipOf } from '../support/zip-builder.mjs';

const URL_A = 'http://tex.test/wood.png';
const ZIP_URL = 'http://tex.test/home.zip';
const READING = 'Reading texture';

/** A PNG file of `width` x `height` pixels: colour type 6 (RGBA, transparent) or 2 (RGB). */
function pngOf(width, height, colorType) {
  const chunk = (type, data) => {
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(zlib.crc32(Buffer.concat([Buffer.from(type), data])));
    return Buffer.concat([length, Buffer.from(type), data, crc]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = colorType;
  const pixel = colorType === 6 ? 4 : 3;
  const rows = Buffer.alloc(height * (1 + width * pixel), 90);
  for (let y = 0; y < height; y++) {
    rows[y * (1 + width * pixel)] = 0;
  }
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', header), chunk('IDAT', zlib.deflateSync(rows)), chunk('IEND', Buffer.alloc(0))]);
}
const TRANSPARENT_PNG = pngOf(3, 2, 6);
const OPAQUE_PNG = pngOf(3, 2, 2);

/** A page with the stubs the editor's own loading meets. */
function newPage() {
  return loadCore({ stubs: ['asyncXMLHttpRequest', 'document', 'canvas', 'blob'] });
}

/** Lets the images load and answers the pending requests, until nothing is left to do. */
async function settle(page) {
  for (let round = 0; round < 6; round++) {
    await new Promise((resolve) => setImmediate(resolve));
    page.xhr.flush();
  }
}

/** The image the browser would load at `url`, and the bytes a request for it gets. */
function serve(page, url, png = TRANSPARENT_PNG) {
  page.imageFiles.set(url, { width: png.readUInt32BE(16), height: png.readUInt32BE(20) });
  page.xhr.files.set(url, png);
}

/** An observer recording into `events` what it is told, as [name, kind, ...]; `methods` are the ones it has. */
function observerOf(events, name, methods = ['textureUpdated', 'textureError', 'progression']) {
  const observer = {};
  if (methods.includes('textureUpdated')) observer.textureUpdated = (image) => events.push([name, 'updated', image]);
  if (methods.includes('textureError')) observer.textureError = (error) => events.push([name, 'error', error]);
  if (methods.includes('progression')) observer.progression = (part, info, percentage) => events.push([name, 'progression', part, info, percentage]);
  return observer;
}

/** The notifications of `events` as text, the image told as its URL. */
const told = (events) => events.map(([name, kind, ...rest]) => [name, kind, ...rest.map((value) => (typeof value === 'object' && value !== null ? `image ${value.url}` : value))].join(' '));

/** A content that is not a URL content: the stream URL it gives, and whether it is ready. */
const contentOf = (url, { ready = true, key = url } = {}) => ({ getURL: () => key, isStreamURLReady: () => ready, getStreamURL: (observer) => observer.urlReady(url) });

const isError = (page, ex, name) => ex instanceof vm.runInContext(name, page);

test('the singleton: one instance; its statics and the two rotated-size methods of the old file are gone (ruling P3b-T7-4; Java has them, TM.java:378-399, but no code calls them)', () => {
  const page = newPage();
  const { TextureManager } = page;
  assert.equal(TextureManager.READING_TEXTURE, 'Reading texture');
  assert.equal(TextureManager.getInstance(), TextureManager.getInstance());
  assert.equal(TextureManager.getInstance().constructor, TextureManager);
  for (const name of ['clear', 'getRotatedTextureWidth', 'getRotatedTextureHeight', 'load', 'getColoredImage']) {
    assert.equal(name in TextureManager.prototype, name === 'load' || name === 'getColoredImage', name);
  }
  for (const name of ['instance', 'errorImage', 'waitImage']) {
    assert.equal(name in TextureManager, false, name);
  }
});

test('the error and wait images are 2x2 images, red and white, each made once with the data URL of its canvas as src and url (JS:300-336; Java: 1x1, TM.java:108-120), and asking again gives the same ones', () => {
  const page = newPage();
  const canvases = [];
  const make = page.document.elements.canvas;
  page.document.elements.canvas = () => {
    canvases.push(make());
    return canvases[canvases.length - 1];
  };
  const manager = page.TextureManager.getInstance();
  const error = manager.getErrorImage();
  const wait = manager.getWaitImage();
  assert.equal(canvases.length, 2);
  assert.deepEqual(canvases.map((canvas) => [canvas.width, canvas.height]), [[2, 2], [2, 2]]);
  assert.deepEqual(canvases.map((canvas) => [...canvas.pixels]), [Array(4).fill([255, 0, 0, 255]).flat(), Array(4).fill([255, 255, 255, 255]).flat()]);
  assert.notEqual(error, wait);
  assert.deepEqual([error.src, error.url], [error.url, error.src]);
  assert.match(error.src, /^data:image\/png;base64,/);
  assert.notEqual(error.src, wait.src);
  assert.equal(manager.getErrorImage(), error);
  assert.equal(manager.getWaitImage(), wait);
  assert.equal(canvases.length, 2);
  // the page's other users compare with these images (the plan's icons, PlanIcons.ts)
  assert.equal(page.TextureManager.getInstance().getErrorImage(), error);
});

test('ours (ruling P3b-T7-5): a canvas with no 2D context is a TypeError of getErrorImage, where the base read a property of null (JS:329-330)', () => {
  const page = newPage();
  page.document.elements.canvas = () => ({ getContext: () => null });
  assert.throws(() => page.TextureManager.getInstance().getErrorImage(), (ex) => isError(page, ex, 'TypeError') && ex.message === 'The canvas has no 2D context');
});

test('a plain URL: the first request starts the loading, an observer that asks meanwhile joins it, and both are told once, in the order they asked, with the same image (JS:96-163; TM.java:195-219)', async () => {
  const page = newPage();
  serve(page, URL_A);
  const manager = page.TextureManager.getInstance();
  const events = [];
  manager.loadTexture(new page.URLContent(URL_A), observerOf(events, 'A'));
  // nothing is told before the image is here, but the start of the reading, to the observers that asked by then (JS:184-185: only A so far)
  assert.deepEqual(told(events), [`A progression ${READING} ${URL_A} 0`]);
  manager.loadTexture(new page.URLContent(URL_A), observerOf(events, 'B'));
  assert.equal(events.length, 1);
  await settle(page);
  assert.deepEqual(told(events), [`A progression ${READING} ${URL_A} 0`, `A progression ${READING} ${URL_A} 1`, `B progression ${READING} ${URL_A} 1`,
    `A updated image ${URL_A}`, `B updated image ${URL_A}`]);
  const [image, other] = events.filter(([, kind]) => kind === 'updated').map(([, , value]) => value);
  assert.equal(image, other);
  assert.deepEqual([image.crossOrigin, image.url, image.src, image.width, image.height], ['anonymous', URL_A, URL_A, 3, 2]);
  // the transparency is read from the file (JS:199-209): one request of the stream URL, of an image with an alpha channel
  assert.equal(page.xhr.created.length, 1);
  assert.deepEqual([page.xhr.created[0].method, page.xhr.created[0].url], ['GET', URL_A]);
  assert.equal(image.transparent, true);
  assert.equal(manager.isTextureTransparent(image), true);
});

test('a texture in the cache is told at once, with no loading and no request, whichever content object asks for the URL (JS:92-95; TM.java:226-229)', async () => {
  const page = newPage();
  serve(page, URL_A);
  const manager = page.TextureManager.getInstance();
  const first = [];
  manager.loadTexture(new page.URLContent(URL_A), observerOf(first, 'A'));
  await settle(page);
  const image = first[first.length - 1][2];
  const created = page.xhr.created.length;
  const events = [];
  manager.loadTexture(new page.URLContent(URL_A), observerOf(events, 'B'));
  manager.loadTexture(page.URLContent.fromURL(URL_A), observerOf(events, 'C', ['progression']));
  manager.loadTexture(page.URLContent.fromURL(URL_A), {});
  assert.deepEqual(events.map(([name, kind, value]) => [name, kind, value]), [['B', 'updated', image]]);
  assert.equal(page.xhr.created.length, created);
});

test('an observer with none of the optional methods is told nothing and breaks nothing, whichever of the notifications the loading makes (JS:93, :106-108, :134-136, :145-147, :154-157)', async () => {
  const page = newPage();
  serve(page, URL_A);
  serve(page, 'http://tex.test/other.png');
  const manager = page.TextureManager.getInstance();
  const events = [];
  // asynchronous: a list of observers, one of them bare
  manager.loadTexture(new page.URLContent(URL_A), {});
  manager.loadTexture(new page.URLContent(URL_A), observerOf(events, 'A', ['progression']));
  manager.loadTexture(new page.URLContent('http://tex.test/missing.png'), {});
  manager.loadTexture(new page.URLContent('http://tex.test/missing.png'), observerOf(events, 'M', ['textureUpdated']));
  // synchronous: one bare observer
  manager.loadTexture(new page.URLContent('http://tex.test/other.png'), 0, true, {});
  manager.loadTexture(new page.URLContent('http://tex.test/missing-too.png'), 0, true, {});
  await settle(page);
  assert.deepEqual(told(events), [`A progression ${READING} ${URL_A} 1`]);
  // the cache holds it all the same
  manager.loadTexture(new page.URLContent(URL_A), {});
  manager.loadTexture(new page.URLContent('http://tex.test/other.png'), {});
});

test('a texture that cannot be loaded tells every observer that waits "Can\'t load <url>" once, is not kept, and loads again at the next request (JS:189-193, :140-149)', async () => {
  const page = newPage();
  const manager = page.TextureManager.getInstance();
  const missing = 'http://tex.test/missing.png';
  const events = [];
  // the observers of the page recover with the error image from their own textureError (`Wall3D.ts`, `loadAppearanceTexture`): `this` is the observer
  const recovering = {
    textureUpdated: (image) => events.push(['R', 'updated', image]),
    textureError(error) {
      events.push(['R', 'error', error]);
      return this.textureUpdated(manager.getErrorImage());
    },
  };
  manager.loadTexture(new page.URLContent(missing), recovering);
  manager.loadTexture(new page.URLContent(missing), observerOf(events, 'B'));
  await settle(page);
  assert.deepEqual(told(events), [`R error Can't load ${missing}`, `R updated image ${manager.getErrorImage().url}`, `B error Can't load ${missing}`]);
  assert.equal(page.xhr.created.length, 0);
  events.length = 0;
  manager.loadTexture(new page.URLContent(missing), observerOf(events, 'C'));
  assert.deepEqual(told(events), [`C progression ${READING} ${missing} 0`]);
  await settle(page);
  assert.deepEqual(told(events).slice(1), [`C error Can't load ${missing}`]);
});

test('an image the browser already has is told inside the call: the whole loading, the request of the transparency included, happens before loadTexture returns (JS:251-254)', async () => {
  const page = newPage();
  serve(page, URL_A);
  const manager = page.TextureManager.getInstance();
  const events = [];
  manager.loadTexture(contentOf(URL_A, { key: 'first' }), observerOf(events, 'A'));
  await settle(page);
  const first = events[events.length - 1][2];
  events.length = 0;
  // another content with the same stream URL: not in the cache, the browser has the image (its list of available images)
  manager.loadTexture(contentOf(URL_A, { key: 'second' }), observerOf(events, 'B'));
  assert.deepEqual(told(events), [`B progression ${READING} ${URL_A} 0`, `B progression ${READING} ${URL_A} 1`, `B updated image ${URL_A}`]);
  assert.notEqual(events[2][2], first);
});

test('the probe of the transparency: an image without alpha, an answer other than 200 or 0, and the transparent flag a caller already set (JS:199-212)', async () => {
  const page = newPage();
  const manager = page.TextureManager.getInstance();
  serve(page, 'http://tex.test/opaque.png', OPAQUE_PNG);
  serve(page, 'http://tex.test/gone.png');
  page.xhr.files.delete('http://tex.test/gone.png');
  const events = [];
  manager.loadTexture(new page.URLContent('http://tex.test/opaque.png'), observerOf(events, 'O', ['textureUpdated']));
  manager.loadTexture(new page.URLContent('http://tex.test/gone.png'), observerOf(events, 'G', ['textureUpdated']));
  await settle(page);
  const [opaque, gone] = events.map(([, , image]) => image);
  // 200: the answer is read (an opaque PNG); 404: the load goes on, the image is not told transparent or opaque
  assert.deepEqual([opaque.transparent, manager.isTextureTransparent(opaque)], [false, false]);
  assert.deepEqual([gone.transparent, manager.isTextureTransparent(gone)], [undefined, false]);
  assert.equal(page.xhr.created.length, 2);
  // an answer of status 0 (what a file: or app: URL gives; the server of the fidelity cases has none, so the test makes the request answer so) is read as 200 is
  serve(page, 'http://tex.test/local.png');
  const local = [];
  manager.loadTexture(contentOf('http://tex.test/local.png'), 0, true, observerOf(local, 'L', ['textureUpdated']));
  await new Promise((resolve) => setImmediate(resolve));
  page.xhr.created[2].deliver = function () {
    this.status = 0;
    this.response = OPAQUE_PNG.toString('utf8');
    this.setState(4);
    this.fire('load');
  };
  page.xhr.flush();
  assert.equal(local[0][2].transparent, false);
  // isTextureTransparent is true only for a transparent flag that is true
  assert.deepEqual([{}, { transparent: 1 }, { transparent: true }].map((image) => manager.isTextureTransparent(image)), [false, false, true]);
});

test('the request of the transparency is the base\'s: synchronous for an image loaded asynchronously, and the other way round, as the flag is passed to open() as it is (JS:201; carry item 93)', async () => {
  const page = newPage();
  const manager = page.TextureManager.getInstance();
  serve(page, URL_A);
  serve(page, 'http://tex.test/b.png');
  serve(page, 'app://tex/c.png');
  manager.loadTexture(new page.URLContent(URL_A), {});
  manager.loadTexture(new page.URLContent('http://tex.test/b.png'), 0, true, {});
  manager.loadTexture(new page.URLContent('app://tex/c.png'), {});
  await settle(page);
  assert.deepEqual(page.xhr.created.map((request) => [request.url, request.async]), [[URL_A, false], ['http://tex.test/b.png', true], ['app://tex/c.png', true]]);
});

test('synchronous with a URL that is not ready is an IllegalStateException before anything is read (JS:84-87; the check of ZIPTools.getZIP, sh3djs/src/recorder/ZIPTools.ts:64-66)', () => {
  const page = newPage();
  const manager = page.TextureManager.getInstance();
  const events = [];
  assert.throws(() => manager.loadTexture(contentOf(URL_A, { ready: false }), 0, true, observerOf(events, 'A')),
    (ex) => javaClassOf(ex) === 'java.lang.IllegalStateException' && ex.message === "Can't run synchronously with unavailable URL");
  assert.deepEqual(events, []);
  // asynchronous, the same content is accepted
  manager.loadTexture(contentOf(URL_A, { ready: false }), 0, false, observerOf(events, 'B'));
  assert.equal(events.length, 1);
});

test('defect 641: (content, synchronous, observer) passes its flag on, as (content, 0, synchronous, observer) does (TM.java:147-151; the base set it to false, JS:79-83)', async () => {
  const page = newPage();
  const manager = page.TextureManager.getInstance();
  serve(page, URL_A);
  assert.throws(() => manager.loadTexture(contentOf(URL_A, { ready: false }), true, {}), (ex) => javaClassOf(ex) === 'java.lang.IllegalStateException');
  // the loading is the synchronous one: its request of the transparency is the one the base makes for a synchronous loading (the test above)
  const events = [];
  manager.loadTexture(contentOf(URL_A), true, observerOf(events, 'S'));
  await settle(page);
  assert.deepEqual(told(events), [`S progression ${READING} ${URL_A} 0`, `S progression ${READING} ${URL_A} 1`, `S updated image ${URL_A}`]);
  assert.equal(page.xhr.created[0].async, true);
  // false is the loading of two arguments
  serve(page, 'http://tex.test/b.png');
  manager.loadTexture(contentOf('http://tex.test/b.png'), false, {});
  await settle(page);
  assert.equal(page.xhr.created[1].async, false);
});

test('defect 643: (content, angle, undefined, observer) tells the observer, where the base took the angle for the observer and told nobody (JS:74-78)', async () => {
  const page = newPage();
  serve(page, URL_A);
  const events = [];
  page.TextureManager.getInstance().loadTexture(contentOf(URL_A), 0, undefined, observerOf(events, 'A'));
  await settle(page);
  assert.deepEqual(told(events).slice(-1), [`A updated image ${URL_A}`]);
});

test('the angle of the four-argument shape is not read: the image is cached once for the content (JS:97-101: "angle is managed with appearance#setTextureTransform")', async () => {
  const page = newPage();
  serve(page, URL_A);
  const manager = page.TextureManager.getInstance();
  const events = [];
  manager.loadTexture(contentOf(URL_A), 0, false, observerOf(events, 'A', ['textureUpdated']));
  await settle(page);
  manager.loadTexture(contentOf(URL_A), 1.5, false, observerOf(events, 'B', ['textureUpdated']));
  assert.equal(events.length, 2);
  assert.equal(events[0][2], events[1][2]);
  assert.equal(page.xhr.created.length, 1);
});

test('ours (ruling P3b-T7-3): an observer that is not an object is a TypeError, in the shape of two arguments and in the one of three', () => {
  const page = newPage();
  const manager = page.TextureManager.getInstance();
  const refused = (ex) => isError(page, ex, 'TypeError') && ex.message === 'loadTexture needs an observer';
  assert.throws(() => manager.loadTexture(contentOf(URL_A), 0), refused);
  assert.throws(() => manager.loadTexture(contentOf(URL_A), true), refused);
  assert.throws(() => manager.loadTexture(contentOf(URL_A), true, 5), refused);
});

test('a stream URL that cannot be made is told to textureError as the status, `this` being the observer; defect 642: an observer without textureError is not an error (JS:165-167)', () => {
  const page = newPage();
  const manager = page.TextureManager.getInstance();
  const failing = { getURL: () => URL_A, isStreamURLReady: () => true, getStreamURL: (observer) => observer.urlError(404, 'Not Found') };
  const events = [];
  const observer = {
    textureError(error) {
      events.push([this === observer, error]);
    },
  };
  manager.loadTexture(failing, observer);
  manager.loadTexture(failing, 0, false, observer);
  assert.deepEqual(events, [[true, 404], [true, 404]]);
  assert.doesNotThrow(() => manager.loadTexture(failing, {}));
});

/** A page whose server has the archive of the given entries, and a TextureManager that reads `jar:` URLs from it. */
function newZipPage(entries) {
  const page = newPage();
  page.xhr.files.set(ZIP_URL, zipOf(entries.map(([name, data]) => ({ name, data }))));
  return page;
}
const jar = (entry) => `jar:${ZIP_URL}!/${entry}`;

test('a jar: URL reads its entry from the archive: the transparency comes from the bytes, no request is made for it, the percentage of the archive reaches the observer (JS:214-245)', async () => {
  const page = newZipPage([['wood.png', TRANSPARENT_PNG], ['dir/opaque.png', OPAQUE_PNG]]);
  const manager = page.TextureManager.getInstance();
  const events = [];
  manager.loadTexture(contentOf(jar('wood.png')), observerOf(events, 'A'));
  assert.deepEqual(told(events), [`A progression ${READING} ${jar('wood.png')} 0`]);
  await settle(page);
  // the archive is in the cache now: the second image is read inside the call, and the percentage of the archive is not told again
  manager.loadTexture(contentOf(jar('dir/opaque.png')), observerOf(events, 'B', ['textureUpdated']));
  await settle(page);
  assert.deepEqual(told(events), [`A progression ${READING} ${jar('wood.png')} 0`, `A progression Reading ${ZIP_URL} 1`, `A progression ${READING} ${jar('wood.png')} 1`,
    `A updated image ${jar('wood.png')}`, `B updated image ${jar('dir/opaque.png')}`]);
  const [wood, opaque] = events.filter(([, kind]) => kind === 'updated').map(([, , image]) => image);
  assert.deepEqual([wood.transparent, opaque.transparent], [true, false]);
  assert.deepEqual([wood.width, wood.height, opaque.width, opaque.height], [3, 2, 3, 2]);
  assert.match(wood.src, /^data:image;base64,/);
  assert.equal(Buffer.from(wood.src.slice('data:image;base64,'.length), 'base64').equals(TRANSPARENT_PNG), true);
  assert.equal(wood.url, jar('wood.png'));
  // the archive was asked for once, no request for the images
  assert.deepEqual(page.xhr.created.map((request) => request.url), [ZIP_URL]);
});

test('the entry name of a jar: URL is decoded (a space, a #, an accent) and the archive is the URL between "jar:" and the first "!/" (JS:215-217)', async () => {
  const page = newZipPage([['my wood#1é.png', TRANSPARENT_PNG]]);
  const events = [];
  page.TextureManager.getInstance().loadTexture(contentOf(jar('my%20wood%231%C3%A9.png')), observerOf(events, 'A', ['textureUpdated', 'textureError']));
  await settle(page);
  assert.deepEqual(told(events), [`A updated image ${jar('my%20wood%231%C3%A9.png')}`]);
});

test('a jar: image of an archive already read is there at once: with the archive in the cache of ZIPTools and the same bytes already in the list of available images of the browser (a second entry of the archive) the whole loading is inside the call (JS:231-234)', async () => {
  const page = newZipPage([['wood.png', TRANSPARENT_PNG], ['b.png', TRANSPARENT_PNG]]);
  const manager = page.TextureManager.getInstance();
  manager.loadTexture(contentOf(jar('wood.png')), {});
  await settle(page);
  const events = [];
  manager.loadTexture(contentOf(jar('b.png')), observerOf(events, 'A'));
  assert.deepEqual(told(events), [`A progression ${READING} ${jar('b.png')} 0`, `A progression ${READING} ${jar('b.png')} 1`, `A updated image ${jar('b.png')}`]);
  assert.equal(page.xhr.created.length, 1);
});

test('a jar: image of a cached archive whose observer throws in textureUpdated: nothing escapes, textureError is not told (the entry of the observers is gone: JS:128-130, :141-143; the base prints the same)', async () => {
  const page = newZipPage([['wood.png', TRANSPARENT_PNG], ['b.png', TRANSPARENT_PNG]]);
  const manager = page.TextureManager.getInstance();
  manager.loadTexture(contentOf(jar('wood.png')), {});
  await settle(page);
  const events = [];
  const thrower = { textureUpdated: () => { events.push(['T', 'updated']); throw new Error('observer'); }, textureError: (error) => events.push(['T', 'error', error]) };
  manager.loadTexture(contentOf(jar('b.png')), thrower);
  await settle(page);
  assert.deepEqual(events, [['T', 'updated']]);
  // the texture was cached before the observer was told: a later request is told at once
  const later = [];
  manager.loadTexture(contentOf(jar('b.png')), observerOf(later, 'L', ['textureUpdated']));
  assert.deepEqual(told(later), [`L updated image ${jar('b.png')}`]);
});

test('a synchronous jar: image of an archive already read is told inside the call, and not again by the load event (JS:231-234)', async () => {
  const page = newZipPage([['wood.png', TRANSPARENT_PNG], ['b.png', OPAQUE_PNG]]);
  const manager = page.TextureManager.getInstance();
  manager.loadTexture(contentOf(jar('wood.png')), {});
  await settle(page);
  const events = [];
  manager.loadTexture(contentOf(jar('b.png')), 0, true, observerOf(events, 'S'));
  assert.deepEqual(told(events), [`S progression ${READING} ${jar('b.png')} 0`, `S progression ${READING} ${jar('b.png')} 1`, `S updated image ${jar('b.png')}`]);
  await settle(page);
  assert.equal(events.length, 3);
});

test('a synchronous jar: image of an archive not read yet is an error of the archive: a document cannot make the synchronous request (carry item 90, P3b-T2-4)', async () => {
  const page = newZipPage([['wood.png', TRANSPARENT_PNG]]);
  const events = [];
  page.TextureManager.getInstance().loadTexture(contentOf(jar('wood.png')), 0, true, observerOf(events, 'S'));
  await settle(page);
  assert.deepEqual(told(events), [`S progression ${READING} ${jar('wood.png')} 0`, `S error Can't load ${ZIP_URL}`]);
});

test('a jar: image that cannot be read tells "Can\'t load <archive>" to its observers: no archive, no entry, an entry that does not match its CRC (JS:220-241)', async () => {
  const bad = zipOf([{ name: 'bad.png', data: TRANSPARENT_PNG, crc: 12345 }, { name: 'wood.png', data: TRANSPARENT_PNG }]);
  const page = newZipPage([]);
  page.xhr.files.set(ZIP_URL, bad);
  const manager = page.TextureManager.getInstance();
  const events = [];
  manager.loadTexture(contentOf(jar('missing.png')), observerOf(events, 'M', ['textureError']));
  manager.loadTexture(contentOf(jar('bad.png')), observerOf(events, 'C', ['textureError']));
  manager.loadTexture(contentOf('jar:http://tex.test/nowhere.zip!/a.png'), observerOf(events, 'N', ['textureError']));
  await settle(page);
  assert.deepEqual(told(events).sort(), [`C error Can't load ${ZIP_URL}`, `M error Can't load ${ZIP_URL}`, `N error Can't load http://tex.test/nowhere.zip`]);
  // the entries that can be read are still read
  manager.loadTexture(contentOf(jar('wood.png')), observerOf(events, 'W', ['textureUpdated']));
  await settle(page);
  assert.equal(events[events.length - 1][0], 'W');
});

test('a jar: entry that is not an image tells "Can\'t load <the jar: URL>" when the browser refuses it (JS:189-193)', async () => {
  const page = newZipPage([['text.png', Buffer.from('not an image')]]);
  const events = [];
  page.TextureManager.getInstance().loadTexture(contentOf(jar('text.png')), observerOf(events, 'T', ['textureUpdated', 'textureError']));
  await settle(page);
  assert.deepEqual(told(events), [`T error Can't load ${jar('text.png')}`]);
});

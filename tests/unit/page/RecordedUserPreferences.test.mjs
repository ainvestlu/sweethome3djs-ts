// RecordedUserPreferences (sh3djs/src/RecordedUserPreferences.ts, the logic project: page-code wave, plan 4, Task 5). Two kinds of test:
//  - the round trips of review focus 2: the preferences the base commit ed99785 wrote (its class, tests/unit/fixtures/BaseRecordedUserPreferences.js, run in the same page as
//    BaseRecordedUserPreferences) are read back with every value by the TypeScript class, and the ones it writes are read by the base, on each storage
//    (localStorage, IndexedDB, a server);
//  - the defects 687 to 703 (docs/FORK.md), each a test that fails on the base class. Values expected are Java's (FileUserPreferences.java at bb90e71, FUP:<line>) or the
//    base file's (BRUP:<line> of tests/unit/fixtures/BaseRecordedUserPreferences.js, the base's class at ed99785).
// The page is the harness's, with its stubs ('indexedDB', 'localStorage', 'blob', 'setTimeout' that only records `timers`) and a server (below) that keeps the last
// preferences document posted to it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { loadCore, plain, pageError } from '../support/core.mjs';

const FIXTURE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'fixtures', 'BaseRecordedUserPreferences.js');
const STUBS = ['XMLHttpRequest', 'localStorage', 'setTimeout', 'blob', 'indexedDB'];
const ORIGIN = 'https://server.test/';

/** A page with the stubs, the server and the base class (as BaseRecordedUserPreferences). */
function fresh() {
  const page = loadCore({ stubs: STUBS });
  page.Locales.setDefault('en');
  installServer(page);
  vm.runInContext(fs.readFileSync(FIXTURE, 'utf8'), page, { filename: FIXTURE });
  return page;
}

/**
 * Puts a server at ORIGIN in front of the stub: `<ORIGIN>prefs` keeps the document POSTed and answers it to a GET (404 before), any other POST gets 200
 * (500 when `failPosts`), every other URL goes to the stub of the resources. Requests are answered by `process()`, which `settle` calls.
 */
function installServer(page) {
  const Original = page.XMLHttpRequest;
  const server = { document: null, calls: [], failPosts: false, posts: [] };
  function Wrapper() {
    const inner = new Original();
    const open = inner.open;
    inner.open = function (method, url) {
      if (!String(url).startsWith(ORIGIN)) {
        return open.apply(inner, arguments);
      }
      const call = { method, url: String(url), listeners: {}, body: null, answered: false, headers: {} };
      inner.setRequestHeader = (name, value) => { call.headers[name] = value; };
      inner.addEventListener = (name, listener) => { call.listeners[name] = listener; };
      inner.send = (body) => { call.body = body === undefined ? null : body; server.calls.push(call); };
      call.respond = (status, text) => {
        call.answered = true;
        Object.defineProperty(inner, 'readyState', { value: 4, configurable: true });
        Object.defineProperty(inner, 'status', { value: status, configurable: true });
        Object.defineProperty(inner, 'responseText', { value: text, configurable: true });
        call.listeners.load({});
      };
      return undefined;
    };
    return inner;
  }
  Wrapper.DONE = 4;
  server.process = () => {
    for (const call of server.calls) {
      if (call.answered) {
        continue;
      }
      if (call.method === 'POST') {
        server.posts.push(call);
        if (call.url.startsWith(ORIGIN + 'prefs') && !server.failPosts) {
          server.document = call.body;
        }
        call.respond(server.failPosts ? 500 : 200, server.failPosts ? 'failed' : '');
      } else if (call.url.startsWith(ORIGIN + 'prefs')) {
        server.document === null ? call.respond(404, '') : call.respond(200, server.document);
      } else {
        call.respond(404, '');
      }
    }
  };
  page.XMLHttpRequest = Wrapper;
  page.server = server;
}

/** Delivers the pending IndexedDB events and server requests, and the microtasks that follow, until nothing is left. */
async function settle(page) {
  for (let i = 0; i < 40; i++) {
    page.indexedDB.flush();
    page.server.process();
    await new Promise((resolve) => setImmediate(resolve));
  }
}

/** Runs the pending timers (the 1 s polls, the 10 s retries, ...) one after the other, `rounds` at most, settling after each. */
async function runTimers(page, rounds = 40) {
  for (let i = 0; i < rounds && page.timers.length > 0; i++) {
    const [callback] = page.timers.shift();
    callback();
    await settle(page);
  }
}

/** The configurations of the three storages (a database name and a key per test, the same for the writer and the reader). */
const STORAGES = {
  localStorage: () => ({ writePreferencesURL: 'localstorage://prefs', readPreferencesURL: 'localstorage://prefs', defaultUserLanguage: 'en' }),
  indexedDB: () => ({ writePreferencesURL: 'indexeddb://prefsdb/files?keyPathField=name&contentField=blob&name=prefs.json', readPreferencesURL: 'indexeddb://prefsdb/files/blob?name=prefs.json', defaultUserLanguage: 'en' }),
  server: () => ({ writePreferencesURL: ORIGIN + 'prefs', readPreferencesURL: ORIGIN + 'prefs', defaultUserLanguage: 'en' }),
};

/** The document a storage holds, parsed (null if none). */
async function stored(page, kind) {
  await settle(page);
  if (kind === 'localStorage') {
    const text = page.localStorage.getItem('prefs');
    return text === null ? null : JSON.parse(text);
  } else if (kind === 'server') {
    return page.server.document === null ? null : JSON.parse(page.server.document);
  }
  const db = page.indexedDB.databases.get('prefsdb');
  const record = db === undefined ? undefined : db.stores.get('files').records.get('prefs.json');
  return record === undefined ? null : JSON.parse(await record.blob.text());
}

/** Everything a preferences object holds that the document keeps, as comparable values. */
function snapshot(preferences, page) {
  const catalog = plain(preferences.getTexturesCatalog().getCategories()).flatMap((category) => plain(category.getTextures())
    .filter((texture) => texture.isModifiable())
    .map((texture) => [category.getName(), texture.getName(), texture.getWidth(), texture.getHeight(), texture.getCreator(), texture.getImage().getURL()]));
  return {
    language: preferences.getLanguage(), unit: preferences.getLengthUnit().name(), currency: preferences.getCurrency(),
    vat: [preferences.isValueAddedTaxEnabled(), preferences.getDefaultValueAddedTaxPercentage() === null ? null : preferences.getDefaultValueAddedTaxPercentage().toPlainString()],
    flags: [preferences.isFurnitureCatalogViewedInTree(), preferences.isNavigationPanelVisible(), preferences.isEditingIn3DViewEnabled(),
      preferences.isAerialViewCenteredOnSelectionEnabled(), preferences.isObserverCameraSelectedAtChange(), preferences.isMagnetismEnabled(),
      preferences.isRulersVisible(), preferences.isGridVisible(), preferences.isFurnitureViewedFromTop(), preferences.isRoomFloorColoredOrTextured()],
    font: preferences.getDefaultFontName(), iconSize: preferences.getFurnitureModelIconSize(),
    patterns: [preferences.getWallPattern().getName(), preferences.getNewWallPattern().getName()],
    sizes: [preferences.getNewWallThickness(), preferences.getNewWallHeight(), preferences.getNewWallBaseboardThickness(), preferences.getNewWallBaseboardHeight(),
      preferences.getNewFloorThickness()],
    autoSave: preferences.getAutoSaveDelayForRecovery(), recentHomes: plain(preferences.getRecentHomes()),
    tips: ['a', 'b', 'c'].map((key) => preferences.isActionTipIgnored(key)), textures: catalog,
    furniture: plain(preferences.getFurnitureCatalog().getCategories()).length > 0,
  };
}

/** Changes every property the document keeps, then writes. */
function change(preferences, page) {
  preferences.setLanguage('fr');
  preferences.setUnit(page.LengthUnit.INCH);
  preferences.setCurrency('EUR');
  preferences.setValueAddedTaxEnabled(true);
  preferences.setDefaultValueAddedTaxPercentage(new page.BigDecimal('0.2100'));
  preferences.setFurnitureCatalogViewedInTree(false);
  preferences.setNavigationPanelVisible(true);
  preferences.setEditingIn3DViewEnabled(true);
  preferences.setAerialViewCenteredOnSelectionEnabled(false);
  preferences.setObserverCameraSelectedAtChange(false);
  preferences.setMagnetismEnabled(false);
  preferences.setRulersVisible(false);
  preferences.setGridVisible(false);
  preferences.setDefaultFontName('Serif');
  preferences.setFurnitureViewedFromTop(false);
  preferences.setFurnitureModelIconSize(64);
  preferences.setFloorColoredOrTextured(false);
  const patterns = preferences.getPatternsCatalog();
  preferences.setWallPattern(patterns.getPattern('crossHatch'));
  preferences.setNewWallPattern(patterns.getPattern('hatchDown'));
  preferences.setNewWallThickness(7.62);
  preferences.setNewWallHeight(243.84);
  preferences.setNewWallBaseboardThickness(0.9525);
  preferences.setNewWallBaseboardHeight(6.35);
  preferences.setNewFloorThickness(15);
  preferences.setAutoSaveDelayForRecovery(30000);
  preferences.setRecentHomes(['home one', 'home two']);
  preferences.setActionTipIgnored('a');
  preferences.setActionTipIgnored('c');
  preferences.getTexturesCatalog().add(new page.TexturesCategory('Mine'),
    new page.CatalogTexture(null, 'Brick', page.URLContent.fromURL('https://textures.test/brick.png'), 20.5, 10.25, 'me', true));
  preferences.write();
}

for (const kind of Object.keys(STORAGES)) {
  test(`${kind}: the preferences the base wrote are read back with every value, and the ones written now are read by the base (review focus 2; BRUP:159-280, 309-381, 503-585)`, async () => {
    const configuration = { ...STORAGES[kind](), writeResourceURL: ORIGIN + 'res/%s', readResourceURL: ORIGIN + 'res/%s' };
    const writers = [['base', (p) => new p.BaseRecordedUserPreferences(configuration)], ['now', (p) => new p.RecordedUserPreferences(configuration)]];
    const readers = [['base', (p) => new p.BaseRecordedUserPreferences(configuration)], ['now', (p) => new p.RecordedUserPreferences(configuration)]];
    for (const [writerName, makeWriter] of writers) {
      const page = fresh();
      const writer = makeWriter(page);
      await settle(page);
      change(writer, page);
      const document = await stored(page, kind);
      assert.notEqual(document, null, `${writerName} wrote a document`);
      const written = snapshot(writer, page);
      for (const [readerName, makeReader] of readers) {
        const reader = makeReader(page);
        await settle(page);
        assert.deepEqual(snapshot(reader, page), written, `${writerName} wrote, ${readerName} read`);
      }
    }
  });

  test(`${kind}: a document written by the base and one written now have the same keys`, async () => {
    const configuration = STORAGES[kind]();
    const keys = [];
    for (const name of ['BaseRecordedUserPreferences', 'RecordedUserPreferences']) {
      const page = fresh();
      const writer = new page[name](configuration);
      await settle(page);
      change(writer, page);
      keys.push(Object.keys(await stored(page, kind)).sort());
    }
    assert.deepEqual(keys[1], keys[0]);
  });
}

test('the key layout of the document: Java-style names, "#n" lists, strings only (BRUP:73-113, 503-585)', async () => {
  const page = fresh();
  const preferences = new page.RecordedUserPreferences(STORAGES.localStorage());
  change(preferences, page);
  const document = JSON.parse(page.localStorage.getItem('prefs'));
  assert.deepEqual(Object.keys(document).sort(), ['aerialViewCenteredOnSelectionEnabled', 'autoSaveDelayForRecovery', 'currency', 'defaultFontName',
    'defaultValueAddedTaxPercentage', 'editingIn3DViewEnabled', 'furnitureCatalogViewedInTree', 'furnitureModelIconSize', 'furnitureViewedFromTop',
    'gridVisible', 'ignoredActionTip#1', 'ignoredActionTip#2', 'language', 'magnetismEnabled', 'navigationPanelVisible', 'newFloorThickness', 'newHomeWallHeight',
    'newWallBaseboardHeight', 'newWallBaseboardThickness', 'newWallPattern', 'newWallThickness', 'observerCameraSelectedAtChange', 'recentHomes#1', 'recentHomes#2',
    'roomFloorColoredOrTextured', 'rulersVisible', 'unit', 'valueAddedTaxEnabled', 'wallPattern']);
  assert.ok(Object.values(document).every((value) => typeof value === 'string'));
  assert.equal(document['recentHomes#2'], 'home two');
  assert.equal(document.unit, 'INCH');
  assert.equal(document.defaultValueAddedTaxPercentage, '0.2100');
});

test('RecordedUserPreferences is a UserPreferences that keeps no library (BRUP:668-751)', () => {
  const page = fresh();
  const preferences = new page.RecordedUserPreferences();
  assert.ok(preferences instanceof page.UserPreferences);
  for (const name of ['addLanguageLibrary', 'languageLibraryExists', 'furnitureLibraryExists', 'addFurnitureLibrary', 'texturesLibraryExists', 'addTexturesLibrary', 'getLibraries']) {
    assert.throws(() => preferences[name]('x'), (error) => error instanceof page.UnsupportedOperationError, name);
  }
  assert.equal(preferences.isActionTipIgnored('a'), false);
  preferences.setActionTipIgnored('a');
  assert.equal(preferences.isActionTipIgnored('a'), true);
  preferences.resetIgnoredActionTips();
  assert.equal(preferences.isActionTipIgnored('a'), false);
  // nothing to write without a URL: write() sends nothing, wherever it goes
  preferences.setUnit(page.LengthUnit.INCH);
  preferences.write();
  assert.deepEqual(page.localStorage.writes, []);
  assert.deepEqual(page.server.calls, []);
});

// ---- defects ----

test('defect 687: a document that is not JSON, or a URL or a record that is not one, leaves the defaults and the listeners (BRUP:312-376: the parse was outside the try of the XHR and IndexedDB reads)', async () => {
  const check = async (kind, prepare) => {
    const page = fresh();
    await prepare(page);
    const preferences = new page.RecordedUserPreferences(STORAGES[kind]());
    const logged = [];
    page.console = { log: (...values) => logged.push(values) };
    await settle(page);
    assert.ok(plain(preferences.getFurnitureCatalog().getCategories()).length > 0, `${kind}: the default catalogue is read`);
    assert.equal(preferences.getLengthUnit(), page.LengthUnit.CENTIMETER);
    // the listeners follow the written properties: a change is written
    preferences.setMagnetismEnabled(false);
    preferences.write();
    assert.notEqual(await stored(page, kind), null, `${kind}: a change is written`);
    return logged;
  };
  // a server that answers garbage
  await check('server', (page) => { page.server.document = 'not json {'; });
  // an IndexedDB whose blob is garbage
  await check('indexedDB', async (page) => {
    const content = new page.BlobURLContent(new page.Blob(['{"unit":']));
    content.writeBlob('indexeddb://prefsdb/files?keyPathField=name&contentField=blob&name=%s', 'prefs.json', { blobSaved() {}, blobError() {} });
    await settle(page);
  });
  // a record without a blob, an unknown record and a URL that is not an indexeddb:// one of the reading form
  const page = fresh();
  for (const url of ['indexeddb://prefsdb', 'indexeddb://prefsdb/files/blob?name=missing', 'indexeddb://prefsdb/files']) {
    const lost = new page.RecordedUserPreferences({ readPreferencesURL: url, defaultUserLanguage: 'en' });
    await settle(page);
    assert.ok(plain(lost.getFurnitureCatalog().getCategories()).length > 0, url);
  }
});

test('defect 688: a write that fails is tried again five times, then the preferences are marked to write at the next write (BRUP:569-576, 607-618: it retried every 10 s forever and had marked the properties written)', async () => {
  const page = fresh();
  const failures = [];
  const preferences = new page.RecordedUserPreferences({ ...STORAGES.server(), writingObserver: { writeFailed: (written, status, error) => failures.push([status, error]) } });
  await settle(page);
  page.server.failPosts = true;
  preferences.setMagnetismEnabled(false);
  preferences.write();
  await settle(page);
  await runTimers(page, 60);
  assert.equal(page.server.posts.length, 6); // the write and 5 retries
  assert.equal(failures.length, 6);
  assert.deepEqual(failures[0], [500, 'failed']);
  assert.equal(page.timers.length, 0);
  // the properties are still to write: the next write sends them, and a success stores them
  page.server.failPosts = false;
  preferences.write();
  await settle(page);
  assert.equal(page.server.posts.length, 7);
  assert.equal(JSON.parse(page.server.document).magnetismEnabled, 'false');
  // and once written they are no longer to write
  preferences.write();
  await settle(page);
  assert.equal(page.server.posts.length, 7);
});

test('defect 689: a write to localStorage frees the next one at once and sets no 500 ms timer behind it (BRUP:600-606: it deleted the flag twice)', async () => {
  const page = fresh();
  const preferences = new page.RecordedUserPreferences(STORAGES.localStorage());
  preferences.setMagnetismEnabled(false);
  preferences.write();
  assert.equal(page.localStorage.writes.length, 1);
  assert.deepEqual(page.timers, []);
  preferences.setGridVisible(false);
  preferences.write(); // not queued behind the first
  assert.equal(page.localStorage.writes.length, 2);
  assert.deepEqual(page.timers, []);
});

test('defect 690: the floats are written as Java writes them, Float.toString, not as the double of the float (FUP:991-1001; P4-T4-10)', () => {
  const page = fresh();
  const preferences = new page.RecordedUserPreferences(STORAGES.localStorage());
  preferences.setNewWallThickness(7.62);
  preferences.setNewWallHeight(243.84);
  preferences.setNewWallBaseboardThickness(0.9525);
  preferences.setNewWallBaseboardHeight(9);
  preferences.setNewFloorThickness(12.5);
  preferences.write();
  const document = JSON.parse(page.localStorage.getItem('prefs'));
  assert.deepEqual([document.newWallThickness, document.newHomeWallHeight, document.newWallBaseboardThickness, document.newWallBaseboardHeight, document.newFloorThickness],
    ['7.62', '243.84', '0.9525', '9.0', '12.5']);
});

test('defect 691: the ignored action tips are written one after the other from 1, and the keys left over are removed (FUP:1027-1040; BRUP:560-567 left gaps and stale keys)', async () => {
  const page = fresh();
  const preferences = new page.RecordedUserPreferences(STORAGES.localStorage());
  for (const key of ['a', 'b', 'c']) {
    preferences.setActionTipIgnored(key);
  }
  preferences.setUnit(page.LengthUnit.INCH); // a written property changed: the base writes too (defect 697 is the tips alone)
  preferences.write();
  const first = JSON.parse(page.localStorage.getItem('prefs'));
  assert.deepEqual(['ignoredActionTip#1', 'ignoredActionTip#2', 'ignoredActionTip#3'].map((key) => first[key]), ['a', 'b', 'c']);
  preferences.resetIgnoredActionTips();
  preferences.setActionTipIgnored('c');
  preferences.setUnit(page.LengthUnit.METER);
  preferences.write();
  const second = JSON.parse(page.localStorage.getItem('prefs'));
  assert.equal(second['ignoredActionTip#1'], 'c');
  assert.equal(second['ignoredActionTip#2'], undefined);
  assert.equal(second['ignoredActionTip#3'], undefined);
  const reader = new page.RecordedUserPreferences(STORAGES.localStorage());
  assert.deepEqual(['a', 'b', 'c'].map((key) => reader.isActionTipIgnored(key)), [false, false, true]);
});

test('defect 692: a shorter list of recent homes removes the keys it leaves (FUP:1008-1016; BRUP:555-559 kept them)', () => {
  const page = fresh();
  const preferences = new page.RecordedUserPreferences(STORAGES.localStorage());
  preferences.setRecentHomes(['a', 'b', 'c']);
  preferences.setUnit(page.LengthUnit.INCH); // a written property changed: the base writes too (defect 697 is the homes alone)
  preferences.write();
  preferences.setRecentHomes(['a']);
  preferences.setUnit(page.LengthUnit.METER);
  preferences.write();
  const document = JSON.parse(page.localStorage.getItem('prefs'));
  assert.equal(document['recentHomes#1'], 'a');
  assert.equal(document['recentHomes#2'], undefined);
  assert.deepEqual(plain(new page.RecordedUserPreferences(STORAGES.localStorage()).getRecentHomes()), ['a']);
});

test('defect 692: the recent homes keys past a gap are removed too (FUP:1013-1016 loops to the maximum count)', () => {
  const page = fresh();
  page.localStorage.setItem('prefs', JSON.stringify({ 'recentHomes#1': 'a', 'recentHomes#4': 'd' }));
  const preferences = new page.RecordedUserPreferences(STORAGES.localStorage());
  preferences.setRecentHomes(['a']);
  preferences.setUnit(page.LengthUnit.INCH);
  preferences.write();
  assert.equal(JSON.parse(page.localStorage.getItem('prefs'))['recentHomes#4'], undefined);
});

test('defect 693: an image whose blob cannot be read tells the writing observer and does not throw (BRUP:803 called contentsObserver, which is not defined)', async () => {
  const page = fresh();
  const failures = [];
  const preferences = new page.RecordedUserPreferences({ ...STORAGES.localStorage(), writeResourceURL: ORIGIN + 'res/%s', readResourceURL: ORIGIN + 'res/%s',
    writingObserver: { writeFailed: (written, status, error) => failures.push([status, error]) } });
  const lost = new page.IndexedDBURLContent('indexeddb://imagesdb/files/blob?name=lost.png');
  preferences.getTexturesCatalog().add(new page.TexturesCategory('Mine'), new page.CatalogTexture(null, 'Lost', lost, 1, 1, null, true));
  preferences.write();
  assert.doesNotThrow(() => page.indexedDB.flush());
  await settle(page);
  assert.deepEqual(failures, [[-1, 'Blob with key lost.png not found']]);
  // the preferences are written without it once the wait is over
  await runTimers(page);
  assert.notEqual(page.localStorage.getItem('prefs'), null);
});

test('defect 694: a texture saved elsewhere while its upload failed gets its image at its own index (BRUP:874 called the listener with two arguments)', async () => {
  const page = fresh();
  const preferences = new page.RecordedUserPreferences({ ...STORAGES.localStorage(), writeResourceURL: ORIGIN + 'res/%s', readResourceURL: ORIGIN + 'read/%s' });
  const image = new page.BlobURLContent(new page.Blob(['png'], { type: 'image/png' }));
  preferences.getTexturesCatalog().add(new page.TexturesCategory('Mine'), new page.CatalogTexture(null, 'Elsewhere', image, 1, 1, null, true));
  page.server.failPosts = true;
  preferences.write();
  await settle(page);
  image.setSavedContent(page.URLContent.fromURL('https://elsewhere.test/image.png'));
  page.server.failPosts = false;
  // the retry's timer runs before the preferences' next poll does
  const retry = page.timers.splice(page.timers.findIndex(([, delay]) => delay === 10000), 1)[0][0];
  retry();
  await settle(page);
  await runTimers(page);
  const document = JSON.parse(page.localStorage.getItem('prefs'));
  assert.equal(document['textureImage#1'], 'https://elsewhere.test/image.png');
  assert.equal(document['textureImage#undefined'], undefined);
});

test('defect 695: an upload that keeps failing is tried five times more, then the preferences are written without the image (BRUP:866-880 retried every 10 s forever and waited for it forever)', async () => {
  const page = fresh();
  const preferences = new page.RecordedUserPreferences({ ...STORAGES.localStorage(), writeResourceURL: ORIGIN + 'res/%s', readResourceURL: ORIGIN + 'read/%s' });
  const image = new page.BlobURLContent(new page.Blob(['png'], { type: 'image/png' }));
  preferences.getTexturesCatalog().add(new page.TexturesCategory('Mine'), new page.CatalogTexture(null, 'Never', image, 1, 1, null, true));
  page.server.failPosts = true;
  preferences.write();
  await runTimers(page, 80);
  assert.equal(page.server.posts.length, 6);
  const document = JSON.parse(page.localStorage.getItem('prefs'));
  assert.equal(document['textureName#1'], 'Never');
  assert.equal(document['textureImage#1'], undefined);
  // the preferences are marked to write again, which uploads the image again
  page.server.failPosts = false;
  preferences.write();
  await runTimers(page);
  assert.equal(JSON.parse(page.localStorage.getItem('prefs'))['textureImage#1'].startsWith(ORIGIN + 'read/'), true);
});

test('defect 695: a texture whose upload is given up keeps no image of an older texture at its index', async () => {
  const page = fresh();
  const preferences = new page.RecordedUserPreferences({ ...STORAGES.localStorage(), writeResourceURL: ORIGIN + 'res/%s', readResourceURL: ORIGIN + 'read/%s' });
  const category = new page.TexturesCategory('Mine');
  const old = new page.CatalogTexture(null, 'Old', page.URLContent.fromURL('https://textures.test/old.png'), 1, 1, null, true);
  preferences.getTexturesCatalog().add(category, old);
  preferences.write();
  assert.equal(JSON.parse(page.localStorage.getItem('prefs'))['textureImage#1'], 'https://textures.test/old.png');
  preferences.getTexturesCatalog().delete(old);
  const image = new page.BlobURLContent(new page.Blob(['png'], { type: 'image/png' }));
  preferences.getTexturesCatalog().add(category, new page.CatalogTexture(null, 'New', image, 1, 1, null, true));
  page.server.failPosts = true;
  preferences.write();
  await runTimers(page, 80);
  const document = JSON.parse(page.localStorage.getItem('prefs'));
  assert.equal(document['textureName#1'], 'New');
  assert.equal(document['textureImage#1'], undefined);
  const reread = new page.RecordedUserPreferences(STORAGES.localStorage()).getTexturesCatalog();
  assert.equal(JSON.stringify(plain(reread.getCategories().flatMap((c) => c.getTextures().map((t) => t.getImage().getURL())))).includes('old.png'), false);
});

test('defect 696: reading preferences from IndexedDB leaves no object URL behind (BRUP:327-340 made one in IndexedDBURLContent and dropped it)', async () => {
  const page = fresh();
  const writer = new page.RecordedUserPreferences(STORAGES.indexedDB());
  await settle(page);
  writer.setMagnetismEnabled(false);
  writer.write();
  await settle(page);
  const live = new Set();
  const create = page.URL.createObjectURL;
  const revoke = page.URL.revokeObjectURL;
  page.URL.createObjectURL = (blob) => { const url = create.call(page.URL, blob); live.add(url); return url; };
  page.URL.revokeObjectURL = (url) => { live.delete(url); revoke.call(page.URL, url); };
  try {
    const reader = new page.RecordedUserPreferences(STORAGES.indexedDB());
    await settle(page);
    assert.equal(reader.isMagnetismEnabled(), false);
    assert.equal(live.size, 0);
  } finally {
    page.URL.createObjectURL = create;
    page.URL.revokeObjectURL = revoke;
  }
});

test('defect 697: a change of the rulers, the wall pattern, the auto-save delay, the recent homes or an ignored tip is written (BRUP:292-299 left them out of the written properties)', () => {
  const changes = {
    rulers: (preferences) => preferences.setRulersVisible(false),
    wallPattern: (preferences) => preferences.setWallPattern(preferences.getPatternsCatalog().getPattern('crossHatch')),
    autoSave: (preferences) => preferences.setAutoSaveDelayForRecovery(1234),
    recentHomes: (preferences) => preferences.setRecentHomes(['x']),
    tip: (preferences) => preferences.setActionTipIgnored('x'),
    tipsReset: (preferences) => preferences.resetIgnoredActionTips(),
  };
  for (const [name, apply] of Object.entries(changes)) {
    const page = fresh();
    const preferences = new page.RecordedUserPreferences(STORAGES.localStorage());
    preferences.write();
    assert.equal(page.localStorage.writes.length, 0, `${name}: nothing changed, nothing written`);
    apply(preferences);
    preferences.write();
    assert.equal(page.localStorage.writes.length, 1, name);
  }
});

test('defect 698: an image whose blob is read later is written at the index of its texture, not at the one the loop reached (BRUP:759-835 shared the index)', async () => {
  const page = fresh();
  const preferences = new page.RecordedUserPreferences({ ...STORAGES.localStorage(), writeResourceURL: ORIGIN + 'res/%s', readResourceURL: ORIGIN + 'read/%s' });
  for (const name of ['a.png', 'b.png']) {
    new page.BlobURLContent(new page.Blob([name], { type: 'image/png' })).writeBlob('indexeddb://imagesdb/files?keyPathField=name&contentField=blob&name=%s', name, { blobSaved() {}, blobError() {} });
  }
  await settle(page);
  const category = new page.TexturesCategory('Mine');
  for (const name of ['a', 'b']) {
    preferences.getTexturesCatalog().add(category, new page.CatalogTexture(null, name, new page.IndexedDBURLContent(`indexeddb://imagesdb/files/blob?name=${name}.png`), 1, 1, null, true));
  }
  preferences.write();
  await settle(page);
  await runTimers(page);
  const document = JSON.parse(page.localStorage.getItem('prefs'));
  assert.deepEqual([document['textureName#1'], document['textureName#2']], ['a', 'b']);
  assert.match(document['textureImage#1'], /^https:\/\/server\.test\/read\//);
  assert.match(document['textureImage#2'], /^https:\/\/server\.test\/read\//);
  assert.notEqual(document['textureImage#1'], document['textureImage#2']);
});

test('defect 699: a change of the baseboard of the new walls is written (BRUP:296-297 listened to NEW_WALL_BASEBOARD_*, the properties are NEW_WALL_SIDEBOARD_*)', () => {
  for (const apply of [(p) => p.setNewWallBaseboardThickness(2), (p) => p.setNewWallBaseboardHeight(9)]) {
    const page = fresh();
    const preferences = new page.RecordedUserPreferences(STORAGES.localStorage());
    apply(preferences);
    preferences.write();
    assert.equal(page.localStorage.writes.length, 1);
  }
});

test('defect 700: the preferences wait for an image whose blob is still being read before they are written (BRUP:779-785 noted the upload only once the blob was read)', async () => {
  const page = fresh();
  const preferences = new page.RecordedUserPreferences({ ...STORAGES.localStorage(), writeResourceURL: ORIGIN + 'res/%s', readResourceURL: ORIGIN + 'read/%s' });
  new page.BlobURLContent(new page.Blob(['a'], { type: 'image/png' })).writeBlob('indexeddb://imagesdb/files?keyPathField=name&contentField=blob&name=%s', 'a.png', { blobSaved() {}, blobError() {} });
  await settle(page);
  preferences.getTexturesCatalog().add(new page.TexturesCategory('Mine'),
    new page.CatalogTexture(null, 'a', new page.IndexedDBURLContent('indexeddb://imagesdb/files/blob?name=a.png'), 1, 1, null, true));
  preferences.write();
  assert.equal(page.localStorage.writes.length, 0); // the blob is not read yet: wait
  assert.equal(page.timers.length, 1);
  assert.equal(page.timers[0][1], 1000);
  await settle(page);
  await runTimers(page);
  assert.equal(page.localStorage.writes.length, 1);
  assert.match(JSON.parse(page.localStorage.getItem('prefs'))['textureImage#1'], /^https:\/\/server\.test\/read\//);
});

test('defect 701: a boolean is read as Preferences.getBoolean reads it, "true" or "false" in any case, else the default (Preferences.getBoolean at FUP:317; BRUP:185-205 made anything else false)', () => {
  const page = fresh();
  page.localStorage.setItem('prefs', JSON.stringify({ magnetismEnabled: 'yes', gridVisible: 'TRUE', rulersVisible: 'False', navigationPanelVisible: '1' }));
  const preferences = new page.RecordedUserPreferences(STORAGES.localStorage());
  assert.equal(preferences.isMagnetismEnabled(), true); // the default, as FUP:317
  assert.equal(preferences.isGridVisible(), true);
  assert.equal(preferences.isRulersVisible(), false);
  assert.equal(preferences.isNavigationPanelVisible(), false); // the default of the page's default preferences
});

test('defect 702: a number that is not one is the default, as Preferences.getFloat and getInt read it (Preferences.getFloat and getInt at FUP:323, 341-356; BRUP:220-255 gave NaN)', () => {
  const page = fresh();
  page.localStorage.setItem('prefs', JSON.stringify({ newWallThickness: 'abc', newHomeWallHeight: '', furnitureModelIconSize: 'x', autoSaveDelayForRecovery: '1.5', newFloorThickness: '14.5' }));
  const preferences = new page.RecordedUserPreferences(STORAGES.localStorage());
  assert.equal(preferences.getNewWallThickness(), 7.5);
  assert.equal(preferences.getNewWallHeight(), 250);
  assert.equal(preferences.getFurnitureModelIconSize(), 128);
  assert.equal(preferences.getAutoSaveDelayForRecovery(), 60000);
  assert.equal(preferences.getNewFloorThickness(), 14.5);
});

test('defect 703: a unit that is not one of the seven is the default unit (FUP:287-292; BRUP:176-179 took any property of LengthUnit, "name" for one)', () => {
  const page = fresh();
  for (const name of ['name', 'constructor', 'centimeter', '']) {
    page.localStorage.setItem('prefs', JSON.stringify({ unit: name }));
    assert.equal(new page.RecordedUserPreferences(STORAGES.localStorage()).getLengthUnit(), page.LengthUnit.CENTIMETER, name);
  }
  page.localStorage.setItem('prefs', JSON.stringify({ unit: 'INCH_FRACTION' }));
  assert.equal(new page.RecordedUserPreferences(STORAGES.localStorage()).getLengthUnit(), page.LengthUnit.INCH_FRACTION);
});

// ---- the other paths of the class (what the base did, kept) ----

/** Captures what the preferences log. */
function captureLog(page) {
  const logged = [];
  page.console = { log: (...values) => logged.push(values.map(String).join(' ')) };
  return logged;
}

test('the configuration: resource URLs of the preferences win over the general ones, and every field is kept (BRUP:31-72)', async () => {
  const page = fresh();
  const preferences = new page.RecordedUserPreferences({ ...STORAGES.localStorage(), writeResourceURL: ORIGIN + 'general/%s', readResourceURL: ORIGIN + 'general-read/%s',
    writePreferencesResourceURL: ORIGIN + 'own/%s', readPreferencesResourceURL: ORIGIN + 'own-read/%s' });
  const image = new page.BlobURLContent(new page.Blob(['png'], { type: 'image/png' }));
  preferences.getTexturesCatalog().add(new page.TexturesCategory('Mine'), new page.CatalogTexture(null, 'T', image, 1, 1, null, true));
  preferences.write();
  await settle(page);
  assert.match(page.server.posts[0].url, /^https:\/\/server\.test\/own\//);
  await runTimers(page);
  assert.match(JSON.parse(page.localStorage.getItem('prefs'))['textureImage#1'], /^https:\/\/server\.test\/own-read\//);
});

test('catalogue URLs given in the configuration are the ones read, with their resources base (BRUP:377-456)', () => {
  const base = 'https://www.sweethome3d.com/libjs/';
  for (const resourcesBase of [base, undefined]) {
    const page = fresh();
    const preferences = new page.RecordedUserPreferences({ defaultUserLanguage: 'en', furnitureCatalogURLs: [base + 'resources/DefaultFurnitureCatalog.json'],
      furnitureResourcesURLBase: resourcesBase, texturesCatalogURLs: [base + 'resources/DefaultTexturesCatalog.json'], texturesResourcesURLBase: resourcesBase });
    assert.ok(plain(preferences.getFurnitureCatalog().getCategories()).length > 0);
    assert.ok(plain(preferences.getTexturesCatalog().getCategories()).length > 0);
  }
});

test('a changed language reads the default catalogues again, and keeps the modifiable textures (BRUP:284-286)', () => {
  const page = fresh();
  const preferences = new page.RecordedUserPreferences(STORAGES.localStorage());
  preferences.getTexturesCatalog().add(new page.TexturesCategory('Mine'), new page.CatalogTexture(null, 'Own', page.URLContent.fromURL('https://t.test/a.png'), 1, 1, null, true));
  const count = (catalog) => plain(catalog.getCategories()).flatMap((category) => plain(category.getTextures())).length;
  const before = count(preferences.getTexturesCatalog());
  preferences.setLanguage('fr');
  assert.equal(count(preferences.getTexturesCatalog()), before);
  assert.ok(plain(preferences.getTexturesCatalog().getCategories()).some((category) => plain(category.getTextures()).some((texture) => texture.getName() === 'Own')));
});

test('a stored value that is not an object, a unit of another case, a percentage or a pattern that is not one: the defaults (BRUP:176-237, 312-322)', async () => {
  for (const document of ['5', 'null', '[1, 2]', '"text"']) {
    const page = fresh();
    const logged = captureLog(page);
    page.localStorage.setItem('prefs', document);
    const preferences = new page.RecordedUserPreferences(STORAGES.localStorage());
    assert.equal(preferences.getLengthUnit(), page.LengthUnit.CENTIMETER, document);
    assert.equal(logged.length, 1, document);
    assert.match(logged[0], /not a JSON object/);
    preferences.setMagnetismEnabled(false);
    preferences.write();
    assert.equal(page.localStorage.writes.length, 2, document); // the test's own setItem and the write
  }
  const page = fresh();
  page.localStorage.setItem('prefs', JSON.stringify({ defaultValueAddedTaxPercentage: 'abc', wallPattern: 'nope', newWallPattern: 'nope', unit: 7,
    furnitureModelIconSize: true, newWallBaseboardHeight: 9 }));
  const preferences = new page.RecordedUserPreferences(STORAGES.localStorage());
  assert.equal(preferences.getDefaultValueAddedTaxPercentage(), null);
  assert.equal(preferences.getWallPattern().getName(), 'hatchUp');
  assert.equal(preferences.getNewWallPattern().getName(), 'hatchUp');
  assert.equal(preferences.getLengthUnit(), page.LengthUnit.CENTIMETER);
  assert.equal(preferences.isMagnetismEnabled(), true); // a value that is not text or a number is not read
  assert.equal(preferences.getFurnitureModelIconSize(), 128);
  assert.equal(preferences.getNewWallBaseboardHeight(), 9);
});

test('the reads that fail: a server that errors, times out or answers another status, a storage that throws, a read that fails or a record that is not a blob use the defaults, and log what the base logged (BRUP:324-376)', async () => {
  const defaults = (preferences, page, label) => {
    assert.ok(plain(preferences.getFurnitureCatalog().getCategories()).length > 0, label);
    assert.equal(preferences.getLengthUnit(), page.LengthUnit.CENTIMETER);
  };
  // the server: an error event, a timeout event and a 500; the query separator of a URL that has a query
  for (const event of ['error', 'timeout', 500]) {
    const page = fresh();
    const logged = captureLog(page);
    const preferences = new page.RecordedUserPreferences({ readPreferencesURL: ORIGIN + 'prefs?token=1', defaultUserLanguage: 'en' });
    const call = page.server.calls[0];
    assert.match(call.url, /^https:\/\/server\.test\/prefs\?token=1&requestId=/);
    if (typeof event === 'number') {
      call.respond(event, 'failed');
      assert.deepEqual(logged, []);
    } else {
      call.listeners[event]({});
      assert.deepEqual(logged, ["Can't read preferences from server"]);
    }
    defaults(preferences, page, String(event));
  }
  // a storage that throws
  {
    const page = fresh();
    const logged = captureLog(page);
    page.localStorage.getItem = () => { throw new Error('denied'); };
    defaults(new page.RecordedUserPreferences(STORAGES.localStorage()), page, 'storage that throws');
    assert.deepEqual(logged, ['Error: denied']);
  }
  // IndexedDB: an error of the request, a record without a blob, a blob that cannot be read
  {
    const page = fresh();
    const logged = captureLog(page);
    page.indexedDB.failNext('open');
    const preferences = new page.RecordedUserPreferences(STORAGES.indexedDB());
    await settle(page);
    defaults(preferences, page, 'open fails');
    assert.equal(logged.length, 1);
    assert.match(logged[0], /^Can't read preferences from indexedDB /);
  }
  {
    const page = fresh();
    const logged = captureLog(page);
    page.IndexedDBStore.put({ databaseName: 'prefsdb', objectStore: 'files', keyPathField: 'name' }, () => ({ name: 'prefs.json', blob: 'text' }), { done() {}, error() {} });
    await settle(page);
    const noBlob = new page.RecordedUserPreferences(STORAGES.indexedDB());
    await settle(page);
    defaults(noBlob, page, 'no blob');
    assert.deepEqual(logged, ["Can't read preferences from indexedDB undefined Record with key prefs.json has no blob in blob"]);
  }
  {
    const page = fresh();
    const logged = captureLog(page);
    new page.BlobURLContent(new page.Blob(['{}'])).writeBlob('indexeddb://prefsdb/files?keyPathField=name&contentField=blob&name=%s', 'prefs.json', { blobSaved() {}, blobError() {} });
    await settle(page);
    page.FileReader = class { readAsText() { this.onerror(); } };
    const failing = new page.RecordedUserPreferences(STORAGES.indexedDB());
    await settle(page);
    defaults(failing, page, 'reader fails');
    assert.deepEqual(logged, ["Can't read preferences from indexedDB undefined the blob can't be read"]);
  }
});

test('a write is queued 100 ms behind the one under way, and the observer is told of each success (BRUP:587-594)', async () => {
  const page = fresh();
  const written = [];
  const preferences = new page.RecordedUserPreferences({ ...STORAGES.server(), writingObserver: { writeSucceeded: () => written.push(page.server.posts.length) } });
  await settle(page);
  preferences.setMagnetismEnabled(false);
  preferences.write();
  preferences.setMagnetismEnabled(true);
  preferences.write(); // the first is not answered yet
  assert.deepEqual(page.timers.map(([, delay]) => delay), [100]);
  assert.equal(page.server.calls.filter((call) => call.method === 'POST').length, 1);
  await settle(page);
  assert.deepEqual(written, [1]);
  assert.deepEqual(page.timers.map(([, delay]) => delay), [100, 500]);
  await runTimers(page); // the 100 ms retry still finds the first write held for 500 ms: it waits again, then the 500 ms timer frees it
  assert.deepEqual(page.server.posts.map((call) => JSON.parse(call.body).magnetismEnabled), ['false', 'true']);
  assert.deepEqual(written, [1, 2]);
});

test('a write that fails tells the observer, whatever the storage: a full localStorage (an Error or not), an IndexedDB that refuses, a server that cannot be reached (BRUP:595-648)', async () => {
    for (const makeThrown of [(page) => pageError(page, 'quota'), () => 'quota text']) {
    const page = fresh();
    const thrown = makeThrown(page);
    const failures = [];
    const preferences = new page.RecordedUserPreferences({ ...STORAGES.localStorage(), writingObserver: { writeFailed: (written, status, error) => failures.push([status === thrown, error]) } });
    page.localStorage.setItem = () => { throw thrown; };
    preferences.setMagnetismEnabled(false);
    preferences.write();
    assert.deepEqual(failures, [[true, typeof thrown === 'string' ? thrown : 'quota']]);
  }
  {
    const page = fresh();
    const failures = [];
    const preferences = new page.RecordedUserPreferences({ ...STORAGES.indexedDB(), writingObserver: { writeFailed: (written, status, error) => failures.push(error) } });
    await settle(page);
    page.indexedDB.failNext('put');
    preferences.setMagnetismEnabled(false);
    preferences.write();
    await settle(page);
    assert.deepEqual(failures, ["Can't store item in files"]);
    assert.equal(page.URL.createObjectURL === undefined, false);
  }
  {
    const page = fresh();
    const failures = [];
    const preferences = new page.RecordedUserPreferences({ writePreferencesURL: ORIGIN + 'prefs?token=1', writingObserver: { writeFailed: (written, status, error) => failures.push([status, error]) } });
    preferences.setMagnetismEnabled(false);
    preferences.write();
    const call = page.server.calls[0];
    assert.match(call.url, /^https:\/\/server\.test\/prefs\?token=1&updateId=/);
    call.listeners.timeout({});
    assert.deepEqual(failures, [[0, "Can't post " + ORIGIN + 'prefs?token=1']]);
  }
});

test('the modifiable textures: a texture with no creator, one with,  an image of the storage the resources go to, a texture removed, a jpeg and a png (BRUP:457-501, 755-835)', async () => {
  const page = fresh();
  const preferences = new page.RecordedUserPreferences({ ...STORAGES.localStorage(), writeResourceURL: 'localstorage://res-%s', readResourceURL: 'localstorage://res-%s' });
  const catalog = preferences.getTexturesCatalog();
  const nameless = new page.CatalogTexture(null, 'Nameless', page.URLContent.fromURL('https://t.test/n.png'), 1, 1, null, true);
  catalog.add(new page.TexturesCategory('Other'), nameless);
  const stored = new page.LocalStorageURLContent('localstorage://elsewhere');
  const local = new page.CatalogTexture(null, 'Local', stored, 2, 2, 'me', true);
  catalog.add(new page.TexturesCategory('Mine'), local);
  preferences.write();
  let document = JSON.parse(page.localStorage.getItem('prefs'));
  assert.equal(document['textureName#2'], 'Nameless'); // the catalogue sorts its categories
  assert.equal(document['textureCategory#2'], 'Other');
  assert.equal(document['textureCreator#1'], 'me');
  assert.equal(document['textureCreator#2'], undefined);
  assert.equal(document['textureImage#1'], stored.getURL());
  assert.equal(document['textureWidth#1'], '2.0');
  // a texture removed: its keys go (a texture that has no creator any more too)
  catalog.delete(nameless);
  preferences.write();
  document = JSON.parse(page.localStorage.getItem('prefs'));
  assert.equal(document['textureName#1'], 'Local');
  assert.equal(document['textureName#2'], undefined);
  assert.equal(document['textureImage#2'], undefined);
  // read back
  const reader = new page.RecordedUserPreferences(STORAGES.localStorage());
  const textures = plain(reader.getTexturesCatalog().getCategories()).flatMap((category) => plain(category.getTextures())).filter((texture) => texture.isModifiable());
  assert.deepEqual(textures.map((texture) => [texture.getName(), texture.getCreator()]), [['Local', 'me']]);
  // a jpeg and a png are uploaded with their own extension
  const page2 = fresh();
  const preferences2 = new page2.RecordedUserPreferences({ ...STORAGES.localStorage(), writeResourceURL: ORIGIN + 'res/%s', readResourceURL: ORIGIN + 'read/%s' });
  const category = new page2.TexturesCategory('Mine');
  preferences2.getTexturesCatalog().add(category, new page2.CatalogTexture(null, 'jpeg', new page2.BlobURLContent(new page2.Blob(['j'], { type: 'image/jpeg' })), 1, 1, null, true));
  preferences2.getTexturesCatalog().add(category, new page2.CatalogTexture(null, 'png', new page2.BlobURLContent(new page2.Blob(['p'], { type: 'image/png' })), 1, 1, null, true));
  const observed = [];
  preferences2.write();
  await settle(page2);
  observed.push(...page2.server.posts.map((call) => call.url.slice(-4)).sort());
  assert.deepEqual(observed, ['.jpg', '.png']);
});

test('a saved content is in the scope of the resources when it is not an IndexedDB content, or lies in the same database of an IndexedDB write URL (BRUP:838-851)', async () => {
  const write = 'indexeddb://imagesdb/files?keyPathField=name&contentField=blob&name=%s';
  const check = async (savedUrl) => {
    const page = fresh();
    const failures = [];
    const preferences = new page.RecordedUserPreferences({ ...STORAGES.localStorage(), writeResourceURL: write, readResourceURL: 'indexeddb://imagesdb/files/blob?name=%s',
      writingObserver: { writeFailed: (...values) => failures.push(values), writeSucceeded: () => {} } });
    const image = new page.BlobURLContent(new page.Blob(['x'], { type: 'image/png' }));
    image.setSavedContent(new page.IndexedDBURLContent(savedUrl));
    preferences.getTexturesCatalog().add(new page.TexturesCategory('Mine'), new page.CatalogTexture(null, 'T', image, 1, 1, null, true));
    preferences.write();
    await settle(page);
    await runTimers(page);
    return [JSON.parse(page.localStorage.getItem('prefs'))['textureImage#1'], page.indexedDB.databases.has('imagesdb')];
  };
  // the content saved in the same store is the image: no upload
  assert.deepEqual(await check('indexeddb://imagesdb/files/blob?name=a.png'), ['indexeddb://imagesdb/files/blob?name=a.png', false]);
  // another database is not in the scope: the image is uploaded again, and its saved content is the one of the write URL
  const [url, uploaded] = await check('indexeddb://otherdb/files/blob?name=a.png');
  assert.equal(uploaded, true);
  assert.match(url, /^indexeddb:\/\/imagesdb\/files\/blob\?name=/);
});

test('an upload that is saved tells the observer with its blob, one that fails tells it too (BRUP:853-884)', async () => {
  const page = fresh();
  const told = [];
  const preferences = new page.RecordedUserPreferences({ ...STORAGES.localStorage(), writeResourceURL: ORIGIN + 'res/%s', readResourceURL: ORIGIN + 'read/%s',
    writingObserver: { writeSucceeded: (written) => told.push(['ok', written.size]), writeFailed: (written, status) => told.push(['failed', written.size, status]) } });
  preferences.getTexturesCatalog().add(new page.TexturesCategory('Mine'), new page.CatalogTexture(null, 'T', new page.BlobURLContent(new page.Blob(['abc'], { type: 'image/png' })), 1, 1, null, true));
  page.server.failPosts = true;
  preferences.write();
  await settle(page);
  page.server.failPosts = false;
  await runTimers(page);
  assert.deepEqual(told.slice(0, 2), [['failed', 3, 500], ['ok', 3]]);
});

test('a stored texture with only a name and an image: no creator, the default size 0.1 and no category (BRUP:457-501)', () => {
  const page = fresh();
  page.localStorage.setItem('prefs', JSON.stringify({ 'textureName#1': 'Bare', 'textureImage#1': 'https://t.test/b.png', 'textureName#2': 'Imageless' }));
  const reader = new page.RecordedUserPreferences(STORAGES.localStorage());
  const modifiable = plain(reader.getTexturesCatalog().getCategories()).flatMap((category) => plain(category.getTextures()).map((texture) => [category.getName(), texture]))
    .filter(([, texture]) => texture.isModifiable());
  assert.deepEqual(modifiable.map(([category, texture]) => [category, texture.getName(), texture.getCreator(), texture.getWidth(), texture.getHeight()]),
    [['', 'Bare', null, Math.fround(0.1), Math.fround(0.1)]]);
});

// The modifiable furniture of the catalogue (Import wizard, Task 4): FileUserPreferences.java at bb90e71, FUP:<line>.
const FURNITURE_RESOURCES = { writeResourceURL: ORIGIN + 'res/%s', readResourceURL: ORIGIN + 'read/%s' };
const ROTATION_Y = [[Math.cos(-Math.PI / 2), 0, Math.sin(-Math.PI / 2)], [0, 1, 0], [-Math.sin(-Math.PI / 2), 0, Math.cos(-Math.PI / 2)]];

/** A modifiable piece named `name` whose icon is a blob and whose model is the entry box.obj of a ZIP blob (what the import wizard makes). */
function importedPiece(page, name, doorOrWindow = false) {
  const icon = new page.BlobURLContent(new page.Blob(['png'], { type: 'image/png' }));
  const archive = page.BlobURLContent.fromBlob(new page.Blob(['zip'], { type: 'application/zip' }));
  const model = page.URLContent.fromURL('jar:' + archive.getURL() + '!/box.obj');
  return doorOrWindow
    ? new page.CatalogDoorOrWindow(name, icon, model, 40, 200, 100, 0, true, 1, 0, [], 16711680, ROTATION_Y, true, 1234, null, Math.PI / 8, true)
    : new page.CatalogPieceOfFurniture(name, icon, model, 40, 200, 100, 0, true, null, 16711680, ROTATION_Y, 3, 1234, null,
      Math.PI / 8, -Math.PI / 16, 1, true);
}

/** Preferences with the resource URLs of a server, and what they hold once written and settled. */
function furniturePreferences(page) {
  return new page.RecordedUserPreferences({ ...STORAGES.localStorage(), ...FURNITURE_RESOURCES });
}

test('a modifiable piece is written as Java writes it once both uploads end: every key, its icon and its model uploaded (FUP:1081-1132, 1164-1174)', async () => {
  const page = fresh();
  const preferences = furniturePreferences(page);
  preferences.getFurnitureCatalog().add(new page.FurnitureCategory('Imports'), importedPiece(page, 'Box'));
  preferences.write();
  await settle(page);
  await runTimers(page);
  const document = JSON.parse(page.localStorage.getItem('prefs'));
  const uploaded = page.server.posts.map((call) => call.url).filter((url) => url.startsWith(ORIGIN + 'res/'));
  assert.equal(uploaded.length, 2);
  const png = uploaded.find((url) => url.endsWith('.png'));
  const zip = uploaded.find((url) => url.endsWith('.zip'));
  assert.deepEqual(Object.keys(document).filter((key) => key.endsWith('#1') && key.startsWith('furniture')).sort(), [
    'furnitureBackFaceShown#1', 'furnitureCategory#1', 'furnitureColor#1', 'furnitureDepth#1', 'furnitureDoorOrWindow#1', 'furnitureElevation#1',
    'furnitureHeight#1', 'furnitureIcon#1', 'furnitureIconPitch#1', 'furnitureIconScale#1', 'furnitureIconYaw#1', 'furnitureModel#1',
    'furnitureModelFlags#1', 'furnitureModelRotation#1', 'furnitureModelSize#1', 'furnitureMovable#1', 'furnitureName#1', 'furnitureProportional#1',
    'furnitureWidth#1']); // no furnitureCreator#1 (creator null), no furnitureStaircaseCutOutShape#1 (none)
  const expected = {
    'furnitureName#1': 'Box', 'furnitureCategory#1': 'Imports',
    'furnitureIcon#1': ORIGIN + 'read/' + png.slice((ORIGIN + 'res/').length),
    'furnitureModel#1': 'jar:' + ORIGIN + 'read/' + zip.slice((ORIGIN + 'res/').length) + '!/box.obj',
    'furnitureWidth#1': '40.0', 'furnitureDepth#1': '200.0', 'furnitureHeight#1': '100.0', 'furnitureElevation#1': '0.0',
    'furnitureMovable#1': 'true', 'furnitureDoorOrWindow#1': 'false', 'furnitureColor#1': '16711680',
    'furnitureModelRotation#1': '0 0 -1 0 1 0 1 0 0', 'furnitureModelFlags#1': '3', 'furnitureBackFaceShown#1': 'true', 'furnitureModelSize#1': '1234',
    'furnitureIconYaw#1': '0.3926991', 'furnitureIconPitch#1': '-0.19634955', 'furnitureIconScale#1': '1.0', 'furnitureProportional#1': 'true',
  };
  for (const key of Object.keys(expected)) {
    assert.equal(document[key], expected[key], key);
  }
});

test('fix round 1: the uploads of the icon and the model of a piece (the resource writes) carry the headers of the configuration too', async () => {
  const page = fresh();
  const preferences = new page.RecordedUserPreferences({ ...STORAGES.localStorage(), ...FURNITURE_RESOURCES, requestHeaders: { 'X-CSRF-TOKEN': 'tok' } });
  preferences.getFurnitureCatalog().add(new page.FurnitureCategory('Imports'), importedPiece(page, 'Box'));
  preferences.write();
  await settle(page);
  await runTimers(page);
  const uploads = page.server.posts.filter((call) => call.url.startsWith(ORIGIN + 'res/'));
  assert.equal(uploads.length, 2);
  for (const upload of uploads) {
    assert.deepEqual(upload.headers, { 'X-CSRF-TOKEN': 'tok' });
  }
});

test('review focus 5: before the icon and the model are uploaded the document holds neither key, and a reload in that time finds no half piece (FUP:1086-1089; textureImage# likewise)', async () => {
  const page = fresh();
  const preferences = furniturePreferences(page);
  preferences.getFurnitureCatalog().add(new page.FurnitureCategory('Imports'), importedPiece(page, 'Box'));
  page.server.failPosts = true; // the uploads do not end: the preferences are written once they are given up
  preferences.write();
  await settle(page);
  assert.equal(page.localStorage.getItem('prefs'), null); // the write waits for the uploads
  await runTimers(page, 80);
  const document = JSON.parse(page.localStorage.getItem('prefs'));
  assert.equal(document['furnitureName#1'], 'Box');
  assert.equal(document['furnitureIcon#1'], undefined);
  assert.equal(document['furnitureModel#1'], undefined);
  // reading it back: a piece with no icon and no model is skipped (FUP:747-752)
  const reader = furniturePreferences(page);
  assert.equal(plain(reader.getFurnitureCatalog().getCategories()).some((category) => category.getName() === 'Imports'), false);
  // the next write uploads again
  page.server.failPosts = false;
  preferences.write();
  await settle(page);
  await runTimers(page);
  const again = JSON.parse(page.localStorage.getItem('prefs'));
  assert.match(again['furnitureIcon#1'], /^https:\/\/server\.test\/read\/.+\.png$/);
  assert.match(again['furnitureModel#1'], /^jar:https:\/\/server\.test\/read\/.+\.zip!\/box\.obj$/);
});

test('a door or window is written as one and read back as a CatalogDoorOrWindow (FUP:772-805, 1100)', async () => {
  const page = fresh();
  const preferences = furniturePreferences(page);
  preferences.getFurnitureCatalog().add(new page.FurnitureCategory('Imports'), importedPiece(page, 'Box door', true));
  preferences.write();
  await settle(page);
  await runTimers(page);
  assert.equal(JSON.parse(page.localStorage.getItem('prefs'))['furnitureDoorOrWindow#1'], 'true');
  const reader = furniturePreferences(page);
  const piece = reader.getFurnitureCatalog().getCategory(reader.getFurnitureCatalog().getCategories().findIndex((c) => c.getName() === 'Imports')).getPieceOfFurniture(0);
  assert.equal(piece instanceof page.CatalogDoorOrWindow, true);
  assert.equal(piece.isDoorOrWindow(), true);
});

test('one piece fewer removes every key of the last index (FUP:1134-1157)', async () => {
  const page = fresh();
  const preferences = furniturePreferences(page);
  const first = importedPiece(page, 'One');
  const second = importedPiece(page, 'Two');
  const category = new page.FurnitureCategory('Imports');
  preferences.getFurnitureCatalog().add(category, first);
  preferences.getFurnitureCatalog().add(category, second);
  preferences.write();
  await settle(page);
  await runTimers(page);
  let document = JSON.parse(page.localStorage.getItem('prefs'));
  assert.equal(Object.keys(document).filter((key) => key.startsWith('furniture') && key.endsWith('#2')).length, 19); // all but the creator and the cut-out shape
  preferences.getFurnitureCatalog().delete(second);
  preferences.write();
  await settle(page);
  document = JSON.parse(page.localStorage.getItem('prefs'));
  assert.deepEqual(Object.keys(document).filter((key) => key.startsWith('furniture') && key.endsWith('#2')), []);
  assert.equal(document['furnitureName#1'], 'One');
});

test('a piece with a creator, a cut-out shape and no colour, model size or rotation writes and reads them; the pieces that stay in other storages keep their URLs (FUP:1100-1131)', async () => {
  const page = fresh();
  const preferences = furniturePreferences(page);
  const icon = page.URLContent.fromURL('https://pieces.test/icon.png');
  const model = page.URLContent.fromURL('https://pieces.test/model.obj');
  preferences.getFurnitureCatalog().add(new page.FurnitureCategory('Imports'),
    new page.CatalogPieceOfFurniture('Plain', icon, model, 1.5, 2.5, 3.5, 4.5, false, 'M0,0 L1,0 L1,1 Z', null, [[0.70710677, 0, -0.70710677], [0, 1, 0], [0.70710677, 0, 0.70710677]], 0, null, 'me', 0, -Math.PI / 16, 1, false));
  preferences.write();
  const document = JSON.parse(page.localStorage.getItem('prefs'));
  assert.equal(document['furnitureIcon#1'], 'https://pieces.test/icon.png');
  assert.equal(document['furnitureModel#1'], 'https://pieces.test/model.obj');
  assert.equal(document['furnitureCreator#1'], 'me');
  assert.equal(document['furnitureStaircaseCutOutShape#1'], 'M0,0 L1,0 L1,1 Z');
  assert.equal(document['furnitureColor#1'], undefined);
  assert.equal(document['furnitureModelSize#1'], undefined);
  assert.equal(document['furnitureModelRotation#1'], '0.70710677 0 -0.70710677 0 1 0 0.70710677 0 0.70710677'); // a value that is not 0, 1 or -1 is Float.toString's
  assert.equal(document['furnitureBackFaceShown#1'], 'false');
  assert.equal(document['furnitureProportional#1'], 'false');
  const reader = furniturePreferences(page);
  const catalog = reader.getFurnitureCatalog();
  const read = catalog.getCategory(catalog.getCategories().findIndex((c) => c.getName() === 'Imports')).getPieceOfFurniture(0);
  assert.deepEqual([read.getName(), read.getCreator(), read.getStaircaseCutOutShape(), read.getColor(), read.getModelSize(), read.isProportional(), read.isMovable()],
    ['Plain', 'me', 'M0,0 L1,0 L1,1 Z', null, null, false, false]);
  assert.deepEqual(plain(read.getModelRotation()).map((row) => row.map((value) => Math.fround(value))), [[0.70710677, 0, -0.70710677], [0, 1, 0], [0.70710677, 0, 0.70710677]].map((row) => row.map((value) => Math.fround(value))));
});

test('reading what was written gives a piece equal in every written field, modifiable, in its category (FUP:765-806)', async () => {
  const page = fresh();
  const preferences = furniturePreferences(page);
  const piece = importedPiece(page, 'Box');
  preferences.getFurnitureCatalog().add(new page.FurnitureCategory('Imports'), piece);
  preferences.write();
  await settle(page);
  await runTimers(page);
  const reader = furniturePreferences(page);
  const catalog = reader.getFurnitureCatalog();
  const category = catalog.getCategory(catalog.getCategories().findIndex((c) => c.getName() === 'Imports'));
  assert.equal(category.getFurniture().length, 1);
  const read = category.getPieceOfFurniture(0);
  const fields = (p) => [p.getName(), p.getWidth(), p.getDepth(), p.getHeight(), p.getElevation(), p.isMovable(), p.isDoorOrWindow(), p.getColor(),
    p.getModelFlags(), p.isBackFaceShown(), p.getModelSize(), p.getCreator(), p.getIconYaw(), p.getIconPitch(), p.getIconScale(), p.isProportional(),
    p.getStaircaseCutOutShape(), plain(p.getModelRotation()).map((row) => row.map((value) => Math.abs(value) < 1E-6 ? 0 : value))];
  assert.deepEqual(fields(read), fields(piece));
  assert.equal(read.isModifiable(), true);
  assert.equal(read.getIcon().getURL(), JSON.parse(page.localStorage.getItem('prefs'))['furnitureIcon#1']);
  assert.equal(read.getModel().getURL(), JSON.parse(page.localStorage.getItem('prefs'))['furnitureModel#1']);
});

test('a piece with only a name, an icon and a model gets Java\'s defaults; a rotation that is not 9 floats is the identity; an empty icon or model is skipped (FUP:768-799, 823-846, 747-752)', () => {
  const page = fresh();
  page.localStorage.setItem('prefs', JSON.stringify({
    'furnitureName#1': 'Bare', 'furnitureIcon#1': 'https://t.test/i.png', 'furnitureModel#1': 'https://t.test/m.obj',
    'furnitureName#2': 'Turned', 'furnitureIcon#2': 'https://t.test/i.png', 'furnitureModel#2': 'https://t.test/m.obj', 'furnitureModelRotation#2': '1 2 3',
    'furnitureName#3': 'Letters', 'furnitureIcon#3': 'https://t.test/i.png', 'furnitureModel#3': 'https://t.test/m.obj', 'furnitureModelRotation#3': '1 0 0 0 1 0 0 0 x',
    'furnitureName#4': 'No icon', 'furnitureModel#4': 'https://t.test/m.obj',
    'furnitureName#5': 'No model', 'furnitureIcon#5': 'https://t.test/i.png',
    'furnitureName#6': 'Old', 'furnitureIcon#6': 'https://t.test/i.png', 'furnitureModel#6': 'https://t.test/m.obj', 'furnitureBackFaceShown#6': 'true',
    'furnitureModelRotation#6': '0 0 -1 0 1 0 1 0 0', 'furnitureColor#6': 'red', 'furnitureModelSize#6': 'big', 'furnitureCategory#6': 'Mine',
  }));
  const reader = furniturePreferences(page);
  const catalog = reader.getFurnitureCatalog();
  const read = plain(catalog.getCategories()).flatMap((category) => plain(category.getFurniture()).map((piece) => [category.getName(), piece]))
    .filter(([, piece]) => piece.isModifiable());
  assert.deepEqual(read.map(([category, piece]) => [category, piece.getName()]), [['', 'Bare'], ['', 'Letters'], ['', 'Turned'], ['Mine', 'Old']]);
  const bare = read.find(([, piece]) => piece.getName() === 'Bare')[1];
  assert.deepEqual([bare.getWidth(), bare.getDepth(), bare.getHeight(), bare.getElevation(), bare.isMovable(), bare.isDoorOrWindow(), bare.getIconYaw(),
    bare.getIconPitch(), bare.getIconScale(), bare.isProportional(), bare.getModelFlags(), bare.getColor(), bare.getModelSize(), bare.getCreator()],
  [Math.fround(0.1), Math.fround(0.1), Math.fround(0.1), 0, false, false, 0, Math.fround(-Math.PI / 16), 1, true, 0, null, null, null]);
  assert.deepEqual(plain(bare.getModelRotation()), [[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
  for (const name of ['Turned', 'Letters']) {
    assert.deepEqual(plain(read.find(([, piece]) => piece.getName() === name)[1].getModelRotation()), [[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
  }
  const old = read.find(([, piece]) => piece.getName() === 'Old')[1];
  assert.deepEqual([old.getModelFlags(), old.getColor(), old.getModelSize()], [page.PieceOfFurniture.SHOW_BACK_FACE, null, null]);
  assert.deepEqual(plain(old.getModelRotation()), [[0, 0, -1], [0, 1, 0], [1, 0, 0]]);
});

test('loading the preferences does not mark them updated, a catalogue add does (RecordedUserPreferences listener beside the textures\')', () => {
  const page = fresh();
  page.localStorage.setItem('prefs', JSON.stringify({ 'furnitureName#1': 'Bare', 'furnitureIcon#1': 'https://t.test/i.png', 'furnitureModel#1': 'https://t.test/m.obj' }));
  const before = page.localStorage.writes.length; // the setItem above
  const preferences = furniturePreferences(page);
  preferences.write();
  assert.equal(page.localStorage.writes.length, before);
  preferences.getFurnitureCatalog().add(new page.FurnitureCategory('Imports'), new page.CatalogPieceOfFurniture('Plain', page.URLContent.fromURL('https://t.test/i.png'),
    page.URLContent.fromURL('https://t.test/m.obj'), 1, 1, 1, 0, false, null, null, null, 0, null, null, 0, 0, 1, true));
  preferences.write();
  assert.equal(page.localStorage.writes.length, before + 1);
});

test('a piece whose icon and model are saved elsewhere or in the storage of the resources is not uploaded again (FUP:1086-1089)', async () => {
  const page = fresh();
  const preferences = new page.RecordedUserPreferences({ ...STORAGES.localStorage(), writeResourceURL: 'localstorage://res-%s', readResourceURL: 'localstorage://res-%s' });
  const piece = importedPiece(page, 'Saved');
  piece.getIcon().setSavedContent(page.URLContent.fromURL('https://elsewhere.test/icon.png'));
  page.URLContent.fromURL(piece.getModel().getJAREntryURL()).setSavedContent(page.URLContent.fromURL('https://elsewhere.test/model.zip'));
  const stored = page.URLContent.fromURL('localstorage://elsewhere');
  const second = new page.CatalogPieceOfFurniture('Stored', stored, new page.LocalStorageURLContent('localstorage://model'), 1, 1, 1, 0, false, null, null, null, 0, null, null, 0, 0, 1, true);
  preferences.getFurnitureCatalog().add(new page.FurnitureCategory('Imports'), piece);
  preferences.getFurnitureCatalog().add(new page.FurnitureCategory('Imports'), second);
  preferences.write();
  await settle(page);
  const document = JSON.parse(page.localStorage.getItem('prefs'));
  assert.equal(document['furnitureName#1'], 'Saved'); // the catalogue sorts a category's pieces by name
  assert.equal(document['furnitureIcon#1'], 'https://elsewhere.test/icon.png');
  assert.equal(document['furnitureModel#1'], 'jar:https://elsewhere.test/model.zip!/box.obj');
  assert.equal(document['furnitureName#2'], 'Stored');
  assert.equal(document['furnitureIcon#2'], 'localstorage://elsewhere');
  assert.equal(document['furnitureModel#2'], 'localstorage://model');
  assert.equal(page.server.posts.length, 0);
});

test('a rotation that is not 9 floats is the identity only for a NumberFormatException; any other error of the parse is not swallowed (FUP:843 catches NumberFormatException only)', () => {
  const stored = (rotation) => ({ 'furnitureName#1': 'Turned', 'furnitureIcon#1': 'https://t.test/i.png', 'furnitureModel#1': 'https://t.test/m.obj', 'furnitureModelRotation#1': rotation });
  const turned = (page) => plain(furniturePreferences(page).getFurnitureCatalog().getCategories()).flatMap((category) => plain(category.getFurniture()))
    .filter((piece) => piece.isModifiable()).map((piece) => piece.getName());
  const page = fresh();
  const parse = page.Floats.parseFloat;
  // the default catalogue reads its numbers with the same function: only this text fails
  page.Floats.parseFloat = (text) => {
    if (text === 'boom') {
      throw new TypeError('not a number error');
    }
    return parse(text);
  };
  try {
    page.localStorage.setItem('prefs', JSON.stringify(stored('1 0 0 0 1 0 0 0 x')));
    assert.deepEqual(turned(page), ['Turned']); // a NumberFormatException: the identity, the piece is read
    page.localStorage.setItem('prefs', JSON.stringify(stored('1 0 0 0 1 0 0 0 boom')));
    // any other error stops the reading of the preferences, as Java's does for the exception it does not catch: the piece is not read
    assert.deepEqual(turned(page), []);
  } finally {
    page.Floats.parseFloat = parse;
  }
});

test('the preferences are written with the headers of the configuration (a backend\'s CSRF token) and read without them; no header is added without a configuration', async () => {
  const page = fresh();
  const preferences = new page.RecordedUserPreferences({ ...STORAGES.server(), requestHeaders: { 'X-CSRF-TOKEN': 'tok', 'X-Other': 'x' } });
  await settle(page);
  preferences.setMagnetismEnabled(false);
  preferences.write();
  await settle(page);
  const [post] = page.server.posts;
  assert.deepEqual(post.headers, { 'X-CSRF-TOKEN': 'tok', 'X-Other': 'x' });
  assert.deepEqual(page.server.calls.filter((call) => call.method === 'GET').map((call) => call.headers), [{}], 'the read carries none');
  const plain = fresh();
  const unheaded = new plain.RecordedUserPreferences(STORAGES.server());
  await settle(plain);
  unheaded.setMagnetismEnabled(false);
  unheaded.write();
  await settle(plain);
  assert.deepEqual(plain.server.posts[0].headers, {});
});

test('P6-T6-3, Task 7: with a resourceStore (a backend\'s), an image goes to the store, not to writeResourceURL, and the preferences keep the name the store answers (<sha256>.<ext>) under readResourceURL, whatever name the preferences made for it', async () => {
  const page = fresh();
  const stored = [];
  const preferences = new page.RecordedUserPreferences({ ...STORAGES.localStorage(), writeResourceURL: ORIGIN + 'res/%s', readResourceURL: ORIGIN + 'read/%s',
    requestHeaders: { 'X-CSRF-TOKEN': 'tok' },
    resourceStore: { storeResource: (blob, observer) => { stored.push(blob); observer.stored('a'.repeat(64) + '.png'); return { abort() {} }; } } });
  const image = new page.BlobURLContent(new page.Blob(['png'], { type: 'image/png' }));
  preferences.getTexturesCatalog().add(new page.TexturesCategory('Mine'), new page.CatalogTexture(null, 'Kept', image, 1, 1, null, true));
  preferences.write();
  await runTimers(page);
  assert.equal(stored.length, 1);
  assert.equal(stored[0].type, 'image/png');
  assert.deepEqual(page.server.posts, [], 'nothing went to writeResourceURL');
  assert.equal(JSON.parse(page.localStorage.getItem('prefs'))['textureImage#1'], `${ORIGIN}read/${'a'.repeat(64)}.png`);
});

test('Task 7: a resourceStore that fails is told to the writing observer with its status and text, asked again after 10 s up to five more times, then the preferences are written without the image', async () => {
  const page = fresh();
  const attempts = [];
  const failures = [];
  const preferences = new page.RecordedUserPreferences({ ...STORAGES.localStorage(), writeResourceURL: ORIGIN + 'res/%s', readResourceURL: ORIGIN + 'read/%s',
    writingObserver: { writeFailed: (written, status, error) => failures.push([status, error]) },
    resourceStore: { storeResource: (blob, observer) => { attempts.push(blob); observer.failed(422, 'Not a PNG'); return { abort() {} }; } } });
  const image = new page.BlobURLContent(new page.Blob(['png'], { type: 'image/png' }));
  preferences.getTexturesCatalog().add(new page.TexturesCategory('Mine'), new page.CatalogTexture(null, 'Never', image, 1, 1, null, true));
  preferences.write();
  await runTimers(page, 80);
  assert.equal(attempts.length, 6);
  assert.equal(failures.length, 6);
  assert.deepEqual(failures[0], [422, 'Not a PNG']);
  const document = JSON.parse(page.localStorage.getItem('prefs'));
  assert.equal(document['textureName#1'], 'Never');
  assert.equal(document['textureImage#1'], undefined);
});

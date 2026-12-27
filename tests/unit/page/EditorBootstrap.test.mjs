// The start of the page (sh3djs/src/ui/EditorBootstrap.ts, written for this fork, no Java original; page-code wave, plan 7, step 6), which page/main.js runs: the configuration it reads from the
// page's editor-config element (docs/TYPING.md, the backend contract), what keeps the edit lock, and what is opened. The page finds its scripts' catalogues and textures from the document's base, not
// from its own address: a host may serve the page at /render/designs/5 with a <base> that names the folder of the editor's files.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { loadCore, plain } from '../support/core.mjs';

const page = loadCore({ stubs: ['setTimeout', 'document'], prepare: (context) => { context.URL = URL; } });
const { EditorBootstrap } = page;
const URL_LIST = (names, base) => names.map((name) => base + name);
const FURNITURE = ['lib/resources/DefaultFurnitureCatalog.json', 'lib/resources/GardenCatalog.json'];
const TEXTURES = ['lib/resources/DefaultTexturesCatalog.json', 'lib/resources/NaturalTexturesCatalog.json', 'lib/resources/MaterialTexturesCatalog.json'];
const BACKEND = {
  designId: 5, designName: 'Casa', csrfToken: 'tok', currentFile: 4, readOnly: null, canCreate: true,
  urls: { file: '/designs/5/file', lock: '/designs/5/lock', lockRelease: '/designs/5/lock/release', resources: '/resources', preferences: '/preferences', list: '/designs', login: '/login', promote: '/designs/5/promote' },
};
/** A value of the page's realm, as JSON.parse gives it there. */
const inPage = (value) => vm.runInContext(`(${JSON.stringify(value)})`, page);

test('the files of the page come from the document\'s base, the catalogues the configuration adds after the default ones', () => {
  const configuration = EditorBootstrap.configurationOf(inPage({ mode: 'local-file', furnitureCatalogs: ['more/Catalog.json'] }), 'https://host.test/editor/page.html', 'https://host.test/render/designs/5?x=a/b');
  assert.deepEqual(plain(configuration.furnitureCatalogURLs), URL_LIST([...FURNITURE, 'more/Catalog.json'], 'https://host.test/editor/'));
  assert.deepEqual(plain(configuration.texturesCatalogURLs), URL_LIST(TEXTURES, 'https://host.test/editor/'));
  assert.equal(configuration.furnitureResourcesURLBase, 'https://host.test/editor/');
  assert.equal(configuration.texturesResourcesURLBase, 'https://host.test/editor/');
  assert.deepEqual([configuration.writeHomeWithWorker, configuration.compressionLevel], [true, 5]);
});

test('a page with no base finds them beside itself; with no backend the homes hold all their contents and nothing is recovered', () => {
  const configuration = EditorBootstrap.configurationOf(inPage({ mode: 'local-file' }), 'http://127.0.0.1:8295/?design=2', 'http://127.0.0.1:8295/?design=2');
  assert.deepEqual(plain(configuration.furnitureCatalogURLs), URL_LIST(FURNITURE, 'http://127.0.0.1:8295/'));
  assert.deepEqual([configuration.includeAllContent, configuration.backend, configuration.autoRecovery], [true, undefined, undefined]);
});

test('a backend\'s settings are read from the page\'s own address, and its unsaved work is recovered', () => {
  const configuration = EditorBootstrap.configurationOf(inPage({ mode: 'backend', backend: BACKEND }), 'https://host.test/editor/', 'https://host.test/render/designs/5');
  assert.equal(configuration.backend.designId, 5);
  assert.equal(configuration.backend.urls.file, 'https://host.test/designs/5/file');
  assert.deepEqual([configuration.includeAllContent, configuration.autoRecovery], [undefined, true]);
});

test('a bad configuration stops the page, naming what is wrong', () => {
  const read = (config) => () => EditorBootstrap.configurationOf(inPage(config), 'http://h/', 'http://h/');
  for (const config of [null, 'text', ['list']]) assert.throws(read(config), { message: 'editor-config is not an object' });
  assert.throws(read({}), { message: 'editor-config: unknown mode undefined' });
  assert.throws(read({ mode: 'cloud' }), { message: 'editor-config: unknown mode cloud' });
  assert.throws(read({ mode: 'local-file', furnitureCatalogs: 'x.json' }), { message: 'editor-config: furnitureCatalogs is not a list' });
  assert.throws(read({ mode: 'local-file', textureCatalogs: 'x.json' }), { message: 'editor-config: textureCatalogs is not a list' });
  assert.deepEqual([...read({ mode: 'local-file', textureCatalogs: ['../host/textures.json'] })().texturesCatalogURLs].slice(-1).map((url) => url.replace(/^.*\/\.\./, '..')), ['../host/textures.json']);
  assert.throws(read({ mode: 'local-file', furnitureCatalogs: ['x.json', 3] }), { message: 'editor-config: furnitureCatalogs holds 3' });
  for (const language of ['Spanish', 'es-ES', '', 5, null]) assert.throws(read({ mode: 'local-file', language }), { message: `editor-config: unknown language ${language}` });
  assert.throws(read({ mode: 'backend' }), (error) => /backend/.test(error.message));
});

/** Runs page/main.js with `config` in the page's element (none: no element) on an application that records what it is asked. */
function started(config) {
  const calls = [];
  let language;
  const listeners = {};
  const listen = (where) => (type, listener, capture) => { listeners[`${where} ${type}`] = { listener, capture }; };
  page.timers.length = 0;
  page.window = { location: { href: 'https://host.test/render/designs/5' }, addEventListener: listen('window') };
  page.document = { baseURI: 'https://host.test/editor/', addEventListener: listen('document'), getElementById: (id) => (id === 'editor-config' && config !== undefined ? { textContent: JSON.stringify(config) } : null) };
  const session = { noteInput: () => calls.push('input'), stop: () => calls.push('stop') };
  page.SweetHome3DJSApplication = class {
    constructor(configuration) { this.configuration = configuration; language = page.window.defaultLocaleLanguageAndCountry; }
    getBackend() { return this.configuration.backend === undefined ? null : { session }; }
    createHome() { return 'new home'; }
    addHome(home) { calls.push(`add ${home}`); }
    openDesign() { calls.push('open design'); }
  };
  vm.runInContext(readFileSync(new URL('../../../page/main.js', import.meta.url), 'utf8'), page);
  return { calls, listeners, language, application: page.application };
}

test('main.js starts the page: with no backend a new home is opened once the page is ready, and nothing holds a lock', () => {
  const { calls, listeners, application } = started({ mode: 'local-file' });
  assert.ok(application instanceof page.SweetHome3DJSApplication);
  assert.deepEqual(calls, []);
  page.timers.forEach(([task]) => task());
  assert.deepEqual(calls, ['add new home']);
  assert.deepEqual(Object.keys(listeners), []);
});

test('main.js starts the page in the language its host names, before the application reads its texts; with none the browser\'s is kept', () => {
  assert.equal(started({ mode: 'local-file' }).language, undefined);
  assert.equal(started({ mode: 'local-file', language: 'es' }).language, 'es');
  assert.equal(started({ mode: 'local-file', language: 'pt_BR' }).language, 'pt_BR');
});

test('main.js starts the page: the design of a backend is opened; a person\'s input keeps its lock, a script\'s does not, and a page that is left lets it go', () => {
  const { calls, listeners } = started({ mode: 'backend', backend: BACKEND });
  page.timers.forEach(([task]) => task());
  assert.deepEqual(calls, ['open design']);
  assert.deepEqual(Object.keys(listeners), ['document pointerdown', 'document wheel', 'document keydown', 'window pagehide']);
  for (const type of ['pointerdown', 'wheel', 'keydown']) {
    assert.equal(listeners[`document ${type}`].capture, true);
    listeners[`document ${type}`].listener({ isTrusted: false });
    listeners[`document ${type}`].listener({ isTrusted: true });
  }
  listeners['window pagehide'].listener({});
  assert.deepEqual(calls, ['open design', 'input', 'input', 'input', 'stop']);
});

test('a page with no editor-config element says so', () => {
  assert.throws(() => started(undefined), { message: 'editor-config is missing' });
});

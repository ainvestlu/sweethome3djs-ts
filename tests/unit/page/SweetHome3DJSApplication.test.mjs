// SweetHome3DJSApplication (sh3djs/src/ui/SweetHome3DJSApplication.ts; page-code wave, plan 7, step 6): what the page's application makes with and without a backend, and how it opens the design of one.
// The values are those of the base's JavaScript and of the backend contract (docs/superpowers/specs/2026-12-12-editor-conversion-design.md, section 5). Its new home, its homes' listeners and its recovery
// are in NewHome.test.mjs, HomeApplication.test.mjs and AutoRecoveryManager.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { dialogPage } from '../support/dialog-page.mjs';

const page = dialogPage();
page.console.log = () => {};
page.URL = URL;
page.document.baseURI = 'https://editor.test/editor/';
const { Home, SweetHome3DJSApplication } = page;

const URLS = { file: '/designs/5/file', lock: '/designs/5/lock', lockRelease: '/designs/5/lock/release', resources: '/resources', preferences: '/preferences', list: '/designs', login: '/login', promote: '/designs/5/promote' };
const BLOCK = { designId: 5, designName: 'Mi diseño', csrfToken: 'tok', currentFile: 4, readOnly: null, canCreate: true, urls: URLS };

/** The page's application for a design, on default preferences, its session and its recorder's reading doubled; `log` is what they and the browser were asked. */
function design({ block = {}, configuration = {}, changes = null } = {}) {
  const log = { went: [], started: 0, reads: [], banner: [] };
  const navigator = { go: (url) => log.went.push(url), reload: () => log.went.push('reload') };
  const application = new SweetHome3DJSApplication({ backend: page.BackendSettings.read({ ...BLOCK, ...block }, 'https://editor.test/'), navigator, ...configuration });
  const preferences = new page.DefaultUserPreferences(false, 'en');
  preferences.getLocalizedString = (family, key, ...parameters) => `${family}.${key}(${parameters.join(',')})`;
  application.getUserPreferences = () => preferences;
  const { session, recorder } = application.getBackend();
  session.start = () => { log.started++; };
  recorder.readDesign = (file, observer) => { log.reads.push({ file, observer }); };
  recorder.libraryChanges = () => changes;
  const banner = application.getBanner();
  for (const name of ['showReadOnly', 'libraryChanged']) banner[name] = (...args) => log.banner.push([name, ...args]);
  const controllers = [];
  const { createHomeController } = application;
  application.createHomeController = (home) => {
    const controller = createHomeController.call(application, home);
    controller.getView = () => ({ setEnabled() {} });
    controller.compareWithLibrary = () => log.banner.push(['compare', home]);
    controllers.push(controller);
    return controller;
  };
  return { application, log, controllers, preferences, session, recorder };
}

test('with no configuration (the tests of the base) the application has no backend, the recorder of the files and the default preferences', () => {
  const application = new SweetHome3DJSApplication();
  assert.equal(application.getVersion(), '7.5.2');
  assert.equal(application.getBackend(), null);
  assert.ok(application.getHomeRecorder() instanceof page.HomeRecorder);
  assert.ok(application.getHomeRecorder() === application.getHomeRecorder());
  assert.ok(application.getUserPreferences() instanceof page.DefaultUserPreferences);
  assert.ok(application.getViewFactory() instanceof page.JSViewFactory);
  assert.ok(application.getViewFactory() === application.getViewFactory());
  assert.throws(() => application.openDesign(), page.IllegalStateError);
  assert.throws(() => application.addHome(null), page.IllegalArgumentError);
});

test('the files of the computer are read and written by a recorder of their own, at the compression of the page (5 when it says none)', () => {
  for (const [configuration, level] of [[undefined, 5], [{}, 5], [{ compressionLevel: 2 }, 2]]) {
    const application = new SweetHome3DJSApplication(configuration);
    const recorder = application.getComputerFileRecorder();
    assert.ok(recorder instanceof page.ComputerFileRecorder);
    assert.ok(application.getComputerFileRecorder() === recorder);
    assert.deepEqual([recorder.configuration.compressionLevel, recorder.configuration.includeAllContent, recorder.configuration.writeHomeWithWorker], [level, true, true]);
  }
});

test('with a configuration and no backend the preferences are the recorded ones and a home has the controller of the files, which knows the default name', () => {
  for (const [configuration, name] of [[undefined, undefined], [{ defaultHomeName: 'home-x' }, 'home-x']]) {
    const application = new SweetHome3DJSApplication(configuration);
    if (configuration !== undefined) assert.ok(application.getUserPreferences() instanceof page.RecordedUserPreferences);
    const controller = application.createHomeController(new Home(250));
    assert.ok(controller instanceof page.LocalFileHomeController);
    assert.equal(controller.defaultHomeName, name);
  }
});

test('a home has the controller made for it, whatever its place; a home of another application has none', () => {
  const { application, controllers } = design();
  const homes = [new Home(250), new Home(250)];
  homes.forEach((home) => application.addHome(home));
  assert.ok(application.getHomeController(homes[1]) === controllers[1]);
  application.deleteHome(homes[0]);
  assert.ok(application.getHomeController(homes[1]) === controllers[1]);
  assert.throws(() => application.getHomeController(homes[0]), page.IllegalArgumentError);
});

test('openDesign opens the file of the design, then takes the lock', () => {
  const { application, log, controllers } = design();
  application.openDesign();
  assert.equal(log.reads[0].file, null);
  assert.equal(log.started, 0);
  const home = new Home(250);
  log.reads[0].observer.homeLoaded(home);
  assert.ok(application.getHomes()[0] === home);
  assert.ok(controllers[0] instanceof page.BackendHomeController);
  assert.deepEqual([log.started, log.banner], [1, []]);
});

test('openDesign says why a design is read-only, before it is read', () => {
  const { application, log } = design({ block: { readOnly: { reason: 'frozen' } } });
  application.openDesign();
  assert.equal(log.banner[0][0], 'showReadOnly');
  assert.equal(log.banner[0][1].reason, 'frozen');
});

test('openDesign offers what the library changed since the copy was made; the comparison is of the home open when it is asked for', () => {
  const copy = { following: false, base: 2, latest: 3 };
  const { application, log } = design({ block: { copy }, changes: {} });
  application.openDesign();
  log.reads[0].observer.homeLoaded(new Home(250));
  const [name, base, compare] = log.banner[0];
  assert.deepEqual([name, base], ['libraryChanged', 2]);
  application.deleteHome(application.getHomes()[0]);
  compare();
  assert.equal(log.banner.length, 1, 'no home open: nothing to compare');
  const other = new Home(250);
  application.addHome(other);
  compare();
  assert.ok(log.banner[1][0] === 'compare' && log.banner[1][1] === other);
  application.homeControllers[0] = {};
  compare();
  assert.equal(log.banner.length, 2);
});

test('openDesign offers nothing for a copy with no change to take', () => {
  const { application, log } = design({ block: { copy: { following: false, base: 3, latest: 3 } } });
  application.openDesign();
  log.reads[0].observer.homeLoaded(new Home(250));
  assert.deepEqual(log.banner, []);
});

test('openDesign puts the button back to the host first in the tool bar; with no design open it leaves at once, with one it asks its controller', () => {
  const toolBar = page.document.createElement('div');
  toolBar.id = 'home-pane-toolbar';
  page.document.body.appendChild(toolBar);
  toolBar.appendChild(page.document.createElement('span'));
  const { application, log, controllers } = design({ block: { exit: { url: '/designs?from=editor', label: 'Volver <b>' } } });
  application.openDesign();
  const button = toolBar.firstChild;
  assert.deepEqual([button.id, button.className, button.textContent, button.title, toolBar.childNodes.length], ['toolbar-button-HOST_EXIT', 'host-exit', '\u2190 Volver <b>', 'Volver <b>', 2]);
  button.dispatch('click', new page.Event('click'));
  assert.deepEqual(log.went, ['https://editor.test/designs?from=editor']);
  log.reads[0].observer.homeLoaded(new Home(250));
  let asked = 0;
  controllers[0].exit = () => { asked++; };
  button.dispatch('click', new page.Event('click'));
  assert.deepEqual([asked, log.went.length], [1, 1]);
  page.document.body.removeChild(toolBar);
});

test('the view factory gets the catalogue tabs of the backend, none without them', () => {
  const real = page.JSViewFactory;
  const given = [];
  page.JSViewFactory = class { constructor(...args) { given.push(JSON.parse(JSON.stringify(args))); } };
  const tabs = [{ label: 'A', prefix: 'a#' }, { label: 'B', prefix: null }];
  design({ block: { catalogTabs: tabs } }).application.getViewFactory();
  design().application.getViewFactory();
  page.JSViewFactory = real;
  assert.deepEqual(given, [[tabs], []]);
});

test('a design with no file yet opens as a new home of its name', () => {
  const { application, log } = design();
  application.openDesign();
  log.reads[0].observer.noFile();
  assert.deepEqual([application.getHomes()[0].getName(), log.started], ['Mi diseño', 1]);
});

test('a login that ended before the design is read goes to the login page; a design that can\'t be read opens nothing and a dialog says why', () => {
  const { application, log, preferences } = design();
  application.openDesign();
  log.reads[0].observer.sessionEnded();
  assert.deepEqual(log.went, ['https://editor.test/login']);
  log.reads[0].observer.homeError(new Error('not a zip'));
  page.runTimers(1000);
  const dialog = page.JSDialog.getTopMostDialog();
  assert.equal(dialog.findElement('.title').textContent, preferences.getLocalizedString('HomePane', 'error.title'));
  assert.match(dialog.findElement('.dialog-body').textContent, /Mi diseño.*not a zip/s);
  assert.deepEqual([application.getHomes().length, log.started], [0, 0]);
  dialog.close();
  page.runTimers(1000);
});

test('without a navigator of the configuration the page leaves with its window\'s location', () => {
  const { application } = design({ configuration: { navigator: undefined } });
  const went = [];
  page.window = { location: { assign: (url) => went.push(url), reload: () => went.push('reload') } };
  const navigator = application.getNavigator();
  navigator.go('/login');
  navigator.reload();
  assert.deepEqual(went, ['/login', 'reload']);
  assert.ok(new SweetHome3DJSApplication().getNavigator() !== navigator);
});

test('the session keeps time with the window, and starts its saves from the recorder\'s file', () => {
  const { session, recorder, application } = design();
  const asked = [];
  page.window = { setTimeout: (task, ms) => { asked.push(['set', ms]); return 7; }, clearTimeout: (id) => asked.push(['clear', id]) };
  assert.equal(session.clock.now(), page.now);
  assert.equal(session.clock.setTimeout(() => {}, 30), 7);
  session.clock.clearTimeout(7);
  assert.deepEqual(asked, [['set', 30], ['clear', 7]]);
  assert.equal(session.startedFrom(), 4);
  recorder.setCurrentFile(9);
  assert.equal(session.startedFrom(), 9);
  assert.ok(application.getHomeRecorder() === recorder);
});

test('a design\'s unsaved work can be kept once the recovery is launched, and the files of the computer have the page\'s recorder', () => {
  const { application } = design();
  const controller = application.createHomeController(new Home(250));
  const kept = [];
  controller.keepWork((done) => kept.push(done));
  assert.deepEqual(kept, [false]);
  application.autoRecoveryManager = { keepNow: (done) => done(true) };
  controller.keepWork((done) => kept.push(done));
  assert.deepEqual(kept, [false, true]);
  assert.ok(controller.computerFileRecorder() === application.getComputerFileRecorder());
  // a file that names a resource of the backend by its whole address opens: what the backend stores by its content is as good as an entry of the file
  const url = new page.URL(application.getHomeRecorder().resourceUrl(`${'0f'.repeat(32)}.jpg`), page.document.baseURI).href;
  const handler = application.getComputerFileRecorder().getHomeXMLHandler();
  assert.equal(handler.parseContent('texture', new Map([['image', url]]), 'image').getURL(), url);
});

test('autoRecovery launches the manager once the page is made; a tab that is hidden keeps its unsaved work at once (defect 869)', () => {
  const listeners = [];
  const listen = page.document.addEventListener;
  page.document.addEventListener = (type, listener) => { if (type === 'visibilitychange') listeners.push(listener); };
  const { application } = design({ configuration: { autoRecovery: true } });
  assert.equal(application.autoRecoveryManager, null);
  const manager = { keepNow: (done) => { kept++; done(true); } };
  let kept = 0;
  const { AutoRecoveryManager } = page;
  page.AutoRecoveryManager = function Double() { return manager; };
  page.runTimers();
  page.AutoRecoveryManager = AutoRecoveryManager;
  page.document.addEventListener = listen;
  assert.ok(application.autoRecoveryManager === manager);
  const home = new Home(250);
  application.addHome(home);
  page.document.visibilityState = 'hidden';
  listeners[0]();
  assert.equal(kept, 0, 'nothing is unsaved');
  home.setModified(true);
  listeners[0]();
  assert.equal(kept, 1);
});

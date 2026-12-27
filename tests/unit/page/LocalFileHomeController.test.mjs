// LocalFileHomeController and FileDialogs (sh3djs/src/ui; page-code wave, plan 7, step 6): Open and Save as of a page with no backend, on the page's real dialogs. The values are those of the base's
// controller (SweetHome3DJSApplication.js) but for the two windows of the browser it used: the name of Save as is asked in a dialog, and a file that can't be opened is told in one (docs/FORK.md, defect 883).
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { dialogPage } from '../support/dialog-page.mjs';
import { javaDefaultPreferences } from '../support/test-preferences.mjs';

const page = dialogPage();
page.console.log = () => {};
const { ComputerFiles, FileDialogs, Home, HomeApplication, LocalFileHomeController } = page;
const DEFAULT_NAME = 'home-default';
const TEXTS = { 'FileContentManager.homeExtension': '.sh3d', 'FileContentManager.homeExtension2': '.sh3x' };

/** A controller of a home called `named`, its recorder, its view and the file chooser doubles; `log` is what they were asked. */
function rig({ named = 'Casa.sh3d', modified = false, recovered = false, defaultHomeName } = {}) {
  const log = { questions: [], disposed: 0, writes: [], reads: [], chosen: [], downloads: [], aborted: 0, revoked: [] };
  const preferences = javaDefaultPreferences(page);
  preferences.getLocalizedString = (family, key, ...given) => {
    const parameters = given.filter((parameter) => parameter !== undefined);
    const name = `${typeof family === 'string' ? family : family.name}.${key}`;
    return TEXTS[name] ?? `${name}${parameters.length > 0 ? `(${parameters.join(',')})` : ''}`;
  };
  const recorder = {
    writeHome: (home, name, observer) => { log.writes.push({ home, name, observer }); return { abort: () => { log.aborted++; } }; },
    readHome: (url, observer) => { log.reads.push({ url, observer }); },
  };
  const application = new (class extends HomeApplication {
    getHomeRecorder() { return recorder; }
    getUserPreferences() { return preferences; }
    createHome() { const home = new Home(250); home.setName('new'); return home; }
  })();
  const home = new Home(250);
  home.setName(named);
  home.setModified(modified);
  home.setRecovered(recovered);
  application.addHome(home);
  const own = { confirmSave: (name, answer) => log.questions.push({ name, answer }), dispose: () => { log.disposed++; } };
  const view = new Proxy(own, { get: (target, name) => target[name] ?? (() => {}) });
  const viewFactory = new Proxy({}, { get: (target, name) => (name === 'createHomeView' ? () => view : () => new Proxy({}, { get: () => () => {} })) });
  ComputerFiles.chooseFile = (accept, chosen) => log.chosen.push({ accept, chosen });
  ComputerFiles.download = (data, name) => log.downloads.push([data, name]);
  page.URL = { createObjectURL: (file) => `blob:${file.name}`, revokeObjectURL: (url) => log.revoked.push(url) };
  return { controller: new LocalFileHomeController(home, application, viewFactory, defaultHomeName), home, application, log, preferences };
}
const names = (application) => Array.from(application.getHomes(), (home) => home.getName());
const settle = () => page.runTimers(1000);
const dialog = () => { settle(); return page.JSDialog.getTopMostDialog(); };
const press = (shown, selector) => { shown.findElement(selector).click(); settle(); };
const body = (shown) => shown.findElement('.dialog-body').textContent;

test('New home closes a home with nothing to lose and opens a new one', () => {
  const { controller, application, log } = rig();
  controller.newHome();
  assert.deepEqual(names(application), ['new']);
  assert.deepEqual([log.questions.length, log.disposed], [0, 1]);
});

test('New home and Open ask first about a home modified or recovered: Cancel keeps it, "do not save" goes on', () => {
  for (const state of [{ modified: true }, { recovered: true }]) {
    for (const action of ['newHome', 'open']) {
      const { controller, application, log } = rig(state);
      controller[action]();
      assert.equal(log.questions[0].name, 'Casa.sh3d');
      assert.deepEqual([names(application), log.chosen.length], [['Casa.sh3d'], 0]);
      log.questions[0].answer(false);
      if (action === 'newHome') assert.deepEqual(names(application), ['new']);
      else assert.equal(log.chosen[0].accept, '.sh3d,.sh3x');
      assert.equal(log.writes.length, 0);
    }
  }
});

test('"Save" in that question saves the home, then goes on', () => {
  const { controller, application, home, log } = rig({ modified: true });
  controller.newHome();
  log.questions[0].answer(true);
  assert.equal(body(dialog()), 'HomeController.saveMessage');
  assert.deepEqual(names(application), ['Casa.sh3d']);
  log.writes[0].observer.homeSaved(home, new page.Blob(['zip']));
  assert.deepEqual(log.downloads.map(([, name]) => name), ['Casa.sh3x']);
  assert.deepEqual([names(application), home.isModified()], [['new'], false]);
  assert.ok(dialog() === null);
});

test('a home still under the default name of the page was never saved: the question names none, and Save asks for a name', () => {
  const { controller, log } = rig({ named: DEFAULT_NAME, defaultHomeName: DEFAULT_NAME, modified: true });
  controller.open();
  assert.equal(log.questions[0].name, null);
  controller.save();
  const shown = dialog();
  assert.equal(shown.findElement('.title').textContent, 'HomePane.SAVE_AS.Name');
  assert.match(body(shown), /AppletContentManager\.showSaveDialog\.message/);
  press(shown, '.dialog-cancel-button');
  assert.equal(log.writes.length, 0);
});

test('Save as names the home, with the extension of the page when it is given none, and writes it; an empty name does nothing', () => {
  for (const [typed, name, file] of [[' Nueva ', 'Nueva.sh3x', 'Nueva.sh3x'], ['Casa 2.sh3d', 'Casa 2.sh3d', 'Casa 2.sh3x'], ['  ', 'Casa.sh3d', null]]) {
    const { controller, home, log } = rig();
    let after = 0;
    controller.saveAs(() => { after++; });
    const shown = dialog();
    const input = shown.getInput('home-name');
    assert.ok(page.document.activeElement === input, 'the name can be typed at once');
    input.value = typed;
    press(shown, '.dialog-ok-button');
    assert.equal(home.getName(), name);
    assert.deepEqual(log.writes.map((write) => write.name), file === null ? [] : [file]);
    if (file !== null) {
      log.writes[0].observer.homeSaved(home, new page.Blob(['zip']));
      assert.equal(after, 1);
      settle();
    }
  }
});

test('Save of a home with a name writes it with no question, and with nothing to do after it', () => {
  const { controller, home, log } = rig({ modified: true, recovered: true });
  controller.save();
  settle();
  log.writes[0].observer.homeSaved(home, 'text');
  assert.deepEqual([home.isModified(), home.isRecovered()], [false, false]);
  assert.ok(log.downloads[0][0] instanceof page.Blob);
  settle();
});

test('the writing can be cancelled; one cancelled before it has begun writes nothing (defect 884)', () => {
  const early = rig();
  early.controller.save();
  page.runTimers(150);
  page.JSDialog.getTopMostDialog().cancel();
  settle();
  assert.deepEqual([early.log.aborted, early.log.writes.length, early.log.downloads.length], [0, 0, 0]);
  const running = rig();
  running.controller.save();
  const shown = dialog();
  assert.equal(shown.findElement('.dialog-cancel-button').textContent, 'ThreadedTaskPanel.cancelButton.text');
  shown.findElement('.dialog-cancel-button').click();
  assert.equal(running.log.aborted, 1, 'at once, not when the dialog has faded');
  settle();
});

test('a home that can\'t be written stays modified, and a dialog says why, as text', () => {
  const { controller, home, log } = rig({ named: '<b>Casa</b>', modified: true });
  let after = 0;
  controller.save(() => { after++; });
  settle();
  log.writes[0].observer.homeError(500, 'disk <full>');
  const shown = dialog();
  assert.equal(shown.findElement('.title').textContent, 'HomePane.error.title');
  assert.match(body(shown), /HomeController\.saveError\(<b>Casa<\/b>,500.*disk <full>\)/);
  assert.deepEqual([home.isModified(), after, log.downloads.length, log.aborted], [true, 0, 0, 0]);
  press(shown, '.dialog-cancel-button');
});

test('Open reads the chosen file under a dialog that can\'t be cancelled, and its home, with no name, takes the place of the open one', () => {
  const { controller, application, log } = rig();
  controller.open();
  log.chosen[0].chosen({ name: 'Otra.sh3d' });
  const shown = dialog();
  assert.equal(body(shown), 'HomeController.openMessage');
  assert.equal(shown.findElement('.dialog-cancel-button').style.display, 'none');
  assert.equal(log.reads[0].url, 'blob:Otra.sh3d');
  log.reads[0].observer.homeLoaded(new Home(250));
  assert.deepEqual([names(application), log.disposed], [[null], 1]);
  assert.ok(dialog() === null);
});

test('a file that can\'t be opened leaves the open home, and a dialog says why, as text (defect 883)', () => {
  const { controller, application, log } = rig();
  controller.open();
  log.chosen[0].chosen({ name: 'Mala<i>.sh3d' });
  settle();
  log.reads[0].observer.homeError(new Error('not a <zip>'));
  const shown = dialog();
  assert.match(body(shown), /HomeController\.openError\(Mala<i>\.sh3d\).*not a <zip>/);
  assert.deepEqual([names(application), log.revoked], [['Casa.sh3d'], ['blob:Mala<i>.sh3d']]);
  press(shown, '.dialog-cancel-button');
});

test('a recovered home takes the place of the open one with no question', () => {
  const { controller, application, log } = rig({ modified: true });
  controller.discard();
  assert.deepEqual([names(application), log.questions.length, log.disposed], [[], 0, 1]);
});

test('the file a recorder wrote is downloaded whatever its type: a blob as it is, a text, a buffer, bytes, a list of bytes', () => {
  const { preferences, home, log } = rig();
  const blob = new page.Blob(['x']);
  for (const data of [blob, 'text', vm.runInContext('new ArrayBuffer(2)', page), vm.runInContext('new Uint8Array(2)', page), page.pageArray([1, 2])]) {
    FileDialogs.download(preferences, () => ({ writeHome: (written, name, observer) => { observer.homeSaved(written, data); return { abort() {} }; } }), home, 'f.sh3d', () => {});
    settle();
  }
  assert.equal(log.downloads.length, 5);
  assert.ok(log.downloads[0][0] === blob);
  assert.ok(log.downloads.every(([data]) => data instanceof page.Blob));
});

test('a change made while the home is being saved is still to be saved (defect 888)', () => {
  const { controller, home, log } = rig({ modified: true });
  controller.getView();
  controller.save();
  settle();
  controller.getUndoableEditSupport().postEdit(new page.AbstractUndoableEdit());
  log.writes[0].observer.homeSaved(home, 'zip');
  assert.equal(home.isModified(), true);
  settle();
});

test('what a recorder answers after the cancel is not told: no download, no next step, no error (defect 884)', () => {
  const { controller, log } = rig();
  let after = 0;
  controller.save(() => { after++; });
  press(dialog(), '.dialog-cancel-button');
  log.writes[0].observer.homeSaved(null, 'zip');
  log.writes[0].observer.homeError(500, 'late');
  assert.deepEqual([log.downloads.length, after], [0, 0]);
  assert.ok(dialog() === null);
});

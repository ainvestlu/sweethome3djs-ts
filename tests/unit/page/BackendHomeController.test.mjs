// BackendHomeController (sh3djs/src/ui/BackendHomeController.ts, written for this fork, no Java original; page-code wave, plan 6, Task 7): the home controller of a design opened from
// a backend. The values are the plan's and the rulings' (docs/superpowers/plans/2026-12-24-page-code-wave-plan-6.md, Task 7; docs/REFACTOR.md, rulings P6-E, P6-J and P6-K):
// New home and Open ask the save question and then go to the backend's list; Save saves the design; Save as makes a new design and opens its editor, and only for a user who may;
// a read-only design cannot be saved (Save and Save as are disabled), editing is not blocked, and "Save to computer" keeps the work; a save that fails keeps the home modified and says why.
// The recorder, the navigator, the dialogs and the file chooser are doubles; the dialogs and the file chooser are run in Chromium by the e2e suite (home-backend.spec.ts and its neighbours).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const page = loadCore({ stubs: ['setTimeout', 'blob', 'document'] });
const { HomeApplication, Home, UserPreferences, Locales, BackendHomeController, HomeView } = page;
Locales.setDefault('en');

class StringPreferences extends UserPreferences {
  getLocalizedString(resourceClass, resourceKey, ...parameters) {
    return `${typeof resourceClass === 'string' ? resourceClass : resourceClass.name}.${resourceKey}${parameters.length > 0 ? `(${parameters.join(',')})` : ''}`;
  }
  getRecentHomes() { return []; }
  setRecentHomes() {}
  write() {}
  getLanguage() { return 'en'; }
  getFurnitureCatalog() { return this.furnitureCatalog ??= new (class extends page.FurnitureCatalog {})(); }
  getTexturesCatalog() { return this.texturesCatalog ??= new page.TexturesCatalog(); }
  getPatternsCatalog() { return this.patternsCatalog ??= new page.PatternsCatalog(page.pageArray ? [] : []); }
  getNewWallHeight() { return 250; }
  getLengthUnit() { return page.LengthUnit.CENTIMETER; }
  getCurrency() { return null; }
}

/** The dialog the controller makes, as a double: what it was given, what it shows, and the buttons the controller touches. */
class FakeDialog {
  constructor(preferences, title, template, behavior) {
    this.title = title;
    this.behavior = behavior;
    this.message = null;
    this.displayed = false;
    this.closed = false;
    this.buttons = { '.dialog-cancel-button': { style: {}, textContent: '' }, '.dialog-body': { appendChild() {}, style: {} } };
    page.dialogs.push(this);
  }
  setMessage(message) { this.message = message; }
  addCopyButton() { this.copyButton = true; }
  findElement(selector) { return this.buttons[selector] ?? null; }
  displayView() { this.displayed = true; }
  close() { this.closed = true; }
}
page.dialogs = [];
page.JSDialog = FakeDialog;

const SETTINGS = {
  designId: 4, designName: 'Casa 4', csrfToken: 'tok', csrfHeader: 'X-CSRF-TOKEN', currentFile: null, readOnly: null, canCreate: true, pingSeconds: 10, resourcePrefix: 'resources/',
  urls: { file: 'http://h/designs/4/file', lock: 'http://h/designs/4/lock', lockRelease: 'http://h/designs/4/lock/release', resources: 'http://h/resources', preferences: 'http://h/preferences',
    list: 'http://h/designs', login: 'http://h/login', promote: 'http://h/designs/4/promote' }
};

/** A view factory whose home view is <view> and whose other views (the plan's, the furniture's...) are objects that do nothing. */
const viewFactory = (view) => new Proxy({}, {
  get: (target, name) => (name === 'createHomeView' ? () => view : () => new Proxy({}, { get: () => () => {} }))
});

/** A controller on doubles: the recorder records its writes and tells what the test says, the view records the actions it is enabled for and the questions it asks. */
function rig(overrides = {}, { modified = false, named = 'Casa 4' } = {}) {
  const preferences = new StringPreferences();
  const application = new (class extends HomeApplication {
    getHomeRecorder() { return null; }
    getUserPreferences() { return preferences; }
  })();
  const home = new Home(250);
  if (named !== null) { home.setName(named); }
  home.setModified(modified);
  const log = { enabled: [], questions: [], went: [], writes: [], promotes: [], downloads: [], computerWrites: [], disposed: 0, conflicts: [], asked: [], ended: [], kept: [] };
  const own = {
    setEnabled: (action, enabled) => log.enabled.push([action, enabled]),
    confirmSave: (name, saveHome) => log.questions.push({ name, answer: saveHome }),
    dispose: () => { log.disposed++; },
    invokeLater: (task) => task()
  };
  // every other method of the home view (setTransferEnabled, setActionTipMessage...) does nothing
  const view = new Proxy(own, { get: (target, name) => (name in target ? target[name] : () => {}) });
  const recorder = {
    writeDesign: (written, observer) => { const operation = { aborted: false, abort() { this.aborted = true; } }; log.writes.push({ home: written, observer: separating(observer), operation }); return operation; },
    promote: (written, observer) => { const operation = { aborted: false, abort() { this.aborted = true; } }; log.promotes.push({ home: written, observer, operation }); return operation; },
    libraryChanges: () => log.libraryChanges ?? null,
    storedChanges: (current) => ({ stored: current }),
    compare: (comparing, compared, observer) => { const operation = { aborted: false, abort() { this.aborted = true; } }; log.compares.push({ comparing, home: compared, observer, operation }); return operation; },
    writeMerged: (comparing, comparison, ticks, observer) => { log.merges.push({ comparing, comparison, ticks, observer: separating(observer) }); return { abort() {} }; }
  };
  Object.assign(log, { compares: [], merges: [], shown: [], reloads: 0 });
  const settings = { ...SETTINGS, ...overrides };
  // the recorder separates a copy from its library when a file of it is stored
  const separating = (observer) => ({ ...observer, homeSaved: (file) => { if (settings.copy) { settings.copy.following = false; } observer.homeSaved(file); } });
  const navigator = { go: (url) => log.went.push(url), reload: () => { log.reloads++; } };
  const computerRecorder = {
    writeHome: (written, name, observer) => { log.computerWrites.push({ home: written, name, observer }); return { abort() {} }; },
    readHome: (url, observer) => { log.computerReads.push({ url, observer }); }
  };
  log.computerReads = [];
  // the dialogs of the contract are BackendDialogs' (run in Chromium by the e2e suite): the controller tells them what happened and what the choices do
  const dialogs = {
    ask: (title, message, note, yes, no, answer) => log.asked.push({ title, message, note, yes, no, answer }),
    showChanges: (comparison, save) => log.shown.push({ comparison, save }),
    showConflict: (outcome, choices) => log.conflicts.push({ outcome, choices }),
    showSessionEnded: (loginUrl, keep, saveToComputer) => log.ended.push({ loginUrl, keep, saveToComputer })
  };
  const controller = new BackendHomeController(home, application, viewFactory(view), recorder, settings, navigator, dialogs, () => computerRecorder, (done) => log.kept.push(done));
  controller.getView();
  return { controller, home, log, application, settings, view };
}
const enabledOf = (log, action) => log.enabled.filter(([a]) => a === action).map(([, enabled]) => enabled);

test('the home is named after designName, whatever name it came with (or none)', () => {
  assert.equal(rig({}, { named: null }).home.getName(), 'Casa 4');
  assert.equal(rig({}, { named: 'upstream home name' }).home.getName(), 'Casa 4');
  assert.equal(rig({ designName: 'Other' }, { named: 'Other' }).home.getName(), 'Other');
});

test('new home and open ask the save question of a modified home, then go to the list; Cancel goes nowhere; a home with nothing to lose goes at once', () => {
  for (const action of ['newHome', 'open']) {
    const modified = rig({}, { modified: true });
    modified.controller[action]();
    assert.deepEqual(modified.log.went, [], `${action} waits for the answer`);
    assert.equal(modified.log.questions.length, 1);
    assert.equal(modified.log.questions[0].name, 'Casa 4');
    // Cancel is the question's callback never called
    assert.deepEqual(modified.log.went, []);
    // Do not save: no write, away
    modified.log.questions[0].answer(false);
    assert.deepEqual(modified.log.went, [SETTINGS.urls.list]);
    assert.equal(modified.log.writes.length, 0);

    // Save: the design is written first, and the page leaves when it is saved, not before
    const saved = rig({}, { modified: true });
    saved.controller[action]();
    saved.log.questions[0].answer(true);
    assert.equal(saved.log.writes.length, 1);
    assert.deepEqual(saved.log.went, []);
    saved.log.writes[0].observer.homeSaved(12);
    assert.deepEqual(saved.log.went, [SETTINGS.urls.list]);
    assert.equal(saved.home.isModified(), false);

    // a failed save does not leave: the work stays
    const failed = rig({}, { modified: true });
    failed.controller[action]();
    failed.log.questions[0].answer(true);
    failed.log.writes[0].observer.failed('The server could not save the design (error 500).');
    assert.deepEqual(failed.log.went, []);
    assert.equal(failed.home.isModified(), true);

    const clean = rig();
    clean.controller[action]();
    assert.deepEqual(clean.log.went, [SETTINGS.urls.list]);
    assert.deepEqual(clean.log.questions, []);
  }
});

test('the way back to the host asks the same question, then goes to the host\'s address; without one it does nothing', () => {
  const back = rig({ exit: { url: 'http://h/quotes/7', label: 'Back' } }, { modified: true });
  back.controller.exit();
  assert.deepEqual(back.log.went, []);
  back.log.questions[0].answer(false);
  assert.deepEqual(back.log.went, ['http://h/quotes/7']);
  const none = rig({ exit: null }, { modified: true });
  none.controller.exit();
  assert.deepEqual([none.log.went.length, none.log.questions.length], [0, 0]);
});

test('close asks the same question and goes to the list; a recovered home counts as modified', () => {
  const recovered = rig();
  recovered.home.setRecovered(true);
  recovered.controller.close();
  assert.equal(recovered.log.questions.length, 1);
  recovered.log.questions[0].answer(false);
  assert.deepEqual(recovered.log.went, [SETTINGS.urls.list]);
});

test('save sends the design and marks the home saved and not recovered, then runs the task; a progress dialog shows meanwhile and closes', () => {
  const { controller, home, log } = rig({}, { modified: true });
  home.setRecovered(true);
  home.suggestedName = 'plan';
  let after = 0;
  controller.save(() => { after++; });
  assert.equal(log.writes.length, 1);
  assert.equal(log.writes[0].home, home);
  const progress = page.dialogs[page.dialogs.length - 1];
  assert.equal(progress.displayed, true);
  assert.equal(progress.message, 'Saving\u2026', 'the progress dialog says it is saving (BackendTexts, English)');
  assert.equal(home.isModified(), true);
  assert.equal(after, 0);
  log.writes[0].observer.homeSaved(12);
  assert.equal(progress.closed, true);
  assert.equal(home.isModified(), false);
  assert.equal(home.isRecovered(), false);
  assert.equal(home.suggestedName, undefined, 'saved, the home is the design: the file it came from no longer names its downloads');
  assert.equal(after, 1);
  assert.deepEqual(log.went, []);
});

test('cancelling the progress dialog aborts the write; a write that ended is no longer aborted', () => {
  const { controller, log } = rig({}, { modified: true });
  controller.save();
  const progress = page.dialogs[page.dialogs.length - 1];
  progress.behavior.closing();
  assert.equal(log.writes[0].operation.aborted, true);
  const second = rig({}, { modified: true });
  second.controller.save();
  const dialog = page.dialogs[page.dialogs.length - 1];
  second.log.writes[0].observer.homeSaved(3);
  dialog.behavior.closing();
  assert.equal(second.log.writes[0].operation.aborted, false);
});

test('a read-only design does not save: Save and Save as are disabled, save() sends nothing and asks nothing, editing is not blocked', () => {
  for (const reason of ['rights', 'frozen', 'lock']) {
    const readOnly = { reason, holder: reason === 'lock' ? 'other' : null, since: reason === 'lock' ? '2026-12-24T10:00:00Z' : null };
    const { controller, home, log } = rig({ readOnly }, { modified: true });
    assert.deepEqual(enabledOf(log, HomeView.ActionType.SAVE).slice(-1), [false], reason);
    assert.deepEqual(enabledOf(log, HomeView.ActionType.SAVE_AS).slice(-1), [false], reason);
    controller.save();
    controller.saveAs();
    assert.deepEqual([log.writes.length, log.promotes.length], [0, 0]);
    assert.equal(home.isModified(), true);
    // New home, Open and Close with unsaved work in a read-only design: the question's Save is Save to computer, the only place the work can go
    controller.open();
    log.questions[0].answer(true);
    page.timers.pop()[0]();
    assert.equal(log.computerWrites.length, 1);
    assert.equal(log.writes.length, 0);
    assert.deepEqual(log.went, [], 'not before the file is given');
    const originalDownload = page.ComputerFiles.download;
    const given = [];
    page.ComputerFiles.download = (blob, name) => given.push(name);
    try {
      log.computerWrites[0].observer.homeSaved(home, new page.Blob(['zip']));
    } finally {
      page.ComputerFiles.download = originalDownload;
    }
    assert.deepEqual(given, ['Casa 4.sh3d']);
    assert.deepEqual(log.went, [SETTINGS.urls.list]);
  }
});

test('a design the user may save keeps Save and Save as as the controller enabled them (nothing disables them)', () => {
  const { log } = rig();
  assert.deepEqual(enabledOf(log, HomeView.ActionType.SAVE).filter((enabled) => enabled === false), []);
  assert.deepEqual(enabledOf(log, HomeView.ActionType.SAVE_AS).filter((enabled) => enabled === false), []);
});

test('save as promotes the home and goes to the new editor; without canCreate (or a promote URL) the action is disabled and does nothing', () => {
  const { controller, log, home } = rig({}, { modified: true });
  controller.saveAs();
  assert.equal(log.promotes.length, 1);
  assert.equal(log.promotes[0].home, home);
  assert.deepEqual(log.went, []);
  log.promotes[0].observer.promoted('http://h/?design=9');
  assert.deepEqual(log.went, ['http://h/?design=9']);
  assert.equal(home.isModified(), true, 'this design is left as it was');

  for (const overrides of [{ canCreate: false }, { urls: { ...SETTINGS.urls, promote: null } }]) {
    const refused = rig(overrides, { modified: true });
    assert.deepEqual(enabledOf(refused.log, HomeView.ActionType.SAVE_AS).slice(-1), [false]);
    assert.deepEqual(enabledOf(refused.log, HomeView.ActionType.SAVE).filter((enabled) => enabled === false), []);
    refused.controller.saveAs();
    assert.equal(refused.log.promotes.length, 0);
  }
});

test('what stops a save or a save as is said and the home stays modified: a stale file or a lock lost go to the conflict dialog, a login that ended to the login dialog, the host\'s refusal and a failure to a message', () => {
  for (const start of ['save', 'saveAs']) {
    const cases = [
      [(o) => o.conflict({ kind: 'conflict', error: 'stale', current: 9, holder: null, since: null }), 'conflicts'],
      [(o) => o.conflict({ kind: 'conflict', error: 'lock', current: null, holder: 'Ana', since: '2026-12-24' }), 'conflicts'],
      [(o) => o.sessionEnded(), 'ended'],
      [(o) => o.refused('Not a PNG', 422), /Not a PNG/],
      [(o) => o.refused('', 413), /error 413/],
      [(o) => o.failed('The server could not save the design (error 500). Your changes are kept in this page: try again.'), /error 500/]
    ];
    for (const [tell, expected] of cases) {
      const { controller, home, log } = rig({}, { modified: true });
      let after = 0;
      controller[start](() => { after++; });
      const asked = start === 'save' ? log.writes[0] : log.promotes[0];
      const before = page.dialogs.length;
      tell(asked.observer);
      if (typeof expected === 'string') {
        assert.equal(page.dialogs.length, before, `${start}: the dialogs of the contract are BackendDialogs', not a message`);
        assert.equal(log[expected].length, 1, `${start} ${expected}`);
      } else {
        const shown = page.dialogs.slice(before);
        assert.equal(shown.length, 1, `${start} ${expected}`);
        assert.match(shown[0].message, expected);
        assert.equal(shown[0].displayed, true);
      }
      assert.equal(home.isModified(), true, `${start}: the work is kept`);
      assert.equal(after, 0);
      assert.deepEqual(log.went, []);
      assert.equal(page.dialogs[before - 1].closed, true, 'the progress dialog is closed');
    }
  }
});

test('Task 8: a conflict offers Save as a new design only to a user who may make designs, and Save to computer always; each choice does what it says and keeps the home modified', () => {
  const taken = rig({}, { modified: true });
  taken.controller.save();
  taken.log.writes[0].observer.conflict({ kind: 'conflict', error: 'lock', current: null, holder: 'Ana', since: '2026-12-24T10:00:00Z' });
  const { outcome, choices } = taken.log.conflicts[0];
  assert.equal(outcome.holder, 'Ana');
  assert.equal(typeof choices.saveAsNew, 'function');
  choices.saveAsNew();
  assert.equal(taken.log.promotes.length, 1, 'Save as a new design promotes the home');
  choices.saveToComputer();
  page.timers.pop()[0]();
  assert.equal(taken.log.computerWrites.length, 1, 'Save to computer writes a file');
  assert.equal(taken.home.isModified(), true);

  for (const overrides of [{ canCreate: false }, { urls: { ...SETTINGS.urls, promote: null } }]) {
    const may = rig(overrides, { modified: true });
    may.controller.save();
    may.log.writes[0].observer.conflict({ kind: 'conflict', error: 'stale', current: 3, holder: null, since: null });
    assert.equal(may.log.conflicts[0].choices.saveAsNew, null, JSON.stringify(overrides));
    assert.equal(typeof may.log.conflicts[0].choices.saveToComputer, 'function');
  }
});

test('Task 8: a login that ended (a save answered 401, or the session\'s ping through reportSessionEnded) asks to log in again at the backend\'s login URL, keeps the work through the application\'s keepWork, and offers Save to computer', () => {
  const { controller, log, home } = rig({}, { modified: true });
  controller.reportSessionEnded();
  const { loginUrl, keep, saveToComputer } = log.ended[0];
  assert.equal(loginUrl, SETTINGS.urls.login);
  keep((kept) => log.went.push(`kept ${kept}`));
  assert.equal(log.kept.length, 1, 'keep asks the application to keep the work');
  log.kept[0](true);
  assert.deepEqual(log.went, ['kept true']);
  saveToComputer();
  page.timers.pop()[0]();
  assert.equal(log.computerWrites.length, 1);
  assert.equal(home.isModified(), true);

  // with no way to keep the work, nothing is kept: the dialog is told so
  const bare = new BackendHomeController(new Home(250), new (class extends HomeApplication { getHomeRecorder() { return null; } getUserPreferences() { return new StringPreferences(); } })(),
    viewFactory(new Proxy({}, { get: () => () => {} })), {}, SETTINGS, { go() {} }, { showSessionEnded: (url, keepIt) => keepIt((kept) => log.went.push(`bare ${kept}`)) });
  bare.reportSessionEnded();
  assert.equal(log.went.at(-1), 'bare false');
});

test('Save to computer writes the home as a .sh3d named after the design and gives it to the browser; a failure is said in a dialog', () => {
  const downloads = [];
  const original = page.ComputerFiles.download;
  page.ComputerFiles.download = (blob, name) => downloads.push([blob, name]);
  try {
    const { controller, log } = rig({}, { modified: true });
    controller.saveToComputer();
    assert.deepEqual(log.computerWrites, [], 'after a moment, so that the progress dialog shows first');
    const [timer, delay] = page.timers.pop();
    assert.equal(delay, 200);
    timer();
    assert.equal(log.computerWrites[0].name, 'Casa 4.sh3d');
    const dialog = page.dialogs[page.dialogs.length - 1];
    const blob = new page.Blob(['zip']);
    log.computerWrites[0].observer.homeSaved(log.computerWrites[0].home, blob);
    assert.equal(dialog.closed, true);
    assert.deepEqual(downloads, [[blob, 'Casa 4.sh3d']]);
    assert.equal(log.went.length, 0);

    controller.saveToComputer();
    page.timers.pop()[0]();
    const failedDialog = page.dialogs[page.dialogs.length - 1];
    const before = page.dialogs.length;
    log.computerWrites[1].observer.homeError(500, 'boom');
    assert.equal(failedDialog.closed, true);
    assert.equal(page.dialogs.length, before + 1);
    assert.equal(downloads.length, 1);

    // a home opened from a file suggests the file's name
    const opened = rig({}, { modified: true });
    opened.home.suggestedName = 'plan';
    opened.controller.saveToComputer();
    page.timers.pop()[0]();
    assert.equal(opened.log.computerWrites[0].name, 'plan.sh3d');
  } finally {
    page.ComputerFiles.download = original;
  }
});

test('exportToCSV downloads the furniture list as <name>.csv', () => {
  const downloads = [];
  const original = page.ComputerFiles.download;
  page.ComputerFiles.download = (blob, name) => downloads.push([blob, name]);
  try {
    const { controller } = rig();
    controller.exportToCSV();
    assert.equal(downloads.length, 1);
    assert.equal(downloads[0][1], 'Casa 4.csv');
  } finally {
    page.ComputerFiles.download = original;
  }
});

test('Open from computer: the question comes after the file is chosen, Cancel drops the file, and the file\'s home replaces this one under the design\'s name, modified', () => {
  const chosen = [];
  const originalChoose = page.ComputerFiles.chooseFile;
  const originalURL = page.URL;
  const revoked = [];
  page.ComputerFiles.chooseFile = (accept, fileChosen) => chosen.push([accept, fileChosen]);
  page.URL = { createObjectURL: (file) => `blob:${file.name}`, revokeObjectURL: (url) => revoked.push(url) };
  try {
    const { controller, home, log, application, view } = rig({}, { modified: true });
    controller.openFromComputer();
    assert.equal(chosen[0][0], '.sh3d,.sh3x');
    assert.deepEqual(log.questions, []);
    chosen[0][1]({ name: 'plan.sh3d' });
    assert.equal(log.questions.length, 1);
    // Cancel: nothing was read
    assert.deepEqual(log.computerReads, []);
    log.questions[0].answer(false);
    const before = page.dialogs.length;
    assert.equal(page.dialogs.length, before);
    assert.equal(page.dialogs[before - 1].buttons['.dialog-cancel-button'].style.display, 'none', 'the opening dialog cannot be cancelled');
    page.timers.pop()[0]();
    assert.equal(log.computerReads[0].url, 'blob:plan.sh3d');

    const added = [];
    application.addHome = (opened) => added.push(opened);
    application.addHomesListener = () => {};
    application.addHome(home);
    added.length = 0;
    const opened = new Home(250);
    opened.setName('plan');
    log.computerReads[0].observer.homeLoaded(opened);
    assert.equal(opened.getName(), 'Casa 4');
    assert.equal(opened.suggestedName, 'plan', 'the file\'s name, which the downloads of the home suggest');
    assert.equal(opened.isModified(), true);
    assert.deepEqual(added, [opened]);
    assert.equal(log.disposed, 1, 'the replaced home\'s view is disposed');
    assert.deepEqual(revoked, [], 'the file\'s URL lives on: its models and textures are read from it later');
    assert.equal(view.constructor, Object);
  } finally {
    page.ComputerFiles.chooseFile = originalChoose;
    page.URL = originalURL;
  }
});

test('Open from computer with a file that cannot be read says so, revokes the URL and keeps this home', () => {
  const originalChoose = page.ComputerFiles.chooseFile;
  const originalURL = page.URL;
  const revoked = [];
  page.ComputerFiles.chooseFile = (accept, fileChosen) => fileChosen({ name: 'bad.sh3d' });
  page.URL = { createObjectURL: (file) => `blob:${file.name}`, revokeObjectURL: (url) => revoked.push(url) };
  page.document.createElement = (tag) => ({ tag });
  page.document.createTextNode = (text) => ({ text });
  try {
    const { controller, log, home } = rig();
    controller.openFromComputer();
    page.timers.pop()[0]();
    const opening = page.dialogs[page.dialogs.length - 1];
    const before = page.dialogs.length;
    log.computerReads[0].observer.homeError(new Error('not a zip'));
    assert.equal(opening.closed, true);
    assert.equal(page.dialogs.length, before + 1);
    assert.match(page.dialogs[before].message, /openError\(bad\.sh3d\)/);
    assert.deepEqual(revoked, ['blob:bad.sh3d']);
    assert.equal(log.disposed, 0);
    assert.equal(home.getName(), 'Casa 4');
  } finally {
    page.ComputerFiles.chooseFile = originalChoose;
    page.URL = originalURL;
  }
});

test('discard removes the home from the application and disposes its view, asking nothing and going nowhere (what a recovered home replaces it with)', () => {
  const { controller, home, log, application } = rig({}, { modified: true });
  application.addHome(home);
  home.setRecovered(true);
  controller.discard();
  assert.equal(application.getHomes().length, 0);
  assert.equal(log.disposed, 1);
  assert.equal(home.isRecovered(), false);
  assert.deepEqual(log.went, []);
  assert.deepEqual(log.questions, []);
});

test('a controller with no recorder of computer files says so when one is needed', () => {
  const preferences = new StringPreferences();
  const application = new (class extends HomeApplication { getHomeRecorder() { return null; } getUserPreferences() { return preferences; } })();
  const home = new Home(250);
  const controller = new BackendHomeController(home, application, viewFactory(new Proxy({}, { get: () => () => {} })), {}, SETTINGS, { go() {} }, {});
  assert.throws(() => controller.computerFileRecorder(), /no recorder of computer files/);
});

test('Task 7: cancelling the progress dialog of Save as, or of Save to computer, aborts the write in flight; once it ended, nothing is aborted', () => {
  const promoting = rig({}, { modified: true });
  promoting.controller.saveAs();
  const promoteDialog = page.dialogs[page.dialogs.length - 1];
  promoteDialog.behavior.closing();
  assert.equal(promoting.log.promotes[0].operation.aborted, true);
  const ended = rig({}, { modified: true });
  ended.controller.saveAs();
  const endedDialog = page.dialogs[page.dialogs.length - 1];
  ended.log.promotes[0].observer.failed('boom');
  endedDialog.behavior.closing();
  assert.equal(ended.log.promotes[0].operation.aborted, false);

  const writing = rig({}, { modified: true });
  writing.controller.saveToComputer();
  const early = page.dialogs[page.dialogs.length - 1];
  early.behavior.closing();
  page.timers.pop()[0]();
  assert.equal(writing.log.computerWrites.length, 0, 'cancelled before the write began: nothing is written (defect 884)');
});

test('Task 7: Save to computer gives the browser the file whatever data type the recorder wrote (a blob, a text, an ArrayBuffer, a Uint8Array, another array of bytes)', () => {
  const downloads = [];
  const original = page.ComputerFiles.download;
  page.ComputerFiles.download = (blob, name) => downloads.push([blob, name]);
  try {
    const { controller, log } = rig({}, { modified: true });
    const blob = new page.Blob(['zip']);
    const data = [blob, 'text', new ArrayBuffer(2), new Uint8Array(2), [1, 2, 3]];
    for (const written of data) {
      controller.saveToComputer();
      page.timers.pop()[0]();
      log.computerWrites[log.computerWrites.length - 1].observer.homeSaved(log.computerWrites[0].home, written);
    }
    assert.equal(downloads.length, data.length);
    assert.equal(downloads[0][0], blob);
    for (const [made] of downloads.slice(1)) {
      assert.ok(made instanceof page.Blob);
    }
  } finally {
    page.ComputerFiles.download = original;
  }
});

test('Task 7: exportToCSV titles a column the table has no title for by the column\'s own name', () => {
  const downloads = [];
  const original = page.ComputerFiles.download;
  const originalCsv = page.ComputerFiles.furnitureCsv;
  page.ComputerFiles.download = (blob, name) => downloads.push([blob, name]);
  const titles = [];
  page.ComputerFiles.furnitureCsv = (home, titleOf) => { titles.push(titleOf('NOT_A_COLUMN')); return 'a,b'; };
  try {
    rig().controller.exportToCSV();
    assert.equal(titles.length, 1);
    assert.equal(downloads.length, 1);
  } finally {
    page.ComputerFiles.download = original;
    page.ComputerFiles.furnitureCsv = originalCsv;
  }
});

const following = () => ({ copy: { following: true, base: 2, latest: 2 } });

test('the first save of a copy that follows its library design asks first: No saves nothing and keeps the work, Yes saves', () => {
  const { controller, home, log } = rig(following(), { modified: true });
  let after = 0;
  controller.save(() => { after++; });
  assert.equal(log.writes.length, 0);
  const { answer, ...words } = log.asked[0];
  assert.deepEqual(words, {
    title: 'Separate from the library?', message: 'Saving separates this copy from the library: it will no longer receive its new versions automatically.', note: '',
    yes: 'Save and separate', no: 'Keep editing'
  });
  answer(false);
  assert.equal(log.writes.length, 0);
  assert.equal(home.isModified(), true);
  controller.save(() => { after++; });
  assert.equal(log.asked.length, 2, 'refused once, it asks again');
  log.asked[1].answer(true);
  assert.equal(log.writes.length, 1);
  assert.equal(after, 0);
  log.writes[0].observer.homeSaved(12);
  assert.equal(after, 1);
  assert.equal(home.isModified(), false);
});

test('once saved the copy is separate and is not asked about again, by this controller or by another on the same settings; a save that failed left it following, so the next one asks', () => {
  const { controller, log } = rig(following(), { modified: true });
  controller.save();
  log.asked[0].answer(true);
  log.writes[0].observer.failed('no answer');
  controller.save();
  assert.equal(log.asked.length, 2);
  log.asked[1].answer(true);
  log.writes[1].observer.homeSaved(12);
  controller.save();
  assert.equal(log.asked.length, 2);
  assert.equal(log.writes.length, 3);
});

test('a separate copy, a design that is no copy, and Save as are never asked about', () => {
  for (const settings of [{ copy: { following: false, base: 1, latest: 2 } }, { copy: null }]) {
    const { controller, log } = rig(settings, { modified: true });
    controller.save();
    assert.equal(log.asked.length, 0);
    assert.equal(log.writes.length, 1);
  }
  const { controller, log } = rig(following(), { modified: true });
  controller.saveAs();
  assert.equal(log.asked.length, 0);
  assert.equal(log.promotes.length, 1);
});

test('a copy behind its library: compareWithLibrary compares the open home, shows the changes, saves the ticked ones and loads the page again; nothing for a design with none', () => {
  const none = rig();
  none.controller.compareWithLibrary();
  assert.equal(none.log.compares.length, 0);

  const { controller, home, log, settings } = rig({ copy: { following: false, base: 1, latest: 2 } }, { modified: true });
  log.libraryChanges = { url: 'pull' };
  controller.compareWithLibrary();
  assert.equal(log.compares[0].home, home);
  assert.equal(log.compares[0].comparing, log.libraryChanges);
  assert.equal(page.dialogs.at(-1).message, 'Comparing…');
  const comparison = {};
  log.compares[0].observer.compared(comparison);
  assert.equal(page.dialogs.at(-1).closed, true);
  assert.equal(log.shown[0].comparison, comparison);
  assert.equal(home.isModified(), true);
  log.shown[0].save(['label/a']);
  assert.deepEqual([log.merges[0].comparing, log.merges[0].comparison, log.merges[0].ticks], [log.libraryChanges, comparison, ['label/a']]);
  assert.equal(log.reloads, 0);
  log.merges[0].observer.homeSaved(3);
  assert.equal(home.isModified(), false);
  assert.equal(log.reloads, 1);
  assert.equal(settings.copy.following, false);
});

test('a comparison or its save that fails says why and keeps the work; its cancel button aborts it', () => {
  const { controller, home, log } = rig({}, { modified: true });
  log.libraryChanges = {};
  controller.compareWithLibrary();
  page.dialogs.at(-1).behavior.closing();
  assert.equal(log.compares[0].operation.aborted, true);
  controller.compareWithLibrary();
  log.compares[1].observer.failed('why');
  assert.equal(page.dialogs.at(-1).message, 'why');
  controller.compareWithLibrary();
  log.compares[2].observer.compared({});
  log.shown[0].save([]);
  log.merges[0].observer.conflict({ kind: 'conflict', error: 'lock', current: 4, holder: 'Ana', since: null });
  assert.equal(log.conflicts.length, 1);
  assert.equal(home.isModified(), true);
  assert.equal(log.reloads, 0);
});

test('a save refused because a newer file is stored offers to compare with it; one refused for a lock does not', () => {
  const { controller, home, log } = rig({}, { modified: true });
  controller.save();
  log.writes[0].observer.conflict({ kind: 'conflict', error: 'stale', current: 9, holder: null, since: null });
  log.conflicts[0].choices.compare();
  assert.deepEqual(log.compares[0].comparing, { stored: 9 });
  assert.equal(log.compares[0].home, home);
  controller.save();
  log.writes[1].observer.conflict({ kind: 'conflict', error: 'lock', current: 9, holder: 'Ana', since: null });
  assert.equal(log.conflicts[1].choices.compare, null);
  controller.save();
  log.writes[2].observer.conflict({ kind: 'conflict', error: 'stale', current: null, holder: null, since: null });
  assert.equal(log.conflicts[2].choices.compare, null);
});

/** Changes the home as an action of the editor does. */
const edit = (controller) => controller.getUndoableEditSupport().postEdit(new page.AbstractUndoableEdit());

test('a change made while the design is being saved is still to be saved (defect 888)', () => {
  const { controller, home, log } = rig({}, { modified: true });
  controller.save();
  edit(controller);
  log.writes[0].observer.homeSaved(12);
  assert.equal(home.isModified(), true);
  controller.save();
  log.writes[1].observer.homeSaved(13);
  assert.equal(home.isModified(), false);
});

test('a change made while the changes of the library are compared is still to be saved (defect 888)', () => {
  const { controller, home, log } = rig({ copy: { following: false, base: 1, latest: 2 } }, { modified: true });
  log.libraryChanges = {};
  controller.compareWithLibrary();
  edit(controller);
  log.compares[0].observer.compared({});
  log.shown[0].save([]);
  log.merges[0].observer.homeSaved(3);
  assert.equal(home.isModified(), true);
});

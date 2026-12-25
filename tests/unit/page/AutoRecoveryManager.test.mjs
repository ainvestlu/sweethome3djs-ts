// AutoRecoveryManager (sh3djs/src/SweetHome3DJSApplication.js, page code kept as JavaScript): the order of its operations on the recovery store (defect 850,
// docs/FORK.md). Java's manager runs every save and every delete of a recovered home on one single-thread executor (AutoRecoveryManager.java at bb90e71:85-91,
// :108-121, :265-273), so a delete asked after a save is done after it. The page's saves are asynchronous (the home's contents, then its zip, written by a worker,
// then the record), and at the base its deletes and its listing did not wait for them: a record deleted while it was being written (the home renamed by Save as,
// or closed) was written after its deletion, and the next home of that name (every new home of the page has the configuration's defaultHomeName) was offered
// "the recovered version" of a home the user had saved. Seen in tests/e2e/home-files.spec.ts under load (the confirm after New home); `git log --grep "defect 850"`.
//
// The manager is run on a HomeApplication of the core with its recorder replaced by a scripted one, whose writes end only when the test says so.
// Plan 6, Task 8: the manager is TypeScript (sh3djs/src/ui/AutoRecoveryManager.ts, with the logic half RecoveryModel); these tests ran on the base page's JavaScript and run unchanged in what
// they say (the record is called a key now, `recoveredKeys`, and the question is an in-page dialog, so `confirms` collects what the dialogs double is asked). The tests of Task 8's own
// behaviour (a design's key, the file its work started from, the offer with its time, keepNow, the in-page question) follow them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

// indexedDB: the manager empties the store with a recorder of its own when no copy is left; setTimeout: the manager deletes the copy of a home saved meanwhile a second later (homeModificationListener); its callbacks wait in page.timers
// setInterval, clearInterval: the manager's timer of the preference "auto save delay for recovery"; they wait in `intervals`, which the tests run by hand
const intervals = [];
const cleared = [];
const consoleLines = [];
const page = loadCore({
  application: ['HomePane.js', 'FurnitureTablePanel.js', 'SweetHome3DJSApplication.js'], stubs: ['setTimeout', 'indexedDB'],
  prepare: (context) => {
    context.URL = URL;
    context.console = { log: (...parts) => consoleLines.push(parts.join(' ')) };
    context.setInterval = (task, delay) => intervals.push({ task, delay });
    context.clearInterval = (id) => cleared.push(id);
  },
});
const DEFAULT_NAME = 'home-default';

/** Lets the pending promises run and answers the requests of the IndexedDB stub, `rounds` times. */
async function settle(rounds = 8) {
  for (let i = 0; i < rounds; i++) {
    await new Promise((resolve) => setImmediate(resolve));
    page.indexedDB.flush();
  }
}

/** A recovery store of records by home name; each write waits for `finishWrite`; `log` lists what reached the store, in order. */
class ScriptedRecorder {
  constructor() {
    this.records = new Set();
    this.log = [];
    this.writing = [];
  }

  writeHome(home, homeName, observer) {
    this.log.push(`write ${homeName}`);
    this.writing.push({ homeName, observer, home });
    return { abort() {} };
  }

  /** Ends the oldest write that is waiting: stored, or failed with <error>. */
  finishWrite(error) {
    const write = this.writing.shift();
    assert.ok(write !== undefined, 'a write is waiting');
    if (error === undefined) {
      this.records.add(write.homeName);
      this.log.push(`written ${write.homeName}`);
      write.observer.homeSaved(write.home);
    } else {
      this.log.push(`failed ${write.homeName}`);
      write.observer.homeError(0, error);
    }
  }

  deleteHome(homeName, observer) {
    Promise.resolve().then(() => {
      this.log.push(`delete ${homeName}`);
      this.records.delete(homeName);
      if (this.deleteFails) {
        observer.homeError(0, 'cannot delete');
      } else {
        observer.homeDeleted(homeName);
      }
    });
    return { abort() {} };
  }

  /** Reads the home stored under <homeName> in `homes` (a Home the test made), or fails. */
  readHome(homeName, observer) {
    Promise.resolve().then(() => {
      this.log.push(`read ${homeName}`);
      const home = this.homes?.get(homeName);
      if (home === undefined) {
        observer.homeError(new Error('no such record'));
      } else {
        observer.homeLoaded(home);
      }
    });
    return { abort() {} };
  }

  getAvailableHomes(observer) {
    Promise.resolve().then(() => {
      this.log.push(`list ${[...this.records].join(',')}`);
      if (this.listFailsAfter !== undefined && this.log.filter((line) => line.startsWith('list ')).length > this.listFailsAfter) {
        observer.homesError(0, 'cannot list');
      } else {
        observer.availableHomes([...this.records]);
      }
    });
    return { abort() {} };
  }
}

/** The in-page dialogs, as a double: what is asked waits for the test to answer it. */
function dialogsDouble() {
  const asks = [];
  const tells = [];
  return { asks, tells, ask: (title, message, note, yes, no, answer) => asks.push({ title, message, note, yes, no, answer }), tell: (title, message) => tells.push({ title, message }) };
}

/** An application as the dev page configures it (the keys of a home without a backend: its name), with a manager whose store is a ScriptedRecorder; `confirms` collects the questions. */
function newApplication(options = {}) {
  const preferences = {
    getLocalizedString: (family, key, ...parameters) => (key === 'homeExtension' ? '.sh3d' : key === 'homeExtension2' ? '.sh3x' : `${family}.${key}${parameters.length > 0 ? `(${parameters.join(',')})` : ''}`),
    listeners: [],
    delay: options.delay ?? 0,
    addPropertyChangeListener(name, listener) { this.listeners.push([name, listener]); },
    getAutoSaveDelayForRecovery() { return this.delay; },
    getLanguage: () => 'en',
  };
  const application = new page.HomeApplication();
  application.getUserPreferences = () => preferences;
  application.getHomeRecorder = () => ({ getHomeXMLHandler() {}, getHomeXMLExporter() {} });
  const dialogs = dialogsDouble();
  const { delay, ...managerOptions } = options;
  const manager = new page.AutoRecoveryManager(application, { keys: page.RecoveryModel.nameKeys('.sh3d', '.sh3x'), dialogs, ...managerOptions });
  const recorder = new ScriptedRecorder();
  manager.autoSaveRecorder = recorder;
  return { application, manager, recorder, confirms: dialogs.asks, dialogs, preferences };
}

/** A home as the page adds one opened from the computer (BackendHomeController.openFromComputer): the default name, modified once added. */
function addModifiedHome(application) {
  const home = new page.Home();
  home.setName(DEFAULT_NAME);
  application.addHome(home);
  home.setModified(true);
  return home;
}

test('a home renamed (Save as) while its recovery copy is being written: the copy under its old name is deleted after it is written, and the next new home is not offered it (defect 850)', async () => {
  const { application, recorder, confirms } = newApplication();
  const home = addModifiedHome(application);
  await settle();
  assert.deepEqual(recorder.log, ['list ', `write ${DEFAULT_NAME}`], 'a modified home is written to the store when it is added');
  // Save as gives it its server name while the copy is still being written (its contents and its zip take a while under load)
  home.setName('Casa');
  await settle();
  recorder.finishWrite();
  await settle();
  assert.deepEqual(recorder.log, ['list ', `write ${DEFAULT_NAME}`, `written ${DEFAULT_NAME}`, `delete ${DEFAULT_NAME}`], 'the delete waits for the write');
  assert.deepEqual([...recorder.records], []);
  // Saved on the server (unmodified), then New home: a home with the default name again
  home.setModified(false);
  application.deleteHome(home);
  const next = new page.Home();
  next.setName(DEFAULT_NAME);
  application.addHome(next);
  await settle();
  assert.deepEqual(confirms, [], 'no recovered version is offered');
});

test('a new home added while a delete of its name waits behind a write is listed after that delete (defect 850)', async () => {
  const { application, recorder, confirms } = newApplication();
  const home = addModifiedHome(application);
  await settle();
  // New home, Do not save: the home closes (its copy is deleted) and a new home of the same name comes, while the copy is still being written
  application.deleteHome(home);
  const next = new page.Home();
  next.setName(DEFAULT_NAME);
  application.addHome(next);
  await settle();
  assert.deepEqual(recorder.log, ['list ', `write ${DEFAULT_NAME}`], 'nothing runs before the write ends');
  recorder.finishWrite();
  await settle();
  // the delete, then (no home left in the store) the manager's look for data to clean up, then the new home's listing
  assert.deepEqual(recorder.log, ['list ', `write ${DEFAULT_NAME}`, `written ${DEFAULT_NAME}`, `delete ${DEFAULT_NAME}`, 'list ', 'list ']);
  assert.deepEqual(confirms, []);
});

test('a write that fails does not stop the operations after it (defect 850)', async () => {
  const { application, recorder } = newApplication();
  const home = addModifiedHome(application);
  await settle();
  home.setName('Casa');
  await settle();
  recorder.finishWrite('disk full');
  await settle();
  assert.deepEqual(recorder.log, ['list ', `write ${DEFAULT_NAME}`, `failed ${DEFAULT_NAME}`, `delete ${DEFAULT_NAME}`]);
});

test('a home closed before its turn to be listed is neither listed nor written (defect 850)', async () => {
  const { application, recorder } = newApplication();
  const first = addModifiedHome(application);
  await settle();
  application.deleteHome(first);
  const second = addModifiedHome(application);
  application.deleteHome(second);
  await settle();
  recorder.finishWrite();
  await settle();
  // the first home's copy deleted (then the look for data to clean up); the second home was never listed, so never written
  assert.deepEqual(recorder.log, ['list ', `write ${DEFAULT_NAME}`, `written ${DEFAULT_NAME}`, `delete ${DEFAULT_NAME}`, 'list ']);
  assert.deepEqual([...recorder.records], []);
});

test('final review B, 2: a recovered home that is no longer recovered, whose name is not among the names of the saved copies (its copy was found under the other home extension), takes no other home\'s name out of them: that home\'s copy is still deleted when it closes (defect 851)', async () => {
  const { application, manager, recorder } = newApplication({ silent: true });
  // the store holds a copy saved as .sh3x; the home opened is the .sh3d of the same name, which homeNamesEqual takes for it
  recorder.records.add('Casa.sh3x');
  recorder.readHome = (homeName, observer) => {
    Promise.resolve().then(() => {
      recorder.log.push(`read ${homeName}`);
      const recovered = new page.Home();
      recovered.setName(homeName);
      observer.homeLoaded(recovered);
    });
    return { abort() {} };
  };
  application.getHomeController = (home) => ({ discard: () => application.deleteHome(home) });
  const opened = new page.Home();
  opened.setName('Casa.sh3d');
  application.addHome(opened);
  await settle();
  const replacing = application.getHomes()[0];
  assert.notEqual(replacing, opened, 'the copy replaced the home opened');
  assert.equal(replacing.getName(), 'Casa.sh3x');
  // another home, modified, saved in recovery under its own name
  const other = new page.Home();
  other.setName('Otra.sh3x');
  application.addHome(other);
  other.setModified(true);
  await settle();
  assert.deepEqual([...manager.recoveredKeys], ['Casa.sh3d', 'Otra.sh3x']);
  // the recovered home saved by the user: it is recovered no more, and its name, Casa.sh3x, is not among the names (the base took Otra.sh3x out instead)
  replacing.setRecovered(false);
  await settle();
  assert.deepEqual([...manager.recoveredKeys], ['Casa.sh3d', 'Otra.sh3x']);
  // the other home closed: its copy is deleted
  recorder.log.length = 0;
  for (let i = 0; i < recorder.writing.length; i++) recorder.finishWrite();
  application.deleteHome(other);
  await settle();
  assert.ok(recorder.log.includes('delete Otra.sh3x'), recorder.log.join(' | '));
});

test('Task 7: the page builds the preferences\' read URL with the recorder\'s resource rule: one slash, whether or not the endpoint ends with one', () => {
  const created = [];
  const original = page.RecordedUserPreferences;
  page.RecordedUserPreferences = function (configuration) { created.push(configuration); };
  // the application's constructor installs the document's listeners (DocumentListeners.install, Task 10): the page has no window or document to listen to here
  page.addEventListener = () => {};
  page.document = { addEventListener() {} };
  try {
    for (const resources of ['http://h/resources', 'http://h/resources/']) {
      const backend = {
        designId: 4, designName: 'Casa 4', csrfToken: 'tok', csrfHeader: 'X-CSRF-TOKEN', currentFile: null, readOnly: null, canCreate: true, pingSeconds: 10, resourcePrefix: 'resources/',
        urls: { file: 'http://h/designs/4/file', lock: 'http://h/designs/4/lock', lockRelease: 'http://h/designs/4/lock/release', resources, preferences: 'http://h/preferences',
          list: 'http://h/designs', login: 'http://h/login', promote: 'http://h/designs/4/promote' }
      };
      const application = new page.SweetHome3DJSApplication({ backend });
      application.getUserPreferences();
    }
  } finally {
    page.RecordedUserPreferences = original;
  }
  assert.deepEqual(created.map((configuration) => configuration.readResourceURL), ['http://h/resources/%s', 'http://h/resources/%s']);
});

// ---------------------------------------------------------------------------------------------------------------------------------
// Plan 6, Task 8: a design of a backend (the key design-<id>, the file the work started from, the offer with its time, keepNow, the in-page question)

const { RecoveryModel } = page;

/** An application with a backend's keys: the design's id, the recorder that tracks the file the next save starts from, and what the page is told when work is recovered. */
function backendApplication({ designId = 3, currentFile = 5, silent = false } = {}) {
  const files = { current: currentFile, getCurrentFile() { return this.current; }, setCurrentFile(file) { this.current = file; } };
  const told = [];
  const rig = newApplication({ keys: RecoveryModel.designKeys(designId), files, silent, recovered: (older, stored) => told.push([older, stored]) });
  rig.application.getHomeController = (home) => ({ discard: () => rig.application.deleteHome(home) });
  return { ...rig, files, told };
}

/** A home as the manager reads one from the store, with the properties a write of the manager leaves on it. */
function storedHome(page, name, properties) {
  const home = new page.Home();
  home.setName(name);
  for (const [key, value] of Object.entries(properties)) home.setProperty(key, value);
  return home;
}

test('Task 8: a design\'s work is kept under design-<id>, whatever the home is called, with the file it started from and the time it was kept, on the copy that is written and never on the home', async () => {
  const { application, manager, recorder, files } = backendApplication();
  const home = addModifiedHome(application);
  await settle();
  assert.deepEqual(recorder.log, ['list ', 'write design-3']);
  const written = recorder.writing[0].home;
  assert.notEqual(written, home, 'a copy is written');
  assert.equal(written.getProperty(RecoveryModel.STARTED_FROM), '5');
  const savedAt = RecoveryModel.savedAtOf(written.getProperty(RecoveryModel.SAVED_AT));
  assert.ok(savedAt !== null && Math.abs(savedAt - Date.now()) < 60000, 'the time it was kept');
  assert.equal(home.getProperty(RecoveryModel.STARTED_FROM), null, 'the home itself carries no bookkeeping');
  assert.equal(home.getProperty(RecoveryModel.SAVED_AT), null);
  // the file the next save starts from is the one the next write names: a design with no file says none
  recorder.finishWrite();
  files.current = null;
  manager.saveRecoveredHomes();
  await settle();
  assert.equal(recorder.writing[0].home.getProperty(RecoveryModel.STARTED_FROM), 'none');
});

test('Task 8: the work of another design in the store is not offered, and the home is followed as if nothing were stored', async () => {
  const { application, recorder, dialogs } = backendApplication({ designId: 3 });
  recorder.records.add('design-12');
  recorder.records.add('design-30');
  addModifiedHome(application);
  await settle();
  assert.deepEqual(recorder.log, ['list design-12,design-30', 'write design-3']);
  assert.deepEqual(dialogs.asks, []);
});

test('Task 8: a design\'s work in the store is read and offered with its time, and the note tells when it started from an older file than the stored one; Recover replaces the home, which saves from that file', async () => {
  const { application, recorder, dialogs, files, told } = backendApplication({ currentFile: 5 });
  const savedAt = new Date(2026, 11, 25, 9, 5).getTime();
  const recovered = storedHome(page, 'Casa 3', { [RecoveryModel.STARTED_FROM]: '3', [RecoveryModel.SAVED_AT]: String(savedAt) });
  recorder.records.add('design-3');
  recorder.homes = new Map([['design-3', recovered]]);
  const opened = addModifiedHome(application);
  await settle();
  assert.equal(dialogs.asks.length, 1);
  const ask = dialogs.asks[0];
  assert.equal(ask.title, 'Unsaved work found');
  assert.equal(ask.message, 'SweetHome3DJSApplication.confirmRecoverHome', 'the base page\'s localized question');
  assert.equal(ask.note, 'The work was kept in this browser on 2026-12-25 09:05. It started from an older version of this design: a newer one has been saved since, so saving it will ask what to do.');
  assert.equal([ask.yes, ask.no].join('/'), 'Recover/Discard');
  assert.equal(application.getHomes()[0], opened, 'nothing changes before the answer');
  ask.answer(true);
  await settle();
  assert.equal(application.getHomes().length, 1);
  assert.equal(application.getHomes()[0], recovered);
  assert.equal(recovered.isRecovered(), true);
  assert.equal(files.current, 3, 'a recovered home saves from the file it started from');
  assert.deepEqual(told, [[true, 5]]);
  assert.equal(recovered.getProperty(RecoveryModel.STARTED_FROM), null, 'the bookkeeping is taken off the home');
  assert.equal(recovered.getProperty(RecoveryModel.SAVED_AT), null);
});

test('Task 8: work that started from the stored file has no note; with no time kept there is no time in the note; Discard deletes the record, follows the home and keeps its file', async () => {
  const same = backendApplication({ currentFile: 5 });
  same.recorder.records.add('design-3');
  same.recorder.homes = new Map([['design-3', storedHome(page, 'Casa 3', { [RecoveryModel.STARTED_FROM]: '5' })]]);
  addModifiedHome(same.application);
  await settle();
  assert.equal(same.dialogs.asks[0].note, '', 'no time was kept and no older file: no note');
  assert.equal(same.dialogs.asks[0].message, 'SweetHome3DJSApplication.confirmRecoverHome');
  same.dialogs.asks[0].answer(false);
  await settle();
  assert.ok(same.recorder.log.includes('delete design-3'), same.recorder.log.join(' | '));
  assert.equal(same.files.current, 5);
  assert.deepEqual(same.told, []);
  assert.equal(same.application.getHomes().length, 1);
  assert.ok(same.recorder.log.includes('write design-3'), 'the home is followed: its work is written again');
});

test('Task 8: silent recovery replaces the home with no question, and a record that cannot be read is told in a dialog and leaves the home as it is', async () => {
  const silent = backendApplication({ silent: true });
  silent.recorder.records.add('design-3');
  const recovered = storedHome(page, 'Casa 3', {});
  silent.recorder.homes = new Map([['design-3', recovered]]);
  addModifiedHome(silent.application);
  await settle();
  assert.deepEqual(silent.dialogs.asks, []);
  assert.equal(silent.application.getHomes()[0], recovered);
  assert.equal(silent.files.current, null, 'a record with no property names no file: the stored file is found newer by the first save');
  assert.deepEqual(silent.told, [[true, 5]]);

  const broken = backendApplication();
  broken.recorder.records.add('design-3');
  const opened = addModifiedHome(broken.application);
  await settle();
  assert.equal(broken.dialogs.tells.length, 1);
  assert.match(broken.dialogs.tells[0].message, /no such record/);
  assert.deepEqual(broken.dialogs.asks, []);
  assert.equal(broken.application.getHomes()[0], opened);
});

test('Task 8: renaming a design\'s home leaves its record alone, whatever the name', async () => {
  const { application, recorder } = backendApplication();
  const home = addModifiedHome(application);
  await settle();
  recorder.finishWrite();
  await settle();
  recorder.log.length = 0;
  home.setName('Another name');
  await settle();
  assert.deepEqual(recorder.log, []);
});

test('Task 8: keepNow writes the modified homes at once, in their turn, and tells whether they were kept: true when written, false when a write failed, true at once when nothing is modified', async () => {
  const { application, manager, recorder } = backendApplication();
  const kept = [];
  manager.keepNow((ok) => kept.push(ok));
  assert.deepEqual(kept, [true], 'no home, nothing to keep');
  const home = addModifiedHome(application);
  await settle();
  recorder.finishWrite();
  await settle();
  manager.keepNow((ok) => kept.push(ok));
  await settle();
  assert.deepEqual(kept, [true]);
  assert.equal(recorder.writing.length, 1, 'the work is written again now');
  recorder.finishWrite();
  await settle();
  assert.deepEqual(kept, [true, true]);
  manager.keepNow((ok) => kept.push(ok));
  await settle();
  recorder.finishWrite('quota exceeded');
  await settle();
  assert.deepEqual(kept, [true, true, false]);
  // an unmodified home has nothing to keep
  home.setModified(false);
  const before = recorder.writing.length;
  manager.keepNow((ok) => kept.push(ok));
  await settle();
  assert.equal(recorder.writing.length, before);
  assert.deepEqual(kept, [true, true, false, true]);
});

test('Task 8: a home with no name has no record to write, and a home deleted from the application takes its record with it', async () => {
  const { application, recorder } = newApplication();
  const unnamed = new page.Home();
  application.addHome(unnamed);
  unnamed.setModified(true);
  await settle();
  assert.deepEqual(recorder.log, ['list '], 'nothing is written for a home with no name');
  const named = addModifiedHome(application);
  await settle();
  recorder.finishWrite();
  await settle();
  application.deleteHome(named);
  await settle();
  assert.ok(recorder.log.includes(`delete ${DEFAULT_NAME}`));
});

// ---------------------------------------------------------------------------------------------------------------------------------
// The parts of the manager the tests above reach only in passing: its own timers, a failing store, the store emptied, the recorder's XML of the application

test('Task 8: the database and its object store are the ones given, SweetHome3DJS / Recovery by default', () => {
  assert.equal(newApplication().manager.databaseUrlBase, 'indexeddb://SweetHome3DJS/Recovery');
  assert.equal(newApplication({ database: 'Other', objectStore: 'Copies' }).manager.databaseUrlBase, 'indexeddb://Other/Copies');
});

test('a home saved while its copy waits is not deleted a second later if it was modified again; once saved for good, its copy is deleted and the home is followed again (defect 850)', async () => {
  const { application, recorder } = newApplication();
  const home = addModifiedHome(application);
  await settle();
  recorder.finishWrite();
  await settle();
  const before = page.timers.length;
  home.setModified(false);
  assert.equal(page.timers.length, before + 1, 'the copy is deleted in a second');
  home.setModified(true);
  page.timers.pop()[0]();
  await settle();
  assert.equal(recorder.log.includes(`delete ${DEFAULT_NAME}`), false, 'modified again meanwhile: the copy stays');
  home.setModified(false);
  page.timers.pop()[0]();
  await settle();
  assert.equal(recorder.log.includes(`delete ${DEFAULT_NAME}`), true);
  home.setModified(true);
  home.setModified(false);
  assert.equal(page.timers.length > 0, true, 'the home is followed again after the timer ran');
  page.timers.length = 0;
});

test('an event of the homes with no home in it is ignored', () => {
  const { manager, recorder } = newApplication();
  manager.homesListener({ getItem: () => null });
  assert.deepEqual(recorder.log, []);
});

test('the timer follows the preference: no timer with a delay of 0; with a delay it saves the modified homes, but not twice within the minimum interval; changing the preference restarts it', async () => {
  intervals.length = 0;
  cleared.length = 0;
  const idle = newApplication();
  assert.deepEqual(intervals, []);
  const { application, manager, recorder, preferences } = newApplication({ delay: 5000 });
  assert.equal(intervals.length, 1);
  assert.equal(intervals[0].delay, 5000);
  addModifiedHome(application);
  await settle();
  // a modified home followed restarts the timer (the base's follow)
  assert.equal(intervals.length, 2);
  assert.equal(cleared.length, 1);
  recorder.finishWrite();
  await settle();
  const written = recorder.log.filter((line) => line.startsWith('write ')).length;
  const task = intervals[intervals.length - 1].task;
  manager.lastAutoSaveTime = Date.now();
  task();
  await settle();
  assert.equal(recorder.log.filter((line) => line.startsWith('write ')).length, written, 'just saved: nothing is written');
  manager.lastAutoSaveTime = 0;
  task();
  await settle();
  assert.equal(recorder.log.filter((line) => line.startsWith('write ')).length, written + 1, 'long enough since the last save: the modified home is written');
  // the preference changes: the old timer is stopped, a new one is made with the new delay
  preferences.delay = 0;
  const [name, listener] = preferences.listeners.find(([listened]) => listened === 'AUTO_SAVE_DELAY_FOR_RECOVERY');
  assert.equal(name, 'AUTO_SAVE_DELAY_FOR_RECOVERY');
  listener();
  assert.equal(cleared.length, 2);
  assert.equal(intervals.length, 2, 'a delay of 0 makes no new timer');
  manager.stopTimer();
  assert.equal(cleared.length, 2, 'a stopped timer is stopped once');
  idle.manager.stopTimer();
});

test('a store that cannot be listed is told on the console and the home is not offered anything (the base did the same); nothing is deleted for a home with no key', async () => {
  const { application, manager, recorder } = newApplication();
  recorder.listFailsAfter = 0;
  const messages = consoleLines;
  messages.length = 0;
  addModifiedHome(application);
  await settle();
  assert.deepEqual(recorder.log, ['list ']);
  assert.equal(messages.length, 1);
  assert.match(messages[0], /Couldn't retrieve homes from database : 0 cannot list/);
  recorder.log.length = 0;
  manager.deleteRecoveredHome(null);
  await settle();
  assert.deepEqual(recorder.log, []);
});

test('the store is emptied when the last copy goes: every record and the contents of the homes with it; an empty store has nothing to empty; a store that cannot be listed or a delete that fails ends the turn all the same', async () => {
  const location = { databaseName: 'SweetHome3DJS', objectStore: 'Recovery', keyPathField: 'name' };
  const put = (name) => {
    page.IndexedDBStore.put(location, () => ({ name }), { done: () => {}, error: (status, message) => assert.fail(message) });
    page.indexedDB.flush();
  };
  const names = () => {
    const database = page.indexedDB.databases.get('SweetHome3DJS');
    const store = database === undefined ? undefined : database.stores.get('Recovery');
    return store === undefined ? [] : [...store.records.keys()];
  };
  async function closeTheOnlyHome({ prepare } = {}) {
    const { application, recorder } = newApplication();
    if (prepare !== undefined) prepare(recorder);
    const home = addModifiedHome(application);
    await settle();
    recorder.finishWrite();
    await settle();
    application.deleteHome(home);
    await settle();
    return recorder;
  }
  // records of homes and of contents are in the database
  put(`${DEFAULT_NAME}.recovered`);
  put('data-1');
  put('data-2');
  await closeTheOnlyHome();
  assert.deepEqual(names(), [], 'everything is deleted');
  // nothing to empty
  await closeTheOnlyHome();
  assert.deepEqual(names(), []);
  // a delete that fails: the turn ends, the store is not emptied
  put('data-3');
  const failing = await closeTheOnlyHome({ prepare: (recorder) => { recorder.deleteFails = true; } });
  assert.deepEqual(names(), ['data-3']);
  assert.equal(failing.log.filter((line) => line.startsWith('list ')).length, 1, 'only the first listing: after the failed delete nothing is listed again');
  // a listing that fails after the delete: the turn ends, the store is not emptied
  const unlisted = await closeTheOnlyHome({ prepare: (recorder) => { recorder.listFailsAfter = 1; } });
  assert.deepEqual(names(), ['data-3']);
  assert.equal(unlisted.log.filter((line) => line.startsWith('list ')).length, 2);
});

test('an operation that throws ends its turn, so that the one after it still runs, and the error goes on', () => {
  const { manager } = newApplication();
  const ran = [];
  assert.throws(() => manager.runInTurn(() => { throw new Error('boom'); }), /boom/);
  manager.runInTurn((next) => { ran.push('after'); next(); });
  assert.deepEqual(ran, ['after']);
});

test('the recovery recorder reads and writes with the XML handler and the exporter of the application\'s recorder', () => {
  const application = new page.HomeApplication();
  application.getHomeRecorder = () => ({ getHomeXMLHandler: () => 'handler', getHomeXMLExporter: () => 'exporter' });
  const recorder = new page.AutoRecoveryManager.Recorder('indexeddb://a/b', application);
  assert.equal(recorder.getHomeXMLHandler(), 'handler');
  assert.equal(recorder.getHomeXMLExporter(), 'exporter');
});

test('the store is not emptied while the application\'s other homes still have a copy in it, and forgetting no key forgets nothing', async () => {
  const { application, manager, recorder } = newApplication();
  recorder.records.add('someone-else');
  const home = addModifiedHome(application);
  await settle();
  recorder.finishWrite();
  await settle();
  application.deleteHome(home);
  await settle();
  assert.deepEqual(recorder.log.filter((line) => line.startsWith('list ')), ['list someone-else', 'list someone-else']);
  assert.deepEqual([...recorder.records], ['someone-else']);
  manager.recoveredKeys.push('kept');
  manager.forgetKey(null);
  assert.deepEqual([...manager.recoveredKeys], ['kept']);
});

// ---------------------------------------------------------------------------------------------------------------------------------
// The page's own wiring (SweetHome3DJSApplication.js): the session's listener and the manager's backend options, run on a HomeApplication that borrows the page's prototype methods

const proto = page.SweetHome3DJSApplication.prototype;
const SETTINGS_BLOCK = {
  designId: 5, designName: 'My design', csrfToken: 'tok', currentFile: 4, readOnly: null, canCreate: true,
  urls: { file: '/designs/5/file', lock: '/designs/5/lock', lockRelease: '/designs/5/lock/release', resources: '/resources', preferences: '/preferences', list: '/designs', login: '/login', promote: '/designs/5/promote' },
};

/** A banner that records what it is told. */
function bannerDouble() {
  const told = [];
  const record = (name) => (...args) => told.push([name, ...args]);
  return { told, lockLost: record('lockLost'), sessionEnded: record('sessionEnded'), newerFile: record('newerFile'), renewalFailed: record('renewalFailed'), renewed: record('renewed'), recovered: record('recovered'), showReadOnly: record('showReadOnly') };
}

/** An application with the page's getBackend, a banner double, and one open home whose controller records reportSessionEnded. */
function pageApplication() {
  const application = new page.HomeApplication();
  const banner = bannerDouble();
  const reported = [];
  const home = new page.Home();
  application.configuration = { backend: page.BackendSettings.read(SETTINGS_BLOCK, 'https://editor.test/') };
  application.getBanner = () => banner;
  application.getHomeController = (given) => ({ reportSessionEnded: () => reported.push(given) });
  application.addHome(home);
  application.getBackend = proto.getBackend;
  return { application, banner, reported, home, backend: proto.getBackend.call(application) };
}

test('Task 8: the page\'s session listener tells the banner a lost lock, a failed renewal, an answered one and a newer file, and for an ended login tells the banner and the first home\'s controller', () => {
  const { banner, reported, home, backend } = pageApplication();
  const listener = backend.session.listener;
  listener.lockLost('Ana', '2026-12-25T09:05:00Z');
  listener.renewalFailed(500);
  listener.renewed();
  listener.newerFile(9);
  assert.deepEqual(banner.told, [['lockLost', 'Ana', '2026-12-25T09:05:00Z'], ['renewalFailed', 500], ['renewed'], ['newerFile', 9]]);
  listener.sessionEnded();
  assert.deepEqual(banner.told.at(-1), ['sessionEnded']);
  assert.deepEqual(reported, [home]);
  assert.equal(backend.recorder.getCurrentFile(), 4, 'the recorder starts from the file the design was opened with');
});

test('Task 8: an ended login with no home open still tells the banner', () => {
  const { application, banner, reported, home, backend } = pageApplication();
  application.deleteHome(home);
  backend.session.listener.sessionEnded();
  assert.deepEqual(banner.told, [['sessionEnded']]);
  assert.deepEqual(reported, []);
});

test('Task 8: the manager the page makes for a design keeps its work under the design\'s key, saves from the recorder\'s file, and tells the banner what was recovered (older work adds the newer-file line)', () => {
  const { application, banner } = pageApplication();
  const preferences = newApplication().preferences;
  application.getUserPreferences = () => preferences;
  const dialogs = dialogsDouble();
  application.getDialogs = () => dialogs;
  application.configuration.silentAutoRecovery = true;
  application.configuration.autoRecoveryDatabase = 'Copies';
  application.configuration.autoRecoveryObjectstore = 'Records';
  const manager = proto.createAutoRecoveryManager.call(application);
  assert.equal(manager.keys.keyOf('whatever'), 'design-5');
  assert.equal(manager.files, application.getBackend().recorder);
  assert.equal(manager.dialogs, dialogs);
  assert.equal(manager.silent, true);
  assert.equal(manager.databaseUrlBase, 'indexeddb://Copies/Records');
  manager.recovered(false, 4);
  manager.recovered(true, 7);
  assert.deepEqual(banner.told, [['recovered'], ['recovered'], ['newerFile', 7]]);
  manager.stopTimer();
});

test('Task 8: without a backend the manager the page makes keeps a home under its name and has no file to follow', () => {
  const application = new page.HomeApplication();
  application.getBackend = () => null;
  application.configuration = {};
  const preferences = newApplication().preferences;
  application.getUserPreferences = () => preferences;
  application.getDialogs = () => dialogsDouble();
  const manager = proto.createAutoRecoveryManager.call(application);
  assert.equal(manager.keys.keyOf('Casa'), 'Casa');
  assert.equal(manager.files, undefined);
  assert.equal(manager.recovered, undefined);
  assert.equal(manager.silent, false);
  assert.equal(manager.databaseUrlBase, 'indexeddb://SweetHome3DJS/Recovery');
  manager.stopTimer();
});

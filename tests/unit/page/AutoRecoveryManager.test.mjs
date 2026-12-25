// AutoRecoveryManager (sh3djs/src/SweetHome3DJSApplication.js, page code kept as JavaScript): the order of its operations on the recovery store (defect 850,
// docs/FORK.md). Java's manager runs every save and every delete of a recovered home on one single-thread executor (AutoRecoveryManager.java at bb90e71:85-91,
// :108-121, :265-273), so a delete asked after a save is done after it. The page's saves are asynchronous (the home's contents, then its zip, written by a worker,
// then the record), and at the base its deletes and its listing did not wait for them: a record deleted while it was being written (the home renamed by Save as,
// or closed) was written after its deletion, and the next home of that name (every new home of the page has the configuration's defaultHomeName) was offered
// "the recovered version" of a home the user had saved. Seen in tests/e2e/home-files.spec.ts under load (the confirm after New home); `git log --grep "defect 850"`.
//
// The manager is run on a HomeApplication of the core with its recorder replaced by a scripted one, whose writes end only when the test says so.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

// indexedDB: the manager empties the store with a recorder of its own when no copy is left; setTimeout: the manager deletes the copy of a home saved meanwhile a second later (SweetHome3DJSApplication.js, homeModificationListener); its callbacks wait in page.timers
const page = loadCore({ application: ['HomePane.js', 'FurnitureTablePanel.js', 'SweetHome3DJSApplication.js'], stubs: ['setTimeout', 'indexedDB'] });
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
      observer.homeDeleted(homeName);
    });
    return { abort() {} };
  }

  getAvailableHomes(observer) {
    Promise.resolve().then(() => {
      this.log.push(`list ${[...this.records].join(',')}`);
      observer.availableHomes([...this.records]);
    });
    return { abort() {} };
  }
}

/** An application as the dev page configures it (autoRecovery, defaultHomeName), with a manager whose store is a ScriptedRecorder; `confirms` collects the questions. */
function newApplication() {
  const preferences = {
    getLocalizedString: (family, key) => (key === 'homeExtension' ? '.sh3d' : '.sh3x'),
    addPropertyChangeListener() {},
    getAutoSaveDelayForRecovery: () => 0,
  };
  const application = new page.HomeApplication();
  application.configuration = { autoRecovery: true, defaultHomeName: DEFAULT_NAME };
  application.getUserPreferences = () => preferences;
  application.getHomeRecorder = () => ({ getHomeXMLHandler() {}, getHomeXMLExporter() {} });
  // restartTimer reads the page's global `application`
  page.application = application;
  const confirms = [];
  page.confirm = (message) => {
    confirms.push(message);
    return false;
  };
  const manager = new page.AutoRecoveryManager(application);
  const recorder = new ScriptedRecorder();
  manager.autoSaveRecorder = recorder;
  return { application, manager, recorder, confirms };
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
  const { application, manager, recorder } = newApplication();
  application.configuration.silentAutoRecovery = true;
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
  assert.deepEqual([...manager.recoveredHomeNames], ['Casa.sh3d', 'Otra.sh3x']);
  // the recovered home saved by the user: it is recovered no more, and its name, Casa.sh3x, is not among the names (the base took Otra.sh3x out instead)
  replacing.setRecovered(false);
  await settle();
  assert.deepEqual([...manager.recoveredHomeNames], ['Casa.sh3d', 'Otra.sh3x']);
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

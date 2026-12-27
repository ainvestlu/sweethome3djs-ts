// Unit tests of the core's HomeController (sh3djs/src/core/viewcontroller/HomeController.ts).
// Expected values: HomeController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/HomeController.java`), cited HC:<line>.
// Doubles (tests/unit/support/controller-doubles.mjs): the application is a HomeApplication subclass over the test preferences with a
// home recorder double (the core never calls its `exists`: the adapter erases HomeRecorder.exists, SweetHome3DJSweetAdapter.java:157, so
// HomeController clears recentHomes whatever it answers); the home view is a recording view whose invokeLater runs at once; the plan view answers the
// scale and the furniture-size capability the plan controller asks it; the catalogs of the preferences are real, empty ones.
// open(), close(), save() and saveAs() are replaced with empty bodies in upstream's JS edition (the adapter,
// `git show bb90e71:sh3djs/tools/JSweet/src/com/eteks/sweethome3d/jsweet/SweetHome3DJSweetAdapter.java`, substituteExecutable at 667-697):
// they are tested as written, as bodies that do nothing.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray, plain } from '../../support/core.mjs';
import { contentManager, plainView, recordingView, recordingViewFactory, testPreferences } from '../../support/controller-doubles.mjs';

const page = loadCore();
const { HomeController, HomeApplication, Home, HomePieceOfFurniture, CatalogPieceOfFurniture, Level, FurnitureCatalog, TexturesCatalog,
  CollectionEvent, PropertyChangeEvent, RecorderException } = page;

/** The context a HomeController runs in: its preferences (with catalogs), application, factory and the views the factory answers. */
function context({ named = false } = {}) {
  const preferences = testPreferences(page);
  preferences.setFurnitureCatalog(new FurnitureCatalog());
  preferences.setTexturesCatalog(new TexturesCatalog());
  preferences.setUnit(page.LengthUnit.CENTIMETER);
  preferences.setMagnetismEnabled(false);
  const written = [];
  preferences.write = () => written.push('write');
  class TestApplication extends HomeApplication {
    getUserPreferences() {
      return preferences;
    }
    getVersion() {
      return '1.2.3';
    }
    getHomeRecorder() {
      return {}; // nothing of the recorder is called by the core (exists is erased)
    }
  }
  const application = new TestApplication();
  const homeView = recordingView();
  const furnitureView = plainView('furniture view');
  const planView = recordingView({ getScale: () => 1, isFurnitureSizeInPlanSupported: () => true });
  const factory = recordingViewFactory({
    createHomeView: () => homeView,
    createFurnitureView: () => furnitureView,
    createPlanView: () => planView,
  });
  const home = new Home();
  if (named) {
    home.setName('house.sh3d');
  }
  return { preferences, application, factory, home, homeView, furnitureView, planView, written, manager: contentManager() };
}

const enabledAction = (view, action) => view.calls.find((call) => call[0] === 'setEnabled' && call[1] === page.HomeView.ActionType[action])?.[2];

const SHAPES = [
  ['Home, HomeApplication, ViewFactory, ContentManager', 'HC:142-147', true, true],
  ['Home, HomeApplication, ViewFactory', 'HC:156-159', true, false],
  ['Home, UserPreferences, ViewFactory', 'HC:168-171', false, false],
  ['Home, UserPreferences, ViewFactory, ContentManager', 'HC:181-185', false, true],
];
for (const [shape, lines, withApplication, withManager] of SHAPES) {
  test(`HomeController(${shape}) takes ${withApplication ? "the application's preferences" : 'the given preferences'}${withManager ? ' and the content manager' : ''} (${lines})`, () => {
    const c = context({ named: true });
    const manager = withManager ? c.manager : undefined;
    const args = { 'Home, HomeApplication, ViewFactory, ContentManager': [c.home, c.application, c.factory, manager],
      'Home, HomeApplication, ViewFactory': [c.home, c.application, c.factory],
      'Home, UserPreferences, ViewFactory': [c.home, c.preferences, c.factory],
      'Home, UserPreferences, ViewFactory, ContentManager': [c.home, c.preferences, c.factory, manager] }[shape];
    const controller = new HomeController(...args);
    assert.equal(controller.getContentManager(), withManager ? c.manager : null); // HC:185, 156-158: no content manager
    // HC:187-196: the view is made for the preferences of the application, or the given ones
    controller.getView();
    assert.deepEqual(c.factory.calls[0], ['createHomeView', c.home, c.preferences, controller]);
    // HC:233-236: the actions that need an application (new home, open, close, save, exit) follow whether there is one
    assert.equal(enabledAction(c.homeView, 'NEW_HOME'), withApplication);
    assert.equal(enabledAction(c.homeView, 'SAVE'), withApplication);
    assert.equal(enabledAction(c.homeView, 'PAGE_SETUP'), true); // HC:243-248: the others do not
  });
}

// The three library imports (HC:1338-1450): [what, the preferences' methods, the view's methods, error and message keys]
const LIBRARIES = [
  { kind: 'Language', exists: 'languageLibraryExists', add: 'addLanguageLibrary', dialog: 'showImportLanguageLibraryDialog',
    confirm: 'confirmReplaceLanguageLibrary', error: 'importLanguageLibraryError', message: null, lines: ['HC:1338-1350', 'HC:1352-1367'] },
  { kind: 'Furniture', exists: 'furnitureLibraryExists', add: 'addFurnitureLibrary', dialog: 'showImportFurnitureLibraryDialog',
    confirm: 'confirmReplaceFurnitureLibrary', error: 'importFurnitureLibraryError', message: 'importedFurnitureLibraryMessage',
    lines: ['HC:1381-1393', 'HC:1395-1415'] },
  { kind: 'Textures', exists: 'texturesLibraryExists', add: 'addTexturesLibrary', dialog: 'showImportTexturesLibraryDialog',
    confirm: 'confirmReplaceTexturesLibrary', error: 'importTexturesLibraryError', message: 'importedTexturesLibraryMessage',
    lines: ['HC:1424-1436', 'HC:1438-1458'] },
];

/**
 * A controller over preferences whose library methods record their calls and answer `existing` / throw `failure`, and a home view
 * whose answers are the given overrides.
 */
function libraryController(library, { existing = false, failure = null, views = {} } = {}) {
  const c = context();
  const calls = [];
  c.preferences[library.exists] = (name) => {
    calls.push(['exists', name]);
    return existing;
  };
  c.preferences[library.add] = (name) => {
    calls.push(['add', name]);
    if (failure) {
      throw failure;
    }
  };
  const view = recordingView(views);
  const factory = recordingViewFactory({ createHomeView: () => view, createPlanView: () => c.planView });
  return { controller: new HomeController(c.home, c.application, factory, c.manager), calls, view };
}

for (const library of LIBRARIES) {
  test(`import${library.kind}Library() asks the view for a library name and imports it (${library.lines[0]})`, () => {
    const chosen = libraryController(library, { views: { [library.dialog]: () => 'chosen.lib' } });
    chosen.controller[`import${library.kind}Library`]();
    // HC:1339-1346: the dialog is asked later, in a Runnable
    assert.deepEqual(chosen.view.calls.map((call) => call[0]).filter((name) => name === 'invokeLater' || name === library.dialog),
      ['invokeLater', library.dialog]);
    assert.deepEqual(chosen.calls, [['exists', 'chosen.lib'], ['add', 'chosen.lib']]);
    // the user cancels the dialog: nothing is imported (HC:1342)
    const cancelled = libraryController(library, { views: { [library.dialog]: () => null } });
    cancelled.controller[`import${library.kind}Library`]();
    assert.deepEqual(cancelled.calls, []);
  });

  test(`import${library.kind}Library(String) adds a new library, or an existing one the user agrees to replace, and reports failures (${library.lines[1]})`, () => {
    // a library that does not exist is added, with a message for the furniture and textures ones
    const fresh = libraryController(library);
    fresh.controller[`import${library.kind}Library`]('fresh.lib');
    assert.deepEqual(fresh.calls, [['exists', 'fresh.lib'], ['add', 'fresh.lib']]);
    if (library.message) {
      // the message names the library as the content manager presents it (HC:1402-1408)
      assert.deepEqual(fresh.view.calls.find((call) => call[0] === 'showMessage'), ['showMessage', `${library.message}:presented:fresh.lib`]);
    }
    // an existing one is replaced only when the view confirms it
    const refused = libraryController(library, { existing: true, views: { [library.confirm]: () => false } });
    refused.controller[`import${library.kind}Library`]('old.lib');
    assert.deepEqual(refused.calls, [['exists', 'old.lib']]);
    const accepted = libraryController(library, { existing: true, views: { [library.confirm]: () => true } });
    accepted.controller[`import${library.kind}Library`]('old.lib');
    assert.deepEqual(accepted.calls, [['exists', 'old.lib'], ['add', 'old.lib']]);
    // a RecorderException is reported with the localized error (HC:1357-1362)
    const failing = libraryController(library, { failure: new RecorderException('broken'),
      views: { showError: () => undefined } });
    failing.controller[`import${library.kind}Library`]('bad.lib');
    assert.deepEqual(failing.view.calls.find((call) => call[0] === 'showError'), ['showError', `${library.error}:bad.lib`]);
  });
}

const piece = (name) => new HomePieceOfFurniture(new CatalogPieceOfFurniture(name, null, null, 40, 50, 90, 0, true, null, null, null, 0, null, null, 0, 0, 1, false));
const names = (list) => plain(list).map((p) => p.getName());

/** A home controller whose undo manager is reachable, over a home with the pieces already in it. */
function dropContext(existing = []) {
  const c = context();
  for (const p of existing) {
    c.home.addPieceOfFurniture(p);
  }
  const controller = new HomeController(c.home, c.application, c.factory, c.manager);
  return { ...c, controller };
}

test('drop(List, float, float) adds the dropped items to the home and moves them, in one undoable edit (HC:1540-1542, 1633-1660)', () => {
  const { controller, home } = dropContext();
  const dropped = piece('Dropped');
  dropped.setX(100);
  dropped.setY(100);
  controller.drop(pageArray(page, [dropped]), 30, 40);
  assert.deepEqual(names(home.getFurniture()), ['Dropped']); // HC:1650: the plan controller adds the items
  assert.deepEqual([dropped.getX(), dropped.getY()], [130, 140]); // HC:1658: moved by (dx, dy)
  assert.match(controller.undoManager.getUndoPresentationName(), /undoDropName$/); // HC:1664
  controller.undoManager.undo();
  assert.deepEqual(names(home.getFurniture()), []);
});

test('drop(List, View, float, float) adds the items to the furniture list when dropped on its view (HC:1548-1551, 1633-1662)', () => {
  const existing = piece('Existing');
  const { controller, home, furnitureView } = dropContext([existing]);
  const dropped = piece('Dropped');
  dropped.setX(100);
  dropped.setY(100);
  controller.drop(pageArray(page, [dropped]), furnitureView, 30, 40);
  // HC:1647-1649: destinationView == furniture controller's view: added by the furniture controller, at the end
  assert.deepEqual(names(home.getFurniture()), ['Existing', 'Dropped']);
  assert.deepEqual([dropped.getX(), dropped.getY()], [130, 140]);
  assert.match(controller.undoManager.getUndoPresentationName(), /undoDropName$/);
});

test('drop(List, View, Level, float, float, Float) selects the level and sets the elevation of a dropped piece (HC:1557-1590)', () => {
  const { controller, home, furnitureView, preferences } = dropContext();
  const level = new Level('Upper', 250, 12, 250);
  home.addLevel(level);
  home.setSelectedLevel(null);
  preferences.setMagnetismEnabled(true);
  const dropped = piece('Dropped');
  dropped.setX(100);
  dropped.setY(100);
  controller.drop(pageArray(page, [dropped]), furnitureView, level, 0, 0, 12);
  // HC:1558-1567: another level than the selected one: the piece's elevation is dz, the level becomes the selected one
  assert.equal(home.getSelectedLevel(), level);
  assert.equal(dropped.getElevation(), 12);
  assert.deepEqual(names(home.getFurniture()), ['Dropped']);
  // one undo reverts the whole drop (HC:1569-1586, a compound edit)
  controller.undoManager.undo();
  assert.deepEqual(names(home.getFurniture()), []);
  assert.equal(home.getSelectedLevel(), null);
  // the same level and no dz: only the plain drop (HC:1588-1590)
  controller.drop(pageArray(page, [piece('Plain')]), furnitureView, null, 5, 5, null);
  assert.deepEqual(names(home.getFurniture()), ['Plain']);
});

test('drop(List, View, Selectable) inserts the dropped furniture before the given item (HC:1633-1636)', () => {
  const first = piece('First');
  const second = piece('Second');
  const { controller, home, furnitureView } = dropContext([first, second]);
  controller.drop(pageArray(page, [piece('Dropped')]), furnitureView, second);
  assert.deepEqual(names(home.getFurniture()), ['First', 'Dropped', 'Second']);
  assert.match(controller.undoManager.getUndoPresentationName(), /undoDropName$/);
});

test('open() does nothing in the JS edition (replaced with an empty body, adapter substituteExecutable)', () => {
  const { controller, application, homeView } = dropContext();
  controller.getView();
  homeView.calls.length = 0;
  assert.equal(controller.open(), undefined);
  assert.deepEqual(homeView.calls, []); // no dialog is asked
  assert.deepEqual(plain(application.getHomes()), []);
});

test('close() does nothing in the JS edition (replaced with an empty body, adapter substituteExecutable)', () => {
  const { controller, home, application, homeView } = dropContext();
  home.setModified(true);
  application.addHome(home);
  controller.getView();
  homeView.calls.length = 0;
  assert.equal(controller.close(), undefined);
  assert.deepEqual(homeView.calls, []); // the view is not asked to confirm
  assert.deepEqual(plain(application.getHomes()), [home]); // the home is still the application's
});

test('save() does nothing in the JS edition (replaced with an empty body, adapter substituteExecutable)', () => {
  const { controller, home, homeView } = dropContext();
  home.setModified(true);
  controller.getView();
  homeView.calls.length = 0;
  assert.equal(controller.save(), undefined);
  assert.deepEqual(homeView.calls, []); // no save dialog
  assert.equal(home.isModified(), true);
});

test('saveAs() does nothing in the JS edition (replaced with an empty body, adapter substituteExecutable)', () => {
  const { controller, home, homeView } = dropContext();
  controller.getView();
  homeView.calls.length = 0;
  assert.equal(controller.saveAs(), undefined);
  assert.deepEqual(homeView.calls, []);
  assert.equal(home.getName(), null);
});

test('HomeController.DroppingEndUndoableEdit(Home, UserPreferences, HomePieceOfFurniture[]) selects the dropped furniture on redo (HC:1752-1770)', () => {
  const { home, preferences } = context();
  const a = piece('A');
  const b = piece('B');
  home.addPieceOfFurniture(a);
  home.addPieceOfFurniture(b);
  const edit = new HomeController.DroppingEndUndoableEdit(home, preferences, pageArray(page, [a, b]));
  assert.equal(edit.getPresentationName(), 'undoDropName'); // HC:1758
  home.setSelectedItems(pageArray(page, []));
  edit.undo(); // nothing of its own to undo
  edit.redo(); // HC:1763-1766
  assert.deepEqual(names(home.getSelectedItems()), ['A', 'B']);
});

test('HomeController.PastingStyleEndUndoableEdit(Home, UserPreferences, Selectable[]) selects the pasted items on redo (HC:1917-1935)', () => {
  const { home, preferences } = context();
  const a = piece('A');
  home.addPieceOfFurniture(a);
  const edit = new HomeController.PastingStyleEndUndoableEdit(home, preferences, pageArray(page, [a]));
  assert.equal(edit.getPresentationName(), 'undoPasteStyleName'); // HC:1925
  edit.undo();
  edit.redo(); // HC:1930-1933
  assert.deepEqual(names(home.getSelectedItems()), ['A']);
});

test('HomeController.FurnitureCatalogChangeListener(HomeController) writes the preferences when the furniture catalog changes (HC:518-536)', () => {
  const { home, application, factory, manager, written, preferences } = context();
  const controller = new HomeController(home, application, factory, manager);
  const listener = new HomeController.FurnitureCatalogChangeListener(controller);
  listener.collectionChanged(new CollectionEvent(preferences.getFurnitureCatalog(), null, 0, CollectionEvent.Type.ADD));
  assert.deepEqual(written, ['write']); // HC:530-532: written later, in the view's invokeLater (which runs it at once here)
});

test('HomeController.TexturesCatalogChangeListener(HomeController) writes the preferences when the textures catalog changes (HC:542-560)', () => {
  const { home, application, factory, manager, written, preferences } = context();
  const controller = new HomeController(home, application, factory, manager);
  const listener = new HomeController.TexturesCatalogChangeListener(controller);
  listener.collectionChanged(new CollectionEvent(preferences.getTexturesCatalog(), null, 0, CollectionEvent.Type.ADD));
  assert.deepEqual(written, ['write']);
});

test('HomeController.UserPreferencesPropertiesChangeListener(HomeController) writes the preferences when a property changes (HC:566-584)', () => {
  const { home, application, factory, manager, written, preferences } = context();
  const controller = new HomeController(home, application, factory, manager);
  const listener = new HomeController.UserPreferencesPropertiesChangeListener(controller);
  listener.propertyChange(new PropertyChangeEvent(preferences, 'UNIT', 'a', 'b'));
  assert.deepEqual(written, ['write']);
});

test('HomeController.LanguageChangeListener(HomeController) refreshes the undo and redo names of the view when the language changes (HC:609-632)', () => {
  const { home, application, factory, manager, homeView, preferences } = context();
  const controller = new HomeController(home, application, factory, manager);
  controller.getView();
  const listener = new HomeController.LanguageChangeListener(controller);
  homeView.calls.length = 0;
  listener.propertyChange(new PropertyChangeEvent(preferences, 'LANGUAGE', 'en', 'fr'));
  // HC:623-630: nothing to undo or redo: no name
  assert.deepEqual(homeView.calls, [['setUndoRedoName', null, null]]);
  controller.getFurnitureController().addFurniture(pageArray(page, [piece('A')]));
  homeView.calls.length = 0;
  listener.propertyChange(new PropertyChangeEvent(preferences, 'LANGUAGE', 'fr', 'en'));
  assert.deepEqual(homeView.calls.filter((call) => call[0] === 'setUndoRedoName'), [['setUndoRedoName', 'Undo undoAddFurnitureName', null]]);
});

// The main I/O methods the JS edition replaces with empty bodies (adapter substituteExecutable, SweetHome3DJSweetAdapter.java:690-717): the controllers of the application
// (BackendHomeController.ts, LocalFileHomeController.ts) override them. open(), close(), save() and saveAs() are tested above, the others here.
const EMPTY_BODIES = [
  ['newHomeFromExample', 'HC:2010'], ['saveAndCompress', 'HC:2554'], ['saveAsAndCompress', 'HC:2564'], ['exportToCSV', 'HC:2666'], ['exportToSVG', 'HC:2699'],
  ['exportToOBJ', 'HC:2732'], ['createPhotos', 'HC:2765'], ['createPhoto', 'HC:2774'], ['createVideo', 'HC:2783'], ['setupPage', 'HC:2794'],
  ['previewPrint', 'HC:2802'], ['print', 'HC:2810'], ['printToPDF', 'HC:2837'], ['help', 'HC:3157'],
];
for (const [name, line] of EMPTY_BODIES) {
  test(`${name}() does nothing in the JS edition (replaced with an empty body, adapter substituteExecutable; Java: ${line})`, () => {
    const { controller, home, homeView, planView } = dropContext();
    controller.getView();
    homeView.calls.length = 0;
    planView.calls.length = 0;
    assert.equal(controller[name](), undefined);
    assert.deepEqual(homeView.calls, []); // no dialog, no task, no controller made
    assert.deepEqual(planView.calls, []); // createVideo does not select the mode or the observer view either
    assert.equal(controller.undoManager.canUndo(), false);
    assert.equal(home.isModified(), false);
  });
}

test('getVersion() adds the deployment information of the JS edition to the version of the application, and is empty without one (HC:2442-2460; adapter 555-558)', () => {
  const { home, application, preferences, factory } = context();
  assert.equal(new HomeController(home, application, factory).getVersion(), '1.2.3 JS'); // Java: the property is not set, "1.2.3"
  assert.equal(new HomeController(home, preferences, factory).getVersion(), ''); // HC:2457-2459
});

test('storeCamera() proposes the date of the day in the language of the user (HC:3114-3120; adapter 546)', () => {
  const { home, application } = context();
  const views = [];
  const view = recordingView({ showStoreCameraDialog: (proposal) => { views.push(proposal); return 'first view'; } });
  const controller = new HomeController(home, application, recordingViewFactory({ createHomeView: () => view, createPlanView: () => view }));
  const before = new Date().toLocaleDateString('en');
  controller.storeCamera();
  const after = new Date().toLocaleDateString('en');
  // Java proposes a short date and time (DateFormat.getDateTimeInstance(SHORT, MEDIUM)); the adapter proposes the locale date of the day (the call may straddle midnight)
  assert.equal(views.length, 1);
  assert.ok(views[0] === before || views[0] === after, `${views[0]} is neither ${before} nor ${after}`);
  assert.deepEqual(plain(home.getStoredCameras()).map((camera) => camera.getName()), ['first view']);
});

test('the editor undoes and redoes a wall drawn, then moved, through its undo manager (javax.swing.undo in sh3djs/src/core/lib/undo, libraries wave plan 1, Task 2)', () => {
  const { controller, home } = dropContext();
  const plan = controller.getPlanController();
  const wallX = () => plain(home.getWalls()).map((wall) => wall.getXStart());
  plan.setMode(page.PlanController.Mode.WALL_CREATION);
  plan.pressMouse(0, 0, 1, false, false);
  plan.moveMouse(300, 0);
  plan.pressMouse(300, 0, 2, false, false);
  assert.equal(home.getWalls().length, 1);
  assert.deepEqual(wallX(), [0]);
  plan.setMode(page.PlanController.Mode.SELECTION);
  plan.selectAll();
  plan.moveSelection(10, 20);
  assert.deepEqual(wallX(), [10]);
  // the move, then the drawing, are undone one by one, then redone in order
  controller.undo();
  assert.deepEqual(wallX(), [0]);
  assert.equal(controller.undoManager.canUndo(), true);
  controller.undo();
  assert.equal(home.getWalls().length, 0);
  assert.equal(controller.undoManager.canUndo(), false);
  assert.equal(controller.undoManager.canRedo(), true);
  controller.redo();
  assert.deepEqual(wallX(), [0]);
  controller.redo();
  assert.deepEqual(wallX(), [10]);
  assert.equal(controller.undoManager.canRedo(), false);
});

test('a change of the home\'s vegetation property is a modification that no undo takes back, as a stored camera is (HC:693-701; the vegetation fix wave, ruling FW-5)', () => {
  // the page writes the vegetation setting into this home property (sh3djs/src/three/VegetationLayout.ts, PROPERTY); Java has no such property: the
  // fork registers it beside Java's not undoable properties, so that undoing back to the saved state keeps the home modified
  const { controller, home } = dropContext();
  controller.getView(); // the listeners come with the view (HC:377, 460-471)
  assert.equal(home.isModified(), false);
  home.setProperty('sweethome3djs-ts.vegetation', 'dense 12');
  assert.equal(home.isModified(), true);
  controller.drop(pageArray(page, [piece('Dropped')]), 30, 40);
  controller.undo(); // HC:1040 in the TypeScript: modified = saveUndoLevel != 0 || notUndoableModifications
  assert.equal(home.isModified(), true, 'the vegetation change still needs a save');
  // another home property stays outside, as in Java
  const other = dropContext();
  other.controller.getView();
  other.home.setProperty('someProperty', 'x');
  assert.equal(other.home.isModified(), false);
});

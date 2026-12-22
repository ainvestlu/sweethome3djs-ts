// Unit tests of the core's FurnitureCatalogController (sh3djs/src/core/viewcontroller/FurnitureCatalogController.ts).
// Expected values: FurnitureCatalogController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/FurnitureCatalogController.java`), cited FCC:<line>.
// The preferences are a UserPreferences subclass, the view factory a recording double whose views do nothing, except the wizard's,
// which adds a piece to the preferences' catalog when it is displayed, as the import wizard does when the user finishes it
// (tests/unit/support/controller-doubles.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray, plain } from '../../support/core.mjs';
import { recordingViewFactory, testPreferences } from '../../support/controller-doubles.mjs';
import { javaSection, tracer, withoutRuntimeNpeMessages } from '../../support/wizard-trace.mjs';

const page = loadCore();
const { FurnitureCatalogController, FurnitureCatalog, FurnitureCategory, CatalogPieceOfFurniture, CollectionEvent } = page;

const chair = (name) => new CatalogPieceOfFurniture(name, null, null, 40, 40, 90, 0, true, null, null, null, 0, null, null, 0, 0, 1, false);

/** A catalog with two pieces, set as the furniture catalog of new preferences. */
function setUp(views = {}) {
  const preferences = testPreferences(page);
  const catalog = new FurnitureCatalog();
  preferences.setFurnitureCatalog(catalog);
  const category = new FurnitureCategory('Seats');
  const a = chair('A');
  const b = chair('B');
  catalog.add(category, a);
  catalog.add(category, b);
  const factory = recordingViewFactory(views);
  return { preferences, catalog, category, a, b, factory };
}

test('FurnitureCatalogController(FurnitureCatalog, ViewFactory) has no preferences and deselects the pieces deleted from the catalog (FCC:56-71, 79-80, 89-108)', () => {
  const { catalog, a, b, factory } = setUp();
  const controller = new FurnitureCatalogController(catalog, factory);
  // FCC:56-58: this(catalog, null, viewFactory, null)
  assert.deepEqual(plain(controller.getSelectedFurniture()), []); // FCC:160-162
  controller.setSelectedFurniture(pageArray(page, [a, b]));
  catalog.delete(a); // FCC:79: the catalog listener of the constructor deselects the deleted piece (FCC:101-102)
  assert.deepEqual(plain(controller.getSelectedFurniture()), [b]);
  // no preferences: nothing to modify or import (FCC:197, 235)
  controller.importFurniture();
  controller.modifySelectedFurniture();
  assert.deepEqual(factory.calls, []);
  controller.getView();
  assert.deepEqual(factory.calls[0].slice(0, 3), ['createFurnitureCatalogView', catalog, null]); // FCC:141-143: no preferences
});

test('FurnitureCatalogController(FurnitureCatalog, UserPreferences, ViewFactory, ContentManager) forgets its view when the catalog view type changes (FCC:68-85, 110-127)', () => {
  const { catalog, preferences, factory } = setUp();
  const controller = new FurnitureCatalogController(catalog, preferences, factory, null);
  const first = controller.getView();
  assert.equal(controller.getView(), first); // FCC:133-139: created once
  assert.equal(factory.calls.length, 1);
  assert.deepEqual(factory.calls[0], ['createFurnitureCatalogView', catalog, preferences, controller]);
  // FCC:80-83: the listener on FURNITURE_CATALOG_VIEWED_IN_TREE; FCC:125: the next getView creates a new view
  preferences.setFurnitureCatalogViewedInTree(!preferences.isFurnitureCatalogViewedInTree());
  controller.getView();
  assert.equal(factory.calls.length, 2);
});

test('FurnitureCatalogController.FurnitureCatalogChangeListener(controller) deselects a deleted piece, and only on DELETE (FCC:89-108)', () => {
  const { catalog, a, b, factory } = setUp();
  const controller = new FurnitureCatalogController(catalog, factory);
  const listener = new FurnitureCatalogController.FurnitureCatalogChangeListener(controller);
  controller.setSelectedFurniture(pageArray(page, [a, b]));
  listener.collectionChanged(new CollectionEvent(catalog, a, 0, CollectionEvent.Type.ADD)); // FCC:101: not a deletion
  assert.deepEqual(plain(controller.getSelectedFurniture()), [a, b]);
  listener.collectionChanged(new CollectionEvent(catalog, a, 0, CollectionEvent.Type.DELETE));
  assert.deepEqual(plain(controller.getSelectedFurniture()), [b]);
});

test('FurnitureCatalogController.FurnitureCatalogViewChangeListener(controller) resets the catalog view (FCC:110-127)', () => {
  const { catalog, preferences, factory } = setUp();
  const controller = new FurnitureCatalogController(catalog, preferences, factory, null);
  controller.getView();
  new FurnitureCatalogController.FurnitureCatalogViewChangeListener(controller).propertyChange({ getSource: () => preferences });
  controller.getView();
  assert.equal(factory.calls.length, 2); // FCC:125: catalogView = null
});

test('importFurniture() shows the import wizard over the catalog view and selects the pieces it added (FCC:215-232, 234-244)', () => {
  const { catalog, category, preferences } = setUp();
  const shown = [];
  const added = [chair('New 1'), chair('New 2')];
  const catalogView = { name: 'catalog view' };
  const factory = recordingViewFactory({
    createFurnitureCatalogView: () => catalogView,
    // the wizard view: displaying it is where the user would finish the wizard
    createWizardView: (_preferences, wizard) => ({
      displayView(parent) {
        shown.push(parent);
        for (const piece of added) {
          catalog.add(category, piece);
        }
        wizard.viewClosed(); // Java's displayView blocks until the wizard is closed; the dialog's close tells the controller (spec section 5)
      },
    }),
  });
  const controller = new FurnitureCatalogController(catalog, preferences, factory, null);
  controller.importFurniture();
  assert.deepEqual(shown, [catalogView]); // FCC:239-240: displayView(getView())
  assert.deepEqual(plain(controller.getSelectedFurniture()), added); // FCC:241, 224-230: the added pieces are selected
});

test('importFurniture(), modifySelectedFurniture() and dropFiles(String[]) remove the listener they added to the catalog (FCC:196-213, 234-246, 269-283)', () => {
  // The Java adds the AddedFurnitureSelector to the catalog and removes it after the wizard (FCC:236-241: addFurnitureListener,
  // displayView, selectAddedFurniture, removeFurnitureListener), so the catalog ends with the listeners it had. The only thing
  // observable is the catalog's own listener list (CollectionChangeSupport.collectionListeners, internal state): nothing in the
  // public API counts listeners, and a leaked one is invisible until it selects pieces of a later import.
  const { catalog, preferences, a } = setUp();
  // the wizard view is closed when it is displayed (Java's displayView returns when the wizard is closed)
  const factory = recordingViewFactory({ createWizardView: (_preferences, wizard) => ({ displayView() { wizard.viewClosed(); } }) });
  const controller = new FurnitureCatalogController(catalog, preferences, factory, null);
  const listeners = () => catalog.furnitureChangeSupport.collectionListeners.length;
  const initial = listeners();
  controller.importFurniture();
  assert.equal(listeners(), initial);
  controller.importFurniture();
  assert.equal(listeners(), initial);
  a.isModifiable = () => true; // FCC:198: a modifiable selected piece
  controller.setSelectedFurniture(pageArray(page, [a]));
  controller.modifySelectedFurniture();
  assert.equal(listeners(), initial);
  controller.dropFiles(['one.obj', 'two.obj']);
  assert.equal(listeners(), initial);
});

// The traces below are what the bb90e71 controller prints under OpenJDK 21 (tests/unit/fixtures/choice/java-output.txt, '@ FCC ...'):
// L = a selection listener told, F = a view factory call, W = the wizard view displayed (the user finishing the wizard adds the pieces
// of the scenario's `wizard` hook to the catalog), S = a snapshot, X = an exception.
function catalogOf(page_) {
  const preferences = testPreferences(page_);
  const catalog = new FurnitureCatalog();
  preferences.setFurnitureCatalog(catalog);
  return { preferences, catalog };
}

function namedPiece(t, name, modifiable) {
  const piece = chair(name);
  piece.isModifiable = () => modifiable;
  return t.label(piece, name);
}

const piecesOf = (t, list) => `[${list.map((p) => t.value(p)).join(', ')}]`;

function selectionRecorder(t, name, owner) {
  return { selectionChanged: (ev) => t.line(`L ${name} ${piecesOf(t, ev.getSelectedItems())} source ${ev.getSource() === owner.controller}`) };
}

test('FurnitureCatalogController tells its selection listeners in the order they were added, keeps a copy of the selection, and drops a deleted piece from it (FCC:68-85, 89-108, 133-193)', () => {
  const t = tracer(page);
  const { preferences, catalog } = catalogOf(page);
  const hooks = { wizard: null };
  const a = namedPiece(t, 'A', true);
  const b = namedPiece(t, 'B', true);
  const c = namedPiece(t, 'C', false);
  const seats = new FurnitureCategory('Seats');
  for (const piece of [a, b, c]) {
    catalog.add(seats, piece);
  }
  const owner = { controller: null };
  const alone = new FurnitureCatalogController(catalog, t.factory(null, hooks));
  owner.controller = alone;
  t.line(`S selected ${piecesOf(t, alone.getSelectedFurniture())}`);
  t.act('getView twice (no preferences)', () => {
    alone.getView();
    alone.getView();
  });
  const controller = new FurnitureCatalogController(catalog, preferences, t.factory(null, hooks), null);
  owner.controller = controller;
  const one = selectionRecorder(t, 'one', owner);
  const two = selectionRecorder(t, 'two', owner);
  t.act('addSelectionListener one, two', () => {
    controller.addSelectionListener(one);
    controller.addSelectionListener(two);
  });
  t.act('setSelectedFurniture [A, B, C]', () => controller.setSelectedFurniture(pageArray(page, [a, b, c])));
  t.act('setSelectedFurniture [A, B, C] again', () => controller.setSelectedFurniture(pageArray(page, [a, b, c])));
  t.act('setSelectedFurniture []', () => controller.setSelectedFurniture(pageArray(page, [])));
  t.act('setSelectedFurniture [A, B, C]', () => controller.setSelectedFurniture(pageArray(page, [a, b, c])));
  t.act('removeSelectionListener one', () => controller.removeSelectionListener(one));
  t.act('removeSelectionListener one again', () => controller.removeSelectionListener(one));
  t.act('delete B from the catalog', () => catalog.delete(b));
  t.line(`S selected ${piecesOf(t, controller.getSelectedFurniture())}`);
  t.act('delete a piece the controller never selected', () => {
    const z = namedPiece(t, 'Z', true);
    catalog.add(new FurnitureCategory('Seats'), z);
    catalog.delete(z);
  });
  const remover = {
    selectionChanged() {
      t.line('L remover');
      controller.removeSelectionListener(remover);
      controller.addSelectionListener(one);
    },
  };
  t.act('a listener changing the listeners while it is notified', () => {
    controller.addSelectionListener(remover);
    controller.setSelectedFurniture(pageArray(page, [a]));
  });
  t.act('setSelectedFurniture again after it', () => controller.setSelectedFurniture(pageArray(page, [a, c])));
  t.act('getSelectedFurniture is a copy', () => t.line(`S same list ${controller.getSelectedFurniture() === controller.getSelectedFurniture()}`));
  t.act('getView twice (preferences)', () => {
    controller.getView();
    controller.getView();
  });
  t.act('viewed in tree changes', () => preferences.setFurnitureCatalogViewedInTree(!preferences.isFurnitureCatalogViewedInTree()));
  t.act('getView after the change', () => {
    controller.getView();
    controller.getView();
  });
  t.act('setSelectedFurniture null', () => controller.setSelectedFurniture(null));
  assert.deepEqual(...withoutRuntimeNpeMessages(t.lines, javaSection('FCC selection, deselection and view', 'choice')));
});

test('FurnitureCatalogController.deleteSelection() deletes the modifiable selected pieces and the selection shrinks as the catalog tells it (FCC:249-257)', () => {
  const t = tracer(page);
  const { preferences, catalog } = catalogOf(page);
  const d = namedPiece(t, 'D', true);
  const e = namedPiece(t, 'E', false);
  const f = namedPiece(t, 'F', true);
  for (const piece of [d, e, f]) {
    catalog.add(new FurnitureCategory('Tables'), piece);
  }
  const controller = new FurnitureCatalogController(catalog, preferences, t.factory(), null);
  controller.addSelectionListener(selectionRecorder(t, 'only', { controller }));
  t.act('deleteSelection with nothing selected', () => controller.deleteSelection());
  t.act('select D, E, F', () => controller.setSelectedFurniture(pageArray(page, [d, e, f])));
  t.act('deleteSelection', () => controller.deleteSelection());
  t.line(`S selected ${piecesOf(t, controller.getSelectedFurniture())} catalog ${catalog.getCategoriesCount()} ${catalog.getCategory(0).getFurnitureCount()}`);
  assert.deepEqual(t.lines, javaSection('FCC deleteSelection', 'choice'));
});

test('FurnitureCatalogController.importFurniture(), modifySelectedFurniture() and dropFiles(List) show the wizard over the catalog view and select what it added, and read their preferences, catalog and view factory where Java does (FCC:68-85, 196-283)', () => {
  const t = tracer(page);
  const { preferences, catalog } = catalogOf(page);
  const hooks = { wizard: null };
  const g = namedPiece(t, 'G', true);
  const h = namedPiece(t, 'H', false);
  const lamps = new FurnitureCategory('Lamps');
  catalog.add(lamps, g);
  catalog.add(lamps, h);
  const n1 = namedPiece(t, 'N1', true);
  const n2 = namedPiece(t, 'N2', true);
  hooks.wizard = () => {
    catalog.add(new FurnitureCategory('Lamps'), n1);
    catalog.add(new FurnitureCategory('Lamps'), n2);
  };
  const controller = new FurnitureCatalogController(catalog, preferences, t.factory(null, hooks), null);
  controller.addSelectionListener(selectionRecorder(t, 'only', { controller }));
  const selected = () => t.line(`S selected ${piecesOf(t, controller.getSelectedFurniture())}`);
  t.act('importFurniture', () => controller.importFurniture());
  selected();
  hooks.wizard = null;
  t.act('modifySelectedFurniture with a modifiable piece first', () => controller.modifySelectedFurniture());
  t.act('select H (not modifiable)', () => controller.setSelectedFurniture(pageArray(page, [h])));
  t.act('modifySelectedFurniture with a fixed piece', () => controller.modifySelectedFurniture());
  t.act('select nothing', () => controller.setSelectedFurniture(pageArray(page, [])));
  t.act('modifySelectedFurniture with nothing', () => controller.modifySelectedFurniture());
  const m = namedPiece(t, 'M', true);
  hooks.wizard = () => catalog.add(new FurnitureCategory('Lamps'), m);
  t.act('select G', () => controller.setSelectedFurniture(pageArray(page, [g])));
  t.act('modifySelectedFurniture', () => controller.modifySelectedFurniture());
  selected();
  hooks.wizard = null;
  t.act('dropFiles none', () => controller.dropFiles([]));
  t.act('dropFiles one, two', () => controller.dropFiles(['one.obj', 'two.obj']));
  selected();
  let count = 0;
  hooks.wizard = () => catalog.add(new FurnitureCategory('Lamps'), namedPiece(t, `P${++count}`, true));
  t.act('dropFiles with a wizard adding a piece each', () => controller.dropFiles(['one.obj', 'two.obj']));
  selected();
  hooks.wizard = null;
  const none = new FurnitureCatalogController(catalog, t.factory());
  t.act('importFurniture without preferences', () => none.importFurniture());
  t.act('modifySelectedFurniture without preferences', () => none.modifySelectedFurniture());
  t.act('dropFiles without preferences', () => none.dropFiles(['one.obj']));
  t.act('null catalog', () => new FurnitureCatalogController(null, t.factory()));
  t.act('null catalog with preferences', () => new FurnitureCatalogController(null, preferences, t.factory(), null));
  t.act('two arguments with a null view factory', () => new FurnitureCatalogController(catalog, null).getView());
  t.act('dropFiles with a null model name', () => controller.dropFiles([null]));
  const noFactory = new FurnitureCatalogController(catalog, preferences, null, null);
  t.act('getView without view factory', () => noFactory.getView());
  t.act('importFurniture without view factory', () => noFactory.importFurniture());
  assert.deepEqual(...withoutRuntimeNpeMessages(t.lines, javaSection('FCC import, modify and drop', 'choice')));
});

// The browser's displayView returns at once, so importFurniture() and modifySelectedFurniture() select what the wizard added when the
// wizard is closed (WizardController.viewClosed, called by the dialog's close), not when displayView returns (spec 2026-12-22, section 5;
// Java's blocking order, FCC:234-246, is kept by the tests above, whose wizard doubles close at once).
/** A view factory whose wizard view does nothing when displayed and keeps the controller createWizardView receives. */
function keepingWizards() {
  const wizards = [];
  const factory = recordingViewFactory({
    createWizardView: (_preferences, wizard) => {
      wizards.push(wizard);
      return { displayView() {} };
    },
    // finish() asks the steps view for the icon (IFWC:getIcon); the piece made here has none
    createImportedFurnitureWizardStepsView: () => ({ getIcon: () => null }),
  });
  return { wizards, factory };
}

test('importFurniture() leaves the selection unchanged until the wizard is closed, then selects the new piece (spec section 5)', () => {
  const { catalog, category, preferences, a } = setUp();
  const { wizards, factory } = keepingWizards();
  const controller = new FurnitureCatalogController(catalog, preferences, factory, null);
  controller.setSelectedFurniture(pageArray(page, [a]));
  controller.importFurniture();
  assert.equal(wizards.length, 1);
  wizards[0].setName('New');
  wizards[0].setCategory(category);
  wizards[0].finish(); // the real ImportedFurnitureWizardController.finish(): it adds the new piece to the catalog
  assert.deepEqual(plain(controller.getSelectedFurniture()), [a]);
  wizards[0].viewClosed();
  const selected = plain(controller.getSelectedFurniture());
  assert.equal(selected.length, 1);
  assert.equal(selected[0].getName(), 'New');
  assert.equal(selected[0], catalog.getCategory(0).getPieceOfFurniture(2));
});

test('modifySelectedFurniture() selects the new piece, not the deleted one, once the wizard is closed (spec section 5)', () => {
  const { catalog, category, preferences, a } = setUp();
  const { wizards, factory } = keepingWizards();
  const controller = new FurnitureCatalogController(catalog, preferences, factory, null);
  a.isModifiable = () => true;
  controller.setSelectedFurniture(pageArray(page, [a]));
  controller.modifySelectedFurniture();
  assert.equal(wizards.length, 1);
  wizards[0].setName('A modified');
  wizards[0].setCategory(category); // the steps view sets the category (IFWC finish adds only to a category)
  wizards[0].finish(); // the real finish(): the edited piece is deleted from the catalog, then the new one is added
  assert.deepEqual(plain(controller.getSelectedFurniture()), []); // the catalog listener deselected the deleted piece
  wizards[0].viewClosed();
  const selected = plain(controller.getSelectedFurniture());
  assert.equal(selected.length, 1);
  assert.equal(selected[0].getName(), 'A modified');
  assert.notEqual(selected[0], a);
});

test('closing the import wizard with Cancel leaves the selection unchanged and no listener on the catalog (spec section 5)', () => {
  const { catalog, category, preferences, a } = setUp();
  const { wizards, factory } = keepingWizards();
  const controller = new FurnitureCatalogController(catalog, preferences, factory, null);
  const listeners = () => catalog.furnitureChangeSupport.collectionListeners.length;
  const initial = listeners();
  controller.setSelectedFurniture(pageArray(page, [a]));
  controller.importFurniture();
  assert.equal(listeners(), initial + 1); // waits for the pieces the wizard adds
  wizards[0].viewClosed(); // Cancel, Escape or the close button: nothing was added
  assert.equal(listeners(), initial);
  assert.deepEqual(plain(controller.getSelectedFurniture()), [a]);
  catalog.add(category, chair('Later')); // no listener left to select it
  assert.deepEqual(plain(controller.getSelectedFurniture()), [a]);
});

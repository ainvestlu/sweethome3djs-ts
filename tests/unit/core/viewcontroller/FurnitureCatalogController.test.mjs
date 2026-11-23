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

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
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
    createWizardView: () => ({
      displayView(parent) {
        shown.push(parent);
        for (const piece of added) {
          catalog.add(category, piece);
        }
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
  const factory = recordingViewFactory();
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

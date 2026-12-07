// Unit tests of the core's FurnitureController (sh3djs/src/core/viewcontroller/FurnitureController.ts).
// Expected values: FurnitureController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/FurnitureController.java`), cited FC:<line>.
// A Java SortableProperty enum value is its name, a string, in the JS edition: the two Java shapes of the sort and visible-property
// methods (a name, an enum value) are called with the same strings. Java's (float) casts round to a float: positions are compared
// within 1e-4. Doubles (tests/unit/support/controller-doubles.mjs): the preferences are a UserPreferences subclass, the view factory
// records its calls and answers view doubles, the undo support records the edits posted to it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadCore, pageArray, plain } from '../../support/core.mjs';
import { contentManager, recorder, recordingViewFactory, testPreferences, undoRecorder } from '../../support/controller-doubles.mjs';
import { playScenario, readScenarios } from '../../support/furniture-scenarios.mjs';
import { javaSection, withoutRuntimeNpeMessages, withUndoExceptions } from '../../support/wizard-trace.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
const { FurnitureController, Home, HomePieceOfFurniture, HomeFurnitureGroup, CatalogPieceOfFurniture, Level, Wall } = page;
const preferences = testPreferences(page);
const manager = contentManager();

const near = (actual, expected, message) => assert.ok(Math.abs(actual - expected) < 1e-4, `${message ?? ''} ${actual} is not ${expected}`);

/** A piece of the given size centered on (x, y), at angle 0 (the 18-argument catalog constructor puts it at the center of its footprint). */
function piece(name, x, y, width = 40, depth = 50, height = 90, elevation = 0) {
  const result = new HomePieceOfFurniture(new CatalogPieceOfFurniture(name, null, null, width, depth, height, elevation, true, null, null, null, 0, null, null, 0, 0, 1, false));
  result.setX(x);
  result.setY(y);
  return result;
}
const names = (list) => plain(list).map((p) => p.getName());

/** A home with the pieces (all in it, none selected) and a controller of the given constructor shape. */
function setUp(pieces = [], shape = 5) {
  const home = new Home();
  for (const p of pieces) {
    home.addPieceOfFurniture(p);
  }
  const factory = recordingViewFactory();
  const undo = undoRecorder(page);
  const controller = shape === 3
    ? new FurnitureController(home, preferences, factory)
    : new FurnitureController(home, preferences, factory, manager, undo);
  return { controller, home, factory, undo };
}

test('FurnitureController(Home, UserPreferences, ViewFactory) works without undo support and tracks the lead selected piece (FC:77-84, 108-125)', () => {
  const a = piece('A', 10, 10);
  const b = piece('B', 50, 10);
  const { controller, home, factory } = setUp([a, b], 3);
  // FC:77-79: this(home, preferences, viewFactory, null, null): no undo support, so no edit is posted
  const c = piece('C', 90, 10);
  controller.addFurniture(pageArray(page, [c]));
  assert.deepEqual(names(home.getFurniture()), ['A', 'B', 'C']);
  assert.deepEqual(names(home.getSelectedItems()), ['C']);
  // FC:114-124: the selection listener; deleting needs no undo support either (FC:343-345 and the edit post of FC:325)
  controller.deleteSelection();
  assert.deepEqual(names(home.getFurniture()), ['A', 'B']);
  controller.getView();
  assert.deepEqual(factory.calls, [['createFurnitureView', home, preferences, controller]]); // FC:94-98
});

test('FurnitureController(Home, UserPreferences, ViewFactory, ContentManager, UndoableEditSupport) posts an edit per change and unselects a piece that stops being movable while the base plan is locked (FC:86-107, 126-153)', () => {
  const a = piece('A', 10, 10);
  const { controller, home, undo } = setUp([a]);
  controller.addFurniture(pageArray(page, [piece('B', 50, 10)]));
  assert.equal(undo.edits.length, 1); // FC:225-231
  assert.equal(undo.edits[0].getPresentationName(), 'undoAddFurnitureName');
  // FC:127-143: while the base plan is locked, a selected piece that becomes immovable is removed from the selection
  home.setSelectedItems(pageArray(page, [a]));
  home.setBasePlanLocked(true);
  a.setMovable(false);
  assert.deepEqual(plain(home.getSelectedItems()), []);
  // a piece added later is listened to as well (FC:156-173)
  const late = piece('Late', 90, 10);
  controller.addFurniture(pageArray(page, [late]));
  home.setBasePlanLocked(true);
  home.setSelectedItems(pageArray(page, [late]));
  late.setMovable(false);
  assert.deepEqual(plain(home.getSelectedItems()), []);
});

test('addFurniture(List) adds the pieces at the end of the home, at the selected level, selects them and posts an undoable edit (FC:181-190, 193-246)', () => {
  const a = piece('A', 10, 10);
  const level = new Level('Ground', 0, 12, 250);
  const { controller, home, undo } = setUp([a]);
  home.addLevel(level);
  home.setSelectedLevel(level);
  home.setSelectedItems(pageArray(page, [a]));
  const b = piece('B', 50, 10);
  const c = piece('C', 90, 10);
  controller.addFurniture(pageArray(page, [b, c]));
  assert.deepEqual(names(home.getFurniture()), ['A', 'B', 'C']); // FC:203-207: the indices follow the end of the home
  assert.deepEqual(names(home.getSelectedItems()), ['B', 'C']);
  assert.equal(b.getLevel(), level); // FC:236: the selected level
  // FC:263-: undo removes them and restores the selection; redo adds them again
  undo.edits[0].undo();
  assert.deepEqual(names(home.getFurniture()), ['A']);
  assert.deepEqual(names(home.getSelectedItems()), ['A']);
  undo.edits[0].redo();
  assert.deepEqual(names(home.getFurniture()), ['A', 'B', 'C']);
});

test('addFurniture(List, HomePieceOfFurniture) inserts the pieces before the given piece (FC:193-196, 205-211)', () => {
  const a = piece('A', 10, 10);
  const b = piece('B', 50, 10);
  const { controller, home } = setUp([a, b]);
  controller.addFurniture(pageArray(page, [piece('X', 0, 0), piece('Y', 0, 0)]), b);
  assert.deepEqual(names(home.getFurniture()), ['A', 'X', 'Y', 'B']);
  // before a piece of a group: inside that group (FC:207-211)
  const first = piece('G1', 10, 10);
  const second = piece('G2', 50, 10);
  const group = new HomeFurnitureGroup(pageArray(page, [first, second]), 'Group');
  home.addPieceOfFurniture(group);
  controller.addFurniture(pageArray(page, [piece('Z', 0, 0)]), second);
  assert.deepEqual(names(group.getFurniture()), ['G1', 'Z', 'G2']);
});

test('setSelectedFurniture(List) selects the pieces and, with the base plan locked, only those that are not part of it (FC:521-528, 590-605)', () => {
  const a = piece('A', 10, 10);
  const b = piece('B', 50, 10);
  const fixed = piece('Fixed', 90, 10);
  fixed.setMovable(false);
  const { controller, home } = setUp([a, b, fixed]);
  home.setAllLevelsSelection(true);
  controller.setSelectedFurniture(pageArray(page, [a, fixed]));
  assert.deepEqual(names(home.getSelectedItems()), ['A', 'Fixed']);
  assert.equal(home.isAllLevelsSelection(), false); // FC:535-536
  home.setBasePlanLocked(true);
  controller.setSelectedFurniture(pageArray(page, [b, fixed]));
  assert.deepEqual(names(home.getSelectedItems()), ['B']); // FC:531-532, 590-598: isPieceOfFurniturePartOfBasePlan
});

test('setSelectedFurniture(List, boolean) keeps the other selected items and replaces the selected furniture when the selection is not reset (FC:530-553)', () => {
  const a = piece('A', 10, 10);
  const b = piece('B', 50, 10);
  const c = piece('C', 90, 10);
  const wall = new Wall(0, 0, 100, 0, 5, 250);
  const { controller, home } = setUp([a, b, c]);
  home.addWall(wall);
  home.setSelectedItems(pageArray(page, [a, b, wall]));
  // FC:538-551: a selected piece that is listed (B) stays and is not added twice, one that is not listed (A) leaves, C is added, the
  // wall is not furniture and stays
  controller.setSelectedFurniture(pageArray(page, [b, c]), false);
  assert.deepEqual(plain(home.getSelectedItems()).map((item) => (item === wall ? 'wall' : item.getName())).sort(), ['B', 'C', 'wall']);
  // reset: replaced (FC:533-536)
  controller.setSelectedFurniture(pageArray(page, [a]), true);
  assert.deepEqual(names(home.getSelectedItems()), ['A']);
});

test('toggleFurnitureSort(String) sets the sorted property, then clears it when it is toggled again (FC:631-637)', () => {
  const { controller, home } = setUp();
  controller.toggleFurnitureSort('WIDTH');
  assert.equal(home.getFurnitureSortedPropertyName(), 'WIDTH');
  controller.toggleFurnitureSort('NAME');
  assert.equal(home.getFurnitureSortedPropertyName(), 'NAME');
  controller.toggleFurnitureSort('NAME');
  assert.equal(home.getFurnitureSortedPropertyName(), null);
});

test('toggleFurnitureSort(SortableProperty) sets the sorted property, then clears it when it is toggled again (FC:647-653)', () => {
  const { controller, home } = setUp();
  controller.toggleFurnitureSort('HEIGHT'); // a SortableProperty is its name in the JS edition
  assert.equal(home.getFurnitureSortedProperty(), 'HEIGHT');
  controller.toggleFurnitureSort('HEIGHT');
  assert.equal(home.getFurnitureSortedProperty(), null);
});

test('sortFurniture(String) cycles ascending, descending, then no sort for the same property (FC:673-691)', () => {
  const { controller, home } = setUp();
  controller.sortFurniture('NAME');
  assert.deepEqual([home.getFurnitureSortedPropertyName(), home.isFurnitureDescendingSorted()], ['NAME', false]);
  controller.sortFurniture('NAME');
  assert.deepEqual([home.getFurnitureSortedPropertyName(), home.isFurnitureDescendingSorted()], ['NAME', true]);
  controller.sortFurniture('NAME');
  assert.deepEqual([home.getFurnitureSortedPropertyName(), home.isFurnitureDescendingSorted()], [null, false]);
  controller.sortFurniture('NAME');
  controller.sortFurniture('WIDTH'); // another property restarts ascending
  assert.deepEqual([home.getFurnitureSortedPropertyName(), home.isFurnitureDescendingSorted()], ['WIDTH', false]);
});

test('sortFurniture(SortableProperty) cycles ascending, descending, then no sort for the same property (FC:697-713)', () => {
  const { controller, home } = setUp();
  controller.sortFurniture('DEPTH');
  assert.deepEqual([home.getFurnitureSortedProperty(), home.isFurnitureDescendingSorted()], ['DEPTH', false]);
  controller.sortFurniture('DEPTH');
  assert.deepEqual([home.getFurnitureSortedProperty(), home.isFurnitureDescendingSorted()], ['DEPTH', true]);
  controller.sortFurniture('DEPTH');
  assert.deepEqual([home.getFurnitureSortedProperty(), home.isFurnitureDescendingSorted()], [null, false]);
});

test('toggleFurnitureVisibleProperty(String) adds a column after the closest earlier visible one, and keeps at least one (FC:733-794)', () => {
  const { controller, home } = setUp();
  // the default visible columns: NAME, WIDTH, DEPTH, HEIGHT, VISIBLE
  assert.deepEqual(plain(home.getFurnitureVisiblePropertyNames()), ['NAME', 'WIDTH', 'DEPTH', 'HEIGHT', 'VISIBLE']);
  controller.toggleFurnitureVisibleProperty('COLOR'); // FC:761-775: after HEIGHT (the closest earlier one of the fixed order)
  assert.deepEqual(plain(home.getFurnitureVisiblePropertyNames()), ['NAME', 'WIDTH', 'DEPTH', 'HEIGHT', 'COLOR', 'VISIBLE']);
  controller.toggleFurnitureVisibleProperty('CATALOG_ID'); // first of the order: at the start (FC:776-782)
  assert.deepEqual(plain(home.getFurnitureVisiblePropertyNames()).slice(0, 2), ['CATALOG_ID', 'NAME']);
  controller.toggleFurnitureVisibleProperty('COLOR'); // visible: removed (FC:734-736)
  assert.equal(plain(home.getFurnitureVisiblePropertyNames()).includes('COLOR'), false);
  home.setFurnitureVisiblePropertyNames(['WIDTH']);
  controller.toggleFurnitureVisibleProperty('WIDTH'); // the last one cannot leave: NAME takes its place (FC:737-741)
  assert.deepEqual(plain(home.getFurnitureVisiblePropertyNames()), ['NAME']);
});

test('toggleFurnitureVisibleProperty(SortableProperty) toggles the column of that name (FC:799-801)', () => {
  const { controller, home } = setUp();
  controller.toggleFurnitureVisibleProperty('ELEVATION'); // a SortableProperty is its name in the JS edition
  assert.ok(plain(home.getFurnitureVisiblePropertyNames()).includes('ELEVATION'));
  controller.toggleFurnitureVisibleProperty('ELEVATION');
  assert.equal(plain(home.getFurnitureVisiblePropertyNames()).includes('ELEVATION'), false);
});

test('createHomeFurnitureGroup(List) makes a group named from the number of groups, led by the first piece (FC:984-994, 1004-1016)', () => {
  const lead = piece('Lead', 10, 10);
  lead.setAngle(0.5);
  const other = piece('Other', 50, 10);
  const { controller, home } = setUp([lead, other]);
  const group = controller.createHomeFurnitureGroup(pageArray(page, [lead, other]));
  assert.equal(group.getName(), 'groupName:1'); // FC:995-997: "groupName" with count + 1
  assert.deepEqual(names(group.getFurniture()), ['Lead', 'Other']);
  near(group.getAngle(), 0.5); // led by the first piece
  home.addPieceOfFurniture(group);
  const second = controller.createHomeFurnitureGroup(pageArray(page, [piece('X', 0, 0)]));
  assert.equal(second.getName(), 'groupName:2'); // the existing group is counted
});

test('createHomeFurnitureGroup(List, HomePieceOfFurniture) makes a group led by the given piece (FC:992-1002)', () => {
  const first = piece('First', 10, 10);
  const lead = piece('Lead', 50, 10);
  lead.setAngle(1);
  const { controller } = setUp([first, lead]);
  const group = controller.createHomeFurnitureGroup(pageArray(page, [first, lead]), lead);
  near(group.getAngle(), 1);
  assert.deepEqual(names(group.getFurniture()), ['First', 'Lead']);
});

test('importFurniture() shows the import wizard over the furniture view (FC:1182-1186)', () => {
  const shown = [];
  const furnitureView = { name: 'furniture view' };
  const home = new Home();
  const factory = recordingViewFactory({
    createFurnitureView: () => furnitureView,
    createWizardView: () => ({ displayView: (parent) => shown.push(parent) }),
  });
  const controller = new FurnitureController(home, preferences, factory, manager, undoRecorder(page));
  controller.importFurniture();
  assert.deepEqual(shown, [furnitureView]);
  assert.equal(factory.calls.some((call) => call[0] === 'createWizardView'), true);
});

test('importFurniture(String) shows the import wizard for the given model name over the furniture view (FC:1191-1195)', () => {
  const shown = [];
  const furnitureView = { name: 'furniture view' };
  const factory = recordingViewFactory({
    createFurnitureView: () => furnitureView,
    createWizardView: () => ({ displayView: (parent) => shown.push(parent) }),
  });
  const controller = new FurnitureController(new Home(), preferences, factory, manager, undoRecorder(page));
  controller.importFurniture('models/chair.obj');
  assert.deepEqual(shown, [furnitureView]);
  assert.equal(factory.calls.some((call) => call[0] === 'createWizardView'), true);
});

test('getHighestSurroundingPieceOfFurniture(HomePieceOfFurniture) returns the highest piece under which the piece lies (FC:1873-1881)', () => {
  const table = piece('Table', 100, 50, 200, 100, 70);
  const shelf = piece('Shelf', 100, 50, 200, 100, 30, 100); // top at 100 + 30 * dropOnTopElevation
  const cup = piece('Cup', 100, 50, 10, 10, 10);
  const elsewhere = piece('Elsewhere', 1000, 1000, 10, 10, 10);
  const { controller } = setUp([table, shelf, cup, elsewhere]);
  // FC:1883-1898 (the 0.05 margin): the table and the shelf both contain the cup; the shelf's top (100 + 30) is the higher
  assert.equal(controller.getHighestSurroundingPieceOfFurniture(cup), shelf);
  assert.equal(controller.getHighestSurroundingPieceOfFurniture(elsewhere), null);
});

test('getSurroundingFurniture(HomePieceOfFurniture) returns the pieces that contain the piece (FC:1902-1930)', () => {
  const table = piece('Table', 100, 50, 200, 100, 70);
  const cup = piece('Cup', 100, 50, 10, 10, 10);
  const farCup = piece('FarCup', 1000, 1000, 10, 10, 10);
  const invisible = piece('Invisible', 100, 50, 200, 100, 70);
  invisible.setVisible(false);
  const { controller } = setUp([table, cup, farCup, invisible]);
  assert.deepEqual(names(controller.getSurroundingFurniture(cup)), ['Table']); // not itself, not the invisible one (FC:1913-1916)
  assert.deepEqual(names(controller.getSurroundingFurniture(farCup)), []);
});

test('getFurnitureInSameGroup(HomePieceOfFurniture) returns the home furniture, or the furniture of the group of the piece (FC:1940-1950)', () => {
  const loose = piece('Loose', 0, 0);
  const inGroup = piece('InGroup', 10, 0);
  const sibling = piece('Sibling', 20, 0);
  const group = new HomeFurnitureGroup(pageArray(page, [inGroup, sibling]), 'Group');
  const { controller, home } = setUp([loose]);
  home.addPieceOfFurniture(group);
  assert.deepEqual(plain(controller.getFurnitureInSameGroup(loose)), plain(home.getFurniture()));
  assert.deepEqual(plain(controller.getFurnitureInSameGroup(inGroup)), [inGroup, sibling]);
  assert.deepEqual(plain(controller.getFurnitureInSameGroup(group)), plain(home.getFurniture()));
});

test('createHomePieceOfFurniture throws a NullPointerException for a piece with a property named null (FC:589-598)', () => {
  const { controller } = setUp();
  // FC:594 calls property.startsWith(...) on each name of the piece (the helpful message of OpenJDK 21 names the local variable `property`, as the
  // fixture's other messages do); the scenario commands make no piece with a property named null (a Proxy of the piece, or a hand-made one as here, would), and the page's catalog pieces have no such key
  const piece = { getPropertyNames: () => page.JavaKeySet.of(pageArray(page, [null, 'k'])) };
  assert.throws(() => controller.createHomePieceOfFurniture(piece), (error) => error.name === 'TypeError' // the page's own realm
    && error.message === 'Cannot invoke "String.startsWith(String)" because "property" is null');
});

// The scenarios of tests/unit/fixtures/furniture-controller/scenarios.txt, played on the core and compared line by line with what the bb90e71
// FurnitureController prints under OpenJDK 21 (java-output.txt; tests/unit/support/furniture-scenarios.mjs describes the commands).
// Every scenario is compared exactly, the messages of its NullPointerExceptions included, except these nine (audit pass, item 68 (d); the list was an allow-list of
// the five that were exact, so that a new scenario had to be added to it by title): in each, a null reaches a parameter or a field the core types non-null, where the
// runtime answers with V8's own TypeError (docs/TESTING.md, "Java exceptions in the core"), so only the class of the exception is compared and every other line is
// exact. Measured: with every scenario compared whole, exactly these nine fail, each on a line "X java.lang.NullPointerException: <V8's wording>" against OpenJDK's
// helpful message.
const runtimeMessages = new Set([
  'a controller of a null home fails to listen',
  'a controller of null preferences, factory or undo support is built and fails where it uses them',
  'an addFurniture of an empty list and of a null list',
  'createHomeFurnitureGroup of a list with and without a leading piece',
  'groupSelectedFurniture names the group after the count of groups and leads with the lead piece',
  'groupSelectedFurniture with the lead piece not first and a group inside a group',
  'modifySelectedFurniture opens the dialog for a selection only',
  'setFurnitureVisiblePropertyNames and setFurnitureVisibleProperties set the visible properties',
  'setSelectedFurniture of a null list and createHomePieceOfFurniture of a null piece',
]);
const scenarios = readScenarios(fs.readFileSync(new URL('../../fixtures/furniture-controller/scenarios.txt', import.meta.url), 'utf8'));
for (const { name, commands } of scenarios) {
  test(`${name} (printed by OpenJDK 21)`, () => {
    const core = withUndoExceptions(playScenario(page, commands, () => preferences));
    if (runtimeMessages.has(name)) {
      assert.deepEqual(...withoutRuntimeNpeMessages(core, javaSection(name, 'furniture-controller')));
    } else {
      assert.deepEqual(core, javaSection(name, 'furniture-controller'));
    }
  });
}

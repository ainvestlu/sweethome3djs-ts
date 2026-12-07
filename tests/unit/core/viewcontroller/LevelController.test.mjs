// Unit tests of the core's LevelController (sh3djs/src/core/viewcontroller/LevelController.ts).
// Expected values: LevelController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/LevelController.java`), cited LVC:<line>.
// Java's Float/Integer setters are public setX(value) calling the private setX(value, true): the core has one method with the boolean
// defaulting to true (LVC:204-206, 263-265), which these tests call with one argument.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, plain } from '../../support/core.mjs';
import { recorder, recordingViewFactory, testPreferences } from '../../support/controller-doubles.mjs';
import { tracePreferences } from '../../support/preferences-double.mjs';
import { javaActLines, javaSection, tracer, withoutRuntimeNpeMessages, withUndoExceptions } from '../../support/wizard-trace.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
const { LevelController, Home, Level, Wall, Room, Label, Polyline, DimensionLine, HomePieceOfFurniture, CatalogPieceOfFurniture, URLContent } = page;
const preferences = testPreferences(page);

/** A home with three levels: A at 0 (index 0), B at 0 (index 1), C at 250; the second one is selected. */
function setUp(selectedIndex = 1) {
  const home = new Home();
  const levels = [new Level('A', 0, 12, 250), new Level('B', 0, 12, 250), new Level('C', 250, 12, 250)];
  levels[0].setElevationIndex(0);
  levels[1].setElevationIndex(1);
  levels[2].setElevationIndex(0);
  for (const level of levels) {
    home.addLevel(level);
  }
  if (selectedIndex !== null) {
    home.setSelectedLevel(levels[selectedIndex]);
  }
  const controller = new LevelController(home, preferences, recordingViewFactory(), null);
  return { home, levels, controller };
}

test('LevelController(Home, UserPreferences, ViewFactory, UndoableEditSupport) edits the selected level and a clone of the levels (LVC:68-79, 116-143)', () => {
  const { home, levels, controller } = setUp();
  // LVC:128-134: the values of the selected level
  assert.equal(controller.getName(), 'B');
  assert.equal(controller.getViewable(), true);
  assert.equal(controller.getElevation(), 0);
  assert.equal(controller.getFloorThickness(), 12);
  assert.equal(controller.getHeight(), 250);
  assert.equal(controller.getElevationIndex(), 1);
  assert.equal(controller.getSelectedLevelIndex(), 1); // LVC:128: its index in the home's levels
  // LVC:118, 138-143: the levels are clones
  assert.deepEqual(plain(controller.getLevels()).map((level) => level.getName()), ['A', 'B', 'C']);
  assert.notEqual(controller.getLevels()[1], levels[1]);
  controller.getLevels()[1].setName('changed');
  assert.equal(levels[1].getName(), 'B');
  // LVC:119-126: no selected level
  home.setSelectedLevel(null);
  const none = new LevelController(home, preferences, recordingViewFactory(), null);
  assert.deepEqual([none.getName(), none.getElevation(), none.getFloorThickness(), none.getHeight(), none.getElevationIndex(),
    none.getSelectedLevelIndex()], [null, null, null, null, null, null]);
  assert.equal(none.getViewable(), true);
});

test('LevelController.setElevation(Float) moves the selected level to the elevation and numbers it after the levels already there (LVC:204-250)', () => {
  const { levels, controller } = setUp(0); // A: elevation 0, index 0; B: elevation 0, index 1
  const listener = recorder();
  for (const name of ['ELEVATION', 'ELEVATION_INDEX', 'LEVELS']) {
    controller.addPropertyChangeListener(name, listener);
  }
  controller.setElevation(250); // LVC:204-206 -> LVC:208-222
  const copies = controller.getLevels();
  assert.equal(controller.getElevation(), 250);
  // LVC:232-249: A leaves its place (B drops from index 1 to 0, LVC:241-244), then follows C at the new elevation: C's index 0 + 1
  assert.deepEqual(plain(copies).map((level) => [level.getName(), level.getElevation(), level.getElevationIndex()]),
    [['B', 0, 0], ['C', 250, 0], ['A', 250, 1]]); // LVC:302-312: updateLevels sorts them by elevation, then index
  assert.equal(controller.getElevationIndex(), 1); // LVC:219
  assert.deepEqual(listener.events.map((event) => event[0]), ['ELEVATION', 'ELEVATION_INDEX', 'LEVELS']);
  controller.setElevation(250); // unchanged: nothing (LVC:209)
  assert.equal(listener.events.length, 3);
  // the home's levels are untouched until the levels are modified
  assert.deepEqual(levels.map((level) => [level.getElevation(), level.getElevationIndex()]), [[0, 0], [0, 1], [250, 0]]);
});

test('LevelController.setElevationIndex(Integer) moves the selected level among those at its elevation (LVC:263-300)', () => {
  const { controller } = setUp(0); // A: index 0, B: index 1, both at elevation 0
  const listener = recorder();
  controller.addPropertyChangeListener('ELEVATION_INDEX', listener);
  controller.setElevationIndex(1); // LVC:263-265 -> LVC:267-280
  // LVC:288-299: B (signum of its index - A's: 1, and its index - the new index: 0) goes down to 0; A takes index 1
  assert.deepEqual(plain(controller.getLevels()).map((level) => [level.getName(), level.getElevationIndex()]),
    [['B', 0], ['A', 1], ['C', 0]]); // LVC:302-312: sorted again
  assert.deepEqual(listener.events, [['ELEVATION_INDEX', 0, 1]]);
  controller.setElevationIndex(1);
  assert.equal(listener.events.length, 1);
});

test('LevelController.ModifiedLevel(Level) keeps the level values and puts the name, visibility, thickness and height back on reset (LVC:560-595)', () => {
  const level = new Level('Ground', 40, 15, 260);
  level.setElevationIndex(3);
  level.setViewable(false);
  const modified = new LevelController.ModifiedLevel(level);
  assert.equal(modified.getLevel(), level); // LVC:577-579
  assert.equal(modified.getElevation(), 40); // LVC:581-583
  assert.equal(modified.getElevationIndex(), 3); // LVC:585-587
  level.setName('Other');
  level.setViewable(true);
  level.setFloorThickness(30);
  level.setHeight(300);
  level.setElevation(100);
  level.setElevationIndex(0);
  modified.reset(); // LVC:589-594: the elevation and its index are not part of the reset
  assert.deepEqual([level.getName(), level.isViewable(), level.getFloorThickness(), level.getHeight()], ['Ground', false, 15, 260]);
  assert.deepEqual([level.getElevation(), level.getElevationIndex()], [100, 0]);
  assert.deepEqual([modified.getElevation(), modified.getElevationIndex()], [40, 3]);
});

// The traces below are what the bb90e71 controller prints under OpenJDK 21 (tests/unit/fixtures/level-preferences-controllers/java-output.txt,
// '@ LC ...'): E = a property event of the controller, A = an action, X = an exception, U = an edit posted, P = a call on the preferences,
// F = a view factory call, V = a call of a view, S = a snapshot of the controller, H = one of the home's levels and selection, M = an event of the model itself (a level, the home, its selection). A float prints
// as Float.toString, and "double(...)" where the core holds a double.
const FIXTURE = 'level-preferences-controllers';
/** What OpenJDK 21 prints for LengthUnit.INCH.unitToCentimeter(<inches>f): the "unit conversions" section of the fixture, as floats. */
const INCH_CENTIMETERS = new Map(javaSection('unit conversions', FIXTURE).filter((line) => line.startsWith('S INCH '))
  .map((line) => [Number(line.split(' ')[2]), Math.fround(Number(line.split(' ')[4]))]));
const KINDS = { VIEWABLE: 'value', NAME: 'value', ELEVATION: 'float', ELEVATION_INDEX: 'value', FLOOR_THICKNESS: 'float', HEIGHT: 'float',
  SELECT_LEVEL_INDEX: 'value' };
const label = (f) => page.Float.toString(Math.fround(f));
const FLOATS = [7.62, 7.62, 0, -0, 0, NaN, NaN, 1e-45, 3.4028235e38, -1.5, 16777217, 7.62];

const lv = (t, level) => `${level.getName()}@${t.float(level.getElevation())}/${level.getElevationIndex()}`;
const lvs = (t, levels) => `[${levels.map((level) => lv(t, level)).join(',')}]`;
const lvFull = (t, l) => `${lv(t, l)} v=${l.isViewable()} vis=${l.isVisible()} ft=${t.float(l.getFloorThickness())} h=${t.float(l.getHeight())}`;
const state = (t, c) => `name=${t.value(c.getName())} viewable=${c.getViewable()} elevation=${t.float(c.getElevation())} idx=${c.getElevationIndex()}`
  + ` ft=${t.float(c.getFloorThickness())} h=${t.float(c.getHeight())} sel=${c.getSelectedLevelIndex()} levels=${lvs(t, c.getLevels())}`;
const homeState = (t, h) => `levels=${h.getLevels().map((l) => `${lvFull(t, l)};`).join('')} sel=${h.getSelectedLevel() == null ? 'null' : h.getSelectedLevel().getName()}`
  + ` items=${h.getSelectedItems().map((i) => `${t.value(i)},`).join('')}`;

/** A listener of every property of the controller, which prints the levels of a LEVELS event as the Java program does. */
function listen(t, controller) {
  const show = (name, v) => (name === 'LEVELS' ? (v == null ? 'null' : lvs(t, v)) : KINDS[name] === 'float' ? t.float(v) : t.value(v));
  for (const name of [...Object.keys(KINDS), 'LEVELS']) {
    controller.addPropertyChangeListener(name, (ev) => t.line(`E ${name} ${show(name, ev.getOldValue())} ${show(name, ev.getNewValue())}`));
  }
}

function threeLevels(home) {
  const levels = [new Level('A', 0, 12, 250), new Level('B', 0, 12, 250), new Level('C', 250, 12, 250)];
  levels[0].setElevationIndex(0);
  levels[1].setElevationIndex(1);
  levels[2].setElevationIndex(0);
  for (const level of levels) {
    home.addLevel(level);
  }
  return levels;
}

/** The home of the Java program's homeWithItems: a wall at A, a room, label, polyline, dimension line and piece at B (selected), a room at C. */
function homeWithItems(t) {
  const home = new Home();
  const levels = threeLevels(home);
  home.setSelectedLevel(levels[0]);
  const wall = t.label(new Wall(0, 0, 100, 0, 7.5, 250), 'wall-A');
  home.addWall(wall);
  home.setSelectedLevel(levels[1]);
  const room = t.label(new Room([[0, 0], [100, 0], [100, 100]]), 'room-B');
  home.addRoom(room);
  const text = t.label(new Label('t', 5, 5), 'label-B');
  home.addLabel(text);
  const polyline = t.label(new Polyline([[0, 0], [50, 50]]), 'polyline-B');
  home.addPolyline(polyline);
  const dimension = t.label(new DimensionLine(0, 0, 100, 0, 20), 'dimension-B');
  home.addDimensionLine(dimension);
  const piece = t.label(new HomePieceOfFurniture(new CatalogPieceOfFurniture('box', new URLContent('file:/icon.png'),
    new URLContent('file:/model.obj'), 10, 10, 10, true, false)), 'piece-B');
  home.addPieceOfFurniture(piece);
  home.setSelectedLevel(levels[2]);
  const roomC = t.label(new Room([[0, 0], [10, 0], [10, 10]]), 'room-C');
  home.addRoom(roomC);
  home.setSelectedLevel(levels[1]);
  t.label(home.getCompass(), 'compass');
  home.setSelectedItems([wall, room, text, polyline, dimension, piece, roomC, home.getCompass()]);
  return { home, levels, wall };
}

/** The Home.Property names of the Java program's model(): the events of the home that a level or selection edit can fire are among them. */
const HOME_PROPERTIES = ['NAME', 'MODIFIED', 'FURNITURE_SORTED_PROPERTY', 'FURNITURE_DESCENDING_SORTED', 'FURNITURE_VISIBLE_PROPERTIES', 'BACKGROUND_IMAGE',
  'CAMERA', 'PRINT', 'BASE_PLAN_LOCKED', 'STORED_CAMERAS', 'RECOVERED', 'REPAIRED', 'SELECTED_LEVEL', 'ALL_LEVELS_SELECTION',
  'FURNITURE_ADDITIONAL_PROPERTIES'];

/** The model's own events from now on, as the Java program's model() prints them: M <level> <property> <old> <new> for each level the
 *  home holds (the levels are labelled A, B, C by <code>names</code>), M home <property> <old> <new> for the home, M selection <items>. */
function listenModel(t, home) {
  const show = (name, v) => (KINDS[name] === 'float' ? t.float(v) : t.value(v));
  for (const level of home.getLevels()) {
    level.addPropertyChangeListener((ev) => t.line(`M ${t.value(level)} ${ev.getPropertyName()} ${show(ev.getPropertyName(), ev.getOldValue())} ${show(ev.getPropertyName(), ev.getNewValue())}`));
  }
  for (const name of HOME_PROPERTIES) {
    home.addPropertyChangeListener(name, (ev) => t.line(`M home ${name} ${t.value(ev.getOldValue())} ${t.value(ev.getNewValue())}`));
  }
  home.addSelectionListener({ selectionChanged: (ev) => t.line(`M selection${ev.getSelectedItems().map((item) => ` ${t.value(item)}`).join('')}`) });
}

const names = (t, levels) => levels.forEach((level, i) => t.label(level, 'ABC'[i]));
const compare = (t, section) => assert.deepEqual(...withoutRuntimeNpeMessages(withUndoExceptions(t.lines), javaSection(section, FIXTURE)));

test('LevelController(...) reads the selected level and a clone of the levels, and every property is editable (LVC:68-79, 116-153; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const prefs = tracePreferences(page, t);
  const home = new Home();
  const levels = threeLevels(home);
  home.setSelectedLevel(levels[1]);
  const controller = new LevelController(home, prefs, t.viewFactory(), null);
  t.line(`S ${state(t, controller)}`);
  controller.getLevels()[1].setName('changed');
  t.line(`S ${state(t, controller)} home=${lvs(t, home.getLevels())}`);
  home.setSelectedLevel(null);
  t.line(`S ${state(t, new LevelController(home, prefs, t.viewFactory(), null))}`);
  t.act('null home', () => new LevelController(null, prefs, t.viewFactory(), null));
  for (const property of ['VIEWABLE', 'NAME', 'ELEVATION', 'ELEVATION_INDEX', 'FLOOR_THICKNESS', 'HEIGHT', 'LEVELS', 'SELECT_LEVEL_INDEX']) {
    t.line(`S editable ${property} ${controller.isPropertyEditable(property)}`);
  }
  compare(t, 'LC construct');
});

test('LevelController.setName and setViewable fire Java\'s events and copy the value to the selected level of the clone (LVC:155-199; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const home = new Home();
  const levels = threeLevels(home);
  home.setSelectedLevel(levels[1]);
  const controller = new LevelController(home, tracePreferences(page, t), t.viewFactory(), null);
  listen(t, controller);
  t.line(`S ${state(t, controller)}`);
  for (const n of ['B2', 'B2', null, null, '', 'C']) {
    t.act(`setName ${t.value(n)}`, () => controller.setName(n));
  }
  for (const b of [false, false, true, null, null, true]) {
    t.act(`setViewable ${b}`, () => controller.setViewable(b));
  }
  t.line(`S ${state(t, controller)} home=${lvs(t, home.getLevels())}`);
  compare(t, 'LC setters');
});

test('LevelController.setElevation and setElevationIndex move the selected level among the others and reorder the clone (LVC:201-312; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const home = new Home();
  const levels = threeLevels(home);
  home.setSelectedLevel(levels[0]);
  const controller = new LevelController(home, tracePreferences(page, t), t.viewFactory(), null);
  listen(t, controller);
  t.line(`S ${state(t, controller)}`);
  for (const f of [250, 250, 100.5, -50, 16777216, 0, 0, null, 250]) {
    t.act(`setElevation ${f === null ? 'null' : label(f)}`, () => controller.setElevation(f));
  }
  t.line(`S ${state(t, controller)}`);
  t.act('setElevation 250 on a lone selected level', () => controller.setElevation(250));
  for (const i of [0, 0, 1, 2, -3, null, 7, 300, 300, 127, 127, 128]) {
    t.act(`setElevationIndex ${i}`, () => controller.setElevationIndex(i));
  }
  t.line(`S ${state(t, controller)}`);
  const javaLines = javaSection('LC elevations', FIXTURE);
  // the Java program's "setElevation 250 on a lone selected level" has nothing to print: the elevation is the held one
  assert.deepEqual(...withoutRuntimeNpeMessages(t.lines, javaLines));
});

test('LevelController.setElevationIndex moves a level over levels at its elevation whose index equals its own (LVC:286-300; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const home = new Home();
  const [d, e, g] = [new Level('D', 0, 12, 250), new Level('E', 0, 12, 250), new Level('G', 0, 12, 250)];
  d.setElevationIndex(0);
  e.setElevationIndex(0);
  g.setElevationIndex(2);
  for (const level of [d, e, g]) {
    home.addLevel(level);
  }
  home.setSelectedLevel(d);
  const controller = new LevelController(home, tracePreferences(page, t), t.viewFactory(), null);
  listen(t, controller);
  t.line(`S ${state(t, controller)}`);
  for (const i of [3, 0, 1]) {
    t.act(`setElevationIndex ${i}`, () => controller.setElevationIndex(i));
  }
  t.line(`S ${state(t, controller)}`);
  compare(t, 'LC equal indexes');
});

test('LevelController edits nothing without a selected level (LVC:116-126, 163, 186, 214-216, 273-275, 330, 352, 405-407; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const home = new Home();
  threeLevels(home);
  const controller = new LevelController(home, tracePreferences(page, t), t.viewFactory(), null);
  listen(t, controller);
  t.act('setName \'x\'', () => controller.setName('x'));
  t.act('setViewable false', () => controller.setViewable(false));
  t.act('setElevation 5', () => controller.setElevation(5));
  t.act('setElevationIndex 5', () => controller.setElevationIndex(5));
  t.act('setFloorThickness 5', () => controller.setFloorThickness(5));
  t.act('setHeight 5', () => controller.setHeight(5));
  t.line(`S ${state(t, controller)}`);
  t.act('modifyLevels', () => controller.modifyLevels());
  t.line(`H ${homeState(t, home)}`);
  compare(t, 'LC no selected level');
});

test('LevelController.modifyLevels applies the edited values, posts one undoable edit and remembers the name; undo and redo restore the levels and the selection (LVC:405-595; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const { home, levels } = homeWithItems(t);
  names(t, levels);
  listenModel(t, home);
  const support = t.undoSupport();
  const controller = new LevelController(home, tracePreferences(page, t), t.viewFactory(), support);
  t.line(`H ${homeState(t, home)}`);
  t.act('modify unchanged', () => controller.modifyLevels());
  t.line(`H ${homeState(t, home)}`);
  t.act('undo the unchanged edit', () => support.edits[0].undo());
  t.line(`H ${homeState(t, home)}`);
  t.act('redo the unchanged edit', () => support.edits[0].redo());
  t.line(`H ${homeState(t, home)}`);
  t.act('set values', () => {
    controller.setName('Second');
    controller.setViewable(true);
    controller.setElevation(250);
    controller.setFloorThickness(15.5);
    controller.setHeight(300.25);
  });
  t.line(`S ${state(t, controller)}`);
  t.act('modify (moves B after C)', () => controller.modifyLevels());
  t.line(`H ${homeState(t, home)}`);
  t.act('undo', () => support.edits[1].undo());
  t.line(`H ${homeState(t, home)}`);
  t.act('undo again', () => support.edits[1].undo());
  t.act('redo', () => support.edits[1].redo());
  t.line(`H ${homeState(t, home)}`);
  t.act('redo again', () => support.edits[1].redo());
  t.act('undo', () => support.edits[1].undo());
  t.line(`H ${homeState(t, home)}`);
  compare(t, 'LC modify');
});

test('LevelController.modifyLevels with an elevation index moves the level among those at its elevation, and undo and redo put it back (LVC:488-507, 544-553; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const home = new Home();
  const levels = threeLevels(home);
  names(t, levels);
  home.setSelectedLevel(levels[0]);
  listenModel(t, home);
  const support = t.undoSupport();
  const controller = new LevelController(home, tracePreferences(page, t), t.viewFactory(), support);
  t.act('setElevationIndex 1', () => controller.setElevationIndex(1));
  t.line(`S ${state(t, controller)}`);
  t.act('modify', () => controller.modifyLevels());
  t.line(`H ${homeState(t, home)}`);
  t.act('undo', () => support.edits[0].undo());
  t.line(`H ${homeState(t, home)}`);
  t.act('redo', () => support.edits[0].redo());
  t.line(`H ${homeState(t, home)}`);
  home.setSelectedLevel(levels[2]);
  const second = new LevelController(home, tracePreferences(page, t), t.viewFactory(), support);
  t.act('setElevation 0 then modify', () => {
    second.setElevation(0);
    second.modifyLevels();
  });
  t.line(`H ${homeState(t, home)}`);
  t.act('undo', () => support.edits[1].undo());
  t.line(`H ${homeState(t, home)}`);
  t.act('redo', () => support.edits[1].redo());
  t.line(`H ${homeState(t, home)}`);
  compare(t, 'LC modify elevation index');
});

test('LevelController.modifyLevels with viewable false drops the selected items of the level, undo restores the selection and redo filters the selection it finds (LVC:496-499, 530-539; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const { home, levels } = homeWithItems(t);
  names(t, levels);
  listenModel(t, home);
  const support = t.undoSupport();
  const controller = new LevelController(home, tracePreferences(page, t), t.viewFactory(), support);
  t.act('setViewable false', () => controller.setViewable(false));
  t.act('modify', () => controller.modifyLevels());
  t.line(`H ${homeState(t, home)}`);
  t.act('undo', () => support.edits[0].undo());
  t.line(`H ${homeState(t, home)}`);
  t.act('redo', () => support.edits[0].redo());
  t.line(`H ${homeState(t, home)}`);
  t.act('undo', () => support.edits[0].undo());
  home.setSelectedItems([home.getWalls()[0]]);
  t.act('redo with another selection', () => support.edits[0].redo());
  t.line(`H ${homeState(t, home)}`);
  compare(t, 'LC modify viewable');
});

test('LevelController.modifyLevels keeps a null item of the selection, which is no Elevatable (LVC:496-499, 530-539; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const { home, levels } = homeWithItems(t);
  names(t, levels);
  home.setSelectedItems([null, home.getWalls()[0], home.getRooms()[0]]);
  listenModel(t, home);
  const support = t.undoSupport();
  const controller = new LevelController(home, tracePreferences(page, t), t.viewFactory(), support);
  t.act('setViewable false', () => controller.setViewable(false));
  t.act('modify', () => controller.modifyLevels());
  t.line(`H ${homeState(t, home)}`);
  t.act('undo', () => support.edits[0].undo());
  t.line(`H ${homeState(t, home)}`);
  compare(t, 'LC modify viewable with a null item');
});

test('LevelController.modifyLevels updates the visibility of the levels unless all levels are visible (LVC:508-518; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const home = new Home();
  const levels = threeLevels(home);
  names(t, levels);
  home.setSelectedLevel(levels[1]);
  t.line(`H ${homeState(t, home)}`);
  home.getEnvironment().setAllLevelsVisible(false);
  listenModel(t, home);
  const support = t.undoSupport();
  const controller = new LevelController(home, tracePreferences(page, t), t.viewFactory(), support);
  t.act('setElevation 300', () => controller.setElevation(300));
  t.act('modify', () => controller.modifyLevels());
  t.line(`H ${homeState(t, home)}`);
  t.act('undo', () => support.edits[0].undo());
  t.line(`H ${homeState(t, home)}`);
  t.act('redo', () => support.edits[0].redo());
  t.line(`H ${homeState(t, home)}`);
  home.getEnvironment().setAllLevelsVisible(true);
  controller.setHeight(100);
  t.act('modify with all levels visible', () => controller.modifyLevels());
  t.line(`H ${homeState(t, home)}`);
  compare(t, 'LC modify all levels visible');
});

test('LevelController.modifyLevels does nothing without a selected level, and needs the undo support, preferences and levels it uses (LVC:405-429; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const empty = new LevelController(new Home(), tracePreferences(page, t), t.viewFactory(), null);
  t.act('modify without selected level', () => empty.modifyLevels());
  const home = new Home();
  const levels = threeLevels(home);
  home.setSelectedLevel(levels[1]);
  const plain = new LevelController(home, tracePreferences(page, t), t.viewFactory(), null);
  t.act('setName \'No undo\' then modify', () => {
    plain.setName('No undo');
    plain.modifyLevels();
  });
  t.line(`H ${homeState(t, home)}`);
  t.act('setName null then modify (no autocompletion string)', () => {
    plain.setName(null);
    plain.modifyLevels();
  });
  t.line(`H ${homeState(t, home)}`);
  const withoutPreferences = new LevelController(home, null, t.viewFactory(), null);
  t.act('modify with no preferences and a name', () => {
    withoutPreferences.setName('X');
    withoutPreferences.modifyLevels();
  });
  const noPreferencesEdit = new LevelController(home, null, t.viewFactory(), t.undoSupport());
  t.act('modify with no preferences, an undo support', () => noPreferencesEdit.modifyLevels());
  const homeWithWall = new Home();
  const wallLevels = threeLevels(homeWithWall);
  const noLevel = t.label(new Wall(0, 0, 10, 0, 7.5, 250), 'wall-no-level');
  homeWithWall.addWall(noLevel);
  homeWithWall.setSelectedLevel(wallLevels[1]);
  homeWithWall.setSelectedItems([noLevel]);
  const walled = new LevelController(homeWithWall, tracePreferences(page, t), t.viewFactory(), t.undoSupport());
  t.act('setName \'W\' and setViewable false then modify with a selected wall that has no level', () => {
    walled.setName('W');
    walled.setViewable(false);
    walled.modifyLevels();
  });
  t.line(`H ${homeState(t, homeWithWall)}`);
  compare(t, 'LC modify without level, undo support or preferences');
});

test('LevelController.getView makes the view once, displayView shows it, and both need a view factory (LVC:84-97; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const controller = new LevelController(new Home(), tracePreferences(page, t), t.viewFactory(), null);
  t.act('getView twice', () => {
    controller.getView();
    controller.getView();
  });
  t.act('displayView', () => controller.displayView(null));
  const withoutFactory = new LevelController(new Home(), tracePreferences(page, t), null, null);
  t.act('getView with no factory', () => withoutFactory.getView());
  t.act('displayView with no factory', () => withoutFactory.displayView(null));
  compare(t, 'LC view and nulls');
});

test('LevelController.removePropertyChangeListener stops the events of its property (LVC:102-111; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const controller = new LevelController(new Home(), tracePreferences(page, t), t.viewFactory(), null);
  const listener = (ev) => t.line(`E ${ev.getPropertyName()} ${t.value(ev.getOldValue())} ${t.value(ev.getNewValue())}`);
  t.act('add, set, remove, set', () => {
    controller.addPropertyChangeListener('NAME', listener);
    controller.setName('one');
    controller.removePropertyChangeListener('NAME', listener);
    controller.setName('two');
  });
  compare(t, 'LC listeners');
});
test('LevelController.setElevation, setFloorThickness and setHeight hold, fire and copy the floats of the values they are given (LVC:201-357; defect 355; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const home = new Home();
  const levels = threeLevels(home);
  home.setSelectedLevel(levels[1]);
  const controller = new LevelController(home, tracePreferences(page, t), t.viewFactory(), null);
  listen(t, controller);
  for (const f of FLOATS) {
    t.act(`setFloorThickness ${label(f)}`, () => controller.setFloorThickness(f));
  }
  t.act('setFloorThickness null', () => controller.setFloorThickness(null));
  for (const f of FLOATS) {
    t.act(`setHeight ${label(f)}`, () => controller.setHeight(f));
  }
  t.act('setHeight null', () => controller.setHeight(null));
  t.line(`S ${state(t, controller)}`);
  const other = new Home();
  const others = threeLevels(other);
  other.setSelectedLevel(others[2]);
  const mover = new LevelController(other, tracePreferences(page, t), t.viewFactory(), null);
  listen(t, mover);
  for (const f of [7.62, 7.62, 0, -0, 0, 1e-45, -1.5, 16777217, 7.62]) {
    t.act(`setElevation ${label(f)}`, () => mover.setElevation(f));
  }
  t.line(`S ${state(t, mover)}`);
  const support = t.undoSupport();
  const modifier = new LevelController(other, tracePreferences(page, t), t.viewFactory(), support);
  t.act('modify with floats the level cannot hold exactly', () => {
    modifier.setElevation(100.1);
    modifier.setFloorThickness(15.55);
    modifier.setHeight(300.3);
    modifier.modifyLevels();
  });
  t.line(`H ${homeState(t, other)}`);
  t.act('undo', () => support.edits[0].undo());
  t.line(`H ${homeState(t, other)}`);
  t.act('redo', () => support.edits[0].redo());
  t.line(`H ${homeState(t, other)}`);
  compare(t, 'LC float setters');
});

test('LevelController.setElevationIndex and setElevation compute their index differences and sums as Java ints, which wrap (LVC:286-300, 229-250; defect 356; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const home = new Home();
  const levels = threeLevels(home);
  home.setSelectedLevel(levels[1]);
  const controller = new LevelController(home, tracePreferences(page, t), t.viewFactory(), null);
  listen(t, controller);
  for (const i of [2147483647, -2147483648, 0, 2147483647]) {
    t.act(`setElevationIndex ${i}`, () => controller.setElevationIndex(i));
  }
  t.line(`S ${state(t, controller)}`);
  const other = new Home();
  const p = new Level('P', 0, 12, 250);
  const q = new Level('Q', 50, 12, 250);
  p.setElevationIndex(2147483647);
  q.setElevationIndex(0);
  other.addLevel(p);
  other.addLevel(q);
  other.setSelectedLevel(q);
  const mover = new LevelController(other, tracePreferences(page, t), t.viewFactory(), null);
  for (const name of ['ELEVATION', 'ELEVATION_INDEX']) {
    mover.addPropertyChangeListener(name, (ev) => t.line(`E ${name} ${name === 'ELEVATION' ? t.float(ev.getOldValue()) : ev.getOldValue()} ${name === 'ELEVATION' ? t.float(ev.getNewValue()) : ev.getNewValue()}`));
  }
  t.line(`S idx=${mover.getElevationIndex()}`);
  t.act('setElevation 0 (after the level with the maximum index)', () => mover.setElevation(0));
  t.line(`S idx=${mover.getElevationIndex()}`);
  compare(t, 'LC elevation limits');
});

test('LevelController\'s index moves wrap their int differences, sums and decrements as Java does, at the edges of the int range (LVC:229-250, 286-300; defect 356; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const MIN = -2147483648;
  const MAX = 2147483647;
  const levelAt = (name, elevation, index) => {
    const level = new Level(name, elevation, 12, 250);
    level.setElevationIndex(index);
    return level;
  };
  for (const k of [[MIN, MIN, MIN + 1, 0], [MIN, MIN, 0, 0], [MIN, MIN, MAX, 0], [MIN + 1, MIN, MIN, 1], [0, 1, 2, 5], [5, 1, 2, 0]]) {
    const [x, l, m] = [levelAt('X', 0, k[0]), levelAt('L', 0, k[1]), levelAt('M', 0, k[2])];
    t.act(`updateLevelElevationIndex ${k[0]},${k[1]},${k[2]} to ${k[3]}`, () => {
      LevelController.updateLevelElevationIndex(x, k[3], [x, l, m]);
      t.line(`S X=${x.getElevationIndex()} L=${l.getElevationIndex()} M=${m.getElevationIndex()}`);
    });
  }
  const at = (level) => `${t.float(level.getElevation())}/${level.getElevationIndex()}`;
  for (const k of [[MIN, MIN, MAX, 0], [MIN, MIN, MIN, 10], [0, 1, 2, 10], [0, 1, 2, 0]]) {
    const [x, l, m] = [levelAt('X', 0, k[0]), levelAt('L', 10, k[1]), levelAt('M', 0, k[2])];
    t.act(`updateLevelElevation ${k[0]},${k[1]},${k[2]} to ${k[3]}`, () => {
      const index = LevelController.updateLevelElevation(x, k[3], [x, l, m]);
      t.line(`S index=${index} X=${at(x)} L=${at(l)} M=${at(m)}`);
    });
  }
  compare(t, 'LC index arithmetic');
});

test('LevelController(...) with a selected level the home does not hold throws Java\'s ArrayIndexOutOfBoundsException for index -1 (LVC:128, 163-164, 186-187; defect 357)', () => {
  const t = tracer(page);
  t.act('selected level the home does not hold', () => {
    const home = new Home();
    threeLevels(home);
    home.setSelectedLevel(new Level('X', 0, 12, 250));
    return new LevelController(home, tracePreferences(page, t), t.viewFactory(), null);
  });
  t.act('selected level without a name the home does not hold', () => {
    const home = new Home();
    threeLevels(home);
    home.setSelectedLevel(new Level(null, 0, 12, 250));
    return new LevelController(home, tracePreferences(page, t), t.viewFactory(), null);
  });
  compare(t, 'LC foreign level');
});

test('LevelController.addPropertyChangeListener and removePropertyChangeListener throw Java\'s NullPointerException for a null property (LVC:102-111; defect 358)', () => {
  const t = tracer(page);
  const controller = new LevelController(new Home(), tracePreferences(page, t), t.viewFactory(), null);
  const listener = () => {};
  t.act('LevelController add null', () => controller.addPropertyChangeListener(null, listener));
  t.act('LevelController remove null', () => controller.removePropertyChangeListener(null, listener));
  compare(t, 'LC null property');
});


test('LevelController keeps as floats the lengths typed in inches, converted by the preferences\' unit (LVC:201-357, 488-525; printed by OpenJDK 21)', () => {
  // OpenJDK 21 on bb90e71 (INCH_CENTIMETERS, the fixture's "unit conversions"): LengthUnit.INCH.unitToCentimeter(10.5f) is 26.67, (4f) 10.16 and (96f)
  // 243.84; the page's unit answers doubles (26.669999999999998 for 10.5), which the controller rounds to those floats. (LengthUnit.js computes in doubles: other inputs differ by an ulp
  // from Java's float arithmetic, 3.5 inches being Java's 8.889999 and the page's 8.89; page code, docs/REFACTOR.md, item 43.)
  const preferences = testPreferences(page);
  preferences.setUnit(page.LengthUnit.INCH);
  const unit = preferences.getLengthUnit();
  const { home, levels } = setUp();
  const controller = new LevelController(home, preferences, recordingViewFactory(), null);
  controller.setElevation(unit.unitToCentimeter(10.5));
  controller.setFloorThickness(unit.unitToCentimeter(4));
  controller.setHeight(unit.unitToCentimeter(96));
  assert.deepEqual([controller.getElevation(), controller.getFloorThickness(), controller.getHeight()],
    [INCH_CENTIMETERS.get(10.5), INCH_CENTIMETERS.get(4), INCH_CENTIMETERS.get(96)]);
  controller.modifyLevels();
  assert.deepEqual([levels[1].getElevation(), levels[1].getFloorThickness(), levels[1].getHeight()],
    [INCH_CENTIMETERS.get(10.5), INCH_CENTIMETERS.get(4), INCH_CENTIMETERS.get(96)]);
});

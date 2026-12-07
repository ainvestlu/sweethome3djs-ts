// Unit tests of the core's Home (sh3djs/src/core/model/Home.ts): walls, rooms and furniture, their collection events, and
// the selectable viewable items, against the Java it was converted from.
// Expected values: Home.java, CollectionChangeSupport.java and CollectionEvent.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/Home.java`). A Java CollectionListener is a function in the JS
// edition or an object with a collectionChanged method, as page code may pass one (CollectionListener.ts; defects 185-191).
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore, pageArray, plain } from '../../support/core.mjs';

const page = loadCore();
const { Home, Wall, Room, Level, CatalogPieceOfFurniture, HomePieceOfFurniture, CollectionEvent } = page;

const room = () => new Room(pageArray(page, [[0, 0], [500, 0], [500, 400], [0, 400]]));
// The 18-argument catalogue constructor, as ModelPreviewComponent.js calls it
const piece = (name) => new HomePieceOfFurniture(
  new CatalogPieceOfFurniture(name, null, null, 100, 80, 75, 0, true, null, null, null, 0, null, null, 0, 0, 1, false));

// Records the events a collection listener receives, as [type name, item, index, source]
function recorder() {
  const events = [];
  const listener = (event) => events.push([CollectionEvent.Type[event.getType()], event.getItem(), event.getIndex(),
    event.getSource()]);
  return { events, listener };
}

test('a new home is empty, with walls 250 high', () => {
  // Home.java:139-141 -> 147-149 -> 159-175 (fields, then init(true))
  const home = new Home();
  assert.equal(home.getWallHeight(), 250);
  assert.equal(home.getWalls().length, 0);
  assert.equal(home.getRooms().length, 0);
  assert.equal(home.getFurniture().length, 0);
  assert.equal(new Home(300).getWallHeight(), 300); // Home.java:147-149
});

test('addWall and deleteWall fire ADD and DELETE with index -1', () => {
  // Home.java:1067-1073: appended, then fireCollectionChanged(wall, ADD); CollectionChangeSupport.java gives index -1 when
  // none is passed and the home as the source (Home.java:439)
  const home = new Home();
  const { events, listener } = recorder();
  home.addWallsListener(listener);
  const first = new Wall(0, 0, 500, 0, 10, 250);
  const second = new Wall(500, 0, 500, 400, 10, 250);
  home.addWall(first);
  home.addWall(second);
  assert.deepEqual(plain(home.getWalls()), [first, second]);
  // Home.java:1084-1101: removed, then fireCollectionChanged(wall, DELETE)
  home.deleteWall(first);
  assert.deepEqual(plain(home.getWalls()), [second]);
  assert.deepEqual(events, [['ADD', first, -1, home], ['ADD', second, -1, home], ['DELETE', first, -1, home]]);
  // Home.java:1095-1100: a wall the home does not hold fires nothing
  home.deleteWall(first);
  assert.equal(events.length, 3);
  // Home.java:1048-1050: a removed listener is not called any more
  home.removeWallsListener(listener);
  home.addWall(first);
  assert.equal(events.length, 3);
});

test('deleteWall detaches the walls joined to the deleted one', () => {
  // Home.java:1088-1094: a wall whose wall at start or at end is the deleted wall loses it
  const home = new Home();
  const deleted = new Wall(0, 0, 500, 0, 10, 250);
  const atEnd = new Wall(500, 0, 500, 400, 10, 250);
  const atStart = new Wall(-300, 0, 0, 0, 10, 250);
  for (const wall of [deleted, atEnd, atStart]) {
    home.addWall(wall);
  }
  atEnd.setWallAtStart(deleted);
  atStart.setWallAtEnd(deleted);
  home.deleteWall(deleted);
  assert.equal(atEnd.getWallAtStart(), null);
  assert.equal(atStart.getWallAtEnd(), null);
});

test('addRoom appends or inserts, deleteRoom removes, with the index in the events', () => {
  // Home.java:994-996 adds at rooms.size(); Home.java:1007-1013 inserts at index and fires (room, index, ADD)
  const home = new Home();
  const { events, listener } = recorder();
  home.addRoomsListener(listener);
  const first = room();
  const second = room();
  const third = room();
  home.addRoom(first);
  home.addRoom(second);
  home.addRoom(third, 0);
  assert.deepEqual(plain(home.getRooms()), [third, first, second]);
  // Home.java:1023-1033: removed, then (room, index, DELETE)
  home.deleteRoom(first);
  assert.deepEqual(plain(home.getRooms()), [third, second]);
  assert.deepEqual(events, [['ADD', first, 0, home], ['ADD', second, 1, home], ['ADD', third, 0, home],
    ['DELETE', first, 1, home]]);
});

test('addPieceOfFurniture appends or inserts, deletePieceOfFurniture removes, with the index in the events', () => {
  // Home.java:804-806 adds at furniture.size(); Home.java:816-822 inserts at index and fires (piece, index, ADD)
  const home = new Home();
  const { events, listener } = recorder();
  home.addFurnitureListener(listener);
  const table = piece('Table');
  const chair = piece('Chair');
  home.addPieceOfFurniture(table);
  home.addPieceOfFurniture(chair, 0);
  assert.deepEqual(plain(home.getFurniture()), [chair, table]);
  // Home.java:847-878: a piece of the home's list is removed, its level cleared, then (piece, index, DELETE)
  home.deletePieceOfFurniture(table);
  assert.deepEqual(plain(home.getFurniture()), [chair]);
  assert.deepEqual(events, [['ADD', table, 0, home], ['ADD', chair, 0, home], ['DELETE', table, 1, home]]);
});

test('added items take the selected level, deleted ones lose it', () => {
  // Home.java:1071 (walls), 1011 (rooms), 819 (furniture): item.setLevel(selectedLevel); Home.java:1097, 1028, 862:
  // setLevel(null) on deletion
  const home = new Home();
  const level = new Level('Level 0', 0, 12, 250);
  home.addLevel(level);
  home.setSelectedLevel(level);
  const wall = new Wall(0, 0, 500, 0, 10, 250);
  const floor = room();
  const table = piece('Table');
  home.addWall(wall);
  home.addRoom(floor);
  home.addPieceOfFurniture(table);
  assert.equal(wall.getLevel(), level);
  assert.equal(floor.getLevel(), level);
  assert.equal(table.getLevel(), level);
  home.deleteWall(wall);
  home.deleteRoom(floor);
  home.deletePieceOfFurniture(table);
  assert.equal(wall.getLevel(), null);
  assert.equal(floor.getLevel(), null);
  assert.equal(table.getLevel(), null);
});

test('getSelectableViewableItems lists walls, rooms, visible furniture, then the compass', () => {
  // Home.java:1312-1330: walls, rooms, dimension lines, polylines, labels, then the visible furniture whose level is null
  // or viewable, then the compass if visible (visible from its constructor, Compass.java:87; Home.java:175 init(true) -> 424-427 creates it and calls compass.setVisible(newHome))
  const home = new Home();
  assert.deepEqual(plain(home.getSelectableViewableItems()), [home.getCompass()]);
  const wall = new Wall(0, 0, 500, 0, 10, 250);
  const floor = room();
  const table = piece('Table');
  const hidden = piece('Hidden');
  hidden.setVisible(false);
  home.addPieceOfFurniture(table);
  home.addPieceOfFurniture(hidden);
  home.addRoom(floor);
  home.addWall(wall);
  assert.deepEqual(plain(home.getSelectableViewableItems()), [wall, floor, table, home.getCompass()]);
  home.getCompass().setVisible(false);
  assert.deepEqual(plain(home.getSelectableViewableItems()), [wall, floor, table]);
});

test('getSelectableViewableItems leaves out the items of a level that is not viewable', () => {
  // Home.java:1319-1325 and 1335-1345: an item is listed when its level is null or viewable (Level.java:207-209)
  const home = new Home();
  const level = new Level('Level 0', 0, 12, 250);
  home.addLevel(level);
  home.setSelectedLevel(level);
  const wall = new Wall(0, 0, 500, 0, 10, 250);
  const floor = room();
  const table = piece('Table');
  home.addWall(wall);
  home.addRoom(floor);
  home.addPieceOfFurniture(table);
  assert.deepEqual(plain(home.getSelectableViewableItems()), [wall, floor, table, home.getCompass()]);
  level.setViewable(false);
  assert.deepEqual(plain(home.getSelectableViewableItems()), [home.getCompass()]);
});

// Home.java lines cited as HJ:<line> below (the same file as above).
const { Polyline } = page;
const polyline = () => new Polyline(pageArray(page, [[0, 0], [10, 0]]));

test('Home(List) holds a copy of the furniture, with walls 250 high', () => {
  // Home.java:155-157: this(furniture, 250); HJ:159-162: furniture = new ArrayList(furniture)
  const table = piece('Table');
  const chair = piece('Chair');
  const list = pageArray(page, [table, chair]);
  const home = new Home(list);
  assert.deepEqual(plain(home.getFurniture()), [table, chair]);
  assert.equal(home.getWallHeight(), 250);
  assert.equal(home.getWalls().length, 0);
  // a copy: a later change of the list does not reach the home (HJ:160)
  list.pop();
  assert.equal(home.getFurniture().length, 2);
});

test('Home(Home) copies the data of the other home, its items cloned and its listeners not', () => {
  // Home.java:184-189: wallHeight = home.getWallHeight(); copyHomeData(home, this) (HJ:1980-2102: name, deep copy of the items and
  // of the selection, cameras, environment, compass), initListenersSupport(this)
  const source = new Home(300);
  source.setName('House');
  const wall = new Wall(0, 0, 500, 0, 10, 250);
  source.addWall(wall);
  source.addRoom(room());
  const table = piece('Table');
  source.addPieceOfFurniture(table);
  source.setSelectedItems(pageArray(page, [wall]));
  const sourceEvents = [];
  source.addWallsListener((event) => sourceEvents.push(event));
  const copy = new Home(source);
  assert.equal(copy.getWallHeight(), 300);
  assert.equal(copy.getName(), 'House'); // HJ:1983
  assert.equal(copy.getWalls().length, 1);
  assert.notEqual(copy.getWalls()[0], wall); // Wall.clone(source.walls), HJ:2013
  assert.deepEqual([copy.getWalls()[0].getXStart(), copy.getWalls()[0].getXEnd(), copy.getWalls()[0].getThickness()], [0, 500, 10]);
  assert.equal(copy.getRooms().length, 1);
  assert.notEqual(copy.getRooms()[0], source.getRooms()[0]); // HJ:2003
  assert.equal(copy.getFurniture().length, 1);
  assert.notEqual(copy.getFurniture()[0], table); // HJ:2000
  assert.equal(copy.getFurniture()[0].getName(), 'Table');
  // the selected wall is selected in the copy, as its clone (HJ:2013-2018)
  assert.deepEqual(plain(copy.getSelectedItems()), [copy.getWalls()[0]]);
  // each home has its own items and its own listeners
  copy.addWall(new Wall(0, 0, 0, 100, 10, 250));
  assert.equal(source.getWalls().length, 1);
  assert.equal(sourceEvents.length, 0);
  assert.equal(copy.getObserverCamera() === source.getObserverCamera(), false); // HJ:2085
});

test('addPolyline(Polyline) appends the polyline, gives it the selected level and fires ADD', () => {
  // Home.java:1140-1142: addPolyline(polyline, this.polylines.size()); HJ:1154-1160: add at the index, setLevel(selectedLevel),
  // fireCollectionChanged(polyline, ADD) (no index: -1)
  const home = new Home();
  const level = new Level('Level 0', 0, 12, 250);
  home.addLevel(level);
  home.setSelectedLevel(level);
  const { events, listener } = recorder();
  home.addPolylinesListener(listener);
  const first = polyline();
  const second = polyline();
  home.addPolyline(first);
  home.addPolyline(second);
  assert.deepEqual(plain(home.getPolylines()), [first, second]);
  assert.equal(first.getLevel(), level);
  assert.deepEqual(events, [['ADD', first, -1, home], ['ADD', second, -1, home]]);
});

test('addPolyline(Polyline, int) inserts the polyline at the index', () => {
  // Home.java:1154-1160: this.polylines.add(index, polyline)
  const home = new Home();
  const first = polyline();
  const second = polyline();
  const inserted = polyline();
  home.addPolyline(first);
  home.addPolyline(second);
  home.addPolyline(inserted, 1);
  assert.deepEqual(plain(home.getPolylines()), [first, inserted, second]);
  home.addPolyline(polyline(), 0);
  assert.equal(home.getPolylines().length, 4);
  assert.notEqual(home.getPolylines()[0], first);
});

test('Home.addPropertyChangeListener(String, listener) hears that property until removePropertyChangeListener(String, listener)', () => {
  // Home.java:1908-1910: propertyChangeSupport.addPropertyChangeListener(propertyName, listener); HJ:1915-1917 the removal;
  // setName fires "NAME" (HJ:1429-1436)
  const home = new Home();
  const events = [];
  const listener = (event) => events.push([event.getPropertyName(), event.getOldValue(), event.getNewValue()]);
  home.addPropertyChangeListener('NAME', listener);
  home.setName('First');
  home.setModified(true); // HJ:1448-1454 fires "MODIFIED", another property: not heard
  assert.deepEqual(events, [['NAME', null, 'First']]);
  home.removePropertyChangeListener('NAME', listener);
  home.setName('Second');
  assert.equal(events.length, 1);
});

test('Home.setFurnitureAdditionalProperties(List) fires once for an equal list of other ObjectProperty objects (Home.java:1668-1672)', () => {
  const home = new Home();
  const events = [];
  home.addPropertyChangeListener('FURNITURE_ADDITIONAL_PROPERTIES', (event) => events.push(event));
  home.setFurnitureAdditionalProperties([new page.ObjectProperty('first')]);
  home.setFurnitureAdditionalProperties([new page.ObjectProperty('first')]); // Home.java:1670: List.equals -> ObjectProperty.equals
  assert.equal(events.length, 1);
  home.setFurnitureAdditionalProperties([new page.ObjectProperty('second')]);
  assert.equal(events.length, 2);
});

// Plan 4, Task 8: Home to stage 1. Review Focus 4: the events a home fires, in Java's order and with Java's indices. Each expected
// sequence below was printed by OpenJDK 21 running Home.java of bb90e71 (and the model classes it uses) through the same calls in the
// same order, with a listener of each collection, a selection listener and a listener of each Home.Property, the items named as here
// ("printed by OpenJDK 21"). A line is "<collection> <ADD|DELETE> <item> <index> home" (CollectionChangeSupport.java: the home as the
// source, -1 when no index is passed), "selection <old> -> <new>" (HJ:933-947) or "property <name> <old> -> <new>"; "> <step>" marks
// each call.
const { HomeFurnitureGroup, DimensionLine, Label, Camera, HomePrint, ObjectProperty, Compass, HomeEnvironment, ObserverCamera } = page;
const HOME_PROPERTIES = ['NAME', 'MODIFIED', 'FURNITURE_SORTED_PROPERTY', 'FURNITURE_DESCENDING_SORTED', 'FURNITURE_VISIBLE_PROPERTIES',
  'BACKGROUND_IMAGE', 'CAMERA', 'PRINT', 'BASE_PLAN_LOCKED', 'STORED_CAMERAS', 'RECOVERED', 'REPAIRED', 'SELECTED_LEVEL',
  'ALL_LEVELS_SELECTION', 'FURNITURE_ADDITIONAL_PROPERTIES']; // Home.Property, HJ:73-76

/** Listens to every collection, the selection and every property of `home`; returns the log and a namer of the logged items. */
function homeEvents(home) {
  const names = new Map([[home, 'home']]);
  const lines = [];
  const text = (value) => {
    if (value == null) {
      return 'null';
    } else if (names.has(value)) {
      return names.get(value);
    }
    return Array.isArray(plain(value)) ? `[${Array.from(value, text).join(',')}]` : String(value);
  };
  const collection = (kind) => (ev) => lines.push(
    `${kind} ${CollectionEvent.Type[ev.getType()]} ${text(ev.getItem())} ${ev.getIndex()} ${text(ev.getSource())}`);
  home.addFurnitureListener(collection('furniture'));
  home.addWallsListener(collection('walls'));
  home.addRoomsListener(collection('rooms'));
  home.addPolylinesListener(collection('polylines'));
  home.addDimensionLinesListener(collection('dimensionLines'));
  home.addLabelsListener(collection('labels'));
  home.addLevelsListener(collection('levels'));
  home.addSelectionListener({
    selectionChanged: (ev) => lines.push(`selection ${text(ev.getOldSelectedItems())} -> ${text(ev.getSelectedItems())}`)
  });
  for (const property of HOME_PROPERTIES) {
    home.addPropertyChangeListener(property,
      (ev) => lines.push(`property ${ev.getPropertyName()} ${text(ev.getOldValue())} -> ${text(ev.getNewValue())}`));
  }
  return {
    lines,
    text,
    name: (item, itemName) => {
      names.set(item, itemName);
      return item;
    },
    step: (description) => lines.push(`> ${description}`)
  };
}

test('adding pieces, adding one into a group and deleting grouped pieces fire Java\'s furniture and selection events (Review Focus 4)', () => {
  // HJ:804-806, 816-822 (add at the end or at an index, the index in the event), HJ:833-837 (into a group: the group's
  // addPieceOfFurniture, then the event with index -1), HJ:847-873 (deselect the piece and, for a group, each of its pieces, then
  // a piece of the home's list fires its index, a grouped piece -1 after its group's deletePieceOfFurniture); printed by OpenJDK 21
  const home = new Home();
  const { lines, text, name, step } = homeEvents(home);
  const named = (pieceName) => name(piece(pieceName), pieceName);
  const [a, b, c, p1, p2, x] = ['a', 'b', 'c', 'p1', 'p2', 'x'].map(named);
  step('add a'); home.addPieceOfFurniture(a);
  step('add b at 0'); home.addPieceOfFurniture(b, 0);
  step('add c at 1'); home.addPieceOfFurniture(c, 1);
  const group = name(new HomeFurnitureGroup(pageArray(page, [p1, p2]), 'g'), 'g');
  step('add g'); home.addPieceOfFurniture(group);
  step('add x to g at 1'); home.addPieceOfFurnitureToGroup(x, group, 1);
  assert.equal(text(group.getFurniture()), '[p1,x,p2]');
  step('select p1, a, x'); home.setSelectedItems(pageArray(page, [p1, a, x]));
  step('delete p1'); home.deletePieceOfFurniture(p1);
  assert.equal(text(group.getFurniture()), '[x,p2]');
  step('delete g'); home.deletePieceOfFurniture(group);
  step('delete a'); home.deletePieceOfFurniture(a);
  step('delete a again'); home.deletePieceOfFurniture(a);
  step('delete null'); home.deletePieceOfFurniture(null);
  assert.equal(text(home.getFurniture()), '[b,c]');
  assert.equal(text(home.getSelectedItems()), '[]');
  const [q1, q2, q3] = ['q1', 'q2', 'q3'].map(named);
  const inner = name(new HomeFurnitureGroup(pageArray(page, [q1, q2]), 'inner'), 'inner');
  const outer = name(new HomeFurnitureGroup(pageArray(page, [inner, q3]), 'outer'), 'outer');
  step('add outer'); home.addPieceOfFurniture(outer);
  step('select q2 and inner'); home.setSelectedItems(pageArray(page, [q2, inner]));
  step('delete q1 (in inner)'); home.deletePieceOfFurniture(q1);
  assert.deepEqual([text(inner.getFurniture()), text(outer.getFurniture()), q1.getLevel()], ['[q2]', '[inner,q3]', null]);
  step('delete outer'); home.deletePieceOfFurniture(outer);
  assert.deepEqual(lines, [
    '> add a', 'furniture ADD a 0 home',
    '> add b at 0', 'furniture ADD b 0 home',
    '> add c at 1', 'furniture ADD c 1 home',
    '> add g', 'furniture ADD g 3 home',
    '> add x to g at 1', 'furniture ADD x -1 home',
    '> select p1, a, x', 'selection [] -> [p1,a,x]',
    '> delete p1', 'selection [p1,a,x] -> [a,x]', 'furniture DELETE p1 -1 home',
    '> delete g', 'selection [a,x] -> [a]', 'furniture DELETE g 3 home',
    '> delete a', 'selection [a] -> []', 'furniture DELETE a 2 home',
    '> delete a again',
    '> delete null',
    '> add outer', 'furniture ADD outer 2 home',
    '> select q2 and inner', 'selection [] -> [q2,inner]',
    '> delete q1 (in inner)', 'furniture DELETE q1 -1 home',
    '> delete outer', 'selection [q2,inner] -> [q2]', 'selection [q2] -> []', 'furniture DELETE outer 2 home']);
  assert.equal(text(home.getFurniture()), '[b,c]');
});

test('adding and deleting walls, rooms, polylines, dimension lines and labels fire Java\'s events, the selection first (Review Focus 4)', () => {
  // HJ:1067-1073 and 1084-1103 (walls: no index, the joined walls detached), HJ:994-1034 (rooms: the index), HJ:1140-1182
  // (polylines: no index, even when added at one), HJ:1216-1244 (dimension lines), HJ:1278-1305 (labels); each deletion deselects
  // the item first (HJ:954-961); printed by OpenJDK 21
  const home = new Home();
  const { lines, text, name, step } = homeEvents(home);
  const [w1, w2, w3] = [[0, 0, 100, 0], [100, 0, 100, 100], [-100, 0, 0, 0]]
    .map(([xs, ys, xe, ye], i) => name(new Wall(xs, ys, xe, ye, 10, 250), `w${i + 1}`));
  step('add w1 w2 w3'); home.addWall(w1); home.addWall(w2); home.addWall(w3);
  w2.setWallAtStart(w1); w1.setWallAtEnd(w2); w3.setWallAtEnd(w1); w1.setWallAtStart(w3);
  step('select w1 w2'); home.setSelectedItems(pageArray(page, [w1, w2]));
  step('delete w1'); home.deleteWall(w1);
  // HJ:1088-1094: the walls joined to w1 lose it, and so w1 loses them (Wall's setWallAtStart and setWallAtEnd detach the old wall)
  assert.deepEqual([text(home.getWalls()), w2.getWallAtStart(), w3.getWallAtEnd(), w1.getWallAtStart(), w1.getWallAtEnd()],
    ['[w2,w3]', null, null, null, null]);
  step('delete w1 again'); home.deleteWall(w1);
  const triangle = () => pageArray(page, [[0, 0], [1, 0], [1, 1]]);
  const [r1, r2, r3] = [1, 2, 3].map((i) => name(new Room(triangle()), `r${i}`));
  step('add r1 r2, r3 at 0'); home.addRoom(r1); home.addRoom(r2); home.addRoom(r3, 0);
  step('select r1'); home.setSelectedItems(pageArray(page, [r1]));
  step('delete r1'); home.deleteRoom(r1);
  step('delete r1 again'); home.deleteRoom(r1);
  const [l1, l2, l3] = [1, 2, 3].map((i) => name(polyline(), `l${i}`));
  step('add l1 l2, l3 at 0'); home.addPolyline(l1); home.addPolyline(l2); home.addPolyline(l3, 0);
  step('select l2'); home.setSelectedItems(pageArray(page, [l2]));
  step('delete l2'); home.deletePolyline(l2);
  const [d1, d2] = [1, 2].map((i) => name(new DimensionLine(0, 0, 1, 0, 5), `d${i}`));
  step('add d1 d2'); home.addDimensionLine(d1); home.addDimensionLine(d2);
  step('select d1 d2'); home.setSelectedItems(pageArray(page, [d1, d2]));
  step('delete d1'); home.deleteDimensionLine(d1);
  step('delete d1 again'); home.deleteDimensionLine(d1);
  const [t1, t2] = [1, 2].map((i) => name(new Label(`t${i}`, 0, 0), `t${i}`));
  step('add t1 t2'); home.addLabel(t1); home.addLabel(t2);
  step('select t2'); home.setSelectedItems(pageArray(page, [t2]));
  step('delete t2'); home.deleteLabel(t2);
  step('delete t2 again'); home.deleteLabel(t2);
  step('deselect t1 (not selected)'); home.deselectItem(t1);
  assert.deepEqual(lines, [
    '> add w1 w2 w3', 'walls ADD w1 -1 home', 'walls ADD w2 -1 home', 'walls ADD w3 -1 home',
    '> select w1 w2', 'selection [] -> [w1,w2]',
    '> delete w1', 'selection [w1,w2] -> [w2]', 'walls DELETE w1 -1 home',
    '> delete w1 again',
    '> add r1 r2, r3 at 0', 'rooms ADD r1 0 home', 'rooms ADD r2 1 home', 'rooms ADD r3 0 home',
    '> select r1', 'selection [w2] -> [r1]',
    '> delete r1', 'selection [r1] -> []', 'rooms DELETE r1 1 home',
    '> delete r1 again',
    '> add l1 l2, l3 at 0', 'polylines ADD l1 -1 home', 'polylines ADD l2 -1 home', 'polylines ADD l3 -1 home',
    '> select l2', 'selection [] -> [l2]',
    '> delete l2', 'selection [l2] -> []', 'polylines DELETE l2 -1 home',
    '> add d1 d2', 'dimensionLines ADD d1 -1 home', 'dimensionLines ADD d2 -1 home',
    '> select d1 d2', 'selection [] -> [d1,d2]',
    '> delete d1', 'selection [d1,d2] -> [d2]', 'dimensionLines DELETE d1 -1 home',
    '> delete d1 again',
    '> add t1 t2', 'labels ADD t1 -1 home', 'labels ADD t2 -1 home',
    '> select t2', 'selection [d2] -> [t2]',
    '> delete t2', 'selection [t2] -> []', 'labels DELETE t2 -1 home',
    '> delete t2 again',
    '> deselect t1 (not selected)']);
  assert.deepEqual([text(home.getRooms()), text(home.getPolylines()), text(home.getDimensionLines()), text(home.getLabels())],
    ['[r3,r2]', '[l3,l1]', '[d2]', '[t1]']);
});

test('stored cameras, the camera and the selection mode fire Java\'s property events (Review Focus 4)', () => {
  // HJ:1761-1772: no event for a list equal by List.equals, the old and new lists in the event; HJ:1735-1742 (the camera, null
  // before the first getCamera), HJ:766-771, HJ:1934-1940; printed by OpenJDK 21
  const home = new Home();
  const { lines, name, step } = homeEvents(home);
  const [c1, c2] = [1, 2].map((i) => name(new Camera(0, 0, 0, 0, 0, 1), `c${i}`));
  name(home.getObserverCamera(), 'observer');
  name(home.getTopCamera(), 'top');
  step('stored c1 c2'); home.setStoredCameras(pageArray(page, [c1, c2]));
  step('stored c1 c2 again (another list)'); home.setStoredCameras(pageArray(page, [c1, c2]));
  step('stored c2'); home.setStoredCameras(pageArray(page, [c2]));
  step('stored empty'); home.setStoredCameras(pageArray(page, []));
  step('camera observer'); home.setCamera(home.getObserverCamera());
  step('camera top'); home.setCamera(home.getTopCamera());
  step('all levels true'); home.setAllLevelsSelection(true);
  step('base plan locked'); home.setBasePlanLocked(true);
  assert.deepEqual(lines, [
    '> stored c1 c2', 'property STORED_CAMERAS [] -> [c1,c2]',
    '> stored c1 c2 again (another list)',
    '> stored c2', 'property STORED_CAMERAS [c1,c2] -> [c2]',
    '> stored empty', 'property STORED_CAMERAS [c2] -> []',
    '> camera observer', 'property CAMERA null -> observer',
    '> camera top', 'property CAMERA observer -> top',
    '> all levels true', 'property ALL_LEVELS_SELECTION false -> true',
    '> base plan locked', 'property BASE_PLAN_LOCKED false -> true']);
  // the stored list is a copy of the one given (HJ:1767), and getStoredCameras a copy of it (HJ:1778-1780)
  const cameras = pageArray(page, [c1]);
  home.setStoredCameras(cameras);
  cameras.push(c2);
  home.getStoredCameras().push(c2);
  assert.deepEqual(plain(home.getStoredCameras()), [c1]);
});

test('addLevel gives a level without an index 1 + the index of the last level at its elevation, as an int that wraps at Integer.MAX_VALUE (HJ:642, defect 557)', () => {
  // printed by OpenJDK 21 (a level of index Integer.MAX_VALUE at elevation 0, then a level without index added: -2147483648; a level of
  // index 2147483646, then two levels without index: 2147483647, then -2147483648)
  const wrapped = new Home();
  const last = new Level('a', 0, 12, 250);
  last.setElevationIndex(2147483647);
  wrapped.addLevel(last);
  const next = new Level('b', 0, 12, 250);
  wrapped.addLevel(next);
  assert.equal(next.getElevationIndex(), -2147483648);
  const near = new Home();
  const first = new Level('a', 0, 12, 250);
  first.setElevationIndex(2147483646);
  near.addLevel(first);
  const [second, third] = [new Level('b', 0, 12, 250), new Level('c', 0, 12, 250)];
  near.addLevel(second);
  near.addLevel(third);
  assert.deepEqual([second.getElevationIndex(), third.getElevationIndex()], [2147483647, -2147483648]);
  // LEVEL_ELEVATION_COMPARATOR (HJ:58-67) returns the int difference of the indexes, which wraps: the level at Integer.MIN_VALUE sorts after
  // the one at Integer.MAX_VALUE (Java: the levels of the first home list as [a, b], of the second as [a, b, c])
  assert.deepEqual([...wrapped.getLevels()].map((l) => l.getName()), ['a', 'b']);
  assert.deepEqual([...near.getLevels()].map((l) => l.getName()), ['a', 'b', 'c']);
});

test('addLevel inserts each level at its place by elevation, then elevation index, and fires its index (Review Focus 4)', () => {
  // HJ:636-661: a level without an elevation index takes 1 + the index of the last level at its elevation (0 if none), then goes
  // where Collections.binarySearch with LEVEL_ELEVATION_COMPARATOR (HJ:58-67) puts it; HJ:450-476: a change of the elevation or of the
  // elevation index of a level of the home sorts the levels again; printed by OpenJDK 21
  const home = new Home();
  const { lines, text, name, step } = homeEvents(home);
  const level = (levelName, elevation) => name(new Level(levelName, elevation, 12, 250), levelName);
  const [l0, l1, l2, l4] = [level('l0', 0), level('l1', 250), level('l2', 0), level('l4', 100)];
  step('add l0'); home.addLevel(l0);
  step('add l1'); home.addLevel(l1);
  step('add l2 (elevation 0)'); home.addLevel(l2);
  assert.equal(l2.getElevationIndex(), 1);
  step('add l4 (elevation 100)'); home.addLevel(l4);
  assert.equal(text(home.getLevels()), '[l0,l2,l4,l1]');
  l4.setElevation(300);
  assert.equal(text(home.getLevels()), '[l0,l2,l1,l4]');
  l0.setElevationIndex(5);
  assert.equal(text(home.getLevels()), '[l2,l0,l1,l4]');
  // a level given its elevation index keeps it (HJ:637), placed among the equal elevations by it
  const l5 = level('l5', 250);
  l5.setElevationIndex(0);
  step('add l5 (elevation 250, index 0)'); home.addLevel(l5);
  assert.deepEqual(lines, ['> add l0', 'levels ADD l0 0 home', '> add l1', 'levels ADD l1 1 home',
    '> add l2 (elevation 0)', 'levels ADD l2 1 home', '> add l4 (elevation 100)', 'levels ADD l4 2 home',
    '> add l5 (elevation 250, index 0)', 'levels ADD l5 2 home']);
  // getLevels is a copy (HJ:623-625); a deleted level is no longer followed (HJ:470-472)
  home.getLevels().pop();
  assert.equal(text(home.getLevels()), '[l2,l0,l5,l1,l4]');
  home.deleteLevel(l4);
  l4.setElevation(-100);
  assert.equal(text(home.getLevels()), '[l2,l0,l5,l1]');
});

test('deleteLevel deletes the items of the level, moves the selected level and drops the level from the print (Review Focus 4)', () => {
  // HJ:673-731: the furniture, rooms, walls, polylines, dimension lines and labels of the level, in that order (each deselected
  // first), then the selected level (the one before it, or after it for the first), the print (a new HomePrint without the level),
  // then the level and its event; printed by OpenJDK 21 (one item of each kind on the level)
  const home = new Home();
  const { lines, text, name, step } = homeEvents(home);
  const level = (levelName, elevation) => name(new Level(levelName, elevation, 12, 250), levelName);
  const [l0, l1, l2] = [level('l0', 0), level('l1', 250), level('l2', 0)];
  home.addLevel(l0); home.addLevel(l1); home.addLevel(l2);
  home.setSelectedLevel(l1);
  const a = name(piece('a'), 'a');
  const w = name(new Wall(0, 0, 100, 0, 10, 250), 'w');
  const r = name(room(), 'r');
  const p = name(polyline(), 'p');
  const d = name(new DimensionLine(0, 0, 1, 0, 5), 'd');
  const t = name(new Label('t', 0, 0), 't');
  home.addPieceOfFurniture(a); home.addWall(w); home.addRoom(r); home.addPolyline(p); home.addDimensionLine(d); home.addLabel(t);
  home.setSelectedLevel(l0);
  const z = name(piece('z'), 'z');
  home.addPieceOfFurniture(z);
  home.setSelectedLevel(l1);
  home.setSelectedItems(pageArray(page, [a, w, r, z]));
  const print = name(new HomePrint(HomePrint.PaperOrientation.PORTRAIT, 21, 29.7, 1, 1, 1, 1, true, true, pageArray(page, [l0, l1]), true,
    null, null, null), 'print');
  home.setPrint(print);
  lines.length = 0;
  step('delete l1'); home.deleteLevel(l1);
  assert.deepEqual(lines, ['> delete l1',
    'selection [a,w,r,z] -> [w,r,z]', 'furniture DELETE a 0 home',
    'selection [w,r,z] -> [w,z]', 'rooms DELETE r 0 home',
    'selection [w,z] -> [z]', 'walls DELETE w -1 home',
    'polylines DELETE p -1 home', 'dimensionLines DELETE d -1 home', 'labels DELETE t -1 home',
    'property SELECTED_LEVEL l1 -> l2', 'levels DELETE l1 2 home']);
  assert.deepEqual([text(home.getFurniture()), text(home.getLevels()), a.getLevel(), w.getLevel()], ['[z]', '[l0,l2]', null, null]);
  // HJ:714-725: a new print, its other values kept, the deleted level out of its printed levels
  const newPrint = home.getPrint();
  assert.notEqual(newPrint, print);
  assert.deepEqual([text(newPrint.getPrintedLevels()), newPrint.getPaperWidth(), newPrint.getPaperHeight(), newPrint.isView3DPrinted()],
    ['[l0]', 21, Math.fround(29.7), true]); // HP:78-83, :93: the float paper height, 29.7f (defect 402)
  // a print without the level is kept as it is (HJ:716)
  lines.length = 0;
  step('delete l1 again'); home.deleteLevel(l1);
  step('select l2, delete l2 (index > 0)'); home.setSelectedLevel(l2); home.deleteLevel(l2);
  assert.equal(home.getPrint(), newPrint);
  step('all levels selection true, delete l0 (the last)'); home.setAllLevelsSelection(true); home.deleteLevel(l0);
  assert.deepEqual(lines, ['> delete l1 again',
    '> select l2, delete l2 (index > 0)', 'property SELECTED_LEVEL l2 -> l0', 'levels DELETE l2 1 home',
    '> all levels selection true, delete l0 (the last)', 'property ALL_LEVELS_SELECTION false -> true',
    'selection [z] -> []', 'furniture DELETE z 0 home', 'property SELECTED_LEVEL l0 -> null',
    'property ALL_LEVELS_SELECTION true -> false', 'levels DELETE l0 0 home']);
  assert.deepEqual([text(home.getLevels()), home.getSelectedLevel(), home.isAllLevelsSelection()], ['[]', null, false]);
});

test('deleteLevel moves the selection to the next level when the first is deleted, and keeps it for another level', () => {
  // HJ:706-713: index 0 selects the level at index 1; an unselected level leaves the selection; HJ:714: a home without a print, or
  // with a print without printed levels, keeps it
  const home = new Home();
  const [first, second, third] = [0, 100, 200].map((elevation) => new Level('', elevation, 12, 250));
  home.addLevel(first); home.addLevel(second); home.addLevel(third);
  home.setSelectedLevel(first);
  home.deleteLevel(first);
  assert.equal(home.getSelectedLevel(), second);
  home.deleteLevel(third);
  assert.equal(home.getSelectedLevel(), second);
  const print = new HomePrint(HomePrint.PaperOrientation.PORTRAIT, 21, 29.7, 1, 1, 1, 1, true, true, null, true, null, null, null);
  home.setPrint(print);
  home.addLevel(third);
  home.deleteLevel(third);
  assert.equal(home.getPrint(), print);
});

test('a level of a home made by clone or by Home(Home) is followed by that home', () => {
  // HJ:1969-1979 and 184-189: addModelListeners after copyHomeData adds the elevation listener to each cloned level (HJ:461-463)
  const home = new Home();
  home.addLevel(new Level('low', 0, 12, 250));
  home.addLevel(new Level('high', 300, 12, 250));
  for (const copy of [home.clone(), new Home(home)]) {
    const [low, high] = plain(copy.getLevels());
    low.setElevation(500);
    assert.deepEqual(plain(copy.getLevels()), [high, low]);
    assert.deepEqual(plain(home.getLevels(), (level) => level.getName()).map((level) => level.getName()), ['low', 'high']);
  }
});

test('the selection: a copy given and returned, isItemSelected, and listeners told on a copy of their list', () => {
  // HJ:900-947: setSelectedItems keeps a copy and tells each listener of a copy of the list (a listener may remove itself);
  // isItemSelected is List.contains (HJ:925-927); removeSelectionListener removes the listener (HJ:908-910)
  const home = new Home();
  const wall = new Wall(0, 0, 1, 0, 1, 1);
  const items = pageArray(page, [wall]);
  const told = [];
  const first = { selectionChanged: (ev) => { told.push('first'); home.removeSelectionListener(first); } };
  const second = { selectionChanged: (ev) => told.push(['second', ev.getSource() === home]) };
  home.addSelectionListener(first);
  home.addSelectionListener(second);
  home.setSelectedItems(items);
  items.pop();
  home.getSelectedItems().pop();
  assert.deepEqual(plain(home.getSelectedItems()), [wall]);
  assert.equal(home.isItemSelected(wall), true);
  assert.equal(home.isItemSelected(new Wall(0, 0, 1, 0, 1, 1)), false);
  home.setSelectedItems(pageArray(page, []));
  assert.deepEqual(told, ['first', ['second', true], ['second', true]]);
  home.removeSelectionListener(second);
  home.setSelectedItems(pageArray(page, [wall]));
  assert.equal(told.length, 3);
});

test('the setters of the home fire their property only when the value changes', () => {
  // HJ:1429-1436 (name: by String.equals), HJ:1448-1494 (modified, recovered, repaired), HJ:1571-1578 (descending sort), HJ:1708-1715
  // (background image), HJ:1808-1815 (print), HJ:746-752 (selected level), HJ:1959-1961 (version, no event); printed by OpenJDK 21
  // for the name and the booleans, the others read from the lines cited
  const home = new Home();
  const { lines, name, step } = homeEvents(home);
  step('name House'); home.setName('House');
  step('name House again'); home.setName(['Hou', 'se'].join(''));
  step('name null'); home.setName(null);
  step('name null again'); home.setName(null);
  step('modified'); home.setModified(true); home.setModified(true);
  step('recovered'); home.setRecovered(true); home.setRecovered(true);
  step('repaired'); home.setRepaired(true); home.setRepaired(true);
  step('descending'); home.setFurnitureDescendingSorted(true); home.setFurnitureDescendingSorted(true);
  step('not modified'); home.setModified(false);
  const image = name(new page.BackgroundImage(null, 100, 0, 0, 100, 0, 0, 0), 'image');
  step('background image'); home.setBackgroundImage(image); home.setBackgroundImage(image);
  const print = name(new HomePrint(HomePrint.PaperOrientation.PORTRAIT, 21, 29.7, 1, 1, 1, 1, true, true, null, true, null, null, null),
    'print');
  step('print'); home.setPrint(print); home.setPrint(print);
  step('selected level null'); home.setSelectedLevel(null);
  step('version'); home.setVersion(5000);
  assert.deepEqual(lines, ['> name House', 'property NAME null -> House', '> name House again', '> name null',
    'property NAME House -> null', '> name null again', '> modified', 'property MODIFIED false -> true',
    '> recovered', 'property RECOVERED false -> true', '> repaired', 'property REPAIRED false -> true',
    '> descending', 'property FURNITURE_DESCENDING_SORTED false -> true', '> not modified', 'property MODIFIED true -> false',
    '> background image', 'property BACKGROUND_IMAGE null -> image', '> print', 'property PRINT null -> print',
    '> selected level null', '> version']);
  assert.deepEqual([home.getName(), home.isModified(), home.isRecovered(), home.isRepaired(), home.isFurnitureDescendingSorted(),
    home.getBackgroundImage(), home.getPrint(), home.getVersion()], [null, false, true, true, true, image, print, 5000]);
});

test('a new home holds Java\'s default cameras, environment, compass and furniture columns', () => {
  // HJ:159-177 then init(true), HJ:394-433: the top camera (HJ:412-413), the observer camera (HJ:415-416), no stored camera, the
  // environment and the compass with their ids (HJ:419, 424), the compass visible on a new home (HJ:427), the version (HJ:432) and
  // the five visible furniture columns (HJ:163-172); getCamera gives the top camera until one is set (HJ:1747-1753). The camera
  // angles are Java floats ((float)Math.PI), the core's too since defect 278 (pinned exactly by the test after this one)
  const home = new Home();
  const top = home.getTopCamera();
  const observer = home.getObserverCamera();
  const closeTo = (actual, expected) => assert.ok(Math.abs(actual - expected) <= 1E-5 * Math.abs(expected), `${actual} ~ ${expected}`);
  assert.equal(top.getId(), 'camera-homeTopCamera');
  assert.deepEqual([top.getX(), top.getY(), top.getZ()], [50, 1050, 1010]);
  closeTo(top.getYaw(), Math.fround(Math.PI));
  closeTo(top.getPitch(), Math.fround(Math.PI) / 4);
  closeTo(top.getFieldOfView(), Math.fround(Math.fround(Math.PI) * 63 / 180));
  assert.equal(observer instanceof ObserverCamera, true);
  assert.equal(observer.getId(), 'observerCamera-homeObserverCamera');
  assert.deepEqual([observer.getX(), observer.getY(), observer.getZ()], [50, 50, 170]);
  closeTo(observer.getYaw(), 7 * Math.fround(Math.PI) / 4);
  closeTo(observer.getPitch(), Math.fround(Math.PI) / 16);
  closeTo(observer.getFieldOfView(), Math.fround(Math.fround(Math.PI) * 63 / 180));
  assert.equal(home.getCamera(), top);
  assert.deepEqual(plain(home.getStoredCameras()), []);
  assert.equal(home.getEnvironment().getId(), 'environment-homeEnvironment');
  assert.equal(home.getEnvironment() instanceof HomeEnvironment, true);
  const compass = home.getCompass();
  assert.equal(compass instanceof Compass, true);
  assert.deepEqual([compass.getId(), compass.getX(), compass.getY(), compass.getDiameter(), compass.isVisible()],
    ['compass-homeCompass', -100, 50, 100, true]);
  assert.equal(home.getVersion(), Home.CURRENT_VERSION);
  assert.equal(Home.CURRENT_VERSION, 7400); // HJ:49
  assert.deepEqual(plain(home.getFurnitureVisiblePropertyNames()), ['NAME', 'WIDTH', 'DEPTH', 'HEIGHT', 'VISIBLE']);
  assert.deepEqual(plain(home.getFurnitureVisibleProperties()), ['NAME', 'WIDTH', 'DEPTH', 'HEIGHT', 'VISIBLE']);
  assert.deepEqual([home.getFurnitureSortedPropertyName(), home.getFurnitureSortedProperty(), home.getSelectedLevel(), home.getPrint(),
    home.getBackgroundImage(), home.getName(), home.isModified(), home.isRecovered(), home.isRepaired(), home.isBasePlanLocked(),
    home.isAllLevelsSelection(), home.isFurnitureDescendingSorted(), home.getLevels().length], [null, null, null, null, null, null,
    false, false, false, false, false, false, 0]);
  assert.deepEqual(plain(home.getFurnitureAdditionalProperties()), []);
  assert.equal(home.isEmpty(), true);
});

test('a new home\'s cameras hold Java\'s float angles (HJ:412-416, defect 278)', () => {
  // HJ:412-416: (float)Math.PI, (float)Math.PI / 4, (float)Math.PI * 63 / 180, 7 * (float)Math.PI / 4, (float)Math.PI / 16, each
  // operation of a float and an int a float. Printed by OpenJDK 21 (new Home()): top camera yaw 3.1415927, pitch 0.7853982, field of
  // view 1.0995575; observer camera yaw 5.4977875, pitch 0.19634955, field of view 1.0995575 (the doubles gave 1.0995574 and 5.497787)
  const home = new Home();
  const top = home.getTopCamera();
  const observer = home.getObserverCamera();
  assert.deepEqual([top.getYaw(), top.getPitch(), top.getFieldOfView()],
    [Math.fround(3.1415927), Math.fround(0.7853982), Math.fround(1.0995575)]);
  assert.deepEqual([observer.getYaw(), observer.getPitch(), observer.getFieldOfView()],
    [Math.fround(5.4977875), Math.fround(0.19634955), Math.fround(1.0995575)]);
});

test('Home(List, float), the private constructor the public ones delegate to, sets the furniture and the wall height', () => {
  // HJ:159-177 (private: Home(), Home(float) and Home(List) call it through this(...), HJ:139-157)
  const table = piece('Table');
  const home = new Home(pageArray(page, [table]), 280);
  assert.deepEqual(plain(home.getFurniture()), [table]);
  assert.equal(home.getWallHeight(), 280);
  assert.equal(home.getCompass().isVisible(), true);
});

test('the sorted and visible furniture properties of the home: names and SortableProperty values in step', () => {
  // HJ:1511-1527 (a name that is a SortableProperty sets it too), HJ:1548-1558 (a property sets its name), HJ:1598-1616 and
  // HJ:1640-1654 (the visible names and properties set together, a copy kept); printed by OpenJDK 21
  const home = new Home();
  const { lines, step } = homeEvents(home);
  step('sorted name WIDTH'); home.setFurnitureSortedPropertyName('WIDTH'); home.setFurnitureSortedPropertyName('WIDTH');
  assert.deepEqual([home.getFurnitureSortedPropertyName(), home.getFurnitureSortedProperty()], ['WIDTH', 'WIDTH']);
  step('sorted name null'); home.setFurnitureSortedPropertyName(null);
  assert.deepEqual([home.getFurnitureSortedPropertyName(), home.getFurnitureSortedProperty()], [null, null]);
  step('sorted property DEPTH'); home.setFurnitureSortedProperty('DEPTH'); home.setFurnitureSortedProperty('DEPTH');
  assert.deepEqual([home.getFurnitureSortedPropertyName(), home.getFurnitureSortedProperty()], ['DEPTH', 'DEPTH']);
  step('sorted property null'); home.setFurnitureSortedProperty(null);
  assert.deepEqual([home.getFurnitureSortedPropertyName(), home.getFurnitureSortedProperty()], [null, null]);
  const properties = pageArray(page, ['PRICE', 'LEVEL']);
  step('visible properties [PRICE, LEVEL]'); home.setFurnitureVisibleProperties(properties);
  home.setFurnitureVisibleProperties(pageArray(page, ['PRICE', 'LEVEL']));
  properties.pop();
  assert.deepEqual([plain(home.getFurnitureVisiblePropertyNames()), plain(home.getFurnitureVisibleProperties())],
    [['PRICE', 'LEVEL'], ['PRICE', 'LEVEL']]);
  const names = pageArray(page, ['NAME', 'PRICE']);
  step('visible names [NAME, PRICE]'); home.setFurnitureVisiblePropertyNames(names);
  home.setFurnitureVisiblePropertyNames(pageArray(page, ['NAME', 'PRICE']));
  names.pop();
  assert.deepEqual([plain(home.getFurnitureVisiblePropertyNames()), plain(home.getFurnitureVisibleProperties())],
    [['NAME', 'PRICE'], ['NAME', 'PRICE']]);
  assert.deepEqual(lines, ['> sorted name WIDTH', 'property FURNITURE_SORTED_PROPERTY null -> WIDTH',
    '> sorted name null', 'property FURNITURE_SORTED_PROPERTY WIDTH -> null',
    '> sorted property DEPTH', 'property FURNITURE_SORTED_PROPERTY null -> DEPTH',
    '> sorted property null', 'property FURNITURE_SORTED_PROPERTY DEPTH -> null',
    '> visible properties [PRICE, LEVEL]', 'property FURNITURE_VISIBLE_PROPERTIES [NAME,WIDTH,DEPTH,HEIGHT,VISIBLE] -> [PRICE,LEVEL]',
    '> visible names [NAME, PRICE]', 'property FURNITURE_VISIBLE_PROPERTIES [PRICE,LEVEL] -> [NAME,PRICE]']);
});

test('the furniture additional properties: a copy kept and returned, and the columns kept while they are additional properties', () => {
  // HJ:1660-1695: the visible names that are SortableProperty values stay, the others stay while an additional property equal
  // to an ObjectProperty of their name is in the list (ObjectProperty.equals: the name); the sorted name, a SortableProperty value
  // too, only while it is an additional property (HJ:1687-1690); then the event; printed by OpenJDK 21
  const home = new Home();
  home.setFurnitureVisiblePropertyNames(pageArray(page, ['NAME', 'PRICE']));
  home.setFurnitureSortedPropertyName('PRICE');
  const custom = new ObjectProperty('custom');
  const additional = pageArray(page, [custom]);
  home.setFurnitureAdditionalProperties(additional);
  additional.pop();
  home.getFurnitureAdditionalProperties().pop();
  assert.deepEqual(plain(home.getFurnitureAdditionalProperties()), [custom]);
  assert.deepEqual([plain(home.getFurnitureVisiblePropertyNames()), home.getFurnitureSortedPropertyName()], [['NAME', 'PRICE'], null]);
});

test('the properties of the home: set, read, removed with null, listed, and their events', () => {
  // HJ:1842-1898: a HashMap; setProperty fires the name (PropertyChangeSupport fires nothing for an equal value), a removal only when
  // there was a value; getNumericProperty gives a Long or a Double (HJ:1852-1865); visual properties another map (HJ:1823-1835);
  // printed by OpenJDK 21
  const home = new Home();
  const events = [];
  home.addPropertyChangeListener('size', (ev) => events.push([ev.getPropertyName(), ev.getOldValue(), ev.getNewValue()]));
  home.setProperty('size', '12');
  home.setProperty('size', '12');
  home.setProperty('ratio', '1.5');
  assert.deepEqual([home.getProperty('size'), home.getProperty('missing'), home.getNumericProperty('size'), home.getNumericProperty('ratio'),
    home.getNumericProperty('missing')], ['12', null, 12, 1.5, null]);
  assert.deepEqual(plain(home.getPropertyNames().toArray()).sort(), ['ratio', 'size']);
  home.setProperty('size', null);
  home.setProperty('size', null);
  assert.deepEqual(events, [['size', null, '12'], ['size', '12', null]]);
  assert.deepEqual(plain(home.getPropertyNames().toArray()), ['ratio']);
  home.setVisualProperty('x', 3);
  assert.deepEqual([home.getVisualProperty('x'), home.getVisualProperty('y')], [3, null]);
});

test('getHomeObjects lists the environment, compass, levels, walls, rooms, dimension lines, polylines, labels, furniture with the pieces of groups, then the cameras', () => {
  // HJ:1354-1375; printed by OpenJDK 21 for this home without the video camera path, which HJ:1373 adds last
  const home = new Home();
  const level = new Level('', 0, 12, 250);
  home.addLevel(level);
  home.addWall(new Wall(0, 0, 1, 0, 1, 1));
  home.addRoom(room());
  home.addDimensionLine(new DimensionLine(0, 0, 1, 0, 5));
  home.addPolyline(polyline());
  home.addLabel(new Label('t', 0, 0));
  home.addPieceOfFurniture(piece('a'));
  home.addPieceOfFurniture(new HomeFurnitureGroup(pageArray(page, [piece('p1'), piece('p2')]), 'g'));
  home.setStoredCameras(pageArray(page, [new Camera(1, 2, 3, 0, 0, 1)]));
  home.getEnvironment().setVideoCameraPath(pageArray(page, [new Camera(1, 2, 3, 0, 0, 1)]));
  assert.deepEqual(plain(home.getHomeObjects()).map((object) => object.constructor.__class.split('.').pop()),
    ['HomeEnvironment', 'Compass', 'Level', 'Wall', 'Room', 'DimensionLine', 'Polyline', 'Label', 'HomePieceOfFurniture',
      'HomeFurnitureGroup', 'HomePieceOfFurniture', 'HomePieceOfFurniture', 'Camera', 'ObserverCamera', 'Camera', 'Camera']);
});

test('isEmpty is false as soon as the home holds a piece, a wall, a room, a dimension line, a polyline or a label', () => {
  // HJ:1382-1389: levels, cameras and the compass do not count
  const items = [(home) => home.addPieceOfFurniture(piece('a')), (home) => home.addWall(new Wall(0, 0, 1, 0, 1, 1)),
    (home) => home.addRoom(room()), (home) => home.addDimensionLine(new DimensionLine(0, 0, 1, 0, 5)),
    (home) => home.addPolyline(polyline()), (home) => home.addLabel(new Label('t', 0, 0)),
    (home) => home.addLevel(new Level('', 0, 12, 250))];
  assert.deepEqual(items.map((add) => {
    const home = new Home();
    add(home);
    return home.isEmpty();
  }), [false, false, false, false, false, false, true]);
});

test('clone and Home(Home) copy every item, level and camera, the selection moved onto the copies', () => {
  // HJ:1969-1979 (clone: super.clone, then copyHomeData) and HJ:184-189 (Home(Home): copyHomeData only, so the sorted property name
  // stays null where clone keeps it); HJ:1984-2108 and 2116-2141; printed by OpenJDK 21: a home of two levels, a piece and a
  // group on the upper one, two joined walls, a room, a polyline, a dimension line and a label on the lower one, a grouped piece, a
  // wall, the label and the observer camera selected
  const home = new Home(300);
  const [low, high] = [new Level('l0', 0, 12, 250), new Level('l1', 250, 12, 250)];
  home.addLevel(low); home.addLevel(high);
  home.setSelectedLevel(high);
  const [a, p1, p2] = [piece('a'), piece('p1'), piece('p2')];
  const group = new HomeFurnitureGroup(pageArray(page, [p1, p2]), 'g');
  home.addPieceOfFurniture(a); home.addPieceOfFurniture(group);
  const [w1, w2] = [new Wall(0, 0, 100, 0, 10, 250), new Wall(100, 0, 100, 100, 10, 250)];
  home.addWall(w1); home.addWall(w2); w1.setWallAtEnd(w2); w2.setWallAtStart(w1);
  home.setSelectedLevel(low);
  home.addRoom(room()); home.addPolyline(polyline()); home.addDimensionLine(new DimensionLine(0, 0, 1, 0, 5));
  const label = new Label('t', 0, 0);
  home.addLabel(label);
  home.setSelectedLevel(high);
  home.setCamera(home.getObserverCamera());
  home.setSelectedItems(pageArray(page, [p2, w2, label, home.getObserverCamera()]));
  home.setStoredCameras(pageArray(page, [new Camera(1, 2, 3, 0, 0, 1)]));
  home.setPrint(new HomePrint(HomePrint.PaperOrientation.PORTRAIT, 21, 29.7, 1, 1, 1, 1, true, true, pageArray(page, [high]), true, null,
    null, null));
  home.setName('name'); home.setModified(true); home.setRecovered(true); home.setRepaired(true); home.setBasePlanLocked(true);
  home.setFurnitureDescendingSorted(true); home.setAllLevelsSelection(true); home.setVersion(6000);
  home.setFurnitureSortedPropertyName('NAME');
  home.setProperty('p', 'v'); home.setVisualProperty('vp', 3);
  home.getCompass().setVisible(false);
  for (const [copy, sortedName] of [[home.clone(), 'NAME'], [new Home(home), null]]) {
    const levels = plain(copy.getLevels());
    const index = (item) => levels.indexOf(item);
    assert.deepEqual([levels.length, levels[0] === low, index(copy.getSelectedLevel())], [2, false, 1]);
    const [copiedPiece, copiedGroup] = plain(copy.getFurniture());
    assert.deepEqual([copiedPiece === a, index(copiedPiece.getLevel()), index(copiedGroup.getLevel()),
      index(copiedGroup.getFurniture()[0].getLevel())], [false, 1, 1, 1]);
    const walls = plain(copy.getWalls());
    assert.deepEqual([walls[0] === w1, walls[0].getWallAtEnd() === walls[1], walls[1].getWallAtStart() === walls[0], index(walls[0].getLevel())],
      [false, true, true, 1]);
    assert.deepEqual([copy.getRooms()[0], copy.getPolylines()[0], copy.getDimensionLines()[0], copy.getLabels()[0]]
      .map((item) => index(item.getLevel())), [0, 0, 0, 0]);
    // the selection in the order Java rebuilds it: the furniture (with grouped pieces), rooms, dimension lines, polylines, labels,
    // walls, then the observer camera
    assert.deepEqual(plain(copy.getSelectedItems()), [copiedGroup.getFurniture()[1], copy.getLabels()[0], walls[1], copy.getObserverCamera()]);
    assert.deepEqual([copy.getCamera() === copy.getObserverCamera(), copy.getObserverCamera() === home.getObserverCamera(),
      copy.getTopCamera() === home.getTopCamera(), copy.getStoredCameras().length, copy.getStoredCameras()[0] === home.getStoredCameras()[0]],
      [true, false, false, 1, false]);
    assert.deepEqual([copy.getPrint() === home.getPrint(), index(copy.getPrint().getPrintedLevels()[0])], [false, 1]);
    assert.deepEqual([copy.getEnvironment() === home.getEnvironment(), copy.getCompass() === home.getCompass(), copy.getCompass().isVisible()],
      [false, false, false]);
    assert.deepEqual([copy.getName(), copy.isModified(), copy.isRecovered(), copy.isRepaired(), copy.isBasePlanLocked(),
      copy.isFurnitureDescendingSorted(), copy.isAllLevelsSelection(), copy.getVersion(), copy.getFurnitureSortedPropertyName(),
      copy.getFurnitureSortedProperty(), copy.getWallHeight(), copy.getProperty('p'), copy.getVisualProperty('vp'),
      plain(copy.getFurnitureVisiblePropertyNames())],
      ['name', true, true, true, true, true, true, 6000, sortedName, 'NAME', 300, 'v', 3, ['NAME', 'WIDTH', 'DEPTH', 'HEIGHT', 'VISIBLE']]);
    // the maps and lists are the copy's own (HJ:2102-2107)
    copy.setProperty('p', 'w');
    copy.setVisualProperty('vp', 4);
    assert.deepEqual([home.getProperty('p'), home.getVisualProperty('vp')], ['v', 3]);
  }
});

test('a clone shares a print without printed levels, selects a group selected whole and the selected pieces of another group', () => {
  // HJ:2068-2083 (a print without printed levels is the same object), HJ:2087-2094 (the top camera when the camera is not the
  // observer), HJ:2120-2138 (a selected group, then the selected pieces of an unselected group by their index in getAllFurniture);
  // printed by OpenJDK 21
  const plainHome = new Home();
  const print = new HomePrint(HomePrint.PaperOrientation.PORTRAIT, 21, 29.7, 1, 1, 1, 1, true, true, null, true, null, null, null);
  plainHome.setPrint(print);
  plainHome.addWall(new Wall(0, 0, 1, 0, 1, 1));
  plainHome.setSelectedItems(plainHome.getWalls());
  const plainClone = plainHome.clone();
  assert.deepEqual([plainClone.getPrint() === print, plainClone.getSelectedItems()[0] === plainClone.getWalls()[0],
    plainClone.getCamera() === plainClone.getTopCamera()], [true, true, true]);
  const home = new Home();
  const [q1, q2, q3, q4] = ['q1', 'q2', 'q3', 'q4'].map(piece);
  const selectedGroup = new HomeFurnitureGroup(pageArray(page, [q1, q2]), 'gs');
  const otherGroup = new HomeFurnitureGroup(pageArray(page, [q3, q4]), 'gu');
  home.addPieceOfFurniture(selectedGroup); home.addPieceOfFurniture(otherGroup);
  home.setSelectedItems(pageArray(page, [q1, selectedGroup, q4, q3]));
  const clone = home.clone();
  const [clonedSelected, clonedOther] = plain(clone.getFurniture());
  assert.deepEqual(plain(clone.getSelectedItems()), [clonedSelected, clonedOther.getFurniture()[0], clonedOther.getFurniture()[1]]);
  // the clone is a Home of its own: no listener of the original, its own lists
  assert.equal(clone instanceof Home, true);
  clone.addPieceOfFurniture(piece('new'));
  assert.equal(home.getFurniture().length, 2);
});

test('duplicate copies walls with their joins and every other item with a new id, and getSubList keeps the instances of a class', () => {
  // HJ:2148-2163 (Wall.duplicate keeps the joins among the duplicated walls), HJ:2169-2230; printed by OpenJDK 21
  const home = new Home();
  const [w1, w2] = [new Wall(0, 0, 100, 0, 10, 250), new Wall(100, 0, 100, 100, 10, 250)];
  w1.setWallAtEnd(w2); w2.setWallAtStart(w1);
  const a = piece('a');
  const label = new Label('t', 0, 0);
  const items = pageArray(page, [w1, a, home.getCompass(), w2, label]);
  const copies = plain(Home.duplicate(items));
  assert.deepEqual(copies.map((item, i) => [item.constructor.__class.split('.').pop(), item === items[i]]),
    [['Wall', false], ['HomePieceOfFurniture', false], ['Compass', false], ['Wall', false], ['Label', false]]);
  assert.equal(copies[0].getWallAtEnd(), copies[3]);
  assert.notEqual(copies[1].getId(), a.getId());
  const r = room();
  const p = polyline();
  const d = new DimensionLine(0, 0, 1, 0, 5);
  const others = pageArray(page, [r, p, d]);
  assert.deepEqual([plain(Home.getFurnitureSubList(items)), plain(Home.getWallsSubList(items)), plain(Home.getLabelsSubList(items)),
    plain(Home.getRoomsSubList(others)), plain(Home.getPolylinesSubList(others)), plain(Home.getDimensionLinesSubList(others))],
    [[a], [w1, w2], [label], [r], [p], [d]]);
  // a class (instanceof) or, in the JS edition, an interface named as Java names it
  const group = new HomeFurnitureGroup(pageArray(page, [piece('g')]), 'g');
  assert.deepEqual(plain(Home.getSubList(pageArray(page, [group, a]), HomeFurnitureGroup)), [group]);
  assert.deepEqual(plain(Home.getSubList(items, 'com.eteks.sweethome3d.model.Elevatable')), [w1, a, w2, label]);
});

test('Home.LEVEL_ELEVATION_COMPARATOR compares the elevations, then the elevation indices', () => {
  // HJ:58-67, through the order addLevel gives: a lower level first, equal elevations by elevation index
  const home = new Home();
  const levels = [[100, 0], [0, 1], [0, 0], [-50, 3]].map(([elevation, index]) => {
    const level = new Level(`${elevation}/${index}`, elevation, 12, 250);
    level.setElevationIndex(index);
    return level;
  });
  levels.forEach((level) => home.addLevel(level));
  assert.deepEqual(plain(home.getLevels()).map((level) => level.getName()), ['-50/3', '0/0', '0/1', '100/0']);
});

const PageTypeError = vm.runInContext('TypeError', page); // the page's TypeError (its own realm): Java's NullPointerException

test('a null item, list or group throws Java\'s NullPointerException, the lists changed as far as Java changes them', () => {
  // printed by OpenJDK 21: addPieceOfFurniture calls setLevel before the add (HJ:819-820), so the furniture is unchanged; addRoom,
  // addPolyline, addWall, addDimensionLine and addLabel add the null item, then call its setLevel (HJ:1010-1011, 1157-1158,
  // 1070-1071, 1219-1220, 1281-1282); addLevel reads its elevation index first (HJ:637); a null list is copied (HJ:1602, 1644, 1672,
  // 936); a null group's addPieceOfFurniture (HJ:835); deleteLevel and deleteRoom of null find nothing (HJ:674-675, 1026-1027)
  const home = new Home();
  for (const add of [() => home.addPieceOfFurniture(null), () => home.addPieceOfFurniture(null, 0), () => home.addRoom(null),
    () => home.addPolyline(null), () => home.addWall(null), () => home.addDimensionLine(null), () => home.addLabel(null),
    () => home.addLevel(null)]) {
    assert.throws(add, PageTypeError);
  }
  assert.deepEqual([plain(home.getFurniture()), plain(home.getRooms()), plain(home.getPolylines()), plain(home.getWalls()),
    plain(home.getDimensionLines()), plain(home.getLabels()), plain(home.getLevels())], [[], [null], [null], [null], [null], [null], []]);
  const other = new Home();
  assert.throws(() => other.setFurnitureVisiblePropertyNames(null), PageTypeError);
  assert.throws(() => other.setFurnitureVisibleProperties(null), PageTypeError);
  assert.throws(() => other.setFurnitureAdditionalProperties(null), PageTypeError);
  assert.throws(() => other.setSelectedItems(null), PageTypeError);
  assert.throws(() => other.addPieceOfFurnitureToGroup(piece('p'), null, 0), PageTypeError);
  assert.deepEqual([plain(other.getFurnitureVisiblePropertyNames()), plain(other.getFurnitureAdditionalProperties()),
    plain(other.getSelectedItems())], [['NAME', 'WIDTH', 'DEPTH', 'HEIGHT', 'VISIBLE'], [], []]);
  other.deleteLevel(null);
  other.deleteRoom(null);
});

test('setStoredCameras(null) empties the stored cameras, then throws Java\'s NullPointerException before its event', () => {
  // HJ:1761-1771: List.equals(null) is false, the stored cameras become the empty list, then Collections.unmodifiableList(null)
  // throws; printed by OpenJDK 21 (the stored cameras empty after it)
  const home = new Home();
  const events = [];
  home.addPropertyChangeListener('STORED_CAMERAS', (ev) => events.push(ev));
  home.setStoredCameras(pageArray(page, [new Camera(0, 0, 0, 0, 0, 1)]));
  assert.throws(() => home.setStoredCameras(null), PageTypeError);
  assert.deepEqual([plain(home.getStoredCameras()), events.length], [[], 1]);
});

test('the visible furniture names and properties, and the additional properties, are compared as Java\'s List.equals compares them', () => {
  // HJ:1599-1600, 1641-1642, 1669-1670: no event for an equal list (String.equals, enum identity, ObjectProperty.equals), one for a
  // list of another length or with another element
  const home = new Home();
  const events = [];
  for (const property of ['FURNITURE_VISIBLE_PROPERTIES', 'FURNITURE_ADDITIONAL_PROPERTIES']) {
    home.addPropertyChangeListener(property, (ev) => events.push(ev.getPropertyName()));
  }
  home.setFurnitureVisiblePropertyNames(pageArray(page, ['NAME', 'WIDTH', 'DEPTH', 'HEIGHT', 'VISIBLE']));
  home.setFurnitureVisibleProperties(pageArray(page, ['NAME', 'WIDTH', 'DEPTH', 'HEIGHT', 'VISIBLE']));
  assert.equal(events.length, 0);
  home.setFurnitureVisiblePropertyNames(pageArray(page, ['NAME', 'WIDTH', 'DEPTH', 'HEIGHT']));
  home.setFurnitureVisibleProperties(pageArray(page, ['NAME', 'WIDTH', 'DEPTH', 'X']));
  home.setFurnitureVisibleProperties(pageArray(page, ['NAME', 'WIDTH', 'DEPTH', 'X', 'Y']));
  home.setFurnitureAdditionalProperties(pageArray(page, [new ObjectProperty('a')]));
  home.setFurnitureAdditionalProperties(pageArray(page, [new ObjectProperty('a'), new ObjectProperty('b')]));
  home.setFurnitureAdditionalProperties(pageArray(page, [new ObjectProperty('a'), new ObjectProperty('c')]));
  assert.deepEqual(events, ['FURNITURE_VISIBLE_PROPERTIES', 'FURNITURE_VISIBLE_PROPERTIES', 'FURNITURE_VISIBLE_PROPERTIES',
    'FURNITURE_ADDITIONAL_PROPERTIES', 'FURNITURE_ADDITIONAL_PROPERTIES', 'FURNITURE_ADDITIONAL_PROPERTIES']);
  assert.deepEqual(plain(home.getFurnitureVisiblePropertyNames()), ['NAME', 'WIDTH', 'DEPTH', 'X', 'Y']);
});

test('duplicate clones a selectable item that is no home object, as Java calls its clone method', () => {
  // HJ:2158-2160: an item neither a wall nor a home object (a Selectable of the page, Selectable.java:56 declares clone)
  const copy = new Label('copy', 0, 0);
  const item = { clone: () => copy };
  assert.deepEqual(plain(Home.duplicate(pageArray(page, [item]))), [copy]);
});

test('a collection listener given as an object is told of each event through its collectionChanged method', () => {
  // HJ:606-608, 777-779, 967-969, 1040-1042, 1110-1112, 1188-1190, 1250-1252: Java's CollectionListener, as page code may pass it
  // (CollectionListener.ts: a listener object); CollectionChangeSupport.java calls collectionChanged
  const home = new Home();
  const events = [];
  const listener = { collectionChanged: (ev) => events.push(ev.getItem()) };
  home.addLevelsListener(listener);
  home.addFurnitureListener(listener);
  home.addRoomsListener(listener);
  home.addWallsListener(listener);
  home.addPolylinesListener(listener);
  home.addDimensionLinesListener(listener);
  home.addLabelsListener(listener);
  const items = [new Level('', 0, 12, 250), piece('a'), room(), new Wall(0, 0, 1, 0, 1, 1), polyline(),
    new DimensionLine(0, 0, 1, 0, 5), new Label('t', 0, 0)];
  home.addLevel(items[0]); home.addPieceOfFurniture(items[1]); home.addRoom(items[2]); home.addWall(items[3]);
  home.addPolyline(items[4]); home.addDimensionLine(items[5]); home.addLabel(items[6]);
  assert.deepEqual(events, items);
});

test('deleteLevel deletes every item of the level, two of each kind, as Java iterates the lists it read first (defect 179)', () => {
  // HJ:673-705: each loop iterates the list the home held when it started (a for-each on the old list: each deletion replaces the
  // home's list by a copy, HJ:864, 1030, 1099, 1178, 1240, 1301), so every item of the level is deleted; printed by OpenJDK 21
  const home = new Home();
  const { lines, text, name, step } = homeEvents(home);
  const [l0, l1] = [name(new Level('l0', 0, 12, 250), 'l0'), name(new Level('l1', 250, 12, 250), 'l1')];
  home.addLevel(l0); home.addLevel(l1);
  home.setSelectedLevel(l1);
  const [a, b, c] = ['a', 'b', 'c'].map((pieceName) => name(piece(pieceName), pieceName));
  home.addPieceOfFurniture(a); home.addPieceOfFurniture(b); home.addPieceOfFurniture(c);
  const [w1, w2] = [name(new Wall(0, 0, 100, 0, 10, 250), 'w1'), name(new Wall(100, 0, 100, 100, 10, 250), 'w2')];
  home.addWall(w1); home.addWall(w2);
  const [r1, r2] = [name(room(), 'r1'), name(room(), 'r2')];
  home.addRoom(r1); home.addRoom(r2);
  home.addPolyline(name(polyline(), 'p1')); home.addPolyline(name(polyline(), 'p2'));
  home.addDimensionLine(name(new DimensionLine(0, 0, 1, 0, 5), 'd1')); home.addDimensionLine(name(new DimensionLine(0, 0, 1, 0, 5), 'd2'));
  home.addLabel(name(new Label('t1', 0, 0), 't1')); home.addLabel(name(new Label('t2', 0, 0), 't2'));
  home.setSelectedLevel(l0);
  const z = name(piece('z'), 'z');
  home.addPieceOfFurniture(z);
  home.setSelectedItems(pageArray(page, [b, w2, r1, z]));
  lines.length = 0;
  step('delete l1'); home.deleteLevel(l1);
  assert.deepEqual(lines, ['> delete l1',
    'furniture DELETE a 0 home', 'selection [b,w2,r1,z] -> [w2,r1,z]', 'furniture DELETE b 0 home', 'furniture DELETE c 0 home',
    'selection [w2,r1,z] -> [w2,z]', 'rooms DELETE r1 0 home', 'rooms DELETE r2 0 home',
    'walls DELETE w1 -1 home', 'selection [w2,z] -> [z]', 'walls DELETE w2 -1 home',
    'polylines DELETE p1 -1 home', 'polylines DELETE p2 -1 home', 'dimensionLines DELETE d1 -1 home', 'dimensionLines DELETE d2 -1 home',
    'labels DELETE t1 -1 home', 'labels DELETE t2 -1 home', 'levels DELETE l1 1 home']);
  assert.deepEqual([text(home.getFurniture()), text(home.getWalls()), text(home.getRooms()), text(home.getPolylines()),
    text(home.getDimensionLines()), text(home.getLabels()), text(home.getSelectedItems())], ['[z]', '[]', '[]', '[]', '[]', '[]', '[z]']);
});

test('levels are ordered by Float.compare of their elevations: -0 before 0, NaN after every other elevation (defect 180)', () => {
  // HJ:58-67: Float.compare(level1.getElevation(), level2.getElevation()), then the elevation indices; used by addLevel's
  // Collections.binarySearch (HJ:652) and by the sort after an elevation change (HJ:457); addLevel's elevation index compares the
  // elevations with == (HJ:641: -0 == 0, NaN equal to nothing); printed by OpenJDK 21
  const home = new Home();
  const { lines, text, name, step } = homeEvents(home);
  const level = (levelName, elevation) => name(new Level(levelName, elevation, 12, 250), levelName);
  const [l0, l1, l2, l3, ln] = [level('l0', 0), level('l1', 250), level('l2', 0), level('l3', -0), level('ln', NaN)];
  step('add l0'); home.addLevel(l0);
  step('add l1'); home.addLevel(l1);
  step('add l2 (elevation 0)'); home.addLevel(l2);
  step('add l3 (elevation -0)'); home.addLevel(l3);
  assert.deepEqual([l3.getElevationIndex(), text(home.getLevels())], [2, '[l3,l0,l2,l1]']);
  step('add ln (elevation NaN)'); home.addLevel(ln);
  assert.deepEqual([ln.getElevationIndex(), text(home.getLevels())], [0, '[l3,l0,l2,l1,ln]']);
  l1.setElevation(-0);
  assert.equal(text(home.getLevels()), '[l1,l3,l0,l2,ln]');
  l0.setElevation(NaN);
  assert.equal(text(home.getLevels()), '[l1,l3,l2,l0,ln]');
  assert.deepEqual(lines, ['> add l0', 'levels ADD l0 0 home', '> add l1', 'levels ADD l1 1 home', '> add l2 (elevation 0)',
    'levels ADD l2 1 home', '> add l3 (elevation -0)', 'levels ADD l3 0 home', '> add ln (elevation NaN)', 'levels ADD ln 4 home']);
});

/** Asserts that `call` throws the bridge IndexOutOfBoundsException with OpenJDK 21's message of ArrayList.add(int, E) (rangeCheckForAdd). */
function assertAddOutOfBounds(call, index, size) {
  assert.throws(call, (e) => e instanceof page.IndexOutOfBoundsException && e.__classes[1] === 'java.lang.IndexOutOfBoundsException'
    && e.message === `Index: ${index}, Size: ${size}`);
}

test('addPieceOfFurniture(piece, index) out of the furniture throws Java\'s IndexOutOfBoundsException after setting the level (defect 181)', () => {
  // HJ:816-822: the level set (HJ:819), then ArrayList.add(index, piece) checks the index (HJ:820): no piece added, no event;
  // printed by OpenJDK 21: "Index: 5, Size: 2" and "Index: -1, Size: 2", the furniture unchanged, the piece on the selected level
  const home = new Home();
  const level = new Level('L', 0, 12, 250);
  home.addLevel(level);
  home.setSelectedLevel(level);
  const [b, c, y] = [piece('b'), piece('c'), piece('y')];
  home.addPieceOfFurniture(b); home.addPieceOfFurniture(c);
  const { events, listener } = recorder();
  home.addFurnitureListener(listener);
  assertAddOutOfBounds(() => home.addPieceOfFurniture(y, 5), 5, 2);
  assertAddOutOfBounds(() => home.addPieceOfFurniture(y, -1), -1, 2);
  assert.deepEqual([plain(home.getFurniture()), y.getLevel(), events.length], [[b, c], level, 0]);
  home.addPieceOfFurniture(y, 2); // the size itself is a place (rangeCheckForAdd)
  assert.deepEqual(plain(home.getFurniture()), [b, c, y]);
});

test('addRoom(room, index) out of the rooms throws Java\'s IndexOutOfBoundsException before setting the level (defect 182)', () => {
  // HJ:1007-1013: ArrayList.add(index, room) (HJ:1010) checks the index before setLevel (HJ:1011): no room added, its level unchanged,
  // no event; printed by OpenJDK 21: "Index: 9, Size: 2", the rooms unchanged
  const home = new Home();
  const level = new Level('L', 0, 12, 250);
  home.addLevel(level);
  home.setSelectedLevel(level);
  const [r1, r2, r3] = [room(), room(), room()];
  home.addRoom(r1); home.addRoom(r2);
  const { events, listener } = recorder();
  home.addRoomsListener(listener);
  assertAddOutOfBounds(() => home.addRoom(r3, 9), 9, 2);
  assertAddOutOfBounds(() => home.addRoom(r3, -1), -1, 2);
  assert.deepEqual([plain(home.getRooms()), r3.getLevel(), events.length], [[r1, r2], null, 0]);
});

test('addPolyline(polyline, index) out of the polylines throws Java\'s IndexOutOfBoundsException before setting the level (defect 183)', () => {
  // HJ:1154-1160: ArrayList.add(index, polyline) (HJ:1157) checks the index before setLevel (HJ:1158); printed by OpenJDK 21:
  // "Index: -1, Size: 2", the polylines unchanged
  const home = new Home();
  const level = new Level('L', 0, 12, 250);
  home.addLevel(level);
  home.setSelectedLevel(level);
  const [l1, l2, l3] = [polyline(), polyline(), polyline()];
  home.addPolyline(l1); home.addPolyline(l2);
  const { events, listener } = recorder();
  home.addPolylinesListener(listener);
  assertAddOutOfBounds(() => home.addPolyline(l3, -1), -1, 2);
  assertAddOutOfBounds(() => home.addPolyline(l3, 3), 3, 2);
  assert.deepEqual([plain(home.getPolylines()), l3.getLevel(), events.length], [[l1, l2], null, 0]);
});

test('deleteWall(null) throws Java\'s NullPointerException when the home holds a wall (defect 184)', () => {
  // HJ:1084-1094: deselectItem(null), then wall.equals(...) on the first wall of the home; printed by OpenJDK 21:
  // 'Cannot invoke "Object.equals(Object)" because "<parameter1>" is null' (the parameter named, as defect 53's message), nothing
  // changed. A home without walls never reaches equals
  const home = new Home();
  home.deleteWall(null);
  const [first, second] = [new Wall(0, 0, 100, 0, 10, 250), new Wall(100, 0, 100, 100, 10, 250)];
  home.addWall(first); home.addWall(second);
  assert.throws(() => home.deleteWall(null), (e) => e instanceof PageTypeError
    && e.message === 'Cannot invoke "Object.equals(Object)" because "wall" is null');
  assert.deepEqual(plain(home.getWalls()), [first, second]);
});

/**
 * For each collection of a home: [its name, its add and remove listener methods, a function adding an item, the defect, the Java lines
 * of the removal]. Each removal hands the listener to CollectionChangeSupport.removeCollectionListener, which removes its first
 * occurrence (CollectionChangeSupport.java: remove(listener)), a listener object as Java's CollectionListener is.
 */
const COLLECTIONS = [
  ['levels', 'addLevelsListener', 'removeLevelsListener', (home) => home.addLevel(new Level('', 0, 12, 250)), 185, 'HJ:615-617'],
  ['furniture', 'addFurnitureListener', 'removeFurnitureListener', (home) => home.addPieceOfFurniture(piece('a')), 186, 'HJ:785-787'],
  ['rooms', 'addRoomsListener', 'removeRoomsListener', (home) => home.addRoom(room()), 187, 'HJ:975-977'],
  ['walls', 'addWallsListener', 'removeWallsListener', (home) => home.addWall(new Wall(0, 0, 1, 0, 1, 1)), 188, 'HJ:1048-1050'],
  ['polylines', 'addPolylinesListener', 'removePolylinesListener', (home) => home.addPolyline(polyline()), 189, 'HJ:1119-1121'],
  ['dimension lines', 'addDimensionLinesListener', 'removeDimensionLinesListener',
    (home) => home.addDimensionLine(new DimensionLine(0, 0, 1, 0, 5)), 190, 'HJ:1196-1198'],
  ['labels', 'addLabelsListener', 'removeLabelsListener', (home) => home.addLabel(new Label('t', 0, 0)), 191, 'HJ:1258-1260']];

for (const [collection, add, remove, addItem, defect] of COLLECTIONS) {
  test(`${remove} removes a listener object added by ${add} (defect ${defect})`, () => {
    // the removal's Java lines are the table's; a listener object added twice is told once after one removal, one never added is ignored
    const home = new Home();
    const events = [];
    const listener = { collectionChanged: (ev) => events.push(ev.getType()) };
    home[add](listener);
    home[add](listener);
    home[remove]({ collectionChanged: () => events.push('never added') });
    home[remove](listener);
    addItem(home);
    assert.equal(events.length, 1, `the ${collection} listener added twice, removed once`);
    home[remove](listener);
    addItem(home);
    assert.equal(events.length, 1, `the ${collection} listener removed`);
  });
}

test('setFurnitureSortedPropertyName with a name that is no SortableProperty sets no sorted property (defect 192)', () => {
  // HJ:1516-1522: HomePieceOfFurniture.SortableProperty.valueOf throws IllegalArgumentException for "custom", and the sorted property
  // becomes null; printed by OpenJDK 21: "custom" and null, then "WIDTH" and WIDTH
  const home = new Home();
  home.setFurnitureSortedPropertyName('WIDTH');
  home.setFurnitureSortedPropertyName('custom');
  assert.deepEqual([home.getFurnitureSortedPropertyName(), home.getFurnitureSortedProperty()], ['custom', null]);
  home.setFurnitureSortedPropertyName('WIDTH');
  assert.deepEqual([home.getFurnitureSortedPropertyName(), home.getFurnitureSortedProperty()], ['WIDTH', 'WIDTH']);
});

test('setFurnitureVisiblePropertyNames keeps as visible properties only the names that are SortableProperty values (defect 193)', () => {
  // HJ:1603-1610: the names valueOf refuses are ignored; printed by OpenJDK 21: [NAME, custom, other, PRICE] gives the properties
  // [NAME, PRICE]; "visible" (another case) is no SortableProperty either
  const home = new Home();
  home.setFurnitureVisiblePropertyNames(pageArray(page, ['NAME', 'custom', 'other', 'PRICE']));
  assert.deepEqual([plain(home.getFurnitureVisiblePropertyNames()), plain(home.getFurnitureVisibleProperties())],
    [['NAME', 'custom', 'other', 'PRICE'], ['NAME', 'PRICE']]);
  home.setFurnitureVisiblePropertyNames(pageArray(page, ['NAME', 'WIDTH', 'DEPTH', 'HEIGHT', 'visible']));
  assert.deepEqual(plain(home.getFurnitureVisibleProperties()), ['NAME', 'WIDTH', 'DEPTH', 'HEIGHT']);
  // a null name: valueOf throws its NullPointerException ("Name is null", Enum.valueOf), which the catch of IllegalArgumentException
  // lets through, after the names were copied and the properties before it made (HJ:1602-1606); printed by OpenJDK 21: the names
  // [NAME, null, custom], the properties [NAME], no event; then setFurnitureAdditionalProperties reads the null name the same way
  // (HJ:1675-1677), after it kept the list it was given
  const events = [];
  home.addPropertyChangeListener('FURNITURE_VISIBLE_PROPERTIES', (ev) => events.push(ev));
  const nameIsNull = (e) => e instanceof PageTypeError && e.message === 'Name is null';
  assert.throws(() => home.setFurnitureVisiblePropertyNames(pageArray(page, ['NAME', null, 'custom'])), nameIsNull);
  assert.deepEqual([plain(home.getFurnitureVisiblePropertyNames()), plain(home.getFurnitureVisibleProperties()), events.length],
    [['NAME', null, 'custom'], ['NAME'], 0]);
  assert.throws(() => home.setFurnitureAdditionalProperties(pageArray(page, [new ObjectProperty('custom')])), nameIsNull);
  assert.deepEqual([plain(home.getFurnitureVisiblePropertyNames()), home.getFurnitureAdditionalProperties().length], [['NAME', null, 'custom'], 1]);
});

test('setFurnitureAdditionalProperties removes the visible columns that are neither SortableProperty values nor additional properties (defect 194)', () => {
  // HJ:1674-1685: from the end, a name valueOf refuses stays only if an equal ObjectProperty is additional; printed by OpenJDK 21
  // (the events in order: the visible names, the sorted name, the additional properties)
  const home = new Home();
  const events = [];
  for (const property of ['FURNITURE_VISIBLE_PROPERTIES', 'FURNITURE_SORTED_PROPERTY', 'FURNITURE_ADDITIONAL_PROPERTIES']) {
    home.addPropertyChangeListener(property, (ev) => events.push([ev.getPropertyName(), plain(ev.getOldValue()), plain(ev.getNewValue())]));
  }
  home.setFurnitureVisiblePropertyNames(pageArray(page, ['NAME', 'custom', 'other', 'PRICE']));
  home.setFurnitureSortedPropertyName('other');
  events.length = 0;
  const custom = new ObjectProperty('custom');
  const extra = new ObjectProperty('extra');
  home.setFurnitureAdditionalProperties(pageArray(page, [custom, extra]));
  assert.deepEqual(events, [['FURNITURE_VISIBLE_PROPERTIES', ['NAME', 'custom', 'other', 'PRICE'], ['NAME', 'custom', 'PRICE']],
    ['FURNITURE_SORTED_PROPERTY', 'other', null], ['FURNITURE_ADDITIONAL_PROPERTIES', [], [custom, extra]]]);
  events.length = 0;
  home.setFurnitureAdditionalProperties(pageArray(page, []));
  assert.deepEqual(events, [['FURNITURE_VISIBLE_PROPERTIES', ['NAME', 'custom', 'PRICE'], ['NAME', 'PRICE']],
    ['FURNITURE_ADDITIONAL_PROPERTIES', [custom, extra], []]]);
});

test('setFurnitureAdditionalProperties keeps the sorted name of an additional property equal to one of the list (defect 195)', () => {
  // HJ:1687-1690: List.contains compares with ObjectProperty.equals (the name), so a new ObjectProperty("custom") is in the list;
  // printed by OpenJDK 21: the sorted name stays "custom", only the additional properties fire
  const home = new Home();
  home.setFurnitureVisiblePropertyNames(pageArray(page, ['NAME', 'custom']));
  home.setFurnitureSortedPropertyName('custom');
  const events = [];
  for (const property of ['FURNITURE_VISIBLE_PROPERTIES', 'FURNITURE_SORTED_PROPERTY', 'FURNITURE_ADDITIONAL_PROPERTIES']) {
    home.addPropertyChangeListener(property, (ev) => events.push(ev.getPropertyName()));
  }
  home.setFurnitureAdditionalProperties(pageArray(page, [new ObjectProperty('custom')]));
  assert.deepEqual([events, home.getFurnitureSortedPropertyName(), plain(home.getFurnitureVisiblePropertyNames())],
    [['FURNITURE_ADDITIONAL_PROPERTIES'], 'custom', ['NAME', 'custom']]);
  home.setFurnitureAdditionalProperties(pageArray(page, []));
  assert.deepEqual([events, home.getFurnitureSortedPropertyName()], [['FURNITURE_ADDITIONAL_PROPERTIES', 'FURNITURE_VISIBLE_PROPERTIES',
    'FURNITURE_SORTED_PROPERTY', 'FURNITURE_ADDITIONAL_PROPERTIES'], null]);
});

test('setFurnitureVisibleProperties with a null property throws Java\'s NullPointerException, the lists as far as Java made them (defect 196)', () => {
  // HJ:1644-1648: the properties copied, then the names made one by one: SortableProperty.name() on null throws; printed by OpenJDK
  // 21 (Home.java compiled with -g, which names the source local): 'Cannot invoke
  // "com.eteks.sweethome3d.model.HomePieceOfFurniture$SortableProperty.name()" because "property" is null', the names [WIDTH], the
  // properties [WIDTH, null], no event
  const home = new Home();
  const events = [];
  home.addPropertyChangeListener('FURNITURE_VISIBLE_PROPERTIES', (ev) => events.push(ev));
  assert.throws(() => home.setFurnitureVisibleProperties(pageArray(page, ['WIDTH', null])), (e) => e instanceof PageTypeError
    && e.message === 'Cannot invoke "com.eteks.sweethome3d.model.HomePieceOfFurniture$SortableProperty.name()" because "property" is null');
  assert.deepEqual([plain(home.getFurnitureVisiblePropertyNames()), plain(home.getFurnitureVisibleProperties()), events.length],
    [['WIDTH'], ['WIDTH', null], 0]);
});

// The properties of a home are Java HashMaps (HJ:111-112): the name null is a key of its own, apart from "null", and so is every
// String, "__proto__" and the names of Object.prototype's members included. Printed by OpenJDK 21: the values, events and names below.
// A HashMap lists its names in the order of their hashes: the tests compare the names as sets, the name null first (HomeObject's
// getPropertyNames gives the same order, docs/FORK.md defect 32).

/** A home with a listener of the properties "null", "toString", "__proto__" and "constructor", logging [name, old, new]. */
function propertiesHome() {
  const home = new Home();
  const events = [];
  for (const name of ['null', 'toString', '__proto__', 'constructor']) {
    home.addPropertyChangeListener(name, (ev) => events.push([ev.getPropertyName(), ev.getOldValue(), ev.getNewValue()]));
  }
  return { home, events };
}

test('getProperty reads the property named null apart from "null", and no member of Object.prototype (defect 197)', () => {
  // HJ:1842-1844: HashMap.get; printed by OpenJDK 21: null for null and for "constructor" on a new home, then "n" and "nn"
  const { home } = propertiesHome();
  assert.deepEqual([home.getProperty(null), home.getProperty('constructor'), home.getProperty('toString')], [null, null, null]);
  home.setProperty('null', 'nn');
  assert.equal(home.getProperty(null), null);
  home.setProperty(null, 'n');
  assert.deepEqual([home.getProperty(null), home.getProperty('null')], ['n', 'nn']);
});

test('setProperty stores and removes the property named null, "__proto__" and the names of Object.prototype\'s members as any other (defect 198)', () => {
  // HJ:1877-1889: HashMap.get, put and remove; printed by OpenJDK 21: removing "constructor", never set, fires nothing; the events
  // of "null", "toString" and "__proto__" (the name null fires for no listener of a name); the values read back
  const { home, events } = propertiesHome();
  home.setProperty('constructor', null);
  home.setProperty(null, 'n'); home.setProperty('null', 'nn'); home.setProperty('toString', 't'); home.setProperty('__proto__', 'p');
  home.setProperty('a', '1');
  assert.deepEqual([home.getProperty(null), home.getProperty('null'), home.getProperty('toString'), home.getProperty('__proto__'),
    home.getProperty('a')], ['n', 'nn', 't', 'p', '1']);
  home.setProperty(null, null); home.setProperty('toString', null); home.setProperty('__proto__', null);
  assert.deepEqual(events, [['null', null, 'nn'], ['toString', null, 't'], ['__proto__', null, 'p'], ['toString', 't', null],
    ['__proto__', 'p', null]]);
  assert.deepEqual([home.getProperty(null), home.getProperty('null'), home.getProperty('toString'), home.getProperty('__proto__')],
    [null, 'nn', null, null]);
});

test('getPropertyNames lists the name null first and as null, apart from "null" (defect 199)', () => {
  // HJ:1896-1898: HashMap.keySet; printed by OpenJDK 21: [null, __proto__, a, null, toString], then [a, null] after the removals
  const { home } = propertiesHome();
  home.setProperty(null, 'n'); home.setProperty('null', 'nn'); home.setProperty('toString', 't'); home.setProperty('__proto__', 'p');
  home.setProperty('a', '1');
  const names = plain(home.getPropertyNames().toArray());
  assert.deepEqual([names[0], names.slice(1).sort()], [null, ['__proto__', 'a', 'null', 'toString']]);
  home.setProperty(null, null); home.setProperty('toString', null); home.setProperty('__proto__', null);
  assert.deepEqual(plain(home.getPropertyNames().toArray()).sort(), ['a', 'null']);
});

test('getNumericProperty reads the property named null apart from "null", and no member of Object.prototype (defect 200)', () => {
  // HJ:1852-1865: HashMap.get, then null for no value; printed by OpenJDK 21: null for "constructor"
  const { home } = propertiesHome();
  home.setProperty('null', '2');
  assert.deepEqual([home.getNumericProperty('constructor'), home.getNumericProperty('toString'), home.getNumericProperty(null)],
    [null, null, null]);
  home.setProperty(null, '1');
  assert.deepEqual([home.getNumericProperty(null), home.getNumericProperty('null')], [1, 2]);
});

test('getNumericProperty parses as Java\'s Long and Double constructors parse, and gives null for what they refuse (defect 201)', () => {
  // HJ:1852-1865: new Long(value) (Long.parseLong: a sign and decimal digits, Character.digit's, within a long), else new Double(value)
  // (Double.parseDouble: trimmed, NaN, Infinity, decimal or hexadecimal with an exponent, an f or d suffix), else null; printed by
  // OpenJDK 21 (a Long, a Double given by its bits, or null)
  const home = new Home();
  const bits = (value) => {
    const view = new DataView(new ArrayBuffer(8));
    view.setFloat64(0, value);
    return view.getBigUint64(0).toString(16);
  };
  // [value, Java's result: "L <long>", "D <the double's bits>" or null]
  const cases = [['12', 'L 12'], ['-0', 'L 0'], ['+5', 'L 5'], ['\u0663\u0664', 'L 34'], ['\uff11\uff12', 'L 12'],
    ['-9223372036854775808', 'L -9223372036854775808'], ['1.5', 'D 3ff8000000000000'], [' 12 ', 'D 4028000000000000'],
    ['1d', 'D 3ff0000000000000'], ['1f', 'D 3ff0000000000000'], ['1e3', 'D 408f400000000000'], ['0x1p3', 'D 4020000000000000'],
    ['-0x1.8P-1', 'D bfe8000000000000'], ['Infinity', 'D 7ff0000000000000'], ['-Infinity', 'D fff0000000000000'],
    ['NaN', 'D 7ff8000000000000'], ['+NaN', 'D 7ff8000000000000'], ['-NaN', 'D 7ff8000000000000'],
    ['9223372036854775808', 'D 43e0000000000000'], ['-9223372036854775809', 'D c3e0000000000000'], ['.5', 'D 3fe0000000000000'],
    ['5.', 'D 4014000000000000'], ['0X1.Fp1d', 'D 400f000000000000'], ['1E400', 'D 7ff0000000000000'], ['4.9e-325', 'D 0'],
    ['0x1.0000000000000801p0', 'D 3ff0000000000001'], ['0x1.00000000000008p0', 'D 3ff0000000000000'],
    ['0x1.00000000000018p0', 'D 3ff0000000000002'], ['0x1.0000000000000800000000000000000001p0', 'D 3ff0000000000001'],
    ['0x.8p1', 'D 3ff0000000000000'], ['0x1.p1', 'D 4000000000000000'], ['0x1p-1074', 'D 1'], ['0x1p-1075', 'D 0'],
    ['0x1.8p-1075', 'D 1'], ['0x1p-1076', 'D 0'], ['0x1p1024', 'D 7ff0000000000000'], ['0x1.fffffffffffff8p1023', 'D 7ff0000000000000'],
    ['0x1.fffffffffffff7p1023', 'D 7fefffffffffffff'], ['0x0.0000000000001p-1022', 'D 1'], ['0x0.00000000000018p-1022', 'D 2'],
    ['0x0p99999999999', 'D 0'], ['0x1p99999999999', 'D 7ff0000000000000'], ['-0x1p-99999999999', 'D 8000000000000000'],
    ['0x1p2147483647', 'D 7ff0000000000000'], ['0x1p-2147483648', 'D 0'], ['-0x0p0', 'D 8000000000000000'],
    ['\t7\n', 'D 401c000000000000'], ['1e-5f', 'D 3ee4f8b588e368f1'], ['1e+5', 'D 40f86a0000000000'], ['+.5', 'D 3fe0000000000000'],
    ['1.e5', 'D 40f86a0000000000'], ['0x1P+0001', 'D 4000000000000000'], ['0x1p-0000000000001', 'D 3fe0000000000000'],
    ['1.7976931348623157e308', 'D 7fefffffffffffff'], ['1.7976931348623159e308', 'D 7ff0000000000000'],
    ['2.4703282292062328e-324', 'D 1'],
    ['abc', null], ['', null], ['0x10', null], ['NaNd', null], ['Infinityf', null], ['infinity', null], ['.', null], ['1e', null],
    ['1_000', null], ['0x.p1', null], ['0xp1', null], ['+', null], ['-', null], ['e5', null], ['1.5e-', null], ['--1', null],
    ['1 2', null]];
  // JavaScript has one kind of number: a Long is compared by the bits of the double equal to it (-0 is not 0)
  const expected = cases.map(([value, result]) => [value, result == null ? null
    : result.startsWith('L ') ? bits(Number(BigInt(result.slice(2)))) : result.slice(2)]);
  const actual = cases.map(([value]) => {
    home.setProperty('n', value);
    const number = home.getNumericProperty('n');
    return [value, number == null ? null : bits(number)];
  });
  assert.deepEqual(actual, expected);
  // a long beyond 2^53 is the double nearest it, a limit of the language: Long 9223372036854775807 reads 2^63
  home.setProperty('n', '9223372036854775807');
  assert.equal(home.getNumericProperty('n'), 2 ** 63);
});

test('getNumericProperty catches only the NumberFormatException of the long parse: any other error of it goes through', () => {
  // HJ:1855-1857: catch (NumberFormatException ex). The parse is core.js's Long.parseLong (final review of the io wave, M1), whose only
  // other error is the ReferenceError of an engine without BigInt (docs/TYPING.md, "Known limits of the declarations")
  const olderPage = loadCore();
  const home = new olderPage.Home();
  home.setProperty('n', '12');
  vm.runInContext('delete globalThis.BigInt', olderPage);
  assert.throws(() => home.getNumericProperty('n'), (ex) => ex.name === 'ReferenceError' && ex.message === 'BigInt is not defined');
});

test('getVisualProperty reads the visual property named null apart from "null", and no member of Object.prototype (defect 202)', () => {
  // HJ:1823-1825: HashMap.get; printed by OpenJDK 21: null, then "v" and "vv", null for "toString", "vp" for "__proto__"
  const home = new Home();
  home.setVisualProperty('null', 'vv');
  assert.deepEqual([home.getVisualProperty(null), home.getVisualProperty('toString'), home.getVisualProperty('constructor')],
    [null, null, null]);
});

test('setVisualProperty stores the visual property named null and the one named "__proto__" as any other (defect 203)', () => {
  // HJ:1833-1835: HashMap.put; printed by OpenJDK 21: "v", "vv", null for "toString", "vp"
  const home = new Home();
  home.setVisualProperty(null, 'v'); home.setVisualProperty('null', 'vv'); home.setVisualProperty('__proto__', 'vp');
  assert.deepEqual([home.getVisualProperty(null), home.getVisualProperty('null'), home.getVisualProperty('toString'),
    home.getVisualProperty('__proto__')], ['v', 'vv', null, 'vp']);
});

test('clone and Home(Home) copy the properties and visual properties named null and "__proto__" (defect 204)', () => {
  // HJ:2106-2107: new HashMap(source.properties) and new HashMap(source.visualProperties) copy every key; printed by OpenJDK 21: the
  // clone's names [null, a] (another order of the same names), its values
  const home = new Home();
  home.setProperty(null, 'n'); home.setProperty('__proto__', 'p'); home.setProperty('a', '1');
  home.setVisualProperty(null, 'v'); home.setVisualProperty('__proto__', 'vp');
  for (const copy of [home.clone(), new Home(home)]) {
    const names = plain(copy.getPropertyNames().toArray());
    assert.deepEqual([names[0], names.slice(1).sort()], [null, ['__proto__', 'a']]);
    assert.deepEqual([copy.getProperty(null), copy.getProperty('__proto__'), copy.getProperty('a'), copy.getVisualProperty(null),
      copy.getVisualProperty('__proto__')], ['n', 'p', '1', 'v', 'vp']);
    // the copy's own maps
    copy.setProperty(null, 'm'); copy.setVisualProperty(null, 'w');
    assert.deepEqual([home.getProperty(null), home.getVisualProperty(null)], ['n', 'v']);
  }
  // nor does a clone read the original's maps afterwards: Java's clone copies the fields and shares nothing (ruling P4-D)
  const other = new Home();
  const clone = other.clone();
  other.setProperty(null, 'later'); other.setVisualProperty(null, 'later');
  assert.deepEqual([clone.getProperty(null), clone.getVisualProperty(null), plain(clone.getPropertyNames().toArray())], [null, null, []]);
});

test('clone and Home(Home) throw Java\'s IndexOutOfBoundsException for an item, a selected or a printed level of no level of the home (defect 205)', () => {
  // HJ:2025-2073: destination.levels.get(source.levels.indexOf(level)) for each item's level, the selected level and each printed
  // level; ArrayList.get(-1) throws; printed by OpenJDK 21: "Index -1 out of bounds for length 2" for each kind, "... length 0" for a
  // printed level of a home without levels
  const outOfBounds = (length) => (e) => e instanceof page.IndexOutOfBoundsException
    && e.__classes[1] === 'java.lang.IndexOutOfBoundsException' && e.message === `Index -1 out of bounds for length ${length}`;
  const foreign = new Level('foreign', 0, 12, 250);
  const kinds = [
    (home) => { const item = piece('p'); home.addPieceOfFurniture(item); item.setLevel(foreign); },
    (home) => { const item = room(); home.addRoom(item); item.setLevel(foreign); },
    (home) => { const item = new DimensionLine(0, 0, 1, 0, 5); home.addDimensionLine(item); item.setLevel(foreign); },
    (home) => { const item = polyline(); home.addPolyline(item); item.setLevel(foreign); },
    (home) => { const item = new Label('t', 0, 0); home.addLabel(item); item.setLevel(foreign); },
    (home) => { const item = new Wall(0, 0, 1, 0, 1, 1); home.addWall(item); item.setLevel(foreign); },
    (home) => home.setSelectedLevel(foreign),
    (home) => home.setPrint(new HomePrint(HomePrint.PaperOrientation.PORTRAIT, 21, 29.7, 1, 1, 1, 1, true, true, pageArray(page, [foreign]),
      true, null, null, null))];
  for (const make of kinds) {
    const home = new Home();
    home.addLevel(new Level('l0', 0, 12, 250));
    home.addLevel(new Level('l1', 100, 12, 250));
    make(home);
    assert.throws(() => home.clone(), outOfBounds(2));
    assert.throws(() => new Home(home), outOfBounds(2));
  }
  const withoutLevels = new Home();
  kinds[7](withoutLevels);
  assert.throws(() => withoutLevels.clone(), outOfBounds(0));
});

test('clone lets the exceptions of its copy through, as Java\'s catches only CloneNotSupportedException (defect 206)', () => {
  // HJ:1969-1979: the catch of CloneNotSupportedException (which a Cloneable Home never throws); printed by OpenJDK 21: a home holding
  // the null room a failed addRoom(null) left (HJ:1010-1011) throws 'Cannot invoke "com.eteks.sweethome3d.model.Selectable.clone()"
  // because "item" is null' (compiled with -g) from clone (cloneSelectableItems, HJ:2121) and from Home(Home)
  const home = new Home();
  assert.throws(() => home.addRoom(null), PageTypeError);
  assert.throws(() => home.clone(), PageTypeError);
  assert.throws(() => new Home(home), PageTypeError);
});

test('a null item a failed add left is no viewable item, and is one of the home objects', () => {
  // HJ:1335-1346: null is no instance of Elevatable; HJ:1354-1375: addAll copies it; printed by OpenJDK 21: the wall and the
  // compass viewable, 7 home objects (environment, compass, the wall, null, the null label, the two cameras), the home not empty
  const home = new Home();
  const wall = new Wall(0, 0, 1, 0, 1, 1);
  home.addWall(wall);
  assert.throws(() => home.addWall(null), PageTypeError);
  assert.throws(() => home.addLabel(null), PageTypeError);
  assert.deepEqual(plain(home.getSelectableViewableItems()), [wall, home.getCompass()]);
  const objects = plain(home.getHomeObjects());
  assert.deepEqual([objects.length, objects[2], objects[3], objects[4], home.isEmpty()], [7, wall, null, null, false]);
});

test('a home made by Home(Home) has no additional furniture properties: Java\'s NullPointerException when they are read', () => {
  // HJ:184-189: the protected constructor calls copyHomeData, not init (HJ:430), so furnitureAdditionalProperties stays null and
  // Collections.unmodifiableList(null) throws (HJ:1661, and HJ:1692 after the list, the visible names and the sorted name were set);
  // printed by OpenJDK 21: 'Cannot invoke "java.util.List.getClass()" because "list" is null', the visible names [NAME] and no sorted
  // name after setFurnitureAdditionalProperties, then a list; a clone of such a home shares the null
  const copy = new Home(new Home());
  assert.throws(() => copy.getFurnitureAdditionalProperties(), PageTypeError);
  assert.throws(() => copy.clone().getFurnitureAdditionalProperties(), PageTypeError);
  copy.setFurnitureVisiblePropertyNames(pageArray(page, ['NAME', 'custom']));
  copy.setFurnitureSortedPropertyName('custom');
  assert.throws(() => copy.setFurnitureAdditionalProperties(pageArray(page, [])), PageTypeError);
  assert.deepEqual([plain(copy.getFurnitureVisiblePropertyNames()), copy.getFurnitureSortedPropertyName(),
    plain(copy.getFurnitureAdditionalProperties())], [['NAME'], null, []]);
});

test('setStoredCameras(null) and the additional properties of a home made by Home(Home) throw OpenJDK 21\'s message', () => {
  // HJ:1770 and HJ:1661, 1692: Collections.unmodifiableList(null); printed by OpenJDK 21: 'Cannot invoke "java.util.List.getClass()"
  // because "list" is null' (docs/TESTING.md, "Java exceptions in the core")
  const message = 'Cannot invoke "java.util.List.getClass()" because "list" is null';
  const isJavaNullPointer = (e) => e instanceof PageTypeError && e.message === message;
  assert.throws(() => new Home().setStoredCameras(null), isJavaNullPointer);
  const copy = new Home(new Home());
  assert.throws(() => copy.getFurnitureAdditionalProperties(), isJavaNullPointer);
  assert.throws(() => copy.setFurnitureAdditionalProperties(pageArray(page, [])), isJavaNullPointer);
});

test('getSubList leaves out a null item, which no class has an instance of (defect 208)', () => {
  // HJ:2221-2230: Class.isInstance(null) is false (its documentation), for a class and for an interface; red against cf188fb's
  // getSubList, whose JSweet isInstance read null.constructor (docs/FORK.md, defect 208)
  const wall = new Wall(0, 0, 1, 0, 1, 1);
  const items = pageArray(page, [null, wall]);
  assert.deepEqual(plain(Home.getSubList(items, Wall)), [wall]);
  assert.deepEqual(plain(Home.getSubList(items, 'com.eteks.sweethome3d.model.Elevatable')), [wall]);
});

test('deletePieceOfFurniture of a piece out of the home\'s list throws Java\'s NullPointerException at a null piece Home(List) took (defect 209)', () => {
  // HJ:155-160: Home(List) copies the list, null included; HJ:856-858, 879-894: a piece not in the home's list is looked for in its
  // groups, homePiece.equals(piece) on each piece; printed by OpenJDK 21 (Home.java compiled with -g): 'Cannot invoke
  // "Object.equals(Object)" because "homePiece" is null', the furniture unchanged; a piece of the list itself is found by indexOf
  // first and deleted
  const [p, q] = [piece('p'), piece('q')];
  const home = new Home(pageArray(page, [p, null]));
  assert.throws(() => home.deletePieceOfFurniture(q), (e) => e instanceof PageTypeError
    && e.message === 'Cannot invoke "Object.equals(Object)" because "homePiece" is null');
  assert.deepEqual(plain(home.getFurniture()), [p, null]);
  const other = new Home(pageArray(page, [null, p]));
  other.deletePieceOfFurniture(p);
  assert.deepEqual(plain(other.getFurniture()), [null]);
});

test('Home(float) and the home of a list and a wall height hold the float of the wall height (HJ:147-162, defect 406)', () => {
  // HJ:98 `private final float wallHeight`, HJ:147 `Home(float wallHeight)`, HJ:159-162: the double 262.3 is the float 262.29998779296875
  // (the dimension line controller of plan 2 read 262.3 for Java's 262.29999)
  const f = Math.fround;
  assert.equal(f(262.3), 262.29998779296875);
  assert.equal(new Home(262.3).getWallHeight(), f(262.3));
  assert.equal(new Home(0.3).getWallHeight(), f(0.3));
  assert.equal(new Home([], 94.4).getWallHeight(), f(94.4));
  // a float is kept, and the copy of a home reads its float (HJ:184-189)
  assert.equal(new Home(f(262.3)).getWallHeight(), f(262.3));
  assert.equal(new Home(new Home(262.3)).getWallHeight(), f(262.3));
});

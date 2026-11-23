// Unit tests of the core's Home (sh3djs/src/core/model/Home.ts): walls, rooms and furniture, their collection events, and
// the selectable viewable items, against the Java it was converted from.
// Expected values: Home.java, CollectionChangeSupport.java and CollectionEvent.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/Home.java`). A Java CollectionListener is a function in the JS
// edition (CollectionChangeSupport.ts calls listener(event)).
import test from 'node:test';
import assert from 'node:assert/strict';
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

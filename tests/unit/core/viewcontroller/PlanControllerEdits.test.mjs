// Unit tests of the undoable edits and helper classes nested in the core's PlanController (sh3djs/src/core/viewcontroller/PlanController.ts).
// Expected values: PlanController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/PlanController.java`), cited PC:<line>.
// Each edit is built the way the controller builds it (the arguments of its Java construction site), over a real controller, then
// undone and redone: the states after undo and redo are the Java undo() and redo() bodies' (cited). The preferences double answers
// every localized string with its key, so a presentation name is the key of the edit's super(...) call.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray, plain } from '../../support/core.mjs';
import { recordingViewFactory, testPreferences, undoRecorder } from '../../support/controller-doubles.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
const { PlanController, Home, Wall, Level, Room, DimensionLine, Label, Polyline, HomePieceOfFurniture, CatalogPieceOfFurniture, Compass } = page;
const preferences = testPreferences(page);
preferences.setUnit(page.LengthUnit.CENTIMETER);

// The plan view the controller asks its view factory for: the methods these scenarios call, doing nothing (a scale of 1)
const planView = {
  shown: 0, // calls of makeSelectionVisible
  getScale: () => 1,
  setCursor: () => {},
  setResizeIndicatorVisible: () => {},
  makeSelectionVisible: () => { planView.shown += 1; },
  deleteFeedback: () => {},
  getTextBounds: () => [[0, 0], [0, 0], [0, 0], [0, 0]],
  getPixelLength: () => 1,
  getPieceOfFurnitureSizeInPlan: () => null, // a view unable to tell the size in plan (PC:2535-2545)
};
const factory = recordingViewFactory({ createPlanView: () => planView });

function setUp(configure = () => {}) {
  const home = new Home();
  configure(home);
  const undo = undoRecorder(page);
  const controller = new PlanController(home, preferences, factory, null, undo);
  return { home, controller, undo };
}
const names = (list) => plain(list).map((item) => item.getName ? item.getName() : item);
const piece = (name, x = 0, y = 0) => {
  const catalogPiece = new CatalogPieceOfFurniture(name, null, null, 40, 40, 90, 0, true, null, null, null, 0, null, null, 0, 0, 1, false);
  const homePiece = new HomePieceOfFurniture(catalogPiece);
  homePiece.setX(x);
  homePiece.setY(y);
  return homePiece;
};

test('PlanController.LockingUndoableEdit(PlanController, Home, UserPreferences, Selectable[], boolean, Selectable[]) unlocks the base plan on undo and locks it on redo, restoring the selections (PC:949-980)', () => {
  const { home, controller } = setUp();
  const a = new Wall(0, 0, 100, 0, 7.5, 250);
  const b = piece('B');
  home.addWall(a);
  home.addPieceOfFurniture(b);
  home.setBasePlanLocked(true);
  const edit = new PlanController.LockingUndoableEdit(controller, home, preferences, pageArray(page, [a, b]), false, pageArray(page, [b]));
  assert.equal(edit.getPresentationName(), 'undoLockBasePlan'); // PC:959
  edit.undo(); // PC:968-972
  assert.equal(home.isBasePlanLocked(), false);
  assert.deepEqual(plain(home.getSelectedItems()), [a, b]);
  edit.redo(); // PC:975-979
  assert.equal(home.isBasePlanLocked(), true);
  assert.deepEqual(plain(home.getSelectedItems()), [b]);
});

test('PlanController.UnlockingUndoableEdit(PlanController, Home, UserPreferences, Selectable[], boolean) locks the base plan on undo and unlocks it on redo (PC:1027-1055)', () => {
  const { home, controller } = setUp();
  const a = new Wall(0, 0, 100, 0, 7.5, 250);
  home.addWall(a);
  home.setBasePlanLocked(false);
  home.setAllLevelsSelection(false);
  const edit = new PlanController.UnlockingUndoableEdit(controller, home, preferences, pageArray(page, [a]), true);
  assert.equal(edit.getPresentationName(), 'undoUnlockBasePlan'); // PC:1035
  edit.undo(); // PC:1043-1047: locked again, the selection with its all-levels flag
  assert.equal(home.isBasePlanLocked(), true);
  assert.deepEqual(plain(home.getSelectedItems()), [a]);
  assert.equal(home.isAllLevelsSelection(), true);
  edit.redo(); // PC:1050-1054: the selection without the all-levels flag
  assert.equal(home.isBasePlanLocked(), false);
  assert.equal(home.isAllLevelsSelection(), false);
});

test('PlanController.FlippingUndoableEdit(PlanController, UserPreferences, boolean, Selectable[], float[][], boolean) flips the items again on undo and on redo (PC:1148-1179, 1184-1206)', () => {
  const { home, controller } = setUp();
  const a = piece('A', 10, 10);
  const b = piece('B', 70, 10);
  home.addPieceOfFurniture(a);
  home.addPieceOfFurniture(b);
  const edit = new PlanController.FlippingUndoableEdit(controller, preferences, false, pageArray(page, [a, b]),
    pageArray(page, [[0], [0]]), true);
  assert.equal(edit.getPresentationName(), 'undoFlipName'); // PC:1158
  // Flipping horizontally mirrors x about the middle of the items' bounding box (PC:1185-1204): the pieces span x = 10 - 20 .. 70 + 20
  // (40 wide each), so the symmetry is x = 40
  controller.doFlipItems(pageArray(page, [a, b]), pageArray(page, [[0], [0]]), true); // what the controller did before posting (PC:1138)
  assert.deepEqual([a.getX(), b.getX()], [70, 10]);
  edit.undo(); // PC:1167-1171: the same flip, which is its own inverse
  assert.deepEqual([a.getX(), b.getX()], [10, 70]);
  assert.deepEqual([a.getY(), b.getY()], [10, 10]);
  assert.deepEqual(plain(home.getSelectedItems()), [a, b]);
  edit.redo(); // PC:1174-1178
  assert.deepEqual([a.getX(), b.getX()], [70, 10]);
});

test('PlanController.WallsJoiningUndoableEdit(PlanController, UserPreferences, Selectable[], boolean, JoinedWall[], float[]) restores the joins and ends on undo, joins at the point on redo (PC:1544-1596)', () => {
  const { home, controller } = setUp();
  const a = new Wall(0, 0, 100, 0, 10, 250);
  const b = new Wall(200, 0, 300, 0, 10, 250);
  home.addWall(a);
  home.addWall(b);
  const joinedWalls = PlanController.JoinedWall.getJoinedWalls(pageArray(page, [a, b]));
  const edit = new PlanController.WallsJoiningUndoableEdit(controller, preferences, pageArray(page, [a, b]), false, joinedWalls, [150, 0]);
  assert.equal(edit.getPresentationName(), 'undoJoinWallsName'); // PC:1554
  controller.doJoinWalls(joinedWalls, [150, 0]); // what the controller did before posting the edit (PC:1533)
  assert.equal(a.getWallAtEnd(), b);
  assert.equal(a.getXEnd(), 150);
  edit.undo(); // PC:1563-1589
  assert.equal(a.getWallAtEnd(), null);
  assert.equal(b.getWallAtStart(), null);
  assert.deepEqual([a.getXEnd(), b.getXStart()], [100, 200]);
  assert.deepEqual(plain(home.getSelectedItems()), [a, b]);
  edit.redo(); // PC:1592-1595: doJoinWalls
  assert.equal(a.getWallAtEnd(), b);
  assert.deepEqual([a.getXEnd(), b.getXStart()], [150, 150]);
});

test('PlanController.addLevel() adds a first level for the existing items and a second one, and LevelAdditionUndoableEdit(PlanController, Home, UserPreferences, Selectable[], boolean, Level, Level, BackgroundImage, Level) undoes and redoes it (PC:3744-3850)', () => {
  const { home, controller, undo } = setUp();
  const wall = new Wall(0, 0, 100, 0, 7.5, 250);
  home.addWall(wall);
  controller.addLevel(); // PC:3744-3746 -> 3758-3796: no levels: level 0 gets the items, then the new level
  const [level0, level1] = plain(home.getLevels());
  assert.equal(level0.getName(), 'levelName:0'); // PC:3771
  assert.equal(level1.getName(), 'levelName:1'); // PC:3776, 3780: the number of levels after level 0 was added
  assert.equal(wall.getLevel(), level0); // PC:3773, 3865-3884
  assert.equal(home.getSelectedLevel(), level1); // PC:3793
  // PC:3789-3791: elevation of the last level + the new wall height + the new floor thickness
  assert.equal(level1.getElevation(), level0.getElevation() + preferences.getNewWallHeight() + preferences.getNewFloorThickness());
  assert.equal(undo.edits.length, 1);
  const edit = undo.edits[0];
  assert.equal(edit.getPresentationName(), 'undoAddLevel'); // PC:3814
  edit.undo(); // PC:3826-3836
  assert.equal(home.getLevels().length, 0);
  assert.equal(wall.getLevel(), null); // moved to the old selected level, none
  edit.redo(); // PC:3839-3849
  assert.deepEqual(plain(home.getLevels()), [level0, level1]);
  assert.equal(wall.getLevel(), level0);
  assert.equal(home.getSelectedLevel(), level1);
  // with levels already there: no level 0 (PC:3777-3779)
  controller.addLevel();
  assert.equal(home.getLevels().length, 3);
});

test('PlanController.LevelViewabilityModificationUndoableEdit(PlanController, UserPreferences, Level) toggles the viewability of the level on undo and on redo (PC:3899-3923)', () => {
  const { home, controller } = setUp();
  const level = new Level('L', 0, 12, 250);
  home.addLevel(level);
  const edit = new PlanController.LevelViewabilityModificationUndoableEdit(controller, preferences, level);
  assert.equal(edit.getPresentationName(), 'undoModifyLevelViewabilityName'); // PC:3905
  level.setViewable(false); // what toggleSelectedLevelViewability did (PC:3892)
  edit.undo(); // PC:3911-3915: selected, then toggled back
  assert.equal(home.getSelectedLevel(), level);
  assert.equal(level.isViewable(), true);
  edit.redo(); // PC:3918-3922
  assert.equal(level.isViewable(), false);
});

test('PlanController.LevelsViewabilityModificationUndoableEdit(PlanController, UserPreferences, Level, boolean, Level[]) restores the viewable levels on undo and hides them again on redo (PC:3945-3975)', () => {
  const { home, controller } = setUp();
  const a = new Level('A', 0, 12, 250);
  const b = new Level('B', 250, 12, 250);
  const c = new Level('C', 500, 12, 250);
  for (const level of [a, b, c]) {
    home.addLevel(level);
  }
  // setSelectedLevelOnlyViewable on B, which was viewable (PC:3929-3939): the viewable levels A, B, C are hidden but B
  const edit = new PlanController.LevelsViewabilityModificationUndoableEdit(controller, preferences, b, true, [a, b, c]);
  assert.equal(edit.getPresentationName(), 'undoModifyLevelViewabilityName'); // PC:3953
  for (const level of [a, c]) {
    level.setViewable(false);
  }
  edit.undo(); // PC:3961-3966: all the levels viewable again, the selected level as it was
  assert.deepEqual([a.isViewable(), b.isViewable(), c.isViewable()], [true, true, true]);
  assert.equal(home.getSelectedLevel(), b);
  edit.redo(); // PC:3969-3974: all hidden, the selected one viewable
  assert.deepEqual([a.isViewable(), b.isViewable(), c.isViewable()], [false, true, false]);
});

test('PlanController.AllLevelsViewabilityModificationUndoableEdit(PlanController, UserPreferences, Level, Level[]) hides the levels again on undo and shows them on redo (PC:3993-4019)', () => {
  const { home, controller } = setUp();
  const a = new Level('A', 0, 12, 250);
  const b = new Level('B', 250, 12, 250);
  home.addLevel(a);
  home.addLevel(b);
  a.setViewable(true);
  const edit = new PlanController.AllLevelsViewabilityModificationUndoableEdit(controller, preferences, a, [a, b]);
  assert.equal(edit.getPresentationName(), 'undoModifyLevelViewabilityName'); // PC:4000
  edit.undo(); // PC:4007-4011
  assert.deepEqual([a.isViewable(), b.isViewable()], [false, false]);
  assert.equal(home.getSelectedLevel(), a);
  edit.redo(); // PC:4014-4018
  assert.deepEqual([a.isViewable(), b.isViewable()], [true, true]);
});

test('PlanController.LevelDeletionUndoableEdit(PlanController, Home, UserPreferences, Level, Level, Float, boolean) adds the level back on undo and deletes it on redo, with the remaining level (PC:4100-4140)', () => {
  const { home, controller } = setUp();
  const a = new Level('A', 0, 12, 250);
  const b = new Level('B', 250, 12, 250);
  home.addLevel(a);
  home.addLevel(b);
  // deleteSelectedLevel on A (PC:4050-4095): B is the remaining level, its elevation 250 and viewability true are kept for undo
  home.deleteLevel(a);
  b.setElevation(0);
  const edit = new PlanController.LevelDeletionUndoableEdit(controller, home, preferences, a, b, 250, true);
  assert.equal(edit.getPresentationName(), 'undoDeleteSelectedLevel'); // PC:4111
  edit.undo(); // PC:4121-4129
  assert.equal(b.getElevation(), 250);
  assert.equal(b.isViewable(), true);
  assert.deepEqual(plain(home.getLevels()), [a, b]);
  assert.equal(home.getSelectedLevel(), a);
  edit.redo(); // PC:4131-4139
  assert.deepEqual(plain(home.getLevels()), [b]);
  assert.equal(b.getElevation(), 0);
  // without a remaining level the elevation is untouched (PC:4123, 4135)
  const noRemaining = new PlanController.LevelDeletionUndoableEdit(controller, home, preferences, a, null, null, false);
  noRemaining.undo();
  assert.deepEqual(plain(home.getLevels()), [a, b]);
  b.setElevation(77);
  noRemaining.redo();
  assert.deepEqual(plain(home.getLevels()), [b]);
  assert.equal(b.getElevation(), 77);
});

test('PlanController.WallsDirectionReversingUndoableEdit(PlanController, UserPreferences, Selectable[], boolean, Wall[]) reverses the walls again on undo and on redo (PC:1662-1690, 1695-1740)', () => {
  const { home, controller } = setUp();
  const a = new Wall(0, 0, 100, 0, 7.5, 250);
  a.setArcExtent(0.5);
  const b = new Wall(100, 0, 100, 100, 7.5, 250);
  home.addWall(a);
  home.addWall(b);
  const edit = new PlanController.WallsDirectionReversingUndoableEdit(controller, preferences, pageArray(page, [a]), true, pageArray(page, [a, b]));
  assert.equal(edit.getPresentationName(), 'undoReverseWallsDirectionName'); // PC:1670
  controller.doReverseWallsDirection(pageArray(page, [a, b])); // what the controller did before posting (PC:1652)
  assert.deepEqual([a.getXStart(), a.getXEnd(), a.getArcExtent()], [100, 0, -0.5]); // PC:1697-1707
  edit.undo(); // PC:1678-1682
  assert.deepEqual([a.getXStart(), a.getXEnd(), a.getArcExtent()], [0, 100, 0.5]);
  assert.deepEqual([b.getYStart(), b.getYEnd()], [0, 100]);
  assert.deepEqual(plain(home.getSelectedItems()), [a]); // the old selection
  edit.redo(); // PC:1685-1689: the walls are the selection
  assert.deepEqual([a.getXStart(), a.getXEnd()], [100, 0]);
  assert.deepEqual(plain(home.getSelectedItems()), [a, b]);
});

test('PlanController.WallSplittingUndoableEdit(PlanController, UserPreferences, Selectable[], boolean, boolean, JoinedWall, JoinedWall, JoinedWall, boolean) puts the split wall back on undo and the two halves on redo (PC:1854-1894)', () => {
  const { home, controller } = setUp();
  const whole = new Wall(0, 0, 100, 0, 7.5, 250);
  const first = new Wall(0, 0, 50, 0, 7.5, 250);
  const second = new Wall(50, 0, 100, 0, 7.5, 250);
  first.setWallAtEnd(second);
  second.setWallAtStart(first);
  const splitJoined = new PlanController.JoinedWall(whole);
  home.addWall(first); // the state right after the split (PC:1841-1843): the halves are in the home, the split wall is not
  home.addWall(second);
  const edit = new PlanController.WallSplittingUndoableEdit(controller, preferences, pageArray(page, [whole]), false, true, splitJoined,
    new PlanController.JoinedWall(first), new PlanController.JoinedWall(second), false);
  assert.equal(edit.getPresentationName(), 'undoSplitWallName'); // PC:1868
  edit.undo(); // PC:1880-1885
  assert.deepEqual(plain(home.getWalls()), [whole]);
  assert.equal(home.isAllLevelsSelection(), true);
  assert.deepEqual(plain(home.getSelectedItems()), [whole]);
  edit.redo(); // PC:1888-1893
  assert.deepEqual(plain(home.getWalls()), [first, second]);
  assert.deepEqual(plain(home.getSelectedItems()), [first]);
  assert.equal(home.isAllLevelsSelection(), false);
});

test('PlanController.JoinedWall(Wall) records the wall, its level, its points and how its neighbours are joined (PC:8784-8863)', () => {
  const level = new Level('L', 0, 12, 250);
  const a = new Wall(0, 0, 100, 0, 7.5, 250);
  const b = new Wall(100, 0, 100, 100, 7.5, 250);
  const c = new Wall(200, 100, 100, 100, 7.5, 250);
  a.setLevel(level);
  a.setWallAtEnd(b);
  b.setWallAtStart(a);
  b.setWallAtEnd(c); // joined at the end of c, not at its start
  c.setWallAtEnd(b);
  const joined = new PlanController.JoinedWall(b);
  assert.equal(joined.getWall(), b); // PC:8801-8803
  assert.deepEqual([joined.getXStart(), joined.getYStart(), joined.getXEnd(), joined.getYEnd()], [100, 0, 100, 100]); // PC:8787-8790
  assert.equal(joined.getWallAtStart(), a);
  assert.equal(joined.getWallAtEnd(), c);
  assert.equal(joined.isJoinedAtEndOfWallAtStart(), true); // PC:8792-8794
  assert.equal(joined.isJoinedAtStartOfWallAtEnd(), false); // PC:8796-8798: c's start is not b
  assert.equal(new PlanController.JoinedWall(a).getLevel(), level); // PC:8786, 8805-8807
  // the static helpers (PC:8845-8863)
  const all = PlanController.JoinedWall.getJoinedWalls(pageArray(page, [a, b]));
  assert.deepEqual(plain(all).map((j) => j.getWall()), [a, b]);
  assert.deepEqual(plain(PlanController.JoinedWall.getWalls(all)), [a, b]);
});

test('PlanController.TextStyleModificationUndoableEdit(PlanController, UserPreferences, Selectable[], boolean, TextStyle[], Selectable[], TextStyle[]) sets the old styles on undo and the new ones on redo, one per text of each item (PC:2216-2249, 2254-2272)', () => {
  const { home, controller } = setUp();
  const { TextStyle } = page;
  const oldStyle = new TextStyle(18);
  const newStyle = new TextStyle(30);
  const label = new Label('Label', 0, 0);
  const room = new Room(pageArray(page, [[0, 0], [100, 0], [100, 100]]));
  const furniture = piece('P');
  const line = new DimensionLine(0, 0, 100, 0, 20);
  for (const item of [label, furniture, room, line]) {
    if (item === label) home.addLabel(item);
    else if (item === furniture) home.addPieceOfFurniture(item);
    else if (item === room) home.addRoom(item);
    else home.addDimensionLine(item);
  }
  const items = pageArray(page, [label, furniture, room, line]);
  // PC:2255-2272: the label, the piece's name, the room's name and area, the dimension line's length: five styles
  const oldStyles = pageArray(page, [oldStyle, oldStyle, oldStyle, oldStyle, oldStyle]);
  const newStyles = pageArray(page, [newStyle, newStyle, newStyle, newStyle, newStyle]);
  const edit = new PlanController.TextStyleModificationUndoableEdit(controller, preferences, pageArray(page, [room]), false, oldStyles, items, newStyles);
  assert.equal(edit.getPresentationName(), 'undoModifyTextStyleName'); // PC:2227
  const styles = () => [label.getStyle(), furniture.getNameStyle(), room.getNameStyle(), room.getAreaStyle(), line.getLengthStyle()];
  edit.undo(); // PC:2237-2241
  assert.deepEqual(styles(), [oldStyle, oldStyle, oldStyle, oldStyle, oldStyle]);
  assert.deepEqual(plain(home.getSelectedItems()), [room]);
  edit.redo(); // PC:2244-2248
  assert.deepEqual(styles(), [newStyle, newStyle, newStyle, newStyle, newStyle]);
  // an invisible piece of furniture takes no style (PC:2261)
  furniture.setVisible(false);
  edit.undo();
  assert.deepEqual(styles(), [oldStyle, newStyle, oldStyle, oldStyle, oldStyle]);
});

test('PlanController.createDimensionLine(float, float) displays the dimension line editor for a new line at the point (PC:1910-1913)', () => {
  const { controller } = setUp();
  const before = factory.calls.length;
  controller.createDimensionLine(120, 80); // the shape with two floats (the five-float shape returns a line, PC:4815)
  const calls = factory.calls.slice(before);
  assert.equal(calls.length, 1);
  assert.equal(calls[0][0], 'createDimensionLineView'); // the controller of PC:1911-1912 creates its view for the new line
  assert.equal(calls[0][1], false); // modification = false: a creation (DimensionLineController.java:129)
  assert.equal(calls[0][2], preferences);
});

const squareRoom = () => new Room(pageArray(page, [[0, 0], [100, 0], [100, 100], [0, 100]]));
const pointsOf = (room) => plain(room.getPoints()).map((point) => plain(point));

test('PlanController.RoomPointAdditionUndoableEdit(PlanController, UserPreferences, Selectable[], Room, int, float, float) removes the point on undo and adds it again on redo (PC:4605-4637)', () => {
  const { home, controller } = setUp();
  const room = squareRoom();
  home.addRoom(room);
  const other = new Wall(0, 0, 10, 0, 7.5, 250);
  home.addWall(other);
  room.addPoint(50, -20, 1); // what addPointToSelectedRoom did before posting (PC:4802)
  const edit = new PlanController.RoomPointAdditionUndoableEdit(controller, preferences, pageArray(page, [other]), room, 1, 50, -20);
  assert.equal(edit.getPresentationName(), 'undoAddRoomPointName'); // PC:4615
  edit.undo(); // PC:4625-4629
  assert.deepEqual(pointsOf(room), [[0, 0], [100, 0], [100, 100], [0, 100]]);
  assert.deepEqual(plain(home.getSelectedItems()), [other]);
  edit.redo(); // PC:4632-4636
  assert.deepEqual(pointsOf(room), [[0, 0], [50, -20], [100, 0], [100, 100], [0, 100]]);
  assert.deepEqual(plain(home.getSelectedItems()), [room]);
});

test('PlanController.RoomPointDeletionUndoableEdit(PlanController, UserPreferences, Selectable[], Room, int, float, float) adds the point back on undo and removes it on redo (PC:4675-4708)', () => {
  const { home, controller } = setUp();
  const room = squareRoom();
  home.addRoom(room);
  room.removePoint(2); // what deletePointFromSelectedRoom did (PC:4664)
  const edit = new PlanController.RoomPointDeletionUndoableEdit(controller, preferences, pageArray(page, [room]), room, 2, 100, 100);
  assert.equal(edit.getPresentationName(), 'undoDeleteRoomPointName'); // PC:4686
  edit.undo(); // PC:4696-4700
  assert.deepEqual(pointsOf(room), [[0, 0], [100, 0], [100, 100], [0, 100]]);
  edit.redo(); // PC:4703-4707
  assert.deepEqual(pointsOf(room), [[0, 0], [100, 0], [0, 100]]);
  assert.deepEqual(plain(home.getSelectedItems()), [room]);
});

test('PlanController.RoomPointsModificationUndoableEdit(PlanController, UserPreferences, Selectable[], Room, float[][], float[][]) sets the old points on undo and the new ones on redo (PC:4746-4776)', () => {
  const { home, controller } = setUp();
  const room = squareRoom();
  home.addRoom(room);
  const oldPoints = room.getPoints();
  const newPoints = pageArray(page, [[0, 0], [200, 0], [200, 50]]);
  room.setPoints(newPoints); // what recomputeSelectedRoomPoints did (PC:4735)
  const edit = new PlanController.RoomPointsModificationUndoableEdit(controller, preferences, pageArray(page, []), room, oldPoints, newPoints);
  assert.equal(edit.getPresentationName(), 'undoRecomputeRoomPointsName'); // PC:4755
  edit.undo(); // PC:4764-4768
  assert.deepEqual(pointsOf(room), [[0, 0], [100, 0], [100, 100], [0, 100]]);
  edit.redo(); // PC:4771-4775
  assert.deepEqual(pointsOf(room), [[0, 0], [200, 0], [200, 50]]);
  assert.deepEqual(plain(home.getSelectedItems()), [room]);
});

test('PlanController.createDimensionLine(float, float, float, float, float) makes a dimension line, adds it to the home and returns it (PC:4815-4821)', () => {
  const { home, controller } = setUp();
  const line = controller.createDimensionLine(10, 20, 110, 20, 15); // the shape with five floats (the two-float one shows an editor, PC:1910)
  assert.deepEqual([line.getXStart(), line.getYStart(), line.getXEnd(), line.getYEnd(), line.getOffset()], [10, 20, 110, 20, 15]); // PC:4818
  assert.deepEqual(plain(home.getDimensionLines()), [line]); // PC:4819
});

test('PlanController.WallsCreationUndoableEdit(PlanController, UserPreferences, Selectable[], boolean, boolean, JoinedWall[], boolean) deletes the walls on undo and adds and joins them on redo (PC:6316-6350, 6356-6398)', () => {
  const { home, controller } = setUp();
  const level = new Level('L', 0, 12, 250);
  home.addLevel(level);
  const a = new Wall(0, 0, 100, 0, 7.5, 250);
  const b = new Wall(100, 0, 100, 100, 7.5, 250);
  a.setLevel(level);
  b.setLevel(level);
  a.setWallAtEnd(b);
  b.setWallAtStart(a);
  const joined = PlanController.JoinedWall.getJoinedWalls(pageArray(page, [a, b]));
  const previous = new Wall(0, 0, 5, 0, 7.5, 250);
  home.addWall(previous);
  const edit = new PlanController.WallsCreationUndoableEdit(controller, preferences, pageArray(page, [previous]), true, true, joined, false);
  assert.equal(edit.getPresentationName(), 'undoCreateWallsName'); // PC:6328
  controller.doAddWalls(joined, false); // what the creation had done
  edit.undo(); // PC:6338-6342: the walls are deleted, the base plan lock is the old one
  assert.deepEqual(plain(home.getWalls()), [previous]);
  assert.equal(home.isBasePlanLocked(), true);
  assert.equal(home.isAllLevelsSelection(), true);
  assert.deepEqual(plain(home.getSelectedItems()), [previous]);
  edit.redo(); // PC:6345-6349: added at their level, joined, the new lock state, selected
  assert.deepEqual(plain(home.getWalls()), [previous, a, b]);
  assert.equal(a.getLevel(), level);
  assert.equal(a.getWallAtEnd(), b);
  assert.equal(home.isBasePlanLocked(), false);
  assert.deepEqual(plain(home.getSelectedItems()), [a, b]);
});

test('PlanController.RoomsCreationUndoableEdit(PlanController, UserPreferences, Selectable[], boolean, boolean, Room[], int[], Level, boolean) deletes the rooms on undo and adds them at their indices on redo (PC:6447-6485)', () => {
  const { home, controller } = setUp();
  const level = new Level('L', 0, 12, 250);
  home.addLevel(level);
  const first = squareRoom();
  const second = squareRoom();
  home.addRoom(first);
  home.addRoom(second);
  const edit = new PlanController.RoomsCreationUndoableEdit(controller, preferences, pageArray(page, []), false, false,
    pageArray(page, [first, second]), pageArray(page, [0, 1]), level, true);
  assert.equal(edit.getPresentationName(), 'undoCreateRoomsName'); // PC:6461
  edit.undo(); // PC:6473-6477
  assert.equal(home.getRooms().length, 0);
  assert.equal(home.isBasePlanLocked(), false);
  edit.redo(); // PC:6480-6484
  assert.deepEqual(plain(home.getRooms()), [first, second]);
  assert.equal(first.getLevel(), level);
  assert.equal(home.isBasePlanLocked(), true);
  assert.deepEqual(plain(home.getSelectedItems()), [first, second]);
});

test('PlanController.DimensionLinesCreationUndoableEdit(PlanController, UserPreferences, Selectable[], boolean, boolean, DimensionLine[], Level, boolean) deletes the lines on undo and adds them on redo (PC:6575-6610)', () => {
  const { home, controller } = setUp();
  const level = new Level('L', 0, 12, 250);
  home.addLevel(level);
  const line = new DimensionLine(0, 0, 100, 0, 20);
  home.addDimensionLine(line);
  const edit = new PlanController.DimensionLinesCreationUndoableEdit(controller, preferences, pageArray(page, []), false, false,
    pageArray(page, [line]), level, true);
  assert.equal(edit.getPresentationName(), 'undoCreateDimensionLinesName'); // PC:6587
  edit.undo(); // PC:6598-6602
  assert.equal(home.getDimensionLines().length, 0);
  assert.equal(home.isBasePlanLocked(), false);
  edit.redo(); // PC:6605-6609
  assert.deepEqual(plain(home.getDimensionLines()), [line]);
  assert.equal(line.getLevel(), level);
  assert.equal(home.isBasePlanLocked(), true);
  assert.deepEqual(plain(home.getSelectedItems()), [line]);
});

test('PlanController.PolylinesCreationUndoableEdit(PlanController, UserPreferences, Selectable[], boolean, boolean, Polyline[], int[], Level, boolean) deletes the polylines on undo and adds them at their indices on redo (PC:6686-6724)', () => {
  const { home, controller } = setUp();
  const level = new Level('L', 0, 12, 250);
  home.addLevel(level);
  const polyline = new Polyline(pageArray(page, [[0, 0], [10, 0]]));
  home.addPolyline(polyline);
  const edit = new PlanController.PolylinesCreationUndoableEdit(controller, preferences, pageArray(page, []), false, false,
    pageArray(page, [polyline]), pageArray(page, [0]), level, true);
  assert.equal(edit.getPresentationName(), 'undoCreatePolylinesName'); // PC:6700
  edit.undo(); // PC:6712-6716
  assert.equal(home.getPolylines().length, 0);
  assert.equal(home.isBasePlanLocked(), false);
  edit.redo(); // PC:6719-6723
  assert.deepEqual(plain(home.getPolylines()), [polyline]);
  assert.equal(polyline.getLevel(), level);
  assert.equal(home.isBasePlanLocked(), true);
  assert.deepEqual(plain(home.getSelectedItems()), [polyline]);
});

test('PlanController.LabelsCreationUndoableEdit(PlanController, UserPreferences, Selectable[], boolean, boolean, Label[], Level, boolean) deletes the labels on undo and adds them on redo (PC:6813-6848)', () => {
  const { home, controller } = setUp();
  const level = new Level('L', 0, 12, 250);
  home.addLevel(level);
  const label = new Label('Text', 5, 5);
  home.addLabel(label);
  const edit = new PlanController.LabelsCreationUndoableEdit(controller, preferences, pageArray(page, []), false, false,
    pageArray(page, [label]), level, true);
  assert.equal(edit.getPresentationName(), 'undoCreateLabelsName'); // PC:6825
  edit.undo(); // PC:6836-6840
  assert.equal(home.getLabels().length, 0);
  assert.equal(home.isBasePlanLocked(), false);
  edit.redo(); // PC:6843-6847
  assert.deepEqual(plain(home.getLabels()), [label]);
  assert.equal(label.getLevel(), level);
  assert.equal(home.isBasePlanLocked(), true);
  assert.deepEqual(plain(home.getSelectedItems()), [label]);
});

test('PlanController.LabelRotationUndoableEdit(PlanController, UserPreferences, float, Label, float) sets the old angle on undo and the new one on redo (PC:6888-6916)', () => {
  const { home, controller } = setUp();
  const label = new Label('Text', 5, 5);
  home.addLabel(label);
  label.setAngle(1);
  const edit = new PlanController.LabelRotationUndoableEdit(controller, preferences, 0, label, 1);
  assert.equal(edit.getPresentationName(), 'undoLabelRotationName'); // PC:6896
  edit.undo(); // PC:6904-6908
  assert.equal(label.getAngle(), 0);
  assert.deepEqual(plain(home.getSelectedItems()), [label]);
  edit.redo(); // PC:6911-6915
  assert.equal(label.getAngle(), 1);
});

test('PlanController.LabelElevationModificationUndoableEdit(PlanController, UserPreferences, float, Label, float) is named after the direction and sets the old elevation on undo (PC:6932-6963)', () => {
  const { home, controller } = setUp();
  const label = new Label('Text', 5, 5);
  home.addLabel(label);
  label.setElevation(30);
  const raise = new PlanController.LabelElevationModificationUndoableEdit(controller, preferences, 10, label, 30);
  assert.equal(raise.getPresentationName(), 'undoLabelRaiseName'); // PC:6940-6943: old < new
  const lower = new PlanController.LabelElevationModificationUndoableEdit(controller, preferences, 40, label, 30);
  assert.equal(lower.getPresentationName(), 'undoLabelLowerName');
  raise.undo(); // PC:6951-6955
  assert.equal(label.getElevation(), 10);
  assert.deepEqual(plain(home.getSelectedItems()), [label]);
  raise.redo(); // PC:6958-6962
  assert.equal(label.getElevation(), 30);
});

test('PlanController.ItemsMovingUndoableEdit(PlanController, UserPreferences, Selectable[], boolean, Selectable[], float, float) moves the items back and selects the old selection on undo, and moves them on redo (PC:6987-7031)', () => {
  const { home, controller } = setUp();
  const wall = new Wall(0, 0, 100, 0, 7.5, 250);
  const other = new Wall(0, 50, 100, 50, 7.5, 250);
  home.addWall(wall);
  home.addWall(other);
  wall.move(30, 40); // what the move did before posting
  const edit = new PlanController.ItemsMovingUndoableEdit(controller, preferences, pageArray(page, [other]), true, pageArray(page, [wall]), 30, 40);
  assert.equal(edit.getPresentationName(), 'undoMoveSelectionName'); // PC:6998
  edit.undo(); // PC:7008-7011: -dx, -dy, the old selection, the all-levels flag
  assert.deepEqual([wall.getXStart(), wall.getYStart()], [0, 0]);
  assert.deepEqual(plain(home.getSelectedItems()), [other]);
  assert.equal(home.isAllLevelsSelection(), true);
  edit.redo(); // PC:7014-7017: the moved items are selected
  assert.deepEqual([wall.getXStart(), wall.getYStart()], [30, 40]);
  assert.deepEqual(plain(home.getSelectedItems()), [wall]);
});

test('PlanController.PieceOfFurnitureMovingUndoableEdit(PlanController, UserPreferences, float, float, float, boolean, HomePieceOfFurniture, float, float, float, float, float) moves the piece and restores its angle and elevation, and the depth and wall binding of a door or window (PC:7059-7122)', () => {
  const { home, controller } = setUp();
  const chair = piece('Chair', 100, 100);
  home.addPieceOfFurniture(chair);
  chair.move(10, 20); // after the move (PC:7043-7045)
  chair.setAngle(1);
  chair.setElevation(5);
  const edit = new PlanController.PieceOfFurnitureMovingUndoableEdit(controller, preferences, 0, 40, 0, false, chair, 10, 20, 1, 40, 5);
  assert.equal(edit.getPresentationName(), 'undoMoveSelectionName'); // PC:7076
  edit.undo(); // PC:7091-7106
  assert.deepEqual([chair.getX(), chair.getY(), chair.getAngle(), chair.getElevation()], [100, 100, 0, 0]);
  assert.deepEqual(plain(home.getSelectedItems()), [chair]);
  edit.redo(); // PC:7109-7121
  assert.deepEqual([chair.getX(), chair.getY(), chair.getAngle(), chair.getElevation()], [110, 120, 1, 5]);
  // a door or window also gets its depth and its wall binding back (PC:7095-7104)
  const door = new page.HomeDoorOrWindow(new page.CatalogDoorOrWindow('Door', null, null, 90, 10, 200, 0, true, 1, 0, pageArray(page, []), null, null, 0, 0, null, 0, 0, 1, false));
  door.setX(0);
  door.setY(0);
  home.addPieceOfFurniture(door);
  door.setDepth(25);
  door.setBoundToWall(true);
  const doorEdit = new PlanController.PieceOfFurnitureMovingUndoableEdit(controller, preferences, 0, 10, 0, false, door, 0, 0, 0, 25, 0);
  doorEdit.undo();
  assert.equal(door.getDepth(), 10);
  assert.equal(door.isBoundToWall(), false);
  doorEdit.redo();
  assert.equal(door.getDepth(), 25);
});

test('PlanController.DuplicationStartUndoableEdit(PlanController, Selectable[], boolean) selects the previous items on undo, and DuplicationEndUndoableEdit(PlanController, UserPreferences, Selectable[]) selects the duplicated ones on redo (PC:7163-7199)', () => {
  const { home, controller } = setUp();
  const a = new Wall(0, 0, 100, 0, 7.5, 250);
  const b = new Wall(0, 50, 100, 50, 7.5, 250);
  home.addWall(a);
  home.addWall(b);
  const start = new PlanController.DuplicationStartUndoableEdit(controller, pageArray(page, [a]), true);
  const end = new PlanController.DuplicationEndUndoableEdit(controller, preferences, pageArray(page, [b]));
  assert.equal(end.getPresentationName(), 'undoDuplicateSelectionName'); // PC:7189
  home.setSelectedItems(pageArray(page, [b]));
  start.undo(); // PC:7175-7178: the old selection, with the all-levels flag
  assert.deepEqual(plain(home.getSelectedItems()), [a]);
  assert.equal(home.isAllLevelsSelection(), true);
  end.undo(); // not overridden: AbstractUndoableEdit
  end.redo(); // PC:7195-7198
  assert.deepEqual(plain(home.getSelectedItems()), [b]);
  assert.equal(start.getPresentationName(), ''); // extends AbstractUndoableEdit, not LocalizedUndoableEdit (PC:7163): no name
});

test('PlanController.WallResizingUndoableEdit(PlanController, UserPreferences, float, float, Wall, boolean, float, float) moves the start or end point back on undo and again on redo (PC:7224-7258)', () => {
  const { home, controller } = setUp();
  const wall = new Wall(0, 0, 100, 0, 7.5, 250);
  home.addWall(wall);
  wall.setXEnd(150);
  wall.setYEnd(20);
  const end = new PlanController.WallResizingUndoableEdit(controller, preferences, 100, 0, wall, false, 150, 20);
  assert.equal(end.getPresentationName(), 'undoWallResizeName'); // PC:7235
  end.undo(); // PC:7246-7250
  assert.deepEqual([wall.getXEnd(), wall.getYEnd()], [100, 0]);
  assert.deepEqual(plain(home.getSelectedItems()), [wall]);
  end.redo(); // PC:7253-7257
  assert.deepEqual([wall.getXEnd(), wall.getYEnd()], [150, 20]);
  const start = new PlanController.WallResizingUndoableEdit(controller, preferences, 0, 0, wall, true, -10, 5);
  wall.setXStart(-10); // the start point as the resize left it
  wall.setYStart(5);
  start.undo(); // the start point (startPoint = true) goes back, the end point stays
  assert.deepEqual([wall.getXStart(), wall.getYStart(), wall.getXEnd()], [0, 0, 150]);
  start.redo();
  assert.deepEqual([wall.getXStart(), wall.getYStart()], [-10, 5]);
});

test('PlanController.WallArcExtentModificationUndoableEdit(PlanController, UserPreferences, Float, Wall, Float) sets the old arc extent on undo and the new one on redo (PC:7275-7303)', () => {
  const { home, controller } = setUp();
  const wall = new Wall(0, 0, 100, 0, 7.5, 250);
  home.addWall(wall);
  wall.setArcExtent(0.75);
  const edit = new PlanController.WallArcExtentModificationUndoableEdit(controller, preferences, null, wall, 0.75);
  assert.equal(edit.getPresentationName(), 'undoWallArcExtentName'); // PC:7283
  edit.undo(); // PC:7291-7295
  assert.equal(wall.getArcExtent(), null);
  assert.deepEqual(plain(home.getSelectedItems()), [wall]);
  edit.redo(); // PC:7298-7302
  assert.equal(wall.getArcExtent(), 0.75);
});

// The edits that set a property to its old value on undo and to its new one on redo, each through the Java undo() and redo() bodies
// cited per row. A row makes the item, sets it to its "after" state (what the controller had done before posting the edit), builds the
// edit with the Java construction site's arguments, and gives the values to read, before and after.
const lightCatalog = () => new page.CatalogLight('lamp-1', 'Lamp', 'A lamp', null, pageArray(page, []), null, null,
  new page.URLContent('test://icon.png'), null, new page.URLContent('test://lamp.obj'), 20, 21, 60, 5, 1, true,
  pageArray(page, [new page.LightSource(0.25, 0.5, 0.75, 0xFFFFFF, 10)]), null, null, false, null, 'eTeks', true, true, true, true, null, null, null);
const propertyEdits = [
  ['RoomResizingUndoableEdit', 'PlanController, UserPreferences, float, float, Room, int, float, float', 'undoRoomResizeName', 'PC:7323-7357', (home, c) => {
    const room = squareRoom();
    home.addRoom(room);
    room.setPoint(150, -10, 1); // moveRoomPoint (PC:7347, 7354)
    return { item: room, edit: new PlanController.RoomResizingUndoableEdit(c, preferences, 100, 0, room, 1, 150, -10),
      read: () => plain(plain(room.getPoints())[1]), before: [100, 0], after: [150, -10] };
  }],
  ['RoomNameOffsetModificationUndoableEdit', 'PlanController, UserPreferences, float, float, Room, float, float', 'undoRoomNameOffsetName', 'PC:7376-7411', (home, c) => {
    const room = squareRoom();
    home.addRoom(room);
    room.setNameXOffset(5);
    room.setNameYOffset(-7);
    return { item: room, edit: new PlanController.RoomNameOffsetModificationUndoableEdit(c, preferences, 0, -40, room, 5, -7),
      read: () => [room.getNameXOffset(), room.getNameYOffset()], before: [0, -40], after: [5, -7] };
  }],
  ['RoomNameRotationUndoableEdit', 'PlanController, UserPreferences, float, Room, float', 'undoRoomNameRotationName', 'PC:7427-7455', (home, c) => {
    const room = squareRoom();
    home.addRoom(room);
    room.setNameAngle(1);
    return { item: room, edit: new PlanController.RoomNameRotationUndoableEdit(c, preferences, 0, room, 1),
      read: () => [room.getNameAngle()], before: [0], after: [1] };
  }],
  ['RoomAreaOffsetModificationUndoableEdit', 'PlanController, UserPreferences, float, float, Room, float, float', 'undoRoomAreaOffsetName', 'PC:7474-7509', (home, c) => {
    const room = squareRoom();
    home.addRoom(room);
    room.setAreaXOffset(3);
    room.setAreaYOffset(4);
    return { item: room, edit: new PlanController.RoomAreaOffsetModificationUndoableEdit(c, preferences, 0, 0, room, 3, 4),
      read: () => [room.getAreaXOffset(), room.getAreaYOffset()], before: [0, 0], after: [3, 4] };
  }],
  ['RoomAreaRotationUndoableEdit', 'PlanController, UserPreferences, float, Room, float', 'undoRoomAreaRotationName', 'PC:7525-7553', (home, c) => {
    const room = squareRoom();
    home.addRoom(room);
    room.setAreaAngle(2);
    return { item: room, edit: new PlanController.RoomAreaRotationUndoableEdit(c, preferences, 0, room, 2),
      read: () => [room.getAreaAngle()], before: [0], after: [2] };
  }],
  ['PieceOfFurnitureRotationUndoableEdit', 'PlanController, UserPreferences, float, boolean, HomePieceOfFurniture, float', 'undoPieceOfFurnitureRotationName', 'PC:7571-7605', (home, c) => {
    const chair = piece('Chair');
    home.addPieceOfFurniture(chair);
    chair.setAngle(1);
    return { item: chair, edit: new PlanController.PieceOfFurnitureRotationUndoableEdit(c, preferences, 0, false, chair, 1),
      read: () => [chair.getAngle()], before: [0], after: [1] };
  }],
  ['PieceOfFurniturePitchRotationUndoableEdit', 'PlanController, UserPreferences, float, float, float, float, HomePieceOfFurniture, float, float, float, float', 'undoPieceOfFurnitureRotationName', 'PC:7623-7677', (home, c) => {
    const chair = piece('Chair');
    home.addPieceOfFurniture(chair);
    c.setPieceOfFurniturePitch(chair, 0.5, 41, 42, 43); // the state after (PC:7669-7676)
    return { item: chair, edit: new PlanController.PieceOfFurniturePitchRotationUndoableEdit(c, preferences, 0, 40, 40, 90, chair, 0.5, 41, 42, 43),
      read: () => [chair.getPitch(), chair.getWidthInPlan(), chair.getDepthInPlan(), chair.getHeightInPlan()], before: [0, 40, 40, 90], after: [0.5, 41, 42, 43] };
  }],
  ['PieceOfFurnitureRollRotationUndoableEdit', 'PlanController, UserPreferences, float, float, float, float, HomePieceOfFurniture, float, float, float, float', 'undoPieceOfFurnitureRotationName', 'PC:7695-7749', (home, c) => {
    const chair = piece('Chair');
    home.addPieceOfFurniture(chair);
    c.setPieceOfFurnitureRoll(chair, 0.5, 41, 42, 43); // the state after (PC:7741-7748)
    return { item: chair, edit: new PlanController.PieceOfFurnitureRollRotationUndoableEdit(c, preferences, 0, 40, 40, 90, chair, 0.5, 41, 42, 43),
      read: () => [chair.getRoll(), chair.getWidthInPlan(), chair.getDepthInPlan(), chair.getHeightInPlan()], before: [0, 40, 40, 90], after: [0.5, 41, 42, 43] };
  }],
  ['PieceOfFurnitureElevationModificationUndoableEdit', 'PlanController, UserPreferences, float, HomePieceOfFurniture, float', 'undoPieceOfFurnitureRaiseName', 'PC:7765-7796', (home, c) => {
    const chair = piece('Chair');
    home.addPieceOfFurniture(chair);
    chair.setElevation(30);
    return { item: chair, edit: new PlanController.PieceOfFurnitureElevationModificationUndoableEdit(c, preferences, 10, chair, 30),
      read: () => [chair.getElevation()], before: [10], after: [30],
      lowerEdit: new PlanController.PieceOfFurnitureElevationModificationUndoableEdit(c, preferences, 50, chair, 30), lowerKey: 'undoPieceOfFurnitureLowerName' }; // PC:7773-7776
  }],
  ['LightPowerModificationUndoableEdit', 'PlanController, UserPreferences, float, HomeLight, float', 'undoLightPowerModificationName', 'PC:7934-7962', (home, c) => {
    const light = new page.HomeLight(lightCatalog());
    home.addPieceOfFurniture(light);
    light.setPower(0.75);
    return { item: light, edit: new PlanController.LightPowerModificationUndoableEdit(c, preferences, 0.5, light, 0.75),
      read: () => [light.getPower()], before: [0.5], after: [0.75] };
  }],
  ['PieceOfFurnitureNameOffsetModificationUndoableEdit', 'PlanController, UserPreferences, float, float, HomePieceOfFurniture, float, float', 'undoPieceOfFurnitureNameOffsetName', 'PC:7982-8017', (home, c) => {
    const chair = piece('Chair');
    home.addPieceOfFurniture(chair);
    chair.setNameXOffset(6);
    chair.setNameYOffset(-8);
    return { item: chair, edit: new PlanController.PieceOfFurnitureNameOffsetModificationUndoableEdit(c, preferences, 0, -10, chair, 6, -8),
      read: () => [chair.getNameXOffset(), chair.getNameYOffset()], before: [0, -10], after: [6, -8] };
  }],
  ['PieceOfFurnitureNameRotationUndoableEdit', 'PlanController, UserPreferences, float, HomePieceOfFurniture, float', 'undoPieceOfFurnitureNameRotationName', 'PC:8034-8062', (home, c) => {
    const chair = piece('Chair');
    home.addPieceOfFurniture(chair);
    chair.setNameAngle(1.5);
    return { item: chair, edit: new PlanController.PieceOfFurnitureNameRotationUndoableEdit(c, preferences, 0, chair, 1.5),
      read: () => [chair.getNameAngle()], before: [0], after: [1.5] };
  }],
  ['DimensionLineOffsetModificationUndoableEdit', 'PlanController, UserPreferences, float, DimensionLine, float', 'undoDimensionLineOffsetName', 'PC:8150-8178', (home, c) => {
    const line = new DimensionLine(0, 0, 100, 0, 20);
    home.addDimensionLine(line);
    line.setOffset(35);
    return { item: line, edit: new PlanController.DimensionLineOffsetModificationUndoableEdit(c, preferences, 20, line, 35),
      read: () => [line.getOffset()], before: [20], after: [35] };
  }],
  ['DimensionLinePitchRotationUndoableEdit', 'PlanController, UserPreferences, float, DimensionLine, float', 'undoDimensionLineRotationName', 'PC:8194-8222', (home, c) => {
    const line = new DimensionLine(0, 0, 100, 0, 20);
    home.addDimensionLine(line);
    line.setPitch(0.5);
    return { item: line, edit: new PlanController.DimensionLinePitchRotationUndoableEdit(c, preferences, 0, line, 0.5),
      read: () => [line.getPitch()], before: [0], after: [0.5] };
  }],
  ['DimensionLineHeightResizingUndoableEdit', 'PlanController, UserPreferences, float, DimensionLine, float', 'undoDimensionLineHeightResizeName', 'PC:8238-8266', (home, c) => {
    const line = new DimensionLine(0, 0, 0, 100, 0, 0, 20);
    home.addDimensionLine(line);
    line.setElevationEnd(60);
    return { item: line, edit: new PlanController.DimensionLineHeightResizingUndoableEdit(c, preferences, 0, line, 60),
      read: () => [line.getElevationEnd() - line.getElevationStart()], before: [0], after: [60] };
  }],
  ['DimensionLineElevationModificationUndoableEdit', 'PlanController, UserPreferences, float, DimensionLine, float', 'undoDimensionLineRaiseName', 'PC:8282-8313', (home, c) => {
    const line = new DimensionLine(0, 0, 0, 100, 0, 0, 20);
    home.addDimensionLine(line);
    line.setElevationStart(40);
    return { item: line, edit: new PlanController.DimensionLineElevationModificationUndoableEdit(c, preferences, 10, line, 40),
      read: () => [line.getElevationStart()], before: [10], after: [40],
      lowerEdit: new PlanController.DimensionLineElevationModificationUndoableEdit(c, preferences, 90, line, 40), lowerKey: 'undoDimensionLineLowerName' }; // PC:8290-8293
  }],
  ['PolylineResizingUndoableEdit', 'PlanController, UserPreferences, float, float, Polyline, int, float, float', 'undoPolylineResizeName', 'PC:8332-8366', (home, c) => {
    const polyline = new Polyline(pageArray(page, [[0, 0], [10, 0], [10, 10]]));
    home.addPolyline(polyline);
    polyline.setPoint(25, 5, 1);
    return { item: polyline, edit: new PlanController.PolylineResizingUndoableEdit(c, preferences, 10, 0, polyline, 1, 25, 5),
      read: () => plain(plain(polyline.getPoints())[1]), before: [10, 0], after: [25, 5] };
  }],
  ['CompassRotationUndoableEdit', 'PlanController, UserPreferences, float, Compass, float', 'undoCompassRotationName', 'PC:8383-8411', (home, c) => {
    const compass = home.getCompass();
    compass.setNorthDirection(1);
    return { item: compass, edit: new PlanController.CompassRotationUndoableEdit(c, preferences, 0, compass, 1),
      read: () => [compass.getNorthDirection()], before: [0], after: [1] };
  }],
  ['CompassResizingUndoableEdit', 'PlanController, UserPreferences, float, Compass, float', 'undoCompassResizeName', 'PC:8428-8456', (home, c) => {
    const compass = home.getCompass();
    compass.setDiameter(120);
    return { item: compass, edit: new PlanController.CompassResizingUndoableEdit(c, preferences, 100, compass, 120),
      read: () => [compass.getDiameter()], before: [100], after: [120] };
  }],
];
for (const [cls, signature, key, cite, make] of propertyEdits) {
  test(`PlanController.${cls}(${signature}) sets the old values on undo and the new ones on redo, and selects the item (${cite})`, () => {
    const { home, controller } = setUp();
    const row = make(home, controller);
    assert.equal(row.edit.getPresentationName(), key);
    assert.deepEqual(row.read(), row.after);
    row.edit.undo();
    assert.deepEqual(row.read(), row.before);
    assert.deepEqual(plain(home.getSelectedItems()), [row.item]);
    home.setSelectedItems(pageArray(page, []));
    row.edit.redo();
    assert.deepEqual(row.read(), row.after);
    assert.deepEqual(plain(home.getSelectedItems()), [row.item]);
    if (row.lowerEdit) {
      assert.equal(row.lowerEdit.getPresentationName(), row.lowerKey);
    }
  });
}

test('PlanController.DimensionLineResizingUndoableEdit(PlanController, UserPreferences, float, float, DimensionLine, float, float, boolean, boolean) moves the point back on undo, and for a reversed line swaps its ends first (PC:8087-8134, 6124-6145)', () => {
  const { home, controller } = setUp();
  const line = new DimensionLine(0, 0, 100, 0, 20);
  home.addDimensionLine(line);
  const ends = () => [line.getXStart(), line.getYStart(), line.getXEnd(), line.getYEnd(), line.getOffset()];
  // the end point moved from (100, 0) to (150, 30) (startPoint = false, not reversed)
  line.setXEnd(150);
  line.setYEnd(30);
  const moved = new PlanController.DimensionLineResizingUndoableEdit(controller, preferences, 100, 0, line, 150, 30, false, false);
  assert.equal(moved.getPresentationName(), 'undoDimensionLineResizeName'); // PC:8100
  moved.undo(); // PC:8112-8121
  assert.deepEqual(ends(), [0, 0, 100, 0, 20]);
  assert.deepEqual(plain(home.getSelectedItems()), [line]);
  moved.redo(); // PC:8124-8133
  assert.deepEqual(ends(), [0, 0, 150, 30, 20]);
  // reversed: the redo moves the point of the other end (!startPoint) to the new position, then swaps the ends (PC:8126-8128);
  // the line starts as (0, 0) - (100, 0), offset 20, and the dragged start point goes to (-30, 10)
  const swapped = new DimensionLine(0, 0, 100, 0, 20);
  home.addDimensionLine(swapped);
  const reversed = new PlanController.DimensionLineResizingUndoableEdit(controller, preferences, 100, 0, swapped, -30, 10, true, true);
  swapped.setXEnd(-30); // the state the controller left: that redo's result (PC:8127-8128, 6137-6145)
  swapped.setYEnd(10);
  swapped.setXStart(-30);
  swapped.setYStart(10);
  swapped.setXEnd(0);
  swapped.setYEnd(0);
  swapped.setOffset(-20);
  reversed.undo(); // PC:8114-8116: swapped back (offset negated again), then the old point restored as the other end
  assert.deepEqual([swapped.getXStart(), swapped.getYStart(), swapped.getXEnd(), swapped.getYEnd(), swapped.getOffset()], [0, 0, 100, 0, 20]);
  reversed.redo(); // PC:8126-8128
  assert.deepEqual([swapped.getXStart(), swapped.getYStart(), swapped.getXEnd(), swapped.getYEnd(), swapped.getOffset()], [-30, 10, 0, 0, -20]);
});

test('PlanController.ResizedPieceOfFurniture(HomePieceOfFurniture) keeps the position and size of a piece (and of the pieces of a group) and resets them (PC:8642-8766)', () => {
  const chair = piece('Chair', 50, 60);
  const resized = new PlanController.ResizedPieceOfFurniture(chair);
  assert.equal(resized.getPieceOfFurniture(), chair); // PC:8689-8691
  assert.deepEqual([resized.getWidth(), resized.getDepth(), resized.getHeight()], [40, 40, 90]); // PC:8660-8662, 8693-8703
  assert.equal(resized.isDoorOrWindowBoundToWall(), false); // PC:8663-8664: not a door or window
  chair.setX(80);
  chair.setY(90);
  chair.setWidth(80);
  chair.setDepth(60);
  chair.setHeight(120);
  resized.reset(); // PC:8709-8715
  assert.deepEqual([chair.getX(), chair.getY(), chair.getWidth(), chair.getDepth(), chair.getHeight()], [50, 60, 40, 40, 90]);
  // a group: the pieces' own positions and sizes come back too (PC:8665-8686, 8716-8728)
  const a = piece('A', 10, 10);
  const b = piece('B', 90, 10);
  const group = new page.HomeFurnitureGroup(pageArray(page, [a, b]), 'Group');
  const groupResized = new PlanController.ResizedPieceOfFurniture(group);
  assert.equal(groupResized.getWidth(), group.getWidth());
  const widthBefore = group.getWidth();
  group.setWidth(widthBefore * 2);
  groupResized.reset();
  assert.equal(group.getWidth(), widthBefore);
  assert.deepEqual([a.getX(), b.getX(), a.getWidth(), b.getWidth()], [10, 90, 40, 40]);
  // a door or window records its wall binding (PC:8663-8664, 8713-8715)
  const door = new page.HomeDoorOrWindow(new page.CatalogDoorOrWindow('Door', null, null, 90, 10, 200, 0, true, 1, 0, pageArray(page, []), null, null, 0, 0, null, 0, 0, 1, false));
  door.setBoundToWall(true);
  const doorResized = new PlanController.ResizedPieceOfFurniture(door);
  assert.equal(doorResized.isDoorOrWindowBoundToWall(), true);
  door.setBoundToWall(false);
  doorResized.reset();
  assert.equal(door.isBoundToWall(), true);
});

test('PlanController.PieceOfFurnitureResizingUndoableEdit(PlanController, UserPreferences, String, boolean, ResizedPieceOfFurniture, float, float, float, float, float) resets the size on undo and applies the new position and size on redo (PC:7834-7879, 7882-7918)', () => {
  const { home, controller } = setUp();
  const chair = piece('Chair', 50, 60);
  home.addPieceOfFurniture(chair);
  const resized = new PlanController.ResizedPieceOfFurniture(chair); // the state before the resize
  controller.setPieceOfFurnitureSize(resized, 80, 60, 120); // the state after (PC:7882-7896)
  chair.setX(55);
  chair.setY(65);
  const edit = new PlanController.PieceOfFurnitureResizingUndoableEdit(controller, preferences, 'undoPieceOfFurnitureHeightResizeName', false, resized, 55, 65, 80, 60, 120);
  assert.equal(edit.getPresentationName(), 'undoPieceOfFurnitureHeightResizeName'); // PC:7847: the key it is given
  edit.undo(); // PC:7859-7863
  assert.deepEqual([chair.getX(), chair.getY(), chair.getWidth(), chair.getDepth(), chair.getHeight()], [50, 60, 40, 40, 90]);
  assert.deepEqual(plain(home.getSelectedItems()), [chair]);
  edit.redo(); // PC:7866-7876
  assert.deepEqual([chair.getX(), chair.getY(), chair.getWidth(), chair.getDepth(), chair.getHeight()], [55, 65, 80, 60, 120]);
});

test('PlanController.Mode(String) is a protected constructor of a class that is not an enumeration, keeping the name as name() and toString() (PC:90-112)', () => {
  const { Mode } = PlanController;
  class ExtraMode extends Mode {
    constructor() {
      super('EXTRA'); // PC:100: protected, so a subclass calls it
    }
  }
  const mode = new ExtraMode();
  assert.equal(mode.name(), 'EXTRA'); // PC:104-106
  assert.equal(mode.toString(), 'EXTRA'); // PC:108-111
  assert.equal(Mode.SELECTION.name(), 'SELECTION'); // PC:90-96: the predefined modes
  assert.equal(Mode.LABEL_CREATION.name(), 'LABEL_CREATION');
});

test('PlanController.ControllerState() does nothing by default, and ControllerStateDecorator(ControllerState) forwards every call to its state (PC:9247-9407)', () => {
  const calls = [];
  const mode = PlanController.Mode.SELECTION; // a predefined mode: the constructor is protected (PC:100)
  class RecordingState extends PlanController.ControllerState {
    getMode() { return mode; }
    enter() { calls.push(['enter']); }
    exit() { calls.push(['exit']); }
    setMode(value) { calls.push(['setMode', value]); }
    isModificationState() { return true; }
    isBasePlanModificationState() { return true; }
    deleteSelection() { calls.push(['deleteSelection']); }
    escape() { calls.push(['escape']); }
    moveSelection(dx, dy) { calls.push(['moveSelection', dx, dy]); }
    toggleMagnetism(value) { calls.push(['toggleMagnetism', value]); }
    setAlignmentActivated(value) { calls.push(['setAlignmentActivated', value]); }
    setDuplicationActivated(value) { calls.push(['setDuplicationActivated', value]); }
    setEditionActivated(value) { calls.push(['setEditionActivated', value]); }
    updateEditableProperty(field, value) { calls.push(['updateEditableProperty', field, value]); }
    pressMouse(...args) { calls.push(['pressMouse', ...args]); }
    releaseMouse(x, y) { calls.push(['releaseMouse', x, y]); }
    moveMouse(x, y) { calls.push(['moveMouse', x, y]); }
    zoom(factor) { calls.push(['zoom', factor]); }
  }
  // the defaults of ControllerState (PC:9248-9302): nothing happens, a state is not a modification state
  class BareState extends PlanController.ControllerState {
    getMode() { return mode; }
  }
  const bare = new BareState();
  assert.equal(bare.isModificationState(), false); // PC:9259-9261
  assert.equal(bare.isBasePlanModificationState(), false); // PC:9263-9265
  for (const result of [bare.enter(), bare.exit(), bare.setMode(mode), bare.deleteSelection(), bare.escape(), bare.moveSelection(1, 2),
    bare.toggleMagnetism(true), bare.setAlignmentActivated(true), bare.setDuplicationActivated(true), bare.setEditionActivated(true),
    bare.updateEditableProperty('X', 1), bare.pressMouse(1, 2, 1, false, false), bare.releaseMouse(1, 2), bare.moveMouse(1, 2), bare.zoom(2)]) {
    assert.equal(result, undefined);
  }
  // the decorator (PC:9309-9407)
  class Decorator extends PlanController.ControllerStateDecorator {}
  const decorator = new Decorator(new RecordingState());
  decorator.enter();
  decorator.exit();
  decorator.setMode('M');
  decorator.deleteSelection();
  decorator.escape();
  decorator.moveSelection(3, 4);
  decorator.toggleMagnetism(true);
  decorator.setAlignmentActivated(true);
  decorator.setDuplicationActivated(false);
  decorator.setEditionActivated(true);
  decorator.updateEditableProperty('LENGTH', 5);
  decorator.pressMouse(1, 2, 3, true, false);
  decorator.releaseMouse(6, 7);
  decorator.moveMouse(8, 9);
  decorator.zoom(2);
  assert.equal(decorator.getMode(), mode);
  assert.equal(decorator.isModificationState(), true);
  assert.equal(decorator.isBasePlanModificationState(), true);
  assert.deepEqual(calls, [['enter'], ['exit'], ['setMode', 'M'], ['deleteSelection'], ['escape'], ['moveSelection', 3, 4], ['toggleMagnetism', true],
    ['setAlignmentActivated', true], ['setDuplicationActivated', false], ['setEditionActivated', true], ['updateEditableProperty', 'LENGTH', 5],
    ['pressMouse', 1, 2, 3, true, false], ['releaseMouse', 6, 7], ['moveMouse', 8, 9], ['zoom', 2]]);
});

const near = (actual, expected, delta = 0.01) => assert.ok(Math.abs(actual - expected) < delta, `${actual} is not ${expected}`);

test('PlanController.PointWithAngleMagnetism(float, float, float, float, LengthUnit, float) magnetizes a point to the 15 degree directions and to lengths (PC:8869-8890)', () => {
  const { PointWithAngleMagnetism } = PlanController;
  const unit = page.LengthUnit.CENTIMETER;
  // PC:8893-8896: same x: only the length is magnetized, and the point keeps its side of the start. With maxLengthDelta 0.3 the
  // the precision is 0.5 (LengthUnit.java:1023-1044: 0.3 * 2 = 0.6 > 0.5)
  const vertical = new PointWithAngleMagnetism(10, 10, 10, 30.2, unit, 0.3);
  assert.equal(vertical.getX(), 10);
  near(vertical.getY(), 10 + 20.0, 1e-4); // 20.2 rounded to a multiple of 0.5: 20
  const horizontal = new PointWithAngleMagnetism(10, 10, -5.1, 10, unit, 0.3); // PC:8897-8900: the other side: negative direction
  near(horizontal.getX(), 10 - 15, 1e-4); // 15.1 -> 15
  assert.equal(horizontal.getY(), 10);
  // PC:8901-8962: a point at (100, 80) from (0, 0) (y axis down: angle atan2(-80, 100) = -38.7 degrees) is magnetized to -45 degrees:
  // xEnd2 = 80, xEnd1 = 100, yEnd1 = 57.7, yEnd2 = 80: |80 - 100| = 20 < |57.7 - 80| = 22.3 -> angle2 (-45 degrees), x = 80, so
  // the length is 113.137, magnetized to a multiple of 0.5 (113.5, nearest to 113.137 is 113.0), at -45 degrees
  const angled = new PointWithAngleMagnetism(0, 0, 100, 80, unit, 0.3);
  near(angled.getX(), 113 * Math.cos(Math.PI / 4), 1e-3);
  near(angled.getY(), 113 * Math.sin(Math.PI / 4), 1e-3);
  near(angled.getAngle(), -Math.PI / 4, 1e-6); // PC:8962
});

test('PlanController.PointWithAngleMagnetism(float, float, float, float, LengthUnit, float, int) uses the given number of circle steps (PC:8889-8964)', () => {
  const { PointWithAngleMagnetism } = PlanController;
  const unit = page.LengthUnit.CENTIMETER;
  // four steps: the directions are multiples of 90 degrees only, so (100, 30) from (0, 0) is magnetized to the horizontal one
  const fourSteps = new PointWithAngleMagnetism(0, 0, 100, 30, unit, 0.3, 4);
  near(fourSteps.getY(), 0, 1e-3);
  near(fourSteps.getX(), 100, 1);
  assert.equal(fourSteps.getAngle() === 0 || Math.abs(fourSteps.getAngle()) < 1e-6, true);
  // eight steps (45 degrees): (100, 70) goes to the diagonal
  const eightSteps = new PointWithAngleMagnetism(0, 0, 100, 70, unit, 0.3, 8);
  near(Math.abs(eightSteps.getAngle()), Math.PI / 4, 1e-6);
  near(eightSteps.getX(), eightSteps.getY(), 1e-3);
});

test('PlanController.WallPointWithAngleMagnetism(Wall, float, float, float, float) snaps the point to the abscissa of a wall end within a few pixels (PC:9002-9077)', () => {
  const { home, controller } = setUp((h) => h.addWall(new Wall(100, 200, 100, 300, 7.5, 250)));
  assert.equal(home.getWalls().length, 1);
  // from (0, 0), the point (102, 0): same y so the length is magnetized only (102 -> 102.0), then PC:9014-9020: |102 - 100| < 4 (margin =
  // PIXEL_MARGIN / scale = 4 / 1): xClosestWall = 100, and PC:9073-9075: the abscissa is the wall's
  const magnetized = new PlanController.WallPointWithAngleMagnetism(controller, null, 0, 0, 102, 0);
  assert.equal(magnetized.getX(), 100);
  assert.equal(magnetized.getY(), 0);
  // too far from the wall's abscissa: nothing to snap to
  const far = new PlanController.WallPointWithAngleMagnetism(controller, null, 0, 0, 110, 0);
  assert.equal(far.getX(), 110);
  // the wall being edited is ignored (PC:9013)
  const [wall] = plain(home.getWalls());
  const ignored = new PlanController.WallPointWithAngleMagnetism(controller, wall, 0, 0, 102, 0);
  assert.equal(ignored.getX(), 102);
});

test('PlanController.RoomPointWithAngleMagnetism(Room, int, float, float, float, float) snaps the point to the abscissa of a room point within a few pixels (PC:9092-9170)', () => {
  const { home, controller } = setUp((h) => h.addRoom(new Room(pageArray(page, [[100, 200], [300, 200], [300, 400]]))));
  assert.equal(home.getRooms().length, 1);
  // PC:9106-9111: no edited point (-1): |102 - 100| < margin: the abscissa of the room point is taken (PC:9165-9167)
  const magnetized = new PlanController.RoomPointWithAngleMagnetism(controller, null, -1, 0, 0, 102, 0);
  assert.equal(magnetized.getX(), 100);
  assert.equal(magnetized.getY(), 0);
  const far = new PlanController.RoomPointWithAngleMagnetism(controller, null, -1, 0, 0, 120, 0);
  assert.equal(far.getX(), 120);
  // the edited point itself is ignored (PC:9106: i != editedPointIndex, with more than two points)
  const [room] = plain(home.getRooms());
  const ignored = new PlanController.RoomPointWithAngleMagnetism(controller, room, 0, 0, 0, 102, 0);
  assert.equal(ignored.getX(), 102);
});

test('PlanController.PointMagnetizedToClosestWallOrRoomPoint(float, float) is magnetized to a room point within the selection margin (PC:9175-9186, 9188-9206)', () => {
  const { home, controller } = setUp((h) => h.addRoom(squareRoom()));
  const near1 = new PlanController.PointMagnetizedToClosestWallOrRoomPoint(controller, 2, 1); // PC:9184-9186: no edited room
  assert.equal(near1.isMagnetized(), true); // PC:9200: within margin * margin
  assert.deepEqual([near1.getX(), near1.getY()], [0, 0]); // PC:9215-9218: the closest point of the room
  const far = new PlanController.PointMagnetizedToClosestWallOrRoomPoint(controller, 50, 50);
  assert.equal(far.isMagnetized(), false);
  assert.deepEqual([far.getX(), far.getY()], [50, 50]); // PC:9201-9205
  assert.equal(home.getRooms().length, 1);
});

test('PlanController.PointMagnetizedToClosestWallOrRoomPoint(Room, int, float, float) ignores the point being edited of the edited room (PC:9188-9206)', () => {
  const { home, controller } = setUp((h) => h.addRoom(squareRoom()));
  const [room] = plain(home.getRooms());
  const edited = new PlanController.PointMagnetizedToClosestWallOrRoomPoint(controller, room, 0, 2, 1); // PC:9197: point 0 is ignored
  assert.equal(edited.isMagnetized(), false); // the other points are far
  assert.deepEqual([edited.getX(), edited.getY()], [2, 1]);
  const other = new PlanController.PointMagnetizedToClosestWallOrRoomPoint(controller, room, 1, 2, 1); // point 1 is ignored: point 0 is close
  assert.equal(other.isMagnetized(), true);
  assert.deepEqual([other.getX(), other.getY()], [0, 0]);
});

test('PlanController.AbstractWallState.getWallAngleInDegrees(Wall) is the angle of the wall, or its angle with the wall at its start (PC:10441-10475)', () => {
  const { controller } = setUp();
  class WallState extends PlanController.AbstractWallState {
    getMode() { return null; }
  }
  const state = new WallState(controller);
  // PC:10469-10474: no wall at start: the direction of the wall, y pointing down
  assert.equal(state.getWallAngleInDegrees(new Wall(0, 0, 100, 100, 7.5, 250)), -45);
  assert.equal(state.getWallAngleInDegrees(new Wall(0, 0, 100, 0, 7.5, 250)), 0);
  assert.equal(state.getWallAngleInDegrees(new Wall(5, 5, 5, 5, 7.5, 250)), 0); // PC:10469-10470: a null wall
  // PC:10445, :10469-10474: the overload with the distance of the start point to the end point: 0 gives 0 whatever the wall, any other the direction of the wall
  assert.equal(state.getWallAngleInDegreesWithStartPointToEndPointDistance(new Wall(0, 0, 100, 100, 7.5, 250), 0), 0);
  assert.equal(state.getWallAngleInDegreesWithStartPointToEndPointDistance(new Wall(0, 0, 100, 100, 7.5, 250), 141.42136), -45);
  // PC:10446-10467: with a wall at start the angle between the two: 180 - atan2(cross, dot) of the unit vectors
  const a = new Wall(0, 0, 100, 0, 7.5, 250);
  const b = new Wall(100, 0, 100, 100, 7.5, 250);
  a.setWallAtEnd(b);
  b.setWallAtStart(a);
  assert.equal(state.getWallAngleInDegrees(b), 90); // 180 - atan2(1, 0) = 90
  // PC:10455-10459: the wall at start is joined by its start: its direction is reversed
  const c = new Wall(100, 0, 200, 0, 7.5, 250);
  const d = new Wall(100, 0, 100, 100, 7.5, 250);
  c.setWallAtStart(d);
  d.setWallAtStart(c);
  assert.equal(state.getWallAngleInDegrees(d), -90); // reversed vector (-1, 0): 180 - atan2(-1, 0) = 270, then 270 - 360
});

test('PlanController.pressMouse(float, float, int, boolean, boolean) stores the press with shift for the alignment and the magnetism, and no pointer type (PC:433-465)', () => {
  const { controller } = setUp();
  controller.pressMouse(10, 20, 1, true, false); // shiftDown, duplicationActivated
  assert.deepEqual([controller.getXLastMousePress(), controller.getYLastMousePress()], [10, 20]); // PC:455-456
  assert.equal(controller.wasShiftDownLastMousePress(), true); // PC:459
  assert.equal(controller.wasAlignmentActivatedLastMousePress(), true); // PC:435: alignmentActivated = shiftDown
  assert.equal(controller.wasDuplicationActivatedLastMousePress(), false);
  assert.equal(controller.wasMagnetismToggledLastMousePress(), true); // PC:435: magnetismToggled = shiftDown
  assert.equal(controller.getPointerTypeLastMousePress(), null); // PC:444: the 7-argument shape passes null
  controller.releaseMouse(10, 20);
  controller.pressMouse(30, 40, 1, false, true);
  assert.deepEqual([controller.wasShiftDownLastMousePress(), controller.wasAlignmentActivatedLastMousePress(),
    controller.wasDuplicationActivatedLastMousePress(), controller.wasMagnetismToggledLastMousePress()], [false, false, true, false]);
});

test('PlanController.pressMouse(float, float, int, boolean, boolean, boolean, boolean, PointerType) stores every flag and the pointer type (PC:451-465)', () => {
  const { controller } = setUp();
  controller.pressMouse(15, 25, 2, false, true, true, false, page.View.PointerType.TOUCH);
  assert.deepEqual([controller.getXLastMousePress(), controller.getYLastMousePress()], [15, 25]);
  assert.equal(controller.wasShiftDownLastMousePress(), false);
  assert.equal(controller.wasAlignmentActivatedLastMousePress(), true); // PC:460
  assert.equal(controller.wasDuplicationActivatedLastMousePress(), true); // PC:461
  assert.equal(controller.wasMagnetismToggledLastMousePress(), false); // PC:462
  assert.equal(controller.getPointerTypeLastMousePress(), page.View.PointerType.TOUCH); // PC:463
});

test('PlanController.computeIntersection(float, float, float, float, float, float, float, float) is the crossing of two lines (a vertical one crossing at its abscissa), or the end of the first when they are parallel or nearly (PC:3120-3153)', () => {
  const intersection = (...args) => plain(PlanController.computeIntersection(...args));
  assert.deepEqual(intersection(0, 0, 100, 100, 0, 100, 100, 0), [50, 50]); // PC:3143-3149: slopes 1 and -1
  assert.deepEqual(intersection(0, 0, 100, 0, 0, 50, 100, 50), [100, 0]); // PC:3122-3123, 3127: parallel: (xPoint2, yPoint2)
  assert.deepEqual(intersection(10, 0, 10, 100, 0, 5, 100, 5), [10, 5]); // PC:3129-3134: the first line is vertical
  assert.deepEqual(intersection(0, 0, 100, 0, 30, 0, 30, 50), [30, 0]); // PC:3136-3141: the second is vertical
  // PC:3144-3145: slopes of the same sign whose ratio is under 1.004 are taken as parallel
  assert.deepEqual(intersection(0, 0, 100, 100, 0, 1, 100, 101.2), [100, 100]);
  assert.deepEqual(intersection(0, 0, 100, 100, 0, 0, 100, 150).map((value) => value + 0), [0, 0]); // slopes 1 and 1.5 cross at the origin (x = 0 / -0.5: -0 as in Java)
});

test('PlanController.computeIntersection takes its eight float parameters as floats: the end of the first line, which parallel lines return, is the float of the double given (PC:3120-3127, 3153; defect 563)', () => {
  // PC:3120-3121: float parameters, so a double enters as its float; PC:3122-3123 and 3153: parallel lines give (xPoint2, yPoint2) as they are.
  // 0.1 is not a float: Java's computeIntersection(0, 0, 0.1f, 0, 0, 1, 0.1f, 1) holds Math.fround(0.1), the end of both horizontal lines.
  assert.notEqual(Math.fround(0.1), 0.1);
  assert.deepEqual(plain(PlanController.computeIntersection(0, 0, 0.1, 0, 0, 1, 0.1, 1)), [Math.fround(0.1), 0]);
});

test('PlanController.flipItem takes its float [] of text base offsets as floats: a vertical flip of a room moves its name by the float product of the offset and the sine (PC:1218-1222, 1323-1330; defect 564)', () => {
  // PC:1218: float [] itemTextBaseOffsets, so 3.7 (not a float) enters as Math.fround(3.7); PC:1323-1326 the float product with (float)Math.sin
  const { controller } = setUp();
  const room = squareRoom();
  room.setNameAngle(1);
  room.setAreaAngle(1);
  const sine = Math.fround(Math.sin(1));
  assert.notEqual(Math.fround(3.7 * sine), Math.fround(Math.fround(3.7) * sine)); // the double product rounds to another float
  controller.flipItem(room, [3.7, 3.7], 0, 0, false, []);
  assert.equal(room.getNameXOffset(), Math.fround(0 - Math.fround(Math.fround(3.7) * sine)));
  assert.equal(room.getAreaXOffset(), Math.fround(0 - Math.fround(Math.fround(3.7) * sine)));
});

test('PlanController.getSelectableItemAt(float, float) and getSelectableItemsAt(float, float) give the first item, or all the items, under the point in the order dimension line, wall, room (PC:5007-5028, 5033-5260)', () => {
  const { home, controller } = setUp();
  const line = new DimensionLine(0, 0, 200, 0, 0);
  const wall = new Wall(0, 0, 200, 0, 20, 250);
  const room = new Room(pageArray(page, [[0, -50], [200, -50], [200, 50], [0, 50]]));
  home.addDimensionLine(line);
  home.addWall(wall);
  home.addRoom(room);
  assert.equal(controller.getSelectableItemAt(100, 2), line); // PC:5007-5009 -> 5014-5021: the first (PC:5066-5075)
  assert.deepEqual(plain(controller.getSelectableItemsAt(100, 2)), [line, wall, room]); // PC:5026-5028: the order of the search
  assert.deepEqual(plain(controller.getSelectableItemsAt(100, 30)), [room]); // outside the wall and the dimension line
  assert.equal(controller.getSelectableItemAt(1000, 1000), null); // PC:5018-5020
  assert.deepEqual(plain(controller.getSelectableItemsAt(1000, 1000)), []);
});

test('PlanController.selectAndShowItems(List) selects the items without the all-levels flag and makes the selection visible; selectItems(List) does not show it (PC:6150-6180)', () => {
  const { home, controller } = setUp();
  const a = new Wall(0, 0, 100, 0, 7.5, 250);
  const b = new Wall(0, 50, 100, 50, 7.5, 250);
  home.addWall(a);
  home.addWall(b);
  home.setAllLevelsSelection(true);
  const shownBefore = planView.shown;
  controller.selectAndShowItems(pageArray(page, [a, b])); // PC:6150-6152: allLevelsSelection = false
  assert.deepEqual(plain(home.getSelectedItems()), [a, b]);
  assert.equal(home.isAllLevelsSelection(), false);
  assert.equal(planView.shown, shownBefore + 1); // PC:6160: makeSelectionVisible, once (the selection listener is off during the selection)
  home.setAllLevelsSelection(true);
  const shown = planView.shown;
  controller.selectItems(pageArray(page, [b])); // PC:6166-6168 -> 6173-6180
  assert.deepEqual(plain(home.getSelectedItems()), [b]);
  assert.equal(home.isAllLevelsSelection(), false); // PC:6179
  assert.equal(planView.shown, shown); // PC:6176-6178: the controller's own selection does not show it
  // the listener comes back after the selection (PC:6178): a selection made on the home shows it
  home.setSelectedItems(pageArray(page, [a]));
  assert.equal(planView.shown, shown + 1);
});

test('PlanController.addFurniture(List) adds the furniture and binds a door or window to the walls that hold it, when magnetism is on (PC:6255-6272)', () => {
  const wasEnabled = preferences.isMagnetismEnabled();
  try {
    for (const magnetism of [true, false]) {
      preferences.setMagnetismEnabled(magnetism);
      const { home, controller } = setUp((h) => h.addWall(new Wall(0, 0, 200, 0, 20, 250)));
      const door = new page.HomeDoorOrWindow(new page.CatalogDoorOrWindow('Door', null, null, 90, 10, 200, 0, true, 1, 0, pageArray(page, []), null, null, 0, 0, null, 0, 0, 1, false));
      door.setX(100);
      door.setY(0);
      const farDoor = new page.HomeDoorOrWindow(new page.CatalogDoorOrWindow('Far', null, null, 90, 10, 200, 0, true, 1, 0, pageArray(page, []), null, null, 0, 0, null, 0, 0, 1, false));
      farDoor.setX(100);
      farDoor.setY(500);
      const chair = piece('Chair', 100, 0);
      controller.addFurniture(pageArray(page, [door, farDoor, chair])); // PC:6256-6257: the furniture is added first
      assert.deepEqual(plain(home.getFurniture()), [door, farDoor, chair]);
      assert.equal(door.isBoundToWall(), magnetism); // PC:6258-6268: inside the wall area
      assert.equal(farDoor.isBoundToWall(), false); // PC:6265: no intersection with the walls
    }
  } finally {
    preferences.setMagnetismEnabled(wasEnabled);
  }
});

test('PlanController.ItemsDeletionStartUndoableEdit(PlanController, Home, boolean, Selectable[]) selects the deleted items on undo and stops following the selection on redo, ItemsDeletionEndUndoableEdit(PlanController, Home) follows it again on redo (PC:5767-5812)', () => {
  const { home, controller } = setUp();
  const a = new Wall(0, 0, 100, 0, 7.5, 250);
  const b = new Wall(0, 50, 100, 50, 7.5, 250);
  home.addWall(a);
  home.addWall(b);
  const start = new PlanController.ItemsDeletionStartUndoableEdit(controller, home, true, pageArray(page, [a]));
  const end = new PlanController.ItemsDeletionEndUndoableEdit(controller, home);
  assert.equal(start.getPresentationName(), ''); // AbstractUndoableEdit, not a localized one (PC:5767, 5797)
  start.undo(); // PC:5782-5785
  assert.deepEqual(plain(home.getSelectedItems()), [a]);
  assert.equal(home.isAllLevelsSelection(), true);
  const shown = planView.shown;
  home.setSelectedItems(pageArray(page, [b])); // the controller follows the selection (the listener of PC:2442-2449)
  assert.equal(planView.shown, shown + 1);
  start.redo(); // PC:5788-5790: the listener is removed
  home.setSelectedItems(pageArray(page, [a]));
  assert.equal(planView.shown, shown + 1);
  end.undo(); // not overridden
  end.redo(); // PC:5808-5810: the listener is back
  home.setSelectedItems(pageArray(page, [b]));
  assert.equal(planView.shown, shown + 2);
});

test('PlanController.ItemsDeletionUndoableEdit(PlanController, UserPreferences, boolean, boolean, Selectable[], JoinedWall[], Room[], int[], Level[], DimensionLine[], Level[], Polyline[], int[], Level[], Label[], Level[]) adds every kind of item back on undo and deletes them on redo (PC:5889-5953)', () => {
  const { home, controller } = setUp();
  const level = new Level('L', 0, 12, 250);
  home.addLevel(level);
  const wallA = new Wall(0, 0, 100, 0, 7.5, 250);
  const wallB = new Wall(100, 0, 100, 100, 7.5, 250);
  wallA.setLevel(level);
  wallB.setLevel(level);
  wallA.setWallAtEnd(wallB);
  wallB.setWallAtStart(wallA);
  const room = squareRoom();
  const line = new DimensionLine(0, 0, 100, 0, 20);
  const polyline = new Polyline(pageArray(page, [[0, 0], [10, 0]]));
  const label = new Label('Text', 5, 5);
  const other = new Room(pageArray(page, [[500, 500], [600, 500], [600, 600]]));
  home.addRoom(other); // so that the deleted room is put back at index 0, before it
  const deleted = pageArray(page, [wallA, wallB, room, line, polyline, label]);
  const edit = new PlanController.ItemsDeletionUndoableEdit(controller, preferences, true, true, deleted,
    PlanController.JoinedWall.getJoinedWalls(pageArray(page, [wallA, wallB])),
    pageArray(page, [room]), pageArray(page, [0]), pageArray(page, [level]),
    pageArray(page, [line]), pageArray(page, [level]),
    pageArray(page, [polyline]), pageArray(page, [0]), pageArray(page, [level]),
    pageArray(page, [label]), pageArray(page, [level]));
  assert.equal(edit.getPresentationName(), 'undoDeleteSelectionName'); // PC:5914
  home.setBasePlanLocked(false);
  edit.undo(); // PC:5933-5941
  assert.deepEqual(plain(home.getWalls()), [wallA, wallB]);
  assert.equal(wallA.getWallAtEnd(), wallB); // the walls joined again (doAddWalls)
  assert.equal(wallA.getLevel(), level);
  assert.deepEqual(plain(home.getRooms()), [room, other]); // at its index
  assert.equal(room.getLevel(), level);
  assert.deepEqual(plain(home.getDimensionLines()), [line]);
  assert.equal(line.getLevel(), level);
  assert.deepEqual(plain(home.getPolylines()), [polyline]);
  assert.equal(polyline.getLevel(), level);
  assert.deepEqual(plain(home.getLabels()), [label]);
  assert.equal(label.getLevel(), level);
  assert.equal(home.isBasePlanLocked(), true); // the base plan lock the edit was given
  assert.deepEqual(plain(home.getSelectedItems()), plain(deleted));
  assert.equal(home.isAllLevelsSelection(), true);
  edit.redo(); // PC:5944-5951
  assert.equal(home.getWalls().length, 0);
  assert.deepEqual(plain(home.getRooms()), [other]);
  assert.equal(home.getDimensionLines().length, 0);
  assert.equal(home.getPolylines().length, 0);
  assert.equal(home.getLabels().length, 0);
});

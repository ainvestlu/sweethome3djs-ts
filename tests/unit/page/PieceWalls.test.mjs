// A piece of the catalogue that makes walls (sh3djs/src/ui/PieceWalls.ts, written for this fork, no Java original): placing it adds four joined walls inside its outline and a
// room between them, all selected, in one undoable step, so that doors and windows can be put in its sides.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadScenePage } from '../support/scene-dump.mjs';
import { pageArray } from '../support/core.mjs';
import { javaDefaultPreferences } from '../support/test-preferences.mjs';

const PROPERTIES = { wallsThickness: '15', wallsInset: '2', wallsFloorThickness: '14', wallsCeilingThickness: '12', wallsLayers: '10 60:#e3b84f 20:#b98a55 10', wallsOutside: 'steel', wallsInside: '#f4f2ec', wallsFloor: 'wood' };

function rig(properties = PROPERTIES, textures = ['steel', 'wood']) {
  const page = loadScenePage();
  const preferences = javaDefaultPreferences(page);
  const catalog = new page.TexturesCatalog();
  for (const id of textures) {
    catalog.add(new page.TexturesCategory('T'), new page.CatalogTexture(id, id, new page.URLContent(`http://textures.test/${id}.png`), 100, 100, null, false));
  }
  preferences.getTexturesCatalog = () => catalog;
  const home = new page.Home(250);
  const undo = new page.UndoManager();
  const support = new page.UndoableEditSupport();
  support.addUndoableEditListener(undo);
  const plan = new page.PlanController(home, preferences, { createPlanView: () => new Proxy({}, { get: (_, name) => () => (name === 'getScale' ? 1 : 0) }) }, null, support);
  const controller = { getPlanController: () => plan, getUndoableEditSupport: () => support };
  const piece = new page.HomePieceOfFurniture(new page.CatalogPieceOfFurniture(null, 'Box', null, null, null, null, null, null, null, null, null, 600, 240, 260, 0, 14 / 260, true, null, null,
    false, null, null, true, true, true, true, null, null, null, properties, null), pageArray(page, Object.keys(properties ?? {})));
  piece.setX(1000);
  piece.setY(500);
  const place = () => new page.PieceWalls(home, preferences, controller).place([piece], () => plan.addFurniture([piece]));
  return { page, home, undo, piece, place, preferences, plan };
}

const round = (points) => points.map((point) => point.map(Math.round));
/** The smallest box around some points: x, y, width and height. */
const box = (points) => {
  const [xs, ys] = [0, 1].map((k) => points.map((point) => point[k]));
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)].map((v) => Math.round(v * 10) / 10);
};

test('the piece gets four joined walls that thicken inwards, and the floor between them', () => {
  const { page, home, place, piece } = rig();
  place();
  const walls = home.getWalls();
  assert.equal(walls.length, 4);
  for (const wall of walls) {
    assert.equal(wall.getThickness(), 13);
    assert.equal(wall.getHeight(), 248);
    assert.ok(wall.getWallAtStart() !== null && wall.getWallAtEnd() !== null);
    assert.equal(wall.getLeftSideTexture().getName(), 'steel');
    assert.equal(wall.getRightSideColor(), 0xf4f2ec);
    assert.equal(wall.getProperty(page.WallLayers.PROPERTY), PROPERTIES.wallsLayers);
  }
  assert.deepEqual(box(walls.flatMap((wall) => wall.getPoints())), [702, 382, 596, 236]);
  const [room, ceiling] = home.getRooms();
  assert.deepEqual(box(room.getPoints()), [715, 395, 570, 210]);
  assert.equal(room.getFloorTexture().getName(), 'wood');
  assert.equal(room.isAreaVisible(), true);
  // the left side is the outer one: its points are farther from the middle
  for (const wall of walls) {
    const [left, , right] = wall.getPoints();
    assert.ok(Math.hypot(left[0] - 1000, left[1] - 500) > Math.hypot(right[0] - 1000, right[1] - 500));
  }
  assert.equal(room.getProperty(page.PieceShell.FLOOR_PROPERTY), '14');
  assert.equal(room.getCeilingColor(), 0xf4f2ec);
  // The ceiling is the floor of the level above; the level of the piece stays selected, so its inside is seen
  const [ground, above] = home.getLevels();
  assert.deepEqual([ground.getElevation(), above.getElevation(), above.getFloorThickness()], [0, 260, 12]);
  assert.equal(home.getSelectedLevel(), ground);
  assert.deepEqual([...walls, room, piece].map((part) => part.getLevel()), Array(6).fill(ground));
  assert.equal(ceiling.getLevel(), above);
  assert.deepEqual(box(ceiling.getPoints()), [702, 382, 596, 236]);
  assert.deepEqual([ceiling.getFloorTexture().getName(), ceiling.isCeilingVisible(), ceiling.isAreaVisible()], ['steel', false, false]);
  assert.deepEqual(new Set(home.getSelectedItems()), new Set([piece, ...walls, room, ceiling]));
});

test('one undo takes everything away and one redo brings it back joined', () => {
  const { home, undo, place } = rig();
  place();
  undo.undo();
  assert.deepEqual([home.getFurniture().length, home.getWalls().length, home.getRooms().length, home.getLevels().length], [0, 0, 0, 0]);
  assert.equal(undo.canUndo(), false);
  undo.redo();
  assert.deepEqual([home.getFurniture().length, home.getWalls().length, home.getRooms().length, home.getLevels().length], [1, 4, 2, 2]);
  assert.equal(home.getSelectedLevel(), home.getLevels()[0]);
  assert.equal(home.getWalls()[0].getLevel(), home.getLevels()[0]);
  assert.equal(home.getRooms()[1].getLevel(), home.getLevels()[1]);
  assert.ok(home.getWalls().every((wall) => wall.getWallAtStart() !== null && wall.getWallAtEnd() !== null));
  // As after the drop, everything is selected: the container moves whole
  assert.equal(home.getSelectedItems().length, 7);
});

test('the walls follow a turned piece', () => {
  const { home, place, piece } = rig();
  piece.setAngle(Math.PI / 2);
  place();
  assert.deepEqual(box(home.getWalls().flatMap((wall) => wall.getPoints())), [882, 202, 236, 596]);
  assert.deepEqual(round(home.getRooms()[0].getPoints()).length, 4);
});

test('what the host leaves out keeps the look of a new wall, and an unknown texture is no error', () => {
  const { page, home, place } = rig({ wallsThickness: '13', wallsOutside: 'gone' });
  place();
  const [wall] = home.getWalls();
  assert.equal(wall.getHeight(), 260);
  assert.equal(wall.getLeftSideTexture(), null);
  assert.equal(wall.getRightSideColor(), null);
  assert.equal(wall.getProperty(page.WallLayers.PROPERTY), null);
  assert.equal(home.getRooms()[0].getFloorTexture(), null);
});

test('any other piece, a thickness that is no number, and walls too thick for the piece add no wall', () => {
  for (const properties of [null, { wallsThickness: 'x' }, { wallsThickness: '0' }, { wallsThickness: '-4' }, { wallsThickness: '120' }, { wallsThickness: '13', wallsInset: '107' }]) {
    const { home, undo, place } = rig(properties);
    place();
    assert.deepEqual([home.getFurniture().length, home.getWalls().length, home.getRooms().length], [1, 0, 0], JSON.stringify(properties));
    undo.undo();
    assert.equal(home.getFurniture().length, 0);
  }
});

test('a piece that brings no wall is placed as the controller does it, in no step of its own', () => {
  const { page, home, preferences } = rig();
  const controller = { getUndoableEditSupport: () => { throw new Error('not needed'); } };
  let added = 0;
  new page.PieceWalls(home, preferences, controller).place([{ getProperty: () => null }], () => { added++; });
  assert.equal(added, 1);
});

test('a click in the plan takes the piece at its outline only, so its walls, its floor and what stands inside can be taken', () => {
  const { page, home, place, piece, plan } = rig();
  place();
  const at = (x, y) => plan.getSelectableItemAt(x, y);
  assert.ok(at(1000, 500) instanceof page.Room);
  assert.ok(at(1000, 389) instanceof page.Wall);
  assert.equal(at(1000, 380), piece);
  assert.equal(at(1299, 500), piece);
  piece.setAngle(Math.PI / 2);
  assert.equal(at(1000, 201), piece);
  assert.notEqual(at(1000, 389), piece);
  // Without its walls it is a piece like any other, taken anywhere
  piece.setProperty('wallsThickness', null);
  assert.equal(at(1000, 500), piece);
  assert.equal(home.getFurniture().length, 1);
});

/** A piece like the ones of a host's catalogue: its size and its elevation, nothing about the wall it goes in. */
const item = (page, door, width, depth, height, elevation) => (door
  ? new page.HomeDoorOrWindow(new page.CatalogDoorOrWindow('w', 'Window', null, null, null, width, depth, height, elevation, true, 1, 0, pageArray(page, []), null, null, false, 0, true))
  : new page.HomePieceOfFurniture(new page.CatalogPieceOfFurniture(null, 'Sofa', null, null, null, null, null, null, null, null, null, width, depth, height, elevation, 1, true, null, null,
    false, null, null, true, true, true, true, null, null, null, null, null)));

for (const [what, width, depth, height, elevation] of [['a window', 200, 8, 120, 90], ['a door', 90, 8, 210, 0], ['a thick door', 95, 16, 210, 0]]) {
  test(`${what} put on a side of the piece goes into its wall, from a little outside to a little inside`, () => {
    for (const off of [-5, -2, 0, 1, 4, 8, 14, 18]) {
      const { page, home, place, plan } = rig();
      place();
      const opening = item(page, true, width, depth, height, elevation);
      const y = 380 + off;
      opening.setX(1000);
      opening.setY(y);
      plan.adjustMagnetizedPieceOfFurniture(opening, 1000, y);
      assert.deepEqual([off, opening.isBoundToWall(), opening.getElevation()], [off, true, elevation === 0 ? 14 : elevation]);
      const [, , , [, bottom]] = home.getWalls()[0].getPoints();
      assert.ok(opening.getY() > 380 && opening.getY() < bottom, `${off}: ${opening.getY()}`);
    }
  });
}

test('what is put inside the piece stands on its floor, and another such piece stands on its level, at its side', () => {
  const { page, piece, place, plan } = rig();
  place();
  const sofa = item(page, false, 160, 80, 80, 0);
  sofa.setX(1000);
  sofa.setY(500);
  plan.adjustMagnetizedPieceOfFurniture(sofa, 1000, 500);
  assert.equal(sofa.getElevation(), 14);
  const above = piece.clone();
  plan.adjustMagnetizedPieceOfFurniture(above, 1000, 500);
  assert.equal(above.getElevation(), 0);
  const beside = piece.clone();
  beside.setY(500 + 240 + 2);
  plan.adjustMagnetizedPieceOfFurniture(beside, 1000, 742);
  assert.equal(beside.getY(), 740);
});

test('a click on the outline takes the piece with all it holds, and a second one on the level shares its ceiling level', () => {
  const { page, home, piece, place, plan, undo } = rig();
  place();
  const [ground, above] = home.getLevels();
  const window = item(page, true, 120, 8, 120, 90);
  const sofa = item(page, false, 160, 80, 80, 14);
  const outside = item(page, false, 160, 80, 80, 0);
  const upstairs = item(page, false, 160, 80, 80, 0);
  for (const [added, x, y] of [[window, 1000, 389], [sofa, 1000, 500], [outside, 1000, 700], [upstairs, 1000, 500]]) {
    home.addPieceOfFurniture(added);
    added.setX(x);
    added.setY(y);
  }
  upstairs.setLevel(above);
  const partition = new page.Wall(1000, 395, 1000, 605, 10, 248, null);
  home.addWall(partition);
  const garden = new page.Room([[0, 0], [100, 0], [100, 100]]);
  home.addRoom(garden);
  plan.selectItem(piece);
  assert.deepEqual(new Set(home.getSelectedItems()), new Set([piece, window, sofa, ...home.getWalls(), home.getRooms()[0], home.getRooms()[1]]));
  assert.ok(home.getWalls().includes(partition));
  // with the base plan locked, what is part of it is not taken
  home.setBasePlanLocked(true);
  plan.selectItem(piece);
  assert.ok(home.getSelectedItems().includes(sofa));
  assert.ok(!home.getSelectedItems().some((one) => one instanceof page.Wall));
  home.setBasePlanLocked(false);
  plan.selectItem(sofa);
  assert.deepEqual([...home.getSelectedItems()], [sofa]);
  place();
  assert.deepEqual([...home.getLevels()], [ground, above]);
  undo.undo();
  assert.equal(home.getLevels().length, 2);
});

test('without the thickness of a ceiling there is none, and no level is made', () => {
  const { home, place } = rig({ wallsThickness: '15', wallsInset: '2' });
  place();
  assert.deepEqual([home.getLevels().length, home.getRooms().length, home.getWalls()[0].getHeight(), home.getRooms()[0].getProperty('sweethome3djs-ts.floorThickness')], [0, 1, 258, null]);
});

test('the floor of the piece is drawn at its thickness above the level', () => {
  const { page, home, place, preferences } = rig();
  place();
  const top = (room) => {
    const node = new page.Room3D(room, home, preferences, false, true);
    const heights = node.getChild(0).getGeometries().flatMap(({ vertices }) => Array.from(vertices, (v) => v[1]));
    return Math.max(...heights);
  };
  assert.equal(top(home.getRooms()[0]), 14);
  assert.equal(top(home.getRooms()[1]), 260);
});

test('furniture that a wall of the piece pushes to its other side stands on what is there: the ground outside, the floor inside', () => {
  const { page, home, place, plan } = rig();
  place();
  // [where it is dropped, how high it was, the side it ends on]: also one that stood on the other side's ground before
  for (const [y, elevation, inside] of [[379, 0, false], [381, 14, false], [389, 0, true], [410, 0, true], [410, 14, true], [440, 0, true]]) {
    const sofa = item(page, false, 160, 80, 80, elevation);
    home.addPieceOfFurniture(sofa);
    sofa.setX(1000);
    sofa.setY(y);
    plan.adjustMagnetizedPieceOfFurniture(sofa, 1000, y);
    assert.deepEqual([y, sofa.getY() > 380, sofa.getElevation()], [y, inside, inside ? 14 : 0]);
    home.deletePieceOfFurniture(sofa);
  }
});

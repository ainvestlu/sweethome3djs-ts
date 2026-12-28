// Buildings on their stands (sh3djs/src/ShellStands.ts, written for this fork, no Java original): a piece of the catalogue with `standHeight` under a container lifts its level, with
// all it holds and the levels above, and stays on the ground; in the undoable step of the edit that put it there.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadScenePage } from '../support/scene-dump.mjs';
import { pageArray } from '../support/core.mjs';
import { javaDefaultPreferences } from '../support/test-preferences.mjs';

const SHELL = { wallsThickness: '15', wallsInset: '0.5', wallsFloorThickness: '14', wallsCeilingThickness: '12' };

function rig() {
  const page = loadScenePage();
  const home = new page.Home(250);
  const preferences = javaDefaultPreferences(page);
  const undo = new page.UndoManager();
  const support = new page.HomeController.SignificantEditSupport(home, preferences);
  support.addUndoableEditListener(undo);
  const plan = new page.PlanController(home, preferences, { createPlanView: () => new Proxy({}, { get: (_, name) => () => (name === 'getScale' ? 1 : 0) }) }, null, support);
  const walls = new page.PieceWalls(home, preferences, { getUndoableEditSupport: () => support, getPlanController: () => plan });
  const make = (name, [width, depth, height], properties = {}, id = null, top = 1) => new page.HomePieceOfFurniture(new page.CatalogPieceOfFurniture(id, name, null, null, null, null, null, null, null,
    null, null, width, depth, height, 0, top, true, null, null, false, null, null, true, true, true, true, null, null, null, properties, null), pageArray(page, Object.keys(properties)));
  const add = (piece, x, y, elevation = 0) => {
    piece.setX(x);
    piece.setY(y);
    piece.setElevation(elevation);
    plan.addFurniture([piece]);
    return piece;
  };
  const shell = (x, y, size = [600, 240, 260]) => {
    const piece = make('Box', size, SHELL, null, 14 / size[2]);
    piece.setX(x);
    piece.setY(y);
    walls.place([piece], () => plan.addFurniture([piece]));
    return piece;
  };
  const stand = (x, y, height, elevation = 0, size = [30, 30]) => add(make('Stand', [...size, height], { standHeight: String(height) }), x, y, elevation);
  const levels = () => Array.from(home.getLevels()).map((level) => level.getElevation());
  return { page, home, preferences, undo, support, plan, make, add, shell, stand, levels };
}

test('a stand put under a container lifts it with its floor and its roof, and stands on the ground: one step to undo and to redo', () => {
  const { home, undo, support, shell, stand, levels, add, make } = rig();
  const box = shell(1000, 500);
  const sofa = add(make('Sofa', [160, 80, 80]), 1000, 500, 14);
  assert.deepEqual(levels(), [0, 260]);
  const edits = [];
  support.addUndoableEditListener({ undoableEditHappened: (ev) => edits.push(ev.getEdit()) });
  // where the plan puts what is dropped in a container: on its floor
  const foot = stand(750, 400, 40, 14);
  assert.deepEqual(levels(), [40, 300]);
  assert.deepEqual([foot.getGroundElevation(), box.getGroundElevation(), sofa.getGroundElevation()], [0, 40, 54]);
  const name = undo.getUndoPresentationName();
  assert.equal(edits.length, 1);
  assert.ok(edits[0].getPresentationName() !== '' && name.endsWith(edits[0].getPresentationName()), name);
  undo.undo();
  assert.deepEqual([levels(), home.getFurniture().length, sofa.getElevation()], [[0, 260], 2, 14]);
  assert.equal(undo.getRedoPresentationName().replace(/^\S+ /, ''), name.replace(/^\S+ /, ''));
  undo.redo();
  assert.deepEqual([levels(), foot.getGroundElevation()], [[40, 300], 0]);
});

test('a container put over a stand is lifted too', () => {
  const { shell, stand, levels } = rig();
  const wheels = stand(1000, 500, 62, 0, [500, 200]);
  assert.equal(wheels.getElevation(), 0);
  const box = shell(1000, 500);
  assert.deepEqual(levels(), [62, 322]);
  assert.deepEqual([box.getGroundElevation(), wheels.getGroundElevation()], [62, 0]);
});

test('a stand larger than the container, or half out of it, is under it; one beside it is not', () => {
  const { shell, stand, levels, plan } = rig();
  shell(1000, 500);
  stand(1600, 500, 40);
  assert.deepEqual(levels(), [0, 260]);
  stand(1310, 500, 30);
  assert.deepEqual(levels(), [30, 290]);
  // a trailer, whose middle is away from the container's
  const trailer = stand(1350, 500, 79, 0, [900, 272]);
  assert.deepEqual(levels(), [79, 339]);
  plan.deleteItems([trailer]);
  assert.deepEqual(levels(), [30, 290]);
});

test('the containers of a level go up together to the highest stand, and down when the last one goes', () => {
  const { shell, stand, levels, plan } = rig();
  const [a, b] = [shell(1000, 500), shell(1000, 740)];
  const [low, high] = [stand(900, 450, 40), stand(900, 760, 55)];
  assert.deepEqual(levels(), [55, 315]);
  assert.deepEqual([a, b, low, high].map((piece) => piece.getGroundElevation()), [55, 55, 0, 0]);
  plan.deleteItems([high]);
  assert.deepEqual([levels(), low.getGroundElevation()], [[40, 300], 0]);
  plan.deleteItems([low]);
  assert.deepEqual([levels(), a.getElevation()], [[0, 260], 0]);
  assert.equal(a.getLevel().getProperty('sweethome3djs-ts.lift'), null);
});

test('what is outside keeps its height above the ground; what hangs on the container, or stands on a floor drawn outside, goes with it', () => {
  const { page, home, shell, stand, add, make, plan } = rig();
  shell(1000, 500);
  const terrace = new page.Room(pageArray(page, [[1400, 300], [1800, 300], [1800, 700], [1400, 700]].map((p) => pageArray(page, p))));
  plan.addRooms([terrace]);
  const pieces = [
    add(make('Tree', [100, 100, 300]), 300, 300), add(make('Lamp on a post', [20, 20, 20]), 300, 900, 250), add(make('Pot by the wall', [40, 40, 40]), 1000, 645),
    add(make('Lamp on the wall', [20, 20, 20]), 1000, 632, 200), add(make('Table on the terrace', [80, 80, 75]), 1600, 500),
    add(new page.HomeDoorOrWindow(new page.CatalogDoorOrWindow('d', 'Garden door', null, null, null, 90, 8, 210, 0, true, 1, 0, pageArray(page, []), null, null, false, 0, true)), 300, 600),
  ];
  const heights = () => pieces.map((piece) => piece.getGroundElevation());
  const foot = stand(1000, 500, 40);
  assert.deepEqual(heights(), [0, 250, 0, 240, 40, 40]);
  // added to the lifted level by the button, which gives it no height
  const added = add(make('Bench', [100, 40, 45]), 400, 400);
  assert.equal(added.getGroundElevation(), 0);
  plan.deleteItems([foot]);
  assert.deepEqual(heights(), [0, 250, 0, 200, 0, 0]);
  assert.equal(added.getGroundElevation(), 0);
  assert.equal(home.getFurniture().length, 8);
});

test('the ground of a lifted level: under it, but on the floor of the container and on a room', () => {
  const { page, home, shell, stand, plan } = rig();
  const box = shell(1000, 500);
  stand(1000, 500, 40);
  plan.addRooms([new page.Room(pageArray(page, [[1400, 300], [1800, 300], [1800, 700]].map((p) => pageArray(page, p))))]);
  const at = (level, x, y) => page.PieceShell.getGroundAt(home, level, x, y);
  assert.deepEqual([at(box.getLevel(), 1000, 500), at(box.getLevel(), 300, 300), at(box.getLevel(), 1700, 400), at(null, 300, 300)], [14, -40, 0, 0]);
});

test('the height is the catalogue\'s, for a stand of a design saved before it had one, in proportion when the stand was resized', () => {
  const { page, preferences, shell, add, make, levels, plan } = rig();
  shell(1000, 500);
  const before = make('Trailer', [742, 272, 79], {}, 'host#trailer');
  add(before, 1000, 500);
  assert.deepEqual(levels(), [0, 260]);
  const listed = new page.CatalogPieceOfFurniture('host#trailer', 'Trailer', null, null, null, null, null, null, null, null, null, 742, 272, 79, 0, 1, true, null, null, false, null, null, true, true,
    true, true, null, null, null, { standHeight: '60' }, null);
  preferences.getFurnitureCatalog().add(new page.FurnitureCategory('Host'), listed);
  const other = add(make('Chair', [40, 40, 90]), 1000, 500, 14);
  assert.deepEqual(levels(), [60, 320]);
  before.setHeight(158);
  plan.deleteItems([other]);
  assert.deepEqual(levels(), [120, 380]);
});

test('a container of an upper level is left there, and a home without levels too', () => {
  const { page, home, shell, stand, levels, make, support } = rig();
  shell(1000, 500);
  home.setSelectedLevel(home.getLevels()[1]);
  const upper = shell(1000, 500);
  assert.deepEqual(levels(), [0, 260, 520]);
  home.setSelectedLevel(home.getLevels()[0]);
  stand(1000, 500, 40);
  assert.deepEqual([levels(), upper.getGroundElevation()], [[40, 300, 560], 300]);
  const bare = new page.Home(250);
  const open = make('Open box', [600, 240, 260], { wallsThickness: '15' });
  bare.addPieceOfFurniture(open);
  bare.addPieceOfFurniture(make('Stand', [30, 30, 40], { standHeight: '40' }));
  const edit = new page.AbstractUndoableEdit();
  assert.equal(page.ShellStands.settle(bare, null, edit), edit);
  assert.equal(open.getElevation(), 0);
  // nothing to do: the edit itself, not one more around it
  assert.equal(page.ShellStands.settle(home, null, edit), edit);
  support.postEdit(edit);
});

test('a piece dragged from the garden of a lifted level into the container stands on its floor, and back on the ground outside; never on the stand under it', () => {
  const { home, shell, stand, plan, make } = rig();
  const box = shell(1000, 500);
  stand(1000, 500, 62, 0, [500, 180]);
  home.setSelectedLevel(box.getLevel());
  const sofa = make('Sofa', [160, 80, 80]);
  const drag = (x, y) => {
    sofa.setX(x);
    sofa.setY(y);
    // a move starts again from the height the piece had
    plan.adjustMagnetizedPieceOfFurniture(sofa, x, y);
    return sofa.getElevation();
  };
  assert.deepEqual([drag(300, 1000), drag(1000, 500), drag(1000, 500), drag(300, 1000)], [-62, 14, 14, -62]);
  // by the wall of the container, inside and outside
  assert.deepEqual([drag(1000, 440), drag(1000, 340)], [14, -62]);
});

test('a container dragged over a stand is not pushed beside it, nor a stand beside the container', () => {
  const { home, shell, stand, plan, make } = rig();
  const box = shell(1000, 500);
  const trailer = stand(3000, 500, 79, 0, [700, 260]);
  const put = make('Box', [600, 240, 260], SHELL);
  put.setX(3000);
  put.setY(500);
  plan.adjustPieceOfFurnitureSideBySideAt(put, false, null);
  assert.deepEqual([put.getX(), put.getY()], [3000, 500]);
  trailer.setX(1040);
  plan.adjustPieceOfFurnitureSideBySideAt(trailer, false, null);
  assert.deepEqual([trailer.getX(), trailer.getY(), box.getX(), home.getFurniture().length], [1040, 500, 1000, 2]);
});

// Joining two pieces that are buildings (sh3djs/src/ShellJoint.ts, ui/ShellJoining.ts): the walls between them go, the floors and the ceilings run through, one undoable step, and from
// then on they are taken together. No Java original.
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
  const undoSupport = new page.UndoableEditSupport();
  undoSupport.addUndoableEditListener(undo);
  const plan = new page.PlanController(home, preferences, { createPlanView: () => new Proxy({}, { get: (_, name) => () => (name === 'getScale' ? 1 : 0) }) }, null, undoSupport);
  const controller = { getUndoableEditSupport: () => undoSupport, getPlanController: () => plan };
  const walls = new page.PieceWalls(home, preferences, controller);
  const joining = new page.ShellJoining(home, preferences, controller);
  const put = (x, y, width = 600, depth = 240, angle = 0, height = 260, properties = SHELL) => {
    const piece = new page.HomePieceOfFurniture(new page.CatalogPieceOfFurniture(null, 'Box', null, null, null, null, null, null, null, null, null, width, depth, height, 0, 14 / 260, true, null, null,
      false, null, null, true, true, true, true, null, null, null, properties, null), pageArray(page, Object.keys(properties)));
    piece.setX(x);
    piece.setY(y);
    piece.setAngle(angle);
    walls.place([piece], () => { home.addPieceOfFurniture(piece); home.setSelectedItems([piece]); });
    return piece;
  };
  /** The walls as sorted lines `x,y x,y`, with how many of their ends are joined. */
  const lines = () => Array.from(home.getWalls()).map((w) => {
    const ends = [[w.getXStart(), w.getYStart()], [w.getXEnd(), w.getYEnd()]].map((p) => p.map((v) => Math.round(v * 10) / 10).join(',')).sort();
    return `${ends.join(' ')} ${(w.getWallAtStart() ? 1 : 0) + (w.getWallAtEnd() ? 1 : 0)}`;
  }).sort();
  const rooms = () => Array.from(home.getRooms()).map((r) => Math.round(r.getArea()));
  return { page, home, plan, undo, joining, put, lines, rooms };
}

const door = (page, x, y, width = 90) => {
  const piece = new page.HomeDoorOrWindow(new page.CatalogDoorOrWindow('d', 'Door', null, null, null, width, 8, 210, 14, true, 1, 0, pageArray(page, []), null, null, false, 0, true));
  piece.setX(x);
  piece.setY(y);
  return piece;
};

test('two containers side by side become one space: no wall between them, floors and ceilings up to each other', () => {
  const { page, home, plan, undo, joining, put, lines, rooms } = rig();
  const a = put(1000, 500);
  const b = put(1000, 740);
  const before = [lines(), rooms(), a.getY(), b.getY()];
  for (const [x, y] of [[1000, 612], [1000, 628], [800, 388]]) {
    const opening = door(page, x, y);
    home.addPieceOfFurniture(opening);
  }
  plan.selectItem(b);
  assert.equal(joining.canJoin(), true);
  joining.join();
  // The four end walls meet on the line between the containers (y 620); the doors that were in the walls between them are gone
  assert.deepEqual(lines(), ['1292.3,387.8 1292.3,620 2', '1292.3,620 1292.3,852.3 2', '1292.3,387.8 707.8,387.8 2', '1292.3,852.3 707.8,852.3 2', '707.8,387.8 707.8,620 2', '707.8,620 707.8,852.3 2'].sort());
  assert.deepEqual(Array.from(home.getFurniture()).map((p) => p.getY()), [500, 740, 388]);
  // Inside: 570 cm by 240 - 15 cm each; the ceilings lose the half centimetre they had there
  assert.deepEqual(rooms(), [570 * 225, 599 * 239.5, 570 * 225, 599 * 239.5].map(Math.round));
  // Taken together from now on, and nothing left to join
  plan.selectItem(a);
  assert.equal(home.getSelectedItems().length, 3 + 6 + 4);
  assert.equal(joining.canJoin(), false);
  undo.undo();
  assert.deepEqual([lines(), rooms(), a.getY(), b.getY()], before);
  assert.equal(home.getFurniture().length, 5);
  assert.ok(home.getSelectedItems().includes(b) && !home.getSelectedItems().includes(a));
  assert.equal(joining.canJoin(), true);
  undo.redo();
  assert.equal(home.getWalls().length, 6);
  assert.ok(home.getWalls().every((w) => w.getWallAtStart() != null && w.getWallAtEnd() != null));
  assert.ok(home.getSelectedItems().includes(b) && home.getSelectedItems().includes(a));
});

test('a small gap is closed and the ends are lined up: the chosen container moves with all it holds, in the same step', () => {
  const { page, home, plan, undo, joining, put, lines } = rig();
  const a = put(1000, 500);
  const b = put(1008, 755);
  const sofa = new page.HomePieceOfFurniture(new page.CatalogPieceOfFurniture(null, 'Sofa', null, null, null, null, null, null, null, null, null, 160, 80, 80, 14, 1, true, null, null,
    false, null, null, true, true, true, true, null, null, null, null, null));
  home.addPieceOfFurniture(sofa);
  sofa.setX(1000);
  sofa.setY(780);
  plan.selectItem(b);
  joining.join();
  assert.deepEqual([a.getX(), a.getY(), b.getX(), b.getY(), sofa.getX(), sofa.getY()], [1000, 500, 1000, 740, 992, 765]);
  assert.equal(lines().length, 6);
  undo.undo();
  assert.deepEqual([b.getX(), b.getY(), sofa.getX(), sofa.getY(), home.getWalls().length], [1008, 755, 1000, 780, 8]);
});

test('the nearest ends are the ones lined up, and the nearest container is the one joined', () => {
  const { plan, joining, put } = rig();
  const long = put(1000, 500);
  const far = put(1000, 230);
  // 400 long: its right end is 5 from the long one's, its left end 205
  const near = put(1095, 750, 400);
  plan.selectItem(long);
  joining.join();
  // the chosen one goes to the nearer of the two, 10 below, its end on the other's
  assert.deepEqual([[long.getX(), long.getY()], [near.getX(), near.getY()], [far.getX(), far.getY()]], [[995, 510], [1095, 750], [1000, 230]]);
});

test('ends that do not line up keep the walls that look outside', () => {
  const { home, plan, joining, put, lines, rooms } = rig();
  put(1000, 500);
  const b = put(1200, 740);
  plan.selectItem(b);
  joining.join();
  // The first keeps its wall from 700 to where the second begins (900) and the second's end wall is behind it (15 cm); the same at the other end
  assert.deepEqual(lines().filter((l) => /,612\.3 .*,612\.3|,627\.8 .*,627\.8/.test(l)), ['1285,627.8 1492.3,627.8 1', '707.8,612.3 915,612.3 1']);
  assert.ok(lines().some((l) => l.startsWith('1292.3,387.8 1292.3,620')) && lines().some((l) => l.startsWith('907.8,620 907.8,852.3')));
  assert.deepEqual(rooms()[0], 570 * 210 + (1285 - 915) * 15);
  assert.equal(home.getSelectedItems().filter((item) => item.getWidth != null).length, 2);
});

test('end to end, turned a quarter, and in a row of three', () => {
  for (const [x, y, angle, width, depth] of [[1600, 500, 0, 600, 240], [1420, 500, Math.PI / 2, 600, 240], [1420, 500, -Math.PI / 2, 600, 240], [1600, 500, Math.PI, 600, 240]]) {
    const { home, plan, joining, put } = rig();
    put(1000, 500);
    const b = put(x, y, width, depth, angle);
    plan.selectItem(b);
    assert.equal(joining.canJoin(), true, `${x} ${angle}`);
    joining.join();
    assert.equal(joining.canJoin(), false);
    assert.equal(home.getSelectedItems().filter((item) => item.getWidth != null).length, 2, `${x} ${angle}`);
  }
  const { home, plan, joining, put } = rig();
  const row = [put(1000, 500), put(1000, 740), put(1000, 980)];
  home.setSelectedItems(row);
  joining.join();
  assert.deepEqual([home.getWalls().length, home.getSelectedItems().filter((item) => row.includes(item)).length], [8, 3]);
  // One by one: the third joins the first two, taken as one
  const other = rig();
  other.put(1000, 500);
  const second = other.put(1000, 740);
  const third = other.put(1000, 990);
  other.plan.selectItem(second);
  other.joining.join();
  assert.equal(other.home.getWalls().length, 10);
  assert.equal(other.joining.canJoin(), true);
  other.joining.join();
  assert.deepEqual([other.home.getWalls().length, third.getY() - second.getY()], [8, 240]);
});

test('what cannot be joined: alone, too far, another height, askew, only at a corner, no container chosen', () => {
  for (const [what, ...where] of [['too far', 1000, 780], ['another height', 1000, 740, 600, 240, 0, 290], ['askew', 1000, 760, 600, 240, 0.1], ['only at a corner', 1580, 740]]) {
    const { plan, joining, put, home, undo } = rig();
    put(1000, 500);
    plan.selectItem(put(...where));
    assert.equal(joining.canJoin(), false, what);
    const walls = home.getWalls().length;
    joining.join();
    assert.equal(home.getWalls().length, walls);
    undo.undo();
    assert.equal(home.getWalls().length, 4);
  }
  const { home, plan, joining, put } = rig();
  const a = put(1000, 500);
  plan.selectItem(a);
  assert.equal(joining.canJoin(), false);
  put(1000, 740);
  home.setSelectedItems([]);
  assert.equal(joining.canJoin(), false);
});

test('a partition drawn all along the opening divides the space, not the building: still taken together, and joining takes it out', () => {
  const { page, home, plan, joining, put } = rig();
  const a = put(1000, 500);
  plan.selectItem(put(1000, 740));
  joining.join();
  const partition = new page.Wall(715, 620, 1000, 620, 10, 247, null);
  home.addWall(partition);
  plan.selectItem(a);
  const shells = () => home.getSelectedItems().filter((item) => item.getWidth != null).length;
  assert.deepEqual([shells(), joining.canJoin()], [2, false]);
  partition.setXEnd(1285);
  plan.selectItem(a);
  assert.deepEqual([shells(), joining.canJoin()], [2, true]);
  joining.join();
  assert.equal(home.getWalls().length, 6);
});

test('four containers in a square: one space, with no wall left in the middle', () => {
  const { home, joining, put, rooms } = rig();
  home.setSelectedItems([put(1000, 500), put(1600, 500), put(1000, 740), put(1600, 740)]);
  joining.join();
  assert.equal(joining.canJoin(), false);
  assert.equal(home.getWalls().length, 8);
  assert.ok(home.getWalls().every((w) => w.getWallAtStart() != null && w.getWallAtEnd() != null));
  assert.equal(rooms().filter((area) => area === 585 * 225).length, 4);
});

test('undone and redone, a joining keeps the windows of the container that moved in their walls', () => {
  const { page, home, plan, undo, joining, put } = rig();
  put(1000, 500);
  const b = put(1000, 760);
  const window = door(page, 1000, 872);
  home.addPieceOfFurniture(window);
  window.setBoundToWall(true);
  plan.selectItem(b);
  joining.join();
  const state = () => [window.getY(), window.isBoundToWall()];
  assert.deepEqual(state(), [852, true]);
  undo.undo();
  assert.deepEqual(state(), [872, true]);
  undo.redo();
  assert.deepEqual(state(), [852, true]);
});

test('a container turns a quarter with all it holds, four times back to its place, each an undoable step', () => {
  const { page, home, plan, undo, joining, put, lines, rooms } = rig();
  const a = put(1000, 500);
  const window = door(page, 1200, 388);
  home.addPieceOfFurniture(window);
  window.setBoundToWall(true);
  plan.selectItem(a);
  const before = [lines(), rooms()];
  assert.equal(joining.canTurn(), true);
  joining.turn();
  const degrees = (piece) => Math.round(piece.getAngle() * 180 / Math.PI) % 360;
  assert.deepEqual([a.getX(), a.getY(), degrees(a), window.getX(), window.getY(), degrees(window), window.isBoundToWall()], [1000, 500, 90, 1112, 700, 90, true]);
  assert.deepEqual(lines(), ['1112.3,207.8 1112.3,792.3 2', '1112.3,207.8 887.8,207.8 2', '1112.3,792.3 887.8,792.3 2', '887.8,207.8 887.8,792.3 2']);
  assert.deepEqual(rooms(), before[1]);
  assert.equal(home.getSelectedItems().length, 8);
  undo.undo();
  assert.deepEqual([lines(), degrees(a), degrees(window), window.isBoundToWall()], [before[0], 0, 0, true]);
  undo.redo();
  assert.deepEqual([degrees(a), degrees(window), window.isBoundToWall()], [90, 90, true]);
  for (let i = 0; i < 3; i++) joining.turn();
  assert.deepEqual([lines(), rooms(), degrees(a), window.getX(), window.getY()], [...before, 0, 1200, 388]);
});

test('joined containers turn as one, about the middle of the whole', () => {
  const { home, plan, joining, put } = rig();
  assert.equal(joining.canTurn(), false);
  joining.turn();
  const a = put(1000, 500);
  const b = put(1000, 740);
  plan.selectItem(b);
  joining.join();
  joining.turn();
  assert.deepEqual([a.getX(), a.getY(), b.getX(), b.getY()], [1120, 620, 880, 620]);
  assert.ok(home.getWalls().every((w) => w.getWallAtStart() != null && w.getWallAtEnd() != null));
  plan.selectItem(a);
  assert.ok(home.getSelectedItems().includes(b));
  assert.equal(joining.canJoin(), false);
});

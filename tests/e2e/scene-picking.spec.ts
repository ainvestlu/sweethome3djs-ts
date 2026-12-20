// What the 3D view answers to a pick (plan 6, Task 1, recorded before the 3D drawing moves to Three.js): over a grid of points every 20 px of
// the canvas, in the aerial and the visitor view of the built home, `getClosestItemAt(clientX, clientY)` (what the mouse handlers call) is compared
// with fixtures/scene-picking/<home>-<view>.json (`RENDER_UPDATE_SCENE_PICKING=1 npm run e2e -- tests/e2e/scene-picking.spec.ts` rewrites them).
// `getClosestSelectableItemAt` is not used: it reads an undeclared `component3D` (HomeComponent3D.js:1803) and throws.
//
// The JSON is `{ "step", "origin", "columns", "rows", "picks" }`: the points are `origin + step * (column, row)` in canvas pixels, `picks` holds one
// array per row, left to right, and each pick is `null` (nothing is hit) or `[kind, index]`: the item's class as a plain word (wall, room, piece,
// door-or-window, polyline, dimension-line, label, ...) and its position in the home's list of that kind (`getWalls`, `getRooms`, the furniture
// that is not a door or window, the doors and windows, ...). A hit that is no item of the home is `["other", -1]`.
// Then one real mouse click per kind (wall, room, piece, window), on a point the grid says hits it, must select that item.
import { test, expect, type Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { attachGuards, EN_404_PATHS } from './support/guards';
import { BUILD_HOME, LOAD_ALL, openEditor, setCamera } from './support/scene-page';

const PICKING_DIR = path.join(__dirname, 'fixtures', 'scene-picking');
const UPDATE = process.env.RENDER_UPDATE_SCENE_PICKING === '1';
const STEP = 20;
const ORIGIN = 10;

type Pick = [string, number] | null;
interface PickGrid { step: number; origin: number[]; columns: number; rows: number; picks: Pick[][] }

// Runs in the page: the pick of every grid point. The kind of an item is decided with instanceof, most specific class first.
const PICK_GRID = (step: number, origin: number, columns: number, rows: number): string => `
  (() => {
    const home = window.application.getHomes()[0];
    const component = window.application.getHomeController(home).getHomeController3D().getView();
    const canvas = document.getElementById('home-3D-view');
    const rect = canvas.getBoundingClientRect();
    const furniture = home.getFurniture();
    const doorsAndWindows = furniture.filter((piece) => piece instanceof HomeDoorOrWindow);
    const pieces = furniture.filter((piece) => !(piece instanceof HomeDoorOrWindow) && !(piece instanceof HomeFurnitureGroup));
    const kinds = [
      ['wall', home.getWalls()], ['room', home.getRooms()], ['door-or-window', doorsAndWindows], ['group', furniture.filter((piece) => piece instanceof HomeFurnitureGroup)],
      ['piece', pieces], ['polyline', home.getPolylines()], ['dimension-line', home.getDimensionLines()], ['label', home.getLabels()]];
    const classify = (item) => {
      if (item === null) return null;
      for (const [kind, list] of kinds) {
        const index = list.indexOf(item);
        if (index >= 0) return [kind, index];
      }
      return ['other', -1];
    };
    const picks = [];
    for (let row = 0; row < ${rows}; row++) {
      const line = [];
      for (let column = 0; column < ${columns}; column++) {
        line.push(classify(component.getClosestItemAt(rect.left + ${origin} + ${step} * column, rect.top + ${origin} + ${step} * row)));
      }
      picks.push(line);
    }
    return picks;
  })()`;

async function pickGrid(page: Page): Promise<PickGrid> {
  const box = await page.locator('#home-3D-view').boundingBox();
  expect([box?.width, box?.height]).toEqual([400, 300]);
  const columns = 400 / STEP;
  const rows = 300 / STEP;
  const picks = await page.evaluate<Pick[][]>(PICK_GRID(STEP, ORIGIN, columns, rows));
  return { step: STEP, origin: [ORIGIN, ORIGIN], columns, rows, picks };
}

/** One row of picks per line, so a changed pick is a readable diff. */
function format(grid: PickGrid): string {
  const rows = grid.picks.map((row) => `    ${JSON.stringify(row)}`).join(',\n');
  return `{\n  "step": ${grid.step},\n  "origin": ${JSON.stringify(grid.origin)},\n  "columns": ${grid.columns},\n  "rows": ${grid.rows},\n  "picks": [\n${rows}\n  ]\n}\n`;
}

async function expectPicks(page: Page, name: string): Promise<PickGrid> {
  const grid = await pickGrid(page);
  const file = path.join(PICKING_DIR, `${name}.json`);
  const text = format(grid);
  if (UPDATE) {
    fs.mkdirSync(PICKING_DIR, { recursive: true });
    fs.writeFileSync(file, text);
    test.info().annotations.push({ type: 'scene-picking update', description: `${name}.json rewritten, not compared` });
    return grid;
  }
  expect(fs.existsSync(file), `${file} is missing: record it at the base with RENDER_UPDATE_SCENE_PICKING=1`).toBe(true);
  expect(text).toBe(fs.readFileSync(file, 'utf8'));
  return grid;
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 632 });
});

test('the picks of a built home, in the aerial and the visitor views, are the recorded ones', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await openEditor(page);
  await page.evaluate(LOAD_ALL);
  await page.evaluate(BUILD_HOME);
  await page.evaluate(LOAD_ALL);
  await setCamera(page, 'top', 300, 560, 800, Math.PI, 1.1);
  await expectPicks(page, 'built-aerial');
  await setCamera(page, 'observer', 500, 40, 150, 0, 0.25);
  await expectPicks(page, 'built-visitor');
  await guards.expectClean();
});

const ITEMS_OF_KIND = (kind: string, index: number): string => `(() => {
  const home = window.application.getHomes()[0];
  const furniture = home.getFurniture();
  const lists = { 'wall': home.getWalls(), 'room': home.getRooms(),
    'door-or-window': furniture.filter((piece) => piece instanceof HomeDoorOrWindow),
    'piece': furniture.filter((piece) => !(piece instanceof HomeDoorOrWindow) && !(piece instanceof HomeFurnitureGroup)) };
  const item = lists[${JSON.stringify(kind)}][${index}];
  return home.getSelectedItems().length === 1 && home.getSelectedItems()[0] === item;
})()`;

test('one real mouse click on a wall, a room, a piece and a window selects that item', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  // the preference below is saved by the editor to the server's data folder, which the next spec would read (it changes what is drawn): the save is answered here, not made
  await page.route(/writeData\.php\?path=userPreferences\.json/, (route) => route.fulfill({ status: 200, body: '' }));
  await openEditor(page);
  await page.evaluate(LOAD_ALL);
  await page.evaluate(BUILD_HOME);
  await page.evaluate(LOAD_ALL);
  await page.evaluate(() => { Reflect.get(window, 'application').getUserPreferences().setEditingIn3DViewEnabled(true); });
  for (const kind of ['wall', 'room', 'piece', 'door-or-window']) {
    // a selection moves the aerial view (it centres on the selection), so each click starts from a cleared selection and the same camera
    await page.evaluate(`window.application.getHomes()[0].setSelectedItems([])`);
    await setCamera(page, 'top', 300, 560, 800, Math.PI, 1.1);
    const grid = await pickGrid(page);
    const box = await page.locator('#home-3D-view').boundingBox();
    expect(box).not.toBeNull();
    let found: [number, number, number] | null = null;
    grid.picks.forEach((row, r) => row.forEach((pick, c) => {
      if (found === null && pick !== null && pick[0] === kind) found = [c, r, pick[1]];
    }));
    expect(found, `the grid has a point on a ${kind}`).not.toBeNull();
    const [column, row, index] = found ?? [0, 0, 0];
    await page.mouse.click((box?.x ?? 0) + ORIGIN + STEP * column, (box?.y ?? 0) + ORIGIN + STEP * row);
    await expect.poll(() => page.evaluate<boolean>(ITEMS_OF_KIND(kind, index)), { message: `the click on the ${kind} selects it` }).toBe(true);
  }
  await guards.expectClean();
});

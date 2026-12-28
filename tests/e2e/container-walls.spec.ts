// A piece of a host's catalogue that makes walls (sh3djs/src/ui/PieceWalls.ts, WallLayers.ts), in Chromium: dragged into the plan it brings four joined walls and a floor, all
// selected and undone in one step; a window dragged onto one of them cuts it; the layers of the walls are drawn, also in the design saved and opened again.
import { test, expect, type Page } from '@playwright/test';
import { designAddress, seedDesign } from './support/backend';
import { snapshotDataDir } from './support/data-dir';
import { attachGuards, EN_404_PATHS } from './support/guards';
import { gotoEditor, hideLightingBar, LOW, noVegetation, setLightingSettings } from './support/scene-page';
import { planPoint } from './support/ui';

let restoreData: () => void;
test.beforeAll(() => {
  restoreData = snapshotDataDir();
});
test.afterAll(() => {
  restoreData();
});

/** A piece as a host gives it: its size and its place, nothing about the wall. */
const piece = (n: number, id: string, category: string, [width, depth, height, elevation]: number[], opening: boolean): Record<string, string> => Object.fromEntries(Object.entries({
  id: 'host#' + id, name: 'Host ' + id, category, icon: 'lib/resources/models/box.png', model: 'lib/resources/models/window85x163.zip!/window85x163.obj', width, depth, height, elevation,
  movable: true, doorOrWindow: opening,
}).map(([key, value]) => [`${key}#${n}`, String(value)]));

const CATALOGUE = {
  id: 'Host', 'id#1': 'host#box', 'name#1': 'Host box', 'category#1': 'Host', 'icon#1': 'lib/resources/models/box.png', 'model#1': 'lib/resources/models/doorFrame.zip!/doorFrame.obj',
  'width#1': '606', 'depth#1': '244', 'height#1': '259', 'movable#1': 'true', 'doorOrWindow#1': 'false',
  'wallsThickness#1': '15', 'wallsInset#1': '0.5', 'wallsLayers#1': '25 50:#e3b84f 15:#b98a55 10',
  'wallsFloorThickness#1': '14', 'dropOnTopElevation#1': '14', 'wallsCeilingThickness#1': '12', 'wallsOutside#1': 'polyhaven#container_side_white', 'wallsInside#1': '#f4f2ec', 'wallsFloor#1': 'polyhaven#plywood',
  ...piece(2, 'window', 'Host', [200, 8, 120, 90], true), ...piece(3, 'door', 'Host', [90, 8, 210, 0], true), ...piece(4, 'sofa', 'Host', [160, 80, 80, 0], false),
  ...piece(5, 'wheels', 'Host', [500, 180, 62, 0], false), 'standHeight#5': '62',
};

const HOME = 'application.getHomes()[0]';

async function open(page: Page, address: string): Promise<void> {
  await page.setViewportSize({ width: 1300, height: 900 });
  await setLightingSettings(page, LOW);
  await hideLightingBar(page);
  await page.route('**/host/catalogue.json', (route) => route.fulfill({ json: CATALOGUE }));
  await page.route((url) => url.pathname + url.search === address, async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace(/(<script type="application\/json" id="editor-config">\s*)(\{[\s\S]*?\})(\s*<\/script>)/, (_, start: string, json: string, end: string) =>
      start + JSON.stringify({ ...JSON.parse(json), furnitureCatalogs: ['host/catalogue.json'] }) + end);
    await route.fulfill({ response, body });
  });
  await gotoEditor(page, address);
  await expect.poll(() => page.evaluate(`${HOME} !== undefined && application.getUserPreferences().getFurnitureCatalog().getPieceOfFurnitureWithId('host#box') !== null`)).toBe(true);
}

/** Drags the piece called `name` from the catalogue to a point of the plan (centimetres). */
async function dragToPlan(page: Page, name: string, x: number, y: number): Promise<void> {
  await page.locator('#furniture-search-field').fill(name);
  const piece = page.locator('.furniture-catalog-list .furniture:visible').filter({ hasText: name }).first();
  await piece.scrollIntoViewIfNeeded();
  const from = await piece.boundingBox();
  const plan = await page.locator('#home-plan').boundingBox();
  if (from === null || plan === null) throw new Error('the catalogue or the plan is not shown');
  const to = await planPoint(page, x, y);
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(plan.x + to.x - 40, plan.y + to.y - 40, { steps: 4 });
  await page.mouse.move(plan.x + to.x, plan.y + to.y, { steps: 4 });
  await page.mouse.up();
}

const counts = (page: Page) => page.evaluate(`[${HOME}.getFurniture().length, ${HOME}.getWalls().length, ${HOME}.getRooms().length, ${HOME}.getSelectedItems().length]`);

/** The colours of the layers drawn between the two sides of the walls, once the 3D view shows them. */
const layers = (page: Page) => page.evaluate(`(() => {
  const found = new Set();
  application.getHomeController(${HOME}).getHomeController3D().getView().canvas3D.threeScene.scene.traverse((o) => {
    if (o.isMesh && !o.material.map && ['e3b84f', 'b98a55'].includes(o.material.color.getHexString())) found.add(o.material.color.getHexString());
  });
  return [...found].sort();
})()`);

/** Of each door and window, whether a line through its middle, from outside to inside, meets no wall: there is a hole. */
const holes = `(() => {
  const meets = (a, b, c, x, y) => {
    const side = (p, q) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]);
    const s = [side(a, b), side(b, c), side(c, a)];
    return s.every((v) => v > 0) || s.every((v) => v < 0);
  };
  return ${HOME}.getFurniture().filter((piece) => piece instanceof HomeDoorOrWindow).map((piece) => {
    const [x, y] = [piece.getX() + 3, piece.getGroundElevation() + piece.getHeight() / 2 + 3];
    const view = application.getHomeController(${HOME}).getHomeController3D().getView();
    let count = 0;
    for (const wall of ${HOME}.getWalls()) {
      const node = view.objects.objects3D.get(wall);
      const walk = (n) => {
        if (!(n instanceof Shape3D)) { Array.from(n.getChildren()).forEach(walk); return; }
        for (const geometry of n.getGeometries()) {
          if (!(geometry instanceof IndexedTriangleArray3D)) continue;
          const { vertices, vertexIndices } = geometry;
          for (let i = 0; i < vertexIndices.length; i += 3) {
            const [a, b, c] = [0, 1, 2].map((k) => vertices[vertexIndices[i + k]]);
            if (Math.abs(a[2] - piece.getY()) < 20 && meets(a, b, c, x, y)) count++;
          }
        }
      };
      walk(node);
    }
    return count === 0;
  });
})()`;

test('a container dropped in the plan has real walls: a window cuts them and shows their layers', async ({ page, request }) => {
  const guards = await attachGuards(page, [...EN_404_PATHS, '/host/catalogue_en_US.json', '/host/catalogue_en.json']);
  const address = designAddress(await seedDesign(request, null, 'Container'));
  await open(page, address);
  await noVegetation(page);
  await dragToPlan(page, 'Host box', 400, 300);
  await expect.poll(() => counts(page)).toEqual([1, 4, 2, 7]);
  await page.locator('#toolbar-button-UNDO').click();
  await expect.poll(() => counts(page)).toEqual([0, 0, 0, 0]);
  await page.locator('#toolbar-button-REDO').click();
  await expect.poll(() => counts(page)).toEqual([1, 4, 2, 7]);
  await expect.poll(() => layers(page)).toEqual(['b98a55', 'e3b84f']);

  // The wall under the middle of the container in the plan, its axis some 8 cm inside the outline: a window dropped on it, a door dropped just outside
  const y = await page.evaluate<number>(`Math.max(...${HOME}.getWalls().map((wall) => wall.getYStart()))`);
  const x = await page.evaluate<number>(`${HOME}.getFurniture()[0].getX()`);
  await dragToPlan(page, 'Host window', x + 100, y);
  await dragToPlan(page, 'Host door', x - 150, y + 12);
  await dragToPlan(page, 'Host sofa', x, 380);
  const placed = `${HOME}.getFurniture().slice(1).map((piece) => [Math.round(piece.getElevation()), piece instanceof HomeDoorOrWindow && piece.isBoundToWall()])`;
  await expect.poll(() => page.evaluate(placed)).toEqual([[90, true], [14, true], [14, false]]);
  await expect.poll(() => page.evaluate(holes)).toEqual([true, true]);

  // Dragged by its edge, the container takes all it holds, the ceiling on the level above too; undone in one step; deleted the same way
  const places = `JSON.stringify([...${HOME}.getFurniture().map((p) => [p.getX(), p.getY()]), ...${HOME}.getWalls().map((w) => [w.getXStart(), w.getYStart()]), ...${HOME}.getRooms().map((r) => r.getPoints()[0])])`;
  const moves = async (): Promise<number[][]> => (JSON.parse(await page.evaluate<string>(places)) as number[][]).map(([px = 0, py = 0], i) => [px - (before[i]?.[0] ?? 0), py - (before[i]?.[1] ?? 0)]);
  const before = JSON.parse(await page.evaluate<string>(places)) as number[][];
  const plan = await page.locator('#home-plan').boundingBox();
  if (plan === null) throw new Error('the plan is not shown');
  const edge = await planPoint(page, x + 304, 460);
  await page.mouse.click(plan.x + edge.x + 120, plan.y + edge.y + 60);
  await expect.poll(() => counts(page)).toEqual([4, 4, 2, 0]);
  await page.mouse.move(plan.x + edge.x, plan.y + edge.y);
  await page.mouse.down();
  await page.mouse.move(plan.x + edge.x + 30, plan.y + edge.y + 20, { steps: 4 });
  await page.mouse.up();
  await expect.poll(() => counts(page)).toEqual([4, 4, 2, 10]);
  const moved = await moves();
  expect(moved[0]?.[0]).toBeGreaterThan(20);
  expect(moved.every(([dx = 0, dy = 0]) => Math.abs(dx - (moved[0]?.[0] ?? 0)) < 0.01 && Math.abs(dy - (moved[0]?.[1] ?? 0)) < 0.01)).toBe(true);
  await expect.poll(() => page.evaluate(placed)).toEqual([[90, true], [14, true], [14, false]]);
  await page.locator('#toolbar-button-UNDO').click();
  await expect.poll(async () => (await moves()).every(([dx = 1, dy = 1]) => Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01)).toBe(true);
  await page.mouse.click(plan.x + edge.x, plan.y + edge.y);
  await expect.poll(() => counts(page)).toEqual([4, 4, 2, 10]);
  await page.locator('#home-plan').press('Delete');
  await expect.poll(() => counts(page)).toEqual([0, 0, 0, 0]);
  await page.locator('#toolbar-button-UNDO').click();
  await expect.poll(() => counts(page)).toEqual([4, 4, 2, 10]);

  await page.locator('#toolbar-button-SAVE').click();
  await expect.poll(() => page.evaluate(`${HOME}.isModified()`)).toBe(false);
  await open(page, address);
  await expect.poll(() => page.evaluate(`[${HOME}.getFurniture().length, ${HOME}.getWalls().length, ${HOME}.getRooms().length]`)).toEqual([4, 4, 2]);
  await expect.poll(() => layers(page)).toEqual(['b98a55', 'e3b84f']);
  await guards.expectClean();
});

test('two containers a little apart become one space with the join button, and one after a reload', async ({ page, request }) => {
  const guards = await attachGuards(page, [...EN_404_PATHS, '/host/catalogue_en_US.json', '/host/catalogue_en.json']);
  const address = designAddress(await seedDesign(request, null, 'Joined containers'));
  await open(page, address);
  const join = page.locator('#toolbar-button-JOIN_SHELLS');
  await expect(join).toBeHidden();
  await dragToPlan(page, 'Host box', 400, 200);
  await expect.poll(() => counts(page)).toEqual([1, 4, 2, 7]);
  await expect(join).toBeVisible();
  await expect(join).toBeDisabled();
  await dragToPlan(page, 'Host box', 415, 455);
  await expect.poll(() => counts(page)).toEqual([2, 8, 4, 7]);
  await expect(join).toBeEnabled();
  await join.click();
  await expect.poll(() => counts(page)).toEqual([2, 6, 4, 12]);
  await expect(join).toBeDisabled();
  const apart = `(() => { const [a, b] = ${HOME}.getFurniture(); return [Math.round(b.getX() - a.getX()), Math.round(b.getY() - a.getY())]; })()`;
  expect(await page.evaluate(apart)).toEqual([0, 244]);
  await page.locator('#toolbar-button-UNDO').click();
  await expect.poll(() => counts(page)).toEqual([2, 8, 4, 7]);
  await page.locator('#toolbar-button-REDO').click();
  await expect.poll(() => counts(page)).toEqual([2, 6, 4, 12]);
  await page.locator('#toolbar-button-TURN_SHELLS').click();
  await expect.poll(() => page.evaluate(apart)).toEqual([-244, 0]);
  await page.locator('#toolbar-button-UNDO').click();
  await expect.poll(() => page.evaluate(apart)).toEqual([0, 244]);
  await page.locator('#toolbar-button-SAVE').click();
  await expect.poll(() => page.evaluate(`${HOME}.isModified()`)).toBe(false);
  await open(page, address);
  // The edge of the first takes both
  const plan = await page.locator('#home-plan').boundingBox();
  if (plan === null) throw new Error('the plan is not shown');
  const [x = 0, y = 0] = await page.evaluate<number[]>(`[${HOME}.getFurniture()[0].getX() + 303, ${HOME}.getFurniture()[0].getY()]`);
  const edge = await planPoint(page, x, y);
  await page.mouse.click(plan.x + edge.x, plan.y + edge.y);
  await expect.poll(() => counts(page)).toEqual([2, 6, 4, 12]);
  await guards.expectClean();
});

test('a container goes up on the wheels dropped under it, or that it is dropped on, and Ctrl+S saves it', async ({ page, request }) => {
  const guards = await attachGuards(page, [...EN_404_PATHS, '/host/catalogue_en_US.json', '/host/catalogue_en.json']);
  const design = await seedDesign(request, null, 'Container on wheels');
  const address = designAddress(design);
  await open(page, address);
  await noVegetation(page);
  const heights = () => page.evaluate(`[${HOME}.getLevels().map((level) => level.getElevation()), ${HOME}.getFurniture().map((piece) => piece.getGroundElevation())]`);
  await dragToPlan(page, 'Host box', 400, 300);
  await dragToPlan(page, 'Host wheels', 400, 300);
  await expect.poll(heights).toEqual([[62, 321], [62, 0]]);
  await page.locator('#toolbar-button-UNDO').click();
  await expect.poll(heights).toEqual([[0, 259], [0]]);
  await page.locator('#toolbar-button-UNDO').click();
  await dragToPlan(page, 'Host wheels', 400, 300);
  await dragToPlan(page, 'Host box', 400, 300);
  await expect.poll(heights).toEqual([[62, 321], [0, 62]]);
  // dropped in the container, on its floor; beside it, on the ground
  await dragToPlan(page, 'Host sofa', 620, 460);
  await dragToPlan(page, 'Host sofa', 400, 700);
  await expect.poll(heights).toEqual([[62, 321], [0, 62, 76, 0]]);
  await page.locator('#furniture-search-field').press('Control+s');
  await expect.poll(() => page.evaluate(`${HOME}.isModified()`)).toBe(false);
  await open(page, address);
  await expect.poll(heights).toEqual([[62, 321], [0, 62, 76, 0]]);
  await guards.expectClean();
});

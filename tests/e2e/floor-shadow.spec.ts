// The owner's report of 2026-12-23: the floor of an upper level, made as a "roof" over the ground floor, let the sun go straight through. An upper room's floor
// (a slab with an underside, as Room3D draws it) must block the sun like any other visible surface. Here a room of Level 1 overhangs the ground south of a point
// of the ground; the sun comes from the overhang's side; that ground must be darker than the same ground when the room is deleted.
import { test, expect, type Page } from '@playwright/test';
import { attachGuards, EN_404_PATHS } from './support/guards';
import { MEDIUM, openEditor, setCamera, setLightingSettings, setSkyClock, type Place } from './support/scene-page';

const VIEW = `window.application.getHomeController(window.application.getHomes()[0]).getHomeController3D().getView()`;
/** Luxembourg, where the bioclimatic overhangs are sized: summer noon 13:37 (the sun 63.8 degrees high), the equinox noon 12:43 (40.4), the winter noon 12:34 (17). */
const LUX: Place = { latitude: 49.6, longitude: 6.13, timeZone: 'Europe/Luxembourg', northDirection: 0 };
const SUMMER = '2026-06-21T13:37';
const EQUINOX = '2026-03-20T12:43';
const WINTER = '2026-12-21T12:34';

const DECODE = `(async (b64) => {
  const bitmap = await createImageBitmap(new Blob([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))], { type: 'image/png' }));
  const canvas = document.createElement('canvas'); canvas.width = bitmap.width; canvas.height = bitmap.height;
  const context = canvas.getContext('2d'); context.drawImage(bitmap, 0, 0);
  return { width: bitmap.width, height: bitmap.height, data: Array.from(context.getImageData(0, 0, bitmap.width, bitmap.height).data) };
})`;
interface Picture { width: number; height: number; data: number[] }
async function picture(page: Page): Promise<Picture> {
  const png = await page.locator('#home-3D-view').screenshot();
  return page.evaluate<Picture>(`${DECODE}(${JSON.stringify(png.toString('base64'))})`);
}
const luminance = (p: Picture, x: number, y: number): number => (0.2126 * p.data[(y * p.width + x) * 4] + 0.7152 * p.data[(y * p.width + x) * 4 + 1] + 0.0722 * p.data[(y * p.width + x) * 4 + 2]) / 255;
const patch = (p: Picture, [x, y]: number[]): number => {
  let sum = 0;
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) sum += luminance(p, Math.round(x) + dx, Math.round(y) + dy);
  return sum / 25;
};
async function pixelOf(page: Page, x: number, elevation: number, y: number): Promise<number[]> {
  return page.evaluate<number[]>(`(() => {
    const canvas3D = ${VIEW}.canvas3D;
    const point = new Three.Vector3(${x}, ${elevation}, ${y}).project(canvas3D.camera);
    const element = canvas3D.getHTMLElement();
    return [(point.x + 1) / 2 * element.clientWidth, (1 - point.y) / 2 * element.clientHeight];
  })()`);
}
const SETTLED = `
  (async () => {
    const view = ${VIEW};
    const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
    for (let quiet = 0; quiet < 3;) {
      view.canvas3D.repaint();
      await frame();
      quiet = view.canvas3D.isLoadingCompleted() && !view.lighting.isEnvironmentPending() ? quiet + 1 : 0;
    }
  })()`;


/**
 * In the page, a script that defines the builders of the test home, in centimetres, plan y growing to the south: `box(ceiling)` (Level 0: four 10 cm walls, 250 cm high,
 * from (0, 0) to (600, 400), a white floor, the ceiling shown or not), `slab(x0, y0, x1, y1)` (a room of Level 1, 262 cm up, its floor white, its ceiling hidden) and
 * `windowSouth(sill, head)` (a window in the south wall, 150 cm wide).
 */
const BUILDERS = `
  const application = window.application;
  const home = application.getHomes()[0];
  if (home.getLevels().length === 0) {
    home.addLevel(new Level('Level 0', 0, 12, 250));
    home.addLevel(new Level('Level 1', 262, 12, 250));
  }
  const level = (n) => home.getLevels()[n];
  const pieces = [];
  for (const category of application.getUserPreferences().getFurnitureCatalog().getCategories()) pieces.push(...category.getFurniture());
  const box = (ceiling) => {
    home.setSelectedLevel(level(0));
    [[0, 0, 600, 0], [600, 0, 600, 400], [600, 400, 0, 400], [0, 400, 0, 0]].forEach((w) => home.addWall(new Wall(w[0], w[1], w[2], w[3], 10, 250)));
    const room = new Room([[5, 5], [595, 5], [595, 395], [5, 395]]);
    room.setFloorColor(0xFFFFFF); room.setCeilingVisible(ceiling);
    home.addRoom(room);
  };
  const slab = (x0, y0, x1, y1) => {
    home.setSelectedLevel(level(1));
    const room = new Room([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
    room.setFloorColor(0xFFFFFF); room.setCeilingVisible(false);
    home.addRoom(room);
    // back on Level 0 with every level shown, so that the visitor's eye (its elevation follows the selected level) stays where it was
    home.getEnvironment().setAllLevelsVisible(true);
    home.setSelectedLevel(level(0));
    return room;
  };
  const windowSouth = (sill, head) => {
    home.setSelectedLevel(level(0));
    const win = new HomeDoorOrWindow(pieces.find((p) => p.getName() === 'Window'));
    win.setX(300); win.setY(400); win.setAngle(Math.PI); win.setWidth(150); win.setElevation(sill); win.setHeight(head - sill);
    home.addPieceOfFurniture(win);
  };
`;

async function build(page: Page, script: string): Promise<void> {
  await page.evaluate(`(() => { ${BUILDERS} ${script} })()`);
  await page.evaluate(SETTLED);
}

/** The luminance of the scene point (x, elevation, y of the plan) as the 3D view draws it now, from a picture taken after the frames are settled. */
async function lumAt(page: Page, points: number[][]): Promise<number[]> {
  await page.evaluate(SETTLED);
  const shot = await picture(page);
  const result: number[] = [];
  for (const [x, z, y] of points) {
    const pixel = await pixelOf(page, x, z, y);
    expect(pixel[0] > 3 && pixel[0] < shot.width - 3 && pixel[1] > 3 && pixel[1] < shot.height - 3, `(${x}, ${z}, ${y}) is in the picture: ${pixel}`).toBe(true);
    result.push(patch(shot, pixel));
  }
  return result;
}

// one editor page for the three tests (the load is a third of their time): each starts from an empty home
let page: Page;
let guards: Awaited<ReturnType<typeof attachGuards>>;

test.beforeAll(async ({ browser }) => {
  page = await browser.newPage({ viewport: { width: 700, height: 632 } });
  guards = await attachGuards(page, EN_404_PATHS);
  await setLightingSettings(page, MEDIUM);
  await openEditor(page);
});

test.afterAll(async () => {
  await guards.expectClean();
  await page.close();
});

/** Empties the home (its levels too) and shows the upper levels only when the selected level is the top one, as a new home does. */
const reset = (): Promise<unknown> => page.evaluate(`(() => {
  const home = window.application.getHomes()[0];
  [...home.getFurniture()].forEach((p) => home.deletePieceOfFurniture(p));
  [...home.getWalls()].forEach((w) => home.deleteWall(w));
  [...home.getRooms()].forEach((r) => home.deleteRoom(r));
  [...home.getLevels()].forEach((l) => home.deleteLevel(l));
  home.getEnvironment().setAllLevelsVisible(false);
})()`);

const deleteSlab = (): Promise<unknown> => page.evaluate(`(() => { const home = window.application.getHomes()[0];
  home.deleteRoom(home.getRooms().find((r) => r.getLevel() === home.getLevels()[1])); })()`);
const hideUpper = (): Promise<unknown> => page.evaluate(`(() => { const home = window.application.getHomes()[0];
  home.getEnvironment().setAllLevelsVisible(false); home.setSelectedLevel(home.getLevels()[0]); })()`);

test('a 90 cm overhang at 250 cm, its upper level hidden by the view (the default display): its shadow is on the south wall at summer noon and not at winter noon', async () => {
  await reset();
  // the wall point 200 cm up: the slab's underside is at 250, so its shadow line falls at 67 cm in summer and 222 cm in winter
  const wall = [[300, 200, 406]];
  await setSkyClock(page, SUMMER, LUX);
  await build(page, 'box(true); slab(0, 0, 600, 495);');
  await hideUpper();
  await setCamera(page, 'top', 300, 1000, 300, Math.PI, 0.1);
  const summer = (await lumAt(page, wall))[0];
  await setSkyClock(page, WINTER, LUX);
  const winter = (await lumAt(page, wall))[0];
  await deleteSlab();
  const winterOpen = (await lumAt(page, wall))[0];
  await setSkyClock(page, SUMMER, LUX);
  const summerOpen = (await lumAt(page, wall))[0];
  expect(summer / summerOpen, `the summer sun is stopped by the overhang (${summer} / ${summerOpen})`).toBeLessThanOrEqual(0.7);
  expect(winter / winterOpen, `the winter sun reaches the wall under the overhang (${winter} / ${winterOpen})`).toBeGreaterThanOrEqual(0.9);
});

test('through a window the equinox sun lights the floor where the geometry lets it, and the overhang takes away the part it shades', async () => {
  await reset();
  await setSkyClock(page, EQUINOX, LUX);
  // the closed house (its ceiling shows) with a window from 90 to 220 cm; the sun is 40.4 degrees high: through the whole window it lights the floor from 106 to 259 cm
  // inside the south wall (y 289 to 136), through the part under the overhang's shadow line (173 cm) from 106 to 203 cm (y 289 to 192)
  await build(page, 'box(true); windowSouth(90, 220);');
  await setCamera(page, 'observer', 300, 12, 235, 0, 0.9);
  const points = [[300, 0, 370], [300, 0, 250], [300, 0, 170]];
  const open = await lumAt(page, points);
  expect(open[1] / open[0], `the floor 145 cm in from the window is sunlit, 25 cm in it is not (${open})`).toBeGreaterThanOrEqual(1.4);
  expect(open[2] / open[0], `the floor 225 cm in from the window is sunlit too (${open})`).toBeGreaterThanOrEqual(1.4);
  await build(page, 'slab(0, 0, 600, 495);');
  const roofed = await lumAt(page, points);
  expect(roofed[1] / open[1], `the patch the overhang does not shade stays (${roofed} / ${open})`).toBeGreaterThanOrEqual(0.9);
  expect(roofed[2] / open[2], `the patch under its shadow line is gone (${roofed} / ${open})`).toBeLessThanOrEqual(0.7);
});

test('a house without its ceiling: the sun lights the floor where the slab of the hidden upper level does not cover it, and the slab\'s shape is the shadow; with its ceiling shown the floor is dark', async () => {
  await reset();
  await setSkyClock(page, SUMMER, LUX);
  // the sun is 63.8 degrees high in the south: the shadow of the slab (west half of the house, 262 cm up) falls 128 cm north of its edges, so that the floor at y 150 is shaded
  // west of x 300 and lit east of it
  await build(page, 'box(false); slab(0, 0, 300, 495);');
  await hideUpper();
  await setCamera(page, 'top', 300, 200, 1300, Math.PI, 1.45);
  const points = [[150, 0, 150], [450, 0, 150]];
  const [shaded, lit] = await lumAt(page, points);
  expect(shaded / lit, `under the slab the floor is shaded, beside it lit (${shaded} / ${lit})`).toBeLessThanOrEqual(0.6);
  await page.evaluate(`(() => { const home = window.application.getHomes()[0]; home.getRooms().find((r) => r.getLevel() === home.getLevels()[0]).setCeilingVisible(true); })()`);
  const [coveredWest, coveredEast] = await lumAt(page, points);
  expect(coveredEast / lit, `with the ceiling shown the floor beside the slab is dark (${coveredEast} / ${lit})`).toBeLessThanOrEqual(0.6);
  expect(coveredWest, 'and the other one still is').toBeLessThanOrEqual(lit * 0.6);
});

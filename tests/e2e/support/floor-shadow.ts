// Shared by floor-shadow.spec.ts and floor-shadow-window.spec.ts: the scene builders, the picture reading and the sun settings of the floor-shadow specs.
import { expect, type Page } from '@playwright/test';
import { attachGuards, EN_404_PATHS } from './guards';
import { MEDIUM, openEditor, setCamera, setLightingSettings, setSkyClock, type Place } from './scene-page';

export const VIEW = `window.application.getHomeController(window.application.getHomes()[0]).getHomeController3D().getView()`;
/** Luxembourg, where the bioclimatic overhangs are sized: summer noon 13:37 (the sun 63.8 degrees high), the equinox noon 12:43 (40.4), the winter noon 12:34 (17). */
export const LUX: Place = { latitude: 49.6, longitude: 6.13, timeZone: 'Europe/Luxembourg', northDirection: 0 };
export const SUMMER = '2026-06-21T13:37';
export const EQUINOX = '2026-03-20T12:43';
export const WINTER = '2026-12-21T12:34';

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

export async function build(page: Page, script: string): Promise<void> {
  await page.evaluate(`(() => { ${BUILDERS} ${script} })()`);
  await page.evaluate(SETTLED);
}

/** The luminance of the scene point (x, elevation, y of the plan) as the 3D view draws it now, from a picture taken after the frames are settled. */
export async function lumAt(page: Page, points: number[][]): Promise<number[]> {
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

/** One editor page for the tests of a spec (the load is a third of their time): each starts from an empty home with reset(). */
export interface Shared { page: Page; guards: Awaited<ReturnType<typeof attachGuards>> }

export async function openShared(browser: import('@playwright/test').Browser): Promise<Shared> {
  const page = await browser.newPage({ viewport: { width: 700, height: 632 } });
  const guards = await attachGuards(page, EN_404_PATHS);
  await setLightingSettings(page, MEDIUM);
  await openEditor(page);
  return { page, guards };
}

/** Empties the home (its levels too) and shows the upper levels only when the selected level is the top one, as a new home does. */
export const reset = (page: Page): Promise<unknown> => page.evaluate(`(() => {
  const home = window.application.getHomes()[0];
  [...home.getFurniture()].forEach((p) => home.deletePieceOfFurniture(p));
  [...home.getWalls()].forEach((w) => home.deleteWall(w));
  [...home.getRooms()].forEach((r) => home.deleteRoom(r));
  [...home.getLevels()].forEach((l) => home.deleteLevel(l));
  home.getEnvironment().setAllLevelsVisible(false);
})()`);

export const deleteSlab = (page: Page): Promise<unknown> => page.evaluate(`(() => { const home = window.application.getHomes()[0];
  home.deleteRoom(home.getRooms().find((r) => r.getLevel() === home.getLevels()[1])); })()`);
export const hideUpper = (page: Page): Promise<unknown> => page.evaluate(`(() => { const home = window.application.getHomes()[0];
  home.getEnvironment().setAllLevelsVisible(false); home.setSelectedLevel(home.getLevels()[0]); })()`);

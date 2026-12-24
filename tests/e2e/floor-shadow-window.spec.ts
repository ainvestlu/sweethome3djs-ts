// Part 2 of the floor-shadow specs (the owner's report of 2026-12-23, see floor-shadow.spec.ts): the sun through a window under an overhang, and the slab's shape as a shadow with the ceiling hidden or shown.
import { test, expect, type Page } from '@playwright/test';
import { setCamera, setSkyClock } from './support/scene-page';
import { LUX, SUMMER, EQUINOX, NOON, ANALYTIC, build, lumAt, reset, hideUpper, deleteSlab, floorEdge, openShared, type Shared } from './support/floor-shadow';

let shared: Shared;
let page: Page;

test.beforeAll(async ({ browser }) => {
  shared = await openShared(browser);
  page = shared.page;
});

test.afterAll(async () => {
  await shared.guards.expectClean();
  await page.close();
});

test('through a window the equinox sun lights the floor where the geometry lets it, and the overhang takes away the part it shades', async () => {
  await reset(page);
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
  await reset(page);
  await setSkyClock(page, SUMMER, LUX);
  // the sun is 63.8 degrees high in the south: the shadow of the slab (west half of the house, 262 cm up) falls 128 cm north of its edges, so that the floor at y 150 is shaded
  // west of x 300 and lit east of it
  await build(page, 'box(false); slab(0, 0, 300, 495);');
  await hideUpper(page);
  await setCamera(page, 'top', 300, 200, 1300, Math.PI, 1.45);
  const points = [[150, 0, 150], [450, 0, 150]];
  const [shaded, lit] = await lumAt(page, points);
  expect(shaded / lit, `under the slab the floor is shaded, beside it lit (${shaded} / ${lit})`).toBeLessThanOrEqual(0.6);
  await page.evaluate(`(() => { const home = window.application.getHomes()[0]; home.getRooms().find((r) => r.getLevel() === home.getLevels()[0]).setCeilingVisible(true); })()`);
  const [coveredWest, coveredEast] = await lumAt(page, points);
  expect(coveredEast / lit, `with the ceiling shown the floor beside the slab is dark (${coveredEast} / ${lit})`).toBeLessThanOrEqual(0.6);
  expect(coveredWest, 'and the other one still is').toBeLessThanOrEqual(lit * 0.6);
});


test('the sunlit patch of the floor ends where the geometry says: the line of a 90 cm overhang at 204.2 cm and of a 70 cm one at 224.2 cm from the outer face, within 1 cm', async () => {
  await reset(page);
  await setSkyClock(page, NOON.equinox, LUX);
  // the equinox sun (tan of its elevation (250 - 173.53) / 90): a ray through the outer face of the south wall (y 405) at the height of the overhang's shadow line lands
  // 250 / tan - depth north of it (the window model's frame hides its head, a line above 206 cm is cut by the frame: the overhangs are chosen under it); the floor is seen from above, the house without its
  // ceiling and its upper level hidden
  const tan = (250 - ANALYTIC.equinox) / 90;
  await build(page, 'box(false); windowSouth(90, 220); slab(-50, -5, 650, 495);');
  await hideUpper(page);
  await setCamera(page, 'top', 300, 200, 1300, Math.PI, 1.45);
  const deep = 250 / tan - 90;
  const edge90 = await floorEdge(page, 300, [405 - deep + 8, 260], [150, 405 - deep - 8]);
  expect(Math.abs(405 - edge90 - deep), `the 90 cm overhang: the patch ends at ${405 - edge90} cm from the outer face, the analytic ${deep}`).toBeLessThanOrEqual(1);
  await deleteSlab(page);
  await build(page, 'slab(-50, -5, 650, 475);');
  await hideUpper(page);
  const shallow = 250 / tan - 70;
  const edge70 = await floorEdge(page, 300, [405 - shallow + 8, 260], [120, 405 - shallow - 8]);
  expect(Math.abs(405 - edge70 - shallow), `the 70 cm overhang: the patch ends at ${405 - edge70} cm, the analytic ${shallow}`).toBeLessThanOrEqual(1);
});

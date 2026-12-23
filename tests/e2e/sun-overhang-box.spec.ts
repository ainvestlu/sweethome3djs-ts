// Sun accuracy (the audit of 2026-12-23, section 7): part 2: the same overhang as a box, and with trees (see sun-overhang.spec.ts), a 90 cm overhang at 250 cm over a south wall at Luxembourg (49.6 N, 6.13 E), Medium. The shadow line the 3D view
// draws on the wall at the solar noons is the analytic 250 - 90 tan(elevation), within 2 cm: 66.79 cm (summer, under the sill), 173.53 (equinox) and 222.55 (winter,
// above the window's head). Before the sun fixes it read 3 to 4 cm high in summer (the normal bias of 1.5 cm) and the sun itself was up to 1.5 degrees off.
import { test, expect, type Page } from '@playwright/test';
import { setSkyClock } from './support/scene-page';
import { LUX, NOON, ANALYTIC, OVERHANG_HOME, build, reset, shadowLine, openShared, type Shared } from './support/floor-shadow';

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

test('the same overhang as a 700 x 100 x 10 cm box at 250 cm gives the same line as the slab', async () => {
  await reset(page);
  await setSkyClock(page, NOON.summer, LUX);
  await build(page, `box(false); home.getWalls().forEach((w) => { w.setLeftSideColor(0xFFFFFF); w.setRightSideColor(0xFFFFFF); }); windowSouth(90, 220);
    const piece = new HomePieceOfFurniture(pieces.find((p) => p.getName() === 'Box'));
    piece.setWidth(700); piece.setDepth(100); piece.setHeight(10); piece.setWidthInPlan(700); piece.setDepthInPlan(100); piece.setHeightInPlan(10);
    piece.setX(300); piece.setY(445); piece.setElevation(250); piece.setColor(0x808080);
    home.addPieceOfFurniture(piece);`);
  for (const season of ['summer', 'equinox', 'winter'] as const) {
    await setSkyClock(page, NOON[season], LUX);
    const measured = await shadowLine(page, 100, ANALYTIC[season]);
    expect(Math.abs(measured - ANALYTIC[season]), `box, ${season}: the line is at ${measured} cm, the analytic ${ANALYTIC[season]}`).toBeLessThanOrEqual(2);
  }
});

test('with trees and bushes around the house (a shadow map 5 times wider before the fix, texels of 2.4 cm) the line keeps the house\'s resolution: within 2 cm at summer noon', async () => {
  await reset(page);
  await setSkyClock(page, NOON.summer, LUX);
  await build(page, `${OVERHANG_HOME} home.setProperty(VegetationLayout.PROPERTY, 'dense 1 woody');`);
  const bounds = await page.evaluate<number[] | null>(`window.application.getHomeController(window.application.getHomes()[0]).getHomeController3D().getView().lighting.getVegetation().getCasterBounds()`);
  expect(bounds, 'trees and bushes are drawn').not.toBeNull();
  const texel = await page.evaluate<number>(`(() => { const s = window.application.getHomeController(window.application.getHomes()[0]).getHomeController3D().getView().lighting.sun.shadow; return 2 * s.camera.right / s.mapSize.x; })()`);
  expect(texel, `the map's texel is the house's (${texel} cm)`).toBeLessThanOrEqual(0.6);
  const measured = await shadowLine(page, 100, ANALYTIC.summer);
  expect(Math.abs(measured - ANALYTIC.summer), `with trees: the line is at ${measured} cm, the analytic ${ANALYTIC.summer}`).toBeLessThanOrEqual(2);
});

test('off noon the line is the analytic one too: Luxembourg, 21 June 15:00 (the sun 39 degrees from the south, 54.6 cm), within 2 cm', async () => {
  await reset(page);
  // NOAA: elevation 59.24 (apparent), azimuth 219.28; the line is 250 - 90 tan(elevation) / cos(azimuth - 180) = 54.60 cm
  await setSkyClock(page, '2026-06-21T15:00:00', LUX);
  await build(page, OVERHANG_HOME);
  const measured = await shadowLine(page, 100, 54.6);
  expect(Math.abs(measured - 54.6), `15:00: the line is at ${measured} cm, the analytic 54.60`).toBeLessThanOrEqual(2);
});

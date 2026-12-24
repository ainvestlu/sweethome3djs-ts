// The owner's report of 2026-12-23: the floor of an upper level, made as a "roof" over the ground floor, let the sun go straight through. An upper room's floor
// (a slab with an underside, as Room3D draws it) must block the sun like any other visible surface. Here a room of Level 1 overhangs the ground south of a point
// of the ground; the sun comes from the overhang's side; that ground must be darker than the same ground when the room is deleted.
import { test, expect, type Page } from '@playwright/test';
import { setCamera, setSkyClock } from './support/scene-page';
import { LUX, SUMMER, WINTER, build, lumAt, reset, deleteSlab, hideUpper, openShared, type Shared } from './support/floor-shadow';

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

test('a 90 cm overhang at 250 cm, its upper level hidden by the view (the default display): its shadow is on the south wall at summer noon and not at winter noon', async () => {
  await reset(page);
  // the wall point 200 cm up: the slab's underside is at 250, so its shadow line falls at 67 cm in summer and 222 cm in winter
  const wall = [[300, 200, 406]];
  await setSkyClock(page, SUMMER, LUX);
  await build(page, 'box(true); slab(0, 0, 600, 495);');
  await hideUpper(page);
  await setCamera(page, 'top', 300, 1000, 300, Math.PI, 0.1);
  const summer = (await lumAt(page, wall))[0];
  await setSkyClock(page, WINTER, LUX);
  const winter = (await lumAt(page, wall))[0];
  await deleteSlab(page);
  const winterOpen = (await lumAt(page, wall))[0];
  await setSkyClock(page, SUMMER, LUX);
  const summerOpen = (await lumAt(page, wall))[0];
  expect(summer / summerOpen, `the summer sun is stopped by the overhang (${summer} / ${summerOpen})`).toBeLessThanOrEqual(0.7);
  expect(winter / winterOpen, `the winter sun reaches the wall under the overhang (${winter} / ${winterOpen})`).toBeGreaterThanOrEqual(0.9);
});


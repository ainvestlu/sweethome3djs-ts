// Review Focus 3 of the lighting plan (Task 4, step 4; rulings P-F8 and T4-C): dragging the time slider of the bar over the large home of the speed checks
// (tests/e2e/support/large-home.ts, ruling P-F14) in 12 mouse moves, 250 ms apart (3 s on a machine whose frames are faster than that), makes the environment map
// at least 10 times and at most once every 150 ms of the drag's measured length (the lighting design, section 5.1), and each old map is disposed: the textures the
// renderer holds after the drag are those it held before. On the suite's software renderer a frame that makes a map takes about 0.5 s (measured 2026-12-21), so
// each move makes one. The throttle itself, with fast frames, is proven in Node with an injected clock: tests/unit/page/HomeLighting.test.mjs, "ruling T4-C".
import { test, expect, type Locator } from '@playwright/test';
import { attachGuards, EN_404_PATHS } from './support/guards';
import { noVegetation, setCamera, setSkyClock } from './support/scene-page';
import { buildLargeHome } from './support/large-home';

// In the page: resolves when the lighting's environment map waits for no throttle and two frames were drawn after it.
const SKY_SETTLED = `new Promise((resolve) => {
  const lighting = window.application.getHomeController(window.application.getHomes()[0]).getHomeController3D().getView().lighting;
  const frames = (count, then) => requestAnimationFrame(() => (count > 1 ? frames(count - 1, then) : then()));
  const wait = () => (lighting.isEnvironmentPending() ? requestAnimationFrame(wait) : frames(2, resolve));
  frames(2, wait);
})`;

/** The page position of the time slider's thumb at `value` (0 to 1435): the thumb (16 px) travels from the track's start to its end. */
async function thumbAt(slider: Locator, value: number): Promise<{ x: number; y: number }> {
  const box = await slider.boundingBox();
  if (box === null) throw new Error('the slider is not shown');
  return { x: box.x + 8 + (box.width - 16) * value / 1435, y: box.y + box.height / 2 };
}

/** The drag: its mouse moves and the time between them, in ms. */
const MOVES = 12;
const PACE = 250;

/** In the page: the 3D view of the page's home. */
const VIEW = 'window.application.getHomeController(window.application.getHomes()[0]).getHomeController3D().getView()';

test('Review Focus 3 (rulings P-F8, T4-C): a drag of the time thumb in 12 moves 250 ms apart over the large home makes at least 10 environment maps, at most one every 150 ms of the drag, and leaves the textures as they were', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await page.goto('/');
  await expect(page.locator('.lighting-bar')).toBeVisible();
  await expect.poll(() => page.evaluate(() => Reflect.get(window, 'application').getHomes().length)).toBe(1);
  await noVegetation(page);
  await setSkyClock(page, '2026-06-21T08:00');
  await buildLargeHome(page);
  await setCamera(page, 'top', 2000, 4800, 4000, Math.PI, 0.9);
  const info = (): Promise<{ environmentMaps: number; textures: number }> => page.evaluate(`${VIEW}.canvas3D.getRenderInfo()`);
  await expect.poll(() => page.evaluate(`${VIEW}.canvas3D.isLoadingCompleted()`)).toBe(true);
  await page.evaluate(SKY_SETTLED);
  const before = await info();
  const from = await thumbAt(page.locator('.lighting-bar-time'), 480);
  const to = await thumbAt(page.locator('.lighting-bar-time'), 1200);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  const start = Date.now();
  for (let i = 1; i <= MOVES; i++) {
    await page.mouse.move(from.x + (to.x - from.x) * i / MOVES, from.y);
    const wait = start + i * PACE - Date.now();
    if (wait > 0) await page.waitForTimeout(wait);
  }
  await page.mouse.up();
  const end = Date.now();
  await page.evaluate(SKY_SETTLED);
  const after = await info();
  const made = after.environmentMaps - before.environmentMaps;
  // the drag lasts 3 s when the frames are faster than the moves (21 maps at most); slower frames make it longer, and the bound follows its real length
  const elapsed = end - start;
  test.info().annotations.push({ type: 'environment maps', description: `${made} in ${elapsed} ms` });
  expect(made, `at most one every 150 ms (${elapsed} ms)`).toBeLessThanOrEqual(Math.floor(elapsed / 150) + 1);
  expect(made, 'made again while the sun moves').toBeGreaterThanOrEqual(10);
  expect(after.textures, 'no texture left behind').toBe(before.textures);
  await expect(page.locator('.lighting-bar-time-label')).toHaveText('20:00');
  await guards.expectClean();
});

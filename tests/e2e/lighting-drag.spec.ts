// Review Focus 3 of the lighting plan (Task 4, step 4; ruling P-F8): dragging the time slider of the bar over the large home of the speed checks
// (tests/e2e/support/large-home.ts, ruling P-F14) for 60 mouse moves, 50 ms apart (3 s), makes the environment map at most once every 150 ms (the lighting design, section 5.1; 21 at most in 3 s; the
// bound follows the drag's real length when the frames are slower than the moves), at least 10 times, and each old map is disposed: the textures the renderer
// holds after the drag are those it held before. Its own file: on a software renderer the drag takes about a minute (measured on SwiftShader, 2026-12-21: 60 maps in 56 s), which would
// unbalance the e2e processes as a part of lighting-bar.spec.ts.
import { test, expect, type Locator } from '@playwright/test';
import { attachGuards, EN_404_PATHS } from './support/guards';
import { setCamera, setSkyClock } from './support/scene-page';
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

/** In the page: the 3D view of the page's home. */
const VIEW = 'window.application.getHomeController(window.application.getHomes()[0]).getHomeController3D().getView()';

test('Review Focus 3 (ruling P-F8): a drag of the time thumb in 60 moves 50 ms apart over the large home makes at least 10 environment maps, at most one every 150 ms (21 in 3 s), and leaves the textures as they were', async ({ page }) => {
  // On the suite's software renderer every move waits for a frame that makes an environment map (about 1 s, 2 s when the four e2e processes share the machine):
  // the 60 moves take about 66 s alone and up to about 150 s in the suite (SPEC_SECONDS counts the 66 s, like every spec's time alone)
  test.setTimeout(240_000);
  const guards = await attachGuards(page, EN_404_PATHS);
  await page.goto('/');
  await expect(page.locator('.lighting-bar')).toBeVisible();
  await expect.poll(() => page.evaluate(() => Reflect.get(window, 'application').getHomes().length)).toBe(1);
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
  for (let i = 1; i <= 60; i++) {
    await page.mouse.move(from.x + (to.x - from.x) * i / 60, from.y);
    const wait = start + i * 50 - Date.now();
    if (wait > 0) await page.waitForTimeout(wait);
  }
  await page.mouse.up();
  const end = Date.now();
  await page.evaluate(SKY_SETTLED);
  const after = await info();
  const made = after.environmentMaps - before.environmentMaps;
  // the drag lasts 3 s when a frame takes less than 50 ms; a software renderer takes longer (measured on SwiftShader, 2026-12-21: a frame that makes
  // an environment map takes about 0.5 s more), and each of its frames may then make one: the bound is the throttle's over the drag's real length, 21 for 3 s
  const elapsed = end - start;
  test.info().annotations.push({ type: 'environment maps', description: `${made} in ${elapsed} ms` });
  expect(made, `at most one every 150 ms (${elapsed} ms)`).toBeLessThanOrEqual(Math.floor(elapsed / 150) + 1);
  expect(made, 'made again while the sun moves').toBeGreaterThanOrEqual(10);
  expect(after.textures, 'no texture left behind').toBe(before.textures);
  await expect(page.locator('.lighting-bar-time-label')).toHaveText('20:00');
  await guards.expectClean();
});
